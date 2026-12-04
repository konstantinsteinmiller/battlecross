// The 3D lab's crowd probe (#265, #267; see 3d-lab-tripo3d.md): twenty characters in /3d-lab, as today's procedural rigs and as
// model stand-ins of each budget, interleaved (A B C, C B A, A B C …) so drift lands on every variant alike.
//
//   node scripts/crowd-probe.mjs                         a dev server of THIS game must already serve PORT (default 5893)
//   MODES=rig,m3500,m3000,m2500,parts3000 REPS=3 SECS=6 SETTINGS=gpu-cpu4x,swiftshader node scripts/crowd-probe.mjs
//   LEAK=1 node scripts/crowd-probe.mjs                  only the texture/geometry bookkeeping across crowd switches
//
// Settings: gpu (real GPU, no vsync cap), gpu-cpu4x (CPU throttled 4×: the main-thread cost), swiftshader (the GPU in
// software: the weak-GPU stand-in, frame ∝ triangles and fragments). Headed Chrome on a fresh private profile, muted; never
// the MCP browser. Writes results.json and one screenshot per mode (from SHOT_IN, default the first setting) into OUT.
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { chromium } from 'playwright-core'

const PORT = Number(process.env.PORT ?? 5893)
const OUT = process.env.OUT ?? join(tmpdir(), 'bc-crowd-probe')
const URL = `http://127.0.0.1:${PORT}/#/3d-lab?c=hero-m`
const MODES = (process.env.MODES ?? 'rig,m3500,m3000,m2500,parts3000').split(',')
const REPS = Number(process.env.REPS ?? 3)
const SECS = Number(process.env.SECS ?? 6)
const SETTINGS = (process.env.SETTINGS ?? 'gpu-cpu4x,swiftshader').split(',')
const SHOT_IN = process.env.SHOT_IN ?? SETTINGS[0]
const CHROME = process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe'
mkdirSync(OUT, { recursive: true })

const open = async (setting) => {
  const args = ['--mute-audio', '--disable-gpu-vsync', '--disable-frame-rate-limit', '--window-size=1400,900']
  if (setting === 'swiftshader') args.push('--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-gpu')
  const ctx = await chromium.launchPersistentContext(mkdtempSync(join(tmpdir(), 'bc-crowd-')), { executablePath: CHROME, headless: false, args, viewport: null })
  const page = ctx.pages()[0] ?? await ctx.newPage()
  await page.goto(URL)
  // A stale server of another game answers too: trust only this one.
  const title = await page.title()
  if (title !== 'Battlecross') { await ctx.close(); throw new Error(`port ${PORT} serves "${title}", not Battlecross`) }
  // Polled with evaluate (an async waitForFunction predicate passes at once).
  for (let i = 0; i < 100; i++) { if (await page.evaluate(() => !!window.__lab3d)) break; await page.waitForTimeout(200) }
  return { ctx, page }
}

if (process.env.LEAK) {
  const { ctx, page } = await open('gpu')
  const show = async (label) => { await page.waitForTimeout(600); const s = await page.evaluate(() => window.__lab3d.stats()); console.log(label.padEnd(9), 'textures', s.textures, 'geometries', s.geometries, 'calls', s.calls) }
  await show('start')
  for (const m of ['rig', ...MODES.filter(x => x !== 'rig'), 'rig']) { await page.evaluate(x => window.__lab3d.crowd(20, x), m); await show(m) }
  await page.evaluate(() => window.__lab3d.crowd(0, 'rig'))
  await show('none')
  console.log('(after "none" the textures must be back where "start" was)')
  await ctx.close()
  process.exit(0)
}

const results = {}
for (const setting of SETTINGS) {
  const { ctx, page } = await open(setting)
  const gl = await page.evaluate(() => { const c = document.createElement('canvas').getContext('webgl2'); const d = c?.getExtension('WEBGL_debug_renderer_info'); return d ? c.getParameter(d.UNMASKED_RENDERER_WEBGL) : '?' })
  if (setting.includes('cpu4x')) await (await ctx.newCDPSession(page)).send('Emulation.setCPUThrottlingRate', { rate: 4 })
  const canvas = await page.evaluate(() => { const c = document.querySelector('.lab3__stage canvas'); return c ? `${c.width}x${c.height}` : '?' })
  results[setting] = { gl, canvas, dpr: await page.evaluate(() => devicePixelRatio), runs: {} }
  console.log(`\n== ${setting}: ${gl}, canvas ${canvas}`)
  for (let r = 0; r < REPS; r++) {
    for (const mode of (r % 2 ? [...MODES].reverse() : MODES)) {
      await page.evaluate(m => window.__lab3d.crowd(20, m), mode)
      await page.waitForTimeout(2500)
      await page.evaluate(() => window.__lab3d.stats())
      await page.waitForTimeout(SECS * 1000)
      const s = await page.evaluate(() => window.__lab3d.stats())
      ;(results[setting].runs[mode] ??= []).push(s)
      console.log(`${mode.padEnd(9)} rep ${r}: frame p50 ${s.p50.toFixed(1)} p95 ${s.p95.toFixed(1)} ms (${s.frames} frames), main-thread ${s.work.toFixed(1)} ms, ${s.calls} calls, ${(s.tris / 1000).toFixed(0)}k tris, tex ${s.texMB.toFixed(2)} MB ${s.format}, merge ${s.mergeMs.toFixed(1)} ms`)
      if (r === 0 && setting === SHOT_IN) await page.screenshot({ path: join(OUT, `${mode}.png`) })
    }
  }
  await ctx.close()
}
writeFileSync(join(OUT, 'results.json'), JSON.stringify(results, null, 1))
const med = a => { const s = [...a].sort((x, y) => x - y); return s[s.length >> 1] }
console.log('\n== medians across reps')
for (const [setting, r] of Object.entries(results)) {
  const base = med(r.runs.rig?.map(x => x.p50) ?? [NaN])
  for (const mode of MODES) {
    const runs = r.runs[mode]
    const p50 = med(runs.map(x => x.p50))
    console.log(`${setting.padEnd(12)} ${mode.padEnd(9)} p50 ${p50.toFixed(1)} ms (${(p50 / base).toFixed(2)}× rig)  p95 ${med(runs.map(x => x.p95)).toFixed(1)} ms  main ${med(runs.map(x => x.work)).toFixed(1)} ms  tris ${(runs[0].tris / 1000).toFixed(0)}k  calls ${runs[0].calls}  tex ${runs[0].texMB.toFixed(2)} MB  merge ${med(runs.map(x => x.mergeMs)).toFixed(1)} ms`)
  }
}
console.log(`\nresults and screenshots: ${OUT}`)
