<template lang="pug">
  //- The Goblin King's wanted sheet itself: the picture, WANTED above the portrait, his name below it, what it pays on a ribbon.
  span.wanted-sheet(:style="{ '--t': chars(t('wanted.title')), '--n': chars(t('enemy.goblinKing')) }")
    img.wanted__art(:src="src" alt="" draggable="false")
    span.wanted__title {{ t('wanted.title') }}
    span.wanted__name {{ t('enemy.goblinKing') }}
    span.wanted__reward {{ t('hoard.title') }}
</template>

<script setup lang="ts">
/**
 * ─── The wanted sheet (roadmap #EXT-8) ───────────────────────────────────────
 *
 * The sheet alone, as wide as whatever holds it: pinned up in the field (`WantedPoster.vue`) and shown again on the black card
 * before the Hollows ("Ready to defeat the Goblin King?", `ChapterCard.vue`). The picture is `images/ui/wanted.webp` once
 * painted, the drawing it was painted from until then (`art/brandRefs.ts`).
 */
import { useI18n } from 'vue-i18n'
import { UI_ART } from '@/game/assets/overrides'
import { WANTED_SVG } from '@/game/art/brandRefs'

const { t } = useI18n()
/** How long the words are: in the guild look they fill their band (`_dialogs.sass`). */
const chars = (s: string): number => Math.max(4, [...s].length)
const src = UI_ART.get('wanted') ?? `data:image/svg+xml,${encodeURIComponent(WANTED_SVG)}`
</script>

<style scoped lang="sass">
@use '@/assets/css/cel'

.wanted-sheet
  position: relative
  display: block
  width: 100%
  aspect-ratio: 1
  // The words scale with the sheet, not with the screen: a container's own width is their unit.
  container-type: inline-size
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
</style>
