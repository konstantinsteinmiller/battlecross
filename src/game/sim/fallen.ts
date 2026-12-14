import { CELL } from './grid'
import { K_GROUND } from './zoneFeatures'
import { mulberry32 } from './rng'
import { plainStats } from './stats'
import type { Dresser } from './dressing'
import type { Unit } from './types'
import type { Sim } from './world'

/**
 * ─── The robbed caravan's guards on the first level's road (roadmap #255) ─────
 *
 * The story of the forest, told before anyone says a word: a caravan was robbed here, and the robbers are close.
 *
 *   • where the rune stone stood (#273 took the puzzle away and kept its place), a guard lies dead on his face, arms and legs flung
 *     wide, a spear in his back (by the start, where the level has no such place);
 *   • up and to the right of the first chest, a second guard sits in the grass with a knife in his belly. When the hero is on
 *     his feet he raises a hand and waves (again now and then, while the hero is not near); when the hero comes right up to
 *     him he says his last words, "Raiders… north…", without being spoken to, then falls back, a hand on his chest, and
 *     says no more;
 *   • a third lies dead just past the cart the hero pushes aside on the long road;
 *   • a fourth lies on his back on the way on out of the two goblins' room, a sword standing in his belly and his broken shield
 *     beside him (owner, 2026-12-13), in sight of that fight. When the goblins are down the sword tips over and clatters to the
 *     ground, bouncing once, and the man's limbs move for a second and a half; then he is still (`stepGutted`): the eye is drawn
 *     to the way on.
 *
 * And what fell off the wagons as they fled north: grain sacks along the way, and a few spilled coal nuggets, up to the clearing
 * of the three broken-down wagons (the trapdoor); more sacks from there up the road to the palisade.
 *
 * The guards are units of the `npc` rank (nothing fights them, nothing pushes them); `u.wounded` says how each lies and the
 * view poses him by it (`gfx/rigs/anim.ts`). The level plans where they are (`placeFallen`, from `zoneGen.ts`).
 */

/** The guards' unit kinds (their looks: `gfx/rigs/looks.ts`). */
export const GUARD_KINDS = ['caravanGuard', 'caravanGuardB', 'caravanGuardC'] as const
/** The dying guard's last words (a bark: his bubble and his voice). */
export const DYING_LINE = 'dlg.bark.caravanGuard.raiders.1'
/** The hero this close (m) to the dying guard: he speaks. */
export const DYING_TALK_R = 2.3
/** By the road up (`FallenPlan.passZ`): his row counts as reached this far (m) short of it, and only within this far of him. */
export const PASS_AHEAD = 1.2
export const PASS_HEARD = 12
/** From his first word to his fall onto his back, seconds (the line is said by then). */
export const DYING_FALL_AFTER = 4.4
/** How long the fall takes (the view's), seconds. */
export const DYING_FALL_S = 1.0
/** The first wave this long after the hero is on his feet; each wave lasts `WAVE_S`; again every `WAVE_EVERY` s, at most `WAVE_MAX` times. */
export const WAVE_FIRST = 1.2
export const WAVE_S = 2.2
export const WAVE_EVERY = 7
export const WAVE_MAX = 6
/** He waves only while the hero is this near (m): someone who could see it. */
export const WAVE_SEEN = 16
/** The sitting guard's height (m): his bubble sits over his head, not over a standing man's. */
export const SITTING_H = 0.95

export type FallenPose = 'spear' | 'dying' | 'slain' | 'gutted'
/** The sword in the fourth guard tips over this long after the goblins fell (s); its fall, with its bounce, and the limbs' last
 *  movements run this long from then (the view's: `gfx/rigs/anim.ts`, `gfx/rigs/wounds.ts`). */
export const SWORD_FALL_AFTER = 0.55
export const SWORD_FALL_S = 1.1
export const TWITCH_S = 1.5
/** When the falling sword first meets the ground, and when it comes down again off its bounce (s into the fall): the two clatters. */
export const SWORD_HITS: readonly [number, number] = [0.42, 0.78]
/** The count stops here (s): the sword lies, he is stiff. */
export const STIR_END = 4
/** His broken shield lies this far from him (m), on his left. */
export const SHIELD_OFF = 0.95

