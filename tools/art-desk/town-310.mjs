#!/usr/bin/env node
// ─── #310: concept sheets for the towns' things ──────────────────────────────
//
// node tools/art-desk/town-310.mjs [--only id,id]
//
// Paints, on the Art Desk's own Gemini window (its profile, usage ledger and spacing), sheets of up to six things each in the style
// art-style.md describes: what `tools/sculpt/town.py` sculpts after. The attached picture is the things as the game draws them today
// (`scripts/town-lab-probe.mjs --kinds drawn`, art-3d/town/looks/). Delete a sheet to have it painted again.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { loadConfig } from './config.mjs'
import { Gemini } from './gemini.mjs'
import { ledger } from './usage.mjs'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
const args = process.argv.slice(2)
const only = args[0] === '--only' ? args[1].split(',') : null
const outDir = join(ROOT, 'art-3d/town/concepts')
mkdirSync(outDir, { recursive: true })
const style = /<!-- art-desk:begin -->([\s\S]*?)<!-- art-desk:end -->/.exec(readFileSync(join(ROOT, 'art-style.md'), 'utf8'))[1].trim()
  .replace(/PROPORTIONS:[\s\S]*?(?=\nSHAPES)/, 'PROPORTIONS: chunky and stocky toy-like proportions, thick beams and planks, fat rounded stones, slightly crooked, nothing perfectly straight.')
  .replace(/FACE:[\s\S]*?(?=\nSHADING)/, '')

export const SHEETS = [
  { id: 'street-1', things: 'a round stone village well with a small red shingled roof, a crank and a bucket; an eight-sided stone fountain with a bowl and falling water; a wooden barrel with iron hoops; a nailed wooden crate; a plank water trough with iron bands and a small bucket; a grindstone in a wooden frame with a crank' },
  { id: 'street-2', things: 'a market stall with a striped cloth awning in blue and cream, a counter with fruit and boxes; a wooden notice board with a little roof and pinned papers; a wooden signpost with two arrow boards; an iron street lamp with a hanging warm lantern; a wooden park bench with a back; a round tavern table with two stools, two mugs and a loaf' },
  { id: 'street-3', things: 'a small two-wheeled hay cart with spoked wheels heaped with hay; two round hay bales tied with rope; a stack of cut logs under a small plank roof on four posts; a washing line between two posts with four coloured cloths and a laundry basket; a garden bed of dark soil with cabbages, a pumpkin and carrots; a round stone planter overflowing with flowers' },
  { id: 'street-4', things: 'a leafy apple tree with a thick crooked trunk and red apples; a round leafy bush; a weapon rack with swords, spears and an axe; a blacksmith anvil on a tree stump with a hammer on it; a suit of armour on a wooden stand; a workbench with coloured crystals and ore and a pickaxe leaning on it' },
  { id: 'street-5', things: 'an iron brazier on three legs with burning coals; a camp fire in a ring of stones; a pile of broken rubble with a charred beam; a wooden crate tipped over with apples rolling out; a straw training dummy with a painted target and a cross-bar for arms; a standing stone with a glowing orange rune' },
  { id: 'street-6', things: 'a wooden town gate of two thick posts and a beam with a small red shingled roof, a hanging board with a sun and a garland of flowers; a stone town gate of two square pillars and a lintel with small fires on top; a piece of white picket fence; a piece of trimmed green hedge; a piece of low dry stone wall; a round stone town wall tower with a battlement' }
]
const prompt = c => `Create a design sheet for 3D models of the props of a cosy fantasy village: ${c.things}.
The attached image only shows which things they are and their colours, in an older flat art style: do not copy its flat shapes or its outlines, make each thing richer and more characterful.

${style.replace(/\n(?!PROPORTIONS|SHAPES|SHADING)/g, ' ')}

Show the ${c.things.split(';').length} things once each, apart from each other in two rows of three, in that order, each seen from the front, a little to the side and a little from above, all about equally large. Like finished 3D game models rendered in a studio.
Plain light grey background. No text, no labels, no people, no ground. 16:9 landscape image.`

const cfg = loadConfig(ROOT)
const g = cfg.gemini
const count = ledger(g.usageFile)
let refused = false
const gemini = new Gemini({ root: ROOT, ...g, log: (l, lvl) => { if (/replied in words/.test(l)) refused = true; console.log(`  [gemini${lvl ? ' ' + lvl : ''}] ${l}`) } })
let first = true
for (const c of SHEETS.filter(c => !only || only.includes(c.id))) {
  const out = join(outDir, `${c.id}.png`)
  if (existsSync(out)) { console.log(`= ${c.id} (already painted)`); continue }
  if (count.usedToday() >= g.dailyCap) { console.log('daily cap reached: stop'); break }
  if (!first) await new Promise(r => setTimeout(r, (g.gapSeconds + Math.random() * (g.jitterSeconds ?? 0)) * 1000))
  first = false
  console.log(`▶ ${c.id}`)
  refused = false
  for (let attempt = 0; attempt <= (g.retries ?? 1); attempt++) {
    try {
      const { bytes } = await gemini.paint({ refFile: join(ROOT, `art-3d/town/looks/${c.id}.png`), prompt: prompt(c), timeoutMs: g.timeoutSeconds * 1000, onPhase: () => {} })
      count.countGeneration()
      writeFileSync(out, bytes)
      console.log(`✔ ${c.id} (${(bytes.length / 1024).toFixed(0)} kB)${refused ? '  ⚠ refused first: LOOK AT IT before using it' : ''}`)
      break
    } catch (e) {
      if (e.counted) count.countGeneration()
      console.log(`✘ ${c.id} [${e.code}] ${String(e.message).replace(/\s+/g, ' ').slice(0, 300)}`)
      if (['SIGNED_OUT', 'CONSENT', 'QUOTA'].includes(e.code)) process.exit(2)
      if (attempt < (g.retries ?? 1)) await new Promise(r => setTimeout(r, 30000))
    }
  }
}
console.log('ALLDONE')
process.exit(0)
