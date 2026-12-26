import { reactive, shallowReactive } from 'vue'

/** The town's fullscreen map (#244): open or not, and the person whose card is shown. */
export const townMap = reactive({ open: false, pick: '' })

export const openTownMap = (): void => { townMap.open = true; townMap.pick = '' }
export const closeTownMap = (): void => { townMap.open = false; townMap.pick = '' }

/** The town seen from above (#292, `gfx/townPicture.ts`) and the plan it is of; null until it is taken. */
export const townShot = shallowReactive<{ canvas: HTMLCanvasElement | null; plan: object | null }>({ canvas: null, plan: null })
