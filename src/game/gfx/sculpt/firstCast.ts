/**
 * Whom a new player's first level can show (#315-1): their sculpts come before it starts (`public/models/first.bin`), everybody
 * else's while they play. `tests/game/firstCast.test.ts` plays first levels and says who is missing here;
 * `tests/ui/sculptPack.test.ts` packs the file.
 */
export const FIRST_KINDS: readonly string[] = [
  // The road's packs and the camp.
  'wolf', 'wolfPup', 'wolfSire', 'strayRat', 'bearCub', 'denBear', 'bandit', 'banditArcher', 'banditRaider', 'banditChief',
  'goblin', 'goblinSlinger', 'grassShaman', 'gnome', 'gnomeOverseer', 'rebelGnome', 'shamanGnome',
  // Who is met, and who is freed.
  'mule', 'strayDog', 'caravanGuard', 'caravanGuardB', 'caravanGuardC', 'sfShadow', 'sbMasterBeastcaller', 'sbMasterIronmonk', 'trainerAegis', 'trainerPyro',
  // The film before it: the two heroes, the pack and the drake.
  'introMage', 'introBeast', 'packWolf', 'packBear', 'packHawk', 'voidDrake',
  // The two who pass by (#210), and the chests (each the mimic it could be).
  'cameoGunslinger', 'chimera', 'turret', 'mimic:wood', 'mimic:iron', 'mimic:gold'
]
