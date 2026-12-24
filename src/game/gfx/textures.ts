import {
  CanvasTexture, RepeatWrapping, ClampToEdgeWrapping, SRGBColorSpace, LinearMipmapLinearFilter, LinearFilter, type Texture
} from 'three'
import { mulberry32 } from '../sim/rng'
import { TEXTURE_FILES } from '../assets/overrides'

/**
 * Canvas-baked textures. The world is coloured by vertex colours (per zone
 * theme); the only maps are a GREYSCALE ground detail (painterly blotches and
 * speckle, so one texture serves every theme) and the soft sprites the effects
 * use. Baked once, at boot, from the loader (`boot.ts`), never lazily by the
 * render loop.
 *
 * `public/images/textures/ground.webp|png|jpg` replaces the ground detail (see
 * `game/assets/overrides.ts`); a file that fails to decode keeps the baked one.
 */

let groundTex: Texture | null = null
let glowTex: Texture | null = null
let ringTex: Texture | null = null
let softTex: Texture | null = null
let glyphTex: Texture | null = null
let fieldTex: Texture | null = null
let pillarTex: Texture | null = null
let beamTex: Texture | null = null

const make = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void): Texture => {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const g = c.getContext('2d', { willReadFrequently: true })!
  draw(g)
  const t = new CanvasTexture(c)
  t.wrapS = RepeatWrapping
  t.wrapT = RepeatWrapping
  t.colorSpace = SRGBColorSpace
  t.minFilter = LinearMipmapLinearFilter
  t.magFilter = LinearFilter
  t.anisotropy = 4
  return t
}

const overrideImages = new Map<string, HTMLImageElement>()

/** Load the drop-in detail maps. Awaited by the boot loader BEFORE anything
 *  bakes; a file that fails to decode keeps its procedural version. */
export const loadTextureOverrides = async (): Promise<void> => {
  await Promise.all([...TEXTURE_FILES].map(async ([name, url]) => {
    const img = new Image()
    img.src = url
    try {
      await img.decode()
      overrideImages.set(name, img)
    } catch (e) {
      console.warn(`[textures] drop-in "${name}" could not be decoded — keeping the procedural one`, e)
    }
  }))
}

/** A tiling greyscale ground detail: big soft blotches, small speckles, a few
 *  hand-drawn tufts. Mid-grey averages to ~0.9 so the vertex colour reads true. */
const drawGround = (g: CanvasRenderingContext2D): void => {
  const S = 256
  const img = overrideImages.get('ground')
  if (img) { g.drawImage(img, 0, 0, S, S); return }
  g.fillStyle = '#e6e6e6'
  g.fillRect(0, 0, S, S)
  const rng = mulberry32(4711)
  // Soft blotches, wrapped at the edges so the tile repeats without a seam.
  for (let n = 0; n < 26; n++) {
    const x = rng() * S
    const y = rng() * S
    const r = 18 + rng() * 34
    const light = rng() > 0.5
    for (const ox of [-S, 0, S]) {
      for (const oy of [-S, 0, S]) {
        const grad = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, r)
        grad.addColorStop(0, light ? 'rgba(255,255,255,0.5)' : 'rgba(170,170,170,0.42)')
        grad.addColorStop(1, light ? 'rgba(255,255,255,0)' : 'rgba(170,170,170,0)')
        g.fillStyle = grad
        g.fillRect(x + ox - r, y + oy - r, r * 2, r * 2)
      }
    }
  }
  // Tufts: three short strokes fanning up.
  g.lineCap = 'round'
  for (let n = 0; n < 34; n++) {
    const x = 8 + rng() * (S - 16)
    const y = 8 + rng() * (S - 16)
    g.strokeStyle = rng() > 0.5 ? 'rgba(255,255,255,0.75)' : 'rgba(150,150,150,0.6)'
    g.lineWidth = 2
    for (let k = -1; k <= 1; k++) {
      g.beginPath()
      g.moveTo(x, y)
      g.lineTo(x + k * 3.5, y - 5 - rng() * 3)
      g.stroke()
    }
  }
  // Speckle.
  for (let n = 0; n < 240; n++) {
    g.fillStyle = rng() > 0.5 ? 'rgba(255,255,255,0.6)' : 'rgba(140,140,140,0.45)'
    g.beginPath()
    g.arc(rng() * S, rng() * S, 0.6 + rng() * 1.4, 0, Math.PI * 2)
    g.fill()
  }
}

