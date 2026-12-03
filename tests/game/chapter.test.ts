import { readFileSync, readdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { chapterCard, chapterDue, chapterTip, endChapter, playChapter } from '@/game/state/chapter'
import { profile } from '@/game/state/profile'
import { SFX_NAMES } from '@/game/audio/sfx'

/** The chapter cards: "Prologue" on the intro's black, then Chapters 1–4 at the story's turns, each once, with a chime. */
const read = (p: string): string => readFileSync(resolve(__dirname, '../../src', p), 'utf8')

describe('the chapter cards', () => {
  it('a card shows once per save, and its promise resolves when it has gone', async () => {
    delete profile.tips[chapterTip(3)]
    // A card is mounted (the game's scene has one).
    chapterCard.mounted = 1
    expect(chapterDue(3)).toBe(true)
    let done = false
    const p = playChapter(3).then(() => { done = true })
    expect(chapterCard.n).toBe(3)
    // Marked as it begins: a closed tab never brings it back.
    expect(chapterDue(3)).toBe(false)
    await Promise.resolve()
    expect(done).toBe(false)
    endChapter()
    await p
    expect(done).toBe(true)
    expect(chapterCard.n).toBe(-1)
  })

  it('with no card mounted it is marked and the story goes straight on', async () => {
    chapterCard.mounted = 0
    delete profile.tips[chapterTip(1)]
    await playChapter(1)
    expect(chapterDue(1)).toBe(false)
    expect(chapterCard.n).toBe(-1)
  })

  it('opens at the four turns of the story', () => {
    const flow = read('game/flow.ts')
    // Chapter 1: the first level left (its first clear); Chapter 3: the Outskirts' warlord beaten.
    expect(flow).toContain("chapterAfter = firstClear && node === TUTORIAL_NODE ? 1 : firstClear && node === 'outskirts' ? 3 : 0")
    // Chapter 2: after the Goblin King's celebration.
    expect(flow).toContain('startCelebration(() => chapterThen(2, () => afterKing(kingAnswered)))')
    // Chapter 4: before the first steps into the Dread Fortress.
    expect(flow).toMatch(/node === 'fortress' && chapterDue\(4\)[^\n]*await playChapter\(4\)\n {2}flow\.loading = true/)
    // The card is over every screen, and plays the chime.
    expect(read('views/GameScene.vue')).toMatch(/TravelVeil\n[^\n]*\n {4}ChapterCard/)
    expect(read('components/hud/ChapterCard.vue')).toContain("sfx('chapter')")
    expect(SFX_NAMES).toContain('chapter')
  })

  it('"Prologue" and "Chapter {n}" are in every locale', () => {
    const dir = resolve(__dirname, '../../src/i18n/locales')
    const files = readdirSync(dir).filter(f => f.endsWith('.ts'))
    expect(files.length).toBe(39)
    for (const f of files) {
      const s = readFileSync(resolve(dir, f), 'utf8')
      expect(s, f).toMatch(/\n {2}'?chapter'?: \{\n {4}'?prologue'?: "[^"]+",\n {4}'?n'?: "[^"]*\{n\}[^"]*"\n {2}\}/)
    }
  })
})
