import { Check } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { cn } from '@/lib/utils'

// Check redondo (sustituye a la casilla cuadrada en las listas). Hace un pequeño rebote al marcarse.
export function RoundCheck({ on, className }: { on: boolean; className?: string }) {
  return (
    <motion.span
      animate={{ scale: on ? [1, 1.18, 1] : 1 }}
      transition={{ duration: 0.25 }}
      className={cn(
        'grid size-5 shrink-0 place-items-center rounded-full transition-colors duration-200',
        on ? 'bg-enchant text-white shadow-[0_0_12px_-2px_var(--color-enchant)]' : 'ring-1 ring-white/20',
        className,
      )}
    >
      <AnimatePresence>
        {on && (
          <motion.span initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0, opacity: 0 }} transition={{ duration: 0.15 }}>
            <Check className="size-3" strokeWidth={3} />
          </motion.span>
        )}
      </AnimatePresence>
    </motion.span>
  )
}

// Número que se desliza al cambiar de valor.
export function AnimatedNumber({ value, className }: { value: number | string; className?: string }) {
  return (
    <span className={cn('relative inline-flex overflow-hidden', className)}>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={value}
          initial={{ y: '60%', opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: '-60%', opacity: 0 }}
          transition={{ duration: 0.22, ease: 'easeOut' }}
        >
          {value}
        </motion.span>
      </AnimatePresence>
    </span>
  )
}

// Selector segmentado tipo píldora (niveles I, II, III...).
export function Segmented({ options, value, onChange, layoutId }: {
  options: { value: string; label: string }[]
  value: string | null
  onChange: (v: string) => void
  layoutId: string
}) {
  return (
    <div className="flex rounded-full bg-white/[0.05] p-0.5 ring-1 ring-white/[0.06]">
      {options.map((o) => {
        const active = o.value === value
        return (
          <button
            key={o.value}
            onClick={(e) => { e.stopPropagation(); onChange(o.value) }}
            className={cn('relative min-w-8 rounded-full px-2 py-1 text-xs transition', active ? 'text-white' : 'text-muted-foreground hover:text-foreground')}
          >
            {active && <motion.span layoutId={layoutId} className="absolute inset-0 rounded-full bg-enchant" transition={{ type: 'spring', bounce: 0.2, duration: 0.3 }} />}
            <span className="relative font-medium">{o.label}</span>
          </button>
        )
      })}
    </div>
  )
}

// Pestañas tipo píldora con el indicador blanco que se desliza (como la barra superior).
export function PillTabs<T extends string>({ options, value, onChange, layoutId }: {
  options: { value: T; label: React.ReactNode }[]
  value: T
  onChange: (v: T) => void
  layoutId: string
}) {
  return (
    <div className="flex h-11 items-center gap-0.5 rounded-full bg-white/[0.05] p-1 ring-1 ring-white/10 backdrop-blur-xl">
      {options.map((o) => {
        const active = o.value === value
        return (
          <button
            key={o.value}
            onClick={() => onChange(o.value)}
            className={cn('relative h-full rounded-full px-4 text-sm transition-colors', active ? 'text-black' : 'text-muted-foreground hover:text-foreground')}
          >
            {active && <motion.span layoutId={layoutId} className="absolute inset-0 rounded-full bg-white shadow-lg" transition={{ type: 'spring', bounce: 0.2, duration: 0.4 }} />}
            <span className={cn('relative flex items-center gap-1.5', active && 'font-medium')}>{o.label}</span>
          </button>
        )
      })}
    </div>
  )
}
