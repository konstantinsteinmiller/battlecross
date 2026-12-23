import { describe, expect, it } from 'vitest'
import { Sim } from '@/game/sim/world'
import { createHero, rollHero } from '@/game/sim/hero'
import { stepSim } from '@/game/sim/step'
import { generateZone, type ZonePlan } from '@/game/sim/zoneGen'
import { applyPlan, populateZone } from '@/game/sim/director'
import { referenceBuild } from '@/game/sim/bot'
import { dealDamage } from '@/game/sim/combat'
import { OPENING, ZONES } from '@/game/data/zones'
import { ALT_KEY_WALK_M, ALT_RIVER, ALT_SECTIONS, TRAP_SIZE } from '@/game/data/altTutorial'
import { CELL, isSolidAt } from '@/game/sim/grid'
import { K_WATER } from '@/game/sim/zoneFeatures'
import { GORGE, coveredAt, gorgeBusy, gorgeTaught } from '@/game/sim/gorge'
import { STIR_END, SWORD_FALL_AFTER, SWORD_HITS } from '@/game/sim/fallen'
import { PIT_FALL_S, PIT_LEAP_S } from '@/game/sim/ambush'
import { walkLength } from '@/game/sim/ai'
import type { SimEvent, Unit } from '@/game/sim/types'

/**
 * The first level's new pieces (owner, 2026-12-13/14; #279, #Event-Analysis round 5 A and C): the bridge under the archers' ledge
 * (volleys with a line that follows and locks, a roll or a stack of crates saves, a hit costs 8 % and never the run, the archers
 * let go on the ledge, level 2 with the second of them), the key four who wake only for a hero who can walk to them, the guard
 * with the sword in him, and the pit that takes the first raider of a hero who rolled off the trapdoor in time.
 */

const DT = 1 / 30
const FIRST_SEED = 1753042044
const SEEDS = [FIRST_SEED, 1, 5, 42, 77, 1234]

interface Level { sim: Sim; plan: ZonePlan; events: SimEvent[] }

const firstLevel = (seed: number, hp = 1000): Level => {
  const plan = generateZone(ZONES.plains, seed, { tutorial: true, alt: true, openingPack: OPENING.pack })
  const ref = referenceBuild({ cls: 'aegis', level: 1 })
  const sim = new Sim({ seed, w: plan.w, h: plan.h, level: 1, difficulty: 1, mode: 'zone', zone: 'plains' })
  applyPlan(sim, plan)
  createHero(sim, { build: ref.build, skills: ref.skills, x: plan.start.x, z: plan.start.z, xpInto: 0, potions: 3 })
  populateZone(sim, plan, 'plains', [])
  sim.firstXp = true
  const h = sim.hero.unit
  h.s.maxHp = h.hp = hp
  return { sim, plan, events: [] }
}

const run = (l: Level, s: number, also?: (e: SimEvent[]) => void): void => {
  for (let i = 0; i < Math.round(s / DT); i++) {
    stepSim(l.sim, l.plan, DT)
    also?.(l.sim.events)
    l.events.push(...l.sim.events)
    l.sim.events.length = 0
  }
}

const put = (l: Level, x: number, z: number): void => {
  const h = l.sim.hero.unit
  h.x = h.px = x
  h.z = h.pz = z
  h.vx = h.vz = 0
}

const fell = (l: Level, u: Unit): void => { dealDamage(l.sim, l.sim.hero.unit, u, 1e9, { type: 'true', canCrit: false }) }
const foesOf = (sim: Sim, group: number): Unit[] => sim.units.filter(u => u.alive && u.team === 1 && u.group === group && !u.npc)
const gorgeIds = (l: Level): string[] => l.events.filter((e): e is Extract<SimEvent, { t: 'gorge' }> => e.t === 'gorge').map(e => e.id + (e.n ? e.n : ''))
/** The first fight is over (nobody else is near the bridge). */
const quiet = (l: Level): void => { for (const u of foesOf(l.sim, 0)) fell(l, u); run(l, 0.2); l.events.length = 0 }
const archersOf = (l: Level): Unit[] => foesOf(l.sim, l.sim.gorge!.group)

