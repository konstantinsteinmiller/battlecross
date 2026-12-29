import {
  afterVisit, claimKingHoard, closeArenaUnlock, closeModal, declineSecondWind, declineUnlock, finishAssault, finishCelebration, finishChase,
  finishDescent, finishUndercroft, flow, hoard, leaveByLight, leaveResults, openBook, openMap, rescueTeachers, retryBoss, retryVisit, talkTo,
  walkToNpc, walkToObjective
} from './flow'
import { currentZone, input } from './boot'
import { levelBot } from './bot/level'
import {
  ANSWERS, POLICY, WIND_TEACHER, arcDone, business, buyDeal, dressUp, forgeNext, forgeOne, forgeYoung, healerBuy, isTown, learnNext, learnable, nextDeal, nextPlace,
  shopTown, spendPoints, townsfolk, undress, worth, youngBlade, type Business
} from './bot/plan'
import { botThink } from './sim/bot'
import { chestLock, orderOpen } from './sim/interact'
import { mulberry32 } from './sim/rng'
import { CAMP_LESSONS } from './sim/camp'
import { campLessonPending } from './coach/campLesson'
import { HOLLOWS_GIFT, hollowsTeacherUnit } from './coach/hollowsTeacher'
import { endTalk, talk, talkLeave, talkNext, talkPick } from './talk'
import { hud } from './state/hud'
import { chapterCard } from './state/chapter'
import { knows, learnBlock, learnSkill, lesson, lifetimeXp, markTrained, profile } from './state/profile'
import { ITEM_BY_ID } from './data/items'
import type { NodeId, TownId } from './data/zones'
import { SKILL_BY_ID, skillsOf } from './data/skills'
import { introPlaying } from './intro/state'
import { heroChoice } from './heroChoice'
import { isAdShowing } from '@/use/useGamePause'

/**
 * The training run (roadmap #263, #320): the game plays itself through the whole first arc, from wherever the save stands to the fall
 * of the Dread Fortress. What it wants next is `bot/plan.ts`'s (the road, the points, the shops, the lessons; all Dexterity), how it
 * goes through a level is `bot/level.ts`'s; this file is its hands on the screen. Both were trained over whole campaigns without a
 * screen (`tests/game/botCampaign.test.ts`; `bot/README.md` says how). Opened by its door (`use/useAutopilotDoor.ts`), dev tooling
 * like the cheat menu.
 *
 * It plays at a person's pace, not a machine's: it reads a line for as long as reading it takes (and now and then taps
 * through one it is bored of), looks at a result screen before Continue, waits until the map is up and has shown what is
 * new on it, then taps the place and lets the hero walk there before pressing its button, takes a breath between packs, and
 * walks into the light to leave. Every pause is a little different (its own dice, seeded by the save: the same save plays alike). In
 * a town it does its business (the weapon, the lessons, the gear, the flasks, the smith), and hears one other person out.
 *
 * It shows nothing of itself: no storage key, no window property, no label. Its whole state is this module's, so a reload ends it;
 * switched on again, it goes on from the save. Only the save knows that a machine played it (`markTrained`): such a save posts no
 * score. It drives the game through the same calls and buttons a player's taps reach.
 */

/** How often it looks (ms), and how often it decides in a fight (simulation seconds). */
const TICK_MS = 100
const THINK_S = 0.2
/** A conversation is given up after this many steps. */
const TALK_STEPS = 80
/** Reading: a line takes this long to take in at the least (ms), and this much per character. */
const READ_BASE_MS = 900
const READ_CHAR_MS = 42
/** The share of lines it taps through early, as a player does with one that bores him. */
const SKIM = 0.2
/** A walk (on the map, to the light, to a trader) that has not arrived in this long is asked for again (ms). */
const WALK_RETRY_MS = 14_000

