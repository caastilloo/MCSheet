import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// Primero: pone en el idioma elegido los nombres del juego, antes de que se cargue ningún dato.
import './data/localize'
import './index.css'
import Boot from './components/Boot'
import { initDesktop } from './lib/desktop'
import { initHotkey } from './lib/hotkey'

// Registra el atajo global para mostrar u ocultar la app (si no se ha desactivado).
initHotkey()
initDesktop()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Boot />
  </StrictMode>,
)
