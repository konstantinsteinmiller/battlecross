import { describe, expect, it } from 'vitest'
import { Sim } from '@/game/sim/world'
import { applyPlan } from '@/game/sim/director'
import { createHero, setStick } from '@/game/sim/hero'
import { stepSim } from '@/game/sim/step'
import { noGear } from '@/game/data/items'
import { startAttrs } from '@/game/data/attributes'
import { ASSAULT_LAYOUT, generateAssault, PAL_J } from '@/game/sim/assaultMap'
import { armAssault, assaultHint, atMouth, skipAssault, skipPanorama } from '@/game/sim/assault'
import { isSolidCell } from '@/game/sim/grid'
import { CELL } from '@/game/sim/grid'
import {
  ASSAULT_FLAG, BREACH_MIN_S, BREACH_S, CATAPULT_FLIGHT, CATAPULT_WIND, CRIES, CRIER, PANORAMA_S, RAM_BLOWS, RAM_HALF_X, RAM_HALF_Z, RAM_RIDE_Z, RAM_TURN, assaultDue, cryKey, cryPeriod
} from '@/game/data/assault'

/**
 * #204: the besieged gate before the Hollows. Two towers, two catapults, a ram; nobody fights the hero.
 */

const STEP = 1 / 30

const scene = () => {
  const plan = generateAssault(5)
  const sim = new Sim({ seed: 5, w: plan.w, h: plan.h, level: 4, difficulty: 1, mode: 'zone', zone: 'hollows' })
  applyPlan(sim, plan)
  createHero(sim, { build: { level: 4, attrs: startAttrs(), equipped: noGear(), passives: [] }, skills: [], x: plan.start.x, z: plan.start.z, xpInto: 0, potions: 1 })
  armAssault(sim)
  return { sim, plan }
}
const run = (sim: Sim, plan: ReturnType<typeof generateAssault>, s: number): void => {
  for (let t = 0; t < s; t += STEP) stepSim(sim, plan, STEP)
}
const play = (sim: Sim, plan: ReturnType<typeof generateAssault>): void => {
  skipPanorama(sim)
  run(sim, plan, 0.1)
}
const goto = (sim: Sim, x: number, z: number): void => {
  const u = sim.hero.unit
  u.x = u.px = x
  u.z = u.pz = z
}

