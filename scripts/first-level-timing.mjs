#!/usr/bin/env node
/**
 * The first level, timed (#Event-Analysis round 4, C): a first-visit save played through by the training run (`game/autopilot.ts`,
 * a person's pace: it reads, looks round, takes a breath between packs), every fight and every walk between them measured.
 *
 *   node scripts/first-level-timing.mjs                 # one run, desktop
 *   node scripts/first-level-timing.mjs --runs 3        # three runs, each on a new save
 *   node scripts/first-level-timing.mjs --out reports/first-level-timing --port 5431 --stall 45 --limit 300
 *   node scripts/first-level-timing.mjs --shots         # a picture of every beat as its row arrives (run1-<beat>.png)
 *
 * The fit tests say where players leave in the middle of the level (three fights after the trapdoor, almost nobody dying); this
 * says what is there: how long each fight lasts and how long each walk to the next takes, in seconds of a player's time and metres
 * walked, and how much of it is a window, a talk or a lesson. Its rows are the game's own (`step` beats, the `fight-` / `walk-` /
 * `long-` rows of `coach/fightRows.ts`), read from the dev build's analytics log, so the script and the dashboard count alike.
 *
 * A run that shows no new row for `--stall` seconds (default 60) is stuck, as a player would be: it writes <out>/runN-stuck.png and
 * runN-stuck.json (the hero's body, order and path, the units within 6 m, what is open) and goes on to the next run. That is how the
 * Nettle wedge was found (round 4: she stood in the one gap out of the trapdoor's clearing and the hero could not get past her).
 * A run whose fps is 1 had its window covered or minimised: discard it.
 *
 * Output: <out>/timing.json and <out>/timing.md. Starts its own dev server (refuses a port another app answers on) and a HEADED
 * Chrome on the real GPU, muted, on a new profile; stops both. Run it through the worker budget.
 */
