import { describe, expect, it } from 'vitest'
import { appendFileSync } from 'node:fs'
import { ENEMIES } from '@/game/data/enemies'
import { startAttrs } from '@/game/data/attributes'
import { noGear } from '@/game/data/items'
import { Sim, hasStatus } from '@/game/sim/world'
import { createHero } from '@/game/sim/hero'
import { spawnEnemy } from '@/game/sim/spawn'
import { applyPlan } from '@/game/sim/director'
import { generateArena } from '@/game/sim/zoneGen'
import { generateUndercroft, UNDER_LAYOUT } from '@/game/sim/undercroftMap'
import { armUndercroft } from '@/game/sim/undercroft'
import { stepSim } from '@/game/sim/step'
import { isSolidAt } from '@/game/sim/grid'
import type { Telegraph, Unit } from '@/game/sim/types'
import type { ZonePlan } from '@/game/sim/zoneGen'

/**
 * What is shown on the floor is what lands (owner, 2026-12-14: "the bosses attack previewer is not matching the final attack
 * execution … there should be 0.25 seconds before the attack … where the attack previewer stops moving and the attack landing
 * there"). Every boss there is, stood up in the bare arena (the Bore Mole in its own hall), against a hero who never stands still: he runs rings round it, turns back
 * every few seconds and steps in and out. Every heavy blow of the boss that lands on him must land inside a warning that was
 * on the floor, where the warning stood for its last `STILL` seconds. A warning that follows him (a dive's shadow, a cone that
 * turns with him) is taken where it stopped.
 *
 * `BOSS_TELE_REPORT=<file>` appends every boss's count of warnings and hits to a file.
 */

const DT = 1 / 30
/** A warning stands still for at least this long before its blow (s). */
const STILL = 0.25
/** A blow lands this long after its warning ran out at the latest (s): the frame it lands in, a swing's last step. */
const GRACE = 0.4
/** What flies (a drill, a rock, a breath) may still be in the air this long after its warning. */
const FLIGHT = 2.6
/** What runs down a line (a charge, a wave across the whole hall) is on its way for the line's length at a slow run (6 m/s) at most. */
const flight = (t: Telegraph): number => (t.shape === 'line' ? Math.max(FLIGHT, t.r / 6) : FLIGHT)
/** The hero's body and a step of slack (m). */
const BODY = 1.1

interface Shown { tele: Telegraph; t0: number; x: number; z: number; a: number; lockAt: number }

const inside = (s: Shown, x: number, z: number): boolean => {
  const t = s.tele
  const dx = x - s.x
  const dz = z - s.z
  if (t.shape === 'circle') return Math.hypot(dx, dz) <= t.r + BODY
  // A wall that rises (the Bore Mole's cage): its band alone strikes, never what it shuts in.
  if (t.shape === 'frame') { const c = Math.max(Math.abs(dx), Math.abs(dz)); return c <= t.r + BODY && c >= t.r - t.w - BODY }
  const along = dx * Math.sin(s.a) + dz * Math.cos(s.a)
  const side = Math.abs(dx * Math.cos(s.a) - dz * Math.sin(s.a))
  if (t.shape === 'line') return along >= -BODY && along <= t.r + BODY && side <= t.w + BODY
  // A cone: within its reach, and within its half angle (or a body's width of its edge).
  const d = Math.hypot(dx, dz)
  if (d <= BODY) return true
  if (d > t.r + BODY) return false
  let off = Math.atan2(dx, dz) - s.a
  while (off > Math.PI) off -= Math.PI * 2
  while (off < -Math.PI) off += Math.PI * 2
  return Math.abs(off) <= t.w + Math.asin(Math.min(1, BODY / d))
}

interface Audit { boss: string; teles: number; hits: number; flown: number; swings: number; bare: string[]; follows: string[] }

