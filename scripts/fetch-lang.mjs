// Descarga el idioma inglés oficial del juego (en_us.json) y guarda en src/data/en.json
// los nombres que usa la app: objetos y bloques, encantamientos, biomas, profesiones y niveles de aldeano.
// Se ejecuta con `npm run game-data` (después de fetch-game-data) o solo: node scripts/fetch-lang.mjs [versión]
import { readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { unzipSync, strFromU8 } from 'fflate'

const ROOT = join(import.meta.dirname, '..')
const getJson = async (url) => {
  const r = await fetch(url)
  if (!r.ok) throw new Error(`${r.status} ${url}`)
  return r.json()
}

// Misma versión que los datos en español.
const game = JSON.parse(await readFile(join(ROOT, 'src', 'data', 'game.json'), 'utf8'))
const version = process.argv[2] ?? game.version
const manifest = await getJson('https://piston-meta.mojang.com/mc/game/version_manifest_v2.json')
const entry = manifest.versions.find((v) => v.id === version)
if (!entry) throw new Error(`No existe la versión ${version}`)
const meta = await getJson(entry.url)
// en_us va dentro del jar del cliente (no en el índice de recursos como es_es).
console.log(`Descargando client.jar de ${version} para leer en_us.json...`)
const jar = new Uint8Array(await (await fetch(meta.downloads.client.url)).arrayBuffer())
const LANG = 'assets/minecraft/lang/en_us.json'
const en = JSON.parse(strFromU8(unzipSync(jar, { filter: (f) => f.name === LANG })[LANG]))

const pick = (prefix) => Object.fromEntries(Object.entries(en)
  .filter(([k]) => k.startsWith(prefix) && /^[a-z0-9_]+$/.test(k.slice(prefix.length)))
  .map(([k, v]) => [k.slice(prefix.length), v]))

const items = { ...pick('block.minecraft.'), ...pick('item.minecraft.') }
const out = {
  version,
  items,
  enchantments: pick('enchantment.minecraft.'),
  biomes: pick('biome.minecraft.'),
  professions: pick('entity.minecraft.villager.'),
  levels: [1, 2, 3, 4, 5].map((n) => en[`merchant.level.${n}`]),
}
await writeFile(join(ROOT, 'src', 'data', 'en.json'), JSON.stringify(out) + '\n')
console.log(`Inglés ${version}: ${Object.keys(items).length} objetos, ${Object.keys(out.enchantments).length} encantamientos, ${Object.keys(out.biomes).length} biomas.`)
