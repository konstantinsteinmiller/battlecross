<template lang="pug">
  div.mini(v-if="dots.length || ways.length" :class="{ 'is-behind': townMap.open }" role="group" :aria-label="t('hud.minimap')" :style="{ '--ratio': ratio, '--wide': wide, '--crowd': crowd }" data-town-minimap @click="openTownMap")
    //- The town itself, seen from above.
    canvas.mini__map(ref="canvasEl" aria-hidden="true")
    TownPin.mini__pin.mini__pin--out(v-for="(e, i) in ways" :key="`out${i}`" kind="exit" :turn="e.turn" :goal="goal === 'out'" :style="{ left: `${e.x}%`, top: `${e.y}%` }" aria-hidden="true")
    TownPin.mini__pin(
      v-for="d in dots"
      :key="d.id"
      :kind="d.kind"
      :icon="d.icon"
      :cls="d.cls"
      :goal="goal === d.id"
      :style="{ left: `${d.x}%`, top: `${d.y}%` }"
      aria-hidden="true"
    )
    span.mini__pin.mini__hero(ref="heroEl" aria-hidden="true")
      TownPin(kind="hero")
    //- The map opens fullscreen (#244): the corner icon is the button, a tap anywhere on the map does the same.
    button.mini__expand(type="button" :aria-label="t('hud.minimapOpen')" :title="t('hud.minimapOpen')" @click.stop="openTownMap")
      GameIcon(name="fullscreen")
</template>

<script setup lang="ts">
/**
 * A small map of the town (#167, #292): the town itself seen from above, an icon where each trader, smith, healer, alchemist and
 * elder stands, the class's own emblem where its teacher stands, the ways out, and gold arcs round the goal of the moment. The
 * hero is an arrow that points where he faces. The picture is drawn when the place changes and when it has been taken; the icons
 * are rebuilt when a conversation ends; the hero's arrow moves from the HUD ticker, never through Vue. A tap on the map, or on the
 * icon in its corner, opens the fullscreen map (`TownMapFull`, #244).
 */
