import { describe, expect, it } from 'vitest'
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { brotliDecompressSync } from 'node:zlib'
import { LANGUAGE_AUTONYMS } from '@/utils/enums'

/** Every text must set in Battlecross, not half in a system face: each character of each locale is in that language's font files. */
const FONTS = 'src/assets/css/font'
const LOCALES = 'src/i18n/locales'
/** Locale file → the extra font its texts use beside the Latin / Cyrillic / Greek one (fonts.sass). */
const WORLD: Record<string, string> = { zh: 'zh', 'zh-TW': 'zh-hant', ja: 'ja', ko: 'ko', th: 'th', ar: 'ar', hi: 'hi' }
const NAMES = ['zh', 'ko', 'th', 'ar', 'hi']

/** The `cmap` table of a TTF, or of a WOFF2 (its tables sit in one brotli stream, in directory order). */
const cmapTable = (file: string): Buffer => {
  const b = readFileSync(join(FONTS, file))
  if (b.toString('latin1', 0, 4) !== 'wOF2') {
    for (let i = 0; i < b.readUInt16BE(4); i++) {
      const o = 12 + i * 16
      if (b.toString('latin1', o, o + 4) === 'cmap') return b.subarray(b.readUInt32BE(o + 8), b.readUInt32BE(o + 8) + b.readUInt32BE(o + 12))
    }
    throw new Error(`no cmap in ${file}`)
  }
  let p = 48, at = 0, found: [number, number] | null = null
  const varint = (): number => { let v = 0; for (;;) { const x = b[p++]!; v = v * 128 + (x & 127); if (!(x & 128)) return v } }
  for (let i = 0; i < b.readUInt16BE(12); i++) {
    const flags = b[p++]!, known = flags & 63, version = flags >> 6
    let tag = ''
    if (known === 63) { tag = b.toString('latin1', p, p + 4); p += 4 }
    const length = varint()
    // glyf (10) and loca (11) are transformed unless their version is 3, the others when it is not 0.
    const stored = (known === 10 || known === 11 ? version !== 3 : version !== 0) ? varint() : length
    if (known === 0 || tag === 'cmap') found = [at, length]
    at += stored
  }
  if (!found) throw new Error(`no cmap in ${file}`)
  return brotliDecompressSync(b.subarray(p, p + b.readUInt32BE(20))).subarray(found[0], found[0] + found[1])
}

const characters = (file: string): Set<number> => {
  const t = cmapTable(file), out = new Set<number>()
  for (let i = 0; i < t.readUInt16BE(2); i++) {
    const s = t.readUInt32BE(4 + i * 8 + 4), format = t.readUInt16BE(s)
    if (format === 4) {
      const n = t.readUInt16BE(s + 6) / 2
      for (let k = 0; k < n; k++) {
        const end = t.readUInt16BE(s + 14 + k * 2), start = t.readUInt16BE(s + 16 + n * 2 + k * 2)
        for (let c = start; c <= end && c < 0xffff; c++) out.add(c)
      }
    } else if (format === 12) {
      for (let k = 0; k < t.readUInt32BE(s + 12); k++) for (let c = t.readUInt32BE(s + 16 + k * 12); c <= t.readUInt32BE(s + 20 + k * 12); c++) out.add(c)
    }
  }
  return out
}

const missing = (text: string, fonts: Set<number>[]): string =>
  [...new Set(text)].filter((c) => c.codePointAt(0)! > 32 && !fonts.some((f) => f.has(c.codePointAt(0)!))).join('')

describe('the game font covers every text', () => {
  for (const w of ['regular', 'bold']) {
    const base = characters(`battlecross-${w}.ttf`)
    for (const f of readdirSync(LOCALES).filter((x) => x.endsWith('.ts'))) {
      const code = f.slice(0, -3)
      it(`${code}, ${w}`, () => {
        const text = readFileSync(join(LOCALES, f), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '')
        const fonts = WORLD[code] ? [base, characters(`battlecross-${WORLD[code]}-${w}.woff2`)] : [base]
        expect(missing(text, fonts), WORLD[code] ? `run tools/font/build_world.py ${WORLD[code]}` : 'draw it in tools/font/build.py').toBe('')
      })
    }
    it(`the language picker's names, ${w}`, () => {
      expect(missing(Object.values(LANGUAGE_AUTONYMS).join(''), [base, ...NAMES.map((n) => characters(`battlecross-names-${n}.woff2`))])).toBe('')
    })
  }
})
