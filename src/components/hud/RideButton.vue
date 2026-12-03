<template lang="pug">
  //- The Hollows' cart at the foot of its tunnel: the Ride button, the standard one the Undercroft's train shows.
  div.ride(v-if="rideHud.canRide")
    FButton(type="success" size="lg" icon="steering" icon-position="left" attention data-ride :aria-label="t('under.ride')" @click="rideActions.ride")
      span.ride__label {{ t('under.ride') }}
      KeyCap.ride__key(v-if="hud.device === 'mouse'" :code="interactCode")
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { rideActions, rideHud } from '@/game/state/rideHud'
import { hud } from '@/game/state/hud'
import { DEFAULT_BINDINGS } from '@/game/engine/keyBindings'
import FButton from '@/components/atoms/FButton.vue'
import KeyCap from '@/components/glyphs/KeyCap.vue'

/** The Hollows' cart run up to the King (`sim/hollowsRide.ts`): the button that puts the hero in the cart. */
const { t } = useI18n()
const interactCode = DEFAULT_BINDINGS.interact[0]!
</script>

<style scoped lang="scss">
.ride {
  position: absolute;
  left: 50%;
  bottom: 24%;
  transform: translateX(-50%);
  pointer-events: auto;
}
.ride__label {
  margin-inline-end: 0.5rem;
}
.ride__key {
  height: 1.5em;
}
</style>
