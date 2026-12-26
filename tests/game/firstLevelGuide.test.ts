import { describe, expect, it } from 'vitest'
import { Sim } from '@/game/sim/world'
import { createHero } from '@/game/sim/hero'
import { generateZone } from '@/game/sim/zoneGen'
import { applyPlan, populateZone } from '@/game/sim/director'
import { referenceBuild } from '@/game/sim/bot'
import { OPENING, ZONES } from '@/game/data/zones'
import { ALT_BOAT, ALT_BOOK, ALT_CAMP_BOOK, ALT_LEDGE, ALT_RAT, ALT_RIVER } from '@/game/data/altTutorial'
import { captureBaseline, restoreSim, snapshotSim } from '@/game/sim/snapshot'
import { CELL } from '@/game/sim/grid'
import { K_BLOCK, K_BRIDGE, K_WATER } from '@/game/sim/zoneFeatures'
import { findPath, isSolidAt } from '@/game/sim/grid'
import { stepSim } from '@/game/sim/step'
import { fallenSpeaking, stepFallen } from '@/game/sim/fallen'
import { openDoor } from '@/game/sim/interact'
import { DOG_CART_WAIT_M, DOG_LEAD_DOWN_M, DOG_LEAD_SIDE_M, DOG_LEAD_UP_M, DOG_WAIT_M, armDog, dogGoal, dogUnit, stepDog } from '@/game/sim/dog'
import { moveSpeedOf } from '@/game/sim/combat'
import { heroInTrouble } from '@/game/sim/camp'


/**
 * The first level after the owner's notes of 2026-12-15: a stray rat on the road between the dummy and the two goblins (two blows
 * of the first sword), and the camp the Beastcaller left the hero in (a tent south of where he wakes, a fire south-east of him).
 */

const SEEDS = [1753042044, 1, 5, 42]
/** A fresh hero's blow with the rusted shortsword (read from the game on a fresh save). */
const FIRST_BLOW = 18.8

const firstLevel = (seed: number): { sim: Sim; plan: ReturnType<typeof generateZone> } => {
  const plan = generateZone(ZONES.plains, seed, { tutorial: true, alt: true, openingPack: OPENING.pack })
  const ref = referenceBuild({ cls: 'aegis', level: 1 })
  const sim = new Sim({ seed, w: plan.w, h: plan.h, level: 1, difficulty: 1, mode: 'zone', zone: 'plains' })
  applyPlan(sim, plan)
  createHero(sim, { build: ref.build, skills: ref.skills, x: plan.start.x, z: plan.start.z, xpInto: 0, potions: 3 })
  populateZone(sim, plan, 'plains', [])
  return { sim, plan }
}

describe('the stray rat on the road west', () => {
  for (const seed of SEEDS) {
    it(`seed ${seed}: one rat, where it is laid, two blows of the first sword`, () => {
      const { sim } = firstLevel(seed)
      // The road west's one (the three at the dead on the way down to the bear are `firstLevelBear.test.ts`'s).
      const gnawers = new Set((sim.bear?.rats ?? []).map(r => r.id))
      const rats = sim.units.filter(u => u.alive && u.kind === 'strayRat' && !gnawers.has(u.id))
      expect(rats.length).toBe(1)
      const rat = rats[0]!
      expect(Math.hypot(rat.x - ALT_RAT.i * CELL, rat.z - ALT_RAT.j * CELL)).toBeLessThan(2)
      expect(rat.s.maxHp).toBeGreaterThan(FIRST_BLOW)
      expect(rat.s.maxHp).toBeLessThanOrEqual(2 * FIRST_BLOW)
    })
  }
})

describe('the camp by the landing', () => {
  for (const seed of SEEDS) {
    it(`seed ${seed}: a tent south of the start, a fire south-east of it, both on blocked cells`, () => {
      const { plan } = firstLevel(seed)
      const tent = plan.dressing.find(p => p.kind === 'campTent')
      const fire = plan.dressing.find(p => p.kind === 'fire' && Math.hypot(p.x - plan.start.x, p.z - plan.start.z) < 8)
      expect(tent).toBeTruthy()
      expect(fire).toBeTruthy()
      // South is +z; the tent about under the start, the fire to its east.
      expect(tent!.z - plan.start.z).toBeGreaterThan(2.5)
      expect(Math.abs(tent!.x - plan.start.x)).toBeLessThan(2.5)
      expect(fire!.z - plan.start.z).toBeGreaterThan(1.5)
      expect(fire!.x - plan.start.x).toBeGreaterThan(2.5)
      for (const p of [tent!, fire!]) for (const k of p.cells) expect(plan.kind[k]).toBe(K_BLOCK)
    })
  }
})

