<template lang="pug">
  div.under(aria-live="polite")
    //- The dark corridor: only a lit radius shows, the braziers widen it.
    div.under__veil(v-if="underHud.dark" :style="{ '--lit': underHud.lit }" aria-hidden="true")
    div.under__goal {{ t(`under.goal.${underHud.thieves ? 'thieves' : underHud.station && !underHud.riding ? 'ride' : underHud.phase}`) }}
    //- The waiting train: the Ride button shows when he stands by the front cart.
    //- The standard button: the wheel glyph, the word, and on a keyboard the key that does the same.
    div.under__ride(v-if="underHud.canRide")
      FButton(type="success" size="lg" icon="steering" icon-position="left" attention data-ride :aria-label="t('under.ride')" @click="underActions.ride")
        span.under__ride-label {{ t('under.ride') }}
        KeyCap.under__ride-key(v-if="hud.device === 'mouse'" :code="interactCode")
    //- The three rails while he rides: the one he is on, and the one his lean has asked for at the next crossover.
    div.under__lanes(v-if="underHud.riding" aria-hidden="true")
      span.lane(v-for="n in 3" :key="n" :class="{ 'is-on': underHud.lane === n - 1, 'is-want': underHud.want === n - 1 }")
    div.under__skip(v-if="!underHud.won")
      SkipButton(data-under-skip @skip="askSkip = true")
    //- Skipping gives up the boss fight and the loot (a big share of the early experience): asked first.
    FModal(v-if="askSkip && !underHud.won" :model-value="true" :title="t('intro.skip')" surface="parchment" tone="red" @update:model-value="askSkip = false")
      p.under__ask(data-under-ask)
        I18nT(keypath="under.skipAsk" tag="span" scope="global")
          template(#boss)
            b {{ t('under.skipBoss') }}
      template(#footer)
        FButton(:label="t('cancel')" type="secondary" size="md" data-under-keep @click="askSkip = false")
        FButton(:label="t('intro.skip')" type="danger" size="md" icon="fast-forward" icon-position="left" data-under-skip-yes @click="confirmSkip")
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { Translation as I18nT, useI18n } from 'vue-i18n'
import { underActions, underHud } from '@/game/state/underHud'
import { hud } from '@/game/state/hud'
import { DEFAULT_BINDINGS } from '@/game/engine/keyBindings'
import FButton from '@/components/atoms/FButton.vue'
import SkipButton from '@/components/atoms/SkipButton.vue'
import FModal from '@/components/molecules/FModal.vue'
import KeyCap from '@/components/glyphs/KeyCap.vue'

/** The Smugglers' Undercroft's overlay (#EXT-1): the dark veil, one line saying what to do, the Ride button, the lane marks and the Skip button. */
const { t } = useI18n()
const askSkip = ref(false)
const confirmSkip = (): void => { askSkip.value = false; underActions.skip() }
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
.under__ask {
  margin: 0 auto;
  max-width: 22rem;
  text-align: center;
  font-size: clamp(0.95rem, 4vmin, 1.2rem);
  font-weight: 700;
  line-height: 1.3;
  color: var(--bc-on);
}
.under__ask b {
  font-weight: 900;
  color: var(--bc-red-deep);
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
.under__skip {
  position: absolute;
  /* Clear of the top button row (pause, speaker, help: a button's height plus the HUD's own margin), with a gap a thumb can tell apart. */
  top: calc(env(safe-area-inset-top, 0px) + 0.5rem + max(46px, 3.1rem) + 1.4rem);
  right: calc(env(safe-area-inset-right, 0px) + 0.5rem);
  pointer-events: auto;
}
</style>
