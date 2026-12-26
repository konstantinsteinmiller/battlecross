// Film strips of the figures' animations (#306): one picture per figure, one row per animation, frames evenly spaced over it, seen
// from the side (or `front`, `game`), sculpted as in the levels. A walk goes over a grid of 25 cm: a sliding foot shows.
//
//   PORT=5893 node scripts/anim-strip.mjs <out dir> <jobs>      a dev server of THIS game must already serve PORT
//   jobs: "enemy:wolf=walk,run,attack:0,react:death;hero-m=attack:0@front"   LIST=1: print every figure's animations
//
// COLS, CELL, FROM, TO (seconds), SIZE (further back), DRAWN=1 (the drawn rigs). Headed Chrome on a fresh private profile.
import { mkdirSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { chromium } from 'playwright-core'

const [OUT = 'strips', JOBS = ''] = process.argv.slice(2)
const E = process.env, PORT = E.PORT ?? 5893, num = k => (E[k] ? Number(E[k]) : undefined)
mkdirSync(OUT, { recursive: true })
const dir = mkdtempSync(join(tmpdir(), 'bc-strip-'))
const ctx = await chromium.launchPersistentContext(dir, { channel: 'chrome', headless: false, viewport: { width: 1000, height: 700 }, args: ['--mute-audio', '--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding'] })
try {
  const page = ctx.pages()[0] ?? await ctx.newPage()
  page.on('pageerror', e => console.log('ERR', String(e.stack ?? e).slice(0, 500)))
  await page.route('**/anim-strip.html', r => r.fulfill({ contentType: 'text/html', body: '<!DOCTYPE html><title>strips</title><canvas id="c"></canvas><script type="module" src="/scripts/anim-strip.ts"></script>' }))
  await page.goto(`http://127.0.0.1:${PORT}/anim-strip.html`, { timeout: 60000 })
  await page.waitForFunction(() => !!window.strip, null, { timeout: 90000 })
  if (E.LIST) for (const [k, v] of Object.entries(await page.evaluate(() => window.strip.list()))) console.log(k, v.join(' '))
  for (const job of JOBS.split(';').filter(Boolean)) {
    const [id, rest] = job.split('='), [anims, view = 'side'] = rest.split('@')
    const said = await page.evaluate(o => window.strip.run(o), { id, anims: anims.split(','), view, cols: num('COLS') ?? 10, cell: num('CELL') ?? 190, from: num('FROM'), to: num('TO'), size: num('SIZE'), drawn: !!E.DRAWN })
    const url = await page.evaluate(() => document.getElementById('c').toDataURL('image/png'))
    const { writeFileSync } = await import('node:fs')
    writeFileSync(join(OUT, `${id.replace(':', '-')}@${view}.png`), Buffer.from(url.split(',')[1], 'base64'))
    if (said.length) console.log(id, said.join('; '))
  }
} catch (e) { console.log('FAILED', String(e).slice(0, 500)) }
await ctx.close()
try { rmSync(dir, { recursive: true, force: true }) } catch { /* Chrome still lets go of it */ }
