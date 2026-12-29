import { reactive, ref, toRaw, watch } from 'vue'
import { flushPersist, getState, setStates } from '@/use/useGameState'
import { ARENA_MILESTONES } from '../data/arena'
import { saveDataVersion } from '@/use/useSaveStatus'
import {
  LEVEL_KEY, GOLD_KEY, STORY_KEY, QUESTS_DONE_KEY, HERO_KEY, INVENTORY_KEY, QUESTS_KEY, WORLD_KEY, STATS_KEY,
  TUTORIAL_KEY, VERSION_KEY, META_KEY
} from '@/keys'
import { SHELF_REFRESHES, dayKey, stockShelf, type Stock } from '../rareShelf'
import { RESTED_CAP, accrueRested } from '../rested'
import {
  CONTRACT_REP, GIFT_GOLD, REP_BLESSING, REP_GIFT, contractGold, countDeeds, giftItem, postContracts, type Contract, type VisitDeeds
} from '../contracts'
import type { ZoneId } from '../data/items'
import { weekKey } from '../arenaWeek'
import { ATTRS, ATTR_START, POINTS_PER_LEVEL, startAttrs, type Attr, type AttrBlock } from '../data/attributes'
import { AFTER_MAX_LEVEL, MASTERY_MIN_SKILLS, MAX_SKILL_RANK, addXp, levelCap, masteryEarned, rankLevel, rankPrice, xpToNext, xpToReach } from '../data/progression'
import { ACTIVE_SLOTS, MAX_PASSIVE_SLOTS, PASSIVE_SLOTS, SKILL_BY_ID, meetsSkill, slotLevel, slotOpenAt, slotsOpenAt, priceOf as skillPriceOf, CLASSES, isPrestige } from '../data/skills'
import { knowsParents, prestigeDerived, trialPassed } from '../data/prestige'
import { attrWeights, blowWith, isUpgrade, itemScore } from '../data/upgrade'
import { EQUIP_SLOTS, ITEM_BY_ID, noGear, priceOf as itemPriceOf, sellValue, sellable, slotOf, type EquipSlot } from '../data/items'
import { FORGE_MAX, MAX_FORGE_LEVEL, clampForgeLevel, forgeCost } from '../data/forge'
import { HERB_CAP, isPlant } from '../data/plants'
import { MAT_CAP, ORE_CAP, ORE_IDS, POUCH_IDS, isMat, isOre, pouchPrice, type MatId, type OreId } from '../data/ores'
import {
  HEROIC_MAX, INFERNAL_FORGE_FLAG, INFERNAL_FORGE_GLASS, INFERNAL_FORGE_GOLD, LEVIATHAN_SCALE_FLAG, MARKS_GLASS, SCALE_GIVEN_FLAG, heroicCost
} from '../data/relics'
import { FIFTH_PASSIVE_FLAG } from '../data/siege'
import { infernalId } from '../data/items'
import { cageOf } from '../data/cages'
import { defaultSiege, normalizeSiege, type SiegeSave } from '../data/siege'
import { ARM_DISCOUNT, defaultFair, normalizeFair, type FairSave } from '../fair'
import { FORT, MAP_BEAT_FLAG, RESCUES, STORY_QUESTS, advance, breakingDerived, mapBeat, onZoneWon, purgedFlag, type MapBeat } from '../data/breaking'
import { invadedFlag } from '../data/invasion'
import { RECIPE_BY_ID, gradeMakes, type Grade } from '../data/smithing'
import { ELIXIR_BY_ID, ELIXIR_CAP, ELIXIR_IDS, brewFee, isElixir, type ElixirId } from '../data/elixirs'
import { BATTLE_MIN_ITEMS, BATTLE_ROW, CUPS_ANTE, CUPS_BONUS_ROW, CUPS_ROW, MEMORY_ROW, battleFee, cupsPayout, battleXp, gamblerTable, prizeOf } from '../gamble'
import { DUG_FLAG, PIECES_NEEDED, TREASURE_ERRAND, TREASURE_ZONE, isPiece, piecesIn } from '../data/treasure'
import { ESCORT_PAY, MIMIC_PAY, TASK_XP, countTaskDeeds, mimicTask, postTasks, taskGold, type TaskDeeds, type TownTask } from '../townTasks'
import { errandDef, type ErrandDef, type ErrandReward } from '../data/errands'
import { countTalk, countVisit, errandState, handInCost, settle, type ErrandDeeds, type ErrandSave, type ErrandState, type ErrandWorld } from '../errands'
import { FACTIONS, FRIEND_DISCOUNT, QUEST_BY_ID, REP_FRIEND, REP_MAX, REP_MIN, choiceOpen, type FactionId } from '../data/quests'
import { MAP, NODE_BY_ID, TOWNS, ZONES, nodeOpen, nodeReachable, type NodeId, type TownId } from '../data/zones'
import { heroStats, shopDiscount, sumBuild, type HeroBuild } from '../sim/stats'
import type { UnitStats } from '../sim/types'
import { heroGenderOf, type HeroGender } from '../art/heroPortrait'
import { setHeroForm } from '@/i18n/gendered'
import { KING_CALL_GIFT, KING_GIFT_TIP } from '../data/kingCall'

/**
 * ─── The player profile ──────────────────────────────────────────────────────
 *
 * One reactive object the menus bind to and a zone visit reads its hero from.
 * It is persisted into the single `bcross_state` blob as a handful of `bc_*`
 * fields (see `src/keys.ts`) at CHECKPOINTS — a zone finished, a purchase, a
 * point spent, a quest decided — never per frame.
 *
 * Every field has a default and `loadProfile()` fills anything missing, so an
 * older save (or a partial cloud row) always hydrates into a complete profile.
 */

/** Bumped when a structured field changes shape. 2: three more equipment
 *  slots (head, hands, feet); a version 1 save loads with them empty.
 *  3: the afterplay (`world.afterplay`, `hero.ranks`, levels past 30); a
 *  version 2 save loads with rank 1 everywhere, and with the afterplay open
 *  if its Rift is already cleared. */
export const SAVE_VERSION = 3

export interface HeroSave {
  /** XP into the current level. */
  xp: number
  /** Attribute points as allocated (the base 5 included). */
  attrs: AttrBlock
  /** Points not yet spent. */
  points: number
  /** How many of them the player has already been shown on the character
   *  page (#108): the button pulses only for points beyond these, so it goes
   *  quiet once the page is opened and wakes again at the next level. */
  pointsSeen: number
  /** How many slots of each kind the player has already seen open (the unlock reveal plays for the ones beyond). */
  slotsSeen: { active: number; passive: number }
  /** Every skill the hero has learned. */
  learned: string[]
  /** The six active slots and the three passive slots ('' = empty). */
  active: string[]
  passive: string[]
  /** The boy hero or the girl hero (roadmap #71), chosen on the first boot
   *  and changed on the character page. A save from before the choice has
   *  none and loads as the boy hero it always played. */
  gender: HeroGender
  /** Skill ranks bought in the afterplay (save version 3), skill id → 2..3.
   *  A skill not listed is rank 1. */
  ranks: Record<string, number>
  /** Skills mastered with mastery points (#168), by id. */
  mastered: string[]
}

export interface InventorySave {
  /** Owned item ids (each named item is owned once). */
  items: string[]
  /** What is worn, by slot (null: empty). Head, hands and feet came with
   *  save version 2; an older save has no such keys and loads them empty. */
  equipped: Record<EquipSlot, string | null>
  /** Ids the player has not looked at yet (the "NEW" dot). */
  fresh: string[]
  /** Potions carried into each zone. */
  potions: number
  /** Mana potions in stock: found in chests or bought, kept between visits,
   *  never more than the belt has slots (`potions`). */
  manaPotions: number
  /** Upgrade levels by item id, +1..+5 (roadmap #90). A sold piece loses its. */
  upgrades: Record<string, number>
  /** The herb pouch: how many of each plant (roadmap #88), up to HERB_CAP. */
  herbs: Record<string, number>
  /** The ore pouch: nuggets of each metal (roadmap #99), up to ORE_CAP; and
   *  every metal ever mined (its smithing recipes are known). */
  ores: Record<string, number>
  oresFound: string[]
  /** A town smith has taught the hero smithing (#99, D122). */
  smithing: boolean
  /** Elixirs brewed by the alchemist (roadmap #87), up to ELIXIR_CAP of each,
   *  and the one the third flask pours ('' when none is carried). */
  elixirs: Record<string, number>
  elixirPick: string
  /** Heroic+ ranks by item id, 1..HEROIC_MAX (afterplay §2.4). A save from before has none. */
  heroic: Record<string, number>
  /** Pieces remade as their Infernal twins at a smith (afterplay §2.4; the Hexsmith's trial counts them). */
  infernalForged: number
}

export interface QuestSave {
  /** Quest id → the choice made. Permanent. */
  done: Record<string, string>
  rep: Record<FactionId, number>
  /** Errands taken (roadmap #85, #86, #89): where each stands. */
  errands: Record<string, ErrandSave>
}

export interface WorldSave {
  /** Nodes cleared (zones) or visited (towns). */
  cleared: string[]
  /** World-state flags written by quest choices. */
  flags: string[]
  /** The last place the hero entered (a zone, a town, the colosseum). */
  at: NodeId
  /** Where the hero's token stands on the world map, as fractions of the sheet
   *  (like `MAP[].at`): he walks it freely (roadmap #67). */
  pos: [number, number]
  /** Visits per zone (seeds the next layout). */
  visits: Record<string, number>
  /** The colosseum's best: waves survived. */
  arenaBest: number
  /** One-time chests already emptied ("zone:role": a puzzle's, a secret's). */
  chests: string[]
  /** Zone mastery (roadmap #70), per zone: bosses beaten and chests opened. */
  mastery: Record<string, ZoneMasterySave>
  /** Dialogue memory (`game/talk.ts`): who the hero has met (`<npc>`) and
   *  what was said (`<npc>.<topic>`), so nobody introduces themselves twice. */
  said: string[]
  /** Pieces of the treasure map found (roadmap #89), by piece id. */
  pieces: string[]
  /** The afterplay is open (docs/gdd-afterplay.md, save version 3): the Void
   *  Lord fell in the Rift and the level cap is 60. Older saves derive it from
   *  a cleared Rift. */
  afterplay: boolean
}

/** What the hero has made of a zone over all his visits (roadmap #70). */
export interface ZoneMasterySave {
  /** Bosses beaten (branch bosses and the finale's) and chests opened, all visits. */
  bosses: number
  chests: number
  /** The best visit's share of its bosses and chests, in percent. */
  best: number
  /** Visits that took every boss and every chest. */
  full: number
}

export interface StatsSave {
  kills: number
  deaths: number
  runs: number
  playSeconds: number
  bestLevel: number
  /** Every point of XP ever earned, still counting past the level cap: the
   *  leaderboard's score. Read it through `lifetimeXp()`. */
  xpEarned: number
}

/** The rare shelves (roadmap #19): stocked for one day at a time. */
export interface ShelfSave {
  /** The day (`dayKey`) the shelves below were stocked for. */
  day: string
  /** Merchant id → the pieces on their rare shelf today (bought ones stay
   *  listed and show as owned). */
  wares: Record<string, string[]>
  /** Merchant id → times re-stocked today (seeds the next stock). */
  rolls: Record<string, number>
  /** Rewarded re-stocks used today, over all merchants. */
  used: number
}

/** Day-to-day state on top of progress (`bc_meta`). A save from before any
 *  of it loads the defaults. */
/** A saved build (roadmap #14): the loadout and the gear, by slot. */
export interface PresetSave {
  /** The player's name for it ('' = the default "Build n"). */
  name: string
  active: string[]
  passive: string[]
  equipped: Record<EquipSlot, string | null>
}

/** The faction contracts on the boards (roadmap #15): posted for one day. */
export interface ContractsSave {
  day: string
  list: Contract[]
}

/** The colosseum's week (roadmap #10). */
export interface ArenaWeekSave {
  /** The ISO week the best below belongs to. */
  week: string
  best: number
}

/** The cup stand (#136): wins in a row, the day (`dayKey`) of the last free round, and whether the very first round was played. */
export interface CupsState { row: number; day: string; seen: boolean }

export interface MetaSave {
  shelf: ShelfSave
  arena: ArenaWeekSave
  contracts: ContractsSave
  /** Factions whose +3 gift was collected. */
  repGifts: FactionId[]
  /** Two build presets (null: not saved yet). */
  presets: (PresetSave | null)[]
  /** Times the healer's respec was bought (the first is free). */
  respecs: number
  /** When the save was last written (ms since 1970): the start of an absence. */
  lastSeen: number
  /** Seconds of double kill XP waiting (roadmap #9). */
  rested: number
  /** The town boards' tasks of the day (roadmap #85), by town. */
  tasks: { day: string; towns: Partial<Record<TownId, TownTask[]>> }
  /** The gamblers' winning rows (roadmap #91, #92): games won in a row at
   *  the memory stand and at the item battle. */
  /** Wins in a row: at the memory stand, and at each item-battle table (by
   *  gambler, #115). `battle` is the old shared row, read once into Sunford's. */
  gamble: { memory: number; battle: number; rows: Record<string, number>; cups: CupsState }
  /** The Siege of Bastion (afterplay §8): wins, Marks, milestones, the bell's count (`data/siege.ts`). */
  siege: SiegeSave
  /** The fort's fair games (afterplay §9): rows, bests, the prize cap, what is owed (`game/fair.ts`). */
  fair: FairSave
  /** The coins the visit being played already paid into the purse (#196): a reload rebuilds the same visit
   *  (same seed) with its coins lying again, so the first `gold` of the new run are not paid twice. */
  visitGold: { key: string; gold: number } | null
  /** The same for experience: the XP the visit being played already paid into the profile (it is paid as it is earned, on every kill). */
  visitXp: { key: string; xp: number } | null
}

