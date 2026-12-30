import { reactive, watch } from 'vue'
import { xpToNext, xpToReach } from './data/progression'
import { app, type GameMode } from './engine/app'
import { veilSeen } from '@/utils/veilSeen'
import { createInput, type Input } from './engine/input'
import { AMBUSH_KIND, FACTIONS, REP_HOSTILE, questOfNode, type FactionId } from './data/quests'
import { NODE_BY_ID, TOWNS, ZONES, foundFlag, hiddenTrainerOf, visitLevel, type NodeId, type NpcDef, type ThemeId, type TownId } from './data/zones'
import { SKILL_BY_ID, type ClassId } from './data/skills'
import { ATTRS } from './data/attributes'
import { ARENA_HIGH_SKILL, arenaStartWave, type ArenaPower } from './data/arenaStart'
import type { ZoneId } from './data/items'
import { invadedFlag, invasionLetsIn, zoneOf } from './data/invasion'
import { SPARED, ZoneMode, mapAhead, type VisitResume, type ZoneSetup } from './modes/zoneMode'
import { SPARE } from './sim/spare'
import { newKingAfter, stepKingAfter } from './coach/kingAfter'
import { setVisitSnapshotProvider, takeResumeVisit } from './state/saveSlots'
import { MENTOR_MET_TIP, MENTOR_NPC, MENTOR_SKILL, ROAD_NPCS } from './data/mentor'
import type { ConversationDef } from './dialog/types'
import { abortTalk, beginTalk, talk, endTalk, conversationOf, decisionOf, talkCodeReady, talkResume, talkWaiting, type TalkStage } from './talk'
import { loadTalk } from './talkLoader'
import { chapterDue, playChapter, playSceneCard } from './state/chapter'
import {
  claimAfterplayDues, clearNode, flagSet, gainItem, grantXp, hasFlag, isFreshProfile, isNodeOpen, isNodeReachable, lifetimeXp, profile, saveProfile, totalAttrs,
  beginMapBeat, rescuesIn, storyArrive, storyMapBeat, storyZoneWon
} from './state/profile'
import { overrunFlag, rebuiltFlag, rebuiltTiers } from './data/breaking'
import { WANDERER_FLAG, trialFlag, visitTrialFlags } from './data/prestige'
import { hud, pushHud } from './state/hud'
import { AUTO_EQUIP_OFF_TIP, autoEquipBetter, freeCaptives, giveKingGift, heroBuild, loadoutActive } from './state/profile'
import { refreshHeroStats, setHeroLoadout } from './sim/hero'
import { cageOf } from './data/cages'
import { addHerbs, addOres, addPieces, markTreasureDug, treasureFor, setElixirs, countContracts, countErrands, countTasks, finishEscortTasks, markChestsOpened, recordArenaWaves, recordMastery, setManaPotions } from './state/profile'
import { zoneMastery, type Mastery } from './sim/route'
import { CAMP_NEXT_TIP, inCamp } from './sim/camp'
import { KING_CAGE_FLAG, isKingMaster, startKingRescue } from './sim/kingCage'
import { HOLLOWS_GIFT, HOLLOWS_GIFT_BARK, HOLLOWS_GIFT_ROW, HOLLOWS_TEACHER, HOLLOWS_TEACHER_CLS, isHollowsTeacher } from './coach/hollowsTeacher'
import { giftCard } from './coach/giftCard'
import { BLOOD_GIFT, BLOOD_GIFT_BARK, BLOOD_GIFT_ROW, BLOOD_TEACHER_CLS, CHIEF_QUEST, isCampBloodTeacher, isPlainsBloodTeacher } from './sim/chiefDeal'
import { playJingle } from './audio/music'
import { UI_ART } from './assets/overrides'
import { SCENE_ART, holdPainting } from './assets/journeyArt'
import { flushSaveNow } from '@/use/useSaveStatus'
import { resumeMusicAfterAd, setMusicTrack, startGameMusic } from '@/use/useSound'
import { exposeAnalytics } from '@/use/useAnalytics'
import { beginScene, currentScene, endScene, FIRST_LEVEL_BEATS, installPlayStats, lastSceneKey, noteHeroLevel, notePlayer, noteStep, setQuitProbe, type QuitPoint } from './playStats'
import { KING_CALL_TIP, KING_CALL_TOPIC, MARA_NPC, MARA_THANKS_TOPIC } from './data/kingCall'
import { showMidgameAd } from '@/use/useAds'
import { canOfferReward, canShowInterstitial, claimReward, isRewardGated, markInterstitialShown } from '@/use/useAdGate'
import { breakAllowed } from '@/game/adPacing'
import { campLessonPending } from '@/game/coach/campLesson'
import { SMITH_MET_TIP, SMITH_NPC } from '@/game/coach/goal'
import { startRescue } from '@/game/sim/rescue'
import { startWalk } from '@/game/sim/autowalk'
import { leaveVisit } from '@/game/sim/director'
import { sfx } from '@/game/audio/sfx'
import { objectiveOf } from '@/game/coach/world'
import { CAMP_TEACHERS, CAMP_THANKS } from '@/game/sim/camp'
import { DEMO_END_FLAG } from './data/fullVersion'
import { gateActive, isNodeLockedByDemo, resetPurchaseStatus } from '@/use/useFullVersion'
import { isAdShowing } from '@/use/useGamePause'
import { triggerHappytime } from '@/use/useCrazyGames'
import { reportLadder, reportRun } from '@/use/useLeaderboard'
import { arenaModOf } from './arenaWeek'
import { joinPortalBoard, reportPortalBest } from '@/use/usePortalLeaderboard'
import { difficultyFactor } from '@/use/useUser'
import { trackForTheme } from './audio/themes'
import { PREVIEW_ON } from './previewFlags'
import type { Slice } from './engine/slicer'
import type { Beside } from './gfx/sceneLook'
import { INTRO_ENABLED, INTRO_TIP, introBoot } from './intro/state'
import { loadIntroRunner } from './intro/runnerLoader'
import { classifyOnboarding, isVeteran } from './coach/reveal'
import { chestReward, escortPacks, merchantTiers, type EncounterSpec } from './data/encounters'
import { dayKey } from './rareShelf'
import { carefulMult } from './careful'
import { BOARD } from './townTasks'
import { lesson, mapSpot, markMet, markTip, setMapPos, TUTORIAL_NODE, errandStateOf, giftSkill, townVisitKey, townVisits, wasTrained } from './state/profile'
import { kingHoardPicks, type HoardPick } from './data/hoard'
import { ASSAULT_FLAG, assaultDue, sallyPurse } from './data/assault'
import { CHASE_FLAG, CHASE_REWARD, chaseDue } from './data/woodsChase'
import { UNDER_FLAG, UNDER_GIFT_SKILL, UNDER_XP, underDue, underPurse } from './data/undercroft'
import { rebellionDue } from './data/rebellion'
import { PARTY_TIP, partyDue } from './data/celebrate'
import { SIEGE_LORD, siegeEnemyLevel, type SiegeTier } from './data/siege'
import { countSiegeClear, marksBanked, recordSiege, siegeTierOpen, storySiegeDue } from './state/siege'
import { countFairClear } from './state/fair'

/**
 * ─── Game flow ───────────────────────────────────────────────────────────────
 *
 * The director between the places the hero can be: a combat ZONE, a TOWN, the
 * colosseum, and the world MAP that joins them. It owns travel (building the
 * next place behind a loading veil), the end of a visit (rewards, unlocks, the
 * quest decision a finale brings, the save), and the menus over a scene.
 *
 * There is no main menu: a new player boots straight into the first fight on
 * the Sunford Plains; a returning one boots into the town they were last near.
 */

export type Screen = 'boot' | 'zone' | 'town' | 'map'
export type Modal =
  | '' | 'results' | 'mentorCard' | 'secondWind' | 'contracts' | 'siege' | 'pause' | 'character' | 'skills' | 'inventory' | 'journal' | 'shop' | 'trainer' | 'healer' | 'alchemy' | 'smithing' | 'sellOre' | 'memory' | 'itemBattle' | 'cups' | 'whack' | 'ring' | 'arm' | 'ending' | 'help' | 'unlock' | 'campPick' | 'arenaUnlock' | 'kingHoard' | 'cheat' | 'arenaStart' | 'exitPortal' | 'kingCall' | 'woodsCall'
/** A conversation in progress (`talk.ts`, drawn by `DialogLayer`): with a
 *  townsperson in the scene, with a trainer met on the map, or a quest's
 *  decision. It is not a window — the world keeps running under it — and it
 *  stays set while a shop / trainer / healer window it opened is up. */
export type Talk = '' | 'npc' | 'map' | 'decision'

export interface ResultItem {
  id: string
  /** False: a second copy, turned into `gold`. */
  added: boolean
  gold: number
}

export interface ResultsData {
  node: NodeId
  /** `retreat`: the player left through the pause menu. */
  outcome: 'victory' | 'defeat' | 'retreat'
  xp: number
  gold: number
  /** Gold dropped on a defeat. */
  goldLost: number
  kills: number
  items: ResultItem[]
  levelBefore: number
  levelAfter: number
  seconds: number
  firstClear: boolean
  /** Nodes this win opened on the map. */
  unlocked: NodeId[]
  waves: number
  /** Chests opened of the chests the visit held (absent: a place without any). */
  chests?: { opened: number; total: number }
  /** The zone's mastery this visit (bosses, chests), its share in percent and
   *  the zone's best before it (roadmap #70; absent: not a zone). */
  mastery?: Mastery & { pct: number; bestBefore: number }
  /** A random encounter met on the map (`node` is its region's zone). */
  encounter?: boolean
  /** A defeat at the zone's final boss (#playtest-weakspots #2): "Try Boss again" with this boss's head (the finale leader's kind)
   *  takes the place of "Try again", and starts at the boss's door. */
  bossRetry?: string
  /** The hero's very first visit (the opening fight): no ad follows it (#20). */
  opening?: boolean
  /** The colosseum (#10): the best wave before this climb is folded in, whether this climb beat it, and this week's best. */
  arenaBest?: number
  arenaNewBest?: boolean
  arenaWeek?: number
  /** The purse was tripled by a rewarded video (#19): `gold` stays what the
   *  run earned, twice that again went into the wallet. */
  tripled?: boolean
  /** A careful clear (#113): its multiplier, the bonus it paid beside `xp`
   *  and `gold`, and the share of health the visit lost. */
  careful?: { mult: number; xp: number; gold: number; lostPct: number }
  /** The Siege of Bastion (afterplay §8): its tier, the waves held, the Marks
   *  earned and banked, the Demonglass won, and the milestones reached. */
  siege?: SiegeResultView
}

export const flow = reactive({
  screen: 'boot' as Screen,
  modal: '' as Modal,
  /** The Second wind on offer costs nothing (the tutorial level): no video, no limit. */
  windFree: false,
  /** The Second wind on offer (the Hollows' second fall) also brings 2 health and 1 mana potion: the button says so. */
  windBonus: false,
  /** The window the hero sheet returns to when it is closed ('results': the sheet was opened from the result window). */
  bookBack: '' as Modal,
  /** The goal chip on the world map, tapped: the place the map should pick (walk the hero to), consumed by the map. */
  mapGoto: '' as NodeId | '',
  /** The conversation in progress, if any. */
  talk: '' as Talk,
  /** The node the live scene is. */
  node: '' as NodeId | '',
  results: null as ResultsData | null,
  /** A place is being built behind the veil. */
  loading: false,
  loadProgress: 0,
  loadingNode: '' as NodeId | '',
  /** The loader's place when it is no map node of its own (an i18n key: the Undercroft), else '' and the node's name. */
  loadingLabel: '' as string,
  /** The colosseum's start-wave offer (#230): the best wave, and the wave its power warrants. */
  arenaOffer: { best: 0, rec: 1 },
  /** The townsperson a shop / trainer / talk modal belongs to. */
  npc: null as NpcDef | null,
  /** A trainer opened from the map (a hidden one found in a cleared zone). */
  trainerCls: '' as ClassId | '',
  /** The quest waiting for its decision. */
  quest: '' as string,
  /** After the throne: the ending screen has been shown this session. */
  endingShown: false,
  /** A place the hero walks to by himself when the map next opens (past the ending: the Rift, #164). */
  mapWalkTo: '' as NodeId | '',
  /** Why the "Leave the area?" window asks: '' the way out's light; 'cage' / 'lesson' the first level's gate, walked through with
   *  the teachers still caged or their free lesson not taken. */
  exitWhy: '' as '' | 'cage' | 'lesson',
  /** The ways on after the Goblin King, offered in his hall (`coach/kingAfter.ts`): the hero may also stay and look round. */
  wayInHall: false,
  /** The random encounter being fought (roadmap #67), from the veil until the
   *  hero is back on the map. */
  encounter: null as EncounterSpec | null,
  /** Where the unlock offer (iOS demo) came from: 'victory' = after the Goblin
   *  King (Not now leads to the town), 'map' = a locked place was tapped
   *  (Not now just closes it). */
  unlockFrom: '' as '' | 'victory' | 'map'
})


let input: Input | null = null
/**
 * The game's one input record. The flow owns it (`boot.ts` and the HUD take
 * this same record), so a place built before the engine chunk has run still
 * reads the controls: a zone built with none threw on every frame.
 */
export const gameInput = (): Input => (input ??= createInput())

/**
 * The loader is building the first scene and the game has not taken it up
 * yet (`boot.adoptBootMode`). A travel in that window was undone when it
 * was: the prepared scene replaced the place travelled to and the flow
 * named the wrong node. Nothing is built for a travel until then.
 */
let booting = false
/** The engine chunk is in and the loader is about to build: travel waits. */
export const bootStarting = (): void => { booting = true }
/** The game shows its first scene: travel is open. */
export const bootAdopted = (): void => { booting = false }

const hashSeed = (s: string, n: number): number => {
  let h = 2166136261 ^ n
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619)
  return (h >>> 0) || 1
}

/** Which faction is hunting the hero (the most hostile one), if any. */
export const hostileFaction = (): FactionId | null => {
  let worst: FactionId | null = null
  let v: number = REP_HOSTILE
  for (const f of FACTIONS) if (profile.quests.rep[f] <= v) { v = profile.quests.rep[f]; worst = f }
  return worst
}

/** A town's look: Oakhaven is a ruin once it has fallen, and every town the
 *  demons overran is one in the afterplay until its road is purged. */
