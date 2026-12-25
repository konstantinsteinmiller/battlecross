import { BufferGeometry, Color, type BufferAttribute, type ShaderMaterial, Float32BufferAttribute, Uint16BufferAttribute, Uint32BufferAttribute } from 'three'
import { outlineMat, OUTLINE_WIDTH, softenCel } from '../cel'
import type { Rig } from '../kit'
import type { Look } from '../rigs/humanoid'
import { addGrips, gripsOf, withGrips, type Grips } from './grips'
import { FACE_PIVOTS, onFace, rebindFace, type FacePivots } from './proportions'
import { PLAIN_LOOK, ROLES, roleColors, type Role } from './roles'
import type { SculptGeo } from './partGeo'

/**
 * ─── Dressing the drawn rig in a sculpt (#300) ───────────────────────────────
 *
 * A sculpted figure (`fine.ts`) becomes one skinned geometry on the drawn rig's own skeleton, so the game's animator moves it
 * exactly as it moves the drawn figure: every bone, clip, spring and squash stays. Per vertex:
 *
 *   colour   the figure's colour for its role, toned by its shade (`roles.ts`); a 'fixed' vertex keeps its own
 *   bones    its bone names looked up in the rig's skeleton (one that names a bone the rig lacks is an error)
 *
 * The triangles go toon, flat, glow; the toon ones but the face's are also the outline hull's (a second geometry sharing the
 * attributes), as `RigBuilder.build` draws a character.
 */

export interface Assembled {
  geometry: BufferGeometry
  outline: BufferGeometry
  tris: number
  missingBones: string[]
  /** Which fists turn with what they hold (`grips.ts`). */
  grips: Grips
  /** From the ground to the top of the head or hair, bind pose (what `dressRig` fits to the drawn figure's). */
  height: number
  /** The face's pivots on this figure's head. */
  pivots?: FacePivots
}

const _c = new Color()

/**
 * A colour (linear) at a painted shade: darks keep their hue and gain saturation (each channel falls by its own power, so the
 * weak ones fall first), lights lean warm. What a brush does with a darker and a lighter mix, rather than a grey veil.
 */
export const paintTone = (c: readonly [number, number, number], shade: number): [number, number, number] => {
  if (shade < 1) {
    const g = 1 + (1 - shade) * 0.32
    return [Math.pow(c[0], g) * shade, Math.pow(c[1], g) * shade, Math.pow(c[2], g) * (shade + (1 - shade) * 0.08)]
  }
  const k = shade - 1
  return [Math.min(1, c[0] * shade + k * 0.04), Math.min(1, c[1] * (1 + k * 0.92) + k * 0.03), Math.min(1, c[2] * (1 + k * 0.92))]
}

/** Bones whose vertices do not count toward a figure's height: what it holds. */
const HELD_BONES = new Set(['weapon', 'offhand', 'gripR', 'gripL', 'strU', 'strL', 'nock'])

/** The height of a body in its bind pose: its highest vertex, nothing it holds counted. */
export const bodyHeight = (g: BufferGeometry, bones: readonly string[]): number => {
  const p = g.attributes.position as BufferAttribute
  const j = g.attributes.skinIndex as BufferAttribute
  let top = 0
  for (let i = 0; i < p.count; i++) if (p.getY(i) > top && !HELD_BONES.has(bones[j.getX(i)] ?? '')) top = p.getY(i)
  return top
}

export interface AssembleOptions {
  /** The colours of the figure's painted sheet, in place of the look's. */
  palette?: Readonly<Partial<Record<Role, string>>>
  /** Where its head has the face's pivots. */
  pivots?: FacePivots
  /** Something is worn over the skull: its bare front gets no ink, which would come through the cloth onto the forehead. */
  covered?: boolean
}

