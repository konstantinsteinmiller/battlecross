import { coinMulFor } from '../data/difficulty'
import { markRusher, stepRush } from './rush'
import { armThief, stepThief } from './thief'
import { ARENA_WAVES, ZONES } from '../data/zones'
import { milestoneAt, prizeOpen } from '../data/arena'
import { CELL } from './grid'
import { armGate } from './gate'
import { WEB_TRAIL_SLOW } from './bosses/brood'
import { itemsOfZone, type ZoneId } from '../data/items'
import { ENEMY_BY_ID } from '../data/enemies'
import { FINALE_BEAT, LEAVE_BEAT, openChest, populateFeatures, stepPlates } from './interact'
import { spawnEnemy, spawnMinion } from './spawn'
import { stepPressure } from './pressure'
import { plainStats } from './stats'
import { townSim } from './townHooks'
import { fillGrid, type ZonePlan } from './zoneGen'
import { SIDE_GROUP, type GroupState, type Sim } from './world'
import { ambushHolds, stepAmbush } from './ambush'
import { armShaman, shamanHolds, stepShaman } from './shaman'
import { cartOf } from './corridor'
import { boatOf } from './riverBoat'
import { populateBear } from './bear'
import { populateGnomes } from './gnomeMine'
import { gorgeOf } from './gorge'
import { populateHerbs } from './herbs'
import { populateOres } from './ores'
import { populateCage } from './cages'
import { populateRebels } from './rebels'
import { populateCamp } from './camp'
import { populateKingCage } from './kingCage'
import { populateFallen } from './fallen'
import { armExitGate } from './exitGate'
import { populateDig } from './digging'
import { populateRoadStory } from './roadStory'
import { spawnCaravan, stepCaravan } from './caravan'
import { populateInvasion, stepInvasion } from './invasion'
import { HASTE, SWARM_COUNT, SWARM_HP } from '../arenaWeek'
import { stepSiege } from './siege'
import { BEAST_SHARE, BOSS_ADDS, beastsFor, bossFor, closeAct, openAct, stepAct, waveKind, waveKinds } from './arenaWaves'

/**
 * ─── The encounter director ──────────────────────────────────────────────────
 *
 * Puts a plan's packs into the world, watches them fall, and decides when the
 * visit is won: the finale pack in a zone, the last wave in the colosseum.
 * Side packs (a chest's guard, an optional champion) are watched too, but they
 * decide nothing: a zone is won by its main chain alone.
 */

/** Which kinds a colosseum wave draws from, by the hero's level. */
const ARENA_POOLS: Array<{ upTo: number; kinds: string[]; elite: string }> = [
  { upTo: 5, kinds: ['goblin', 'goblinSlinger', 'wolf', 'bandit'], elite: 'banditChief' },
  { upTo: 10, kinds: ['bandit', 'banditArcher', 'spider', 'treant'], elite: 'outlawCaptain' },
  { upTo: 15, kinds: ['fireElemental', 'cultist', 'ironGolem', 'spider'], elite: 'emberLord' },
  { upTo: 20, kinds: ['naga', 'necromancer', 'frostGiant', 'skeleton'], elite: 'nagaOracle' },
  { upTo: 25, kinds: ['voidStalker', 'highDemon', 'wyvern', 'cultist'], elite: 'voidWarden' },
  { upTo: 99, kinds: ['highDemon', 'imp', 'voidStalker', 'voidling'], elite: 'doomKnight' }
]

/** Every kind a colosseum at this level can send (the scene prewarms them). */
export const arenaKinds = (level: number): string[] => {
  const pool = ARENA_POOLS.find(p => level <= p.upTo) ?? ARENA_POOLS[ARENA_POOLS.length - 1]!
  return [...new Set([...pool.kinds, pool.elite, ...waveKinds(level)])]
}

