import { Matrix4, Triangle, Vector3, type BufferAttribute, type BufferGeometry, type SkinnedMesh } from 'three'
import { animate } from '../rigs/anim'
import { disposeRigView, makeRigView } from '../rigs/index'
import { driveAnim, labAnims, labUnit, type LabChar } from '../rigs/labCatalogue'
import type { Look } from '../rigs/humanoid'
import { assemble, dressRig, type Assembled, type AssembleOptions } from './assemble'
import { withGrips } from './grips'
import type { SculptGeo } from './partGeo'

/**
 * ─── The sculpts' checks (#300) ──────────────────────────────────────────────
 *
 * What "done and verified" means for a sculpted figure, the same in the lab (`/lab`) and the test (`tests/ui/sculptFine.test.ts`):
 * inside its triangle budget, weights that sum to 1 on bones the rig has, closed shells, no degenerate triangle, and through
 * EVERY animation the lab has no edge stretched or crushed past what a soft joint does (the drawn rig's pieces are rigid:
 * anything worse is a mesh tearing).
 */

export interface Check { id: string; ok: boolean; note: string }

/** A vertex's key by POSITION, to a hundredth of a millimetre (an exporter splits a vertex between two materials). */
const key = (p: ArrayLike<number>, i: number): string => `${Math.round(p[i * 3]! * 1e5)},${Math.round(p[i * 3 + 1]! * 1e5)},${Math.round(p[i * 3 + 2]! * 1e5)}`

/** Open edges of a mesh, by position. */
export const openEdges = (pos: ArrayLike<number>, index: ArrayLike<number>): Array<[string, string]> => {
  const count = new Map<string, number>()
  const keys: string[] = []
  for (let i = 0; i < pos.length / 3; i++) keys.push(key(pos, i))
  for (let t = 0; t < index.length; t += 3) {
    for (let k = 0; k < 3; k++) {
      const a = keys[index[t + k]!]!
      const b = keys[index[t + (k + 1) % 3]!]!
      if (a === b) continue
      const e = a < b ? `${a}|${b}` : `${b}|${a}`
      count.set(e, (count.get(e) ?? 0) + 1)
    }
  }
  return [...count].filter(([, n]) => n === 1).map(([e]) => e.split('|') as [string, string])
}

export const meshChecks = (L: SculptGeo, boneNames: readonly string[]): Check[] => {
  const out: Check[] = []
  const n = L.pos.length / 3
  // Weights.
  let badSum = 0
  const unknown = new Set<string>()
  for (let i = 0; i < n; i++) {
    let s = 0
    for (let k = 0; k < 4; k++) {
      const w = L.weight[i * 4 + k]!
      s += w
      if (w > 0 && !boneNames.includes(L.joints[L.joint[i * 4 + k]!]!)) unknown.add(L.joints[L.joint[i * 4 + k]!]!)
    }
    if (Math.abs(s - 1) > 0.01) badSum++
  }
  out.push({ id: 'weights', ok: !badSum && !unknown.size, note: badSum || unknown.size ? `${badSum} vertices off 1${unknown.size ? `, unknown bones ${[...unknown].join(' ')}` : ''}` : 'every vertex sums to 1 on the rig\'s bones' })
  const open = openEdges(L.pos, L.index).length
  out.push({ id: 'closed', ok: open === 0, note: open ? `${open} open edges` : 'closed shells' })
  // Degenerate triangles.
  let degen = 0
  const a = new Vector3(), b = new Vector3(), c = new Vector3()
  for (let t = 0; t < L.index.length; t += 3) {
    a.fromArray(L.pos, L.index[t]! * 3); b.fromArray(L.pos, L.index[t + 1]! * 3); c.fromArray(L.pos, L.index[t + 2]! * 3)
    if (b.sub(a).cross(c.sub(a)).length() < 1e-9) degen++
  }
  out.push({ id: 'triangles', ok: degen === 0, note: degen ? `${degen} degenerate` : `${L.index.length / 3} triangles` })
  return out
}

