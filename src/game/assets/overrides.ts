import overrides from 'virtual:asset-overrides'
import { GUILD_UI } from '@/use/guildUi'

/**
 * ─── Drop-in assets ──────────────────────────────────────────────────────────
 *
 * Everything is procedural by default: canvas-baked textures, vector icons
 * and a synth. A file dropped into `public/` under the name of the thing it
 * replaces takes over from the procedural version (the names are listed in
 * `art-todo.md` and `sound-todo.md`):
 *
 *   public/audio/sfx/<sfx name>.ogg         → that sound effect
 *   public/audio/boss-sfx/<attack id>.ogg  → that boss attack's sound (`tools/boss-sfx-lab`)
 *   public/audio/music/<track id>.ogg       → that music track (or jingle)
 *   public/images/textures/ground.webp      → the ground's detail map
 *   public/images/items/<item id>.webp      → that item's icon
 *   public/images/skills/<skill id>.webp    → that skill's icon
 *   public/images/portraits/<look>.webp     → that speaker's portrait
 *   public/images/ui/<name>.webp            → map parchment, logo and the like
 *   public/images/icons/<family>-<id>.webp  → a UI glyph, status, class emblem, slot or mark
 *   public/images/landmarks/<node id>.webp  → that place's picture on the world map
 *   public/audio/voice/<lang>/<line id>.ogg → that dialogue line, spoken
 *
 * The list is taken at BUILD time (`assetOverridesPlugin` in vite.config.ts),
 * so the game only requests files that exist; a missing one is never a 404.
 * Each map is keyed by the file name without its extension.
 */
const byName = (files: string[] | undefined, dir: string): Map<string, string> => {
  const base = import.meta.env.BASE_URL
  const m = new Map<string, string>()
  for (const f of files ?? []) m.set(f.slice(0, f.lastIndexOf('.')), `${base}${dir}/${f}`)
  return m
}

export const SFX_FILES = byName(overrides.sfx, 'audio/sfx')
/** The boss attacks' recorded sounds (#249), by attack id (`audio/synth.ts` `playBossSfx`). */
export const BOSS_SFX_FILES = byName(overrides.bossSfx, 'audio/boss-sfx')
export const MUSIC_FILES = byName(overrides.music, 'audio/music')
export const TEXTURE_FILES = byName(overrides.textures, 'images/textures')
export const ITEM_ART = byName(overrides.items, 'images/items')
export const SKILL_ART = byName(overrides.skills, 'images/skills')
export const PORTRAIT_ART = byName(overrides.portraits, 'images/portraits')
export const UI_ART = byName(overrides.ui, 'images/ui')
/** Painted icons, by `<family>-<id>`: `ui-<GameIcon name>`, `status-<id>`,
 *  `class-<class id>`, `slot-<item slot>`, `mark-<mark id>`, `boss-<finale leader kind>` (the "Try Boss again" heads). A missing one
 *  keeps its vector glyph. */
export const ICON_ART = byName(overrides.icons, 'images/icons')
/** The painted logo badge (`emblem`) and mascot (`mascot`), shown by the loader. */
export const LOGO_ART = byName(overrides.logo, 'images/logo')
/** The painted landmarks of the world map, by node id (`<town>-ruined` for a
 *  burned town). A missing one keeps the map's own drawing. */
export const LANDMARK_ART = byName(overrides.landmarks, 'images/landmarks')
// The Guild Enamel interface (#307) wears its own icons, items, skills, portraits and pictures: same names, its own folder.
if (GUILD_UI) {
  for (const [map, files, dir] of [
    [ICON_ART, overrides.guildIcons, 'icons'], [PORTRAIT_ART, overrides.guildPortraits, 'portraits'], [UI_ART, overrides.guildUi, 'ui'],
    [ITEM_ART, overrides.guildItems, 'items'], [SKILL_ART, overrides.guildSkills, 'skills'],
    [LANDMARK_ART, overrides.guildLandmarks, 'landmarks'], [LOGO_ART, overrides.guildLogo, 'logo']
  ] as const) for (const [name, url] of byName(files, `images/guild/${dir}`)) map.set(name, url)
}
/** Recorded dialogue lines, keyed `<lang>/<line id>` (`audio/speech.ts`). */
export const VOICE_FILES = byName(overrides.voice ?? [], 'audio/voice')
