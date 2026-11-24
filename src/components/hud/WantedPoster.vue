<template lang="pug">
  div.wanted(aria-live="polite")
    Transition(name="wanted")
      button.wanted__card(v-if="shown" :key="shown" type="button" data-wanted-poster :aria-label="t('wanted.title')" @click="shown = 0")
        img.wanted__art(:src="src" alt="" draggable="false")
        span.wanted__title {{ t('wanted.title') }}
        span.wanted__name {{ t('enemy.goblinKing') }}
        span.wanted__reward {{ t('hoard.title') }}
</template>

<script setup lang="ts">
/**
 * ─── The Goblin King's wanted poster (roadmap #EXT-8) ───────────────────────
 *
 * Once the teachers are out of the cage the knight pins the bounty up: the King on his boar, a name to chase, and
 * what it pays (his hoard). Shown for a few seconds each time `hud.wanted` changes; a tap puts it away. The picture
 * is `images/ui/wanted.webp` once painted, the drawing it was painted from until then (`art/brandRefs.ts`).
 */
import { onUnmounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { hud } from '@/game/state/hud'
import { UI_ART } from '@/game/assets/overrides'
import { WANTED_SVG } from '@/game/art/brandRefs'

const { t } = useI18n()
const shown = ref(0)
const src = UI_ART.get('wanted') ?? `data:image/svg+xml,${encodeURIComponent(WANTED_SVG)}`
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
@use '@/assets/css/cel'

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
  // The words scale with the sheet, not with the screen: a container's own width is their unit.
  container-type: inline-size
  filter: drop-shadow(0 6px 0 rgba(15, 12, 25, 0.35))
.wanted__art
  display: block
  width: 100%
  height: 100%
  object-fit: contain
  user-select: none
// The painted poster's two blank bands, measured on `images/ui/wanted.webp` (256 px square, the sheet 43-212 across): the title band's
// inside is y 45-69 px, the lower one's y 192-216 px, both x 73-183 px. The words sit inside them (#247): WANTED above the portrait, the
// name below it; the reward is a ribbon under the sheet. (The drawing it was painted from has its bands at 17-28 % and 77-88 %: close
// enough that the same boxes read well on it too.)
.wanted__title, .wanted__name
  position: absolute
  left: 28.9%
  width: 42.2%
  display: flex
  align-items: center
  justify-content: center
  text-align: center
  +cel.label
  color: var(--bc-ink)
  line-height: 1
.wanted__title
  top: 17.7%
  height: 9.2%
  font-size: max(9px, 8.4cqw)
  letter-spacing: 0.06em
  color: var(--bc-red-deep)
.wanted__name
  top: 75.2%
  height: 9.2%
  font-size: max(8px, 4.4cqw)
  white-space: nowrap
  overflow: hidden
  text-overflow: ellipsis
  color: var(--bc-wood-deep)
// What it pays, a ribbon hung under the sheet.
.wanted__reward
  position: absolute
  left: 50%
  top: 93%
  translate: -50% 0
  max-width: 100%
  padding: 0.15em 0.9em
  border: var(--bc-ol-thin) solid var(--bc-ink)
  border-radius: var(--bc-r-pill)
  background: var(--bc-gold)
  +cel.label
  color: var(--bc-ink)
  line-height: 1.2
  white-space: nowrap
  font-size: max(9px, 5.2cqw)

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
