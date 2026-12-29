import { coinMulFor } from '../data/difficulty'
import { HEAT_MAX, SKILL_BY_ID } from '../data/skills'
import { SALLY_FOE_MUL } from '../data/assault'
import { GROUND_FOE_MUL } from '../data/woodsChase'
/** What lands of a blow on the shield brute's raised shield (#EXT-3). */
export const SHIELD_GUARD = 0.2
/**
 * The shield brute's guard meter (#playtest-weakspots #7: 20 to 30 s of "Blocked" with no way through shown): `GUARD_HITS` blows
 * stopped in a row (none more than `GUARD_WINDOW` s apart) break it; so does Shield Slam at once. A broken guard staggers the brute
 * for `GUARD_STAGGER_S` and leaves it open to full blows from the front for `GUARD_OPEN_S`.
 */
export const GUARD_HITS = 4
export const GUARD_WINDOW = 3
export const GUARD_STAGGER_S = 1.5
export const GUARD_OPEN_S = 3
/** The most of the hero's health one mimic bite takes. */
export const MIMIC_BITE_CAP = 0.15
/** The share of harm a mimic takes in the air over one of its leaps (owner, 2026-12-17). */
export const MIMIC_AIR_TAKEN = 0.25
/** The skill that breaks a guard with one blow. */
export const GUARD_BREAKER = 'shieldSlam'

/** The brute's guard gives: a stagger, the shield open, and the word over it. */
const breakGuard = (sim: Sim, u: Unit): void => {
  u.guard = 0
  u.icd.guardOpen = GUARD_OPEN_S
  applyStatus(sim, u, 'stun', GUARD_STAGGER_S, 1, null, { quiet: true })
  sim.emit({ t: 'miss', tgt: u.id, x: u.x, z: u.z, h: u.h, why: 'guardBreak' })
}
import { DEATH_BARKS, barkKey } from '../data/dialogs/bosses'
import { ENEMY_BY_ID, RANK_REWARD } from '../data/enemies'
import { SOUL_RISE_LIFE, isSpirit, spawnEnemy, spawnSpirit } from './spawn'
import { killGold, killXp, addXp, xpToNext } from '../data/progression'
import { RUSH_REWARD } from './rush'
import { firstXp } from './firstXp'
import { pylonAura } from './invasion'
import { CHAMPION_REWARD } from '../data/loot'
import { RESTED_XP } from '../rested'
import { BLESSING } from '../contracts'
import { GLASS_DAMAGE } from '../arenaWeek'
import { rewardBonus, armorMitigation } from './stats'
import { HARD_CC, isPhysical, type DamageType, type SimEvent, type Status, type StatusId, type Unit } from './types'
import { atPeace, findStatus, hasStatus, outOfReach, statusV, type Sim } from './world'
import { bossHurt } from './bosses/hooks'
import { noteBossHit } from './pressure'
import { graceHitMul } from './grace'
import { REBEL_KIND, rebelHurt } from './rebelHurt'
import { isSpared, spareBoss } from './spare'
import { afterBossSpoils, demonGlass, dropsInfernal, relicDefence, relicOffence, relicSteal } from './relics'
import { BOSS_VS_MINION_MUL, ELITE_VS_MINION_MUL, INVADED_DROP_MUL, MINION_DAMAGE_MUL, SPIRIT_DAMAGE_TAKEN_MUL } from '../data/relics'

/**
 * ─── Damage, healing, statuses, death ────────────────────────────────────────
 *
 * Every point of damage in the game goes through `dealDamage`, and every
 * status through `applyStatus`, so the rules — crits, blocks, dodges, armour,
 * shields, the passives that bend them — exist exactly once.
 */

export interface HitOpts {
  type: DamageType
  /** Roll for a critical hit (default true). */
  canCrit?: boolean
  /** A guaranteed crit. */
  crit?: boolean
  /** A spell: Caster's Emblem's spell-crit applies, Pyromaniac may trigger. */
  spell?: boolean
  /** A basic weapon attack: it can be dodged and blocked. */
  attack?: boolean
  /** Big hit: heavier hit-stop, shake and sound. */
  heavy?: boolean
  /** Damage over time: no crit, no dodge, no flinch, no reflect. */
  dot?: boolean
  /** The skill it came from (fire hooks, tooltips). */
  skill?: string
  /** Struck from behind (Shadowstep): the backstab bonus applies. */
  backstab?: boolean
  /** Extra lifesteal on this hit, as a fraction of damage dealt. */
  steal?: number
  /** A drain effect: Hemophilia increases what it heals. */
  drain?: boolean
  /** Reflected / redirected damage: never reflects or redirects again. */
  echo?: boolean
  /** An ability that lands this many separate blows: each one's floor is its share (#233). */
  hits?: number
  /** The most of the hero's health NOW that this one blow may take (0.4: never more than 40 %) ... */
  capHp?: number
  /** ... but never less than this share of his full health (0.2): a hero at 10 % can still be finished. */
  capFloor?: number
}

const STUN_LIKE: ReadonlySet<StatusId> = new Set<StatusId>(['stun', 'knockup', 'knockdown', 'frozen', 'fear', 'confuse'])
const KNOCK: ReadonlySet<StatusId> = new Set<StatusId>(['knockup', 'knockdown'])
/** Negative effects Chrono Rewind and potions clear. */
export const DEBUFFS: ReadonlySet<StatusId> = new Set<StatusId>([
  'stun', 'knockup', 'knockdown', 'frozen', 'fear', 'slow', 'confuse', 'armorShred', 'weaken', 'vulnerable',
  'burn', 'poison', 'bleed', 'delayed', 'petrify'
])

/**
 * The Shadowblade's kit against a boss (outstanding-decisions.md, "Shadow
 * afterplay balance"): its burst felled the afterplay bosses in 6-22 s where
 * the other classes take 25-90 s. Bosses alone take less of it; every other
 * foe takes the full blow. The Demonhunter plays the same kit.
 */
export const SHADOW_BOSS_DAMAGE = 0.34
const SHADOW_KIT: ReadonlySet<string> = new Set(['shadow', 'demonhunter'])

/** The hero's damage on a boss: the Shadow kit's share of her active slots, cut. */
export const shadowBossMul = (skills: readonly string[]): number => {
  let n = 0
  let kit = 0
  for (const id of skills) {
    const cls = SKILL_BY_ID[id]?.cls
    if (!cls) continue
    n++
    if (SHADOW_KIT.has(cls)) kit++
  }
  return n ? 1 - (kit / n) * (1 - SHADOW_BOSS_DAMAGE) : 1
}

