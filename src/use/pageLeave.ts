// ─── The page is going away (#Analytics-1) ──────────────────────────────────
//
// The last moment a session can still say where it ended: the tab is hidden
// (switched away, the phone locked, the app swiped off) or the page is being
// unloaded. On a phone the hide is the only reliable one — `pagehide` and
// `beforeunload` often never fire when a mobile browser kills a background tab
// — so both are hooked, and one leave is reported once: a `pagehide` right
// after the hide that already reported it sends nothing more. Back in view, the
// next hide reports again (the player came back and left a second time).
//
// Its own module for one reason: the Playgama archive is also the YouTube
// Playables submission, which forbids the Page Visibility API ("MUST NOT use
// the web Page Visibility API or similar web APIs"). That build aliases this
// file to `pageLeave.stub.ts` (`vite.config.ts`), so neither event name is
// compiled into it — a guard inside this file would not keep the literals out
// (see `analyticsSink.ts` on the obfuscator's string hoisting).

/**
 * Call `fn` once each time the page goes out of view or is unloaded, and `back`
 * when it is in view again. Returns the unhook.
 */
export const onPageLeave = (fn: (why: 'hidden' | 'pagehide') => void, back: () => void = () => {}): (() => void) => {
  if (typeof document === 'undefined' || typeof window === 'undefined') return () => {}
  let reported = false
  const leave = (why: 'hidden' | 'pagehide'): void => {
    if (reported) return
    reported = true
    try { fn(why) } catch (e) { console.warn('[pageLeave] handler threw', e) }
  }
  const onVisibility = (): void => {
    if (document.visibilityState === 'hidden') { leave('hidden'); return }
    if (!reported) return
    reported = false
    try { back() } catch (e) { console.warn('[pageLeave] handler threw', e) }
  }
  const onPageHide = (): void => leave('pagehide')
  document.addEventListener('visibilitychange', onVisibility)
  window.addEventListener('pagehide', onPageHide)
  return () => {
    document.removeEventListener('visibilitychange', onVisibility)
    window.removeEventListener('pagehide', onPageHide)
  }
}
