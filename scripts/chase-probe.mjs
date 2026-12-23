#!/usr/bin/env node
/**
 * The wagon chase (#260) in a real Chrome: how soon a perfect shooter brings the four down, how soon an unhindered gang beats the
 * mule down, and what a shooter who starts late gets (the owner's tuning of 2026-12-17: 3 s between the first two).
 *
 *   node scripts/chase-probe.mjs http://localhost:2299/ [desktop|phone]      (RUNS=perfect,no-taps,late-8s)
 *
 * A fresh save: the hero is picked, the intro skipped, the Goblin King's flag set, and the woods entered three times, the chase
 * armed each time. The taps are the game's own (`chaseTap`), made the frame the bow is free, on the nearest bandit standing.
 * Times are the chase's own clock (s since it began). Frames go to reports/chase/.
 */
import { mkdirSync, mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright-core'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const URL = process.argv[2] ?? 'http://localhost:2299/'
const DEV = process.argv[3] ?? 'desktop'
const OUT = resolve(root, 'reports/chase'); mkdirSync(OUT, { recursive: true })
const view = DEV === 'phone' ? { width: 390, height: 844, s: 3, mobile: true } : { width: 1280, height: 720, s: 2, mobile: false }
const ctx = await chromium.launchPersistentContext(mkdtempSync(join(tmpdir(), 'bc-chase-')), {
  channel: 'chrome', headless: false, viewport: { width: view.width, height: view.height }, deviceScaleFactor: view.s, isMobile: view.mobile, hasTouch: view.mobile, locale: 'en-US', args: ['--mute-audio']
})
await ctx.routeWebSocket(/.*/, () => {})
const page = ctx.pages()[0] ?? await ctx.newPage()
const errors = []
page.on('pageerror', e => errors.push(String(e.stack ?? e).slice(0, 400)))
const log = (...a) => console.log(...a)
const wait = (ms) => page.waitForTimeout(ms)
const until = async (what, fn, ms = 60000) => {
  for (let t = 0; t < ms; t += 250) { const v = await page.evaluate(fn); if (v) return v; await wait(250) }
  throw new Error('timed out: ' + what)
}

/** One chase: `late` s after the leap aboard the taps begin (Infinity: never). */
const run = async (name, late) => {
  await page.evaluate(async () => {
    const g = window.__game
    const flags = g.profile.world.flags
    if (!flags.includes('arenaOpen')) flags.push('arenaOpen')
    for (let k = flags.indexOf('woodsChase'); k >= 0; k = flags.indexOf('woodsChase')) flags.splice(k, 1)
    await g.travel('woods')
  })
  await until('the chase', () => !!window.__game.zone()?.sim?.chase && window.__game.zone().sim.chase.phase === 'intro')
  const r = await page.evaluate(async (late) => {
    const { chaseTap } = await import('/src/game/sim/chase.ts')
    const sim = window.__game.zone().sim
    const c = sim.chase
    let aboard = -1, down = -1, mule = -1
    const t0 = performance.now()
    return await new Promise(done => {
      const frame = () => {
        if (aboard < 0 && c.phase === 'shoot') aboard = c.clock
        if (down < 0 && c.kills >= c.foes.length) down = c.clock
        if (mule < 0 && c.muleDown) mule = c.clock
        if (c.phase === 'shoot' && aboard >= 0 && c.clock - aboard >= late && !c.target) {
          const h = sim.hero.unit
          const next = c.foes.filter(f => f.downT < 0 && sim.get(f.id)?.alive).map(f => sim.get(f.id))
            .sort((a, b) => Math.hypot(a.x - h.x, a.z - h.z) - Math.hypot(b.x - h.x, b.z - h.z))[0]
          if (next) chaseTap(sim, next.id)
        }
        if (down >= 0 || mule >= 0 || performance.now() - t0 > 90000) {
          done({ aboard: +aboard.toFixed(2), down: +down.toFixed(2), mule: +mule.toFixed(2), kills: c.kills, hits: c.muleHits, wall: Math.round(performance.now() - t0) })
          return
        }
        requestAnimationFrame(frame)
      }
      requestAnimationFrame(frame)
    })
  }, late === Infinity ? 1e9 : late)
  log(name, JSON.stringify(r))
  await page.screenshot({ path: join(OUT, `${DEV}-${name}.png`) })
  return r
}

try {
  await page.goto(URL, { waitUntil: 'load', timeout: 600000 })
  log('title', await page.title())
  await page.waitForFunction(() => window.__game && window.__game.app.mode && window.__game.hud.phase !== 'boot', null, { timeout: 600000 })
  await page.waitForSelector('.hero-choice .hero-choice__card', { timeout: 120000 })
  await wait(1000)
  await page.locator('.hero-choice [data-hero="m"]').click({ force: true })
  // The intro film, skipped; the first level up.
  for (let i = 0; i < 240; i++) {
    const s = await page.evaluate(() => ({ film: !!document.querySelector('.intro'), sim: !!window.__game.zone()?.sim?.hero }))
    if (s.sim && !s.film) break
    if (s.film && i % 4 === 0) await page.keyboard.press('Escape')
    await wait(250)
  }
  await wait(1500)
  // RUNS=perfect,no-taps,late-8s (the default): each a chase of its own; `late-<n>s` begins tapping n s after the leap aboard.
  const res = {}
  for (const name of (process.env.RUNS ?? 'perfect,no-taps,late-8s').split(',')) res[name] = await run(name, name === 'perfect' ? 0 : name === 'no-taps' ? Infinity : Number(name.slice(5, -1)))
  if (res.perfect && res['no-taps']) log('RESULT', JSON.stringify({ perfectLastDown: res.perfect.down, muleUnhindered: res['no-taps'].mule, gap: +(res['no-taps'].mule - res.perfect.down).toFixed(2) }))
} catch (e) {
  log('ERROR', String(e.stack ?? e))
} finally {
  if (errors.length) log('page errors', errors)
  await ctx.close()
}