/** The ladder (roadmap #10, D69): past the eighth wave, the gold every so many waves, and the most a wave sends. */
export const LADDER_GOLD_EVERY = 5
export const WAVE_CAP = 14
/** Past wave 8: one enemy level more every this many waves, and an elite every this many. */
const LEVEL_EVERY = 2
const ELITE_EVERY = 3

/** The colosseum's purse at a milestone (wave 8 pays the full prize, every fifth after it gold). */
const ladderPurse = (sim: Sim, full: boolean): number => Math.round((20 + sim.level * 14) * (full ? 2.5 : 1))

import { layTricks } from './tricks'
import { armRide } from './hollowsRide'
import { rollMimics } from './mimic'
import { applyStatus } from './combat'
import { despawn } from './bosses/kit'

export const applyPlan = (sim: Sim, plan: ZonePlan): void => {
  sim.arenaCx = (plan.w / 2) * CELL
  sim.arenaCz = (plan.h / 2) * CELL
  fillGrid(sim.grid, plan)
  sim.spawnPoints = plan.gates.slice()
}

/** Spawn a zone's packs (asleep until the hero comes near), then its chests,
 *  plates and side packs. `opened`: one-time chests this save already emptied. */
export const populateZone = (sim: Sim, plan: ZonePlan, zone: ZoneId, owned: Iterable<string>, opened: Iterable<string> = []): void => {
  for (const id of owned) sim.owned.add(id)
  sim.dropTable = {
    mob: itemsOfZone(zone, 'mob').map(i => i.id),
    chest: itemsOfZone(zone, 'chest').map(i => i.id),
    boss: itemsOfZone(zone, 'boss').map(i => i.id),
    secret: itemsOfZone(zone, 'secret').map(i => i.id)
  }
  plan.packs.forEach((p, gi) => {
    const group: GroupState = { id: gi, x: p.x, z: p.z, members: [] as number[], awake: false, cleared: false, finale: p.finale, boss: p.boss, ...(p.walkWake !== undefined ? { walkWake: p.walkWake } : {}) }
    // A pack with its camp fire (the Hollows, #120) sits round it, warming itself.
    // (The first visit's camp fire is the teachers', not a fire the boss's pack sits round.)
    const fire = plan.dressing?.find(d => d.kind === 'fire' && Math.hypot(d.x - p.x, d.z - p.z) < p.r && !(plan.camp && d.x === plan.camp.fire.x && d.z === plan.camp.fire.z))
    // The ambush (the stretched tutorial): nobody is spawned until the trapdoor is sprung (`ambush.ts`).
    if (p.ambush) group.ambush = { kinds: [...p.ambush.kinds], x: p.ambush.x, z: p.ambush.z, carts: p.ambush.carts.map(q => ({ ...q })), sprung: false, ...(p.ambush.smash ? { smash: { ...p.ambush.smash, cells: [...p.ambush.smash.cells] } } : {}), ...(p.ambush.smash2 ? { smash2: { ...p.ambush.smash2, cells: [...p.ambush.smash2.cells] } } : {}) }
    if (p.shaman) group.shaman = armShaman(p.shaman, p)
    sim.groups.push(group)
    p.kinds.forEach((kind, k) => {
      const leader = p.finale && k === 0
      // The leader stands in the middle; the rest ring it.
      const a = (k / Math.max(1, p.kinds.length)) * Math.PI * 2 + sim.rng() * 0.6
      const d = leader ? 0 : Math.min(p.r * 0.55, 1.6 + sim.rng() * 2.2)
      const u = spawnEnemy(sim, kind, p.x + Math.cos(a) * d, p.z + Math.sin(a) * d - (leader ? p.r * 0.2 : 0), gi)
      if (!u) return
      // The caravan guard who went over to the raiders (#259): a bandit in his old coat.
      if (p.turncoat === k) u.variant = 'turncoat'
      // The goblin rush (#277): crouched in its patch of tall grass, one blow fells it.
      const spot = p.rush?.[k]
      if (spot) { u.x = u.px = spot.x; u.z = u.pz = spot.z; markRusher(u) }
      // The sky drake's share of the wolf pack (owner's batch of 2026-12-05): it burns them as the pack wakes (`zoneMode.beginStrafe`).
      if (p.doomed && k >= p.kinds.length - p.doomed) u.doomed = true
      // Facing the way the hero will come from, or into the fire.
      u.facing = fire ? Math.atan2(fire.x - u.x, fire.z - u.z) : 0
      group.members.push(u.id)
    })
  })
  // After the main chain and on streams of their own, so the fight's dice
  // fall exactly as they did before the zone had anything in it but packs.
  populateFeatures(sim, plan, zone, opened)
  populateHerbs(sim, plan.herbs ?? [], plan.pieces ?? [])
  populateOres(sim, plan.ores ?? [])
  // The first visit's camp holds the teachers (#156); elsewhere a cage holds its captive.
  if (plan.camp) populateCamp(sim, plan.camp, plan.cageKey)
  else populateCage(sim, plan.cageKey, plan.start)
  // The Goblin King's prisoners (#269): after the place's own cage, which starts the list afresh.
  populateKingCage(sim, plan.kingKey)
  // The Hollows' chain gang (#205), while the King lives.
  populateRebels(sim, plan.rebels)
  // The first visit's palisade gate and its key (`gate.ts`).
  sim.gate = armGate(plan.gate, plan.gate ? plan.packs[plan.gate.pack] : undefined, sim.grid)
  // The stretched first level's long road: its purse and its cart.
  sim.purses = (plan.purses ?? []).map(p => ({ ...p, taken: false }))
  sim.cart = cartOf(plan.cart)
  sim.boat = boatOf(plan.boat)
  sim.books = (plan.books ?? []).map(b => ({ ...b, taken: false, asked: false }))
  // The optional bear asleep in her den, and the dead at her corridor's mouth (after the side packs, which hold her).
  populateBear(sim, plan.bear)
  populateGnomes(sim, plan.gnomes)
  sim.gorge = gorgeOf(plan.gorge, sim.sideGroups.find(q => q.gorge)?.id ?? -1)
  // The two archers over the bridge are not twins (owner, 2026-12-17): the second wears a skull mask over fair hair.
  const pair = sim.sideGroups.find(q => q.gorge)
  const second = pair ? sim.get(pair.members[1] ?? -1) : undefined
  if (second && second.kind === 'banditArcher') second.variant = 'skull'
  // The robbed caravan's guards on that road (#255): two dead, one dying by the first chest.
  populateFallen(sim, plan.fallen)
  sim.exitGate = armExitGate(plan.exitGate)
  populateDig(sim, plan.dig)
  populateRoadStory(sim, plan.story)
  // The Hollows' cart run up to the King's hall: the cart waits at the foot of its tunnel.
  sim.ride = armRide(plan.ride, sim.grid)
  // The trail of webs to the Brood Mother's arena (#241): ground that holds whoever walks on it, as the war web does, but lightly.
  for (const w of plan.webs ?? []) {
    sim.fields.push({
      active: true, fx: 'web', team: 1, srcId: 0, x: w.x, z: w.z, r: w.r, t: 0, dur: 1e9, every: 1, next: 1, dmg: 0, type: 'physical',
      kind: 'web', v: WEB_TRAIL_SLOW, skill: '', color: '#e8e8f4'
    })
  }
  // An invaded zone (the afterplay): its pylons and rift scars.
  populateInvasion(sim, plan)
  // The Hollows' sections each have a trick (#EXT-2).
  layTricks(sim, plan, zone)
  // Some chests are mimics (#225).
  rollMimics(sim, zone, !!plan.camp)
  // An escort's caravan, at the start of its road (#85).
  if (plan.caravan) spawnCaravan(sim, plan.caravan.path)
  // The first level's chest thief (#Event-Analysis round 3), last: his spawn rolls the dice, and nothing laid before him changes.
  armThief(sim, plan)
}

