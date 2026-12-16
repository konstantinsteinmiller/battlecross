#!/usr/bin/env node
/**
 * #286 on a RUNNING dev server, from a fresh save: the first level's enemies beaten by hand (the chief last), the Bandit Chief's
 * offer, "Sell them" (the deal), the black card, the cage emptied, Doctor Sangrel walking in from the exit gate, his card, and the
 * way out. Frames to reports/deal/.
 *   node scripts/deal-probe.mjs [http://localhost:2194/]
 */
import { mkdirSync, mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright-core'
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const URL = process.argv[2] ?? 'http://localhost:2194/'
const OUT = resolve(root, 'reports/deal'); mkdirSync(OUT, { recursive: true })
const ctx = await chromium.launchPersistentContext(mkdtempSync(join(tmpdir(), 'bc-deal-')), {
  channel: 'chrome', headless: false, viewport: { width: 1100, height: 700 }, locale: 'en-US', args: ['--mute-audio']
})
await ctx.routeWebSocket(/.*/, () => {})
const page = ctx.pages()[0] ?? await ctx.newPage()
const errors = []
page.on('pageerror', e => errors.push(String(e.stack ?? e).slice(0, 400)))
const log = (...a) => console.log(...a)
const wait = (ms) => page.waitForTimeout(ms)
const shot = async (name) => { await page.screenshot({ path: join(OUT, name + '.png') }); log('shot', name) }
const until = async (what, fn, ms = 30000) => {
  for (let t = 0; t < ms; t += 250) { const v = await page.evaluate(fn); if (v) return v; await wait(250) }
  throw new Error('timed out: ' + what)
}
try {
  await page.goto(URL, { waitUntil: 'load', timeout: 600000 })
  log('title', await page.title())
  await page.waitForFunction(() => window.__game && window.__game.app.mode && window.__game.hud.phase !== 'boot', null, { timeout: 600000 })
  await page.waitForSelector('.hero-choice .hero-choice__card', { timeout: 120000 })
  await wait(1000)
  await page.locator('.hero-choice [data-hero="m"]').click({ force: true })
  // Skip the film (Escape), then wait for the level.
  for (let i = 0; i < 400; i++) {
    const s = await page.evaluate(() => ({ film: !!document.querySelector('.intro'), zone: window.__game.zone()?.setup?.zone }))
    if (!s.film && s.zone === 'plains') break
    if (s.film && i % 8 === 0) await page.keyboard.press('Escape')
    await wait(250)
  }
  await wait(2500)
  log('offer at start', await page.evaluate(() => window.__game.zone().sim.camp?.offer))
  // Beat everyone but the chief, then the chief (by the hero's own hand, so the victory and the drop run as in play).
  await page.evaluate(async () => {
    const z = window.__game.zone(); const sim = z.sim
    const cb = await import('/src/game/sim/combat.ts')
    const chief = sim.units.find(u => u.alive && u.team !== sim.hero.unit.team && u.kind === 'banditChief')
    window.__chief = chief?.id
    for (const u of sim.units) if (u.alive && u !== chief && u.team !== sim.hero.unit.team && u.rank !== 'npc') cb.dealDamage(sim, sim.hero.unit, u, 1e9, { type: 'true', canCrit: false })
    if (chief) { const h = sim.hero.unit; h.x = h.px = chief.x; h.z = h.pz = chief.z + 3; z.cam.snap() }
  })
  await wait(1500)
  log('chief', await page.evaluate(() => window.__chief))
  await page.evaluate(async () => {
    const z = window.__game.zone(); const sim = z.sim
    const cb = await import('/src/game/sim/combat.ts')
    for (const u of sim.units) if (u.alive && u.team !== sim.hero.unit.team && u.rank !== 'npc') cb.dealDamage(sim, sim.hero.unit, u, 1e9, { type: 'true', canCrit: false })
  })
  // The offer: the decision window on the field.
  await until('the offer', () => !!document.querySelector('.choice[data-choice="deal"]') || !!document.querySelector('.dialog__tap'), 40000)
  await wait(900)
  await shot('d0-offer-line')
  for (let i = 0; i < 12; i++) {
    if (await page.locator('.choice[data-choice="deal"]').count()) break
    await page.locator('.dialog__tap').click({ force: true }).catch(() => {})
    await wait(700)
  }
  await wait(500)
  await shot('d1-choices')
  const gold0 = await page.evaluate(async () => (await import('/src/game/state/profile.ts')).profile.gold)
  await page.locator('.choice[data-choice="deal"]').click()
  // Tap through the deal's lines.
  for (let i = 0; i < 20; i++) {
    const open = await page.evaluate(() => !!document.querySelector('.dialog__tap'))
    if (!open) break
    await page.locator('.dialog__tap').click({ force: true }).catch(() => {})
    await wait(700)
  }
  const after = await page.evaluate(async () => {
    const p = (await import('/src/game/state/profile.ts')).profile
    return { gold: p.gold, sold: p.world.flags.includes('teachersSold'), done: p.quests.done.banditChief }
  })
  log('after the deal', JSON.stringify({ gold0, ...after }))
  await shot('d2-outcome')
  await page.getByRole('button', { name: 'Continue' }).click({ force: true })
  await wait(700)
  await shot('d2b-card')
  await until('sold', () => window.__game.zone().sim.camp?.offer === 'sold', 15000)
  const cage = await page.evaluate(() => { const sim = window.__game.zone().sim; return { captives: sim.captives.length, key: sim.cageKey, cage: sim.chests.find(c => c.role === 'cage')?.state, shown: (() => { let n = 0; window.__game.zone().props.root.traverse(o => { if (o.visible === false) n++ }); return n })(), blood: sim.camp.blood } })
  log('cage', JSON.stringify(cage))
  await wait(2500)
  await shot('d3-walk')
  await until('Sangrel arrives', () => window.__game.zone().sim.camp?.blood?.phase === 'there', 40000)
  await wait(1200)
  await shot('d4-there')
  await until('his card', () => !!document.querySelector('[data-mentor-card]'), 15000)
  await wait(800)
  await shot('d5-card')
  await page.locator('[data-mentor-take]').click({ force: true })
  await wait(1200)
  const learned = await page.evaluate(async () => {
    const p = (await import('/src/game/state/profile.ts')).profile
    return { flask: JSON.stringify(p).includes('sanguineFlask'), foundBlood: p.world.flags.includes('foundBlood') }
  })
  log('learned', JSON.stringify(learned))
  await shot('d6-after')
  log('can leave', await page.evaluate(() => { const z = window.__game.zone(); return typeof z.canLeave === 'function' ? z.canLeave() : z.canLeave }))
} catch (e) {
  log('FAILED', String(e).slice(0, 300))
  await shot('zz-fail').catch(() => {})
}
log('errors', JSON.stringify([...new Set(errors)]))
await ctx.close().catch(() => {}); process.exit(0)
