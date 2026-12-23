/**
 * ─── The desk's own Chrome windows ──────────────────────────────────────────
 *
 * Real Chrome on a profile of its own, launched normally and left running.
 * The desk (or a script) attaches over the DevTools port only while it works;
 * the port is read from the `DevToolsActivePort` file Chrome writes into that
 * profile, which is also how the desk knows a window is ITS window and not
 * some other Chrome answering on a guessed port.
 *
 * SIGNING IN happens in the same profile launched PLAIN — no DevTools port,
 * no switch but the profile — because Google refuses a sign-in in any Chrome
 * with a debugging port open ("This browser or app may not be secure"), even
 * with nothing attached to it, and sites that sign in through Google
 * inherit that. Sign in there, close that window, and the session stays in
 * the profile for every launch after.
 *
 * One class per site extends this: Gemini (gemini.mjs).
 */
import { spawn } from 'node:child_process'
import { closeSync, existsSync, mkdirSync, openSync, readFileSync, readlinkSync, rmSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join } from 'node:path'

export const CHROME_CANDIDATES = [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  `${process.env.LOCALAPPDATA ?? ''}/Google/Chrome/Application/chrome.exe`,
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium'
]

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
export const fail = (code, message, extra = {}) => Object.assign(new Error(message), { code, ...extra })

export const loadPlaywright = (root) => {
  const req = createRequire(join(root, 'package.json'))
  for (const name of ['@playwright/test', 'playwright', 'playwright-core']) {
    try { return req(name) } catch { /* next */ }
  }
  throw fail('BROWSER', 'Playwright is not installed in this project — pnpm add -D playwright-core')
}

export class DeskWindow {
  /**
   * `name` is how messages call the window ("Gemini"), `configKey`
   * its section in art-desk.config.json, `signInUrl` where the plain sign-in
   * window opens.
   */
  constructor({ root, profileDir, url, chrome, chromeArgs = [], log = () => {}, name, configKey, signInUrl }) {
    this.root = root
    this.profileDir = profileDir
    this.url = url
    this.origin = new URL(url).origin
    this.chrome = chrome
    this.chromeArgs = chromeArgs
    this.log = log
    this.name = name
    this.configKey = configKey
    this.signInUrl = signInUrl ?? url
    this.browser = null
  }

  /** The DevTools port of a live Chrome on OUR profile, or null. */
  async livePort() {
    const f = join(this.profileDir, 'DevToolsActivePort')
    if (!existsSync(f)) return null
    const port = Number(readFileSync(f, 'utf-8').split(/\r?\n/)[0])
    if (!port) return null
    try {
      const r = await fetch(`http://127.0.0.1:${port}/json/version`, { signal: AbortSignal.timeout(1500) })
      return r.ok ? port : null
    } catch {
      return null
    }
  }

  /** Is ANY Chrome running on this profile — with our port or without it? */
  profileInUse() {
    if (process.platform === 'win32') {
      // Chrome holds `lockfile` open exclusively for as long as it runs.
      const f = join(this.profileDir, 'lockfile')
      if (!existsSync(f)) return false
      try { closeSync(openSync(f, 'r+')); return false } catch (e) { return e.code === 'EBUSY' || e.code === 'EPERM' }
    }
    try {
      // Elsewhere `SingletonLock` is a symlink to "<host>-<pid>".
      process.kill(Number(readlinkSync(join(this.profileDir, 'SingletonLock')).split('-').pop()), 0)
      return true
    } catch {
      return false
    }
  }

  chromePath() {
    const exe = this.chrome ?? CHROME_CANDIDATES.find((p) => existsSync(p))
    if (!exe) throw fail('BROWSER', `No Chrome found — set "${this.configKey}": { "chrome": "<path>" } in art-desk.config.json`)
    return exe
  }

