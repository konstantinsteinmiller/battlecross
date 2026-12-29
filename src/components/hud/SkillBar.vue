<template lang="pug">
  div.skill-bar(:class="{ 'is-mouse': hud.device === 'mouse', 'is-lite': lite, 'is-wide': wide }")
    //- Why the skills are padlocked (#playtest-weakspots round 2 #3: a knock-down locked them with no word): its icon and name.
    div.skill-bar__cc(v-if="ccId" :key="ccId" role="status" data-skill-cc)
      span.skill-bar__cc-disc
        ArtIcon.skill-bar__cc-icon(:glyph="`status.${ccId}`" :tint="statusTint(ccId)" :src="ICON_ART.get(`status-${ccId}`)" frame="round")
      span.skill-bar__cc-word {{ t(`status.${ccId}`) }}
    //- The dodge roll (every class): beside the bar, nearest the thumb's sweep.
    button.roll(
      ref="rollBtn"
      type="button"
      data-roll
      :class="{ 'is-ready': rollReady }"
      :aria-label="t('hud.roll')"
      @pointerdown.prevent="onRoll"
    )
      FSocket.slot__socket(shape="round" tint="var(--bc-gold)" metal="steel" art="skill-frame-potion")
        span.slot__face.roll__face
          svg.roll__mark(viewBox="0 0 48 48" aria-hidden="true" focusable="false")
            path(d="M24 7a17 17 0 1 1-15.6 10.2l-4.6-2 5.8-9.2 6.6 8.6-4.6-.4A11.6 11.6 0 1 0 24 12.4z")
            path.roll__dash(d="M3 31h9M5 37h9M9 43h8")
        template(#over)
          span.slot__cd(ref="rollCd")
          span.slot__num(ref="rollNum")
        template(#badge)
          KeyCap.slot__key(v-if="hud.device === 'mouse'" :code="rollCode")
      span.slot__flash(aria-hidden="true")
      //- The tutorial's dodge stop: the world waits for this button.
      span.slot__stop(v-if="hud.rollStop" data-roll-stop role="img" :aria-label="t('hud.rollStop')")
        InputGlyph(kind="finger" mode="tap")
    //- The six actives. Only filled slots are drawn; `data-skill-slot` keeps
    //- the real slot number for the coach and the keys.
    button.slot(
      v-for="s in filled"
      :key="s.slot"
      type="button"
      :data-skill-slot="s.slot"
      :class="{ 'is-ready': s.v.ready, 'is-nomana': s.v.noMana && !s.v.locked, 'is-locked': s.v.locked, 'is-aiming': aiming === s.slot, 'is-denied': shaking === s.slot, 'is-nudge': hud.skillNudge === s.slot && shaking !== s.slot && aiming !== s.slot }"
      :style="{ '--tint': s.def.color, '--i': s.slot }"
      :aria-label="t(`skill.${s.v.id}.name`)"
      @pointerdown.prevent="onDown($event, s.slot)"
      @pointermove="onMove"
      @pointerup="onUp"
      @pointercancel="onCancel"
      @contextmenu.prevent
    )
      FSocket.slot__socket(shape="square" :tint="s.def.color" gem art="skill-frame")
        span.slot__face
          SkillIcon(:id="s.v.id")
        template(#over)
          span.slot__wash(aria-hidden="true")
          span.slot__shine(aria-hidden="true")
          span.slot__cd(:ref="(el) => setCd(el, s.slot)")
          GameIcon.slot__lock(v-if="s.v.locked" name="lock")
          span.slot__num(:ref="(el) => setNum(el, s.slot)")
        template(#badge)
          //- A chi finisher shows the beads it will spend (#152).
          span.slot__chi(v-if="CHI_SPENDERS.has(s.def.id)" :data-chi="hud.chi" :style="{ '--chi': statusTint('chi') }" aria-hidden="true")
            i(v-for="b in CHI_BEADS" :key="b" :class="{ on: b <= hud.chi }")
          span.slot__cost(v-if="s.def.mana > 0") {{ s.def.mana }}
          span.slot__cost.slot__cost--hp(v-else-if="s.def.hpCost") {{ s.def.hpCost }}%
          KeyCap.slot__key(v-if="hud.device === 'mouse'" :code="keyCode(s.slot)")
      //- Dragged off the button: the arrow says "let go on the field".
      span.slot__aim(aria-hidden="true")
        GameIcon(name="up")
      //- The tutorial's shield-bash stop (#216): the world waits for this skill.
      span.slot__stop(v-if="hud.bashStop && hud.bashSlot === s.slot" data-bash-stop role="img" :aria-label="t('hud.bashStop', { skill: t(`skill.${s.v.id}.name`) })")
        InputGlyph(kind="finger" mode="tap")
      span.slot__flash(aria-hidden="true")
    //- The belt: one tap each, never aimed. A flask with nothing left dims
    //- but stays, so the bar never jumps.
    button.slot.slot--potion(
      ref="potionBtn"
      type="button"
      data-potion
      :class="{ 'is-empty': hud.potions <= 0, 'is-ready': hud.potionReady && hud.potions > 0 }"
      :aria-label="t('hud.potion', { n: hud.potions })"
      @pointerdown.prevent="onPotion"
    )
      FSocket.slot__socket(shape="round" tint="var(--bc-red)" cork art="skill-frame-potion")
        span.slot__face.flask
          span.flask__liquid(:style="{ transform: `translateY(${healthLevel}%)` }")
          img.flask__mark(v-if="ICON_ART.get('mark-potion-health')" :src="ICON_ART.get('mark-potion-health')" alt="" aria-hidden="true" draggable="false")
          svg.flask__mark(v-else :viewBox="MARKS['potion-health'].viewBox" aria-hidden="true" focusable="false")
            path(:d="MARKS['potion-health'].d")
        template(#over)
          span.slot__shine(aria-hidden="true")
          span.slot__cd(ref="potionCd")
          span.slot__num(ref="potionNum")
        template(#badge)
          span.slot__count {{ hud.potions }}
          KeyCap.slot__key(v-if="hud.device === 'mouse'" :code="potionCode")
      span.slot__flash(aria-hidden="true")
      //- The opening fight's potion stop (#154): the world waits for this flask.
      span.slot__stop(v-if="hud.potionStop" data-potion-stop role="img" :aria-label="t('hud.potionStop')")
        InputGlyph(kind="finger" mode="tap")
    //- The stop's lightbox: the screen darkens round a hole over the flask and
    //- its arrow, the line to read sits in the middle. Taps go through the hole.
    Teleport(to="body")
      div.potion-spot(v-if="hud.potionStop && spot" data-potion-spot aria-hidden="true")
        span.potion-spot__hole(:style="spot")
        span.potion-spot__text {{ t('hud.potionStop') }}
    //- The dodge stop's lightbox, the same as the potion's: a hole over the dodge button, the line to read and the key to press.
    Teleport(to="body")
      div.potion-spot(v-if="hud.rollStop && rollSpot" data-roll-spot aria-hidden="true")
        span.potion-spot__hole(:style="rollSpot")
        span.potion-spot__text
          | {{ t('hud.rollStop') }}
          span.roll-spot__keys(v-if="hud.device === 'mouse'")
            KeyCap.roll-spot__key(:code="rollCode")
            span.roll-spot__name(v-if="boundCode(rollCode) === 'Space'") {{ t('hud.rollStopKey') }}
    //- The shield-bash stop's lightbox: a hole over the stun skill's button, what to do, and the key to press.
    Teleport(to="body")
      div.potion-spot(v-if="hud.bashStop && bashSpot" data-bash-spot aria-hidden="true")
        span.potion-spot__hole(:style="bashSpot")
        span.potion-spot__text
          | {{ t('hud.bashStop', { skill: t(`skill.${hud.skills[hud.bashSlot]?.id}.name`) }) }}
          span.roll-spot__keys(v-if="hud.device === 'mouse'")
            KeyCap.roll-spot__key(:code="keyCode(hud.bashSlot)")
    //- A new player's mana flask arrives with the first mana potion (`coach/reveal.ts`).
    Transition(name="reveal")
      button.slot.slot--potion.slot--mana(
        v-if="revealed('mana')"
        type="button"
        data-mana-potion
        :class="{ 'is-empty': hud.manaPotions <= 0, 'is-ready': hud.manaPotionReady && hud.manaPotions > 0, 'is-glow': glowing('mana') }"
        :aria-label="t('hud.manaPotion', { n: hud.manaPotions })"
        @pointerdown.prevent="onManaPotion"
      )
        FSocket.slot__socket(shape="round" tint="var(--bc-blue)" metal="steel" cork art="skill-frame-potion")
          span.slot__face.flask
            span.flask__liquid(:style="{ transform: `translateY(${manaLevel}%)` }")
            img.flask__mark(v-if="ICON_ART.get('mark-potion-mana')" :src="ICON_ART.get('mark-potion-mana')" alt="" aria-hidden="true" draggable="false")
            svg.flask__mark(v-else :viewBox="MARKS['potion-mana'].viewBox" aria-hidden="true" focusable="false")
              path(:d="MARKS['potion-mana'].d")
          template(#over)
            span.slot__shine(aria-hidden="true")
            span.slot__cd(ref="manaCd")
            span.slot__num(ref="manaNum")
          template(#badge)
            span.slot__count {{ hud.manaPotions }}
            KeyCap.slot__key(v-if="hud.device === 'mouse'" :code="manaPotionCode")
        span.slot__flash(aria-hidden="true")
    //- The third flask (#87): the elixir the alchemist brewed, carried once
    //- there is one. Its little arrow turns it to the next kind carried.
    Transition(name="reveal")
      div.slot.slot--potion.slot--elixir(
        v-if="hud.elixirKinds > 0"
        data-elixir
        :style="{ '--tint': elixirDef ? elixirDef.colour : 'var(--bc-off-deep)' }"
        :class="{ 'is-empty': hud.elixirs <= 0, 'is-ready': hud.elixirReady && hud.elixirs > 0 }"
      )
        button.slot__hit(
          type="button"
          :aria-label="elixirDef ? t('hud.elixir', { name: t(`status.${elixirDef.status}`), n: hud.elixirs }) : t('hud.elixirNext')"
          @pointerdown.prevent="onElixir"
        )
        FSocket.slot__socket(shape="round" :tint="elixirDef ? elixirDef.colour : undefined" cork art="skill-frame-potion")
          span.slot__face.flask
            span.flask__liquid(:style="{ transform: `translateY(${elixirLevel}%)` }")
            span.flask__glyph(v-if="elixirDef")
              ArtIcon(:glyph="`mark.elixir.${elixirDef.id}`" :tint="elixirDef.colour" frame="none")
          template(#over)
            span.slot__shine(aria-hidden="true")
            span.slot__cd(ref="elixirCd")
            span.slot__num(ref="elixirNum")
          template(#badge)
            span.slot__count {{ hud.elixirs }}
            KeyCap.slot__key(v-if="hud.device === 'mouse'" :code="elixirCode")
        button.slot__swap(
          v-if="hud.elixirKinds > 1"
          type="button"
          :aria-label="t('hud.elixirNext')"
          @pointerdown.prevent="onElixirNext"
        )
          GameIcon(name="replay" drawn)
        span.slot__flash(aria-hidden="true")
</template>

<script setup lang="ts">
/**
 * The skill buttons (GDD §7). A tap casts at the locked target; a drag from
 * the button onto the field AIMS — the mode draws the preview under the
 * finger and the skill is cast where it is let go. Letting go back on the
 * button cancels.
 *
 * Each button is a socket (`FSocket`): a metal frame with the skill's class
 * colour inlaid and a gem on its crown, the icon set in it under glass. The
 * two flasks on the belt are round sockets under a cork, and the liquid in
 * them stands as high as there are flasks left.
 *
 * Cooldowns are painted from the HUD ticker straight into the DOM (a conic
 * clock and the seconds left): nothing here re-renders per frame. The moment
 * a cooldown ends the button pops and flashes — one compositor animation,
 * started from the same ticker.
 */
import { computed, onMounted, onUnmounted, ref, watch, type ComponentPublicInstance } from 'vue'
import { useI18n } from 'vue-i18n'
import { addHudTicker, hud, hudLive } from '@/game/state/hud'
import { ACTIVE_SLOTS, SKILL_BY_ID, type SkillDef } from '@/game/data/skills'
import { input } from '@/game/boot'
import { touchFirst } from '@/game/engine/input'
import { DEFAULT_BINDINGS, boundCode } from '@/game/engine/keyBindings'
import { sceneQuality } from '@/game/engine/quality'
import FSocket from '@/components/atoms/FSocket.vue'
import GameIcon from '@/components/icons/GameIcon.vue'
import { ICON_ART } from '@/game/assets/overrides'
import { fmt2 } from '@/utils/format'
import { MARKS } from '@/components/icons/marks'
import SkillIcon from '@/components/art/SkillIcon.vue'
import KeyCap from '@/components/glyphs/KeyCap.vue'
import InputGlyph from '@/components/glyphs/InputGlyph.vue'
import { glowing, revealed } from '@/game/coach/reveal'
import ArtIcon from '@/components/art/ArtIcon.vue'
import { CHI_BEADS, CHI_SPENDERS } from '@/game/state/statusView'
import { statusTint } from '@/components/art/tints'
import { HARD_CC, type StatusId } from '@/game/sim/types'
import { ELIXIR_BY_ID, ELIXIR_CAP, isElixir } from '@/game/data/elixirs'

const { t } = useI18n()
const props = defineProps<{
  /** A picture of it for `PaintWarm.vue`: drawn with stand-in content, whatever the game is at. */
  sample?: boolean
}>()

/** A weak phone gets the buttons without their idle shimmer. */
const lite = sceneQuality() === 'low'

/** Two skills for the picture (`sample`). */
const SAMPLE = ['shieldSlam', 'fireball']
const filled = computed(() => {
  const out: Array<{ slot: number; v: (typeof hud.skills)[number]; def: SkillDef }> = []
  const skills = props.sample ? SAMPLE.map((id, i) => ({ ...hud.skills[i]!, id, ready: i === 0, locked: i === 1 })) : hud.skills
  skills.forEach((v, slot) => {
    const def = v.id ? SKILL_BY_ID[v.id] : undefined
    if (def) out.push({ slot, v, def })
  })
  return out
})

/** More than nine buttons (eight skills and the flasks, #95): four across on
 *  a touch screen, so the bar stays three rows high. */
const wide = computed(() => filled.value.length + 1 + (revealed('mana') ? 1 : 0) + (hud.elixirKinds > 0 ? 1 : 0) > 9)

const keyCode = (slot: number): string => DEFAULT_BINDINGS[`skill${slot + 1}` as 'skill1'][0]!
const potionCode = DEFAULT_BINDINGS.potion[0]!
const rollCode = DEFAULT_BINDINGS.roll[0]!
const manaPotionCode = DEFAULT_BINDINGS.manaPotion[0]!
const elixirCode = DEFAULT_BINDINGS.elixir[0]!

/** How far the liquid is pushed down its flask, in % of the window: a full
 *  belt fills it to the neck, the last flask still shows a puddle. */
const level = (n: number, max: number): number => {
  if (n <= 0) return 100
  const full = Math.max(1, max)
  return Math.round((1 - Math.min(1, n / full)) * 52 + 18)
}
const healthLevel = computed(() => level(hud.potions, hud.potionsMax))
const manaLevel = computed(() => level(hud.manaPotions, hud.manaPotionMax))
const elixirDef = computed(() => (isElixir(hud.elixir) ? ELIXIR_BY_ID[hud.elixir] : null))
const elixirLevel = computed(() => level(hud.elixirs, ELIXIR_CAP))

// ── Cooldown clocks (direct DOM) ─────────────────────────────────────────────
const cdEls: Array<HTMLElement | null> = Array.from({ length: ACTIVE_SLOTS }, () => null)
const numEls: Array<HTMLElement | null> = Array.from({ length: ACTIVE_SLOTS }, () => null)
const shown: number[] = Array.from({ length: ACTIVE_SLOTS }, () => -1)
const potionCd = ref<HTMLElement | null>(null)
const potionNum = ref<HTMLElement | null>(null)
const manaCd = ref<HTMLElement | null>(null)
const manaNum = ref<HTMLElement | null>(null)
const elixirCd = ref<HTMLElement | null>(null)
const elixirNum = ref<HTMLElement | null>(null)
const rollCd = ref<HTMLElement | null>(null)
const rollNum = ref<HTMLElement | null>(null)
const rollReady = ref(true)
let rollShown = -1
let potionShown = -1
let manaShown = -1
let elixirShown = -1
type RefEl = Element | ComponentPublicInstance | null
const setCd = (el: RefEl, slot: number): void => { cdEls[slot] = el as HTMLElement | null; shown[slot] = -1 }
const setNum = (el: RefEl, slot: number): void => { numEls[slot] = el as HTMLElement | null; shown[slot] = -1 }

const reduced = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches

/** A cooldown just ended: the button pops and its face flashes white. */
const pop = (cd: HTMLElement): void => {
  const slot = cd.closest('.slot') as HTMLElement | null
  if (!slot || reduced || typeof slot.animate !== 'function') return
  const socket = slot.querySelector('.slot__socket') as HTMLElement | null
  const flash = slot.querySelector('.slot__flash') as HTMLElement | null
  socket?.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.17)', offset: 0.3 }, { transform: 'scale(0.97)', offset: 0.62 }, { transform: 'scale(1)' }], { duration: 420, easing: 'ease-out' })
  flash?.animate([{ opacity: 0.95, transform: 'scale(0.8)' }, { opacity: 0, transform: 'scale(1.45)' }], { duration: 460, easing: 'ease-out', fill: 'both' })
}

const paint = (cd: HTMLElement | null, num: HTMLElement | null, left: number, max: number, last: number): number => {
  // Quantised to 1/60 of the dial and a tenth of a second: a still clock
  // writes nothing.
  const q = left <= 0 ? 0 : Math.max(1, Math.round((left / Math.max(0.01, max)) * 60)) * 1000 + Math.ceil(left * (left < 3 ? 10 : 1))
  if (q === last) return last
  if (cd) {
    cd.style.opacity = left > 0 ? '1' : '0'
    cd.style.setProperty('--cd', String(Math.min(1, left / Math.max(0.01, max))))
    if (q === 0 && last > 0) pop(cd)
  }
  if (num) num.textContent = left <= 0 ? '' : left < 3 ? fmt2(Math.round(left * 10) / 10) : String(Math.ceil(left))
  return q
}

let removeTicker: (() => void) | null = null
onMounted(() => {
  removeTicker = addHudTicker(() => {
    for (let s = 0; s < ACTIVE_SLOTS; s++) {
      if (cdEls[s]) shown[s] = paint(cdEls[s]!, numEls[s]!, hudLive.cd[s]!, hudLive.cdMax[s]!, shown[s]!)
    }
    potionShown = paint(potionCd.value, potionNum.value, hudLive.potionCd, hudLive.potionCdMax, potionShown)
    manaShown = paint(manaCd.value, manaNum.value, hudLive.manaPotionCd, hudLive.manaPotionCdMax, manaShown)
    elixirShown = paint(elixirCd.value, elixirNum.value, hudLive.elixirCd, hudLive.elixirCdMax, elixirShown)
    rollShown = paint(rollCd.value, rollNum.value, hudLive.rollCd, hudLive.rollCdMax, rollShown)
    if (rollReady.value !== hudLive.rollCd <= 0) rollReady.value = hudLive.rollCd <= 0
  })
})
onUnmounted(() => {
  removeTicker?.()
  release()
  cancelAnimationFrame(spotRaf)
  cancelAnimationFrame(rollRaf)
  cancelAnimationFrame(bashRaf)
})

// ── The potion stop's lightbox (#154) ────────────────────────────────────────
/** The hole over the flask and the arrow above it, in viewport px; followed
 *  every frame while the stop is up (the bar can reflow, the phone can turn). */
const potionBtn = ref<HTMLElement | null>(null)
const spot = ref<Record<string, string> | null>(null)
let spotRaf = 0
const followSpot = (): void => {
  const r = potionBtn.value?.getBoundingClientRect()
  if (r && r.width > 0) {
    const pad = r.width * 0.16
    const next = { left: `${r.left - pad}px`, top: `${r.top - r.height * 1.05}px`, width: `${r.width + pad * 2}px`, height: `${r.height * 2.05 + pad}px` }
    const s = spot.value
    if (!s || s.left !== next.left || s.top !== next.top || s.width !== next.width || s.height !== next.height) spot.value = next
  }
  if (hud.potionStop) spotRaf = requestAnimationFrame(followSpot)
}
watch(() => hud.potionStop, (on) => {
  cancelAnimationFrame(spotRaf)
  if (on) followSpot()
  else spot.value = null
}, { immediate: true })

// ── The dodge stop's lightbox ────────────────────────────────────────────────
const rollBtn = ref<HTMLElement | null>(null)
const rollSpot = ref<Record<string, string> | null>(null)
let rollRaf = 0
const followRollSpot = (): void => {
  const r = rollBtn.value?.getBoundingClientRect()
  if (r && r.width > 0) {
    const pad = r.width * 0.16
    const next = { left: `${r.left - pad}px`, top: `${r.top - r.height * 1.05}px`, width: `${r.width + pad * 2}px`, height: `${r.height * 2.05 + pad}px` }
    const s = rollSpot.value
    if (!s || s.left !== next.left || s.top !== next.top || s.width !== next.width || s.height !== next.height) rollSpot.value = next
  }
  if (hud.rollStop) rollRaf = requestAnimationFrame(followRollSpot)
}
watch(() => hud.rollStop, (on) => {
  cancelAnimationFrame(rollRaf)
  if (on) followRollSpot()
  else rollSpot.value = null
}, { immediate: true })

// ── The shield-bash stop's lightbox (#216) ───────────────────────────────────
const bashSpot = ref<Record<string, string> | null>(null)
let bashRaf = 0
const followBashSpot = (): void => {
  const r = document.querySelector<HTMLElement>(`[data-skill-slot="${hud.bashSlot}"]`)?.getBoundingClientRect()
  if (r && r.width > 0) {
    const pad = r.width * 0.16
    const next = { left: `${r.left - pad}px`, top: `${r.top - r.height * 0.75}px`, width: `${r.width + pad * 2}px`, height: `${r.height * 1.75 + pad}px` }
    const s = bashSpot.value
    if (!s || s.left !== next.left || s.top !== next.top || s.width !== next.width || s.height !== next.height) bashSpot.value = next
  }
  if (hud.bashStop) bashRaf = requestAnimationFrame(followBashSpot)
}
watch(() => hud.bashStop, (on) => {
  cancelAnimationFrame(bashRaf)
  if (on) followBashSpot()
  else bashSpot.value = null
}, { immediate: true })

// ── Tap and drag-to-aim ──────────────────────────────────────────────────────
/** How far a finger must leave its press point before the press is an aim. */
const AIM_TRAVEL = 18
const aiming = ref(-1)
let press: { slot: number; id: number; x0: number; y0: number; el: HTMLElement; live: boolean } | null = null

const device = (e: PointerEvent): void => {
  input.touched = true
  input.anyPressed = true
  input.device = e.pointerType !== 'mouse' || touchFirst() ? 'touch' : 'mouse'
}

const release = (): void => {
  if (press) { try { press.el.releasePointerCapture(press.id) } catch { /* already gone */ } }
  press = null
  aiming.value = -1
  input.aimSlot = -1
  input.aimLive = false
}

const onDown = (e: PointerEvent, slot: number): void => {
  if (e.pointerType === 'mouse' && e.button !== 0) return
  device(e)
  const el = e.currentTarget as HTMLElement
  try { el.setPointerCapture(e.pointerId) } catch { /* not capturable */ }
  press = { slot, id: e.pointerId, x0: e.clientX, y0: e.clientY, el, live: false }
}

const onMove = (e: PointerEvent): void => {
  if (!press || e.pointerId !== press.id) return
  if (!press.live && Math.hypot(e.clientX - press.x0, e.clientY - press.y0) > AIM_TRAVEL) {
    press.live = true
    aiming.value = press.slot
  }
  if (press.live) {
    input.aimSlot = press.slot
    input.aimLive = true
    input.aimX = e.clientX
    input.aimY = e.clientY
  }
}

const onUp = (e: PointerEvent): void => {
  if (!press || e.pointerId !== press.id) return
  const p = press
  if (!p.live) input.skillTap = p.slot
  else {
    // Let go back on the button: the aim is called off.
    const r = p.el.getBoundingClientRect()
    const back = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom
    if (!back) {
      input.aimDrop = p.slot
      input.aimDropX = e.clientX
      input.aimDropY = e.clientY
    }
  }
  release()
}

const onCancel = (e: PointerEvent): void => {
  if (press && e.pointerId === press.id) release()
}

const onPotion = (e: PointerEvent): void => {
  device(e)
  input.potionQueued = true
}
const onRoll = (e: PointerEvent): void => {
  device(e)
  input.rollQueued = true
}
const onManaPotion = (e: PointerEvent): void => {
  device(e)
  input.manaPotionQueued = true
}
const onElixir = (e: PointerEvent): void => {
  device(e)
  input.elixirQueued = true
}
const onElixirNext = (e: PointerEvent): void => {
  device(e)
  input.elixirNextQueued = true
}

/** The hard control the hero is under (stunned, knocked down, frozen …), if any: the bar says it over its padlocks. */
const ccId = computed(() => hud.statuses.find(s => HARD_CC.has(s.id as StatusId))?.id ?? '')

/** The slot whose press was just refused: its button shakes for a moment (#playtest-weakspots round 2 #5). */
const shaking = ref(-1)
let shakeTimer = 0
watch(() => hud.deniedN, () => {
  window.clearTimeout(shakeTimer)
  // Off, then on in the next frame: a second refusal restarts the shake.
  shaking.value = -1
  requestAnimationFrame(() => {
    shaking.value = hud.deniedSlot
    shakeTimer = window.setTimeout(() => { shaking.value = -1 }, 380)
  })
})
onUnmounted(() => window.clearTimeout(shakeTimer))
</script>

<style scoped lang="sass">
@use '@/assets/css/cel'

.skill-bar
  --btn: max(36px, calc(clamp(2.9rem, 14.5vmin, 4.9rem) * var(--hud-s, 1)))
  --gap: max(4px, calc(clamp(0.3rem, 1.5vmin, 0.6rem) * var(--hud-s, 1)))
  // Thumb reach on a phone: three across, filled from the bottom-right corner
  // — the first skills nearest the thumb, the belt on the row above them.
  display: flex
  flex-flow: row-reverse wrap-reverse
  align-content: flex-start
  width: calc(var(--btn) * 3 + var(--gap) * 2)
  gap: var(--gap)
  pointer-events: none
  &.is-wide
    --btn: max(36px, calc(clamp(2.7rem, 13.5vmin, 4.6rem) * var(--hud-s, 1)))
    width: calc(var(--btn) * 4 + var(--gap) * 3)
  // Desktop: one row, read left to right like its keys — the belt first.
  &.is-mouse
    --btn: max(36px, calc(clamp(3.3rem, 7.6vmin, 4.8rem) * var(--hud-s, 1)))
    flex-flow: row nowrap
    align-items: flex-end
    width: auto
    .slot--potion
      order: -1

.slot
  position: relative
  flex: 0 0 auto
  width: var(--btn)
  height: var(--btn)
  padding: 0
  border: 0
  border-radius: 24%
  background: none
  cursor: pointer
  pointer-events: auto
  touch-action: none
  -webkit-tap-highlight-color: transparent
  user-select: none
  -webkit-user-select: none
  // Down is a quick squash; letting go springs back past rest.
  transition: transform var(--bc-t-release) var(--bc-ease-bounce), filter 140ms ease-out
  +cel.focus-ring
  &:active
    transition-duration: var(--bc-t-press)
    transition-timing-function: ease-out
    transform: scale(0.9)
.slot--potion
  border-radius: 50%
  --tint: var(--bc-red)
.slot--mana
  --tint: var(--bc-blue)
// The elixir flask: a whole-button hit area under the socket's art, and a
// small arrow on its rim that turns it to the next kind.
.slot__hit
  position: absolute
  inset: 0
  z-index: 2
  padding: 0
  border: 0
  border-radius: 50%
  background: none
  cursor: pointer
  touch-action: none
  +cel.focus-ring
.slot--elixir:active
  transform: none
.slot--elixir:has(.slot__hit:active)
  transform: scale(0.9)
.slot__swap
  position: absolute
  z-index: 3
  right: -10%
  top: -6%
  width: 46%
  height: 46%
  padding: 9%
  border: 0
  border-radius: 50%
  +cel.tone('gold')
  background: var(--c)
  box-shadow: 0 0 0 2px var(--bc-ink), 0 2px 0 2px var(--bc-ink)
  color: var(--bc-ink)
  cursor: pointer
  touch-action: none
  :deep(svg)
    display: block
    width: 100%
    height: 100%
.flask__glyph
  position: absolute
  display: block
  left: 18%
  top: 16%
  width: 64%
  height: 68%
  :deep(.art-icon), :deep(svg)
    display: block
    width: 100%
    height: 100%

.slot__socket
  position: absolute
  inset: 0

// The icon under the glass. Cooling down it loses most of its colour.
.slot__face
  display: block
  filter: saturate(0.5) brightness(0.72)
  transition: filter 140ms ease-out
.is-ready .slot__face
  filter: none

// ── The roll ─────────────────────────────────────────────────────────────────
// Its own button, a size up, just left of the bar's bottom row.
.skill-bar
  position: relative
.roll
  position: absolute
  right: calc(100% + var(--gap) * 1.6)
  bottom: 0
  width: calc(var(--btn) * 1.12)
  height: calc(var(--btn) * 1.12)
  padding: 0
  border: 0
  border-radius: 50%
  background: none
  cursor: pointer
  pointer-events: auto
  touch-action: none
  -webkit-tap-highlight-color: transparent
  user-select: none
  -webkit-user-select: none
  transition: transform var(--bc-t-release) var(--bc-ease-bounce)
  +cel.focus-ring
  &:active
    transition-duration: var(--bc-t-press)
    transform: scale(0.9)
  .slot__num
    font-size: calc(var(--btn) * 0.36)
.roll__face
  background: radial-gradient(circle at 50% 40%, color-mix(in srgb, var(--bc-gold) 55%, var(--bc-white)) 0, var(--bc-gold) 70%)
.roll__mark
  position: absolute
  inset: 16%
  width: 68%
  height: 68%
  path
    fill: var(--bc-white)
    stroke: var(--bc-ink)
    stroke-width: 2.6
    stroke-linejoin: round
  .roll__dash
    fill: none
    stroke: var(--bc-white)
    stroke-width: 3
    stroke-linecap: round
    paint-order: stroke
.is-ready.roll .slot__face
  filter: none
.is-mouse .roll
  position: relative
  right: auto
  order: -2
  width: var(--btn)
  height: var(--btn)

// ── The flasks ───────────────────────────────────────────────────────────────
.flask
  overflow: hidden
.flask__liquid
  position: absolute
  inset: 0
  // Two-tone liquid under a pale meniscus.
  background: linear-gradient(180deg, color-mix(in srgb, var(--tint) 45%, var(--bc-white)) 0, color-mix(in srgb, var(--tint) 45%, var(--bc-white)) 7%, var(--tint) 7%, var(--tint) 62%, color-mix(in srgb, var(--tint) 72%, var(--bc-ink)) 62%)
  transition: transform 420ms var(--bc-ease-pop)
.flask__mark
  position: absolute
  inset: 20% 20% 16% 20%
  width: 60%
  height: 64%
  path
    fill: var(--bc-white)
    stroke: var(--bc-ink)
    stroke-width: 3.4
    stroke-linejoin: round

// ── States ───────────────────────────────────────────────────────────────────
// Out of mana: a cold blue wash, and the price turns red.
.slot__wash
  background: var(--bc-blue-deep)
  opacity: 0
  transition: opacity 140ms ease-out
  pointer-events: none
.is-nomana
  .slot__face
    filter: saturate(0.25) brightness(0.95)
  .slot__wash
    opacity: 0.46
  .slot__cost
    +cel.tone('red')
    animation: slot-short 0.9s ease-in-out infinite alternate
// The hard control's word over the bar: above its top row, centred. The game's one badge (the objective badge, `GoalTracker.vue`):
// the paper pill, ink outline and drop, its icon in a red disc as a foe's goal has it (owner, 2026-12-16: the dark slip with gold
// words was not the Battlecross badge).
.skill-bar__cc
  position: absolute
  left: 50%
  bottom: calc(100% + 0.35rem)
  translate: -50% 0
  display: inline-flex
  align-items: center
  gap: 0.4em
  min-height: max(28px, calc(clamp(2.2rem, 8.6vmin, 2.6rem) * var(--hud-s, 1)))
  padding: 0.15em 0.75em 0.15em 0.25em
  border: var(--bc-ol-thin) solid var(--bc-ink)
  border-radius: var(--bc-r-pill)
  background: linear-gradient(180deg, var(--bc-paper-hi) 0, var(--bc-paper-hi) 46%, var(--bc-paper) 46%, var(--bc-paper) 100%)
  box-shadow: var(--bc-drop)
  color: var(--bc-paper-ink)
  font-family: var(--font-ui)
  font-size: max(10px, calc(clamp(0.68rem, 2.9vmin, 0.98rem) * var(--hud-s, 1)))
  line-height: 1.1
  white-space: nowrap
  pointer-events: none
  animation: skill-cc-in 0.22s ease-out
.skill-bar__cc-disc
  flex: 0 0 auto
  display: grid
  place-items: center
  width: max(20px, calc(clamp(1.7rem, 6.6vmin, 2.05rem) * var(--hud-s, 1)))
  height: max(20px, calc(clamp(1.7rem, 6.6vmin, 2.05rem) * var(--hud-s, 1)))
  border: var(--bc-ol-thin) solid var(--bc-ink)
  border-radius: 50%
  background: linear-gradient(180deg, var(--bc-red-hi) 0, var(--bc-red-hi) 46%, var(--bc-red) 46%, var(--bc-red) 100%)
.skill-bar__cc-icon
  width: 78%
  height: 78%
  animation: skill-cc-spin 1.4s linear infinite
@keyframes skill-cc-in
  from
    opacity: 0
    scale: 0.7
@keyframes skill-cc-spin
  0%, 100%
    rotate: -12deg
  50%
    rotate: 12deg
// A skill that was never used, with a foe near (`coach/skillNudge.ts`): its button hops, twice every three seconds, and its
// socket is lit in its own colour, until it is pressed.
.is-nudge
  animation: slot-nudge 3s var(--bc-ease-bounce) infinite
  filter: drop-shadow(0 0 0.45em var(--tint)) drop-shadow(0 0 0.1em var(--bc-white))
@keyframes slot-nudge
  0%, 30%, 100%
    translate: 0 0
    scale: 1
  6%
    translate: 0 -22%
    scale: 1.1
  12%
    translate: 0 0
    scale: 0.96
  18%
    translate: 0 -12%
    scale: 1.05
  24%
    translate: 0 0
    scale: 1
// A refused press: a short shake.
.is-denied
  animation: slot-deny 0.34s ease-out
@keyframes slot-deny
  0%, 100%
    translate: 0 0
  15%
    translate: -5px 0
  35%
    translate: 5px 0
  55%
    translate: -3px 0
  75%
    translate: 2px 0
// Locked by a status: no colour, dull metal, a padlock.
.is-locked
  .slot__face
    filter: grayscale(1) brightness(0.45)
  :deep(.f-socket)
    --m-hi: var(--bc-off-hi)
    --m-lo: var(--bc-off-lo)
    --tint: var(--bc-off-deep)
.slot__socket :deep(.f-socket__well) .slot__lock
  inset: 24%
  width: 52%
  height: 52%
  color: var(--bc-text)
  filter: drop-shadow(0 2px 0 var(--bc-ink)) drop-shadow(1px 0 0 var(--bc-ink)) drop-shadow(-1px 0 0 var(--bc-ink)) drop-shadow(0 -1px 0 var(--bc-ink))
// Nothing left on the belt.
.is-empty
  .slot__face
    filter: grayscale(1) brightness(0.55)
  .slot__count
    +cel.tone('off')
  :deep(.f-socket)
    --m-hi: var(--bc-off-hi)
    --m-lo: var(--bc-off-lo)
// Aiming: the button lifts and glows in its class colour, under an arrow.
.is-aiming
  transform: scale(1.08)
  filter: drop-shadow(0 0 0.5em var(--tint)) drop-shadow(0 0 0.12em var(--bc-white))
  .slot__face
    filter: brightness(1.2)
  .slot__aim
    opacity: 1
    animation: slot-aim 0.6s ease-in-out infinite alternate
.slot__aim
  position: absolute
  left: 50%
  bottom: 100%
  width: 46%
  height: 46%
  margin-left: -23%
  color: var(--bc-text)
  opacity: 0
  filter: drop-shadow(0 2px 0 var(--bc-ink)) drop-shadow(1px 0 0 var(--bc-ink)) drop-shadow(-1px 0 0 var(--bc-ink)) drop-shadow(0 -1px 0 var(--bc-ink))
  pointer-events: none

// Ready and idle: a light slides across the glass now and then.
.slot__shine
  opacity: 0
  background: linear-gradient(105deg, transparent 0, transparent 38%, rgba(var(--bc-white-rgb), 0.7) 38%, rgba(var(--bc-white-rgb), 0.7) 50%, transparent 50%, transparent 56%, rgba(var(--bc-white-rgb), 0.45) 56%, rgba(var(--bc-white-rgb), 0.45) 61%, transparent 61%)
  transform: translateX(-110%)
  pointer-events: none
.is-ready .slot__shine
  opacity: 1
  animation: slot-shine 3.6s ease-in-out infinite
  animation-delay: calc(var(--i, 0) * 0.22s)
.is-lite .slot__shine
  display: none

// The cooldown clock: a dark sweep that shrinks as the skill comes back.
.slot__cd
  opacity: 0
  // (The gold hand at its front: a soft-edged wash alone did not say which way it runs, nor how fast.)
  --at: calc((1 - var(--cd, 0)) * 360deg)
  background: conic-gradient(rgba(var(--bc-ink-rgb), 0) var(--at), rgba(var(--bc-ink-rgb), 0.78) 0)
  // The hand only on the rim: it ran up to the number's first digit and read as a minus ("-1.2").
  &::after
    content: ''
    position: absolute
    inset: 0
    border-radius: inherit
    background: conic-gradient(transparent calc(var(--at) - 7deg), var(--bc-ink) 0 calc(var(--at) - 5deg), var(--bc-gold) 0 calc(var(--at) + 3deg), var(--bc-ink) 0 calc(var(--at) + 5deg), transparent 0)
    -webkit-mask: radial-gradient(circle closest-side, transparent 87%, black 89%)
    mask: radial-gradient(circle closest-side, transparent 87%, black 89%)
  pointer-events: none
.is-locked .slot__num
  // (Under the padlock: two signs in one place, and neither could be read. The clock goes on round it.)
  visibility: hidden
.slot__num
  display: flex
  align-items: center
  justify-content: center
  color: var(--bc-text)
  font-size: calc(var(--btn) * 0.34)
  line-height: 1
  text-shadow: var(--bc-text-outline)
  pointer-events: none

// The pop when a cooldown ends (driven from the ticker).
.slot__flash
  position: absolute
  inset: 4%
  border-radius: inherit
  background: var(--bc-white)
  opacity: 0
  pointer-events: none

// ── What hangs off the frame ─────────────────────────────────────────────────
.slot__cost, .slot__count
  +cel.tone('blue')
  position: absolute
  right: -7%
  bottom: -9%
  min-width: 1.7em
  padding: 0.1em 0.3em
  border-radius: var(--bc-r-pill)
  border: var(--bc-ol-thin) solid var(--bc-ink)
  +cel.fill(48%, 100%)
  color: var(--bc-text)
  font-size: calc(var(--btn) * 0.22)
  line-height: 1.1
  text-align: center
  text-shadow: var(--bc-text-outline-thin)
  box-shadow: 0 2px 0 var(--bc-ink)
  pointer-events: none
.slot__cost--hp
  +cel.tone('red')
// Chi beads along the top of a finisher: lit for every bead it will spend.
.slot__chi
  position: absolute
  left: 50%
  top: -10%
  display: flex
  gap: calc(var(--btn) * 0.025)
  transform: translateX(-50%)
  pointer-events: none
  i
    width: calc(var(--btn) * 0.12)
    height: calc(var(--btn) * 0.12)
    border: var(--bc-ol-thin) solid var(--bc-ink)
    border-radius: 50%
    background: var(--bc-slate-deep)
    &.on
      background: var(--chi)
      box-shadow: 0 0 calc(var(--btn) * 0.06) var(--chi)
.slot__count
  +cel.tone('gold')
.slot__key
  position: absolute
  left: -8%
  top: -14%
  font-size: calc(var(--btn) * 0.21)
  color: var(--bc-ink)
  pointer-events: none

// "Press this": the lessons' own tapping hand (owner: a hand, no yellow chevron). The buttons stand at the bottom of the screen, so it
// reaches down from above, its fingertip on the button.
.slot__stop
  position: absolute
  z-index: 3
  left: 50%
  bottom: 52%
  width: 112%
  height: 104%
  margin-left: -56%
  transform: rotate(180deg) scaleX(-1)
  pointer-events: none
  :deep(svg)
    width: 100%
    height: 100%
// The lightbox: one fixed layer under the modals (the pause menu still opens
// over it); the hole's huge shadow is the dark, so the flask shows untouched.
.potion-spot
  position: fixed
  inset: 0
  z-index: calc(var(--bc-z-modal) - 1)
  pointer-events: none
  animation: potion-spot-in 0.25s ease-out both
.potion-spot__hole
  position: fixed
  border-radius: 999px
  box-shadow: 0 0 0 200vmax rgba(6, 8, 20, 0.74), inset 0 0 0 3px var(--bc-gold)
.potion-spot__text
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
.roll-spot__keys
  display: flex
  align-items: center
  justify-content: center
  gap: 0.5em
  margin-top: 0.5em
.roll-spot__key
  font-size: 1.1em
@keyframes potion-spot-in
  from
    opacity: 0
@keyframes slot-shine
  0%, 62%
    transform: translateX(-110%)
  82%, 100%
    transform: translateX(110%)
@keyframes slot-aim
  from
    transform: translateY(0)
  to
    transform: translateY(-22%)
@keyframes slot-short
  from
    transform: scale(1)
  to
    transform: scale(1.14)
// ── The mana flask's arrival (a new player's first mana potion) ──────────────
// A pop with an overshoot; then a soft blue glow until it is first drunk.
.reveal-enter-active
  animation: slot-reveal 620ms cubic-bezier(0.34, 1.56, 0.64, 1) both
.slot--mana.is-glow::before
  content: ''
  position: absolute
  inset: -18%
  border-radius: 50%
  background: radial-gradient(circle, rgba(127, 208, 255, 0.6) 0, rgba(127, 208, 255, 0) 70%)
  animation: slot-glow 1.8s ease-in-out infinite
  pointer-events: none
@keyframes slot-reveal
  0%
    transform: scale(0)
    opacity: 0
  55%
    transform: scale(1.3)
    opacity: 1
  100%
    transform: scale(1)
@keyframes slot-glow
  0%, 100%
    opacity: 0.4
    transform: scale(0.94)
  50%
    opacity: 1
    transform: scale(1.1)
@media (prefers-reduced-motion: reduce)
  .is-ready .slot__shine, .is-nomana .slot__cost, .is-aiming .slot__aim, .reveal-enter-active, .slot--mana.is-glow::before, .is-denied, .is-nudge, .skill-bar__cc, .skill-bar__cc-icon
    animation: none
  .slot
    transition: none
</style>
