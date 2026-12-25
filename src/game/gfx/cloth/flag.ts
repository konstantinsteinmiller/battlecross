import { sceneQuality } from '../../engine/quality'

/**
 * Capes as cloth (#302; owner, 2026-12-25: "guard the new cape feature behind VITE_APP_USE_CAPE_PHYSICS=true, so I can turn it off,
 * use no cape physics on weak device tiers"). Off, or on a device of the low tier (`sceneQuality`), a sculpt keeps its stiff cape on
 * the rig's two cape bones: no net, no added triangles, nothing to step.
 *
 * DEV: `?cape=0` / `?cape=1` in the address wins over the flag and the tier, to compare both.
 */
export const CAPE_PHYSICS = import.meta.env.VITE_APP_USE_CAPE_PHYSICS === 'true'

export const capePhysics = (): boolean => {
  const arm = import.meta.env.DEV && typeof location !== 'undefined' ? new URLSearchParams(location.search).get('cape') : null
  return arm ? arm === '1' : CAPE_PHYSICS && sceneQuality() !== 'low'
}
