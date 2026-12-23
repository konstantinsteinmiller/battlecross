// @vitest-environment node
//
// ─── The art pipeline: manifest, prompts, slicer ────────────────────────────
//
// `src/game/art/artSheet.ts` decides what a painter can replace and what the
// painter is told; `tools/slice-sheets.mjs` cuts the return into the files the
// game loads by name. Every failure this pins is a SILENT one in practice:
//
//   1. a drawable the manifest forgot simply keeps drawing itself, and a
//      target outside the override folders is a file nothing ever loads;
//   2. the Art Desk sends what it parses back out of `PROMPTS-*.md`, so a
//      block that does not parse to exactly the builder's text is a sheet
//      painted from text nobody wrote (the parity test);
//   3. a half-copied prompt still generates something (the fence test);
//   4. four item sheets share one shape, so a painting matched by shape or by
//      a loose name is twelve good icons cut over twelve others.

import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import sharp from 'sharp'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { AFTER_ITEMS, CHARISMA_ITEMS, DEXTERITY_ITEMS, GAPFILL_ITEMS, INFERNALS, ITEMS, MYTHICS, SMITHED } from '@/game/data/items'
import { ALL_CLASS_IDS, CLASSES, CLASS_IDS, ENDGAME_SKILLS, SKILLS, endgameOf, skillsOf } from '@/game/data/skills'
import { heroLook } from '@/game/gfx/rigs/looks'
import { GLYPHS } from '@/components/art/glyphs'
import { isGameIconName } from '@/components/icons/iconNames'
import { MARKS } from '@/components/icons/marks'
import { SLOT_GLYPH, UI_ICONS, VECTOR_ONLY } from '@/game/art/iconBlurbs'
import { ORNAMENTS } from '@/game/art/ornamentRefs'
import { BAR_FRAME_REFS } from '@/game/art/barFrameRefs'
import { EMBLEM_BODY } from '@/game/art/brandRefs'
import { MAP } from '@/game/data/zones'
import { OVERRUN_ROADS } from '@/game/data/breaking'
import { paintedLandmark } from '@/components/screens/map/landmarks'
import { HERO_OUTFITS, heroGenderOfId, heroOutfit, heroOutfitOf, heroOutfitOfId, heroPortraitId, heroSampleEquipped } from '@/game/art/heroPortrait'
import {
  ART_CATALOGUE, BACKGROUND, ITEM_REPAINT, BOSS_HEAD_SETS, CELL, CHASE_HEAD_SETS, COVERS, FINISH, GLOW, ICON_FILL, ICON_SETS, LANDMARK_FINISH, LANDMARK_FINISH_REFS, LANDMARK_SETS, NOTATION, READABLE, READABLE_SMALL, RUINED_TOWNS, SCENERY, SKILL_FINISH_REFS, SEE_THROUGH, SETS, SINGLES, STYLE_BACKDROP, STYLE_GREY, STYLE_LANDMARK, STYLE_PART, TALL,
  allStems, artTarget, fitsOfIndex, manifestTargets, MAP_PARTS, MAP_PART_SPAN, mapPartTarget, mapSubTarget, mapTileRect, panelHeight, panelWidth, promptBlocks, promptDocs, sheetIndex, sheetSize, type Fits
} from '@/game/art/artSheet'

const ROOT = resolve(__dirname, '..', '..')
const load = async <T = any>(...parts: string[]): Promise<T> => await import(pathToFileURL(join(ROOT, ...parts)).href)

const cellsOf = (stem: string) => {
  const s = [...SETS, ...SINGLES].find(x => x.stem === stem)
  if (!s) throw new Error(`no sheet ${stem}`)
  return s.cells
}
const idsOf = (stem: string): string[] => cellsOf(stem).flatMap(c => (c ? [c.id] : []))
const blanksOf = (stem: string): number => cellsOf(stem).filter(c => !c).length

/** Fits as the bench would measure them: one per panel, three decimals. */
const fakeFits = (): Fits => Object.fromEntries([...manifestTargets().keys()]
  .filter(t => !SCENERY.some(a => a.target === t) && !COVERS.some(a => a.target === t))
  .map((t, i) => [t, { h: 0.5 + (i % 7) * 0.031, w: 0.4 + (i % 5) * 0.043, bottom: 0.82, cx: 0.5 }]))