/** What the last absence added to the rested pool, in seconds (0: nothing
 *  to announce). The map shows it once and clears it. */
export const restedGain = ref(0)

export interface Profile {
  level: number
  gold: number
  /** Zones cleared at least once (the save-merge "story" score). */
  story: number
  /** Runs won plus quests decided. */
  questsDone: number
  hero: HeroSave
  inv: InventorySave
  quests: QuestSave
  world: WorldSave
  stats: StatsSave
  /** One-time flags (true) and the control coach's per-glyph success counts. */
  tips: Record<string, true | number>
  meta: MetaSave
}

/** A place's own spot on the map sheet (fractions): where the hero stands at it. */
export const mapSpot = (id: NodeId): [number, number] => {
  const at = NODE_BY_ID[id]?.at ?? [0.265, 0.625]
  return [at[0], at[1]]
}

const emptySlots = (n: number): string[] => new Array<string>(n).fill('')

const defaultHero = (): HeroSave => {
  // A militia recruit: one trick learned on the drill ground, so the very
  // first fight already has a button to press.
  const active = emptySlots(ACTIVE_SLOTS)
  active[0] = 'shieldSlam'
  return { xp: 0, attrs: startAttrs(), points: 0, pointsSeen: 0, slotsSeen: { active: slotsOpenAt('active', 1, ACTIVE_SLOTS), passive: slotsOpenAt('passive', 1, PASSIVE_SLOTS) }, learned: ['shieldSlam'], active, passive: emptySlots(PASSIVE_SLOTS), gender: 'm', ranks: {}, mastered: [] }
}

const defaultInv = (): InventorySave => ({
  items: ['rustedShortsword', 'woodenBuckler', 'paddedTunic'],
  // No cap, gloves or boots: the first ones found are the first ones worn.
  equipped: { ...noGear(), main: 'rustedShortsword', off: 'woodenBuckler', body: 'paddedTunic' },
  fresh: [],
  potions: 3,
  manaPotions: 0,
  upgrades: {},
  herbs: {},
  ores: {},
  oresFound: [],
  smithing: false,
  elixirs: {},
  elixirPick: '',
  heroic: {},
  infernalForged: 0
})

const defaults = (): Profile => ({
  level: 1,
  gold: 0,
  story: 0,
  questsDone: 0,
  hero: defaultHero(),
  inv: defaultInv(),
  quests: { done: {}, rep: { order: 0, syndicate: 0, circle: 0 }, errands: {} },
  world: { cleared: [], flags: [], at: 'plains', pos: mapSpot('plains'), visits: {}, arenaBest: 0, chests: [], mastery: {}, said: [], pieces: [], afterplay: false },
  stats: { kills: 0, deaths: 0, runs: 0, playSeconds: 0, bestLevel: 1, xpEarned: 0 },
  tips: {},
  meta: { shelf: { day: '', wares: {}, rolls: {}, used: 0 }, arena: { week: '', best: 0 }, contracts: { day: '', list: [] }, repGifts: [], presets: [null, null], lastSeen: 0, rested: 0, respecs: 0, tasks: { day: '', towns: {} }, gamble: { memory: 0, battle: 0, rows: {}, cups: { row: 0, day: '', seen: false } }, siege: defaultSiege(), fair: defaultFair(), visitGold: null, visitXp: null }
})

const num = (v: unknown, d: number): number => (typeof v === 'number' && Number.isFinite(v) ? v : typeof v === 'string' && Number.isFinite(Number(v)) ? Number(v) : d)
const obj = <T extends object>(v: unknown, d: T): T => (v && typeof v === 'object' && !Array.isArray(v) ? { ...d, ...(v as T) } : d)
const strs = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : [])

/** A deep copy of plain data. JSON, like the blob's own trip to storage: it
 *  sees through Vue proxies (`structuredClone` throws on them), runs in every
 *  WebView a portal serves, and gives exactly what a reload would read back. */
const plain = <T>(v: T): T => JSON.parse(JSON.stringify(toRaw(v))) as T

/** A stored field as the profile may keep it: a copy, never the blob's own. */
const stored = (key: string): unknown => {
  const v = getState(key)
  return v !== null && typeof v === 'object' ? plain(v) : v
}

export const profile: Profile = reactive(defaults())

/**
 * Read the persisted fields into the reactive profile (fills defaults, drops
 * anything the game no longer knows).
 *
 * The profile gets COPIES. Holding the blob's own nested arrays would make
 * every in-memory change an edit of the save, written out by the next
 * unrelated write (a volume change) before any checkpoint took it. The profile
 * reaches the blob through `saveProfile` and nothing else.
 */
export const loadProfile = (): void => {
  const d = defaults()
  // Clamped to the afterplay's cap here, to the hero's own once the world is read.
  profile.level = Math.max(1, Math.min(AFTER_MAX_LEVEL, Math.round(num(getState(LEVEL_KEY), 1))))
  profile.gold = Math.max(0, Math.round(num(getState(GOLD_KEY), 0)))
  profile.story = Math.max(0, Math.round(num(getState(STORY_KEY), 0)))
  profile.questsDone = Math.max(0, Math.round(num(getState(QUESTS_DONE_KEY), 0)))

  const hero = obj(stored(HERO_KEY), d.hero)
  const attrs = obj(hero.attrs, d.hero.attrs)
  for (const a of ATTRS) attrs[a] = Math.max(1, Math.round(num(attrs[a], 5)))
  hero.attrs = attrs
  hero.xp = Math.max(0, num(hero.xp, 0))
  hero.points = Math.max(0, Math.round(num(hero.points, 0)))
  hero.pointsSeen = Math.min(hero.points, Math.max(0, Math.round(num(hero.pointsSeen, 0))))
  hero.learned = strs(hero.learned).filter(id => SKILL_BY_ID[id])
  const slots = (v: unknown, n: number, kind: 'active' | 'passive'): string[] => {
    const out = strs(v).slice(0, n).map(id => (SKILL_BY_ID[id]?.kind === kind && hero.learned.includes(id) ? id : ''))
    while (out.length < n) out.push('')
    return out
  }
  hero.active = slots(hero.active, ACTIVE_SLOTS, 'active')
  // Up to the fifth slot here; sized to what the hero has earned once the world is read.
  hero.passive = slots(hero.passive, MAX_PASSIVE_SLOTS, 'passive')
  // The hero is always the boy (owner, 2026-12-23): a save that picked the girl loads as the boy, as does one from before the
  // hero choice or with a bad value.
  hero.gender = 'm'
  // A save from before the afterplay (v2) has no ranks: every skill is rank 1.
  const ranks = obj(hero.ranks, {}) as Record<string, unknown>
  hero.ranks = {}
  for (const [id, v] of Object.entries(ranks)) {
    const r = Math.min(MAX_SKILL_RANK, Math.round(num(v, 1)))
    if (r > 1 && hero.learned.includes(id)) hero.ranks[id] = r
  }
  // A save from before mastery (#168) has none; a mastered skill no longer learned is dropped.
  hero.mastered = strs(hero.mastered).filter(id => hero.learned.includes(id))
  profile.hero = hero
  setHeroForm(hero.gender)

  const inv = obj(stored(INVENTORY_KEY), d.inv)
  inv.items = [...new Set(strs(inv.items).filter(id => ITEM_BY_ID[id]))]
  // Exactly the slots the game has now: a slot an older save does not know
  // (head, hands, feet) is empty, and a key it no longer knows is dropped.
  const worn = obj(inv.equipped, d.inv.equipped)
  const eq = noGear()
  for (const s of EQUIP_SLOTS) {
    const id = worn[s]
    if (typeof id === 'string' && id && inv.items.includes(id) && ITEM_BY_ID[id]?.slot === slotOf(s)) eq[s] = id
  }
  // One ring cannot be worn on both hands.
  if (eq.trinket2 && eq.trinket2 === eq.trinket1) eq.trinket2 = null
  inv.equipped = eq
  inv.fresh = strs(inv.fresh).filter(id => inv.items.includes(id))
  inv.potions = Math.max(1, Math.min(5, Math.round(num(inv.potions, 3))))
  // A save from before mana potions has none.
  inv.manaPotions = Math.max(0, Math.min(inv.potions, Math.round(num(inv.manaPotions, 0))))
  // A save from before upgrades has none; a level out of range (there is no
  // top, only the maths' own ceiling) or of a piece no longer owned is dropped.
  const ups = obj(inv.upgrades, {}) as Record<string, unknown>
  inv.upgrades = {}
  for (const [id, v] of Object.entries(ups)) {
    const lvl = Math.round(num(v, 0))
    if (inv.items.includes(id) && lvl >= 1) inv.upgrades[id] = clampForgeLevel(lvl)
  }
  // A save from before the herb pouch has none; only plants the game knows.
  const herbs = obj(inv.herbs, {}) as Record<string, unknown>
  inv.herbs = {}
  for (const [id, v] of Object.entries(herbs)) {
    const n = Math.round(num(v, 0))
    if (isPlant(id) && n > 0) inv.herbs[id] = Math.min(HERB_CAP, n)
  }
  // A save from before ore has no pouch; only the metals, and the afterplay's
  // Demonglass and Mythic Ichor (phase 8), each to its own cap.
  const ores = obj(inv.ores, {}) as Record<string, unknown>
  inv.ores = {}
  for (const [id, v] of Object.entries(ores)) {
    const n = Math.round(num(v, 0))
    if (isOre(id) && n > 0) inv.ores[id] = Math.min(ORE_CAP, n)
    else if (isMat(id) && n > 0) inv.ores[id] = Math.min(MAT_CAP, n)
  }
  inv.oresFound = Array.isArray(inv.oresFound) ? ORE_IDS.filter(o => (inv.oresFound as unknown[]).includes(o)) : []
  for (const id of Object.keys(inv.ores)) if (!inv.oresFound.includes(id)) inv.oresFound.push(id)
  inv.smithing = inv.smithing === true
  // A save from before the alchemist has no elixirs; only the six he brews.
  const elix = obj(inv.elixirs, {}) as Record<string, unknown>
  inv.elixirs = {}
  for (const [id, v] of Object.entries(elix)) {
    const n = Math.round(num(v, 0))
    if (isElixir(id) && n > 0) inv.elixirs[id] = Math.min(ELIXIR_CAP, n)
  }
  inv.elixirPick = typeof inv.elixirPick === 'string' && (inv.elixirs[inv.elixirPick] ?? 0) > 0 ? inv.elixirPick : firstElixir(inv.elixirs)
  // A save from before Heroic+ (afterplay phase 8) has no ranks; a rank of a piece no longer owned is dropped.
  const her = obj(inv.heroic, {}) as Record<string, unknown>
  inv.heroic = {}
  for (const [id, v] of Object.entries(her)) {
    const r = Math.min(HEROIC_MAX, Math.round(num(v, 0)))
    if (inv.items.includes(id) && r >= 1) inv.heroic[id] = r
  }
  inv.infernalForged = Math.max(0, Math.round(num(inv.infernalForged, 0)))
  profile.inv = inv

  const quests = obj(stored(QUESTS_KEY), d.quests)
  quests.done = obj(quests.done, {})
  const rep = obj(quests.rep, d.quests.rep)
  for (const f of FACTIONS) rep[f] = Math.max(REP_MIN, Math.min(REP_MAX, Math.round(num(rep[f], 0))))
  quests.rep = rep
  // A save from before errands has none; an errand the game no longer has is
  // kept (a later build may bring it back) but cleaned to numbers.
  const errands = obj(quests.errands, {}) as Record<string, unknown>
  quests.errands = {}
  for (const [id, v] of Object.entries(errands)) {
    if (!v || typeof v !== 'object') continue
    const e = v as Partial<ErrandSave>
    quests.errands[id] = { step: Math.max(0, Math.round(num(e.step, 0))), have: Math.max(0, Math.round(num(e.have, 0))), done: e.done === true }
  }
  profile.quests = quests

  const storedWorld = stored(WORLD_KEY)
  const world = obj(storedWorld, d.world)
  world.cleared = [...new Set(strs(world.cleared).filter(id => NODE_BY_ID[id]))]
  world.flags = [...new Set(strs(world.flags))]
  world.visits = obj(world.visits, {})
  world.arenaBest = Math.max(0, Math.round(num(world.arenaBest, 0)))
  // A save from before one-time chests has opened none.
  world.chests = [...new Set(strs(world.chests))]
  // A save from before zone mastery has mastered nothing yet.
  const mastery: Record<string, ZoneMasterySave> = {}
  for (const [z, m] of Object.entries(obj(world.mastery, {}) as Record<string, unknown>)) {
    const v = obj(m, { bosses: 0, chests: 0, best: 0, full: 0 })
    mastery[z] = {
      bosses: Math.max(0, Math.round(num(v.bosses, 0))), chests: Math.max(0, Math.round(num(v.chests, 0))),
      best: Math.max(0, Math.min(100, Math.round(num(v.best, 0)))), full: Math.max(0, Math.round(num(v.full, 0)))
    }
  }
  world.mastery = mastery
  // A save from before the conversations has no memory: everyone is met anew.
  world.said = [...new Set(strs(world.said))]
  // A save from before the treasure map has no pieces.
  world.pieces = [...new Set(strs(world.pieces))]
  if (!NODE_BY_ID[world.at]) world.at = 'plains'
  // A save from before the hero walked the map freely: he stands at his place.
  // (Read off what was stored: the defaults would stand him at the plains.)
  world.pos = validPos((storedWorld as { pos?: unknown } | null)?.pos) ?? mapSpot(world.at)
  // A save from before the afterplay (v2) whose hero already beat the Void
  // Lord opens it on load.
  world.afterplay = world.afterplay === true || world.cleared.includes(AFTERPLAY_NODE)
  profile.world = world
  profile.level = Math.min(profile.level, levelCap(world.afterplay))
  // The fifth passive slot (the siege's Veteran's Instinct, afterplay §8.6); skills in slots the level has not opened yet move to open ones.
  syncPassiveSlots()
  // A save from before the slots opened by level has seen them all open: the reveal is for the next ones.
  const seen = obj(profile.hero.slotsSeen, {}) as { active?: unknown; passive?: unknown }
  profile.hero.slotsSeen = {
    active: seen.active === undefined ? slotsOpenAt('active', profile.level, ACTIVE_SLOTS) : Math.max(0, Math.min(ACTIVE_SLOTS, Math.round(num(seen.active, 0)))),
    passive: seen.passive === undefined ? slotsOpenAt('passive', profile.level, profile.hero.passive.length) : Math.max(0, Math.min(MAX_PASSIVE_SLOTS, Math.round(num(seen.passive, 0))))
  }
  reconcileStory()

  profile.stats = obj(stored(STATS_KEY), d.stats)
  profile.tips = obj(stored(TUTORIAL_KEY), {})

  const meta = obj(stored(META_KEY), d.meta)
  const shelf = obj(meta.shelf, d.meta.shelf)
  const wares: Record<string, string[]> = {}
  for (const [n, ids] of Object.entries(obj(shelf.wares, {}) as Record<string, unknown>)) wares[n] = strs(ids).filter(id => ITEM_BY_ID[id])
  const rolls: Record<string, number> = {}
  for (const [n, r] of Object.entries(obj(shelf.rolls, {}) as Record<string, unknown>)) rolls[n] = Math.max(0, Math.round(num(r, 0)))
  meta.shelf = { day: typeof shelf.day === 'string' ? shelf.day : '', wares, rolls, used: Math.max(0, Math.round(num(shelf.used, 0))) }
  // Presets (#14): kept as saved; what no longer exists is dropped on load.
  const presets: (PresetSave | null)[] = []
  for (let i = 0; i < PRESETS; i++) {
    const v = Array.isArray(meta.presets) ? (meta.presets[i] as unknown) : null
    if (!v || typeof v !== 'object') { presets.push(null); continue }
    const o = v as Partial<PresetSave>
    const ids = (a: unknown, n: number): string[] => { const out = strs(a).slice(0, n).map(id => (SKILL_BY_ID[id] ? id : '')); while (out.length < n) out.push(''); return out }
    const eq = noGear()
    const src = obj(o.equipped, {} as Record<string, unknown>)
    for (const s of EQUIP_SLOTS) { const id = src[s]; if (typeof id === 'string' && ITEM_BY_ID[id]) eq[s] = id }
    presets.push({ name: typeof o.name === 'string' ? o.name.slice(0, PRESET_NAME_MAX) : '', active: ids(o.active, ACTIVE_SLOTS), passive: ids(o.passive, MAX_PASSIVE_SLOTS), equipped: eq })
  }
  meta.presets = presets
  meta.respecs = Math.max(0, Math.round(num(meta.respecs, 0)))
  // A save from before the siege (afterplay §8) has fought none.
  meta.siege = normalizeSiege(meta.siege)
  // A save from before the fair games (afterplay §9) has played none.
  meta.fair = normalizeFair(meta.fair)
  const aw = obj(meta.arena, d.meta.arena)
  meta.arena = { week: typeof aw.week === 'string' ? aw.week : '', best: Math.max(0, Math.round(num(aw.best, 0))) }
  // Contracts (#15): a day's list as posted; anything malformed is dropped
  // and the board posts afresh.
  const cs = obj(meta.contracts, d.meta.contracts)
  const list = Array.isArray(cs.list) ? cs.list.filter((c): c is Contract =>
    !!c && typeof c === 'object' && FACTIONS.includes((c as Contract).faction) && ['slay', 'clear', 'chests'].includes((c as Contract).kind) &&
    Number.isFinite((c as Contract).n) && Number.isFinite((c as Contract).have)) : []
  meta.contracts = list.length === FACTIONS.length && typeof cs.day === 'string' ? { day: cs.day, list } : { day: '', list: [] }
  meta.repGifts = strs(meta.repGifts).filter((f): f is FactionId => FACTIONS.includes(f as FactionId))
  // The boards' tasks (#85): a day's lists as posted; anything malformed is
  // dropped and that board posts afresh.
  const ts = obj(meta.tasks, d.meta.tasks)
  const towns: Partial<Record<TownId, TownTask[]>> = {}
  for (const [town, l] of Object.entries(obj(ts.towns, {}))) {
    if (!(town in TOWNS) || !Array.isArray(l)) continue
    const ok = l.filter((t): t is TownTask => !!t && typeof t === 'object' && ['slay', 'gather', 'escort'].includes((t as TownTask).kind) &&
      Number.isFinite((t as TownTask).n) && Number.isFinite((t as TownTask).have))
    if (ok.length) towns[town as TownId] = ok
  }
  meta.tasks = { day: typeof ts.day === 'string' ? ts.day : '', towns }
  // A save from before the gamblers has no winning rows.
  const gm = obj(meta.gamble, d.meta.gamble) as Record<string, unknown>
  const cu = obj(gm.cups, d.meta.gamble.cups as unknown as Record<string, unknown>) as Record<string, unknown>
  const rows: Record<string, number> = {}
  const rawRows = gm.rows && typeof gm.rows === 'object' ? gm.rows as Record<string, unknown> : {}
  for (const [k, v] of Object.entries(rawRows)) rows[k] = Math.max(0, Math.min(BATTLE_ROW - 1, Math.round(num(v, 0))))
  // A save from before #115 kept one row for both tables: it was Sunford's.
  const legacy = Math.max(0, Math.min(BATTLE_ROW - 1, Math.round(num(gm.battle, 0))))
  if (legacy && rows.sunfordGambler === undefined) rows.sunfordGambler = legacy
  meta.gamble = {
    memory: Math.max(0, Math.min(MEMORY_ROW - 1, Math.round(num(gm.memory, 0)))),
    battle: 0,
    rows,
    cups: {
      row: Math.max(0, Math.min(CUPS_ROW - 1, Math.round(num(cu.row, 0)))),
      day: typeof cu.day === 'string' ? cu.day : '',
      seen: cu.seen === true
    }
  }
  // Rested (#9): the absence since the last save fills the pool. The new
  // last-seen is written by the next save; a reload before it reads the same
  // two numbers again and comes to the same pool.
  const now = Date.now()
  const r = accrueRested(Math.min(RESTED_CAP, Math.max(0, num(meta.rested, 0))), Math.max(0, num(meta.lastSeen, 0)), now)
  meta.rested = r.pool
  meta.lastSeen = now
  const vg = meta.visitGold as { key?: unknown; gold?: unknown } | null | undefined
  meta.visitGold = vg && typeof vg.key === 'string' && num(vg.gold, 0) > 0 ? { key: vg.key, gold: Math.round(num(vg.gold, 0)) } : null
  const vx = meta.visitXp as { key?: unknown; xp?: unknown } | null | undefined
  meta.visitXp = vx && typeof vx.key === 'string' && num(vx.xp, 0) > 0 ? { key: vx.key, xp: Math.round(num(vx.xp, 0)) } : null
  // Only ever raised here: a later re-read (a cloud row landing) must not
  // take back a welcome the map has not shown yet.
  if (r.gained > 0) restedGain.value = r.gained
  profile.meta = meta
  // What the afterplay owes this save now that phase 8 has it to give (siege pieces, Demonglass, the Scale).
  claimAfterplayDues()
}