export const townTheme = (town: TownId): ThemeId =>
  ((town === 'oakhaven' && hasFlag('oakhavenFallen')) || flagSet().has(overrunFlag(town)) ? 'ruin' : TOWNS[town].theme)

/**
 * The besieged gate before the Hollows (roadmap #204): shown ONCE, ever. It is marked seen the moment it is built, so a
 * skip, a win, a fall, a closed tab or a retry after dying to the King never brings it back. `assaultNext` is set by the
 * journey that builds it; `assaultSkipped` lets the entry right after a skip go straight in.
 */
let assaultNext = false
/** Try Again after a fall (#playtest-weakspots): the level is built again from the seed it fell in, the same caves and camps. */
let retrySeed: { node: NodeId; seed: number; boss?: boolean } | null = null
let assaultSkipped = false
export const assaultOnEntry = (node: string): boolean => node === 'hollows' && !assaultSkipped && !PREVIEW_ON && assaultDue(hasFlag)

/**
 * The wagon chase at the edge of the Whispering Woods (roadmap #260): shown ONCE, ever, on the first entry to the woods after the
 * Goblin King's answer. Marked seen the moment it is built (a skip, a win, a closed tab never bring it back). `chaseNext` is set by
 * the journey that builds it.
 */
let chaseNext = false
export const chaseOnEntry = (node: string): boolean => node === 'woods' && !PREVIEW_ON && chaseDue(hasFlag)
/** Build the chase without showing it (the browser probes cut to it). */
export const buildChasePlace = (onProgress: (p01: number) => void): ReturnType<typeof buildNode> => {
  chaseNext = true
  return buildNode('woods', onProgress)
}
const chaseSetup = (): ZoneSetup => ({
  kind: 'zone', zone: 'woods', theme: ZONES.woods.theme, seed: hashSeed('chase', profile.stats.runs), level: visitLevel(ZONES.woods, profile.level),
  difficulty: 1, chase: true, flags: flagSet()
})

/** Build the besieged gate without showing it (the recorder and the browser probes cut to it). */
export const buildAssaultPlace = (onProgress: (p01: number) => void): ReturnType<typeof buildNode> => {
  assaultNext = true
  return buildNode('hollows', onProgress)
}

/**
 * The celebration in the Hollows after the Goblin King's answer (roadmap #206): once per save, right after the
 * decision and before the map (or the colosseum's window). `partyNext` is set by the journey that builds it;
 * `rebelsFreed` is how many gnomes the hero let out of their chains in the visit (the crowd's gnomes).
 */
let partyNext = false
let partyThen: (() => void) | null = null
let rebelsFreed = 0
/** The Goblin King was answered and kept his crown (a pact or a ransom): the film after him does not cheer "No king!". */
const kingKept = (): boolean => { const c = profile.quests.done.goblinKing; return !!c && c !== 'slay' }

const partySetup = (): ZoneSetup => ({
  kind: 'zone', zone: 'hollows', theme: ZONES.woods.theme, seed: hashSeed('party', profile.stats.runs), level: visitLevel(ZONES.hollows, profile.level),
  difficulty: 1, celebrate: { freed: rebelsFreed, kept: kingKept() }, flags: flagSet()
})

/** Build the celebration without showing it (the recorder and the browser probes cut to it). */
export const buildPartyPlace = (onProgress: (p01: number) => void, freed = 4): ReturnType<typeof buildNode> => {
  partyNext = true
  rebelsFreed = freed
  return buildNode('hollows', onProgress)
}

/**
 * The Smugglers' Undercroft (roadmap #EXT-1): offered ONCE, right after the first level's result window, in place of the map
 * (#EXT-9): the cage's floor gives way and the hero drops into the tunnels. It ends in Sunford, under the smithy.
 */
let underNext = false
/** The next town is walked into up the Undercroft's tunnel (#EXT-9): the hero comes up at its smithy. */
let tunnelNext = false
/** The next build of Sunford is the return to Mara after the Goblin King (`data/kingCall.ts`): he lands by her and she walks up. */
let maraReturnNext = false
let hoardOnClaim: ((id: string) => void) | null = null
const undercroftSetup = (): ZoneSetup => ({
  kind: 'zone', zone: 'hollows', theme: ZONES.hollows.theme, seed: hashSeed('undercroft', profile.stats.runs), level: visitLevel(ZONES.hollows, profile.level),
  difficulty: 1, undercroft: true, flags: flagSet()
})
/** Is the first level's exit due to drop into the Undercroft (once, on the first visit of the first level)? */
const underOnExit = (): boolean =>
  flow.node === TUTORIAL_NODE && !PREVIEW_ON && !flow.encounter && underDue(hasFlag) && (profile.world.visits[TUTORIAL_NODE] ?? 0) <= 1

/**
 * The descent (roadmap #248): the film between the first level's results and the Undercroft. The hero and the freed teachers walk up
 * a meadow road, the ground trembles and gives way, and they fall: black, and the Undercroft's own fall-in picks them up. Built behind
 * the veil like any journey, then `then` (the Undercroft) follows exactly as it would have. A build that fails is no reason to keep
 * the hero from his way: the Undercroft is simply dropped into, as before.
 */
let descentNext = false
let descentThen: (() => void) | null = null
const descentSetup = (): ZoneSetup => ({
  kind: 'zone', zone: 'hollows', theme: ZONES.plains.theme, seed: hashSeed('descent', profile.stats.runs), level: visitLevel(ZONES.hollows, profile.level),
  difficulty: 1, descent: true, flags: flagSet()
})

/** Build the descent without showing it (the recorder and the browser probes cut to it). */
export const buildDescentPlace = (onProgress: (p01: number) => void): ReturnType<typeof buildNode> => {
  descentNext = true
  return buildNode('hollows', onProgress)
}

export const startDescent = async (then: () => void): Promise<void> => {
  if (flow.loading || booting) { then(); return }
  flow.loading = true
  flow.loadProgress = 0
  flow.loadingNode = 'hollows'
  // The descent lands in the Undercroft: the loader names it, not the Hollows above (#playtest-weakspots round 2 #1).
  flow.loadingLabel = 'under.place'
  descentThen = then
  try {
    await veilSeen()
    app.setWanted(false)
    descentNext = true
    const mode = await buildNode('hollows', (p) => { flow.loadProgress = p })
    enter('hollows', mode)
  } catch (e) {
    console.error('[flow] descent failed', e)
    app.setWanted(true)
    descentThen = null
    flow.loading = false
    then()
  } finally {
    descentNext = false
    flow.loading = false
  }
}

/** The film is over (watched or skipped): the Undercroft follows. */
export const finishDescent = (): void => {
  endScene('descent', 'won')
  const then = descentThen
  descentThen = null
  if (then) then()
  else { flow.modal = ''; openMap(); startGameMusic() }
}

/** Drop into the Undercroft behind the loading veil. */
export const startUndercroft = async (): Promise<void> => {
  if (flow.loading || booting) return
  flow.loading = true
  flow.loadProgress = 0
  flow.loadingNode = 'hollows'
  flow.loadingLabel = 'under.place'
  try {
    await veilSeen()
    app.setWanted(false)
    underNext = true
    const mode = await buildNode('hollows', (p) => { flow.loadProgress = p })
    enter('hollows', mode)
  } catch (e) {
    console.error('[flow] undercroft failed', e)
    app.setWanted(true)
  } finally {
    underNext = false
    flow.loading = false
  }
}

/**
 * The Undercroft is over (the warden down, or skipped): never offered again. A win pays the smugglers' purse, experience and an
 * epic piece out of three; either way the tunnel comes up under the smithy in Sunford and the map is skipped (#EXT-9).
 */
export const finishUndercroft = async (how: 'won' | 'skipped'): Promise<void> => {
  if (flow.loading) return
  if (!hasFlag(UNDER_FLAG)) { profile.world.flags.push(UNDER_FLAG); saveProfile() }
  endScene('undercroft', how === 'won' ? 'won' : 'left')
  const out = async (): Promise<void> => {
    tunnelNext = true
    try { await travel('sunford') } finally { tunnelNext = false }
    if (how === 'won') pushHud({ t: 'toast', key: 'under.toast.out' })
  }
  if (how === 'won') {
    const gold = underPurse(profile.level)
    profile.gold += gold
    grantXp(Math.round(xpToNext(profile.level) * UNDER_XP))
    saveProfile()
    pushHud({ t: 'toast', key: 'under.toast.purse', params: { gold } })
    // The teachers' thanks: a skill of the pyromancer's school, free.
    if (giftSkill(UNDER_GIFT_SKILL)) pushHud({ t: 'toast', key: 'dlg.ui.gotItem', params: { item: `skill.${UNDER_GIFT_SKILL}.name` } })
    const picks = kingHoardPicks({ level: profile.level, attrs: totalAttrs(), equipped: profile.inv.equipped, owned: [...profile.inv.items], ups: profile.inv.upgrades })
    if (picks.length) {
      hoard.picks = picks
      // The Bore Mole's room holds the smugglers' stash: its title says so (#playtest-weakspots #9).
      hoard.under = true
      hoardOnClaim = (id) => { gainItem(id); autoEquipBetter(); saveProfile(); void out() }
      flow.modal = 'kingHoard'
      return
    }
  }
  await out()
}

const assaultSetup = (): ZoneSetup => ({
  kind: 'zone', zone: 'hollows', theme: ZONES.woods.theme, seed: hashSeed('assault', profile.world.visits.hollows ?? 0), level: visitLevel(ZONES.hollows, profile.level),
  difficulty: 1, assault: true, flags: flagSet()
})

const setupFor = (node: NodeId): ZoneSetup => {
  const def = NODE_BY_ID[node]!
  const visits = profile.world.visits[node] ?? 0
  const flags = flagSet()
  if (def.kind === 'town') {
    const town = node as TownId
    return { kind: 'town', town, theme: townTheme(town), seed: hashSeed(node, 7), level: profile.level, difficulty: 1, flags, ...(tunnelNext ? { tunnelOut: true } : {}), ...(maraReturnNext && town === 'sunford' ? { maraReturn: true } : {}) }
  }
  if (def.kind === 'arena') {
    // The wave chosen at the gate is spent on this one build; the next visit asks again.
    const start = arenaStartPick
    arenaStartPick = 0
    return { kind: 'arena', theme: 'arena', seed: hashSeed(node, visits), level: profile.level, difficulty: difficultyFactor(), flags, arenaMod: arenaModOf(), ...(start > 1 ? { arenaStart: start } : {}) }
  }
  // The afterplay: every zone is its invaded self (`data/invasion.ts`).
  const invaded = profile.world.afterplay
  const zone = zoneOf(node as ZoneId, invaded)
  const hostile = hostileFaction()
  const kept = retrySeed?.node === node ? retrySeed.seed : null
  // "Try Boss again" (#playtest-weakspots #2): the same visit, set at the boss's door.
  const bossDoor = kept !== null && !!retrySeed?.boss
  retrySeed = null
  return {
    kind: 'zone',
    zone: zone.id,
    theme: zone.theme,
    seed: kept ?? hashSeed(node, visits),
    level: visitLevel(zone, profile.level),
    ...(invaded ? { invaded } : {}),
    difficulty: difficultyFactor(),
    // The very first visit of a new save opens gently.
    tutorial: node === 'plains' && isFreshProfile(),
    ...(node === 'plains' && isFreshProfile() ? { altTutorial: true } : {}),
    ambush: hostile ? AMBUSH_KIND[hostile] : null,
    // A core sold to the Syndicate leaves the mines crawling.
    extra: node === 'mines' && hasFlag('coreSold') ? 1 : 0,
    // The dragon keeps its bargain where it matters.
    dragonAlly: hasFlag('dragonPact') && (node === 'fortress' || node === 'rift'),
    // The treasure map (#89): the pieces still lying here, the X once it is whole.
    ...treasureFor(node),
    // A cage (#100), until it has been opened.
    // In the afterplay, Sunford's teachers held on its road (#164), until freed or the zone purged.
    cage: !!cageOf(node, invaded) && !hasFlag(cageOf(node, invaded)!.flag),
    // The Goblin King's prisoners (#269): two of Silverbridge's masters in a cage in his hall, until freed.
    // Only while the Goblin King lives: they teach in Silverbridge too, so a visit after his fall never holds them again.
    kingCage: node === 'hollows' && !invaded && rebellionDue(hasFlag) && !hasFlag(KING_CAGE_FLAG),
    // The gnome rebellion (#205): the Hollows' chain gang, until the Goblin King has fallen.
    rebels: node === 'hollows' && !invaded && rebellionDue(hasFlag),
    ...(bossDoor ? { bossCheckpoint: true } : {}),
    flags
  }
}

/** What a visit earned, as the result screen and the save need it. */
export interface VisitTally {
  xp: number
  /** How much of `xp` already went into the profile during the visit (it is paid on every kill), and the level the hero began it at. */
  xpBanked?: number
  levelStart?: number
  gold: number
  /** How much of `gold` already went into the purse during the visit. */
  goldBanked?: number
  kills: number
  items: readonly string[]
  /** Finds of `items` already put in the bag during the visit, each with what it came to (not given twice). */
  itemsBanked?: readonly { id: string; added: boolean; gold: number }[]
  seconds: number
  /** Arena: the waves fought to their last enemy. */
  waves: number
  /** Chests opened of the chests the visit held. */
  chests?: { opened: number; total: number }
  /** One-time chests emptied this visit (their save keys). */
  special?: readonly string[]
  /** The mana potion stock as the visit leaves it (some drunk, some found). */
  manaPotions?: number
  /** Bosses beaten and chests opened of the visit's (a zone only). */
  mastery?: Mastery
  /** The rested pool as the visit leaves it (seconds of double XP, #9). */
  rested?: number
  /** Kills by enemy kind (the faction contracts, #15). */
  killKinds?: Readonly<Record<string, number>>
  /** Herbs picked, by plant (#88). */
  herbs?: Readonly<Record<string, number>>
  /** Ore mined (#99), nuggets by metal. */
  ores?: Readonly<Record<string, number>>
  /** Treasure map pieces picked up (#89). */
  pieces?: readonly string[]
  /** The elixirs as the visit leaves them (some drunk, #87), and the one carried. */
  elixirs?: Readonly<Record<string, number>>
  elixirPick?: string
  /** Health lost over the visit and the hero's health (the careful clear, #113). */
  lost?: number
  maxHp?: number
  /** The zone was its invaded self (the afterplay). */
  invaded?: boolean
  /** Times the hero fell and got up again (Second wind): the Dragoon's trial asks none. */
  falls?: number
  /** The visit reached its final boss's fight (the finale's leader kind, its icon's id): a defeat offers "Try Boss again". */
  bossRetry?: string
  /** The Siege of Bastion: how it ended (`sim/siege.ts`). */
  siege?: { tier: SiegeTier; story: boolean; waves: number; earned: number; flawless: boolean; won: boolean }
}

