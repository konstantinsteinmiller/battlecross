import type { Attr, AttrBlock } from './attributes'
import type { Mods } from './mods'
import { skillPrice } from './progression'

/**
 * ─── Classes and skills (GDD §5) ─────────────────────────────────────────────
 *
 * Eight classes, six skills each, exactly as the GDD tables them: level and
 * attribute requirements, cooldowns and every percentage. The numbers live in
 * `p` (parameters), which serves two readers: the sim (`sim/heroSkills.ts`
 * reads `p.dmg`, `p.stun`…) and the tooltips (the i18n description of a skill
 * interpolates the same values, so a balance change never leaves a stale
 * number in 39 languages).
 *
 * What the GDD leaves open is filled here and marked: mana costs (the GDD
 * names mana as a resource but tables none), cast ranges and radii.
 */

export type BaseClassId = 'aegis' | 'shadow' | 'pyro' | 'sovereign' | 'chrono' | 'blood' | 'aether' | 'geo'
  // The secret four (#86), each found through its master's test in Silverbridge
  | 'windrunner' | 'frostwarden' | 'lightbringer' | 'beastcaller'
  // The four of #95, taught openly in Silverbridge
  | 'elementalist' | 'soulwarden' | 'ironmonk' | 'bard'
/** The four prestige classes (afterplay §10, phase 10): hybrids of two parents, earned by a trial. */
export type PrestigeId = 'demonhunter' | 'dragoon' | 'hexsmith' | 'tidecaller'
export type ClassId = BaseClassId | PrestigeId

/** The classes in play, in the skills page's order. A new class joins the
 *  list in the phase that gives it its skills (#86, #95). The prestige four
 *  are kept apart (`PRESTIGE_IDS`): three skills each, no capstone. */
export const CLASS_IDS: readonly BaseClassId[] = [
  'aegis', 'shadow', 'pyro', 'sovereign', 'chrono', 'blood', 'aether', 'geo',
  'windrunner', 'frostwarden', 'lightbringer', 'beastcaller',
  'elementalist', 'soulwarden', 'ironmonk', 'bard'
]
export const PRESTIGE_IDS: readonly PrestigeId[] = ['demonhunter', 'dragoon', 'hexsmith', 'tidecaller']
/** All twenty. */
export const ALL_CLASS_IDS: readonly ClassId[] = [...CLASS_IDS, ...PRESTIGE_IDS]
export const isPrestige = (cls: string): cls is PrestigeId => (PRESTIGE_IDS as readonly string[]).includes(cls)

/** How a skill is aimed. */
export type TargetMode =
  /** Needs an enemy: the locked one, else the nearest in range. */
  | 'enemy'
  /** A point on the ground: where the button was dragged to, else the target's feet. */
  | 'ground'
  /** No aim: around or on the hero. */
  | 'self'
  /** A direction from the hero: toward the drag point, else the target. */
  | 'dir'

export interface SkillDef {
  id: string
  cls: ClassId
  kind: 'active' | 'passive'
  /** Level requirement. */
  level: number
  /** The GDD level the trainer price is reckoned from (before the level cut). */
  priceLevel: number
  /** Attribute thresholds. */
  req: Partial<AttrBlock>
  /** Seconds. 0 for a passive. */
  cd: number
  /** Mana cost. */
  mana: number
  /** Cost in % of CURRENT health (Blood Alchemist). */
  hpCost?: number
  /** Heat generated, 0..100 (Aether-Tech). */
  heat?: number
  target: TargetMode
  /** Cast range in metres (0: self). The hero walks into range first. */
  range: number
  /** Area radius in metres, for the aim preview. */
  radius?: number
  /** Wind-up before the effect lands, seconds. */
  cast: number
  /** The attribute its damage scales with (the tooltip's colour). */
  scales: Attr
  /** Passive modifiers (see `data/mods.ts`). */
  mods?: Mods
  /** The table's numbers. Percentages are whole numbers (120 = 120 %). */
  p: Record<string, number>
  /** Signature colour (icon frame, VFX tint). */
  color: string
  /** Fire skills: Pyromaniac shortens their cooldowns. */
  fire?: boolean
  /** A capstone (afterplay §2.3): the skill whose effect it runs, with its own numbers. */
  capstone?: string
  /** An endgame skill (#168): taught from level 30 on, but only once the demon king has fallen. */
  endgame?: boolean
}

export interface ClassDef {
  id: ClassId
  /** The faction that teaches it (reputation discounts its trainer). */
  faction: 'order' | 'syndicate' | 'circle' | 'none'
  color: string
  /** GDD §5: a reimagined classic or a novel archetype. */
  novel: boolean
  /** Share of a skill's table mana cost this class pays (#129). Mana recovery grows
   *  with Intelligence, so a class that does not scale with it pays less. */
  manaCost: number
  /** A prestige class (afterplay §10): the two classes it is born of. */
  parents?: readonly [BaseClassId, BaseClassId]
}

export const CLASSES: Record<ClassId, ClassDef> = {
  aegis: { id: 'aegis', faction: 'order', color: '#ffd84a', novel: false, manaCost: 0.6 },
  shadow: { id: 'shadow', faction: 'syndicate', color: '#9c7bff', novel: false, manaCost: 0.6 },
  pyro: { id: 'pyro', faction: 'circle', color: '#ff7a3a', novel: false, manaCost: 1 },
  sovereign: { id: 'sovereign', faction: 'order', color: '#ffb04a', novel: false, manaCost: 0.6 },
  chrono: { id: 'chrono', faction: 'circle', color: '#5fd8ff', novel: true, manaCost: 1 },
  blood: { id: 'blood', faction: 'syndicate', color: '#ff4a6a', novel: true, manaCost: 0.8 },
  aether: { id: 'aether', faction: 'circle', color: '#4ff0c8', novel: true, manaCost: 0.6 },
  geo: { id: 'geo', faction: 'none', color: '#c79a5a', novel: true, manaCost: 0.6 },
  windrunner: { id: 'windrunner', faction: 'none', color: '#c4f05a', novel: true, manaCost: 0.6 },
  frostwarden: { id: 'frostwarden', faction: 'circle', color: '#a8d8ff', novel: true, manaCost: 0.8 },
  lightbringer: { id: 'lightbringer', faction: 'order', color: '#ffa8c8', novel: true, manaCost: 0.8 },
  beastcaller: { id: 'beastcaller', faction: 'none', color: '#4fb85a', novel: true, manaCost: 0.6 },
  elementalist: { id: 'elementalist', faction: 'circle', color: '#e86bff', novel: true, manaCost: 1 },
  soulwarden: { id: 'soulwarden', faction: 'none', color: '#7f9cff', novel: true, manaCost: 1 },
  ironmonk: { id: 'ironmonk', faction: 'order', color: '#5fd08a', novel: true, manaCost: 0.6 },
  bard: { id: 'bard', faction: 'syndicate', color: '#ff8ad8', novel: true, manaCost: 0.6 },
  demonhunter: { id: 'demonhunter', faction: 'none', color: '#d8c8ff', novel: true, manaCost: 0.6, parents: ['shadow', 'lightbringer'] },
  dragoon: { id: 'dragoon', faction: 'none', color: '#5fb8ff', novel: true, manaCost: 0.6, parents: ['windrunner', 'aegis'] },
  hexsmith: { id: 'hexsmith', faction: 'none', color: '#b85a3a', novel: true, manaCost: 0.6, parents: ['aether', 'blood'] },
  tidecaller: { id: 'tidecaller', faction: 'none', color: '#3ad8c8', novel: true, manaCost: 0.8, parents: ['frostwarden', 'elementalist'] }
}

/**
 * Level bars run ~30% below the GDD tables so a one-stat build reaches its
 * whole kit before the final challenges. The tables below keep the GDD values.
 */
export const SKILL_LEVEL_SCALE = 0.7
const lvl = (gddLevel: number): number => Math.max(1, Math.round(gddLevel * SKILL_LEVEL_SCALE))

const A = (
  id: string, cls: ClassId, level: number, req: Partial<AttrBlock>, cd: number, mana: number,
  target: TargetMode, range: number, scales: Attr, p: Record<string, number>, extra: Partial<SkillDef> = {}
): SkillDef => ({
  id, cls, kind: 'active', level: lvl(level), priceLevel: level, req, cd, mana: Math.max(1, Math.round(mana * CLASSES[cls].manaCost)), target, range, cast: 0.22, scales, p, color: CLASSES[cls].color, ...extra
})

const P = (
  id: string, cls: ClassId, level: number, req: Partial<AttrBlock>, scales: Attr, mods: Mods, p: Record<string, number>
): SkillDef => ({
  id, cls, kind: 'passive', level: lvl(level), priceLevel: level, req, cd: 0, mana: 0, target: 'self', range: 0, cast: 0, scales, mods, p, color: CLASSES[cls].color
})

/** Melee reach of a targeted strike (metres, centre to centre past the radii). */
const MELEE = 2.4

