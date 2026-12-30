import { shallowReactive, watch } from 'vue'
import { app, type GameMode } from '../engine/app'
import { input as gameInput, precompile } from '../boot'
import { ZoneMode, type ZoneCallbacks, type ZoneSetup } from '../modes/zoneMode'
import { profile, saveProfile } from '../state/profile'
import { hud } from '../state/hud'
import { applyStatus, dealDamage, removeStatus } from '../sim/combat'
import { spawnEnemy, spawnMinion } from '../sim/spawn'
import { registerLooks } from './looks'
import { plainStats } from '../sim/stats'
import { newAction, type Sim } from '../sim/world'
import type { DamageType, Unit } from '../sim/types'
import { pushHud } from '../state/hud'
import type { ZoneId } from '../data/items'
import { ZONES } from '../data/zones'
import { CELL } from '../sim/grid'
import { K_BLOCK, K_GROUND } from '../sim/zoneFeatures'
import type { ZonePlan } from '../sim/zoneGen'
import { DRESS_FOOT, type DressKind } from '../sim/dressing'
import { prewarmKinds } from '../gfx/rigs'
import { hdModels } from '../gfx/sculpt/flag'
import { buildBeside, type Beside } from '../gfx/sceneLook'
import { releaseStartArt } from '../assets/startArt'
import { awaitCritical } from '../assets/preload'
import { afterFigures, figuresComing } from '../assets/figureGate'
import { shapeJobs } from '../gfx/fxProps'
import { heroChoice } from '../heroChoice'
import { createPacer, createSlicer, nextFrame, steadyFrames } from '../engine/slicer'
import { stopSpeech } from '../audio/speech'
import { setZoneFog } from '../gfx/terrain'
import { trackForTheme } from '../audio/themes'
import { holdMusic, landMusic, setMusicTrack, startGameMusic, startIntroMusic, stopIntroMusic } from '@/use/useSound'
import { prepareMusic } from '../audio/music'
import { INTRO_FIGHT_AT } from '../audio/songs'
import { isGamePaused } from '@/use/useGamePause'
import { INTRO_TIP, introBoot, introLevelUp, introOver, introPlayable, introWake, introWords, warmIntroOverlay } from './state'
import { setSfxGate, sfx } from '../audio/sfx'
import { QUIET } from '../audio/bossSounds'
import { buildFirstLevel, enterFirstLevel, mapFirstLevel, startFirstLevel } from '../flow'
import { noteStep } from '../playStats'
import {
  BUILD_CAP_S, INTRO_ACTS, INTRO_BEAST, INTRO_DRAGON, INTRO_FOE_LEVEL, INTRO_LENGTH, INTRO_MAGE, INTRO_PACK, INTRO_SEED, INTRO_ZONE,
  BEAT_K, ENTRY_AT, ENTRY_S, FILM_K, FILM_RATE, FIREBALLS, FIREBALL_FLIGHT, INTRO_BARKS, INTRO_ZOOMS, LABEL_AT, NO_SKIP_AT, PRE_S, PRELUDE_FADE_S, PRELUDE_SPLIT, PRELUDE_TEXT_S, SCENE_AT, createIntroClock, preludeLength, labelAt, veilAt, type IntroAct
} from './script'

/**
 * ─── The intro, played (roadmap #130, the films of #183, #188 and #189) ──────
 *
 * A lazy chunk: fetched only when the intro plays (`GameScene.vue`). The scene is the game's own: the tundra built as a
 * visit builds it, the player's hero face down in the snow, a drake over him, and two heroes of another league, in mythic
 * gear: an elementalist and a beast caller with her pack. They leap in over the edge of the picture with a flip, land
 * like superheroes, dodge the drake's breath and charge with flips, bring every spell they have on it, kill it and leap
 * away. The film is scripted: the drake and the pack are moved by hand (their AI is off), the heroes' leaps are arcs
 * (`unit.stunt` lifts and turns the drawn body), and the spells are the game's own effects, timed by the script
 * (`intro/script.ts`). Nothing is kept but the `introSeen` flag.
 *
 * The film opens with the PLAYER's hero in the fight (#217): the game's own input walks him about and he may strike at the
 * dragon, which is far too strong and knocks him out with its second fireball (`PRE_S`); only then do the two heroes come,
 * with the camera on the dragon, and the dragon fights back. Its callbacks do nothing (no result screen, no reward, no funnel
 * event), its pack is never the finale, so there is no victory to report. The scene is built while the hero choice shows
 * (`prepareIntro`); when the film is over the opening level is built behind the last black (`startFirstLevel`).
 */

/** What the overlay draws (`IntroLayer.vue`). */
export const introView = shallowReactive({
  /** The script's clock, seconds. */
  t: 0,
  /** The place is built and showing. */
  ready: false,
  /** 0..1: how black the screen is. */
  veil: 1,
  /** 0..1: how visible "A few hours later…" is. */
  label: 0,
  /** The skip button is up (until the label and the load). */
  canSkip: true,
  /** #281: the hero's words on black before the film are up (the film's clock waits). */
  preluding: false,
  /** 0..1: how visible those words are. */
  prelude: 0,
  /** 0..1: the same words at the foot of the screen, after the black has gone half-way through them (owner, 2026-12-17). */
  sub: 0
})

/** How long the prelude lasts (`preludeLength`): `IntroLayer.vue` speaks the line and says how long its recording is. */
let preludeLen = PRELUDE_TEXT_S
let preludeEnd: (() => void) | null = null
export const voicePrelude = (seconds: number): void => { preludeLen = preludeLength(seconds) }

let end: (() => void) | null = null

/** Skip: the film is over now (the button, or Space). */
export const skipIntro = (): void => {
  // In the prelude Skip skips the prelude: the player's fight with the dragon is no film, it is the game's first seconds.
  if (introView.preluding) { preludeEnd?.(); return }
  if (introView.t < NO_SKIP_AT) end?.()
}
/** End the intro now (it is over, or it could not play). */
export const endIntro = (): void => end?.()

const NONE: ZoneCallbacks = { onEnd: () => {}, onInteract: () => {}, onPause: () => {}, onPanel: () => {} }

/**
 * The fight's own cue (#209, "The Drake Falls" in `audio/songs.ts`) plays for the film and only for it, cut to its clock;
 * when the film ends its last chord rings out over this long, and a skip takes it down in this.
 */
const CUE_OUT_END_S = 2.5
const CUE_OUT_SKIP_S = 0.6

/** The place's music again, for the scene the intro hands the renderer to. */
export const settleAfterIntro = (mode: GameMode | null): void => {
  if (mode instanceof ZoneMode) setMusicTrack(trackForTheme(mode.setup.theme))
}

/**
 * The road camp round the stage (owner, 2026-12-15), in metres from the pack's middle (north is -Z; the dragon stands 3.4 north of
 * it, the hero 2.6 south). North of the dragon: a gold chest to its north-west, so the first picture already promises loot, and what
 * is left of a supply train, a broken-down wagon and two stacks of crates with arrows in them. South of the hero: his fire and his
 * tent, he was resting when it came. Nothing stands on the ways the two heroes land and leave by, nor where the wolf drags him.
 */
