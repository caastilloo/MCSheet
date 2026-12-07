import { useSyncExternalStore } from 'react'
import { invoke } from '@tauri-apps/api/core'

// Atajo global (Ctrl+Shift+M) para mostrar u ocultar la app aunque estés en el juego.
// Lo registra Rust (set_hotkey); aquí solo se guarda si está activado. Por defecto, sí.
const KEY = 'crafteo.hotkey'
export const HOTKEY_LABEL = ['Ctrl', 'Shift', 'M']

let enabled = localStorage.getItem(KEY) !== 'off'
const listeners = new Set<() => void>()

function apply() {
  invoke('set_hotkey', { enabled }).catch(() => {})
}

export function setHotkey(on: boolean) {
  enabled = on
  localStorage.setItem(KEY, on ? 'on' : 'off')
  apply()
  listeners.forEach((l) => l())
}

// Al arrancar la app se registra según lo guardado.
export const initHotkey = apply

export function useHotkey() {
  return useSyncExternalStore(
    (l) => { listeners.add(l); return () => { listeners.delete(l) } },
    () => enabled,
  )
}
