<template lang="pug">
  //- One short goal, always: what to do next (`game/coach/goal.ts`). A tap
  //- shows the way to it again.
  //- ONE badge for every objective (owner, 2026-12-14: the Undercroft, the siege of the Hollows' gate and the wagon chase each had
  //- a banner of their own make): a set piece's step is said here too, in the same paper, with the icon that fits it.
  button.goal(
    v-if="visible && (goal || piece)"
    type="button"
    :class="[`goal--${kind}`, { 'is-done': flashing, 'is-attn': attn, 'is-dim': dim, 'is-wrap': !!piece, 'is-foe': !!piece?.foe, 'has-face': !!face || !!look }]"
    :aria-label="t('goal.show', { goal: text })"
    :data-goal="piece ? piece.key : kind"
    @click="show($event)"
  )
    //- A new goal (#playtest-weakspots): one ring of light thrown off the chip's middle, once.
    span.goal__glow(v-if="attn" :key="`w${onboard.goalN}`" aria-hidden="true")
    //- "Defeat the Goblin King" (#273): a very small bounce now and then, for as long as it is the goal.
    span.goal__icon(:key="`i${who}`" aria-hidden="true")
      //- Who is to be beaten, where there is a picture of him: the boss's painted head, the Goblin King's portrait.
      img.goal__face(v-if="face" :src="face" alt="" draggable="false")
      Portrait.goal__face(v-else-if="look" :look="look" ring="transparent")
      //- A place to go to: its picture from the world map.
      img.goal__place(v-else-if="placeArt" :src="placeArt" alt="" draggable="false")
      GameIcon(v-else :name="icon")
      //- A goal reached: a tick flashes over the icon as the next one comes in.
      span.goal__tick(v-if="flashing" :key="`t${onboard.goalDoneN}`")
        GameIcon(name="check")
    //- A goal reached: a little burst of sparkles off the chip (roadmap #69).
    span.goal__burst(v-if="flashing" :key="`b${onboard.goalDoneN}`" aria-hidden="true")
      i(v-for="n in 8" :key="n" :style="{ '--k': n }")
    span.goal__text(:key="`g${who}`") {{ text }}
    //- The Leave key, on a keyboard only (a touch screen has the button).
    KeyCap.goal__key(v-if="kind === 'accompany' && !touch" code="KeyL")
    //- The siege's two towers: standing (stone, battlements, a slit and a banner), or rubble with a tick once fallen.
    span.goal__towers(v-if="piece && piece.towers !== undefined" :key="`t${piece.towers}`" :aria-label="t('assault.towers', { n: piece.towers, total: 2 })" data-goal-towers)
      span.goal__tower(v-for="q in 2" :key="q" :class="{ 'is-down': q <= piece.towers }")
        svg(v-if="q > piece.towers" viewBox="0 0 24 30" aria-hidden="true")
          path.tw-flag(d="M12 1v6M12 1.5l5 1.8-5 1.8")
          path.tw-stone(d="M5 10h2.6V7.6h2.6V10h3.6V7.6h2.6V10H19v4l-1.2 1.4V27H6.2V15.4L5 14z")
          path.tw-slit(d="M11 15h2v4.5h-2z")
          path.tw-door(d="M9.4 27v-3.4a2.6 2.6 0 0 1 5.2 0V27z")
        svg(v-else viewBox="0 0 24 30" aria-hidden="true")
          path.tw-stone(d="M2 27l3-6 4 1.4 2.6-4.2 3.6 2.6 3-3.4 4.4 4.2 1.4 5.4z")
          path.tw-stone(d="M7 21l2.4-3.2 3 .8")
          circle.tw-badge(cx="17.5" cy="8" r="6")
          path.tw-tick(d="M14.4 8l2.2 2.3 3.6-4.4")
    span.goal__count(v-else-if="count" :key="`c${count}`" data-goal-count) {{ count }}
</template>

