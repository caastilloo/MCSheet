import { describe, expect, it } from 'vitest'
import { inLang } from './helpers'
import type { Result } from '@/lib/search'

const load = (lang: 'es' | 'en') => inLang(lang, () => import('@/lib/search'))
const label = (r: Result) => (r.kind === 'enchant' ? r.e.name : r.kind === 'farm' ? r.f.name : r.kind === 'fact' ? r.k : r.name)

describe('buscador', () => {
  it('los ejemplos de "Prueba a buscar" dan resultados (es y en)', async () => {
    for (const lang of ['es', 'en'] as const) {
      const { search, SEARCH_EXAMPLES } = await load(lang)
      for (const q of SEARCH_EXAMPLES) expect(search(q).length, `${lang}: ${q}`).toBeGreaterThan(0)
    }
  })

  it('lo que se busca sale primero', async () => {
    const es = await load('es')
    expect(label(es.search('reparación')[0])).toMatch(/reparación/i)
    expect(label(es.search('palos')[0])).toMatch(/palo/i)
    expect(label(es.search('observador')[0])).toMatch(/observador/i)
    const en = await load('en')
    expect(label(en.search('mending')[0])).toMatch(/mending/i)
    expect(label(en.search('sticks')[0])).toMatch(/stick/i)
    expect(label(en.search('observer')[0])).toMatch(/observer/i)
  })

  it('acepta mayúsculas, sin tildes y plurales', async () => {
    const { search } = await load('es')
    expect(search('REPARACION').length).toBeGreaterThan(0)
    expect(search('golems').length).toBeGreaterThan(0)
  })

  it('vacío o sin coincidencias no rompe', async () => {
    const { search } = await load('es')
    expect(search('')).toEqual([])
    expect(search('   ')).toEqual([])
    expect(search('zzzzqqqq')).toEqual([])
  })
})
