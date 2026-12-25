<template lang="pug">
  //- DEV ONLY (the route is not registered in a build): every character and every animation it has, one at a time, with the
  //- game's own animator, before anything ships (roadmap #266); and the first Tripo3D models beside them (#265, here only).
  //- Nothing here is translated.
  div.lab3
    aside.lab3__side
      h1 3D lab
      input.lab3__find(v-model="find" type="search" placeholder="Find a character…" aria-label="Find a character")
      div.lab3__list
        template(v-for="g in groups" :key="g.title")
          h2 {{ g.title }} ({{ g.items.length }})
          button.lab3__item(
            v-for="c in g.items" :key="c.id" type="button"
            :class="{ 'is-on': c.id === charId, 'has-model': modelsOf(c.id).length > 0 }"
            :data-char="c.id"
            @click="pick(c)"
          ) {{ c.name }}
            span.lab3__tag(v-if="modelsOf(c.id).length") 3D
    main.lab3__main
      div.lab3__bar
        strong {{ current?.name ?? '' }}
        span.lab3__sep
        label Speed
        button(v-for="s in SPEEDS" :key="s" type="button" :class="{ 'is-on': speed === s }" @click="setSpeed(s)") {{ s }}×
        button(type="button" :class="{ 'is-on': paused }" data-pause @click="togglePause") {{ paused ? 'Play' : 'Pause' }}
        button(type="button" :disabled="!paused" @click="lab?.step()") Step
        button(type="button" :class="{ 'is-on': gameCam }" @click="toggleCam") Game camera
        select(v-if="canHold" v-model="held" aria-label="Held weapon" @change="rebuild")
          option(v-for="h in HELD" :key="h" :value="h") {{ h || 'as the look' }}
      div.lab3__stage(ref="stage")
        div.lab3__progress
          div.lab3__progress-fill(:style="{ width: `${progress * 100}%` }")
      section.lab3__tripo(v-if="current")
        h2 Tripo3D model
        p.lab3__note(v-if="!modelsOf(current.id).length") None for this character yet. Files in art-3d/tripo/ named {{ fileStem(current.id) }}--&lt;model&gt;.glb show up here.
        template(v-else)
          div.lab3__bar
            button(type="button" :class="{ 'is-on': !modelUrl }" @click="setModel(null)") Rig only
            button(v-for="m in modelsOf(current.id)" :key="m.url" type="button" :class="{ 'is-on': modelUrl === m.url }" :data-model="m.label" @click="setModel(m.url)") {{ m.label }}
            label.lab3__tog
              input(type="checkbox" v-model="celOn" @change="setModel(modelUrl)")
              |  in the game's cel shader
            select(v-if="modelClips.length" v-model="modelClip" aria-label="Model animation" @change="lab?.modelClip(modelClip || null)")
              option(value="") (no clip)
              option(v-for="c in modelClips" :key="c" :value="c") {{ c }}
          p.lab3__note The model stands to the right of the game's rig, scaled to the rig's height.
    aside.lab3__anims
      h2 Animations ({{ anims.length }})
      template(v-for="k in KINDS" :key="k.id")
        h3(v-if="animsOf(k.id).length") {{ k.title }}
        button.lab3__item(
          v-for="a in animsOf(k.id)" :key="a.id" type="button"
          :class="{ 'is-on': a.id === animId }"
          :data-anim="a.id"
          @click="playAnim(a)"
        ) {{ a.name }}
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { mountLab3d, type Lab3d } from '@/game/gfx/lab3d'
import { labCharacters, type AnimKind, type LabAnim, type LabChar } from '@/game/gfx/rigs/labCatalogue'
import type { Held } from '@/game/gfx/rigs/humanoid'

const SPEEDS = [0.1, 0.25, 0.5, 1, 2]
const HELD = ['', 'none', 'sword', 'dagger', 'greatsword', 'axe', 'hammer', 'club', 'staff', 'wand', 'gun', 'cannon', 'bow', 'sling', 'scythe', 'flask']
const KINDS: Array<{ id: AnimKind; title: string }> = [
  { id: 'move', title: 'Move' }, { id: 'attack', title: 'Attacks' }, { id: 'cast', title: 'Casts and abilities' },
  { id: 'react', title: 'Reactions' }, { id: 'town', title: 'At work (town)' }
]

// ─── Tripo3D models (#265): art-3d/tripo/<character>--<model>.glb, in the lab only ──
const MODEL_FILES = import.meta.glob('/art-3d/tripo/*.glb', { query: '?url', import: 'default', eager: true }) as Record<string, string>
/** The file stem a character's models carry: 'hero-m', 'look-sfShadow', 'enemy-goblin'. */
const fileStem = (id: string): string => id.replace(':', '-')
const MODELS = Object.entries(MODEL_FILES).map(([path, url]) => {
  const name = path.split('/').pop()!.replace(/\.glb$/, '')
  const [stem, label] = name.split('--') as [string, string | undefined]
  return { stem, label: label ?? name, url }
}).sort((a, b) => a.label.localeCompare(b.label))
const modelsOf = (id: string): typeof MODELS => MODELS.filter(m => m.stem === fileStem(id))

