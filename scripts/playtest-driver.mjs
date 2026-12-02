#!/usr/bin/env node
/**
 * A browser a playtester (a person or an agent) plays the game through, one burst of input at a time
 * (#playtest-weakspots).
 *
 *   node scripts/playtest-driver.mjs --root <built game dir> --device desktop|landscape --port 5480 --out <dir>
 *
 * It serves the built game itself (static files, no dev server, no hot reload under the player's feet),
 * opens it in a HEADED Chrome on the real GPU on a brand-new profile (a first-time player: no save), and
 * listens on http://127.0.0.1:<port>/ for bursts of input. Between bursts the page is FROZEN, so a player
 * who thinks for half a minute between moves is not beaten up meanwhile; inside a burst the game runs in
 * real time like for anybody else.
 *
 *   POST /do    {"steps":[ ... ], "freeze": true}   → { shots: [paths], text?, ms }
 *   POST /quit  closes Chrome and the server
 *   GET  /      the device, the viewport and the shots taken so far
 *
 * Steps (all coordinates in CSS px of the viewport):
 *   {"key":"w","ms":800}              hold a key (KeyboardEvent.key or a code such as "KeyW", "Space")
 *   {"keys":["w","d"],"ms":800}       hold several keys together
 *   {"press":"Escape"}                tap a key
 *   {"click":[x,y]}                   mouse click on desktop, a finger tap on the phone
 *   {"rclick":[x,y]}                  right click (desktop)
 *   {"move":[x,y]}                    move the mouse (desktop hover)
 *   {"hold":[x,y],"ms":600}           press and hold at a point (mouse button or finger)
 *   {"drag":[x0,y0,x1,y1],"ms":900}   press at 0, slide to 1 over a fifth of ms, hold there for the rest, release
 *                                     (on the phone: the thumb stick, a skill aimed by dragging it)
 *   {"par":[step, step]}              run steps at the same time (walk with the stick while tapping a skill)
 *   {"wait":1000}                     let the game run
 *   {"watch":4000,"every":1000}       let it run and take a screenshot every `every` ms
 *   {"shot":true}                     a screenshot now
 *   {"text":true}                     the text on screen now (what a player can read)
 * Every burst ends with a screenshot (and freezes the page unless "freeze": false).
 *
 * Every burst is written to <out>/session.jsonl. Shots go to <out>/NNNN.jpg.
 * Stop it with POST /quit, or by its PID with the process tree (taskkill /PID <pid> /T /F).
 */
import { createServer } from 'node:http'
import { createReadStream, existsSync, mkdirSync, mkdtempSync, statSync, appendFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve, extname, normalize } from 'node:path'
import { chromium } from 'playwright-core'

const arg = (name, def) => { const i = process.argv.indexOf('--' + name); return i >= 0 ? process.argv[i + 1] : def }
const ROOT = resolve(arg('root', 'dist'))
const DEVICE = arg('device', 'desktop')
const PORT = Number(arg('port', 5480))
const GAME_PORT = PORT + 1
const OUT = resolve(arg('out', 'reports/playtest-driver'))
const PHONE_UA = 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36'
const DEVICES = {
  desktop: { w: 1280, h: 720, dpr: 1, touch: false },
  landscape: { w: 844, h: 390, dpr: 2, touch: true }
}
const dev = DEVICES[DEVICE]
if (!dev) { console.error(`unknown device ${DEVICE}: desktop | landscape`); process.exit(2) }
if (!existsSync(join(ROOT, 'index.html'))) { console.error(`no index.html in ${ROOT}`); process.exit(2) }
mkdirSync(OUT, { recursive: true })

// ─── The game, served as static files ───────────────────────────────────────
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.ogg': 'audio/ogg', '.mp3': 'audio/mpeg', '.wav': 'audio/wav', '.woff2': 'font/woff2', '.woff': 'font/woff', '.glb': 'model/gltf-binary', '.wasm': 'application/wasm', '.ico': 'image/x-icon', '.txt': 'text/plain', '.webmanifest': 'application/manifest+json' }
const gameServer = createServer((req, res) => {
  const path = decodeURIComponent((req.url ?? '/').split('?')[0])
  let file = normalize(join(ROOT, path))
  if (!file.startsWith(ROOT)) { res.writeHead(403); res.end(); return }
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html')
  if (!existsSync(file)) { res.writeHead(404); res.end(); return }
  res.writeHead(200, { 'content-type': TYPES[extname(file).toLowerCase()] ?? 'application/octet-stream', 'cache-control': 'no-store' })
  createReadStream(file).pipe(res)
})
await new Promise((ok, fail) => { gameServer.once('error', fail); gameServer.listen(GAME_PORT, '127.0.0.1', ok) })
const URL = `http://127.0.0.1:${GAME_PORT}/`

