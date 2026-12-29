/**
 * ─── Time slicing for heavy builds ───────────────────────────────────────────
 *
 * Building a sector (level meshes, a dozen rigged machines) is a few hundred
 * milliseconds of pure JS on a desktop and several times that on a phone. Run
 * as one task it freezes the loading bar, the portal's own UI and every input
 * for its whole length. `await slice()` inside the long loops hands the thread
 * back to the browser whenever the budget is spent, so the loader keeps
 * painting while the level is built behind it.
 *
 * The budget is measured on the WALL CLOCK. Idle deadlines are a trap: a
 * `requestIdleCallback` that fires through its timeout reports zero time
 * remaining, so a deadline-driven loop crawls on exactly the busy phones this
 * exists for.
 *
 * The yield is `scheduler.yield()` where it exists, else a MessageChannel
 * task, never a timer: timers are clamped (4 ms nested, 1 s in a background
 * tab), and a player who switches tabs while the level loads must not come
 * back to a build that has barely moved.
 */

export type Slice = () => Promise<void> | void

type YieldingScheduler = { yield?: () => Promise<void> }

/** Give the browser a turn: render a frame, run input, then continue. */
export const yieldToBrowser = (): Promise<void> => {
  const s = (globalThis as { scheduler?: YieldingScheduler }).scheduler
  if (s?.yield) return s.yield()
  return new Promise((resolve) => {
    const ch = new MessageChannel()
    ch.port1.onmessage = () => resolve()
    ch.port2.postMessage(null)
  })
}

/**
 * A slice gate: returns nothing (keep going) while the budget lasts, and a
 * promise that yields once it is spent. Call it often; it is one clock read.
 */
export const createSlicer = (budgetMs = 12): Slice => {
  let start = performance.now()
  return () => {
    if (performance.now() - start < budgetMs) return
    return yieldToBrowser().then(() => { start = performance.now() })
  }
}

/** The next frame has been drawn (a page in the background gets none: then by the clock). */
export const nextFrame = (capMs = 250): Promise<void> => new Promise((resolve) => {
  let done = false
  const go = (): void => { if (!done) { done = true; clearTimeout(late); resolve() } }
  const late = setTimeout(go, capMs)
  // (After the frame's own work, not inside it: the task that follows the paint.)
  requestAnimationFrame(() => { void yieldToBrowser().then(go) })
})

/**
 * The gate for work done WHILE THE GAME IS PLAYED (roadmap #312): at most `budget()` ms of it a frame, then the next frame first.
 * `createSlicer` gives way to input only: `scheduler.yield` goes on before the page has painted, so a second of building behind its
 * gate was ten frames of 100 ms one after another, a hiccup at the start of every level (measured, `PERF-LEDGER.md`).
 *
 * `share`: on a slow device the work may take this part of a frame if that is more (up to `PACE_MOST`). 4 ms of every 100 ms frame
 * kept a level's merge from ending for over a minute, on just the devices that need what it saves (#315).
 */
export const PACE_MOST = 40
export const createPacer = (budget: () => number, share = 0): Slice => {
  let start = performance.now()
  let frame = 0
  return () => {
    if (performance.now() - start < Math.max(budget(), Math.min(PACE_MOST, frame * share))) return
    return nextFrame().then(() => {
      const now = performance.now()
      frame = now - start
      start = now
    })
  }
}

/** Resolves once frames come on time again (three in a row under 50 ms, after at least four), or after `capMs`. */
export const steadyFrames = (capMs = 1500): Promise<void> => new Promise((resolve) => {
  const t0 = performance.now()
  let last = t0, n = 0, calm = 0, done = false
  const end = (): void => { if (!done) { done = true; clearTimeout(late); resolve() } }
  const late = setTimeout(end, capMs)
  const look = (now: number): void => {
    if (done) return
    calm = now - last < 50 ? calm + 1 : 0
    last = now
    if (++n >= 4 && calm >= 3) end()
    else requestAnimationFrame(look)
  }
  requestAnimationFrame(look)
})

/** For callers that build synchronously on purpose (tests, tools). */
export const noSlice: Slice = () => {}

/**
 * Resolve once the page has painted a frame, so whatever feedback was just
 * put up (a loader, a transition) is ON SCREEN before heavy work starts.
 * Capped: a tab in the background gets no frames and must not stall.
 */
export const afterPaint = (capMs = 120): Promise<void> => new Promise((resolve) => {
  let done = false
  const go = () => { if (!done) { done = true; resolve() } }
  requestAnimationFrame(() => setTimeout(go, 0))
  setTimeout(go, capMs)
})
