import { describe, expect, it } from 'vitest'
import { Sim, hasStatus } from '@/game/sim/world'
import { createHero } from '@/game/sim/hero'
import { applyPlan, populateZone } from '@/game/sim/director'
import { generateArena, generateZone, fillGrid } from '@/game/sim/zoneGen'
import { createGrid, findPath } from '@/game/sim/grid'
import { ZONES } from '@/game/data/zones'
import { noGear } from '@/game/data/items'
import { startAttrs } from '@/game/data/attributes'
import { spawnEnemy } from '@/game/sim/spawn'
import { kill } from '@/game/sim/combat'
import { stepSim } from '@/game/sim/step'
import { chestLock, openChest } from '@/game/sim/interact'
import { KEY_DROP_T } from '@/game/sim/camp'
import { KING_CAGE_FLAG, KING_CAGE_FLAGS, KING_CAGE_TEACHERS, isKingMaster, kingCagePending, kingCageTarget, stepKingCage } from '@/game/sim/kingCage'
import { rebellionDue } from '@/game/data/rebellion'
import { KING_DONE_FLAG } from '@/game/data/assault'
import { THRONE_LORE_REACH, stepThrone } from '@/game/sim/bosses/tusker'
import { laneLength } from '@/game/sim/bosses/kit'
import { wallParts } from '@/game/gfx/terrain'
import { CELL } from '@/game/sim/grid'
import { captureBaseline, snapshotSim, restoreSim } from '@/game/sim/snapshot'
import type { ZonePlan } from '@/game/sim/zoneGen'

/**
 * The Goblin King's hall (Goldfield Hollows' finale).
 * #269: two of Silverbridge's masters (the Frostwarden and the Aether-Tech) are held in an iron cage by his floor; the King carries
 * its golden key, which falls where he falls; freed, they stay in the hall and teach, and the Frostwarden's class is found at once.
 * #270: his throne stands behind the boar's home; Tusker's charge smashes it, and its lore is told once when the hero comes near.
 */

const SEEDS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]

const visit = (seed: number, kingCage = true, cage = false): { sim: Sim; plan: ZonePlan } => {
  const plan = generateZone(ZONES.hollows, seed, { kingCage, cage })
  const sim = new Sim({ seed, w: plan.w, h: plan.h, level: 5, difficulty: 1, mode: 'zone', zone: 'hollows' })
  applyPlan(sim, plan)
  createHero(sim, { build: { level: 5, attrs: startAttrs(), equipped: noGear(), passives: [] }, skills: [], x: plan.start.x, z: plan.start.z, xpInto: 0, potions: 3 })
  populateZone(sim, plan, 'hollows', [])
  return { sim, plan }
}