import { computed, nextTick, onMounted, onUnmounted, ref, shallowRef, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { addHudTicker } from '@/game/state/hud'
import { openTownMap, townMap, townShot } from '@/game/state/townMap'
import { flow } from '@/game/flow'
import { currentZone } from '@/game/boot'
import { framePoint, townFrame } from '@/game/gfx/townPicture'
import { onboard } from '@/game/coach/state'
import { seek } from '@/game/coach/seek'
import GameIcon from '@/components/icons/GameIcon.vue'
import TownPin from './TownPin.vue'
import { goalMark, paintTown, townDots, townWaysOut, type Dot, type WayOut } from './townMapPaint'

const { t } = useI18n()

const dots = shallowRef<Dot[]>([])
const ways = shallowRef<WayOut[]>([])
const goal = ref('')
const ratio = ref(1)
/** A wide town gets a wider map of the same area (never a taller one); a town full of people, smaller markers. */
const wide = computed(() => Math.max(1, Math.sqrt(1 / ratio.value)).toFixed(3))
const crowd = computed(() => Math.min(1, Math.sqrt(9 / Math.max(1, dots.value.length))).toFixed(3))
const heroEl = ref<HTMLElement | null>(null)
const canvasEl = ref<HTMLCanvasElement | null>(null)

const paint = (): void => {
  const zone = currentZone()
  const cv = canvasEl.value
  if (zone && cv) paintTown(cv, zone)
}

let seen: unknown = null
const rebuild = (): void => {
  const zone = currentZone()
  const placeChanged = zone !== seen
  seen = zone
  if (zone && zone.setup.kind === 'town') {
    const f = townFrame(zone.plan)
    ratio.value = f.d / f.w
  }
  dots.value = townDots(zone)
  ways.value = townWaysOut(zone)
  goal.value = goalMark(zone, onboard.goal, seek.npc)
  if (placeChanged) void nextTick(paint)
}

const at = { x: 0, y: 0 }
let remove: (() => void) | null = null
// The map is painted at its own size: a turned phone or a resized window paints it again.
let repaint = 0
const onResize = (): void => { clearTimeout(repaint); repaint = window.setTimeout(paint, 150) }
onMounted(() => {
  window.addEventListener('resize', onResize)
  rebuild()
  remove = addHudTicker(() => {
    const zone = currentZone()
    if (zone !== seen) rebuild()
    const hero = zone?.sim.hero?.unit
    const el = heroEl.value
    if (!zone || !hero || !el) return
    framePoint(townFrame(zone.plan), hero.x, hero.z, at)
    el.style.left = `${at.x}%`
    el.style.top = `${at.y}%`
    // (A heading of 0 looks south, down the map.)
    el.style.rotate = `${Math.PI - hero.facing}rad`
  })
})
onUnmounted(() => { remove?.(); window.removeEventListener('resize', onResize); clearTimeout(repaint) })
watch(() => [flow.talk, flow.modal], ([talking, modal]) => { if (!talking && !modal) rebuild() })
watch(() => [onboard.goal, seek.npc], () => { goal.value = goalMark(currentZone(), onboard.goal, seek.npc) })
// The town's picture has been taken: it takes the place of the painted cells.
watch(() => townShot.canvas, (cv) => { if (cv) paint() })
</script>

<style scoped lang="sass">
.mini
  --size: clamp(98px, 30vmin, 188px)
  // Icons are a fixed size (never a share of the map's width and height, which stretched them on a wide town).
  --dot: max(11px, calc(clamp(13px, var(--size) * 0.125, 24px) * var(--crowd, 1)))
  position: relative
  box-sizing: border-box
  width: calc(var(--size) * var(--wide, 1))
  height: calc(var(--size) * var(--wide, 1) * var(--ratio, 1))
  margin: calc(clamp(0.2rem, 1vmin, 0.5rem) * var(--hud-s, 1)) 0 0
  border: var(--bc-ol-thin) solid var(--bc-ink)
  border-radius: var(--bc-r-md, 10px)
  background: var(--bc-paper-lo)
  box-shadow: var(--bc-drop)
  color: var(--bc-paper-ink)
  // The root of the HUD takes no pointer; the map opts back in (a tap opens it fullscreen).
  pointer-events: auto
  cursor: zoom-in
  touch-action: manipulation
  -webkit-tap-highlight-color: transparent
// A phone gives the map 30% less of its screen (#243).
.hud--touch .mini
  --size: clamp(69px, 21vmin, 132px)
  --dot: max(10px, calc(clamp(13px, var(--size) * 0.16, 18px) * var(--crowd, 1)))
.mini__map
  position: absolute
  inset: 0
  width: 100%
  height: 100%
  // (Inside the frame's own line.)
  border-radius: calc(var(--bc-r-md, 10px) - var(--bc-ol-thin))
// (Two classes: the marker's own style fills its box.)
.mini .mini__pin
  position: absolute
  width: var(--dot)
  height: var(--dot)
  transform: translate(-50%, -50%)
  --pin-ink: 1.5px
  --pin-key: 1px
.mini .mini__pin--out
  width: calc(var(--dot) * 0.8)
  height: calc(var(--dot) * 0.8)
.mini .mini__hero
  width: calc(var(--dot) * 0.95)
  height: calc(var(--dot) * 0.95)
// Behind the fullscreen map nothing turns: every step would blur the window's backdrop anew.
.mini.is-behind :deep(.tpin__goal)
  animation: none
// The corner icon: the button for a keyboard, a reader and a mouse. It hangs outside the corner, so it hides nobody on the map.
.mini__expand
  position: absolute
  top: calc(var(--bc-ol-thin) * -1)
  left: calc(100% - 3px)
  display: grid
  place-items: center
  width: 24px
  height: 24px
  margin: 0
  padding: 3px
  border: 0
  border-radius: 0 var(--bc-r-sm, 6px) var(--bc-r-sm, 6px) 0
  background: var(--bc-ink)
  color: var(--bc-paper-hi)
  cursor: pointer
  > :deep(svg), > :deep(img)
    width: 100%
    height: 100%
  &:focus-visible
    outline: 2px solid var(--bc-gold)
    outline-offset: -2px
</style>
