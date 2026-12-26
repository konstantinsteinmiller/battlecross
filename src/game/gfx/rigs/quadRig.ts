import { Bone, Vector3, type BufferAttribute, type BufferGeometry } from 'three'

/**
 * ─── The joints of a four-legged animal (#306) ───────────────────────────────
 *
 * The beasts were built with one bone a leg and one for the whole trunk, drawn and sculpted alike: a leg could only swing like a
 * table's. Here every such rig gets, as it is built, the joints an animal walks with: in each leg a knee (behind; an elbow in
 * front) and a hock (a wrist), and in the trunk the loins, so the back bends. The surface is not touched: each vertex of a leg is
 * shared out among its three bones by how high it lies, each of the trunk between `body` and `rump` by how far back, softly over
 * the joints. A sculpt made for the old bones is shared out the same way when it is put on (`dressRig`), so nothing is resculpted.
 *
 * Angles are in the animal's side plane, from straight down, positive toward the tail (a turn about X), as the bones turn.
 */

export const QUAD_LEGS = ['FL', 'FR', 'BL', 'BR'] as const
export type QuadLegName = (typeof QUAD_LEGS)[number]

export interface QuadLeg {
  hind: boolean
  /** −1 the left, 1 the right. */
  side: -1 | 1
  /** The hip or shoulder, from the trunk's own joint (`rump` behind, `body` in front). */
  hipY: number
  hipZ: number
  /** Thigh, shank, and from the hock (wrist) to where the paw stands; and their angles as built. */
  l1: number
  l2: number
  l3: number
  a1: number
  a2: number
  a3: number
  /** Where the paw stands, as built. */
  footZ: number
  /** Heights the leg is cut at: knee and hock. */
  kneeY: number
  hockY: number
}

export interface QuadRig {
  legs: Record<QuadLegName, QuadLeg>
  /** From the ground to the hips, as built. */
  H: number
  /** The trunk's joint, and the loins from it. */
  bodyY: number
  bodyZ: number
  rumpY: number
  rumpZ: number
  /** Half the trunk's width; how far its middle is over the ground when it lies on its side, or on its belly. */
  half: number
  belly: number
  /** The loins' soft edge, as built (z of the front and the back of it). */
  bendFrom: number
  bendTo: number
}

const _v = new Vector3()
const smooth = (lo: number, hi: number, x: number): number => { const k = Math.min(1, Math.max(0, (x - lo) / (hi - lo))); return k * k * (3 - 2 * k) }
/** The angle of a bone going (y, z). */
const angle = (y: number, z: number): number => Math.atan2(-z, -y)

/** The bones of `names` in this skeleton, or −1. */
const indexOf = (bones: readonly { name: string }[]): ((n: string) => number) => {
  const at = new Map(bones.map((b, i) => [b.name, i]))
  return n => at.get(n) ?? -1
}

/** Give a beast's skeleton its joints (`bones` grows) and share out `geometry`'s vertices; undefined: it is no four-legged animal. */
export const jointQuad = (bones: Bone[], geometries: readonly BufferGeometry[]): QuadRig | undefined => {
  const find = indexOf(bones)
  const ib = find('body')
  if (ib < 0 || QUAD_LEGS.some(l => find('leg' + l) < 0) || find('shinFL') >= 0 || find('kneeFL') >= 0) return undefined
  const body = bones[ib]!
  const place = (b: Bone): Vector3 => b.getWorldPosition(new Vector3())
  const at = place(body)
  const main = geometries[0]!
  const p = main.attributes.position as BufferAttribute
  const j = main.attributes.skinIndex as BufferAttribute

  // The trunk's size, from its own surface.
  let half = 0, low = Infinity, back = Infinity, front = -Infinity
  for (let i = 0; i < p.count; i++) if (j.getX(i) === ib) {
    half = Math.max(half, Math.abs(p.getX(i))); low = Math.min(low, p.getY(i)); back = Math.min(back, p.getZ(i)); front = Math.max(front, p.getZ(i))
  }

  const add = (name: string, parent: Bone, x: number, y: number, z: number): Bone => {
    const b = new Bone()
    b.name = name
    const o = place(parent)
    b.position.set(x - o.x, y - o.y, z - o.z)
    parent.add(b)
    b.updateMatrixWorld(true)
    bones.push(b)
    return b
  }
  const hip = place(bones[find('legBL')]!)
  // The loins: a little before the hips, in the upper half of the trunk, where a back bends.
  const loinZ = hip.z + (at.z - hip.z) * 0.55
  const loinY = at.y + 0.04
  const rump = add('rump', body, 0, loinY, loinZ)
  const legs = {} as Record<QuadLegName, QuadLeg>
  let H = 0
  for (const name of QUAD_LEGS) {
    const k = find('leg' + name)
    const leg = bones[k]!
    const h = place(leg)
    const hind = name[0] === 'B'
    // The leg's own surface: the ground under it, and the middle of it at a height.
    let y0 = Infinity
    for (let i = 0; i < p.count; i++) if (j.getX(i) === k) y0 = Math.min(y0, p.getY(i))
    const tall = h.y - y0
    const middle = (y: number, r = 0.09): number => {
      let lo = Infinity, hi = -Infinity
      for (let i = 0; i < p.count; i++) if (j.getX(i) === k && Math.abs(p.getY(i) - y) < tall * r) { lo = Math.min(lo, p.getZ(i)); hi = Math.max(hi, p.getZ(i)) }
      return hi > lo ? (lo + hi) / 2 : r < 0.4 ? middle(y, r * 2) : h.z
    }
    const kneeY = y0 + tall * (hind ? 0.62 : 0.6)
    const hockY = y0 + tall * (hind ? 0.3 : 0.24)
    const footZ = middle(y0 + tall * 0.05)
    // A knee points forward and a hock back; an elbow points back and a wrist hardly at all. Straight legs get a little of it.
    const line = (y: number): number => h.z + (footZ - h.z) * ((h.y - y) / tall)
    const kneeZ = hind ? Math.max(middle(kneeY), line(kneeY) + tall * 0.1) : Math.min(middle(kneeY), line(kneeY) - tall * 0.09)
    const hockZ = hind ? Math.min(middle(hockY), line(hockY) - tall * 0.08) : middle(hockY)
    if (hind) rump.attach(leg)
    const shin = add('shin' + name, leg, h.x, kneeY, kneeZ)
    add('foot' + name, shin, h.x, hockY, hockZ)
    const from = hind ? rump : body
    const o = place(from)
    legs[name] = {
      hind, side: name[1] === 'L' ? -1 : 1, hipY: h.y - o.y, hipZ: h.z - o.z,
      l1: Math.hypot(kneeY - h.y, kneeZ - h.z), l2: Math.hypot(hockY - kneeY, hockZ - kneeZ), l3: Math.hypot(y0 - hockY, footZ - hockZ),
      a1: angle(kneeY - h.y, kneeZ - h.z), a2: angle(hockY - kneeY, hockZ - kneeZ), a3: angle(y0 - hockY, footZ - hockZ),
      footZ, kneeY, hockY
    }
    H = Math.max(H, tall)
  }
  const tail = find('tail')
  if (tail >= 0) rump.attach(bones[tail]!)
  const span = Math.abs(at.z - hip.z)
  const quad: QuadRig = {
    legs, H, bodyY: at.y, bodyZ: at.z, rumpY: rump.position.y, rumpZ: rump.position.z, half, belly: at.y - low,
    bendFrom: loinZ + span * 0.45, bendTo: loinZ - span * 0.35
  }
  for (const g of new Set(geometries)) shareOut(g, bones, quad)
  return quad
}