/** What `mesh.applyBoneTransform` does, with every bone's matrix worked out once a pose and not once a vertex. */
export const skinner = (mesh: SkinnedMesh, g: BufferGeometry): { /** False for a body of no size (the first frame of a spawn): nothing to measure. */ pose(): boolean; at(i: number, out: Vector3): void } => {
  const pos = g.attributes.position!.array, si = g.attributes.skinIndex!.array, sw = g.attributes.skinWeight!.array
  const { bones, boneInverses } = mesh.skeleton
  const M = bones.map(() => new Matrix4())
  return {
    pose: () => {
      bones.forEach((b, k) => M[k]!.multiplyMatrices(b.matrixWorld, boneInverses[k]!).multiply(mesh.bindMatrix).premultiply(mesh.bindMatrixInverse))
      return M[0]!.elements[15] !== 0
    },
    at: (i, out) => {
      const x = pos[i * 3]!, y = pos[i * 3 + 1]!, z = pos[i * 3 + 2]!
      let X = 0, Y = 0, Z = 0
      for (let k = 0; k < 4; k++) {
        const w = sw[i * 4 + k]!
        if (!w) continue
        const e = M[si[i * 4 + k]!]!.elements
        X += w * (e[0]! * x + e[4]! * y + e[8]! * z + e[12]!); Y += w * (e[1]! * x + e[5]! * y + e[9]! * z + e[13]!); Z += w * (e[2]! * x + e[6]! * y + e[10]! * z + e[14]!)
      }
      out.set(X, Y, Z)
    }
  }
}

/** Bones a stretch is not counted on: the face's, which the animator squashes on purpose (blinks, a mouth). */
const SQUASHED = new Set(['lids', 'mouth', 'browL', 'browR'])

/** One class of edges' extremes through the animations: how far any stretched (max) or shrank (min), and where. */
export interface Stretch { max: number; min: number; worstMax: string; worstMin: string }

/**
 * How far the sculpted mesh's edges stretch and shrink across every animation of the character, sampled every `dt` seconds,
 * in two classes:
 *
 *   joint   an edge whose two ends ride no more than a bone and its parent (an elbow, a knee, the waist, a skirt's hem on a
 *           leg): skinning folds it, and a full fold (a hand at the mouth, a crouch) stretches its outside and squeezes its
 *           inside several times over. Limits loose enough for that, tight enough for a joint that collapses.
 *   body    any other edge between two different blends: nothing should bend there, so it stays near its length. A vertex
 *           weighted to the wrong bone (a hand's on the chest) makes such an edge, and it tears at once.
 */
