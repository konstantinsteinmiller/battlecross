import { describe, expect, it } from 'vitest'
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'
import { GAME_ICON_NAMES } from '@/components/icons/iconNames'

/**
 * Every glyph a template asks for by name exists (owner, 2026-12-14: Mara's Goblin King card showed a question mark, because it
 * asked for a `crown` the icon set does not have; `GameIcon` draws `help` for a name it does not know, and the pug templates are
 * not type-checked, so nothing said so). The names read here are the literal ones: `GameIcon(name="…")` and a button's `icon="…"`.
 */
const ROOT = join(__dirname, '..', '..', 'src')
const files = (dir: string): string[] => readdirSync(dir).flatMap((n) => {
  const p = join(dir, n)
  return statSync(p).isDirectory() ? files(p) : n.endsWith('.vue') ? [p] : []
})

describe('icon names in the templates', () => {
  it('every literal glyph name is in the icon set', () => {
    const known = new Set<string>(GAME_ICON_NAMES)
    const unknown: string[] = []
    let seen = 0
    for (const f of files(ROOT)) {
      const src = readFileSync(f, 'utf8')
      const template = src.slice(0, src.indexOf('<script') < 0 ? src.length : src.indexOf('<script'))
      for (const line of template.split('\n')) {
        // The glyph component itself, and the buttons that hand their `icon` on to it.
        const names = [
          ...[...line.matchAll(/GameIcon[\w.-]*\([^)]*?(?<![:\w-])name="([\w-]+)"/g)].map(m => m[1]!),
          ...(/\b(FButton|FIconButton)\b/.test(line) ? [...line.matchAll(/[\s(]icon="([\w-]+)"/g)].map(m => m[1]!) : [])
        ]
        for (const n of names) {
          seen++
          if (!known.has(n)) unknown.push(`${relative(ROOT, f)}: ${n}`)
        }
      }
    }
    expect(seen, 'the scan finds the templates\' glyphs').toBeGreaterThan(40)
    expect(unknown).toEqual([])
  })

  it('the Goblin King\'s card shows his portrait', () => {
    const src = readFileSync(join(ROOT, 'components', 'modals', 'KingCallModal.vue'), 'utf8')
    expect(src).toContain('Portrait(look="goblinKing"')
    expect(src).not.toContain('GameIcon')
  })
})