export const SKILLS: readonly SkillDef[] = [
  // ── 5.1 Aegis Knight ──────────────────────────────────────────────────────
  A('shieldSlam', 'aegis', 1, { str: 5 }, 6, 8, 'enemy', MELEE, 'str', { dmg: 120, stun: 2 }),
  P('aegisAura', 'aegis', 3, { str: 8, end: 6 }, 'end', { armorPct: 0.2, physReduction: 0.1 }, { armor: 20, reduce: 10 }),
  A('radiantStrike', 'aegis', 5, { str: 10, int: 8 }, 8, 12, 'enemy', MELEE, 'str', { dmg: 180, heal: 30 }),
  P('fortitude', 'aegis', 8, { end: 12 }, 'end', { fortitude: 0.2 }, { hit: 15, shield: 20, dur: 5, icd: 20 }),
  A('shieldThrow', 'aegis', 10, { str: 15, end: 10 }, 9, 12, 'enemy', 10, 'str', { dmg: 100, bounces: 3, jump: 6, weak: 25, dur: 4 }, { cast: 0.2 }),
  A('tauntingCry', 'aegis', 12, { str: 16, end: 14 }, 15, 14, 'self', 0, 'end', { dur: 5, def: 40, radius: 8 }, { radius: 8, cast: 0.3 }),
  A('shieldShove', 'aegis', 14, { str: 18, end: 14 }, 10, 12, 'dir', 5, 'str', { dmg: 150, cone: 100 }, { radius: 5, cast: 0.12 }),
  A('holyChains', 'aegis', 17, { end: 22, str: 16 }, 16, 18, 'self', 0, 'end', { dmg: 120, radius: 7, slow: 30, dur: 2 }, { radius: 7, cast: 0.3 }),
  A('holyBastion', 'aegis', 20, { str: 25, end: 20 }, 45, 30, 'self', 0, 'end', { dur: 4, reflect: 50 }, { cast: 0.15 }),
  P('bulwark', 'aegis', 23, { end: 28, str: 20 }, 'end', { block: 0.15, reflectOnBlock: 50 }, { block: 15, back: 50 }),
  A('retribution', 'aegis', 27, { str: 33, end: 26 }, 40, 35, 'self', 0, 'str', { dur: 4, def: 50, radius: 8, dmg: 300, back: 150, cap: 600 }, { radius: 8, cast: 0.3 }),
  P('unbreakable', 'aegis', 29, { end: 35, str: 26 }, 'end', { lastStand: 0.25 }, { hp: 30, reduce: 25 }),
  // ── 5.2 Shadowblade ───────────────────────────────────────────────────────
  A('shadowstep', 'shadow', 1, { dex: 5 }, 5, 8, 'enemy', 9, 'dex', { dmg: 150 }, { cast: 0.08 }),
  P('lethality', 'shadow', 3, { dex: 8, skl: 6 }, 'dex', { critChance: 0.15, critDamage: 0.3 }, { crit: 15, critDmg: 30 }),
  A('starFan', 'shadow', 4, { dex: 9 }, 5, 7, 'dir', 10, 'dex', { stars: 3, dmg: 70, spread: 30 }, { cast: 0.12 }),
  A('venomousBlade', 'shadow', 6, { dex: 12 }, 10, 10, 'self', 0, 'dex', { dur: 8, poison: 40, over: 4, stacks: 5 }, { cast: 0.15 }),
  P('evasion', 'shadow', 9, { dex: 15 }, 'dex', { dodge: 0.2, evasionHaste: 0.3 }, { dodge: 20, haste: 30, dur: 2 }),
  A('grapplingHook', 'shadow', 11, { dex: 16, skl: 10 }, 10, 10, 'enemy', 11, 'dex', { dmg: 110, slow: 40, dur: 3 }, { cast: 0.15 }),
  A('smokeBomb', 'shadow', 14, { dex: 18, skl: 12 }, 20, 14, 'self', 0, 'dex', { dur: 4, bonus: 100 }, { cast: 0.1 }),
  P('silentStrike', 'shadow', 16, { dex: 21, skl: 14 }, 'dex', { backstab: 0.35, stealthy: 0.3 }, { backstab: 35, notice: 30 }),
  A('shadowMark', 'shadow', 18, { dex: 23, skl: 16 }, 14, 12, 'enemy', 12, 'dex', { vuln: 25, bonus: 50, dur: 6 }, { cast: 0.1 }),
  A('danceOfBlades', 'shadow', 22, { dex: 28, skl: 22 }, 35, 30, 'self', 0, 'dex', { hits: 8, dmg: 300, dur: 1.5, radius: 10 }, { radius: 10, cast: 0.1 }),
  P('bladeRhythm', 'shadow', 25, { dex: 30, skl: 24 }, 'skl', { critCooldown: 0.5, attackSpeed: 0.1 }, { cut: 0.5, speed: 10 }),
  A('nightshadeMist', 'shadow', 28, { dex: 34, skl: 28 }, 30, 32, 'ground', 10, 'dex', { dmg: 400, dur: 6, radius: 4.5, confuse: 2.5 }, { radius: 4.5, cast: 0.25 }),
  // ── 5.3 Pyromancer ────────────────────────────────────────────────────────
  A('fireball', 'pyro', 1, { int: 5 }, 3, 7, 'enemy', 11, 'int', { dmg: 140, radius: 2.2, burn: 40, burnDur: 4 }, { radius: 2.2, fire: true }),
  P('cauterize', 'pyro', 4, { int: 9 }, 'int', { cauterize: 0.15 }, { reduce: 15 }),
  A('flamePillar', 'pyro', 7, { int: 13 }, 10, 14, 'ground', 10, 'int', { dmg: 220, dur: 3, radius: 2.2, airborne: 1 }, { radius: 2.2, fire: true }),
  A('firecracker', 'pyro', 9, { int: 15 }, 7, 10, 'enemy', 11, 'int', { dmg: 190, delay: 2, radius: 3, burn: 40, burnDur: 4 }, { radius: 3, fire: true }),
  P('pyromaniac', 'pyro', 11, { int: 17, skl: 10 }, 'int', { pyromaniac: 1.5 }, { cut: 1.5 }),
  A('fanTheFlames', 'pyro', 13, { int: 18, skl: 8 }, 14, 14, 'self', 0, 'int', { pct: 50, radius: 8, push: 3 }, { radius: 8, fire: true, cast: 0.2 }),
  A('combustion', 'pyro', 16, { int: 22 }, 16, 18, 'self', 0, 'int', { pct: 100, radius: 9, blast: 2.5 }, { radius: 9, fire: true, cast: 0.3 }),
  A('ringOfFire', 'pyro', 19, { int: 24, skl: 12 }, 20, 22, 'ground', 10, 'int', { dmg: 260, dur: 5, radius: 4.5, flames: 10, slow: 30 }, { radius: 4.5, fire: true, cast: 0.3 }),
  P('everflame', 'pyro', 21, { int: 26 }, 'int', { igniteBonus: 0.3, spellCrit: 0.05 }, { burn: 30, crit: 5 }),
  A('cataclysm', 'pyro', 24, { int: 30 }, 40, 40, 'self', 0, 'int', { dmg: 450, dur: 6, meteors: 12, radius: 3 }, { radius: 14, fire: true, cast: 0.5 }),
  P('wildfire', 'pyro', 26, { int: 32, skl: 18 }, 'int', { wildfire: 3.5 }, { radius: 3.5, dur: 3 }),
  A('phoenixFlight', 'pyro', 29, { int: 36 }, 45, 40, 'ground', 12, 'int', { dmg: 480, radius: 4, burn: 60, burnDur: 5, regen: 4, dur: 5 }, { radius: 4, fire: true, cast: 0.3 }),
  // ── 5.4 Grand Sovereign ───────────────────────────────────────────────────
  A('royalGuard', 'sovereign', 1, { cha: 5 }, 12, 12, 'self', 0, 'cha', { dmg: 50, max: 2 }, { cast: 0.3 }),
  P('inspiringPresence', 'sovereign', 3, { cha: 8 }, 'cha', { minionAttackSpeed: 0.25, minionHp: 0.2 }, { speed: 25, hp: 20 }),
  A('commandFocus', 'sovereign', 6, { cha: 11 }, 6, 6, 'enemy', 14, 'cha', { dur: 4, move: 100, atk: 50 }, { cast: 0.1 }),
  A('callArchers', 'sovereign', 8, { cha: 13 }, 12, 12, 'self', 0, 'cha', { dmg: 55, max: 2 }, { cast: 0.3 }),
  P('sovereignsTribute', 'sovereign', 10, { cha: 15, end: 10 }, 'cha', { tribute: 0.15 }, { share: 15 }),
  A('royalRally', 'sovereign', 12, { cha: 17, end: 10 }, 18, 16, 'self', 0, 'cha', { heal: 35, def: 40, dur: 6, radius: 2.2 }, { cast: 0.25 }),
  A('bannerOfVictory', 'sovereign', 15, { cha: 20 }, 22, 20, 'ground', 8, 'cha', { dmg: 35, regen: 5, dur: 10, radius: 5 }, { radius: 5 }),
  P('warMarshal', 'sovereign', 18, { cha: 23 }, 'cha', { minionDamage: 0.3 }, { dmg: 30 }),
  A('royalDecree', 'sovereign', 20, { cha: 25, end: 14 }, 24, 22, 'self', 0, 'cha', { stun: 1.5, vuln: 25, dur: 6, radius: 7 }, { radius: 7, cast: 0.35 }),
  P('loyalHearts', 'sovereign', 23, { cha: 28, end: 18 }, 'cha', { loyalty: 0.06 }, { heal: 6 }),
  A('armyOfTheRealm', 'sovereign', 25, { cha: 30 }, 50, 40, 'self', 0, 'cha', { archers: 2, guards: 2, mages: 1, dur: 20 }, { cast: 0.5 }),
  A('summonChampion', 'sovereign', 29, { cha: 36 }, 60, 45, 'self', 0, 'cha', { dmg: 140, hp: 150, dur: 25 }, { cast: 0.5 }),
  // ── 5.5 Chrono-Weaver ─────────────────────────────────────────────────────
  A('temporalStasis', 'chrono', 1, { int: 5, skl: 5 }, 10, 10, 'enemy', 10, 'int', { dur: 3.5 }),
  A('echoBolt', 'chrono', 2, { int: 7 }, 4, 7, 'enemy', 11, 'int', { dmg: 100, echo: 60, delay: 1.5 }, { cast: 0.15 }),
  A('hasteField', 'chrono', 4, { skl: 9, int: 7 }, 14, 12, 'self', 0, 'skl', { dur: 6, move: 40, speed: 30, radius: 4 }, { radius: 4 }),
  P('foresight', 'chrono', 6, { skl: 11, int: 8 }, 'skl', { dodge: 0.1, cdr: 0.08 }, { dodge: 10, cdr: 8 }),
  P('timeDistort', 'chrono', 8, { int: 13, skl: 11 }, 'int', { timeDistort: 0.3 }, { share: 30, over: 6 }),
  A('timeBubble', 'chrono', 10, { int: 15, skl: 12 }, 14, 16, 'ground', 10, 'int', { dmg: 80, slow: 50, dur: 5, radius: 3.5 }, { radius: 3.5 }),
  A('paradoxShift', 'chrono', 13, { int: 18, skl: 14 }, 18, 16, 'enemy', 12, 'int', { dmg: 160, confuse: 3, radius: 4 }, { radius: 4, cast: 0.12 }),
  A('timeLoop', 'chrono', 16, { int: 21, skl: 17 }, 16, 18, 'enemy', 11, 'int', { dmg: 140, echo: 50, dur: 3 }, { cast: 0.15 }),
  P('entropy', 'chrono', 18, { skl: 24, int: 18 }, 'skl', { entropy: 0.03 }, { cdr: 3, stacks: 10 }),
  P('frozenMoment', 'chrono', 22, { skl: 27, int: 22 }, 'skl', { freezeOnHit: 0.12 }, { chance: 12, dur: 1.5 }),
  A('chronoRewind', 'chrono', 25, { int: 30, skl: 25 }, 40, 0, 'self', 0, 'int', { back: 4 }, { cast: 0.05 }),
  A('timeStop', 'chrono', 28, { int: 34, skl: 28 }, 60, 45, 'self', 0, 'int', { dmg: 400, dur: 3, radius: 12 }, { radius: 12, cast: 0.5 }),
  // ── 5.6 Blood Alchemist ───────────────────────────────────────────────────
  A('sanguineFlask', 'blood', 1, { end: 5 }, 4, 0, 'ground', 9, 'end', { hp: 10, dmg: 160, shred: 15, shredDur: 5, radius: 2.5 }, { hpCost: 10, radius: 2.5 }),
  P('bloodTransmutation', 'blood', 4, { end: 8, int: 7 }, 'end', { bloodToMana: 0.1 }, { share: 10 }),
  A('essenceWard', 'blood', 5, { end: 10 }, 14, 0, 'self', 0, 'end', { hp: 15, shield: 200, dur: 6 }, { hpCost: 15, cast: 0.15 }),
  A('essenceHarvest', 'blood', 7, { end: 12, int: 10 }, 8, 10, 'self', 0, 'int', { dmg: 120, heal: 50, radius: 6 }, { radius: 6, cast: 0.3 }),
  P('vitalReserve', 'blood', 9, { end: 14 }, 'end', { maxHpPct: 0.12, hpRegen: 2 }, { hp: 12, regen: 2 }),
  A('enfeeblingTonic', 'blood', 11, { int: 15, end: 12 }, 9, 6, 'ground', 9, 'int', { hp: 8, dmg: 170, weak: 25, dur: 5, radius: 3 }, { hpCost: 8, radius: 3 }),
  P('hemophilia', 'blood', 12, { end: 16 }, 'end', { lifeDrainPct: 0.4, bleedHeal: 0.03 }, { drain: 40, heal: 3 }),
  A('homunculus', 'blood', 15, { end: 20, int: 14 }, 20, 10, 'ground', 5, 'end', { hp: 15, dur: 20, back: 50 }, { hpCost: 15, cast: 0.35 }),
  A('mutagenicRage', 'blood', 17, { end: 22, str: 16 }, 25, 0, 'self', 0, 'end', { hp: 25, speed: 60, steal: 20, move: 30, dur: 10 }, { hpCost: 25, cast: 0.25 }),
  P('adrenalCatalyst', 'blood', 20, { end: 25, str: 16 }, 'end', { lowHealthDamage: 0.3 }, { dmg: 30, low: 30 }),
  A('philosophersCrucible', 'blood', 24, { end: 30, int: 22 }, 45, 30, 'self', 0, 'int', { dmg: 200, dur: 8, radius: 4.5 }, { radius: 4.5, cast: 0.4 }),
  A('grandTransmutation', 'blood', 28, { end: 34, int: 28 }, 60, 45, 'self', 0, 'int', { pct: 25, cap: 600, heal: 40, radius: 10 }, { radius: 10, cast: 0.5 }),
  // ── 5.7 Aether-Tech ───────────────────────────────────────────────────────
  A('aetherPistol', 'aether', 1, { skl: 5 }, 2, 3, 'enemy', 12, 'skl', { dmg: 110, heat: 10 }, { heat: 10, cast: 0.1 }),
  A('deployTurret', 'aether', 4, { skl: 9, int: 6 }, 12, 14, 'ground', 6, 'skl', { dmg: 45, dur: 10, max: 2 }, { cast: 0.3 }),
  A('rocketJump', 'aether', 6, { skl: 11 }, 10, 6, 'ground', 7, 'skl', { dmg: 140, heat: 25, radius: 2.5 }, { heat: 25, radius: 2.5, cast: 0.15 }),
  A('ventHeat', 'aether', 8, { skl: 12 }, 10, 0, 'dir', 6.5, 'skl', { dmg: 250, cone: 60 }, { radius: 6.5, fire: true }),
  P('coolantLoop', 'aether', 10, { skl: 15 }, 'skl', { heatDissipation: 0.4, heatBuildCut: 0.15 }, { cool: 40, cut: 15 }),
  P('thermalOverload', 'aether', 13, { skl: 17, int: 12 }, 'skl', { overheatCrit: 1 }, { lock: 5, crit: 100 }),
  A('shockGrenade', 'aether', 15, { skl: 20, int: 14 }, 14, 12, 'ground', 10, 'skl', { dmg: 160, stun: 1.5, heat: 20, radius: 2.8 }, { heat: 20, radius: 2.8 }),
  P('precisionOptics', 'aether', 17, { skl: 22, int: 15 }, 'skl', { critChance: 0.08, pierce: 1 }, { crit: 8, pierce: 1 }),
  A('orbitalBeam', 'aether', 19, { skl: 24, int: 18 }, 30, 26, 'ground', 12, 'skl', { dmg: 400, dur: 4, radius: 2.6 }, { radius: 2.6, cast: 0.5 }),
  A('arcCoil', 'aether', 22, { skl: 28, int: 21 }, 8, 14, 'enemy', 10, 'skl', { dmg: 150, jumps: 4, chain: 5, heat: 15 }, { heat: 15, cast: 0.15 }),
  A('exoSuit', 'aether', 26, { skl: 32 }, 50, 35, 'self', 0, 'skl', { dur: 15, armor: 50, rocket: 120 }, { cast: 0.4 }),
  P('thermalPlating', 'aether', 29, { skl: 34, int: 26 }, 'skl', { heatArmor: 0.2 }, { heat: 50, reduce: 20 }),
  // ── 5.8 Geomancer ─────────────────────────────────────────────────────────
  A('stoneSpike', 'geo', 1, { str: 5, int: 5 }, 4, 7, 'enemy', 9, 'str', { dmg: 130, slow: 40, dur: 3 }),
  A('boulderRoll', 'geo', 3, { str: 8, int: 5 }, 7, 9, 'dir', 10, 'str', { dmg: 140, down: 0.8 }, { cast: 0.3 }),
  A('earthBarrier', 'geo', 5, { str: 10 }, 12, 12, 'ground', 8, 'str', { dur: 6, cells: 5 }, { radius: 3 }),
  P('bedrock', 'geo', 7, { str: 11, end: 8 }, 'str', { knockbackImmune: 1, maxHpPct: 0.08 }, { hp: 8 }),
  A('seismicShock', 'geo', 9, { str: 14, int: 10 }, 11, 14, 'self', 0, 'str', { dmg: 180, radius: 5.5, down: 1.5 }, { radius: 5.5, cast: 0.35 }),
  A('sinkhole', 'geo', 12, { str: 17, int: 12 }, 16, 16, 'ground', 9, 'str', { dmg: 220, dur: 2, radius: 3.5, slow: 40, down: 1.2 }, { radius: 3.5 }),
  P('earthenSkin', 'geo', 14, { str: 18, end: 14 }, 'str', { armorFromStr: 0.25, stunDurationCut: 0.5 }, { armor: 25, cut: 50 }),
  P('mountainBreaker', 'geo', 17, { str: 22, int: 16 }, 'str', { bossDamage: 0.2, armorPct: 0.1 }, { boss: 20, armor: 10 }),
  A('petrify', 'geo', 20, { int: 25, str: 20 }, 22, 18, 'enemy', 10, 'int', { dur: 5, vuln: 30 }),
  A('geodeShell', 'geo', 23, { str: 28, int: 22 }, 24, 22, 'self', 0, 'str', { shield: 30, dur: 6, dmg: 300, radius: 5 }, { radius: 5, cast: 0.2 }),
  A('tectonicRupture', 'geo', 26, { str: 30, int: 25 }, 40, 40, 'self', 0, 'str', { dmg: 500, dur: 5, rubble: 8 }, { radius: 16, cast: 0.6 }),
  P('crumble', 'geo', 29, { str: 34, int: 26 }, 'str', { crumble: 0.2 }, { dmg: 20 }),

  // ── Windrunner ────────────────────────────────────────────────────────────
  A('galeArrow', 'windrunner', 1, { dex: 5 }, 3, 6, 'enemy', 12, 'dex', { dmg: 105, push: 4 }, { cast: 0.15 }),
  P('fleetfoot', 'windrunner', 3, { dex: 8 }, 'dex', { moveSpeed: 0.1, dodge: 0.08 }, { move: 10, dodge: 8 }),
  A('zephyrDash', 'windrunner', 5, { dex: 10, skl: 6 }, 7, 8, 'dir', 7, 'dex', { dist: 7, move: 30, dur: 2 }, { cast: 0.06 }),
  A('piercingGale', 'windrunner', 7, { dex: 13 }, 9, 12, 'dir', 14, 'dex', { dmg: 135, slow: 35, dur: 2 }, { cast: 0.3 }),
  A('cycloneSnare', 'windrunner', 9, { skl: 13, dex: 11 }, 13, 14, 'ground', 11, 'skl', { dmg: 145, dur: 4, radius: 3 }, { radius: 3 }),
  P('keenEye', 'windrunner', 11, { skl: 16, dex: 12 }, 'skl', { critDamage: 0.25, pierce: 1 }, { critDmg: 25, pierce: 1 }),
  A('updraftLeap', 'windrunner', 13, { dex: 18, skl: 14 }, 15, 14, 'self', 0, 'dex', { dmg: 120, air: 1, radius: 4, leap: 6 }, { radius: 4, cast: 0.1 }),
  P('swiftDraw', 'windrunner', 16, { dex: 22 }, 'dex', { attackSpeed: 0.15, cdr: 0.05 }, { speed: 15, cdr: 5 }),
  A('arrowStorm', 'windrunner', 18, { skl: 24, dex: 18 }, 20, 22, 'ground', 12, 'skl', { dmg: 240, volleys: 8, dur: 2, radius: 3.5, slow: 30 }, { radius: 3.5, cast: 0.35 }),
  A('galeSpirits', 'windrunner', 21, { skl: 27, dex: 20 }, 30, 26, 'self', 0, 'skl', { dur: 8, shots: 10, dmg: 40, move: 25 }, { cast: 0.25 }),
  P('skyHunter', 'windrunner', 24, { dex: 30, skl: 24 }, 'dex', { bossDamage: 0.15, critChance: 0.06 }, { boss: 15, crit: 6 }),
  A('skyrender', 'windrunner', 28, { dex: 34, skl: 28 }, 45, 40, 'dir', 18, 'dex', { dmg: 440, air: 1.2, width: 1.6 }, { cast: 0.6 }),

  // ── Frostwarden ───────────────────────────────────────────────────────────
  A('frostCleave', 'frostwarden', 1, { str: 5 }, 4, 6, 'enemy', MELEE, 'str', { dmg: 155, slow: 30, dur: 2 }),
  A('rimeLance', 'frostwarden', 3, { int: 7, str: 5 }, 5, 8, 'enemy', 11, 'int', { dmg: 170, slow: 40, dur: 3 }, { cast: 0.18 }),
  P('wintersBite', 'frostwarden', 5, { str: 10 }, 'str', { chillOnHit: 0.25 }, { slow: 25, dur: 2 }),
  A('frostArmor', 'frostwarden', 7, { int: 12, str: 9 }, 14, 12, 'self', 0, 'int', { shield: 300, dur: 6, slow: 40, slowDur: 3, radius: 3.5 }, { radius: 3.5, cast: 0.2 }),
  A('glacialCharge', 'frostwarden', 9, { str: 14, int: 10 }, 11, 12, 'enemy', 9, 'str', { dmg: 220, freeze: 1.2, slow: 40, dur: 2 }, { cast: 0.1 }),
  P('frozenHeart', 'frostwarden', 11, { str: 15, end: 10 }, 'str', { maxHpPct: 0.08, damageReduction: 0.06 }, { hp: 8, reduce: 6 }),
  A('rimeField', 'frostwarden', 13, { int: 18, str: 13 }, 16, 16, 'ground', 10, 'int', { dmg: 195, dur: 5, slow: 50, freeze: 1, radius: 3.5 }, { radius: 3.5 }),
  A('frostShatter', 'frostwarden', 16, { str: 22, int: 15 }, 14, 16, 'self', 0, 'str', { dmg: 195, chilled: 50, frozen: 150, radius: 5 }, { radius: 5, cast: 0.3 }),
  P('shatterpoint', 'frostwarden', 19, { str: 24, int: 18 }, 'str', { chillDamage: 0.2 }, { bonus: 20 }),
  A('avalancheLeap', 'frostwarden', 22, { str: 28, int: 20 }, 24, 24, 'ground', 9, 'str', { dmg: 390, down: 1.2, slow: 40, dur: 3, radius: 3.5 }, { radius: 3.5, cast: 0.3 }),
  P('iceborn', 'frostwarden', 25, { str: 30, end: 22 }, 'str', { knockbackImmune: 1, stunDurationCut: 0.3 }, { cut: 30 }),
  A('absoluteZero', 'frostwarden', 28, { int: 34, str: 28 }, 50, 40, 'self', 0, 'int', { dmg: 545, freeze: 3, shield: 400, radius: 10 }, { radius: 10, cast: 0.6 }),

  // ── Lightbringer ──────────────────────────────────────────────────────────
  A('sunbolt', 'lightbringer', 1, { int: 5 }, 3, 6, 'enemy', 11, 'int', { dmg: 120, weaken: 15, dur: 3 }, { cast: 0.18 }),
  A('mendingLight', 'lightbringer', 3, { cha: 7, int: 5 }, 10, 12, 'self', 0, 'cha', { heal: 250, regen: 2, dur: 4 }, { cast: 0.25 }),
  P('kindledHope', 'lightbringer', 5, { cha: 10 }, 'cha', { healPower: 0.2 }, { heal: 20 }),
  A('lanceOfLight', 'lightbringer', 7, { int: 12, cha: 8 }, 9, 12, 'dir', 12, 'int', { dmg: 170, heal: 3, width: 0.9 }, { cast: 0.25 }),
  A('dawnShield', 'lightbringer', 10, { cha: 15, int: 10 }, 15, 14, 'self', 0, 'cha', { shield: 300, dur: 6 }, { cast: 0.15 }),
  P('haloWard', 'lightbringer', 12, { int: 16, cha: 12 }, 'int', { damageReduction: 0.08 }, { reduce: 8 }),
  A('dawnSanctuary', 'lightbringer', 14, { cha: 19, int: 14 }, 20, 20, 'ground', 8, 'cha', { heal: 25, dmg: 160, dur: 8, radius: 4 }, { radius: 4, cast: 0.3 }),
  A('blindingFlash', 'lightbringer', 17, { int: 22, cha: 16 }, 20, 18, 'self', 0, 'int', { fear: 2, weaken: 30, dur: 5, radius: 6 }, { radius: 6, cast: 0.15 }),
  P('guardianLight', 'lightbringer', 20, { cha: 25, int: 18 }, 'cha', { fatalSave: 2 }, { dur: 2, icd: 120 }),
  A('sunfall', 'lightbringer', 22, { int: 28, cha: 20 }, 22, 24, 'enemy', 12, 'int', { dmg: 380, vuln: 20, dur: 5, radius: 2.5 }, { radius: 2.5, cast: 0.3 }),
  P('searingLight', 'lightbringer', 25, { int: 30, cha: 22 }, 'int', { spellCrit: 0.12, critDamage: 0.2 }, { crit: 12, critDmg: 20 }),
  A('haloOfDawn', 'lightbringer', 28, { int: 34, cha: 28 }, 50, 40, 'self', 0, 'int', { dur: 10, dmg: 60, heal: 3, radius: 6 }, { radius: 6, cast: 0.5 }),

  // ── Beastcaller ───────────────────────────────────────────────────────────
  A('callWolf', 'beastcaller', 1, { cha: 5 }, 10, 10, 'self', 0, 'cha', { dmg: 45, max: 2 }, { cast: 0.3 }),
  A('wolfPounce', 'beastcaller', 3, { cha: 8 }, 7, 8, 'enemy', 12, 'cha', { dmg: 110, down: 0.8 }, { cast: 0.1 }),
  P('wildKinship', 'beastcaller', 5, { cha: 10 }, 'cha', { minionHp: 0.25, minionDamage: 0.1 }, { hp: 25, dmg: 10 }),
  A('callHawk', 'beastcaller', 7, { cha: 12, end: 6 }, 16, 14, 'enemy', 14, 'cha', { dmg: 120, vuln: 15, dur: 5, life: 20 }, { cast: 0.2 }),
  A('callBear', 'beastcaller', 10, { cha: 15, end: 10 }, 20, 18, 'self', 0, 'cha', { dmg: 70, max: 1 }, { cast: 0.4 }),
  P('thickHide', 'beastcaller', 12, { end: 16 }, 'end', { maxHpPct: 0.1, hpRegen: 1.5 }, { hp: 10, regen: 1.5 }),
  A('packBond', 'beastcaller', 14, { end: 19, cha: 14 }, 18, 16, 'self', 0, 'end', { regen: 3, def: 30, dur: 6, radius: 10 }, { radius: 10, cast: 0.2 }),
  A('spiritStampede', 'beastcaller', 17, { cha: 22, end: 16 }, 18, 20, 'dir', 12, 'cha', { dmg: 220, down: 1, width: 1.8 }, { cast: 0.35 }),
  P('packTactics', 'beastcaller', 20, { cha: 25, end: 18 }, 'cha', { packDamage: 0.05 }, { bonus: 5, max: 4 }),
  A('alphaHowl', 'beastcaller', 22, { cha: 28, end: 20 }, 28, 24, 'self', 0, 'cha', { dur: 8, rage: 40, heal: 30, fear: 1.5, radius: 8 }, { radius: 8, cast: 0.3 }),
  P('leaderOfThePack', 'beastcaller', 25, { cha: 30, end: 22 }, 'cha', { minionAttackSpeed: 0.2, minionDamage: 0.15 }, { speed: 20, dmg: 15 }),
  A('wildHunt', 'beastcaller', 28, { cha: 34, end: 26 }, 55, 40, 'self', 0, 'cha', { wolves: 3, dur: 12, dmg: 50, move: 30 }, { cast: 0.5 }),

  // ── Elementalist (#95) ────────────────────────────────────────────────────
  A('prismBolt', 'elementalist', 1, { int: 5 }, 2.5, 6, 'enemy', 11, 'int', { dmg: 90, burn: 30, slow: 30, dur: 3 }, { cast: 0.15 }),
  P('elementalHarmony', 'elementalist', 3, { int: 8 }, 'int', { reactionDamage: 0.25 }, { pct: 25 }),
  A('frostLance', 'elementalist', 4, { int: 9 }, 7, 10, 'dir', 10, 'int', { dmg: 110, slow: 40, dur: 3 }, { radius: 0.6 }),
  A('chainSpark', 'elementalist', 7, { int: 12, skl: 8 }, 8, 12, 'enemy', 10, 'int', { dmg: 105, jumps: 4, fall: 15 }, { cast: 0.15 }),
  P('smolderingCore', 'elementalist', 9, { int: 14 }, 'int', { igniteBonus: 0.3, maxMana: 40 }, { burn: 30, mana: 40 }),
  A('rollingBoulder', 'elementalist', 10, { int: 15, skl: 10 }, 10, 14, 'dir', 10, 'int', { dmg: 130, down: 1 }, { radius: 1.2, cast: 0.3 }),
  A('thunderSnow', 'elementalist', 14, { int: 19, skl: 13 }, 16, 18, 'ground', 10, 'int', { dmg: 120, bolt: 70, dur: 5, radius: 3.5 }, { radius: 3.5 }),
  P('spellweave', 'elementalist', 16, { int: 21, skl: 16 }, 'int', { spellCrit: 0.08, manaDiscount: 0.1 }, { crit: 8, mana: 10 }),
  A('prismaticNova', 'elementalist', 18, { int: 23, skl: 17 }, 16, 20, 'self', 0, 'int', { dmg: 135, radius: 7 }, { radius: 7, cast: 0.3 }),
  P('prismaticWard', 'elementalist', 21, { int: 26, end: 14 }, 'end', { damageReduction: 0.08, maxHpPct: 0.12 }, { reduce: 8, hp: 12 }),
  A('frostfireComet', 'elementalist', 23, { int: 28, skl: 21 }, 24, 28, 'ground', 11, 'int', { dmg: 240, radius: 3.2, burn: 40, slow: 40, dur: 4 }, { radius: 3.2, cast: 0.4, fire: true }),
  A('elementalConvergence', 'elementalist', 28, { int: 34, skl: 26 }, 50, 42, 'self', 0, 'int', { dmg: 35, strikes: 12, dur: 6 }, { radius: 12, cast: 0.5 }),

  // ── Soul Warden (#95) ─────────────────────────────────────────────────────
  A('wispBolt', 'soulwarden', 1, { int: 5 }, 3, 6, 'enemy', 11, 'int', { dmg: 130, life: 8 }, { cast: 0.15 }),
  P('kindredSpirits', 'soulwarden', 3, { int: 7, cha: 6 }, 'int', { minionHp: 0.25, minionAttackSpeed: 0.15 }, { hp: 25, speed: 15 }),
  A('callTheFallen', 'soulwarden', 4, { int: 9 }, 12, 14, 'self', 0, 'int', { max: 3, life: 15, radius: 8 }, { radius: 8, cast: 0.35 }),
  A('soulBond', 'soulwarden', 7, { int: 12, cha: 9 }, 14, 16, 'enemy', 9, 'int', { dmg: 160, chance: 15, low: 30, life: 20, fear: 1.5 }, { cast: 0.3 }),
  P('restlessSouls', 'soulwarden', 9, { int: 14, cha: 10 }, 'int', { soulRise: 0.15 }, { chance: 15, life: 10 }),
  A('spiritLantern', 'soulwarden', 11, { int: 16, cha: 11 }, 18, 18, 'ground', 9, 'int', { dmg: 150, heal: 2, dur: 6, radius: 4, life: 12 }, { radius: 4, cast: 0.3 }),
  A('hauntingWail', 'soulwarden', 14, { int: 19, cha: 13 }, 16, 16, 'self', 0, 'int', { dmg: 160, fear: 2, radius: 6 }, { radius: 6, cast: 0.3 }),
  P('wardensVigil', 'soulwarden', 16, { int: 21, end: 14 }, 'int', { minionDamage: 0.2, damageReduction: 0.08 }, { dmg: 20, reduce: 8 }),
  A('releaseSouls', 'soulwarden', 18, { int: 23, cha: 16 }, 14, 14, 'self', 0, 'int', { dmg: 220, heal: 5, radius: 3 }, { radius: 3, cast: 0.25 }),
  P('lanternKeeper', 'soulwarden', 21, { int: 26, cha: 18 }, 'int', { cdr: 0.08, manaDiscount: 0.15 }, { cdr: 8, mana: 15 }),
  A('wispSwarm', 'soulwarden', 23, { int: 28, cha: 20 }, 20, 26, 'ground', 11, 'int', { dmg: 320, wisps: 8, radius: 3.5, life: 10 }, { radius: 3.5, cast: 0.3 }),
  A('processionOfSouls', 'soulwarden', 27, { int: 33, cha: 24 }, 50, 40, 'self', 0, 'int', { dur: 10, atk: 50, life: 15 }, { radius: 12, cast: 0.5 }),

  // ── Iron Monk (#95) ───────────────────────────────────────────────────────
  A('palmStrike', 'ironmonk', 1, { dex: 5 }, 3, 5, 'enemy', MELEE, 'dex', { dmg: 130, chi: 1 }, { cast: 0.12 }),
  P('ironBody', 'ironmonk', 3, { end: 8 }, 'end', { physReduction: 0.08, maxHpPct: 0.1 }, { reduce: 8, hp: 10 }),
  A('flyingKick', 'ironmonk', 4, { dex: 9 }, 8, 9, 'enemy', 8, 'dex', { dmg: 160, path: 60, chi: 1 }, { cast: 0.08 }),
  A('tigerStance', 'ironmonk', 6, { dex: 11 }, 4, 6, 'self', 0, 'dex', { dur: 20, dmg: 20, speed: 20 }, { cast: 0.15 }),
  A('craneStance', 'ironmonk', 8, { end: 12, dex: 8 }, 4, 6, 'self', 0, 'end', { dur: 20, def: 40, regen: 1 }, { cast: 0.15 }),
  P('flowingFists', 'ironmonk', 10, { dex: 15, end: 10 }, 'dex', { chiOnHit: 0.25 }, { chance: 25 }),
  A('hundredFists', 'ironmonk', 12, { dex: 17, end: 11 }, 10, 12, 'enemy', MELEE, 'dex', { hits: 8, dmg: 240, dur: 1.2, chi: 2 }, { cast: 0.1 }),
  A('risingDragon', 'ironmonk', 15, { dex: 20, end: 14 }, 12, 14, 'enemy', MELEE, 'dex', { dmg: 200, per: 50, up: 1 }, { cast: 0.15 }),
  P('cranesGrace', 'ironmonk', 17, { end: 22, dex: 16 }, 'end', { dodge: 0.1, stunDurationCut: 0.3 }, { dodge: 10, cut: 30 }),
  A('whirlwindKick', 'ironmonk', 20, { dex: 25, end: 18 }, 14, 18, 'self', 0, 'dex', { dmg: 260, radius: 4, chi: 3 }, { radius: 4, cast: 0.2 }),
  P('tigersFury', 'ironmonk', 24, { dex: 30, end: 20 }, 'dex', { critChance: 0.08, attackSpeed: 0.12 }, { crit: 8, speed: 12 }),
  A('mountainPalm', 'ironmonk', 28, { dex: 34, end: 26 }, 40, 35, 'ground', 8, 'dex', { dmg: 420, per: 60, radius: 3.5, down: 1.5 }, { radius: 3.5, cast: 0.4 }),

  // ── Bard (#95) ────────────────────────────────────────────────────────────
  A('sharpNote', 'bard', 1, { cha: 5 }, 3, 6, 'enemy', 11, 'cha', { dmg: 170, weaken: 15, dur: 3 }, { cast: 0.15 }),
  P('stagePresence', 'bard', 3, { cha: 8 }, 'cha', { manaDiscount: 0.1, moveSpeed: 0.06 }, { mana: 10, move: 6 }),
  A('marchingSong', 'bard', 4, { cha: 9, skl: 6 }, 18, 14, 'self', 0, 'cha', { dur: 10, move: 25, speed: 20, radius: 7 }, { radius: 7, cast: 0.3 }),
  A('lullaby', 'bard', 7, { cha: 12, skl: 8 }, 16, 14, 'dir', 7, 'cha', { dur: 3, cone: 70 }, { radius: 7, cast: 0.3 }),
  P('longRefrain', 'bard', 9, { cha: 14, skl: 10 }, 'cha', { songLength: 0.3 }, { pct: 30 }),
  A('balladOfValor', 'bard', 10, { cha: 15, skl: 10 }, 22, 18, 'self', 0, 'cha', { dur: 10, dmg: 30, def: 25, radius: 7 }, { radius: 7, cast: 0.3 }),
  A('charmingSerenade', 'bard', 13, { cha: 18, skl: 12 }, 18, 18, 'enemy', 10, 'cha', { dur: 4, radius: 3.5 }, { radius: 3.5, cast: 0.3 }),
  P('virtuoso', 'bard', 15, { skl: 18, cha: 14 }, 'skl', { cdr: 0.08, critDamage: 0.25 }, { cdr: 8, critDmg: 25 }),
  A('hymnOfMending', 'bard', 17, { cha: 22, skl: 15 }, 28, 24, 'self', 0, 'cha', { dur: 8, regen: 2, radius: 7 }, { radius: 7, cast: 0.3 }),
  A('crescendo', 'bard', 21, { cha: 26, skl: 20 }, 14, 20, 'self', 0, 'cha', { dmg: 310, per: 80, radius: 6 }, { radius: 6, cast: 0.25 }),
  P('standingOvation', 'bard', 24, { cha: 29, skl: 22 }, 'cha', { damagePct: 0.1, damageReduction: 0.08 }, { dmg: 10, reduce: 8 }),
  A('grandFinale', 'bard', 27, { cha: 33, skl: 26 }, 50, 40, 'self', 0, 'cha', { dur: 8, buff: 15, dmg: 560, charm: 3, radius: 9 }, { radius: 9, cast: 0.5 })
]

