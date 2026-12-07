import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { useLocation, useNavigate } from 'react-router-dom'
import { ArrowRight, CornerDownLeft, History, Search as SearchIcon, X } from 'lucide-react'
import ItemIcon from '@/components/ItemIcon'
import { Tag } from '@/components/Panel'
import VillagerFace from '@/components/VillagerFace'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { itemIconPath, type TradeRef } from '@/data/economy'
import { levelLabel, search, type Result } from '@/lib/search'
import { icon, pathIcon } from '@/lib/textures'
import { cn } from '@/lib/utils'
import { MODULES } from '@/modules'
import { isEn, tr } from '@/lib/i18n'

const RECENT_KEY = 'crafteo.recent'
const loadRecent = (): string[] => {
  try { return JSON.parse(localStorage.getItem(RECENT_KEY) ?? '[]') } catch { return [] }
}

const EMERALD = icon('emerald')
const BOOK = icon('enchanted_book')

const pathOf = (r: Result) => {
  switch (r.kind) {
    case 'item': return '/aldeanos'
    case 'villager': return '/aldeanos'
    case 'enchant': return '/encantamientos'
    case 'farm': return `/granjas?cat=${r.f.category ?? 'granja'}`
    case 'redstone': return '/referencia'
    case 'fact': return '/referencia'
    case 'page': return r.path
  }
}

// Clave estable de cada resultado, para que al teclear las filas que siguen no se vuelvan a animar.
const keyOf = (r: Result) => {
  switch (r.kind) {
    case 'item': return 'i' + r.id
    case 'villager': return 'v' + r.id
    case 'enchant': return 'e' + r.e.id
    case 'farm': return 'f' + r.f.id
    case 'redstone': return 'r' + r.c.id
    case 'fact': return 'k' + r.section + r.k
    case 'page': return 'p' + r.path
  }
}

// Alto del contenido, para animar la caja de resultados sin deformar el texto.
// Se usa un "callback ref" porque la lista solo existe mientras hay texto en el buscador.
function useHeight<T extends HTMLElement>() {
  const [el, setEl] = useState<T | null>(null)
  const [h, setH] = useState(0)
  useLayoutEffect(() => {
    if (!el) return
    const ro = new ResizeObserver(() => setH(el.offsetHeight))
    ro.observe(el)
    return () => ro.disconnect()
  }, [el])
  return [setEl, h] as const
}

const EASE = [0.22, 1, 0.36, 1] as const
const Kbd = ({ children }: { children: React.ReactNode }) => (
  <kbd className="grid h-5 min-w-5 place-items-center rounded-md bg-white/[0.08] px-1 font-sans text-[10px]">{children}</kbd>
)
const rowAnim = {
  initial: { opacity: 0, y: 4 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, transition: { duration: 0.1 } },
}

function TradeLine({ t, sell }: { t: TradeRef; sell: boolean }) {
  const it = itemIconPath(t.item)
  const thing = (
    <span className="inline-flex items-center gap-1">
      {t.count > 1 && <b>{t.count}</b>}{it && <ItemIcon spec={pathIcon(it)} size={16} />}
    </span>
  )
  const em = (
    <span className="inline-flex items-center gap-1">
      <b className="text-emerald-mc">{t.price}{t.priceMax ? `-${t.priceMax}` : ''}</b><ItemIcon spec={EMERALD} size={16} />
    </span>
  )
  return (
    <div className="flex items-center gap-2 text-sm">
      <VillagerFace profession={t.prof} size={20} />
      <span className="w-48 truncate text-muted-foreground">{t.profName}</span>
      {sell ? thing : em}
      <ArrowRight className="size-3 text-muted-foreground" />
      {sell ? em : thing}
      <span className="text-xs text-muted-foreground">{tr('N', 'Lv')}{t.level}</span>
    </div>
  )
}

