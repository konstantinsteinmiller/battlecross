import { EQUIP_SLOTS, type EquipSlot } from '../../data/items'
import { ENEMIES, ENEMY_BY_ID, MINIONS } from '../../data/enemies'
import { newBossState } from '../../sim/bosses/kit'
import type { Action, StatusId, Unit } from '../../sim/types'
import { ABILITY_CAST, SKILL_CAST, type CastName } from './clips'
import type { Held, Look } from './humanoid'
import { LOOKS, heroLook } from './looks'
import type { PetAct } from './petPose'
import { hydraShown } from './hydra'
import { PET_COATS, PET_KINDS, PET_MODEL, PET_PACE, type PetKind } from './pets'
import { TOWN_LOOP_NAMES, townLoop } from './townClips'
import type { RigView } from './index'

/**
 * ─── The 3D lab's catalogue (DEV only, roadmap #266) ─────────────────────────
 *
 * Every character the game draws and every animation each one has, for `/3d-lab` (`gfx/lab3d.ts`): the heroes, every look
 * (townsfolk, teachers, quest people, the humanoid foes' outfits), every enemy and boss, every minion. An animation is the
 * state the game's own animator (`anim.ts`) is driven with, so the lab shows exactly what a player sees:
 *
 *   move       standing, walking, running
 *   attack     each basic attack of the rig's set, taken in turn in a fight
 *   cast       each cast clip (heroes and humanoids: every one the clip set has; foes: their own abilities)
 *   react      a hit, a stun, a knock-down, a knock-up, the death, the spawn
 *   town       each loop a townsperson plays at work (humanoids)
 *
 * Pure data and one driver (`driveAnim`): the test plays every animation of every character without a renderer.
 */

export type LabGroup = 'Heroes' | 'People' | 'Enemies' | 'Bosses' | 'Minions' | 'Things'

export interface LabChar {
  /** Unique in the catalogue: 'hero-m', 'look:miner', 'enemy:goblin', 'minion:wolf'. */
  id: string
  name: string
  group: LabGroup
  /** What builds it: a hero gender, a look id, an enemy id, a minion id, or a thing (a chest, by its tier). */
  kind: 'hero' | 'look' | 'enemy' | 'minion' | 'prop'
  ref: string
}

export type AnimKind = 'move' | 'attack' | 'cast' | 'react' | 'town'

export interface LabAnim {
  /** Unique per character: 'idle', 'attack:1', 'cast:slam', 'ability:2', 'react:death', 'town:hammer'. */
  id: string
  name: string
  kind: AnimKind
  /** Seconds one round lasts before it starts again. */
  period: number
}

const words = (id: string): string => id.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/^./, c => c.toUpperCase())

/** The mule, with or without its hat: of the things, the ones with legs. */
export const isMule = (c: LabChar): boolean => c.kind === 'prop' && /mule$/i.test(c.ref)

/** One of the town's animals. */
export const isPet = (c: LabChar): boolean => c.id.startsWith('pet:')
/** What each does beside standing, walking and running. */
const PET_ACTS: Readonly<Record<PetKind, readonly PetAct[]>> = {
  cat: ['sit', 'wash', 'lie', 'stretch'], dog: ['sniff', 'sit', 'bow', 'scratch', 'shake', 'lie'], squirrel: ['upright', 'nibble'], hen: ['peck', 'rake']
}