describe('the stray dog leads the way', () => {
  const DT = 1 / 30
  const stepAll = (sim: Sim, plan: ReturnType<typeof generateZone>, s: number, each?: () => void): void => {
    for (let i = 0; i < Math.round(s / DT); i++) {
      stepSim(sim, plan, DT)
      stepFallen(sim, DT, { ready: true, quiet: true })
      stepDog(sim, DT)
      sim.events.length = 0
      each?.()
    }
  }
  /** How far it is to walk from one point to another (m). */
  const walkTo = (sim: Sim, ax: number, az: number, bx: number, bz: number): number => {
    const way: number[] = []
    if (findPath(sim.grid, ax, az, bx, bz, way) <= 0) return Infinity
    let d = 0
    let px = ax
    let pz = az
    for (let k = 0; k + 1 < way.length; k += 2) { d += Math.hypot(way[k]! - px, way[k + 1]! - pz); px = way[k]!; pz = way[k + 1]! }
    return d
  }
  const put = (sim: Sim, x: number, z: number): void => { const h = sim.hero.unit; h.x = h.px = x; h.z = h.pz = z; h.hasGoal = false }
  /** The dog within the picture round the hero (the guide's reach, and the slack it re-picks at). */
  const inPicture = (sim: Sim): boolean => {
    const u = dogUnit(sim)!
    const h = sim.hero.unit
    const dx = u.x - h.x
    const dz = u.z - h.z
    return Math.abs(dx) <= DOG_LEAD_SIDE_M + 0.7 && dz >= -DOG_LEAD_UP_M - 0.7 && dz <= DOG_LEAD_DOWN_M + 0.7
  }

  it('from the first room beaten: on ahead to the cart, waiting in the picture, then to the palisade once the cart is aside', () => {
    const { sim, plan } = firstLevel(1753042044)
    sim.hero.unit.s.maxHp = sim.hero.unit.hp = 1e7
    expect(armDog(sim)).toBe(true)
    const dog = sim.dog!
    // Up to the dying guard: the dog comes and is met.
    const dying = sim.get(sim.fallen!.dying)!
    const spot = [[0, 1.4], [1.4, 0.6], [-1.4, 0.6], [1.4, 0], [-1.4, 0]].map(([dx, dz]) => ({ x: dying.x + dx!, z: dying.z + dz! })).find(p => !isSolidAt(sim.grid, p.x, p.z))!
    put(sim, spot.x, spot.z)
    stepAll(sim, plan, 12)
    expect(dog.phase).toBe('heel')
    expect(dog.lead, 'leading from the moment they met').toBeTruthy()
    // Every foe of the level down but the cart still shut: nothing to fight, the way to lead.
    for (const u of sim.units) if (u.alive && u.team === 1 && !u.npc) { u.hp = 0; u.alive = false }
    for (const g of sim.groups) g.cleared = true
    stepAll(sim, plan, 0.2)
    expect(dog.lead, 'the first room beaten').toBeTruthy()
    const cart = sim.cart!
    expect(cart.open).toBe(false)
    // At the foot of the long road, south of the cart: it runs on ahead toward the cart and waits, in the picture.
    put(sim, cart.x, cart.z + 16)
    stepAll(sim, plan, 3)
    let u = dogUnit(sim)!
    const h = sim.hero.unit
    expect(u.z, 'ahead of him, toward the cart').toBeLessThan(h.z - 2)
    expect(inPicture(sim)).toBe(true)
    const waitAt = { x: u.x, z: u.z }
    stepAll(sim, plan, 1)
    expect(Math.hypot(u.x - waitAt.x, u.z - waitAt.z), 'it waits for him').toBeLessThan(0.3)
    // He comes up to it: it runs on, and stays in the picture all the while.
    let out = 0
    for (let k = 0; k < 6; k++) {
      put(sim, u.x, u.z + 0.5)
      stepAll(sim, plan, 1.5, () => { if (!inPicture(sim)) out++ })
      u = dogUnit(sim)!
    }
    expect(out, 'never out of the picture for long').toBeLessThan(Math.round(0.5 / DT))
    // Up at the cart: it waits on his side of it.
    put(sim, cart.x, cart.z + 4.5)
    stepAll(sim, plan, 3)
    u = dogUnit(sim)!
    expect(Math.hypot(u.x - cart.x, u.z - (cart.z + DOG_CART_WAIT_M)), 'at the cart').toBeLessThan(1.5)
    // The cart aside: on toward the palisade (it stands open, its packs being down).
    cart.open = true
    openDoor(sim, cart.door)
    const gate = sim.gate!
    const before = walkTo(sim, u.x, u.z, gate.x, gate.z)
    stepAll(sim, plan, 3)
    u = dogUnit(sim)!
    expect(walkTo(sim, u.x, u.z, gate.x, gate.z), 'on toward the palisade (along the way, round by the den)').toBeLessThan(before - 2)
    expect(inPicture(sim)).toBe(true)
  })

  it('met, it sits a second in front of him, then runs on ahead toward the bridge and waits there in the picture', () => {
    const { sim, plan } = firstLevel(1753042044)
    sim.hero.unit.s.maxHp = sim.hero.unit.hp = 1e7
    expect(armDog(sim)).toBe(true)
    const dog = sim.dog!
    const dying = sim.get(sim.fallen!.dying)!
    const spot = [[0, 1.4], [1.4, 0.6], [-1.4, 0.6], [1.4, 0], [-1.4, 0]].map(([dx, dz]) => ({ x: dying.x + dx!, z: dying.z + dz! })).find(p => !isSolidAt(sim.grid, p.x, p.z))!
    put(sim, spot.x, spot.z)
    // Until the moment they meet.
    let t = 0
    while (!dog.said && t < 20) { stepAll(sim, plan, DT); t += DT }
    expect(dog.said).toBe(true)
    expect(dog.lead).toBeTruthy()
    const u = dogUnit(sim)!
    const at = { x: u.x, z: u.z }
    // It sits there, a second.
    stepAll(sim, plan, 0.6)
    expect(u.sit ?? 0, 'on its haunches').toBeGreaterThan(0.9)
    expect(Math.hypot(u.x - at.x, u.z - at.z), 'where it met him').toBeLessThan(0.2)
    // Then it leads: on toward the bridge, nearer it than the hero is, and in the picture.
    stepAll(sim, plan, 2.4)
    const b = sim.gorge!.plan.bridge
    const h = sim.hero.unit
    expect(u.sit ?? 0, 'up again').toBeLessThan(0.1)
    expect(walkTo(sim, u.x, u.z, b.x, b.z), 'ahead of him, toward the bridge').toBeLessThan(walkTo(sim, h.x, h.z, b.x, b.z) - 2)
    expect(inPicture(sim)).toBe(true)
    expect(dog.bridged).toBeFalsy()
    // The hero at the bridge: it leads on to the cart.
    put(sim, b.x, b.z + 3)
    stepAll(sim, plan, 0.5)
    expect(dog.bridged).toBe(true)
  })

  // Owner, 2026-12-16: "it should lead the way with at least 5 meters ahead to the next objective … right now it sits around the
  // player a lot" (it was 2-2.5 m from a hero walking the road the whole way).
  for (const quick of [1, 1.6]) {
    it(`walking the road from the guard to the palisade${quick > 1 ? ' (a quick hero)' : ''}, it keeps at least 5 m ahead of him`, () => {
      const { sim, plan } = firstLevel(1753042044)
      const h = sim.hero.unit
      h.s.maxHp = h.hp = 1e7
      h.s.moveSpeed *= quick
      armDog(sim)
      const dying = sim.get(sim.fallen!.dying)!
      const spot = [[0, 1.4], [1.4, 0.6], [-1.4, 0.6], [1.4, 0], [-1.4, 0]].map(([dx, dz]) => ({ x: dying.x + dx!, z: dying.z + dz! })).find(p => !isSolidAt(sim.grid, p.x, p.z))!
      put(sim, spot.x, spot.z)
      stepAll(sim, plan, 12)
      expect(sim.dog!.lead).toBeTruthy()
      // Nothing to fight: the road is his and the dog's.
      for (const u of sim.units) if (u.alive && u.team === 1 && !u.npc) { u.hp = 0; u.alive = false }
      for (const g of sim.groups) g.cleared = true
      const way: number[] = []
      let leading = 0
      let short = 0
      let behind = 0
      let turned = 0
      // How long it has been leading without a break, toward the same goal (a scene or a word on the way puts it at heel, and at a
      // goal it waits for him: it has CATCH_UP s to get ahead again).
      let on = 0
      let was = ''
      const CATCH_UP = 1.5
      for (let i = 0; i < Math.round(60 / DT); i++) {
        const goal = dogGoal(sim)
        if (!goal) break
        // Foes that come later (the trapdoor's raiders) are down at once too.
        for (const u of sim.units) if (u.alive && u.team === 1 && !u.npc) { u.hp = 0; u.alive = false }
        const cart = sim.cart!
        // He pushes the cart aside when he is at it.
        if (!cart.open && Math.hypot(cart.x - h.x, cart.z + DOG_CART_WAIT_M - h.z) < 2.5) { cart.open = true; openDoor(sim, cart.door) }
        // He walks the way to the dog's goal at his own pace.
        const hx = h.x
        const hz = h.z
        if (findPath(sim.grid, h.x, h.z, goal.x, goal.z, way) > 0) {
          let left = moveSpeedOf(h) * DT
          for (let k = 0; left > 0 && k + 1 < way.length;) {
            const dx = way[k]! - h.x
            const dz = way[k + 1]! - h.z
            const d = Math.hypot(dx, dz)
            if (d <= left) { h.x = way[k]!; h.z = way[k + 1]!; left -= d; k += 2 } else { h.x += (dx / d) * left; h.z += (dz / d) * left; left = 0 }
          }
          h.px = h.x
          h.pz = h.z
        }
        stepAll(sim, plan, DT)
        // A scene (the cart rolling aside, the ledge's lesson) or a word on the way puts it at heel for its length.
        const now = `${goal.x.toFixed(1)},${goal.z.toFixed(1)}`
        on = sim.dog!.lead?.x !== undefined && !sim.cutAway && !fallenSpeaking(sim) && !heroInTrouble(sim) && now === was ? on + DT : 0
        was = now
        // Counted while he walks and it leads (past its catch-up), where it has room to: more than 9 m of way left to the goal.
        if (on < CATCH_UP || Math.hypot(h.x - hx, h.z - hz) < 0.01 || walkTo(sim, h.x, h.z, goal.x, goal.z) <= 9) continue
        const u = dogUnit(sim)!
        leading++
        if (Math.hypot(u.x - h.x, u.z - h.z) < 5) short++
        // Owner, 2026-12-16: it does not keep turning round to him while it runs ahead; it looks back only for a hero over 6 m off
        // (counted with him well inside that: just after it looked back, he may step in before it is off again).
        const toH = Math.hypot(h.x - u.x, h.z - u.z)
        if (toH < DOG_WAIT_M - 0.5 && (Math.sin(u.facing) * (h.x - u.x) + Math.cos(u.facing) * (h.z - u.z)) / toH > 0.5) turned++
        if (walkTo(sim, u.x, u.z, goal.x, goal.z) > walkTo(sim, h.x, h.z, goal.x, goal.z) - 3) behind++
      }
      expect(sim.dog!.bridged, 'past the bridge').toBe(true)
      expect(sim.cart!.open, 'past the cart').toBe(true)
      expect(leading, 'a long walk').toBeGreaterThan(Math.round(7 / DT))
      expect(short / leading, 'nearer him than 5 m').toBeLessThan(0.05)
      expect(behind / leading, 'not ahead of him on the way').toBeLessThan(0.05)
      // (0.04 since 2026-12-17: the spot only ever moves on, and catching up round a corner he cut faces it his way a little more.)
      expect(turned / leading, 'turned round to him, him near').toBeLessThan(0.04)
    })
  }

  it('waits at its spot when he walks back, and leads on once he comes on again (owner, 2026-12-17)', () => {
    const { sim, plan } = firstLevel(1753042044)
    const h = sim.hero.unit
    h.s.maxHp = h.hp = 1e7
    armDog(sim)
    const dying = sim.get(sim.fallen!.dying)!
    const spot = [[0, 1.4], [1.4, 0.6], [-1.4, 0.6], [1.4, 0], [-1.4, 0]].map(([dx, dz]) => ({ x: dying.x + dx!, z: dying.z + dz! })).find(p => !isSolidAt(sim.grid, p.x, p.z))!
    put(sim, spot.x, spot.z)
    stepAll(sim, plan, 12)
    for (const u of sim.units) if (u.alive && u.team === 1 && !u.npc) { u.hp = 0; u.alive = false }
    for (const g of sim.groups) g.cleared = true
    stepAll(sim, plan, 4)
    const u = dogUnit(sim)!
    const at = { x: u.x, z: u.z }
    // He walks back east along the bank, 9 m: it stays where it was.
    const back = [[9, 0], [8, 0], [7, 0], [9, 1.5], [9, -1.5]].map(([dx, dz]) => ({ x: h.x + dx!, z: h.z + dz! })).find(p => !isSolidAt(sim.grid, p.x, p.z))!
    put(sim, back.x, back.z)
    stepAll(sim, plan, 4)
    expect(Math.hypot(u.x - at.x, u.z - at.z), 'it waits at its spot').toBeLessThan(1)
    // He comes back past it toward the goal: it leads on.
    const goal = dogGoal(sim)!
    put(sim, at.x + (goal.x - at.x) * 0.15, at.z + (goal.z - at.z) * 0.15)
    stepAll(sim, plan, 4)
    expect(Math.hypot(u.x - at.x, u.z - at.z), 'on ahead again').toBeGreaterThan(2)
  })

  it('with a foe awake beside him it keeps to his heel', () => {
    const { sim, plan } = firstLevel(1753042044)
    sim.hero.unit.s.maxHp = sim.hero.unit.hp = 1e7
    armDog(sim)
    const dying = sim.get(sim.fallen!.dying)!
    const spot = [[0, 1.4], [1.4, 0.6], [-1.4, 0.6], [1.4, 0], [-1.4, 0]].map(([dx, dz]) => ({ x: dying.x + dx!, z: dying.z + dz! })).find(p => !isSolidAt(sim.grid, p.x, p.z))!
    put(sim, spot.x, spot.z)
    stepAll(sim, plan, 12)
    sim.dog!.lead = {}
    const cart = sim.cart!
    // Everyone down but one goblin, awake, standing by him.
    const keep = sim.units.find(u => u.alive && u.kind === 'goblin')!
    for (const u of sim.units) if (u.alive && u.team === 1 && !u.npc && u !== keep) { u.hp = 0; u.alive = false }
    put(sim, cart.x, cart.z + 16)
    keep.x = keep.px = cart.x + 2.5
    keep.z = keep.pz = cart.z + 16
    keep.awake = true
    keep.s.speed = 0
    stepAll(sim, plan, 2.5)
    const u = dogUnit(sim)!
    expect(Math.hypot(u.x - sim.hero.unit.x, u.z - sim.hero.unit.z), 'at heel').toBeLessThan(3)
  })
})

