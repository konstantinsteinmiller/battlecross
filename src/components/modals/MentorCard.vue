<template lang="pug">
  //- One tap (#Event-Analysis round 3): no window round it, no close, no stats; the whole card is "Take Shadowstep".
  div.mentor(data-mentor-card)
    button.mentor__card(ref="card" type="button" :style="{ '--tint': tint }" data-mentor-take @click="take")
      span.mentor__lead {{ t('level.mentorLead', { name: t('npc.sfShadowRoad.name'), skill: t(`skill.${skill}.name`) }) }}
      span.mentor__icon(aria-hidden="true")
        SkillIcon(:id="skill")
      span.mentor__desc {{ t(`skill.${skill}.desc`, SKILL_BY_ID[skill]?.p ?? {}) }}
      span.mentor__take
        GameIcon.mentor__check(name="check")
        span {{ t('level.mentorTakeSkill', { skill: t(`skill.${skill}.name`) }) }}
</template>

<script setup lang="ts">
/**
 * A lighter Nettle (#277): on the road she offers her one lesson as a single card. In the 0.14.0 fit test 261 players saw it and
 * 57 closed its window without the skill (#Event-Analysis round 3), so it is one tap now: no window round it, nothing to close, no
 * stats or requirements, and its one button says what it does, "Take Shadowstep" (Space or Enter too). Taking it learns the skill
 * for nothing (her gift), into the first free slot; the scene picks it up at once (`zoneMode`), and she says her parting word.
 */
import { onMounted, onUnmounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import SkillIcon from '@/components/art/SkillIcon.vue'
import GameIcon from '@/components/icons/GameIcon.vue'
import { flow } from '@/game/flow'
import { lesson, learnSkill } from '@/game/state/profile'
import { MENTOR_NPC, MENTOR_SKILL } from '@/game/data/mentor'
import { SKILL_BY_ID } from '@/game/data/skills'
import { currentZone } from '@/game/boot'
import { sfx } from '@/game/audio/sfx'
import { FIRST_LEVEL_BEATS, noteStep } from '@/game/playStats'

const { t } = useI18n()
const skill = MENTOR_SKILL
const tint = SKILL_BY_ID[skill]?.color ?? '#9c7bff'
const card = ref<HTMLButtonElement | null>(null)
let done = false
const take = (): void => {
  if (done) return
  done = true
  lesson.free = MENTOR_SKILL
  const ok = learnSkill(MENTOR_SKILL)
  lesson.free = ''
  sfx(ok ? 'uiLearn' : 'denied')
  if (ok) noteStep(FIRST_LEVEL_BEATS.nettle!)
  flow.modal = ''
  const zone = currentZone()
  const her = zone?.sim.units.find(u => u.npc === MENTOR_NPC && u.alive)
  if (ok && zone && her) zone.sim.emit({ t: 'bark', unit: her.id, key: 'dlg.sfShadowRoad.trainBack.1' })
}
const onKey = (e: KeyboardEvent): void => {
  if (e.repeat || (e.code !== 'Space' && e.code !== 'Enter' && e.code !== 'NumpadEnter')) return
  e.preventDefault()
  e.stopPropagation()
  take()
}
onMounted(() => {
  window.addEventListener('keydown', onKey, true)
  card.value?.focus({ preventScroll: true })
})
onUnmounted(() => window.removeEventListener('keydown', onKey, true))
</script>

<style scoped lang="sass">
// Over the scene, no window: a dim behind the card so it reads, the card itself the only thing to press.
.mentor
  position: fixed
  inset: 0
  z-index: 40
  display: grid
  place-items: center
  padding: 1rem
  background: radial-gradient(ellipse at center, rgba(8, 6, 20, 0.35), rgba(8, 6, 20, 0.6))
.mentor__card
  display: flex
  flex-direction: column
  align-items: center
  gap: clamp(0.3rem, 1.6vmin, 0.6rem)
  width: min(92vw, 22rem)
  padding: clamp(0.7rem, 3vmin, 1.1rem) clamp(0.8rem, 3.2vmin, 1.2rem)
  border: 3px solid var(--tint)
  border-radius: 1.1rem
  background: #f6ecd6
  color: #2b1d12
  box-shadow: 0 0.5rem 0 rgba(0, 0, 0, 0.35), 0 0 2.2rem color-mix(in srgb, var(--tint) 55%, transparent)
  font: inherit
  text-align: center
  cursor: pointer
  animation: mentor-in 0.28s ease-out both
  &:focus-visible
    outline: 3px solid #fff
    outline-offset: 3px
  &:active
    transform: translateY(2px)
.mentor__lead
  font-size: clamp(0.95rem, 3.8vmin, 1.2rem)
  font-weight: 800
  line-height: 1.25
.mentor__icon
  width: clamp(3.6rem, 16vmin, 5.2rem)
  height: clamp(3.6rem, 16vmin, 5.2rem)
  :deep(svg), :deep(img), :deep(canvas)
    width: 100%
    height: 100%
.mentor__desc
  font-size: clamp(0.78rem, 3vmin, 0.95rem)
  line-height: 1.3
  opacity: 0.85
.mentor__take
  display: inline-flex
  align-items: center
  justify-content: center
  gap: 0.4rem
  width: 100%
  margin-top: 0.2rem
  padding: clamp(0.5rem, 2.2vmin, 0.75rem) 1rem
  border-radius: 0.8rem
  background: linear-gradient(#5fd36b, #2f9f44)
  color: #fff
  font-size: clamp(1rem, 4vmin, 1.25rem)
  font-weight: 900
  text-shadow: 0 2px 0 rgba(0, 0, 0, 0.3)
  box-shadow: 0 0.25rem 0 #1f6e2e
  animation: mentor-pulse 1.4s ease-in-out 0.6s infinite
  :deep(svg)
    width: 1.2em
    height: 1.2em
.mentor__check
  flex: none
  width: 1.3em !important
  height: 1.3em !important
  :deep(svg), :deep(img)
    width: 100%
    height: 100%
@keyframes mentor-in
  from
    opacity: 0
    transform: scale(0.85)
@keyframes mentor-pulse
  0%, 100%
    transform: scale(1)
  50%
    transform: scale(1.05)
@media (prefers-reduced-motion: reduce)
  .mentor__card, .mentor__take
    animation: none
</style>
