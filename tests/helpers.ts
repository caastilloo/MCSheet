import { vi } from 'vitest'

// Carga los módulos de la app en un idioma. El idioma se lee al importar (la app se recarga al cambiarlo),
// así que hay que vaciar la caché de módulos y poner el idioma antes de importar.
export async function inLang<T>(lang: 'es' | 'en', load: () => Promise<T>): Promise<T> {
  vi.resetModules()
  localStorage.clear()
  localStorage.setItem('crafteo.lang', lang)
  await import('@/data/localize')
  return load()
}

// Recorre un dato y devuelve todos los textos que contiene (saltándose ids, rutas e iconos).
const SKIP = new Set(['id', 'icon', 'query', 'category', 'prof', 'item', 'slug', 'path', 't', 'color', 'target', 'en', 'cubiomes', 'search', 'modrinth',
  // Campos de las granjas que no se enseñan en la interfaz (solo en español).
  'needs', 'tips', 'sellTo'])
export function texts(v: unknown, out: string[] = [], key = ''): string[] {
  if (SKIP.has(key)) return out
  if (typeof v === 'string') out.push(v)
  else if (Array.isArray(v)) v.forEach((x) => texts(x, out))
  else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) texts(x, out, k)
  return out
}
