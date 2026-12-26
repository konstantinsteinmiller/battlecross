import { Group, Mesh, type BufferGeometry, type Scene } from 'three'
import { sfx } from '../audio/sfx'
import { sceneQuality } from '../engine/quality'
import { BOMB_FLIGHT, type ArenaAct } from '../sim/arenaWaves'
import type { Sim } from '../sim/world'
import { celVC, outlineMat } from './cel'
import { boulder, sculptProp } from './sculpt/propDraw'
import { withParts, type TownParts } from './sculpt/townParts'
import { groundAt } from './ground'
import { lineOf, merge, paint, rbox, rcone, rcyl, sph, ell, xform } from './kit'
import type { Vfx } from './vfx'

/**
 * ─── The colosseum's wave props (roadmap #237) ───────────────────────────────
 *
 * What a wave brings onto the sand besides its horde: the war chariots that circle it (a box on two spoked wheels with a bomb crate
 * and a pennant), and the catapults that stand against the wall (a frame, an axle and a throwing arm that swings when a shell is
 * thrown). The sim keeps where they are (`sim.arenaAct`); this only draws them, and takes them away when the wave is down.
 */

const P = (g: BufferGeometry, hex: string, p?: [number, number, number], r?: [number, number, number], s?: number | [number, number, number]): BufferGeometry =>
  xform(paint(g, hex), p, r, s ?? 1)

export interface WavePieceGeo { lit: BufferGeometry[] }

const OAK = '#8a5e38'
const OAK2 = '#6a4628'
const IRON = '#3e3a3a'
const IRON2 = '#5a5452'
const STONE = '#8a8478'
const RED = '#c8402e'
const GOLD = '#e8c040'
const BOMB = '#24222a'
const HIDE = '#7a5238'
const HIDE2 = '#6a442e'
const MANE = '#2a1e18'

/** A chariot's wheel radius (m). */
const WHEEL_R = 0.55

/** The chariot's body, facing +z: a deck, boards, a yoke pole forward, a crate of bombs and a pennant. */
const chariotBody = (): WavePieceGeo => ({
  lit: [
    P(rbox(1.5, 0.14, 2.0, 0.3, 8, 3), OAK2, [0, 0.5, 0]),
    // Side boards, a high back, a low curved rail at the front.
    P(rbox(0.1, 0.42, 1.8, 0.3, 3, 8), OAK, [0.7, 0.8, -0.05]),
    P(rbox(0.1, 0.42, 1.8, 0.3, 3, 8), OAK, [-0.7, 0.8, -0.05]),
    P(rbox(1.3, 0.5, 0.1, 0.3, 8, 4), OAK, [0, 0.85, -0.86]),
    P(rbox(1.3, 0.26, 0.1, 0.3, 8, 3), OAK, [0, 0.74, 0.86]),
    // Gold trim along the top of the boards.
    P(rbox(0.14, 0.06, 1.84, 0.3, 3, 3), GOLD, [0.7, 1.03, -0.05]),
    P(rbox(0.14, 0.06, 1.84, 0.3, 3, 3), GOLD, [-0.7, 1.03, -0.05]),
    // The axle under the deck, and the yoke pole and its bar.
    P(rcyl(0.06, 1.9, 0.02, 8, 1), IRON, [0, 0.55, -0.1], [0, 0, Math.PI / 2]),
    P(rbox(0.14, 0.14, 1.9, 0.3, 3, 8), OAK2, [0, 0.52, 1.85], [-0.06, 0, 0]),
    P(rbox(1.1, 0.1, 0.1, 0.3, 8, 3), OAK2, [0, 0.6, 2.7]),
    // The bomb crate in the back, three bombs with their fuses on the deck, a pennant pole at the back corner.
    P(rbox(0.7, 0.34, 0.5, 0.25, 6, 4), OAK2, [-0.28, 0.74, -0.5]),
    P(sph(0.19, 10, 7), BOMB, [0.3, 0.72, -0.5]),
    P(sph(0.19, 10, 7), BOMB, [0.3, 0.72, 0.0]),
    P(sph(0.19, 10, 7), BOMB, [-0.25, 0.72, 0.1]),
    P(rcyl(0.025, 0.14, 0.01, 6, 1), IRON2, [0.3, 0.95, -0.5]),
    P(rcyl(0.025, 0.14, 0.01, 6, 1), IRON2, [0.3, 0.95, 0.0]),
    P(rcyl(0.025, 0.14, 0.01, 6, 1), IRON2, [-0.25, 0.95, 0.1]),
    P(rcyl(0.035, 1.5, 0.01, 6, 1), IRON2, [0.6, 1.5, -0.8]),
    P(rbox(0.5, 0.34, 0.04, 0.3, 6, 3), RED, [0.6, 2.0, -0.55])
  ]
})

