import { tr } from '@/lib/i18n'

export interface ModuleDef {
  path: string
  readonly name: string
  icon: string // nombre de textura de item/
  glint?: boolean
  readonly tagline: string
}

// name y tagline se leen al pintar (getters), así salen en el idioma elegido.
const mod = (path: string, icon: string, name: [string, string], tagline: [string, string], glint?: boolean): ModuleDef => ({
  path,
  icon,
  glint,
  get name() { return tr(...name) },
  get tagline() { return tr(...tagline) },
})

export const MODULES: ModuleDef[] = [
  mod('/aldeanos', 'bell', ['Aldeanos', 'Villagers'], ['Qué vende y qué compra cada uno', 'What each one buys and sells']),
  mod('/encantamientos', 'enchanted_book', ['Encantamientos', 'Enchanting'], ['Mejor combinación y orden en el yunque', 'Best combo and anvil order'], true),
  mod('/granjas', 'hopper', ['Granjas', 'Farms'], ['Diseños y schematics de la comunidad', 'Community designs and schematics']),
  mod('/mapa', 'filled_map', ['Mapa', 'Map'], ['Biomas y estructuras de tu semilla', 'Biomes and structures of your seed']),
  mod('/mods', 'knowledge_book', ['Mods', 'Mods'], ['Litematica, Carpet, MiniHUD y más', 'Litematica, Carpet, MiniHUD and more']),
  mod('/referencia', 'redstone', ['Referencia', 'Reference'], ['Mecánicas, redstone y calculadoras', 'Mechanics, redstone and calculators']),
]
