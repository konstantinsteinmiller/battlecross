import { describe, expect, it } from 'vitest'
import { Sim } from '@/game/sim/world'
import { applyPlan } from '@/game/sim/director'
import { createHero } from '@/game/sim/hero'
import { stepSim } from '@/game/sim/step'
import { referenceBuild } from '@/game/sim/bot'
import { generateChase, chaseStart, CHASE_W, CHASE_H } from '@/game/sim/chaseMap'
import { armChase, canSkipChase, chaseMark, chaseTap, chaseVeil, skipChase, wagonAt } from '@/game/sim/chase'
import { CELL } from '@/game/sim/grid'
import { kill } from '@/game/sim/combat'
import {
  BANDIT_ARROWS, CHASE_FLAG, CHASE_FOES, CHASE_REWARD, HOP_AT, HOP_LINE, HOP_S, LEADER_ARROWS, MULE_HITS, SHOUT_AT, SKIP_AFTER, THANKS_LINE, chaseDue
} from '@/game/data/woodsChase'
import { KING_DONE_FLAG } from '@/game/data/assault'
import type { SimEvent } from '@/game/sim/types'
import en from '@/i18n/locales/en'
import { getSong, songSeconds, stepSeconds } from '@/game/audio/songs'
import { PERCUSSION } from '@/game/audio/voices'

/**
 * #260: the wagon chase at the edge of the Whispering Woods. The trader shouts, the hero leaps aboard 1.75 s later, a tapped bandit is
 * shot until he falls (three arrows, the leader six), a bandit at the mule beats it down and the rest is fought on foot; every bandit
 * down pays 106 coins after "…later". No skip before half of them are down.
 */

const STEP = 1 / 30

const scene = (level = 8) => {
  const plan = generateChase(3)
  const sim = new Sim({ seed: 3, w: plan.w, h: plan.h, level: 7, difficulty: 1, mode: 'zone', zone: 'woods' })
  applyPlan(sim, plan)
  const ref = referenceBuild({ cls: 'aegis', level })
  createHero(sim, { build: ref.build, skills: ref.skills, x: plan.start.x, z: plan.start.z, xpInto: 0, potions: 2 })
  armChase(sim)
  const events: SimEvent[] = []
  const run = (s: number, each?: () => void): void => {
    for (let t = 0; t < s; t += STEP) {
      sim.events.length = 0
      stepSim(sim, plan, STEP)
      events.push(...sim.events)
      each?.()
      if (sim.chase?.phase === 'done') return
    }
  }
  return { sim, plan, events, run }
}

const foesOf = (sim: Sim) => sim.chase!.foes.map(f => sim.get(f.id)!)
/** A player who taps the nearest standing bandit whenever the bow is idle. */
const tapper = (sim: Sim) => () => {
  const c = sim.chase!
  if (c.phase !== 'shoot' || c.target) return
  const h = sim.hero.unit
  const next = c.foes.filter(f => f.downT < 0 && sim.get(f.id)?.alive).map(f => sim.get(f.id)!).sort((a, b) => Math.hypot(a.x - h.x, a.z - h.z) - Math.hypot(b.x - h.x, b.z - h.z))[0]
  if (next) chaseTap(sim, next.id)
}

describe('the forest road', () => {
  it('a long road north through the trees, the hero on its verge ahead of the wagon', () => {
    const p = generateChase(1)
    expect(p.w).toBe(CHASE_W)
    expect(p.h).toBe(CHASE_H)
    const s = chaseStart()
    expect(p.solid[Math.floor(s.z / CELL) * p.w + Math.floor(s.x / CELL)]).toBe(0)
    // The wagon's whole run is open ground.
    for (let d = 0; d < 110; d += 2) {
      const w = wagonAt(d)
      expect(p.solid[Math.floor(w.z / CELL) * p.w + Math.floor(w.x / CELL)], `at ${d} m`).toBe(0)
    }
  })

  it('due once, after the Goblin King', () => {
    expect(chaseDue(f => f === KING_DONE_FLAG)).toBe(true)
    expect(chaseDue(() => false)).toBe(false)
    expect(chaseDue(f => f === KING_DONE_FLAG || f === CHASE_FLAG)).toBe(false)
  })
})