/**
 * A sandboxed run writes nothing: the intro's made-up hero (#130, `intro/runner.ts`)
 * and, in DEV, the model bench or a probe that jumps to a late zone with a
 * made-up build.
 */
let saveSandbox = false
export const setSaveSandbox = (on: boolean): void => {
  saveSandbox = on
}

/**
 * Set once a save slot was loaded or a new game started (`saveSlots.ts`): the
 * blob already holds the NEW game and the page is about to reload, so the old
 * in-memory profile must never be written back over it by a checkpoint that
 * fires in the meantime.
 */
let profileReplaced = false
export const freezeProfile = (): void => {
  profileReplaced = true
}

/** Persist the whole profile (a checkpoint). Cheap: one debounced blob write.
 *  The blob gets copies, so play after a checkpoint waits for the next one. */
export const saveProfile = (): void => {
  if (saveSandbox) return
  if (profileReplaced) return
  profile.meta.lastSeen = Date.now()
  setStates({
    [VERSION_KEY]: SAVE_VERSION,
    [LEVEL_KEY]: profile.level,
    [GOLD_KEY]: profile.gold,
    [STORY_KEY]: profile.story,
    [QUESTS_DONE_KEY]: profile.questsDone,
    [HERO_KEY]: plain(profile.hero),
    [INVENTORY_KEY]: plain(profile.inv),
    [QUESTS_KEY]: plain(profile.quests),
    [WORLD_KEY]: plain(profile.world),
    [STATS_KEY]: plain(profile.stats),
    [TUTORIAL_KEY]: plain(profile.tips),
    [META_KEY]: plain(profile.meta)
  })
}

let loaded = false
/** The profile has been read from the save (before that it holds defaults,
 *  and writing it out would put a first-timer over the real save). */
export const profileLoaded = (): boolean => loaded
/** Load once, and re-load whenever a cloud hydrate lands new data. */
export const initProfile = (): void => {
  if (loaded) return
  loaded = true
  loadProfile()
  watch(saveDataVersion, () => loadProfile())
}

/** The tutorial level is the plains until they have been cleared once: its deaths cost nothing and its big blows are softened. */
export const TUTORIAL_NODE = 'plains'
export const tutorialLevelOpen = (): boolean => !profile.world.cleared.includes(TUTORIAL_NODE)

/** Has this save ever been played? (A first-timer boots into the opening fight.) */
export const isFreshProfile = (): boolean =>
  profile.level <= 1 && profile.story === 0 && profile.questsDone === 0 && profile.stats.runs === 0 && profile.stats.kills === 0

// ─── Who the hero is (roadmap #71) ───────────────────────────────────────────

/** The one-time flag (in `tips`) that the player has picked a hero. */
export const HERO_PICKED_TIP = 'heroPicked'

/**
 * Is the hero still to be chosen? Only a brand-new save, and only until a
 * pick: a returning player (any progress at all) never sees the choice, and
 * one who picked and reloaded before the first kill does not see it again.
 */
export const needsHeroChoice = (): boolean => isFreshProfile() && profile.tips[HERO_PICKED_TIP] !== true

/** Be the boy hero or the girl hero. Saved at once; every view of the hero
 *  (the rig, the portraits, the gendered lines) follows. */
export const setHeroGender = (g: HeroGender): void => {
  const gender = heroGenderOf(g)
  const changed = profile.hero.gender !== gender
  profile.hero.gender = gender
  setHeroForm(gender)
  if (changed) saveProfile()
}

/** The first-boot pick: the hero, and the flag that it was made. */
export const pickHero = (g: HeroGender): void => {
  profile.hero.gender = heroGenderOf(g)
  setHeroForm(profile.hero.gender)
  profile.tips[HERO_PICKED_TIP] = true
  saveProfile()
}

// ─── The hero as the sim wants him ───────────────────────────────────────────

export const heroBuild = (attrs: AttrBlock = profile.hero.attrs): HeroBuild => ({
  level: profile.level,
  attrs,
  equipped: profile.inv.equipped,
  passives: profile.hero.passive.filter(Boolean),
  blessings: blessings(),
  upgrades: profile.inv.upgrades,
  ranks: profile.hero.ranks,
  mastered: profile.hero.mastered,
  levelCap: heroLevelCap(),
  heroic: profile.inv.heroic
})

export const computeStats = (attrs: AttrBlock = profile.hero.attrs): UnitStats => heroStats(heroBuild(attrs))

/** Attribute totals with gear and passives (what skill requirements look at). */
export const totalAttrs = (): AttrBlock => sumBuild(heroBuild()).attrs

// ─── Progression ─────────────────────────────────────────────────────────────

// ─── The afterplay (docs/gdd-afterplay.md) ───────────────────────────────────

/** The zone whose finale (the Void Lord) opens the afterplay. */
export const AFTERPLAY_NODE: NodeId = 'rift'

/** Is the afterplay open (the Void Lord is dead)? */
export const afterplayOpen = (): boolean => profile.world.afterplay

/** The level this hero may reach now: 30, or 60 in the afterplay. */
export const heroLevelCap = (): number => levelCap(profile.world.afterplay)

/** Open the afterplay: the cap rises to 60. XP banked at 30 carries on into 31. */
export const openAfterplay = (): void => {
  if (profile.world.afterplay) return
  profile.world.afterplay = true
  // The bar was held full at the cap; anything past it levels on now.
  grantXp(0)
}

export const xp01 = (): number => (profile.level >= heroLevelCap() ? 1 : profile.hero.xp / Math.max(1, xpToNext(profile.level)))

/**
 * Lifetime XP: the leaderboard's score. Floored at what the level and bar
 * already prove, so the number can only ever grow.
 */
export const lifetimeXp = (): number =>
  Math.max(Math.round(profile.stats.xpEarned || 0), xpToReach(profile.level, AFTER_MAX_LEVEL) + Math.round(profile.hero.xp))