/** The ground's detail map. Laid flat with v along +z, which is DOWN the screen
 *  (the camera looks toward -z): unflipped, the image's top row is the far side,
 *  so its tufts stand up instead of hanging (owner, 2026-10-04). */
export const groundDetail = (): Texture => {
  if (!groundTex) {
    groundTex = make(256, 256, drawGround)
    groundTex.flipY = false
  }
  return groundTex
}

/**
 * A shaft of light seen from the side: narrow at the top, fanning out to the floor, soft at every edge and at both ends, a few
 * rays in it. White, additive; laid on an upright plane that faces the camera (the game's view never turns): a herb's beckon
 * (`herbBeckon.ts`), the daylight through the Undercroft's hole (`undercroftProps.ts`). A cylinder with the column's texture
 * showed its own outline as a hard cone.
 */
export const beamTexture = (): Texture => {
  if (beamTex) return beamTex
  const W = 128
  const H = 256
  const ss = (a: number, b: number, x: number): number => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
  beamTex = make(W, H, (g) => {
    const img = g.createImageData(W, H)
    const d = img.data
    for (let y = 0; y < H; y++) {
      // 0 the top .. 1 the floor.
      const v = y / (H - 1)
      const half = 0.17 + 0.31 * v
      const ends = ss(0, 0.24, v) * (1 - ss(0.8, 1, v))
      for (let x = 0; x < W; x++) {
        // -1 .. 1 across the beam at this height: the rays fan out with it.
        const u = ((x + 0.5) / W - 0.5) / half
        const edge = 1 - ss(0.25, 1, Math.abs(u))
        const rays = 0.72 + 0.28 * Math.sin(u * 9.5 + 1.3) * Math.sin(u * 4.1 - 0.6)
        const k = (y * W + x) * 4
        d[k] = d[k + 1] = d[k + 2] = 255
        d[k + 3] = Math.round(255 * Math.max(0, ends * edge * rays))
      }
    }
    g.putImageData(img, 0, 0)
  })
  beamTex.wrapS = beamTex.wrapT = ClampToEdgeWrapping
  return beamTex
}

/** Soft radial glow (particles, pickups, flashes). White, additive. */
export const glowTexture = (): Texture => {
  if (glowTex) return glowTex
  glowTex = make(64, 64, (g) => {
    const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32)
    grad.addColorStop(0, 'rgba(255,255,255,1)')
    grad.addColorStop(0.25, 'rgba(255,255,255,0.85)')
    grad.addColorStop(0.6, 'rgba(255,255,255,0.25)')
    grad.addColorStop(1, 'rgba(255,255,255,0)')
    g.fillStyle = grad
    g.fillRect(0, 0, 64, 64)
  })
  glowTex.wrapS = glowTex.wrapT = ClampToEdgeWrapping
  return glowTex
}

/** A soft dark disc: blob shadows. */
export const softDisc = (): Texture => {
  if (softTex) return softTex
  softTex = make(64, 64, (g) => {
    const grad = g.createRadialGradient(32, 32, 4, 32, 32, 32)
    grad.addColorStop(0, 'rgba(255,255,255,1)')
    grad.addColorStop(0.55, 'rgba(255,255,255,0.75)')
    grad.addColorStop(1, 'rgba(255,255,255,0)')
    g.fillStyle = grad
    g.fillRect(0, 0, 64, 64)
  })
  softTex.wrapS = softTex.wrapT = ClampToEdgeWrapping
  return softTex
}

/** Thin ring (shockwaves, target rings). White, additive. */
export const ringTexture = (): Texture => {
  if (ringTex) return ringTex
  ringTex = make(128, 128, (g) => {
    g.clearRect(0, 0, 128, 128)
    g.beginPath()
    g.arc(64, 64, 54, 0, Math.PI * 2)
    g.lineWidth = 10
    g.strokeStyle = 'rgba(255,255,255,1)'
    g.shadowColor = 'rgba(255,255,255,0.9)'
    g.shadowBlur = 8
    g.stroke()
  })
  ringTex.wrapS = ringTex.wrapT = ClampToEdgeWrapping
  return ringTex
}

