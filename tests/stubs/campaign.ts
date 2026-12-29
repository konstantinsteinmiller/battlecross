import type { Sim } from '@/game/sim/world'

/**
 * A whole campaign without a screen (roadmap #320): the training run's own head (`bot/plan.ts`) and its own feet (`bot/level.ts`) over
 * the real levels (`generateZone`, `populateZone`, `stepSim`), the real end of a visit (`flow.bankVisit`), shops, lessons and
 * decisions, in virtual time. What it leaves out is what only a screen shows: the walks on the map and in town, the set pieces, and the
 * first level's lessons (it begins on the map after it, with what the two playtests of 2026-12-28 had there: level 3, some 200 coins).
 *
 * A level is set up as `ZoneMode.create` does it, tuning and all; keep the two alike.
 */
export interface VisitRow { n: number; node: string; level: number; foes: number; outcome: string; seconds: number; hp: number; levelAfter: number; gold: number; weapon: string; skills: number; chests: string; left: string; stuck: number; build: string }
export interface CampaignResult { done: boolean; rows: VisitRow[]; falls: number; seconds: number; level: number; learned: string[]; shop: string[]; why: string }
export interface CampaignOpts { seed: number; upTo?: string; maxVisits?: number; /** The Hollows' teacher is passed by: the Windrunner is found by her test in Silverbridge. */ noCard?: boolean; onRow?: (r: VisitRow) => void; onShop?: (line: string) => void }

const STEP = 1 / 30
const THINK = 0.2
const LEVEL_MAX_S = 600

