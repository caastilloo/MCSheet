import type { CSSProperties } from "react"

export { cn } from "cn"

// Props para una rejilla con la última fila centrada (clase .cgrid de index.css).
export function cgrid(cols: { sm?: number; md?: number; lg?: number; xl?: number }, gap = '1rem', className = '') {
  const style: Record<string, string | number> = { '--gap': gap }
  for (const [k, v] of Object.entries(cols)) if (v) style[`--${k}`] = v
  return { className: `cgrid ${className}`.trim(), style: style as CSSProperties }
}
