// Envoltorio mínimo sobre cubiomes con tipos simples para llamarlo desde Rust.
#include <stdlib.h>
#include <string.h>
#include "../cubiomes/generator.h"
#include "../cubiomes/finders.h"
#include "../cubiomes/util.h"

typedef struct {
    Generator g;
    int mc;
    int dim;
    uint64_t seed;
} CbGen;

int cb_mc(const char *version) { return str2mc(version); }

CbGen *cb_new(int mc, uint64_t seed, int dim, int large)
{
    CbGen *c = (CbGen *)malloc(sizeof(CbGen));
    if (!c) return NULL;
    setupGenerator(&c->g, mc, large ? LARGE_BIOMES : 0);
    applySeed(&c->g, dim, seed);
    c->mc = mc;
    c->dim = dim;
    c->seed = seed;
    return c;
}

void cb_free(CbGen *c) { free(c); }

// Biomas de un área (coordenadas en unidades de 'scale'). 'out' debe tener w*h huecos.
int cb_biomes(CbGen *c, int scale, int x, int z, int w, int h, int y, unsigned char *out)
{
    Range r = { scale, x, z, w, h, y, 1 };
    int *cache = allocCache(&c->g, r);
    if (!cache) return -1;
    int err = genBiomes(&c->g, cache, r);
    if (!err)
        for (int i = 0; i < w * h; i++)
            out[i] = (unsigned char)(cache[i] < 0 ? 255 : cache[i]);
    free(cache);
    return err;
}

void cb_colors(unsigned char *out768)
{
    unsigned char col[256][3];
    initBiomeColors(col);
    memcpy(out768, col, 768);
}

const char *cb_biome_name(int mc, int id) { return biome2str(mc, id); }

// Estructuras de un tipo dentro del rectángulo [x0,x1) x [z0,z1) (en bloques).
int cb_structures(CbGen *c, int stype, int x0, int z0, int x1, int z1, int *xs, int *zs, int max)
{
    StructureConfig sc;
    if (!getStructureConfig(stype, c->mc, &sc)) return 0;
    if (sc.dim != c->dim) return 0;
    int rs = sc.regionSize * 16;
    int rx0 = floordiv(x0, rs) - 1, rx1 = floordiv(x1, rs) + 1;
    int rz0 = floordiv(z0, rs) - 1, rz1 = floordiv(z1, rs) + 1;
    int n = 0;
    for (int rz = rz0; rz <= rz1 && n < max; rz++)
    {
        for (int rx = rx0; rx <= rx1 && n < max; rx++)
        {
            Pos p;
            if (!getStructurePos(stype, c->mc, c->seed, rx, rz, &p)) continue;
            if (p.x < x0 || p.x >= x1 || p.z < z0 || p.z >= z1) continue;
            if (!isViableStructurePos(stype, &c->g, p.x, p.z, 0)) continue;
            xs[n] = p.x;
            zs[n] = p.z;
            n++;
        }
    }
    return n;
}

int cb_strongholds(CbGen *c, int *xs, int *zs, int max)
{
    if (c->dim != DIM_OVERWORLD) return 0;
    StrongholdIter sh;
    initFirstStronghold(&sh, c->mc, c->seed);
    int n = 0;
    while (n < max)
    {
        int more = nextStronghold(&sh, &c->g);
        xs[n] = sh.pos.x;
        zs[n] = sh.pos.z;
        n++;
        if (more <= 0) break;
    }
    return n;
}

void cb_spawn(CbGen *c, int *x, int *z)
{
    Pos p = getSpawn(&c->g);
    *x = p.x;
    *z = p.z;
}

int cb_slime(uint64_t seed, int cx, int cz) { return isSlimeChunk(seed, cx, cz); }
