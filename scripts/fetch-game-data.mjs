// Descarga el client.jar oficial de Minecraft Java desde los servidores de Mojang y:
//  1. extrae las texturas en .game-cache/mc/ (solo para desarrollar en el navegador; la app de
//     escritorio las descarga ella misma al arrancar),
//  2. genera src/data/game.json con los datos de encantamientos de esa versión
//     (nivel máximo, coste de yunque, objetos, incompatibilidades) y los nombres oficiales en español,
//  3. genera src/data/villagers.json con las profesiones, sus tradeos por nivel y los bloques de trabajo.
//
// Uso: node scripts/fetch-game-data.mjs [versión]   (por defecto la última release)

import { mkdir, writeFile, rm } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { unzipSync, strFromU8 } from 'fflate'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const TEX_OUT = join(ROOT, '.game-cache', 'mc')
const DATA_OUT = join(ROOT, 'src', 'data', 'game.json')
const VILLAGERS_OUT = join(ROOT, 'src', 'data', 'villagers.json')
const BIOMES_OUT = join(ROOT, 'src', 'data', 'biomes.json')
const TEX = 'assets/minecraft/textures/'
const DATA = 'data/minecraft/'
const KEEP_TEX = ['item/', 'block/', 'entity/villager/', 'entity/zombie_villager/', 'entity/shield/', 'gui/title/background/']

// Objeto representativo de cada tipo que muestra la app.
const ITEMS = {
  helmet: 'netherite_helmet', chestplate: 'netherite_chestplate', leggings: 'netherite_leggings', boots: 'netherite_boots',
  sword: 'netherite_sword', axe: 'netherite_axe', spear: 'netherite_spear', mace: 'mace',
  bow: 'bow', crossbow: 'crossbow', trident: 'trident',
  pickaxe: 'netherite_pickaxe', shovel: 'netherite_shovel', hoe: 'netherite_hoe', shears: 'shears',
  fishing_rod: 'fishing_rod', elytra: 'elytra', shield: 'shield',
}

const getJson = async (url) => {
  const r = await fetch(url)
  if (!r.ok) throw new Error(`${r.status} al descargar ${url}`)
  return r.json()
}

const manifest = await getJson('https://piston-meta.mojang.com/mc/game/version_manifest_v2.json')
const version = process.argv[2] ?? manifest.latest.release
const entry = manifest.versions.find((v) => v.id === version)
if (!entry) throw new Error(`No existe la versión ${version}`)
const meta = await getJson(entry.url)

console.log(`Descargando client.jar de ${version}...`)
const jar = new Uint8Array(await (await fetch(meta.downloads.client.url)).arrayBuffer())
const files = unzipSync(jar, {
  filter: (f) => !f.name.endsWith('/') && (
    (f.name.startsWith(TEX) && f.name.endsWith('.png') && KEEP_TEX.some((k) => f.name.slice(TEX.length).startsWith(k))) ||
    f.name.startsWith(DATA + 'enchantment/') ||
    f.name.startsWith(DATA + 'tags/enchantment/') ||
    f.name.startsWith(DATA + 'tags/item/') ||
    f.name.startsWith(DATA + 'villager_trade/') ||
    f.name.startsWith(DATA + 'tags/villager_trade/') ||
    f.name.startsWith(DATA + 'trade_set/')),
})

// 1. Texturas
await rm(TEX_OUT, { recursive: true, force: true })
let nTex = 0
for (const [name, data] of Object.entries(files)) {
  if (!name.startsWith(TEX)) continue
  const dest = join(TEX_OUT, name.slice(TEX.length))
  await mkdir(dirname(dest), { recursive: true })
  await writeFile(dest, data)
  nTex++
}
await writeFile(join(TEX_OUT, 'version.txt'), version)

// 2. Datos
const json = (path) => {
  const f = files[DATA + path]
  if (!f) throw new Error(`Falta ${path} en el jar`)
  return JSON.parse(strFromU8(f))
}
const stripNs = (id) => id.replace('minecraft:', '')