/** Grant XP; returns the levels gained (each is 3 attribute points). */
export const grantXp = (amount: number): number => {
  profile.stats.xpEarned = lifetimeXp() + Math.max(0, Math.round(amount))
  const r = addXp(profile.level, profile.hero.xp, amount, heroLevelCap())
  profile.level = r.level
  profile.hero.xp = r.xp
  if (r.gained > 0) {
    profile.hero.points += r.gained * POINTS_PER_LEVEL
    profile.stats.bestLevel = Math.max(profile.stats.bestLevel, r.level)
  }
  return r.gained
}

/** Points the character button should still pulse for (#108). */
export const unseenPoints = (): number => Math.max(0, profile.hero.points - profile.hero.pointsSeen)

/** The character page is open: every point waiting is seen. */
export const seePoints = (): void => {
  if (profile.hero.pointsSeen === profile.hero.points) return
  profile.hero.pointsSeen = profile.hero.points
  saveProfile()
}

export const spendPoint = (a: Attr, n = 1): boolean => {
  if (profile.hero.points < n || n <= 0) return false
  profile.hero.points -= n
  profile.hero.pointsSeen = Math.min(profile.hero.pointsSeen, profile.hero.points)
  profile.hero.attrs[a] += n
  saveProfile()
  return true
}

// ─── Skills ──────────────────────────────────────────────────────────────────

export const knows = (id: string): boolean => profile.hero.learned.includes(id)

/** The lesson being given away right now ('' none): the road teacher's gift (#136). Not saved.
 *  `camp`: a rescued teacher of the first visit's camp is teaching (#156). */
export const lesson = reactive({ free: '', camp: false })

/** The one-time flag (in `profile.tips`) that the camp's free lesson is taken (#156). */
export const CAMP_GIFT_TIP = 'campGift'

/** A teacher of this school has been met (#181, D4): the skills page's "schools met" row lights it. */
export const metTip = (cls: string): string => 'met:' + cls
export const markMet = (cls: string): void => {
  if (profile.tips[metTip(cls)] === true) return
  profile.tips[metTip(cls)] = true
  saveProfile()
}
/** Met a teacher of it, or learned from it. */
export const metClass = (cls: string): boolean => profile.tips[metTip(cls)] === true || profile.hero.learned.some(id => SKILL_BY_ID[id]?.cls === cls)

/** The first lesson bought in the rescued teachers' camp is on them, once (#156). */
const campGift = (id: string): boolean => lesson.camp && !profile.tips[CAMP_GIFT_TIP] && lesson.free !== id

/** What a trainer charges this hero: Charisma haggles, a friendly faction gives a discount. */
export const skillCost = (id: string): number => (lesson.free === id || campGift(id) ? 0 : skillFullCost(id))

/** The lesson's fee before any gift (a free lesson shows it struck through). */
export const skillFullCost = (id: string): number => {
  const s = SKILL_BY_ID[id]
  if (!s) return 0
  const f = CLASSES[s.cls].faction
  const friend = f !== 'none' && profile.quests.rep[f] >= REP_FRIEND ? FRIEND_DISCOUNT : 0
  return Math.max(1, Math.round(skillPriceOf(s) * (1 - shopDiscount(totalAttrs().cha)) * (1 - friend)))
}

export type LearnBlock = '' | 'known' | 'level' | 'attrs' | 'gold' | 'afterplay' | 'fort' | 'trial' | 'parents'

/** Why this skill cannot be learned right now ('' = it can). */
export const learnBlock = (id: string): LearnBlock => {
  const s = SKILL_BY_ID[id]
  if (!s || knows(id)) return 'known'
  // An endgame skill (#168) waits for the demon king to fall.
  if (s.endgame && !profile.world.afterplay) return 'afterplay'
  if (s.capstone) {
    // A capstone (afterplay §2.3): the afterplay's, and a rescued teacher's only at the fort.
    if (!profile.world.afterplay) return 'afterplay'
    if (capstoneAtFort(s.cls) && profile.world.at !== FORT) return 'fort'
  }
  // A prestige class (afterplay §10): its trial passed, and a skill of each parent known.
  if (isPrestige(s.cls)) {
    if (!trialPassed(s.cls, { flags: flagSet(), forged: profile.inv.infernalForged })) return 'trial'
    if (!knowsParents(s.cls, knows)) return 'parents'
  }
  if (profile.level < s.level) return 'level'
  if (!meetsSkill(s, profile.level, totalAttrs())) return 'attrs'
  if (profile.gold < skillCost(id)) return 'gold'
  return ''
}

/** A skill given for nothing (the Undercroft's teachers, #EXT-1): learned and slotted, whatever it costs and asks. */
export const giftSkill = (id: string): boolean => {
  const s = SKILL_BY_ID[id]
  if (!s || profile.hero.learned.includes(id)) return false
  profile.hero.learned.push(id)
  const slots = s.kind === 'active' ? profile.hero.active : profile.hero.passive
  const free = freeSlot(s.kind)
  if (free >= 0) slots[free] = id
  saveProfile()
  return true
}

export const learnSkill = (id: string): boolean => {
  if (learnBlock(id) !== '') return false
  const s = SKILL_BY_ID[id]!
  const gift = campGift(id)
  profile.gold -= skillCost(id)
  if (gift) profile.tips[CAMP_GIFT_TIP] = true
  profile.hero.learned.push(id)
  // Straight into the first free slot of its kind, so a new skill is usable
  // without a trip to the loadout screen.
  const slots = s.kind === 'active' ? profile.hero.active : profile.hero.passive
  const free = freeSlot(s.kind)
  if (free >= 0) slots[free] = id
  saveProfile()
  // A learned skill is written out at once: a tab closed in the next 2.5 s must not lose it.
  saveProfile()
  flushPersist()
  return true
}

// ─── Skill ranks (afterplay §2.3) ────────────────────────────────────────────

/** A learned skill's rank, 1..3. */
export const skillRank = (id: string): number => profile.hero.ranks[id] ?? 1

/** The hero level the next rank of a skill asks (0: none left). */
export const nextRankLevel = (id: string): number => {
  const s = SKILL_BY_ID[id]
  const r = skillRank(id)
  return s && r < MAX_SKILL_RANK ? rankLevel(s.level, r + 1) : 0
}

/** What the trainer charges this hero for the next rank, haggled like a lesson. */
export const rankCost = (id: string): number => {
  const s = SKILL_BY_ID[id]
  const r = skillRank(id)
  if (!s || r >= MAX_SKILL_RANK) return 0
  const f = CLASSES[s.cls].faction
  const friend = f !== 'none' && profile.quests.rep[f] >= REP_FRIEND ? FRIEND_DISCOUNT : 0
  return Math.max(1, Math.round(rankPrice(s.priceLevel, r + 1) * (1 - shopDiscount(totalAttrs().cha)) * (1 - friend)))
}

export type RankBlock = '' | 'unknown' | 'max' | 'afterplay' | 'level' | 'attrs' | 'gold'

/** Why the next rank of this skill cannot be bought right now ('' = it can).
 *  A rank asks the skill's own attribute bars again, never less. */
export const rankBlock = (id: string): RankBlock => {
  const s = SKILL_BY_ID[id]
  if (!s || !knows(id)) return 'unknown'
  // A capstone has no ranks.
  if (skillRank(id) >= MAX_SKILL_RANK || s.capstone) return 'max'
  if (!profile.world.afterplay) return 'afterplay'
  if (profile.level < nextRankLevel(id)) return 'level'
  if (!meetsSkill(s, profile.level, totalAttrs())) return 'attrs'
  if (profile.gold < rankCost(id)) return 'gold'
  return ''
}

/** Is this class's capstone taught only at the fort (its teacher was rescued there)? A class
 *  whose teacher was never taken teaches it at home (afterplay §2.3, phase 8). */
export const capstoneAtFort = (cls: string): boolean =>
  TOWNS[FORT]?.npcs.some(n => n.role === 'trainer' && n.cls === cls) ?? false

/** Buy a skill's next rank at its trainer. */
export const buyRank = (id: string): boolean => {
  if (rankBlock(id) !== '') return false
  profile.gold -= rankCost(id)
  profile.hero.ranks[id] = skillRank(id) + 1
  saveProfile()
  return true
}

// ─── Mastery (#168) ──────────────────────────────────────────────────────────

/** How many skills of a class the hero has learned. */
export const learnedIn = (cls: string): number => profile.hero.learned.filter(id => SKILL_BY_ID[id]?.cls === cls).length
export const isMastered = (id: string): boolean => profile.hero.mastered.includes(id)
/** Mastery points a class has left to spend. */
export const masteryLeft = (cls: string): number =>
  masteryEarned(profile.level, learnedIn(cls)) - profile.hero.mastered.filter(id => SKILL_BY_ID[id]?.cls === cls).length

export type MasteryBlock = '' | 'unknown' | 'mastered' | 'skills' | 'points'

/** Why this skill cannot be mastered right now ('' = it can). */
export const masteryBlock = (id: string): MasteryBlock => {
  const s = SKILL_BY_ID[id]
  if (!s || !knows(id)) return 'unknown'
  if (isMastered(id)) return 'mastered'
  if (learnedIn(s.cls) < MASTERY_MIN_SKILLS) return 'skills'
  if (masteryLeft(s.cls) <= 0) return 'points'
  return ''
}

/** Spend a mastery point on a learned skill. */
export const masterSkill = (id: string): boolean => {
  if (masteryBlock(id) !== '') return false
  profile.hero.mastered.push(id)
  saveProfile()
  return true
}

/** Put a learned skill in a slot (swapping with whatever was there), or clear it with ''. */
export const setSlot = (kind: 'active' | 'passive', slot: number, id: string): boolean => {
  const slots = kind === 'active' ? profile.hero.active : profile.hero.passive
  if (slot < 0 || slot >= slots.length) return false
  // A slot the hero's level has not opened takes nothing.
  if (id && !slotOpen(kind, slot)) return false
  if (id) {
    const s = SKILL_BY_ID[id]
    if (!s || s.kind !== kind || !knows(id)) return false
    // Requirements are checked again here: gear that carried a threshold may
    // have been taken off since the skill was learned.
    if (!meetsSkill(s, profile.level, totalAttrs())) return false
    const from = slots.indexOf(id)
    if (from >= 0) slots[from] = slots[slot] ?? ''
  }
  slots[slot] = id
  saveProfile()
  return true
}

/** Has the hero's level opened slot `i` of this kind? */
export const slotOpen = (kind: 'active' | 'passive', i: number): boolean => slotOpenAt(kind, i, profile.level)

/** The first empty slot of a kind that is open (-1: none). */
export const freeSlot = (kind: 'active' | 'passive'): number => {
  const slots = kind === 'active' ? profile.hero.active : profile.hero.passive
  for (let i = 0; i < slots.length; i++) if (!slots[i] && slotOpen(kind, i)) return i
  return -1
}

/** The level a slot opens at, for the lock's label. */
export const slotOpensAt = (kind: 'active' | 'passive', i: number): number => slotLevel(kind, i)

/** The unlock reveal: which slots opened since the player last looked, and the call that says he has now looked. */
/** Is slot `i` one the hero has not seen open yet (it opened since he last looked at his skills)? */
export const slotFresh = (kind: 'active' | 'passive', i: number): boolean => {
  if (!slotOpen(kind, i)) return false
  let rank = 0
  for (let j = 0; j < i; j++) if (slotOpen(kind, j)) rank++
  return rank >= profile.hero.slotsSeen[kind]
}
export const markSlotsSeen = (): void => {
  const a = slotsOpenAt('active', profile.level, profile.hero.active.length)
  const p = slotsOpenAt('passive', profile.level, profile.hero.passive.length)
  if (profile.hero.slotsSeen.active === a && profile.hero.slotsSeen.passive === p) return
  profile.hero.slotsSeen = { active: a, passive: p }
  saveProfile()
}

/** Skills sitting in a slot the level has not opened (an old loadout, a preset, a lower level) go to an open empty one, else out. */
export const fitSlots = (): void => {
  for (const kind of ['active', 'passive'] as const) {
    const slots = kind === 'active' ? profile.hero.active : profile.hero.passive
    for (let i = 0; i < slots.length; i++) {
      const id = slots[i]
      if (!id || slotOpen(kind, i)) continue
      slots[i] = ''
      const to = freeSlot(kind)
      if (to >= 0) slots[to] = id
    }
  }
}

/** The passive slots this hero has: four, five once the siege's Hard win earned Veteran's Instinct (afterplay §8.6). */
export const passiveSlots = (): number => (hasFlag(FIFTH_PASSIVE_FLAG) ? MAX_PASSIVE_SLOTS : PASSIVE_SLOTS)

/** The passive row sized to the slots the hero has: an earned slot is added empty. */
export const syncPassiveSlots = (): void => {
  const p = profile.hero.passive
  const n = passiveSlots()
  while (p.length < n) p.push('')
  if (p.length > n) p.length = n
  fitSlots()
}

/** The active loadout for a zone visit: skills whose requirements still hold. */
export const loadoutActive = (): string[] => {
  const attrs = totalAttrs()
  return profile.hero.active.map((id, i) => (id && SKILL_BY_ID[id] && slotOpen('active', i) && meetsSkill(SKILL_BY_ID[id]!, profile.level, attrs) ? id : ''))
}

// ─── Items ───────────────────────────────────────────────────────────────────

export const owns = (id: string): boolean => profile.inv.items.includes(id)

export const equippedIn = (id: string): EquipSlot | null => {
  for (const s of EQUIP_SLOTS) if (profile.inv.equipped[s] === id) return s
  return null
}

/** Add an item to the bag. A second copy of one already owned becomes gold. */
export const gainItem = (id: string): { added: boolean; gold: number } => {
  const it = ITEM_BY_ID[id]
  if (!it) return { added: false, gold: 0 }
  if (owns(id)) {
    const gold = sellValue(it)
    profile.gold += gold
    return { added: false, gold }
  }
  profile.inv.items.push(id)
  profile.inv.fresh.push(id)
  return { added: true, gold: 0 }
}