<script setup lang="ts">
/**
 * ─── The goal tracker (roadmap #2) ───────────────────────────────────────────
 *
 * A parchment chip under the place's name: an icon, one short goal, and its
 * progress when it has one ("Clear the Sunford Plains 1/3"). It pops when the
 * goal changes and flashes a tick when one is reached. Tapping it (clicking
 * it) brings back the pointer to the goal: the walk up the road, the way to a
 * trainer, the ring on the hero sheet or the map button.
 *
 * It steps aside for conversations, windows, ads and the result screen, and
 * it is for everybody: a returning player sees it too (but no lessons).
 */
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { LANDMARK_ART } from '@/game/assets/overrides'
import { flow, askLeave, rescueTeachers, travel, walkToObjective } from '@/game/flow'
import { onboard } from '@/game/coach/state'
import { pointToGoal } from '@/game/coach/onboarding'
import type { GoalId } from '@/game/coach/goal'
import type { NodeId } from '@/game/data/zones'
import { isAdShowing } from '@/use/useGamePause'
import { sfx } from '@/game/audio/sfx'
import GameIcon from '@/components/icons/GameIcon.vue'
import type { GameIconName } from '@/components/icons/iconNames'
import KeyCap from '@/components/glyphs/KeyCap.vue'
import { hud } from '@/game/state/hud'
import { assaultHud } from '@/game/state/assaultHud'
import { underHud } from '@/game/state/underHud'
import { STASH_CHESTS } from '@/game/sim/undercroft'
import { bossHeadSrc } from '@/game/assets/bossHeads'
import Portrait from '@/components/art/Portrait.vue'

const props = defineProps<{
  /** The badge at the top of a level ("Quest UI is blocking the view", players on phones): it shows at full strength for
   *  `BRIGHT_MS`, then fades to 0.3 for `DIM_MS`, and so on. A new goal, a goal reached, a count that moves on, or the chip
   *  coming back after a window brings it back to full strength at once; so does a hover or keyboard focus. */
  breathe?: boolean
  /** A picture of it for `PaintWarm.vue`: drawn with stand-in content, whatever the game is at. */
  sample?: boolean
}>()

const { t } = useI18n()

const BRIGHT_MS = 3000
const DIM_MS = 12000

const ICON: Record<GoalId, GameIconName> = {
  dummy: 'sword', chest: 'chest', thief: 'chest', clear: 'sword', boss: 'skull', rescue: 'unlock', campLesson: 'book', choice: 'map', exit: 'forward', accompany: 'forward', wave: 'trophy', fight: 'sword', escort: 'shield',
  trainer: 'chat', learn: 'book', points: 'plus', leave: 'map', travel: 'map', decide: 'chat', explore: 'map', mara: 'chat', smith: 'chat', king: 'skull'
}

/** Goals that are done on one of the hero's sheets: the tap opens it. */
const GOAL_PANEL: Partial<Record<GoalId, 'character' | 'skills'>> = { points: 'character', learn: 'skills' }

const goal = computed(() => (props.sample ? { id: 'chest' as GoalId, n: 1, of: 3 } as NonNullable<typeof onboard.goal> : onboard.goal))
const touch = computed(() => hud.device !== 'mouse')
const placeArt = computed(() => (!piece.value && goal.value && (goal.value.id === 'travel' || goal.value.id === 'leave') ? LANDMARK_ART.get(goal.value.place ?? '') ?? '' : ''))
/** Which goal it is (its progress aside): a new one pops in, a count only bumps. */
const who = computed(() => (piece.value ? piece.value.key : goal.value ? `${goal.value.id}|${goal.value.place ?? ''}|${goal.value.foe ?? ''}|${goal.value.prisoners ?? ''}` : ''))
// After a win the Leave button (with its chest count) is the goal on screen
// itself: the chip steps aside rather than stand beside it.
// A zone's "clear" goal is the zone badge's own count: the chip steps aside for it too.
// (#playtest-weakspots #3: the chip always names the next step, the clearing too: "Beat the next goblin camp", the count on the badge.)
// #268: the chip says "Leave the area" too (a playtester missed the button alone), and a tap walks him to the way out's light.
const visible = computed(() => props.sample || !flow.talk && !flow.modal && !flow.loading && !isAdShowing.value && !(!piece.value && goal.value?.id === 'boss' && !!hud.bossKey) && !pieceHides.value && !hud.riseOn && !inFight.value)
/** He is in the very fight the badge names: nothing over it (owner, 2026-12-29). A set piece's step and a walk stay. */
const FIGHT_GOALS: ReadonlySet<string> = new Set(['clear', 'boss', 'king', 'fight', 'leave'])
const inFight = computed(() => hud.atCamp && flow.screen === 'zone' && !piece.value && FIGHT_GOALS.has(goal.value?.id ?? ''))

