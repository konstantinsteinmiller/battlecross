import { ICON_ART } from './overrides'

/**
 * The bosses' heads (#playtest-weakspots #2): one painted icon per final boss fight, on the "Try Boss again" button of the result
 * window. Keyed by the finale leader's kind (`public/images/icons/boss-<kind>.webp`): the Hollows' fight is Tusker's, and its head
 * is the Goblin King on his boar. A boss without a painting shows the skull glyph instead.
 */

/** The painted head of the fight led by `kind`, or '' (the skull glyph stands in). */
export const bossHeadSrc = (kind: string): string => ICON_ART.get(`boss-${kind}`) ?? ''

/** Kept so a preloaded picture is not collected before the result window shows it. */
const held = new Map<string, HTMLImageElement>()

/** Fetch (and decode) a boss's head as its fight begins, so it is on the button the instant the hero falls. */
export const preloadBossHead = (kind: string): void => {
  const src = bossHeadSrc(kind)
  if (!src || held.has(src) || typeof Image === 'undefined') return
  const img = new Image()
  img.decoding = 'async'
  img.src = src
  held.set(src, img)
  void img.decode?.().catch(() => {})
}
