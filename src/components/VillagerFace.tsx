import { texUrl } from '../lib/textures'

// Dibuja la cara de un aldeano a partir de sus texturas: piel, ropa del bioma y ropa de la profesión
// (cara, sombrero y nariz), cada capa recortada de la textura de 64x64.
interface Props {
  profession: string
  biome?: string
  size?: number // alto en px
}

const LAYERS: [x: number, y: number, w: number, h: number, dx: number, dy: number][] = [
  [8, 8, 8, 10, 0, 0], // cara
  [40, 8, 8, 10, 0, 0], // sombrero
  [26, 2, 2, 4, 3, 7], // nariz
]

export default function VillagerFace({ profession, biome = 'plains', size = 44 }: Props) {
  const s = size / 11
  const textures = [
    'entity/villager/villager.png',
    `entity/villager/type/${biome}.png`,
    `entity/villager/profession/${profession}.png`,
  ]
  return (
    <span className="villager-face" style={{ width: 8 * s, height: 11 * s }}>
      {textures.flatMap((t) =>
        LAYERS.map(([x, y, w, h, dx, dy]) => (
          <span
            key={t + x}
            style={{
              left: dx * s, top: dy * s, width: w * s, height: h * s,
              backgroundImage: `url(${texUrl(t)})`,
              backgroundSize: `${64 * s}px`,
              backgroundPosition: `${-x * s}px ${-y * s}px`,
            }}
          />
        )),
      )}
    </span>
  )
}