let timer: ReturnType<typeof setInterval> | null = null
let wins: Record<string, number> = {}
/** Falls in a row, and the level they ask for before he comes back, by place. */
let falls = 0
let needs: Record<string, number> = {}
/** The shops are to be searched (after each run). */
let shopDue = false
/** A townsperson to see in this town, and why: his business there, or to hear them out. */
interface Errand { npc: string; job: Business['job'] | 'chat' }
/** How often each piece of business was tried in this town (one that comes to nothing is let go), the town, and the one heard out. */
let tried: Record<string, number> = {}
let errandTown = ''
let chatWith = ''
/** The towns gone through since the last level. */
let seenTowns = new Set<string>()
/** His bag is open for the smith's work: a new blade's first levels, or all the purse allows. */
let forging: '' | 'young' | 'all' = ''
/** The one being talked to now (asked for what it came for, not left at once). */
let errand: Errand | null = null
/** Topics asked in a chat. */
let chatWant = 0
/** The errand's talk has been seen (the talk code may load first: it starts a moment later), and when it was asked for. */
let errandSeen = false
let errandAt = 0
/** Tries at this errand's talk (dropped after a few that never began), when its walk was asked for, and when the town was entered. */
let errandTries = 0
let walkAt = 0
let townAt = 0
/** Within this of them (m), it talks (walking or not). */
const TALK_NEAR = 3
/** A town is left by the map after this long, errands run or not (ms). */
const TOWN_MAX_MS = 240_000
/** An async step of the flow is under way: nothing else until it settles. */
let busy = false
/** The result screen already counted. */
let counted: object | null = null
let zoneSeen: object | null = null
let level = levelBot()
/** Tries at the Windrunner's master by the Hollows' way in, and when he set out to her. */
let teacherTries = 0
let teacherAt = 0
let nextThink = 0
/** No decision in the fight before this (sim s): a breath after a pack, a look round on arrival. */
let thinkFrom = 0
let packsDone = -1
let talkSteps = 0
let talkOf: object | null = null
let lineSeen = -1
let lineLen = -1
let picked = new Set<string>()
/** The map: the place tapped, and when. */
let mapPick = ''
let mapPickAt = 0

// ─── A person's pace ─────────────────────────────────────────────────────────

let waitKey = ''
let waitUntil = 0

/** Its own dice (never the game's), seeded by the save as it is switched on. */
let rnd = mulberry32(1)
/** Between `min` and `max` ms, a person's spread. */
const span = (min: number, max: number): number => min + rnd() * (max - min)

/**
 * A person takes a moment to see what is in front of him: `key` names what is on screen, and a new one starts a new wait of
 * `min`..`max` ms. True once it has passed; then it waits a second or two before saying so again (a tap that did nothing is
 * not hammered).
 */
const ready = (key: string, min: number, max: number): boolean => {
  const now = Date.now()
  if (key !== waitKey) { waitKey = key; waitUntil = now + span(min, max); return false }
  if (now < waitUntil) return false
  waitUntil = now + span(1000, 2200)
  return true
}

export const autopilotOn = (): boolean => timer !== null

/** Test seam: what it has counted. */
export const __autopilotState = (): { wins: Record<string, number>; needs: Record<string, number>; shopDue: boolean } => ({ wins: { ...wins }, needs: { ...needs }, shopDue })

export const toggleAutopilot = (): void => { if (timer) stopAutopilot(); else startAutopilot() }

export const startAutopilot = (): void => {
  if (timer) return
  undress()
  markTrained()
  rnd = mulberry32((Math.round(lifetimeXp()) * 31 + profile.stats.runs * 7919 + profile.level) >>> 0)
  wins = {}
  falls = 0
  needs = {}
  shopDue = true
  seenTowns = new Set()
  tried = {}
  errandTown = ''
  forging = ''
  errand = null
  busy = false
  counted = flow.results
  zoneSeen = null
  waitKey = ''
  mapPick = ''
  timer = setInterval(step, TICK_MS)
}

