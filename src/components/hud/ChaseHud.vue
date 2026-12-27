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
      //- A paper badge like the zone's: each bandit's painted head in a gold-rimmed slot (the Chief's the big one, last), greyed and
      //- struck through once he is down; then the mule's head and its strength.
      //- It opens like every objective badge (`GoalTracker.vue`; owner, 2026-12-14): the gold disc with the goal's icon, then the words.
      div.chase__goal(ref="goal" role="status" data-chase-goal)
        span.chase__goal-icon(aria-hidden="true")
          GameIcon(:name="v.foot ? 'sword' : 'range'")
        span.chase__goal-text {{ t('chase.goal') }}
        span.chase__pips(:aria-label="t('chase.foes', { n: downCount, total: v.down.length })")
          span.chase__pip(v-for="(d, q) in v.down" :key="q" :class="{ 'is-down': d, 'is-leader': q === v.down.length - 1 }")
            img.chase__head(v-if="headOf(q === v.down.length - 1)" :src="headOf(q === v.down.length - 1)" alt="" draggable="false")
            //- Until the painting is there: a bandit's head in his red bandana, drawn.
            svg.chase__glyph(v-else viewBox="0 0 24 24" aria-hidden="true")
              circle.chase__face(cx="12" cy="14" r="7")
              path.chase__band(d="M5 12.4c2.2-3.6 11.8-3.6 14 0l.2 1.8H4.8z")
              path.chase__band(d="M18.8 13l3.2 1.6-3 1.1")
            svg.chase__cross(v-if="d" viewBox="0 0 24 24" aria-hidden="true")
              path.chase__cross-ink(d="M6 6l12 12M18 6L6 18")
              path.chase__cross-red(d="M6 6l12 12M18 6L6 18")
        span.chase__mule(:class="{ 'is-low': v.mule < 0.4, 'is-down': v.muleDown }")
          span.chase__pip.chase__pip--mule(aria-hidden="true")
            img.chase__head(v-if="muleHead" :src="muleHead" alt="" draggable="false")
            svg.chase__glyph(v-else viewBox="0 0 24 24")
              path.chase__ears(d="M8.6 9.6L6.8 2.4l4.2 5.6zM15.4 9.6l1.8-7.2-4.2 5.6z")
              ellipse.chase__muzzle(cx="12" cy="14" rx="6" ry="7")
          span.chase__mule-body
            span.chase__mule-label {{ t('chase.mule') }}
            span.chase__mule-bar(aria-hidden="true")
              i(:style="{ transform: 'scaleX(' + v.mule + ')' }")
              //- The half, marked.
              span.chase__mule-half
      //- The hint: the objective chip's own paper pill (owner: the dark card was far too big for its few words), beside the hero, to his
      //- right (to his left where the screen has no room), so it covers neither him nor the bandits riding in.
      Transition(name="chase-fade")
        div.chase__hint(v-if="hint" :key="hintKey" :class="{ 'is-urgent': v.hint === 'ground', 'is-left': hintLeft }" :style="hintAt" aria-live="polite" data-chase-hint)
          span.chase__hint-icon(aria-hidden="true")
            GameIcon(:name="v.hint === 'ground' ? 'sword' : 'range'")
          span.chase__hint-text {{ hint }}
      //- The bow's mark: a ring that pulses over the nearest bandit until one is tapped, then a red crosshair on him.
      div.chase__aim(v-if="v.aim" :class="{ 'is-locked': v.locked }" :style="{ left: v.aimX + 'px', top: v.aimY + 'px' }" aria-hidden="true" data-chase-aim)
        svg(viewBox="0 0 48 48")
          //- Four arcs and four heads pointing in, like the target's frame on the ground; locked, the heads close in on him.
          g.chase__aim-ink(v-for="ink in [true, false]" :key="String(ink)" :class="{ 'is-ink': ink }")
            circle(cx="24" cy="24" r="18" pathLength="8" stroke-dasharray="1.24 0.76" stroke-dashoffset="-0.38")
            path(v-for="a in [0, 90, 180, 270]" :key="a" :transform="`rotate(${a} 24 24)`" :d="v.locked ? 'M24 17.5L19.4 7.5L28.6 7.5Z' : 'M24 11.5L19.8 2.5L28.2 2.5Z'")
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
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { chaseActions, chaseHud } from '@/game/state/chaseHud'
import { hud } from '@/game/state/hud'
import SkipButton from '@/components/atoms/SkipButton.vue'
import GameIcon from '@/components/icons/GameIcon.vue'
import { ICON_ART } from '@/game/assets/overrides'
import { bossHeadSrc } from '@/game/assets/bossHeads'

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
/** Beside the hero: this many px from his middle, to his right; to his left once his right has less than `HINT_ROOM` px. */
const HINT_GAP = 46
const HINT_ROOM = 230
const hintLeft = computed(() => v.heroOn && typeof window !== 'undefined' && window.innerWidth - v.heroX < HINT_ROOM + HINT_GAP)
const hintAt = computed(() => {
  if (!v.heroOn) return { translate: '-50% 0' }
  const w = typeof window !== 'undefined' ? window.innerWidth : 1280
  return hintLeft.value
    ? { left: 'auto', right: `${Math.max(6, w - v.heroX + HINT_GAP)}px`, top: `${v.heroY}px`, bottom: 'auto', maxWidth: `${Math.max(120, v.heroX - HINT_GAP - 6)}px` }
    : { left: `${v.heroX + HINT_GAP}px`, top: `${v.heroY}px`, bottom: 'auto', maxWidth: `${Math.max(120, w - v.heroX - HINT_GAP - 6)}px` }
})
/** The badge's top edge, for the camera (#305): read when it comes, moves or changes its size, never per frame. */
const goal = ref<HTMLElement | null>(null)
const readBadge = (): void => { v.badgeTop = goal.value && !v.foot ? goal.value.getBoundingClientRect().top : 0 }
const sized = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(readBadge)
watch([goal, () => v.foot], () => {
  sized?.disconnect()
  if (goal.value) sized?.observe(goal.value)
  readBadge()
}, { flush: 'post' })
onMounted(() => window.addEventListener('resize', readBadge))
onBeforeUnmount(() => { window.removeEventListener('resize', readBadge); sized?.disconnect(); v.badgeTop = 0 })
const skip = (): void => chaseActions.skip()
/** The painted heads (#261): a bandit's (`head-chaseBandit`), the Chief's boss head, the mule's. Missing: the drawn glyph. */
const banditHead = ICON_ART.get('head-chaseBandit') ?? ''
const chiefHead = bossHeadSrc('banditChief')
const muleHead = ICON_ART.get('head-chaseMule') ?? ''
const headOf = (leader: boolean): string => (leader ? chiefHead || banditHead : banditHead)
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
// The badge: the zone badge's paper pill (two-tone paper, ink outline, the drop), the heads in its round gold-rimmed slots.
.chase__goal
  --slot: max(28px, calc(clamp(2rem, 7.4vmin, 2.7rem) * var(--hud-s, 1)))
  position: absolute
  top: max(58px, calc(4.4rem * var(--hud-s, 1)))
  left: 50%
  transform: translateX(-50%)
  display: flex
  align-items: center
  gap: 0.75em
  padding: 0.16em 0.85em 0.16em 0.3em
  border: var(--bc-ol-thin) solid var(--bc-ink)
  border-radius: var(--bc-r-pill)
  background: linear-gradient(180deg, var(--bc-paper-hi) 0, var(--bc-paper-hi) 46%, var(--bc-paper) 46%, var(--bc-paper) 100%)
  box-shadow: var(--bc-drop)
  color: var(--bc-paper-ink)
  font-family: var(--font-ui)
  font-size: max(10px, calc(clamp(0.66rem, 2.8vmin, 0.95rem) * var(--hud-s, 1)))
  font-weight: 900
  line-height: 1.1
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
  top: auto
  bottom: calc(env(safe-area-inset-bottom, 0px) + var(--pad, 0.5rem) + max(4.2rem, calc(3.6rem * var(--hud-s, 1))))