function ResultRow({ r, active, onPick, onHover, pillId }: { r: Result; active: boolean; onPick: () => void; onHover: () => void; pillId: string }) {
  let iconEl, title, body
  switch (r.kind) {
    case 'item':
      iconEl = r.icon && <ItemIcon spec={pathIcon(r.icon)} size={32} />
      title = r.name
      body = (
        <div className="space-y-1">
          {r.sells.slice(0, 3).map((t, i) => <TradeLine key={'s' + i} t={t} sell />)}
          {r.buys.slice(0, 3).map((t, i) => <TradeLine key={'b' + i} t={t} sell={false} />)}
        </div>
      )
      break
    case 'villager':
      iconEl = <VillagerFace profession={r.id} size={32} />
      title = r.name
      body = <span className="flex items-center gap-1.5 text-sm text-muted-foreground"><ItemIcon spec={pathIcon(r.job.icon)} size={16} />{r.job.name}</span>
      break
    case 'enchant':
      iconEl = <ItemIcon spec={BOOK} size={32} glint />
      title = `${r.e.name} ${levelLabel(r.e)}`
      body = (
        <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
          {!isEn() && <span>{r.e.en}</span>}
          {r.price ? <span className="inline-flex items-center gap-1"><b className="text-emerald-mc">{r.price}</b><ItemIcon spec={EMERALD} size={14} /></span> : <span className="text-amber-tech">{r.e.obtain}</span>}
          {r.e.treasure && <Tag tone="amber">{tr('Tesoro', 'Treasure')}</Tag>}
        </div>
      )
      break
    case 'farm':
      iconEl = <ItemIcon spec={pathIcon(r.f.icon)} size={32} />
      title = r.f.name
      body = (
        <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
          <span className="text-foreground/80">{r.f.rate}</span>
          {r.f.produces.map((id) => { const p = itemIconPath(id); return p && <ItemIcon key={id} spec={pathIcon(p)} size={16} /> })}
        </div>
      )
      break
    case 'redstone':
      iconEl = r.icon && <ItemIcon spec={pathIcon(r.icon)} size={32} />
      title = r.name
      body = <div className="flex items-center gap-2 text-sm text-muted-foreground"><Tag tone="red">{r.c.delay}</Tag>{r.c.what}</div>
      break
    case 'fact':
      iconEl = <ItemIcon spec={icon('clock_00')} size={32} />
      title = r.k
      body = <div className="text-sm"><span className="text-amber-tech">{r.v}</span> <span className="text-muted-foreground">({r.section})</span></div>
      break
    case 'page':
      iconEl = <ItemIcon spec={icon(r.icon)} size={32} />
      title = r.name
      body = <span className="text-sm text-muted-foreground">{tr('Ir a la sección', 'Go to section')}</span>
      break
  }
  return (
    <button className="relative flex w-full gap-3 rounded-xl p-3 text-left" onClick={onPick} onMouseMove={onHover}>
      {active && (
        <motion.span
          layoutId={pillId}
          className="absolute inset-0 rounded-xl bg-accent"
          transition={{ type: 'spring', stiffness: 500, damping: 40, mass: 0.6 }}
        />
      )}
      <div className="relative grid size-11 shrink-0 place-items-center rounded-xl bg-raised">{iconEl}</div>
      <div className="relative min-w-0 flex-1 space-y-1">
        <div className="font-semibold">{title}</div>
        {body}
      </div>
    </button>
  )
}

// Ejemplos que se ven en la ventana de búsqueda antes de escribir nada.
const EXAMPLES: { q: string; icon: ReturnType<typeof icon>; glint?: boolean }[] = [
  { q: tr('Reparación', 'Mending'), icon: BOOK, glint: true },
  { q: tr('Bibliotecario', 'Librarian'), icon: pathIcon('block/lectern_front.png') },
  { q: tr('Granja de hierro', 'Iron farm'), icon: icon('iron_ingot') },
  { q: tr('Perla de ender', 'Ender pearl'), icon: icon('ender_pearl') },
  { q: tr('Observador', 'Observer'), icon: pathIcon('block/observer_front.png') },
]

const chip = 'flex items-center gap-1.5 rounded-full bg-white/[0.05] py-1 pr-3 pl-1.5 text-xs text-muted-foreground ring-1 ring-white/[0.06] transition hover:bg-white/10 hover:text-foreground'