/** Bosses shrug off most of a hard control effect. */
const BOSS_CC = 0.35
const ELITE_CC = 0.7

export interface StatusOpts {
  type?: DamageType
  /** Stack cap for stacking statuses (poison, accelerate). */
  maxStacks?: number
  /** Do not announce it with floating text. */
  quiet?: boolean
}

/**
 * Apply (or refresh) a status. `v` is its magnitude: a fraction for slows and
 * buffs, damage PER SECOND for a DoT. Returns the status, or null when the
 * target resisted it outright.
 */
export const applyStatus = (sim: Sim, tgt: Unit, id: StatusId, dur: number, v: number, src: Unit | null, o: StatusOpts = {}): Status | null => {
  if (!tgt.alive || dur <= 0) return null
  // In a conversation (#153): nothing a foe casts lands on him.
  if (tgt.truce && src && src.team !== tgt.team) return null
  // Frozen in time: nothing new lands, good or bad.
  if (hasStatus(tgt, 'stasis') && id !== 'stasis') return null
  let d = dur
  if (HARD_CC.has(id) || id === 'confuse') {
    // (A hero at his pickaxe is untouchable too, #99.)
    if (hasStatus(tgt, 'invulnerable') || tgt.action?.id === 'mine') return null
    if (KNOCK.has(id) && (tgt.s.mods.knockbackImmune ?? 0) > 0) return null
    if (tgt.rank === 'boss') d *= BOSS_CC
    else if (tgt.rank === 'elite') d *= ELITE_CC
    if (STUN_LIKE.has(id)) d *= 1 - tgt.s.stunResist
    if (tgt.rank === 'turret') return null
    if (d < 0.08) return null
  }
  const cur = findStatus(tgt, id)
  if (cur) {
    if (o.maxStacks) {
      // Stacking: each application adds a stack and refreshes the clock.
      cur.n = Math.min(o.maxStacks, cur.n + 1)
      cur.v = Math.max(cur.v, v)
    } else {
      cur.v = Math.max(cur.v, v)
    }
    cur.t = Math.max(cur.t, d)
    cur.dur = Math.max(cur.dur, d)
    cur.src = src?.id ?? cur.src
    return cur
  }
  const st: Status = { id, t: d, dur: d, v, n: 1, src: src?.id ?? 0, type: o.type, tick: 0.5 }
  tgt.statuses.push(st)
  if (HARD_CC.has(id)) {
    // Whatever it was doing is interrupted (not a chest's lid once lifting:
    // that finishes, #99).
    if (tgt.action?.id !== 'open') tgt.action = null
    tgt.hasGoal = false
    tgt.path.length = 0
  }
  if (!o.quiet) sim.emit({ t: 'status', tgt: tgt.id, id, x: tgt.x, z: tgt.z, h: tgt.h })
  return st
}

export const removeStatus = (u: Unit, id: StatusId): void => {
  const st = u.statuses
  for (let i = st.length - 1; i >= 0; i--) if (st[i]!.id === id) st.splice(i, 1)
}

/** Clear every negative effect (Chrono Rewind, a potion). */
export const cleanse = (u: Unit): void => {
  const st = u.statuses
  for (let i = st.length - 1; i >= 0; i--) if (DEBUFFS.has(st[i]!.id)) st.splice(i, 1)
}

/** Cannot act: stunned, airborne, frozen, petrified, in stasis. */
export const isControlled = (u: Unit): boolean => {
  const st = u.statuses
  for (let i = 0; i < st.length; i++) if (HARD_CC.has(st[i]!.id)) return true
  return false
}

export const moveSpeedOf = (u: Unit): number => {
  // A slow of 1 is a root (#242): held on the spot, free to act. Any other slow stops at four fifths.
  const raw = statusV(u, 'slow')
  const slow = raw >= 1 ? 1 : Math.min(0.8, raw)
  // Haste, focus and the swiftness elixir add up, but never past two and a half times the base.
  return u.s.moveSpeed * Math.min(2.5, 1 + statusV(u, 'haste') + statusV(u, 'focus') * 2 + statusV(u, 'elixirSwift')) * (1 - slow)
}

export const attackSpeedOf = (u: Unit): number =>
  u.s.attackSpeed * (1 + statusV(u, 'attackSpeed') + statusV(u, 'enrage') * 0.6 + statusV(u, 'elixirSwift'))

/** Held by roots (#242): a slow of 1. */
export const isRooted = (u: Unit): boolean => statusV(u, 'slow') >= 1

/** Effective cooldown reduction: the stat plus Entropy's Accelerate stacks. */
export const cdrOf = (u: Unit): number => {
  const acc = findStatus(u, 'accelerate')
  return Math.min(0.6, u.s.cdr + (acc ? acc.v * acc.n : 0) + statusV(u, 'elixirMind'))
}

export const heal = (sim: Sim, tgt: Unit, amount: number, quiet = false): number => {
  if (!tgt.alive || amount <= 0) return 0
  // Kindled Hope (#86): the Lightbringer is mended the more by everything that mends her.
  if (tgt === sim.hero?.unit) amount *= 1 + (tgt.s.mods.healPower ?? 0)
  const before = tgt.hp
  tgt.hp = Math.min(tgt.s.maxHp, tgt.hp + amount)
  const got = tgt.hp - before
  if (got >= 1 && !quiet) sim.emit({ t: 'heal', tgt: tgt.id, x: tgt.x, z: tgt.z, h: tgt.h, amount: Math.round(got) })
  return got
}

export const giveMana = (sim: Sim, tgt: Unit, amount: number, quiet = false): number => {
  if (!tgt.alive || amount <= 0 || tgt.s.maxMana <= 0) return 0
  const before = tgt.mana
  tgt.mana = Math.min(tgt.s.maxMana, tgt.mana + amount)
  const got = tgt.mana - before
  if (got >= 1 && !quiet) sim.emit({ t: 'mana', tgt: tgt.id, x: tgt.x, z: tgt.z, h: tgt.h, amount: Math.round(got) })
  return got
}

export const addShield = (tgt: Unit, amount: number, dur: number): void => {
  tgt.shield = Math.max(tgt.shield, amount)
  tgt.shieldT = Math.max(tgt.shieldT, dur)
}