// The objective badge's gold disc and its words.
.chase__goal-icon
  flex: 0 0 auto
  display: grid
  place-items: center
  width: max(20px, calc(clamp(1.7rem, 6.6vmin, 2.05rem) * var(--hud-s, 1)))
  height: max(20px, calc(clamp(1.7rem, 6.6vmin, 2.05rem) * var(--hud-s, 1)))
  border: var(--bc-ol-thin) solid var(--bc-ink)
  border-radius: 50%
  background: linear-gradient(180deg, var(--bc-gold-hi) 0, var(--bc-gold-hi) 46%, var(--bc-gold) 46%, var(--bc-gold) 100%)
  color: var(--bc-ink)
  > :deep(svg), > :deep(img)
    width: 66%
    height: 66%
.chase__goal-text
  font-weight: 400
  margin-inline: -0.35em 0
  // A narrow phone has room for the heads and the mule only: the disc's icon says it there.
  @media (max-width: 560px)
    display: none
.chase__pips
  display: flex
  align-items: center
  gap: 0.28em
// A slot: the zone badge's purple two-tone disc, the head painted over it, the gold rim and its ink drawn over the head (::after).
.chase__pip
  position: relative
  flex: 0 0 auto
  display: grid
  place-items: end center
  width: var(--slot)
  height: var(--slot)
  border: var(--bc-ol-thin) solid var(--bc-ink)
  border-radius: 50%
  box-shadow: var(--bc-drop)
  background: linear-gradient(180deg, var(--bc-purple) 0, var(--bc-purple) 46%, var(--bc-purple-deep) 46%, var(--bc-purple-deep) 100%)
  overflow: hidden
  transition: transform 0.3s var(--bc-ease-pop)
  &::after
    content: ''
    position: absolute
    inset: 0
    z-index: 1
    border-radius: 50%
    box-shadow: inset 0 0 0 max(2px, calc(var(--slot) * 0.08)) var(--bc-gold), inset 0 0 0 calc(max(2px, calc(var(--slot) * 0.08)) + var(--bc-ol-thin)) var(--bc-ink)
    pointer-events: none
  // The Chief: the big one, last, on the boss's red.
  &.is-leader
    width: calc(var(--slot) * 1.24)
    height: calc(var(--slot) * 1.24)
    margin-inline-start: 0.1em
    background: linear-gradient(180deg, var(--bc-red) 0, var(--bc-red) 46%, var(--bc-red-deep) 46%, var(--bc-red-deep) 100%)
  // Down: the head greyed on a slate disc, a red cross over it.
  &.is-down
    transform: scale(0.9)
    background: linear-gradient(180deg, var(--bc-slate-hi) 0, var(--bc-slate-hi) 46%, var(--bc-slate) 46%, var(--bc-slate) 100%)
    .chase__head, .chase__glyph
      filter: grayscale(1) brightness(0.9)
  &--mule
    background: linear-gradient(180deg, var(--bc-green-hi) 0, var(--bc-green-hi) 46%, var(--bc-green) 46%, var(--bc-green) 100%)
