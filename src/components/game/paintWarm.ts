import type { InjectionKey } from 'vue'

/** How many of `PaintWarm.vue`'s groups the browser has drawn on this page: once each. */
export const paintSteps = { done: 0, town: false }
/** Provided `true` round a full screen that is only being painted ahead: it holds no pause, makes no sound, takes no key and marks nothing as seen. */
export const PAINTED_AHEAD = Symbol('painted ahead') as InjectionKey<boolean>
