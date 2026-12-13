import {
  claimKingHoard, closeArenaUnlock, closeModal, declineSecondWind, declineUnlock, finishAssault, finishCelebration, finishChase,
  finishDescent, finishUndercroft, flow, hoard, leaveByLight, leaveResults, openMap, rescueTeachers, retryBoss, retryVisit, talkTo,
  walkToNpc, walkToObjective
} from './flow'
import { currentZone, input } from './boot'
import { botThink } from './sim/bot'
import { chestLock, orderOpen } from './sim/interact'
import { CAMP_LESSONS } from './sim/camp'
import { campLessonPending } from './coach/campLesson'
import { endTalk, talk, talkLeave, talkNext, talkPick } from './talk'
import { hud } from './state/hud'
import { chapterCard } from './state/chapter'
import {
  buyCost, buyItem, equipItem, flagSet, isNodeOpen, isNodeReachable, learnBlock, learnSkill, lesson, owns, profile, spendPoint
} from './state/profile'
import { ITEMS, ITEM_BY_ID, type EquipSlot, type ItemDef } from './data/items'
import { NODE_BY_ID, TOWNS, type NodeId, type NpcDef, type TownId } from './data/zones'
import { skillsOf } from './data/skills'
import { introPlaying } from './intro/state'
import { heroChoice } from './heroChoice'
import { isAdShowing } from '@/use/useGamePause'

/**
 * The training run (roadmap #263): the game plays itself up the road to the Ashen Crags, each place's boss beaten twice before
 * the next, every point into Dexterity, and the shops searched for Dexterity after each run. Opened by its door
 * (`use/useAutopilotDoor.ts`), dev tooling like the cheat menu.
 *
 * It plays at a person's pace, not a machine's: it reads a line for as long as reading it takes (and now and then taps
 * through one it is bored of), looks at a result screen before Continue, waits until the map is up and has shown what is
 * new on it, then taps the place and lets the hero walk there before pressing its button, takes a breath between packs, and
 * walks into the light to leave. Every pause is a little different. In a town it talks to two townspeople picked at random,
 * one of them its business there: a trainer it learns one to three skills from, or a trader it buys a weapon (and any
 * Dexterity it can afford) from; the other it hears out on a topic or two.
 *
 * Nothing of it is written anywhere: no storage, no window property, no label. Its whole state is this module's, so a reload
 * (and a save load, which reloads) ends it. It drives the game through the same calls and buttons a player's taps reach.
 */

/** The road, in order. */
export const ROUTE: readonly NodeId[] = ['plains', 'hollows', 'woods', 'outskirts', 'crags']
/** Boss victories per place before the next. */
export const RUNS = 2
/** Falls in a row at one place before it goes back a place for one more win (the experience it lacks). */
const FALLS_BEFORE_FARM = 3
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
let falls = 0
/** One more win wanted here before the road goes on (after falls in a row). */
let farm: NodeId | '' = ''
/** The shops are to be searched (after each run). */
let shopDue = false
/** A townsperson to see in this town, and why: to learn, to buy, or to hear them out. */
interface Errand { npc: string; job: 'train' | 'trade' | 'chat' }
/** This town's errands still to run (planned on arrival: two people at random), and the town they are for. */
let errands: Errand[] = []
let errandTown = ''
/** The one being talked to now (asked for what it came for, not left at once). */
let errand: Errand | null = null
/** Skills to learn at the trainer (1..3, rolled per visit), learned so far, and topics asked in a chat. */
let learnWant = 0
let learnedHere = 0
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

/** Between `min` and `max` ms, a person's spread. */
const span = (min: number, max: number): number => min + Math.random() * (max - min)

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
export const __autopilotState = (): { wins: Record<string, number>; farm: NodeId | ''; shopDue: boolean } => ({ wins: { ...wins }, farm, shopDue })

export const toggleAutopilot = (): void => { if (timer) stopAutopilot(); else startAutopilot() }