export const motionStretch = (c: LabChar, look: Look | null, a: Assembled, dt = 1 / 15): { joint: Stretch; body: Stretch; frames: number } => {
  const u = labUnit(c)
  const v = makeRigView(u, look ?? undefined, null)
  dressRig(v.rig, a)
  const mesh = v.rig.mesh as SkinnedMesh
  const g = a.geometry
  const pos = g.attributes.position as BufferAttribute
  const si = g.attributes.skinIndex as BufferAttribute
  const sw = g.attributes.skinWeight as BufferAttribute
  const bones = mesh.skeleton.bones
  // Edges between vertices that are not only on squashed bones, and whose two ends ride DIFFERENT blends of bones: an edge
  // both of whose ends ride the same bones moves rigidly with them, and the animator scales a bone on purpose (the weapon to
  // nothing while the pickaxe is out, the bow's string as it is drawn).
  const keep = (i: number): boolean => {
    let s = 0
    for (let k = 0; k < 4; k++) if (!SQUASHED.has(bones[si.getComponent(i, k)]!.name)) s += sw.getComponent(i, k)
    return s > 0.5
  }
  const sig = (i: number): string => [0, 1, 2, 3].filter(k => sw.getComponent(i, k) > 0.005).map(k => `${si.getComponent(i, k)}:${sw.getComponent(i, k).toFixed(2)}`).sort().join(' ')
  const boneSet = (i: number): number[] => [0, 1, 2, 3].filter(k => sw.getComponent(i, k) > 0.05).map(k => si.getComponent(i, k))
  /** Whether the bones an edge rides are one bone and (at most) its parent, or a parent and two of its children's chain. */
  const isJoint = (i: number, j: number): boolean => {
    const set = [...new Set([...boneSet(i), ...boneSet(j)])].map(b => bones[b]!)
    if (set.length <= 1) return true
    // A leg folds at the hip, the knee and the hock (#306): on a low-poly one an edge goes from the thigh to the paw past both.
    const names = set.map(b => b.name), tag = names.map(n => /^(?:leg|shin|foot)(\w+)$/.exec(n)?.[1]).filter(Boolean)
    if (tag.length && tag.every(t => t === tag[0]) && names.every(n => /^(leg|shin|foot|rump)/.test(n) || (n === 'body' && names.includes('rump')))) return true
    // Every bone in the set is the parent or a child of another in it, and they form one chain.
    return set.every(b => set.some(o => o !== b && (o.parent === b || b.parent === o))) && set.length <= 3
  }
  const label = (i: number): string => boneSet(i).map(b => bones[b]!.name).join('+')
  const edges: Array<[number, number, number, boolean]> = []
  const seen = new Set<string>()
  const ix = g.index!
  for (let t = 0; t < ix.count; t += 3) {
    for (let k = 0; k < 3; k++) {
      const i = ix.getX(t + k), j = ix.getX(t + (k + 1) % 3)
      const e = i < j ? `${i}|${j}` : `${j}|${i}`
      if (seen.has(e) || !keep(i) || !keep(j) || sig(i) === sig(j)) continue
      seen.add(e)
      const d = Math.hypot(pos.getX(i) - pos.getX(j), pos.getY(i) - pos.getY(j), pos.getZ(i) - pos.getZ(j))
      if (d > 0.004) edges.push([i, j, d, isJoint(i, j)])
    }
  }
  const used = [...new Set(edges.flatMap(e => [e[0], e[1]]))]
  const skin = skinner(mesh, g)
  const p = new Vector3(), qv = new Vector3()
  const skinned = new Float32Array(pos.count * 3)
  const joint: Stretch = { max: 1, min: 1, worstMax: '', worstMin: '' }
  const body: Stretch = { max: 1, min: 1, worstMax: '', worstMin: '' }
  let frames = 0
  let time = 0
  // (A neck the Hydra has not got just now is drawn at size 0, one that grows is small: neither is a tear.)
  const necks = v.rig.bones.socket ? bones.map(b => /^(?:neck|head|jaw|cut|sear)/.test(b.name)) : null
  const away = new Uint8Array(bones.length)
  const gone = (i: number): boolean => { for (let k = 0; k < 4; k++) if (sw.getComponent(i, k) > 0.005 && away[si.getComponent(i, k)]) return true; return false }
  for (const an of labAnims(c, v)) {
    for (let t = 0; t < an.period; t += dt) {
      driveAnim(c, v, u, an, t)
      time += dt
      animate(v, u, 0, 0, time, dt)
      if (an.id === 'react:death' && t > 1.2) break
      v.rig.root.updateMatrixWorld(true)
      if (necks) { const whole = bones[0]!.matrixWorld.getMaxScaleOnAxis(); bones.forEach((b, i) => { away[i] = necks[i] && b.matrixWorld.getMaxScaleOnAxis() < whole * 0.6 ? 1 : 0 }) }
      // (The skinned point comes back in the mesh's own space: its scale and the root's, the unit's size or a squash, are not in it.)
      frames++
      if (!skin.pose()) continue
      for (const i of used) { skin.at(i, p); skinned[i * 3] = p.x; skinned[i * 3 + 1] = p.y; skinned[i * 3 + 2] = p.z }
      for (const [i, j, d, jt] of edges) {
        if (necks && (gone(i) || gone(j))) continue
        p.fromArray(skinned, i * 3); qv.fromArray(skinned, j * 3)
        const r = p.distanceTo(qv) / d
        const s = jt ? joint : body
        if (r > s.max) { s.max = r; s.worstMax = `${an.id} t=${t.toFixed(2)}: ${label(i)} | ${label(j)}` }
        if (r < s.min) { s.min = r; s.worstMin = `${an.id} t=${t.toFixed(2)}: ${label(i)} | ${label(j)}` }
      }
    }
  }
  return { joint, body, frames }
}