/** A draught horse, facing +z, without its legs: body, neck, head, ears, mane, tail and a red blanket. */
const horseBody = (): WavePieceGeo => ({
  lit: [
    P(ell(0.3, 0.32, 0.8, 12, 8), HIDE, [0, 1.05, 0]),
    P(rcyl(0.14, 0.7, 0.04, 8, 1), HIDE, [0, 1.47, 0.77], [0.7, 0, 0]),
    P(rbox(0.22, 0.26, 0.5, 0.4, 4, 4), HIDE2, [0, 1.8, 1.17], [0.5, 0, 0]),
    P(rcone(0.05, 0.01, 0.16, 0.01, 5), HIDE2, [0.07, 2.0, 1.02]),
    P(rcone(0.05, 0.01, 0.16, 0.01, 5), HIDE2, [-0.07, 2.0, 1.02]),
    P(rbox(0.07, 0.55, 0.12, 0.3, 3, 4), MANE, [0, 1.6, 0.6], [0.7, 0, 0]),
    P(rcyl(0.05, 0.62, 0.02, 6, 1), MANE, [0, 0.82, -0.95], [-0.25, 0, 0]),
    P(rbox(0.66, 0.08, 0.5, 0.3, 6, 3), RED, [0, 1.38, 0.1])
  ]
})
/** One leg hanging from its hip (the origin): a cannon and a hoof. */
const horseLeg = (): WavePieceGeo => ({
  lit: [
    P(rcyl(0.075, 0.85, 0.03, 6, 1), HIDE2, [0, -0.42, 0]),
    P(rcyl(0.095, 0.1, 0.02, 6, 1), IRON, [0, -0.85, 0])
  ]
})
/** The bomb a chariot throws: a black ball with a fuse. */
const bombShot = (): WavePieceGeo => ({
  lit: [P(sph(0.24, 10, 7), BOMB, [0, 0, 0]), P(rcyl(0.03, 0.18, 0.01, 6, 1), IRON2, [0, 0.27, 0]), P(sph(0.06, 6, 4), RED, [0, 0.38, 0])]
})
/** Where the horses stand ahead of the pole (z) and how far apart (x). */
const HORSE_Z = 3.55
const HORSE_X = 0.46

/** One wheel, its axis along x: a rim, a hub and four spokes across it. */
const wheel = (): WavePieceGeo => {
  const lit: BufferGeometry[] = [
    P(rcyl(WHEEL_R, 0.14, 0.04, 16, 1), OAK2, [0, 0, 0], [0, 0, Math.PI / 2]),
    P(rcyl(0.14, 0.22, 0.05, 10, 1), IRON, [0, 0, 0], [0, 0, Math.PI / 2])
  ]
  for (let k = 0; k < 4; k++) lit.push(P(rbox(0.07, 0.08, WHEEL_R * 1.8, 0.3, 3, 3), OAK, [0, 0, 0], [k * Math.PI / 4, 0, 0]))
  return { lit }
}

