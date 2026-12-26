<template lang="pug">
  //- The game's own window (title ribbon, rim, the shared close button): it sits above the HUD and the lessons' marks stay off it.
  FModal(:model-value="true" :title="title" surface="parchment" tone="blue" wide data-town-map @update:model-value="onClose")
    div.tmap
      div.tmap__panel
        div.tmap__body
          div.tmap__stage(:style="{ '--aspect': aspect }")
            canvas.tmap__map(ref="canvasEl" aria-hidden="true")
            TownPin.tmap__out(v-for="(e, i) in ways" :key="`out${i}`" kind="exit" :turn="e.turn" :goal="goal === 'out'" :style="{ left: `${e.x}%`, top: `${e.y}%` }" :title="t('townmap.out')" aria-hidden="true")
            button.tmap__pin(
              v-for="d in dots"
              :key="d.id"
              type="button"
              :class="{ 'is-picked': townMap.pick === d.id }"
              :style="{ left: `${d.x}%`, top: `${d.y}%` }"
              :aria-label="t(`npc.${d.id}.name`) + ', ' + label(d)"
              :aria-pressed="townMap.pick === d.id"
              :data-pin="d.id"
              @click="pick(d.id)"
            )
              TownPin(:kind="d.kind" :icon="d.icon" :cls="d.cls" :goal="goal === d.id")
            TownPin.tmap__hero(v-if="hero" kind="hero" :style="{ left: `${hero.x}%`, top: `${hero.y}%`, rotate: `${hero.turn}rad` }" :title="t('townmap.you')" aria-hidden="true")
          aside.tmap__card(aria-live="polite")
            //- A person: who, what they do, and what they offer.
            template(v-if="sel")
              div.tmap__who
                span.tmap__badge(aria-hidden="true")
                  TownPin(:kind="sel.kind" :icon="sel.icon" :cls="sel.cls")
                div
                  h3.tmap__name(data-pick-name) {{ t(`npc.${sel.id}.name`) }}
                  p.tmap__role(data-pick-role) {{ roleLabel(sel) }}
              p.tmap__about(v-for="(line, i) in aboutLines(sel)" :key="i") {{ line }}
              //- The map closes and the hero walks there by himself (the guiding system: three gold chevrons).
              FButton.tmap__walk(type="success" size="md" data-walk @click="walkThere(sel.id)")
                span.tmap__walk-label {{ t('townmap.walk') }}
                span.tmap__chevs(aria-hidden="true")
                  i
                  i
                  i
            //- Nobody picked: how to read the map. A tap on a line picks its person, as a tap on the map does.
            template(v-else)
              p.tmap__hint {{ t('townmap.hint') }}
              ul.tmap__legend
                li(v-for="k in legend" :key="k.id")
                  button.tmap__key(type="button" :data-key="k.id" @click="pick(k.id)")
                    span.tmap__badge.tmap__badge--sm(aria-hidden="true")
                      TownPin(:kind="k.kind" :icon="k.icon" :cls="k.cls")
                    span {{ k.label }}
                li.tmap__key
                  span.tmap__badge.tmap__badge--sm(aria-hidden="true")
                    TownPin(kind="hero")
                  span {{ t('townmap.you') }}
                li.tmap__key(v-if="ways.length")
                  span.tmap__badge.tmap__badge--sm(aria-hidden="true")
                    TownPin(kind="exit" :turn="ways[0].turn")
                  span {{ t('townmap.out') }}
</template>

<script setup lang="ts">
/**
 * ─── The town's fullscreen map (roadmap #244) ───────────────────────────────
 *
 * Opened from the small map's corner (or a tap on it): the whole town at the
 * size of the screen, seen from above as it is (#292), with the trader, gambler, alchemist, smith, healer and
 * every class teacher on it as an icon you can tap. A tap shows who it is and
 * what they do: the class a teacher teaches, what a trader sells, the game a
 * gambler plays. It is a modal like the screens (`acquireModalOpen`: the town
 * stands still behind it; Esc or a tap outside closes it), and goes when the
 * hero leaves the town.
 */
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { flow, walkToNpc } from '@/game/flow'
import { currentZone } from '@/game/boot'
import { app } from '@/game/engine/app'
import { framePoint, townFrame } from '@/game/gfx/townPicture'
import { onboard } from '@/game/coach/state'
import { seek } from '@/game/coach/seek'
import { sfx } from '@/game/audio/sfx'
import { acquireModalOpen } from '@/use/useModalState'
import { closeTownMap, townMap, townShot } from '@/game/state/townMap'
import TownPin from './TownPin.vue'
import FModal from '@/components/molecules/FModal.vue'
import FButton from '@/components/atoms/FButton.vue'
import { goalMark, paintTown, townDots, townWaysOut, type Dot } from './townMapPaint'

const { t, te } = useI18n()

