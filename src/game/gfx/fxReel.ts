import type { SimEvent, Unit } from '../sim/types'
import type { ZonePlan } from '../sim/zoneGen'
import { startAttrs } from '../data/attributes'
import { ENEMY_BY_ID } from '../data/enemies'
import { SKILL_BY_ID } from '../data/skills'
import { startAbility } from '../sim/abilities'
import { applyStatus, dealDamage } from '../sim/combat'
import { applyPlan } from '../sim/director'
import { castSkill, createHero, setHeroLoadout } from '../sim/hero'
import { spawnEnemy } from '../sim/spawn'
import { stepSim } from '../sim/step'
import { Sim } from '../sim/world'
import { generateArena } from '../sim/zoneGen'
import type { Vfx } from './vfx'

/** Who draws a reel. */
export type FxSink = Pick<Vfx, 'play' | 'telegraph' | 'castStart' | 'impact' | 'syncProjectiles' | 'statusTells'> & { cast?: Vfx['cast'] }

/**
 * ─── The effects reel (DEV only, #322) ───────────────────────────────────────
 *
 * The real fight behind an effect, small enough for a contact sheet: a bare ring, a hero who holds one skill and five goblins who
 * stand still, or one enemy who winds up one of its attacks at him, or a boss left to fight. The world's own events are drawn by
 * the game's own `Vfx`, so what the bench shows is what a player sees. Used by `fxBench.ts` (`reel`).
 */

export interface ReelAsk {
  /** A hero skill, cast at the pack. */
  skill?: string
  /** An enemy and which of its abilities it uses. */
  foe?: string
  ability?: number
  /** A boss left to fight on its own (its phase moves too; `hp`: at this share of its health). */
  boss?: string
  hp?: number
}

/** What must have happened before some skills do anything. */
const FIRST: Record<string, string[]> = {
  wolfPounce: ['callWolf'], alphaHowl: ['callWolf'], packBond: ['callWolf'], wildHunt: ['callWolf'], commandFocus: ['royalGuard'], royalRally: ['royalGuard']
}
const NEEDS_BURN = new Set(['fanTheFlames', 'combustion'])
const NEEDS_FALLEN = new Set(['callTheFallen', 'releaseSouls', 'spiritLantern'])

export class Reel {
  readonly sim: Sim
  readonly plan: ZonePlan
  /** Where to look. */
  readonly at: { x: number; z: number }
  private go: () => void
  private t = 0
  private lead: number

