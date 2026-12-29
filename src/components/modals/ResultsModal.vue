<template lang="pug">
  FModal.results-modal(:model-value="true" :title="t(`results.${r ? r.outcome : 'victory'}`)" :is-closable="false" surface="parchment" :tone="tone")
    div.results(v-if="r" :class="`results--${r.outcome}`")
      div.results__top
        //- No place name and no "First clear!" (owner, #results): the player knows where he was, and a first clear tells a first-timer nothing.
        p.results__place(v-if="r.siege" data-siege-result) {{ t('siege.result.tier', { tier: t(`siege.tier.${r.siege.tier}`) }) }}
        //- The siege (afterplay §8): the waves held, the Marks kept, the Demonglass, the milestones.
        template(v-if="r.siege")
          p.results__first {{ t('siege.result.waves', { n: r.siege.waves, total: SIEGE_WAVES }) }}
          p.results__place {{ t('siege.result.marks', { banked: r.siege.banked, earned: r.siege.earned }) }}
          p.results__place(v-if="r.siege.glass") {{ t('siege.result.glass', { n: r.siege.glass }) }}
          p.results__first(v-for="m in r.siege.milestones" :key="m" data-siege-milestone) {{ t(`siege.milestone.${m}`) }}
        //- The way on, above the numbers (#178): a landscape phone scrolls the rest away.
        p.results__next(v-if="nextStop" data-next-step)
          img.results__next-place(v-if="LANDMARK_ART.get(nextStop.id)" :src="LANDMARK_ART.get(nextStop.id)" alt="" draggable="false")
          span {{ t(nextStop.town ? 'results.nextTown' : 'results.next', { place: t(`node.${nextStop.id}.name`) }) }}
          GameIcon.results__next-icon(name="forward")
        p.results__also(v-if="nextStop && nextStop.also" data-next-also) {{ t('results.nextTown', { place: t(`node.${nextStop.also}.name`) }) }}
        p.results__first(v-if="r.node === 'arena'" data-ladder-result)
          | {{ t('results.waves', { n: r.waves }) }}
          span.results__best(v-if="r.arenaNewBest") {{ t('results.newBest') }}
        p.results__place(v-if="r.node === 'arena' && r.arenaWeek") {{ t('ladder.weekBest', { n: r.arenaWeek }) }}
        div.results__levelup(v-if="r.levelAfter > r.levelBefore")
          span.results__level {{ t('results.levelUp', { n: r.levelAfter }) }}
          span.results__points {{ t('results.points', { n: (r.levelAfter - r.levelBefore) * POINTS_PER_LEVEL }) }}
        //- Where this hero stands among everyone's: nothing at all on a build
        //- without a board, or before a placing can be stated as a number.
        RankBadge.results__rank(:score="lifetimeXp()")
        //- (Over the loot: under it the advice was cut off by the buttons.)
        p.results__tip(v-if="r.outcome === 'defeat'") {{ t('results.tip') }}
      div.results__take
        //- Triple the purse (#19): one rewarded video, the gold ×3 in total.
        FButton.results__purse(
          v-if="purseOffered(r)"
          :label="t('purse.offer', { n: fmt(r.gold * 2) })"
          type="warning"
          :size="compact ? 'sm' : 'md'"
          :icon="rewardIsVideo ? 'video' : 'coin'"
          :is-disabled="adInFlight"
          @click="takePurse"
        )
        ul.results__loot(v-if="r.items.length")
          li.loot(v-for="(it, i) in r.items" :key="i" :class="{ 'is-open': inspected === i && it.added }" :style="{ '--tier': TIER_COLOR[ITEM_BY_ID[it.id] ? ITEM_BY_ID[it.id].tier : 1], animationDelay: `${i * 90}ms` }")
            //- Open or shut, the slip keeps its icon, name and buttons in one row (it saves height); the card below gives what the piece does.
            span.loot__icon
              ItemIcon(:id="it.id")
            span.loot__name {{ t(`item.${it.id}.name`) }}
            span.loot__up(v-if="it.added && !equippedIn(it.id) && beatsWorn(it.id)" :aria-label="t('results.better')")
              GameIcon(name="up")
            span.loot__dup(v-if="!it.added")
              IconCoin.results__coin
              | +{{ fmt(it.gold) }}
            //- A new piece goes on from here: the bag's own rule (`equipItem`).
            span.loot__act(v-else)
              span.loot__done(v-if="equippedIn(it.id)")
                span.loot__tick
                  GameIcon(name="check")
                | {{ t('results.equipped') }}
              //- The card, enlarged, with every change against the worn piece (the equipment page's own card).
              FButton(
                :label="t('results.inspect')"
                type="secondary"
                size="sm"
                data-inspect
                @click="inspected = inspected === i ? -1 : i"
              )
              FButton(
                v-if="!equippedIn(it.id)"
                :label="t('bag.equip')"
                type="success"
                size="sm"
                :is-disabled="!canEquip(it.id)"
                @click="wear(it.id)"
              )
            div.loot__card(v-if="inspected === i && it.added" data-inspect-card)
              ItemCard(:id="it.id" flat headless :against="equippedIn(it.id) ? null : wornAgainst(it.id)")
        //- (No "New on the map: …" line (owner): the map shows its new places itself.)
        FButton.results__spend(v-if="profile.hero.points > 0" :label="t('results.spend', { n: profile.hero.points })" type="warning" :size="compact ? 'sm' : 'md'" icon="up" data-spend-points @click="openCharacter")
      //- The numbers, folded away until asked for (owner, #results): a player who wants them opens them.
      button.results__toggle(
        type="button"
        :aria-expanded="statsOpen"
        aria-controls="results-stats"
        data-stats-toggle
        @click="statsOpen = !statsOpen"
      )
        span {{ t('results.details') }}
        GameIcon.results__chev(name="down" :class="{ 'is-open': statsOpen }")
      dl#results-stats.results__stats(v-show="statsOpen")
        div
          dt {{ t('results.xp') }}
          dd.xp +{{ fmt(r.xp) }}
        div
          dt {{ t('results.gold') }}
          dd.gold(:class="{ 'is-tripled': r.tripled }")
            IconCoin.results__coin
            | +{{ fmt(r.tripled ? r.gold * 3 : r.gold) }}
            span.results__x3(v-if="r.tripled") ×3
        //- A careful clear (#113): the bonus beside what the visit earned.
        div(v-if="r.careful" data-careful)
          dt {{ t('results.careful', { mult: r.careful.mult }) }}
          dd.careful
            span.xp +{{ fmt(r.careful.xp) }}
            span.gold
              IconCoin.results__coin
              | +{{ fmt(r.careful.gold) }}
        div(v-if="r.goldLost > 0")
          dt {{ t('results.lost') }}
          dd.lost
            IconCoin.results__coin
            | -{{ fmt(r.goldLost) }}
        div
          dt {{ t('results.kills') }}
          dd {{ fmt(r.kills) }}
        div(v-if="r.chests")
          dt {{ t('results.chests') }}
          dd {{ r.chests.opened }} / {{ r.chests.total }}
        //- Zone mastery (roadmap #70): the bosses this visit beat, the share
        //- of bosses and chests it took, and whether that beat the zone's best.
        div(v-if="r.mastery && r.mastery.bossesTotal" data-mastery-bosses)
          dt {{ t('results.bosses') }}
          dd {{ r.mastery.bosses }} / {{ r.mastery.bossesTotal }}
            //- The rest stand on the side paths (#playtest-weakspots round 2 #12: "Bosses 1/3" with no word on where the other two were).
            span.results__more(v-if="r.mastery.bosses < r.mastery.bossesTotal") {{ t('results.bossesMore', { n: r.mastery.bossesTotal - r.mastery.bosses }) }}
        div(v-if="r.mastery" data-mastery)
          dt {{ t('results.mastery') }}
          dd.mastery
            | {{ t('results.masteryPct', { n: r.mastery.pct }) }}
            span.results__best(v-if="r.mastery.pct > r.mastery.bestBefore") {{ t('results.newBest') }}
        div
          dt {{ t('results.time') }}
          dd {{ clock(r.seconds) }}
    template(#footer)
      //- Fallen at the zone's final boss (#playtest-weakspots #2): another go at the boss, from its door, with its head on the button.
      FButton(v-if="r && r.outcome === 'defeat' && r.bossRetry" type="secondary" :size="compact ? 'sm' : 'md'" :is-disabled="adInFlight" data-retry-boss @click="retryBoss")
        span.results__boss
          span {{ t('results.retryBoss') }}
          img.results__head(v-if="bossHead" :src="bossHead" alt="" aria-hidden="true" draggable="false")
          GameIcon.results__head(v-else name="skull")
      FButton(v-else-if="r && r.outcome !== 'victory'" :label="t('results.retry')" type="secondary" :size="compact ? 'sm' : 'md'" icon="replay" :place="r.node" :is-disabled="adInFlight" @click="retryVisit")
      FButton(v-if="r && r.outcome === 'defeat' && trainerWorthVisit()" :label="t('results.trainer')" type="secondary" :size="compact ? 'sm' : 'md'" icon="book" place="sunford" :is-disabled="adInFlight" data-visit-trainer @click="visitTrainer")
      FButton(:label="t('ui.continue')" type="success" :size="compact ? 'sm' : 'md'" icon="skip-forward" attention :is-disabled="adInFlight" @click="leaveResults")
</template>

<script setup lang="ts">
/**
 * The end of a visit. Everything is already banked and saved when this opens;
 * Continue closes it FIRST and only then lets an interstitial play (see
 * `flow.leaveResults`), so an ad never sits on top of the result.
 */
import { computed, onMounted, ref } from 'vue'
import ItemCard from '@/components/game/ItemCard.vue'
import { wornAgainst } from '@/components/game/heroSheet'
import { useI18n } from 'vue-i18n'
import { ITEM_BY_ID, TIER_COLOR } from '@/game/data/items'
import { POINTS_PER_LEVEL } from '@/game/data/attributes'
import { SIEGE_WAVES } from '@/game/data/siege'
import { flow, leaveResults, openCharacter, purseOffered, retryBoss, retryVisit, trainerWorthVisit, triplePurse, visitTrainer } from '@/game/flow'
import { bossHeadSrc } from '@/game/assets/bossHeads'
import { adInFlight, rewardIsVideo } from '@/use/useAdGate'
import { clock, fmt } from '@/utils/format'
import FModal from '@/components/molecules/FModal.vue'
import FButton from '@/components/atoms/FButton.vue'
import { LANDMARK_ART } from '@/game/assets/overrides'
import IconCoin from '@/components/icons/IconCoin.vue'
import ItemIcon from '@/components/art/ItemIcon.vue'
import RankBadge from '@/components/molecules/RankBadge.vue'
import GameIcon from '@/components/icons/GameIcon.vue'
import { beatsWorn, canEquip, equipItem, equippedIn, lifetimeXp, profile, saveProfile } from '@/game/state/profile'
import { sfx } from '@/game/audio/sfx'
import { isTown, nextNode } from '@/game/coach/goal'
import { windowHeight, windowWidth } from '@/use/useUser'

const { t } = useI18n()
const r = computed(() => flow.results)
/** A landscape phone: the page is two columns and its buttons are small (the styles below). */
const compact = computed(() => windowHeight.value <= 520 && windowWidth.value > windowHeight.value)
/** Where to go on, after a first win: the next place on the map's own order (the goal chip's place). */
const nextStop = computed(() => {
  if (!r.value || r.value.outcome !== 'victory' || !r.value.firstClear || r.value.siege || r.value.encounter) return null
  const id = nextNode()
  if (!id) return null
  if (!isTown(id) || namedBefore < TOWN_NAMED) return { id, town: isTown(id), also: '' }
  // The town has been named often enough: the story's next place is the way on, the town a second, smaller line (#fix-8).
  const on = nextNode(true)
  return on ? { id: on, town: false, also: id } : { id, town: true, also: '' }
})
/** A town not yet visited is named as THE way on this many times; after that it stands under the story's next place. */
const TOWN_NAMED = 2
const namedKey = (id: string): string => `named:${id}`
const waiting = nextNode()
const namedBefore = waiting ? profile.world.visits[namedKey(waiting)] ?? 0 : 0
onMounted(() => {
  if (!waiting || !nextStop.value || !isTown(waiting)) return
  profile.world.visits[namedKey(waiting)] = namedBefore + 1
  saveProfile()
})
/** The fallen-at boss's painted head (preloaded as its fight began), or '' for the skull glyph. */
const bossHead = computed(() => (r.value?.bossRetry ? bossHeadSrc(r.value.bossRetry) : ''))
/** The ribbon says how it went before a word is read. */
const tone = computed(() => (!r.value || r.value.outcome === 'victory' ? 'gold' : r.value.outcome === 'defeat' ? 'red' : 'blue'))

/** Put a find on straight from the result: the same rule as the bag. */
const wear = (id: string): void => { sfx(equipItem(id) ? 'uiEquip' : 'denied') }
/** The find whose enlarged card is open (an index into the loot; -1: none). */
const inspected = ref(-1)
/** The numbers row (experience, gold, foes, chests, mastery, time): shut until the player opens it. */
const statsOpen = ref(false)
const takePurse = async (): Promise<void> => { if (await triplePurse()) { sfx('coin'); sfx('uiBuy') } }
</script>

<style scoped lang="sass">
@use '@/assets/css/cel'

.results
  display: flex
  flex-direction: column
  align-items: center
  gap: clamp(0.4rem, 1.8vmin, 0.7rem)
  color: var(--bc-on)
  text-align: center
// The page: what happened, then what was won, the numbers last (a short screen scrolls those away).
.results__top, .results__take
  display: flex
  flex-direction: column
  align-items: center
  gap: inherit
  width: 100%
// A short screen: the frame's rim already takes a part of the title's overhang, so the page gives only the rest.
@media (max-height: 520px)
  :global(.f-modal.results-modal .f-modal__content)
    padding-top: max(0.2rem, calc(var(--fmodal-header-overlap, 0px) - var(--fmodal-rim, 0px)))
// A landscape phone: the news on the left, the loot and the purse on the right, the numbers below.
@media (max-height: 520px) and (orientation: landscape)
  .results
    display: grid
    grid-template-columns: minmax(0, 0.8fr) minmax(0, 1.2fr)
    align-items: start
    grid-template-rows: auto 1fr
    column-gap: 0.7rem
    row-gap: 0.3rem
  // Loot fills the right side; the fold for the numbers stands under the news (below the loot it was cut to a line by the window's edge).
  .results__take
    grid-column: 2
    grid-row: 1 / span 2
  .results__toggle
    grid-column: 1
    grid-row: 2
  .results__stats
    grid-column: 1 / -1
    grid-template-columns: repeat(auto-fit, minmax(5.2rem, 1fr))
    gap: 0.2rem
    div
      padding: 0.15rem 0.3rem
    dt
      font-size: 0.62rem
    dd
      font-size: 0.9rem
  .results__loot
    gap: 0.25rem
  .loot
    padding: 0.15rem 0.4rem 0.15rem 0.2rem
    gap: 0.4rem
  // The row keeps its height budget; what stands in it is a fifth smaller (more slips in the short window).
  .loot__icon
    width: 1.9rem
    zoom: 0.8
  .loot__name, .loot__act, .loot__up, .loot__dup
    zoom: 0.8
  .results__levelup
    padding: 0.2em 0.9em
  .results__tip
    grid-column: 1 / -1
// "Try Boss again": the words, then the boss's head, as big as the line is tall and a little more.
.results__boss
  display: inline-flex
  align-items: center
  gap: 0.4em
.results__head
  flex: 0 0 auto
  width: 1.9em
  height: 1.9em
  margin: -0.35em 0
  object-fit: contain
  filter: drop-shadow(0 1px 0 rgba(0, 0, 0, 0.45))
.results__place
  margin: 0
  color: var(--bc-on-soft)
  font-size: clamp(0.84rem, 3.5vmin, 1.1rem)
.results__next
  display: flex
  align-items: center
  justify-content: center
  gap: 0.35em
  margin: 0
  padding: 0.2em 0.7em
  border-radius: 999px
  background: rgba(95, 208, 104, 0.22)
  color: var(--bc-on-accent)
  font-size: clamp(0.82rem, 3.4vmin, 1.05rem)
  text-align: center
.results__also
  margin: 0
  color: var(--bc-on-soft)
  font-size: clamp(0.72rem, 2.8vmin, 0.9rem)
  text-align: center
.results__next-place
  flex: 0 0 auto
  width: 2em
  height: 2em
  margin-block: -0.35em
  object-fit: contain
.results__next-icon
  flex: 0 0 auto
  width: 1.1em
  height: 1.1em
.results__first
  margin: 0
  color: var(--bc-on-accent)
  font-size: clamp(0.9rem, 3.8vmin, 1.2rem)
// A level gained: the one gold plate on the page.
.results__levelup
  +cel.tone('gold')
  position: relative
  display: flex
  flex-direction: column
  padding: 0.4em 1.4em
  border-radius: var(--bc-r-lg)
  border: var(--bc-ol) solid var(--bc-ink)
  +cel.fill(44%, 88%)
  box-shadow: 0 var(--bc-press) 0 var(--bc-ink)
  +cel.label
  overflow: hidden
  animation: levelup 520ms var(--bc-ease-bounce)
.results__level
  position: relative
  font-size: clamp(1.1rem, 4.8vmin, 1.6rem)
  line-height: 1.1
.results__points
  position: relative
  font-size: clamp(0.72rem, 3vmin, 0.92rem)
.results__stats
  margin: 0
  width: 100%
  display: grid
  grid-template-columns: repeat(auto-fit, minmax(min(46%, 7.5rem), 1fr))
  gap: 0.3rem
  div
    display: flex
    flex-direction: column
    padding: 0.3rem 0.5rem
    +cel.cell(var(--bc-r-md))
  dt
    color: var(--bc-on-soft)
    font-size: clamp(0.62rem, 2.6vmin, 0.8rem)
  dd
    margin: 0
    display: inline-flex
    align-items: center
    justify-content: center
    gap: 0.2em
    font-size: clamp(0.95rem, 4vmin, 1.25rem)
  .xp
    color: var(--bc-purple-lo)
  .gold
    color: var(--bc-on-accent)
  .lost
    color: var(--bc-on-bad)
  .mastery
    flex-wrap: wrap
  .careful
    gap: 0.6em
    span
      display: inline-flex
      align-items: center
      gap: 0.2em
.results__toggle
  display: inline-flex
  align-items: center
  gap: 0.35em
  padding: 0.25rem 0.7rem
  border: 0
  background: none
  color: var(--bc-on-soft)
  font: inherit
  font-size: clamp(0.72rem, 3vmin, 0.9rem)
  font-weight: 700
  cursor: pointer
  +cel.cell(var(--bc-r-md))
  &:focus-visible
    outline: 2px solid var(--bc-on)
    outline-offset: 2px
.results__chev
  width: 1em
  height: 1em
  transition: transform 160ms ease
  &.is-open
    transform: rotate(180deg)
@media (prefers-reduced-motion: reduce)
  .results__chev
    transition: none
.results__more
  display: block
  font-size: 0.62em
  font-weight: 600
  opacity: 0.8
.results__best
  padding: 0 0.4em
  border-radius: var(--bc-r-md)
  background: var(--bc-gold)
  color: var(--bc-ink)
  font-size: 0.6em
.gold.is-tripled
  animation: purse-pop 600ms var(--bc-ease-bounce)
.results__x3
  margin-inline-start: 0.2em
  padding: 0 0.35em
  border: var(--bc-ol-thin) solid var(--bc-ink)
  border-radius: var(--bc-r-sm)
  background: var(--bc-gold)
  color: var(--bc-ink)
  font-size: 0.7em
.results__purse
  margin-block: 0.1rem
.results__coin
  width: 1em
  height: 1em
  user-select: none
  -webkit-user-drag: none
.results__rank
  margin-bottom: var(--bc-press-sm)
.results__loot
  margin: 0
  padding: 0 0 var(--bc-press-sm)
  list-style: none
  width: 100%
  display: flex
  flex-direction: column
  gap: 0.45rem
// What was found: a paper slip each, the name on a band of its tier's colour.
.loot
  display: flex
  align-items: center
  gap: 0.6rem
  padding: 0.3rem 0.7rem 0.3rem 0.3rem
  border-radius: var(--bc-r-md)
  border: var(--bc-ol) solid var(--bc-ink)
  background: var(--bc-paper-hi)
  box-shadow: var(--bc-drop)
  animation: loot-in 380ms var(--bc-ease-pop) both
.loot
  flex-wrap: wrap
.loot__act
  gap: 0.35rem
// The enlarged card under its slip.
.loot.is-open
  padding-bottom: 0.45rem
.loot__card
  flex: 1 0 100%
  min-width: 0
  font-size: 1.12em
  text-align: start
.loot__icon
  width: clamp(2.2rem, 9.5vmin, 2.8rem)
  flex: 0 0 auto
.loot__name
  min-width: 0
  padding: 0.14em 0.6em
  border: var(--bc-ol-thin) solid var(--bc-ink)
  border-radius: var(--bc-r-sm)
  background: linear-gradient(180deg, color-mix(in srgb, var(--tier) 72%, var(--bc-white)) 0, color-mix(in srgb, var(--tier) 72%, var(--bc-white)) 46%, var(--tier) 46%, var(--tier) 100%)
  +cel.label
  font-size: clamp(0.8rem, 3.3vmin, 1rem)
  text-align: start
.loot__up
  flex: 0 0 auto
  width: 1.5rem
  height: 1.5rem
  padding: 0.2rem
  border: var(--bc-ol-thin) solid var(--bc-ink)
  border-radius: 50%
  background: var(--bc-green)
  color: var(--bc-text)
  box-shadow: 0 2px 0 var(--bc-ink)
  :deep(svg)
    display: block
    width: 100%
    height: 100%
.loot__act
  display: inline-flex
  margin-inline-start: auto
  flex: 0 0 auto
.loot__done
  display: inline-flex
  align-items: center
  gap: 0.25em
  color: var(--bc-on-good)
  font-weight: 900
  font-size: clamp(0.72rem, 3vmin, 0.9rem)
.loot__tick
  display: block
  width: 1.3em
  height: 1.3em
  :deep(svg)
    display: block
    width: 100%
    height: 100%
.loot__dup
  display: inline-flex
  align-items: center
  gap: 0.2em
  margin-inline-start: auto
  color: var(--bc-on-accent)
  font-size: clamp(0.72rem, 3vmin, 0.9rem)
.results__tip
  margin: 0
  color: var(--bc-on-soft)
  font-size: clamp(0.72rem, 3vmin, 0.9rem)
  line-height: 1.3
@keyframes levelup
  from
    transform: scale(0.5)
    opacity: 0
  to
    transform: scale(1)
    opacity: 1
@keyframes purse-pop
  0%
    transform: scale(1)
  40%
    transform: scale(1.35)
  100%
    transform: scale(1)
@keyframes loot-in
  from
    transform: translateX(-1.2rem)
    opacity: 0
  to
    transform: none
    opacity: 1
@media (prefers-reduced-motion: reduce)
  .results__levelup, .loot, .gold.is-tripled
    animation: none
</style>

<!-- The window's own frame on a landscape phone: the leather rim and the sides take the room the page needs. -->
<style lang="sass">
@media (max-height: 520px) and (orientation: landscape)
  .results-modal
    padding-inline: calc(0.1rem + env(safe-area-inset-left, 0px)) calc(0.1rem + env(safe-area-inset-right, 0px))
    padding-block: calc(0.1rem + env(safe-area-inset-top, 0px)) calc(0.2rem + env(safe-area-inset-bottom, 0px))
    --fmodal-rim: 0.18rem
    --fmodal-r: 0.7rem
    .f-modal__container
      max-width: 100%
    .f-modal__ribbon-body
      min-height: 1.5rem
      padding-block: 0.1rem
    .f-modal__ribbon-text
      font-size: 0.95rem
    .f-modal__content
      padding-inline: 0.5rem
      padding-bottom: 0.2rem
    .f-modal__footer
      padding-bottom: calc(0.25rem + var(--bc-press))
    .f-modal__rivet
      display: none
</style>
