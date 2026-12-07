import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'
import { readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'

// Versión de la app (la de tauri.conf.json), para enseñarla en el menú de ajustes.
const APP_VERSION = JSON.parse(readFileSync(join(import.meta.dirname, 'src-tauri', 'tauri.conf.json'), 'utf8')).version

// Vite solo sirve la interfaz a la ventana de la app (tauri dev) y la empaqueta para tauri build.
export default defineConfig({
  define: { __APP_VERSION__: JSON.stringify(APP_VERSION) },
  plugins: [react(), tailwindcss()],
  resolve: { alias: { '@': resolve(import.meta.dirname, './src') } },
  clearScreen: false,
  server: { port: 5173, strictPort: true, watch: { ignored: ['**/src-tauri/**', '**/.game-cache/**'] } },
})