describe('the Goblin King’s prisoners (#269): where the cage stands', () => {
  it('by his floor, off the way in, reachable, clear of the other chests, in nearly every layout; two masters inside', () => {
    let laid = 0
    for (const seed of SEEDS) {
      const { sim, plan } = visit(seed)
      const c = plan.chests.find(q => q.role === 'kingCage')
      const boss = plan.packs.find(p => p.finale)!
      if (!c) continue
      laid++
      const tag = `#${seed}`
      const d = Math.hypot(c.x - boss.x, c.z - boss.z)
      expect(d, tag).toBeGreaterThanOrEqual(4.4)
      expect(d, tag).toBeLessThanOrEqual(8.6)
      // Never on the side the hero comes in from.
      const inX = plan.start.x - boss.x
      const inZ = plan.start.z - boss.z
      expect(((c.x - boss.x) * inX + (c.z - boss.z) * inZ) / (d * Math.hypot(inX, inZ)), tag).toBeLessThanOrEqual(0.36)
      for (const o of plan.chests) if (o !== c) expect(Math.hypot(o.x - c.x, o.z - c.z), tag).toBeGreaterThanOrEqual(3.4)
      const g = fillGrid(createGrid(plan.w, plan.h), plan, true)
      expect(findPath(g, plan.start.x, plan.start.z, c.sx, c.sz, []), `${tag} reach`).toBeGreaterThan(0)
      const held = sim.captives.filter(p => p.cage === 'king')
      expect(held.map(p => p.npc), tag).toEqual(KING_CAGE_TEACHERS.map(t => t.npc))
      expect(held.every(p => p.phase === 'caged' && p.stay && !p.lead), tag).toBe(true)
      // The key is nowhere yet: the King carries it.
      expect(sim.kingKey, tag).toMatchObject({ taken: false, drop: -1 })
      expect(kingCageTarget(sim), tag).toBeNull()
    }
    expect(laid).toBeGreaterThanOrEqual(SEEDS.length - 1)
  })

  it('is never laid once they are free (the visit is not asked for it), nor in another place', () => {
    const { sim, plan } = visit(3, false)
    expect(plan.chests.some(q => q.role === 'kingCage')).toBe(false)
    expect(sim.kingKey).toBeNull()
    expect(sim.captives.some(p => p.cage === 'king')).toBe(false)
    const woods = generateZone(ZONES.woods, 3, { cage: true })
    expect(woods.chests.some(q => q.role === 'kingCage')).toBe(false)
  })

  it('is laid only while the Goblin King lives (the flow asks for it with `rebellionDue`): a later visit never holds them', () => {
    expect(rebellionDue(() => false)).toBe(true)
    expect(rebellionDue(f => f === KING_DONE_FLAG)).toBe(false)
  })

  it('frees the Frostwarden’s class at once (no master’s test) and marks itself done', () => {
    expect(KING_CAGE_FLAGS).toContain('foundFrostwarden')
    expect(KING_CAGE_FLAGS).toContain(KING_CAGE_FLAG)
  })
})

describe('the Goblin King’s prisoners (#269): his golden key and the cage’s door', () => {
  const seed = SEEDS.find(s => visit(s).plan.chests.some(q => q.role === 'kingCage'))!

  it('stays shut without the key; the key falls where the King falls, and is picked up by walking over it', () => {
    const { sim } = visit(seed)
    const cage = sim.chests.find(q => q.role === 'kingCage')!
    expect(chestLock(sim, cage)).toBe('key')
    const h = sim.hero.unit
    const king = spawnEnemy(sim, 'goblinKing', cage.x + 3, cage.z - 3)!
    stepKingCage(sim, 1 / 30)
    expect(sim.kingKey!.drop).toBe(-1)
    kill(sim, king, h)
    sim.events.length = 0
    stepKingCage(sim, 1 / 30)
    expect(sim.kingKey!.drop).toBe(0)
    expect(sim.events.some(e => e.t === 'cageKeyDrop' && e.king)).toBe(true)
    expect(Math.hypot(sim.kingKey!.x - king.x, sim.kingKey!.z - king.z)).toBeLessThan(CELL * 3)
    for (let t = 0; t < KEY_DROP_T + 0.1; t += 1 / 30) stepKingCage(sim, 1 / 30)
    expect(kingCageTarget(sim)).toMatchObject({ x: sim.kingKey!.x, z: sim.kingKey!.z })
    h.x = h.px = sim.kingKey!.x
    h.z = h.pz = sim.kingKey!.z
    sim.events.length = 0
    stepKingCage(sim, 1 / 30)
    expect(sim.kingKey!.taken).toBe(true)
    expect(sim.events.some(e => e.t === 'cageKey' && e.king)).toBe(true)
    expect(chestLock(sim, cage)).toBe('')
    expect(kingCageTarget(sim)).toMatchObject({ x: cage.sx, z: cage.sz })
  })

  it('opened, frees only its own two (not the place’s other cage), who come out, stand in front of it and answer to their town ids', () => {
    const { sim, plan } = visit(seed, true, true)
    const cage = sim.chests.find(q => q.role === 'kingCage')!
    const other = sim.captives.filter(p => p.cage !== 'king')
    expect(other.length).toBeGreaterThan(0)
    sim.kingKey!.taken = true
    sim.ended = 'victory'
    // Caged, they are nobody to talk to yet.
    for (const t of KING_CAGE_TEACHERS) expect(isKingMaster(sim, t.npc)).toBe(false)
    openChest(sim, cage)
    expect(kingCagePending(sim)).toBe(false)
    expect(other.every(p => p.phase === 'caged')).toBe(true)
    // Out, each is one of the King's masters: talking to them opens their lessons only (no Silverbridge small talk), and only them.
    for (const t of KING_CAGE_TEACHERS) expect(isKingMaster(sim, t.npc)).toBe(true)
    for (const p of other) expect(isKingMaster(sim, p.npc ?? '')).toBe(false)
    for (let t = 0; t < 20; t += 1 / 30) { stepSim(sim, plan, 1 / 30); sim.events.length = 0 }
    for (const p of sim.captives.filter(q => q.cage === 'king')) {
      const u = sim.get(p.unit)!
      expect(p.phase).toBe('stay')
      expect(u.npc).toBe(p.npc)
      // In front of the cage (toward the camera), not inside it.
      expect(u.z).toBeGreaterThan(cage.z + 0.8)
      expect(Math.hypot(u.x - cage.x, u.z - cage.z)).toBeLessThan(5)
    }
  })

  it('a saved visit keeps the key where it lay', () => {
    const { sim } = visit(seed)
    const base = captureBaseline(sim)
    sim.kingKey = { x: 10, z: 12, taken: false, drop: KEY_DROP_T }
    const snap = JSON.parse(JSON.stringify(snapshotSim(sim, base)))
    const back = visit(seed).sim
    expect(restoreSim(back, captureBaseline(back), snap)).toBe(true)
    expect(back.kingKey).toEqual(sim.kingKey)
  })
})