type Precompile = (mode: GameMode, onProgress: (f01: number) => void, slice?: Slice) => Promise<void>
let precompile: Precompile = async () => {}
/** `boot.ts` owns the renderer; it hands the shader warm-up in. */
export const setPrecompile = (fn: Precompile): void => { precompile = fn }

/**
 * The attributes sheet, from anywhere (the portrait on the HUD, the points badge, C, the result window's button). In a level only
 * this page opens (the loadout is fixed once a fight is on) and the stats follow the points spent when it closes.
 */
/** The hero's book on a page, in a level or a town (the portrait opens the bag, #221). */
export const openBook = (panel: 'character' | 'skills' | 'inventory'): boolean => {
  if (flow.loading || flow.talk || (flow.modal && flow.modal !== 'results')) return false
  if (app.mode instanceof ZoneMode && app.mode.sim.siege) return false
  flow.bookBack = flow.modal === 'results' ? 'results' : ''
  flow.modal = panel
  return true
}

export const openCharacter = (): boolean => {
  if (flow.loading || flow.talk || (flow.modal && flow.modal !== 'results')) return false
  if (app.mode instanceof ZoneMode && app.mode.sim.siege) return false
  flow.bookBack = flow.modal === 'results' ? 'results' : ''
  flow.modal = 'character'
  return true
}

const openPanel = (panel: 'map' | 'character' | 'inventory' | 'skills'): void => {
  if (flow.modal || flow.talk || flow.loading) return
  // In a level the book opens on any page (#221), not the map (it has its own way out).
  if (flow.screen === 'zone') { if (panel !== 'map') openBook(panel); return }
  if (panel === 'map') { openMap(); return }
  flow.modal = panel
}

/** What a built place must offer the flow (the tests hand in a stand-in). */
export interface BuiltPlace extends GameMode {
  setup: { theme: ThemeId }
}
type NodeBuilder = (node: NodeId, onProgress: (p01: number) => void, encounter?: EncounterSpec, saved?: SavedVisit, beside?: Beside) => Promise<BuiltPlace>

/**
 * ─── A visit kept in a manual save slot ─────────────────────────────────────
 *
 * The place the hero was in when the game was saved, and how to rebuild it
 * exactly: its setup as it was built (the seed above all), and what has
 * happened in it since (`ZoneMode.snapshot`). Loading the slot boots straight
 * back into it (`createBootMode`) — no new visit, no re-populated zone.
 */
export interface SavedVisit {
  v: 1
  node: NodeId
  encounter: EncounterSpec | null
  setup: Omit<ZoneSetup, 'flags'> & { flags: string[] }
  resume: VisitResume
}

/** The visit being played, as a save slot keeps it (null: not in a place). */
export const savedVisit = (): SavedVisit | null => {
  const mode = app.mode
  if (!(mode instanceof ZoneMode) || flow.loading || !flow.node || (flow.screen !== 'zone' && flow.screen !== 'town')) return null
  const resume = mode.snapshot()
  if (!resume) return null
  return {
    v: 1,
    node: flow.node as NodeId,
    encounter: flow.encounter ? JSON.parse(JSON.stringify(flow.encounter)) as EncounterSpec : null,
    setup: { ...JSON.parse(JSON.stringify({ ...mode.setup, flags: undefined })), flags: [...mode.setup.flags] },
    resume
  }
}
setVisitSnapshotProvider(savedVisit)

/** A random encounter's fight: the region's ground and enemies, at its level. */
const encounterSetup = (e: EncounterSpec): ZoneSetup => (e.siege ? siegeSetup(e) : {
  kind: 'zone', zone: e.zone, theme: ZONES[e.zone].theme, seed: e.seed, level: e.level, difficulty: difficultyFactor(),
  encounter: e.packs.map(p => [...p]), flags: flagSet(), ...(e.escort ? { escort: true } : {}), ...(e.invaded ? { invaded: true } : {})
})

/**
 * The Siege of Bastion (afterplay §8): the fort's south gate and its three
 * lanes, fought at the hero's level (never under 38) plus the tier's.
 */
const siegeSetup = (e: EncounterSpec): ZoneSetup => ({
  kind: 'arena', theme: ZONES.outskirts.theme, seed: e.seed, level: e.level, difficulty: difficultyFactor(), flags: flagSet(),
  siege: { ...e.siege!, commander: hasFlag('oakhavenFallen') ? 'mara' : 'hale' }
})

/**
 * Ring the bell: the siege begins (the captain's word, `SiegeModal`). Built
 * behind the veil like an encounter, so its end, a retry and the way back
 * (the map, at the fort) are an encounter's.
 */
export const startSiege = async (tier: SiegeTier): Promise<void> => {
  if (flow.loading || !siegeTierOpen(tier)) return
  const story = storySiegeDue()
  // The story's siege is fought on Normal.
  const t: SiegeTier = story ? 'normal' : tier
  flow.modal = ''
  flow.npc = null
  await startEncounter({
    kind: 'fight', zone: 'outskirts', level: siegeEnemyLevel(profile.level, t), seed: hashSeed(`siege:${t}`, profile.meta.siege.runs), packs: [[SIEGE_LORD]],
    siege: { tier: t, story, rotation: profile.meta.siege.runs }
  })
}

/** The siege as the result screen tells it. */
export interface SiegeResultView { tier: SiegeTier; waves: number; earned: number; banked: number; glass: number; milestones: string[]; story: boolean }

/**
 * Bank a siege that is over (`state/siege.ts`): its Marks (half of them on a
 * loss), and on a win the purse, the XP and the rolled piece go into the
 * visit's tally, so the result screen counts them with the rest.
 */
const bankSiege = (o: NonNullable<VisitTally['siege']>, h: VisitTally & { xp: number; gold: number; items: readonly string[] }): SiegeResultView => {
  const banked = marksBanked(o.earned, o.won)
  const r = recordSiege({ tier: o.tier, won: o.won, story: o.story, waves: o.waves, earned: o.earned, banked, flawless: o.flawless }, hashSeed('siegePrize', profile.meta.siege.runs))
  if (r.reward) {
    h.xp += r.reward.xp
    h.gold += r.reward.gold
  }
  if (r.item) h.items = [...h.items, r.item]
  for (const m of r.milestones) pushHud({ t: 'toast', key: `siege.milestone.${m.id}` })
  return { tier: o.tier, waves: o.waves, earned: o.earned, banked, glass: r.reward?.glass ?? 0, milestones: r.milestones.map(m => m.id), story: o.story }
}

/**
 * Set out with the caravan (roadmap #85, D106): the road between Sunford and
 * Oakhaven, in the outskirts' own land, three ambushes on the way. Asked for
 * at a board whose escort task is still open today.
 */
export const setOutEscort = async (): Promise<void> => {
  if (flow.loading) return
  const day = dayKey()
  const zone: ZoneId = 'outskirts'
  const seed = hashSeed(`escort:${day}`, profile.stats.runs)
  flow.modal = ''
  await startEncounter({ kind: 'fight', zone, level: visitLevel(ZONES[zone], profile.level), seed, packs: escortPacks(zone, seed), escort: true })
}

/** The opening level's setup, once its map has been made ahead (`intro/runner.ts`, while the hero says his sentence). */
let firstSetup: ZoneSetup | null = null
export const mapFirstLevel = async (slice: Slice): Promise<void> => {
  const setup = setupFor('plains')
  await mapAhead(setup, slice)
  firstSetup = setup
}
const takeFirst = (node: NodeId): ZoneSetup | null => {
  const s = node === 'plains' ? firstSetup : null
  firstSetup = null
  return s
}

const buildZone = async (node: NodeId, onProgress: (p01: number) => void, encounter?: EncounterSpec, saved?: SavedVisit, beside?: Beside): Promise<ZoneMode> => {
  // A saved visit is rebuilt from the setup it was built with, not today's.
  const setup: ZoneSetup = saved
    ? { ...saved.setup, flags: new Set(saved.setup.flags) }
    : encounter ? encounterSetup(encounter) : descentNext ? descentSetup() : underNext ? undercroftSetup() : partyNext ? partySetup() : assaultNext ? assaultSetup() : chaseNext ? chaseSetup() : takeFirst(node) ?? setupFor(node)
  assaultNext = false
  chaseNext = false
  partyNext = false
  descentNext = false
  const mode = await ZoneMode.create(setup, gameInput(), {
    onAssaultEnd: (how, held) => { void finishAssault(how, !!held) },
    onChaseEnd: (how) => { void finishChase(how) },
    onChaseReward: () => { profile.gold += CHASE_REWARD; saveProfile() },
    onUndercroftEnd: (how) => { void finishUndercroft(how) },
    onDescentEnd: () => { finishDescent() },
    onCelebrateEnd: () => { finishCelebration() },
    onExitLight: () => { if (!flow.modal && !flow.talk && !flow.loading) { if (kingCardDue()) { showKingCard(); return } flow.exitWhy = ''; flow.modal = 'exitPortal' } },
    // Out through the gate (`sim/exitGate.ts`): at once, or after the question on the first level.
    onExitGate: (why) => {
      if (flow.modal || flow.talk || flow.loading) return
      if (!why && kingCardDue()) { showKingCard(); return }
      flow.exitWhy = why
      if (why) flow.modal = 'exitPortal'
      else leaveByLight()
    },
    onCampCards: () => { if (!flow.modal && !flow.talk && !flow.loading) flow.modal = 'campPick' },
    onBloodGift: () => offerBloodGift(),
    onSkillBook: (skill: string) => offerSkillBook(skill),
    onKingCall: () => { void maraCall() },
    onMaraThanks: () => { void maraThanks() },
    onEnd: (outcome) => { void finishVisit(outcome) },
    askSecondWind: offerSecondWind,
    onInteract: (npcId) => talkTo(npcId),
    onPause: () => { if (!flow.modal && !flow.talk && !flow.loading && flow.screen !== 'map') flow.modal = 'pause' },
    onPanel: openPanel,
    menuOpen: () => !!flow.talk || !!flow.modal,
    onFinaleWon: () => {
      // The Bandit Chief's offer on the first level (#286): before anything else, his key waits on the answer.
      const chief = offerChiefDeal()
      if (chief) return chief === 'asked'
      noteRebels()
      // The story's decision first, with the beaten boss on his knee (#321); the hoard follows once he is gone.
      const asked = askFieldDecision()
      if (asked) return asked === 'asked'
      return offerKingHoard()
    },
    onWonStep: (dt) => {
      const z = liveZone()
      if (z && kingCardDue() && stepKingAfter(kingAfter, z.sim, dt, z.finaleSettled && !flow.modal && !flow.talk && !flow.loading)) showKingCard()
    }
  }, p => onProgress(p * 0.82), saved?.resume, beside?.slice)
  beside?.leave()
  performance.mark('zone:compile-start')
  await precompile(mode, f => onProgress(0.82 + f * 0.12), beside?.wait)
  performance.mark('zone:compiled')
  try { await mode.warmUp(async () => {}, f => onProgress(0.94 + f * 0.06), beside?.wait) } catch (e) { console.warn('[flow] warm-up render failed', e) }
  performance.mark('zone:warmed')
  onProgress(1)
  return mode
}

let buildNode: NodeBuilder = buildZone
/** Build a place without showing it, and show a built one (the recorder cuts
 *  between prebuilt places; the game itself travels with `travel`). */
export const buildPlace = (node: NodeId, onProgress: (p01: number) => void, encounter?: EncounterSpec): Promise<BuiltPlace> => buildNode(node, onProgress, encounter)
export const enterPlace = (node: NodeId, mode: BuiltPlace): void => enter(node, mode)
/** Test seam: build places without a GPU. */
export const setNodeBuilder = (fn: NodeBuilder | null): void => { buildNode = fn ?? buildZone }

/**
 * The scene the player is in, for the play stats (`playStats.ts`, #Analytics-1) and Poki's per-level
 * funnel: the place, except where the place is built for one of the story's set pieces (the descent
 * film, the Undercroft, the besieged gate, the celebration all stand in the Hollows' name) or for a
 * fight on the road.
 */
const ENCOUNTER_LEVEL = 'encounter'
const sceneKeyOf = (node: string, setup?: Partial<ZoneSetup>, encounter: EncounterSpec | null = flow.encounter): string => {
  if (encounter) return encounter.siege ? 'siege' : ENCOUNTER_LEVEL
  if (setup?.descent) return 'descent'
  if (setup?.undercroft) return 'undercroft'
  if (setup?.assault) return 'assault'
  if (setup?.chase) return 'chase'
  if (setup?.celebrate) return 'party'
  return node
}
/** A level of the funnel: a fight that is won or lost (not a town, not a film). */
const FILM_SCENES: ReadonlySet<string> = new Set(['descent', 'party', 'intro'])
/** The share of the main chain's packs beaten so far (null: a place without packs). */
const clearedOf = (mode: BuiltPlace): (() => number | null) => () => {
  const groups = mode instanceof ZoneMode ? mode.sim.groups.filter(g => !g.optional) : []
  return groups.length ? groups.filter(g => g.cleared).length / groups.length : null
}
const startScene = (node: string, mode?: BuiltPlace, encounter: EncounterSpec | null = flow.encounter): void => {
  const key = sceneKeyOf(node, (mode as { setup?: Partial<ZoneSetup> } | undefined)?.setup, encounter)
  const town = !encounter && NODE_BY_ID[node]?.kind === 'town'
  beginScene(key, { level: !town && !FILM_SCENES.has(key), ...(mode ? { cleared: clearedOf(mode) } : {}) })
  // Sunford's own funnel (#Event-Analysis round 2): arrived, then on to the Hollows' gate (`travel`).
  if (key === 'sunford') noteStep('arrive', key)
}

