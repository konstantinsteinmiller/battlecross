/**
 * Where the plates at the top middle of the screen lie (the objective badge, a target's plate, a boss's bar), in CSS pixels of the
 * window: damage numbers stop their rise under them and the small health bars in the field step down below them (owner's #fix-4 and
 * #fix-16). Written by `TopStatus.vue` a few times a second, read by plain code every frame: not reactive.
 */
export const topBand = { left: 0, right: 0, bottom: 0 }
/** A number's or a bar's screen point lies in the band when it is between its sides. */
export const underBand = (x: number, half = 0): number => (topBand.bottom > 0 && x + half > topBand.left && x - half < topBand.right ? topBand.bottom : 0)
