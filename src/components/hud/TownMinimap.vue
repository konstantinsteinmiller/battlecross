<template lang="pug">
  div.mini(v-if="dots.length" role="group" :aria-label="t('hud.minimap')" :style="{ '--ratio': ratio }" data-town-minimap @click="openTownMap")
    //- The bare layout of the town: its houses and walls, drawn once from the sim's grid.
    canvas.mini__map(ref="canvasEl" aria-hidden="true")
    span.mini__dot(
      v-for="d in dots"
      :key="d.id"
      aria-hidden="true"
      :class="[`mini__dot--${d.kind}`, { 'has-skill': !!d.skill }]"
      :style="{ left: `${d.x}%`, top: `${d.y}%`, '--c': d.color }"
    )
      //- A teacher wears the emblem of the class they teach.
      SkillIcon.mini__skill(v-if="d.skill" :id="d.skill")
      GameIcon(v-else :name="d.icon")
    i.mini__hero(ref="heroEl" aria-hidden="true")
    //- The map opens fullscreen (#244): the corner icon is the button, a tap anywhere on the map does the same.
    button.mini__expand(type="button" :aria-label="t('hud.minimapOpen')" :title="t('hud.minimapOpen')" @click.stop="openTownMap")
      GameIcon(name="fullscreen")
</template>

<script setup lang="ts">
/**
 * A small map of the town (#167): the town's houses and walls, an icon where
 * each trader, smith, healer, alchemist and elder stands, and the emblem of
 * the class a teacher teaches (the class's first skill, in its colour), so the
 * right teacher is found at a glance. A dot is the hero. The layout is painted
 * once when the place changes; the icons are rebuilt when a conversation ends;
 * the hero's dot moves from the HUD ticker, never through Vue. A tap on it, or
 * on the icon in its corner, opens the fullscreen map (`TownMapFull`, #244).
 */
import { nextTick, onMounted, onUnmounted, ref, shallowRef, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { addHudTicker } from '@/game/state/hud'
import { openTownMap } from '@/game/state/townMap'
import { flow } from '@/game/flow'
import { currentZone } from '@/game/boot'
import { CELL } from '@/game/sim/grid'
import GameIcon from '@/components/icons/GameIcon.vue'
import SkillIcon from '@/components/art/SkillIcon.vue'
import { paintTown, townDots, type Dot } from './townMapPaint'

const { t } = useI18n()

const dots = shallowRef<Dot[]>([])
const ratio = ref(1)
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
    const g = zone.sim.grid
    ratio.value = g.h / g.w
  }
  dots.value = townDots(zone)
  if (placeChanged) void nextTick(paint)
}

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
    const g = zone.sim.grid
    el.style.left = `${(100 * hero.x) / (g.w * CELL)}%`
    el.style.top = `${(100 * hero.z) / (g.h * CELL)}%`
  })
})
onUnmounted(() => { remove?.(); window.removeEventListener('resize', onResize); clearTimeout(repaint) })
watch(() => [flow.talk, flow.modal], ([talking, modal]) => { if (!talking && !modal) rebuild() })
</script>

<style scoped lang="sass">
.mini
  --size: clamp(98px, 30vmin, 188px)
  // Icons are a fixed size (never a share of the map's width and height, which stretched them on a wide town).
  --dot: clamp(11px, calc(var(--size) * 0.1), 22px)
  position: relative
  box-sizing: border-box
  width: var(--size)
  height: calc(var(--size) * var(--ratio, 1))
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
  overflow: hidden
// A phone gives the map 30% less of its screen (#243).
.hud--touch .mini
  --size: clamp(69px, 21vmin, 132px)
  --dot: clamp(10px, calc(var(--size) * 0.13), 16px)
.mini__map
  position: absolute
  inset: 0
  width: 100%
  height: 100%
.mini__dot
  position: absolute
  display: grid
  place-items: center
  width: var(--dot)
  height: var(--dot)
  transform: translate(-50%, -50%)
  border: 1.5px solid var(--bc-ink)
  border-radius: 50%
  background: var(--bc-blue)
  color: var(--bc-paper-hi)
  > :deep(svg), > :deep(img)
    width: 68%
    height: 68%
  // A teacher: the class's emblem fills the whole dot, in the class's colour.
  &.has-skill
    width: calc(var(--dot) * 1.15)
    height: calc(var(--dot) * 1.15)
    border-color: var(--c)
    background: var(--c)
    > :deep(*)
      width: 100%
      height: 100%
.mini__dot--quest
  background: var(--bc-gold)
  color: var(--bc-ink)
.mini__dot--healer
  background: var(--bc-red)
.mini__dot--alchemist
  background: var(--bc-green)
.mini__dot--gambler
  background: var(--bc-gold-deep)
.mini__hero
  position: absolute
  width: calc(var(--dot) * 0.55)
  height: calc(var(--dot) * 0.55)
  transform: translate(-50%, -50%)
  border: 1.5px solid var(--bc-ink)
  border-radius: 50%
  background: var(--bc-green)
  box-shadow: 0 0 0 2px var(--bc-paper-hi), 0 0 0 3.5px var(--bc-ink)
// The corner icon: the button for a keyboard, a reader and a mouse; small, so it hides little of the map.
.mini__expand
  position: absolute
  top: 0
  right: 0
  display: grid
  place-items: center
  width: calc(var(--dot) * 1.5)
  height: calc(var(--dot) * 1.5)
  min-width: 20px
  min-height: 20px
  margin: 0
  padding: 3px
  border: 0
  border-bottom-left-radius: var(--bc-r-sm, 6px)
  background: rgba(var(--bc-ink-rgb), 0.78)
  color: var(--bc-paper-hi)
  cursor: pointer
  > :deep(svg), > :deep(img)
    width: 100%
    height: 100%
  &:focus-visible
    outline: 2px solid var(--bc-gold)
    outline-offset: -2px
</style>