/** A guard on the road: where he lies, which way his head points (radians, as a unit's facing), how. */
export interface FallenGuardPlan { x: number; z: number; a: number; pose: FallenPose }

export interface FallenPlan {
  guards: FallenGuardPlan[]
  /** The dying guard sits by the road up to the trapdoor (owner's batch of 2026-12-05): the row (z, m) whose crossing on the way up
   *  says his last words however far to the side the hero walks. */
  passZ?: number
}

export interface FallenState {
  /** The dying guard's unit (0: none). */
  dying: number
  phase: 'wait' | 'talk' | 'down'
  /** Seconds into the phase. */
  t: number
  waves: number
  /** Seconds until the next wave. */
  next: number
  /** The row whose crossing (going up the screen) says his words (`FallenPlan.passZ`), and that the hero has crossed it. */
  passZ?: number
  passed?: boolean
}

// ─── The plan ──────────────────────────────────────────────────────────────

export interface FallenCtx {
  seed: number
  w: number
  h: number
  solid: Uint8Array
  kind: Uint8Array
  sealed: Uint8Array
  /** Where the hero lands, and the first chest (with the spot he opens it from). */
  start: { x: number; z: number }
  chest: { x: number; z: number; sx: number; sz: number } | null
  /** The road on from the dummy's clearing (a) to the trapdoor's (b): the dying guard sits beside it, not by the chest. */
  /** `at`: how far up the way from `a` to `b` he sits (shares of it, in the order tried; default about the middle). */
  corridor?: { a: { x: number; z: number }; b: { x: number; z: number }; at?: readonly number[] }
  /** Where the first visit's rune stone stood (#273): the speared guard lies there. */
  stone?: { x: number; z: number }
  /** The road up to the trapdoor's clearing (metres, start first; the last point the hatch), and on from there to the palisade. */
  toHatch: ReadonlyArray<{ x: number; z: number }>
  toGate: ReadonlyArray<{ x: number; z: number }>
  /** The cart across the long road (its middle; the hero comes from +Z and goes on toward -Z). */
  cart?: { x: number; z: number }
  /** Where the guard with the sword in him lies: on the way on out of the first fight's room. */
  gutted?: { x: number; z: number }
  /** Places nothing is laid on, each with its radius (m): the dummy, plates, the purse, the cart and its niche, herbs, ore… */
  avoid: ReadonlyArray<{ x: number; z: number; r: number }>
}

/** Keep this far (m) from the hatch's middle: its leaves swing up, and nothing lies over the pit. */
const HATCH_CLEAR = 4.2
/** Spacing (m) of the trail's samples, and how far to the side of the road a thing lies. */
const STEP = 2.4
const SIDE = 1.35

/**
 * Where the guards lie and what lies along the road. Pure and seeded (a stream of its own): nothing else in the level moves for
 * it. The sacks and the coal are set pieces with no cells (walked over), laid through `dresser`.
 */
