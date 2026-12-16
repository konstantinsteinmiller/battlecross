/**
 * ─── A skill that was never used (owner, 2026-12-15) ─────────────────────────
 *
 * "Some people simply don't understand that the game is about using skills": a playtester did not press Shield Bash, in slot 1,
 * until minute 20. A skill in a slot that has never once been cast gathers the time its hero spends in places where there is
 * fighting; past `SKILL_NUDGE_AFTER_S` of it, with a foe near and the skill ready, its button bounces until it is pressed. One
 * button at a time (the first such slot), so a bar full of new skills does not all hop at once.
 *
 * Whether a skill has been cast is kept in the save (`profile.tips`, `usedTip`); the time is the session's (a reload starts it
 * over, and so does nothing worse than wait two more minutes).
 */

/** Seconds in fight locations, with the skill in a slot and never cast, before its button begins to bounce. */
export const SKILL_NUDGE_AFTER_S = 120
/** A foe this near (m) is "nearby": the skill would have something to hit. */
export const SKILL_NUDGE_FOE_M = 11

/** The save's one-time flag that a skill has been cast at least once. */
export const usedTip = (id: string): string => `cast:${id}`

const idle = new Map<string, number>()

/**
 * One step in a fight location: every slotted skill never cast gathers `dt`; returns the slot whose button should bounce now
 * (-1: none): the first that has waited long enough, is ready, and has a foe near.
 */
export const stepSkillNudge = (slots: readonly (string | null | undefined)[], ready: (slot: number) => boolean, foeNear: boolean, used: (id: string) => boolean, dt: number): number => {
  let out = -1
  for (let s = 0; s < slots.length; s++) {
    const id = slots[s]
    if (!id || used(id)) continue
    const t = (idle.get(id) ?? 0) + dt
    idle.set(id, t)
    if (out < 0 && t >= SKILL_NUDGE_AFTER_S && foeNear && ready(s)) out = s
  }
  return out
}

/** How long a skill has waited (s; tests, the dev seam). */
export const skillIdleOf = (id: string): number => idle.get(id) ?? 0
/** Test seam, and the dev seam's way to bring the bounce on at once. */
export const setSkillIdle = (id: string, s: number): void => { idle.set(id, s) }
export const resetSkillNudge = (): void => { idle.clear() }
