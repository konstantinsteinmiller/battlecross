import { AdditiveBlending, Color, DoubleSide, Mesh, MeshBasicMaterial, PlaneGeometry, type BufferGeometry } from 'three'
import { beamTexture, glowTexture } from './textures'

/**
 * ─── A herb that calls to be picked (owner, 2026-12-13) ──────────────────────
 *
 * On the first level and the Sunford Plains a flower was scenery to nineteen
 * players in twenty: nothing said it could be taken. There every herb now
 * stands in a pool of its own light with a thin shaft of it rising over the
 * bloom, both breathing, quicker and brighter as the hero comes near; the
 * level's props add motes rising through the shaft and a ring that runs out
 * over the grass (`levelProps.ts`).
 *
 * Both parts are light, not surfaces: additive, see-through, writing no depth,
 * so the pool lying a few centimetres over the ground can never fight it. The
 * shaft is an upright plane facing the camera (the view never turns), standing
 * a hand behind the plant, so the bloom is seen in front of its light and not
 * washed out by it.
 */

/** The pool's radius, the shaft's height and its width at the foot (m), and how far behind the plant it stands. */
export const BECKON_HALO_R = 1.3
export const BECKON_SHAFT_H = 3.1
export const BECKON_SHAFT_W = 1.5
export const BECKON_SHAFT_BACK = 0.22
/** From this far (m) the beckon answers the hero: quicker and brighter the nearer he is. */
export const BECKON_NEAR = 8
/** The pool lies this far over the ground (m). */
export const BECKON_LIFT = 0.07
/** Motes rise this often (s; the low tier a third as often), a ring runs out this often. */
export const BECKON_MOTE_S = 0.2
export const BECKON_RING_S = 1.7

export interface Beckon {
  halo: Mesh
  shaft: Mesh
  haloMat: MeshBasicMaterial
  shaftMat: MeshBasicMaterial
  /** The light's own colour (the bloom's, warmed): the motes and the ring wear it too. */
  color: string
  /** The breath's phase (it runs faster near the hero), and the seconds to the next mote and ring. */
  beat: number
  mote: number
  ring: number
}

let haloGeo: BufferGeometry | null = null
let shaftGeo: BufferGeometry | null = null
const geos = (): { halo: BufferGeometry; shaft: BufferGeometry } => {
  if (!haloGeo) {
    haloGeo = new PlaneGeometry(2, 2)
    haloGeo.rotateX(-Math.PI / 2)
  }
  shaftGeo ??= new PlaneGeometry(1, 1)
  return { halo: haloGeo, shaft: shaftGeo }
}

const light = (map: MeshBasicMaterial['map'], color: Color): MeshBasicMaterial =>
  new MeshBasicMaterial({ color, map, transparent: true, opacity: 0, depthWrite: false, side: DoubleSide, blending: AdditiveBlending, toneMapped: false })

/** The light of one herb, standing at (x, gy, z); `phase` keeps a field of them from breathing as one. */
export const makeBeckon = (bloom: string, x: number, gy: number, z: number, phase = 0): Beckon => {
  const g = geos()
  // The bloom's own colour, warmed towards sunlight: a green fern glows as gold-green, not as grass.
  const pool = new Color(bloom).lerp(new Color('#fff4b8'), 0.4)
  const beam = new Color(bloom).lerp(new Color('#fffbe0'), 0.6)
  const haloMat = light(glowTexture(), pool)
  const shaftMat = light(beamTexture(), beam)
  const halo = new Mesh(g.halo, haloMat)
  halo.name = 'herbHalo'
  halo.position.set(x, gy + BECKON_LIFT, z)
  halo.renderOrder = 3
  const shaft = new Mesh(g.shaft, shaftMat)
  shaft.name = 'herbShaft'
  shaft.position.set(x, gy + BECKON_SHAFT_H / 2, z - BECKON_SHAFT_BACK)
  shaft.renderOrder = 5
  const b: Beckon = { halo, shaft, haloMat, shaftMat, color: `#${pool.getHexString()}`, beat: phase, mote: 0.1 + (phase % 1) * BECKON_MOTE_S, ring: 0.4 + (phase % 1) * BECKON_RING_S }
  stepBeckon(b, 0, Infinity, 0, gy)
  return b
}

/**
 * One frame of it: `dist` the hero's distance (m), `pop` how far a picked herb's hop has run (0 growing … 1 gone),
 * `gy` the ground under it. Returns the breath (0..1), for the bloom itself to swell with.
 */
export const stepBeckon = (b: Beckon, dt: number, dist: number, pop: number, gy: number): number => {
  const call = dist < BECKON_NEAR ? 1 - dist / BECKON_NEAR : 0
  b.beat += dt * (2.6 + call * 3.4)
  const k = 0.5 + 0.5 * Math.sin(b.beat)
  const live = Math.max(0, 1 - pop)
  b.halo.scale.setScalar(BECKON_HALO_R * (0.82 + 0.3 * k + 0.5 * pop))
  b.haloMat.opacity = Math.min(1, 0.46 + 0.26 * k + 0.22 * call) * live
  const h = BECKON_SHAFT_H * (0.88 + 0.16 * k)
  b.shaft.scale.set(BECKON_SHAFT_W * (1 + 0.14 * k), h, 1)
  b.shaft.position.y = gy + h / 2
  b.shaftMat.opacity = Math.min(1, 0.5 + 0.24 * k + 0.2 * call) * live
  return k
}

export const showBeckon = (b: Beckon, on: boolean): void => {
  b.halo.visible = on
  b.shaft.visible = on
}
