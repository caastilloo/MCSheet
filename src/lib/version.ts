// Versión de Minecraft con la que juega el usuario. Se guarda y la usa toda la app
// (encantamientos disponibles, mapa de semilla, búsquedas de diseños de granjas...).
import { useSyncExternalStore } from 'react'

export interface GameVersion {
  id: string
  label: string
  order: number // para comparar versiones: mayor*10000 + menor*100 + parche (1.21.4 = 12104, 26 = 260000)
  cubiomes: string // versión que entiende el generador del mapa
  search: string // cómo se escribe al buscar diseños (YouTube)
  modrinth: string[] // versiones del juego tal como las etiqueta Modrinth
}

export const VERSIONS: GameVersion[] = [
  { id: '1.20', label: '1.20.x', order: 12000, cubiomes: '1.20', search: '1.20', modrinth: ['1.20', '1.20.1', '1.20.2', '1.20.3', '1.20.4', '1.20.5', '1.20.6'] },
  { id: '1.21.1', label: '1.21 - 1.21.1', order: 12101, cubiomes: '1.21.1', search: '1.21', modrinth: ['1.21', '1.21.1'] },
  { id: '1.21.3', label: '1.21.2 - 1.21.3', order: 12103, cubiomes: '1.21.3', search: '1.21', modrinth: ['1.21.2', '1.21.3'] },
  { id: '1.21.4', label: '1.21.4', order: 12104, cubiomes: '1.21 WD', search: '1.21.4', modrinth: ['1.21.4'] },
  { id: '1.21.11', label: '1.21.5 - 1.21.11', order: 12111, cubiomes: '1.21 WD', search: '1.21', modrinth: ['1.21.5', '1.21.6', '1.21.7', '1.21.8', '1.21.9', '1.21.10', '1.21.11'] },
  { id: '26', label: '26.x', order: 260000, cubiomes: '1.21 WD', search: '26', modrinth: ['26.1', '26.1.1', '26.1.2', '26.2', '26.3'] },
]

// Desde qué versión existe cada cosa que no está en todas.
export const SINCE = {
  mace: 12100, // maza, Densidad, Fisura, Aeroimpulso
  spear: 12111, // lanza y Estocada
} as const

const KEY = 'crafteo.version'
const listeners = new Set<() => void>()
let current: GameVersion = VERSIONS.find((v) => v.id === localStorage.getItem(KEY)) ?? VERSIONS[VERSIONS.length - 1]

export const getVersion = () => current

export function setVersion(id: string) {
  const v = VERSIONS.find((x) => x.id === id)
  if (!v || v === current) return
  current = v
  localStorage.setItem(KEY, id)
  listeners.forEach((l) => l())
}

export function useVersion(): GameVersion {
  return useSyncExternalStore(
    (l) => { listeners.add(l); return () => listeners.delete(l) },
    () => current,
  )
}

export const hasSince = (v: GameVersion, since: number) => v.order >= since

// Objetos de tradeos que no existen en todas las versiones del rango.
export const ITEM_SINCE: Record<string, number> = {
  buried_trial_chambers_map: 12100, // cámaras de prueba (1.21)
}
export const itemInVersion = (id: string, v: GameVersion) => v.order >= (ITEM_SINCE[id] ?? 0)