const BASE_BY_ID: Readonly<Record<string, SkillDef>> = Object.fromEntries(SKILLS.map(s => [s.id, s]))

/**
 * ─── Capstones (docs/gdd-afterplay.md §2.3, phase 8) ─────────────────────────
 *
 * One per class, at hero level 45 (not cut by SKILL_LEVEL_SCALE), 15k at the
 * trainer, slotted like any active (no new slot). Each is its class's
 * signature skill raised to the afterplay: the same effect (`capstone` names
 * the skill whose code it runs, `sim/heroSkills.ts`) with its own, far larger
 * numbers. Kept out of `SKILLS` (the class's twelve, its art sheets and its
 * balance tables); `SKILL_BY_ID` knows them. No ranks.
 * Taught only at Bastion Crossing by a teacher rescued there; a class whose
 * teacher was never taken teaches it at home (`profile.learnBlock`).
 */
export const CAPSTONE_LEVEL = 45
export const CAPSTONE_PRICE = 15000
const CAP = (id: string, cls: ClassId, base: string, req: Partial<AttrBlock>, cd: number, p: Record<string, number>, extra: Partial<SkillDef> = {}): SkillDef => {
  const b = BASE_BY_ID[base]!
  return { ...b, id, cls, level: CAPSTONE_LEVEL, priceLevel: CAPSTONE_LEVEL, req, cd, mana: Math.max(1, Math.round(b.mana * 1.25)), p: { ...b.p, ...p }, capstone: base, ...extra }
}
export const CAPSTONES: readonly SkillDef[] = [
  CAP('bastionWall', 'aegis', 'retribution', { str: 45, end: 36 }, 45, { dur: 6, def: 70, radius: 10, dmg: 500, back: 250, cap: 1500 }, { radius: 10 }),
  CAP('thousandCuts', 'shadow', 'danceOfBlades', { dex: 46, skl: 38 }, 40, { hits: 16, dmg: 700, dur: 2, radius: 12 }, { radius: 12 }),
  CAP('cinderSun', 'pyro', 'cataclysm', { int: 48 }, 45, { dmg: 900, meteors: 20, radius: 3.5 }, { radius: 16 }),
  CAP('royalLegion', 'sovereign', 'armyOfTheRealm', { cha: 48, end: 24 }, 60, { archers: 3, guards: 3, mages: 2, dur: 25 }),
  CAP('stoppedHour', 'chrono', 'timeStop', { int: 46, skl: 38 }, 70, { dmg: 800, dur: 5, radius: 15 }, { radius: 15 }),
  CAP('redCovenant', 'blood', 'grandTransmutation', { end: 46, int: 38 }, 60, { pct: 35, cap: 1400, heal: 60, radius: 12 }, { radius: 12 }),
  CAP('orbitalLance', 'aether', 'orbitalBeam', { skl: 46, int: 34 }, 35, { dmg: 950, dur: 5, radius: 3.4 }, { radius: 3.4 }),
  CAP('tectonicHeart', 'geo', 'tectonicRupture', { str: 42, int: 36 }, 45, { dmg: 1000, dur: 6, rubble: 12 }),
  CAP('eyeOfTheGale', 'windrunner', 'arrowStorm', { skl: 40, dex: 32 }, 30, { dmg: 520, volleys: 14, dur: 3, radius: 5, slow: 40 }, { radius: 5 }),
  CAP('endlessWinter', 'frostwarden', 'absoluteZero', { int: 46, str: 38 }, 55, { dmg: 1000, freeze: 4, shield: 800, radius: 12 }, { radius: 12 }),
  CAP('dawnbreak', 'lightbringer', 'haloOfDawn', { int: 46, cha: 38 }, 50, { dur: 12, dmg: 130, heal: 5, radius: 8 }, { radius: 8 }),
  CAP('alphasCall', 'beastcaller', 'wildHunt', { cha: 46, end: 36 }, 55, { wolves: 5, dur: 15, dmg: 80, move: 40 }),
  CAP('prismStorm', 'elementalist', 'elementalConvergence', { int: 46, skl: 36 }, 50, { dmg: 60, strikes: 20, dur: 7 }),
  CAP('ferryman', 'soulwarden', 'processionOfSouls', { int: 45, cha: 33 }, 50, { dur: 14, atk: 80, life: 20 }),
  CAP('unmovingMountain', 'ironmonk', 'mountainPalm', { dex: 46, end: 36 }, 40, { dmg: 900, per: 80, radius: 5, down: 2 }, { radius: 5 }),
  CAP('encore', 'bard', 'grandFinale', { cha: 45, skl: 36 }, 50, { dur: 10, buff: 25, dmg: 1000, charm: 4, radius: 11 }, { radius: 11 })
]
/** Each class's capstone. */
export const CAPSTONE_OF: Readonly<Record<BaseClassId, SkillDef>> = Object.fromEntries(CAPSTONES.map(s => [s.cls, s])) as Record<BaseClassId, SkillDef>

