import type { FacePivots } from './proportions'
import type { Role } from './roles'
import fine from './fine.json'

/**
 * ─── The sculpts (#300) ──────────────────────────────────────────────────────
 *
 * A whole figure in one model, sculpted as closely to its painted sheet as the rig allows (`tools/sculpt/blender/fine.py`): the
 * owner's process of 2026-12-24 (`sculpt-3d-models.md`) builds it at about 15,000 triangles (the goblin 10,000) and then thins it
 * to about the drawn figure's for the weak devices. On the drawn rig's own skeleton (`assemble.ts`, `grips.ts`).
 */
export const FINE_BUDGET: Readonly<Record<string, number>> = {
  'hero-m': 15000, 'enemy:goblin': 10000,
  // The camp's teachers (the first level's cage).
  'look:trainerPyro': 15000, 'look:trainerAegis': 16500, 'look:sbMasterBeastcaller': 17000, 'look:sbMasterIronmonk': 15000, 'look:sfShadow': 17000,
  // The raiders, the goblins in office, the gnome, the caravan's guards.
  'look:bandit': 15000, 'look:banditArcher': 16500, 'look:banditArcherSkull': 17000, 'look:banditChief': 18000, 'look:goblinShaman': 16500, 'look:goblinOverseer': 18000, 'look:gnome': 15000,
  'look:caravanGuard': 16500, 'look:caravanGuardB': 16500, 'look:caravanGuardC': 16500, 'look:miner': 16500,
  'look:rebelGnome': 15000, 'look:royalArcher': 16500,
  'enemy:wolf': 10000, 'enemy:wolfSire': 10000, 'enemy:wolfPup': 8000, 'minion:packWolf': 10000,
  'enemy:denBear': 12000, 'enemy:bearCub': 12000, 'minion:packBear': 12000,
  // The chests are the mimic's model without the monster in it (`readSculpt`).
  'prop:mule': 10000, 'prop:raidersMule': 10000, 'prop:woodChest': 8700, 'prop:ironChest': 8700, 'prop:goldChest': 8700,
  'enemy:mimic': 10800, 'enemy:cragMole': 10500, 'enemy:strayRat': 10000,
  // Every other monster, boss and summon (2026-12-25): 10,000, a boss 15,000 (`creature`, monsters.py).
  'enemy:naga': 10500, 'enemy:nagaOracle': 10500, 'enemy:seaDemon': 10500, 'enemy:hydraSpawn': 10500, 'enemy:leviathan': 15000, 'enemy:tideSerpent': 15000,
  'enemy:ironGolem': 10500, 'enemy:ironColossus': 15000, 'enemy:gargoyle': 10500, 'enemy:cinderGolem': 15000, 'enemy:cyclops': 15000, 'enemy:spider': 10000,
  'enemy:broodMother': 10000, 'enemy:treant': 10500, 'enemy:corruptedTreant': 10500, 'enemy:elderTreant': 10500, 'enemy:thornfather': 15000, 'enemy:fireElemental': 10000,
  'enemy:voidling': 8000, 'enemy:emberLord': 10500, 'enemy:voidLord': 15300, 'enemy:voidDragon': 15000, 'enemy:hydra': 15000, 'enemy:wyvern': 10000,
  'enemy:frostHowler': 15000, 'enemy:voidStalker': 10500, 'enemy:hellhound': 10500, 'enemy:chimera': 15000, 'enemy:sphinx': 15000, 'enemy:sphinxAcolyte': 10500,
  'enemy:tusker': 15000, 'enemy:boreMole': 15000, 'enemy:centaurWarchief': 15000, 'minion:homunculus': 8000, 'minion:strayDog': 10000, 'minion:turret': 8000,
  'minion:rocketTurret': 8000, 'enemy:tuskerCameo': 15000, 'minion:dragonAlly': 15000, 'enemy:elderDragon': 15000, 'enemy:voidDrake': 15000, 'minion:packHawk': 10000,
  'enemy:wyvernMatriarch': 10000, 'enemy:harpy': 10000, 'enemy:drakeHatchling': 10000, 'enemy:groveShaman': 10500, 'enemy:broodling': 10000, 'enemy:broodSpider': 10000,
  'enemy:frostHellhound': 10500, 'enemy:chimeraTail': 10500,
  // The town's animals (its dog is the stray).
  'pet:cat': 9200, 'pet:squirrel': 8200, 'pet:hen': 8200
}
/**
 * The same figures thinned to about the drawn ones' triangles (`tools/sculpt/blender/low.py`): each piece of the high-poly sculpt
 * reduced on its own, the high surface's painted light read back over it. Same bones, colours and face pivots.
 */
