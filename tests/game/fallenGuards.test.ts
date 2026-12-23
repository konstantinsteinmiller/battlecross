import { describe, expect, it } from 'vitest'
import { Sim } from '@/game/sim/world'
import { createHero } from '@/game/sim/hero'
import { generateZone, type ZonePlan } from '@/game/sim/zoneGen'
import { applyPlan, populateZone } from '@/game/sim/director'
import { referenceBuild } from '@/game/sim/bot'
import { OPENING, ZONES } from '@/game/data/zones'
import { CELL } from '@/game/sim/grid'
import { K_GROUND } from '@/game/sim/zoneFeatures'
import { captureBaseline, restoreSim, snapshotSim } from '@/game/sim/snapshot'
import { DYING_FALL_AFTER, DYING_HUSH_AFTER, DYING_LINE, DYING_TALK_R, GUARD_KINDS, PASS_AHEAD, PASS_HEARD, WAVE_FIRST, WAVE_S, fallenSpeaking, stepFallen } from '@/game/sim/fallen'
import { HELP_CALLS, stepHelp } from '@/game/sim/camp'
import { DRESS_FOOT, DRESS_ROLE } from '@/game/sim/dressing'
import { LOOKS } from '@/game/gfx/rigs/looks'
import { CARDS } from '@/game/audio/voiceCards'
import en from '@/i18n/locales/en'

/**
 * The robbed caravan on the first level's road (#255): a guard dead on his face by the start with a spear in his back, a guard
 * dying at the side of the road from the first chest's clearing up to the trapdoor's (owner's batch of 2026-12-05) who waves the
 * hero over and says his last words as the hero passes him on that road (or comes right up to him), a third dead just past the
 * cart; grain sacks and coal spilled along the road to the trapdoor, sacks on to the palisade.
 */

const DT = 1 / 30
const SEEDS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 17, 21, 42, 64, 99, 123, 500, 777, 1001, 31337]

const plan = (seed: number): ZonePlan => generateZone(ZONES.plains, seed, { tutorial: true, alt: true, openingPack: OPENING.pack })

const start = (seed: number): { sim: Sim; plan: ZonePlan } => {
  const p = plan(seed)
  const ref = referenceBuild({ cls: 'aegis', level: 12 })
  const sim = new Sim({ seed, w: p.w, h: p.h, level: 1, difficulty: 1, mode: 'zone', zone: 'plains' })
  applyPlan(sim, p)
  createHero(sim, { build: ref.build, skills: ref.skills, x: p.start.x, z: p.start.z, xpInto: 0, potions: 3 })
  populateZone(sim, p, 'plains', [])
  return { sim, plan: p }
}

const put = (sim: Sim, x: number, z: number): void => { const u = sim.hero.unit; u.x = u.px = x; u.z = u.pz = z }
const open = (p: ZonePlan, x: number, z: number): boolean => {
  const k = Math.floor(z / CELL) * p.w + Math.floor(x / CELL)
  return !p.solid[k] && p.kind[k] === K_GROUND
}
/** Run the dying guard for `secs`, the hero where he is; the lines said. */
const run = (sim: Sim, secs: number, o = { ready: true, quiet: true }): string[] => {
  const said: string[] = []
  for (let t = 0; t < secs; t += DT) { const s = stepFallen(sim, DT, o); if (s) said.push(s) }
  return said
}

