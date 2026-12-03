<template lang="pug">
  div.intro(:class="{ 'is-touch': touch, 'is-ready': introView.ready, 'is-playable': introPlayable }")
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
import { onMounted, onUnmounted } from 'vue'
import { useI18n } from 'vue-i18n'
import SkipButton from '@/components/atoms/SkipButton.vue'
import { introView, skipIntro } from '@/game/intro/runner'
import { introBoot, introPlayable } from '@/game/intro/state'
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
.intro__skip
  position: absolute
  top: calc(env(safe-area-inset-top, 0px) + clamp(0.7rem, 3vmin, 1.6rem))
  right: calc(env(safe-area-inset-right, 0px) + clamp(0.7rem, 3vmin, 1.6rem))
  display: flex
  flex-direction: column
  align-items: flex-end
  gap: 0.35rem
</style>
