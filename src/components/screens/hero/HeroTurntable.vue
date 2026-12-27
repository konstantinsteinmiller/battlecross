<template lang="pug">
  div.turntable(ref="host" :class="{ 'is-grabbed': grabbed }" @pointerdown="onDown")
</template>

<script setup lang="ts">
/**
 * ─── The hero on a turntable (D39) ───────────────────────────────────────────
 *
 * The paper-doll's centre: the hero's own 3D rig — built by the game's rig
 * factory from the gear he wears (`heroLook`), animated by the game's own
 * idle — turning slowly on a small renderer of its own. A drag turns him by
 * hand. With the sculpted cast on (`VITE_APP_HD_MODELS`) he is the high-poly one:
 * this is the one place he is looked at closely. What is put on in a socket shows on him at once (the rig is rebuilt
 * when the look changes) and he squashes and springs as it lands.
 *
 * It is a guest on the device: a few hundred pixels, at most 1.5× density,
 * 30 frames a second, nothing drawn while the tab is hidden, and the whole
 * renderer and its context are released when the page closes. `emit('fail')`
 * hands over to the drawn portrait: no WebGL to spare, or a lost context.
 */
import { onMounted, onUnmounted, ref, watch } from 'vue'
import { Box3, PerspectiveCamera, Scene, SRGBColorSpace, WebGLRenderer } from 'three'
import { setCelViewLight, updateCelFrame } from '@/game/gfx/cel'
import { makeBlobShadow } from '@/game/gfx/markers'
import { disposeRigView, makeRigView, type RigDresser, type RigView } from '@/game/gfx/rigs'
import { hdModels } from '@/game/gfx/sculpt/flag'
import { animate, squash } from '@/game/gfx/rigs/anim'
import { groundAt } from '@/game/gfx/ground'
import { heroLook, lookKey } from '@/game/gfx/rigs/looks'
import type { Unit } from '@/game/sim/types'
import { profile } from '@/game/state/profile'
import { newAction } from '@/game/sim/world'
import { SKILL_BY_ID } from '@/game/data/skills'
import { prefersReducedMotion } from '@/components/game/fx'

const emit = defineEmits<{ (e: 'fail'): void }>()
const host = ref<HTMLElement | null>(null)
const grabbed = ref(false)

/** A unit for the rig to read: a hero standing still, facing the camera. */
const standIn = (): Unit => ({
  id: 1, kind: 'hero', team: 0, rank: 'hero', level: 1, x: 0, z: 0, px: 0, pz: 0, vx: 0, vz: 0, facing: 0, r: 0.45, h: 1.45,
  hp: 10, mana: 0, shield: 0, shieldT: 0, alive: true, deadT: 0,
  s: { atkStyle: 'melee', atkHeavy: false, dual: 0, maxHp: 10 } as Unit['s'],
  statuses: [], targetId: 0, hasGoal: false, goalX: 0, goalZ: 0, path: [], pathI: 0, repathT: 0, attackCd: 0, action: null,
  cds: [], ai: 'idle', aiT: 0, homeX: 0, homeZ: 0, group: -1, awake: true, ownerId: 0, life: -1, kx: 0, kz: 0,
  anim: 'idle', animT: 1, animStyle: 0, flinch: 0, swings: 0, phase: 1, icd: {}
} as unknown as Unit)

let renderer: WebGLRenderer | null = null
let scene: Scene | null = null
let camera: PerspectiveCamera | null = null
let view: RigView | null = null
let unit: Unit | null = null
let raf = 0
let last = 0
let time = 0
/** Where he faces, and how fast he is turning by himself (radians a second). */
let yaw = -0.35
let spin = 0.45
let idleAt = 0
/** What of him is to be framed, measured on the rig as built (so a tall helmet,
 *  a hat or a plume is inside it): his height, and how far he reaches round. */
let fitTop = 1.5
let fitReach = 0.5
const box = new Box3()

const FRAME = 1 / 30
/** The canvas is this much wider than his box, he himself as large as before: a sword held out is not cut off at the edge (owner, 2026-12-27). */
const SPILL = 1.7
/** What puts the high-poly sculpt on him; null: he is drawn. */
let dresser: RigDresser | null = null
/** How long the page waits for his models (ms) before it shows the drawn hero, who changes once they are there. */
const MODEL_WAIT_MS = 1500
const sculpt = async (): Promise<void> => {
  const l = await import('@/game/gfx/sculpt/live')
  const c = await l.loadHeroCast()
  if (c) dresser = l.makeDresser(c)
}

