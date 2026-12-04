<template lang="pug">
  div.item-card(v-if="item" :class="{ 'is-flat': flat }" :style="{ '--tier': tint }")
    //- `headless`: the slip above already shows the icon and the name; only the kind (slot, tier) stays.
    p.item-card__kind(v-if="headless") {{ t(`slot.${item.slot}`) }} · {{ t(`tier.${item.tier}`) }}
    div.item-card__head(v-else)
      span.item-card__icon
        ItemIcon(:id="id")
      span.item-card__title
        span.item-card__name {{ t(`item.${id}.name`) }}
          span.item-card__plus(v-if="plus") +{{ plus }}
          //- Its heroic rank (afterplay §2.4).
          span.item-card__plus.is-heroic(v-if="hero") {{ t('relic.heroicBadge', { n: hero }) }}
        span.item-card__sub
          | {{ t(`slot.${item.slot}`) }} · {{ t(`tier.${item.tier}`) }}
    ul.item-card__lines
      li.item-card__weapon.is-attr(v-if="item.weapon" :style="{ '--dot': attrColor(item.weapon.scale) }") {{ t(`weapon.${item.weapon.style}`, { attr: t(`attr.${item.weapon.scale}.short`) }) }}
      //- What the weapon does for this hero, in the colour of the attribute it scales with (#207).
      li.item-card__damage(v-if="dmg && item.weapon" :style="{ '--dot': attrColor(item.weapon.scale) }")
        span.item-card__dmg-num {{ dmg.hit }}
        span.item-card__dmg-label {{ t('weapon.hit') }}
        span.delta(v-if="dmgDelta" :class="dmgDelta > 0 ? 'is-up' : 'is-down'") {{ signed(dmgDelta) }}
        span.item-card__dps {{ t('weapon.dps', { n: dmg.dps }) }}
      li(v-if="item.armor || armorDelta")
        span(:class="{ 'is-gone': !item.armor }") {{ t('mod.armor', { n: armorOf || wornArmor }) }}
        span.delta(v-if="armorDelta" :class="armorDelta > 0 ? 'is-up' : 'is-down'") {{ signed(armorDelta) }}
      li(
        v-for="l in lines"
        :key="l.id"
        :class="{ unique: !l.attr, 'is-attr': l.attr }"
        :style="l.attr ? { '--dot': attrColor(l.id) } : undefined"
      )
        span(:class="{ 'is-gone': l.gone }") {{ t(l.key, { n: l.n }) }}
        span.delta(v-if="compared && l.delta" :class="l.delta > 0 ? 'is-up' : 'is-down'") {{ signed(l.delta) }}
    //- One of a boss pair (afterplay §2.4): what wearing both adds.
    template(v-if="partner")
      p.item-card__set {{ t('relic.set', { item: t(`item.${partner}.name`) }) }}
      ul.item-card__lines
        li.unique(v-for="l in setLines" :key="l.id") {{ t(l.key, { n: l.n }) }}
    //- What it is measured against: the piece worn in its slot.
    p.item-card__versus(v-if="worn")
      span.item-card__versus-icon
        ItemIcon(:id="worn.id")
      | {{ t('bag.versus', { item: t(`item.${worn.id}.name`) }) }}
    p.item-card__from(v-if="showSource && sourceKnown") {{ t(`source.${item.drop.src}`, { zone: t(`node.${item.drop.zone}.name`) }) }}
</template>

<script setup lang="ts">
/**
 * One item, spelled out: what it is, what it needs, what it gives. With
 * `against` (the id of the piece worn in its slot) every line also says how
 * it differs from that piece — green for more, red for less — and the lines
 * only the worn piece has are listed struck through: what would be given up.
 */
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { ITEM_BY_ID, TIER_COLOR, setPartner } from '@/game/data/items'
import { forgedArmor, forgedMods } from '@/game/data/forge'
import { ATTR_COLOR, type Attr } from '@/game/data/attributes'
import { heroicRank, isNodeOpen, profile, upgradeLevel } from '@/game/state/profile'
import { NODE_BY_ID, type NodeId } from '@/game/data/zones'
import { SET_BONUS } from '@/game/data/relics'
import ItemIcon from '@/components/art/ItemIcon.vue'
import { compareMods, modLines, signed, type ModCompare } from './modLines'
import { slotEmpty, weaponNumbers } from './heroSheet'