describe('the river: its banks, the boat and its wreck', () => {
  const DT = 1 / 30
  const steps = (sim: Sim, plan: ReturnType<typeof generateZone>, s: number): void => {
    for (let i = 0; i < Math.round(s / DT); i++) { stepSim(sim, plan, DT); sim.events.length = 0 }
  }
  const put = (sim: Sim, x: number, z: number): void => { const h = sim.hero.unit; h.x = h.px = x; h.z = h.pz = z; h.hasGoal = false }

  it('the banks wander: bays and spits along the open bank, the bridge and the way under the ledge as they were', () => {
    const { plan } = firstLevel(1753042044)
    const R = ALT_RIVER
    const water = (i: number, j: number): boolean => plan.kind[j * plan.w + i] === K_WATER || plan.kind[j * plan.w + i] === K_BRIDGE
    let bays = 0
    let spits = 0
    for (let i = R.bank.i0; i <= R.bank.i1; i++) {
      if (water(i, R.j + R.half + 1)) bays++
      if (!water(i, R.j + R.half)) spits++
      // Never narrower than two rows of water.
      let n = 0
      for (let j = R.j - R.half - 2; j <= R.j + R.half + 1; j++) if (water(i, j)) n++
      expect(n, `column ${i}`).toBeGreaterThanOrEqual(2)
    }
    expect(bays).toBeGreaterThanOrEqual(3)
    expect(spits).toBeGreaterThanOrEqual(3)
    // The bridge: its own two columns, the river's three rows, all bridge.
    for (let j = R.j - R.half; j <= R.j + R.half; j++) for (const i of [R.bridge, R.bridge + 1]) expect(plan.kind[j * plan.w + i]).toBe(K_BRIDGE)
  })

  it('the boat sets off once he is past the first chest, keeps in sight of him and breaks on the bridge; its supplies are his only then', () => {
    const { sim, plan } = firstLevel(1753042044)
    sim.hero.unit.s.maxHp = sim.hero.unit.hp = 1e7
    // Nothing to fight on the way.
    for (const u of sim.units) if (u.alive && u.team === 1 && !u.npc) { u.hp = 0; u.alive = false }
    const b = sim.boat!
    expect(b.phase).toBe('wait')
    steps(sim, plan, 2)
    expect(b.phase, 'not while he is still by the dummy').toBe('wait')
    const wreck = sim.purses.find(p => p.wreck)!
    expect(wreck.gold).toBe(ALT_BOAT.gold)
    const gold0 = sim.hero.gold
    // He walks west along the bank: it sets off upstream of him and drifts down beside him.
    put(sim, ALT_BOAT.wakeX - 1, plan.start.z)
    steps(sim, plan, 0.2)
    expect(b.phase).toBe('drift')
    expect(b.x - sim.hero.unit.x, 'upstream of him, just out of the picture').toBeGreaterThan(5)
    // On the bank by the bridge before it has broken: nothing to pick up.
    const back = { x: sim.hero.unit.x, z: sim.hero.unit.z }
    put(sim, wreck.x, wreck.z)
    steps(sim, plan, 0.3)
    expect(wreck.taken).toBe(false)
    put(sim, back.x, back.z)
    let far = 0
    for (let x = sim.hero.unit.x; x > 22; x -= 0.15) {
      put(sim, x, plan.start.z)
      steps(sim, plan, 0.1)
      if (b.phase === 'drift' && Math.abs(b.x - sim.hero.unit.x) > 12) far++
    }
    expect(far, 'it keeps near him on the way').toBeLessThan(40)
    steps(sim, plan, 15)
    expect(b.phase, 'broken on the bridge').toBe('wreck')
    expect(b.x).toBeCloseTo(b.x1, 5)
    // Now the supplies are his: the coins and a potion.
    const pots = sim.hero.potions
    put(sim, wreck.x, wreck.z)
    steps(sim, plan, 0.3)
    expect(wreck.taken).toBe(true)
    expect(sim.hero.gold - gold0).toBe(ALT_BOAT.gold)
    expect(sim.hero.potions).toBe(Math.min(pots + ALT_BOAT.potions, Math.max(pots, sim.hero.potionsMax)))
  })
})

