<template lang="pug">
  //- The painted herb once it exists (`images/icons/herb-<id>.webp`), the drawing until then.
  img.plant-icon(v-if="art" :src="art" alt="" draggable="false" aria-hidden="true")
  span.plant-icon(v-else aria-hidden="true" v-html="svg")
</template>

<script setup lang="ts">
/**
 * A herb's picture (roadmap #88): the toast when one is picked, the bag's Herbs tab, the alchemist's counter. Painted by the
 * art pipeline (`sheet-icons-herbs`, owner 2026-12-15); while a file is missing, the drawing it was painted from
 * (`art/pouchRefs.ts`): the same silhouette and colours as the herb in the world, so the toast, the pouch and the plant on the
 * ground are recognisably one thing.
 */
import { computed } from 'vue'
import { ICON_ART } from '@/game/assets/overrides'
import { herbArtId, plantSvg } from '@/game/art/pouchRefs'

const props = defineProps<{ id: string }>()
const art = computed(() => ICON_ART.get(herbArtId(props.id)))
const svg = computed(() => plantSvg(props.id))
</script>

<style scoped lang="sass">
.plant-icon
  display: block
  width: 100%
  height: 100%
  overflow: visible
  object-fit: contain
  user-select: none
  :deep(svg)
    display: block
    width: 100%
    height: 100%
    overflow: visible
</style>