export const LOW_BUDGET: Readonly<Record<string, number>> = {
  'hero-m': 3000, 'enemy:goblin': 1900,
  'look:trainerPyro': 2460, 'look:trainerAegis': 2800, 'look:sbMasterBeastcaller': 2770, 'look:sbMasterIronmonk': 1860, 'look:sfShadow': 2686,
  'look:bandit': 2290, 'look:banditArcher': 2700, 'look:banditArcherSkull': 3000, 'look:banditChief': 2634, 'look:goblinShaman': 2230, 'look:goblinOverseer': 2700, 'look:gnome': 2280,
  'look:caravanGuard': 3000, 'look:caravanGuardB': 2900, 'look:caravanGuardC': 2800, 'look:miner': 2290,
  'look:rebelGnome': 2280, 'look:royalArcher': 2700,
  'enemy:wolf': 3000, 'enemy:wolfSire': 3000, 'enemy:wolfPup': 3000, 'minion:packWolf': 3000,
  'enemy:denBear': 3700, 'enemy:bearCub': 3700, 'minion:packBear': 3700,
  'prop:mule': 2150, 'prop:raidersMule': 2430, 'prop:woodChest': 2600, 'prop:ironChest': 2600, 'prop:goldChest': 2600,
  'enemy:mimic': 3100, 'enemy:cragMole': 2930, 'enemy:strayRat': 2440,
  'enemy:naga': 3250, 'enemy:nagaOracle': 3300, 'enemy:seaDemon': 3350, 'enemy:hydraSpawn': 3260, 'enemy:leviathan': 3500, 'enemy:tideSerpent': 3320,
  'enemy:ironGolem': 2560, 'enemy:ironColossus': 3260, 'enemy:gargoyle': 2920, 'enemy:cinderGolem': 2400, 'enemy:cyclops': 3500, 'enemy:spider': 1600,
  'enemy:broodMother': 2160, 'enemy:treant': 2420, 'enemy:corruptedTreant': 2580, 'enemy:elderTreant': 2640, 'enemy:thornfather': 2800, 'enemy:fireElemental': 1600,
  'enemy:voidling': 1200, 'enemy:emberLord': 2560, 'enemy:voidLord': 2590, 'enemy:voidDragon': 4300, 'enemy:hydra': 5100, 'enemy:wyvern': 1850,
  'enemy:frostHowler': 3100, 'enemy:voidStalker': 2800, 'enemy:hellhound': 3250, 'enemy:chimera': 2850, 'enemy:sphinx': 3600, 'enemy:sphinxAcolyte': 2500,
  'enemy:tusker': 2720, 'enemy:boreMole': 3200, 'enemy:centaurWarchief': 1850, 'minion:homunculus': 1250, 'minion:strayDog': 2050, 'minion:turret': 1130,
  'minion:rocketTurret': 1294, 'enemy:tuskerCameo': 2720, 'minion:dragonAlly': 4300, 'enemy:elderDragon': 4300, 'enemy:voidDrake': 4300, 'minion:packHawk': 1850,
  'enemy:wyvernMatriarch': 1850, 'enemy:harpy': 1850, 'enemy:drakeHatchling': 1850, 'enemy:groveShaman': 2580, 'enemy:broodling': 1600, 'enemy:broodSpider': 2160,
  'enemy:frostHellhound': 3250, 'enemy:chimeraTail': 3260,
  'pet:cat': 1950, 'pet:squirrel': 1300, 'pet:hen': 1500
}
/** Where each figure's own head has the face's pivots (Blender reads the same file): every human has the hero's head. */
export const FINE_PIVOTS: Readonly<Record<string, FacePivots>> = Object.fromEntries(Object.keys(FINE_BUDGET).map(id =>
  [id, (fine.pivots as unknown as Record<string, FacePivots>)[id] ?? (id.startsWith('look:') ? fine.pivots['hero-m'] as unknown as FacePivots : {})]))