// Lo que se ve en la ventana de búsqueda (Ctrl K) antes de escribir: recientes, ejemplos y secciones.
function EmptyPanel({ recent, onQuery, onGo, onClear }: { recent: string[]; onQuery: (q: string) => void; onGo: (path: string) => void; onClear: () => void }) {
  return (
    <div className="space-y-4 px-1 pt-4 pb-1">
      {recent.length > 0 && (
        <section>
          <div className="mb-2 flex items-center justify-between px-2 text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5"><History className="size-3.5" />{tr('Recientes', 'Recent')}</span>
            <button onClick={onClear} className="transition hover:text-foreground" title={tr('Borrar búsquedas recientes', 'Clear recent searches')}><X className="size-3.5" /></button>
          </div>
          <div className="flex flex-wrap gap-1.5 px-1">
            {recent.map((r) => <button key={r} onClick={() => onQuery(r)} className={cn(chip, 'pl-3')}>{r}</button>)}
          </div>
        </section>
      )}
      <section>
        <div className="mb-2 px-2 text-xs text-muted-foreground">{tr('Prueba a buscar', 'Try searching')}</div>
        <div className="flex flex-wrap gap-1.5 px-1">
          {EXAMPLES.map((e) => (
            <button key={e.q} onClick={() => onQuery(e.q)} className={chip}>
              <span className="grid size-5 place-items-center"><ItemIcon spec={e.icon} size={14} glint={e.glint} /></span>{e.q}
            </button>
          ))}
        </div>
      </section>
      <section>
        <div className="mb-1.5 px-2 text-xs text-muted-foreground">{tr('Ir a', 'Go to')}</div>
        <div className="grid grid-cols-2 gap-1">
          {MODULES.map((m) => (
            <button key={m.path} onClick={() => onGo(m.path)} className="flex items-center gap-3 rounded-xl p-2 text-left transition hover:bg-white/[0.06]">
              <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-raised"><ItemIcon spec={icon(m.icon)} size={20} glint={m.glint} /></span>
              <span className="min-w-0">
                <span className="block text-sm font-medium">{m.name}</span>
                <span className="block truncate text-xs text-muted-foreground">{m.tagline}</span>
              </span>
            </button>
          ))}
        </div>
      </section>
    </div>
  )
}