export const stopAutopilot = (): void => {
  if (timer) clearInterval(timer)
  timer = null
}

/** Wait for an async flow call, one at a time. */
const run = (p: Promise<unknown> | void): void => {
  if (!p) return
  busy = true
  void Promise.resolve(p).catch(() => {}).finally(() => { busy = false })
}

const dexFirst = (cls: Parameters<typeof skillsOf>[0]): boolean => skillsOf(cls)[0]?.scales === 'dex'

/** The first visit's free lesson (#156): the first school whose first skill he can take. */
const takeCampLesson = (): void => {
  lesson.camp = true
  try {
    // A school of its own attribute first.
    for (const t of [...CAMP_LESSONS].sort((a, b) => Number(dexFirst(b.cls)) - Number(dexFirst(a.cls)))) {
      const s = skillsOf(t.cls).find(q => { const b = learnBlock(q.id); return b === '' || b === 'gold' })
      if (s && learnSkill(s.id)) break
    }
  } finally {
    lesson.camp = false
  }
}

// ─── The screen, as a player sees it ─────────────────────────────────────────

const el = (sel: string): HTMLElement | null => (typeof document === 'undefined' ? null : document.querySelector<HTMLElement>(sel))

/** The words of the line on screen as far as they are written out (-1: no line drawn). */
const lineChars = (): number => {
  const b = el('.dialog__float') ?? el('.dialog__line')
  return b ? (b.textContent ?? '').trim().length : -1
}

/** The map is up: its pictures shown (no longer held), no place still coming out of its cloud, nothing jumping out. */
const mapShown = (): boolean => {
  const m = el('.wmap')
  if (!m || getComputedStyle(m).visibility === 'hidden') return false
  if (m.classList.contains('is-alarm') || m.querySelector('.is-veiled, .is-lifting')) return false
  for (const img of m.querySelectorAll('img')) if (!img.complete) return false
  return true
}

/** The place's card, open, with its button to go in. */
const mapGoButton = (): HTMLElement | null => el('[data-map-card] .card__actions [data-map-go]')

// ─── Conversations ───────────────────────────────────────────────────────────

const driveTalk = (): void => {
  if (errand) errandSeen = true
  if (talk.conv !== talkOf) { talkOf = talk.conv; talkSteps = 0; picked = new Set(); lineSeen = -1 }
  if (talkSteps > TALK_STEPS) { endTalk(); return }
  if (talk.phase === 'line') {
    // The line is read once it has been written out, for about as long as reading it takes (a dull one is tapped through).
    const n = lineChars()
    if (talk.beat !== lineSeen) { lineSeen = talk.beat; lineLen = -2 }
    if (n !== lineLen) { lineLen = n; return }
    const read = rnd() < SKIM ? span(500, 1300) : (READ_BASE_MS + Math.max(0, n) * READ_CHAR_MS) * span(0.8, 1.3)
    if (!ready(`line:${talk.beat}`, read, read)) return
    talkSteps++
    const tap = el('.dialog__go button') ?? el('.dialog__tap:not([disabled])')
    if (tap) tap.click()
    else talkNext()
    return
  }
  if (talk.phase !== 'choices') return
  if (!ready(`choices:${talk.beat}:${talkSteps}`, 1400, 3800)) return
  talkSteps++
  const open = talk.choices.filter(c => !c.locked.length)
  // What it came for: the lessons at a trainer, the shelf at a trader; a topic or two (no window, nothing to pay) in a chat.
  const want = errand && errand.job !== 'chat' ? errand.job : ''
  // A story decision: the answer that helps this build, when it is open to him.
  const answer = talk.final ? open.find(c => talk.conv?.id.startsWith('quest.') && ANSWERS[talk.conv.id.slice(6)] === c.id && !picked.has(c.id)) : undefined
  if (answer) { picked.add(answer.id); talkPick(answer.id); return }
  const ask = want === 'wind' ? open.find(c => (c.id === 'favor' || c.id === 'favorDone') && !picked.has(c.id))
    : want ? open.find(c => c.icon === want && !picked.has(c.id))
    : errand && chatWant > 0 ? open.find(c => !c.icon && !c.used && !picked.has(c.id)) : undefined
  if (ask) { if (!want) chatWant--; picked.add(ask.id); talkPick(ask.id); return }
  // A decision is answered (its first answer); any other talk is left as soon as it may be.
  if (!talk.final && talkLeave()) return
  const c = open.find(x => !x.used && !picked.has(x.id)) ?? open.find(x => !picked.has(x.id))
  if (!c) { endTalk(); return }
  picked.add(c.id)
  talkPick(c.id)
}