const itemTagCache = new Map()
function expandItems(ref) {
  if (!ref.startsWith('#')) return [stripNs(ref)]
  const tag = stripNs(ref.slice(1))
  if (!itemTagCache.has(tag)) {
    itemTagCache.set(tag, [])
    const out = json(`tags/item/${tag}.json`).values.flatMap((v) => expandItems(typeof v === 'string' ? v : v.id))
    itemTagCache.set(tag, out)
  }
  return itemTagCache.get(tag)
}
const enchTag = (tag) => json(`tags/enchantment/${tag}.json`).values.flatMap((v) =>
  v.startsWith('#') ? enchTag(stripNs(v.slice(1))) : [stripNs(v)])

const idx = await getJson(meta.assetIndex.url)
const esHash = idx.objects['minecraft/lang/es_es.json'].hash
const es = await getJson(`https://resources.download.minecraft.net/${esHash.slice(0, 2)}/${esHash}`)

// Las imágenes del panorama de la pantalla de título no van en el jar (allí son de 1x1), se bajan aparte.
for (let i = 0; i < 4; i++) {
  const h = idx.objects[`minecraft/textures/gui/title/background/panorama_${i}.png`].hash
  const png = new Uint8Array(await (await fetch(`https://resources.download.minecraft.net/${h.slice(0, 2)}/${h}`)).arrayBuffer())
  await writeFile(join(TEX_OUT, 'gui', 'title', 'background', `panorama_${i}.png`), png)
}

const treasure = new Set(enchTag('treasure'))
const tradeable = new Set(enchTag('tradeable'))
const curse = new Set(enchTag('curse'))
const tableOrder = enchTag('tooltip_order')

const ids = Object.keys(files)
  .filter((n) => n.startsWith(DATA + 'enchantment/'))
  .map((n) => n.slice((DATA + 'enchantment/').length, -'.json'.length))
  .sort((a, b) => tableOrder.indexOf(a) - tableOrder.indexOf(b))

const raw = Object.fromEntries(ids.map((id) => [id, json(`enchantment/${id}.json`)]))
const exclusiveOf = (id) => {
  const set = raw[id].exclusive_set
  if (!set) return []
  return typeof set === 'string' ? enchTag(stripNs(set.slice(1))) : [set].flat().map(stripNs)
}

const enchantments = ids.map((id) => {
  const e = raw[id]
  const supported = new Set([e.supported_items].flat().flatMap(expandItems))
  const incompatible = new Set(exclusiveOf(id))
  for (const other of ids) if (exclusiveOf(other).includes(id)) incompatible.add(other)
  incompatible.delete(id)
  return {
    id,
    name: es[`enchantment.minecraft.${id}`],
    maxLevel: e.max_level,
    anvilCost: e.anvil_cost,
    items: Object.keys(ITEMS).filter((k) => supported.has(ITEMS[k])),
    incompatible: [...incompatible],
    treasure: treasure.has(id),
    tradeable: tradeable.has(id),
    curse: curse.has(id),
  }
})

const items = Object.fromEntries(Object.entries(ITEMS).map(([k, mc]) => [k, { mc, name: es[`item.minecraft.${mc}`] }]))

await writeFile(DATA_OUT, JSON.stringify({ version, enchantments, items }, null, 2) + '\n')
console.log(`${nTex} texturas en .game-cache/mc y ${enchantments.length} encantamientos en src/data/game.json (${version}).`)