/** A class's capstone, if it has one (the prestige four have none). */
export const capstoneOf = (cls: ClassId): SkillDef | undefined => (isPrestige(cls) ? undefined : CAPSTONE_OF[cls])

/**
 * ─── The prestige classes (docs/gdd-afterplay.md §10, phase 10) ──────────────
 *
 * Four hybrids, three skills each (two actives, one passive), at hero levels
 * 40–43 (not cut by SKILL_LEVEL_SCALE: they are the afterplay's). A class's
 * skills are taught only once its trial is passed (`data/prestige.ts`) and
 * the hero knows a skill of each parent (`profile.learnBlock`), by the
 * Mysterious Wanderer at the fort. Kept out of `SKILLS` (the sixteen classes'
 * twelve, their tables and sheets); `SKILL_BY_ID` and `skillsOf` know them.
 */
const PA = (...a: Parameters<typeof A>): SkillDef => ({ ...A(...a), level: a[2], priceLevel: a[2] })
const PP = (...a: Parameters<typeof P>): SkillDef => ({ ...P(...a), level: a[2], priceLevel: a[2] })
export const PRESTIGE_SKILLS: readonly SkillDef[] = [
  // Demonhunter (Shadowblade + Lightbringer): marks demons; marked demons take +40 %.
  PA('huntersMark', 'demonhunter', 40, { dex: 40, int: 30 }, 10, 14, 'enemy', 12, 'dex', { dmg: 140, demon: 40, vuln: 20, dur: 8 }, { cast: 0.12 }),
  PP('demonsBane', 'demonhunter', 41, { dex: 40, int: 28 }, 'dex', { demonBane: 0.25, demonWard: 0.15 }, { bane: 25, ward: 15 }),
  PA('silverVolley', 'demonhunter', 43, { dex: 44, int: 34 }, 14, 20, 'dir', 12, 'dex', { dmg: 220, bane: 50, width: 1.4 }, { cast: 0.25 }),
  // Dragoon (Windrunner + Aegis): a jump attack from the sky, a spear line.
  PA('skyfallLeap', 'dragoon', 40, { str: 36, dex: 36 }, 16, 18, 'ground', 12, 'str', { dmg: 300, air: 0.8, down: 1.2, radius: 3.5 }, { radius: 3.5, cast: 0.15 }),
  PP('dragonBlood', 'dragoon', 41, { str: 36, end: 28 }, 'str', { bossDamage: 0.12, maxHpPct: 0.08, knockbackImmune: 1 }, { boss: 12, hp: 8 }),
  PA('dragonLance', 'dragoon', 43, { dex: 44, str: 34 }, 9, 14, 'dir', 14, 'dex', { dmg: 220, width: 1.1 }, { cast: 0.2 }),
  // Hexsmith (Aether-Tech + Blood Alchemist): turrets that drain health.
  PA('hexTurret', 'hexsmith', 40, { skl: 40, end: 30 }, 16, 18, 'ground', 6, 'skl', { dmg: 45, drain: 40, dur: 12, radius: 7, max: 2 }, { cast: 0.3 }),
  PP('soulForge', 'hexsmith', 41, { end: 36, skl: 28 }, 'end', { maxHpPct: 0.1, hpRegen: 2, damageReduction: 0.05 }, { hp: 10, regen: 2, reduce: 5 }),
  PA('hexBolt', 'hexsmith', 43, { skl: 44, end: 34 }, 6, 0, 'enemy', 11, 'skl', { hp: 8, dmg: 180, weak: 20, dur: 4, heal: 30 }, { hpCost: 8, cast: 0.15 }),
  // Tidecaller (Frostwarden + Elementalist): waves that knock back and soak.
  PA('tidalWave', 'tidecaller', 40, { int: 40, str: 30 }, 12, 18, 'dir', 12, 'int', { dmg: 380, push: 7, slow: 40, dur: 4, width: 2.2 }, { cast: 0.3 }),
  PP('seaborn', 'tidecaller', 41, { int: 36, end: 26 }, 'int', { chillDamage: 0.15, damageReduction: 0.06, moveSpeed: 0.05 }, { bonus: 15, reduce: 6, move: 5 }),
  PA('undertow', 'tidecaller', 43, { int: 44, str: 34 }, 18, 22, 'ground', 10, 'int', { dmg: 520, dur: 4, radius: 4, slow: 50 }, { radius: 4, cast: 0.3 })
]

