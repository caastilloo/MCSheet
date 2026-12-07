import { useEffect, useRef, useState } from 'react'
import { invoke } from '@tauri-apps/api/core'
import { AnimatePresence, motion } from 'motion/react'
import { Check, Copy, Crosshair, Dices, Home, Loader2, Minus, PanelLeftClose, PanelLeftOpen, Plus } from 'lucide-react'
import ItemIcon from '@/components/ItemIcon'
import BarButton from '@/components/BarButton'
import { Switch } from '@/components/ui/switch'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import biomeNames from '@/data/biomes.json'
import { SPAWN, STRONGHOLD, STRUCTURES } from '@/data/structures'
import { MapView, type HoverInfo, type World } from '@/lib/mapView'
import { pathIcon } from '@/lib/textures'
import { cn } from '@/lib/utils'
import { VERSIONS, getVersion, setVersion, useVersion } from '@/lib/version'
import { num, tr } from '@/lib/i18n'

const DIMS = [
  { value: 0, label: 'Overworld', icon: 'block/grass_block_side.png' },
  { value: -1, label: 'Nether', icon: 'block/netherrack.png' },
  { value: 1, label: 'End', icon: 'block/end_stone.png' },
]

const BIOMES = biomeNames as Record<string, string>
const STORAGE = 'crafteo.map'

interface Saved {
  world: World
  enabled: number[]
  slime: boolean
  grid?: boolean
}

function loadSaved(): Saved {
  try {
    const s = JSON.parse(localStorage.getItem(STORAGE) ?? '')
    if (s.world && s.enabled) return s
  } catch { /* primera vez */ }
  return {
    world: { seed: '', version: getVersion().cubiomes, dim: 0, largeBiomes: false },
    enabled: [...STRUCTURES.filter((s) => s.defaultOn).map((s) => s.t), -1, -2],
    slime: false,
    grid: true,
  }
}

const randomSeed = () => {
  const a = new BigInt64Array(1)
  crypto.getRandomValues(a)
  return a[0].toString()
}

// Distancia "redonda" (1, 2, 5, 10, 20...) que ocupa unos 90 px en pantalla, para la barra de escala.
function niceScale(bpp: number) {
  const target = 90 * bpp
  const p = Math.pow(10, Math.floor(Math.log10(target)))
  const n = [1, 2, 5, 10].map((m) => m * p).filter((v) => v <= target).pop() ?? p
  return { blocks: n, px: n / bpp }
}

// Fondo oscuro casi opaco: el cristal normal se teñía con los colores del mapa que hay detrás.
const panel = 'glass-strong !bg-[#0a0d13]/90 rounded-2xl shadow-2xl'
const label = 'text-[11px] font-medium tracking-wide text-muted-foreground uppercase'