describe('the robbed caravan on the first level (#255)', () => {
  it('lays a dead guard where the rune stone stood, a dying one by the road on from the first chest, and a dead one just past the cart', () => {
    for (const seed of SEEDS) {
      const p = plan(seed)
      const g = p.fallen?.guards ?? []
      const by = (pose: string) => g.find(q => q.pose === pose)
      // (No first chest since 2026-12-17: the dummy is the landing's mark on the road.)
      const chest = p.dummy!
      const dying = by('dying')
      expect(dying, `seed ${seed}: the dying guard`).toBeTruthy()
      // On the way up (−Z) from the chest's clearing to the trapdoor's, beside the road; the row the hero's words wait for is his.
      const hatch = p.packs.find(q => q.ambush)!.ambush!
      expect(dying!.z, `seed ${seed}: past the dummy`).toBeLessThanOrEqual(chest.z + CELL * 3)
      expect(dying!.z, `seed ${seed}: short of the trapdoor`).toBeGreaterThan(hatch.z)
      expect(p.fallen!.passZ, `seed ${seed}: his row`).toBeCloseTo(dying!.z, 5)
      const spear = by('spear')
      expect(spear, `seed ${seed}: the guard with the spear`).toBeTruthy()
      // Where the rune stone stood (the owner's pick), or a step beside it; by the start where the level has no such place.
      if (p.stoneSpot) expect(Math.hypot(spear!.x - p.stoneSpot.x, spear!.z - p.stoneSpot.z), `seed ${seed}: at the stone`).toBeLessThanOrEqual(2.1)
      else expect(Math.hypot(spear!.x - p.start.x, spear!.z - p.start.z), `seed ${seed}`).toBeLessThan(10)
      const slain = by('slain')
      expect(slain, `seed ${seed}: the guard past the cart`).toBeTruthy()
      expect(slain!.z, `seed ${seed}: on the far side of the cart`).toBeLessThan(p.cart!.z)
      expect(Math.hypot(slain!.x - p.cart!.x, slain!.z - p.cart!.z), `seed ${seed}`).toBeLessThan(4.5)
      for (const q of g) expect(open(p, q.x, q.z), `seed ${seed}: ${q.pose} on open ground`).toBe(true)
      // Nobody lies on another: three bodies, apart.
      for (const a of g) for (const b of g) if (a !== b) expect(Math.hypot(a.x - b.x, a.z - b.z)).toBeGreaterThan(2)
    }
  })

  it('spills sacks and coal along the road to the trapdoor, and sacks on to the palisade, none over the hatch', () => {
    for (const seed of SEEDS) {
      const p = plan(seed)
      const hatch = p.packs.find(q => q.ambush)!.ambush!
      const sacks = (p.dressing ?? []).filter(d => d.kind === 'grainSack')
      const coal = (p.dressing ?? []).filter(d => d.kind === 'coal')
      // The road runs north (−Z): before the hatch is below it, after it above.
      // (One at least: the goblin rush's grass round the landing and the dying guard by the road take some of their room.)
      expect(sacks.filter(s => s.z > hatch.z).length, `seed ${seed}: sacks before the trapdoor`).toBeGreaterThanOrEqual(1)
      // (One coal at least: since #Event-Analysis round 3 the road to the trapdoor is about 20 m, half what it was.)
      expect(coal.filter(s => s.z > hatch.z).length, `seed ${seed}: coal before the trapdoor`).toBeGreaterThanOrEqual(1)
      expect(coal.filter(s => s.z < hatch.z).length, `seed ${seed}: no coal after it`).toBe(0)
      expect(sacks.filter(s => s.z < hatch.z).length, `seed ${seed}: sacks after the trapdoor`).toBeGreaterThanOrEqual(3)
      for (const d of [...sacks, ...coal]) {
        expect(d.cells, `seed ${seed}: walked over`).toEqual([])
        expect(open(p, d.x, d.z), `seed ${seed}: ${d.kind} at ${d.x.toFixed(1)},${d.z.toFixed(1)} on open ground`).toBe(true)
        expect(Math.hypot(d.x - hatch.x, d.z - hatch.z), `seed ${seed}: clear of the hatch`).toBeGreaterThan(3.5)
      }
      // Nothing under the cart, nor in the niche it slides into.
      for (const d of [...sacks, ...coal]) expect(Math.hypot(d.x - p.cart!.x, d.z - p.cart!.z)).toBeGreaterThan(2.5)
    }
    expect(DRESS_FOOT.grainSack).toEqual([0, 0])
    expect(DRESS_ROLE.coal).toBe('walk')
  })

  it('is only on the stretched first level', () => {
    expect(generateZone(ZONES.plains, 5, { tutorial: true, openingPack: OPENING.pack }).fallen).toBeUndefined()
    expect(generateZone(ZONES.plains, 5).fallen).toBeUndefined()
    expect(generateZone(ZONES.hollows, 5).fallen).toBeUndefined()
  })

  it('the guards are bodies nothing fights: npc rank, rooted, posed as they lie, each with a look of his own', () => {
    const { sim } = start(7)
    // (The dead at the bear's corridor are bodies too, but not the caravan's.)
    const guards = sim.units.filter(u => u.wounded && !u.corpse)
    expect(guards.map(u => u.variant).sort()).toEqual(['dying', 'gutted', 'slain', 'spear'])
    for (const u of guards) {
      expect(u.rank).toBe('npc')
      expect(u.rooted).toBe(true)
      expect(LOOKS[u.kind], u.kind).toBeTruthy()
      expect(GUARD_KINDS).toContain(u.kind)
      expect(u.wounded!.pose).toBe(u.variant === 'dying' ? 'sit' : u.variant === 'gutted' ? 'back' : 'prone')
    }
    expect(sim.fallen?.dying).toBe(guards.find(u => u.variant === 'dying')!.id)
  })

  it('waves once the hero is on his feet, and again while he keeps away', () => {
    const { sim } = start(3)
    const g = sim.get(sim.fallen!.dying)!
    put(sim, g.x + 6, g.z + 4)
    // Not before the hero has him (the film's faint, the getting up).
    run(sim, 3, { ready: false, quiet: true })
    expect(sim.fallen!.waves).toBe(0)
    run(sim, WAVE_FIRST + 0.1)
    expect(sim.fallen!.waves).toBe(1)
    expect(g.wounded!.wave).toBeGreaterThanOrEqual(0)
    run(sim, WAVE_S + 0.1)
    expect(g.wounded!.wave).toBe(-1)
    run(sim, 8)
    expect(sim.fallen!.waves).toBe(2)
    // Out of sight: no wave.
    put(sim, g.x + 40, g.z)
    const n = sim.fallen!.waves
    run(sim, 20)
    expect(sim.fallen!.waves).toBe(n)
  })

  it('passing him on the road up: his last words, from wherever the hero walks by, once; not before he gets there, nor from far off', () => {
    const { sim } = start(11)
    const g = sim.get(sim.fallen!.dying)!
    const row = sim.fallen!.passZ!
    expect(row).toBeDefined()
    // Below his row (the road still ahead), off to the side: nothing.
    put(sim, g.x + 5, row + PASS_AHEAD + 2)
    expect(run(sim, 2)).toEqual([])
    // Level with him, but far away across the field: nothing.
    put(sim, g.x + PASS_HEARD + 3, row)
    expect(run(sim, 2)).toEqual([])
    // Level with him, on the road a few metres off: his words.
    put(sim, g.x + 5, row)
    expect(run(sim, 0.2)).toEqual([DYING_LINE])
    // He has said them: back up the road and past again, nothing more.
    put(sim, g.x + 5, row + PASS_AHEAD + 4)
    run(sim, DYING_FALL_AFTER + 1)
    put(sim, g.x + 5, row - 2)
    expect(run(sim, 3)).toEqual([])
  })

  it('right up to him: his last words, once, unasked; then he falls back and says no more', () => {
    const { sim } = start(11)
    const g = sim.get(sim.fallen!.dying)!
    // Below him on the road, not yet at his row nor at his side: nothing.
    put(sim, g.x, Math.max(g.z, sim.fallen!.passZ ?? g.z) + PASS_AHEAD + DYING_TALK_R + 0.5)
    expect(run(sim, 2)).toEqual([])
    put(sim, g.x + DYING_TALK_R - 0.3, g.z)
    // Not over another line (a bubble up, a window open): he waits.
    expect(run(sim, 1, { ready: true, quiet: false })).toEqual([])
    expect(run(sim, 0.1)).toEqual([DYING_LINE])
    expect(sim.fallen!.phase).toBe('talk')
    expect(g.wounded!.talk).toBeGreaterThanOrEqual(0)
    run(sim, DYING_FALL_AFTER + 0.1)
    expect(sim.fallen!.phase).toBe('down')
    expect(g.wounded!.pose).toBe('back')
    // Away and back again: silence, and no more waving.
    const waved = sim.fallen!.waves
    put(sim, g.x + 20, g.z)
    expect(run(sim, 3)).toEqual([])
    put(sim, g.x + 1, g.z)
    expect(run(sim, 10)).toEqual([])
    expect(sim.fallen!.waves).toBe(waved)
    expect(g.wounded!.wave).toBe(-1)
  })

  it('the cage does not cry over his last words, nor just after them', () => {
    const { sim } = start(5)
    expect(sim.camp, 'the level has its cage').toBeTruthy()
    const g = sim.get(sim.fallen!.dying)!
    // The hero has walked off (the cage's monologue is said) and stands right by the guard: the cries are due every few seconds.
    put(sim, g.x + 1.2, g.z)
    const keys: string[] = []
    let spoke = -1
    for (let t = 0; t < 40; t += DT) {
      stepHelp(sim, DT)
      const s = stepFallen(sim, DT, { ready: true, quiet: true })
      if (s) spoke = t
      if (spoke >= 0 && t >= spoke && fallenSpeaking(sim)) for (const e of sim.events) if (e.t === 'bark') keys.push(e.key)
      sim.events.length = 0
    }
    expect(spoke).toBeGreaterThanOrEqual(0)
    expect(keys.filter(k => HELP_CALLS.some(c => c.key === k))).toEqual([])
    // Afterwards the cage calls again.
    expect(fallenSpeaking(sim)).toBe(false)
    expect(DYING_HUSH_AFTER).toBeGreaterThan(0)
  })

  it('a saved visit keeps him where he was: fallen back stays fallen back', () => {
    const { sim } = start(21)
    const base = captureBaseline(sim)
    const g = sim.get(sim.fallen!.dying)!
    put(sim, g.x + 1, g.z)
    run(sim, DYING_FALL_AFTER + 1)
    const snap = snapshotSim(sim, base)
    const again = start(21)
    expect(restoreSim(again.sim, captureBaseline(again.sim), JSON.parse(JSON.stringify(snap)))).toBe(true)
    expect(again.sim.fallen!.phase).toBe('down')
    const h = again.sim.get(again.sim.fallen!.dying)!
    expect(h.wounded!.pose).toBe('back')
    put(again.sim, h.x + 1, h.z)
    expect(run(again.sim, 5)).toEqual([])
  })

  it('his line is written and voiced: the text in English, his card for the voice', () => {
    const [, , speaker, ev, n] = DYING_LINE.split('.')
    const bark = (en as unknown as { dlg: { bark: Record<string, Record<string, Record<string, string>>> } }).dlg.bark
    expect(bark[speaker!]![ev!]![n!]).toBe('Raiders… north…')
    expect(CARDS[speaker!]).toBeTruthy()
  })
})