describe('the manifest covers the game', () => {
  const targets = manifestTargets()

  it('every item has a panel: 212 ids on twenty 4x3 sheets (105 of them, the gap-fill set, on nine of their own), the 438 forged and mythic ones on the rest, in items.ts order', () => {
    const TABLED = ITEMS.filter(i => !CHARISMA_ITEMS.has(i.id) && !DEXTERITY_ITEMS.has(i.id) && !GAPFILL_ITEMS.has(i.id) && i.drop.src !== 'gift')
    const main = TABLED.filter(i => i.slot === 'main').map(i => i.id)
    const bySlot = (slot: string): string[] => TABLED.filter(i => i.slot === slot).map(i => i.id)
    expect(ITEMS).toHaveLength(213)
    // The first chest's blade (#277) and the wolves' den's hat (owner, 2026-12-12): a sheet of their own, so the slot sheets did not shift.
    expect(idsOf('sheet-items-gift')).toEqual(['sunfordBlade', 'hedgeMagesHat'])
    // The sleeping bear's ring (owner, 2026-12-16): one more sheet, so the painted gift sheet did not change.
    expect(idsOf('sheet-items-gift-bear')).toEqual(['denMothersRing'])
    // The gap-fill set (items-gap-audit.md): nine sheets, 105 panels in the audit's order, three blank.
    const fill = ITEMS.filter(i => GAPFILL_ITEMS.has(i.id)).map(i => i.id)
    expect(fill).toHaveLength(105)
    for (let n = 0; n < 9; n++) expect(idsOf(`sheet-items-fill-${n + 1}`), `fill ${n + 1}`).toEqual(fill.slice(n * 12, n * 12 + 12))
    expect(blanksOf('sheet-items-fill-9')).toBe(3)
    // The Charisma set: a sheet of its own, twelve panels.
    expect(idsOf('sheet-items-charisma')).toEqual(ITEMS.filter(i => CHARISMA_ITEMS.has(i.id)).map(i => i.id))
    // The Dexterity set: three sheets, 31 panels, by slot.
    const dex = (...slots: string[]): string[] => slots.flatMap(sl => ITEMS.filter(i => DEXTERITY_ITEMS.has(i.id) && i.slot === sl).map(i => i.id))
    expect(DEXTERITY_ITEMS.size).toBe(31)
    expect(idsOf('sheet-items-dexterity-arms')).toEqual(dex('main', 'off'))
    expect(idsOf('sheet-items-dexterity-armor')).toEqual(dex('head', 'body', 'hands'))
    expect(idsOf('sheet-items-dexterity-boots')).toEqual(dex('feet', 'trinket'))
    expect(idsOf('sheet-items-weapons')).toEqual(main.slice(0, 12))
    expect(idsOf('sheet-items-arms')).toEqual([...main.slice(12), ...bySlot('off')])
    expect(idsOf('sheet-items-armor')).toEqual(bySlot('body'))
    expect(idsOf('sheet-items-trinkets')).toEqual(bySlot('trinket'))
    expect([blanksOf('sheet-items-weapons'), blanksOf('sheet-items-arms'), blanksOf('sheet-items-armor'), blanksOf('sheet-items-trinkets')]).toEqual([0, 2, 0, 2])
    // Helmets, gloves and boots (D39): a slot is never split across two sheets.
    expect(idsOf('sheet-items-headgear')).toEqual([...bySlot('head'), ...bySlot('hands')])
    expect(idsOf('sheet-items-boots')).toEqual(bySlot('feet'))
    expect([blanksOf('sheet-items-headgear'), blanksOf('sheet-items-boots')]).toEqual([0, 6])
    const itemSheets = SETS.filter(x => x.kind === 'items')
    expect(itemSheets.map(x => x.stem)).toEqual(['sheet-items-weapons', 'sheet-items-arms', 'sheet-items-armor', 'sheet-items-trinkets', 'sheet-items-headgear', 'sheet-items-boots', 'sheet-items-charisma',
      'sheet-items-dexterity-arms', 'sheet-items-dexterity-armor', 'sheet-items-dexterity-boots',
      ...Array.from({ length: 9 }, (_, n) => `sheet-items-fill-${n + 1}`), 'sheet-items-mythic',
      // The afterplay's pieces: the demon king's drops, the Oracle's Lens, and the Infernal smith's six sheets.
      'sheet-items-after-1', 'sheet-items-after-2', 'sheet-items-oracle', 'sheet-items-gift', 'sheet-items-gift-bear', ...Array.from({ length: 6 }, (_, n) => `sheet-items-infernal-${n + 1}`),
      'sheet-items-smith-iron', 'sheet-items-smith-silver', 'sheet-items-smith-gold', 'sheet-items-smith-mithril', 'sheet-items-smith-adamant', 'sheet-items-smith-aetherite',
      ...['dex', 'int', 'skl', 'cha', 'end'].flatMap(l => ['iron', 'silver', 'gold', 'mithril', 'adamant', 'aetherite'].map(m => `sheet-items-smith-${l}-${m}`))])
    // The colosseum's six prizes on one sheet; each ore's twelve forge pieces on its own.
    expect(MYTHICS).toHaveLength(6)
    expect(SMITHED).toHaveLength(432)
    expect(idsOf('sheet-items-mythic')).toEqual(MYTHICS.map(i => i.id))
    expect(blanksOf('sheet-items-mythic')).toBe(6)
    for (const metal of ['Iron', 'Silver', 'Gold', 'Mithril', 'Adamant', 'Aetherite']) {
      const ids = idsOf(`sheet-items-smith-${metal.toLowerCase()}`)
      expect(ids, metal).toHaveLength(12)
      expect(ids.every(id => id.includes(metal)), metal).toBe(true)
      // The other builds (#148): a sheet each, the attribute in the ids.
      for (const line of ['Dex', 'Int', 'Skl', 'Cha', 'End']) {
        const own = idsOf(`sheet-items-smith-${line.toLowerCase()}-${metal.toLowerCase()}`)
        expect(own, `${line} ${metal}`).toHaveLength(12)
        expect(own.every(id => id.includes(line + metal)), `${line} ${metal}`).toBe(true)
      }
    }
    for (const x of itemSheets) expect([x.cols, x.rows, x.cells.length], x.stem).toEqual([4, 3, 12])
    // The afterplay's pieces (the bosses' and the siege's, the Oracle's hourglass on a sheet of its own) and the Infernal twins, twelve to a sheet.
    expect(idsOf('sheet-items-after-1')).toEqual(AFTER_ITEMS.slice(0, 12).map(i => i.id))
    expect(idsOf('sheet-items-after-2')).toEqual(AFTER_ITEMS.slice(12).filter(i => i.id !== 'oraclesHourglass').map(i => i.id))
    expect(idsOf('sheet-items-oracle')).toEqual(['oraclesHourglass'])
    for (let n = 0; n < Math.ceil(INFERNALS.length / 12); n++) expect(idsOf(`sheet-items-infernal-${n + 1}`), `infernal ${n + 1}`).toEqual(INFERNALS.slice(n * 12, n * 12 + 12).map(i => i.id))
    for (const it of [...ITEMS, ...SMITHED, ...MYTHICS, ...AFTER_ITEMS, ...INFERNALS]) expect(targets.has(`images/items/${it.id}.webp`), it.id).toBe(true)
    expect([...ART_CATALOGUE.items].sort()).toEqual([...ITEMS, ...SMITHED, ...MYTHICS, ...AFTER_ITEMS, ...INFERNALS].map(i => i.id).sort())
  })

  it('every skill has a panel: two 3x2 sheets per class (twelve skills, #95) and a third for the endgame six (#168), in unlock order, in the class colour', () => {
    expect(SKILLS).toHaveLength(CLASS_IDS.length * 12)
    for (const cls of CLASS_IDS) {
      const want = [...skillsOf(cls), ...endgameOf(cls)]
      expect(want.map(s => s.level), `${cls} unlock order`).toEqual([...want.map(s => s.level)].sort((a, b) => a - b))
      const stems = endgameOf(cls).length ? [`sheet-skills-${cls}`, `sheet-skills2-${cls}`, `sheet-skills3-${cls}`] : [`sheet-skills-${cls}`, `sheet-skills2-${cls}`]
      for (const [k, stem] of stems.entries()) {
        const part = want.slice(k * 6, k * 6 + 6)
        expect(idsOf(stem), stem).toEqual(part.map(s => s.id))
        const sheet = SETS.find(s => s.stem === stem)!
        expect(sheet.accent?.hex).toBe(CLASSES[cls].color)
        // A passive is clipped to a circle in the game, and its panel says so.
        for (const c of sheet.cells) expect(!!c!.round, c!.id).toBe(part.find(s => s.id === c!.id)!.kind === 'passive')
      }
    }
    for (const s of [...SKILLS, ...ENDGAME_SKILLS]) expect(targets.has(`images/skills/${s.id}.webp`), s.id).toBe(true)
    expect([...ART_CATALOGUE.skills].sort()).toEqual([...SKILLS, ...ENDGAME_SKILLS].map(s => s.id).sort())
  })

  it('every speaker portrait has a panel, the hero has one per outfit family, and the void lord has none', () => {
    expect(idsOf('sheet-portraits-town')).toEqual(['smith', 'peddler', 'elder', 'healer', 'goblinTrader', 'captain', 'fence', 'dwarf', 'tinker'])
    expect(idsOf('sheet-portraits-trainers')).toEqual(['trainerAegis', 'trainerShadow', 'trainerPyro', 'trainerSovereign', 'trainerChrono', 'trainerBlood', 'trainerAether', 'trainerGeo'])
    expect(idsOf('sheet-portraits-speakers')).toEqual(['goblinKing', 'warlord', 'oracle', 'dragon', 'archDemon'])
    // The hero: four paintings of the same face, one per outfit family, on a
    // 2 x 2 sheet. Never a single `hero` file: the vector bust follows every
    // piece he wears, a painting can only follow his outfit.
    expect(idsOf('sheet-portraits-hero')).toEqual(['hero-tunic', 'hero-leather', 'hero-robe', 'hero-plate'])
    // The girl hero (roadmap #71): the same four, on a sheet of her own.
    expect(idsOf('sheet-portraits-girl')).toEqual(['hero-f-tunic', 'hero-f-leather', 'hero-f-robe', 'hero-f-plate'])
    expect([blanksOf('sheet-portraits-town'), blanksOf('sheet-portraits-trainers'), blanksOf('sheet-portraits-speakers'), blanksOf('sheet-portraits-hero'), blanksOf('sheet-portraits-girl')]).toEqual([0, 1, 1, 0, 0])
    for (const o of HERO_OUTFITS) expect(targets.has(`images/portraits/hero-${o}.webp`), o).toBe(true)
    for (const o of HERO_OUTFITS) expect(targets.has(`images/portraits/hero-f-${o}.webp`), o).toBe(true)
    // voidLord never speaks.
    for (const id of ['hero', 'voidLord']) expect(targets.has(`images/portraits/${id}.webp`), id).toBe(false)
    // The Bandit Chief of the first level (2026-12-17), on a sheet of his own.
    expect(idsOf('sheet-portraits-people-7')).toEqual(['banditChief'])
    expect(ART_CATALOGUE.portraits).toHaveLength(95)
  })

  it('the hero sheet is one character four times: the prompt says so before the style, and only the clothes change', () => {
    const hero = SETS.find(s => s.stem === 'sheet-portraits-hero')!
    expect(sheetSize(hero)).toEqual({ width: 512, height: 512 })
    expect([hero.anchor, hero.crop]).toEqual(['feet', 0.8])
    const text = promptBlocks().find(b => b.stem === 'sheet-portraits-hero')!.text
    expect(text).toContain('ONE CHARACTER — all 4 panels are the SAME young hero')
    expect(text).toContain('#7a4a2a')
    expect(text).toContain('#f2c8a0')
    expect(text).toContain('ONLY THE CLOTHES CHANGE')
    expect(text.indexOf('ONE CHARACTER')).toBeLessThan(text.indexOf(STYLE_PART))
    // The other portrait sheets are many people, and say nothing of the kind
    // (the girl hero's is one character too, below).
    const girl = SETS.find(s => s.stem === 'sheet-portraits-girl')!
    for (const s of SETS) if (s.kind === 'portraits' && s !== hero && s !== girl) expect(promptBlocks().find(b => b.stem === s.stem)!.text, s.stem).not.toContain('ONE CHARACTER')
  })

  it('the girl hero\'s sheet is one character too: her face and ponytail, the boy\'s portraits only as the finish', () => {
    const girl = SETS.find(s => s.stem === 'sheet-portraits-girl')!
    expect(sheetSize(girl)).toEqual({ width: 512, height: 512 })
    expect([girl.anchor, girl.crop]).toEqual(['feet', 0.8])
    const block = promptBlocks().find(b => b.stem === 'sheet-portraits-girl')!
    expect(block.text).toContain('ONE CHARACTER — all 4 panels are the SAME young girl hero')
    // The hair, eyes and ribbon the rig wears (`HERO_HEAD.f`), and the same skin as his.
    const look = heroLook(heroSampleEquipped('tunic'), 'f')
    expect(look.head).toBe('ponytail')
    for (const hex of [look.hair, look.eye!, '#e0505e', look.skin]) expect(block.text, hex).toContain(hex)
    expect(block.text).toContain('ponytail')
    expect(block.text).toContain('ONLY THE CLOTHES CHANGE')
    expect(block.text).toContain('Never his face')
    expect(block.text.indexOf('ONE CHARACTER')).toBeLessThan(block.text.indexOf(STYLE_PART))
    expect(block.styleRefs).toEqual(['public/images/portraits/hero-tunic.webp', 'public/images/portraits/hero-plate.webp'])
  })

  it('the hero\'s outfit family comes from his worn body piece, the same way his rig is dressed', () => {
    expect(heroOutfitOf(undefined)).toBe('tunic')
    expect(heroOutfitOf('leather')).toBe('leather')
    expect(heroOutfitOf('robe')).toBe('robe')
    expect(heroOutfitOf('plate')).toBe('plate')
    expect(heroOutfitOf('sword')).toBe('tunic')
    const bare = { main: null, off: null, head: null, body: null, hands: null, feet: null, trinket1: null, trinket2: null }
    expect(heroOutfit(bare)).toBe('tunic')
    for (const it of ITEMS.filter(i => i.slot === 'body')) {
      const worn = { ...bare, body: it.id }
      // The painting shown and the rig on screen can never disagree.
      expect(heroOutfit(worn), it.id).toBe(heroLook(worn).outfit)
    }
    expect(heroPortraitId('plate')).toBe('hero-plate')
    expect(HERO_OUTFITS.map(o => heroOutfitOfId(heroPortraitId(o)))).toEqual([...HERO_OUTFITS])
    expect(heroOutfitOfId('hero')).toBeNull()
    expect(heroOutfitOfId('hero-cape')).toBeNull()
    // The girl hero's paintings (roadmap #71): `hero-f-<outfit>`.
    expect(heroPortraitId('plate', 'f')).toBe('hero-f-plate')
    expect(HERO_OUTFITS.map(o => heroOutfitOfId(heroPortraitId(o, 'f')))).toEqual([...HERO_OUTFITS])
    expect(HERO_OUTFITS.map(o => [heroGenderOfId(heroPortraitId(o)), heroGenderOfId(heroPortraitId(o, 'f'))])).toEqual(HERO_OUTFITS.map(() => ['m', 'f']))
    expect(heroGenderOfId('hero-f-cape')).toBeNull()
    expect(heroGenderOfId('healer')).toBeNull()
    // Each family's reference bust wears that family's body piece, and no helmet.
    for (const o of HERO_OUTFITS) {
      const eq = heroSampleEquipped(o)
      expect(heroOutfit(eq), o).toBe(o)
      expect(eq.head, o).toBeNull()
      expect(heroLook(eq).head, o).toBe('short')
    }
  })

  it('the coin, the map, the screen backdrops and the ground are there, at their sizes', () => {
    expect(idsOf('single-ui-coin')).toEqual(['coin'])
    expect(SINGLES[0]!.maxEdge).toBe(64)
    expect(SCENERY.map(a => [a.stem, a.width, a.height, a.target, a.bg, a.tileable])).toEqual([
      ['bg-ui-map', 1376, 768, 'images/ui/map.webp', 'opaque', false],
      // D116: the big map, as four quarters `pnpm art:stitch-map` joins.
      ['bg-ui-terrain-nw', 1376, 768, '../art-sheets/map-parts/nw.webp', 'opaque', false],
      ['bg-ui-terrain-ne', 1376, 768, '../art-sheets/map-parts/ne.webp', 'opaque', false],
      ['bg-ui-terrain-sw', 1376, 768, '../art-sheets/map-parts/sw.webp', 'opaque', false],
      ['bg-ui-terrain-se', 1376, 768, '../art-sheets/map-parts/se.webp', 'opaque', false],
      // #94: the top right quarter as four pieces, joined into its own file first.
      ['bg-ui-terrain-piece-ne-nw', 1376, 768, '../art-sheets/map-parts/ne/nw.webp', 'opaque', false],
      ['bg-ui-terrain-piece-ne-ne', 1376, 768, '../art-sheets/map-parts/ne/ne.webp', 'opaque', false],
      ['bg-ui-terrain-piece-ne-sw', 1376, 768, '../art-sheets/map-parts/ne/sw.webp', 'opaque', false],
      ['bg-ui-terrain-piece-ne-se', 1376, 768, '../art-sheets/map-parts/ne/se.webp', 'opaque', false],
      // D45: the trade table, the equipment and the skills screens.
      ['bg-ui-trade', 1376, 768, 'images/ui/bg-trade.webp', 'opaque', false],
      ['bg-ui-inventory', 1376, 768, 'images/ui/bg-inventory.webp', 'opaque', false],
      ['bg-ui-skills', 1376, 768, 'images/ui/bg-skills.webp', 'opaque', false],
      ['bg-ui-forge', 1376, 768, 'images/ui/bg-forge.webp', 'opaque', false],
      ['bg-ui-alchemy', 1376, 768, 'images/ui/bg-alchemy.webp', 'opaque', false],
      ['bg-ui-ore', 1376, 768, 'images/ui/bg-ore.webp', 'opaque', false],
      ['bg-ground', 512, 512, 'images/textures/ground.webp', 'opaque', true]
    ])
    // A piece covers its corner of its quarter: the bottom right piece of the
    // top right quarter ends at the map's right edge, where the rift is.
    const r = mapTileRect(MAP_PARTS[1]!, MAP_PARTS[3]!)
    expect(r.x + r.w).toBeCloseTo(1)
    expect(r.y + r.h).toBeCloseTo(MAP_PART_SPAN)
    expect(r.w).toBeCloseTo(MAP_PART_SPAN * MAP_PART_SPAN)
    // The screen's own name for it: what `UI_ART.get('bg-<name>')` looks up.
    expect(SCENERY.filter(a => a.plate === 'screen').map(a => [a.screen!.name, a.target])).toEqual([
      ['trade', 'images/ui/bg-trade.webp'], ['inventory', 'images/ui/bg-inventory.webp'], ['skills', 'images/ui/bg-skills.webp'],
      ['forge', 'images/ui/bg-forge.webp'], ['alchemy', 'images/ui/bg-alchemy.webp'], ['ore', 'images/ui/bg-ore.webp']
    ])
  })

  it('every target is a file the build would load: an override folder, the exact id, no duplicates', () => {
    const config = readFileSync(join(ROOT, 'vite.config.ts'), 'utf-8')
    const folders = ['items', 'skills', 'portraits', 'ui', 'textures', 'icons', 'logo', 'landmarks']
    // The folders `assetOverridesPlugin` scans; a target anywhere else is never listed.
    for (const f of folders) expect(config, f).toContain(`'public/images/${f}'`)
    const seen = new Set<string>()
    for (const s of [...SETS, ...SINGLES]) {
      for (const c of s.cells) {
        if (!c) continue
        expect(c.target, c.id).toMatch(new RegExp(`^images/(${folders.join('|')})/${c.id}\\.webp$`))
        // An icon's file name says what it replaces: `<family>-<id>`.
        if (c.target.startsWith('images/icons/')) expect(c.id, c.target).toMatch(/^(ui|status|class|slot|mark|boss|head|herb|ore)-[A-Za-z0-9-]+$/)
        expect(seen.has(c.target), `duplicate target ${c.target}`).toBe(false)
        seen.add(c.target)
      }
    }
    for (const a of SCENERY) {
      if (a.part) continue
      // A backdrop's name may carry a dash (`bg-trade`): the file name is the id.
      expect(a.target).toMatch(new RegExp(`^images/(${folders.join('|')})/[A-Za-z0-9]+(-[A-Za-z0-9]+)*\\.webp$`))
      expect(seen.has(a.target), `duplicate target ${a.target}`).toBe(false)
      seen.add(a.target)
    }
    // Items, skills, portraits, the coin; the map, the ground and the three
    // screen backdrops; and every other icon (`ICON_SETS`).
    const icons = ICON_SETS.reduce((n, s) => n + s.cells.filter(c => c).length, 0)
    // ... and the logo's badge and mascot, and the painted wordmark (#76).
    // ... and the wooden cup of the cup stand, and the wanted poster (the last +1 +1).
    // The portraits: every speaker and every other person with a face in the talk window (#164), the masters and disciples, the boy hero's four and the girl hero's four (`ART_CATALOGUE.portraits`).
    // The afterplay's pieces and the Infernal twins are items, too.
    // ... and every place on the world map, and the three towns that can burn, as they stand burned.
    // ... and the bosses' heads and the bag lesson's arrow (#playtest-weakspots: `BOSS_HEAD_SETS`, the last +1), and the wagon
    // chase's bandit and mule (#261: `CHASE_HEAD_SETS`).
    const heads = [...BOSS_HEAD_SETS, ...CHASE_HEAD_SETS].reduce((n, s) => n + s.cells.filter(c => c).length, 0)
    expect(seen.size).toBe(heads + 1 + 213 + SMITHED.length + 6 + AFTER_ITEMS.length + INFERNALS.length + SKILLS.length + ENDGAME_SKILLS.length + ART_CATALOGUE.portraits.length + 1 + 2 + 6 + ORNAMENTS.length + Object.keys(BAR_FRAME_REFS).length + icons + 2 + 1 + 1 + 1 + MAP.length + RUINED_TOWNS.length)
    // The catalogue `pnpm art:status` reports on is exactly what the sheets write.
    const catalogue = Object.entries(ART_CATALOGUE).flatMap(([kind, ids]) => ids.map(id => artTarget(kind as keyof typeof ART_CATALOGUE, id)))
    expect([...catalogue].sort()).toEqual([...seen].sort())
    // The store covers are the one target outside the override folders: their
    // preview copies climb out of public/ so that no build ships them.
    for (const a of COVERS) expect(a.target).toBe(`../store-art/covers/masters/${a.stem}.webp`)
    // So are the world map's quarters: the stitcher's input, not the game's.
    const parts = SCENERY.filter(a => a.part)
    for (const a of parts) expect(a.target).toBe(a.sub ? mapSubTarget(a.part!, a.sub) : mapPartTarget(a.part!))
    expect(targets.size).toBe(seen.size + COVERS.length + parts.length)
  })

  it('no stem is a prefix of another, so a file name can only mean one sheet', () => {
    const stems = allStems()
    expect(new Set(stems).size).toBe(stems.length)
    // A stem may begin another (`sheet-icons-misc`, `sheet-icons-misc-2`) as long as a name never reads as the shorter: the slicer takes only a
    // stem that is followed by a character outside letters, digits and dashes, and the longest match first (`identify`).
    for (const a of stems) for (const b of stems) if (a !== b && b.startsWith(a)) expect(/[a-z0-9-]/.test(b[a.length]!), `${a} is a prefix of ${b}`).toBe(true)
    for (const s of stems) expect(s).toMatch(/^(sheet|single|bg|cover)-[a-z0-9]+(-[a-z0-9]+)*$/)
  })

  it('every sheet has a shape the image model offers: 4:3, 1:1 or 16:9, and nothing else', () => {
    // The model returns the shape it offers, not the one it was asked for, and
    // a return of another shape re-composes the grid. 3:2 is not offered.
    const shapes = [
      ...[...SETS, ...SINGLES].map(s => ({ stem: s.stem, ...sheetSize(s) })),
      ...SCENERY.map(a => ({ stem: a.stem, width: a.width, height: a.height })),
      ...COVERS.map(a => ({ stem: a.stem, width: a.width, height: a.height }))
    ]
    expect(shapes).toHaveLength(allStems().length)
    const index = sheetIndex()
    for (const { stem, width, height } of shapes) {
      // Exactly 4:3 or 1:1. 16:9 is the model's own plate (1376 x 768), within 1 %,
      // and so is 9:16 (768 x 1376, the tall covers).
      const ok = width * 3 === height * 4 || width === height || width === height * 2 || Math.abs(width / height / (16 / 9) - 1) < 0.01 || Math.abs(height / width / (16 / 9) - 1) < 0.01
      expect(ok, `${stem} is ${width}x${height} (${(width / height).toFixed(3)}:1)`).toBe(true)
      // What the slicer and the desk read says the same.
      const entry = index.sheets.find(s => s.id === stem) ?? index.scenery.find(a => a.id === stem)
      expect([entry!.width, entry!.height], stem).toEqual([width, height])
      // And so does the prompt, in its last line.
      expect(promptBlocks().find(b => b.stem === stem)!.text.split('\n').at(-1), stem).toMatch(/\((4:3|1:1|2:1|16:9|9:16)[,)]/)
    }
  })

  it('the lattice is strict: panels from the origin, no gutters, square or 256 x 288', () => {
    const size = (stem: string) => sheetSize([...SETS, ...SINGLES].find(s => s.stem === stem)!)
    expect(size('sheet-items-weapons')).toEqual({ width: 1024, height: 768 })
    expect(size('sheet-skills-blood')).toEqual({ width: 768, height: 576 })
    expect(size('sheet-portraits-town')).toEqual({ width: 768, height: 768 })
    expect(size('sheet-portraits-speakers')).toEqual({ width: 768, height: 576 })
    expect(size('single-ui-coin')).toEqual({ width: 256, height: 256 })
    for (const s of sheetIndex().sheets) {
      expect(s.cells.length).toBeGreaterThan(0)
      const set = [...SETS, ...SINGLES].find(x => x.stem === s.id)!
      // A three-by-two sheet has taller panels, so that it is 4:3; every
      // other panel is the square the drawing is measured on.
      // The strips' sheets (the bar frames, the rule and the crest) have WIDE panels:
      // 640 x 360 (one 4:1 strip each) on a 16:9 canvas, 512 x 192 on a 4:3 one.
      const tall = set.cols === 3 && set.rows === 2
      const wide = set.panelW !== undefined
      if (wide) expect(panelWidth(set), s.id).toBeGreaterThan(panelHeight(set))
      else expect(panelHeight(set), s.id).toBe(tall ? TALL : CELL)
      expect([s.width, s.height]).toEqual([s.cols * panelWidth(set), s.rows * panelHeight(set)])
      for (const c of s.cells) {
        expect([c.w, c.h]).toEqual([panelWidth(set), panelHeight(set)])
        expect(c.x % c.w).toBe(0)
        expect(c.y % c.h).toBe(0)
        expect(c.x + c.w).toBeLessThanOrEqual(s.width)
        expect(c.y + c.h).toBeLessThanOrEqual(s.height)
      }
      // Icons are drawn small (24 to 64 px): emblems and slots 128, the rest 96.
      // (The bosses' heads, #playtest-weakspots #2, are faces on a button: 128 too.)
      const icon = s.id === 'sheet-icons-classes' || s.id === 'sheet-icons-crests' || s.id === 'sheet-icons-prestige' || s.id.startsWith('sheet-icons-misc') || s.id === 'sheet-icons-herbs' || s.id === 'sheet-icons-ores' || s.id.startsWith('sheet-icons-boss-') || s.id.startsWith('sheet-icons-heads-') ? 128 : s.id.startsWith('sheet-icons-') ? 96 : null
      // The logo's badge and mascot are written at 512 whatever the default (`exact`), the painted titles at 1024 (#76).
      const brand = s.id.startsWith('single-logo-title-') || s.id === 'single-logo-wordmark' ? 1024 : s.id.startsWith('single-logo-') ? 512 : null
      // The rank frames of the bars (#137) are 4:1 strips, written at 1024 x 256 (`exact`).
      const bars = s.id.startsWith('sheet-ui-bar-frame-') ? 1024 : null
      // The map's landmarks are shown over 1.25 x a 120-unit box, up to ~190 css px: 384 (`exact`), still a downsample of a 4:3 return.
      const landmark = s.id.startsWith('sheet-landmarks-') ? 384 : null
      expect(s.maxEdge, s.id).toBe(landmark ?? brand ?? bars ?? icon ?? (s.id.startsWith('sheet-portraits') ? 256 : s.id === 'single-ui-coin' ? 64 : s.id === 'single-ui-cup' || s.id === 'single-ui-lesson-arrow' ? 256 : s.id === 'single-ui-wanted' ? 512 : 192))
      // The wanted poster too: the black card before the Hollows shows it large (owner, 2026-12-15).
      expect(!!s.exact, s.id).toBe(brand !== null || bars !== null || landmark !== null || s.id === 'single-ui-wanted')
    }
  })

  it('the index carries the measured fits, keyed by target, and hands them back', () => {
    const fits = fakeFits()
    const index = sheetIndex(fits)
    expect(fitsOfIndex(index)).toEqual(fits)
    expect(fitsOfIndex(sheetIndex())).toBeUndefined()
    // The shape the Art Desk reads (tools/art-desk/jobs.mjs, `indexByStem`).
    for (const s of index.sheets) {
      expect(s.files.clean).toBe(`${s.id}.png`)
      for (const c of s.cells) expect(typeof c.target).toBe('string')
    }
    for (const a of index.scenery) expect(a.file).toBe(`${a.id}.png`)
  })
})

