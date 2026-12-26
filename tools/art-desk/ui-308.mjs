#!/usr/bin/env node
// ─── #308: four UI directions for the sculpted characters' game ──────────────
//
// node tools/art-desk/ui-308.mjs [--only id,id | id/sheet,…] [outDir]      (outDir defaults to reports/ui-concepts-308)
//
// Paints, on the Art Desk's own Gemini window (its profile, usage ledger and spacing), four warm UI concepts, each on the same four
// sheets: `kit` (every reusable control), `frames` (health, boss and loading bars, frames, ornaments), `hud` (over a real screenshot of
// a fight) and `window` (the hero's window). The kit is painted first and attached to its other three, so a set stays one family.
// <outDir>/now holds today's screenshots and the sculpted hero. Delete a sheet to have it painted again.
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
const outDir = resolve(args.find(a => !a.startsWith('--')) ?? join(ROOT, 'reports/ui-concepts-308'))
mkdirSync(outDir, { recursive: true })

export const CONCEPTS = [
  {
    id: 'leather',
    look: `"Wayfarer's Leather". MATERIALS: thick saddle-brown leather panels with a painted light edge and a few big cream stitches, cut with
chamfered corners; forged, hammered brass corner caps and rivets; warm cream parchment insets for reading. BUTTONS: chunky leather tabs with a
brass rim and an angled cut at each end, the main one filled amber gold. COLOURS: saddle brown, deep umber, brass, parchment cream, amber, with
moss green and brick red as accents. MOOD: a traveller's kit by the evening fire: sturdy, friendly, worn in.`
  },
  {
    id: 'ember',
    look: `"Ember Oak". MATERIALS: dark, warm carved walnut wood in broad angular planes, thin blackened-iron bands, and carved grooves that glow
softly ember orange where something is active. BUTTONS: dark wooden wedges with bevelled planes; the main one burns from amber to orange like
a hot coal, the rest stay dark with cream words. COLOURS: walnut brown, near-black umber, iron, ember orange, amber, cream text, a deep red.
MOOD: a modern action RPG by the hearth at night: dark, focused, low clutter, the glow only where the eye should go.`
  },
  {
    id: 'guild',
    look: `"Guild Enamel". MATERIALS: heraldic shield shapes: rich enamel plates (royal blue, crimson) in faceted planes, set in thick, sculpted
warm gold rims, with cream ivory insets for reading and small cloth pennants as titles. BUTTONS: bold enamel shield bars with pointed ends and
a gold rim, the main one sunny gold, others blue or crimson. COLOURS: royal blue, crimson, warm gold, ivory, deep navy-brown shadows: the hero's
own tunic, cape and buckle. MOOD: proud, heroic, festive and bright, the most colourful of the set.`
  },
  {
    id: 'lantern',
    look: `"Lantern Glass". MATERIALS: slim panels of smoky, warm, dark amber-brown glass, slightly see-through, with fine bevelled bronze frames,
small angular lantern-shaped ornaments at key corners only, and soft candlelight falling in from above. BUTTONS: slim, wide bars with cut
corners and a thin bronze line; the main one filled with warm candle gold and dark words. COLOURS: smoky umber glass, bronze, candle gold,
cream, soft teal for mana and coral red for health. MOOD: the most modern and airy of the set: elegant, much free space, little ornament.`
  }
]

const COMMON = `The game is a top-down fantasy action RPG for phones and desktop. Its characters are chunky hand-painted 3D miniatures: bold angular
planes, painted light from above, dark brown creases, matte, saturated colours. The user interface must look as if the same artist
sculpted and painted it: solid forms with bevelled planes and real thickness, painted light along the upper edges, warm shadows, cosy
warmth. It must also feel modern: clean layout, clear hierarchy, very readable at small size, strong contrast between words and plate.
AVOID: pill shapes, very round corners, thick black cartoon outlines, candy gradients, glossy mobile-game buttons, tiny filigree,
photorealism, clutter. Words are short English words in one sturdy, slightly condensed, humanist sans-serif, spelled exactly as given.`

