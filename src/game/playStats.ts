import { pokiMeasure } from '@/utils/pokiPlugin'
import { track } from '@/use/useAnalytics'
import { onPageLeave } from '@/use/pageLeave'

/**
 * ─── Play stats: where a session goes, for the Poki playtests (#Analytics-1) ──
 *
 * Poki's Player Fit Test says HOW LONG people play. This says WHERE: per level,
 * how often the hero falls and to what, how much of the level is cleared, how
 * long it takes, how long a player waits before the first input, how high a
 * session climbs, and where (level, moment, spot) it ends.
 *
 * ─── Two outputs ────────────────────────────────────────────────────────────
 *
 *  1. The Poki dashboard (`pokiMeasure`; a no-op stub on every other build).
 *     The Player Fit test's Events table has one row per (category, what) and
 *     shows only Started / Completed / Failed counts plus the Gameplays (the
 *     sessions that sent the row) — a custom action is accepted by the SDK and
 *     never shown. So every figure here is BUCKETED INTO THE ROW NAME and sent
 *     as a milestone: a `start` and its `complete` together. A row's Gameplays
 *     is then "sessions that got here", its Started "how many times". The
 *     vocabulary (stable across versions, or the tables stop lining up):
 *
 *       level          <scene>                 start · complete | fail (the per-level funnel)
 *       scene          <scene>                 every scene entered (films and towns too)
 *       death          <scene>                 every fall of the hero
 *       death_cause    <scene>:<cause>         boss | elite | foe | hazard
 *       session_deaths n01 … n10, n11+         the session's nth fall
 *       first_input    <scene>:<s bucket>      seconds from the start of a scene to the first input
 *       level_time     <scene>:<m bucket>      minutes a level lasted (won, lost or left)
 *       level_cleared  <scene>:<p bucket>      share of the level's packs beaten when it ended
 *       hero_level     lv02 …                  a hero level reached during the session
 *       quit           <scene>                 the scene the page was left in
 *       quit_at        <scene>:<phase>         what was happening (fight, boss, results, map, talk …)
 *       quit_spot      <scene>:c<i>of<n>       the pack of the level the hero stood nearest
 *       quit_level_time <scene>:<m bucket>     how long the scene had been going
 *       quit_time      <m bucket>              how long the session had been going
 *       quit_peak      <scene>                 the furthest scene of the story this session reached
 *       quit_deaths    n00 … n10, n11+         falls this session
 *       step           <scene>:<beat>          a beat of the story's first scenes, once per session (#Event-Analysis:
 *                                              the leave row arrives for about one session in six, a beat row for all)
 *       alive          m01, m02, m03 … m30     the session is still in view at that many minutes (a heartbeat)
 *       load           s00-05 … s40+           seconds from the page's start to the end of the loader
 *
 *  2. `track()` (the in-memory ring, `window.__analytics` in debug, and the
 *     portal sink — Poki's `customEvent`): the same moments with exact numbers
 *     (seconds, metres, the killer's kind) for a QA session or a bot playtest.
 *
 * A "scene" is what the player is in: a combat zone (`plains`, `hollows` …),
 * the story's set pieces (`intro`, `descent`, `undercroft`, `assault`,
 * `party`, `chase`), a town, the colosseum (`arena`), a road fight (`encounter`,
 * `siege`). The world map is not a scene; a quit over it says `map`.
 *
 * Measures per session stay in the tens: a scene sends four or five, a fall
 * three, a leave seven. Nothing here may throw into the game: every entry is
 * total, and the sinks underneath already swallow their own failures.
 */

export type SceneOutcome = 'won' | 'lost' | 'left'
export type DownCause = 'boss' | 'elite' | 'foe' | 'hazard'

/** The story's scenes in the order a player meets them: `quit_peak` is the furthest one. */
export const STORY_ORDER: readonly string[] = [
  'intro', 'plains', 'descent', 'undercroft', 'sunford', 'assault', 'hollows', 'party', 'chase', 'woods', 'oakhaven', 'outskirts', 'crags',
  'mines', 'tundra', 'temple', 'citadel', 'peak', 'fortress', 'rift'
]

/** What the game is doing at the moment the page is left (filled in by the flow, `setQuitProbe`). */
export interface QuitPoint {
  /** fight | boss | explore | won | down | results | map | talk | loading | menu:<window> | town | film | ad … */
  phase: string
  /** The nearest pack of the level's main chain, `c<i>of<n>` (zones only). */
  spot?: string
  /** The hero's place in metres (the rich event only: layouts differ per visit). */
  x?: number
  z?: number
}

interface Scene {
  key: string
  /** A combat level: it has a `level` funnel row, a cleared share and a time row. */
  level: boolean
  /** Active (visible) ms of the session when the scene began. */
  at: number
  /** Seconds into the scene of the first input (-1: none yet). */
  input: number
  deaths: number
  /** The share of the level's main packs beaten so far (null: not a pack level). */
  cleared: () => number | null
}

