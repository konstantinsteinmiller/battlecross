import { coinMulFor } from '../data/difficulty'
import { maybeMimic } from './mimic'
import { BEAR_RING, FIRST_BLADE, FIRST_HAT, ITEM_BY_ID, sellValue, type ZoneId } from '../data/items'
import { freeCaptives } from './cages'
import {
  POTION_BELT_MAX, POTION_HEAL, ZONE_LOOT, finaleGold, manaPotionGold, secretGold, type ChestTable, type ChestTier
} from '../data/loot'
import { face, setGoal, stop } from './actors'
import { grantXp, heal } from './combat'
import { firstXpGift } from './firstXp'
import { xpToNext } from '../data/progression'
import { CART_ARCHER } from '../data/altTutorial'
import { SOLID_SEALED, setCellBit } from './grid'
import { mulberry32, type Rng } from './rng'
import { spawnEnemy } from './spawn'
import { SIDE_GROUP, newAction, type ChestState, type GroupState, type LootDraw, type Sim } from './world'
import type { ZonePlan } from './zoneGen'
import { prizeOf } from '../gamble'

/**
 * ─── Things to do besides fighting (roadmap #54–#56) ─────────────────────────
 *
 * Chests the hero walks up to and opens, the side packs that guard some of
 * them, pressure plates stepped on in the order a carved stone shows, and the
 * hidden passage a solved puzzle opens.
 *
 * What a chest holds is decided when the visit begins, from the visit's seed
 * on a stream of its own: the fight's dice (`sim.rng`) are never touched, so a
 * chest changes nothing about how a seed's battles play out.
 */

/** The hero opens a chest from this far (centre to centre). */
export const CHEST_REACH = 2.15
/** The prompt offers a chest this near. */
export const CHEST_NEAR = 3.4
/** Seconds the lid takes. */
/** (It was 0.55: "a very quick, very hard to read click event", owner 2026-12-14. The lid takes its time now, and the light under it grows.) */
export const OPEN_TIME = 0.95
/** A plate is stepped on within this of its centre. */
export const PLATE_R = 0.62
/** A side pack only notices a hero who comes this close (or strikes it). */
export const SIDE_AGGRO = 6
/** …and gives up the chase this far from where it stood. */
export const SIDE_LEASH = 13
/** Leaving a won zone: the beat before the result screen, and a longer one
 *  when the finale's chest is opened on the way out (its loot is seen). */
export const LEAVE_BEAT = 0.25
export const FINALE_BEAT = 1.3

const LOOT_SALT = 0x2c1b3c6d
const SIDE_SALT = 0x71d3a4f9

/** Where a chest's loot lands: in front of it, on the hero's side (roadmap #78).
 *  The chest's own cell is solid, so a beam or a pile drawn at its centre reads
 *  as treasure stuck inside a box the hero cannot reach. */
export const SPILL = 0.75
export const spillOf = (c: ChestState): { x: number; z: number } =>
  ({ x: c.x + (c.sx - c.x) * SPILL, z: c.z + (c.sz - c.z) * SPILL })

/** The save key of a one-time chest. */
export const specialKey = (zone: string, role: string): string => zone + ':' + role

/** Draw a chest's contents from its tier's table. Pure: same stream, same chest. */
export const rollChest = (table: ChestTable, rng: Rng): LootDraw[] => {
  const out: LootDraw[] = []
  const goldOf = (): number => {
    const e = table.entries.find(x => x.kind === 'gold')
    const [lo, hi] = e?.gold ?? [1, 1]
    return lo + Math.floor(rng() * (hi - lo + 1))
  }
  let total = 0
  for (const e of table.entries) total += e.w
  let items = 0
  for (let d = 0; d < table.draws; d++) {
    // The first draw is always coins: no chest is "just a potion".
    let kind: LootDraw['kind'] = 'gold'
    let r = rng() * total
    if (d > 0) {
      for (const e of table.entries) {
        r -= e.w
        if (r <= 0) { kind = e.kind; break }
      }
    }
    if (kind === 'item' && items >= table.maxItems) kind = 'gold'
    if (kind === 'item') items++
    out.push({ kind, gold: kind === 'gold' ? goldOf() : 0, u: rng(), item: '' })
  }
  return out
}

