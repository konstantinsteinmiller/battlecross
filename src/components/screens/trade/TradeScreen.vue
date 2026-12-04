<template lang="pug">
  TradeFrame(
    ref="frame"
    art="trade"
    :look="npc ? npc.look : 'peddler'"
    :name="npc ? t(`npc.${npc.id}.name`) : ''"
    :line="npc ? t(`npc.${npc.id}.talk`) : ''"
    purse
  )
    div.trade(:class="{ 'has-sel': !!sel, 'is-dragging': drag.state.active, 'from-bag': !!sel && sel.from === 'bag' }")
      //- ── The merchant's shelf ──────────────────────────────────────────────
      section.trade__side.trade__shelf(data-drop="goods" :class="dropClass('goods')")
        h3.trade__cap {{ t('shop.goods') }}
        //- A trader's own discount (Weapony Landfill, #256): said on the shelf, every price struck through to the lower one.
        p.trade__sale(v-if="off > 0" data-sale) {{ t('shop.sale', { pct: Math.round(off * 100) }) }}
        div.trade__scroll
          //- The rare shelf (#19): a tier above, stocked for today.
          div.trade__rare(v-if="rare.length" data-rare)
            div.trade__rare-head
              span.trade__rare-cap {{ t('shelf.title') }}
              FButton(
                v-if="canRestock"
                :label="t('shelf.restock')"
                type="warning"
                size="sm"
                :icon="rewardIsVideo ? 'video' : undefined"
                :is-disabled="adInFlight"
                @click="restock"
              )
              span.trade__rare-note(v-else) {{ t('shelf.tomorrow') }}
            div.trade__grid
              ItemCell.ware.is-rare(
                v-for="it in rare"
                :key="it.id"
                :id="it.id"
                :class="{ 'is-owned': owns(it.id) }"
                :selected="isSel('goods', it.id)"
                :dim="owns(it.id)"
                v-on="owns(it.id) ? {} : drag.handle({ id: it.id, from: 'goods' })"
                @click="pick('goods', it.id)"
              )
                template(#tag)
                  span.trade__owned(v-if="owns(it.id)") {{ t('shop.owned') }}
                  PriceTag(v-else :n="buyCost(it.id)" :bad="profile.gold < buyCost(it.id)")
          p.trade__empty(v-if="stock.length === 0") {{ t('shop.empty') }}
          div.trade__grid
            ItemCell.ware(
              v-for="it in stock"
              :key="it.id"
              :id="it.id"
              :class="{ 'is-owned': owns(it.id) }"
              :selected="isSel('goods', it.id)"
              :dim="owns(it.id)"
              v-on="owns(it.id) ? {} : drag.handle({ id: it.id, from: 'goods' })"
              @click="pick('goods', it.id)"
            )
              template(#tag)
                span.trade__owned(v-if="owns(it.id)") {{ t('shop.owned') }}
                PriceTag(v-else :n="buyCost(it.id, off)" :base="off > 0 ? buyCost(it.id) : 0" :bad="profile.gold < buyCost(it.id, off)")

      //- ── The table: the item under discussion ──────────────────────────────
      section.trade__table(data-drop="table" :class="{ 'is-open': !!sel }")
        template(v-if="sel")
          button.trade__sheet-close(type="button" :aria-label="t('close')" @click="sel = null")
            GameIcon(name="close")
          //- The piece itself scrolls; the price and the deal stay in reach.
          div.trade__paper
            ItemCard(:id="sel.id" :against="against" show-source)
            StatList.trade__changes(v-if="changes.some(r => r.delta !== 0)" :rows="changes" layout="chips" only-changed)
          div.trade__deal
            span.trade__deal-label {{ sel.from === 'bag' ? t('shop.value') : t('shop.price') }}
            PriceTag.trade__deal-price(:n="price" :base="sel.from === 'goods' ? basePrice : 0" :bad="sel.from !== 'bag' && profile.gold < price && !owns(sel.id)")
          p.trade__why(v-if="why") {{ why }}
          div.shop__actions
            FButton(v-if="sel.from === 'bag' && wornSlot" :label="t('bag.unequip')" type="danger" size="sm" @click="takeOff")
            FButton.trade__act(
              :label="actLabel"
              :type="sel.from === 'bag' ? 'warning' : 'success'"
              :size="short ? 'sm' : 'md'"
              :is-disabled="!can"
              @click="act"
            )
        p.trade__hint(v-else) {{ t('shop.hint') }}

      //- ── What was sold this visit, to be had back at the price paid ────────
      section.trade__back(v-if="buyBack.length" data-drop="back")
        h3.trade__cap {{ t('shop.buyBack') }}
        div.trade__back-row
          ItemCell.back(
            v-for="b in buyBack"
            :key="b.id"
            :id="b.id"
            :selected="isSel('back', b.id)"
            v-on="drag.handle({ id: b.id, from: 'back' })"
            @click="pick('back', b.id)"
          )
            template(#tag)
              PriceTag(:n="b.gold" :bad="profile.gold < b.gold")

      //- ── The hero's bag ─────────────────────────────────────────────────────
      section.trade__side.trade__bag(data-drop="bag" :class="dropClass('bag')")
        div.trade__capbar
          h3.trade__cap {{ t('menu.inventory') }}
          //- Quick sell: a tap sells (a mouse can also hold Shift and click).
          button.trade__quick(
            v-if="bag.length"
            type="button"
            :class="{ 'is-on': quick }"
            :aria-pressed="quick"
            :title="t('quickSell.hint')"
            data-quick-sell
            @click="toggleQuick"
          )
            span.trade__quick-knob(aria-hidden="true")
            | {{ t('quickSell.title') }}
        div.trade__scroll
          p.trade__empty(v-if="bag.length === 0") {{ t('bag.empty') }}
          div.trade__grid
            ItemCell.cell(
              v-for="it in bag"
              :key="it.id"
              :id="it.id"
              :selected="isSel('bag', it.id)"
              :worn="!!equippedIn(it.id)"
              :fresh="profile.inv.fresh.includes(it.id)"
              v-on="drag.handle({ id: it.id, from: 'bag' })"
              @click="bagClick(it.id, $event)"
            )
              template(#tag)
                PriceTag(:n="sellValue(it)")

      //- The deal, stamped over the whole table.
      DealStamp(:n="stamps" :text="t('shop.deal')" :tone="stampTone")

    //- How to quick sell: once, when the loot has piled up (after the Woods) or after three slow sales in a row.
    QuickSellTip(v-if="tipOpen" @close="closeTip")
    Teleport(to="body")
      div.drag-ghost(v-if="drag.state.active && drag.state.payload" :ref="drag.ghost")
        ItemIcon(:id="drag.state.payload.id")
</template>

<script setup lang="ts">
/**
 * ─── A merchant's table (D38) ────────────────────────────────────────────────
 *
 * A barter, not a list: the merchant's shelf on one side, the hero's bag on
 * the other, and between them the piece under discussion — its card, how it
 * compares with what he wears, the stats it would change, the price — and one
 * big action that is the deal: Buy, Sell, or Buy back.
 *
 *   tap a piece             put it on the table
 *   tap the action          strike the deal (coins cross the table)
 *   drag it across          the same in one move: a ware into the bag buys
 *                           it, a piece from the bag onto the shelf sells it
 *
 * The rules are `profile.ts`'s, unchanged: every named item is owned once,
 * a merchant pays a quarter of the price, worn gear is not sold (the table
 * offers to take it off first), Charisma haggles. What was sold in this visit
 * waits on the buy-back row at the price it fetched (`buyBackItem`) until the
 * conversation ends (`visit.ts`).
 */
import { computed, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { INFERNALS, ITEMS, ITEM_BY_ID, priceOf, sellValue, sellable, type ItemDef } from '@/game/data/items'
import { FORT } from '@/game/data/breaking'
import { INFERNAL_FORGE_FLAG } from '@/game/data/relics'
import {
  buyBack, buyBackItem, buyCost, buyItem, computeStats, equippedIn, markSeen, markTip, owns, profile, rareShelf, restockShelf, saveProfile,
  sellItem, shelfRefreshesLeft, unequip
} from '@/game/state/profile'
import { adInFlight, canOfferReward, claimReward, isRewardGated, rewardIsVideo } from '@/use/useAdGate'
import { resumeMusicAfterAd } from '@/use/useSound'
import { flow } from '@/game/flow'
import { sfx } from '@/game/audio/sfx'
import FButton from '@/components/atoms/FButton.vue'
import ItemIcon from '@/components/art/ItemIcon.vue'
import GameIcon from '@/components/icons/GameIcon.vue'
import ItemCard from '@/components/game/ItemCard.vue'
import ItemCell from '@/components/game/ItemCell.vue'
import PriceTag from '@/components/game/PriceTag.vue'
import DealStamp from '@/components/game/DealStamp.vue'
import StatList from '@/components/game/StatList.vue'
import { KEY_STATS, bySlot, slotFor, statRows, statsWith, wornAgainst } from '@/components/game/heroSheet'
import { shake } from '@/components/game/fx'
import { useDrag } from '@/components/game/useDrag'
import { useMedia } from '@/components/game/useMedia'
import QuickSellTip from '@/components/modals/QuickSellTip.vue'
import { QUICK_SELL_STREAK, QUICK_SELL_TIP, quickSellDue } from '@/game/data/quickSell'
import TradeFrame from './TradeFrame.vue'
import { trackVisit } from './visit'
import { weaponyBought } from '@/game/coach/weapony'
import { WEAPONY_NPC } from '@/game/data/weapony'

trackVisit()
const { t } = useI18n()
const npc = computed(() => flow.npc)
/** This trader's own discount (0 for most). */
const off = computed(() => npc.value?.discount ?? 0)
/** A phone in portrait: the table is a sheet over one of the sides. */
const portrait = useMedia('(max-aspect-ratio: 1/1)')
/** A phone on its side: the big action a size down, so the card has room. */
const short = useMedia('(max-height: 30rem)')
const frame = ref<InstanceType<typeof TradeFrame> | null>(null)

type Side = 'goods' | 'bag' | 'back'
interface Pick { from: Side; id: string }

/** What this merchant stocks (GDD §6): by slot and tier, as the town's fate
 *  left it. Legendaries are found, never sold. */
const stock = computed<ItemDef[]>(() => {
  const s = npc.value?.stock
  if (!s) return []
  const slots = s.slots as readonly string[]
  // A shelf of exactly these pieces (Weapony Landfill, #256), in that order.
  if (s.only) return s.only.map(id => ITEM_BY_ID[id]).filter((i): i is ItemDef => !!i)
  const plain = ITEMS.filter(i => i.tier < 6 && slots.includes(i.slot) && s.tiers.includes(i.tier))
  // The fort's Infernal stock once the Forgemaster has his forge back (afterplay B6).
  const infernal = flow.node === FORT && profile.world.flags.includes(INFERNAL_FORGE_FLAG)
    ? INFERNALS.filter(i => i.tier < 6 && slots.includes(i.slot) && s.tiers.includes(i.tier)) : []
  return [...plain, ...infernal].sort((a, b) => a.tier - b.tier || a.level - b.level)
})
/** Today's rare shelf: stocked once, kept in the save. */
const rareIds = ref<string[]>(npc.value?.stock && !npc.value.stock.only ? rareShelf(npc.value.id, npc.value.stock) : [])
const rare = computed<ItemDef[]>(() => rareIds.value.map(id => ITEM_BY_ID[id]).filter((i): i is ItemDef => !!i))
/** A re-stock is a rewarded video: none on a build without them (D60). */
const canRestock = computed(() => isRewardGated && canOfferReward.value && shelfRefreshesLeft() > 0)
const restock = async (): Promise<void> => {
  const n = npc.value
  if (!n?.stock) return
  const ok = await claimReward(() => {
    if (restockShelf(n.id, n.stock!)) rareIds.value = [...profile.meta.shelf.wares[n.id]!]
  })
  resumeMusicAfterAd()
  if (ok) { sfx('chest'); stamp('gold') }
}
const bag = computed<ItemDef[]>(() => profile.inv.items.map(id => ITEM_BY_ID[id]).filter((i): i is ItemDef => !!i && sellable(i)).sort(bySlot))

// ── The piece on the table ───────────────────────────────────────────────────
const sel = ref<Pick | null>(null)
const isSel = (from: Side, id: string): boolean => sel.value?.from === from && sel.value.id === id
const wornSlot = computed(() => (sel.value ? equippedIn(sel.value.id) : null))
const against = computed(() => (sel.value && !wornSlot.value ? wornAgainst(sel.value.id) : null))
const basePrice = computed(() => (sel.value && ITEM_BY_ID[sel.value.id] ? (off.value > 0 ? buyCost(sel.value.id) : priceOf(ITEM_BY_ID[sel.value.id]!)) : 0))
const price = computed(() => {
  const p = sel.value
  if (!p || !ITEM_BY_ID[p.id]) return 0
  return p.from === 'goods' ? buyCost(p.id, off.value) : p.from === 'bag' ? sellValue(ITEM_BY_ID[p.id]!) : buyBack.find(b => b.id === p.id)?.gold ?? 0
})

/** What wearing it would change (nothing for a piece already worn). */
const changes = computed(() => {
  const p = sel.value
  const now = computeStats()
  if (!p || wornSlot.value) return statRows(now, now, KEY_STATS)
  const slot = slotFor(p.id)
  return statRows(now, slot ? statsWith(slot, p.id) : now, KEY_STATS)
})

/** Can the deal on the table be struck? */
const can = computed(() => {
  const p = sel.value
  if (!p) return false
  if (p.from === 'goods') return !owns(p.id) && profile.gold >= price.value
  if (p.from === 'bag') return owns(p.id) && !wornSlot.value
  return !owns(p.id) && profile.gold >= price.value
})
const actLabel = computed(() => {
  const p = sel.value
  if (!p) return ''
  if (p.from === 'goods') return owns(p.id) ? t('shop.owned') : t('shop.buy')
  return p.from === 'bag' ? t('shop.sell') : t('shop.buyBackOne')
})
/** Why not, or what to know first. */
const why = computed(() => {
  const p = sel.value
  if (!p) return ''
  if (p.from === 'bag') return wornSlot.value ? t('bag.worn') : ''
  if (owns(p.id)) return ''
  if (profile.gold < price.value) return t('trainer.block.gold')
  return ''
})

const pick = (from: Side, id: string): void => {
  sel.value = { from, id }
  sfx('uiClick')
  if (from === 'bag' && profile.inv.fresh.includes(id)) { markSeen(id); saveProfile() }
}

// ── Quick sell ───────────────────────────────────────────────────────────────
/** The switch is on: a tap on a bag piece sells it at once. */
const quick = ref(false)
/** Sales in a row by the long way (tap the piece, tap Sell, or drag it): the lightbox shows at three. */
const slowStreak = ref(0)
const tipOpen = ref(false)
const showTip = (): void => { if (!tipOpen.value && !profile.tips[QUICK_SELL_TIP]) { tipOpen.value = true; markTip(QUICK_SELL_TIP) } }
const closeTip = (): void => { tipOpen.value = false; sfx('uiClose') }
const toggleQuick = (): void => { quick.value = !quick.value; sfx('uiClick'); if (quick.value) markTip(QUICK_SELL_TIP) }
/** A click on a bag piece: Shift or the switch sells it on the spot (worn gear is refused), else it goes on the table. */
const bagClick = (id: string, e: MouseEvent): void => {
  if (!(e.shiftKey || quick.value)) { pick('bag', id); return }
  if (equippedIn(id)) { sfx('denied'); frame.value?.say(t('bag.worn')); return }
  if (!tipOpen.value) markTip(QUICK_SELL_TIP)
  if (sel.value?.id === id) sel.value = null
  deal({ from: 'bag', id }, true)
}
onMounted(() => {
  // The next trader after the Woods: the loot has piled up, and this is how to clear it.
  if (quickSellDue(profile.tips, profile.world.cleared, profile.world.visits as Record<string, number>) && bag.value.length >= 2) window.setTimeout(showTip, 500)
})

// ── Striking the deal ────────────────────────────────────────────────────────
const stamps = ref(0)
const stampTone = ref<'green' | 'gold'>('green')
const stamp = (tone: 'green' | 'gold'): void => { stampTone.value = tone; stamps.value++ }

const deal = (p: Pick, quickly = false): boolean => {
  const gold = p.from === 'goods' ? buyCost(p.id, off.value) : p.from === 'bag' ? sellValue(ITEM_BY_ID[p.id]!) : buyBack.find(b => b.id === p.id)?.gold ?? 0
  const ok = p.from === 'goods' ? buyItem(p.id, off.value) : p.from === 'bag' ? sellItem(p.id) : buyBackItem(p.id)
  if (!ok) {
    sfx('denied')
    shake(document.querySelector('.trade__act'))
    if (p.from !== 'bag' && profile.gold < gold) frame.value?.say(t('shop.say.poor'))
    return false
  }
  sfx('uiBuy')
  sfx('coin')
  // Bought at Weapony's: once his window and talk are closed, the portrait lightbox says to put it on (`coach/weapony.ts`).
  if (p.from === 'goods' && npc.value?.id === WEAPONY_NPC) weaponyBought(p.id)
  if (p.from === 'bag') {
    void frame.value?.receive(gold)
    frame.value?.say(t('shop.say.sell'))
    stamp('gold')
    sel.value = null
    // Three sales the slow way in a row: the shortcut is worth showing.
    if (quickly) slowStreak.value = 0
    else if (++slowStreak.value >= QUICK_SELL_STREAK) showTip()
  } else {
    slowStreak.value = 0
    void frame.value?.pay(gold)
    frame.value?.say(t(p.from === 'goods' ? 'shop.say.buy' : 'shop.say.back'))
    stamp('green')
    // On a desktop the piece stays on the table, now owned. On a phone the
    // sheet steps aside: the stamp, and the piece arriving in the bag.
    sel.value = p.from === 'back' || portrait.value ? null : p
  }
  return true
}
const act = (): void => { if (sel.value) deal(sel.value) }
const takeOff = (): void => {
  const s = wornSlot.value
  if (!s) return
  unequip(s)
  sfx('uiClose')
}

// ── Across the table by hand ─────────────────────────────────────────────────
interface Held { id: string; from: Side }
const drag = useDrag<Held>({
  accepts: (p, zone) => {
    if (zone === 'table') return true
    if (zone === 'bag') return p.from !== 'bag' && !owns(p.id)
    if (zone === 'goods') return p.from === 'bag' && !equippedIn(p.id)
    return false
  },
  onDrop: (p, zone) => {
    if (zone === 'table') { pick(p.from, p.id); return true }
    const ok = deal(p)
    if (!ok) sel.value = { from: p.from, id: p.id }
    return ok
  },
  onStart: (p) => { sel.value = { from: p.from, id: p.id } }
})
const dropClass = (zone: 'goods' | 'bag'): Record<string, boolean> => {
  const p = drag.state.active ? drag.state.payload : null
  const would = !!p && (zone === 'bag' ? p.from !== 'bag' : p.from === 'bag')
  return { 'is-target': would, 'is-over': would && drag.state.over === zone }
}
</script>

<style scoped lang="sass">
@use '@/assets/css/cel'
@use '@/components/game/screen'
@use './trade'

// Weapony's sale (#256): a red ribbon under the shelf's heading.
.trade__sale
  +cel.label
  align-self: flex-start
  margin: 0 0 0.45rem
  padding: 0.18rem 0.6rem
  border: var(--bc-ol-thin) solid var(--bc-ink)
  border-radius: var(--bc-r-md)
  background: var(--bc-red)
  color: var(--bc-white)
  font-size: clamp(0.72rem, 2.9vmin, 0.92rem)
.trade__rare
  display: flex
  flex-direction: column
  gap: 0.4rem
  margin-bottom: 0.7rem
  padding: 0.4rem
  border: var(--bc-ol-thin) solid var(--bc-ink)
  border-radius: var(--bc-r-md)
  background: color-mix(in srgb, var(--bc-gold) 26%, transparent)
.trade__rare-head
  display: flex
  flex-wrap: wrap
  align-items: center
  justify-content: space-between
  gap: 0.3rem
.trade__rare-cap
  +cel.label
  color: var(--bc-on-accent)
  font-size: clamp(0.76rem, 3vmin, 0.95rem)
.trade__rare-note
  color: var(--bc-text-soft)
  font-size: clamp(0.62rem, 2.5vmin, 0.78rem)
.trade__capbar
  display: flex
  align-items: center
  justify-content: space-between
  gap: 0.5rem
.trade__quick
  display: inline-flex
  align-items: center
  gap: 0.35rem
  min-height: 1.9rem
  padding: 0.1rem 0.7rem 0.1rem 0.3rem
  border: var(--bc-ol-thin) solid var(--bc-ink)
  border-radius: 999px
  background: var(--bc-paper)
  color: var(--bc-ink)
  +cel.label
  font-size: 0.7rem
  cursor: pointer
  touch-action: manipulation
  -webkit-tap-highlight-color: transparent
  +cel.focus-ring
  &.is-on
    background: var(--bc-gold-hi)
    box-shadow: 0 2px 0 var(--bc-ink)
.trade__quick-knob
  width: 0.95rem
  height: 0.95rem
  border: var(--bc-ol-thin) solid var(--bc-ink)
  border-radius: 50%
  background: var(--bc-paper-hi)
  transition: transform 140ms var(--bc-ease-bounce)
.trade__quick.is-on .trade__quick-knob
  background: var(--bc-green)
  transform: translateX(0.1rem)
.ware.is-rare
  filter: drop-shadow(0 0 0.3rem color-mix(in srgb, var(--bc-gold) 70%, transparent))
</style>