/**
 * ─── The endgame skills (#168) ───────────────────────────────────────────────
 *
 * Six more for each class, to keep the power fantasy going past the campaign:
 * four actives and two passives, taught at hero levels 30, 34, 37, 40, 43 and
 * 46 for a lot of the class's own attribute. They are locked (a lock icon, the
 * description unread) until the demon king has fallen and the afterplay is
 * open. Kept out of `SKILLS` like the capstones (the class's twelve stay
 * twelve); `SKILL_BY_ID` knows them and the trainer's path ends with them.
 * Wave 1: Aegis Knight, Shadowblade, Pyromancer, Grand Sovereign. Wave 2:
 * Chrono-Weaver, Blood Alchemist, Aether-Tech, Geomancer. Wave 3: Windrunner,
 * Frostwarden, Lightbringer, Beastcaller. Wave 4: Elementalist, Soulwarden,
 * Ironmonk, Bard.
 */
export const ENDGAME_LEVELS: readonly number[] = [30, 34, 37, 40, 43, 46]
const EA = (...a: Parameters<typeof PA>): SkillDef => ({ ...PA(...a), endgame: true })
const EP = (...a: Parameters<typeof PP>): SkillDef => ({ ...PP(...a), endgame: true })
export const ENDGAME_SKILLS: readonly SkillDef[] = [
  // Aegis Knight: the wall that hits back.
  EA('earthsplitter', 'aegis', 30, { str: 42, end: 30 }, 20, 30, 'self', 0, 'str', { dmg: 420, radius: 6, stun: 1.5 }, { radius: 6, cast: 0.3 }),
  EP('ironResolve', 'aegis', 34, { end: 44, str: 32 }, 'end', { maxHpPct: 0.12, damageReduction: 0.06 }, { hp: 12, reduce: 6 }),
  EA('guardiansVow', 'aegis', 37, { end: 46, str: 34 }, 40, 36, 'self', 0, 'end', { shield: 30, def: 40, dur: 8 }, { cast: 0.2 }),
  EA('judgmentHammer', 'aegis', 40, { str: 48, end: 36 }, 20, 34, 'enemy', 2.4, 'str', { dmg: 650, heal: 10, weak: 30, dur: 5 }, { cast: 0.25 }),
  EP('undyingBastion', 'aegis', 43, { end: 50, str: 38 }, 'end', { block: 0.1, lastStand: 0.15 }, { block: 10, reduce: 15 }),
  EA('crusadersWrath', 'aegis', 46, { str: 52, end: 40 }, 60, 45, 'self', 0, 'str', { dur: 10, atk: 60, steal: 15 }, { cast: 0.3 }),
  // Shadowblade: the knife that was never there.
  EA('phantomRush', 'shadow', 30, { dex: 42, skl: 30 }, 14, 28, 'enemy', 12, 'dex', { dmg: 460, bleed: 40, dur: 5 }, { cast: 0.08 }),
  EP('predatorsInstinct', 'shadow', 34, { dex: 44, skl: 32 }, 'dex', { critChance: 0.1, critDamage: 0.4 }, { crit: 10, critDmg: 40 }),
  EA('bladeVortex', 'shadow', 37, { dex: 46, skl: 34 }, 24, 34, 'self', 0, 'dex', { dmg: 400, radius: 5, hits: 2 }, { radius: 5, cast: 0.15 }),
  EA('veilOfNight', 'shadow', 40, { dex: 48, skl: 36 }, 30, 32, 'self', 0, 'dex', { dur: 6, haste: 40, bonus: 150 }, { cast: 0.1 }),
  EP('deathsLegacy', 'shadow', 43, { dex: 50, skl: 38 }, 'dex', { backstab: 0.5, dodge: 0.1 }, { back: 50, dodge: 10 }),
  EA('execution', 'shadow', 46, { dex: 52, skl: 40 }, 24, 40, 'enemy', 10, 'dex', { dmg: 800, exec: 100, low: 35 }, { cast: 0.12 }),
  // Pyromancer: a star in the hand.
  EA('infernoWave', 'pyro', 30, { int: 42, skl: 22 }, 16, 32, 'self', 0, 'int', { dmg: 400, radius: 8, burn: 60, burnDur: 5 }, { radius: 8, fire: true, cast: 0.3 }),
  EP('emberHeart', 'pyro', 34, { int: 44, skl: 24 }, 'int', { damagePct: 0.15, igniteBonus: 0.4 }, { dmg: 15, burn: 40 }),
  EA('sunSpear', 'pyro', 37, { int: 46, skl: 26 }, 20, 38, 'enemy', 14, 'int', { dmg: 720, radius: 2.5, burn: 50, burnDur: 4 }, { radius: 2.5, fire: true, cast: 0.25 }),
  EA('ashenVeil', 'pyro', 40, { int: 48, end: 26 }, 36, 40, 'self', 0, 'int', { shield: 25, dur: 8, dmg: 200, radius: 7 }, { radius: 7, fire: true, cast: 0.25 }),
  EP('moltenCore', 'pyro', 43, { int: 50, skl: 30 }, 'int', { spellCrit: 0.1, cdr: 0.08 }, { crit: 10, cdr: 8 }),
  EA('supernova', 'pyro', 46, { int: 54, skl: 32 }, 55, 60, 'self', 0, 'int', { dmg: 1300, radius: 10, burn: 80, burnDur: 5, delay: 1.2 }, { radius: 10, fire: true, cast: 0.4 }),
  // Grand Sovereign: the court that never falls.
  EA('standardBearer', 'sovereign', 30, { cha: 42, end: 22 }, 28, 30, 'self', 0, 'cha', { heal: 30, atk: 40, dur: 10, radius: 10 }, { radius: 10, cast: 0.25 }),
  EP('crownedPresence', 'sovereign', 34, { cha: 44, end: 24 }, 'cha', { minionDamage: 0.2, minionHp: 0.25 }, { dmg: 20, hp: 25 }),
  EA('summonVanguard', 'sovereign', 37, { cha: 46, end: 26 }, 45, 40, 'self', 0, 'cha', { max: 3, dur: 30 }, { cast: 0.4 }),
  EA('decreeOfSilence', 'sovereign', 40, { cha: 48, end: 28 }, 36, 38, 'self', 0, 'cha', { stun: 2.5, weak: 40, dur: 6, radius: 9 }, { radius: 9, cast: 0.35 }),
  EP('eternalCourt', 'sovereign', 43, { cha: 50, end: 30 }, 'cha', { minionAttackSpeed: 0.2, minionDamage: 0.15, loyalty: 0.08 }, { speed: 20, dmg: 15, heal: 8 }),
  EA('imperialAscension', 'sovereign', 46, { cha: 54, end: 32 }, 70, 55, 'self', 0, 'cha', { dur: 12, atk: 80, def: 40, radius: 14 }, { radius: 14, cast: 0.5 }),
  // Wave 2. Chrono-Weaver: the moment that does not end.
  EA('timeShear', 'chrono', 30, { int: 42, skl: 30 }, 16, 30, 'ground', 10, 'int', { dmg: 420, slow: 60, dur: 4, radius: 4.5 }, { radius: 4.5, cast: 0.2 }),
  EP('temporalMastery', 'chrono', 34, { skl: 44, int: 32 }, 'skl', { cdr: 0.1, dodge: 0.08 }, { cdr: 10, dodge: 8 }),
  EA('echoVolley', 'chrono', 37, { int: 46, skl: 34 }, 20, 36, 'enemy', 12, 'int', { dmg: 500, echo: 70, delay: 1.2, radius: 2.5 }, { radius: 2.5, cast: 0.2 }),
  EA('stasisField', 'chrono', 40, { int: 48, skl: 36 }, 40, 42, 'self', 0, 'int', { stun: 2, vuln: 30, dur: 6, radius: 9 }, { radius: 9, cast: 0.4 }),
  EP('eternalMoment', 'chrono', 43, { skl: 50, int: 38 }, 'skl', { spellCrit: 0.1, cdr: 0.08 }, { crit: 10, cdr: 8 }),
  EA('timeCollapse', 'chrono', 46, { int: 54, skl: 40 }, 55, 60, 'ground', 12, 'int', { dmg: 1200, stun: 2, radius: 8, delay: 1.5 }, { radius: 8, cast: 0.5 }),
  // Blood Alchemist: the red tide.
  EA('bloodTide', 'blood', 30, { end: 42, int: 30 }, 16, 0, 'self', 0, 'end', { hp: 12, dmg: 400, heal: 40, radius: 7 }, { hpCost: 12, radius: 7, cast: 0.3 }),
  EP('crimsonVigor', 'blood', 34, { end: 44, int: 32 }, 'end', { maxHpPct: 0.12, hpRegen: 3 }, { hp: 12, regen: 3 }),
  EA('leechingMist', 'blood', 37, { end: 46, int: 34 }, 22, 0, 'ground', 9, 'int', { hp: 10, dmg: 450, heal: 50, bleed: 40, dur: 5, radius: 6 }, { hpCost: 10, radius: 6, cast: 0.25 }),
  EA('sanguineAegis', 'blood', 40, { end: 48, int: 36 }, 36, 0, 'self', 0, 'end', { hp: 15, shield: 40, def: 30, dur: 8 }, { hpCost: 15, cast: 0.2 }),
  EP('bloodPact', 'blood', 43, { end: 50, int: 38 }, 'end', { lowHealthDamage: 0.3, damageReduction: 0.06 }, { dmg: 30, reduce: 6 }),
  EA('exsanguinate', 'blood', 46, { end: 54, int: 40 }, 45, 0, 'enemy', 10, 'int', { hp: 20, dmg: 1000, bleed: 60, dur: 5, heal: 25 }, { hpCost: 20, cast: 0.3 }),
  // Aether-Tech: the machine that learns.
  EA('plasmaCannon', 'aether', 30, { skl: 42, int: 26 }, 15, 28, 'enemy', 13, 'skl', { dmg: 480, radius: 2.5, heat: 25 }, { heat: 25, radius: 2.5, cast: 0.25 }),
  EP('overclock', 'aether', 34, { skl: 44, int: 28 }, 'skl', { damagePct: 0.12, cdr: 0.06 }, { dmg: 12, cdr: 6 }),
  EA('droneSwarm', 'aether', 37, { skl: 46, int: 30 }, 24, 34, 'self', 0, 'skl', { dmg: 270, radius: 8, hits: 3, heat: 20 }, { heat: 20, radius: 8, cast: 0.2 }),
  EA('gravityWell', 'aether', 40, { skl: 48, int: 32 }, 30, 38, 'ground', 11, 'skl', { dmg: 450, slow: 70, stun: 1, dur: 4, radius: 5 }, { radius: 5, cast: 0.3 }),
  EP('quantumLens', 'aether', 43, { skl: 50, int: 34 }, 'skl', { critChance: 0.1, critDamage: 0.4 }, { crit: 10, critDmg: 40 }),
  EA('ionStorm', 'aether', 46, { skl: 54, int: 36 }, 50, 55, 'ground', 12, 'skl', { dmg: 280, strikes: 6, stun: 0.5, radius: 7 }, { radius: 7, cast: 0.4 }),
  // Geomancer: the mountain walks.
  EA('aftershock', 'geo', 30, { str: 42, int: 28 }, 16, 30, 'self', 0, 'str', { dmg: 420, slow: 50, dur: 4, radius: 6 }, { radius: 6, cast: 0.3 }),
  EP('graniteSoul', 'geo', 34, { str: 44, end: 30 }, 'str', { armorPct: 0.12, maxHpPct: 0.1 }, { armor: 12, hp: 10 }),
  EA('crystalLance', 'geo', 37, { str: 46, int: 32 }, 20, 36, 'enemy', 11, 'str', { dmg: 650, vuln: 25, dur: 6 }, { cast: 0.25 }),
  EA('mountainsEmbrace', 'geo', 40, { str: 48, int: 34 }, 36, 38, 'self', 0, 'str', { shield: 40, def: 40, dur: 8 }, { cast: 0.25 }),
  EP('worldShaper', 'geo', 43, { str: 50, int: 36 }, 'str', { bossDamage: 0.2, damageReduction: 0.06 }, { boss: 20, reduce: 6 }),
  EA('cataclysmQuake', 'geo', 46, { str: 54, int: 40 }, 55, 60, 'self', 0, 'str', { dmg: 450, hits: 3, stun: 1.5, radius: 12 }, { radius: 12, cast: 0.5 }),
  // Wave 3. Windrunner: the storm that has a bow.
  EA('zephyrBarrage', 'windrunner', 30, { dex: 42, skl: 30 }, 14, 28, 'ground', 12, 'skl', { dmg: 450, slow: 40, dur: 3, radius: 5 }, { radius: 5, cast: 0.25 }),
  EP('tailwindSoul', 'windrunner', 34, { dex: 44, skl: 32 }, 'dex', { moveSpeed: 0.1, attackSpeed: 0.1 }, { move: 10, speed: 10 }),
  EA('cycloneRip', 'windrunner', 37, { dex: 46, skl: 34 }, 22, 34, 'self', 0, 'dex', { dmg: 450, air: 1, radius: 6 }, { radius: 6, cast: 0.2 }),
  EA('galeVeil', 'windrunner', 40, { dex: 48, skl: 36 }, 32, 32, 'self', 0, 'dex', { dur: 6, haste: 50, def: 25 }, { cast: 0.1 }),
  EP('stormsEye', 'windrunner', 43, { dex: 50, skl: 38 }, 'dex', { critChance: 0.1, bossDamage: 0.15 }, { crit: 10, boss: 15 }),
  EA('hurricaneRain', 'windrunner', 46, { dex: 54, skl: 40 }, 50, 55, 'ground', 12, 'skl', { dmg: 280, strikes: 6, air: 0.8, radius: 7 }, { radius: 7, cast: 0.4 }),
  // Frostwarden: winter, standing up.
  EA('glacierSlam', 'frostwarden', 30, { str: 42, int: 28 }, 16, 30, 'self', 0, 'str', { dmg: 420, slow: 50, dur: 4, radius: 5.5 }, { radius: 5.5, cast: 0.3 }),
  EP('permafrostSoul', 'frostwarden', 34, { str: 44, end: 30 }, 'str', { chillDamage: 0.25, damageReduction: 0.06 }, { bonus: 25, reduce: 6 }),
  EA('iceComet', 'frostwarden', 37, { int: 46, str: 32 }, 20, 38, 'enemy', 13, 'int', { dmg: 680, freeze: 1.5, radius: 2.5 }, { radius: 2.5, cast: 0.3 }),
  EA('frozenBulwark', 'frostwarden', 40, { str: 48, end: 34 }, 36, 38, 'self', 0, 'str', { shield: 40, def: 40, dur: 8 }, { cast: 0.2 }),
  EP('winterbound', 'frostwarden', 43, { str: 50, end: 36 }, 'str', { stunDurationCut: 0.4, maxHpPct: 0.1 }, { cut: 40, hp: 10 }),
  EA('whiteout', 'frostwarden', 46, { int: 54, str: 40 }, 55, 60, 'self', 0, 'int', { dmg: 1100, freeze: 3, radius: 11 }, { radius: 11, cast: 0.5 }),
  // Lightbringer: the dawn that does not ask.
  EA('divineSmite', 'lightbringer', 30, { int: 42, cha: 28 }, 14, 28, 'enemy', 12, 'int', { dmg: 480, weaken: 25, dur: 5 }, { cast: 0.2 }),
  EP('radiantAura', 'lightbringer', 34, { cha: 44, int: 30 }, 'cha', { healPower: 0.2, damageReduction: 0.06 }, { heal: 20, reduce: 6 }),
  EA('cleansingNova', 'lightbringer', 37, { cha: 46, int: 32 }, 24, 36, 'self', 0, 'cha', { dmg: 400, heal: 30, radius: 7 }, { radius: 7, cast: 0.25 }),
  EA('consecration', 'lightbringer', 40, { int: 48, cha: 34 }, 30, 40, 'ground', 9, 'int', { dmg: 160, heal: 4, dur: 6, radius: 5 }, { radius: 5, cast: 0.3 }),
  EP('zealotsFaith', 'lightbringer', 43, { int: 50, cha: 36 }, 'int', { spellCrit: 0.1, healPower: 0.2 }, { crit: 10, heal: 20 }),
  EA('solarJudgment', 'lightbringer', 46, { int: 54, cha: 40 }, 55, 60, 'ground', 12, 'int', { dmg: 1300, weaken: 30, dur: 6, radius: 9, delay: 1.2 }, { radius: 9, cast: 0.5 }),
  // Beastcaller: the pack that answers.
  EA('rendingPounce', 'beastcaller', 30, { cha: 42, end: 28 }, 14, 26, 'enemy', 12, 'cha', { dmg: 480, bleed: 40, dur: 5 }, { cast: 0.1 }),
  EP('primalBond', 'beastcaller', 34, { cha: 44, end: 30 }, 'cha', { minionHp: 0.3, minionDamage: 0.2 }, { hp: 30, dmg: 20 }),
  EA('thunderStampede', 'beastcaller', 37, { cha: 46, end: 32 }, 22, 36, 'dir', 14, 'cha', { dmg: 520, down: 1.5, width: 2.4 }, { cast: 0.3 }),
  EA('summonPack', 'beastcaller', 40, { cha: 48, end: 34 }, 45, 42, 'self', 0, 'cha', { wolves: 2, bears: 1, dur: 30 }, { cast: 0.4 }),
  EP('apexPredator', 'beastcaller', 43, { cha: 50, end: 36 }, 'cha', { minionAttackSpeed: 0.25, minionDamage: 0.15 }, { speed: 25, dmg: 15 }),
  EA('spiritOfTheWild', 'beastcaller', 46, { cha: 54, end: 40 }, 70, 55, 'self', 0, 'cha', { dur: 12, atk: 80, move: 30, radius: 14 }, { radius: 14, cast: 0.5 }),
  // Wave 4. Elementalist: all four winds at once.
  EA('pyroclasm', 'elementalist', 30, { int: 42, skl: 30 }, 14, 30, 'ground', 11, 'int', { dmg: 450, burn: 50, burnDur: 4, radius: 5 }, { radius: 5, fire: true, cast: 0.25 }),
  EP('elementalAttunement', 'elementalist', 34, { int: 44, skl: 32 }, 'int', { spellCrit: 0.1, damagePct: 0.1 }, { crit: 10, dmg: 10 }),
  EA('stormcall', 'elementalist', 37, { int: 46, skl: 34 }, 30, 38, 'ground', 12, 'int', { dmg: 200, strikes: 5, stun: 0.5, radius: 6 }, { radius: 6, cast: 0.3 }),
  EA('primordialSurge', 'elementalist', 40, { int: 48, skl: 36 }, 45, 36, 'self', 0, 'int', { dur: 8, atk: 50, haste: 30 }, { cast: 0.2 }),
  EP('arcaneMastery', 'elementalist', 43, { int: 50, skl: 38 }, 'int', { cdr: 0.08, manaDiscount: 0.15 }, { cdr: 8, mana: 15 }),
  EA('elementalCataclysm', 'elementalist', 46, { int: 54, skl: 40 }, 55, 60, 'self', 0, 'int', { dmg: 1200, burn: 60, burnDur: 5, freeze: 1.5, radius: 11 }, { radius: 11, fire: true, cast: 0.5 }),
  // Soulwarden: the dead keep a promise.
  EA('soulRend', 'soulwarden', 30, { int: 42, cha: 28 }, 14, 28, 'enemy', 12, 'int', { dmg: 500, fear: 2 }, { cast: 0.2 }),
  EP('graveBond', 'soulwarden', 34, { int: 44, cha: 30 }, 'int', { minionHp: 0.3, minionDamage: 0.2 }, { hp: 30, dmg: 20 }),
  EA('spectralLegion', 'soulwarden', 37, { int: 46, cha: 32 }, 30, 40, 'self', 0, 'int', { max: 5, life: 25, radius: 12 }, { radius: 12, cast: 0.4 }),
  EA('wailOfTheDamned', 'soulwarden', 40, { int: 48, cha: 34 }, 28, 38, 'self', 0, 'int', { dmg: 450, fear: 3, weaken: 30, dur: 5, radius: 9 }, { radius: 9, cast: 0.35 }),
  EP('eternalVigil', 'soulwarden', 43, { int: 50, cha: 36 }, 'int', { cdr: 0.08, damageReduction: 0.08 }, { cdr: 8, reduce: 8 }),
  EA('reapersHarvest', 'soulwarden', 46, { int: 54, cha: 40 }, 55, 60, 'self', 0, 'int', { dmg: 1000, heal: 3, max: 6, life: 20, radius: 10 }, { radius: 10, cast: 0.5 }),
  // Iron Monk: the body is the temple.
  EA('dragonFist', 'ironmonk', 30, { dex: 42, end: 28 }, 12, 22, 'enemy', MELEE, 'dex', { dmg: 420, chi: 2 }, { cast: 0.12 }),
  EP('stillWaters', 'ironmonk', 34, { end: 44, dex: 30 }, 'end', { dodge: 0.1, damageReduction: 0.06 }, { dodge: 10, reduce: 6 }),
  EA('stormOfBlows', 'ironmonk', 37, { dex: 46, end: 32 }, 20, 30, 'self', 0, 'dex', { dmg: 380, hits: 2, chi: 2, radius: 5 }, { radius: 5, cast: 0.15 }),
  EA('diamondBody', 'ironmonk', 40, { end: 48, dex: 34 }, 36, 34, 'self', 0, 'end', { shield: 35, def: 40, dur: 8 }, { cast: 0.15 }),
  EP('zenMind', 'ironmonk', 43, { dex: 50, end: 36 }, 'dex', { critChance: 0.08, cdr: 0.08 }, { crit: 8, cdr: 8 }),
  EA('celestialPalm', 'ironmonk', 46, { dex: 54, end: 40 }, 50, 55, 'ground', 8, 'dex', { dmg: 800, per: 30, radius: 5, down: 2 }, { radius: 5, cast: 0.4 }),
  // Bard: the last verse.
  EA('discordantChord', 'bard', 30, { cha: 42, skl: 28 }, 14, 28, 'self', 0, 'cha', { dmg: 420, weaken: 25, dur: 5, radius: 6 }, { radius: 6, cast: 0.25 }),
  EP('bravura', 'bard', 34, { cha: 44, skl: 30 }, 'cha', { cdr: 0.1, songLength: 0.3 }, { cdr: 10, pct: 30 }),
  EA('anthemOfWar', 'bard', 37, { cha: 46, skl: 32 }, 40, 36, 'self', 0, 'cha', { dur: 10, dmg: 40, speed: 25, radius: 9 }, { radius: 9, cast: 0.3 }),
  EA('sirenSong', 'bard', 40, { cha: 48, skl: 34 }, 30, 38, 'self', 0, 'cha', { dmg: 300, charm: 3, radius: 8 }, { radius: 8, cast: 0.35 }),
  EP('maestro', 'bard', 43, { cha: 50, skl: 36 }, 'cha', { damagePct: 0.12, songLength: 0.3 }, { dmg: 12, pct: 30 }),
  EA('magnumOpus', 'bard', 46, { cha: 54, skl: 40 }, 60, 60, 'self', 0, 'cha', { dur: 10, buff: 25, dmg: 1100, charm: 3, radius: 10 }, { radius: 10, cast: 0.5 })
]
/** A class's endgame six (empty for a class whose wave has not come yet). */
export const endgameOf = (cls: ClassId): SkillDef[] => ENDGAME_SKILLS.filter(s => s.cls === cls)

