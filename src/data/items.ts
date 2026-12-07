import type { ItemId } from './enchantments'
import { tr } from '@/lib/i18n'

export interface ItemDef {
  id: ItemId
  short: string
  group: string
  best: string[] // encantamientos recomendados, siempre a nivel máximo
  notes: string
}

export const ITEMS: ItemDef[] = [
  { id: 'helmet', short: tr('Casco', 'Helmet'), group: tr('Armadura', 'Armor'),
    best: ['protection', 'respiration', 'aqua_affinity', 'unbreaking', 'mending'],
    notes: 'Espinas casi nadie la pone porque gasta la armadura muy rápido. Lo estándar es Protección IV en las cuatro piezas.' },
  { id: 'chestplate', short: tr('Peto', 'Chestplate'), group: tr('Armadura', 'Armor'),
    best: ['protection', 'unbreaking', 'mending'],
    notes: 'Si usas élitros mucho, ten un peto aparte para cuando no vueles.' },
  { id: 'leggings', short: tr('Grebas', 'Leggings'), group: tr('Armadura', 'Armor'),
    best: ['protection', 'swift_sneak', 'unbreaking', 'mending'],
    notes: 'Sigilo veloz III viene muy bien en granjas y en el Deep Dark, pero solo sale en cofres de ciudades antiguas.' },
  { id: 'boots', short: tr('Botas', 'Boots'), group: tr('Armadura', 'Armor'),
    best: ['protection', 'feather_falling', 'depth_strider', 'soul_speed', 'unbreaking', 'mending'],
    notes: 'Agilidad acuática y Paso helado no son compatibles. Velocidad del alma solo la consigues en bastiones o con piglins.' },
  { id: 'sword', short: tr('Espada', 'Sword'), group: tr('Armas', 'Weapons'),
    best: ['sharpness', 'looting', 'fire_aspect', 'sweeping_edge', 'unbreaking', 'mending'],
    notes: 'Empuje se suele evitar porque aleja a los mobs en las granjas. Contra no muertos, Golpeo V hace más daño que Filo V. Si matas animales para comer, Aspecto ígneo te da la carne cocinada.' },
  { id: 'axe', short: tr('Hacha', 'Axe'), group: tr('Armas', 'Weapons'),
    best: ['efficiency', 'sharpness', 'silk_touch', 'unbreaking', 'mending'],
    notes: 'Con Filo V el hacha de netherita es muy buena arma y desactiva escudos. Toque de seda sirve para librerías y bloques de champiñón, Fortuna para sandías.' },
  { id: 'spear', short: tr('Lanza', 'Spear'), group: tr('Armas', 'Weapons'),
    best: ['sharpness', 'lunge', 'looting', 'fire_aspect', 'unbreaking', 'mending'],
    notes: 'Estocada es exclusiva de la lanza. Gasta hambre cada vez que la usas, así que lleva comida de sobra.' },
  { id: 'mace', short: tr('Maza', 'Mace'), group: tr('Armas', 'Weapons'),
    best: ['density', 'wind_burst', 'fire_aspect', 'unbreaking', 'mending'],
    notes: 'Densidad y Fisura no son compatibles. Densidad para golpes con mucha caída, Fisura contra enemigos con armadura.' },
  { id: 'bow', short: tr('Arco', 'Bow'), group: tr('Armas', 'Weapons'),
    best: ['power', 'punch', 'flame', 'unbreaking', 'mending'],
    notes: 'Infinidad y Reparación no son compatibles. Lo habitual es quedarse con Reparación y llevar flechas encima.' },
  { id: 'crossbow', short: tr('Ballesta', 'Crossbow'), group: tr('Armas', 'Weapons'),
    best: ['quick_charge', 'multishot', 'unbreaking', 'mending'],
    notes: 'Multidisparo y Perforación no son compatibles. Perforación IV va mejor contra mobs en fila.' },
  { id: 'trident', short: tr('Tridente', 'Trident'), group: tr('Armas', 'Weapons'),
    best: ['impaling', 'loyalty', 'channeling', 'unbreaking', 'mending'],
    notes: 'Propulsión acuática no es compatible con Lealtad ni con Conductividad. Mucha gente tiene un tridente de cada tipo.' },
  { id: 'pickaxe', short: tr('Pico', 'Pickaxe'), group: tr('Herramientas', 'Tools'),
    best: ['efficiency', 'fortune', 'unbreaking', 'mending'],
    notes: 'Lo normal es tener dos picos, uno con Fortuna III para menas y otro con Toque de seda.' },
  { id: 'shovel', short: tr('Pala', 'Shovel'), group: tr('Herramientas', 'Tools'),
    best: ['efficiency', 'silk_touch', 'unbreaking', 'mending'],
    notes: 'Toque de seda sirve para coger hierba, micelio, podzol y bloques de nieve.' },
  { id: 'hoe', short: tr('Azada', 'Hoe'), group: tr('Herramientas', 'Tools'),
    best: ['efficiency', 'fortune', 'unbreaking', 'mending'],
    notes: 'Fortuna III da más cultivos. Con Eficiencia V rompe hojas, heno y bloques de sculk al instante.' },
  { id: 'shears', short: tr('Tijeras', 'Shears'), group: tr('Herramientas', 'Tools'),
    best: ['efficiency', 'unbreaking', 'mending'],
    notes: 'Eficiencia V corta lana y hojas más rápido.' },
  { id: 'fishing_rod', short: tr('Caña', 'Fishing Rod'), group: tr('Otros', 'Other'),
    best: ['luck_of_the_sea', 'lure', 'unbreaking', 'mending'],
    notes: 'Una granja de pesca AFK con esta caña es de las mejores fuentes de libros de Reparación.' },
  { id: 'elytra', short: tr('Élitros', 'Elytra'), group: tr('Otros', 'Other'),
    best: ['unbreaking', 'mending'],
    notes: 'Solo admiten Irrompibilidad, Reparación y las maldiciones.' },
  { id: 'shield', short: tr('Escudo', 'Shield'), group: tr('Otros', 'Other'),
    best: ['unbreaking', 'mending'],
    notes: 'Solo admite Irrompibilidad, Reparación y Maldición de desaparición.' },
]
