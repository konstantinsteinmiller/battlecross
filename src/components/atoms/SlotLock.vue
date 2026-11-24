<template lang="pug">
  span.slot-lock(
    v-if="locked || fresh"
    ref="root"
    :class="{ 'is-fresh': fresh && !locked, 'is-round': round, 'has-tip': locked }"
    aria-hidden="true"
    :data-slot-fresh="fresh && !locked ? '' : null"
    @pointerenter="onEnter"
    @pointerleave="onLeave"
    @click="onClick"
  )
    //- A slot that has just opened: a short gold pulse from its middle, as the lock shrinks away.
    span.slot-lock__pulse(v-if="fresh && !locked")
    GameIcon.slot-lock__icon(name="lock")
    //- When the slot opens: over it on a hover, or for three seconds after a tap (a finger has no hover).
    Teleport(to="body")
      span.slot-tip(v-if="tip" role="tooltip" :style="{ left: tip.x + 'px', top: tip.y + 'px' }" :class="{ 'is-below': tip.below }") {{ t('skills.slotLocked', { n: slotOpensAt(kind, i) }) }}
</template>

<script setup lang="ts">
/**
 * ─── A skill slot's lock ──────────────────────────────────────
 *
 * Over a slot the hero's level has not opened: a small lock, and the slot takes no skill. Over a slot that opened since the player
 * last looked (the skills page, a teacher): the lock shrinks to nothing and a gold pulse leaves the slot's middle, so he sees he has
 * room for one more. Whether the slot is fresh is read once, as the slot appears: the page marks the slots seen right after it opens,
 * and that must not cut the reveal short.
 */
import { computed, onBeforeUnmount, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import GameIcon from '@/components/icons/GameIcon.vue'
import { slotFresh, slotOpen, slotOpensAt } from '@/game/state/profile'

const props = defineProps<{ kind: 'active' | 'passive'; i: number; round?: boolean }>()
const { t } = useI18n()
const locked = computed(() => !slotOpen(props.kind, props.i))
const fresh = slotFresh(props.kind, props.i)

// ── The tooltip: when this slot opens ───────────────────────────────────────
/** How long a tapped tooltip stays (a touch screen has no hover to leave). */
const TIP_MS = 3000
const root = ref<HTMLElement | null>(null)
const tip = ref<{ x: number; y: number; below: boolean } | null>(null)
let timer = 0
/** Only one tooltip shows at a time: the one that is up closes itself when another opens. */
let closeCurrent: (() => void) | null = null

const hide = (): void => {
  tip.value = null
  window.clearTimeout(timer)
  document.removeEventListener('pointerdown', onOutside, true)
  if (closeCurrent === hide) closeCurrent = null
}
/** A press anywhere else closes it (a press on the lock itself is its own click's business). */
const onOutside = (e: PointerEvent): void => {
  if (root.value && e.target instanceof Node && root.value.parentElement?.contains(e.target)) return
  hide()
}
const show = (autoHide: boolean): void => {
  const el = root.value
  if (!el || !locked.value) return
  if (closeCurrent && closeCurrent !== hide) closeCurrent()
  closeCurrent = hide
  const r = el.getBoundingClientRect()
  // Over the slot's top edge; under it when there is no room above.
  const below = r.top < 56
  tip.value = { x: r.left + r.width / 2, y: below ? r.bottom + 6 : r.top - 6, below }
  window.clearTimeout(timer)
  if (autoHide) timer = window.setTimeout(hide, TIP_MS)
  document.addEventListener('pointerdown', onOutside, true)
}
const onEnter = (e: PointerEvent): void => { if (e.pointerType === 'mouse') show(false) }
const onLeave = (e: PointerEvent): void => { if (e.pointerType === 'mouse') hide() }
const onClick = (): void => { if (locked.value) show(true) }
onBeforeUnmount(hide)
</script>

<style scoped lang="sass">
.slot-lock
  position: absolute
  inset: 0
  display: grid
  place-items: center
  pointer-events: none
  // A locked slot answers a hover and a tap (the tooltip); a fresh one is only a picture.
  &.has-tip
    pointer-events: auto
    cursor: help
  border-radius: var(--bc-r-md)
  &.is-round
    border-radius: 50%
.slot-lock__icon
  width: 42%
  height: 42%
  color: var(--bc-off-hi)
  filter: drop-shadow(0 1px 0 var(--bc-ink)) drop-shadow(0 0 3px rgba(0, 0, 0, 0.7))
.slot-lock__pulse
  position: absolute
  inset: 0
  border-radius: inherit
  background: radial-gradient(circle at 50% 50%, rgba(255, 232, 150, 0.95) 0%, rgba(255, 190, 70, 0.6) 38%, rgba(255, 170, 60, 0) 70%)
  opacity: 0
  transform: scale(0.3)
  animation: slot-pulse 0.7s ease-out 0.55s both
.is-fresh .slot-lock__icon
  animation: slot-lock-away 0.55s cubic-bezier(0.5, 0, 0.9, 0.4) 0.3s both
// Over everything (it is teleported to the page): a small dark plate with an arrow to the slot.
.slot-tip
  position: fixed
  z-index: 9999
  transform: translate(-50%, -100%)
  max-width: min(14rem, calc(100vw - 1rem))
  padding: 0.35em 0.7em
  border: 2px solid var(--bc-ink)
  border-radius: var(--bc-r-sm)
  background: var(--bc-night)
  color: var(--bc-text)
  font-family: var(--font-ui)
  font-size: max(12px, 0.85rem)
  line-height: 1.2
  text-align: center
  text-shadow: var(--bc-text-outline-thin)
  box-shadow: 0 0.2rem 0 rgba(var(--bc-ink-rgb), 0.45)
  pointer-events: none
  animation: slot-tip-in 120ms ease-out both
  &.is-below
    transform: translate(-50%, 0)
@keyframes slot-tip-in
  from
    opacity: 0
@keyframes slot-lock-away
  0%
    transform: scale(1) rotate(0deg)
    opacity: 1
  25%
    transform: scale(1.18) rotate(-8deg)
    opacity: 1
  100%
    transform: scale(0) rotate(-40deg)
    opacity: 0
@keyframes slot-pulse
  0%
    opacity: 0
    transform: scale(0.3)
  25%
    opacity: 1
  100%
    opacity: 0
    transform: scale(1.7)
@media (prefers-reduced-motion: reduce)
  .slot-tip
    animation: none
  .is-fresh .slot-lock__icon
    animation: none
    opacity: 0
  .slot-lock__pulse
    animation: none
</style>
