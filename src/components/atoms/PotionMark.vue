<template lang="pug">
  span.potion-mark(:class="`potion-mark--${kind}`" role="img" :aria-label="label")
    img.potion-mark__img(v-if="art" :src="art" alt="" aria-hidden="true" draggable="false")
    svg.potion-mark__img(v-else :viewBox="mark.viewBox" aria-hidden="true" focusable="false")
      path(:d="mark.d")
</template>

<script setup lang="ts">
/**
 * A health or mana flask as a small mark (the one the potion buttons wear), for a line of text: "+2 [flask] +1 [flask]". Painted when
 * the painting is there, the vector mark otherwise.
 */
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { ICON_ART } from '@/game/assets/overrides'
import { MARKS } from '@/components/icons/marks'

const props = defineProps<{ kind: 'health' | 'mana' }>()
const { t } = useI18n()
const art = computed(() => ICON_ART.get(`mark-potion-${props.kind}`))
const mark = computed(() => MARKS[`potion-${props.kind}` as 'potion-health' | 'potion-mana'])
const label = computed(() => t(props.kind === 'health' ? 'wind.healthPotion' : 'wind.manaPotion'))
</script>

<style scoped lang="sass">
.potion-mark
  display: inline-flex
  align-items: center
  justify-content: center
  width: 1.35em
  height: 1.35em
  vertical-align: middle
.potion-mark__img
  width: 100%
  height: 100%
  object-fit: contain
  filter: drop-shadow(0 1px 0 var(--bc-ink))
.potion-mark--health path
  fill: var(--bc-red)
.potion-mark--mana path
  fill: var(--bc-blue)
</style>
