<template lang="pug">
  //- One tap (#Event-Analysis round 3): the game's own window, not closable, and one button, "Take Shadowstep".
  FModal(:model-value="true" :title="t(`skill.${skill}.name`)" :is-closable="false" surface="parchment" tone="purple")
    div.mentor(data-mentor-card :style="{ '--tint': tint }")
      span.mentor__icon(aria-hidden="true")
        SkillIcon(:id="skill")
      div.mentor__words
        p.mentor__lead(v-if="book") {{ t('level.bookLead', { school: t(`class.${school}.name`), skill: t(`skill.${skill}.name`) }) }}
        p.mentor__lead(v-else) {{ t('level.mentorLead', { name: t(`npc.${npc}.name`), skill: t(`skill.${skill}.name`) }) }}
        p.mentor__desc {{ t(`skill.${skill}.desc`, SKILL_BY_ID[skill]?.p ?? {}) }}
    template(#footer)
      div.mentor__ways
        FButton(v-if="book" :label="t('level.bookDecline')" type="secondary" size="md" data-book-decline @click="decline")
        FButton(:label="book ? t('level.bookLearn', { skill: t(`skill.${skill}.name`) }) : t('level.mentorTakeSkill', { skill: t(`skill.${skill}.name`) })" type="success" size="md" icon="check" attention data-mentor-take @click="take")
</template>

<script setup lang="ts">
/**
 * A lighter Nettle (#277): on the road she offers her one lesson as a single card. In the 0.14.0 fit test 261 players saw it and
 * 57 closed its window without the skill (#Event-Analysis round 3), so it is one tap: nothing to close, no stats or requirements,
 * and its one button says what it does, "Take Shadowstep" (Space or Enter too). It is the game's own window and button (`FModal`,
 * `FButton`; owner, 2026-12-12: the bare card it was looked like another game's), not closable. Taking it learns the skill for
 * nothing (her gift), into the first free slot; the scene picks it up at once (`zoneMode`), and she says her parting word.
 */
import { onMounted, onUnmounted } from 'vue'
import { useI18n } from 'vue-i18n'
import SkillIcon from '@/components/art/SkillIcon.vue'
import FModal from '@/components/molecules/FModal.vue'
import FButton from '@/components/atoms/FButton.vue'
import { flow } from '@/game/flow'
import { giftSkill, lesson, learnSkill, profile, saveProfile } from '@/game/state/profile'
import { foundFlag } from '@/game/data/zones'
import { flushPersist } from '@/use/useGameState'
import { giftCard } from '@/game/coach/giftCard'
import { MENTOR_NPC, MENTOR_SKILL } from '@/game/data/mentor'
import { SKILL_BY_ID } from '@/game/data/skills'
import { currentZone } from '@/game/boot'
import { sfx } from '@/game/audio/sfx'
import { FIRST_LEVEL_BEATS, noteStep } from '@/game/playStats'

const { t } = useI18n()
// Whose card it is (`coach/giftCard.ts`): Nettle's unless `flow.talkTo` named another teacher (Sefa Galewing in the Hollows), or a
// skill book's (the first level's, owner 2026-12-15): no teacher, the school it teaches named instead, and a second button to leave
// it ("Don't need that"); still never closed by a tap beside it.
const book = giftCard.book
const npc = book ? '' : giftCard.npc || MENTOR_NPC
const skill = book || giftCard.npc ? giftCard.skill : MENTOR_SKILL
const school = SKILL_BY_ID[skill]?.cls ?? ''
const bark = book ? '' : giftCard.npc ? giftCard.bark : 'dlg.sfShadowRoad.trainBack.1'
const row = book ? '' : giftCard.npc ? giftCard.row : FIRST_LEVEL_BEATS.nettle!
const whatever = book || (!!giftCard.npc && giftCard.whatever)
const tint = SKILL_BY_ID[skill]?.color ?? '#9c7bff'
let done = false
const take = (): void => {
  if (done) return
  done = true
  let ok: boolean
  if (whatever) {
    // A gift past the trainer's own gates, written out at once like every learned skill.
    ok = giftSkill(skill)
    if (ok) flushPersist()
  } else {
    lesson.free = skill
    ok = learnSkill(skill)
    lesson.free = ''
  }
  sfx(ok ? 'uiLearn' : 'denied')
  if (ok && row) noteStep(row)
  // The book's school is one the hero now knows of.
  if (ok && book && school) {
    const found = foundFlag(school)
    if (!profile.world.flags.includes(found)) { profile.world.flags.push(found); saveProfile() }
  }
  flow.modal = ''
  const zone = currentZone()
  const her = zone?.sim.units.find(u => u.npc === npc && u.alive)
  if (ok && bark && zone && her) zone.sim.emit({ t: 'bark', unit: her.id, key: bark })
}
/** The book left where it was: "Don't need that". */
const decline = (): void => {
  if (done) return
  done = true
  sfx('uiClose')
  flow.modal = ''
}
const onKey = (e: KeyboardEvent): void => {
  if (e.repeat || (e.code !== 'Space' && e.code !== 'Enter' && e.code !== 'NumpadEnter')) return
  e.preventDefault()
  e.stopPropagation()
  take()
}
onMounted(() => window.addEventListener('keydown', onKey, true))
onUnmounted(() => {
  window.removeEventListener('keydown', onKey, true)
  giftCard.book = false
})
</script>

<style scoped lang="sass">
.mentor
  display: flex
  align-items: center
  gap: 1rem
  color: var(--bc-on)
.mentor__icon
  flex: none
  display: grid
  place-items: center
  width: clamp(3.6rem, 16vmin, 5.2rem)
  height: clamp(3.6rem, 16vmin, 5.2rem)
  border-radius: 0.9rem
  border: 2px solid var(--tint)
  background: rgba(0, 0, 0, 0.12)
  box-shadow: 0 0 1rem color-mix(in srgb, var(--tint) 45%, transparent)
  overflow: hidden
  :deep(svg), :deep(img), :deep(canvas)
    width: 100%
    height: 100%
.mentor__words
  min-width: 0
  max-width: 22rem
.mentor__lead
  margin: 0
  font-size: clamp(0.95rem, 4vmin, 1.2rem)
  line-height: 1.3
  font-weight: 800
.mentor__desc
  margin: 0.3rem 0 0
  font-size: clamp(0.78rem, 3vmin, 0.95rem)
  line-height: 1.3
  opacity: 0.85
.mentor__ways
  display: flex
  flex-wrap: wrap
  justify-content: center
  gap: 0.6rem
  width: 100%
</style>
