<template lang="pug">
  div.intro(:class="{ 'is-touch': touch, 'is-ready': introView.ready, 'is-playable': introPlayable || introOver }")
    //- What the heroes say: the same bubble over the head as a boss's shout, with its recording.
    BossBarkLayer
    div.intro__veil(:style="{ opacity: introView.veil }" aria-hidden="true")
    //- #281: before the film, on the black, the hero's sentence of how it began (in his or her own voice).
    //- Half-way through the sentence the black goes and the words slide to the foot of the screen while the voice runs on.
    div.intro__prelude(v-if="introView.preluding || introView.sub > 0" :class="{ 'is-low': !introView.preluding, 'has-scene': !!scene }" :style="{ opacity: introView.preluding ? introView.prelude : introView.sub }" aria-live="polite" data-intro-prelude)
      div.intro__prelude-words
        //- The guild look: what he tells of, a small painting over his words.
        img.intro__scene(v-if="scene" :src="scene" alt="" draggable="false")
        p.intro__prelude-line {{ t(PRELUDE_KEY) }}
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
        div.intro__prelude(:class="{ 'has-scene': !!scene }")
          div.intro__prelude-words
            img.intro__scene(v-if="scene" :src="scene" alt="")
            p.intro__prelude-line {{ t(PRELUDE_KEY) }}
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
import { introView, skipIntro, voicePrelude } from '@/game/intro/runner'
import { INTRO_BARKS, PRELUDE_KEY } from '@/game/intro/script'
import { pinVoices, speakLine } from '@/game/audio/speech'
import { introBoot, introOver, introPlayable, introWarm, introWarmSettled } from '@/game/intro/state'
import SpeechBubble from '@/components/dialog/SpeechBubble.vue'
import TouchStick from '@/components/hud/TouchStick.vue'
import BossBarkLayer from '@/components/hud/BossBarkLayer.vue'
import ChapterTitle from '@/components/atoms/ChapterTitle.vue'
import { touchFirst } from '@/game/engine/input'
import { UI_ART } from '@/game/assets/overrides'

const { t, locale } = useI18n()
const touch = touchFirst()
const scene = UI_ART.get('opening') ?? ''

const onDown = (e: KeyboardEvent): void => {
  if (e.code !== 'Space') return
  e.preventDefault()
  e.stopImmediatePropagation()
  if (!e.repeat && introView.canSkip) skipIntro()
}

// On the black (owner, 2026-12-17): any key, click or tap ends it and its voice, and the fight comes up.
const onPreludeTap = (e: Event): void => {
  if (!introView.preluding) return
  if (e instanceof KeyboardEvent && (e.repeat || e.code === 'Space')) return
  skipIntro()
}

onMounted(() => {
  window.addEventListener('keydown', onDown, true)
  window.addEventListener('pointerdown', onPreludeTap, true)
  window.addEventListener('keydown', onPreludeTap, true)
})

// The prelude's words, spoken: the recording's length decides how long they stay up (none: they are read, `PRELUDE_TEXT_S`).
// The film's lines (the hero's cries, the heroine's takes for the girl hero, and the beast caller's two) are fetched while the prelude
// speaks (owner, 2026-12-16: the heroine's "Leave me alone!" went unheard): fetched only when due, on a portal's CDN a recording
// came after its bubble or behind the next line. `voiceUrl` picks the hero's own form, set by the pick that started the film.
watch(() => introView.preluding, (on) => {
  if (!on) return
  void speakLine(PRELUDE_KEY, locale.value).then((s) => { if (introView.preluding) voicePrelude(s) })
  pinVoices(INTRO_BARKS.map(b => b.key), locale.value, 'high')
}, { immediate: true })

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
onUnmounted(() => {
  window.removeEventListener('keydown', onDown, true)
  window.removeEventListener('pointerdown', onPreludeTap, true)
  window.removeEventListener('keydown', onPreludeTap, true)
})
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
.intro__prelude
  position: absolute
  inset: 0
  display: flex
  align-items: center
  justify-content: center
  padding: 0 clamp(1.2rem, 8vw, 6rem)
  background: #07050c
  pointer-events: none
  transition: background-color 0.6s ease
  &.is-low
    background: transparent
    .intro__scene
      opacity: 0
    .intro__prelude-words
      transform: translateY(calc(50vh - 50% - clamp(4.5rem, 14vh, 8rem)))
    .intro__prelude-line
      font-size: clamp(1rem, 3.2vmin, 1.4rem)
      text-shadow: 0 0.06em 0 #000, 0 0 0.5em #000, 0 0 1em rgba(0, 0, 0, 0.8)
  // The picture and the words together stand in the middle: the words half the picture's height lower.
  &.has-scene:not(.is-low) .intro__prelude-words
    transform: translateY(calc(var(--scene-w) * 9 / 32 + 0.6rem))
.intro__prelude-words
  // Small on purpose (owner, 2026-12-27): 400 px at most, the whole width on a phone held upright, less on a low screen.
  --scene-w: min(400px, 100vw, 88vh)
  position: relative
  transition: transform 0.7s cubic-bezier(0.3, 0.7, 0.2, 1)
.intro__scene
  position: absolute
  left: 50%
  bottom: calc(100% + 1.2rem)
  box-sizing: border-box
  width: var(--scene-w)
  max-width: none
  aspect-ratio: 16 / 9
  margin-left: calc(var(--scene-w) / -2)
  object-fit: cover
  user-select: none
  // Gone before the words have slid far.
  transition: opacity 0.25s ease
.intro__prelude-line
  position: relative
  transition: font-size 0.7s ease
  margin: 0
  max-width: 40rem
  color: #f3e6cc
  font-size: clamp(1.15rem, 4.2vmin, 1.9rem)
  line-height: 1.45
  font-style: italic
  text-align: center
  text-wrap: balance
  text-shadow: 0 0.06em 0 #000
// Held upright the words are as wide as the screen: they stay above the stick.
@media (orientation: portrait)
  .intro.is-touch .intro__prelude.is-low .intro__prelude-words
    transform: translateY(calc(50vh - 50% - 13rem))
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
