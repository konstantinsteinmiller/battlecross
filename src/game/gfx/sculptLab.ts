import {
  Box3, CircleGeometry, Color, GridHelper, Mesh, MeshBasicMaterial, PerspectiveCamera, Scene, SRGBColorSpace, Vector2, Vector3, WebGLRenderer, type BufferAttribute
} from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { updateCelFrame } from './cel'
import { capePhysics } from './cloth/flag'
import { groundAt } from './ground'
import { makeBlobShadow } from './markers'
import { Trails } from './trails'
import { animate } from './rigs/anim'
import { disposeRigView, makeRigView, type RigView } from './rigs/index'
import { driveAnim, labDrop, isMule, labAnims, labUnit, type LabAnim, type LabChar } from './rigs/labCatalogue'
import type { Look } from './rigs/humanoid'
import type { Unit } from '../sim/types'
import { assemble, dressRig, type Assembled, type SculptLine } from './sculpt/assemble'
import { FINE_PALETTE, FINE_PIVOTS } from './sculpt/fine'
import { kitGeo, kitOptions, type KitParts } from './sculpt/kit'
import { makeDresser } from './sculpt/live'
import type { SculptGeo } from './sculpt/partGeo'
import { lookModel } from './sculpt/todo'

/**
 * ─── The sculpt lab (DEV only, roadmap #300) ─────────────────────────────────
 *
 * Mounted by `/lab` (`views/SculptLab.vue`). One character on a turntable of grass: the game's drawn rig on the left, and beside
 * it, where it is sculpted, the same rig wearing its low-poly and its high-poly sculpt (`sculpt/assemble.ts`, `sculpt/fine.ts`).
 * All are driven by the game's own animator with the same unit state, frame for frame, so any animation shows them side by side:
 * what the sculpt changes, and whether it holds together.
 *
 * Scriptable as `window.__sculptLab` (screenshots, checks).
 */

export interface SculptLab {
  /** Show a character: the drawn rig, and beside it each sculpt given (a whole figure, or the kit's parts to put it together from). `kit`: for whoever sits on it, or grows out of it. */
  show(c: LabChar, look: Look | null, low?: SculptGeo | KitParts, high?: SculptGeo | KitParts, kit?: { low: KitParts; high: KitParts }): { anims: LabAnim[]; low: Assembled | null; high: Assembled | null }
  play(anim: LabAnim): void
  speed: number
  paused: boolean
  step(): void
  gameView(on: boolean): void
  wire(on: boolean): void
  /** The sculpts' ink line: none, half the drawn cast's width, or all of it (never on the face). */
  line(l: SculptLine): void
  /** Close on the figures' upper halves, or the whole row. */
  close(on: boolean): void
  /** Turn the figures to face along the row: a step or a lean is seen from the side. */
  side(on: boolean): void
  /** Turn them all by an angle (rad): 0 as they stand, π from behind. For looking at a model from every side. */
  turn(a: number): void
  /** The best sculpt's head and shoulders on plain grey, as a PNG data URL: what the portraits are painted from (`tools/guild-ui/face-refs.mjs`). */
  bust(side?: number, reach?: number): string
  /** Draw now (for scripts that step a paused lab). */
  shoot(): void
  progress(): number
  /** Where each figure stands across the picture, 0 (left) to 1 (right): its label goes there. */
  spots(): number[]
  /** Where the figures' roots stand (for scripts). */
  roots(): Array<[number, number, number]>
  dispose(): void
}

const GROUND = '#6fae5a'
const DT = 1 / 60
/** How far apart the figures stand, side by side round the middle: the drawn rig, the low-poly sculpt, the high-poly one. */
const GAP = 1.15

interface Actor { v: RigView; u: Unit; x: number; shadow: Mesh }