/** Shove a unit (decays in `actors.ts`). Bosses and turrets do not budge. */
export const knockback = (tgt: Unit, fromX: number, fromZ: number, speed: number): void => {
  if (tgt.rank === 'boss' || tgt.rank === 'turret' || (tgt.s.mods.knockbackImmune ?? 0) > 0) return
  if (hasStatus(tgt, 'stasis') || hasStatus(tgt, 'petrify')) return
  // Nothing shoves a hero at his pickaxe (#99).
  if (tgt.action?.id === 'mine') return
  const dx = tgt.x - fromX
  const dz = tgt.z - fromZ
  const d = Math.hypot(dx, dz) || 1
  tgt.kx += (dx / d) * speed
  tgt.kz += (dz / d) * speed
}

/** Is `src` standing behind `tgt` (within ~70° of its back)? */
export const isBehind = (src: Unit, tgt: Unit): boolean => {
  const fx = Math.sin(tgt.facing)
  const fz = Math.cos(tgt.facing)
  const dx = src.x - tgt.x
  const dz = src.z - tgt.z
  const d = Math.hypot(dx, dz) || 1
  return (dx * fx + dz * fz) / d < -0.35
}

const wakeGroup = (sim: Sim, u: Unit): void => {
  if (u.team !== 1 || u.awake) return
  u.awake = true
  const g = sim.groupById(u.group)
  if (!g || g.awake) return
  g.awake = true
  for (const id of g.members) {
    const m = sim.get(id)
    // A statue (the gargoyle) sleeps on through its pack's waking.
    if (m && !ENEMY_BY_ID[m.kind]?.statue) m.awake = true
  }
  sim.emit({ t: 'awake', group: g.id, boss: g.boss })
}
export { wakeGroup }

/**
 * Deal damage. `base` is the amount before the target's defences; the source's
 * own multipliers (crit, buffs, bonuses) are applied here. Returns the health
 * actually removed.
 */
