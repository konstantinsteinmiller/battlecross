import {
  CapsuleGeometry, CircleGeometry, Color, Mesh, MeshBasicMaterial, PerspectiveCamera, Scene, SRGBColorSpace, WebGLRenderer
} from 'three'
import type { DamageType, Projectile, SimEvent, StatusId, Unit } from '../sim/types'
import { CAM_FOV, CAM_PITCH } from '../engine/camera'
import { setGround as layGround } from './ground'
import { Markers } from './markers'
import { MARK } from './telegraphs'
import { SHOT_KINDS, Vfx, type Blow, type ImpactOpts } from './vfx'
import { Reel, type ReelAsk } from './fxReel'

/**
 * ─── The effects bench (DEV only) ────────────────────────────────────────────
 *
 * Mounted by `/models` (the art bench's "Effects" tab), and scriptable as
 * `window.__fxbench`. The game's own `Vfx` on a bare ground under the game's
 * own camera angle, so an effect can be judged on its own and shot frame by
 * frame:
 *
 *   shots     every projectile kind, one lane each, flying left to right
 *   impacts   every damage type (and the three physical blows), landing in a grid
 *   statuses  a row of stand-in bodies, each under one status, as the body shows it
 *   marks     every mark on the ground at four moments of its wait: the attack previews, fields, rings, sweeps, the hero's marks
 *   play      any sim `fx` event (a burst, a breath, a beam, a pillar …)
 *   pause / step   stop the clock and advance it by hand (screenshots)
 *   ground    grass, snow or night: an effect must read on all three
 */

export interface FxBench {
  shots(kinds?: string[]): void
  impacts(crit?: boolean): void
  /** A row of stand-in bodies, each under one status (or a shield). */
  statuses(ids?: Array<StatusId | 'shield'>): void
  /** The contact sheet of the ground's marks (`part` 0: what warns, 1: what lies there and what points). */
  marks(part?: 0 | 1): void
  play(e: Omit<Extract<SimEvent, { t: 'fx' }>, 't'>): void
  impact(o: Partial<ImpactOpts>): void
  /** The real fight behind an effect (`fxReel.ts`): a skill cast at a pack, an enemy's attack at the hero, a boss left to fight. */
  reel(ask: ReelAsk, w?: number): void
  death(big: number, color?: string): void
  pause(on: boolean): void
  step(dt: number, frames?: number): void
  ground(kind: keyof typeof GROUNDS): void
  /** Look at a patch of ground `w` metres wide round (x, z). */
  frame(x: number, z: number, w: number): void
  clear(): void
  dispose(): void
}

const GROUNDS = { grass: '#6fae5a', snow: '#e8eef4', night: '#1e2430', sand: '#d8b878' }
const TYPES: DamageType[] = ['physical', 'pierce', 'fire', 'frost', 'holy', 'poison', 'acid', 'temporal', 'beam', 'shadow', 'blood']

const fakeShot = (fx: string, x: number, z: number, speed: number): Projectile => ({
  active: true, fx, team: 0, srcId: 0, x, z, y: 1, vx: speed, vz: 0, targetId: 0, speed, r: 0.3, life: 9,
  dmg: 0, type: 'physical', crit: false, aoe: 0, pierce: 0, hit: [], lob: 0, lobT: 0, tx: 0, tz: 0, skill: '', color: ''
} as unknown as Projectile)

