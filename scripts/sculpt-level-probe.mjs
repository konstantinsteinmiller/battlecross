#!/usr/bin/env node
/**
 * The first level's sculpted cast (#300) on a RUNNING dev server: a fresh save, the film skipped, the hero stood beside each group in
 * turn and a frame taken; the load's marks, the frame rate and what is drawn printed.
 *   node scripts/sculpt-level-probe.mjs <out folder> [desktop|phone] [query, e.g. sculpt=0] [url] [kinds,comma] [cpu throttle]
 */
import { mkdirSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { chromium } from 'playwright-core'
const [OUT, DEV = 'desktop', Q = '', URL = 'http://127.0.0.1:5893/', KINDS = '', CPU = '1'] = process.argv.slice(2)
mkdirSync(OUT, { recursive: true })
const v = DEV === 'phone' ? { width: 390, height: 844, s: 3, mobile: true } : { width: 1280, height: 720, s: 2, mobile: false }
const dir = mkdtempSync(join(tmpdir(), 'bc-sculpt-'))
const ctx = await chromium.launchPersistentContext(dir, { channel: 'chrome', headless: false, viewport: { width: v.width, height: v.height }, deviceScaleFactor: v.s, isMobile: v.mobile, hasTouch: v.mobile, locale: 'en-US', args: ['--mute-audio', '--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding'] })
await ctx.routeWebSocket(/.*/, () => {})
const page = ctx.pages()[0] ?? await ctx.newPage()
const errors = []
page.on('pageerror', e => errors.push(String(e.stack ?? e).slice(0, 300)))
page.on('console', m => { if (m.type() === 'error' || m.text().includes('[sculpt]')) errors.push(m.text().slice(0, 200)) })
const wait = ms => page.waitForTimeout(ms)
try {
  if (CPU !== '1') await (await ctx.newCDPSession(page)).send('Emulation.setCPUThrottlingRate', { rate: Number(CPU) })
  await page.goto(`${URL}${Q ? `?${Q}` : ''}`, { waitUntil: 'load', timeout: 90000 })
  await page.waitForSelector('.hero-choice', { timeout: 120000 })
  await wait(800)
  await page.locator('.hero-choice').click({ force: true })
  for (let i = 0; i < 300; i++) {
    const up = await page.evaluate(() => !document.querySelector('.intro') && (() => { const z = window.__game.zone(); return !!z && z.setup?.zone === 'plains' && !z.sim.hero.unit.statuses.some(q => q.id === 'knockdown') })())
    if (up) break
    if (i % 6 === 0) await page.keyboard.press('Escape')
    await wait(250)
  }
  await wait(2500)
  const marks = await page.evaluate(() => performance.getEntriesByType('mark').filter(m => m.name.startsWith('zone:')).map(m => `${m.name.slice(5)} ${Math.round(m.startTime)}`))
  console.log('marks', marks.join(' | '))
  const who = await page.evaluate(() => { const z = window.__game.zone(), h = z.sim.hero.unit; h.s.maxHp = h.hp = 1e7; z.sim.books?.splice(0); const seen = {}; for (const u of z.sim.units) if (u !== h && u.alive !== undefined) (seen[u.kind + (u.variant ? '.' + u.variant : '')] ??= [u.id, +u.x.toFixed(1), +u.z.toFixed(1)]); return seen })
  const rigs = await page.evaluate(() => { const out = {}; for (const [id, w] of window.__game.zone().views) { const u = window.__game.zone().sim.get(id); out[u?.kind ?? id] = w.v.rig.tris + (w.v.rig.bones.gripR || w.v.rig.material.defines.CEL_SOFT !== undefined ? ' S' : ' drawn') } return out })
  console.log('rigs', JSON.stringify(rigs))
  await page.screenshot({ path: join(OUT, `${DEV}-hero.png`) })
  for (const [k, [id]] of Object.entries(who)) {
    if (KINDS && !KINDS.split(',').includes(k)) continue
    const ok = await page.evaluate((id) => {
      const z = window.__game.zone(), h = z.sim.hero.unit, u = z.sim.get(id)
      if (!u) return false
      h.x = h.px = u.x + 1.5; h.z = h.pz = u.z + 1.3; h.hasGoal = false; h.hp = h.s.maxHp; z.cam.zoom = 0.6; z.cam.snap(); return true
    }, id)
    if (!ok) { console.log('gone', k); continue }
    await wait(450)
    // (A lesson's card or a talk in the way.)
    if (await page.locator('.fmodal button, .modal button').count().catch(() => 0)) { await page.locator('.fmodal button, .modal button').first().click({ force: true, timeout: 500 }).catch(() => {}); await wait(300) }
    const p = await page.evaluate((id) => { const z = window.__game.zone(), u = z.sim.get(id) ?? z.sim.hero.unit, q = { x: 0, y: 0 }; z.project(u.x, 0.6, u.z, q); return q }, id)
    const w = Math.min(480, v.width), hh = 340, at = (c, size, max) => Math.round(Math.max(0, Math.min(max - size, c - size / 2)))
    await page.screenshot({ path: join(OUT, `${DEV}-${k}.png`), clip: { x: at(p.x, w, v.width), y: at(p.y, hh, v.height), width: w, height: hh } })
  }
  const fps = await page.evaluate(() => new Promise((res) => { const t = []; let l = performance.now(); const f = (n) => { t.push(n - l); l = n; if (t.length < 150) requestAnimationFrame(f); else { t.sort((a, b) => a - b); res({ p50: t[75].toFixed(1), p95: t[142].toFixed(1) }) } }; requestAnimationFrame(f) }))
  console.log('frame ms', JSON.stringify(fps), 'draw', JSON.stringify(await page.evaluate(() => { const r = window.__game.renderer?.info ?? window.__game.app?.renderer?.info; return r ? { calls: r.render.calls, tris: r.render.triangles } : null })))
} catch (e) { console.log('FAILED', String(e).slice(0, 300)); await page.screenshot({ path: join(OUT, 'failed.png') }).catch(() => {}) }
console.log('errors', JSON.stringify(errors.slice(0, 6)))
await ctx.close()
rmSync(dir, { recursive: true, force: true })