export const playCampaign = async (o: CampaignOpts): Promise<CampaignResult> => {
  const p = await import('@/game/state/profile')
  const f = await import('@/game/flow')
  const plan = await import('@/game/bot/plan')
  const { levelBot } = await import('@/game/bot/level')
  const { Sim } = await import('@/game/sim/world')
  const { generateZone } = await import('@/game/sim/zoneGen')
  const { applyPlan, populateZone } = await import('@/game/sim/director')
  const { createHero, refreshHeroStats, setHeroLoadout } = await import('@/game/sim/hero')
  const { stepSim } = await import('@/game/sim/step')
  const { newPressure, sessionPressure, sessionRampPool } = await import('@/game/sim/pressure')
  const { armGrace } = await import('@/game/sim/grace')
  const { armBossCheckpoint } = await import('@/game/sim/bossCheckpoint')
  const { zoneMastery } = await import('@/game/sim/route')
  const { chestLock } = await import('@/game/sim/interact')
  const { findPath } = await import('@/game/sim/grid')
  const { mulberry32 } = await import('@/game/sim/rng')
  const { CAMPAIGN_HARDER, TOWNS, ZONES, ZONE_XP_MUL, visitLevel } = await import('@/game/data/zones')
  const { bossEase, firstVisitEase, isKitLevel, kitEase } = await import('@/game/coach/kitEase')
  const { HOLLOWS_GIFT } = await import('@/game/coach/hollowsTeacher')
  const { cageOf } = await import('@/game/data/cages')
  const { questOfNode } = await import('@/game/data/quests')
  const { profile } = p

  const rows: VisitRow[] = []
  const shop: string[] = []
  const say = (s: string): void => { shop.push(s); o.onShop?.(s) }
  const real = Math.random
  Math.random = mulberry32(o.seed)
  const needs: Record<string, number> = {}
  let falls = 0
  let here = 0
  let seconds = 0
  let door: { node: string; seed: number } | null = null

  // The map after the first level, as the playtests stood there.
  profile.level = 3
  profile.hero.points = 6
  profile.gold = 200
  p.markTip(p.CAMP_GIFT_TIP)
  p.giftSkill('shadowstep')
  for (const id of ['plains'] as const) p.clearNode(id)
  profile.world.flags.push('teachersFreed')
  profile.world.visits.plains = 1
  profile.stats.runs = 1

  const ready = (): void => { plan.spendPoints(); plan.dressUp() }

  const towns = (at: string): void => {
    let from = at
    for (let k = 0; k < 4; k++) {
      ready()
      const town = plan.shopTown(from)
      if (!town) break
      from = town
      for (let guard = 0; guard < 12; guard++) {
        const b = plan.business(town)[0]
        if (b?.rank !== 0) while (plan.forgeYoung()) { /* the new blade first */ }
        if (!b) break
        const n = TOWNS[town].npcs.find(x => x.id === b.npc)!
        let did = false
        if (b.job === 'wind') { did = p.errandStateOf('windrunnerTest') === 'none' ? p.startErrand('windrunnerTest') : !!p.completeErrand('windrunnerTest'); say(`${town} windrunner's test`) }
        else if (b.job === 'train') { while (true) { const id = plan.learnable(n.cls!)[0]; if (!id || !p.learnSkill(id)) break; did = true; say(`${town} learns ${id}`); ready() } }
        else if (b.job === 'heal') { while (plan.healerBuy()) did = true; say(`${town} flasks ${profile.inv.potions} mana ${profile.inv.manaPotions}`) }
        else { while (true) { const d = plan.nextDeal(n); if (!d || !plan.buyDeal(d)) break; did = true; say(`${town} buys ${d.id} for ${d.cost} (left ${profile.gold})`); ready() } }
        if (!did) break
      }
      const before = profile.gold
      while (plan.forgeOne()) { /* every upgrade the purse allows */ }
      if (profile.gold !== before) say(`${town} smith ${before - profile.gold}: weapon +${profile.inv.upgrades[profile.inv.equipped.main ?? ''] ?? 0}`)
    }
  }

  const play = async (node: keyof typeof ZONES, seed: number, atDoor: boolean): Promise<string> => {
    const def = ZONES[node]
    const visits = profile.world.visits[node] = (profile.world.visits[node] ?? 0) + (atDoor ? 0 : 1)
    const cage = cageOf(node, false)
    const layout = generateZone(def, seed, { cage: !!cage && !p.hasFlag(cage.flag), ...p.treasureFor(node) })
    const foes = visitLevel(def, profile.level)
    const sim: Sim = new Sim({ seed, w: layout.w, h: layout.h, level: foes, difficulty: 1, mode: 'zone', zone: node })
    sim.damageFloors = true
    sim.xpMul *= ZONE_XP_MUL[node] ?? 1
    const harder = CAMPAIGN_HARDER[node]
    if (harder) { sim.enemyHpMul *= harder.hp; sim.enemyDmgMul *= harder.dmg }
    if (isKitLevel(node)) { const e = kitEase(node, profile.hero.learned.length); sim.enemyDmgMul *= e.dmg; sim.enemyHpMul *= e.hp }
    const first = firstVisitEase(node, visits, profile.world.cleared.includes(node))
    if (first) { sim.enemyDmgMul *= first.dmg; sim.enemyHpMul *= first.hp }
    const bosses = bossEase(node, profile.world.cleared.includes('hollows'))
    if (bosses) { sim.bossHpMul = bosses.hp; sim.bossHitMul = bosses.dmg }
    applyPlan(sim, layout)
    createHero(sim, {
      build: p.heroBuild(), skills: p.loadoutActive(), x: layout.start.x, z: layout.start.z, xpInto: profile.hero.xp, potions: profile.inv.potions,
      manaPotions: profile.inv.manaPotions, manaPotionsMax: profile.inv.potions, elixirs: profile.inv.elixirs, elixirPick: profile.inv.elixirPick, rested: 0
    })
    sim.pressure = newPressure(sessionPressure(), sessionRampPool())
    populateZone(sim, layout, node, profile.inv.items, profile.world.chests)
    if (node === 'hollows') {
      armGrace(sim)
      // The Windrunner's master by the way in: her card is the first thing he goes to.
      if (!plan.windFound() && !o.noCard) { p.raiseFlags(['foundWindrunner']); p.giftSkill(HOLLOWS_GIFT); ready(); setHeroLoadout(sim, p.loadoutActive()); say('hollows: the Windrunner\'s master') }
    }
    if (atDoor) armBossCheckpoint(sim)
    const h = sim.hero
    const bot = levelBot()
    const before = profile.level
    const build = `dex${p.totalAttrs().dex} skl${p.totalAttrs().skl} end${p.totalAttrs().end} hp${h.unit.s.maxHp}`
    const weapon = `${profile.inv.equipped.main}+${profile.inv.upgrades[profile.inv.equipped.main ?? ''] ?? 0}`
    const banked: { id: string; added: boolean; gold: number }[] = []
    let xp = 0
    let packs = 0
    let think = 0
    let boss = false
    while (sim.time < LEVEL_MAX_S && h.unit.alive && sim.ended !== 'defeat') {
      if (sim.ended === 'victory') break
      think -= STEP
      if (think <= 0) { think = THINK; bot.think(sim) }
      stepSim(sim, layout, STEP)
      sim.events.length = 0
      if (h.xp > xp) { p.grantXp(h.xp - xp); xp = h.xp }
      if (!boss && sim.groups.some(g => g.finale && !g.cleared && sim.units.some(u => u.alive && u.awake && u.group === g.id && u.rank === 'boss'))) boss = true
      // A pack down: points spent and finds put on, as the book allows between fights.
      const done = sim.groups.filter(g => g.cleared).length
      if (done !== packs) {
        packs = done
        for (const id of h.items.slice(banked.length)) banked.push({ id, ...p.gainItem(id) })
        ready()
        refreshHeroStats(sim, p.heroBuild())
        setHeroLoadout(sim, p.loadoutActive())
      }
    }
    // Time is up: what he was at (a hang is the harness's to find, `bot/level.ts` to cure).
    if (!sim.ended && h.unit.alive) {
      const u = h.unit
      const awake = sim.units.filter(e => e.alive && e.team === 1 && e.awake)
      say(`HANG in ${node} seed ${seed}: at ${u.x.toFixed(1)},${u.z.toFixed(1)} order ${JSON.stringify(h.order)} after '${bot.state().target}' mana ${Math.round(u.mana)} dealt ${Math.round(h.dealt)} taken ${Math.round(h.taken)}; awake ${awake.map(e => `${e.kind}#${e.id} ${e.x.toFixed(1)},${e.z.toFixed(1)} hp ${Math.round(e.hp)}/${e.s.maxHp} group ${e.group} way ${findPath(sim.grid, u.x, u.z, e.x, e.z, [])}`).join('; ')}; packs ${sim.groups.map(g => (g.cleared ? 'x' : g.awake ? 'a' : 's') + g.members.map(id => sim.live(id)).filter(Boolean).length).join('')}`)
    }
    // The finale's chest, and what lies open.
    const won = sim.ended === 'victory'
    for (let t = 0; won && t < 100; t += STEP) {
      think -= STEP
      if (think <= 0) { think = THINK; bot.think(sim) }
      stepSim(sim, layout, STEP)
      sim.events.length = 0
      if (!sim.chests.some(c => c.role === 'finale' && c.state !== 'open') && !bot.tidying(sim)) break
    }
    const outcome = won ? 'victory' : h.unit.alive ? 'timeout' : 'defeat'
    door = outcome === 'defeat' && boss ? { node, seed } : null
    seconds += sim.time
    f.flow.encounter = null
    await f.bankVisit(won ? 'victory' : 'defeat', node, {
      xp: h.xp, xpBanked: xp, levelStart: before, gold: h.gold, kills: h.kills, items: h.items, itemsBanked: banked, seconds: sim.time, waves: 0, lost: h.lost, maxHp: h.unit.s.maxHp,
      chests: { opened: h.chests, total: sim.chests.length }, special: sim.specialOpened, killKinds: h.killKinds, herbs: h.herbs, ores: h.ores, pieces: h.pieces,
      manaPotions: h.manaPotions, elixirs: h.elixirs, elixirPick: h.elixirPick, mastery: zoneMastery(sim)
    })
    f.flow.modal = ''
    const q = questOfNode(node)
    if (won && q && !profile.quests.done[q.id]) {
      const want = plan.ANSWERS[q.id]
      if (!(want && p.decideQuest(q.id, want))) q.choices.some(c => p.decideQuest(q.id, c.id))
      say(`${node}: ${q.id} ${String(profile.quests.done[q.id])}`)
    }
    f.flow.quest = ''
    const row: VisitRow = {
      n: rows.length + 1, node, level: before, foes, outcome, seconds: Math.round(sim.time), hp: Math.round(100 * Math.max(0, h.unit.hp) / h.unit.s.maxHp), levelAfter: profile.level,
      gold: profile.gold, weapon, skills: profile.hero.learned.length, chests: `${h.chests}/${sim.chests.length}`, left: sim.chests.filter(c => c.state !== 'open').map(c => `${c.role}:${chestLock(sim, c) || (findPath(sim.grid, h.unit.x, h.unit.z, c.sx, c.sz, []) > 0 ? 'open way' : 'no way')}`).join(','), stuck: bot.state().stuck, build
    }
    rows.push(row)
    o.onRow?.(row)
    return outcome
  }

  let why = ''
  try {
    towns('sunford')
    for (let v = 0; v < (o.maxVisits ?? 90); v++) {
      ready()
      const node = plan.nextPlace(needs) as keyof typeof ZONES | ''
      if (!node || (o.upTo && profile.world.cleared.includes(o.upTo as never))) { why = 'done'; break }
      const again = door as { node: string; seed: number } | null
      const outcome = await play(node, again?.node === node ? again.seed : (o.seed * 7919 + (profile.world.visits[node] ?? 0) * 104729 + node.length * 31) >>> 0, again?.node === node)
      if (outcome === 'timeout') { why = `timeout in ${node}`; break }
      if (outcome === 'defeat') {
        falls++
        here++
        if (here >= plan.POLICY.falls) { needs[node] = profile.level + 1; here = 0; door = null; towns(node) }
      } else { here = 0; towns(node) }
    }
  } finally {
    Math.random = real
  }
  return { done: o.upTo ? profile.world.cleared.includes(o.upTo as never) : plan.arcDone(), rows, falls, seconds, level: profile.level, learned: [...profile.hero.learned], shop, why: why || 'too many visits' }
}
