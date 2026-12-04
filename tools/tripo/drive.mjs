// Attach to the Tripo Studio window over CDP, run one step file, detach. The window (and its login) stays open.
//   node tools/tripo/drive.mjs <step.mjs>        TRIPO_CDP (default http://127.0.0.1:9477), TRIPO_OUT (screenshots, default tmp)
// A step file exports `default async ({ page, shot, text, OUT })`. The window is a headed Chrome on its own profile
// (%LOCALAPPDATA%\bc-browser-profiles\battlecross-tripo), started with --remote-debugging-port=9477; the owner logs in there
// once. See 3d-lab-tripo3d.md.
import { mkdirSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { chromium } from 'playwright-core'

const CDP = process.env.TRIPO_CDP ?? 'http://127.0.0.1:9477'
const OUT = process.env.TRIPO_OUT ?? join(tmpdir(), 'bc-tripo')
mkdirSync(OUT, { recursive: true })
const browser = await chromium.connectOverCDP(CDP)
const pages = browser.contexts().flatMap(c => c.pages()).filter(p => !p.url().startsWith('chrome') && !p.url().startsWith('devtools'))
const page = pages.find(p => p.url().includes('tripo')) ?? pages[0]
const shot = async (n) => { await page.screenshot({ path: join(OUT, `${n}.png`) }); console.log('shot', join(OUT, `${n}.png`)) }
const text = async (n) => { const t = await page.evaluate(() => document.body.innerText); writeFileSync(join(OUT, `${n}.txt`), t); return t }
try {
  const step = await import(pathToFileURL(resolve(process.argv[2])).href)
  await step.default({ page, shot, text, OUT })
} catch (e) {
  console.log('STEP FAILED', String(e.stack ?? e).slice(0, 800))
  await shot('fail').catch(() => {})
  process.exitCode = 1
} finally {
  await browser.close().catch(() => {})   // detaches only: a CDP-connected browser is not closed
}