/** Every character, grouped. */
export const labCharacters = (): LabChar[] => {
  const out: LabChar[] = [
    { id: 'hero-m', name: 'Hero (boy)', group: 'Heroes', kind: 'hero', ref: 'm' },
    { id: 'hero-f', name: 'Hero (girl)', group: 'Heroes', kind: 'hero', ref: 'f' }
  ]
  for (const id of Object.keys(LOOKS).sort()) out.push({ id: `look:${id}`, name: words(id), group: 'People', kind: 'look', ref: id })
  for (const e of ENEMIES) {
    out.push({ id: `enemy:${e.id}`, name: words(e.id), group: e.rank === 'boss' ? 'Bosses' : 'Enemies', kind: 'enemy', ref: e.id })
  }
  for (const id of Object.keys(MINIONS).sort()) out.push({ id: `minion:${id}`, name: words(id), group: 'Minions', kind: 'minion', ref: id })
  // The mimic stands beside the real thing: with its lid shut nobody may tell them apart.
  for (const [tier, name] of [['wood', 'Wooden chest'], ['iron', 'Iron chest'], ['gold', 'Golden chest']] as const) out.push({ id: `prop:${tier}Chest`, name, group: 'Things', kind: 'prop', ref: tier })
  // The mule of the carts and the wagon, and the robbed caravan's with a bandit's hat on.
  out.push({ id: 'prop:mule', name: 'Mule', group: 'Things', kind: 'prop', ref: 'mule' }, { id: 'prop:raidersMule', name: 'Mule with a hat', group: 'Things', kind: 'prop', ref: 'raidersMule' })
  // The town's animals, and their other coats (the dog's own is the stray).
  for (const kind of PET_KINDS) for (const coat of PET_COATS[kind]) {
    const ref = coat ? `${kind}/${coat}` : kind
    out.push({ id: coat || kind === 'dog' ? `pet:${ref}` : PET_MODEL[kind], name: words(kind) + (coat ? ` (${coat})` : ' (town)'), group: 'Things', kind: 'prop', ref })
  }
  return out
}

/** A unit the animator can be driven with, standing at the origin facing the camera a little. */
export const labUnit = (c: LabChar, style: 'melee' | 'ranged' | 'magic' = 'melee'): Unit => {
  const e = c.kind === 'enemy' ? ENEMY_BY_ID[c.ref] : undefined
  const m = c.kind === 'minion' ? MINIONS[c.ref] : undefined
  const atk = e?.style ?? m?.style ?? style
  return {
    id: 1, kind: c.kind === 'hero' ? 'hero' : c.kind === 'prop' ? (isPet(c) ? 'pet' : isMule(c) ? 'muleAlone' : 'chest') : c.ref, ...(c.kind === 'prop' ? { variant: c.ref } : {}), team: c.kind === 'enemy' ? 1 : 0,
    rank: c.kind === 'hero' ? 'hero' : c.kind === 'look' ? 'npc' : c.kind === 'minion' ? 'minion' : e?.rank ?? 'normal',
    level: 1, x: 0, z: 0, px: 0, pz: 0, vx: 0, vz: 0, facing: 0.5, aim: 0, walkAtk: false, r: 0.45, h: 1.45,
    hp: 10, mana: 0, shield: 0, shieldT: 0, alive: true, deadT: 0,
    s: { atkStyle: atk, atkHeavy: false, dual: 0, maxHp: 10 } as Unit['s'],
    statuses: [], targetId: 0, hasGoal: false, goalX: 0, goalZ: 0, path: [], pathI: 0, repathT: 0, attackCd: 0, action: null,
    cds: [], ai: 'idle', aiT: 0, homeX: 0, homeZ: 0, group: -1, awake: true, ownerId: 0, life: -1, kx: 0, kz: 0,
    anim: 'idle', animT: 1, animStyle: 0, flinch: 0, swings: 0, phase: 1, icd: {}
  }
}

/** The hero in a starter sword (whatever slots the game has), as the given gender. */
export const labHeroLook = (gender: 'm' | 'f', held?: Held): Look => {
  const eq = { ...(Object.fromEntries(EQUIP_SLOTS.map(s => [s, null])) as Record<EquipSlot, string | null>), main: 'rustedShortsword' }
  const l = heroLook(eq, gender)
  return held ? { ...l, held } : l
}

/** The look a character is built with (null: the game's enemy / minion spec). */
export const labLook = (c: LabChar, held?: Held): Look | null =>
  c.kind === 'hero' ? labHeroLook(c.ref as 'm' | 'f', held) : c.kind === 'look' ? (held ? { ...LOOKS[c.ref]!, held } : LOOKS[c.ref]!) : null

