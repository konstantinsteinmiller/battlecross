/**
 * ─── The intro's script (roadmap #130, replaced by #183) ─────────────────────
 *
 * Pure data and a small clock, no engine: the runner (`intro/runner.ts`) plays
 * it, the tests hold it to its limits (`tests/game/intro.test.ts`).
 *
 * A new save picks its hero first (the choice is also the click that gives the
 * page focus), then the film plays and the game starts (#217):
 *
 *   0.0  the field: the PLAYER's hero stands before a dragon he cannot beat
 *        (he may walk about and strike at it)
 *   0.8  its first fireball, from the jaws; 1.8 the second: he is knocked out (about twice as fast as
 *        before: watching it was a drag)
 *        (`PRE_S`, the part the player plays, is over)
 *  +0.4  two heroes, far above this one's level, ride in on the fight: a beast
 *        caller (wolves, a bear, a hawk) and an elementalist. The camera is on
 *        the dragon, which fights back (fire, a stomp) and loses
 *        (the film's beats are written in the seconds below and played at two thirds of them, `FILM_K`)
 *  +8.4  the dragon falls                                                     (played at +5.6)
 *  +9.0  they leave, not once looking at the one in the grass; one of the wolves takes him by the coat and
 *        drags him off the picture's right edge after its mistress (he wakes somewhere else: that is why)
 * +10.4  black, and "A few hours later…"                                       (played at +6.9)
 *        the game (the opening level: he wakes up in it)                       (played at +8.4)
 *
 * The hero on the ground is never seen from the front, so the face the player
 * picked is the one that gets up hours later.
 *
 * The scene's half waits for the place: if it is not built by `SCENE_AT` the
 * clock holds there (black) until it is, and gives up on a device that needs
 * longer than `BUILD_CAP_S` (the game just starts).
 */

/**
 * Before all of it (#281, a playtester: "it starts right in the dragon fight"): on black, the hero says in a sentence how it
 * began, in the player's own hero voice (the heroine's take for the girl hero). The film's clock waits for it. Its length
 * is the recording's and a breath (`PRELUDE_TAIL_S`), or `PRELUDE_TEXT_S` read without one; Skip ends only this part.
 */
export const PRELUDE_KEY = 'dlg.bark.hero.introPrelude.1'
export const PRELUDE_TEXT_S = 6.5
export const PRELUDE_TAIL_S = 0.7
export const PRELUDE_FADE_S = 0.45
/** Never longer than this, whatever the recording says (the longest take, the Japanese heroine, is 13.2 s). */
export const PRELUDE_MAX_S = 15
/** The prelude's length for a recording of `voiced` seconds (0: none, the text is read). */
export const preludeLength = (voiced: number): number =>
  voiced > 0 ? Math.min(PRELUDE_MAX_S, PRELUDE_FADE_S + voiced + PRELUDE_TAIL_S) : PRELUDE_TEXT_S
/** How visible the prelude's words are at `t` of `len` seconds: in, held, out. */
export const preludeAt = (t: number, len: number): number =>
  Math.max(0, Math.min(1, t / PRELUDE_FADE_S, (len - t) / PRELUDE_FADE_S))

/**
 * The prelude's black ends half-way through the hero's sentence (owner, 2026-12-17: "shorten the black screen"): the words move
 * to the foot of the screen and the voice runs on over the place coming up and the dragon's first moves.
 */
export const PRELUDE_SPLIT = 0.5
/** The part the player plays: the dragon's two fireballs, the second knocking him out; the two heroes come after. */
export const PRE_S = 3.1
/** The dragon's fireballs (launch times, seconds), and how long each flies (owner, 2026-12-17: he falls sooner). */
export const FIREBALLS = [0.7, 1.4] as const
export const FIREBALL_FLIGHT = 0.85
/**
 * The film after the knock-out (owner, 2026-12-17: the sped-up fight and the quick drag looked wrong, "less attacks at normal attack
 * speed" instead). Its beats are the fight cue's score (`SCORE`, written in the cue's own seconds, its drums on every blow), placed at
 * `BEAT_K` of their written second so the film is as short as the sped-up one was; but every motion in it (the leaps, the walks, the
 * fireballs, the wolf's drag) runs at its own speed (`FILM_K` 1), and only some of the score's blows are played (`PLAYED`). The cue
 * plays `FILM_RATE` faster, so each blow that is played still lands on its drum.
 */
