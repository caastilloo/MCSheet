import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

// Tarjeta elevada con título opcional.
interface Props {
  title?: ReactNode
  icon?: ReactNode
  right?: ReactNode
  children: ReactNode
  className?: string
  bodyClassName?: string
  accent?: boolean
}

export default function Panel({ title, icon, right, children, className, bodyClassName }: Props) {
  return (
    <section className={cn('card overflow-hidden', className)}>
      {(title || right) && (
        <header className="flex items-center justify-between gap-3 px-5 pt-4">
          <span className="flex items-center gap-2 text-sm font-medium text-foreground/90">{icon}{title}</span>
          {right}
        </header>
      )}
      <div className={cn('p-5', (title || right) && 'pt-3', bodyClassName)}>{children}</div>
    </section>
  )
}

// Dato numérico con su etiqueta.
export function Stat({ label, value, unit, tone }: { label: string; value: ReactNode; unit?: string; tone?: 'red' | 'amber' | 'green' }) {
  const color = tone === 'red' ? 'text-redstone' : tone === 'amber' ? 'text-amber-tech' : tone === 'green' ? 'text-emerald-mc' : 'text-foreground'
  return (
    <div className="min-w-0">
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className={cn('text-2xl font-semibold tabular', color)}>
        {value}
        {unit && <span className="ml-1 text-sm font-medium text-muted-foreground">{unit}</span>}
      </div>
    </div>
  )
}

// Etiqueta tipo píldora.
export function Tag({ children, tone = 'default' }: { children: ReactNode; tone?: 'default' | 'red' | 'amber' | 'green' | 'purple' }) {
  const styles = {
    default: 'bg-white/8 text-muted-foreground',
    red: 'bg-redstone/15 text-redstone',
    amber: 'bg-amber-tech/15 text-amber-tech',
    green: 'bg-emerald-mc/15 text-emerald-mc',
    purple: 'bg-enchant/15 text-enchant',
  }
  return (
    <span className={cn('inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium', styles[tone])}>
      {children}
    </span>
  )
}
