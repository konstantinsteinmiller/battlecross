/**
 * Has the start's loading screen gone? Three layers load: the static splash in index.html, the loader card and its backdrop
 * (`FLogoProgress`). Once all are gone (the backdrop may still be fading, no longer taking input) the scene is what is seen.
 */
export const splashLeft = (): boolean => {
  const fixed = document.getElementById('static-splash')
  if (fixed && !fixed.classList.contains('hidden')) return false
  if (document.querySelector('.loader')) return false
  const el = document.querySelector('.splash-backdrop')
  return !el || getComputedStyle(el).pointerEvents === 'none'
}

/** Resolves once it has gone (or after `capMs`: nothing waits for ever). */
export const whenSplashLeft = (capMs = 20000): Promise<void> => new Promise((resolve) => {
  const t0 = performance.now()
  const look = (): void => { if (splashLeft() || performance.now() - t0 > capMs) resolve(); else setTimeout(look, 120) }
  look()
})
