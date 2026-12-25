import type { Matrix4 } from 'three'
import type { SculptGeo } from '../sculpt/partGeo'
import { ROLES } from '../sculpt/roles'

/**
 * ─── What a cape lies on: the figure's own body (#302) ───────────────────────
 *
 * Measured off the sculpt, not guessed as capsules: for each bone, how far its flesh, cloth or armour reaches from the bone's axis
 * in every direction and at every height. A knight's back plate, a robe's skirt and a goblin's thin shins each push the cape as far
 * as they really go. One table a bone, made once per look; what rides two bones (a skirt's hem between the legs) is in both tables,
 * for it is never further out than one of them has it.
 */
export const AZ = 16
export const HI = 8
export interface Lump {
  bone: string
  /** From the bone, along its own Y. */
  y0: number
  y1: number
  /** Where it stops holding cloth off: a skirt's hem or a coat's does so a little below itself too, for the net has no node just there. */
  low: number
  /** AZ × HI radii, and the largest. */
  r: Float32Array
  max: number
}

const TRUNK = ['torso', 'hips']
const LIMBS = ['armL', 'armR', 'foreL', 'foreR', 'handL', 'handR', 'legL', 'legR', 'shinL', 'shinR', 'footL', 'footR']
/** Bones that carry another's clothes along. */
const AS: Readonly<Record<string, string>> = { gripL: 'handL', gripR: 'handR' }
const CAPE = ROLES.indexOf('cape')

/** `inverse`: each bone's bind inverse, by name. `shield`: the off hand holds one, which is wide enough to lift a cape. */
export const fitBody = (g: SculptGeo, inverse: ReadonlyMap<string, Matrix4>, shield: boolean): Lump[] => {
  const want = new Set([...TRUNK, ...LIMBS, ...(shield ? ['offhand'] : [])])
  const lumpOf = g.joints.map(n => AS[n] ?? n)
  const pts = new Map<string, number[]>()
  const share = new Map<string, number>()
  for (let t = 0; t < g.index.length; t += 3) {
    const v = [g.index[t]!, g.index[t + 1]!, g.index[t + 2]!]
    if (v.some(i => g.role[i] === CAPE)) continue
    // Which bones this face is on.
    share.clear()
    for (const i of v) for (let k = i * 4; k < i * 4 + 4; k++) if (g.weight[k]! > 0) { const b = lumpOf[g.joint[k]!]!; share.set(b, (share.get(b) ?? 0) + g.weight[k]!) }
    const [a, b, c] = v.map(i => i * 3) as [number, number, number]
    const long = Math.max(Math.hypot(g.pos[a]! - g.pos[b]!, g.pos[a + 1]! - g.pos[b + 1]!, g.pos[a + 2]! - g.pos[b + 2]!), Math.hypot(g.pos[a]! - g.pos[c]!, g.pos[a + 1]! - g.pos[c + 1]!, g.pos[a + 2]! - g.pos[c + 2]!))
    const n = Math.min(8, Math.max(1, Math.ceil(long / 0.025)))
    for (const [bone, much] of share) {
    if (much < 0.75 || !want.has(bone)) continue
    const e = inverse.get(bone)?.elements
    if (!e) continue
    let list = pts.get(bone)
    if (!list) pts.set(bone, list = [])
    for (let i = 0; i <= n; i++) for (let j = 0; j <= n - i; j++) {
      const u = i / n, w = j / n, q = 1 - u - w
      const x = g.pos[a]! * q + g.pos[b]! * u + g.pos[c]! * w, y = g.pos[a + 1]! * q + g.pos[b + 1]! * u + g.pos[c + 1]! * w, z = g.pos[a + 2]! * q + g.pos[b + 2]! * u + g.pos[c + 2]! * w
      list.push(e[0]! * x + e[4]! * y + e[8]! * z + e[12]!, e[1]! * x + e[5]! * y + e[9]! * z + e[13]!, e[2]! * x + e[6]! * y + e[10]! * z + e[14]!)
    }
    }
  }
  const out: Lump[] = []
  for (const [bone, p] of pts) {
    let y0 = Infinity, y1 = -Infinity
    for (let i = 1; i < p.length; i += 3) { y0 = Math.min(y0, p[i]!); y1 = Math.max(y1, p[i]!) }
    if (y1 - y0 < 0.01) continue
    const r = new Float32Array(AZ * HI)
    let max = 0
    for (let i = 0; i < p.length; i += 3) {
      const d = Math.hypot(p[i]!, p[i + 2]!)
      const a = Math.floor((Math.atan2(p[i]!, p[i + 2]!) / (Math.PI * 2) + 0.5) * AZ) % AZ
      const h = Math.min(HI - 1, Math.floor((p[i + 1]! - y0) / (y1 - y0) * HI))
      if (d > r[h * AZ + a]!) r[h * AZ + a] = d
      max = Math.max(max, d)
    }
    // A direction no face was found in takes its neighbours' reach.
    for (let h = 0; h < HI; h++) for (let q = 0; q < AZ; q++) for (let a = 0; a < AZ; a++) if (!r[h * AZ + a]) r[h * AZ + a] = Math.max(r[h * AZ + (a + 1) % AZ]!, r[h * AZ + (a + AZ - 1) % AZ]!) * 0.97
    // A fold stands out between two directions: the cells beside it know of it.
    const wide = r.map((x, i) => { const h = (i / AZ) | 0, a = i % AZ; return Math.max(x, 0.5 * (x + Math.max(r[h * AZ + (a + 1) % AZ]!, r[h * AZ + (a + AZ - 1) % AZ]!, r[Math.max(0, h - 1) * AZ + a]!, r[Math.min(HI - 1, h + 1) * AZ + a]!))) })
    out.push({ bone, y0, y1, low: TRUNK.includes(bone) ? y0 - 0.075 : bone.startsWith('leg') ? y0 - 0.05 : y0, r: wide, max })
  }
  return out
}

/** How far a lump reaches at a point of its bone's space (0: over or under it). */
export const reachAt = (l: Lump, x: number, y: number, z: number): number => {
  if (y <= l.low || y >= l.y1) return 0
  const v = (y - l.y0) / (l.y1 - l.y0)
  const h = Math.min(HI - 1, Math.max(0, v * HI - 0.5)), a = (Math.atan2(x, z) / (Math.PI * 2) + 0.5) * AZ - 0.5 + AZ
  const h0 = Math.floor(h), h1 = Math.min(HI - 1, h0 + 1), a0 = Math.floor(a), fa = a - a0, fh = h - h0
  const i = a0 % AZ, j = (a0 + 1) % AZ
  return (l.r[h0 * AZ + i]! * (1 - fa) + l.r[h0 * AZ + j]! * fa) * (1 - fh) + (l.r[h1 * AZ + i]! * (1 - fa) + l.r[h1 * AZ + j]! * fa) * fh
}
