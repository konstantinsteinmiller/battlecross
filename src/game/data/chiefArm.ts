import { ATTRS, type Attr, type AttrBlock } from './attributes'
import type { HeroBuild } from '../sim/stats'
import { blowWith } from './upgrade'

/**
 * ─── What the Bandit Chief leaves (owner, 2026-12-29) ────────────────────────
 *
 * The first level's boss pays with a weapon for the attribute the hero has put the most points into, so what he has spent counts in
 * the blow from the first hour on (a Dexterity hero used to carry a Strength sword to the end of the Goblin Hollows). A piece of the
 * road's own tier, already worked by a smith as far as it takes to beat the weapon in his hand by `BETTER`; where the simple piece
 * cannot do that, the next one up.
 */
export const CHIEF_ARMS: Readonly<Record<Attr, readonly string[]>> = {
  // (The first chest's sword is a Strength sword already: only the smith's best beats it.)
  str: ['ironBroadsword', 'smithGoldSword'],
  dex: ['pickpocketsKnife', 'vipinsStiletto'],
  skl: ['scoutsHandgun', 'aetherCarbine'],
  int: ['apprenticeStaff', 'hedgewizardsWand'],
  end: ['watchmansCudgel', 'ironboundMace'],
  cha: ['criersBaton', 'shepherdsCrook']
}
/** His weapon hits this much harder (damage a second) than the one the hero came with, and is worked this far at most. */
const BETTER = 1.12
const FORGE_TO = 5

/** The attribute the hero has spent the most on; even, the one his weapon already draws on, else the first in the sheet's order. */
export const mainAttr = (attrs: Readonly<AttrBlock>, held?: Attr): Attr => {
  let best: Attr = held ?? 'str'
  for (const a of ATTRS) if (attrs[a] > attrs[best]) best = a
  return best
}

/** The chief's weapon for this hero, and how far it is worked. Null when he owns all that could be left. */
export const chiefArm = (build: HeroBuild, owned: (id: string) => boolean, held?: Attr): { id: string; forge: number } | null => {
  const now = build.equipped.main ? blowWith(build, build.equipped.main) : 0
  let last: { id: string; forge: number } | null = null
  for (const id of CHIEF_ARMS[mainAttr(build.attrs, held)]) {
    if (owned(id)) continue
    for (let forge = 0; forge <= FORGE_TO; forge++) {
      last = { id, forge }
      if (blowWith({ ...build, upgrades: { ...build.upgrades, [id]: forge } }, id) >= now * BETTER) return last
    }
  }
  return last
}