describe('the bridge under the archers (#279)', () => {
  it('is laid on every seed: two archers held on the ledge, two stacks of crates, Nettle\'s place out of the arrows\' ground', () => {
    for (const seed of SEEDS) {
      const l = firstLevel(seed)
      const g = l.plan.gorge!
      expect(g, `#${seed}`).toBeTruthy()
      expect(l.sim.gorge, `#${seed}`).toBeTruthy()
      expect(archersOf(l).length, `#${seed} archers`).toBe(2)
      expect(g.crates.length, `#${seed} crates`).toBe(2)
      for (const c of g.crates) expect(isSolidAt(l.sim.grid, c.x, c.z), `#${seed} a stack blocks its cell`).toBe(true)
      expect(isSolidAt(l.sim.grid, g.nettle.x, g.nettle.z), `#${seed} her place is open`).toBe(false)
      // On the bridge itself since 2026-12-17 (owner: she talks to the hero as he steps onto it).
      expect(Math.abs(g.nettle.x - g.bridge.x), `#${seed} on the bridge`).toBeLessThan(CELL * 1.2)
      expect(Math.abs(g.nettle.z - g.bridge.z), `#${seed} on the bridge`).toBeLessThan(CELL * 1.5)
      for (const a of archersOf(l)) expect(a.x > g.top.x0 && a.x < g.top.x1 && a.z > g.top.z0 && a.z < g.top.z1, `#${seed} on the ledge`).toBe(true)
      // They are no part of the road: the level is won without them.
      expect(l.sim.groups.some(q => q.id === l.sim.gorge!.group), `#${seed}`).toBe(false)
    }
  })

  it('a hero who stands still on the planks is hit once a volley: 8 % and a shove, with a draw, a lock and a loose before it', () => {
    const l = firstLevel(FIRST_SEED)
    quiet(l)
    const g = l.plan.gorge!
    put(l, g.bridge.x, g.bridge.z)
    const h = l.sim.hero.unit
    run(l, GORGE.first + GORGE.aim + 1.2)
    expect(gorgeIds(l).slice(0, 5)).toEqual(['begin', 'draw', 'lock', 'loose1', 'hit1'])
    // (A breath of his own healing aside.)
    expect(Math.abs(h.hp - h.s.maxHp * (1 - GORGE.hit)), 'one arrow of the two hurts').toBeLessThan(h.s.maxHp * 0.005)
    expect(archersOf(l).every(a => !a.awake), 'they stay held').toBe(true)
    expect(l.sim.gorge!.hits).toBe(1)
  })

  it('a roll as the arrows fly saves him; so does a stack of crates between him and the bow', () => {
    const l = firstLevel(FIRST_SEED)
    quiet(l)
    const g = l.plan.gorge!
    put(l, g.bridge.x, g.bridge.z)
    const h = l.sim.hero.unit
    let rolled = false
    run(l, GORGE.first + GORGE.aim + 1.2, ev => {
      if (!rolled && ev.some(e => e.t === 'gorge' && e.id === 'loose')) rolled = rollHero(l.sim, 0, -1)
    })
    expect(rolled).toBe(true)
    expect(gorgeIds(l)).toContain('roll1')
    expect(gorgeIds(l)).not.toContain('hit1')
    expect(h.hp).toBe(h.s.maxHp)
    // Cover: right behind a stack, as seen from each bow; not four metres behind it.
    for (const a of archersOf(l)) {
      for (const c of g.crates) {
        const d = Math.hypot(c.x - a.x, c.z - a.z)
        const ux = (c.x - a.x) / d
        const uz = (c.z - a.z) / d
        expect(coveredAt(g, a.x, a.z, c.x + ux * 1.3, c.z + uz * 1.3), 'behind it').toBe(true)
        expect(coveredAt(g, a.x, a.z, c.x + ux * 4, c.z + uz * 4), 'far behind it').toBe(false)
        expect(coveredAt(g, a.x, a.z, c.x - ux * 1.3, c.z - uz * 1.3), 'in front of it').toBe(false)
      }
    }
  })

  it('the first stack stands where the bows first aim: a hero just off the bridge is behind it from both bows', () => {
    // Owner, 2026-12-17: "move a crate to where the archers are aiming", so the first arrows strike wood even without a roll.
    for (const seed of SEEDS) {
      const l = firstLevel(seed)
      quiet(l)
      const g = l.plan.gorge!
      // The bank's first row north of the water, on the bridge's line.
      put(l, g.bridge.x, (ALT_RIVER.j - ALT_RIVER.half - 0.5) * CELL)
      const h = l.sim.hero.unit
      const covered = archersOf(l).map(a => g.crates.some(() => coveredAt(g, a.x, a.z, h.x, h.z)))
      expect(covered, `#${seed} covered from each bow at (${h.x.toFixed(1)}, ${h.z.toFixed(1)})`).toEqual(covered.map(() => true))
    }
  })

  it('never takes him under 30 % of his health, however many volleys land', () => {
    const l = firstLevel(FIRST_SEED)
    quiet(l)
    const g = l.plan.gorge!
    const h = l.sim.hero.unit
    h.hp = h.s.maxHp * 0.33
    for (let n = 0; n < 6; n++) { put(l, g.bridge.x, g.bridge.z); run(l, GORGE.every + GORGE.aim + 0.8) }
    expect(l.sim.gorge!.hits).toBeGreaterThanOrEqual(3)
    expect(h.hp).toBeGreaterThanOrEqual(h.s.maxHp * GORGE.floor)
    expect(h.hp).toBeLessThan(h.s.maxHp * (GORGE.floor + 0.01))
    expect(h.alive).toBe(true)
  })

  it('counts three volleys for the lesson, holds its breath on a hush, and is busy only while it shoots', () => {
    const l = firstLevel(FIRST_SEED, 1e7)
    quiet(l)
    const g = l.plan.gorge!
    expect(gorgeTaught(l.sim), 'nobody has come').toBe(false)
    for (let n = 0; n < 40 && l.sim.gorge!.volleys < GORGE.lesson; n++) { put(l, g.bridge.x, g.bridge.z); run(l, 0.5) }
    expect(l.sim.gorge!.volleys).toBe(GORGE.lesson)
    run(l, 1)
    expect(gorgeTaught(l.sim)).toBe(true)
    // A hush: no draw while it lasts.
    put(l, g.bridge.x, g.bridge.z)
    l.sim.gorge!.hush = 3
    l.events.length = 0
    run(l, 2.5)
    expect(gorgeBusy(l.sim)).toBe(false)
    expect(gorgeIds(l)).not.toContain('draw')
    // …and a hero who walked on north out of the arrows' ground has had the scene too.
    const l2 = firstLevel(FIRST_SEED, 1e7)
    quiet(l2)
    put(l2, g.bridge.x, g.bridge.z)
    run(l2, 0.2)
    put(l2, g.bridge.x, g.zone.z0 - 1)
    run(l2, 0.1)
    expect(gorgeTaught(l2.sim)).toBe(true)
  })

  it('lets the archers go when he stands on the ledge: "step" out of the shadows, "climb" up the ramp; level 2 lands with the second of them', () => {
    for (const how of ['step', 'climb'] as const) {
      const l = firstLevel(FIRST_SEED, 1e7)
      quiet(l)
      const g = l.plan.gorge!
      put(l, g.bridge.x, g.bridge.z)
      run(l, 0.2)
      if (how === 'climb') { put(l, (g.ramp.x0 + g.ramp.x1) / 2, (g.ramp.z0 + g.ramp.z1) / 2); run(l, 0.1) }
      put(l, (g.top.x0 + g.top.x1) / 2, (g.top.z0 + g.top.z1) / 2)
      run(l, 0.2)
      expect(gorgeIds(l), how).toContain(how)
      expect(l.sim.gorge!.phase, how).toBe('fight')
      const side = l.sim.groupById(l.sim.gorge!.group)!
      expect(side.awake, how).toBe(true)
      expect(side.wakeR, how).toBeUndefined()
      const [a, b] = archersOf(l)
      expect(l.sim.hero.level).toBe(1)
      fell(l, a!)
      run(l, 0.1)
      expect(l.sim.hero.level, `${how}: not with the first`).toBe(1)
      fell(l, b!)
      run(l, 0.2)
      expect(l.sim.hero.level, `${how}: with the second`).toBe(2)
      expect(gorgeIds(l), how).toContain('out')
      expect(gorgeTaught(l.sim)).toBe(true)
    }
  })
})