export const startAutopilot = (): void => {
  if (timer) return
  wins = {}
  falls = 0
  farm = ''
  shopDue = true
  errands = []
  errandTown = ''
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

/** The place the road wants next ('' when the road is done): the first with fewer than `RUNS` wins, or the farm. */
export const nextOnRoad = (w: Readonly<Record<string, number>>, extra: NodeId | '' = ''): NodeId | '' =>
  extra || (ROUTE.find(n => (w[n] ?? 0) < RUNS) ?? '')

/** Wait for an async flow call, one at a time. */
const run = (p: Promise<unknown> | void): void => {
  if (!p) return
  busy = true
  void Promise.resolve(p).catch(() => {}).finally(() => { busy = false })
}

const spendAll = (): void => { if (profile.hero.points > 0) spendPoint('dex', profile.hero.points) }

const dexOf = (id: string | null | undefined): number => (id ? ITEM_BY_ID[id]?.mods.dex ?? 0 : 0)

/** Of the slots this piece would go into, the one worn with the least Dexterity, and that Dexterity. */
const weakestSlot = (it: ItemDef): { slot: EquipSlot; dex: number } => {
  const eq = profile.inv.equipped
  if (it.slot !== 'trinket') return { slot: it.slot, dex: dexOf(eq[it.slot]) }
  const a = dexOf(eq.trinket1)
  const b = dexOf(eq.trinket2)
  return a <= b ? { slot: 'trinket1', dex: a } : { slot: 'trinket2', dex: b }
}

const npcHere = (n: NpcDef, flags: ReadonlySet<string>): boolean =>
  (!n.needs || n.needs.every(f => flags.has(f))) && !(n.not ?? []).some(f => flags.has(f))

type Deal = { id: string; off: number; gain: number; slot: EquipSlot; npc: string }

/** What a town's traders sell that would raise the hero's Dexterity, affordable now, the biggest gain first. */
export const dexDeals = (town: TownId, only = ''): Deal[] => {
  const flags = flagSet()
  const out: Deal[] = []
  for (const n of TOWNS[town]?.npcs ?? []) {
    if (n.role !== 'shop' || !n.stock || !npcHere(n, flags) || (only && n.id !== only)) continue
    const goods = shelf(n)
    const off = n.discount ?? 0
    for (const it of goods) {
      const dex = it.mods.dex ?? 0
      if (dex <= 0 || owns(it.id) || it.level > profile.level || buyCost(it.id, off) > profile.gold) continue
      const w = weakestSlot(it)
      if (dex > w.dex) out.push({ id: it.id, off, gain: dex - w.dex, slot: w.slot, npc: n.id })
    }
  }
  return out.sort((a, b) => b.gain - a.gain)
}

/** What a trader's shelf holds (as the trade window lists it, without the rare shelf). */
const shelf = (n: NpcDef): ItemDef[] => {
  const s = n.stock
  if (!s) return []
  return s.only ? s.only.map(id => ITEM_BY_ID[id]).filter((i): i is ItemDef => !!i) : ITEMS.filter(i => i.tier < 6 && s.tiers.includes(i.tier) && s.slots.includes(i.slot))
}

/** A weapon this trader sells that is worth buying now: the biggest Dexterity gain over the one in hand, else a newer Dexterity
 *  weapon (a higher level than the one in hand); affordable, of his level, not owned. */
export const weaponDeal = (n: NpcDef): { id: string; off: number } | null => {
  const off = n.discount ?? 0
  const can = (it: ItemDef): boolean => it.slot === 'main' && !!it.weapon && !owns(it.id) && it.level <= profile.level && buyCost(it.id, off) <= profile.gold
  const held = ITEM_BY_ID[profile.inv.equipped.main ?? '']
  const goods = shelf(n).filter(can)
  const dex = goods.filter(it => (it.mods.dex ?? 0) > dexOf(held?.id)).sort((a, b) => (b.mods.dex ?? 0) - (a.mods.dex ?? 0))[0]
  const newer = goods.filter(it => it.weapon!.scale === 'dex' && it.level > (held?.level ?? 0)).sort((a, b) => b.level - a.level)[0]
  const it = dex ?? newer
  return it ? { id: it.id, off } : null
}

/** What this trainer would teach the hero now (every block passed, gold included). */
const learnable = (cls: string): string[] => skillsOf(cls as never).filter(q => learnBlock(q.id) === '').map(q => q.id)

const shuffle = <T>(a: T[]): T[] => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j]!, a[i]!] } return a }