const SHEETS = {
  kit: {
    ref: 'now/hero.png',
    text: `Create a UI component sheet, a tidy design board of separate reusable game UI parts, front on, flat to the viewer, on a plain
mid-grey-brown background with even gaps. The attached picture only shows how the game's characters are sculpted and painted: do not draw the character.
Show, in clear rows:
Row 1: the same big button four times in its main style: normal, hovered (lighter), pressed (sunk in), disabled (greyed), with the word "PLAY".
Row 2: a secondary button "OPTIONS", a danger button "LEAVE", a success button "ACCEPT", three square icon buttons (pause, sound, question mark) and a square close button with an X.
Row 3: a tab bar with "HERO" active and "SKILLS", "BAG" inactive; a slider; a switch on and a switch off; a drop-down box with the word "English".
Row 4: badges: a quest badge with a compass icon and the words "Find the camp", a coin counter "5,000", a level badge "12", a small red alert badge "3", and a reward ribbon with the word "NEW".
Row 5: item and skill slots: empty, filled with a sword, selected, locked, rare (blue rim), epic (purple rim), and a round potion slot.`
  },
  frames: {
    ref: null,
    text: `Create a second sheet in exactly the same style, materials and colours as the attached component sheet: the frames and bars of the
same game UI, front on, on the same plain background, with even gaps, each part separate:
a hero frame with a portrait of a brown-haired boy, a red health bar and a blue mana bar and a level badge "12";
the same health bar full, half full and nearly empty; a small enemy health bar; an elite enemy's health bar with a skull;
one wide, impressive boss health bar with the name "Bandit Chief" and three phase marks;
a loading bar at 60 percent with its frame, and an experience bar;
a large empty window frame with a title plate "PAUSED" whose corners can be cut out and whose edges can be stretched;
a speech bubble frame with a name plate; a tooltip frame; a title banner "VICTORY"; and one row of ornaments: four corner pieces, a divider line, a small emblem.`
  },
  hud: {
    ref: 'now/fight1.png',
    text: `Repaint the LAST attached picture, a real screenshot of the game, with a new user interface in exactly the style, materials and colours of
the FIRST attached picture (the component sheet). Keep the game world, the camera, the hero, the goblin and the grass as they are.
Replace every UI element at its own place and about its own size: the hero frame with portrait, health and mana bars and coin counter (top left),
the area plate "Sunford Plains" under it, the quest badge "Beat the next enemy camp" (top middle), the three square buttons (top right), the
goblin's small health bar, and the skill bar at the bottom middle, now with a potion and four skill slots with key hints 1 2 3 4. Remove
the floating keyboard and mouse hints. Leave the middle of the picture free so the fight stays readable. 16:9 landscape.`
  },
  window: {
    ref: 'now/win-character.png',
    text: `Redesign the LAST attached picture, the hero window of the game, with exactly the style, materials and colours of the FIRST attached picture
(the component sheet). Keep what it shows: the tabs "HERO", "SKILLS", "BAG", "JOURNAL" at the top, coins and a close button at the top right; on the left the hero, a
chunky hand-painted 3D miniature of a brown-haired boy with a blue tunic, red cape and sword, standing on a small round plinth, with "Level 12" and an
experience bar; in the middle six rows "Strength", "Dexterity", "Intelligence", "Endurance", "Skill", "Charisma", each with an icon, a number and a plus button; on the right a
short list "Damage", "Health", "Armor", "Speed" with numbers; one main button "EQUIP" at the bottom right. Generous spacing, clear hierarchy.
Full screen, 16:9 landscape.`
  }
}

const flat = t => t.replace(/\n(?!Row |a |the same|one |a speech)/g, ' ')
const prompt = (c, s) => `${flat(SHEETS[s].text)}

STYLE: ${flat(c.look)}

${flat(COMMON)} One 16:9 landscape image, no watermark, no captions beyond the words named.`

const cfg = loadConfig(ROOT)
const g = cfg.gemini
const count = ledger(g.usageFile)
let refused = false
const gemini = new Gemini({ root: ROOT, ...g, log: (l, lvl) => { if (/replied in words/.test(l)) refused = true; console.log(`  [gemini${lvl ? ' ' + lvl : ''}] ${l}`) } })
// The four kits first: they are the directions, and the other sheets need them.
const jobs = Object.keys(SHEETS).flatMap(s => CONCEPTS.map(c => ({ c, s }))).filter(({ c, s }) => !only || only.includes(c.id) || only.includes(`${c.id}/${s}`))
console.log(`${jobs.length} paintings; used today on this profile: ${count.usedToday()} of ${g.dailyCap}`)
let first = true
for (const { c, s } of jobs) {
  const id = `${c.id}-${s}`, out = join(outDir, `${id}.png`), kit = join(outDir, `${c.id}-kit.png`)
  if (existsSync(out)) { console.log(`= ${id} (already painted)`); continue }
  if (s !== 'kit' && !existsSync(kit)) { console.log(`- ${id}: no kit yet`); continue }
  if (count.usedToday() >= g.dailyCap) { console.log('daily cap reached: stop'); break }
  if (!first) await new Promise(r => setTimeout(r, (g.gapSeconds + Math.random() * (g.jitterSeconds ?? 0)) * 1000))
  first = false
  console.log(`▶ ${id}`)
  for (let attempt = 0; attempt <= (g.retries ?? 1); attempt++) {
    refused = false
    try {
      const refFile = SHEETS[s].ref ? join(outDir, SHEETS[s].ref) : kit
      const { bytes } = await gemini.paint({ refFile, styleFiles: s === 'hud' || s === 'window' ? [kit] : [], prompt: prompt(c, s), timeoutMs: g.timeoutSeconds * 1000 })
      count.countGeneration()
      writeFileSync(out, bytes)
      console.log(`✔ ${id} (${(bytes.length / 1024).toFixed(0)} kB)${refused ? ' ⚠ refused first, LOOK AT THIS PICTURE' : ''}`)
      break
    } catch (e) {
      if (e.counted) count.countGeneration()
      console.log(`✘ ${id} [${e.code}] ${String(e.message).replace(/\s+/g, ' ').slice(0, 400)}`)
      if (['SIGNED_OUT', 'CONSENT', 'QUOTA'].includes(e.code)) process.exit(2)
      if (attempt < (g.retries ?? 1)) await new Promise(r => setTimeout(r, 30000))
    }
  }
}
console.log('ALLDONE')
process.exit(0)
