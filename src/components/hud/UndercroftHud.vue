<template lang="pug">
  div.under(aria-live="polite")
    //- The dark corridor: only a lit radius shows, the braziers widen it. Where they fell in, daylight through the hole lights a wide
    //- pool, and it is dark round it from the first picture on (owner, 2026-12-13: the hall no longer stands lit for the fall and
    //- the mole and then goes dark; the pool holds both).
    div.under__sun(v-if="underHud.phase === 'corridor' && underHud.sun" :style="veilStyle" aria-hidden="true")
    div.under__veil(:class="{ 'is-on': underHud.dark }" :style="veilStyle" aria-hidden="true")
    //- (Not in the fight: the boss's plate and chip are the goal then, and the telegraphs say the rest.)
    //- On the cart the line sits low, under the train: the rails ahead (up the picture) stay clear (#playtest-weakspots #6).
    div.under__goal(v-if="underHud.phase !== 'warden' && !underHud.hopStop" :key="goalKey" :class="{ 'is-low': underHud.riding }") {{ t(`under.goal.${goalKey}`, { n: Math.min(underHud.chests, STASH_CHESTS) }) }}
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
import { STASH_CHESTS } from '@/game/sim/undercroft'
import { DEFAULT_BINDINGS } from '@/game/engine/keyBindings'
import FButton from '@/components/atoms/FButton.vue'
import KeyCap from '@/components/glyphs/KeyCap.vue'

/** The Smugglers' Undercroft's overlay (#EXT-1): the dark veil, one line saying what to do, the Ride button and the lane marks. There is no skip: the fight and the loot are the point (#251). */
const { t } = useI18n()
const interactCode = DEFAULT_BINDINGS.interact[0]!
const rollCode = DEFAULT_BINDINGS.roll[0]!
/** The line's key: a new line is a new element, so its fade starts again. */
/** Where the lantern's and the daylight's pools are, for the veil's mask. */
const veilStyle = computed(() => ({
  '--lit': underHud.lit,
  '--sun-x': `${(underHud.sunX * 100).toFixed(2)}%`,
  '--sun-y': `${(underHud.sunY * 100).toFixed(2)}%`,
  '--sun-r': `${underHud.sun ? Math.round(underHud.sunR) : 0}px`
}))
// The stash says what to do there: open its chests (counted), then, plundered and its thieves beaten, on down the tunnel (it used to
// name the place and nothing else, "The smugglers' stash.", owner 2026-12-10).
const goalKey = computed(() => (underHud.thieves ? 'thieves' : underHud.station && !underHud.riding ? 'ride' : underHud.phase === 'stash' && underHud.chests >= STASH_CHESTS ? 'stashDone' : underHud.phase))
</script>

<style scoped lang="scss">
.under {
  position: absolute;
  inset: 0;
  pointer-events: none;
}
/* A hole of light round the hero (the camera keeps him near the middle); the braziers grow it. A second hole is the daylight's pool
   under the hole they fell through. The two masks intersect, so the dark is only where neither light reaches. It fades in and out. */
.under__veil {
  position: absolute;
  inset: 0;
  background: rgb(2, 1, 4);
  opacity: 0;
  transition: opacity 1.4s ease;
  $hero: radial-gradient(circle at 50% 56%, transparent calc(8% + var(--lit, 0.25) * 22%), rgba(0, 0, 0, 0.78) calc(18% + var(--lit, 0.25) * 30%), rgb(0, 0, 0) 80%);
  $sun: radial-gradient(circle at var(--sun-x, 50%) var(--sun-y, 50%), transparent var(--sun-r, 0px), rgb(0, 0, 0) calc(var(--sun-r, 0px) * 1.9));
  -webkit-mask-image: $hero, $sun;
  mask-image: $hero, $sun;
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
.under__goal {
  animation: under-step-back 0.6s ease 2s forwards;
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
/* Aboard: high, under the lane marks, never under the skill bar (#playtest-weakspots round 2 #8). */
.under__goal.is-low {
  top: calc(24% + 54px);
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
.under__hop.is-stop {
  right: auto;
  left: 50%;
  bottom: 16%;
  transform: translateX(-50%);
}
.under__hop-say {
  max-width: min(80vw, 30rem);
  padding: 8px 18px;
  border-radius: 14px;
  background: rgba(30, 22, 14, 0.88);
  color: var(--bc-stitch);
  font-weight: 800;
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
/* A set piece's line steps back after two seconds (#playtest-weakspots #5). */
/* Said, then gone (#playtest-weakspots round 2 #8: at 0.4 the line stayed over the play for the whole stretch). */
@keyframes under-step-back {
  to { opacity: 0; visibility: hidden; }
}
</style>