/** The Tusker fight's arena with the boar at home: his first step raises the throne and the pillars. */
const hall = (): { sim: Sim; plan: ZonePlan; boar: ReturnType<typeof spawnEnemy> & object } => {
  const plan = generateArena(7)
  const sim = new Sim({ seed: 7, w: plan.w, h: plan.h, level: 5, difficulty: 1, mode: 'zone', zone: 'hollows' })
  applyPlan(sim, plan)
  createHero(sim, { build: { level: 5, attrs: startAttrs(), equipped: noGear(), passives: [] }, skills: [], x: plan.start.x, z: plan.start.z, xpInto: 0, potions: 0 })
  // The boar at home in the middle of the ring, the hero coming in 10 m off (the ring's start is its middle).
  const boar = spawnEnemy(sim, 'tusker', (plan.w * CELL) / 2, (plan.h * CELL) / 2)!
  const h = sim.hero.unit
  h.x = h.px = boar.x - 6
  h.z = h.pz = boar.z + 8
  stepSim(sim, plan, 1 / 30)
  sim.events.length = 0
  return { sim, plan, boar }
}

describe('the Goblin King’s throne (#270)', () => {
  it('stands behind the boar’s home as the hero comes in, 3.5-6 m from it, facing the camera, one cell wide', () => {
    const { sim, boar } = hall()
    const t = sim.throne!
    expect(t).toBeTruthy()
    expect(t.broken).toBe(false)
    expect(sim.walls.some(w => w.fx === 'throne')).toBe(true)
    const d = Math.hypot(t.x - boar.homeX, t.z - boar.homeZ)
    // (snapped to the middle of its cell)
    expect(d).toBeGreaterThanOrEqual(3.5 - CELL / 2)
    expect(d).toBeLessThanOrEqual(6 + CELL / 2)
    // Beyond the boar from where the hero stood.
    const h = sim.hero.unit
    expect((t.x - boar.homeX) * (boar.homeX - h.x) + (t.z - boar.homeZ) * (boar.homeZ - h.z)).toBeGreaterThan(0)
    // What stops a body is what is drawn: inside its cell.
    for (const g of wallParts().throne!) {
      g.computeBoundingBox()
      const b = g.boundingBox!
      expect(Math.max(-b.min.x, b.max.x, -b.min.z, b.max.z)).toBeLessThanOrEqual(CELL / 2)
    }
  })

  it('Tusker’s charge smashes it: splinters and gold, the King howls, the boar stands dazed in the wreck', () => {
    const { sim, plan, boar } = hall()
    const t = sim.throne!
    const h = sim.hero.unit
    h.s.maxHp = h.hp = 1e6
    // A clear lane of 9 m leading up to the throne: the boar at its far end, the hero 2 m short of the throne.
    let dir: [number, number] | null = null
    for (let k = 0; k < 16 && !dir; k++) {
      const a = (k / 16) * Math.PI * 2
      const dx = Math.sin(a)
      const dz = Math.cos(a)
      if (laneLength(sim, t.x + dx * 1.2, t.z + dz * 1.2, dx, dz, 12) >= 10) dir = [dx, dz]
    }
    expect(dir).toBeTruthy()
    const [dx, dz] = dir!
    h.x = h.px = t.x + dx * 2.2
    h.z = h.pz = t.z + dz * 2.2
    boar.x = boar.px = t.x + dx * 9
    boar.z = boar.pz = t.z + dz * 9
    boar.awake = true
    boar.targetId = h.id
    boar.boss!.next = 0
    boar.boss!.marks.push('gored', 'beamsHint')
    boar.aiT = 0
    for (let i = 0; i < boar.cds.length; i++) boar.cds[i] = 99
    const said: string[] = []
    let smashed = false
    for (let s = 0; s < 6 / (1 / 30) && !smashed; s++) {
      stepSim(sim, plan, 1 / 30)
      for (const e of sim.events) {
        if (e.t === 'bark') said.push(e.key)
        if (e.t === 'tusker' && e.id === 'throne') smashed = true
      }
      sim.events.length = 0
      // Out of the lane once the boar has wound up.
      if (boar.action?.id === 'charge' && Math.hypot(h.x - t.x, h.z - t.z) < 3) {
        h.x = h.px = h.x + dz * 3.5
        h.z = h.pz = h.z - dx * 3.5
      }
    }
    expect(smashed).toBe(true)
    expect(t.broken).toBe(true)
    expect(said).toContain('dlg.bark.goblinKing.throne.1')
    stepSim(sim, plan, 1 / 30)
    expect(sim.walls.some(w => w.fx === 'throne' && w.t < w.dur)).toBe(false)
    expect(boar.boss!.mode).toBe('dazed')
    expect(hasStatus(boar, 'stun')).toBe(true)
  })

  it('tells its lore once, when the hero first comes near it with no boss awake (the wreck its own line)', () => {
    const { sim } = hall()
    const t = sim.throne!
    const h = sim.hero.unit
    const lore = (): string[] => sim.events.flatMap(e => e.t === 'tusker' && (e.id === 'lore' || e.id === 'ruin') ? [e.id] : [])
    h.x = h.px = t.x + THRONE_LORE_REACH + 1
    h.z = h.pz = t.z
    stepThrone(sim)
    expect(lore()).toEqual([])
    h.x = h.px = t.x + THRONE_LORE_REACH - 1
    sim.units.filter(u => u.rank === 'boss').forEach(u => { u.awake = true })
    stepThrone(sim)
    expect(lore()).toEqual([])
    sim.units.filter(u => u.rank === 'boss').forEach(u => { u.awake = false })
    stepThrone(sim)
    stepThrone(sim)
    expect(lore()).toEqual(['lore'])
    sim.events.length = 0
    t.told = false
    t.broken = true
    stepThrone(sim)
    expect(lore()).toEqual(['ruin'])
  })
})
