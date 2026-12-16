import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { ITEMS } from '@/game/data/items'
import { ZONE_LOOT, betterFind, usualTier } from '@/game/data/loot'
import { ZONE_IDS } from '@/game/data/zones'
import { BOSS_SFX_TRIM } from '@/game/audio/bossSounds'
import { OPEN_TIME, orderOpen } from '@/game/sim/interact'
import { setupRun } from '@/game/sim/bot'
import { stepSim } from '@/game/sim/step'
import type { SimEvent } from '@/game/sim/types'

/**
 * The owner's notes of 2026-12-14 on what a chest gives and how it is told: the opening takes its time, what comes out of a chest
 * says which chest it came out of (the view pays it out one piece after the other, each on a badge of its own), a find above what
 * the place usually gives is known as one, damage numbers stay 80 % longer, and the Bore Mole is a quarter quieter.
 */

const read = (f: string): string => readFileSync(resolve(__dirname, '../..', f), 'utf8')

describe('a chest\'s opening', () => {
  it('takes long enough to be watched', () => {
    expect(OPEN_TIME).toBeGreaterThanOrEqual(0.9)
    expect(OPEN_TIME).toBeLessThanOrEqual(1.2)
  })

  it('what comes out of a chest carries the chest\'s id; what an enemy drops carries none', () => {
    const { sim, plan } = setupRun({ zone: 'plains', level: 3, cls: 'aegis', geared: true, seed: 11 })
    stepSim(sim, plan, 1 / 30)
    sim.events.length = 0
    const c = sim.chests.find(x => x.state === 'closed' && x.role !== 'finale')!
    expect(c).toBeDefined()
    // Nobody about: the chest is his to open.
    for (const u of sim.units) if (u.team !== sim.hero.unit.team) { u.alive = false; u.hp = 0 }
    const h = sim.hero.unit
    h.x = h.px = c.sx
    h.z = h.pz = c.sz
    const seen: SimEvent[] = []
    let asked = false
    for (let t = 0; t < 6 && c.state !== 'open'; t += 1 / 30) {
      if (!asked || (!h.action && sim.hero.order.kind === 'none')) asked = orderOpen(sim, c.id) || asked
      stepSim(sim, plan, 1 / 30)
      seen.push(...sim.events)
      sim.events.length = 0
    }
    expect(c.state).toBe('open')
    const out = seen.filter(e => e.t === 'loot' || e.t === 'pickup')
    expect(out.length).toBeGreaterThan(0)
    for (const e of out) expect((e as { chest?: number }).chest).toBe(c.id)
    // The view staggers them itself: the sim sets no slot.
    for (const e of out) expect((e as { slot?: number }).slot).toBeUndefined()
  })
})

describe('a find better than the place usually gives', () => {
  it('is an item above the commonest tier of the zone\'s own list; the usual tier itself is not', () => {
    for (const zone of ZONE_IDS) {
      const usual = usualTier(zone)
      const tiers = (ZONE_LOOT[zone]?.items ?? []).map(id => ITEMS.find(i => i.id === id)?.tier ?? 1)
      if (!tiers.length) continue
      // It is a tier the zone does give, and no other is given more often.
      expect(tiers).toContain(usual)
      const count = (t: number): number => tiers.filter(x => x === t).length
      for (const t of new Set(tiers)) expect(count(t)).toBeLessThanOrEqual(count(usual))
      const above = ITEMS.find(i => i.tier > usual)
      const same = ITEMS.find(i => i.tier === usual)
      if (above) expect(betterFind(zone, above.id), `${zone}: ${above.id}`).toBe(true)
      if (same) expect(betterFind(zone, same.id), `${zone}: ${same.id}`).toBe(false)
    }
    // Nothing, or a place that is no zone: never.
    expect(betterFind('plains', '')).toBe(false)
    expect(betterFind('nowhere', ITEMS[0]!.id)).toBe(false)
  })

  it('gets its own sound and light in the view, and gold from a chest its badge', () => {
    const src = read('src/game/modes/zoneMode.ts')
    expect(src).toContain('betterFind(sim.zone, e.item)')
    expect(src).toMatch(/t: 'reward'[^\n]*icon: 'coin'/)
    // Held and paid out one after the other, never all in the opening's frame.
    expect(src).toContain('holdPayout')
    expect(src).toMatch(/PAY_GAP_S = 0\.[3-9]/)
  })
})

describe('numbers over heads', () => {
  const src = read('src/components/hud/FloatLayer.vue')
  it('stay 80 % longer than they did (820 ms, a crit 1050 ms)', () => {
    expect(src).toContain('const FLOAT_MS = Math.round(820 * 1.8)')
    expect(src).toContain('const FLOAT_CRIT_MS = Math.round(1050 * 1.8)')
  })
  it('a chest\'s reward stays two and a half times as long, on a badge with its icon', () => {
    expect(src).toContain('const REWARD_MS = Math.round(820 * 2.5)')
    expect(src).toContain('data-reward')
    expect(src).toContain('reward__icon')
  })
})

describe('the Bore Mole\'s sounds', () => {
  it('are a quarter quieter, every one of its own, and the trim is applied where a boss sound is played', () => {
    for (const id of ['moleBore', 'moleBurrow', 'moleCage', 'moleDrills', 'moleRise', 'drillRun', 'drillJam', 'drillWind']) expect(BOSS_SFX_TRIM[id], id).toBe(0.75)
    for (const v of Object.values(BOSS_SFX_TRIM)) { expect(v).toBeGreaterThan(0); expect(v).toBeLessThanOrEqual(1) }
    expect(read('src/game/audio/synth.ts')).toContain('BOSS_SFX_TRIM[id] ?? 1')
  })
})

describe('what the browser showed on 2026-12-14', () => {
  it('the train\'s view is drawn back to twice the distance, looks ahead, and takes the haze back with it', () => {
    const src = read('src/game/modes/zoneMode.ts')
    expect(src).toContain('const UNDER_RIDE_ZOOM = 2')
    expect(src).toContain('const UNDER_RIDE_AHEAD = 4.6')
    // At twice the distance the whole picture lay in the haze: it moves back with the view, and home again after it.
    expect(src).toContain('this.rideFog(this.cam.zoom)')
    expect(src).toContain('this.cam.zoom = 1; this.rideFog(1)')
  })
  it('a warning that was called off no longer turns after the hero while it fades', () => {
    expect(read('src/game/gfx/telegraphs.ts')).toContain('if (e.follow && e.t < e.lock && e.follow.alive && e.cancelled < 0) {')
  })
  it('the dimmed objective badge is the usual paper chip, only quieter (owner, 2026-12-15: the dark slip with gold words was "not in the usual objective badge design")', () => {
    const src = read('src/components/hud/GoalTracker.vue')
    const dim = src.slice(src.indexOf('&.is-dim'), src.indexOf('// The tap area'))
    // Still read at a glance: never below 0.8.
    const o = /^ {4}opacity: ([0-9.]+)/m.exec(dim)
    expect(o).toBeTruthy()
    expect(Number(o![1])).toBeGreaterThanOrEqual(0.8)
    expect(dim).not.toMatch(/background|rgba\(20, 12, 8/)
    expect(dim).not.toContain('color: var(--bc-gold-hi)')
  })
})