// ─── Buckets (the row names; never rename one) ──────────────────────────────

const pad2 = (n: number): string => String(n).padStart(2, '0')

/** Minutes: m00-01, m01-02, m02-04, m04-08, m08-15, m15+. */
export const minuteBucket = (seconds: number): string => {
  const m = Math.max(0, seconds) / 60
  if (m < 1) return 'm00-01'
  if (m < 2) return 'm01-02'
  if (m < 4) return 'm02-04'
  if (m < 8) return 'm04-08'
  if (m < 15) return 'm08-15'
  return 'm15+'
}

/** Seconds to the first input: s00-01, s01-03, s03-10, s10-30, s30+. */
export const inputBucket = (seconds: number): string => {
  const s = Math.max(0, seconds)
  if (s < 1) return 's00-01'
  if (s < 3) return 's01-03'
  if (s < 10) return 's03-10'
  if (s < 30) return 's10-30'
  return 's30+'
}

/** A share (0..1) of the level cleared: p000, p001-024, p025-049, p050-074, p075-099, p100. */
export const clearedBucket = (share: number): string => {
  const p = Math.round(Math.max(0, Math.min(1, share)) * 100)
  if (p <= 0) return 'p000'
  if (p >= 100) return 'p100'
  if (p < 25) return 'p001-024'
  if (p < 50) return 'p025-049'
  if (p < 75) return 'p050-074'
  return 'p075-099'
}

/** A count of falls: n00 … n10, n11+. */
export const countBucket = (n: number): string => (n > 10 ? 'n11+' : `n${pad2(Math.max(0, Math.floor(n)))}`)

// ─── State ──────────────────────────────────────────────────────────────────

let scene: Scene | null = null
/** The last scene begun (it stays after the scene ends: the map opened from it). */
let lastKey = ''
let deaths = 0
let peak = -1
let peakKey = ''
let heroLevel = 0
let quitProbe: () => QuitPoint = () => ({ phase: 'unknown' })
/** The beats already sent this session (`noteStep`), and the heartbeat minutes. */
const stepsSent = new Set<string>()
let aliveNext = 0
let aliveTimer: ReturnType<typeof setInterval> | null = null
let unhook: (() => void) | null = null
/** Hidden time is not play: the session clock skips it. */
let hiddenMs = 0
let hiddenSince = -1

const now = (): number => (typeof performance !== 'undefined' ? performance.now() : Date.now())
/** Ms of the session the page was in view. */
const activeMs = (): number => now() - hiddenMs - (hiddenSince >= 0 ? now() - hiddenSince : 0)
const sceneSeconds = (s: Scene): number => Math.max(0, (activeMs() - s.at) / 1000)

const milestone = (category: string, what: string): void => {
  pokiMeasure(category, what, 'start')
  pokiMeasure(category, what, 'complete')
}


// ─── Scenes ─────────────────────────────────────────────────────────────────

/**
 * A scene begins. A level left open (a scene that never reported its end:
 * travel from a won zone's map, a film skipped into the next) is closed first
 * as `left`, so every `level start` has exactly one `complete` or `fail`.
 */
export const beginScene = (key: string, o: { level: boolean; cleared?: () => number | null }): void => {
  if (!key) return
  if (scene) endScene(scene.key, 'left')
  scene = { key, level: o.level, at: activeMs(), input: -1, deaths: 0, cleared: o.cleared ?? (() => null) }
  lastKey = key
  const rank = STORY_ORDER.indexOf(key)
  if (rank > peak) { peak = rank; peakKey = key }
  if (!peakKey) peakKey = key
  milestone('scene', key)
  if (o.level) pokiMeasure('level', key, 'start')
  track('scene_start', { scene: key, level: o.level })
}

/** The open scene is over. Only the scene named closes: a late or doubled report for another one is ignored. */
export const endScene = (key: string, outcome: SceneOutcome): void => {
  const s = scene
  if (!s || s.key !== key) return
  scene = null
  const seconds = sceneSeconds(s)
  const share = safeShare(s)
  if (s.level) {
    pokiMeasure('level', key, outcome === 'won' ? 'complete' : 'fail')
    milestone('level_time', `${key}:${minuteBucket(seconds)}`)
    if (share !== null) milestone('level_cleared', `${key}:${clearedBucket(share)}`)
  }
  track('scene_end', { scene: key, outcome, seconds, input: s.input, deaths: s.deaths, cleared: share ?? undefined })
}

/** Swap in the cleared-share reader once the scene's sim exists (the flow begins a scene before the mode reports). */
export const setSceneCleared = (key: string, cleared: () => number | null): void => {
  if (scene?.key === key) scene.cleared = cleared
}