// ─── Chrome ─────────────────────────────────────────────────────────────────
const ctx = await chromium.launchPersistentContext(mkdtempSync(join(tmpdir(), `bc-playtest-${DEVICE}-`)), {
  channel: 'chrome', headless: false, viewport: { width: dev.w, height: dev.h }, deviceScaleFactor: dev.dpr,
  hasTouch: dev.touch, isMobile: dev.touch, userAgent: dev.touch ? PHONE_UA : undefined, locale: 'en-US',
  args: ['--mute-audio', '--autoplay-policy=no-user-gesture-required']
})
// A frame counter: each burst reports the frame rate it ran at, and how many frames ran while frozen (should be ~0).
await ctx.addInitScript(() => { window.__ptFrames = 0; const tick = () => { window.__ptFrames++; requestAnimationFrame(tick) }; requestAnimationFrame(tick) })
const page = ctx.pages()[0] ?? await ctx.newPage()
const cdp = await ctx.newCDPSession(page)
const errors = []
page.on('pageerror', e => errors.push(String(e).slice(0, 300)))
page.on('console', m => { if (m.type() === 'error') errors.push(m.text().slice(0, 300)) })
await page.goto(URL, { waitUntil: 'load', timeout: 180000 })
if ((await page.title()) !== 'Battlecross') console.warn(`[driver] the page's title is "${await page.title()}", not Battlecross`)

// ─── Freezing between bursts ────────────────────────────────────────────────
let frozen = false
// `Page.setWebLifecycleState: frozen` does not stop a visible page's frames (measured: ~54 fps ran on). The debugger
// does: paused, no script runs at all, so no frame, timer or sound callback of the game moves; resumed, the game's
// step clamps the long frame (0.1 s) and goes on where it was.
await cdp.send('Debugger.enable')
await cdp.send('Debugger.setSkipAllPauses', { skip: false })
const freeze = async () => {
  if (frozen) return
  try {
    const paused = new Promise(ok => { cdp.once('Debugger.paused', ok); setTimeout(ok, 1500) })
    await cdp.send('Debugger.pause')
    await paused
    frozen = true
  } catch (e) { console.warn('[driver] freeze failed', String(e)) }
}
const thaw = async () => {
  if (!frozen) return
  try { await cdp.send('Debugger.resume') } catch (e) { console.warn('[driver] thaw failed', String(e)) }
  frozen = false
}

// ─── Input ──────────────────────────────────────────────────────────────────
const sleep = ms => new Promise(r => setTimeout(r, ms))
/** Fingers down now (id → point): every touch event carries all of them. */
const fingers = new Map()
let nextFinger = 1
const touch = (type, changed) => cdp.send('Input.dispatchTouchEvent', {
  type, touchPoints: type === 'touchEnd' || type === 'touchCancel' ? [...fingers.entries()].filter(([id]) => id !== changed).map(([id, p]) => ({ id, x: p.x, y: p.y })) : [...fingers.entries()].map(([id, p]) => ({ id, x: p.x, y: p.y, radiusX: 6, radiusY: 6, force: 1 }))
})
const fingerDown = async (x, y) => { const id = nextFinger++; fingers.set(id, { x, y }); await touch('touchStart', id); return id }
const fingerMove = async (id, x, y) => { fingers.set(id, { x, y }); await touch('touchMove', id) }
const fingerUp = async (id) => { await touch('touchEnd', id); fingers.delete(id) }

const KEY_ALIAS = { w: 'KeyW', a: 'KeyA', s: 'KeyS', d: 'KeyD', q: 'KeyQ', e: 'KeyE', r: 'KeyR', f: 'KeyF', space: 'Space', ' ': 'Space', esc: 'Escape' }
const keyName = k => KEY_ALIAS[k] ?? KEY_ALIAS[String(k).toLowerCase()] ?? k
const shots = []
let shotN = 0
const shoot = async () => {
  const path = join(OUT, `${String(++shotN).padStart(4, '0')}.jpg`)
  await page.screenshot({ path, type: 'jpeg', quality: 72, scale: 'css', timeout: 15000 }).catch(e => console.warn('[driver] shot failed', String(e)))
  shots.push(path)
  return path
}
const screenText = () => page.evaluate(() => (document.body?.innerText ?? '').replace(/\n{3,}/g, '\n\n').slice(0, 4000))

