import { describe, expect, it } from 'vitest'
import { inLang } from './helpers'

const load = () => inLang('es', async () => ({ ...(await import('@/lib/anvil')), ...(await import('@/data/enchantments')) }))

// Fuerza bruta independiente: prueba TODOS los árboles de combinación y devuelve el menor total de niveles.
function bruteForce(values: number[], priorWork: number): number | null {
  const n = values.length + 1
  const full = (1 << n) - 1
  const value = (m: number) => values.reduce((s, v, i) => (m & (1 << (i + 1)) ? s + v : s), 0)
  const memo = new Map<number, { work: number; total: number }[]>()
  const all = (mask: number): { work: number; total: number }[] => {
    const hit = memo.get(mask)
    if (hit) return hit
    const res: { work: number; total: number }[] = []
    if ((mask & (mask - 1)) === 0) res.push({ work: mask === 1 ? priorWork : 0, total: 0 })
    else {
      for (let a = (mask - 1) & mask; a > 0; a = (a - 1) & mask) {
        const b = mask ^ a
        if (mask & 1 && !(a & 1)) continue
        for (const l of all(a)) for (const r of all(b)) {
          const cost = 2 ** l.work - 1 + 2 ** r.work - 1 + value(b)
          if (cost < 40) res.push({ work: Math.max(l.work, r.work) + 1, total: l.total + r.total + cost })
        }
      }
    }
    memo.set(mask, res)
    return res
  }
  const r = all(full)
  return r.length ? Math.min(...r.map((x) => x.total)) : null
}

describe('yunque', () => {
  it('sin libros no cuesta nada', async () => {
    const { planAnvil } = await load()
    expect(planAnvil([], 'Espada')).toEqual({ steps: [], total: 0, maxStep: 0, finalWork: 0 })
  })

  it('un libro cuesta su nivel por el multiplicador', async () => {
    const { planAnvil, ENCHANTMENTS_BY_ID } = await load()
    const p = planAnvil([{ enchantId: 'sharpness', level: 5 }], 'Espada')!
    expect(p.steps).toHaveLength(1)
    expect(p.total).toBe(5 * ENCHANTMENTS_BY_ID.sharpness.bookMult)
  })

  it('da el mínimo de niveles (comparado con fuerza bruta) y nunca un paso de 40 o más', async () => {
    const { planAnvil, ENCHANTMENTS_BY_ID } = await load()
    const sets = [
      [['sharpness', 5], ['unbreaking', 3], ['mending', 1]],
      [['protection', 4], ['unbreaking', 3], ['mending', 1], ['thorns', 3]],
      [['efficiency', 5], ['unbreaking', 3], ['fortune', 3], ['mending', 1]],
      [['power', 5], ['unbreaking', 3], ['infinity', 1], ['flame', 1], ['punch', 2]],
    ] as [string, number][][]
    for (const s of sets) {
      for (const prior of [0, 1, 2, 3]) {
        const books = s.map(([enchantId, level]) => ({ enchantId, level }))
        const plan = planAnvil(books, 'Objeto', prior)
        const best = bruteForce(books.map((b) => b.level * ENCHANTMENTS_BY_ID[b.enchantId].bookMult), prior)
        expect(plan?.total ?? null, `${s.map((x) => x[0]).join('+')} usos ${prior}`).toBe(best)
        if (plan) {
          expect(plan.steps.reduce((a, x) => a + x.cost, 0)).toBe(plan.total)
          expect(plan.maxStep).toBeLessThan(40)
          expect(plan.steps).toHaveLength(books.length)
        }
      }
    }
  })

  it('si el objeto ya se usó mucho, sale "Demasiado caro" (null)', async () => {
    const { planAnvil } = await load()
    expect(planAnvil([{ enchantId: 'sharpness', level: 5 }], 'Espada', 6)).toBeNull()
  })

  it('el mejor juego de una espada completa cabe en supervivencia', async () => {
    const { planAnvil, ENCHANTMENTS } = await load()
    const ids = ['sharpness', 'looting', 'sweeping_edge', 'unbreaking', 'mending', 'fire_aspect', 'knockback']
    const books = ids.filter((id) => ENCHANTMENTS.some((e) => e.id === id))
      .map((id) => ({ enchantId: id, level: ENCHANTMENTS.find((e) => e.id === id)!.maxLevel }))
    expect(books.length).toBe(ids.length)
    const plan = planAnvil(books, 'Espada')
    expect(plan).not.toBeNull()
    expect(plan!.maxStep).toBeLessThan(40)
  })
})
