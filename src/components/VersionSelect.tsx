import { Select as SelectPrimitive } from 'radix-ui'
import { Check } from 'lucide-react'
import ItemIcon from '@/components/ItemIcon'
import { tr } from '@/lib/i18n'
import { Select, SelectContent, SelectTrigger, SelectValue } from '@/components/ui/select'
import { pathIcon } from '@/lib/textures'
import { VERSIONS, setVersion, useVersion, type GameVersion } from '@/lib/version'
import { cn } from '@/lib/utils'

const GRASS = pathIcon('block/grass_block_side.png')
const short = (id: string) => (id === '26' ? '26.x' : id)

// Fila del desplegable: bloque de hierba y número de versión.
function VersionItem({ x, selected }: { x: GameVersion; selected: boolean }) {
  return (
    <SelectPrimitive.Item
      value={x.id}
      className={cn(
        'flex cursor-default items-center gap-3 rounded-xl py-1.5 pr-2.5 pl-1.5 outline-none select-none transition-colors',
        selected ? 'bg-white/[0.08]' : 'data-highlighted:bg-white/[0.05]',
      )}
    >
      <span className="grid size-8 shrink-0 place-items-center rounded-full bg-white/[0.06]">
        <ItemIcon spec={GRASS} size={18} />
      </span>
      <span className="min-w-0 flex-1 text-sm font-medium">
        <SelectPrimitive.ItemText>{x.label}</SelectPrimitive.ItemText>
      </span>
      <span className={cn('grid size-5 shrink-0 place-items-center rounded-full transition', selected ? 'bg-white text-black' : 'opacity-0')}>
        <Check className="size-3" strokeWidth={3} />
      </span>
    </SelectPrimitive.Item>
  )
}

// Selector de la versión con la que juegas (se comparte en toda la app).
// 'hero' es el chip grande del Inicio; si no, es el compacto de la barra de arriba.
export default function VersionSelect({ hero }: { hero?: boolean }) {
  const v = useVersion()
  return (
    <Select value={v.id} onValueChange={setVersion}>
      <SelectTrigger
        title={tr('Versión con la que juegas', 'The version you play')}
        className={cn(
          'border-0 ring-1 transition [&>svg:last-child]:transition-transform [&>svg:last-child]:duration-200 data-[state=open]:[&>svg:last-child]:rotate-180',
          hero
            ? 'h-14 data-[size=default]:h-14 gap-3 rounded-full bg-white/[0.06] py-0 pr-4 pl-2.5 ring-white/10 backdrop-blur-xl hover:bg-white/[0.1] hover:ring-white/20 dark:bg-white/[0.06] dark:hover:bg-white/[0.1] data-[state=open]:bg-white/[0.1] data-[state=open]:ring-white/25'
            : 'h-9 data-[size=default]:h-9 gap-1.5 rounded-full bg-transparent px-2.5 text-sm ring-0 hover:bg-white/10 dark:bg-transparent dark:hover:bg-white/10 data-[state=open]:bg-white/10 [&>svg:last-child]:hidden',
        )}
      >
        <SelectValue>
          {hero ? (
            <>
              <span className="grid size-9 place-items-center rounded-full bg-white/[0.06]"><ItemIcon spec={GRASS} size={22} /></span>
              <span className="text-muted-foreground">Java</span>
              <span className="text-base font-semibold">{v.label}</span>
            </>
          ) : (
            <>
              <ItemIcon spec={GRASS} size={16} />
              <span className="font-medium">{short(v.id)}</span>
            </>
          )}
        </SelectValue>
      </SelectTrigger>
      <SelectContent position="popper" align={hero ? 'start' : 'end'} sideOffset={8} className="glass-strong w-56 rounded-2xl p-1.5">
        <div className="px-2.5 pt-1.5 pb-2 text-xs text-muted-foreground">{tr('Versión de Java', 'Java version')}</div>
        <div className="space-y-1">
          {[...VERSIONS].reverse().map((x) => <VersionItem key={x.id} x={x} selected={x.id === v.id} />)}
        </div>
      </SelectContent>
    </Select>
  )
}
