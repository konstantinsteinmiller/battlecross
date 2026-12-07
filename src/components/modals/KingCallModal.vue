<template lang="pug">
  FModal(:model-value="true" :title="t('quest.goblinKing.title')" :is-closable="false" surface="parchment" tone="gold")
    div.call(data-king-call)
      span.call__icon(aria-hidden="true")
        GameIcon(name="crown")
      p.call__text {{ t('kingCall.lead') }}
    template(#footer)
      //- Both ways stacked under the text: no scrolling on a short landscape phone.
      div.call__ways
        FButton(:label="t('goal.king')" type="success" size="md" icon="forward" attention data-king-go @click="answerKingCall(true)")
        FButton(:label="t('kingCall.stay')" type="primary" size="md" data-king-stay @click="answerKingCall(false)")
</template>

<script setup lang="ts">
/**
 * Mara's call on the first day in Sunford (owner's batch of 2026-12-05, `data/kingCall.ts`): after her Goblin King lines, in place
 * of her conversation's list, two ways: on to the Goblin King (the Hollows, their siege first; the goal chip's own tap) or a stay
 * in town (the chip keeps the King as the goal).
 */
import { useI18n } from 'vue-i18n'
import FModal from '@/components/molecules/FModal.vue'
import FButton from '@/components/atoms/FButton.vue'
import GameIcon from '@/components/icons/GameIcon.vue'
import { answerKingCall } from '@/game/flow'

const { t } = useI18n()
</script>

<style scoped lang="sass">
.call
  display: flex
  align-items: center
  gap: 1rem
  color: var(--bc-on)
.call__icon
  flex: none
  display: grid
  place-items: center
  width: clamp(3.4rem, 14vmin, 5rem)
  height: clamp(3.4rem, 14vmin, 5rem)
  border-radius: 0.9rem
  background: rgba(0, 0, 0, 0.12)
  :deep(svg), :deep(img)
    width: 70%
    height: 70%
.call__text
  margin: 0
  max-width: 22rem
  font-size: clamp(0.95rem, 4vmin, 1.2rem)
  line-height: 1.3
  font-weight: 700
.call__ways
  display: flex
  flex-direction: column
  align-items: stretch
  gap: clamp(0.3rem, 1.6vmin, 0.6rem)
  width: min(100%, 22rem)
</style>
