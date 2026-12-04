<template lang="pug">
  div.intro(:class="{ 'is-touch': touch, 'is-ready': introView.ready, 'is-playable': introPlayable || introOver }")
    //- What the heroes say: the same bubble over the head as a boss's shout, with its recording.
    BossBarkLayer
    div.intro__veil(:style="{ opacity: introView.veil }" aria-hidden="true")
    //- "Prologue" (the chapter card's gold title, its chime from the runner) over "A few hours later…", on the last fade to black.
    div.intro__card(:style="{ opacity: introView.label }" aria-live="polite")
      ChapterTitle.intro__chapter(v-if="introView.label > 0.05" :text="t('chapter.prologue')" data-intro-chapter)
      p.intro__later {{ introView.label > 0.05 ? t('intro.later') : '' }}
    //- The film's first part is the player's (#217): the stick on a touch screen; keys and the mouse reach the scene below.
    div.intro__stick(v-if="introPlayable && touch")
      TouchStick
    div.intro__skip(v-if="!introBoot && introView.canSkip")
      //- The game's one skip button, with the key on a keyboard.
      SkipButton(data-intro-skip key-code="Space" @skip="skipIntro")
    //- #272: the overlay's pieces, drawn once while the loader is up, too faint to see: their first paint (the GPU building its
    //- pipelines for them) happens there, not in the film's first second.
    Teleport(to="body")
      div.intro-warm(v-if="introWarm" aria-hidden="true")
        div.intro__skip
          SkipButton(key-code="Space" tabindex="-1")
        //- As the bark layer draws a line: a layer of its own (it moves), on a speaker's own paper.
        SpeechBubble.intro-warm__bubble(:text="t('intro.later')" tone="npc" tail)
        SpeechBubble.intro-warm__bubble.is-own(:text="t('intro.later')" tone="npc" tail :style="{ '--paper': '#f3e2c4', '--paper-lo': '#d9bf94' }")
        div.intro__stick(v-if="touch")
          TouchStick
        div.intro__card
          ChapterTitle.intro__chapter(:text="t('chapter.prologue')")
          p.intro__later {{ t('intro.later') }}
</template>

<script setup lang="ts">
/**
 * ─── The intro's overlay (roadmap #130, the film of #183) ────────────────────
 *
 * Over the running scene (`intro/runner.ts`): the black veil, "A few hours later…"
 * and the skip: one tap on the button, or Space (the key is nothing else's
 * while the film plays: the game's own handlers never see it). A lazy chunk,
 * mounted only while the intro plays.
 */
import { nextTick, onMounted, onUnmounted, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import SkipButton from '@/components/atoms/SkipButton.vue'
import { introView, skipIntro } from '@/game/intro/runner'
import { introBoot, introOver, introPlayable, introWarm, introWarmSettled } from '@/game/intro/state'
import SpeechBubble from '@/components/dialog/SpeechBubble.vue'
import TouchStick from '@/components/hud/TouchStick.vue'
import BossBarkLayer from '@/components/hud/BossBarkLayer.vue'
import ChapterTitle from '@/components/atoms/ChapterTitle.vue'
import { touchFirst } from '@/game/engine/input'

const { t } = useI18n()
const touch = touchFirst()

const onDown = (e: KeyboardEvent): void => {
  if (e.code !== 'Space') return
  e.preventDefault()
  e.stopImmediatePropagation()
  if (!e.repeat && introView.canSkip) skipIntro()
}

onMounted(() => window.addEventListener('keydown', onDown, true))

/**
 * The warm copies are up (#272): once the browser has drawn them and frames come steadily again (three in a row under 50 ms,
 * after at least four), the loader may go. The cap is the state's (`warmIntroOverlay`).
 */
const settle = (): void => {
  const t0 = performance.now()
  let last = t0
  let n = 0
  let calm = 0
  const step = (now: number): void => {
    if (!introWarm.value) return
    const d = now - last
    last = now
    n++
    calm = d < 50 ? calm + 1 : 0
    if (n >= 4 && calm >= 3) { introWarmSettled(); return }
    requestAnimationFrame(step)
  }
  requestAnimationFrame(step)
}
watch(introWarm, (on) => { if (on) void nextTick(settle) }, { immediate: true })
onUnmounted(() => window.removeEventListener('keydown', onDown, true))
</script>

<style scoped lang="sass">
@use '@/assets/css/cel'

.intro
  position: absolute
  inset: 0
  z-index: 40
  overflow: hidden
  font-family: var(--font-ui)
  user-select: none
  -webkit-user-select: none
  touch-action: none
  // While the player has the hero the layer lets every touch and click through to the scene's gesture surface.
  &.is-playable
    pointer-events: none
    .intro__skip
      pointer-events: auto
.intro__stick
  position: absolute
  bottom: calc(env(safe-area-inset-bottom, 0px) + clamp(0.8rem, 4vmin, 1.8rem))
  left: calc(env(safe-area-inset-left, 0px) + clamp(0.8rem, 4vmin, 1.8rem))
  pointer-events: none
.intro__veil
  position: absolute
  inset: 0
  background: #07050c
  pointer-events: none
.intro__card
  position: absolute
  left: 50%
  top: 50%
  width: min(92vw, 44rem)
  transform: translate(-50%, -50%)
  display: flex
  flex-direction: column
  align-items: center
  gap: clamp(0.4rem, 2.5vmin, 1.2rem)
  pointer-events: none
.intro__later
  margin: 0
  color: var(--bc-gold-hi, #ffe9a8)
  font-size: clamp(1.6rem, 7vmin, 3.2rem)
  text-align: center
  text-shadow: 0 0.08em 0 #2a1408, 0 0 0.6em rgba(255, 170, 60, 0.45)
  pointer-events: none
.intro-warm
  position: fixed
  inset: 0
  z-index: 2147483000
  opacity: 0.01
  pointer-events: none
  overflow: hidden
.intro-warm__bubble
  position: absolute
  left: 30%
  top: 40%
  max-width: min(16rem, 70vw)
  will-change: transform, opacity
  &.is-own
    left: 55%
.intro__skip
  position: absolute
  top: calc(env(safe-area-inset-top, 0px) + clamp(0.7rem, 3vmin, 1.6rem))
  right: calc(env(safe-area-inset-right, 0px) + clamp(0.7rem, 3vmin, 1.6rem))
  display: flex
  flex-direction: column
  align-items: flex-end
  gap: 0.35rem
</style>
