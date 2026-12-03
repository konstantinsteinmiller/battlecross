<template lang="pug">
  //- A chapter opens (`game/state/chapter.ts`): black, its name in gold, a chime; a tap or a key ends it early.
  div.chapter-card(v-if="chapterCard.n >= 0" :style="{ opacity: veil }" role="status" aria-live="polite" data-chapter-card :data-chapter="chapterCard.n" @pointerdown="skip")
    div.chapter-card__title(:style="{ opacity: title, transform: `scale(${0.94 + 0.06 * title})` }")
      ChapterTitle(:text="label")
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { sfx } from '@/game/audio/sfx'
import { CHAPTER_HOLD_S, CHAPTER_IN_S, CHAPTER_OUT_S, CHAPTER_SKIP_AT, chapterCard, endChapter } from '@/game/state/chapter'
import ChapterTitle from '@/components/atoms/ChapterTitle.vue'

/** The chapter card over every screen (the loading veil included): the black, the title, the chime (`sfx('chapter')`). */
const { t } = useI18n()
const label = computed(() => (chapterCard.n === 0 ? t('chapter.prologue') : t('chapter.n', { n: chapterCard.n })))
const clock = ref(0)
let out = -1
let raf = 0
let last = 0

const veil = computed(() => (out >= 0 ? Math.max(0, 1 - (clock.value - out) / CHAPTER_OUT_S) : Math.min(1, clock.value / (CHAPTER_IN_S * 0.6))))
const title = computed(() => (out >= 0 ? veil.value : Math.min(1, Math.max(0, (clock.value - CHAPTER_IN_S * 0.4) / CHAPTER_IN_S))))

const tick = (now: number): void => {
  const dt = Math.min(0.1, (now - last) / 1000)
  last = now
  clock.value += dt
  if (out < 0 && clock.value >= CHAPTER_IN_S + CHAPTER_HOLD_S) out = clock.value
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
onMounted(() => { chapterCard.mounted++ })
onUnmounted(() => { chapterCard.mounted--; stop() })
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
.chapter-card__title
  will-change: opacity, transform
</style>
