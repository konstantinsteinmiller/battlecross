import { ENEMY_BY_ID, MINIONS } from '../data/enemies'
import { RUSH_SLAM_R, rushSlam } from './rush'
import { SKILL_BY_ID } from '../data/skills'
import { resolveAbility } from './abilities'
import { SCRIPTED, landScripted } from './bosses'
import { resolveAttack, separate, stepFields, stepProjectiles, stepWalls, stride } from './actors'
import { stepAlly, stepEnemy } from './ai'
import { stepStatuses } from './combat'
import { stepGrace } from './grace'
import { stepDirector } from './director'
import { stepHero } from './hero'
import { finishOpen } from './interact'
import { finishMine } from './ores'
import { stepPickups, stepPieceDrop } from './herbs'
import { holdCaged, stepCaptives } from './cages'
import { stepCamp, stepHelp } from './camp'
import { stepKingCage, stepKingRescue } from './kingCage'
import { stepThrone } from './bosses/tusker'
import { stepCampKey, stepRescue } from './rescue'
import { stepWalk } from './autowalk'
import { stepGate } from './gate'
import { stepCorridor } from './corridor'
import { stepBoat } from './riverBoat'
import { stepBear } from './bear'
import { stepGnomes } from './gnomeMine'
import { stepGorge } from './gorge'
import { stepGutted } from './fallen'
import { stepAssault } from './assault'
import { stepChase } from './chase'
import { stepTricks } from './tricks'
import { stepUndercroft } from './undercroft'
import { stepRide } from './hollowsRide'
import { stepMimics } from './mimic'
import { stepRebels } from './rebels'
import { stepCelebration } from './celebrate'
import { stepDescent } from './descent'
import { HERO_SKILLS } from './heroSkills'
import { townSimReady } from './townHooks'
import type { ZonePlan } from './zoneGen'
import type { Unit } from './types'
import { masteredDef } from './mastery'
import { stepSpare } from './spare'
import { atPeace, type Sim } from './world'

/**
 * ─── One fixed step of the world ─────────────────────────────────────────────
 *
 * Order matters and is fixed: timers, the hero's decisions, every unit's
 * statuses and action, AI, separation, then projectiles, fields and walls,
 * and last the director (who won?). Deterministic for a given seed and input
 * sequence, which is what the balance tests rely on.
 */

/** How far from the hero a routed leftover runs before it is gone, and the longest it may run (a wall in its way). */
const ROUT_FAR = 26
const ROUT_MAX = 9
/** The routed that are out of the world after this step (taken out once the loop is done: `dismiss` shortens the list). */
const routed: Unit[] = []

/**
 * The boss has fallen, and what is left of the main chain loses heart: it drops its weapon arm and runs from the hero, then is
 * gone. (They used to stand where they were, idle with full health bars and nothing to hit them: it read as a frozen AI.)
 * Already far away (a pack that never woke), they are simply gone. An enemy mid-swing finishes the swing first.
 */
const routLeftover = (sim: Sim, u: Unit, dt: number): void => {
  const hero = sim.hero.unit
  const far = Math.hypot(u.x - hero.x, u.z - hero.z)
  if (far > ROUT_FAR || sim.endedT > ROUT_MAX) { routed.push(u); return }
  if (u.action) return
  stride(sim, u, u.x - hero.x, u.z - hero.z, dt, 1.25)
  u.anim = 'walk'
}

const land = (sim: Sim, u: Unit): void => {
  const a = u.action
  if (!a) return
  if (a.id === 'open') {
    finishOpen(sim)
    return
  }
  if (a.id === 'mine') {
    // Only the hero's own swing wins ore: a scene piece's (Brann, the first level's gnomes) knocks and no more.
    if (u === sim.hero.unit) finishMine(sim)
    return
  }
  if (a.id === 'attack') {
    const fx = u.team === 1 ? ENEMY_BY_ID[u.kind]?.shotFx : (MINIONS[u.kind] ?? ENEMY_BY_ID[u.kind])?.shotFx
    resolveAttack(sim, u, sim.live(a.targetId), 1, fx ?? '')
    return
  }
  if (a.slot >= 0) {
    const def = SKILL_BY_ID[a.id]
    const fn = HERO_SKILLS[a.id]
    if (def && fn) sim.as(a.id, () => fn({ sim, h: sim.hero, u, def: masteredDef(def, sim.hero.build.mastered), target: sim.live(a.targetId) ?? null, x: a.x, z: a.z, a: a.a }))
    // The goblin rush (#277): the first Shield Slam among it fells every one in reach, a shockwave (`zoneMode`).
    if (a.id === 'shieldSlam' && u === sim.hero.unit && rushSlam(sim) > 0) sim.emit({ t: 'fx', id: 'rushSlam', x: u.x, z: u.z, r: RUSH_SLAM_R })
    return
  }
  if (a.ability === SCRIPTED) sim.as(`${u.kind}:${a.id}`, () => landScripted(sim, u, a))
  else if (a.ability >= 0) sim.as(`${u.kind}:${a.id}`, () => resolveAbility(sim, u, a))
}

