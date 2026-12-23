<template lang="pug">
  Transition(name="hero-choice")
    div.hero-choice(
      v-if="stage === 'open' || stage === 'picked'"
      ref="root"
      role="button"
      tabindex="0"
      aria-modal="true"
      :aria-label="label"
      :class="{ 'is-picked': stage === 'picked', 'is-low': low }"
      data-coach="hero-choice"
      @click="start"
      @keydown="onKey"
    )
      span.hero-choice__plate(aria-hidden="true") {{ label }}
</template>

<script setup lang="ts">
/**
 * ─── The start overlay (roadmap #71; owner, 2026-12-23) ─────────────────────
 *
 * The first thing a brand-new save meets, over the opening fight it boots
 * into (there is no main menu): the scene dimmed under one big plate, "Click
 * to start" ("Tap to start" on a touch screen), breathing slowly until the
 * player answers. The hero is always the boy (owner, 2026-12-23: the boy/girl
 * pick it replaces, and the switch on the character page, are gone). The
 * answer is saved as the pick (`pickHero('m')`), the overlay leaves, and the
 * dummy beat and the first lesson (or a new save's film) start after it. A
 * returning save never sees it.
 *
 * WHEN is `game/heroChoice.ts`. While it is up the game holds still (the
 * modal pause), so the portals' gameplay bracket stays closed until the
 * player has acted: the click or tap is the trusted gesture Poki's
 * `gameplayStart` waits for.
 */
