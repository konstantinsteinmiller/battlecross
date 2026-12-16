import { describe, expect, it } from 'vitest'
import { Sim } from '@/game/sim/world'
import { createHero } from '@/game/sim/hero'
import { stepSim } from '@/game/sim/step'
import { generateZone, type ZonePlan } from '@/game/sim/zoneGen'
import { applyPlan, populateZone } from '@/game/sim/director'
import { referenceBuild } from '@/game/sim/bot'
import { dealDamage } from '@/game/sim/combat'
import { OPENING, ZONES } from '@/game/data/zones'
import { ALT_AMBUSH_KINDS, CART_ARCHER, WOLF_POUNCE } from '@/game/data/altTutorial'
import { FIRST_HAT, ITEM_BY_ID } from '@/game/data/items'
import { CELL, isSolidAt } from '@/game/sim/grid'
import { HEDGE_SHUT_S, SHAMAN_GNOME, SHAMAN_KIND, SHAMAN_LEAP, shamanFight } from '@/game/sim/shaman'
import { DOG_CAGE_AFTER_S, DOG_CALL_NEAR_M, DOG_CAMP_AFTER_S, DOG_FIRE_M, DOG_KIND, DOG_LINE, armDog, dogUnit, dogWalkedOn, stepDog } from '@/game/sim/dog'
import { DYING_LINE, stepFallen } from '@/game/sim/fallen'
import { armMentor, mentorBeat, mentorPost, mentorUnit, stepMentor, MENTOR_GORGE_NEAR } from '@/game/coach/mentor'
import { GORGE, gorgeBusy } from '@/game/sim/gorge'
import { openChest } from '@/game/sim/interact'
import { stepCorridor } from '@/game/sim/corridor'
import { HELP_MONOLOG, trapdoorBehind } from '@/game/sim/camp'
import type { SimEvent, Unit } from '@/game/sim/types'

/**
 * The first level after the owner's notes of 2026-12-12 (the 0.14 opening did not hold players): back to the small start room with
 * the dead soldier, the dummy first, the first chest a little north-west of it and the dying guard north of that; a stray dog that
 * comes down the road once the guard has spoken; two goblins, the ore and the plates in the second room; Nettle waiting in the
 * corridor behind them; a goblin shaman in the tall grass of a room shut by thorn hedges; the trapdoor with both wagons broken, the
 * hero's first level-up at its second raider and the wolves a few steps north of it; an archer behind the cart; a golden chest with
 * a green mage's hat in the wolves' den; level 3 as the last of the Chief's crew falls.
 */

const DT = 1 / 30
const FIRST_SEED = 1753042044
const SEEDS = [FIRST_SEED, 1, 5, 42]

interface Level { sim: Sim; plan: ZonePlan; events: SimEvent[] }

const firstLevel = (seed: number): Level => {
  const plan = generateZone(ZONES.plains, seed, { tutorial: true, alt: true, openingPack: OPENING.pack })
  const ref = referenceBuild({ cls: 'aegis', level: 1 })
  const sim = new Sim({ seed, w: plan.w, h: plan.h, level: 1, difficulty: 1, mode: 'zone', zone: 'plains' })
  applyPlan(sim, plan)
  createHero(sim, { build: ref.build, skills: ref.skills, x: plan.start.x, z: plan.start.z, xpInto: 0, potions: 3 })
  populateZone(sim, plan, 'plains', [])
  sim.firstXp = true
  const h = sim.hero.unit
  h.s.maxHp = h.hp = 1e7
  const events: SimEvent[] = []
  return { sim, plan, events }
}

/** Run the sim (and what the scene steps after it) for `s` seconds, keeping its events. */
const run = (l: Level, s: number, also?: () => void): void => {
  for (let i = 0; i < Math.round(s / DT); i++) {
    stepSim(l.sim, l.plan, DT)
    stepCorridor(l.sim, DT)
    also?.()
    l.events.push(...l.sim.events)
    l.sim.events.length = 0
  }
}

const put = (l: Level, x: number, z: number): void => {
  const h = l.sim.hero.unit
  h.x = h.px = x
  h.z = h.pz = z
}

const fell = (l: Level, u: Unit): void => { dealDamage(l.sim, l.sim.hero.unit, u, 1e9, { type: 'true', canCrit: false }) }

const foesOf = (sim: Sim, group: number): Unit[] => sim.units.filter(u => u.alive && u.team === 1 && u.group === group && !u.npc)

