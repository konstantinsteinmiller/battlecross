import { describe, expect, it } from 'vitest'
import { Sim } from '@/game/sim/world'
import { applyPlan } from '@/game/sim/director'
import { createHero } from '@/game/sim/hero'
import { stepSim } from '@/game/sim/step'
import { startAttrs } from '@/game/data/attributes'
import { noGear } from '@/game/data/items'
import { generateUndercroft, UNDER_LAYOUT, ROOMS } from '@/game/sim/undercroftMap'
import { PEEK, armUndercroft, underTarget } from '@/game/sim/undercroft'
import { DROP_S } from '@/game/sim/undercroft'
import { MOLE } from '@/game/data/undercroft'
import { LAST_STAND, VOLLEY_LOCK, VOLLEY_WIND } from '@/game/sim/bosses/boreMole'
import { ENEMY_BY_ID } from '@/game/data/enemies'
import { isSolidAt, CELL } from '@/game/sim/grid'
import type { SimEvent, Telegraph } from '@/game/sim/types'
import type { Unit } from '@/game/sim/types'
import { UNDER_REACH, outOfReach } from '@/game/sim/world'
import { separate } from '@/game/sim/actors'

/**
 * #251: the Bore Mole replaces the Tunnel Warden. It peeks as they land (breaks out of the wall, dives, its mound runs up the corridor), is
 * the Undercroft's boss with three moves (a cone of drills, a dive that comes up under the hero, a slam that cages him and is followed by
 * the dive), and chevrons lead the way through the dark. There is no skip.
 */

const DT = 1 / 30
const scene = () => {
  const plan = generateUndercroft(3)
  const sim = new Sim({ seed: 3, w: plan.w, h: plan.h, level: 4, difficulty: 1, mode: 'zone', zone: 'hollows' })
  applyPlan(sim, plan)
  createHero(sim, { build: { level: 4, attrs: startAttrs(), equipped: noGear(), passives: [] }, skills: [], x: plan.start.x, z: plan.start.z, xpInto: 0, potions: 0 })
  armUndercroft(sim)
  const h = sim.hero.unit
  h.s.maxHp = h.hp = 1e6
  return { sim, plan }
}
const step = (sim: Sim, plan: ReturnType<typeof generateUndercroft>, s: number, seen: SimEvent[] = []): void => {
  for (let t = 0; t < s; t += DT) { stepSim(sim, plan, DT); seen.push(...sim.events); sim.events.length = 0 }
}
/** The arena: the boss up, awake, the hero in front of it. */
const fight = () => {
  const a = scene()
  const u = a.sim.under!
  u.phase = 'stash'
  // (Its peek is a different test's.)
  u.peek.done = true
  const h = a.sim.hero.unit
  h.x = h.px = UNDER_LAYOUT.warden.x
  h.z = h.pz = UNDER_LAYOUT.warden.z + 12
  // The step that wakes it; its moves wait until a test asks for one.
  // One step at a time until it stands, so that no move has begun when its cooldowns are set.
  for (let i = 0; i < 60 && u.warden < 0; i++) step(a.sim, a.plan, DT)
  const boss = a.sim.get(u.warden)!
  for (const k of ['slam', 'dive', 'volley', 'run']) boss.boss!.cd[k] = 99
  step(a.sim, a.plan, 0.5)
  return { ...a, boss, h }
}

