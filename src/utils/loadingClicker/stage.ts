import type { MonsterKind } from './logic'

/**
 * The mini-game's stage and how the two move on it: no DOM, no GL, so that `tests/ui/loadingClicker.test.ts` can walk through every
 * moment and prove that nothing ever leaves the picture (a drawn-back sword did, twice). Lengths are the figures' metres, times seconds.
 */
/** The picture: its height, its width as a share of that (`.s-play` and `.clicker` have the same shape), how high the feet stand in it. */
export const VIEW = 2.32
export const WIDE = 5 / 3
export const FEET = 0.07
/** The camera: how far off, how much it looks down, how far it sways round the two (and a little more with a hit). */
export const FAR = 8.2
export const PITCH = 0.15
export const SWAY = 0.16
export const JOLT = 0.1

const HERO_X = -0.5
export const MONSTER_X = 0.75
/** The ink round a figure. */
export const LINE = 0.011
/** When each pose of the blow is reached; the blade meets the monster at `IMPACT`. */
const BLOW = [0.04, 0.1, 0.13, 0.16, 0.19, 0.22, 0.26, 0.3, 0.36, 0.5, 0.6]
export const IMPACT = 0.17
/** The soonest a blow may follow another, when the hero is back at rest, how long a monster takes to go. */
export const AGAIN = 0.26
export const REST = 0.76
export const DYING = 0.6

export const clamp = (v: number): number => (v < 0 ? 0 : v > 1 ? 1 : v)
export const ease = (v: number): number => { const t = clamp(v); return t * t * (3 - 2 * t) }

/** Two poses and the way between them. */
export type Between = readonly [number, number, number]
/** The idle breath: three poses in turn. */
export const breath = (t: number): Between => { const p = (t / 0.67) % 3, i = Math.floor(p); return [i, (i + 1) % 3, ease(p - i)] }

/** The hero, `since` seconds after a blow began that he started out of pose `from`. */
export const heroAt = (t: number, since: number, from: number): { pose: Between, x: number } => {
  let pose = breath(t)
  if (since < BLOW[0]!) pose = [from, 3, since / BLOW[0]!]
  else if (since < BLOW[10]!) { let i = 0; while (BLOW[i + 1]! <= since) i++; pose = [i + 3, i + 4, (since - BLOW[i]!) / (BLOW[i + 1]! - BLOW[i]!)] }
  else if (since < REST) pose = [13, pose[0], ease((since - BLOW[10]!) / (REST - BLOW[10]!))]
  return { pose, x: HERO_X + (since < REST ? ease(since / IMPACT) * (1 - ease((since - 0.34) / 0.36)) * 0.46 : 0) }
}

/** The monster: `hurt` seconds after the last hit, `dead` after the last one of all, `born` after it came. */
export const monsterMove = (hurt: number, dead: number, born: number): { x: number, size: number, lean: number, white: number, alpha: number, back: number } => {
  const back = hurt < 0.35 ? Math.sin(clamp(hurt / 0.07) * 1.57) * (1 - ease((hurt - 0.07) / 0.28)) : 0
  // It goes down where it stands: toppled over, the treant lay a metre outside the picture.
  const fall = dead < DYING ? ease(dead / 0.4) : 0
  return {
    x: MONSTER_X + back * 0.1, size: (1 - (1 - clamp(born / 0.3)) ** 3) * (1 - fall * 0.4), lean: -back * 0.16 - fall * 0.4,
    white: hurt < 0.12 ? 1 - hurt / 0.12 : 0, alpha: dead < DYING ? 1 - clamp((dead - 0.2) / 0.38) : 1, back
  }
}

/** The life bar's lower edge over each kind's head. */
export const BAR_Y: Record<MonsterKind, number> = { goblin: 1.66, treant: 1.95 }
export const BAR_WIDE = 0.9