/** The townspeople here (as the town shows them today). */
const townsfolk = (town: TownId): NpcDef[] => { const flags = flagSet(); return (TOWNS[town]?.npcs ?? []).filter(n => npcHere(n, flags) && !n.secret) }

/** What this town offers the run: a trainer with a lesson it can take, or a trader with a weapon or Dexterity for it. */
const business = (town: TownId): Errand[] => townsfolk(town).flatMap((n): Errand[] =>
  n.role === 'trainer' && n.cls && learnable(n.cls).length ? [{ npc: n.id, job: 'train' }]
    : n.role === 'shop' && (weaponDeal(n) || dexDeals(town, n.id).length) ? [{ npc: n.id, job: 'trade' }] : [])

/**
 * Two townspeople, at random, in a random order: one of them its business here (a trainer or a trader, at random among those with
 * something for it), the other anyone else, heard out. With no business, any two.
 */
export const planTown = (town: TownId, present: (id: string) => boolean = () => true): Errand[] => {
  const pick = shuffle(business(town).filter(e => present(e.npc)))[0]
  const others = shuffle(townsfolk(town).filter(n => n.id !== pick?.npc && present(n.id))).map((n): Errand => ({ npc: n.id, job: 'chat' }))
  return shuffle(pick ? [pick, ...others.slice(0, 1)] : others.slice(0, 2))
}

/** A town with business for the run, the one the hero stands in first. */
const shopTown = (): TownId | '' => {
  const here = flow.node && NODE_BY_ID[flow.node]?.kind === 'town' ? (flow.node as TownId) : ''
  if (here && business(here).length) return here
  for (const id of Object.keys(TOWNS) as TownId[]) {
    if (isNodeOpen(id) && isNodeReachable(id) && business(id).length) return id
  }
  return ''
}

/** The first visit's free lesson (#156): the first school whose first skill he can take. */
const takeCampLesson = (): void => {
  lesson.camp = true
  try {
    for (const t of CAMP_LESSONS) {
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
    const read = Math.random() < SKIM ? span(500, 1300) : (READ_BASE_MS + Math.max(0, n) * READ_CHAR_MS) * span(0.8, 1.3)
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
  const want = errand?.job === 'train' ? 'train' : errand?.job === 'trade' ? 'trade' : ''
  const ask = want ? open.find(c => c.icon === want && !picked.has(c.id))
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
      if (farm === r.node) farm = ''
      falls = 0
      shopDue = true
    } else if (r.outcome !== 'victory') {
      falls++
      const i = ROUTE.indexOf(r.node)
      if (falls >= FALLS_BEFORE_FARM && i > 0) { farm = ROUTE[i - 1]!; falls = 0 }
    }
  }
  // He looks at what he got (and puts his points in) before going on.
  if (!ready(`results:${r.node}:${r.seconds}:${r.outcome}`, r.outcome === 'victory' ? 3000 : 3500, r.outcome === 'victory' ? 6500 : 8000)) return
  spendAll()
  if (r.outcome === 'victory') run(leaveResults())
  else if (farm && farm !== r.node) run(leaveResults())
  else if (r.bossRetry) run(retryBoss())
  else run(retryVisit())
}

