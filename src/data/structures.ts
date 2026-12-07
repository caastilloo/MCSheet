import { tr } from '@/lib/i18n'
// Estructuras que se pueden mostrar en el mapa. 't' es el número de tipo en cubiomes (enum StructureType).
// maxBpp: a partir de cuántos bloques por píxel se dejan de mostrar (para no llenar el mapa de iconos).

export const DIM = { overworld: 0, nether: -1, end: 1 } as const

export interface StructureDef {
  t: number
  name: string
  short?: string // nombre corto para el panel del mapa
  dim: number
  icon: string // ruta de textura
  color: string
  maxBpp: number
  defaultOn: boolean
  since?: number // versión desde la que existe (order de src/lib/version.ts)
}

export const STRUCTURES: StructureDef[] = [
  { t: 5, name: tr('Aldea', 'Village'), dim: 0, icon: 'item/bell.png', color: '#f2c14e', maxBpp: 48, defaultOn: true },
  { t: 1, name: tr('Pirámide del desierto', 'Desert pyramid'), short: tr('Pirámide', 'Pyramid'), dim: 0, icon: 'block/chiseled_sandstone.png', color: '#e8d18b', maxBpp: 24, defaultOn: true },
  { t: 2, name: tr('Templo de la jungla', 'Jungle temple'), short: tr('Templo jungla', 'Jungle temple'), dim: 0, icon: 'block/mossy_cobblestone.png', color: '#6fbf4a', maxBpp: 24, defaultOn: true },
  { t: 3, name: tr('Cabaña de bruja', 'Witch hut'), short: tr('Cabaña bruja', 'Witch hut'), dim: 0, icon: 'item/cauldron.png', color: '#8e7cc3', maxBpp: 24, defaultOn: true },
  { t: 4, name: tr('Iglú', 'Igloo'), dim: 0, icon: 'item/snowball.png', color: '#dff3ff', maxBpp: 16, defaultOn: false },
  { t: 10, name: tr('Puesto de saqueadores', 'Pillager outpost'), short: tr('Saqueadores', 'Outpost'), dim: 0, icon: 'item/crossbow_standby.png', color: '#a0a0a0', maxBpp: 32, defaultOn: true },
  { t: 9, name: tr('Mansión del bosque', 'Woodland mansion'), short: tr('Mansión', 'Mansion'), dim: 0, icon: 'item/totem_of_undying.png', color: '#c9a227', maxBpp: 256, defaultOn: true },
  { t: 8, name: tr('Monumento oceánico', 'Ocean monument'), short: tr('Monumento', 'Monument'), dim: 0, icon: 'item/prismarine_shard.png', color: '#5fd3c4', maxBpp: 64, defaultOn: true },
  { t: 13, name: tr('Ciudad antigua', 'Ancient city'), dim: 0, icon: 'item/echo_shard.png', color: '#1fa6b8', maxBpp: 32, defaultOn: true },
  { t: 24, name: tr('Cámaras de prueba', 'Trial chambers'), dim: 0, icon: 'item/trial_key.png', color: '#d98c3c', maxBpp: 32, defaultOn: true, since: 12100 },
  { t: 23, name: tr('Ruinas de senderos', 'Trail ruins'), short: tr('Ruinas sendero', 'Trail ruins'), dim: 0, icon: 'item/brush.png', color: '#c2763d', maxBpp: 16, defaultOn: false },
  { t: 7, name: tr('Naufragio', 'Shipwreck'), dim: 0, icon: 'item/oak_boat.png', color: '#9b6b3d', maxBpp: 12, defaultOn: false },
  { t: 6, name: tr('Ruinas oceánicas', 'Ocean ruins'), short: tr('Ruinas marinas', 'Ocean ruins'), dim: 0, icon: 'block/mossy_stone_bricks.png', color: '#7f9c7f', maxBpp: 12, defaultOn: false },
  { t: 14, name: tr('Tesoro enterrado', 'Buried treasure'), short: tr('Tesoro', 'Treasure'), dim: 0, icon: 'item/heart_of_the_sea.png', color: '#3fa9f5', maxBpp: 4, defaultOn: false },
  { t: 11, name: tr('Portal en ruinas', 'Ruined portal'), dim: 0, icon: 'block/crying_obsidian.png', color: '#a64dff', maxBpp: 12, defaultOn: false },
  { t: 18, name: tr('Fortaleza del Nether', 'Nether fortress'), short: tr('Fortaleza', 'Fortress'), dim: -1, icon: 'item/blaze_rod.png', color: '#ff8a3d', maxBpp: 32, defaultOn: true },
  { t: 19, name: tr('Bastión', 'Bastion'), dim: -1, icon: 'block/gilded_blackstone.png', color: '#f2c14e', maxBpp: 32, defaultOn: true },
  { t: 12, name: tr('Portal en ruinas', 'Ruined portal'), dim: -1, icon: 'block/crying_obsidian.png', color: '#a64dff', maxBpp: 12, defaultOn: false },
  { t: 20, name: tr('Ciudad del End', 'End city'), dim: 1, icon: 'item/shulker_shell.png', color: '#c792ea', maxBpp: 32, defaultOn: true },
]

// Marcadores especiales (no son tipos de cubiomes)
export const STRONGHOLD = { name: tr('Fortaleza (portal al End)', 'Stronghold (End portal)'), short: tr('Fortaleza', 'Stronghold'), icon: 'item/ender_eye.png', color: '#4fd18b' }
export const SPAWN = { name: tr('Punto de aparición', 'World spawn'), short: 'Spawn', icon: 'item/compass_16.png', color: '#ffffff' }

export interface VersionOption {
  value: string // versión para cubiomes
  label: string
}