const props = withDefaults(defineProps<{
  id: string
  showSource?: boolean
  /** The worn piece to compare with ('' or null: no comparison). */
  against?: string | null
  /** Drawn bare, to sit inside a frame of its own (no border, page or shadow of its own). */
  flat?: boolean
  /** Without its icon and name (the row it opens from keeps them): the kind line and what it gives. */
  headless?: boolean
}>(), { showSource: false, against: null, flat: false, headless: false })
const { t } = useI18n()
const item = computed(() => ITEM_BY_ID[props.id])
/** Where it comes from is said only of a place the hero knows: open on his map or been to (#playtest-weakspots round 2 #12: item text
 *  named places he had never heard of). Sources that name no place (a smithy, the siege, the colosseum) always show. */
const NO_PLACE = new Set(['siege', 'smith', 'arena'])
const sourceKnown = computed(() => {
  const d = item.value?.drop
  if (!d) return false
  if (NO_PLACE.has(d.src) || !NODE_BY_ID[d.zone]) return true
  return profile.world.cleared.includes(d.zone) || isNodeOpen(d.zone as NodeId)
})
const worn = computed(() => (props.against && props.against !== props.id ? ITEM_BY_ID[props.against] : undefined))
const tint = computed(() => TIER_COLOR[item.value?.tier ?? 1])
// An owned piece is shown as the smith left it (roadmap #90): its level, and
// its numbers grown by it; the worn one it is set against likewise.
const plus = computed(() => upgradeLevel(props.id))
const wornPlus = computed(() => (worn.value ? upgradeLevel(worn.value.id) : 0))
const hero = computed(() => heroicRank(props.id))
const wornHero = computed(() => (worn.value ? heroicRank(worn.value.id) : 0))
const partner = computed(() => (item.value ? setPartner(item.value) : ''))
const setLines = computed(() => modLines(item.value?.set ? SET_BONUS[item.value.set] : undefined))
const r1 = (v: number): number => Math.round(v * 10) / 10
const armorOf = computed(() => (item.value ? r1(forgedArmor(item.value, plus.value, hero.value)) : 0))
const wornArmor = computed(() => (worn.value ? r1(forgedArmor(worn.value, wornPlus.value, wornHero.value)) : 0))
const lines = computed<ModCompare[]>(() => compareMods(
  item.value ? forgedMods(item.value, plus.value, hero.value) : undefined,
  worn.value ? forgedMods(worn.value, wornPlus.value, wornHero.value) : undefined
))
// Nothing worn in its slot: every number it gives is a gain, and says so in green.
const gainOnly = computed(() => !worn.value && slotEmpty(props.id))
const compared = computed(() => !!worn.value || gainOnly.value)
const armorDelta = computed(() => (worn.value ? r1(armorOf.value - wornArmor.value) : gainOnly.value ? armorOf.value : 0))
const attrColor = (id: string): string => ATTR_COLOR[id as Attr]
// The weapon's number for this hero, and how it differs from the weapon worn (#207).
const dmg = computed(() => weaponNumbers(props.id))
const dmgDelta = computed(() => {
  const w = worn.value
  const a = dmg.value
  const b = w ? weaponNumbers(w.id) : null
  return a && b ? a.hit - b.hit : 0
})
</script>

<style scoped lang="sass">
@use '@/assets/css/cel'

// A parchment card under a ribbon in the item's tier colour. The card brings
// its own page and its own ink, so it reads the same in any window.
.item-card
  position: relative
  display: flex
  flex-direction: column
  gap: 0.4rem
  padding: clamp(0.5rem, 2.2vmin, 0.8rem)
  border-radius: var(--bc-r-md)
  border: var(--bc-ol) solid var(--bc-ink)
  background: linear-gradient(180deg, var(--bc-paper-hi) 0, var(--bc-paper-hi) 0.4rem, var(--bc-paper) 0.4rem, var(--bc-paper) 100%)
  box-shadow: var(--bc-drop)
  color: var(--bc-paper-ink)
  text-align: start
  // Border-inset ornaments (roadmap #127).
  +cel.ornate-corners(clamp(0.95rem, 4vmin, 1.3rem), 0.18rem)
// Inside a frame that is already there (the loot slip): no second border, page, shadow or corner ornaments.
.item-card.is-flat
  padding: 0.2rem 0 0
  border: 0
  border-radius: 0
  background: none
  box-shadow: none
  &::before
    display: none
.item-card__kind
  margin: 0
  opacity: 0.8
  font-size: 0.85em
.item-card__head
  display: flex
  align-items: center
  gap: 0.6rem
.item-card__icon
  width: clamp(2.6rem, 11vmin, 3.4rem)
  flex: 0 0 auto
