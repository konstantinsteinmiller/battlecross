import { SFX_FILES } from '../assets/overrides'
import { SKILL_BY_ID } from '../data/skills'
import { CAST_SOUND, IMPACT_SOUND, SKILL_CAST, castSoundOf, skillElement } from '../data/skillSounds'
import type { SfxName } from './sfx'

/**
 * Which recorded sounds the start needs: the blows, shots and cries everybody makes, and those of the skills on the hero's bar. The
 * other schools' come later in the level (`use/useLoadAhead.ts`); a sound played before its file is here is the
 * composed one, and asks for its file (`synth.ts`).
 */
const SCHOOLS: ReadonlySet<string> = new Set([...Object.values(CAST_SOUND), ...Object.values(IMPACT_SOUND), ...Object.values(SKILL_CAST)]
  .filter(n => n !== CAST_SOUND.physical && n !== IMPACT_SOUND.physical))

export const startSounds = (active: readonly string[]): SfxName[] => {
  const out = new Set([...SFX_FILES.keys()].filter(n => !SCHOOLS.has(n)))
  for (const id of active) {
    const s = SKILL_BY_ID[id]
    if (s) { out.add(castSoundOf(s)); out.add(IMPACT_SOUND[skillElement(s)]) }
  }
  return [...out].filter(n => SFX_FILES.has(n)) as SfxName[]
}
export const allSounds = (): SfxName[] => [...SFX_FILES.keys()] as SfxName[]
