#!/usr/bin/env node
/**
 * The treasure chest and the mimic on a RUNNING dev server: a fresh save, the film skipped, then a chest shut, opening and open, and
 * (with `mimic`) the same chest as a mimic.
 *   node scripts/chest-probe.mjs [http://127.0.0.1:5893/] [desktop|phone] [mimic|finale]
 * Frames to reports/chest/.
 */
import { mkdirSync, mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright-core'
const OUT = resolve(dirname(fileURLToPath(import.meta.url)), '../reports/chest'); mkdirSync(OUT, { recursive: true })
const URL = process.argv[2] ?? 'http://127.0.0.1:5893/', DEV = process.argv[3] ?? 'desktop', MIMIC = process.argv[4] === 'mimic', FINALE = process.argv[4] === 'finale'
const v = DEV === 'phone' ? { width: 390, height: 844, s: 3, mobile: true } : { width: 1280, height: 720, s: 2, mobile: false }
const ctx = await chromium.launchPersistentContext(mkdtempSync(join(tmpdir(), 'bc-chest-')), { channel: 'chrome', headless: false, viewport: { width: v.width, height: v.height }, deviceScaleFactor: v.s, isMobile: v.mobile, hasTouch: v.mobile, locale: 'en-US', args: ['--mute-audio', '--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding'] })
await ctx.routeWebSocket(/.*/, () => {})
const page = ctx.pages()[0] ?? await ctx.newPage()
const errors = []
page.on('pageerror', e => errors.push(String(e.stack ?? e).slice(0, 300)))
const wait = ms => page.waitForTimeout(ms)
// The picture is cut round the chest, or the mimic once it is out.
let on = -1
const shot = async (n) => {
  const p = on < 0 ? null : await page.evaluate((id) => { const z = window.__game.zone(), c = z.sim.units.find(u => u.kind === 'mimic' && u.alive) ?? z.sim.chests[id], q = { x: 0, y: 0 }; z.project(c.x, 0.5, c.z, q); return { x: q.x, y: q.y } }, on)
  const w = Math.min(560, v.width), h = 400, at = (c, size, max) => Math.round(Math.max(0, Math.min(max - size, c - size / 2)))
  await page.screenshot({ path: join(OUT, `${DEV}-${n}.png`), ...(p ? { clip: { x: at(p.x, w, v.width), y: at(p.y, h, v.height), width: w, height: h } } : {}) })
  console.log('shot', n)
}
try {
  await page.goto(URL, { waitUntil: 'load', timeout: 90000 })
  console.log('title', await page.title())
  await page.waitForSelector('.hero-choice', { timeout: 90000 })
  await wait(800)
  await page.locator('.hero-choice').click({ force: true })
  for (let i = 0; i < 200; i++) {
    const s = await page.evaluate(() => ({ up: !document.querySelector('.intro') && (() => { const z = window.__game.zone(); return !!z && z.setup?.zone === 'plains' && !z.sim.hero.unit.statuses.some(q => q.id === 'knockdown') })() }))
    if (s.up) break
    if (i % 6 === 0) await page.keyboard.press('Escape')
    await wait(250)
  }
  await wait(2500)
  const list = await page.evaluate(() => { const s = window.__game.zone().sim; const h = s.hero.unit; h.s.maxHp = h.hp = 1e7; return s.chests.map(c => [c.id, c.tier, +c.x.toFixed(1), +c.z.toFixed(1), +(c.rot ?? c.facing ?? 0).toFixed(2), c.role ?? '', c.state]) })
  console.log('chests', JSON.stringify(list))
  // An ordinary chest (the finale's stands in its own light), its guards beaten.
  const plain = list.filter(c => c[6] === 'closed' && (FINALE ? c[5] === 'finale' : !/cage|finale/i.test(c[5])))
  const near = (id, dz = 2.0) => page.evaluate(([id, dz]) => { const z = window.__game.zone(), h = z.sim.hero.unit, c = z.sim.chests[id]; for (const u of z.sim.units) if (u.alive && u.team === 1 && !u.npc && Math.hypot(u.x - c.x, u.z - c.z) < 14) { u.hp = 0; u.alive = false } h.x = h.px = c.x + 1.7; h.z = h.pz = c.z + dz; h.hasGoal = false; z.cam.zoom = 0.45; z.cam.snap() }, [id, dz])
  const open = (id, mimic) => page.evaluate(([id, mimic]) => { const s = window.__game.zone().sim, c = s.chests[id]; if (mimic) { s.mimicLeft = 1; c.role = 'pack'; delete c.special } else s.mimicLeft = 0; c.guard = -1; s.hero.order.kind = 'chest'; s.hero.order.targetId = id; s.hero.order.chest = id }, [id, mimic])
  const state = id => page.evaluate(id => { const s = window.__game.zone().sim; return s.chests[id].state + ' opening=' + s.hero.opening + ' order=' + JSON.stringify(s.hero.order) + ' mimic=' + JSON.stringify(s.units.filter(u => u.kind === 'mimic').map(u => [u.alive, u.awake, u.variant, +u.x.toFixed(2), +u.z.toFixed(2)])) }, id)
  for (const c of plain.slice(0, 1)) {
    const mimic = MIMIC, k = mimic ? 'mimic' : FINALE ? 'finale' : 'chest'
    on = c[0]; await near(c[0], 0.9); await wait(1200)
    await shot(`${k}-shut`)
    await open(c[0], mimic)
    let was = 'closed'
    for (let i = 0; i < 40; i++) {
      await wait(100)
      const st = await state(c[0])
      const now = st.split(' ')[0] + (st.includes('mimic=[]') ? '' : '+mimic')
      if (now !== was) { console.log(c[0], st); was = now; await shot(`${k}-${now}`) }
      if (now === 'open' || now.includes('mimic')) break
    }
    console.log('end', c[0], await state(c[0]))
    if (mimic) for (const ms of [150, 300, 500, 700]) { await wait(ms); await shot(`${k}-after-${ms}`) }
    else { await wait(1200); await shot(`${k}-after`) }
  }
} catch (e) { console.log('FAILED', String(e).slice(0, 300)); await shot('failed') }
console.log('errors', JSON.stringify(errors))
await ctx.close()
