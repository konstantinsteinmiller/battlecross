<template lang="pug">
  FModal(:model-value="true" :title="t('npc.sfShadowRoad.name')" :is-closable="true" surface="parchment" tone="gold" @update:model-value="close")
    div.mentor(data-mentor-card)
      p.mentor__lead {{ t('level.mentorLead', { name: t('npc.sfShadowRoad.name'), skill: t(`skill.${skill}.name`) }) }}
      SkillCard(:id="skill")
    template(#footer)
      FButton(:label="t('level.mentorTake')" type="success" size="md" icon="check" attention data-mentor-take @click="take")
</template>

<script setup lang="ts">
/**
 * A lighter Nettle (#277): on the road she offers her one lesson as a single card, "Nettle teaches you Shadowstep", and one
 * button, "Take it". The whole trainer's window waits in Sunford, where there is gold to spend. Taking it learns the skill for
 * nothing (her gift), into the first free slot; the scene picks it up at once (`zoneMode`), and she says her parting word.
 */
import { useI18n } from 'vue-i18n'
import FModal from '@/components/molecules/FModal.vue'
import FButton from '@/components/atoms/FButton.vue'
import SkillCard from '@/components/game/SkillCard.vue'
import { flow } from '@/game/flow'
import { lesson, learnSkill } from '@/game/state/profile'
import { MENTOR_NPC, MENTOR_SKILL } from '@/game/data/mentor'
import { currentZone } from '@/game/boot'
import { sfx } from '@/game/audio/sfx'
import { FIRST_LEVEL_BEATS, noteStep } from '@/game/playStats'

const { t } = useI18n()
const skill = MENTOR_SKILL
const close = (): void => { lesson.free = ''; flow.modal = '' }
const take = (): void => {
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
</script>

<style scoped lang="sass">
.mentor
  display: flex
  flex-direction: column
  align-items: center
  gap: 0.6rem
  max-width: 24rem
  margin: 0 auto
  text-align: center
  color: var(--bc-on)
.mentor__lead
  margin: 0
  font-size: clamp(0.95rem, 3.8vmin, 1.2rem)
  font-weight: 700
  line-height: 1.3
</style>
