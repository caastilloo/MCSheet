import { useEffect, useState } from 'react'
import { Loader2 } from 'lucide-react'
import App from '../App'
import { loadTextures } from '../lib/textures'
import { GAME_VERSION } from '../data/enchantments'
import { Button } from '@/components/ui/button'
import Logo from '@/components/Logo'
import { tr } from '@/lib/i18n'

export default function Boot() {
  const [state, setState] = useState<'loading' | 'ready' | string>('loading')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    loadTextures().then(() => setState('ready'), (e) => setState(String(e)))
  }, [attempt])

  if (state === 'ready') return <App />
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 text-center">
      <Logo size={64} />
      <h1 className="text-3xl font-semibold tracking-tight">MCSheet</h1>
      {state === 'loading' ? (
        <>
          <Loader2 className="size-6 animate-spin text-primary" />
          <p className="max-w-md text-sm text-muted-foreground">
            {tr(`Preparando las texturas de Minecraft ${GAME_VERSION}. La primera vez tarda un poco porque se descargan del servidor de Mojang.`, `Getting the Minecraft ${GAME_VERSION} textures ready. The first time takes a bit because they are downloaded from Mojang.`)}
          </p>
        </>
      ) : (
        <>
          <div className="max-w-lg space-y-1">
            <p className="text-sm text-destructive">{tr('No se pudieron descargar las texturas del juego', 'Could not download the game textures')}</p>
            <p className="text-sm text-muted-foreground">{tr('Comprueba tu conexión a internet y vuelve a intentarlo. Solo hace falta la primera vez.', 'Check your internet connection and try again. It is only needed the first time.')}</p>
            <p className="font-mono text-xs break-all text-muted-foreground/70">{state}</p>
          </div>
          <Button onClick={() => { setState('loading'); setAttempt(attempt + 1) }}>{tr('Reintentar', 'Try again')}</Button>
        </>
      )}
    </div>
  )
}