/** Where the session is when the page is left (`playStats.reportLeave`): what is on screen, and in a zone the pack the hero is nearest. */
const quitPoint = (): QuitPoint => {
  if (isAdShowing.value) return { phase: 'ad' }
  if (flow.loading) return { phase: 'loading' }
  if (flow.screen === 'map') return { phase: flow.modal ? `map_${flow.modal}` : flow.talk ? 'map_talk' : 'map' }
  const z = liveZone()
  if (!z) return { phase: introBoot.value ? 'film' : flow.screen }
  const sim = z.sim
  const u = sim.hero.unit
  const main = sim.groups.filter(g => !g.optional)
  let near = -1
  let best = Infinity
  main.forEach((g, i) => { const d = Math.hypot(g.x - u.x, g.z - u.z); if (d < best) { best = d; near = i } })
  const where = { x: Math.round(u.x), z: Math.round(u.z), ...(near >= 0 && z.setup.kind === 'zone' ? { spot: `c${near + 1}of${main.length}` } : {}) }
  if (flow.modal) return { phase: flow.modal === 'results' ? 'results' : flow.modal === 'secondWind' ? 'second_wind' : `menu_${flow.modal}`, ...where }
  if (flow.talk) return { phase: 'talk', ...where }
  if (sim.descent || sim.celebrate) return { phase: 'film', ...where }
  if (z.setup.kind === 'town') return { phase: 'town', ...where }
  if (sim.ended === 'victory') return { phase: 'won', ...where }
  if (!u.alive || sim.ended === 'defeat') return { phase: 'down', ...where }
  if (hud.bossKey) return { phase: 'boss', ...where }
  if (main.some(g => g.awake && !g.cleared) || sim.wave?.alive) return { phase: 'fight', ...where }
  return { phase: 'explore', ...where }
}

let statsOn = false
/** The play stats for the session (#Analytics-1): the page's leave hooked, the quit probe set, the hero's levels watched. Once, from the scene's mount. */
export const startPlayStats = (): void => {
  if (statsOn) return
  statsOn = true
  installPlayStats()
  // A dev session reads the record as `window.__analytics()`.
  if (import.meta.env.DEV) exposeAnalytics()
  setQuitProbe(quitPoint)
  watch(() => profile.level, noteHeroLevel, { immediate: true })
  // The beats of the story's first scenes (#Event-Analysis): a window opened, a person spoken to, the map opened from a place.
  watch(() => flow.modal, (m) => { if (m) noteStep(`menu-${m}`) })
  watch(() => flow.talk, (t) => { if (t === 'npc' && flow.npc) noteStep(`talk-${flow.npc.id}`) })
  watch(() => flow.screen, (s) => { if (s === 'map') noteStep('map', lastSceneKey()) })
}

const enter = (node: NodeId, mode: BuiltPlace): void => {
  const def = NODE_BY_ID[node]!
  // The Whispering Woods reached: from here on the hero's gear is the player's to choose (auto-equip ends, round 2 #9).
  if (node === 'woods' && profile.tips[AUTO_EQUIP_OFF_TIP] !== true) { profile.tips[AUTO_EQUIP_OFF_TIP] = true; saveProfile() }
  flow.node = node
  flow.modal = ''
  flow.results = null
  flow.screen = def.kind === 'town' ? 'town' : 'zone'
  flow.encounter = null
  profile.world.at = node
  // Back on the map, the hero stands at the place he entered.
  setMapPos(...mapSpot(node))
  if (def.kind === 'town') {
    // A town is "cleared" by walking into it: its roads open.
    if (clearNode(node)) saveProfile()
    // The fort, the first time (the afterplay's B2): its people take him in.
    if (storyArrive(node)) pushHud({ t: 'toast', key: 'breaking.toast.brk2' })
  }
  setMusicTrack(trackForTheme(mode.setup.theme))
  startGameMusic()
  app.setMode(mode)
  app.setWanted(true)
  startScene(node, mode)
}

/** The first scene (no main menu): the opening fight, or the last town. */
export const createBootMode = async (onProgress: (p01: number) => void = () => {}): Promise<GameMode> => {
  booting = true
  // The portal's own board, when the build carries one: joined on arrival.
  void joinPortalBoard(lifetimeXp())
  // The save is read (the cloud's too): a new player gets the introductions,
  // a returning one is past them (`coach/reveal.ts`).
  classifyOnboarding()
  // One row per session: a new player or a returning one (#Event-Analysis round 2), read once the save is in.
  notePlayer(isFreshProfile())
  // A save slot was just loaded mid-visit: straight back into that moment.
  const saved = takeResumeVisit() as SavedVisit | null
  if (saved && saved.v === 1 && NODE_BY_ID[saved.node]) {
    try {
      const mode = await buildNode(saved.node, onProgress, saved.encounter ?? undefined, saved)
      const def = NODE_BY_ID[saved.node]!
      flow.node = saved.node
      flow.encounter = saved.encounter
      flow.screen = def.kind === 'town' && !saved.encounter ? 'town' : 'zone'
      if (!saved.encounter) profile.world.at = saved.node
      setMusicTrack(trackForTheme(mode.setup.theme))
      startScene(saved.node, mode, saved.encounter)
      return mode
    } catch (e) {
      // A save from a game version that builds this place differently: the
      // usual start instead (the profile in the slot is loaded either way).
      console.warn('[flow] the saved visit could not be restored', e)
      flow.encounter = null
    }
  }
  // A new save with the intro on (#189): the intro's own scene is the first thing built, not the opening level. The
  // hero choice shows over its black, the film plays, and the opening level is built behind the last fade.
  if (INTRO_ENABLED && !PREVIEW_ON && isFreshProfile() && profile.tips[INTRO_TIP] !== true) {
    try {
      // Through its loader (`intro/runnerLoader.ts`): an obfuscated build once shipped this path as a 404.
      const { prepareIntro } = await loadIntroRunner()
      const mode = await prepareIntro(onProgress)
      introBoot.value = true
      flow.node = 'plains'
      flow.screen = 'zone'
      beginScene('intro', { level: false })
      return mode
    } catch (e) {
      console.warn('[flow] the intro scene could not be prepared; the opening level instead', e)
    }
  }
  const at = profile.world.at
  const node: NodeId = isFreshProfile() ? 'plains' : NODE_BY_ID[at]?.kind === 'town' ? at : 'sunford'
  const mode = await buildNode(node, onProgress)
  const def = NODE_BY_ID[node]!
  flow.node = node
  flow.screen = def.kind === 'town' ? 'town' : 'zone'
  profile.world.at = node
  setMusicTrack(trackForTheme(mode.setup.theme))
  startScene(node, mode)
  return mode
}

/** The opening level, built while the film plays (#189) and entered when it is over. */
export const buildFirstLevel = (beside?: Beside): ReturnType<typeof buildNode> => buildNode('plains', () => {}, undefined, undefined, beside)
export const enterFirstLevel = (mode: Awaited<ReturnType<typeof buildNode>>): void => enter('plains', mode)

/** The opening level, built behind the intro's last black and taking over from its scene (#189). */
export const startFirstLevel = async (): Promise<void> => {
  const mode = await buildNode('plains', () => {})
  enter('plains', mode)
}

/**
 * Travel to a node. The place is built BEHIND the loading veil, time-sliced so
 * the veil's bar keeps moving, and only takes over once it is complete,
 * shaders included.
 */
/** The wave the colosseum begins at this visit (1: the beginning), once chosen; read when the arena is built. */
let arenaStartPick = 0
const arenaPower = (): ArenaPower => ({
  attrs: ATTRS.reduce((n, a) => n + totalAttrs()[a], 0),
  highSkills: profile.hero.learned.filter(id => (SKILL_BY_ID[id]?.level ?? 0) >= ARENA_HIGH_SKILL).length,
  passives: profile.hero.passive.filter(Boolean).length
})
/** The offer, when there is one: from the second visit, and only when the power-warranted start is past wave 1. */
export const arenaStartOffer = (): { best: number; rec: number } | null => {
  const best = profile.world.arenaBest
  const rec = arenaStartWave(best, arenaPower())
  return best > 0 && rec > 1 ? { best, rec } : null
}
/** The choice made at the gate: wave `n` (1 from the beginning) and in. */
export const chooseArenaStart = (n: number): void => {
  flow.modal = ''
  arenaStartPick = Math.max(1, Math.round(n))
  void travel('arena')
}

export const travel = async (node: NodeId): Promise<void> => {
  // Any place without a story lock: too strong is the player's own risk (#72).
  if (flow.loading || booting || !NODE_BY_ID[node] || !isNodeReachable(node) || !invasionLetsIn(node, profile.world.afterplay, flagSet())) return
  // The iOS demo ends at the Goblin King: beyond it the unlock is offered instead (a no-op elsewhere).
  if (isNodeLockedByDemo(node)) { openUnlock('map'); return }
  // The colosseum from the second visit asks where to begin (#230); the answer comes back through `chooseArenaStart`.
  if (node === 'arena' && arenaStartPick === 0) {
    const offer = arenaStartOffer()
    if (offer) { flow.arenaOffer = offer; flow.modal = 'arenaStart'; return }
  }
  if (node === 'arena' && arenaStartPick === 0) arenaStartPick = 1
  // From Sunford on to the Hollows (the siege at their gate first): the town's funnel's last row.
  if (node === 'hollows' && lastSceneKey() === 'sunford') noteStep('gate', 'sunford')
  // Chapter 4 opens before the first steps into the Demon King's seat.
  if (node === 'fortress' && chapterDue(4) && !(profile.world.visits.fortress ?? 0) && !PREVIEW_ON) await playChapter(4)
  flow.loading = true
  flow.loadProgress = 0
  flow.loadingNode = node
  flow.loadingLabel = ''
  try {
    // The veil is on screen before the build starts, and the old scene stops
    // drawing behind it: the build gets the whole CPU.
    await veilSeen()
    app.setWanted(false)
    // The Hollows' first entry opens on the besieged gate (#204); the entry proper follows it.
    assaultNext = assaultOnEntry(node)
    assaultSkipped = false
    // Seen once, for good: marked as it begins (not only when won).
    if (assaultNext && !hasFlag(ASSAULT_FLAG)) { profile.world.flags.push(ASSAULT_FLAG); saveProfile() }
    // The Whispering Woods' first entry after the Goblin King opens on the wagon chase (#260), seen once, marked as it begins.
    chaseNext = !assaultNext && chaseOnEntry(node)
    if (chaseNext && !hasFlag(CHASE_FLAG)) { profile.world.flags.push(CHASE_FLAG); saveProfile() }
    if (NODE_BY_ID[node]!.kind !== 'town' && !assaultNext && !chaseNext) profile.world.visits[node] = (profile.world.visits[node] ?? 0) + 1
    // (A town's visits are counted apart: a level's count is its seed.)
    if (NODE_BY_ID[node]!.kind === 'town') profile.world.visits[townVisitKey(node)] = townVisits(node) + 1
    const mode = await buildNode(node, (p) => { flow.loadProgress = p })
    enter(node, mode)
  } catch (e) {
    console.error('[flow] travel failed', e)
    app.setWanted(true)
  } finally {
    assaultNext = false
    chaseNext = false
    flow.loading = false
  }
}

/** The wagon chase is over (#260): won (the trader's coins were paid as he handed them over) or skipped. The woods follow at once. */
export const finishChase = async (how: 'won' | 'skipped'): Promise<void> => {
  if (flow.loading) return
  if (!hasFlag(CHASE_FLAG)) profile.world.flags.push(CHASE_FLAG)
  saveProfile()
  endScene('chase', how === 'won' ? 'won' : 'left')
  await travel('woods')
}

/**
 * The besieged gate is over (roadmap #204): won or skipped, it is never played again. The Hollows proper follow at once.
 */
export const finishAssault = async (how: 'won' | 'skipped', held = false): Promise<void> => {
  if (flow.loading) return
  if (!hasFlag(ASSAULT_FLAG)) profile.world.flags.push(ASSAULT_FLAG)
  saveProfile()
  assaultSkipped = how === 'skipped'
  endScene('assault', how === 'won' ? 'won' : 'left')
  // Holding the gate to the end is paid in experience (a skip is not).
  const levelBefore = profile.level
  if (how === 'won') grantXp(siegeXp(profile.level, profile.hero.xp))
  // The strongbox of the gate guards (#EXT-7): the sally is beaten, or a smaller one when the line broke.
  const purse = how === 'won' ? sallyPurse(profile.level, held) : 0
  if (purse) { profile.gold += purse; saveProfile() }
  // He has walked into the cave's mouth: black, the question, the King's wanted sheet again, and the Hollows load behind it
  // (owner, 2026-12-15). A skipped siege goes straight in.
  const card = how === 'won' && !PREVIEW_ON ? playSceneCard('assault.ready', true) : Promise.resolve()
  await Promise.all([card, travel('hollows')])
  if (profile.level > levelBefore) pushHud({ t: 'toast', key: 'toast.levelUp', params: { level: profile.level } })
  if (purse) pushHud({ t: 'toast', key: 'assault.toast.purse', params: { gold: purse } })
}

/** The siege's reward: up to level 3 for a hero at level 1-2, up to level 4 at level 3, else half the level's bar. */
export const siegeXp = (level: number, xp: number): number => {
  if (level >= 4) return Math.round(xpToNext(level) * 0.5)
  return Math.max(0, xpToReach(level <= 2 ? 3 : 4) - (xpToReach(level) + xp))
}

/**
 * A random encounter met on the map (roadmap #67): a fight is built behind the
 * same veil as any journey, in the region's look, and fought like a zone. The
 * hero's place and his spot on the map stay as they are: win, retreat or
 * fall, he is back where he was walking.
 */
export const startEncounter = async (e: EncounterSpec): Promise<void> => {
  if (flow.loading || booting || e.kind === 'chest' || e.kind === 'merchant' || !e.packs.length) return
  flow.loading = true
  flow.loadProgress = 0
  flow.loadingNode = ''
  flow.encounter = e
  saveProfile()
  try {
    await veilSeen()
    app.setWanted(false)
    const mode = await buildNode(e.zone, (p) => { flow.loadProgress = p }, e)
    flow.node = e.zone
    flow.modal = ''
    flow.results = null
    flow.screen = 'zone'
    // The siege fights to the colosseum's track (its own is a later phase's).
    setMusicTrack(trackForTheme(e.siege ? 'arena' : mode.setup.theme))
    startGameMusic()
    app.setMode(mode)
    app.setWanted(true)
    startScene(e.zone, mode, e)
  } catch (err) {
    console.error('[flow] encounter failed', err)
    flow.encounter = null
    app.setWanted(true)
  } finally {
    flow.loading = false
  }
}

/** A chest found in the grass: opened on the spot, on the map. Returns what it held. */
export const openFoundChest = (e: EncounterSpec): { gold: number; xp: number } => {
  const r = chestReward(e.level)
  profile.gold += r.gold
  grantXp(r.xp)
  saveProfile()
  return r
}

