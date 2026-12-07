import { useEffect, useState } from 'react'
import { motion } from 'motion/react'
import { ArrowRight } from 'lucide-react'
import ItemIcon from '@/components/ItemIcon'
import PageHeader from '@/components/PageHeader'
import { Tag } from '@/components/Panel'
import Slot from '@/components/Slot'
import VillagerFace from '@/components/VillagerFace'
import { Tabs, TabsContent } from '@/components/ui/tabs'
import { PillTabs } from '@/components/Controls'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import data from '@/data/villagers.json'
import { BUY, SELL, itemIconPath, itemName } from '@/data/economy'
import { PROFESSION_INFO } from '@/data/villagerGuide'
import { pathIcon } from '@/lib/textures'
import { cgrid, cn } from '@/lib/utils'
import { itemInVersion, useVersion } from '@/lib/version'
import { tr } from '@/lib/i18n'

type Stack = { id: string; count: number | number[] }
type Trade = { wants: Stack; extra?: Stack; gives: Stack; uses: number; xp: number; note?: string; biomes?: string[]; variants?: string[]; varies?: string }
type Profession = (typeof data.professions)[number]

const PROFESSIONS = [...data.professions].sort((a, b) => PROFESSION_INFO[a.id].priority - PROFESSION_INFO[b.id].priority)
const countLabel = (c: number | number[]) => (Array.isArray(c) ? '?' : c > 1 ? c : undefined)

function ItemSlot({ s, glint, size = 'sm' }: { s: Stack; glint?: boolean; size?: 'sm' | 'md' }) {
  const p = itemIconPath(s.id)
  return (
    <Slot size={size} label={itemName(s.id)} count={countLabel(s.count)}>
      {p ? <ItemIcon spec={pathIcon(p)} size={size === 'sm' ? 24 : 30} glint={glint} /> : <span className="text-xs">?</span>}
    </Slot>
  )
}

export default function Villagers() {
  const [tab, setTab] = useState('summary')
  const [prof, setProf] = useState<Profession>(PROFESSIONS[0])
  const open = (p: Profession) => {
    setProf(p)
    setTab('trades')
  }
  return (
    <Tabs value={tab} onValueChange={setTab}>
      <PageHeader title={tr('Aldeanos', 'Villagers')} subtitle={tr('Qué vende y qué compra cada uno', 'What each one buys and sells')}>
        <PillTabs
          layoutId="tabs-villagers"
          value={tab}
          onChange={setTab}
          options={[{ value: 'summary', label: tr('Resumen', 'Overview') }, { value: 'trades', label: tr('Por niveles', 'By level') }]}
        />
      </PageHeader>
      <TabsContent value="summary"><Summary onOpen={open} /></TabsContent>
      <TabsContent value="trades"><Trades prof={prof} setProf={setProf} /></TabsContent>
    </Tabs>
  )
}

// ---------- Resumen: todos los aldeanos de un vistazo ----------

function Price({ n, max }: { n: number; max?: number }) {
  return (
    <span className="flex items-center gap-1 text-sm font-medium text-emerald-mc tabular">
      {n}{max ? `-${max}` : ''}<ItemIcon spec={pathIcon('item/emerald.png')} size={14} />
    </span>
  )
}

function TradeLine({ prof, item, side }: { prof: string; item: string; side: 'sell' | 'buy' }) {
  const t = (side === 'sell' ? SELL : BUY).find((x) => x.prof === prof && x.item === item)
  if (!t) return null
  const p = itemIconPath(item)
  return (
    <div className="flex items-center gap-2.5 py-1">
      <span className="grid size-7 shrink-0 place-items-center rounded-md bg-white/[0.04]">
        {p && <ItemIcon spec={pathIcon(p)} size={18} glint={!!t.note && t.note.includes('ncanta')} />}
      </span>
      <span className="min-w-0 flex-1 truncate text-sm">
        {side === 'sell' && t.count > 1 && <span className="text-muted-foreground">{t.count} </span>}
        {itemName(item)}
        {side === 'buy' && t.count > 1 && <span className="text-muted-foreground"> x{t.count}</span>}
      </span>
      <span className="text-[10px] text-muted-foreground">{tr('N', 'Lv')}{t.level}</span>
      <Price n={t.price} max={t.priceMax} />
    </div>
  )
}