/** The colours of their sheets: the looks' are mixed for flat cel areas and read as plastic under painted light. */
export const FINE_PALETTE = fine.palette as unknown as Readonly<Record<string, Partial<Record<Role, string>>>>

/** Figures that are another's model in colours of their own. */
export const FINE_SHARED: Readonly<Record<string, string>> = {
  'enemy:wolfSire': 'enemy:wolf', 'minion:packWolf': 'enemy:wolf', 'enemy:bearCub': 'enemy:denBear', 'minion:packBear': 'enemy:denBear',
  'prop:woodChest': 'enemy:mimic', 'prop:ironChest': 'enemy:mimic', 'prop:goldChest': 'enemy:mimic',
  'look:rebelGnome': 'look:gnome', 'look:royalArcher': 'look:banditArcher',
  'enemy:tuskerCameo': 'enemy:tusker', 'minion:dragonAlly': 'enemy:voidDragon', 'enemy:elderDragon': 'enemy:voidDragon',
  'enemy:voidDrake': 'enemy:voidDragon', 'minion:packHawk': 'enemy:wyvern', 'enemy:wyvernMatriarch': 'enemy:wyvern',
  'enemy:harpy': 'enemy:wyvern', 'enemy:drakeHatchling': 'enemy:wyvern', 'enemy:groveShaman': 'enemy:corruptedTreant',
  'enemy:broodling': 'enemy:spider', 'enemy:broodSpider': 'enemy:broodMother', 'enemy:frostHellhound': 'enemy:hellhound',
  'enemy:chimeraTail': 'enemy:hydraSpawn'
}
/** Figures painted on another's sheet: the caravan's guards wear one coat. */
const SHEETS: Readonly<Record<string, string>> = { 'prop:raidersMule': 'prop:mule', 'enemy:sphinxAcolyte': 'enemy:sphinx', 'prop:woodChest': 'prop-chest', 'prop:ironChest': 'prop-chest', 'prop:goldChest': 'prop-chest', 'look:caravanGuardB': 'look:caravanGuard', 'look:caravanGuardC': 'look:caravanGuard' }
export const sheetOf = (char: string): string => (SHEETS[char] ?? FINE_SHARED[char] ?? char).replace(':', '-')
export const modelOf = (char: string): string => (FINE_SHARED[char] ?? char).replace(':', '-')

/** Creatures that are one mesh and one rig in other colours and sizes (owner, 2026-12-24): sculpted once. */
export const CREATURE_MODEL: Readonly<Record<string, string>> = {
  // The Goblin King's second phase calls Tusker back for one charge: the same boar with another script.
  'enemy:tuskerCameo': 'enemy:tusker',
  'minion:dragonAlly': 'enemy:voidDragon', 'enemy:elderDragon': 'enemy:voidDragon', 'enemy:voidDrake': 'enemy:voidDragon',
  'minion:packHawk': 'enemy:wyvern', 'enemy:wyvernMatriarch': 'enemy:wyvern', 'enemy:harpy': 'enemy:wyvern', 'enemy:drakeHatchling': 'enemy:wyvern'
}