export const INTRO_CAMP: ReadonlyArray<{ kind: DressKind; dx: number; dz: number; a: number }> = [
  { kind: 'shotWagon', dx: 3.2, dz: -7.8, a: 0.3 },
  { kind: 'shotCrates', dx: 6.0, dz: -5.6, a: 0.4 },
  { kind: 'shotCrates', dx: -0.4, dz: -8.8, a: -0.5 },
  // (Close behind him: a desktop's frame ends some two metres south of where he stands. West of him: the wolf drags him east.)
  { kind: 'fire', dx: -0.9, dz: 3.8, a: 0 },
  // Three-quarters on to the camera, its door to the fire: the triangle of its front is what says "tent".
  { kind: 'campTent', dx: -3.1, dz: 4.2, a: Math.PI / 4 }
]
/** The gold chest's spot, north-west of the dragon. */
export const INTRO_CHEST = { dx: -3.8, dz: -7.4 }

/** Lay the camp into the plan: each piece's cells blocked and the ground round it cleared of rock, water and the place's own pieces. */
const layCamp = (plan: ZonePlan, px: number, pz: number): void => {
  const w = plan.w
  const taken = new Set<number>()
  const ours = new Set<object>()
  const open = (i: number, j: number): void => {
    if (i < 1 || j < 1 || i >= w - 1 || j >= plan.h - 1) return
    const k = j * w + i
    if (taken.has(k)) return
    plan.solid[k] = 0
    plan.sealed[k] = 0
    plan.kind[k] = K_GROUND
  }
  const claim = (cells: number[]): void => {
    for (const k of cells) { const i = k % w; const j = (k - i) / w; for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) open(i + di, j + dj) }
    for (const k of cells) { taken.add(k); plan.solid[k] = 0; plan.kind[k] = K_BLOCK }
    // The place's own pieces and chests on or by these cells give way.
    plan.dressing = (plan.dressing ?? []).filter(d => ours.has(d) || !d.cells.some(k => taken.has(k)) && !cells.some(k => Math.hypot(((k % w) + 0.5) * CELL - d.x, (Math.floor(k / w) + 0.5) * CELL - d.z) < 1.6))
  }
  for (const c of INTRO_CAMP) {
    const turned = Math.abs(Math.sin(c.a)) > 0.5
    const [fa, fb] = DRESS_FOOT[c.kind]
    const fw = turned ? fb : fa
    const fd = turned ? fa : fb
    const i0 = Math.round((px + c.dx) / CELL - fw / 2)
    const j0 = Math.round((pz + c.dz) / CELL - fd / 2)
    const cells: number[] = []
    for (let j = j0; j < j0 + fd; j++) for (let i = i0; i < i0 + fw; i++) cells.push(j * w + i)
    claim(cells)
    const piece = { kind: c.kind, x: (i0 + fw / 2) * CELL, z: (j0 + fd / 2) * CELL, a: c.a, cells }
    ours.add(piece)
    plan.dressing!.push(piece)
  }
  const ci = Math.floor((px + INTRO_CHEST.dx) / CELL)
  const cj = Math.floor((pz + INTRO_CHEST.dz) / CELL)
  claim([cj * w + ci])
  open(ci, cj + 1)
  plan.chests.push({ id: plan.chests.length, x: (ci + 0.5) * CELL, z: (cj + 0.5) * CELL, tier: 'gold', role: 'teaser', sx: (ci + 0.5) * CELL, sz: (cj + 1.5) * CELL, door: -1, guard: -1 })
}

/** The stage cut clear: no tree or stone where the heroes land, fight and walk off (the way each leaves, `flee`). */
export const carveStage = (plan: ZonePlan): void => {
  const packs = plan.packs.filter(p => !p.finale)
  const p = packs[Math.min(INTRO_PACK, packs.length - 1)] ?? plan.packs[0]
  if (!p) return
  // Segments (metres): the landing marks to where each walks to, and the ground between the two and the drake.
  const segs: Array<[number, number, number, number]> = [
    [p.x - 4.4, p.z + 0.2, p.x - 4.4 - FLEE_X, p.z + 0.2 + FLEE_Z],
    [p.x + 4.4, p.z + 0.2, p.x + 4.4 + FLEE_X, p.z + 0.2 + FLEE_Z],
    [p.x - 4.4, p.z + 0.2, p.x + 4.4, p.z + 0.2],
    [p.x, p.z - 3.4, p.x, p.z + 3.2]
  ]
  const R = 3.2 // metres either side of a path
  for (let j = 1; j < plan.h - 1; j++) {
    for (let i = 1; i < plan.w - 1; i++) {
      const k = j * plan.w + i
      if (!plan.solid[k] || plan.sealed[k] || plan.kind[k] === K_BLOCK) continue
      const x = (i + 0.5) * CELL
      const z = (j + 0.5) * CELL
      for (const [ax, az, bx, bz] of segs) {
        const dx = bx - ax
        const dz = bz - az
        const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)))
        if (Math.hypot(x - (ax + dx * t), z - (az + dz * t)) <= R) { plan.solid[k] = 0; plan.kind[k] = K_GROUND; break }
      }
    }
  }
  layCamp(plan, p.x, p.z)
}

const setup = (): ZoneSetup => ({
  kind: 'zone', zone: INTRO_ZONE as ZoneId, theme: ZONES[INTRO_ZONE as ZoneId].theme, seed: INTRO_SEED,
  level: INTRO_FOE_LEVEL, difficulty: 1, tutorial: false, firstCast: true, ambush: null, extra: 0, flags: new Set(), carve: carveStage
})

/**
 * The scene, built and staged while the hero choice shows (#189): the boot hands it to the game view as its first mode,
 * and `runIntro` plays on it. Null until prepared (or once taken).
 */
let prepared: { mode: ZoneMode; cast: Cast } | null = null

const build = async (): Promise<ZoneMode> => {
  const m = await ZoneMode.create(setup(), gameInput, NONE)
  // The film is no visit: nothing it earns reaches the save (the first level must still find a first-timer).
  m.banksRun = false
  await precompile(m)
  await m.warmUp(async () => {})
  // Its far scenery too (#272): in a game scene it is uploaded a little each frame, in the film that was its first seconds.
  await m.warmFar(createSlicer(12))
  return m
}

/** A leap in progress: an arc over the ground from where the body is to a mark, with `flips` turns on the way. */
interface Leap { walk?: boolean; exit?: boolean; u: Unit; fx: number; fz: number; tx: number; tz: number; t0: number; dur: number; high: number; flips: number; land: boolean; done: boolean }

/** The cast of the film, once the scene is staged. */
interface Cast {
  hero: Unit
  mage: Unit
  beast: Unit
  dragon: Unit
  /** The beast caller's pack, run by hand. */
  pack: Unit[]
  leaps: Leap[]
  /** Where each of the two lands first. */
  land: { mage: { x: number; z: number }; beast: { x: number; z: number } }
  /** The pack's phase: charging in, circling the drake. */
  packAt: number
  fled: boolean
  /** The clock of the last bite, per pack member. */
  bite: number[]
  /** The drake's home spot, and how far a blow has pushed it off (it eases back). */
  home: { x: number; z: number }
  settle: number
  /** The elementalist's spells cast so far (they come in turn). */
  casts: number
  /** The way the beast caller walks off (a unit vector), which the pack follows. */
  beastDir: { x: number; z: number }
  /** Where each of the pack stood, relative to her, when she set off, and when that was. */
  packOff: Array<{ x: number; z: number }>
  fleeT: number
  /** The dragon's fireballs thrown so far. */
  fires: number
  /** The two heroes have leapt in (before that `mage` and `beast` are placeholders). */
  entered: boolean
  /** The wolf that drags the hero off by the coat (`stepDrag`), once the dragon is down. */
  drag?: { wolf: Unit; t0: number; grabbed: number; dir: { x: number; z: number } }
  /** The camera's spot, held once the drag starts: the hero leaves the picture, the picture does not follow him. */
  camHold?: { x: number; z: number }
}

