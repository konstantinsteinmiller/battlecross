import { LINK_STEP } from './linkGeo'
import type { Props } from './fxProps'

/**
 * A chain in a fight (#322): real links, each hanging in the next. It is laid anew every frame, so it can be thrown out, snap taut and shiver,
 * go with the one it holds, and be reeled in again: the links keep their size and their hold on each other, there are only more or fewer of them.
 */
export interface TetherSpec {
  /** Whoever throws it, and whom it catches (a body: it goes with him). */
  from: { x: number; z: number }
  to: { x: number; z: number }
  color: string
  light: string
  dur: number
  /** Seconds till it has reached him. */
  out?: number
  /** How thick the links are (1: a link is 0.6 m long). */
  size?: number
  y?: number
  glow?: number
  /** It ends in a grapple, and is hauled in: its far end comes to the hand, or the hand goes to it. */
  hook?: 'in' | 'over'
}
interface Tether extends TetherSpec { t: number }

/** Links in the air at once, on a strong device and on a weak one. */
export const MOST_LINKS = { strong: 170, weak: 72 } as const
const soft = (k: number): number => k * k * (3 - 2 * k)

export class Tethers {
  private live: Tether[] = []
  constructor(private props: Props, private most: number) {}

  add(s: TetherSpec): void { this.live.push({ ...s, t: 0 }) }
  clear(): void { this.live.length = 0 }

  update(dt: number): void {
    let n = 0
    for (const p of this.live) { p.t += dt; if (p.t < p.dur) this.live[n++] = p }
    this.live.length = n
    if (!n) return
    // Many chains at once: longer links rather than a chain that ends in the air.
    let links = 0
    for (const p of this.live) links += Math.hypot(p.to.x - p.from.x, p.to.z - p.from.z) / (LINK_STEP * (p.size ?? 0.8)) * 1.06 + 1
    const thick = Math.max(1, links / this.most)
    for (const p of this.live) this.lay(p, thick)
  }

  private lay(p: Tether, thick: number): void {
    const size = (p.size ?? 0.8) * thick
    const step = LINK_STEP * size
    const dx = p.to.x - p.from.x
    const dz = p.to.z - p.from.z
    const len = Math.max(0.01, Math.hypot(dx, dz))
    const ux = dx / len
    const uz = dz / len
    const out = p.out ?? 0.12
    const flown = Math.min(1, p.t / out)
    const left = p.dur - p.t
    // Out with a crack; a grapple comes back in over the second half.
    let tip = len * (1 - (1 - flown) * (1 - flown))
    const haul = p.hook ? soft(Math.max(0, (p.t - out) / (p.dur - out))) : 0
    const hand = p.hook === 'over' ? len * haul : 0
    if (p.hook === 'in') tip *= 1 - haul
    const rest = p.t - out
    // (A short end of chain has no room to snake.)
    const wild = (rest < 0 ? 0.3 * (1 - flown) + 0.05 : 0.07 * Math.exp(-rest * 7) * Math.cos(rest * 62)) * Math.min(1, tip / 2.5)
    const y = p.y ?? 0.85
    /** Where the chain runs, `d` metres from the hand: aside, up. */
    const at = (d: number): readonly [number, number] => {
      const f = Math.min(1, Math.max(0, d / Math.max(0.5, tip)))
      const a = Math.sin(f * Math.PI * (rest < 0 ? 2 : 1)) * wild
      return [a, y - Math.sin(f * Math.PI) * 0.16 * Math.min(1, len / 4) + a * 0.5]
    }
    // From joint to joint, back from the far end: each link spans two of them, so it can bend but never come apart.
    let d = tip
    let [a, h] = at(d)
    for (let i = 0; d > hand + step * 0.1; i++) {
      const [a1, h1] = at(d - step)
      const da = (a - a1) / step
      const dh = (h - h1) / step
      const next = d - step / Math.sqrt(1 + da * da + dh * dh)
      const [a2, h2] = at(next)
      const mid = (d + next) / 2
      const ma = (a + a2) / 2
      const run = d - next
      // At the end a chain of light goes link by link, from the hand outward.
      const go = p.hook ? 1 : Math.min(1, Math.max(0, (left - 0.16 * (mid / len)) / 0.09))
      if (go > 0.02) {
        this.props.stamp({
          kind: 'link', x: p.from.x + ux * mid + uz * ma, y: (h + h2) / 2, z: p.from.z + uz * mid - ux * ma, size: size * go, color: p.color, light: p.light,
          yaw: Math.atan2(ux * run + uz * (a - a2), uz * run - ux * (a - a2)), pitch: -Math.atan2(h - h2, Math.hypot(run, a - a2)),
          // Every second link a quarter turned, and the whole chain an eighth: from above both kinds show their eye.
          roll: Math.PI * (0.25 + (i % 2) * 0.5), glow: p.glow ?? 0.5
        })
      }
      d = next; a = a2; h = h2
    }
    if (p.hook) this.props.stamp({ kind: 'hook', x: p.from.x + ux * (tip + 0.3), y: at(tip)[1], z: p.from.z + uz * (tip + 0.3), size: 0.95, color: p.color, light: p.light, yaw: Math.atan2(ux, uz), roll: p.t * 6, glow: 0.2 })
  }
}
