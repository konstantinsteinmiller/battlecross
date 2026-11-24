<template lang="pug">
  FButton(
    type="secondary"
    :size="size"
    icon="fast-forward"
    icon-position="left"
    :aria-label="label"
    @click="emit('skip')"
  )
    span.skip__label {{ label }}
    KeyCap.skip__key(v-if="keyCode && !touch" :code="keyCode")
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import FButton from '@/components/atoms/FButton.vue'
import KeyCap from '@/components/glyphs/KeyCap.vue'
import { hud } from '@/game/state/hud'

/**
 * THE skip button of the game: the intro's (the game's own button, a double-triangle glyph, the word and, on a keyboard, the key).
 * Every cutscene and every skippable scene uses this one, so a skip looks the same wherever it stands. Where it sits on the
 * screen is the parent's.
 */
withDefaults(defineProps<{ size?: 'sm' | 'md'; keyCode?: string }>(), { size: 'md', keyCode: '' })
const emit = defineEmits<{ skip: [] }>()
const { t } = useI18n()
const label = computed(() => t('intro.skip'))
const touch = computed(() => hud.device !== 'mouse')
</script>

<style scoped lang="sass">
.skip__label
  margin-inline-end: 0.4rem
.skip__key
  height: 1.5em
</style>
