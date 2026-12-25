import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { FINE_BUDGET, modelOf } from './fine'
import { readKit } from './kit'
import { readSculpt, type SculptGeo } from './partGeo'

/**
 * ─── The sculpts' source files (#300, DEV: the lab only) ─────────────────────
 *
 * Blender's GLBs, high poly and low. The game itself never reads these: its low-poly cast is packed (`pack.ts`).
 */
const FILES = import.meta.glob('/art-3d/sculpt/fine/*.glb', { query: '?url', import: 'default', eager: true }) as Record<string, string>
const LOW_FILES = import.meta.glob('/art-3d/sculpt/low/*.glb', { query: '?url', import: 'default', eager: true }) as Record<string, string>
const KIT_FILES = import.meta.glob('/art-3d/sculpt/kit/*.glb', { query: '?url', import: 'default', eager: true }) as Record<string, string>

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

export const loadKit = async (level: 'high' | 'low'): Promise<Map<string, SculptGeo>> => {
  const url = KIT_FILES[`/art-3d/sculpt/kit/${level}.glb`]
  return url ? readKit((await new GLTFLoader().loadAsync(`${url}?t=${Date.now()}`)).scene) : new Map()
}