/** Put a town's people on the map (they never fight). */
export const populateTown = (sim: Sim, plan: ZonePlan, o: { lite?: boolean; visit?: number } = {}): void => {
  // A town's people go about their day (`townLife.ts`).
  if (plan.town) { townSim().spawnTownPeople(sim, plan.town, o); return }
  for (const n of plan.npcs) {
    sim.addUnit({
      kind: n.look, team: 0, rank: 'npc', level: 1, x: n.x, z: n.z, r: 0.5, h: 1.45,
      s: plainStats({ hp: 1000, dmg: 0, speed: 0 }), facing: n.facing, npc: n.id
    })
  }
}

/** The dragon keeps its bargain (GDD §3.2: choices alter the endgame). */
export const summonDragonAlly = (sim: Sim): void => {
  const h = sim.hero.unit
  spawnMinion(sim, 'dragonAlly', h.x + 2.5, h.z + 1.5, -1, false)
}

const spawnWave = (sim: Sim): void => {
  const w = sim.wave
  w.n++
  const pool = ARENA_POOLS.find(p => sim.level <= p.upTo) ?? ARENA_POOLS[ARENA_POOLS.length - 1]!
  const mod = sim.arenaMod
  // Past the eighth wave the ladder climbs by level, not by numbers.
  const past = Math.max(0, w.n - ARENA_WAVES)
  const lvl = Math.floor(past / LEVEL_EVERY)
  const kind = waveKind(w.n)
  // A boss wave: the boss, and a few of the horde with it; a champion wave's two elites stand in the horde's place.
  const base = Math.min(WAVE_CAP, 2 + Math.ceil(w.n * 0.8))
  const count = Math.round((kind === 'boss' ? Math.min(base, BOSS_ADDS) : kind === 'champion' ? base - 2 : kind === 'gladiators' ? Math.round(base * BEAST_SHARE) : base) * (mod === 'swarm' ? SWARM_COUNT : 1))
  const gates = sim.spawnPoints
  const tune = (u: ReturnType<typeof spawnEnemy>): void => {
    if (!u) return
    u.awake = true
    u.targetId = sim.hero.unit.id
    if (mod === 'swarm') { u.s.maxHp = Math.max(1, Math.round(u.s.maxHp * SWARM_HP)); u.hp = u.s.maxHp }
    if (mod === 'haste') { u.s.moveSpeed *= HASTE; u.s.attackSpeed *= HASTE }
  }
  for (let i = 0; i < count; i++) {
    const g = gates[(i + w.n) % Math.max(1, gates.length)] ?? [sim.hero.unit.x + 8, sim.hero.unit.z]
    // The beasts' wave sends beasts and nothing else (the gladiators are the point).
    const kinds = kind === 'gladiators' ? beastsFor(sim.level) : pool.kinds
    const k = kinds[Math.floor(sim.rng() * kinds.length)]!
    tune(spawnEnemy(sim, k, g[0] + (sim.rng() - 0.5) * 2, g[1] + (sim.rng() - 0.5) * 2, 0, null, lvl))
  }
  if (kind === 'boss') {
    const g = gates[0] ?? [sim.hero.unit.x + 8, sim.hero.unit.z]
    tune(spawnEnemy(sim, bossFor(sim.level, w.n), g[0], g[1], 0, null, lvl))
  }
  // Elites: one in an Elite parade week and every third wave past the eighth; a champion wave (3, 8, 13, …) sends one elite
  // and one champion (an elite a level above, with the crest) among the horde.
  const champ = kind === 'champion'
  const elites = mod === 'elites' || champ ? 1 : w.n > ARENA_WAVES && past % ELITE_EVERY === 0 ? 1 : 0
  for (let i = 0; i < elites; i++) {
    const g = gates[(i * 3) % Math.max(1, gates.length)] ?? [sim.hero.unit.x, sim.hero.unit.z - 8]
    tune(spawnEnemy(sim, pool.elite, g[0], g[1], 0, null, lvl))
  }
  if (champ) {
    const g = gates[3 % Math.max(1, gates.length)] ?? [sim.hero.unit.x, sim.hero.unit.z + 8]
    const c = spawnEnemy(sim, pool.elite, g[0], g[1], 0, null, lvl + 1)
    tune(c)
    if (c) c.champion = true
  }
  // The wave's own scenario (pillars, shells, chariots, gladiators).
  sim.arenaAct = openAct(sim, w.n)
  sim.emit({ t: 'wave', n: w.n })
}

