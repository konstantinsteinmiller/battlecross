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
    KeyCap.skip__key(v-if="(keyCode || space) && !touch" :code="keyCode || 'Space'")
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted } from 'vue'
import { useI18n } from 'vue-i18n'
import FButton from '@/components/atoms/FButton.vue'
import KeyCap from '@/components/glyphs/KeyCap.vue'
import { hud } from '@/game/state/hud'

/**
 * THE skip button of the game: the intro's (the game's own button, a double-triangle glyph, the word and, on a keyboard, the key).
 * Every cutscene and every skippable scene uses this one, so a skip looks the same wherever it stands. Where it sits on the
 * screen is the parent's.
 */
const props = withDefaults(defineProps<{ size?: 'sm' | 'md'; keyCode?: string; space?: boolean }>(), { size: 'md', keyCode: '', space: false })
const emit = defineEmits<{ skip: [] }>()
/** `space`: Space skips too, while the button is up (the films after the intro; the intro keeps its own key). It is taken
 *  before the game sees it, so it never dodges or hops behind the film. */
const onKey = (e: KeyboardEvent): void => {
  if (!props.space || e.code !== 'Space') return
  e.preventDefault()
  e.stopImmediatePropagation()
  if (!e.repeat) emit('skip')
}
onMounted(() => window.addEventListener('keydown', onKey, true))
onUnmounted(() => window.removeEventListener('keydown', onKey, true))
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