import { spawn, execSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright-core'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const arg = (name, def) => { const i = process.argv.indexOf('--' + name); return i >= 0 ? process.argv[i + 1] : def }
const PORT = Number(arg('port', 5431))
const RUNS = Number(arg('runs', 1))
const OUT = resolve(root, arg('out', 'reports/first-level-timing'))
const LIMIT_S = Number(arg('limit', 600))
const STALL_S = Number(arg('stall', 60))
const SHOTS = process.argv.includes('--shots')
/** The beats whose picture a moment later is worth having too (the dog at heel, the shaman out of the grass, the raiders up, the hat on). */
const SHOT_AFTER = new Set(['04-dog', '05-cagepan', 'fight-shaman', '08-shaman', 'trap', '14-hat', '18-victory', 'walk-shaman'])
const TITLE = 'Battlecross'
const URL = `http://localhost:${PORT}/`
mkdirSync(OUT, { recursive: true })

// ── The dev server (ours, on our port) ──────────────────────────────────────
const titleAt = async () => { try { return /<title>([^<]*)<\/title>/.exec(await (await fetch(URL)).text())?.[1] ?? '' } catch { return null } }
let server = null
const startServer = async () => {
  const before = await titleAt()
  if (before !== null) throw new Error(`port ${PORT} is already serving "${before}": pass another --port`)
  server = spawn(process.platform === 'win32' ? 'npx.cmd' : 'npx', ['vite', '--port', String(PORT), '--strictPort'], { cwd: root, stdio: 'ignore', shell: process.platform === 'win32', windowsHide: true })
  for (let i = 0; i < 120; i++) {
    await new Promise(r => setTimeout(r, 500))
    const t = await titleAt()
    if (t === TITLE) return
    if (t !== null) throw new Error(`port ${PORT} serves "${t}", not ${TITLE}`)
  }
  throw new Error('the dev server did not come up')
}
const stopServer = () => {
  if (!server?.pid) return
  try { if (process.platform === 'win32') execSync(`taskkill /PID ${server.pid} /T /F`, { stdio: 'ignore', windowsHide: true }); else server.kill('SIGTERM') } catch { /* gone */ }
}

// ── One run ─────────────────────────────────────────────────────────────────
/** What the page shows now: the level's packs, the hero, what is open, and the step rows so far. */
const SAMPLE = async () => {
  const g = window.__game
  const z = g.zone()
  const rows = (window.__analytics?.() ?? []).filter(r => r.event === 'step').map(r => ({ beat: `${r.props.scene}:${r.props.beat}`, at: r.at }))
  if (!z) return { now: performance.now(), screen: g.flow.screen, rows }
  if (!window.__fr) window.__fr = await import('/src/game/coach/fightRows.ts')
  const sim = z.sim
  const h = sim.hero.unit
  return {
    now: performance.now(),
    screen: g.flow.screen,
    zone: g.flow.zone ?? '',
    simT: sim.time,
    hero: { x: h.x, z: h.z, alive: h.alive, hp: h.hp / h.s.maxHp, level: h.level },
    held: !!(g.flow.modal || g.flow.talk || g.hud.rollStop || g.hud.potionStop || g.hud.bashStop),
    modal: g.flow.modal || (g.flow.talk ? 'talk' : g.hud.rollStop ? 'dodge' : ''),
    ended: sim.ended || '',
    packs: sim.groups.map(gr => ({ id: gr.id, beat: window.__fr.packBeatOf(z.plan, gr.id), awake: gr.awake, cleared: gr.cleared, left: gr.members.filter(id => sim.get(id)?.alive).length })),
    rows
  }
}

const runOnce = async (n) => {
  const dir = mkdtempSync(join(tmpdir(), 'bc-timing-'))
  const ctx = await chromium.launchPersistentContext(dir, {
    channel: 'chrome', headless: false, viewport: { width: 1280, height: 720 }, locale: 'en-US',
    args: ['--mute-audio', '--ignore-gpu-blocklist', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows']
  })
  // No live reload: a file saved mid-run must not restart the page.
  await ctx.routeWebSocket(/.*/, () => {})
  const page = ctx.pages()[0] ?? await ctx.newPage()
  const errors = []
  page.on('pageerror', e => errors.push(String(e).slice(0, 300)))
  try {
    await page.goto(URL, { waitUntil: 'load' })
    if (await page.title() !== TITLE) throw new Error('wrong app on the port')
    await page.waitForFunction(() => window.__game && window.__game.app.mode && window.__game.hud.phase !== 'boot', null, { timeout: 120000 })
    await page.waitForFunction(() => !document.querySelector('.splash-backdrop') || getComputedStyle(document.querySelector('.splash-backdrop')).pointerEvents === 'none', null, { timeout: 30000 })
    await page.waitForSelector('.hero-choice [data-hero="m"]', { timeout: 30000 })
    await page.waitForTimeout(900)
    await page.locator('.hero-choice [data-hero="m"]').click({ force: true })
    await page.waitForSelector('.hero-choice', { state: 'detached', timeout: 8000 })
    // The training run, switched on as its door does (typing the word would also press its letters' own keys: P pauses).
    await page.waitForTimeout(400)
    await page.evaluate(async () => { (await import('/src/game/autopilot.ts')).toggleAutopilot() })
    const samples = []
    const t0 = Date.now()
    let fps = 0
    let shot = ''
    let rowsSeen = 0
    const shotAt = new Map()
    let rowAt = Date.now()
    for (;;) {
      const s = await page.evaluate(SAMPLE)
      samples.push(s)
      // The dodge lesson's slow motion, seen once.
      if (s.modal === 'dodge' && !shot) { shot = join(OUT, `run${n}-dodge.png`); await page.screenshot({ path: shot }) }
      if (s.rows.some(r => r.beat === 'plains:20-out') || s.rows.some(r => r.beat.startsWith('descent:')) || (s.screen !== 'zone' && s.rows.some(r => r.beat === 'plains:18-victory'))) break
      if (s.hero && !s.hero.alive && s.ended === 'defeat') break
      // `--shots`: a picture of each beat as its row arrives (and one a second and a half after it: what the beat set off).
      if (SHOTS) {
        for (const r of s.rows) {
          const name = r.beat.replace(/^plains:/, '')
          if (!shotAt.has(name)) { shotAt.set(name, Date.now()); await page.screenshot({ path: join(OUT, `run${n}-${name}.png`) }) }
          else if (shotAt.get(name) > 0 && Date.now() - shotAt.get(name) > 1500) { shotAt.set(name, -1); if (SHOT_AFTER.has(name)) await page.screenshot({ path: join(OUT, `run${n}-${name}-after.png`) }) }
        }
      }
      // A new row at least every STALL_S, or the run is stuck (nothing has happened for a minute: a player would have left).
      if (s.rows.length !== rowsSeen) { rowsSeen = s.rows.length; rowAt = Date.now() }
      const stalled = (Date.now() - rowAt) / 1000 > STALL_S
      if (stalled || (Date.now() - t0) / 1000 > LIMIT_S) {
        errors.push(stalled ? `stuck: no new row for ${STALL_S} s after ${s.rows.at(-1)?.beat}` : `timed out after ${LIMIT_S} s`)
        // Where it stuck: the screen, and what was holding the game.
        await page.screenshot({ path: join(OUT, `run${n}-stuck.png`) })
        const why = await page.evaluate(() => {
          const g = window.__game, z = g.zone(), h = z?.sim.hero
          const on = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v === true || (typeof v === 'string' && v) || (typeof v === 'number' && v >= 0 && v !== 0)).slice(0, 60))
          const u = h?.unit
          const near = z ? z.sim.units.filter(q => q.alive && q !== u && Math.hypot(q.x - u.x, q.z - u.z) < 6).map(q => ({ kind: q.kind, npc: q.npc ?? '', team: q.team, rank: q.rank, x: +q.x.toFixed(2), z: +q.z.toFixed(2), awake: q.awake })) : []
          const body = u ? { x: +u.x.toFixed(2), z: +u.z.toFixed(2), vx: +u.vx.toFixed(2), vz: +u.vz.toFixed(2), hasGoal: u.hasGoal, goalX: u.goalX, goalZ: u.goalZ, path: u.path.length, anim: u.anim, statuses: (u.statuses ?? []).map(s => s.kind) } : null
          return { body, near, modal: g.flow.modal, talk: g.flow.talk, screen: g.flow.screen, hud: on(g.hud), order: h?.order, action: h?.unit.action?.kind ?? null, ended: z?.sim.ended, zone: z ? on(Object.fromEntries(Object.entries(z).filter(([, v]) => typeof v !== 'object'))) : null }
        })
        writeFileSync(join(OUT, `run${n}-stuck.json`), JSON.stringify(why, null, 1))
        break
      }
      await page.waitForTimeout(250)
    }
    fps = await page.evaluate(() => new Promise(r => { let k = 0; const t = performance.now(); const f = () => { if (++k === 30) r(30000 / (performance.now() - t)); else requestAnimationFrame(f) }; requestAnimationFrame(f) }))
    return { n, samples, errors, fps }
  } finally {
    await ctx.close().catch(() => {})
  }
}