export const stepSim = (sim: Sim, plan: ZonePlan, dt: number): void => {
  sim.time += dt
  const us = sim.units
  for (let i = 0; i < us.length; i++) {
    const u = us[i]!
    u.px = u.x
    u.pz = u.z
  }
  sim.runTimers()
  sim.stepDangers()
  // The panorama of the besieged gate (#204): the hero stands still while the camera has the scene.
  // The wagon chase (#260) too, everywhere but the fight on foot: the scene moves him.
  if (sim.assault?.phase === 'panorama' || sim.celebrate || sim.descent || (sim.chase && sim.chase.phase !== 'ground')) {
    sim.hero.stickX = sim.hero.stickZ = 0
    sim.hero.order = { kind: 'none', targetId: 0, x: sim.hero.unit.x, z: sim.hero.unit.z }
  }
  // The siege's breach and its end (owner, 2026-12-15): he walks into the cave by himself (`assault.ts` gives the order) and then
  // stands at its mouth; the stick does not count. (Here, before his step: the siege's own step comes after it.)
  if (sim.assault && (sim.assault.phase === 'breach' || sim.assault.phase === 'done')) sim.hero.stickX = sim.hero.stickZ = 0
  if (!sim.ended || sim.ended === 'victory') stepHero(sim, dt)
  // What the hero walks over is his: herbs (#88), map pieces (#89).
  stepPieceDrop(sim, dt)
  stepPickups(sim)
  if (sim.gate) stepGate(sim, dt)
  if (sim.boat) stepBoat(sim, dt)
  if (sim.bear) stepBear(sim, dt)
  if (sim.gnomes) stepGnomes(sim, dt)
  if (sim.purses.length || sim.cart) stepCorridor(sim, dt)
  if (sim.grace) stepGrace(sim, dt)
  if (sim.gorge) stepGorge(sim, dt)
  if (sim.gutted) stepGutted(sim, dt)
  // The besieged gate before the Hollows (#204): the catapults, the ram, the storming rebels.
  if (sim.assault) stepAssault(sim, dt)
  if (sim.tricks) stepTricks(sim, dt)
  if (sim.under) stepUndercroft(sim, dt)
  // The Hollows' cart run to the King (after the hero's step: the cart holds him where it is).
  if (sim.ride) stepRide(sim, dt)
  // The wagon chase (#260): after the hero's step, the wagon holds him where it is.
  if (sim.chase) stepChase(sim, dt)
  if (sim.mimics.length) stepMimics(sim)
  // The Hollows' chain gang (#205): the chains, the freed gnomes that ran, the King's stampedes.
  if (sim.rebels) stepRebels(sim, dt)
  // The celebration after the King (#206): the crowd round the fire.
  if (sim.celebrate) stepCelebration(sim, dt)
  // The descent (#248): the walk, the tremor, the fall.
  if (sim.descent) stepDescent(sim, dt)
  // A cage's freed people (#100): out, a word, and off home.
  if (sim.captives.length) stepCaptives(sim, dt)
  // The first visit's camp (#156): the road teacher walks over once the boss is down.
  if (sim.camp) { stepCamp(sim, dt); stepHelp(sim, dt); stepCampKey(sim, dt); stepRescue(sim) }
  // The Goblin King's prisoners (#269): his key falls with him; the walk to it when the goal is tapped.
  if (sim.kingKey) { stepKingCage(sim, dt); stepKingRescue(sim) }
  // The Goblin King's throne (#270): its lore, once, when the hero comes near.
  if (sim.throne) stepThrone(sim)
  stepWalk(sim, dt)
  // Rested (#9): the double-XP pool drains with fight time, never in town.
  const h = sim.hero
  if (h && h.rested > 0 && !sim.ended && sim.mode !== 'town') h.rested = Math.max(0, h.rested - dt)

  // Units summoned during the loop join it on the next step.
  const n = us.length
  for (let i = 0; i < n; i++) {
    const u = us[i]!
    if (!u.alive) {
      u.deadT += dt
      u.animT += dt
      continue
    }
    stepStatuses(sim, u, dt)
    if (!u.alive) continue
    if (u.attackCd > 0) u.attackCd -= dt
    if (u.flinch > 0) u.flinch = Math.max(0, u.flinch - dt * 5)
    u.animT += dt
    const a = u.action
    // A scene's actor keeps its own time (the music's): its pose is not ticked twice.
    if (a && !u.staged) {
      a.t += dt
      if (!a.done && a.t >= a.hitAt) {
        a.done = true
        land(sim, u)
      }
      // `land` may have ended the action (a stun reflected back, a death).
      if (u.action === a && a.t >= a.end) {
        u.action = null
        if (u.alive && (u.anim === 'attack' || u.anim === 'cast')) { u.anim = 'idle'; u.animT = 0 }
      }
    }
    if (!u.alive || u.rank === 'hero' || u.rank === 'npc' || u.scripted) continue
    // The fight is over either way: nobody presses on.
    // A lost fight, a hero on his way out, or the won main chain's leftovers:
    // nobody presses on. Side packs fight on after a win.
    if (atPeace(sim, u) && !sim.leaving) { routLeftover(sim, u, dt); continue }
    if (sim.ended === 'defeat' || sim.leaving || atPeace(sim, u)) { if (!u.action) u.anim = 'idle'; continue }
    if (u.team === 1) stepEnemy(sim, u, dt)
    else stepAlly(sim, u, dt)
  }

  if (routed.length) { for (const u of routed) sim.dismiss(u); routed.length = 0 }

  // A town's life is its lazy chunk's (`townHooks.ts`): no life without it.
  if (sim.mode === 'town') townSimReady()?.stepTownLife(sim, dt)
  separate(sim, dt)
  stepProjectiles(sim, dt)
  stepFields(sim, dt)
  stepWalls(sim, dt)
  // Nobody behind bars is moved by any of it (#163).
  if (sim.captives.length) holdCaged(sim)

  const inv = dt > 0 ? 1 / dt : 0
  for (let i = 0; i < us.length; i++) {
    const u = us[i]!
    u.vx = (u.x - u.px) * inv
    u.vz = (u.z - u.pz) * inv
  }
  stepDirector(sim, plan, dt)
  if (sim.spare) stepSpare(sim, dt)
  if ((sim.time * 2 | 0) !== ((sim.time - dt) * 2 | 0)) sim.sweep()
}
