import { SKILL_BY_ID, type BaseClassId } from './skills'

/**
 * ─── Where each school leads (#289, idea 6: "the camp's cards show where each school leads") ─────
 *
 * A first skill alone is small (one fireball). What sells a school is where it ends up: a pack of beasts, a rain of fire, a hundred
 * fists. Each school's path is three of its later active skills, in the order they are taught, the last one its level-20 signature
 * (or the nearest to it): the camp's cards show them under the chosen card (`CampPick.vue`), and a tap makes the hero cast one on
 * the turntable while its card says what it does and the level it is taught at.
 *
 * Curated by hand (the flashiest actives, never a passive); a test keeps every id a real active skill of its own school, in order.
 */
export const SCHOOL_PATH: Readonly<Record<BaseClassId, readonly [string, string, string]>> = {
  aegis: ['holyChains', 'holyBastion', 'retribution'],
  shadow: ['smokeBomb', 'danceOfBlades', 'nightshadeMist'],
  pyro: ['ringOfFire', 'cataclysm', 'phoenixFlight'],
  sovereign: ['callArchers', 'armyOfTheRealm', 'summonChampion'],
  chrono: ['timeBubble', 'timeLoop', 'timeStop'],
  blood: ['essenceHarvest', 'homunculus', 'grandTransmutation'],
  aether: ['deployTurret', 'orbitalBeam', 'exoSuit'],
  geo: ['boulderRoll', 'sinkhole', 'tectonicRupture'],
  windrunner: ['piercingGale', 'arrowStorm', 'skyrender'],
  frostwarden: ['rimeField', 'avalancheLeap', 'absoluteZero'],
  lightbringer: ['dawnSanctuary', 'sunfall', 'haloOfDawn'],
  beastcaller: ['callBear', 'spiritStampede', 'wildHunt'],
  elementalist: ['chainSpark', 'prismaticNova', 'elementalConvergence'],
  soulwarden: ['callTheFallen', 'releaseSouls', 'processionOfSouls'],
  ironmonk: ['flyingKick', 'hundredFists', 'mountainPalm'],
  bard: ['lullaby', 'balladOfValor', 'grandFinale']
}

/** A school's path, only the skills the table knows (an unknown id is dropped, never drawn as a blank icon). */
export const schoolPath = (cls: string): string[] =>
  ((SCHOOL_PATH as Record<string, readonly string[]>)[cls] ?? []).filter(id => !!SKILL_BY_ID[id])