// ── Reading a run ───────────────────────────────────────────────────────────
const analyse = ({ n, samples, errors, fps }) => {
  const inLevel = samples.filter(s => s.packs)
  const rows = samples.at(-1)?.rows ?? []
  // The clock starts at the hero pick (how long the pick stays up is the tester's, not the level's).
  const start = rows.find(r => r.beat === 'intro:pick')?.at ?? rows.find(r => r.beat === 'plains:01-dummy')?.at ?? inLevel[0]?.now ?? 0
  const sec = (at) => Math.round((at - start) / 100) / 10
  // Each pack: when it woke and fell, in a player's seconds; the walk before it: from the last fall, metres walked, time held.
  const packs = []
  for (const s of inLevel.filter(q => q.now >= start)) {
    for (const p of s.packs) {
      if (!p.beat) continue
      let e = packs.find(q => q.id === p.id)
      if (!e) { e = { id: p.id, beat: p.beat, woke: null, fell: null }; packs.push(e) }
      if (e.woke === null && (p.awake || p.cleared)) e.woke = s.now
      if (e.fell === null && p.cleared) e.fell = s.now
    }
  }
  const order = ['pack1', 'shaman', 'raiders', 'wolves', 'key', 'chief']
  packs.sort((a, b) => order.indexOf(a.beat) - order.indexOf(b.beat))
  const walked = (from, to) => {
    let d = 0, held = 0, prev = null
    for (const s of inLevel) {
      if (s.now < from || s.now > to) continue
      if (prev) { d += Math.hypot(s.hero.x - prev.hero.x, s.hero.z - prev.hero.z); if (s.held) held += (s.now - prev.now) / 1000 }
      prev = s
    }
    return { m: Math.round(d), held: Math.round(held * 10) / 10 }
  }
  const segs = []
  let last = start
  let lastName = 'the hero picked'
  for (const p of packs) {
    if (p.woke !== null) {
      const w = walked(last, p.woke)
      segs.push({ what: `walk: ${lastName} → ${p.beat} wakes`, s: Math.round((p.woke - last) / 100) / 10, m: w.m, held: w.held })
    }
    if (p.woke !== null && p.fell !== null) {
      const f = walked(p.woke, p.fell)
      segs.push({ what: `fight: ${p.beat}`, s: Math.round((p.fell - p.woke) / 100) / 10, m: f.m, held: f.held })
      last = p.fell
      lastName = `${p.beat} down`
    }
  }
  const end = rows.find(r => r.beat === 'plains:20-out')?.at ?? samples.at(-1).now
  const after = walked(last, end)
  segs.push({ what: `${lastName} → out of the level`, s: Math.round((end - last) / 100) / 10, m: after.m, held: after.held })
  const beats = rows.filter(r => r.at >= start && (r.beat.startsWith('plains:') || r.beat.startsWith('intro:'))).map(r => ({ beat: r.beat, s: sec(r.at) }))
  return { n, fps: Math.round(fps), errors, total: sec(end), segs, beats, heroLevel: inLevel.at(-1)?.hero.level, hp: inLevel.at(-1)?.hero.hp }
}