// ─── Windows ─────────────────────────────────────────────────────────────────

const driveResults = (): void => {
  const r = flow.results
  if (!r) { closeModal(); return }
  if (counted !== r) {
    counted = r
    if (r.outcome === 'victory' && !flow.encounter) {
      wins[r.node] = (wins[r.node] ?? 0) + 1
      falls = 0
      shopDue = true
      seenTowns = new Set()
    } else if (r.outcome !== 'victory' && !flow.encounter) {
      // Beaten here again: he comes back a level stronger, with his coins spent.
      if (++falls >= POLICY.falls) { needs[r.node] = profile.level + 1; falls = 0; shopDue = true; seenTowns = new Set() }
    }
  }
  // He looks at what he got (and puts his points in) before going on.
  if (!ready(`results:${r.node}:${r.seconds}:${r.outcome}`, r.outcome === 'victory' ? 3000 : 3500, r.outcome === 'victory' ? 6500 : 8000)) return
  ready2go()
  if (r.outcome === 'victory' || (needs[r.node] ?? 0) > profile.level) run(leaveResults())
  else if (r.bossRetry) run(retryBoss())
  else run(retryVisit())
}

/** Points spent, the best put on, the best skills in the slots: what a player does on the hero's pages. */
const ready2go = (): void => { spendPoints(); dressUp() }

/** At the trader's shelf: the weapon first, then the piece that helps most, one at a time, put on at once; then the window is closed. */
const driveShop = (): void => {
  if (!ready(`shop:${profile.inv.items.length}`, 1500, 3200)) return
  const d = flow.npc ? nextDeal(flow.npc) : null
  if (d && buyDeal(d)) { ready2go(); return }
  closeModal()
}

/** At the trainer's: everything of the build he can learn and spare the coins for, the highest first, a little apart. */
const driveTrainer = (): void => {
  if (!ready(`train:${profile.hero.learned.length}`, 1800, 3800)) return
  if (learnNext(flow.trainerCls)) { ready2go(); return }
  closeModal()
}

/** At the healer's: a flask more on the belt, a mana potion or two. */
const driveHealer = (): void => {
  if (!ready(`heal:${profile.inv.potions}:${profile.inv.manaPotions}`, 1500, 3000)) return
  if (!healerBuy()) closeModal()
}

/** The smith's work on what he wears, one level at a time, from his bag (a town's business only). */
const driveForge = (): void => {
  if (!ready(`forge:${profile.gold}`, 700, 1600)) return
  if (flow.screen === 'town' && (forging === 'young' ? forgeYoung() : forgeOne())) return
  forging = ''
  closeModal()
}