/** Any boss, 7 m from the hero in the bare arena, awake. */
const inArena = (kind: string): { sim: Sim; plan: ZonePlan; boss: Unit } => {
  const plan = generateArena(7)
  const sim = new Sim({ seed: 7, w: plan.w, h: plan.h, level: 30, difficulty: 1, mode: 'zone', zone: 'fortress' })
  applyPlan(sim, plan)
  createHero(sim, { build: { level: 30, attrs: startAttrs(), equipped: noGear(), passives: [] }, skills: [], x: plan.start.x, z: plan.start.z, xpInto: 0, potions: 0 })
  const h = sim.hero.unit
  const boss = spawnEnemy(sim, kind, h.x, h.z - 7)!
  boss.awake = true
  boss.targetId = h.id
  boss.homeX = boss.x
  boss.homeZ = boss.z
  return { sim, plan, boss }
}

/** The Bore Mole in its own hall under the Hollows (it is no zone's boss). */
const inUndercroft = (): { sim: Sim; plan: ZonePlan; boss: Unit } => {
  const plan = generateUndercroft(3)
  const sim = new Sim({ seed: 3, w: plan.w, h: plan.h, level: 4, difficulty: 1, mode: 'zone', zone: 'hollows' })
  applyPlan(sim, plan)
  createHero(sim, { build: { level: 4, attrs: startAttrs(), equipped: noGear(), passives: [] }, skills: [], x: plan.start.x, z: plan.start.z, xpInto: 0, potions: 0 })
  armUndercroft(sim)
  const u = sim.under!
  u.phase = 'stash'
  u.peek.done = true
  const h = sim.hero.unit
  h.x = h.px = UNDER_LAYOUT.warden.x
  h.z = h.pz = UNDER_LAYOUT.warden.z + 6
  for (let i = 0; i < 90 && u.warden < 0; i++) { stepSim(sim, plan, DT); sim.events.length = 0 }
  return { sim, plan, boss: sim.get(u.warden)! }
}