const safeShare = (s: Scene): number | null => {
  try {
    const v = s.cleared()
    return v === null || !Number.isFinite(v) ? null : v
  } catch { return null }
}

/** The scene open now (tests, the quit probe). */
export const currentScene = (): string => scene?.key ?? ''
/** The scene open now, or the last one that was. */
export const lastSceneKey = (): string => scene?.key ?? lastKey

// ─── Moments inside a scene ─────────────────────────────────────────────────

/**
 * The player's first input of the scene (a move, a tap, a key, a skill): sent
 * once, with the seconds since the scene began, measured by the scene's own
 * clock (`sceneTime`: a film or a hero choice that holds the fight still does
 * not count against the player).
 */
export const noteFirstInput = (sceneTime: number): void => {
  const s = scene
  if (!s || s.input >= 0) return
  s.input = Math.max(0, sceneTime)
  milestone('first_input', `${s.key}:${inputBucket(s.input)}`)
  track('first_input', { scene: s.key, s: s.input })
}

/** Has the open scene had its first input yet (the zone stops asking once it has)? */
export const sceneHasInput = (): boolean => !scene || scene.input >= 0

/** The hero fell (whether or not a Second wind gets him up again). */
export const noteHeroDown = (cause: DownCause, o: { by?: string; t?: number; x?: number; z?: number } = {}): void => {
  deaths++
  const key = scene?.key ?? 'none'
  if (scene) scene.deaths++
  milestone('death', key)
  milestone('death_cause', `${key}:${cause}`)
  milestone('session_deaths', countBucket(deaths))
  track('hero_down', { scene: key, cause, by: o.by, t: o.t, x: o.x, z: o.z, n: deaths })
}

/** The hero's level now: a level above the last one seen this session is a `hero_level` row (the first one seen only sets the base). */
export const noteHeroLevel = (level: number): void => {
  if (!Number.isFinite(level) || level <= 0) return
  if (heroLevel === 0) { heroLevel = level; return }
  while (heroLevel < level) {
    heroLevel++
    milestone('hero_level', `lv${pad2(heroLevel)}`)
    track('level_up', { level: heroLevel })
  }
}

// ─── Beats, the heartbeat, the load ─────────────────────────────────────────

/**
 * The scenes whose beats are counted: the story up to the Goblin Hollows, where nearly every session ends (#Event-Analysis:
 * 75 % of the fit test's players left inside the first level, and its one `level` row could not say at which beat).
 */
export const STEP_SCENES: ReadonlySet<string> = new Set(['intro', 'plains', 'descent', 'undercroft', 'sunford', 'assault', 'hollows'])

/**
 * A beat of the scene happened (the dummy fell, the second pack was beaten, the trainer was spoken to): a `step` row
 * `<scene>:<beat>`, once per session. Sent the moment it happens, not at the leave, so it arrives for every session and the
 * dashboard's Gameplays column reads as a funnel inside the level. Beats are short fixed words (`dummy`, `pack2`,
 * `talk-nettle`, `won`): the vocabulary is in `docs/poki-play-stats.md`.
 */
export const noteStep = (beat: string, sceneKey: string = scene?.key ?? ''): void => {
  if (!sceneKey || !beat || !STEP_SCENES.has(sceneKey)) return
  const k = `${sceneKey}:${beat}`
  if (stepsSent.has(k)) return
  stepsSent.add(k)
  milestone('step', k)
  track('step', { scene: sceneKey, beat, s: scene && scene.key === sceneKey ? sceneSeconds(scene) : undefined })
}

/**
 * The first level's story beats, numbered (#277, "step rows inside the first level"): `step / plains:01-dummy` … `20-out`, so the
 * dashboard's rows read as the level's funnel in order. Renumbered for the owner's rework of 2026-12-12 (the first rooms as they
 * were in 0.12.0, with corridors: the dummy, the chest up and to the left of it, the dying guard; the stray dog and the cut to the
 * cage it brings; the two goblins by the rune puzzle; Nettle in the corridor; the shaman in the grass; the trapdoor and its raiders;
 * the drake's strafe and the wolves; the den's hat; the palisade, the Chief, the cage, the camp's cards, the way out). The drake's
 * glides and landing and the surprises are rows of their own words (`drake1`, `drakeRaiders`, `drakeLand`, `balloon1`, `bolt2`), and
 * the wolves' pounce after the raiders (`wolfScare`), not numbered. (`thief` and `opening` only come on levels that still have them:
 * none, in play.)
 */
