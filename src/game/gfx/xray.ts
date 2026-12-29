import {
  AlwaysStencilFunc, BackSide, EqualStencilFunc, Group, Mesh, MeshBasicMaterial, ReplaceStencilOp, Scene, SkinnedMesh, ZeroStencilOp,
  type Camera, type Material, type Object3D, type StencilFunc, type StencilOp, type WebGLRenderer
} from 'three'
import type { Slice } from '../engine/slicer'
import { plainKeeper, skinnedKeeper, warmPrograms } from './keepers'

/**
 * ─── Seen through what covers them (#playtest-weakspots #5) ──────────────────
 *
 * The hero, the foe he is fighting and a boss are drawn as a flat tinted silhouette wherever something else (a canopy, a rock,
 * a treant, a gate's beam, a boss's bulk) stands between them and the camera, and nowhere else: the playtesters lost the hero
 * under the Bore Mole and behind rocks, and took hits from foes they could not see.
 *
 * Each body has a stand-in in a scene of its own: a mesh that shares its geometry (and its skeleton) and copies its place every
 * frame. After the frame is drawn, three passes over the stand-ins work in the stencil buffer only:
 *   1. the whole silhouette is marked (no depth test);
 *   2. the parts the frame shows are unmarked (depth test against the frame: those are the body itself, seen);
 *   3. what is still marked is tinted, once.
 * An arm behind the hero's own back is unmarked by the back in pass 2, so nobody is tinted over himself. The hero's bodies and
 * the foes' have their own stencil bits, and a foe is never tinted over the hero where he is seen: a boss behind him stays behind.
 */

/** The stencil bits: the hero's side hidden, the foes' hidden, and the hero's side seen. */
const ALLY_HID = 1
const FOE_HID = 2
const ALLY_SEEN = 4

export type XrayKind = 'ally' | 'foe'

const pass = (o: { ref: number; write: number; func?: StencilFunc; mask?: number; op?: StencilOp; color?: string; depth?: boolean; offset?: boolean; opacity?: number }): MeshBasicMaterial => {
  const m = new MeshBasicMaterial({ color: o.color ?? '#ffffff', transparent: !!o.color, opacity: o.color ? (o.opacity ?? 0.55) : 1, depthWrite: false, depthTest: !!o.depth, fog: false })
  m.colorWrite = !!o.color
  m.stencilWrite = true
  m.stencilRef = o.ref
  m.stencilWriteMask = o.write
  m.stencilFunc = o.func ?? AlwaysStencilFunc
  m.stencilFuncMask = o.mask ?? 0xff
  m.stencilZPass = o.op ?? ReplaceStencilOp
  // The seen parts are the frame's own pixels at (almost) the same depth: a nudge toward the camera keeps them from flickering.
  if (o.offset) { m.polygonOffset = true; m.polygonOffsetFactor = -1; m.polygonOffsetUnits = -4 }
  return m
}

/** The passes' materials: one set for the page, so their programs outlive every place (`gfx/keepers.ts`, #312). */
const MATS: Readonly<Record<XrayKind, readonly [Material, Material, Material]>> = {
  ally: [
    pass({ ref: ALLY_HID, write: ALLY_HID }),
    pass({ ref: ALLY_SEEN, write: ALLY_HID | ALLY_SEEN, depth: true, offset: true }),
    // The hero's own silhouette is the strongest (#playtest-weakspots round 2 #3: at 0.55 it was lost in Tusker's brown hide).
    pass({ ref: ALLY_HID, write: ALLY_HID, func: EqualStencilFunc, mask: ALLY_HID, op: ZeroStencilOp, color: '#ffe27a', opacity: 0.78 })
  ],
  foe: [
    pass({ ref: FOE_HID, write: FOE_HID }),
    pass({ ref: 0, write: FOE_HID, depth: true, offset: true }),
    pass({ ref: FOE_HID, write: FOE_HID, func: EqualStencilFunc, mask: FOE_HID | ALLY_SEEN, op: ZeroStencilOp, color: '#ff5a4e' })
  ]
}

/** Every pass on a rig and on a plain mesh (a chest), compiled before the first frame that needs one. */
export const warmXray = async (r: WebGLRenderer, camera: Camera, slice: Slice): Promise<void> => {
  const scene = new Scene(), root = new Group()
  for (const set of Object.values(MATS)) for (const m of set) root.add(skinnedKeeper(m), plainKeeper(m))
  await warmPrograms(r, root, camera, scene, slice)
  for (const o of root.children) (o as Mesh).geometry.dispose()
}