export const placeFallen = (c: FallenCtx, dresser: Dresser): FallenPlan => {
  const { w, h, solid, kind, sealed } = c
  const rng = mulberry32((c.seed ^ 0x2550fa11) >>> 0)
  const taken: Array<{ x: number; z: number; r: number }> = [...c.avoid]
  for (const p of dresser.pieces) taken.push({ x: p.x, z: p.z, r: p.cells.length ? 1.6 : 0.9 })
  const cellOk = (i: number, j: number): boolean => i >= 1 && j >= 1 && i < w - 1 && j < h - 1 && !solid[j * w + i] && kind[j * w + i] === K_GROUND && !sealed[j * w + i]
  /** Open ground round a point: the cell and its eight neighbours (`pad`), clear of everything taken by at least `r` (m). */
  const fits = (x: number, z: number, r: number, pad: boolean): boolean => {
    const i = Math.floor(x / CELL)
    const j = Math.floor(z / CELL)
    if (!cellOk(i, j)) return false
    if (pad) for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) if (!cellOk(i + di, j + dj)) return false
    return taken.every(t => Math.hypot(t.x - x, t.z - z) >= t.r + r)
  }
  const mid = (i: number): number => (i + 0.5) * CELL
  const guards: FallenGuardPlan[] = []
  const add = (g: FallenGuardPlan, r: number): void => { guards.push(g); taken.push({ x: g.x, z: g.z, r }) }
  // Keep the hero's landing spot and the opened chest's front free.
  taken.push({ x: c.start.x, z: c.start.z, r: 1.6 })
  if (c.chest) taken.push({ x: c.chest.x, z: c.chest.z, r: 0.9 }, { x: c.chest.sx, z: c.chest.sz, r: 0.9 })

  // The dying guard: up and to the right of the first chest (screen up is -Z), facing the landing spot, so the hero sees him wave.
  // Where the clearing ends right of the chest (a mirrored opening puts the chest by its east wall), up and to the left.
  let passZ: number | undefined
  if (c.corridor) {
    // Beside the road, a little past the middle of the way up, on whichever side has room; he faces the road.
    const { a, b } = c.corridor
    const len = Math.hypot(b.x - a.x, b.z - a.z) || 1
    const ux = (b.x - a.x) / len
    const uz = (b.z - a.z) / len
    found: for (const t of c.corridor.at ?? [0.5, 0.42, 0.58, 0.35, 0.65]) {
      for (const off of [2.6, 3.2, 2.1, 3.8, 1.7]) {
        for (const side of [1, -1]) {
          const x = a.x + ux * len * t - uz * off * side
          const z = a.z + uz * len * t + ux * off * side
          if (!fits(x, z, 0.7, false)) continue
          const rx = a.x + ux * len * t
          const rz = a.z + uz * len * t
          add({ x, z, a: Math.atan2(rx - x, rz - z), pose: 'dying' }, 1.4)
          passZ = z
          break found
        }
      }
    }
  }
  if (c.chest && passZ === undefined) {
    const ci = Math.floor(c.chest.x / CELL)
    const cj = Math.floor(c.chest.z / CELL)
    const right = [[1, -1], [2, -1], [1, -2], [2, -2], [2, 0], [3, -1], [1, 0], [3, -2], [0, -2]] as const
    for (const [di, dj] of [...right, ...right.map(([di, dj]) => [-di, dj] as const)]) {
      const x = mid(ci + di)
      const z = mid(cj + dj)
      if (!fits(x, z, 0.7, false)) continue
      add({ x, z, a: Math.atan2(c.start.x - x, c.start.z - z), pose: 'dying' }, 1.4)
      break
    }
  }
  // The guard with the spear in his back: where the rune stone stood (the owner's pick, after #273 took the stone away), lying
  // across the way so his spread limbs read from above; a step to a side where something stands right on the spot.
  let speared = false
  if (c.stone) {
    const s = c.stone
    for (const [dx, dz] of [[0, 0], [0.6, 0], [-0.6, 0], [0, 0.6], [0, -0.6], [0.9, 0.9], [-0.9, 0.9], [0.9, -0.9], [-0.9, -0.9], [1.4, 0], [-1.4, 0], [0, 1.4], [0, -1.4], [2, 0], [-2, 0], [1.4, 1.4], [-1.4, 1.4], [1.4, -1.4], [-1.4, -1.4], [0, 2], [0, -2]] as const) {
      const x = s.x + dx
      const z = s.z + dz
      if (!fits(x, z, 0.8, false)) continue
      add({ x, z, a: (rng() < 0.5 ? -1 : 1) * (Math.PI / 2) + (rng() - 0.5) * 0.6, pose: 'spear' }, 1.6)
      speared = true
      break
    }
  }
  // Else near the landing spot, on the side away from the chest, a little ahead (north).
  if (!speared) {
    const away = c.chest && c.chest.x > c.start.x ? -1 : 1
    const si = Math.floor(c.start.x / CELL)
    const sj = Math.floor(c.start.z / CELL)
    const tries: Array<[number, number]> = [[3, -2], [3, -1], [4, -2], [2, -3], [4, -1], [3, 0], [2, -2], [4, -3], [3, -3], [5, -2], [2, 1], [3, 1]]
    // Away from the chest on open ground first; then on the chest's side (a clearing narrow on his side); then without the pad.
    const spots = [...tries.map(([di, dj]) => [di * away, dj, true] as const), ...tries.map(([di, dj]) => [-di * away, dj, true] as const), ...tries.map(([di, dj]) => [di * away, dj, false] as const)]
    for (const [di, dj, pad] of spots) {
      const x = mid(si + di)
      const z = mid(sj + dj)
      if (!fits(x, z, 1.0, pad)) continue
      add({ x, z, a: Math.sign(di) * (Math.PI / 2) + (rng() - 0.5) * 0.6, pose: 'spear' }, 1.6)
      break
    }
  }
  // The fourth: on his back on the way on out of the first fight's room, his head up the road, his broken shield at his left hand.
  if (c.gutted) {
    for (const [dx, dz] of [[0, 0], [0.5, 0], [-0.5, 0], [0, 0.6], [0, -0.6], [0.9, 0.4], [-0.9, 0.4], [1.3, 0], [-1.3, 0]] as const) {
      const x = c.gutted.x + dx
      const z = c.gutted.z + dz
      if (!fits(x, z, 0.6, false)) continue
      // (Facing down the screen: his feet toward the camera, the head up the road, so the sword in him stands clear of his body.)
      const a = (rng() - 0.5) * 0.5
      add({ x, z, a, pose: 'gutted' }, 1.5)
      dresser.lay('brokenShield', x + Math.cos(a) * SHIELD_OFF, z - Math.sin(a) * SHIELD_OFF, rng() * Math.PI * 2)
      taken.push({ x: x + Math.cos(a) * SHIELD_OFF, z: z - Math.sin(a) * SHIELD_OFF, r: 0.6 })
      break
    }
  }
  // The third: just past the cart (the side toward the den), lying across the road.
  if (c.cart) {
    for (const [dx, dz] of [[0.4, -2.2], [-0.5, -2.4], [0.6, -3.4], [-0.4, -3.6], [0, -2.8]] as const) {
      const x = c.cart.x + dx
      const z = c.cart.z + dz
      if (!fits(x, z, 0.5, false)) continue
      add({ x, z, a: Math.PI * 0.5 + (rng() - 0.5) * 0.8, pose: 'slain' }, 1.4)
      break
    }
  }

  // ── What fell off the wagons ──
  /** Walk a road, a sample every `STEP` m, and lay what `pick` says at the side of each (alternate sides, a little jitter). */
  const along = (road: ReadonlyArray<{ x: number; z: number }>, from: number, to: number, pick: (q: number) => 'sack' | 'coal' | null): void => {
    let q = 0
    let side = rng() < 0.5 ? -1 : 1
    let walked = 0
    // A sack with no room where it fell is laid at the next sample instead (the first level's road to the trapdoor is short since
    // #Event-Analysis round 3, and the rush's grass and the dying guard take much of it).
    let owed = false
    for (let s = 0; s + 1 < road.length; s++) {
      const a = road[s]!
      const b = road[s + 1]!
      const len = Math.hypot(b.x - a.x, b.z - a.z)
      if (len < 1e-3) continue
      const ux = (b.x - a.x) / len
      const uz = (b.z - a.z) / len
      for (let d = (STEP - (walked % STEP)) % STEP; d < len; d += STEP) {
        const at = walked + d
        if (at < from || at > to) continue
        const picked = pick(q++)
        const what = owed && !picked ? 'sack' : picked
        if (!what) continue
        side = -side
        const off = SIDE * (0.8 + rng() * 0.5)
        let x = a.x + ux * d - uz * off * side
        let z = a.z + uz * d + ux * off * side
        // Not where the road is no road (rock): the other side, then the middle.
        const r = what === 'sack' ? 0.75 : 0.45
        if (!fits(x, z, r, false)) {
          x = a.x + ux * d + uz * off * side
          z = a.z + uz * d - ux * off * side
          if (!fits(x, z, r, false)) { if (what === 'sack') owed = true; continue }
        }
        if (what === 'sack') owed = false
        dresser.lay(what === 'sack' ? 'grainSack' : 'coal', x, z, rng() * Math.PI * 2)
        taken.push({ x, z, r })
      }
      walked += len
    }
  }
  const lengthOf = (road: ReadonlyArray<{ x: number; z: number }>): number => road.reduce((s, p, k) => (k ? s + Math.hypot(p.x - road[k - 1]!.x, p.z - road[k - 1]!.z) : 0), 0)
  // Up to the trapdoor: coal now and then (a trail that leads), a sack every few steps; none in the hatch's swing.
  const toHatch = lengthOf(c.toHatch)
  along(c.toHatch, 3, toHatch - HATCH_CLEAR, q => (q % 3 === 1 ? 'sack' : q % 2 === 0 ? 'coal' : null))
  // From the hatch to the palisade: sacks only, further apart.
  along(c.toGate, HATCH_CLEAR, lengthOf(c.toGate) - 2, q => (q % 3 === 0 ? 'sack' : null))
  return passZ !== undefined ? { guards, passZ } : { guards }
}

