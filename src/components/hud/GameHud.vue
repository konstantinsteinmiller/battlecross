<template lang="pug">
  div.hud(:class="[`hud--${hud.device}`, `hud--${flow.screen}`, { 'hud--talk': flow.talk, 'hud--film': celebrateHud.active || chaseFilm || hud.film, 'hud--aboard': chaseAboard, 'hud--chase': chaseHud.active, 'hud--train': underTrain }]")
    FloatLayer
    //- A level gained: the shield over his head, and what flies from it into his bars.
    LevelUpMoment(v-if="flow.screen === 'zone'")
    //- The townspeople's markers, and the "Talk" prompt on the one in reach.
    NpcPins(v-if="flow.screen === 'town' || flow.screen === 'zone'")
    //- What two chatting townsfolk say as the hero passes them.
    OverheardLayer(v-if="flow.screen === 'town'")
    //- What a boss shouts at the big beats of its fight.
    BossBarkLayer(v-if="flow.screen === 'zone'")
    CoachLayer(v-if="(flow.screen === 'zone' || flow.screen === 'town') && !flow.modal && !flow.talk && !isAnyModalOpen && !celebrateHud.active && !chaseHud.active && !hud.film && !underTrain && !walkIn")
    //- The colosseum's announcement: the wave, the next prize, a milestone (#117).
    ArenaBanner(v-if="flow.screen === 'zone' && flow.node === 'arena' && !flow.modal")
    //- The Goblin King's wanted poster, pinned up in the teachers' camp (#EXT-8).
    WantedPoster(v-if="flow.screen === 'zone'")
    //- The siege (afterplay §8): the gate, the wave, the build phase's defences.
    SiegeHud(v-if="flow.screen === 'zone' && siegeHud.active")
    //- The besieged gate before the Hollows (roadmap #204): the cutscene's bars and skip, the goal, the hints, Skip Siege.
    AssaultHud(v-if="flow.screen === 'zone' && assaultHud.active && !flow.modal")
    //- The wagon chase at the Whispering Woods (roadmap #260): the opening's bars, the bandits and the mule, the bow's mark, the skip, "…later".
    ChaseHud(v-if="flow.screen === 'zone' && chaseHud.active && !flow.modal")
    UndercroftHud(v-if="flow.screen === 'zone' && underHud.active && !flow.modal")
    //- The Hollows' cart run to the King: the Ride button by the waiting cart.
    RideButton(v-if="flow.screen === 'zone' && rideHud.active && !flow.modal")
    //- The celebration after the Goblin King (roadmap #206): the film's bars, title and skip; the game's own HUD steps aside.
    CelebrateHud(v-if="flow.screen === 'zone' && celebrateHud.active && !flow.modal")
    //- The "Open" prompt on the chest in reach.
    ChestPrompt(v-if="flow.screen === 'zone'")
    //- The "Read" prompt on the town square's notice board (#85).
    BoardPrompt(v-if="flow.screen === 'town'")
    div.hud__top
      div.hud__tl
        HeroFrame
        //- Where he is, and how far the clearing has come.
        ZoneBadge(v-if="flow.screen === 'zone' || flow.screen === 'town'")
        //- In a town the next goal ("Leave for …", tap to go) sits above the town map.
        GoalTracker.hud__goal(v-if="flow.screen === 'town' && !flow.talk")
        //- Who keeps what in this town, on one small map (#167).
        TownMinimap(v-if="flow.screen === 'town' && !flow.talk")
        //- Its fullscreen version, with every person on it to tap (#244).
        TownMapFull(v-if="flow.screen === 'town' && townMap.open")
      TopStatus.hud__tc
      div.hud__tr
        //- On the Undercroft's train only the pause stays (owner, 2026-12-15: nothing in the way of the rails ahead).
        HudMenu(pause :help="!underTrain" :mute="!underTrain" @pause="pause" @help="help")
        //- After the finale falls: how the hero goes home, under the pause row on the right
        //- (roadmap #80: out of the field he still explores and fights in).
        LeaveButton(v-if="flow.screen === 'zone'")
    div.hud__bl
      TouchStick
    //- A zone: the skills. A town: the hero's menus.
    div.hud__br(v-if="flow.screen === 'zone'")
      SkillBar
    div.hud__br(v-else)
      MenuButtons(map)