const win = (sim: Sim, plan: ZonePlan | null): void => {
  if (sim.ended) return
  sim.ended = 'victory'
  const h = sim.hero
  // A zone's finale leaves a real chest, and the place is the hero's to walk:
  // the fight is over (nobody hurts anybody: `dealDamage`), its chest opens
  // to him like any other, and the visit closes when he chooses to leave
  // (`leaveVisit`).
  const finale = sim.chests.find(c => c.role === 'finale')
  if (finale) {
    sim.emit({ t: 'victory' })
    if (h.unit.action && h.unit.action.id === 'attack') h.unit.action = null
    if (h.order.kind === 'attack') { h.order.kind = 'none'; h.order.targetId = 0; h.unit.targetId = 0 }
    h.queued = null
    return
  }
  sim.endReady = true
  // No chest to walk to (the colosseum): the purse is handed over on the spot.
  const table = sim.dropTable.chest.concat(sim.dropTable.mob)
  const fresh = table.filter(id => !sim.owned.has(id) && !h.items.includes(id))
  const chest = plan?.chest ?? { x: h.unit.x, z: h.unit.z }
  if (fresh.length) {
    const id = fresh[Math.floor(sim.rng() * fresh.length)]!
    h.items.push(id)
    sim.emit({ t: 'loot', x: chest.x, z: chest.z, gold: 0, item: id })
  }
  const bonus = Math.round((20 + sim.level * 14) * (sim.mode === 'arena' ? 2.5 : 1) * coinMulFor(sim.difficulty))
  h.gold += bonus
  sim.emit({ t: 'loot', x: chest.x, z: chest.z, gold: bonus, item: '' })
  sim.emit({ t: 'victory' })
}

