// Datos cortos del juego que van rotando en el Inicio. Solo Java.
// Una línea como mucho (unos 56 caracteres, que cabe en la ficha del Inicio). `since` usa el mismo `order` que src/lib/version.ts.

import type { Text } from '@/lib/i18n'

export interface Tip {
  icon: string // ruta de textura
  tag: Text
  text: Text
  since?: number
}

export const TIPS: Tip[] = [
  { icon: 'item/rotten_flesh.png', tag: { es: 'Mobs', en: 'Mobs' }, text: { es: 'El mob cap de hostiles es de 70 por jugador.', en: "The hostile mob cap is 70 per player." } },
  { icon: 'item/bone.png', tag: { es: 'Mobs', en: 'Mobs' }, text: { es: 'Los hostiles aparecen entre 24 y 128 bloques de ti.', en: "Hostile mobs spawn 24 to 128 blocks away from you." } },
  { icon: 'item/gunpowder.png', tag: { es: 'Mobs', en: 'Mobs' }, text: { es: 'A más de 128 bloques los mobs desaparecen al instante.', en: "Past 128 blocks, mobs despawn instantly." } },
  { icon: 'item/slime_ball.png', tag: { es: 'Mobs', en: 'Mobs' }, text: { es: 'Los slimes salen en chunks slime bajo Y 40, con cualquier luz.', en: "Slimes spawn in slime chunks below Y 40, at any light." } },
  { icon: 'item/phantom_membrane.png', tag: { es: 'Mobs', en: 'Mobs' }, text: { es: 'Los fantasmas aparecen si llevas 3 días sin dormir.', en: "Phantoms spawn after 3 days without sleeping." } },
  { icon: 'item/music_disc_cat.png', tag: { es: 'Mobs', en: 'Mobs' }, text: { es: 'Un creeper suelta un disco si lo mata un esqueleto.', en: "A creeper drops a music disc if a skeleton kills it." } },
  { icon: 'item/golden_helmet.png', tag: { es: 'Nether', en: 'Nether' }, text: { es: 'Con una pieza de oro puesta los piglins no te atacan.', en: "Wear one piece of gold and piglins will not attack you." } },
  { icon: 'block/carved_pumpkin.png', tag: { es: 'Mobs', en: 'Mobs' }, text: { es: 'Con una calabaza puesta puedes mirar a los endermans.', en: "With a pumpkin on your head you can look at endermen." } },
  { icon: 'item/cat_spawn_egg.png', tag: { es: 'Mobs', en: 'Mobs' }, text: { es: 'Los gatos espantan a creepers y fantasmas.', en: "Cats scare away creepers and phantoms." } },
  { icon: 'item/trident.png', tag: { es: 'Mobs', en: 'Mobs' }, text: { es: 'Un ahogado solo suelta tridente si lo lleva en la mano.', en: "A drowned only drops a trident if it is holding one." } },
  { icon: 'block/obsidian.png', tag: { es: 'Nether', en: 'Nether' }, text: { es: '1 bloque en el Nether son 8 en el Overworld.', en: "1 block in the Nether is 8 in the Overworld." } },
  { icon: 'item/lava_bucket.png', tag: { es: 'Nether', en: 'Nether' }, text: { es: 'En el Nether la lava llega más lejos y corre más rápido.', en: "In the Nether, lava flows farther and faster." } },
  { icon: 'item/water_bucket.png', tag: { es: 'Nether', en: 'Nether' }, text: { es: 'En el Nether no hay agua y las camas explotan.', en: "The Nether has no water and beds explode there." } },
  { icon: 'block/blue_ice.png', tag: { es: 'Viajes', en: 'Travel' }, text: { es: 'En barca por hielo azul vas a unos 70 bloques/s.', en: "A boat on blue ice goes about 70 blocks/s." } },
  { icon: 'item/redstone.png', tag: { es: 'Redstone', en: 'Redstone' }, text: { es: 'Un tick de redstone son 2 ticks de juego, o sea 0,1 s.', en: "One redstone tick is 2 game ticks, so 0.1 s." } },
  { icon: 'block/observer_front.png', tag: { es: 'Redstone', en: 'Redstone' }, text: { es: 'El observador da un pulso de 1 tick de redstone.', en: "An observer gives a 1 redstone tick pulse." } },
  { icon: 'item/comparator.png', tag: { es: 'Redstone', en: 'Redstone' }, text: { es: 'Un comparador da más señal cuanto más lleno está el cofre.', en: "A comparator gives more signal the fuller the chest is." } },
  { icon: 'block/hopper_outside.png', tag: { es: 'Redstone', en: 'Redstone' }, text: { es: 'Una tolva mueve 2,5 objetos por segundo.', en: "A hopper moves 2.5 items per second." } },
  { icon: 'item/clock_00.png', tag: { es: 'Mecánicas', en: 'Mechanics' }, text: { es: 'El random tick speed por defecto es 3.', en: "The default random tick speed is 3." } },
  { icon: 'item/experience_bottle.png', tag: { es: 'Mecánicas', en: 'Mechanics' }, text: { es: 'Lo que hay tirado en el suelo desaparece a los 5 minutos.', en: "Items on the ground despawn after 5 minutes." } },
  { icon: 'item/shulker_shell.png', tag: { es: 'Almacén', en: 'Storage' }, text: { es: 'Una shulker guarda 1.728 objetos y un cofre doble 3.456.', en: "A shulker box holds 1,728 items and a double chest 3,456." } },
  { icon: 'item/emerald.png', tag: { es: 'Aldeanos', en: 'Villagers' }, text: { es: 'Curar un aldeano zombi le baja los precios para siempre.', en: "Curing a zombie villager lowers its prices for good." } },
  { icon: 'item/emerald.png', tag: { es: 'Aldeanos', en: 'Villagers' }, text: { es: 'Los aldeanos se reabastecen hasta 2 veces al día.', en: "Villagers restock up to 2 times a day." } },
  { icon: 'item/golden_carrot.png', tag: { es: 'Aldeanos', en: 'Villagers' }, text: { es: 'Para criar, los aldeanos necesitan comida y camas.', en: "To breed, villagers need food and beds." } },
  { icon: 'item/enchanted_book.png', tag: { es: 'Encantar', en: 'Enchanting' }, text: { es: 'Reparación nunca sale en la mesa de encantamientos.', en: "Mending never shows up in the enchanting table." } },
  { icon: 'block/bookshelf.png', tag: { es: 'Encantar', en: 'Enchanting' }, text: { es: 'La mesa llega al nivel 30 con 15 librerías alrededor.', en: "The table reaches level 30 with 15 bookshelves around it." } },
  { icon: 'block/anvil_top.png', tag: { es: 'Encantar', en: 'Enchanting' }, text: { es: 'Desde 40 niveles el yunque dice "Demasiado caro".', en: "From 40 levels on, the anvil says \"Too Expensive!\"." } },
  { icon: 'block/beacon.png', tag: { es: 'Mecánicas', en: 'Mechanics' }, text: { es: 'Una pirámide de faro completa son 164 bloques.', en: "A full beacon pyramid is 164 blocks." } },
  { icon: 'block/soul_sand.png', tag: { es: 'Mecánicas', en: 'Mechanics' }, text: { es: 'Arena de almas bajo el agua te sube y el magma te baja.', en: "Soul sand under water pushes you up, magma pulls you down." } },
  { icon: 'item/bone_meal.png', tag: { es: 'Granjas', en: 'Farms' }, text: { es: 'Un compostador da harina de hueso al llenar 7 capas.', en: "A composter gives bone meal after filling 7 layers." } },
  { icon: 'item/mace.png', tag: { es: 'Combate', en: 'Combat' }, text: { es: 'La maza hace más daño cuanto más alto caes.', en: "The mace hits harder the higher you fall from." }, since: 12100 },
  { icon: 'block/crafter_top.png', tag: { es: 'Redstone', en: 'Redstone' }, text: { es: 'El fabricador hace la receta con un pulso de redstone.', en: "The crafter crafts the recipe on a redstone pulse." }, since: 12100 },
]