describe('the key four across the pond', () => {
  it('sleep on while the hero has no short walk to them, and wake once he has', () => {
    const l = firstLevel(FIRST_SEED, 1e7)
    const { sim } = l
    const g = sim.groups[ALT_SECTIONS - 2]!
    expect(g.walkWake).toBe(ALT_KEY_WALK_M)
    const foes = foesOf(sim, g.id)
    expect(foes.length).toBeGreaterThan(0)
    // A cell in their sight and inside their reach whose walk to them is long (the pond lies between).
    let far: { x: number; z: number } | null = null
    let near: { x: number; z: number } | null = null
    for (let j = 2; j < sim.grid.h - 2 && !(far && near); j++) {
      for (let i = 2; i < sim.grid.w - 2; i++) {
        const x = (i + 0.5) * CELL
        const z = (j + 0.5) * CELL
        if (isSolidAt(sim.grid, x, z)) continue
        const f = foes.find(u => Math.hypot(u.x - x, u.z - z) < 6.5 && Math.hypot(u.x - x, u.z - z) > 3)
        if (!f) continue
        const w = walkLength(sim, x, z, f.x, f.z)
        if (w > ALT_KEY_WALK_M + 4 && !far) far = { x, z }
        if (w < 8 && !near) near = { x, z }
      }
    }
    expect(far, 'a place across the water in their reach').toBeTruthy()
    expect(near).toBeTruthy()
    put(l, far!.x, far!.z)
    run(l, 1.5)
    expect(g.awake, 'across the pond').toBeFalsy()
    put(l, near!.x, near!.z)
    run(l, 1.5)
    expect(g.awake, 'on their side').toBe(true)
  })
})

