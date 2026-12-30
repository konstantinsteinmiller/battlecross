/**
 * Whom a new player meets, in the order their sculpts are fetched (#315-1; owner, 2026-12-30). Each step is a file of its own
 * (`public/models/<step>.bin`), everybody else is in `cast.bin`:
 *
 *   film    before "tap to start": the hero, the two heroes who help him, the pack and the drake
 *   land    under the film: whom the first picture of the first level shows
 *   gnomes  the moment he lands: the three across the river are seen first
 *   first   right after them: the goblins, the bandits, the wolves, the teachers
 *
 * `tests/game/firstCast.test.ts` plays first levels and says who is missing here; `tests/ui/sculptPack.test.ts` packs the files.
 */
/** (The film's camp has a chest: each of the level's is the mimic it could be.) */
export const FILM_KINDS: readonly string[] = ['introMage', 'introBeast', 'packWolf', 'packBear', 'packHawk', 'voidDrake', 'mimic:wood', 'mimic:iron', 'mimic:gold']
/** The rat on the road, the gnomes' overseer and the caravan guards on the ground. */
export const LAND_KINDS: readonly string[] = ['strayRat', 'gnomeOverseer', 'caravanGuard', 'caravanGuardB']
export const GNOME_KINDS: readonly string[] = ['rebelGnome', 'gnome', 'shamanGnome']
const LEVEL_KINDS: readonly string[] = [
  // The road's packs and the camp.
  'strayDog', 'goblin', 'bearCub', 'denBear', 'banditArcher', 'goblinSlinger', 'grassShaman', 'banditRaider', 'wolf', 'wolfPup', 'wolfSire', 'bandit', 'banditChief',
  // Who is met, and who is freed.
  'mule', 'caravanGuardC', 'sfShadow', 'sbMasterBeastcaller', 'sbMasterIronmonk', 'trainerAegis', 'trainerPyro',
  // The two who pass by (#210).
  'cameoGunslinger', 'chimera', 'turret'
]
export const FIRST_KINDS: readonly string[] = [...FILM_KINDS, ...LAND_KINDS, ...GNOME_KINDS, ...LEVEL_KINDS]
