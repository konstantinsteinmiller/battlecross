import { describe, expect, it } from 'vitest'
import { CAMP_LEAVE_GAP, CAMP_NUDGE_FIRST, campNudgePeriod, newCampNudge, stepCampNudge, type CampNudge } from '@/game/coach/campLesson'
import { CAMP_LEAVE, CAMP_NUDGE } from '@/game/sim/camp'
import { CAPTIVE_BARKS } from '@/game/data/dialogs/captives'
import en from '@/i18n/locales/en'

/** The knight's nudge to the camp's free lesson and his word to go (#257). */

const DT = 0.05
const waiting = { pending: true, learned: false, learnUi: false, quiet: true, goOn: false, able: true }
const done = { pending: false, learned: true, learnUi: false, quiet: true, goOn: true, able: true }
type Opts = typeof waiting

/** Step for `secs` seconds; the lines said, with the time each came at. */
const run = (s: CampNudge, secs: number, o: Opts, t0 = 0): Array<{ key: string; at: number }> => {
  const out: Array<{ key: string; at: number }> = []
  const n = Math.round(secs / DT)
  for (let i = 1; i <= n; i++) {
    const k = stepCampNudge(s, DT, o)
    if (k) out.push({ key: k, at: t0 + i * DT })
  }
  return out
}

const thanked = (): CampNudge => ({ ...newCampNudge(), thanked: true })

describe('the camp knight\'s nudge (#257)', () => {
  it('waits for his thanks to be said', () => {
    expect(run(newCampNudge(), 30, waiting)).toEqual([])
  })

  it('says the nudge after 5 quiet seconds, then every 10 to 13', () => {
    const s = thanked()
    const said = run(s, 60, waiting)
    expect(said.every(x => x.key === CAMP_NUDGE)).toBe(true)
    expect(said[0]!.at).toBeGreaterThanOrEqual(CAMP_NUDGE_FIRST - 1e-6)
    expect(said[0]!.at).toBeLessThanOrEqual(CAMP_NUDGE_FIRST + DT + 1e-6)
    expect(said.length).toBeGreaterThanOrEqual(4)
    for (let i = 1; i < said.length; i++) {
      const gap = said[i]!.at - said[i - 1]!.at
      expect(gap).toBeGreaterThanOrEqual(10 - DT)
      expect(gap).toBeLessThanOrEqual(13 + DT)
    }
  })

  it('draws a different wait inside the window', () => {
    const waits = Array.from({ length: 12 }, (_, n) => campNudgePeriod(n + 1))
    for (const w of waits) { expect(w).toBeGreaterThanOrEqual(10); expect(w).toBeLessThanOrEqual(13) }
    expect(new Set(waits.map(w => w.toFixed(2))).size).toBeGreaterThan(3)
  })

  it('counts only quiet time: a bubble, a talk or a pause holds the clock', () => {
    const s = thanked()
    expect(run(s, 4, waiting)).toEqual([])
    expect(run(s, 20, { ...waiting, quiet: false })).toEqual([])
    expect(run(s, 0.9, waiting)).toEqual([])
    expect(run(s, 0.2, waiting).map(x => x.key)).toEqual([CAMP_NUDGE])
  })

  it('stops for good once a lesson window was opened', () => {
    const s = thanked()
    expect(run(s, 6, waiting).length).toBe(1)
    run(s, 0.5, { ...waiting, learnUi: true, quiet: false })
    // The window closed without a lesson taken: still no nudge.
    expect(run(s, 60, waiting)).toEqual([])
  })

  it('stops once the skill is learned, and says "let\'s leave" once, after the lines before it', () => {
    const s = thanked()
    run(s, 6, waiting)
    // Learned: his last words and the bounty still to come, so he waits.
    expect(run(s, 10, { ...done, goOn: false })).toEqual([])
    // Another bubble is up: no line over it.
    expect(run(s, 5, { ...done, quiet: false })).toEqual([])
    const said = run(s, 30, done)
    expect(said.map(x => x.key)).toEqual([CAMP_LEAVE])
    expect(said[0]!.at).toBeGreaterThanOrEqual(CAMP_LEAVE_GAP - 1e-6)
    expect(said[0]!.at).toBeLessThanOrEqual(CAMP_LEAVE_GAP + DT + 1e-6)
  })

  it('says "let\'s leave" also when the lesson window was the way in', () => {
    const s = thanked()
    run(s, 2, waiting)
    run(s, 1, { ...waiting, learnUi: true, quiet: false })
    run(s, 1, { ...done, learnUi: true, quiet: false })
    expect(run(s, 5, done).map(x => x.key)).toEqual([CAMP_LEAVE])
  })

  it('never says "let\'s leave" for a lesson not taken in this visit', () => {
    // The free lesson was taken before (it never waited here): no nudge, no send-off.
    const s = thanked()
    expect(run(s, 30, done)).toEqual([])
    // The cage closed again (a restore) without a lesson learned: no send-off either.
    const r = thanked()
    run(r, 1, waiting)
    expect(run(r, 30, { ...done, learned: false })).toEqual([])
  })

  it('stays silent while the hero is down or the visit is being left', () => {
    const s = thanked()
    expect(run(s, 30, { ...waiting, able: false })).toEqual([])
  })

  it('has its two lines in the knight\'s bark set and in English', () => {
    const conv = CAPTIVE_BARKS.find(c => c.id === 'bark.trainerAegis')!
    const ids = conv.greet.flatMap(g => g.lines.map(l => l.id))
    expect(ids).toContain(CAMP_NUDGE)
    expect(ids).toContain(CAMP_LEAVE)
    const aegis = (en as unknown as { dlg: { bark: { trainerAegis: Record<string, { '1': string }> } } }).dlg.bark.trainerAegis
    expect(aegis.learn?.['1']).toBeTruthy()
    expect(aegis.leave?.['1']).toBeTruthy()
  })
})
