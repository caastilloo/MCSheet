import EN from '@/data/en.json'

// Idioma de la app. Los textos van en línea con tr('español', 'english'), así cada frase tiene su
// traducción al lado. Al cambiar de idioma la app se recarga entera, así que tr() se puede usar en
// cualquier sitio, también en datos que se calculan al importar (granjas, índice de búsqueda...).
export type Lang = 'es' | 'en'
const KEY = 'crafteo.lang'

let lang: Lang = localStorage.getItem(KEY) === 'en' ? 'en' : 'es'
document.documentElement.lang = lang

export const getLang = () => lang

export function setLang(l: Lang) {
  if (l === lang) return
  localStorage.setItem(KEY, l)
  // Fundido rápido y recarga: todos los datos se vuelven a cargar ya en el idioma nuevo.
  document.body.style.transition = 'opacity .15s'
  document.body.style.opacity = '0'
  setTimeout(() => location.reload(), 150)
}

// El idioma no cambia sin recargar, así que basta con leerlo.
export const useLang = (): Lang => lang

export const isEn = () => lang === 'en'
export const tr = (es: string, en: string) => (lang === 'en' ? en : es)

// Texto con versión en inglés opcional (para datos: granjas, tips...). Si falta el inglés, sale el español.
export type Text = string | { es: string; en?: string }
export const tx = (t: Text | undefined) => (t === undefined ? '' : typeof t === 'string' ? t : lang === 'en' ? (t.en ?? t.es) : t.es)

// Números con el formato del idioma (5.000 / 5,000).
export const num = (n: number) => n.toLocaleString(lang === 'en' ? 'en-US' : 'es-ES')

// ---------- Nombres oficiales del juego (src/data/en.json sale del en_us del propio juego) ----------
const pick = (table: Record<string, string>, id: string, es: string) => (lang === 'en' ? table[id] ?? es : es)
export const gItem = (id: string, es: string) => pick(EN.items, id, es)
export const gEnch = (id: string, es: string) => pick(EN.enchantments, id, es)
export const gBiome = (id: string, es: string) => pick(EN.biomes, id, es)
export const gProfession = (id: string, es: string) => pick(EN.professions, id, es)
export const gLevel = (i: number, es: string) => (lang === 'en' ? EN.levels[i] ?? es : es)