/** Why a chest cannot be opened right now ('' = it can). */
export const chestLock = (sim: Sim, c: ChestState): '' | 'guard' | 'finale' | 'gone' | 'key' => {
  if (c.state !== 'closed') return 'gone'
  // The intro film's gold chest (owner, 2026-12-15): there to be seen, the promise of loot to come; nothing to open.
  if (c.role === 'teaser') return 'gone'
  // Its people were sold to the Syndicate (#286): an empty cage, nothing to open.
  if (c.role === 'cage' && sim.camp?.offer === 'sold') return 'gone'
  // The first visit's camp (#156): its cage opens once the boss is down.
  if (c.role === 'cage' && sim.camp && sim.ended !== 'victory') return 'finale'
  // A cage (#100): its key first.
  if (c.role === 'cage' && !sim.cageKey?.taken) return 'key'
  // The Goblin King's prisoners (#269): the key he drops.
  if (c.role === 'kingCage' && !sim.kingKey?.taken) return 'key'
  if (c.role === 'finale' && sim.ended !== 'victory') return 'finale'
  if (c.guard >= 0 && !sim.sideGroups[c.guard]?.cleared) return 'guard'
  return ''
}

/** The chest under a ground point (a tap), if one is in view. */
export const pickChest = (sim: Sim, x: number, z: number, pad: number): ChestState | undefined => {
  let best: ChestState | undefined
  let bd = 0.75 + pad
  for (const c of sim.chests) {
    if (c.state !== 'closed') continue
    const d = Math.hypot(c.x - x, c.z - z)
    if (d < bd) { bd = d; best = c }
  }
  return best
}

/** The closed chest nearest the hero within `maxDist` that he could open now. */
export const nearChest = (sim: Sim, maxDist = CHEST_NEAR): ChestState | undefined => {
  const u = sim.hero.unit
  let best: ChestState | undefined
  let bd = maxDist
  for (const c of sim.chests) {
    if (chestLock(sim, c)) continue
    const d = Math.hypot(c.x - u.x, c.z - u.z)
    if (d < bd) { bd = d; best = c }
  }
  return best
}

/** Send the hero to a chest. A guarded or sealed one says so instead. */
export const orderOpen = (sim: Sim, id: number): boolean => {
  const c = sim.chests[id]
  const h = sim.hero
  if (!c || !h.unit.alive) return false
  const lock = chestLock(sim, c)
  if (lock === 'gone') return false
  if (lock) {
    sim.emit({ t: 'chest', id: c.id, x: c.x, z: c.z, state: 'locked', why: lock })
    return false
  }
  h.order.kind = 'chest'
  h.order.targetId = id
  h.order.x = c.sx
  h.order.z = c.sz
  h.queued = null
  h.unit.targetId = 0
  h.unit.repathT = 0
  return true
}

/** A health potion found at (x, z): into the belt, or drunk on the spot when the belt is full. `chest`: the chest it came out of. */
export const givePotion = (sim: Sim, x: number, z: number, chest?: number): void => {
  const h = sim.hero
  if (h.potions < POTION_BELT_MAX) {
    h.potions++
    h.potionsMax = Math.max(h.potionsMax, h.potions)
    sim.emit({ t: 'pickup', what: 'potion', x, z, chest })
  } else {
    heal(sim, h.unit, h.unit.s.maxHp * POTION_HEAL)
    sim.emit({ t: 'pickup', what: 'heal', x, z, chest })
  }
}

/** The hero has reached the chest: the lid starts to lift. */
export const beginOpen = (sim: Sim, c: ChestState): void => {
  const h = sim.hero
  const u = h.unit
  stop(u)
  face(u, c.x, c.z)
  u.action = newAction(u, 'open', OPEN_TIME, OPEN_TIME + 0.2, 0, c.x, c.z)
  u.anim = 'cast'
  u.animT = 0
  u.animStyle = 0
  h.opening = c.id
  c.state = 'opening'
  sim.emit({ t: 'chest', id: c.id, x: c.x, z: c.z, state: 'opening' })
}

/** The hero was called away with the lid half up: the chest waits, closed. */
export const cancelOpen = (sim: Sim): void => {
  const h = sim.hero
  const c = sim.chests[h.opening]
  h.opening = -1
  if (h.unit.action?.id === 'open') h.unit.action = null
  if (!c || c.state !== 'opening') return
  c.state = 'closed'
  sim.emit({ t: 'chest', id: c.id, x: c.x, z: c.z, state: 'closed' })
}