  constructor(ask: ReelAsk) {
    const plan = (this.plan = generateArena(7))
    const sim = (this.sim = new Sim({ seed: 7, w: plan.w, h: plan.h, level: 40, difficulty: 1, mode: 'zone', zone: 'plains' }))
    applyPlan(sim, plan)
    for (const u of [...sim.units]) u.alive = false
    const attrs = { ...startAttrs(), str: 60, dex: 60, int: 60, end: 60, skl: 60, cha: 60 }
    const skill = ask.skill ?? 'fireball'
    const first = FIRST[skill] ?? []
    const cx = plan.w
    const cz = plan.h
    createHero(sim, {
      build: { level: 46, attrs, equipped: { main: null, off: null, head: null, body: null, hands: null, feet: null, trinket1: null, trinket2: null }, passives: [] },
      skills: [...first, skill], x: cx - 3, z: cz, xpInto: 0, potions: 3
    })
    const u = sim.hero.unit
    u.s.maxHp = u.hp = 1e6
    u.mana = u.s.maxMana = 1e5
    u.facing = Math.PI / 2
    this.at = { x: cx, z: cz }
    const still = (e: Unit): Unit => {
      e.awake = true
      e.s.moveSpeed = 0
      e.s.baseDmg = 0.01
      e.s.maxHp = e.hp = 1e6
      e.cds.fill(999)
      e.facing = -Math.PI / 2
      return e
    }
    if (ask.foe || ask.boss) {
      const e = spawnEnemy(sim, (ask.foe ?? ask.boss)!, cx + 2.5, cz)!
      e.s.maxHp = 1e6
      e.hp = 1e6 * (ask.hp ?? 1)
      e.s.baseDmg = 0.01
      e.awake = true
      this.lead = 0
      if (ask.foe) {
        still(e)
        // A healer needs somebody to heal.
        if (ENEMY_BY_ID[ask.foe]!.abilities[ask.ability ?? 0]!.kind === 'heal') { const mate = still(spawnEnemy(sim, 'goblin', cx + 1, cz + 1.4)!); mate.hp = 4e5 }
        this.go = () => startAbility(sim, e, ENEMY_BY_ID[ask.foe!]!.abilities[ask.ability ?? 0]!, ask.ability ?? 0, u)
      } else this.go = () => {}
      return
    }
    const def = SKILL_BY_ID[skill]!
    const near = def.range > 0 && def.range < 6
    const spots: Array<[number, number]> = near ? [[-1.1, 0], [-0.7, 1.5], [-0.7, -1.5], [1, 0.9], [1, -0.9]] : [[1, 0], [2.2, 1.7], [2.2, -1.7], [3.6, 0.5], [0.1, -2.6]]
    for (const [dx, dz] of spots) still(spawnEnemy(sim, 'goblin', cx + dx, cz + dz)!)
    const foes = sim.units.filter(e => e.alive && e.team === 1)
    if (NEEDS_BURN.has(skill)) for (const e of foes) applyStatus(sim, e, 'burn', 12, 50, u, { type: 'fire' })
    if (NEEDS_FALLEN.has(skill)) for (const e of foes.slice(1, 4)) { e.hp = 1; dealDamage(sim, u, e, 10, { type: 'physical' }) }
    this.lead = first.length ? 1.2 : 0
    if (first.length) castSkill(sim, 0, null)
    if (skill === 'releaseSouls') { setHeroLoadout(sim, ['callTheFallen', skill]); castSkill(sim, 0, null); this.lead = 1.2 }
    const slot = this.lead ? 1 : 0
    this.go = () => { castSkill(sim, slot, { x: foes[0]!.x, z: foes[0]!.z }) }
  }

  /** One step of the fight, and its events drawn. */
  step(dt: number, ...sinks: FxSink[]): void {
    const sim = this.sim
    if (this.t <= this.lead && this.t + dt > this.lead) this.go()
    this.t += dt
    stepSim(sim, this.plan, dt)
    for (const vfx of sinks) {
      for (const e of sim.events) this.draw(e, vfx)
      vfx.syncProjectiles(sim.projectiles, 0, dt)
      for (const u of sim.units) if (u.alive) vfx.statusTells(u, dt)
    }
    this.last = sim.events.slice()
    sim.events.length = 0
  }

  /** What the last step sent (the lab lists it). */
  last: SimEvent[] = []

  private draw(e: SimEvent, vfx: FxSink): void {
    const sim = this.sim
    if (e.t === 'fx') vfx.play(e, id => sim.get(id)?.h ?? 1.2, id => sim.get(id))
    else if (e.t === 'tele') vfx.telegraph(e.tele, sim.get(e.tele.src ?? 0) ?? null, sim.time, e.tele.follow ? sim.get(e.tele.follow) ?? null : null)
    else if (e.t === 'cast') { const d = SKILL_BY_ID[e.skill]; if (d && vfx.cast) vfx.cast(d.id, e.x, e.z, sim.hero.unit.h, d.cast >= 0.4, sim.hero.unit); else if (d) vfx.castStart(e.x, e.z, d.color, d.cast >= 0.4) } else if (e.t === 'hit') {
      const from = sim.get(e.src)
      let dx = from ? e.x - from.x : 0
      let dz = from ? e.z - from.z : 0
      const l = Math.hypot(dx, dz)
      if (l > 1e-3) { dx /= l; dz /= l }
      vfx.impact({ x: e.x - dx * 0.25, y: e.h * 0.6, z: e.z - dz * 0.25, dx, dz, type: e.type, blow: 'slash', heavy: e.heavy, crit: false, dot: e.dot, size: 0.45, toHero: e.toHero, tgt: e.tgt, skill: e.skill && SKILL_BY_ID[e.skill] ? e.skill : undefined })
    }
  }
}