export const mountFxBench = (host: HTMLElement): FxBench => {
  const renderer = new WebGLRenderer({ antialias: true, alpha: false, preserveDrawingBuffer: true })
  renderer.outputColorSpace = SRGBColorSpace
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1))
  host.appendChild(renderer.domElement)
  renderer.domElement.style.cssText = 'display:block;width:100%;height:100%'
  const scene = new Scene()
  const camera = new PerspectiveCamera(CAM_FOV, 1, 0.5, 300)
  const groundMat = new MeshBasicMaterial()
  const ground = new Mesh(new CircleGeometry(120, 32), groundMat)
  ground.rotation.x = -Math.PI / 2
  scene.add(ground)
  const vfx = new Vfx(scene)
  const markers: Markers[] = []
  /** Laid down again in every frame. */
  let laid: Array<() => void> = []

  let shots: Projectile[] = []
  let bodies: Array<{ u: Unit; mesh: Mesh }> = []
  const bodyGeo = new CapsuleGeometry(0.42, 0.7, 4, 12)
  const bodyMat = new MeshBasicMaterial({ color: '#8a8478' })
  let lanes: { x0: number; x1: number } = { x0: -8, x1: 8 }
  let reel: Reel | null = null
  const reelBodies = new Map<Unit, Mesh>()
  const heroMat = new MeshBasicMaterial({ color: '#3f6fb8' })
  const foeMat = new MeshBasicMaterial({ color: '#5f8a4a' })
  const stepReel = (dt: number): void => {
    if (!reel) return
    reel.step(dt, vfx)
    for (const u of reel.sim.units) {
      let m = reelBodies.get(u)
      if (!m) {
        m = new Mesh(bodyGeo, u.team === 0 ? heroMat : foeMat)
        m.scale.set(u.r / 0.42, u.h / 1.54, u.r / 0.42)
        scene.add(m)
        reelBodies.set(u, m)
      }
      m.visible = u.alive && !u.statuses.some(s => s.id === 'stealth')
      m.position.set(u.x, u.h / 2, u.z)
    }
  }
  let paused = false
  let raf = 0
  let last = performance.now()
  let view = { x: 0, z: 0, w: 18 }

  const setGround = (kind: keyof typeof GROUNDS): void => {
    scene.background = new Color(GROUNDS[kind])
    groundMat.color.set(GROUNDS[kind]).multiplyScalar(0.92)
  }
  setGround('grass')

  const frame = (x: number, z: number, w: number): void => {
    view = { x, z, w }
    const W = host.clientWidth || 800
    const H = host.clientHeight || 450
    renderer.setSize(W, H, false)
    camera.aspect = W / H
    // The distance that holds `w` metres across at the game's own lens and pitch.
    const d = w / 2 / Math.tan((CAM_FOV * Math.PI) / 360) / camera.aspect
    camera.position.set(x, Math.sin(CAM_PITCH) * d, z + Math.cos(CAM_PITCH) * d)
    camera.lookAt(x, 0.8, z)
    camera.updateProjectionMatrix()
    vfx.setViewport(H * renderer.getPixelRatio(), CAM_FOV)
  }

  const tick = (dt: number): void => {
    stepReel(dt)
    for (const p of shots) {
      p.x += p.vx * dt
      if (p.x > lanes.x1) p.x = lanes.x0
    }
    for (const b of bodies) vfx.statusTells(b.u, dt)
    for (const f of laid) f()
    for (const m of markers) m.update(dt)
    if (!reel) vfx.syncProjectiles(shots, 0, dt)
    vfx.update(dt, reel?.sim.time ?? 0)
    renderer.render(scene, camera)
  }

  const loop = (): void => {
    raf = requestAnimationFrame(loop)
    const now = performance.now()
    const dt = Math.min(0.05, (now - last) / 1000)
    last = now
    if (!paused) tick(dt)
  }

  const clear = (): void => {
    shots = []
    reel = null
    for (const m of reelBodies.values()) scene.remove(m)
    reelBodies.clear()
    for (const b of bodies) scene.remove(b.mesh)
    bodies = []
    laid = []
    for (const m of markers) m.dispose()
    markers.length = 0
    vfx.clear()
  }

  const bench: FxBench = {
    shots(kinds = SHOT_KINDS) {
      clear()
      const gap = 1.4
      const depth = (kinds.length - 1) * gap
      lanes = { x0: -9, x1: 9 }
      shots = kinds.map((k, i) => fakeShot(k, -9 + ((i * 5.3) % 18), -depth / 2 + i * gap, 11))
      frame(0, 0, 22)
    },
    impacts(crit = false) {
      clear()
      const cols = 6
      const all: Array<Partial<ImpactOpts>> = [
        ...(['slash', 'blunt', 'pierce'] as Blow[]).map(blow => ({ type: 'physical' as DamageType, blow })),
        ...TYPES.slice(1).map(type => ({ type }))
      ]
      // One at a time: the effects allow only a few full impacts a frame.
      all.forEach((o, i) => { bench.impact({ ...o, crit, x: -7.5 + (i % cols) * 3, z: -3 + Math.floor(i / cols) * 3 }); vfx.update(0, 0) })
      frame(0, 0, 20)
    },
    statuses(ids = ['burn', 'poison', 'bleed', 'stun', 'confuse', 'slow', 'frozen', 'fear', 'haste', 'enrage', 'regen', 'invulnerable', 'shield', 'stealth']) {
      clear()
      const cols = 7
      bodies = ids.map((id, i) => {
        const x = -9 + (i % cols) * 3
        const z = -2 + Math.floor(i / cols) * 4
        const u = { x, z, r: 0.45, h: 1.45, vx: -3, vz: 0, statuses: id === 'shield' ? [] : [{ id, t: 9, v: 1 }], shield: id === 'shield' ? 50 : 0 } as unknown as Unit
        const mesh = new Mesh(bodyGeo, bodyMat)
        mesh.position.set(x, 0.77, z)
        scene.add(mesh)
        return { u, mesh }
      })
      frame(0, 0, 22)
    },
    marks(part = 0) {
      clear()
      // (The app may have built a place behind this page: its hills are not the bench's.)
      layGround(null)
      const boss = { id: 1, alive: true, action: null, rank: 'boss' } as unknown as Unit
      if (part === 0) {
        // One row a shape, four moments of its wait each.
        const at = [0.12, 0.45, 0.75, 1 - 1e-3]
        const foe = { a: 0, w: 0, dur: 1, team: 1 as const }
        at.forEach((k, i) => {
          const x = -13.5 + i * 5.2
          vfx.teles.add({ ...foe, shape: 'circle', x, z: -9, r: 2 }, null, -k)
          vfx.teles.add({ ...foe, shape: 'circle', x, z: -3.6, r: 2.3 }, { ...boss, x, z: -3.6 } as Unit, -k)
          vfx.teles.add({ ...foe, shape: 'cone', x: x - 1.6, z: -0.6, r: 3.6, w: 0.55, a: 0.55 }, null, -k)
          vfx.teles.add({ ...foe, shape: 'cone', x: x - 1.6, z: 3.8, r: 4, w: 0.8, a: 0.8, charged: true }, boss, -k)
          vfx.teles.add({ ...foe, shape: 'line', x: x - 2.2, z: 9.4, r: 4.4, w: 0.7, a: Math.PI / 2 }, null, -k)
          const x2 = 8.2 + i * 2.6
          vfx.teles.add({ ...foe, team: 0, shape: 'circle', x: x2, z: -9, r: 1.15 }, null, -k)
          vfx.teles.add({ ...foe, shape: 'circle', x: x2, z: -6, r: 0.8 }, null, -k)
          vfx.teles.add({ ...foe, shape: 'frame', x: x2, z: -2.6, r: 1.2, w: 0.5 }, null, -k)
          vfx.teles.add({ ...foe, shape: 'line', x: x2, z: -0.4, r: 3.6, w: 0.35 }, null, -k)
          vfx.teles.add({ ...foe, team: 0, shape: 'line', x: x2, z: 4.4, r: 3.6, w: 0.5 }, null, -k)
        })
        frame(1.6, 0.6, 32)
        return
      }
      const stamp = vfx.teles.stamp.bind(vfx.teles)
      const c = (hex: string): Color => new Color(hex)
      const fields: Array<[string, number]> = [['#ff7a1a', 1], ['#8dff5a', 1], ['#9fdcff', 1], ['#ffd84a', 0], ['#7fd8ff', 0], ['#ff5a5a', 0]]
      laid.push(() => {
        fields.forEach(([hex, foe], i) => stamp(MARK.field, -13 + i * 4.4, -8, 0, 0.045, 1.8, foe, 0, 0, 1, c(hex)))
        ;['#ffffff', '#ffd24a', '#ff7a1a', '#7fd8ff', '#c08aff', '#8dff5a'].forEach((hex, i) => stamp(MARK.ring, -13 + i * 4.4, -3.6, 0, 0.06, 0.5 + i * 0.3, 0, 0.2, i / 6, 1, c(hex)))
        ;['#ffffff', '#ffd24a', '#ff5a5a', '#7fd8ff'].forEach((hex, i) => stamp(MARK.crescent, -13 + i * 4.4, 0.6, Math.PI, 0.2, 2.2, 1.1, 0, i * 0.2, 1, c(hex)))
        stamp(MARK.presence, 13, -2.2, 0, 0.05, 2.4, 0, 0, 0, 0.85, c('#ff5a5a'))
      })
      ;([0, 1, 2, 3] as const).forEach((rank) => {
        const m = new Markers(scene)
        markers.push(m)
        const x = -13 + rank * 4.4
        m.hero(x, 7.6, 0.45, rank === 0)
        m.target(x, 4.4, 0.5 + rank * 0.18, true, true, rank)
        if (rank === 0) { m.tapAt(-8.6, 7.6); m.allies([{ x: -10.8, z: 7.6, r: 0.4 }]) }
        if (rank === 1) m.drag(true, -7, 7.6, -2.5, 7.6, true)
        if (rank === 2) m.aim(true, 6.5, 6.6, 3.6, 7.6, 5.4, 1.4, '#ffb04a', true)
        if (rank === 3) { m.aim(true, 13, 6.6, 3.2, 14, 5.2, 1.4, '#ffb04a', false); m.drag(true, -1.6, 8.6, 1.6, 8.6, false) }
      })
      {
        const m = new Markers(scene)
        markers.push(m)
        m.hero(0, 0, 0.45, false)
        m.aim(true, 5, 1.6, 0, 9.4, 1.6, 0, '#7fd8ff', true)
      }
      frame(1, 0.4, 33)
    },
    play(e) {
      vfx.play({ t: 'fx', ...e } as Extract<SimEvent, { t: 'fx' }>, () => 1.4)
    },
    impact(o) {
      vfx.impact({ x: 0, y: 0.9, z: 0, dx: 1, dz: 0, type: 'physical', blow: 'slash', heavy: false, crit: false, dot: false, size: 0.5, toHero: false, ...o })
    },
    reel(ask, w = 17) {
      clear()
      layGround(null)
      reel = new Reel(ask)
      ground.position.set(reel.at.x, 0, reel.at.z)
      frame(reel.at.x, reel.at.z, w)
    },
    death(big, color = '#c04a3a') {
      vfx.death(view.x, view.z, 1.4, color, big)
    },
    pause(on) { paused = on; last = performance.now() },
    step(dt, frames = 1) {
      for (let i = 0; i < frames; i++) tick(dt)
    },
    ground: setGround,
    frame,
    clear,
    dispose() {
      clear()
      cancelAnimationFrame(raf)
      vfx.dispose()
      renderer.dispose()
      renderer.domElement.remove()
      if ((window as unknown as { __fxbench?: FxBench }).__fxbench === bench) delete (window as unknown as { __fxbench?: FxBench }).__fxbench
    }
  }
  frame(0, 0, 18)
  loop()
  ;(window as unknown as { __fxbench?: FxBench }).__fxbench = bench
  return bench
}
