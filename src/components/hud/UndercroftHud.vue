<template lang="pug">
  div.under(aria-live="polite")
    //- The dark corridor: only a lit radius shows, the braziers widen it.
    div.under__veil(v-if="underHud.dark" :style="{ '--lit': underHud.lit }" aria-hidden="true")
    //- (Not in the fight: the boss's plate and chip are the goal then, and the telegraphs say the rest.)
    div.under__goal(v-if="underHud.phase !== 'warden'") {{ t(`under.goal.${underHud.thieves ? 'thieves' : underHud.station && !underHud.riding ? 'ride' : underHud.phase}`) }}
    //- The waiting train: the Ride button shows when he stands by the front cart.
    //- The standard button: the wheel glyph, the word, and on a keyboard the key that does the same.
    div.under__ride(v-if="underHud.canRide")
      FButton(type="success" size="lg" icon="steering" icon-position="left" attention data-ride :aria-label="t('under.ride')" @click="underActions.ride")
        span.under__ride-label {{ t('under.ride') }}
        KeyCap.under__ride-key(v-if="hud.device === 'mouse'" :code="interactCode")
    //- The three rails while he rides: the one he is on, and the one his lean has asked for at the next crossover.
    div.under__lanes(v-if="underHud.riding" aria-hidden="true")
      span.lane(v-for="n in 3" :key="n" :class="{ 'is-on': underHud.lane === n - 1, 'is-want': underHud.want === n - 1 }")
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { underActions, underHud } from '@/game/state/underHud'
import { hud } from '@/game/state/hud'
import { DEFAULT_BINDINGS } from '@/game/engine/keyBindings'
import FButton from '@/components/atoms/FButton.vue'
import KeyCap from '@/components/glyphs/KeyCap.vue'

/** The Smugglers' Undercroft's overlay (#EXT-1): the dark veil, one line saying what to do, the Ride button and the lane marks. There is no skip: the fight and the loot are the point (#251). */
const { t } = useI18n()
const interactCode = DEFAULT_BINDINGS.interact[0]!
</script>

<style scoped lang="scss">
.under {
  position: absolute;
  inset: 0;
  pointer-events: none;
}
/* A hole of light round the hero (the camera keeps him near the middle); the braziers grow it. */
.under__veil {
  position: absolute;
  inset: 0;
  background: radial-gradient(circle at 50% 56%, transparent calc(8% + var(--lit, 0.25) * 22%), rgba(4, 3, 8, 0.7) calc(18% + var(--lit, 0.25) * 30%), rgba(2, 1, 4, 0.9) 80%);
  transition: background 0.4s;
}
.under__goal {
  position: absolute;
  top: 14%;
  left: 50%;
  transform: translateX(-50%);
  max-width: 80%;
  padding: 8px 18px;
  border-radius: 14px;
  background: rgba(30, 22, 14, 0.82);
  color: var(--bc-stitch);
  font-weight: 700;
  text-align: center;
  box-shadow: 0 2px 0 rgba(0, 0, 0, 0.5);
}
.under__ride {
  position: absolute;
  left: 50%;
  bottom: 24%;
  transform: translateX(-50%);
  pointer-events: auto;
}
.under__ride-label {
  margin-inline-end: 0.5rem;
}
.under__ride-key {
  height: 1.5em;
}
.under__lanes {
  position: absolute;
  left: 50%;
  top: 24%;
  transform: translateX(-50%);
  display: flex;
  gap: 10px;
  padding: 8px 12px;
  border-radius: 12px;
  background: rgba(30, 22, 14, 0.6);
}
.lane {
  width: 30px;
  height: 10px;
  border-radius: 5px;
  background: rgba(255, 233, 184, 0.28);
  box-shadow: inset 0 0 0 2px transparent;
  transition: background 0.15s, box-shadow 0.15s;
}
.lane.is-want {
  box-shadow: inset 0 0 0 2px var(--bc-gold);
}
.lane.is-on {
  background: var(--bc-gold);
}
</style>
