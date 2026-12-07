import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { AlertTriangle, Download, ExternalLink, Flame, PlayCircle } from 'lucide-react'
import ItemIcon from '@/components/ItemIcon'
import PageHeader from '@/components/PageHeader'
import { Button } from '@/components/ui/button'
import { PillTabs } from '@/components/Controls'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { itemIconPath, itemName } from '@/data/economy'
import { CATEGORY_LABEL, FARMS, LEVEL_LABEL, availableIn, type Farm, type FarmCategory, type FarmLevel } from '@/data/farms'
import { LITEMATICA, openUrl, planetMinecraft, youtube } from '@/lib/links'
import { pathIcon } from '@/lib/textures'
import { cgrid, cn } from '@/lib/utils'
import { useVersion } from '@/lib/version'
import { tr } from '@/lib/i18n'

// Nivel: solo borde y letras del color, sin fondo.
const TONE = { 1: 'border-emerald-mc/50 text-emerald-mc', 2: 'border-amber-tech/50 text-amber-tech', 3: 'border-redstone/50 text-redstone' } as const
const CATEGORIES: FarmCategory[] = ['granja', 'maquina', 'duplicador', 'decoracion']

export default function Farms() {
  // ?cat= en la URL (lo usa la búsqueda) abre directamente esa pestaña.
  const [params] = useSearchParams()
  const fromUrl = params.get('cat')
  const urlCat = CATEGORIES.includes(fromUrl as FarmCategory) ? (fromUrl as FarmCategory) : null
  const [category, setCategory] = useState<FarmCategory>(urlCat ?? 'granja')
  const [level, setLevel] = useState<FarmLevel | 0>(0)
  const [mega, setMega] = useState(false) // solo granjas enormes
  const [prevUrlCat, setPrevUrlCat] = useState(urlCat)
  if (urlCat !== prevUrlCat) {
    setPrevUrlCat(urlCat)
    if (urlCat) { setCategory(urlCat); setLevel(0); setMega(false) }
  }
  const version = useVersion()
  const available = FARMS.filter((f) => availableIn(f, version.order))
  const inCat = available.filter((f) => (f.category ?? 'granja') === category)
  const hasMega = inCat.some((f) => f.mega)
  const list = inCat
    .filter((f) => (!level || f.level === level) && (!mega || !hasMega || f.mega))
    .sort((a, b) => a.level - b.level || Number(!!a.mega) - Number(!!b.mega))

  return (
    <>
      <PageHeader title={tr('Granjas y máquinas', 'Farms and machines')} subtitle={tr('Diseños y schematics de la comunidad', 'Community designs and schematics')}>
        <PillTabs
          layoutId="tabs-farms"
          value={category}
          onChange={(v) => { setCategory(v); setLevel(0); setMega(false) }}
          options={CATEGORIES.map((c) => ({
            value: c,
            label: <>{CATEGORY_LABEL[c]}<span className="opacity-50">{available.filter((f) => (f.category ?? 'granja') === c).length}</span></>,
          }))}
        />
      </PageHeader>

      <div className="mb-5 flex flex-wrap items-center gap-3">
        <div className="flex rounded-full bg-white/[0.05] p-0.5 ring-1 ring-white/[0.06]">
          {([0, 1, 2, 3] as const).map((l) => (
            <button
              key={l}
              onClick={() => setLevel(l)}
              className={cn('rounded-full px-3 py-1 text-xs transition', level === l ? 'bg-white text-black' : 'text-muted-foreground hover:text-foreground')}
            >
              {l === 0 ? tr('Todas', 'All') : LEVEL_LABEL[l]}
            </button>
          ))}
        </div>
        <AnimatePresence initial={false}>
          {hasMega && (
            <motion.button
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              onClick={() => setMega((m) => !m)}
              title={tr('Granjas enormes que producen muchísimo', 'Huge farms with massive output')}
              className={cn(
                'flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs ring-1 transition-colors',
                mega ? 'bg-white text-black ring-white' : 'bg-white/[0.05] text-muted-foreground ring-white/[0.06] hover:text-foreground',
              )}
            >
              <Flame className={cn('size-3.5', mega && 'flicker')} />{tr('Enormes', 'Huge')}
            </motion.button>
          )}
        </AnimatePresence>
        <div className="ml-auto flex items-center gap-3 text-sm text-muted-foreground">
          {tr('Para cargar schematics:', 'To load schematics:')}
          <Button size="sm" variant="secondary" onClick={() => openUrl(LITEMATICA)}>Litematica <ExternalLink /></Button>
        </div>
      </div>

      <div {...cgrid({ md: 2, xl: 3 })}>
        <AnimatePresence mode="popLayout" initial={false}>
          {list.map((f, i) => (
            <motion.div
              key={f.id}
              layout
              initial={{ opacity: 0, scale: 0.97, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.25, delay: Math.min(i, 12) * 0.02 }}
              className="flex"
            >
              <FarmCard f={f} />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </>
  )
}

function FarmCard({ f }: { f: Farm }) {
  const version = useVersion()
  const isFarm = (f.category ?? 'granja') === 'granja'
  return (
    <div className="card card-hover flex w-full flex-col p-5">
      <div className="flex items-start gap-3">
        <div className="hop grid size-12 shrink-0 place-items-center rounded-full bg-white/[0.05] ring-1 ring-white/10">
          <ItemIcon spec={pathIcon(f.icon)} size={28} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <Tooltip>
              <TooltipTrigger asChild><h3 className="cursor-help leading-snug font-medium">{f.name}</h3></TooltipTrigger>
              <TooltipContent className="max-w-72">{f.summary}</TooltipContent>
            </Tooltip>
            <div className="flex shrink-0 items-center gap-1.5">
              {f.mega && (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <span className="grid size-[22px] place-items-center rounded-full border border-white/25 text-foreground/90"><Flame className="size-3" /></span>
                  </TooltipTrigger>
                  <TooltipContent>{tr('Granja enorme', 'Huge farm')}</TooltipContent>
                </Tooltip>
              )}
              <span className={cn('rounded-full border px-2 py-px text-[11px] font-medium', TONE[f.level])}>{LEVEL_LABEL[f.level]}</span>
            </div>
          </div>
          <div className={cn('mt-1 text-sm', isFarm ? 'text-foreground/80' : 'text-muted-foreground')}>{f.rate}</div>
        </div>
      </div>

      {f.produces.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-1.5">
          {f.produces.map((id) => {
            const p = itemIconPath(id)
            if (!p) return null
            return (
              <Tooltip key={id}>
                <TooltipTrigger asChild>
                  <span className="grid size-8 place-items-center rounded-lg bg-white/[0.04]"><ItemIcon spec={pathIcon(p)} size={20} /></span>
                </TooltipTrigger>
                <TooltipContent>{itemName(id)}</TooltipContent>
              </Tooltip>
            )
          })}
        </div>
      )}

      {f.warn && (
        <p className="mt-3 flex items-center gap-1.5 text-xs text-amber-tech/90"><AlertTriangle className="size-3.5" />{f.warn}</p>
      )}

      <div className="mt-auto flex gap-2 pt-5">
        <Button size="sm" className="flex-1" onClick={() => openUrl(planetMinecraft(f.query))}>
          <Download />Schematics
        </Button>
        <Button size="sm" variant="secondary" className="flex-1" onClick={() => openUrl(youtube(f.query, version.search))}>
          <PlayCircle />{tr('Vídeos', 'Videos')}
        </Button>
      </div>
    </div>
  )
}
