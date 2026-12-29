<template lang="pug">
  div.top-status(ref="root")
    //- A boss owns the top of the screen while it lives.
    div.plate.plate--boss(v-if="hud.bossKey")
      span.plate__name
        GameIcon.plate__skull(name="skull")
        span.plate__label {{ t(hud.bossKey) }}
      FBar.plate__bar(:value="hud.bossHp01" tone="boss" frame="boss" :label="`${t(hud.bossKey)} · ${t('hud.level', { n: hud.bossLevel })}`" :level="hud.bossLevel" :tier="hud.bossTier" :marks="hud.bossPhases")
    //- The next goal: under the boss's bar while it lives, else on top (the place is the zone badge, top left).
    GoalTracker(v-if="hud.bossKey" breathe)
    template(v-else)
      //- A town shows its goal above the town map instead (GameHud).
      GoalTracker(v-if="flow.screen !== 'town'" breathe)
      div.plate(v-if="hud.targetKey" :class="{ 'plate--elite': hud.targetElite }")
        span.plate__name
          span.plate__label {{ t(hud.targetKey) }}
        FBar.plate__bar(:value="hud.targetHp01" tone="enemy" :frame="hud.targetElite ? 'elite' : 'plain'" :label="`${t(hud.targetKey)} · ${t('hud.level', { n: hud.targetLevel })}`" :level="hud.targetLevel" :tier="hud.targetTier")
        //- What the hero has stacked on it (poison …), with the count (#152).
        span.plate__stacks(v-if="hud.targetStacks.length")
          StatusChipIcon.plate__stack(v-for="s in hud.targetStacks" :key="s.id" :chip="s")
</template>

<script setup lang="ts">
/** Top centre: the next goal, the locked target's health (an elite's in a
 *  winged frame), and a boss's crowned bar when one is awake. The place and
 *  its clearing are the zone badge under the hero's frame. */
import { onMounted, onUnmounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { addHudTicker, hud } from '@/game/state/hud'
import { topBand } from '@/game/state/topBand'
import { flow } from '@/game/flow'
import FBar from '@/components/atoms/FBar.vue'
import GameIcon from '@/components/icons/GameIcon.vue'
import GoalTracker from './GoalTracker.vue'
import StatusChipIcon from './StatusChipIcon.vue'

const { t } = useI18n()
const root = ref<HTMLElement | null>(null)
/** Four times a second: how far down the plates reach (`topBand`), for the numbers and the small bars in the field. */
let wait = 0
const measure = (dt: number): void => {
  wait -= dt
  if (wait > 0) return
  wait = 0.25
  let l = Infinity, r = 0, b = 0
  for (const el of root.value?.children ?? []) {
    const q = el.getBoundingClientRect()
    if (!q.width || !q.height) continue
    l = Math.min(l, q.left); r = Math.max(r, q.right); b = Math.max(b, q.bottom)
  }
  topBand.left = b ? l : 0; topBand.right = r; topBand.bottom = b
}
let stop: (() => void) | null = null
onMounted(() => { stop = addHudTicker(measure) })
onUnmounted(() => { stop?.(); topBand.bottom = 0 })
</script>

<style scoped lang="sass">
@use '@/assets/css/cel'

.top-status
  display: flex
  flex-direction: column
  align-items: center
  gap: calc(clamp(0.15rem, 0.8vmin, 0.4rem) * var(--hud-s, 1))
  min-width: 0
  pointer-events: none
  color: var(--bc-text)
  text-shadow: var(--bc-text-outline-thin)

.plate
  display: flex
  flex-direction: column
  align-items: center
  gap: 1px
  width: min(100%, calc(clamp(8rem, 44vmin, 17rem) * var(--hud-s, 1)))
  font-size: max(10px, calc(clamp(0.64rem, 2.7vmin, 0.95rem) * var(--hud-s, 1)))
  line-height: 1.1
  --fbar-h: calc(clamp(0.56rem, 2.3vmin, 0.86rem) * var(--hud-s, 1))
.plate--boss
  width: min(100%, calc(clamp(11rem, 66vmin, 27rem) * var(--hud-s, 1)))
  font-size: max(10px, calc(clamp(0.76rem, 3.2vmin, 1.15rem) * var(--hud-s, 1)))
  --fbar-h: calc(clamp(0.7rem, 2.8vmin, 1.1rem) * var(--hud-s, 1))
.plate__stacks
  display: inline-flex
  gap: 0.35em
  margin-top: 0.15em
.plate__stack
  width: 1.5em
.plate__name
  display: inline-flex
  align-items: center
  gap: 0.3em
  max-width: 100%
.plate__label
  min-width: 0
  white-space: nowrap
  overflow: hidden
  text-overflow: ellipsis
// The bar takes the plate's whole width, ornaments included.
.plate__bar
  align-self: stretch
.plate--elite .plate__name
  color: var(--bc-orange-hi)
// The boss's name on a ribbon of its own.
.plate--boss .plate__name
  +cel.tone('blood')
  padding: 0.14em 0.8em
  border: var(--bc-ol-thin) solid var(--bc-ink)
  border-radius: var(--bc-r-sm)
  +cel.fill(46%, 100%)
  box-shadow: var(--bc-drop)
  text-shadow: var(--bc-text-outline)
.plate__skull
  flex: 0 0 auto
  width: 1em
  height: 1em
  filter: drop-shadow(0 1px 0 var(--bc-ink)) drop-shadow(1px 0 0 var(--bc-ink)) drop-shadow(-1px 0 0 var(--bc-ink)) drop-shadow(0 -1px 0 var(--bc-ink))
</style>
