import type { CSSProperties } from 'react'
import type { IconSpec } from '../lib/textures'

interface Props {
  spec: IconSpec
  size?: number
  glint?: boolean
  title?: string
}

// Dibuja una textura de Minecraft pixelada. Con glint añade el brillo morado de los objetos encantados.
export default function ItemIcon({ spec, size = 32, glint, title }: Props) {
  const { src, crop } = spec
  let inner: CSSProperties
  if (crop) {
    const scale = size / Math.max(crop.w, crop.h)
    inner = {
      width: crop.w * scale,
      height: crop.h * scale,
      backgroundImage: `url(${src})`,
      backgroundSize: `${crop.sheet * scale}px`,
      backgroundPosition: `${-crop.x * scale}px ${-crop.y * scale}px`,
    }
  } else {
    inner = { width: size, height: size, backgroundImage: `url(${src})`, backgroundSize: '100% 100%' }
  }
  return (
    <span className="mc-icon" style={{ width: size, height: size }} title={title}>
      <span
        className={glint ? 'mc-icon-img glint' : 'mc-icon-img'}
        style={{ ...inner, ['--mask' as string]: `url(${src})`, ...(crop ? { maskSize: inner.backgroundSize, maskPosition: inner.backgroundPosition } : {}) }}
      />
    </span>
  )
}