/** The catapult's frame, facing +z (the throw): skids, cross beams, two uprights and the axle through them. */
const catapultFrame = (): WavePieceGeo => sculptProp(['sandCatapult']) ?? ({
  lit: [
    P(rbox(0.2, 0.18, 2.4, 0.3, 3, 8), OAK2, [0.75, 0.2, 0]),
    P(rbox(0.2, 0.18, 2.4, 0.3, 3, 8), OAK2, [-0.75, 0.2, 0]),
    P(rbox(1.7, 0.16, 0.18, 0.3, 8, 3), OAK, [0, 0.36, 0.8]),
    P(rbox(1.7, 0.16, 0.18, 0.3, 8, 3), OAK, [0, 0.36, -0.8]),
    P(rbox(0.18, 1.2, 0.2, 0.3, 3, 8), OAK, [0.6, 0.9, 0.1]),
    P(rbox(0.18, 1.2, 0.2, 0.3, 3, 8), OAK, [-0.6, 0.9, 0.1]),
    // Braces from the skids up to the uprights.
    P(rbox(0.1, 0.9, 0.12, 0.3, 3, 6), OAK2, [0.6, 0.75, 0.62], [0.55, 0, 0]),
    P(rbox(0.1, 0.9, 0.12, 0.3, 3, 6), OAK2, [-0.6, 0.75, 0.62], [0.55, 0, 0]),
    P(rbox(0.1, 0.9, 0.12, 0.3, 3, 6), OAK2, [0.6, 0.75, -0.42], [-0.55, 0, 0]),
    P(rbox(0.1, 0.9, 0.12, 0.3, 3, 6), OAK2, [-0.6, 0.75, -0.42], [-0.55, 0, 0]),
    P(rcyl(0.07, 1.75, 0.02, 8, 1), IRON, [0, ARM_Y, 0.1], [0, 0, Math.PI / 2]),
    // A stack of stones beside it.
    P(sph(0.22, 9, 6), STONE, [1.25, 0.2, 0.7]),
    P(sph(0.2, 9, 6), STONE, [1.5, 0.19, 0.4]),
    P(sph(0.2, 9, 6), STONE, [1.35, 0.5, 0.55])
  ]
})
/** Height and place of the arm's pivot on the frame. */
const ARM_Y = 1.45
const ARM_Z = 0.1

/** The throwing arm about its pivot, facing +z when thrown: the long end behind (the bucket, the stone), a weight on the short end. */
const catapultArm = (): WavePieceGeo => sculptProp(['sandArm']) ?? ({
  lit: [
    P(rbox(0.16, 0.16, 2.3, 0.3, 3, 10), OAK, [0, 0, -0.4]),
    P(rbox(0.6, 0.5, 0.6, 0.2, 6, 4), STONE, [0, -0.1, 0.8]),
    P(rbox(0.62, 0.52, 0.12, 0.2, 6, 3), IRON, [0, -0.1, 0.8]),
    // The bucket at the long end.
    P(rbox(0.6, 0.1, 0.6, 0.3, 6, 3), OAK2, [0, 0.02, -1.45]),
    P(rbox(0.6, 0.2, 0.08, 0.3, 6, 3), OAK2, [0, 0.14, -1.75]),
    P(rbox(0.08, 0.2, 0.5, 0.3, 3, 6), OAK2, [0.3, 0.14, -1.45]),
    P(rbox(0.08, 0.2, 0.5, 0.3, 3, 6), OAK2, [-0.3, 0.14, -1.45])
  ]
})
/** The stone in the bucket (it leaves with the throw). */
const catapultStone = (): WavePieceGeo => ({ lit: boulder([0.27, 0.27, 0.27], STONE, [0, 0.35, -1.45]) ?? [P(sph(0.27, 10, 7), STONE, [0, 0.35, -1.45])] })

/** Every piece, for the geometry audits. */
export const waveProps = (): Record<'chariot' | 'wheel' | 'catapult' | 'arm' | 'stone' | 'horse' | 'leg' | 'shot', WavePieceGeo> =>
  ({ chariot: chariotBody(), wheel: wheel(), catapult: catapultFrame(), arm: catapultArm(), stone: catapultStone(), horse: horseBody(), leg: horseLeg(), shot: bombShot() })

/** The arm's angle about x: at rest (long end low behind) and at the top of the throw (long end up and over, forward). */
const ARM_REST = -0.95
const ARM_THROWN = 2.15
/** Seconds the arm takes to swing, to hold, and to wind back. */
const SWING = 0.22
const HOLD = 0.35
const WIND = 1.3

/** Both are drawn a little larger than life: the sand is wide and the camera is high. */
const CATAPULT_SCALE = 1.3
const CHARIOT_SCALE = 1.15

const ease = (k: number): number => k * k * (3 - 2 * k)

interface Wheeled { g: Group; wheels: Group[]; legs: Group[]; shot: Group; dist: number; puff: number }
interface Thrower { g: Group; arm: Group; stone: Group; fired: number }