const driveModal = (): void => {
  const m = flow.modal
  switch (m) {
    case 'results': driveResults(); return
    case 'shop': if (errand?.job === 'trade') { driveShop(); return } break
    case 'trainer': if (errand?.job === 'train') { driveTrainer(); return } break
    case 'healer': if (errand?.job === 'heal') { driveHealer(); return } break
    case 'inventory': if (forging) { driveForge(); return } break
    // Between two fights: his points, his finds, his skills; closing the page puts them to work.
    case 'character': if (flow.screen === 'zone') { if (ready('points', 1200, 2600)) { ready2go(); closeModal() } return } break
    case 'kingHoard': {
      if (!ready('hoard', 3000, 7000)) return
      const best = [...hoard.picks].sort((a, b) => worth(ITEM_BY_ID[b.id]) - worth(ITEM_BY_ID[a.id]))[0]
      if (best) claimKingHoard(best.id)
      else closeModal()
      return
    }
    // The cheat menu is the player's own: it waits.
    case 'cheat': return
  }
  const slow = m === 'campPick' || m === 'arenaUnlock' || m === 'unlock' || m === 'secondWind'
  if (!ready(`modal:${m}`, slow ? 2200 : 900, slow ? 5000 : 2400)) return
  switch (m) {
    case 'secondWind': declineSecondWind(); return
    case 'exitPortal': {
      const go = el('[data-exit-go]')
      if (go) go.click()
      else { flow.modal = ''; leaveByLight() }
      return
    }
    case 'arenaUnlock': closeArenaUnlock('map'); return
    case 'unlock': run(declineUnlock()); return
    case 'campPick': takeCampLesson(); flow.modal = ''; return
    // The story's end: its own button leads on to the map (closed from outside, the run stood in the portal for good).
    case 'ending': { const on = el('.f-modal__footer button'); if (on) on.click(); else afterVisit(); return }
    // Nettle's card: taken, as nearly every player takes it (its one button).
    case 'mentorCard': { const take = el('[data-mentor-take]'); if (take) take.click(); else closeModal(); return }
    default: closeModal()
  }
}

// ─── A level ─────────────────────────────────────────────────────────────────

const driveZone = (): void => {
  const z = currentZone()
  if (!z) return
  const sim = z.sim
  if (zoneSeen !== z) {
    zoneSeen = z
    nextThink = 0
    packsDone = -1
    level = levelBot()
    teacherTries = 0
    teacherAt = 0
    // A look round on arrival.
    thinkFrom = span(0.8, 2.2)
  }
  // A lesson that stops the world waits for its one input (the roll, the flask, the stun): given as its key gives it, after
  // the moment it takes to read the prompt.
  if (hud.rollStop || hud.potionStop || (hud.bashStop && hud.bashSlot >= 0)) {
    if (!ready(`stop:${hud.rollStop}:${hud.potionStop}:${hud.bashStop}`, 700, 1800)) return
    if (hud.rollStop) input.rollQueued = true
    else if (hud.potionStop) input.potionQueued = true
    else input.skillTap = hud.bashSlot
    return
  }
  // The set pieces that end themselves are passed by, with the Skip a player has, once he has seen what they are: the road's
  // bosses are the run.
  const piece = sim.assault ? 'assault' : sim.chase ? 'chase' : sim.under ? 'under' : sim.descent ? 'descent' : sim.celebrate ? 'party' : ''
  if (piece) {
    if (!ready(`piece:${piece}`, 3000, 8000)) return
    if (piece === 'assault') run(finishAssault('skipped'))
    else if (piece === 'chase') run(finishChase('skipped'))
    else if (piece === 'under') run(finishUndercroft('skipped'))
    else if (piece === 'descent') finishDescent()
    else finishCelebration()
    return
  }
  if (sim.ended === 'victory') {
    if (campLessonPending(sim)) { if (ready('campLesson', 2000, 4500)) takeCampLesson(); return }
    if (!hud.canLeave) { if (ready('rescue', 1500, 3500)) rescueTeachers(); else botThink(sim); return }
    // What he left lying on the way: the chests, a cage.
    if (!z.setup.tutorial && level.tidying(sim)) { if (sim.time >= nextThink || sim.time < nextThink - 1) { nextThink = sim.time + THINK_S; level.think(sim) } return }
    // The way out is the light: he walks into it (it asks; the window answers it), as a tap on the goal does.
    if (ready(`leave:${Math.floor(Date.now() / WALK_RETRY_MS)}`, 1500, 3500)) {
      if (!walkToObjective('exit')) leaveByLight()
    }
    return
  }
  // A breath after each pack before the next.
  const done = sim.groups.filter(g => g.cleared).length
  if (packsDone >= 0 && done > packsDone && !sim.units.some(e => e.alive && e.team === 1 && e.awake)) thinkFrom = sim.time + span(0.6, 2)
  packsDone = done
  if (sim.time < nextThink - 1) nextThink = 0
  if (sim.time < nextThink || sim.time < thinkFrom) return
  nextThink = sim.time + THINK_S
  // The first level is the lessons' own: only its two gift chests beside the road.
  if (z.setup.tutorial) { if (!giftChest(sim)) botThink(sim); return }
  if (!sim.units.some(e => e.alive && e.team === 1 && e.awake) && sim.hero.unit.alive) {
    if (meetTeacher(sim)) return
    // Points to spend: his book, between two fights.
    if (profile.hero.points > 0 && sim.hero.opening < 0 && flow.screen === 'zone' && openBook('character')) return
  }
  level.think(sim)
}