/**
 * A set piece's own step (#playtest-weakspots round 2 #1: the chip said "Beat the next goblin camp" with a 0/0 in the Undercroft and
 * at the siege). It used to be said on a banner of the set piece's own make, dark where the chip is paper; now the chip says it
 * (owner, 2026-12-14: one badge for every objective, with the icon that fits): the siege's step with its two towers, and the
 * Undercroft's until the Bore Mole's arena, where the zone's own goal names the boss and then the way out.
 */
interface Piece {
  /** Which step (a new one pops in; `data-goal`). */
  key: string
  text: string
  icon: GameIconName
  /** "1/3". */
  count?: string
  /** The siege: towers down, of two (drawn, in place of a count). */
  towers?: number
  /** Enemies to beat: the icon's disc is red, like a boss's. */
  foe?: boolean
}
const UNDER_ICON: Record<string, GameIconName> = { corridor: 'flame', ride: 'steering', rails: 'forward', cart: 'steering', stash: 'chest', stashDone: 'forward', thieves: 'sword' }
const piece = computed<Piece | null>(() => {
  if (assaultHud.active) {
    if (assaultHud.phase === 'panorama') return null
    if (assaultHud.phase === 'breach') return { key: 'assault.breach', text: t('assault.breach'), icon: 'forward' }
    if (assaultHud.sally) return { key: 'assault.sally', text: t('assault.sally', { n: assaultHud.foes }), icon: 'shield', foe: true }
    return { key: 'assault.goal', text: t('assault.goal'), icon: 'sword', towers: 2 - assaultHud.towers }
  }
  if (underHud.active && underHud.phase !== 'warden' && underHud.phase !== 'done') {
    const n = Math.min(underHud.chests, STASH_CHESTS)
    // The waiting train asks him aboard; once he has walked on down the rails without it, the line follows him (owner, 2026-12-14:
    // on foot the goal stood at "Climb into the front cart" to the end).
    const k = underHud.thieves ? 'thieves' : underHud.station && !underHud.riding ? (underHud.afoot ? 'rails' : 'ride') : underHud.phase === 'stash' && n >= STASH_CHESTS ? 'stashDone' : underHud.phase
    return { key: `under.${k}`, text: t(`under.goal.${k}`, { n }), icon: UNDER_ICON[k] ?? 'forward', count: k === 'stash' ? `${n}/${STASH_CHESTS}` : undefined, foe: k === 'thieves' }
  }
  return null
})
const rideSaid = ref(false)
/** No badge at all: the siege's opening film, and the hop lesson's stop (its own line stands in the middle of the picture). */
const pieceHides = computed(() => (assaultHud.active && assaultHud.phase === 'panorama') || (underHud.active && underHud.hopStop) || (underHud.active && underHud.aboard && rideSaid.value))
/**
 * On the Undercroft's train the badge says its piece ("Hold on! Lean left or right …", three lines) and then leaves the picture to
 * the rails ahead until the train stops (owner, 2026-12-15: nothing over the way ahead while riding).
 */
