<template lang="pug">
  //- After her thanks for the Goblin King (`woods`): the same window, her own face, the road on, no gifts.
  FModal(v-if="woods" :model-value="true" :title="t('node.woods.name')" :is-closable="false" surface="parchment" tone="gold")
    div.call(data-woods-call)
      span.call__face(aria-hidden="true")
        Portrait(look="elder" ring="var(--bc-gold)")
      p.call__text {{ t('kingCall.woods') }}
    template(#footer)
      div.call__ways
        FButton(:label="t('arenaUnlock.woods')" type="success" size="md" icon="forward" place="woods" attention data-woods-go @click="answerWoodsCall(true)")
        FButton(:label="t('kingCall.stay')" type="primary" size="md" data-woods-stay @click="answerWoodsCall(false)")
  FModal(v-else :model-value="true" :title="t('quest.goblinKing.title')" :is-closable="false" surface="parchment" tone="gold")
    div.call(data-king-call)
      //- The Goblin King's own face (the icon set has no crown: it showed the fallback question mark).
      span.call__face(aria-hidden="true" data-king-face)
        Portrait(look="goblinKing" ring="var(--bc-gold)")
      p.call__text {{ t('kingCall.lead') }}
    //- Her gifts for going now (`data/kingCall.ts`): put on the moment "Defeat the Goblin King" is tapped.
    div.gift(v-if="gifts.length" data-king-gift)
      p.gift__lead {{ t('kingCall.gift', { who: t('npc.elderMara.name') }) }}
      div.gift__items
        div.gift__item(v-for="g in gifts" :key="g.id" :data-item="g.id")
          span.gift__icon
            ItemIcon(:id="g.id")
          span.gift__words
            span.gift__name {{ t(`item.${g.id}.name`) }}
            span.gift__stat(v-if="g.dex") +{{ g.dex }} {{ t('attr.dex.short') }}
    template(#footer)
      //- Both ways stacked under the text: no scrolling on a short landscape phone.
      div.call__ways
        FButton(:label="t('goal.king')" type="success" size="md" icon="forward" place="hollows" attention data-king-go @click="answerKingCall(true)")
        FButton(:label="t('kingCall.stay')" type="primary" size="md" data-king-stay @click="answerKingCall(false)")
</template>

<script setup lang="ts">
/**
 * Mara's call on the first day in Sunford (owner's batch of 2026-12-05, `data/kingCall.ts`): after her Goblin King lines, in place
 * of her conversation's list, two ways: on to the Goblin King (the Hollows, their siege first; the goal chip's own tap) with her
 * gifts on (#Event-Analysis round 3, A), or a stay in town (the chip keeps the King as the goal; no gifts).
 *
 * `woods`: the same window after her thanks for the Goblin King (owner, 2026-12-15, `data/kingCall.ts`): into the Whispering
 * Woods at once, or a stay in town. No gifts.
 */
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import FModal from '@/components/molecules/FModal.vue'
import FButton from '@/components/atoms/FButton.vue'
import Portrait from '@/components/art/Portrait.vue'
import ItemIcon from '@/components/art/ItemIcon.vue'
import { answerKingCall, answerWoodsCall } from '@/game/flow'
import { KING_CALL_GIFT, KING_GIFT_TIP } from '@/game/data/kingCall'
import { ITEM_BY_ID } from '@/game/data/items'
import { profile } from '@/game/state/profile'

defineProps<{ woods?: boolean }>()
const { t } = useI18n()
const gifts = computed(() => (profile.tips[KING_GIFT_TIP] === true ? [] : KING_CALL_GIFT.map(id => ({ id, dex: ITEM_BY_ID[id]?.mods.dex ?? 0 }))))
</script>

<style scoped lang="sass">
.call
  display: flex
  align-items: center
  gap: 1rem
  color: var(--bc-on)
.call__face
  flex: none
  width: clamp(3.4rem, 14vmin, 5rem)
  font-size: clamp(1rem, 4vmin, 1.4rem)
.call__text
  margin: 0
  max-width: 22rem
  font-size: clamp(0.95rem, 4vmin, 1.2rem)
  line-height: 1.3
  font-weight: 700
.gift
  margin-top: clamp(0.4rem, 2vmin, 0.8rem)
  color: var(--bc-on)
.gift__lead
  margin: 0 0 0.35rem
  font-size: clamp(0.8rem, 3.2vmin, 1rem)
  font-weight: 800
.gift__items
  display: flex
  gap: clamp(0.35rem, 1.6vmin, 0.6rem)
  max-width: 24rem
.gift__item
  flex: 1 1 0
  min-width: 0
  display: flex
  align-items: center
  gap: 0.4rem
  padding: 0.3rem 0.45rem
  border-radius: 0.6rem
  background: rgba(0, 0, 0, 0.1)
.gift__icon
  flex: none
  width: clamp(2.2rem, 9vmin, 2.9rem)
  height: clamp(2.2rem, 9vmin, 2.9rem)
  :deep(svg), :deep(img), :deep(canvas)
    width: 100%
    height: 100%
.gift__words
  display: flex
  flex-direction: column
  min-width: 0
.gift__name
  font-size: clamp(0.68rem, 2.6vmin, 0.85rem)
  font-weight: 700
  line-height: 1.15
  overflow-wrap: anywhere
.gift__stat
  font-size: clamp(0.72rem, 2.8vmin, 0.9rem)
  font-weight: 800
  color: #1f7a3a
.call__ways
  display: flex
  flex-direction: column
  align-items: stretch
  gap: clamp(0.3rem, 1.6vmin, 0.6rem)
  width: fit-content
  min-width: min(100%, 22rem)
  max-width: 100%
</style>