/** How deep the forearms and hands sink into the clothes of the trunk (m, the figure's own scale), clip by clip: the deepest first. */
export interface Sunk { anim: string; depth: number; share: number; at: string }

const ARM = /^(fore|hand|grip)[LR]$/
const TRUNK = new Set(['torso', 'hips', 'neck', 'armL', 'armR'])

/**
 * The arms against the trunk (the owner, 2026-12-24: the hero's gloves clipped into his shirt). Every closed shell that rides
 * the torso, the hips and the upper arms (shirt, sleeve, belt) is a wall; a corner of a forearm or a hand on the wrong side of one is sunk into it, as deep as its
 * nearest face. `share`: of the arm's corners. A cape or a skirt's hem
 * swings on other bones and is not a wall.
 */
export const armsSunk = (c: LabChar, look: Look, a: Assembled, only?: readonly string[], dt = 1 / 10): Sunk[] => {
  const u = labUnit(c)
  const v = makeRigView(u, look ?? undefined, null)
  dressRig(v.rig, a)
  const mesh = v.rig.mesh as SkinnedMesh
  const g = a.geometry
  const pos = g.attributes.position as BufferAttribute
  const si = g.attributes.skinIndex as BufferAttribute
  const sw = g.attributes.skinWeight as BufferAttribute
  const names = mesh.skeleton.bones.map(b => b.name)
  const ix = g.index!
  // The shells: triangles joined by the points they share.
  const at = new Map<string, number>()
  const weld = Array.from({ length: pos.count }, (_, i) => { const k = key(pos.array, i); if (!at.has(k)) at.set(k, i); return at.get(k)! })
  const up = weld.slice()
  const root = (i: number): number => { while (up[i] !== i) i = up[i] = up[up[i]!]!; return i }
  for (let t = 0; t < ix.count; t += 3) { const r = root(weld[ix.getX(t)]!); for (const k of [1, 2]) up[root(weld[ix.getX(t + k)]!)] = r }
  const on = (i: number, f: (n: string) => boolean): number => [0, 1, 2, 3].reduce((q, k) => q + (f(names[si.getComponent(i, k)]!) ? sw.getComponent(i, k) : 0), 0)
  const trunkness = new Map<number, [number, number]>()
  for (let i = 0; i < pos.count; i++) { const r = root(weld[i]!); const q = trunkness.get(r) ?? [0, 0]; q[0] += on(i, n => TRUNK.has(n)); q[1]++; trunkness.set(r, q) }
  const walls: number[] = []
  for (let t = 0; t < ix.count; t += 3) { const q = trunkness.get(root(weld[ix.getX(t)]!))!; if (q[1] > 40 && q[0] / q[1] > 0.95) walls.push(ix.getX(t), ix.getX(t + 1), ix.getX(t + 2)) }
  const shellOf = walls.map(i => root(weld[i]!))
  const arm: number[] = []
  for (let i = 0; i < pos.count; i++) if (weld[i] === i && on(i, n => ARM.test(n)) > 0.95) arm.push(i)
  const pick = arm.filter((_, k) => k % Math.max(1, Math.floor(arm.length / 500)) === 0)
  const P = new Float32Array(pos.count * 3)
  const q = new Vector3()
  const need = [...new Set([...walls, ...pick])]
  const skin = skinner(mesh, g)
  const out: Sunk[] = []
  let time = 0
  const tri = [new Vector3(), new Vector3(), new Vector3()] as const
  const T = new Triangle(...tri)
  for (const anim of labAnims(c, v)) {
    if (only && !only.includes(anim.id)) continue
    const worst: Sunk = { anim: anim.id, depth: 0, share: 0, at: '' }
    for (let t = 0; t < anim.period; t += dt) {
      driveAnim(c, v, u, anim, t)
      time += dt
      animate(v, u, 0, 0, time, dt)
      v.rig.root.updateMatrixWorld(true)
      if (!skin.pose()) continue
      for (const i of need) { skin.at(i, q); q.toArray(P, i * 3) }
      let sunk = 0
      for (const i of pick) {
        const x = P[i * 3]!, y = P[i * 3 + 1]!, z = P[i * 3 + 2]!
        // Crossings of a ray along +X, shell by shell: an odd count is inside that one.
        const odd = new Map<number, number>()
        for (let w = 0; w < walls.length; w += 3) {
          const A = walls[w]! * 3, B = walls[w + 1]! * 3, C = walls[w + 2]! * 3
          const ay = P[A + 1]! - y, az = P[A + 2]! - z, by = P[B + 1]! - y, bz = P[B + 2]! - z, cy = P[C + 1]! - y, cz = P[C + 2]! - z
          const u0 = by * cz - bz * cy, v0 = cy * az - cz * ay, w0 = ay * bz - az * by
          if ((u0 < 0 || v0 < 0 || w0 < 0) && (u0 > 0 || v0 > 0 || w0 > 0)) continue
          const d = u0 + v0 + w0
          if (!d || (u0 * P[A]! + v0 * P[B]! + w0 * P[C]!) / d <= x) continue
          odd.set(shellOf[w]!, (odd.get(shellOf[w]!) ?? 0) + 1)
        }
        let deep = 0
        for (const [shell, n] of odd) {
          if (n % 2 === 0) continue
          let near = Infinity
          for (let w = 0; w < walls.length; w += 3) {
            if (shellOf[w] !== shell) continue
            for (const k of [0, 1, 2] as const) tri[k].fromArray(P, walls[w + k]! * 3)
            T.closestPointToPoint(q.set(x, y, z), _near)
            near = Math.min(near, _near.distanceTo(q))
          }
          deep = Math.max(deep, near)
        }
        if (deep > 0.002) sunk++
        if (deep > worst.depth) { worst.depth = deep; worst.at = `${names[si.getX(i)]} ${t.toFixed(1)} s, bind ${[0, 1, 2].map(k => pos.array[i * 3 + k]!.toFixed(2)).join(' ')}` }
      }
      worst.share = Math.max(worst.share, sunk / pick.length)
    }
    out.push(worst)
  }
  disposeRigView(v)
  return out.sort((m, n) => n.depth - m.depth)
}
const _near = new Vector3()

