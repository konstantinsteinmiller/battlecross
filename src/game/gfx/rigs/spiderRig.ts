import { Bone, Matrix4, Quaternion, Vector3, type BufferAttribute, type BufferGeometry } from 'three'

/**
 * ─── The joints of a spider (#306) ───────────────────────────────────────────
 *
 * Each of its six legs was one stiff bone. As for the four-legged (`quadRig.ts`) the surface stays as it is, drawn or sculpted, and
 * its skin is shared out: every leg gets a knee (`knee…`), and the abdomen a bone of its own behind the waist.
 */

export const SPIDER_LEGS = ['L0', 'R0', 'L1', 'R1', 'L2', 'R2'] as const

export interface SpiderLeg {
  side: -1 | 1
  row: number
  /** The hip in the trunk's space. */
  hip: Vector3
  /** Femur and shin: lengths, and their angles over the level, outward, as built. */
  l1: number
  l2: number
  a1: number
  a2: number
  /** Hip, knee and foot where they are built (the rig's space). */
  at: readonly [Vector3, Vector3, Vector3]
  /** Where the foot stands, as built. */
  foot: Vector3
}
export interface SpiderRig {
  legs: SpiderLeg[]
  bodyY: number
  /** How far its back is over its middle (it lies on it when it is dead). */
  back: number
  waistZ: number
}

const smooth = (lo: number, hi: number, x: number): number => { const k = Math.min(1, Math.max(0, (x - lo) / (hi - lo))); return k * k * (3 - 2 * k) }
const _v = new Vector3()

export const jointSpider = (bones: Bone[], geometries: readonly BufferGeometry[]): SpiderRig | undefined => {
  const at = new Map(bones.map((b, i) => [b.name, i]))
  if (SPIDER_LEGS.some(l => !at.has('leg' + l)) || at.has('kneeL0')) return undefined
  const ib = at.get('body')!
  const body = bones[ib]!
  const o = body.getWorldPosition(new Vector3())
  const g = geometries[0]!
  const p = g.attributes.position as BufferAttribute, j = g.attributes.skinIndex as BufferAttribute
  let top = 0
  for (let i = 0; i < p.count; i++) if (j.getX(i) === ib) top = Math.max(top, p.getY(i))
  const legs: SpiderLeg[] = []
  for (const name of SPIDER_LEGS) {
    const k = at.get('leg' + name)!, leg = bones[k]!
    const inv = new Matrix4().copy(leg.matrixWorld).invert()
    const side = name[0] === 'L' ? -1 : 1
    // The knee is the leg's highest place, the foot its lowest.
    const knee = new Vector3(0, -9, 0), tip = new Vector3(0, 9, 0)
    for (let i = 0; i < p.count; i++) if (j.getX(i) === k) {
      _v.fromBufferAttribute(p, i).applyMatrix4(inv)
      if (_v.y > knee.y) knee.copy(_v)
      if (_v.y < tip.y) tip.copy(_v)
    }
    knee.y -= 0.04
    const b = new Bone()
    b.name = 'knee' + name
    b.position.set(knee.x, knee.y, 0)
    leg.add(b)
    b.updateMatrixWorld(true)
    bones.push(b)
    legs.push({
      side, row: Number(name[1]), hip: leg.position.clone(),
      l1: Math.hypot(knee.x, knee.y), l2: Math.hypot(tip.x - knee.x, tip.y - knee.y),
      a1: Math.atan2(knee.y, knee.x * side), a2: Math.atan2(tip.y - knee.y, (tip.x - knee.x) * side),
      at: [leg.getWorldPosition(new Vector3()), new Vector3(knee.x, knee.y, 0).applyMatrix4(leg.matrixWorld), new Vector3(tip.x, tip.y, 0).applyMatrix4(leg.matrixWorld)],
      foot: new Vector3(tip.x, tip.y, 0).applyMatrix4(leg.matrixWorld)
    })
  }
  const abdomen = new Bone()
  abdomen.name = 'abdomen'
  abdomen.position.set(0, 0.05, -0.08)
  body.add(abdomen)
  abdomen.updateMatrixWorld(true)
  bones.push(abdomen)
  const s: SpiderRig = { legs, bodyY: o.y, back: top - o.y, waistZ: o.z - 0.08 }
  for (const geo of new Set(geometries)) shareSpider(geo, bones, s)
  return s
}

const _ab = new Vector3(), _ap = new Vector3()
/** How far a point is from the line a–b. */
const off = (p: Vector3, a: Vector3, b: Vector3): number => {
  _ab.copy(b).sub(a); _ap.copy(p).sub(a)
  return _ap.addScaledVector(_ab, -Math.min(1, Math.max(0, _ap.dot(_ab) / _ab.lengthSq()))).length()
}

/**
 * Share out a surface bound to the old bones among the joints (in place). Which leg a point is on is read off where it lies, not off
 * the bone it had: a sculpt's legs were not all bound to the bone they lie along, which nobody saw while no leg could bend.
 */
export const shareSpider = (g: BufferGeometry, bones: readonly { name: string }[], s: SpiderRig): void => {
  const p = g.attributes.position as BufferAttribute
  const si = g.attributes.skinIndex as BufferAttribute, sw = g.attributes.skinWeight as BufferAttribute
  const at = new Map(bones.map((b, i) => [b.name, i]))
  const old1 = new Set(SPIDER_LEGS.map(n => at.get('leg' + n)!))
  const joints = SPIDER_LEGS.map((n, k) => ({ hip: at.get('leg' + n)!, knee: at.get('knee' + n)!, at: s.legs[k]!.at }))
  const ib = at.get('body')!, ia = at.get('abdomen')!
  for (let i = 0; i < p.count; i++) {
    const old: Array<[number, number]> = []
    const put = (b: number, w: number): void => { if (w > 1e-3) { const e = old.find(x => x[0] === b); if (e) e[1] += w; else old.push([b, w]) } }
    for (let k = 0; k < 4; k++) {
      const w = sw.getComponent(i, k), b = si.getComponent(i, k)
      if (w <= 0) continue
      if (old1.has(b)) {
        _v.fromBufferAttribute(p, i)
        let best = joints[0]!, near = Infinity, out = 0
        for (const l of joints) {
          const f = off(_v, l.at[0], l.at[1]), t = off(_v, l.at[1], l.at[2])
          if (Math.min(f, t) < near) { near = Math.min(f, t); best = l; out = smooth(-0.03, 0.03, f - t) }
        }
        put(best.hip, w * (1 - out)); put(best.knee, w * out)
      } else if (b === ib) {
        const behind = 1 - smooth(s.waistZ - 0.07, s.waistZ + 0.05, p.getZ(i))
        put(ib, w * (1 - behind)); put(ia, w * behind)
      } else put(b, w)
    }
    old.sort((a, b) => b[1] - a[1])
    old.length = Math.min(4, old.length)
    const sum = old.reduce((a, e) => a + e[1], 0) || 1
    for (let k = 0; k < 4; k++) { si.setComponent(i, k, old[k]?.[0] ?? 0); sw.setComponent(i, k, (old[k]?.[1] ?? 0) / sum) }
  }
  si.needsUpdate = sw.needsUpdate = true
}

/** (For the animator.) */
export const Y_TURN = (q: Quaternion, a: number): Quaternion => q.set(0, Math.sin(a / 2), 0, Math.cos(a / 2))
