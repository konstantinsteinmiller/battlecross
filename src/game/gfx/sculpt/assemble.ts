import { BufferAttribute, BufferGeometry, Color, type ShaderMaterial } from 'three'
import { OUTLINE_WIDTH, sculptLine, softenCel } from '../cel'
import { fitBody, type Lump } from '../cloth/bodyFit'
import { CLOTH_BONES, clothCape, type CapeNet } from '../cloth/capeGeo'
import { addCape } from '../cloth/capeSim'
import type { Rig } from '../kit'
import type { Look } from '../rigs/humanoid'
import { shareOut } from '../rigs/quadRig'
import { shareSpider } from '../rigs/spiderRig'
import { shareDragon } from '../rigs/dragonRig'
import { repeatHeads } from '../rigs/hydraRig'
import { shareFlyer } from '../rigs/flyerRig'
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
  /** Its cape's net (#302), and the body it lies on, measured on the first rig that wears it (the bones' places are the rig's). */
  cape?: { net: CapeNet; bones: number; body: (rig: Rig) => readonly Lump[] }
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
  const known = heights.get(g)
  if (known !== undefined) return known
  const p = g.attributes.position as BufferAttribute
  const j = g.attributes.skinIndex as BufferAttribute
  const held = bones.map(b => HELD_BONES.has(b))
  let top = 0
  for (let i = 0; i < p.count; i++) if (p.getY(i) > top && !held[j.getX(i)]) top = p.getY(i)
  heights.set(g, top)
  return top
}
/** (Every clone of a rig asks: the geometry is the template's, and stays as it is.) */
const heights = new WeakMap<BufferGeometry, number>()

export interface AssembleOptions {
  /** The colours of the figure's painted sheet, in place of the look's. */
  palette?: Readonly<Partial<Record<Role, string>>>
  /** Where its head has the face's pivots. */
  pivots?: FacePivots
  /** Something is worn over the skull: its bare front gets no ink, which would come through the cloth onto the forehead. */
  covered?: boolean
  /** Its cape is cloth (`cloth/flag.ts` says whether, in the game); else it hangs on the rig's two cape bones. */
  cape?: boolean
}

/** Every vector of a list to length one. */
const unit = (a: Float32Array): void => {
  for (let i = 0; i < a.length; i += 3) {
    const l = Math.sqrt(a[i]! * a[i]! + a[i + 1]! * a[i + 1]! + a[i + 2]! * a[i + 2]!) || 1
    a[i]! /= l; a[i + 1]! /= l; a[i + 2]! /= l
  }
}

