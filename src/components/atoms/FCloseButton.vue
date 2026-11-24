<template lang="pug">
  button.f-close(type="button" :aria-label="label" @click="emit('close')")
    span.f-close__shadow(aria-hidden="true")
    span.f-close__body
      GameIcon.f-close__icon(name="close")
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import GameIcon from '@/components/icons/GameIcon.vue'

/**
 * The window's close button, as every window wears it (`FModal`'s): a red rounded square on its plate with the cross in it. The
 * dialog and any other thing that closes uses this one, so closing looks the same everywhere. Where it sits is the parent's.
 */
const props = defineProps<{ ariaLabel?: string }>()
const emit = defineEmits<{ close: [] }>()
const { t } = useI18n()
const label = computed(() => props.ariaLabel ?? t('close'))
</script>

<style scoped lang="sass">
@use '@/assets/css/cel'

.f-close
  +cel.tone('red')
  position: relative
  width: clamp(2.1rem, 8.5vw, 2.75rem)
  height: clamp(2.1rem, 8.5vw, 2.75rem)
  min-width: 2.1rem
  min-height: 2.1rem
  padding: 0
  border: 0
  border-radius: clamp(0.5rem, 2vw, 0.75rem)
  background: none
  cursor: pointer
  pointer-events: auto
  touch-action: manipulation
  -webkit-tap-highlight-color: transparent
  +cel.focus-ring
  &:hover .f-close__body
    filter: brightness(1.08)
  &:active .f-close__body
    transition-duration: var(--bc-t-press)
    transition-timing-function: ease-out
    transform: translateY(var(--bc-press-sm)) scale(1.04, 0.92)
.f-close__shadow
  position: absolute
  inset: 0
  transform: translateY(var(--bc-press-sm))
  border: var(--bc-ol) solid var(--bc-ink)
  border-radius: clamp(0.5rem, 2vw, 0.75rem)
  background-color: var(--c-deep)
.f-close__body
  position: relative
  display: flex
  align-items: center
  justify-content: center
  width: 100%
  height: 100%
  border: var(--bc-ol) solid var(--bc-ink)
  border-radius: clamp(0.5rem, 2vw, 0.75rem)
  +cel.fill(48%, 88%)
  color: var(--bc-text)
  overflow: hidden
  transition: transform var(--bc-t-release) var(--bc-ease-bounce), filter 120ms ease-out
  .f-close__icon
    position: relative
    width: 48%
    height: 48%
    filter: drop-shadow(0 2px 0 var(--bc-ink)) drop-shadow(1px 0 0 var(--bc-ink)) drop-shadow(-1px 0 0 var(--bc-ink)) drop-shadow(0 -1px 0 var(--bc-ink))
</style>
