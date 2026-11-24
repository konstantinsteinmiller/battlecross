<template lang="pug">
  span.class-disc(:class="{ 'is-unmet': unmet }" :style="{ '--tint': CLASSES[cls].color }" :data-class-disc="cls")
    span.class-disc__unknown(v-if="unmet" aria-hidden="true") ?
    ArtIcon(v-else :glyph="glyph" :tint="CLASSES[cls].color" :src="ICON_ART.get(`class-${cls}`)" frame="none")
</template>

<script setup lang="ts">
/**
 * A class as a round button's face: its emblem on a disc of the class's colour, the drawing filling the disc (it is drawn 1.575
 * times as large as its own box, which keeps a margin round it). The skills page's class row and the town map's teacher card
 * both use it, so a class looks the same wherever it is named. `unmet`: a school the hero has not met yet, a dark "?".
 */
import { computed } from 'vue'
import { CLASSES, skillsOf, type ClassId } from '@/game/data/skills'
import { ICON_ART } from '@/game/assets/overrides'
import ArtIcon from '@/components/art/ArtIcon.vue'

const props = withDefaults(defineProps<{ cls: ClassId; unmet?: boolean }>(), { unmet: false })
// (no TypeScript in the template: the dev server's template module is plain JavaScript)
const glyph = computed(() => `skill.${skillsOf(props.cls)[0]!.id}`)
</script>

<style scoped lang="sass">
.class-disc
  display: block
  width: min(100%, 3.1rem)
  aspect-ratio: 1
  padding: 14%
  overflow: hidden
  box-sizing: border-box
  border: var(--bc-ol) solid var(--bc-ink)
  border-radius: 50%
  background: linear-gradient(180deg, color-mix(in srgb, var(--tint) 60%, var(--bc-white)) 0, color-mix(in srgb, var(--tint) 60%, var(--bc-white)) 46%, var(--tint) 46%, var(--tint) 100%)
  box-shadow: var(--bc-drop)
  > :deep(.art-icon)
    transform: scale(1.575)
// A school not met yet (#181, D4): a dark disc with a question mark.
.class-disc.is-unmet
  display: flex
  align-items: center
  justify-content: center
  background: linear-gradient(180deg, var(--bc-slate-hi) 0, var(--bc-slate-lo) 100%)
.class-disc__unknown
  font-family: var(--font-ui)
  font-weight: 800
  font-size: 1.4rem
  line-height: 1
  color: rgba(255, 255, 255, 0.55)
</style>
