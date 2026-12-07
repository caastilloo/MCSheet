import type { ReactNode } from 'react'

// Título de página sencillo, con controles (pestañas, filtros) a la derecha.
interface Props {
  title: string
  subtitle?: string
  icon?: ReactNode
  children?: ReactNode
  cover?: string
  section?: string
}

export default function PageHeader({ title, subtitle, icon, children }: Props) {
  return (
    <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="flex items-center gap-3">
        {icon}
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
          {subtitle && <p className="text-sm text-muted-foreground">{subtitle}</p>}
        </div>
      </div>
      {children}
    </header>
  )
}
