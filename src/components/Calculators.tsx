import { useState } from 'react'
import { ArrowLeftRight } from 'lucide-react'
import ItemIcon from '@/components/ItemIcon'
import Panel, { Stat } from '@/components/Panel'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { itemName } from '@/data/economy'
import { pathIcon } from '@/lib/textures'
import { isEn, tr } from '@/lib/i18n'

const num = (s: string) => {
  const v = Number(s.replace(',', '.'))
  return Number.isFinite(v) ? v : 0
}
const LOCALE = isEn() ? 'en-US' : 'es-ES'
const fmt = (v: number, d = 0) => v.toLocaleString(LOCALE, { maximumFractionDigits: d })

function Field({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <label className="space-y-1">
      <span className="text-xs font-medium text-muted-foreground">{label}</span>
      <Input className="h-9" value={value} onChange={(e) => onChange(e.target.value)} />
    </label>
  )
}

export function NetherCalc() {
  const [x, setX] = useState('1000')
  const [z, setZ] = useState('-400')
  const [toNether, setToNether] = useState(true)
  const f = toNether ? 1 / 8 : 8
  return (
    <Panel
      title={toNether ? 'Overworld → Nether' : 'Nether → Overworld'}
      right={
        <button className="text-muted-foreground hover:text-primary" title={tr('Cambiar sentido', 'Swap direction')} onClick={() => setToNether(!toNether)}>
          <ArrowLeftRight className="size-3.5" />
        </button>
      }
    >
      <div className="grid grid-cols-2 gap-2">
        <Field label="X" value={x} onChange={setX} />
        <Field label="Z" value={z} onChange={setZ} />
      </div>
      <div className="mt-3 flex items-center gap-3">
        <ItemIcon spec={pathIcon(toNether ? 'block/netherrack.png' : 'block/grass_block_side.png')} size={26} />
        <Stat label={toNether ? 'Nether' : 'Overworld'} value={`${fmt(Math.floor(num(x) * f))}, ${fmt(Math.floor(num(z) * f))}`} tone="red" />
      </div>
    </Panel>
  )
}

export function ChunkCalc() {
  const [x, setX] = useState('1000')
  const [z, setZ] = useState('-400')
  const cx = Math.floor(num(x) / 16), cz = Math.floor(num(z) / 16)
  const mod = (v: number) => ((Math.floor(v) % 16) + 16) % 16
  return (
    <Panel title={tr('Chunk y región', 'Chunk and region')}>
      <div className="grid grid-cols-2 gap-2">
        <Field label="X" value={x} onChange={setX} />
        <Field label="Z" value={z} onChange={setZ} />
      </div>
      <div className="mt-3 grid grid-cols-2 gap-3">
        <Stat label="Chunk" value={`${cx}, ${cz}`} tone="amber" />
        <Stat label={tr('En el chunk', 'In chunk')} value={`${mod(num(x))}, ${mod(num(z))}`} />
        <Stat label={tr('Esquina', 'Corner')} value={`${cx * 16}, ${cz * 16}`} />
        <Stat label={tr('Región', 'Region')} value={`r.${Math.floor(cx / 32)}.${Math.floor(cz / 32)}`} />
      </div>
    </Panel>
  )
}

export function TickCalc() {
  const [gt, setGt] = useState('20')
  const t = num(gt)
  return (
    <Panel title="Ticks">
      <Field label={tr('Ticks de juego', 'Game ticks')} value={gt} onChange={setGt} />
      <div className="mt-3 grid grid-cols-3 gap-3">
        <Stat label={tr('Segundos', 'Seconds')} value={fmt(t / 20, 2)} tone="amber" />
        <Stat label="Redstone" value={fmt(t / 2, 1)} />
        <Stat label={tr('Días', 'Days')} value={fmt(t / 24000, 3)} />
      </div>
    </Panel>
  )
}

const CONTAINERS = [
  { id: 'chest', slots: 27 },
  { id: 'barrel', slots: 27 },
  { id: 'hopper', slots: 5 },
  { id: 'dropper', slots: 9 },
  { id: 'furnace', slots: 3 },
  { id: 'shulker_box', slots: 27 },
]

export function ComparatorCalc() {
  const [cont, setCont] = useState('chest')
  const [items, setItems] = useState('64')
  const [stack, setStack] = useState('64')
  const c = CONTAINERS.find((x) => x.id === cont)!
  const count = Math.max(0, Number(items) || 0)
  const max = Number(stack)
  const capacity = c.slots * max
  const fullness = Math.min(count, capacity) / max / c.slots
  const signal = count > 0 ? Math.floor(1 + fullness * 14) : 0
  // Objetos mínimos para cada nivel de señal
  const needFor = (s: number) => (s <= 0 ? 0 : s === 1 ? 1 : Math.ceil(((s - 1) / 14) * c.slots * max))
  return (
    <Panel title={tr('Señal del comparador', 'Comparator signal')}>
      <div className="grid grid-cols-3 gap-2">
        <label className="space-y-1">
          <span className="text-xs font-medium text-muted-foreground">{tr('Contenedor', 'Container')}</span>
          <Select value={cont} onValueChange={setCont}>
            <SelectTrigger className="h-8 w-full"><SelectValue>{itemName(cont)}</SelectValue></SelectTrigger>
            <SelectContent>{CONTAINERS.map((x) => <SelectItem key={x.id} value={x.id}>{itemName(x.id)} ({x.slots})</SelectItem>)}</SelectContent>
          </Select>
        </label>
        <label className="space-y-1">
          <span className="text-xs font-medium text-muted-foreground">{tr('Objetos', 'Items')}</span>
          <Input className="h-8" value={items} onChange={(e) => setItems(e.target.value)} />
        </label>
        <label className="space-y-1">
          <span className="text-xs font-medium text-muted-foreground">{tr('Se apilan de', 'Stacks of')}</span>
          <Select value={stack} onValueChange={setStack}>
            <SelectTrigger className="h-8 w-full"><SelectValue>{stack}</SelectValue></SelectTrigger>
            <SelectContent>{['64', '16', '1'].map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
          </Select>
        </label>
      </div>
      <div className="mt-4 flex items-end gap-6">
        <Stat label={tr('Señal', 'Signal')} value={signal} tone="red" />
        <div className="flex flex-1 gap-0.5 pb-1.5">
          {Array.from({ length: 15 }, (_, i) => (
            <div key={i} className={`h-3 flex-1 ${i < signal ? 'bg-primary' : 'bg-white/10'}`} />
          ))}
        </div>
      </div>
      <div className="mt-4 grid grid-cols-5 gap-1 text-[11px]">
        {Array.from({ length: 15 }, (_, i) => i + 1).map((s) => (
          <div key={s} className="rounded-md bg-raised/60 px-1.5 py-1 text-muted-foreground">
            <span className="font-bold text-destructive">{s}</span>: {needFor(s).toLocaleString(LOCALE)}
          </div>
        ))}
      </div>
      <p className="mt-2 text-xs text-muted-foreground">{tr('Señal: objetos mínimos', 'Signal: minimum items')}</p>
    </Panel>
  )
}