describe('the guard with the sword in him', () => {
  it('lies in sight of the first fight; the sword tips over once the goblins are down, clatters twice more, and he is stiff after it', () => {
    for (const seed of SEEDS) {
      const l = firstLevel(seed, 1e7)
      const { sim } = l
      expect(sim.gutted, `#${seed}`).toBeTruthy()
      const u = sim.get(sim.gutted!.unit)!
      expect(u.wounded, `#${seed}`).toBeTruthy()
      const g0 = sim.groups[0]!
      expect(Math.hypot(u.x - g0.x, u.z - g0.z), `#${seed} in the fight's picture`).toBeLessThan(12)
      run(l, 1)
      expect((u.wounded!.stir ?? -1) < 0, `#${seed} still while they live`).toBe(true)
      for (const f of foesOf(sim, 0)) fell(l, f)
      run(l, SWORD_FALL_AFTER - 0.1)
      const fx = (): string[] => l.events.filter((e): e is Extract<SimEvent, { t: 'fx' }> => e.t === 'fx').map(e => e.id).filter(id => id.startsWith('sword'))
      expect(fx(), `#${seed} not yet`).toEqual([])
      run(l, 0.4 + SWORD_HITS[SWORD_HITS.length - 1]!)
      expect(fx(), `#${seed}`).toEqual(['swordFall', 'swordBounce'])
      run(l, STIR_END + 0.5)
      expect(u.wounded!.stir, `#${seed}`).toBe(STIR_END)
      expect(fx(), `#${seed} once`).toEqual(['swordFall', 'swordBounce'])
    }
  })

  it('a visit given back with the sword down hears nothing again', () => {
    const l = firstLevel(FIRST_SEED, 1e7)
    const u = l.sim.get(l.sim.gutted!.unit)!
    u.wounded!.stir = 1.2
    for (const f of foesOf(l.sim, 0)) fell(l, f)
    run(l, 3)
    expect(u.wounded!.stir).toBe(STIR_END)
    expect(l.events.some(e => e.t === 'fx' && e.id.startsWith('sword'))).toBe(false)
  })
})

