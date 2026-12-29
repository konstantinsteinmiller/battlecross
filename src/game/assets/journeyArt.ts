import { UI_ART } from './overrides'

/**
 * ─── The loading screens' paintings, in hand before they are shown (#325) ───
 *
 * A place's painting (`place-<node>`) and a chapter's (`chapter-<n>`) fill the whole screen, and were asked for as their loading
 * screen came up: on a phone's line they popped in 0.8 s later. Now whatever can start a journey says where it leads a few seconds
 * before (`journeyAhead.ts`): a window with ways on as it opens, the world map as the hero nears a place, a level as it is won. They are
 * fetched AND decoded off the main thread, so the veil fades in with its picture and nothing waits for it.
 *
 * Only the last few are held: a decoded painting is about 5 MB, and the browser's own cache keeps the files.
 */
const HELD = 5
const held = new Map<string, HTMLImageElement>()
const ready = new Set<string>()

/** Fetch and decode a painting now, and hold it for the journey that is coming. Never rejects. */
export const holdPainting = (url: string | undefined): Promise<void> => {
  if (!url || typeof Image === 'undefined') return Promise.resolve()
  const had = held.get(url)
  // (Asked for again: it is the newest once more.)
  if (had) { held.delete(url); held.set(url, had); return Promise.resolve() }
  const img = new Image()
  img.decoding = 'async'
  img.src = url
  held.set(url, img)
  for (const old of held.keys()) {
    if (held.size <= HELD) break
    held.delete(old)
    ready.delete(old)
  }
  return (typeof img.decode === 'function' ? img.decode() : Promise.resolve())
    .then(() => { if (held.get(url) === img) ready.add(url) })
    // (Gone offline: asked for again the next time.)
    .catch(() => { if (held.get(url) === img) held.delete(url) })
}

/** Is it decoded and held: does it stand in the first picture of its screen? */
export const paintingReady = (url: string): boolean => ready.has(url)

/** A line of its own on the black card (`playSceneCard`) → its painting. */
export const SCENE_ART: Readonly<Record<string, string>> = { 'assault.ready': 'chapter-hollows', 'level.dealCard': 'chapter-deal' }

export const placePainting = (node: string): string => (node ? UI_ART.get(`place-${node}`) ?? '' : '')
export const chapterPainting = (n: number | string): string => UI_ART.get(`chapter-${n}`) ?? ''

/** Test seam. */
export const __resetJourneyArt = (): void => { held.clear(); ready.clear() }
