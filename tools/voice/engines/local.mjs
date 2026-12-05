// Local engines on the GPU (VoxCPM2, Qwen3-TTS, Chatterbox Multilingual), each
// in its own Python environment under ~/.vo-venvs (`pnpm voice:setup <name>`)
// and driven through tools/voice/py/run_<name>.py, one call per batch so the
// model loads once.
//
// Consistency: each speaker's voice is designed ONCE per language from its
// card (VoxCPM2 or Qwen3's VoiceDesign, reading the card's reference text)
// and frozen as vo-src/refs/<speaker>/<lang>.<designer>.wav + .txt; every
// line is then cloned from that clip. Chatterbox designs nothing: it clones
// Qwen3's reference.

import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { VO_SRC } from '../lib.mjs'
import { runPython } from '../whisper.mjs'
import { refVoiceOf } from '../ref-cast.mjs'

/** The native clip of the voice a speaker is cast to in that language (ref-cast.mjs, `pnpm voice:native-refs`), or null. */
const nativeRef = (speaker, lang) => {
  const voice = refVoiceOf(speaker)
  if (!voice) return null
  const base = join(VO_SRC, 'refs', '_cast', lang, voice)
  return existsSync(`${base}.wav`) && existsSync(`${base}.txt`) ? { wav: `${base}.wav`, txt: `${base}.txt` } : null
}

const refOf = (speaker, lang, designer) => {
  const base = join(VO_SRC, 'refs', speaker, `${lang}.${designer}`)
  return { wav: `${base}.wav`, txt: `${base}.txt` }
}

/** Design the missing reference clips in one run of the designer's model. */
const designRefs = async (designer, wanted) => {
  const missing = wanted.filter(w => !existsSync(refOf(w.speaker, w.lang, designer).wav))
  if (!missing.length) return
  const jobs = missing.map(w => ({
    id: `${w.speaker}:${w.lang}`, mode: 'design', lang: w.lang,
    text: w.card.referenceText[w.lang], description: w.card.designPrompt[w.lang],
    seed: 4242, out: refOf(w.speaker, w.lang, designer).wav
  }))
  const r = await runPython(designer, `run_${designer}.py`, { jobs }, { label: `${designer} design` })
  for (const x of r.results) {
    const w = missing.find(m => `${m.speaker}:${m.lang}` === x.id)
    if (!x.ok) throw new Error(`${designer} could not design ${x.id}: ${x.error}`)
    writeFileSync(refOf(w.speaker, w.lang, designer).txt, w.card.referenceText[w.lang])
  }
}

/**
 * `shortStyle`: the engine reads the style as a prefix in the text itself
 * (VoxCPM2's "(style)text"), so it gets only the line's own direction, in the
 * line's language: a long or English prefix can tip German words into English.
 */
export const makeLocal = ({ name, label, designer = name, shortStyle = false, refLang = null }) => ({
  name,
  label,
  /** Batch: every speaker × language at once (one model load). */
  async voices(wanted) {
    // `refLang`: one reference per speaker for every language (Chatterbox clones the
    // English clip and speaks it in the line's language: the SAME voice in each).
    const refs = refLang ? [...new Map(wanted.map(w => [w.speaker, { ...w, lang: refLang }])).values()] : wanted
    await designRefs(designer, refs)
    return Object.fromEntries(wanted.map(w => {
      // A native clip in the line's own language wins (owner, 2026-12-05: French and Spanish lines in ten native voices, cloned by Chatterbox).
      const own = refLang && w.lang !== refLang ? nativeRef(w.speaker, w.lang) : null
      const ref = own ?? refOf(w.speaker, refLang ?? w.lang, designer)
      return [`${w.speaker}:${w.lang}`, { ref: ref.wav, refText: readFileSync(ref.txt, 'utf8'), refLang: own ? w.lang : (refLang ?? w.lang) }]
    }))
  },
  async synth(items) {
    const jobs = items.map(it => ({
      id: it.id, mode: 'clone', lang: it.lang, text: it.text, style: shortStyle ? it.direction : it.style, tone: it.tone,
      ref_wav: it.voice.ref, ref_text: it.voice.refText, ref_lang: it.voice.refLang, seed: it.seed, out: it.raw,
      // VOICE_CFG=0 (Chatterbox): the reference's English accent is not carried into the line's language: what a French girl-hero line needs.
      ...(process.env.VOICE_CFG ? { cfg_weight: +process.env.VOICE_CFG } : {}),
      ...(process.env.VOICE_EXAG ? { exaggeration: +process.env.VOICE_EXAG } : {})
    }))
    const r = await runPython(name, `run_${name}.py`, { jobs }, { label: name })
    const by = Object.fromEntries(r.results.map(x => [x.id, x]))
    return items.map(it => ({ ok: !!by[it.id]?.ok, error: by[it.id]?.error, wall: by[it.id]?.seconds_wall, audio: by[it.id]?.seconds_audio }))
  }
})