interface Proxy { src: Mesh; dst: Mesh }

export class Xray {
  private readonly scenes: Record<XrayKind, Scene> = { ally: new Scene(), foe: new Scene() }
  /** The bodies drawn this frame, by their root, and their stand-ins. */
  private readonly held = new Map<Object3D, { kind: XrayKind; proxies: Proxy[]; seen: boolean }>()

  constructor() {
    for (const s of Object.values(this.scenes)) s.matrixWorldAutoUpdate = false
  }

  /** Mark the bodies to draw this frame (call `begin`, then `add` for each, then `render`). */
  begin(): void {
    for (const h of this.held.values()) h.seen = false
  }

  add(root: Object3D, kind: XrayKind): void {
    let h = this.held.get(root)
    if (!h || h.kind !== kind) {
      if (h) this.drop(root)
      h = { kind, proxies: this.proxiesOf(root, kind), seen: true }
      this.held.set(root, h)
    }
    h.seen = true
  }

  /** The passes, over the frame just drawn (its depth still in the buffer). Bodies not added since `begin` are let go. */
  render(r: WebGLRenderer, camera: Camera): void {
    for (const [root, h] of this.held) if (!h.seen) this.drop(root)
    if (!this.held.size) return
    const any: Record<XrayKind, boolean> = { ally: false, foe: false }
    for (const [root, h] of this.held) {
      const on = shown(root)
      for (const p of h.proxies) {
        const vis = on && shown(p.src, root)
        p.dst.visible = vis
        if (!vis) continue
        any[h.kind] = true
        p.dst.matrixWorld.copy(p.src.matrixWorld)
        if (p.src instanceof SkinnedMesh) (p.dst as SkinnedMesh).bindMatrixInverse.copy(p.src.bindMatrixInverse)
      }
    }
    const kinds: XrayKind[] = ['ally', 'foe']
    for (let k = 0; k < 3; k++) {
      for (const kind of kinds) {
        if (!any[kind]) continue
        const s = this.scenes[kind]
        s.overrideMaterial = MATS[kind][k]!
        r.render(s, camera)
      }
    }
  }

  dispose(): void {
    for (const root of [...this.held.keys()]) this.drop(root)
  }

  private proxiesOf(root: Object3D, kind: XrayKind): Proxy[] {
    const out: Proxy[] = []
    root.traverse((o) => {
      const m = o as Mesh
      if (!m.isMesh) return
      // Not the ink hull round a body (drawn on its back faces), nor a glow or anything see-through. A body drawn in groups (a
      // material per group, as the rigs are) is taken whole when any of its groups is solid: the stand-in draws the whole geometry.
      const mat = m.material as Material | Material[]
      const mats = Array.isArray(mat) ? mat : [mat]
      if (!mats.some(q => q.side !== BackSide && !q.transparent)) return
      let dst: Mesh
      if (m instanceof SkinnedMesh) {
        const s = new SkinnedMesh(m.geometry, MATS[kind][0])
        s.bindMode = m.bindMode
        s.bind(m.skeleton, m.bindMatrix)
        s.boundingSphere = m.boundingSphere
        dst = s
      } else dst = new Mesh(m.geometry, MATS[kind][0])
      dst.matrixAutoUpdate = false
      dst.matrixWorldAutoUpdate = false
      dst.frustumCulled = false
      this.scenes[kind].add(dst)
      out.push({ src: m, dst })
    })
    return out
  }

  private drop(root: Object3D): void {
    const h = this.held.get(root)
    if (!h) return
    for (const p of h.proxies) this.scenes[h.kind].remove(p.dst)
    this.held.delete(root)
  }
}

/** Is it drawn: itself and every parent up to `top` (or the scene) visible. */
const shown = (o: Object3D, top?: Object3D): boolean => {
  for (let p: Object3D | null = o; p; p = p.parent) {
    if (!p.visible) return false
    if (p === top) return true
  }
  return true
}

/** For tests: the stencil bits. */
export const XRAY_BITS = { ALLY_HID, FOE_HID, ALLY_SEEN } as const
