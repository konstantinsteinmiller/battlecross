<template lang="pug">
  FModal(:model-value="true" :title="t('level.exitTitle')" :is-closable="false" surface="parchment" tone="gold")
    div.exit(data-exit-portal)
      p.exit__text {{ flow.exitWhy === 'cage' ? t('level.exitCage') : flow.exitWhy === 'lesson' ? t('level.exitLesson') : t('level.exitLead') }}
      p.exit__left(v-if="hud.chestsLeft > 0") {{ t('level.chestsLeft', { n: hud.chestsLeft }) }}
    template(#footer)
      div.exit__ways
        FButton(:label="t('level.leave')" type="warning" size="md" icon="forward" attention data-exit-go @click="go")
        FButton(:label="t('level.stay')" type="secondary" size="md" data-exit-stay @click="stay")
</template>

<script setup lang="ts">
/**
 * The way out's light, stepped into (#268): "Leave the area?" A safety question, so a hero who wanders into it by
 * accident is not sent home. The first level's gate asks the same when he walks out with the teachers still caged or their free
 * lesson not taken (`flow.exitWhy`); everywhere else the gate leaves without a question. Leave is the same as the Leave button (the finale's chest opens for him if he never did);
 * Stay closes the window, and the light does not ask again until he has stepped out of it.
 */
import { useI18n } from 'vue-i18n'
import FModal from '@/components/molecules/FModal.vue'
import FButton from '@/components/atoms/FButton.vue'
import { flow, leaveByLight } from '@/game/flow'
import { hud } from '@/game/state/hud'
import { trackFtue } from '@/use/useAnalytics'

const { t } = useI18n()
const go = (): void => {
  flow.modal = ''
  trackFtue('leave_pressed')
  leaveByLight()
}
const stay = (): void => { flow.modal = '' }
</script>

<style scoped lang="sass">
.exit
  display: flex
  flex-direction: column
  align-items: center
  gap: 0.5rem
  max-width: 24rem
  margin: 0 auto
  text-align: center
  color: var(--bc-on)
.exit__text
  margin: 0
  font-size: clamp(0.95rem, 3.8vmin, 1.2rem)
  font-weight: 700
  line-height: 1.3
.exit__left
  margin: 0
  font-size: 0.85rem
  opacity: 0.8
.exit__ways
  display: flex
  flex-direction: column
  align-items: stretch
  gap: clamp(0.3rem, 1.6vmin, 0.6rem)
  width: min(100%, 22rem)
  margin: 0 auto
</style>