export const dealDamage = (sim: Sim, src: Unit | null, tgt: Unit, base: number, o: HitOpts): number => {
  // A boss in the air or gone from the field is out of reach of anything.
  if (outOfReach(tgt)) return 0
  if (!tgt.alive || base <= 0) return 0
  // Allies never hurt allies (#playtest-weakspots #12: the gnome army hit the hero's own risen spirit). The hero's own blows and a
  // charmed ally's are not this rule's.
  if (src && src !== tgt && src.team === 0 && tgt.team === 0 && src.rank !== 'hero' && !hasStatus(src, 'confuse')) return 0
  // The opening boss's mercy (#155): every enemy blow lands lighter.
  if (src && src.team === 1 && tgt.team !== 1) base *= sim.foeHitMul * sim.reliefMul * (src.rank === 'boss' ? sim.bossHitMul : 1)
  // The Goblin Hollows' soft minutes (`grace.ts`): every enemy blow 30 % lighter, its out-levelled bonus off.
  if (sim.grace && sim.grace.left > 0 && src && src.team === 1 && tgt.team !== 1) base *= graceHitMul(sim, src)
  // The siege's sally (#EXT-7): the gate guards hit the hero lighter.
  if (sim.assault?.sally.state === 'on' && src && src.team === 1 && tgt.team !== 1) base *= SALLY_FOE_MUL
  // The wagon chase's fight on foot (#260) is a story scene: the bandits hit softer.
  if (sim.chase?.phase === 'ground' && src && src.team === 1 && tgt.team !== 1) base *= GROUND_FOE_MUL
  // The colosseum's week (#10): Glass makes every blow harder; All fire turns
  // every enemy blow to fire.
  if (sim.arenaMod === 'glass') base *= GLASS_DAMAGE
  else if (sim.arenaMod === 'fire' && src && src.team === 1 && o.type !== 'fire') o = { ...o, type: 'fire' }
  // A won zone: the main chain's leftovers neither hurt nor are hurt; a side
  // pack is still a fight (`atPeace`). Nothing else harms the hero then.
  if (sim.ended === 'victory' && sim.mode === 'zone') {
    if (tgt.team === 1 ? atPeace(sim, tgt) : !src || src.team !== 1 || atPeace(sim, src)) return 0
  }
  const hero = sim.hero?.unit
  const toHero = tgt === hero
  const srcMods = src?.s.mods

  // Frozen in time: untouchable.
  if (hasStatus(tgt, 'stasis')) {
    if (!o.dot) sim.emit({ t: 'miss', tgt: tgt.id, x: tgt.x, z: tgt.z, h: tgt.h, why: 'immune' })
    return 0
  }
  wakeGroup(sim, tgt)
  if (src && src.team !== tgt.team && tgt.team === 1 && tgt.targetId === 0 && src.alive && src.rank !== 'npc') tgt.targetId = src.id

  // ── The source's side ──
  let amount = base
  let crit = false
  if (src) {
    amount *= src.s.damageMul * (1 + statusV(src, 'damageUp') + statusV(src, 'enrage') + statusV(src, 'frenzy') + statusV(src, 'elixirMight')) * (1 - Math.min(0.8, statusV(src, 'weaken')))
    // The hero's minions hit softer (#173), and the big foes crush them and the summons.
    if (src.team === 0 && src.rank === 'minion') amount *= MINION_DAMAGE_MUL
    if (tgt.team === 0 && tgt.ownerId !== 0 && src.team === 1) {
      if (src.rank === 'boss') amount *= BOSS_VS_MINION_MUL
      else if (src.rank === 'elite' || src.champion) amount *= ELITE_VS_MINION_MUL
      // A raised soul (#175) is frail against the ordinary foes.
      else if (hero && isSpirit(tgt, hero)) amount *= SPIRIT_DAMAGE_TAKEN_MUL
    }
    if (tgt.rank === 'boss') amount *= (1 + (srcMods?.bossDamage ?? 0)) * (src === hero ? shadowBossMul(sim.hero.skills) : 1)
    // A demon pylon's aura (an invaded zone, `invasion.ts`): the enemies in its reach hit harder.
    if (sim.pylons.length && src.team === 1) amount *= pylonAura(sim, src)
    // Adrenal Catalyst (#95): the lower the hero's health, the harder she hits.
    const low = srcMods?.lowHealthDamage ?? 0
    if (low > 0 && src === hero) amount *= 1 + low * Math.min(1, Math.max(0, (1 - src.hp / src.s.maxHp) / 0.7))
    // Pack Tactics (#86): the more of her pack fights beside her, the harder she hits.
    if (src === hero && srcMods?.packDamage) amount *= 1 + srcMods.packDamage * Math.min(4, sim.countAlive(0, undefined, src.id))
    // Shatterpoint (#86): what is cold breaks easier.
    const chill = srcMods?.chillDamage ?? 0
    if (chill > 0 && (hasStatus(tgt, 'slow') || hasStatus(tgt, 'frozen'))) amount *= 1 + chill
    // Crumble (#95): what is already shaken breaks easier.
    const crumble = srcMods?.crumble ?? 0
    if (crumble > 0 && (hasStatus(tgt, 'slow') || hasStatus(tgt, 'knockdown') || hasStatus(tgt, 'knockup') || hasStatus(tgt, 'petrify'))) amount *= 1 + crumble
    // An Infernal piece's demon affix (afterplay §2.4, `relics.ts`).
    if (src === hero && srcMods) amount *= relicOffence(srcMods, tgt)
    if (o.backstab || (o.attack && src === hero && isBehind(src, tgt))) amount *= 1.25 + (srcMods?.backstab ?? 0)
    // Smoke Bomb: the next strike from the shadows always crits, and harder.
    const ambush = !o.dot ? findStatus(src, 'ambush') : undefined
    if (ambush) {
      crit = true
      amount *= 1 + ambush.v
      removeStatus(src, 'ambush')
      removeStatus(src, 'stealth')
    } else if (o.crit) {
      crit = true
    } else if (o.canCrit !== false && !o.dot) {
      crit = sim.rng() < src.s.critChance + (o.spell ? src.s.spellCrit : 0)
    }
    if (crit) {
      const over = hasStatus(src, 'overheat') ? (srcMods?.overheatCrit ?? 0) : 0
      amount *= src.s.critMult + over
    }
  }

  // ── Avoidance ──
  if (o.attack && !o.dot && tgt.s.dodge > 0 && !isControlled(tgt) && sim.rng() < tgt.s.dodge) {
    sim.emit({ t: 'miss', tgt: tgt.id, x: tgt.x, z: tgt.z, h: tgt.h, why: 'dodge' })
    const hasteV = tgt.s.mods.evasionHaste ?? 0
    if (hasteV > 0) applyStatus(sim, tgt, 'haste', 2, hasteV, tgt, { quiet: true })
    return 0
  }
  // The shield brute's guard (#EXT-3): blows from the front glance off its shield (a fifth lands) unless it is stunned or
  // knocked down (the first skill's shield bash does it) or the blow comes from behind.
  if (tgt.kind === 'shieldBrute' && src && src.team === 0 && !o.dot && !o.echo && !isControlled(tgt) && !isBehind(src, tgt) && !((tgt.icd.guardOpen ?? 0) > 0)) {
    // Shield Slam breaks the guard and lands whole; any other blow glances off and wears the guard down.
    if (o.skill === GUARD_BREAKER) breakGuard(sim, tgt)
    else {
      amount *= SHIELD_GUARD
      sim.emit({ t: 'miss', tgt: tgt.id, x: tgt.x, z: tgt.z, h: tgt.h, why: 'block' })
      tgt.guard = (tgt.icd.guardWin ?? 0) > 0 ? (tgt.guard ?? 0) + 1 : 1
      tgt.icd.guardWin = GUARD_WINDOW
      if (tgt.guard >= GUARD_HITS) breakGuard(sim, tgt)
    }
  }
  // A hero at his pickaxe takes no harm (#99): the swing is his whole world.
  const invulnerable = hasStatus(tgt, 'invulnerable') || tgt.action?.id === 'mine'
  // Holy Bastion: the blow never lands, and half of it goes back.
  const reflect = !o.echo && !o.dot && src ? statusV(tgt, 'reflect') : 0
  if (reflect > 0 && src && src.alive) dealDamage(sim, tgt, src, amount * reflect, { type: 'holy', canCrit: false, echo: true })
  if (invulnerable) {
    if (!o.dot) sim.emit({ t: 'miss', tgt: tgt.id, x: tgt.x, z: tgt.z, h: tgt.h, why: 'immune' })
    return 0
  }

  // ── The target's defences ──
  let blocked = false
  const phys = isPhysical(o.type)
  if (o.type !== 'true') {
    if (o.attack && phys && tgt.s.block > 0 && !isControlled(tgt) && sim.rng() < tgt.s.block) {
      blocked = true
      amount *= 0.4
      const back = tgt.s.mods.reflectOnBlock ?? 0
      if (back > 0 && src && src.alive) dealDamage(sim, tgt, src, back, { type: 'true', canCrit: false, echo: true })
    }
    if (phys) {
      const armor = tgt.s.armor * (1 + statusV(tgt, 'defenseUp') + statusV(tgt, 'elixirIron') + (hasStatus(tgt, 'exosuit') ? 0.5 : 0)) * (1 - Math.min(0.9, statusV(tgt, 'armorShred')))
      amount *= 1 - armorMitigation(armor, src?.level ?? tgt.level)
      amount *= 1 - tgt.s.physReduction
      // Petrified: stone shatters.
      amount *= 1 + statusV(tgt, 'petrify')
    } else {
      amount *= 1 - tgt.s.resist
    }
    amount *= 1 - tgt.s.damageReduction
    // Unbreakable (#95): the knight holds the line when low.
    if (toHero && (tgt.s.mods.lastStand ?? 0) > 0 && tgt.hp < tgt.s.maxHp * ((SKILL_BY_ID.unbreakable?.p.hp ?? 30) / 100)) amount *= 1 - (tgt.s.mods.lastStand ?? 0)
    // Thermal Plating (#95): a hot suit hardens.
    if (toHero && (tgt.s.mods.heatArmor ?? 0) > 0 && sim.hero.heat >= HEAT_MAX * 0.5) amount *= 1 - (tgt.s.mods.heatArmor ?? 0)
    amount *= 1 + statusV(tgt, 'vulnerable')
    // A scripted boss's guard (the cyclops's armour, all but its eye).
    if (tgt.boss) amount *= tgt.boss.guard
    // The mimic in mid-flight of its three leaps (owner, 2026-12-17): its jumps harden it, a quarter of the harm while it is off the
    // ground (from take-off to landing; on the ground between leaps it takes the whole of it).
    if (tgt.kind === 'mimic' && tgt.action?.id === 'jump' && (tgt.boss?.alt ?? 0) > 0) amount *= MIMIC_AIR_TAKEN
    // Cauterize: a burning enemy hits the Pyromancer more softly.
    if (toHero && src && hasStatus(src, 'burn')) amount *= 1 - (tgt.s.mods.cauterize ?? 0)
    // The wards of the demon affixes (afterplay §2.4).
    if (toHero) amount *= relicDefence(tgt.s.mods, src, o.type)
  }
  // The floors (#233): whatever the hero's armour, resistances and health, an enemy's blow takes at least a share of his full
  // health, so a strong build still has something to step out of. Basic blows: 0.5 % (a boss 3 %); heavy abilities: 2 %
  // (an elite or champion 5 %, a boss 10 %); a charged blow 25 %; a boss's damage-over-time tick 0.5 %. Softened places
  // (the tutorial's mercy) and Easy keep their own tuning.
  if (toHero && src && src.team === 1 && !o.echo && sim.damageFloors && sim.enemyDmgMul >= 1 && !(sim.chargedCap > 0) && !(sim.grace && sim.grace.left > 0)) {
    const big = src.rank === 'boss'
    const mid = !big && (src.rank === 'elite' || !!src.champion)
    const share = o.capHp !== undefined ? 0.25
      : o.dot ? (big ? 0.005 : 0)
        : o.attack ? (big ? 0.03 : 0.005)
          : o.heavy ? (big ? 0.1 : mid ? 0.05 : 0.02)
            : 0
    if (share > 0) amount = Math.max(amount, (tgt.s.maxHp * share * Math.min(1, sim.difficulty) * (big ? sim.bossHitMul : 1)) / Math.max(1, o.hits ?? 1))
  }
  // The ceiling (#playtest-weakspots #2): in a story zone a hero up to its level never loses more than a fifth of his health to
  // one blow (a charged one, the slam he was warned of most, three tenths). A hero far under the zone's level gets no ceiling.
  if (toHero && src && src.team === 1 && sim.mode === 'zone' && !sim.invaded && sim.hero && sim.hero.level >= sim.level - HIT_CAP_UNDER) {
    const cap = tgt.s.maxHp * (o.capHp !== undefined ? HIT_CAP_CHARGED : HIT_CAP)
    if (amount > cap) amount = cap
  }
  // A mimic's bite: at most `MIMIC_BITE_CAP` of his health, wherever it is (it is a scare, not a wall).
  if (toHero && src && src.kind === 'mimic' && o.attack && amount > tgt.s.maxHp * MIMIC_BITE_CAP) amount = tgt.s.maxHp * MIMIC_BITE_CAP
  if (amount < 0.5 && !o.dot) amount = 0.5
  // A foe that falls to a set number of blows (the first level's shaman and its gnomes): each blow takes that share of its health,
  // however hard or soft it is; damage over time only nibbles (a quarter of a blow at most).
  if (tgt.blows && tgt.team === 1) amount = o.dot || o.echo ? Math.min(amount, tgt.s.maxHp / tgt.blows / 4) : tgt.s.maxHp / tgt.blows + 0.01
  // The hard-fight ramp (#157) measures a boss's, champion's or elite's own blows.
  if (toHero && src && !o.dot && !o.echo) noteBossHit(sim, src, amount, !!o.attack)

  // ── Passives that move damage around (the hero only, never on an echo) ──
  if (toHero && !o.echo && o.type !== 'true') {
    // Sovereign's Tribute: the royal guard takes its share.
    const tribute = tgt.s.mods.tribute ?? 0
    if (tribute > 0) {
      let n = 0
      for (const u of sim.units) if (u.alive && u.ownerId === tgt.id && u.rank === 'minion') n++
      if (n > 0) {
        const each = (amount * tribute) / n
        amount *= 1 - tribute
        for (const u of sim.units) {
          if (u.alive && u.ownerId === tgt.id && u.rank === 'minion') dealDamage(sim, null, u, each, { type: 'true', canCrit: false, echo: true, dot: true })
        }
      }
    }
    // Time Distort: part of the blow arrives later, a little at a time.
    const delay = o.dot ? 0 : (tgt.s.mods.timeDistort ?? 0)
    if (delay > 0) {
      const later = amount * delay
      amount -= later
      const cur = findStatus(tgt, 'delayed')
      if (cur) {
        // What is still owed plus the new debt, spread over a fresh six seconds.
        cur.v = (cur.v * cur.t + later) / 6
        cur.t = cur.dur = 6
      } else applyStatus(sim, tgt, 'delayed', 6, later / 6, null, { type: 'true', quiet: true })
    }
    // Blood Transmutation: pain becomes mana.
    if (phys) giveMana(sim, tgt, amount * (tgt.s.mods.bloodToMana ?? 0), true)
  }

  // ── Shield, then health ──
  let left = amount
  if (tgt.shield > 0) {
    const soak = Math.min(tgt.shield, left)
    tgt.shield -= soak
    left -= soak
  }
  // A scripted boss may share the blow out first (the Hydra's heads).
  if (tgt.boss) left = bossHurt(sim, tgt, left, o.type)
  // A freed gnome (#205) cannot be killed: it keeps nine tenths of a tenth and runs.
  if (tgt.kind === REBEL_KIND && tgt.team === 0) left = rebelHurt(sim, tgt, left)
  const before = tgt.hp
  if (o.capHp !== undefined && before > 0 && toHero) left = Math.min(left, Math.max(before * o.capHp, tgt.s.maxHp * (o.capFloor ?? 0)))
  // A sparing hand (the Undercroft's teachers) leaves the foe at 1: the kill is the hero's.
  if (src?.spares && tgt.team === 1) left = Math.min(left, Math.max(0, before - 1))
  tgt.hp -= left
  if (toHero) {
    sim.hero.taken += left
    sim.hero.lost += Math.min(left, Math.max(0, before))
  }
  else if (src && (src === hero || src.ownerId === hero?.id)) sim.hero.dealt += left

  // Fortitude: a heavy blow raises a shield.
  if (toHero && !o.dot && left > tgt.s.maxHp * 0.15) {
    const fort = tgt.s.mods.fortitude ?? 0
    if (fort > 0 && (tgt.icd.fortitude ?? 0) <= 0) {
      tgt.icd.fortitude = 20
      addShield(tgt, tgt.s.maxHp * fort, 5)
      sim.emit({ t: 'fx', id: 'shield', x: tgt.x, z: tgt.z, unit: tgt.id, color: '#ffd84a' })
    }
  }

  let killed = false
  if (tgt.hp <= 0) {
    if (hasStatus(tgt, 'unkillable')) {
      tgt.hp = 1
    } else if (toHero && (tgt.s.mods.fatalSave ?? 0) > 0 && (tgt.icd.fatalSave ?? 0) <= 0) {
      // Shield of the Fallen: death is refused once every two minutes.
      tgt.icd.fatalSave = 120
      tgt.hp = 1
      applyStatus(sim, tgt, 'invulnerable', tgt.s.mods.fatalSave ?? 3, 1, tgt)
      sim.emit({ t: 'fx', id: 'fatalSave', x: tgt.x, z: tgt.z, unit: tgt.id, color: '#ffd84a' })
    } else {
      killed = true
    }
  }
  const dealt = Math.max(0, before - Math.max(0, tgt.hp))
  if (sim.meter && tgt.team === 1 && src && src.team === 0) {
    const key = o.skill ?? (src.rank === 'hero' ? (o.dot ? 'dot' : 'basic') : 'minion')
    sim.meter[key] = (sim.meter[key] ?? 0) + dealt
  }

  if (!o.dot) {
    tgt.flinch = 1
    if (blocked) sim.emit({ t: 'miss', tgt: tgt.id, x: tgt.x, z: tgt.z, h: tgt.h, why: 'block' })
  }
  sim.emit({
    t: 'hit', src: src?.id ?? 0, tgt: tgt.id, x: tgt.x, z: tgt.z, h: tgt.h, skill: o.skill ?? '',
    // A sure death (a pit, a summoner's end) shows what it took, not the thousands that make it sure.
    amount: Math.max(1, Math.round(killed && o.type === 'true' ? Math.min(amount, before) : amount)), crit, type: o.type, heavy: !!o.heavy || crit, toHero, killed, dot: !!o.dot
  })

  // ── What the hit gives back to the source ──
  if (src && src.alive && dealt > 0 && !o.echo) {
    let steal = src.s.lifesteal + (phys ? src.s.physLifesteal : 0) + statusV(src, 'lifestealUp') + statusV(src, 'elixirShadow') + (o.steal ?? 0) + (src === hero ? relicSteal(srcMods, tgt) : 0)
    if (o.drain) steal *= 1 + (srcMods?.lifeDrainPct ?? 0)
    if (steal > 0) heal(sim, src, dealt * steal, dealt * steal < src.s.maxHp * 0.02)
    if (src === hero && crit) {
      // Blade of the Unbound: a crit takes a second off every cooldown
      // (at most a few times a second, or one cleave would reset everything).
      const cut = srcMods?.critCooldown ?? 0
      if (cut > 0 && (src.icd.critCd ?? 0) <= 0) {
        src.icd.critCd = 0.3
        for (let i = 0; i < sim.hero.cd.length; i++) sim.hero.cd[i] = Math.max(0, sim.hero.cd[i]! - cut)
      }
      // Pyromaniac: a critical fire spell shortens the fire cooldowns.
      const pyro = srcMods?.pyromaniac ?? 0
      if (pyro > 0 && o.spell && o.skill && SKILL_BY_ID[o.skill]?.fire && (src.icd.pyro ?? 0) <= 0) {
        src.icd.pyro = 0.3
        for (let i = 0; i < sim.hero.cd.length; i++) {
          if (SKILL_BY_ID[sim.hero.skills[i] ?? '']?.fire) sim.hero.cd[i] = Math.max(0, sim.hero.cd[i]! - pyro)
        }
      }
    }
  }

  if (killed) kill(sim, tgt, src)
  return dealt
}

