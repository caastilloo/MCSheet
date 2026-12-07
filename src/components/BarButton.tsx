import { motion, type Variants } from 'motion/react'
import { cn } from '@/lib/utils'

// Botón redondo de la barra de arriba con el icono animado (muelle suave).
// El botón reparte el estado a su icono: `state` (p. ej. 'open' o 'pinned'), y al pasar el ratón o
// pulsar, 'hover' y 'tap'. `icon` dice cómo se mueve el icono en cada estado; `custom` llega a las
// variantes que son funciones (así el engranaje sabe si el menú está abierto al pasar el ratón).
const SPRING = { type: 'spring', stiffness: 380, damping: 18, mass: 0.7 } as const

const DEFAULT: Variants = { rest: {}, tap: { scale: 0.82 } }

type Props = Omit<React.ComponentProps<typeof motion.button>, 'children'> & {
  icon: Variants
  state?: string
  custom?: unknown
  children: React.ReactNode
}

export default function BarButton({ icon, state = 'rest', custom, className, children, ...props }: Props) {
  return (
    <motion.button
      {...props}
      initial={false}
      animate={state}
      whileHover="hover"
      whileTap="tap"
      custom={custom}
      className={cn('grid size-9 place-items-center rounded-full transition-colors', className)}
    >
      <motion.span className="grid place-items-center" variants={{ ...DEFAULT, ...icon }} custom={custom} transition={SPRING}>
        {children}
      </motion.span>
    </motion.button>
  )
}
