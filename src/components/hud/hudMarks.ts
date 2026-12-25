/**
 * ─── The HUD's own indicators ────────────────────────────────────────────────
 *
 * In the language of the marks on the ground (`game/gfx/tellPen.ts`): flat colour on an ink line, no blur, no glow, no words.
 *
 *   • the ARC round the hero that says where a blow came from (`createHitMarks`);
 *   • the FRAME at the screen's edge that says how he is (`edgeFrame`): teeth for a blow or a life running out, icicles, dripping
 *     venom, tongues of flame. Shape as well as colour, the middle of the screen left clear.
 *
 * The arcs are written straight from the HUD ticker, never through Vue, and only by transform and opacity.
 */
const SVG = 'http://www.w3.org/2000/svg'
const INK = '#1b1626'

/** Seconds a hit's arc stands, then fades. */
const HOLD = 0.3
const FADE = 0.7
/** The arcs' radius in a box of ±100. */
const RM = 78
const at = (r: number, a: number): string => `${(r * Math.sin(a)).toFixed(2)} ${(-r * Math.cos(a)).toFixed(2)}`

/** The arc of a hit of `strength` 0.3..1, an arrow head on its outer edge that points at whoever dealt it. Drawn pointing up. */
export const hitArc = (strength: number): string => {
  const thick = 6 + 5 * strength
  const half = (((22 + 20 * strength) / 2) * Math.PI) / 180
  const tip = 7 + 7 * strength
  const ri = RM - thick / 2
  const ro = RM + thick / 2
  const k = Math.min(half * 0.5, 0.13)
  return `M${at(ri, -half)}A${ri} ${ri} 0 0 1 ${at(ri, half)}L${at(ro, half)}A${ro} ${ro} 0 0 0 ${at(ro, k)}`
    + `L${at(ro + tip, 0)}L${at(ro, -k)}A${ro} ${ro} 0 0 0 ${at(ro, -half)}Z`
}

/**
 * Where a source stands, seen from the hero: radians clockwise from the screen's top. The camera looks north from above, so east is
 * right and north is up, foreshortened by its pitch.
 */
export const hitBearing = (dx: number, dz: number, pitch: number): number => Math.atan2(dx, -dz * Math.sin(pitch))

export interface HitMarks {
  /** A blow from (x, z) on the ground, `strength` 0..1. Another one from the same place refreshes its arc. */
  hit(x: number, z: number, strength: number): void
  /** Every frame: the hero at (x, z). False: nothing is showing. */
  update(dt: number, x: number, z: number, pitch: number): boolean
}

export const createHitMarks = (host: HTMLElement, pool = 5): HitMarks => {
  const marks = Array.from({ length: pool }, () => {
    const svg = document.createElementNS(SVG, 'svg')
    svg.setAttribute('viewBox', '-100 -100 200 200')
    const path = document.createElementNS(SVG, 'path')
    svg.append(path)
    svg.style.opacity = '0'
    host.append(svg)
    return { svg, path, x: 0, z: 0, age: Infinity }
  })
  return {
    hit(x, z, strength) {
      const m = marks.find(q => q.age < HOLD + FADE && Math.hypot(q.x - x, q.z - z) < 1.2) ?? marks.reduce((a, b) => (b.age > a.age ? b : a))
      m.x = x
      m.z = z
      m.age = 0
      m.path.setAttribute('d', hitArc(Math.min(1, Math.max(0.3, strength))))
    },
    update(dt, x, z, pitch) {
      let any = false
      for (const m of marks) {
        if (m.age >= HOLD + FADE) continue
        m.age += dt
        const left = Math.min(1, Math.max(0, (HOLD + FADE - m.age) / FADE))
        m.svg.style.opacity = left.toFixed(3)
        if (left <= 0) continue
        any = true
        const pop = m.age < 0.12 ? 1 + 0.2 * (1 - m.age / 0.12) : 1
        m.svg.style.transform = `rotate(${hitBearing(m.x - x, m.z - z, pitch).toFixed(3)}rad) scale(${pop.toFixed(3)})`
      }
      return any
    }
  }
}

// ─── The frame at the screen's edge ──────────────────────────────────────────

export type EdgeKind = 'danger' | 'frost' | 'venom' | 'fire'

/** One tile of the frame's top edge, x 40…80, hanging from its band at y 9, and the piece that fills a corner. */
const EDGE: Record<EdgeKind, { hi: string; lo: string; tile: string; corner: string }> = {
  danger: { hi: '#ff2d3f', lo: '#a3122a', tile: 'M40 9L46 9L60 33L74 9L80 9', corner: 'L15 40L9 34L30 30L34 9L40 9' },
  frost: { hi: '#a9e4ff', lo: '#4a9fe0', tile: 'M40 9L44 9L50 36L57 9L62 9L68 24L74 9L80 9', corner: 'L9 34L18 24L28 28L24 18L34 9L40 9' },
  venom: { hi: '#4fc22e', lo: '#1f6b2c', tile: 'M40 9Q46 10 46 21Q46 32 52 32Q58 32 58 21Q58 10 64 10Q68 10 68 17Q68 23 72 23Q76 23 76 17Q76 10 80 9', corner: 'L9 34Q12 26 20 26Q30 28 28 18Q28 10 40 9' },
  fire: { hi: '#ff9a2a', lo: '#d8401a', tile: 'M40 9Q50 16 46 35Q59 27 61 10Q67 15 64 26Q75 20 80 9', corner: 'L9 36Q17 32 16 22Q24 30 32 27Q22 18 40 9' }
}

/** A nine-slice frame (`border-image`, slice 40 of 120) of this kind as a data URI: vector, so it is sharp at every size. */
export const edgeFrame = (kind: EdgeKind): string => {
  const e = EDGE[kind]
  const turn = [0, 90, 180, 270]
  const side = (d: string): string => turn.map(a => `<path d="${d}" transform="rotate(${a} 60 60)"/>`).join('')
  const shape = side(`${e.tile}V-6H40Z`) + side(`M-6 -6L-6 40L9 40${e.corner}V-6Z`)
  const band = side('M40 -6H80V4H40Z') + side('M-6 -6H40V4H4V40H-6Z')
  const svg = `<svg xmlns="${SVG}" width="120" height="120" viewBox="0 0 120 120">`
    + `<g fill="${INK}" stroke="${INK}" stroke-width="5" stroke-linejoin="round">${shape}</g><g fill="${e.hi}">${shape}</g><g fill="${e.lo}">${band}</g></svg>`
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`
}

/** Which frame the hero's statuses call for: the one that holds him first, then what eats at him. */
export const edgeOf = (ids: readonly string[]): EdgeKind | '' =>
  ids.includes('frozen') ? 'frost' : ids.includes('burn') ? 'fire' : ids.includes('poison') ? 'venom' : ''
