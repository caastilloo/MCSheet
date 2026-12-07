import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Sparkles, TriangleAlert } from 'lucide-react'
import ItemIcon from '@/components/ItemIcon'
import PageHeader from '@/components/PageHeader'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { AnimatedNumber, RoundCheck, Segmented } from '@/components/Controls'
import {
  ENCHANTMENTS, ENCHANTMENTS_BY_ID, ITEM_NAMES, incompatibleWith, roman,
  type Enchantment,
} from '@/data/enchantments'
import { ITEMS, type ItemDef } from '@/data/items'
import { MAX_BOOKS, TOO_EXPENSIVE, planAnvil } from '@/lib/anvil'
import { icon, itemIcon, pathIcon } from '@/lib/textures'
import { cn } from '@/lib/utils'
import { SINCE, hasSince, useVersion } from '@/lib/version'
import { tr } from '@/lib/i18n'

type Selection = Record<string, number>

const BOOK = icon('enchanted_book')
const XP = icon('experience_bottle')

const bestSelection = (item: ItemDef): Selection =>
  Object.fromEntries(item.best.map((id) => [id, ENCHANTMENTS_BY_ID[id].maxLevel]))

export default function Enchantments() {
  return (
    <>
      <PageHeader title={tr('Encantamientos', 'Enchanting')} subtitle={tr('Mejores encantamientos de cada objeto y el orden en el yunque', 'Best enchantments for each item and the anvil order')} />
      <ByItem />
    </>
  )
}

// Objetos y encantamientos que no existen en todas las versiones.
const ITEM_SINCE: Partial<Record<string, number>> = { mace: SINCE.mace, spear: SINCE.spear }
const ENCHANT_SINCE: Partial<Record<string, number>> = { density: SINCE.mace, breach: SINCE.mace, wind_burst: SINCE.mace, lunge: SINCE.spear }

