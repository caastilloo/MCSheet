// Rutas a las texturas del juego. Las descarga el propio programa (comando ensure_textures en Rust)
// y se sirven desde el protocolo "mc" (http://mc.localhost en Windows).
import { invoke } from '@tauri-apps/api/core'
import type { ItemId } from '../data/enchantments'
import game from '../data/game.json'

const BASE = navigator.userAgent.includes('Windows') ? 'http://mc.localhost' : 'mc://localhost'

export const texUrl = (path: string) => `${BASE}/${path}`

export async function loadTextures(): Promise<void> {
  await invoke('ensure_textures', { version: game.version })
  const root = document.documentElement.style
  root.setProperty('--tex-bg', `url(${texUrl('block/deepslate_tiles.png')})`)
  root.setProperty('--tex-sidebar', `url(${texUrl('block/polished_blackstone_bricks.png')})`)
}

export interface IconSpec {
  src: string
  // Recorte dentro de una textura más grande (para objetos sin icono propio, como el escudo).
  crop?: { x: number; y: number; w: number; h: number; sheet: number }
}

const SPECIAL: Partial<Record<ItemId, IconSpec>> = {
  crossbow: { src: texUrl('item/crossbow_standby.png') },
  shield: { src: texUrl('entity/shield/shield_base_nopattern.png'), crop: { x: 1, y: 1, w: 12, h: 22, sheet: 64 } },
}

export const itemIcon = (id: ItemId): IconSpec =>
  SPECIAL[id] ?? { src: texUrl(`item/${game.items[id].mc}.png`) }

export const icon = (name: string): IconSpec => ({ src: texUrl(`item/${name}.png`) })

// Icono a partir de una ruta de textura cualquiera (item/..., block/...).
export const pathIcon = (path: string): IconSpec =>
  path.startsWith('entity/shield/') ? SPECIAL.shield! : { src: texUrl(path) }