const RIDE_SAY_MS = 4500
let rideTimer = 0
watch(() => underHud.active && underHud.riding, (on) => {
  window.clearTimeout(rideTimer)
  rideSaid.value = false
  if (on) rideTimer = window.setTimeout(() => { rideSaid.value = true }, RIDE_SAY_MS)
})
/** The chip's kind, for its class: the goal's id, or `piece`. */
const kind = computed(() => (piece.value ? 'piece' : goal.value?.id ?? ''))
const icon = computed<GameIconName>(() => {
  if (piece.value) return piece.value.icon
  const g = goal.value
  return g ? (g.prisoners === 'rescue' ? 'unlock' : ICON[g.id]) : 'forward'
})
/** The foe a "Beat…" goal names ('' for any other). In the Undercroft the zone's goal is said as the Bore Mole's. */
const foe = computed(() => {
  const g = goal.value
  if (piece.value || !g) return ''
  if (underHud.active) return underHud.phase === 'done' ? '' : 'boreMole'
  return g.id === 'king' ? 'goblinKing' : g.id === 'boss' ? g.foe ?? '' : ''
})
/** His painted head (`public/images/icons/boss-<kind>.webp`), or '' . */
const face = computed(() => (foe.value ? bossHeadSrc(foe.value) : ''))
/** Without a painted head: the Goblin King's portrait (the one his summons shows). Anyone else keeps the glyph. */
const look = computed(() => (!face.value && foe.value === 'goblinKing' ? 'goblinKing' : ''))
/** In a zone the clearing's line is the next camp to beat (its count is the zone badge's own). */
const campLine = computed(() => goal.value?.id === 'clear' && flow.screen === 'zone')

const text = computed(() => {
  if (piece.value) return piece.value.text
  const g = goal.value
  if (!g) return ''
  // The first visit's road names what it is for: the caged teachers (playtest of #261).
  if (g.prisoners) return t(g.prisoners === 'find' ? 'goal.find' : 'goal.rescue')
  if (underHud.active) return underHud.phase === 'done' ? t('goal.exit') : t('goal.boss', { foe: t('enemy.boreMole') })
  if (campLine.value) return t(flow.node === 'hollows' ? 'goal.camp.hollows' : 'goal.camp.any')
  // Out of the cage, the teachers' lessons (their cards come up by themselves): "Learn a skill".
  if (g.id === 'campLesson') return t('goal.learn')
  return t(`goal.${g.id}`, {
    place: g.place ? t(`node.${g.place}.name`) : '',
    who: g.id === 'mara' ? t('npc.elderMara.name') : g.id === 'smith' ? t('npc.sunfordSmith.name') : '',
    foe: g.foe ? t(`enemy.${g.foe}`) : ''
  })
})
/** "1/3", or a lone count ("3" points), or nothing. */
const count = computed(() => {
  if (piece.value) return piece.value.count ?? ''
  const g = goal.value
  if (!g || g.n === undefined || campLine.value) return ''
  return g.of ? `${g.n}/${g.of}` : g.n > 0 ? String(g.n) : ''
})

/** A goal reached: the tick shows for a moment. */
const flashing = ref(!!props.sample)
let timer = 0
watch(() => onboard.goalDoneN, () => {
  // The reward: a soft chime, once per goal (never on a loop), only when the
  // chip itself is on screen to say what was done.
  if (visible.value && goal.value && !piece.value) sfx('uiPoint', 0, 0.55)
  flashing.value = true
  window.clearTimeout(timer)
  timer = window.setTimeout(() => { flashing.value = false }, 900)
})

/**
 * A new goal on the chip (#playtest-weakspots): a very small bounce for two seconds and one glow off its middle, so the eye goes
 * to it. Not for a count that only moves on, and not under a window.
 */
const ATTN_MS = 2000
const attn = ref(!!props.sample)
let attnTimer = 0
watch([() => onboard.goalN, () => piece.value?.key], () => {
  attn.value = false
  window.clearTimeout(attnTimer)
  // (A frame apart, so a goal straight after another starts its bounce over.)
  requestAnimationFrame(() => {
    attn.value = true
    attnTimer = window.setTimeout(() => { attn.value = false }, ATTN_MS)
  })
})

/** The top badge's breathing (`breathe`): bright for BRIGHT_MS, dim for DIM_MS, round again. */
const dim = ref(false)
let breathTimer = 0
const wake = (): void => {
  dim.value = false
  window.clearTimeout(breathTimer)
  if (!props.breathe) return
  breathTimer = window.setTimeout(() => {
    dim.value = true
    breathTimer = window.setTimeout(wake, DIM_MS)
  }, BRIGHT_MS)
}
watch([() => onboard.goalN, () => onboard.goalDoneN, count, () => piece.value?.key, () => piece.value?.towers, () => visible.value && (!!goal.value || !!piece.value)], wake)
onMounted(wake)
onBeforeUnmount(() => { window.clearTimeout(breathTimer); window.clearTimeout(timer); window.clearTimeout(attnTimer); window.clearTimeout(rideTimer) })