// 3. Aldeanos
const PROFESSIONS = {
  librarian: 'lectern', cleric: 'brewing_stand', farmer: 'composter', armorer: 'blast_furnace',
  toolsmith: 'smithing_table', weaponsmith: 'grindstone', fletcher: 'fletching_table', cartographer: 'cartography_table',
  mason: 'stonecutter', butcher: 'smoker', shepherd: 'loom', fisherman: 'barrel', leatherworker: 'cauldron',
}
const JOB_ICONS = {
  lectern: 'block/lectern_front.png', brewing_stand: 'item/brewing_stand.png', composter: 'block/composter_side.png',
  blast_furnace: 'block/blast_furnace_front.png', smithing_table: 'block/smithing_table_front.png', grindstone: 'block/grindstone_side.png',
  fletching_table: 'block/fletching_table_front.png', cartography_table: 'block/cartography_table_side3.png', stonecutter: 'block/stonecutter_saw.png',
  smoker: 'block/smoker_front.png', loom: 'block/loom_front.png', barrel: 'block/barrel_top.png', cauldron: 'item/cauldron.png',
}
const BIOMES = { desert: 'desierto', jungle: 'jungla', plains: 'llanura', savanna: 'sabana', snow: 'nieve', swamp: 'pantano', taiga: 'taiga' }
const COLORS = ['white', 'orange', 'magenta', 'light_blue', 'yellow', 'lime', 'pink', 'gray', 'light_gray', 'cyan', 'purple', 'blue', 'brown', 'green', 'red', 'black']

const texSet = new Set(Object.keys(files).filter((n) => n.startsWith(TEX)).map((n) => n.slice(TEX.length)))
function iconFor(id) {
  const special = {
    crossbow: 'item/crossbow_standby.png', tipped_arrow: 'item/tipped_arrow_base.png', shield: 'entity/shield/shield_base_nopattern.png',
    clock: 'item/clock_00.png', compass: 'item/compass_16.png', dried_kelp_block: 'block/dried_kelp_side.png',
    sticky_piston: 'block/piston_top_sticky.png', daylight_detector: 'block/daylight_detector_top.png', target: 'block/target_top.png',
  }
  if (special[id]) return special[id]
  const m = id.match(new RegExp(`^(${COLORS.join('|')})_(carpet|banner|bed)$`))
  if (m) return `block/${m[1]}_wool.png`
  for (const c of [`item/${id}.png`, `block/${id}.png`, `block/${id}_front.png`, `block/${id}_side.png`, `block/${id}_top.png`]) {
    if (texSet.has(c)) return c
  }
  if (id.endsWith('_slab') || id.endsWith('_pillar')) return iconFor(id.replace(/_(slab|pillar)$/, '_block'))
  return null
}
const nameFor = (id) => es[`item.minecraft.${id}`] ?? es[`block.minecraft.${id}`] ?? id
const usedItems = new Set()

const tradeTag = (tag) => json(`tags/villager_trade/${tag}.json`).values.flatMap((v) =>
  v.startsWith('#') ? tradeTag(stripNs(v.slice(1))) : [stripNs(v)])

const count = (c) => (c === undefined ? 1 : typeof c === 'number' ? c : [c.min, c.max])
const stack = (s) => {
  if (!s) return undefined
  const id = stripNs(s.id)
  usedItems.add(id)
  return { id, count: count(s.count) }
}

function readTrade(ref) {
  const t = json(`villager_trade/${ref}.json`)
  const mods = [t.given_item_modifier ?? []].flat()
  const notes = []
  for (const m of mods) {
    const type = stripNs(m.type)
    if (type === 'enchant_randomly') notes.push('Encantamiento al azar. El precio depende del encantamiento que salga.')
    if (type === 'enchant_with_levels') notes.push(`Viene encantado al azar (como en una mesa de encantamientos a nivel ${m.levels.min ?? m.levels}-${m.levels.max ?? m.levels}). El precio sube según lo que salga.`)
    if (type === 'set_random_dyes') notes.push('De un color al azar.')
    if (type === 'exploration_map') notes.push('Te marca la estructura más cercana.')
    if (type === 'set_random_potion' || type === 'set_stew_effect') notes.push('Con un efecto al azar.')
  }
  const variants = t.merchant_predicate?.predicate?.['minecraft:predicates']?.['minecraft:villager/variant']
  const wants = stack(t.wants)
  if (wants && wants.count === 0) wants.count = [5, 64]
  return {
    wants,
    extra: stack(t.additional_wants),
    gives: stack(t.gives),
    uses: t.max_uses,
    xp: t.xp ?? 1,
    note: notes.join(' ') || undefined,
    biomes: variants ? [variants].flat().map((v) => BIOMES[stripNs(v)] ?? stripNs(v)) : undefined,
  }
}

