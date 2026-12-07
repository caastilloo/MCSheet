// Índice de búsqueda global: escribes "palos", "reparación", "observador"... y te da la respuesta directa.
import { BUY, SELL, itemIconPath, itemName, type TradeRef } from '@/data/economy'
import { ENCHANTMENTS, librarianPrice, roman, type Enchantment } from '@/data/enchantments'
import { FARMS, availableIn, type Farm } from '@/data/farms'
import { getVersion } from '@/lib/version'
import { COMPONENTS, MOB_CAP, SECTIONS, type RedstoneComponent } from '@/data/reference'
import vdata from '@/data/villagers.json'
import { MODULES } from '@/modules'
import { isEn, tr } from '@/lib/i18n'

export type Result =
  | { kind: 'item'; id: string; name: string; icon: string | null; sells: TradeRef[]; buys: TradeRef[] }
  | { kind: 'villager'; id: string; name: string; job: { name: string; icon: string } }
  | { kind: 'enchant'; e: Enchantment; price: string | null }
  | { kind: 'farm'; f: Farm }
  | { kind: 'redstone'; c: RedstoneComponent; name: string; icon: string | null }
  | { kind: 'fact'; section: string; k: string; v: string }
  | { kind: 'page'; path: string; name: string; icon: string }

interface Entry {
  text: string // texto normalizado para buscar
  title: string // nombre normalizado (para puntuar coincidencias al principio)
  result: Result
}

export const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')

const entries: Entry[] = []
const add = (title: string, extra: string, result: Result) =>
  entries.push({ title: norm(title), text: norm(`${title} ${extra}`), result })

// Objetos que se compran o venden a aldeanos
const tradeItems = new Set([...SELL, ...BUY].map((t) => t.item))
tradeItems.delete('emerald')
for (const id of tradeItems) {
  const sells = SELL.filter((t) => t.item === id).sort((a, b) => a.count / a.price - b.count / b.price)
  const buys = BUY.filter((t) => t.item === id).sort((a, b) => a.price - b.price)
  add(itemName(id), id.replace(/_/g, ' '), { kind: 'item', id, name: itemName(id), icon: itemIconPath(id), sells, buys })
}

for (const p of vdata.professions) {
  add(p.name, `aldeano villager ${p.job.name} ${p.id}`, { kind: 'villager', id: p.id, name: p.name, job: p.job })
}

for (const e of ENCHANTMENTS) {
  const price = e.librarian ? librarianPrice(e, e.maxLevel).join('-') : null
  add(e.name, `${e.en} encantamiento libro enchantment book`, { kind: 'enchant', e, price })
}

for (const f of FARMS) add(f.name, `${f.category === 'decoracion' ? 'decoracion construccion build' : 'granja farm'}${f.mega ? ' enorme mega huge' : ''} ${f.produces.map(itemName).join(' ')} ${f.summary} ${isEn() ? '' : f.needs.join(' ')}`, { kind: 'farm', f })

for (const c of COMPONENTS) {
  add(itemName(c.id), `redstone ${c.id.replace(/_/g, ' ')}`, { kind: 'redstone', c, name: itemName(c.id), icon: itemIconPath(c.id) })
}

for (const s of SECTIONS) for (const [k, v] of s.rows) add(k, `${s.title} ${v}`, { kind: 'fact', section: s.title, k, v })
for (const [k, v] of MOB_CAP) add(`Mob cap ${k.toLowerCase()}`, tr('limite mobs', 'mob limit'), { kind: 'fact', section: 'Mob cap', k: `Mob cap ${k.toLowerCase()}`, v: String(v) })

for (const m of MODULES) add(m.name, m.tagline, { kind: 'page', path: m.path, name: m.name, icon: m.icon })

// Acepta plurales y quita tildes de la búsqueda: "palos" encuentra "Palo", "golems" encuentra "gólem".
const forms = (w: string) => [w, w.replace(/es$/, ''), w.replace(/s$/, '')].filter((f) => f.length >= 2)

export function search(q: string, limit = 8): Result[] {
  const words = norm(q).trim().split(/\s+/).filter(Boolean)
  if (!words.length) return []
  const scored: { r: Result; score: number }[] = []
  for (const e of entries) {
    if (!words.every((w) => forms(w).some((f) => e.text.includes(f)))) continue
    if (e.result.kind === 'farm' && !availableIn(e.result.f, getVersion().order)) continue
    let score = 0
    if (e.title === words.join(' ')) score += 100
    else if (forms(words[0]).some((f) => e.title.startsWith(f))) score += 50
    else if (forms(words[0]).some((f) => e.title.includes(f))) score += 20
    if (e.result.kind === 'item') score += 5
    scored.push({ r: e.result, score })
  }
  return scored.sort((a, b) => b.score - a.score).slice(0, limit).map((s) => s.r)
}

export const SEARCH_EXAMPLES = [tr('palos', 'sticks'), tr('reparación', 'mending'), tr('hierro', 'iron'), tr('observador', 'observer'), 'mob cap', tr('perla de ender', 'ender pearl')]

export const levelLabel = (e: Enchantment) => (e.maxLevel > 1 ? roman(e.maxLevel) : '')
