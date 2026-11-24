/**
 * ─── The colosseum's ladder (roadmap #117, #240) ─────────────────────────────
 *
 * After the campaign the ladder is where a build is proven: how far past the
 * eighth wave it gets. Six milestones each hand over a mythic piece the moment
 * the wave falls, once for good; nothing else in the game gives them.
 *
 * A mythic is a prize of the mythic band, not of the first lap (#240): the
 * ladder's enemies are levelled to the hero, so the wave alone says nothing
 * about how strong the build is. A milestone wave only pays its piece when the
 * hero has reached the milestone's `level` (the campaign's cap and the
 * afterplay's first bands, where the story's own mythics are found), so a hero
 * of level 10 cannot walk to wave 10 and have his story gear made obsolete.
 */
export interface ArenaMilestone {
  wave: number
  item: string
  /** The hero's level the prize needs: below it the wave is only a wave. */
  level: number
}

export const ARENA_MILESTONES: readonly ArenaMilestone[] = [
  { wave: 10, item: 'laurelOfTheVictor', level: 30 },
  { wave: 15, item: 'gripsOfTheGladiator', level: 34 },
  { wave: 20, item: 'sandstriderGreaves', level: 38 },
  { wave: 25, item: 'crimsonBulwark', level: 42 },
  { wave: 30, item: 'mantleOfTheUndefeated', level: 46 },
  { wave: 40, item: 'heartOfTheArena', level: 50 }
]

/** The milestone a wave completes, if any. */
export const milestoneAt = (wave: number): ArenaMilestone | undefined => ARENA_MILESTONES.find(m => m.wave === wave)

/** Does a hero of this level win the milestone's prize when its wave falls? */
export const prizeOpen = (m: ArenaMilestone, level: number): boolean => level >= m.level

/** The next milestone not yet earned (none: every prize is the hero's). */
export const nextMilestone = (owned: (id: string) => boolean): ArenaMilestone | undefined =>
  ARENA_MILESTONES.find(m => !owned(m.item))
