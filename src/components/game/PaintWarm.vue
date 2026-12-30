<template lang="pug">
  Teleport(to="body")
    div.paint-warm(v-if="step >= 0" :key="step" :data-paint-warm="step" aria-hidden="true" inert)
      template(v-if="step === 0")
        div.paint-warm__tl
          HeroFrame
          ZoneBadge
        div.paint-warm__tr
          HudMenu(pause help mute)
          LeaveButton(sample)
        div.paint-warm__br
          SkillBar(sample)
          MenuButtons(map)
      template(v-else-if="step === 1")
        FloatLayer(warm)
        CoachLayer(sample)
      template(v-else-if="step === 2")
        div.paint-warm__tl
          FBar(v-for="b in BARS" :key="b[0] + b[1]" :value="0.6" :tone="b[0]" :frame="b[1]" :level="2")
          FHudBadge(tone="red") 1
          GoalTracker(sample)
        span.paint-warm__hole
        SpeechBubble.paint-warm__bubble(:text="t('continue')" tone="npc" tail cue)
        SpeechBubble.paint-warm__bubble.is-own(:text="t('continue')" tone="hero" tail)
      FModal(v-else-if="step === 3" still :model-value="true" :title="t('continue')" tone="purple")
        FButton(v-for="b in BUTTONS" :key="b" :label="t('continue')" :type="b" size="md" icon="forward")
        template(#footer)
          FButton(:label="t('continue')" type="primary" size="lg" attention)
      FModal(v-else-if="step === 4" still :model-value="true" :title="t('continue')" surface="wood" wide)
        div.paint-warm__items
          ItemIcon(v-for="i in ITEMS" :key="i" :id="i")
        template(#footer)
          FButton(:label="t('continue')" type="secondary" size="sm" :is-disabled="true")
      //- A town's table (#fix-11): the teacher's window, whose shell, page and cards every trader's window shares.
      TeachScreen(v-else-if="step === TOWN_STEP")
      template(v-else)
        //- What is left over: each kind of fill by itself (`.is-*` below), in a layer that is drawn plainly and in one with a slanted shape.
        div.paint-warm__fills(v-for="l in 2" :key="l" :class="{ 'has-shape': l === 2 }")
          span.paint-warm__clip(v-for="f in FILLS" :key="f")
            i(:class="`is-${f}`")
          img(:src="FILL_IMG" alt="")
</template>

<script setup lang="ts">
/**
 * ─── The interface painted once, unseen (roadmap #312) ───────────────────────
 *
 * The first time a page shows a kind of drawing (a framed bar, a number with an outline, a window's stitched rim), the browser's
 * GPU process builds a pipeline for it, and until that is done nothing on the page moves: on a first visit the picture stood for
 * 1.1–1.8 s as the first level began, 0.45 s at the first card, 0.2–0.5 s at the first blow, with our own code idle. The film's
 * overlay has been drawn ahead for that reason since #272 (`intro/state.ts`); this does it for the rest: the HUD, what flies up in
 * a fight, the bars and bubbles, the window and its buttons.
 *
 * At 1 % opacity (at 0 the browser paints nothing), a group at a time, and only while nobody is waiting for a frame: under the
 * loader (beside the building: it is another process's work, so the load is no longer for it), under the start overlay, behind the travel veil, or while a window holds the game. A group is done when frames come
 * steadily again. What is left when play begins waits for the next such moment. (A new player's waits for the start picture, with
 * the pictures it is drawn of: `assets/startArt.ts`.)
 */
import { computed, defineAsyncComponent, nextTick, onUnmounted, provide, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import FBar from '@/components/atoms/FBar.vue'
import FButton from '@/components/atoms/FButton.vue'
import FHudBadge from '@/components/atoms/FHudBadge.vue'
import FModal from '@/components/molecules/FModal.vue'
import ItemIcon from '@/components/art/ItemIcon.vue'
import SpeechBubble from '@/components/dialog/SpeechBubble.vue'
import FloatLayer from '@/components/hud/FloatLayer.vue'
import CoachLayer from '@/components/hud/CoachLayer.vue'
import LeaveButton from '@/components/hud/LeaveButton.vue'
import GoalTracker from '@/components/hud/GoalTracker.vue'
import HeroFrame from '@/components/hud/HeroFrame.vue'
import HudMenu from '@/components/hud/HudMenu.vue'
import MenuButtons from '@/components/hud/MenuButtons.vue'
import SkillBar from '@/components/hud/SkillBar.vue'
import ZoneBadge from '@/components/hud/ZoneBadge.vue'
import { flow } from '@/game/flow'
import { hud } from '@/game/state/hud'
import { heroChoice } from '@/game/heroChoice'
import { introPlaying, introWords } from '@/game/intro/state'
import { artHeld } from '@/game/assets/startArt'
import { isGamePaused } from '@/use/useGamePause'
import { FIRST_BLADE } from '@/game/data/items'
import { ICON_ART } from '@/game/assets/overrides'
import { SCREEN_CHUNKS } from '@/components/screens/chunks'
import { NODE_BY_ID } from '@/game/data/zones'
import { UI_ART } from '@/game/assets/overrides'
import { holdImage } from '@/game/assets/uiPreload'
import { PAINTED_AHEAD, paintSteps } from './paintWarm'

const { t } = useI18n()
const BARS = [['boss', 'boss'], ['enemy', 'elite'], ['enemy', 'plain'], ['health', 'hero'], ['mana', 'mana'], ['heat', 'plain']] as const
const BUTTONS = ['primary', 'secondary', 'warning'] as const
const ITEMS = [FIRST_BLADE]
const STEPS = 6
/** The first town: opening its first teacher or shop held the picture up for 0.45 to 1 s. Painted once behind the veil on the way there. */
const TOWN_STEP = STEPS
const TeachScreen = defineAsyncComponent(SCREEN_CHUNKS.teach)
provide(PAINTED_AHEAD, true)
const toTown = computed(() => flow.loading && !!flow.loadingNode && NODE_BY_ID[flow.loadingNode]?.kind === 'town')

/** A moment in which a frame may stand: the player looks at a loader, a veil or a still window. */
const boot = computed(() => hud.phase === 'boot')
const quiet = computed(() => !artHeld.value && (introWords.value || (!introPlaying.value && (boot.value || heroChoice.open || flow.loading || isGamePaused.value))))
/** Fills the pieces above do not bring in their first state (from a trace of a whole level: what was still built in play). */
const FILLS = ['steps', 'sheen', 'halo', 'disc', 'sweep', 'glow', 'glass'] as const
const FILL_IMG = ICON_ART.get('ore-gold') ?? ''

const step = ref(-1)
let raf = 0
const run = (): void => {
  cancelAnimationFrame(raf)
  const town = paintSteps.done >= STEPS && toTown.value && !paintSteps.town
  if (!quiet.value || (paintSteps.done >= STEPS && !town)) { step.value = -1; return }
  if (town) holdImage(UI_ART.get('bg-skills'))
  step.value = town ? TOWN_STEP : paintSteps.done
  void nextTick(() => {
    const t0 = performance.now()
    let last = t0, n = 0, calm = 0
    const look = (now: number): void => {
      const d = now - last
      last = now
      n++
      calm = d < 50 ? calm + 1 : 0
      // Drawn, and three frames in a row on time; or three seconds are up. Under the boot's loader our own building makes the frames
      // late and the GPU process has nothing else to do: a few frames in which it was handed the group are enough.
      if (n >= 4 && (calm >= 3 || boot.value || now - t0 > 3000)) { if (town) paintSteps.town = true; else paintSteps.done++; run(); return }
      raf = requestAnimationFrame(look)
    }
    raf = requestAnimationFrame(look)
  })
}
watch([quiet, toTown], run, { immediate: true })
onUnmounted(() => cancelAnimationFrame(raf))
</script>

<style scoped lang="sass">
.paint-warm
  position: fixed
  inset: 0
  z-index: 2147483000
  opacity: 0.01
  pointer-events: none
  overflow: hidden
.paint-warm__tl, .paint-warm__tr, .paint-warm__br
  position: absolute
.paint-warm__tl
  left: 0.5rem
  top: 0.5rem
.paint-warm__tr
  right: 0.5rem
  top: 0.5rem
.paint-warm__br
  right: 0.5rem
  bottom: 0.5rem
.paint-warm__bubble
  position: absolute
  left: 30%
  top: 40%
  max-width: 16rem
  will-change: transform, opacity
  &.is-own
    left: 55%
.paint-warm__items
  width: 4rem
  height: 4rem
.paint-warm__hole
  position: absolute
  left: 60%
  top: 60%
  width: 4rem
  height: 4rem
  border-radius: 50%
  // As the lessons' lightboxes darken the screen round a button.
  box-shadow: 0 0 0 200vmax rgba(8, 6, 16, 0.6)
.paint-warm__fills
  position: absolute
  left: 0
  top: 50%
  display: flex
  will-change: transform
  img
    width: 3rem
    height: 3rem
    border-radius: 50%
    filter: brightness(1.2) saturate(0.6) drop-shadow(0 2px 3px rgba(0, 0, 0, 0.5))
  &.has-shape::after
    content: ''
    width: 3rem
    height: 3rem
    background: rgb(255, 255, 255)
    clip-path: polygon(50% 0, 100% 100%, 0 70%)
.paint-warm__clip
  width: 3rem
  height: 3rem
  overflow: hidden
  border-radius: 0.8rem
  i
    display: block
    width: 100%
    height: 120%
    border-radius: 0.5rem
    &.is-sweep
      border-radius: 50%
.is-steps
  background: linear-gradient(180deg, rgb(255, 255, 255), rgb(238, 238, 238) 10%, rgb(221, 221, 221) 20%, rgb(204, 204, 204) 30%, rgb(187, 187, 187) 40%, rgb(170, 170, 170) 50%, rgb(153, 153, 153) 60%, rgb(136, 136, 136) 70%, rgb(119, 119, 119) 80%, rgb(102, 102, 102))
.is-sheen
  background: linear-gradient(120deg, rgba(255, 255, 255, 0), rgba(255, 255, 255, 0.6) 50%, rgba(255, 255, 255, 0))
.is-halo
  background: radial-gradient(closest-side, rgba(255, 220, 120, 0.8), rgba(255, 220, 120, 0))
.is-disc
  background: radial-gradient(circle at 40% 30%, rgb(255, 233, 160), rgb(217, 154, 42) 60%, rgb(138, 90, 24))
.is-sweep
  background: conic-gradient(rgba(8, 6, 16, 0.7), rgba(8, 6, 16, 0.7) 20%, rgba(255, 255, 255, 0.9) 21%, rgba(255, 220, 120, 0.8) 30%, rgba(255, 220, 120, 0.3) 45%, rgba(255, 220, 120, 0.1) 60%, rgba(8, 6, 16, 0) 80%, rgba(8, 6, 16, 0))
.is-glow
  background: radial-gradient(circle, rgba(255, 255, 255, 0.9), rgba(255, 220, 120, 0.6) 30%, rgba(255, 160, 60, 0.25) 60%, rgba(255, 160, 60, 0))
.is-glass
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.5), rgba(255, 255, 255, 0.4) 12%, rgba(255, 255, 255, 0.2) 30%, rgba(255, 255, 255, 0.05) 49%, rgba(8, 6, 16, 0.05) 50%, rgba(8, 6, 16, 0.12) 70%, rgba(8, 6, 16, 0.2) 88%, rgba(8, 6, 16, 0.3))
</style>