/**
 * The drag (m, m/s): the wolf's run to him, how far its middle stands from his feet (he lies a body's length toward it, so
 * its jaws are at his collar), and its backward pace with him: he is off the picture's right edge before the black.
 */
const DRAG_RUN = 10 * FILM_K
const DRAG_GAP = 2.0
const DRAG_PACE = 6 * FILM_K
/** Which way the wolf drags him: the right edge of the picture, a little toward the camera, as its mistress walks off. */
const DRAG_DIR = { x: 0.96, z: 0.28 }

/** How far (m) each walks off, sideways and toward the camera (the stage is cut clear along it). */
const FLEE_X = 14
const FLEE_Z = 7
/** How far out (m) the two start their leap from, and how high (m) it goes. */
const ENTRY_RUN = 15
const ENTRY_HIGH = 9
/** A person of the story: the hero rig in its own look, untouchable (nothing can aim at an NPC), and shown (`spawn`). */
const person = (sim: Sim, kind: string, x: number, z: number, facing: number): Unit => {
  const u = sim.addUnit({
    kind, team: 0, rank: 'npc', level: 60, x, z, r: 0.45, h: 1.45,
    s: plainStats({ hp: 1000, dmg: 0, speed: 4.4 }), facing
  })
  u.x = u.px = x
  u.z = u.pz = z
  sim.emit({ t: 'spawn', unit: u.id })
  return u
}

/**
 * Stage it: the tundra's second pack's ground cleared, a drake in the middle, the player's hero on the ground in front of
 * it, the two heroes up in the air beyond the picture's edges.
 */
const stage = (m: ZoneMode): Cast | null => {
  const sim = m.sim
  const packs = m.plan.packs.filter(p => !p.finale)
  const p = packs[Math.min(INTRO_PACK, packs.length - 1)] ?? m.plan.packs[0]
  if (!p) return null
  // Nobody else of the place is in the picture.
  // (a copy: `dismiss` takes the unit out of the list being walked, and every second one would be skipped)
  for (const e of [...sim.units]) if (e.team === 1) sim.dismiss(e)
  sim.wave.rest = 1e9
  // Its fall pays nothing: no level-up (and its slow motion and flash), no loot, no gold.
  sim.holdLevelUp = true
  sim.dropTable = { mob: [], chest: [], boss: [], secret: [], infernal: [], after: [] }
  // The place's own packs were just dismissed: left alone, the director would find the finale's pack cleared on the first
  // step and call the visit won (the scene froze on its "victory"). They count as cleared already, and the drake is in no pack.
  for (const g of sim.groups) g.cleared = true
  const dragon = spawnEnemy(sim, INTRO_DRAGON, p.x, p.z - 3.4, -1)
  if (!dragon) return null
  dragon.awake = true
  dragon.s.maxHp *= 80
  dragon.hp = dragon.s.maxHp
  dragon.facing = 0
  // Its moves are the script's: it never decides anything for itself.
  dragon.aiT = 1e9
  dragon.rooted = true
  // The player's hero: standing before it, the player's to walk about (#217) until the second fireball.
  const hero = sim.hero.unit
  hero.x = hero.px = p.x
  hero.z = hero.pz = p.z + 2.6
  hero.hasGoal = false
  hero.facing = Math.PI
  sim.hero.order = { kind: 'none', targetId: 0, x: hero.x, z: hero.z }
  registerLooks()
  const land = { mage: { x: p.x - 4.4, z: p.z + 0.2 }, beast: { x: p.x + 4.4, z: p.z + 0.2 } }
  // The two are not there yet: they are made when they leap in (`enter`); until then the placeholders are the hero.
  const mage = hero
  const beast = hero
  m.hideBars = true
  // The haze is set for the usual view: with the camera pulled back it would swallow the dragon.
  setZoneFog(m.scene, m.terrainTheme(), m.cam.dist * INTRO_ZOOMS[0]!.to * 12)
  m.camShot = frameBoth(hero, dragon)
  m.cam.snap()
  return { hero, mage, beast, dragon, pack: [], leaps: [], land, packAt: -1, fled: false, bite: [], home: { x: dragon.x, z: dragon.z }, settle: 0, casts: 0, beastDir: { x: 1, z: 0.5 }, packOff: [], fleeT: 0, fires: 0, entered: false }
}

/** The two heroes appear beyond the picture's edges, high up, ready to leap in. */
const enter = (m: ZoneMode, c: Cast): void => {
  const sim = m.sim
  c.entered = true
  c.mage = person(sim, 'introMage', c.land.mage.x - ENTRY_RUN, c.land.mage.z + ENTRY_RUN * 0.45, -0.7)
  c.beast = person(sim, 'introBeast', c.land.beast.x + ENTRY_RUN, c.land.beast.z + ENTRY_RUN * 0.45, 0.7)
  for (const u of [c.mage, c.beast]) u.stunt = { lift: ENTRY_HIGH, flip: 0 }
}

/** Start a leap: `high` metres at the top of the arc, `flips` forward turns on the way, a hero's landing at the end. */
const leap = (c: Cast, u: Unit, tx: number, tz: number, t: number, dur: number, high: number, flips: number, land = true, exit = false): void => {
  c.leaps = c.leaps.filter(l => l.u !== u)
  c.leaps.push({ exit, u, fx: u.x, fz: u.z, tx, tz, t0: t, dur, high, flips, land, done: false })
}

/** A person casts: the pose of the spell they name, facing `at`. */
const pose = (u: Unit, skill: string, at: { x: number; z: number; id?: number }): void => {
  u.facing = Math.atan2(at.x - u.x, at.z - u.z)
  u.action = newAction(u, skill, 0.3, 0.75, at.id ?? 0, at.x, at.z)
  u.anim = 'cast'
  u.animT = 0
  u.animStyle = 1
}

/**
 * A blow on the drake that reads as one (#189): the game's own impact effect and flinch (a `hit` event from whoever struck
 * it), a number over it, and a small step back from the one who struck. `big`: a crit's weight.
 */
const hit = (sim: Sim, c: Cast, dmg: number, type: DamageType, from: Unit = c.mage, big = false): void => {
  const d = c.dragon
  dealDamage(sim, null, d, dmg, { type, spell: true, canCrit: false } as Parameters<typeof dealDamage>[4])
  const amount = Math.round(dmg * (big ? 11 : 6) * (0.85 + ((sim.time * 7) % 1) * 0.3))
  sim.emit({
    t: 'hit', src: from.id, tgt: d.id, x: d.x + (((sim.time * 13) % 1) - 0.5) * 1.4, z: d.z + (((sim.time * 17) % 1) - 0.5) * 1.2, h: d.h,
    amount, crit: big, type, heavy: big, toHero: false, killed: false, dot: false
  })
  if (big) pushHud({ t: 'num', x: d.x, y: d.h + 0.6, z: d.z, amount, kind: 'crit' })
  // It rocks back from the blow and settles again.
  const dx = d.x - from.x
  const dz = d.z - from.z
  const l = Math.hypot(dx, dz) || 1
  const k = big ? 0.5 : 0.18
  d.x = d.px = d.x + (dx / l) * k
  d.z = d.pz = d.z + (dz / l) * k
  c.settle = Math.max(c.settle, k)
}

