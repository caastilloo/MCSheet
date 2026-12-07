// Abrir enlaces externos en el navegador del sistema (plugin opener de Tauri).
import { openUrl as open } from '@tauri-apps/plugin-opener'

export async function openUrl(url: string) {
  await open(url)
}

const enc = encodeURIComponent

// Proyectos de Planet Minecraft para Java (platform=1) con schematic descargable, por popularidad.
export const planetMinecraft = (q: string) =>
  `https://www.planetminecraft.com/projects/?keywords=${enc(q)}&platform=1&share=schematic&order=order_popularity`

export const youtube = (q: string, version = '') => `https://www.youtube.com/results?search_query=${enc(`${q} minecraft java ${version}`.trim())}`

export const LITEMATICA = 'https://modrinth.com/mod/litematica'
