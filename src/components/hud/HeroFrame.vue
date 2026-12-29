<template lang="pug">
  div.hero-frame
    //- The portrait medallion: experience fills the ring round it, the level
    //- sits in a gold crest on its rim.
    div.hero-frame__face(
      :class="{ 'is-rested': hud.rested, 'is-open': canOpen }"
      :role="canOpen ? 'button' : undefined"
      :tabindex="canOpen ? 0 : undefined"
      :aria-label="canOpen ? t('menu.inventory') : undefined"
      data-hero-face
      @click="openSheet"
      @keydown.enter.prevent="openSheet"
    )
      //- The guild's badge (#307): the portrait behind ONE painting that holds the frame, the level's shield and the wells of life, mana and
      //- coins, and the experience running round the enamel between the frame's gold rims, from the shield clockwise back to it.
      template(v-if="guild")
        Portrait.hero-frame__portrait(look="hero" ring="transparent")
        span.hero-frame__gold(aria-hidden="true")
        span.hero-frame__enamel(
          role="meter"
          :aria-label="t('hud.xp')"
          aria-valuemin="0"
          aria-valuemax="100"
          :aria-valuenow="Math.round(xp01 * 100)"
          :style="{ '--xp': `${(xp01 * 360).toFixed(1)}deg` }"
          data-xp-ring
        )
      svg.xpring(
        v-else
        viewBox="0 0 100 100"
        role="meter"
        :aria-label="t('hud.xp')"
        aria-valuemin="0"
        aria-valuemax="100"
        :aria-valuenow="Math.round(xp01 * 100)"
        data-xp-ring
      )
        //- The groove: an ink rim, a dark channel.
        circle.xpring__rim(cx="50" cy="50" r="44.5")
        circle.xpring__groove(cx="50" cy="50" r="44.5")
        //- The fill from twelve o'clock, clockwise; a lighter band on its outer half (cel).
        circle.xpring__fill(cx="50" cy="50" r="44.5" pathLength="100" :stroke-dasharray="dash")
        circle.xpring__band(cx="50" cy="50" r="47" pathLength="100" :stroke-dasharray="dash")
        //- A quarter, a half, three quarters.
        line.xpring__tick(v-for="a in TICKS" :key="a" x1="50" y1="0.5" x2="50" y2="11" :transform="`rotate(${a} 50 50)`")
      Portrait.hero-frame__portrait(v-if="!guild" look="hero" ring="var(--bc-brass-hi)")
      span.hero-frame__level(:key="hud.level" :class="{ 'is-pop': popped }" data-level)
        svg.crest(v-if="!guild" viewBox="-50 -50 100 100" aria-hidden="true")
          polygon.crest__burst(:points="BURST")
          circle.crest__coin(r="31")
          circle.crest__shine(r="31")
          circle.crest__inner(r="25")
        span.crest__n {{ hud.level }}
      //- Points won in this fight and not yet spent: a chip parked on the
      //- medallion until they are (the town's sheet button has its own).
      Transition(name="chip")
        FHudBadge.hero-frame__points(v-if="pending > 0" tone="red") +{{ pending }}
    //- The bag lesson's lightbox (#221): a hole over the portrait, and what it opens.
    Teleport(to="body")
      //- Before the Goblin King (#273) the same lightbox stops the world: a tap or click anywhere goes on, the portrait opens the book.
      div.bag-spot(
        v-if="(hud.bagHint || hud.prepStop) && spot"
        data-bag-spot
        :data-prep-stop="hud.prepStop ? '' : undefined"
        :class="{ 'is-stop': hud.prepStop }"
        :aria-hidden="hud.prepStop ? undefined : 'true'"
        :role="hud.prepStop ? 'dialog' : undefined"
        @click="tapStop"
      )
        span.bag-spot__hole(:style="spot")
        span.bag-spot__text(ref="spotText")
          //- "Just like in town" only once he has been to one (the Undercroft's lesson comes before Sunford).
          | {{ hud.prepStop ? t('hud.kingPrep') : hud.bagHintText ? t(hud.bagHintText, hud.bagHintArgs) : t(profile.world.cleared.includes('sunford') ? 'hud.bagHint' : 'hud.bagHintFirst') }}
          //- On a keyboard, the key that opens the same page (the layout's own letter).
          span.bag-spot__key(v-if="hud.device === 'mouse'")
            | {{ keyLine[0] }}
            KeyCap.bag-spot__cap(:code="bagCode")
            | {{ keyLine[1] }}
        //- The lessons' tapping hand on the portrait (owner: a hand in every lightbox, no arrow).
        span.bag-spot__hand(:style="handAt" data-bag-hand)
          InputGlyph(kind="finger" mode="tap")
        //- At the bottom, just above the skills row: how to go on, blinking slowly.
        span.bag-spot__go(v-if="hud.prepStop" :style="goAt" data-prep-continue) {{ t(hud.device === 'mouse' ? 'hud.clickContinue' : 'hud.tapContinue') }}
    div.hero-frame__bars
      //- A level gained: the light behind the bars as they fill.
      span.hero-frame__flare(v-if="flare" :key="flare" aria-hidden="true")
      //- Fifty taps here inside forty seconds open the cheat menu (a phone's "cmonc": see `useCheatTap`). Silent on purpose.
      FBar.hero-frame__hp(
        @pointerdown="registerCheatTap()"
        :class="{ 'is-filling': rising }"
        :value="hpShown"
        :shield="shield01"
        tone="health"
        frame="hero"
        :low="hpShown < 0.3"
        :text="Math.ceil(rising ? hpShown * hud.maxHp : hud.hp)"
        :label="t('hud.health', { n: Math.ceil(hud.hp), max: Math.round(hud.maxHp) })"
      )
      FBar.hero-frame__mana(
        :class="{ 'is-filling': rising }"
        :value="manaShown"
        tone="mana"
        frame="mana"
        :text="Math.floor(rising ? manaShown * hud.maxMana : hud.mana)"
        :label="t('hud.mana', { n: Math.floor(hud.mana), max: Math.round(hud.maxMana) })"
      )
      FBar.hero-frame__heat(
        v-if="hud.heat >= 0"
        :class="{ 'is-over': hud.overheated }"
        :value="Math.min(1, hud.heat / 100)"
        tone="heat"
        frame="plain"
        :label="t('hud.heat')"
      )
      div.hero-frame__row
        //- Twenty taps here inside thirty seconds request an interstitial (the
        //- portals' QA back door: see `useQaAdTrigger`). Silent on purpose.
        span.gold(data-hud-coins @pointerdown="registerQaAdTap()")
          IconCoin.gold__icon(v-if="!guild")
          span {{ fmt(hud.gold) }}
        //- Rested (#9): kills pay double XP while the pool lasts.
        span.rested(v-if="hud.rested" data-rested-hud) {{ t('rested.hud') }}
        span.statuses
          StatusChipIcon.statuses__icon(v-for="s in statuses" :key="s.id" :chip="s")