export const SKILL_BY_ID: Readonly<Record<string, SkillDef>> = {
  ...BASE_BY_ID, ...Object.fromEntries(CAPSTONES.map(s => [s.id, s])), ...Object.fromEntries(PRESTIGE_SKILLS.map(s => [s.id, s])), ...Object.fromEntries(ENDGAME_SKILLS.map(s => [s.id, s]))
}

/**
 * Actives whose effect reads no attribute (roadmap #105): flat percentages,
 * durations, a taunt, a dash, a stance. They show no scaling badge. Pinned by
 * `skillScaling.test.ts`, which casts every active skill and records which
 * attributes it reads, so a skill that starts scaling cannot stay listed.
 */
export const FIXED_EFFECT: ReadonlySet<string> = new Set([
  'tauntingCry', 'holyBastion', 'venomousBlade', 'smokeBomb', 'shadowMark', 'fanTheFlames', 'commandFocus',
  'royalRally', 'bannerOfVictory', 'royalDecree', 'temporalStasis', 'hasteField', 'chronoRewind', 'essenceWard',
  'earthBarrier', 'petrify', 'zephyrDash', 'blindingFlash', 'packBond', 'alphaHowl', 'tigerStance', 'craneStance',
  'marchingSong', 'lullaby', 'balladOfValor', 'charmingSerenade', 'hymnOfMending',
  // The endgame (#168): flat shields, buffs and statuses.
  'guardiansVow', 'crusadersWrath', 'veilOfNight', 'standardBearer', 'decreeOfSilence', 'imperialAscension',
  // Wave 2: percentages of health, flat statuses.
  'stasisField', 'sanguineAegis', 'mountainsEmbrace',
  // Wave 3: flat statuses, buffs, shields and heals.
  'galeVeil', 'frozenBulwark', 'spiritOfTheWild', 'summonPack',
  // Wave 4: buffs and a shield.
  'primordialSurge', 'diamondBody', 'anthemOfWar'
])

