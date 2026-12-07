// Motor del mapa de semilla: dibuja en un canvas los biomas (por trozos que genera Rust con cubiomes),
// las estructuras, fortalezas, spawn y slime chunks, con arrastrar para moverse y rueda para hacer zoom.
import { invoke } from '@tauri-apps/api/core'
import { SPAWN, STRONGHOLD, STRUCTURES, type StructureDef } from '@/data/structures'
import { texUrl } from '@/lib/textures'

export interface World {
  seed: string
  version: string
  dim: number
  largeBiomes: boolean
}

export interface Marker {
  x: number
  z: number
  name: string
  icon: string
  color: string
}

export interface HoverInfo {
  x: number
  z: number
  biome: string | null // id interno del bioma (p. ej. plains)
  color: string | null // color del bioma en el mapa
  marker: Marker | null
}

const TILE = 128 // celdas por lado de cada trozo
const SCALES = [4, 16, 64, 256]
const STRUCT_CELL = 2048 // bloques por lado de cada zona de búsqueda de estructuras
const SLIME_REGION = 32 // chunks por lado de cada zona de slime chunks
const MIN_BPP = 1 / 8
const MAX_BPP = 256
const MAX_TILES = 900

interface Tile {
  canvas: HTMLCanvasElement
  ids: Uint8Array
}

const worldKey = (w: World) => `${w.seed}|${w.version}|${w.dim}|${w.largeBiomes ? 1 : 0}`

export class MapView {
  private ctx: CanvasRenderingContext2D
  private W = 0
  private H = 0
  cx = 0
  cz = 0
  bpp = 2

  private world: World | null = null
  private key = ''
  private seedKey = ''
  biomeIds: (string | null)[] = []
  private palette = new Uint8Array(768)
  private tiles = new Map<string, Tile>()
  private tileQueue: string[] = []
  private tilePending = new Set<string>()
  private structs = new Map<string, Marker[]>()
  private structPending = new Set<string>()
  private strongholds: Marker[] = []
  private spawn: Marker | null = null
  private slime = new Map<string, Uint8Array>()
  private slimePending = new Set<string>()
  private icons = new Map<string, HTMLImageElement>()
  private frame = 0
  private active = 0

  enabled = new Set<number>()
  showSlime = false
  showGrid = true
  mouse: { x: number; y: number } | null = null
  onHover: (h: HoverInfo | null) => void = () => {}
  onLoading: (n: number) => void = () => {}
  private viewListeners = new Set<(bpp: number) => void>()
  private anim = 0