const FIRE = '#ff7a1a'
/** Where the dragon's fireball leaves it: its jaws, a stride in front of it. */
const jaws = (d: Unit): { x: number; z: number } => ({ x: d.x + Math.sin(d.facing) * 1.9, z: d.z + Math.cos(d.facing) * 1.9 })

/** How near the dragon's answering fireball (m) a wolf of the pack is caught in it, and heard. */
export const WOLF_BURN_M = 3.6

/** A fireball lands: the ground burns, the picture shakes. `hero`: it is the player's hero it strikes. */
const burn = (m: ZoneMode, x: number, z: number, trauma: number): void => {
  m.sim.emit({ t: 'fx', id: 'impact:fireball', x, z, color: FIRE })
  m.sim.emit({ t: 'fx', id: 'slam', x, z, r: 3.4, color: FIRE })
  m.cam.addTrauma(trauma, true)
}

/**
 * The dragon's fireball finds the player's hero (#217): thrown back, and down; the second one knocks him out for good. The
 * hero's life is never touched (the film mends it), the blast is what the player sees.
 */
const strike = (m: ZoneMode, c: Cast, x: number, z: number, last: boolean): void => {
  const sim = m.sim
  const h = c.hero
  const d = c.dragon
  burn(m, x, z, last ? 0.95 : 0.6)
  const a = Math.atan2(h.x - d.x, h.z - d.z)
  const push = last ? 0.3 : 0.5
  h.x = h.px = h.x + Math.sin(a) * push
  h.z = h.pz = h.z + Math.cos(a) * push
  h.hasGoal = false
  sim.hero.order = { kind: 'none', targetId: 0, x: h.x, z: h.z }
  sim.emit({ t: 'hit', src: d.id, tgt: h.id, x: h.x, z: h.z, h: h.h, amount: last ? 480 : 260, crit: false, type: 'fire', heavy: true, toHero: true, killed: false, dot: false })
  // Two hits and he is down, whatever he does (owner, 2026-12-16: "the player should go down after 2 hits"): a dodge roll's
  // untouchable moment turned the knock-down aside, and a hero who rolled stood on through the whole film. The fireball ends the
  // roll and its moment, and nothing he wears shortens the fall.
  if (h.action?.id === 'roll') h.action = null
  h.statuses = h.statuses.filter(s => s.id !== 'invulnerable')
  h.s.stunResist = 0
  if (!last) { applyStatus(sim, h, 'knockdown', 0.9, 1, null, { quiet: true }); return }
  // Out cold: lying down turns the body about its feet; lifted a little, it lies on the snow and not half in it.
  applyStatus(sim, h, 'knockdown', 1e9, 1, null, { quiet: true })
  h.stunt = { lift: 0.42, flip: 0 }
  introPlayable.value = false
  // (The camera stays on the two of them: `frameBoth`, every frame.)
}
const FROST = '#a8d8ff'
const BOLT = '#ffe14a'
const HOLY = '#fff0a0'

/**
 * The view's middle: halfway between the hero and the dragon, so both are in the frame, and a little south of it (owner, 2026-12-15):
 * a desktop's wide, short frame ended a metre and a half below the hero, and his camp behind him (`INTRO_CAMP`) was not in it.
 */
const frameBoth = (hero: Unit, dragon: Unit): { x: number; z: number } => ({ x: (hero.x + dragon.x) / 2, z: (hero.z + dragon.z) / 2 + 0.6 })

/** The opening level, once the film asks for it (it builds while the two walk away). */
let bootRun = false

/** One beat of the film. */
const play = (m: ZoneMode, c: Cast, t: number, act: IntroAct, who: 'beast' | 'mage' | 'both' | 'dragon'): void => {
  const sim = m.sim
  const d = c.dragon
  const shake = (n: number): void => m.cam.addTrauma(n, true)
  switch (act) {
    case 'roar':
      // The drake rears and roars over the one in the snow: the picture shakes once.
      pose(d, 'slam', c.hero)
      sim.emit({ t: 'fx', id: 'roar', x: d.x, z: d.z, r: 9, color: '#58e0d0', sfx: 'roarSkyfire' })
      shake(0.7)
      break
    case 'fire': {
      // The dragon rears and spits a fireball at the hero, ahead of where he walks; it lands on him whatever he does.
      const h = c.hero
      pose(d, 'slam', h)
      const from = jaws(d)
      const tx = h.x + h.vx * FIREBALL_FLIGHT
      const tz = h.z + h.vz * FIREBALL_FLIGHT
      sim.emit({ t: 'fx', id: 'lob:fireball', x: from.x, z: from.z, x2: tx, z2: tz, dur: FIREBALL_FLIGHT, color: FIRE, sfx: 'skyBreath' })
      shake(0.25)
      const n = ++c.fires
      sim.after(FIREBALL_FLIGHT, () => strike(m, c, tx, tz, n >= FIREBALLS.length))
      break
    }
    case 'counter': {
      // The dragon answers whoever just struck it: a fireball at them, and they leap clear of it (to the side they came from).
      const u = who === 'beast' ? c.beast : c.mage
      const x0 = u.x
      const z0 = u.z
      pose(d, 'slam', u)
      const from = jaws(d)
      sim.emit({ t: 'fx', id: 'lob:fireball', x: from.x, z: from.z, x2: x0, z2: z0, dur: 0.6 * FILM_K, color: FIRE, sfx: 'skyBreath' })
      shake(0.2)
      leap(c, u, x0 + (who === 'beast' ? 3 : -3), z0 + 1.4, t, 0.55 * FILM_K, 2.4, 1, false)
      sim.after(0.6 * FILM_K, () => {
        burn(m, x0, z0, 0.5)
        // The pack's wolves the fire lands among cry out as wolves dying do (owner, 2026-12-15), one after another.
        let n = 0
        for (const mn of c.pack) {
          if (!mn.alive || mn.kind !== 'packWolf' || CRIED.has(mn) || Math.hypot(mn.x - x0, mn.z - z0) > WOLF_BURN_M) continue
          // A wolf's death cry is its one: a second fireball over it says nothing more.
          CRIED.add(mn)
          const at = n++ * WOLF_CRY_GAP_S
          sim.after(at, () => sim.emit({ t: 'fx', id: 'wolfDie', x: mn.x, z: mn.z }))
        }
      })
      break
    }
    case 'stomp':
      // It rears and brings both feet down: the ground jumps under the two of them.
      d.anim = 'attack'
      d.animT = 0
      sim.emit({ t: 'fx', id: 'quake', x: d.x, z: d.z, r: 8, color: '#cfe8ff', sfx: 'skyStomp' })
      sim.emit({ t: 'fx', id: 'slam', x: d.x, z: d.z, r: 6, color: '#e8f4ff', sfx: QUIET })
      shake(0.9)
      break
    case 'summon': {
      // The pack, thrown in: three wolves, a bear and a hawk run at the drake and bite.
      pose(c.beast, 'wildHunt', d)
      shake(0.25)
      for (const [kind, dx, dz] of PACK) {
        const mn = spawnMinion(sim, kind, c.beast.x + dx, c.beast.z + dz, 12, false)
        if (!mn) continue
        mn.s.maxHp *= 200
        mn.hp = mn.s.maxHp
        mn.aiT = 1e9
        // Staged: the sim's own follower AI (which walks a minion to its owner, the hero in the snow, and has it look at him)
        // leaves it alone.
        mn.stunt = { lift: 0, flip: 0 }
        c.pack.push(mn)
        c.bite.push(0)
      }
      c.packAt = t
      break
    }
    case 'close':
      // The two walk up to the drake, one at either flank: they do not hurry.
      walk(c, c.mage, d.x - 2.6, d.z + 2.4, t, 1.3 * BEAT_K)
      walk(c, c.beast, d.x + 2.6, d.z + 2.4, t, 1.3 * BEAT_K)
      break
    case 'slap': {
      if (who === 'mage') {
        // The elementalist answers with a spell a beat: fire, frost, lightning in turn, each one drawn once.
        const spells: Array<[string, string, string]> = [['fireball', FIRE, 'burst:bolt'], ['frostLance', FROST, 'burst:icicle'], ['chainSpark', BOLT, 'burst:bolt']]
        const [skill, color, burst] = spells[c.casts++ % spells.length]!
        pose(c.mage, skill, d)
        sim.emit({ t: 'fx', id: 'lob:holy', x: c.mage.x, z: c.mage.z, x2: d.x, z2: d.z, dur: 0.4 * FILM_K, color })
        sim.after(0.4 * FILM_K, () => {
          sim.emit({ t: 'fx', id: burst, x: d.x, z: d.z, r: 2.6, color })
          hit(sim, c, 40, skill === 'fireball' ? 'fire' : skill === 'frostLance' ? 'frost' : 'holy', c.mage, false)
          shake(0.15)
        })
        break
      }
      // A slap: the back of a hand. The game's own impact and flinch, the drake rocks back, nothing more.
      const u = c.beast
      u.facing = Math.atan2(d.x - u.x, d.z - u.z)
      u.anim = 'attack'
      u.animT = 0
      hit(sim, c, 20, 'physical', u, false)
      shake(0.12)
      break
    }
    case 'slay':
      // Both together: one more slap, and the drake goes down.
      for (const u of [c.mage, c.beast]) { u.facing = Math.atan2(d.x - u.x, d.z - u.z); u.anim = 'attack'; u.animT = 0 }
      sim.emit({ t: 'fx', id: 'quake', x: d.x, z: d.z, r: 8, color: HOLY })
      shake(0.8)
      dealDamage(sim, null, d, 1e12, { type: 'true', canCrit: false } as Parameters<typeof dealDamage>[4])
      break
    case 'drag': {
      // A wolf of the pack breaks off and runs to the one in the snow; it drags him off the way its mistress goes (`stepDrag`).
      const wolf = c.pack.find(mn => mn.alive && mn.kind === 'packWolf')
      if (!wolf) break
      c.drag = { wolf, t0: t, grabbed: -1, dir: { ...DRAG_DIR } }
      c.camHold = frameBoth(c.hero, d)
      break
    }
    case 'flee':
      // They walk off calmly, one each way, the pack at the beast caller's heels, not one look at the hero in the snow.
      c.fled = true
      walk(c, c.mage, c.land.mage.x - FLEE_X, c.land.mage.z + FLEE_Z, t, 5.6 * FILM_K)
      walk(c, c.beast, c.land.beast.x + FLEE_X, c.land.beast.z + FLEE_Z, t, 5.6 * FILM_K)
      c.fleeT = t
      c.packOff = c.pack.map(mn => ({ x: mn.x - c.beast.x, z: mn.z - c.beast.z }))
      { const bx = c.land.beast.x + FLEE_X - c.beast.x; const bz = c.land.beast.z + FLEE_Z - c.beast.z; const l = Math.hypot(bx, bz) || 1; c.beastDir = { x: bx / l, z: bz / l } }
      break
    case 'load':
      // The screen goes dark. From here the film cannot be skipped (`NO_SKIP_AT`): what is up is the label and the load,
      // which starts when the black is whole (the frame loop below).
      break
    case 'rise':
      // The one in the snow stays down, out cold, to the last black: he comes to in the opening level (`ZoneMode.stepWake`).
      break
  }
}