const all = labCharacters()
const find = ref('')
const groups = computed(() => {
  const q = find.value.trim().toLowerCase()
  const list = q ? all.filter(c => c.name.toLowerCase().includes(q) || c.id.toLowerCase().includes(q)) : all
  // The characters with a 3D model first, then the game's groups.
  const titles: Array<[string, (c: LabChar) => boolean]> = [
    ['Tripo3D models', c => modelsOf(c.id).length > 0],
    ...(['Heroes', 'People', 'Enemies', 'Bosses', 'Minions', 'Things'] as const).map(g => [g, (c: LabChar) => c.group === g] as [string, (c: LabChar) => boolean])
  ]
  return titles.map(([title, fn]) => ({ title, items: list.filter(fn) })).filter(g => g.items.length)
})

const stage = ref<HTMLElement | null>(null)
let lab: Lab3d | null = null
const charId = ref('')
const current = computed(() => all.find(c => c.id === charId.value) ?? null)
const anims = ref<LabAnim[]>([])
const animId = ref('')
const animsOf = (k: AnimKind): LabAnim[] => anims.value.filter(a => a.kind === k)
const speed = ref(1)
const paused = ref(false)
const gameCam = ref(false)
const held = ref('')
const canHold = computed(() => current.value?.kind === 'hero' || current.value?.kind === 'look')
const modelUrl = ref<string | null>(null)
const celOn = ref(true)
const modelClips = ref<string[]>([])
const modelClip = ref('')
const progress = ref(0)

const pick = (c: LabChar): void => {
  charId.value = c.id
  held.value = ''
  rebuild()
  const m = modelsOf(c.id)
  void setModel(m.length ? m[0]!.url : null)
  const q = new URLSearchParams(window.location.hash.split('?')[1] ?? '')
  q.set('c', c.id)
  history.replaceState(null, '', `#/3d-lab?${q}`)
}
const rebuild = (): void => {
  if (!lab || !current.value) return
  anims.value = lab.show(current.value, { held: (held.value || undefined) as Held | undefined })
  const a = anims.value.find(x => x.id === animId.value) ?? anims.value[0]
  if (a) playAnim(a)
}
const playAnim = (a: LabAnim): void => {
  animId.value = a.id
  lab?.play(a)
}
const setSpeed = (s: number): void => { speed.value = s; if (lab) lab.speed = s }
const togglePause = (): void => { paused.value = !paused.value; if (lab) lab.paused = paused.value }
const toggleCam = (): void => { gameCam.value = !gameCam.value; lab?.gameView(gameCam.value) }
const setModel = async (url: string | null): Promise<void> => {
  modelUrl.value = url
  modelClip.value = ''
  modelClips.value = lab ? await lab.model(url, celOn.value) : []
}

let raf = 0
const poll = (): void => { raf = requestAnimationFrame(poll); progress.value = lab?.progress() ?? 0 }

onMounted(() => {
  if (!stage.value) return
  lab = mountLab3d(stage.value)
  const q = new URLSearchParams(window.location.hash.split('?')[1] ?? '')
  const first = all.find(c => c.id === q.get('c')) ?? all.find(c => modelsOf(c.id).length) ?? all[0]!
  pick(first)
  const a = anims.value.find(x => x.id === q.get('a'))
  if (a) playAnim(a)
  raf = requestAnimationFrame(poll)
})
onBeforeUnmount(() => { cancelAnimationFrame(raf); lab?.dispose(); lab = null })
</script>

<style scoped lang="sass">
.lab3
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
.lab3__side, .lab3__anims
  display: flex
  flex-direction: column
  min-height: 0
  padding: 0.6rem
  overflow: auto
  background: #151b38
.lab3__list
  display: flex
  flex-direction: column
  gap: 2px
.lab3__find
  padding: 0.35rem 0.5rem
  border-radius: 0.4rem
  border: 2px solid #0f1a30
  background: #26305e
  color: #fff
  font: inherit
.lab3__item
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
.lab3__tag
  padding: 0 0.3rem
  border-radius: 0.3rem
  background: #ffcf4a
  color: #2a1a00
  font-size: 0.65rem
  font-weight: 800
.lab3__main
  display: flex
  flex-direction: column
  min-width: 0
  min-height: 0
  padding: 0.6rem
  gap: 0.5rem
.lab3__bar
  display: flex
  flex-wrap: wrap
  align-items: center
  gap: 0.4rem
  button, select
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
.lab3__sep
  flex: 0 0 1rem
.lab3__stage
  position: relative
  flex: 1 1 auto
  min-height: 20rem
  border-radius: 0.6rem
  overflow: hidden
  border: 2px solid #0f1a30
.lab3__progress
  position: absolute
  left: 0
  right: 0
  bottom: 0
  height: 4px
  background: rgba(0, 0, 0, 0.35)
.lab3__progress-fill
  height: 100%
  background: #ffcf4a
.lab3__tripo h2
  margin-top: 0
.lab3__note
  margin: 0.2rem 0
  color: #b9c4ee
  font-size: 0.82rem
.lab3__tog
  color: #dfe6ff
  cursor: pointer
</style>