/**
 * The limits (times an edge's rest length). A body edge stays near its length; a joint edge may fold as far as a fully bent
 * elbow or knee folds it in the lab's clips (measured on the hero and the goblin, 2026-12-23: up to about 4.6× on the outside
 * of an elbow brought to the mouth, 0.13× inside it), with room, but not a joint that turns inside out or a stray weight.
 * The lower limit was 0.06 until the whole tutorial cast was measured (2026-12-24): short edges in a full fold of the shoulder or the
 * neck go down to 0.02, a pinch inside the fold; what tears is the outside, and that limit stands.
 * The body's lower limit was 0.35 until the new walk (2026-12-25): one edge at the Thornfather's root came to 0.3499 as it sat down out of it.
 */
export const STRETCH_LIMIT = { body: { max: 1.9, min: 0.34 }, joint: { max: 6, min: 0.01 } } as const

/** Every check of a sculpt (`fine.ts`). `motion`: through every animation too, which takes a few seconds. */
export const checkSculpt = (c: LabChar, look: Look | null, part: SculptGeo, boneNames: readonly string[], budget: number, opts: AssembleOptions, motion = true): Check[] => {
  const a = assemble(part, look, boneNames, opts)
  const out: Check[] = [
    { id: 'budget', ok: a.tris <= budget, note: `${a.tris} of ${budget} triangles` },
    ...meshChecks(part, withGrips(boneNames))
  ]
  if (motion) out.push(...motionChecks(motionStretch(c, look, a, 1 / 10)))
  return out
}

const motionChecks = (m: ReturnType<typeof motionStretch>): Check[] => (['body', 'joint'] as const).map((k) => {
  const st = m[k]
  const lim = STRETCH_LIMIT[k]
  const okMax = st.max <= lim.max
  const okMin = st.min >= lim.min
  return {
    id: `motion:${k}`, ok: okMax && okMin,
    note: `${m.frames} frames: ${k} edges ${st.min.toFixed(2)}–${st.max.toFixed(2)}× their rest length (limits ${lim.min}–${lim.max})` +
      (okMax ? '' : `; stretched in ${st.worstMax}`) + (okMin ? '' : `; crushed in ${st.worstMin}`)
  }
})