/** Hand over what a chest holds. */
export const openChest = (sim: Sim, c: ChestState): void => {
  if (c.state === 'open' || c.state === 'hidden') return
  const h = sim.hero
  const u = h.unit
  c.state = 'open'
  c.openedAt = sim.time
  h.chests++
  if (h.opening === c.id) h.opening = -1
  if (c.special) sim.specialOpened.push(c.special)
  sim.emit({ t: 'chest', id: c.id, x: c.x, z: c.z, state: 'open' })
  if (c.role === 'cage' || c.role === 'kingCage') {
    freeCaptives(sim, c)
    // Freeing people is worth experience, paid at once (about an eighth of the bar).
    grantXp(sim, Math.round(xpToNext(sim.hero.level) * 0.12))
  }
  const at = spillOf(c)
  const pool = c.role === 'finale' ? sim.dropTable.chest.concat(sim.dropTable.mob) : sim.invaded && sim.dropTable.infernal?.length ? sim.dropTable.infernal : ZONE_LOOT[sim.zone as ZoneId]?.items ?? []
  // Every pile in the chest is one purse (and one number over it).
  let gold = 0
  for (const d of c.loot) {
    if (d.kind === 'gold') gold += d.gold
    else if (d.kind === 'item') {
      let id = d.item
      if (!id) {
        // Something the hero does not have yet, if the zone still has one.
        const fresh = pool.filter(i => !sim.owned.has(i) && !h.items.includes(i))
        const from = fresh.length ? fresh : c.role === 'finale' ? [] : pool
        id = from[Math.min(from.length - 1, Math.floor(d.u * from.length))] ?? ''
      } else if (sim.owned.has(id) || h.items.includes(id)) id = ''
      if (!id) continue
      if (sim.owned.has(id) || h.items.includes(id)) {
        // The zone has nothing new left: the copy is worth its sale price, and
        // is never announced as a find the bag will not hold.
        gold += sellValue(ITEM_BY_ID[id]!)
        continue
      }
      h.items.push(id)
      sim.emit({ t: 'loot', x: at.x, z: at.z, gold: 0, item: id, chest: c.id })
    } else if (d.kind === 'potion') {
      givePotion(sim, at.x, at.z, c.id)
    } else if (h.manaPotions < h.manaPotionsMax) {
      // Into the stock: his to drink when he chooses, this visit or a later one.
      h.manaPotions++
      sim.emit({ t: 'pickup', what: 'mana', x: at.x, z: at.z, chest: c.id })
    } else {
      // No room for it: a little gold instead, like a second copy of an item.
      gold += manaPotionGold(sim.level)
    }
  }
  if (gold > 0) {
    gold = Math.round(gold * coinMulFor(sim.difficulty))
    h.gold += gold
    sim.emit({ t: 'loot', x: at.x, z: at.z, gold, item: '', chest: c.id })
  }
}

/** The lid is up (the hero's `open` action landed). */
export const finishOpen = (sim: Sim): void => {
  const c = sim.chests[sim.hero.opening]
  sim.hero.opening = -1
  // A chest that was a mimic springs alive instead of paying (#225).
  if (c && c.state === 'opening' && !maybeMimic(sim, c)) openChest(sim, c)
}

/** A hidden passage opens, for the rest of the visit. */
export const openDoor = (sim: Sim, id: number): void => {
  const d = sim.doors[id]
  if (!d || d.open) return
  d.open = true
  const g = sim.grid
  for (const k of d.cells) {
    const i = k % g.w
    setCellBit(g, i, (k - i) / g.w, SOLID_SEALED, false)
  }
  sim.emit({ t: 'door', id, cells: d.cells, x: d.x, z: d.z })
  for (const c of sim.chests) {
    if (c.door !== id || c.state !== 'hidden') continue
    c.state = 'closed'
    sim.emit({ t: 'chest', id: c.id, x: c.x, z: c.z, state: 'reveal' })
  }
  // A way that was not there a moment ago: everyone walking looks again.
  for (const u of sim.units) if (u.alive && u.hasGoal) setGoal(sim, u, u.goalX, u.goalZ)
}