/** An action id that plays each cast clip (`clipOf` in anim.ts): a skill or an ability mapped to it. */
const CAST_ACTION: Partial<Record<CastName, string>> = (() => {
  const out: Partial<Record<CastName, string>> = { open: 'open', mine: 'mine' }
  for (const [id, name] of [...Object.entries(SKILL_CAST), ...Object.entries(ABILITY_CAST)]) if (!out[name]) out[name] = id
  return out
})()

const REACTS: Array<[string, string, number]> = [
  ['hit', 'Hit', 1.2], ['stun', 'Stunned', 2.4], ['knockdown', 'Knocked down', 2.4], ['knockup', 'Knocked up', 2],
  ['death', 'Death', 3], ['spawn', 'Spawn', 1.6]
]

/**
 * What a scripted boss does beside its def's abilities (`sim/bosses/`): the move's name, its wind-up, its recovery, and its `animStyle`.
 * `tests/ui/bossWindup.test.ts` holds it to the scripts: a move missing here fails.
 */
export const SCRIPT_MOVES: Readonly<Record<string, ReadonlyArray<readonly [id: string, windup: number, recover: number, style: number, name: string]>>> = {
  tusker: [['enrage', 0.9, 0.4, 1, 'War horn'], ['charge', 1.2, 0, 3, 'Gore charge']],
  kingAfoot: [['charge', 0.8, 0, 3, 'Dash']],
  boreMole: [['volley', 0.9, 0.6, 1, 'Drills'], ['slam', 1, 0.7, 1, 'Cage']],
  brood: [['enrage', 1.3, 0.6, 1, 'Bounce'], ['lob', 0.85, 0.5, 1, 'Spit'], ['leap', 0.7, 0.4, 1, 'Jump']],
  centaur: [['spears', 0.9, 0.5, 1, 'Spears'], ['charge', 1, 0, 3, 'Trample'], ['enrage', 0.8, 0.4, 1, 'Rally']],
  chimera: [['cone', 0.8, 0.5, 1, 'Breath'], ['charge', 0.8, 0, 3, 'Pounce'], ['lob', 0.8, 0.4, 1, 'Venom']],
  cyclops: [['beam', 1.2, 1.2, 1, 'Eye beam'], ['lob', 1, 0.4, 1, 'Boulder'], ['charge', 1.1, 0, 3, 'Stomp'], ['enrage', 1, 0.5, 1, 'Rage']],
  elderDragon: [['slam', 0.8, 0.4, 2, 'Tail'], ['enrage', 1, 0.5, 1, 'Gust'], ['cone', 1.3, 1.6, 1, 'Breath']],
  hellgate: [['cone', 1.05, 0.7, 1, 'Sword wave'], ['lob', 0.6, 0.6, 1, 'Pillars'], ['enrage', 1.2, 0.5, 1, 'Ring of fire'], ['slam', 2.1, 0.45, 2, 'Dive']],
  hydra: [['slam', 0.9, 0.4, 1, 'Head slam'], ['lob', 1, 0.3, 1, 'Spit']],
  shatterlake: [['slam', 0.9, 0.6, 1, 'Hammerfall'], ['charge', 1.1, 0, 3, 'Shoulder charge'], ['leap', 1.15, 0.5, 1, 'Hammer leap'], ['enrage', 1.1, 0.5, 1, 'Breaks the ice']],
  skyfire: [['cone', 1.3, 2, 1, 'Sweeping breath']],
  sphinx: [['cone', 0.8, 0.5, 1, 'Claws'], ['lob', 0.6, 0.6, 1, 'Sand']],
  mimic: [['jump', 0.7, 0.6, 1, 'Jump']]
}