/** A standing field on the ground: a faint fill and a bright rim, soft at the very edge. */
export const fieldTexture = (): Texture => {
  if (fieldTex) return fieldTex
  fieldTex = make(128, 128, (g) => {
    const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64)
    grad.addColorStop(0, 'rgba(255,255,255,0.22)')
    grad.addColorStop(0.62, 'rgba(255,255,255,0.3)')
    grad.addColorStop(0.84, 'rgba(255,255,255,0.75)')
    grad.addColorStop(0.92, 'rgba(255,255,255,1)')
    grad.addColorStop(1, 'rgba(255,255,255,0)')
    g.fillStyle = grad
    g.fillRect(0, 0, 128, 128)
  })
  fieldTex.wrapS = fieldTex.wrapT = ClampToEdgeWrapping
  return fieldTex
}

/** A column of light round a cylinder: strongest at its foot, gone at its top, with brighter streaks up it. */
export const pillarTexture = (): Texture => {
  if (pillarTex) return pillarTex
  pillarTex = make(64, 128, (g) => {
    // Canvas top is the column's top (the texture is flipped onto the cylinder).
    const grad = g.createLinearGradient(0, 0, 0, 128)
    grad.addColorStop(0, 'rgba(255,255,255,0)')
    grad.addColorStop(0.55, 'rgba(255,255,255,0.35)')
    grad.addColorStop(1, 'rgba(255,255,255,1)')
    g.fillStyle = grad
    g.fillRect(0, 0, 64, 128)
    g.globalCompositeOperation = 'lighter'
    for (let i = 0; i < 7; i++) {
      const x = 4 + i * 9 + (i % 2) * 3
      const s = g.createLinearGradient(0, 0, 0, 128)
      s.addColorStop(0, 'rgba(255,255,255,0)')
      s.addColorStop(1, 'rgba(255,255,255,0.35)')
      g.fillStyle = s
      g.fillRect(x, 0, 2 + (i % 3), 128)
    }
  })
  pillarTex.wrapS = RepeatWrapping
  pillarTex.wrapT = ClampToEdgeWrapping
  return pillarTex
}

/**
 * The health bars' badge glyphs: the ten digits and a skull, white on nothing,
 * in a 4 × 4 grid (cells 0–9 the digits, 10 the skull). The bar shader reads
 * the alpha only.
 */
const BAR_FONT = '900 58px "Battlecross", "Segoe UI", system-ui, sans-serif'
export const barGlyphs = (): Texture => {
  if (glyphTex) return glyphTex
  const C = 64
  const draw = (g: CanvasRenderingContext2D): void => {
    g.clearRect(0, 0, C * 4, C * 4)
    g.fillStyle = '#ffffff'
    g.textAlign = 'center'
    g.textBaseline = 'alphabetic'
    g.font = BAR_FONT
    for (let n = 0; n < 10; n++) g.fillText(String(n), (n % 4) * C + C / 2, Math.floor(n / 4) * C + C / 2 + 20)
    // The skull: a dome, a jaw, two sockets, a nose, a row of teeth.
    const x = 2 * C + C / 2
    const y = 2 * C + C / 2
    g.beginPath()
    g.arc(x, y - 5, 21, 0, Math.PI * 2)
    g.fill()
    g.fillRect(x - 13, y + 8, 26, 15)
    g.globalCompositeOperation = 'destination-out'
    for (const s of [-1, 1]) {
      g.beginPath()
      g.ellipse(x + s * 9, y - 5, 6.5, 7.5, 0, 0, Math.PI * 2)
      g.fill()
    }
    g.beginPath()
    g.moveTo(x, y + 3)
    g.lineTo(x - 3.5, y + 10)
    g.lineTo(x + 3.5, y + 10)
    g.fill()
    for (const k of [-6, 0, 6]) g.fillRect(x + k - 1, y + 14, 2, 9)
    g.globalCompositeOperation = 'source-over'
  }
  const tex = glyphTex = make(C * 4, C * 4, draw)
  // Baked before the game's font arrived: drawn again once it is there.
  if (typeof document !== 'undefined' && document.fonts?.check && !document.fonts.check(BAR_FONT, '0123456789')) {
    document.fonts.load(BAR_FONT, '0123456789').then(() => {
      const g = (tex.image as HTMLCanvasElement).getContext?.('2d')
      if (g) { draw(g); tex.needsUpdate = true }
    }).catch(() => { /* the system face stays */ })
  }
  glyphTex.wrapS = glyphTex.wrapT = ClampToEdgeWrapping
  return glyphTex
}

/** Bake every shared texture now (called from the boot loader). */
export const bakeTextures = (): void => {
  groundDetail()
  glowTexture()
  softDisc()
  ringTexture()
  fieldTexture()
  pillarTexture()
  barGlyphs()
}
