<template lang="pug">
  div.under(aria-live="polite")
    //- Dark, the whole visit: what shows is what a light reaches. His lantern's circle (the braziers he has lit widen it), a circle
    //- round every fire that burns, and where they fell in the daylight through the hole (owner, 2026-12-13: dark from the first
    //- picture; 2026-12-14: dark to the way out, and a lit brazier lights the ground round itself).
    div.under__sun(v-if="underHud.phase === 'corridor' && underHud.sun" :style="veilStyle" aria-hidden="true")
    div.under__veil(:class="{ 'is-on': underHud.dark }" :style="veilStyle" aria-hidden="true")
    //- (What to do is on the objective badge at the top, like everywhere: `GoalTracker.vue`. Owner, 2026-12-14.)
    //- The waiting train: the Ride button shows when he stands by the front cart.
    //- The standard button: the wheel glyph, the word, and on a keyboard the key that does the same.
    div.under__ride(v-if="underHud.canRide")
      FButton(type="success" size="lg" icon="steering" icon-position="left" attention data-ride :aria-label="t('under.ride')" @click="underActions.ride")
        span.under__ride-label {{ t('under.ride') }}
        KeyCap.under__ride-key(v-if="hud.device === 'mouse'" :code="interactCode")
    //- The hop (#playtest-weakspots #6): a button of its own while the train rolls (a touch screen has no key), the key beside it
    //- on a keyboard; at the first barrel the world stands still and it says so.
    div.under__hop(v-if="underHud.riding" :class="{ 'is-stop': underHud.hopStop }")
      div.under__hop-say(v-if="underHud.hopStop" role="status") {{ t('under.hopStop') }}
      FButton(type="warning" :size="underHud.hopStop ? 'lg' : 'md'" icon="dodge" icon-position="left" :attention="underHud.hopStop" :is-disabled="!underHud.hopReady && !underHud.hopStop" data-hop :aria-label="t('under.hop')" @click="underActions.hop")
        span.under__ride-label {{ t('under.hop') }}
        KeyCap.under__ride-key(v-if="hud.device === 'mouse'" :code="rollCode")
    //- The three rails while he rides: the one he is on, and the one his lean has asked for at the next crossover.
    div.under__lanes(v-if="underHud.riding" aria-hidden="true")
      span.lane(v-for="n in 3" :key="n" :class="{ 'is-on': underHud.lane === n - 1, 'is-want': underHud.want === n - 1 }")
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { underActions, underHud } from '@/game/state/underHud'
import { hud } from '@/game/state/hud'
import { DEFAULT_BINDINGS } from '@/game/engine/keyBindings'
import FButton from '@/components/atoms/FButton.vue'
import KeyCap from '@/components/glyphs/KeyCap.vue'

/** The Smugglers' Undercroft's overlay (#EXT-1): the dark veil, the Ride button, the hop and the lane marks (what to do is on the objective badge, `GoalTracker.vue`). There is no skip: the fight and the loot are the point (#251). */
const { t } = useI18n()
const interactCode = DEFAULT_BINDINGS.interact[0]!
const rollCode = DEFAULT_BINDINGS.roll[0]!
/** Where the lantern's, the fires' and the daylight's pools are, for the veil's mask. */
const veilStyle = computed(() => ({
  '--lit': underHud.lit,
  '--hero-x': `${(underHud.heroX * 100).toFixed(2)}%`,
  '--hero-y': `${(underHud.heroY * 100).toFixed(2)}%`,
  ...Object.fromEntries(underHud.lights.flatMap((l, k) => [
    [`--f${k}-x`, `${(l.x * 100).toFixed(2)}%`],
    [`--f${k}-y`, `${(l.y * 100).toFixed(2)}%`],
    [`--f${k}-r`, `${Math.round(l.r)}px`]
  ])),
  '--sun-x': `${(underHud.sunX * 100).toFixed(2)}%`,
  '--sun-y': `${(underHud.sunY * 100).toFixed(2)}%`,
  '--sun-r': `${underHud.sun ? Math.round(underHud.sunR) : 0}px`
}))
</script>

<style scoped lang="scss">
.under {
  position: absolute;
  inset: 0;
  pointer-events: none;
}
/* A hole of light round the hero; the braziers he has lit grow it. More holes: the daylight's pool under the hole they fell through,
   and one round each fire in the picture. The masks intersect, so the dark is only where no light reaches. It fades in and out.
   The hero's circle is 30 % wider than it was (owner, 2026-12-14), now that the dark is the whole visit's. */
@function fire($k) {
  @return radial-gradient(circle at var(--f#{$k}-x, 50%) var(--f#{$k}-y, 50%), transparent var(--f#{$k}-r, 0px), rgba(0, 0, 0, 0.7) calc(var(--f#{$k}-r, 0px) * 1.35), rgb(0, 0, 0) calc(var(--f#{$k}-r, 0px) * 1.8));
}
.under__veil {
  position: absolute;
  inset: 0;
  background: rgb(2, 1, 4);
  opacity: 0;
  transition: opacity 1.4s ease;
  $hero: radial-gradient(circle farthest-corner at var(--hero-x, 50%) var(--hero-y, 56%), transparent calc(10.4% + var(--lit, 0.25) * 28.6%), rgba(0, 0, 0, 0.78) calc(23.4% + var(--lit, 0.25) * 39%), rgb(0, 0, 0) 104%);
  $sun: radial-gradient(circle at var(--sun-x, 50%) var(--sun-y, 50%), transparent var(--sun-r, 0px), rgb(0, 0, 0) calc(var(--sun-r, 0px) * 1.9));
  $holes: $hero, $sun, fire(0), fire(1), fire(2), fire(3), fire(4), fire(5);
  -webkit-mask-image: $holes;
  mask-image: $holes;
  -webkit-mask-composite: source-in;
  mask-composite: intersect;
  &.is-on { opacity: 0.9; }
}
/* The daylight itself: a warm wash over the pool, brightest under the hole. */
.under__sun {
  position: absolute;
  inset: 0;
  background: radial-gradient(circle at var(--sun-x, 50%) var(--sun-y, 50%), rgba(255, 232, 170, 0.3), rgba(255, 214, 140, 0.14) var(--sun-r, 0px), transparent calc(var(--sun-r, 0px) * 1.7));
  mix-blend-mode: screen;
}
/* The hop: low on the right, where a thumb rests; at the lesson's stop, in the middle under the train, with its line above it. */
.under__hop {
  position: absolute;
  right: 4%;
  bottom: 18%;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  pointer-events: auto;
}
/*
 * The hop lesson's stop: the button grows where it always is, with its line over it. (It stood in the middle of the picture, on the
 * hero's cart and the barrel he was to hop: owner, 2026-12-15, "the player doesn't see the cart and the hero anymore".)
 */
.under__hop.is-stop {
  align-items: flex-end;
}
.under__hop-say {
  max-width: min(36vw, 20rem);
  padding: 8px 18px;
  border-radius: 14px;
  background: rgba(30, 22, 14, 0.88);
  color: var(--bc-stitch);
  font-weight: 800;
  text-align: center;
  box-shadow: 0 2px 0 rgba(0, 0, 0, 0.5);
}
@media (orientation: portrait) {
  .under__hop-say {
    max-width: 44vw;
  }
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
/* A set piece's line steps back after two seconds (#playtest-weakspots #5). */
</style>