  private canvas: HTMLCanvasElement

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas
    this.ctx = canvas.getContext('2d')!
  }

  // ---------- Configuración ----------

  async setWorld(w: World) {
    const k = worldKey(w)
    if (k === this.key) return
    const versionChanged = !this.world || this.world.version !== w.version
    const seedChanged = !this.world || this.world.seed !== w.seed || this.world.version !== w.version || this.world.largeBiomes !== w.largeBiomes
    this.world = w
    this.key = k
    this.tiles.clear()
    this.tileQueue = []
    this.structs.clear()
    if (seedChanged) {
      this.slime.clear()
      this.strongholds = []
      this.spawn = null
    }
    if (versionChanged) {
      const info = await invoke<{ colors: number[]; names: (string | null)[] }>('map_biome_info', { version: w.version })
      this.palette = new Uint8Array(info.colors)
      this.biomeIds = info.names
      if (this.key !== k) return // el mundo cambió (o el mapa se cerró) mientras cargaba
    }
    this.invalidate()
    if (seedChanged) {
      this.seedKey = `${w.seed}|${w.version}|${w.largeBiomes}`
      this.loadSpecials(w, this.seedKey).catch((e) => console.error('map_specials', e))
    }
  }

  private async loadSpecials(w: World, sk: string) {
    const base = { ...w, dim: 0 }
    const [spawn, sh] = await Promise.all([
      invoke<[number, number]>('map_spawn', { world: base }),
      invoke<[number, number][]>('map_strongholds', { world: base, max: 128 }),
    ])
    if (sk !== this.seedKey) return
    this.spawn = { x: spawn[0], z: spawn[1], ...SPAWN }
    this.strongholds = sh.map(([x, z]) => ({ x, z, ...STRONGHOLD }))
    this.invalidate()
  }

  resize(w: number, h: number) {
    const dpr = window.devicePixelRatio || 1
    this.W = w
    this.H = h
    this.canvas.width = Math.round(w * dpr)
    this.canvas.height = Math.round(h * dpr)
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    this.invalidate()
  }

  goto(x: number, z: number, bpp?: number) {
    this.stop()
    this.cx = x
    this.cz = z
    if (bpp) this.bpp = bpp
    this.invalidate()
  }

  // Viaje animado hasta un punto (y un zoom). El zoom se interpola en escala logarítmica para que sea suave.
  flyTo(x: number, z: number, bpp = this.bpp, ms = 650) {
    this.stop()
    const from = { x: this.cx, z: this.cz, l: Math.log(this.bpp) }
    const to = { x, z, l: Math.log(Math.min(MAX_BPP, Math.max(MIN_BPP, bpp))) }
    // El tiempo cuenta desde el primer fotograma: la marca de tiempo de requestAnimationFrame
    // puede ir por detrás de performance.now() y el viaje saltaba hacia atrás.
    let t0 = -1
    const step = (now: number) => {
      if (t0 < 0) t0 = now
      const k = Math.min(1, (now - t0) / ms)
      const e = 1 - Math.pow(1 - k, 3)
      this.cx = from.x + (to.x - from.x) * e
      this.cz = from.z + (to.z - from.z) * e
      this.bpp = Math.exp(from.l + (to.l - from.l) * e)
      this.invalidate()
      this.anim = k < 1 ? requestAnimationFrame(step) : 0
    }
    this.anim = requestAnimationFrame(step)
  }

  // Zoom animado alrededor del centro (botones + y -).
  zoomBy(factor: number) {
    this.flyTo(this.cx, this.cz, this.bpp * factor, 250)
  }

  private stop() {
    if (this.anim) cancelAnimationFrame(this.anim)
    this.anim = 0
  }

  // Avisa de cada cambio de zoom (lo usa la barra de escala).
  listenView(fn: (bpp: number) => void) {
    this.viewListeners.add(fn)
    return () => { this.viewListeners.delete(fn) }
  }

  getSpawn() {
    return this.spawn
  }

  nearestStronghold(): Marker | null {
    let best: Marker | null = null
    for (const m of this.strongholds) {
      if (!best || Math.hypot(m.x - this.cx, m.z - this.cz) < Math.hypot(best.x - this.cx, best.z - this.cz)) best = m
    }
    return best
  }

  zoomAt(factor: number, sx: number, sy: number) {
    this.stop()
    const before = this.toBlock(sx, sy)
    this.bpp = Math.min(MAX_BPP, Math.max(MIN_BPP, this.bpp * factor))
    const after = this.toBlock(sx, sy)
    this.cx += before.x - after.x
    this.cz += before.z - after.z
    this.invalidate()
  }

  pan(dx: number, dy: number) {
    this.stop()
    this.cx -= dx * this.bpp
    this.cz -= dy * this.bpp
    this.invalidate()
  }

  toBlock(sx: number, sy: number) {
    return { x: this.cx + (sx - this.W / 2) * this.bpp, z: this.cz + (sy - this.H / 2) * this.bpp }
  }

  private toScreen(x: number, z: number) {
    return { x: (x - this.cx) / this.bpp + this.W / 2, y: (z - this.cz) / this.bpp + this.H / 2 }
  }

  invalidate() {
    if (this.frame) return
    this.frame = requestAnimationFrame(() => {
      this.frame = 0
      this.draw()
    })
  }

  // ---------- Carga de datos ----------

  private genScale() {
    return SCALES.find((s) => s >= this.bpp) ?? 256
  }

  private tileKey(s: number, tx: number, tz: number) {
    return `${this.key}|${s}|${tx}|${tz}`
  }

  private pump() {
    while (this.active < 6 && this.tileQueue.length) {
      const k = this.tileQueue.shift()!
      if (this.tiles.has(k) || this.tilePending.has(k) || !k.startsWith(this.key + '|')) continue
      const [s, tx, tz] = k.split('|').slice(-3).map(Number)
      const world = this.world!
      this.tilePending.add(k)
      this.active++
      invoke<ArrayBuffer>('map_tile', { world, scale: s, x: tx * TILE, z: tz * TILE, size: TILE })
        .then((buf) => {
          if (!k.startsWith(this.key + '|')) return
          this.tiles.set(k, this.makeTile(new Uint8Array(buf)))
          if (this.tiles.size > MAX_TILES) this.tiles.delete(this.tiles.keys().next().value!)
        })
        .catch((e) => console.error('map_tile', e))
        .finally(() => {
          this.tilePending.delete(k)
          this.active--
          this.onLoading(this.tilePending.size + this.tileQueue.length)
          this.invalidate()
          this.pump()
        })
    }
    this.onLoading(this.tilePending.size + this.tileQueue.length)
  }

  private makeTile(ids: Uint8Array): Tile {
    const canvas = document.createElement('canvas')
    canvas.width = TILE
    canvas.height = TILE
    const c = canvas.getContext('2d')!
    const img = c.createImageData(TILE, TILE)
    for (let i = 0; i < ids.length; i++) {
      const id = ids[i]
      img.data[i * 4] = this.palette[id * 3]
      img.data[i * 4 + 1] = this.palette[id * 3 + 1]
      img.data[i * 4 + 2] = this.palette[id * 3 + 2]
      img.data[i * 4 + 3] = id === 255 ? 0 : 255
    }
    c.putImageData(img, 0, 0)
    return { canvas, ids }
  }

  private visibleStructDefs(): StructureDef[] {
    if (!this.world) return []
    return STRUCTURES.filter((d) => d.dim === this.world!.dim && this.enabled.has(d.t) && this.bpp <= d.maxBpp)
  }

  private requestStructs(x0: number, z0: number, x1: number, z1: number) {
    const defs = this.visibleStructDefs()
    if (!defs.length) return
    const c0x = Math.floor(x0 / STRUCT_CELL), c1x = Math.floor(x1 / STRUCT_CELL)
    const c0z = Math.floor(z0 / STRUCT_CELL), c1z = Math.floor(z1 / STRUCT_CELL)
    for (let cz = c0z; cz <= c1z; cz++) {
      for (let cx = c0x; cx <= c1x; cx++) {
        const missing = defs.filter((d) => {
          const k = `${this.key}|${d.t}|${cx}|${cz}`
          return !this.structs.has(k) && !this.structPending.has(k)
        })
        if (!missing.length) continue
        const keys = missing.map((d) => `${this.key}|${d.t}|${cx}|${cz}`)
        keys.forEach((k) => this.structPending.add(k))
        const world = this.world!
        const myKey = this.key
        invoke<{ t: number; x: number; z: number }[]>('map_structures', {
          world, types: missing.map((d) => d.t),
          x0: cx * STRUCT_CELL, z0: cz * STRUCT_CELL, x1: (cx + 1) * STRUCT_CELL, z1: (cz + 1) * STRUCT_CELL,
        })
          .then((found) => {
            if (myKey !== this.key) return
            for (const d of missing) {
              this.structs.set(`${myKey}|${d.t}|${cx}|${cz}`, found.filter((f) => f.t === d.t)
                .map((f) => ({ x: f.x, z: f.z, name: d.name, icon: d.icon, color: d.color })))
            }
          })
          .catch((e) => console.error('map_structures', e))
          .finally(() => {
            keys.forEach((k) => this.structPending.delete(k))
            this.invalidate()
          })
      }
    }
  }

  private requestSlime(cx0: number, cz0: number, cx1: number, cz1: number) {
    const seed = this.world!.seed
    for (let rz = Math.floor(cz0 / SLIME_REGION); rz <= Math.floor(cz1 / SLIME_REGION); rz++) {
      for (let rx = Math.floor(cx0 / SLIME_REGION); rx <= Math.floor(cx1 / SLIME_REGION); rx++) {
        const k = `${seed}|${rx}|${rz}`
        if (this.slime.has(k) || this.slimePending.has(k)) continue
        this.slimePending.add(k)
        invoke<ArrayBuffer>('map_slime', { seed, cx: rx * SLIME_REGION, cz: rz * SLIME_REGION, w: SLIME_REGION, h: SLIME_REGION })
          .then((buf) => this.slime.set(k, new Uint8Array(buf)))
          .finally(() => {
            this.slimePending.delete(k)
            this.invalidate()
          })
      }
    }
  }

  private icon(path: string) {
    let img = this.icons.get(path)
    if (!img) {
      img = new Image()
      img.src = texUrl(path)
      img.onload = () => this.invalidate()
      this.icons.set(path, img)
    }
    return img
  }

  // ---------- Dibujo ----------

  private visibleMarkers(): Marker[] {
    const out: Marker[] = []
    const { x: x0, z: z0 } = this.toBlock(-20, -20)
    const { x: x1, z: z1 } = this.toBlock(this.W + 20, this.H + 20)
    const inView = (m: Marker) => m.x >= x0 && m.x <= x1 && m.z >= z0 && m.z <= z1
    for (const [k, list] of this.structs) {
      if (!k.startsWith(this.key + '|')) continue
      const t = Number(k.split('|')[4])
      const d = STRUCTURES.find((s) => s.t === t && s.dim === this.world!.dim)
      if (!d || !this.enabled.has(t) || this.bpp > d.maxBpp) continue
      for (const m of list) if (inView(m)) out.push(m)
    }
    if (this.world?.dim === 0) {
      if (this.enabled.has(-1)) for (const m of this.strongholds) if (inView(m)) out.push(m)
      if (this.enabled.has(-2) && this.spawn && inView(this.spawn)) out.push(this.spawn)
    }
    return out
  }

  private draw() {
    const ctx = this.ctx
    ctx.fillStyle = '#0d0f14'
    ctx.fillRect(0, 0, this.W, this.H)
    for (const l of this.viewListeners) l(this.bpp)
    if (!this.world) return
    ctx.imageSmoothingEnabled = false

    // Biomas
    const s = this.genScale()
    const span = TILE * s // bloques por trozo
    const { x: bx0, z: bz0 } = this.toBlock(0, 0)
    const { x: bx1, z: bz1 } = this.toBlock(this.W, this.H)
    const tx0 = Math.floor(bx0 / span), tx1 = Math.floor(bx1 / span)
    const tz0 = Math.floor(bz0 / span), tz1 = Math.floor(bz1 / span)
    const needed: { k: string; d: number }[] = []
    for (let tz = tz0; tz <= tz1; tz++) {
      for (let tx = tx0; tx <= tx1; tx++) {
        const k = this.tileKey(s, tx, tz)
        const p = this.toScreen(tx * span, tz * span)
        const size = span / this.bpp
        const tile = this.tiles.get(k)
        if (tile) {
          ctx.drawImage(tile.canvas, p.x, p.y, size + 0.5, size + 0.5)
        } else {
          this.drawFallback(s, tx, tz, p.x, p.y, size)
          const c = this.toScreen((tx + 0.5) * span, (tz + 0.5) * span)
          needed.push({ k, d: Math.hypot(c.x - this.W / 2, c.y - this.H / 2) })
        }
      }
    }
    needed.sort((a, b) => a.d - b.d)
    this.tileQueue = needed.map((n) => n.k)
    this.pump()

    // Slime chunks
    if (this.showSlime && this.bpp <= 4 && this.world.dim === 0) {
      const c0x = Math.floor(bx0 / 16), c1x = Math.floor(bx1 / 16)
      const c0z = Math.floor(bz0 / 16), c1z = Math.floor(bz1 / 16)
      this.requestSlime(c0x, c0z, c1x, c1z)
      ctx.fillStyle = 'rgba(110, 230, 90, 0.45)'
      for (let cz = c0z; cz <= c1z; cz++) {
        for (let cx = c0x; cx <= c1x; cx++) {
          const rx = Math.floor(cx / SLIME_REGION), rz = Math.floor(cz / SLIME_REGION)
          const data = this.slime.get(`${this.world.seed}|${rx}|${rz}`)
          if (!data || !data[(cz - rz * SLIME_REGION) * SLIME_REGION + (cx - rx * SLIME_REGION)]) continue
          const p = this.toScreen(cx * 16, cz * 16)
          ctx.fillRect(p.x, p.y, 16 / this.bpp, 16 / this.bpp)
        }
      }
    }

    // Cuadrícula de chunks
    if (this.showGrid && this.bpp <= 1) {
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.18)'
      ctx.lineWidth = 1
      ctx.beginPath()
      for (let x = Math.floor(bx0 / 16) * 16; x <= bx1; x += 16) {
        const p = this.toScreen(x, 0)
        ctx.moveTo(Math.round(p.x) + 0.5, 0)
        ctx.lineTo(Math.round(p.x) + 0.5, this.H)
      }
      for (let z = Math.floor(bz0 / 16) * 16; z <= bz1; z += 16) {
        const p = this.toScreen(0, z)
        ctx.moveTo(0, Math.round(p.y) + 0.5)
        ctx.lineTo(this.W, Math.round(p.y) + 0.5)
      }
      ctx.stroke()
    }

    // Estructuras
    this.requestStructs(bx0, bz0, bx1, bz1)
    const hovered = this.hoverMarker()
    for (const m of this.visibleMarkers()) this.drawMarker(m, m === hovered)

    // Cursor
    if (this.mouse) {
      const b = this.toBlock(this.mouse.x, this.mouse.y)
      const id = this.biomeAt(b.x, b.z)
      const color = id === null ? null : `rgb(${this.palette[id * 3]}, ${this.palette[id * 3 + 1]}, ${this.palette[id * 3 + 2]})`
      this.onHover({ x: Math.floor(b.x), z: Math.floor(b.z), biome: id === null ? null : this.biomeIds[id] ?? null, color, marker: hovered })
    }
  }

  private drawFallback(s: number, tx: number, tz: number, px: number, py: number, size: number) {
    // Mientras llega el trozo, dibuja uno de menos detalle si ya está cargado.
    for (const fs of SCALES.filter((x) => x > s)) {
      const fspan = TILE * fs
      const ftx = Math.floor((tx * TILE * s) / fspan), ftz = Math.floor((tz * TILE * s) / fspan)
      const tile = this.tiles.get(this.tileKey(fs, ftx, ftz))
      if (!tile) continue
      const ox = (tx * TILE * s - ftx * fspan) / fs
      const oz = (tz * TILE * s - ftz * fspan) / fs
      const sz = (TILE * s) / fs
      this.ctx.drawImage(tile.canvas, ox, oz, sz, sz, px, py, size + 0.5, size + 0.5)
      return
    }
  }

  private drawMarker(m: Marker, hover: boolean) {
    const ctx = this.ctx
    const p = this.toScreen(m.x, m.z)
    const r = hover ? 15 : 12
    ctx.beginPath()
    ctx.arc(p.x, p.y, r, 0, Math.PI * 2)
    ctx.fillStyle = 'rgba(13, 15, 20, 0.85)'
    ctx.fill()
    ctx.lineWidth = 2
    ctx.strokeStyle = m.color
    ctx.stroke()
    const img = this.icon(m.icon)
    if (img.complete && img.naturalWidth) {
      const size = hover ? 20 : 16
      ctx.drawImage(img, p.x - size / 2, p.y - size / 2, size, size)
    }
  }

  private hoverMarker(): Marker | null {
    if (!this.mouse) return null
    let best: Marker | null = null
    let bestD = 16
    for (const m of this.visibleMarkers()) {
      const p = this.toScreen(m.x, m.z)
      const d = Math.hypot(p.x - this.mouse.x, p.y - this.mouse.y)
      if (d < bestD) {
        bestD = d
        best = m
      }
    }
    return best
  }

  private biomeAt(x: number, z: number): number | null {
    for (const s of SCALES) {
      const span = TILE * s
      const tx = Math.floor(x / span), tz = Math.floor(z / span)
      const tile = this.tiles.get(this.tileKey(s, tx, tz))
      if (!tile) continue
      const ix = Math.floor((x - tx * span) / s), iz = Math.floor((z - tz * span) / s)
      const id = tile.ids[iz * TILE + ix]
      return id === 255 ? null : id
    }
    return null
  }

  hoveredMarker() {
    return this.hoverMarker()
  }

  destroy() {
    this.stop()
    if (this.frame) cancelAnimationFrame(this.frame)
    this.world = null
    this.key = ''
  }
}
