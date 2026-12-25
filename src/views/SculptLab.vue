<template lang="pug">
  //- DEV ONLY (the route is not registered in a build): the sculpts (roadmap #300, sculpt-3d-models.md). The game's drawn rig and
  //- the same rig in its low-poly and high-poly sculpt side by side, animated together by the game's animator, with every check.
  //- Nothing here is translated.
  div.slab
    aside.slab__side
      h1 Sculpt lab
      input.slab__find(v-model="find" type="search" placeholder="Find a character…" aria-label="Find a character")
      div.slab__list
        template(v-for="g in groups" :key="g.title")
          h2 {{ g.title }} ({{ g.items.length }})
          button.slab__item(
            v-for="c in g.items" :key="c.id" type="button"
            :class="{ 'is-on': c.id === charId }"
            :data-char="c.id"
            @click="pick(c)"
          ) {{ c.name }}
            span.slab__tag(v-if="fineId(c)") sculpt
            span.slab__tag(v-else-if="sculptLook(c.id)") kit
    main.slab__main
      div.slab__bar
        strong {{ current?.name ?? '' }}
        span.slab__sep
        label Speed
        button(v-for="s in SPEEDS" :key="s" type="button" :class="{ 'is-on': speed === s }" @click="setSpeed(s)") {{ s }}×
        button(type="button" :class="{ 'is-on': paused }" data-pause @click="togglePause") {{ paused ? 'Play' : 'Pause' }}
        button(type="button" :disabled="!paused" @click="lab?.step()") Step
        button(type="button" :class="{ 'is-on': gameCam }" @click="toggleCam") Game camera
        button(type="button" :class="{ 'is-on': wire }" @click="toggleWire") Wireframe
        button(type="button" :class="{ 'is-on': near }" data-close @click="toggleNear") Close up
        button(type="button" :class="{ 'is-on': aside }" data-side @click="toggleAside") Side view
        span.slab__sep
        label Outline
        button(v-for="l in LINES" :key="l.id" type="button" :class="{ 'is-on': line === l.id }" :data-line="l.id" @click="setLine(l.id)") {{ l.title }}
        span.slab__sep
        button(v-if="sheet" type="button" :class="{ 'is-on': showSheet }" data-sheet @click="showSheet = !showSheet") Concept sheet
        button(type="button" @click="reload") Reload models
      div.slab__stage(ref="stage")
        span.slab__label(v-for="(l, i) in labels" :key="l" :style="labelAt(i)") {{ l }}
        img.slab__sheet(v-if="sheet && showSheet" :src="sheet" alt="The painted sheet this character is sculpted after")
        div.slab__progress
          div.slab__progress-fill(:style="{ width: `${progress * 100}%` }")
      section.slab__panel(v-if="current")
        p.slab__note(v-if="!fineId(current) && !sculptLook(current.id)") Not sculpted yet (sculpt-todo.md).
        p.slab__note(v-if="parts.length") Put together from the kit: {{ parts.join(', ') }}
        template(v-if="checks.length")
          div.slab__cols
            div(v-for="k in checks" :key="k.title")
              h2 {{ k.title }}
              table.slab__table
                tr(v-for="c in k.list" :key="c.id" :data-check="c.id")
                  td: span.slab__st(:class="c.ok ? 'is-verified' : 'is-failed'") {{ c.ok ? 'ok' : 'fails' }}
                  td: code {{ c.id }}
                  td {{ c.note }}
          button.slab__run(type="button" :disabled="motionBusy" data-motion @click="runMotion") {{ motionBusy ? 'Checking every animation…' : 'Check every animation' }}
    aside.slab__anims
      h2 Animations ({{ anims.length }})
      template(v-for="k in KINDS" :key="k.id")
        h3(v-if="animsOf(k.id).length") {{ k.title }}
        button.slab__item(
          v-for="a in animsOf(k.id)" :key="a.id" type="button"
          :class="{ 'is-on': a.id === animId }"
          :data-anim="a.id"
          @click="playAnim(a)"
        ) {{ a.name }}
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, shallowRef } from 'vue'
import { mountSculptLab, type SculptLab } from '@/game/gfx/sculptLab'
import { labCharacters, labUnit, type AnimKind, type LabAnim, type LabChar } from '@/game/gfx/rigs/labCatalogue'
import { makeRigView, disposeRigView } from '@/game/gfx/rigs/index'
import { ENEMY_BY_ID } from '@/game/data/enemies'
import { checkSculpt, type Check } from '@/game/gfx/sculpt/verify'
import { sculptLook } from '@/game/gfx/sculpt/reference'
import { lookModel, LOW_OVER_DRAWN } from '@/game/gfx/sculpt/todo'
import { FINE_BUDGET, FINE_PALETTE, FINE_PIVOTS, LOW_BUDGET, sheetOf } from '@/game/gfx/sculpt/fine'
import { loadFine, loadKit, lowFile } from '@/game/gfx/sculpt/glb'
import { kitGeo, kitOptions, KIT_HIGH_TRIS, type KitParts } from '@/game/gfx/sculpt/kit'
import { recipeOf } from '@/game/gfx/sculpt/recipes'
import type { SculptLine } from '@/game/gfx/sculpt/assemble'
import type { SculptGeo } from '@/game/gfx/sculpt/partGeo'