describe('every other icon in the game is a painter target', () => {
  const ids = ICON_SETS.flatMap(s => s.cells.flatMap(c => (c ? [c.id] : [])))

  it('every status effect, every class emblem, every empty slot and every mark has a panel', () => {
    for (const k of Object.keys(GLYPHS).filter(g => g.startsWith('status.'))) expect(ids, k).toContain(`status-${k.slice(7)}`)
    for (const cls of ALL_CLASS_IDS) expect(ids, cls).toContain(`class-${cls}`)
    for (const slot of ['main', 'off', 'head', 'body', 'hands', 'feet', 'trinket']) {
      expect(ids, slot).toContain(`slot-${slot}`)
      // The reference is the glyph the doll draws today.
      expect(GLYPHS[SLOT_GLYPH[slot]!], slot).toBeTruthy()
    }
    for (const m of Object.keys(MARKS)) expect(ids, m).toContain(`mark-${m}`)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('every UI glyph the player sees is painted, except the carets whose colour is their state', () => {
    for (const i of UI_ICONS) expect(isGameIconName(i.ref), i.ref).toBe(true)
    for (const v of VECTOR_ONLY) {
      expect(isGameIconName(v), v).toBe(true)
      expect(ids, v).not.toContain(`ui-${v}`)
    }
    // The glyphs drawn on the HUD and in the menus, by name (see the components).
    for (const n of ['pause', 'settings', 'help', 'map', 'hero', 'book', 'bag', 'close', 'check', 'lock', 'plus', 'chest', 'sound', 'sound-off', 'play', 'replay', 'skip-forward', 'forward', 'back', 'home', 'sword', 'flask', 'chat', 'skull', 'anvil', 'gem', 'gift', 'info', 'shield', 'star', 'coin', 'trophy', 'leaderboard', 'boots', 'bolt', 'range', 'armor']) {
      expect(ids, n).toContain(`ui-${n}`)
    }
  })

  it('the sheets are 4:3 or 1:1, at most 12 panels, round-framed ones fitted in the circle, painted in a fixed colour each', () => {
    for (const s of ICON_SETS) {
      const { width, height } = sheetSize(s)
      expect(width * 3 === height * 4 || width === height, s.stem).toBe(true)
      expect(s.cols * s.rows, s.stem).toBeLessThanOrEqual(12)
      expect(s.styleRefs, s.stem).toEqual(SKILL_FINISH_REFS)
      for (const c of s.cells) {
        if (!c) continue
        expect(c.tint, c.id).toMatch(/^#[0-9a-f]{6}$/)
        // Status chips and class discs are round in the game.
        expect(!!c.round, c.id).toBe(c.id.startsWith('status-') || c.id.startsWith('class-'))
      }
    }
    // Class emblems first: the owner's screenshot.
    expect(ICON_SETS[0]!.stem).toBe('sheet-icons-classes')
  })

  it('an icon prompt asks for painted volume, 24 px readability and a main colour per panel', () => {
    for (const s of ICON_SETS) {
      const text = promptBlocks().find(b => b.stem === s.stem)!.text
      expect(text, s.stem).toContain(FINISH)
      expect(text, s.stem).toContain(READABLE_SMALL)
      expect(text, s.stem).toContain('READABLE AT 24 PIXELS')
      expect(text, s.stem).toMatch(/never as a flat letter from a font/)
      expect(text, s.stem).toMatch(/Main colour: /)
      expect(text, s.stem).not.toMatch(/\bemblem\b|\bICONS?\b/)
    }
  })

  it('each component reads its painted icon, and keeps the vector otherwise', () => {
    const src = (p: string): string => readFileSync(join(ROOT, 'src', p), 'utf-8')
    // The one icon component: `ui-<name>`, unless a bench asks for the drawing.
    expect(src('components/icons/GameIcon.vue')).toMatch(/props\.drawn \? '' : ICON_ART\.get\(`ui-\$\{props\.name\}`\)/)
    expect(src('components/hud/HeroFrame.vue')).toMatch(/StatusChipIcon/)
    expect(src('components/hud/StatusChipIcon.vue')).toMatch(/ICON_ART\.get\(`status-\$\{chip\.id\}`\)/)
    // The class emblem is one component (`ClassDisc`): the skills page and the town map both draw it.
    expect(src('components/art/ClassDisc.vue')).toMatch(/ICON_ART\.get\(`class-\$\{cls\}`\)/)
    expect(src('components/screens/hero/SkillsPage.vue')).toMatch(/ClassDisc/)
    expect(src('components/screens/hero/EquipmentPage.vue')).toMatch(/ICON_ART\.get\(`slot-\$\{slotOf\(s\)\}`\)/)
    for (const [file, marks] of [['components/hud/SkillBar.vue', ['potion-health', 'potion-mana']], ['components/screens/trade/HealerScreen.vue', ['potion-health', 'potion-mana']], ['components/dialog/NpcPins.vue', ['quest']], ['components/onboarding/LessonLayer.vue', ['cursor']]] as const) {
      for (const m of marks) expect(src(file), `${file}: ${m}`).toContain(`ICON_ART.get('mark-${m}')`)
    }
    // The empty-slot glyphs the manifest draws are the ones the doll draws.
    expect(src('components/screens/hero/EquipmentPage.vue')).toContain("const GHOST: Record<ItemSlot, string> = { main: 'sword', off: 'shield', head: 'helm', body: 'plate', hands: 'gloves', feet: 'boots', trinket: 'ring' }")
  })
})

describe('the world map\'s landmarks', () => {
  const landmarkCells = () => LANDMARK_SETS.flatMap(s => s.cells.flatMap(c => (c ? [c] : [])))

  it('every place on the map has a panel, and so does every town that can burn: one per node id, in images/landmarks', () => {
    const cells = landmarkCells()
    expect(cells.map(c => c.id).sort()).toEqual([...MAP.map(n => n.id), ...RUINED_TOWNS.map(t => `${t}-ruined`)].sort())
    // Burned: Oakhaven after its lost siege, and the afterplay's overrun towns.
    expect([...RUINED_TOWNS].sort()).toEqual([...new Set(['oakhaven', ...Object.keys(OVERRUN_ROADS)])].sort())
    for (const c of cells) {
      expect(c.target, c.id).toBe(`images/landmarks/${c.id}.webp`)
      expect([c.draw, c.glyph], c.id).toEqual(['landmark', c.id])
    }
    expect(ART_CATALOGUE.landmarks).toEqual(cells.map(c => c.id))
    expect(readFileSync(join(ROOT, 'vite.config.ts'), 'utf-8')).toContain("landmarks: { dir: 'public/images/landmarks'")
  })

  it('three family sheets of six on tall panels, the burned towns on a square one; registered by the foot, the whole square kept, written at 384', () => {
    expect(LANDMARK_SETS.map(s => [s.stem, s.cols, s.rows, sheetSize(s).width, sheetSize(s).height])).toEqual([
      ['sheet-landmarks-towns', 3, 2, 768, 576],
      ['sheet-landmarks-wilds-1', 3, 2, 768, 576],
      ['sheet-landmarks-wilds-2', 3, 2, 768, 576],
      ['sheet-landmarks-ruins', 2, 2, 512, 512]
    ])
    for (const s of LANDMARK_SETS) {
      expect(SETS, s.stem).toContain(s)
      expect([s.kind, s.doc, s.anchor, s.crop, s.maxEdge, s.exact], s.stem).toEqual(['landmarks', 'PROMPTS-MAP.md', 'feet', 1, 384, true])
    }
    // A family is painted in one hand: the towns together, the early wilds, the far wilds.
    expect(idsOf('sheet-landmarks-towns')).toEqual(['sunford', 'silverbridge', 'oakhaven', 'bastion', 'ironhold', 'arena'])
    expect(blanksOf('sheet-landmarks-ruins')).toBe(1)
  })

  it('the families go out with two painted icons as the finish; the burned towns with their own finished towns, in panel order', () => {
    const blocks = promptBlocks()
    for (const stem of ['sheet-landmarks-towns', 'sheet-landmarks-wilds-1', 'sheet-landmarks-wilds-2']) {
      const b = blocks.find(x => x.stem === stem)!
      expect(b.styleRefs, stem).toEqual(LANDMARK_FINISH_REFS)
      expect(b.text, stem).toMatch(/They are never subjects: no extra house and no chest/)
    }
    for (const f of LANDMARK_FINISH_REFS) expect(existsSync(join(ROOT, f)), f).toBe(true)
    const ruins = blocks.find(x => x.stem === 'sheet-landmarks-ruins')!
    expect(ruins.styleRefs).toEqual(RUINED_TOWNS.map(t => `public/images/landmarks/${t}.webp`))
    expect(ruins.text).toMatch(/the SAME places, already finished, in panel order/)
    expect(ruins.text).toContain('ATTACHED IMAGES — there are 4')
    expect(ruins.text).toContain('1 panel is BLANK')
  })

  it('the prompt asks for a three-quarter bird\'s-eye picture with no ground, no lettering and real volume, in a style block that does not forbid it', () => {
    // One line differs from the shared block: the ban on three-quarter views.
    const a = STYLE_PART.split('\n')
    const b = STYLE_LANDMARK.split('\n')
    expect(b).toHaveLength(a.length)
    expect(a.filter((l, i) => l !== b[i])).toHaveLength(1)
    expect(STYLE_LANDMARK).not.toMatch(/three-quarter/)
    for (const s of LANDMARK_SETS) {
      const text = promptBlocks().find(x => x.stem === s.stem)!.text
      expect(text, s.stem).toContain(LANDMARK_FINISH)
      expect(text, s.stem).toMatch(/THREE-QUARTER BIRD'S-EYE VIEW/)
      expect(text, s.stem).toMatch(/NO ground under it/)
      expect(text, s.stem).toMatch(/NO lettering anywhere/)
      expect(text, s.stem).toMatch(/shown between about 50 and 150 pixels wide/)
      // The volume is asked for before the style block.
      expect(text.indexOf(LANDMARK_FINISH), s.stem).toBeLessThan(text.indexOf(STYLE_LANDMARK))
      expect(text, s.stem).not.toContain(STYLE_PART)
    }
  })

  it('each blurb reads as THAT place, from its card: the farm town\'s smithy, the silver roofs on the bridge, the cave behind its stakes, the arena', () => {
    const blurb = (id: string): string => landmarkCells().find(c => c.id === id)!.blurb
    expect(blurb('sunford')).toMatch(/farming town/)
    expect(blurb('sunford')).toMatch(/blacksmith/)
    expect(blurb('silverbridge')).toMatch(/SILVER roofs/)
    expect(blurb('silverbridge')).toMatch(/stone bridge/)
    expect(blurb('silverbridge')).toMatch(/never a square-cut block/)
    expect(blurb('hollows')).toMatch(/cave mouth/)
    expect(blurb('hollows')).toMatch(/sharpened wooden stakes/)
    expect(blurb('arena')).toMatch(/colosseum/)
    expect(blurb('ironhold')).toMatch(/forge/)
    expect(blurb('oakhaven')).toMatch(/walled trade town/)
    // Nothing on the map may carry the magenta the slicer keys away, and nothing is a see-through wisp.
    expect(blurb('rift')).toMatch(/never hot pink or magenta/)
    expect(blurb('citadel')).toMatch(/no smoke, no wisps/)
  })

  it('the map shows a painted landmark only where the build found one, and a burned town only as its burned painting', () => {
    const art = new Map([['sunford', '/images/landmarks/sunford.webp'], ['oakhaven', '/images/landmarks/oakhaven.webp'], ['oakhaven-ruined', '/images/landmarks/oakhaven-ruined.webp']])
    expect(paintedLandmark('sunford', false, art)).toBe('/images/landmarks/sunford.webp')
    // No file: the drawing (never a guessed URL, so never a 404).
    expect(paintedLandmark('hollows', false, art)).toBe('')
    expect(paintedLandmark('oakhaven', true, art)).toBe('/images/landmarks/oakhaven-ruined.webp')
    // Burned with no burned painting: the burned DRAWING, not the standing town.
    expect(paintedLandmark('sunford', true, art)).toBe('')
    const map = readFileSync(join(ROOT, 'src', 'components', 'screens', 'WorldMap.vue'), 'utf-8').replace(/\r\n/g, '\n')
    expect(map).toContain('paintedLandmark(n.id, ruined, LANDMARK_ART)')
    expect(map).toMatch(/img\.node__art\.node__art--painted\(v-if="n\.paint"/)
    expect(map).toMatch(/svg\.node__art\(v-else /)
    // The file covers the box plus the reference's margin: 1.25 x, the box in its middle.
    expect(map).toMatch(/\.node__art--painted\n  inset: -12\.5%\n  width: 125%\n  height: 125%/)
  })
})

describe('the brand: the logo badge and the loader\'s mascot (#65)', () => {
  it('the badge is the lockup\'s own, and its prompt forbids letters (the title stays code-drawn)', () => {
    // Cut from the generated lockup, so a regenerated logo cannot leave the
    // painter a stale badge.
    expect(readFileSync(join(ROOT, 'store-art/brand/logo-lockup.svg'), 'utf-8')).toContain(EMBLEM_BODY)
    const text = promptBlocks().find(b => b.stem === 'single-logo-emblem')!.text
    expect(text).toMatch(/NO LETTERS — not one letter/)
    expect(text).toMatch(/There is not one letter, word or number anywhere in the image/)
    expect(text).not.toMatch(/BATTLECROSS|Battlecross/)
  })

  it('the mascot is the hero: the painted portraits ride along as identity references', () => {
    const block = promptBlocks().find(b => b.stem === 'single-logo-mascot')!
    expect(block.styleRefs).toEqual(['public/images/portraits/hero-tunic.webp', 'public/images/portraits/hero-leather.webp'])
    for (const f of block.styleRefs!) expect(existsSync(join(ROOT, f)), f).toBe(true)
    expect(block.text).toMatch(/Copy his face from them exactly/)
    expect(block.text).toMatch(/The LAST image is the LAYOUT reference/)
  })

  it('both are written at 512 into public/images/logo, a folder the build lists', () => {
    for (const stem of ['single-logo-emblem', 'single-logo-mascot']) {
      const s = SINGLES.find(x => x.stem === stem)!
      expect([s.maxEdge, s.exact, s.anchor], stem).toEqual([512, true, 'centre'])
      expect(s.cells[0]!.target, stem).toMatch(/^images\/logo\/(emblem|mascot)\.webp$/)
    }
    expect(readFileSync(join(ROOT, 'vite.config.ts'), 'utf-8')).toContain("logo: { dir: 'public/images/logo'")
  })
})

describe('what a prompt says', () => {
  const blocks = promptBlocks()
  const textOf = (stem: string): string => blocks.find(b => b.stem === stem)!.text

  it('every panel has a blurb, and no prompt names a drawable: a name is a noun, and a noun gets painted', () => {
    for (const s of [...SETS, ...SINGLES]) {
      // The heading is the operator's line and stays outside the fence.
      const body = textOf(s.stem).slice(textOf(s.stem).indexOf('\n'))
      for (const c of s.cells) {
        if (!c) continue
        expect(c.blurb.length, c.id).toBeGreaterThan(20)
        expect(body, c.id).toContain(c.blurb)
        // A look id is its role ("healer", "dwarf"), which the blurb may say;
        // an item's or a skill's id is its NAME.
        if (c.draw !== 'item' && c.draw !== 'skill') continue
        expect(body, `${s.stem} names ${c.id}`).not.toContain(c.id)
        if (c.label.includes(' ')) expect(body, `${s.stem} names ${c.label}`).not.toContain(c.label)
      }
    }
  })

  it('no blurb carries a lore noun or reads as gore', () => {
    const all = [...SETS, ...SINGLES].flatMap(s => s.cells.flatMap(c => (c ? [c] : [])))
    for (const c of all) expect(c.blurb, c.id).not.toMatch(/\b(blood|bloody|gore|wound|flesh|vein|corpse|dragon|demon|void|vampyre|vampire|titan)\b/i)
    // The Blood Alchemist is alchemy: vessels and red liquid.
    const blood = cellsOf('sheet-skills-blood').map(c => c!.blurb).join(' ')
    expect(blood).toMatch(/flask/)
    expect(blood).toMatch(/liquid/)
  })

  it('the style block has two variants that differ by the panel tail only', () => {
    const lines = STYLE_PART.split('\n')
    expect(lines).toHaveLength(12)
    expect(lines[0]).toMatch(/^STYLE — /)
    expect(lines.at(-1)).toMatch(/^· Each object floats in its own panel/)
    expect(STYLE_BACKDROP).toBe(lines.slice(0, -1).join('\n'))
    // The greyscale ground drops the bullets that describe the opposite of it,
    // and adds none of its own: one copy of the wording, not two.
    for (const l of STYLE_GREY.split('\n')) expect(lines).toContain(l)
    expect(STYLE_GREY).not.toMatch(/candy|outline|glint|chibi/)
  })

  it('every keyed sheet carries the shared clauses; effects carry four more; a backdrop has no magenta contract', () => {
    for (const s of [...SETS, ...SINGLES]) {
      const text = textOf(s.stem)
      // A map landmark is a three-quarter picture: its style block differs by the one line that forbids that (their own test).
      expect(text, s.stem).toContain(s.kind === 'landmarks' ? STYLE_LANDMARK : STYLE_PART)
      expect(text, s.stem).toContain(BACKGROUND)
      expect(text, s.stem).toContain(GLOW)
      // Effects, and the icon sheets (signs and symbols have no material of their own to shade).
      // The ornament sheet (#128) is gilded metalwork: it carries them and the 16 px readable clause.
      const ornament = s.stem === 'sheet-ui-ornaments' || s.stem === 'sheet-ui-rule-crest' || s.stem.startsWith('sheet-ui-bar-frame-') // the bar frames (#137) are metalwork too
      const effect = s.kind === 'skills' || s.kind === 'icons' || ornament
      // The logo's badge and mascot carry the volume block but not the effects' notation clauses (their own test).
      if (s.kind === 'logo') { expect(text, s.stem).toContain(FINISH); continue }
      // (An item sheet painted again because it came back flat, #287, carries FINISH as well.)
      for (const clause of [NOTATION, FINISH, SEE_THROUGH]) expect(text.includes(clause), `${s.stem}: ${clause.slice(0, 24)}`).toBe(effect || (clause === FINISH && ITEM_REPAINT.has(s.stem)))
      // Icons are seen at 40 px, and say so; a bust is shown larger.
      // (The icon sheets carry the 24 px version of it instead: their own test.)
      // (A landmark is shown 50 to 150 px wide on the map, and says that instead.)
      expect(text.includes(READABLE), `${s.stem}: readable at 40 px`).toBe(s.kind !== 'portraits' && s.kind !== 'icons' && s.kind !== 'landmarks' && !ornament)
      // Shape first, and repeated last.
      expect(text.split('\n')[2], s.stem).toMatch(/^WHAT COMES BACK IS /)
      expect(text.split('\n').at(-1), s.stem).toMatch(/^OUTPUT: /)
    }
    for (const a of SCENERY) {
      const text = textOf(a.stem)
      expect(text, a.stem).not.toContain(BACKGROUND)
      expect(text, a.stem).not.toContain('#FF00FF')
      expect(text, a.stem).not.toContain(STYLE_PART)
      expect(text, a.stem).toContain('NO magenta anywhere')
    }
    expect(textOf('bg-ui-map')).toContain(STYLE_BACKDROP)
    expect(textOf('bg-ground')).toContain(STYLE_GREY)
    // A screen's backdrop: the interface always covers its middle, so the
    // objects stay at the sides and nothing in it may read as lettering or a button.
    for (const stem of ['bg-ui-trade', 'bg-ui-inventory', 'bg-ui-skills']) {
      const text = textOf(stem)
      expect(text, stem).toContain(STYLE_BACKDROP)
      expect(text, stem).toContain('THE CALM MIDDLE')
      expect(text, stem).toContain('from 28% to 72% across')
      expect(text, stem).toMatch(/no text, no letters/)
      expect(text.split('\n')[2], stem).toMatch(/^WHAT COMES BACK IS /)
      expect(text.split('\n').at(-1), stem).toMatch(/^OUTPUT: one image, 1376 x 768 pixels \(16:9/)
    }
    // The map: the terrain is painted (roads and bare sites included); the
    // game draws its landmarks OVER the picture, so the sites stay empty.
    expect(textOf('bg-ui-map')).toMatch(/draws every landmark, every place marker and every name OVER this picture/)
    expect(textOf('bg-ui-map')).toMatch(/keep the clearings EMPTY/)
    // #107: the map is painted in the icons' hand, and no region spills into the next.
    for (const stem of ['bg-ui-map', 'bg-ui-terrain-nw']) {
      expect(textOf(stem)).toMatch(/EVERY REGION KEEPS ITS OWN OUTLINE/)
      expect(textOf(stem)).toMatch(/no mountains, trees or hills outside their own region/)
      expect(textOf(stem)).toMatch(/Flat, outline-thin clip-art stickers are wrong/)
    }
  })

  it('a skill sheet demands painted volume, names the flat answer as wrong, and goes out with painted weapons as finish references', () => {
    // The first skill sheets came back as flat single-colour shapes while the
    // weapons, from the same style block, came back with volume.
    for (const stem of CLASS_IDS.flatMap(cls => [`sheet-skills-${cls}`, `sheet-skills2-${cls}`, ...(endgameOf(cls).length ? [`sheet-skills3-${cls}`] : [])])) {
      const text = textOf(stem)
      expect(text, stem).toContain('PAINTED VOLUME — this is what the sheet is judged on.')
      expect(text, stem).toMatch(/a LIT side and a SHADOW side that meet along a hard edge/)
      expect(text, stem).toMatch(/A shape filled with ONE flat colour is the wrong answer/)
      expect(text, stem).toContain('The accent colour stays the dominant colour of every panel.')
      // The volume is asked for BEFORE the style block, not after it.
      expect(text.indexOf(FINISH), stem).toBeLessThan(text.indexOf(STYLE_PART))
      // "Icon" and "emblem" are a style, and it is the flat one.
      expect(text, stem).not.toMatch(/\bemblem|\bICONS?\b/)
      // A passive is cropped to a circle; the frame must not be painted.
      expect(text, stem).not.toMatch(/ROUND frame/)
      expect(text, stem).toContain('Do NOT draw a circle, ring, disc or badge around or behind it.')
      // Three finish references, then the layout reference, and the prompt says which is which.
      const block = blocks.find(b => b.stem === stem)!
      expect(block.styleRefs).toEqual(SKILL_FINISH_REFS)
      expect(text, stem).toContain('ATTACHED IMAGES — there are 4')
      expect(text, stem).toContain('The LAST image is the LAYOUT reference')
      expect(text, stem).toMatch(/They are never subjects/)
    }
    // Shipped files, by the names the build loads them under.
    expect(SKILL_FINISH_REFS).toHaveLength(3)
    for (const f of SKILL_FINISH_REFS) expect(manifestTargets().has(f.replace(/^public\//, '')), f).toBe(true)
    // Nothing else is sent with more than its own reference.
    // (The icon sheets borrow the same finish references; see their own test.)
    for (const b of blocks) if (!b.stem.startsWith('sheet-skills-') && !b.stem.startsWith('sheet-skills2-') && !b.stem.startsWith('sheet-skills3-') && !b.stem.startsWith('sheet-icons-') && b.stem !== 'sheet-ui-ornaments' && b.stem !== 'sheet-ui-rule-crest' && !b.stem.startsWith('sheet-ui-bar-frame-') && b.stem !== 'single-logo-mascot' && !b.stem.startsWith('single-logo-title-') && b.stem !== 'single-logo-wordmark' && b.stem !== 'sheet-portraits-girl' && !b.stem.startsWith('sheet-landmarks-') && !b.stem.startsWith('sheet-portraits-people-') && !b.stem.startsWith('sheet-portraits-masters-') && !b.stem.startsWith('cover-') && !b.stem.startsWith('bg-ui-terrain-') && b.stem !== 'bg-ui-map' && !ITEM_REPAINT.has(b.stem)) expect(b.styleRefs, b.stem).toBeUndefined()
  })

  it('a sheet says its own grid, its blanks and its measured size', () => {
    const arms = textOf('sheet-items-arms')
    expect(arms).toContain('1024 x 768 pixels (4:3)')
    expect(arms).toContain('laid out 4 across and 3 down')
    expect(arms).toContain('2 panels are BLANK')
    expect(arms).toContain('Panel 11 (row 3, column 3): BLANK')
    const pyro = textOf('sheet-skills-pyro')
    expect(pyro).toContain('768 x 576 pixels (4:3)')
    expect(pyro).not.toContain('3:2')
    // A taller panel is said, and so is what not to do with the extra height;
    // a square one is not mentioned at all.
    expect(pyro).toContain('The panels are NOT square: each is a little taller than it is wide (8:9)')
    expect(textOf('sheet-portraits-speakers')).toContain('The panels are NOT square')
    expect(arms).not.toContain('NOT square')
    // The size is a share of the PANEL, so the same drawing reads smaller in a taller one.
    expect(pyro).toContain('wider than about 84% of its panel or taller than about 75%')
    expect(textOf('sheet-skills-pyro')).toContain(`orange (about ${CLASSES.pyro.color})`)
    expect(textOf('bg-ui-map')).toContain('1376 x 768 pixels (16:9)')
    // Nominal until the bench has measured; the measured extent afterwards.
    // An icon is drawn LARGE in its panel (ICON_FILL), so that it is painted large.
    expect(ICON_FILL).toBe(0.84)
    expect(arms).toContain('wider than about 84% of its panel or taller than about 84%')
    expect(arms).toContain('Paint each one as LARGE as the reference shows it')
    // A bust keeps its box, and its prompt does not ask for more.
    expect(textOf('sheet-portraits-town')).toContain('wider than about 80% of its panel or taller than about 80%')
    expect(textOf('sheet-portraits-town')).not.toContain('Paint each one as LARGE')
    const fits: Fits = { 'images/items/woodenBuckler.webp': { h: 0.61, w: 0.47, bottom: 0.8, cx: 0.5 } }
    expect(promptBlocks(fits).find(b => b.stem === 'sheet-items-arms')!.text).toContain('wider than about 47% of its panel or taller than about 61%')
  })
})

describe('the prompt documents', () => {
  let parsePromptDoc: (text: string, doc: string) => Array<{ title: string; refName: string; target: string | null; prompt: string; doc: string }>
  beforeAll(async () => {
    ({ parsePromptDoc } = await load('tools', 'art-desk', 'jobs.mjs'))
  })

  // DESK.md, setup step 7: the proof that the automation sends exactly what
  // the manifest wrote.
  it.each([['without fits', undefined], ['with measured fits', fakeFits()]])('parity %s: every block parses back to its builder\'s text, byte for byte', (_name, fits) => {
    const docs = promptDocs(fits as Fits | undefined)
    const blocks = promptBlocks(fits as Fits | undefined)
    expect(Object.keys(docs).sort()).toEqual(['PROMPTS-COVERS.md', 'PROMPTS-ICONS.md', 'PROMPTS-ITEMS.md', 'PROMPTS-MAP.md', 'PROMPTS-PORTRAITS.md', 'PROMPTS-SKILLS.md', 'PROMPTS-UI.md'])
    const jobs = Object.entries(docs).flatMap(([name, text]) => parsePromptDoc(text, name))
    expect(jobs).toHaveLength(blocks.length)
    expect(blocks).toHaveLength(SETS.length + SINGLES.length + SCENERY.length + COVERS.length)
    for (const b of blocks) {
      const job = jobs.find(j => j.refName === `${b.stem}.png`)
      expect(job, b.stem).toBeTruthy()
      // The builder's text with its heading line removed.
      const cut = b.text.indexOf('\n')
      expect(job!.prompt, b.stem).toBe(b.text.slice(cut + 1).replace(/^\n+/, ''))
      expect(job!.doc).toBe(b.doc)
      expect(job!.title).toBe(b.title)
      expect(job!.target, b.stem).toMatch(/^(images\/|\.\.\/store-art\/covers\/masters\/|\.\.\/art-sheets\/map-parts\/)/)
      // What the desk attaches BEFORE the layout reference: exactly the manifest's list.
      expect(job!.styleRefs, b.stem).toEqual([...(b.styleRefs ?? [])])
      // The heading never leaks into what is sent.
      expect(job!.prompt).not.toContain(`${b.stem}.png`)
    }
  })

  // PROMPT-ANATOMY.md, "the document the prompt lives in".
  it('fences: one heading, one opening and one closing fence per block, and nothing stray inside', () => {
    const docs = promptDocs()
    let headings = 0
    for (const [name, text] of Object.entries(docs)) {
      const lines = text.split('\n')
      let open: string | null = null
      let opened = 0
      let closed = 0
      let mine = 0
      let pendingHeading = false
      for (const line of lines) {
        if (open === null) {
          if (/^## /.test(line)) {
            expect(pendingHeading, `${name}: a heading with no block before "${line}"`).toBe(false)
            pendingHeading = true
            mine++
            // The last parenthesis ties the block to its reference image (a
            // backdrop's file name may carry a dash: `images/ui/bg-trade.webp`).
            expect(line, name).toMatch(/\((?:(?:sheet|single|bg)-[a-z0-9-]+\.png → images\/|cover-[a-z0-9-]+\.png → \.\.\/store-art\/covers\/masters\/|bg-ui-terrain-[a-z-]+\.png → \.\.\/art-sheets\/map-parts\/)[A-Za-z0-9/.-]+\)$/)
            continue
          }
          const m = /^(`{3,})text$/.exec(line)
          if (m) {
            expect(pendingHeading, `${name}: a fence with no heading`).toBe(true)
            pendingHeading = false
            open = m[1]!
            opened++
            continue
          }
          expect(line.startsWith('```'), `${name}: stray fence outside a block: ${line}`).toBe(false)
        } else if (line === open) {
          open = null
          closed++
        } else {
          // Inside a block: no fence of the block's own length or longer, and no heading of the document's.
          expect(line.startsWith(open), `${name}: a fence inside a block`).toBe(false)
          expect(/^## /.test(line), `${name}: a heading inside a block`).toBe(false)
        }
      }
      expect(open, `${name}: an unclosed fence`).toBeNull()
      expect(pendingHeading, `${name}: a trailing heading with no block`).toBe(false)
      expect([opened, closed]).toEqual([mine, mine])
      headings += mine
    }
    // One block per reference.
    expect(headings).toBe(SETS.length + SINGLES.length + SCENERY.length + COVERS.length)
  })

  it('what is exported in art-sheets/ is current with the manifest', () => {
    // `pnpm art:prompts --check`, as a test: a manifest edit that never
    // regenerated its prompts is a sheet painted from the old blurb.
    const indexFile = join(ROOT, 'art-sheets', 'sheet-index.json')
    if (!existsSync(indexFile)) return
    const index = JSON.parse(readFileSync(indexFile, 'utf-8'))
    const nominal = sheetIndex()
    expect(index.sheets.map((s: any) => s.id)).toEqual(nominal.sheets.map(s => s.id))
    expect(index.scenery.map((a: any) => a.id)).toEqual(nominal.scenery.map(a => a.id))
    expect(index.sheets.flatMap((s: any) => s.cells.map((c: any) => c.target))).toEqual(nominal.sheets.flatMap(s => s.cells.map(c => c.target)))
    for (const [name, text] of Object.entries(promptDocs(fitsOfIndex(index)))) {
      const file = join(ROOT, 'art-sheets', name)
      expect(existsSync(file), name).toBe(true)
      expect(readFileSync(file, 'utf-8').replace(/\r\n/g, '\n'), `${name} is out of date — run pnpm art:prompts`).toBe(text)
    }
  })
})

describe('the slicer knows a painting by its name, and only by its name', () => {
  let buildTargets: (index: unknown) => Array<{ id: string; stem: string; kind: string; width: number; height: number; cells: Array<{ target: string }> }>
  let identify: (file: string, targets: unknown[], forced?: string | null) => { stem: string }
  const SCRATCH = join(ROOT, 'node_modules', '.tmp', `art-pipeline-test-${process.pid}`)

  beforeAll(async () => {
    ({ buildTargets, identify } = await load('tools', 'slice-sheets.mjs'))
    mkdirSync(SCRATCH, { recursive: true })
  })
  afterAll(() => rmSync(SCRATCH, { recursive: true, force: true }))

  it('reads every sheet and backdrop out of the index', () => {
    const targets = buildTargets(sheetIndex())
    expect(targets.map(t => t.stem)).toEqual(allStems())
    expect(targets.flatMap(t => t.cells.map(c => c.target)).sort()).toEqual([...manifestTargets().keys()].sort())
  })

  it('takes the reference\'s own name, with or without a download suffix', () => {
    const targets = buildTargets(sheetIndex())
    for (const stem of allStems()) {
      expect(identify(`/somewhere/${stem}.png`, targets).stem).toBe(stem)
      expect(identify(`${stem.toUpperCase()}.JPG`, targets).stem).toBe(stem)
      expect(identify(`${stem} (1).jpg`, targets).stem).toBe(stem)
      expect(identify(`${stem}_v2.webp`, targets).stem).toBe(stem)
    }
  })

  it('refuses an unknown stem instead of matching it by shape', () => {
    const targets = buildTargets(sheetIndex())
    // Seventy-five sheets are 1024x768 (items and icons) and seventeen
    // are 768x576: shape says nothing.
    // (+1: the first sheet of the bosses' heads, #playtest-weakspots #2.)
    // (+1: the first chest's blade, #277.)
    // (+1: the bear's ring on the first level, owner 2026-12-16.)
    expect(targets.filter(t => t.width === 1024 && t.height === 768)).toHaveLength(78)
    // (Two skill sheets for every class, the portraits, and the ornaments.)
    // (and a third for each class with its endgame six, #168)
    expect(targets.filter(t => t.width === 768 && t.height === 576 && t.kind === 'cells')).toHaveLength(CLASS_IDS.length * 2 + CLASS_IDS.filter(c => endgameOf(c).length).length + 5)
    for (const name of [
      'Gemini_Generated_Image_abc123.png', // a download nobody renamed
      'sheet-items-shields.png',           // a sheet the index does not know (yet, or any more)
      'sheet-items-arms-old.png',          // a dash continues a stem: this is another sheet's name
      'sheet-items.png',                   // a prefix of six sheets is none of them
      'weapons.png',                       // a bare id
      'ground.png',
      'coin.png',
      'old-sheet-items-weapons.png'
    ]) {
      expect(() => identify(name, targets), name).toThrow(/is not a sheet in the index/)
    }
    expect(identify('whatever.png', targets, 'sheet-items-armor').stem).toBe('sheet-items-armor')
    expect(() => identify('whatever.png', targets, 'sheet-items-shields')).toThrow(/--sheet sheet-items-shields is unknown/)
  })

  it('the command fails loudly on an unknown stem and writes nothing (no browser needed to say so)', () => {
    const indexFile = join(SCRATCH, 'sheet-index.json')
    const stray = join(SCRATCH, 'sheet-items-shields.png')
    const out = join(SCRATCH, 'out')
    writeFileSync(indexFile, JSON.stringify(sheetIndex(fakeFits())), 'utf-8')
    writeFileSync(stray, 'not even an image: it must be refused by its name')
    const run = spawnSync(process.execPath, [join(ROOT, 'tools', 'slice-sheets.mjs'), '--index', indexFile, '--out', out, stray], { cwd: ROOT, encoding: 'utf-8', timeout: 20_000 })
    expect(run.status).toBe(1)
    expect(run.stderr).toContain('sheet-items-shields.png — "sheet-items-shields.png" is not a sheet in the index')
    expect(run.stderr).toContain('never matched by shape')
    expect(run.stdout).toContain('wrote 0 file(s), 1 FAILED')
    expect(existsSync(out)).toBe(false)
  })
})

// ─── The cut itself, in the browser the slicer drives ───────────────────────
//
// The first real item sheet came back with the panel grid DRAWN IN: a pale
// magenta line (#fb51f8) around every panel. Its green is over the channel
// key's ceiling, so the lines stayed, were measured as the drawing's extent,
// and all twelve icons shipped shrunken inside a pink rectangle. Pinned here,
// on fakes built from the committed references:
//
//   1. a drawn grid in a lighter AND a darker shade of the ground is keyed
//      out: nothing opaque is left along an icon's border, and the icon is
//      the size the fill rule gives it, with or without the grid;
//   2. a grid that is NOT a shade of the ground (white) cannot shrink an icon
//      either: the boundary band is never measured;
//   3. the colours the widened key must not take survive it: the
//      Shadowblade's violet, the tier-4 purple, the alchemist's crimson.
//
// It needs Chrome (the slicer decodes and encodes there); without one the
// suite says so and skips, as the slicer itself would refuse to run.
describe('the slicer keys out a drawn panel grid without touching the palette', () => {
  const CHROME = [
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium'
  ].find(p => existsSync(p))
  const INDEX = join(ROOT, 'art-sheets', 'sheet-index.json')
  const SCRATCH = join(ROOT, 'node_modules', '.tmp', `art-slice-test-${process.pid}`)
  const can = !!CHROME && existsSync(INDEX)
  // The model's own 4:3 return size.
  const W = 1200
  const H = 896

  interface Px { data: Buffer; w: number; h: number }
  const read = async (dir: string, target: string): Promise<Px> => {
    // From bytes, never from a path: sharp keeps a file it opened by name
    // open, and Windows then refuses to delete the scratch folder.
    const { data, info } = await sharp(readFileSync(join(SCRATCH, dir, target))).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
    return { data, w: info.width, h: info.height }
  }
  /** The solid box (alpha over 140), and how many solid pixels pass `pick`. */
  const look = (p: Px, pick: (r: number, g: number, b: number) => boolean = () => true) => {
    let x0 = p.w, y0 = p.h, x1 = -1, y1 = -1, n = 0, rim = 0
    for (let y = 0; y < p.h; y++) {
      for (let x = 0; x < p.w; x++) {
        const i = (y * p.w + x) * 4
        if (p.data[i + 3]! <= 140) continue
        if (x < 3 || y < 3 || x >= p.w - 3 || y >= p.h - 3) rim++
        if (x < x0) x0 = x
        if (x > x1) x1 = x
        if (y < y0) y0 = y
        if (y > y1) y1 = y
        if (pick(p.data[i]!, p.data[i + 1]!, p.data[i + 2]!)) n++
      }
    }
    // Where the box sits, and how far its farthest solid pixel is from its middle.
    const cx = (x0 + x1 + 1) / 2
    const cy = (y0 + y1 + 1) / 2
    let far = 0
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (p.data[(y * p.w + x) * 4 + 3]! > 140) far = Math.max(far, Math.hypot(x + 0.5 - cx, y + 0.5 - cy))
      }
    }
    return { w: x1 - x0 + 1, h: y1 - y0 + 1, n, rim, cx, cy, far }
  }
  const hue = (r: number, g: number, b: number): number => {
    const mx = Math.max(r, g, b)
    const mn = Math.min(r, g, b)
    if (mx - mn < 40) return -1
    const h = mx === r ? ((g - b) / (mx - mn)) * 60 : mx === g ? 120 + ((b - r) / (mx - mn)) * 60 : 240 + ((r - g) / (mx - mn)) * 60
    return (h + 360) % 360
  }

  /** A reference at the model's size, as a JPEG, with a grid drawn along every cut. */
  const fake = async (stem: string, dir: string, cols: number, rows: number, line: string | null): Promise<void> => {
    mkdirSync(join(SCRATCH, dir), { recursive: true })
    const bars: Array<{ input: { create: { width: number; height: number; channels: 3; background: string } }; left: number; top: number }> = []
    if (line) {
      const bar = (left: number, top: number, width: number, height: number): void => {
        bars.push({ input: { create: { width, height, channels: 3, background: line } }, left: Math.max(0, left), top: Math.max(0, top) })
      }
      // 12 px across each interior cut, 6 px along the frame: what came back.
      for (let c = 1; c < cols; c++) bar(Math.round((W * c) / cols) - 6, 0, 12, H)
      for (let r = 1; r < rows; r++) bar(0, Math.round((H * r) / rows) - 6, W, 12)
      bar(0, 0, W, 6); bar(0, H - 6, W, 6); bar(0, 0, 6, H); bar(W - 6, 0, 6, H)
    }
    const base = await sharp(readFileSync(join(ROOT, 'art-sheets', `${stem}.png`))).resize(W, H, { fit: 'fill' }).png().toBuffer()
    writeFileSync(join(SCRATCH, dir, `${stem}.jpg`), await sharp(base).composite(bars).jpeg({ quality: 88 }).toBuffer())
  }
  const slice = (dir: string) => spawnSync(process.execPath, [join(ROOT, 'tools', 'slice-sheets.mjs'), '--out', join(SCRATCH, dir, 'out'), join(SCRATCH, dir)], { cwd: ROOT, encoding: 'utf-8', timeout: 120_000 })

  afterAll(() => rmSync(SCRATCH, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }))

  it.skipIf(!can)('a pale, a dark and a white grid all leave the icons whole, clean-edged and full size', async () => {
    const index = JSON.parse(readFileSync(INDEX, 'utf-8'))
    const sheet = index.sheets.find((s: any) => s.id === 'sheet-items-weapons')
    await fake('sheet-items-weapons', 'plain', 4, 3, null)
    await fake('sheet-items-weapons', 'pale', 4, 3, '#fb51f8')
    await fake('sheet-items-weapons', 'dark', 4, 3, '#b000b0')
    await fake('sheet-items-weapons', 'white', 4, 3, '#ffffff')
    const runs = Object.fromEntries(['plain', 'pale', 'dark', 'white'].map(d => [d, slice(d)]))
    for (const [d, run] of Object.entries(runs)) expect(run.status, `${d}: ${run.stderr}`).toBe(0)
    // The grid is noticed and said, not silently absorbed.
    expect(runs.plain!.stderr).not.toContain('panel edges were DRAWN IN')
    for (const d of ['pale', 'dark', 'white']) expect(runs[d]!.stderr, d).toContain('panel edges were DRAWN IN on 12 of 12 panels')

    for (const c of sheet.cells) {
      const plain = look(await read('plain', join('out', c.target)))
      // THE FILL RULE: an icon is trimmed to its own paint and scaled until
      // its longest side is 90 % of the 192 px file, centred — unless that
      // would enlarge the painting by more than a quarter, which is where it
      // stops. (It used to be registered onto the drawing's measured size,
      // and read smaller than the vector glyph it replaced.)
      const painted = Math.max(c.fit.w, c.fit.h) * (W / 4)
      const want = Math.min(0.9 * 192, 1.25 * painted)
      expect(Math.abs(Math.max(plain.w, plain.h) - want), `${c.id}: longest side ${Math.max(plain.w, plain.h)}, wanted ${want.toFixed(0)}`).toBeLessThanOrEqual(5)
      expect(Math.abs(plain.cx - 96), `${c.id} is centred across`).toBeLessThanOrEqual(2)
      expect(Math.abs(plain.cy - 96), `${c.id} is centred down`).toBeLessThanOrEqual(2)
      for (const d of ['pale', 'dark', 'white']) {
        const got = look(await read(d, join('out', c.target)))
        // No line left along the border …
        expect(got.rim, `${d}/${c.id}: opaque pixels on the border`).toBe(0)
        // … and the icon is not shrunk into the frame the line drew.
        expect(Math.abs(got.w - plain.w), `${d}/${c.id} width ${got.w} vs ${plain.w}`).toBeLessThanOrEqual(3)
        expect(Math.abs(got.h - plain.h), `${d}/${c.id} height ${got.h} vs ${plain.h}`).toBeLessThanOrEqual(3)
        expect(got.n / plain.n, `${d}/${c.id} lost paint`).toBeGreaterThan(0.97)
      }
    }
  }, 180_000)

  it.skipIf(!can)('violet, purple and crimson survive the wider key', async () => {
    // Skill sheets are 3 x 2; the armour sheet holds the tier-4 purple robe.
    await fake('sheet-skills-shadow', 'hues-plain', 3, 2, null)
    await fake('sheet-skills-blood', 'hues-plain', 3, 2, null)
    // Dance of Blades and Mutagenic Rage are on the classes' second sheets (#95).
    await fake('sheet-skills2-shadow', 'hues-plain', 3, 2, null)
    await fake('sheet-skills2-blood', 'hues-plain', 3, 2, null)
    await fake('sheet-items-armor', 'hues-plain', 4, 3, null)
    await fake('sheet-skills-shadow', 'hues-grid', 3, 2, '#fb51f8')
    await fake('sheet-skills-blood', 'hues-grid', 3, 2, '#fb51f8')
    await fake('sheet-skills2-shadow', 'hues-grid', 3, 2, '#fb51f8')
    await fake('sheet-skills2-blood', 'hues-grid', 3, 2, '#fb51f8')
    await fake('sheet-items-armor', 'hues-grid', 4, 3, '#fb51f8')
    for (const d of ['hues-plain', 'hues-grid']) { const run = slice(d); expect(run.status, `${d}: ${run.stderr}`).toBe(0) }

    const between = (lo: number, hi: number) => (r: number, g: number, b: number): boolean => { const h = hue(r, g, b); return h >= lo && h <= hi }
    const cases: Array<[string, string, (r: number, g: number, b: number) => boolean, number]> = [
      ['violet', 'images/skills/shadowstep.webp', between(240, 285), 2000],
      ['violet', 'images/skills/danceOfBlades.webp', between(240, 285), 400],
      ['purple', 'images/items/chronoWeaverCloak.webp', between(255, 290), 2000],
      ['crimson', 'images/skills/sanguineFlask.webp', (r, g, b) => { const h = hue(r, g, b); return h >= 335 || (h >= 0 && h <= 10) }, 800],
      ['crimson', 'images/skills/mutagenicRage.webp', (r, g, b) => { const h = hue(r, g, b); return h >= 335 || (h >= 0 && h <= 10) }, 4000]
    ]
    for (const [name, target, pick, floor] of cases) {
      const plain = look(await read('hues-plain', join('out', target)), pick)
      const grid = look(await read('hues-grid', join('out', target)), pick)
      // The colour is there in quantity, solid, and a drawn grid costs none of it.
      expect(plain.n, `${name} in ${target}`).toBeGreaterThan(floor)
      expect(grid.n / plain.n, `${name} in ${target} with a grid`).toBeGreaterThan(0.97)
      expect(grid.rim, `${target}: opaque pixels on the border`).toBe(0)
    }

    // A PASSIVE is shown in a round frame, so it is fitted inside the circle:
    // its farthest pixel from the middle lands at 88 % of the radius, and no
    // corner of it is cut off. An active fills the square instead.
    const index = JSON.parse(readFileSync(INDEX, 'utf-8'))
    const cells = index.sheets.find((s: any) => s.id === 'sheet-skills-shadow').cells
    expect(cells.filter((c: any) => c.round).map((c: any) => c.id)).toEqual(['lethality', 'evasion'])
    for (const c of cells) {
      const got = look(await read('hues-plain', join('out', c.target)))
      const longest = Math.max(got.w, got.h)
      if (c.round) {
        expect(got.far, `${c.id} stays inside the round frame`).toBeLessThanOrEqual(0.44 * 192 + 2)
        expect(got.far, `${c.id} is as big as the circle allows`).toBeGreaterThanOrEqual(0.44 * 192 - 4)
      } else {
        expect(Math.abs(longest - 0.9 * 192), `${c.id}: longest side ${longest}`).toBeLessThanOrEqual(5)
      }
      expect(Math.abs(got.cx - 96) + Math.abs(got.cy - 96), `${c.id} is centred`).toBeLessThanOrEqual(3)
    }
  }, 180_000)

  it.skipIf(!can)('a bust is still registered onto its drawing: full width of the frame, sitting on the bottom edge', async () => {
    await fake('sheet-portraits-speakers', 'busts', 3, 2, null)
    const run = slice('busts')
    expect(run.status, run.stderr).toBe(0)
    const index = JSON.parse(readFileSync(INDEX, 'utf-8'))
    for (const c of index.sheets.find((s: any) => s.id === 'sheet-portraits-speakers').cells) {
      const p = await read('busts', join('out', c.target))
      expect([p.w, p.h]).toEqual([256, 256])
      // The bottom row of the file is the bust's cut line: paint all the way down.
      let bottom = 0
      for (let x = 0; x < p.w; x++) if (p.data[((p.h - 2) * p.w + x) * 4 + 3]! > 140) bottom++
      expect(bottom, `${c.id} sits on the bottom edge`).toBeGreaterThan(p.w * 0.5)
      // And it is the size the reference drew it at (the fit, over the 80 % box the file keeps).
      const got = look(p)
      expect(Math.abs(got.w - (c.fit.w / 0.8) * 256), `${c.id} width ${got.w}`).toBeLessThanOrEqual(8)
    }
  }, 180_000)
})

// ─── Store covers (roadmap #1): four scenarios, every deliverable ───────────
describe('the store covers', () => {
  const textOf = (stem: string): string => promptBlocks().find(b => b.stem === stem)!.text
  it('are four opaque 16:9 masters with their cast attached, in their own prompt document', () => {
    expect(COVERS.filter(a => a.scene.family === '16x9').map(a => a.stem)).toEqual(['cover-clash', 'cover-skills', 'cover-loot', 'cover-dragon'])
    const index = sheetIndex()
    for (const a of COVERS) {
      expect([a.width, a.height]).toEqual(a.scene.family === '16x9' ? [1376, 768] : a.scene.family === '1x1' ? [1024, 1024] : [768, 1376])
      expect(index.scenery.find(x => x.id === a.stem)).toMatchObject({ bg: 'opaque', tileable: false, target: a.target })
      expect(a.doc).toBe('PROMPTS-COVERS.md')
      // The hero always, from his painted portrait and the painted mascot.
      expect(a.styleRefs).toContain('public/images/portraits/hero-tunic.webp')
      expect(a.styleRefs).toContain('public/images/logo/mascot.webp')
      for (const ref of a.styleRefs) expect(existsSync(join(ROOT, ref)), ref).toBe(true)
      for (const fig of a.scene.figures) if (fig.portrait) expect(existsSync(join(ROOT, 'public/images/portraits', `${fig.portrait}.webp`)), fig.portrait).toBe(true)
    }
  })

  it('the winners are painted again for square and tall, from their own finished 16:9', () => {
    const re = COVERS.filter(a => a.scene.family !== '16x9')
    expect(re.map(a => a.stem)).toEqual(['cover-sq-loot', 'cover-tall-loot', 'cover-sq-clash', 'cover-tall-clash'])
    for (const a of re) {
      const base = COVERS.find(b => b.scene.family === '16x9' && b.scene.id === a.scene.id)!
      // The finished 16:9 goes first; the cast after it, as on the 16:9.
      expect(a.styleRefs).toEqual([`art-sheets/painted/${base.stem}.jpg`, ...base.styleRefs])
      expect(a.scene.figures.map(fig => fig.portrait)).toEqual(base.scene.figures.map(fig => fig.portrait))
      expect(promptBlocks().find(b => b.stem === a.stem)!.text).toContain('THE FIRST ATTACHED IMAGE IS THE FINISHED 16:9 COVER OF THIS SAME MOMENT')
    }
  })

  it('the prompt keeps its own ground, forbids text and names the badge corner and the logo place', () => {
    for (const a of COVERS) {
      const text = textOf(a.stem)
      expect(text).not.toContain(BACKGROUND)
      expect(text).not.toContain('#FF00FF')
      expect(text).toMatch(/NO TEXT OF ANY KIND/)
      expect(text).toContain('THE TOP-LEFT CORNER IS COVERED')
      expect(text).toMatch(/THE (LOWER LEFT|BOTTOM BAND), from .* is where the game's logo is laid on later/)
      expect(text).toContain('HAS its own ground')
      expect(text.split('\n').at(-1)).toMatch(/^OUTPUT: .*(16:9|1:1|9:16)/)
    }
  })

  it('every named face is clear of the badge corner and the logo, and the hero is on the right', async () => {
    const { CG_BANNER } = await import('../../src/game/art/coverScenes')
    for (const a of COVERS) {
      const W = a.width / a.height
      const hits = (b: { x: number; y: number; w: number; h: number }, x: number, y: number, r: number): boolean =>
        x + r / W > b.x && x - r / W < b.x + b.w && y + r > b.y && y - r < b.y + b.h
      const s = a.scene
      expect(hits(CG_BANNER, s.logo.x + s.logo.w / 2, s.logo.y + s.logo.h / 2, 0), `${a.stem}: the logo is under the badges`).toBe(false)
      expect(s.logo.y, a.stem).toBeGreaterThan(0.5)
      for (const fig of s.figures.filter(x => x.portrait)) {
        const [x, y, r] = fig.head
        expect(hits(CG_BANNER, x, y, r), `${a.stem}: ${fig.portrait} under the badges`).toBe(false)
        expect(hits(s.logo, x, y, r), `${a.stem}: ${fig.portrait} under the logo`).toBe(false)
      }
      const hero = s.figures.find(x => x.portrait === 'hero-tunic')!
      if (s.family === '16x9') expect(hero.head[0], a.stem).toBeGreaterThan(0.5)
      // A big face: a third of the frame's SHORT side across.
      expect((hero.head[2] * 2 * a.height) / Math.min(a.width, a.height), a.stem).toBeGreaterThanOrEqual(0.33)
    }
  })

  it('lists every deliverable exactly as roadmap #1 asks', async () => {
    const { coverFiles } = await import('../../src/game/art/coverScenes')
    expect(coverFiles().sort()).toEqual([
      'cover_800x800.jpg', 'cover_800x800.webp', 'cover-logo_800x800.jpg', 'cover-logo_800x800.webp',
      'cover_1920x1080.jpg', 'cover_1920x1080.webp', 'cover-logo_1920x1080.jpg', 'cover-logo_1920x1080.webp',
      'cover_1080x1920.jpg', 'cover-logo_1080x1920.jpg',
      'cover_800x1200.webp', 'cover-logo_800x1200.webp',
      'cover-logo_1360x850.jpg', 'cover-logo_800x450.webp', 'cover-logo_400x225.jpg',
      'cover-logo_512x512.jpg', 'cover-logo_628x628.jpg', 'cover-logo_512x384.jpg', 'cover-logo_512x340.jpg'
    ].sort())
  })

  it('every crop is the largest window of its aspect and keeps the focal box when it fits', async () => {
    const { COVER_SIZES, COVER_SCENES, cropBox } = await import('../../src/game/art/coverScenes')
    for (const sc of COVER_SCENES) {
      for (const z of COVER_SIZES.filter(x => x.family === '16x9')) {
        const c = cropBox(1376, 768, z.w / z.h, sc.focal)
        expect(c.height, `${sc.id} ${z.w}x${z.h}`).toBe(768)
        expect(c.left).toBeGreaterThanOrEqual(0)
        expect(c.left + c.width).toBeLessThanOrEqual(1376)
        expect(Math.abs(c.width / c.height - z.w / z.h) / (z.w / z.h)).toBeLessThan(0.01)
        if (sc.focal.w * 1376 <= c.width) {
          expect(c.left, `${sc.id} ${z.w}x${z.h}`).toBeLessThanOrEqual(sc.focal.x * 1376 + 1)
          expect(c.left + c.width).toBeGreaterThanOrEqual((sc.focal.x + sc.focal.w) * 1376 - 1)
        }
      }
    }
  })
})

describe('the strips: bar frames and the rule and crest are never squeezed into a square', () => {
  const bars = SETS.filter(s => s.stem.startsWith('sheet-ui-bar-frame-'))

  it('each bar frame has a 16:9 sheet of its own, the 4:1 strip filling 95 % of its width, written at 1024 x 256', () => {
    expect(bars.map(s => s.stem)).toEqual(['sheet-ui-bar-frame-elite', 'sheet-ui-bar-frame-champion', 'sheet-ui-bar-frame-boss'])
    for (const s of bars) {
      expect([s.cols, s.rows], s.stem).toEqual([1, 1])
      expect(sheetSize(s), s.stem).toEqual({ width: 640, height: 360 })
      const st = s.strip!
      expect(st.w / st.h).toBe(4)
      expect(st.outW / st.outH).toBe(4)
      // Wide enough for a DPR-3 phone: 1300 painted px across on a 1376 px canvas.
      expect(st.w / panelWidth(s)).toBeGreaterThanOrEqual(0.95)
      expect(st.outW).toBeGreaterThanOrEqual(1024)
      // Centred, with a lane of ground above and below and a thin margin each side.
      expect(st.x).toBeGreaterThan(0)
      expect(st.x + st.w).toBeLessThan(panelWidth(s))
      expect(st.y).toBeGreaterThan(0)
      expect(st.y + st.h).toBeLessThan(panelHeight(s))
      expect(s.cells).toHaveLength(1)
      for (const c of sheetIndex().sheets.find(x => x.id === s.stem)!.cells) expect(c.strip, c.id).toEqual(st)
    }
  })

  it('every reference is the 512 x 128 strip with the live 12:1 well, its ornaments inside the strip', () => {
    for (const [id, svg] of Object.entries(BAR_FRAME_REFS)) {
      expect(svg, id).toContain('viewBox="0 0 512 128"')
      expect(svg, id).toContain('<rect x="64" y="48" width="384" height="32" rx="16"')
    }
    // The elite's stones touch the strip's top and bottom edge (the strip is trimmed to its paint): no gap to the rim.
    expect(BAR_FRAME_REFS['bar-frame-elite']).toContain('translate(238 0)')
    expect(BAR_FRAME_REFS['bar-frame-elite']).toContain('translate(238 128) scale(2 -2)')
  })

  it('the prompt states the slot size, that nothing overlaps it and that the stretches are plain', () => {
    for (const s of bars) {
      const text = promptBlocks().find(b => b.stem === s.stem)!.text
      expect(text).toContain('TWELVE TIMES AS WIDE AS IT IS TALL (12:1)')
      expect(text).toContain('NOTHING OVERLAPS THE SLOT')
      expect(text).toContain('THE LONG STRETCHES ARE PLAIN')
      expect(text).toMatch(/16:9/)
    }
  })

  it('the rule and the crest have a sheet of their own, two wide panels, and the first sheet keeps its other four', () => {
    const pair = SETS.find(s => s.stem === 'sheet-ui-rule-crest')!
    expect(pair.cells.map(c => c!.id)).toEqual(['orn-rule', 'orn-crest'])
    expect(sheetSize(pair)).toEqual({ width: 512, height: 384 })
    expect(promptBlocks().find(b => b.stem === pair.stem)!.text).toContain('NEVER SPANS TWO PANELS')
    const first = SETS.find(s => s.stem === 'sheet-ui-ornaments')!
    expect(first.cells.flatMap(c => (c ? [c.id] : [])).sort()).toEqual(['orn-corner', 'orn-corner-sm', 'orn-rivet', 'orn-wing'])
    expect(first.cells[5]!.id).toBe('orn-wing')
  })
})
