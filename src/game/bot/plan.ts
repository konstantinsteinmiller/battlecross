import {
  buyCost, buyItem, buyManaPotion, buyPotionSlot, equipItem, errandStateOf, flagSet, hasFlag, herbCount, isNodeOpen, isNodeReachable, learnBlock, learnSkill,
  manaPotionCost, manaPotionRoom, owns, potionUpgradeCost, profile, rareShelf, setSlot, skillCost, slotOpen, spendPoint, totalAttrs, upgradeCost, upgradeItem
} from '../state/profile'
import { ITEMS, ITEM_BY_ID, type EquipSlot, type ItemDef, type ZoneId } from '../data/items'
import { CAMPAIGN_HARDER, NODE_BY_ID, TOWNS, ZONES, type NodeId, type NpcDef, type TownId } from '../data/zones'
import { SKILL_BY_ID, isPrestige, skillsOf, type ClassId, type SkillDef } from '../data/skills'
import type { Attr } from '../data/attributes'
import { itemScore } from '../data/upgrade'

/**
 * ─── What the training run wants next (roadmap #320) ─────────────────────────
 *
 * The bot's head, without its hands: every decision that is not made in the middle of a fight, read from the save as it stands
 * (never from "where the run began"), so it is right after a reload, a fall or a player's own hour in between. `autopilot.ts` carries
 * it out on the screen at a person's pace; `tests/game/botCampaign.test.ts` plays whole campaigns with it, without a screen.
 *
 * The tactics (owner, 2026-12-28): Dexterity in everything. Every skill of the Dexterity schools is learned, the Windrunner's found as
 * early as she can be; the next tier of Dexterity gear is bought as soon as his level allows it, the weapon before all else; no place
 * whose foes stand more than two levels above him; every chest he can reach.
 */

/** The dials, in one place: tuned over whole campaigns (`tests/game/botCampaign.test.ts`), the result in `src/game/bot/README.md`. */
export const POLICY = {
  /** Foes this many levels above him are fought; more, and he gains levels first. */
  gap: 2,
  /** …and this many in a place that is tougher than its levels say (the Frostlands, the Temple: `CAMPAIGN_HARDER`). */
  gapHard: 1,
  /** Falls at a place before he comes back a level stronger. */
  falls: 2,
  /** Shares of the free points: what is left over goes to Dexterity (lessons and gear bring all the Skill he needs). */
  end: 0.3,
  skl: 0,
  /** Points a lesson may ask outside Dexterity, as a share of all he ever got. */
  lesson: 0.35,
  /** The share of the free purse one upgrade of the weapon, and of another worn piece, may cost. */
  forgeMain: 0.35,
  forgeWorn: 0.12,
  /** A new weapon goes up to this before anything else is bought. */
  forgeFirst: 3
}

/** The story's road, first arc. The next place is the first not won yet. */
export const ARC: readonly ZoneId[] = ['plains', 'hollows', 'woods', 'outskirts', 'crags', 'mines', 'tundra', 'temple', 'citadel', 'peak', 'fortress']

/** The Dexterity schools of the first arc (the prestige ones open after it). */
export const DEX_SCHOOLS: readonly ClassId[] = ['windrunner', 'shadow', 'ironmonk']

/** The story's decisions, answered for what helps this build (an answer not open to him falls back to the first that is). */
export const ANSWERS: Readonly<Record<string, string>> = {
  // 420 coins at level 5: the next dagger.
  goblinKing: 'ransom',
  // The armourers of Oakhaven stay in business.
  siege: 'defend',
  core: 'destroy',
  // The Oracle's Hourglass: 25 of every attribute at level 18.
  oracle: 'slay',
  dragon: 'slay',
  throne: 'shatter',
  // Her teachers stay his teachers.
  banditChief: 'free'
}

const WIND_FLAG = 'foundWindrunner'
const WIND_ERRAND = 'windrunnerTest'
export const WIND_TEACHER = 'sbMasterWindrunner'
const WIND_HERB = 'swiftfern'
const WIND_HERBS = 2

// ─── The road ────────────────────────────────────────────────────────────────

/** The arc is told. */
export const arcDone = (): boolean => ARC.every(z => profile.world.cleared.includes(z))

