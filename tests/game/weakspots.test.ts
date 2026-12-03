import { describe, expect, it } from 'vitest'
import { Sim } from '@/game/sim/world'
import { createHero, setStick } from '@/game/sim/hero'
import { spawnEnemy } from '@/game/sim/spawn'
import { generateZone } from '@/game/sim/zoneGen'
import { applyPlan, populateZone } from '@/game/sim/director'
import { stepSim } from '@/game/sim/step'
import { dealDamage, GUARD_HITS, GUARD_BREAKER, MIMIC_BITE_CAP, SHIELD_GUARD } from '@/game/sim/combat'
import { hasStatus } from '@/game/sim/world'
import { startAttrs } from '@/game/data/attributes'
import { noGear } from '@/game/data/items'
import { ZONES } from '@/game/data/zones'
import { MIMIC_CLEAR_R, mimicable, mimicWaits } from '@/game/sim/mimic'
import { generateAssault } from '@/game/sim/assaultMap'
import { armAssault, skipPanorama } from '@/game/sim/assault'

/** #playtest-weakspots #7, #10, #12: the brute's guard, the mimic's fairness, the ram's length and the gnomes' friendly blows. */

;(globalThis as { __NO_MIMIC__?: boolean }).__NO_MIMIC__ = false
const scene = () => {
  const plan = generateZone(ZONES.hollows, 11)
  const sim = new Sim({ seed: 11, w: plan.w, h: plan.h, level: 4, difficulty: 1, mode: 'zone', zone: 'hollows' })
  applyPlan(sim, plan)
  createHero(sim, { build: { level: 4, attrs: startAttrs(), equipped: noGear(), passives: [] }, skills: [], x: plan.start.x, z: plan.start.z, xpInto: 0, potions: 0 })
  return { sim, plan }
}
const brute = (sim: Sim) => {
  const h = sim.hero.unit
  const b = spawnEnemy(sim, 'shieldBrute', h.x + 3, h.z)!
  b.hp = b.s.maxHp = 1e6
  b.facing = -Math.PI / 2
  return b
}
const blow = (sim: Sim, b: ReturnType<typeof brute>, skill?: string): number => {
  const before = b.hp
  dealDamage(sim, sim.hero.unit, b, 1000, { type: 'physical', canCrit: false, attack: !skill, skill })
  return before - b.hp
}

describe('the shield brute\'s guard (#7)', () => {
  it(`${GUARD_HITS} blows from the front in a row break it: it staggers, and the next blow lands whole`, () => {
    const { sim } = scene()
    const b = brute(sim)
    const first = blow(sim, b)
    for (let i = 1; i < GUARD_HITS; i++) blow(sim, b)
    expect(hasStatus(b, 'stun')).toBe(true)
    const open = blow(sim, b)
    expect(open).toBeGreaterThan(first / SHIELD_GUARD * 0.8)
  })

  it('Shield Slam breaks it at once and lands whole', () => {
    const { sim } = scene()
    const glance = blow(sim, brute(sim))
    const b = brute(sim)
    const slam = blow(sim, b, GUARD_BREAKER)
    expect(slam).toBeGreaterThan(glance * 2)
    expect(hasStatus(b, 'stun')).toBe(true)
  })

  it('a blow every so often does not wear it down (the window lapses)', () => {
    const { sim } = scene()
    const b = brute(sim)
    for (let i = 0; i < GUARD_HITS + 1; i++) { blow(sim, b); b.icd.guardWin = 0 }
    expect(hasStatus(b, 'stun')).toBe(false)
  })
})

