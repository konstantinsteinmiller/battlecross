// ─── Cheat-menu doors no-op stub (Poki / Playgama release build) ─────────────
//
// Replaces `@/use/useCheatWord` via `resolve.alias` whenever `platformPolicy.devTools` is false. The real module
// opens the cheat menu on the typed word (and, through `useCheatTap`, on fifty taps on the health bar); a release
// must ship neither door. Must mirror the real module's export surface (`useCheatTap` imports `openCheatMenu`,
// `GameScene` imports `installCheatWord`).

export const openCheatMenu = (): void => {}

export const installCheatWord = (): (() => void) => () => {}
