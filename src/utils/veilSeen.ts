import { nextFrame } from '@/game/engine/slicer'

/** From this opacity on the loading screen is seen, and its fade runs on beside whatever holds the page. */
const SEEN = 0.1
/** Longest it is waited for (ms): a tab in the background paints nothing. */
const CAP_MS = 800

/**
 * Resolves once the loading screen is SEEN: only then may a build begin. It fades in, and the browser starts a fade a few pictures
 * after its element is there; a build that waited for the first picture only held it at opacity 0 for its whole first task, 0.4 to
 * 0.7 s of nothing after the press on a slow phone (#325).
 */
export const veilSeen = async (capMs = CAP_MS): Promise<void> => {
  const t0 = performance.now()
  do {
    await nextFrame()
    const veil = document.querySelector('.veil')
    if (!veil || Number(getComputedStyle(veil).opacity) > SEEN) return
  } while (performance.now() - t0 < capMs)
}