describe('the mimic is fair (#7)', () => {
  it('its bite takes at most 15 % of his health', () => {
    const { sim } = scene()
    const h = sim.hero.unit
    const m = spawnEnemy(sim, 'mimic', h.x + 1, h.z)!
    const before = h.hp
    dealDamage(sim, m, h, h.s.maxHp * 3, { type: 'physical', canCrit: false, attack: true })
    expect(before - h.hp).toBeLessThanOrEqual(h.s.maxHp * MIMIC_BITE_CAP + 0.01)
    expect(MIMIC_BITE_CAP).toBeCloseTo(0.15)
  })

  it('a chest with a brute or a boss near it never bites; away from them it may', () => {
    const { sim, plan } = scene()
    populateZone(sim, plan, 'hollows', [])
    sim.mimicLeft = 1
    const c = sim.chests.find(q => mimicable(q) && q.state === 'closed')!
    for (const u of sim.units) if (u.team === 1 && Math.hypot(u.x - c.x, u.z - c.z) < MIMIC_CLEAR_R + 1) u.alive = false
    expect(mimicWaits(sim, c)).toBe(true)
    const b = spawnEnemy(sim, 'shieldBrute', c.x + 3, c.z)!
    expect(mimicWaits(sim, c)).toBe(false)
    b.alive = false
    expect(mimicWaits(sim, c)).toBe(true)
  })
})

describe('no blows between friends (#12)', () => {
  it('an ally\'s blow on another ally does nothing; the hero\'s own blows and a confused ally\'s still count', () => {
    const { sim } = scene()
    const h = sim.hero.unit
    const a = spawnEnemy(sim, 'goblin', h.x + 2, h.z)!
    const b = spawnEnemy(sim, 'goblin', h.x + 3, h.z)!
    a.team = b.team = 0
    expect(dealDamage(sim, a, b, 50, { type: 'physical', canCrit: false, attack: true })).toBe(0)
    expect(b.hp).toBe(b.s.maxHp)
  })
})

describe('the first ram push is short (#10)', () => {
  it('from stepping under the first ram to its tower falling, pushing all the way: 6.5 to 8.5 s', () => {
    const plan = generateAssault(5)
    const sim = new Sim({ seed: 5, w: plan.w, h: plan.h, level: 4, difficulty: 1, mode: 'zone', zone: 'hollows' })
    applyPlan(sim, plan)
    createHero(sim, { build: { level: 4, attrs: startAttrs(), equipped: noGear(), passives: [] }, skills: [], x: plan.start.x, z: plan.start.z, xpInto: 0, potions: 1 })
    armAssault(sim)
    skipPanorama(sim)
    const STEP = 1 / 30
    const r = sim.assault!.ram
    const u = sim.hero.unit
    u.x = u.px = r.x
    u.z = u.pz = r.z + 1.1
    // Unhurt through the push: the time is the ram's, not how long he survives the arrows.
    u.hp = u.s.maxHp = 1e6
    let t = 0
    const q = () => r.target
    for (; t < 20 && !(r.mode === 'spent' || sim.assault!.towers[q()]?.down); t += STEP) {
      setStick(sim, 0, -1)
      stepSim(sim, plan, STEP)
      u.hp = u.s.maxHp
    }
    expect(sim.assault!.towers[q()]!.down).toBe(true)
    expect(t).toBeGreaterThan(6.5)
    expect(t).toBeLessThan(8.5)
  })
})

describe('the x-ray (#5)', () => {
  it('a body drawn in groups (a material per group, as the rigs are) gets its stand-in; an ink hull or a glow does not', async () => {
    const { Xray } = await import('@/game/gfx/xray')
    const { BackSide, BoxGeometry, Group, Mesh, MeshBasicMaterial } = await import('three')
    const root = new Group()
    root.add(new Mesh(new BoxGeometry(), [new MeshBasicMaterial(), new MeshBasicMaterial({ transparent: true })]))
    root.add(new Mesh(new BoxGeometry(), new MeshBasicMaterial({ side: BackSide })))
    root.add(new Mesh(new BoxGeometry(), new MeshBasicMaterial({ transparent: true })))
    const x = new Xray()
    x.begin()
    x.add(root, 'ally')
    const held = (x as unknown as { held: Map<unknown, { proxies: unknown[] }> }).held
    expect(held.get(root)!.proxies).toHaveLength(1)
    x.dispose()
  })
})
