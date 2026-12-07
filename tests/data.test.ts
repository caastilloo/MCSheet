import { describe, expect, it } from 'vitest'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { inLang, texts } from './helpers'

const root = join(import.meta.dirname, '..')
const TEX = join(root, '.game-cache', 'mc') // texturas de npm run game-data (no están en GitHub)

const loadAll = (lang: 'es' | 'en') => inLang(lang, async () => ({
  ...(await import('@/data/farms')),
  ...(await import('@/data/farms.en')),
  ...(await import('@/data/tips')),
  ...(await import('@/data/reference')),
  ...(await import('@/data/villagerGuide')),
  ...(await import('@/data/mods')),
  ...(await import('@/data/structures')),
  ...(await import('@/data/economy')),
  ...(await import('@/modules')),
  ...(await import('@/lib/version')),
}))

describe('granjas', () => {
  it('ids únicos, categoría y nivel válidos, búsqueda en inglés', async () => {
    const { FARMS } = await loadAll('es')
    const ids = FARMS.map((f) => f.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const f of FARMS) {
      expect(['granja', 'maquina', 'duplicador', 'decoracion', undefined]).toContain(f.category)
      expect([1, 2, 3]).toContain(f.level)
      expect(f.query, f.id).toMatch(/^[a-z0-9 ]+$/i)
    }
  })

  it('todas tienen su texto en inglés en farms.en.ts', async () => {
    const { FARMS, FARMS_EN } = await loadAll('es')
    expect(FARMS.filter((f) => !FARMS_EN[f.id]).map((f) => f.id)).toEqual([])
    expect(Object.keys(FARMS_EN).filter((id) => !FARMS.some((f) => f.id === id))).toEqual([])
  })

  it('los objetos que producen existen en el juego', async () => {
    const { FARMS, itemName } = await loadAll('es')
    const bad = FARMS.flatMap((f) => f.produces.filter((id) => itemName(id) === id).map((id) => `${f.id}: ${id}`))
    expect(bad).toEqual([])
  })

  it('las tasas de las granjas llevan número aproximado', async () => {
    for (const lang of ['es', 'en'] as const) {
      const { FARMS } = await loadAll(lang)
      const bad = FARMS.filter((x) => (x.category ?? 'granja') === 'granja' && !/\d/.test(x.rate)).map((f) => `${lang} ${f.id}: ${f.rate}`)
      expect(bad).toEqual([])
    }
  })

  it('since/until: cada entrada sale en alguna versión y el shadowing solo hasta 1.21.1', async () => {
    const { FARMS, availableIn, VERSIONS } = await loadAll('es')
    const order = (id: string) => VERSIONS.find((v) => v.id === id)!.order
    const shadow = FARMS.find((f) => /shadow/i.test(f.query))
    expect(shadow).toBeDefined()
    expect(availableIn(shadow!, order('1.21.1'))).toBe(true)
    expect(availableIn(shadow!, order('26'))).toBe(false)
    for (const f of FARMS) {
      if (f.since !== undefined && f.until !== undefined) expect(f.since, f.id).toBeLessThanOrEqual(f.until)
      expect(VERSIONS.some((v) => availableIn(f, v.order)), f.id).toBe(true)
    }
  })
})

describe('versiones', () => {
  it('lo nuevo de 1.21.11 (lanza) sale también en 26.x, y la maza no sale en 1.20', async () => {
    const { VERSIONS, SINCE, hasSince } = await loadAll('es')
    const v = (id: string) => VERSIONS.find((x) => x.id === id)!
    expect(hasSince(v('26'), SINCE.spear)).toBe(true)
    expect(hasSince(v('1.21.11'), SINCE.spear)).toBe(true)
    expect(hasSince(v('1.21.4'), SINCE.spear)).toBe(false)
    expect(hasSince(v('1.20'), SINCE.mace)).toBe(false)
    expect(hasSince(v('1.21.1'), SINCE.mace)).toBe(true)
  })

  it('ordenadas, sin repetir y con un generador del mapa que prueba map.rs', async () => {
    const { VERSIONS } = await loadAll('es')
    const orders = VERSIONS.map((v) => v.order)
    expect([...orders].sort((a, b) => a - b)).toEqual(orders)
    expect(new Set(VERSIONS.map((v) => v.id)).size).toBe(VERSIONS.length)
    for (const v of VERSIONS) {
      expect(['1.20', '1.21.1', '1.21.3', '1.21 WD']).toContain(v.cubiomes)
      expect(v.modrinth.length).toBeGreaterThan(0)
    }
  })
})