/** Seconds between ladder waves from the eighth on (the Leave button's moment). */
export const LADDER_REST = 5

/** Wave 8: the colosseum's old prize — a piece not owned yet and the full purse. */
const ladderPrize = (sim: Sim, plan: ZonePlan | null): void => {
  const h = sim.hero
  const at = plan?.chest ?? { x: h.unit.x, z: h.unit.z }
  const fresh = sim.dropTable.chest.concat(sim.dropTable.mob).filter(id => !sim.owned.has(id) && !h.items.includes(id))
  if (fresh.length) {
    const id = fresh[Math.floor(sim.rng() * fresh.length)]!
    h.items.push(id)
    sim.emit({ t: 'loot', x: at.x, z: at.z, gold: 0, item: id })
  }
  const gold = ladderPurse(sim, true)
  h.gold += gold
  sim.emit({ t: 'loot', x: at.x, z: at.z, gold, item: '' })
  sim.emit({ t: 'fx', id: 'chest', x: at.x, z: at.z, unit: 0, color: '#ffd84a' })
}

/** Every fifth wave past the eighth: a purse. */
const ladderGold = (sim: Sim, plan: ZonePlan | null): void => {
  const h = sim.hero
  const at = plan?.chest ?? { x: h.unit.x, z: h.unit.z }
  const gold = ladderPurse(sim, false)
  h.gold += gold
  sim.emit({ t: 'loot', x: at.x, z: at.z, gold, item: '' })
}

/**
 * The hero leaves the ladder between waves (the Leave button, from the eighth
 * wave on): the visit is won, with what the waves paid.
 */
export const leaveLadder = (sim: Sim): boolean => {
  if (sim.mode !== 'arena' || sim.siege || sim.ended || sim.wave.alive > 0 || sim.wave.cleared < ARENA_WAVES) return false
  sim.ended = 'victory'
  sim.endReady = true
  sim.emit({ t: 'victory' })
  return true
}

