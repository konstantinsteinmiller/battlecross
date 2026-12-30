/**
 * The scenery a new player sees first, in files of its own as the figures (`firstCast.ts`): what the film's place is built of, then what
 * the first level adds to it. All the other places' parts are in `wilds.bin`. `tests/ui/wildSteps.test.ts` builds both places and says
 * which part is missing here or not needed.
 */
export const FILM_PARTS: readonly string[] = [
  'pine', 'iceRock', 'boulder', 'bush', 'pebble', 'tuft', 'uPlank', 'uBeam', 'uPole', 'forkPost', 'forkArrow', 'forkSkull', 'floe', 'crateStack', 'campRing', 'spit', 'campFlames',
  'campTent', 'oreStone', 'oreLump', 'gateMonolith', 'gateHinge', 'gateLeaf'
]
export const LAND_PARTS: readonly string[] = [
  'tree', 'oak', 'bloomBush', 'mossBoulder', 'stones', 'fallenLog', 'browStone', 'kerb', 'flower', 'fern', 'mossPatch', 'fordStone', 'shotStone', 'wheelHeap', 'tallGrass', 'spikes',
  'wheelFallen', 'brokenShield', 'coal', 'sackSpilt', 'sackUp', 'roadSign', 'cairn', 'warnPost', 'trophyHelm', 'trophyPennant', 'pennant', 'guardCloak', 'uStake', 'rowBoat', 'boatWreck',
  'wreckSupplies', 'cageRoof', 'gateTree'
]
export type WildStep = 'film' | 'land' | 'all'
