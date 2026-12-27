<template lang="pug">
  div.wanted(aria-live="polite")
    Transition(name="wanted")
      button.wanted__card(v-if="shown" :key="shown" type="button" data-wanted-poster :aria-label="t('wanted.title')" @click="shown = 0")
        WantedSheet
</template>

<script setup lang="ts">
/**
 * ─── The Goblin King's wanted poster (roadmap #EXT-8) ───────────────────────
 *
 * Once the teachers are out of the cage the knight pins the bounty up: the King on his boar, a name to chase, and
 * what it pays (his hoard). Shown for a few seconds each time `hud.wanted` changes; a tap puts it away. The sheet
 * itself is `WantedSheet.vue`.
 */
import { onUnmounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { hud } from '@/game/state/hud'
import WantedSheet from './WantedSheet.vue'

const { t } = useI18n()
const shown = ref(0)
let timer: ReturnType<typeof setTimeout> | null = null

watch(() => hud.wanted, (id) => {
  if (!id) return
  shown.value = id
  if (timer) clearTimeout(timer)
  timer = setTimeout(() => { shown.value = 0 }, 7500)
})
onUnmounted(() => { if (timer) clearTimeout(timer) })
</script>

<style scoped lang="sass">
.wanted
  position: absolute
  inset: 0
  pointer-events: none
.wanted__card
  position: absolute
  right: max(12px, 3vw)
  top: 22vh
  width: max(150px, calc(clamp(10rem, 34vmin, 17rem) * var(--hud-s, 1)))
  aspect-ratio: 1
  display: block
  padding: 0
  border: 0
  background: none
  pointer-events: auto
  cursor: pointer
  transform: rotate(2.5deg)
  filter: drop-shadow(0 6px 0 rgba(15, 12, 25, 0.35))
  // On a phone the skills stand in this corner: the poster hangs beside them.
  @media (max-height: 520px)
    right: 31vw
.wanted-enter-active
  animation: wanted-in 380ms var(--bc-ease-pop) both
.wanted-leave-active
  transition: opacity 280ms ease
.wanted-leave-to
  opacity: 0
@keyframes wanted-in
  from
    opacity: 0
    transform: translateY(-26px) rotate(-6deg) scale(1.25)
@media (prefers-reduced-motion: reduce)
  .wanted-enter-active
    animation: none
</style>
