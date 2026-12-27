/**
 * ─── The Guild Enamel interface (roadmap #307) ───────────────────────────────
 *
 * Owner, 2026-12-27: "guard the new UI design behind the feature flag VITE_APP_GUILD_ENAMEL_UI=true, so we can revert it if needed
 * quickly". On, the interface wears gold-rimmed enamel: `assets/css/guild` restyles every component under `html.guild`, the painted
 * parts of `assets/guild` stand in for the icons, portraits and backdrops of the same names, and a few components draw another
 * markup (`GUILD_UI`). Off, none of it is in the build and the interface is the one it was.
 *
 * DEV: `?ui=old` / `?ui=new` in the address wins over the flag, to compare both.
 */
const devArm = (): string | null => (typeof location === 'undefined' ? null : new URLSearchParams(location.search).get('ui'))

export const GUILD_UI: boolean = import.meta.env.DEV && devArm()
  ? devArm() === 'new'
  : import.meta.env.VITE_APP_GUILD_ENAMEL_UI === 'true'

/** Put the look on the page: its class, and its stylesheet (a chunk of its own, in before the app is drawn). */
export const installGuildUi = async (): Promise<void> => {
  // The literal, not the constant: a build without the flag must not even carry the chunk.
  if (import.meta.env.DEV || import.meta.env.VITE_APP_GUILD_ENAMEL_UI === 'true') {
    if (!GUILD_UI) return
    document.documentElement.classList.add('guild')
    void import('@/game/assets/guildHold').then(m => m.holdGuildArt())
    await import('@/assets/css/guild/index.sass')
  }
}