/** Pressure plates: only the hero's own feet count. */
export const stepPlates = (sim: Sim): void => {
  const p = sim.puzzle
  if (!p || !sim.plates.length) return
  const u = sim.hero.unit
  for (const pl of sim.plates) {
    const on = u.alive && Math.hypot(pl.x - u.x, pl.z - u.z) <= PLATE_R
    if (on === pl.down) continue
    pl.down = on
    // Stepping off does nothing; nor does anything once it is solved, and a
    // plate that is already lit is simply walked over.
    if (!on || p.solved || pl.lit) continue
    if (p.order[p.step] === pl.id) {
      pl.lit = true
      p.step++
      p.solved = p.step >= p.order.length
      sim.emit({ t: 'plate', id: pl.id, x: pl.x, z: pl.z, ok: true, step: p.step, solved: p.solved })
      if (p.solved) {
        openDoor(sim, p.door)
        // Solving the puzzle is worth experience: a fifth of the bar to the next level.
        grantXp(sim, firstXpGift(sim, Math.round(xpToNext(sim.hero.level) / 5)))
      }
      continue
    }
    // Out of turn: every plate goes dark, with no other punishment. If this
    // one happens to be the first of the order, it counts as the new start.
    for (const q of sim.plates) q.lit = false
    p.step = 0
    if (p.order[0] === pl.id) {
      pl.lit = true
      p.step = 1
    }
    sim.emit({ t: 'plate', id: pl.id, x: pl.x, z: pl.z, ok: p.step === 1, step: p.step, solved: false })
  }
}

/**
 * Put a plan's chests, plates, doors and side packs into the world.
 * `opened`: the one-time chests this save has already emptied.
 */
