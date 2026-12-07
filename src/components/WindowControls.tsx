import { useEffect, useState } from 'react'
import { getCurrentWindow } from '@tauri-apps/api/window'
import { Copy, Minus, Square, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import BarButton from '@/components/BarButton'
import { tr } from '@/lib/i18n'

// Botones de minimizar, maximizar y cerrar. La ventana no lleva la barra de Windows
// (decorations: false en tauri.conf.json), así que van en la barra de arriba de la app.
export default function WindowControls() {
  const [maximized, setMaximized] = useState(false)
  useEffect(() => {
    const win = getCurrentWindow()
    const sync = () => { win.isMaximized().then(setMaximized) }
    sync()
    const off = win.onResized(sync)
    return () => { off.then((f) => f()) }
  }, [])

  const win = getCurrentWindow()
  const btn = 'text-muted-foreground hover:bg-white/10 hover:text-foreground'
  return (
    <div className="flex h-11 shrink-0 items-center gap-0.5 rounded-full bg-white/[0.05] p-1 ring-1 ring-white/10 backdrop-blur-xl">
      <BarButton title={tr('Minimizar', 'Minimize')} onClick={() => win.minimize()} className={btn} icon={{ hover: { y: 2 } }}><Minus className="size-4" /></BarButton>
      <BarButton title={maximized ? tr('Restaurar', 'Restore') : tr('Maximizar', 'Maximize')} onClick={() => win.toggleMaximize()} className={btn} icon={{ hover: { scale: 1.18 } }}>
        {maximized ? <Copy className="size-3.5 -scale-x-100" /> : <Square className="size-3.5" />}
      </BarButton>
      <BarButton title={tr('Cerrar', 'Close')} onClick={() => win.close()} className={cn(btn, 'hover:bg-[#e81123] hover:text-white')} icon={{ hover: { rotate: 90 } }}><X className="size-4" /></BarButton>
    </div>
  )
}