// ─── The sim ─────────────────────────────────────────────────────────────────

/** Lay the guards down (the dying one sitting, facing the hero's landing spot). */
export const populateFallen = (sim: Sim, plan: FallenPlan | undefined): void => {
  sim.fallen = null
  if (!plan) return
  const passZ = plan.passZ
  plan.guards.forEach((g, q) => {
    const u = sim.addUnit({
      kind: GUARD_KINDS[q % GUARD_KINDS.length]!, team: 0, rank: 'npc', level: 1, x: g.x, z: g.z, r: 0.3,
      h: g.pose === 'dying' ? SITTING_H : 0.5, s: plainStats({ hp: 1000, dmg: 0, speed: 0 }), facing: g.a
    })
    u.x = u.px = g.x
    u.z = u.pz = g.z
    u.rooted = true
    u.variant = g.pose
    // (The one with the sword in him lies on his back from the first picture: the fall is long over.)
    u.wounded = g.pose === 'gutted' ? { pose: 'back', t: 60, wave: -1, talk: -1, stir: -1 } : { pose: g.pose === 'dying' ? 'sit' : 'prone', t: 0, wave: -1, talk: -1 }
    if (g.pose === 'gutted') sim.gutted = { unit: u.id, at: -1, hits: 0 }
    if (g.pose === 'dying') sim.fallen = { dying: u.id, phase: 'wait', t: 0, waves: 0, next: WAVE_FIRST, ...(passZ !== undefined ? { passZ } : {}) }
  })
}