import { computed, nextTick, onUnmounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { heroChoice, heroChoiceShown } from '@/game/heroChoice'
import { flow } from '@/game/flow'
import { currentZone } from '@/game/boot'
import { needsHeroChoice, pickHero } from '@/game/state/profile'
import { hud } from '@/game/state/hud'
import { sceneQuality } from '@/game/engine/quality'
import { sfx } from '@/game/audio/sfx'
import { noteStep } from '@/game/playStats'
import { isAdShowing } from '@/use/useGamePause'
import { acquireModalOpen } from '@/use/useModalState'
import { isForcedDarkBlocking } from '@/use/useForcedDarkModeGuard'
import { prefersReducedMotion } from '@/components/game/fx'

const { t } = useI18n()
/** The overlay is answered and has left: the game goes on (a new save's film starts, #183). */
const emit = defineEmits<{ (e: 'done'): void }>()
const low = sceneQuality() === 'low'
const root = ref<HTMLElement | null>(null)
/** "Tap to start" on a touch screen, "Click to start" with a mouse. */
const label = computed(() => t(hud.device === 'mouse' ? 'heroChoice.clickToStart' : 'heroChoice.tapToStart'))

/** wait: owed, not on screen yet (the loader, an ad); open: waiting for the
 *  click; picked: it fades; done: answered (the overlay leaves). */
type Stage = 'wait' | 'open' | 'picked' | 'done'
const stage = ref<Stage>('wait')

// ── The loader has left ──────────────────────────────────────────────────────
// Three layers load: the static splash in index.html, the loader card and
// its backdrop (`FLogoProgress`). Once all are gone (the backdrop may still
// be fading, no longer taking input) the scene is the backdrop.
const SPLASH_CAP_MS = 20000
const splashGone = ref(false)
const t0 = performance.now()
const splashLeft = (): boolean => {
  const fixed = document.getElementById('static-splash')
  if (fixed && !fixed.classList.contains('hidden')) return false
  if (document.querySelector('.loader')) return false
  const el = document.querySelector('.splash-backdrop')
  return !el || getComputedStyle(el).pointerEvents === 'none'
}
let pollId = 0
const poll = (): void => {
  if (splashLeft() || performance.now() - t0 > SPLASH_CAP_MS) { splashGone.value = true; return }
  pollId = window.setTimeout(poll, 120)
}

const shown = computed(() => heroChoiceShown({
  needs: needsHeroChoice(),
  screen: flow.screen,
  node: flow.node,
  loading: flow.loading,
  splashGone: splashGone.value,
  adShowing: isAdShowing.value,
  darkBlocking: isForcedDarkBlocking.value
}))
// Only a new save on its opening fight is ever owed the overlay: everyone
// else pays for one DOM check, once.
if (needsHeroChoice()) poll()

// ── The pause it holds ───────────────────────────────────────────────────────
let release: (() => void) | null = null
watch(stage, (s) => {
  const holding = s === 'open' || s === 'picked'
  heroChoice.open = holding
  if (holding && !release) release = acquireModalOpen()
  else if (!holding && release) { release(); release = null }
})

const open = (): void => {
  stage.value = 'open'
  // The overlay on screen (#Event-Analysis round 2): a leave here is a new player's, told apart from a returning one's.
  noteStep('pick-shown', 'intro')
  void nextTick(() => root.value?.focus({ preventScroll: true }))
}

// After `open` and the pause watch: shown at mount already (a new save that
// sat through the intro, #130), it opens at once and holds the pause.
watch(shown, (on) => {
  if (on && stage.value === 'wait') open()
  // An ad (or the dark-mode notice) took the screen, or a cloud save landed
  // and this is a returning player after all: step aside.
  else if (!on && stage.value === 'open') stage.value = needsHeroChoice() ? 'wait' : 'done'
}, { immediate: true })

let doneTimer = 0
const start = (): void => {
  if (stage.value !== 'open') return
  stage.value = 'picked'
  sfx('uiChoice')
  pickHero('m')
  try { currentZone()?.restyleHero() } catch (e) { console.warn('[hero-choice] the hero could not be rebuilt', e) }
  // The plate nods, then the overlay leaves and the fight begins.
  doneTimer = window.setTimeout(() => { stage.value = 'done'; emit('done') }, prefersReducedMotion() ? 120 : 420)
}

/** Enter or Space starts, as a click would. */
const onKey = (e: KeyboardEvent): void => {
  if (e.key !== 'Enter' && e.key !== ' ') return
  e.preventDefault()
  start()
}

onUnmounted(() => {
  window.clearTimeout(pollId)
  window.clearTimeout(doneTimer)
  heroChoice.open = false
  release?.()
  release = null
})
</script>

<style scoped lang="sass">
.hero-choice
  position: fixed
  inset: 0
  // Over the lessons, under the travel veil and the system layers.
  z-index: calc(var(--bc-z-modal) + 8)
  display: flex
  align-items: center
  justify-content: center
  padding: max(1rem, env(safe-area-inset-top)) max(1rem, env(safe-area-inset-right)) max(1rem, env(safe-area-inset-bottom)) max(1rem, env(safe-area-inset-left))
  background: radial-gradient(ellipse 80% 70% at 50% 55%, rgba(var(--bc-ink-rgb), 0.28) 0, rgba(var(--bc-ink-rgb), 0.72) 100%)
  backdrop-filter: blur(3px) saturate(1.15)
  -webkit-backdrop-filter: blur(3px) saturate(1.15)
  cursor: pointer
  touch-action: manipulation
  -webkit-tap-highlight-color: transparent
  user-select: none
  -webkit-user-select: none
  -webkit-touch-callout: none
  &:focus
    outline: none
  &.is-low
    backdrop-filter: none
    -webkit-backdrop-filter: none
    background: radial-gradient(ellipse 80% 70% at 50% 55%, rgba(var(--bc-ink-rgb), 0.4) 0, rgba(var(--bc-ink-rgb), 0.8) 100%)

// ── The plate: the objective badge (`hud/GoalTracker.vue` `.goal`), large ───
// Paper split in two tones, the thin ink outline, the pill, the drop shadow, dark ink words: it reads on every scene behind it.
.hero-choice__plate
  display: block
  padding: 0.32em 1.25em 0.38em
  border: var(--bc-ol) solid var(--bc-ink)
  border-radius: var(--bc-r-pill)
  background: linear-gradient(180deg, var(--bc-paper-hi) 0, var(--bc-paper-hi) 46%, var(--bc-paper) 46%, var(--bc-paper) 100%)
  box-shadow: var(--bc-drop), 0 0.6rem 1.6rem rgba(var(--bc-ink-rgb), 0.45)
  color: var(--bc-paper-ink)
  font-family: var(--font-ui)
  font-weight: 800
  font-size: clamp(1.6rem, 8vmin, 3.4rem)
  line-height: 1.1
  letter-spacing: 0.02em
  text-align: center
  white-space: nowrap
  // In with a pop, then a slow blink while it waits for the click.
  animation: plate-in 520ms var(--bc-ease-pop) both, plate-blink 2.4s ease-in-out 600ms infinite
.hero-choice:focus-visible .hero-choice__plate
  outline: 3px solid var(--bc-gold-hi)
  outline-offset: 4px
.hero-choice.is-picked .hero-choice__plate
  animation: plate-nod 380ms var(--bc-ease-pop) both

// ── Leaving ─────────────────────────────────────────────────────────────────
.hero-choice-enter-active
  transition: opacity 260ms ease-out
.hero-choice-leave-active
  transition: opacity 340ms ease-in
.hero-choice-enter-from, .hero-choice-leave-to
  opacity: 0

@keyframes plate-in
  from
    transform: scale(0.7)
    opacity: 0
  to
    transform: none
    opacity: 1
@keyframes plate-blink
  0%, 100%
    opacity: 1
  50%
    opacity: 0.6
@keyframes plate-nod
  40%
    transform: scale(1.08)
  to
    transform: scale(1)

@media (prefers-reduced-motion: reduce)
  .hero-choice__plate
    animation: none !important
</style>