function Summary({ onOpen }: { onOpen: (p: Profession) => void }) {
  const version = useVersion()
  return (
    <div {...cgrid({ md: 2, xl: 3 })}>
      {PROFESSIONS.map((p, i) => {
        const info = PROFESSION_INFO[p.id]
        const keys = info.key.filter((k) => itemInVersion(k, version))
        const sells = keys.filter((k) => SELL.some((t) => t.prof === p.id && t.item === k))
        const buys = keys.filter((k) => !sells.includes(k) && BUY.some((t) => t.prof === p.id && t.item === k))
        return (
          <motion.button
            key={p.id}
            onClick={() => onOpen(p)}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: Math.min(i, 12) * 0.03 }}
            className="card card-hover flex flex-col p-5 text-left"
          >
            <div className="flex items-center gap-3">
              <div className="hop grid size-12 shrink-0 place-items-center rounded-full bg-white/[0.05] ring-1 ring-white/10">
                <VillagerFace profession={p.id} size={34} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 font-medium">
                  {p.name}
                  {info.priority === 1 && <Tag tone="purple">{tr('Clave', 'Key')}</Tag>}
                </div>
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <ItemIcon spec={pathIcon(p.job.icon)} size={14} />{p.job.name}
                </div>
              </div>
            </div>
            <div className="mt-4 space-y-3">
              {sells.length > 0 && (
                <div>
                  <div className="mb-0.5 text-[11px] font-medium text-muted-foreground">{tr('Te compra', 'Buys from you')}</div>
                  {sells.map((k) => <TradeLine key={k} prof={p.id} item={k} side="sell" />)}
                </div>
              )}
              {buys.length > 0 && (
                <div>
                  <div className="mb-0.5 text-[11px] font-medium text-muted-foreground">{tr('Te vende', 'Sells to you')}</div>
                  {buys.map((k) => <TradeLine key={k} prof={p.id} item={k} side="buy" />)}
                </div>
              )}
            </div>
          </motion.button>
        )
      })}
    </div>
  )
}

// ---------- Tradeos de una profesión por nivel ----------

function useCycle(n: number) {
  const [i, setI] = useState(0)
  useEffect(() => {
    if (n <= 1) return
    const h = setInterval(() => setI((x) => (x + 1) % n), 1200)
    return () => clearInterval(h)
  }, [n])
  return i
}

function TradeChip({ t }: { t: Trade }) {
  const i = useCycle(t.variants?.length ?? 1)
  const cur = t.variants?.[i]
  const wants = t.varies === 'wants' && cur ? { ...t.wants, id: cur } : t.wants
  const gives = t.varies === 'gives' && cur ? { ...t.gives, id: cur } : t.gives
  const main = gives.id === 'emerald' ? wants : gives
  const random = !!t.note
  const chip = (
    <div className={cn('flex items-center gap-1 rounded-xl bg-white/[0.03] p-1.5 pr-3 ring-1 ring-white/[0.05]', random && 'ring-enchant/40')}>
      <ItemSlot s={wants} />
      {t.extra && <ItemSlot s={t.extra} />}
      <ArrowRight className="size-3 text-muted-foreground" />
      <ItemSlot s={gives} glint={random && /ncanta|nchant/.test(t.note!)} />
      <div className="ml-1.5 min-w-0">
        <div className="max-w-40 truncate text-xs">{itemName(main.id)}{t.variants ? ` +${t.variants.length - 1}` : ''}</div>
        <div className="text-[11px] text-muted-foreground">{t.uses} {tr('usos', 'uses')}, +{t.xp} xp</div>
      </div>
    </div>
  )
  if (!t.note && !t.biomes) return chip
  return (
    <Tooltip>
      <TooltipTrigger asChild>{chip}</TooltipTrigger>
      <TooltipContent className="max-w-64">{[t.note, t.biomes && tr(`Solo aldeanos de ${t.biomes.join(', ')}.`, `Only ${t.biomes.join(', ')} villagers.`)].filter(Boolean).join(' ')}</TooltipContent>
    </Tooltip>
  )
}

function Trades({ prof, setProf }: { prof: Profession; setProf: (p: Profession) => void }) {
  const version = useVersion()
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-1">
        {PROFESSIONS.map((p) => (
          <Slot key={p.id} label={p.name} active={p.id === prof.id} onClick={() => setProf(p)}>
            <VillagerFace profession={p.id} size={32} />
          </Slot>
        ))}
        <div className="ml-3 flex items-center gap-2 pl-2">
          <span className="font-medium">{prof.name}</span>
          <ItemIcon spec={pathIcon(prof.job.icon)} size={20} />
          <span className="text-sm text-muted-foreground">{prof.job.name}</span>
        </div>
      </div>
      <div className="card overflow-hidden">
        {prof.levels.map((lv, i) => (
          <div key={i} className="flex gap-4 border-b border-border p-3 last:border-0">
            <div className="w-24 shrink-0 pt-1">
              <div className="text-xs font-medium text-emerald-mc">{tr('Nivel', 'Level')} {i + 1}</div>
              <div className="text-sm font-medium">{data.levelNames[i]}</div>
              <div className="text-[11px] text-muted-foreground">{lv.amount} {tr('al azar', 'at random')}</div>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {(lv.trades as Trade[]).filter((t) => itemInVersion(t.gives.id, version) && itemInVersion(t.wants.id, version)).map((t, j) => <TradeChip key={j} t={t} />)}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