/** Seconds a hero brought back by Second wind cannot be hurt. */
export const REVIVE_GUARD = 2
/** Share of full health a revived hero gets up with. */
export const REVIVE_HP = 0.5
/** The most of the hero's health one enemy blow takes in a story zone (#playtest-weakspots #2), a charged blow's own, and how many
 *  levels under the zone's the hero may be and still have the ceiling. */
export const HIT_CAP = 0.2
export const HIT_CAP_CHARGED = 0.3
export const HIT_CAP_UNDER = 1
/** #playtest-weakspots #2: what a revive calms. Every blow winding up this close (metres) is dropped with its warning, a running
 *  charge stops, and no boss starts a new move for a moment past the guard; a foe's fire on the ground this close goes out. */
export const REVIVE_CALM_R = 12
export const REVIVE_FIELD_R = 6

/** Got up again: no blow already on its way can land on him. The wind-ups near him are dropped (their warnings fade with them). */
const calmAround = (sim: Sim, u: Unit): void => {
  for (const e of sim.units) {
    if (!e.alive || e.team !== 1 || Math.hypot(e.x - u.x, e.z - u.z) > REVIVE_CALM_R) continue
    if (e.action && !e.action.done) e.action = null
    const b = e.boss
    if (b) {
      if (b.mode === 'charge') { b.mode = ''; b.modeT = 0; b.carry = 0 }
      b.next = Math.max(b.next, REVIVE_GUARD + 0.5)
    }
    e.aiT = Math.max(e.aiT, REVIVE_GUARD * 0.5)
  }
  sim.dangers = sim.dangers.filter(d => Math.hypot(d.x - u.x, d.z - u.z) > REVIVE_CALM_R)
  for (const p of sim.projectiles) if (p.active && p.team === 1) p.active = false
  for (const f of sim.fields) if (f.active && f.team === 1 && Math.hypot(f.x - u.x, f.z - u.z) < REVIVE_FIELD_R + f.r) f.active = false
}
/** The second revive of the Goblin Hollows (the one a video pays for) also brings flasks: this many health potions and mana potions. */
export const REVIVE_GIFT = { health: 2, mana: 1 } as const

