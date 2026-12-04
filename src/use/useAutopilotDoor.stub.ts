// ─── Training-run doors no-op stub (Poki / Playgama release build) ───────────
//
// Replaces `@/use/useAutopilotDoor` via `resolve.alias` whenever `platformPolicy.devTools` is false: a release ships neither
// door, nor the run behind them (nothing else imports it). Must mirror the real module's export surface (`GameScene` imports
// `installAutopilotDoor`, `FMuteButton` imports `muteTap`).

export const MUTE_TAPS = 30
export const TAP_GAP_MS = 2500

export const __resetMuteTaps = (): void => {}

export const muteTap = (_e?: Event, _now?: number): boolean => false

export const installAutopilotDoor = (): (() => void) => () => {}
