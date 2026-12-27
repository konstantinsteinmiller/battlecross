#!/usr/bin/env node
// Photographs the sculpted figures' heads and shoulders in the lab, as the reference their portraits are painted from:
//   node tools/guild-ui/face-refs.mjs <dev url> <outDir> <lab id,lab id…>
// The picture is <id with - for :>.png, 900 pixels square, the high-poly sculpt seen a little from its side.
import { chromium } from 'playwright-core'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const [url, out, list] = process.argv.slice(2)
mkdirSync(out, { recursive: true })
const browser = await chromium.launch({ channel: 'chrome', headless: false, args: ['--mute-audio', '--window-position=0,0', '--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding'] })
const page = await browser.newPage({ viewport: { width: 1900, height: 900 }, deviceScaleFactor: 2 })
await page.goto(`${url}?ui=new#/lab?c=hero-m&checks=0`)
await page.waitForFunction(() => window.__lab?.fine.value.size && window.__sculptLab?.spots().length > 1, null, { timeout: 60000 })
const missing = []
for (const id of list.split(',')) {
  const url = await page.evaluate(async id => {
    window.__lab.pick(id)
    if (new URLSearchParams(location.hash.split('?')[1]).get('c') !== id) return ''
    await new Promise(r => setTimeout(r, 120))
    return window.__sculptLab.bust(900, /Pyro|archDemon|MasterAether|look:child$|tinker|trainerAether|ironWeapons|frostJarl|freedPeddler|enemy:/.test(id) ? 0.68 : 0.5)
  }, id)
  if (!url) { missing.push(id); continue }
  writeFileSync(join(out, `${id.replace(':', '-')}.png`), Buffer.from(url.split(',')[1], 'base64'))
}
console.log('missing', missing)
await browser.close()