export const populateFeatures = (sim: Sim, plan: ZonePlan, zone: ZoneId, opened: Iterable<string> = []): void => {
  const done = new Set(opened)
  const loot = ZONE_LOOT[zone]
  sim.doors = plan.doors.map(d => ({ id: d.id, cells: d.cells, x: d.x, z: d.z, open: false }))
  sim.plates = plan.plates.map(p => ({ id: p.id, x: p.x, z: p.z, symbol: p.symbol, lit: false, down: false }))
  sim.puzzle = plan.puzzle ? { order: plan.puzzle.order.slice(), step: 0, solved: false, door: plan.puzzle.door } : null

  // Side packs spawn on a stream of their own (a spawn rolls a facing and a
  // first swing): the main fights' dice stay where they were.
  sim.withStream(mulberry32((sim.seed ^ SIDE_SALT) >>> 0), () => plan.optionalPacks.forEach((p, n) => {
    const id = SIDE_GROUP + n
    // A branch boss wakes like a boss (its sting, its plate) but decides nothing.
    const group: GroupState = { id, x: p.x, z: p.z, members: [], awake: false, cleared: false, finale: false, boss: p.boss ?? '', optional: true, champion: p.champion, ...(p.post ? { post: true } : {}), ...(p.gorge ? { gorge: true } : {}), ...(p.walkWake !== undefined ? { walkWake: p.walkWake } : {}) }
    sim.sideGroups.push(group)
    p.kinds.forEach((kind, k) => {
      const a = (k / Math.max(1, p.kinds.length)) * Math.PI * 2
      const d = k === 0 ? 0 : 1.6
      const u = spawnEnemy(sim, kind, p.x + Math.cos(a) * d, p.z + Math.sin(a) * d, id, null, p.levelOffset)
      if (!u) return
      u.facing = 0
      // At his post: he shoots from where he stands.
      if (p.post) { u.s.moveSpeed = 0; u.rooted = true; u.overDoors = true; u.s.atkRange = Math.max(u.s.atkRange, CART_ARCHER.range) }
      if (p.champion) u.champion = true
      group.members.push(u.id)
    })
  }))

  sim.branches = plan.branches.map(b => {
    const f = plan.forks.find(x => x.branch === b.id)
    return {
      id: b.id, kind: b.kind, from: b.from, to: b.to, x: b.x, z: b.z, way: b.way,
      group: SIDE_GROUP + b.pack, chest: b.chest >= 0 ? plan.chests[b.chest]?.id ?? -1 : -1, fork: f ? { x: f.x, z: f.z } : null
    }
  })

  for (const c of plan.chests) {
    const rng = mulberry32(((sim.seed ^ LOOT_SALT) + Math.imul(c.id + 1, 0x9e3779b1)) >>> 0)
    let special = ''
    let tier: ChestTier = c.tier
    let draws: LootDraw[]
    if (c.role === 'finale') {
      // What the finale always paid: a piece of the zone the hero lacks, and its purse.
      draws = [{ kind: 'item', gold: 0, u: rng(), item: '' }, { kind: 'gold', gold: finaleGold(sim.level), u: 0, item: '' }]
    } else if (c.role === 'secret' || c.role === 'puzzle') {
      const key = specialKey(zone, c.role)
      if (done.has(key)) {
        // Emptied on an earlier visit: an ordinary chest stands in its place.
        tier = 'iron'
        draws = rollChest(loot.tables.iron, rng)
      } else {
        special = key
        draws = rollChest(loot.tables.gold, rng)
        if (c.role === 'secret') {
          draws = [{ kind: 'gold', gold: secretGold(sim.level), u: 0, item: '' }]
          const ring = sim.dropTable.secret[0]
          if (ring) draws.push({ kind: 'item', gold: 0, u: 0, item: ring })
        } else if (plan.dummy && !sim.owned.has(FIRST_BLADE)) {
          // The first level has no first chest since 2026-12-17 (owner: chests are found, not pointed at); its glyph chest, the
          // first ordinary one on the way, holds the Sunford blade the old one held.
          draws = [{ kind: 'item', gold: 0, u: 0, item: FIRST_BLADE }, ...draws.filter(d => d.kind === 'gold')]
        } else if (!draws.some(d => d.kind === 'item')) {
          // A solved puzzle always pays in equipment the first time.
          draws.push({ kind: 'item', gold: 0, u: rng(), item: '' })
        }
      }
    } else if (c.role === 'kingCage') {
      // The King's prisoners (#269): the people and a purse; what freeing them sets is saved at once (`zoneMode`).
      draws = [{ kind: 'gold', gold: Math.round(secretGold(sim.level) * 0.5), u: 0, item: '' }]
    } else if (c.role === 'cage') {
      // A cage (#100): nothing in it but the people, and their thanks. The
      // first visit's camp (#156) is its own key: it frees no cage's captive.
      special = specialKey(zone, plan.camp ? 'camp' : c.role)
      draws = [{ kind: 'gold', gold: Math.round(secretGold(sim.level) * 0.5), u: 0, item: '' }]
    } else if (c.role === 'treasure') {
      // The treasure map's chest (#89): a fat purse and an Epic not owned yet.
      special = specialKey(zone, c.role)
      draws = [{ kind: 'gold', gold: secretGold(sim.level) * 3, u: 0, item: '' }]
      const prize = prizeOf(4, sim.owned, (sim.seed ^ LOOT_SALT) >>> 0)
      if (prize) draws.push({ kind: 'item', gold: 0, u: 0, item: prize.id })
    } else if (c.role === 'tutorial' && !sim.owned.has(FIRST_BLADE)) {
      // The first chest (#277): a blade that goes on at once (`zoneMode`), and a little purse. The first level has no chest of
      // its own for it since 2026-12-17: the first common chest the hero finds there holds it.
      draws = [{ kind: 'item', gold: 0, u: 0, item: FIRST_BLADE }, ...rollChest(loot.tables[c.tier], rng).filter(d => d.kind === 'gold')]
    } else if (c.role === 'den' && !sim.owned.has(FIRST_HAT)) {
      // The den's golden chest (owner, 2026-12-12): a mage's hat that goes on at once (`zoneMode`), and its purse.
      draws = [{ kind: 'item', gold: 0, u: 0, item: FIRST_HAT }, ...rollChest(loot.tables[c.tier], rng).filter(d => d.kind === 'gold')]
    } else if (c.role === 'bear') {
      // The sleeping bear's golden chest (owner, 2026-12-16): its ring, once; its purse.
      draws = [...(sim.owned.has(BEAR_RING) ? [] : [{ kind: 'item' as const, gold: 0, u: 0, item: BEAR_RING }]), ...rollChest(loot.tables[c.tier], rng).filter(d => d.kind === 'gold')]
    } else if (c.role === 'stash') {
      // The den's silver chest (owner, 2026-12-16): a common piece of the place's chests the hero has not got yet, and a purse.
      const common = sim.dropTable.chest.filter(id => ITEM_BY_ID[id]?.tier === 1 && !sim.owned.has(id))
      const pick = common.length ? common[Math.floor(rng() * common.length)]! : ''
      draws = [...(pick ? [{ kind: 'item' as const, gold: 0, u: 0, item: pick }] : []), ...rollChest(loot.tables[c.tier], rng).filter(d => d.kind === 'gold')]
    } else draws = rollChest(loot.tables[c.tier], rng)
    sim.chests.push({
      id: c.id, x: c.x, z: c.z, sx: c.sx, sz: c.sz, tier, role: c.role, state: c.door >= 0 ? 'hidden' : 'closed',
      door: c.door, guard: c.guard, loot: draws, special, openedAt: 0
    })
  }
}