/** At the trader's shelf: a weapon first, then the best Dexterity piece, one at a time, put on at once; then the window is closed. */
const driveShop = (): void => {
  if (!ready(`shop:${profile.inv.items.length}`, 1500, 3200)) return
  const n = flow.npc
  const town = flow.node && NODE_BY_ID[flow.node]?.kind === 'town' ? (flow.node as TownId) : ''
  const w = n ? weaponDeal(n) : null
  if (w && buyItem(w.id, w.off)) { equipItem(w.id, 'main'); return }
  const d = town && n ? dexDeals(town, n.id).find(x => x.slot !== 'main') : undefined
  if (d && buyItem(d.id, d.off)) { equipItem(d.id, d.slot); return }
  closeModal()
}

/** At the trainer's: one to three of what he teaches, picked at random, a little apart; then the window is closed. */
const driveTrainer = (): void => {
  if (!ready(`train:${learnedHere}`, 1800, 3800)) return
  const can = learnedHere < learnWant ? learnable(flow.trainerCls) : []
  const id = can[Math.floor(Math.random() * can.length)]
  if (id && learnSkill(id)) { learnedHere++; return }
  closeModal()
}

const driveModal = (): void => {
  const m = flow.modal
  switch (m) {
    case 'results': driveResults(); return
    case 'shop': if (errand?.job === 'trade') { driveShop(); return } break
    case 'trainer': if (errand?.job === 'train') { driveTrainer(); return } break
    case 'kingHoard': {
      if (!ready('hoard', 3000, 7000)) return
      const best = [...hoard.picks].sort((a, b) => dexOf(b.id) - dexOf(a.id))[0]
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
  if (giftChest(sim)) return
  botThink(sim)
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
  spendAll()
  if (!mapShown()) { waitKey = ''; return }
  const town = shopDue ? shopTown() : ''
  if (shopDue && !town) shopDue = false
  const next = town || nextOnRoad(wins, farm)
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

/** In a town: the two it picked, one after the other (walked up to, talked to); then the map. */
const driveTown = (): void => {
  spendAll()
  const town = flow.node as TownId
  const z = currentZone()
  const h = z?.sim.hero.unit
  if (!z || !h) return
  const unitOf = (id: string) => z.sim.units.find(x => x.npc === id && x.alive)
  if (errandTown !== town) {
    errandTown = town
    errands = planTown(town, id => !!unitOf(id))
    errandTries = 0
    townAt = Date.now()
    shopDue = false
  }
  if (errands.length && Date.now() - townAt > TOWN_MAX_MS) errands = []
  const next = errands[0]
  if (!next) { if (ready(`townMap:${town}`, 1500, 3500)) openMap(); return }
  const u = unitOf(next.npc)
  if (!u || errandTries >= 3) { errands.shift(); errandTries = 0; return }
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
  learnWant = 1 + Math.floor(Math.random() * 3)
  learnedHere = 0
  chatWant = next.job === 'chat' ? 1 + Math.floor(Math.random() * 2) : 0
  talkTo(next.npc)
}

const step = (): void => {
  if (busy || flow.loading || isAdShowing.value || introPlaying.value || heroChoice.open || chapterCard.n >= 0) { waitKey = ''; return }
  // A window first (one a conversation opened goes back to it as it closes).
  if (flow.modal) { driveModal(); return }
  if (talk.on) { driveTalk(); return }
  // A talk that is over: that errand is done. Asked for and not begun yet: a moment (its code may be loading), then asked again.
  if (errand) {
    if (!errandSeen && Date.now() - errandAt < 6000) return
    if (errandSeen && errands[0] === errand) { errands.shift(); errandTries = 0 }
    errand = null
  }
  if (flow.screen !== 'map') mapPick = ''
  if (flow.screen !== 'town') errandTown = ''
  if (flow.screen === 'zone') driveZone()
  else if (flow.screen === 'map') driveMap()
  else if (flow.screen === 'town') driveTown()
}
