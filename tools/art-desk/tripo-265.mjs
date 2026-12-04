#!/usr/bin/env node
// ─── #265: the Tripo3D inputs for the first three 3D characters ──────────────
//
// node tools/art-desk/tripo-265.mjs [--only id,id] <refDir> <outDir>
//
// Paints, on the Art Desk's own Gemini window (its profile, usage ledger and spacing), ONE front view per character in the
// style picked in #264 (cel-shaded toon chibi): a full figure in an A-pose with empty hands on a plain ground, the single image
// Tripo3D's image-to-3D is fed (a sheet with two views comes back as two figures). The male hero's front view is cut from the
// #264 sheet itself (it was the pick); the girl hero and Nettle Quickhand are painted to match it.
// <refDir> holds hero-m-sheet.(jpg|png) (the #264 toon sheet: the style to match), hero-f-tunic.webp and sfShadow.webp (their
// portraits). Writes <outDir>/<id>.png.
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { loadConfig } from './config.mjs'
import { Gemini } from './gemini.mjs'
import { ledger } from './usage.mjs'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
const args = process.argv.slice(2)
const flag = (n) => { const i = args.indexOf(n); if (i < 0) return null; const v = args[i + 1]; args.splice(i, 2); return v }
const only = flag('--only')?.split(',')
const [refDir, outDir] = args.filter(a => !a.startsWith('--'))
if (!refDir || !outDir) { console.error('usage: node tools/art-desk/tripo-265.mjs [--only a,b] <refDir> <outDir>'); process.exit(1) }
mkdirSync(outDir, { recursive: true })

// The #264 pick, word for word (styles-264.mjs runs on import, so it is not imported).
const TOON = {
  name: 'Cel-shaded toon chibi',
  look: `PROPORTIONS: chibi, about 2.5 heads tall: a big round head, a small body, short stubby limbs, simple mitten-like hands.
SHADING: flat cel shading, exactly two tones per material (one lit, one shadow) with a hard edge between them; a crisp dark
purple-grey ink outline round the whole figure and round each part (hair, cape, belt, boots). Smooth, simple shapes; no texture
detail, no painted wear, no gradients. It is the game's look today, cleaned up and finished.`
}

export const CHARACTERS = [
  {
    id: 'hero-f',
    portrait: 'hero-f-tunic.webp',
    who: `the girl hero of the same game (his counterpart, the same age, the same chibi proportions and the same outfit): long
chestnut-brown hair in a high ponytail tied with a red ribbon, green eyes, rosy cheeks, a confident smile; a knee-length
royal-blue tunic with a gold collar trim, a brown leather belt with a square gold buckle, a red cape on her shoulders, blue
leggings, brown leather boots, brown leather bracers`
  },
  {
    id: 'nettle',
    portrait: 'sfShadow.webp',
    who: `Nettle Quickhand, a young woman, a nimble rogue and the hero's teacher: a deep olive-green hood up over her head (her
face and a fringe of short auburn-brown hair under it), a short olive-green cape falling from the hood to her back, a fitted
dark olive leather jerkin with a pale sage-green collar and trim, a dark leather belt with small pouches, dark brown leggings,
soft dark leather boots, fingerless dark leather gloves`
  }
]

// Short and plain on purpose: a long brief made Gemini stall.
const prompt = (c) => `The first attached image is a character from my game, drawn in its final art style. Create a NEW character
in exactly that art style and at exactly those proportions: ${c.who.replace(/\s+/g, ' ')}. The second image is her portrait
(her face and colours).

Art style: ${TOON.name}. ${TOON.look.replace(/\s+/g, ' ')}

Show her ONCE: a single front view, full body from head to feet, centred, standing in a relaxed A-pose with empty hands (no
weapon), like a 3D character model rendered in a studio. Plain light grey background. No text or labels. Square image.`

const cfg = loadConfig(ROOT)
const g = cfg.gemini
const count = ledger(g.usageFile)
const gemini = new Gemini({ root: ROOT, ...g, log: (l, lvl) => console.log(`  [gemini${lvl ? ' ' + lvl : ''}] ${l}`) })
const ref = (n) => { const f = join(refDir, n); if (!existsSync(f)) throw new Error(`missing ${f}`); return f }
const sheet = ['hero-m-sheet.jpg', 'hero-m-sheet.png'].map(n => join(refDir, n)).find(existsSync)
if (!sheet) throw new Error(`missing ${join(refDir, 'hero-m-sheet.jpg')}`)

const jobs = CHARACTERS.filter(c => !only || only.includes(c.id)).map(c => ({ id: c.id, out: join(outDir, `${c.id}.png`), refFile: sheet, styleFiles: [ref(c.portrait)], prompt: prompt(c) }))
console.log(`${jobs.length} paintings; used today on this profile: ${count.usedToday()} of ${g.dailyCap}`)
let first = true
for (const j of jobs) {
  if (existsSync(j.out)) { console.log(`= ${j.id} (already painted)`); continue }
  if (count.usedToday() >= g.dailyCap) { console.log('daily cap reached: stop'); break }
  if (!first) {
    const wait = (g.gapSeconds + Math.random() * (g.jitterSeconds ?? 0)) * 1000
    console.log(`  waiting ${(wait / 1000).toFixed(0)} s`)
    await new Promise(r => setTimeout(r, wait))
  }
  first = false
  console.log(`▶ ${j.id}`)
  for (let attempt = 0; attempt <= (g.retries ?? 1); attempt++) {
    try {
      const { bytes } = await gemini.paint({ refFile: j.refFile, styleFiles: j.styleFiles, prompt: j.prompt, timeoutMs: g.timeoutSeconds * 1000, onPhase: (p) => console.log(`  … ${p}`) })
      count.countGeneration()
      writeFileSync(j.out, bytes)
      console.log(`✔ ${j.id} → ${j.out} (${(bytes.length / 1024).toFixed(0)} kB)`)
      break
    } catch (e) {
      if (e.counted) count.countGeneration()
      console.log(`✘ ${j.id} [${e.code}] ${String(e.message).replace(/\s+/g, ' ').slice(0, 400)}`)
      if (['SIGNED_OUT', 'CONSENT', 'QUOTA'].includes(e.code)) process.exit(2)
      if (attempt < (g.retries ?? 1)) await new Promise(r => setTimeout(r, 30000))
    }
  }
}
console.log('ALLDONE')