export const mountSculptLab = (host: HTMLElement): SculptLab => {
  const renderer = new WebGLRenderer({ antialias: true, alpha: false })
  renderer.outputColorSpace = SRGBColorSpace
  // Never below the screen's own pixel ratio: a lab that judges a model must be sharp itself.
  renderer.setPixelRatio(window.devicePixelRatio || 1)
  host.appendChild(renderer.domElement)
  renderer.domElement.style.cssText = 'display:block;width:100%;height:100%'
  const scene = new Scene()
  scene.background = new Color(GROUND).multiplyScalar(0.8)
  const camera = new PerspectiveCamera(30, 1, 0.1, 200)
  camera.position.set(0.2, 1.5, 4.7)
  const orbit = new OrbitControls(camera, renderer.domElement)
  orbit.target.set(0, 0.72, 0)
  orbit.enableDamping = true
  const ground = new Mesh(new CircleGeometry(14, 40), new MeshBasicMaterial({ color: new Color(GROUND) }))
  ground.rotation.x = -Math.PI / 2
  scene.add(ground)
  // A faint metre grid a few centimetres over the grass (never on it).
  const grid = new GridHelper(8, 8, 0x4d7f3e, 0x5a9149)
  grid.position.y = 0.03
  scene.add(grid)
  const trails = new Trails(scene)

  let char: LabChar | null = null
  let look: Look | null = null
  let actors: Actor[] = []
  let anim: LabAnim | null = null
  let t = 0
  let time = 0
  let game = false
  let wired = false
  let line: SculptLine = 'thin'
  let high: Assembled | null = null
  let low: Assembled | null = null
  let raf = 0
  let aside = false
  let turned = 0
  let near = false
  let kits: { low: KitParts; high: KitParts } | null = null
  /** How much bigger than a person the character is: the camera stands back and the row spreads by as much. */
  let size = 1

  const drop = (): void => {
    for (const a of actors) {
      a.v.rig.root.removeFromParent()
      disposeRigView(a.v)
      scene.remove(a.shadow)
    }
    actors = []
    trails.clear()
  }

  const actor = (x: number, dress: Assembled | null): Actor => {
    // A mount's rider and a centaur's man are put together from the same kit as the sculpt they are on.
    const riders = dress && !look && kits ? makeDresser({ whole: new Map(), kit: dress === high ? kits.high : kits.low }) : null
    const u = labUnit(char!)
    if (aside) u.facing = Math.PI / 2
    u.facing += turned
    const v = makeRigView(u, look ?? undefined, riders)
    if (dress) dressRig(v.rig, dress, { line })
    v.yaw = u.facing
    const shadow = makeBlobShadow(0.45 * v.scale)
    shadow.position.set(x, 0.02, 0)
    scene.add(v.rig.root, shadow)
    return { v, u, x, shadow }
  }

  /** A chest is as wide as it is tall: the row stands closer for its size, or the outer two leave the picture. */
  const boxy = (): boolean => (char!.kind === 'prop' && !isMule(char!)) || char!.id === 'enemy:mimic'

  const build = (): void => {
    drop()
    if (!char) return
    const row = [null, low, high].filter((a, i) => i === 0 || a)
    row.forEach((a, i) => actors.push(actor((i - (row.length - 1) / 2) * GAP * size * (boxy() ? 0.78 : isMule(char!) ? 1.4 : 1), a)))
    setWire()
  }

  /** A colossus fills the picture as a goblin does. */
  const measure = (): void => {
    const was = size
    size = 1
    if (actors[0]) {
      const { mesh, root } = actors[0].v.rig
      const b = new Box3().setFromBufferAttribute(mesh.geometry.attributes.position as BufferAttribute)
      const k = root.scale.y
      if (actors[0].v.man || actors[0].v.rider) b.max.y = 1.55       // (as high as whoever is on it)
      size = Math.max(0.6, (root.position.y + b.max.y * k) / 1.5, ((b.max.z - b.min.z) * k) / 1.9, ((b.max.x - b.min.x) * k) / (boxy() ? 0.75 : 1.9))
    }
    if (Math.abs(size - was) < 0.01) return
    build()
    api.close(near)
  }

  const setWire = (): void => {
    for (const a of actors) {
      const mats = Array.isArray(a.v.rig.mesh.material) ? a.v.rig.mesh.material : [a.v.rig.mesh.material]
      for (const m of mats) (m as MeshBasicMaterial).wireframe = wired
    }
  }

  const frameCamera = (): void => {
    const w = Math.max(1, host.clientWidth)
    const h = Math.max(1, host.clientHeight)
    if (renderer.domElement.width !== Math.round(w * renderer.getPixelRatio()) || renderer.domElement.height !== Math.round(h * renderer.getPixelRatio())) renderer.setSize(w, h, false)
    camera.aspect = w / h
    if (game) {
      // The game's angle (52° down) and its framing of a hero.
      const p = (52 * Math.PI) / 180
      camera.fov = 30
      camera.position.set(0, Math.sin(p) * 7, Math.cos(p) * 7)
      camera.lookAt(0, 0.5, 0)
    } else orbit.update()
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    updateCelFrame(camera, camera.position.distanceTo(orbit.target))
  }

  const advance = (dt: number): void => {
    if (!char || !anim || !actors.length) return
    t += dt
    if (t >= anim.period) {
      t = 0
      // A finished death leaves the rigs gone: build them again for the next round.
      if (anim.id === 'react:death') build()
    }
    time += dt
    for (const a of actors) {
      driveAnim(char, a.v, a.u, anim, t)
      animate(a.v, a.u, a.x, 0, time, dt)
      // The animator stands a body on the ground's height there (`gfx/ground.ts`): whatever level the game last loaded.
      // The lab's turntable is flat.
      a.v.rig.root.position.y -= groundAt(a.x, 0) + labDrop(a.u)
      trails.feed(a.u.id * 2 + (actors.indexOf(a) + 1) * 100, a.v, false, a.v.trail, a.v.color, a.v.trailHeavy)
    }
    trails.update(dt)
  }

  const api: SculptLab = {
    speed: 1,
    paused: false,
    show(c, l, lowGeo, highGeo, kit) {
      kits = kit?.high.size ? kit : null
      char = c
      look = l
      const old = [low, high]
      low = high = null
      if (lowGeo || highGeo) {
        const probe = makeRigView(labUnit(c), look ?? undefined, null)
        const bones = probe.rig.mesh.skeleton.bones.map(b => b.name)
        // A foe and a companion wear their look's recipe.
        const kid = c.kind === 'hero' ? c.id : lookModel(c)
        const dress = (g?: SculptGeo | KitParts): Assembled | null => {
          if (!g) return null
          if ('pos' in g) return assemble(g, look, bones, { palette: FINE_PALETTE[g.id], pivots: FINE_PIVOTS[g.id], cape: capePhysics() })
          return look ? assemble(kitGeo(kid, look, g, probe.rig).geo, look, bones, { ...kitOptions(kid, look), cape: capePhysics() }) : null
        }
        low = dress(lowGeo)
        high = dress(highGeo)
        disposeRigView(probe)
      }
      build()
      for (const a of old) { a?.geometry.dispose(); a?.outline.dispose() }
      t = 0
      if (anim) advance(0)
      measure()
      return { anims: actors[0] ? labAnims(c, actors[0].v) : [], low, high }
    },
    play(a) {
      anim = a
      t = 0
      // Fresh rigs per animation: nothing of the last one carries over (a held stun, a fallen body).
      build()
    },
    step() { advance(DT) },
    gameView(on) { game = on; orbit.enabled = !on },
    wire(on) { wired = on; setWire() },
    line(l) { line = l; build() },
    close(on) {
      near = on
      const far = Math.max(1, actors.length / 3) * size
      camera.position.set(on ? 0.1 : 0.2, (on ? 1.25 : 1.5) * size, (on ? 3.75 : 4.7) * far)
      orbit.target.set(0, (on ? 0.95 : 0.72) * size, 0)
    },
    side(on) { aside = on; build() },
    turn(a) { turned = a; build() },
    shoot() { frameCamera(); renderer.render(scene, camera) },
    bust(side = 900, reach = 0.46) {
      const inked = line
      line = 'none'
      build()
      if (anim) advance(0)
      const a = actors[actors.length - 1]
      if (!a) return ''
      const { root, bones } = a.v.rig
      // Empty hands: a hammer on the shoulder hides the face.
      for (const b of [bones.weapon, bones.offhand]) b?.scale.setScalar(0.001)
      root.updateWorldMatrix(true, true)
      const at = (bones.head ?? root).getWorldPosition(new Vector3())
      // From the shoulders to `reach` over the neck: a tall hat or horns need more than hair does.
      const crown = at.y + reach * size, low = at.y - 0.24 * size
      const eye = new PerspectiveCamera(24, 1, 0.1, 200), mid = (crown + low) / 2, far = ((crown - low) * 0.54) / Math.tan((12 * Math.PI) / 180)
      eye.position.set(at.x + far * 0.05, mid + far * 0.06, at.z + far)
      eye.lookAt(at.x, mid, at.z)
      const hidden = [ground, grid, ...actors.flatMap(o => [o.shadow, ...(o === a ? [] : [o.v.rig.root])])].filter(o => o.visible)
      const back = scene.background, ratio = renderer.getPixelRatio(), was = renderer.getSize(new Vector2())
      for (const o of hidden) o.visible = false
      scene.background = new Color('#b9bcc2')
      renderer.setPixelRatio(1)
      renderer.setSize(side, side, false)
      updateCelFrame(eye, far)
      renderer.render(scene, eye)
      const url = renderer.domElement.toDataURL('image/png')
      for (const o of hidden) o.visible = true
      scene.background = back
      renderer.setPixelRatio(ratio)
      renderer.setSize(was.x, was.y, false)
      line = inked
      build()
      return url
    },
    progress: () => (anim ? t / anim.period : 0),
    spots: () => actors.map(a => new Vector3(a.x, 0.9 * size, 0).project(camera).x / 2 + 0.5),
    roots: () => actors.map(a => a.v.rig.root.position.toArray() as [number, number, number]),
    dispose() {
      cancelAnimationFrame(raf)
      drop()
      trails.dispose()
      orbit.dispose()
      renderer.dispose()
      renderer.domElement.remove()
      delete (window as unknown as { __sculptLab?: SculptLab }).__sculptLab
    }
  }

  const tick = (): void => {
    raf = requestAnimationFrame(tick)
    if (!api.paused) {
      let budget = DT * api.speed
      while (budget > 1e-6) { const d = Math.min(DT, budget); advance(d); budget -= d }
    }
    frameCamera()
    renderer.render(scene, camera)
  }
  raf = requestAnimationFrame(tick)
  ;(window as unknown as { __sculptLab: SculptLab }).__sculptLab = api
  return api
}