/** A walk: a straight line at a steady pace, in the unit's walk. */
const walk = (c: Cast, u: Unit, tx: number, tz: number, t: number, dur: number): void => {
  c.leaps = c.leaps.filter(l => l.u !== u)
  c.leaps.push({ walk: true, u, fx: u.x, fz: u.z, tx, tz, t0: t, dur, high: 0, flips: 0, land: false, done: false })
}

/** The leaps: positions along each arc, the drawn body lifted and turned, and a hero's landing at the end. */
const stepLeaps = (m: ZoneMode, c: Cast, t: number): void => {
  const sim = m.sim
  for (const l of c.leaps) {
    if (l.done) continue
    const raw = Math.min(1, Math.max(0, (t - l.t0) / l.dur))
    // A walk eases into its pace (the first quarter) and then holds it; a leap is one arc.
    const A = 0.25
    const k = l.walk ? (raw < A ? (raw * raw) / (2 * A) : raw - A / 2) / (1 - A / 2) : raw
    const u = l.u
    u.x = u.px = l.fx + (l.tx - l.fx) * k
    u.z = u.pz = l.fz + (l.tz - l.fz) * k
    u.facing = Math.atan2(l.tx - l.fx, l.tz - l.fz)
    u.anim = l.walk && k < 1 ? 'walk' : 'idle'
    u.action = null
    if (l.walk) { u.stunt = undefined; if (k >= 1) l.done = true; continue }
    u.stunt = { lift: l.exit ? l.high * k * k : l.high * 4 * k * (1 - k), flip: Math.min(1, Math.max(0, (k - 0.12) / 0.7)) * l.flips % (l.flips + 0.0001) }
    if (l.flips > 1) u.stunt.flip = Math.min(1, Math.max(0, (k - 0.1) / 0.75)) * l.flips
    if (k >= 1) {
      l.done = true
      if (l.exit) continue
      u.stunt = undefined
      if (l.land) {
        // A hero's landing: the ground answers.
        sim.emit({ t: 'fx', id: 'slam', x: l.tx, z: l.tz, r: 4.4, color: '#e8f4ff' })
        sim.emit({ t: 'fx', id: 'quake', x: l.tx, z: l.tz, r: 4, color: '#cfe8ff' })
        m.cam.addTrauma(0.9, true)
      }
    }
  }
}