/** Flasks for a hero got back up by a video: they are his from now on (the belt grows to hold them). */
export const giveReviveFlasks = (sim: Sim): void => {
  const h = sim.hero
  h.potions += REVIVE_GIFT.health
  h.potionsMax = Math.max(h.potionsMax, h.potions)
  h.manaPotions += REVIVE_GIFT.mana
  h.manaPotionsMax = Math.max(h.manaPotionsMax, h.manaPotions)
}

/**
 * Second wind (roadmap #18): the fallen hero gets up — half health, mana as it
 * was, two seconds no blow can land, and a shove that clears the ring around
 * him so the same pack cannot finish him in the same instant. Only undoes a
 * defeat; anything else is left alone.
 */
export const reviveHero = (sim: Sim): boolean => {
  const u = sim.hero.unit
  if (sim.ended !== 'defeat' || u.alive) return false
  sim.ended = ''
  sim.endedT = 0
  sim.hero.falls = (sim.hero.falls ?? 0) + 1
  u.alive = true
  u.hp = Math.max(1, Math.round(u.s.maxHp * REVIVE_HP))
  u.deadT = 0
  u.anim = 'idle'
  u.animT = 0
  u.flinch = 0
  sim.hero.order = { kind: 'none', targetId: 0, x: u.x, z: u.z }
  applyStatus(sim, u, 'invulnerable', REVIVE_GUARD, 1, u)
  calmAround(sim, u)
  for (const t of sim.inCircle(1, u.x, u.z, 4.5, [])) knockback(t, u.x, u.z, 7)
  sim.emit({ t: 'fx', id: 'fatalSave', x: u.x, z: u.z, unit: u.id, color: '#ffd84a' })
  return true
}

