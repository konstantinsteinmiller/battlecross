#!/usr/bin/env node
// ─── #264: five art styles for the male hero, before he is built in 3D ────────
//
// node tools/art-desk/styles-264.mjs [--only id,id] [--scene] <refDir> <outDir>
//
// Paints the male hero once per style on the Art Desk's own Gemini window (the
// project's profile, its usage ledger, its spacing between generations):
//   sheet  — the hero twice, front and three-quarter, in an A-pose on a plain
//            ground: the image a text/image-to-3D tool (Tripo3D) is fed.
//   scene  — (--scene) the same hero, in that style, dropped into a real
//            screenshot of the game, at the game's camera and size.
// <refDir> holds portrait.png (his face), rig.png (the game's 3D hero today),
// plate.png (the sheet's layout: two grey A-pose silhouettes) and, for
// --scene, game.png (a screenshot with the hero in it). Writes
// <outDir>/<style>.png and <outDir>/<style>-scene.png.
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
const scene = args.includes('--scene')
const [refDir, outDir] = args.filter(a => !a.startsWith('--'))
if (!refDir || !outDir) { console.error('usage: node tools/art-desk/styles-264.mjs [--only a,b] [--scene] <refDir> <outDir>'); process.exit(1) }
mkdirSync(outDir, { recursive: true })

export const STYLES = [
  {
    id: 'toon',
    name: 'Cel-shaded toon chibi',
    look: `PROPORTIONS: chibi, about 2.5 heads tall: a big round head, a small body, short stubby limbs, simple mitten-like hands.
SHADING: flat cel shading, exactly two tones per material (one lit, one shadow) with a hard edge between them; a crisp dark
purple-grey ink outline round the whole figure and round each part (hair, cape, belt, boots). Smooth, simple shapes; no texture
detail, no painted wear, no gradients. It is the game's look today, cleaned up and finished.`
  },
  {
    id: 'painted',
    name: 'Hand-painted fantasy',
    look: `PROPORTIONS: about 4 heads tall and chunky: oversized hands and boots, broad shoulders, thick bracers, everything a little
exaggerated and sturdy.
SHADING: hand-painted textures. Light and shadow are PAINTED into the colours with visible brush strokes (warm highlights on
the upper surfaces, cool shadows beneath), cloth folds, leather seams, stitches and worn edges painted on, a soft rim of light.
Matte; no glossy reflections and no ink outline. The look of a classic hand-painted fantasy MMO character.`
  },
  {
    id: 'toy',
    name: 'Soft vinyl toy',
    look: `PROPORTIONS: about 3 heads tall, tactile, every form rounded and soft; no sharp edges anywhere; details (seams,
buckle, clasps) sculpted as soft bevels rather than drawn.
SHADING: materials like matte vinyl and soft-touch plastic with a gentle sheen, a faint warm glow through the skin, soft studio
light with gentle ambient occlusion in the creases. It looks like a premium collectible designer-toy figure, or a polished
clay-animation puppet.`
  },
  {
    id: 'lowpoly',
    name: 'Faceted low-poly',
    look: `PROPORTIONS: about 3 heads tall, sturdy and simple.
SHADING: built from visible flat polygon facets (a few hundred in all), each facet ONE flat colour, hard angular edges between
them; the hair a few chunky angular shards; blocky simple hands and boots. No textures, no outline, no smooth shading: one warm
key light and a cool fill so the facets read. It belongs in a world of faceted low-poly trees and rocks.`
  },
  {
    id: 'heroic',
    name: 'Stylized heroic',
    look: `PROPORTIONS: about 6 heads tall, athletic adult proportions, still a little stylized (a slightly larger head, hands and eyes
than a real person).
SHADING: painterly physically-based materials: a wool tunic with a woven texture and real folds, stitched leather belt, bracers
and boots with scuffs and creases, brushed gold buckle and clasps with worn edges, a heavy cape with weight and a darker lining;
a detailed, expressive face. Rich but readable: the most detailed of the set, like a character in a modern stylized action RPG.`
  }
]

const HERO = `an adult fantasy adventurer, a man in his mid-twenties (the hero of a top-down action RPG): messy spiky chestnut-brown hair,
brown eyes, a confident smile; a knee-length royal-blue tunic with a gold collar trim, a brown leather belt with a square gold
buckle, a red cape on his shoulders, brown leather boots, leather bracers`

// Short and plain on purpose: three images and a long brief made Gemini stall ("I'm having a hard time fulfilling your request").
const sheetPrompt = (s) => `Using the attached reference (his portrait on the left, his current game model on the right), create a
character design sheet of this character: ${HERO}.

Art style: ${s.name}. ${s.look.replace(/\s+/g, ' ')}

Show him twice, side by side: a front view and a three-quarter view, full body from head to feet, standing in a relaxed A-pose
with empty hands (no weapon), like a 3D character model rendered in a studio. Plain light grey background. No text or labels.
16:9 landscape image.`

const scenePrompt = (s) => `Repaint only the hero in this game screenshot (the character with the red cape in the middle, inside
the blue ring) in this art style: ${s.name}. ${s.look.replace(/\s+/g, ' ')}
Keep his position, size, camera angle, pose and what he holds. Leave everything else in the picture exactly as it is.`

const cfg = loadConfig(ROOT)
const g = cfg.gemini
const count = ledger(g.usageFile)
const gemini = new Gemini({ root: ROOT, ...g, log: (l, lvl) => console.log(`  [gemini${lvl ? ' ' + lvl : ''}] ${l}`) })
const ref = (n) => { const f = join(refDir, n); if (!existsSync(f)) throw new Error(`missing ${f}`); return f }

const jobs = []
for (const s of STYLES) {
  if (only && !only.includes(s.id)) continue
  jobs.push({ id: s.id, out: join(outDir, `${s.id}.png`), styleFiles: [], refFile: ref('ref.png'), prompt: sheetPrompt(s) })
  if (scene) jobs.push({ id: `${s.id}-scene`, out: join(outDir, `${s.id}-scene.png`), styleFiles: [], refFile: ref('game.png'), prompt: scenePrompt(s) })
}
console.log(`${jobs.length} paintings; used today on this profile: ${count.usedToday()} of ${g.dailyCap}`)
let first = true
for (const j of jobs) {
  // Painted already (a rerun picks up where the last one stopped): delete the file to paint it again.
  if (existsSync(j.out)) { console.log(`= ${j.id} (already painted)`); continue }
  if (count.usedToday() >= g.dailyCap) { console.log('daily cap reached: stop'); break }
  if (!first) {
    const wait = (g.gapSeconds + Math.random() * (g.jitterSeconds ?? 0)) * 1000
    console.log(`  waiting ${(wait / 1000).toFixed(0)} s`)
    await new Promise(r => setTimeout(r, wait))
  }
  first = false
  console.log(`▶ ${j.id}`)
  // Gemini's "service overloaded / unavailable / having a hard time" is waited out (10 minutes, up to six times): it says nothing about the prompt.
  let busy = 0
  for (let attempt = 0; attempt <= (g.retries ?? 1) + busy; attempt++) {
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
      if (e.code === 'NO_IMAGE' && /overload|unavailable|try again|hard time fulfilling/i.test(String(e.message) + String(e.text ?? '')) && busy < 6) {
        busy++
        console.log(`  Gemini is overloaded: waiting 10 min (${busy}/6)`)
        await new Promise(r => setTimeout(r, 600000))
        continue
      }
      if (attempt < (g.retries ?? 1) + busy) await new Promise(r => setTimeout(r, 30000))
    }
  }
}
console.log('ALLDONE')
