// Logo de MCSheet: una hoja de chuleta pixelada con "mc" dentro, sobre verde hierba.
// El mismo dibujo está en public/favicon.svg y en los iconos de src-tauri/icons.
export const LOGO_PATH =
  'M6 6h27v3h-27zM6 9h3v3h-3zM30 9h6v3h-6zM6 12h3v3h-3zM30 12h3v3h-3zM36 12h3v3h-3zM6 15h3v3h-3zM30 15h12v3h-12zM6 18h3v3h-3zM39 18h3v3h-3zM6 21h3v3h-3zM39 21h3v3h-3zM6 24h3v3h-3zM12 24h12v3h-12zM30 24h6v3h-6zM39 24h3v3h-3zM6 27h3v3h-3zM12 27h3v3h-3zM18 27h3v3h-3zM24 27h3v3h-3zM30 27h3v3h-3zM39 27h3v3h-3zM6 30h3v3h-3zM12 30h3v3h-3zM18 30h3v3h-3zM24 30h3v3h-3zM30 30h3v3h-3zM39 30h3v3h-3zM6 33h3v3h-3zM12 33h3v3h-3zM18 33h3v3h-3zM24 33h3v3h-3zM30 33h6v3h-6zM39 33h3v3h-3zM6 36h3v3h-3zM39 36h3v3h-3zM6 39h36v3h-36z'

export default function Logo({ size = 24, className }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" className={className} shapeRendering="crispEdges" aria-label="MCSheet">
      <rect width="48" height="48" rx="11" fill="#4ade80" shapeRendering="geometricPrecision" />
      <path d={LOGO_PATH} fill="#0f1712" />
    </svg>
  )
}

// Logo alternativo: caja verde con "MC" (también en public/logo-mc.svg).
export function LogoMC({ size = 24, className }: { size?: number; className?: string }) {
  return (
    <span
      aria-label="MCSheet"
      className={className}
      style={{
        display: 'inline-grid', placeItems: 'center', height: size, padding: `0 ${size * 0.16}px`,
        borderRadius: size * 0.2, background: '#4ade80', color: '#0f1712',
        fontWeight: 900, fontSize: size * 0.62, letterSpacing: '-0.04em', lineHeight: 1,
      }}
    >
      MC
    </span>
  )
}

// Logo con texto: la hoja y al lado MCSHEET con "Minecraft técnico" debajo.
export function Brand({ size = 30, className }: { size?: number; className?: string }) {
  return (
    <span className={className} style={{ display: 'inline-flex', alignItems: 'center', gap: size * 0.3 }}>
      <Logo size={size} />
      <span style={{ display: 'flex', flexDirection: 'column', gap: size * 0.07, lineHeight: 0.9 }}>
        <span style={{ fontWeight: 900, fontSize: size * 0.53, letterSpacing: '-0.03em' }}>MCSHEET</span>
        <span style={{ fontWeight: 700, fontSize: size * 0.24, letterSpacing: '0.14em', color: 'var(--muted-foreground)' }}>MINECRAFT TÉCNICO</span>
      </span>
    </span>
  )
}