export const assemble = (src: SculptGeo, look: Look | null, boneNames: readonly string[], opts: AssembleOptions = {}): Assembled => {
  const rc = { ...roleColors(look ?? PLAIN_LOOK), ...opts.palette }
  /** A creature has no hands to turn with what they hold. (By its bones, not by its look: without the grips a fist would hang on the
   *  root, over the hand while he stands and left in the air when he falls.) */
  const bones = boneNames.includes('handR') ? withGrips(boneNames) : [...boneNames]
  // A cape of cloth is bound to a net of its own bones, after all the others.
  const cloth = look && opts.cape ? clothCape(src) : null
  // The Hydra's one modelled neck, on every socket it has.
  const L = cloth?.geo ?? (boneNames.includes('socket_1') ? repeatHeads(src) : src)
  const capeAt = bones.length
  if (cloth) bones.push(...CLOTH_BONES)
  const roleLin = ROLES.map(r => { _c.set(rc[r]); return [_c.r, _c.g, _c.b] as const })
  const boneIx = new Map(bones.map((n, i) => [n, i]))
  const missing = new Set<string>()

  const pivots = opts.pivots ?? FACE_PIVOTS
  const nv = L.pos.length / 3
  const nt = L.index.length / 3
  // (Typed arrays throughout: a level dresses some thirty characters while it loads, on a phone.)
  const pos = L.pos.slice()
  const col = new Float32Array(nv * 3)
  const si = new Uint16Array(nv * 4)
  const sw = new Float32Array(nv * 4)
  /** Per vertex: whether it is a feature of the face, which never gets ink. */
  const face = new Uint8Array(nv)
  const at = L.joints.map(n => boneIx.get(n) ?? -1)
  for (let i = 0; i < nv; i++) {
    const r = L.role[i]!
    const base = r > 0 && r < roleLin.length ? roleLin[r]! : [L.col[i * 3]!, L.col[i * 3 + 1]!, L.col[i * 3 + 2]!] as const
    col.set(paintTone(base, L.shade[i]!), i * 3)
    if (onFace(pos[i * 3]!, pos[i * 3 + 1]!, pos[i * 3 + 2]!, L.joints[L.joint[i * 4]!]!, pivots, ROLES[r] === 'skin' && !opts.covered)) face[i] = 1
    for (let k = i * 4; k < i * 4 + 4; k++) {
      const w = L.weight[k]!
      if (!(w > 0)) continue
      const b = at[L.joint[k]!]!
      if (b < 0) missing.add(L.joints[L.joint[k]!]!)
      else si[k] = b
      sw[k] = w
    }
  }

  // Normals: area-weighted (a hard edge has its vertices split already).
  const nor = new Float32Array(nv * 3)
  const ix = L.index
  for (let t = 0; t < nt * 3; t += 3) {
    const a = ix[t]! * 3, b = ix[t + 1]! * 3, c = ix[t + 2]! * 3
    const ax = pos[a]!, ay = pos[a + 1]!, az = pos[a + 2]!
    const ux = pos[b]! - ax, uy = pos[b + 1]! - ay, uz = pos[b + 2]! - az
    const vx = pos[c]! - ax, vy = pos[c + 1]! - ay, vz = pos[c + 2]! - az
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx
    nor[a]! += nx; nor[a + 1]! += ny; nor[a + 2]! += nz
    nor[b]! += nx; nor[b + 1]! += ny; nor[b + 2]! += nz
    nor[c]! += nx; nor[c + 1]! += ny; nor[c + 2]! += nz
  }
  unit(nor)

  // Triangles in material order: toon (ink outline), flat (no outline), glow. Round the basic head, and never on the face (owner,
  // 2026-12-24), the toon ones are inked: no line round a nose, an eye, a brow, a lip or a tusk.
  const index = new Uint32Array(nt * 3)
  const inked = new Uint32Array(nt * 3)
  let n = 0, nCel = 0, nInk = 0
  for (let m = 0; m < 3; m++) {
    for (let t = 0; t < nt; t++) {
      if (L.mat[t] !== m) continue
      const a = ix[t * 3]!, b = ix[t * 3 + 1]!, c = ix[t * 3 + 2]!
      index[n++] = a; index[n++] = b; index[n++] = c
      if (m === 0 && !(face[a] || face[b] || face[c])) { inked[nInk++] = a; inked[nInk++] = b; inked[nInk++] = c }
    }
    if (m === 1) nCel = n
  }

  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new BufferAttribute(pos, 3))
  geometry.setAttribute('normal', new BufferAttribute(nor, 3))
  geometry.setAttribute('color', new BufferAttribute(col, 3))
  geometry.setAttribute('skinIndex', new BufferAttribute(si, 4))
  geometry.setAttribute('skinWeight', new BufferAttribute(sw, 4))
  geometry.setIndex(new BufferAttribute(nv > 65535 ? index : new Uint16Array(index), 1))
  geometry.addGroup(0, nCel, 0)
  if (n > nCel) geometry.addGroup(nCel, n - nCel, 1)
  geometry.computeBoundingSphere()

  const outline = new BufferGeometry()
  for (const k of ['position', 'skinIndex', 'skinWeight'] as const) outline.setAttribute(k, geometry.attributes[k]!)
  // The hull steps out along its normals: at a hard edge, whose vertices are split, each side would go its own way and the line
  // would break there. So every vertex on one point gets one normal.
  const first = new Map<number, number>()
  const twin = new Uint32Array(nv)
  const hull = new Float32Array(nv * 3)
  for (let v = 0; v < nv; v++) {
    const key = ((Math.round(pos[v * 3]! * 2e4) + 65536) * 131072 + Math.round(pos[v * 3 + 1]! * 2e4) + 65536) * 131072 + Math.round(pos[v * 3 + 2]! * 2e4) + 65536
    let f = first.get(key)
    if (f === undefined) first.set(key, f = v)
    twin[v] = f
    for (let k = 0; k < 3; k++) hull[f * 3 + k]! += nor[v * 3 + k]!
  }
  unit(hull)
  for (let v = 0; v < nv; v++) if (twin[v] !== v) for (let k = 0; k < 3; k++) hull[v * 3 + k] = hull[twin[v]! * 3 + k]!
  outline.setAttribute('normal', new BufferAttribute(hull, 3))
  outline.setIndex(new BufferAttribute(nv > 65535 ? inked.slice(0, nInk) : new Uint16Array(inked.subarray(0, nInk)), 1))
  outline.boundingSphere = geometry.boundingSphere

  let lumps: readonly Lump[] | null = null
  const cape = cloth && {
    net: cloth.net, bones: capeAt,
    body: (rig: Rig) => lumps ??= fitBody(src, new Map(rig.mesh.skeleton.bones.map((b, i) => [b.name, rig.mesh.skeleton.boneInverses[i]!])), look?.off === 'shield')
  }

  return {
    ...(cape ? { cape } : {}),
    geometry, outline, tris: n / 3, missingBones: [...missing], grips: gripsOf(look ?? PLAIN_LOOK),
    height: bodyHeight(geometry, bones), ...(opts.pivots ? { pivots: opts.pivots } : {})
  }
}

/** The ink line round a sculpt: none, half as wide as the drawn cast's (the owner's pick, 2026-12-24), or as wide as theirs. */
export type SculptLine = 'none' | 'thin' | 'full'
export interface DressStyle { line?: SculptLine }

/** The animals' sculpts whose skin is shared out among the joints already (one sculpt is worn by many rigs). */
const jointed = new WeakSet<Assembled>()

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
  if (a.cape) {
    if (rig.mesh.skeleton.bones.length !== a.cape.bones) throw new Error('[sculpt] a cape on another skeleton than it was bound to')
    addCape(rig, a.cape.net, a.cape.body(rig))
  }
  // An animal's sculpt was made for legs of one bone: shared out among its joints, once (the ink hull has the same skin).
  if ((rig.quad || rig.spider || rig.flyer || rig.dragon) && !jointed.has(a)) {
    jointed.add(a)
    if (rig.quad) shareOut(a.geometry, rig.mesh.skeleton.bones, rig.quad)
    if (rig.spider) shareSpider(a.geometry, rig.mesh.skeleton.bones, rig.spider)
    if (rig.flyer) shareFlyer(a.geometry, rig.mesh.skeleton.bones, rig.flyer)
    if (rig.dragon) shareDragon(a.geometry, rig.mesh.skeleton.bones, rig.dragon)
  }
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
    rig.outline.material = sculptLine(w, line === 'full')
  } else if (rig.outline) {
    // Gone, not hidden: the animator shows the hull again every frame a body is solid.
    if (rig.outline.skeleton !== rig.mesh.skeleton) rig.outline.skeleton.dispose()
    rig.outline.removeFromParent()
    rig.outline = null
  }
  rig.tris = a.tris
}
