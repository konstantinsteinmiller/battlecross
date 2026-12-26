/**
 * The film strips of `scripts/anim-strip.mjs` (#306): figures of the 3D lab, sculpted as the levels show them, frame by frame in their
 * animations. Runs in the browser, off a dev server; never part of a build. Each row is one animation, its frames evenly spaced.
 */
import { CircleGeometry, Color, GridHelper, Mesh, MeshBasicMaterial, PerspectiveCamera, Scene, SRGBColorSpace, WebGLRenderer } from 'three'
import { updateCelFrame } from '../src/game/gfx/cel'
import { groundAt } from '../src/game/gfx/ground'
import { loadCast, makeDresser } from '../src/game/gfx/sculpt/live'
import { disposeRigView, makeRigView } from '../src/game/gfx/rigs'
import { animate } from '../src/game/gfx/rigs/anim'
import { driveAnim, labAnims, labCharacters, labLook, labUnit } from '../src/game/gfx/rigs/labCatalogue'

const canvas = document.getElementById('c') as HTMLCanvasElement
const renderer = new WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true })
renderer.outputColorSpace = SRGBColorSpace
renderer.setScissorTest(true)
const scene = new Scene()
scene.background = new Color('#4f8a40')
const ground = new Mesh(new CircleGeometry(30, 40), new MeshBasicMaterial({ color: '#7dbb5e' }))
ground.rotation.x = -Math.PI / 2
const grid = new GridHelper(40, 160, 0x4d7f3e, 0x67a24f)
grid.position.y = 0.02
scene.add(ground, grid)

export interface Strip { id: string; anims: string[]; view: 'side' | 'front' | 'game'; cols: number; cell: number; from?: number; to?: number; size?: number; drawn?: boolean }

const run = async (o: Strip): Promise<string[]> => {
  const cast = o.drawn ? null : await loadCast()
  const c = labCharacters().find(q => q.id === o.id)
  if (!c) throw new Error(`no figure ${o.id}`)
  const dress = cast && makeDresser(cast)
  renderer.setPixelRatio(1)
  renderer.setSize(o.cols * o.cell, o.anims.length * o.cell)
  const said: string[] = []
  for (const [row, id] of o.anims.entries()) {
    const u = labUnit(c)
    u.facing = 0
    const v = makeRigView(u, labLook(c) ?? undefined, dress)
    v.yaw = 0
    scene.add(v.rig.root)
    const anim = labAnims(c, v).find(a => a.id === id)
    if (!anim) { said.push(`${id}: not here`); scene.remove(v.rig.root); disposeRigView(v); continue }
    const size = (o.size ?? 1) * Math.max(1, v.scale * (u.h / 1.45)) * (v.family === 'humanoid' ? 1 : 1.15)
    const cam = new PerspectiveCamera(20, 1, 0.1, 90)
    const far = 6.2 * size
    if (o.view === 'side') cam.position.set(far, 1.0 * size, 0.1)
    else if (o.view === 'front') cam.position.set(far * 0.45, 1.6 * size, far * 0.87)
    else cam.position.set(0, far * Math.sin(0.91), far * Math.cos(0.91))
    // Two rounds to settle, the third is photographed. A walk goes over the ground: the camera goes along, the grid shows a sliding foot.
    const DT = 1 / 60
    const sp = id === 'walk' ? 2.2 : id === 'run' ? 5.2 : 0
    const span = sp ? (o.to ?? (id === 'run' ? 0.75 : 1.1)) : o.to ?? anim.period
    let time = 0, z = 0, frame = 0
    const rounds = sp ? 1 : anim.id === 'react:death' ? 0 : 1
    const start = sp ? 2 : rounds * anim.period
    for (let k = 0; frame < o.cols && k < 4000; k++) {
      const t = sp ? time : time % anim.period
      driveAnim(c, v, u, anim, t)
      z += sp * DT
      animate(v, u, 0, z, time, DT)
      v.rig.root.position.y -= groundAt(0, z)
      const want = start + (o.from ?? 0) + (frame / o.cols) * (span - (o.from ?? 0))
      if (time >= want - 1e-6) {
        cam.position.z += z
        cam.lookAt(0, 0.62 * size, z + (o.view === 'side' ? 0.15 * size : 0))
        cam.updateMatrixWorld()
        updateCelFrame(cam, far)
        const X = frame * o.cell, Y = (o.anims.length - 1 - row) * o.cell
        renderer.setViewport(X, Y, o.cell, o.cell)
        renderer.setScissor(X, Y, o.cell, o.cell)
        renderer.render(scene, cam)
        cam.position.z -= z
        frame++
      }
      time += DT
    }
    scene.remove(v.rig.root)
    disposeRigView(v)
  }
  return said
}
const list = (): Record<string, string[]> => Object.fromEntries(labCharacters().map((c) => {
  const v = makeRigView(labUnit(c), labLook(c) ?? undefined, null)
  const out = [v.family, ...labAnims(c, v).map(a => a.id)]
  disposeRigView(v)
  return [c.id, out]
}))
;(window as unknown as { strip: unknown }).strip = { run, list }