describe('the opening', () => {
  it('the trader shouts as the wagon passes; the hero looks back, then leaps aboard 1.75 s later; nothing the player does counts', () => {
    const { sim, events, run } = scene()
    const h = sim.hero.unit
    const x0 = h.x
    sim.hero.stickX = 1
    run(SHOUT_AT - 0.1)
    expect(h.x).toBeCloseTo(x0, 3)
    expect(events.some(e => e.t === 'bark')).toBe(false)
    run(0.2)
    const shout = events.find(e => e.t === 'bark')
    expect(shout && shout.t === 'bark' && shout.key).toBe(HOP_LINE)
    // The wagon is beside him when it is said.
    const w = sim.get(sim.chase!.wagon)!
    expect(Math.abs(w.z - h.z)).toBeLessThan(3)
    // He looks back down the road, toward the bandits (south: +z), before he leaps.
    run(0.9)
    expect(Math.cos(h.facing)).toBeGreaterThan(0.3)
    expect(sim.chase!.phase).toBe('intro')
    expect(h.carried).toBeFalsy()
    run(HOP_AT - sim.chase!.clock + 0.05)
    expect(h.carried).toBe(true)
    expect(events.some(e => e.t === 'chase' && e.id === 'hop')).toBe(true)
    run(HOP_S + 0.1)
    expect(sim.chase!.phase).toBe('shoot')
    expect(sim.chase!.bow).toBe(true)
    // Aboard: on the wagon's bed, behind its middle, standing up in it.
    expect(Math.hypot(h.x - w.x, h.z - w.z)).toBeLessThan(1.3)
    expect(h.z).toBeGreaterThan(w.z)
    expect(h.stunt?.lift).toBeGreaterThan(0.4)
  })

  it('the bandits run after it and gain on it, but none reaches the mule in the opening', () => {
    const { sim, run } = scene()
    run(HOP_AT + HOP_S + 0.1)
    expect(sim.chase!.muleHits).toBe(0)
    const w = sim.get(sim.chase!.wagon)!
    for (const u of foesOf(sim)) {
      expect(u.scripted).toBe(true)
      expect(u.z).toBeGreaterThan(w.z + 6)
    }
  })
})

