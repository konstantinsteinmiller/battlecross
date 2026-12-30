<template lang="pug">
  div.float-layer(aria-hidden="true")
    div.float-layer__flash(ref="flash")
    //- The painted frame at the edge: what he is under, a life running out, a blow.
    Transition(name="edge")
      div.float-layer__edge(v-if="edge" :key="edge" :class="{ 'is-painted': ART[edge] }" :style="frame(edge)" :data-edge="edge")
    div.float-layer__edge.float-layer__low(:class="{ on: low, 'is-painted': ART.danger }" :style="frame('danger')")
    div.float-layer__edge.float-layer__hurt(ref="hurt" :class="{ 'is-painted': ART.danger }" :style="frame('danger')")
    //- Where the blows come from: arcs round the hero.
    div.float-layer__hits(ref="hits")
    div.float-layer__texts(ref="host")
    TransitionGroup.toasts(name="toast" tag="div")
      div.toast(v-for="x in toasts" :key="x.id" :class="{ 'is-up': x.up }")
        span.toast__icon(v-if="x.item")
          //- A herb (#88): its own little drawing; anything else is an item.
          PlantIcon(v-if="x.item.startsWith('plant:')" :id="x.item.slice(6)")
          //- A nugget (#99).
          OreIcon(v-else-if="x.item.startsWith('ore:')" :id="x.item.slice(4)")
          ItemIcon(v-else :id="x.item")
        //- A find: its name on a band of its tier's colour.
        I18nT.toast__text(v-if="x.name" :keypath="x.key" tag="span" scope="global")
          template(#item)
            span.toast__name(:style="{ '--tier': x.tier }") {{ x.name }}
          //- Its other parameters, as they are (the first chest's blade says by how much, #277).
          template(v-for="(v, k) in x.rest" :key="k" #[k])
            span {{ v }}
        span.toast__text(v-else) {{ x.text }}
        //- Better than what is worn in its slot: the green arrow (`data/upgrade.ts`).
        span.toast__up(v-if="x.up")
          GameIcon(name="up")
    //- What came out of a chest: a parchment badge over it, the words and the thing itself.
    div.reward(v-for="r in rewards" :key="r.id" :class="`reward--${r.icon}`" :ref="el => showReward(el, r)" data-reward)
      span.reward__text {{ r.text }}
      span.reward__icon
        IconCoin(v-if="r.icon === 'coin'")
        GameIcon(v-else :name="r.icon === 'hits' ? 'sword' : r.icon === 'heal' ? 'heart' : 'flask'")
    //- A find's icon, popping out where it dropped and flying to the bag.
    div.fly(v-for="f in flies" :key="f.id" :ref="el => launch(el, f)")
      ItemIcon(:id="f.item")
</template>

<script setup lang="ts">
/**
 * Everything that pops and fades over the field: damage numbers, status
 * words, the white / red screen flashes and the toasts.
 *
 * The numbers are a fixed pool of spans driven by the Web Animations API —
 * one compositor animation per number, no per-frame style writes and no
 * reactive state. GDD §2.3 colours them: white for a normal hit, a bigger
 * gold one with a kick for a critical, green for healing, blue for mana,
 * violet for a status, red for what the hero takes, yellow for gold.
 */
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { GUILD_UI } from '@/use/guildUi'
import { Translation as I18nT, useI18n } from 'vue-i18n'
import { addHudTicker, hud, hudEvents, type TextKind } from '@/game/state/hud'
import { currentZone } from '@/game/boot'
import ItemIcon from '@/components/art/ItemIcon.vue'
import PlantIcon from '@/components/art/PlantIcon.vue'
import OreIcon from '@/components/art/OreIcon.vue'
import GameIcon from '@/components/icons/GameIcon.vue'
import IconCoin from '@/components/icons/IconCoin.vue'
import { flyCoins, thunk } from '@/components/game/fx'
import { FIRST_BLADE, ITEM_BY_ID, TIER_COLOR } from '@/game/data/items'
import { underBand } from '@/game/state/topBand'
import { beatsWorn } from '@/game/state/profile'
import { fmt } from '@/utils/format'
import { UI_ART } from '@/game/assets/overrides'
import { celebrateHud } from '@/game/state/celebrateHud'
import { freeSpot, sideWalls, type FloatBox } from './hudPlace'
import { createHitMarks, edgeFrame, edgeOf, type EdgeKind, type HitMarks } from './hudMarks'
import { CAM_PITCH } from '@/game/engine/camera'
import { readyCries, speakCry } from '@/game/audio/speech'
import { HIT_CRIES, createCryGate, createCryPicker } from '@/game/audio/hitCry'
import { afterFigures } from '@/game/assets/figureGate'

const { t, te, locale } = useI18n()
/** `warm`: a sample of everything that can fly up, for `PaintWarm.vue`: it hears nothing and says nothing. */
const props = defineProps<{ warm?: boolean }>()

/** The hero's cry as a blow lands (#284): one at a time, a breath between, never the same three times running. */
const pickCry = createCryPicker()
const cryGate = createCryGate()
const cry = (hard: boolean): void => {
  const now = performance.now() / 1000
  if (!cryGate.open(now)) return
  if (!cryGate.due(hard)) return
  const dur = speakCry(pickCry(hard), locale.value)
  if (dur > 0) cryGate.took(now, dur)
}
const host = ref<HTMLElement | null>(null)
const flash = ref<HTMLElement | null>(null)
const hurt = ref<HTMLElement | null>(null)
const hits = ref<HTMLElement | null>(null)
/** Painted once, then only shown and hidden. */
const FRAMES: Record<EdgeKind, string> = { danger: edgeFrame('danger'), frost: edgeFrame('frost'), venom: edgeFrame('venom'), fire: edgeFrame('fire') }
/** The guild look's painted ones (`edge-*`), over the whole screen; '' : the drawn frame. */
const ART: Record<EdgeKind, string> = { danger: UI_ART.get('edge-danger') ?? '', frost: UI_ART.get('edge-frost') ?? '', venom: UI_ART.get('edge-venom') ?? '', fire: UI_ART.get('edge-fire') ?? '' }
const frame = (k: EdgeKind): Record<string, string> => (ART[k] ? { backgroundImage: `url("${ART[k]}")` } : { borderImageSource: FRAMES[k] })
const edge = computed(() => hud.phase === 'play' && hud.hp > 0 ? edgeOf(hud.statuses.map(s => s.id)) : '')
const low = computed(() => hud.phase === 'play' && hud.hp > 0 && hud.hp < hud.maxHp * 0.3)

interface Toast { id: number; text: string; item: string; key: string; name: string; tier: string; up: boolean; rest?: Record<string, string | number> }
const toasts = ref<Toast[]>([])
let toastId = 0

/**
 * One toast at a time (#playtest-weakspots round 2 #3, #8: "Tusker grows fiercer!" and "The Goblin King joins the fight!" stood
 * one over the other, with a speech bubble beside them). The rest wait in line: a toast stays TOAST_MS alone, TOAST_BUSY_MS while
 * others wait; a boss's news goes to the front; at most TOAST_QUEUE wait (the oldest find is dropped, never a boss's news).
 */
const TOAST_MS = 2800
const TOAST_BUSY_MS = 1500
const TOAST_QUEUE = 4
const waiting: Toast[] = []
let toastTimer = 0
let toastShownAt = 0
const isBossNews = (key: string): boolean => key.startsWith('toast.boss') || key.startsWith('tusker.') || key === 'toast.rout'
const showNext = (): void => {
  window.clearTimeout(toastTimer)
  // Not across a film ("Potion belt refilled" lay over the Hollows' party): what is waiting comes after it.
  if (celebrateHud.active && waiting.length) {
    toasts.value = []
    hud.toastUp = false
    toastTimer = window.setTimeout(showNext, 400)
    return
  }
  const next = waiting.shift()
  toasts.value = next ? [next] : []
  hud.toastUp = !!next
  if (!next) return
  toastShownAt = performance.now()
  toastTimer = window.setTimeout(showNext, waiting.length ? TOAST_BUSY_MS : TOAST_MS)
}
const queueToast = (x: Toast): void => {
  if (isBossNews(x.key)) {
    let k = 0
    while (k < waiting.length && isBossNews(waiting[k]!.key)) k++
    waiting.splice(k, 0, x)
  } else waiting.push(x)
  while (waiting.length > TOAST_QUEUE) {
    const drop = waiting.findIndex(w => !isBossNews(w.key))
    waiting.splice(drop >= 0 ? drop : 0, 1)
  }
  if (!toasts.value.length) { showNext(); return }
  // Someone is waiting now: the one on screen has had its busy share already, or gets the rest of it.
  const left = TOAST_BUSY_MS - (performance.now() - toastShownAt)
  window.clearTimeout(toastTimer)
  toastTimer = window.setTimeout(showNext, Math.max(0, left))
}

/** A find on its way to the bag: from (x, y) on the surface. */
interface Fly { id: number; item: string; x: number; y: number; started: boolean }
const flies = ref<Fly[]>([])
/** Where finds fly to: the bag button where there is one (a town, the map),
 *  else the hero's own medallion — in a fight the hero carries them. */
const BAG = '[data-coach="menu-inventory"]'
const HERO = GUILD_UI ? '.hero-frame__portrait' : '.hero-frame__face'
/** The coins badge on the hero's frame: where coins found in the world fly to. */
const COINS = '[data-hud-coins]'
const launch = (el: unknown, f: Fly): void => {
  if (!(el instanceof HTMLElement) || f.started) return
  f.started = true
  const done = (): void => { flies.value = flies.value.filter(x => x.id !== f.id) }
  const layer = el.parentElement?.getBoundingClientRect()
  const goal = document.querySelector<HTMLElement>(BAG) ?? document.querySelector<HTMLElement>(HERO)
  if (!layer || !goal || reduced) { done(); return }
  const g = goal.getBoundingClientRect()
  const tx = g.left + g.width / 2 - layer.left
  const ty = g.top + g.height / 2 - layer.top
  el.style.left = `${f.x}px`
  el.style.top = `${f.y}px`
  const dx = tx - f.x
  const dy = ty - f.y
  const t0 = 'translate(-50%, -50%)'
  // Pops out of the beam with an overshoot, hangs a beat, then arcs over to the bag.
  const a = el.animate([
    { transform: `${t0} scale(0.2)`, opacity: 0, offset: 0 },
    { transform: `${t0} translate(0, -46px) scale(1.35)`, opacity: 1, offset: 0.16 },
    { transform: `${t0} translate(0, -40px) scale(1.1)`, opacity: 1, offset: 0.36 },
    { transform: `${t0} translate(${dx * 0.45}px, ${dy * 0.45 - 90}px) scale(0.85)`, opacity: 1, offset: 0.66 },
    { transform: `${t0} translate(${dx}px, ${dy}px) scale(0.35)`, opacity: 0.9, offset: 1 }
  ], { duration: 1250, easing: 'cubic-bezier(0.45, 0, 0.55, 1)', fill: 'both' })
  a.onfinish = () => {
    done()
    // The bag takes it: a little bump.
    goal.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.18)' }, { transform: 'scale(1)' }], { duration: 260, easing: 'ease-out' })
  }
}
const at = { x: 0, y: 0 }
const timers = new Set<ReturnType<typeof setTimeout>>()

/**
 * A number or a word over the field lived 820 ms (a critical 1050): "a red -1 flies off within half a second" (owner, 2026-12-14).
 * 80 % longer now; the pop at the start keeps its own speed (the offsets below are scaled), the hold is what grew.
 */
const FLOAT_MS = Math.round(820 * 1.8)
const FLOAT_CRIT_MS = Math.round(1050 * 1.8)
/**
 * A sentence that flies up to the right ("No enemies nearby!", owner 2026-12-15) is read, not glanced at: the numbers' curve is
 * through its readable part in half a second, so the sentence has a slower one (full strength for about a second).
 */
const FLOAT_SAY_MS = 1700
/** A chest's reward badge stays 2.5 times as long as a number did (owner, 2026-12-14). */
const REWARD_MS = Math.round(820 * 2.5)
interface Reward { id: number; text: string; icon: 'coin' | 'potion' | 'mana' | 'heal' | 'hits'; x: number; y: number; slot: number; started: boolean }
/** How many a blow struck is a glance, not something to read. */
const TALLY_MS = 1150
const rewards = ref<Reward[]>([])
let rewardId = 0
const showReward = (el: unknown, r: Reward): void => {
  if (!(el instanceof HTMLElement) || r.started) return
  r.started = true
  const ms = r.icon === 'hits' ? TALLY_MS : REWARD_MS
  el.style.left = `${r.x}px`
  el.style.top = `${r.y}px`
  // One over the other: the first find lowest.
  const up = `calc(-50% - ${r.slot} * 2.5em)`
  const t0 = `translate(-50%, ${up})`
  const done = (): void => { rewards.value = rewards.value.filter(x => x.id !== r.id) }
  if (typeof el.animate !== 'function') { const k = setTimeout(() => { timers.delete(k); done() }, ms); timers.add(k); return }
  const a = reduced
    ? el.animate([{ opacity: 1, transform: t0 }, { opacity: 1, transform: t0, offset: 0.9 }, { opacity: 0, transform: t0 }], { duration: ms, fill: 'both' })
    : el.animate([
      { opacity: 0, transform: `${t0} translate(0, 18px) scale(0.4)`, offset: 0 },
      { opacity: 1, transform: `${t0} translate(0, -4px) scale(1.16)`, offset: 0.07 },
      { opacity: 1, transform: `${t0} scale(1)`, offset: 0.13 },
      { opacity: 1, transform: `${t0} translate(0, -10px) scale(1)`, offset: 0.86 },
      { opacity: 0, transform: `${t0} translate(0, -26px) scale(0.92)`, offset: 1 }
    ], { duration: ms, easing: 'ease-out', fill: 'both' })
  a.onfinish = done
}

const POOL = 40
const pool: HTMLElement[] = []
/** Each element's running animation: cancelled by hand, since `getAnimations()`
 *  forces a style recalc on every call (one per damage number). */
const running = new WeakMap<HTMLElement, Animation>()
let next = 0
const p = { x: 0, y: 0 }
const reduced = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches

const SIZE: Record<TextKind, number> = { normal: 1, crit: 1.55, heal: 1.05, mana: 0.9, status: 0.82, hurt: 1.1, gold: 0.95, xp: 0.9 }

/** Where the last numbers and words stand, so the next one stands beside them. */
const resting: FloatBox[] = []
let restAt = 0
const spawn = (x: number, y: number, z: number, text: string, kind: TextKind, to?: 'right'): void => {
  const zone = currentZone()
  if (!zone || !zone.project(x, y, z, p)) return
  const el = pool[next]
  if (!el) return
  next = (next + 1) % POOL
  el.textContent = text
  el.className = `ft ft--${kind}`
  const s = SIZE[kind]
  // The GDD's curve: a pop past full size, a settle, then an arc up and out.
  const dx = to === 'right' ? 64 : (Math.random() - 0.5) * 46
  let rise = to === 'right' ? 70 : kind === 'crit' ? 78 : kind === 'status' ? 46 : 60
  const t0 = `translate(-50%, -50%)`
  // Where it comes to rest must be free (`hudPlace.freeSpot`); the letters' size is the stylesheet's (`.ft`).
  const em = Math.max(16, Math.min(27.2, Math.min(innerWidth, innerHeight) * 0.046)) * s
  const w = em * (text.length * 0.56 + (kind === 'crit' ? 1.1 : 0.2)), h = em * (kind === 'crit' ? 1.8 : 1.05)
  // Under the plates at the top, and under the screen's edge, its way ends: it starts no higher and rises no further (#fix-16).
  const top = underBand(p.x, w / 2) + h * 0.55 + 4
  if (p.y < top) p.y = top
  rise = Math.min(rise, Math.max(0, p.y - top))
  const restX = p.x + dx * 0.6, restY = p.y - rise * 0.62, now = performance.now()
  const move = to === 'right' ? { dx: 0, dy: 0 } : freeSpot(resting, restX, restY, w, h, now)
  const box = resting[restAt] ?? (resting[restAt] = { x: 0, y: 0, w: 0, h: 0, until: 0 })
  restAt = (restAt + 1) % 16
  box.x = restX + move.dx; box.y = restY + move.dy; box.w = w; box.h = h; box.until = now + (kind === 'crit' ? FLOAT_CRIT_MS : FLOAT_MS) * 0.72
  if (p.y + move.dy - rise < top) move.dy = Math.max(0, top + rise - p.y)
  el.style.left = `${p.x + move.dx}px`
  el.style.top = `${p.y + move.dy}px`
  running.get(el)?.cancel()
  if (reduced) {
    running.set(el, el.animate([{ opacity: 1, transform: `${t0} translate(0, -${rise * 0.4}px) scale(${s})` }, { opacity: 1, transform: `${t0} translate(0, -${rise * 0.4}px) scale(${s})`, offset: 0.7 }, { opacity: 0, transform: `${t0} translate(0, -${rise * 0.4}px) scale(${s})` }], { duration: Math.round(700 * 1.8), fill: 'both' }))
    return
  }
  // (The pop keeps the speed it had: its two offsets are the old ones over 1.8. It stays readable to 0.84, then goes.)
  running.set(el, el.animate([
    { opacity: 0, transform: `${t0} scale(${s * 0.4})`, offset: 0 },
    { opacity: 1, transform: `${t0} translate(${dx * 0.15}px, -${rise * 0.18}px) scale(${s * 1.42})`, offset: 0.072 },
    { opacity: 1, transform: `${t0} translate(${dx * 0.35}px, -${rise * 0.36}px) scale(${s})`, offset: 0.167 },
    { opacity: 1, transform: `${t0} translate(${dx * 0.8}px, -${rise * 0.86}px) scale(${s})`, offset: 0.84 },
    { opacity: 0, transform: `${t0} translate(${dx}px, -${rise}px) scale(${s * 0.86})`, offset: 1 }
  ], to === 'right' ? { duration: FLOAT_SAY_MS, easing: 'ease-out', fill: 'both' } : { duration: kind === 'crit' ? FLOAT_CRIT_MS : FLOAT_MS, easing: 'cubic-bezier(0.2, 0.8, 0.3, 1)', fill: 'both' }))
}

/** A toast's parameters may themselves be message keys ("item.x.name"). */
const resolve = (params?: Record<string, string | number>): Record<string, string | number> => {
  const out: Record<string, string | number> = {}
  for (const k in params) {
    const v = params[k]!
    out[k] = typeof v === 'string' && te(v) ? t(v) : v
  }
  return out
}

const pulse = (el: HTMLElement | null, strength: number, ms: number, color?: string): void => {
  if (!el) return
  if (color) el.style.background = color
  running.get(el)?.cancel()
  running.set(el, el.animate([{ opacity: Math.min(0.85, strength) }, { opacity: 0 }], { duration: ms, easing: 'ease-out', fill: 'both' }))
}

/** One of each number and word, the frames at the edge, an arc, a toast and a chest's badge. */
const sample = (): void => {
  const h = host.value
  if (!h || !hits.value) return
  const kinds = Object.keys(SIZE) as TextKind[]
  kinds.forEach((kind, i) => {
    const el = document.createElement('span')
    el.className = `ft ft--${kind}`
    el.textContent = '-12!'
    el.style.left = `${10 + i * 9}%`
    el.style.top = '45%'
    el.style.transform = `scale(${SIZE[kind]})`
    h.appendChild(el)
  })
  for (const el of [flash.value, hurt.value]) if (el) el.style.opacity = '0.5'
  if (flash.value) flash.value.style.background = '#fff'
  const arcs = createHitMarks(hits.value)
  arcs.hit(1, 0, 1)
  arcs.update(0.05, 0, 0, CAM_PITCH)
  hits.value.style.transform = 'translate(50vw, 50vh)'
  const id = ++toastId
  toasts.value = [{ id, text: t('continue'), item: FIRST_BLADE, key: '', name: '', tier: '', up: true }]
  rewards.value = [{ id, text: '+12', icon: 'coin', x: 200, y: 200, slot: 0, started: false }]
}

let removeTicker: (() => void) | null = null
onMounted(() => {
  if (props.warm) { sample(); return }
  // (The first level's figures go before its sounds.)
  void afterFigures('level').then(() => readyCries([...HIT_CRIES.weak, ...HIT_CRIES.hard], locale.value))
  const h = host.value
  if (h) {
    for (let i = 0; i < POOL; i++) {
      const el = document.createElement('span')
      el.className = 'ft'
      el.style.opacity = '0'
      h.appendChild(el)
      pool.push(el)
    }
  }
  const arcs: HitMarks | null = hits.value ? createHitMarks(hits.value) : null
  let arcsOn = false
  let last = performance.now()
  removeTicker = addHudTicker(() => {
    const now = performance.now()
    const dt = Math.min(0.1, (now - last) / 1000)
    last = now
    if (arcsOn && arcs) {
      const zone = currentZone()
      const hero = zone?.sim?.hero?.unit
      if (zone && hero && hits.value && zone.project(hero.x, hero.h * 0.5, hero.z, p)) hits.value.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px)`
      arcsOn = arcs.update(dt, hero?.x ?? 0, hero?.z ?? 0, CAM_PITCH)
    }
    if (!hudEvents.length) return
    for (const e of hudEvents) {
      if (e.t === 'num') {
        const n = Math.max(1, Math.round(e.amount))
        const sign = e.kind === 'heal' || e.kind === 'mana' || e.kind === 'gold' || e.kind === 'xp' ? '+' : e.kind === 'hurt' ? '-' : ''
        spawn(e.x, e.y, e.z, `${sign}${fmt(n)}${e.kind === 'crit' ? '!' : ''}`, e.kind)
      } else if (e.t === 'word') {
        spawn(e.x, e.y, e.z, te(e.key) ? t(e.key) : '', e.kind, e.to)
      } else if (e.t === 'toast') {
        const id = ++toastId
        const it = e.icon ? ITEM_BY_ID[e.icon] : undefined
        const nameKey = typeof e.params?.item === 'string' ? e.params.item : ''
        const params = resolve(e.params)
        const rest: Record<string, string | number> = {}
        for (const k in params) if (k !== 'item') rest[k] = params[k]!
        queueToast({
          id, text: t(e.key, params), item: e.icon ?? '', key: e.key, rest,
          name: it && nameKey && te(nameKey) ? t(nameKey) : '',
          tier: it ? TIER_COLOR[it.tier] ?? '' : '',
          up: !!it && beatsWorn(it.id)
        })
        const zone = currentZone()
        if (it && e.at && zone && zone.project(e.at.x, e.at.y, e.at.z, at)) {
          flies.value = [...flies.value.slice(-3), { id, item: it.id, x: at.x, y: at.y, started: false }]
        }
      } else if (e.t === 'reward') {
        const zone = currentZone()
        if (zone && zone.project(e.x, e.y, e.z, at)) {
          const text = e.amount !== undefined ? `+${fmt(Math.max(1, Math.round(e.amount)))}` : e.key && te(e.key) ? t(e.key) : ''
          rewards.value = [...rewards.value.slice(-5), { id: ++rewardId, text, icon: e.icon, x: at.x, y: at.y, slot: e.slot ?? 0, started: false }]
        }
      } else if (e.t === 'tally') {
        const zone = currentZone()
        if (zone && zone.project(e.x, e.y, e.z, at)) {
          // One at a time: the newest count is the one that matters. Beside the numbers of the same blow, never over them.
          const now = performance.now(), x = Math.min(window.innerWidth - 44, Math.max(44, at.x)), y = Math.max(at.y, underBand(at.x, 40) + 24)
          const move = freeSpot([...resting, ...sideWalls(window.innerWidth)], x, y, 84, 36, now)
          const box = resting[restAt] ?? (resting[restAt] = { x: 0, y: 0, w: 0, h: 0, until: 0 })
          restAt = (restAt + 1) % 16
          box.x = x + move.dx; box.y = y + move.dy; box.w = 84; box.h = 36; box.until = now + TALLY_MS
          rewards.value = [...rewards.value.filter(r => r.icon !== 'hits'), { id: ++rewardId, text: `×${fmt(e.n)}`, icon: 'hits', x: x + move.dx, y: y + move.dy, slot: 0, started: false }]
        }
      } else if (e.t === 'coins') {
        // Coins found in the world: out of where they lay, over to the coins badge, which takes them with a bump.
        const zone = currentZone()
        const badge = document.querySelector<HTMLElement>(COINS)
        const rect = host.value?.getBoundingClientRect()
        if (zone && badge && rect && zone.project(e.x, e.y, e.z, at)) {
          void flyCoins({ x: rect.left + at.x, y: rect.top + at.y }, badge, e.n).then(() => thunk(badge))
        }
      } else if (e.t === 'flash') {
        pulse(flash.value, e.strength, 420, e.color)
      } else if (e.t === 'hurt') {
        pulse(hurt.value, 0.3 + e.strength * 0.65, 460)
        if (e.from && arcs) {
          // One who is out of the picture has to be told louder.
          const zone = currentZone()
          const box = host.value?.getBoundingClientRect()
          const seen = !!zone && !!box && zone.project(e.from.x, 0.8, e.from.z, at) && at.x >= 0 && at.y >= 0 && at.x <= box.width && at.y <= box.height
          arcs.hit(e.from.x, e.from.z, seen ? 0.2 + e.strength * 0.7 : Math.max(0.85, e.strength))
          arcsOn = true
        }
        if (e.cry) cry(e.hard ?? false)
      }
    }
    hudEvents.length = 0
  })
})
onUnmounted(() => {
  removeTicker?.()
  for (const timer of timers) clearTimeout(timer)
  window.clearTimeout(toastTimer)
  waiting.length = 0
  if (!props.warm) hud.toastUp = false
  flies.value = []
  rewards.value = []
  pool.length = 0
})
</script>

<style scoped lang="sass">
@use '@/assets/css/cel'

.float-layer, .float-layer__texts, .float-layer__flash, .float-layer__edge
  position: absolute
  inset: 0
  pointer-events: none
.float-layer
  overflow: hidden
.float-layer__flash
  opacity: 0
  mix-blend-mode: screen
// A painted frame (`hudMarks.ts`), one drawing repeated along the four edges: the middle stays clear, only its opacity ever moves.
.float-layer__edge
  box-sizing: border-box
  border: clamp(1.1rem, 5vmin, 2.4rem) solid transparent
  border-image-slice: 40
  border-image-repeat: round
  opacity: 0.92
.float-layer__edge.is-painted
  border: 0
  background: center / 100% 100% no-repeat
.float-layer__hurt, .float-layer__low
  opacity: 0
.edge-enter-active, .edge-leave-active
  transition: opacity 180ms ease-out
.edge-enter-from, .edge-leave-to
  opacity: 0
// Centred on the hero by the ticker.
.float-layer__hits
  position: absolute
  left: 0
  top: 0
  width: 0
  height: 0
  pointer-events: none
  :deep(svg)
    --d: clamp(9rem, 36vmin, 15rem)
    position: absolute
    left: calc(var(--d) * -0.5)
    top: calc(var(--d) * -0.5)
    width: var(--d)
    height: var(--d)
    overflow: visible
    will-change: transform, opacity
  :deep(path)
    fill: var(--bc-foe)
    stroke: var(--bc-ink)
    stroke-width: 5
    stroke-linejoin: round
    paint-order: stroke
.float-layer__low.on
  animation: low-pulse 1s ease-in-out infinite alternate
  // The smoke breathes: it presses in and gives way again.
  &.is-painted
    animation: low-breathe 0.95s ease-in-out infinite alternate
// Without a graphics chip the breathing drew the whole screen anew each picture (164 ms, #315-5): it stands.
html.no-chip .float-layer__low.on
  animation: none
  opacity: 0.9
@keyframes low-breathe
  from
    opacity: 0.8
    transform: scale(1.07)
  to
    opacity: 1
    transform: none
// A chest's reward: the objective badge's own parchment (ink on paper, an ink outline, the drop), the thing gained in a disc at its end.
.reward
  position: absolute
  left: 0
  top: 0
  display: inline-flex
  align-items: center
  gap: 0.35em
  padding: 0.12em 0.2em 0.12em 0.7em
  border: var(--bc-ol-thin) solid var(--bc-ink)
  border-radius: var(--bc-r-pill)
  background: linear-gradient(180deg, var(--bc-paper-hi) 0, var(--bc-paper-hi) 46%, var(--bc-paper) 46%, var(--bc-paper) 100%)
  box-shadow: var(--bc-drop)
  color: var(--bc-paper-ink)
  font-family: var(--font-ui)
  font-size: max(12px, calc(clamp(0.8rem, 3.4vmin, 1.15rem) * var(--hud-s, 1)))
  font-weight: 900
  line-height: 1
  white-space: nowrap
  opacity: 0
  will-change: transform, opacity
.reward__icon
  flex: 0 0 auto
  display: grid
  place-items: center
  width: 1.7em
  height: 1.7em
  border: var(--bc-ol-thin) solid var(--bc-ink)
  border-radius: 50%
  background: linear-gradient(180deg, var(--bc-gold-hi) 0, var(--bc-gold-hi) 46%, var(--bc-gold) 46%, var(--bc-gold) 100%)
  color: var(--bc-ink)
  > :deep(svg), > :deep(img)
    width: 78%
    height: 78%
.reward--potion .reward__icon, .reward--heal .reward__icon, .reward--hits .reward__icon
  background: linear-gradient(180deg, var(--bc-red-hi) 0, var(--bc-red-hi) 46%, var(--bc-red) 46%, var(--bc-red) 100%)
  color: var(--bc-text)
.reward--mana .reward__icon
  background: linear-gradient(180deg, var(--bc-blue-hi) 0, var(--bc-blue-hi) 46%, var(--bc-blue-lo) 46%, var(--bc-blue-lo) 100%)
  color: var(--bc-text)
.reward--potion .reward__icon > :deep(svg), .reward--mana .reward__icon > :deep(svg), .reward--heal .reward__icon > :deep(svg)
  width: 62%
  height: 62%
.float-layer__texts :deep(.ft)
  position: absolute
  left: 0
  top: 0
  color: var(--bc-text)
  font-size: clamp(1rem, 4.6vmin, 1.7rem)
  line-height: 1
  white-space: nowrap
  text-shadow: var(--bc-text-outline)
  will-change: transform, opacity
// A critical: the number on a red burst with an ink edge (two flat stars, one in the other), so it reads on gold sand as on snow.
.float-layer__texts :deep(.ft--crit)
  color: var(--bc-text-gold)
  &::before, &::after
    content: ''
    position: absolute
    z-index: -1
    inset: -0.62em -0.72em
    background: var(--bc-ink)
    clip-path: polygon(50% 0%, 58% 17%, 74% 4%, 74% 23%, 94% 18%, 85% 37%, 100% 50%, 85% 63%, 94% 82%, 74% 77%, 74% 96%, 58% 83%, 50% 100%, 42% 83%, 26% 96%, 26% 77%, 6% 82%, 15% 63%, 0% 50%, 15% 37%, 6% 18%, 26% 23%, 26% 4%, 42% 17%)
  &::after
    inset: -0.46em -0.54em
    background: linear-gradient(180deg, var(--bc-red-lo) 0, var(--bc-red-lo) 50%, var(--bc-red-deep) 50%, var(--bc-red-deep) 100%)
.float-layer__texts :deep(.ft--heal)
  color: var(--bc-text-good)
.float-layer__texts :deep(.ft--mana)
  color: var(--bc-text-mana)
.float-layer__texts :deep(.ft--status)
  color: var(--bc-purple-hi)
.float-layer__texts :deep(.ft--hurt)
  color: var(--bc-red)
.float-layer__texts :deep(.ft--gold)
  color: var(--bc-text-gold)
.float-layer__texts :deep(.ft--xp)
  color: var(--bc-text-xp)
.toasts
  position: absolute
  left: 50%
  top: clamp(6.6rem, 30vmin, 10.5rem)
  transform: translateX(-50%)
  display: flex
  flex-direction: column
  align-items: center
  gap: 0.45rem
  width: min(92vw, 30rem)
// A phone on its side: between the hero's corner and the buttons, never under the place's badge.
@media (orientation: landscape) and (max-height: 30rem)
  .toasts
    width: min(30rem, calc(100vw - 27.5rem))
// A phone upright stacks the zone's name, its goal and the target's bar at
// the top: the toasts (finds, mostly) start under them.
@media (orientation: portrait) and (max-width: 40rem)
  .toasts
    top: clamp(10.5rem, 46vmin, 12rem)
// A toast: a slip of parchment.
.toast
  display: inline-flex
  align-items: center
  gap: 0.5em
  max-width: 100%
  padding: 0.4em 1em
  border-radius: var(--bc-r-pill)
  border: var(--bc-ol) solid var(--bc-ink)
  background: linear-gradient(180deg, var(--bc-paper-hi) 0, var(--bc-paper-hi) 46%, var(--bc-paper) 46%, var(--bc-paper) 86%, var(--bc-paper-lo) 86%, var(--bc-paper-lo) 100%)
  box-shadow: var(--bc-drop)
  color: var(--bc-paper-ink)
  font-size: clamp(0.78rem, 3.3vmin, 1.1rem)
  line-height: 1.15
  text-align: center
.toast__icon
  width: 1.7em
  flex: 0 0 auto
// A find's name: a band of its tier's colour, like the result screen's.
.toast__name
  display: inline-block
  padding: 0.05em 0.5em
  border: var(--bc-ol-thin) solid var(--bc-ink)
  border-radius: var(--bc-r-sm)
  background: linear-gradient(180deg, color-mix(in srgb, var(--tier) 72%, var(--bc-white)) 0, color-mix(in srgb, var(--tier) 72%, var(--bc-white)) 46%, var(--tier) 46%, var(--tier) 100%)
  +cel.label
// Better than what is worn: a green arrow that hops.
.toast__up
  flex: 0 0 auto
  width: 1.45em
  height: 1.45em
  padding: 0.18em
  border: var(--bc-ol-thin) solid var(--bc-ink)
  border-radius: 50%
  background: var(--bc-green)
  color: var(--bc-text)
  box-shadow: 0 2px 0 var(--bc-ink)
  animation: up-hop 0.7s ease-in-out infinite alternate
  :deep(svg)
    display: block
    width: 100%
    height: 100%
// The find in flight.
.fly
  position: absolute
  left: 0
  top: 0
  width: clamp(2.6rem, 11vmin, 3.6rem)
  opacity: 0
  filter: drop-shadow(0 0 0.5rem rgba(255, 240, 190, 0.9))
  will-change: transform, opacity
.toast-enter-active, .toast-leave-active
  transition: opacity 220ms ease-out, transform 260ms var(--bc-ease-bounce)
.toast-enter-from
  opacity: 0
  transform: translateY(-0.6rem) scale(0.8)
.toast-leave-to
  opacity: 0
  transform: translateY(-0.4rem)
@keyframes up-hop
  from
    transform: translateY(0.08em)
  to
    transform: translateY(-0.14em)
@keyframes low-pulse
  from
    opacity: 0.45
  to
    opacity: 0.95
@media (prefers-reduced-motion: reduce)
  .float-layer__low.on, .float-layer__low.on.is-painted
    animation: none
    opacity: 0.8
  .toast__up
    animation: none
</style>
