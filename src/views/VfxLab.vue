<template lang="pug">
  //- DEV ONLY (the route is not registered in a build): the attack effects (roadmap #322). Every skill, every enemy attack and every
  //- boss, drawn from a real fight with the game's own effects, with a verdict and a note for each; "Copy change requests" puts all the notes on the clipboard. Nothing here is translated.
  div.vlab
    aside.vlab__side
      h1 Effects lab
      input.vlab__find(v-model="find" type="search" placeholder="Find an effect…" aria-label="Find an effect")
      div.vlab__filters
        button(v-for="f in FILTERS" :key="f.id" type="button" :class="{ 'is-on': filter === f.id }" :data-filter="f.id" @click="filter = f.id") {{ f.title }} {{ countOf(f.id) }}
      div.vlab__list
        template(v-for="g in groups" :key="g.title")
          h2 {{ g.title }} ({{ g.items.length }})
          button.vlab__item(
            v-for="c in g.items" :key="c.id" type="button"
            :class="{ 'is-on': c.id === current.id }" :data-fx="c.id"
            @click="pick(c)"
          )
            span {{ c.name }}
            span.vlab__tag.is-again(v-if="again(c)") reworked
            span.vlab__tag(v-else-if="notes[c.id]?.v" :class="`is-${notes[c.id].v}`") {{ notes[c.id].v === 'good' ? 'good' : 'change' }}
            span.vlab__tag.is-note(v-else-if="notes[c.id]?.note") note
    main.vlab__main
      div.vlab__bar
        strong {{ current.name }}
        span.vlab__what {{ current.what }}
        span.vlab__sep
        button(v-for="s in SPEEDS" :key="s" type="button" :class="{ 'is-on': speed === s }" @click="setSpeed(s)") {{ s }}×
        button(type="button" :class="{ 'is-on': paused }" data-pause @click="togglePause") {{ paused ? 'Play' : 'Pause' }}
        button(type="button" :disabled="!paused" @click="lab?.step(2)") Step
        button(type="button" data-replay @click="lab?.replay()") Again
        span.vlab__sep
        button(v-for="g in GROUNDS" :key="g" type="button" :class="{ 'is-on': ground === g }" :data-ground="g" @click="setGround(g)") {{ g }}
        button(type="button" :class="{ 'is-on': weak }" data-weak @click="toggleWeak") Weak device
      div.vlab__stage(ref="stage")
        div.vlab__progress
          div.vlab__progress-fill(:style="{ width: `${progress * 100}%` }")
      section.vlab__panel
        div.vlab__verdict
          button(type="button" :class="{ 'is-on is-good': note.v === 'good' }" data-good @click="judge('good')") Good
          button(type="button" :class="{ 'is-on is-change': note.v === 'change' }" data-change @click="judge('change')") Change it
          button(type="button" @click="go(-1)") Previous
          button(type="button" data-next @click="go(1)") Next
        textarea.vlab__note(v-model="note.note" rows="2" placeholder="What should be different? (kept in this browser)" aria-label="Note on this effect" @input="save" @keydown.stop)
        div.vlab__verdict
          button(type="button" data-copy :disabled="!requests" @click="copy") {{ copied ? 'Copied' : `Copy change requests (${requests})` }}
          span.vlab__hint ← → next effect · Space pause · R again · 1 good · 2 change
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, reactive, ref, shallowRef } from 'vue'
import { useI18n } from 'vue-i18n'
import { mountVfxLab, type LabGround, type VfxLab } from '@/game/gfx/vfxLab'
import type { ReelAsk } from '@/game/gfx/fxReel'
import { DRAWN_FX } from '@/game/gfx/drawnFx'
import { ENEMIES } from '@/game/data/enemies'
import { CLASS_IDS, PRESTIGE_IDS, SKILL_BY_ID } from '@/game/data/skills'

interface Entry { id: string; name: string; what: string; group: string; ask: ReelAsk; /** When it was last redone: a verdict from before that is about another picture. */ redone?: string }
interface Note { v: '' | 'good' | 'change'; note: string; /** When it was judged. */ at?: string }

const { t, te } = useI18n()
const say = (key: string, or: string): string => (te(key) ? t(key) : or)
/** "groundSlam" → "ground slam". */
const words = (s: string): string => s.replace(/([A-Z])/g, ' $1').toLowerCase()

const SPEEDS = [0.1, 0.25, 0.5, 1]
const GROUNDS: LabGround[] = ['grass', 'snow', 'sand', 'night']
type Filter = 'all' | 'open' | 'change' | 'good' | 'again' | 'drawn'
const FILTERS: Array<{ id: Filter; title: string }> = [{ id: 'all', title: 'All' }, { id: 'open', title: 'Open' }, { id: 'change', title: 'Change' }, { id: 'good', title: 'Good' }, { id: 'again', title: 'Reworked' }, { id: 'drawn', title: 'Still drawn' }]
/** Which still have flat, outlined pieces, by look (#326). */
const drawn = new Map(DRAWN_FX.flatMap(g => g.ids.split(' ').map(id => [id, g.look] as const)))