describe('the boat\'s supplies (#299)', () => {
  it('lie on the south bank right by the bridge, under where it broke, on free ground, clear of every flower and prop', () => {
    for (const seed of [...SEEDS, ...Array.from({ length: 16 }, (_, k) => 100 + k * 37)]) {
      const plan = generateZone(ZONES.plains, seed, { tutorial: true, alt: true, openingPack: OPENING.pack })
      const p = plan.purses!.find(q => q.wreck)!, b = plan.boat!
      const rail = (ALT_RIVER.bridge + 2) * CELL, bank = (ALT_RIVER.j + ALT_RIVER.half + 1) * CELL
      expect(p.x - rail, `seed ${seed}: beside the railing`).toBeGreaterThan(0.8)
      expect(p.x - rail, `seed ${seed}: beside the railing`).toBeLessThan(3)
      expect(p.z - bank, `seed ${seed}: on the bank, out of the water`).toBeGreaterThan(0.75)
      expect(Math.hypot(p.x - (b.x1 - ALT_BOAT.half), p.z - b.z), `seed ${seed}: near where it broke`).toBeLessThan(4.6)
      expect(plan.solid[Math.floor(p.z / CELL) * plan.w + Math.floor(p.x / CELL)], `seed ${seed}`).toBeFalsy()
      const near = [...plan.herbs, ...plan.ores, ...(plan.dressing ?? [])].filter(q => Math.hypot(q.x - p.x, q.z - p.z) < 1.2)
      expect(near, `seed ${seed}`).toEqual([])
    }
  })
})

