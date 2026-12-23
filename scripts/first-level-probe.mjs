#!/usr/bin/env node
/**
 * The first level's batch of 2026-12-15 on a RUNNING dev server: a fresh save, the film skipped, then one stage per change.
 *   node scripts/first-level-probe.mjs [http://localhost:2299/] [stage,stage…] [desktop|phone]
 * Stages: hair (the hero up close), start (the camp by the spawn, the rat, the dog), river (the boat and its wreck),
 * book (the skill book and its card), leave (the way-out label). Frames to reports/first-level/.
 * The batch of 2026-12-16: intro (watched, not skipped: the hero's lines heard and the fight's length; HERO=f for the heroine),
 * dog (the greeting sit, then the lead to the bridge), lead (the hero walks the road: the dog 5 m and more ahead, in the picture), den (the wolves at the far end, the silver chest), bear (seen from the bank,
 * the dead at the corridor's mouth, waking her, the cub, her rage), book2 (the second book on the Chief's floor).
 * #294: gnomes (the little bridge north of the dummy, the gnomes at their ore, the overseer, their thanks and run, what they leave).
 */
import { mkdirSync, mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright-core'
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const URL = process.argv[2] ?? 'http://localhost:2299/'
const STAGES = (process.argv[3] ?? 'hair').split(',')
const DEV = process.argv[4] ?? 'desktop'
const OUT = resolve(root, 'reports/first-level'); mkdirSync(OUT, { recursive: true })
const view = DEV === 'phone' ? { width: 390, height: 844, s: 3, mobile: true } : { width: 1280, height: 720, s: 2, mobile: false }
const ctx = await chromium.launchPersistentContext(mkdtempSync(join(tmpdir(), 'bc-first-')), {
  channel: 'chrome', headless: false, viewport: { width: view.width, height: view.height }, deviceScaleFactor: view.s, isMobile: view.mobile, hasTouch: view.mobile, locale: 'en-US', args: ['--mute-audio']
})
await ctx.routeWebSocket(/.*/, () => {})
// Every voice file asked for, and every recording started (its length), with the page's clock.
await ctx.addInitScript(() => {
  window.__voiceLog = []
  const f = window.fetch
  window.fetch = function (u, ...rest) { const s = String(u && u.url ? u.url : u); if (s.includes('/audio/voice/')) window.__voiceLog.push(['get', Math.round(performance.now()), s.split('/').slice(-2).join('/')]); return f.call(this, u, ...rest) }
  const st = AudioBufferSourceNode.prototype.start
  AudioBufferSourceNode.prototype.start = function (...a) { const d = this.buffer ? this.buffer.duration : 0; if (d > 0.35) window.__voiceLog.push(['play', Math.round(performance.now()), Math.round(d * 100) / 100]); return st.apply(this, a) }
})
const page = ctx.pages()[0] ?? await ctx.newPage()
const errors = []
page.on('pageerror', e => errors.push(String(e.stack ?? e).slice(0, 400)))
const log = (...a) => console.log(...a)
const wait = (ms) => page.waitForTimeout(ms)
const shot = async (name, clip) => { await page.screenshot({ path: join(OUT, `${DEV}-${name}.png`), ...(clip ? { clip } : {}) }); log('shot', name) }
const until = async (what, fn, ms = 30000) => {
  for (let t = 0; t < ms; t += 250) { const v = await page.evaluate(fn); if (v) return v; await wait(250) }
  throw new Error('timed out: ' + what)
}
// Stand the hero at (x, z) and bring the camera with him.
const put = (x, z) => page.evaluate(([x, z]) => { const zn = window.__game.zone(); const h = zn.sim.hero.unit; h.x = h.px = x; h.z = h.pz = z; h.hasGoal = false; zn.cam.snap() }, [x, z])
try {
  await page.goto(URL, { waitUntil: 'load', timeout: 600000 })
  log('title', await page.title())
  await page.waitForFunction(() => window.__game && window.__game.app.mode && window.__game.hud.phase !== 'boot', null, { timeout: 600000 })
  await page.waitForSelector('.hero-choice .hero-choice__card', { timeout: 120000 })
  await wait(1000)
  // A slow portal CDN (LAT=ms): every request after the pick waits this long.
  if (process.env.LAT) { const cdp = await ctx.newCDPSession(page); await cdp.send('Network.enable'); await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: Number(process.env.LAT), downloadThroughput: 400 * 1024, uploadThroughput: 100 * 1024 }) }
  await page.locator(`.hero-choice [data-hero="${process.env.HERO ?? 'm'}"]`).click({ force: true })
  const t0 = Date.now()
  let fell = 0
  let lastPre = null
  const filmShots = process.env.SHOTS ? process.env.SHOTS.split(',').map(Number) : []
  const ivLog = []
  let ko = 0
  for (let i = 0; i < 400 || (STAGES.includes('intro') && Date.now() - t0 < 120000); i++) {
    const s = await page.evaluate(async () => ({ now: Math.round(performance.now()), iv: await import('/src/game/intro/runner.ts').then(m => ({ pre: m.introView.preluding, t: Math.round(m.introView.t * 10) / 10 })).catch(() => null), film: !!document.querySelector('.intro'), zone: window.__game.zone()?.setup?.zone, down: window.__game.zone()?.sim?.units?.some(u => u.kind === 'voidDrake' && !u.alive) ?? false, ko: window.__game.zone()?.sim?.hero?.unit?.statuses?.some(st => st.id === 'knockdown' && st.t > 1e6) ?? false }))
    if (s.ko && !ko) ko = Date.now() - t0
    if (STAGES.includes('intro') && s.iv && (s.iv.pre !== lastPre || (s.iv.t > 0 && i % 4 === 0))) { lastPre = s.iv.pre; ivLog.push([s.now, s.iv.pre ? 'prelude' : 'film', s.iv.t]) }
    // The player's part of the fight, in pictures.
    if (STAGES.includes('intro') && s.iv && !s.iv.pre && s.film && filmShots.length && s.iv.t >= filmShots[0]) { const at = filmShots.shift(); await shot(`intro-${at}`) }
    if (s.down && !fell) fell = Date.now() - t0
    if (!s.film && s.zone === 'plains') break
    if (i % 20 === 0) log('state', JSON.stringify(s))
    if (s.film && i % 8 === 0 && !STAGES.includes('intro')) await page.keyboard.press('Escape')
    await wait(STAGES.includes('intro') ? 60 : 250)
  }
  if (STAGES.includes('intro')) {
    log('intro', JSON.stringify({ hero: process.env.HERO ?? 'm', knockedOutAfterPickMs: ko, dragonDownAfterPickMs: fell, totalMs: Date.now() - t0 }))
    log('clock', JSON.stringify(ivLog))
    log('voices', JSON.stringify((await page.evaluate(() => window.__voiceLog ?? [])).filter(v => v[0] === 'get' || v[2] !== 2)))
  }
  await wait(3000)
  await until('the hero up', () => { const z = window.__game.zone(); return z && z.setup?.zone === 'plains' && !z.sim.hero.unit.statuses.some(s => s.id === 'knockdown') && !!document.querySelector('.goal') }, 90000).catch(e => log('wake', String(e)))
  if (STAGES.includes('hair')) {
    // The hero up close: the camera pulled right in on him.
    await page.evaluate(() => { const z = window.__game.zone(); z.cam.zoom = 0.35 })
    await wait(1200)
    const at = await page.evaluate(() => { const z = window.__game.zone(); const h = z.sim.hero.unit; const p = { x: 0, y: 0 }; z.project(h.x, 1.4, h.z, p); return p })
    await shot('hair', { x: Math.max(0, at.x - 160), y: Math.max(0, at.y - 160), width: 320, height: 320 })
    log('look', await page.evaluate(async () => { const p = (await import('/src/game/state/profile.ts')).profile; return JSON.stringify(p.inv.equipped) }))
    await page.evaluate(() => { window.__game.zone().cam.zoom = 1 })
    await wait(600)
  }
  if (STAGES.includes('dummy')) {
    // The first thing anyone clicks: the dummy, from where the hero wakes, with the coach's hints still up.
    for (const [name, dy] of [['dummy head', 1.6], ['dummy body', 0.9], ['dummy foot', 0.1]]) {
      await page.evaluate(() => { const z = window.__game.zone(); const h = z.sim.hero; h.order.kind = 'none'; h.order.targetId = 0; h.unit.targetId = 0; const d = z.sim.units.find(u => u.kind === 'trainingDummy'); if (d) d.hp = d.s.maxHp })
      const foe = await page.evaluate((dy) => { const z = window.__game.zone(); const g = z.sim.units.find(u => u.alive && u.kind === 'trainingDummy'); const p = { x: 0, y: 0 }; z.project(g.x, dy, g.z, p); return { id: g.id, x: p.x, y: p.y } }, dy)
      const top = await page.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y); return e ? e.tagName + '.' + String(e.className).slice(0, 40) : 'none' }, [foe.x, foe.y])
      if (view.mobile) await page.touchscreen.tap(foe.x, foe.y)
      else await page.mouse.click(foe.x, foe.y)
      await wait(120)
      log(name, Math.round(foe.x), Math.round(foe.y), top, await page.evaluate((id) => { const h = window.__game.zone().sim.hero; return h.order.kind + ' ' + (h.order.targetId === id ? 'on it' : h.order.targetId) }, foe.id))
      await wait(1500)
    }
    await shot('dummy')
  }
  if (STAGES.includes('click')) {
    // A click (or a tap) on a goblin: on its body, on its head, and just beside its feet. Does the hero go for it?
    for (const [name, dy, dxm] of [['body', 0.6, 0], ['head', 1.15, 0], ['beside', 0, 0.6]]) {
      await page.evaluate(() => { const z = window.__game.zone(); for (const u of z.sim.units) if (u.kind === 'goblin' && u.z > 100) { u.hp = u.s.maxHp; } })
      await put(view.mobile ? 26.5 : 30, 120.5)
      await page.evaluate(() => { const z = window.__game.zone(); const h = z.sim.hero; h.order.kind = 'none'; h.order.targetId = 0; h.unit.targetId = 0 })
      await wait(700)
      const foe = await page.evaluate(([dy, dxm]) => { const z = window.__game.zone(); const g = z.sim.units.filter(u => u.alive && u.kind === 'goblin' && u.z > 100).sort((p, q) => q.x - p.x)[0]; const p = { x: 0, y: 0 }; z.project(g.x + dxm, dy, g.z, p); return { id: g.id, x: p.x, y: p.y } }, [dy, dxm])
      if (view.mobile) await page.touchscreen.tap(foe.x, foe.y)
      else await page.mouse.click(foe.x, foe.y)
      await wait(120)
      log(name, Math.round(foe.x), Math.round(foe.y), await page.evaluate((id) => { const h = window.__game.zone().sim.hero; return h.order.kind + ' ' + (h.order.targetId === id ? 'on it' : h.order.targetId) }, foe.id))
    }
    // A drag that ends half a metre beside a goblin's feet, from the hero's own side: a walk, not an attack.
    await put(view.mobile ? 26.5 : 30, 120.5)
    await page.evaluate(() => { const z = window.__game.zone(); const h = z.sim.hero; h.order.kind = 'none'; h.order.targetId = 0; h.unit.targetId = 0 })
    await wait(500)
    const g = await page.evaluate(() => { const z = window.__game.zone(); const g = z.sim.units.filter(u => u.alive && u.kind === 'goblin' && u.z > 100).sort((p, q) => q.x - p.x)[0]; const h = z.sim.hero.unit; const a = { x: 0, y: 0 }; const b = { x: 0, y: 0 }; z.project(h.x, 0.5, h.z, a); z.project(g.x, 0, g.z + g.r + 0.6, b); return { id: g.id, a, b } })
    if (!view.mobile) {
      await page.mouse.move(g.a.x, g.a.y)
      await page.mouse.down()
      for (let k = 1; k <= 12; k++) { await page.mouse.move(g.a.x + ((g.b.x - g.a.x) * k) / 12, g.a.y + ((g.b.y - g.a.y) * k) / 12); await wait(16) }
      await page.mouse.up()
      await wait(120)
      log('drag beside', await page.evaluate((id) => { const h = window.__game.zone().sim.hero; return h.order.kind + ' ' + (h.order.targetId === id ? 'on it' : h.order.targetId) }, g.id))
    }
  }
  if (STAGES.includes('map')) {
    // Where things stand on the landing and the way west (m).
    log('map', await page.evaluate(() => {
      const z = window.__game.zone(); const s = z.sim; const r = (v) => Math.round(v * 10) / 10
      return JSON.stringify({
        hero: [r(s.hero.unit.x), r(s.hero.unit.z)], dmg: s.hero.unit.s.baseDmg, crit: s.hero.unit.s.crit, level: s.level,
        units: s.units.filter(u => u.alive && u.z > 60 * 1.5 * 0 ).map(u => [u.kind, r(u.x), r(u.z), u.team, u.group ?? null]),
        chests: (s.chests ?? []).map(c => [c.id, c.tier, r(c.x), r(c.z), c.role ?? null]),
        gate: s.gate ? [r(s.gate.x), r(s.gate.z)] : null, cart: s.cart ? [r(s.cart.x), r(s.cart.z)] : null,
        pieces: (z.plan?.dressing ?? z.setup?.plan?.dressing ?? []).length
      })
    }))
  }
  // Nothing on this level hurts the hero while the later stages look around.
  await page.evaluate(() => { const h = window.__game.zone().sim.hero.unit; h.s.maxHp = h.hp = 1e7 })
  if (STAGES.includes('start')) {
    // The camp by the landing (tent south, fire south-east), the dog with the Sunford look; then the rat on the road west.
    await shot('start')
    log('start', await page.evaluate(() => {
      const s = window.__game.zone().sim; const r = (v) => Math.round(v * 10) / 10
      const dog = s.dog && s.dog.unit ? s.units.find(u => u.id === s.dog.unit) : null
      const rat = s.units.find(u => u.kind === 'strayRat')
      return JSON.stringify({ hero: [r(s.hero.unit.x), r(s.hero.unit.z)], dog: dog ? [dog.kind, r(dog.x), r(dog.z)] : null, rat: rat ? [r(rat.x), r(rat.z), rat.hp] : null })
    }))
    const rat = await page.evaluate(() => { const u = window.__game.zone().sim.units.find(u => u.kind === 'strayRat'); return u ? { x: u.x, z: u.z } : null })
    if (rat) {
      await put(rat.x + 3.5, rat.z + 0.5)
      await wait(900)
      await shot('rat')
    }
  }
  if (STAGES.includes('river')) {
    // Along the bank to the bridge: the boat drifts down beside him and breaks on the bridge; its supplies lie on the bank.
    await page.evaluate(() => { const s = window.__game.zone().sim; for (const u of s.units) if (u.alive && u.team === 1 && !u.npc && u.z > 100 && u.kind !== 'trainingDummy') { u.hp = 0; u.alive = false } })
    let x = 49
    await put(x, 112.5)
    let drifted = false
    for (let k = 0; k < 220; k++) {
      x = Math.max(23, x - 0.42)
      await put(x, 112.5)
      await wait(100)
      const b = await page.evaluate(() => { const b = window.__game.zone().sim.boat; return b ? { phase: b.phase, x: Math.round(b.x * 10) / 10 } : null })
      if (b && b.phase === 'drift' && !drifted && Math.abs(b.x - x) < 5) { drifted = true; await shot('boat-drift'); log('boat', JSON.stringify(b), 'hero', x.toFixed(1)) }
      if (b && b.phase === 'wreck') { log('wrecked at', b.x, 'hero', x.toFixed(1)); break }
    }
    await wait(500)
    await shot('boat-wreck')
    const purse = await page.evaluate(() => { const p = window.__game.zone().sim.purses.find(p => p.wreck); return p ? { x: p.x, z: p.z, taken: p.taken } : null })
    log('wreck purse', JSON.stringify(purse))
    if (purse) {
      const before = await page.evaluate(() => { const h = window.__game.zone().sim.hero; return { gold: h.gold, potions: h.potions } })
      await put(purse.x, purse.z)
      await wait(800)
      const after = await page.evaluate(() => { const h = window.__game.zone().sim.hero; return { gold: h.gold, potions: h.potions } })
      log('supplies', JSON.stringify(before), '->', JSON.stringify(after))
      await shot('boat-taken')
    }
  }
  if (STAGES.includes('book')) {
    // The skill book on the ledge east of the archers: its light, then its card (a tap beside it must not close it).
    const b = await page.evaluate(() => { const b = window.__game.zone().sim.books[0]; return b ? { x: b.x, z: b.z } : null })
    log('book', JSON.stringify(b))
    if (b) {
      await page.evaluate(() => { const s = window.__game.zone().sim; for (const u of s.units) if (u.alive && u.kind && /archer/i.test(u.kind)) { u.hp = 0; u.alive = false } })
      await put(b.x - 2.6, b.z + 1.2)
      await wait(1200)
      await shot('book')
      await put(b.x, b.z)
      await until('the book card', () => !!document.querySelector('[data-mentor-card]'), 15000)
      await wait(900)
      await shot('book-card')
      // A click well outside the window.
      await page.mouse.click(12, 12)
      await wait(600)
      log('after outside click, card up:', await page.evaluate(() => !!document.querySelector('[data-mentor-card]')))
      await page.locator('[data-book-decline]').click()
      await wait(600)
      log('declined: card up', await page.evaluate(() => !!document.querySelector('[data-mentor-card]')),
        'learned', await page.evaluate(async () => (await import('/src/game/state/profile.ts')).profile.hero.learned.includes('sharpNote')))
      // Asked again (a test only): Learn this time.
      await page.evaluate(() => { window.__game.zone().sim.books[0].asked = false })
      await until('the book card again', () => !!document.querySelector('[data-mentor-card]'), 15000)
      await wait(500)
      await page.locator('[data-mentor-take]').click({ force: true })
      await wait(700)
      log('learned', await page.evaluate(async () => { const p = (await import('/src/game/state/profile.ts')).profile; return JSON.stringify({ has: p.hero.learned.includes('sharpNote'), active: p.hero.active }) }))
    }
  }
  if (STAGES.includes('badge')) {
    // The hard control's word over the skill bar, in the objective badge's paper.
    await page.evaluate(async () => { const { applyStatus } = await import('/src/game/sim/combat.ts'); window.__ccHold = true; const f = () => { if (!window.__ccHold) return; const z = window.__game.zone(); applyStatus(z.sim, z.sim.hero.unit, 'knockdown', 1, 1, null, { quiet: true }); requestAnimationFrame(f) }; requestAnimationFrame(f) })
    await wait(700)
    log('hud', await page.evaluate(() => JSON.stringify({ st: window.__game.hud.statuses, h: window.__game.zone().sim.hero.unit.statuses.map(s => [s.id, s.t]) })))
    const r = await page.evaluate(() => { const e = document.querySelector('[data-skill-cc]'); const g = document.querySelector('.goal'); const box = (el) => { if (!el) return null; const b = el.getBoundingClientRect(); const cs = getComputedStyle(el); return { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height), bg: cs.backgroundImage.slice(0, 60), color: cs.color, font: cs.fontFamily.slice(0, 30) } }; return { cc: box(e), goal: box(g) } })
    log('badge', JSON.stringify(r))
    await page.addStyleTag({ content: '.skill-bar__cc{animation:none!important}' })
    await wait(100)
    if (r.cc) await shot('badge', { x: Math.max(0, r.cc.x - 40), y: Math.max(0, r.cc.y - 30), width: Math.min(r.cc.w + 80, view.width), height: r.cc.h + 60 })
    await page.evaluate(() => { window.__ccHold = false })
    if (r.goal) await shot('goal', { x: Math.max(0, r.goal.x - 20), y: Math.max(0, r.goal.y - 10), width: Math.min(r.goal.w + 40, view.width - Math.max(0, r.goal.x - 20)), height: r.goal.h + 20 })
  }
  if (STAGES.includes('bear')) {
    // From the river's south bank, under her den: is she in the picture, asleep? Then the dead at the corridor's mouth, then her den.
    const B = { i: 32, j: 74.5 }
    await put(B.i * 1.5, B.j * 1.5)
    await wait(2500)
    const seen = await page.evaluate(() => { const z = window.__game.zone(); const s = z.sim; const b = s.units.find(u => u.kind === 'denBear'); const c = s.units.find(u => u.kind === 'bearCub'); const p = { x: 0, y: 0 }; const on = z.project(b.x, 1, b.z, p); return { on, x: Math.round(p.x), y: Math.round(p.y), vw: innerWidth, vh: innerHeight, lie: b.lie, awake: b.awake, cub: c ? [Math.round(c.x * 10) / 10, Math.round(c.z * 10) / 10, c.lie] : null, bear: s.bear } })
    log('bear from the bank', JSON.stringify(seen))
    await shot('bear-bank')
    await page.evaluate(() => { const z = window.__game.zone(); z.cam.zoom = 0.6 })
    const bp = await page.evaluate(() => { const b = window.__game.zone().sim.units.find(u => u.kind === 'denBear'); return { x: b.x, z: b.z } })
    await wait(300)
    const dead = await page.evaluate(() => { const s = window.__game.zone().sim; return s.units.filter(u => u.corpse).map(u => [u.kind, Math.round(u.x * 10) / 10, Math.round(u.z * 10) / 10]) })
    log('dead', JSON.stringify(dead))
    if (dead.length) { await put(dead[0][1] + 1, dead[0][2] + 2.5); await wait(1500); await shot('bear-corpses') }
    // In her den, over the river: she wakes.
    await put(bp.x + 1, bp.z - 4)
    await wait(2600)
    log('bear awake', JSON.stringify(await page.evaluate(() => { const s = window.__game.zone().sim; const b = s.units.find(u => u.kind === 'denBear'); return { awake: b.awake, lie: b.lie, truce: b.truce ?? false, hp: Math.round(b.hp) } })))
    await shot('bear-den')
    await page.evaluate(() => { window.__game.zone().cam.zoom = 1 })
  }
  if (STAGES.includes('lead')) {
    // The dog leads (owner, 2026-12-16: at least 5 m ahead to the next goal). The hero walks the way to the dog's goal for real
    // (held keys, steered along the path every 150 ms), nothing awake to fight; how far ahead it runs, and is it in the picture.
    // Everything on the way down but the Chief's own (his fall is the offer and the level's end); later ones as they come.
    const clear = () => page.evaluate(() => { const s = window.__game.zone().sim; for (const u of s.units) { const g = s.groupById(u.group); if (u.alive && u.team === 1 && !u.npc && u.kind !== 'trainingDummy' && !g?.finale && !u.boss) { u.hp = 0; u.alive = false } } })
    await clear()
    const d0 = await page.evaluate(() => { const s = window.__game.zone().sim; const g = s.get(s.fallen.dying); return { x: g.x, z: g.z } })
    await put(d0.x + 1.4, d0.z + 0.6)
    await until('the dog met', () => !!window.__game.zone().sim.dog?.said, 30000).catch(async e => log('dog', String(e), await page.evaluate(() => { const z = window.__game.zone(); const s = z.sim; const g = s.get(s.fallen.dying); return JSON.stringify({ fallen: s.fallen.phase, dog: s.dog ? s.dog.phase : null, d: Math.hypot(g.x - s.hero.unit.x, g.z - s.hero.unit.z), cut: !!s.cutAway, stretched: z.setup?.stretched ?? null }) })))
    await wait(1500)
    const held = new Set()
    const hold = async (keys) => {
      for (const k of [...held]) if (!keys.includes(k)) { await page.keyboard.up(k); held.delete(k) }
      for (const k of keys) if (!held.has(k)) { await page.keyboard.down(k); held.add(k) }
    }
    const rows = []
    for (let k = 0; k < 120; k++) {
      const st = await page.evaluate(async () => {
        const z = window.__game.zone(); const s = z.sim; const h = s.hero.unit
        const { dogGoal } = await import('/src/game/sim/dog.ts'); const { findPath } = await import('/src/game/sim/grid.ts')
        const g = dogGoal(s); const u = s.units.find(v => v.id === s.dog.unit)
        const p = { x: 0, y: 0 }; const on = u ? z.project(u.x, 0.4, u.z, p) : false
        let dx = 0; let dz = 0
        if (g) { const w = []; if (findPath(s.grid, h.x, h.z, g.x, g.z, w) > 0) { let i = 0; while (i + 1 < w.length && Math.hypot(w[i] - h.x, w[i + 1] - h.z) < 0.7) i += 2; if (i + 1 < w.length) { dx = w[i] - h.x; dz = w[i + 1] - h.z } } }
        const dd = u ? Math.hypot(u.x - h.x, u.z - h.z) : -1
        const back = !!u && dd > 0 && dd < 5.5 && (Math.sin(u.facing) * (h.x - u.x) + Math.cos(u.facing) * (h.z - u.z)) / dd > 0.5
        return { dx, dz, back, idle: u?.anim === 'idle', d: dd, on: on && p.x >= 0 && p.x <= innerWidth && p.y >= 0 && p.y <= innerHeight, sx: Math.round(p.x), sy: Math.round(p.y), goal: g ? `${Math.round(g.x)},${Math.round(g.z)}` : null, lead: s.dog.lead?.x !== undefined, cut: !!s.cutAway }
      })
      if (!st.goal) break
      if (k % 4 === 0) await clear()
      // A teacher's card on the way (Nettle's, after the first room): taken, as a player would.
      if (await page.evaluate(() => { const b = document.querySelector('[data-mentor-take]'); if (b) b.click(); return !!b })) { log('lead', 'took a card'); await wait(600) }
      const l = Math.hypot(st.dx, st.dz) || 1
      const keys = []
      if (st.dx / l < -0.38) keys.push('KeyA'); if (st.dx / l > 0.38) keys.push('KeyD')
      if (st.dz / l < -0.38) keys.push('KeyW'); if (st.dz / l > 0.38) keys.push('KeyS')
      await hold(keys)
      rows.push(st)
      if (k === 25 || k === 60) await shot(`lead-${k}`)
      await wait(150)
    }
    await hold([])
    const leading = rows.filter(r => r.lead && !r.cut)
    log('lead', JSON.stringify({ samples: rows.length, leading: leading.length, turnedNear: leading.filter(r => r.back).length, idle: leading.filter(r => r.idle).length, under5: leading.filter(r => r.d < 5).length, off: leading.filter(r => !r.on).length, median: leading.map(r => r.d).sort((a, b) => a - b)[leading.length >> 1]?.toFixed(1), goals: [...new Set(rows.map(r => r.goal))] }))
    log('lead rows', rows.filter((_, i) => i % 6 === 0).map(r => `${r.d.toFixed(1)}${r.on ? '' : '!off'}${r.lead ? '' : '-heel'}@${r.sx},${r.sy}`).join(' '))
  }
  if (STAGES.includes('bearway')) {
    // 2026-12-17: the way down to the bear: the skull signpost at its mouth, the dead the whole length of it with three rats gnawing
    // at them, the flower and the ore rock in its niche. The hero walks it unseen (the rats kept asleep and out of reach, gnawing); then the
    // Bandit Chief's offer, for his painted portrait in the talk window.
    const B = await page.evaluate(async () => {
      const { ALT_BEAR } = await import('/src/game/data/altTutorial.ts')
      const s = window.__game.zone().sim
      s.hero.unit.truce = true
      for (const r of s.bear?.rats ?? []) { const u = s.get(r.id); u.truce = true; const g = s.groupById(u.group); if (g) g.wakeR = 0 }
      return { B: ALT_BEAR, rats: (s.bear?.rats ?? []).map(r => { const u = s.get(r.id); return { kind: u.kind, awake: u.awake, anim: u.anim } }) }
    })
    log('rats', JSON.stringify(B.rats))
    const C = 1.5
    const stops = [['sign', B.B.sign.i + 1.5, B.B.sign.j + 2], ['wolf-rat', 30.2, 39.6], ['flower-ore', 30.8, 45.8], ['goblin-rat', 31.2, 52.4]]
    for (const [name, i, j] of stops) {
      await put(i * C, j * C)
      await wait(2600)
      log(name, JSON.stringify(await page.evaluate(() => { const s = window.__game.zone().sim; return (s.bear?.rats ?? []).map(r => { const u = s.get(r.id); return u ? [u.anim, u.awake, u.alive] : null }) })))
      await shot(`bearway-${name}`)
    }
    await page.evaluate(() => { window.__game.zone().sim.hero.unit.truce = false })
    await page.evaluate(async () => {
      // As the game puts it (`flow.startTalk('decision', …, 'portrait')`): the talk's code loaded, the window marked open.
      await (await import('/src/game/talkLoader.ts')).loadTalk()
      const t = await import('/src/game/talk.ts')
      const q = await import('/src/game/data/quests.ts')
      if (t.beginTalk(t.decisionOf(q.CHIEF_QUEST), { stage: 'portrait', title: `quest.${q.CHIEF_QUEST}.title` })) window.__game.flow.talk = 'decision'
    })
    await wait(1800)
    log('portrait', await page.evaluate(() => [...document.querySelectorAll('img')].map(i => i.src).filter(s => s.includes('portraits')).join(' ')))
    await shot('bearway-chief-portrait')
  }
  if (STAGES.includes('gnomes')) {
    // #294: from the bank north of the dummy, the little bridge and the three at their ore under the overseer; over the bridge he
    // wakes; five blows, they cheer and thank, run off over the bridge; the two heaps and the piece picked up.
    const g = await page.evaluate(() => { const s = window.__game.zone().sim.gnomes; return s ? { seen: s.seenAt, north: s.north, south: s.south, heaps: s.heaps.map(h => ({ x: h.x, z: h.z })) } : null })
    log('gnomes', JSON.stringify(g))
    if (g) {
      await put(g.seen.x, g.seen.z)
      await wait(3200)
      const vis = await page.evaluate(() => {
        const z = window.__game.zone(); const s = z.sim; const p = { x: 0, y: 0 }
        return s.gnomes.units.concat([s.gnomes.overseer]).map(id => s.get(id)).concat([s.hero.unit]).map(u => { const on = z.project(u.x, 0.6, u.z, p); return [u.kind, on, Math.round(p.x), Math.round(p.y), u.action ? u.action.id : null] })
      })
      log('in the picture from the bank', JSON.stringify(vis), 'view', await page.evaluate(() => [innerWidth, innerHeight]))
      await shot('gnomes-bank')
      // At the bridge's foot, where a player who came to look stops.
      await put(g.south.x, g.south.z + 1)
      await wait(2400)
      log('at the bridge\'s foot', JSON.stringify(await page.evaluate(() => {
        const z = window.__game.zone(); const s = z.sim; const p = { x: 0, y: 0 }
        return s.gnomes.units.concat([s.gnomes.overseer]).map(id => s.get(id)).concat([s.hero.unit]).map(u => { z.project(u.x, 0.6, u.z, p); return [u.kind, Math.round(p.y)] })
      })))
      await shot('gnomes-foot')
      await put(g.north.x, g.north.z - 1.2)
      await wait(1800)
      log('overseer', JSON.stringify(await page.evaluate(() => { const s = window.__game.zone().sim; const b = s.get(s.gnomes.overseer); return { awake: b.awake, hp: Math.round(b.hp), max: Math.round(b.s.maxHp) } })))
      await shot('gnomes-fight')
      // Five blows (the probe's own: the class's damage does not matter, each takes a fifth).
      await page.evaluate(async () => {
        const { dealDamage } = await import('/src/game/sim/combat.ts')
        const s = window.__game.zone().sim; const b = s.get(s.gnomes.overseer)
        b.hp = b.s.maxHp
        for (let k = 0; k < 5 && b.alive; k++) dealDamage(s, s.hero.unit, b, 1, { type: 'physical', canCrit: false })
      })
      await wait(900)
      await shot('gnomes-free')
      await wait(1500)
      await shot('gnomes-run')
      await wait(1500)
      await shot('gnomes-run2')
      for (const h of g.heaps) { await put(h.x, h.z); await wait(700) }
      await shot('gnomes-ore')
      const piece = await page.evaluate(() => { const p = window.__game.zone().sim.pieces.find(p => p.gnomes); return p ? { x: p.x, z: p.z } : null })
      if (piece) { await put(piece.x, piece.z); await wait(900); await shot('gnomes-piece') }
      log('after', JSON.stringify(await page.evaluate(() => { const s = window.__game.zone().sim; return { phase: s.gnomes.phase, ores: s.hero.ores, pieces: s.hero.pieces, left: s.units.filter(u => u.alive && u.kind === 'rebelGnome').length } })))
    }
  }
  if (STAGES.includes('den')) {
    // The wolves at the far end of their den, the silver chest east of them; the cart's archer out of their sight.
    const at = await page.evaluate(() => { const s = window.__game.zone().sim; const st = s.chests.find(c => c.role === 'stash'); const w = s.units.filter(u => u.alive && (u.kind === 'wolf' || u.kind === 'wolfSire')).map(u => [u.kind, Math.round(u.x * 10) / 10, Math.round(u.z * 10) / 10]); return { stash: st ? [st.tier, Math.round(st.x * 10) / 10, Math.round(st.z * 10) / 10, JSON.stringify(st.loot)] : null, wolves: w } })
    log('den', JSON.stringify(at))
    if (at.stash) { await put(at.stash[1] - 2, at.stash[2] + 5); await page.evaluate(() => { const z = window.__game.zone(); for (const u of z.sim.units) if (u.kind === 'wolf' || u.kind === 'wolfSire') u.awake = false }); await wait(1500); await shot('den') }
  }
  if (STAGES.includes('book2')) {
    // The second book on the Chief's floor, north-west of the broken-down caravan.
    const b = await page.evaluate(() => { const s = window.__game.zone().sim; const b = s.books[1]; return b ? { x: b.x, z: b.z, skill: b.skill } : null })
    log('book2', JSON.stringify(b))
    if (b) { await put(b.x + 2.5, b.z + 3); await wait(1800); await shot('book2') }
  }
  if (STAGES.includes('leave')) {
    // The way-out button with each of its words (held each frame over what the level says).
    for (const key of ['level.leaveTeachers', 'level.leaveTown']) {
      await page.evaluate((key) => { window.__leaveHold = true; const hud = window.__game.hud; const f = () => { if (!window.__leaveHold) return; hud.canLeave = true; hud.leaveKey = key; requestAnimationFrame(f) }; requestAnimationFrame(f) }, key)
      await wait(800)
      log(key, await page.evaluate(() => { const b = document.querySelector('.leave__btn'); if (!b) return 'none'; const r = b.getBoundingClientRect(); return JSON.stringify({ text: b.textContent.trim(), w: Math.round(r.width), h: Math.round(r.height), right: Math.round(r.right), vw: innerWidth, over: b.scrollWidth > b.clientWidth + 1 }) }))
      await shot('leave-' + key.split('.')[1])
      await page.evaluate(() => { window.__leaveHold = false })
      await wait(200)
    }
  }
} catch (e) {
  log('FAILED', String(e).slice(0, 400))
}
log('errors', JSON.stringify([...new Set(errors)]))
await ctx.close().catch(() => {})
process.exit(0)
