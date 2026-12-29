import { Bone, Matrix4, Vector3, type BufferAttribute, type BufferGeometry } from 'three'
import { shareNecks } from './hydraRig'

/**
 * ─── The joints of a dragon (owner, 2026-12-29) ──────────────────────────────
 *
 * It was built with one bone a wing, a trunk of one piece and stiff feet: the wings waved like boards, the back could not give and
 * the claws hung in the air as they stood on the ground. Here every dragon's rig gets, as it is built, what an animal flies and
 * strikes with: an elbow, a wrist and a fingertip in each wing, loins in the back, and toes on each foot. The surface is not
 * touched: its skin is shared out among the new bones by where it lies, softly over the joints. A sculpt made for the old bones
 * is shared out the same way when it is put on (`dressRig`), as with the four-legged (`quadRig.ts`) and the fliers (`flyerRig.ts`).
 *
 * The Hydra has no wings: it gets the loins, the toes and its seven necks (`hydraRig.ts`).
 */
export interface DragonRig {
  /** The loins' soft edge, as built (z of its front and its back). */
  bendFrom: number
  bendTo: number
  /** Where along the wing (from the shoulder, along its own bone) the elbow, the wrist and the fingers' joint lie. */
  wing: readonly [number, number, number]
  /** Into each wing's own space, as built. */
  into: { L: Matrix4; R: Matrix4 } | null
  /** Where each foot's toes begin (z, as built). */
  toes: Record<string, number>
}

export const DRAGON_LEGS = ['FL', 'FR', 'BL', 'BR'] as const
export const WING_BONES = ['wing2', 'wing3', 'wing4'] as const

const smooth = (lo: number, hi: number, x: number): number => { const k = Math.min(1, Math.max(0, (x - lo) / (hi - lo))); return k * k * (3 - 2 * k) }

/** Give a dragon's skeleton its joints (`bones` grows) and share out its surfaces; undefined: it is no dragon. */
export const jointDragon = (bones: Bone[], geometries: readonly BufferGeometry[]): DragonRig | undefined => {
  const at = new Map(bones.map((b, i) => [b.name, i]))
  if (!at.has('tail1') || !at.has('shinFL') || !at.has('footBR') || at.has('rump')) return undefined
  const bone = (n: string): Bone => bones[at.get(n)!]!
  const place = (n: string): Vector3 => bone(n).getWorldPosition(new Vector3())
  const add = (name: string, parent: Bone, p: Vector3): Bone => {
    const b = new Bone()
    b.name = name
    b.position.copy(p)
    parent.add(b)
    b.updateMatrixWorld(true)
    at.set(name, bones.length)
    bones.push(b)
    return b
  }
  const body = place('body'), hip = place('legBL')
  // The loins: a little before the hips, in the upper half of the trunk, where a back bends.
  const loin = new Vector3(0, body.y + 0.06, hip.z + (body.z - hip.z) * 0.5)
  const rump = add('rump', bone('body'), loin.clone().sub(body))
  for (const n of ['legBL', 'legBR', 'tail1']) rump.attach(bone(n))
  const toes: Record<string, number> = {}
  for (const l of DRAGON_LEGS) {
    const f = place('foot' + l)
    const z = f.z + 0.09
    add('toe' + l, bone('foot' + l), new Vector3(0, -0.02, z - f.z))
    toes[l] = z
  }
  const span = Math.abs(body.z - hip.z)
  const d: DragonRig = { bendFrom: loin.z + span * 0.42, bendTo: loin.z - span * 0.3, wing: [0.43, 0.86, 1.3], into: null, toes }
  if (at.has('wingL')) {
    d.into = { L: new Matrix4().copy(bone('wingL').matrixWorld).invert(), R: new Matrix4().copy(bone('wingR').matrixWorld).invert() }
    for (const [t, s] of [['L', -1], ['R', 1]] as const) {
      let p = bone('wing' + t), from = 0
      d.wing.forEach((x, k) => { p = add(WING_BONES[k]! + t, p, new Vector3(s * (x - from), 0, 0)); from = x })
    }
  }
  for (const g of new Set(geometries)) shareDragon(g, bones, d)
  return d
}

const _v = new Vector3()

/** Share out a surface bound to the old bones among the joints (in place). */
export const shareDragon = (g: BufferGeometry, bones: readonly { name: string }[], d: DragonRig): void => {
  const p = g.attributes.position as BufferAttribute
  const si = g.attributes.skinIndex as BufferAttribute, sw = g.attributes.skinWeight as BufferAttribute
  const at = new Map(bones.map((b, i) => [b.name, i]))
  const n = (s: string): number => at.get(s) ?? -1
  const w = new Map<number, number>()
  const put = (b: number, v: number): void => { if (v > 1e-3) w.set(b, (w.get(b) ?? 0) + v) }
  const share = new Map<number, (v: number) => void>()
  const body = n('body'), rump = n('rump')
  share.set(body, (v) => { const k = 1 - smooth(d.bendTo, d.bendFrom, _v.z); put(body, v * (1 - k)); put(rump, v * k) })
  for (const l of DRAGON_LEGS) {
    const f = n('foot' + l), t = n('toe' + l), z = d.toes[l]!
    // (Skin the shin still holds is the ankle's, however far forward it lies.)
    share.set(f, (v) => { const k = smooth(z - 0.035, z + 0.035, _v.z) * smooth(0.88, 1, v); put(f, v * (1 - k)); put(t, v * k) })
  }
  if (d.into) for (const [t, s] of [['L', -1], ['R', 1]] as const) {
    const chain = [n('wing' + t), ...WING_BONES.map(b => n(b + t))], m = d.into[t], q = new Vector3()
    share.set(chain[0]!, (v) => {
      const x = q.copy(_v).applyMatrix4(m).x * s
      // (Skin bends over a longer stretch than an arm: the joints are wide.)
      const past = d.wing.map(j => smooth(j - 0.13, j + 0.13, x) * v)
      for (let k = 0; k < 4; k++) put(chain[k]!, (k ? past[k - 1]! : v) - (past[k] ?? 0))
    })
  }
  const thighs = new Set([n('legBL'), n('legBR')])
  for (let i = 0; i < p.count; i++) {
    _v.fromBufferAttribute(p, i)
    w.clear()
    // (A hind leg hangs from the loins: what of its skin the trunk held is theirs, or the hip is crushed as the leg folds.)
    let hip = false
    for (let k = 0; k < 4; k++) if (sw.getComponent(i, k) > 0.01 && thighs.has(si.getComponent(i, k))) hip = true
    for (let k = 0; k < 4; k++) {
      const v = sw.getComponent(i, k), b = si.getComponent(i, k)
      if (v <= 0) continue
      if (hip && b === body) { put(rump, v); continue }
      const f = share.get(b)
      if (f) f(v); else put(b, v)
    }
    // The four strongest, the strongest first (whoever asks for a vertex's one bone reads the first).
    const best = [...w].sort((a, b) => b[1] - a[1]).slice(0, 4), sum = best.reduce((a, e) => a + e[1], 0) || 1
    for (let k = 0; k < 4; k++) { si.setComponent(i, k, best[k]?.[0] ?? 0); sw.setComponent(i, k, (best[k]?.[1] ?? 0) / sum) }
  }
  si.needsUpdate = sw.needsUpdate = true
  shareNecks(g, bones)
}
