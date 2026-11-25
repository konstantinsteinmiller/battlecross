#!/usr/bin/env node
// ─── node tools/boss-sfx-lab/server.mjs  (pnpm boss-sfx:lab) ───────────────────
// The boss-attack sound report (roadmap #249): http://127.0.0.1:5191/ — every attack of every boss, the game's sound for it today
// beside three ElevenLabs takes, to pick one, or to reject all three (with a note on what was wrong) for three new ones.
// Picks are written to reports/boss-sfx/decisions.json as they are made, so a session can read them (`install.mjs`). An attack whose
// sound is already in the game (public/audio/boss-sfx/<id>.ogg) is left out of the list: it is done (a tick box brings them back).
import { spawn } from 'node:child_process'
import { createReadStream, existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { dirname, extname, join, normalize, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { CAT, CFG } from './sets.mjs'

const { ATTACKS, BOSSES, IDS, TAKES, directionFor, secondsFor } = CAT

const HERE = dirname(fileURLToPath(import.meta.url))
const ROOT = resolve(HERE, '../..')
const LAB = CFG.lab
const REVIEW_AUDIO = join(ROOT, 'tools', 'sfx-review', 'out', 'audio')
const GAME_SFX = join(ROOT, 'public', 'audio', 'sfx')
/** Where `install.mjs` puts the picked takes, and where the game plays them from: a file here means the attack is DONE (in the game). */
const GAME_BOSS_SFX = CFG.out
const PORT = Number(process.env.BOSS_SFX_PORT ?? CFG.port)
mkdirSync(join(LAB, 'audio'), { recursive: true })
const read = (f, d) => { try { return existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : d } catch { return d } }
const TYPES = { '.html': 'text/html; charset=utf-8', '.json': 'application/json', '.mp3': 'audio/mpeg', '.webm': 'audio/webm', '.ogg': 'audio/ogg' }

/** The game's own sound for an attack today (a SfxName): the review's rendering of it, else the shipped file. */
const todayUrl = (name) => {
  if (!name) return ''
  if (existsSync(join(REVIEW_AUDIO, `${name}.webm`))) return `/today/${name}.webm`
  if (existsSync(join(GAME_SFX, `${name}.ogg`))) return `/game/${name}.ogg`
  return ''
}

const latestRound = (takes) => Math.max(-1, ...Object.values(takes ?? {}).map(t => t.round))

const state = () => {
  const takes = read(join(LAB, 'takes.json'), {})
  const decisions = read(join(LAB, 'decisions.json'), {})
  const attacks = IDS.map((id) => {
    const a = ATTACKS[id]
    const mine = Object.entries(takes[id] ?? {}).map(([file, t]) => ({ file, url: `/audio/${id}/${file}`, round: t.round, n: t.n, dir: directionFor(t.n - 1, t.round) })).sort((x, y) => x.round - y.round || x.n - y.n)
    return { id, boss: a[0], label: a[1], when: a[2], seconds: secondsFor(id), today: a[5], todayUrl: todayUrl(a[5]), takes: mine, round: latestRound(takes[id]), inGame: existsSync(join(GAME_BOSS_SFX, `${id}.ogg`)) }
  })
  return { bosses: BOSSES, attacks, decisions, job: jobStatus(), perAttack: TAKES, meta: CFG.meta }
}

let job = null
const jobStatus = () => (job ? { running: job.running, what: job.what, log: job.log.slice(-6) } : null)
/** A reroll's end: every rejected attack that now has three takes of a newer round is answered, and its mark clears. */
const settleRerolls = (before) => {
  const takes = read(join(LAB, 'takes.json'), {})
  const f = join(LAB, 'decisions.json')
  const d = read(f, {})
  for (const [id, was] of Object.entries(before)) {
    const r = latestRound(takes[id])
    const n = Object.values(takes[id] ?? {}).filter(t => t.round === r).length
    if (r > was && n >= TAKES && d[id]?.reroll) {
      ;(d[id].history ??= []).push({ round: was, note: d[id].note ?? '', at: new Date().toISOString() })
      d[id].reroll = false
      d[id].pick = null
      d[id].note = ''
    }
  }
  writeFileSync(f, JSON.stringify(d, null, 1))
}
const startJob = (what, args, before) => {
  if (job?.running) return false
  job = { running: true, what, log: [] }
  const p = spawn(process.execPath, [join(HERE, 'generate.mjs'), ...args], { cwd: ROOT, windowsHide: true })
  const eat = (b) => { for (const l of String(b).split('\n')) if (l.trim()) job.log.push(l.trim()) }
  p.stdout.on('data', eat); p.stderr.on('data', eat)
  p.on('close', () => { if (before) settleRerolls(before); job.running = false })
  return true
}

const body = (req) => new Promise((res) => { const c = []; req.on('data', d => c.push(d)); req.on('end', () => res(Buffer.concat(c).toString())) })
const json = (res, code, o) => { res.writeHead(code, { 'content-type': 'application/json' }); res.end(JSON.stringify(o)) }
const serve = (res, file) => {
  if (!existsSync(file) || !statSync(file).isFile()) { res.writeHead(404); res.end('not found'); return }
  res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream', 'cache-control': 'no-store' })
  createReadStream(file).pipe(res)
}
const inside = (root, p) => { const f = normalize(join(root, p)); return f.startsWith(root + sep) ? f : null }

const server = createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x')
  const p = decodeURIComponent(url.pathname)
  if (req.method === 'GET' && p === '/api/state') return json(res, 200, state())
  if (req.method === 'POST') {
    // Writes only from the report's own page.
    if (req.headers['x-boss-sfx'] !== '1') return json(res, 403, { error: 'forbidden' })
    let b = {}
    try { b = JSON.parse((await body(req)) || '{}') } catch { return json(res, 400, { error: 'bad json' }) }
    if (p === '/api/decision') {
      if (!ATTACKS[b.id]) return json(res, 400, { error: 'no such attack' })
      const f = join(LAB, 'decisions.json')
      const d = read(f, {})
      const was = d[b.id] ?? {}
      d[b.id] = { pick: b.pick ?? null, reroll: !!b.reroll, note: String(b.note ?? '').slice(0, 240), history: was.history ?? [], at: new Date().toISOString() }
      writeFileSync(f, JSON.stringify(d, null, 1))
      return json(res, 200, { ok: true })
    }
    if (p === '/api/reroll') {
      const d = read(join(LAB, 'decisions.json'), {})
      const takes = read(join(LAB, 'takes.json'), {})
      const ids = (b.ids ?? []).filter(id => ATTACKS[id] && d[id]?.reroll)
      const before = Object.fromEntries(ids.map(id => [id, latestRound(takes[id])]))
      return json(res, 200, { started: ids.length ? startJob('three new takes for ' + ids.length + ' rejected', ['--rerolls', '--only', ids.join(',')], before) : false })
    }
    if (p === '/api/generate') return json(res, 200, { started: startJob('generate the missing takes', b.ids?.length ? ['--only', b.ids.join(',')] : []) })
    return json(res, 404, { error: 'no such call' })
  }
  if (p === '/' || p === '/index.html') return serve(res, join(HERE, 'index.html'))
  const roots = { '/audio/': join(LAB, 'audio'), '/today/': REVIEW_AUDIO, '/game/': GAME_SFX }
  for (const [pre, root] of Object.entries(roots)) {
    if (p.startsWith(pre)) { const f = inside(root, p.slice(pre.length)); return f ? serve(res, f) : (res.writeHead(400), res.end()) }
  }
  res.writeHead(404); res.end('not found')
})
server.on('error', (e) => {
  if (e.code === 'EADDRINUSE') {
    console.error(`Port ${PORT} is taken: the report is probably already running at http://127.0.0.1:${PORT}/ (open it), or set BOSS_SFX_PORT to another port.`)
    process.exit(1)
  }
  throw e
})
server.listen(PORT, '127.0.0.1', () => console.log(`${CFG.meta.title} report  http://127.0.0.1:${PORT}/`))