export default function SeedMap() {
  const [saved] = useState(loadSaved)
  const version = useVersion()
  const [world, setWorld] = useState<World>({ ...saved.world, version: version.cubiomes })
  const [seedText, setSeedText] = useState(saved.world.seed)
  const [enabled, setEnabled] = useState<Set<number>>(new Set(saved.enabled))
  const [slime, setSlime] = useState(saved.slime)
  const [grid, setGrid] = useState(saved.grid ?? true)
  const [hover, setHover] = useState<HoverInfo | null>(null)
  const [loading, setLoading] = useState(0)
  const [numericSeed, setNumericSeed] = useState('')
  const [goto, setGoto] = useState({ x: '', z: '' })
  const [toast, setToast] = useState('')
  const [open, setOpen] = useState(true)
  const [view, setView] = useState<MapView | null>(null)

  const canvasRef = useRef<HTMLCanvasElement>(null)
  const wrapRef = useRef<HTMLDivElement>(null)
  const viewRef = useRef<MapView | null>(null)

  // Crear el mapa
  useEffect(() => {
    const v = new MapView(canvasRef.current!)
    viewRef.current = v
    v.onHover = setHover
    v.onLoading = setLoading
    const ro = new ResizeObserver(([e]) => v.resize(e.contentRect.width, e.contentRect.height))
    ro.observe(wrapRef.current!)
    setView(v)
    return () => {
      ro.disconnect()
      v.destroy()
    }
  }, [])

  // El mapa sigue a la versión de la app (la de los ajustes). Se puede cambiar también desde aquí.
  const [prevVersion, setPrevVersion] = useState(version.id)
  if (prevVersion !== version.id) {
    setPrevVersion(version.id)
    setWorld((w) => ({ ...w, version: version.cubiomes }))
  }

  // Lo que no existe en la versión elegida no se ofrece (cámaras de prueba en 1.20).
  const available = (since?: number) => !since || version.order >= since

  // Aplicar cambios
  useEffect(() => {
    const v = viewRef.current!
    if (world.seed) v.setWorld(world).catch((e) => setToast(String(e)))
    invoke<string>('map_seed_value', { seed: world.seed }).then(setNumericSeed)
    localStorage.setItem(STORAGE, JSON.stringify({ world, enabled: [...enabled], slime, grid }))
  }, [world, enabled, slime, grid])

  useEffect(() => {
    const v = viewRef.current!
    v.enabled = new Set([...enabled].filter((t) => t < 0 || available(STRUCTURES.find((s) => s.t === t)?.since)))
    v.showSlime = slime
    v.showGrid = grid
    v.invalidate()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, slime, grid, version.order])

  useEffect(() => {
    if (!toast) return
    const h = setTimeout(() => setToast(''), 2200)
    return () => clearTimeout(h)
  }, [toast])

  // Teclado: + y - para el zoom, 0 para volver al centro (si no estás escribiendo).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest('input, textarea') || e.ctrlKey || e.metaKey) return
      const v = viewRef.current
      if (!v) return
      if (e.key === '+' || e.key === '=') v.zoomBy(1 / 1.6)
      else if (e.key === '-') v.zoomBy(1.6)
      else if (e.key === '0') v.flyTo(0, 0)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const applySeed = (s: string) => {
    const seed = s.trim()
    if (seed && seed !== world.seed) {
      setWorld({ ...world, seed })
      viewRef.current?.goto(0, 0, 4)
    }
  }

  const toggle = (t: number) => {
    const next = new Set(enabled)
    if (next.has(t)) next.delete(t)
    else next.add(t)
    setEnabled(next)
  }

  const copy = async (text: string, msg: string) => {
    await navigator.clipboard.writeText(text)
    setToast(msg)
  }
  const copyTp = (x: number, z: number) => copy(`/tp @s ${x} ~ ${z}`, `/tp @s ${x} ~ ${z}`)

  // Ratón: arrastrar para moverse, rueda para zoom, clic en un icono para copiar el /tp
  const drag = useRef<{ x: number; y: number; moved: boolean } | null>(null)
  const onPointerDown = (e: React.PointerEvent) => {
    drag.current = { x: e.clientX, y: e.clientY, moved: false }
    ;(e.target as HTMLElement).setPointerCapture(e.pointerId)
  }
  const onPointerMove = (e: React.PointerEvent) => {
    const v = viewRef.current!
    const rect = canvasRef.current!.getBoundingClientRect()
    v.mouse = { x: e.clientX - rect.left, y: e.clientY - rect.top }
    if (drag.current) {
      const dx = e.clientX - drag.current.x, dy = e.clientY - drag.current.y
      if (Math.abs(dx) + Math.abs(dy) > 2) drag.current.moved = true
      drag.current.x = e.clientX
      drag.current.y = e.clientY
      v.pan(dx, dy)
    } else {
      v.invalidate()
    }
  }
  const onPointerUp = () => {
    const d = drag.current
    drag.current = null
    if (d && !d.moved) {
      const m = viewRef.current!.hoveredMarker()
      if (m) copyTp(m.x, m.z)
    }
  }
  const onWheel = (e: React.WheelEvent) => {
    const rect = canvasRef.current!.getBoundingClientRect()
    viewRef.current!.zoomAt(Math.pow(1.0015, e.deltaY), e.clientX - rect.left, e.clientY - rect.top)
  }

  // Coordenadas: acepta "X Z", "X, Z" o "X Y Z" pegado del F3 en la casilla X.
  const goTo = () => {
    const nums = `${goto.x} ${goto.z}`.match(/-?\d+(\.\d+)?/g)?.map(Number) ?? []
    const [x, z] = nums.length >= 3 ? [nums[0], nums[2]] : nums
    if (Number.isFinite(x) && Number.isFinite(z)) viewRef.current?.flyTo(x, z, 1)
  }

  const flyToSpawn = () => {
    const s = viewRef.current?.getSpawn()
    if (s) viewRef.current!.flyTo(s.x, s.z, 1)
  }
  const flyToStronghold = () => {
    const s = viewRef.current?.nearestStronghold()
    if (s) viewRef.current!.flyTo(s.x, s.z, 2)
  }

  const dimStructures = STRUCTURES.filter((s) => s.dim === world.dim && available(s.since))
  const specials = world.dim === 0
    ? [{ t: -1, ...STRONGHOLD }, { t: -2, ...SPAWN }]
    : []
  const allRows = [...specials.map((s) => ({ t: s.t, name: s.name, short: s.short, icon: s.icon, color: s.color })), ...dimStructures]
  const onCount = allRows.filter((r) => enabled.has(r.t)).length
  const setAll = (on: boolean) => {
    const next = new Set(enabled)
    for (const r of allRows) {
      if (on) next.add(r.t)
      else next.delete(r.t)
    }
    setEnabled(next)
  }

  return (
    <div className="relative h-full overflow-hidden">
      <div ref={wrapRef} className="absolute inset-0">
        <canvas
          ref={canvasRef}
          className={cn('block size-full', hover?.marker ? 'cursor-pointer' : 'cursor-grab active:cursor-grabbing')}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerLeave={() => { if (viewRef.current) viewRef.current.mouse = null; setHover(null) }}
          onWheel={onWheel}
        />
      </div>

      {/* Sin semilla todavía */}
      <AnimatePresence>
        {!world.seed && (
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            className="pointer-events-none absolute inset-0 grid place-items-center"
          >
            <div className={cn(panel, 'pointer-events-auto flex flex-col items-center gap-3 px-8 py-6 text-center')}>
              <span className="grid size-12 place-items-center rounded-full bg-white/[0.06] ring-1 ring-white/10">
                <ItemIcon spec={pathIcon('item/filled_map.png')} size={26} />
              </span>
              <div>
                <div className="font-medium">{tr('Escribe la semilla de tu mundo', 'Type your world seed')}</div>
                <div className="text-sm text-muted-foreground">{tr('En el juego la ves con /seed', 'You can see it in game with /seed')}</div>
              </div>
              <button
                onClick={() => { const s = randomSeed(); setSeedText(s); applySeed(s) }}
                className="group flex items-center gap-1.5 rounded-full bg-white/[0.07] px-3.5 py-1.5 text-sm ring-1 ring-white/10 transition-colors hover:bg-white/[0.12]"
              >
                <Dices className="size-4 transition-transform duration-300 group-hover:rotate-[-20deg]" />
                {tr('Probar una al azar', 'Try a random one')}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Panel de controles (se puede plegar para ver más mapa) */}
      <AnimatePresence initial={false}>
        {open ? (
          <motion.aside
            key="panel"
            initial={{ opacity: 0, x: -24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -24 }}
            transition={{ type: 'spring', stiffness: 380, damping: 34 }}
            className={cn(panel, 'absolute top-4 left-4 flex max-h-[calc(100%-2rem)] w-[320px] flex-col overflow-hidden')}
          >
            <div className="flex items-center gap-3 border-b border-white/[0.06] px-4 py-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-white/[0.06] ring-1 ring-white/10">
                <ItemIcon spec={pathIcon('item/filled_map.png')} size={20} />
              </span>
              <div className="min-w-0 flex-1">
                <h1 className="text-[15px] leading-tight font-semibold">{tr('Mapa de semilla', 'Seed map')}</h1>
                <p className="truncate text-xs text-muted-foreground">{tr('Biomas y estructuras', 'Biomes and structures')}</p>
              </div>
              <Tip text={tr('Plegar el panel', 'Collapse panel')}>
                <BarButton onClick={() => setOpen(false)} icon={{ hover: { x: -2 } }} className="size-8 text-muted-foreground hover:bg-white/10 hover:text-foreground">
                  <PanelLeftClose className="size-4" />
                </BarButton>
              </Tip>
            </div>

            <div className="space-y-5 overflow-y-auto p-4">
              {/* Semilla */}
              <section className="space-y-2">
                <div className={label}>{tr('Semilla', 'Seed')}</div>
                <div className="flex h-10 items-center gap-1 rounded-full bg-white/[0.05] pr-1 pl-4 ring-1 ring-white/10 transition focus-within:bg-white/[0.08] focus-within:ring-white/30">
                  <input
                    value={seedText}
                    placeholder={tr('12345 o una palabra', '12345 or a word')}
                    onChange={(e) => setSeedText(e.target.value)}
                    onBlur={() => applySeed(seedText)}
                    onKeyDown={(e) => e.key === 'Enter' && applySeed(seedText)}
                    className="min-w-0 flex-1 bg-transparent font-mono text-sm outline-none placeholder:font-sans placeholder:text-muted-foreground"
                  />
                  {world.seed && (
                    <Tip text={tr('Copiar semilla', 'Copy seed')}>
                      <BarButton onClick={() => copy(numericSeed || world.seed, tr('Semilla copiada', 'Seed copied'))} icon={{ hover: { scale: 1.12 } }} className="size-8 text-muted-foreground hover:bg-white/10 hover:text-foreground">
                        <Copy className="size-3.5" />
                      </BarButton>
                    </Tip>
                  )}
                  <Tip text={tr('Semilla al azar', 'Random seed')}>
                    <BarButton
                      onClick={() => { const s = randomSeed(); setSeedText(s); applySeed(s) }}
                      icon={{ hover: { rotate: -20, scale: 1.1 }, tap: { rotate: 180, scale: 0.85 } }}
                      className="size-8 text-muted-foreground hover:bg-white/10 hover:text-foreground"
                    >
                      <Dices className="size-4" />
                    </BarButton>
                  </Tip>
                </div>
                <AnimatePresence initial={false}>
                  {world.seed && numericSeed && numericSeed !== world.seed && (
                    <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden pl-4 text-xs text-muted-foreground">
                      {tr('El juego la convierte en', 'The game turns it into')} <span className="font-mono text-foreground/80">{numericSeed}</span>
                    </motion.p>
                  )}
                </AnimatePresence>
              </section>

              {/* Versión: la misma que la de la app */}
              <section className="space-y-2">
                <div className={label}>{tr('Versión de Java', 'Java version')}</div>
                <div className="grid grid-cols-2 gap-1">
                  {VERSIONS.map((v) => {
                    const on = v.id === version.id
                    return (
                      <button
                        key={v.id}
                        onClick={() => setVersion(v.id)}
                        className={cn('relative flex h-8 items-center justify-center rounded-full text-xs transition-colors', on ? 'text-black' : 'text-muted-foreground hover:bg-white/[0.06] hover:text-foreground')}
                      >
                        {on && <motion.span layoutId="map-version" className="absolute inset-0 rounded-full bg-white" transition={{ type: 'spring', bounce: 0.2, duration: 0.35 }} />}
                        <span className="relative font-medium tabular-nums">{v.label}</span>
                      </button>
                    )
                  })}
                </div>
              </section>

              {/* Dimensión */}
              <section className="space-y-2">
                <div className={label}>{tr('Dimensión', 'Dimension')}</div>
                <div className="flex rounded-full bg-white/[0.05] p-1 ring-1 ring-white/[0.06]">
                  {DIMS.map((d) => {
                    const on = d.value === world.dim
                    return (
                      <button
                        key={d.value}
                        onClick={() => setWorld({ ...world, dim: d.value })}
                        className={cn('group relative flex h-8 flex-1 items-center justify-center gap-1.5 rounded-full text-xs transition-colors', on ? 'text-black' : 'text-muted-foreground hover:text-foreground')}
                      >
                        {on && <motion.span layoutId="map-dim" className="absolute inset-0 rounded-full bg-white" transition={{ type: 'spring', bounce: 0.2, duration: 0.35 }} />}
                        <span className="pop relative grid"><ItemIcon spec={pathIcon(d.icon)} size={14} /></span>
                        <span className="relative font-medium">{d.label}</span>
                      </button>
                    )
                  })}
                </div>
              </section>

              {/* Capas */}
              <section className="space-y-1">
                <div className={cn(label, 'mb-2')}>{tr('Capas', 'Layers')}</div>
                {world.dim === 0 && (
                  <ToggleRow on={world.largeBiomes} onChange={(v) => setWorld({ ...world, largeBiomes: v })} icon="block/oak_sapling.png">
                    {tr('Biomas grandes', 'Large biomes')}
                  </ToggleRow>
                )}
                {world.dim === 0 && (
                  <ToggleRow on={slime} onChange={setSlime} icon="item/slime_ball.png" hint={tr('al acercar', 'zoomed in')}>
                    Slime chunks
                  </ToggleRow>
                )}
                <ToggleRow on={grid} onChange={setGrid} icon="block/crafting_table_top.png">
                  {tr('Cuadrícula de chunks', 'Chunk grid')}
                </ToggleRow>
              </section>

              {/* Estructuras */}
              <section className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className={label}>{tr('Estructuras', 'Structures')} <span className="tabular-nums normal-case">{onCount}/{allRows.length}</span></div>
                  <button onClick={() => setAll(onCount < allRows.length)} className="text-xs text-muted-foreground transition-colors hover:text-foreground">
                    {onCount < allRows.length ? tr('Todas', 'All') : tr('Ninguna', 'None')}
                  </button>
                </div>
                <motion.div layout className="grid grid-cols-2 gap-1">
                  {allRows.map((r, i) => (
                    <StructChip key={`${world.dim}|${r.t}`} i={i} name={r.name} short={r.short} icon={r.icon} color={r.color} on={enabled.has(r.t)} onToggle={() => toggle(r.t)} />
                  ))}
                </motion.div>
                <p className="text-[11px] text-muted-foreground">{tr('Clic en un icono del mapa para copiar su /tp', 'Click an icon on the map to copy its /tp')}</p>
              </section>

              {/* Ir a */}
              <section className="space-y-2">
                <div className={label}>{tr('Ir a', 'Go to')}</div>
                <form className="flex gap-1.5" onSubmit={(e) => { e.preventDefault(); goTo() }}>
                  {(['x', 'z'] as const).map((k) => (
                    <label key={k} className="flex h-9 min-w-0 flex-1 items-center gap-2 rounded-full bg-white/[0.05] px-3 ring-1 ring-white/10 transition focus-within:bg-white/[0.08] focus-within:ring-white/30">
                      <span className="text-xs font-semibold text-muted-foreground uppercase">{k}</span>
                      <input
                        value={goto[k]}
                        inputMode="numeric"
                        placeholder="0"
                        onChange={(e) => setGoto({ ...goto, [k]: e.target.value })}
                        className="w-full min-w-0 bg-transparent font-mono text-sm outline-none placeholder:text-muted-foreground/50"
                      />
                    </label>
                  ))}
                  <Tip text={tr('Ir (Enter)', 'Go (Enter)')}>
                    <BarButton type="submit" icon={{ hover: { rotate: 90 } }} className="size-9 shrink-0 bg-white text-black hover:bg-white/90">
                      <Crosshair className="size-4" />
                    </BarButton>
                  </Tip>
                </form>
                <div className="flex flex-wrap gap-1">
                  <QuickGo onClick={() => viewRef.current?.flyTo(0, 0)} lucide={<Home className="size-3.5" />}>0, 0</QuickGo>
                  {world.dim === 0 && world.seed && <QuickGo onClick={flyToSpawn} icon={SPAWN.icon}>Spawn</QuickGo>}
                  {world.dim === 0 && world.seed && <QuickGo onClick={flyToStronghold} icon={STRONGHOLD.icon}>{tr('Fortaleza cercana', 'Nearest stronghold')}</QuickGo>}
                </div>
              </section>
            </div>
          </motion.aside>
        ) : (
          <motion.div
            key="open"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            className={cn(panel, 'absolute top-4 left-4 rounded-full p-1')}
          >
            <Tip text={tr('Abrir el panel', 'Open panel')} side="right">
              <BarButton onClick={() => setOpen(true)} icon={{ hover: { x: 2 } }} className="text-muted-foreground hover:bg-white/10 hover:text-foreground">
                <PanelLeftOpen className="size-4" />
              </BarButton>
            </Tip>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Zoom */}
      <div className={cn(panel, 'absolute top-4 right-4 flex flex-col gap-0.5 rounded-full p-1')}>
        <Tip text={tr('Acercar (+)', 'Zoom in (+)')} side="left">
          <BarButton onClick={() => view?.zoomBy(1 / 1.6)} icon={{ hover: { scale: 1.2 } }} className="text-muted-foreground hover:bg-white/10 hover:text-foreground"><Plus className="size-4" /></BarButton>
        </Tip>
        <Tip text={tr('Alejar (-)', 'Zoom out (-)')} side="left">
          <BarButton onClick={() => view?.zoomBy(1.6)} icon={{ hover: { scale: 0.85 } }} className="text-muted-foreground hover:bg-white/10 hover:text-foreground"><Minus className="size-4" /></BarButton>
        </Tip>
      </div>

      {/* Barra inferior: escala, bioma y coordenadas bajo el ratón */}
      <div className="pointer-events-none absolute right-4 bottom-4 flex items-center gap-2">
        <AnimatePresence>
          {loading > 0 && (
            <motion.span
              initial={{ opacity: 0, x: 8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 8 }}
              className={cn(panel, 'flex h-10 items-center gap-1.5 rounded-full px-3.5 text-xs text-muted-foreground')}
            >
              <Loader2 className="size-3.5 animate-spin" />{tr('Generando', 'Generating')}
            </motion.span>
          )}
        </AnimatePresence>
        {view && <ScaleBar view={view} />}
        <motion.div layout transition={{ duration: 0.2 }} className={cn(panel, 'pointer-events-auto flex h-10 items-center gap-3 rounded-full px-4 text-sm')}>
          {hover ? (
            <>
              {hover.marker ? (
                <span className="flex items-center gap-1.5 font-medium" style={{ color: hover.marker.color }}>
                  <ItemIcon spec={pathIcon(hover.marker.icon)} size={16} />{hover.marker.name}
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <span className="size-3 rounded-full ring-1 ring-white/30" style={{ background: hover.color ?? 'transparent' }} />
                  <span className="max-w-48 truncate">{hover.biome ? BIOMES[hover.biome] ?? hover.biome : '...'}</span>
                </span>
              )}
              <span className="font-mono text-xs tabular-nums">
                <span className="text-muted-foreground">X</span> {hover.marker?.x ?? hover.x} <span className="text-muted-foreground">Z</span> {hover.marker?.z ?? hover.z}
              </span>
              {world.dim === 0 && !hover.marker && (
                <span className="flex items-center gap-1 font-mono text-xs text-muted-foreground tabular-nums">
                  <ItemIcon spec={pathIcon('block/netherrack.png')} size={12} />
                  {Math.floor(hover.x / 8)}, {Math.floor(hover.z / 8)}
                </span>
              )}
              {world.dim === -1 && !hover.marker && (
                <span className="flex items-center gap-1 font-mono text-xs text-muted-foreground tabular-nums">
                  <ItemIcon spec={pathIcon('block/grass_block_side.png')} size={12} />
                  {hover.x * 8}, {hover.z * 8}
                </span>
              )}
              {hover.marker && <span className="text-xs text-muted-foreground">{tr('clic: copiar /tp', 'click: copy /tp')}</span>}
            </>
          ) : (
            <span className="text-muted-foreground">{tr('Arrastra para moverte, rueda para el zoom', 'Drag to move, scroll to zoom')}</span>
          )}
        </motion.div>
      </div>

      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast}
            initial={{ opacity: 0, y: 12, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 420, damping: 30 }}
            className="absolute bottom-20 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-medium text-black shadow-lg"
          >
            <Check className="size-4 text-emerald-600" strokeWidth={3} />
            <span className="font-mono">{toast}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function Tip({ text, side, children }: { text: string; side?: 'left' | 'right' | 'top' | 'bottom'; children: React.ReactNode }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>{children}</TooltipTrigger>
      <TooltipContent side={side}>{text}</TooltipContent>
    </Tooltip>
  )
}

// Barra de escala: cuántos bloques mide la raya. Tiene su propio estado para no repintar todo el panel al hacer zoom.
function ScaleBar({ view }: { view: MapView }) {
  const [bpp, setBpp] = useState(view.bpp)
  useEffect(() => view.listenView(setBpp), [view])
  const { blocks, px } = niceScale(bpp)
  return (
    <div className={cn(panel, 'flex h-10 flex-col items-center justify-center gap-1 rounded-full px-4')}>
      <span className="text-[11px] leading-none text-muted-foreground tabular-nums">{num(blocks)} {blocks === 1 ? tr('bloque', 'block') : tr('bloques', 'blocks')}</span>
      <motion.span animate={{ width: px }} transition={{ duration: 0.15 }} className="h-1 rounded-full border-x-2 border-b-2 border-white/70" />
    </div>
  )
}

function ToggleRow({ on, onChange, icon, hint, children }: { on: boolean; onChange: (v: boolean) => void; icon: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="group flex cursor-pointer items-center gap-2.5 rounded-xl px-2 py-1.5 transition-colors hover:bg-white/[0.04]">
      <span className="hop grid"><ItemIcon spec={pathIcon(icon)} size={16} /></span>
      <span className="flex-1 text-sm">
        {children}
        {hint && <span className="ml-1.5 text-xs text-muted-foreground">{hint}</span>}
      </span>
      <Switch checked={on} onCheckedChange={onChange} />
    </label>
  )
}

function StructChip({ i, short, name, icon, color, on, onToggle }: { i: number; name: string; short?: string; icon: string; color: string; on: boolean; onToggle: () => void }) {
  return (
        <motion.button
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2, delay: Math.min(i, 12) * 0.02 }}
          onClick={onToggle}
          aria-label={name}
          className={cn(
            'group flex min-w-0 items-center gap-2 rounded-full py-1 pr-2.5 pl-1 text-left text-xs transition-colors',
            on ? 'bg-white/[0.08] text-foreground' : 'text-muted-foreground hover:bg-white/[0.04]',
          )}
        >
          <span
            className={cn('hop grid size-6 shrink-0 place-items-center rounded-full ring-2 transition-[filter,opacity] duration-200', !on && 'opacity-40 grayscale')}
            style={{ ['--tw-ring-color' as string]: color, background: 'rgba(13,15,20,.85)' }}
          >
            <ItemIcon spec={pathIcon(icon)} size={14} />
          </span>
          <span className="truncate">{short ?? name}</span>
        </motion.button>
  )
}

function QuickGo({ onClick, icon, lucide, children }: { onClick: () => void; icon?: string; lucide?: React.ReactNode; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className="group flex h-7 items-center gap-1.5 rounded-full bg-white/[0.05] px-2.5 text-xs text-muted-foreground ring-1 ring-white/[0.06] transition-colors hover:bg-white/[0.1] hover:text-foreground"
    >
      <span className="hop grid">{icon ? <ItemIcon spec={pathIcon(icon)} size={14} /> : lucide}</span>
      {children}
    </button>
  )
}
