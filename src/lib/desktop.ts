import { useSyncExternalStore } from 'react'
import { getCurrentWebview } from '@tauri-apps/api/webview'
import { disable, enable, isEnabled } from '@tauri-apps/plugin-autostart'

// Ajustes que solo existen en la app de escritorio: tamaño de la interfaz y abrir con Windows.

// ---------- Tamaño de la interfaz (zoom de la ventana, como Ctrl + y Ctrl - del navegador) ----------
const ZOOM_KEY = 'crafteo.zoom'
export const ZOOMS: { value: number; label: [string, string] }[] = [
  { value: 0.9, label: ['Pequeño', 'Small'] },
  { value: 1, label: ['Normal', 'Normal'] },
  { value: 1.1, label: ['Grande', 'Large'] },
]

let zoom = Number(localStorage.getItem(ZOOM_KEY)) || 1
const zoomListeners = new Set<() => void>()

function applyZoom() {
  getCurrentWebview().setZoom(zoom).catch(() => {})
}

export function setZoom(z: number) {
  zoom = z
  localStorage.setItem(ZOOM_KEY, String(z))
  applyZoom()
  zoomListeners.forEach((l) => l())
}

export function useZoom() {
  return useSyncExternalStore(
    (l) => { zoomListeners.add(l); return () => { zoomListeners.delete(l) } },
    () => zoom,
  )
}

// ---------- Abrir con Windows ----------
// El estado real lo guarda el sistema (plugin autostart), aquí solo se lee y se cambia.
let autostart = false
const autoListeners = new Set<() => void>()
const emitAuto = () => autoListeners.forEach((l) => l())

export async function setAutostart(on: boolean) {
  autostart = on
  emitAuto()
  try {
    if (on) await enable()
    else await disable()
  } catch {
    autostart = !on // no se pudo: se deja como estaba
    emitAuto()
  }
}

export function useAutostart() {
  return useSyncExternalStore(
    (l) => { autoListeners.add(l); return () => { autoListeners.delete(l) } },
    () => autostart,
  )
}

// Al arrancar: aplica el tamaño guardado y lee si está puesto el inicio con Windows.
export function initDesktop() {
  applyZoom()
  isEnabled().then((on) => { autostart = on; emitAuto() }).catch(() => {})
}
