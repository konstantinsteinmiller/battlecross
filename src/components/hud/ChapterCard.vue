<template lang="pug">
  //- A chapter opens (`game/state/chapter.ts`): black, its name in gold, a chime; a tap or a key ends it early.
  div.chapter-card(v-if="chapterCard.n >= 0" :style="{ opacity: veil }" role="status" aria-live="polite" data-chapter-card :data-chapter="chapterCard.n" :class="{ 'has-scene': scene }" @pointerdown="skip")
    //- The guild look: a painting of what the chapter is about, slowly coming closer, the words at its foot.
    img.chapter-card__scene(v-if="scene" :key="chapterCard.seq" :src="scene" alt="" draggable="false")
    div.chapter-card__title(:class="{ 'chapter-card__title--scene': !!chapterCard.say }" :style="{ opacity: title, transform: `scale(${0.94 + 0.06 * title})` }")
      ChapterTitle(:text="label" :line="!!chapterCard.say")
      //- The Goblin King's wanted sheet again, right of the line (the step into the Hollows).
      span.chapter-card__poster(v-if="chapterCard.poster" data-chapter-poster)
        WantedSheet
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { sfx } from '@/game/audio/sfx'
import { CHAPTER_HOLD_S, CHAPTER_IN_S, CHAPTER_OUT_S, CHAPTER_SKIP_AT, SCENE_HOLD_S, chapterCard, chapterDue, endChapter } from '@/game/state/chapter'
import { UI_ART } from '@/game/assets/overrides'
import { holdImage } from '@/game/assets/uiPreload'
import ChapterTitle from '@/components/atoms/ChapterTitle.vue'
import WantedSheet from './WantedSheet.vue'

/** The chapter card over every screen (the loading veil included): the black, the title, the chime (`sfx('chapter')`). */
const { t } = useI18n()
const label = computed(() => (chapterCard.say ? t(chapterCard.say) : chapterCard.n === 0 ? t('chapter.prologue') : t('chapter.n', { n: chapterCard.n })))
const hold = (): number => (chapterCard.say ? SCENE_HOLD_S : CHAPTER_HOLD_S)
/** Its painting (`chapter-0` … `chapter-4`, the Hollows' mouth, the wagon in the night); '': the plain black. */
const SCENES: Record<string, string> = { 'assault.ready': 'chapter-hollows', 'level.dealCard': 'chapter-deal' }
const scene = computed(() => UI_ART.get(chapterCard.say ? SCENES[chapterCard.say] ?? '' : `chapter-${chapterCard.n}`) ?? '')
const clock = ref(0)
let out = -1
let raf = 0
let last = 0
let held = 0

const veil = computed(() => (out >= 0 ? Math.max(0, 1 - (clock.value - out) / CHAPTER_OUT_S) : Math.min(1, clock.value / (CHAPTER_IN_S * 0.6))))
const title = computed(() => (out >= 0 ? veil.value : Math.min(1, Math.max(0, (clock.value - CHAPTER_IN_S * 0.4) / CHAPTER_IN_S))))

const tick = (now: number): void => {
  const dt = Math.min(0.1, (now - last) / 1000)
  last = now
  clock.value += dt
  if (out < 0 && clock.value >= CHAPTER_IN_S + hold()) out = clock.value
  if (out >= 0 && clock.value - out >= CHAPTER_OUT_S) { stop(); endChapter(); return }
  raf = requestAnimationFrame(tick)
}
const stop = (): void => {
  cancelAnimationFrame(raf)
  window.removeEventListener('keydown', onKey, true)
}
const skip = (): void => { if (out < 0 && clock.value >= CHAPTER_SKIP_AT) out = clock.value }
const onKey = (e: KeyboardEvent): void => {
  if (e.code !== 'Space' && e.code !== 'Enter' && e.code !== 'Escape') return
  e.preventDefault()
  e.stopPropagation()
  skip()
}

watch(() => chapterCard.seq, () => {
  if (chapterCard.n < 0) return
  stop()
  clock.value = 0
  out = -1
  last = performance.now()
  sfx('chapter')
  window.addEventListener('keydown', onKey, true)
  raf = requestAnimationFrame(tick)
})
onMounted(() => {
  chapterCard.mounted++
  // The next chapter's painting, in hand before its card is due.
  held = window.setTimeout(() => { holdImage(UI_ART.get(`chapter-${[1, 2, 3, 4].find(n => chapterDue(n)) ?? ''}`)) }, 9000)
})
onUnmounted(() => { chapterCard.mounted--; window.clearTimeout(held); stop() })
</script>

<style scoped lang="sass">
.chapter-card
  position: fixed
  inset: 0
  z-index: calc(var(--bc-z-veil) + 5)
  display: flex
  align-items: center
  justify-content: center
  background: var(--bc-chapter-black)
  cursor: pointer
.chapter-card__scene
  position: absolute
  inset: 0
  width: 100%
  height: 100%
  object-fit: cover
  user-select: none
  animation: chapter-near 6s ease-out both
@keyframes chapter-near
  from
    transform: scale(1.02)
  to
    transform: scale(1.12) translateY(-1.5%)
// The words at the foot of the painting, on its own dark.
.chapter-card.has-scene
  align-items: flex-end
  &::after
    content: ''
    position: absolute
    inset: 0
    background: linear-gradient(180deg, rgba(6, 5, 12, 0.35) 0, transparent 26%, transparent 46%, rgba(6, 5, 12, 0.86) 100%)
  .chapter-card__title
    position: relative
    z-index: 1
    margin-bottom: max(7vh, env(safe-area-inset-bottom))
@media (prefers-reduced-motion: reduce)
  .chapter-card__scene
    animation: none
.chapter-card__title
  will-change: opacity, transform
// A line and the poster: side by side, the words left and the sheet right of them, on every screen (a phone held upright too: the
// line wraps in its half).
.chapter-card__title--scene
  display: flex
  align-items: center
  justify-content: center
  gap: clamp(0.8rem, 5vmin, 3rem)
  width: min(92vw, 62rem)
  padding-inline: max(0.6rem, env(safe-area-inset-left)) max(0.6rem, env(safe-area-inset-right))
  text-align: center
  > :first-child
    flex: 1 1 0
    min-width: 0
.chapter-card__poster
  flex: 0 0 auto
  display: block
  width: clamp(8.5rem, 38vmin, 17rem)
  // Room for the reward's ribbon, which hangs under the sheet.
  margin-bottom: 4vmin
  rotate: 2.5deg
  filter: drop-shadow(0 0 1.4rem rgba(255, 176, 64, 0.22))
</style>