/**
 * Proof that he is really on screen. Some GPU / driver pairs give a second
 * WebGL context that draws nothing and raises no error (an empty panel on
 * the owner's machine). Right after a frame — in the same task, so the
 * drawing buffer is still there — the canvas is read back; if a few frames in
 * a row came out empty, the drawn portrait takes over.
 */
let checks = 0
let blanks = 0
const MAX_CHECKS = 6
const isBlank = (): boolean => {
  if (!renderer) return true
  const gl = renderer.getContext()
  const w = gl.drawingBufferWidth
  const h = gl.drawingBufferHeight
  if (w < 2 || h < 2) return true
  // A cross through the middle, where he stands, is plenty: 2 lines of pixels.
  const row = new Uint8Array(w * 4)
  const col = new Uint8Array(h * 4)
  gl.readPixels(0, Math.floor(h * 0.45), w, 1, gl.RGBA, gl.UNSIGNED_BYTE, row)
  gl.readPixels(Math.floor(w / 2), 0, 1, h, gl.RGBA, gl.UNSIGNED_BYTE, col)
  for (let i = 3; i < row.length; i += 4) if (row[i]! > 8) return false
  for (let i = 3; i < col.length; i += 4) if (col[i]! > 8) return false
  return true
}
const verify = (): boolean => {
  if (checks >= MAX_CHECKS) return true
  checks++
  if (!isBlank()) { checks = MAX_CHECKS; return true }
  if (++blanks >= 3) {
    if (import.meta.env.DEV) console.debug('[turntable] the 3D figure drew nothing: showing the portrait instead')
    stop()
    emit('fail')
    return false
  }
  return true
}

/**
 * One step of his standing. The game's `animate` puts a body on the ground of the place that is loaded (`groundAt`), and the
 * figure here stands at the world's (0, 0): on a level whose ground is high there he floated above his plinth, and where it is
 * low he sank out of his frame, "hidden behind" the numbers under it (owner, 2026-12-15; the first level's hand-laid ground is
 * 0.8 m up at that corner). The turntable has a floor of its own, at zero: the place's height is taken out again.
 */
const pose = (v: RigView, u: Unit, t: number, dt: number): void => {
  animate(v, u, 0, 0, t, dt)
  v.rig.root.position.y -= groundAt(0, 0)
}

const measure = (v: RigView): void => {
  v.rig.root.updateMatrixWorld(true)
  box.setFromObject(v.rig.root)
  if (box.isEmpty()) return
  fitTop = Math.max(1.2, box.max.y)
  fitReach = Math.hypot(Math.max(-box.min.x, box.max.x), Math.max(-box.min.z, box.max.z))
}

const build = (): void => {
  if (!scene) return
  if (view) { scene.remove(view.rig.root); disposeRigView(view) }
  unit = standIn()
  unit.facing = yaw
  view = makeRigView(unit, heroLook(profile.inv.equipped, profile.hero.gender), dresser)
  view.yaw = yaw
  scene.add(view.rig.root)
  // A breath of standing first, so the springs are settled when he appears.
  for (let i = 0; i < 20; i++) pose(view, unit, i / 60, 1 / 60)
  measure(view)
}

const draw = (): void => {
  const el = host.value
  if (!renderer || !scene || !camera || !el) return
  const w = Math.max(1, Math.round(el.clientWidth * SPILL))
  const h = Math.max(1, el.clientHeight)
  const c = renderer.domElement
  // The screen's own ratio: a small canvas, and soft at less (question 43).
  const dpr = window.devicePixelRatio || 1
  if (c.width !== Math.round(w * dpr) || c.height !== Math.round(h * dpr)) {
    renderer.setPixelRatio(dpr)
    renderer.setSize(w, h, false)
  }
  // Frame the whole figure, the top of his headgear to his feet, with a
  // margin all round and room for a weapon held out as he turns; centred in
  // the canvas, looking down on him a little.
  camera.aspect = w / h
  const tan = Math.tan((camera.fov * Math.PI) / 360)
  const high = fitTop * 1.22
  const wide = Math.min(1.25, Math.max(0.95, fitReach * 2))
  const dist = Math.max(high / (2 * tan), wide * SPILL / (2 * tan * camera.aspect))
  const aim = fitTop * 0.5 - 0.02
  camera.position.set(0, aim + dist * 0.12, dist)
  camera.lookAt(0, aim, 0)
  camera.updateProjectionMatrix()
  camera.updateMatrixWorld()
  updateCelFrame(camera, dist)
  // Lit from the upper left and a little in front: the side turned away
  // falls into the cel shadow, so the armour has a form.
  setCelViewLight(-0.62, 0.62, 0.45)
  renderer.render(scene, camera)
  verify()
}