/** No level gate (#98): what the hero owns, he can wear; its stats and where
 *  it is found decide whether he wants it. */
export const canEquip = (id: string): boolean => !!ITEM_BY_ID[id] && owns(id)

/** Does this item go in that slot? (A helmet is not worn on the feet.) */
export const fitsSlot = (id: string, slot: EquipSlot): boolean => ITEM_BY_ID[id]?.slot === slotOf(slot)

/** Equip an item: it goes in its own slot (head, hands, feet…), replacing
 *  what was there; a trinket goes to the free trinket slot, else the first.
 *  `into` names the slot it was dropped on: one it does not fit refuses it. */
export const equipItem = (id: string, into?: EquipSlot): EquipSlot | null => {
  const it = ITEM_BY_ID[id]
  if (!it || !canEquip(id)) return null
  if (into && !fitsSlot(id, into)) return null
  let slot: EquipSlot
  if (it.slot === 'trinket') {
    const cur = equippedIn(id)
    if (cur && !into) return cur
    slot = into === 'trinket1' || into === 'trinket2' ? into : !profile.inv.equipped.trinket1 ? 'trinket1' : !profile.inv.equipped.trinket2 ? 'trinket2' : 'trinket1'
    // One ring cannot be worn on both hands.
    const other: EquipSlot = slot === 'trinket1' ? 'trinket2' : 'trinket1'
    if (profile.inv.equipped[other] === id) profile.inv.equipped[other] = profile.inv.equipped[slot]
  } else slot = it.slot
  profile.inv.equipped[slot] = id
  markSeen(id)
  saveProfile()
  return slot
}

/**
 * Mara's gifts for answering her call at once (`data/kingCall.ts`): into the bag and on, once per save. A tome in the off hand keeps
 * its place (the buckler waits in the bag). Returns the pieces put on.
 */
export const giveKingGift = (): string[] => {
  if (profile.tips[KING_GIFT_TIP] === true) return []
  profile.tips[KING_GIFT_TIP] = true
  const on: string[] = []
  for (const id of KING_CALL_GIFT) {
    const it = ITEM_BY_ID[id]
    if (!it) continue
    gainItem(id)
    const off = profile.inv.equipped.off
    if (it.slot === 'off' && off && ITEM_BY_ID[off]?.kind === 'tome') continue
    if (equipItem(id)) on.push(id)
  }
  saveProfile()
  return on
}

// ─── Auto-equip (#playtest-weakspots round 2 #9) ─────────────────────────────

/** Set once the hero first reaches the Whispering Woods: from there on, what he wears is his own choice. */
export const AUTO_EQUIP_OFF_TIP = 'woodsReached'
/** A piece must beat the worn one by more than this (in `itemScore` points) to be put on by itself: strictly better, not a tie. */
const AUTO_EQUIP_MARGIN = 0.5
/** A weapon: at least this much more damage a second (a share of the worn one's). */
const AUTO_BLOW = 0.03

export const autoEquipOn = (): boolean => profile.tips[AUTO_EQUIP_OFF_TIP] !== true

/** The bag holds a piece, not worn, that is better for this build than what it would replace (the bag lesson's reason to show). */
/** How often the hero has walked into a town (kept beside the levels' visits, under a name of its own). */
export const townVisitKey = (town: string): string => `in:${town}`
export const townVisits = (town: string): number => profile.world.visits[townVisitKey(town)] ?? 0

/** Would this piece beat what the hero wears? The green arrow's one question, asked with the whole hero (`data/upgrade.ts`). */
export const beatsWorn = (id: string): boolean => isUpgrade(id, profile.inv.equipped, profile.hero.attrs, profile.inv.upgrades, heroBuild())
export const bagHasUpgrade = (): boolean => profile.inv.items.some(id => !equippedIn(id) && beatsWorn(id))

/**
 * Put on every piece in the bag that is strictly better for this build than what is worn, until the Woods (#playtest-weakspots
 * round 2 #9: players found gear and never wore it; the owner's rule: "a dexterity character goes for dexterity gear"). Better is the
 * bag's own build-weighted score (`data/upgrade.ts`: the attributes the build has put points into count most), by a margin. A weapon
 * is only swapped for one of the same style (melee, ranged, magic) he does clearly more damage with. Returns the pieces put on.
 */
export const autoEquipBetter = (): string[] => {
  if (!autoEquipOn()) return []
  const w = attrWeights(profile.hero.attrs)
  const ups = profile.inv.upgrades
  const score = (id: string): number => itemScore(ITEM_BY_ID[id]!, w, ups[id] ?? 0)
  const out: string[] = []
  for (let guard = 0; guard < EQUIP_SLOTS.length * 2; guard++) {
    let best: { id: string; slot: EquipSlot; gain: number } | null = null
    for (const id of profile.inv.items) {
      const it = ITEM_BY_ID[id]
      if (!it || equippedIn(id)) continue
      for (const slot of EQUIP_SLOTS) {
        if (slotOf(slot) !== it.slot) continue
        const worn = profile.inv.equipped[slot]
        const wornIt = worn ? ITEM_BY_ID[worn] : undefined
        let blow = 0
        if (it.weapon && wornIt?.weapon) {
          if (it.weapon.style !== wornIt.weapon.style) continue
          const b = heroBuild()
          blow = blowWith(b, id) / Math.max(1e-6, blowWith(b, worn!)) - 1
          if (blow < AUTO_BLOW) continue
        }
        // Mara's gifts (`data/kingCall.ts`) give way only to a piece of their own tier or better, not to the wooden buckler they replaced.
        if (wornIt && KING_CALL_GIFT.includes(worn!) && it.tier < wornIt.tier) continue
        const gain = blow ? AUTO_EQUIP_MARGIN + blow * 100 : score(id) - (wornIt ? score(worn!) : -Infinity)
        if (gain > AUTO_EQUIP_MARGIN && (!best || gain > best.gain)) best = { id, slot, gain }
      }
    }
    if (!best) break
    if (!equipItem(best.id, best.slot)) break
    out.push(best.id)
  }
  return out
}

export const unequip = (slot: EquipSlot): void => {
  if (!EQUIP_SLOTS.includes(slot)) return
  profile.inv.equipped[slot] = null
  saveProfile()
}

export const markSeen = (id: string): void => {
  const i = profile.inv.fresh.indexOf(id)
  if (i >= 0) profile.inv.fresh.splice(i, 1)
}

/** What a shop charges this hero for an item. */
/** What a piece costs the hero: its price, less his Charisma's discount and the trader's own (`off`, e.g. 0.4 at Weapony's, #256). */
export const buyCost = (id: string, off = 0): number => {
  const it = ITEM_BY_ID[id]
  return it ? Math.max(1, Math.round(itemPriceOf(it) * (1 - shopDiscount(totalAttrs().cha)) * (1 - off))) : 0
}

// ─── The colosseum's ladder (roadmap #10) ────────────────────────────────────

/** This week's best wave (0 when the week has none yet). */
/** After the story the colosseum calls (#117): the true test of a build, until
 *  the ladder's first prize is won. */
export const arenaCalling = (): boolean => !!profile.tips.endingSeen && profile.world.arenaBest < ARENA_MILESTONES[0]!.wave

export const arenaWeekBest = (): number => (profile.meta.arena.week === weekKey() ? profile.meta.arena.best : 0)

/** Fold a climb into the bests. Returns the all-time best before it, whether
 *  it beat it, and this week's best after it (and whether that moved). */
export const recordArenaWaves = (waves: number): { best: number; isNew: boolean; week: number; weekBest: number; isNewWeek: boolean } => {
  const before = profile.world.arenaBest
  profile.world.arenaBest = Math.max(before, waves)
  const wk = weekKey()
  const weekBefore = arenaWeekBest()
  profile.meta.arena = { week: wk, best: Math.max(weekBefore, waves) }
  return { best: before, isNew: waves > before, week: profile.meta.arena.best, weekBest: profile.meta.arena.best, isNewWeek: waves > weekBefore }
}

// ─── Faction contracts and standing (roadmap #15) ────────────────────────────

/** The zones the hero can reach now, the easiest first. */
const reachableZones = (): ZoneId[] =>
  MAP.filter(n => n.kind === 'zone' && isNodeOpen(n.id)).map(n => n.id as ZoneId).sort((a, b) => ZONES[a].min - ZONES[b].min)

/** Today's contracts (posted on the first look of the day). */
export const contractsToday = (): Contract[] => {
  const day = dayKey()
  if (profile.meta.contracts.day !== day || profile.meta.contracts.list.length === 0) {
    profile.meta.contracts = { day, list: postContracts(day, reachableZones()) }
    saveProfile()
  }
  return profile.meta.contracts.list
}

// ─── The town boards' tasks (roadmap #85, D105) ─────────────────────────────

/** A town's tasks today (posted the first time they are looked at). */
export const tasksOf = (town: TownId): TownTask[] => {
  const day = dayKey()
  if (profile.meta.tasks.day !== day) profile.meta.tasks = { day, towns: {} }
  if (!profile.meta.tasks.towns[town]) {
    profile.meta.tasks.towns[town] = postTasks(town, day, reachableZones(), isNodeOpen('oakhaven'), !!profile.tips[MIMIC_TIP])
    saveProfile()
  }
  // The reactive list (a screen showing it follows its counts).
  return profile.meta.tasks.towns[town]!
}

/** The first mimic the hero meets (#225): from then on the boards may post a mimic hunt, and today's boards get one now. */
export const MIMIC_TIP = 'mimicMet'
export const meetMimic = (): void => {
  if (profile.tips[MIMIC_TIP]) return
  profile.tips[MIMIC_TIP] = true
  if (profile.meta.tasks.day === dayKey()) {
    for (const [town, list] of Object.entries(profile.meta.tasks.towns)) if (list && !list.some(t => t.enemy === 'mimic')) list.push(mimicTask(town as TownId, profile.meta.tasks.day))
  }
  saveProfile()
}

/** How far a task is: counted, or (gathering) what the pouch holds. */
export const taskHave = (t: TownTask): number => (t.kind === 'gather' ? Math.min(t.n, herbCount(t.plant)) : Math.min(t.n, t.have))
export const taskReady = (t: TownTask): boolean => !t.done && taskHave(t) >= t.n
/** Tasks ready to hand in at a town's board. */
export const tasksReady = (town: TownId): number => tasksOf(town).filter(taskReady).length

/** What a task pays now. */
export const taskPay = (t: TownTask): { gold: number; xp: number } => {
  const k = t.kind === 'escort' ? ESCORT_PAY : t.enemy === 'mimic' ? MIMIC_PAY : 1
  return { gold: taskGold(profile.level) * k, xp: Math.round(xpToNext(Math.min(profile.level, heroLevelCap() - 1)) * TASK_XP * k) }
}

/** Hand a finished task in at its board: the herbs go, the pay comes. */
export const handInTask = (town: TownId, i: number): { gold: number; xp: number } | null => {
  const t = tasksOf(town)[i]
  if (!t || !taskReady(t)) return null
  if (t.kind === 'gather' && !spendHerbs({ [t.plant]: t.n })) return null
  const pay = taskPay(t)
  t.done = true
  profile.gold += pay.gold
  grantXp(pay.xp)
  saveProfile()
  return pay
}

/** A visit's kills into every board's defeat tasks. */
export const countTasks = (d: TaskDeeds): void => {
  if (profile.meta.tasks.day !== dayKey()) return
  for (const list of Object.values(profile.meta.tasks.towns)) if (list) countTaskDeeds(list, d)
}

/** The caravan arrived (#85): every board's escort task of the day is done. */
export const finishEscortTasks = (): void => {
  for (const list of Object.values(profile.meta.tasks.towns)) for (const t of list ?? []) if (t.kind === 'escort') t.have = t.n
  saveProfile()
}

/** Count a visit into today's contracts (the visit's own save follows). */
export const countContracts = (d: VisitDeeds): Contract[] => countDeeds(contractsToday(), d)

/** Contracts ready to hand in. */
export const contractsReady = (): number => profile.meta.contracts.list.filter(c => !c.done && c.have >= c.n).length

/** Hand a finished contract in: its gold, and a point of the faction's standing. */
export const handInContract = (i: number): boolean => {
  const c = contractsToday()[i]
  if (!c || c.done || c.have < c.n) return false
  c.done = true
  profile.gold += contractGold(profile.level)
  profile.quests.rep[c.faction] = Math.min(REP_MAX, profile.quests.rep[c.faction] + CONTRACT_REP)
  saveProfile()
  return true
}

/** Is the faction's +3 gift waiting? */
export const giftReady = (f: FactionId): boolean => profile.quests.rep[f] >= REP_GIFT && !profile.meta.repGifts.includes(f)

/** Collect the faction's gift: gold, and a piece of its gear at the hero's
 *  merchants' tier. Returns the item id ('' when there was none to give). */
export const claimGift = (f: FactionId): string | null => {
  if (!giftReady(f)) return null
  const tier = Math.max(1, Math.min(5, Math.ceil(profile.level / 6)))
  const it = giftItem(f, tier, new Set(profile.inv.items))
  profile.gold += GIFT_GOLD
  if (it) gainItem(it.id)
  profile.meta.repGifts.push(f)
  saveProfile()
  return it?.id ?? ''
}

/** The factions whose +5 blessing the hero holds now. */
export const blessings = (): FactionId[] => FACTIONS.filter(f => profile.quests.rep[f] >= REP_BLESSING)

// ─── Build presets (roadmap #14) ─────────────────────────────────────────────

