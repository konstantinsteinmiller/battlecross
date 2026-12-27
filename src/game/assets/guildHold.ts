import bar from '@/assets/guild/bar.webp'
import end from '@/assets/guild/bar-end.webp'
import scroll from '@/assets/guild/bar-scroll.webp'
import skull from '@/assets/guild/bar-skull.webp'
import wings from '@/assets/guild/bar-wings.webp'
import button from '@/assets/guild/btn-gold.webp'
import title from '@/assets/guild/title-red.webp'
import frame from '@/assets/guild/window.webp'
import { ICON_ART } from './overrides'
import { holdImage } from './uiPreload'

/** The guild look's bars and window, in hand before the first one is drawn (`uiPreload.ts`); the rest comes with `PaintWarm`. */
export const holdGuildArt = (): void => { for (const u of [bar, end, skull, wings, scroll, frame, title, button]) holdImage(u); for (const n of ['fast-forward', 'pause', 'help', 'sound']) holdImage(ICON_ART.get(n)) }
