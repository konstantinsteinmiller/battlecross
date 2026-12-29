import type { LevelTier } from '../data/zones'
import { shallowReactive } from 'vue'
import { ACTIVE_SLOTS } from '../data/skills'
import type { StatusChip } from './statusView'

/**
 * ─── The reactivity firewall ─────────────────────────────────────────────────
 *
 * The sim never touches Vue. The live mode writes a SHALLOW reactive mirror
 * (`hud`) at a throttled rate (≤ 15 Hz) for the parts of the HUD that are fine
 * to update through Vue (bars, labels, button states), and pushes per-frame
 * work (damage numbers, cooldown clocks, the joystick, the drag line's DOM
 * markers) to tickers the HUD components register — those are direct DOM
 * writes, never reactive.
 */

export type Phase = 'boot' | 'play' | 'won' | 'dead' | 'town' | 'map'

export interface SkillSlotView {
  /** Skill id, or '' for an empty slot. */
  id: string
  /** Ready to cast now (off cooldown, enough mana, not locked out). */
  ready: boolean
  /** Not enough mana (the button dims blue rather than grey). */
  noMana: boolean
  /** Locked by a status (overheat, stun, silence). */
  locked: boolean
  /** A buff from this skill is running: the button keeps its glow. */
  active: boolean
}

const emptySlot = (): SkillSlotView => ({ id: '', ready: false, noMana: false, locked: false, active: false })