export const PRESETS = 2
export const PRESET_NAME_MAX = 16

/** Save the loadout and the gear as they are now into preset `i` (its name is kept). */
export const savePreset = (i: number): boolean => {
  if (i < 0 || i >= PRESETS) return false
  profile.meta.presets[i] = {
    name: profile.meta.presets[i]?.name ?? '',
    active: [...profile.hero.active],
    passive: [...profile.hero.passive],
    equipped: { ...profile.inv.equipped }
  }
  saveProfile()
  return true
}

export const renamePreset = (i: number, name: string): void => {
  const p = profile.meta.presets[i]
  if (!p) return
  p.name = name.replace(/\s+/g, ' ').trim().slice(0, PRESET_NAME_MAX)
  saveProfile()
}

/**
 * Put preset `i` on: the gear first (what the hero no longer owns, or cannot
 * wear yet, is left out and its slot keeps what it had), then the skills (one
 * no longer known, or whose requirement the new gear does not meet, leaves its
 * slot empty). Returns what was left out, as item and skill ids.
 */
export const loadPreset = (i: number): string[] | null => {
  const p = profile.meta.presets[i]
  if (!p) return null
  const skipped: string[] = []
  for (const s of EQUIP_SLOTS) {
    const id = p.equipped[s]
    if (!id) { profile.inv.equipped[s] = null; continue }
    if (owns(id) && canEquip(id)) profile.inv.equipped[s] = id
    else skipped.push(id)
  }
  if (profile.inv.equipped.trinket2 && profile.inv.equipped.trinket2 === profile.inv.equipped.trinket1) profile.inv.equipped.trinket2 = null
  const attrs = totalAttrs()
  const fit = (ids: string[]): string[] => ids.map(id => {
    if (!id) return ''
    const s = SKILL_BY_ID[id]
    if (s && knows(id) && meetsSkill(s, profile.level, attrs)) return id
    skipped.push(id)
    return ''
  })
  profile.hero.active = fit(p.active)
  profile.hero.passive = fit(p.passive)
  // (`syncPassiveSlots` also moves what a preset kept in a slot the level has not opened.)
  syncPassiveSlots()
  saveProfile()
  return skipped
}

// ─── Respec at the healer (roadmap #14) ─────────────────────────────────────

export const RESPEC_BASE = 50
export const RESPEC_PER_LEVEL = 25

/** What forgetting the training costs: the first time is free. */
export const respecCost = (): number => (profile.meta.respecs === 0 ? 0 : RESPEC_BASE + RESPEC_PER_LEVEL * profile.level)

/** Attribute points a respec gives back. */
export const respecRefund = (): number => ATTRS.reduce((n, a) => n + Math.max(0, profile.hero.attrs[a] - ATTR_START), 0)

/** Slotted skills whose requirement a respec would break (they go to the bench). */
export const respecBenched = (): string[] => {
  const attrs = sumBuild(heroBuild(startAttrs())).attrs
  return [...profile.hero.active, ...profile.hero.passive].filter(id => id && SKILL_BY_ID[id] && !meetsSkill(SKILL_BY_ID[id]!, profile.level, attrs))
}

/** Forget the training: every spent point back to spend again, for `respecCost`. */
export const respec = (): boolean => {
  const refund = respecRefund()
  const cost = respecCost()
  if (refund <= 0 || profile.gold < cost) return false
  const bench = new Set(respecBenched())
  profile.gold -= cost
  profile.hero.points += refund
  for (const a of ATTRS) profile.hero.attrs[a] = Math.min(profile.hero.attrs[a], ATTR_START)
  profile.hero.active = profile.hero.active.map(id => (bench.has(id) ? '' : id))
  profile.hero.passive = profile.hero.passive.map(id => (bench.has(id) ? '' : id))
  profile.meta.respecs++
  saveProfile()
  return true
}

// ─── The rare shelf (roadmap #19) ────────────────────────────────────────────

/** A new day empties every shelf; they are stocked again when first looked at. */
const shelfDay = (): ShelfSave => {
  const day = dayKey()
  if (profile.meta.shelf.day !== day) profile.meta.shelf = { day, wares: {}, rolls: {}, used: 0 }
  return profile.meta.shelf
}

/** A merchant's rare shelf today (stocked on first look, then kept). */
export const rareShelf = (npcId: string, stock: Stock): string[] => {
  const s = shelfDay()
  if (!s.wares[npcId]) {
    s.wares[npcId] = stockShelf(npcId, stock, new Set(profile.inv.items), s.day, s.rolls[npcId] ?? 0)
    saveProfile()
  }
  return s.wares[npcId]!
}

/** Rewarded re-stocks left today. */
export const shelfRefreshesLeft = (): number => Math.max(0, SHELF_REFRESHES - shelfDay().used)

/** Re-stock a merchant's rare shelf (after the video). False when none is left today. */
export const restockShelf = (npcId: string, stock: Stock): boolean => {
  const s = shelfDay()
  if (s.used >= SHELF_REFRESHES) return false
  s.used++
  s.rolls[npcId] = (s.rolls[npcId] ?? 0) + 1
  s.wares[npcId] = stockShelf(npcId, stock, new Set(profile.inv.items), s.day, s.rolls[npcId]!)
  saveProfile()
  return true
}

export const buyItem = (id: string, off = 0): boolean => {
  const cost = buyCost(id, off)
  if (!ITEM_BY_ID[id] || owns(id) || profile.gold < cost) return false
  profile.gold -= cost
  profile.inv.items.push(id)
  profile.inv.fresh.push(id)
  saveProfile()
  return true
}

export const sellItem = (id: string): boolean => {
  const it = ITEM_BY_ID[id]
  if (!it || !owns(id) || equippedIn(id) || !sellable(it)) return false
  profile.inv.items.splice(profile.inv.items.indexOf(id), 1)
  markSeen(id)
  delete profile.inv.upgrades[id]
  delete profile.inv.heroic[id]
  const gold = sellValue(it)
  profile.gold += gold
  buyBack.push({ id, gold })
  saveProfile()
  return true
}

// ─── The treasure map (roadmap #89, D112) ────────────────────────────────────

/** Pieces picked up on a visit, into the save. The first one starts the errand. */
export const addPieces = (ids: readonly string[]): number => {
  let added = 0
  for (const id of ids) if (isPiece(id) && !profile.world.pieces.includes(id)) { profile.world.pieces.push(id); added++ }
  if (added && !profile.quests.errands[TREASURE_ERRAND]) startErrand(TREASURE_ERRAND)
  return added
}

/** The buried chest was dug up: the errand is done, by itself. */
export const markTreasureDug = (): void => {
  if (!profile.world.flags.includes(DUG_FLAG)) profile.world.flags.push(DUG_FLAG)
  // The pieces step is behind it by now: the save moves on to the dig, done.
  const save = profile.quests.errands[TREASURE_ERRAND]
  const def = errandDef(TREASURE_ERRAND)
  if (save && def) settle(def, save, errandWorld())
  if (errandStateOf(TREASURE_ERRAND) === 'ready') completeErrand(TREASURE_ERRAND)
}

/** What a zone visit lays of the map: its pieces still lying, and the X once the map is whole. */
export const treasureFor = (zone: string): { pieces: string[]; treasure: boolean } => ({
  pieces: piecesIn(zone, profile.world.pieces),
  treasure: zone === TREASURE_ZONE && profile.world.pieces.length >= PIECES_NEEDED && !profile.world.flags.includes(DUG_FLAG)
})

// ─── The gamblers (roadmap #91, #92, D110, D111, D113) ──────────────────────

/** The bag's unworn items (what the item battle is played with). */
export const unwornItems = (): string[] => profile.inv.items.filter(id => !equippedIn(id) && !!ITEM_BY_ID[id])

/** A prize: an Epic or a Legendary not owned yet, into the bag (its sale price in gold when every one is owned). */
const givePrize = (tier: number): { item: string; gold: number } => {
  const it = prizeOf(tier, new Set(profile.inv.items), Date.now() >>> 0)
  if (it) { gainItem(it.id); return { item: it.id, gold: 0 } }
  const gold = tier >= 6 ? 2400 : tier >= 4 ? 600 : 250
  profile.gold += gold
  return { item: '', gold }
}

/** The memory stand: the bet goes on the table. False: not the gold. */
export const placeMemoryBet = (stake: number): boolean => {
  if (stake <= 0 || profile.gold < stake) return false
  profile.gold -= stake
  saveProfile()
  return true
}

/** The sand ran out, or every pair was found: the bet back doubled (and the
 *  row's Legendary on its fifth win), or the row starts over. */
export const settleMemory = (won: boolean, stake: number): { gold: number; prize: { item: string; gold: number } | null; row: number } => {
  let prize: { item: string; gold: number } | null = null
  let gold = 0
  if (won) {
    gold = stake * 2
    profile.gold += gold
    profile.meta.gamble.memory++
    if (profile.meta.gamble.memory >= MEMORY_ROW) { prize = givePrize(6); profile.meta.gamble.memory = 0 }
  } else profile.meta.gamble.memory = 0
  saveProfile()
  return { gold, prize, row: profile.meta.gamble.memory }
}

/** Why the item battle at this gambler's table cannot start ('' when it can). */
export const battleBlock = (gambler: string): '' | 'items' | 'gold' => {
  if (unwornItems().length < BATTLE_MIN_ITEMS) return 'items'
  if (profile.gold < battleFee(gambler)) return 'gold'
  return ''
}

/** Wins in a row at this gambler's table. */
export const battleRow = (gambler: string): number => profile.meta.gamble.rows[gambler] ?? 0

/** Sit down at the item battle: the table's fee. */
export const startBattle = (gambler: string): boolean => {
  if (battleBlock(gambler)) return false
  profile.gold -= battleFee(gambler)
  saveProfile()
  return true
}

/** Lay an item: it is gone, won or lost. */
export const layBattleItem = (id: string): boolean => {
  if (!owns(id) || equippedIn(id)) return false
  profile.inv.items.splice(profile.inv.items.indexOf(id), 1)
  markSeen(id)
  delete profile.inv.upgrades[id]
  delete profile.inv.heroic[id]
  saveProfile()
  return true
}

/** A game decided: a won one pays a little experience (and the row's Epic on its third win). */
export const settleBattle = (won: boolean, gambler: string): { xp: number; prize: { item: string; gold: number } | null; row: number } => {
  let prize: { item: string; gold: number } | null = null
  let xp = 0
  const rows = profile.meta.gamble.rows
  if (won) {
    xp = battleXp(profile.level)
    grantXp(xp)
    rows[gambler] = (rows[gambler] ?? 0) + 1
    if (rows[gambler]! >= BATTLE_ROW) { prize = givePrize(gamblerTable(gambler).prize); rows[gambler] = 0 }
  } else rows[gambler] = 0
  saveProfile()
  return { xp, prize, row: rows[gambler] ?? 0 }
}

/** Why a round at the cup stand cannot start ('' when it can): the day's first is free. */
export const cupsBlock = (): '' | 'gold' => (cupsFree() || profile.gold >= CUPS_ANTE ? '' : 'gold')

/** The day's first round is on the house. */
export const cupsFree = (): boolean => profile.meta.gamble.cups.day !== dayKey()

/** Sit down at the cup stand: the ante (nothing on the day's first round). False: not the gold. */
export const startCups = (): { free: boolean; first: boolean } | null => {
  if (cupsBlock()) return null
  const c = profile.meta.gamble.cups
  const free = cupsFree()
  const first = !c.seen
  if (free) c.day = dayKey()
  else profile.gold -= CUPS_ANTE
  c.seen = true
  saveProfile()
  return { free, first }
}

/** A round decided: a win pays by the row and adds to it (a piece on the third, a dearer one on the fifth); a loss starts the row over. */
export const settleCups = (won: boolean): { gold: number; prize: { item: string; gold: number } | null; row: number } => {
  const c = profile.meta.gamble.cups
  let prize: { item: string; gold: number } | null = null
  let gold = 0
  if (won) {
    gold = cupsPayout(c.row)
    profile.gold += gold
    c.row++
    if (c.row >= CUPS_ROW) { prize = givePrize(4); c.row = 0 }
    else if (c.row === CUPS_BONUS_ROW) prize = givePrize(3)
  } else c.row = 0
  saveProfile()
  return { gold, prize, row: c.row }
}

// ─── Errands (roadmap #85, #86, #89, D101) ───────────────────────────────────

/** The world as the errands' live steps see it. */
export const errandWorld = (): ErrandWorld => ({
  herbs: herbCount,
  // Something handed over must be in the bag, not on the hero.
  owns: (id: string) => owns(id) && !equippedIn(id),
  pieces: () => profile.world.pieces.length,
  flags: flagSet()
})

/** Where an errand stands. */
export const errandStateOf = (id: string): ErrandState => {
  const def = errandDef(id)
  return def ? errandState(def, profile.quests.errands[id], errandWorld()) : 'none'
}

/** Every errand taken and not yet handed in, with where it stands. */
export const openErrands = (): Array<{ def: ErrandDef; save: ErrandSave; state: ErrandState }> => {
  const w = errandWorld()
  const out: Array<{ def: ErrandDef; save: ErrandSave; state: ErrandState }> = []
  for (const [id, save] of Object.entries(profile.quests.errands)) {
    const def = errandDef(id)
    if (!def || save.done) continue
    out.push({ def, save, state: errandState(def, save, w) })
  }
  return out
}

/** Take an errand on (once). */
export const startErrand = (id: string): boolean => {
  const def = errandDef(id)
  if (!def || profile.quests.errands[id]) return false
  const save: ErrandSave = { step: 0, have: 0, done: false }
  settle(def, save, errandWorld())
  profile.quests.errands[id] = save
  saveProfile()
  return true
}

