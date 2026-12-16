<template lang="pug">
  FModal(:model-value="true" :title="t('camp.pick.buyTitle')" :is-closable="true" surface="parchment" tone="gold" @update:model-value="close")
    div.pick
      p.pick__lead {{ t('camp.pick.buyLead') }}
      div.pick__stage
        //- The hero casts the skill in hand (a pose, no effect): tap a card to see how it moves.
        div.pick__hero(aria-hidden="true")
          HeroTurntable(ref="turn" @fail="live = false" v-if="live")
        ul.pick__cards
          li.pick__item(v-for="o in options" :key="o.skill.id")
            button.pick__card(
              type="button"
              :class="{ 'is-sel': seen === o.skill.id, 'is-yours': !o.can }"
              :style="{ '--tint': o.color }"
              :data-pick="o.cls"
              :aria-pressed="seen === o.skill.id"
              @click="choose(o.skill.id)"
            )
              span.pick__icon
                SkillIcon(:id="o.skill.id")
              span.pick__text
                span.pick__class {{ t(`class.${o.cls}.name`) }}
                span.pick__name {{ t(`skill.${o.skill.id}.name`) }}
                span.pick__style {{ t(`camp.pick.style.${o.cls}`) }}
              span.pick__mark(v-if="!o.can" aria-hidden="true")
                GameIcon(name="check")
            //- Learned straight from the card (owner's batch of 2026-12-05): its price, and the button.
            div.pick__buy(v-if="o.can" :data-buy="o.cls")
              PriceTag.pick__price(:n="costOf(o.skill.id)" :base="fullOf(o.skill.id)" :bad="blockOf(o.skill.id) === 'gold'" plain)
              FButton(:label="t('trainer.learn')" type="success" size="sm" :is-disabled="blockOf(o.skill.id) !== ''" @click="learn(o.skill.id)")
            span.pick__known(v-else-if="learned.includes(o.skill.id)") {{ t('trainer.known') }}
      //- Where the chosen school leads (#289, idea 6): three of its later skills, the last its level-20 signature. A tap has the
      //- hero cast one and the card below say what it does and when it is taught.
      div.pick__path(v-if="seenCls && pathOf(seenCls).length" :style="{ '--tint': colorOf(seenCls) }" data-path)
        span.pick__class {{ t('camp.pick.grows') }}
        p.pick__becomes(v-if="te(`camp.pick.becomes.${seenCls}`)") {{ t(`camp.pick.becomes.${seenCls}`) }}
        ul.pick__steps
          li(v-for="id in pathOf(seenCls)" :key="id")
            button.pick__card.pick__step(
              type="button"
              :class="{ 'is-sel': peek === id }"
              :data-path-skill="id"
              :aria-pressed="peek === id"
              :aria-label="t(`skill.${id}.name`)"
              @click="peekAt(id)"
            )
              span.pick__icon
                SkillIcon(:id="id")
              span.pick__lvl {{ t('hud.level', { n: levelOf(id) }) }}
      //- The skill in hand, as the teachers' own card shows it (or the later skill looked at).
      div.pick__card-in-hand(v-if="peek || seen")
        SkillCard(:id="peek || seen")
    template(#footer v-if="learned.length")
      FButton(:label="t('continue')" type="primary" @click="close")
</template>

<script setup lang="ts">
/**
 * ─── The first build choice (#181, D1; owner's batch of 2026-12-05) ──────────
 *
 * The camp's lessons are the player's first look at how different the classes are: the three rescued teachers each offer the
 * first skill of their school, one card each (icon, class, a one-line style). Tapping a card shows its description and has the hero
 * cast it in a small view (D2: a pose, not an effect). Each card has its price and a Learn button: the lesson is learned right here,
 * no walk to the teacher, and the Bandit Chief's purse (`zoneMode`) leaves the hero the coins for all three. The first one learned is
 * the camp's lesson taken (`learnFromCard`): the knight's last words and the Goblin King's bounty follow.
 *
 * Opened by itself once the knight has said his thanks, and by talking to any of the camp's teachers while no lesson is taken yet;
 * the usual trainer window follows once one is. Closed with none learned, the way out opens all the same.
 */
import { computed, onUnmounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { flow } from '@/game/flow'
import { campCards, learnFromCard } from '@/game/coach/campLesson'
import { learnBlock, lesson, profile, skillCost, skillFullCost } from '@/game/state/profile'
import { currentZone } from '@/game/boot'
import { sfx } from '@/game/audio/sfx'
import { FIRST_LEVEL_BEATS, noteStep } from '@/game/playStats'
import { schoolPath } from '@/game/data/schoolPath'
import { CLASSES, SKILL_BY_ID, type ClassId } from '@/game/data/skills'
import FModal from '@/components/molecules/FModal.vue'
import FButton from '@/components/atoms/FButton.vue'
import SkillIcon from '@/components/art/SkillIcon.vue'
import SkillCard from '@/components/game/SkillCard.vue'
import PriceTag from '@/components/game/PriceTag.vue'
import GameIcon from '@/components/icons/GameIcon.vue'
import HeroTurntable from '@/components/screens/hero/HeroTurntable.vue'

const { t, te } = useI18n()
// The camp's lesson window: the first lesson learned here is free, as the knight says (`skillCost`'s camp gift; owner, 2026-12-05:
// "the knight says the first lecture is free, but all three cost 62 gold"). Cleared as the window goes.
lesson.camp = true
const live = ref(true)
const turn = ref<InstanceType<typeof HeroTurntable> | null>(null)
/** Learned here, this time: the cards keep their place (a learned one shows "Learned"). */
const learned = ref<string[]>([])
/** The card list is read when the window opens: a card learned here stays in its place. */
const options = ref(campCards())
/** Reactive reads of the price and what blocks it (the purse changes as lessons are bought). */
const costOf = (id: string): number => { void profile.gold; return skillCost(id) }
/** The full fee, shown struck through while the first lesson is free. */
const fullOf = (id: string): number => skillFullCost(id)
const blockOf = (id: string): string => { void profile.gold; void profile.hero.learned.length; return learnBlock(id) }

const choose = (id: string): void => {
  sfx('uiClick')
  peek.value = ''
  turn.value?.cast(id)
  seen.value = id
}
const seen = ref('')
/** A later skill of the chosen school being looked at ('' = the card's own). */
const peek = ref('')
/** The chosen card's school. */
const seenCls = computed(() => (seen.value ? SKILL_BY_ID[seen.value]?.cls ?? '' : ''))
const pathOf = (cls: string): string[] => schoolPath(cls)
const colorOf = (cls: string): string => CLASSES[cls as ClassId]?.color ?? 'transparent'
const levelOf = (id: string): number => SKILL_BY_ID[id]?.level ?? 1
const peekAt = (id: string): void => {
  sfx('uiClick')
  peek.value = peek.value === id ? '' : id
  turn.value?.cast(peek.value || seen.value)
}
const learn = (id: string): void => {
  if (!learnFromCard(id)) { sfx('denied'); return }
  sfx('uiLearn')
  if (!learned.value.length) noteStep(FIRST_LEVEL_BEATS.learn!)
  learned.value = [...learned.value, id]
  peek.value = ''
  options.value = options.value.map(o => (o.skill.id === id ? { ...o, can: false } : o))
  turn.value?.cast(id)
  seen.value = id
}
const close = (): void => {
  // Seen and closed: the way out opens, learned or not (#268).
  const camp = currentZone()?.sim.camp
  if (camp) camp.lessonSeen = true
  flow.modal = ''
}
onUnmounted(() => { lesson.camp = false })
</script>

<style scoped lang="sass">
.pick
  display: flex
  flex-direction: column
  gap: 0.6rem
  max-width: 34rem
.pick__lead
  margin: 0
  text-align: center
  color: var(--bc-on-accent)
  font-size: clamp(0.85rem, 3.4vmin, 1.05rem)
.pick__stage
  display: grid
  grid-template-columns: minmax(0, 1fr) minmax(0, 2fr)
  gap: 0.6rem
  align-items: stretch
.pick__hero
  // The turntable fills this box and the cards decide how tall it is: its canvas must never size the box (a canvas that
  // takes its size from the box that takes its size from the canvas grew without end on a tall narrow screen).
  position: relative
  min-height: 9rem
  min-width: 0
  border-radius: var(--bc-r-md)
  background: radial-gradient(circle at 50% 35%, rgba(255, 255, 255, 0.5), rgba(0, 0, 0, 0.08))
  overflow: hidden
  :deep(.turntable)
    position: absolute
    inset: 0
    width: 100%
    height: 100%
.pick__cards
  list-style: none
  margin: 0
  padding: 0
  display: flex
  flex-direction: column
  gap: 0.4rem
.pick__item
  display: flex
  flex-direction: column
  gap: 0.25rem
.pick__buy
  display: flex
  align-items: center
  justify-content: flex-end
  gap: 0.5rem
.pick__known
  align-self: flex-end
  font-size: 0.8rem
  font-weight: 700
  color: var(--bc-green)
.pick__card
  display: flex
  align-items: center
  gap: 0.6rem
  width: 100%
  padding: 0.4rem 0.6rem
  border: var(--bc-ol-thin) solid var(--bc-ink)
  border-radius: var(--bc-r-md)
  background: rgba(255, 255, 255, 0.55)
  text-align: left
  cursor: pointer
  &.is-sel
    background: color-mix(in srgb, var(--tint) 30%, white)
    box-shadow: 0 0 0 0.18rem var(--tint)
.pick__icon
  flex: 0 0 auto
  width: 2.6rem
  height: 2.6rem
.pick__text
  display: flex
  flex-direction: column
  min-width: 0
.pick__class
  font-size: 0.72rem
  text-transform: uppercase
  letter-spacing: 0.04em
  color: color-mix(in srgb, var(--tint) 62%, black)
.pick__name
  font-weight: 700
.pick__mark
  margin-left: auto
  width: 1.3rem
  height: 1.3rem
  color: var(--bc-green)
.pick__card.is-yours
  opacity: 0.8
.pick__style
  font-size: 0.82rem
  color: var(--bc-text-dim, #5a4a38)
// The chosen school's path: the cards' own look, small and in a row.
.pick__path
  display: flex
  flex-direction: column
  gap: 0.2rem
.pick__becomes
  margin: 0
  font-size: 0.82rem
  color: var(--bc-text-dim, #5a4a38)
.pick__steps
  list-style: none
  margin: 0
  padding: 0
  display: grid
  grid-template-columns: repeat(3, minmax(0, 1fr))
  gap: 0.4rem
.pick__step
  justify-content: center
  gap: 0.4rem
  padding: 0.3rem 0.4rem
  .pick__icon
    width: 2.2rem
    height: 2.2rem
.pick__lvl
  font-size: 0.78rem
  font-weight: 700
  white-space: nowrap
.pick__card-in-hand
  max-height: 11rem
  overflow: auto
</style>
