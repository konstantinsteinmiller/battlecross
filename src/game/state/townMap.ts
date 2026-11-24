import { reactive } from 'vue'

/** The town's fullscreen map (#244): open or not, and the person whose card is shown. */
export const townMap = reactive({ open: false, pick: '' })

export const openTownMap = (): void => { townMap.open = true; townMap.pick = '' }
export const closeTownMap = (): void => { townMap.open = false; townMap.pick = '' }
