#!/usr/bin/env node
/**
 * Every part of the interface, photographed on a RUNNING dev server in one look on one device (roadmap #307):
 *   node scripts/ui-shots.mjs <url> <phone|tablet|desktop> <old|new> [outDir] [id,id…]
 * The game is brought to a fight, a town and the map once; each shot then sets the state it needs, waits and goes on. The loop is held
 * With UI_PORT set the game stays open instead: `curl localhost:<port>/<ids>` compiles the guild stylesheet anew, puts it on the page and
 * photographs those ids, `/quit` ends it. The loop is held
 * (`pauseGame`) while the HUD shows made-up values. Nothing but the dev server is reachable. Needs a real GPU: it runs headed.
 */
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright-core'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const [URL0 = 'http://localhost:5897/', VIEW = 'phone', LOOK = 'new', OUTARG, ONLY] = process.argv.slice(2)
const VIEWS = {
  phone: { viewport: { width: 844, height: 390 }, deviceScaleFactor: 3, hasTouch: true, isMobile: true },
  tablet: { viewport: { width: 1180, height: 820 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true },
  desktop: { viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1 }
}
const OUT = join(OUTARG ? resolve(OUTARG) : join(root, 'reports/ui-guild'), VIEW, LOOK); mkdirSync(OUT, { recursive: true })
/** The shots in parts that can run beside each other (`hud`, `windows`, `town`, `tables`), or single ids. */
const PARTS = {
  hud: 'loading,hero-choice,intro,fight-start,level-up-1,level-up-2,level-up-3,level-up-4,world-bars,hud-full,hud-target,hud-elite,hud-boss,hud-low,hud-toasts,toast-item,hud-hurt,hud-leave,prompt-chest,prompt-mine,stop-potion,stop-roll,stop-king,coach,wanted,bark,siege-hud,assault-hud,chase-hud,under-hud,ride-hud,celebrate,arena-banner,ads-blocked,chapter,chapter-king,veil',
  windows: 'pause,options-1,options-2,options-3,options-4,options-5,select,help,results-win,results-loss,second-wind,camp-pick,mentor-card,king-hoard,exit-portal,unlock,arena-unlock,arena-start,king-call,woods-call,siege,cheat,ending,hero-character,hero-skills,hero-bag,hero-journal',
  town: 'town,town-talk,town-choices,town-map,board,contracts,map,leaderboard,map-pick',
  tables: 'quick-sell,shop,trainer,healer,alchemy,smith,sell-ore,memory,item-battle,cups,whack,whack-play,ring-toss,ring-play,ring-hit,arm,arm-play,memory-play,cups-play,battle-play,smith-play'
}
const pick = l => (l ? new Set(l.split(',').flatMap(x => PARTS[x]?.split(',') ?? [x])) : null)
let only = pick(ONLY)
const LANG = process.env.UI_LANG ?? 'en-US'
const ctx = await chromium.launchPersistentContext(mkdtempSync(join(tmpdir(), 'bc-ui-')), {
  channel: 'chrome', headless: false, ...VIEWS[VIEW], locale: LANG,
  args: ['--mute-audio', '--window-position=0,0', '--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding', '--disable-background-timer-throttling']
})
await ctx.routeWebSocket(/.*/, () => {})
await ctx.route(u => !['localhost', '127.0.0.1'].includes(u.hostname) && u.protocol.startsWith('http'), r => r.abort())
const page = ctx.pages()[0] ?? await ctx.newPage()
const errors = [], failed = []
page.on('pageerror', e => errors.push(String(e.stack ?? e).slice(0, 300)))
const wait = ms => page.waitForTimeout(ms)
const t0 = Date.now()
const log = (...a) => console.log(`${VIEW}/${LOOK} ${((Date.now() - t0) / 1000).toFixed(0)}s`, ...a)
const wants = id => !only || only.has(id)
/** Until what comes in has come in (a window's fade, a card's pop); what runs for ever is not waited for. */
const settled = () => page.evaluate(() => new Promise(done => {
  const t = performance.now()
  const look = () => (performance.now() - t > 1800 || !document.getAnimations().some(a => a.playState === 'running' && a.effect?.getComputedTiming().endTime < 5000) ? done() : setTimeout(look, 60))
  look()
}))
const snap = async (id) => { if (!wants(id)) return; if (id !== 'hud-hurt' && id !== 'hud-toasts' && id !== 'toast-item' && !/-(play|hit)$/.test(id) && id !== 'world-bars' && !id.startsWith('level-up') && !id.startsWith('chapter') && id !== 'loading') await settled(); await page.screenshot({ path: join(OUT, `${id}.jpg`), type: 'jpeg', quality: 90 }) }
/** FONTS=1: what is really drawn. Every text in sight whose letters came from another font than the game's own, by view. */
const strays = {}
let looked = 0
let cdp = null
const fonts = async (id) => {
  if (!process.env.FONTS || !wants(id)) return
  if (!cdp) { cdp = await page.context().newCDPSession(page); await cdp.send('DOM.enable'); await cdp.send('CSS.enable') }
  const n = await page.evaluate(() => {
    const seen = new Set(), w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
    window.__texts = []
    while (w.nextNode()) { const e = w.currentNode.parentElement; if (!e || seen.has(e) || !w.currentNode.data.trim() || /^(STYLE|SCRIPT)$/.test(e.tagName) || !e.checkVisibility?.({ opacityProperty: true, visibilityProperty: true })) continue; seen.add(e); window.__texts.push(e) }
    return window.__texts.length
  })
  await cdp.send('DOM.getDocument', { depth: 0 })
  for (let i = 0; i < n; i++) {
    const { result } = await cdp.send('Runtime.evaluate', { expression: `window.__texts[${i}]` })
    const { nodeId } = await cdp.send('DOM.requestNode', { objectId: result.objectId }).catch(() => ({}))
    if (!nodeId) continue
    const { fonts } = await cdp.send('CSS.getPlatformFontsForNode', { nodeId })
    looked += fonts.length
    const odd = fonts.filter(f => !/battlecross/i.test(f.familyName + f.postScriptName))
    if (odd.length) { const t = await page.evaluate(i => { const e = window.__texts[i]; return `${e.className || e.tagName}: ${e.textContent.trim().slice(0, 40)}` }, i); (strays[id] ??= []).push(`${odd.map(f => `${f.familyName}×${f.glyphCount}`).join('+')} ${t}`) }
  }
}
/** One shot: `set` runs in the page (may be async), `undo` after it. */
const shot = async (id, set, { ms = 700, undo, arg, act } = {}) => {
  if (!wants(id)) return
  try {
    if (set) await page.evaluate(set, arg)
    await wait(ms)
    if (act) { await act(); await wait(450) }
    await snap(id)
    await fonts(id)
  } catch (e) { failed.push(`${id}: ${String(e).slice(0, 200)}`) }
  try { if (undo) await page.evaluate(undo) } catch (e) { failed.push(`${id} undo: ${String(e).slice(0, 200)}`) }
  await wait(120)
}
const modal = (id, name, o = {}) => shot(id, `(async () => { ${o.before ?? ''}; window.__game.flow.modal = '${name}' })()`,
  { ms: 1100, undo: `(async () => { window.__game.flow.modal = ''; ${o.after ?? ''} })()`, ...o })
const any = (...ids) => ids.some(wants)

try {
  const boot = page.goto(`${URL0}?ui=${LOOK}`, { waitUntil: 'load', timeout: 600000 })
  await boot
  await wait(500); await snap('loading')
  await page.waitForFunction(() => window.__game && window.__game.app.mode && window.__game.hud.phase !== 'boot', null, { timeout: 600000 })
  await page.waitForSelector('.hero-choice', { timeout: 60000 })
  await wait(1500); await snap('hero-choice')
  await page.mouse.click(VIEWS[VIEW].viewport.width / 2, VIEWS[VIEW].viewport.height / 2)
  // The film is skipped by its own button; the level is there when the film's layer is gone.
  for (let i = 0, seen = false; ; i++) {
    const s = await page.evaluate(async () => { const I = await import('/src/game/intro/state.ts'); return { on: I.introPlaying.value && !I.introOver.value, done: !I.introBoot.value && !I.introPlaying.value && !document.querySelector('.intro') && window.__game.zone()?.setup?.zone === 'plains' } })
    if (s.done && (seen || i > 20)) break
    if (i > 240) throw Error('the film did not end')
    if (s.on && !seen) { seen = true; await wait(2600); await snap('intro') }
    if (s.on && i % 2) await page.evaluate(() => { const b = document.querySelector('.intro [data-intro-skip]'); (b?.matches('button') ? b : b?.querySelector('button'))?.click() })
    await wait(250)
  }
  // The chapter's title card is over before anything is held still.
  // (It may come up a moment after the level: a second and a half without one, up to a minute in all.)
  const noCard = async () => { for (let i = 0, ok = 0; i < 240 && ok < 6; i++) { ok = await page.locator('.chapter-card').count() ? 0 : ok + 1; if (i % 16 === 15 && !ok) await page.evaluate(async () => (await import('/src/game/state/chapter.ts')).endChapter()); await wait(250) } }
  await noCard()
  await wait(2200)
  log('in the first level')
  await snap('fight-start')
  // A hero who owns something: gold, gear, skills, points.
  await page.evaluate(async () => {
    const g = window.__game, p = g.profile
    const { ITEMS } = await import('/src/game/data/items.ts')
    const { SKILLS } = await import('/src/game/data/skills.ts').then(m => ({ SKILLS: m.SKILLS ?? Object.values(m.SKILL_BY_ID) }))
    p.quests.errands = p.quests.errands ?? {}
    p.gold = 12480; p.level = 12; p.hero.points = 3
    const pick = ITEMS.filter((it, i) => i % 5 === 0).slice(0, 34)
    for (const it of pick) if (!p.inv.items.includes(it.id)) p.inv.items.push(it.id)
    p.inv.fresh = pick.slice(0, 3).map(i => i.id)
    const act = SKILLS.filter(s => (s.kind ?? 'active') === 'active' || s.mana > 0).slice(0, 9)
    for (const s of act) if (!p.hero.learned.includes(s.id)) p.hero.learned.push(s.id)
    window.__pg = await import('/src/use/useGamePause.ts')
    window.__hs = await import('/src/game/state/hud.ts')
    window.__acts = act.map(s => s.id)
    p.hero.slots = p.hero.slots?.map?.((v, i) => window.__acts[i] ?? v) ?? p.hero.slots
    for (const m of ['iron', 'silver', 'gold']) if (!p.inv.oresFound.includes(m)) p.inv.oresFound.push(m)
    p.inv.ores = { ...(p.inv.ores ?? {}), iron: 14, silver: 6, gold: 3, mithril: 1 }
    { const st = await import('/src/game/state/profile.ts'), { ERRANDS } = await import('/src/game/data/errands.ts'); const all = Array.isArray(ERRANDS) ? ERRANDS : Object.values(ERRANDS ?? {}); for (const e of all.slice(0, 3)) st.startErrand(e.id) }
    window.__hold = () => { window.__hud0 = JSON.parse(JSON.stringify({ ...window.__hs.hud })); window.__pg.pauseGame() }
    window.__go = () => { Object.assign(window.__hs.hud, window.__hud0); window.__pg.resumeGame() }
    window.__tick = n => { for (let i = 0; i < n; i++) window.__hs.tickHud(1 / 60) }
  })
  await wait(600)

  // A level gained, in the running fight: four moments of it, each from a gain of its own.
  for (const [i, ms] of [160, 620, 1000, 1500].entries()) {
    await shot(`level-up-${i + 1}`, `(async () => { const z = window.__game.zone(), h = z.sim.hero; await new Promise(r => setTimeout(r, 700)); h.unit.hp = h.unit.s.maxHp * 0.22; h.unit.mana = h.unit.s.maxMana * 0.15; await new Promise(r => setTimeout(r, 400)); h.unit.hp = h.unit.s.maxHp; h.unit.mana = h.unit.s.maxMana; z.sim.emit({ t: 'levelUp', level: 13 }) })()`, { ms, undo: `new Promise(r => setTimeout(r, 1800))` })
  }

  // The bars over the heads: beside the first camp, an elite and a stronger foe among them.
  await shot('world-bars', `(async () => { const s = window.__game.zone().sim, h = s.hero.unit; h.s.maxHp = h.hp = 9999; const us = (Array.isArray(s.units) ? s.units : [...s.units.values()]).filter(u => u.team !== h.team && u.alive && /^(goblin|bandit)/.test(u.kind)).slice(2, 7); us.forEach((u, i) => { u.x = u.px = h.x - 5 + i * 2.5; u.z = u.pz = h.z - 3.4 + (i % 2) * 1.6; u.level = [3, 9, 14, 25, 1][i]; u.rank = i === 1 ? 'elite' : u.rank; u.hp = u.s.maxHp * [0.9, 0.7, 0.45, 0.8, 0.3][i]; u.path = [] }); window.__bars = us; await new Promise(r => setTimeout(r, 260)); us.forEach((u, i) => { u.hp = Math.max(1, u.s.maxHp * [0.9, 0.7, 0.45, 0.8, 0.3][i]) }); await new Promise(r => setTimeout(r, 60)); (await import('/src/use/useGamePause.ts')).pauseGame() })()`, { ms: 30, undo: `window.__pg.resumeGame(); window.__bars.forEach((u, i) => { u.x = u.px = 41 + i; u.z = u.pz = 36 })` })

  const session = async () => {
  if (Object.values(PARTS.hud.split(',').slice(4)).some(wants)) {
  // ── The fight's HUD, held still ────────────────────────────────────────────
  await noCard()
  await page.evaluate(() => {
    window.__hold()
    const h = window.__hs.hud
    Object.assign(h, { hp: 86, maxHp: 100, shield: 10, mana: 21, maxMana: 30, level: 12, xp01: 0.62, gold: 12480, rested: true, potions: 4, manaPotions: 3, manaPotionMax: 5, elixir: 'might', elixirs: 2, elixirKinds: 2, canLeave: false,
      statuses: [{ id: 'haste', n: 1 }, { id: 'regen', n: 1 }] })
    h.skills = h.skills.map((s, i) => ({ ...s, id: window.__acts[i] ?? s.id, ready: i !== 2, noMana: i === 3, locked: i === 5 }))
    window.__tick(3)
  })
  const hold = f => `(() => { const h = window.__hs.hud; (${f})(h); window.__tick(4) })()`
  await shot('hud-full')
  await shot('hud-target', hold(`h => Object.assign(h, { targetKey: 'enemy.banditChief', targetLevel: 9, targetHp01: 0.55, targetElite: false, targetTier: 'match' })`))
  await shot('hud-elite', hold(`h => Object.assign(h, { targetKey: 'enemy.banditChief', targetLevel: 14, targetHp01: 0.7, targetElite: true, targetTier: 'high', targetStacks: [{ id: 'poison', n: 4 }, { id: 'bleed', n: 2 }] })`))
  await shot('hud-boss', hold(`h => Object.assign(h, { targetKey: '', bossKey: 'enemy.goblinKing', bossHp01: 0.78, bossLevel: 15, bossTier: 'deadly', bossPhases: [0.66, 0.33] })`), { undo: hold(`h => Object.assign(h, { bossKey: '', targetStacks: [] })`) })
  await shot('hud-low', hold(`h => Object.assign(h, { hp: 14, shield: 0, heat: 88, overheated: true })`), { undo: hold(`h => Object.assign(h, { hp: 86, heat: -1, overheated: false })`) })
  await shot('hud-toasts', `(async () => { const H = window.__hs; const { currentZone } = await import('/src/game/boot.ts'); const u = currentZone().sim.hero.unit; const { ITEMS } = await import('/src/game/data/items.ts')
    const at = { x: u.x, y: 1.6, z: u.z }
    H.pushHud({ t: 'toast', key: 'toast.levelUp', params: { level: 12 } }); H.pushHud({ t: 'toast', key: 'dlg.ui.gotItem', params: { item: 'item.' + ITEMS[20].id + '.name' }, icon: ITEMS[20].id })
    H.pushHud({ t: 'reward', ...at, x: u.x + 2.5, icon: 'coin', amount: 283, slot: 0 }); H.pushHud({ t: 'reward', ...at, x: u.x + 2.5, icon: 'potion', amount: 1, slot: 1 }); H.pushHud({ t: 'reward', ...at, x: u.x + 2.5, icon: 'mana', amount: 1, slot: 2 })
    H.pushHud({ t: 'num', ...at, x: u.x - 2, amount: 148, kind: 'crit' }); H.pushHud({ t: 'num', ...at, x: u.x - 3, z: u.z + 1, amount: 32, kind: 'normal' }); H.pushHud({ t: 'num', ...at, x: u.x - 1, z: u.z + 2, amount: 12, kind: 'heal' })
    window.__tick(6) })()`, { ms: 450, undo: `(async () => { for (let i = 0; i < 12; i++) { window.__tick(60); await new Promise(r => setTimeout(r, 250)) } })()` })
  await shot('toast-item', `(async () => { const H = window.__hs; H.pushHud({ t: 'toast', key: 'dlg.ui.gotItem', ...(await import('/src/game/data/items.ts').then(m => m.ITEMS.find(i => i.tier === 4).id).then(id => ({ params: { item: 'item.' + id + '.name' }, icon: id }))) }); window.__tick(6) })()`, { ms: 450, undo: `(async () => { for (let i = 0; i < 12; i++) { window.__tick(60); await new Promise(r => setTimeout(r, 250)) } })()` })
  await shot('hud-hurt', `(() => { const H = window.__hs, u = window.__game.zone().sim.hero.unit; H.pushHud({ t: 'hurt', strength: 1, from: { x: u.x + 6, z: u.z - 3 } }); window.__tick(2) })()`, { ms: 90, undo: `window.__tick(200)` })
  await shot('hud-leave', hold(`h => Object.assign(h, { canLeave: true, finaleOpen: true, chestsLeft: 2 })`), { undo: hold(`h => Object.assign(h, { canLeave: false, chestsLeft: 0 })`) })
  // (A prompt hangs over the thing itself; with none in reach it is hung over the hero.)
  const prompt = f => `(async () => { const h = window.__hs.hud; (${f})(h); window.__tick(4); await new Promise(r => setTimeout(r, 150)); const p = document.querySelector('.chest-prompt__pin'); if (p && /-999/.test(p.style.transform || '-999')) p.style.transform = 'translate3d(50vw, 40vh, 0)' })()`
  await shot('prompt-chest', prompt(`h => Object.assign(h, { interactChest: 'gold' })`), { undo: hold(`h => { h.interactChest = '' }`) })
  await shot('prompt-mine', prompt(`h => Object.assign(h, { interactOre: 'iron', foesNear: false })`), { undo: hold(`h => { h.interactOre = '' }`) })
  await shot('stop-potion', hold(`h => Object.assign(h, { potionStop: true })`), { undo: hold(`h => { h.potionStop = false }`) })
  await shot('stop-roll', hold(`h => Object.assign(h, { rollStop: true })`), { undo: hold(`h => { h.rollStop = false }`) })
  await shot('stop-king', hold(`h => Object.assign(h, { prepStop: true })`), { undo: hold(`h => { h.prepStop = false }`) })
  await shot('coach', `(async () => { const { hintGeo } = await import('/src/game/coach.ts'); hintGeo.skill.on = true; hintGeo.skill.slot = 1; window.__hs.hud.hints = [{ id: 'skill', kind: 'skill', pips: 3, done: 1, flash: 0 }]; await new Promise(r => setTimeout(r, 120)); window.__tick(4) })()`, { undo: `(async () => { window.__hs.hud.hints = []; window.__tick(2) })()` })
  await shot('wanted', hold(`h => { h.wanted = 7 }`), { ms: 1200, undo: `(() => { document.querySelector('[data-wanted-poster]')?.click() })()` })
  await shot('bark', `(async () => { const H = window.__hs; H.sayBark(window.__game.zone().sim.hero.unit.id, 'dlg.sfShadowRoad.trainBack.1', 60000); for (let i = 0; i < 12; i++) { window.__tick(8); await new Promise(r => setTimeout(r, 40)) } })()`, { undo: `(async () => { window.__hs.clearBarks(); const z = window.__game.flow; z.modal = 'pause'; window.__tick(3); z.modal = ''; await new Promise(r => setTimeout(r, 300)) })()` })
  const side = (id, mod, name, set, o = {}) => shot(id, `(async () => { const m = await import('/src/game/state/${mod}.ts'); window.__s0 = JSON.stringify(m.${name}); Object.assign(m.${name}, ${set}); window.__tick(5) })()`,
    { ms: 900, undo: `(async () => { const m = await import('/src/game/state/${mod}.ts'); Object.assign(m.${name}, JSON.parse(window.__s0), { active: false }) })()`, ...o })
  await side('siege-hud', 'siegeHud', 'siegeHud', `{ active: true, phase: 'build', wave: 3, buildT: 14, gate01: 0.64, gateHp: 640, gateMax: 1000, marks: 120, ballistas: 1, barricades: 1, militia: 2 }`)
  await side('assault-hud', 'assaultHud', 'assaultHud', `{ active: true, phase: 'play', towers: 1, hint: 'levers' }`)
  await side('chase-hud', 'chaseHud', 'chaseHud', `{ active: true, phase: 'play', down: [true, false, false, false], mule: 0.7, hint: 'tap', aim: true, locked: true, aimX: innerWidth * 0.62, aimY: innerHeight * 0.45, skip: true }`)
  await side('under-hud', 'underHud', 'underHud', `{ active: true, phase: 'cart', dark: false, chests: 1, hits: 1, canRide: true, aboard: true, riding: true, hopReady: true, won: false }`)
  await side('ride-hud', 'rideHud', 'rideHud', `{ active: true, canRide: true }`)
  await side('celebrate', 'celebrateHud', 'celebrateHud', `{ active: true, title: true, t01: 0.5 }`)
  await shot('arena-banner', `(async () => { const f = window.__game.flow; window.__node = f.node; f.node = 'arena'; const { ITEMS } = await import('/src/game/data/items.ts'); await new Promise(r => setTimeout(r, 300)); Object.assign(window.__hs.hud, { zoneKey: 'arena', wave: 5, arenaMod: 'glass', arenaBanner: { id: 91, kind: 'wave', n: 5, flavor: 'champion', item: ITEMS[40].id, at: 10, need: 0 } }) })()`,
    { ms: 900, undo: `(() => { window.__game.flow.node = window.__node; window.__hs.hud.arenaBanner = null })()` })
  await page.evaluate(() => window.__go())
  await wait(300)
  }
  log('the HUD is done')

  // ── The windows ────────────────────────────────────────────────────────────
  await modal('pause', 'pause')
  if (any('options-1', 'options-2', 'options-3', 'options-4', 'options-5')) {
    await page.evaluate(() => { window.__game.flow.modal = 'pause' }); await wait(900)
    await page.locator('.f-modal button').filter({ hasText: /option/i }).first().click({ force: true }).catch(e => failed.push('options: ' + e)); await wait(1400)
    const tabs = await page.locator('.f-tabs__tab').count()
    for (let i = 0; i < Math.max(1, tabs); i++) { if (tabs) { await page.locator('.f-tabs__tab').nth(i).click({ force: true }).catch(() => {}); await wait(500) } await snap(`options-${i + 1}`) }
    if (wants('select')) { await page.locator('.f-tabs__tab').first().click({ force: true }).catch(() => {}); await wait(300); await page.locator('.f-select__trigger, .f-select button, .f-select').first().click({ force: true, timeout: 2000 }).catch(() => {}); await wait(500); await snap('select') }
    await page.keyboard.press('Escape'); await wait(400); await page.keyboard.press('Escape'); await wait(500)
    await page.evaluate(() => { window.__game.flow.modal = '' }); await wait(400)
  }
  await modal('help', 'help')
  const results = o => `const { ITEMS } = await import('/src/game/data/items.ts'); const ids = ITEMS.filter(i => i.tier >= 2).slice(3, 6).map(i => i.id); window.__game.flow.results = Object.assign({ outcome: 'victory', node: 'plains', xp: 120, gold: 85, goldLost: 0, kills: 14, items: ids.map(id => ({ id, added: true, gold: 0 })), unlocked: ['sunford'], levelBefore: 1, levelAfter: 2, firstClear: true, seconds: 190, waves: 0, chests: { opened: 2, total: 3 }, mastery: { bosses: 1, bossesTotal: 1, pct: 80, bestBefore: 0 } }, ${o})`
  await modal('results-win', 'results', { before: results('{}'), ms: 3200 })
  await modal('results-loss', 'results', { before: results(`{ outcome: 'defeat', node: 'hollows', gold: 0, goldLost: 42, items: [], unlocked: [], levelAfter: 1, firstClear: false, mastery: undefined, bossRetry: 'goblinKing' }`), ms: 2600 })
  await modal('second-wind', 'secondWind', { before: `window.__game.flow.windFree = true` })
  await modal('camp-pick', 'campPick', { ms: 1800 })
  await modal('mentor-card', 'mentorCard')
  await modal('king-hoard', 'kingHoard', { before: `const F = await import('/src/game/flow.ts'); const { kingHoardPicks } = await import('/src/game/data/hoard.ts'); const p = window.__game.profile; const { totalAttrs } = await import('/src/game/state/profile.ts').then(m => ({ totalAttrs: m.totalAttrs ?? (() => p.hero.attrs) })); F.hoard.picks = kingHoardPicks({ level: 12, attrs: totalAttrs(), equipped: p.inv.equipped, owned: [], ups: p.inv.upgrades })`, ms: 2400, act: async () => { await page.evaluate(() => document.querySelectorAll('[data-hoard-card]')[1].click()); await wait(700) } })
  await modal('exit-portal', 'exitPortal')
  await modal('unlock', 'unlock')
  await modal('arena-unlock', 'arenaUnlock', { ms: 1600 })
  await modal('arena-start', 'arenaStart', { before: `window.__game.flow.arenaOffer = { best: 14, rec: 9 }` })
  await modal('king-call', 'kingCall')
  await modal('woods-call', 'woodsCall')
  await modal('siege', 'siege', { before: `const { SIEGE_HELD } = await import('/src/game/state/siege.ts'); const w = window.__game.profile; window.__held = SIEGE_HELD; if (SIEGE_HELD) w.world.flags.push(SIEGE_HELD); w.meta.siege.wins.normal = 1`, after: `const w = window.__game.profile; w.world.flags = w.world.flags.filter(f => f !== window.__held); w.meta.siege.wins.normal = 0` })
  await modal('cheat', 'cheat')
  await modal('ending', 'ending', { ms: 1600 })
  await modal('hero-character', 'character', { ms: 2600 })
  await modal('hero-skills', 'skills', { ms: 2200, act: async () => { await page.locator('.skills [data-skill], .skill-card, .skills__cell').first().click({ force: true, timeout: 1500 }).catch(() => {}) } })
  await modal('hero-bag', 'inventory', { ms: 2600, act: async () => { await page.locator('.cell').nth(6).click({ force: true, timeout: 1500 }).catch(() => {}) } })
  await modal('hero-journal', 'journal', { ms: 1800 })
  log('the windows are done')

  // ── The notices over everything ────────────────────────────────────────────
  await shot('ads-blocked', `(async () => { (await import('/src/use/useAds.ts')).isAdsBlockedModalShown.value = true })()`, { undo: `(async () => { (await import('/src/use/useAds.ts')).isAdsBlockedModalShown.value = false })()` })
  await shot('chapter', `(async () => { const c = await import('/src/game/state/chapter.ts'); void c.playChapter(1) })()`, { ms: 1500, undo: `(() => new Promise(r => setTimeout(r, 2500)))()` })
  await shot('chapter-king', `(async () => { const c = await import('/src/game/state/chapter.ts'); void c.playSceneCard('assault.ready', true) })()`, { ms: 1500, undo: `(() => new Promise(r => setTimeout(r, 2500)))()` })
  await wait(900)
  await shot('veil', `(() => { const f = window.__game.flow; f.loading = true; f.loadProgress = 0.62; f.loadingNode = 'sunford' })()`, { ms: 1100, undo: `(() => { window.__game.flow.loading = false })()` })

  // ── The town ───────────────────────────────────────────────────────────────
  if (any('town', 'leaderboard', 'town-talk', 'town-choices', 'town-map', 'board', 'contracts', 'shop', 'trainer', 'healer', 'alchemy', 'smith', 'sell-ore', 'memory', 'item-battle', 'cups', 'whack', 'whack-play', 'ring-toss', 'ring-play', 'ring-hit', 'arm', 'arm-play', 'memory-play', 'cups-play', 'battle-play', 'smith-play', 'lesson', 'map', 'map-pick', 'quick-sell')) {
    if (!inTown) await page.evaluate(async () => {
      const p = await import('/src/game/state/profile.ts')
      p.clearNode('plains'); p.profile.world.flags.push('undercroftDone', 'mapSeen')
      for (const n of ['hollows', 'woods']) if (!p.profile.world.cleared.includes(n)) p.clearNode(n)
      p.profile.tips.onboard = 2
      p.profile.inv.ores = { ...(p.profile.inv.ores ?? {}), iron: 14, silver: 6, gold: 3, mithril: 1 }
      const { PLANTS } = await import('/src/game/data/plants.ts')
      for (const h of Object.keys(p.profile.inv.herbs ?? {}).concat((Array.isArray(PLANTS) ? PLANTS : Object.values(PLANTS ?? {})).map(x => x.id))) p.profile.inv.herbs[h] = 7
      await (await import('/src/game/flow.ts')).travel('sunford')
    })
    for (let i = 0; i < 400; i++) { if (await page.evaluate(() => { const z = window.__game.zone(); return !!z && z.setup?.kind === 'town' && !window.__game.flow.loading })) break; await wait(250) }
    if (!inTown) await wait(2500)
    const quiet = async () => {
      for (let i = 0, ok = 0; i < 60 && ok < 3; i++) {
        const s = await page.evaluate(() => ({ m: window.__game.flow.modal, t: window.__game.flow.talk }))
        if (!s.m && !s.t) { ok++; await wait(250); continue }
        ok = 0
        const next = page.locator('.dialog__close, .dialog__tap:not([disabled])').first()
        if (s.t && await next.count()) await next.click({ force: true, timeout: 800 }).catch(() => {})
        else await page.evaluate(() => { window.__game.flow.modal = '' })
        await wait(300)
      }
    }
    await quiet()
    inTown = true
    log('in Sunford')
    await snap('town')
    if (any('town-talk', 'town-choices')) {
      await page.evaluate(() => window.__game.talkTo('sfSmith')).catch(() => {})
      if (!(await page.evaluate(() => window.__game.flow.talk))) await page.evaluate(async () => { const { TOWNS } = await import('/src/game/data/zones.ts'); const n = TOWNS.sunford.npcs.find(n => n.role === 'smith' || n.role === 'shop' || n.role === 'trainer'); window.__game.talkTo(n.id) })
      await wait(2200); await snap('town-talk')
      for (let i = 0; i < 10; i++) { if (await page.locator('.choice').count()) break; await page.locator('.dialog__tap').first().click({ force: true, timeout: 800 }).catch(() => {}); await wait(600) }
      await wait(600); await snap('town-choices')
      await page.evaluate(async () => { (await import('/src/game/talk.ts')).abortTalk(); window.__game.flow.talk = ''; window.__game.flow.npc = null; window.__game.flow.modal = '' }); await wait(800); await quiet()
    }
    await shot('town-map', `(async () => { (await import('/src/game/state/townMap.ts')).openTownMap() })()`, { ms: 1500, undo: `(async () => { (await import('/src/game/state/townMap.ts')).closeTownMap() })()` })
    await shot('board', `(() => { const z = window.__game.zone(), b = z.boardSpot(), h = z.sim.hero.unit; h.x = h.px = b.ax; h.z = h.pz = b.az; z.cam.snap() })()`, { ms: 1500 })
    await modal('contracts', 'contracts')
    const npc = (role, extra = '') => `const { TOWNS } = await import('/src/game/data/zones.ts'); window.__game.flow.npc = Object.values(TOWNS).flatMap(t => t.npcs).find(n => n.role === '${role}'${extra})`
    const clear = `window.__game.flow.npc = null`
    await modal('quick-sell', 'shop', { before: npc('shop', ' && n.stock'), after: clear, ms: 1700 })
    await page.evaluate(async () => { window.__game.profile.tips[(await import('/src/game/data/quickSell.ts')).QUICK_SELL_TIP] = true })
    await modal('shop', 'shop', { before: npc('shop', ' && n.stock'), after: clear, ms: 1700, act: async () => { await page.locator('.trade__bag .cell').first().click({ force: true, timeout: 1500 }).catch(() => {}) } })
    await modal('trainer', 'trainer', { before: npc('trainer'), after: clear, ms: 3200 })
    await modal('healer', 'healer', { before: npc('healer'), after: clear, ms: 3200 })
    await modal('alchemy', 'alchemy', { before: npc('alchemist') + ` ?? window.__game.flow.npc`, after: clear, ms: 1700 })
    await modal('smith', 'smithing', { before: npc('smith'), after: clear, ms: 1700 })
    await modal('sell-ore', 'sellOre', { before: npc('smith'), after: clear, ms: 3200 })
    await modal('memory', 'memory', { ms: 1700 })
    await modal('item-battle', 'itemBattle', { ms: 1700 })
    await modal('cups', 'cups', { ms: 1700 })
    await modal('whack', 'whack', { ms: 1700 })
    // In play: the game is started as a player would, then its own state is set to the moment the picture is about.
    const play = (start, moment, ms = 300, has = 'stop') => async () => {
      await page.locator(start).first().click({ force: true, timeout: 2500 }); await wait(ms)
      if (moment) await page.evaluate(([sel, m, has]) => { let c = document.querySelector(sel).__vueParentComponent; while (c && !(has in (c.setupState ?? {}))) c = c.parent; new Function('s', m)(c.setupState) }, [...moment, has])
      await wait(120)
    }
    await modal('whack-play', 'whack', { ms: 1700, act: play('[data-whack-start]', ['[data-whack]', 's.stop(); [[0, 0, 0], [2, 1, 0], [4, 0, 1], [6, 0, 0], [8, 1, 1]].forEach(([i, gold, bonk]) => Object.assign(s.holes[i], { up: true, gold: !!gold, bonk: !!bonk })); s.struck = { hole: 4, n: 1, hit: true }']) })
    await modal('ring-toss', 'ring', { ms: 3500 })
    await modal('ring-play', 'ring', { ms: 1700, act: play('[data-ring-start]', ['[data-ring]', 's.stop(); s.sway = [-0.7, 0.8, 0.1]; s.power = 0.6']) })
    await modal('ring-hit', 'ring', { ms: 1700, act: play('[data-ring-start]', ['[data-ring]', 's.stop(); s.sway = [0.1, -0.6, 0.7]; s.power = 0.35; s.tosses = [true]; s.rung = 0; s.landed = true']) })
    await modal('arm', 'arm', { ms: 1700 })
    await modal('arm-play', 'arm', { ms: 1700, act: () => page.locator('[data-arm-start]').click({ force: true, timeout: 2500 }) })
    await modal('memory-play', 'memory', { ms: 1700, act: play('[data-stake]', ['[data-memory]', 's.stop(); const twin = s.cards.indexOf(s.cards[0], 1); s.found = new Set([s.cards[0]]); s.up = [twin === 1 ? 2 : 1]']) })
    await modal('cups-play', 'cups', { ms: 1700, act: play('[data-cups-start]', ['[data-cups]', "s.stop(); s.phase = 'peek'"]) })
    await modal('battle-play', 'itemBattle', { ms: 1700, before: `window.__game.profile.inv.items = [...new Set([...window.__game.profile.inv.items, ...(await import('/src/game/data/items.ts')).ITEMS.filter((_, i) => i % 9 === 0).slice(0, 12).map(i => i.id)])]`, act: play('.bat__start', ['[data-item-battle]', 's.pick = s.bag[0]; s.lay()'], 300, 'lay') })
    await modal('smith-play', 'smithing', { before: npc('smith') + `; window.__game.profile.inv.oresFound = ['iron']`, after: clear, ms: 1700, act: play('.smith__metal', ['.smith', 's.game = { recipe: s.recipes[0].id, spot: 0.5, half: 0.09, speed: 1, hits: [1], marks: [0.3], result: null }; s.pos = 0.66'], 300, 'game') })
    log('the town is done')
    if (any('map', 'map-pick', 'leaderboard')) {
      await page.evaluate(() => window.__game.openMap())
      await page.waitForFunction(() => window.__game.flow.screen === 'map', null, { timeout: 20000 })
      await wait(3000)
      await page.keyboard.press('Escape'); await wait(500)
      await snap('map')
      if (wants('leaderboard')) {
        await page.evaluate(async () => { (await import('/src/use/useLeaderboard.ts')) }); await page.locator('.wmap [aria-label*="eaderboard" i]').first().click({ force: true, timeout: 2500 }).catch(e => failed.push('leaderboard: ' + String(e).slice(0, 80))); await wait(1500); await snap('leaderboard')
        await page.locator('.f-modal__close').first().click({ force: true, timeout: 800 }).catch(() => {}); await wait(500)
      }
      await shot('map-pick', `(() => { window.__game.flow.mapGoto = 'hollows' })()`, { ms: 3200, act: () => page.waitForSelector('[data-map-card]', { timeout: 9000 }) })
    }
  }
  }
  let inTown = false
  const port = Number(process.env.UI_PORT)
  if (!port) await session()
  else {
    const { createServer } = await import('node:http'), sass = await import('sass'), { fileURLToPath: up } = await import('node:url')
    const restyle = async () => {
      if (LOOK !== 'new') return
      const { css } = sass.compile(join(root, 'src/assets/css/guild/index.sass'))
      await page.evaluate(css => {
        document.querySelectorAll('style[data-vite-dev-id*="css/guild"]').forEach(e => e.remove())
        const el = document.getElementById('guild-live') ?? document.head.appendChild(Object.assign(document.createElement('style'), { id: 'guild-live' })); el.textContent = css
      }, css.replaceAll('@/assets', '/src/assets').replaceAll('.webp', `.webp?v=${Date.now()}`))
      await wait(400)
    }
    await new Promise(done => {
      const srv = createServer(async (q, r) => {
        const ids = decodeURIComponent(q.url.slice(1))
        // `eval:<js>`: look something up in the page as it stands.
        if (ids.startsWith('eval:')) { r.end(JSON.stringify(await page.evaluate(ids.slice(5)).catch(e => String(e)), null, 1) + '\n'); return }
        if (ids === 'quit') { r.end('bye\n'); srv.close(); return done() }
        failed.length = 0
        try { await restyle(); if (ids) { only = pick(ids); await session() } } catch (e) { failed.push(String(e.stack ?? e).slice(0, 900)) }
        r.end(JSON.stringify({ failed, errors: errors.splice(0) }) + '\n')
      }).listen(port, '127.0.0.1', () => log('open on', port))
    })
  }
} catch (e) { failed.push('STOPPED: ' + String(e.stack ?? e).slice(0, 500)); await page.screenshot({ path: join(OUT, '_stopped.jpg'), type: 'jpeg' }).catch(() => {}) }
writeFileSync(join(OUT, `_log-${(ONLY ?? 'all').slice(0, 20).replace(/\W/g, '_')}.json`), JSON.stringify({ failed, errors: [...new Set(errors)] }, null, 1))
if (process.env.FONTS) log('letters looked at in', looked, 'texts; other fonts', JSON.stringify(strays, null, 1))
log('failed', JSON.stringify(failed, null, 1), 'errors', JSON.stringify([...new Set(errors)].slice(0, 6), null, 1))
await ctx.close().catch(() => {}); process.exit(0)