export const hud = shallowReactive({
  phase: 'boot' as Phase,
  hp: 100,
  maxHp: 100,
  shield: 0,
  mana: 30,
  maxMana: 30,
  /** Heat 0..100 (Aether-Tech); -1 hides the gauge. */
  heat: -1,
  overheated: false,
  level: 1,
  xp01: 0,
  /** The colosseum's weekly modifier ('' elsewhere, roadmap #10). */
  arenaMod: '' as string,
  /** Kills pay double XP now (the rested pool, roadmap #9). */
  rested: false,
  gold: 0,
  potions: 0,
  potionsMax: 0,
  potionReady: true,
  /** The Goblin King's wanted poster (#EXT-8): its id changes each time it is pinned up (0: none yet). */
  wanted: 0,
  /** A speech bubble is up over someone's head (a bark and its recording): the next one waits for it (`BossBarkLayer`, #247). */
  barkUp: false,
  /** The key of the line up in that bubble ('' when none): the cut to the cages waits for the hero's own line to be said. */
  barkKey: '',
  /** The health potions the last visit ended with (-1: none yet this session): the next visit says when its belt was refilled to
   *  another count (#playtest-weakspots round 2 #9: 5 became 3 without a word). */
  beltLast: -1,
  /** An awake foe is within a few metres of the hero: the Talk pins and the Mine prompt step aside. */
  foesNear: false,
  /** The hero is in the fight his objective names (awake foes round him), or was a moment ago: the objective badge steps aside. */
  atCamp: false,
  /** The level-up's shield stands over the hero (`LevelUpMoment.vue`): the objective badge steps aside. */
  riseOn: false,
  /** The scene is playing a film of its own (the descent, the siege's panorama, a camera cut): the HUD's corners step aside. */
  film: false,
  /** A toast is on screen (`FloatLayer`): speech bubbles stand aside for it (#playtest-weakspots round 2 #3). */
  toastUp: false,
  /** The opening fight's potion stop (#154): the world waits for a drink; an arrow bounces on the flask. */
  potionStop: false,
  /** The tutorial's dodge stop: the world waits for the dodge roll while the first charge winds up; its button is lit. */
  rollStop: false,
  /** The tutorial's shield-bash stop (#216): the world waits for the stun skill while a foe winds up; the slot it sits in. */
  bashStop: false,
  bashSlot: -1,
  /** A skill press refused (no target, cooling down, no mana): its slot, and a count that ticks so its button shakes again. */
  deniedSlot: -1,
  deniedN: 0,
  /** A slotted skill that was never cast, two minutes into the fighting with a foe near (`coach/skillNudge.ts`): its slot's button
   *  bounces until it is pressed (-1: none). */
  skillNudge: -1,
  /** The bag lesson (#221): a lightbox on the portrait says it opens the bag and the loadout, here too. */
  bagHint: false,
  /**
   * Out of the Hollows' cart at the top, before the Goblin King (#273): the world stops, the same lightbox on the portrait says to
   * spend the points and put on the best gear, and a tap or click anywhere goes on (the portrait itself opens the book).
   */
  prepStop: false,
  /** The same lightbox with other words ('' the bag lesson's own): Weapony's "put on what you bought" (#256), and its arguments. */
  bagHintText: '' as string,
  bagHintArgs: {} as Record<string, string | number>,
  /** Mana potions in stock, how many the belt holds, and whether one can be drunk now. */
  manaPotions: 0,
  manaPotionMax: 0,
  manaPotionReady: true,
  /** The third flask (#87): the elixir it pours ('' none), how many of it,
   *  how many kinds are carried, and whether one can be drunk now. */
  elixir: '',
  elixirs: 0,
  elixirKinds: 0,
  elixirReady: true,
  /** The six active slots. Replaced whole on a change. */
  skills: Array.from({ length: ACTIVE_SLOTS }, emptySlot) as SkillSlotView[],
  /** Status icons on the hero, with stack counts (`statusView.ts`). */
  statuses: [] as StatusChip[],
  /** Stacks on the locked target (poison …). */
  targetStacks: [] as StatusChip[],
  /** The hero's chi beads (Iron Monk), shown on the skills that spend them. */
  chi: 0,
  /** The locked target: its name key, level, health and whether it is elite. */
  targetKey: '',
  targetLevel: 0,
  /** How the target's level sits against the hero's (its badge's colour, #77). */
  targetTier: 'match' as LevelTier,
  targetHp01: 0,
  targetElite: false,
  /** Boss bar ('' = none): its level, that level's tier, its phase lines (#77). */
  bossKey: '',
  /** The plate's boss is one of the finale's own (its group's), and its kind ('' with no plate). */
  bossFinale: false,
  bossKind: '',
  bossHp01: 0,
  bossLevel: 0,
  bossTier: 'match' as LevelTier,
  bossPhases: [] as number[],
  /** Zone progress: enemy groups cleared of the total, or the wave number. */
  zoneKey: '',
  zoneLevel: 0,
  groupsDone: 0,
  groupsTotal: 0,
  wave: 0,
  /** An NPC is in reach (town): its name key for the prompt, '' for none. */
  interactKey: '',
  /** A chest the hero can open is in reach (zone): its tier ('wood' | 'iron' |
   *  'gold') for the "Open" prompt, '' for none. */
  interactChest: '',
  /** An ore outcrop is in reach and no chest is (#99): its metal for the
   *  "Mine" prompt, '' for none. */
  interactOre: '',
  /**
   * The colosseum's announcement (#117): a wave begins (its number; a
   * champion wave; the next prize and its wave), or a milestone falls
   * (`prize`: its mythic is the hero's now; `milestone`: already owned).
   * `id` changes with every announcement, so the banner plays again.
   */
  arenaBanner: null as null | { id: number; kind: 'wave' | 'prize' | 'milestone'; n: number; /** The wave's character (`waveKind`; 'plain' has no line). */ flavor: string; item: string; at: number; /** The hero's level the prize still needs (0: none, he has it). */ need?: number },
  /** A level gained in a fight: the new level, and how full life and mana were just before (they fill up at once). `id` changes with each. */
  rise: null as null | { id: number; level: number; hp01: number; mana01: number },
  /** The town square's notice board is in reach (#85): the "Read" prompt. */
  interactBoard: false,
  /** A won zone: the Leave button is up; the finale's chest is open; chests still closed here. */
  canLeave: false,
  /** What the way out says (owner, 2026-12-15): on the first level after the Chief's offer, where it leads; elsewhere "Leave". */
  leaveKey: 'level.leave',
  finaleOpen: false,
  chestsLeft: 0,
  /** The hand in use: keycaps show on prompts only for mouse + keys. */
  device: 'mouse' as 'touch' | 'mouse',
  /** The control coach's glyphs on screen (`game/coach.ts`). */
  hints: [] as Array<{ id: string; kind: string; pips: number; done: number; flash: number }>
})

/**
 * Per-frame values the HUD paints with direct DOM writes from its ticker —
 * NOT reactive, so a number that changes every frame never re-renders a
 * component. Written by the live mode's HUD sync.
 */
export const hudLive = {
  /** Cooldown left / total per active slot (seconds). */
  cd: Array.from({ length: ACTIVE_SLOTS }, () => 0),
  cdMax: Array.from({ length: ACTIVE_SLOTS }, () => 1),
  potionCd: 0,
  potionCdMax: 1,
  manaPotionCd: 0,
  manaPotionCdMax: 1,
  elixirCd: 0,
  elixirCdMax: 1,
  rollCd: 0,
  rollCdMax: 1,
  /** The hero on screen (surface px), for hints drawn around them. */
  heroX: 0,
  heroY: 0,
  /** Where a coach glyph points (surface px) and whether it has a target. */
  hintX: 0,
  hintY: 0,
  hintOn: false
}

