// Los datos numéricos (nivel máximo, coste de yunque, objetos, incompatibilidades, nombres)
// salen de game.json, que genera scripts/fetch-game-data.mjs a partir del juego.
// Aquí solo se añaden las descripciones y los consejos escritos a mano.
import game from './game.json'
import { tr } from '@/lib/i18n'

export type ItemId = keyof typeof game.items
export const GAME_VERSION = game.version

export interface Enchantment {
  id: string
  name: string
  en: string
  maxLevel: number
  itemMult: number
  bookMult: number
  items: ItemId[]
  incompatible: string[]
  treasure: boolean
  curse: boolean
  librarian: boolean
  description: string
  obtain?: string
}

const EXTRA: Record<string, { en: string; description: string; obtain?: string }> = {
  protection: { en: 'Protection', description: tr('Reduce casi todo tipo de daño. Es la protección estándar para las cuatro piezas.', "Reduces almost every kind of damage. The standard protection for all four pieces.") },
  fire_protection: { en: 'Fire Protection', description: tr('Reduce el daño por fuego y lava y acorta el tiempo que pasas ardiendo.', "Reduces fire and lava damage and shortens how long you burn.") },
  blast_protection: { en: 'Blast Protection', description: tr('Reduce el daño y el empuje de las explosiones.', "Reduces explosion damage and knockback.") },
  projectile_protection: { en: 'Projectile Protection', description: tr('Reduce el daño de flechas, tridentes y bolas de fuego.', "Reduces damage from arrows, tridents and fireballs.") },
  feather_falling: { en: 'Feather Falling', description: tr('Reduce mucho el daño por caída.', "Greatly reduces fall damage.") },
  respiration: { en: 'Respiration', description: tr('Aguantas más tiempo bajo el agua.', "You last longer underwater.") },
  aqua_affinity: { en: 'Aqua Affinity', description: tr('Picas a velocidad normal debajo del agua.', "You mine at normal speed underwater.") },
  thorns: { en: 'Thorns', description: tr('Devuelve daño a quien te golpea, pero gasta mucha durabilidad.', "Hurts whoever hits you, but uses a lot of durability.") },
  depth_strider: { en: 'Depth Strider', description: tr('Te mueves más rápido dentro del agua.', "You move faster in water.") },
  frost_walker: { en: 'Frost Walker', description: tr('Congela el agua por la que caminas.', "Freezes the water you walk on.") },
  soul_speed: { en: 'Soul Speed', description: tr('Corres más sobre arena y tierra de almas.', "You run faster on soul sand and soul soil."),
    obtain: tr('Cofres de bastiones y trueques con piglins (libro o botas de hierro).', "Bastion chests and piglin bartering (book or iron boots).") },
  swift_sneak: { en: 'Swift Sneak', description: tr('Vas más rápido agachado.', "You move faster while sneaking."),
    obtain: tr('Solo en cofres de ciudades antiguas (Deep Dark).', "Only in ancient city chests (Deep Dark).") },
  sharpness: { en: 'Sharpness', description: tr('Más daño contra cualquier mob.', "More damage against any mob.") },
  smite: { en: 'Smite', description: tr('Mucho más daño contra no muertos (zombis, esqueletos, wither...).', "Much more damage against undead (zombies, skeletons, wither...).") },
  bane_of_arthropods: { en: 'Bane of Arthropods', description: tr('Más daño contra arañas, lepismas y endermites, y los ralentiza.', "More damage against spiders, silverfish and endermites, and slows them.") },
  knockback: { en: 'Knockback', description: tr('Lanza más lejos a los enemigos. En granjas suele molestar.', "Sends enemies farther. Usually annoying in farms.") },
  fire_aspect: { en: 'Fire Aspect', description: tr('Prende fuego al objetivo. Los animales sueltan la carne ya cocinada.', "Sets the target on fire. Animals drop cooked meat.") },
  looting: { en: 'Looting', description: tr('Más drops y más probabilidad de drops raros.', "More drops and a higher chance of rare drops.") },
  sweeping_edge: { en: 'Sweeping Edge', description: tr('Aumenta el daño del barrido a los mobs de alrededor.', "Increases sweep attack damage to nearby mobs.") },
  lunge: { en: 'Lunge', description: tr('Te impulsa hacia delante con el ataque perforante de la lanza. Gasta hambre, necesitas al menos 7 de comida y no funciona montado, volando ni en el agua.', "Pushes you forward with the spear's piercing attack. Uses hunger, needs at least 7 food and does not work riding, flying or in water.") },
  density: { en: 'Density', description: tr('La maza hace más daño por cada bloque de caída.', "The mace deals more damage for each block fallen.") },
  breach: { en: 'Breach', description: tr('La maza ignora parte de la armadura del objetivo.', "The mace ignores part of the target's armor.") },
  wind_burst: { en: 'Wind Burst', description: tr('Te impulsa hacia arriba después de un golpe en caída.', "Launches you up after a falling hit."),
    obtain: tr('Solo en bóvedas ominosas de las cámaras de prueba.', "Only in ominous vaults in trial chambers.") },
  efficiency: { en: 'Efficiency', description: tr('Rompes bloques más rápido. Con pico de netherita, Eficiencia V y Prisa II la piedra se rompe al instante.', "You break blocks faster. With a netherite pickaxe, Efficiency V and Haste II, stone breaks instantly.") },
  silk_touch: { en: 'Silk Touch', description: tr('Los bloques se sueltan tal cual: menas, cristal, hielo, sculk, librerías...', "Blocks drop as they are: ores, glass, ice, sculk, bookshelves...") },
  fortune: { en: 'Fortune', description: tr('Más drops de menas, cultivos y algunos bloques.', "More drops from ores, crops and some blocks.") },
  power: { en: 'Power', description: tr('Más daño de las flechas.', "More arrow damage.") },
  punch: { en: 'Punch', description: tr('Las flechas empujan más.', "Arrows knock back more.") },
  flame: { en: 'Flame', description: tr('Las flechas prenden fuego al objetivo.', "Arrows set the target on fire.") },
  infinity: { en: 'Infinity', description: tr('Con una flecha normal en el inventario no gastas flechas.', "With one normal arrow in your inventory you never use arrows.") },
  multishot: { en: 'Multishot', description: tr('Dispara tres flechas a la vez gastando solo una.', "Shoots three arrows at once using only one.") },
  piercing: { en: 'Piercing', description: tr('Las flechas atraviesan a varios mobs y atraviesan escudos.', "Arrows go through several mobs and through shields.") },
  quick_charge: { en: 'Quick Charge', description: tr('Cargas la ballesta más rápido.', "You load the crossbow faster.") },
  impaling: { en: 'Impaling', description: tr('Más daño a mobs acuáticos. En Java solo afecta a mobs acuáticos.', "More damage to aquatic mobs. In Java it only affects aquatic mobs.") },
  loyalty: { en: 'Loyalty', description: tr('El tridente vuelve a ti después de lanzarlo.', "The trident comes back to you after you throw it.") },
  riptide: { en: 'Riptide', description: tr('Te lanzas con el tridente si estás en el agua o está lloviendo.', "You launch yourself with the trident in water or rain.") },
  channeling: { en: 'Channeling', description: tr('Invoca un rayo si golpeas a un mob durante una tormenta. Sirve para conseguir creepers cargados.', "Summons lightning if you hit a mob during a thunderstorm. Good for getting charged creepers.") },
  luck_of_the_sea: { en: 'Luck of the Sea', description: tr('Más tesoros al pescar (libros, arcos y cañas encantadas...).', "More treasure when fishing (books, enchanted bows and rods...).") },
  lure: { en: 'Lure', description: tr('Los peces pican antes.', "Fish bite sooner.") },
  unbreaking: { en: 'Unbreaking', description: tr('El objeto pierde durabilidad con menos frecuencia.', "The item loses durability less often.") },
  mending: { en: 'Mending', description: tr('Repara el objeto con la experiencia que recoges. El encantamiento más importante del juego.', "Repairs the item with the XP you pick up. The most important enchantment in the game.") },
  binding_curse: { en: 'Curse of Binding', description: tr('No te puedes quitar la pieza hasta que mueras.', "You cannot take the piece off until you die.") },
  vanishing_curse: { en: 'Curse of Vanishing', description: tr('El objeto desaparece al morir.', "The item disappears when you die.") },
}

