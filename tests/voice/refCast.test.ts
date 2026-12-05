// French and Spanish lines are cloned by Chatterbox from ten native voices per language (tools/voice/ref-cast.mjs). A speaker missing
// from REF_CAST silently falls back to its English clip, the English accent coming back; a speaker cast twice plays whichever is first.

import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { REF_CAST, REF_TEXT, REF_VOICES } from '../../tools/voice/ref-cast.mjs'

const jobs: { lang: string; speaker: string }[] = JSON.parse(readFileSync(resolve(__dirname, '../../vo-src/jobs/live.json'), 'utf8')).jobs

describe('the native voices for French and Spanish', () => {
  for (const lang of Object.keys(REF_VOICES)) {
    it(`casts every ${lang} speaker to one of its voices`, () => {
      const cast = Object.values(REF_CAST).flat()
      const speakers = [...new Set(jobs.filter(j => j.lang === lang).map(j => j.speaker))]
      expect(speakers.filter(s => !cast.includes(s))).toEqual([])
      expect(Object.keys(REF_VOICES[lang as keyof typeof REF_VOICES]).sort()).toEqual(Object.keys(REF_CAST).sort())
      expect(REF_TEXT[lang as keyof typeof REF_TEXT].length).toBeGreaterThan(60)
    })
  }

  it('casts no speaker twice', () => {
    const cast = Object.values(REF_CAST).flat()
    expect(cast.filter((s, i) => cast.indexOf(s) !== i)).toEqual([])
  })
})