const SPEEDS = [0.1, 0.25, 0.5, 1, 2]
const KINDS: Array<{ id: AnimKind; title: string }> = [
  { id: 'move', title: 'Move' }, { id: 'attack', title: 'Attacks' }, { id: 'cast', title: 'Casts and abilities' },
  { id: 'react', title: 'Reactions' }, { id: 'town', title: 'At work (town)' }
]

const all = labCharacters()
const find = ref('')
const groups = computed(() => {
  const q = find.value.trim().toLowerCase()
  const list = q ? all.filter(c => c.name.toLowerCase().includes(q) || c.id.toLowerCase().includes(q)) : all
  const titles: Array<[string, (c: LabChar) => boolean]> = [
    ['Sculpted', c => !!fineId(c)],
    ...(['Heroes', 'People', 'Enemies', 'Bosses', 'Minions', 'Things'] as const).map(g => [g, (c: LabChar) => c.group === g] as [string, (c: LabChar) => boolean])
  ]
  return titles.map(([title, fn]) => ({ title, items: list.filter(fn) })).filter(g => g.items.length)
})

const stage = ref<HTMLElement | null>(null)
let lab: SculptLab | null = null
const charId = ref('')
const current = computed(() => all.find(c => c.id === charId.value) ?? null)
const anims = ref<LabAnim[]>([])
const animId = ref('')
const animsOf = (k: AnimKind): LabAnim[] => anims.value.filter(a => a.kind === k)
const speed = ref(1)
const paused = ref(false)
const gameCam = ref(false)
const wire = ref(false)
const near = ref(false)
const aside = ref(false)
const LINES: Array<{ id: SculptLine; title: string }> = [{ id: 'none', title: 'None' }, { id: 'thin', title: 'Half' }, { id: 'full', title: 'Full' }]
const line = ref<SculptLine>('thin')
const fine = shallowRef<Map<string, SculptGeo>>(new Map())
/** The high-poly sculpt a character wears: its own, or that of the enemy whose look it is (the townsfolk's goblin is the thief). */
const fineId = (c: LabChar): string => fine.value.has(c.id) ? c.id : fine.value.has(lookModel(c)) ? lookModel(c)
  : c.kind === 'look' ? [...fine.value.keys()].find(id => { const e = ENEMY_BY_ID[id.replace('enemy:', '')]; return e && (e.look ?? e.id) === c.ref }) ?? '' : ''
