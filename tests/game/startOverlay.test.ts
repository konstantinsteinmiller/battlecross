import { readFileSync, readdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

/**
 * The start (owner, 2026-12-23): the hero is always the boy. A new game opens
 * on a "Click to start" / "Tap to start" overlay instead of the boy/girl pick,
 * the character page has no switch, and the loader's mini-game draws the boy
 * alone.
 */
const SRC = resolve(__dirname, '../../src')
const read = (p: string): string => readFileSync(resolve(SRC, p), 'utf8')

describe('the start overlay', () => {
  const overlay = read('components/screens/hero/HeroChoice.vue')

  it('asks for one click or tap, and always starts the boy', () => {
    expect(overlay).toContain("t(hud.device === 'mouse' ? 'heroChoice.clickToStart' : 'heroChoice.tapToStart')")
    expect(overlay).toContain("pickHero('m')")
    expect(overlay).not.toMatch(/HERO_GENDERS|pickHero\('f'\)|Portrait/)
  })

  it('blinks slowly while it waits', () => {
    expect(overlay).toMatch(/plate-blink 2\.4s ease-in-out 600ms infinite/)
  })

  it('has both lines in every locale', () => {
    const dir = resolve(SRC, 'i18n/locales')
    for (const f of readdirSync(dir).filter(n => n.endsWith('.ts'))) {
      const src = readFileSync(resolve(dir, f), 'utf8')
      expect(src, f).toMatch(/'?clickToStart'?: '[^']+'/)
      expect(src, f).toMatch(/'?tapToStart'?: '[^']+'/)
    }
  })
})

describe('no other hero to pick', () => {
  it('the character page has no boy/girl switch', () => {
    const page = read('components/screens/hero/CharacterPage.vue')
    expect(page).not.toMatch(/setHeroGender|HERO_GENDERS|sheet__gender/)
  })

  it('nothing in the game sets the girl hero', () => {
    const files = ['components', 'game', 'views', 'use'].flatMap(d => (readdirSync(resolve(SRC, d), { recursive: true }) as string[]).map(n => `${d}/${n}`))
      .filter(n => n.endsWith('.ts') || n.endsWith('.vue'))
    expect(files.length).toBeGreaterThan(100)
    for (const n of files) expect(read(n), n).not.toMatch(/setHeroGender\(|pickHero\('f'\)/)
  })

  it("the loader's mini-game draws the boy alone", () => {
    for (const f of ['utils/loadingClicker/index.ts', 'utils/loadingClicker/logic.ts']) expect(read(f), f).not.toMatch(/female|HeroKind/)
  })
})
