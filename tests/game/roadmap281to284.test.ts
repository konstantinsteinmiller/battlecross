// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import {
  CRY_GAP_S, CRY_REPEAT_MAX, HARD_HIT_FRAC, HIT_CRIES, createCryGate, createCryPicker, flinchKick, hitStrength, isHardHit
} from '@/game/audio/hitCry'
import { PRELUDE_FADE_S, PRELUDE_KEY, PRELUDE_MAX_S, PRELUDE_TAIL_S, PRELUDE_TEXT_S, preludeAt, preludeLength } from '@/game/intro/script'

/**
 * Roadmap #281 (a few words on black before the dragon), #282 (no running on the spot after the cage pan) and #284 (the
 * hero's cries and flinch as blows land), held by their numbers and the lines that carry them.
 */

const src = (f: string): string => readFileSync(f, 'utf8').replace(/\r\n/g, '\n')
const VOICED = ['en', 'de', 'fr', 'es', 'ru', 'ja', 'pt', 'zh']
const NEW_LINES = [...HIT_CRIES.weak, ...HIT_CRIES.hard, PRELUDE_KEY]

describe('#284 · the cries: which, how often, never over one another', () => {
  it('a hard blow is a boss heavy one or more than a tenth of his health; anything less is ordinary', () => {
    expect(HARD_HIT_FRAC).toBe(0.1)
    expect(isHardHit(10, 100, false)).toBe(false)
    expect(isHardHit(10.5, 100, false)).toBe(true)
    expect(isHardHit(1, 100, true)).toBe(true)
  })

  it('the strength grows with the blow up to the hard line, a hard blow is full; the flinch grows with it', () => {
    expect(hitStrength(2, 100, false)).toBeCloseTo(0.2)
    expect(hitStrength(5, 100, false)).toBeCloseTo(0.5)
    expect(hitStrength(1, 100, true)).toBe(1)
    expect(flinchKick(0)).toBeLessThan(flinchKick(0.5))
    expect(flinchKick(0.5)).toBeLessThan(flinchKick(1))
    expect(flinchKick(0)).toBeGreaterThan(0.3)
    expect(flinchKick(1)).toBeLessThanOrEqual(1.6)
  })

  it('three cries each, picked at random, never the same one three times in a row', () => {
    expect(HIT_CRIES.weak).toHaveLength(3)
    expect(HIT_CRIES.hard).toHaveLength(3)
    expect(CRY_REPEAT_MAX).toBe(2)
    // A die that always rolls the same face is the worst case: the picker must still break the run.
    for (const r of [0, 0.5, 0.99]) {
      const pick = createCryPicker(() => r)
      const got = Array.from({ length: 30 }, (_, i) => pick(i % 7 === 6))
      for (let i = 2; i < got.length; i++) expect(got[i] === got[i - 1] && got[i] === got[i - 2]).toBe(false)
    }
    let seed = 7
    const rand = (): number => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 }
    const pick = createCryPicker(rand)
    const seen = new Set(Array.from({ length: 200 }, () => pick(false)))
    expect(seen.size).toBe(3)
  })

  it('one cry at a time, and half a second of quiet after it ends before the next', () => {
    expect(CRY_GAP_S).toBe(0.5)
    const g = createCryGate()
    expect(g.open(0)).toBe(true)
    g.took(0, 0.8)
    expect(g.open(0.5)).toBe(false)
    expect(g.open(1.29)).toBe(false)
    expect(g.open(1.3)).toBe(true)
  })

  it('a cry plays on its own voice: never over a spoken line or another cry, never queued, never late', () => {
    const s = src('src/game/audio/speech.ts')
    expect(s).toMatch(/export const speakCry = \(id: string, lang: string\): number => \{\n  if \(current \|\| cryOn\) return 0/)
    // Only a recording already decoded: one still loading is dropped, not played late.
    expect(s).toMatch(/if \(!buf\) \{ if \(url\) readyCries\(\[id\], lang\); return 0 \}/)
    const f = src('src/components/hud/FloatLayer.vue')
    expect(f).toContain('if (!cryGate.open(now)) return')
    expect(f).toContain('if (e.cry) cry(e.hard ?? false)')
    expect(f).toContain('readyCries([...HIT_CRIES.weak, ...HIT_CRIES.hard], locale.value)')
  })

  it('the zone measures each blow on the hero once, for the cry and the chest alike; the rig throws the chest by it', () => {
    const z = src('src/game/modes/zoneMode.ts')
    expect(z).toContain("const hard = isHardHit(e.amount, hero.s.maxHp, e.heavy && sim.get(e.src)?.rank === 'boss')")
    expect(z).toContain('if (hv) hv.kick = flinchKick(hitStrength(e.amount, hero.s.maxHp, hard))')
    expect(z).toMatch(/pushHud\(\{ t: 'hurt', strength: [^\n]*, cry: hero\.alive, hard, from: /)
    expect(src('src/game/gfx/rigs/anim.ts')).toContain('v.sec[S_HURT + 1] = v.sec[S_HURT + 1]! + 9 * v.kick')
    expect(src('src/game/gfx/rigs/index.ts')).toMatch(/kick: 1,/)
  })
})

describe('#281 · the hero\'s sentence on black before the dragon', () => {
  it('lasts as long as its recording and a breath, or is read in 6.5 s, never longer than 13 s; fades in and out', () => {
    expect(preludeLength(0)).toBe(PRELUDE_TEXT_S)
    expect(preludeLength(6)).toBeCloseTo(PRELUDE_FADE_S + 6 + PRELUDE_TAIL_S)
    expect(preludeLength(40)).toBe(PRELUDE_MAX_S)
    expect(preludeAt(0, 7)).toBe(0)
    expect(preludeAt(3, 7)).toBe(1)
    expect(preludeAt(7, 7)).toBe(0)
  })

  it('the film waits for it; Skip in it skips only it; the prepared scene starts when it is over', () => {
    const r = src('src/game/intro/runner.ts')
    expect(r).toContain('if (introView.preluding) { preludeEnd?.(); return }')
    expect(r).toContain('if (pre) app.setWanted(false)')
    expect(r).toContain('if (pre && !over) { void prepareMusic(\'introFight\'); startGameMusic(); app.setWanted(true); introView.ready = true; introPlayable.value = true }')
    // The clock is not ticked while it is up.
    expect(r.indexOf('if (introView.preluding) {\n      preT += dt')).toBeLessThan(r.indexOf('const t = clock.tick(dt, shown)'))
    const l = src('src/components/screens/intro/IntroLayer.vue')
    expect(l).toContain('div.intro__prelude(v-if="introView.preluding || introView.sub > 0"')
    expect(l).toContain('void speakLine(PRELUDE_KEY, locale.value).then((s) => { if (introView.preluding) voicePrelude(s) })')
  })
})

describe('#282 · back from the cage pan, the hero stands', () => {
  it('every rig\'s stride is let go when a shot cuts away (no stride is drawn while the view is off him)', () => {
    const z = src('src/game/modes/zoneMode.ts')
    const rest = z.slice(z.indexOf('private restForShot(): void {'), z.indexOf('private holdForShot('))
    expect(rest).toContain("if (u.anim === 'walk') u.anim = 'idle'")
    expect(rest).toContain('for (const w of this.views.values()) w.v.walkK = 0')
  })
})

describe('#281 / #284 · the words, in every language, and the voices', () => {
  it('all 39 locales carry the six cries and the sentence; gendered languages a heroine\'s sentence', { timeout: 240_000 }, async () => {
    const files = readdirSync('src/i18n/locales').filter(f => f.endsWith('.ts'))
    expect(files).toHaveLength(39)
    const at = (m: unknown, k: string): unknown => k.split('.').reduce<unknown>((o, p) => (o && typeof o === 'object' ? (o as Record<string, unknown>)[p] : undefined), m)
    for (const f of files) {
      const m = (await import(`../../src/i18n/locales/${f.slice(0, -3)}.ts`)).default
      for (const k of NEW_LINES) expect(typeof at(m, k), `${f} ${k}`).toBe('string')
    }
    for (const code of ['de', 'fr', 'es', 'ru', 'pl', 'uk', 'pt']) {
      const m = (await import(`../../src/i18n/locales/${code}.ts`)).default
      expect(typeof at(m, `${PRELUDE_KEY}__f`), code).toBe('string')
    }
  })

  // The heroine's takes are retired (owner, 2026-12-23: always the boy): kept in src/assets/VOs, out of the build.
  it('every voiced language has the hero\'s recording of each, and keeps the heroine\'s out of the build', () => {
    for (const lang of VOICED) {
      for (const id of NEW_LINES) {
        expect(existsSync(`public/audio/voice/${lang}/${id}.ogg`), `${lang}/${id}`).toBe(true)
        expect(existsSync(`src/assets/VOs/${lang}/${id}__f.ogg`), `${lang}/${id}__f`).toBe(true)
      }
    }
  })
})

describe('#287 · painted icons, ornaments and whole bar frames', () => {
  it('the item sheets that came back flat are painted again with a finish attached and the flat answer named', async () => {
    const { ITEM_REPAINT, ITEM_FINISH_REFS, ORNAMENT_FINISH_REFS, SETS: ART_SETS } = await import('@/game/art/artSheet')
    expect(ITEM_REPAINT.size).toBe(15)
    for (const p of [...ITEM_FINISH_REFS, ...ORNAMENT_FINISH_REFS]) expect(existsSync(p), p).toBe(true)
    const sets = ART_SETS as ReadonlyArray<{ stem: string; styleRefs?: readonly string[] }>
    for (const stem of ITEM_REPAINT) expect(sets.find(s => s.stem === stem)?.styleRefs, stem).toEqual(ITEM_FINISH_REFS)
    for (const stem of ['sheet-ui-ornaments', 'sheet-ui-rule-crest']) expect(sets.find(s => s.stem === stem)?.styleRefs, stem).toEqual(ORNAMENT_FINISH_REFS)
    const doc = src('art-sheets/PROMPTS-ITEMS.md')
    const block = doc.slice(doc.indexOf('(sheet-items-smith-end-adamant.png'), doc.indexOf('(sheet-items-smith-end-aetherite.png'))
    expect(block).toContain('PAINTED VOLUME')
    expect(block).toContain('Attach, in this order:')
  })

  it('a strip keeps its whole paint (the wings), and the bar draws no wings of its own behind a painted frame', () => {
    expect(src('tools/slice-sheets.mjs')).toContain('if (banded) { x0 = Math.min(x0, banded.x0); y0 = Math.min(y0, banded.y0); x1 = Math.max(x1, banded.x1); y1 = Math.max(y1, banded.y1) }')
    expect(src('src/components/atoms/FBar.vue')).not.toContain('template(v-if="frameArt && winged")')
    const w = src('scripts/bar-frame-window.mjs')
    expect(w).not.toMatch(/const WING = /)
    expect(w).not.toMatch(/FADE/)
  })
})

describe('the hurt cry thinned (owner, 2026-12-20: "reduce the frequency by 50 %")', () => {
  it('an ordinary blow cries on every second chance, the first one included; a hard blow always cries', async () => {
    const { CRY_EVERY, createCryGate } = await import('@/game/audio/hitCry')
    expect(CRY_EVERY).toBe(2)
    const g = createCryGate()
    expect([false, false, false, false].map(h => g.due(h))).toEqual([true, false, true, false])
    expect(g.due(true)).toBe(true)
    expect(g.due(true)).toBe(true)
    const f = src('src/components/hud/FloatLayer.vue')
    expect(f).toContain('if (!cryGate.due(hard)) return')
  })
})