/** The pack runs at the drake and circles it, snapping; its blows are drawn and counted. */
const stepPack = (m: ZoneMode, c: Cast, t: number, dt: number): void => {
  if (c.packAt < 0) return
  const sim = m.sim
  const d = c.dragon
  c.pack.forEach((mn, i) => {
    if (!mn.alive || mn === c.drag?.wolf) return
    if (!d.alive) {
      // The drake is down. Until she sets off they stand about her, turned the way she is; then they trot with her, each
      // from where it stood into its place behind her, all facing the way she walks (never at the one in the snow).
      const b = c.beast
      const dir = c.fled ? c.beastDir : { x: 0, z: 1 }
      const k = c.fled ? Math.min(1, Math.max(0, (t - c.fleeT) / (2.2 * FILM_K))) : 0
      const off = c.packOff[i] ?? { x: mn.x - b.x, z: mn.z - b.z }
      const back = 1.6 + 0.9 * (i % 3) + Math.floor(i / 3) * 0.8
      const side = ((i % 3) - 1) * 0.95 + (i > 2 ? 0.45 : 0)
      const fx = -dir.x * back - dir.z * side
      const fz = -dir.z * back + dir.x * side
      const tx = b.x + off.x + (fx - off.x) * k * k * (3 - 2 * k)
      const tz = b.z + off.z + (fz - off.z) * k * k * (3 - 2 * k)
      const dx = tx - mn.x
      const dz = tz - mn.z
      const dist = Math.hypot(dx, dz)
      // They travel at her pace, and a little more to close a gap.
      const sp = c.fled ? Math.min(3.3 + dist * 2.5, 6) * FILM_K : 0
      let want = mn.facing
      if (c.fled) {
        mn.x = mn.px = mn.x + (dx / (dist || 1)) * Math.min(sp * dt, dist)
        mn.z = mn.pz = mn.z + (dz / (dist || 1)) * Math.min(sp * dt, dist)
        // The body points the way she walks; a long way to go points at the place it is running to.
        want = dist > 1.6 ? Math.atan2(dx, dz) : Math.atan2(dir.x, dir.z)
      } else want = Math.atan2(dir.x, dir.z)
      let diff = want - mn.facing
      while (diff > Math.PI) diff -= Math.PI * 2
      while (diff < -Math.PI) diff += Math.PI * 2
      mn.facing += Math.sign(diff) * Math.min(Math.abs(diff), 5 * dt)
      mn.anim = c.fled ? 'walk' : 'idle'
      return
    }
    // Each takes a place on the drake's near side (it keeps its own, as in a fight) and goes at it flat out.
    const side = i - (c.pack.length - 1) / 2
    const tx = d.x + side * 1.8
    const tz = d.z + d.r * 0.9 + mn.r + 0.4 + Math.abs(side) * 0.3
    const dx = tx - mn.x
    const dz = tz - mn.z
    const dist = Math.hypot(dx, dz)
    const sp = Math.min(dist, 11 * dt)
    if (dist > 0.05) { mn.x = mn.px = mn.x + (dx / dist) * sp; mn.z = mn.pz = mn.z + (dz / dist) * sp }
    mn.facing = Math.atan2(d.x - mn.x, d.z - mn.z)
    if (dist > 0.9) { mn.anim = 'walk'; return }
    // A bite: the animal lunges in and back, the drake is struck (flinch, impact, step back).
    const gap = t - (c.bite[i] ?? 0)
    if (gap > (1.05 + (i % 3) * 0.15) * FILM_K) {
      c.bite[i] = t
      mn.anim = 'attack'
      mn.animT = 0
      mn.x = mn.px = mn.x + Math.sin(mn.facing) * 0.45
      mn.z = mn.pz = mn.z + Math.cos(mn.facing) * 0.45
      sim.emit({ t: 'fx', id: 'burst:bolt', x: d.x + (mn.x - d.x) * 0.6, z: d.z + (mn.z - d.z) * 0.6, r: 1.5, color: '#7ff0a0' })
      if (i % 2 === 0) hit(sim, c, 6, 'physical', mn, false)
    } else if (gap > 0.2) mn.anim = 'idle'
  })
}

/**
 * The wolf that drags him off: it runs to his collar (the side he will be dragged toward), takes the coat in its jaws and backs
 * away with him the way its mistress walks, tugging (its pace swells and slackens), until both are off the picture's edge.
 */
const stepDrag = (c: Cast, t: number, dt: number): void => {
  const g = c.drag
  if (!g) return
  const w = g.wolf
  const h = c.hero
  // His collar: a body's length from his feet, on the side he goes.
  const cx = h.x + g.dir.x * DRAG_GAP
  const cz = h.z + g.dir.z * DRAG_GAP
  if (g.grabbed < 0) {
    const dx = cx - w.x
    const dz = cz - w.z
    const dist = Math.hypot(dx, dz)
    const step = Math.min(dist, DRAG_RUN * dt)
    if (dist > 0.001) { w.x = w.px = w.x + (dx / dist) * step; w.z = w.pz = w.z + (dz / dist) * step }
    w.facing = dist > 0.6 ? Math.atan2(dx, dz) : Math.atan2(h.x - w.x, h.z - w.z)
    w.anim = 'walk'
    if (dist < 0.08) { g.grabbed = t; w.anim = 'attack'; w.animT = 0 }
    return
  }
  // Backing off with him: a tug at a time (the pace swells and slackens), facing him, the coat in its jaws.
  const k = Math.min(1, (t - g.grabbed) / 0.5)
  const pace = DRAG_PACE * k * (0.72 + 0.28 * Math.sin((t - g.grabbed) * 9))
  w.x = w.px = w.x + g.dir.x * pace * dt
  w.z = w.pz = w.z + g.dir.z * pace * dt
  w.facing = Math.atan2(-g.dir.x, -g.dir.z)
  w.anim = 'walk'
  w.action = null
  // He follows, lying, head first: his head is at the wolf's jaws (a body lying down falls back from the way it faces).
  h.x = h.px = w.x - g.dir.x * DRAG_GAP
  h.z = h.pz = w.z - g.dir.z * DRAG_GAP
  h.facing = Math.atan2(-g.dir.x, -g.dir.z)
}

/** The beast caller's pack, thrown in by `summon`: three wolves, a bear and a hawk, where each starts round her. */
const PACK: ReadonlyArray<readonly [string, number, number]> = [
  ['packWolf', -1.6, -1.2], ['packWolf', 0.6, -2.2], ['packWolf', -3, -0.2], ['packBear', 1.8, -0.8], ['packHawk', 0, -1.6]
]

/**
 * Between the start picture and the first level the screen is dark three times: under "tap to start", under the hero's sentence, and
 * after the film. The first level is built in those times, beside the film's own scene (owner, 2026-12-30: a phone stood for up to 10 s
 * between the film and the level); while the film plays the build stands still, and so does everything else that loads.
 *   start   "tap to start" is up: its figures, scenery and the interface's pictures are fetched, the film's effects made, the build begins
 *   words   he says his sentence
 *   film    nothing
 *   black   it is over: the build has the whole phone
 */
/** The interface's pictures are waited for this long before the black lifts off the level (ms). */
const ART_WAIT_MS = 1500
/** The start picture has this long to come up before anything is made behind it (ms; less where frames come on time). */
const START_STANDS_MS = 900
type Dark = 'none' | 'start' | 'words' | 'film' | 'black'
let dark: Dark = 'none'
const inDark = (...d: Dark[]): boolean => d.includes(dark)
const to = (d: Dark): void => { dark = d; introWords.value = d === 'words' }
let beside: Beside | null = null
let building: Promise<Awaited<ReturnType<typeof buildFirstLevel>>> | null = null

/** The first level's build, begun once and taken up again in every dark time. */
const buildLevel = (): NonNullable<typeof building> => building ??= (async () => {
  const quick = createSlicer(12)
  // Beside a picture that is watched, or a button that may be pressed, a little at a time; behind the still words, more of it.
  const pace = createPacer(() => (dark === 'words' && introView.prelude >= 1 ? 30 : 10), 0.4)
  const b = beside = buildBeside(() => dark !== 'film', () => (dark === 'black' ? quick() : pace()))
  try {
    await b.wait()
    await mapFirstLevel(b.slice)
    return await buildFirstLevel(b)
  } finally { b.leave() }
})()

