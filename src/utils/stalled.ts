/** Settles once `last()` (when something last moved on) lies `ms` back. */
export const stalled = (last: () => number, ms: number): { done: Promise<void>; stop: () => void } => {
  let t: ReturnType<typeof setTimeout> | undefined
  const done = new Promise<void>((resolve) => {
    const from = performance.now()
    const look = (): void => {
      const left = Math.max(from, last()) + ms - performance.now()
      if (left <= 0) resolve()
      else t = setTimeout(look, left)
    }
    look()
  })
  return { done, stop: () => clearTimeout(t) }
}
