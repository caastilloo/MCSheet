// Granjas típicas de Minecraft técnico, de la más básica a la más avanzada.
// Las tasas son orientativas: dependen mucho del diseño, del tamaño y de que estés cerca (chunks cargados).

import { isEn, tr } from '@/lib/i18n'
import { FARMS_EN } from './farms.en'

export type FarmLevel = 1 | 2 | 3
export type FarmCategory = 'granja' | 'maquina' | 'duplicador' | 'decoracion'
export const CATEGORY_LABEL: Record<FarmCategory, string> = {
  granja: tr('Granjas', 'Farms'), maquina: tr('Máquinas', 'Machines'), duplicador: tr('Duplicadores y exploits', 'Dupers and exploits'), decoracion: tr('Decoraciones', 'Builds'),
}
// ¿Existe o funciona esta granja/máquina en la versión elegida?
export const availableIn = (f: { since?: number; until?: number }, order: number) =>
  (f.since === undefined || order >= f.since) && (f.until === undefined || order <= f.until)

export const LEVEL_LABEL: Record<FarmLevel, string> = { 1: tr('Básica', 'Basic'), 2: tr('Media', 'Medium'), 3: tr('Avanzada', 'Advanced') }

export interface Farm {
  id: string
  name: string
  level: FarmLevel
  icon: string // ruta de textura
  produces: string[] // ids de objetos
  rate: string
  summary: string
  needs: string[]
  sellTo: { prof: string; item: string }[]
  tips: string[]
  query: string // término de búsqueda (en inglés, que es donde hay más diseños)
  category?: FarmCategory // por defecto 'granja'
  warn?: string // aviso corto (p. ej. depende de la versión)
  since?: number // primera versión en la que funciona (order de src/lib/version.ts)
  until?: number // última versión en la que funciona
  mega?: boolean // granja enorme que produce muchísimo
}

