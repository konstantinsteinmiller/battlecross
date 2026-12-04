import { toggleAutopilot } from '@/game/autopilot'

/**
 * The training run's two doors (roadmap #263): typing "cmpnc" anywhere (not into a text field), and thirty taps in a row on the
 * mute button. Either one switches it on, and again off. Silent: no counter, no toast, no flag kept anywhere.
 *
 * "In a row": a tap anywhere else, a key, or a pause longer than `TAP_GAP_MS` starts the count again. Thirty is even, so the
 * sound is as it was.
 */
const WORD = 'cmpnc'
export const MUTE_TAPS = 30
export const TAP_GAP_MS = 2500

let taps = 0
let lastTap = 0
let button: Element | null = null

/** Test seam: forget the count. */
export const __resetMuteTaps = (): void => { taps = 0; lastTap = 0; button = null }

/** One tap on the mute button (its click). Returns whether it switched the run. `now` is injectable for tests. */
export const muteTap = (e?: Event, now: number = Date.now()): boolean => {
  const el = e?.currentTarget
  if (el instanceof Element) button = el
  if (now - lastTap > TAP_GAP_MS) taps = 0
  lastTap = now
  if (++taps < MUTE_TAPS) return false
  taps = 0
  toggleAutopilot()
  return true
}

/** Any other press breaks the row. */
const otherPress = (e: Event): void => {
  const t = e.target
  if (button && t instanceof Node && button.contains(t)) return
  taps = 0
}

export const installAutopilotDoor = (): (() => void) => {
  let typed = ''
  let last = 0
  const onKey = (e: KeyboardEvent): void => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.key.length !== 1) return
    const el = e.target as HTMLElement | null
    if (el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable)) return
    taps = 0
    const now = Date.now()
    if (now - last > 2000) typed = ''
    last = now
    typed = (typed + e.key.toLowerCase()).slice(-WORD.length)
    if (typed !== WORD) return
    typed = ''
    toggleAutopilot()
  }
  window.addEventListener('keydown', onKey, true)
  window.addEventListener('pointerdown', otherPress, true)
  return () => {
    window.removeEventListener('keydown', onKey, true)
    window.removeEventListener('pointerdown', otherPress, true)
  }
}