/** Share out a surface bound to the old bones among the joints (in place). `bones`: the skeleton's, in order. */
export const shareOut = (g: BufferGeometry, bones: readonly { name: string }[], q: QuadRig): void => {
  const p = g.attributes.position as BufferAttribute
  const si = g.attributes.skinIndex as BufferAttribute
  const sw = g.attributes.skinWeight as BufferAttribute
  const find = indexOf(bones)
  const ib = find('body'), ir = find('rump')
  const legs = new Map(QUAD_LEGS.map(l => [find('leg' + l), { shin: find('shin' + l), foot: find('foot' + l), leg: q.legs[l] }]))
  // (A mole's or a rat's short leg bends over more of its length, or its ankle would crack.)
  const soft = Math.max(q.H * 0.13, 0.042), ankle = Math.max(soft * 0.6, 0.036)
  const bone: number[] = [], weight: number[] = []
  const put = (b: number, w: number): void => {
    if (w < 1e-3) return
    const k = bone.indexOf(b)
    if (k >= 0) weight[k]! += w
    else { bone.push(b); weight.push(w) }
  }
  for (let i = 0; i < p.count; i++) {
    bone.length = weight.length = 0
    _v.fromBufferAttribute(p, i)
    for (let k = 0; k < 4; k++) {
      const w = sw.getComponent(i, k)
      if (w <= 0) continue
      const b = si.getComponent(i, k)
      const l = legs.get(b)
      if (l) {
        // How far below the knee, and below the hock.
        const under = 1 - smooth(l.leg.kneeY - soft, l.leg.kneeY + soft, _v.y)
        const paw = 1 - smooth(l.leg.hockY - ankle, l.leg.hockY + ankle, _v.y)
        put(b, w * (1 - under))
        put(l.shin, w * (under - Math.min(under, paw)))
        put(l.foot, w * Math.min(under, paw))
      } else if (b === ib) {
        const behind = 1 - smooth(q.bendTo, q.bendFrom, _v.z)
        put(ib, w * (1 - behind))
        put(ir, w * behind)
      } else put(b, w)
    }
    // The four strongest.
    while (bone.length > 4) { let m = 0; for (let k = 1; k < bone.length; k++) if (weight[k]! < weight[m]!) m = k; bone.splice(m, 1); weight.splice(m, 1) }
    const sum = weight.reduce((a, b) => a + b, 0) || 1
    // The strongest first: whoever asks for a vertex's one bone reads the first.
    const order = bone.map((_, k) => k).sort((a, b) => weight[b]! - weight[a]!)
    for (let k = 0; k < 4; k++) { const o = order[k]; si.setComponent(i, k, o === undefined ? 0 : bone[o]!); sw.setComponent(i, k, o === undefined ? 0 : weight[o]! / sum) }
  }
  si.needsUpdate = sw.needsUpdate = true
}