/** Walk the level's fights in their order, felling everyone; `skip` leaves a kind standing. Returns the hero's level after each beat. */
const clearAll = (l: Level, o: { skipArcher?: boolean } = {}): Record<string, number> => {
  const { sim, plan } = l
  const h = sim.hero
  const at: Record<string, number> = {}
  const trap = sim.groups.findIndex(g => !!g.ambush)
  const sham = sim.groups.findIndex(g => !!g.shaman)
  for (const g of sim.groups) {
    if (g.shaman) {
      put(l, g.shaman.hide.x + 1.2, g.shaman.hide.z)
      run(l, SHAMAN_LEAP.fly + 0.4)
      const u = sim.get(g.shaman.unit)!
      // Whatever its gnomes are doing, they go with it.
      fell(l, u)
      for (let n = 0; n < 6 && u.alive; n++) fell(l, u)
      run(l, 0.3)
      at.shaman = h.level
      continue
    }
    if (g.ambush) {
      put(l, g.ambush.x, g.ambush.z)
      for (let i = 0; i < 120 && !g.ambush.sprung; i++) run(l, DT)
      run(l, 0.2)
      const raiders = foesOf(sim, g.id).filter(u => ALT_AMBUSH_KINDS.includes(u.kind))
      expect(raiders.length).toBe(3)
      fell(l, raiders[0]!)
      at.raider1 = h.level
      fell(l, raiders[1]!)
      at.raider2 = h.level
      fell(l, raiders[2]!)
      at.raider3 = h.level
      run(l, 0.2)
      // North of the hatch: the wolves.
      put(l, g.ambush.x, g.ambush.z - WOLF_POUNCE.north - 0.6)
      run(l, WOLF_POUNCE.snarl + WOLF_POUNCE.fly + 0.6)
      for (const u of foesOf(sim, g.id)) fell(l, u)
      run(l, 0.4)
      at.wolves = h.level
      if (!o.skipArcher) {
        for (const sg of sim.sideGroups) if (sg.post) for (const id of sg.members) { const u = sim.get(id); if (u?.alive) fell(l, u) }
        run(l, 0.3)
      }
      continue
    }
    put(l, g.x, g.z + (g.finale ? 3 : 0))
    run(l, 0.2)
    const foes = foesOf(sim, g.id)
    foes.forEach((u, n) => {
      if (g.finale && n === foes.length - 1) at.beforeLast = h.level
      fell(l, u)
    })
    run(l, 0.4)
    at[g.finale ? 'crew' : `pack${g.id}`] = h.level
  }
  expect(trap).toBeGreaterThan(sham)
  void plan
  return at
}

