import { CAGES } from '../data/cages'
import { ZONES } from '../data/zones'
import { conversationOf, decisionOf, openingLines, talkCodeReady } from '../talk'
import { alsoVoices, approachVoices, lineIdsOf, pinVoices, preloadVoices } from './speech'
import { VOICE_FILES } from '../assets/overrides'
import { trackLoad } from '@/utils/idleQueue'

/**
 * ─── Voices ready before they are spoken (roadmap #211) ──────────────────────
 *
 * A recording is fetched and decoded whole before it plays; fetched only when the line came up, a busy moment made it
 * start late or break up. So the moment a place is on screen the lines it will speak are fetched and decoded in the
 * background: the hero's cries, the place's barks, the teachers' calls, a town's overheard talk. As the hero walks up to a townsperson,
 * their greeting comes and the first two lines of every topic he could raise, all first lines before any second (`preloadPersonVoices`);
 * during the conversation the same is asked again with every line (`prefetchVoices`, `talk.ts` linesAhead).
 *
 * Pure selection (`voiceIdsFor`), so a test holds it to the recordings the game has; the loading is `speech.ts`.
 */

export { lineIdsOf }

/** The bark owners of a place: `dlg.bark.<owner>.…` (the hero's cries are every place's). */
const barkOwners = (node: string): string[] => {
  const owners = new Set<string>(['hero'])
  for (const c of CAGES) if (c.zone === node) { owners.add(c.npc); for (const l of c.looks ?? []) owners.add(l) }
  const zone = (ZONES as Record<string, { finale?: { leader: string } } | undefined>)[node]
  if (zone?.finale) owners.add(zone.finale.leader)
  // The opening level: the camp's teachers, the road's call, the gunslinger's shout.
  if (node === 'plains') for (const o of ['trainerAegis', 'trainerPyro', 'sbMasterBeastcaller', 'sbMasterIronmonk', 'sbMasterAether']) owners.add(o)
  // …and the gnomes freed from their overseer across the river (#294).
  if (node === 'plains') owners.add('rebelGnome')
  // The Hollows: the storming goblins and gnomes cry at the gate.
  if (node === 'hollows') { owners.add('rebelGoblin'); owners.add('rebelGnome') }
  return [...owners]
}

/** The recordings a place will speak in `lang` by itself (only those the language has a file for). */
export const voiceIdsFor = (node: string, lang: string, has: (id: string) => boolean): string[] => {
  const soon: string[] = []
  const owners = new Set(barkOwners(node))
  const seen = new Set<string>()
  const add = (into: string[], id: string): void => { if (!seen.has(id) && has(id)) { seen.add(id); into.push(id) } }
  // The barks: the place's own, from the VOICE_FILES' names (a bark is `dlg.bark.<owner>.<beat>.1`).
  const prefix = `${lang}/dlg.bark.`
  for (const key of VOICE_FILES.keys()) {
    if (!key.startsWith(prefix)) continue
    const id = key.slice(lang.length + 1)
    // (The girl hero's twin is chosen by `voiceUrl` itself.)
    if (id.endsWith('__f')) continue
    const owner = id.split('.')[2]!
    if (owners.has(owner) || (owner.startsWith('freed') && CAGES.some(c => c.zone === node && c.npc === owner))) add(soon, id)
  }
  // A town: what is overheard in it (its conversations' code is always here, `ZoneMode.create`).
  for (const id of lineIdsOf(talkCodeReady()?.smalltalkOf(node))) add(soon, id)
  return soon
}

/** What a townsperson would say first, ready before the hero can speak to them (`stale`: he has walked on, or the talk has begun). */
export const preloadPersonVoices = (npc: string, lang: string, stale: () => boolean): Promise<void> =>
  trackLoad(approachVoices(openingLines(conversationOf(npc)), lang, stale))
/** The same for a quest's decision: the place is won, and whoever is asked about is about to speak. */
export const preloadDecisionVoices = (quest: string, lang: string, stale: () => boolean): Promise<void> =>
  trackLoad(approachVoices(openingLines(decisionOf(quest)), lang, stale))
const recorded = (lang: string, id: string): boolean => VOICE_FILES.has(`${lang}/${id}`) || VOICE_FILES.has(`${lang}/${id}__f`)

/**
 * The Goblin King's fight (roadmap #206): his and Tusker's shouts and the lines of his answer are needed within seconds (high); the
 * film after his fall (the crowd's cries, the hero's line) a minute later (low, in the browser's idle time). Pure selection, as above.
 */
export const kingFightIds = (lang: string, has: (id: string) => boolean): { now: string[]; later: string[] } => {
  const now: string[] = []
  const later: string[] = []
  const prefixes = (owners: readonly string[]): string[] => owners.map(o => `dlg.${o}.`)
  const pick = (into: string[], starts: readonly string[]): void => {
    for (const key of VOICE_FILES.keys()) {
      if (!key.startsWith(`${lang}/`)) continue
      const id = key.slice(lang.length + 1)
      if (id.endsWith('__f')) continue
      if (starts.some(p => id.startsWith(p)) && has(id) && !into.includes(id)) into.push(id)
    }
  }
  pick(now, [...prefixes(['bark.goblinKing', 'bark.tusker', 'quest.goblinKing'])])
  pick(later, [...prefixes(['bark.rebelGoblin', 'bark.rebelGnome', 'bark.hero.king'])])
  return { now, later }
}

/** The Goblin King's fight has begun: his own recordings first and at once, the celebration's behind them. */
export const preloadKingFight = (lang: string): void => {
  const { now, later } = kingFightIds(lang, id => recorded(lang, id))
  pinVoices(now, lang, 'high')
  pinVoices(later, lang, 'low')
}

let run = 0
/** The place whose later lines have been asked for (another language brings them at once). */
let whole = ''
/** What is called in a place's first minute: the hero's own cries, a call for help, the leader's. */
const FIRST_BARKS = /^dlg\.bark\.(hero\.(hurt|hurtHard|introLeave|levelUp)|[^.]+\.(help|whistle))\./
export const firstBarks = (ids: readonly string[]): string[] => ids.filter(id => FIRST_BARKS.test(id))

/** Start fetching and decoding a place's recordings in the background (a new place or language drops the old queue). */
export const preloadPlaceVoices = (node: string, lang: string): void => {
  const me = ++run
  const ids = voiceIdsFor(node, lang, id => recorded(lang, id))
  if (whole !== node) whole = ''
  void trackLoad(preloadVoices(whole ? ids : firstBarks(ids), lang, () => me !== run))
}
/** …and the rest of what is spoken there: once its first camp is cleared, or a returning player has arrived (`assets/loadPlan.ts`). */
export const preloadLaterVoices = (node: string, lang: string): Promise<void> => {
  whole = node
  const me = run
  return trackLoad(alsoVoices(voiceIdsFor(node, lang, id => recorded(lang, id)), lang, () => me !== run))
}