const audit = ({ sim, plan, boss }: { sim: Sim; plan: ZonePlan; boss: Unit }, seconds = 75): Audit => {
  const h = sim.hero.unit
  // Neither falls: the fight is watched, not won. Its phases are walked through by hand.
  h.s.maxHp = h.hp = 1e9
  boss.s.maxHp *= 1e4
  boss.hp = boss.s.maxHp
  const cx = boss.x
  const cz = boss.z
  const shown: Shown[] = []
  const out: Audit = { boss: boss.kind, teles: 0, hits: 0, flown: 0, swings: 0, bare: [], follows: [] }
  let ang = 0
  let dir = 1
  for (let t = 0; t < seconds; t += DT) {
    // Round and round at a run (about 5 m/s), turning back every 2.7 s, stepping in and out between 3 and 7 m.
    if (Math.floor(t / 2.7) !== Math.floor((t - DT) / 2.7)) dir = -dir
    const R = 5 + 2 * Math.sin(t * 0.6)
    ang += dir * (5 / R) * DT
    let x = cx + Math.sin(ang) * R
    let z = cz + Math.cos(ang) * R
    for (let k = 0.85; isSolidAt(sim.grid, x, z) && k > 0.1; k -= 0.15) { x = cx + Math.sin(ang) * R * k; z = cz + Math.cos(ang) * R * k }
    if (!isSolidAt(sim.grid, x, z)) { h.x = h.px = x; h.z = h.pz = z }
    sim.hero.order = { kind: 'none', targetId: 0, x: h.x, z: h.z }
    h.hp = h.s.maxHp
    // Its phases, a third of the time each.
    const want = t < seconds / 3 ? 1 : t < seconds * 2 / 3 ? 0.55 : 0.25
    if (boss.alive && boss.hp / boss.s.maxHp > want + 0.02) boss.hp = boss.s.maxHp * want
    // Where he stood as the blows of this step fell (a blow shoves him on within the step).
    const hx = h.x
    const hz = h.z
    stepSim(sim, plan, DT)
    // A warning that follows goes with him (a circle) or turns toward him (a cone, a line) until it locks.
    for (const s of shown) {
      if (!s.tele.follow || sim.time >= s.lockAt) continue
      const f = sim.live(s.tele.follow)
      if (!f) continue
      if (s.tele.shape === 'circle') { s.x = f.x; s.z = f.z } else s.a = Math.atan2(f.x - s.x, f.z - s.z)
    }
    for (const e of sim.events) {
      if (e.t === 'tele' && e.tele.team === boss.team) {
        out.teles++
        const lock = e.tele.follow ? (e.tele.lock ?? e.tele.dur) : 0
        shown.push({ tele: e.tele, t0: sim.time, x: e.tele.x, z: e.tele.z, a: e.tele.a, lockAt: sim.time + lock })
        if (e.tele.follow && e.tele.dur - lock < STILL - 1e-6) out.follows.push(`${boss.kind}: a ${e.tele.shape} follows until ${(e.tele.dur - lock).toFixed(2)} s before it lands`)
      }
      if (e.t === 'hit' && e.src === boss.id && e.tgt === h.id && e.heavy && !e.dot) {
        out.hits++
        const live = shown.filter(s => sim.time >= s.t0 && sim.time <= s.t0 + s.tele.dur + GRACE)
        if (live.some(s => inside(s, hx, hz))) continue
        // What flies lands after its warning has gone: inside one that ran out a moment ago.
        if (shown.some(s => sim.time >= s.t0 && sim.time <= s.t0 + s.tele.dur + flight(s.tele) && inside(s, hx, hz))) { out.flown++; continue }
        // Its plain swing has no warning on the floor: it is aimed at him like anybody's blow, and its reach is its arm's.
        if (boss.action?.id === 'attack') { out.swings++; continue }
        // Carried on a charge's tusks (he was caught inside its line): the wall it ends at is part of that blow.
        if (boss.boss!.carry === h.id) continue
        // Held in its jaws (caught inside a bite's circle, and stunned for the hold): its teeth the while are that blow's.
        if (hasStatus(h, 'stun')) continue
        const near = shown.filter(s => sim.time >= s.t0 && sim.time <= s.t0 + s.tele.dur + flight(s.tele))
        out.bare.push(`${boss.kind} @${sim.time.toFixed(1)} s (${boss.action?.id ?? 'no action'}): ${near.length ? `outside ${near.map(s => `${s.tele.shape}[${(sim.time - s.t0).toFixed(2)}/${s.tele.dur} s, ${Math.hypot(hx - s.x, hz - s.z).toFixed(1)} m of r ${s.tele.r}]`).join('+')}` : 'no warning'}; he is ${Math.hypot(hx - boss.x, hz - boss.z).toFixed(1)} m off`)
      }
    }
    sim.events.length = 0
    for (let k = shown.length - 1; k >= 0; k--) if (sim.time > shown[k]!.t0 + shown[k]!.tele.dur + flight(shown[k]!.tele) + 1) shown.splice(k, 1)
  }
  return out
}

describe('what is shown is what lands', () => {
  // Every boss there is (a cameo that only rides past is none); the mole in its own hall.
  const kinds = ENEMIES.filter(e => e.rank === 'boss' && e.script !== 'tuskerCameo').map(e => e.id)
  it('every boss is here', () => {
    expect(kinds.length).toBeGreaterThanOrEqual(24)
    expect(kinds).toContain('boreMole')
  })
  for (const kind of kinds) {
    it(`${kind}: a hero on the move is never struck outside a warning, and every warning stands still before it lands`, () => {
      const r = audit(kind === 'boreMole' ? inUndercroft() : inArena(kind))
      // It did fight: warnings were laid.
      expect(r.teles, kind).toBeGreaterThan(0)
      if (process.env.BOSS_TELE_REPORT) appendFileSync(process.env.BOSS_TELE_REPORT, `${r.boss}: ${r.teles} warnings, ${r.hits} heavy hits (${r.flown} in flight, ${r.swings} plain swings), ${r.bare.length} outside\n  ${r.bare.slice(0, 8).join('\n  ')}\n`)
      expect(r.follows).toEqual([])
      expect(r.bare).toEqual([])
    }, 120_000)
  }
})
