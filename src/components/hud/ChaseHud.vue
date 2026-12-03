<template lang="pug">
  div.chase(v-if="v.active" data-chase-hud :class="{ 'is-cut': v.phase === 'cut', 'is-aboard': !v.foot }")
    //- The skip: only once half the bandits are down (top right, under the menu buttons, like every skip).
    Transition(name="chase-fade")
      div.chase__skip(v-if="v.skip && v.phase === 'play'")
        SkipButton(data-chase-skip @skip="skip")
    //- The opening: letterbox bars slide in, the title between them.
    div.chase__bar.chase__bar--top(aria-hidden="true")
    div.chase__bar.chase__bar--bottom(aria-hidden="true")
    Transition(name="chase-fade")
      div.chase__cut(v-if="v.phase === 'cut'")
        h2.chase__title {{ t('chase.title') }}
        div.chase__progress(aria-hidden="true")
          i(:style="{ transform: 'scaleX(' + v.cut01 + ')' }")
    //- The play: the bandits still standing (the leader the big one) and the mule's strength.
    template(v-if="v.phase === 'play'")
      div.chase__goal(role="status")
        span.chase__pips(:aria-label="t('chase.foes', { n: downCount, total: v.down.length })")
          span.chase__pip(v-for="(d, q) in v.down" :key="q" :class="{ 'is-down': d, 'is-leader': q === v.down.length - 1 }")
            //- A bandit's head in his red bandana; struck through once he is down.
            svg(viewBox="0 0 24 24" aria-hidden="true")
              circle.chase__face(cx="12" cy="13" r="7.2")
              path.chase__band(d="M4.6 11.2c2.2-3.6 12.6-3.6 14.8 0l.2 2.2H4.4z")
              path.chase__band(d="M19.2 12.4l3.4 1.8-3.2 1.2")
              path.chase__mask(d="M6.6 14.6h10.8v2.4c-3.2 2.6-7.6 2.6-10.8 0z")
              path.chase__cross(v-if="d" d="M5 5l14 14M19 5L5 19")
        span.chase__mule(:class="{ 'is-low': v.mule < 0.4, 'is-down': v.muleDown }")
          span.chase__mule-label {{ t('chase.mule') }}
          span.chase__mule-bar(aria-hidden="true")
            i(:style="{ transform: 'scaleX(' + v.mule + ')' }")
      Transition(name="chase-fade")
        p.chase__hint(v-if="hint" :key="hintKey" :class="{ 'is-urgent': v.hint === 'ground' }" aria-live="polite" data-chase-hint) {{ hint }}
      //- The bow's mark: a ring that pulses over the nearest bandit until one is tapped, then a red crosshair on him.
      div.chase__aim(v-if="v.aim" :class="{ 'is-locked': v.locked }" :style="{ left: v.aimX + 'px', top: v.aimY + 'px' }" aria-hidden="true" data-chase-aim)
        svg(viewBox="0 0 48 48")
          circle(cx="24" cy="24" r="17")
          path(v-if="v.locked" d="M24 2v10M24 36v10M2 24h10M36 24h10")
          path(v-else d="M24 9v6M24 33v6M9 24h6M33 24h6")
    //- The black: the "…later" card, and the fades to the woods.
    div.chase__veil(v-if="v.veil > 0" :style="{ opacity: v.veil }" aria-hidden="true")
      Transition(name="chase-fade")
        p.chase__later(v-if="v.later") {{ t('chase.later') }}
</template>

<script setup lang="ts">
/**
 * ─── The wagon chase's HUD (roadmap #260) ────────────────────────────────────
 *
 * Over the opening: letterbox bars and the title, a thin progress line (no skip: the chase may only be skipped once half the
 * bandits are down). Over the play: the four bandits' heads (struck through as they fall), the mule's bar, a hint card that says
 * how to shoot in words for the player's device, and the bow's mark over the bandit it is on (or over the nearest one, asking for
 * the tap). The black of "…later" and of the fades lies over everything.
 */
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { chaseActions, chaseHud } from '@/game/state/chaseHud'
import { hud } from '@/game/state/hud'
import SkipButton from '@/components/atoms/SkipButton.vue'