export const FILM_K = 1
/** The score's second at which the film's last fade is done (the label is up), and the film's length to that point (s). */
const SCORE_LABEL = 10.1
const FILM_LABEL = 7.5
export const BEAT_K = FILM_LABEL / SCORE_LABEL
export const FILM_RATE = 1 / BEAT_K
/** A score second → the film's second. */
const film = (s: number): number => s * BEAT_K
/** "A few hours later…" holds this long on the black before the game (it does not run faster: it is read). */
const LABEL_HOLD_S = 1.7
/** The whole intro, seconds: the player's fight, then the film. */
export const INTRO_LENGTH = PRE_S + film(SCORE_LABEL) + LABEL_HOLD_S
/** The place is on screen from here; the clock holds here until it is built. */
export const SCENE_AT = 0
/** Wall seconds the build may take before the intro is dropped. */
export const BUILD_CAP_S = 12
/** The fade in from black. */
export const FADE_IN_S = 0.7
/** Where it is shot: an icy field, and the smaller of the dragons. */
export const INTRO_ZONE = 'tundra'
export const INTRO_FOE_LEVEL = 19
export const INTRO_SEED = 130
/** Which of the zone's packs the scene is staged at (never the finale). */
export const INTRO_PACK = 1
/** The dragon of the fight (an elite: the smaller of the dragons). */
export const INTRO_DRAGON = 'voidDrake'
/** The two who save the day: their looks (the masters of the two schools). */
export const INTRO_MAGE = 'sbMasterElementalist'
export const INTRO_BEAST = 'sbMasterBeastcaller'

/** The heroes' entrance (#188): a leap in from the picture's edge with a forward flip, landing as a hero lands. */
export const ENTRY_AT = PRE_S + film(0.4)
export const ENTRY_S = film(1.3)

/** What happens when: who does it and what. The runner plays them in order. */
export type IntroAct = 'roar' | 'fire' | 'summon' | 'close' | 'slap' | 'counter' | 'stomp' | 'slay' | 'drag' | 'flee' | 'rise' | 'load'
/** `who` is the one acting; for a `counter` the one the dragon strikes at (`dragon`: the dragon itself). */
export interface IntroBeat { at: number; who: 'beast' | 'mage' | 'both' | 'dragon'; act: IntroAct }
/** The film's beats, counted from the second the two heroes arrive. */
export const SCORE: ReadonlyArray<[number, IntroBeat['who'], IntroAct]> = [
  [0.15, 'both', 'roar'],
  [1.9, 'beast', 'summon'],
  [2.4, 'both', 'close'],
  [3.7, 'mage', 'slap'],
  // The dragon is no punching bag: it answers each of them (its fire, a leap away from it, its stomp).
  [3.85, 'mage', 'counter'],
  [4.15, 'beast', 'slap'],
  [4.35, 'beast', 'counter'],
  [4.6, 'mage', 'slap'],
  [5.05, 'beast', 'slap'],
  [5.5, 'mage', 'slap'],
  [5.7, 'both', 'stomp'],
  [5.95, 'beast', 'slap'],
  [6.5, 'both', 'slay'],
  // A wolf of the pack runs to the one in the snow and takes him by the coat (`runner.ts`, `stepDrag`).
  [6.6, 'beast', 'drag'],
  [7.0, 'both', 'flee'],
  [8.2, 'both', 'rise'],
  [9.6, 'both', 'load']
]
/** The score's blows the film plays (owner, 2026-12-17: fewer of them): three slaps of its six. */
const SKIPPED: ReadonlySet<number> = new Set([4.6, 5.05, 5.95])
const FILM = SCORE.filter(([at, , act]) => act !== 'slap' || !SKIPPED.has(at))
export const INTRO_ACTS: readonly IntroBeat[] = [
  // What the player plays: the dragon roars, then its two fireballs.
  { at: 0.3, who: 'dragon', act: 'roar' },
  ...FIREBALLS.map((at): IntroBeat => ({ at, who: 'dragon', act: 'fire' })),
  ...FILM.map(([at, who, act]): IntroBeat => ({ at: PRE_S + film(at), who, act }))
]
/**
 * What the two heroes say in the film (a bark: a bubble over the head, with its recording): the hero's two cries, the beast caller's two
 * lines. The hero's second cry is a second before the fireball lands (it launches at `FIREBALLS[1]` and flies `FIREBALL_FLIGHT`), the beast
 * caller's come as he lands, the second after the first has been said.
 */
