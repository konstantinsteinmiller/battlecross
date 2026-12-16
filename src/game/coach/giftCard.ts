import { reactive } from 'vue'

/**
 * The one-tap lesson card (`MentorCard.vue`): who gives which skill for nothing. Nettle's on the first level's road (#277) and
 * Sefa Galewing's at the Goblin Hollows' way in (`coach/hollowsTeacher.ts`). `flow.talkTo` fills it before it opens the card;
 * empty, the card is Nettle's.
 */
export const giftCard = reactive({
  /** The teacher's NPC id (her name is `npc.<id>.name`). */
  npc: '',
  skill: '',
  /** What she says as it is taken (a line key; '' nothing). */
  bark: '',
  /** The step row that goes out when it is taken ('' none). */
  row: '',
  /** Given whatever it asks (level, attributes): a gift past the trainer's own gates. */
  whatever: false,
  /** A skill book's card (the first level's), not a teacher's: no teacher, and a way to leave it ("Don't need that"). */
  book: false
})