describe('the Bore Mole', () => {
  it('is a beast-rigged boss with a bore on its forehead and the Undercroft\'s script', () => {
    const d = ENEMY_BY_ID.boreMole!
    expect(d.rank).toBe('boss')
    expect(d.rig).toBe('beast')
    expect(d.look).toBe('boreMole')
    expect(d.script).toBe('boreMole')
    expect(ENEMY_BY_ID.tunnelWarden).toBeUndefined()
  })

  it('peeks as they land: out of the east wall, over the hall, down into the floor, up the corridor, and gone; nobody can touch it', () => {
    const { sim, plan } = scene()
    const u = sim.under!
    const seen: SimEvent[] = []
    step(sim, plan, DROP_S + PEEK.at - 0.1, seen)
    expect(u.peek.id).toBe(-1)
    step(sim, plan, 0.3, seen)
    const m = sim.get(u.peek.id)!
    expect(m.kind).toBe('boreMole')
    expect(m.team).toBe(0)
    expect(outOfReach(m)).toBe(true)
    expect(seen.some(e => e.t === 'under' && e.id === 'peek')).toBe(true)
    // It breaks out where the wall is and crosses the hall toward the corridor.
    const x0 = m.x
    step(sim, plan, 0.8)
    expect(m.x).toBeLessThan(x0)
    expect(m.stunt!.lift).toBeGreaterThan(0)
    // Down into the floor at the corridor's mouth.
    step(sim, plan, 0.45, seen)
    expect(m.stunt!.lift).toBeLessThan(0)
    // The drill bored a hole where it went in: the floor opened for three seconds, and the body went in nose first.
    expect(seen.some(e => e.t === 'fx' && e.id === 'hole' && e.dur === MOLE.dive.hole)).toBe(true)
    expect(m.stunt!.pitch).toBeGreaterThan(1)
    // Its mound runs on up the corridor (north: z falls), then it is gone.
    const z0 = m.z
    step(sim, plan, 1)
    expect(m.z).toBeLessThan(z0)
    step(sim, plan, PEEK.run + 1)
    expect(m.alive).toBe(false)
    expect(u.peek.done).toBe(true)
  })

  it('the peek is not a cutscene: the hero is free to move through all of it', () => {
    const { sim, plan } = scene()
    step(sim, plan, DROP_S + 0.5)
    const h = sim.hero.unit
    expect(h.noFight).toBe(false)
    expect(h.stunt).toBeUndefined()
    sim.hero.stickX = 1
    const x0 = h.x
    step(sim, plan, 0.6)
    expect(h.x).toBeGreaterThan(x0)
  })

  it('fires a cone of drills with the middle one on the hero', () => {
    const { sim, plan, boss, h } = fight()
    const seen: SimEvent[] = []
    // Wait out the other moves' first turns: the boss shoots when its cone is ready and he is in line.
    h.x = h.px = boss.x
    h.z = h.pz = boss.z + 9
    sim.hero.order = { kind: 'none', targetId: 0, x: h.x, z: h.z }
    boss.boss!.cd.slam = 99
    boss.boss!.cd.dive = 99
    boss.boss!.cd.volley = 0
    let shots = 0
    let maxAt = 0
    for (let t = 0; t < 2.5; t += DT) {
      stepSim(sim, plan, DT)
      seen.push(...sim.events); sim.events.length = 0
      const live = sim.projectiles.filter(p => p.active && p.fx === 'drill')
      if (live.length > shots) { shots = live.length; maxAt = t }
    }
    expect(shots).toBe(MOLE.cone.count)
    expect(maxAt).toBeGreaterThan(0)
    expect(seen.some(e => e.t === 'tele' && e.tele.shape === 'cone')).toBe(true)
  })

  it('the drills fly down the cone as it stood: it turns with him until half a second before they leave, then stands, and they are not aimed afresh (owner, 2026-12-14)', () => {
    const { sim, plan, boss, h } = fight()
    h.x = h.px = boss.x
    h.z = h.pz = boss.z + 9
    // (It opens with its drills as it stands up: that volley is let out first, and the next one is this test's.)
    for (let i = 0; i < 120 && (boss.action || sim.projectiles.some(p => p.active && p.fx === 'drill')); i++) step(sim, plan, DT)
    boss.boss!.cd.volley = 0
    let tele: Telegraph | undefined
    const aims: Array<{ t: number; a: number }> = []
    let dirs: number[] = []
    let heroAt = 0
    for (let t = 0; t < 2.5 && !dirs.length; t += DT) {
      // He runs east the whole time the cone is up, at a run.
      if (tele) h.x = h.px = h.x + 5 * DT
      sim.hero.order = { kind: 'none', targetId: 0, x: h.x, z: h.z }
      stepSim(sim, plan, DT)
      for (const e of sim.events) if (e.t === 'tele' && e.tele.shape === 'cone' && e.tele.r === MOLE.cone.range) tele ??= e.tele
      sim.events.length = 0
      const act = boss.action
      if (act?.id === 'volley' && act.t < VOLLEY_WIND) aims.push({ t: act.t, a: act.a })
      const live = sim.projectiles.filter(p => p.active && p.fx === 'drill')
      if (live.length >= MOLE.cone.count) { dirs = live.map(p => Math.atan2(p.vx, p.vz)); heroAt = Math.atan2(h.x - boss.x, h.z - boss.z) }
    }
    // The warning says it follows him, and for how long: it stands for the last half second.
    expect(tele?.follow).toBe(h.id)
    expect(tele!.lock).toBeCloseTo(VOLLEY_WIND - VOLLEY_LOCK, 6)
    expect(tele!.dur - tele!.lock!).toBeGreaterThanOrEqual(0.5 - 1e-6)
    // It did turn with him while it followed, and not at all after it locked.
    const locked = aims[aims.length - 1]!.a
    expect(Math.abs(locked - tele!.a)).toBeGreaterThan(0.1)
    for (const s of aims) if (s.t > VOLLEY_WIND - VOLLEY_LOCK + DT) expect(s.a).toBeCloseTo(locked, 9)
    // The drills: the middle one down its middle, the outer two along its edges, none outside it.
    expect(dirs).toHaveLength(MOLE.cone.count)
    expect(Math.min(...dirs)).toBeCloseTo(locked - MOLE.cone.half, 3)
    expect(Math.max(...dirs)).toBeCloseTo(locked + MOLE.cone.half, 3)
    expect(dirs.reduce((n, a) => n + a, 0) / dirs.length).toBeCloseTo(locked, 3)
    // He ran on for that half second: the middle drill is no longer on him.
    expect(Math.abs(heroAt - locked)).toBeGreaterThan(0.15)
  })

  it('the stone rises round the place that was shown, not round wherever he has got to (owner, 2026-12-14)', () => {
    const { sim, plan, boss, h } = fight()
    const b = boss.boss!
    b.cd.dive = 99
    b.cd.volley = 99
    b.cd.slam = 0
    h.x = h.px = boss.x
    h.z = h.pz = boss.z + 4
    let ring: Telegraph | undefined
    let cells: number[] = []
    const hp0 = h.hp
    for (let t = 0; t < 3 && !cells.length; t += DT) {
      // Once the place is shown he goes to its edge: still inside it, a cell and a half from its middle.
      if (ring) { h.x = h.px = ring.x + 2.4; h.z = h.pz = ring.z }
      sim.hero.order = { kind: 'none', targetId: 0, x: h.x, z: h.z }
      stepSim(sim, plan, DT)
      for (const e of sim.events) if (e.t === 'tele' && e.tele.shape === 'frame') ring ??= e.tele
      sim.events.length = 0
      cells = sim.walls.filter(w => w.fx === 'spire' && w.t < w.dur).flatMap(w => w.cells)
    }
    expect(ring).toBeDefined()
    // A square frame over the cells that rise (owner, 2026-12-15: it was a filled circle, the sign of a blow on all inside it).
    expect(ring!.r).toBeCloseTo((MOLE.slam.cage + 0.5) * CELL, 9)
    expect(ring!.w).toBeCloseTo(CELL, 9)
    expect(ring!.x).toBeCloseTo((Math.floor(ring!.x / CELL) + 0.5) * CELL, 9)
    // The place stood still for the whole wind-up (a second), and it caught him: he stood where the stone came up.
    expect(ring!.follow).toBeUndefined()
    expect(ring!.dur).toBeGreaterThanOrEqual(0.25)
    expect(h.hp).toBeLessThan(hp0)
    // Every spire is two cells out from the cell of the place shown.
    const ci = Math.floor(ring!.x / CELL)
    const cj = Math.floor(ring!.z / CELL)
    expect(cells.length).toBeGreaterThanOrEqual(8)
    for (const k of cells) {
      const i = k % sim.grid.w
      const j = (k - i) / sim.grid.w
      expect(Math.max(Math.abs(i - ci), Math.abs(j - cj))).toBe(MOLE.slam.cage)
    }
    // And he stands on open ground, in it or out of it, never in the stone.
    expect(isSolidAt(sim.grid, h.x, h.z)).toBe(false)
  })

  it('the cage is a wall, not a blow: inside the frame he is shut in unhurt, on its band the rising stone strikes him (owner, 2026-12-15)', () => {
    const run = (off: number): { hurt: boolean; caged: number; solid: boolean } => {
      const { sim, plan, boss, h } = fight()
      const b = boss.boss!
      b.cd.dive = 99
      b.cd.volley = 99
      b.cd.slam = 0
      h.x = h.px = boss.x
      h.z = h.pz = boss.z + 4
      let ring: Telegraph | undefined
      let caged = 0
      let hp0 = h.hp
      for (let t = 0; t < 3 && !caged; t += DT) {
        // Once the frame is shown he stands this far from its middle and waits. (Only the slam is watched: its blow lands as the stone rises.)
        if (ring) { h.x = h.px = ring.x + off; h.z = h.pz = ring.z }
        else hp0 = h.hp
        sim.hero.order = { kind: 'none', targetId: 0, x: h.x, z: h.z }
        stepSim(sim, plan, DT)
        for (const e of sim.events) if (e.t === 'tele' && e.tele.shape === 'frame') ring ??= e.tele
        sim.events.length = 0
        caged = sim.walls.filter(w => w.fx === 'spire' && w.t < w.dur).reduce((n, w) => n + w.cells.length, 0)
      }
      expect(ring).toBeDefined()
      return { hurt: h.hp < hp0, caged, solid: isSolidAt(sim.grid, h.x, h.z) }
    }
    // In the middle of the frame: the walls close round him, and nothing has touched him.
    const mid = run(0)
    expect(mid.caged).toBeGreaterThanOrEqual(8)
    expect(mid.hurt).toBe(false)
    expect(mid.solid).toBe(false)
    // On the band (two cells out): the stone comes up under him and strikes; he is put on open ground.
    const band = run(MOLE.slam.cage * CELL)
    expect(band.caged).toBeGreaterThanOrEqual(8)
    expect(band.hurt).toBe(true)
    expect(band.solid).toBe(false)
  })

  it('dives under the floor (out of reach, a mound running), shows the place, and comes up under the hero with a wide blow, then lies open', () => {
    const { sim, plan, boss, h } = fight()
    const b = boss.boss!
    b.cd.slam = 99
    b.cd.volley = 99
    b.cd.dive = 0
    const hp0 = h.hp
    const seen: SimEvent[] = []
    let underAt = -1
    let shown = -1
    let up = -1
    let nose = 0
    let noseUp = 0
    for (let t = 0; t < 5.5; t += DT) {
      stepSim(sim, plan, DT)
      for (const e of sim.events) if (e.t === 'tele' && e.tele.shape === 'circle' && Math.abs(e.tele.r - MOLE.dive.radius) < 1e-6) { shown = shown < 0 ? t : shown }
      nose = Math.max(nose, boss.stunt?.pitch ?? 0)
      noseUp = Math.min(noseUp, boss.stunt?.pitch ?? 0)
      seen.push(...sim.events); sim.events.length = 0
      if (underAt < 0 && b.alt < UNDER_REACH) underAt = t
      if (underAt >= 0 && up < 0 && b.alt === 0 && b.mode === 'dazed') up = t
    }
    expect(underAt).toBeGreaterThanOrEqual(0)
    expect(shown).toBeGreaterThan(underAt)
    expect(up).toBeGreaterThan(shown)
    // The blow hurt the hero standing in the place, and the boss lies dazed afterwards.
    expect(h.hp).toBeLessThan(hp0)
    expect(b.mode === 'dazed' || b.mode === '').toBe(true)
    expect(seen.some(e => e.t === 'fx' && e.id === 'quake')).toBe(true)
    // The drill went in first (nose down) and came out first (nose up); a hole broke open at each end, each for three seconds.
    expect(nose).toBeGreaterThan(1)
    expect(noseUp).toBeLessThan(-0.5)
    const holes = seen.filter(e => e.t === 'fx' && e.id === 'hole')
    expect(holes).toHaveLength(2)
    expect(holes.every(e => e.t === 'fx' && e.dur === MOLE.dive.hole)).toBe(true)
    // It is out of sight right down under the floor, and never walks: it came up where the hero stood.
    expect(boss.stunt).toBeUndefined()
  })

  it('the slam shuts the hero in stone for three seconds when it catches him, and the dive comes up in the cage; a hero who rolls clear is not caged', () => {
    const { sim, plan, boss, h } = fight()
    const b = boss.boss!
    b.cd.dive = 99
    b.cd.volley = 99
    b.cd.slam = 0
    h.x = h.px = boss.x
    h.z = h.pz = boss.z + 4
    const cells = (): number => sim.walls.filter(w => w.fx === 'spire' && w.t < w.dur).reduce((n, w) => n + w.cells.length, 0)
    let caged = 0
    let hp1 = 0
    let burst = false
    for (let t = 0; t < 7; t += DT) {
      stepSim(sim, plan, DT)
      for (const e of sim.events) if (e.t === 'fx' && e.id === 'quake' && e.r === MOLE.dive.radius) burst = true
      sim.events.length = 0
      caged = Math.max(caged, cells())
      if (t > 1.2 && hp1 === 0) hp1 = h.hp
      // He stays where the slam found him until it opens.
      void hp1
    }
    expect(caged).toBeGreaterThanOrEqual(8)
    expect(burst).toBe(true)
    // The spires are gone after their time.
    step(sim, plan, MOLE.slam.hold + 1)
    expect(cells()).toBe(0)
    // Out of the circle when it lands: nothing rises.
    const b2 = fight()
    b2.boss.boss!.cd.dive = 99
    b2.boss.boss!.cd.volley = 99
    b2.boss.boss!.cd.slam = 0
    b2.h.x = b2.h.px = b2.boss.x
    b2.h.z = b2.h.pz = b2.boss.z + 4
    let rose = 0
    for (let t = 0; t < 2.2; t += DT) {
      if (t > 0.5) { b2.h.x = b2.h.px = b2.boss.x + 12; b2.h.z = b2.h.pz = b2.boss.z + 4 }
      stepSim(b2.sim, b2.plan, DT)
      b2.sim.events.length = 0
      rose = Math.max(rose, b2.sim.walls.filter(w => w.fx === 'spire').length)
    }
    expect(rose).toBe(0)
  })

  it('never charges or claws its way over: with nothing ready it stays where it stands', () => {
    const { sim, plan, boss, h } = fight()
    const x0 = boss.x
    const z0 = boss.z
    h.x = h.px = boss.x
    h.z = h.pz = boss.z + 6
    sim.hero.order = { kind: 'none', targetId: 0, x: h.x, z: h.z }
    let acted = ''
    for (let t = 0; t < 6; t += DT) {
      stepSim(sim, plan, DT)
      sim.events.length = 0
      if (boss.action && !['volley', 'slam'].includes(boss.action.id)) acted = boss.action.id
    }
    expect(acted).toBe('')
    expect(Math.hypot(boss.x - x0, boss.z - z0)).toBeLessThan(0.01)
  })

  it('a hero who runs off is not left alone: the pound finds him far away along a crack in the floor, and the dive follows even when he is out of the circle', () => {
    const { sim, plan, boss, h } = fight()
    const b = boss.boss!
    b.cd.dive = 99
    b.cd.volley = 99
    b.cd.slam = 99
    b.cd.run = 0
    h.x = h.px = boss.x
    h.z = h.pz = boss.z + MOLE.slam.far + 3
    const seen: SimEvent[] = []
    let dived = false
    let caged = 0
    let poundAt = -1
    for (let t = 0; t < 7; t += DT) {
      // He runs on while the stone comes: the circle on his feet at the pound misses him.
      if (poundAt < 0 && boss.action?.id === 'slam') poundAt = t
      if (poundAt >= 0 && t > poundAt + 0.2) { h.x = h.px = boss.x + 14; h.z = h.pz = boss.z + 6 }
      stepSim(sim, plan, DT)
      seen.push(...sim.events); sim.events.length = 0
      if (b.alt < UNDER_REACH) dived = true
      caged = Math.max(caged, sim.walls.filter(w => w.fx === 'spire' && w.t < w.dur).length)
    }
    expect(seen.some(e => e.t === 'fx' && e.id === 'crackLine')).toBe(true)
    expect(seen.some(e => e.t === 'tele' && e.tele.shape === 'frame')).toBe(true)
    expect(poundAt).toBeGreaterThanOrEqual(0)
    expect(caged).toBe(0)
    expect(dived).toBe(true)
  })

  it('under the floor it shoves nobody: a hero over its mound is not pushed apart (above ground he is), and the mound shows as an earth swell', () => {
    const { sim, boss, h } = fight()
    const b = boss.boss!
    // The same overlap, once on the ground and once below it.
    const overlap = (alt: number): number => {
      b.alt = alt
      h.x = h.px = boss.x + 0.4
      h.z = h.pz = boss.z
      h.kx = h.kz = 0
      separate(sim, DT)
      return Math.hypot(h.x - (boss.x + 0.4), h.z - boss.z)
    }
    expect(overlap(0)).toBeGreaterThan(0.01)
    expect(overlap(MOLE.dive.sink)).toBe(0)
    expect(overlap(1.2)).toBe(0)
  })

  it('its path shows as earth swells (small mounds along it), not as rock bursts that shake the camera', () => {
    const { sim, plan, boss, h } = fight()
    const b = boss.boss!
    b.cd.slam = 99
    b.cd.volley = 99
    b.cd.run = 99
    b.cd.dive = 0
    h.x = h.px = boss.x
    h.z = h.pz = boss.z + 8
    sim.hero.order = { kind: 'none', targetId: 0, x: h.x, z: h.z }
    const seen: SimEvent[] = []
    for (let t = 0; t < 4; t += DT) { stepSim(sim, plan, DT); seen.push(...sim.events); sim.events.length = 0 }
    expect(seen.filter(e => e.t === 'fx' && e.id === 'mound').length).toBeGreaterThan(8)
    expect(seen.filter(e => e.t === 'fx' && e.id === 'burst:rock' && e.r === 0.9).length).toBe(0)
  })

  it('never leaves the arena: its dive stays on open ground', () => {
    const { sim, plan, boss } = fight()
    const b = boss.boss!
    b.cd.slam = 99
    b.cd.volley = 99
    b.cd.dive = 0
    for (let t = 0; t < 6; t += DT) {
      stepSim(sim, plan, DT)
      sim.events.length = 0
      if (boss.alive) expect(isSolidAt(sim.grid, boss.x, boss.z) && b.alt === 0).toBe(false)
    }
  })
})

