// @vitest-environment jsdom
// The training run's campaign without a screen (roadmap #320): the first places always, the whole first arc on demand.
//
//   BOT_ARC=1 BOT_SEED=3 BOT_TRACE=1 npx vitest run tests/game/botCampaign.test.ts
//
// BOT_ARC     play to the Dread Fortress (without it only the short run below)
// BOT_SEED    the run's seed (default 1): the same seed plays the same campaign
// BOT_NOCARD  the Hollows' teacher is passed by: the Windrunner has to be found by her test in Silverbridge
// BOT_SAVES   a folder: the save after every visit is written there (to go on from it in a browser)
// BOT_SHOPS   print what the shops still hold for him at the end
// BOT_TRACE   print every visit and every purchase
// BOT_POLICY  JSON over the policy's dials (`bot/plan.ts` POLICY)
import { writeFileSync } from 'node:fs'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { drainAndResetModules, drainPersist, holdGameState } from '../stubs/drainPersist'
import { playCampaign, type VisitRow } from '../stubs/campaign'

vi.mock('@/use/usePortalLeaderboard', () => ({ joinPortalBoard: async () => {}, reportPortalBest: async () => {} }))
vi.mock('@/use/useLeaderboard', () => ({ reportRun: async () => {}, reportLadder: async () => {} }))
vi.mock('@/use/useAds', () => ({ showMidgameAd: async () => {} }))
vi.mock('@/use/useAdGate', () => ({ canShowInterstitial: () => false, markInterstitialShown: () => {}, canOfferReward: { value: false }, isRewardGated: false, adInFlight: { value: false }, claimReward: async () => false }))
vi.mock('@/use/useCrazyGames', () => ({ triggerHappytime: () => {} }))
vi.mock('@/utils/pokiPlugin', () => ({ pokiMeasure: () => {} }))
vi.mock('@/game/engine/app', () => ({ app: { mode: null, setMode() {}, setWanted() {}, setSuspended() {}, renderOnce() {} } }))

const env = process.env
beforeEach(async () => {
  drainAndResetModules()
  await holdGameState()
  const p = await import('@/game/state/profile')
  p.initProfile()
})
afterEach(() => { drainPersist() })

const line = (r: VisitRow): string =>
  `${String(r.n).padStart(2)} ${r.node.padEnd(9)} L${r.level}>${r.levelAfter} foes ${r.foes} ${r.outcome.padEnd(7)} ${String(r.seconds).padStart(4)} s hp ${r.hp}% gold ${r.gold} ${r.weapon} | ${r.build} | skills ${r.skills} chests ${r.chests} left ${r.left} stuck ${r.stuck}`

describe('the training run plays the campaign', () => {
  it('to the Whispering Woods, never against foes more than two levels above him, all in Dexterity', async () => {
    const p = await import('@/game/state/profile')
    const { ITEM_BY_ID } = await import('@/game/data/items')
    const r = await playCampaign({ seed: 1, upTo: 'woods', maxVisits: 8 })
    expect(r.done).toBe(true)
    for (const v of r.rows) expect(v.foes - v.level).toBeLessThanOrEqual(2)
    expect(ITEM_BY_ID[p.profile.inv.equipped.main!]!.weapon!.scale).toBe('dex')
    expect(p.profile.world.flags).toContain('foundWindrunner')
    // Her school is taught in Silverbridge, the first town that has it: it goes there as soon as the road is open.
    expect(r.shop.some(s => s.startsWith('silverbridge learns'))).toBe(true)
    // Every chest it can reach: more than half of all there are, the guarded ones among them.
    const [got, all] = r.rows.reduce((n, v) => { const [a, b] = v.chests.split('/').map(Number); return [n[0]! + a!, n[1]! + b!] }, [0, 0])
    expect(got! / all!).toBeGreaterThan(0.6)
  }, 60_000)

  it.skipIf(!env.BOT_ARC)('to the Dread Fortress', async () => {
    const plan = await import('@/game/bot/plan')
    if (env.BOT_POLICY) Object.assign(plan.POLICY, JSON.parse(env.BOT_POLICY))
    const state = await import('@/use/useGameState')
    const t0 = Date.now()
    const trace = !!env.BOT_TRACE
    const r = await playCampaign({ seed: Number(env.BOT_SEED ?? 1), noCard: !!env.BOT_NOCARD, onRow: (x) => {
      if (trace) process.stdout.write(line(x) + '\n')
      if (env.BOT_SAVES) { state.flushPersist(); writeFileSync(`${env.BOT_SAVES}/${String(x.n).padStart(2, '0')}-${x.node}-L${x.levelAfter}.json`, JSON.stringify(Object.fromEntries(Array.from({ length: localStorage.length }, (_, i) => localStorage.key(i)!).map(k => [k, localStorage.getItem(k)])))) }
    }, onShop: s => trace && process.stdout.write('   ' + s + '\n') })
    if (env.BOT_SHOPS) {
      const { TOWNS } = await import('@/game/data/zones')
      const p = await import('@/game/state/profile')
      process.stdout.write(`gold ${p.profile.gold} reserve ${plan.reserve()} worn ${JSON.stringify(p.profile.inv.equipped)}\n`)
      for (const t of Object.keys(TOWNS)) {
        process.stdout.write(`${t} open ${p.isNodeOpen(t)} folk ${plan.townsfolk(t as never).filter(n => n.role !== 'folk' as never).map(n => n.id + (n.stock ? ':' + plan.deals(n, Infinity).map(d => `${d.id}(${d.cost})`).join('/') : '')).join(' ')}\n`)
      }
    }
    process.stdout.write(`CAMPAIGN seed ${env.BOT_SEED ?? 1} ${r.done ? 'DONE' : 'FAILED'} (${r.why}) level ${r.level} visits ${r.rows.length} falls ${r.falls} game ${Math.round(r.seconds / 60)} min real ${Math.round((Date.now() - t0) / 1000)} s skills ${r.learned.length}\n`)
    expect(r.done).toBe(true)
  }, 900_000)
})