.chase__head
  display: block
  width: 92%
  height: 92%
  object-fit: contain
  object-position: center bottom
  user-select: none
  transition: filter 0.3s
.chase__glyph
  display: block
  width: 82%
  height: 82%
  margin-bottom: 4%
  stroke: var(--bc-ink)
  stroke-width: 1.4
  stroke-linejoin: round
.chase__face
  fill: var(--bc-leather-hi)
.chase__band
  fill: var(--bc-red-lo)
.chase__ears, .chase__muzzle
  fill: var(--bc-leather)
.chase__cross
  position: absolute
  inset: 14%
  z-index: 2
  width: 72%
  height: 72%
  fill: none
  stroke-linecap: round
  animation: chase-stamp 0.32s var(--bc-ease-pop) both
.chase__cross-ink
  stroke: var(--bc-ink)
  stroke-width: 5.2
.chase__cross-red
  stroke: var(--bc-red)
  stroke-width: 2.8
// The mule: its head in a green slot, its name over its strength.
.chase__mule
  display: flex
  align-items: center
  gap: 0.4em
.chase__mule-body
  display: flex
  flex-direction: column
  gap: 0.16em
.chase__mule-label
  font-size: 0.86em
.chase__mule-bar
  position: relative
  display: block
  width: 5.2em
  height: 0.7em
  border-radius: var(--bc-r-pill)
  background: var(--bc-paper-deep)
  border: var(--bc-ol-thin) solid var(--bc-ink)
  overflow: hidden
  i
    display: block
    height: 100%
    transform-origin: left center
    background: linear-gradient(180deg, var(--bc-red-hi) 0, var(--bc-red-hi) 46%, var(--bc-red) 46%, var(--bc-red) 100%)
    transition: transform 0.25s
.chase__mule-half
  position: absolute
  left: 50%
  top: 0
  bottom: 0
  width: 2px
  margin-left: -1px
  background: var(--bc-ink)
  box-shadow: 1px 0 0 rgba(255, 255, 255, 0.45)
