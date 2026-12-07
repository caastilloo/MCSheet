import { isEn } from './i18n'
// Consultas a la API pública de Modrinth (https://docs.modrinth.com). Sin datos del usuario.
const API = 'https://api.modrinth.com/v2'

export interface ProjectInfo {
  slug: string
  icon_url: string | null
  downloads: number
  client_side: string
  server_side: string
}

export interface LatestVersion {
  version_number: string
  game_versions: string[]
}

let projects: Promise<Record<string, ProjectInfo>> | null = null
const versions = new Map<string, Promise<LatestVersion | null>>()

export function fetchProjects(slugs: string[]): Promise<Record<string, ProjectInfo>> {
  if (!projects) {
    const url = `${API}/projects?ids=${encodeURIComponent(JSON.stringify(slugs))}`
    projects = fetch(url)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((list: ProjectInfo[]) => Object.fromEntries(list.map((p) => [p.slug, p])))
      .catch((e) => { projects = null; throw e })
  }
  return projects
}

// Última versión de Fabric del mod para alguna de esas versiones del juego (o null si no hay).
export function fetchLatest(slug: string, gameVersions: string[]): Promise<LatestVersion | null> {
  const key = `${slug}|${gameVersions.join(',')}`
  let p = versions.get(key)
  if (!p) {
    const q = `game_versions=${encodeURIComponent(JSON.stringify(gameVersions))}&loaders=${encodeURIComponent('["fabric"]')}`
    p = fetch(`${API}/project/${slug}/version?${q}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((list: LatestVersion[]) => list[0] ?? null)
      .catch((e) => { versions.delete(key); throw e })
    versions.set(key, p)
  }
  return p
}

export const modrinthPage = (slug: string) => `https://modrinth.com/mod/${slug}`

export const formatDownloads = (n: number) =>
  isEn()
    ? (n >= 1e6 ? `${(n / 1e6).toFixed(n >= 1e7 ? 0 : 1)}M` : n >= 1e3 ? `${Math.round(n / 1e3)}K` : String(n))
    : (n >= 1e6 ? `${(n / 1e6).toFixed(n >= 1e7 ? 0 : 1).replace('.', ',')} M` : n >= 1e3 ? `${Math.round(n / 1e3)} mil` : String(n))
