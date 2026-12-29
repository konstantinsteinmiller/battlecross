<template lang="pug">
  FModal(:model-value="true" :title="t('arenaUnlock.onTitle')" :is-closable="false" surface="parchment" tone="gold")
    div.arena(data-arena-unlock)
      span.arena__icon(aria-hidden="true")
        GameIcon(name="map")
      p.arena__text {{ t('arenaUnlock.onBody') }}
    //- Why the Woods (owner, 2026-12-15): the hero's own thought, over the two ways.
    p.arena__why(data-arena-why) {{ t('arenaUnlock.why') }}
    template(#footer)
      //- Two ways on: back to Mara, who gave the quest (the first), or straight into the Woods. (The Colosseum is not offered
      //- here, owner's batch of 2026-12-05: it stays open on the map.)
      div.arena__ways
        FButton(:label="t('arenaUnlock.mara')" type="success" size="md" icon="forward" place="sunford" attention data-arena-mara @click="closeArenaUnlock('mara')")
        FButton(:label="t('arenaUnlock.woods')" type="primary" size="md" icon="forward" place="woods" data-arena-woods @click="closeArenaUnlock('woods')")
        //- Offered in the King's hall (#321): he may as well look round first.
        FButton(v-if="flow.wayInHall" :label="t('level.stay')" type="secondary" size="md" data-arena-stay @click="closeArenaUnlock('map')")
</template>

<script setup lang="ts">
/**
 * After the Goblin King (roadmap #201): shown once, in his hall when the hero has looked round (`coach/kingAfter.ts`, #321) or at
 * the latest when the visit is closed (`flow.afterVisit`), with the world map's icon, one short line, the hero's
 * thought on why the Woods are next (owner, 2026-12-15), and two ways on: back
 * to Mara in Sunford, who gave the quest (she walks up, thanks him and names
 * the road, `data/kingCall.ts`), or straight into the Whispering Woods (which
 * also counts as Mara's word on the road, so her goal is done). The colosseum
 * is no longer offered here (owner's batch of 2026-12-05): it is open on the map.
 */
import { useI18n } from 'vue-i18n'
import FModal from '@/components/molecules/FModal.vue'
import FButton from '@/components/atoms/FButton.vue'
import GameIcon from '@/components/icons/GameIcon.vue'
import { closeArenaUnlock, flow } from '@/game/flow'

const { t } = useI18n()
</script>

<style scoped lang="sass">
.arena
  display: flex
  align-items: center
  gap: 1rem
  color: var(--bc-on)
.arena__icon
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
.arena__text
  margin: 0
  max-width: 22rem
  font-size: clamp(0.95rem, 4vmin, 1.2rem)
  line-height: 1.3
  font-weight: 700
.arena__why
  margin: clamp(0.45rem, 2vmin, 0.8rem) 0 0
  max-width: 27rem
  font-size: clamp(0.85rem, 3.4vmin, 1.05rem)
  line-height: 1.3
  font-style: italic
  font-weight: 600
  color: var(--bc-on)
  opacity: 0.86
.arena__ways
  display: flex
  flex-direction: column
  align-items: stretch
  gap: clamp(0.3rem, 1.6vmin, 0.6rem)
  // As wide as the longer of the two needs (a place's picture, its words, the arrow).
  width: fit-content
  min-width: min(100%, 22rem)
  max-width: 100%
</style>
