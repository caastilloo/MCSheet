import { describe, expect, it } from 'vitest'
import { inLang } from './helpers'

describe('utilidades', () => {
  it('tr y num según el idioma', async () => {
    const es = await inLang('es', () => import('@/lib/i18n'))
    expect(es.tr('hola', 'hello')).toBe('hola')
    expect(es.num(50000)).toBe('50.000')
    const en = await inLang('en', () => import('@/lib/i18n'))
    expect(en.tr('hola', 'hello')).toBe('hello')
    expect(en.num(5000)).toBe('5,000')
  })

  it('enlaces de schematics y vídeos', async () => {
    const { youtube, planetMinecraft } = await inLang('es', () => import('@/lib/links'))
    expect(youtube('iron farm', '1.21')).toContain(encodeURIComponent('iron farm minecraft java 1.21'))
    expect(youtube('iron farm')).not.toMatch(/%20$/)
    expect(planetMinecraft('iron farm')).toMatch(/^https:\/\/www\.planetminecraft\.com\//)
  })

  it('descargas de Modrinth abreviadas', async () => {
    const { formatDownloads } = await inLang('en', () => import('@/lib/modrinth'))
    expect(formatDownloads(950)).toBe('950')
    expect(formatDownloads(1_200_000)).toMatch(/^1\.2\s?M$/)
  })
})