export class ArenaWaveProps {
  private root = new Group()
  private geos: BufferGeometry[] = []
  private low = sceneQuality() === 'low'
  private cur: ArenaAct | null = null
  private chariots: Wheeled[] = []
  private throwers: Thrower[] = []
  /** Seconds since the props began to come (rising) or to leave (falling), and the groups still on their way out. */
  private grow = 0
  private leaving: Array<{ g: Group; t: number }> = []

  /** `parts`: the place's sculpts (the props are built as their act opens, long after the level). */
  constructor(private sim: Sim, private vfx: Vfx, private parts: TownParts | null = null) {}

  build(scene: Scene): void {
    scene.add(this.root)
  }

  private cache = new Map<string, BufferGeometry>()

  /** A piece as a drawn group; one geometry per kind, however many of it stand. */
  private mesh(key: string, make: () => WavePieceGeo): Group {
    const g = new Group()
    let geo = this.cache.get(key)
    if (!geo) { geo = withParts(this.parts, () => merge(make().lit)); this.cache.set(key, geo); this.geos.push(geo) }
    const body = new Mesh(geo, celVC())
    const line = new Mesh(lineOf(geo), outlineMat())
    line.renderOrder = -1
    g.add(body, line)
    return g
  }

  private open(act: ArenaAct): void {
    for (const c of act.chariots) {
      const g = new Group()
      g.add(this.mesh('chariot', chariotBody))
      const wheels: Group[] = []
      const legs: Group[] = []
      // Two horses in the yoke, their legs a diagonal pair at a time.
      for (const sx of [-1, 1]) {
        const horse = this.mesh('horse', horseBody)
        horse.position.set(sx * HORSE_X, 0, HORSE_Z)
        for (const [lx, lz, ph] of [[-0.18, 0.5, 0], [0.18, 0.5, Math.PI], [-0.18, -0.5, Math.PI], [0.18, -0.5, 0]] as const) {
          const leg = this.mesh('leg', horseLeg)
          leg.position.set(lx, 0.85, lz)
          leg.userData.phase = ph + (sx > 0 ? 0.5 : 0)
          horse.add(leg)
          legs.push(leg)
        }
        g.add(horse)
      }
      for (const sx of [-1, 1]) {
        const w = this.mesh('wheel', wheel)
        w.position.set(sx * 0.9, WHEEL_R, -0.1)
        g.add(w)
        wheels.push(w)
      }
      g.position.set(c.x, groundAt(c.x, c.z), c.z)
      g.rotation.y = c.h
      g.scale.setScalar(CHARIOT_SCALE)
      this.root.add(g)
      // The bomb in the air is its own piece in the world, not the cart's.
      const shot = this.mesh('shot', bombShot)
      shot.visible = false
      this.root.add(shot)
      this.chariots.push({ g, wheels, legs, shot, dist: 0, puff: 0 })
    }
    for (const c of act.catapults) {
      const g = new Group()
      g.add(this.mesh('frame', catapultFrame))
      const arm = this.mesh('arm', catapultArm)
      arm.position.set(0, ARM_Y, ARM_Z)
      arm.rotation.x = ARM_REST
      const stone = this.mesh('stone', catapultStone)
      arm.add(stone)
      g.add(arm)
      g.position.set(c.x, groundAt(c.x, c.z), c.z)
      g.rotation.y = c.h
      g.scale.setScalar(CATAPULT_SCALE)
      this.root.add(g)
      this.throwers.push({ g, arm, stone, fired: -1 })
    }
    this.grow = 0
  }

  private close(): void {
    for (const c of this.chariots) { this.leaving.push({ g: c.g, t: 0 }); this.root.remove(c.shot) }
    for (const c of this.throwers) this.leaving.push({ g: c.g, t: 0 })
    this.chariots.length = 0
    this.throwers.length = 0
  }

