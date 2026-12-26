import { Bone, Vector3, type BufferAttribute, type BufferGeometry } from 'three'

/**
 * The joints of a flier (#306): a wrist in each wing, a shank in each leg, a second half to the tail. The surface stays as it is;
 * its skin is shared out over them, as for the four-legged (`quadRig.ts`).
 */
export interface FlyerRig {
  bodyY: number
  /** Half the body's height: how high its middle lies when it is down. */
  belly: number
  /** The wrists' distance from the middle, as built. */
  wristX: number
  kneeY: number
  tailZ: number
}

const smooth = (lo: number, hi: number, x: number): number => { const k = Math.min(1, Math.max(0, (x - lo) / (hi - lo))); return k * k * (3 - 2 * k) }

export const jointFlyer = (bones: Bone[], geometries: readonly BufferGeometry[]): FlyerRig | undefined => {
  const at = new Map(bones.map((b, i) => [b.name, i]))
  // (A dragon has a chain of tail and leg bones already, an angel hips.)
  if (['body', 'neck', 'wingL', 'wingR', 'legL', 'legR', 'tail'].some(n => !at.has(n)) || at.has('tail1') || at.has('hips')) return undefined
  const g = geometries[0]!
  const p = g.attributes.position as BufferAttribute, j = g.attributes.skinIndex as BufferAttribute
  const box = (name: string): { lo: Vector3; hi: Vector3 } => {
    const k = at.get(name)!, lo = new Vector3(9, 9, 9), hi = new Vector3(-9, -9, -9), v = new Vector3()
    for (let i = 0; i < p.count; i++) if (j.getX(i) === k) { v.fromBufferAttribute(p, i); lo.min(v); hi.max(v) }
    return { lo, hi }
  }
  const place = (n: string): Vector3 => bones[at.get(n)!]!.getWorldPosition(new Vector3())
  const add = (name: string, parent: string, to: Vector3): void => {
    const b = new Bone(), q = bones[at.get(parent)!]!
    b.name = name
    b.position.copy(to).sub(q.getWorldPosition(new Vector3()))
    q.add(b)
    b.updateMatrixWorld(true)
    bones.push(b)
  }
  const wing = box('wingR'), root = place('wingR')
  const wristX = root.x + (wing.hi.x - root.x) * 0.48
  add('tipL', 'wingL', new Vector3(-wristX, root.y + 0.02, root.z))
  add('tipR', 'wingR', new Vector3(wristX, root.y + 0.02, root.z))
  const leg = box('legR'), hip = place('legR')
  const kneeY = hip.y - (hip.y - leg.lo.y) * 0.42
  add('shankL', 'legL', new Vector3(-hip.x, kneeY, hip.z + 0.01))
  add('shankR', 'legR', new Vector3(hip.x, kneeY, hip.z + 0.01))
  const tail = box('tail'), t0 = place('tail')
  const tailZ = t0.z + (tail.lo.z - t0.z) * 0.45
  add('tailB', 'tail', new Vector3(0, t0.y, tailZ))
  const body = box('body')
  const f: FlyerRig = { bodyY: place('body').y, belly: place('body').y - body.lo.y, wristX, kneeY, tailZ }
  for (const geo of new Set(geometries)) shareFlyer(geo, bones, f)
  return f
}

export const shareFlyer = (g: BufferGeometry, bones: readonly { name: string }[], f: FlyerRig): void => {
  const p = g.attributes.position as BufferAttribute
  const si = g.attributes.skinIndex as BufferAttribute, sw = g.attributes.skinWeight as BufferAttribute
  const at = new Map(bones.map((b, i) => [b.name, i]))
  const n = (s: string): number => at.get(s)!
  const to = new Map<number, [number, (i: number) => number]>([
    [n('wingL'), [n('tipL'), i => smooth(f.wristX - 0.07, f.wristX + 0.09, -p.getX(i))]],
    [n('wingR'), [n('tipR'), i => smooth(f.wristX - 0.07, f.wristX + 0.09, p.getX(i))]],
    [n('legL'), [n('shankL'), i => 1 - smooth(f.kneeY - 0.03, f.kneeY + 0.04, p.getY(i))]],
    [n('legR'), [n('shankR'), i => 1 - smooth(f.kneeY - 0.03, f.kneeY + 0.04, p.getY(i))]],
    [n('tail'), [n('tailB'), i => 1 - smooth(f.tailZ - 0.09, f.tailZ + 0.09, p.getZ(i))]]
  ])
  for (let i = 0; i < p.count; i++) {
    const w = new Map<number, number>()
    for (let k = 0; k < 4; k++) {
      const v = sw.getComponent(i, k), b = si.getComponent(i, k)
      if (v <= 0) continue
      const t = to.get(b), out = t ? t[1](i) : 0
      w.set(b, (w.get(b) ?? 0) + v * (1 - out))
      if (t && out > 0) w.set(t[0], (w.get(t[0]) ?? 0) + v * out)
    }
    const best = [...w].filter(e => e[1] > 1e-3).sort((a, b) => b[1] - a[1]).slice(0, 4)
    const sum = best.reduce((a, e) => a + e[1], 0) || 1
    for (let k = 0; k < 4; k++) { si.setComponent(i, k, best[k]?.[0] ?? 0); sw.setComponent(i, k, (best[k]?.[1] ?? 0) / sum) }
  }
  si.needsUpdate = sw.needsUpdate = true
}