/**
 * One step of the dying guard. `ready`: the hero is on his feet and the player has him; `quiet`: nothing else is being said and
 * no window is open (his last words are not said over another line, nor lost under a window). Returns the line to say, if any.
 */
export const stepFallen = (sim: Sim, dt: number, o: { ready: boolean; quiet: boolean }): string | null => {
  const f = sim.fallen
  if (!f) return null
  const u = sim.get(f.dying)
  const wd = u?.wounded
  if (!u || !wd) return null
  wd.t += dt
  if (wd.wave >= 0) { wd.wave += dt; if (wd.wave >= WAVE_S) wd.wave = -1 }
  if (wd.talk >= 0) wd.talk += dt
  const hero = sim.hero.unit
  const d = Math.hypot(hero.x - u.x, hero.z - u.z)
  if (f.phase === 'wait') {
    if (!o.ready) return null
    // Past his row on the road up (owner's batch of 2026-12-05): his words come at the first quiet moment, wherever the hero walks.
    if (f.passZ !== undefined && hero.alive && hero.z <= f.passZ + PASS_AHEAD && d <= PASS_HEARD) f.passed = true
    // Right up to him: his last words.
    if (hero.alive && (d <= DYING_TALK_R || f.passed) && o.quiet) {
      f.phase = 'talk'
      f.t = 0
      wd.wave = -1
      wd.talk = 0
      // He turns his head to the one who came.
      u.facing = Math.atan2(hero.x - u.x, hero.z - u.z)
      return DYING_LINE
    }
    f.next -= dt
    if (f.next <= 0 && f.waves < WAVE_MAX && d <= WAVE_SEEN && wd.wave < 0) {
      f.waves++
      f.next = WAVE_EVERY
      wd.wave = 0
      u.facing = Math.atan2(hero.x - u.x, hero.z - u.z)
    } else if (f.next <= 0 && d > WAVE_SEEN) f.next = 1
    return null
  }
  if (f.phase === 'talk') {
    f.t += dt
    if (f.t >= DYING_FALL_AFTER) {
      f.phase = 'down'
      wd.pose = 'back'
      wd.t = 0
      wd.talk = -1
    }
    return null
  }
  // His back meets the ground: a little dust where it lands (behind him).
  const land = DYING_FALL_S * 0.8
  if (wd.pose === 'back' && wd.t >= land && wd.t - dt < land) {
    sim.emit({ t: 'fx', id: 'step', x: u.x - Math.sin(u.facing) * 0.55, z: u.z - Math.cos(u.facing) * 0.55, color: '#c8b48c' })
  }
  return null
}