describe('the trapdoor pays the roll (#Event-Analysis round 5 C)', () => {
  const spring = (l: Level, roll: boolean): NonNullable<Sim['groups'][number]['ambush']> => {
    const g = l.sim.groups.find(q => !!q.ambush)!
    const a = g.ambush!
    put(l, a.x, a.z)
    for (let i = 0; i < 60 && a.crackAt === undefined; i++) run(l, DT)
    run(l, 0.45)
    if (roll) expect(rollHero(l.sim, 0, 1), 'he rolls off, back down the screen').toBe(true)
    for (let i = 0; i < 90 && !a.sprung; i++) run(l, DT)
    expect(a.sprung).toBe(true)
    return a
  }

  it('a hero who rolled off in time sees the first raider go down with the hatch: two to fight, and the kill is his', () => {
    const l = firstLevel(FIRST_SEED, 1e7)
    const g = l.sim.groups.find(q => !!q.ambush)!
    const a = spring(l, true)
    expect(Math.hypot(l.sim.hero.unit.x - a.x, l.sim.hero.unit.z - a.z), 'off the hatch').toBeGreaterThan(TRAP_SIZE / 2)
    expect(a.pit, 'one is marked').toBeTruthy()
    const his = a.pit!.unit
    expect(g.members.length).toBe(a.kinds.length)
    const xp0 = l.sim.hero.xp + l.sim.hero.level * 1e6
    run(l, PIT_LEAP_S + PIT_FALL_S + 0.3)
    expect(l.sim.get(his)?.alive ?? false, 'gone').toBe(false)
    expect(a.pit, 'done').toBeUndefined()
    expect(l.events.some(e => e.t === 'fx' && e.id === 'pitFall')).toBe(true)
    expect(foesOf(l.sim, g.id).length, 'two left').toBe(a.kinds.length - 1)
    expect(l.sim.hero.xp + l.sim.hero.level * 1e6, 'his experience').toBeGreaterThan(xp0)
    expect(l.sim.hero.unit.hp, 'unhurt by the spikes').toBeGreaterThan(l.sim.hero.unit.s.maxHp * 0.9)
  })

  it('a hero still on the hatch falls onto the spikes and fights all three', () => {
    const l = firstLevel(FIRST_SEED, 1e7)
    const g = l.sim.groups.find(q => !!q.ambush)!
    const a = spring(l, false)
    expect(a.pit).toBeUndefined()
    run(l, 1.2)
    expect(foesOf(l.sim, g.id).length).toBe(a.kinds.length)
    expect(l.sim.hero.unit.hp, 'the spikes took their 30 %').toBeLessThan(l.sim.hero.unit.s.maxHp * 0.75)
  })
})

describe('what is seen on the way (owner, 2026-12-13: "the player only sees the current room")', () => {
  it('the road runs along an open bank to the river, and the view leans toward what is to come at seven places', async () => {
    const { ALT_RIVER, ALT_VISTAS, ALT_PONDS } = await import('@/game/data/altTutorial')
    for (const seed of SEEDS) {
      const l = firstLevel(seed)
      const { plan, sim } = l
      expect(plan.vistas?.length, `#${seed}`).toBe(ALT_VISTAS.length)
      // (The bear's den over the water, owner 2026-12-16, and the gnomes' pocket over their bridge, #294.)
      expect(ALT_VISTAS.length).toBe(7)
      // No rock between the road and the water: from the goblins' room to the landing, the bank's rows are ground.
      const g0 = sim.groups[0]!
      let rock = 0
      let cells = 0
      for (let j = ALT_RIVER.bank.j0; j <= ALT_RIVER.bank.j1; j++) {
        for (let x = g0.x + 6 * CELL; x < plan.start.x - 4 * CELL; x += CELL) {
          cells++
          if (plan.solid[j * plan.w + Math.floor(x / CELL)]) rock++
        }
      }
      expect(cells, `#${seed}`).toBeGreaterThan(40)
      expect(rock, `#${seed} rock on the bank`).toBe(0)
      // Each vista's place can be stood on, or lies within a step of ground that can.
      for (const [n, v] of plan.vistas!.entries()) {
        let open = false
        for (let dz = -3; dz <= 3 && !open; dz++) for (let dx = -3; dx <= 3 && !open; dx++) if (!isSolidAt(sim.grid, v.x + dx * CELL, v.z + dz * CELL)) open = true
        expect(open, `#${seed} a vista over ground`).toBe(true)
        expect(v.zoom).toBeGreaterThan(1)
        // A little further back; the two over the wide water from the landing's bank (the gnomes' pocket, #294, and the bear's den,
        // the last) further still, to hold the river's width (the gnomes' the most: their pocket and the hero in one picture).
        expect(v.zoom).toBeLessThanOrEqual(n === plan.vistas!.length - 2 ? 1.6 : n === plan.vistas!.length - 1 ? 1.5 : 1.2)
      }
      // The two ponds lie where the table has them: water, seen over, never walked.
      expect(ALT_PONDS.length).toBe(2)
      for (const p of ALT_PONDS) {
        const k = Math.round((p.j0 + p.j1) / 2) * plan.w + Math.round((p.i0 + p.i1) / 2)
        expect(plan.kind[k], `#${seed} pond`).toBe(K_WATER)
      }
    }
  })
})
