import bar from '@/assets/guild/bar.webp'
import end from '@/assets/guild/bar-end.webp'
import scroll from '@/assets/guild/bar-scroll.webp'
import skull from '@/assets/guild/bar-skull.webp'
import wings from '@/assets/guild/bar-wings.webp'
import button from '@/assets/guild/btn-gold.webp'
import topic from '@/assets/guild/btn-blue.webp'
import story from '@/assets/guild/btn-green.webp'
import leave from '@/assets/guild/btn-orange.webp'
import hero from '@/assets/guild/btn-red.webp'
import card from '@/assets/guild/card.webp'
import title from '@/assets/guild/title-red.webp'
import frame from '@/assets/guild/window.webp'
import { ICON_ART } from './overrides'
import { withStartArt } from './startArt'
import { holdImage } from './uiPreload'

/** The guild look's bar (the loading screen's own) and the start plate's gold at once, its window before the first one is drawn (`uiPreload.ts`, `startArt.ts`); the rest comes with `PaintWarm`. */
export const holdGuildArt = (): void => {
  for (const u of [bar, end, skull, wings, scroll, button]) holdImage(u)
  withStartArt(() => { for (const u of [frame, title]) holdImage(u); for (const n of ['fast-forward', 'pause', 'help', 'sound']) holdImage(ICON_ART.get(n)) })
}
/** The plates of a conversation (the speech card, the names, the topics): as the hero walks up to somebody, or the first list comes up bare. */
export const holdTalkArt = (): void => { for (const u of [card, topic, hero, story, leave]) holdImage(u) }
