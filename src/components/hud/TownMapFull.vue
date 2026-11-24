<template lang="pug">
  //- The game's own window (title ribbon, rim, the shared close button): it sits above the HUD and the lessons' marks stay off it.
  FModal(:model-value="true" :title="title" surface="parchment" tone="blue" wide data-town-map @update:model-value="onClose")
    div.tmap
      div.tmap__panel
        div.tmap__body
          div.tmap__stage(:style="{ '--aspect': aspect }")
            canvas.tmap__map(ref="canvasEl" aria-hidden="true")
            button.tmap__pin(
              v-for="d in dots"
              :key="d.id"
              type="button"
              :class="[`tmap__pin--${d.kind}`, { 'has-skill': !!d.skill, 'is-picked': townMap.pick === d.id }]"
              :style="{ left: `${d.x}%`, top: `${d.y}%`, '--c': d.color }"
              :aria-label="t(`npc.${d.id}.name`) + ', ' + roleLabel(d)"
              :aria-pressed="townMap.pick === d.id"
              :data-pin="d.id"
              @click="pick(d.id)"
            )
              SkillIcon(v-if="d.skill" :id="d.skill")
              GameIcon(v-else :name="d.icon")
            i.tmap__hero(v-if="hero" :style="{ left: `${hero.x}%`, top: `${hero.y}%` }" :title="t('townmap.you')" aria-hidden="true")
          aside.tmap__card(aria-live="polite")
            //- A person: who, what they do, and what they offer.
            template(v-if="sel")
              div.tmap__who
                span.tmap__badge(:class="[`tmap__pin--${sel.kind}`, { 'has-skill': !!sel.skill }]" :style="{ '--c': sel.color }" aria-hidden="true")
                  SkillIcon(v-if="sel.skill" :id="sel.skill")
                  GameIcon(v-else :name="sel.icon")
                div
                  h3.tmap__name(data-pick-name) {{ t(`npc.${sel.id}.name`) }}
                  p.tmap__role(data-pick-role) {{ roleLabel(sel) }}
              p.tmap__about(v-for="(line, i) in aboutLines(sel)" :key="i" :class="{ 'is-class': sel.kind === 'trainer' && !!sel.def.cls && i === 0 }")
                | {{ line }}
                //- A class teacher: the class's own round button, as the skills page draws it.
                ClassDisc.tmap__class(v-if="sel.kind === 'trainer' && sel.def.cls && i === 0" :cls="sel.def.cls")
              //- The map closes and the hero walks there by himself (the guiding system: three gold chevrons).
              FButton.tmap__walk(type="success" size="md" data-walk @click="walkThere(sel.id)")
                span.tmap__walk-label {{ t('townmap.walk') }}
                span.tmap__chevs(aria-hidden="true")
                  i
                  i
                  i
            //- Nobody picked: how to read the map.
            template(v-else)
              p.tmap__hint {{ t('townmap.hint') }}
              ul.tmap__legend
                li(v-for="k in legend" :key="k.key")
                  span.tmap__badge.tmap__badge--sm(:class="`tmap__pin--${k.kind}`" aria-hidden="true")
                    GameIcon(:name="k.icon")
                  | {{ t(`townmap.role.${k.key}`) }}
                li
                  i.tmap__badge.tmap__badge--sm.tmap__badge--hero(aria-hidden="true")
                  | {{ t('townmap.you') }}
</template>

<script setup lang="ts">
/**
 * ─── The town's fullscreen map (roadmap #244) ───────────────────────────────
 *
 * Opened from the small map's corner (or a tap on it): the whole town at the
 * size of the screen, with the trader, gambler, alchemist, smith, healer and
 * every class teacher on it as an icon you can tap. A tap shows who it is and
 * what they do: the class a teacher teaches, what a trader sells, the game a
 * gambler plays. It is a modal like the screens (`acquireModalOpen`: the town
 * stands still behind it; Esc or a tap outside closes it), and goes when the
 * hero leaves the town.
 */