/** A scripted dragon's flight, stage by stage as its script flies it (`sim/bosses/skyfire.ts`, `elderDragon.ts`): stage, seconds, height at its end (m). */
const FLIGHTS: Readonly<Record<string, ReadonlyArray<readonly [sub: string, dur: number, alt: number]>>> = {
  skyfire: [['rise', 1.3, 7], ['move', 0.6, 7], ['warn', 1.5, 7], ['pass', 1.5, 2.2], ['climb', 0.7, 7], ['land', 1.5, 0]],
  elderDragon: [['rise', 1.2, 7], ['hover', 3.4, 7], ['land', 1.5, 0]]
}
/** How much of the height the lab's stage leaves out, so the whole flight stays in the picture. */
export const labDrop = (u: Unit): number => u.boss?.mode === 'air' ? u.boss.alt * 0.5 : 0
const flightOf = (c: LabChar): (typeof FLIGHTS)[string] | undefined => c.kind === 'enemy' ? FLIGHTS[ENEMY_BY_ID[c.ref]?.script ?? ''] : undefined
const flyAt = (c: LabChar, u: Unit, t: number): void => {
  let from = 0
  for (const [sub, dur, alt] of flightOf(c) ?? []) {
    if (t < dur) {
      const b = u.boss ??= newBossState(ENEMY_BY_ID[c.ref]!.script!), k = t / dur
      b.mode = 'air'; b.sub = sub; b.modeT = t
      b.alt = sub === 'pass' ? Math.max(alt, from - t * 14) : sub === 'land' ? from * (1 - k) ** 1.6 : from + (alt - from) * k ** 0.8
      return
    }
    t -= dur; from = alt
  }
}

/** What the Hydra's fight makes of its necks, second by second (`sim/bosses/hydra.ts`): who is there, what was cut, what was burnt shut. */
const HYDRA_ANIMS: ReadonlyArray<readonly [id: string, name: string, period: number]> = [['hydra:seven', 'Seven heads', 6], ['hydra:cut', 'A head cut, two grow back', 5], ['hydra:sear', 'A stump burnt shut', 4], ['hydra:down', 'No heads left: down, then three rise', 6]]
const hydraAt = (u: Unit, what: string, t: number): void => {
  if (what === 'seven') hydraShown.set(u, { on: [0, 1, 2, 3, 4, 5, 6] })
  else if (what === 'cut') hydraShown.set(u, t < 0.6 ? {} : t < 2.6 ? { on: [0, 2], cut: [1], stumps: [2.6 - t], struck: 1, struckT: t - 0.6 } : { on: [0, 2, 1, 3] })
  else if (what === 'sear') hydraShown.set(u, t < 0.6 ? {} : t < 2.2 ? { on: [0, 2], cut: [1], stumps: [8 - t], struck: 1, struckT: t - 0.6 } : { on: [0, 2], shut: [1] })
  else hydraShown.set(u, t < 0.4 ? {} : t < 3.4 ? { heads: [], on: [], cut: [0, 1, 2], stumps: [8, 8, 8], window: 3.4 - t } : { rising: 5 - t })
}

/** The action's timing: when it lands and when it ends (seconds). */
interface Timing { hitAt: number; end: number }

const ATTACK: Timing = { hitAt: 0.22, end: 0.66 }
const CAST: Timing = { hitAt: 0.45, end: 1.05 }

