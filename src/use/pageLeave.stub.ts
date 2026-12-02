// ─── pageLeave no-op stub (Playgama / YouTube Playables build only) ─────────
//
// Replaces `@/use/pageLeave` on the Playgama build via `resolve.alias` in
// `vite.config.ts`: Playables forbids the Page Visibility API and `pagehide`,
// so the session's quit point is simply not reported there. Must match the
// real module's export surface.

export const onPageLeave = (_fn: (why: 'hidden' | 'pagehide') => void, _back?: () => void): (() => void) => () => {}