describe('the bow', () => {
  it('a tap is enough: arrow after arrow at that bandit; three bring a bandit down, six the leader', () => {
    const { sim, events, run } = scene()
    run(HOP_AT + HOP_S + 0.2)
    const c = sim.chase!
    const first = c.foes[0]!
    expect(chaseTap(sim, first.id)).toBe(true)
    run(3.2)
    expect(first.hits).toBe(BANDIT_ARROWS)
    expect(first.downT).toBeGreaterThanOrEqual(0)
    expect(c.kills).toBe(1)
    // Never an arrow more than it takes.
    expect(events.filter(e => e.t === 'chase' && e.id === 'loose').length).toBe(BANDIT_ARROWS)
    // The bow waits for the next tap.
    expect(c.target).toBe(0)
    run(1.2)
    expect(events.filter(e => e.t === 'chase' && e.id === 'loose').length).toBe(BANDIT_ARROWS)
    // He tumbles, then he is dead.
    expect(sim.get(first.id)!.alive).toBe(false)
    const lead = c.foes.find(f => f.leader)!
    chaseTap(sim, lead.id)
    run(6)
    expect(lead.hits).toBe(LEADER_ARROWS)
    expect(c.kills).toBe(2)
  })

  it('a tap on nothing, on the wagon or before the hero is aboard does not take', () => {
    const { sim, run } = scene()
    expect(chaseTap(sim, sim.chase!.foes[0]!.id)).toBe(false)
    run(HOP_AT + HOP_S + 0.2)
    expect(chaseTap(sim, sim.chase!.wagon)).toBe(false)
    expect(chaseTap(sim, 99999)).toBe(false)
  })

  it('an impatient player who taps every tenth of a second, whichever bandit is nearest, still shoots them all down', () => {
    const { sim, run } = scene()
    let since = 0
    run(60, () => {
      since += STEP
      const c = sim.chase!
      if (since < 0.1 || c.phase !== 'shoot') return
      since = 0
      const h = sim.hero.unit
      const near = c.foes.filter(f => f.downT < 0 && sim.get(f.id)?.alive).map(f => sim.get(f.id)!)
        .sort((a, b) => Math.hypot(a.x - h.x, a.z - h.z) - Math.hypot(b.x - h.x, b.z - h.z))
      // Now the nearest, now the next: a thumb that cannot make up its mind.
      const u = near[Math.floor(c.t * 3) % 2 && near.length > 1 ? 1 : 0]
      if (u) chaseTap(sim, u.id)
    })
    expect(sim.chase!.kills).toBe(CHASE_FOES.length)
    expect(sim.chase!.muleDown).toBe(false)
  })

  it('perfect play is rewarded by 3 s: the last bandit falls that long before an unhindered gang beats the mule down; a slow shooter fights on foot (owner, 2026-12-17)', () => {
    const lastDown = (late: number): { down: number; mule: number } => {
      const { sim, run } = scene()
      let down = -1
      let mule = -1
      let aboard = -1
      const tap = tapper(sim)
      run(40, () => {
        const c = sim.chase!
        if (aboard < 0 && c.phase === 'shoot') aboard = c.clock
        if (aboard >= 0 && c.clock - aboard >= late) tap()
        if (down < 0 && c.kills >= c.foes.length) down = c.clock
        if (mule < 0 && c.muleDown) mule = c.clock
      })
      return { down, mule }
    }
    const best = lastDown(0)
    const none = lastDown(Infinity)
    expect(best.mule, 'the perfect shooter saves the mule').toBe(-1)
    expect(none.down).toBe(-1)
    expect(none.mule - best.down).toBeGreaterThan(2.5)
    expect(none.mule - best.down).toBeLessThan(3.5)
    // A shooter who begins 8 s late cannot save it: the fight goes on on foot.
    const slow = lastDown(8)
    expect(slow.mule).toBeGreaterThan(0)
    expect(slow.mule < slow.down || slow.down < 0).toBe(true)
  })

  it('a quick player brings all four down from the wagon: the beat, "…later", the thanks, the 106 coins, then the woods', () => {
    const { sim, events, run } = scene()
    run(60, tapper(sim))
    const c = sim.chase!
    expect(c.kills).toBe(CHASE_FOES.length)
    expect(c.muleDown).toBe(false)
    expect(c.outcome).toBe('won')
    expect(c.phase).toBe('done')
    expect(chaseVeil(c)).toBe(1)
    const barks = events.filter(e => e.t === 'bark').map(e => e.t === 'bark' ? e.key : '')
    expect(barks).toEqual([HOP_LINE, THANKS_LINE])
    expect(events.filter(e => e.t === 'chase' && e.id === 'reward')).toHaveLength(1)
    expect(c.rewarded).toBe(true)
    expect(CHASE_REWARD).toBe(106)
    // The bandits carry nothing of their own: the trader's purse is the whole reward.
    expect(sim.hero.gold).toBe(0)
    // Face to face by the stopped wagon when the black lifts.
    const tr = sim.get(c.trader)!
    const h = sim.hero.unit
    expect(Math.hypot(tr.x - h.x, tr.z - h.z)).toBeLessThan(3)
    expect(h.carried).toBeFalsy()
    expect(tr.carried).toBeFalsy()
  })

  it('the trader is heard out: while his thanks is still being said, the picture does not fade to the woods (owner)', () => {
    const { sim, run } = scene()
    // His line stays up 12 s from the moment he begins (the view says so through `voice`); then it has been said (or clicked away).
    let saidAt = -1
    let fadeAt = -1
    run(60, () => {
      tapper(sim)()
      const c = sim.chase!
      if (c.said.thanks && saidAt < 0) saidAt = sim.time
      c.voice = c.said.thanks && sim.time - saidAt < 12
      if (fadeAt < 0 && c.phase === 'thanks' && chaseVeil(c) > 0.05) fadeAt = sim.time
    })
    const c = sim.chase!
    expect(saidAt).toBeGreaterThan(0)
    // No fade while he speaks; once he is done, the fade and the woods.
    expect(fadeAt - saidAt).toBeGreaterThanOrEqual(12)
    expect(c.phase).toBe('done')
    expect(c.outcome).toBe('won')
  })
})

