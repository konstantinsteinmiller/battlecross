import { nextFrame, type Slice } from '../engine/slicer'
import { celLook } from './cel'
import { groundLook } from './ground'
import { fxLight } from './particles'

/**
 * ─── A place built beside another that is on screen (owner, 2026-12-30) ──────
 *
 * The first level is built ahead, while the start screen and the hero's sentence leave the screen dark, and goes on after the film. The
 * two places share what is one for the whole page: the light, the mood, the edge haze, the ground everything stands on. So the build
 * takes them only while it works: at every step it gives way at, the place on screen has its own back.
 */
export const sceneLook = (): (() => void) => {
  const back = [celLook(), groundLook()], fx = fxLight.value
  return () => { for (const b of back) b(); fxLight.value = fx }
}

export interface Beside {
  /** The build's gate: it goes on while `may()`, and hands the shared things over each time it stops. */
  slice: Slice
  /** The same gate for work that touches none of them (shaders, uploads). */
  wait: Slice
  /** The build is through (or broken off): the place on screen has everything back. */
  leave: () => void
  /** The built place comes on screen: the shared things are its own from here. */
  takeOver: () => void
}

/** `may`: may the build work now; `pace`: how much of it at a time. Made while the place on screen has everything as it wants it. */
export const buildBeside = (may: () => boolean, pace: Slice): Beside => {
  const theirs = sceneLook()
  let own: (() => void) | null = null
  const held = async (w: Promise<void> | void): Promise<void> => { await w; while (!may()) await nextFrame() }
  const wait: Slice = () => { const w = pace(); return w || !may() ? held(w) : undefined }
  const leave = (): void => { if (!own) { own = sceneLook(); theirs() } }
  const takeOver = (): void => { own?.(); own = null }
  const slice: Slice = () => {
    const w = wait()
    if (!w) return
    leave()
    return w.then(takeOver)
  }
  return { slice, wait, leave, takeOver }
}
