<template lang="pug">
  //- The guild look: the painting of this ending over the whole screen, what became of everything coming line by line as it is read.
  Teleport(v-if="scene" to="body")
    div.end-scene(role="dialog" aria-modal="true" :aria-label="t(`ending.${kind}.title`)" data-ending-scene @pointerdown="onward")
      img.end-scene__pic(:src="scene" alt="" draggable="false")
      canvas.end-scene__fire(v-if="!calm" ref="fireEl" aria-hidden="true")
      div.end-scene__flag(v-for="s in ['left', 'right']" :key="s" :class="`is-${s}`" aria-hidden="true")
        span.end-scene__cloth
          GameIcon.end-scene__sign(name="sword")
      div.end-scene__words
        div.end-scene__title
          ChapterTitle(:text="t(`ending.${kind}.title`)")
        div.end-scene__lines(ref="linesEl" aria-live="polite")
          TransitionGroup(name="end-line")
            p.end-scene__line(v-for="(id, k) in lines.slice(0, shown)" :key="id" :class="{ 'is-first': k === 0, 'is-more': id === 'ending.more' }" data-ending-line) {{ t(id) }}
        div.end-scene__go(:class="{ 'is-on': shown >= lines.length }")
          FButton(:label="t('ui.continue')" type="success" size="md" attention @pointerdown.stop="" @click="done")
  FModal(v-else :model-value="true" :title="t(`ending.${kind}.title`)" :is-closable="false" surface="parchment" tone="purple")
    div.ending
      span.ending__face
        Portrait(look="hero" ring="var(--bc-gold)")
      p.ending__text {{ t(`ending.${kind}.text`) }}
      ul.ending__notes
        li(v-for="f in notes" :key="f") {{ t(`ending.note.${f}`) }}
      //- Not an end card (#164): no tally, only the one threat left, and where it is.
      p.ending__more {{ t('ending.more') }}
    template(#footer)
      FButton(:label="t('ui.continue')" type="success" size="md" attention @click="done")
</template>

<script setup lang="ts">
/** The ending the hero's choices added up to (GDD §3.2): which power holds
 *  the throne, and a line for each thing done on the way there. The story is
 *  not over: one threat is left, in the Void Rift, and the hero walks there. */
import { computed, nextTick, onMounted, onUnmounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { EPILOGUE_FLAGS, endingOf } from '@/game/data/quests'
import { flagSet, markTip } from '@/game/state/profile'
import { afterVisit, flow } from '@/game/flow'
import FModal from '@/components/molecules/FModal.vue'
import FButton from '@/components/atoms/FButton.vue'
import Portrait from '@/components/art/Portrait.vue'
import GameIcon from '@/components/icons/GameIcon.vue'
import ChapterTitle from '@/components/atoms/ChapterTitle.vue'
import { UI_ART } from '@/game/assets/overrides'
import { fireworks } from '@/utils/fireworks'
import { speakLine, stopSpeech } from '@/game/audio/speech'

const { t, locale } = useI18n()
const flags = computed(() => flagSet())
const kind = computed(() => endingOf(flags.value) || 'free')
const notes = computed(() => EPILOGUE_FLAGS.filter(f => flags.value.has(f)))

/**
 * The hero (or the girl hero) reads the ending out (roadmap #73): what became
 * of the throne, then each thing done on the way, then what is left to do.
 * A line with no recording is skipped; closing the window stops the voice.
 */
const lines = computed(() => [`ending.${kind.value}.text`, ...notes.value.map(f => `ending.note.${f}`), 'ending.more'])
/** The painting of this ending ('': the plain window). */
const scene = computed(() => UI_ART.get(`ending-${kind.value}`) ?? '')
const calm = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches
const linesEl = ref<HTMLElement | null>(null)
const fireEl = ref<HTMLCanvasElement | null>(null)
/** How many lines stand there. */
const shown = ref(0)
/** The hero's own colours: his cape, his gold, his tunic. */
const HERO_COLOURS = ['#ff4b3e', '#ffd257', '#5aa2ff', '#fff3d6']
let reading = true
let wake: (() => void) | null = null
let stopFire: (() => void) | null = null
/** A line without a recording stays alone as long as it takes to read. */
const readFor = (id: string): number => Math.max(2, t(id).length * 0.05)
const pause = (sec: number): Promise<void> => new Promise(r => {
  const h = window.setTimeout(r, sec * 1000)
  wake = () => { window.clearTimeout(h); r() }
})
/** A tap brings the next line at once. */
const onward = (): void => { if (shown.value < lines.value.length) { stopSpeech(); wake?.() } }
onMounted(async () => {
  if (fireEl.value) stopFire = fireworks(fireEl.value, HERO_COLOURS, (navigator.hardwareConcurrency || 8) <= 4)
  if (scene.value) await pause(1.4)
  for (const id of lines.value) {
    if (!reading) return
    shown.value++
    void nextTick(() => { const el = linesEl.value; if (el) el.scrollTop = el.scrollHeight })
    const sec = await speakLine(id, locale.value)
    if (!reading) return
    if (sec > 0) await pause(sec + 0.35)
    else if (scene.value && shown.value < lines.value.length) await pause(readFor(id))
  }
})
onUnmounted(() => { reading = false; wake?.(); stopFire?.(); stopSpeech() })

const done = (): void => {
  markTip('endingSeen')
  // On the map he sets off for the Rift by himself, and stops at its door (#164).
  flow.mapWalkTo = 'rift'
  afterVisit()
}
</script>

<style scoped lang="sass">
@use '@/assets/css/cel'

.end-scene
  position: fixed
  inset: 0
  z-index: var(--bc-z-modal, 60)
  overflow: hidden
  background: var(--bc-chapter-black)
  font-family: var(--font-ui)
  color: var(--bc-text)
  animation: end-in 900ms ease-out both
@keyframes end-in
  from
    opacity: 0
.end-scene__pic, .end-scene__fire
  position: absolute
  inset: 0
  width: 100%
  height: 100%
  user-select: none
  pointer-events: none
.end-scene__pic
  object-fit: cover
  object-position: 42% 50%
  animation: end-near 40s ease-out both
@keyframes end-near
  to
    transform: scale(1.1)
// The words stand on the painting's own dark: right of the hero, on a phone held upright under them.
.end-scene__words
  position: absolute
  inset-block: 0
  right: 0
  width: min(56%, 40rem)
  display: flex
  flex-direction: column
  justify-content: center
  gap: clamp(0.5rem, 2.4vmin, 1.1rem)
  padding: calc(env(safe-area-inset-top, 0px) + 1rem) calc(env(safe-area-inset-right, 0px) + clamp(3.4rem, 13vmin, 6.6rem)) calc(env(safe-area-inset-bottom, 0px) + 1rem) clamp(2.5rem, 14vmin, 7rem)
  background: linear-gradient(90deg, transparent 0, rgba(6, 5, 12, 0.62) 26%, rgba(6, 5, 12, 0.82) 100%)
  box-sizing: border-box
.end-scene__title
  text-align: center
.end-scene__lines
  flex: 0 1 auto
  min-height: 0
  overflow-y: auto
  scrollbar-width: none
.end-scene__line
  margin: 0 0 0.6em
  font-size: clamp(0.92rem, 3.5vmin, 1.32rem)
  line-height: 1.36
  color: var(--bc-text-soft)
  text-shadow: var(--bc-text-outline-thin, 0 2px 0 rgba(0, 0, 0, 0.8))
  &.is-first
    color: var(--bc-text)
    font-size: clamp(1rem, 3.9vmin, 1.5rem)
  &.is-more
    color: var(--bc-text-gold)
.end-line-enter-active
  transition: opacity 600ms ease-out, transform 600ms ease-out
.end-line-enter-from
  opacity: 0
  transform: translateY(0.7em)
.end-scene__go
  display: flex
  justify-content: center
  visibility: hidden
  opacity: 0
  transition: opacity 400ms ease-out
  &.is-on
    visibility: visible
    opacity: 1
// The hero's own colours, let down at both sides of the picture.
.end-scene__flag
  --fw: clamp(2.4rem, 10vmin, 5rem)
  position: absolute
  top: 0
  width: var(--fw)
  filter: drop-shadow(0 0.4rem 0.5rem rgba(0, 0, 0, 0.55))
  pointer-events: none
  &.is-left
    left: calc(env(safe-area-inset-left, 0px) + 1.2vmin)
  &.is-right
    right: calc(env(safe-area-inset-right, 0px) + 1.2vmin)
.end-scene__cloth
  display: flex
  justify-content: center
  align-items: center
  height: calc(var(--fw) * 3.1)
  box-sizing: border-box
  border-inline: calc(var(--fw) * 0.07) solid var(--bc-gold)
  background: linear-gradient(90deg, rgba(0, 0, 0, 0.34) 0, transparent 18%, rgba(255, 255, 255, 0.16) 34%, transparent 52%, rgba(0, 0, 0, 0.26) 72%, transparent 100%), linear-gradient(180deg, var(--bc-red-lo, var(--bc-red)) 0, var(--bc-red) 40%, var(--bc-red-lo, var(--bc-red)) 100%)
  clip-path: polygon(0 0, 100% 0, 100% 100%, 50% 84%, 0 100%)
  transform-origin: 50% 0
  animation: end-flag 1100ms cubic-bezier(0.22, 1.2, 0.36, 1) 500ms both, end-sway 5s ease-in-out 1.7s infinite alternate
.end-scene__cloth .end-scene__sign
  flex: 0 0 auto
  width: calc(var(--fw) * 0.56)
  height: calc(var(--fw) * 0.56)
  color: var(--bc-gold-hi, var(--bc-gold))
@keyframes end-flag
  from
    transform: translateY(-102%)
@keyframes end-sway
  from
    transform: skewX(-1deg)
  to
    transform: skewX(1.4deg)
@media (orientation: portrait)
  .end-scene__pic
    object-position: 36% 50%
  .end-scene__words
    inset-block: auto 0
    width: 100%
    max-height: 58%
    padding: 4rem calc(env(safe-area-inset-right, 0px) + 1.2rem) calc(env(safe-area-inset-bottom, 0px) + 1.2rem) calc(env(safe-area-inset-left, 0px) + 1.2rem)
    background: linear-gradient(180deg, transparent 0, rgba(6, 5, 12, 0.72) 22%, rgba(6, 5, 12, 0.88) 100%)
@media (prefers-reduced-motion: reduce)
  .end-scene, .end-scene__pic, .end-scene__cloth
    animation: none

.ending
  display: flex
  flex-direction: column
  align-items: center
  gap: clamp(0.5rem, 2.2vmin, 0.9rem)
  color: var(--bc-on)
  text-align: center
.ending__face
  width: clamp(4rem, 18vmin, 6rem)
.ending__text
  margin: 0
  font-size: clamp(0.86rem, 3.6vmin, 1.1rem)
  line-height: 1.4
.ending__notes
  margin: 0
  padding: 0
  list-style: none
  display: flex
  flex-direction: column
  gap: 0.3rem
  color: var(--bc-on-accent)
  font-size: clamp(0.76rem, 3.1vmin, 0.95rem)
  line-height: 1.3
.ending__more
  margin: 0
  color: var(--bc-on-accent)
  font-size: clamp(0.8rem, 3.3vmin, 1rem)
  line-height: 1.35
</style>
