<template lang="pug">
  div.leave(v-if="sample || (hud.canLeave && !flow.modal && !flow.talk)")
    FButton.leave__btn(
      data-coach="leave"
      :label="t(hud.leaveKey)"
      type="warning"
      size="lg"
      :emphasis="hud.device === 'touch' ? 0.8 : 1"
      icon="forward"
      :place="hud.leaveKey === 'level.leave' ? '' : 'sunford'"
      attention
      @click="leave"
    )
      //- "[L] Leave": the key inside the button, before its word (owner, 2026-12-05: it hung outside, left of the button).
      KeyCap.leave__key(v-if="hud.device === 'mouse'" :code="leaveCode")
      | {{ t(hud.leaveKey) }}
    //- What this place still holds: a chest and a number, no words. Tapped, it
    //- shows the way to the nearest one (roadmap #79).
    button.leave__left(
      v-if="hud.chestsLeft > 0"
      type="button"
      data-coach="chestsLeft"
      :aria-label="t('level.chestsLeft', { n: hud.chestsLeft })"
      @click="find"
    )
      GameIcon(name="chest")
      span.leave__count {{ hud.chestsLeft }}
</template>

<script setup lang="ts">
/**
 * After a zone's finale falls the place is the hero's to walk: its chests,
 * its corners, the finale's own chest. This is how he goes home — a gold
 * ribbon of a button that bounces hard the whole time (players kept missing that it is the only way out),
 * with the number of chests still closed here beside it. Leaving opens the finale's
 * chest for him if he never did, so the boss's reward is never lost.
 *
 * It hangs under the pause row, top-right (roadmap #80): in the middle of the
 * screen it stood in the way of the packs still to fight. A fifth smaller on
 * a touch screen, where `lg` reaches its desktop size on a wide phone. The label and the arrow are INK on the gold: the
 * white lettering of the other buttons has no contrast on it.
 */
import { useI18n } from 'vue-i18n'
import { hud } from '@/game/state/hud'
import { flow } from '@/game/flow'
import { input } from '@/game/boot'
import { DEFAULT_BINDINGS } from '@/game/engine/keyBindings'
import FButton from '@/components/atoms/FButton.vue'
import KeyCap from '@/components/glyphs/KeyCap.vue'
import GameIcon from '@/components/icons/GameIcon.vue'
import { trackFtue } from '@/use/useAnalytics'

const { t } = useI18n()
defineProps<{
  /** A picture of it for `PaintWarm.vue`: drawn with stand-in content, whatever the game is at. */
  sample?: boolean
}>()
const leaveCode = DEFAULT_BINDINGS.leave[0]!
const leave = (): void => { trackFtue('leave_pressed'); input.leaveQueued = true }
const find = (): void => { input.findChestQueued = true }
</script>

<style scoped lang="sass">
.leave
  // Under the pause row (a column on the right edge, so it hangs from the right).
  margin-top: calc(clamp(0.35rem, 1.6vmin, 0.7rem) * var(--hud-s, 1))
  display: flex
  flex-direction: row-reverse
  align-items: center
  gap: 0.5rem
  pointer-events: auto
  white-space: nowrap
  animation: leave-in 320ms var(--bc-ease-pop, cubic-bezier(0.2, 1.4, 0.4, 1)) both
.leave__btn
  filter: drop-shadow(0 0.25rem 0 rgba(var(--bc-ink-rgb), 0.35))
// A phone has no room for a long word on one line ("Accompany teachers", "Lehrer begleiten"): it may take two, and the button never
// pushes the pause row off the screen.
@media (max-width: 520px)
  .leave
    white-space: normal
  .leave__btn
    max-width: calc(100vw - 6.5rem)
  .leave__btn :deep(.f-button__text)
    white-space: normal
    text-align: center
    line-height: 1.05
// Ink lettering and arrow on the gold (white has no contrast on it): no light outline, a soft light lip instead.
.leave__btn :deep(.f-button__text)
  color: var(--bc-ink)
  text-shadow: 0 1px 0 rgba(255, 244, 190, 0.75)
.leave__btn :deep(.f-button__glyph)
  color: var(--bc-ink)
  filter: drop-shadow(0 1px 0 rgba(255, 244, 190, 0.75))
.leave__key
  // Inside the button's label, a little smaller than its letters, ink on the gold like them.
  font-size: 0.78em
  margin-right: 0.4em
  vertical-align: 0.12em
  color: var(--bc-ink)
  text-shadow: none
.leave__left
  position: relative
  appearance: none
  margin: 0
  cursor: pointer
  font: inherit
  transition: transform 120ms ease-out
  display: inline-flex
  align-items: center
  justify-content: center
  width: calc(clamp(2.3rem, 9vmin, 2.9rem) * var(--hud-s, 1))
  height: calc(clamp(2.3rem, 9vmin, 2.9rem) * var(--hud-s, 1))
  padding: 0.35rem
  box-sizing: border-box
  border: 2px solid var(--bc-ink)
  border-radius: 50%
  background: linear-gradient(180deg, var(--bc-gold-hi) 0, var(--bc-gold) 50%, var(--bc-gold-lo) 100%)
  color: var(--bc-ink)
.leave__left:active
  transform: scale(0.92)
.leave__left:focus-visible
  outline: 3px solid var(--bc-white)
  outline-offset: 2px
.leave__count
  position: absolute
  right: -0.35rem
  bottom: -0.3rem
  min-width: 1.2rem
  padding: 0 0.25rem
  border: 2px solid var(--bc-ink)
  border-radius: 999px
  background: var(--bc-white)
  color: var(--bc-ink)
  font-family: var(--font-ui)
  font-size: max(10px, calc(clamp(0.72rem, 2.4vmin, 0.9rem) * var(--hud-s, 1)))
  line-height: 1.15
  text-align: center
@keyframes leave-in
  from
    opacity: 0
    transform: translateY(-0.6rem) scale(0.85)
// The button's own bounce (`attention`) is stronger here than the shared one: a big hop, then a rest.
.leave__btn.attention-bounce
  animation: leave-bounce 1.1s ease-in-out infinite
@keyframes leave-bounce
  0%, 100%
    translate: 0 0
  18%
    translate: 0 -0.9rem
  34%
    translate: 0 0
  46%
    translate: 0 -0.45rem
  58%
    translate: 0 0
@media (prefers-reduced-motion: reduce)
  .leave, .leave__btn.attention-bounce
    animation: none
</style>
