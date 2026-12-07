// Tradeos de compra y venta sacados de villagers.json (datos del juego), en un formato cómodo para la economía.
import vdata from './villagers.json'
import catalog from './catalog.json'

export interface TradeRef {
  prof: string
  profName: string
  level: number
  levelName: string
  item: string
  itemName: string
  icon: string | null
  count: number // cuántos objetos da o pide el aldeano
  price: number // esmeraldas (para precios variables, el mínimo)
  priceMax?: number
  uses: number
  xp: number
  note?: string
}

type Stack = { id: string; count: number | number[] }
type RawTrade = { wants: Stack; extra?: Stack; gives: Stack; uses: number; xp: number; note?: string; variants?: string[]; varies?: string }

const ITEMS = vdata.items as Record<string, { name: string; icon: string | null }>
const CATALOG = catalog as unknown as Record<string, [string, string | null]>
// Nombre oficial e icono de cualquier objeto: primero los de los tradeos y si no, el catálogo completo.
export const itemName = (id: string) => ITEMS[id]?.name ?? CATALOG[id]?.[0] ?? id
export const itemIconPath = (id: string) => ITEMS[id]?.icon ?? CATALOG[id]?.[1] ?? null
const num = (c: number | number[]) => (Array.isArray(c) ? c[0] : c)

export const SELL: TradeRef[] = [] // el jugador da objetos y recibe esmeraldas
export const BUY: TradeRef[] = [] // el jugador paga esmeraldas y recibe objetos

for (const p of vdata.professions) {
  p.levels.forEach((lv, i) => {
    for (const t of lv.trades as RawTrade[]) {
      const base = { prof: p.id, profName: p.name, level: i + 1, levelName: vdata.levelNames[i], uses: t.uses, xp: t.xp, note: t.note }
      if (t.gives.id === 'emerald' && !t.extra) {
        const ids = t.varies === 'wants' && t.variants ? t.variants : [t.wants.id]
        for (const id of ids) {
          SELL.push({ ...base, item: id, itemName: itemName(id), icon: itemIconPath(id), count: num(t.wants.count), price: num(t.gives.count) })
        }
      } else if (t.wants.id === 'emerald') {
        const ids = t.varies === 'gives' && t.variants ? t.variants : [t.gives.id]
        for (const id of ids) {
          BUY.push({
            ...base, item: id, itemName: itemName(id), icon: itemIconPath(id), count: num(t.gives.count),
            price: num(t.wants.count), priceMax: Array.isArray(t.wants.count) ? t.wants.count[1] : undefined,
          })
        }
      }
    }
  })
}
