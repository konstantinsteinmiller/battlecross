#!/usr/bin/env node
/**
 * The intro film's road camp (owner, 2026-12-15) on a RUNNING dev server: a fresh save picks its hero, the opening words are skipped,
 * and frames are taken in the prelude (the hero free before the dragon) and as the film plays. Desktop and phone; frames to
 * reports/intro-camp/.
 *   node scripts/intro-camp-probe.mjs [http://localhost:2298/]
 */
import { mkdirSync, mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright-core'
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const URL = process.argv[2] ?? 'http://localhost:2298/'
const OUT = resolve(root, 'reports/intro-camp'); mkdirSync(OUT, { recursive: true })
const errors = []
// (Read through the game's own handle: an import from the page can load a second copy of the module.)
const view = async (page) => page.evaluate(() => { const z = window.__game.zone(); return { t: z?.sim?.time ?? 0, teaser: !!z?.sim?.chests?.some(q => q.role === 'teaser') } })
for (const dev of [{ name: 'desktop', w: 1280, h: 720, s: 1, mobile: false }, { name: 'phone', w: 390, h: 844, s: 3, mobile: true }]) {
  const ctx = await chromium.launchPersistentContext(mkdtempSync(join(tmpdir(), 'bc-introcamp-')), {
    channel: 'chrome', headless: false, viewport: { width: dev.w, height: dev.h }, deviceScaleFactor: dev.s, isMobile: dev.mobile, hasTouch: dev.mobile, locale: 'en-US', args: ['--mute-audio']
  })
  await ctx.routeWebSocket(/.*/, () => {})
  const page = ctx.pages()[0] ?? await ctx.newPage()
  page.on('pageerror', e => errors.push(String(e.stack ?? e).slice(0, 300)))
  await page.goto(URL, { waitUntil: 'load', timeout: 600000 })
  await page.waitForFunction(() => window.__game && window.__game.app.mode && window.__game.hud.phase !== 'boot', null, { timeout: 600000 })
  await page.waitForSelector('.hero-choice .hero-choice__card', { timeout: 120000 })
  await page.waitForTimeout(800)
  await page.locator('.hero-choice [data-hero="m"]').click({ force: true })
  // The opening words on black: skipped (Skip skips only them in the prelude).
  await page.waitForTimeout(2500)
  const skip = page.getByText('Skip', { exact: true }).first()
  if (await skip.count()) await skip.click({ force: true }).catch(() => {})
  for (let i = 0; i < 120; i++) { if ((await view(page)).teaser) break; await page.waitForTimeout(250) }
  await page.waitForTimeout(1500)
  let n = 0
  for (const wait of [200, 1500, 3000, 4000]) {
    await page.waitForTimeout(wait)
    const v = await view(page)
    await page.screenshot({ path: join(OUT, `${dev.name}-${++n}.png`) })
    console.log(dev.name, n, JSON.stringify({ t: +v.t.toFixed(2), teaser: v.teaser }))
  }
  const chest = await page.evaluate(() => { const z = window.__game.zone(); const c = z?.sim.chests.find(q => q.role === 'teaser'); return c ? { state: c.state, x: c.x, z: c.z } : null })
  console.log(dev.name, 'teaser chest', JSON.stringify(chest))
  await ctx.close().catch(() => {})
}
console.log('errors', JSON.stringify([...new Set(errors)]))
process.exit(0)