/** The level he wants for a place: two under its weakest foes, or what his falls there asked for. */
export const levelFor = (zone: ZoneId, needs: Readonly<Record<string, number>> = {}): number =>
  Math.max(ZONES[zone].min - (CAMPAIGN_HARDER[zone] ? POLICY.gapHard : POLICY.gap), needs[zone] ?? 0)

/** The best place already won to gain a level in: the highest whose foes he matches, the one he has seen least of two alike. */
export const farmPlace = (): ZoneId | '' => {
  const won = ARC.filter(z => profile.world.cleared.includes(z) && ZONES[z].min <= profile.level + POLICY.gap)
  const top = won.slice(-2)
  if (top.length < 2) return top[0] ?? ''
  const visits = (z: string): number => profile.world.visits[z] ?? 0
  return visits(top[0]!) + 1 < visits(top[1]!) ? top[0]! : top[1]!
}

/** The place to play next ('' when the arc is done). `needs`: levels his falls asked for, by place. */
export const nextPlace = (needs: Readonly<Record<string, number>> = {}): NodeId | '' => {
  const goal = ARC.find(z => !profile.world.cleared.includes(z))
  if (!goal) return ''
  if (profile.level >= levelFor(goal, needs)) return goal
  return farmPlace() || goal
}

// ─── Points ──────────────────────────────────────────────────────────────────

/** Does this skill belong to the build? All of a Dexterity school, and whatever else draws on Dexterity. */
export const suits = (id: string): boolean => {
  const s = SKILL_BY_ID[id]
  return !!s && (s.scales === 'dex' || DEX_SCHOOLS.includes(s.cls))
}

/** The lessons of his schools still to learn in this arc. */
const lessons = (): SkillDef[] =>
  DEX_SCHOOLS.flatMap(c => skillsOf(c)).filter(s => !s.endgame && !s.capstone && !isPrestige(s.cls) && !profile.hero.learned.includes(s.id))

/** Every free point spent: what the next lessons ask first, then the build's shares. */
export const spendPoints = (): void => {
  const base = profile.hero.attrs
  const start = 5
  for (let guard = 0; profile.hero.points > 0 && guard < 400; guard++) {
    const all = totalAttrs()
    const spent = (a: Attr): number => Math.max(0, base[a] - start)
    const total = profile.hero.points + (Object.keys(base) as Attr[]).reduce((n, a) => n + spent(a), 0)
    // The cheapest lesson of his level that only wants points: what it asks, Dexterity or not.
    const off = total - profile.hero.points - spent('dex')
    let ask: Attr | '' = ''
    let least = Infinity
    for (const s of lessons()) {
      if (s.level > profile.level) continue
      let miss = 0
      let first: Attr | '' = ''
      for (const [k, v] of Object.entries(s.req) as [Attr, number][]) if (all[k] < v) { miss += v - all[k]; first ||= k }
      if (first && miss < least && (first === 'dex' || off < total * POLICY.lesson)) { least = miss; ask = first }
    }
    const to: Attr = ask || (spent('end') < total * POLICY.end ? 'end' : spent('skl') < total * POLICY.skl ? 'skl' : 'dex')
    if (!spendPoint(to, 1)) return
  }
}

// ─── What he wears ───────────────────────────────────────────────────────────

/** What each attribute is worth to this build: Dexterity first, then what keeps it alive and makes its criticals count. */
const BUILD = { str: 0.15, dex: 1, int: 0.15, end: 0.55, skl: 0.5, cha: 0.1 } as const

/** A piece's worth to the build, as it is upgraded; a weapon whose blow draws on something else is worth nothing beside one that does not. */
export const worth = (it: ItemDef | undefined): number =>
  it ? itemScore(it, BUILD, profile.inv.upgrades[it.id] ?? 0) + (it.weapon?.scale === 'dex' ? 1000 : 0) : 0

const strikes = (s: SkillDef): number => Math.max(1, s.p.strikes ?? 1, s.p.volleys ?? 1, s.p.hits ?? 1, s.p.shots ?? 1)
/** An active skill's worth in a slot: the damage it deals a second of its cooldown, an area counted more. */
const punch = (s: SkillDef): number => ((s.p.dmg ?? 30) * Math.min(strikes(s), s.p.volleys ? 1 : 12) * (s.radius ? 1.5 : 1)) / (s.cd + s.cast + 1)