// Caja de búsqueda con resultados. 'big' es la versión grande de la pantalla de inicio.
export function SearchBox({ big, autoFocus, onDone }: { big?: boolean; autoFocus?: boolean; onDone?: () => void }) {
  const location = useLocation()
  const [q, setQ] = useState(() => (big ? new URLSearchParams(location.search).get('q') ?? '' : ''))
  const [sel, setSel] = useState(0)
  const results = useMemo(() => search(q), [q])
  const navigate = useNavigate()
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => { if (autoFocus) inputRef.current?.focus() }, [autoFocus])

  const [recent, setRecent] = useState<string[]>(loadRecent)
  const pick = (r: Result) => {
    const next = [q.trim(), ...recent.filter((x) => x.toLowerCase() !== q.trim().toLowerCase())].filter(Boolean).slice(0, 6)
    localStorage.setItem(RECENT_KEY, JSON.stringify(next))
    setRecent(next)
    navigate(pathOf(r))
    onDone?.()
  }
  const clearRecent = () => { localStorage.removeItem(RECENT_KEY); setRecent([]) }
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setSel((s) => Math.min(s + 1, results.length - 1)) }
    if (e.key === 'ArrowUp') { e.preventDefault(); setSel((s) => Math.max(s - 1, 0)) }
    if (e.key === 'Enter' && results[sel]) pick(results[sel])
  }

  const [listRef, h] = useHeight<HTMLDivElement>()
  const pillId = big ? 'search-pill-big' : 'search-pill'

  return (
    <div className={cn('w-full', big && 'relative')}>
      <div className={cn('group/search flex items-center gap-3 rounded-full bg-white/[0.06] px-5 ring-1 ring-white/10 backdrop-blur-xl transition focus-within:bg-white/[0.09] focus-within:ring-white/30', big ? 'h-14' : 'h-12')}>
        <SearchIcon className="size-5 text-muted-foreground transition-[color,scale] duration-300 group-focus-within/search:scale-110 group-focus-within/search:text-foreground" />
        <input
          ref={inputRef}
          value={q}
          onChange={(e) => { setQ(e.target.value); setSel(0) }}
          onKeyDown={onKey}
          placeholder={tr('Busca un objeto, aldeano, encantamiento, granja...', 'Search an item, villager, enchantment, farm...')}
          className={cn('flex-1 bg-transparent outline-none placeholder:text-muted-foreground', big ? 'text-lg' : 'text-base')}
        />
        <kbd className="hidden rounded-md bg-white/8 px-1.5 py-0.5 text-[11px] text-muted-foreground sm:block">Ctrl K</kbd>
      </div>
      <AnimatePresence initial={false}>
        {(q || !big) && (
          <motion.div
            key="results"
            initial={{ opacity: 0, y: -6, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.99 }}
            transition={{ duration: 0.2, ease: EASE }}
            className={cn(big && 'absolute inset-x-0 top-full z-30 mt-2 origin-top')}
          >
            <motion.div
              animate={{ height: h }}
              initial={false}
              transition={{ duration: 0.25, ease: EASE }}
              className={cn('overflow-hidden', big && 'glass-strong rounded-2xl text-left')}
            >
              <div ref={listRef} className={cn('space-y-1', big ? 'p-2' : 'pt-2')}>
                {!q ? (
                  <EmptyPanel
                    recent={recent}
                    onQuery={(x) => { setQ(x); setSel(0); inputRef.current?.focus() }}
                    onGo={(path) => { navigate(path); onDone?.() }}
                    onClear={clearRecent}
                  />
                ) : (
                <AnimatePresence initial={false} mode="popLayout">
                  {results.length === 0 ? (
                    <motion.p key="empty" {...rowAnim} className="p-3 text-sm text-muted-foreground">{tr('Sin resultados para', 'No results for')} "{q}".</motion.p>
                  ) : results.map((r, i) => (
                    <motion.div key={keyOf(r)} {...rowAnim} transition={{ duration: 0.18, ease: EASE, delay: Math.min(i, 6) * 0.015 }}>
                      <ResultRow r={r} active={i === sel} pillId={pillId} onHover={() => setSel(i)} onPick={() => pick(r)} />
                    </motion.div>
                  ))}
                </AnimatePresence>
                )}
              </div>
            </motion.div>
            {!big && (
              <div className="mt-2 flex items-center justify-end gap-4 border-t border-white/[0.06] px-2 pt-2.5 text-[11px] text-muted-foreground">
                <span className="flex items-center gap-1.5"><Kbd>↑</Kbd><Kbd>↓</Kbd>{tr('moverte', 'move')}</span>
                <span className="flex items-center gap-1.5"><Kbd><CornerDownLeft className="size-3" /></Kbd>{tr('abrir', 'open')}</span>
                <span className="flex items-center gap-1.5"><Kbd>Esc</Kbd>{tr('cerrar', 'close')}</span>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
      <AnimatePresence initial={false}>
        {big && recent.length > 0 && (
          <motion.div
            key="recent"
            initial={{ opacity: 0 }}
            animate={{ opacity: q ? 0 : 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className={cn('mt-3 flex flex-wrap items-center gap-2 text-sm', big && 'justify-center', q && 'pointer-events-none')}
          >
            <span className="flex items-center gap-1 text-xs text-muted-foreground"><History className="size-3.5" />{tr('Recientes', 'Recent')}</span>
            {recent.map((ex) => (
              <button key={ex} onClick={() => setQ(ex)} className="rounded-full bg-white/[0.05] px-3 py-1 text-xs text-muted-foreground ring-1 ring-white/[0.06] transition hover:bg-white/10 hover:text-foreground">
                {ex}
              </button>
            ))}
            <button
              onClick={clearRecent}
              className="text-xs text-muted-foreground/60 transition hover:text-foreground"
              title={tr('Borrar búsquedas recientes', 'Clear recent searches')}
            >
              <X className="size-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

// Ventana de búsqueda que se abre con Ctrl + K desde cualquier sitio.
export function SearchDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        onOpenChange(!open)
      }
    }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [open, onOpenChange])

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent showCloseButton={false} className="glass-strong top-[15%] max-w-2xl translate-y-0 rounded-3xl p-3 sm:max-w-2xl">
        <DialogTitle className="sr-only">{tr('Buscar', 'Search')}</DialogTitle>
        <SearchBox autoFocus onDone={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  )
}