  update(dt: number): void {
    const act = this.sim.arenaAct
    if (act !== this.cur) {
      if (this.cur) this.close()
      this.cur = act
      if (act) this.open(act)
    }
    // Props come up out of the sand, and sink back into it when the wave is down.
    this.grow = Math.min(1, this.grow + dt / 0.5)
    const up = ease(this.grow)
    if (act) {
      act.chariots.forEach((c, i) => {
        const w = this.chariots[i]
        if (!w) return
        const gy = groundAt(c.x, c.z)
        const step = Math.hypot(c.x - w.g.position.x, c.z - w.g.position.z)
        w.dist += step
        // A little bob on the stones; the wheels turn with the ground they cover.
        w.g.position.set(c.x, gy - (1 - up) * 1.2 + Math.abs(Math.sin(w.dist * 2.6)) * 0.04, c.z)
        w.g.rotation.y = c.h
        w.g.rotation.z = Math.sin(w.dist * 1.7) * 0.015
        for (const wh of w.wheels) wh.rotation.x = w.dist / WHEEL_R
        // A gallop: the legs swing with the ground covered.
        for (const lg of w.legs) lg.rotation.x = Math.sin(w.dist * 1.9 + (lg.userData.phase as number)) * 0.65
        // A thrown bomb flies from the cart to where it lands, in an arc.
        const b = c.bomb
        const k = b ? (this.sim.time - b.t0) / BOMB_FLIGHT : 2
        w.shot.visible = k >= 0 && k < 1
        if (b && w.shot.visible) {
          const x = b.x0 + (b.x - b.x0) * k
          const z = b.z0 + (b.z - b.z0) * k
          w.shot.position.set(x, groundAt(x, z) + 1.4 * (1 - k) + 0.25 + Math.sin(k * Math.PI) * 3.2, z)
          w.shot.rotation.z = k * 9
        }
        w.puff -= dt
        if (w.puff <= 0 && !this.low) {
          w.puff = 0.1
          const bx = c.x - Math.sin(c.h) * 1.2
          const bz = c.z - Math.cos(c.h) * 1.2
          this.vfx.particles.emit({
            x: bx + (Math.random() - 0.5) * 1.2, y: 0.15, z: bz + (Math.random() - 0.5) * 1.2, vx: (Math.random() - 0.5) * 0.6, vy: 0.5 + Math.random() * 0.4, vz: (Math.random() - 0.5) * 0.6,
            color: '#c9b08a', size: 0.22 + Math.random() * 0.12, sizeEnd: 0.5, life: 0.55 + Math.random() * 0.3, gravity: -0.4, drag: 1.2
          })
        }
      })
      act.catapults.forEach((c, i) => {
        const t = this.throwers[i]
        if (!t) return
        t.g.position.y = groundAt(c.x, c.z) - (1 - up) * 2
        // A new throw: the arm goes, the stone with it, a puff of dust and a creak.
        if (c.firedAt >= 0 && c.firedAt !== t.fired) {
          t.fired = c.firedAt
          sfx('hitHeavy', 0, 0.45)
          if (!this.low) {
            for (let q = 0; q < 6; q++) {
              this.vfx.particles.emit({
                x: c.x + (Math.random() - 0.5) * 1.6, y: 0.3, z: c.z + (Math.random() - 0.5) * 1.6, vx: (Math.random() - 0.5) * 1.4, vy: 0.8 + Math.random() * 0.8, vz: (Math.random() - 0.5) * 1.4,
                color: '#cdb890', size: 0.25, sizeEnd: 0.6, life: 0.7, gravity: -0.3, drag: 1
              })
            }
          }
        }
        const since = t.fired >= 0 ? this.sim.time - t.fired : 99
        let a = ARM_REST
        if (since < SWING) a = ARM_REST + (ARM_THROWN - ARM_REST) * ease(since / SWING)
        else if (since < SWING + HOLD) a = ARM_THROWN
        else if (since < SWING + HOLD + WIND) a = ARM_THROWN + (ARM_REST - ARM_THROWN) * ease((since - SWING - HOLD) / WIND)
        t.arm.rotation.x = a
        // The stone is in the bucket until it goes, and back in it once the arm is wound down.
        t.stone.visible = since >= SWING + HOLD + WIND * 0.7 || t.fired < 0
      })
    }
    for (let i = this.leaving.length - 1; i >= 0; i--) {
      const l = this.leaving[i]!
      l.t += dt
      l.g.position.y -= dt * 2.4
      if (l.t >= 0.6) {
        this.root.remove(l.g)
        this.leaving.splice(i, 1)
      }
    }
  }

  dispose(): void {
    this.root.parent?.remove(this.root)
    for (const g of this.geos) g.dispose()
    this.geos.length = 0
  }
}