  async launch() {
    let port = await this.livePort()
    if (port) return port
    if (this.profileInUse()) {
      throw fail('BROWSER', `the ${this.name} sign-in window is still open — close it once you are signed in (the desk reopens that profile with its automation port), then start again`)
    }
    const exe = this.chromePath()
    mkdirSync(this.profileDir, { recursive: true })
    rmSync(join(this.profileDir, 'DevToolsActivePort'), { force: true })
    spawn(exe, [
      `--user-data-dir=${this.profileDir}`,
      '--remote-debugging-port=0',
      '--no-first-run',
      '--no-default-browser-check',
      // A window in the background must keep its timers and painting, or a
      // generation sits waiting on a throttled tab.
      '--disable-background-timer-throttling',
      '--disable-renderer-backgrounding',
      '--disable-backgrounding-occluded-windows',
      ...this.chromeArgs,
      this.url
    ], { detached: true, stdio: 'ignore' }).unref()
    for (let i = 0; i < 80; i++) {
      await sleep(250)
      port = await this.livePort()
      if (port) return port
    }
    throw fail('BROWSER', `Chrome started but opened no DevTools port. If a Chrome window on ${this.profileDir} was already open, close it and try again.`)
  }

  async connect() {
    if (this.browser?.isConnected()) return
    const port = await this.launch()
    const { chromium } = loadPlaywright(this.root)
    this.browser = await chromium.connectOverCDP(`http://127.0.0.1:${port}`)
    this.browser.on('disconnected', () => { this.browser = null })
    this.context = this.browser.contexts()[0] ?? await this.browser.newContext()
  }

  /** Let go of the window without closing it. */
  async detach() {
    const b = this.browser
    this.browser = null
    // For a browser reached over CDP, close() disconnects; Chrome keeps running.
    await b?.close().catch(() => {})
  }

  /** The site's tab in the window (a blank one reused, or a new one). */
  async page() {
    await this.connect()
    const pages = this.context.pages()
    const page = pages.find((p) => p.url().startsWith(this.origin))
      ?? pages.find((p) => /^(about:blank|chrome:\/\/new-tab-page)/.test(p.url()))
      ?? await this.context.newPage()
    await this.unminimise(page)
    return page
  }

  /** A MINIMISED window paints nothing, whatever the flags say: menus never settle, screenshots and uploads time out
   *  (2026-12-16: "no image after 420 s", then "Gemini accepted neither a paste nor a drop"). Restore it, best effort. */
  async unminimise(page) {
    try {
      const s = await this.context.newCDPSession(page)
      const { windowId, bounds } = await s.send('Browser.getWindowForTarget')
      if (bounds.windowState === 'minimized') {
        await s.send('Browser.setWindowBounds', { windowId, bounds: { windowState: 'normal' } })
        await sleep(500)
      }
      await s.detach().catch(() => {})
    } catch { /* not fatal: the paint itself reports what goes wrong */ }
  }

  /** The window, to watch it work. Launches it; does NOT attach. */
  async open() {
    const running = !!(await this.livePort())
    await this.launch()
    return { running: true, launched: !running }
  }

  /** Close the desk's own window (never any other Chrome: it is found by our profile's port). */
  async closeWindow() {
    const port = await this.livePort()
    if (!port) return false
    await this.detach()
    const { webSocketDebuggerUrl } = await (await fetch(`http://127.0.0.1:${port}/json/version`)).json()
    await new Promise((res) => {
      const ws = new WebSocket(webSocketDebuggerUrl)
      ws.addEventListener('open', () => ws.send(JSON.stringify({ id: 1, method: 'Browser.close' })))
      ws.addEventListener('close', res)
      ws.addEventListener('error', res)
      setTimeout(res, 3000)
    })
    for (let i = 0; i < 40 && this.profileInUse(); i++) await sleep(250)
    return true
  }

  /**
   * The same profile, launched plain for a sign-in — see SIGNING IN at the
   * top. Closes the desk's automation window first if it is up.
   */
  async signInWindow() {
    if (await this.livePort()) await this.closeWindow()
    else if (this.profileInUse()) return { opened: false, alreadyOpen: true }
    mkdirSync(this.profileDir, { recursive: true })
    spawn(this.chromePath(), [
      `--user-data-dir=${this.profileDir}`,
      '--no-first-run',
      '--no-default-browser-check',
      this.signInUrl
    ], { detached: true, stdio: 'ignore' }).unref()
    return { opened: true }
  }

  async status() {
    const port = await this.livePort()
    return { running: !!port, signInWindow: !port && this.profileInUse(), attached: !!this.browser?.isConnected() }
  }
}
