/**
 * ─── What is loaded when (2026-12-30) ────────────────────────────────────────
 *
 * Everything used to be queued as soon as a place was on screen: a new player fetched the shops, all mini-games, every boss's sounds
 * and the figures of the later levels in his first minute. Now each thing waits for the sign that it is coming:
 *
 *   fresh   the first level has just begun: nothing but what it shows
 *   grown   the first camp is cleared: the hero's book (points and loot are there to be looked at), the place's later voices
 *   ahead   a third of the way: the figures of later levels, the other schools' sounds, the conversations, the world map's code
 *   leaving the place is won: the map's painting and landmarks (the loading screens' paintings: `journeyAhead.ts`). A retreat
 *           fetches the map as it is tapped, a lost fight as its result screen opens. The first words of the finale's decision come
 *           sooner: as the fight with its boss begins.
 *
 * A returning player's field starts at `grown`: his menus are open to him at once. A town's tables and games never wait on a stage: they
 * come as the hero walks up to who offers them (`npcNeeds.ts`), a boss's sounds and song as he nears the boss. Whatever is opened
 * before its turn loads at once. `use/useLoadAhead.ts` watches the scene and does the loading.
 */
export type Stage = 0 | 1 | 2 | 3
export const FRESH: Stage = 0, GROWN: Stage = 1, AHEAD: Stage = 2, LEAVING: Stage = 3

export interface Progress {
  town: boolean
  /** The opening level of a new save. */
  first: boolean
  /** Camps cleared, and how many the place has (0: a scene without camps). */
  done: number
  total: number
  won: boolean
}

export const stageOf = (p: Progress): Stage => {
  if (p.town) return LEAVING
  if (p.won) return LEAVING
  if (p.total ? p.done / p.total >= 1 / 3 : !p.first) return AHEAD
  return p.first && p.done === 0 ? FRESH : GROWN
}

/** How near (m) a townsperson is when what they offer is fetched: a second or two before the hero can speak to them (3.2 m). */
export const NPC_NEAR_M = 9
/** How far he must be again before their recordings are no longer fetched (and are looked at anew when he comes back). */
export const NPC_FAR_M = 13
/** How near a boss is when their sounds and their song are: the song is 0.9 MB. */
export const BOSS_NEAR_M = 55

/** Is the boss's song wanted now: `d` the way to the nearest living boss (Infinity: the place has none). */
export const bossSongDue = (d: number, p: Progress): boolean => d < BOSS_NEAR_M || (d < Infinity && p.total > 0 && p.done / p.total >= 0.5)
