<template lang="pug">
  div.rise(v-if="on" :key="on.id" ref="root" aria-hidden="true" data-level-up)
    div.rise__at(ref="at")
      span.rise__rays
      span.rise__shield
        span.rise__n {{ on.level }}
      span.rise__words {{ t('toast.levelUp', { level: on.level }) }}
</template>

<script setup lang="ts">
/**
 * ─── A level gained: over the hero's head, and into his bars ─────────────────
 *
 * With the light round him in the world (`gfx/levelUpFx.ts`): the winged shield with his new level springs up over his head on a
 * turning sunburst, its words on a ribbon. Then hearts and mana crystals fly out of it to the heart and the crystal in front of his
 * two bars, which fill up with them (`HeroFrame.vue`): the eye is led from the hero to the corner, so nobody misses that he is whole
 * again (owner, 2026-12-27). They are the bars' own signs, not balls of light: as red and blue balls they were taken for coins (owner,
 * 2026-12-29). The objective badge steps aside meanwhile (`hud.riseOn`).
 * Transforms and opacity only; under reduced motion the shield fades in and out and nothing flies.
 */
import { nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { addHudTicker, hud } from '@/game/state/hud'
import { currentZone } from '@/game/boot'
import { prefersReducedMotion } from '@/components/game/fx'
import { RISE_END, RISE_FLY_AT, RISE_LAND_AT } from './levelUpBeat'

const { t } = useI18n()
const on = ref<typeof hud.rise>(null)
const root = ref<HTMLElement | null>(null)
const at = ref<HTMLElement | null>(null)
const timers: number[] = []
const p = { x: 0, y: 0 }
let stopTicker: (() => void) | null = null

/** The shield stays over his head, and on the screen. */
const follow = (): void => {
  const el = at.value
  const zone = currentZone()
  const hero = zone?.sim?.hero?.unit
  if (!on.value || !el || !zone || !hero || !zone.project(hero.x, hero.h + 0.75, hero.z, p)) return
  const h = el.offsetHeight
  el.style.transform = `translate(${p.x.toFixed(1)}px, ${Math.max(h + 6, p.y).toFixed(1)}px)`
}

/** The bars' own signs (`FBar`'s cap), for the look without paintings; the guild's stylesheet lays its painted ones over the same box. */
const SIGN = {
  life: 'M12 21.500C3.300 15.200 2.100 10.100 4.500 7.200c2.200-2.700 6-2 7.500 1.100 1.500-3.100 5.300-3.800 7.500-1.100 2.400 2.900 1.200 8-7.500 14.300z',
  mana: 'M12 1.800 18.400 9 15.600 19.600 12 22.200 8.400 19.600 5.600 9z'
}

/** Hearts or crystals out of the shield to the sign in front of a bar, on a bow, one after the other. */
const stream = (to: Element | null, kind: keyof typeof SIGN, side: number): void => {
  const host = root.value
  const from = at.value?.querySelector('.rise__shield')?.getBoundingClientRect()
  const goal = to?.getBoundingClientRect()
  if (!host || !from || !goal || goal.width === 0) return
  const box = host.getBoundingClientRect()
  const x0 = from.left + from.width / 2 - box.left
  const y0 = from.top + from.height / 2 - box.top
  // The sign stands just before the bar's left end.
  const x1 = goal.left - box.left - goal.height * 0.5
  const y1 = goal.top - box.top + goal.height / 2
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2 + side
    const out = from.width * (0.55 + (i % 3) * 0.16)
    const mx = x0 + (x1 - x0) * 0.45 + Math.cos(a) * 26
    const my = y0 + (y1 - y0) * 0.45 + side * (50 + (i % 4) * 22)
    const el = document.createElement('i')
    el.className = `rise__light is-${kind}`
    el.innerHTML = `<svg viewBox="0 0 24 24"><path d="${SIGN[kind]}"/></svg>`
    host.appendChild(el)
    const s = 0.8 + (i % 3) * 0.22
    el.animate([
      { transform: `translate(${x0}px, ${y0}px) scale(0.2)`, opacity: 0 },
      { transform: `translate(${x0 + Math.cos(a) * out}px, ${y0 + Math.sin(a) * out}px) scale(${s * 1.3})`, opacity: 1, offset: 0.26, easing: 'ease-in' },
      { transform: `translate(${mx}px, ${my}px) scale(${s})`, opacity: 1, offset: 0.68, easing: 'ease-in' },
      { transform: `translate(${x1}px, ${y1}px) scale(${s * 0.8})`, opacity: 1 }
    ], { duration: RISE_LAND_AT - RISE_FLY_AT, delay: i * 46, fill: 'both' }).onfinish = () => el.remove()
  }
}

watch(() => hud.rise?.id, () => {
  if (!hud.rise) return
  for (const x of timers) window.clearTimeout(x)
  timers.length = 0
  on.value = { ...hud.rise }
  hud.riseOn = true
  void nextTick(follow)
  timers.push(window.setTimeout(() => { on.value = null; hud.riseOn = false }, RISE_END))
  if (prefersReducedMotion() || typeof document.body.animate !== 'function') return
  timers.push(window.setTimeout(() => {
    stream(document.querySelector('.hero-frame__hp'), 'life', -1)
    stream(document.querySelector('.hero-frame__mana'), 'mana', 1)
  }, RISE_FLY_AT))
})
onMounted(() => { stopTicker = addHudTicker(follow) })
onUnmounted(() => { hud.riseOn = false; stopTicker?.(); for (const x of timers) window.clearTimeout(x) })
</script>