import { computed, nextTick, onMounted, onUnmounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { flow, walkToNpc } from '@/game/flow'
import { currentZone } from '@/game/boot'
import { CELL } from '@/game/sim/grid'
import { sfx } from '@/game/audio/sfx'
import { acquireModalOpen } from '@/use/useModalState'
import { closeTownMap, townMap } from '@/game/state/townMap'
import GameIcon from '@/components/icons/GameIcon.vue'
import SkillIcon from '@/components/art/SkillIcon.vue'
import ClassDisc from '@/components/art/ClassDisc.vue'
import FModal from '@/components/molecules/FModal.vue'
import FButton from '@/components/atoms/FButton.vue'
import { paintTown, townDots, type Dot } from './townMapPaint'

const { t, te } = useI18n()

const zone = currentZone()
const dots = computed<Dot[]>(() => townDots(zone))
const canvasEl = ref<HTMLCanvasElement | null>(null)

const grid = zone?.sim.grid
/** Width over height of the town, for the stage's box. */
const aspect = grid ? grid.w / grid.h : 1
const heroUnit = zone?.sim.hero?.unit
const hero = grid && heroUnit ? { x: (100 * heroUnit.x) / (grid.w * CELL), y: (100 * heroUnit.z) / (grid.h * CELL) } : null

const title = computed(() => (flow.node && te(`node.${flow.node}.name`) ? t(`node.${flow.node}.name`) : t('townmap.title')))

const sel = computed(() => dots.value.find(d => d.id === townMap.pick) ?? null)
const pick = (id: string): void => {
  sfx('uiClick')
  townMap.pick = townMap.pick === id ? '' : id
}

/** What kind of person: a smith is a trader who keeps a forge. */
const roleKey = (d: Dot): string => (d.kind === 'shop' && d.def.job === 'smith' ? 'smith' : d.kind)
const roleLabel = (d: Dot): string => t(`townmap.role.${roleKey(d)}`)

/** The games at a gambler's table: the title the game's own window carries. */
const GAME_TITLE: Record<string, string> = { memory: 'memory.title', cups: 'cups.title', whack: 'whack.title', ring: 'ring.title', arm: 'arm.title', items: 'battle.title' }

/** What a person does, line by line: the class a teacher teaches, what a trader sells, the game a gambler plays. */
const aboutLines = (d: Dot): string[] => {
  const def = d.def
  const out: string[] = []
  if (d.kind === 'trainer') {
    if (def.cls) {
      out.push(t('townmap.about.teaches', { class: t(`class.${def.cls}.name`) }))
      if (te(`class.${def.cls}.desc`)) out.push(t(`class.${def.cls}.desc`))
    } else out.push(t('townmap.about.teachesMany'))
  } else if (d.kind === 'shop') {
    const slots = [...new Set(def.stock?.slots ?? [])].map(s => t(`slot.${s}`))
    if (slots.length) out.push(t('townmap.about.sells', { slots: slots.join(', ') }))
  } else if (d.kind === 'gambler') {
    out.push(t('townmap.about.plays', { game: t(GAME_TITLE[def.game ?? 'items'] ?? 'battle.title') }))
  } else out.push(t(`townmap.about.${d.kind}`))
  return out
}

/** The kinds on this town's map, once each, for the key under an empty selection. */
const legend = computed(() => {
  const seen = new Map<string, { key: string; kind: string; icon: Dot['icon'] }>()
  for (const d of dots.value) {
    const key = roleKey(d)
    if (!seen.has(key)) seen.set(key, { key, kind: d.kind, icon: d.icon })
  }
  return [...seen.values()]
})

const onClose = (): void => closeTownMap()

/** "Walk me there": the map goes (the town runs again), then the hero sets off. */
const walkThere = async (id: string): Promise<void> => {
  sfx('uiClick')
  closeTownMap()
  // The pause gate lets go as the map unmounts: the walk starts on the next tick.
  await nextTick()
  walkToNpc(id)
}

const paint = (): void => {
  const cv = canvasEl.value
  if (zone && cv) paintTown(cv, zone)
}
let repaint = 0
const onResize = (): void => { clearTimeout(repaint); repaint = window.setTimeout(paint, 120) }

const onKey = (e: KeyboardEvent): void => {
  if (e.code !== 'Escape' || e.repeat) return
  // The key that closes the map is not also the pause menu's.
  e.stopPropagation()
  if (townMap.pick) townMap.pick = ''
  else onClose()
}

let release: (() => void) | null = null
onMounted(() => {
  release = acquireModalOpen()
  sfx('uiOpen')
  window.addEventListener('keydown', onKey, true)
  window.addEventListener('resize', onResize)
  void nextTick(paint)
})
onUnmounted(() => {
  release?.()
  release = null
  // Gone with the town (a leave, a scene change): it does not come back open in the next one.
  closeTownMap()
  sfx('uiClose')
  window.removeEventListener('keydown', onKey, true)
  window.removeEventListener('resize', onResize)
  clearTimeout(repaint)
})
</script>

<style scoped lang="sass">
@use '@/assets/css/cel'

.tmap
  --pin: clamp(2.2rem, 7vmin, 3rem)
  // The window's width is the screen's, less its rim: the map takes what the card leaves.
  width: 100%
  font-family: var(--font-ui)
  color: var(--bc-paper-ink)
.tmap__panel
  display: flex
  flex-direction: column
  gap: 0.4rem
  min-width: 0
.tmap__body
  display: flex
  flex-direction: column
  align-items: center
  gap: 0.6rem
  min-height: 0
  // A short screen scrolls the card under the map rather than running off the bottom.
  overflow-y: auto
// The map fits what the screen leaves: a wide screen puts the card beside it, a tall one under it.
.tmap__stage
  --max-h: 46vh
  position: relative
  flex: none
  width: min(100%, calc(var(--max-h) * var(--aspect, 1)))
  aspect-ratio: var(--aspect, 1)
  border: var(--bc-ol-thin) solid var(--bc-ink)
  border-radius: var(--bc-r-md, 10px)
  overflow: hidden
  background: var(--bc-paper-lo)
.tmap__map
  position: absolute
  inset: 0
  width: 100%
  height: 100%
.tmap__card
  +cel.note
  box-sizing: border-box
  width: min(100%, 26rem)
  min-height: 5.5rem
  padding: 0.55rem 0.7rem
  overflow-y: auto
  font-size: clamp(0.8rem, 3.2vmin, 1rem)
  line-height: 1.3
@media (min-aspect-ratio: 5/4)
  .tmap__body
    flex-direction: row
    justify-content: center
    align-items: flex-start
  .tmap__stage
    --max-h: calc(100vh - 9rem)
    flex: 0 1 auto
    width: calc(var(--max-h) * var(--aspect, 1))
    max-width: calc(100% - 16.5rem)
  .tmap__card
    flex: none
    width: 15rem
    max-height: calc(100vh - 9rem)
.tmap__pin
  position: absolute
  display: grid
  place-items: center
  width: var(--pin)
  height: var(--pin)
  box-sizing: border-box
  margin: 0
  // Not a percentage: that is a share of the stage's width, not of the pin.
  padding: calc(var(--pin) * 0.18)
  transform: translate(-50%, -50%)
  border: var(--bc-ol-thin) solid var(--bc-ink)
  border-radius: 50%
  background: var(--bc-blue)
  color: var(--bc-paper-hi)
  box-shadow: 0 2px 0 rgba(var(--bc-ink-rgb), 0.55)
  cursor: pointer
  touch-action: manipulation
  -webkit-tap-highlight-color: transparent
  transition: transform 120ms ease-out
  // The finger is bigger than the icon.
  &::after
    content: ''
    position: absolute
    inset: -8px
    border-radius: 50%
  > :deep(svg), > :deep(img)
    width: 100%
    height: 100%
  &:hover
    transform: translate(-50%, -50%) scale(1.1)
  &:focus-visible
    outline: 3px solid var(--bc-gold)
    outline-offset: 2px
  &.is-picked
    z-index: 2
    transform: translate(-50%, -50%) scale(1.25)
    box-shadow: 0 0 0 3px var(--bc-paper-hi), 0 0 0 6px var(--bc-ink)
  // A teacher: the class's emblem fills the whole icon, in the class's colour.
  &.has-skill
    padding: 0
    border-color: var(--c)
    background: var(--c)
    // The class's icon is a rounded square, not a disc: the pin and its selection ring follow its corners.
    border-radius: 26%
    > :deep(*)
      width: 100%
      height: 100%
.tmap__pin--quest
  background: var(--bc-gold)
  color: var(--bc-ink)
.tmap__pin--shop
  background: var(--bc-orange)
.tmap__pin--trainer
  background: var(--bc-purple)
.tmap__pin--healer
  background: var(--bc-red)
.tmap__pin--alchemist
  background: var(--bc-green)
.tmap__pin--gambler
  background: var(--bc-gold-deep)
.tmap__hero
  position: absolute
  width: calc(var(--pin) * 0.4)
  height: calc(var(--pin) * 0.4)
  transform: translate(-50%, -50%)
  border: 2px solid var(--bc-ink)
  border-radius: 50%
  background: var(--bc-green)
  box-shadow: 0 0 0 3px var(--bc-paper-hi), 0 0 0 5px var(--bc-ink)
  pointer-events: none
.tmap__who
  display: flex
  align-items: center
  gap: 0.6rem
  margin-bottom: 0.35rem
.tmap__badge
  position: relative
  display: grid
  place-items: center
  flex: none
  width: 2.4rem
  height: 2.4rem
  box-sizing: border-box
  padding: 0.43rem
  border: var(--bc-ol-thin) solid var(--bc-ink)
  border-radius: 50%
  // The kind's own colour (`tmap__pin--*`) fills it.
  color: var(--bc-paper-hi)
  > :deep(svg), > :deep(img)
    width: 100%
    height: 100%
  &.has-skill
    padding: 0
    border-color: var(--c)
    background: var(--c)
    border-radius: 26%
.tmap__badge--sm
  display: inline-grid
  width: 1.5rem
  height: 1.5rem
  margin-right: 0.45rem
  padding: 0.2rem
  vertical-align: middle
.tmap__badge--hero
  background: var(--bc-green)
  box-shadow: 0 0 0 2px var(--bc-paper-hi), 0 0 0 3.5px var(--bc-ink)
  width: 0.9rem
  height: 0.9rem
  margin: 0 0.8rem 0 0.3rem
.tmap__name
  margin: 0
  font-size: 1.1em
  line-height: 1.15
.tmap__role
  margin: 0.1rem 0 0
  font-size: 0.85em
  opacity: 0.8
.tmap__about
  margin: 0.25rem 0 0
.tmap__walk
  margin-top: 0.6rem
.tmap__walk-label
  margin-inline-end: 0.35rem
// Three gold chevrons after the label: this one uses the guiding system (the hero walks there by himself).
.tmap__chevs
  display: inline-flex
  align-items: center
  margin-inline-start: 0.1rem
  // The chevrons sit on the text's baseline, which hangs a little under the capitals' middle: lift them to it (measured on the
  // painted button: they were 2.5 px low at 20 px type).
  position: relative
  top: -0.125em
  i
    width: 0.5em
    height: 0.5em
    margin-inline-end: -0.15em
    border-top: 0.2em solid var(--bc-gold-hi)
    border-right: 0.2em solid var(--bc-gold-hi)
    transform: rotate(45deg) scale(0.85)
    filter: drop-shadow(0 0 0.5px var(--bc-ink)) drop-shadow(0 0.08em 0 var(--bc-ink))
.tmap__about.is-class
  display: flex
  align-items: center
  gap: 0.5rem
.tmap__class
  flex: none
  width: 2.6rem
  // (a percentage would be a share of the card's width, not of the disc)
  padding: 0.36rem
.tmap__hint
  margin: 0 0 0.4rem
.tmap__legend
  display: grid
  gap: 0.3rem
  margin: 0
  padding: 0
  list-style: none
@keyframes tmap-in
  from
    opacity: 0
@media (prefers-reduced-motion: reduce)
  .tmap
    animation: none
  .tmap__pin
    transition: none
</style>