/** Hand an errand in: what it asked for is given over, its reward paid. */
export const completeErrand = (id: string): ErrandReward | null => {
  const def = errandDef(id)
  const save = profile.quests.errands[id]
  if (!def || !save || errandState(def, save, errandWorld()) !== 'ready') return null
  const cost = handInCost(def)
  if (Object.keys(cost.herbs).length && !spendHerbs(cost.herbs)) return null
  if (cost.item) {
    const i = profile.inv.items.indexOf(cost.item)
    if (i < 0) return null
    profile.inv.items.splice(i, 1)
    delete profile.inv.upgrades[cost.item]
    delete profile.inv.heroic[cost.item]
  }
  save.done = true
  save.step = def.steps.length
  const r = def.reward
  if (r.gold) profile.gold += r.gold
  if (r.xp) grantXp(Math.round(xpToNext(Math.min(profile.level, heroLevelCap() - 1)) * r.xp))
  for (const f of r.flags ?? []) if (!profile.world.flags.includes(f)) profile.world.flags.push(f)
  if (r.item) gainItem(r.item)
  saveProfile()
  return r
}

/** A visit's deeds into every open errand (the end of each visit). */
export const countErrands = (d: ErrandDeeds): void => {
  const w = errandWorld()
  for (const [id, save] of Object.entries(profile.quests.errands)) {
    const def = errandDef(id)
    if (def && !save.done) countVisit(def, save, d, w)
  }
}

/** Someone spoken to: errands waiting on a word with them move on. */
export const errandTalk = (npc: string): void => {
  const w = errandWorld()
  let moved = false
  for (const [id, save] of Object.entries(profile.quests.errands)) {
    const def = errandDef(id)
    if (def && !save.done && countTalk(def, save, npc, w)) moved = true
  }
  if (moved) saveProfile()
}

// ─── The herb pouch (roadmap #88) ────────────────────────────────────────────

/** How many of a plant the pouch holds. */
export const herbCount = (id: string): number => profile.inv.herbs[id] ?? 0

/** Herbs into the pouch (a visit's pickings), each kind up to the cap. */
export const addHerbs = (got: Readonly<Record<string, number>>): void => {
  for (const [id, n] of Object.entries(got)) {
    if (!isPlant(id) || n <= 0) continue
    profile.inv.herbs[id] = Math.min(HERB_CAP, herbCount(id) + Math.round(n))
  }
}

/** Take herbs out of the pouch (a brew, a task handed in): all or nothing. */
export const spendHerbs = (want: Readonly<Record<string, number>>): boolean => {
  for (const [id, n] of Object.entries(want)) if (herbCount(id) < n) return false
  for (const [id, n] of Object.entries(want)) {
    const left = herbCount(id) - n
    if (left > 0) profile.inv.herbs[id] = left
    else delete profile.inv.herbs[id]
  }
  return true
}

// ─── Cages (roadmap #100) ─────────────────────────────────────────────────────

/** A zone's cage opened: its captives are free (their flag, and a disciple's
 *  class found: no master's test for it, question 57). */
export const freeCaptives = (zone: string): void => {
  const c = cageOf(zone, profile.world.afterplay)
  if (!c) return
  for (const f of [c.flag, c.found, ...(c.also ?? [])]) if (f && !profile.world.flags.includes(f)) profile.world.flags.push(f)
  saveProfile()
}

/** Flags raised at once, mid-visit, and saved (#269: the King's prisoners freed find the Frostwarden's class on the spot). */
export const raiseFlags = (flags: readonly string[]): void => {
  let changed = false
  for (const f of flags) if (!profile.world.flags.includes(f)) { profile.world.flags.push(f); changed = true }
  if (changed) saveProfile()
}

// ─── The ore pouch (roadmap #99) ──────────────────────────────────────────────

/** How many nuggets of a metal the pouch holds. */
export const oreCount = (id: string): number => profile.inv.ores[id] ?? 0

/** Nuggets into the pouch (a visit's mining); a metal mined is a metal known.
 *  Demonglass and Mythic Ichor (afterplay) go in too, to their own cap. */
export const addOres = (got: Readonly<Record<string, number>>): void => {
  for (const [id, n] of Object.entries(got)) {
    if (n <= 0) continue
    if (isMat(id)) { profile.inv.ores[id] = Math.min(MAT_CAP, oreCount(id) + Math.round(n)); continue }
    if (!isOre(id)) continue
    profile.inv.ores[id] = Math.min(ORE_CAP, oreCount(id) + Math.round(n))
    if (!profile.inv.oresFound.includes(id)) profile.inv.oresFound.push(id)
  }
}

/** Take nuggets out of the pouch (sold, smithed): all or nothing. */
export const spendOres = (want: Readonly<Record<string, number>>): boolean => {
  for (const [id, n] of Object.entries(want)) if (oreCount(id) < n) return false
  for (const [id, n] of Object.entries(want)) {
    const left = oreCount(id) - n
    if (left > 0) profile.inv.ores[id] = left
    else delete profile.inv.ores[id]
  }
  return true
}

/** What the smith pays for the whole pouch (#99, D120): a flat price a nugget. */
export const orePouchValue = (): number => POUCH_IDS.reduce((s, o) => s + oreCount(o) * pouchPrice(o), 0)

/**
 * Sell some nuggets to a smith (the sell window): how many of each ore. Whole,
 * positive counts only, never more than the pouch holds; all or nothing.
 * Returns the gold paid (0: nothing sold).
 */
export const sellOres = (want: Readonly<Partial<Record<OreId | MatId, number>>>): number => {
  const take: Partial<Record<OreId | MatId, number>> = {}
  let gold = 0
  for (const [id, n] of Object.entries(want)) {
    if ((!isOre(id) && !isMat(id)) || n === undefined || n === 0) continue
    if (!Number.isInteger(n) || n < 0 || n > oreCount(id)) return 0
    take[id] = n
    gold += n * pouchPrice(id)
  }
  if (!gold || !spendOres(take as Record<string, number>)) return 0
  profile.gold += gold
  saveProfile()
  return gold
}

// ─── Smithing (roadmap #99, D121–D123) ────────────────────────────────────────

/** A smith teaches it: once, for good. */
export const learnSmithing = (): void => {
  if (profile.inv.smithing) return
  profile.inv.smithing = true
  saveProfile()
}

/** The one-time tip: the hero has forged once (Brann's first piece is on the house). */
export const FIRST_FORGE_TIP = 'firstForge'

/** What a recipe costs in gold now: nothing for the very first piece the hero ever forges. */
export const smithPrice = (r: { gold: number }): number => (profile.tips[FIRST_FORGE_TIP] ? r.gold : 0)

/** Why a recipe cannot be forged now ('' = it can). */
export const smithBlock = (id: string): '' | 'learn' | 'metal' | 'ore' | 'gold' | 'max' => {
  const r = RECIPE_BY_ID[id]
  if (!r || !profile.inv.smithing) return 'learn'
  if (!profile.inv.oresFound.includes(r.metal)) return 'metal'
  // Both twins at the forge's top: nothing more to be had from it.
  if (owns(r.master) && upgradeLevel(r.master) >= FORGE_MAX && owns(r.item) && upgradeLevel(r.item) >= FORGE_MAX) return 'max'
  if (oreCount(r.metal) < r.nuggets) return 'ore'
  if (profile.gold < smithPrice(r)) return 'gold'
  return ''
}

/**
 * Forge a piece at the grade the strikes earned. The nuggets and the gold are
 * spent; a new piece goes into the bag with its forge levels, one already
 * owned is worked up instead (at least a level). Returns what came off the
 * anvil, or null when it could not be forged.
 */
export const smithForge = (id: string, grade: Grade): { id: string; levels: number; fresh: boolean } | null => {
  const r = RECIPE_BY_ID[id]
  if (!r || smithBlock(id)) return null
  const made = gradeMakes(r, grade)
  spendOres({ [r.metal]: r.nuggets })
  profile.gold -= smithPrice(r)
  profile.tips[FIRST_FORGE_TIP] = true
  const fresh = !owns(made.id)
  if (fresh) {
    profile.inv.items.push(made.id)
    profile.inv.fresh.push(made.id)
  }
  const add = fresh ? made.levels : Math.max(1, made.levels)
  // Smithing stops at its own top, but never takes a piece the smith has taken further back down.
  const had = upgradeLevel(made.id)
  const lvl = Math.max(had, Math.min(FORGE_MAX, had + add))
  if (lvl > 0) profile.inv.upgrades[made.id] = lvl
  saveProfile()
  return { id: made.id, levels: lvl, fresh }
}

// ─── Elixirs (roadmap #87, D104) ──────────────────────────────────────────────

/** The first elixir carried, in the alchemist's order ('' when none). */
const firstElixir = (have: Readonly<Record<string, number>>): string => ELIXIR_IDS.find(id => (have[id] ?? 0) > 0) ?? ''

/** How many of an elixir the hero carries. */
export const elixirCount = (id: string): number => profile.inv.elixirs[id] ?? 0

/** Why the alchemist cannot brew this one now ('' when he can). */
export const brewBlock = (id: ElixirId): '' | 'full' | 'herbs' | 'gold' => {
  if (elixirCount(id) >= ELIXIR_CAP) return 'full'
  if (Object.entries(ELIXIR_BY_ID[id].recipe).some(([p, n]) => herbCount(p) < (n ?? 0))) return 'herbs'
  if (profile.gold < brewFee(profile.level)) return 'gold'
  return ''
}

/** Brew one: the herbs and the fee for a flask. The first one brewed is the one carried. */
export const brewElixir = (id: ElixirId): boolean => {
  if (brewBlock(id)) return false
  spendHerbs(ELIXIR_BY_ID[id].recipe as Record<string, number>)
  profile.gold -= brewFee(profile.level)
  profile.inv.elixirs[id] = elixirCount(id) + 1
  if (!profile.inv.elixirPick) profile.inv.elixirPick = id
  saveProfile()
  return true
}

/** The elixir the third flask pours. */
export const pickElixir = (id: ElixirId): void => {
  if (elixirCount(id) <= 0) return
  profile.inv.elixirPick = id
  saveProfile()
}

/** The elixirs as a visit leaves them (some drunk), and the one it ended on. */
export const setElixirs = (have: Readonly<Record<string, number>>, pick: string): void => {
  const out: Record<string, number> = {}
  for (const id of ELIXIR_IDS) {
    const n = Math.max(0, Math.min(ELIXIR_CAP, Math.round(have[id] ?? 0)))
    if (n > 0) out[id] = n
  }
  profile.inv.elixirs = out
  profile.inv.elixirPick = (out[pick] ?? 0) > 0 ? pick : firstElixir(out)
}

// ─── Upgrades (roadmap #90, D99) ──────────────────────────────────────────────

/** The level a piece is upgraded to (0: as found). */
export const upgradeLevel = (id: string): number => profile.inv.upgrades[id] ?? 0

/** What the next level of a piece costs (0: not a piece of the game). */
export const upgradeCost = (id: string): number => {
  const it = ITEM_BY_ID[id]
  const lvl = upgradeLevel(id)
  // The Arm-Wrestle's discount (afterplay §9) takes its share off.
  return it && lvl < MAX_FORGE_LEVEL ? Math.round(forgeCost(it, lvl) * (profile.meta.fair.discount ? 1 - ARM_DISCOUNT : 1)) : 0
}

/** Can a worn piece go up a level now (gold aside: `upgradeCost` says that)? */
export const canUpgrade = (id: string): boolean => !!ITEM_BY_ID[id] && !!equippedIn(id) && upgradeLevel(id) < MAX_FORGE_LEVEL

/** The smith's work: a worn piece one level up, for its price. A town's
 *  business: the screens offer it only there. */
export const upgradeItem = (id: string): boolean => {
  const cost = upgradeCost(id)
  if (!canUpgrade(id) || !cost || profile.gold < cost) return false
  profile.gold -= cost
  profile.inv.upgrades[id] = upgradeLevel(id) + 1
  saveProfile()
  return true
}

// ─── Heroic+ and Infernal smithing (afterplay §2.4, phase 8) ─────────────────

/** A piece's heroic rank (0: none). */
export const heroicRank = (id: string): number => profile.inv.heroic[id] ?? 0

export type HeroicBlock = '' | 'afterplay' | 'worn' | 'max' | 'gold' | 'glass' | 'ichor'

/** Why a piece cannot take its next heroic rank now ('' = it can): a worn piece, in the afterplay. */
export const heroicBlock = (id: string): HeroicBlock => {
  if (!profile.world.afterplay) return 'afterplay'
  if (!ITEM_BY_ID[id] || !equippedIn(id)) return 'worn'
  const c = heroicCost(heroicRank(id))
  if (!c) return 'max'
  if (profile.gold < c.gold) return 'gold'
  if (oreCount('demonglass') < c.glass) return 'glass'
  if (oreCount('ichor') < c.ichor) return 'ichor'
  return ''
}

/** The smith raises a worn piece one heroic rank: gold, Demonglass and Ichor. */
export const buyHeroic = (id: string): boolean => {
  if (heroicBlock(id)) return false
  const c = heroicCost(heroicRank(id))!
  profile.gold -= c.gold
  spendOres({ demonglass: c.glass, ...(c.ichor ? { ichor: c.ichor } : {}) })
  profile.inv.heroic[id] = heroicRank(id) + 1
  saveProfile()
  return true
}

/** The Infernal twin a smith can remake this piece as ('' none: not a named unique of the campaign). */
export const infernalTwin = (id: string): string => {
  const it = ITEM_BY_ID[id]
  const twin = it && !it.infernal ? infernalId(id) : ''
  return twin && ITEM_BY_ID[twin] ? twin : ''
}