export const FIRST_LEVEL_BEATS: Readonly<Record<string, string>> = {
  dummy: '01-dummy',
  chest: '02-chest',
  guard: '03-guard',
  dog: '04-dog',
  cagepan: '05-cagepan',
  pack1: '06-pack1',
  nettle: '07-nettle',
  shaman: '08-shaman',
  'lesson-dodge': '09-dodge',
  raiders: '10-raiders',
  archer: '11-archer',
  strafe: '12-strafe',
  wolves: '13-wolves',
  hat: '14-hat',
  key: '15-gate',
  chief: '16-chief',
  // #286: the Bandit Chief's offer, answered (one of the two), and on the deal the blood doctor's card in place of the camp's.
  'chief-free': '16b-free',
  'chief-deal': '16b-deal',
  blood: '19b-blood',
  cage: '17-cage',
  won: '18-victory',
  learn: '19-learn',
  out: '20-out'
}

let playerSent = false
/** One `player / new` or `player / returning` row per session (#Event-Analysis round 2): the non-test traffic, sized. */
export const notePlayer = (fresh: boolean): void => {
  if (playerSent) return
  playerSent = true
  milestone('player', fresh ? 'new' : 'returning')
  track('player', { fresh })
}

/** The heartbeat's minutes: an `alive / mNN` row when the session has been in view that long. */
export const ALIVE_MINUTES: readonly number[] = [1, 2, 3, 4, 5, 6, 8, 10, 12, 15, 20, 30]

/** Send the heartbeat rows that are due (the page's timer calls this; exported for the specs). */
export const tickAlive = (): void => {
  const m = activeMs() / 60000
  while (aliveNext < ALIVE_MINUTES.length && m >= ALIVE_MINUTES[aliveNext]!) {
    milestone('alive', `m${pad2(ALIVE_MINUTES[aliveNext]!)}`)
    aliveNext++
  }
}

/** Seconds from the page's start to the loader's end: s00-05, s05-10, s10-20, s20-40, s40+. */
export const loadBucket = (seconds: number): string => {
  const s = Math.max(0, seconds)
  if (s < 5) return 's00-05'
  if (s < 10) return 's05-10'
  if (s < 20) return 's10-20'
  if (s < 40) return 's20-40'
  return 's40+'
}

let loadSent = false
/** The loader is done: how long it took from the page's start (`load / sXX`), once. */
export const noteLoaded = (seconds: number = now() / 1000): void => {
  if (loadSent) return
  loadSent = true
  const s = seconds
  milestone('load', loadBucket(s))
  track('loaded', { s })
}

// ─── The leave ──────────────────────────────────────────────────────────────

/** Where the session is, for the leave report: the flow sets this (it knows the screen, the modal and the hero). */
export const setQuitProbe = (fn: () => QuitPoint): void => { quitProbe = fn }

/** The page is going away (or out of view): say where. Exported for the specs; the page hook calls it. */
export const reportLeave = (why: string): void => {
  let p: QuitPoint
  try { p = quitProbe() } catch { p = { phase: 'unknown' } }
  const key = scene?.key || (p.phase === 'map' ? 'map' : 'none')
  const sceneS = scene ? sceneSeconds(scene) : 0
  const sessionS = Math.max(0, activeMs() / 1000)
  milestone('quit', key)
  milestone('quit_at', `${key}:${p.phase}`)
  if (p.spot) milestone('quit_spot', `${key}:${p.spot}`)
  if (scene) milestone('quit_level_time', `${key}:${minuteBucket(sceneS)}`)
  milestone('quit_time', minuteBucket(sessionS))
  milestone('quit_peak', peakKey || key)
  milestone('quit_deaths', countBucket(deaths))
  track('quit', {
    scene: key, phase: p.phase, spot: p.spot, x: p.x, z: p.z, sceneS, sessionS, deaths, peak: peakKey || key,
    heroLevel: heroLevel || undefined, input: scene ? scene.input : undefined, why
  })
}

/** Hook the page's leave, once (`GameScene` on mount). A no-op on the Playgama build (`pageLeave.stub.ts`). */
export const installPlayStats = (): void => {
  if (unhook) return
  // Reported first, then the clock stops: the leave's own figures count up to the moment it happened.
  unhook = onPageLeave(why => {
    reportLeave(why)
    if (hiddenSince < 0) hiddenSince = now()
  }, () => {
    if (hiddenSince >= 0) { hiddenMs += now() - hiddenSince; hiddenSince = -1 }
  })
  // The heartbeat: checked every few seconds; hidden time does not count (`activeMs`).
  if (!aliveTimer && typeof setInterval !== 'undefined') aliveTimer = setInterval(tickAlive, 5000)
}

/** Test seam. */
export const __resetPlayStats = (): void => {
  unhook?.()
  unhook = null
  scene = null
  deaths = 0
  peak = -1
  peakKey = ''
  heroLevel = 0
  hiddenMs = 0
  hiddenSince = -1
  quitProbe = () => ({ phase: 'unknown' })
  stepsSent.clear()
  lastKey = ''
  aliveNext = 0
  loadSent = false
  if (aliveTimer) { clearInterval(aliveTimer); aliveTimer = null }
}