/** A wandering merchant met on the road: his wares, over the map. */
export const meetMerchant = (e: EncounterSpec): void => {
  if (flow.modal || flow.talk || flow.loading) return
  flow.npc = { id: 'wanderer', role: 'shop', look: 'peddler', at: [0, 0], stock: { slots: ['main', 'off', 'body', 'trinket'], tiers: merchantTiers(e.level) } }
  flow.modal = 'shop'
}

/** The world map, over whatever scene is up. */
export const openMap = (): void => {
  if (flow.loading) return
  flow.modal = ''
  flow.screen = 'map'
  hud.phase = 'map'
  app.setWanted(false)
  playMapBeat()
}

/**
 * The afterplay's beats on the map (B0 the rift's scream, B1 Scout Wren): told
 * as a portrait conversation the first time the map is up for each, one after
 * the other. A save from before the afterplay whose hero beat the Void Lord
 * hears them on its next map.
 */
const playMapBeat = (): void => {
  const b = storyMapBeat()
  if (!b || flow.modal || flow.talk || flow.loading || flow.screen !== 'map') return
  if (!talkCodeReady()) { void loadTalk().then(playMapBeat, () => {}); return }
  // B10's decision: the storyteller puts it over the dead dragon.
  if (b === 'quest.seal') { startDecision('seal'); return }
  const conv = conversationOf(b)
  if (!conv) return
  beginMapBeat(b)
  // The rift screams: a red flash and a jolt (B0).
  if (b === 'story.rift') { pushHud({ t: 'flash', color: '#c0202a', strength: 0.8 }); pushHud({ t: 'hurt', strength: 1 }) }
  startTalk('map', conv, 'portrait', '', 'breaking.title')
}

/** Close the map without travelling (only back into a town). */
export const closeMap = (): void => {
  if (flow.screen !== 'map') return
  const def = flow.node ? NODE_BY_ID[flow.node] : undefined
  if (def?.kind !== 'town') return
  flow.screen = 'town'
  hud.phase = 'town'
  app.setWanted(true)
}

// ─── The end of a visit ──────────────────────────────────────────────────────

/** Longest we hold a screen for an ad that another placement left on screen:
 *  as long as an ad itself may run (`AD_MAX_MS` in `useAds.ts`), so a result
 *  screen never opens under a video that is still playing. */
const AD_GATE_WAIT_MS = 60_000

const waitForAdGate = async (): Promise<void> => {
  const t0 = Date.now()
  while (isAdShowing.value && Date.now() - t0 < AD_GATE_WAIT_MS) await new Promise((r) => setTimeout(r, 100))
}

/** Share of the purse dropped on a defeat. */
export const DEFEAT_GOLD_LOSS = 0.1

// ─── Triple the purse (roadmap #19) ──────────────────────────────────────────

/** Is "Triple the purse" on offer on this result? A won visit that earned
 *  gold, not the opening fight, once (D59). */
export const purseOffered = (r: ResultsData | null): boolean =>
  // Not a siege's: its purse is the afterplay's own sized reward (§11).
  !!r && r.outcome === 'victory' && r.gold > 0 && !r.opening && !r.tripled && !r.siege && canOfferReward.value

let purseBusy = false
/**
 * The video, then the purse ×3 in total: the gold the run earned is already
 * banked, twice that again goes in — granted and saved before the coins fly.
 */
export const triplePurse = async (): Promise<boolean> => {
  const r = flow.results
  if (purseBusy || !r || !purseOffered(r)) return false
  purseBusy = true
  try {
    return await claimReward(() => {
      profile.gold += r.gold * 2
      r.tripled = true
      saveProfile()
      void flushSaveNow()
    })
  } finally {
    purseBusy = false
    if (isRewardGated) resumeMusicAfterAd()
  }
}

// ─── Second wind (roadmap #18) ───────────────────────────────────────────────

/**
 * May the fallen hero be offered Second wind? A rewarded video must be ready
 * (or the build has no ads at all, and it is free); never after the opening
 * fight (the first visit ever), never in the colosseum (it would skew the
 * best-wave board), never in a recorded clip.
 */
export const secondWindAllowed = (mode: 'zone' | 'arena' | 'town', siege = false): boolean =>
  !PREVIEW_ON && (mode === 'zone' || siege) && profile.stats.runs > 0 && canOfferReward.value

/** The scene asks when the hero falls: true holds the defeat on the offer. */
const offerSecondWind = (): boolean => {
  const z = app.mode instanceof ZoneMode ? app.mode : null
  // In a siege only the hero's fall is undone, never the gate's (afterplay §8.1).
  if (!z || flow.modal || z.sim.siege?.phase === 'lost') return false
  // The tutorial level: a free revive every time, with no video and no ad gate.
  // The first revive of a first-time player is free as well, wherever it comes (the tip is set once it is taken).
  let free = (z.tutorialLevel || (!isVeteran() && !profile.tips[FIRST_WIND_TIP])) && !PREVIEW_ON
  // The Goblin Hollows (campaign): the first fall is got up from for free; the second by a video, which also brings flasks; no third.
  const hollows = z.hollowsRun
  const falls = z.sim.hero.falls ?? 0
  if (hollows && !PREVIEW_ON) {
    if (falls >= 2) return false
    free = falls === 0
  }
  if (!free && !secondWindAllowed(z.sim.mode, !!z.sim.siege)) return false
  flow.windFree = free
  flow.windBonus = hollows && !free
  flow.modal = 'secondWind'
  return true
}

/** Set once a first-time player has taken his free Second wind: later ones are the video's again. */
const FIRST_WIND_TIP = 'firstWindTaken'
let windBusy = false
/**
 * Take Second wind: the video, then up again. A video that did not finish
 * grants nothing and leaves the offer up (its button goes when no other video
 * is ready, leaving "No thanks"). The music the ad stopped comes back either way.
 */
export const takeSecondWind = async (): Promise<boolean> => {
  if (windBusy || flow.modal !== 'secondWind') return false
  windBusy = true
  let ok = false
  try {
    // Free (the tutorial level): nothing to watch.
    ok = flow.windFree ? true : await claimReward(() => {})
    if (ok && flow.windFree && !profile.tips[FIRST_WIND_TIP]) markTip(FIRST_WIND_TIP)
  } finally {
    windBusy = false
    if (!flow.windFree) resumeMusicAfterAd()
  }
  if (!ok) return false
  flow.modal = ''
  const z = app.mode instanceof ZoneMode ? app.mode : null
  z?.secondWind(true, flow.windBonus)
  return true
}

/** No thanks: the defeat goes on to its result screen. */
export const declineSecondWind = (): void => {
  if (windBusy || flow.modal !== 'secondWind') return
  flow.modal = ''
  const z = app.mode instanceof ZoneMode ? app.mode : null
  z?.secondWind(false)
}

/**
 * A visit is decided. Everything the run earned is banked (XP and loot are
 * kept on a defeat too; a tenth of the purse is not), the save is flushed, and
 * the result screen opens. The interstitial comes AFTER it, on Continue.
 */
export const finishVisit = async (outcome: 'victory' | 'defeat' | 'retreat'): Promise<void> => {
  // DEV: a clip being recorded runs on past the outcome (tools/preview-video).
  if (PREVIEW_ON) return
  const mode = app.mode instanceof ZoneMode ? app.mode : null
  const node = flow.node
  if (!mode || !node) return
  const h = mode.sim.hero
  mode.bankRunItems()
  mode.bankRunGold()
  mode.bankRunXp()
  hud.beltLast = mode.setup.kind === 'zone' && mode.setup.arenaMod !== 'nopotions' ? h.potions : -1
  await bankVisit(outcome, node, {
    xp: h.xp, xpBanked: h.xp, levelStart: mode.levelStart, gold: h.gold, goldBanked: mode.bankedGold, kills: h.kills, items: h.items, itemsBanked: mode.bankedItems, seconds: mode.sim.time, waves: mode.sim.wave.cleared,
    lost: h.lost, maxHp: h.unit.s.maxHp, invaded: !!mode.setup.invaded, falls: h.falls ?? 0,
    ...(outcome === 'defeat' && mode.bossRetry ? { bossRetry: mode.bossRetry } : {}),
    chests: mode.sim.chests.length ? { opened: h.chests, total: mode.sim.chests.length } : undefined,
    special: mode.sim.specialOpened, rested: h.rested, killKinds: h.killKinds, herbs: h.herbs, ores: h.ores, pieces: h.pieces,
    // The flasks went in only where they may be drunk (not in a "No potions"
    // week): elsewhere the stocks stay as they were.
    ...(mode.setup.arenaMod !== 'nopotions' ? { manaPotions: h.manaPotions, elixirs: h.elixirs, elixirPick: h.elixirPick } : {}),
    ...(mode.sim.mode === 'zone' && !flow.encounter ? { mastery: zoneMastery(mode.sim) } : {}),
    ...(mode.sim.siege ? { siege: { tier: mode.sim.siege.tier, story: mode.sim.siege.story, waves: mode.sim.siege.cleared, earned: mode.sim.siege.earned, flawless: mode.sim.siege.flawless, won: outcome === 'victory' } } : {})
  })
}

/** Bank a decided visit: rewards, unlocks, the save, the result screen. */
export const bankVisit = async (outcome: 'victory' | 'defeat' | 'retreat', node: NodeId, tally: VisitTally): Promise<void> => {
  const h = { ...tally }
  // Was the Wanderer at the fort before this visit (a trial it passes brings him)?
  const came = flagSet().has(WANDERER_FLAG)
  // An encounter is a fight on the road: it pays, it may cost, but it clears
  // no place and brings no decision.
  const encounter = !!flow.encounter
  // The live scene is the one decided (an encounter, the Undercroft, the colosseum … whatever stands in this node's name).
  endScene(currentScene(), outcome === 'victory' ? 'won' : outcome === 'defeat' ? 'lost' : 'left')
  // The level the visit began at (the profile has leveled on the way, XP being paid as it is earned).
  const levelBefore = h.levelStart ?? profile.level
  // Read before the run counter moves: the first visit ever is the opening fight.
  const opening = profile.stats.runs === 0
  const items: ResultItem[] = []
  // A careful clear (#113): a win with little health lost pays up to twice.
  const careful = outcome === 'victory' && node !== 'arena' && !h.siege && h.lost !== undefined && h.maxHp ? carefulMult(h.lost, h.maxHp) : 1
  const carefulXp = Math.round(h.xp * (careful - 1))
  const carefulGold = Math.round(h.gold * (careful - 1))
  // The siege (afterplay §8): its Marks, a win's purse, XP and piece, its milestones.
  const sieged = h.siege ? bankSiege(h.siege, h) : null
  grantXp(h.xp - (h.xpBanked ?? 0) + carefulXp)
  profile.gold += h.gold - (h.goldBanked ?? 0) + carefulGold
  // The visit is decided: its coins are in the purse for good, nothing is owed to a reload any more (#196).
  profile.meta.visitGold = null
  profile.meta.visitXp = null
  // Each find once: those already in the bag since the moment they were found (`ZoneMode.bankRunItems`) as they came.
  const banked = [...(h.itemsBanked ?? [])]
  for (const id of h.items) {
    const q = banked.findIndex(b => b.id === id)
    const r = q >= 0 ? banked.splice(q, 1)[0]! : gainItem(id)
    items.push({ id, added: r.added, gold: r.gold })
  }
  // Until the Woods, a strictly better find goes on by itself; the result screen marks it "Equipped" (#playtest-weakspots round 2 #9).
  autoEquipBetter()
  // What the chests held beside gold and gear: the stock of mana potions as
  // it stands, and the one-time chests that are now empty for good.
  if (h.manaPotions !== undefined) setManaPotions(h.manaPotions)
  if (h.elixirs) setElixirs(h.elixirs, h.elixirPick ?? '')
  if (h.rested !== undefined) profile.meta.rested = Math.max(0, Math.min(profile.meta.rested, h.rested))
  if (h.special?.length) markChestsOpened(h.special)
  // The herbs picked go into the pouch, whatever the visit's end.
  if (h.herbs) addHerbs(h.herbs)
  // So does the ore (#99).
  if (h.ores) addOres(h.ores)
  // So do the map's pieces (#89); the buried chest dug up ends the errand.
  if (h.pieces?.length) addPieces(h.pieces)
  if (h.special?.some(k => k.endsWith(':treasure'))) markTreasureDug()
  // A cage opened (#100): whoever was in it is free, and found again in town.
  if (h.special?.some(k => k.endsWith(':cage'))) freeCaptives(h.special.find(k => k.endsWith(':cage'))!.split(':')[0]!)
  // The caravan arrived (#85): the boards' escort tasks are done, to hand in.
  if (flow.encounter?.escort && outcome === 'victory') finishEscortTasks()
  const mastery = h.mastery && !encounter ? { ...h.mastery, ...recordMastery(node, h.mastery) } : undefined
  profile.stats.kills += h.kills
  // The boards' defeat tasks (#85) and the errands taken count what the visit did.
  countTasks({ zone: !encounter && node in ZONES ? node as ZoneId : '', kills: h.killKinds ?? {} })
  countErrands({ node: encounter ? '' : node, won: outcome === 'victory', kills: h.killKinds ?? {} })
  // The faction contracts count what the visit did (#15).
  countContracts({ zone: !encounter && node in ZONES ? node as ZoneId : '', won: outcome === 'victory', kills: h.killKinds ?? {}, chests: h.chests?.opened ?? 0 })
  profile.stats.runs++
  profile.stats.playSeconds += Math.round(h.seconds)
  let goldLost = 0
  let firstClear = false
  const unlocked: NodeId[] = []
  if (outcome === 'victory' && !encounter) {
    const before = fieldOpenBefore ?? new Set(Object.keys(NODE_BY_ID).filter(n => isNodeOpen(n as NodeId)))
    fieldOpenBefore = null
    firstClear = clearNode(node)
    // Chapter 1 opens as the first level is left, Chapter 3 as the Outskirts' warlord is beaten (their results closed).
    chapterAfter = firstClear && node === TUTORIAL_NODE ? 1 : firstClear && node === 'outskirts' ? 3 : 0
    // An invaded zone's first win (afterplay §4): the next one in the
    // invasion's order opens; on the result screen it is a first clear.
    // Every invaded clear brings the siege bell nearer (§8.4).
    if (h.invaded && node in ZONES) countSiegeClear()
    // Every zone won brings the fair games' full prizes nearer again (§9).
    if (node in ZONES) countFairClear()
    if (h.invaded && node in ZONES && !hasFlag(invadedFlag(node as ZoneId))) {
      profile.world.flags.push(invadedFlag(node as ZoneId))
      firstClear = true
    }
    profile.questsDone++
    // A finale that carries a quest brings its decision (once).
    const q = questOfNode(node)
    if (q && (!profile.quests.done[q.id] || fieldAnswered === q.id)) flow.quest = q.id
    fieldAnswered = ''
    // The afterplay (the Breaking): the zone is purged, whoever was held on
    // its road goes to the fort, and the story moves on.
    if (node in ZONES) {
      const story = storyZoneWon(node as ZoneId)
      // B8's Leviathan Scale and anything else the story now owes (afterplay phase 8).
      claimAfterplayDues()
      if (rescuesIn(story).length) pushHud({ t: 'toast', key: 'breaking.toast.rescued' })
      for (const b of ['brk3', 'brk4', 'brk5', 'brk6', 'brk7', 'brk8', 'brk9', 'brk10']) if (story.includes(b)) pushHud({ t: 'toast', key: `breaking.toast.${b}` })
    }
    for (const n of Object.keys(NODE_BY_ID)) if (!before.has(n) && isNodeOpen(n as NodeId)) unlocked.push(n as NodeId)
    // The prestige trials (afterplay §10): the Leviathan slain, the Elder Dragon slain without a fall.
    for (const f of visitTrialFlags(true, tally.killKinds ?? {}, tally.falls ?? 0)) if (!hasFlag(f)) profile.world.flags.push(f)
  } else if (outcome === 'defeat') {
    profile.stats.deaths++
    // The colosseum is a ladder: falling is how a climb ends, not a loss (#10);
    // a caravan lost on the road costs the task, not the purse (#85).
    if (node !== 'arena' && !flow.encounter?.escort && !h.siege) {
      goldLost = Math.floor(profile.gold * DEFEAT_GOLD_LOSS)
      profile.gold -= goldLost
    }
  }
  // A prestige trial passed (a siege, a boss): the Mysterious Wanderer is at the fort (afterplay §10).
  if (!came && flagSet().has(WANDERER_FLAG)) pushHud({ t: 'toast', key: 'prestige.toast.wanderer' })
  // The colosseum's best, however the climb ended (#10): all-time and this week.
  const arenaNew = node === 'arena' && !encounter ? recordArenaWaves(h.waves) : null
  saveProfile()
  void flushSaveNow()
  const results: ResultsData = {
    node, outcome, xp: h.xp, gold: h.gold, goldLost, kills: h.kills, items, levelBefore, levelAfter: profile.level,
    seconds: h.seconds, firstClear, unlocked, waves: h.waves, chests: h.chests, ...(mastery ? { mastery } : {}), ...(encounter ? { encounter: true } : {}), ...(opening ? { opening: true } : {}),
    ...(arenaNew ? { arenaBest: arenaNew.best, arenaNewBest: arenaNew.isNew, arenaWeek: arenaNew.week } : {}),
    ...(careful > 1 ? { careful: { mult: Math.round(careful * 10) / 10, xp: carefulXp, gold: carefulGold, lostPct: Math.round((h.lost! / h.maxHp!) * 100) } } : {}),
    ...(sieged ? { siege: sieged } : {}),
    ...(outcome === 'defeat' && h.bossRetry ? { bossRetry: h.bossRetry } : {})
  }
  // An ad another placement started may still be up: never open under it.
  await waitForAdGate()
  flow.results = results
  if (outcome === 'victory') triggerHappytime()
  if (outcome !== 'retreat') playJingle(outcome)
  flow.modal = 'results'
  // The leaderboard, AFTER the result screen is up and never awaited: it is a
  // decoration on a game that works without it.
  // (A save the training run has played posts nothing: the boards are for players, #320.)
  if (!wasTrained()) {
    void reportRun(lifetimeXp(), profile.level, { force: true })
    if (arenaNew?.isNewWeek) void reportLadder(arenaNew.weekBest, profile.level)
    void reportPortalBest(lifetimeXp())
  }
}