/** A unit dies: rewards, death effects, and the body left to fade. */
export const kill = (sim: Sim, u: Unit, by: Unit | null): void => {
  if (!u.alive) return
  const hh = sim.hero
  // Wildfire (#95): a burning enemy's flames leap to its neighbours as it falls.
  const reach = hh?.unit.s.mods.wildfire ?? 0
  const burn = reach > 0 && u.team === 1 ? findStatus(u, 'burn') : undefined
  if (burn && hh) {
    for (const e of sim.units) {
      if (e === u || !e.alive || e.team !== 1 || e.rank === 'npc' || Math.hypot(e.x - u.x, e.z - u.z) > reach) continue
      applyStatus(sim, e, 'burn', SKILL_BY_ID.wildfire?.p.dur ?? 3, burn.v * burn.n, hh.unit, { quiet: true })
      sim.emit({ t: 'fx', id: 'dash', x: u.x, z: u.z, x2: e.x, z2: e.z, color: '#ff8a2a' })
    }
  }
  // Loyal Hearts (#95): a minion that falls for her heals her.
  const loyal = hh?.unit.s.mods.loyalty ?? 0
  if (loyal > 0 && hh && u.rank === 'minion' && u.ownerId === hh.unit.id && hh.unit.alive) {
    heal(sim, hh.unit, hh.unit.s.maxHp * loyal)
    sim.emit({ t: 'fx', id: 'heal', x: hh.unit.x, z: hh.unit.z, unit: hh.unit.id, color: '#ffd84a' })
  }
  // A boss's last words.
  const last = u.rank === 'boss' ? DEATH_BARKS[u.kind] : undefined
  if (last) sim.emit({ t: 'bark', unit: u.id, key: barkKey(last, 'death') })
  u.alive = false
  u.hp = 0
  u.deadT = 0
  u.action = null
  u.hasGoal = false
  u.statuses.length = 0
  u.shield = 0
  u.anim = 'dead'
  u.animT = 0
  const fell: SimEvent = { t: 'death', unit: u.id, x: u.x, z: u.z, kind: u.kind, rank: u.rank, team: u.team }
  sim.emit(fell)
  // A boss whose decision is open goes down on its knee instead (#321).
  if (isSpared(sim, u)) fell.spared = spareBoss(sim, u)
  const h = sim.hero
  if (u === h?.unit) {
    // Who did it, for the play stats: an enemy by its rank; anything with no hand behind it (a trap, a lingering pool, a blast) is a hazard.
    const foe = by && by.team === 1 ? by : null
    h.downBy = { cause: !foe ? 'hazard' : foe.rank === 'boss' ? 'boss' : foe.rank === 'elite' || foe.champion ? 'elite' : 'foe', kind: foe?.kind ?? '' }
    if (!sim.ended) {
      sim.ended = 'defeat'
      sim.emit({ t: 'defeat' })
    } else if (sim.ended === 'victory' && !sim.leaving) {
      // Fallen to a side pack after the zone was won: the win stands. He
      // leaves with what he collected, as if he had pressed Leave.
      sim.leaving = true
      sim.leaveAt = sim.time
      // The longer beat: his fall, and the finale's chest if it was still shut, are seen.
      sim.leaveOpened = true
    }
    return
  }
  if (u.team !== 1) return
  const def = ENEMY_BY_ID[u.kind]
  // Summoned adds are worth nothing: a necromancer must not be a gold mine.
  const summoned = u.ownerId !== 0
  if (def && h && !summoned) {
    // A champion pays like several of its kind: the reward for a fight nobody had to take.
    // The first level's goblin rush (#277) pays in a level-up when beaten, and its coins are the old pair's, split seven ways.
    const mul = RANK_REWARD[u.rank] * def.reward * (u.champion ? CHAMPION_REWARD : 1) * (u.rush ? RUSH_REWARD : 1)
    const cha = h.unit.s.power.cha
    // An invaded zone pays the afterplay's multiplier (`sim.xpMul`, §2.1).
    // The chest thief (`sim/thief.ts`) pays in the chest he carried, nothing more.
    const xp = u.rush || u.thief ? 0 : firstXp(sim, u, Math.round(killXp(u.level, mul, h.level) * (h.rested > 0 ? RESTED_XP : 1) * sim.xpMul))
    // The Ashen Syndicate's blessing (+5 standing, #15): more gold from every kill.
    const blessing = h.build.blessings?.includes('syndicate') ? 1 + BLESSING.syndicate.goldPct : 1
    // The difficulty setting pays on top: Easy a tenth less, Hard 30% more (`data/difficulty.ts`).
    // The wagon chase's bandits (#260) carry nothing: the trader's purse is the whole reward, and a skip pays nothing.
    const gold = sim.chase || u.thief ? 0 : Math.round(killGold(u.level, mul) * rewardBonus(cha) * blessing * coinMulFor(sim.difficulty) * (0.8 + sim.rng() * 0.4))
    h.kills++
    h.killKinds[u.kind] = (h.killKinds[u.kind] ?? 0) + 1
    grantXp(sim, xp)
    h.gold += gold
    let item = ''
    // A branch boss pays in its chest: it drops like an elite, never the
    // finale's promised piece.
    const finaleBoss = u.rank === 'boss' && !def.branch
    // An afterplay boss (an invaded finale) leaves its own pair (`relics.ts`), not one roll.
    const after = finaleBoss && sim.invaded && !!sim.dropTable.after?.length
    const spoils = after ? afterBossSpoils(sim, u) : []
    // In an invaded zone a tenth of the pieces come as Infernal twins (same dice: the pick is hashed).
    const infernal = !finaleBoss && dropsInfernal(sim, u)
    const table = after ? [] : finaleBoss ? sim.dropTable.boss : infernal ? sim.dropTable.infernal! : sim.dropTable.mob
    const baseChance = finaleBoss ? 1 : u.rank === 'elite' || u.rank === 'boss' ? 0.3 : u.rank === 'weak' ? 0.015 : 0.05
    const chance = infernal ? Math.min(1, baseChance * INVADED_DROP_MUL) : baseChance
    if (!def?.noItem && table.length && (finaleBoss || sim.dropTable.mob.length) && sim.rng() < chance) {
      // Something the hero does not own yet, if there is one.
      const fresh = table.filter(id => !sim.owned.has(id) && !h.items.includes(id))
      const pool = fresh.length ? fresh : finaleBoss ? [] : table
      if (pool.length) {
        item = pool[Math.floor(sim.rng() * pool.length)]!
        h.items.push(item)
      }
    }
    sim.emit({ t: 'loot', x: u.x, z: u.z, gold, item: item || (spoils[0] ?? '') })
    for (const id of spoils.slice(1)) sim.emit({ t: 'loot', x: u.x, z: u.z, gold: 0, item: id })
  }
  // A demon slain in an invaded zone leaves its Demonglass (afterplay §2.4).
  if (h && !summoned) demonGlass(sim, u)
  if (def?.deathBlast && by) {
    const b = def.deathBlast
    sim.emit({ t: 'fx', id: 'blast', x: u.x, z: u.z, r: b.r, color: def.color })
    const near = sim.inCircle(0, u.x, u.z, b.r, scratch)
    for (const t of near) dealDamage(sim, null, t, u.s.baseDmg * b.dmg, { type: b.type, canCrit: false })
  }
  // A hydra spawn splits once: smaller pieces of itself, worth nothing (summons), already in the fight.
  if (def?.split && !u.split) {
    for (let i = 0; i < def.split.count; i++) {
      const ang = (i / def.split.count) * Math.PI * 2 + u.facing
      const m = spawnEnemy(sim, u.kind, u.x + Math.cos(ang) * 0.9, u.z + Math.sin(ang) * 0.9, u.group, u)
      if (!m) continue
      m.split = true
      m.s.maxHp *= def.split.hp
      m.hp = m.s.maxHp
      m.targetId = by?.id ?? 0
      sim.emit({ t: 'fx', id: 'summon', x: m.x, z: m.z, color: def.color })
    }
  }
  // Restless Souls (#95): a foe beaten by the hero or his own may rise as his spirit.
  const rise = h ? (h.unit.s.mods.soulRise ?? 0) : 0
  if (rise > 0 && h && by && (by === h.unit || by.ownerId === h.unit.id) && sim.rng() < rise) spawnSpirit(sim, u, SOUL_RISE_LIFE)
}

