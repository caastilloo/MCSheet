// Pone en inglés los nombres del juego que vienen en los JSON (generados en español desde es_es).
// Se importa lo PRIMERO en main.tsx, antes que cualquier página o dato, para que todo lo que se
// calcula al cargar (tradeos, índice de búsqueda...) ya salga en el idioma elegido.
// Al cambiar de idioma la app se recarga (setLang en src/lib/i18n.ts), así que esto se vuelve a ejecutar.
import { gBiome, gEnch, gItem, gLevel, gProfession, isEn } from '@/lib/i18n'
import vdata from './villagers.json'
import game from './game.json'
import catalog from './catalog.json'
import biomes from './biomes.json'

// Notas de los tradeos (las escribe scripts/fetch-game-data.mjs en español).
const NOTES: Record<string, string> = {
  'Encantamiento al azar. El precio depende del encantamiento que salga.': 'Random enchantment. The price depends on which one you get.',
  'Con un efecto al azar.': 'With a random effect.',
  'Te marca la estructura más cercana.': 'Points to the nearest structure.',
  'De un color al azar.': 'In a random color.',
}
const noteEn = (n: string) =>
  NOTES[n] ??
  n.replace(/^Viene encantado al azar \(como en una mesa de encantamientos a nivel (\d+)-(\d+)\)\. El precio sube según lo que salga\.$/,
    'Comes with random enchantments (like an enchanting table at level $1-$2). The price goes up with what you get.')

// Variantes de aldeano por bioma.
const VILLAGER_BIOME: Record<string, string> = {
  desierto: 'desert', jungla: 'jungle', llanura: 'plains', sabana: 'savanna', nieve: 'snowy', pantano: 'swamp', taiga: 'taiga',
}

if (isEn()) {
  vdata.levelNames = vdata.levelNames.map((n, i) => gLevel(i, n))
  for (const p of vdata.professions) {
    p.name = gProfession(p.id, p.name)
    p.job.name = gItem(p.job.id, p.job.name)
    for (const lv of p.levels) {
      for (const t of lv.trades as { note?: string; biomes?: string[] }[]) {
        if (t.note) t.note = noteEn(t.note)
        if (t.biomes) t.biomes = t.biomes.map((b) => VILLAGER_BIOME[b] ?? b)
      }
    }
  }
  for (const [id, it] of Object.entries(vdata.items as Record<string, { name: string }>)) it.name = gItem(id, it.name)

  for (const e of game.enchantments) e.name = gEnch(e.id, e.name)
  for (const it of Object.values(game.items)) it.name = gItem(it.mc, it.name)

  const cat = catalog as unknown as Record<string, [string, string | null]>
  for (const [id, v] of Object.entries(cat)) v[0] = gItem(id, v[0])

  const bn = biomes as Record<string, string>
  for (const id of Object.keys(bn)) bn[id] = gBiome(id, bn[id])
}