const fineTris = ref(0)
/** The same sculpts thinned to about the drawn figures' triangles. */
const low = shallowRef<Map<string, SculptGeo>>(new Map())
const lowTris = ref(0)
/** The kit's parts, high poly and low: whoever has no sculpt of his own is put together from them. */
const kit = shallowRef<{ high: KitParts; low: KitParts }>({ high: new Map(), low: new Map() })
const parts = computed(() => {
  const l = current.value && !fineId(current.value) ? sculptLook(current.value.id) : null
  return l ? recipeOf(kitId(current.value!), l).parts : []
})
/** A foe and a companion wear their look's recipe. */
const kitId = (c: LabChar): string => c.kind === 'hero' ? c.id : lookModel(c)
/** The Art Desk's sheet of a character (`art-3d/sculpt/concepts/`), what its sculpt is held against. */
const SHEETS = import.meta.glob<string>('../../art-3d/sculpt/concepts/*.png', { query: '?url', import: 'default', eager: true })
const sheet = computed(() => SHEETS[`../../art-3d/sculpt/concepts/${sheetOf(charId.value)}.png`] ?? '')
const showSheet = ref(true)
const progress = ref(0)
const drawnTris = ref(0)
const labels = computed(() => [
  `Drawn (${drawnTris.value} △)`,
  ...(lowTris.value ? [`Low poly (${lowTris.value} △)`] : []),
  ...(fineTris.value ? [`High poly (${fineTris.value} △)`] : [])
])
/** Each label hangs over its own figure, from whichever side the row is seen; seen end on, they stand below one another. */
const spots = ref<number[]>([])
const labelAt = (i: number): Record<string, string> => {
  const s = spots.value
  const near = s.some((a, j) => s.some((b, k) => k > j && Math.abs(a - b) < 0.15))
  const x = Math.min(0.9, Math.max(0.1, s[i] ?? (i + 0.5) / labels.value.length))
  return { left: `${(x * 100).toFixed(1)}%`, top: `${0.5 + (near ? i * 1.9 : 0)}rem` }
}
const checks = ref<Array<{ title: string; list: Check[] }>>([])
const motionBusy = ref(false)

const boneNamesOf = (c: LabChar): string[] => {
  const l = sculptLook(c.id)
  const v = makeRigView(labUnit(c), l ?? undefined, null)
  const names = v.rig.mesh.skeleton.bones.map(b => b.name)
  drawnTris.value = v.rig.tris
  disposeRigView(v)
  return names
}

const recheck = (motion: boolean): void => {
  const c = current.value
  const id = c ? fineId(c) : ''
  const l = c ? sculptLook(c.id) : null
  if (!c || (!id && !l)) { checks.value = []; return }
  const bones = boneNamesOf(c)
  if (!id) {
    const kid = kitId(c)
    const v = makeRigView(labUnit(c), l!, null)
    const row = (title: string, k: KitParts, budget: number): { title: string; list: Check[] } => {
      const r = kitGeo(kid, l!, k, v.rig)
      return { title, list: [{ id: 'parts', ok: !r.missing.length, note: r.missing.length ? `the kit has no ${r.missing.join(', ')}` : 'every part is in the kit' }, ...checkSculpt(c, l, r.geo, bones, budget, kitOptions(kid, l!), motion)] }
    }
    checks.value = kit.value.high.size ? [row('Low poly', kit.value.low, Math.round(drawnTris.value * LOW_OVER_DRAWN)), row('High poly', kit.value.high, KIT_HIGH_TRIS)] : []
    disposeRigView(v)
    return
  }
  const of = (title: string, g: SculptGeo | undefined, budget: number): { title: string; list: Check[] } =>
    ({ title, list: g ? checkSculpt(c, l, g, bones, budget, { palette: FINE_PALETTE[id], pivots: FINE_PIVOTS[id] }, motion) : [] })
  checks.value = [of('Low poly', low.value.get(id), LOW_BUDGET[id] ?? 0), of('High poly', fine.value.get(id), FINE_BUDGET[id] ?? 0)]
}
const runMotion = (): void => {
  motionBusy.value = true
  // Off this frame, so the button shows it is busy (every animation of the character, sampled, takes a few seconds).
  setTimeout(() => { recheck(true); motionBusy.value = false }, 30)
}