<style scoped lang="sass">
@use '@/assets/css/cel'

.rise
  position: absolute
  inset: 0
  z-index: 6
  overflow: hidden
  pointer-events: none
  font-family: var(--font-ui)
.rise__at
  --s: clamp(5.4rem, 25vmin, 10rem)
  position: absolute
  left: 0
  top: 0
  width: 0
  height: calc(var(--s) * 1.25)
  margin-top: calc(var(--s) * -1.25)
  will-change: transform
.rise__rays, .rise__shield, .rise__words
  position: absolute
  left: 0
// The sunburst behind it: flat rays, fading outward, turning.
.rise__rays
  width: calc(var(--s) * 2.7)
  height: calc(var(--s) * 2.7)
  left: calc(var(--s) * -1.35)
  top: calc(var(--s) * -0.85)
  background: repeating-conic-gradient(rgba(255, 214, 92, 0.85) 0 9deg, transparent 9deg 22.5deg)
  -webkit-mask-image: radial-gradient(closest-side, black 30%, transparent 96%)
  mask-image: radial-gradient(closest-side, black 30%, transparent 96%)
  animation: rise-rays 2800ms linear both
.rise__shield
  width: var(--s)
  height: var(--s)
  left: calc(var(--s) * -0.5)
  display: grid
  place-items: center
  background: linear-gradient(180deg, var(--bc-gold-hi) 0 48%, var(--bc-gold) 48% 100%)
  clip-path: polygon(50% 0, 61% 14%, 78% 7%, 80% 25%, 97% 28%, 88% 44%, 100% 57%, 84% 65%, 87% 83%, 69% 81%, 62% 98%, 50% 85%, 38% 98%, 31% 81%, 13% 83%, 16% 65%, 0 57%, 12% 44%, 3% 28%, 20% 25%, 22% 7%, 39% 14%)
  animation: rise-pop 2800ms both
.rise__n
  +cel.label
  color: var(--bc-text)
  font-size: calc(var(--s) * 0.42)
  line-height: 1
.rise__words
  bottom: 0
  width: max-content
  translate: -50% 0
  padding: 0.2em 1.1em
  border: var(--bc-ol) solid var(--bc-ink)
  border-radius: var(--bc-r-pill)
  background: linear-gradient(180deg, var(--bc-red-hi) 0 46%, var(--bc-red) 46% 100%)
  +cel.label
  color: var(--bc-text)
  font-size: calc(var(--s) * 0.17)
  line-height: 1.15
  white-space: nowrap
  animation: rise-words 2800ms both
// A heart, a mana crystal: the sign in front of the bar it flies to.
:deep(.rise__light)
  position: absolute
  --b: clamp(1.4rem, 5.6vmin, 2.2rem)
  left: calc(var(--b) * -0.5)
  top: calc(var(--b) * -0.5)
  width: var(--b)
  height: var(--b)
  opacity: 0
  will-change: transform, opacity
  svg
    display: block
    width: 100%
    height: 100%
    overflow: visible
  path
    fill: var(--l)
    stroke: var(--bc-ink)
    stroke-width: 2.4
    stroke-linejoin: round
    paint-order: stroke
  &.is-life
    --l: var(--bc-red)
  &.is-mana
    --l: var(--bc-blue)

@keyframes rise-pop
  0%
    transform: translateY(70%) scale(0.1) rotate(-14deg)
    opacity: 0
    animation-timing-function: cubic-bezier(0.2, 0.9, 0.3, 1)
  9%
    transform: translateY(-6%) scale(1.42) rotate(5deg)
    opacity: 1
  15%
    transform: translateY(0) scale(0.92) rotate(-2deg)
  20%, 24%
    transform: none
  // It gives: a squeeze as they leave it.
  28%
    transform: scale(1.16, 0.88)
  34%, 82%
    transform: none
    opacity: 1
  100%
    transform: translateY(-34%) scale(0.86)
    opacity: 0
@keyframes rise-words
  0%, 7%
    transform: scale(0, 1)
    opacity: 0
    animation-timing-function: cubic-bezier(0.2, 1.3, 0.4, 1)
  17%, 82%
    transform: none
    opacity: 1
  100%
    transform: translateY(-60%)
    opacity: 0
@keyframes rise-rays
  0%
    transform: scale(0.1) rotate(0deg)
    opacity: 0
  12%
    transform: scale(1.15) rotate(14deg)
    opacity: 1
  70%
    transform: scale(1) rotate(70deg)
    opacity: 0.9
  100%
    transform: scale(1.25) rotate(100deg)
    opacity: 0
@keyframes rise-still
  0%, 100%
    opacity: 0
  12%, 85%
    opacity: 1
@media (prefers-reduced-motion: reduce)
  .rise__rays, .rise__shield, .rise__words
    animation-name: rise-still
</style>