let dressed = ''
/** Forget what was compared last (a new run). */
export const undress = (): void => { dressed = '' }

/** The best of the bag put on, and the best skills of the build in the slots that are open; again only when something changed. */
export const dressUp = (): void => {
  const inv = profile.inv
  const hero = profile.hero
  const key = `${profile.level}|${inv.items.length}|${hero.learned.length}|${Object.values(hero.attrs).join()}|${Object.values(inv.upgrades).join()}`
  if (key === dressed) return
  dressed = key
  for (const slot of new Set(inv.items.map(id => ITEM_BY_ID[id]?.slot))) {
    if (!slot) continue
    const best = inv.items.map(id => ITEM_BY_ID[id]).filter((i): i is ItemDef => i?.slot === slot).sort((a, b) => worth(b) - worth(a))
    if (slot !== 'trinket') { if (best[0] && inv.equipped[slot] !== best[0].id) equipItem(best[0].id, slot); continue }
    const two = best.slice(0, 2).map(i => i.id)
    for (const id of two) {
      if (inv.equipped.trinket1 === id || inv.equipped.trinket2 === id) continue
      equipItem(id, two.includes(inv.equipped.trinket1 ?? '') ? 'trinket2' : 'trinket1')
    }
  }
  for (const kind of ['active', 'passive'] as const) {
    const slots = hero[kind]
    const open = slots.map((_, i) => i).filter(i => slotOpen(kind, i))
    const want = hero.learned.filter(id => SKILL_BY_ID[id]?.kind === kind && suits(id))
      .sort((a, b) => (kind === 'active' ? punch(SKILL_BY_ID[b]!) - punch(SKILL_BY_ID[a]!) : SKILL_BY_ID[b]!.level - SKILL_BY_ID[a]!.level)).slice(0, open.length)
    for (const id of want) {
      if (slots.includes(id)) continue
      const at = open.find(i => !slots[i]) ?? open.find(i => !suits(slots[i]!)) ?? open.find(i => !want.includes(slots[i]!))
      if (at !== undefined) setSlot(kind, at, id)
    }
  }
}

// ─── The shops ───────────────────────────────────────────────────────────────

/** Somebody who is there today, and does business with him (a hidden one only once found). */
const here = (n: NpcDef, flags: ReadonlySet<string>): boolean =>
  (!n.needs || n.needs.every(f => flags.has(f))) && !(n.not ?? []).some(f => flags.has(f)) && (!n.secret || flags.has(n.secret))
export const townsfolk = (town: TownId): NpcDef[] => { const flags = flagSet(); return (TOWNS[town]?.npcs ?? []).filter(n => here(n, flags)) }

/** What a trader's shelf holds, the rare finds of the day with it. */
const shelf = (n: NpcDef): ItemDef[] => {
  const s = n.stock
  if (!s) return []
  if (s.only) return s.only.map(id => ITEM_BY_ID[id]).filter((i): i is ItemDef => !!i)
  const rare = rareShelf(n.id, s).map(id => ITEM_BY_ID[id]).filter((i): i is ItemDef => !!i)
  return [...ITEMS.filter(i => i.tier < 6 && s.tiers.includes(i.tier) && s.slots.includes(i.slot)), ...rare]
}

export interface Deal { id: string; off: number; gain: number; slot: EquipSlot; npc: string; cost: number }

/** The slot a piece would go into, and what is worn there. */
const rival = (it: ItemDef): { slot: EquipSlot; worn: ItemDef | undefined } => {
  const eq = profile.inv.equipped
  const at = (s: EquipSlot): ItemDef | undefined => ITEM_BY_ID[eq[s] ?? '']
  if (it.slot !== 'trinket') return { slot: it.slot, worn: at(it.slot) }
  return worth(at('trinket1')) <= worth(at('trinket2')) ? { slot: 'trinket1', worn: at('trinket1') } : { slot: 'trinket2', worn: at('trinket2') }
}