.item-card__title
  display: flex
  flex-direction: column
  align-items: flex-start
  gap: 0.2rem
  min-width: 0
// The name on a two-tone band of the tier's colour.
.item-card__name
  max-width: 100%
  padding: 0.12em 0.6em
  border: var(--bc-ol-thin) solid var(--bc-ink)
  border-radius: var(--bc-r-sm)
  background: linear-gradient(180deg, color-mix(in srgb, var(--tier) 72%, var(--bc-white)) 0, color-mix(in srgb, var(--tier) 72%, var(--bc-white)) 46%, var(--tier) 46%, var(--tier) 100%)
  +cel.label
  font-size: clamp(0.9rem, 3.7vmin, 1.15rem)
  line-height: 1.15
  overflow-wrap: break-word
  hyphens: auto
// The smith's level beside the name (roadmap #90).
.item-card__plus
  display: inline-block
  margin-inline-start: 0.35em
  padding: 0 0.3em
  border: var(--bc-ol-thin) solid var(--bc-ink)
  border-radius: 999px
  background: var(--bc-gold)
  color: var(--bc-ink)
  font-size: 0.85em
  line-height: 1.1
// A heroic rank (afterplay §2.4) beside the smith's level.
.item-card__plus.is-heroic
  background: var(--bc-blood)
  color: var(--bc-white)
// A boss pair's set line (afterplay §2.4).
.item-card__set
  margin: 0
  color: var(--bc-paper-ink-soft)
  font-size: clamp(0.7rem, 2.9vmin, 0.88rem)
.item-card__sub
  color: var(--bc-paper-ink-soft)
  font-size: clamp(0.7rem, 2.9vmin, 0.88rem)
  line-height: 1.2
.item-card__lines
  margin: 0
  padding: 0
  list-style: none
  display: flex
  flex-direction: column
  gap: 0.1rem
  font-size: clamp(0.76rem, 3.1vmin, 0.95rem)
  line-height: 1.25
  .unique
    color: var(--bc-gold-deep)
  // An attribute's colour is a bead before its line: candy on cream is not
  // readable as text.
  .is-attr::before
    content: ''
    display: inline-block
    width: 0.62em
    height: 0.62em
    margin-inline-end: 0.4em
    border: 1.5px solid var(--bc-ink)
    border-radius: 50%
    background: var(--dot)
  // What the worn piece has and this one does not.
  .is-gone
    color: var(--bc-paper-ink-soft)
    text-decoration: line-through
// How a line differs from the worn piece's: a small flag after it.
.delta
  display: inline-block
  margin-inline-start: 0.45em
  padding: 0 0.4em
  border: 1.5px solid var(--bc-ink)
  border-radius: var(--bc-r-pill)
  color: var(--bc-text)
  font-size: 0.86em
  line-height: 1.3
  text-shadow: var(--bc-text-outline-thin)
  font-variant-numeric: tabular-nums
  &.is-up
    background: var(--bc-green-lo)
  &.is-down
    background: var(--bc-red-lo)
.item-card__weapon
  color: var(--bc-paper-ink-soft)
// The damage: the number in a pill of the scaling attribute's colour (candy on cream is not readable as text, a pill is).
.item-card__damage
  display: flex
  align-items: baseline
  flex-wrap: wrap
  gap: 0.35em
  font-weight: 700
.item-card__dmg-num
  padding: 0 0.55em
  border: var(--bc-ol-thin) solid var(--bc-ink)
  border-radius: var(--bc-r-pill)
  background: var(--dot)
  color: var(--bc-text)
  text-shadow: var(--bc-text-outline-thin)
  font-size: 1.15em
  line-height: 1.25
  font-variant-numeric: tabular-nums
.item-card__dps
  margin-inline-start: auto
  color: var(--bc-paper-ink-soft)
  font-size: 0.86em
  font-weight: 400
.item-card__versus
  display: flex
  align-items: center
  gap: 0.4rem
  margin: 0
  padding-top: 0.3rem
  border-top: 2px dashed rgba(var(--bc-paper-ink-rgb), 0.24)
  color: var(--bc-paper-ink-soft)
  font-size: clamp(0.68rem, 2.8vmin, 0.84rem)
  line-height: 1.2
.item-card__versus-icon
  width: 1.7em
  flex: 0 0 auto
.item-card__from
  margin: 0
  color: var(--bc-paper-ink-soft)
  font-size: clamp(0.68rem, 2.8vmin, 0.84rem)
</style>
