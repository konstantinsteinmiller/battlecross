<template lang="pug">
  //- DEV ONLY (not registered in a build): every thing of a town as the code draws it, in its low-poly sculpt and in the high-poly one
  //- (roadmap #310, sculpt-3d-models.md). Nothing here is translated.
  div.tlab
    aside.tlab__side
      h1 Town lab
      template(v-for="g in GROUPS" :key="g")
        h2(v-if="of(g).length") {{ g }} ({{ of(g).length }})
        button.tlab__item(v-for="i in of(g)" :key="i.id" type="button" :class="{ 'is-on': i.id === id }" @click="pick(i.id)") {{ i.name }}
    main.tlab__main
      div.tlab__bar
        strong {{ items.find(i => i.id === id)?.name ?? '' }}
        span(v-for="n in counts" :key="n.kind") {{ n.kind }}: {{ n.tris }} triangles
        button(type="button" @click="turnBy(Math.PI / 4)") Turn
        button(type="button" @click="game = !game; lab?.pitch(game ? 52 : 22)") {{ game ? 'From the side' : 'Game camera' }}
      div.tlab__stage(ref="stage")
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, shallowRef } from 'vue'
import { mountTownLab, type LabKind, type TownLab } from '@/game/gfx/townLab'
import type { TownItem } from '@/game/gfx/sculpt/townCatalogue'

const GROUPS = ['Scenery', 'Set pieces', 'Places', 'Street', 'Houses', 'Rooms'] as const
const stage = ref<HTMLElement | null>(null)
let lab: TownLab | null = null
let turned = 0
const items = shallowRef<TownItem[]>([])
const id = ref('')
const game = ref(false)
const counts = ref<Array<{ kind: LabKind; tris: number }>>([])
const of = (g: string): TownItem[] => items.value.filter(i => i.group === g)
const pick = (i: string): void => {
  id.value = i
  lab?.show([i])
  counts.value = (['drawn', 'low', 'high'] as const).map(kind => ({ kind, tris: lab?.tris(i, kind) ?? 0 }))
}
const turnBy = (a: number): void => { turned += a; lab?.turn(turned) }
onMounted(async () => {
  lab = await mountTownLab(stage.value!)
  items.value = lab.items
  Object.assign(window, { __townLab: lab })
  pick(new URLSearchParams(location.hash.split('?')[1]).get('i') ?? lab.items[0]!.id)
})
onBeforeUnmount(() => lab?.dispose())
</script>

<style scoped lang="sass">
.tlab
  position: fixed
  z-index: 99999
  inset: 0
  display: flex
  background: #20242c
  color: #f2ecdc
  font: 14px system-ui, sans-serif
.tlab__side
  width: 220px
  overflow-y: auto
  padding: 10px
.tlab__side h1
  font-size: 18px
.tlab__side h2
  margin: 12px 0 4px
  font-size: 13px
.tlab__item
  display: block
  width: 100%
  padding: 5px 8px
  text-align: left
  border-radius: 5px
.tlab__item.is-on
  background: #3a5f8f
.tlab__main
  flex: 1
  display: flex
  flex-direction: column
  min-width: 0
.tlab__bar
  display: flex
  gap: 16px
  align-items: center
  padding: 8px 12px
.tlab__bar button
  padding: 4px 10px
  border-radius: 5px
  background: #3a4252
.tlab__stage
  flex: 1
  min-height: 0
</style>