export const assemble = (L: SculptGeo, look: Look | null, boneNames: readonly string[], opts: AssembleOptions = {}): Assembled => {
  const rc = { ...roleColors(look ?? PLAIN_LOOK), ...opts.palette }
  /** A creature has no hands to turn with what they hold. */
  const bones = look ? withGrips(boneNames) : [...boneNames]
  const roleLin = ROLES.map(r => { _c.set(rc[r]); return [_c.r, _c.g, _c.b] as const })
  const boneIx = new Map(bones.map((n, i) => [n, i]))
  const missing = new Set<string>()

  const pos: number[] = []
  const col: number[] = []
  const si: number[] = []
  const sw: number[] = []
  const tri: Array<[number, number, number, number]> = []
  /** Per vertex: whether it is a feature of the face, which never gets ink. */
  const face: boolean[] = []
  const pivots = opts.pivots ?? FACE_PIVOTS

  const nv = L.pos.length / 3
  for (let i = 0; i < nv; i++) {
    const x = L.pos[i * 3]!, y = L.pos[i * 3 + 1]!, z = L.pos[i * 3 + 2]!
    const r = L.role[i]!
    const base = r > 0 && r < roleLin.length ? roleLin[r]! : [L.col[i * 3]!, L.col[i * 3 + 1]!, L.col[i * 3 + 2]!] as const
    pos.push(x, y, z)
    col.push(...paintTone(base, L.shade[i]!))
    face.push(onFace(x, y, z, L.joints[L.joint[i * 4]!]!, pivots, ROLES[r] === 'skin' && !opts.covered))
    for (let k = 0; k < 4; k++) {
      const w = L.weight[i * 4 + k]!
      const name = L.joints[L.joint[i * 4 + k]!]!
      let b = 0
      if (w > 0) {
        const bi = boneIx.get(name)
        if (bi === undefined) missing.add(name)
        else b = bi
      }
      si.push(b)
      sw.push(w > 0 ? w : 0)
    }
  }
  for (let t = 0; t < L.index.length; t += 3) tri.push([L.index[t]!, L.index[t + 1]!, L.index[t + 2]!, L.mat[t / 3]!])

  // Normals: area-weighted (a hard edge has its vertices split already).
  const nor = new Float32Array(nv * 3)
  for (const [a, b, c] of tri) {
    const ax = pos[a * 3]!, ay = pos[a * 3 + 1]!, az = pos[a * 3 + 2]!
    const ux = pos[b * 3]! - ax, uy = pos[b * 3 + 1]! - ay, uz = pos[b * 3 + 2]! - az
    const vx = pos[c * 3]! - ax, vy = pos[c * 3 + 1]! - ay, vz = pos[c * 3 + 2]! - az
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx
    for (const v of [a, b, c]) { nor[v * 3]! += nx; nor[v * 3 + 1]! += ny; nor[v * 3 + 2]! += nz }
  }
  for (let v = 0; v < nv; v++) {
    const l = Math.hypot(nor[v * 3]!, nor[v * 3 + 1]!, nor[v * 3 + 2]!) || 1
    nor[v * 3]! /= l; nor[v * 3 + 1]! /= l; nor[v * 3 + 2]! /= l
  }

  // Triangles in material order: toon (ink outline), flat (no outline), glow.
  const order = [0, 1, 2].flatMap(m => tri.filter(t => t[3] === m))
  const index = new Uint32Array(order.length * 3)
  order.forEach((t, i) => { index[i * 3] = t[0]; index[i * 3 + 1] = t[1]; index[i * 3 + 2] = t[2] })
  const nCel = tri.filter(t => t[3] < 2).length * 3

  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(pos, 3))
  geometry.setAttribute('normal', new Float32BufferAttribute(nor, 3))
  geometry.setAttribute('color', new Float32BufferAttribute(col, 3))
  geometry.setAttribute('skinIndex', new Uint16BufferAttribute(si, 4))
  geometry.setAttribute('skinWeight', new Float32BufferAttribute(sw, 4))
  geometry.setIndex(new Uint32BufferAttribute(index, 1))
  geometry.addGroup(0, nCel, 0)
  if (index.length > nCel) geometry.addGroup(nCel, index.length - nCel, 1)
  geometry.computeBoundingSphere()

  const outline = new BufferGeometry()
  for (const k of ['position', 'skinIndex', 'skinWeight'] as const) outline.setAttribute(k, geometry.attributes[k]!)
  // The hull steps out along its normals: at a hard edge, whose vertices are split, each side would go its own way and the line
  // would break there. So every vertex on one point gets one normal.
  const sum = new Map<string, [number, number, number]>()
  const at = (v: number): string => `${Math.round(pos[v * 3]! * 2e4)},${Math.round(pos[v * 3 + 1]! * 2e4)},${Math.round(pos[v * 3 + 2]! * 2e4)}`
  const keys = Array.from({ length: nv }, (_, v) => at(v))
  for (let v = 0; v < nv; v++) {
    const a = sum.get(keys[v]!) ?? [0, 0, 0]
    a[0] += nor[v * 3]!; a[1] += nor[v * 3 + 1]!; a[2] += nor[v * 3 + 2]!
    sum.set(keys[v]!, a)
  }
  const hull = new Float32Array(nv * 3)
  for (let v = 0; v < nv; v++) {
    const a = sum.get(keys[v]!)!
    const l = Math.hypot(a[0], a[1], a[2]) || 1
    hull[v * 3] = a[0] / l; hull[v * 3 + 1] = a[1] / l; hull[v * 3 + 2] = a[2] / l
  }
  outline.setAttribute('normal', new Float32BufferAttribute(hull, 3))
  // Round the basic head, and never on the face (owner, 2026-12-24): no line round a nose, an eye, a brow, a lip or a tusk.
  const inked = tri.filter(t => t[3] === 0 && !(face[t[0]] || face[t[1]] || face[t[2]]))
  outline.setIndex(new Uint32BufferAttribute(new Uint32Array(inked.flatMap(t => [t[0], t[1], t[2]])), 1))
  outline.boundingSphere = geometry.boundingSphere

  return {
    geometry, outline, tris: order.length, missingBones: [...missing], grips: gripsOf(look ?? PLAIN_LOOK),
    height: bodyHeight(geometry, bones), ...(opts.pivots ? { pivots: opts.pivots } : {})
  }
}