</template>

<script setup lang="ts">
/**
 * The hero's corner: a portrait medallion with the level on its rim, framed
 * health and mana, heat for a gunsmith, a ticked experience rule, the purse
 * and the statuses on him. Every bar is the shared `FBar`: it scales on the
 * compositor (`scaleX`), fed by the throttled HUD mirror — never per frame.
 */
import { computed, onUnmounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { hud } from '@/game/state/hud'
import { flow, openBook } from '@/game/flow'
import { profile } from '@/game/state/profile'
import { POINTS_PER_LEVEL } from '@/game/data/attributes'
import FBar from '@/components/atoms/FBar.vue'
import FHudBadge from '@/components/atoms/FHudBadge.vue'
import Portrait from '@/components/art/Portrait.vue'
import KeyCap from '@/components/glyphs/KeyCap.vue'
import InputGlyph from '@/components/glyphs/InputGlyph.vue'
import { DEFAULT_BINDINGS } from '@/game/engine/keyBindings'
import IconCoin from '@/components/icons/IconCoin.vue'
import StatusChipIcon from './StatusChipIcon.vue'
import { registerQaAdTap } from '@/use/useQaAdTrigger'
import { registerCheatTap } from '@/use/useCheatTap'
import { fmt } from '@/utils/format'
import { burst, prefersReducedMotion } from '@/components/game/fx'
import { sfx } from '@/game/audio/sfx'
import { RISE_FILL_MS, RISE_LAND_AT } from './levelUpBeat'
import { GUILD_UI } from '@/use/guildUi'

const { t } = useI18n()
const hp01 = computed(() => Math.max(0, Math.min(1, hud.hp / Math.max(1, hud.maxHp))))
const shield01 = computed(() => Math.max(0, Math.min(1, hud.shield / Math.max(1, hud.maxHp))))
const mana01 = computed(() => Math.max(0, Math.min(1, hud.mana / Math.max(1, hud.maxMana))))
const statuses = computed(() => hud.statuses.slice(0, 6))

/**
 * A level gained fills life and mana at once in the fight. Here they wait where they were until the lights out of the shield over
 * his head arrive (`LevelUpMoment.vue`), then fill up under them with a jump: seen from the corner of the eye (owner, 2026-12-27).
 */
const rising = ref(false)
const fill01 = ref(1)
const from = { hp: 0, mana: 0 }
const flare = ref(0)
const hpShown = computed(() => (rising.value ? from.hp + (hp01.value - from.hp) * fill01.value : hp01.value))
const manaShown = computed(() => (rising.value ? from.mana + (mana01.value - from.mana) * fill01.value : mana01.value))
let riseRaf = 0
watch(() => hud.rise?.id, () => {
  const r = hud.rise
  if (!r) return
  cancelAnimationFrame(riseRaf)
  if (prefersReducedMotion()) { flare.value = r.id; return }
  // A second level while the first is still filling goes on from what is shown.
  from.hp = rising.value ? hpShown.value : r.hp01
  from.mana = rising.value ? manaShown.value : r.mana01
  fill01.value = 0
  rising.value = true
  const t0 = performance.now()
  let landed = false
  const step = (now: number): void => {
    const k = (now - t0 - RISE_LAND_AT) / RISE_FILL_MS
    if (k >= 0 && !landed) {
      landed = true
      flare.value = r.id
      sfx('heal')
      jump('.hero-frame__hp', '#ff5a48')
      jump('.hero-frame__mana', '#4fa8ff')
    }
    fill01.value = k <= 0 ? 0 : k >= 1 ? 1 : 1 - (1 - k) ** 3
    if (k >= 1) { rising.value = false; return }
    riseRaf = requestAnimationFrame(step)
  }
  riseRaf = requestAnimationFrame(step)
})
onUnmounted(() => cancelAnimationFrame(riseRaf))
/** The bar jumps as it is hit, twice, and throws sparks. */
const jump = (sel: string, tint: string): void => {
  const el = document.querySelector<HTMLElement>(sel)
  if (!el || typeof el.animate !== 'function') return
  el.animate([
    { transform: 'none' }, { transform: 'scale(1.24, 1.5)', offset: 0.16 }, { transform: 'scale(0.97, 0.92)', offset: 0.36 },
    { transform: 'scale(1.12, 1.24)', offset: 0.56 }, { transform: 'scale(0.99, 0.98)', offset: 0.76 }, { transform: 'none' }
  ], { duration: 780, easing: 'ease-out' })
  burst(el, tint, true)
}

/** Experience as the ring round the portrait (the dash of a 100-long circle). */
const xp01 = computed(() => Math.max(0, Math.min(1, hud.xp01)))
const dash = computed(() => `${(xp01.value * 100).toFixed(2)} 100`)
const TICKS = [90, 180, 270]
/** The Guild Enamel look (#307) has a square frame of its own; `assets/css/guild/_hero.sass` dresses it. */
const guild = GUILD_UI
/** The level crest's sunburst: twelve rays round a coin. */
const BURST = Array.from({ length: 24 }, (_, i) => {
  const a = (i / 24) * Math.PI * 2 - Math.PI / 2
  const r = i % 2 === 0 ? 48 : 38
  return `${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r).toFixed(1)}`
}).join(' ')

/** In a fight the levels gained are banked at its end: the points to spend
 *  are the banked ones plus three for every level the fight has added. */
const pending = computed(() => flow.screen !== 'zone' ? 0 : profile.hero.points + Math.max(0, hud.level - profile.level) * POINTS_PER_LEVEL)

/** The portrait (and its points badge) open the attributes sheet, in a level too. */
const canOpen = computed(() => flow.screen === 'zone' && !flow.modal && !flow.talk && !flow.loading)
// The portrait opens the bag (and from it the rest of the book), in a level as in a town (#221).
const openSheet = (): void => { if (canOpen.value) { hud.bagHint = false; hud.prepStop = false; openBook('inventory') } }
/** The stop before the King (#273): a tap on the portrait's hole opens the book, anywhere else goes on. */
const tapStop = (e: MouseEvent): void => {
  if (!hud.prepStop) return
  const r = document.querySelector<HTMLElement>('[data-hero-face]')?.getBoundingClientRect()
  if (r && e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) { openSheet(); return }
  hud.prepStop = false
}
/** Where "Tap to continue" sits: centred, a little above the skills row. */
const goAt = ref<Record<string, string>>({ bottom: '22vh' })

/** The bag lesson's hole follows the portrait (the layout may move it) while the hint is up; opening any window ends the hint. */
const spot = ref<Record<string, string> | null>(null)
/** The key that opens the hero's book on its stats page (C), and the sentence round it ("or press [C]"), split where the keycap goes. */
const bagCode = DEFAULT_BINDINGS.character[0]!
const keyLine = computed(() => {
  const s = t('hud.bagKey', { key: '\u0001' })
  const i = s.indexOf('\u0001')
  return i < 0 ? [s, ''] : [s.slice(0, i), s.slice(i + 1)]
})
const spotText = ref<HTMLElement | null>(null)
/** The hand's box: its fingertip (the middle of its top edge) lies on the portrait. */
const handAt = computed(() => {
  const s = spot.value
  if (!s) return {}
  const w = parseFloat(s.width!)
  return { left: `${parseFloat(s.left!) + w * 0.23}px`, top: `${parseFloat(s.top!) + parseFloat(s.height!) * 0.5}px`, width: `${w * 0.62}px`, height: `${w * 0.58}px` }
})
let spotRaf = 0
const followSpot = (): void => {
  const r = document.querySelector<HTMLElement>('[data-hero-face]')?.getBoundingClientRect()
  if (r && r.width > 0) {
    const pad = r.width * 0.12
    const next = { left: `${r.left - pad}px`, top: `${r.top - pad}px`, width: `${r.width + pad * 2}px`, height: `${r.height + pad * 2}px` }
    const s = spot.value
    if (!s || s.left !== next.left || s.top !== next.top || s.width !== next.width || s.height !== next.height) spot.value = next
  }
  if (hud.prepStop) {
    const bar = document.querySelector<HTMLElement>('.skill-bar')?.getBoundingClientRect()
    // On a phone the skills reach up to the lesson's words: then under the words, never on them.
    const words = spotText.value?.getBoundingClientRect(), go = document.querySelector<HTMLElement>('[data-prep-continue]')?.offsetHeight ?? 0
    const under = words && words.height > 0 ? window.innerHeight - words.bottom - go - 10 : Infinity
    const bottom = bar && bar.height > 0 ? `${Math.round(Math.max(8, Math.min(window.innerHeight - bar.top + 12, under)))}px` : '22vh'
    if (goAt.value.bottom !== bottom) goAt.value = { bottom }
  }
  if (hud.bagHint || hud.prepStop) spotRaf = requestAnimationFrame(followSpot)
}
watch(() => hud.bagHint || hud.prepStop, (on) => {
  cancelAnimationFrame(spotRaf)
  if (on) followSpot()
  else { spot.value = null; hud.bagHintText = '' }
}, { immediate: true })
watch(() => flow.modal, (m) => { if (m) { hud.bagHint = false; hud.prepStop = false } })
onUnmounted(() => cancelAnimationFrame(spotRaf))

/** A level gained mid-fight: the number on the rim pops (roadmap #6). Entering
 *  a zone only brings the HUD up to the saved level, which is not a level-up. */
const popped = ref(false)
let popTimer: ReturnType<typeof setTimeout> | undefined
watch(() => hud.level, (now, was) => {
  if (!(now > was && now > profile.level && flow.screen === 'zone')) return
  popped.value = true
  clearTimeout(popTimer)
  popTimer = setTimeout(() => { popped.value = false }, 1400)
})
onUnmounted(() => clearTimeout(popTimer))
</script>

<style scoped lang="sass">
@use '@/assets/css/cel'

.hero-frame
  // The two framed bars' thicknesses; the rest lines up on them.
  --hp-h: max(16px, calc(clamp(0.78rem, 3.1vmin, 1.1rem) * var(--hud-s, 1)))
  --mp-h: max(12px, calc(clamp(0.64rem, 2.5vmin, 0.9rem) * var(--hud-s, 1)))
  // Where the health bar's well starts and ends inside its frame (`FBar`:
  // the cap, the finial and the bezel), so the plainer bars sit under it.
  --well-l: calc(var(--hp-h) * 1.25 + 3px)
  --well-r: calc(var(--hp-h) * 0.5 + 3px)
  display: flex
  align-items: flex-start
  gap: calc(clamp(0.25rem, 1.2vmin, 0.5rem) * var(--hud-s, 1))
  pointer-events: none

// The lightbox: one fixed layer under the modals; the hole's huge shadow is the dark, so the portrait shows untouched (it stays clickable).
.bag-spot
  position: fixed
  inset: 0
  z-index: calc(var(--bc-z-modal) - 1)
  pointer-events: none
  animation: bag-spot-in 0.25s ease-out both
.bag-spot__hole
  position: fixed
  border-radius: 999px
  box-shadow: 0 0 0 200vmax rgba(6, 8, 20, 0.74), inset 0 0 0 3px var(--bc-gold)
.bag-spot__text
  position: absolute
  left: 50%
  top: 38%
  max-width: min(90vw, 28em)
  transform: translate(-50%, -50%)
  text-align: center
  font-size: max(10px, calc(clamp(20px, 4.4vmin, 38px) * var(--hud-s, 1)))
  font-weight: 800
  color: var(--bc-gold)
  text-shadow: 0 2px 0 var(--bc-ink), 0 -2px 0 var(--bc-ink), 2px 0 0 var(--bc-ink), -2px 0 0 var(--bc-ink), 0 4px 10px rgba(0, 0, 0, 0.6)
.bag-spot__key
  display: block
  margin-top: 0.35em
  font-size: 0.72em
  color: var(--bc-text)
// (As large as the words it stands in: a cap's own 0.72em on top of theirs was too small to read.)
.bag-spot__key .bag-spot__cap
  font-size: 1em
  margin: 0 0.2em
  vertical-align: -0.15em
// The hand comes from the lower right, its fingertip on the face.
.bag-spot__hand
  position: fixed
  transform: rotate(-24deg)
  transform-origin: 50% 12%
  :deep(svg)
    width: 100%
    height: 100%
@keyframes bag-spot-in
  from
    opacity: 0
// The stop before the King (#273): the whole layer takes the tap.
.bag-spot.is-stop
  pointer-events: auto
  cursor: pointer
  touch-action: manipulation
.bag-spot__go
  position: fixed
  left: 50%
  transform: translateX(-50%)
  white-space: nowrap
  font-size: max(10px, calc(clamp(15px, 3.2vmin, 26px) * var(--hud-s, 1)))
  font-weight: 800
  color: var(--bc-white)
  text-shadow: 0 2px 0 var(--bc-ink), 0 -2px 0 var(--bc-ink), 2px 0 0 var(--bc-ink), -2px 0 0 var(--bc-ink)
  animation: bag-go-blink 2.4s ease-in-out infinite
@keyframes bag-go-blink
  0%, 100%
    opacity: 1
  50%
    opacity: 0.25
@media (prefers-reduced-motion: reduce)
  .bag-spot__go
    animation: none

.hero-frame__bars .is-filling
  transform-origin: 0 50%
  z-index: 2
// Behind the bars while they fill: red over life, blue over mana, two beats.
.hero-frame__flare
  position: absolute
  z-index: -1
  left: 20%
  right: -14%
  top: -12%
  bottom: 8%
  opacity: 0
  pointer-events: none
  background: radial-gradient(closest-side, rgba(255, 90, 66, 0.95), transparent) 50% 0 / 100% 62% no-repeat, radial-gradient(closest-side, rgba(72, 160, 255, 0.95), transparent) 50% 100% / 100% 62% no-repeat
  animation: hero-flare 1100ms ease-out both
@keyframes hero-flare
  0%
    opacity: 0
    transform: scale(0.7)
  14%
    opacity: 1
    transform: scale(1.12)
  38%
    opacity: 0.45
    transform: scale(1)
  56%
    opacity: 0.95
    transform: scale(1.08)
  100%
    opacity: 0
    transform: scale(1.15)

// ── The medallion ────────────────────────────────────────────────────────────
.hero-frame__face
  &.is-open
    pointer-events: auto
    cursor: pointer
    touch-action: manipulation
  --face: max(36px, calc(clamp(2.9rem, 13vmin, 4.6rem) * var(--hud-s, 1)))
  position: relative
  width: var(--face)
  flex: 0 0 auto
  // Room for the experience ring round the portrait (a percentage would be the row's width).
  padding: calc(var(--face) * 0.1)

// ── The experience ring ──────────────────────────────────────────────────────
.xpring
  position: absolute
  inset: 0
  width: 100%
  height: 100%
  overflow: visible
  filter: drop-shadow(0 2px 0 var(--bc-ink))
  circle
    fill: none
.xpring__rim
  stroke: var(--bc-ink)
  stroke-width: 13
.xpring__groove
  stroke: var(--bc-purple-deep)
  stroke-width: 8
.xpring__fill, .xpring__band
  transform: rotate(-90deg)
  transform-origin: 50% 50%
  transition: stroke-dasharray 420ms var(--bc-ease-bounce)
.xpring__fill
  stroke: var(--bc-purple)
  stroke-width: 8
.xpring__band
  stroke: var(--bc-purple-hi)
  stroke-width: 3
.xpring__tick
  stroke: var(--bc-ink)
  stroke-width: 2.5
  stroke-linecap: round
// Rested (#9): the ring glints while kills pay double.
.hero-frame__face.is-rested .xpring__band
  animation: xp-glint 1.6s ease-in-out infinite
.hero-frame__portrait
  position: relative
// The level: a gold sunburst crest on the rim, a violet coin, the number in gold.
.hero-frame__level
  position: absolute
  right: -16%
  bottom: -16%
  z-index: 1
  display: grid
  place-items: center
  width: 2.5em
  height: 2.5em
  font-size: max(10px, calc(clamp(0.66rem, 2.7vmin, 0.94rem) * var(--hud-s, 1)))
.crest
  position: absolute
  inset: 0
  width: 100%
  height: 100%
  overflow: visible
  filter: drop-shadow(0 2px 0 var(--bc-ink))
.crest__burst
  fill: var(--bc-gold)
  stroke: var(--bc-ink)
  stroke-width: 5
  stroke-linejoin: round
.crest__coin
  fill: var(--bc-gold-lo)
  stroke: var(--bc-ink)
  stroke-width: 4
// The hard highlight band across the coin's upper half (cel).
.crest__shine
  fill: var(--bc-gold-hi)
  clip-path: inset(0 0 52% 0)
.crest__inner
  fill: var(--bc-purple-deep)
  stroke: var(--bc-gold-hi)
  stroke-width: 3.5
.crest__n
  position: relative
  +cel.label
  color: var(--bc-gold-hi)
  font-size: 1.05em
  line-height: 1
  text-shadow: var(--bc-text-outline-thin)
  font-variant-numeric: tabular-nums

// A level gained: the stud swells, flares gold and settles; a ring of light leaves it.
.hero-frame__level.is-pop
  z-index: 2
  animation: level-pop 1.1s cubic-bezier(0.34, 1.56, 0.64, 1) both
  &::after
    content: ''
    position: absolute
    inset: -0.3em
    border-radius: var(--bc-r-pill)
    border: 3px solid var(--bc-gold-hi)
    animation: level-ring 0.9s ease-out 0.1s both
    pointer-events: none
// Unspent points: a red chip on the medallion's rim, opposite the level.
.hero-frame__points
  position: absolute
  left: -4%
  bottom: -8%
  z-index: 1
  // Unspent attribute points: a small hop now and then, so the player notices them.
  transform-origin: 50% 100%
  animation: points-hop 2.6s ease-in-out 0.6s infinite
.chip-enter-active
  animation: chip-in 520ms cubic-bezier(0.34, 1.56, 0.64, 1) both
.chip-leave-active
  transition: opacity 160ms ease-in
.chip-leave-to
  opacity: 0

// ── The bars ─────────────────────────────────────────────────────────────────
.hero-frame__bars
  display: flex
  flex-direction: column
  gap: calc(clamp(1px, 0.4vmin, 3px) * var(--hud-s, 1))
  // Floors in px: on a very short viewport (a phone with its url bar up) the bars must stay readable.
  width: max(9.5rem, calc(clamp(6.2rem, 34vmin, 12.5rem) * var(--hud-s, 1)))
.hero-frame__hp
  --fbar-h: var(--hp-h)
  // Takes the tap of the cheat code (`useCheatTap`); the rest of the corner lets the game's own taps through.
  pointer-events: auto
// Mana is the slimmer of the two; its well starts where health's does.
.hero-frame__mana
  --fbar-h: var(--mp-h)
  margin-left: calc((var(--hp-h) - var(--mp-h)) * 1.25)
  margin-right: calc(var(--hp-h) * 0.5 + (var(--hp-h) - var(--mp-h)) * 2.2)
.hero-frame__heat
  --fbar-h: max(8px, calc(clamp(0.5rem, 2vmin, 0.72rem) * var(--hud-s, 1)))
  margin-left: var(--well-l)
  margin-right: calc(var(--well-r) + var(--hp-h) * 1.6)
  &.is-over
    animation: heat-over 0.3s linear infinite alternate
// Experience: tall enough to read, as long as the health well.
.hero-frame__xp
  --fbar-h: max(8px, calc(clamp(0.5rem, 2vmin, 0.72rem) * var(--hud-s, 1)))
  margin-left: var(--well-l)
  margin-right: var(--well-r)

.rested
  padding: 0 0.35em
  border: var(--bc-ol-thin) solid var(--bc-ink)
  border-radius: var(--bc-r-sm)
  background: var(--bc-purple)
  color: var(--bc-text)
  font-size: max(10px, calc(clamp(0.6rem, 2.4vmin, 0.8rem) * var(--hud-s, 1)))
  font-weight: 900
.hero-frame__row
  display: flex
  align-items: center
  gap: 0.4rem
  min-height: 1.1rem
  margin-top: clamp(1px, 0.4vmin, 3px)
  margin-left: var(--well-l)
// The purse: gold on a dark plate.
.gold
  position: relative
  pointer-events: auto
  touch-action: manipulation
  display: inline-flex
  align-items: center
  gap: 0.25em
  padding: 0.14em 0.6em 0.14em 0.25em
  border: var(--bc-ol-thin) solid var(--bc-ink)
  border-radius: var(--bc-r-pill)
  background: linear-gradient(180deg, var(--bc-slate) 0, var(--bc-slate) 46%, var(--bc-slate-deep) 46%, var(--bc-slate-deep) 100%)
  color: var(--bc-text-gold)
  font-size: max(10px, calc(clamp(0.7rem, 2.8vmin, 0.98rem) * var(--hud-s, 1)))
  line-height: 1
  text-shadow: var(--bc-text-outline-thin)
  // A small purse keeps a 28 px tap: an invisible halo round the chip.
  &::before
    content: ''
    position: absolute
    inset: -6px -4px
.gold__icon
  width: 1.1em
  height: 1.1em
  user-select: none
  -webkit-user-drag: none
.statuses
  display: inline-flex
  gap: 2px
.statuses__icon
  width: calc(clamp(0.95rem, 4vmin, 1.4rem) * var(--hud-s, 1))
@keyframes level-pop
  0%
    transform: scale(1)
  18%
    transform: scale(2.1)
    filter: brightness(1.8)
  45%
    transform: scale(1.7)
    filter: brightness(1.3)
  100%
    transform: scale(1)
    filter: none
@keyframes xp-glint
  0%, 100%
    stroke: var(--bc-purple-hi)
  50%
    stroke: var(--bc-white)
@keyframes level-ring
  from
    transform: scale(0.8)
    opacity: 1
  to
    transform: scale(2.6)
    opacity: 0
@keyframes chip-in
  from
    transform: scale(0)
  to
    transform: scale(1)
// Two quick hops with a squash on landing, then a rest until the next round.
@keyframes points-hop
  0%, 34%, 100%
    transform: translateY(0) scale(1, 1)
  6%
    transform: translateY(-26%) scale(0.94, 1.08)
  13%
    transform: translateY(0) scale(1.1, 0.9)
  19%
    transform: translateY(-13%) scale(0.97, 1.04)
  26%
    transform: translateY(0) scale(1.05, 0.95)
@keyframes heat-over
  from
    opacity: 1
  to
    opacity: 0.55
@media (prefers-reduced-motion: reduce)
  .hero-frame__points, .hero-frame__heat.is-over, .hero-frame__level.is-pop, .hero-frame__level.is-pop::after, .chip-enter-active, .hero-frame__face.is-rested .xpring__band
    animation: none
</style>