const show = (e?: MouseEvent): void => {
  // A click leaves no keyboard focus on the badge: the next key of the game (W, A, S, D) lit its focus ring and kept it lit.
  if (e && e.detail > 0) (e.currentTarget as HTMLElement | null)?.blur()
  sfx('uiClick')
  // A set piece's step is the thing in front of him: the tap only brings the badge back to full strength.
  if (piece.value) { wake(); return }
  // A goal that is a screen ("spend your points") opens that screen: a tap is a
  // yes, where the lesson's pointer alone left the badge looking dead.
  const panel = goal.value ? GOAL_PANEL[goal.value.id] : undefined
  if (panel && !flow.loading && !flow.modal && !flow.talk) {
    flow.modal = panel
    return
  }
  // "Defeat the Goblin King" (#273): straight to the Hollows (their siege first, when it is still to come), no walk on the map.
  if (goal.value?.id === 'king' && (flow.screen === 'town' || flow.screen === 'map') && !flow.loading && !flow.modal && !flow.talk) {
    void travel('hollows')
    return
  }
  // "Leave for …" in a town: the map opens and the hero walks over (without entering).
  if (goal.value?.id === 'leave' && goal.value.place && flow.screen === 'town' && !flow.loading && !flow.modal && !flow.talk) {
    askLeave(goal.value.place as NodeId)
    return
  }
  // On the world map: the goal's place is picked, and the hero walks there by the map's own paths.
  if (flow.screen === 'map' && goal.value?.place && !flow.modal && !flow.talk) {
    flow.mapGoto = goal.value.place as NodeId
    return
  }
  // "Free the caged teachers": the hero walks to the gold key, then to the cage and opens it.
  if (goal.value?.id === 'rescue' && rescueTeachers()) return
  // In a level: the hero walks to the next pack, the boss or the silver key by the path a click would take.
  if ((goal.value?.id === 'clear' || goal.value?.id === 'boss') && walkToObjective(goal.value.id)) return
  // The way out (#268): the hero walks to its light, where he is asked.
  if ((goal.value?.id === 'exit' || goal.value?.id === 'accompany') && walkToObjective('exit')) return
  pointToGoal()
}
</script>

<style scoped lang="sass">
.goal
  position: relative
  display: inline-flex
  align-items: center
  gap: 0.4em
  max-width: min(100%, 22rem)
  min-height: max(28px, calc(clamp(2.2rem, 8.6vmin, 2.6rem) * var(--hud-s, 1)))
  margin: 0
  padding: 0.15em 0.75em 0.15em 0.25em
  border: var(--bc-ol-thin) solid var(--bc-ink)
  border-radius: var(--bc-r-pill)
  background: linear-gradient(180deg, var(--bc-paper-hi) 0, var(--bc-paper-hi) 46%, var(--bc-paper) 46%, var(--bc-paper) 100%)
  box-shadow: var(--bc-drop)
  color: var(--bc-paper-ink)
  font-family: var(--font-ui)
  font-size: max(10px, calc(clamp(0.68rem, 2.9vmin, 0.98rem) * var(--hud-s, 1)))
  line-height: 1.1
  text-align: start
  cursor: pointer
  pointer-events: auto
  -webkit-tap-highlight-color: transparent
  user-select: none
  -webkit-user-select: none
  transition: transform var(--bc-t-release) var(--bc-ease-bounce), opacity 450ms ease, background-color 450ms ease, color 450ms ease
  // Dimmed between its bright spells (the top badge): most of the screen stays clear; a hover or focus brings it back.
  // The same paper chip, a little lighter on the picture: never another design (owner, 2026-12-15: the dark slip with gold words
  // it turned into between its bright spells was "still not the usual objective badge design"). Ink on paper reads on grass and
  // in the dark alike (#playtest-weakspots round 2 #6: at 0.3 the chip vanished; it stays at 0.86).
  &.is-dim
    opacity: 0.86
    box-shadow: none
    &:hover, &:focus-visible
      opacity: 1
  // The tap area is a little larger than the chip (44 px on a phone).
  &::before
    content: ''
    position: absolute
    inset: -6px -0.2rem
  &:active
    transition-duration: var(--bc-t-press)
    transform: scale(0.95)
  &:focus-visible
    outline: 3px solid var(--bc-gold-hi)
    outline-offset: 2px