function ByItem() {
  const version = useVersion()
  const items = ITEMS.filter((i) => hasSince(version, ITEM_SINCE[i.id] ?? 0))
  const [item, setItem] = useState<ItemDef>(ITEMS[0])
  const [sel, setSel] = useState<Selection>(() => bestSelection(ITEMS[0]))
  const [priorWork, setPriorWork] = useState(0)

  const applicable = ENCHANTMENTS.filter((e) => e.items.includes(item.id) && !e.curse && hasSince(version, ENCHANT_SINCE[e.id] ?? 0))
  const groups = [...new Set(items.map((i) => i.group))]
  const itemName = ITEM_NAMES[item.id]

  const pickItem = (i: ItemDef) => {
    setItem(i)
    setSel(bestSelection(i))
    setPriorWork(0)
  }

  // Si cambias de versión y el objeto elegido no existe en ella, vuelve al primero.
  const [prevVersion, setPrevVersion] = useState(version.id)
  if (prevVersion !== version.id) {
    setPrevVersion(version.id)
    if (!items.includes(item)) {
      setItem(items[0])
      setSel(bestSelection(items[0]))
    }
  }

  const setLevel = (id: string, level: number | null) => {
    setSel((prev) => {
      const next = { ...prev }
      if (level === null) {
        delete next[id]
      } else {
        if (!(id in prev)) incompatibleWith(id).forEach((o) => delete next[o])
        next[id] = level
      }
      return next
    })
  }

  const books = useMemo(() => Object.entries(sel).map(([enchantId, level]) => ({ enchantId, level })), [sel])
  const tooMany = books.length > MAX_BOOKS
  const plan = useMemo(
    () => (tooMany ? null : planAnvil(books, itemName, priorWork)),
    [books, itemName, priorWork, tooMany],
  )

  const enchantRow = (e: Enchantment) => {
    const on = e.id in sel
    const conflicts = incompatibleWith(e.id).filter((o) => ENCHANTMENTS_BY_ID[o].items.includes(item.id))
    return (
      <div
        key={e.id}
        onClick={() => setLevel(e.id, on ? null : e.maxLevel)}
        className={cn(
          'flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2 transition',
          on ? 'bg-white/[0.06]' : 'hover:bg-white/[0.03]',
        )}
      >
        <RoundCheck on={on} />
        <div className="min-w-0 flex-1">
          <span className={cn('text-sm', on ? 'font-medium text-foreground' : 'text-muted-foreground')} title={e.description}>{e.name}</span>
          {conflicts.length > 0 && (
            <span className="ml-2 text-xs whitespace-nowrap text-muted-foreground/70" title={conflicts.map((c) => ENCHANTMENTS_BY_ID[c].name).join(', ')}>
              ✕ {conflicts.length === 1 ? ENCHANTMENTS_BY_ID[conflicts[0]].name : `${conflicts.length} ${tr('incompatibles', 'incompatible')}`}
            </span>
          )}
        </div>
        {e.maxLevel > 1 && (
          <Segmented
            layoutId={`lvl-${e.id}`}
            value={on ? String(sel[e.id]) : null}
            onChange={(v) => setLevel(e.id, on && sel[e.id] === Number(v) ? null : Number(v))}
            options={Array.from({ length: e.maxLevel }, (_, i) => ({ value: String(i + 1), label: roman(i + 1) }))}
          />
        )}
      </div>
    )
  }

  // Texto corto del sacrificio de cada paso: "Libro de Filo V" -> "Filo V"
  const shortSacrifice = (t: string) => t.replace(/^(?:Libro del paso|Book from step) \d+ \((.*)\)$/, '$1').replace(/^Libro de /, '').replace(/ book$/, '')

  // Ventana estrecha (menos de 1024 px): objetos y encantamientos lado a lado, el yunque debajo y la página con scroll.

  return (
    <div className="grid min-h-0 flex-1 gap-5 overflow-y-auto max-lg:auto-rows-max md:grid-cols-[200px_minmax(0,1fr)] lg:grid-cols-[200px_minmax(0,1fr)_330px] lg:overflow-visible">
      {/* 1. Objeto */}
      <aside className="card min-h-0 overflow-y-auto p-2 max-lg:max-h-96">
        {groups.map((g) => (
          <div key={g} className="mb-1 space-y-1">
            <div className="px-2 pt-2 pb-1 text-[11px] font-medium text-muted-foreground">{g}</div>
            {items.filter((i) => i.group === g).map((i) => (
              <button
                key={i.id}
                onClick={() => pickItem(i)}
                className={cn(
                  'flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left text-sm transition',
                  i.id === item.id ? 'bg-white/[0.12] text-foreground' : 'text-muted-foreground hover:bg-white/[0.05] hover:text-foreground',
                )}
              >
                <ItemIcon spec={itemIcon(i.id)} size={20} glint={i.id === item.id} />
                {i.short}
              </button>
            ))}
          </div>
        ))}
      </aside>

      {/* 2. Encantamientos */}
      <section className="flex min-h-0 flex-col gap-4">
        <motion.div key={item.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }} className="card flex shrink-0 items-center gap-4 p-5">
          <div className="grid size-16 shrink-0 place-items-center rounded-full bg-white/[0.05] ring-1 ring-white/10">
            <ItemIcon spec={itemIcon(item.id)} size={40} glint />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-lg font-semibold">{itemName}</div>
            <div className="text-xs text-muted-foreground">{applicable.length} {tr('encantamientos posibles', 'possible enchantments')}</div>
          </div>
          <Button size="sm" variant="secondary" onClick={() => setSel(bestSelection(item))} title={tr('Marcar la mejor combinación', 'Select the best combination')}>
            <Sparkles />{tr('Mejor', 'Best')}
          </Button>
        </motion.div>
        <div className="card min-h-0 space-y-1 overflow-y-auto p-2">
          {applicable.map((e, i) => (
            <motion.div key={item.id + e.id} initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.2, delay: Math.min(i, 12) * 0.025 }}>
              {enchantRow(e)}
            </motion.div>
          ))}
        </div>
      </section>

      {/* 3. Yunque */}
      <aside className="card min-h-0 self-start overflow-y-auto p-5 md:max-lg:col-span-2 lg:max-h-full">
        <div className="flex items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 font-medium"><ItemIcon spec={pathIcon('block/anvil_top.png')} size={18} />{tr('Orden en el yunque', 'Anvil order')}</h2>
          <Select value={String(priorWork)} onValueChange={(v) => setPriorWork(Number(v))}>
            <SelectTrigger size="sm" className="w-auto gap-1 text-xs" title={tr('Veces que el objeto ya pasó por el yunque', 'Times the item has already been through the anvil')}>
              <SelectValue>{priorWork} {tr('usos', 'uses')}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              {[0, 1, 2, 3, 4, 5].map((n) => <SelectItem key={n} value={String(n)}>{n} {tr('usos previos', 'prior uses')}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>

        {books.length === 0 && <p className="mt-4 text-sm text-muted-foreground">{tr('Marca algún encantamiento.', 'Pick some enchantments.')}</p>}
        {tooMany && <p className="mt-4 text-sm text-destructive">{tr('Demasiados libros', 'Too many books')} ({tr('máximo', 'max')} {MAX_BOOKS}).</p>}
        {books.length > 0 && !tooMany && !plan && (
          <p className="mt-4 flex gap-2 text-sm text-destructive">
            <TriangleAlert className="size-4 shrink-0" />{tr(`Demasiado caro: algún paso llega a ${TOO_EXPENSIVE} niveles.`, `Too expensive: a step reaches ${TOO_EXPENSIVE} levels.`)}
          </p>
        )}
        {plan && plan.steps.length > 0 && (
          <>
            <ol className="mt-4 space-y-1">
              <AnimatePresence initial={false} mode="popLayout">
              {plan.steps.map((s) => (
                <motion.li
                  key={`${s.targetIsItem}-${shortSacrifice(s.sacrifice)}`}
                  layout
                  initial={{ opacity: 0, x: 12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -12 }}
                  transition={{ duration: 0.22, ease: 'easeOut' }}
                  className="flex items-center gap-2.5 rounded-lg px-1 py-1.5"
                  title={`${s.target} + ${s.sacrifice}`}
                >
                  <span className="grid size-5 shrink-0 place-items-center rounded-full bg-enchant/20 text-[10px] font-semibold text-enchant">{s.n}</span>
                  <ItemIcon spec={s.targetIsItem ? itemIcon(item.id) : BOOK} size={20} glint={!s.targetIsItem || s.n > 1} />
                  <span className="text-xs text-muted-foreground">+</span>
                  <ItemIcon spec={BOOK} size={20} glint />
                  <span className="min-w-0 flex-1 truncate text-xs text-muted-foreground">{shortSacrifice(s.sacrifice)}</span>
                  <span className={cn('shrink-0 text-sm font-semibold tabular', s.cost >= 30 ? 'text-gold-mc' : 'text-emerald-mc')}>{s.cost}</span>
                </motion.li>
              ))}
              </AnimatePresence>
            </ol>
            <div className="mt-4 grid grid-cols-2 gap-3 border-t border-border pt-4">
              <div>
                <div className="text-xs text-muted-foreground">{tr('Total', 'Total')}</div>
                <div className="flex items-center gap-1.5 text-2xl font-semibold tabular"><ItemIcon spec={XP} size={20} /><AnimatedNumber value={plan.total} /></div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground">{tr('Paso más caro', 'Most expensive step')}</div>
                <div className="text-2xl font-semibold tabular"><AnimatedNumber value={plan.maxStep} /></div>
              </div>
            </div>
          </>
        )}
      </aside>
    </div>
  )
}
