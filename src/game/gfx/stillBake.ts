import {
  BackSide, Box3, BufferAttribute, BufferGeometry, Color, FrontSide, Group, Matrix3, Matrix4, Mesh, Sphere, Vector3,
  type InstancedMesh, type InterleavedBufferAttribute, type Material, type Object3D
} from 'three'
import { stillTarget } from './cel'
import { knowBox, markStill } from './cull'
import type { Slice } from '../engine/slicer'
import { CAM_PITCH } from '../engine/camera'

/**
 * ─── One draw per kind of surface per stretch of the world (roadmap #151) ────
 *
 * The builders lay a place out piece by piece: an InstancedMesh per scenery
 * shape per 15 m tile (and its outline), the level props, the ground and the
 * town's quarters in tiles of their own, each culled by its box. Every one of
 * those is a draw call, and a frame in a zone drew ~50 of them for the still
 * world alone.
 *
 * Once the place is built (downstream of every placement, so the builders and
 * the map generation stay as they are), this takes every mesh its builder
 * marked still (`markStill`) and BAKES it: each instance's matrix is applied
 * to its vertices in world space and everything that shades alike is merged,
 * gathered into BAKE_TILE squares by where each WHOLE piece's centre lies (an
 * instance, or a builder's own tile of ground / props / a town quarter): no
 * piece is split, so a tile's box is its pieces' boxes. What stays apart,
 * and why:
 *
 *   • the cel-lit surfaces: ONE material (`celStill`) whether a piece opens
 *     round the hero and sinks into the haze (scenery) or not (props, houses):
 *     a per-vertex flag (`aStill`) chooses;
 *   • the scenery's outline hulls: their own material, because the effects
 *     ladder switches them off as one (`setSceneryOutlines`); the props' and
 *     houses' hulls are another (always drawn); a hull is back faces, so it can
 *     never share a draw with the front faces it outlines;
 *   • the glowing parts: unlit, another shader;
 *   • the ground and the land beyond (the detail map, the relief shading);
 *   • water / lava: its own animated shader;
 *   • anything blended (decals, mist): never merged (sorted per object, and a
 *     merge would change what blends over what).
 *
 * The game's camera never turns (`engine/camera.ts`), so a lit face that points away from every view it can have, and a hull's face
 * that points at all of them, is never drawn: the bake leaves those out (`UNSEEN`, 2026-12-26), about a third of them. A place whose
 * film swings the camera round (the wagon chase) is baked whole (`whole`).
 *
 * The pixels are the builders' own: the same triangles in the same world
 * places with the same shading (`tests/game/stillBake.test.ts` checks the
 * world triangles of a built zone are kept one for one, so the z-fight guard,
 * which runs on the builders' output, still covers what is drawn).
 */

/** Side of a baked tile, metres (the trade-off is measured in `PERF-LEDGER.md`). */
export const BAKE_TILE = 7.5

type Attr = BufferAttribute | InterleavedBufferAttribute

interface Source {
  mesh: Mesh
  order: number
  see: number
  fog: number
  tint: Color | null
  hull: boolean
}

/**
 * Numbers written one after another into typed memory that doubles when it is full. (Plain arrays turned into typed ones at the end
 * were one step of 200-700 ms that no slice could divide: the longest hiccup of every level, #312.)
 */
class Floats {
  a = new Float32Array(3072)
  n = 0
  room(k: number): Float32Array {
    if (this.n + k > this.a.length) { const b = new Float32Array(this.a.length * 2); b.set(this.a); this.a = b }
    return this.a
  }
}
class Ints {
  a = new Uint32Array(3072)
  n = 0
  tri(a: number, b: number, c: number): void {
    if (this.n + 3 > this.a.length) { const q = new Uint32Array(this.a.length * 2); q.set(this.a); this.a = q }
    this.a[this.n++] = a; this.a[this.n++] = b; this.a[this.n++] = c
  }
}

interface Bucket {
  /** attribute name → values */
  data: Map<string, Floats>
  idx: Ints
  verts: number
  order: number
  /** What it reaches, in world space. */
  box: Box3
}

const IDENTITY = new Matrix4()

/** An attribute's values one after another as floats: its own memory, or (interleaved, normalised) read out once. */
const floats = (a: Attr, known: Map<Attr, ArrayLike<number>>): ArrayLike<number> => {
  const own = a as BufferAttribute
  if (own.isBufferAttribute && !own.normalized && own.array instanceof Float32Array) return own.array
  let f = known.get(a)
  if (!f) {
    const out = new Float32Array(a.count * a.itemSize)
    for (let i = 0; i < a.count; i++) for (let k = 0; k < a.itemSize; k++) out[i * a.itemSize + k] = a.getComponent(i, k)
    known.set(a, f = out)
  }
  return f
}