/** What the character can do, after its rig is built (its clip set says how many attacks and which casts). */
export const labAnims = (c: LabChar, v: RigView): LabAnim[] => {
  if (v.pet) return [
    { id: 'idle', name: 'Idle', kind: 'move', period: 6 }, { id: 'walk', name: 'Walk', kind: 'move', period: 4 }, { id: 'run', name: 'Run', kind: 'move', period: 4 },
    ...PET_ACTS[v.pet.kind].map((a): LabAnim => ({ id: `act:${a}`, name: words(a), kind: 'move', period: 6 }))
  ]
  if (c.ref === 'raidersMule') return [{ id: 'idle', name: 'Grazing', kind: 'move', period: 4 }, { id: 'lookup', name: 'Looks up', kind: 'move', period: 4 }]
  if (isMule(c)) return [
    { id: 'idle', name: 'Idle', kind: 'move', period: 4 }, { id: 'walk', name: 'Trot', kind: 'move', period: 4 }, { id: 'run', name: 'Fast trot', kind: 'move', period: 4 },
    { id: 'down', name: 'Struck down', kind: 'react', period: 4 }
  ]
  if (c.kind === 'prop') return [{ id: 'idle', name: 'Shut', kind: 'move', period: 4 }, { id: 'open', name: 'Opened', kind: 'move', period: 3 }]
  const out: LabAnim[] = [
    { id: 'idle', name: 'Idle', kind: 'move', period: 4 },
    { id: 'walk', name: 'Walk', kind: 'move', period: 4 },
    { id: 'run', name: 'Run', kind: 'move', period: 4 }
  ]
  if (v.family === 'mimic') out.push({ id: 'disguise', name: 'Disguised (a shut chest)', kind: 'move', period: 4 })
  const humanoid = v.family === 'humanoid' || v.family === 'naga'
  const n = humanoid ? v.set.attacks.length : 1
  for (let i = 0; i < n; i++) out.push({ id: `attack:${i}`, name: n > 1 ? `Attack ${i + 1}` : 'Attack', kind: 'attack', period: ATTACK.end + 0.7 })
  const e = c.kind === 'enemy' ? ENEMY_BY_ID[c.ref] : undefined
  if (e) {
    e.abilities.forEach((a, i) => {
      out.push({ id: `ability:${i}`, name: `${words(a.kind)} (ability)`, kind: 'cast', period: a.windup + a.recover + 0.8 })
    })
  }
  if (e?.script) SCRIPT_MOVES[e.script]?.forEach(([, wind, rec, , name], i) => out.push({ id: `move:${i}`, name: `${name} (boss move)`, kind: 'cast', period: wind + rec + 0.8 }))
  const flight = flightOf(c)
  if (flight) out.push({ id: 'flight', name: 'Flight', kind: 'move', period: flight.reduce((a, f) => a + f[1], 0) + 0.9 })
  if (v.rig.bones.socket) for (const [id, name, period] of HYDRA_ANIMS) out.push({ id, name, kind: 'move', period })
  if (humanoid && c.kind !== 'enemy' && c.kind !== 'minion') {
    // Every cast clip (a clip set builds them as they are first asked for, so its own list is only the ones played so far).
    for (const name of Object.keys(CAST_ACTION).sort() as CastName[]) out.push({ id: `cast:${name}`, name: words(name), kind: 'cast', period: CAST.end + 0.8 })
  }
  for (const [id, name, period] of REACTS) out.push({ id: `react:${id}`, name, kind: 'react', period })
  if (humanoid) for (const name of TOWN_LOOP_NAMES) out.push({ id: `town:${name}`, name: words(name), kind: 'town', period: 6 })
  return out
}

const status = (u: Unit, id: StatusId, t: number, dur: number): void => {
  u.statuses.length = 0
  u.statuses.push({ id, t, dur, v: 1 } as Unit['statuses'][number])
}

/**
 * The round's action. The animator starts a clip when the action OBJECT changes (`beginClip`, which also moves a basic
 * attack's combo on), so one object lasts the round and only its clock moves; a new round (the clock went back) makes a new one.
 */
const roundAction = (v: RigView, id: string, t: number, tm: Timing, ability = -1, combo = -1): Action => {
  const r = rounds.get(v)
  let a = r?.a
  if (!a || !r || t < r.t || a.id !== id || a.ability !== ability) {
    // A basic attack: the combo is moved on as the clip begins, so it is set one short of the swing wanted.
    if (combo >= 0) v.combo = combo - 1
    a = { id, t, hitAt: tm.hitAt, end: tm.end, done: false, targetId: 0, x: 0, z: 3, sx: 0, sz: 0, a: 0, ability, slot: id === 'attack' ? -1 : 0 }
  }
  a.t = t
  a.done = t >= tm.hitAt
  rounds.set(v, { a, t })
  return a
}
const rounds = new WeakMap<RigView, { a: Action; t: number }>()

/**
 * Set the unit (and the view's loop and combo) for `anim` at `t` seconds into its round. Called every frame before `animate`;
 * a round restarts at `t = 0` (the caller wraps it at `period`).
 */