describe('the mark on the ground and the crosshair', () => {
  it('is on the bandit tapped at once, moves with a new tap, and leaves when he falls', () => {
    const { sim, run } = scene()
    run(HOP_AT + HOP_S + 0.2)
    const [a, b] = foesOf(sim)
    expect(chaseMark(sim)).toBeUndefined()
    chaseTap(sim, b!.id)
    expect(chaseMark(sim)?.id).toBe(b!.id)
    chaseTap(sim, a!.id)
    expect(chaseMark(sim)?.id).toBe(a!.id)
    run(3.2)
    expect(sim.chase!.foes[0]!.downT).toBeGreaterThanOrEqual(0)
    expect(chaseMark(sim)).toBeUndefined()
  })
})

describe('the mule goes down', () => {
  it('nobody shoots: the bandits reach the mule and beat it down, the wagon stops, he jumps off, and they are foes like any other', () => {
    const { sim, events, run } = scene(14)
    // Up to the first second of the fight on foot (under the black after it, the mule is up again).
    for (let t = 0; t < 40 && !(sim.chase!.phase === 'ground' && sim.chase!.t > 1); t += 1 / 30) run(1 / 30)
    const c = sim.chase!
    expect(c.muleHits).toBe(MULE_HITS)
    expect(c.muleDown).toBe(true)
    expect(events.some(e => e.t === 'chase' && e.id === 'muleDown')).toBe(true)
    expect(['ground', 'won', 'later', 'thanks', 'done']).toContain(c.phase)
    expect(c.speed).toBe(0)
    expect(c.bow).toBe(false)
    expect(sim.hero.unit.carried).toBeFalsy()
    for (const f of c.foes) {
      const u = sim.get(f.id)
      if (u?.alive) { expect(u.scripted).toBe(false); expect(u.awake).toBe(true) }
    }
  })

  it('on foot he is hurt but never felled, and beating them all pays the same as from the wagon', () => {
    const { sim, run } = scene(14)
    run(120)
    const c = sim.chase!
    expect(sim.hero.unit.alive).toBe(true)
    expect(c.kills).toBe(CHASE_FOES.length)
    expect(c.outcome).toBe('won')
    expect(c.rewarded).toBe(true)
  })
})

describe('the skip', () => {
  it('not before half the bandits are down; then it pays nothing, he leaps off and the wagon runs on with them after it', () => {
    const { sim, events, run } = scene()
    run(HOP_AT + HOP_S + 0.2)
    const c = sim.chase!
    expect(canSkipChase(sim)).toBe(false)
    expect(skipChase(sim)).toBe(false)
    chaseTap(sim, c.foes[0]!.id)
    run(3)
    expect(c.kills).toBe(1)
    expect(canSkipChase(sim)).toBe(false)
    chaseTap(sim, c.foes[1]!.id)
    run(3)
    expect(c.kills).toBe(SKIP_AFTER)
    expect(canSkipChase(sim)).toBe(true)
    const h = sim.hero.unit
    expect(skipChase(sim)).toBe(true)
    expect(c.phase).toBe('leaving')
    run(1)
    expect(h.carried).toBeFalsy()
    expect(h.stunt).toBeUndefined()
    const wz = sim.get(c.wagon)!.z
    run(10)
    expect(c.phase).toBe('done')
    expect(c.outcome).toBe('skipped')
    expect(c.rewarded).toBe(false)
    expect(events.some(e => e.t === 'chase' && e.id === 'reward')).toBe(false)
    expect(sim.hero.gold).toBe(0)
    expect(sim.get(c.wagon)!.z).toBeLessThan(wz - 4)
    expect(h.z - sim.get(c.wagon)!.z).toBeGreaterThan(9)
  })
})

