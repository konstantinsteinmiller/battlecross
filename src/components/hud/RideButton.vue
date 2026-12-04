<template lang="pug">
  //- The Hollows' cart at either end of its tunnel: the Ride button, the standard one the Undercroft's train shows.
  div.ride(v-if="rideHud.canRide")
    FButton(type="success" size="lg" icon="steering" icon-position="left" attention data-ride :aria-label="t('under.ride')" @click="rideActions.ride")
      span.ride__label {{ t('under.ride') }}
      KeyCap.ride__key(v-if="hud.device === 'mouse'" :code="interactCode")
  //- The dynamite crate on the first run up: the warning, then (in sight, the world at half speed) the Jump button big, low on the
  //- right where the Undercroft's Hop sits, with both keys that do it on a keyboard. Pressed, it settles: the cart leaps at the crate.
  div.ride__jump(v-if="rideHud.warn || rideHud.braced" :class="{ 'is-sight': rideHud.warn === 'jump' }")
    div.ride__say(v-if="rideHud.warn" role="status") {{ t('under.dynamite') }}
    FButton(type="warning" :size="rideHud.warn === 'jump' ? 'lg' : 'md'" icon="dodge" icon-position="left" :attention="rideHud.warn === 'jump'" :is-disabled="rideHud.braced" data-jump :aria-label="t('under.jump')" @click="rideActions.jump")
      span.ride__label {{ t('under.jump') }}
      template(v-if="hud.device === 'mouse'")
        KeyCap.ride__key(:code="interactCode")
        KeyCap.ride__key(:code="rollCode")
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { rideActions, rideHud } from '@/game/state/rideHud'
import { hud } from '@/game/state/hud'
import { DEFAULT_BINDINGS } from '@/game/engine/keyBindings'
import FButton from '@/components/atoms/FButton.vue'
import KeyCap from '@/components/glyphs/KeyCap.vue'

/** The Hollows' cart run up to the King (`sim/hollowsRide.ts`): the button that puts the hero in the cart, and the jump over the crate. */
const { t } = useI18n()
const interactCode = DEFAULT_BINDINGS.interact[0]!
const rollCode = DEFAULT_BINDINGS.roll[0]!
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
  & + & {
    margin-inline-start: 0.3rem;
  }
}
/* Low on the right, where a thumb rests (the Undercroft's Hop sits there too): the cart and the rails ahead stay clear. */
.ride__jump {
  position: absolute;
  right: 4%;
  bottom: 18%;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 10px;
  pointer-events: auto;
}
.ride__say {
  max-width: min(80vw, 30rem);
  padding: 8px 18px;
  border-radius: 14px;
  background: rgba(30, 22, 14, 0.88);
  color: var(--bc-stitch);
  font-weight: 800;
  text-align: center;
  box-shadow: 0 2px 0 rgba(0, 0, 0, 0.5);
}
.ride__jump.is-sight .ride__say {
  color: var(--bc-gold-hi);
}
</style>