</template>

<script setup lang="ts">
/**
 * The HUD over a zone or a town. Layout only: every corner is its own
 * component. The root never takes a pointer — the gesture surface under it
 * does — and only the buttons opt back in.
 *
 * Corners (the layout the studio's other games use): the hero top-left, the
 * rarely-touched buttons top-right, the stick bottom-left, the actions
 * bottom-right. Nothing overlaps at 320 × 658 or in a phone's landscape.
 *
 * During a conversation (`flow.talk`) the corners step back: the scene and
 * the speech bubbles (`DialogLayer`) have the screen.
 */
import { hud } from '@/game/state/hud'
import { flow } from '@/game/flow'
import { recallHere } from '@/game/coach/onboarding'
import { computed, defineAsyncComponent } from 'vue'
import { SCREEN_CHUNKS } from '@/components/screens/chunks'
import NpcPins from '@/components/dialog/NpcPins.vue'
import BossBarkLayer from './BossBarkLayer.vue'
import HeroFrame from './HeroFrame.vue'
import ZoneBadge from './ZoneBadge.vue'
import TownMinimap from './TownMinimap.vue'
import TownMapFull from './TownMapFull.vue'
import { townMap } from '@/game/state/townMap'
import GoalTracker from './GoalTracker.vue'
import TopStatus from './TopStatus.vue'
import HudMenu from './HudMenu.vue'
import SkillBar from './SkillBar.vue'
import TouchStick from './TouchStick.vue'
import FloatLayer from './FloatLayer.vue'
import LevelUpMoment from './LevelUpMoment.vue'
import CoachLayer from './CoachLayer.vue'
import { isAnyModalOpen } from '@/use/useModalState'
// Town-only, and it reads the town's life: a chunk of its own (roadmap #142).
const OverheardLayer = defineAsyncComponent(SCREEN_CHUNKS.overheard)
import ChestPrompt from './ChestPrompt.vue'
import ArenaBanner from './ArenaBanner.vue'
import WantedPoster from './WantedPoster.vue'
import SiegeHud from './SiegeHud.vue'
import AssaultHud from './AssaultHud.vue'
import ChaseHud from './ChaseHud.vue'
import { chaseHud } from '@/game/state/chaseHud'
import UndercroftHud from './UndercroftHud.vue'
import RideButton from './RideButton.vue'
import { rideHud } from '@/game/state/rideHud'
import { underHud } from '@/game/state/underHud'
import CelebrateHud from './CelebrateHud.vue'
import { celebrateHud } from '@/game/state/celebrateHud'
import { assaultHud } from '@/game/state/assaultHud'
import { siegeHud } from '@/game/state/siegeHud'
import BoardPrompt from './BoardPrompt.vue'
import LeaveButton from './LeaveButton.vue'
import MenuButtons from './MenuButtons.vue'

defineEmits<{ (e: 'options'): void }>()

/** The wagon chase's opening and ending are film; between them, aboard, only the bow is in play (on foot the HUD is back). */
const chaseFilm = computed(() => chaseHud.active && chaseHud.phase !== 'play')
const chaseAboard = computed(() => chaseHud.active && chaseHud.phase === 'play' && !chaseHud.foot)
/** In the Undercroft's cart, from the climb in to the stop: the skills, the roll and the flasks step aside (the hop has its own button). */
const underTrain = computed(() => flow.screen === 'zone' && underHud.active && underHud.aboard)
/** The siege won: he walks into the cave by himself (owner, 2026-12-15), so the coach's "move" and "click" have nothing to teach. */
const walkIn = computed(() => flow.screen === 'zone' && assaultHud.active && assaultHud.phase === 'breach')
const pause = (): void => { if (!flow.modal && !flow.loading) flow.modal = 'pause' }
/** "?": the lessons of where the player is come back (a fight's controls; a
 *  town's talking, trading and learning), and the controls page opens. */
