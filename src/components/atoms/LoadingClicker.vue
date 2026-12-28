<template lang="pug">
div.clicker(ref="el" aria-hidden="true")
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'

/**
 * The place of the loading screens' mini-game (`utils/loadingClicker`). Pure decoration: it never gates or delays the loading, and is
 * gone with the screen. The game is an inline script in index.html (`window.__bcClicker`), already playing on the static splash: this
 * place takes it over as it stands. Without that script (a page that lacks it) the same code is fetched as a lazy chunk instead.
 * A weak device gets no game: `no-play` on <html> folds the place away.
 */
const el = ref<HTMLElement | null>(null)
let stop: (() => void) | null = null
let alive = true

onMounted(() => {
  const inline = window.__bcClicker
  if (inline) { stop = inline.mount(el.value!); return }
  void import('@/utils/loadingClicker/index').then(({ mountClicker }) => {
    if (alive && el.value) stop = mountClicker(el.value)
  })
})

onBeforeUnmount(() => {
  alive = false
  stop?.()
  stop = null
})
</script>

<style scoped lang="sass">
// In flow, under the progress bar (the splash's `.play` or the veil's card sets its width).
.clicker
  position: relative
  aspect-ratio: 5 / 3
  touch-action: manipulation
  user-select: none
  -webkit-user-select: none
  -webkit-tap-highlight-color: transparent
// (Not `:global(.no-play) .clicker`: Vue would keep only `.no-play` of it and hide the whole page.)
.no-play .clicker
  display: none
</style>
