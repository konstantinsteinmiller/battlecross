#!/usr/bin/env node
/**
 * #289 idea 6 on a RUNNING dev server: the camp's lesson window opened on the first level, a card chosen, then a later skill of its
 * school tapped; desktop and a phone held upright. Frames to reports/camp-path/.
 *   node scripts/campPath-probe.mjs [http://localhost:2194/]
 */
import { mkdirSync, mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright-core'
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const URL = process.argv[2] ?? 'http://localhost:2194/'
const OUT = resolve(root, 'reports/camp-path'); mkdirSync(OUT, { recursive: true })
const errors = []
for (const view of [{ name: 'desktop', w: 1100, h: 700, s: 1, mobile: false }, { name: 'phone', w: 390, h: 844, s: 3, mobile: true }]) {
  const ctx = await chromium.launchPersistentContext(mkdtempSync(join(tmpdir(), 'bc-path-')), {
    channel: 'chrome', headless: false, viewport: { width: view.w, height: view.h }, deviceScaleFactor: view.s, isMobile: view.mobile, hasTouch: view.mobile, locale: 'en-US', args: ['--mute-audio']
  })
  await ctx.routeWebSocket(/.*/, () => {})
  const page = ctx.pages()[0] ?? await ctx.newPage()
  page.on('pageerror', e => errors.push(String(e.stack ?? e).slice(0, 300)))
  await page.goto(URL, { waitUntil: 'load', timeout: 600000 })
  if (view.name === 'desktop') console.log('title', await page.title())
  await page.waitForFunction(() => window.__game && window.__game.app.mode && window.__game.hud.phase !== 'boot', null, { timeout: 600000 })
  await page.waitForSelector('.hero-choice .hero-choice__card', { timeout: 120000 })
  await page.waitForTimeout(1000)
  await page.locator('.hero-choice [data-hero="m"]').click({ force: true })
  for (let i = 0; i < 400; i++) {
    const s = await page.evaluate(() => ({ film: !!document.querySelector('.intro'), zone: window.__game.zone()?.setup?.zone }))
    if (!s.film && s.zone === 'plains') break
    if (s.film && i % 8 === 0) await page.keyboard.press('Escape')
    await page.waitForTimeout(250)
  }
  await page.waitForTimeout(2000)
  await page.evaluate(async () => { const p = (await import('/src/game/state/profile.ts')).profile; p.gold = 500; (await import('/src/game/flow.ts')).flow.modal = 'campPick' })
  await page.waitForSelector('[data-pick]', { timeout: 15000 })
  await page.waitForTimeout(800)
  await page.locator('[data-pick="beastcaller"]').click({ force: true })
  await page.waitForTimeout(900)
  const steps = await page.locator('[data-path-skill]').evaluateAll(els => els.map(e => e.getAttribute('data-path-skill')))
  console.log(view.name, 'path', JSON.stringify(steps), 'line', await page.locator('.pick__becomes').textContent().catch(() => '-'))
  await page.screenshot({ path: join(OUT, `${view.name}-1-chosen.png`) })
  await page.locator('[data-path-skill="wildHunt"]').scrollIntoViewIfNeeded()
  await page.locator('[data-path-skill="wildHunt"]').click({ force: true })
  await page.waitForTimeout(900)
  console.log(view.name, 'card', await page.locator('.pick__card-in-hand .skill-card__name').textContent())
  await page.screenshot({ path: join(OUT, `${view.name}-2-peek.png`) })
  await ctx.close().catch(() => {})
}
console.log('errors', JSON.stringify([...new Set(errors)]))
process.exit(0)
