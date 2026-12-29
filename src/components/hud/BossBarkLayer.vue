<template lang="pug">
  //- Under a toast the bubble fades out of the way (one message at a time, #playtest-weakspots round 2 #3): its recording plays on.
  div.bark(aria-live="polite" :class="{ 'is-quiet': hud.toastUp }")
    SpeechBubble.bark__line(
      v-if="line"
      :key="line.key + line.unit"
      ref="bubble"
      :text="text"
      tone="npc"
      :emotion="line.look?.emotion ?? ''"
      :style="line.look ? { '--paper': line.look.paper, '--paper-lo': line.look.band } : undefined"
      tail
      @click="dismiss"
    )
</template>

<script setup lang="ts">
/**
 * What a boss shouts at a big beat of its fight (#74): the line in the
 * dialogue's bubble over its head, typed out, faded at the end, with its
 * recording when there is one (`data/dialogs/bosses.ts`). The sim says when
 * (`bark` events, handed over by the zone through `takeBark`). A speaker with a look of its own (the cameo's hunter,
 * #210: his teal, said as a shout) gets its paper, from `CAMEO_BARK_LOOK`.
 */
import { computed, onMounted, onUnmounted, ref, shallowRef } from 'vue'
import { useI18n } from 'vue-i18n'
import { addHudTicker, hud, takeBark } from '@/game/state/hud'
import { currentZone } from '@/game/boot'
import { flow } from '@/game/flow'
import { revealed, speakSeconds } from '@/game/dialog/pacing'
import SpeechBubble from '@/components/dialog/SpeechBubble.vue'
import { barkPlace } from './hudPlace'
import { speakLine, speaking, stopSpeech } from '@/game/audio/speech'
import { CAMEO_BARK_LOOK } from '@/game/coach/cameo'
import { underHud } from '@/game/state/underHud'

const { t, locale } = useI18n()
const line = shallowRef<{ unit: number; key: string; t: number; dur: number; look?: { paper: string; band: string; emotion: string } } | null>(null)
const bubble = ref<InstanceType<typeof SpeechBubble> | null>(null)
const text = computed(() => (line.value ? t(line.value.key) : ''))

const LIFT = 0.6
/**
 * On the Undercroft's train (owner, 2026-12-15: "the player doesn't see the cart and the hero anymore and doesn't know when to
 * jump") a shout is not set over its speaker's head: the riders sit in a row along the rails, so a bubble over the one behind lay
 * right on the hero's cart, and one over the hero on the rails ahead of him. It stands beside the cart instead (half a cart's
 * width off the speaker, in metres), on the side with room for it.
 */
const RIDE_SIDE_M = 0.85
const RIDE_TAIL_IN = 20
const p = { x: 0, y: 0 }
const side = { x: 0, y: 0 }
let remove: (() => void) | null = null

onMounted(() => {
  remove = addHudTicker((dt) => {
    const zone = currentZone()
    // A conversation or a window is open (a talk with a townsperson, the smith's introduction): nobody shouts over it. The lines
    // waiting stay queued (until they go stale, `BARK_STALE_MS`), and one already up goes (the dialogue's own line cuts its recording).
    if (flow.talk || flow.modal) {
      if (line.value) line.value = null
      hud.barkUp = false
      hud.barkKey = ''
      return
    }
    // One line at a time, each said to its end: the next is taken only once the one up is done (owner: a monologue line was cut
    // off mid-sentence by the next).
    const next = line.value ? null : takeBark()
    if (next) {
      const kind = zone?.sim.get(next.unit)?.kind
      line.value = { unit: next.unit, key: next.key, t: 0, dur: speakSeconds(t(next.key)) + 0.6, look: kind ? CAMEO_BARK_LOOK[kind] : undefined }
      // The bubble stays while its recording plays: a slow line (the dying guard's gasps, #255) outlasts its words' reading time, and
      // `hud.barkUp` holding as long keeps the next speaker from cutting it.
      const mine = line.value
      void speakLine(next.key, locale.value).then((s) => { if (s > 0 && line.value === mine) mine.dur = Math.max(mine.dur, s + 0.35) })
    }
    const now = line.value
    hud.barkUp = !!now
    hud.barkKey = now?.key ?? ''
    if (!now) return
    now.t += Math.min(dt, 0.1)
    const u = zone?.sim.get(now.unit)
    // Done once its words are read AND its recording has ended (`speaking()`): a recording longer than its estimate is never cut.
    if (!zone || !u || (now.t >= now.dur && !speaking())) { line.value = null; hud.barkUp = false; hud.barkKey = ''; return }
    const b = bubble.value
    const el = b?.$el as HTMLElement | undefined
    if (!b || !el) return
    b.reveal(revealed(text.value, now.t))
    // Over its head, wherever it is (a dragon in the sky included).
    const on = zone.project(u.x, u.h + LIFT + (u.boss?.alt ?? 0), u.z, p)
    const w = el.offsetWidth
    const h = el.offsetHeight
    if (on && underHud.active && underHud.aboard && zone.project(u.x - RIDE_SIDE_M, u.h + LIFT, u.z, side)) {
      // Left of the cart when it fits on the screen, right of it otherwise; level with the speaker, the tail at the near corner.
      const off = Math.max(30, p.x - side.x)
      const left = p.x - off - w >= 6
      const x = left ? p.x - off - w : Math.min(window.innerWidth - w - 6, p.x + off)
      el.style.transform = `translate3d(${Math.round(x)}px, ${Math.round(Math.max(6, Math.min(window.innerHeight - h - 6, p.y - h / 2)))}px, 0)`
      el.style.setProperty('--tail-x', `${left ? Math.round(w - RIDE_TAIL_IN) : RIDE_TAIL_IN}px`)
    } else {
      // A speaker off the picture is still heard: his bubble waits whole at the edge nearest him, its tail his way.
      const at = barkPlace(p.x, p.y, w, h, window.innerWidth, window.innerHeight)
      el.style.transform = on ? `translate3d(${at.x}px, ${at.y}px, 0)` : 'translate3d(-999px, -999px, 0)'
      el.style.setProperty('--tail-x', `${at.tail}px`)
    }
    el.style.opacity = String(Math.max(0, Math.min(1, (now.dur - now.t) / 0.35, now.t / 0.15)))
  })
})
/** A click or tap on the bubble: the line is done, its recording stops (owner: "until the player clicked away the VO"). */
const dismiss = (): void => {
  if (!line.value) return
  stopSpeech()
  line.value = null
  hud.barkUp = false
  hud.barkKey = ''
}
onUnmounted(() => { remove?.(); hud.barkUp = false; hud.barkKey = '' })
</script>

<style scoped lang="sass">
.bark
  transition: opacity 0.2s
  &.is-quiet
    opacity: 0
.bark
  position: absolute
  inset: 0
  overflow: hidden
  pointer-events: none
.bark__line
  // A click or tap on it says the line is heard (`dismiss`).
  pointer-events: auto
  cursor: pointer
  position: absolute
  top: 0
  left: 0
  width: max-content
  max-width: min(16rem, 70vw)
  will-change: transform, opacity
  opacity: 0
</style>