describe('the skill book on the archers\' ledge', () => {
  for (const seed of SEEDS) {
    it(`seed ${seed}: it lies east of the archers, up on the ledge, on ground the hero can walk to`, () => {
      const { sim } = firstLevel(seed)
      const b = sim.books[0]!
      expect(b).toBeTruthy()
      expect(b.skill).toBe('sharpNote')
      expect(b.x).toBeCloseTo(ALT_BOOK.i * CELL, 5)
      expect(b.x, 'east of the archers').toBeGreaterThan(ALT_LEDGE.archers[0] * CELL + 2)
      const ci = Math.floor(b.x / CELL)
      const cj = Math.floor(b.z / CELL)
      expect(ci >= ALT_LEDGE.top.i0 && ci <= ALT_LEDGE.top.i1 && cj >= ALT_LEDGE.top.j0 && cj <= ALT_LEDGE.top.j1, 'on the ledge').toBe(true)
      expect(isSolidAt(sim.grid, b.x, b.z)).toBe(false)
      const way: number[] = []
      expect(findPath(sim.grid, sim.hero.unit.x, sim.hero.unit.z, b.x, b.z, way), 'a walk from the landing').toBeGreaterThan(0)
    })
  }

  it('walked over, it is his once (one event), and a saved game keeps it taken and its card asked', () => {
    const { sim, plan } = firstLevel(SEEDS[0]!)
    const base = captureBaseline(sim)
    const b = sim.books[0]!
    const h = sim.hero.unit
    h.x = h.px = b.x + 3
    h.z = h.pz = b.z
    stepSim(sim, plan, 1 / 30)
    expect(b.taken).toBe(false)
    h.x = h.px = b.x
    h.z = h.pz = b.z
    let n = 0
    for (let i = 0; i < 10; i++) {
      stepSim(sim, plan, 1 / 30)
      n += sim.events.filter(e => e.t === 'book').length
      sim.events.length = 0
    }
    expect(n).toBe(1)
    expect(b.taken).toBe(true)
    b.asked = true
    const snap = JSON.parse(JSON.stringify(snapshotSim(sim, base)))
    const again = firstLevel(SEEDS[0]!)
    expect(restoreSim(again.sim, captureBaseline(again.sim), snap)).toBe(true)
    expect(again.sim.books[0]).toEqual({ ...b })
    expect(again.sim.books[1]?.taken).toBe(false)
  })

  it('a save from before the second book keeps the first as it was and the second where the plan laid it', () => {
    const { sim } = firstLevel(SEEDS[0]!)
    const base = captureBaseline(sim)
    const snap = JSON.parse(JSON.stringify(snapshotSim(sim, base)))
    snap.book = { ...sim.books[0]!, taken: true, asked: true }
    delete snap.books
    const again = firstLevel(SEEDS[0]!)
    expect(restoreSim(again.sim, captureBaseline(again.sim), snap)).toBe(true)
    expect(again.sim.books[0]!.taken).toBe(true)
    expect(again.sim.books[1]!.taken).toBe(false)
    expect(again.sim.books[1]!.skill).toBe(ALT_CAMP_BOOK.skill)
  })
})