const { t } = useI18n()
const v = chaseHud
const touch = computed(() => hud.device === 'touch')
const downCount = computed(() => v.down.filter(Boolean).length)
const hintKey = computed(() => `${v.hint}:${touch.value ? 't' : 'k'}`)
const hint = computed(() => {
  if (v.hint === 'tap') return t(touch.value ? 'chase.hint.tapTouch' : 'chase.hint.tap')
  if (v.hint === 'next') return t(touch.value ? 'chase.hint.nextTouch' : 'chase.hint.next')
  if (v.hint === 'ground') return t('chase.hint.ground')
  return ''
})
const skip = (): void => chaseActions.skip()
</script>

<style scoped lang="sass">
@use '@/assets/css/cel'

.chase
  position: absolute
  inset: 0
  pointer-events: none
  --bar: 0px
  &.is-cut
    --bar: clamp(2.6rem, 13vh, 6rem)
.chase__bar
  position: absolute
  left: 0
  right: 0
  height: var(--bar)
  background: var(--bc-ink)
  transition: height 0.7s cubic-bezier(0.2, 0.8, 0.2, 1)
  z-index: 2
  &--top
    top: 0
  &--bottom
    bottom: 0
.chase__cut
  position: absolute
  inset: 0
  z-index: 3
.chase__title
  position: absolute
  top: calc(var(--bar) * 0.5)
  left: 50%
  margin: 0
  transform: translate(-50%, -50%)
  width: max-content
  max-width: 88vw
  text-align: center
  +cel.label
  color: var(--bc-gold-hi)
  font-size: clamp(0.95rem, 3.4vmin, 1.7rem)
  letter-spacing: 0.06em
  text-shadow: 0 0.1em 0 var(--bc-leather-deep), 0 0 0.7em rgba(255, 120, 60, 0.5)
.chase__progress
  position: absolute
  left: 0
  right: 0
  bottom: var(--bar)
  height: 3px
  background: rgba(255, 255, 255, 0.08)
  i
    display: block
    height: 100%
    transform-origin: left center
    background: var(--bc-gold-hi)
.chase__skip
  pointer-events: auto
  position: absolute
  right: calc(env(safe-area-inset-right, 0px) + var(--pad, 0.5rem))
  top: calc(env(safe-area-inset-top, 0px) + var(--pad, 0.5rem) + max(46px, calc(clamp(2.75rem, 9.5vmin, 3.1rem) * var(--hud-s, 1))) + 0.5rem)
  opacity: 0.96
  z-index: 3
.chase__goal
  position: absolute
  top: max(58px, calc(4.4rem * var(--hud-s, 1)))
  left: 50%
  transform: translateX(-50%)
  display: flex
  align-items: center
  gap: 0.9rem
  padding: 0.3rem 0.9rem
  border-radius: 999px
  background: rgba(20, 12, 8, 0.72)
  border: var(--bc-ol-thin) solid var(--bc-ink)
  +cel.label
  color: var(--bc-gold-hi)
  font-size: max(11px, calc(clamp(0.74rem, 2.9vmin, 0.98rem) * var(--hud-s, 1)))
  white-space: nowrap
  max-width: calc(100vw - 2 * 9.5rem)
  @media (max-aspect-ratio: 3/4)
    top: max(158px, calc(10rem * var(--hud-s, 1)))
    max-width: 86vw
// Aboard, the wagon runs at the top of the picture and the skills are put away: the bar sits where they were, at the bottom.
.chase.is-aboard .chase__goal
  top: auto
  bottom: calc(env(safe-area-inset-bottom, 0px) + var(--pad, 0.5rem) + 0.6rem)
.chase.is-aboard .chase__hint
  bottom: calc(env(safe-area-inset-bottom, 0px) + var(--pad, 0.5rem) + max(4.2rem, calc(3.6rem * var(--hud-s, 1))))
.chase__pips
  display: flex
  align-items: center
  gap: 0.25rem
