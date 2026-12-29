/**
 * How many one attack struck (#322): the blows of one skill that land close together are one count, shown once they have all
 * landed. A field that goes on biting the same crowd is not counted out again and again: it speaks up only when it holds more.
 */

/** Blows this close together are one attack. */
const GAP = 0.14
/** …but it is said after this long at the latest. */
const MOST = 0.4
/** The same skill is quiet this long, unless it strikes more than it last did. */
const REST = 2.5
/** One struck needs no count. */
export const TALLY_FROM = 2

interface Count { ids: Set<number>; x: number; y: number; z: number; from: number; last: number }

export interface Tally { x: number; y: number; z: number; n: number }

export class HitTally {
  private open = new Map<string, Count>()
  private said = new Map<string, { n: number; at: number }>()

  hit(skill: string, tgt: number, x: number, h: number, z: number, now: number): void {
    let c = this.open.get(skill)
    if (!c) this.open.set(skill, (c = { ids: new Set(), x: 0, y: 0, z: 0, from: now, last: now }))
    if (c.ids.has(tgt)) return
    c.ids.add(tgt)
    c.last = now
    c.x += x
    c.z += z
    c.y = Math.max(c.y, h)
  }

  /** The biggest count that is complete now, over the middle of those struck. */
  due(now: number): Tally | null {
    let best: Tally | null = null
    for (const [skill, c] of this.open) {
      if (now - c.last < GAP && now - c.from < MOST) continue
      this.open.delete(skill)
      const n = c.ids.size
      if (n < TALLY_FROM) continue
      const was = this.said.get(skill)
      if (was && now - was.at < REST && n <= was.n) { was.at = now; continue }
      this.said.set(skill, { n, at: now })
      if (!best || n > best.n) best = { x: c.x / n, y: c.y + 1.1, z: c.z / n, n }
    }
    return best
  }
}
