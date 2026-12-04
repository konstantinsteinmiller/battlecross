<template lang="pug">
  div.menu-buttons
    //- Each button arrives when it first matters (`coach/reveal.ts`): it pops
    //- in, and glows softly until it is used. A returning player has them all.
    Transition(name="reveal")
      //- "Defeat the Goblin King" in town (#273): the map button jumps, big, for as long as that is the goal.
      span.menu-buttons__item(v-if="map && revealed('map')" data-coach="menu-map" :class="{ 'is-glow': glowing('map'), 'is-jump': kingCall }")
        FHudButton(tone="gold" icon="map" :aria-label="t('menu.map')" @click="open('map')")
    Transition(name="reveal")
      span.menu-buttons__item(v-if="revealed('hero')" data-coach="menu-character" :class="{ 'is-glow': glowing('hero') }")
        FHudButton(tone="blue" :icon="heroIcon" :attention="unseenPoints() > 0" :aria-label="t('menu.character')" @click="open('character')")
          template(v-if="profile.hero.points > 0" #badge)
            FHudBadge(tone="red") {{ profile.hero.points }}
    Transition(name="reveal")
      span.menu-buttons__item(v-if="revealed('skills')" data-coach="menu-skills" :class="{ 'is-glow': glowing('skills') }")
        FHudButton(tone="blue" icon="book" :aria-label="t('menu.skills')" @click="open('skills')")
    Transition(name="reveal")
      span.menu-buttons__item(v-if="revealed('bag')" data-coach="menu-inventory" :class="{ 'is-glow': glowing('bag') }")
        FHudButton(tone="blue" icon="bag" :aria-label="t('menu.inventory')" @click="open('inventory')")
          template(v-if="profile.inv.fresh.length > 0" #badge)
            FHudBadge(tone="green") {{ profile.inv.fresh.length }}
    //- The contract board (#15): in town, once the road beyond the first zone is open.
    Transition(name="reveal")
      span.menu-buttons__item(v-if="map && contractsOpen" data-coach="menu-contracts")
        FHudButton(tone="gold" icon="star" :attention="ready > 0" :aria-label="t('contract.title')" @click="openContracts")
          template(v-if="ready > 0" #badge)
            FHudBadge(tone="green") {{ ready }}
    LeaderboardButton(v-if="board")
</template>

<script setup lang="ts">
/**
 * The hero's menus as one feature: map, character sheet, skills, bag. Used by
 * the town HUD and the world map, so the badges ("points to spend", "new
 * items") are one piece of logic.
 *
 * A new player's HUD fills up as the game needs it (roadmap #52): the map
 * button on reaching a town, the sheet at the first level, the bag with the
 * first find, the skills with the second skill. The pop and the glow belong
 * to the wrapper, never to the button: the lessons point at the wrapper
 * (`data-coach`), and a lesson's own ring is drawn over it, not on it.
 */
import { useI18n } from 'vue-i18n'
import FHudButton from '@/components/atoms/FHudButton.vue'
import FHudBadge from '@/components/atoms/FHudBadge.vue'
import LeaderboardButton from '@/components/game/LeaderboardButton.vue'
import { flow, openMap } from '@/game/flow'
import { contractsReady, profile, unseenPoints } from '@/game/state/profile'
import { computed } from 'vue'
import { glowing, revealed } from '@/game/coach/reveal'
import { onboard } from '@/game/coach/state'

withDefaults(defineProps<{
  /** The world-map button (a town has it; the map itself does not). */
  map?: boolean
  /** The leaderboard button (the map has the room for it). */
  board?: boolean
}>(), { map: false, board: false })
const { t } = useI18n()

/** Contracts come with the second zone cleared: the first town visit stays about the trainer. */
/** The hero button wears the girl's bust when the hero is a girl. */
const heroIcon = computed(() => (profile.hero.gender === 'f' ? 'hero-f' : 'hero'))
const contractsOpen = computed(() => profile.world.cleared.filter(n => n !== 'sunford').length >= 2)
const ready = computed(() => { void profile.meta.contracts.list.map(c => c.have); return contractsReady() })
const openContracts = (): void => { if (!flow.loading && !flow.modal && !flow.talk) flow.modal = 'contracts' }

/** The Goblin King is the goal (#273): the way there is the map. */
const kingCall = computed(() => onboard.goal?.id === 'king')

const open = (panel: 'map' | 'character' | 'skills' | 'inventory'): void => {
  if (flow.loading) return
  if (panel === 'map') openMap()
  else flow.modal = panel
}
</script>

<style scoped lang="sass">
.menu-buttons
  display: flex
  align-items: center
  gap: calc(clamp(0.35rem, 1.6vmin, 0.7rem) * var(--hud-s, 1))
  pointer-events: none
  :deep(.f-hud-button)
    width: max(36px, calc(clamp(2.9rem, 13vmin, 4rem) * var(--hud-s, 1)))
    height: max(36px, calc(clamp(2.9rem, 13vmin, 4rem) * var(--hud-s, 1)))
.menu-buttons__item
  position: relative
  display: block
  pointer-events: none
  border-radius: 28%
// New and never used: a soft gold glow breathes round it.
.menu-buttons__item.is-glow::before
  content: ''
  position: absolute
  inset: -0.3rem
  border-radius: inherit
  background: radial-gradient(circle, rgba(255, 216, 74, 0.55) 0, rgba(255, 216, 74, 0) 70%)
  animation: reveal-glow 1.8s ease-in-out infinite
  pointer-events: none
// It arrives: a pop from nothing with a little overshoot, and a ring of light.
.reveal-enter-active
  animation: reveal-pop 620ms cubic-bezier(0.34, 1.56, 0.64, 1) both
  &::after
    content: ''
    position: absolute
    inset: -0.2rem
    border-radius: 50%
    border: 4px solid var(--bc-gold-hi)
    animation: reveal-ring 620ms ease-out both
    pointer-events: none
.reveal-leave-active
  transition: opacity 160ms ease-in
.reveal-leave-to
  opacity: 0
@keyframes reveal-pop
  0%
    transform: scale(0)
    opacity: 0
  55%
    transform: scale(1.25)
    opacity: 1
  100%
    transform: scale(1)
@keyframes reveal-ring
  0%
    transform: scale(0.6)
    opacity: 1
  100%
    transform: scale(1.9)
    opacity: 0
@keyframes reveal-glow
  0%, 100%
    opacity: 0.45
    transform: scale(0.95)
  50%
    opacity: 1
    transform: scale(1.12)
// The Goblin King's call (#273): a big hop with a squash, twice, then a rest; a gold glow behind it the whole time.
.menu-buttons__item.is-jump
  animation: menu-jump 2.2s ease-in-out infinite
  transform-origin: 50% 100%
  &::before
    content: ''
    position: absolute
    inset: -0.45rem
    border-radius: inherit
    background: radial-gradient(circle, rgba(255, 216, 74, 0.7) 0, rgba(255, 216, 74, 0) 70%)
    animation: reveal-glow 1.1s ease-in-out infinite
    pointer-events: none
@keyframes menu-jump
  0%, 44%, 100%
    transform: translateY(0) scale(1)
  6%
    transform: translateY(0) scale(1.12, 0.86)
  14%
    transform: translateY(-38%) scale(0.92, 1.1)
  22%
    transform: translateY(0) scale(1.1, 0.9)
  28%
    transform: translateY(-20%) scale(0.96, 1.05)
  36%
    transform: translateY(0) scale(1.04, 0.96)
@media (prefers-reduced-motion: reduce)
  .reveal-enter-active, .reveal-enter-active::after, .menu-buttons__item.is-glow::before, .menu-buttons__item.is-jump, .menu-buttons__item.is-jump::before
    animation: none
</style>