/** What was redone after its first verdicts, and when. (An enemy's charged blow is asked for by its data.) */
const ROUND = '2026-12-29T20:00:00Z'
const HYDRA_ROUND = '2026-12-29T23:30:00Z'
const REDONE = new Set([
  'fireball', 'firecracker', 'phoenixFlight', 'supernova', 'royalDecree', 'decreeOfSilence', 'imperialAscension', 'wispSwarm', 'infernoWave',
  ...['voidDragon', 'elderDragon', 'hydra'].flatMap(b => [1, 0.55, 0.2].map(hp => `boss:${b}:${hp}`))
])

const listOf: Entry[] = [
  ...[...CLASS_IDS, ...PRESTIGE_IDS].flatMap(cls => Object.values(SKILL_BY_ID).filter(s => s.cls === cls && s.kind === 'active').map((s): Entry => ({
    id: s.id, name: say(`skill.${s.id}.name`, words(s.id)), what: `${say(`class.${cls}.name`, cls)}, level ${s.level}`, group: say(`class.${cls}.name`, cls), ask: { skill: s.id }
  }))),
  ...ENEMIES.filter(e => e.script).flatMap((e): Entry[] => ([['', 1], [', half health', 0.55], [', last stand', 0.2]] as const).map(([more, hp]) => ({
    id: `boss:${e.id}:${hp}`, name: say(`enemy.${e.id}`, words(e.id)) + more, what: 'The scripted fight', group: 'Boss fights', ask: { boss: e.id, hp }
  }))),
  ...ENEMIES.flatMap(e => e.abilities.map((a, i): Entry => ({
    id: `foe:${e.id}:${i}`, name: `${say(`enemy.${e.id}`, words(e.id))}: ${words(a.kind)}`, what: `${e.rank}, ${a.type ?? e.type}`,
    group: e.rank === 'boss' ? 'Boss attacks' : e.rank === 'elite' ? 'Elite attacks' : 'Enemy attacks', ask: { foe: e.id, ability: i }
  })))
]
const charged = new Set(ENEMIES.flatMap(e => e.abilities.flatMap((a, i) => a.charged ? [`foe:${e.id}:${i}`] : [])))
const entries: Entry[] = listOf.map(e => REDONE.has(e.id) || charged.has(e.id) ? { ...e, redone: e.id.startsWith('boss:hydra') ? HYDRA_ROUND : ROUND } : e)

const KEY = 'bc-vfx-notes'
const notes = reactive<Record<string, Note>>({})
try { Object.assign(notes, JSON.parse(localStorage.getItem(KEY) ?? '{}')) } catch { /* nothing kept */ }
const save = (): void => { try { localStorage.setItem(KEY, JSON.stringify(notes)) } catch { /* private window */ } }

const find = ref('')
const filter = ref<Filter>('all')
/** Judged before it was last redone. */
const again = (e: Entry): boolean => !!e.redone && !!notes[e.id]?.v && (notes[e.id]!.at ?? '') < e.redone
const fits = (e: Entry, f: Filter): boolean => f === 'all' || (f === 'again' ? again(e) : f === 'drawn' ? drawn.has(e.id) : false) || (notes[e.id]?.v || 'open') === f
const countOf = (f: Filter): number => entries.filter(e => fits(e, f)).length
const listed = computed(() => {
  const q = find.value.trim().toLowerCase()
  return entries.filter(e => fits(e, filter.value) && (!q || `${e.name} ${e.id} ${e.group}`.toLowerCase().includes(q)))
})
const groups = computed(() => {
  const by = new Map<string, Entry[]>()
  // (Those still drawn by what they look like: one answer may do for all of a look.)
  const of = (e: Entry): string => (filter.value === 'drawn' ? drawn.get(e.id) ?? e.group : e.group)
  for (const e of listed.value) by.set(of(e), [...(by.get(of(e)) ?? []), e])
  return [...by].map(([title, items]) => ({ title, items }))
})

const query = (): URLSearchParams => new URLSearchParams(window.location.hash.split('?')[1] ?? '')
const current = shallowRef<Entry>(entries.find(e => e.id === query().get('fx')) ?? entries[0]!)
const note = computed(() => (notes[current.value.id] ??= { v: '', note: '' }))

const stage = ref<HTMLElement | null>(null)
let lab: VfxLab | null = null
const speed = ref(1)
const paused = ref(false)
const ground = ref<LabGround>('grass')
const weak = ref(false)
const progress = ref(0)
const copied = ref(false)

const pick = (e: Entry): void => {
  current.value = e
  copied.value = false
  lab?.show(e.ask)
  history.replaceState(null, '', `#/vfx-lab?fx=${encodeURIComponent(e.id)}`)
}
const go = (by: number): void => {
  const list = listed.value.length ? listed.value : entries
  const i = list.findIndex(e => e.id === current.value.id)
  pick(list[(i + by + list.length) % list.length]!)
}
const judge = (v: 'good' | 'change'): void => { note.value.v = note.value.v === v && !again(current.value) ? '' : v; note.value.at = new Date().toISOString(); save() }
const setSpeed = (s: number): void => { speed.value = s; if (lab) lab.speed = s }
const togglePause = (): void => { paused.value = !paused.value; if (lab) lab.paused = paused.value }
const setGround = (g: LabGround): void => { ground.value = g; lab?.ground(g) }
const toggleWeak = (): void => { weak.value = !weak.value; lab?.weak(weak.value) }