/** The Windrunner's master a few steps into the Goblin Hollows: her first lesson is a gift, and her school counts as found. True: he is on his way to her. */
const meetTeacher = (sim: NonNullable<ReturnType<typeof currentZone>>['sim']): boolean => {
  if (teacherTries > 3 || knows(HOLLOWS_GIFT)) return false
  const t = hollowsTeacherUnit(sim)
  if (!t) return false
  const u = sim.hero.unit
  if (Math.hypot(t.x - u.x, t.z - u.z) <= TALK_NEAR) {
    if (ready('teacher', 800, 1800)) { teacherTries++; talkTo(WIND_TEACHER) }
    return true
  }
  if (sim.hero.order.kind !== 'none' && Date.now() - teacherAt < WALK_RETRY_MS) return true
  teacherAt = Date.now()
  teacherTries++
  return walkToNpc(WIND_TEACHER)
}

/** How near a gift chest has to be for him to go and open it. */
const GIFT_CHEST_M = 12
/**
 * The first level's two gift chests (the blade by the dummy, the hat in the wolves' den): a player opens them, so does he, once
 * nobody near is awake. True: he is on his way to one or opening it.
 */
const giftChest = (sim: NonNullable<ReturnType<typeof currentZone>>['sim']): boolean => {
  const h = sim.hero
  const u = h.unit
  if (!u.alive || sim.units.some(e => e.alive && e.team === 1 && e.awake)) return false
  if (h.opening >= 0 || h.order.kind === 'chest') return true
  const c = sim.chests.find(q => (q.role === 'tutorial' || q.role === 'den') && q.state === 'closed' && chestLock(sim, q) === '' && Math.hypot(q.sx - u.x, q.sz - u.z) < GIFT_CHEST_M)
  return !!c && orderOpen(sim, c.id)
}

// ─── The map and the towns ───────────────────────────────────────────────────

/** On the map: once it is up and looked at, the place is tapped; the hero walks there; its card's button takes him in. */
const driveMap = (): void => {
  ready2go()
  if (arcDone()) { stopAutopilot(); return }
  if (!mapShown()) { waitKey = ''; return }
  const town = shopDue ? shopTown(flow.node, seenTowns) : ''
  if (shopDue && !town) shopDue = false
  const next: NodeId | '' = town || nextPlace(needs)
  if (!next) { stopAutopilot(); return }
  const go = mapGoButton()
  if (mapPick === next && go) {
    if (ready(`mapGo:${next}`, 600, 1700)) go.click()
    return
  }
  if (mapPick === next && Date.now() - mapPickAt < WALK_RETRY_MS) return
  if (!ready(`map:${next}:${mapPickAt}`, 1500, 4000)) return
  mapPick = next
  mapPickAt = Date.now()
  flow.mapGoto = next
}

