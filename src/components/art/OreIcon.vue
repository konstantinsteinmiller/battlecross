<template lang="pug">
  //- The painted nugget once it exists (`images/icons/ore-<id>.webp`), the drawing until then.
  img.ore-icon(v-if="art" :src="art" alt="" draggable="false" aria-hidden="true")
  span.ore-icon(v-else aria-hidden="true" v-html="svg")
</template>

<script setup lang="ts">
/**
 * A nugget of ore (#99): the toast when one is mined, the bag's Ore tab and the smith's counter. Painted by the art pipeline
 * (`sheet-icons-ores`, owner 2026-12-15), each metal its own picture; while a file is missing, the drawing it was painted from
 * (`art/pouchRefs.ts`): one nugget, in each metal's own colours. Demonglass and Mythic Ichor (afterplay) are nuggets too.
 */
import { computed } from 'vue'
import { ICON_ART } from '@/game/assets/overrides'
import { oreArtId, oreSvg } from '@/game/art/pouchRefs'

const props = defineProps<{ id: string }>()
const art = computed(() => ICON_ART.get(oreArtId(props.id)))
const svg = computed(() => oreSvg(props.id))
</script>

<style scoped lang="sass">
.ore-icon
  display: block
  width: 100%
  height: 100%
  object-fit: contain
  user-select: none
  :deep(svg)
    display: block
    width: 100%
    height: 100%
</style>