export const ENCHANTMENTS: Enchantment[] = game.enchantments.map((g) => {
  const extra = EXTRA[g.id] ?? { en: g.id, description: '' }
  return {
    ...g,
    ...extra,
    items: g.items as ItemId[],
    itemMult: g.anvilCost,
    bookMult: Math.max(1, Math.floor(g.anvilCost / 2)),
    librarian: g.tradeable,
    obtain: g.tradeable ? undefined : extra.obtain ?? tr('No lo venden los aldeanos.', 'Villagers do not sell it.'),
  }
}).sort((a, b) => Number(a.curse) - Number(b.curse)) // maldiciones al final

export const ENCHANTMENTS_BY_ID: Record<string, Enchantment> =
  Object.fromEntries(ENCHANTMENTS.map((e) => [e.id, e]))

export const ITEM_NAMES: Record<ItemId, string> =
  Object.fromEntries(Object.entries(game.items).map(([k, v]) => [k, v.name])) as Record<ItemId, string>

export const incompatibleWith = (id: string): string[] => ENCHANTMENTS_BY_ID[id]?.incompatible ?? []

// Precio en esmeraldas de un libro de bibliotecario: 2 + 3*nivel + aleatorio(0..4+10*nivel),
// el doble si es de tesoro, con un máximo de 64.
export function librarianPrice(e: Enchantment, level: number): [number, number] {
  const mult = e.treasure ? 2 : 1
  return [Math.min(64, (2 + 3 * level) * mult), Math.min(64, (6 + 13 * level) * mult)]
}

const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V']
export const roman = (n: number) => ROMAN[n] ?? String(n)

export function enchantLabel(id: string, level: number): string {
  const e = ENCHANTMENTS_BY_ID[id]
  return e.maxLevel === 1 ? e.name : `${e.name} ${roman(level)}`
}
