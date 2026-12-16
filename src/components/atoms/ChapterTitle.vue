<template lang="pug">
  //- Two layers of the same words: the crimson rim behind (a 4 px stroke, half of it outside the letters: 2 px of border), the
  //- gold in front. One layer could not do both: a gradient fill clipped to the text paints over its own stroke.
  span.chapter-title(:class="{ 'chapter-title--line': line }" :data-text="text")
    span.chapter-title__rim(aria-hidden="true") {{ text }}
    span.chapter-title__gold {{ text }}
</template>

<script setup lang="ts">
/**
 * A chapter's name ("Prologue", "Chapter 1" …) as it opens on the black: gold leaf letters (a bright top, a deep amber
 * foot) inside a 2 px deep crimson rim, with a warm glow round the word.
 *
 * Why crimson: on black a dark rim disappears and a pale one melts into the gold. A crimson the lightness of the gold's
 * shadow stands off the black (about 2.7:1) and off the gold (about 5:1, and the opposite warmth), and red and gold read as
 * a royal title, which suits a chapter's opening.
 */
/** `line`: a sentence and not a name (the scene card): smaller, and it may wrap. */
defineProps<{ text: string; line?: boolean }>()
</script>

<style scoped lang="sass">
.chapter-title
  position: relative
  display: inline-grid
  font-family: var(--font-ui)
  font-size: clamp(3.2rem, 14vmin, 6.4rem)
  line-height: 1.05
  letter-spacing: 0.06em
  white-space: nowrap
  filter: drop-shadow(0 0 0.35em rgba(255, 176, 64, 0.38))
// A sentence: a third of the size, wrapping in both layers alike (they are one grid cell, so their lines break at the same words).
.chapter-title--line
  font-size: clamp(1.35rem, 6.2vmin, 3rem)
  line-height: 1.16
  letter-spacing: 0.03em
  white-space: normal
  overflow-wrap: break-word
  text-wrap: balance
  .chapter-title__rim
    -webkit-text-stroke-width: 3px
.chapter-title__rim, .chapter-title__gold
  grid-area: 1 / 1
.chapter-title__rim
  color: var(--bc-chapter-rim)
  -webkit-text-stroke: 4px var(--bc-chapter-rim)
.chapter-title__gold
  color: var(--bc-chapter-leaf-2)
  background: linear-gradient(180deg, var(--bc-chapter-leaf-1) 0%, var(--bc-chapter-leaf-2) 38%, var(--bc-chapter-leaf-3) 58%, var(--bc-chapter-leaf-4) 100%)
  -webkit-background-clip: text
  background-clip: text
  -webkit-text-fill-color: transparent
</style>