/** True from Continue until the next screen is up, so a double tap asks for one ad. */
let leaving = false

/**
 * Continue on the result screen: close it, play the interstitial if one is
 * due, and only then move on — to the quest's decision if the finale brought
 * one, else to the map.
 *
 * The screen closes FIRST, so the ad never opens on top of it (portal QA). The
 * zone stays frozen behind the ad: `showMidgameAd` flips `isAdShowing` before
 * its first await, which suspends the loop and the audio.
 */
export const leaveResults = async (): Promise<void> => {
  if (leaving) return
  const decisionNext = !!flow.quest && !profile.quests.done[flow.quest]
  // (Answered on the field: the film and the Colosseum follow, and no ad comes between them and the answer.)
  await adBreak(!!flow.quest)
  // The conversations' code is a lazy chunk (roadmap #142), long since loaded
  // on the idle queue as a rule.
  if (decisionNext) await loadTalk().catch(() => {})
  if (flow.quest && startDecision(flow.quest)) return
  afterVisit()
}

/**
 * The paced break behind a closed result screen, shared by Continue and
 * Retry. Never throws: whatever the ad does, the player moves on. The clock
 * says whether an ad may run; the content rules (`adPacing`, #20) say whether
 * this moment may take one.
 */
const adBreak = async (decisionNext = false): Promise<void> => {
  leaving = true
  const r = flow.results
  flow.modal = ''
  let adShown = false
  try {
    // The unlock offer may follow this screen: no ad in front of it (the Goblin King's own decision already holds the ad back).
    if (r && breakAllowed({ outcome: r.outcome, opening: r.opening, decisionNext }) && !unlockDue() && canShowInterstitial()) {
      markInterstitialShown()
      adShown = true
      await showMidgameAd()
    }
    await waitForAdGate()
  } catch (e) {
    console.warn('[flow] ad break failed', e)
  } finally {
    leaving = false
    // The ad hard-stopped the music and cleared its intent. The map restarts
    // it, but the decision and the ending are windows over a silent scene.
    if (adShown) resumeMusicAfterAd()
  }
}

// ─── The iOS demo's unlock ───────────────────────────────────────────────────

/** Tip (in `profile.tips`) that the unlock offer after the Goblin King has been shown. */
export const UNLOCK_OFFERED_TIP = 'iapOffered'

/**
 * Is the unlock offer due now? Only where the demo gate is on and the full
 * version is not bought, only once the Goblin King is answered (never before,
 * never during a fight: this is asked at the end of a visit), and only the
 * first time: later the locked places on the map open the same offer.
 */
export const unlockDue = (): boolean =>
  gateActive.value && hasFlag(DEMO_END_FLAG) && !profile.tips[UNLOCK_OFFERED_TIP]

/** Open the unlock offer over whatever is up (the map, or the frozen zone). */
export const openUnlock = (from: 'victory' | 'map'): void => {
  // A fight, a conversation or another window is up: not now.
  if (flow.loading || flow.talk || (flow.modal && flow.modal !== 'unlock')) return
  resetPurchaseStatus()
  flow.unlockFrom = from
  flow.modal = 'unlock'
  if (!profile.tips[UNLOCK_OFFERED_TIP]) {
    markTip(UNLOCK_OFFERED_TIP)
  }
}

/** "Not now": the offer is closed, the demo stays playable. After the Goblin
 *  King it leads to the town; from a locked place on the map it just closes. */
export const declineUnlock = async (): Promise<void> => {
  const from = flow.unlockFrom
  flow.modal = ''
  flow.unlockFrom = ''
  if (from === 'victory') await travel('sunford')
}

/** The full version is owned and the thanks was read: the road ahead opens. */
export const acceptUnlock = (): void => {
  const from = flow.unlockFrom
  flow.modal = ''
  flow.unlockFrom = ''
  if (from === 'victory') { afterVisit(); return }
}

/** The gnomes the hero freed in the visit that just ended, for the celebration's crowd (#206). */
const noteRebels = (): void => {
  const m = app.mode instanceof ZoneMode ? app.mode : null
  const n = m?.sim.rebels?.freed
  if (n !== undefined) rebelsFreed = n
}

/**
 * The celebration (roadmap #206): built behind the veil like any journey, played, and then the story goes on
 * exactly where it would have (`then`). A build that fails is no reason to keep the hero from his way.
 */
const startCelebration = async (then: () => void): Promise<void> => {
  if (flow.loading) { then(); return }
  flow.loading = true
  flow.loadProgress = 0
  flow.loadingNode = 'hollows'
  flow.loadingLabel = ''
  partyThen = then
  try {
    await veilSeen()
    app.setWanted(false)
    partyNext = true
    const mode = await buildNode('hollows', (p) => { flow.loadProgress = p })
    enter('hollows', mode)
  } catch (e) {
    console.error('[flow] celebration failed', e)
    app.setWanted(true)
    partyThen = null
    markTip(PARTY_TIP)
    then()
  } finally {
    partyNext = false
    flow.loading = false
  }
}

/** The film is over (watched or skipped): never again, and on with the story. */
export const finishCelebration = (): void => {
  const then = partyThen
  partyThen = null
  markTip(PARTY_TIP)
  endScene('party', 'won')
  if (then) then()
  else { flow.modal = ''; openMap(); startGameMusic() }
}

/** Past the results (and the decision): the celebration once, the ending once, else the map. */
/** A chapter that opens as this visit's results close (set by `finishVisit` on a first clear): 1 the first level, 3 the Outskirts. */
let chapterAfter = 0

/** Show chapter `n`'s card (once per save), then go on. */
const chapterThen = (n: number, then: () => void): void => {
  if (!chapterDue(n) || PREVIEW_ON) { then(); return }
  void playChapter(n).then(then)
}

export const afterVisit = (): void => {
  // The Goblin King's answer opens the colosseum (#201): said once, right here.
  const kingAnswered = flow.quest === 'goblinKing'
  flow.quest = ''
  // Back from an encounter: on the map, where he was walking.
  flow.encounter = null
  // The Hollows celebrate (#206), once, before anything else follows.
  // …and Chapter 2 opens as it ends.
  if (partyDue(kingAnswered, !!profile.tips[PARTY_TIP]) && !PREVIEW_ON) { void startCelebration(() => chapterThen(2, () => afterKing(kingAnswered))); return }
  // The first level left, or the Outskirts' warlord beaten: their chapter opens first.
  const ch = chapterAfter
  chapterAfter = 0
  if (ch) { chapterThen(ch, () => afterKing(kingAnswered)); return }
  afterKing(kingAnswered)
}

const afterKing = (kingAnswered: boolean): void => {
  // The iOS demo's end: the Goblin King is answered, the unlock is offered once.
  if (unlockDue()) { openUnlock('victory'); return }
  // (Picked in the hall already: on he goes.)
  if (kingAnswered && kingWay) { const to = kingWay; kingWay = ''; closeArenaUnlock(to); return }
  if (kingAnswered && hasFlag(DEMO_END_FLAG) && !isNodeLockedByDemo('arena')) { flow.modal = 'arenaUnlock'; return }
  if (hasFlag('throneDone') && !flow.endingShown && !profile.tips.endingSeen) {
    flow.endingShown = true
    flow.modal = 'ending'
    return
  }
  // The first level's exit: the cage's floor gives way (#EXT-1), and the tunnel comes out in Sunford (#EXT-9): no map.
  if (underOnExit()) { flow.modal = ''; void startDescent(() => { void startUndercroft() }); return }
  flow.modal = ''
  openMap()
  startGameMusic()
}

// ─── The Goblin King's hoard ─────────────────────────────────────────────────

/** The one-time flag (in `profile.tips`) that the hoard has been taken. */
export const KING_HOARD_TIP = 'kingHoard'

/** The three cards on offer (set while the window is up). */
export const hoard = reactive({ picks: [] as HoardPick[], under: false })

/** Is the first-clear hoard due? The Goblin King's own finale, the first time, in the old world. */
const hoardDue = (mode: ZoneMode): boolean =>
  flow.node === 'hollows' && !flow.encounter && !mode.setup.invaded && !profile.tips[KING_HOARD_TIP] && !profile.world.cleared.includes('hollows')

/** The finale is won (two seconds ago): lay the hoard out, if it is due and nothing else is up. */
export const offerKingHoard = (): boolean => {
  const mode = app.mode instanceof ZoneMode ? app.mode : null
  if (!mode || !hoardDue(mode)) return true
  if (flow.modal || flow.talk || flow.loading) return false
  const h = mode.sim.hero
  const picks = kingHoardPicks({
    level: profile.level, attrs: totalAttrs(), equipped: profile.inv.equipped,
    owned: [...profile.inv.items, ...h.items], ups: profile.inv.upgrades
  })
  // Nothing left to offer (a hero who owns the whole early game): the chest pays as it always did.
  if (!picks.length) return true
  hoard.picks = picks
  hoard.under = false
  flow.modal = 'kingHoard'
  return true
}

/** The hero keeps one of the three. */
export const claimKingHoard = (id: string): void => {
  // The Undercroft's own pick of three (#EXT-1): the hero keeps it on the spot.
  if (hoardOnClaim && hoard.picks.some(p => p.id === id)) {
    const f = hoardOnClaim
    hoardOnClaim = null
    hoard.picks = []
    flow.modal = ''
    f(id)
    return
  }
  const mode = app.mode instanceof ZoneMode ? app.mode : null
  if (!hoard.picks.some(p => p.id === id)) return
  mode?.claimHoard(id)
  markTip(KING_HOARD_TIP)
  hoard.picks = []
  flow.modal = ''
  offerFieldDecision()
}

// ─── A finale's decision on the field (#playtest-weakspots #11) ─────────────

/** The quests whose decision is made where the finale fell, with the foe still in the picture, before the Victory panel. */
const FIELD_DECISIONS: ReadonlySet<string> = new Set(Object.keys(SPARE).filter(q => q !== CHIEF_QUEST))

/** The quest answered on the field in this visit (its result screen and its Continue know it was answered here). */
let fieldAnswered = ''
/** The places that were open before that answer (an answer can open one: the result screen still lists it as new). */
let fieldOpenBefore: Set<string> | null = null
/** A field decision's talk is open (its end leaves the hero on the field, not on the map). */
let fieldTalk = false

