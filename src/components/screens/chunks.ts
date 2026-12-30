import { idleTask } from '@/utils/idleQueue'
import type { TalkWindow } from '@/game/dialog/types'

/**
 * The full screens — the world map, the hero's book (with its 3D doll), the
 * trade, trainer and healer tables — as chunks of their own: none of them is
 * on screen while the first place loads, and together they were ~160 kB of the
 * scene's chunk. `use/useLoadAhead.ts` has each fetched as it is about to be
 * wanted, so opening one does not wait.
 *
 * Dynamic imports live here, in a module the obfuscator leaves alone
 * (`vite.config.ts`): its string-array pass would otherwise break them.
 */
export const SCREEN_CHUNKS = {
  worldMap: () => import('./WorldMap.vue'),
  heroBook: () => import('./hero/HeroBook.vue'),
  trade: () => import('./trade/TradeScreen.vue'),
  teach: () => import('./trade/TeachScreen.vue'),
  healer: () => import('./trade/HealerScreen.vue'),
  alchemy: () => import('./trade/AlchemyScreen.vue'),
  // The forge (#99).
  smithing: () => import('./trade/SmithScreen.vue'),
  sellOre: () => import('./trade/SellOreScreen.vue'),
  // The gamblers' tables (#91, #92).
  memory: () => import('../modals/MemoryGame.vue'),
  itemBattle: () => import('../modals/ItemBattle.vue'),
  cups: () => import('../modals/CupsGame.vue'),
  // The fort's fair games (afterplay §9).
  whack: () => import('../modals/WhackGame.vue'),
  ring: () => import('../modals/RingTossGame.vue'),
  arm: () => import('../modals/ArmWrestleGame.vue'),
  // Not screens, but not on the first frame either: a conversation's layer
  // (towns and decisions) and the options window.
  dialog: () => import('../dialog/DialogLayer.vue'),
  // The small talk overheard in a town (it reads the town's life, a lazy chunk too).
  overheard: () => import('../dialog/OverheardLayer.vue'),
  options: () => import('../organisms/OptionsModal.vue')
}

export type ScreenChunk = keyof typeof SCREEN_CHUNKS

/** The window a townsperson opens → its chunk (the siege's is part of the scene's). */
export const WINDOW_SCREEN: Readonly<Record<Exclude<TalkWindow, 'siege'>, ScreenChunk> & { siege?: undefined }> = {
  shop: 'trade', trainer: 'teach', healer: 'healer', alchemy: 'alchemy', smithing: 'smithing', sellOre: 'sellOre',
  memory: 'memory', itemBattle: 'itemBattle', cups: 'cups', whack: 'whack', ring: 'ring', arm: 'arm'
}

/** The idle queue's key of a screen's chunk. */
export const screenTask = (name: ScreenChunk): string => `screen:${name}`

/**
 * Queue some screens' chunks on the background queue (`utils/idleQueue.ts`), in this order. Which ones and when is the load plan's
 * (`game/assets/loadPlan.ts`): only what the hero opens by himself is queued, a trader's table or a mini-game comes as he walks up to
 * who offers it. A screen opened before its turn loads at once.
 */
export const queueScreens = (names: readonly ScreenChunk[]): void => {
  names.forEach((name, i) => idleTask(screenTask(name), SCREEN_CHUNKS[name], 10 + i))
}