const scratch: Unit[] = []

/** Bank XP for the hero and level them up on the spot. */
export const grantXp = (sim: Sim, amount: number): void => {
  const h = sim.hero
  if (!h || amount <= 0) return
  h.xp += amount
  // The opening fight banks its level-up for the result screen (`holdLevelUp`).
  if (sim.holdLevelUp) {
    // Banked whole (not capped at the bar): the boss's waking pays it out, level and the rest of the bar, so a first-timer meets the boss at level 2 with what he earned in hand.
    h.xpInto += amount
    sim.emit({ t: 'xp', amount })
    return
  }
  const r = addXp(h.level, h.xpInto, amount, h.build.levelCap)
  h.xpInto = r.xp
  sim.emit({ t: 'xp', amount })
  if (r.gained > 0) {
    h.level = r.level
    sim.emit({ t: 'levelUp', level: r.level })
    // A level-up is a breather: back to full, with a burst of light.
    h.unit.hp = h.unit.s.maxHp
    h.unit.mana = h.unit.s.maxMana
    // And the hero says so (his voice: `dlg.bark.hero.levelUp.1`, "I got stronger!").
    if (h.unit.alive) sim.emit({ t: 'bark', unit: h.unit.id, key: LEVEL_UP_LINE })
  }
}

/** What the hero says on a level gained (a bubble and his voice, both sexes). */
export const LEVEL_UP_LINE = 'dlg.bark.hero.levelUp.1'

/** Tick every unit's statuses: clocks, damage over time, regeneration. */
export const stepStatuses = (sim: Sim, u: Unit, dt: number): void => {
  const st = u.statuses
  for (let i = st.length - 1; i >= 0; i--) {
    const s = st[i]!
    s.t -= dt
    if (s.id === 'burn' || s.id === 'poison' || s.id === 'bleed' || s.id === 'delayed') {
      s.tick = (s.tick ?? 0.5) - dt
      if (s.tick <= 0) {
        s.tick += 0.5
        const src = sim.live(s.src) ?? null
        const type: DamageType = s.type ?? (s.id === 'burn' ? 'fire' : s.id === 'poison' ? 'poison' : s.id === 'bleed' ? 'physical' : 'true')
        dealDamage(sim, src, u, s.v * s.n * 0.5, { type, dot: true, canCrit: false, echo: s.id === 'delayed' })
        if (!u.alive) return
      }
    } else if (s.id === 'regen' || s.id === 'elixirVigor') {
      heal(sim, u, u.s.maxHp * s.v * dt, true)
    }
    if (s.t <= 0) {
      st.splice(i, 1)
      if (s.id === 'overheat') sim.emit({ t: 'overheat', on: false })
    }
  }
  if (u.shieldT > 0) {
    u.shieldT -= dt
    if (u.shieldT <= 0) u.shield = 0
  }
  for (const k in u.icd) if (u.icd[k]! > 0) u.icd[k]! -= dt
  if (u.s.hpRegen > 0 && u.hp < u.s.maxHp) u.hp = Math.min(u.s.maxHp, u.hp + u.s.hpRegen * dt)
  if (u.s.manaRegen > 0 && u.mana < u.s.maxMana) u.mana = Math.min(u.s.maxMana, u.mana + u.s.manaRegen * dt)
}