// (A wish from before the rework was dealt with.)
const asked = computed(() => entries.filter(e => notes[e.id] && !again(e) && (notes[e.id]!.v === 'change' || notes[e.id]!.note.trim())))
const requests = computed(() => asked.value.length)
const copy = async (): Promise<void> => {
  const text = ['Effect change requests (#322)', ...asked.value.map(e => `- ${e.name} (${e.id})${notes[e.id]!.v === 'good' ? ' [good]' : ''}: ${notes[e.id]!.note.trim() || 'change it'}`)].join('\n')
  await navigator.clipboard.writeText(text)
  copied.value = true
}

const onKey = (e: KeyboardEvent): void => {
  if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return
  const act: Record<string, () => void> = { ArrowRight: () => go(1), ArrowLeft: () => go(-1), ' ': togglePause, r: () => lab?.replay(), 1: () => judge('good'), 2: () => judge('change') }
  const fn = act[e.key]
  if (fn) { e.preventDefault(); fn() }
}

let raf = 0
const poll = (): void => { raf = requestAnimationFrame(poll); const c = lab?.time(); progress.value = c ? Math.min(1, c.t / c.of) : 0 }

onMounted(() => {
  if (!stage.value) return
  lab = mountVfxLab(stage.value)
  pick(current.value)
  raf = requestAnimationFrame(poll)
  window.addEventListener('keydown', onKey)
  ;(window as unknown as { __vfxlist: string[] }).__vfxlist = entries.map(e => e.id)
})
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKey)
  cancelAnimationFrame(raf)
  lab?.dispose()
  lab = null
})
</script>

<style scoped lang="sass">
.vlab
  position: fixed
  inset: 0
  display: grid
  grid-template-columns: 17rem 1fr
  background: #1b2244
  color: #fff
  font-family: var(--font-ui)
  h1, h2
    margin: 0.6rem 0 0.3rem
  h2
    font-size: 0.95rem
    color: #b9c4ee
  button
    padding: 0.28rem 0.6rem
    border: 2px solid #0f1a30
    border-radius: 0.4rem
    background: #2f3a70
    color: #fff
    font: inherit
    font-size: 0.82rem
    cursor: pointer
    &:hover
      background: #3b4888
    &:disabled
      opacity: 0.5
      cursor: default
    &.is-on
      background: #3fd060
      color: #0f1a30
    &.is-change
      background: #ffb03a
.vlab__side
  display: flex
  flex-direction: column
  min-height: 0
  padding: 0.6rem
  background: #151b38
.vlab__filters
  display: flex
  flex-wrap: wrap
  gap: 0.25rem
  margin-top: 0.4rem
  button
    flex: 1
    padding: 0.2rem
    font-size: 0.72rem
.vlab__list
  display: flex
  flex-direction: column
  gap: 2px
  overflow: auto
.vlab__find
  padding: 0.35rem 0.5rem
  border-radius: 0.4rem
  border: 2px solid #0f1a30
  background: #26305e
  color: #fff
  font: inherit
.vlab button.vlab__item
  display: flex
  flex-shrink: 0
  justify-content: space-between
  align-items: center
  border: 0
  background: transparent
  text-align: left
  &:hover
    background: #26305e
  &.is-on
    background: #3fd060
.vlab__tag
  padding: 0 0.35rem
  border-radius: 0.3rem
  background: #ffb03a
  color: #2a1a00
  font-size: 0.68rem
  &.is-good
    background: #b8f0c4
    color: #0f3a1c
  &.is-again
    background: #ff9ad8
    color: #3a0a2a
  &.is-note
    background: #cfd8ff
    color: #1b2244
.vlab__main
  display: flex
  flex-direction: column
  min-width: 0
  min-height: 0
  padding: 0.6rem
  gap: 0.5rem
.vlab__bar
  display: flex
  flex-wrap: wrap
  align-items: center
  gap: 0.3rem
.vlab__what
  color: #b9c4ee
  font-size: 0.82rem
.vlab__sep
  width: 0.6rem
.vlab__stage
  position: relative
  flex: 1
  min-height: 0
  border-radius: 0.5rem
  overflow: hidden
.vlab__progress
  position: absolute
  left: 0
  right: 0
  bottom: 0
  height: 4px
  background: #0f1a30
.vlab__progress-fill
  height: 100%
  background: #ffcf4a
.vlab__panel
  display: grid
  grid-template-columns: auto 1fr auto
  align-items: center
  gap: 0.6rem
.vlab__verdict
  display: flex
  flex-wrap: wrap
  align-items: center
  gap: 0.3rem
.vlab__note
  resize: vertical
  padding: 0.4rem 0.6rem
  border: 2px solid #0f1a30
  border-radius: 0.4rem
  background: #26305e
  color: #fff
  font: inherit
.vlab__hint
  color: #9fb0e8
  font-size: 0.72rem
</style>