/** Is a field decision due now? The visit's own finale, won, in the old world, its quest not yet answered. */
const fieldDecisionDue = (mode: ZoneMode): string => {
  const q = questOfNode(flow.node)
  if (!q || !FIELD_DECISIONS.has(q.id) || profile.quests.done[q.id]) return ''
  if (flow.encounter || mode.setup.invaded || mode.sim.ended !== 'victory' || !mode.sim.hero.unit.alive) return ''
  return q.id
}

/** The chief's offer talk is open (its end gives the scene the answer, `answerChief`). */
let chiefTalk = false

/**
 * The Bandit Chief's offer (#286, `sim/chiefDeal.ts`): put as the Goblin King's decision is, on the field, the moment the scene asks
 * for the finale's beat. '' when there is no offer in this visit; 'later' while something else is up (the scene asks again).
 */
const offerChiefDeal = (): '' | 'asked' | 'later' => {
  const mode = liveZone()
  if (!mode?.chiefAsking) return ''
  if (flow.modal || flow.talk || flow.loading) return 'later'
  if (!talkCodeReady()) { void loadTalk().catch(() => {}); return 'later' }
  fieldTalk = true
  chiefTalk = true
  // (Selling the teachers ends on a painted card: ready before the answer, #325.)
  void holdPainting(UI_ART.get(SCENE_ART['level.dealCard'] ?? ''))
  if (startDecision(CHIEF_QUEST)) return 'asked'
  fieldTalk = false
  chiefTalk = false
  // No talk to be had: the teachers go free, as before the offer existed.
  mode.answerChief('free')
  return ''
}

/** The offer's talk is over: free, the key falls; sold, the cage's people go under a black card, and the deal pays the Undercroft's
 *  experience the hero will not earn down there (the gold and the Syndicate's favour came with the choice). */
const afterChiefTalk = (): void => {
  chiefTalk = false
  const mode = liveZone()
  if (!mode?.chiefAsking) return
  const choice = profile.quests.done[CHIEF_QUEST]
  if (choice !== 'deal') { mode.answerChief('free'); noteStep(FIRST_LEVEL_BEATS['chief-free']!); return }
  noteStep(FIRST_LEVEL_BEATS['chief-deal']!)
  grantXp(Math.round(xpToNext(profile.level) * UNDER_XP))
  saveProfile()
  void playSceneCard('level.dealCard')
  // The card is black by now: the cage's people are gone when it lifts.
  setTimeout(() => { if (liveZone() === mode) mode.answerChief('deal') }, 900)
}

/** The blood doctor has come up to the hero (#286): his class is found, and his first lesson is one card and a gift (Nettle's,
 *  `MentorCard.vue`). False while a window or a talk is up. */
const offerBloodGift = (): boolean => {
  if (flow.modal || flow.talk || flow.loading) return false
  const found = foundFlag(BLOOD_TEACHER_CLS)
  if (!hasFlag(found)) profile.world.flags.push(found)
  // The camp's words are over: the objective goes on (Mara, or the Goblin King).
  markTip(CAMP_NEXT_TIP)
  saveProfile()
  if (profile.hero.learned.includes(BLOOD_GIFT)) return true
  Object.assign(giftCard, { npc: 'trainerBlood', skill: BLOOD_GIFT, bark: BLOOD_GIFT_BARK, row: BLOOD_GIFT_ROW, whatever: true, book: false })
  flow.npc = null
  flow.modal = 'mentorCard'
  return true
}

/** A skill book picked up on the first level (owner, 2026-12-15): its skill on Nettle's kind of card, with a way to leave it. False
 *  while a window or a talk is up. */
const offerSkillBook = (skill: string): boolean => {
  if (flow.modal || flow.talk || flow.loading) return false
  if (profile.hero.learned.includes(skill)) return true
  Object.assign(giftCard, { npc: '', skill, bark: '', row: '', whatever: true, book: true })
  flow.npc = null
  flow.modal = 'mentorCard'
  return true
}

/** The talk's code would not load: the decision waits behind the result screen, as it always could. */
let noFieldTalk = false

/** The finale's decision, asked where the boss knelt down: 'asked', 'later' (something else is up, the scene asks again), '' none due. */
const askFieldDecision = (): '' | 'asked' | 'later' => {
  const mode = liveZone()
  if (!mode || noFieldTalk || !fieldDecisionDue(mode)) return ''
  if (flow.modal || flow.talk || flow.loading) return 'later'
  if (!talkCodeReady()) { void loadTalk().catch(() => { noFieldTalk = true }); return 'later' }
  offerFieldDecision()
  return flow.talk ? 'asked' : ''
}

/** The answer is given: the boss leaves (or falls), and what else the finale owes comes after it. */
const afterFieldTalk = (): void => {
  const mode = liveZone()
  if (!mode) return
  const choice = profile.quests.done[fieldAnswered]
  if (choice) mode.releaseSpared(choice)
  mode.askFinaleAgain()
}

// The boss acts on the answer as the story tells it: when he has said his last word and the storyteller goes on.
watch(() => talk.beat, () => {
  const l = talk.line
  if (!fieldTalk || !talk.outcome || !l || l.by !== 'narrator') return
  const said = Object.values(talk.conv?.nodes ?? {}).flatMap(n => n.choices).find(c => c.id === talk.outcome!.id)?.replies.flatMap(r => r.lines) ?? []
  const at = said.findIndex(x => x.id === l.id)
  if (at >= 0 && said.slice(at).some(x => x.by === 'npc')) return
  liveZone()?.releaseSpared(talk.outcome.id)
})

// ─── What comes after the Goblin King (`coach/kingAfter.ts`) ────────────────

let kingAfter = newKingAfter()
/** The way the hero picked in the hall: it is taken once the visit is closed. */
let kingWay: '' | 'woods' | 'mara' = ''
const kingCardDue = (): boolean =>
  fieldAnswered === 'goblinKing' && !!profile.quests.done.goblinKing && !kingAfter.shown && !!liveZone()?.finaleSettled &&
  hasFlag(DEMO_END_FLAG) && !unlockDue() && !isNodeLockedByDemo('arena')
const showKingCard = (): void => {
  kingAfter.shown = true
  flow.wayInHall = true
  flow.modal = 'arenaUnlock'
}

/** The King's answer, right here (the talk's code may still be on its way). */
export const offerFieldDecision = (): void => {
  const mode = app.mode instanceof ZoneMode ? app.mode : null
  if (!mode) return
  const id = fieldDecisionDue(mode)
  if (!id) return
  const go = (): void => {
    if (app.mode !== mode || flow.loading || flow.modal || flow.talk || !fieldDecisionDue(mode)) return
    fieldOpenBefore = new Set(Object.keys(NODE_BY_ID).filter(n => isNodeOpen(n as NodeId)))
    fieldAnswered = id
    fieldTalk = true
    if (!startDecision(id)) { fieldAnswered = ''; fieldOpenBefore = null; fieldTalk = false }
  }
  if (talkCodeReady()) go()
  else void loadTalk().then(go, () => {})
}

/**
 * The window after the Goblin King (#201): back to Mara in Sunford (its first way since 2026-12-15, `data/kingCall.ts`), into the
 * Woods, or (not offered) the colosseum or the map.
 */
export const closeArenaUnlock = (to: 'arena' | 'woods' | 'map' | 'mara'): void => {
  flow.modal = ''
  if (flow.wayInHall) {
    // Asked in the King's hall: a way picked closes the visit first; anything else leaves him to look round.
    flow.wayInHall = false
    if ((to === 'woods' || to === 'mara') && leaveByLight()) kingWay = to
    return
  }
  if (to === 'mara') {
    maraReturnNext = true
    void travel('sunford').finally(() => { maraReturnNext = false })
    return
  }
  if (to === 'arena' && hasFlag(DEMO_END_FLAG)) { void travel('arena'); return }
  if (to === 'woods') {
    // Straight on: the road is known without asking Mara.
    if (!hasFlag('maraWoods')) { profile.world.flags.push('maraWoods'); saveProfile() }
    void travel('woods')
    return
  }
  openMap()
  startGameMusic()
}

/** The town's "Leave for …" goal was tapped: the map opens and the hero walks to that place, stopping at its door (not entering). */
export const askLeave = (node: NodeId): void => {
  if (flow.loading || flow.talk || flow.modal || !NODE_BY_ID[node]) return
  flow.mapWalkTo = node
  openMap()
}

/** Leave a zone through the pause menu: what the run earned is kept, the
 *  clear is given up. */
export const retreatVisit = async (): Promise<void> => {
  if (flow.screen !== 'zone' || flow.results) return
  flow.modal = ''
  // The besieged gate is no visit to bank: back to the map, and the next entry plays it again (#204).
  if (liveZone()?.sim.assault) { endScene('assault', 'left'); openMap(); return }
  // The wagon chase likewise (#260); it is not offered again.
  if (liveZone()?.sim.chase) { endScene('chase', 'left'); openMap(); return }
  // The celebration is a film, not a visit: leaving it is skipping it.
  if (liveZone()?.sim.celebrate) { finishCelebration(); return }
  // The descent is a film too: leaving it is skipping it, and the Undercroft follows.
  if (liveZone()?.sim.descent) { finishDescent(); return }
  await finishVisit('retreat')
}

/**
 * Retry the zone the hero just fell in. The same paced break as Continue runs
 * first (owner's decision): a die-and-retry session is still a session, and
 * the pacing gate (ad-free start, two-minute gap) keeps it from stacking.
 */
export const retryVisit = async (): Promise<void> => {
  const node = flow.node
  if (!node || leaving) return
  const encounter = flow.encounter
  await adBreak()
  flow.results = null
  // An encounter is met again as it was; a level is built again as it was (the same layout: what was learned of it still holds).
  if (encounter) await startEncounter(encounter)
  else {
    const z = liveZone()
    retrySeed = z && z.setup.kind === 'zone' && !z.setup.tutorial ? { node, seed: z.setup.seed } : null
    await travel(node)
    retrySeed = null
  }
}

/**
 * "Try Boss again" (#playtest-weakspots #2): a hero who fell at the zone's final boss starts over at its door, not at the zone's
 * start. The same layout, every other camp beaten, the cart ridden, the potion belt full (`sim/bossCheckpoint.ts`). The same
 * paced break as Try again runs first.
 */
export const retryBoss = async (): Promise<void> => {
  const node = flow.node
  const z = liveZone()
  if (!node || leaving || !flow.results?.bossRetry || !z || z.setup.kind !== 'zone') return
  await adBreak()
  flow.results = null
  retrySeed = { node, seed: z.setup.seed, boss: true }
  await travel(node)
  retrySeed = null
}

/** After a fall: from the result window straight to Sunford's trainers (the way to come back stronger). */
export const visitTrainer = async (): Promise<void> => {
  if (leaving || flow.loading) return
  await adBreak()
  flow.results = null
  flow.encounter = null
  await travel('sunford')
}

/** Is there a trainer worth the walk: Sunford is open and the hero is not already in it. */
export const trainerWorthVisit = (): boolean => isNodeOpen('sunford') && flow.node !== 'sunford'

// ─── Towns ───────────────────────────────────────────────────────────────────

export const npcById = (id: string): NpcDef | null => {
  // The town the hero stands in first: a person who moved (a teacher or a
  // trader rescued to the fort) keeps their id, and stocks what they stock HERE.
  const here = flow.node && flow.node in TOWNS ? TOWNS[flow.node as TownId].npcs.find(x => x.id === id) : undefined
  if (here) return here
  for (const t of Object.values(TOWNS)) {
    const n = t.npcs.find(x => x.id === id)
    if (n) return n
  }
  return ROAD_NPCS.find(x => x.id === id) ?? null
}

// ─── Conversations ───────────────────────────────────────────────────────────

/** The live scene, when it is one the hero stands in. */
const liveZone = (): ZoneMode | null => (app.mode instanceof ZoneMode ? app.mode : null)

/** The goal chip in a level, tapped: the hero walks to the objective (the next pack, the boss, the silver key) by the path a click would take. */
export const walkToObjective = (goalId: string): boolean => {
  const z = liveZone()
  if (!z || flow.modal || flow.talk) return false
  const o = objectiveOf(z.sim, goalId)
  // Into the way out's light (#268), not just up to it.
  return !!o && startWalk(z.sim, o.x, o.z, o.kind === 'exit' ? 0.35 : undefined)
}

/**
 * The way out's light said yes to (#268): the hero leaves now, as by the Leave button. Straight on the live zone, not through
 * the input's one-shot presses: the window holding the pause drops those before the zone has read them.
 */
export const leaveByLight = (): boolean => {
  const z = liveZone()
  if (!z || !leaveVisit(z.sim)) return false
  if (z.tutorialLevel) noteStep(FIRST_LEVEL_BEATS.out!)
  sfx('uiOpen')
  return true
}

/** "Walk me there" on the town map (#244): the hero walks to this townsperson, by the path a click would take, and stops within talking distance. False when they are not here, or the hero is already near. */
/** Where he stops before the one he walks up to: a step and a half away. */
const TALK_STAND_M = 1.5
export const walkToNpc = (npcId: string): boolean => {
  const z = liveZone()
  if (!z || flow.modal || flow.talk) return false
  const u = z.sim.units.find(x => x.npc === npcId && x.alive)
  return !!u && startWalk(z.sim, u.x, u.z, TALK_STAND_M, true)
}

/** The goal "Free the caged teachers", tapped: the hero walks to the gold key, then to the cage and opens it. */
export const rescueTeachers = (): boolean => {
  const z = liveZone()
  return !!z && !flow.modal && !flow.talk && (startRescue(z.sim) || startKingRescue(z.sim))
}

/**
 * Start a conversation. The world keeps running (no window, no pause): the
 * scene locks the hero's input, turns the speakers to each other and frames
 * them. A topic may hand over to a window (`flow.modal`); the conversation
 * waits behind it and goes on when it closes (`closeModal`).
 */
const startTalk = (kind: Exclude<Talk, ''>, conv: ConversationDef, stage: TalkStage, npcId = '', title = ''): boolean => {
  if (flow.talk) return false
  const begun = beginTalk(conv, {
    stage,
    title,
    onOpen: (w) => { flow.modal = w },
    onEnd: () => {
      lesson.free = ''
      flow.talk = ''
      liveZone()?.setTalk(false)
      if (kind === 'decision') { if (fieldTalk) { fieldTalk = false; if (chiefTalk) afterChiefTalk(); else afterFieldTalk() } else afterVisit() }
      else flow.npc = null
      // The next beat of the story, if one is waiting on the map.
      if (kind === 'map') playMapBeat()
    }
  })
  if (!begun) return false
  flow.talk = kind
  liveZone()?.setTalk(true, npcId)
  return true
}

