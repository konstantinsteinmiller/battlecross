// The girl hero's takes (`<id>__f`) are retired (owner, 2026-12-23): the hero
// is always the boy, so they are never played. Her recordings are kept in
// src/assets/VOs/<lang>/, out of public/ (and so out of every build), and no
// voice tool makes one again.

import { describe, expect, it } from 'vitest'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { isGirlTake, staleVoiceIds } from '../../tools/voice/stale.mjs'

const ROOT = resolve(__dirname, '../..')
const filesIn = (dir: string): string[] => (existsSync(dir) ? readdirSync(dir, { recursive: true }) as string[] : [])

describe('the girl hero\'s takes', () => {
  it('are not in public/audio/voice, so no build ships them', () => {
    expect(filesIn(resolve(ROOT, 'public/audio/voice')).filter(f => /__f\.(ogg|mp3|m4a)$/i.test(f))).toEqual([])
  })

  it('are kept in src/assets/VOs, one folder per language', () => {
    const kept = filesIn(resolve(ROOT, 'src/assets/VOs')).filter(f => /__f\.(ogg|mp3|m4a)$/i.test(f))
    expect(kept.length).toBeGreaterThan(900)
    for (const lang of ['en', 'de', 'fr', 'es', 'ru', 'ja', 'pt', 'zh']) expect(kept.some(f => f.startsWith(lang)), lang).toBe(true)
  })

  it('never go stale when their text changes', () => {
    const lines = [{ id: 'dlg.a.1__f', text: 'Changed.' }, { id: 'dlg.a.1', text: 'Changed.' }]
    const shipped = { 'en/dlg.a.1__f': { engine: 'x', hash: 'old' }, 'en/dlg.a.1': { engine: 'x', hash: 'old' } }
    expect(staleVoiceIds(lines, shipped)).toEqual(['dlg.a.1'])
    expect(isGirlTake('dlg.hero.bye__f')).toBe(true)
    expect(isGirlTake('dlg.hero.bye')).toBe(false)
  })

  it('are never made into voice jobs', () => {
    for (const f of ['tools/voice/collect.mjs', 'tools/voice/intro-elevenlabs.mjs']) {
      expect(readFileSync(resolve(ROOT, f), 'utf8'), f).toMatch(/!isGirlTake\(l\.key\)/)
    }
    expect(readFileSync(resolve(ROOT, 'tools/voice/lib.mjs'), 'utf8')).not.toMatch(/SAMPLE_KEYS = \[[^\]]*__f/)
  })
})
