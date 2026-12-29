import { chapterDue } from '../state/chapter'
import { profile } from '../state/profile'
import { endingOf } from '../data/quests'
import { UI_ART } from './overrides'
import { chapterPainting, holdPainting, placePainting } from './journeyArt'

/**
 * ─── Where the hero goes next (#325) ─────────────────────────────────────────
 *
 * Which full-screen paintings the next few seconds may show, likeliest first: read from what is on screen (a window with ways on, a
 * scene that ends in a journey, a level just won). `use/useJourneyAhead.ts` asks again whenever one of these changes and has them
 * fetched and decoded (`journeyArt.ts`), two to four seconds before the loading screen or the card that shows them.
 */
export interface Whereabouts {
  modal: string
  screen: string
  node: string
  /** The result on screen: 'victory', 'defeat', 'retreat' or ''. */
  outcome: string
  /** The scene on screen when it is no plain visit (`Sim`). */
  scene: '' | 'assault' | 'chase' | 'descent' | 'under' | 'celebrate'
  /** The visit is won and its way out is open. */
  won: boolean
  /** The goal chip leads straight to the Goblin King's Hollows. */
  king: boolean
}

/** The painting of the chapter that opens as `node` is left for the first time ('' when none does). */
const leavingChapter = (node: string): string => {
  const n = node === 'plains' ? 1 : node === 'hollows' ? 2 : node === 'outskirts' ? 3 : 0
  return n && chapterDue(n) ? chapterPainting(n) : ''
}

/** On to a place: the Demon King's seat opens a chapter first. */
export const paintingsTo = (node: string): string[] =>
  [node === 'fortress' && chapterDue(4) && !(profile.world.visits.fortress ?? 0) ? chapterPainting(4) : '', placePainting(node)].filter(Boolean)

const endingPainting = (): string => {
  const flags = new Set(profile.world.flags)
  return flags.has('throneDone') && !profile.tips.endingSeen ? UI_ART.get(`ending-${endingOf(flags) || 'free'}`) ?? '' : ''
}

/** After a won level: its chapter, then the road the story takes from there. */
const afterWin = (node: string): string[] => [
  leavingChapter(node), endingPainting(),
  // The first level's floor gives way under the hero: the caves below are the Hollows' own.
  ...(node === 'plains' && chapterDue(1) ? [placePainting('hollows')] : []),
  ...(node === 'hollows' && chapterDue(2) ? [placePainting('hollows'), placePainting('sunford'), placePainting('woods')] : [])
]

const SCENE_NEXT: Readonly<Record<string, () => string[]>> = {
  assault: () => [UI_ART.get('chapter-hollows') ?? '', placePainting('hollows')],
  chase: () => [placePainting('woods')],
  descent: () => [placePainting('hollows')],
  under: () => [placePainting('sunford')],
  celebrate: () => [leavingChapter('hollows'), placePainting('sunford'), placePainting('woods')]
}

const MODAL_NEXT: Readonly<Record<string, readonly string[]>> = {
  arenaUnlock: ['sunford', 'woods'], woodsCall: ['woods'], kingCall: ['hollows'], arenaStart: ['arena'], unlock: ['sunford']
}

/** The paintings the next seconds may show, likeliest first. */
export const paintingsAhead = (w: Whereabouts): string[] => {
  const out: string[] = []
  const to = MODAL_NEXT[w.modal]
  if (to) out.push(...to.map(placePainting))
  // Down: up again in the same place, or off to Sunford's trainers.
  else if (w.modal === 'secondWind' || (w.modal === 'results' && w.outcome !== 'victory')) out.push(placePainting(w.node), placePainting('sunford'))
  else if (w.scene) out.push(...SCENE_NEXT[w.scene]!())
  else if (w.screen === 'zone' && (w.won || w.modal === 'results')) out.push(...afterWin(w.node))
  if (w.king && !w.modal) out.push(placePainting('hollows'))
  return [...new Set(out.filter(Boolean))]
}

/** Make a list of paintings ready, one after the other: the likeliest first has the line to itself. */
export const makeReady = async (urls: readonly string[]): Promise<void> => { for (const u of urls) await holdPainting(u) }