/** Visible as far as its parents go? */
const shown = (o: Object3D): boolean => {
  for (let q: Object3D | null = o; q; q = q.parent) if (!q.visible) return false
  return true
}

/**
 * The corners of every view the game's camera can have, as directions from the eye: `CAM_PITCH` down, its half height a little over
 * `CAM_FOV`'s, its half width that of a 32:9 screen. What none of the four sees, no pixel's ray sees (each is a mix of the four).
 */
const VIEW_V = 0.3
const VIEW_H = 0.97
export const VIEW_RAYS: ReadonlyArray<readonly [number, number, number]> = ([[-1, -1], [1, -1], [-1, 1], [1, 1]] as const).map(([a, b]) => {
  const s = Math.sin(CAM_PITCH), c = Math.cos(CAM_PITCH)
  // Forward (0, -s, -c), up (0, c, -s), right (1, 0, 0).
  const x = a * VIEW_H, y = -s + b * VIEW_V * c, z = -c - b * VIEW_V * s
  const l = Math.hypot(x, y, z)
  return [x / l, y / l, z / l] as const
})
/** How far past edge-on a face must lie to be left out (sine): the hulls' push and the float32 maths never bring it back. */
const UNSEEN = 0.02
const UNSEEN_HULL = 0.12

/** Does a face with this normal (its length times the sine in `need`) point away from every view? */
const hidden = (nx: number, ny: number, nz: number, need: number): boolean => {
  for (const r of VIEW_RAYS) if (nx * r[0] + ny * r[1] + nz * r[2] <= need) return false
  return true
}

const ITEM: Record<string, number> = { position: 3, normal: 3, color: 3, uv: 2 }

export class StillBake {
  readonly root = new Group()
  private owned: BufferGeometry[] = []
  /** The pieces taken out of the scene (their builders still own and free their geometry). */
  private taken: Mesh[] = []
  /** Draws made, and meshes they replaced (for the ledger and tests). */
  made = 0
  /** Triangles left out because no view of the game's camera can see them. */
  unseen = 0
  replaced = 0