const zone = currentZone()
const dots = computed<Dot[]>(() => townDots(zone))
const canvasEl = ref<HTMLCanvasElement | null>(null)

const ways = townWaysOut(zone)
const goal = computed(() => goalMark(zone, onboard.goal, seek.npc))

const frame = zone ? townFrame(zone.plan) : null
/** Width over height of the town, for the stage's box. */
const aspect = frame ? frame.w / frame.d : 1
const heroUnit = zone?.sim.hero?.unit
/** Where the hero stands and faces (a heading of 0 looks south, down the map). */
const hero = frame && heroUnit ? { ...framePoint(frame, heroUnit.x, heroUnit.z), turn: Math.PI - heroUnit.facing } : null

const title = computed(() => (flow.node && te(`node.${flow.node}.name`) ? t(`node.${flow.node}.name`) : t('townmap.title')))

const sel = computed(() => dots.value.find(d => d.id === townMap.pick) ?? null)
const pick = (id: string): void => {
  sfx('uiClick')
  townMap.pick = townMap.pick === id ? '' : id
}

/** What kind of person: a smith is a trader who keeps a forge. */
const roleKey = (d: Dot): string => (d.kind === 'shop' && d.def.job === 'smith' ? 'smith' : d.kind)
const roleLabel = (d: Dot): string => t(`townmap.role.${roleKey(d)}`)
/** What a marker stands for in a word: a teacher's class, else the person's trade. */
const label = (d: Dot): string => (d.cls ? t(`class.${d.cls}.name`) : roleLabel(d))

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

/** What each marker on this town's map means, once each: the teachers by their class, everyone else by their trade. */
const legend = computed(() => {
  const seen = new Map<string, Dot & { label: string }>()
  for (const d of dots.value) {
    const key = d.cls ?? roleKey(d)
    if (!seen.has(key)) seen.set(key, { ...d, label: label(d) })
  }
  return [...seen.values()].sort((a, b) => Number(!!a.cls) - Number(!!b.cls))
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
// (The town stands still behind the map: one frame of it takes a new picture where the window now asks for a bigger one.)
const onResize = (): void => { clearTimeout(repaint); repaint = window.setTimeout(() => { app.renderOnce(); paint() }, 120) }
watch(() => townShot.canvas, (cv) => { if (cv) paint() })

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
  // It takes the room the map leaves beside it: two columns of the key, and the walk button in full.
  .tmap__card
    flex: 1 1 15rem
    width: auto
    min-width: 15rem
    max-width: 24rem
    max-height: calc(100vh - 9rem)
// (Two classes: the marker's own style fills its box.)
.tmap .tmap__pin, .tmap .tmap__out, .tmap .tmap__hero
  position: absolute
  width: var(--pin)
  height: var(--pin)
  transform: translate(-50%, -50%)
.tmap__pin
  display: block
  box-sizing: border-box
  margin: 0
  padding: 0
  border: 0
  border-radius: 50%
  background: none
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
  &:focus-visible
    outline: 3px solid var(--bc-gold)
    outline-offset: 4px
.tmap .tmap__pin:hover
  transform: translate(-50%, -50%) scale(1.1)
.tmap .tmap__pin.is-picked
  z-index: 2
  --pin-key: 5px
  transform: translate(-50%, -50%) scale(1.25)
.tmap .tmap__out
  width: calc(var(--pin) * 0.7)
  height: calc(var(--pin) * 0.7)
.tmap .tmap__hero
  width: calc(var(--pin) * 0.9)
  height: calc(var(--pin) * 0.9)
  pointer-events: none
.tmap__who
  display: flex
  align-items: center
  gap: 0.6rem
  margin-bottom: 0.35rem
.tmap__badge
  position: relative
  display: block
  flex: none
  width: 2.6rem
  height: 2.6rem
.tmap__badge--sm
  width: 1.55rem
  height: 1.55rem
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
.tmap__hint
  margin: 0 0 0.4rem
// As many columns as the words leave room for: a town with six teachers stays on one card.
.tmap__legend
  display: grid
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 8.4rem), 1fr))
  gap: 0.1rem 0.5rem
  margin: 0
  padding: 0
  list-style: none
.tmap__key
  display: flex
  align-items: center
  gap: 0.5rem
  box-sizing: border-box
  width: 100%
  min-height: 2.1rem
  margin: 0
  padding: 0 0.2rem
  border: 0
  border-radius: var(--bc-r-sm, 6px)
  background: none
  color: inherit
  font: inherit
  line-height: 1.15
  text-align: start
button.tmap__key
  cursor: pointer
  touch-action: manipulation
  &:hover
    background: rgba(var(--bc-ink-rgb), 0.1)
  &:focus-visible
    outline: 2px solid var(--bc-gold-deep)
@keyframes tmap-in
  from
    opacity: 0
@media (prefers-reduced-motion: reduce)
  .tmap
    animation: none
  .tmap__pin
    transition: none
</style>
