import { tr } from '@/lib/i18n'
// Mods de Minecraft técnico (Fabric). Los datos vivos (icono, descargas, versiones) se piden a Modrinth.

export type ModCategory = 'schematics' | 'hud' | 'utilidades' | 'carpet' | 'rendimiento' | 'base'

export const MOD_CATEGORIES: { id: ModCategory; label: string }[] = [
  { id: 'schematics', label: 'Schematics' },
  { id: 'hud', label: tr('Información', 'Info') },
  { id: 'utilidades', label: tr('Utilidades', 'Utilities') },
  { id: 'carpet', label: 'Carpet' },
  { id: 'rendimiento', label: tr('Rendimiento', 'Performance') },
  { id: 'base', label: tr('Necesarios', 'Required') },
]

export interface Mod {
  slug: string // id en Modrinth
  name: string
  category: ModCategory
  desc: string
}

export const MODS: Mod[] = [
  { slug: 'litematica', name: 'Litematica', category: 'schematics', desc: tr('Carga schematics como holograma para construir granjas bloque a bloque.', 'Loads schematics as a hologram so you can build farms block by block.') },
  { slug: 'litematica-printer', name: 'Litematica Printer', category: 'schematics', desc: tr('Coloca solo los bloques del schematic al pasar cerca. Mira si tu servidor lo permite.', 'Places the schematic blocks by itself as you walk by. Check if your server allows it.') },
  { slug: 'syncmatica', name: 'Syncmatica', category: 'schematics', desc: tr('Comparte los schematics colocados con todo el servidor.', 'Shares placed schematics with the whole server.') },
  { slug: 'worldedit', name: 'WorldEdit', category: 'schematics', desc: tr('Copiar, pegar y editar zonas enteras (creativo o mundos de prueba).', 'Copy, paste and edit whole areas (creative or test worlds).') },
  { slug: 'minihud', name: 'MiniHUD', category: 'hud', desc: tr('Coordenadas, TPS, slime chunks, zonas de spawn y luz en pantalla.', 'Coordinates, TPS, slime chunks, spawn areas and light on screen.') },
  { slug: 'jade', name: 'Jade', category: 'hud', desc: tr('Información del bloque o mob que miras: crecimiento, contenido de hornos...', 'Info about the block or mob you look at: growth, furnace contents...') },
  { slug: 'appleskin', name: 'AppleSkin', category: 'hud', desc: tr('Saturación y hambre de cada comida.', 'Saturation and hunger of every food.') },
  { slug: 'tweakeroo', name: 'Tweakeroo', category: 'utilidades', desc: tr('Colocación precisa, cambio rápido de hotbar, zoom y decenas de ajustes.', 'Precise placement, quick hotbar swaps, zoom and dozens of tweaks.') },
  { slug: 'item-scroller', name: 'Item Scroller', category: 'utilidades', desc: tr('Mueve objetos entre inventarios en masa con la rueda o arrastrando.', 'Moves items between inventories in bulk with the scroll wheel or by dragging.') },
  { slug: 'carpet', name: 'Carpet', category: 'carpet', desc: tr('Bots (jugadores falsos), contadores de tolvas, perfilado de lag y reglas técnicas.', 'Bots (fake players), hopper counters, lag profiling and technical rules.') },
  { slug: 'carpet-extra', name: 'Carpet Extra', category: 'carpet', desc: tr('Más reglas para Carpet, sobre todo de dispensadores y bloques.', 'More Carpet rules, mostly for dispensers and blocks.') },
  { slug: 'carpet-tis-addition', name: 'Carpet TIS Addition', category: 'carpet', desc: tr('Aún más reglas y herramientas de Carpet, del servidor técnico TIS.', 'Even more Carpet rules and tools, from the TIS technical server.') },
  { slug: 'servux', name: 'Servux', category: 'carpet', desc: tr('Manda datos del servidor a MiniHUD y Litematica (estructuras, entidades...).', 'Sends server data to MiniHUD and Litematica (structures, entities...).') },
  { slug: 'sodium', name: 'Sodium', category: 'rendimiento', desc: tr('Muchos más FPS. Solo cambia el renderizado, no las mecánicas.', 'Way more FPS. Only changes rendering, not mechanics.') },
  { slug: 'lithium', name: 'Lithium', category: 'rendimiento', desc: tr('Optimiza la lógica del juego intentando no cambiar las mecánicas vanilla.', 'Optimizes game logic while trying not to change vanilla mechanics.') },
  { slug: 'fabric-api', name: 'Fabric API', category: 'base', desc: tr('La necesitan casi todos los mods de Fabric.', 'Needed by almost every Fabric mod.') },
  { slug: 'malilib', name: 'MaLiLib', category: 'base', desc: tr('Librería que piden Litematica, MiniHUD, Tweakeroo e Item Scroller.', 'Library required by Litematica, MiniHUD, Tweakeroo and Item Scroller.') },
  { slug: 'modmenu', name: 'Mod Menu', category: 'base', desc: tr('Lista de mods y su configuración desde el menú del juego.', 'Mod list and their settings from the game menu.') },
]