/** How far behind the body its line is drawn (metres): outer contours only, not every lock of hair and finger. */
const INK_BACK = 0.05

/** The ink line round a sculpt: none, half as wide as the drawn cast's (the owner's pick, 2026-12-24), or as wide as theirs. */
export type SculptLine = 'none' | 'thin' | 'full'
export interface DressStyle { line?: SculptLine }

/**
 * Put an assembled body on a rig (a clone: the template's drawn geometry is shared and stays as it is). The skeleton and every
 * bone of the body stay the rig's, so the animator drives it unchanged; only the pivots on the smaller head move
 * (`proportions.ts`), and the fists get a bone each (`grips.ts`). By default it is drawn in the painted style (`art-style.md`):
 * soft light, no inner ink; without a line it has no outline hull either, which would draw every triangle a second time.
 *
 * A sculpt stands exactly as tall as the drawn figure it replaces (owner, 2026-12-24). Its head is smaller and its bones are the
 * same, so rig and body are scaled as one, under the root: the root's own scale stays the animator's.
 */
export const dressRig = (rig: Rig, a: Assembled, style: DressStyle = {}): void => {
  const line = style.line ?? 'none'
  const drawn = bodyHeight(rig.mesh.geometry, rig.mesh.skeleton.bones.map(b => b.name))
  rebindFace(rig, a.pivots)
  addGrips(rig, a.grips)
  rig.mesh.geometry = a.geometry
  rig.mesh.material = [rig.material, rig.glowMaterial]
  const fit = drawn / a.height
  for (const m of [rig.mesh, rig.outline]) m?.scale.multiplyScalar(fit)
  softenCel(rig.material)
  // Many layers lie over each other on a sculpt: see-through (a ghost, stealth), what is inside would be drawn over the face.
  rig.material.userData.ownDepth = true
  if (rig.material.transparent) rig.material.depthWrite = true
  if (rig.outline && line !== 'none') {
    rig.outline.geometry = a.outline
    const w = ((rig.outline.material as ShaderMaterial).uniforms.uThickness?.value as number | undefined) ?? OUTLINE_WIDTH
    rig.outline.material = outlineMat(line === 'thin' ? w / 2 : w, undefined, false, INK_BACK)
  } else if (rig.outline) {
    // Gone, not hidden: the animator shows the hull again every frame a body is solid.
    if (rig.outline.skeleton !== rig.mesh.skeleton) rig.outline.skeleton.dispose()
    rig.outline.removeFromParent()
    rig.outline = null
  }
  rig.tris = a.tris
}