/**
 * Mara's call on the first day in Sunford (owner's batch of 2026-12-05, `data/kingCall.ts`): she has walked up to the hero; her
 * Goblin King lines play (her conversation's `quest` topic, nothing else), and the window with the two ways follows them.
 */
export const maraCall = async (): Promise<boolean> => {
  if (flow.modal || flow.talk || flow.loading) return false
  if (!talkCodeReady()) await loadTalk().catch(() => {})
  const npc = npcById(MARA_NPC)
  const conv = conversationOf(MARA_NPC)
  if (!npc || flow.modal || flow.talk || flow.loading) return false
  markTip(KING_CALL_TIP)
  if (!conv) { flow.modal = 'kingCall'; return true }
  flow.npc = npc
  const begun = beginTalk(conv, {
    stage: 'world',
    only: KING_CALL_TOPIC,
    onOpen: (w) => { flow.modal = w },
    onEnd: () => {
      flow.talk = ''
      liveZone()?.setTalk(false)
      flow.npc = null
      if (!flow.modal && !flow.loading) flow.modal = 'kingCall'
    }
  })
  if (!begun) { flow.npc = null; flow.modal = 'kingCall'; return true }
  flow.talk = 'npc'
  const her = liveZone()?.sim.units.find(u => u.npc === MARA_NPC && u.alive)
  liveZone()?.setTalk(true, her ? MARA_NPC : '')
  return true
}

/**
 * Mara's thanks after the Goblin King (`data/kingCall.ts`): she has walked up to the hero; her greeting says what she thinks of
 * his answer to the King, her `next` topic names the Whispering Woods (which also marks her word on the road as given), and the
 * window with the two ways follows.
 */
export const maraThanks = async (): Promise<boolean> => {
  if (flow.modal || flow.talk || flow.loading) return false
  if (!talkCodeReady()) await loadTalk().catch(() => {})
  const npc = npcById(MARA_NPC)
  const conv = conversationOf(MARA_NPC)
  if (!npc || flow.modal || flow.talk || flow.loading) return false
  const ask = (): void => { if (!flow.modal && !flow.loading && !profile.world.cleared.includes('woods')) flow.modal = 'woodsCall' }
  if (!conv) { ask(); return true }
  flow.npc = npc
  const begun = beginTalk(conv, {
    stage: 'world',
    then: MARA_THANKS_TOPIC,
    onOpen: (w) => { flow.modal = w },
    onEnd: () => {
      flow.talk = ''
      liveZone()?.setTalk(false)
      flow.npc = null
      ask()
    }
  })
  if (!begun) { flow.npc = null; ask(); return true }
  flow.talk = 'npc'
  const her = liveZone()?.sim.units.find(u => u.npc === MARA_NPC && u.alive)
  liveZone()?.setTalk(true, her ? MARA_NPC : '')
  return true
}

/** The window after Mara's thanks: into the Whispering Woods at once, or a stay in town (the goal chip keeps the road). */
export const answerWoodsCall = (go: boolean): void => {
  if (flow.modal === 'woodsCall') flow.modal = ''
  if (!go) return
  if (!hasFlag('maraWoods')) { profile.world.flags.push('maraWoods'); saveProfile() }
  void travel('woods')
}

/** The window after Mara's call: on to the Goblin King (the Hollows, their siege first) with her gifts on, or a stay in town. */
export const answerKingCall = (go: boolean): void => {
  if (flow.modal === 'kingCall') flow.modal = ''
  if (!go) return
  // Mara's gifts go with him (`data/kingCall.ts`): on before the road, so the siege already sees them.
  giveKingGift()
  void travel('hollows')
}

/** The camp teacher the hero was sent to from the three cards (#186): that talk opens their lesson window, not the cards. Not saved. */
export const campWalk = { npc: '' }

/** The window a townsperson's role opens (reached through their conversation). */
const roleWindow = (npc: NpcDef): Modal =>
  (npc.role === 'shop' ? 'shop' : npc.role === 'trainer' ? 'trainer' : npc.role === 'healer' ? 'healer' : npc.role === 'alchemist' ? 'alchemy'
    : npc.role === 'gambler' ? (npc.game === 'memory' ? 'memory' : npc.game === 'cups' ? 'cups' : npc.game === 'whack' ? 'whack' : npc.game === 'ring' ? 'ring' : npc.game === 'arm' ? 'arm' : 'itemBattle') : '')

/** The hero walked up to a townsperson (the scene calls this; so may a test). */
/**
 * The hero has met a teacher of this class. For a hidden class that is news
 * in Silverbridge: its master teaches there from now on (roadmap #86).
 */
const metTeacher = (cls: ClassId | undefined): void => {
  if (!cls) return
  markMet(cls)
  const f = foundFlag(cls)
  if (hasFlag(f) || !Object.values(TOWNS).some(t => t.npcs.some(n => n.needs?.includes(f)))) return
  profile.world.flags.push(f)
  saveProfile()
}

export const talkTo = (npcId: string): void => {
  if (flow.modal || flow.talk || flow.loading) return
  // The town square's notice board (#85): its tasks and the factions' contracts.
  if (npcId === BOARD) { flow.modal = 'contracts'; return }
  const npc = npcById(npcId)
  if (!npc) return
  // Bram met: Sunford's "visit the smith" step is done.
  if (npcId === SMITH_NPC && profile.tips[SMITH_MET_TIP] !== true) { profile.tips[SMITH_MET_TIP] = true; saveProfile() }
  // The conversations' code is a lazy chunk (roadmap #142): a town is never
  // entered without it, so only a road NPC met in its first seconds waits.
  if (!talkCodeReady()) { void loadTalk().then(() => talkTo(npcId), () => {}); return }
  // A rebuilt town's shops stock a tier higher (the afterplay).
  flow.npc = npc.stock && flow.node && flagSet().has(rebuiltFlag(flow.node)) ? { ...npc, stock: { ...npc.stock, tiers: rebuiltTiers(npc.stock.tiers) } } : npc
  if (npc.role === 'trainer') metTeacher(npc.cls)
  // The Wanderer teaches every prestige class whose trial is passed: the first of them to begin with.
  flow.trainerCls = npc.classes?.find(c => flagSet().has(trialFlag(c))) ?? npc.cls ?? ''
  // The road teacher (#136) teaches her one skill for nothing, once, as a gift. A lighter Nettle (#277): on the road that is a
  // single card, "Nettle teaches you Shadowstep: Take it", not the trainer's window; once learned she only has a parting word.
  lesson.free = ''
  if (npc.id === MENTOR_NPC) {
    markTip(MENTOR_MET_TIP)
    flow.npc = null
    if (!profile.hero.learned.includes(MENTOR_SKILL)) {
      Object.assign(giftCard, { npc: MENTOR_NPC, skill: MENTOR_SKILL, bark: 'dlg.sfShadowRoad.trainBack.1', row: FIRST_LEVEL_BEATS.nettle ?? '', whatever: false, book: false })
      flow.modal = 'mentorCard'
      return
    }
    const zone = liveZone()
    const her = zone?.sim.units.find(u => u.npc === MENTOR_NPC && u.alive)
    if (zone && her) zone.sim.emit({ t: 'bark', unit: her.id, key: 'dlg.sfShadowRoad.bye.1' })
    return
  }
  // A rescued teacher in the first visit's camp (#156): their lessons and
  // nothing else (no small talk out here), the first one on them.
  const zone = liveZone()
  lesson.camp = !!zone && inCamp(zone.sim, npc.id)
  // The camp (#181, #186): the knight only says his thanks again (his skill is the hero's already). Until the free lesson is taken, the
  // first teacher talked to opens the three cards, unless the hero walked over to one from them: then it is that teacher's lesson window.
  if (lesson.camp) {
    if (CAMP_TEACHERS.some(t => t.npc === npc.id && !t.teaches)) {
      const k = zone?.sim.units.find(u => u.npc === npc.id)
      if (zone && k) zone.sim.emit({ t: 'bark', unit: k.id, key: CAMP_THANKS })
      // He opens no lesson window: no lesson is being given (the knight's nudge, #257, waits for a real one).
      lesson.camp = false
      return
    }
    const chosen = campWalk.npc === npc.id
    campWalk.npc = ''
    flow.modal = !chosen && zone && campLessonPending(zone.sim) ? 'campPick' : roleWindow(npc)
    return
  }
  // The Goblin King's freed masters in his hall (#269): their lessons and nothing else (their Silverbridge talk would not fit here).
  if (zone && isKingMaster(zone.sim, npc.id)) { kingAfter.talked.add(npc.id); flow.modal = roleWindow(npc); return }
  // The blood doctor at the first level's camp, on the deal's path (#286): his gift card until it is taken, then his lesson window.
  // At the plains' way in on a later visit (#313) the same.
  if (zone && (isCampBloodTeacher(zone.sim, npc.id) || isPlainsBloodTeacher(zone.sim, npc.id))) {
    if (!profile.hero.learned.includes(BLOOD_GIFT)) { flow.npc = null; offerBloodGift(); return }
    flow.modal = roleWindow(npc)
    return
  }
  // The Windrunner's master at the Hollows' way in (`coach/hollowsTeacher.ts`): her class is found, her first lesson is one card
  // and a gift; after it, her lesson window and nothing else.
  if (zone && isHollowsTeacher(zone.sim, npc.id)) {
    const found = foundFlag(HOLLOWS_TEACHER_CLS)
    if (!hasFlag(found)) { profile.world.flags.push(found); saveProfile() }
    if (!profile.hero.learned.includes(HOLLOWS_GIFT)) {
      Object.assign(giftCard, { npc: npc.id, skill: HOLLOWS_GIFT, bark: HOLLOWS_GIFT_BARK, row: HOLLOWS_GIFT_ROW, whatever: true, book: false })
      flow.npc = null
      flow.modal = 'mentorCard'
      return
    }
    flow.modal = roleWindow(npc)
    return
  }
  // At home, to a hero she met in the Hollows without teaching him (he closed her card, or lost it): the gift still stands (owner,
  // 2026-12-29). Never met there, he takes her test first.
  if (flow.screen === 'town' && npc.id === HOLLOWS_TEACHER && hasFlag(foundFlag(HOLLOWS_TEACHER_CLS)) && errandStateOf('windrunnerTest') !== 'done' && !profile.hero.learned.includes(HOLLOWS_GIFT)) {
    Object.assign(giftCard, { npc: npc.id, skill: HOLLOWS_GIFT, bark: HOLLOWS_GIFT_BARK, row: HOLLOWS_GIFT_ROW, whatever: true, book: false })
    flow.npc = null
    flow.modal = 'mentorCard'
    return
  }
  const conv = conversationOf(npc.id)
  // Everyone has a conversation (a test holds the data to it); without one
  // the trade itself is still reachable.
  if (conv) startTalk('npc', conv, 'world', npc.id)
  else flow.modal = roleWindow(npc)
}

/**
 * A quest's decision (GDD §3.2), after the result screen: the same bubbles and
 * list, with the speaker as a portrait. It cannot be left without choosing;
 * the choice is applied by `decideQuest` and saved at once, and `afterVisit`
 * follows what is told afterwards. False when there is nothing to decide.
 */
const startDecision = (questId: string): boolean => {
  const conv = decisionOf(questId)
  if (!conv || profile.quests.done[questId]) return false
  flow.modal = ''
  return startTalk('decision', conv, 'portrait', fieldTalk ? SPARED : '', `quest.${questId}.title`)
}

/** The hidden trainer a cleared zone holds, if it has one for this save. */
export const hiddenTrainer = (node: NodeId): { cls: ClassId; npc: string } | null =>
  hiddenTrainerOf(node, new Set(profile.world.cleared), flagSet())

/** Open a hidden trainer from the map. */
export const visitHiddenTrainer = (node: NodeId): void => {
  const t = hiddenTrainer(node)
  if (!t) return
  if (flow.modal || flow.talk || flow.loading) return
  if (!talkCodeReady()) { void loadTalk().then(() => visitHiddenTrainer(node), () => {}); return }
  flow.npc = { id: t.npc, role: 'trainer', look: t.npc, at: [0, 0], cls: t.cls }
  flow.trainerCls = t.cls
  metTeacher(t.cls)
  // Nobody to stand in front of on the map: the trainer speaks as a portrait.
  const conv = conversationOf(t.npc)
  if (conv) startTalk('map', conv, 'portrait')
  else flow.modal = 'trainer'
}

/** The windows a townsperson's topics open: closing one leaves the conversation too (talking again is one tap). */
const NPC_WINDOWS: ReadonlySet<string> = new Set(['shop', 'trainer', 'healer', 'alchemy', 'smithing', 'sellOre', 'memory', 'itemBattle', 'cups', 'whack', 'ring', 'arm'])

export const closeModal = (): void => {
  const was = flow.modal
  const back = flow.bookBack
  flow.bookBack = ''
  // Points spent, gear put on and skills set in a level count at once (#221).
  if ((flow.modal === 'character' || flow.modal === 'skills' || flow.modal === 'inventory' || flow.modal === 'journal') && flow.screen === 'zone') {
    const z = liveZone()
    // (The Goblin King's fight keeps unspent points as Dexterity until one is spent, #277: `heroBuildNow`.)
    // (The look too: a blade put on in the bag is the blade in his hand.)
    if (z) { refreshHeroStats(z.sim, z.heroBuildNow()); setHeroLoadout(z.sim, loadoutActive()); z.restyleHero() }
  }
  flow.modal = back
  if (back) return
  // A window a conversation opened: the talk goes on (a parting word, then
  // the topics again), and the townsperson stays the one in front of the hero.
  // A trade, a lesson or a game is the end of it: no second Esc or X to leave the dialog's topics (they can talk again at any time).
  if (flow.talk && talkWaiting()) { if (NPC_WINDOWS.has(was)) endTalk(); else talkResume(); return }
  flow.npc = null
  lesson.camp = false
}

// A conversation never outlives the place it is held in.
watch(() => flow.loading, (on) => {
  if (on) { kingAfter = newKingAfter(); flow.wayInHall = false; noFieldTalk = false }
  if (!on || !flow.talk) return
  abortTalk()
  fieldTalk = false
  lesson.free = ''
  lesson.camp = false
  flow.talk = ''
  flow.npc = null
  liveZone()?.setTalk(false)
}, { flush: 'sync' })
