import { defineConfig, mergeConfig } from 'vitest/config'
import viteConfig from './vite.config'

// Pruebas de la lógica y los datos de la interfaz (npm test). jsdom da localStorage, que usa el idioma.
export default mergeConfig(viteConfig, defineConfig({
  test: { environment: 'jsdom', include: ['tests/**/*.test.ts'], testTimeout: 20000 },
}))
