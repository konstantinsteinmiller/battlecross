/** Where things that hang on the world go when the screen's edge or a notice is in their way. Pure, so a test can hold them. */

const EDGE = 6
/** How near a bubble's corner its tail may come. */
const TAIL_IN = 20
const TAIL_GAP = 12

/** A speech bubble (w × h) over a speaker at (x, y): whole on the screen, its tail towards the speaker. */
export const barkPlace = (x: number, y: number, w: number, h: number, sw: number, sh: number): { x: number; y: number; tail: number } => {
  const left = Math.max(EDGE, Math.min(sw - w - EDGE, x - w / 2))
  const top = Math.max(EDGE, Math.min(sh - h - EDGE, y - h - TAIL_GAP))
  return { x: Math.round(left), y: Math.round(top), tail: Math.round(Math.max(TAIL_IN, Math.min(w - TAIL_IN, x - left))) }
}

/** The foot (y) of the same prompt: on top of the skill buttons it would lie on (a chest at the screen's foot), else where it is. */
export const aboveBar = (x: number, y: number, w: number, h: number, n: { left: number; right: number; top: number; bottom: number }): number =>
  x + w / 2 > n.left && x - w / 2 < n.right && y > n.top - EDGE && y - h < n.bottom ? n.top - EDGE : y

/** Where a speech bubble at (x, y), w × h, starts when the close button lies in its way: beside the button if the screen is wide enough
 *  for it there, else where it is. (On a phone on its side the button stands bottom left, on the speaker's name.) */
export const besideClose = (x: number, y: number, w: number, h: number, sw: number, c: { left: number; right: number; top: number; bottom: number }): number => {
  if (x >= c.right + EDGE || x + w <= c.left - EDGE || y >= c.bottom + EDGE || y + h <= c.top - EDGE) return x
  if (c.left < sw - c.right) return c.right + EDGE + w <= sw ? c.right + EDGE : x
  return c.left - EDGE - w >= 0 ? c.left - EDGE - w : x
}

/** The foot (y) of a prompt (w × h, centred on x, standing on y): below a notice it would lie on, else where it is. */
export const clearOfNotice = (x: number, y: number, w: number, h: number, n: { left: number; right: number; top: number; bottom: number }): number =>
  x + w / 2 > n.left && x - w / 2 < n.right && y > n.top - EDGE && y - h < n.bottom + EDGE ? n.bottom + EDGE + h : y

const SPOTS = [[0, 0], [0, -1], [1, 0], [-1, 0], [0, 1], [1, -1], [-1, -1], [0, -2], [1, 1], [-1, 1]] as const
/** A box on the screen by its middle, and until when it is there. */
export interface FloatBox { x: number; y: number; w: number; h: number; until: number }
/** The two sides of a screen `w` wide as taken places: what must stay whole on it goes in with these. */
export const sideWalls = (w: number): FloatBox[] => [-1000, w + 1000].map(x => ({ x, y: 0, w: 2000, h: 1e6, until: Infinity }))
/**
 * How far to move a new number or word so that it does not come to rest on another ("Burning" lay on "58!", five of them at once):
 * its own place if that is free, else the nearest free one over it or beside it. All taken: its own place.
 */
export const freeSpot = (taken: readonly FloatBox[], x: number, y: number, w: number, h: number, now: number): { dx: number; dy: number } => {
  const free = (dx: number, dy: number): boolean => taken.every(b => b.until <= now || Math.abs(b.x - x - dx) >= (b.w + w) / 2 || Math.abs(b.y - y - dy) >= (b.h + h) / 2)
  let sx = w, sy = h
  for (const b of taken) if (b.until > now && Math.abs(b.x - x) < 140 && Math.abs(b.y - y) < 140) { sx = Math.max(sx, (b.w + w) / 2); sy = Math.max(sy, (b.h + h) / 2) }
  for (const [i, j] of SPOTS) if (free(i * sx, j * sy)) return { dx: i * sx, dy: j * sy }
  return { dx: 0, dy: 0 }
}