describe('the besieged gate', () => {
  it('goblins jeer over the palisade while the film runs, out of the fight, and are gone when the play begins (#fix-12)', () => {
    const { sim, plan } = scene()
    const ids = sim.assault!.jeer!
    expect(ids.length).toBe(5)
    const lifts = new Set<string>()
    for (let i = 0; i < 60; i++) { stepSim(sim, plan, STEP); lifts.add((sim.get(ids[0]!)!.stunt?.lift ?? 0).toFixed(2)) }
    expect(lifts.size, 'they hop').toBeGreaterThan(5)
    for (const id of ids) expect(sim.get(id)).toMatchObject({ rank: 'npc', rooted: true })
    play(sim, plan)
    for (const id of ids) expect(sim.get(id)).toBeFalsy()
  })
  it('a panorama first: the hero cannot move, then the play begins', () => {
    const { sim, plan } = scene()
    const u = sim.hero.unit
    const z0 = u.z
    setStick(sim, 0, -1)
    run(sim, plan, 2)
    expect(sim.assault!.phase).toBe('panorama')
    expect(u.z).toBe(z0)
    run(sim, plan, PANORAMA_S)
    expect(sim.assault!.phase).toBe('play')
    expect(assaultHint(sim.assault!)).toBe('levers')
  })

  it('the palisade stands between the towers until the second one falls', () => {
    const { sim } = scene()
    const g = sim.grid
    expect(isSolidCell(g, 17, PAL_J)).toBe(true)
    expect(sim.assault!.towers.every(t => !t.down)).toBe(true)
  })

  it('a catapult\'s lever brings its tower down: wind, flight, impact', () => {
    const { sim, plan } = scene()
    play(sim, plan)
    const c = ASSAULT_LAYOUT.catapults[0]!
    goto(sim, c.lever.x, c.lever.z)
    run(sim, plan, 0.5)
    expect(sim.assault!.catapults[0]!.state).toBe('wind')
    expect(sim.assault!.towers[0]!.incoming).toBe(true)
    run(sim, plan, CATAPULT_WIND + CATAPULT_FLIGHT + 0.2)
    expect(sim.assault!.towers[0]!.down).toBe(true)
    expect(sim.assault!.towers[1]!.down).toBe(false)
    expect(sim.assault!.phase).toBe('play')
  })

  it('a lever is not pulled during the panorama', () => {
    const { sim, plan } = scene()
    const c = ASSAULT_LAYOUT.catapults[0]!
    goto(sim, c.lever.x, c.lever.z)
    run(sim, plan, 1)
    expect(sim.assault!.catapults[0]!.state).toBe('ready')
  })

  it('both catapults: both towers fall, the palisade is breached, the party goes in, and the siege is won', () => {
    const { sim, plan } = scene()
    play(sim, plan)
    for (const c of ASSAULT_LAYOUT.catapults) {
      goto(sim, c.lever.x, c.lever.z)
      run(sim, plan, 0.5)
    }
    run(sim, plan, CATAPULT_WIND + CATAPULT_FLIGHT + 2.5)
    expect(sim.assault!.towers.every(t => t.down)).toBe(true)
    expect(sim.assault!.phase).toBe('breach')
    expect(isSolidCell(sim.grid, 17, PAL_J)).toBe(false)
    run(sim, plan, BREACH_S + 0.5)
    expect(sim.assault!.phase).toBe('done')
    expect(sim.assault!.outcome).toBe('won')
  })

  it('after the towers the hero walks to the cave by himself, whatever the stick says, and the siege ends when he touches its mouth (owner, 2026-12-15)', () => {
    const { sim, plan } = scene()
    play(sim, plan)
    for (const c of ASSAULT_LAYOUT.catapults) {
      goto(sim, c.lever.x, c.lever.z)
      run(sim, plan, 0.5)
    }
    run(sim, plan, CATAPULT_WIND + CATAPULT_FLIGHT + 2.5)
    const a = sim.assault!
    expect(a.phase).toBe('breach')
    const u = sim.hero.unit
    const m = ASSAULT_LAYOUT.mouth
    const far = Math.hypot(m.x - u.x, m.z - u.z)
    expect(far).toBeGreaterThan(10)
    expect(atMouth(u)).toBe(false)
    // The player pulls the other way: it does not count. (The wall has been falling for a moment already: `a.t`.)
    let t = a.t
    let seenWalk = false
    for (; t < BREACH_S && a.phase === 'breach'; t += STEP) {
      setStick(sim, 0, 1)
      stepSim(sim, plan, STEP)
      if (a.phase === 'breach') {
        expect(u.noFight).toBe(true)
        if (u.anim === 'walk') seenWalk = true
      }
    }
    expect(seenWalk).toBe(true)
    // It was the touch that ended it, not the clock: he stands at the entrance, well inside the longest wait.
    expect(a.phase).toBe('done')
    expect(a.outcome).toBe('won')
    expect(atMouth(u)).toBe(true)
    expect(t).toBeGreaterThanOrEqual(BREACH_MIN_S)
    expect(t).toBeLessThan(BREACH_S - 2)
    // A walk, not a jump: no faster than his legs carry him.
    expect(far / t).toBeLessThan(u.s.moveSpeed * 1.2 + 0.5)
  })

  it('a hero who cannot reach the mouth is never left standing: the Hollows load after the longest wait', () => {
    const { sim, plan } = scene()
    play(sim, plan)
    for (const c of ASSAULT_LAYOUT.catapults) {
      goto(sim, c.lever.x, c.lever.z)
      run(sim, plan, 0.5)
    }
    run(sim, plan, CATAPULT_WIND + CATAPULT_FLIGHT + 2.5)
    const a = sim.assault!
    expect(a.phase).toBe('breach')
    // Held where he stands (as a body in his way would hold him).
    const u = sim.hero.unit
    const x = u.x
    const z = u.z
    while (a.t < BREACH_S - 1) { goto(sim, x, z); stepSim(sim, plan, STEP) }
    expect(a.phase).toBe('breach')
    for (let t = 0; t < 2; t += STEP) { goto(sim, x, z); stepSim(sim, plan, STEP) }
    expect(a.phase).toBe('done')
    expect(a.outcome).toBe('won')
  })

  it('a catapult whose tower is down throws at the other; with none left it stays ready', () => {
    const { sim, plan } = scene()
    play(sim, plan)
    const [c0, c1] = ASSAULT_LAYOUT.catapults
    goto(sim, c0!.lever.x, c0!.lever.z)
    run(sim, plan, 0.5)
    run(sim, plan, CATAPULT_WIND + CATAPULT_FLIGHT + 0.3)
    // The first catapult is spent; the second throws at the one that is left.
    goto(sim, c1!.lever.x, c1!.lever.z)
    run(sim, plan, 0.5)
    expect(sim.assault!.catapults[1]!.at).toBe(1)
  })

  it('the ram: stepping under it sets it rolling with the hero beneath; keys make it faster; three blows bring the tower down', () => {
    const { sim, plan } = scene()
    play(sim, plan)
    const r = sim.assault!.ram
    goto(sim, r.x, r.z + 1.1)
    run(sim, plan, 0.2)
    expect(r.mode).toBe('roll')
    expect(r.riding).toBe(true)
    // Left alone it creeps.
    const z0 = r.z
    run(sim, plan, 2)
    const creep = z0 - r.z
    expect(creep).toBeGreaterThan(1)
    // The hero is under it: at its handles, behind it whichever way it has turned.
    const back = { x: -Math.sin(r.yaw), z: -Math.cos(r.yaw) }
    expect(Math.hypot(sim.hero.unit.x - (r.x + back.x * RAM_RIDE_Z), sim.hero.unit.z - (r.z + back.z * RAM_RIDE_Z))).toBeLessThan(0.1)
    expect(sim.hero.unit.facing).toBeCloseTo(r.yaw, 5)
    // Behind the push-bar, never inside the frame.
    expect((sim.hero.unit.x - r.x) * back.x + (sim.hero.unit.z - r.z) * back.z).toBeGreaterThan(RAM_HALF_Z)
    // Pushing speeds it up.
    const z1 = r.z
    setStick(sim, 0, -1)
    run(sim, plan, 1.2)
    setStick(sim, 0, -1)
    const z2 = r.z
    run(sim, plan, 1)
    expect(z2 - r.z).toBeGreaterThan((z0 - z1) / 2 * 1.5)
    // On to the tower and its blows.
    for (let i = 0; i < 400 && r.mode === 'roll'; i++) { setStick(sim, 0, -1); run(sim, plan, STEP) }
    expect(r.mode).toBe('blow')
    const q = r.target
    run(sim, plan, 5.5)
    expect(sim.assault!.towers[q]!.down).toBe(true)
    expect(r.riding).toBe(false)
    // Its work is done: it is left alone where it struck, and does not take him in again.
    expect(r.mode).toBe('spent')
    run(sim, plan, 0.5)
    expect(r.mode).toBe('spent')
    expect(r.riding).toBe(false)
  })

  it('the ram rolls the way it faces: it turns toward the line of its tower, never slides sideways, and strikes facing north (owner, 2026-12-14)', () => {
    const { sim, plan } = scene()
    play(sim, plan)
    const r = sim.assault!.ram
    const f = ASSAULT_LAYOUT.towers[r.target]!.foot
    // It has ground to make up sideways, or there is nothing to steer.
    expect(Math.abs(r.x - f.x)).toBeGreaterThan(0.5)
    expect(r.yaw).toBeCloseTo(Math.PI, 5)
    goto(sim, r.x, r.z + 1.1)
    run(sim, plan, 0.2)
    let turned = 0
    for (let i = 0; i < 900 && r.mode === 'roll'; i++) {
      const x0 = r.x, z0 = r.z, yaw0 = r.yaw
      setStick(sim, 0, -1)
      run(sim, plan, STEP)
      const dx = r.x - x0, dz = r.z - z0
      const d = Math.hypot(dx, dz)
      // Each step is at most `RAM_TURN` of a turn, and a step that moves it goes within a quarter turn of where it points (the last
      // snap onto its line is centimetres).
      let dy = r.yaw - yaw0
      while (dy > Math.PI) dy -= Math.PI * 2
      while (dy < -Math.PI) dy += Math.PI * 2
      expect(Math.abs(dy)).toBeLessThanOrEqual(RAM_TURN * STEP + 1e-6)
      if (d > 0.02) {
        const along = (dx * Math.sin(r.yaw) + dz * Math.cos(r.yaw)) / d
        expect(along).toBeGreaterThan(0.15)
        turned = Math.max(turned, Math.abs(Math.atan2(Math.sin(r.yaw - Math.PI), Math.cos(r.yaw - Math.PI))))
      }
    }
    // It did turn off north to get there, by more than a nod.
    expect(turned).toBeGreaterThan(0.25)
    expect(r.mode).toBe('blow')
    expect(r.x).toBeCloseTo(f.x, 5)
    // And it strikes square on.
    run(sim, plan, 1.2)
    expect(Math.abs(Math.atan2(Math.sin(r.yaw - Math.PI), Math.cos(r.yaw - Math.PI)))).toBeLessThan(0.05)
  })

  it('the ram is solid: a goblin or the hero standing in it is pushed out, and nobody runs through it', () => {
    const { sim, plan } = scene()
    play(sim, plan)
    const r = sim.assault!.ram
    const g = sim.assault!.rebels[0]!
    const u = sim.get(g.unit)!
    u.x = u.px = r.x - 0.3
    u.z = u.pz = r.z - 0.2
    run(sim, plan, STEP)
    expect(Math.abs(u.x - r.x) >= RAM_HALF_X || Math.abs(u.z - r.z) >= RAM_HALF_Z).toBe(true)
    // Charging straight across its middle, the goblin ends on a side, not on the far side through it.
    u.x = u.px = r.x
    u.z = u.pz = r.z + RAM_HALF_Z + 1
    for (let i = 0; i < 120; i++) {
      u.z -= 0.1
      run(sim, plan, STEP)
      expect(Math.abs(u.x - r.x) >= RAM_HALF_X || Math.abs(u.z - r.z) >= RAM_HALF_Z).toBe(true)
    }
    // The hero, put inside it before he takes the handles, is put out too.
    goto(sim, r.x, r.z)
    run(sim, plan, STEP)
    const h = sim.hero.unit
    expect(r.riding || Math.abs(h.x - r.x) >= RAM_HALF_X || Math.abs(h.z - r.z) >= RAM_HALF_Z).toBe(true)
  })

  it('each tower has its own ram: the first is left alone where it struck, the second waits near the wall at the other tower', () => {
    const { sim, plan } = scene()
    play(sim, plan)
    const rams = sim.assault!.rams
    expect(rams.length).toBe(2)
    expect(rams[1]!.z).toBeLessThan(rams[0]!.z)
    // The waiting one stands on open ground, a few metres from the wall.
    expect(isSolidCell(sim.grid, Math.floor(rams[1]!.x / CELL), Math.floor(rams[1]!.z / CELL))).toBe(false)
    for (let ride = 0; ride < 2; ride++) {
      const r = rams[ride]!
      goto(sim, r.x + 8, r.z + 8)
      run(sim, plan, 0.1)
      goto(sim, r.x, r.z + 1.1)
      run(sim, plan, 0.2)
      expect(r.target).toBe(ride)
      for (let i = 0; i < 900 && r.mode !== 'spent'; i++) { setStick(sim, 0, -1); run(sim, plan, STEP) }
      expect(r.mode).toBe('spent')
      // Left where it struck, never taken to the other tower.
      expect(sim.assault!.towers[ride]!.down).toBe(true)
    }
    expect(sim.assault!.towers.every(t => t.down)).toBe(true)
    expect(rams[0]!.mode).toBe('spent')
    expect(rams[1]!.mode).toBe('spent')
  })

  it('the ram takes the hero from any side: its front and its flanks too (#playtest-weakspots round 2 #2)', () => {
    for (const [dx, dz] of [[0, -(RAM_HALF_Z + 0.7)], [RAM_HALF_X + 0.7, 0], [-(RAM_HALF_X + 0.7), 0.3]] as const) {
      const { sim, plan } = scene()
      play(sim, plan)
      const r = sim.assault!.rams[0]!
      goto(sim, r.x + dx, r.z + dz)
      run(sim, plan, 0.2)
      expect(r.riding, `${dx},${dz}`).toBe(true)
    }
  })

  it('the ram the chevrons point from stays the one until its tower is down (#playtest-weakspots round 2 #2)', () => {
    const { sim, plan } = scene()
    play(sim, plan)
    const [r0, r1] = sim.assault!.rams
    goto(sim, r0!.x + 4, r0!.z + 4)
    run(sim, plan, 0.1)
    expect(sim.assault!.ram).toBe(r0)
    // Walking over to the other ram's side does not swap the way.
    goto(sim, r1!.x + 4, r1!.z + 5)
    run(sim, plan, 0.1)
    expect(sim.assault!.ram).toBe(r0)
  })

  it('"Skip Siege" ends it at once, and it is not won', () => {
    const { sim } = scene()
    skipAssault(sim)
    expect(sim.assault!.phase).toBe('done')
    expect(sim.assault!.outcome).toBe('skipped')
  })

  it('the rebels storm the wall and the towers\' archers stand up top', () => {
    const { sim, plan } = scene()
    run(sim, plan, 6)
    const a = sim.assault!
    expect(a.rebels.length).toBeGreaterThanOrEqual(12)
    const wall = ASSAULT_LAYOUT.wallZ
    const near = a.rebels.filter(r => Math.abs((sim.get(r.unit)?.z ?? 0) - wall) < 8).length
    expect(near).toBeGreaterThan(a.rebels.length / 2)
    for (const t of a.towers) for (const id of t.archers) expect(sim.get(id)!.stunt!.lift).toBeGreaterThan(3)
  })

  it('the cries: three kinds, one rebel at a time, 5 s apart, then slower', () => {
    const { sim, plan } = scene()
    const keys: string[] = []
    const emit = sim.emit.bind(sim)
    sim.emit = ((e: { t: string; key?: string }) => { if (e.t === 'bark' && e.key) keys.push(e.key); emit(e as never) }) as never
    run(sim, plan, PANORAMA_S + 22)
    expect(keys.length).toBeGreaterThanOrEqual(4)
    const kinds = new Set(keys.map(k => k.split('.')[3]))
    expect([...kinds].sort()).toEqual([...CRIES].sort())
    expect(cryPeriod(0)).toBe(5)
    expect(cryPeriod(4)).toBe(13)
    expect(cryPeriod(9)).toBeGreaterThanOrEqual(20)
    expect(cryKey('goblin', 'down')).toBe(`dlg.bark.${CRIER.goblin}.down.1`)
  })

  it('it is due on the first entry and until the King is dealt with, never after it has been won', () => {
    expect(assaultDue(() => false)).toBe(true)
    expect(assaultDue(f => f === ASSAULT_FLAG)).toBe(false)
    expect(assaultDue(f => f === 'arenaOpen')).toBe(false)
  })
})

describe('the ram and the dodge', () => {
  it('under the ram he cannot roll', async () => {
    const { rollHero } = await import('@/game/sim/hero')
    const { sim } = scene()
    sim.assault!.ram.riding = true
    expect(rollHero(sim, 1, 0)).toBe(false)
    sim.assault!.ram.riding = false
    sim.hero.rollCd = 0
    expect(rollHero(sim, 1, 0)).toBe(true)
  })
})
