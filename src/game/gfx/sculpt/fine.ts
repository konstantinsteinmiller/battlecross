import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { readSculpt, type SculptGeo } from './partGeo'
import type { FacePivots } from './proportions'
import type { Role } from './roles'
import fine from './fine.json'

/**
 * ─── The sculpts and their files (#300, DEV: the lab only) ───────────────────
 *
 * A whole figure in one model, sculpted as closely to its painted sheet as the rig allows (`tools/sculpt/blender/fine.py`): the
 * owner's process of 2026-12-24 (`sculpt-3d-models.md`) builds it at about 15,000 triangles (the goblin 10,000) and then thins it
 * to about the drawn figure's for the weak devices. On the drawn rig's own skeleton (`assemble.ts`, `grips.ts`).
 */
const FILES = import.meta.glob('/art-3d/sculpt/fine/*.glb', { query: '?url', import: 'default', eager: true }) as Record<string, string>
const LOW_FILES = import.meta.glob('/art-3d/sculpt/low/*.glb', { query: '?url', import: 'default', eager: true }) as Record<string, string>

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
  'prop:woodChest': 8700, 'prop:ironChest': 8700, 'prop:goldChest': 8700,
  'enemy:mimic': 10600, 'enemy:cragMole': 10500, 'enemy:strayRat': 10000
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
  'prop:woodChest': 2600, 'prop:ironChest': 2600, 'prop:goldChest': 2600,
  'enemy:mimic': 3000, 'enemy:cragMole': 2930, 'enemy:strayRat': 2440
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
  'look:rebelGnome': 'look:gnome', 'look:royalArcher': 'look:banditArcher'
}
/** Figures painted on another's sheet: the caravan's guards wear one coat. */
const SHEETS: Readonly<Record<string, string>> = { 'prop:woodChest': 'prop-chest', 'prop:ironChest': 'prop-chest', 'prop:goldChest': 'prop-chest', 'look:caravanGuardB': 'look:caravanGuard', 'look:caravanGuardC': 'look:caravanGuard' }
export const sheetOf = (char: string): string => (SHEETS[char] ?? FINE_SHARED[char] ?? char).replace(':', '-')
export const modelOf = (char: string): string => (FINE_SHARED[char] ?? char).replace(':', '-')

export const fineFile = (char: string): string | undefined => FILES[`/art-3d/sculpt/fine/${modelOf(char)}.glb`]

export const lowFile = (char: string): string | undefined => LOW_FILES[`/art-3d/sculpt/low/${modelOf(char)}.glb`]

export const loadFine = async (fileOf = fineFile): Promise<Map<string, SculptGeo>> => {
  const loader = new GLTFLoader()
  const out = new Map<string, SculptGeo>()
  await Promise.all(Object.keys(FINE_BUDGET).map(async (id) => {
    const url = fileOf(id)
    if (url) out.set(id, readSculpt(id, (await loader.loadAsync(`${url}?t=${Date.now()}`)).scene))
  }))
  return out
}