describe('the first level, reworked (owner 2026-12-12)', () => {
  for (const seed of SEEDS) {
    it(`lays out the old first rooms, then the shaman, the trapdoor, the cart's archer and the den's chest (seed ${seed})`, () => {
      const plan = generateZone(ZONES.plains, seed, { tutorial: true, alt: true, openingPack: OPENING.pack })
      // The start room: the dead soldier; then along the road to the two goblins (west along the river's bank since 2026-12-14):
      // the dummy, the first chest beside the road, the dying guard.
      const dummy = plan.dummy!
      const chest = plan.chests.find(c => c.role === 'tutorial')!
      const dying = plan.fallen!.guards.find(g => g.pose === 'dying')!
      const spear = plan.fallen!.guards.find(g => g.pose === 'spear')!
      expect(dummy, 'a training dummy').toBeTruthy()
      expect(Math.hypot(spear.x - plan.start.x, spear.z - plan.start.z), 'the dead soldier is in the start room').toBeLessThan(8)
      const first = plan.packs[0]!
      const len = Math.hypot(first.x - plan.start.x, first.z - plan.start.z)
      const along = (q: { x: number; z: number }): number => ((q.x - plan.start.x) * (first.x - plan.start.x) + (q.z - plan.start.z) * (first.z - plan.start.z)) / len
      const off = (q: { x: number; z: number }): number => Math.abs((q.x - plan.start.x) * (first.z - plan.start.z) - (q.z - plan.start.z) * (first.x - plan.start.x)) / len
      expect(along(dummy), 'the dummy is up the road from the start').toBeGreaterThanOrEqual(CELL)
      expect(along(chest), 'the chest is further up the road than the dummy').toBeGreaterThan(along(dummy) + 1)
      expect(off(chest), 'right beside the road').toBeLessThan(CELL * 2.6)
      expect(along(dying), 'the dying guard is further up the road than the chest').toBeGreaterThan(along(chest) + 1)
      expect(along(dying) - along(chest), 'and not far from it').toBeLessThan(16)
      expect(along(dying), 'well before the goblins').toBeLessThan(len - 12)
      // The packs in order: the two goblins, the shaman, the trapdoor, the den, the key's four, the Chief.
      const [p0, p1, p2, p3, , p5] = plan.packs
      expect(plan.packs.length).toBe(6)
      expect(p0!.kinds).toEqual(['goblin', 'goblin'])
      expect(p0!.rush, 'no goblin rush').toBeUndefined()
      expect(p1!.shaman, 'the shaman\'s room').toBeTruthy()
      expect(p1!.shaman!.hedges.length, 'a hedge across the way in and one across the way on').toBe(2)
      expect(p2!.ambush, 'the trapdoor').toBeTruthy()
      expect(p2!.ambush!.smash && p2!.ambush!.smash2, 'both near wagons break').toBeTruthy()
      expect(p3!.doomed, 'three of the den\'s wolves are the drake\'s').toBe(3)
      expect(p5!.finale).toBe(true)
      expect(p5!.boss).toBe('banditChief')
      // The wolves' den (since 2026-12-14, #Event-Analysis round 5 F): the rune plates, their chest behind its door, an ore outcrop.
      expect(plan.plates.length).toBe(3)
      for (const q of plan.plates) expect(Math.hypot(q.x - p3!.x, q.z - p3!.z), 'a plate in the den').toBeLessThan(p3!.r + 3)
      expect(Math.abs(plan.chests.find(c => c.role === 'puzzle')!.x - p3!.x), 'their chest off to the side').toBeGreaterThan(4)
      expect((plan.ores ?? []).some(o => Math.hypot(o.x - p3!.x, o.z - p3!.z) < p3!.r + 6), 'ore in the den').toBe(true)
      expect((plan.ores ?? []).some(o => Math.hypot(o.x - p0!.x, o.z - p0!.z) < p0!.r + 6), 'none in the goblins\' room').toBe(false)
      for (const q of plan.plates) expect(Math.hypot(q.x - p0!.x, q.z - p0!.z), 'no plate in the goblins\' room').toBeGreaterThan(p0!.r + 6)
      // Nothing digs here any more, and nobody steals the chest.
      expect(plan.dig, 'no mounds').toBeUndefined()
      // The archer at his post behind the cart, and the golden chest in the wolves' den.
      const archer = plan.optionalPacks.find(q => q.post && !q.gorge)!
      expect(archer.kinds).toEqual([CART_ARCHER.kind])
      expect(archer.z, 'behind the cart, seen from the hero').toBeLessThan(plan.cart!.z)
      expect(plan.cart!.z - archer.z).toBeLessThan(8)
      const den = plan.chests.find(c => c.role === 'den')!
      expect(den.tier).toBe('gold')
      expect(Math.hypot(den.x - p3!.x, den.z - p3!.z), 'in the den').toBeLessThan(p3!.r + 2)
      // The way out through the north rim of the Chief's room.
      expect(plan.exitGate, 'an exit gate').toBeTruthy()
      expect(plan.exitGate!.style).toBe('trees')
      expect(plan.exitGate!.z).toBeLessThan(p5!.z)
    })
  }

  it('the two goblins stand in the half of their room that the hero comes into', () => {
    for (const seed of SEEDS) {
      const { sim, plan } = firstLevel(seed)
      const room = plan.clearings[1]!
      const foes = foesOf(sim, 0)
      expect(foes.length).toBe(2)
      const far = (q: { x: number; z: number }): number => Math.hypot(q.x - plan.start.x, q.z - plan.start.z)
      expect(far(sim.groups[0]!), `seed ${seed}: the pack's spot is on the landing's side of the room's middle`).toBeLessThan(far(room) - 1)
      for (const u of foes) expect(far(u), `seed ${seed}: on the landing's side of the room`).toBeLessThan(far(room) + CELL * 1.5)
    }
  })

  it('the shaman hides until the hero is close, shuts both ways with hedges, falls to eight blows and takes its gnomes and the hedges with it', () => {
    const l = firstLevel(FIRST_SEED)
    const { sim } = l
    const g = sim.groups.find(q => !!q.shaman)!
    const s = g.shaman!
    const w = sim.grid.w
    const open = (k: number): boolean => !isSolidAt(sim.grid, (k % w + 0.5) * CELL, (Math.floor(k / w) + 0.5) * CELL)
    expect(sim.units.some(u => u.kind === SHAMAN_KIND), 'nobody to be seen').toBe(false)
    for (const q of s.hedges) for (const k of q.cells) expect(open(k), 'the ways are open').toBe(true)
    // In the room but not near its patch nor far up it: nothing.
    put(l, s.room.x, s.room.z + s.room.r - 1)
    run(l, 0.5)
    expect(s.phase).toBe('hide')
    put(l, s.hide.x + 2.4, s.hide.z)
    run(l, DT * 2)
    expect(s.phase).toBe('leap')
    expect(shamanFight(sim)).toBe(true)
    run(l, HEDGE_SHUT_S + 0.1)
    for (const q of s.hedges) for (const k of q.cells) expect(open(k), 'the hedges are shut').toBe(false)
    run(l, SHAMAN_LEAP.fly)
    expect(s.phase).toBe('fight')
    const u = sim.get(s.unit)!
    expect(u.kind).toBe(SHAMAN_KIND)
    expect(Math.hypot(u.x - sim.hero.unit.x, u.z - sim.hero.unit.z), 'it never lands on him').toBeGreaterThan(1)
    // Its gnomes: two, one blow each.
    for (let i = 0; i < 200 && sim.units.filter(m => m.alive && m.kind === SHAMAN_GNOME).length < 2; i++) run(l, DT)
    const gnomes = sim.units.filter(m => m.alive && m.kind === SHAMAN_GNOME)
    expect(gnomes.length, 'two gnomes at its call').toBe(2)
    dealDamage(sim, sim.hero.unit, gnomes[0]!, 1, { type: 'physical', canCrit: false, attack: true })
    expect(gnomes[0]!.alive, 'one blow fells a gnome').toBe(false)
    // Eight blows, whatever they deal (the hero may have landed some of his own while its gnomes came: counted from full health).
    u.hp = u.s.maxHp
    for (let n = 1; n <= 7; n++) {
      dealDamage(sim, sim.hero.unit, u, n % 2 ? 1 : 1e6, { type: 'physical', canCrit: false, attack: true })
      expect(u.alive, `still standing after ${n}`).toBe(true)
    }
    dealDamage(sim, sim.hero.unit, u, 1, { type: 'physical', canCrit: false, attack: true })
    expect(u.alive, 'the eighth fells it').toBe(false)
    run(l, 0.2)
    expect(s.phase).toBe('done')
    expect(gnomes[1]!.alive, 'the other gnome goes with it').toBe(false)
    for (const q of s.hedges) for (const k of q.cells) expect(open(k), 'the hedges are gone').toBe(true)
    expect(l.events.filter(e => e.t === 'shaman').map(e => (e as { id: string }).id)).toEqual(['leap', 'land', 'down'])
    run(l, 1)
    expect(g.cleared).toBe(true)
  })

  it('the shaman also jumps out when the hero makes for the way on without passing its patch', () => {
    const l = firstLevel(5)
    const s = l.sim.groups.find(q => !!q.shaman)!.shaman!
    // Up the far side of the room from its patch.
    const side = s.hide.x > s.room.x ? -1 : 1
    put(l, s.room.x + side * s.room.r * 0.5, s.room.z - s.room.r * 0.6)
    run(l, DT * 2)
    expect(s.phase).toBe('leap')
  })

  for (const seed of SEEDS) {
    it(`level 2 with the second raider, level 3 as the last of the Chief's crew falls (seed ${seed})`, () => {
      const l = firstLevel(seed)
      const at = clearAll(l)
      expect(at.pack0, 'the goblins').toBe(1)
      expect(at.shaman, 'the shaman').toBe(1)
      expect(at.raider1, 'the first raider').toBe(1)
      expect(at.raider2, 'the second raider: the first level-up').toBe(2)
      expect(at.raider3).toBe(2)
      expect(at.wolves).toBe(2)
      expect(at.beforeLast, 'not before the last of the crew').toBe(2)
      expect(at.crew, 'the crew is down').toBe(3)
      expect(l.sim.hero.xpInto, 'and the new bar starts empty').toBe(0)
    })
  }

  it('a hero who left the archer standing is not level 3 at the Chief\'s fall', () => {
    const l = firstLevel(FIRST_SEED)
    const at = clearAll(l, { skipArcher: true })
    expect(at.raider2).toBe(2)
    expect(at.crew).toBe(2)
  })

  it('the wolves wait until the hero has walked on north of the hatch', () => {
    const l = firstLevel(FIRST_SEED)
    const { sim } = l
    const g = sim.groups.find(q => !!q.ambush)!
    const a = g.ambush!
    put(l, a.x, a.z)
    for (let i = 0; i < 120 && !a.sprung; i++) run(l, DT)
    expect(a.sprung).toBe(true)
    run(l, 0.2)
    // Both wagons by the hatch are in pieces: their cells are open ground.
    const w = sim.grid.w
    for (const k of [...a.smash!.cells, ...a.smash2!.cells]) expect(isSolidAt(sim.grid, (k % w + 0.5) * CELL, (Math.floor(k / w) + 0.5) * CELL), 'a broken wagon is no wall').toBe(false)
    // The raiders came up south of the hatch (the hero rolls back from them).
    const raiders = foesOf(sim, g.id)
    for (const u of raiders) expect(u.z, 'south of the hatch').toBeGreaterThan(a.z + 1)
    expect(l.events.filter(e => e.t === 'fx' && (e as { id: string }).id === 'reveal').length, 'a smoke cloud each').toBe(3)
    for (const u of raiders) fell(l, u)
    put(l, a.x, a.z + 1)
    run(l, 2)
    expect(a.wolves, 'no wolves while he stands by the hatch').toBeUndefined()
    expect(g.cleared, 'the trapdoor is not done').toBe(false)
    put(l, a.x, a.z - WOLF_POUNCE.north - 0.3)
    run(l, DT * 3)
    expect(a.wolves, 'they come once he is north of it').toBeTruthy()
  })

  it('the archer keeps his post and looses over the cart from afar the moment it comes into sight', () => {
    const l = firstLevel(FIRST_SEED)
    const { sim, plan } = l
    const sg = sim.sideGroups.find(q => q.post && !q.gorge)!
    const u = sim.get(sg.members[0]!)!
    expect(u.kind).toBe(CART_ARCHER.kind)
    expect(u.s.moveSpeed, 'he never leaves it').toBe(0)
    const x0 = u.x
    const z0 = u.z
    const cart = plan.cart!
    // The road up to the cart is the hero's: everything before it down.
    for (const g of sim.groups) if (g.z > cart.z) { for (const m of foesOf(sim, g.id)) { m.hp = 0; m.alive = false } g.cleared = true; if (g.ambush) { g.ambush.sprung = true; g.ambush.done = true } }
    // Out of the cart's sight: he waits.
    put(l, cart.x, cart.z + CART_ARCHER.sight + 2.5)
    run(l, 1.5)
    expect(sg.awake).toBeFalsy()
    // In sight of it, the cart still across the road: he has seen the hero, and his arrows come over it.
    const h = sim.hero.unit
    put(l, cart.x, cart.z + CART_ARCHER.sight - 1)
    h.s.maxHp = h.hp = 1e6
    const hp0 = h.hp
    let shots = 0
    for (let i = 0; i < 30 * 7; i++) {
      h.x = h.px = cart.x; h.z = h.pz = cart.z + CART_ARCHER.sight - 1
      stepSim(sim, plan, DT)
      shots = Math.max(shots, sim.projectiles.filter(p => p.active && p.team === 1 && p.over).length)
      l.events.push(...sim.events)
      sim.events.length = 0
    }
    expect(sg.awake, 'the archer has seen him').toBe(true)
    expect(sim.cart!.moving || sim.cart!.open, 'the cart has not been touched').toBe(false)
    expect(shots, 'arrows in the air, over the cart').toBeGreaterThan(0)
    expect(h.hp, 'a hero who stands still is hit').toBeLessThan(hp0)
    expect(Math.hypot(u.x - x0, u.z - z0), 'still at his post').toBeLessThan(0.3)
    // Leaning on the cart moves it, as before.
    put(l, cart.x, cart.z + 2.0)
    run(l, 1.2)
    expect(sim.cart!.moving || sim.cart!.open, 'the cart moves at his touch').toBe(true)
  })

  it('the golden chest in the wolves\' den holds the green mage\'s hat', () => {
    const l = firstLevel(FIRST_SEED)
    const { sim } = l
    const c = sim.chests.find(q => q.role === 'den')!
    const hat = ITEM_BY_ID[FIRST_HAT]!
    expect(hat.tier, 'uncommon').toBe(2)
    expect(hat.slot).toBe('head')
    expect(hat.mods.maxMana).toBeGreaterThan(0)
    c.state = 'closed'
    openChest(sim, c)
    expect(sim.hero.items).toContain(FIRST_HAT)
    expect(sim.events.some(e => e.t === 'loot' && e.item === FIRST_HAT)).toBe(true)
    expect(c.state).toBe('open')
  })

  it('no chest of the first level is a mimic (the rune chest and the den’s hat are what they look like); the plains after it still roll theirs', () => {
    const G = globalThis as { __NO_MIMIC__?: boolean }
    const was = G.__NO_MIMIC__
    G.__NO_MIMIC__ = false
    try {
      for (const seed of [FIRST_SEED, 1, 2, 3, 5, 7, 11, 42, 99, 500]) expect(firstLevel(seed).sim.mimicLeft, `seed ${seed}`).toBe(0)
      let rolled = 0
      for (const seed of [1, 2, 3, 5, 7, 11, 42, 99]) {
        const plan = generateZone(ZONES.plains, seed)
        const sim = new Sim({ seed, w: plan.w, h: plan.h, level: 3, difficulty: 1, mode: 'zone', zone: 'plains' })
        applyPlan(sim, plan)
        const ref = referenceBuild({ cls: 'aegis', level: 3 })
        createHero(sim, { build: ref.build, skills: ref.skills, x: plan.start.x, z: plan.start.z, xpInto: 0, potions: 3 })
        populateZone(sim, plan, 'plains', [])
        rolled += sim.mimicLeft
      }
      expect(rolled).toBeGreaterThan(0)
    } finally { G.__NO_MIMIC__ = was }
  })

  it('the stray dog comes once the dying guard has spoken, is asked where it comes from, calls the cage shot, runs to the cage past the palisade and sits by the camp fire once the teachers are out', () => {
    const l = firstLevel(FIRST_SEED)
    const { sim, plan } = l
    expect(armDog(sim)).toBe(true)
    const dog = sim.dog!
    const phases: string[] = []
    const both = (): void => {
      // (The scene says the guard's line itself, from what `stepFallen` hands it.)
      const say = stepFallen(sim, DT, { ready: true, quiet: true })
      if (say) l.events.push({ t: 'bark', unit: sim.fallen!.dying, key: say })
      const p = stepDog(sim, DT)
      if (p) phases.push(p)
    }
    run(l, 1.5, both)
    expect(dog.phase, 'not before the guard has spoken').toBe('wait')
    expect(dogUnit(sim)).toBeNull()
    const dying = sim.get(sim.fallen!.dying)!
    // Up to the guard, on open ground beside him.
    const spot = [[0, 1.4], [1.4, 0.6], [-1.4, 0.6], [1.4, 0], [-1.4, 0]].map(([dx, dz]) => ({ x: dying.x + dx!, z: dying.z + dz! })).find(p => !isSolidAt(sim.grid, p.x, p.z))!
    put(l, spot.x, spot.z)
    run(l, DT * 3, both)
    expect(sim.fallen!.phase).not.toBe('wait')
    const u = dogUnit(sim)!
    expect(u.kind).toBe(DOG_KIND)
    expect(u.team, 'nobody\'s foe').toBe(0)
    expect((u.x - sim.hero.unit.x) * dog.on.ux + (u.z - sim.hero.unit.z) * dog.on.uz, 'it comes from up the road').toBeGreaterThan(3)
    expect(u.s.dmg ?? 0, 'it never fights').toBe(0)
    // It runs to him; his line waits for the guard's last words.
    run(l, 9, both)
    expect(dog.phase).toBe('heel')
    const barks = l.events.filter(e => e.t === 'bark').map(e => (e as { key: string }).key)
    expect(barks.indexOf(DYING_LINE)).toBeGreaterThanOrEqual(0)
    expect(barks.indexOf(DOG_LINE), 'after the guard\'s words').toBeGreaterThan(barks.indexOf(DYING_LINE))
    expect(barks, 'no cries yet').not.toContain(HELP_MONOLOG)
    // The next room's goblins keep their heads down from now until the cut to the cage is over.
    const g0 = sim.groups[0]!
    expect(dog.hold, 'the goblins are held').toBeTruthy()
    expect(g0.wakeR).toBe(0)
    // Into the corridor north: no cries yet (owner, 2026-12-15: players quit on the cut to the cage here). They wait for the
    // trapdoor's raiders.
    put(l, dog.on.x + dog.on.ux * 0.3, dog.on.z + dog.on.uz * 0.3)
    for (const m of foesOf(sim, 0)) expect(Math.hypot(m.x - sim.hero.unit.x, m.z - sim.hero.unit.z), 'not yet upon them').toBeGreaterThan(DOG_CALL_NEAR_M)
    run(l, DOG_CAGE_AFTER_S + 1, both)
    expect(sim.camp!.help?.armed ?? false, 'not after the first room').toBe(false)
    // The goblins of the first room down: they are let go.
    for (const m of foesOf(sim, 0)) { m.hp = 0; m.alive = false }
    g0.cleared = true
    run(l, 1, both)
    expect(dog.hold, 'let go').toBeUndefined()
    expect(g0.wakeR).toBeUndefined()
    expect(sim.camp!.help?.armed ?? false, 'nor before the trapdoor').toBe(false)
    // The hatch sprung and its raiders down: two seconds later the cage is called.
    const trap = sim.groups.find(g => !!g.ambush)!
    trap.ambush!.sprung = true
    for (const m of foesOf(sim, trap.id)) { m.hp = 0; m.alive = false }
    trap.cleared = true
    run(l, DOG_CAGE_AFTER_S - 0.3, both)
    expect(sim.camp!.help?.armed ?? false).toBe(false)
    run(l, 0.6, both)
    expect(sim.camp!.help?.armed).toBe(true)
    expect(l.events.some(e => e.t === 'bark' && e.key === HELP_MONOLOG)).toBe(true)
    // It follows, and is never hit.
    run(l, 2, both)
    expect(Math.hypot(u.x - sim.hero.unit.x, u.z - sim.hero.unit.z)).toBeLessThan(4)
    // Through the palisade: off to the cage, where it sits.
    for (const g of sim.groups) if (!g.finale) { for (const m of foesOf(sim, g.id)) { m.hp = 0; m.alive = false } g.cleared = true }
    // (Up the whole road in one step: left that far behind, it is simply back at his heel.)
    put(l, sim.gate!.fx, sim.gate!.fz)
    run(l, 1, both)
    expect(dog.phase).toBe('heel')
    expect(Math.hypot(u.x - sim.hero.unit.x, u.z - sim.hero.unit.z), 'at his heel before the palisade').toBeLessThan(4)
    sim.gate!.opened = true
    put(l, sim.gate!.x, sim.gate!.z - 1.6)
    run(l, DT * 3, both)
    expect(dog.phase).toBe('cage')
    run(l, 8, both)
    expect(dog.phase).toBe('sit')
    const cage = sim.chests.find(c => c.role === 'cage')!
    expect(Math.hypot(u.x - cage.x, u.z - cage.z), 'by the cage').toBeLessThan(4)
    expect(u.sit, 'on its haunches there').toBe(1)
    // The cage open: it stays in the level (owner, 2026-12-12). A moment later it runs to the camp fire behind the teachers,
    // takes a place of its own by it and sits there for the rest of the visit, wherever the hero goes.
    cage.state = 'open'
    run(l, DOG_CAMP_AFTER_S + DT * 3, both)
    expect(dog.phase).toBe('camp')
    run(l, 10, both)
    expect(dog.phase).toBe('fire')
    const fire = sim.camp!.fire
    expect(Math.abs(Math.hypot(u.x - fire.x, u.z - fire.z) - DOG_FIRE_M), 'on the ring round the fire').toBeLessThan(0.7)
    expect(isSolidAt(sim.grid, u.x, u.z)).toBe(false)
    for (const c of sim.captives) expect(Math.hypot(u.x - c.hx, u.z - c.hz), 'not on a teacher’s place').toBeGreaterThan(1.2)
    expect(Math.hypot(u.x - sim.camp!.nx, u.z - sim.camp!.nz), 'nor on Nettle’s').toBeGreaterThan(1.2)
    expect(u.sit, 'sitting').toBe(1)
    const at = { x: u.x, z: u.z }
    put(l, plan.start.x, plan.start.z)
    run(l, 12, both)
    expect(dog.phase, 'it stays by the fire').toBe('fire')
    expect(Math.hypot(u.x - at.x, u.z - at.z)).toBeLessThan(0.05)
    expect(u.alive).toBe(true)
    expect(phases).toEqual(['come', 'heel', 'cage', 'sit', 'camp', 'fire'])
  })

  it('a hero who runs on from the dog hears no cries at the held goblins: the cage waits for the trapdoor\'s raiders (owner, 2026-12-15)', () => {
    const l = firstLevel(FIRST_SEED)
    const { sim } = l
    armDog(sim)
    const both = (): void => { stepFallen(sim, DT, { ready: true, quiet: true }); stepDog(sim, DT) }
    const dying = sim.get(sim.fallen!.dying)!
    const spot = [[0, 1.4], [1.4, 0.6], [-1.4, 0.6]].map(([dx, dz]) => ({ x: dying.x + dx!, z: dying.z + dz! })).find(p => !isSolidAt(sim.grid, p.x, p.z))!
    put(l, spot.x, spot.z)
    run(l, 10, both)
    expect(sim.dog!.said).toBe(true)
    const near = foesOf(sim, 0).sort((a, b) => b.z - a.z)[0]!
    put(l, near.x, near.z + DOG_CALL_NEAR_M - 0.6)
    expect(dogWalkedOn(sim.dog!, sim.hero.unit.x, sim.hero.unit.z), 'in the corridor').toBe(true)
    run(l, DOG_CAGE_AFTER_S * 2, both)
    expect(sim.camp!.help?.armed ?? false, 'no cut to the cage here').toBe(false)
    // A hero who never sprang the hatch: the cart past it giving way is the moment.
    for (const g of sim.groups) if (!g.finale && !g.ambush) { for (const m of foesOf(sim, g.id)) { m.hp = 0; m.alive = false } g.cleared = true }
    expect(trapdoorBehind(sim), 'the hatch not sprung, the cart still shut').toBe(false)
    sim.cart!.moving = true
    expect(trapdoorBehind(sim)).toBe(true)
    run(l, DOG_CAGE_AFTER_S + 0.3, both)
    expect(sim.camp!.help?.armed).toBe(true)
  })

  it('Nettle waits behind the crates past the bridge until the archers have had their say or the hero walks up to her', () => {
    for (const how of ['taught', 'near'] as const) {
      const l = firstLevel(FIRST_SEED)
      const { sim } = l
      armMentor(sim, { post: true })
      const post = mentorPost(sim)!
      const g0 = sim.groups[0]!
      const sham = sim.groups.find(q => !!q.shaman)!
      const gorge = l.plan.gorge!
      expect(post, "her place in the bridge's plan").toEqual(gorge.nettle)
      expect(post.z, 'north of the goblins').toBeLessThan(g0.z)
      expect(post.z, "out of the arrows' ground").toBeLessThan(gorge.zone.z0)
      expect(post.z, "south of the shaman's room").toBeGreaterThan(sham.z + sham.shaman!.room.r)
      const mentor = (): void => { stepMentor(sim, DT) }
      run(l, 3, mentor)
      const m = mentorUnit(sim)!
      expect(m, 'she is there from the start').toBeTruthy()
      expect(Math.hypot(m.x - post.x, m.z - post.z), 'at her post').toBeLessThan(0.5)
      expect(mentorBeat(sim)).toBe('wait')
      // The goblins down does not bring her out under the arrows.
      for (const u of foesOf(sim, 0)) fell(l, u)
      put(l, g0.x, g0.z + 1)
      run(l, 2.5, mentor)
      expect(mentorBeat(sim), `${how}: she stays`).toBe('wait')
      if (how === 'taught') {
        // Three volleys on the planks; never a step while a bow is drawn or an arrow flies.
        let walkedUnderFire = false
        for (let n = 0; n < 60 && sim.gorge!.volleys < GORGE.lesson; n++) {
          put(l, gorge.bridge.x, gorge.bridge.z)
          run(l, 0.25, () => { mentor(); if (gorgeBusy(sim) && mentorBeat(sim) !== 'wait') walkedUnderFire = true })
        }
        expect(sim.gorge!.volleys).toBe(GORGE.lesson)
        expect(walkedUnderFire).toBe(false)
        l.events.length = 0
        run(l, 2.5, mentor)
        expect(mentorBeat(sim), 'taught: she walks to him').not.toBe('wait')
        expect(l.events.some(e => e.t === 'gorge' && e.id === 'draw'), 'and the bows are still while she does').toBe(false)
      } else {
        put(l, post.x, post.z + MENTOR_GORGE_NEAR - 0.6)
        run(l, 1.5, mentor)
        expect(mentorBeat(sim), 'near: she turns to him').not.toBe('wait')
      }
    }
  })
})