export interface IntroBark { at: number; who: 'hero' | 'beast'; key: string }
export const INTRO_BARKS: readonly IntroBark[] = [
  // One line of the hero's in the fight (owner, 2026-12-17; his "leave" cry before it is gone: the prelude's voice is still on).
  { at: FIREBALLS[1] + FIREBALL_FLIGHT - 1, who: 'hero', key: 'dlg.bark.hero.introHit.1' },
  { at: ENTRY_AT + ENTRY_S + 0.2, who: 'beast', key: 'dlg.bark.sbMasterBeastcaller.introHelp.1' },
  // (The shorter film: 2.9 s after the first, which is up to 4 s long in some languages; the bubbles queue, so a long first
  // line delays the second, and both are said before the fade at 6.4 s.)
  { at: ENTRY_AT + ENTRY_S + 2.9, who: 'beast', key: 'dlg.bark.sbMasterBeastcaller.introSure.1' }
]
/** The camera: pulled well back (above 1 is farther), so the leaps, the flips and the dragon are all in the picture. */
export const INTRO_ZOOMS = [{ at: 0, to: 1.3, dur: 0.01, hold: 40 }] as const
/** "A few hours later…" fades in over the dark from here. */
export const LABEL_AT = PRE_S + film(SCORE_LABEL)
/** The last fade to black (the label rides on it). */
export const FADE_OUT_AT = PRE_S + film(9.6)

/** How black the screen is at `t` (0..1): black until the scene is built, the fade in, the fade to black. */
export const veilAt = (t: number, sceneReady: boolean): number => {
  if (!sceneReady) return 1
  if (t < FADE_IN_S) return 1 - t / FADE_IN_S
  if (t >= FADE_OUT_AT) return Math.min(1, (t - FADE_OUT_AT) / (LABEL_AT + 0.5 - FADE_OUT_AT))
  return 0
}

/** How visible the label is at `t` (0..1). */
export const labelAt = (t: number): number => (t < LABEL_AT ? 0 : Math.min(1, (t - LABEL_AT) / 0.5))

/**
 * The intro's clock: real seconds, paused with the game, held at `SCENE_AT`
 * until the place is built. `tick` returns the new time.
 */
export const createIntroClock = () => {
  let t = 0
  return {
    tick(dt: number, sceneReady: boolean): number {
      const next = t + Math.max(0, Math.min(dt, 0.1))
      t = !sceneReady && next > SCENE_AT ? SCENE_AT : Math.min(INTRO_LENGTH, next)
      return t
    },
    get t(): number { return t },
    get done(): boolean { return t >= INTRO_LENGTH }
  }
}

// ─── The old narration (#130): no longer played, kept for the voice tools ─────

/** The old narrator's lines: i18n key (= voice id) and when it started. The new film has no narrator; these stay
 *  so the voice files and tools that name them keep working until the owner drops them. */
export const INTRO_LINES = [
  { id: 'dlg.intro.crossing.1', at: 0.1 },
  { id: 'dlg.intro.hero.1', at: 6.0 },
  { id: 'dlg.intro.fire.1', at: 10.3 },
  { id: 'dlg.intro.foes.1', at: 13.8 },
  { id: 'dlg.intro.begin.1', at: 20.8 }
] as const
/** The beats of the old narration, in order (the voice manifest's line names). */
export const INTRO_BEATS = INTRO_LINES.map(l => l.id.split('.')[2]!)

/** From here the film can no longer be skipped: the opening level is building behind it (#189). */
export const NO_SKIP_AT = FADE_OUT_AT
