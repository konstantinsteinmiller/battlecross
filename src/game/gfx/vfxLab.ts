import { BoxGeometry, CircleGeometry, Color, Group, Mesh, MeshBasicMaterial, PerspectiveCamera, Scene, SRGBColorSpace, WebGLRenderer } from 'three'
import { CAM_FOV, CAM_PITCH } from '../engine/camera'
import { CELL } from '../sim/grid'
import { FX_TOP, pinFxLevel } from '../engine/effectsLadder'
import { SKILL_BY_ID } from '../data/skills'
import { cel, updateCelFrame } from './cel'
import { trackUnit } from './combatFx'
import { Reel, type ReelAsk } from './fxReel'
import { groundAt, setGround } from './ground'
import { makeBlobShadow } from './markers'
import { setFxGround } from './particles'
import { animate } from './rigs/anim'
import { disposeRigView, makeRigView, type RigView } from './rigs/index'
import type { Unit } from '../sim/types'
import { Vfx } from './vfx'

/**
 * ─── The effects lab (DEV only, #322) ────────────────────────────────────────
 *
 * Mounted by `/vfx-lab` (`views/VfxLab.vue`): one real fight (`fxReel.ts`) for every skill, enemy attack and boss, with the game's own
 * bodies, camera and effects. (Until 2026-12-29 the drawn effects from before the rework ran beside them; they are in git at 834ec6bf.)
 *
 * Scriptable as `window.__vfxlab`.
 */

export const LAB_GROUNDS = { grass: '#6fae5a', snow: '#e8eef4', sand: '#d8b878', night: '#2a3142' } as const
export type LabGround = keyof typeof LAB_GROUNDS

export interface VfxLab {
  show(ask: ReelAsk): void
  replay(): void
  speed: number
  paused: boolean
  /** Start again by itself when the effect is over. */
  loop: boolean
  step(n?: number): void
  ground(g: LabGround): void
  /** The effects at the level a weak device gets (half the particles). */
  weak(on: boolean): void
  /** Seconds into the fight, and how long one round is. */
  time(): { t: number; of: number }
  shoot(): void
  /**
   * What the effects cost on this machine, one fight after another without the bodies: milliseconds a frame for the sim's step alone
   * (`none`) and with their work, and what a picture of them takes (draw calls, triangles, milliseconds to the last pixel).
   */
  measure(asks: ReelAsk[], seconds?: number, hide?: string): Record<'none' | 'fx', { cpu: number; worst: number; calls: number; tris: number; draw: number }>
  dispose(): void
}

const DT = 1 / 60