const workAhead = async (): Promise<void> => {
  if (dark !== 'none') return
  to('start')
  // The figures and the scenery of the level's first picture, then what the interface is drawn of.
  const need = hdModels() ? Promise.all([import('../gfx/sculpt/live').then(l => l.loadCastTo('land')), import('../gfx/sculpt/wilds').then(w => w.loadWildParts('land'))]) : Promise.resolve()
  // The picture itself first: nothing is made before it stands (its tap must answer).
  await steadyFrames(START_STANDS_MS)
  releaseStartArt()
  await prepareMusic('introFight')
  const pace = createPacer(() => 8, 0.4)
  for (const job of shapeJobs()) { if (inDark('film', 'black')) return; job(); await pace() }
  await need.catch(() => {})
  if (inDark('start', 'words')) void buildLevel().catch(() => { /* `runIntro` hears of it */ })
}

/** Build and stage the film's scene now (the boot's first mode); `runIntro` takes it. */
export const prepareIntro = async (onProgress: (p01: number) => void = () => {}): Promise<ZoneMode> => {
  onProgress(0.05)
  const m = await build()
  const cast = stage(m)
  if (!cast) { m.dispose(); throw new Error('the intro scene could not be staged') }
  // The two who ride in and the pack are otherwise built mid-film, as each appears: their rigs are made here, under the loader
  // (PERF-LEDGER 2026-12-03: the film's long-task time as they come in, 577 → 306 ms at 6× CPU; the load unchanged).
  const slice = createSlicer(12)
  for (const job of prewarmKinds(['introMage', 'introBeast', ...new Set(PACK.map(p => p[0]))])) { job(); await slice() }
  onProgress(0.96)
  // The film's overlay is drawn once under the loader, and the loader stays until frames are steady again (#272).
  await warmIntroOverlay()
  onProgress(1)
  prepared = { mode: m, cast }
  const picking = watch(() => heroChoice.open, (on) => { if (on) { picking(); void workAhead() } }, { flush: 'post' })
  return m
}

const FILM_SOUNDS: ReadonlySet<string> = new Set(['roar', 'summon', 'hit', 'hitHeavy', 'hitBlunt', 'deathBig', 'chapter', 'wolfDie'])
/** The burned wolves' cries one after another: further apart than the gate lets one sound repeat (350 ms). */
export const WOLF_CRY_GAP_S = 0.4
/** The wolves that have cried out already (each one once). */
const CRIED = new WeakSet<object>()

/** At most a few sounds at once, and one of a kind at a time: a film of spells is not a wall of noise. */
const soundGate = (): ((name: string) => boolean) => {
  const last = new Map<string, number>()
  let windowAt = 0
  let inWindow = 0
  return (name) => {
    // Only the few sounds the film is made of: a roar, the pack, blows, the fall. Everything else the scene's own events
    // would ask for (casts, impacts of every element, footsteps of a pack) stays silent.
    if (!FILM_SOUNDS.has(name)) return false
    const now = performance.now()
    if (now - (last.get(name) ?? -1e9) < 350) return false
    if (now - windowAt > 300) { windowAt = now; inWindow = 0 }
    if (inWindow >= 2) return false
    inWindow++
    last.set(name, now)
    return true
  }
}

/** The poses run on the clock the film keeps (these units are not stepped as fighters). */
const tickPose = (u: Unit, dt: number): void => {
  const a = u.action
  if (!a) return
  a.t += dt
  if (a.t >= a.end) { u.action = null; u.anim = 'idle' }
}

/**
 * Play the intro, resolving when it has ended or been skipped. `next`: the
 * scene that takes over when nothing is on screen yet (a replay), so its
 * music is the one restored.
 */
