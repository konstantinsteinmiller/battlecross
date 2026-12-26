#!/usr/bin/env node
/**
 * Pictures of the towns on a RUNNING dev server (#310), sculpted (`?sculpt=1`) or drawn (`?sculpt=0`): the square, two streets, the first
 * houses from inside. A browser a town, three at a time.
 *   node scripts/town-shots.mjs <url> <out dir> [sunford,oakhaven,...] [desktop|phone|land] [1|0] [--rooms n]
 */
import { mkdirSync, mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { chromium } from 'playwright-core'
const args = process.argv.slice(2)
const ri = args.indexOf('--rooms'), ROOMS = ri < 0 ? 0 : +args.splice(ri, 2)[1]
const [URL, OUT, towns = 'sunford', name = 'desktop', arm = '1'] = args
mkdirSync(OUT, { recursive: true })
const view = { desktop: { w: 1280, h: 720, s: 1, mobile: false }, phone: { w: 390, h: 844, s: 3, mobile: true }, land: { w: 844, h: 390, s: 3, mobile: true } }[name]
const shoot = async (town) => {
  const errors = []
  const ctx = await chromium.launchPersistentContext(mkdtempSync(join(tmpdir(), 'bc-town-')), {
    channel: 'chrome', headless: false, viewport: { width: view.w, height: view.h }, deviceScaleFactor: view.s, isMobile: view.mobile, hasTouch: view.mobile, locale: 'en',
    args: ['--mute-audio', '--window-position=-2400,-2400', '--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding', '--disable-background-timer-throttling']
  })
  try {
    await ctx.routeWebSocket(/.*/, () => {})
    await ctx.addInitScript(() => { delete window.AudioContext; delete window.webkitAudioContext })
    const page = ctx.pages()[0] ?? await ctx.newPage()
    page.on('pageerror', e => errors.push(String(e.stack ?? e).slice(0, 300)))
    const until = async (fn, arg, ms = 90000) => { const t = Date.now(); while (Date.now() - t < ms) { if (await page.evaluate(fn, arg).catch(() => false)) return; await page.waitForTimeout(200) } throw new Error(`timeout: ${town}`) }
    const url = `${URL}?sculpt=${arm}`
    await page.goto(url, { waitUntil: 'load', timeout: 90000 })
    await until(() => !!(window.__game && window.__game.app.mode && window.__game.hud.phase !== 'boot'))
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
    await page.goto(url, { waitUntil: 'load' })
    await until(t => { const z = window.__game.zone(); return z?.setup?.kind === 'town' && z.setup.town === t && !!z.town }, town)
    let quiet = 0
    for (let i = 0; i < 80 && quiet < 4; i++) {
      const busy = await page.evaluate(async () => { const f = (await import('/src/game/flow.ts')).flow; const d = document.querySelector('.dialog'); return !!(f.talk || f.modal || (d && getComputedStyle(d).display !== 'none')) })
      if (!busy) quiet++
      else {
        quiet = 0
        const next = page.locator('.dialog__close, .dialog__tap:not([disabled])').first()
        if (await next.count()) await next.click({ force: true }).catch(() => {}); else await page.keyboard.press('Escape')
      }
      await page.waitForTimeout(250)
    }
    const at = (x, z) => page.evaluate(async ([x, z]) => { const m = window.__game.zone(), h = m.sim.hero.unit; h.x = h.px = x; h.z = h.pz = z; m.cam.snap(); await new Promise(r => setTimeout(r, 1300)) }, [x, z])
    const spots = await page.evaluate((rooms) => {
      const z = window.__game.zone(), t = z.plan?.town ?? z.town.plan.town, C = z.sim.grid.cell ?? 1.5, q = t.square
      const sx = (q.i0 + q.i1 + 1) / 2 * C, sz = (q.j0 + q.j1 + 1) / 2 * C
      const by = (a) => t.houses.filter(h => h.kind !== 'cottage').sort((p, r) => a * (p.i0 - r.i0))[0]
      const front = h => [(h.doorI + 0.5) * C, (h.j0 + h.cd) * C + 2.2]
      return { square: [sx, sz + 2], west: front(by(1)), east: front(by(-1)), rooms: z.town.cuts.slice(0, rooms).map(c => [c.dx, c.dz - 2]) }
    }, ROOMS)
    const base = join(OUT, `${town}-${name}${arm === '1' ? '' : '-drawn'}`)
    for (const k of ['square', 'west', 'east']) { await at(...spots[k]); await page.screenshot({ path: `${base}-${k}.png` }) }
    for (const [i, r] of spots.rooms.entries()) { await at(...r); await page.screenshot({ path: `${base}-room${i}.png` }) }
    const info = await page.evaluate(() => { const r = window.__game.zone().renderer ?? window.__game.renderer; return r?.info ? { calls: r.info.render.calls, tris: r.info.render.triangles } : null })
    console.log(town, name, arm, JSON.stringify(info), errors.length ? `errors ${JSON.stringify([...new Set(errors)])}` : 'no errors')
  } catch (e) { console.log(town, 'failed', String(e).slice(0, 200), JSON.stringify(errors.slice(0, 3))) } finally { await ctx.close().catch(() => {}) }
}
const todo = towns.split(',')
await Promise.all([0, 1, 2].map(async () => { for (let t; (t = todo.shift());) await shoot(t) }))
process.exit(0)
