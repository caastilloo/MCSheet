import { tr } from '@/lib/i18n'
// Datos de referencia rápida (redstone y mecánicas). Los usan sus páginas y la búsqueda.

export interface RedstoneComponent {
  id: string
  delay: string
  what: string
}

export const COMPONENTS: RedstoneComponent[] = [
  { id: 'redstone', delay: '0', what: tr('Señal 15, pierde 1 por bloque', 'Signal 15, loses 1 per block') },
  { id: 'redstone_torch', delay: '1 rt', what: tr('Invierte. Se funde con +8 cambios en 3 s', 'Inverts. Burns out with 8+ changes in 3 s') },
  { id: 'repeater', delay: '1-4 rt', what: tr('Refuerza a 15. Bloqueable por el lado', 'Boosts to 15. Lockable from the side') },
  { id: 'comparator', delay: '1 rt', what: tr('Compara/resta. Lee contenedores', 'Compares/subtracts. Reads containers') },
  { id: 'observer', delay: '1 rt', what: tr('Pulso de 1 rt al cambiar el bloque de delante', '1 rt pulse when the block in front changes') },
  { id: 'piston', delay: '1 rt', what: tr('Empuja hasta 12 bloques', 'Pushes up to 12 blocks') },
  { id: 'sticky_piston', delay: '1 rt', what: tr('Con pulso de 1 rt suelta el bloque', 'A 1 rt pulse drops the block') },
  { id: 'hopper', delay: '8 gt', what: tr('2,5 objetos/s. Se bloquea con señal', '2.5 items/s. Locked by a signal') },
  { id: 'dropper', delay: '2 rt', what: tr('Suelta o pasa 1 objeto por pulso', 'Drops or passes 1 item per pulse') },
  { id: 'dispenser', delay: '2 rt', what: tr('Usa el objeto (agua, flechas, tijeras...)', 'Uses the item (water, arrows, shears...)') },
  { id: 'redstone_lamp', delay: '0 / 2 rt', what: tr('Se apaga con 2 rt de retraso', 'Turns off with a 2 rt delay') },
  { id: 'target', delay: '-', what: tr('Más señal cuanto más al centro', 'More signal the closer to the center') },
  { id: 'daylight_detector', delay: '-', what: tr('Luz del sol. Clic para invertir', 'Sunlight. Click to invert') },
  { id: 'sculk_sensor', delay: '-', what: tr('Vibraciones a 8 bloques', 'Vibrations within 8 blocks') },
  { id: 'slime_block', delay: '-', what: tr('Arrastra bloques. Miel no se pega a slime', 'Drags blocks. Honey does not stick to slime') },
]

export const CONCEPTS: [string, string][] = [
  [tr('Cuasi-conectividad', 'Quasi-connectivity'), tr('Pistones, soltadores y dispensadores se activan si el bloque de encima recibiría señal (solo Java)', 'Pistons, droppers and dispensers turn on if the block above would get power (Java only)')],
  ['BUD', tr('Pistón activado por cuasi-conectividad que espera una actualización', 'A quasi-powered piston waiting for a block update')],
  [tr('Señal fuerte', 'Strong power'), tr('Repetidor o antorcha a un bloque: activa el polvo de al lado', 'A repeater or torch into a block powers the dust next to it')],
  [tr('Reloj rápido', 'Fast clock'), tr('Dos observadores mirándose', 'Two observers facing each other')],
  [tr('Clasificador', 'Item sorter'), tr('Tolva filtro: 18 del objeto + 4 de relleno con nombre', 'Filter hopper: 18 of the item + 4 named fillers')],
]

export interface Tile {
  icon: string // ruta de textura
  value: string
  label: string
  note?: string
}

