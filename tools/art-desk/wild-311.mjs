#!/usr/bin/env node
// ─── #311: concept sheets for the fight locations' things ──────────────────────────────
//
// node tools/art-desk/wild-311.mjs [--only id,id]
//
// Paints, on the Art Desk's own Gemini window (its profile, usage ledger and spacing), sheets of up to six things each in the style
// art-style.md describes: what `tools/sculpt/town.py -- wilds` sculpts after. The attached picture is the things as the game draws them today
// (`scripts/town-lab-probe.mjs --kinds drawn`, art-3d/wilds/looks/). Delete a sheet to have it painted again.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { loadConfig } from './config.mjs'
import { Gemini } from './gemini.mjs'
import { ledger } from './usage.mjs'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
const args = process.argv.slice(2)
const only = args[0] === '--only' ? args[1].split(',') : null
const outDir = join(ROOT, 'art-3d/wilds/concepts')
mkdirSync(outDir, { recursive: true })
const style = /<!-- art-desk:begin -->([\s\S]*?)<!-- art-desk:end -->/.exec(readFileSync(join(ROOT, 'art-style.md'), 'utf8'))[1].trim()
  .replace(/PROPORTIONS:[\s\S]*?(?=\nSHAPES)/, 'PROPORTIONS: chunky and stocky toy-like proportions, thick beams and planks, fat rounded stones, slightly crooked, nothing perfectly straight.')
  .replace(/FACE:[\s\S]*?(?=\nSHADING)/, '')

export const SHEETS = [
  { id: 'wild-1', things: 'a leafy round-crowned tree with a thick crooked trunk; a broad old oak with a wide crown of five leafy masses; a tall pine tree in four jagged tiers; a round leafy bush; a bush in bloom with white blossoms; a bare dead tree with three crooked branches' },
  { id: 'wild-2', things: 'a big rounded boulder with a small stone beside it; a boulder with moss grown over its top; a wide flat slab of rock tipped up on a smaller stone; a heap of four stones; a fallen mossy tree trunk with a red mushroom on it and its stump; two round hay bales' },
  { id: 'wild-3', things: 'a group of pointed stalagmites; two tall stalagmites grown together with a third leaning out; a broken off stalagmite with its fallen top beside it; a rough cave wall rock as tall as a man, craggy; a rock with three glowing teal crystals growing out of it; an ice rock with a tilted icicle' },
  { id: 'wild-4', things: 'a fat mushroom with a round cap; a tall thin mushroom with a bell cap and a young one at its foot; a cluster of three mushrooms of three heights; a wide flat mushroom with spots; a rock with three shelf fungi growing out of its side; a rock with three glowing purple crystals' },
  { id: 'wild-5', things: 'a whole stone column with a base and a capital; a broken stone column with a fallen piece; a block of rough mine wall with a smaller block on top; a tall wall block of cut stones with a crenellated top; a low wall of cut stones with a cap; a ruined crumbling piece of wall with loose stones' },
  { id: 'wild-6', things: 'a stone fire bowl on a pillar with flames; a tuft of grass blades; a small meadow flower; a fern; three small glowing mushrooms; an old bone and a small skull' },
  { id: 'piece-1', things: 'a goblin bed of straw on a pole frame with a fur blanket; a camp fire in a ring of stones with a roast on a spit; a crooked goblin war banner of ragged hide with a painted skull and horns on top, in a heap of stones; a cone-shaped hide tent with patches and poles sticking out; a knobbly wooden club lying on the ground; a scarecrow with a hat and a blue shirt' },
  { id: 'piece-2', things: 'a white stone windmill with a brown shingled cap and four latticed sails; an ancient temple column of pale marble with fluting; a broken marble column with a fallen drum; a heap of marble blocks and a column drum; a giant old tree with flared roots and a big crown; a fallen thick log with moss and a broken branch' },
  { id: 'piece-3', things: 'a wooden mine frame of two posts and a beam with a hanging lantern; a short piece of mine rail track with two sleepers; a stack of two wooden crates with a barrel and a sack; a four-sided dark stone obelisk with glowing violet runes and a crystal on top; a round stone gate tower with battlements and a lit arrow slit; a tall black pole with a long crimson war banner with a golden round emblem on a stepped plinth' },
  { id: 'piece-4', things: 'a floating rock shard with two glowing pink crystals on top; a black boulder with glowing lava cracks; a stub of a burnt stone wall with a charred beam leaning on it and embers; a broken wooden cartwheel lying on the ground; two broken cartwheels leaning on each other over a snapped axle; a bundle of splintered broken planks stuck in the ground' },
  { id: 'piece-5', things: 'a small burlap grain sack tied at its neck; a burlap sack lying on its side with grain spilled out; a clump of tall waist-high grass; a fresh mound of dug-up earth with cracks round it; a round hole burst open in the ground with thrown-up earth around it; a few lumps of coal' },
  { id: 'piece-6', things: 'a wooden signpost with two arrow boards and a broken board hanging down; a crooked warning post with a board and a red rag tied round it; a tall pole with a blue swallow-tailed pennant with a golden hem; a crumpled blue cloak with a gold hem lying in a heap; a dented soldier helmet with a blue band hanging from a nail; a broken round blue shield with an iron boss, in two pieces' },
  { id: 'piece-7', things: 'a small A-shaped canvas camp tent with a bedroll in its door; a small wooden rowing boat with an oar; a smashed rowing boat, broken in half; a pile of washed-up supplies, a crate, a barrel and a sack' }
]
const prompt = c => `Create a design sheet for 3D models of the props of the places a hero fights in, in a fantasy adventure game: ${c.things}.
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
      const { bytes } = await gemini.paint({ refFile: join(ROOT, `art-3d/wilds/looks/${c.id}.png`), prompt: prompt(c), timeoutMs: g.timeoutSeconds * 1000, onPhase: () => {} })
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