describe('textos', () => {
  it('los datos rotativos caben en una línea', async () => {
    const { TIPS } = await loadAll('es')
    const long = TIPS.flatMap((t) => [t.text, t.tag]).flatMap((x) => (typeof x === 'string' ? [x] : [x.es, x.en ?? ''])).filter((s) => s.length > 64)
    expect(long).toEqual([])
  })

  it('en inglés no queda nada en español', async () => {
    const d = await loadAll('en')
    const data = [d.FARMS, d.TIPS.map((t) => [t.tag, t.text].map((x) => (typeof x === 'string' ? x : x.en))), d.COMPONENTS, d.CONCEPTS, d.TILE_GROUPS,
      Object.keys(d.MOB_CAP_ICONS), d.KEYS, d.SECTIONS, d.MOB_CAP, d.CHEATSHEET, d.MOD_CATEGORIES, d.MODS, d.STRUCTURES,
      d.STRONGHOLD, d.SPAWN, d.MODULES, d.CATEGORY_LABEL, d.LEVEL_LABEL, d.VERSIONS]
    const spanish = texts(data).filter((s) => /[áéíóúñ¿¡]|\b(de la|del|para|con|los|las|una|que)\b/i.test(s))
    expect(spanish).toEqual([])
  })

  // Normas de estilo: nada de punto medio, guiones largos ni comillas angulares en lo que ve el usuario.
  it('sin "·", "—", "–", "«" ni "»" en el código de la interfaz', () => {
    const bad: string[] = []
    const walk = (dir: string) => {
      for (const f of readdirSync(dir)) {
        const p = join(dir, f)
        if (statSync(p).isDirectory()) walk(p)
        else if (/\.(tsx?|css)$/.test(f)) {
          readFileSync(p, 'utf8').split('\n').forEach((l, i) => { if (/[·—–«»]/.test(l)) bad.push(`${p.slice(root.length + 1)}:${i + 1}: ${l.trim().slice(0, 80)}`) })
        }
      }
    }
    walk(join(root, 'src'))
    expect(bad).toEqual([])
  })
})

describe('iconos', () => {
  it.skipIf(!existsSync(TEX))('todas las texturas que se usan existen', async () => {
    const d = await loadAll('es')
    const paths = [
      ...d.FARMS.map((f) => f.icon), ...d.TIPS.map((t) => t.icon), ...d.STRUCTURES.map((s) => s.icon), d.STRONGHOLD.icon, d.SPAWN.icon,
      ...d.TILE_GROUPS.flatMap((g) => g.tiles.map((t) => t.icon)), ...Object.values(d.MOB_CAP_ICONS), ...d.CHEATSHEET.map((c) => c.icon),
      ...d.FARMS.flatMap((f) => f.produces.map((id) => d.itemIconPath(id))).filter((x): x is string => !!x),
      ...d.COMPONENTS.map((c) => d.itemIconPath(c.id)).filter((x): x is string => !!x),
      'item/filled_map.png', 'block/grass_block_side.png', 'block/netherrack.png', 'block/end_stone.png', 'block/oak_sapling.png', 'item/slime_ball.png', 'block/crafting_table_top.png',
    ]
    expect([...new Set(paths)].filter((p) => !existsSync(join(TEX, p)))).toEqual([])
  })
})