// Junta tradeos iguales que solo cambian de objeto (colores, maderas...) en una sola fila con variantes.
function groupTrades(trades) {
  const out = []
  const byKey = new Map()
  for (const t of trades) {
    const buying = t.wants.id === 'emerald' && !t.extra
    const key = JSON.stringify([t.wants.count, t.extra, t.gives.count, t.uses, t.xp, t.note, t.biomes,
      buying ? t.wants.id : t.gives.id, buying ? 'g' : 'w'])
    const prev = byKey.get(key)
    if (prev) {
      prev.variants.push(buying ? t.gives.id : t.wants.id)
    } else {
      const g = { ...t, variants: [buying ? t.gives.id : t.wants.id], varies: buying ? 'gives' : 'wants' }
      byKey.set(key, g)
      out.push(g)
    }
  }
  for (const g of out) if (g.variants.length === 1) { delete g.variants; delete g.varies }
  return out
}

const professions = Object.entries(PROFESSIONS).map(([id, job]) => ({
  id,
  name: es[`entity.minecraft.villager.${id}`],
  job: { id: job, name: es[`block.minecraft.${job}`], icon: JOB_ICONS[job] },
  levels: [1, 2, 3, 4, 5].map((lv) => {
    const set = json(`trade_set/${id}/level_${lv}.json`)
    return {
      amount: set.amount,
      trades: groupTrades(tradeTag(stripNs(set.trades.slice(1))).map(readTrade)),
    }
  }),
}))

for (const p of professions) if (!texSet.has(p.job.icon)) console.warn(`Falta la textura del bloque de trabajo ${p.job.icon}`)
const tradeItems = Object.fromEntries([...usedItems].sort().map((id) => [id, { name: nameFor(id), icon: iconFor(id) }]))
const missing = Object.entries(tradeItems).filter(([, v]) => !v.icon).map(([k]) => k)
if (missing.length) console.warn('Objetos sin icono:', missing.join(', '))

await writeFile(VILLAGERS_OUT, JSON.stringify({
  version,
  levelNames: [1, 2, 3, 4, 5].map((n) => es[`merchant.level.${n}`]),
  professions,
  items: tradeItems,
}, null, 1) + '\n')
console.log(`${professions.length} profesiones en src/data/villagers.json.`)

// 4. Nombres de los biomas en español (para el mapa de semilla)
const biomeNames = Object.fromEntries(Object.entries(es)
  .filter(([k]) => k.startsWith('biome.minecraft.'))
  .map(([k, v]) => [k.slice('biome.minecraft.'.length), v]))
await writeFile(BIOMES_OUT, JSON.stringify(biomeNames, null, 1) + '\n')
console.log(`${Object.keys(biomeNames).length} nombres de biomas en src/data/biomes.json.`)

// 5. Catálogo de objetos y bloques: nombre oficial en español e icono, para cualquier parte de la app
const CATALOG_OUT = join(ROOT, 'src', 'data', 'catalog.json')
const catalog = {}
for (const [k, v] of Object.entries(es)) {
  const m = k.match(/^(item|block)\.minecraft\.([a-z0-9_]+)$/)
  if (!m || catalog[m[2]]) continue
  catalog[m[2]] = [v, iconFor(m[2])]
}
await writeFile(CATALOG_OUT, JSON.stringify(catalog) + '\n')
console.log(`${Object.keys(catalog).length} objetos en src/data/catalog.json.`)