/** After the win: the visit closes a beat after the hero chose to leave (a
 *  longer one when the finale's chest was opened for him on the way out, so
 *  its loot is seen). */
const stepFinale = (sim: Sim): void => {
  if (sim.ended !== 'victory') return
  // Side packs can still be fought after the win: one that falls frees its chest.
  clearSideGroups(sim)
  if (sim.endReady || !sim.leaving) return
  // Leaving (or fallen): the finale's chest is never left unopened.
  const c = sim.chests.find(x => x.role === 'finale')
  if (c && c.state !== 'open') { openChest(sim, c); sim.leaveOpened = true }
  if (sim.time - sim.leaveAt >= (sim.leaveOpened ? FINALE_BEAT : LEAVE_BEAT)) sim.endReady = true
}

/**
 * The hero leaves a won zone (the Leave button). The finale's chest, if he
 * has not opened it, is opened for him now: nobody loses the boss's reward.
 * Returns whether the visit is now closing.
 */
export const leaveVisit = (sim: Sim): boolean => {
  if (sim.ended !== 'victory' || sim.leaving) return false
  sim.leaving = true
  sim.leaveAt = sim.time
  const c = sim.chests.find(x => x.role === 'finale')
  if (c && c.state !== 'open') {
    openChest(sim, c)
    sim.leaveOpened = true
  }
  return true
}

const counts: number[] = []
const sideCounts: number[] = []

/** A side pack that falls frees its chest; it is no step toward the win. */
const clearSideGroups = (sim: Sim): void => {
  sideCounts.length = sim.sideGroups.length
  sideCounts.fill(0)
  for (const u of sim.units) if (u.alive && u.team === 1 && u.group >= SIDE_GROUP) sideCounts[u.group - SIDE_GROUP]!++
  for (const g of sim.sideGroups) if (!g.cleared && sideCounts[g.id - SIDE_GROUP]! === 0) g.cleared = true
}

/**
 * A milestone of the ladder (#117): the wave that completes it hands over its
 * mythic piece in the middle of the sand, once for good (an owned one is not
 * given again). It goes home with the visit's haul like any find.
 */
const arenaMilestone = (sim: Sim, plan: ZonePlan, wave: number): void => {
  const m = milestoneAt(wave)
  if (!m) return
  const h = sim.hero
  const x = (plan.w / 2) * CELL
  const z = (plan.h / 2) * CELL
  // The piece is the mythic band's (#240): a hero below the milestone's level only has the wave.
  const fresh = prizeOpen(m, sim.level) && !sim.owned.has(m.item) && !h.items.includes(m.item)
  if (fresh) {
    h.items.push(m.item)
    sim.emit({ t: 'loot', x, z, gold: 0, item: m.item })
  }
  sim.emit({ t: 'milestone', wave, item: m.item, fresh })
}