export const driveAnim = (c: LabChar, v: RigView, u: Unit, anim: LabAnim, t: number): void => {
  // Back to a plain stance first: nothing of the last animation is left on.
  u.awake = anim.id !== 'disguise'
  u.vx = u.vz = 0
  u.anim = 'idle'
  u.action = null
  u.flinch = Math.max(0, u.flinch - 0.05)
  hydraShown.delete(u)
  u.alive = true
  u.deadT = 0
  if (u.boss?.mode === 'air') { u.boss.mode = ''; u.boss.sub = ''; u.boss.alt = 0 }
  if (anim.kind !== 'react') u.statuses.length = 0
  if (anim.kind !== 'town') v.loop = null
  if (v.pet) { v.pet.move.act = 'none'; v.pet.move.glad = 0 }
  const [kind, arg] = anim.id.includes(':') ? anim.id.split(':') as [string, string] : [anim.id, '']
  const fwd = (sp: number): void => { u.anim = 'walk'; u.vx = Math.sin(u.facing) * sp; u.vz = Math.cos(u.facing) * sp }
  switch (kind) {
    case 'walk': fwd(v.pet ? PET_PACE[v.pet.kind][0] : 2.2); break
    case 'flight': flyAt(c, u, t); break
    case 'hydra': hydraAt(u, arg, t); break
    case 'open': u.action = roundAction(v, 'open', t, { hitAt: 0.6, end: 2.6 }); break
    case 'run': fwd(v.pet ? PET_PACE[v.pet.kind][1] : 5.2); break
    case 'act': v.pet!.move.act = arg as PetAct; v.pet!.move.actT = t; v.pet!.move.glad = arg === 'sit' || arg === 'bow' ? 1 : 0; break
    case 'lookup': u.anim = t < 2.6 ? 'cast' : 'idle'; break
    case 'down': u.anim = t < 2.6 ? 'stun' : 'idle'; break
    case 'attack': {
      if (t > ATTACK.end) { rounds.delete(v); break }
      u.anim = 'attack'
      u.action = roundAction(v, 'attack', t, ATTACK, -1, Number(arg))
      break
    }
    case 'ability': {
      const def = ENEMY_BY_ID[c.ref]?.abilities[Number(arg)]
      if (!def) break
      const tm = { hitAt: def.windup, end: def.windup + def.recover }
      if (t > tm.end) { rounds.delete(v); break }
      u.anim = 'cast'
      u.action = roundAction(v, def.kind, t, tm, Number(arg))
      break
    }
    case 'move': {
      const m = SCRIPT_MOVES[ENEMY_BY_ID[c.ref]?.script ?? '']?.[Number(arg)]
      if (!m) break
      const tm = { hitAt: m[1], end: m[1] + m[2] }
      if (t > tm.end) { rounds.delete(v); break }
      u.anim = 'cast'
      u.animStyle = m[3]
      u.action = roundAction(v, m[0], t, tm)
      break
    }
    case 'cast': {
      if (t > CAST.end) { rounds.delete(v); break }
      u.anim = 'cast'
      u.action = roundAction(v, CAST_ACTION[arg as CastName] ?? arg, t, CAST)
      break
    }
    case 'react':
      switch (arg) {
        case 'hit': if (t < 1 / 60) u.flinch = 1; u.anim = t < 0.3 ? 'hit' : 'idle'; break
        case 'stun': if (t < 1.8) { u.anim = 'stun'; status(u, 'stun', 1.8 - t, 1.8) } else u.statuses.length = 0; break
        case 'knockdown': if (t < 1.4) status(u, 'knockdown', 1.4 - t, 1.4); else u.statuses.length = 0; break
        case 'knockup': if (t < 0.8) status(u, 'knockup', 0.8 - t, 0.8); else u.statuses.length = 0; break
        case 'death': u.alive = false; u.anim = 'dead'; u.deadT = t; break
        case 'spawn': u.anim = t < 0.6 ? 'spawn' : 'idle'; u.animT = t; break
      }
      break
    case 'town':
      // Built once per clip set and name (`townLoop` keeps them).
      v.loop = townLoop(v.set, arg)
      v.loopT = t
      break
  }
}
