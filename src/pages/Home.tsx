import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Lightbulb } from 'lucide-react'
import ItemIcon from '@/components/ItemIcon'
import { SearchBox } from '@/components/Search'
import VersionSelect from '@/components/VersionSelect'
import { TIPS } from '@/data/tips'
import { pathIcon } from '@/lib/textures'
import { useVersion } from '@/lib/version'
import { tr, tx } from '@/lib/i18n'

function greeting() {
  const h = new Date().getHours()
  if (h < 7) return tr('Buenas noches', 'Good evening')
  if (h < 12) return tr('Buenos días', 'Good morning')
  if (h < 14) return tr('Buenos días', 'Good afternoon')
  if (h < 21) return tr('Buenas tardes', 'Good afternoon')
  return tr('Buenas noches', 'Good evening')
}

const fade = (delay: number) => ({
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.4, delay },
})

export default function Home() {
  return (
    <div className="mx-auto flex min-h-[calc(100vh-10rem)] max-w-2xl flex-col justify-center">
      <motion.div {...fade(0)} className="text-center">
        <p className="text-sm text-muted-foreground">{greeting()}</p>
        <h1 className="mt-1 text-5xl font-semibold tracking-tight">
          {tr('Bienvenido a', 'Welcome to')} <span className="shine">MCSheet</span>
        </h1>
      </motion.div>

      <motion.div {...fade(0.08)} className="mt-8" data-tour="search">
        <SearchBox big />
      </motion.div>

      <motion.div {...fade(0.16)} className="mt-5 flex items-end gap-3">
        <div className="flex shrink-0 flex-col gap-1.5">
          <span className="pl-3 text-xs text-muted-foreground">{tr('Tu versión del juego', 'Your game version')}</span>
          <VersionSelect hero />
        </div>
        <TipRotator />
      </motion.div>
    </div>
  )
}

const TIP_MS = 8000

// Un dato corto del juego que cambia solo. Se para con el ratón encima y con un clic pasa al siguiente.
function TipRotator() {
  const version = useVersion()
  // Orden aleatorio cada vez que se abre la app, para no ver siempre los mismos primero.
  const [order] = useState(() => TIPS.map((_, i) => i).sort(() => Math.random() - 0.5))
  const tips = useMemo(() => order.map((i) => TIPS[i]).filter((t) => !t.since || version.order >= t.since), [order, version.order])
  const [i, setI] = useState(0)
  const [paused, setPaused] = useState(false)
  const tip = tips[i % tips.length]

  useEffect(() => {
    if (paused) return
    const t = setTimeout(() => setI((n) => n + 1), TIP_MS)
    return () => clearTimeout(t)
  }, [i, paused])

  return (
    <div className="flex min-w-0 flex-1 flex-col gap-1.5">
      <div className="flex items-center justify-between px-3 text-xs text-muted-foreground">
        <span className="flex items-center gap-1.5"><Lightbulb className="size-3.5" />{tr('Tips', 'Tips')}</span>
        <AnimatePresence mode="wait" initial={false}>
          <motion.span key={tx(tip.tag)} initial={{ opacity: 0 }} animate={{ opacity: 0.7 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
            {tx(tip.tag)}
          </motion.span>
        </AnimatePresence>
      </div>
      <button
        onClick={() => setI((n) => n + 1)}
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        className="relative flex h-14 w-full items-center overflow-hidden rounded-full bg-white/[0.06] pr-5 pl-2.5 text-left ring-1 ring-white/10 backdrop-blur-xl transition hover:bg-white/[0.1] hover:ring-white/20"
        title={tr('Siguiente tip', 'Next tip')}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="flex min-w-0 flex-1 items-center gap-3"
          >
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-white/[0.06]">
              <ItemIcon spec={pathIcon(tip.icon)} size={20} />
            </span>
            <span className="truncate text-sm">{tx(tip.text)}</span>
          </motion.div>
        </AnimatePresence>
        <motion.span
          key={`${i}-${paused}`}
          className="absolute bottom-0 left-6 h-px bg-white/30"
          initial={{ width: '0%' }}
          animate={{ width: paused ? '0%' : 'calc(100% - 3rem)' }}
          transition={{ duration: paused ? 0.2 : TIP_MS / 1000, ease: 'linear' }}
        />
      </button>
    </div>
  )
}
