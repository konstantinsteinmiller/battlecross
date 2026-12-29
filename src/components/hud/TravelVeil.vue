<template lang="pug">
  Transition(name="veil")
    div.veil(v-if="flow.loading" role="status" :class="{ 'has-place': place }" :aria-label="t('travel.loading')")
      //- The boot splash's backdrop (FLogoProgress), so every loading screen looks alike.
      div.veil__grid(aria-hidden="true")
      //- The place itself behind its name (the guild look): the plain backdrop is for the first start only.
      img.veil__place(v-if="place" :key="place" :class="{ 'is-late': late, 'is-in': came }" :src="place" :decoding="late ? 'async' : 'sync'" alt="" draggable="false" @load="came = true")
      div.veil__card
        span.veil__kicker {{ flow.encounter ? t('encounter.kicker') : t('travel.to') }}
        span.veil__name {{ flow.encounter ? t(`encounter.title.${flow.encounter.kind}`) : flow.loadingLabel ? t(flow.loadingLabel) : flow.loadingNode ? t(`node.${flow.loadingNode}.name`) : '' }}
        FBar.veil__bar(:value="Math.max(0.04, flow.loadProgress)" tone="gold" frame="boss" :ticks="false")
        LoadingClicker.veil__play
</template>

<script setup lang="ts">
/** The veil over a journey: the next place is built behind it (time-sliced),
 *  and its bar is the build's real progress. */
import { useI18n } from 'vue-i18n'
import { computed, ref, watch } from 'vue'
import { flow } from '@/game/flow'
import { holdPainting, paintingReady, placePainting } from '@/game/assets/journeyArt'
import FBar from '@/components/atoms/FBar.vue'
import LoadingClicker from '@/components/atoms/LoadingClicker.vue'

const { t } = useI18n()
/** The painting of where he goes ('': none, an encounter on the road). */
const place = computed(() => (flow.encounter ? '' : placePainting(flow.loadingNode)))
/** Not in hand yet (nothing said where he would go, or the line is slow): it fades in when it comes, it does not jump in. */
const late = ref(false)
const came = ref(false)
// Made ready before the journey (`journeyArt.ts`): then it is in the veil's first picture.
watch(place, (p) => {
  came.value = false
  late.value = !!p && !paintingReady(p)
  if (p) void holdPainting(p)
}, { immediate: true })
</script>

<style scoped lang="sass">
.veil
  position: absolute
  inset: 0
  z-index: var(--bc-z-veil)
  display: flex
  align-items: center
  justify-content: center
  overflow: hidden
  // Kept equal to FLogoProgress's .splash-backdrop / .backdrop-grid (tests/ui/travelVeil.test.ts).
  background: radial-gradient(circle at 50% 40%, rgba(255, 167, 51, 0.18) 0%, rgba(255, 167, 51, 0) 30%), radial-gradient(circle at 50% 40%, #3f7be0 0%, #2b55bf 46%, #1b357f 84%, #0a1224 100%)
  font-family: var(--font-ui)
  color: var(--bc-text)
.veil__grid
  position: absolute
  inset: -300px 0 0 -300px
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='240' height='240' viewBox='0 0 240 240'%3E%3Cg fill='none' stroke='%23fff' stroke-opacity='.26' stroke-width='1.7' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath transform='translate(52 54) rotate(-32) scale(2.2) translate(-12 -12)' d='M12 1.5l2.6 3.4V16h-5.2V4.9zM6 16.5h12M12 17v4.5M12 21.5a1.4 1.4 0 1 0 .01 0'/%3E%3Cpath transform='translate(170 46) rotate(12) scale(1.6) translate(-12 -12)' d='M12 2l8 3v6.2c0 5.6-3.6 9.3-8 10.8c-4.4-1.5-8-5.2-8-10.8V5zM12 6v12M7.5 10.5h9'/%3E%3Cpath transform='translate(194 140) rotate(16) scale(1.9) translate(-12 -12)' d='M9.5 2h5M10.5 2v6.5L5.2 17.5a2.8 2.8 0 0 0 2.4 4.2h8.8a2.8 2.8 0 0 0 2.4-4.2L13.5 8.5V2M7.4 14h9.2'/%3E%3Cpath transform='translate(106 128) rotate(0) scale(1.35) translate(-12 -12)' d='M12 3a9 9 0 1 0 .01 0M12 6.6a5.4 5.4 0 1 0 .01 0'/%3E%3Cpath transform='translate(48 190) rotate(-12) scale(2) translate(-12 -12)' d='M4 17v-5.5a8 8 0 0 1 16 0V17h-5.2v-4.4H9.2V17zM12 3.5V1'/%3E%3Cpath transform='translate(146 202) rotate(18) scale(1.45) translate(-12 -12)' d='M12 2.2l2.9 6 6.5.9-4.7 4.6 1.1 6.5L12 17.1l-5.8 3.1 1.1-6.5-4.7-4.6 6.5-.9z'/%3E%3Cpath transform='translate(206 208) rotate(-10) scale(1.2) translate(-12 -12)' d='M6 4h12l4.5 5.5L12 22 1.5 9.5zM1.5 9.5h21M9 4l3 5.5L15 4'/%3E%3C/g%3E%3C/svg%3E")
  background-size: 300px 300px
  animation: grid-pan 40s linear infinite
  will-change: transform
  pointer-events: none
.veil__place
  position: absolute
  inset: 0
  width: 100%
  height: 100%
  object-fit: cover
  user-select: none
  animation: veil-near 9s ease-out both
  &.is-late
    opacity: 0
    transition: opacity 260ms ease-out
  &.is-late.is-in
    opacity: 1
@keyframes veil-near
  from
    transform: scale(1.01)
  to
    transform: scale(1.09)
// Over a painting the words and the bar stand at its foot, on its own dark.
.veil.has-place
  align-items: flex-end
  background: var(--bc-chapter-black)
  &::after
    content: ''
    position: absolute
    inset: 0
    background: linear-gradient(180deg, transparent 0, transparent 44%, rgba(6, 5, 12, 0.82) 88%, rgba(6, 5, 12, 0.9) 100%)
  .veil__card
    z-index: 1
    margin-bottom: calc(env(safe-area-inset-bottom, 0px) + 6vh)
  .veil__kicker
    text-shadow: var(--bc-text-outline-thin, 0 2px 0 rgba(0, 0, 0, 0.8))
.veil__card
  position: relative
  display: flex
  flex-direction: column
  align-items: center
  gap: clamp(0.3rem, 1.4vmin, 0.6rem)
  width: min(80vw, 24rem)
  text-align: center
.veil__kicker
  color: var(--bc-text-soft)
  font-size: clamp(0.8rem, 3.2vmin, 1.1rem)
.veil__name
  font-size: clamp(1.4rem, 6.4vmin, 2.4rem)
  line-height: 1.1
  text-shadow: var(--bc-text-outline)
.veil__bar
  --fbar-h: clamp(0.8rem, 3vmin, 1.1rem)
  align-self: stretch
  margin-top: 0.3rem
.veil__play
  width: min(77vw, 54vh)
  margin-top: 0.3rem
.veil-enter-active, .veil-leave-active
  transition: opacity 200ms ease-out
.veil-enter-from, .veil-leave-to
  opacity: 0

@keyframes grid-pan
  to
    transform: translate3d(300px, 300px, 0)
// Still where no graphics chip has answered (why: index.html, `lively`; #315).
html:not(.lively) .veil__grid
  animation-play-state: paused
@media (prefers-reduced-motion: reduce)
  .veil__grid
    animation: none
  .veil__place
    animation: none
</style>