export const stepDirector = (sim: Sim, plan: ZonePlan, dt: number): void => {
  // The pylons' chest, before anything else clears side groups.
  if (sim.pylons.length) stepInvasion(sim)
  // The siege (afterplay §8) runs its own waves, its gate and its end.
  if (sim.siege) { stepSiege(sim, dt); return }
  if (sim.ended) { sim.endedT += dt; stepFinale(sim); return }
  if (sim.mode === 'town') return
  if (sim.mode === 'arena') {
    let alive = 0
    for (const u of sim.units) if (u.alive && u.team === 1) alive++
    sim.wave.alive = alive
    if (alive > 0 && sim.arenaAct) {
      if (stepAct(sim, sim.arenaAct, sim.arenaCx, sim.arenaCz, dt) === 'lost') { sim.arenaAct = null; lose(sim); return }
    }
    if (alive === 0) {
      const w = sim.wave
      if (sim.arenaAct) { closeAct(sim, sim.arenaAct); sim.arenaAct = null }
      // A wave fought to its last enemy: the ladder's score, and its purses.
      if (w.cleared < w.n) {
        w.cleared = w.n
        if (w.n === ARENA_WAVES) ladderPrize(sim, plan)
        else if (w.n > ARENA_WAVES && (w.n - ARENA_WAVES) % LADDER_GOLD_EVERY === 0) ladderGold(sim, plan)
        // A milestone of the ladder: its mythic (#117).
        arenaMilestone(sim, plan, w.n)
        // From the eighth on, a breather long enough to choose: Leave, or on.
        if (w.n >= ARENA_WAVES) w.rest = LADDER_REST
      }
      w.rest -= dt
      if (w.rest <= 0) {
        w.rest = 2.4
        spawnWave(sim)
      }
    }
    return
  }
  // Adaptive pressure (#124): each minute of fight time is judged.
  stepPressure(sim, dt)
  stepPlates(sim)
  // An escort (#85): the caravan's arrival wins, its loss loses; its packs are
  // only the ambushes on the way.
  if (sim.caravan) {
    const r = stepCaravan(sim, dt)
    if (r === 'arrived') { win(sim, plan); return }
    if (r === 'lost') { lose(sim); return }
  }
  counts.length = sim.groups.length
  counts.fill(0)
  for (const u of sim.units) if (u.alive && u.team === 1 && u.group >= 0 && u.group < SIDE_GROUP) counts[u.group]!++
  stepRout(sim, dt)
  clearSideGroups(sim)
  stepAmbush(sim)
  stepShaman(sim)
  for (const g of sim.groups) {
    if (g.cleared || counts[g.id]! > 0) continue
    // (An ambush holds until its hatch is sprung and the wolves after its raiders have landed.)
    if (ambushHolds(g) || shamanHolds(g)) continue
    g.cleared = true
    sim.groupsDone++
    sim.emit({ t: 'groupDone', done: sim.groupsDone, total: sim.groups.length })
    if (g.finale && !sim.caravan) win(sim, plan)
  }
  stepRush(sim)
  stepThief(sim, dt)
}

/** Seconds a routed foe runs before it is gone (#playtest-weakspots round 2 #4). */
export const ROUT_S = 1.2

/**
 * The finale's boss is down: the rest of its pack flees (#playtest-weakspots round 2 #4). The King's goblins and slingers are
 * summoned into his own pack, and a slinger kiting off screen used to keep the hall unwon after the King fell, with nothing on
 * screen to say why. Now they run from the hero and are gone a moment later, so the place is won and the way out opens.
 */
const stepRout = (sim: Sim, dt: number): void => {
  for (const g of sim.groups) {
    if (!g.finale || g.cleared) continue
    let bosses = 0
    for (const u of sim.units) if (u.alive && u.team === 1 && u.group === g.id && u.rank === 'boss') bosses++
    if (bosses > 0) { g.hadBoss = true; continue }
    if (!g.hadBoss || g.routed) continue
    g.routed = true
    let n = 0
    for (const u of sim.units) {
      if (!u.alive || u.team !== 1 || u.group !== g.id) continue
      u.routT = ROUT_S
      applyStatus(sim, u, 'fear', ROUT_S + 1, 1, sim.hero.unit)
      n++
    }
    if (n > 0) sim.emit({ t: 'rout', n, x: sim.hero.unit.x, z: sim.hero.unit.z })
  }
  for (const u of sim.units) {
    if (u.routT === undefined || !u.alive) continue
    u.routT -= dt
    if (u.routT <= 0) { u.routT = undefined; despawn(sim, u) }
  }
}

/** The escort's caravan is lost: the visit is, too. */
const lose = (sim: Sim): void => {
  if (sim.ended) return
  sim.ended = 'defeat'
  sim.emit({ t: 'defeat' })
}

/** Is `kind` a boss (the HUD shows a boss bar for its pack)? */
export const isBossKind = (kind: string): boolean => ENEMY_BY_ID[kind]?.rank === 'boss'

export { ZONES }