const pick = (c: LabChar): void => {
  charId.value = c.id
  rebuild()
  const q = new URLSearchParams(window.location.hash.split('?')[1] ?? '')
  q.set('c', c.id)
  history.replaceState(null, '', `#/lab?${q}`)
}
const rebuild = (): void => {
  if (!lab || !current.value) return
  boneNamesOf(current.value)
  const id = fineId(current.value)
  const l = sculptLook(current.value.id)
  const whole = !!id || !l || !kit.value.high.size
  const r = lab.show(current.value, l, whole ? low.value.get(id) : kit.value.low, whole ? fine.value.get(id) : kit.value.high, kit.value)
  lab.close(near.value)
  anims.value = r.anims
  fineTris.value = r.high?.tris ?? 0
  lowTris.value = r.low?.tris ?? 0
  // (`&checks=0`: scripts that only take pictures skip them.)
  if (!/[?&]checks=0/.test(window.location.hash)) recheck(false)
  const a = anims.value.find(x => x.id === animId.value) ?? anims.value[0]
  if (a) playAnim(a)
}
const playAnim = (a: LabAnim): void => {
  animId.value = a.id
  lab?.play(a)
  const q = new URLSearchParams(window.location.hash.split('?')[1] ?? '')
  q.set('a', a.id)
  history.replaceState(null, '', `#/lab?${q}`)
}
const setSpeed = (s: number): void => { speed.value = s; if (lab) lab.speed = s }
const togglePause = (): void => { paused.value = !paused.value; if (lab) lab.paused = paused.value }
const toggleCam = (): void => { gameCam.value = !gameCam.value; lab?.gameView(gameCam.value) }
const toggleWire = (): void => { wire.value = !wire.value; lab?.wire(wire.value) }
const toggleNear = (): void => { near.value = !near.value; lab?.close(near.value) }
const toggleAside = (): void => { aside.value = !aside.value; lab?.side(aside.value) }
const setLine = (l: SculptLine): void => { line.value = l; lab?.line(l) }
const reload = async (): Promise<void> => {
  const [f, l, kh, kl] = await Promise.all([loadFine(), loadFine(lowFile), loadKit('high'), loadKit('low')])
  fine.value = f
  low.value = l
  kit.value = { high: kh, low: kl }
  rebuild()
}

let raf = 0
const poll = (): void => { raf = requestAnimationFrame(poll); progress.value = lab?.progress() ?? 0; spots.value = lab?.spots() ?? [] }

onMounted(async () => {
  if (!stage.value) return
  lab = mountSculptLab(stage.value)
  ;(window as unknown as { __lab: unknown }).__lab = { anims: () => anims.value, checks, fine, pick: (id: string) => { const c = all.find(x => x.id === id); if (c) pick(c) }, runMotion, motionBusy }
  const hero = all.find(c => c.id === 'hero-m')!
  const q = new URLSearchParams(window.location.hash.split('?')[1] ?? '')
  pick(all.find(c => c.id === q.get('c')) ?? hero)
  raf = requestAnimationFrame(poll)
  await reload()
  const a = anims.value.find(x => x.id === q.get('a'))
  if (a) playAnim(a)
})
onBeforeUnmount(() => {
  cancelAnimationFrame(raf)
  lab?.dispose()
  lab = null
  delete (window as unknown as { __lab?: unknown }).__lab
})
</script>