export const FARMS: Farm[] = [
  {
    id: 'bambu', query: 'bamboo farm', name: 'Granja de bambú', level: 1, icon: 'item/bamboo.png',
    produces: ['bamboo', 'stick'], rate: '~5.000-20.000 bambú/h',
    summary: 'Filas de bambú con un observador encima de cada una. Cuando crece, el observador activa un pistón que lo rompe y una tolva lo recoge.',
    needs: ['Bambú (jungla)', 'Observadores', 'Pistones', 'Tolvas o cintas de agua'],
    sellTo: [{ prof: 'fletcher', item: 'stick' }],
    tips: [
      'Con 2 de bambú se fabrica 1 palo, y el flechero compra 32 palos por esmeralda.',
      'El bambú también sirve de combustible para hornos automáticos.',
    ],
  },
  {
    id: 'arboles', query: 'tree farm', name: 'Granja de árboles', level: 1, icon: 'block/oak_log.png',
    produces: ['oak_log', 'stick'], rate: '~1.000 troncos/h (a mano)',
    summary: 'La versión sencilla es plantar una zona de árboles y talarla con un hacha con Eficiencia V. Las automáticas usan TNT o máquinas voladoras, y ya son avanzadas.',
    needs: ['Brotes y harina de hueso', 'Hacha con Eficiencia V y Reparación'],
    sellTo: [{ prof: 'fletcher', item: 'stick' }],
    tips: ['Los abetos de 2x2 dan mucha madera por brote si los haces crecer con harina de hueso.'],
  },
  {
    id: 'calabazas', query: 'pumpkin melon farm', name: 'Calabazas y sandías', level: 1, icon: 'block/pumpkin_side.png',
    produces: ['pumpkin', 'melon'], rate: '~800-2.000/h',
    summary: 'Tallos en tierra de cultivo con un observador mirando al hueco donde sale el fruto. Cuando aparece, un pistón lo rompe y cae a una tolva.',
    needs: ['Semillas de calabaza o sandía', 'Observadores', 'Pistones', 'Tierra de cultivo con agua'],
    sellTo: [{ prof: 'farmer', item: 'pumpkin' }, { prof: 'farmer', item: 'melon' }],
    tips: [
      'El agricultor compra 6 calabazas o 4 sandías (el bloque entero) por esmeralda.',
      'Solo crece si los chunks están cargados, así que haz la granja cerca de donde estés.',
    ],
  },
  {
    id: 'cana', query: 'sugar cane farm', name: 'Caña de azúcar', level: 1, icon: 'item/sugar_cane.png',
    produces: ['sugar_cane', 'paper'], rate: '~1.000-3.000/h',
    summary: 'Igual que la de calabazas: un observador detecta cuando la caña crece al tercer bloque y un pistón la rompe.',
    needs: ['Caña de azúcar', 'Agua al lado de cada fila', 'Observadores', 'Pistones'],
    sellTo: [{ prof: 'librarian', item: 'paper' }, { prof: 'cartographer', item: 'paper' }],
    tips: ['3 cañas dan 3 de papel, y bibliotecario y cartógrafo compran 24 de papel por esmeralda. El papel también sirve para cohetes.'],
  },
  {
    id: 'algas', query: 'kelp farm', name: 'Granja de algas', level: 1, icon: 'item/kelp.png',
    produces: ['kelp', 'dried_kelp_block'], rate: '~1.000-3.000/h',
    summary: 'Algas plantadas en columnas de agua con observadores y pistones que las cortan. Se recogen con tolvas o con un aldeano/cinta de agua.',
    needs: ['Algas', 'Observadores', 'Pistones', 'Horno para secarlas'],
    sellTo: [{ prof: 'butcher', item: 'dried_kelp_block' }],
    tips: [
      'Seca las algas en un horno, haz bloques (9 algas secas) y el carnicero compra 10 bloques por esmeralda.',
      'Los bloques de alga seca también son combustible: así el horno se alimenta solo.',
    ],
  },
  {
    id: 'cultivos', query: 'villager crop farm', name: 'Cultivos con aldeanos', level: 1, icon: 'item/wheat.png',
    produces: ['wheat', 'carrot', 'potato', 'beetroot'], rate: '~500-1.500/h',
    summary: 'Aldeanos agricultores cuidan un campo de cultivos. Cuando tienen el inventario lleno, tiran comida a otros aldeanos y tú la recoges con tolvas.',
    needs: ['Aldeanos agricultores con compostador', 'Campo de cultivo', 'Tolvas debajo de donde se paran'],
    sellTo: [{ prof: 'farmer', item: 'carrot' }, { prof: 'farmer', item: 'potato' }],
    tips: ['Las zanahorias y patatas se venden al agricultor, y además sirven para criar más aldeanos.'],
  },
  {
    id: 'hierro', query: 'iron farm', name: 'Granja de hierro', level: 2, icon: 'item/iron_ingot.png',
    produces: ['iron_ingot', 'poppy'], rate: '~300-1.000 lingotes/h',
    summary: 'Aldeanos que se asustan al ver un zombi invocan gólems de hierro. Los gólems caen a lava o a un bloque de magma y sueltan hierro.',
    needs: ['3 aldeanos (mejor más) con camas', 'Un zombi a la vista de ellos', 'Lava o bloques que hagan daño', 'Tolva y cofre'],
    sellTo: [{ prof: 'armorer', item: 'iron_ingot' }, { prof: 'toolsmith', item: 'iron_ingot' }, { prof: 'weaponsmith', item: 'iron_ingot' }],
    tips: [
      'Los tres herreros compran 4 lingotes por esmeralda.',
      'Pon un nombre al zombi con una etiqueta para que no desaparezca, y que no le dé el sol.',
      'Hazla lejos de otras aldeas o de tu sala de tradeos para que los gólems no aparezcan en otro sitio.',
    ],
  },
  {
    id: 'spawner-zombi', query: 'zombie spawner xp farm', name: 'Spawner de zombis o esqueletos', level: 2, icon: 'item/rotten_flesh.png',
    produces: ['rotten_flesh', 'bone', 'arrow', 'experience_bottle'], rate: '~200-400 objetos/h',
    summary: 'Usa la jaula de una mazmorra. Los mobs que salen se llevan con agua a un punto donde caen y quedan con poca vida para rematarlos y sacar experiencia.',
    needs: ['Una mazmorra con jaula (búscalas en cuevas)', 'Agua', 'Bloques para la caída'],
    sellTo: [{ prof: 'cleric', item: 'rotten_flesh' }],
    tips: [
      'El clérigo compra 32 de carne podrida por esmeralda.',
      'Es la primera granja de experiencia que suele hacer la gente: perfecta para reparar y encantar.',
    ],
  },
  {
    id: 'mobs', query: 'mob farm', name: 'Granja de mobs general', level: 2, icon: 'item/gunpowder.png',
    produces: ['gunpowder', 'bone', 'string', 'rotten_flesh', 'arrow'], rate: '~1.000-2.000 objetos/h',
    summary: 'Una plataforma oscura (luz 0) lejos del suelo, normalmente sobre el océano, donde aparecen mobs que se empujan con agua a una caída.',
    needs: ['Muchos bloques', 'Agua', 'Losas o trampillas', 'Estar a 24-128 bloques de la plataforma (perímetro AFK)'],
    sellTo: [{ prof: 'cleric', item: 'rotten_flesh' }, { prof: 'fisherman', item: 'string' }],
    tips: [
      'Funciona mucho mejor si iluminas o rellenas las cuevas de alrededor, porque compiten por el límite de mobs.',
      'La pólvora es la base de los cohetes para volar con élitros.',
    ],
  },
  {
    id: 'slime', query: 'slime farm', name: 'Granja de slimes', level: 2, icon: 'item/slime_ball.png',
    produces: ['slime_ball'], rate: '~100-500 bolas/h',
    summary: 'Los slimes aparecen en los slime chunks por debajo de la capa 40. Se hace una plataforma en esos chunks y se matan con gólems o a mano.',
    needs: ['Encontrar un slime chunk (en el mapa de semilla)', 'Plataformas debajo de Y 40'],
    sellTo: [],
    tips: ['Las bolas de slime sirven para pistones pegajosos y bloques de slime, imprescindibles en redstone.'],
  },
  {
    id: 'lana', query: 'wool farm', name: 'Granja de lana', level: 2, icon: 'block/white_wool.png',
    produces: ['white_wool'], rate: '~500-1.500/h',
    summary: 'Ovejas encerradas sobre hierba con un dispensador con tijeras que las esquila cuando les crece la lana.',
    needs: ['Ovejas', 'Dispensadores con tijeras', 'Reloj de redstone u observadores'],
    sellTo: [{ prof: 'shepherd', item: 'white_wool' }],
    tips: ['El pastor compra 18 de lana por esmeralda.'],
  },
  {
    id: 'oro', query: 'gold farm', name: 'Granja de oro', level: 3, icon: 'item/gold_ingot.png',
    produces: ['gold_nugget', 'gold_ingot', 'rotten_flesh'], rate: '~5.000-30.000 pepitas/h',
    summary: 'Se hace encima del techo de bedrock del Nether. Los piglins zombificados que aparecen se atraen con una tortuga o pegándoles y caen a una zona donde mueren.',
    needs: ['Llegar al techo del Nether', 'Muchísimos bloques', 'Tortuga o huevo de tortuga para atraerlos'],
    sellTo: [{ prof: 'cleric', item: 'gold_ingot' }],
    tips: [
      'El clérigo compra 3 lingotes de oro por esmeralda: de las mejores fuentes de esmeraldas del juego.',
      'Da también muchísima experiencia y carne podrida.',
    ],
  },
  {
    id: 'raid', query: 'raid farm', name: 'Granja de saqueadores', level: 3, icon: 'item/totem_of_undying.png',
    produces: ['emerald', 'totem_of_undying', 'redstone', 'gunpowder'], rate: '~300-1.000 esmeraldas/h',
    summary: 'Provoca asaltos una y otra vez con el efecto Mal presagio. Los saqueadores aparecen en un punto controlado y mueren en una caída o con lava.',
    needs: ['Un puesto de saqueadores', 'Una aldea artificial (cama y aldeano)', 'Mucha construcción'],
    sellTo: [],
    tips: ['Da tótems de la inmortalidad, que no se pueden conseguir de otra forma salvo en mansiones.'],
  },
  {
    id: 'guardianes', query: 'guardian farm', name: 'Granja de guardianes', level: 3, icon: 'item/prismarine_shard.png',
    produces: ['prismarine_shard', 'prismarine_crystals', 'cod'], rate: '~3.000-6.000 objetos/h',
    summary: 'Se vacía un monumento oceánico y se convierte en una zona donde aparecen guardianes que se llevan a una muerte común.',
    needs: ['Un monumento oceánico (en el mapa de semilla)', 'Vaciar el agua (esponjas o arena)', 'Paciencia'],
    sellTo: [],
    tips: ['Es de las mejores granjas de experiencia del juego.'],
  },
  {
    id: 'enderman', query: 'enderman farm', name: 'Granja de endermans', level: 3, icon: 'item/ender_pearl.png',
    produces: ['ender_pearl'], rate: '~1.000-3.000 perlas/h',
    summary: 'En el End, lejos de la isla principal, una plataforma donde los endermans aparecen y caen. Se atraen con un endermite.',
    needs: ['Haber matado al dragón', 'Llegar a las islas exteriores', 'Un endermite con nombre'],
    sellTo: [],
    tips: ['Sube de 0 a 30 niveles en muy poco tiempo, ideal para encantar en mesa.'],
  },
  // ---- Añadidas ----
  {
    id: 'pollos', query: 'chicken farm', name: 'Granja de pollos', level: 1, icon: 'item/egg.png',
    produces: ['chicken', 'cooked_chicken', 'egg', 'feather'], rate: '~300-600 pollos/h',
    summary: 'Gallinas que ponen huevos, un dispensador los lanza y los pollitos crecen hasta morir con lava o en un horno con tolva (salen cocinados).',
    needs: ['Gallinas', 'Dispensador', 'Tolvas', 'Lava o losas de magma'],
    sellTo: [{ prof: 'butcher', item: 'chicken' }, { prof: 'fletcher', item: 'feather' }],
    tips: [],
  },
  {
    id: 'vacas', query: 'cow farm leather', name: 'Granja de vacas', level: 1, icon: 'item/leather.png',
    produces: ['leather', 'beef'], rate: '~100-300 cuero/h',
    summary: 'Vacas criadas en un espacio pequeño; las adultas suben a una zona donde se matan y las crías se quedan abajo.',
    needs: ['Vacas', 'Trigo para criar', 'Dispensador o aldeano agricultor'],
    sellTo: [{ prof: 'leatherworker', item: 'leather' }, { prof: 'butcher', item: 'beef' }],
    tips: [],
  },
  {
    id: 'bayas', query: 'sweet berry farm', name: 'Granja de bayas dulces', level: 1, icon: 'item/sweet_berries.png',
    produces: ['sweet_berries'], rate: '~500-1.000/h',
    summary: 'Arbustos de bayas que un dispensador con harina de hueso o un zorro recogen solos.',
    needs: ['Bayas dulces', 'Dispensadores o zorros', 'Tolvas'],
    sellTo: [{ prof: 'butcher', item: 'sweet_berries' }],
    tips: [],
  },
  {
    id: 'cactus', query: 'cactus farm', name: 'Granja de cactus', level: 1, icon: 'block/cactus_side.png',
    produces: ['cactus', 'green_dye'], rate: '~1.000-5.000/h',
    summary: 'Cactus que se rompen solos al crecer contra un bloque. Sin redstone y con el horno da experiencia al hacer tinte verde.',
    needs: ['Cactus', 'Arena', 'Vallas o bloques al lado', 'Tolvas'],
    sellTo: [],
    tips: [],
  },
  {
    id: 'verruga', query: 'nether wart farm', name: 'Verrugas del Nether', level: 1, icon: 'item/nether_wart.png',
    produces: ['nether_wart'], rate: '~500-1.500/h',
    summary: 'Verrugas plantadas en arena de almas. Se recogen a mano con Fortuna o con pistones cuando crecen.',
    needs: ['Verrugas del Nether', 'Arena de almas'],
    sellTo: [{ prof: 'cleric', item: 'nether_wart' }],
    tips: [],
  },
  {
    id: 'piedra', query: 'stone generator', name: 'Generador de piedra', level: 1, icon: 'block/cobblestone.png',
    produces: ['cobblestone', 'stone'], rate: '~3.000-20.000/h',
    summary: 'Lava y agua generan roca sin fin. Las versiones automáticas la rompen con pistones o TNT.',
    needs: ['Cubo de lava', 'Cubo de agua', 'Pico con Eficiencia o pistones'],
    sellTo: [{ prof: 'mason', item: 'stone' }],
    tips: [],
  },
  {
    id: 'pesca', query: 'afk fish farm', name: 'Pesca AFK', level: 1, icon: 'item/fishing_rod.png',
    produces: ['cod', 'enchanted_book', 'saddle', 'name_tag'], rate: '~300-500 objetos/h',
    summary: 'Un punto de pesca en mar abierto con una trampilla para que la caña recoja sola. Da tesoros: libros, sillas, etiquetas...',
    needs: ['Caña con Suerte marina y Atracción', 'Agua al aire libre'],
    sellTo: [{ prof: 'fisherman', item: 'cod' }],
    tips: [],
  },
  {
    id: 'aranas', query: 'spider spawner farm', name: 'Spawner de arañas', level: 2, icon: 'item/string.png',
    produces: ['string', 'spider_eye'], rate: '~300-600 cuerdas/h',
    summary: 'Una jaula de arañas (o de arañas de cueva en minas) con agua que las lleva a una caída.',
    needs: ['Jaula de arañas', 'Agua', 'Bloques para la caída'],
    sellTo: [{ prof: 'fletcher', item: 'string' }, { prof: 'fisherman', item: 'string' }],
    tips: [],
  },
  {
    id: 'creepers', query: 'creeper farm', name: 'Granja de creepers', level: 2, icon: 'item/gunpowder.png',
    produces: ['gunpowder'], rate: '~1.000-3.000 pólvora/h',
    summary: 'Plataformas oscuras con trampillas o gatos alrededor para que solo aparezcan creepers. Pólvora para cohetes.',
    needs: ['Muchos bloques', 'Trampillas o gatos', 'Perímetro AFK limpio'],
    sellTo: [],
    tips: [],
  },
  {
    id: 'ahogados', query: 'drowned farm', name: 'Granja de ahogados', level: 2, icon: 'item/trident.png',
    produces: ['trident', 'copper_ingot', 'rotten_flesh', 'nautilus_shell'], rate: '~500-1.500 objetos/h',
    summary: 'En un río u océano, plataformas de agua oscura donde aparecen ahogados. Es la forma de conseguir tridentes.',
    needs: ['Bioma de río u océano', 'Agua', 'Zona oscura'],
    sellTo: [{ prof: 'cleric', item: 'rotten_flesh' }],
    tips: [],
  },
  {
    id: 'brujas', query: 'witch farm', name: 'Granja de brujas', level: 3, icon: 'item/glowstone_dust.png',
    produces: ['redstone', 'glowstone_dust', 'glass_bottle', 'sugar'], rate: '~1.000-2.000 objetos/h',
    summary: 'Se construye sobre una cabaña de bruja: las brujas solo aparecen en su zona. Búscala en el mapa de semilla.',
    needs: ['Una cabaña de bruja', 'Plataformas en su zona', 'Iluminar la zona de alrededor'],
    sellTo: [{ prof: 'cleric', item: 'glass_bottle' }],
    tips: [],
  },
  {
    id: 'trueque', query: 'piglin bartering farm', name: 'Trueque con piglins', level: 3, icon: 'block/gilded_blackstone.png',
    produces: ['ender_pearl', 'string', 'obsidian', 'soul_sand'], rate: '~600 trueques/h por piglin',
    summary: 'Piglins encerrados a los que un dispensador tira lingotes de oro. Va genial con una granja de oro.',
    needs: ['Piglins en el Nether (en el Overworld se zombifican)', 'Dispensador con oro', 'Tolvas'],
    sellTo: [],
    tips: [],
  },
  {
    id: 'shulkers', query: 'shulker farm', name: 'Granja de shulkers', level: 3, icon: 'item/shulker_shell.png',
    produces: ['shulker_shell'], rate: '~100-300 caparazones/h',
    summary: 'En una ciudad del End: un shulker que se golpea a sí mismo con su bala clona a otros que caen a una zona de muerte.',
    needs: ['Una ciudad del End', 'Un shulker', 'Construcción en el End'],
    sellTo: [],
    tips: [],
  },
  // ---- Más granjas ----
  {
    id: 'blaze', query: 'blaze farm', name: 'Spawner de blazes', level: 2, icon: 'item/blaze_rod.png',
    produces: ['blaze_rod'], rate: '~300-600 varas/h + XP', sellTo: [], tips: [], needs: ['Jaula de blazes (fortaleza del Nether)'],
    summary: 'Alrededor de la jaula de una fortaleza: los blazes se llevan a una caída o se matan a mano. Varas para pociones y XP.',
  },
  {
    id: 'wither', query: 'wither skeleton farm', name: 'Esqueletos wither', level: 3, icon: 'item/wither_skeleton_spawn_egg.png',
    produces: ['coal', 'bone', 'nether_star'], rate: '~10-30 cráneos/h', sellTo: [], tips: [], needs: ['Una fortaleza del Nether', 'Despejar la zona'],
    summary: 'Plataformas en una fortaleza del Nether para que solo aparezcan esqueletos wither. Cráneos para invocar al Wither (estrella del Nether).',
  },
  {
    id: 'magma', query: 'magma cube farm', name: 'Cubos de magma', level: 2, icon: 'item/magma_cream.png',
    produces: ['magma_cream'], rate: '~500-1.500 cremas/h', sellTo: [], tips: [], needs: ['Bioma deltas de basalto o bastión'],
    summary: 'En deltas de basalto o en un bastión. La crema de magma sirve para bloques de magma y pociones de resistencia al fuego.',
  },
  {
    id: 'ranas', query: 'froglight farm', name: 'Luces de rana', level: 3, icon: 'block/pearlescent_froglight_side.png',
    produces: ['ochre_froglight', 'verdant_froglight', 'pearlescent_froglight'], rate: '~200-600/h', sellTo: [], tips: [], needs: ['Ranas de los 3 tipos', 'Cubos de magma pequeños'],
    summary: 'Ranas que se comen cubos de magma pequeños y sueltan luces de rana. Cada tipo de rana da un color.',
  },
  {
    id: 'miel', query: 'honey farm', name: 'Miel y panales', level: 1, icon: 'item/honey_bottle.png',
    produces: ['honey_bottle', 'honeycomb'], rate: '~100-300/h', sellTo: [], tips: [], needs: ['Colmenas con abejas', 'Flores', 'Dispensadores con botellas o tijeras'],
    summary: 'Colmenas con observadores que detectan cuando están llenas y dispensadores que sacan miel o panales.',
  },
  {
    id: 'harina', query: 'bone meal farm', name: 'Harina de hueso', level: 1, icon: 'item/bone_meal.png',
    produces: ['bone_meal'], rate: '~1.000-3.000/h', sellTo: [], tips: [], needs: ['Compostadores', 'Una granja de plantas (algas, hierba...)'],
    summary: 'Plantas que se compostan solas en compostadores. La harina vuelve a la granja y el excedente te lo quedas.',
  },
  {
    id: 'tortugas', query: 'turtle scute farm', name: 'Escamas de tortuga', level: 2, icon: 'item/turtle_scute.png',
    produces: ['turtle_scute'], rate: '~20-60 escamas/h', sellTo: [{ prof: 'cleric', item: 'turtle_scute' }], tips: [], needs: ['Tortugas', 'Arena y agua'],
    summary: 'Tortugas que crían en la playa; al crecer las crías sueltan una escama. Para cascos de tortuga y pociones.',
  },
  // ---- Máquinas ----
  {
    id: 'mob-switch', category: 'maquina', query: 'mob switch', name: 'Mob switch', level: 2, icon: 'item/minecart.png',
    produces: [], rate: 'Enciende o apaga el spawn', sellTo: [], tips: [], needs: ['Mobs guardados en un chunk cargado', 'Pistones'],
    summary: 'Llena el mob cap con mobs guardados para que no aparezcan más. Se usa para apagar granjas o para que solo salga un tipo de mob.',
  },
  {
    id: 'world-eater', category: 'maquina', query: 'world eater', name: 'World eater', level: 3, icon: 'block/tnt_side.png',
    produces: ['cobblestone', 'raw_iron', 'coal', 'diamond'], rate: 'Vacía chunks enteros', sellTo: [], tips: [], needs: ['TNT ilimitada (duplicador)', 'Máquinas voladoras', 'Mucha construcción'],
    summary: 'Máquina voladora con TNT que excava un área entera hasta la bedrock y recoge los bloques. Para perímetros y minería masiva.',
  },
  {
    id: 'perlas', category: 'maquina', query: 'pearl stasis chamber', name: 'Estación de TP (perlas)', level: 1, icon: 'item/ender_pearl.png',
    produces: [], rate: 'TP a tu base desde donde sea', sellTo: [], tips: [], needs: ['Perlas de ender', 'Agua y trampillas', 'Chunks cargados'],
    summary: 'Cámara de estasis: una perla se queda flotando en agua y, al soltarla (a mano o con un amigo/bot), te teletransporta allí.',
  },
  {
    id: 'bedrock', category: 'maquina', query: 'bedrock breaker', name: 'Rompedor de bedrock', level: 2, icon: 'block/bedrock.png',
    produces: [], rate: 'Rompe bedrock y portales del End', sellTo: [], tips: [], needs: ['Pistón', 'TNT o palanca', 'Antorcha de redstone'],
    summary: 'Truco de pistones con el que se rompe bedrock. Para hacer granjas en el techo del Nether o mover portales del End.',
  },
  {
    id: 'voladora', category: 'maquina', query: 'flying machine', name: 'Máquina voladora', level: 2, icon: 'block/slime_block.png',
    produces: [], rate: 'Se mueve sola en una dirección', sellTo: [], tips: [], needs: ['Bloques de slime o miel', 'Observadores', 'Pistones'],
    summary: 'Observadores, pistones y slime que se empujan entre sí y avanzan solos. La base de world eaters y tuneladoras.',
  },
  {
    id: 'tuneladora', category: 'maquina', query: 'tunnel bore', name: 'Tuneladora', level: 3, icon: 'item/diamond_pickaxe.png',
    produces: ['cobblestone', 'raw_iron', 'coal'], rate: 'Túneles de 3x3 o más', sellTo: [], tips: [], needs: ['Máquina voladora', 'TNT o pistones', 'Combustible'],
    summary: 'Máquina voladora que va abriendo un túnel por el Nether o el Overworld, ideal para autopistas del Nether.',
  },
  {
    id: 'almacen', category: 'maquina', query: 'storage system item sorter', name: 'Almacén y clasificador', level: 2, icon: 'block/barrel_top.png',
    produces: [], rate: 'Ordena todo lo que entra', sellTo: [], tips: [], needs: ['Tolvas', 'Comparadores', 'Cofres o barriles'],
    summary: 'Clasificadores con tolvas filtro que mandan cada objeto a su cofre. Imprescindible cuando tienes muchas granjas.',
  },
  {
    id: 'hornos', category: 'maquina', query: 'super smelter', name: 'Hornos automáticos', level: 1, icon: 'block/furnace_front.png',
    produces: [], rate: 'Funde cientos de objetos/min', sellTo: [], tips: [], needs: ['Hornos', 'Tolvas', 'Combustible (algas secas)'],
    summary: 'Varias filas de hornos alimentados por tolvas que se reparten la carga. Con una granja de algas no necesitas carbón.',
  },
  // ---- Duplicadores y exploits ----
  {
    id: 'dup-tnt', category: 'duplicador', query: 'tnt duper', name: 'Duplicador de TNT', level: 2, icon: 'block/tnt_side.png',
    produces: ['tnt'], rate: 'TNT ilimitada', sellTo: [], tips: [], needs: ['1 bloque de TNT', 'Coral o alfombra', 'Slime y pistones'],
    summary: 'Duplica TNT ya encendida sin gastar pólvora. La base de world eaters, tuneladoras y cañones.',
    warn: 'Algunos diseños antiguos ya no van: usa uno de tu versión',
  },
  {
    id: 'dup-alfombras', category: 'duplicador', query: 'carpet rail duper', name: 'Duplicador de alfombras y raíles', level: 2, icon: 'block/rail.png',
    produces: ['rail'], rate: 'Ilimitado', sellTo: [], tips: [], needs: ['Bloques de slime', 'Pistones', 'Observadores'],
    summary: 'Pistones que empujan alfombras o raíles con slime en el momento justo y los duplican.',
    warn: 'Depende de la versión',
  },
  {
    id: 'dup-caida', category: 'duplicador', query: 'gravity block duper', name: 'Duplicador de bloques que caen', level: 3, icon: 'block/sand.png',
    produces: ['sand', 'gravel', 'white_concrete_powder', 'dragon_egg'], rate: 'Arena, grava, hormigón en polvo...', sellTo: [], tips: [], needs: ['Un portal del End', 'Pistones y slime'],
    summary: 'Bloques con gravedad que atraviesan el portal del End en el momento justo y se duplican. Sirve hasta para el huevo de dragón.',
    warn: 'Depende de la versión',
  },
  {
    id: 'shadowing', category: 'duplicador', query: 'item shadowing', name: 'Item shadowing', level: 3, icon: 'block/shulker_box.png',
    produces: [], rate: 'Duplica cualquier objeto', sellTo: [], tips: [], needs: ['Supresor de actualizaciones', 'Mucha precisión'],
    summary: 'Exploit que deja un mismo objeto en dos sitios a la vez (por ejemplo una shulker llena) gracias a un supresor de actualizaciones.',
    until: 12101,
    warn: 'Solo funciona hasta la 1.21.1',
  },
  // ---- Solo en versiones recientes ----
  {
    id: 'resina', since: 12104, query: 'resin farm', name: 'Granja de resina', level: 2, icon: 'item/resin_clump.png',
    produces: ['resin_clump'], rate: '~200-600 grumos/h', sellTo: [], tips: [], needs: ['Un corazón de crepitante (jardín pálido)', 'Troncos de roble pálido'],
    summary: 'El corazón de crepitante suelta resina cuando su crepitante recibe daño. Resina para ladrillos de resina y adornos.',
  },
  {
    id: 'autocrafteo', since: 12100, category: 'maquina', query: 'crafter autocrafting', name: 'Autocrafteo con fabricador', level: 1, icon: 'block/crafter_top.png',
    produces: [], rate: 'Fabrica solo lo que le metas', sellTo: [], tips: [], needs: ['Fabricadores', 'Tolvas', 'Un reloj o un comparador'],
    summary: 'El fabricador (crafter) hace recetas solo con redstone. Para bloques de hierro, ladrillos, cohetes... directamente desde las granjas.',
  },
  {
    id: 'breeze', since: 12100, query: 'breeze farm', name: 'Granja de breezes', level: 2, icon: 'item/breeze_rod.png',
    produces: ['breeze_rod'], rate: '~100-300 varas/h', sellTo: [], tips: [], needs: ['Un generador de desafíos (cámaras de prueba)', 'Trampillas o agua'],
    summary: 'Alrededor de un generador de desafíos de breezes. Varas para cargas de viento y para fabricar la maza.',
  },
  // ---- Más granjas (2) ----
  {
    id: 'lava', query: 'dripstone lava farm', name: 'Granja de lava', level: 1, icon: 'item/lava_bucket.png',
    produces: ['lava_bucket'], rate: '~40-100 cubos/h', sellTo: [], tips: [], needs: ['Caliza puntiaguda', 'Calderos', 'Una fuente de lava encima'],
    summary: 'La caliza puntiaguda gotea lava de una fuente que tenga encima y va llenando calderos. Lava infinita para combustible.',
  },
  {
    id: 'caliza', query: 'pointed dripstone farm', name: 'Caliza puntiaguda', level: 1, icon: 'item/pointed_dripstone.png',
    produces: ['pointed_dripstone'], rate: '~100-300/h', sellTo: [], tips: [], needs: ['Bloques de caliza', 'Agua encima', 'Pistones'],
    summary: 'Estalactitas que crecen bajo un bloque de caliza con agua encima. Un pistón las rompe cuando llegan al largo justo.',
  },
  {
    id: 'arcilla', query: 'clay farm mud', name: 'Granja de arcilla', level: 1, icon: 'block/clay.png',
    produces: ['clay_ball'], rate: '~200-600 bloques/h', sellTo: [], tips: [], needs: ['Barro', 'Caliza puntiaguda', 'Dispensadores con botellas de agua'],
    summary: 'El barro encima de caliza puntiaguda se seca y se convierte en arcilla. Se rellena con dispensadores.',
  },
  {
    id: 'musgo', query: 'moss farm', name: 'Granja de musgo', level: 1, icon: 'block/moss_block.png',
    produces: ['moss_block', 'azalea'], rate: '~1.000-3.000/h', sellTo: [], tips: [], needs: ['Un bloque de musgo', 'Harina de hueso', 'Dispensadores y pistones'],
    summary: 'Harina de hueso sobre musgo, que se expande a la piedra de alrededor. El musgo sobrante va a compostadores y vuelve como harina.',
  },
  {
    id: 'amatista', query: 'amethyst farm', name: 'Granja de amatista', level: 2, icon: 'item/amethyst_shard.png',
    produces: ['amethyst_shard'], rate: '~50-150 fragmentos/h', sellTo: [], tips: [], needs: ['Una geoda con amatista con brotes', 'Observadores', 'Pistones'],
    summary: 'En una geoda: observadores detectan cuando un brote llega a racimo y un pistón lo rompe. Para catalejos y cristal tintado.',
  },
  {
    id: 'basalto', query: 'basalt generator', name: 'Generador de basalto', level: 1, icon: 'block/basalt_side.png',
    produces: ['basalt'], rate: '~1.000-2.000/h (a mano)', sellTo: [], tips: [], needs: ['Lava', 'Hielo azul', 'Arena de almas debajo'],
    summary: 'Como el de piedra, pero con hielo azul y arena de almas debajo. Basalto infinito para construir.',
  },
  {
    id: 'cacao', query: 'cocoa bean farm', name: 'Granja de cacao', level: 1, icon: 'item/cocoa_beans.png',
    produces: ['cocoa_beans'], rate: '~500-1.500/h', sellTo: [], tips: [], needs: ['Troncos de jungla', 'Semillas de cacao', 'Observadores y pistones'],
    summary: 'Cacao en troncos de jungla con observadores que detectan cuando madura. Para tinte marrón y galletas.',
  },
  {
    id: 'nieve', query: 'snow golem farm', name: 'Granja de nieve', level: 1, icon: 'item/snowball.png',
    produces: ['snowball'], rate: '~1.000-3.000 bolas/h', sellTo: [], tips: [], needs: ['Gólems de nieve', 'Pistones o pala con dispensador'],
    summary: 'Gólems de nieve encerrados que van dejando nieve al andar, y unos pistones la recogen. Bolas para hielo de pesca o trampas.',
  },
  {
    id: 'hielo', query: 'ice farm', name: 'Granja de hielo', level: 1, icon: 'block/ice.png',
    produces: ['ice', 'packed_ice', 'blue_ice'], rate: '~1.000-3.000/h (a mano)', sellTo: [], tips: [], needs: ['Un bioma frío', 'Agua en capas', 'Pico con Toque de seda'],
    summary: 'Láminas de agua en un bioma frío que se congelan solas. Hielo compacto y azul para autopistas de barca en el Nether.',
  },
  {
    id: 'obsidiana', query: 'obsidian farm end', name: 'Granja de obsidiana', level: 2, icon: 'block/obsidian.png',
    produces: ['obsidian'], rate: '~1.000-3.000/h', sellTo: [], tips: [], needs: ['Un portal del End', 'Mobs o barcas que entren al End', 'Pistones'],
    summary: 'La plataforma de obsidiana del End se regenera cada vez que entra algo. Una máquina la rompe y la manda a cofres.',
  },
  {
    id: 'calamares', query: 'glow squid farm', name: 'Calamares (tinta)', level: 2, icon: 'item/glow_ink_sac.png',
    produces: ['ink_sac', 'glow_ink_sac'], rate: '~200-600 sacos/h', sellTo: [], tips: [], needs: ['Una zona de agua oscura bajo Y 30 (luminosos)', 'Magma o una caída'],
    summary: 'Plataformas de agua para que aparezcan calamares y los ahogue el magma o una caída. Tinta luminosa para letreros y marcos.',
  },
  {
    id: 'fantasmas', query: 'phantom farm', name: 'Granja de fantasmas', level: 2, icon: 'item/phantom_membrane.png',
    produces: ['phantom_membrane'], rate: '~50-150 membranas/h', sellTo: [], tips: [], needs: ['No dormir en 3 días', 'Una plataforma alta', 'Tú AFK debajo'],
    summary: 'Te quedas sin dormir y los fantasmas que bajan a por ti caen en una trampa. Membranas para reparar élitros.',
  },
  {
    id: 'puesto', query: 'pillager outpost farm', name: 'Puesto de saqueadores', level: 2, icon: 'item/crossbow_standby.png',
    produces: ['crossbow', 'arrow', 'ominous_bottle'], rate: '~100-300 saqueadores/h', sellTo: [], tips: [], needs: ['Un puesto de saqueadores', 'Despejar la zona', 'Una caída'],
    summary: 'Plataformas alrededor de la torre para que aparezcan saqueadores. Frascos ominosos para empezar raids o pruebas ominosas.',
  },
  // ---- Más máquinas ----
  {
    id: 'hormigon', category: 'maquina', query: 'concrete converter', name: 'Convertidor de hormigón', level: 2, icon: 'block/white_concrete.png',
    produces: [], rate: 'Convierte stacks enteros', sellTo: [], tips: [], needs: ['Hormigón en polvo', 'Agua', 'Pistones u observadores'],
    summary: 'Coloca el hormigón en polvo en agua y lo rompe solo. Ahorra pasarte horas picando bloque a bloque.',
  },
  {
    id: 'puerta', category: 'maquina', query: 'piston door 3x3', name: 'Puerta de pistones', level: 2, icon: 'block/piston_top_sticky.png',
    produces: [], rate: 'Puertas de 2x2 a 5x5', sellTo: [], tips: [], needs: ['Pistones pegajosos', 'Observadores', 'Redstone'],
    summary: 'Puertas ocultas o enormes que se abren con un botón. Para la entrada de la base o de una granja.',
  },
  {
    id: 'ascensor', category: 'maquina', query: 'bubble column elevator', name: 'Ascensor de agua', level: 1, icon: 'block/soul_sand.png',
    produces: [], rate: 'Sube y baja en segundos', sellTo: [], tips: [], needs: ['Arena de almas (subir)', 'Bloque de magma (bajar)', 'Agua y algas'],
    summary: 'Columnas de burbujas: arena de almas para subir y magma para bajar. Lo más rápido para moverse en vertical.',
  },
  {
    id: 'shulkers-carga', category: 'maquina', query: 'shulker box loader unloader', name: 'Cargador de shulkers', level: 2, icon: 'block/shulker_box.png',
    produces: [], rate: 'Llena o vacía cajas solo', sellTo: [], tips: [], needs: ['Cajas de shulker', 'Tolvas y comparadores', 'Un dispensador'],
    summary: 'Mete los objetos de una granja en cajas de shulker y las saca llenas. También hay descargadores para vaciarlas al almacén.',
  },
  {
    id: 'autopista', category: 'maquina', query: 'nether ice boat highway', name: 'Autopista de hielo', level: 1, icon: 'block/blue_ice.png',
    produces: [], rate: '~70 bloques/s en barca', sellTo: [], tips: [], needs: ['Hielo azul', 'Una barca', 'Un túnel en el Nether'],
    summary: 'Un carril de hielo azul en el Nether por el que vas en barca. La forma más rápida de viajar sin élitros.',
  },
  {
    id: 'canon', category: 'maquina', query: 'tnt cannon', name: 'Cañón de TNT', level: 2, icon: 'item/tnt_minecart.png',
    produces: [], rate: 'Lanza TNT a cientos de bloques', sellTo: [], tips: [], needs: ['TNT', 'Agua', 'Repetidores'],
    summary: 'TNT que empuja a otra TNT para lanzarla lejos. Para excavar a distancia o abrir zonas sin acercarte.',
  },
  {
    id: 'chunks', category: 'maquina', query: 'chunk loader', name: 'Cargador de chunks', level: 2, icon: 'item/ender_eye.png',
    produces: [], rate: 'Granjas activas sin estar cerca', sellTo: [], tips: [], needs: ['Un portal del Nether', 'Un objeto o mob que lo atraviese', 'Redstone'],
    summary: 'Algo que cruza un portal cada poco y mantiene chunks cargados. Así una granja sigue funcionando aunque estés lejos.',
  },
  // ---- Más duplicadores ----
  {
    id: 'dup-hilo', category: 'duplicador', query: 'string duper', name: 'Duplicador de hilo', level: 2, icon: 'item/string.png',
    produces: ['string'], rate: 'Hilo ilimitado', sellTo: [], tips: [], needs: ['Ganchos de cuerda', 'Hilo', 'Pistones u observadores'],
    summary: 'Un gancho de cuerda que suelta el hilo duplicado al romperse en el momento justo. Hilo para lana, arcos y andamios.',
    warn: 'Depende de la versión',
  },
  // ---- Granjas enormes (mega) ----
  {
    id: 'mega-hierro', mega: true, query: 'massive iron farm', name: 'Granja de hierro enorme', level: 3, icon: 'block/iron_block.png',
    produces: ['iron_ingot', 'poppy'], rate: '~10.000-40.000 hierro/h', sellTo: [], tips: [], needs: ['Decenas de aldeanos en módulos', 'Un zombi por módulo', 'Lava o caída para matar', 'Chunks cargados'],
    summary: 'Muchos módulos de aldeanos apilados que hacen aparecer gólems sin parar. Hierro de sobra para tolvas, raíles y yunques.',
  },
  {
    id: 'mega-bambu', mega: true, query: 'huge bamboo farm', name: 'Granja de bambú enorme', level: 3, icon: 'block/bamboo_block.png',
    produces: ['bamboo', 'stick'], rate: '~50.000-150.000 bambú/h', sellTo: [], tips: [], needs: ['Cientos de bambús', 'Observadores y pistones', 'Cintas de hielo o agua', 'Clasificador para el combustible'],
    summary: 'Varios pisos de bambú con máquinas que lo rompen al crecer. Combustible infinito para hornos y palos para el flechero.',
  },
  {
    id: 'mega-algas', mega: true, query: 'huge kelp farm', name: 'Granja de algas enorme', level: 3, icon: 'block/dried_kelp_side.png',
    produces: ['kelp', 'dried_kelp_block'], rate: '~40.000-80.000 algas/h', sellTo: [], tips: [], needs: ['Columnas de agua', 'Observadores y pistones', 'Hornos automáticos', 'Autocrafteo de bloques'],
    summary: 'Cientos de columnas de algas que se cortan solas y van a hornos. Los bloques de alga seca son combustible y XP gratis.',
  },
  {
    id: 'mega-arboles', mega: true, query: 'tnt tree farm', name: 'Granja de árboles con TNT', level: 3, icon: 'block/spruce_log.png',
    produces: ['spruce_log', 'oak_log', 'stick'], rate: '~30.000-80.000 troncos/h', sellTo: [], tips: [], needs: ['Duplicador de TNT', 'Brotes y harina de hueso automática', 'Recogida con agua o tolvas'],
    summary: 'Hace crecer los árboles con harina de hueso y los revienta con TNT duplicada. Madera para construir sin talar nunca más.',
  },
  {
    id: 'mega-piedra', mega: true, query: 'tnt cobblestone farm', name: 'Granja de piedra con TNT', level: 3, icon: 'block/stone.png',
    produces: ['cobblestone', 'stone'], rate: '~50.000-100.000 piedra/h', sellTo: [], tips: [], needs: ['Duplicador de TNT', 'Generadores de piedra en fila', 'Mucha recogida con tolvas'],
    summary: 'Filas de generadores de piedra que se rompen con TNT en vez de a mano. Para construcciones enormes y para hacer grava o arena.',
  },
  {
    id: 'mega-cana', mega: true, query: 'huge sugar cane farm', name: 'Granja de caña enorme', level: 3, icon: 'item/sugar_cane.png',
    produces: ['sugar_cane', 'paper'], rate: '~20.000-50.000 caña/h', sellTo: [], tips: [], needs: ['Cientos de cañas', 'Observadores y pistones', 'Cintas de agua o hielo'],
    summary: 'Muchos pisos de caña con observadores. Papel para cohetes de élitros y para los tradeos del bibliotecario y el cartógrafo.',
  },
  {
    id: 'mega-perimetro', mega: true, query: 'perimeter mob farm', name: 'Granja de mobs perimetral', level: 3, icon: 'item/gunpowder.png',
    produces: ['gunpowder', 'bone', 'arrow', 'string', 'rotten_flesh'], rate: '~20.000-50.000 objetos/h', sellTo: [], tips: [], needs: ['Vaciar 128 bloques alrededor (world eater)', 'Plataformas oscuras', 'Muerte común y clasificador'],
    summary: 'Se vacía todo hasta la bedrock para que los mobs solo puedan aparecer en la granja. Pólvora para cohetes y TNT a lo bestia.',
  },
  // ---- Más granjas ----
  {
    id: 'aldeanos-cria', query: 'villager breeder', name: 'Criadero de aldeanos', level: 2, icon: 'item/villager_spawn_egg.png',
    produces: [], rate: '~1 aldeano cada 1-2 min', sellTo: [], tips: [], needs: ['2 aldeanos', 'Camas libres', 'Agricultor o comida', 'Raíl o agua para sacar a los bebés'],
    summary: 'Dos aldeanos con camas y comida que crían solos. Los bebés salen por un raíl o agua hacia la sala de tradeos o la granja de hierro.',
  },
  {
    id: 'hoglins', query: 'hoglin farm', name: 'Granja de hoglins', level: 2, icon: 'item/hoglin_spawn_egg.png',
    produces: ['porkchop', 'leather'], rate: '~2.000-5.000 objetos/h', sellTo: [], tips: [], needs: ['Un bosque carmesí', 'Losas o placas para spawnear', 'Despejar la zona'],
    summary: 'Plataformas en un bosque carmesí donde solo aparecen hoglins. Carne cocinada infinita y cuero para libros.',
  },
  {
    id: 'flores', query: 'flower farm', name: 'Granja de flores', level: 1, icon: 'block/poppy.png',
    produces: ['poppy', 'dandelion', 'cornflower'], rate: '~1.000-5.000 flores/h', sellTo: [], tips: [], needs: ['Un bloque de hierba en un bioma con flores', 'Dispensador con harina de hueso', 'Agua para recoger'],
    summary: 'Un dispensador echa harina de hueso a la hierba y el agua arrastra las flores. Tintes de todos los colores para lana, hormigón o cristal.',
  },
  {
    id: 'hongos-nether', query: 'nether fungus tree farm', name: 'Hongos gigantes del Nether', level: 2, icon: 'block/crimson_stem.png',
    produces: ['crimson_stem', 'warped_stem', 'shroomlight'], rate: '~3.000-10.000 troncos/h', sellTo: [], tips: [], needs: ['Hongos carmesí o distorsionado', 'Necelio', 'Harina de hueso', 'Máquina para talar'],
    summary: 'Hongos que crecen como árboles con harina de hueso. Madera que no arde y luz de hongo para iluminar.',
  },
  {
    id: 'armadillos', query: 'armadillo scute farm', name: 'Granja de escamas de armadillo', level: 1, icon: 'item/armadillo_scute.png',
    produces: ['armadillo_scute'], rate: '~100-300 escamas/h', sellTo: [], tips: [], needs: ['Armadillos (sabana o badlands)', 'Tolvas debajo', 'Ojos de araña para criarlos'],
    summary: 'Los armadillos sueltan escamas solos cada cierto tiempo y caen a tolvas. Para la armadura de lobo.',
    since: 12101,
  },
  {
    id: 'ghasts', query: 'ghast farm', name: 'Granja de ghasts', level: 3, icon: 'item/ghast_tear.png',
    produces: ['ghast_tear', 'gunpowder'], rate: '~200-600 lágrimas/h', sellTo: [], tips: [], needs: ['Un valle de almas o desierto del Nether', 'Plataformas grandes', 'Despejar la zona'],
    summary: 'Plataformas enormes en el Nether donde aparecen ghasts y se matan solos. Lágrimas para pociones de regeneración y cristales del End.',
  },
  // ---- Más máquinas ----
  {
    id: 'ciclador', category: 'maquina', query: 'villager trade cycler', name: 'Ciclador de tradeos', level: 1, icon: 'block/lectern_front.png',
    produces: [], rate: 'Cambia tradeos en segundos', sellTo: [], tips: [], needs: ['Atril', 'Pistón u observador', 'Una tolva o botón'],
    summary: 'Quita y pone el atril del bibliotecario con un botón hasta que salga el libro que quieres. Solo funciona si aún no le has comprado nada.',
  },
  {
    id: 'curacion', category: 'maquina', query: 'zombie villager curing station', name: 'Estación de curar aldeanos', level: 2, icon: 'item/zombie_villager_spawn_egg.png',
    produces: [], rate: 'Tradeos a 1 esmeralda', sellTo: [], tips: [], needs: ['Un zombi (con nombre)', 'Pistones para acercarlo', 'Manzana dorada y poción de debilidad'],
    summary: 'Celda donde un zombi convierte al aldeano y luego lo curas. Cada cura le baja los precios para siempre.',
  },
  {
    id: 'sala-tradeos', category: 'maquina', query: 'villager trading hall', name: 'Sala de tradeos', level: 2, icon: 'item/emerald.png',
    produces: [], rate: 'Todos los tradeos en un pasillo', sellTo: [], tips: [], needs: ['Aldeanos (criadero)', 'Raíles o agua para meterlos', 'Bloque de trabajo por celda'],
    summary: 'Pasillo con cada aldeano en su celda y su bloque de trabajo delante. Se llena desde el criadero sin moverlos a mano.',
  },
  {
    id: 'clasificador-shulkers', category: 'maquina', query: 'shulker box unloader sorter', name: 'Descargador de shulkers', level: 3, icon: 'block/shulker_box.png',
    produces: [], rate: 'Vacía y ordena cajas solas', sellTo: [], tips: [], needs: ['Dispensadores y tolvas', 'Comparadores', 'Clasificador de objetos'],
    summary: 'Echas cajas de shulker llenas y las vacía, manda cada objeto a su sitio y te devuelve las cajas vacías.',
  },
  {
    id: 'elevador-objetos', category: 'maquina', query: 'item elevator', name: 'Elevador de objetos', level: 1, icon: 'block/soul_sand.png',
    produces: [], rate: 'Sube objetos a cualquier altura', sellTo: [], tips: [], needs: ['Arena de almas', 'Agua', 'Tolvas o soltadores'],
    summary: 'Columna de burbujas que sube los objetos de una granja hasta el almacén. Mucho más rápido que una cadena de soltadores.',
  },
  {
    id: 'reloj-tolvas', category: 'maquina', query: 'hopper clock', name: 'Reloj de tolvas', level: 1, icon: 'item/hopper.png',
    produces: [], rate: 'Pulso cada X segundos', sellTo: [], tips: [], needs: ['2 tolvas', '2 comparadores', 'Objetos para regular el tiempo'],
    summary: 'Reloj que se puede ajustar con el número de objetos. Lo usan muchas granjas para activar pistones cada cierto tiempo.',
  },
  {
    id: 'basura', category: 'maquina', query: 'item incinerator trash', name: 'Incinerador de basura', level: 1, icon: 'block/cactus_side.png',
    produces: [], rate: 'Borra lo que sobra', sellTo: [], tips: [], needs: ['Cactus o lava', 'Tolva de entrada', 'Filtro del clasificador'],
    summary: 'Destruye lo que no quieres guardar (flechas, carne podrida...) para que el almacén no se atasque.',
  },
  {
    id: 'drenador', category: 'maquina', query: 'ocean drainer flying machine', name: 'Drenador de océanos', level: 3, icon: 'block/wet_sponge.png',
    produces: [], rate: 'Vacía el agua de zonas enormes', sellTo: [], tips: [], needs: ['Máquina voladora', 'Arena o esponjas', 'Bloques de slime'],
    summary: 'Máquina voladora que llena el agua de arena y luego la quita. Sirve para vaciar monumentos oceánicos antes de la granja de guardianes.',
  },
  {
    id: 'puentes', category: 'maquina', query: 'bridge builder flying machine', name: 'Constructor de puentes', level: 2, icon: 'block/slime_block.png',
    produces: [], rate: 'Puentes de cientos de bloques', sellTo: [], tips: [], needs: ['Bloques de slime', 'Observadores', 'Pistones y un soltador'],
    summary: 'Máquina voladora que va poniendo bloques mientras avanza. Para cruzar océanos o el vacío del End.',
  },
  {
    id: 'estacion', category: 'maquina', query: 'minecart station', name: 'Estación de vagonetas', level: 2, icon: 'block/powered_rail.png',
    produces: [], rate: 'Varios destinos con un botón', sellTo: [], tips: [], needs: ['Raíles propulsores', 'Desvíos con redstone', 'Botones o palancas'],
    summary: 'Andén donde eliges el destino y la vagoneta sale sola. Útil para unir granjas lejanas sin portales.',
  },
  {
    id: 'escombros', category: 'maquina', query: 'ancient debris tnt mining', name: 'Minería de escombros con TNT', level: 2, icon: 'block/ancient_debris_side.png',
    produces: ['ancient_debris', 'netherite_scrap'], rate: '~20-60 escombros/h', sellTo: [], tips: [], needs: ['TNT o camas', 'Altura Y 15 en el Nether', 'Pico con Eficiencia'],
    summary: 'Filas de TNT a la altura donde más escombros hay. Como la explosión no los rompe, quedan a la vista para picarlos.',
  },
  // ---- Decoraciones ----
  {
    id: 'deco-portal', category: 'decoracion', query: 'nether portal design', name: 'Portal del Nether', level: 1, icon: 'block/crying_obsidian.png',
    produces: [], rate: 'Marcos y arcos para el portal', sellTo: [], tips: [], needs: [],
    summary: 'Diseños para que el portal del Nether no sea solo un marco de obsidiana: arcos, ruinas, templos...',
  },
  {
    id: 'deco-end', category: 'decoracion', query: 'end portal room design', name: 'Sala del portal del End', level: 2, icon: 'block/end_portal_frame_top.png',
    produces: [], rate: 'Decorar la fortaleza', sellTo: [], tips: [], needs: [],
    summary: 'Ideas para rehacer la sala del portal del End de la fortaleza, que por defecto es bastante sosa.',
  },
  {
    id: 'deco-granja', category: 'decoracion', query: 'aesthetic farm design', name: 'Fachadas de granjas', level: 2, icon: 'block/stone_bricks.png',
    produces: [], rate: 'Granjas que no parezcan cajas', sellTo: [], tips: [], needs: [],
    summary: 'Granjas de hierro, de mobs o de cultivos escondidas en torres, molinos o casas para que queden bien.',
  },
  {
    id: 'deco-aldeanos', category: 'decoracion', query: 'villager trading hall design', name: 'Sala de tradeos', level: 2, icon: 'item/emerald.png',
    produces: [], rate: 'Para tener a los aldeanos', sellTo: [], tips: [], needs: [],
    summary: 'Salas con celdas para los aldeanos que se ven bien y en las que se cura y se cambia de profesión fácil.',
  },
  {
    id: 'deco-encantar', category: 'decoracion', query: 'enchanting room design', name: 'Sala de encantamientos', level: 1, icon: 'block/enchanting_table_top.png',
    produces: [], rate: 'Mesa con 15 librerías', sellTo: [], tips: [], needs: [],
    summary: 'Salas para la mesa de encantamientos con las 15 librerías bien colocadas y el yunque al lado.',
  },
  {
    id: 'deco-pociones', category: 'decoracion', query: 'brewing room design', name: 'Sala de pociones', level: 1, icon: 'item/brewing_stand.png',
    produces: [], rate: 'Soportes y cofres de ingredientes', sellTo: [], tips: [], needs: [],
    summary: 'Salas de pociones con los soportes, el agua y los ingredientes a mano. Algunas con destilado automático.',
  },
  {
    id: 'deco-almacen', category: 'decoracion', query: 'storage room design', name: 'Sala de almacén', level: 2, icon: 'block/barrel_side.png',
    produces: [], rate: 'Que el clasificador quede bien', sellTo: [], tips: [], needs: [],
    summary: 'Ideas para tapar el clasificador y que el almacén se vea ordenado, con letreros y marcos.',
  },
  {
    id: 'deco-hub', category: 'decoracion', query: 'nether hub design', name: 'Hub del Nether', level: 2, icon: 'block/chiseled_stone_bricks.png',
    produces: [], rate: 'El cruce de todas las autopistas', sellTo: [], tips: [], needs: [],
    summary: 'Hubs del Nether donde se juntan las autopistas de hielo, con un portal hacia cada base o granja.',
  },
  {
    id: 'deco-faro', category: 'decoracion', query: 'beacon design', name: 'Faros', level: 1, icon: 'block/beacon.png',
    produces: [], rate: 'Pirámides decoradas', sellTo: [], tips: [], needs: [],
    summary: 'Formas de decorar la pirámide del faro para que no sea solo un bloque de hierro gigante.',
  },
  {
    id: 'deco-mapas', category: 'decoracion', query: 'map art', name: 'Arte en mapas', level: 3, icon: 'item/filled_map.png',
    produces: [], rate: 'Imágenes en marcos', sellTo: [], tips: [], needs: [],
    summary: 'Imágenes hechas con bloques de colores que se ven en mapas colgados en marcos. Se suelen hacer con Litematica.',
  },
  {
    id: 'deco-entrada', category: 'decoracion', query: 'base entrance design', name: 'Entrada de la base', level: 1, icon: 'item/oak_door.png',
    produces: [], rate: 'Puertas y fachadas', sellTo: [], tips: [], needs: [],
    summary: 'Entradas y puertas principales para la base, muchas con puerta de pistones escondida.',
  },
  {
    id: 'deco-establos', category: 'decoracion', query: 'horse stable design', name: 'Establos', level: 1, icon: 'item/saddle.png',
    produces: [], rate: 'Caballos, burros y llamas', sellTo: [], tips: [], needs: [],
    summary: 'Establos con boxes para los caballos y sitio para sillas y cofres.',
  },
  {
    id: 'deco-muelle', category: 'decoracion', query: 'dock harbor design', name: 'Puerto y muelle', level: 2, icon: 'item/oak_boat.png',
    produces: [], rate: 'Para bases junto al mar', sellTo: [], tips: [], needs: [],
    summary: 'Muelles de madera, faros y barcos decorativos para una base en la costa.',
  },
  {
    id: 'deco-puente', category: 'decoracion', query: 'bridge design', name: 'Puentes', level: 1, icon: 'block/stone_bricks.png',
    produces: [], rate: 'De madera, piedra o colgantes', sellTo: [], tips: [], needs: [],
    summary: 'Puentes para cruzar ríos y barrancos que no sean una fila de tierra.',
  },
  {
    id: 'deco-estacion', category: 'decoracion', query: 'train station design', name: 'Estación de tren', level: 2, icon: 'block/rail.png',
    produces: [], rate: 'Andenes para las vagonetas', sellTo: [], tips: [], needs: [],
    summary: 'Edificios de estación para tapar la redstone de la estación de vagonetas.',
  },
  {
    id: 'deco-invernadero', category: 'decoracion', query: 'greenhouse design', name: 'Invernadero', level: 1, icon: 'block/glass.png',
    produces: [], rate: 'Cultivos bajo cristal', sellTo: [], tips: [], needs: [],
    summary: 'Invernaderos de cristal para los cultivos y para tapar las granjas de aldeanos agricultores.',
  },
  {
    id: 'deco-forja', category: 'decoracion', query: 'blacksmith forge design', name: 'Herrería', level: 1, icon: 'block/smithing_table_front.png',
    produces: [], rate: 'Yunque, hornos y mesa de herrería', sellTo: [], tips: [], needs: [],
    summary: 'Un rincón con todo lo de reparar y mejorar a netherita, con los hornos y el yunque juntos.',
  },
  {
    id: 'deco-trofeos', category: 'decoracion', query: 'armor display room', name: 'Sala de trofeos', level: 1, icon: 'item/armor_stand.png',
    produces: [], rate: 'Armaduras y botín a la vista', sellTo: [], tips: [], needs: [],
    summary: 'Salas con soportes de armadura, marcos y cabezas para enseñar el equipo y lo que has conseguido.',
  },
  {
    id: 'deco-arboles', category: 'decoracion', query: 'custom tree tutorial', name: 'Árboles personalizados', level: 2, icon: 'block/oak_sapling.png',
    produces: [], rate: 'Árboles grandes a mano', sellTo: [], tips: [], needs: [],
    summary: 'Árboles enormes hechos a mano para que la base no tenga solo robles normales.',
  },
  {
    id: 'deco-muralla', category: 'decoracion', query: 'castle wall design', name: 'Murallas', level: 2, icon: 'block/mossy_cobblestone.png',
    produces: [], rate: 'Para rodear la base', sellTo: [], tips: [], needs: [],
    summary: 'Muros con torres y almenas que además paran a los mobs.',
  },
  {
    id: 'deco-caminos', category: 'decoracion', query: 'path design', name: 'Caminos', level: 1, icon: 'block/dirt_path_top.png',
    produces: [], rate: 'Senderos entre edificios', sellTo: [], tips: [], needs: [],
    summary: 'Formas de mezclar bloques para que los caminos se vean naturales y no planos.',
  },
]

// En inglés, nombre, tasa, resumen y aviso salen de farms.en.ts.
if (isEn()) {
  for (const f of FARMS) {
    const en = FARMS_EN[f.id]
    if (!en) continue
    ;[f.name, f.rate, f.summary] = en
    if (f.warn) f.warn = en[3] ?? f.warn
  }
}
