import type { ReactNode } from 'react'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'

// Casilla redondeada para mostrar un objeto, con nombre al pasar el ratón.
interface Props {
  children: ReactNode
  label?: ReactNode
  active?: boolean
  onClick?: () => void
  size?: 'sm' | 'md' | 'lg'
  count?: string | number
  className?: string
}

const SIZES = { sm: 'size-10', md: 'size-12', lg: 'size-20' }

export default function Slot({ children, label, active, onClick, size = 'md', count, className }: Props) {
  const slot = (
    <div
      onClick={onClick}
      className={cn(
        'relative grid shrink-0 place-items-center rounded-xl bg-white/[0.05] ring-1 ring-white/[0.06] transition',
        SIZES[size],
        onClick && 'cursor-pointer hover:bg-white/10 hover:ring-white/15',
        active && 'bg-white/[0.14] ring-white/60 hover:bg-white/[0.14] hover:ring-white/60',
        className,
      )}
    >
      {children}
      {count !== undefined && (
        <span className="absolute right-1 bottom-0 text-[11px] font-bold text-white [text-shadow:0_1px_2px_rgb(0_0_0/90%)]">
          {count}
        </span>
      )}
    </div>
  )
  if (!label) return slot
  return (
    <Tooltip>
      <TooltipTrigger asChild>{slot}</TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  )
}