describe('the draw (#261)', () => {
  it('every arrow is drawn: the attack clip of the hero runs for each, lands no blow and lets go on the beat the arrow leaves; the trader sits until the wagon stands', () => {
    const { sim, run } = scene()
    const tap = tapper(sim)
    const tr = sim.get(sim.chase!.trader)!
    const looses: Array<{ id: string; done: boolean; off: number } | null> = []
    let stoodUp = false
    let sat = true
    run(45, () => {
      tap()
      const c = sim.chase
      if (!c) return
      if (c.phase === 'intro' || c.phase === 'shoot') sat = sat && !!tr.seated
      if (c.said.staged) stoodUp = !tr.seated
      for (const e of sim.events) {
        if (e.t !== 'chase' || e.id !== 'loose') continue
        const a = sim.hero.unit.action
        looses.push(a ? { id: a.id, done: a.done, off: Math.abs(a.t - a.hitAt) } : null)
      }
    })
    expect(looses.length).toBe(BANDIT_ARROWS * 3 + LEADER_ARROWS)
    for (const l of looses) {
      expect(l).not.toBeNull()
      expect(l!.id).toBe('attack')
      expect(l!.done).toBe(true)
      expect(l!.off).toBeLessThanOrEqual(2 * STEP + 1e-6)
    }
    expect(sat).toBe(true)
    expect(stoodUp).toBe(true)
  })

  it('a bandit who falls mid-draw: the bow comes down and no arrow leaves it', () => {
    const { sim, run } = scene()
    run(HOP_AT + HOP_S + 0.4)
    const c = sim.chase!
    expect(c.phase).toBe('shoot')
    const f = c.foes[0]!
    expect(chaseTap(sim, f.id)).toBe(true)
    run(0.3)
    const a = sim.hero.unit.action
    expect(a?.id).toBe('attack')
    expect(a!.t).toBeLessThan(a!.hitAt)
    kill(sim, sim.get(f.id)!, sim.hero.unit)
    const flying = c.arrows.length
    run(STEP)
    expect(sim.hero.unit.action).toBeNull()
    expect(c.arrows.length).toBe(flying)
  })
})

describe('the music', () => {
  it('"Bandit Run": E minor, a two-bar intro, a loop of 16 bars, every note in the key but the marked D#', () => {
    const s = getSong('chase')
    expect(s.kind).toBe('boss')
    expect(s.bars).toBe(18)
    expect(s.loopBar).toBe(2)
    expect(songSeconds(s)).toBeGreaterThan(25)
    expect(stepSeconds(s) * 16 * (s.bars - s.loopBar)).toBeCloseTo(25.26, 1)
    const scale = new Set(s.key.mode.map(d => (s.key.tonic + d) % 12))
    for (const step of s.steps) for (const e of step) {
      if (PERCUSSION.has(e.i)) continue
      if (!scale.has(((e.m % 12) + 12) % 12)) expect(e.x, `${e.i} ${e.m}`).toBe(1)
    }
  })
})

describe('the words', () => {
  it('the trader\'s two lines and the chase\'s HUD are in English', () => {
    const e = en as Record<string, any>
    expect(e.dlg.bark.woodsTrader.hopOn['1']).toMatch(/hop on/i)
    expect(e.dlg.bark.woodsTrader.thanks['1']).toBeTruthy()
    for (const k of ['title', 'later', 'mule', 'foes']) expect(e.chase[k], k).toBeTruthy()
    expect(e.chase.hint.ground).toBeTruthy()
  })
})
