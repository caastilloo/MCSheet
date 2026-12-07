// Datos escritos a mano para el módulo de aldeanos. Los tradeos salen de villagers.json (generado del juego).

import { tr } from '@/lib/i18n'

export type Priority = 1 | 2 | 3 | 4

// key: objetos de sus tradeos más importantes (se buscan tanto en lo que compra como en lo que vende).
export const PROFESSION_INFO: Record<string, { priority: Priority; key: string[] }> = {
  librarian: { priority: 1, key: ['paper', 'book', 'enchanted_book', 'bookshelf', 'glass'] },
  cleric: { priority: 2, key: ['rotten_flesh', 'gold_ingot', 'ender_pearl', 'experience_bottle', 'glowstone'] },
  farmer: { priority: 2, key: ['pumpkin', 'melon', 'carrot', 'golden_carrot', 'glistering_melon_slice'] },
  fletcher: { priority: 2, key: ['stick', 'string', 'feather', 'arrow', 'crossbow'] },
  armorer: { priority: 2, key: ['iron_ingot', 'coal', 'diamond_chestplate', 'diamond_helmet', 'shield'] },
  toolsmith: { priority: 3, key: ['iron_ingot', 'flint', 'diamond_pickaxe', 'diamond_axe', 'diamond_shovel'] },
  weaponsmith: { priority: 3, key: ['iron_ingot', 'flint', 'diamond_sword', 'diamond_axe'] },
  cartographer: { priority: 3, key: ['paper', 'glass_pane', 'ocean_monument_map', 'woodland_mansion_map', 'buried_trial_chambers_map'] },
  mason: { priority: 3, key: ['clay_ball', 'stone', 'quartz', 'quartz_block', 'white_glazed_terracotta'] },
  butcher: { priority: 3, key: ['dried_kelp_block', 'sweet_berries', 'coal', 'cooked_porkchop'] },
  shepherd: { priority: 4, key: ['white_wool', 'white_dye', 'white_bed', 'painting'] },
  fisherman: { priority: 4, key: ['string', 'coal', 'cod', 'fishing_rod', 'campfire'] },
  leatherworker: { priority: 4, key: ['leather', 'rabbit_hide', 'saddle', 'leather_chestplate'] },
}

// Chuleta: datos rápidos de aldeanos (icono, dato y explicación corta).
export const CHEATSHEET: { icon: string; k: string; v: string }[] = [
  { icon: 'block/lectern_front.png', k: 'Reroll', v: tr('Rompe y pon el bloque de trabajo antes del primer tradeo', 'Break and replace the job block before the first trade') },
  { icon: 'item/golden_apple.png', k: tr('Curar zombi', 'Cure a zombie'), v: tr('Poción arrojadiza de debilidad + manzana dorada, 3-5 min', 'Splash potion of weakness + golden apple, 3-5 min') },
  { icon: 'item/zombie_villager_spawn_egg.png', k: tr('Zombificar', 'Zombify'), v: tr('Difícil 100%, normal 50%, fácil 0%', 'Hard 100%, normal 50%, easy 0%') },
  { icon: 'item/experience_bottle.png', k: tr('Niveles', 'Levels'), v: tr('Aprendiz 10 XP, Oficial 70, Experto 150, Maestro 250', 'Apprentice 10 XP, Journeyman 70, Expert 150, Master 250') },
  { icon: 'item/clock_00.png', k: tr('Reposición', 'Restock'), v: tr('Hasta 2 veces al día, si llega a su bloque', 'Up to 2 times a day, if it can reach its block') },
  { icon: 'item/emerald.png', k: tr('Tradeos por nivel', 'Trades per level'), v: tr('2 al azar (3 en bibliotecario Maestro)', '2 at random (3 for a Master librarian)') },
  { icon: 'item/villager_spawn_egg.png', k: tr('Sin profesión', 'No profession'), v: tr('Bebés y holgazanes (túnica verde)', 'Babies and nitwits (green robe)') },
  { icon: 'item/barrier.png', k: tr('Precio sube', 'Price goes up'), v: tr('Al agotar un tradeo; baja si no lo usas', 'When a trade runs out; it drops if you stop using it') },
]
