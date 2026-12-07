import { useCallback, useEffect, useLayoutEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowLeft, ArrowRight, Check } from 'lucide-react'
import ItemIcon from '@/components/ItemIcon'
import Logo from '@/components/Logo'
import { Button } from '@/components/ui/button'
import { MODULES } from '@/modules'
import { icon, pathIcon } from '@/lib/textures'
import { VERSIONS, setVersion, useVersion } from '@/lib/version'
import { cn } from '@/lib/utils'
import { TOUR_EVENT } from '@/components/SettingsMenu'
import { setLang, tr, useLang, type Lang } from '@/lib/i18n'

// Primera vez que se abre la app: bienvenida (3 pasos) y después un recorrido por los módulos.
// Al terminar o saltarlo se guarda y no vuelve a salir.
const KEY = 'crafteo.onboarding'
const EASE = [0.22, 1, 0.36, 1] as const
const GRASS = pathIcon('block/grass_block_side.png')
// Al ir hacia atrás, la página que sale se va a la derecha y la nueva entra por la izquierda (custom = dirección).
const SLIDE = {
  enter: (d: number) => ({ opacity: 0, x: 40 * d }),
  center: { opacity: 1, x: 0 },
  exit: (d: number) => ({ opacity: 0, x: -40 * d }),
}

const onboardingDone = () => localStorage.getItem(KEY) === 'done'

// Qué se cuenta de cada módulo en el recorrido (una o dos frases cortas).
// Es una función (no una constante) para que salga en el idioma elegido.
const moduleText = (): Record<string, string> => ({
  '/aldeanos': tr('Qué compra y qué vende cada aldeano, con su precio. Por profesión o por nivel.', 'What each villager buys and sells, with prices. By profession or by level.'),
  '/encantamientos': tr('Elige un objeto y te marca los mejores encantamientos y el orden más barato en el yunque.', 'Pick an item and get the best enchantments and the cheapest anvil order.'),
  '/granjas': tr('Granjas, máquinas, duplicadores y decoraciones con su tasa, y enlaces a schematics y vídeos.', 'Farms, machines, dupers and builds with their rates, plus links to schematics and videos.'),
  '/mapa': tr('Mete tu semilla y ve biomas, estructuras, fortalezas y chunks de slime.', 'Enter your seed and see biomes, structures, strongholds and slime chunks.'),
  '/mods': tr('Los mods técnicos de Fabric y si ya están para tu versión.', 'Technical Fabric mods and whether they are out for your version.'),
  '/referencia': tr('Mob cap, redstone, mecánicas y calculadoras rápidas.', 'Mob cap, redstone, mechanics and quick calculators.'),
})

interface Step { path: string; target: string; title: string; text: string; icon?: string; glint?: boolean }

const buildSteps = (): Step[] => [
  { path: '/', target: 'search', title: tr('Busca lo que sea', 'Search anything'), text: tr('Un objeto, un aldeano, un encantamiento o una granja. Desde cualquier sitio, con Ctrl K.', 'An item, a villager, an enchantment or a farm. From anywhere, with Ctrl K.') },
  ...MODULES.map((m) => ({ path: m.path, target: `nav-${m.path}`, title: m.name, text: moduleText()[m.path] ?? m.tagline, icon: m.icon, glint: m.glint })),
  { path: '/', target: 'pin', title: tr('Encima del juego', 'On top of the game'), text: tr('Deja la ventana por encima de Minecraft para consultarla sin salir del juego.', 'Keep the window above Minecraft to check things without leaving the game.') },
  { path: '/', target: 'settings', title: tr('Ajustes', 'Settings'), text: tr('Aquí cambias la versión de Java, el idioma y el tamaño. Con Ctrl+Shift+M sacas o escondes la app desde el juego.', 'Change the Java version, language and size here. Ctrl+Shift+M shows or hides the app from the game.') },
]