// Nearly down: the bar itself beats.
.chase__mule.is-low .chase__mule-bar i
  animation: chase-mule-low 0.6s ease-in-out infinite alternate
@keyframes chase-mule-low
  to
    filter: brightness(1.5)
.chase__mule.is-down
  .chase__mule-label
    text-decoration: line-through
  .chase__pip--mule .chase__head, .chase__pip--mule .chase__glyph
    filter: grayscale(1) brightness(0.72)
  .chase__mule-bar i
    background: var(--bc-red-lo)
// In the top band under the goal (#playtest-weakspots round 2 #8: low in the middle it covered the bandits it named).
// The objective chip's paper pill (`GoalTracker.vue`): a gold disc with the icon, then the words. Beside the hero (`hintAt`); without
// him on the screen, under the top badge in the middle.
.chase__hint
  position: absolute
  left: 50%
  top: calc(max(58px, calc(4.4rem * var(--hud-s, 1))) + max(34px, calc(2.8rem * var(--hud-s, 1))))
  bottom: auto
  height: auto
  transform: translate(0, -50%)
  display: inline-flex
  align-items: center
  gap: 0.4em
  width: max-content
  max-width: min(22rem, 60vw)
  min-height: max(28px, calc(clamp(2.2rem, 8.6vmin, 2.6rem) * var(--hud-s, 1)))
  margin: 0
  padding: 0.15em 0.75em 0.15em 0.25em
  border: var(--bc-ol-thin) solid var(--bc-ink)
  border-radius: var(--bc-r-pill)
  background: linear-gradient(180deg, var(--bc-paper-hi) 0, var(--bc-paper-hi) 46%, var(--bc-paper) 46%, var(--bc-paper) 100%)
  box-shadow: var(--bc-drop)
  color: var(--bc-paper-ink)
  font-family: var(--font-ui)
  font-size: max(10px, calc(clamp(0.68rem, 2.9vmin, 0.98rem) * var(--hud-s, 1)))
  line-height: 1.1
  text-align: start
  animation: chase-nudge 1.1s ease-in-out infinite
  &.is-left
    flex-direction: row-reverse
    padding: 0.15em 0.25em 0.15em 0.75em
  &.is-urgent .chase__hint-icon
    background: linear-gradient(180deg, var(--bc-red-hi) 0, var(--bc-red-hi) 46%, var(--bc-red) 46%, var(--bc-red) 100%)
    color: var(--bc-text)
.chase__hint-icon
  flex: 0 0 auto
  display: grid
  place-items: center
  width: max(20px, calc(clamp(1.7rem, 6.6vmin, 2.05rem) * var(--hud-s, 1)))
  height: max(20px, calc(clamp(1.7rem, 6.6vmin, 2.05rem) * var(--hud-s, 1)))
  border: var(--bc-ol-thin) solid var(--bc-ink)
  border-radius: 50%
  background: linear-gradient(180deg, var(--bc-gold-hi) 0, var(--bc-gold-hi) 46%, var(--bc-gold) 46%, var(--bc-gold) 100%)
  color: var(--bc-ink)
  > :deep(svg), > :deep(img)
    width: 66%
    height: 66%
.chase__hint-text
  min-width: 0
.chase__aim
  position: absolute
  width: clamp(3rem, 9vmin, 4.4rem)
  height: clamp(3rem, 9vmin, 4.4rem)
  transform: translate(-50%, -50%)
  svg
    width: 100%
    height: 100%
    overflow: visible
    color: var(--bc-gold)
    animation: chase-pulse 0.9s ease-in-out infinite
  circle
    fill: none
    stroke: currentColor
    stroke-width: 3.4
  path
    fill: currentColor
  .is-ink
    color: var(--bc-ink)
    circle
      stroke-width: 7
    path
      stroke: var(--bc-ink)
      stroke-width: 3.6
      stroke-linejoin: round
  &.is-locked svg
    color: var(--bc-foe)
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
    transform: translate(0, -50%) scale(1)
  50%
    transform: translate(0, -50%) scale(1.04)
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
@keyframes chase-stamp
  0%
    transform: scale(1.8)
    opacity: 0
  100%
    transform: scale(1)
    opacity: 1
@media (prefers-reduced-motion: reduce)
  .chase__bar
    transition: none
  .chase__hint, .chase__aim svg, .chase__cross
    animation: none
</style>
