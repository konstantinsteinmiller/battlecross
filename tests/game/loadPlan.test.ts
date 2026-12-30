import { readFileSync, readdirSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { AHEAD, BOSS_NEAR_M, FRESH, GROWN, LEAVING, bossSongDue, stageOf, type Progress } from '@/game/assets/loadPlan'
import { BOSS_ABILITY_SFX, BOSS_SWING_SFX, FILM_BOSS_SOUNDS, SCRIPT_SOUNDS, UNDERCROFT_SOUNDS, bossPhaseSfx, bossSoundsOf } from '@/game/audio/bossSounds'
import { ENEMIES } from '@/game/data/enemies'

/** Nothing is loaded before the sign that it is coming (2026-12-30, `game/assets/loadPlan.ts`). */
describe('the stages of a place', () => {
  const at = (o: Partial<Progress>): Progress => ({ town: false, first: true, done: 0, total: 6, won: false, ...o })
  it('a new player\'s first level loads nothing more until its first camp is cleared, later levels only a third of the way in', () => {
    expect([0, 1, 2, 5].map(done => stageOf(at({ done })))).toEqual([FRESH, GROWN, AHEAD, AHEAD])
    expect(stageOf(at({ won: true }))).toBe(LEAVING)
  })
  it('a returning player\'s field has his book at once; a scene without camps leads on', () => {
    expect(stageOf(at({ first: false }))).toBe(GROWN)
    expect(stageOf(at({ first: false, total: 0 }))).toBe(AHEAD)
  })
  it('the boss\'s song only where a boss is: as he nears it, or half-way through', () => {
    expect(bossSongDue(Infinity, at({ done: 6 }))).toBe(false)
    expect(bossSongDue(200, at({ done: 2 }))).toBe(false)
    expect(bossSongDue(200, at({ done: 3 }))).toBe(true)
    expect(bossSongDue(BOSS_NEAR_M - 1, at({}))).toBe(true)
  })
})

describe('the bosses\' sounds', () => {
  const files = readdirSync('public/audio/boss-sfx').map(f => f.replace('.ogg', ''))
  const of = (e: (typeof ENEMIES)[number]): string[] => bossSoundsOf(e.id, e.script)
  it('every recording belongs to somebody who can be neared, and names a file', () => {
    const all = new Set([...ENEMIES.flatMap(of), ...UNDERCROFT_SOUNDS])
    expect(files.filter(f => !all.has(f))).toEqual([])
    expect([...all, ...FILM_BOSS_SOUNDS].filter(id => !files.includes(id))).toEqual([])
  })
  it('a boss brings every sound its script, its abilities, its swing and its phases play', () => {
    const module: Record<string, string> = { kingAfoot: 'tusker', tuskerCameo: 'tusker' }
    const short: string[] = []
    for (const e of ENEMIES) {
      const has = new Set(of(e))
      const want = [...Object.entries(BOSS_ABILITY_SFX).filter(([k]) => k.split(':')[0] === e.id).map(([, v]) => v), BOSS_SWING_SFX[e.id], ...[2, 3, 4].map(p => bossPhaseSfx(e.script, p))]
      if (e.script) {
        const src = readFileSync(`src/game/sim/bosses/${module[e.script] ?? e.script}.ts`, 'utf8')
        want.push(...files.filter(f => src.includes(`'${f}'`)))
      }
      for (const w of want) if (w && w !== '-' && files.includes(w) && !has.has(w)) short.push(`${e.id}: ${w}`)
    }
    expect(short).toEqual([])
    expect(Object.keys(SCRIPT_SOUNDS).sort()).toEqual([...new Set(ENEMIES.flatMap(e => e.script ?? []))].sort())
  })
  it('an ordinary enemy brings none', () => expect(bossSoundsOf('wolf')).toEqual([]))
})