const tick = (now: number): void => {
  raf = requestAnimationFrame(tick)
  if (document.hidden || !view || !unit) return
  const dt = Math.min(0.1, (now - last) / 1000)
  if (dt < FRAME - 0.002) return
  last = now
  time += dt
  if (!grabbed.value && now > idleAt && !prefersReducedMotion()) yaw += spin * dt
  unit.facing = yaw
  // A cast the window asked for (`cast`): the sim does not step here, so its clock is kept by hand.
  if (unit.action) unit.action.t += dt
  pose(view, unit, time, dt)
  draw()
}

// ── Turned by hand ───────────────────────────────────────────────────────────
let px = 0
const onMove = (e: PointerEvent): void => {
  yaw += (e.clientX - px) * 0.012
  px = e.clientX
}
const onUp = (): void => {
  grabbed.value = false
  // He keeps still a moment where he was left, then turns on by himself.
  idleAt = performance.now() + 2500
  window.removeEventListener('pointermove', onMove)
  window.removeEventListener('pointerup', onUp)
  window.removeEventListener('pointercancel', onUp)
}
const onDown = (e: PointerEvent): void => {
  if (e.pointerType === 'mouse' && e.button !== 0) return
  grabbed.value = true
  px = e.clientX
  window.addEventListener('pointermove', onMove)
  window.addEventListener('pointerup', onUp)
  window.addEventListener('pointercancel', onUp)
}

const onLost = (e: Event): void => {
  e.preventDefault()
  stop()
  emit('fail')
}

const stop = (): void => {
  cancelAnimationFrame(raf)
  raf = 0
  onUp()
  if (view && scene) { scene.remove(view.rig.root); disposeRigView(view) }
  view = null
  if (renderer) {
    renderer.domElement.removeEventListener('webglcontextlost', onLost)
    renderer.dispose()
    renderer.forceContextLoss()
    renderer.domElement.remove()
  }
  renderer = null
  scene = null
  camera = null
}

const start = (): void => {
  try {
    build()
  } catch (e) {
    console.warn('[turntable] the hero rig could not be built', e)
    stop()
    emit('fail')
    return
  }
  draw()
  raf = requestAnimationFrame(tick)
}
const rebuild = (): void => { try { build() } catch { /* the old rig stays */ } }

onMounted(() => {
  const el = host.value
  if (!el) return
  try {
    renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' })
  } catch {
    renderer = null
  }
  if (!renderer || !renderer.getContext()) { emit('fail'); return }
  renderer.outputColorSpace = SRGBColorSpace
  renderer.setClearColor(0x000000, 0)
  renderer.domElement.style.cssText = `display:block;position:absolute;top:0;left:${(1 - SPILL) * 50}%;width:${SPILL * 100}%;max-width:none;height:100%;touch-action:none;pointer-events:none`
  renderer.domElement.addEventListener('webglcontextlost', onLost)
  el.appendChild(renderer.domElement)
  scene = new Scene()
  camera = new PerspectiveCamera(26, 1, 0.1, 40)
  scene.add(makeBlobShadow(0.5))
  if (!hdModels()) { start(); return }
  const models = sculpt().catch(() => {})
  void Promise.race([models, new Promise((r) => { window.setTimeout(r, MODEL_WAIT_MS) })]).then(() => {
    if (!scene) return
    const late = !dresser
    start()
    // They came after all: he changes into them.
    if (late) void models.then(() => { if (scene && dresser) rebuild() })
  })
})
onUnmounted(stop)

// New gear, or the other hero picked on the character page: a new rig (built
// from the same look the fight would use).
watch(() => lookKey(heroLook(profile.inv.equipped, profile.hero.gender)), () => { if (view) rebuild() })

/** Something was put on: he squashes and springs back. */
let castTimer = 0
/** The hero casts a skill once (a pose: the family of cast it reads as, no effect), for the pick window's preview (#181). */
const cast = (id: string): void => {
  const u = unit
  const def = SKILL_BY_ID[id]
  if (!u || !def) return
  u.action = newAction(u, id, 0.45, 0.75, 0, Math.sin(yaw) * 3, Math.cos(yaw) * 3)
  u.anim = 'cast'
  u.animT = 0
  u.animStyle = def.target === 'self' ? 2 : def.range <= 3 ? 0 : 1
  window.clearTimeout(castTimer)
  castTimer = window.setTimeout(() => { if (unit) { unit.action = null; unit.anim = 'idle' } }, 1800)
}
onUnmounted(() => window.clearTimeout(castTimer))
defineExpose({ react: (): void => { if (view) squash(view, 0.28) }, cast })
</script>

<style scoped lang="sass">
.turntable
  position: relative
  width: 100%
  height: 100%
  cursor: grab
  touch-action: none
  &.is-grabbed
    cursor: grabbing
</style>