/** What a trader sells that beats what he wears (a weapon only if its blow draws on Dexterity), the biggest gain first; `purse`: what it may cost. */
export const deals = (n: NpcDef, purse = profile.gold): Deal[] => {
  const off = n.discount ?? 0
  const out: Deal[] = []
  if (n.role !== 'shop') return out
  for (const it of shelf(n)) {
    if (owns(it.id) || it.level > profile.level || (it.slot === 'main' && it.weapon?.scale !== 'dex')) continue
    const cost = buyCost(it.id, off)
    const r = rival(it)
    const gain = worth(it) - worth(r.worn)
    if (cost <= purse && gain > 0) out.push({ id: it.id, off, gain, slot: r.slot, npc: n.id, cost })
  }
  return out.sort((a, b) => Number(b.slot === 'main') - Number(a.slot === 'main') || b.gain - a.gain)
}

const openTowns = (): TownId[] => (Object.keys(TOWNS) as TownId[]).filter(id => isNodeOpen(id) && isNodeReachable(id))

/** What he keeps back: the price of the best weapon of his level some open town sells and he cannot pay yet. */
export const reserve = (): number => {
  let best: Deal | null = null
  for (const t of openTowns()) for (const n of townsfolk(t)) for (const d of deals(n, Infinity)) if (d.slot === 'main' && (!best || d.gain > best.gain)) best = d
  return best?.cost ?? 0
}
/** What he may spend on everything but the weapon. */
export const freeGold = (): number => Math.max(0, profile.gold - reserve())

/** The next thing to buy from this trader: the weapon out of the whole purse, the rest out of what is free. */
export const nextDeal = (n: NpcDef): Deal | null => {
  const free = freeGold()
  return deals(n).find(d => d.slot === 'main' || d.cost <= free) ?? null
}
export const buyDeal = (d: Deal): boolean => buyItem(d.id, d.off) && equipItem(d.id, d.slot) !== null

/** What this school would teach him now that suits the build, and that he can spare the coins for: the highest first. */
export const learnable = (cls: string): string[] => {
  const free = freeGold()
  return skillsOf(cls as ClassId).filter(s => suits(s.id) && learnBlock(s.id) === '' && skillCost(s.id) <= free).sort((a, b) => b.level - a.level).map(s => s.id)
}
export const learnNext = (cls: string): boolean => { const id = learnable(cls)[0]; return !!id && learnSkill(id) }

/** One more flask on the belt, or a mana potion, at the healer's: what the free purse allows. */
export const healerWants = (): '' | 'slot' | 'mana' => {
  const slot = potionUpgradeCost()
  if (slot > 0 && slot <= freeGold()) return 'slot'
  return manaPotionRoom() > 0 && manaPotionCost() <= freeGold() * 0.1 ? 'mana' : ''
}
export const healerBuy = (): boolean => { const w = healerWants(); return w === 'slot' ? buyPotionSlot() : w === 'mana' ? buyManaPotion() : false }

/** The worn piece to upgrade next in town ('' for none): the weapon first, then the cheapest of the rest, never out of a big share of the purse. */
export const forgeNext = (): string => {
  const free = freeGold()
  const eq = profile.inv.equipped
  const main = eq.main ?? ''
  if (ITEM_BY_ID[main]?.weapon?.scale === 'dex') { const c = upgradeCost(main); if (c > 0 && c <= free * POLICY.forgeMain) return main }
  let best = ''
  let bc = free * POLICY.forgeWorn
  for (const [slot, id] of Object.entries(eq)) {
    if (slot === 'main' || !id) continue
    const c = upgradeCost(id)
    if (c > 0 && c <= bc) { best = id; bc = c }
  }
  return best
}
/** Is a walk to a town worth it for the smith alone: the weapon young, and coins for a few levels at once? */
const forgeTrip = (): boolean => {
  const main = profile.inv.equipped.main ?? ''
  return ITEM_BY_ID[main]?.weapon?.scale === 'dex' && (profile.inv.upgrades[main] ?? 0) < 10 && upgradeCost(main) > 0 && upgradeCost(main) <= freeGold() * 0.15
}
/** The new weapon's first levels, before the lessons and the rest of the gear. */
export const youngBlade = (): string => {
  const main = profile.inv.equipped.main ?? ''
  return ITEM_BY_ID[main]?.weapon?.scale === 'dex' && (profile.inv.upgrades[main] ?? 0) < POLICY.forgeFirst && upgradeCost(main) > 0 && upgradeCost(main) <= freeGold() * POLICY.forgeMain ? main : ''
}
export const forgeYoung = (): boolean => { const id = youngBlade(); return !!id && upgradeItem(id) }
export const forgeOne = (): boolean => { const id = forgeNext(); return !!id && upgradeItem(id) }

