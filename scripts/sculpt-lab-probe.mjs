// The sculpt lab's probe (#300): opens /lab on a dev server of THIS game, takes a screenshot of each sculpted character (drawn,
// low poly, high poly side by side) in a few poses, and reads the lab's own checks back.
//
//   node scripts/sculpt-lab-probe.mjs        a dev server of THIS game must already serve PORT (default 5893)
//   CHARS=hero-m,enemy:goblin ANIMS=idle,attack:0 OUT=<dir> MOTION=1 node scripts/sculpt-lab-probe.mjs
//
// Headed Chrome on a fresh private profile (the real GPU), muted; never the MCP browser.
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { chromium } from 'playwright-core'

const PORT = Number(process.env.PORT ?? 5893)
const OUT = process.env.OUT ?? join(tmpdir(), 'bc-sculpt-lab')
const CHARS = (process.env.CHARS ?? 'hero-m,enemy:goblin').split(',')
const ANIMS = (process.env.ANIMS ?? 'idle,run,attack:0,react:hit,town:hammer').split(',')
const CHROME = process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe'
mkdirSync(OUT, { recursive: true })

const ctx = await chromium.launchPersistentContext(mkdtempSync(join(tmpdir(), 'bc-sculpt-')), {
  executablePath: CHROME, headless: false, args: ['--mute-audio', '--window-size=1500,1000'], viewport: null
})
try {
  const page = ctx.pages()[0] ?? await ctx.newPage()
  const errors = []
  page.on('pageerror', e => errors.push(String(e)))
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
  await page.goto(`http://127.0.0.1:${PORT}/#/lab?c=${CHARS[0]}`)
  const title = await page.title()
  if (title !== 'Battlecross') throw new Error(`port ${PORT} serves "${title}", not Battlecross`)
  // Polled with evaluate (an async waitForFunction predicate passes at once).
  const until = async (fn, ms = 30000) => {
    for (let t = 0; t < ms; t += 200) { if (await page.evaluate(fn)) return; await page.waitForTimeout(200) }
    throw new Error(`the lab did not get there: ${fn}`)
  }
  await until(() => !!window.__lab && window.__lab.fine.value.size > 0)

  const report = { errors, groups: await page.locator('.slab__list h2').allTextContents(), chars: {} }
  for (const id of CHARS) {
    await page.evaluate(x => window.__lab.pick(x), id)
    await page.waitForTimeout(400)
    const r = { figures: await page.locator('.slab__label').allTextContents(), shots: [] }
    for (const a of ANIMS) {
      const btn = page.locator(`[data-anim="${a}"]`)
      if (!(await btn.count())) continue
      await btn.click()
      await page.waitForTimeout(a.startsWith('attack') ? 330 : 700)
      await page.locator('[data-pause]').click()
      const file = join(OUT, `${id.replace(':', '-')}--${a.replace(':', '-')}.png`)
      await page.locator('.slab__stage').screenshot({ path: file })
      r.shots.push(file)
      await page.locator('[data-pause]').click()
    }
    if (process.env.MOTION) {
      await page.evaluate(() => window.__lab.runMotion())
      await page.waitForTimeout(300)
      await until(() => !window.__lab.motionBusy.value, 120000)
    }
    r.checks = await page.evaluate(() => window.__lab.checks.value.flatMap(k => k.list.map(c => `${c.ok ? 'ok  ' : 'FAIL'} ${k.title} ${c.id}: ${c.note}`)))
    report.chars[id] = r
  }
  await page.locator('.slab').screenshot({ path: join(OUT, 'page.png') })
  report.canvas = await page.evaluate(() => { const c = document.querySelector('.slab__stage canvas'); const r = c.getBoundingClientRect(); return { w: c.width, h: c.height, cssW: r.width, cssH: r.height, dpr: devicePixelRatio } })
  writeFileSync(join(OUT, 'report.json'), JSON.stringify(report, null, 2))
  console.log(JSON.stringify(report, null, 2))
} finally { await ctx.close() }
