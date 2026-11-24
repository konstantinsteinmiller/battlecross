#!/usr/bin/env node
// ─── node tools/boss-sfx-lab/generate.mjs  (pnpm boss-sfx:gen) ─────────────────
// Roadmap #249: three ElevenLabs sound-effect takes for every boss attack in `catalogue.mjs`, into
// reports/boss-sfx/audio/<attack>/r<round>-<n>.mp3 with reports/boss-sfx/takes.json listing them. Resumable: a take that exists
// is never asked for again, so a stopped run (credits out, network drop) picks up where it was. The key is ELEVENLABS_API_KEY
// in `.env.voice.local` (never printed).
//
// (`SFX_LAB_SET=mob` makes it the normal-enemy set: catalogue-mobs.mjs, reports/mob-sfx; `--boss` then names a creature family.)
//   --only id,id    only these attacks         --boss tusker,hydra   only these bosses' attacks
//   --rerolls       every attack the report's "reject all 3" marked: the next round for each (3 new takes, new directions,
//                   with the player's note added to the brief)
//   --parallel 3    calls in flight            --dry   print what would be asked, call nothing
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { CAT, CFG } from './sets.mjs'

const { ATTACKS, IDS, TAKES, influenceFor, promptFor, secondsFor } = CAT

const HERE = dirname(fileURLToPath(import.meta.url))
const ROOT = resolve(HERE, '../..')
const LAB = CFG.lab
const AUDIO = join(LAB, 'audio')
const TAKES_FILE = join(LAB, 'takes.json')
const DECISIONS = join(LAB, 'decisions.json')
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 && !process.argv[i + 1]?.startsWith('--') ? process.argv[i + 1] : d }
const flag = (k) => process.argv.includes(k)
const PARALLEL = Number(arg('--parallel', 3))
const only = arg('--only')?.split(',')
const bosses = arg('--boss')?.split(',')

mkdirSync(AUDIO, { recursive: true })
const read = (f, d) => (existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : d)
const takes = read(TAKES_FILE, {})
const decisions = read(DECISIONS, {})

let ids = IDS.filter(id => (!only || only.includes(id)) && (!bosses || bosses.includes(ATTACKS[id][0])))
if (flag('--rerolls')) {
  ids = ids.filter(id => decisions[id]?.reroll)
  if (!ids.length) { console.log('no attack is marked "reject all 3" in decisions.json'); process.exit(0) }
}

const key = (() => {
  if (process.env.ELEVENLABS_API_KEY) return process.env.ELEVENLABS_API_KEY
  for (const f of ['.env.voice.local', '.env']) {
    const p = join(ROOT, f)
    if (!existsSync(p)) continue
    const m = readFileSync(p, 'utf8').match(/^\s*ELEVENLABS_API_KEY\s*=\s*"?([^"\r\n]*)"?\s*$/m)
    if (m?.[1]?.trim()) return m[1].trim()
  }
  return ''
})()

const roundOf = (id) => Math.max(-1, ...Object.keys(takes[id] ?? {}).map(f => Number(/^r(\d+)-/.exec(f)?.[1] ?? -1)))
/** Every take still to make: the first round for an attack with none, the next round for a rejected one. */
const jobs = []
for (const id of ids) {
  const r = flag('--rerolls') ? roundOf(id) + 1 : 0
  const note = flag('--rerolls') ? decisions[id]?.note ?? '' : ''
  for (let n = 0; n < TAKES; n++) {
    const file = `r${r}-${n + 1}.mp3`
    if (!existsSync(join(AUDIO, id, file))) jobs.push({ id, n, r, file, note })
  }
}
console.log(`${jobs.length} takes to make for ${new Set(jobs.map(j => j.id)).size} attacks`)
if (flag('--dry')) { for (const j of jobs.slice(0, 9)) console.log(j.id, j.file, secondsFor(j.id) + 's |', promptFor(j.id, j.n, j.r, j.note)); process.exit(0) }
if (!key) throw new Error('no ELEVENLABS_API_KEY in .env.voice.local')

let stopped = ''
let done = 0
const save = () => writeFileSync(TAKES_FILE, JSON.stringify(takes, null, 1))
const sleep = (ms) => new Promise(r => setTimeout(r, ms))
const one = async (j) => {
  const text = promptFor(j.id, j.n, j.r, j.note)
  for (let attempt = 0; attempt < 4 && !stopped; attempt++) {
    const res = await fetch('https://api.elevenlabs.io/v1/sound-generation?output_format=mp3_44100_128', {
      method: 'POST', headers: { 'xi-api-key': key, 'content-type': 'application/json', accept: 'audio/mpeg' },
      body: JSON.stringify({ text, duration_seconds: secondsFor(j.id), prompt_influence: influenceFor(j.n) })
    })
    if (res.ok) {
      mkdirSync(join(AUDIO, j.id), { recursive: true })
      writeFileSync(join(AUDIO, j.id, j.file), Buffer.from(await res.arrayBuffer()))
      ;(takes[j.id] ??= {})[j.file] = { text, round: j.r, n: j.n + 1 }
      done++
      if (done % 6 === 0) { save(); console.log(`${done}/${jobs.length}  ${j.id}`) }
      return
    }
    const body = (await res.text()).slice(0, 300)
    if (res.status === 429) { await sleep(4000 * (attempt + 1)); continue }
    // Out of credits, or the key may not do this: stop, keep what is made, say so.
    if ([401, 402, 403].includes(res.status) || /quota|credit|limit|exceed/i.test(body)) { stopped = `${res.status}: ${body}`; return }
    console.warn(`${j.id} ${j.file}: ${res.status} ${body}`)
    await sleep(1500)
  }
}

let next = 0
await Promise.all(Array.from({ length: PARALLEL }, async () => {
  while (next < jobs.length && !stopped) await one(jobs[next++])
}))
save()
// (The lab's server clears a "reject all 3" mark once the attack's three new takes exist: it owns decisions.json.)
console.log(stopped ? `STOPPED after ${done} takes: ${stopped}` : `done: ${done} takes`)
process.exit(stopped ? 2 : 0)