const md = (runs) => {
  const L = ['# The first level, timed', '', `Generated ${new Date().toISOString().slice(0, 16).replace('T', ' ')} by \`scripts/first-level-timing.mjs\`: a first-visit save, desktop 1280×720, played by the training run at a person's pace. Seconds are a player's (wall clock); "held" is the part of it under a window, a talk or a lesson.`, '']
  for (const r of runs) {
    L.push(`## Run ${r.n}: ${r.total} s to the way out${r.errors.length ? ` (${r.errors.join('; ')})` : ''}, ${r.fps} fps`, '')
    L.push('| Stretch | Seconds | Metres walked | Held |', '| --- | ---: | ---: | ---: |')
    for (const s of r.segs) L.push(`| ${s.what} | ${s.s} | ${s.m} | ${s.held} |`)
    L.push('', '<details><summary>Every row, in order (seconds from the hero pick)</summary>', '', r.beats.map(b => `${b.s} s ${b.beat}`).join('  \n'), '', '</details>', '')
  }
  return L.join('\n')
}

// ── Main ────────────────────────────────────────────────────────────────────
let code = 0
try {
  await startServer()
  const runs = []
  for (let n = 1; n <= RUNS; n++) {
    console.log(`run ${n}/${RUNS}…`)
    const a = analyse(await runOnce(n))
    runs.push(a)
    console.log(`  ${a.total} s to the way out, ${a.fps} fps${a.errors.length ? ', ' + a.errors.join('; ') : ''}`)
    for (const s of a.segs) console.log(`  ${String(s.s).padStart(6)} s ${String(s.m).padStart(4)} m held ${String(s.held).padStart(5)} s  ${s.what}`)
  }
  writeFileSync(join(OUT, 'timing.json'), JSON.stringify(runs, null, 1))
  writeFileSync(join(OUT, 'timing.md'), md(runs))
  console.log(`written ${join(OUT, 'timing.md')}`)
} catch (e) {
  console.error(e)
  code = 1
} finally {
  stopServer()
}
process.exit(code)
