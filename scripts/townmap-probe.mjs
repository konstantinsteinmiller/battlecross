#!/usr/bin/env node
/**
 * The town map on a RUNNING dev server (#292): every town's small map and its fullscreen version, on desktop and phone, with
 * where each marker stands against where the person stands. Frames to reports/townmap/.
 *   node scripts/townmap-probe.mjs [http://localhost:5893/] [desktop,phone,land] [sunford,oakhaven,...] [tag] [--inside]
 */
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright-core'
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const URL = process.argv[2] ?? 'http://localhost:5893/'
const VIEWS = (process.argv[3] ?? 'desktop,phone,land').split(',')
const TOWNS = (process.argv[4] ?? 'sunford').split(',')
const TAG = process.argv[5] ?? ''
const INSIDE = process.argv.includes('--inside')
const OUT = resolve(root, 'reports/townmap'); mkdirSync(OUT, { recursive: true })
const ALL = {
  desktop: { w: 1280, h: 720, s: 1, mobile: false },
  phone: { w: 390, h: 844, s: 3, mobile: true },
  land: { w: 844, h: 390, s: 3, mobile: true }
}
const errors = []
for (const name of VIEWS) {
  const view = ALL[name]
  const ctx = await chromium.launchPersistentContext(mkdtempSync(join(tmpdir(), 'bc-townmap-')), {
    channel: 'chrome', headless: false, viewport: { width: view.w, height: view.h }, deviceScaleFactor: view.s, isMobile: view.mobile, hasTouch: view.mobile, locale: 'en', args: ['--mute-audio', '--disable-backgrounding-occluded-windows', '--disable-features=CalculateNativeWinOcclusion']
  })
  await ctx.routeWebSocket(/.*/, () => {})
  // No sound: the audio device of a busy PC has taken whole test browsers down.
  await ctx.addInitScript(() => { delete window.AudioContext; delete window.webkitAudioContext })
  const page = ctx.pages()[0] ?? await ctx.newPage()
  page.on('pageerror', e => errors.push(String(e.stack ?? e).slice(0, 300)))
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text().slice(0, 200)) })
  await page.goto(URL, { waitUntil: 'load', timeout: 600000 })
  const until = async (fn, arg, ms = 90000) => { const t = Date.now(); while (Date.now() - t < ms) { if (await page.evaluate(fn, arg).catch(() => false)) return true; await page.waitForTimeout(250) } throw new Error('timed out: ' + String(fn).slice(0, 120)) }
  await until(() => !!(window.__game && window.__game.app.mode && window.__game.hud.phase !== 'boot'), null, 300000)
  // A save that was last in the town boots straight into it: no film, no first level.
  const enter = async (town) => {
    await page.evaluate(async (t) => {
      const p = await import('/src/game/state/profile.ts')
      const w = p.profile.world
      for (const n of ['plains', 'hollows', 'woods', 'sunford', 'outskirts', 'mines', 'oakhaven', 'silverbridge', 'ironhold']) p.clearNode(n)
      for (const f of ['undercroftDone', 'kingAnswered', 'arenaOpen', 'maraWoods']) if (!w.flags.includes(f)) w.flags.push(f)
      w.at = t; p.markTip((await import('/src/game/data/kingCall.ts')).KING_CALL_TIP)
      p.saveProfile()
      ;(await import('/src/use/useGameState.ts')).flushPersist()
    }, town)
    await page.waitForTimeout(400)
    await page.reload({ waitUntil: 'load' })
  }
  for (const town of TOWNS) {
    await enter(town)
    await until(t => { const z = window.__game.zone(); return z?.setup?.kind === 'town' && z.setup.town === t }, town)
    const t0 = Date.now()
    await until(async () => { const m = await import('/src/game/state/townMap.ts'); return !!m.townShot?.canvas }, null, 20000).then(() => console.log(town, name, 'picture after', Date.now() - t0, 'ms'), () => console.log(town, name, 'NO PICTURE'))
    const raw = await page.evaluate(async () => (await import('/src/game/state/townMap.ts')).townShot?.canvas?.toDataURL('image/png') ?? '')
    if (raw) writeFileSync(join(OUT, `${TAG}${town}-${name}-raw.png`), Buffer.from(raw.split(',')[1], 'base64'))
    // Close whatever greets the hero.
    let quiet = 0
    for (let i = 0; i < 160 && quiet < 4; i++) {
      const busy = await page.evaluate(async () => { const f = (await import('/src/game/flow.ts')).flow; const d = document.querySelector('.dialog'); return !!(f.talk || f.modal || (d && getComputedStyle(d).display !== 'none')) })
      if (!busy) quiet++
      else {
        quiet = 0
        const next = page.locator('.dialog__close, .dialog__tap:not([disabled])').first()
        if (await next.count()) await next.click({ force: true }).catch(() => {}); else await page.keyboard.press('Escape')
      }
      await page.waitForTimeout(300)
    }
    await page.waitForSelector('[data-town-minimap]', { timeout: 9000 }).catch(async (e) => { console.log('no small map', JSON.stringify(await page.evaluate(async () => { const f = (await import('/src/game/flow.ts')).flow; const { townDots } = await import('/src/components/hud/townMapPaint.ts'); return { screen: f.screen, talk: f.talk, modal: f.modal, dots: townDots(window.__game.zone()).length, folk: window.__game.zone().sim.units.filter(u => u.npc).map(u => u.npc) } }))); await page.screenshot({ path: join(OUT, 'none.png') }); throw e })
    await page.waitForTimeout(2500)
    const base = `${TAG}${town}-${name}`
    await page.screenshot({ path: join(OUT, `${base}.png`) })
    const box = await page.locator('[data-town-minimap]').boundingBox()
    await page.screenshot({ path: join(OUT, `${base}-mini.png`), clip: { x: Math.max(0, box.x - 4), y: Math.max(0, box.y - 4), width: box.width + 8, height: box.height + 8 } })
    await page.locator('[data-town-minimap] button').click({ force: true })
    await page.waitForSelector('[data-town-map]', { timeout: 10000 })
    await page.waitForTimeout(1200)
    await page.screenshot({ path: join(OUT, `${base}-full.png`) })
    const info = await page.evaluate(() => {
      const z = window.__game.zone(); const c = document.querySelector('.tmap__map'); const r = c.getBoundingClientRect(); const m = document.querySelector('.mini__map')
      return { grid: [z.sim.grid.w, z.sim.grid.h], canvas: [c.width, c.height], css: [Math.round(r.width), Math.round(r.height)], mini: m && [m.width, m.height, m.clientWidth, m.clientHeight], pins: document.querySelectorAll('.tmap__pin').length, shot: window.__game.zone().townShotMs }
    })
    console.log(base, JSON.stringify(info))
    // The first teacher's card, picked from the key.
    const key = page.locator('button.tmap__key').nth(2)
    if (await key.count()) await key.click({ force: true })
    await page.waitForTimeout(500)
    await page.screenshot({ path: join(OUT, `${base}-card.png`) })
    await page.keyboard.press('Escape')
    await page.keyboard.press('Escape')
    await page.waitForTimeout(500)
    if (!INSIDE) continue
    // Taken while he stands in a house: its roof is on in the picture, and lifted in the game before and after.
    const inside = await page.evaluate(async () => {
      const z = window.__game.zone(); const m = await import('/src/game/state/townMap.ts'); const h = z.sim.hero.unit
      const wait = ms => new Promise(r => setTimeout(r, ms))
      const cut = z.town.cuts[0]; h.x = h.px = cut.dx; h.z = h.pz = cut.dz - 2; z.cam.snap(); await wait(1500)
      const before = { open: z.town.open, a: cut.a, roof: cut.group.visible }
      m.townShot.plan = null; m.townShot.canvas = null
      for (let i = 0; i < 60 && !m.townShot.canvas; i++) await wait(100)
      return { before, after: { open: z.town.open, a: cut.a, roof: cut.group.visible }, raw: m.townShot.canvas?.toDataURL('image/png') ?? '' }
    })
    if (inside.raw) writeFileSync(join(OUT, `${base}-inside-raw.png`), Buffer.from(inside.raw.split(',')[1], 'base64'))
    console.log('inside a house', JSON.stringify(inside.before), JSON.stringify(inside.after))
    await page.screenshot({ path: join(OUT, `${base}-inside.png`) })
  }
  await ctx.close().catch(() => {})
}
console.log('errors', JSON.stringify([...new Set(errors)]))
process.exit(0)