.goal__icon
  position: relative
  flex: 0 0 auto
  display: grid
  place-items: center
  width: max(20px, calc(clamp(1.7rem, 6.6vmin, 2.05rem) * var(--hud-s, 1)))
  height: max(20px, calc(clamp(1.7rem, 6.6vmin, 2.05rem) * var(--hud-s, 1)))
  border: var(--bc-ol-thin) solid var(--bc-ink)
  border-radius: 50%
  background: linear-gradient(180deg, var(--bc-gold-hi) 0, var(--bc-gold-hi) 46%, var(--bc-gold) 46%, var(--bc-gold) 100%)
  color: var(--bc-ink)
  animation: goal-pop 520ms var(--bc-ease-bounce) both
  > :deep(svg), > :deep(img)
    width: 66%
    height: 66%
.goal--boss .goal__icon, .goal.is-foe .goal__icon
  background: linear-gradient(180deg, var(--bc-red-hi) 0, var(--bc-red-hi) 46%, var(--bc-red) 46%, var(--bc-red) 100%)
  color: var(--bc-text)
// A face in the disc (a boss's painted head, the Goblin King's portrait): it fills the disc, a little larger than a glyph's.
.goal.has-face .goal__icon
  width: max(24px, calc(clamp(1.95rem, 7.6vmin, 2.4rem) * var(--hud-s, 1)))
  height: max(24px, calc(clamp(1.95rem, 7.6vmin, 2.4rem) * var(--hud-s, 1)))
  overflow: hidden
  background: radial-gradient(circle at 50% 30%, var(--bc-red-hi), var(--bc-red-lo))
  > :deep(.goal__face)
    width: 100%
    height: 100%
    object-fit: cover
    box-shadow: none
    background: none
.goal__place
  width: 118%
  height: 118%
  flex: 0 0 auto
  object-fit: contain
// A set piece's step is a sentence, not three words: it wraps (two lines at most on a phone's width), the paper stays a pill's kin.
.goal.is-wrap
  max-width: min(100%, 27rem)
  border-radius: var(--bc-r-lg)
  padding-top: 0.25em
  padding-bottom: 0.25em
  .goal__text
    white-space: normal
    text-overflow: clip
    text-wrap: balance
// The siege's towers: stone on the paper, ink outlines; fallen ones grey rubble under a green tick.
.goal__towers
  flex: 0 0 auto
  display: inline-flex
  align-items: flex-end
  gap: 0.2em
  animation: goal-bump 360ms var(--bc-ease-bounce) both
.goal__tower
  display: block
  width: 1.55em
  height: 1.9em
  svg
    display: block
    width: 100%
    height: 100%
    overflow: visible
    stroke: var(--bc-ink)
    stroke-width: 1.5
    stroke-linejoin: round
    stroke-linecap: round
  .tw-stone
    fill: var(--bc-steel)
  .tw-slit
    fill: var(--bc-ink)
    stroke: none
  .tw-door
    fill: var(--bc-leather)
  .tw-flag
    fill: var(--bc-red)
  .tw-badge
    fill: var(--bc-green)
  .tw-tick
    fill: none
    stroke: var(--bc-white)
    stroke-width: 2.2
  &.is-down .tw-stone
    fill: var(--bc-steel-lo)
.goal--accompany
  max-width: min(100%, 26rem)
  border-radius: var(--bc-r-lg)
// A line too long for its place goes on in a second one, never into three dots (a town's narrow column read "Elder Mara knows the r…").
.goal__text
  min-width: 0
  text-wrap: balance
  overflow-wrap: anywhere
  animation: goal-in 420ms ease-out both
.goal__key
  flex: 0 0 auto
  height: 1.5em
.goal__count
  flex: 0 0 auto
  padding: 0.05em 0.45em
  border: var(--bc-ol-thin) solid var(--bc-ink)
  border-radius: var(--bc-r-pill)
  background: var(--bc-ink)
  color: var(--bc-gold-hi)
  font-size: 0.92em
  animation: goal-bump 360ms var(--bc-ease-bounce) both