/** In a town: his business, one after the other (walked up to, talked to), then one person heard out and the smith's work; then the map. */
const driveTown = (): void => {
  ready2go()
  const town = flow.node
  const z = currentZone()
  const h = z?.sim.hero.unit
  if (!z || !h || !isTown(town)) return
  const unitOf = (id: string) => z.sim.units.find(x => x.npc === id && x.alive)
  if (errandTown !== town) {
    errandTown = town
    tried = {}
    errandTries = 0
    townAt = Date.now()
    shopDue = false
    seenTowns.add(town)
    const others = townsfolk(town).filter(n => unitOf(n.id) && n.role !== 'shop' && !(n.role === 'trainer' && n.cls && learnable(n.cls).length))
    chatWith = others[Math.floor(rnd() * others.length)]?.id ?? ''
  }
  const open = Date.now() - townAt <= TOWN_MAX_MS
  const todo = open ? business(town, id => !!unitOf(id)).filter(b => (tried[b.npc + b.job] ?? 0) < 2) : []
  // A new blade goes to the smith before the coins go anywhere else.
  const smith = !open || todo[0]?.rank === 0 ? '' : youngBlade() ? 'young' : !todo.length && forgeNext() ? 'all' : ''
  if (smith && (tried[smith] ?? 0) < 2) {
    if (ready(`smith:${smith}`, 900, 2000) && openBook('inventory')) { forging = smith; tried[smith] = (tried[smith] ?? 0) + 1 }
    return
  }
  const next: Errand | null = todo[0] ?? (open && chatWith ? { npc: chatWith, job: 'chat' } : null)
  // (More business may be waiting in the next town: the map looks.)
  if (!next) { if (ready(`townMap:${town}`, 1500, 3500)) { shopDue = shopTown(town, seenTowns) !== ''; openMap() } return }
  const u = unitOf(next.npc)
  if (!u || errandTries >= 3) { drop(next); return }
  // Walked up to them (the game's "walk me there"), then a moment; within talking distance it is enough, still walking or
  // not (someone at work keeps moving, and a walk to where they stood may never end). A walk that has not got there is asked again.
  const near = Math.hypot(u.x - h.x, u.z - h.z) <= TALK_NEAR
  const walking = z.sim.hero.order.kind !== 'none'
  if (!near && walking && Date.now() - walkAt < WALK_RETRY_MS) return
  if (!ready(`npc:${next.npc}:${near}`, 1000, 2600)) return
  if (!near) { if (walkToNpc(next.npc)) { walkAt = Date.now(); return } errandTries++; return }
  errandTries++
  errand = next
  errandSeen = false
  errandAt = Date.now()
  chatWant = next.job === 'chat' ? 1 + Math.floor(rnd() * 2) : 0
  talkTo(next.npc)
}
/** That piece of business is done with (or came to nothing): it counts, and the next one is looked at. */
const drop = (e: Errand): void => {
  errandTries = 0
  if (e.job === 'chat') chatWith = ''
  else tried[e.npc + e.job] = (tried[e.npc + e.job] ?? 0) + 1
}

const step = (): void => {
  if (busy || flow.loading || isAdShowing.value || introPlaying.value || heroChoice.open || chapterCard.n >= 0) { waitKey = ''; return }
  // A window first (one a conversation opened goes back to it as it closes).
  if (flow.modal) { driveModal(); return }
  if (talk.on) { driveTalk(); return }
  // A talk that is over: that errand is done. Asked for and not begun yet: a moment (its code may be loading), then asked again.
  if (errand) {
    if (!errandSeen && Date.now() - errandAt < 6000) return
    if (errandSeen) drop(errand)
    errand = null
  }
  if (flow.screen !== 'map') mapPick = ''
  if (flow.screen !== 'town') { errandTown = ''; forging = '' }
  if (flow.screen === 'zone') driveZone()
  else if (flow.screen === 'map') driveMap()
  else if (flow.screen === 'town') driveTown()
}