/** What remaking a piece as its Infernal twin costs. */
export const infernalForgeCost = (id: string): { gold: number; glass: number } => ({
  gold: INFERNAL_FORGE_GOLD[ITEM_BY_ID[id]?.tier ?? 1] ?? 0, glass: INFERNAL_FORGE_GLASS
})

export type InfernalBlock = '' | 'none' | 'forge' | 'owned' | 'gold' | 'glass'

/** Why a piece cannot be remade as its Infernal twin now ('' = it can). The
 *  Forgemaster's forge (B6) teaches every smith the craft. */
export const infernalBlock = (id: string): InfernalBlock => {
  const twin = infernalTwin(id)
  if (!twin || !owns(id)) return 'none'
  if (!hasFlag(INFERNAL_FORGE_FLAG)) return 'forge'
  if (owns(twin)) return 'owned'
  const c = infernalForgeCost(id)
  if (profile.gold < c.gold) return 'gold'
  if (oreCount('demonglass') < c.glass) return 'glass'
  return ''
}

/**
 * Remake an owned unique as its Infernal twin: the original goes into the
 * fire, the twin comes out with its levels and heroic ranks, worn where the
 * original was. Counted for the Hexsmith's trial (§10). Returns the twin's id.
 */
export const forgeInfernal = (id: string): string => {
  if (infernalBlock(id)) return ''
  const twin = infernalTwin(id)
  const c = infernalForgeCost(id)
  profile.gold -= c.gold
  spendOres({ demonglass: c.glass })
  const inv = profile.inv
  inv.items.splice(inv.items.indexOf(id), 1)
  inv.items.push(twin)
  for (const s of EQUIP_SLOTS) if (inv.equipped[s] === id) inv.equipped[s] = twin
  if (inv.upgrades[id]) inv.upgrades[twin] = inv.upgrades[id]!
  if (inv.heroic[id]) inv.heroic[twin] = inv.heroic[id]!
  delete inv.upgrades[id]
  delete inv.heroic[id]
  markSeen(id)
  inv.infernalForged++
  saveProfile()
  return twin
}

/** The Siege Marks' quartermaster (§8.6): Demonglass for banked Marks. */
export const buyGlassWithMarks = (): boolean => {
  const s = profile.meta.siege
  if (s.marks < MARKS_GLASS.marks) return false
  s.marks -= MARKS_GLASS.marks
  addOres({ demonglass: MARKS_GLASS.glass })
  saveProfile()
  return true
}

/**
 * What the afterplay owes a save on load (phase 8 gives what phases 6–7 could
 * only promise): the siege's milestone pieces now that they exist, its
 * Demonglass now that there is a pouch for it, and the Leviathan Scale for a
 * hero who holds B8's flag. Each is handed over once. Returns the pieces.
 */
export const claimAfterplayDues = (): string[] => {
  const s = profile.meta.siege
  const got: string[] = []
  for (const id of s.owed) if (ITEM_BY_ID[id] && !owns(id)) { profile.inv.items.push(id); profile.inv.fresh.push(id); got.push(id) }
  s.owed = s.owed.filter(id => !ITEM_BY_ID[id])
  if (s.glass > 0) { addOres({ demonglass: s.glass }); s.glass = 0 }
  if (hasFlag(LEVIATHAN_SCALE_FLAG) && !hasFlag(SCALE_GIVEN_FLAG)) {
    profile.world.flags.push(SCALE_GIVEN_FLAG)
    if (!owns('leviathanScale')) { profile.inv.items.push('leviathanScale'); profile.inv.fresh.push('leviathanScale'); got.push('leviathanScale') }
  }
  return got
}

// ─── Buy-back (D38) ──────────────────────────────────────────────────────────

/**
 * What the hero sold during THIS visit to a merchant, oldest first, with the
 * gold each fetched. A sale can be undone at exactly the price paid while the
 * conversation lasts; the trade screen empties the list when it ends
 * (`clearBuyBack`). Never saved: after a reload a sale is final.
 */
export const buyBack: Array<{ id: string; gold: number }> = reactive([])

/** What buying a sold item back costs (0: it is not on the buy-back row). */
export const buyBackCost = (id: string): number => buyBack.find(b => b.id === id)?.gold ?? 0

/** Take a sold item back for what the merchant paid. */
export const buyBackItem = (id: string): boolean => {
  const at = buyBack.findIndex(b => b.id === id)
  const sold = buyBack[at]
  if (!sold || !ITEM_BY_ID[id] || owns(id) || profile.gold < sold.gold) return false
  profile.gold -= sold.gold
  profile.inv.items.push(id)
  buyBack.splice(at, 1)
  saveProfile()
  return true
}

/** The visit is over: what was sold stays sold. */
export const clearBuyBack = (): void => {
  buyBack.length = 0
}

/** A fourth and fifth potion, sold by the healers. */
export const POTION_MAX = 5
export const potionUpgradeCost = (): number => (profile.inv.potions >= POTION_MAX ? 0 : 150 * Math.pow(4, profile.inv.potions - 3))
export const buyPotionSlot = (): boolean => {
  const cost = potionUpgradeCost()
  if (cost <= 0 || profile.gold < cost) return false
  profile.gold -= cost
  profile.inv.potions++
  saveProfile()
  return true
}

// ─── Mana potions and one-time chests ────────────────────────────────────────

/** What a healer charges for one mana potion. */
export const manaPotionCost = (): number => 20 + profile.level * 6

/** Is there room in the stock (as many slots as the health belt has)? */
export const manaPotionRoom = (): number => Math.max(0, profile.inv.potions - profile.inv.manaPotions)

/** Buy one mana potion for the stock. False: no room, or not the gold. */
export const buyManaPotion = (): boolean => {
  const cost = manaPotionCost()
  if (manaPotionRoom() <= 0 || profile.gold < cost) return false
  profile.gold -= cost
  profile.inv.manaPotions++
  saveProfile()
  return true
}

/** The stock as a visit leaves it (some drunk, some found): held to the belt's size. */
export const setManaPotions = (n: number): void => {
  profile.inv.manaPotions = Math.max(0, Math.min(profile.inv.potions, Math.round(n)))
}

/** Remember the one-time chests a visit emptied. */
export const markChestsOpened = (keys: readonly string[]): void => {
  for (const k of keys) if (!profile.world.chests.includes(k)) profile.world.chests.push(k)
}

/** Bank a visit's mastery of its zone; returns the visit's share (percent) and the zone's best before it. */
export const recordMastery = (
  zone: string, m: { bosses: number; bossesTotal: number; chests: number; chestsTotal: number }
): { pct: number; bestBefore: number } => {
  const total = m.bossesTotal + m.chestsTotal
  const pct = total ? Math.round(((m.bosses + m.chests) / total) * 100) : 0
  const cur = profile.world.mastery[zone] ?? { bosses: 0, chests: 0, best: 0, full: 0 }
  const bestBefore = cur.best
  profile.world.mastery[zone] = {
    bosses: cur.bosses + m.bosses, chests: cur.chests + m.chests, best: Math.max(cur.best, pct),
    full: cur.full + (total > 0 && pct === 100 ? 1 : 0)
  }
  return { pct, bestBefore }
}

// ─── The world ───────────────────────────────────────────────────────────────

/** The opening fight's cameo (#210, `coach/cameo.ts`) has played on this save: marked as it begins, never played again. */
export const CAMEO_TIP = 'cameo'
/** The world flag it derives (dialogue conditions read flags): the payoff line in Silverbridge. */
export const CAMEO_FLAG = 'gunslingerSeen'

/** The world's flags: those in the save, and those the afterplay derives from
 *  them (`afterplay`, each fallen town overrun or rebuilt: `data/breaking.ts`). */
export const flagSet = (): Set<string> => {
  const f = new Set(profile.world.flags)
  // The gunslinger was seen on the plains (#210): Silverbridge's aether master knows the hero when they meet.
  if (profile.tips[CAMEO_TIP]) f.add(CAMEO_FLAG)
  for (const d of breakingDerived(profile.world.afterplay, f)) f.add(d)
  // The prestige trials passed, and the Wanderer they bring (afterplay §10).
  for (const d of prestigeDerived({ flags: f, forged: profile.inv.infernalForged })) f.add(d)
  return f
}
export const hasFlag = (f: string): boolean => profile.world.flags.includes(f)

/** A stored map position, if it is one (two numbers on the sheet). */
const validPos = (v: unknown): [number, number] | null =>
  Array.isArray(v) && v.length === 2 && v.every(n => typeof n === 'number' && Number.isFinite(n) && n >= 0 && n <= 1) ? [v[0] as number, v[1] as number] : null
/** Where the hero's token stands on the map (fractions of the sheet). Kept in
 *  memory as he walks; written with the next save. */
export const setMapPos = (x: number, y: number): void => {
  profile.world.pos = [Math.round(Math.max(0, Math.min(1, x)) * 10000) / 10000, Math.round(Math.max(0, Math.min(1, y)) * 10000) / 10000]
}

export const isNodeOpen = (id: NodeId): boolean => nodeOpen(id, new Set(profile.world.cleared), flagSet())
/** May the hero go there at all (only the story locks hold, roadmap #72)? */
export const isNodeReachable = (id: NodeId): boolean => nodeReachable(id, flagSet())
export const openNodes = (): NodeId[] => MAP.filter(n => isNodeOpen(n.id)).map(n => n.id)

/** Mark a node cleared (a zone won, a town entered). Returns whether it was the first time. */
export const clearNode = (id: NodeId): boolean => {
  if (profile.world.cleared.includes(id)) return false
  profile.world.cleared.push(id)
  if (NODE_BY_ID[id]?.kind === 'zone') profile.story++
  saveProfile()
  flushPersist()
  if (id === AFTERPLAY_NODE) openAfterplay()
  return true
}

// ─── The Breaking (the afterplay's story, `data/breaking.ts`) ─────────────────

const addFlags = (fs: readonly string[]): void => {
  for (const f of fs) if (!profile.world.flags.includes(f)) profile.world.flags.push(f)
}

/**
 * A save made before the story stopped asking for levels (#235) may stand with an invaded zone won and a step of the chain
 * missing (the Hydra dead, the Rift still sealed): every zone won in the afterplay counts as purged, and every step that now
 * holds is written. Safe to run any time; it only adds what the flags already prove.
 */
export const reconcileStory = (): void => {
  const w = profile.world
  if (!w.afterplay || !w.flags.includes('brk1')) return
  const before = w.flags.length
  for (const z of Object.keys(ZONES) as Array<keyof typeof ZONES>) {
    if (w.flags.includes(invadedFlag(z))) addFlags([purgedFlag(z), ...(RESCUES[z] ?? [])])
  }
  addFlags(advance(new Set(w.flags), profile.level))
  if (w.flags.length !== before) saveProfile()
}

/** The story beat the world map tells next (B0, B1), if any. */
export const storyMapBeat = (): MapBeat | null => mapBeat(profile.world.afterplay, flagSet())

/** A map beat begins: it is told once, and saved at once. */
export const beginMapBeat = (b: MapBeat): void => {
  const f = MAP_BEAT_FLAG[b]
  if (!f) return
  addFlags([f])
  saveProfile()
}

/** The hero walks into a town: the fort, the first time, is B2 (its people
 *  take him in). Returns whether a step was taken. */
export const storyArrive = (node: NodeId): boolean => {
  if (node !== FORT || !profile.world.afterplay || !hasFlag('brk1') || hasFlag('brk2')) return false
  addFlags(['brk2', ...advance(new Set([...profile.world.flags, 'brk2']), profile.level)])
  saveProfile()
  return true
}

/**
 * A zone won in the afterplay: it is purged, whoever was held on its road is
 * rescued to the fort, and the story moves on where it now holds. Returns the
 * flags written (the caller tells the rescues).
 */
export const storyZoneWon = (zone: ZoneId): string[] => {
  const add = onZoneWon(zone, profile.world.afterplay, new Set(profile.world.flags), profile.level)
  addFlags(add)
  return add
}

/** The rescue flags among some flags (for the toasts). */
export const rescuesIn = (fs: readonly string[]): string[] => fs.filter(f => Object.values(RESCUES).some(r => r!.includes(f)))

/** The decision of a quest, applied once and for all. */
export const decideQuest = (questId: string, choiceId: string): boolean => {
  // The six quests, or the story's own decision (B10: seal the rift or keep it ajar).
  const q = QUEST_BY_ID[questId] ?? STORY_QUESTS[questId]
  const c = q?.choices.find(x => x.id === choiceId)
  if (!q || !c || profile.quests.done[questId]) return false
  if (!choiceOpen(c, { level: profile.level, attrs: totalAttrs(), flags: flagSet(), rep: profile.quests.rep })) return false
  profile.quests.done[questId] = choiceId
  for (const f of c.flags) if (!profile.world.flags.includes(f)) profile.world.flags.push(f)
  if (c.rep) {
    for (const k in c.rep) {
      const f = k as FactionId
      profile.quests.rep[f] = Math.max(REP_MIN, Math.min(REP_MAX, profile.quests.rep[f] + (c.rep[f] ?? 0)))
    }
  }
  if (c.gold) profile.gold += c.gold
  if (c.item) gainItem(c.item)
  profile.questsDone++
  saveProfile()
  return true
}

/** The save's own note that the training run has played it (`autopilot.ts`, #320): such a save posts no score, ever. */
export const TRAINED_TIP = 'trained'
export const markTrained = (): void => { markTip(TRAINED_TIP) }
export const wasTrained = (): boolean => profile.tips[TRAINED_TIP] === true
export const markTip = (id: string): void => {
  if (profile.tips[id]) return
  profile.tips[id] = true
  saveProfile()
}