// A new goal: a small bounce, four times in two seconds, and one ring of gold light off the middle.
.goal.is-attn
  animation: goal-attn 500ms ease-in-out 4
// The Goblin King (#273): one very small hop every 3.5 s while it is the goal.
.goal.goal--king:not(.is-attn):not(.is-done)
  animation: goal-nudge 3.5s ease-in-out 1s infinite
@keyframes goal-nudge
  0%, 88%, 100%
    transform: translateY(0)
  93%
    transform: translateY(-2px)
.goal__glow
  position: absolute
  left: 50%
  top: 50%
  width: 100%
  height: 100%
  border-radius: var(--bc-r-pill)
  pointer-events: none
  background: radial-gradient(closest-side, rgba(255, 232, 140, 0.7), rgba(255, 210, 74, 0.3) 60%, rgba(255, 210, 74, 0) 100%)
  mix-blend-mode: screen
  transform: translate(-50%, -50%) scale(0.2)
  opacity: 0
  animation: goal-glow-out 900ms ease-out both
@keyframes goal-attn
  0%, 100%
    transform: translateY(0) scale(1)
  40%
    transform: translateY(-3px) scale(1.03)
  70%
    transform: translateY(0) scale(0.995)
@keyframes goal-glow-out
  0%
    opacity: 0.95
    transform: translate(-50%, -50%) scale(0.2)
  100%
    opacity: 0
    transform: translate(-50%, -50%) scale(1.9, 2.6)
// Reached: a green tick over the icon, and a green glow round the chip.
.goal__tick
  position: absolute
  inset: -2px
  display: grid
  place-items: center
  border-radius: 50%
  background: var(--bc-green)
  color: var(--bc-text)
  animation: goal-tick 900ms ease-out both
  :deep(svg), :deep(img)
    width: 70%
    height: 70%
.goal.is-done
  animation: goal-glow 900ms ease-out
// (A goal reached hands over to the next at once: the tick's glow and the new goal's bounce run together.)
.goal.is-done.is-attn
  animation: goal-glow 900ms ease-out, goal-attn 500ms ease-in-out 4
// Eight sparkles thrown off the icon, gold and white.
.goal__burst
  position: absolute
  left: 1.2em
  top: 50%
  width: 0
  height: 0
  pointer-events: none
  i
    position: absolute
    left: -0.2rem
    top: -0.2rem
    width: 0.4rem
    height: 0.4rem
    border-radius: 50%
    background: var(--bc-gold-hi)
    box-shadow: 0 0 0.3rem var(--bc-gold-hi)
    animation: goal-spark 700ms ease-out both
    &:nth-child(even)
      background: var(--bc-text)
@keyframes goal-spark
  0%
    transform: rotate(calc(var(--k) * 45deg)) translateX(0) scale(1)
    opacity: 1
  100%
    transform: rotate(calc(var(--k) * 45deg)) translateX(2.2rem) scale(0.2)
    opacity: 0
@keyframes goal-pop
  0%
    transform: scale(0.2)
  60%
    transform: scale(1.25)
  100%
    transform: scale(1)
@keyframes goal-in
  from
    opacity: 0
    transform: translateY(0.35em)
  to
    opacity: 1
    transform: none
@keyframes goal-bump
  0%
    transform: scale(1)
  40%
    transform: scale(1.3)
  100%
    transform: scale(1)
@keyframes goal-tick
  0%
    opacity: 0
    transform: scale(0.4)
  20%
    opacity: 1
    transform: scale(1.2)
  70%
    opacity: 1
    transform: scale(1)
  100%
    opacity: 0
@keyframes goal-glow
  0%, 100%
    box-shadow: var(--bc-drop)
  30%
    box-shadow: var(--bc-drop), 0 0 0 3px var(--bc-green-hi), 0 0 1rem var(--bc-green-hi)
@media (prefers-reduced-motion: reduce)
  .goal__icon, .goal__text, .goal__count, .goal__towers, .goal__tick, .goal.is-done, .goal.is-attn, .goal.goal--king
    animation: none
  .goal__burst, .goal__glow
    display: none
</style>
