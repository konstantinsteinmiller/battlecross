/**
 * ─── Figures before sounds (owner, 2026-12-30) ───────────────────────────────
 *
 * A new player's first level comes up with the first picture's figures only; the gnomes, the rest of the level's and then everybody
 * else's follow while he plays (`gfx/sculpt/firstCast.ts`, `ZoneMode.fetchFigures`). They go before every recording and song: the
 * place's voices and its music wait for the level's own figures, the later places' sounds for all of them. Never for long: on a line
 * that hangs, the sounds come all the same.
 */
export type Figures = 'level' | 'all'
const CAP_MS: Readonly<Record<Figures, number>> = { level: 6000, all: 25000 }
const coming: Record<Figures, Promise<void>> = { level: Promise.resolve(), all: Promise.resolve() }
const waiting: Record<Figures, boolean> = { level: false, all: false }

/** These figures are on their way. */
export const figuresComing = (of: Figures, p: Promise<unknown>): void => {
  waiting[of] = true
  let late: ReturnType<typeof setTimeout>
  const me: Promise<void> = Promise.race([p.then(() => {}, () => {}), new Promise<void>((r) => { late = setTimeout(r, CAP_MS[of]) })]).then(() => { clearTimeout(late); if (coming[of] === me) waiting[of] = false })
  coming[of] = me
}
/** Resolves once they are here (at once where none are awaited; what was announced meanwhile counts too). */
export const afterFigures = async (of: Figures): Promise<void> => {
  for (let p: Promise<void> | null = null; p !== coming[of];) await (p = coming[of])
}
export const figuresAwaited = (of: Figures): boolean => waiting[of]