  /**
   * Bake every still mesh under `scene` into tiles of `tile` metres
   * (Infinity: one mesh per kind for the whole place). `whole`: faces the usual view never sees are kept too.
   */
  async bake(scene: Object3D, tile = BAKE_TILE, slice: Slice = () => {}, beforeSwap?: (root: Group) => Promise<void>, whole = false): Promise<void> {
    scene.updateMatrixWorld(true)
    // (Its own, not the module's: it waits between two pieces, and another place's bake may begin meanwhile.)
    const _m = new Matrix4(), _inst = new Matrix4(), _n = new Matrix3()
    const read = new Map<Attr, ArrayLike<number>>()
    const classes = new Map<Material, { known: boolean; sources: Source[] }>()
    scene.traverse((o) => {
      const mesh = o as Mesh
      if (!mesh.isMesh || !mesh.userData.stillCull || mesh.parent === this.root) return
      const mat = mesh.material as Material
      if (Array.isArray(mat) || mat.transparent || !shown(mesh)) return
      const geo = mesh.geometry
      if (geo.groups.length > 1 || Object.keys(geo.morphAttributes).length) return
      const inst = (mesh as InstancedMesh).isInstancedMesh ? (mesh as InstancedMesh) : null
      if (inst?.instanceColor) return
      const t = stillTarget(mat)
      let target: Material
      if (t) target = t.mat
      else {
        // A material this file does not know (the ground's, the water's): its
        // shader may read the object's own space, so only meshes already in
        // world space are merged, each kind with its own.
        if (inst || !mesh.matrixWorld.equals(IDENTITY)) return
        target = mat
      }
      let cls = classes.get(target)
      if (!cls) classes.set(target, (cls = { known: !!t, sources: [] }))
      cls.sources.push({ mesh, order: mesh.renderOrder, see: t?.see ?? 0, fog: t?.fog ?? 0, tint: t?.tint ?? null, hull: t?.hull ?? false })
    })

    for (const [mat, { known, sources }] of classes) {
      // Earlier draws first inside the merged one too (the land sheet under the ground).
      sources.sort((a, b) => a.order - b.order)
      const names = new Set<string>()
      for (const s of sources) for (const n of Object.keys(s.mesh.geometry.attributes)) names.add(n)
      if (known) {
        // The cel / hull / glow shaders read these and no more.
        for (const n of [...names]) if (n !== 'position' && n !== 'normal' && n !== 'color') names.delete(n)
        names.add('color')
        if ((mat as { defines?: Record<string, string> }).defines?.STILL !== undefined) names.add('aStill')
      }
      const sizes = new Map<string, number>()
      for (const n of names) {
        let size = n === 'aStill' ? 3 : ITEM[n] ?? 0
        for (const s of sources) {
          const a = s.mesh.geometry.getAttribute(n) as Attr | undefined
          if (a) { size = a.itemSize; break }
        }
        sizes.set(n, size)
      }
      // Which way a face must point to be left out: 1 away from every view (lit faces), -1 at all of them (a hull's), 0 none.
      const shed = whole || !known || (mat.side !== FrontSide && mat.side !== BackSide) ? 0 : mat.side === FrontSide ? 1 : -1
      const least = shed < 0 ? UNSEEN_HULL : UNSEEN
      const buckets = new Map<number, Bucket>()
      const bucketOf = (key: number, order: number): Bucket => {
        let b = buckets.get(key)
        if (!b) {
          b = { data: new Map([...names].map(n => [n, new Floats()])), idx: new Ints(), verts: 0, order, box: new Box3() }
          buckets.set(key, b)
        }
        return b
      }
      let work = 0
      let pieces = 0
      for (const s of sources) {
        const geo = s.mesh.geometry
        const pos = geo.getAttribute('position') as Attr
        const P = floats(pos, read), ps = pos.itemSize
        const I = geo.getIndex()?.array ?? null
        const tris = I ? geo.getIndex()!.count : pos.count
        const inst = (s.mesh as InstancedMesh).isInstancedMesh ? (s.mesh as InstancedMesh) : null
        const count = inst ? inst.count : 1
        const attrs = [...names].map((n) => {
          const a = geo.getAttribute(n) as Attr | undefined
          return { n, a: a ? floats(a, read) : null, own: a?.itemSize ?? 0, size: sizes.get(n)! }
        })
        for (let i = 0; i < count; i++) {
          if (inst) {
            inst.getMatrixAt(i, _inst)
            _m.multiplyMatrices(s.mesh.matrixWorld, _inst)
          } else _m.copy(s.mesh.matrixWorld)
          _n.getNormalMatrix(_m)
          const flip = _m.determinant() < 0
          const scale = _m.getMaxScaleOnAxis()
          const e = _m.elements
          const ne = _n.elements
          // This instance's vertices as written into each bucket.
          const remaps = new Map<Bucket, Int32Array>()
          const vert = (b: Bucket, v: number): number => {
            let r = remaps.get(b)
            if (!r) remaps.set(b, (r = new Int32Array(pos.count).fill(-1)))
            const hit = r[v]!
            if (hit >= 0) return hit
            for (const { n, a, own, size } of attrs) {
              const f = b.data.get(n)!, o = f.room(size), k = f.n
              f.n += size
              if (n === 'position') {
                const x = P[v * ps]!, y = P[v * ps + 1]!, z = P[v * ps + 2]!
                const wx = o[k] = e[0]! * x + e[4]! * y + e[8]! * z + e[12]!
                const wy = o[k + 1] = e[1]! * x + e[5]! * y + e[9]! * z + e[13]!
                const wz = o[k + 2] = e[2]! * x + e[6]! * y + e[10]! * z + e[14]!
                const lo = b.box.min, hi = b.box.max
                if (wx < lo.x) lo.x = wx
                if (wx > hi.x) hi.x = wx
                if (wy < lo.y) lo.y = wy
                if (wy > hi.y) hi.y = wy
                if (wz < lo.z) lo.z = wz
                if (wz > hi.z) hi.z = wz
              } else if (n === 'normal' && a) {
                const x = a[v * own]!, y = a[v * own + 1]!, z = a[v * own + 2]!
                const nx = ne[0]! * x + ne[3]! * y + ne[6]! * z
                const ny = ne[1]! * x + ne[4]! * y + ne[7]! * z
                const nz = ne[2]! * x + ne[5]! * y + ne[8]! * z
                const l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1
                o[k] = nx / l; o[k + 1] = ny / l; o[k + 2] = nz / l
              } else if (n === 'aStill') { o[k] = s.see; o[k + 1] = s.fog; o[k + 2] = s.hull ? scale : 1 } else if (n === 'color' && (s.tint || !a)) {
                const c = s.tint
                o[k] = c ? c.r : 1; o[k + 1] = c ? c.g : 1; o[k + 2] = c ? c.b : 1
              } else if (a) for (let q = 0; q < size; q++) o[k + q] = a[v * own + q]!
            }
            r[v] = b.verts
            return b.verts++
          }
          // A WHOLE piece goes to the tile its centre lies in (an instance: its
          // origin; a builder's tile: the middle of what it draws), so a tile's
          // box is never wider than its pieces' and none is split in two.
          let cx: number, cz: number, span: number
          if (inst) {
            cx = e[12]!
            cz = e[14]!
            if (!geo.boundingSphere) geo.computeBoundingSphere()
            span = geo.boundingSphere!.radius * 2 * scale
          } else {
            let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity
            for (let t = 0; t < tris; t++) {
              if ((t & 16383) === 16383) { const p = slice(); if (p) await p }
              const v = I ? I[t]! : t
              const x = P[v * ps]!, y = P[v * ps + 1]!, z = P[v * ps + 2]!
              const wx = e[0]! * x + e[4]! * y + e[8]! * z + e[12]!
              const wz = e[2]! * x + e[6]! * y + e[10]! * z + e[14]!
              if (wx < x0) x0 = wx
              if (wx > x1) x1 = wx
              if (wz < z0) z0 = wz
              if (wz > z1) z1 = wz
            }
            cx = (x0 + x1) / 2
            cz = (z0 + z1) / 2
            span = Math.max(x1 - x0, z1 - z0)
          }
          // A piece wider than a tile (a builder's 30 m ground tile, the land
          // sheet, a town quarter) stays a draw of its own, its box as it was:
          // gathered with others it draws them all whenever its far corner is
          // in view (measured: Sunford +40 % triangles at the start).
          const key = !Number.isFinite(tile) ? 0 : span > tile ? -1 - pieces++ : (Math.floor(cz / tile) + 2048) * 4096 + Math.floor(cx / tile) + 2048
          const bk = bucketOf(key, s.order)
          const wx = (v: number): number => e[0]! * P[v * ps]! + e[4]! * P[v * ps + 1]! + e[8]! * P[v * ps + 2]!
          const wy = (v: number): number => e[1]! * P[v * ps]! + e[5]! * P[v * ps + 1]! + e[9]! * P[v * ps + 2]!
          const wz = (v: number): number => e[2]! * P[v * ps]! + e[6]! * P[v * ps + 1]! + e[10]! * P[v * ps + 2]!
          for (let t = 0; t + 2 < tris; t += 3) {
            work += 3
            if (work > 3000) { work = 0; const p = slice(); if (p) await p }
            const a = I ? I[t]! : t
            const b = I ? I[t + 1]! : t + 1
            const c = I ? I[t + 2]! : t + 2
            if (shed) {
              const ax = wx(a), ay = wy(a), az = wz(a)
              const ux = wx(b) - ax, uy = wy(b) - ay, uz = wz(b) - az
              const vx = wx(c) - ax, vy = wy(c) - ay, vz = wz(c) - az
              const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx
              const way = flip ? -shed : shed
              const need = Math.sqrt(nx * nx + ny * ny + nz * nz) * least
              if (need > 0 && hidden(nx * way, ny * way, nz * way, need)) { this.unseen++; continue }
            }
            const ia = vert(bk, a)
            const ib = vert(bk, b)
            const ic = vert(bk, c)
            if (flip) bk.idx.tri(ia, ic, ib)
            else bk.idx.tri(ia, ib, ic)
          }
        }
        this.taken.push(s.mesh)
      }
      for (const b of buckets.values()) {
        if (!b.idx.n) continue
        const g = new BufferGeometry()
        // (Each a copy of memory to its true length: the slice is asked in between.)
        for (const [n, f] of b.data) { g.setAttribute(n, new BufferAttribute(f.a.slice(0, f.n), sizes.get(n)!)); await slice() }
        const idx = b.idx.a.subarray(0, b.idx.n)
        g.setIndex(new BufferAttribute(b.verts > 65535 ? idx.slice() : new Uint16Array(idx), 1))
        const mid = b.box.getCenter(new Vector3()), q = b.data.get('position')!.a
        let far = 0
        for (let v = 0; v < b.verts; v++) {
          if ((v & 8191) === 8191) { const p = slice(); if (p) await p }
          const dx = q[v * 3]! - mid.x, dy = q[v * 3 + 1]! - mid.y, dz = q[v * 3 + 2]! - mid.z, d = dx * dx + dy * dy + dz * dz
          if (d > far) far = d
        }
        g.boundingBox = b.box
        g.boundingSphere = new Sphere(mid, Math.sqrt(far))
        knowBox(g, b.box)
        this.owned.push(g)
        const mesh = markStill(new Mesh(g, mat))
        mesh.renderOrder = sources[0]!.order
        mesh.name = 'baked'
        this.root.add(mesh)
        this.made++
      }
      await slice()
    }
    // The merged meshes' programs are compiled before they replace the pieces, so the frame that first draws them is not
    // the one that compiles them (a bake that runs after the place is on screen, #190).
    if (beforeSwap && this.made) await beforeSwap(this.root)
    for (const m of this.taken) m.removeFromParent()
    this.replaced = this.taken.length
    if (this.made) scene.add(this.root)
  }

  dispose(): void {
    this.root.removeFromParent()
    for (const g of this.owned) g.dispose()
    this.owned = []
    for (const m of this.taken) if ((m as InstancedMesh).isInstancedMesh) (m as InstancedMesh).dispose()
    this.taken = []
  }
}