const run = async (s, out) => {
  if (s.par) { await Promise.all(s.par.map(x => run(x, out))); return }
  if (s.key || s.keys) {
    const ks = (s.keys ?? [s.key]).map(keyName)
    for (const k of ks) await page.keyboard.down(k)
    await sleep(s.ms ?? 300)
    for (const k of ks.reverse()) await page.keyboard.up(k)
    return
  }
  if (s.press) { await page.keyboard.press(keyName(s.press)); return }
  if (s.click) {
    const [x, y] = s.click
    if (dev.touch) { const id = await fingerDown(x, y); await sleep(60); await fingerUp(id) } else await page.mouse.click(x, y)
    return
  }
  if (s.rclick) { await page.mouse.click(s.rclick[0], s.rclick[1], { button: 'right' }); return }
  if (s.move) { await page.mouse.move(s.move[0], s.move[1], { steps: 4 }); return }
  if (s.hold) {
    const [x, y] = s.hold
    if (dev.touch) { const id = await fingerDown(x, y); await sleep(s.ms ?? 500); await fingerUp(id) } else { await page.mouse.move(x, y); await page.mouse.down(); await sleep(s.ms ?? 500); await page.mouse.up() }
    return
  }
  if (s.drag) {
    const [x0, y0, x1, y1] = s.drag
    const ms = s.ms ?? 800
    const slide = Math.min(250, ms / 5)
    const steps = 6
    if (dev.touch) {
      const id = await fingerDown(x0, y0)
      for (let i = 1; i <= steps; i++) { await sleep(slide / steps); await fingerMove(id, x0 + (x1 - x0) * i / steps, y0 + (y1 - y0) * i / steps) }
      // A held finger: a small wiggle keeps the stick's pointer live.
      const until = Date.now() + ms - slide
      let k = 0
      while (Date.now() < until) { await sleep(Math.min(120, until - Date.now())); await fingerMove(id, x1 + (k++ % 2 ? 0.5 : -0.5), y1) }
      await fingerUp(id)
    } else {
      await page.mouse.move(x0, y0); await page.mouse.down()
      for (let i = 1; i <= steps; i++) { await sleep(slide / steps); await page.mouse.move(x0 + (x1 - x0) * i / steps, y0 + (y1 - y0) * i / steps) }
      await sleep(Math.max(0, ms - slide)); await page.mouse.up()
    }
    return
  }
  if (s.wait) { await sleep(s.wait); return }
  if (s.watch) { const every = Math.max(250, s.every ?? 1000); const until = Date.now() + s.watch; while (Date.now() < until) { await sleep(Math.min(every, until - Date.now())); out.shots.push(await shoot()) } return }
  if (s.shot) { out.shots.push(await shoot()); return }
  if (s.text) { out.text = await screenText(); return }
  throw new Error(`unknown step ${JSON.stringify(s)}`)
}

const frames = () => page.evaluate(() => window.__ptFrames ?? 0).catch(() => -1)
let lastFrames = 0
let busy = false
let quitting = false
const quit = async () => {
  if (quitting) return
  quitting = true
  try { await ctx.close() } catch { /* gone */ }
  gameServer.close()
  api.close()
  setTimeout(() => process.exit(0), 300)
}

const body = req => new Promise(ok => { let b = ''; req.on('data', c => { b += c }); req.on('end', () => ok(b)) })
const api = createServer(async (req, res) => {
  const send = (code, obj) => { res.writeHead(code, { 'content-type': 'application/json' }); res.end(JSON.stringify(obj, null, 1)) }
  try {
    if (req.method === 'GET') return send(200, { device: DEVICE, viewport: { w: dev.w, h: dev.h, dpr: dev.dpr, touch: dev.touch }, url: URL, frozen, shots: shotN, errors: errors.slice(-10) })
    if (req.url === '/quit') { send(200, { ok: true }); void quit(); return }
    if (req.url !== '/do') return send(404, { error: 'POST /do or /quit' })
    if (busy) return send(409, { error: 'a burst is still running' })
    busy = true
    const t0 = Date.now()
    const cmd = JSON.parse(await body(req) || '{}')
    const out = { shots: [], text: undefined }
    try {
      await thaw()
      const f0 = await frames()
      out.framesWhileFrozen = f0 - lastFrames
      for (const s of cmd.steps ?? []) await run(s, out)
      const f1 = await frames()
      out.fps = Math.round((f1 - f0) / Math.max(0.001, (Date.now() - t0) / 1000))
      out.shots.push(await shoot())
      // Read before the pause: nothing evaluates in a paused page.
      lastFrames = await frames()
      if (cmd.freeze !== false) await freeze()
    } finally { busy = false }
    const reply = { shots: out.shots, ...(out.text !== undefined ? { text: out.text } : {}), ms: Date.now() - t0, fps: out.fps, framesWhileFrozen: out.framesWhileFrozen, frozen, newErrors: errors.splice(0) }
    appendFileSync(join(OUT, 'session.jsonl'), JSON.stringify({ at: new Date().toISOString(), steps: cmd.steps, shots: out.shots.map(p => p.split(/[\\/]/).pop()), ms: reply.ms }) + '\n')
    send(200, reply)
  } catch (e) {
    busy = false
    send(500, { error: String(e?.stack ?? e).slice(0, 600) })
  }
})
api.listen(PORT, '127.0.0.1', () => console.log(`[driver] ${DEVICE} ${dev.w}x${dev.h} ready: POST http://127.0.0.1:${PORT}/do  (game at ${URL}, pid ${process.pid})`))
process.on('SIGINT', () => void quit())
process.on('SIGTERM', () => void quit())