.chase__pip
  display: block
  width: 1.9em
  height: 1.9em
  filter: drop-shadow(0 1px 0 var(--bc-ink))
  &.is-leader
    width: 2.4em
    height: 2.4em
  svg
    display: block
    width: 100%
    height: 100%
    overflow: visible
    stroke: var(--bc-ink)
    stroke-width: 1.4
    stroke-linejoin: round
  &.is-down
    opacity: 0.55
.chase__face
  fill: var(--bc-leather-hi)
.chase__band
  fill: var(--bc-red-lo)
.chase__pip.is-leader .chase__band
  fill: var(--bc-red-deep)
.chase__mask
  fill: var(--bc-wood-deep)
.chase__cross
  fill: none
  stroke: var(--bc-red)
  stroke-width: 3
  stroke-linecap: round
.chase__mule
  display: flex
  align-items: center
  gap: 0.4rem
  color: var(--bc-off-hi)
.chase__mule-bar
  display: block
  width: 4.6em
  height: 0.62em
  border-radius: 999px
  background: rgba(0, 0, 0, 0.5)
  border: 2px solid var(--bc-ink)
  overflow: hidden
  i
    display: block
    height: 100%
    transform-origin: left center
    background: var(--bc-green)
    transition: transform 0.25s
.chase__mule.is-low .chase__mule-bar i
  background: var(--bc-gold-hi)
.chase__mule.is-down
  .chase__mule-label
    text-decoration: line-through
  .chase__mule-bar i
    background: var(--bc-red-lo)
.chase__hint
  position: absolute
  left: 50%
  bottom: calc(env(safe-area-inset-bottom, 0px) + clamp(5.5rem, 17vmin, 9rem))
  transform: translateX(-50%)
  margin: 0
  max-width: min(34rem, 88vw)
  padding: 0.5rem 1rem
  border-radius: 0.9rem
  background: rgba(20, 12, 8, 0.8)
  border: var(--bc-ol-thin) solid var(--bc-gold-hi)
  color: var(--bc-off-hi)
  text-align: center
  font-size: clamp(0.82rem, 2.8vmin, 1.05rem)
  text-shadow: 0 1px 0 var(--bc-ink)
  animation: chase-nudge 1.1s ease-in-out infinite
  &.is-urgent
    border-color: var(--bc-red-lo)
.chase__aim
  position: absolute
  width: clamp(3rem, 9vmin, 4.4rem)
  height: clamp(3rem, 9vmin, 4.4rem)
  transform: translate(-50%, -50%)
  svg
    width: 100%
    height: 100%
    overflow: visible
    fill: none
    stroke: var(--bc-gold-hi)
    stroke-width: 3
    stroke-linecap: round
    filter: drop-shadow(0 0 2px var(--bc-ink)) drop-shadow(0 0 6px rgba(255, 200, 80, 0.6))
    animation: chase-pulse 0.9s ease-in-out infinite
  &.is-locked svg
    stroke: var(--bc-red)
    filter: drop-shadow(0 0 2px var(--bc-ink)) drop-shadow(0 0 6px rgba(255, 80, 60, 0.7))
    animation: chase-spin 2.4s linear infinite
.chase__veil
  position: fixed
  inset: 0
  background: black
  z-index: 40
  display: flex
  align-items: center
  justify-content: center
.chase__later
  margin: 0
  +cel.label
  color: var(--bc-off-hi)
  font-size: clamp(1.4rem, 5vmin, 2.6rem)
  letter-spacing: 0.12em
  font-style: italic
.chase-fade-enter-active, .chase-fade-leave-active
  transition: opacity 0.35s
.chase-fade-enter-from, .chase-fade-leave-to
  opacity: 0
@keyframes chase-nudge
  0%, 100%
    transform: translateX(-50%) scale(1)
  50%
    transform: translateX(-50%) scale(1.04)
@keyframes chase-pulse
  0%, 100%
    transform: scale(0.85)
    opacity: 0.6
  50%
    transform: scale(1.08)
    opacity: 1
@keyframes chase-spin
  to
    transform: rotate(360deg)
@media (prefers-reduced-motion: reduce)
  .chase__bar
    transition: none
  .chase__hint, .chase__aim svg
    animation: none
</style>