/** The attribute a skill's effect grows with, or null when nothing it does
 *  reads one (every passive: flat bonuses; the actives in FIXED_EFFECT). */
export const scalingOf = (def: SkillDef): Attr | null =>
  def.kind === 'passive' || FIXED_EFFECT.has(def.id) ? null : def.scales

export const skillsOf = (cls: ClassId): SkillDef[] => (isPrestige(cls) ? PRESTIGE_SKILLS : SKILLS).filter(s => s.cls === cls)

/** The bar's slots (roadmap #95): eight actives, four passives. */
export const ACTIVE_SLOTS = 8
export const PASSIVE_SLOTS = 4
/** With the siege's "Veteran's Instinct" (afterplay §8.6, the `fifthPassive` flag): one more passive slot. */
export const MAX_PASSIVE_SLOTS = PASSIVE_SLOTS + 1

/**
 * The hero level each slot opens at (a locked slot takes no skill): three actives from the start and one more at levels 2, 4, 6, 9
 * and 12; two passives, then one at level 5 and one at level 10. The fifth passive is the siege's (a flag, never a level).
 */
export const ACTIVE_SLOT_LEVELS: readonly number[] = [1, 1, 1, 2, 4, 6, 9, 12]
export const PASSIVE_SLOT_LEVELS: readonly number[] = [1, 1, 5, 10, 1]

