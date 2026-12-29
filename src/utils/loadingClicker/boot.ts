import { isRunning, mountClicker, serve, setOwnText } from './index'

/**
 * The mini-game's inline entry: bundled into index.html by `scripts/clickerInline.mjs` and run the moment the parser reaches it, right
 * after the splash's place for it. Whether this device gets the game is settled here, before the first paint; the game itself is made
 * after it. The small handle on `window` lets the loader's own screen take the running game over (see `mountClicker`).
 */
declare global {
  interface Window { __bcClicker?: { mount: typeof mountClicker, running: () => boolean } }
}

if (typeof document === 'undefined') {
  // The same text on a worker (`viaWorker`): only the game, no page.
  serve(globalThis as unknown as Parameters<typeof serve>[0])
} else {
  setOwnText(document.currentScript?.textContent ?? '')
  window.__bcClicker = { mount: mountClicker, running: isRunning }
  const el = document.getElementById('s-play')
  if (el && !isRunning()) mountClicker(el)
}
