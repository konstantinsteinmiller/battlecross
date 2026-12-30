import { stalled } from '@/utils/stalled'
import type { Material, Mesh, Object3D } from 'three'
import { getRenderer } from './engine/renderer'
import { afterPaint, createSlicer, yieldToBrowser, type Slice } from './engine/slicer'
import { app, type GameMode } from './engine/app'
import { bakeTextures, loadTextureOverrides } from './gfx/textures'
import { ZoneMode } from './modes/zoneMode'
import { initProfile, isFreshProfile, profile } from './state/profile'
import { hud } from './state/hud'
import { bootAdopted, bootStarting, createBootMode, gameInput, setPrecompile } from './flow'
import { installSynth, loadBossSfx, loadSfx } from './audio/synth'
import { startSounds } from './audio/sfxNeeds'
import { FILM_BOSS_SOUNDS } from './audio/bossSounds'
import { fmt } from '@/utils/format'
import { awaitCritical, bootNode } from './assets/preload'
import { artHeld, withStartArt } from './assets/startArt'
import { TOWNS } from './data/zones'
import { loadTownSim } from './sim/townSimLoader'
import { loadTalk } from './talkLoader'

/**
 * ─── Boot priming ────────────────────────────────────────────────────────────
 *
 * Called by the LOADER (`useAssets.preloadAssets`) while the splash is up:
 * loads the profile, creates the renderer, bakes the shared canvas textures,
 * builds the FIRST scene (the opening fight for a new player, the last town
 * for a returning one — never a menu) and compiles its shaders. By the time
 * the splash clears, the first frame is ready to draw.
 *
 * Three rules, each one a measured failure before it was a rule:
 * - The loader PAINTS FIRST. Nothing heavy starts until the splash has been
 *   on screen for a frame, so the player gets feedback before the work.
 * - The build is time-sliced (`ZoneMode.create`), so the bar keeps moving.
 * - The scene NEVER builds its own copy. `GameScene` waits on `adoptBootMode`
 *   for the prepared mode; a second "just in case" build would double the
 *   load on exactly the slow devices it was meant to protect.
 */

export const input = gameInput()
// From here until `adoptBootMode`, the first scene is the loader's to show.
bootStarting()
// The HUD knows which hand is on the controls from its first frame (a phone's
// stick must be there to grab before the first step of the simulation runs).
hud.device = input.device

/**
 * Compile a scene's shader programs off the critical frame. `compileAsync`
 * waits for the GPU asynchronously, but first derives the parameters and
 * cache key of EVERY material and assembles every new program's source, all
 * synchronously — one long task on a throttled CPU. So programs are created
 * one material at a time (sliced; the GPU still compiles them in parallel),
 * and readiness is polled directly rather than through a final `compileAsync`,
 * which would re-derive everything in one task again.
 */
export const precompile = async (mode: GameMode, onProgress: (f01: number) => void = () => {}, slice: Slice = createSlicer(12)): Promise<void> => {
  try {
    const renderer = getRenderer()
    const seen = new Set<string>()
    const reps: Object3D[] = []
    mode.scene.traverse((o) => {
      const mat = (o as Mesh).material as Material | Material[] | undefined
      if (!mat) return
      // One representative per (material program, kind of object): a skinned
      // mesh and an instanced mesh need different programs of the same material.
      const kind = (o as { isSkinnedMesh?: boolean }).isSkinnedMesh ? 's' : (o as { isInstancedMesh?: boolean }).isInstancedMesh ? 'i' : 'm'
      // A custom shader is its own program: two ShaderMaterials with different
      // shaders must not share a representative (the rings, bars, previews and
      // water were compiled on the frame that first showed them).
      const shader = (m: Material): string => {
        const s = m as Material & { vertexShader?: string; fragmentShader?: string }
        return s.vertexShader ? `${s.vertexShader.length}:${s.fragmentShader?.length ?? 0}` : ''
      }
      const key = kind + (Array.isArray(mat) ? mat : [mat]).map(m => m.type + shader(m) + (m.transparent ? 't' : '') + Object.keys(m.defines ?? {}).join()).join()
      if (seen.has(key)) return
      seen.add(key)
      reps.push(o)
    })
    const pending = new Set<Material>()
    // `compile` walks only what is visible: something hidden until its moment
    // would compile on its first draw, mid-play. Shown for the call, with its
    // hidden ancestors, then put back.
    const hidden: Object3D[] = []
    for (let i = 0; i < reps.length; i++) {
      hidden.length = 0
      for (let o: Object3D | null = reps[i]!; o; o = o.parent) if (!o.visible) { hidden.push(o); o.visible = true }
      try {
        for (const m of renderer.compile(reps[i]!, mode.camera, mode.scene)) pending.add(m)
      } finally {
        for (const o of hidden) o.visible = false
      }
      onProgress(((i + 1) / reps.length) * 0.8)
      await slice()
    }
    // KHR_parallel_shader_compile: poll completion without blocking.
    const started = performance.now()
    await new Promise<void>((resolve) => {
      const check = () => {
        for (const m of pending) {
          const prog = (renderer.properties.get(m) as { currentProgram?: { isReady(): boolean } }).currentProgram
          if (!prog || prog.isReady()) pending.delete(m)
        }
        // Capped: a driver that never reports completion must not hold the boot.
        if (pending.size === 0 || performance.now() - started > 8000) resolve()
        else setTimeout(check, 16)
      }
      check()
    })
    onProgress(1)
  } catch (e) {
    console.warn('[boot] shader precompile failed (will compile on first draw)', e)
  }
}
setPrecompile(precompile)