/** The level slot `i` of a kind opens at. */
export const slotLevel = (kind: 'active' | 'passive', i: number): number => (kind === 'active' ? ACTIVE_SLOT_LEVELS : PASSIVE_SLOT_LEVELS)[i] ?? 1

/** Is slot `i` of a kind open to a hero of this level? */
export const slotOpenAt = (kind: 'active' | 'passive', i: number, level: number): boolean => level >= slotLevel(kind, i)

/** How many slots of a kind a hero of this level has open (counted along the row: they open in order). */
export const slotsOpenAt = (kind: 'active' | 'passive', level: number, total: number): number => {
  let n = 0
  for (let i = 0; i < total; i++) if (slotOpenAt(kind, i, level)) n++
  return n
}

/** Does a hero of this level and these attribute totals meet a skill's bars? */
export const meetsSkill = (s: SkillDef, level: number, attrs: AttrBlock): boolean => {
  if (level < s.level) return false
  for (const k in s.req) {
    const a = k as Attr
    if (attrs[a] < (s.req[a] ?? 0)) return false
  }
  return true
}

/** What its trainer charges (before the Charisma discount). */
export const priceOf = (s: SkillDef): number => (s.capstone ? CAPSTONE_PRICE : skillPrice(s.priceLevel))

/** Heat a full gauge holds, and how fast it drains per second. */
export const HEAT_MAX = 100
export const HEAT_DECAY = 9
export const OVERHEAT_LOCK = 5