export type HudTicker = (dt: number) => void
const tickers = new Set<HudTicker>()
/** Register a per-frame HUD callback (direct DOM writes). Returns a remover. */
export const addHudTicker = (fn: HudTicker): (() => void) => {
  tickers.add(fn)
  return () => { tickers.delete(fn) }
}
export const tickHud = (dt: number): void => {
  for (const fn of tickers) fn(dt)
}

// ─── Transient events (drained by the HUD ticker) ───────────────────────────

/** GDD §2.3 colour coding of floating text. */
export type TextKind = 'normal' | 'crit' | 'heal' | 'mana' | 'status' | 'hurt' | 'gold' | 'xp'

export type HudEvent =
  /** A number over a unit (surface px are resolved at draw time from x/y/z). */
  | { t: 'num'; x: number; y: number; z: number; amount: number; kind: TextKind }
  /** A word over a unit (an i18n key: "Stunned", "Dodge", "Blocked"). `to: 'right'`: it flies up and to the right every time
   *  (a notice such as "No enemies nearby!", which is longer than a number and would lie over the hero if it rose straight). */
  | { t: 'word'; x: number; y: number; z: number; key: string; kind: TextKind; to?: 'right' }
  /** `icon`: an item id (its icon, its tier-coloured name, the "better" arrow);
   *  `at`: where it dropped — its icon flies from there to the bag. */
  | { t: 'toast'; key: string; params?: Record<string, string | number>; icon?: string; at?: { x: number; y: number; z: number } }
  /**
   * What came out of a chest, on a small parchment badge over it (owner, 2026-12-14: "+283" and "1 potion" were gone before they
   * were read): the words and what was gained beside them ("+283" and a coin, "+1 potion" and a flask). `slot`: which of the
   * chest's finds it is, so the badges stand one over the other. It stays `REWARD_MS`.
   */
  | { t: 'reward'; x: number; y: number; z: number; icon: 'coin' | 'potion' | 'mana' | 'heal'; amount?: number; key?: string; slot?: number }
  /** Coins picked up in the world: they pop out where they lay and fly to the coins badge (`FloatLayer`). */
  /** How many one attack of his struck (from two on), on a badge over the middle of them (#322). */
  | { t: 'tally'; x: number; y: number; z: number; n: number }
  | { t: 'coins'; x: number; y: number; z: number; n: number }
  | { t: 'flash'; color: string; strength: number }
  /** A blow on the hero: `strength` for the red frame, `from` whoever dealt it (the arc that points at them); `cry` (#284): he cries out, a hard cry for a `hard` blow (`audio/hitCry.ts`). */
  | { t: 'hurt'; strength: number; cry?: boolean; hard?: boolean; from?: { x: number; z: number } }

export const hudEvents: HudEvent[] = []

/**
 * A line said over someone's head (a boss's shout at a beat of its fight, #74; the hero's monologue; a captive's cry), for
 * `BossBarkLayer` to say. They QUEUE (owner: "all monolog events should queue up"): the next one waits until the line up has
 * been said to its end, recording included, so no line is cut off mid-sentence. The same line twice in the queue is said once;
 * one that has waited longer than `BARK_STALE_MS` is no longer about what is happening and is dropped.
 */
export interface Bark { unit: number; key: string; at: number; ttl?: number }
export const BARK_QUEUE_MAX = 6
export const BARK_STALE_MS = 15000
const barks: Bark[] = []
const nowMs = (): number => (typeof performance !== 'undefined' ? performance.now() : Date.now())
/** `ttl`: a line that is only worth saying at once (a warning of what is about to happen) is dropped after this many ms of waiting. */
export const sayBark = (unit: number, key: string, ttl?: number): void => {
  if (barks.some(b => b.key === key)) return
  if (barks.length >= BARK_QUEUE_MAX) barks.shift()
  barks.push({ unit, key, at: nowMs(), ttl })
}
/** This line is waiting its turn. */
export const barkQueued = (key: string): boolean => barks.some(b => b.key === key)
/** The next line to say (null: none waiting). Stale ones are dropped on the way. */
export const takeBark = (): Bark | null => {
  const now = nowMs()
  while (barks.length && now - barks[0]!.at > (barks[0]!.ttl ?? BARK_STALE_MS)) barks.shift()
  return barks.shift() ?? null
}
/** Lines waiting (tests, and a scene left: `clearBarks`). */
export const barksWaiting = (): number => barks.length
export const clearBarks = (): void => { barks.length = 0 }
export const pushHud = (e: HudEvent): void => {
  if (hudEvents.length < 96) hudEvents.push(e)
}