export default function Onboarding() {
  const [phase, setPhase] = useState<'welcome' | 'tour' | 'done'>(() => (onboardingDone() ? 'done' : 'welcome'))
  const finish = () => { localStorage.setItem(KEY, 'done'); setPhase('done') }
  // Desde el menú de ajustes se puede repetir el recorrido.
  useEffect(() => {
    const again = () => setPhase('tour')
    window.addEventListener(TOUR_EVENT, again)
    return () => window.removeEventListener(TOUR_EVENT, again)
  }, [])
  return (
    <AnimatePresence>
      {phase === 'welcome' && <Welcome key="welcome" onTour={() => setPhase('tour')} onSkip={finish} />}
      {phase === 'tour' && <Tour key="tour" onEnd={finish} />}
    </AnimatePresence>
  )
}

// ---------- Bienvenida ----------

// Elegir idioma en la primera pantalla, antes de leer nada más.
function LangSwitch() {
  const lang = useLang()
  const opts: { id: Lang; label: string }[] = [{ id: 'es', label: 'Español' }, { id: 'en', label: 'English' }]
  return (
    <div className="mt-6 flex gap-1 rounded-full bg-white/[0.05] p-1 ring-1 ring-white/10">
      {opts.map((o) => (
        <button
          key={o.id}
          onClick={() => setLang(o.id)}
          className={cn('rounded-full px-3.5 py-1.5 text-sm transition-colors', o.id === lang ? 'bg-white font-medium text-black' : 'text-muted-foreground hover:text-foreground')}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

function Welcome({ onTour, onSkip }: { onTour: () => void; onSkip: () => void }) {
  const [step, setStep] = useState(0)
  const [dir, setDir] = useState(1)
  const v = useVersion()
  // El logo solo hace su animación de entrada la primera vez, no al volver con Atrás.
  const [logoShown, setLogoShown] = useState(false)
  const go = (n: number) => { setDir(n > step ? 1 : -1); setStep(n) }

  const pages = [
    <div key="0" className="flex flex-col items-center text-center">
      <motion.div
        initial={logoShown ? false : { scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        onAnimationComplete={() => setLogoShown(true)}
        transition={{ type: 'spring', stiffness: 220, damping: 18, delay: 0.1 }}
        className="rounded-[22px] shadow-[0_24px_60px_-18px_rgba(74,222,128,0.55)]"
      >
        <Logo size={88} />
      </motion.div>
      <h1 className="mt-7 text-4xl font-semibold tracking-tight">{tr('Bienvenido a', 'Welcome to')} <span className="shine">MCSheet</span></h1>
      <p className="mt-3 max-w-md text-muted-foreground">{tr('Tu chuleta de Minecraft técnico para tener al lado mientras juegas. Aldeanos, encantamientos, granjas y mucho más, de un vistazo.', 'Your technical Minecraft cheat sheet to keep open while you play. Villagers, enchanting, farms and much more, at a glance.')}</p>
      <LangSwitch />
    </div>,
    <div key="1" className="flex flex-col items-center text-center">
      <h2 className="text-3xl font-semibold tracking-tight">{tr('¿Con qué versión juegas?', 'Which version do you play?')}</h2>
      <p className="mt-2 text-muted-foreground">{tr('La app se adapta a ella. Puedes cambiarla cuando quieras desde el engranaje.', 'The app adapts to it. You can change it any time from the gear.')}</p>
      <div className="mt-7 grid w-full max-w-md grid-cols-2 gap-2">
        {[...VERSIONS].reverse().map((x) => {
          const on = x.id === v.id
          return (
            <button
              key={x.id}
              onClick={() => setVersion(x.id)}
              className={cn(
                'flex items-center gap-3 rounded-2xl px-3 py-2.5 text-left ring-1 transition',
                on ? 'bg-white/[0.1] ring-white/30' : 'bg-white/[0.03] ring-white/[0.06] hover:bg-white/[0.06]',
              )}
            >
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-white/[0.06]"><ItemIcon spec={GRASS} size={18} /></span>
              <span className="flex-1 text-sm font-medium">{x.label}</span>
              <span className={cn('grid size-5 place-items-center rounded-full transition', on ? 'bg-white text-black' : 'opacity-0')}>
                <Check className="size-3" strokeWidth={3} />
              </span>
            </button>
          )
        })}
      </div>
    </div>,
    <div key="2" className="flex flex-col items-center text-center">
      <div className="flex -space-x-2">
        {MODULES.map((m, i) => (
          <motion.span
            key={m.path}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 * i, duration: 0.3 }}
            className="grid size-12 place-items-center rounded-full bg-[#14171d] ring-1 ring-white/10"
          >
            <ItemIcon spec={icon(m.icon)} size={24} glint={m.glint} />
          </motion.span>
        ))}
      </div>
      <h2 className="mt-7 text-3xl font-semibold tracking-tight">{tr('Te enseño la app', 'A quick tour')}</h2>
      <p className="mt-2 max-w-md text-muted-foreground">{tr('Un recorrido rápido por cada sección. Son menos de un minuto.', 'A quick look at each section. It takes less than a minute.')}</p>
    </div>,
  ]

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.3 } }}
      className="fixed inset-0 z-[100] grid place-items-center bg-[#07090d]/80 backdrop-blur-2xl"
    >
      <div className="flex w-full max-w-xl flex-col items-center px-6">
        <div className="relative grid min-h-[340px] w-full place-items-center">
          <AnimatePresence mode="wait" custom={dir} initial={false}>
            <motion.div
              key={step}
              custom={dir}
              variants={SLIDE}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.22, ease: EASE }}
              className="w-full"
            >
              {pages[step]}
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="mt-8 flex gap-1.5">
          {pages.map((_, i) => (
            <motion.span key={i} animate={{ width: i === step ? 20 : 6, opacity: i === step ? 1 : 0.35 }} className="h-1.5 rounded-full bg-white" />
          ))}
        </div>

        <div className="mt-8 flex w-full max-w-md items-center gap-2">
          {step > 0 ? (
            <Button variant="ghost" onClick={() => go(step - 1)}><ArrowLeft />{tr('Atrás', 'Back')}</Button>
          ) : (
            <Button variant="ghost" className="text-muted-foreground" onClick={onSkip}>{tr('Saltar', 'Skip')}</Button>
          )}
          <div className="flex-1" />
          {step < pages.length - 1 ? (
            <Button onClick={() => go(step + 1)}>{step === 0 ? tr('Empezar', 'Start') : tr('Siguiente', 'Next')}<ArrowRight /></Button>
          ) : (
            <>
              <Button variant="ghost" className="text-muted-foreground" onClick={onSkip}>{tr('Ahora no', 'Not now')}</Button>
              <Button onClick={onTour}>{tr('Ver el recorrido', 'Take the tour')}<ArrowRight /></Button>
            </>
          )}
        </div>
      </div>
    </motion.div>
  )
}

