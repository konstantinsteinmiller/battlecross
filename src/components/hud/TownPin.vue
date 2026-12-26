<template lang="pug">
  //- One look for everything that stands on a town's map (#292): the small map, the fullscreen one, its card and its key.
  span.tpin(:class="[`tpin--${kind}`, { 'tpin--class': !!cls, 'is-goal': goal }]")
    //- Here he should go: three turning arcs, the game's "come here" (no fill: the map stays visible).
    svg.tpin__goal(v-if="goal" viewBox="-50 -50 100 100" aria-hidden="true" data-pin-goal)
      g(v-for="layer in ['ink', 'gold']" :key="layer" :class="`tpin__arcs tpin__arcs--${layer}`")
        path(v-for="a in 3" :key="a" d="M-19.8 -39.2 A44 44 0 0 1 32.7 -29.4" :transform="`rotate(${a * 120})`")
    //- The hero: an arrow that points where he faces, in the blue of the ring under his feet.
    svg.tpin__arrow(v-if="kind === 'hero'" viewBox="0 0 48 48" aria-hidden="true")
      path.tpin__key(d="M24 5 L41 41 L24 32 L7 41 Z")
      path.tpin__body(d="M24 5 L41 41 L24 32 L7 41 Z")
    //- A way out of town: two chevrons that point the way it leads.
    svg.tpin__arrow(v-else-if="kind === 'exit'" viewBox="0 0 48 48" aria-hidden="true" :style="{ transform: `rotate(${turn}deg)` }")
      path.tpin__key(v-for="d in CHEVRONS" :key="d" :d="d")
      path.tpin__body(v-for="d in CHEVRONS" :key="`b${d}`" :d="d")
    //- A teacher wears the emblem of the class, on the same disc as on the skills page.
    ClassDisc.tpin__class(v-else-if="cls" :cls="cls")
    span.tpin__disc(v-else)
      GameIcon(v-if="icon" :name="icon")
</template>

<script setup lang="ts">
import type { ClassId } from '@/game/data/skills'
import type { GameIconName } from '@/components/icons/iconNames'
import type { NpcPin } from '@/game/talk'
import ClassDisc from '@/components/art/ClassDisc.vue'
import GameIcon from '@/components/icons/GameIcon.vue'

withDefaults(defineProps<{
  /** What it marks: a kind of person, the hero, or a way out of town. */
  kind: NpcPin | 'hero' | 'exit'
  icon?: GameIconName
  /** The class a teacher teaches. */
  cls?: ClassId
  /** The goal of the moment. */
  goal?: boolean
  /** Degrees a way out is turned by (0: north). */
  turn?: number
}>(), { icon: undefined, cls: undefined, goal: false, turn: 0 })

const CHEVRONS = ['M24 4 L41 21 L34 28 L24 18 L14 28 L7 21 Z', 'M24 21 L41 38 L34 45 L24 35 L14 45 L7 38 Z']
</script>

<style scoped lang="sass">
// It fills the box its owner gives it.
.tpin
  // The ink round a marker, and the light line outside it that lifts it off roofs and grass alike.
  --ink-w: var(--pin-ink, 2px)
  --key-w: var(--pin-key, 2px)
  position: relative
  display: block
  width: 100%
  height: 100%
.tpin__disc, .tpin__class.class-disc
  box-sizing: border-box
  width: 100%
  height: 100%
  border: var(--ink-w) solid var(--bc-ink)
  border-radius: 50%
  box-shadow: 0 0 0 var(--key-w) var(--bc-paper-hi)
.tpin__disc
  display: grid
  place-items: center
  background: var(--bc-blue)
  color: var(--bc-paper-hi)
  > :deep(*)
    width: 74%
    height: 74%
.tpin--quest .tpin__disc
  background: var(--bc-gold)
  color: var(--bc-ink)
.tpin--shop .tpin__disc
  background: var(--bc-orange)
.tpin--trainer .tpin__disc
  background: var(--bc-purple)
.tpin--healer .tpin__disc
  background: var(--bc-red)
.tpin--alchemist .tpin__disc
  background: var(--bc-green)
.tpin--gambler .tpin__disc
  background: var(--bc-gold-deep)
.tpin__arrow
  position: absolute
  inset: 0
  width: 100%
  height: 100%
  overflow: visible
  path
    stroke-linejoin: round
.tpin__key
  fill: var(--bc-ink)
  stroke: var(--bc-ink)
  stroke-width: 9
.tpin__body
  stroke: var(--bc-white)
  stroke-width: 3
.tpin--hero .tpin__body
  fill: var(--bc-blue)
.tpin--exit .tpin__body
  fill: var(--bc-gold)
  stroke-width: 0
.tpin__goal
  position: absolute
  inset: -32%
  width: 164%
  height: 164%
  overflow: visible
  pointer-events: none
  // The whole drawing turns as one layer: no repaint.
  animation: tpin-turn 6s linear infinite
  will-change: transform
.tpin__arcs
  fill: none
  stroke-linecap: butt
.tpin__arcs--ink
  stroke: var(--bc-ink)
  stroke-width: 14
.tpin__arcs--gold
  stroke: var(--bc-gold)
  stroke-width: 7
@keyframes tpin-turn
  to
    transform: rotate(360deg)
@media (prefers-reduced-motion: reduce)
  .tpin__goal
    animation: none
</style>
