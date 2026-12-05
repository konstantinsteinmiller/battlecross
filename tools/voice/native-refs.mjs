// `pnpm voice:native-refs` — one short native clip per voice of ref-cast.mjs, for the languages Chatterbox speaks from it (owner,
// 2026-12-05: French lines in ElevenLabs are too expensive, but the voices must speak French correctly; "10 reference voices are
// enough", French and Spanish).
//
// Chatterbox designs no voice: it clones a reference clip. Cloned from a speaker's English clip, its French reads right but the voice
// is an English speaker's. This voices REF_TEXT once per voice with a native ElevenLabs library voice and freezes it as
// vo-src/refs/_cast/<lang>/<voice>.wav + .txt; engines/local.mjs clones it for every line of the speakers cast to that voice. Ten
// clips of about 100 characters: about 1,000 credits a language, once.
//
//   pnpm voice:native-refs                 the missing clips, every language of REF_VOICES
//   pnpm voice:native-refs --lang es       one language
//   pnpm voice:native-refs --force         all of them again
//
// Key: ELEVENLABS_API_KEY from the environment or .env.voice.local (never printed).

import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { ROOT, VO_SRC, args } from './lib.mjs'
import { ffmpeg } from './post.mjs'
import { REF_TEXT, REF_VOICES } from './ref-cast.mjs'

const a = args()
const MODEL = 'eleven_multilingual_v2'

const envKey = (name) => {
  if (process.env[name]) return process.env[name]
  const p = join(ROOT, '.env.voice.local')
  if (!existsSync(p)) return ''
  const line = readFileSync(p, 'utf8').split('\n').find(l => l.trim().startsWith(`${name}=`))
  return line ? line.slice(line.indexOf('=') + 1).trim().replace(/^"|"$/g, '') : ''
}
const KEY = envKey('ELEVENLABS_API_KEY')
if (!KEY) throw new Error('No ELEVENLABS_API_KEY in the environment or .env.voice.local')

/** Where a language's clip for a voice lives (engines/local.mjs reads the same path). */
const castClip = (lang, voice) => join(VO_SRC, 'refs', '_cast', lang, voice)

let spent = 0
let stop = false
const tmp = mkdtempSync(join(tmpdir(), 'native-ref-'))
try {
  for (const lang of Object.keys(REF_VOICES).filter(l => !a.lang || l === a.lang)) {
    mkdirSync(join(VO_SRC, 'refs', '_cast', lang), { recursive: true })
    for (const [voice, { id, name }] of Object.entries(REF_VOICES[lang])) {
      if (stop) break
      const base = castClip(lang, voice)
      if (existsSync(`${base}.wav`) && !a.force) { console.log(`  = ${lang}/${voice}: there`); continue }
      const text = REF_TEXT[lang]
      const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${id}?output_format=mp3_44100_128`, {
        method: 'POST',
        headers: { 'xi-api-key': KEY, 'content-type': 'application/json', accept: 'audio/mpeg' },
        body: JSON.stringify({ text, model_id: MODEL, language_code: lang, voice_settings: { stability: 0.55, similarity_boost: 0.8, style: 0.1, use_speaker_boost: true } })
      })
      if (!res.ok) {
        const body = (await res.text()).replace(/sk_\w+/g, 'sk_***').slice(0, 200)
        console.log(`  ✘ ${lang}/${voice}: ElevenLabs ${res.status}: ${body}`)
        if ([401, 402, 403, 429].includes(res.status)) stop = true
        continue
      }
      spent += Number(res.headers.get('character-cost') ?? text.length)
      const mp3 = join(tmp, `${lang}-${voice}.mp3`)
      writeFileSync(mp3, Buffer.from(await res.arrayBuffer()))
      await ffmpeg(['-y', '-i', mp3, '-ac', '1', '-ar', '24000', '-c:a', 'pcm_s16le', `${base}.wav`])
      writeFileSync(`${base}.txt`, text)
      console.log(`  ✔ ${lang}/${voice}: ${name}`)
    }
  }
} finally {
  rmSync(tmp, { recursive: true, force: true })
}
console.log(`Native reference clips done, ElevenLabs credits spent: ${spent}`)
