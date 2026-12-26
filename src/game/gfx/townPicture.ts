import { Frustum, Matrix4, OrthographicCamera, Vector2, type Fog, type Light, type Object3D, type Scene, type WebGLRenderer } from 'three'
import { CELL } from '../sim/grid'
import { TC_RIM, type TownExit } from '../sim/townCells'
import { updateCelFrame, updateSeeThrough } from './cel'

/**
 * ─── The town map's picture (roadmap #292) ───────────────────────────────────
 *
 * The map in the corner of a town, and its fullscreen version, show the town itself: the houses, streets, gardens and trees that
 * stand in it, photographed once a visit from straight above by the game's own renderer. Nothing on it is drawn a second time,
 * so it can never disagree with the place.
 *
 * Seen straight down without perspective, a spot's place on the picture is a plain share of the frame's width and height
 * (`framePoint`), so a marker stands exactly on its person.
 *
 * It is taken in pieces the size of the game's canvas, one a frame, drawn just before that frame's own picture and copied off the
 * canvas at once: no render target (every material would compile a second program for one), no read-back from the GPU, and
 * nothing of it is ever on screen.
 */

/** The part of the world a town's map shows, in metres: its west and north edge, its width and depth. */
export interface TownFrame { x: number; z: number; w: number; d: number }

interface FramedPlan { w: number; h: number; town?: { w: number; cell: ArrayLike<number>; exits?: readonly TownExit[] } | null }

/** Cells of the trees round the town that stay on the map. */
const RIM_KEPT = 1

const frames = new WeakMap<object, TownFrame>()

/** The town without the empty ring of trees round it: every cell that is not rim, and one cell of trees. */
export const townFrame = (plan: FramedPlan): TownFrame => {
  const known = frames.get(plan)
  if (known) return known
  let i0 = plan.w, j0 = plan.h, i1 = -1, j1 = -1
  const t = plan.town
  if (t) {
    // A way out runs through the rim to the edge of the grid: it would keep the whole ring on the map, so it does not count.
    const out = (i: number, j: number): boolean => !!t.exits?.some(e => i >= e.i0 && i <= e.i1 && j >= e.j0 && j <= e.j1)
    for (let j = 0; j < plan.h; j++) {
      for (let i = 0; i < plan.w; i++) {
        if (t.cell[j * t.w + i] === TC_RIM || out(i, j)) continue
        if (i < i0) i0 = i
        if (i > i1) i1 = i
        if (j < j0) j0 = j
        if (j > j1) j1 = j
      }
    }
  }
  if (i1 < 0) { i0 = 0; j0 = 0; i1 = plan.w - 1; j1 = plan.h - 1 }
  i0 = Math.max(0, i0 - RIM_KEPT)
  j0 = Math.max(0, j0 - RIM_KEPT)
  i1 = Math.min(plan.w - 1, i1 + RIM_KEPT)
  j1 = Math.min(plan.h - 1, j1 + RIM_KEPT)
  const f = { x: i0 * CELL, z: j0 * CELL, w: (i1 - i0 + 1) * CELL, d: (j1 - j0 + 1) * CELL }
  frames.set(plan, f)
  return f
}

/** Where a spot of the world lies on the map: shares (0..100) of its width and height, kept inside it. */
export const framePoint = (f: TownFrame, x: number, z: number, out: { x: number; y: number } = { x: 0, y: 0 }): { x: number; y: number } => {
  out.x = Math.min(100, Math.max(0, (100 * (x - f.x)) / f.w))
  out.y = Math.min(100, Math.max(0, (100 * (z - f.z)) / f.d))
  return out
}

/** The picture's longest side, device pixels: at least, at most. */
const SIDE_MIN = 1024
const SIDE_MAX = 2560

/** The picture's size: never fewer pixels than the fullscreen map can show on this screen. */
export const pictureSize = (f: TownFrame, viewW: number, viewH: number, dpr: number): { w: number; h: number } => {
  const fit = Math.min(viewW / f.w, viewH / f.d) * dpr
  const long = Math.max(f.w, f.d)
  const side = Math.min(SIDE_MAX, Math.max(SIDE_MIN, long * fit))
  return { w: Math.round((side * f.w) / long), h: Math.round((side * f.d) / long) }
}

/** How high over the town the picture is taken (above every roof and tree), and how far down it sees (m). */
const HEIGHT = 80
const DEPTH = 160
/** The view depth the outlines are sized for: at 1 they are their nominal 3.5 cm of the world. A map wants them bolder (11 cm). */
const LINE_DEPTH = 0.32

const _size = new Vector2()
const _m = new Matrix4()
const _f = new Frustum()

export class TownPicture {
  readonly canvas = document.createElement('canvas')
  private readonly ctx = this.canvas.getContext('2d')
  private readonly cam: OrthographicCamera
  private x = 0
  private y = 0
  done = false

  constructor(frame: TownFrame, size: { w: number; h: number }) {
    this.canvas.width = size.w
    this.canvas.height = size.h
    const c = this.cam = new OrthographicCamera(-frame.w / 2, frame.w / 2, frame.d / 2, -frame.d / 2, 1, DEPTH)
    // North (the way the hero walks up the screen) is up on the map too.
    c.up.set(0, 0, -1)
    c.position.set(frame.x + frame.w / 2, HEIGHT, frame.z + frame.d / 2)
    c.lookAt(c.position.x, 0, c.position.z)
    c.updateMatrixWorld(true)
  }

  /**
   * Take the next piece. `stays`: the scene's children that are the town itself (everything else is hidden for the shot);
   * `cull`: shows what the piece can see. The caller's own frame follows at once and sets the shared shader values again.
   */
  step(r: WebGLRenderer, scene: Scene, stays: (o: Object3D) => boolean, cull: (f: Frustum) => void): void {
    if (this.done || !this.ctx || r.getContext().isContextLost()) return
    const { width: pw, height: ph } = this.canvas
    r.getDrawingBufferSize(_size)
    const w = _size.x
    const h = _size.y
    const cam = this.cam
    cam.setViewOffset(pw, ph, this.x, this.y, w, h)
    cam.updateProjectionMatrix()
    updateCelFrame(cam, LINE_DEPTH)
    updateSeeThrough(cam, 0, 0, 0, false, 1)
    cull(_f.setFromProjectionMatrix(_m.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)))
    const hidden: Object3D[] = []
    for (const o of scene.children) if (o.visible && !(o as Light).isLight && !stays(o)) { o.visible = false; hidden.push(o) }
    // The haze belongs to the game's camera. Its distances are moved, not the fog taken off: that would compile every program again.
    const fog = scene.fog as Fog | null
    const near = fog?.near ?? 0
    const far = fog?.far ?? 0
    if (fog) { fog.near = 1e5; fog.far = 2e5 }
    try {
      r.clear()
      r.render(scene, cam)
      this.ctx.drawImage(r.domElement, 0, 0, w, h, this.x, this.y, w, h)
    } finally {
      if (fog) { fog.near = near; fog.far = far }
      for (const o of hidden) o.visible = true
    }
    this.x += w
    if (this.x >= pw) { this.x = 0; this.y += h }
    this.done = this.y >= ph
  }
}
