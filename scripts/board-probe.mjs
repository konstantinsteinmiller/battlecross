#!/usr/bin/env node
/**
 * The notice board's "Read" prompt in Sunford on a RUNNING dev server (owner, 2026-12-15: the paper one read low-contrast): the
 * hero stood at the board, desktop and phone. Frames to reports/board/.
 *   node scripts/board-probe.mjs [http://localhost:2194/] [lang]
 */
import { mkdirSync, mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright-core'
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const URL = process.argv[2] ?? 'http://localhost:2194/'
const LANG = process.argv[3] ?? 'de'
const OUT = resolve(root, 'reports/board'); mkdirSync(OUT, { recursive: true })
const errors = []
for (const view of [{ name: 'desktop', w: 1100, h: 700, s: 1, mobile: false }, { name: 'phone', w: 390, h: 844, s: 3, mobile: true }]) {
  const ctx = await chromium.launchPersistentContext(mkdtempSync(join(tmpdir(), 'bc-board-')), {
    channel: 'chrome', headless: false, viewport: { width: view.w, height: view.h }, deviceScaleFactor: view.s, isMobile: view.mobile, hasTouch: view.mobile, locale: LANG, args: ['--mute-audio']
  })
  await ctx.routeWebSocket(/.*/, () => {})
  const page = ctx.pages()[0] ?? await ctx.newPage()
  page.on('pageerror', e => errors.push(String(e.stack ?? e).slice(0, 300)))
  await page.goto(URL, { waitUntil: 'load', timeout: 600000 })
  await page.waitForFunction(() => window.__game && window.__game.app.mode && window.__game.hud.phase !== 'boot', null, { timeout: 600000 })
  await page.waitForSelector('.hero-choice .hero-choice__card', { timeout: 120000 })
  await page.waitForTimeout(800)
  await page.locator('.hero-choice [data-hero="m"]').click({ force: true })
  for (let i = 0; i < 400; i++) {
    const s = await page.evaluate(() => ({ film: !!document.querySelector('.intro'), zone: window.__game.zone()?.setup?.zone }))
    if (!s.film && s.zone === 'plains') break
    if (s.film && i % 8 === 0) await page.keyboard.press('Escape')
    await page.waitForTimeout(250)
  }
  await page.waitForTimeout(1500)
  await page.evaluate(async () => {
    const p = await import('/src/game/state/profile.ts')
    p.clearNode('plains'); p.profile.world.flags.push('undercroftDone')
    await (await import('/src/game/flow.ts')).travel('sunford')
  })
  for (let i = 0; i < 240; i++) {
    const ok = await page.evaluate(() => { const z = window.__game.zone(); return !!z && z.setup?.kind === 'town' && !!z.boardSpot?.() })
    if (ok) break
    await page.waitForTimeout(250)
  }
  await page.waitForTimeout(2500)
  // Close whatever greets the hero, then stand him at the board.
  for (let i = 0; i < 120; i++) {
    const busy = await page.evaluate(async () => { const f = (await import('/src/game/flow.ts')).flow; const tk = (await import('/src/game/talk.ts')).talk; const d = document.querySelector('.dialog'); return !!(f.talk || f.modal || tk.line || (d && getComputedStyle(d).display !== 'none')) })
    if (!busy) break
    const next = page.locator('.dialog__close, .dialog__tap:not([disabled])').first()
    if (await next.count()) await next.click({ force: true }).catch(() => {}); else await page.keyboard.press('Escape')
    await page.waitForTimeout(400)
  }
  await page.waitForTimeout(1000)
  await page.evaluate(() => { const z = window.__game.zone(); const b = z.boardSpot(); const h = z.sim.hero.unit; h.x = h.px = b.ax; h.z = h.pz = b.az; z.cam.snap() })
  let quiet = 0
  for (let i = 0; i < 150 && quiet < 6; i++) {
    const up = await page.evaluate(async () => { const d = document.querySelector('.dialog'); const f = (await import('/src/game/flow.ts')).flow; return f.modal ? 'modal' : !!d && getComputedStyle(d).display !== 'none' })
    if (up === 'modal') { quiet = 0; await page.getByText('In der Stadt bleiben').first().click({ force: true }).catch(() => page.keyboard.press('Escape')) } else if (up) { quiet = 0; await page.locator('.dialog__close, .dialog__tap:not([disabled])').first().click({ force: true }).catch(() => {}) } else quiet++
    await page.waitForTimeout(400)
  }
  await page.evaluate(() => { const z = window.__game.zone(); const b = z.boardSpot(); const h = z.sim.hero.unit; h.x = h.px = b.ax; h.z = h.pz = b.az; z.cam.snap() })
  await page.waitForTimeout(2000)
  const over = await page.evaluate(() => { const z = window.__game.zone(); const b = z.boardSpot(); const p = { x: 0, y: 0 }; z.project(b.x, 2.1, b.z, p); const h = z.sim.hero.unit; return { hero: [Math.round(h.x), Math.round(h.z)], board: [Math.round(b.x), Math.round(b.z), Math.round(b.ax), Math.round(b.az)], order: z.sim.hero.order.kind, dhtml: document.querySelector('.dialog')?.className, btns: [...document.querySelectorAll('.dialog button')].map(b => b.className + (b.disabled ? '!' : '') + ':' + b.textContent.trim().slice(0, 20)), dlg: !!document.querySelector('.dialog') && getComputedStyle(document.querySelector('.dialog')).display, p, interact: window.__game.hud.interactBoard, stack: document.elementsFromPoint(p.x, p.y).slice(0, 6).map(e => e.className?.toString?.().slice(0, 50) ?? e.tagName) } })
  console.log(view.name, 'over', JSON.stringify(over))
  const shown = await page.evaluate(() => { const el = document.querySelector('.board-prompt__row'); if (!el) return null; const r = el.getBoundingClientRect(); const cs = getComputedStyle(el.querySelector('.board-prompt__label')); return { w: Math.round(r.width), h: Math.round(r.height), x: Math.round(r.x), y: Math.round(r.y), color: cs.color, shadow: cs.textShadow.slice(0, 60) } })
  console.log(view.name, JSON.stringify(shown))
  await page.screenshot({ path: join(OUT, `${view.name}.png`) })
  if (shown) await page.screenshot({ path: join(OUT, `${view.name}-prompt.png`), clip: { x: Math.max(0, shown.x - 60), y: Math.max(0, shown.y - 50), width: shown.w + 120, height: shown.h + 140 } })
  await ctx.close().catch(() => {})
}
console.log('errors', JSON.stringify([...new Set(errors)]))
process.exit(0)