// ─── The Windrunner ──────────────────────────────────────────────────────────

/** Her school is found (at the Hollows' way in, or by her test in Silverbridge). */
export const windFound = (): boolean => hasFlag(WIND_FLAG)
/** Is there something to talk to her about in Silverbridge: her test to take, or to hand in? */
export const windTalk = (): boolean => {
  if (windFound() || !isNodeOpen('silverbridge')) return false
  const s = errandStateOf(WIND_ERRAND)
  return s === 'none' || s === 'ready'
}
/** A herb he still looks for on the way (her test asks two). */
export const wantedHerb = (): string => (!windFound() && errandStateOf(WIND_ERRAND) === 'active' && herbCount(WIND_HERB) < WIND_HERBS ? WIND_HERB : '')

// ─── A town ──────────────────────────────────────────────────────────────────

export type Job = 'trade' | 'train' | 'heal' | 'wind'
export interface Business { npc: string; job: Job; /** Lower comes first. */ rank: number }

/** What this town offers him now, in the order he does it: the weapon, her test, the lessons, the gear, the belt. */
export const business = (town: TownId, present: (npc: string) => boolean = () => true): Business[] => {
  const out: Business[] = []
  if (town === 'silverbridge' && windTalk() && present(WIND_TEACHER)) out.push({ npc: WIND_TEACHER, job: 'wind', rank: 1 })
  for (const n of townsfolk(town)) {
    if (!present(n.id)) continue
    if (n.role === 'trainer' && n.cls && learnable(n.cls).length) out.push({ npc: n.id, job: 'train', rank: 2 + DEX_SCHOOLS.indexOf(n.cls) * 0.1 })
    else if (n.role === 'shop') { const d = nextDeal(n); if (d) out.push({ npc: n.id, job: 'trade', rank: d.slot === 'main' ? 0 : 3 }) }
    else if (n.role === 'healer' && healerWants()) out.push({ npc: n.id, job: 'heal', rank: healerWants() === 'slot' ? 2.5 : 5 })
  }
  // One teacher a school: the first of them.
  const seen = new Set<string>()
  return out.sort((a, b) => a.rank - b.rank).filter((e) => {
    if (e.job !== 'train') return true
    const c = TOWNS[town].npcs.find(n => n.id === e.npc)!.cls!
    return !seen.has(c) && !!seen.add(c)
  })
}

/** A town worth the walk ('' for none): the one with the most urgent business for him (a mana potion alone is none), of two alike the nearer; else the nearest smith for the weapon. `seen`: towns already gone
 *  through since the last level, whatever is still open there (business that came to nothing must never send him back and forth). */
export const shopTown = (at: string, seen: ReadonlySet<string> = new Set()): TownId | '' => {
  const from = NODE_BY_ID[at]?.at
  const far = (t: TownId): number => { const to = NODE_BY_ID[t]!.at; return from ? Math.hypot(to[0] - from[0], to[1] - from[1]) : 0 }
  const towns = openTowns().filter(t => !seen.has(t)).sort((a, b) => far(a) - far(b))
  let best: TownId | '' = ''
  let rank = Infinity
  for (const t of towns) {
    const r = business(t).find(b => b.job !== 'heal' || healerWants() === 'slot')?.rank ?? Infinity
    // (Schools and errands of one kind differ by tenths: not worth a longer walk.)
    if (Math.floor(r) < rank) { rank = Math.floor(r); best = t }
  }
  return best || (forgeTrip() ? towns[0] ?? '' : '')
}

export const isTown = (id: string | null | undefined): id is TownId => !!id && NODE_BY_ID[id]?.kind === 'town'