// ---------- Recorrido ----------

type Rect = { top: number; left: number; width: number; height: number; step: number }
const PAD = 8
const BUBBLE_W = 340

function Tour({ onEnd }: { onEnd: () => void }) {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  // Solo los pasos cuyo elemento existe (el de "encima del juego" solo está en la app de escritorio).
  const [steps] = useState(() => buildSteps())
  const [i, setI] = useState(0)
  const [rect, setRect] = useState<Rect | null>(null)
  const step = steps[i]
  const last = i === steps.length - 1

  // Lleva a la página del paso.
  useEffect(() => {
    if (pathname !== step.path) navigate(step.path)
    window.scrollTo({ top: 0 })
  }, [step, pathname, navigate])

  // Busca el elemento y lo mide; si no aparece, salta el paso.
  const measure = useCallback(() => {
    const el = document.querySelector(`[data-tour="${step.target}"]`)
    if (!el) return false
    const r = el.getBoundingClientRect()
    setRect({ top: r.top - PAD, left: r.left - PAD, width: r.width + PAD * 2, height: r.height + PAD * 2, step: i })
    return true
  }, [step, i])

  useLayoutEffect(() => {
    let tries = 0
    let raf = 0
    let found = 0
    const tick = () => {
      if (measure()) {
        // Sigue midiendo un momento mientras la página termina de entrar, para que el resaltado no quede movido.
        if (!found) found = performance.now()
        if (performance.now() - found < 700) raf = requestAnimationFrame(tick)
        return
      }
      if (++tries > 60) { // ~1 s sin encontrarlo: se salta
        if (last) onEnd()
        else setI((n) => n + 1)
        return
      }
      raf = requestAnimationFrame(tick)
    }
    // Espera un poco a que entre la página antes de medir.
    const t = setTimeout(() => { raf = requestAnimationFrame(tick) }, pathname === step.path ? 60 : 320)
    window.addEventListener('resize', measure)
    return () => { clearTimeout(t); cancelAnimationFrame(raf); window.removeEventListener('resize', measure) }
  }, [measure, last, onEnd, pathname, step.path])

  // Teclado: flechas y Esc.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onEnd()
      else if (e.key === 'ArrowRight' || e.key === 'Enter') { if (last) onEnd(); else setI(i + 1) }
      else if (e.key === 'ArrowLeft' && i > 0) setI(i - 1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [i, last, onEnd])

  // Burbuja debajo del elemento si cabe; si no, encima. Siempre dentro de la ventana.
  const ready = rect?.step === i
  const below = rect ? rect.top + rect.height + 200 < window.innerHeight : true
  const bubbleLeft = rect ? Math.min(Math.max(rect.left + rect.width / 2 - BUBBLE_W / 2, 16), window.innerWidth - BUBBLE_W - 16) : 0
  const bubbleTop = rect ? (below ? rect.top + rect.height + 14 : rect.top - 14) : 0

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.25 } }} className="fixed inset-0 z-[100]">
      {/* Bloquea los clics en la app mientras dura el recorrido */}
      <div className="absolute inset-0" />
      {rect && (
        <motion.div
          className="pointer-events-none absolute rounded-[22px] border-2 border-white/60"
          style={{ boxShadow: '0 0 0 9999px rgba(5,7,10,0.62)' }}
          initial={false}
          animate={{ top: rect.top, left: rect.left, width: rect.width, height: rect.height }}
          transition={{ type: 'spring', stiffness: 260, damping: 30 }}
        />
      )}
      <AnimatePresence mode="wait">
        {rect && ready && (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: below ? 8 : -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25, ease: EASE }}
            className="glass-strong absolute rounded-2xl p-4"
            style={{ width: BUBBLE_W, left: bubbleLeft, top: bubbleTop, translate: below ? '0 0' : '0 -100%' }}
          >
            <div className="flex items-center gap-2.5">
              {step.icon && (
                <span className="grid size-8 place-items-center rounded-full bg-white/[0.06]"><ItemIcon spec={icon(step.icon)} size={18} glint={step.glint} /></span>
              )}
              <h3 className="flex-1 font-medium">{step.title}</h3>
              <span className="text-xs text-muted-foreground">{i + 1} {tr('de', 'of')} {steps.length}</span>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{step.text}</p>
            <div className="mt-4 flex items-center gap-2">
              <Button size="sm" variant="ghost" className="text-muted-foreground" onClick={onEnd}>{tr('Saltar', 'Skip')}</Button>
              <div className="flex-1" />
              {i > 0 && <Button size="sm" variant="secondary" onClick={() => setI(i - 1)}><ArrowLeft /></Button>}
              <Button size="sm" onClick={() => (last ? onEnd() : setI(i + 1))}>{last ? tr('Terminar', 'Done') : tr('Siguiente', 'Next')}{!last && <ArrowRight />}</Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