export const mountVfxLab = (host: HTMLElement): VfxLab => {
  const renderer = new WebGLRenderer({ antialias: true, alpha: false, preserveDrawingBuffer: true })
  renderer.outputColorSpace = SRGBColorSpace
  renderer.setPixelRatio(window.devicePixelRatio || 1)
  renderer.autoClear = false
  host.appendChild(renderer.domElement)
  renderer.domElement.style.cssText = 'display:block;width:100%;height:100%'
  const scene = new Scene()
  // (Drawn first and out of the depth: triangles this long are off by centimetres there, and cut into the marks lying on them.)
  const floorMat = new MeshBasicMaterial({ depthWrite: false })
  const floor = new Mesh(new CircleGeometry(120, 32), floorMat)
  floor.rotation.x = -Math.PI / 2
  floor.renderOrder = -10
  scene.add(floor)
  const camera = new PerspectiveCamera(CAM_FOV, 1, 0.5, 300)
  const layer = new Group()
  scene.add(layer)
  const vfx = new Vfx(layer)

  let ask: ReelAsk = { skill: 'fireball' }
  let reel: Reel | null = null
  let of = 4
  let t = 0
  let time = 0
  let raf = 0
  /** Walls raised in the fight, as plain blocks (the game draws them with the place's own pieces). */
  const walls = new Group()
  const block = new BoxGeometry(CELL * 0.92, 1.3, CELL * 0.92)
  const stone = cel('#a98f6d')
  scene.add(walls)
  const bodies = new Map<number, { u: Unit; v: RigView; shadow: Mesh }>()

  const drop = (id: number): void => {
    const b = bodies.get(id)
    if (!b) return
    b.v.rig.root.removeFromParent()
    b.shadow.removeFromParent()
    disposeRigView(b.v)
    bodies.delete(id)
  }

  /** One round's length: the wind-up, the effect, what it leaves. */
  const lengthOf = (a: ReelAsk): number => {
    if (a.boss) return 45
    if (a.foe) return 4.5
    const p = SKILL_BY_ID[a.skill ?? '']?.p ?? {}
    return Math.min(8, Math.max(3.4, 2.2 + Math.max(p.dur ?? 0, p.delay ?? 0)))
  }

  const start = (): void => {
    for (const id of [...bodies.keys()]) drop(id)
    vfx.clear()
    reel = new Reel(ask)
    // Flat, whatever level was up last.
    setGround(null)
    floor.position.set(reel.at.x, 0, reel.at.z)
    of = lengthOf(ask)
    t = 0
  }

  const advance = (dt: number): void => {
    if (!reel) return
    time += dt
    t += dt
    reel.step(dt, vfx)
    for (const u of reel.sim.units) {
      if (!u.alive && !bodies.has(u.id)) continue
      let b = bodies.get(u.id)
      if (!b) {
        const v = makeRigView(u)
        v.yaw = u.facing
        const shadow = makeBlobShadow(u.r)
        scene.add(v.rig.root, shadow)
        bodies.set(u.id, (b = { u, v, shadow }))
      }
    }
    for (const [id, b] of bodies) {
      if (b.v.gone || !reel.sim.units.includes(b.u)) { drop(id); continue }
      animate(b.v, b.u, b.u.x, b.u.z, time, dt)
      trackUnit(vfx, b.v, b.u)
      b.shadow.position.set(b.u.x, 0.02 + groundAt(b.u.x, b.u.z), b.u.z)
      b.shadow.visible = b.u.alive
    }
    const cells = reel.sim.walls.flatMap(w => w.cells)
    if (cells.length !== walls.children.length) {
      walls.clear()
      for (const k of cells) {
        const m = new Mesh(block, stone)
        m.position.set((k % reel.sim.grid.w + 0.5) * CELL, 0.65, (Math.floor(k / reel.sim.grid.w) + 0.5) * CELL)
        walls.add(m)
      }
    }
    vfx.update(dt, reel.sim.time)
  }

  const aim = (aspect: number): void => {
    if (!reel) return
    const def = SKILL_BY_ID[ask.skill ?? '']
    // Wide enough for what it reaches; a boss fight is followed.
    const wide = ask.boss ? 15 : ask.foe ? 11 : Math.min(17, Math.max(8, 3.5 + 1.9 * (def?.radius ?? 0), 3.5 + 0.7 * (def?.range ?? 0)))
    let { x, z } = reel.at
    if (ask.boss) {
      const h = reel.sim.hero.unit
      const b = reel.sim.units.find(u => u.alive && u.rank === 'boss')
      x = b ? (h.x + b.x) / 2 : h.x
      z = b ? (h.z + b.z) / 2 : h.z
    } else if (def && !ask.foe) x -= def.target === 'self' ? 1.6 : 0.6
    const d = wide / 2 / Math.tan((CAM_FOV * Math.PI) / 360) / Math.max(0.8, aspect)
    camera.aspect = aspect
    camera.position.set(x, Math.sin(CAM_PITCH) * d, z + Math.cos(CAM_PITCH) * d)
    camera.lookAt(x, 0.8, z)
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    updateCelFrame(camera, d)
  }

  const draw = (): void => {
    const W = host.clientWidth || 800
    const H = host.clientHeight || 450
    renderer.setSize(W, H, false)
    aim(W / H)
    vfx.setViewport(H * renderer.getPixelRatio(), CAM_FOV)
    renderer.clear()
    renderer.render(scene, camera)
  }

  const api: VfxLab = {
    speed: 1,
    paused: false,
    loop: true,
    show(a) { ask = a; start() },
    replay() { start() },
    step(n = 1) { for (let i = 0; i < n; i++) advance(DT) },
    ground(g) {
      const c = LAB_GROUNDS[g]
      scene.background = new Color(c).multiplyScalar(0.92)
      floorMat.color.set(c)
      setFxGround(c)
    },
    weak(on) { pinFxLevel(on ? FX_TOP : 0); vfx.decals.bare = on; start() },
    time: () => ({ t, of }),
    shoot() { draw() },
    measure(asks, seconds = 2.5, hide = '') {
      const part = (vfx as unknown as Record<string, { mesh?: Mesh }>)[hide]?.mesh ?? null
      for (const id of [...bodies.keys()]) drop(id)
      setGround(null)
      const gl = renderer.getContext()
      const px = new Uint8Array(4)
      const out = {} as ReturnType<VfxLab['measure']>
      const frames = Math.round(seconds / DT)
      for (const side of ['none', 'fx'] as const) {
        const fx = side === 'fx' ? vfx : null
        layer.visible = !!fx
        const r = { cpu: 0, worst: 0, calls: 0, tris: 0, draw: 0 }
        let shots = 0
        for (const a of asks) {
          ask = a
          reel = new Reel(a)
          fx?.clear()
          aim(host.clientWidth / Math.max(1, host.clientHeight))
          for (let f = 0; f < frames; f++) {
            const t0 = performance.now()
            if (fx) { reel.step(DT, fx); fx.update(DT, reel.sim.time) } else reel.step(DT)
            const ms = performance.now() - t0
            r.cpu += ms
            r.worst = Math.max(r.worst, ms)
            if (f % 10) continue
            const t1 = performance.now()
            // (Many times over: one picture is lost in the wait for the screen.)
            if (part) part.visible = false
            for (let q = 0; q < 16; q++) { renderer.clear(); renderer.render(scene, camera) }
            gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px)
            r.draw += (performance.now() - t1) / 16
            r.calls = Math.max(r.calls, renderer.info.render.calls)
            r.tris = Math.max(r.tris, renderer.info.render.triangles)
            shots++
          }
        }
        r.cpu /= frames * asks.length
        r.draw /= shots
        out[side] = r
      }
      start()
      return out
    },
    dispose() {
      cancelAnimationFrame(raf)
      for (const id of [...bodies.keys()]) drop(id)
      block.dispose()
      vfx.dispose()
      pinFxLevel(null)
      renderer.dispose()
      renderer.domElement.remove()
      delete (window as unknown as { __vfxlab?: VfxLab }).__vfxlab
    }
  }
  api.ground('grass')

  let debt = 0
  const tick = (): void => {
    raf = requestAnimationFrame(tick)
    if (!api.paused) {
      debt = Math.min(0.1, debt + DT * api.speed)
      while (debt >= DT - 1e-6) { advance(DT); debt -= DT }
      if (api.loop && t >= of) start()
    }
    draw()
  }
  raf = requestAnimationFrame(tick)
  ;(window as unknown as { __vfxlab: VfxLab }).__vfxlab = api
  return api
}