<style scoped lang="sass">
.slab
  position: fixed
  inset: 0
  display: grid
  grid-template-columns: 15rem 1fr 15rem
  background: #1b2244
  color: #fff
  font-family: var(--font-ui)
  h1, h2, h3
    margin: 0.6rem 0 0.3rem
  h2
    font-size: 0.95rem
    color: #b9c4ee
  h3
    font-size: 0.8rem
    color: #9fb0e8
.slab__side, .slab__anims
  display: flex
  flex-direction: column
  min-height: 0
  padding: 0.6rem
  overflow: auto
  background: #151b38
.slab__list
  display: flex
  flex-direction: column
  gap: 2px
.slab__find
  padding: 0.35rem 0.5rem
  border-radius: 0.4rem
  border: 2px solid #0f1a30
  background: #26305e
  color: #fff
  font: inherit
.slab__item
  display: flex
  justify-content: space-between
  align-items: center
  padding: 0.22rem 0.5rem
  border: 0
  border-radius: 0.35rem
  background: transparent
  color: #dfe6ff
  font: inherit
  font-size: 0.82rem
  text-align: left
  cursor: pointer
  &:hover
    background: #26305e
  &.is-on
    background: #3fd060
    color: #0f1a30
.slab__tag
  padding: 0 0.3rem
  border-radius: 0.3rem
  background: #ffcf4a
  color: #2a1a00
  font-size: 0.65rem
  font-weight: 800
.slab__main
  display: flex
  flex-direction: column
  min-width: 0
  min-height: 0
  padding: 0.6rem
  gap: 0.5rem
  overflow: auto
.slab__bar
  display: flex
  flex-wrap: wrap
  align-items: center
  gap: 0.4rem
  button
    padding: 0.3rem 0.7rem
    border-radius: 0.5rem
    border: 2px solid #0f1a30
    background: #3d4c8c
    color: #fff
    font: inherit
    cursor: pointer
    &.is-on
      background: #3fd060
      color: #0f1a30
    &:disabled
      opacity: 0.4
      cursor: default
.slab__sep
  flex: 0 0 1rem
.slab__stage
  position: relative
  flex: 1 0 24rem
  border-radius: 0.6rem
  overflow: hidden
  border: 2px solid #0f1a30
.slab__label
  position: absolute
  top: 0.5rem
  z-index: 1
  padding: 0.15rem 0.5rem
  border-radius: 0.35rem
  background: rgba(15, 26, 48, 0.85)
  color: #ffe9a8
  font-size: 0.8rem
  font-weight: 700
  transform: translateX(-50%)
  white-space: nowrap
.slab__sheet
  position: absolute
  left: 0.5rem
  bottom: 0.75rem
  height: 22%
  border-radius: 6px
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.45)
  pointer-events: none
.slab__progress
  position: absolute
  left: 0
  right: 0
  bottom: 0
  height: 4px
  background: rgba(0, 0, 0, 0.35)
.slab__progress-fill
  height: 100%
  background: #ffcf4a
.slab__panel
  flex: 0 0 auto
.slab__cols
  display: grid
  grid-template-columns: 1fr 1fr
  gap: 1rem
.slab__table
  width: 100%
  border-collapse: collapse
  font-size: 0.78rem
  td
    padding: 0.15rem 0.3rem
    vertical-align: top
    color: #dfe6ff
  code
    color: #fff
.slab__st
  display: inline-block
  padding: 0 0.35rem
  border-radius: 0.3rem
  font-size: 0.7rem
  font-weight: 800
  background: #3a4166
  color: #dfe6ff
  &.is-verified
    background: #3fd060
    color: #0f1a30
  &.is-failed
    background: #ff8a7a
    color: #2a0a00
.slab__run
  margin-top: 0.4rem
  padding: 0.3rem 0.7rem
  border-radius: 0.5rem
  border: 2px solid #0f1a30
  background: #3d4c8c
  color: #fff
  font: inherit
  cursor: pointer
.slab__note
  margin: 0.2rem 0
  color: #b9c4ee
  font-size: 0.82rem
</style>