let prepared: GameMode | null = null
let primed: Promise<void> | null = null

/** When the preparing last got a step further. */
let primeStep = 0

export const primeGame = (report: (p01: number) => void): Promise<void> => {
  if (primed) return primed
  const onProgress = (p01: number): void => { primeStep = performance.now(); report(p01) }
  primed = (async () => {
    // The loader is on screen before any of the work below starts.
    await afterPaint()
    // Boot milestones as User Timing marks: free, and they line up in the
    // DevTools Performance panel (and `scripts/boot-timeline.mjs`).
    performance.mark('boot:prime-start')
    initProfile()
    installSynth()
    // The recorded sounds of the first minute (only those that exist; see game/assets/overrides.ts): the film's drake for a new player.
    void loadSfx(startSounds(profile.hero.active))
    if (isFreshProfile()) void loadBossSfx(FILM_BOSS_SOUNDS)
    onProgress(0.03)
    await yieldToBrowser()
    // The first number formatter costs ~0.15 s at 4× CPU (ICU data); the HUD
    // would otherwise build it inside the task that mounts it.
    fmt(0)
    await yieldToBrowser()
    // Booting into a town: its simulation and its people's conversations
    // (lazy chunks, D149) download now, beside the renderer's start-up, not
    // after the build has asked for them.
    if (bootNode() in TOWNS) { void loadTownSim().catch(() => {}); void loadTalk().catch(() => {}) }
    getRenderer()
    onProgress(0.07)
    await loadTextureOverrides()
    bakeTextures()
    // The first scene's painted images (HUD glyphs, portrait, skills) load and
    // decode while the place builds: the network is idle then. After the
    // ground's texture, which the build needs and which they would queue behind
    // (`assets/preload.ts`).
    // (A new player's film shows none of them: they come with the start picture, `assets/startArt.ts`.)
    const art = artHeld.value ? withStartArt(() => { void awaitCritical() }) : awaitCritical()
    onProgress(0.1)
    await yieldToBrowser()
    performance.mark('boot:build-start')
    const mode = await createBootMode((p) => onProgress(0.1 + p * 0.9))
    // The HUD mounts behind the splash; the splash leaves once its art is in.
    await art
    performance.mark('boot:built')
    await yieldToBrowser()
    onProgress(1)
    prepared = mode
    performance.mark('boot:primed')
  })()
  return primed
}

/** Hand the pre-built first mode to the scene (once). */
export const takePreparedMode = (): GameMode | null => {
  const m = prepared
  prepared = null
  return m
}

/** The scene builds its own copy once the preparing has not got a step further for this long. */
const ADOPT_STALL_MS = 20000

/**
 * The first scene for `GameScene`: the loader's prepared mode, once priming
 * has finished (starting it if nothing has). A prime that hangs ends in a direct
 * build rather than a black screen forever; one that is only slow is waited for
 * (a computer without a graphics chip took 27 s: the old cap of 20 s in all had
 * it build the whole level a second time on top).
 */
export const adoptBootMode = async (): Promise<GameMode> => {
  const p = primed ?? primeGame(() => {})
  const hang = stalled(() => primeStep, ADOPT_STALL_MS)
  await Promise.race([p.catch((e) => console.error('[boot] priming failed', e)), hang.done])
  hang.stop()
  const m = takePreparedMode()
  performance.mark(m ? 'boot:adopted' : 'boot:fallback-build')
  try {
    if (m) return m
    initProfile()
    return await createBootMode()
  } finally {
    bootAdopted()
  }
}

/** The live zone / town, if one is up (HUD components read it). */
export const currentZone = (): ZoneMode | null => (app.mode instanceof ZoneMode ? app.mode : null)