export const runIntro = (next: GameMode | null = null): Promise<void> => new Promise<void>((resolve) => {
  const clock = createIntroClock()
  const prev = app.mode
  const prevPhase = hud.phase
  const pre = prepared
  prepared = null
  let mode: ZoneMode | null = pre?.mode ?? null
  let cast: Cast | null = pre?.cast ?? null
  let shown = !!pre
  const boot = !!pre
  introBoot.value = false
  introOver.value = false
  introLevelUp.value = false
  bootRun = boot
  setSfxGate(soundGate())
  let over = false
  let raf = 0
  let last = performance.now()
  let wall = 0
  let beat = 0
  let bark = 0
  let zoom = 0
  let started = false

  Object.assign(introView, { t: 0, ready: false, veil: 1, label: 0, canSkip: true, preluding: true, prelude: 0, sub: 0 })
  preludeLen = PRELUDE_TEXT_S
  let preT = 0
  /** Seconds of the prelude's voice still to run once the black has gone (its words at the foot of the screen meanwhile). */
  let subLeft = 0
  /**
   * The prelude is over: the place comes up and the film's clock starts (#281). Half-way through the sentence (`keep`) the voice
   * runs on and its words go to the foot of the screen; skipped (a tap, a click, a key, the button), the voice stops with it.
   */
  const afterPrelude = (keep = false): void => {
    if (!introView.preluding) return
    introView.preluding = false
    introView.prelude = 0
    preludeEnd = null
    subLeft = keep ? Math.max(0, preludeLen - PRELUDE_FADE_S - preT) : 0
    introView.sub = subLeft > 0 ? 1 : 0
    if (!keep) stopSpeech()
    noteStep(keep ? 'prelude' : 'prelude-skipped', 'intro')
    to('film')
    if (pre && !over) { startGameMusic(); app.setWanted(true); introView.ready = true; introPlayable.value = true }
  }
  preludeEnd = afterPrelude

  const finish = (): void => {
    if (over) return
    over = true
    to('black')
    introView.preluding = false
    introView.prelude = 0
    preludeEnd = null
    // The play stats' beat (#Event-Analysis): the film watched to its end, or skipped.
    noteStep(clock.done ? 'done' : 'skipped', 'intro')
    introOver.value = true
    end = null
    if (boot) introWake.pending = true
    introPlayable.value = false
    cancelAnimationFrame(raf)
    stopSpeech()
    setSfxGate(null)
    // The cue is the film's: it goes with it. The place's music comes back when the next scene names its track.
    stopIntroMusic(clock.done ? CUE_OUT_END_S : CUE_OUT_SKIP_S)
    profile.tips[INTRO_TIP] = true
    saveProfile()
    if (boot) {
      // The film ran on the game's first scene: the opening level is built behind the black (the label stays up while it
      // builds) and takes the renderer over; the veil then lifts on it.
      mode = null
      hud.phase = prevPhase
      introView.veil = 1
      introView.label = 1
      // The loop stops for the build; the level is entered (and the loop restarted) when it is ready.
      app.setWanted(false)
      // The level asks for its figures as it is entered: whatever sounds are wanted before that wait for them already.
      let entered = (): void => {}
      figuresComing('level', new Promise<void>((r) => { entered = r }))
      const ready = buildLevel().then(async (lvl) => {
        // Its music once the black has lifted (#325).
        holdMusic()
        // (The interface's pictures, if the line has kept them.)
        await awaitCritical('plains', ART_WAIT_MS)
        beside?.takeOver()
        await enterFirstLevel(lvl)
        entered()
        // Its HUD's first painting held the picture for 0.5–1.8 s just as he came to (#312): it is had here, the world standing still,
        // behind a black that lets a trace through (what is wholly covered the browser would not paint yet).
        introView.veil = 0.99
        introLevelUp.value = true
        await nextFrame()
        app.setWanted(false)
        await steadyFrames()
        app.setWanted(true)
      })
      void ready.catch((e) => console.warn('[intro] the opening level could not be built', e)).finally(() => {
        // The black lifts off the opening level over a third of a second.
        let k = 1
        const lift = window.setInterval(() => {
          k -= 0.08
          introView.veil = Math.max(0, k)
          introView.label = Math.max(0, k)
          if (k > 0) return
          window.clearInterval(lift)
          introView.ready = false
          // (Its figures go before its music.)
          void afterFigures('level').then(landMusic)
          resolve()
        }, 30)
      })
      return
    }
    if (shown) {
      app.mode = prev
      if (prev) app.resize()
    }
    mode?.dispose()
    mode = null
    hud.phase = prevPhase
    settleAfterIntro(prev ?? next)
    introView.ready = false
    resolve()
  }
  end = finish

  /** Where the picture is in the fight's cue (seconds; its first 16th is a little after the film's start). */
  const cueTime = (): number => (clock.t - PRE_S) * FILM_RATE - INTRO_FIGHT_AT
  let cueOn = false
  let chimed = false
  // The prepared scene waits under the black, its loop stopped, while the hero says his sentence (`afterPrelude` starts it).
  if (pre) { void workAhead(); to('words'); app.setWanted(false) }
  else {
    build().then((m) => {
      if (over) { m.dispose(); return }
      cast = stage(m)
      if (!cast) { m.dispose(); finish(); return }
      mode = m
    }).catch((e) => { console.warn('[intro] the scene could not be built', e); finish() })
  }

  const show = (m: ZoneMode): void => {
    shown = true
    app.mode = m
    app.resize()
    m.enter()
    app.setWanted(true)
    startGameMusic()
    introView.ready = true
    introPlayable.value = true
  }

  const frame = (now: number): void => {
    raf = requestAnimationFrame(frame)
    const since = Math.max(0, (now - last) / 1000)
    const real = Math.min(0.1, since)
    last = now
    // An ad, a portal pause, a hidden tab: the intro stands still with the game.
    const dt = isGamePaused.value ? 0 : real
    if (introView.preluding) {
      // (By the clock: his voice does not wait for a frame the first level's build kept long.)
      preT += dt && Math.min(3, since)
      introView.prelude = Math.min(1, preT / PRELUDE_FADE_S)
      if (preT >= preludeLen * PRELUDE_SPLIT) afterPrelude(true)
      // (The scene still builds meanwhile, when it was not prepared: it is shown when the prelude is over.)
      return
    }
    wall += dt
    if (subLeft > 0) { subLeft = Math.max(0, subLeft - dt); introView.sub = Math.min(1, subLeft / PRELUDE_FADE_S) }
    const m = mode
    if (!shown && m && clock.t >= SCENE_AT) { show(m); noteStep(wall < 3 ? 'shown' : wall < 6 ? 'shown-late' : 'shown-slow', 'intro') }
    if (!shown && wall > BUILD_CAP_S) { noteStep('no-build', 'intro'); finish(); return }
    const t = clock.tick(dt, shown)
    introView.t = t
    introView.canSkip = t < NO_SKIP_AT
    // The rest of the opening level is built once the screen is wholly black, with the game's own loop stopped: it gets the whole
    // CPU, as a journey's build does. (What the two scenes share changes hands at every step, `gfx/sceneLook.ts`: built carelessly
    // beside a live scene, the level's props, chests and herbs once stood on the film's ground.)
    if (boot && dark !== 'black' && t >= LABEL_AT + 0.5 && introView.veil >= 1) {
      app.setWanted(false)
      to('black')
      void buildLevel().catch(() => { /* `finish` hears of it */ })
    }
    if (!clock.done) {
      introView.veil = veilAt(t, shown)
      introView.label = labelAt(t)
    }
    if (shown && m && cast) {
      while (zoom < INTRO_ZOOMS.length && t >= INTRO_ZOOMS[zoom]!.at) {
        const z = INTRO_ZOOMS[zoom++]!
        m.cam.punchZoom(z.to, z.dur, z.hold)
      }
      if (!started && t >= ENTRY_AT) {
        started = true
        // The two leap in from beyond the picture's edges.
        enter(m, cast)
        // Where it stands now (the player's fight may have moved it) is its spot for the film, and the camera's.
        cast.home = { x: cast.dragon.x, z: cast.dragon.z }
        leap(cast, cast.mage, cast.land.mage.x, cast.land.mage.z, ENTRY_AT, ENTRY_S, ENTRY_HIGH, 1)
        leap(cast, cast.beast, cast.land.beast.x, cast.land.beast.z, ENTRY_AT, ENTRY_S, ENTRY_HIGH, 1)
      }
      // The fight's cue belongs to the film, which starts when the player's part is over.
      if (!cueOn && t >= PRE_S) { cueOn = true; startIntroMusic(cueTime, FILM_RATE) }
      // "Prologue" comes up on the black with the chapters' chime (`ChapterCard.vue` plays the same one for the others).
      if (!chimed && t >= LABEL_AT) { chimed = true; sfx('chapter') }
      // The player's part is over: the stick goes with it (#playtest-weakspots #3: never drawn over a film it cannot steer).
      if (t >= PRE_S && introPlayable.value) { introPlayable.value = false; noteStep('film', 'intro') }
      // What they say: the hero's cries, then the beast caller's two lines once he has landed.
      // (A line waits while the prelude's voice still runs at the foot of the screen: one voice at a time.)
      while (bark < INTRO_BARKS.length && t >= INTRO_BARKS[bark]!.at && subLeft <= 0) {
        const b = INTRO_BARKS[bark++]!
        const who = b.who === 'hero' ? cast.hero : cast.beast
        if (who.alive) m.sim.emit({ t: 'bark', unit: who.id, key: b.key })
      }
      while (beat < INTRO_ACTS.length && t >= INTRO_ACTS[beat]!.at) {
        const b = INTRO_ACTS[beat++]!
        play(m, cast, t, b.act, b.who)
      }
      // The picture holds the dragon and the hero on the ground, never one at the edge: no cut when the two arrive.
      // (Held still once the wolf has him: he leaves the picture, the picture does not follow him.)
      m.camShot = cast.camHold ?? frameBoth(cast.hero, cast.dragon)
      stepLeaps(m, cast, t)
      stepPack(m, cast, t, dt)
      stepDrag(cast, t, dt)
      // …and the drake eases back to its place after a blow.
      if (cast.dragon.alive && cast.settle > 0) {
        const d = cast.dragon
        const k = Math.min(1, 6 * dt)
        d.x = d.px = d.x + (cast.home.x - d.x) * k
        d.z = d.pz = d.z + (cast.home.z - d.z) * k
        cast.settle = Math.hypot(cast.home.x - d.x, cast.home.z - d.z) < 0.03 ? 0 : cast.settle
      }
      // It stands its ground: the crowd round it (the pack, the heroes) never shoves it off the spot the camera is on (#217).
      if (cast.dragon.alive && cast.settle === 0) { cast.dragon.x = cast.dragon.px = cast.home.x; cast.dragon.z = cast.dragon.pz = cast.home.z }
      if (cast.entered) { tickPose(cast.mage, dt); tickPose(cast.beast, dt) }
      tickPose(cast.dragon, dt)
      // The player cannot win: whatever he does to it, it stays whole until the film kills it.
      if (t < PRE_S && cast.dragon.alive) cast.dragon.hp = cast.dragon.s.maxHp
      // Nobody in the picture is ever hurt: the hero on the ground and the pack are mended as they are struck.
      cast.hero.hp = cast.hero.s.maxHp
      for (const mn of cast.pack) if (mn.alive) mn.hp = mn.s.maxHp
    }
    if (clock.done) finish()
  }
  raf = requestAnimationFrame(frame)
  void INTRO_LENGTH
})