/**
 * The guard with the sword in him (owner, 2026-12-13). Once the first fight's pack is down, `SWORD_FALL_AFTER` s later, the sword
 * tips over (`wounded.stir` counts up from 0: the view turns the sword by it and moves his limbs for `TWITCH_S`), and each time the
 * steel meets the ground a clatter is heard (`SWORD_HITS`). Once, and never again.
 */
export const stepGutted = (sim: Sim, dt: number): void => {
  const g = sim.gutted
  if (!g) return
  const u = sim.get(g.unit)
  const wd = u?.wounded
  if (!u || !wd) return
  if (g.at < 0) {
    // A visit given back with the sword already down: it lies, he is stiff, nothing is heard again.
    if ((wd.stir ?? -1) >= 0) { g.at = 0; g.hits = SWORD_HITS.length; wd.stir = STIR_END; return }
    const first = sim.groups[0]
    if (!first?.cleared) return
    g.at = sim.time + SWORD_FALL_AFTER
    return
  }
  if ((wd.stir ?? -1) >= STIR_END) return
  if (wd.stir === undefined || wd.stir < 0) {
    if (sim.time < g.at || g.hits >= SWORD_HITS.length) return
    wd.stir = 0
  }
  wd.stir = Math.min(STIR_END, wd.stir + dt)
  while (g.hits < SWORD_HITS.length && wd.stir >= SWORD_HITS[g.hits]!) {
    sim.emit({ t: 'fx', id: g.hits === 0 ? 'swordFall' : 'swordBounce', x: u.x - Math.cos(u.facing) * 0.5, z: u.z + Math.sin(u.facing) * 0.5, color: '#c8ccd4' })
    g.hits++
  }
}

/** The guard a unit is, if it is one (for the view: which way he lies, what sticks out of him). */
export const isFallenGuard = (u: Unit): boolean => !!u.wounded

/** After his fall, the last of his breath may still be heard (the longest recording runs past the fall): seconds. */
export const DYING_HUSH_AFTER = 1.4
/**
 * The dying guard is saying his last words, or has only just fallen silent: the cage's cries wait (`stepHelp`), so his line is
 * never cut by another recording, nor the camera pulled away to the cages while he speaks.
 */
export const fallenSpeaking = (sim: Sim): boolean => {
  const f = sim.fallen
  if (!f) return false
  if (f.phase === 'talk') return true
  if (f.phase !== 'down') return false
  const w = sim.get(f.dying)?.wounded
  return !!w && w.t < DYING_HUSH_AFTER
}