describe('the second skill book on the Chief\'s floor', () => {
  for (const seed of SEEDS) {
    it(`seed ${seed}: Mending Light, north-west of the broken-down caravan, on open ground the hero can walk to`, () => {
      const { sim, plan } = firstLevel(seed)
      const b = sim.books[1]!
      expect(b).toBeTruthy()
      expect(b.skill).toBe('mendingLight')
      const wagon = plan.dressing.filter(p => p.kind === 'wagon').sort((a, c) => Math.hypot(a.x - plan.camp!.x, a.z - plan.camp!.z) - Math.hypot(c.x - plan.camp!.x, c.z - plan.camp!.z))[0]!
      expect(b.x, 'west of the caravan').toBeLessThan(wagon.x - 0.5)
      expect(b.z, 'north of it').toBeLessThan(wagon.z - 0.5)
      expect(Math.hypot(b.x - wagon.x, b.z - wagon.z)).toBeLessThan(7)
      expect(isSolidAt(sim.grid, b.x, b.z)).toBe(false)
      const way: number[] = []
      // (Behind the palisade: from where the Chief stands.)
      const fin = plan.packs.find(p => p.finale)!
      expect(findPath(sim.grid, fin.x, fin.z, b.x, b.z, way), 'a walk from the Chief').toBeGreaterThan(0)
    })
  }
})