export const TILE_GROUPS: { title: string; tiles: Tile[] }[] = [
  {
    title: tr('Spawn de mobs', 'Mob spawning'),
    tiles: [
      { icon: 'block/torch.png', value: '0', label: tr('Luz para spawn', 'Spawn light'), note: tr('Overworld (desde 1.18)', 'Overworld (since 1.18)') },
      { icon: 'block/netherrack.png', value: '≤ 11', label: tr('Luz para spawn', 'Spawn light'), note: 'Nether' },
      { icon: 'item/zombie_spawn_egg.png', value: '24-128', label: tr('Distancia de spawn', 'Spawn distance'), note: tr('bloques del jugador', 'blocks from the player') },
      { icon: 'item/barrier.png', value: '128', label: tr('Despawn instantáneo', 'Instant despawn'), note: tr('a más de esa distancia', 'beyond that distance') },
      { icon: 'item/name_tag.png', value: tr('Nombre', 'Name tag'), label: tr('No despawnean', 'No despawn'), note: tr('o si cogen un objeto', 'or if they pick up an item') },
      { icon: 'block/smooth_stone_slab_side.png', value: tr('Losa', 'Slab'), label: tr('Sin spawn encima', 'No spawns on top'), note: tr('también cristal, hojas, alfombras', 'also glass, leaves, carpets') },
    ],
  },
  {
    title: tr('Mundo y tiempo', 'World and time'),
    tiles: [
      { icon: 'item/filled_map.png', value: '16×16', label: 'Chunk', note: tr('F3 + G para ver bordes', 'F3 + G shows borders') },
      { icon: 'block/obsidian.png', value: '1 : 8', label: 'Nether', note: tr('el portal busca a 128 / 16', 'portals search 128 / 16 blocks') },
      { icon: 'item/ender_eye.png', value: '128', label: tr('Perímetro AFK', 'AFK perimeter'), note: tr('sin zonas oscuras dentro', 'no dark spots inside') },
      { icon: 'item/compass_16.png', value: '2', label: 'Spawn chunks', note: tr('regla spawnChunkRadius', 'spawnChunkRadius gamerule') },
      { icon: 'item/clock_00.png', value: '20/s', label: tr('Ticks de juego', 'Game ticks'), note: tr('1 tick = 0,05 s', '1 tick = 0.05 s') },
      { icon: 'item/redstone.png', value: tr('0,1 s', '0.1 s'), label: tr('Tick de redstone', 'Redstone tick'), note: tr('2 ticks de juego', '2 game ticks') },
      { icon: 'item/clock_08.png', value: '20 min', label: tr('Día', 'Day'), note: tr('24.000 ticks', '24,000 ticks') },
      { icon: 'item/wheat_seeds.png', value: '3', label: 'Random tick', note: tr('por sección de 16×16×16', 'per 16×16×16 section') },
    ],
  },
]

export const MOB_CAP_ICONS: Record<string, string> = {
  [tr('Hostiles', 'Hostile')]: 'item/zombie_spawn_egg.png', [tr('Animales', 'Animals')]: 'item/cow_spawn_egg.png',
  [tr('Murciélagos', 'Bats')]: 'item/bat_spawn_egg.png', [tr('Acuáticos', 'Water creatures')]: 'item/squid_spawn_egg.png',
  [tr('Peces', 'Fish')]: 'item/cod_spawn_egg.png', [tr('Ajolotes', 'Axolotls')]: 'item/axolotl_spawn_egg.png',
}

export const KEYS: [string, string][] = [
  ['F3', tr('Coordenadas, chunk, bioma y luz', 'Coordinates, chunk, biome and light')],
  ['F3 + G', tr('Bordes de chunks', 'Chunk borders')],
  ['F3 + B', tr('Cajas de colisión', 'Hitboxes')],
  ['F3 + H', tr('Durabilidad de objetos', 'Item durability')],
  ['/seed', tr('Semilla del mundo', 'World seed')],
]

// Para la búsqueda: los mismos datos como filas de texto.
export const SECTIONS: { title: string; rows: [string, string][] }[] = [
  ...TILE_GROUPS.map((g) => ({ title: g.title, rows: g.tiles.map((t) => [t.label, `${t.value}${t.note ? ` (${t.note})` : ''}`] as [string, string]) })),
  { title: tr('Teclas', 'Keys'), rows: KEYS },
]

export const MOB_CAP: [string, number][] = [
  [tr('Hostiles', 'Hostile'), 70], [tr('Animales', 'Animals'), 10], [tr('Murciélagos', 'Bats'), 15], [tr('Acuáticos', 'Water creatures'), 5], [tr('Peces', 'Fish'), 20], [tr('Ajolotes', 'Axolotls'), 5],
]