describe('the way through the dark', () => {
  it('has chevron targets: the train first, then the chests still shut, then the arena door; none while riding or fighting', () => {
    const { sim } = scene()
    const u = sim.under!
    // After the fall, at the start: the front car of the waiting train.
    const t0 = underTarget(sim)!
    expect(t0).toBeTruthy()
    expect(t0.z).toBeLessThan(sim.hero.unit.z)
    // In the stash: the nearest shut chest, then the door to the arena.
    u.phase = 'stash'
    u.cart.stage = 'done'
    const t1 = underTarget(sim)!
    const chest = sim.chests.filter(c => c.tier !== 'wood').map(c => [c.sx, c.sz])
    expect(chest.some(([x, z]) => x === t1.x && z === t1.z)).toBe(true)
    for (const c of sim.chests) c.state = 'open'
    const t2 = underTarget(sim)!
    expect(t2.z).toBeCloseTo((ROOMS.warden.j1 + 2) * CELL)
    u.cart.on = true
    expect(underTarget(sim)).toBeNull()
    u.cart.on = false
    u.phase = 'warden'
    expect(underTarget(sim)).toBeNull()
  })

  it('has no skip', async () => {
    const mod = await import('@/game/sim/undercroft')
    expect((mod as Record<string, unknown>).skipUndercroft).toBeUndefined()
    const hud = await import('node:fs').then(f => f.readFileSync('src/components/hud/UndercroftHud.vue', 'utf8'))
    expect(hud).not.toMatch(/SkipButton|data-under-skip/)
  })

  it('at its last 5 % it comes up for the kill: dazed once, and never dives again (#playtest-weakspots round 2 #11)', () => {
    const { sim, plan, boss } = fight()
    boss.hp = boss.s.maxHp * LAST_STAND * 0.6
    boss.boss!.cd.dive = 0
    boss.boss!.cd.slam = 0
    const seen: SimEvent[] = []
    step(sim, plan, 0.2, seen)
    expect(boss.statuses.some(x => x.id === 'stun')).toBe(true)
    step(sim, plan, 12, seen)
    expect(seen.some(e => e.t === 'fx' && e.id === 'hole')).toBe(false)
    expect(boss.boss!.mode).not.toBe('air')
  })

  it('the place it comes up in pulses, and says so once', () => {
    const { sim, plan, boss } = fight()
    boss.boss!.cd.dive = 0
    const seen: SimEvent[] = []
    step(sim, plan, MOLE.dive.under + 1, seen)
    expect(seen.filter(e => e.t === 'fx' && e.id === 'moleHereSay').length).toBe(1)
    expect(seen.filter(e => e.t === 'fx' && e.id === 'moleHere').length).toBeGreaterThan(1)
  })
})
