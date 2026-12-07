// Calcula el orden óptimo para combinar libros en el yunque (Java Edition).
//
// Coste de una combinación = penalización del objetivo + penalización del sacrificio
//   + suma de (nivel x multiplicador de libro) de cada encantamiento del sacrificio.
// Penalización por uso previo = 2^usos - 1. El resultado queda con max(usos) + 1.
// Si una combinación cuesta 40 o más, en supervivencia sale "Demasiado caro".
//
// Se prueban todos los árboles de combinación posibles con programación dinámica
// sobre subconjuntos, guardando para cada subconjunto los resultados no dominados
// (menos niveles totales / menos usos acumulados).

import { ENCHANTMENTS_BY_ID, enchantLabel } from '../data/enchantments'
import { tr } from './i18n'

export const TOO_EXPENSIVE = 40
export const MAX_BOOKS = 12

export interface BookInput {
  enchantId: string
  level: number
}

export interface Step {
  n: number
  target: string
  targetIsItem: boolean
  sacrifice: string
  cost: number
  workAfter: number
}

export interface Plan {
  steps: Step[]
  total: number
  maxStep: number
  finalWork: number
}

interface Node {
  mask: number
  work: number
  total: number
  cost: number
  left?: Node
  right?: Node
}

const penalty = (work: number) => 2 ** work - 1

function popcount(n: number) {
  let c = 0
  while (n) { n &= n - 1; c++ }
  return c
}

function addPareto(list: Node[], c: Node) {
  for (const e of list) if (e.work <= c.work && e.total <= c.total) return
  for (let i = list.length - 1; i >= 0; i--) {
    if (c.work <= list[i].work && c.total <= list[i].total) list.splice(i, 1)
  }
  list.push(c)
}

export function planAnvil(books: BookInput[], itemName: string, priorWork = 0): Plan | null {
  if (books.length === 0) return { steps: [], total: 0, maxStep: 0, finalWork: priorWork }
  const n = books.length + 1 // bit 0 = el objeto, bits 1..n = libros
  const full = (1 << n) - 1

  const bookValue = new Array<number>(full + 1).fill(0)
  for (let m = 1; m <= full; m++) {
    let v = 0
    for (let i = 1; i < n; i++) {
      if (m & (1 << i)) {
        const b = books[i - 1]
        v += b.level * ENCHANTMENTS_BY_ID[b.enchantId].bookMult
      }
    }
    bookValue[m] = v
  }

  const best: Node[][] = Array.from({ length: full + 1 }, () => [])
  best[1] = [{ mask: 1, work: priorWork, total: 0, cost: 0 }]
  for (let i = 1; i < n; i++) best[1 << i] = [{ mask: 1 << i, work: 0, total: 0, cost: 0 }]

  const masks = Array.from({ length: full }, (_, i) => i + 1)
    .filter((m) => popcount(m) >= 2)
    .sort((a, b) => popcount(a) - popcount(b))

  for (const mask of masks) {
    for (let a = (mask - 1) & mask; a > 0; a = (a - 1) & mask) {
      const b = mask ^ a
      // El objeto siempre tiene que ir a la izquierda (no se puede sacrificar sobre un libro).
      if (mask & 1 && !(a & 1)) continue
      for (const pa of best[a]) {
        for (const pb of best[b]) {
          const cost = penalty(pa.work) + penalty(pb.work) + bookValue[b]
          if (cost >= TOO_EXPENSIVE) continue
          addPareto(best[mask], {
            mask,
            work: Math.max(pa.work, pb.work) + 1,
            total: pa.total + pb.total + cost,
            cost,
            left: pa,
            right: pb,
          })
        }
      }
    }
  }

  const finals = best[full]
  if (finals.length === 0) return null
  const root = finals.reduce((x, y) => (y.total < x.total || (y.total === x.total && y.work < x.work) ? y : x))

  // Reconstruir los pasos en orden.
  const steps: Step[] = []
  const stepOf = new Map<Node, number>()
  const describeContents = (mask: number) =>
    books.filter((_, i) => mask & (1 << (i + 1))).map((b) => enchantLabel(b.enchantId, b.level)).join(' + ')

  const label = (node: Node): string => {
    const k = stepOf.get(node)
    if (k === undefined) return node.mask === 1 ? itemName : tr(`Libro de ${describeContents(node.mask)}`, `${describeContents(node.mask)} book`)
    return node.mask & 1
      ? tr(`${itemName} del paso ${k}`, `${itemName} from step ${k}`)
      : tr(`Libro del paso ${k} (${describeContents(node.mask)})`, `Book from step ${k} (${describeContents(node.mask)})`)
  }

  const walk = (node: Node) => {
    if (!node.left || !node.right) return
    walk(node.left)
    walk(node.right)
    const nStep = steps.length + 1
    steps.push({ n: nStep, target: label(node.left), targetIsItem: !!(node.left.mask & 1), sacrifice: label(node.right), cost: node.cost, workAfter: node.work })
    stepOf.set(node, nStep)
  }
  walk(root)

  return {
    steps,
    total: root.total,
    maxStep: Math.max(...steps.map((s) => s.cost)),
    finalWork: root.work,
  }
}