const help = (): void => {
  recallHere()
  if (!flow.modal && !flow.loading) flow.modal = 'help'
}
</script>

<style scoped lang="sass">
.hud
  --pad: calc(clamp(0.5rem, 2.2vmin, 1rem) * var(--hud-s, 1))
  position: absolute
  inset: 0
  pointer-events: none
  font-family: var(--font-ui)
  user-select: none
  -webkit-user-select: none
.hud__top
  position: absolute
  top: calc(env(safe-area-inset-top, 0px) + var(--pad))
  left: calc(env(safe-area-inset-left, 0px) + var(--pad))
  right: calc(env(safe-area-inset-right, 0px) + var(--pad))
  display: grid
  grid-template-columns: auto minmax(0, 1fr) auto
  grid-template-areas: "tl tc tr"
  align-items: start
  gap: calc(clamp(0.3rem, 1.4vmin, 0.8rem) * var(--hud-s, 1))
.hud__tl
  grid-area: tl
  position: relative
.hud__goal
  margin-top: calc(clamp(0.2rem, 1vmin, 0.5rem) * var(--hud-s, 1))
  max-width: calc(clamp(98px, 30vmin, 188px) + 4rem)
.hud__tc
  grid-area: tc
  padding-top: 0.15rem
.hud__tr
  grid-area: tr
  position: relative
  display: flex
  flex-direction: column
  align-items: flex-end
// A narrow screen has no room between the corners: the status drops a row.
@media (max-aspect-ratio: 1/1)
  .hud__top
    grid-template-areas: "tl . tr" "tc tc tc"
  .hud__tc
    padding-top: 0
.hud__bl, .hud__br
  position: absolute
  bottom: calc(env(safe-area-inset-bottom, 0px) + var(--pad) + calc(clamp(0.4rem, 3vmin, 1.4rem) * var(--hud-s, 1)))
.hud__bl
  left: calc(env(safe-area-inset-left, 0px) + var(--pad) + calc(clamp(0.3rem, 2.4vmin, 1.4rem) * var(--hud-s, 1)))
.hud__br
  right: calc(env(safe-area-inset-right, 0px) + var(--pad) + calc(clamp(0.1rem, 1.2vmin, 0.8rem) * var(--hud-s, 1)))
// Mouse and keys: the skills sit bottom centre, in key order.
.hud--mouse.hud--zone .hud__br
  right: auto
  left: 50%
  transform: translateX(-50%)
// A phone's town menu is two by two, so the stick keeps its corner.
.hud--touch.hud--town .hud__br :deep(.menu-buttons)
  display: grid
  grid-template-columns: repeat(2, auto)
// A conversation: the corners fade out and take no input until it is over.
.hud__top, .hud__bl, .hud__br
  transition: opacity 220ms ease-out, visibility 0s
// The film after the Goblin King (#206): the corners step aside the same way.
// The wagon chase (#260): its opening and its ending are film (above); aboard, the bow is the only weapon, so the skills, the
// stick and the goal step aside, and the place's camp count means nothing in it.
.hud--aboard
  .hud__bl, .hud__br
    opacity: 0
    visibility: hidden
    :deep(*)
      pointer-events: none !important
// The Undercroft's train (owner, 2026-12-15): the skills, the roll and the flasks are no use in the cart and stood over the rails;
// the stick stays (it leans the cart on a touch screen), and so does the hop's own button (`UndercroftHud.vue`).
.hud--train
  .hud__br
    opacity: 0
    visibility: hidden
    :deep(*)
      pointer-events: none !important
// The goal chip ("beat the next camp") and the camp count mean nothing in the chase, on the wagon or on foot.
.hud--chase
  .hud__tc, :deep(.zone__progress)
    display: none
.hud--talk, .hud--film
  .hud__top, .hud__bl, .hud__br
    opacity: 0
    visibility: hidden
    transition: opacity 220ms ease-out, visibility 0s 220ms
    :deep(*)
      pointer-events: none !important
</style>
