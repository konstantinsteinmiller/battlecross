import { campPending, CAMP_CAGE_FLAGS, CAMP_NEXT, CAMP_NEXT_TIP, CAMP_SPEAKER, CAMP_THANKS, CAMP_WANTED, CAMP_WANTED_GAP, CAMP_WANTED_TIP, HELP_CALLS, HELP_MONOLOG, TROUBLE_PEACE_S, heroInTrouble } from '../sim/camp'
import { TRAP_HOLD_S } from '../data/altTutorial'
import { applyStatus, dealDamage, removeStatus, wakeGroup } from '../sim/combat'
import { heroChoice } from '../heroChoice'
import { introWake } from '../intro/state'
import { campCardsCost, campLessonPending, newCampNudge, stepCampNudge } from '../coach/campLesson'
import { DYING_LINE, stepFallen } from '../sim/fallen'
import { GORGE } from '../sim/gorge'
import { stepDig } from '../sim/digging'
import { stepMule } from '../sim/roadStory'
import { trackFtue } from '@/use/useAnalytics'
import { AmbientLight, Color, Frustum, Matrix4, Scene, Sphere, Vector2, Vector3, Vector4, type Group, type InstancedMesh, type Line, type Material, type Mesh, type Object3D, type Points, type ShaderMaterial, type SkinnedMesh, type WebGLRenderer } from 'three'
import { ArenaCrowd } from '../gfx/arenaCrowd'
import { ArenaWaveProps } from '../gfx/arenaWaveProps'
import { nextMilestone, prizeOpen } from '../data/arena'
import type { GameMode } from '../engine/app'
import { FollowCam, CAM_FOV, CAM_PITCH } from '../engine/camera'
import { ShakeBudget, critTrauma } from '../engine/shakeBudget'
import { consumeEdges, type Input } from '../engine/input'
import { getRenderer, screenDpr } from '../engine/renderer'
import { deviceClass } from '@/use/deviceProfile'
import { quickSphere } from '../gfx/quickSphere'
import { createPacer, createSlicer, nextFrame, yieldToBrowser, type Slice } from '../engine/slicer'
import { isGamePaused } from '../../use/useGamePause'
import { sceneQuality } from '../engine/quality'
import { sfx, type SfxName } from '../audio/sfx'
import { flinchKick, hitStrength, isHardHit } from '../audio/hitCry'
import { playBossSfx } from '../audio/synth'
import { SKY_HALF, SKY_PASSES_S, SkyDrake } from '../gfx/skyDrake'
import { SURPRISE_GAP_S, Surprises } from '../gfx/surprises'
import { BOSS_ABILITY_SFX, BOSS_SWING_SFX, QUIET, bossPhaseSfx } from '../audio/bossSounds'
import { ENEMY_BY_ID, MINIONS } from '../data/enemies'
import { SPIRIT_COLOR } from '../sim/spawn'
import { newPressure, sessionPressure, sessionRampPool, setSessionPressure, setSessionRampPool } from '../sim/pressure'
import { BOSS_SCRIPTS } from '../sim/bosses'
import { ACTIVE_SLOTS, SKILL_BY_ID } from '../data/skills'
import { IMPACT_SOUND, castSoundOf, skillElement } from '../data/skillSounds'
import { ARENA_WAVES, CAMPAIGN_HARDER, OPENING, TOWNS, ZONES, ZONE_XP_MUL, unitLevelTier, type ThemeId, type TownId } from '../data/zones'
import { FIRST_BLADE, FIRST_HAT, ITEM_BY_ID, type ZoneId } from '../data/items'
import { armDog, dogUnit, stepDog } from '../sim/dog'
import { SHAMAN_KIND } from '../sim/shaman'
import { applyPlan, populateTown, populateZone, summonDragonAlly } from '../sim/director'
import { arenaKinds, leaveLadder, leaveVisit } from '../sim/director'
import { waveKind } from '../sim/arenaWaves'
import type { ArenaMod } from '../arenaWeek'
import { CELL, cellOf, findPath, hasLineOfSight, isSolidAt, nearestOpen } from '../sim/grid'
import { setGoal, walk } from '../sim/actors'
import { kingCallDue, MARA_FROM_M, MARA_LAND_M, MARA_NPC, MARA_SET_OFF_S, MARA_TALK_BY_S, MARA_TALK_R } from '../data/kingCall'
import { armBossCheckpoint } from '../sim/bossCheckpoint'
import { preloadBossHead } from '../assets/bossHeads'
import { castSkill, createHero, cycleTarget, orderAttack, orderMove, orderStop, setStick, slotState, usePotion } from '../sim/hero'
import { stepSim } from '../sim/step'
import { giveReviveFlasks, grantXp, reviveHero } from '../sim/combat'
import { generateArena, generateEncounter, generateZone, zoneSteps, type ZonePlan } from '../sim/zoneGen'
import { Sim, outOfReach } from '../sim/world'
import { captureBaseline, restoreSim, snapshotSim, type SimBaseline, type SimSnapshot } from '../sim/snapshot'
import type { DamageType, SimEvent, Unit } from '../sim/types'
import { RUSH_SLAM_R } from '../sim/rush'
import { REBEL_KIND } from '../sim/rebelHurt'
import { keepers, warmPrograms } from '../gfx/keepers'
import { warmXray, Xray } from '../gfx/xray'
import { setFxGround } from '../gfx/particles'
import { setCelMood, updateCelFrame, updateSeeFoes, updateSeeThrough } from '../gfx/cel'
import { fxLevel } from '../engine/effectsLadder'
import { BAR_RANK, HealthBars, Markers, barBadge, makeBlobShadow, placeBlobShadow, targetReach, type BarRank } from '../gfx/markers'
import { setCapeWorld, type CapeBody } from '../gfx/cloth/capeSim'
import { capePhysics } from '../gfx/cloth/flag'
import { clearGround, groundAt, setGround } from '../gfx/ground'
import type { HeightField } from '../sim/ground'
import { blowOf, trackUnit } from '../gfx/combatFx'
import { animate, squash, struck } from '../gfx/rigs/anim'
import { hdModels } from '../gfx/sculpt/flag'
import { disposeRigView, lookJobs, makeRigView, prewarmKinds, prewarmLook, rigsHere, setRigDresser, whosOf, type RigDresser, type RigView } from '../gfx/rigs'
import { townLoop } from '../gfx/rigs/townClips'
import { LAND_KINDS } from '../gfx/sculpt/firstCast'
import type { CastStep } from '../gfx/sculpt/live'
import { figuresComing } from '../assets/figureGate'
import { heroLook } from '../gfx/rigs/looks'
import { WallRocks, buildChest, buildTerrain, setZoneFog, type Terrain } from '../gfx/terrain'
import { corruptColors, corruptTheme } from '../gfx/corruption'
import { REBORN, invadedZone } from '../data/invasion'
import { armInvasion, isPylon } from '../sim/invasion'
import { ARENA_PROPS } from '../sim/bosses/kit'
import { DEFENCES, SIEGE_CAP, SIEGE_CAP_LOW, SIEGE_LORD, SIEGE_WAVES, siegeKinds, type DefenceId, type SiegeTier } from '../data/siege'
import { generateSiege } from '../sim/siegeMap'
import { armSiege, buildBlock, buildDefence, skipBuild } from '../sim/siege'
import { SIEGE_PROP_KINDS, SiegeProps } from '../gfx/siegeProps'
import { siegeActions, siegeHud } from '../state/siegeHud'
import { AssaultProps } from '../gfx/assaultProps'
import { ChaseProps } from '../gfx/chaseProps'
import { chaseActions, chaseHud } from '../state/chaseHud'
import { armChase, canSkipChase, chaseFoeNear, chaseMark, chaseTap, chaseVeil, skipChase } from '../sim/chase'
import { generateChase } from '../sim/chaseMap'
import { BOW_RANGE, CHASE_REWARD, HOP_AT, HOP_S, MULE_HITS, SWING_S } from '../data/woodsChase'
import { UndercroftProps } from '../gfx/undercroftProps'
import { RideProps } from '../gfx/rideProps'
import { boardRide, canJump, canRide, jumpRide, railPoint, rideStation, rideTimeScale, riding as onRide } from '../sim/hollowsRide'
import { rideActions, rideHud } from '../state/rideHud'
import { generateUndercroft } from '../sim/undercroftMap'
import { TRAIN_Z, railAt } from '../sim/mineTrack'
import { UNDER_LINES, armUndercroft, boardCart, cartHop, cartLean, hopLessonDue, underFires, underTarget } from '../sim/undercroft'
import { underActions, underHud } from '../state/underHud'
import { UNDER_SUN } from '../sim/undercroftMap'
import { HollowsTricks } from '../gfx/hollowsTricks'
import { RebelProps } from '../gfx/rebelProps'
import { CelebrateProps } from '../gfx/celebrateProps'
import { armCelebration, skipCelebration } from '../sim/celebrate'
import { PARTY_LAYOUT, generateCelebration } from '../sim/celebrateMap'
import { PARTY_S, PARTY_TITLE_AT } from '../data/celebrate'
import { celebrateHud, celebrateActions } from '../state/celebrateHud'
import { DescentProps } from '../gfx/descentProps'
import { armDescent, skipDescent } from '../sim/descent'
import { DESCENT_BLACK_AT, DESCENT_FADE_IN, DESCENT_S } from '../data/descent'
import { generateDescent } from '../sim/descentMap'
import { assaultActions, assaultHud } from '../state/assaultHud'
import { armAssault, assaultHint, sallyFoes, skipAssault, skipPanorama } from '../sim/assault'
import { ASSAULT_LAYOUT, generateAssault } from '../sim/assaultMap'
import { ASSAULT_FLAG, KING_DONE_FLAG, PANORAMA_S, SALLY_KINDS } from '../data/assault'

import { Vfx } from '../gfx/vfx'
import { ExitLightFx } from '../gfx/exitLight'
import { raiseExitLight, stepExitLight } from '../sim/exitLight'
import { stepExitGate } from '../sim/exitGate'
import { NO_STATUSES, StackOrbs } from '../gfx/stackOrbs'
import { newFightRows, packBeatOf, stepFightRows } from '../coach/fightRows'
import { DODGE_SLOW_OUT_S, FINISHER_S, SLOW_MO, dodgeSlowIn, dodgeSlowOut, finisherScale, slowMoScale } from '../gfx/slowMo'
import { lastOfPack } from '../gfx/finisher'
import { CHEST_BADGE_Y, LevelProps } from '../gfx/levelProps'
import { betterFind } from '../data/loot'
import type { TownView } from '../gfx/townView'
import { withParts, type TownParts } from '../gfx/sculpt/townParts'
import { TownPicture, pictureSize, townFrame } from '../gfx/townPicture'
import { townShot } from '../state/townMap'
import { loadTownView } from '../gfx/townLoader'
import { mapImages, prefetchNow, queueEarlyArt } from '../assets/preload'
import { idleTask } from '@/utils/idleQueue'
import { prepareMusic } from '../audio/music'
import { StillCull } from '../gfx/cull'
import { BAKE_TILE, StillBake } from '../gfx/stillBake'
import { townExitAt } from '../sim/townCells'
import { townSim, townSimReady } from '../sim/townHooks'
import { loadTownSim } from '../sim/townSimLoader'
import { loadTalk } from '../talkLoader'
import { POTION_CD, ROLL_CD, ROLL_DIST, cycleElixir, readyDodge, refreshHeroStats, rollHero, useElixir, useManaPotion } from '../sim/hero'
import { nearChest, orderOpen, pickChest } from '../sim/interact'
import { mimicable } from '../sim/mimic'
import { nearOre, orderMine, pickOre } from '../sim/ores'
import { barkQueued, barksWaiting, clearBarks, hud, hudLive, pushHud, sayBark, tickHud, type SkillSlotView, type TextKind } from '../state/hud'
import { HitTally } from '../state/hitTally'
import { onboard } from '../coach/state'
import { KING_CAGE_FLAGS } from '../sim/kingCage'
import { questOfNode } from '../data/quests'
import { PREVIEW_ON } from '../previewFlags'
import { PORTRAIT_ART } from '../assets/overrides'
import { armSpare, clearSpare, placeGuests, releaseSpared, SPARE, spareSpeaker, type SpareEnd } from '../sim/spare'
import { raiseFlags } from '../state/profile'
import { SKILL_NUDGE_FOE_M, stepSkillNudge, usedTip } from '../coach/skillNudge'
import { autoEquipBetter, autoEquipOn, equipItem, gainItem, owns } from '../state/profile'
import { HERB_LINE, HERB_THOUGHT_TIP } from '../data/plants'
import { bagHasUpgrade, beatsWorn, CAMEO_TIP, CAMP_GIFT_TIP, equippedIn, hasFlag, lesson, meetMimic, grantXp as grantProfileXp, heroBuild, loadoutActive, markTip, profile, saveProfile, TUTORIAL_NODE, tutorialLevelOpen } from '../state/profile'
import { chiefArm } from '../data/chiefArm'
import { coach, hintGeo, hintPath } from '../coach'
import { emitCrumbs, findChest, finder, peekOffset } from '../coach/nudgeFx'
import { BOARD, BOARD_REACH } from '../townTasks'
import { isDummy, spawnDummy, stepDummy } from '../coach/dummy'
import { adoptDemoDummy, spawnDemoDummy, stepShadowDemo } from '../coach/shadowDemo'
import { armMentor, boostOpeningFoes, MENTOR_OFFER_WAIT_S, mentorBeside, stepMentor, syncHeroSkills } from '../coach/mentor'
import { CAMEO_BEAST, CAMEO_HERO, CAMEO_TOWER, armCameo, cameoPlaying, clearCameoUnits, endCameo, stepCameo, tapCameo, tryStartCameo, type CameoState } from '../coach/cameo'
import { INTRO_FIGHT_AT } from '../audio/songs'
import { MENTOR_NPC, MENTOR_SKILL } from '../data/mentor'
import { ALCHEMIST_NPC, ALCHEMIST_WOODS_TIP, placeWoodsFolk, stepWoodsFolk } from '../coach/woodsFolk'
import { WEAPONY_HINT_FOR_S, placeWeapony, stepWeaponyHint, weaponyHint } from '../coach/weapony'
import { placeHollowsTeacher } from '../coach/hollowsTeacher'
import { BLOOD_CARD_AFTER_S, CHIEF_QUEST, TEACHERS_SOLD, campSold, freeTeachers, placeBloodTeacher, sellTeachers, sendBloodTeacher } from '../sim/chiefDeal'
import { armGrace, graceBonus } from '../sim/grace'
import { BAG_TIP as BAG_TIP_ID, equipCandidate } from '../coach/features'
import { POINTS_PER_LEVEL } from '../data/attributes'
import { bossEase, firstVisitEase, isKitLevel, kitEase } from '../coach/kitEase'
import { BASH_SKILL, grantMercy, stepRelief, TUTORIAL_CHARGED_CAP, potionStopDue, potionStopOver, stepMercy } from '../coach/tutorialAid'
import { setTruce, watchTruce } from '../sim/truce'
import { markRevealUsed } from '../coach/reveal'
import { PREVIEW_FEED } from '../previewFlags'
import { endSceneCue, holdSceneCue, setBossMusic, setChaseMusic, startSceneCue } from '@/use/useSound'
import { heroStatusView, sameChips, targetStackView } from '../state/statusView'
import { FIRST_LEVEL_BEATS, noteFirstInput, noteHeroDown, noteStep, sceneHasInput } from '../playStats'

/**
 * ─── A zone visit ────────────────────────────────────────────────────────────
 *
 * The mode the loop runs while the hero is on a map: a combat zone, a town or
 * the colosseum. It owns nothing of the RULES (that is `sim/`) and nothing of
 * the LOOK (that is `gfx/`); it is the wiring between them and the player:
 *
 *   input  → orders, casts, aims
 *   sim    → events → effects, sound, shake, hit-stop, damage text
 *   render → interpolated rigs, markers, bars, the follow camera
 *   HUD    → a shallow mirror at ≤ 15 Hz, per-frame numbers by direct DOM write
 *
 * The GDD's "juice" numbers (§2.3) are applied here:
 *   hit-stop: time scale 0.01 for 0.04 s (light), 0.08 s (heavy / critical),
 *             0.25 s with a zoom-in (a boss's finishing blow);
 *   shake:    trauma +0.2 on a light hit, +0.6 on a critical or an explosion.
 */

export interface ZoneSetup {
  kind: 'zone' | 'town' | 'arena'
  zone?: ZoneId
  town?: TownId
  theme: ThemeId
  seed: number
  /** Enemy level of the visit. */
  level: number
  difficulty: number
  tutorial?: boolean
  /** The film before the first level: it has a file of figures and one of scenery to itself (`gfx/sculpt/firstCast.ts`). */
  firstCast?: boolean
  /** The stretched first level (`data/altTutorial.ts`). */
  altTutorial?: boolean
  /** A hook on the generated plan before anything is built from it (the intro cuts its stage clear). */
  carve?: (plan: ZonePlan) => void
  ambush?: string | null
  extra?: number
  dragonAlly?: boolean
  /** A random encounter met on the world map: its packs (`generateEncounter`). */
  encounter?: string[][]
  /** The encounter is the caravan's road (#85): guard the cart to the end. */
  escort?: boolean
  /** The treasure map (#89): its pieces lying here, and the X once it is whole. */
  pieces?: string[]
  treasure?: boolean
  /** Somebody is held here in a cage (#100). */
  cage?: boolean
  /** The Goblin King's prisoners' cage in his hall (#269, `sim/kingCage.ts`). */
  kingCage?: boolean
  /** "Try Boss again" (#playtest-weakspots #2): the visit starts at its final boss's door (`sim/bossCheckpoint.ts`). */
  bossCheckpoint?: boolean
  /** The Hollows' chain gang of gnome diggers (#205): laid while the Goblin King lives. */
  rebels?: boolean
  /** The Hollows' celebration after the Goblin King's answer (#206): how many gnomes the hero freed. */
  celebrate?: { freed: number; kept?: boolean }
  /** The film between the first level and the Undercroft (roadmap #248, `sim/descent.ts`). */
  descent?: boolean
  /** The colosseum's weekly modifier (roadmap #10). */
  arenaMod?: ArenaMod
  /** The colosseum begins at this wave (#230; none: wave 1). */
  arenaStart?: number
  /** The zone's invaded version (the afterplay, `data/invasion.ts`): its roster,
   *  ruins, pylons and scars, the corruption's tint, and kills worth more. */
  invaded?: boolean
  /** The Siege of Bastion (afterplay §8): its tier, whether it is the story's
   *  (it cannot be lost), whose turn the fifth wave's captain is, and who
   *  commands the fort (Elder Mara when Oakhaven fell). */
  siege?: { tier: SiegeTier; story: boolean; rotation: number; commander: 'hale' | 'mara' }
  /** The besieged gate before the Hollows' first entry (roadmap #204, `sim/assault.ts`). */
  assault?: boolean
  /** The wagon chase before the Whispering Woods' first entry after the Goblin King (roadmap #260, `sim/chase.ts`). */
  chase?: boolean
  /** The Smugglers' Undercroft under the first level (roadmap #EXT-1, `sim/undercroft.ts`). */
  undercroft?: boolean
  /** A town walked into up the Undercroft's tunnel (#EXT-9): the hero comes up at the smithy, not at the gate. */
  tunnelOut?: boolean
  /** Sunford, back from the Goblin King (`data/kingCall.ts`): the hero lands by Mara, and she walks up with her thanks and the road on. */
  maraReturn?: boolean
  flags: ReadonlySet<string>
}

/**
 * A visit as a manual save slot keeps it (`state/saveSlots.ts`): a zone's
 * whole state on top of its generation, or — in a town, whose folk are
 * regenerated anyway — just where the hero stood.
 */
export interface VisitResume {
  /** A zone, an encounter or the colosseum: everything that changed. */
  sim?: SimSnapshot
  /** A town: the hero's spot and heading. */
  hero?: { x: number; z: number; facing: number }
  /** The training dummy stood in this visit (it is generated only while
   *  `profile.tips.dummy` is unset, which the visit itself may have set). */
  dummy?: boolean
}

export interface ZoneCallbacks {
  /** The visit is decided (after its closing beat). */
  onEnd(outcome: 'victory' | 'defeat'): void
  /** The hero fell: may Second wind be offered (#18)? True holds the defeat
   *  beat until `secondWind` answers. Absent: never offered. */
  askSecondWind?(): boolean
  /** The hero walked up to a townsperson. */
  onInteract(npcId: string): void
  onPause(): void
  onPanel(panel: 'map' | 'character' | 'inventory' | 'skills'): void
  /** A conversation or a window is open (the truce watchdog, #153). Absent: only this scene's own conversation counts. */
  menuOpen?(): boolean
  /** The finale is won and its beat has passed: may the first-clear hoard be laid out now (the Goblin King's pick)?
   *  True: handled (laid out, or not due); false: something else is on screen, ask again. */
  onFinaleWon?(): boolean
  /** Every step of a won place the hero still walks (what comes after the Goblin King, `coach/kingAfter.ts`). */
  onWonStep?(dt: number): void
  /** The besieged gate is over: won (both towers down) or skipped (#204). */
  onAssaultEnd?(how: 'won' | 'skipped', held?: boolean): void
  /** The wagon chase is over: won (every bandit down, the thanks said) or skipped (#260). */
  onChaseEnd?(how: 'won' | 'skipped'): void
  /** The chase's trader hands over his coins (#260): paid on the spot. */
  onChaseReward?(): void
  /** The Undercroft is over: won (the Tunnel Warden down) or skipped (#EXT-1). */
  onUndercroftEnd?(how: 'won' | 'skipped'): void
  /** The descent film is over (watched to its end, or skipped, #248). */
  onDescentEnd?(how: 'watched' | 'skipped'): void
  /** The celebration is over (watched to its end, or skipped). */
  onCelebrateEnd?(how: 'watched' | 'skipped'): void
  /** The hero stepped into the way out's light (#268): ask whether he leaves. */
  onExitLight?(): void
  /** The hero has walked out through the gate of a won place (`sim/exitGate.ts`): `why` '' leaves at once; on the first level,
   *  'cage' (the teachers still caged) or 'lesson' (their free lesson not taken) asks first. */
  onExitGate?(why: '' | 'cage' | 'lesson'): void
  /** The first visit's camp: the knight has said his thanks; the three cards come up (owner's batch of 2026-12-05). */
  onCampCards?(): void
  /** The blood doctor has come up to the hero on the deal's path (#286): his card, now (false: not now, ask again). */
  onBloodGift?(): boolean
  /** A skill book was picked up (the first level's): its card, now (false: not now, ask again). */
  onSkillBook?(skill: string): boolean
  /** Mara has walked up to the hero on his first day in Sunford: her Goblin King lines, then the window (`data/kingCall.ts`). */
  onKingCall?(): void
  /** Mara has walked up to the hero who came back from the Goblin King (`data/kingCall.ts`). */
  onMaraThanks?(): void
}

/** An enemy's name key: a returning boss of an invaded zone is its Reborn self (§5.8). */
const foeKey = (invaded: boolean, kind: string): string => (invaded && REBORN.has(kind) ? 'invasion.reborn.' + kind : 'enemy.' + kind)

/** How long a load waits for the sculpted cast's file once everything before it is built (ms). */
const CAST_WAIT_MS = 5000
/** …and what reading the rest of it may take of a frame while he plays (ms). */
const CAST_STEP_MS = 4
const HIT_STOP_SCALE = 0.01
const HIT_STOP_LIGHT = 0.04
const HIT_STOP_HEAVY = 0.08
const HIT_STOP_BOSS = 0.25
const TRAUMA_LIGHT = 0.2
const TRAUMA_HEAVY = 0.6
/** The cameo's effects (#210) and what each sounds like, at what part of full gain. */
const CAMEO_SOUND: Readonly<Record<string, readonly [SfxName, number]>> = {
  land: ['cameoLand', 0.75], thud: ['cameoLeap', 0.6], roar: ['cameoRoar', 0.62], tower: ['cameoTower', 0.6], shield: ['cameoShield', 0.62],
  shot: ['cameoShot', 0.55], bigShot: ['cameoShot', 0.85], claw: ['cameoClaw', 0.58], leap: ['cameoLeap', 0.5], step: ['cameoStep', 0.5],
  towerOut: ['cameoTowerOut', 0.55], breath: ['cameoBreath', 0.55], lash: ['cameoLash', 0.55]
}
/** The element a blow of a damage type carries, layered under its hit (#74). */
const HIT_ELEMENT: Partial<Record<DamageType, SfxName>> = { fire: 'fire', frost: 'ice', shadow: 'shadow', holy: 'holy', poison: 'poison', acid: 'poison', blood: 'blood', beam: 'beam' }
/** What a swing or a shot sounds like, by what is in the hand (#74): a sword cuts the air, a club pushes it. */
const swingSound = (style: 'melee' | 'ranged' | 'magic', heavy: boolean, v: RigView | undefined): SfxName => {
  if (style === 'magic') return 'cast'
  const held = v?.held ?? 'none'
  if (style === 'ranged') return held === 'bow' || held === 'sling' ? 'shootBow' : 'shoot'
  if (v && v.family !== 'humanoid' && v.family !== 'naga') return v.family === 'dragon' || v.family === 'wyvern' || heavy ? 'swingBlunt' : 'swingDagger'
  switch (held) {
    case 'dagger': return 'swingDagger'
    case 'greatsword':
    case 'axe':
    case 'scythe':
      return 'swingHeavy'
    case 'hammer':
    case 'club':
    case 'none':
    case 'staff':
    case 'cannon':
      return 'swingBlunt'
    default: return heavy ? 'swingHeavy' : 'swing'
  }
}
/** Seconds the world plays on after the outcome, before the result screen. */
const END_BEAT = { victory: 2.1, defeat: 1.8 }
/** Seconds after the finale falls that the first-clear hoard is laid out. */
const HOARD_AT = 2
/** …and where the beaten boss kneels for his answer (`sim/spare.ts`): as soon as he is down, a guest who speaks given time to arrive. */
const SPARE_AT = 1.1
const GUEST_BY = 3.4
/** Seconds after the fall that Second wind is offered: the fall reads first. */
const WIND_AT = 1
/** The tip that marks the dodge lesson as taught. */
const DODGE_TIP = 'dodgeLesson'
/** The bag lesson (#221): about ten seconds into the Goblin Hollows a lightbox on the portrait says it opens the bag and the loadout. */
const BAG_TIP = BAG_TIP_ID
/** #273: only at the Hollows' way in (metres from where the hero comes in): before Weapony's stall, or just past it. */
const BAG_ENTRY_R = 20
/** #273: the stop before the Goblin King (out of the cart at the top of its tunnel), once per save. */
const KING_PREP_TIP = 'kingPrep'
/** A foe awake this close (metres) keeps the stop back: it is for the calm before the hall. */
const KING_PREP_CLEAR_R = 16
/** #224: after the bag lesson, walking the Hollows, the hero thinks aloud twice (once per save). */
const MONO_TIP = 'hollowsMonologue'
const MONO_LINES = ['dlg.bark.hero.king.1', 'dlg.bark.hero.gnomes.1'] as const
/** The hero's thought, in his own voice, each time the bag lightbox comes up (the lesson and Weapony's "put it on"). */
export const BAG_LINE = 'dlg.bark.hero.bags.1'
const MONO_FIRST_S = 2
const MONO_GAP_S = 5.5
const BAG_HINT_AT_S = 10
const BAG_HINT_FOR_S = 14
/**
 * Metres round someone to talk to inside which the bag lesson waits (playtest of #261: in the Hollows it fell over Weapony
 * Landfill's greeting, 4 m from where the hero comes in), and the seconds it waits again once a talk has pushed it aside.
 */
const BAG_NPC_CLEAR_R = 7
const BAG_REARM_S = 3
/** A foe awake this close (metres) is on the screen: the lesson waits for none. */
const BAG_CLEAR_R = 22
/** The hero waking on the level's ground: how long he lies, how long he takes to get up (seconds), and how far the lying body is lifted (metres). */
const WAKE_LIE_S = 1.6
const WAKE_RISE_S = 0.9
const WAKE_LIFT = 0.42
/** The cart's hop lesson (#playtest-weakspots #6): its tip, and how long the stop waits before the ride goes on without the hop. */
const HOP_TIP = 'hopLesson'
export const HOP_HOLD_MAX_S = 3
/** The shield-bash lesson (#216): the first telegraphed blow of a foe within reach stops the world this long into its wind-up, until the stun is cast. */
const BASH_TIP = 'bashLesson'
const BASH_STOP_AFTER_S = 0.35
const BASH_REACH = 5
/** #playtest-weakspots #4: the stop never waits on a key that cannot work. Pressed out of reach, the stun lunges the hero up to the
 *  foe first (as far as this, metres, in clear sight); a foe farther off by the time the world would stop gets no stop at all. */
export const BASH_LUNGE = 7
/** Metres the tutorial's first pack sees the hero at (a goblin's own is 8.5). */
export const FIRST_PACK_WAKE = 5.5
/** The poster's line counts as heard this long after it began, once no bubble is up (it is longer than this). */
export const POSTER_HEARD_S = 1.2
/** The drake's strafe holds the fight at least this long, at most that long (s). */
export const STRAFE_MIN_S = 3.2
export const STRAFE_MAX_S = 4.6
/** The first level's late figures (`ZoneMode.late`): built before anything else when the hero is this near them (m), and by this near he
 *  sees them whatever has come (as they are drawn, if their sculpts have not). */
export const LATE_NEAR_M = 27
export const LATE_MUST_M = 13
/**
 * The stretched first level's goblin rush waits round the landing (owner's batch of 2026-12-05: "the power moment with the shield
 * bash in the first 10 seconds"): crouched in the grass until the hero is his player's and has had this long to look round, or has
 * walked this far from where he landed (or struck one); then all of them charge at once.
 */
export const RUSH_FIRST_WAKE_S = 1.6
export const RUSH_FIRST_WAKE_M = 1.4
/** Unanswered, the stop lets go after this long, and the hero slams the blow aside himself: the player sees what the key does. */
export const BASH_HOLD_MAX_S = 3
/** The boss's first charge has wound up this long when the world stops for the dodge. */
const DODGE_STOP_AFTER_S = 0.5
/**
 * The camera rests on the cages at least this long after the first cry for help, then flies back to the hero (#297: 2.5 s more
 * than the 3 it was, for the player to take in what is there), and longer while the teachers' three cries and the Chief's roar
 * after them are still being said (`helpShot`), up to `HELP_SHOT_MAX_S`.
 */
export const HELP_SHOT_S = 5.5
export const HELP_SHOT_MAX_S = 16
/**
 * The Bandit Chief stands beside the cage in the cut to it, this far right of its middle and toward the camera (m), on the open
 * grass before its bars (at its end post he stood in the trees east of it), half turned to the camera and to the cage.
 */
export const CHIEF_BESIDE: readonly [number, number] = [2.9, 2.4]
const CHIEF_FACING = -0.45
/** While he roars the view leans this share of the way from the cage to him, and closes in to this zoom. */
const ROAR_LEAN = 0.45
const ROAR_ZOOM = 1.1
/** His roar (`townClips` 'roar', one play), then a breath on him before the view flies back (s). */
export const ROAR_S = 1.4
const ROAR_HOLD_S = 0.6
const HELP_SHOT_ZOOM = 1.3
/**
 * The wagon chase's shooting frame (#305): the last bandit and his ring stay this far above the badge at the bottom (CSS px), the
 * mule's ears (this far ahead of the wagon's middle, this high; m) under this height in the picture (1: the top edge), and the
 * view goes out no further than this.
 */
const CHASE_BADGE_GAP = 8
const MULE_NOSE = 2.7
const MULE_EARS = 1.6
const CHASE_TOP = 0.97
const CHASE_ZOOM_MAX = 1.9
/** The world stays still this long after the cage shot, while the view flies back to the hero. */
const HELP_BACK_S = 1.1

interface View {
  v: RigView
  shadow: Mesh
  /** NPCs: the floating marker above their head. */
  pin: Object3D | null
}

/** A conversation's framing: how far the camera closes in on two speakers
 *  (more on an upright phone, whose view is fitted to its narrow width and so
 *  stands far back), and on the hero alone (a decision after a fight). */
const TALK_ZOOM = 0.8
const TALK_ZOOM_TALL = 0.62
const TALK_ZOOM_SOLO = 0.9
/** The dialogue layer puts the list of topics BESIDE the speakers on a short
 *  landscape screen and under them everywhere else (`DialogLayer.vue` has the
 *  same breakpoint): the camera leaves that part of the picture free. */
const TALK_SIDE_MAX_H = 480

/** The tip (in `profile.tips`) that the shield brute's way through has been told, and after how many stopped blows. */
const BRUTE_TIP = 'bruteGuard'
const BRUTE_LESSON_AT = 3

/** The view's lean toward a boss: from how far (m), what share of the way, more when the boss is below the hero, and at most (m). */
/** Metres within which an awake foe makes it a fight: the Talk pins and the Mine prompt step aside. */
const FOES_NEAR_M = 8
/** A helper's health bar shows this long after he was last hurt (s). */
const HELPER_BAR_S = 3
/** An awake foe this near (m): the hero is in the fight his objective names; the badge comes back this long (s) after the last one. */
const AT_CAMP_M = 14
const AT_CAMP_HOLD_S = 1.2
const BOSS_LEAN_R = 16
const BOSS_LEAN_SHARE = 0.25
const BOSS_LEAN_BELOW = 0.55
/** …and below and to the right, the skill bar's own corner (#playtest-weakspots round 2 #3: the King stood under the bar). */
const BOSS_LEAN_CORNER = 0.65
const BOSS_LEAN_MAX = 4.2
/** The lean keeps the hero within these shares of the picture from its middle (the middle 60 % of its height). */
const LEAN_SCREEN_Y = 0.2
const LEAN_SCREEN_X = 0.25

/** Seconds the freed gnomes' blows on one foe are summed into one number (#playtest-weakspots #12: their numbers buried the fight). */
const GNOME_NUM_S = 0.9

/** How an enemy's bar (and its target ring) is framed: by rank, a champion above an elite. */
const barRank = (u: Unit): BarRank =>
  u.rank === 'boss' ? BAR_RANK.boss : u.champion ? BAR_RANK.champion : u.rank === 'elite' ? BAR_RANK.elite : u.rank === 'weak' ? BAR_RANK.minion : BAR_RANK.normal

const ground = { x: 0, z: 0 }
/** The Undercroft's daylight pool, under the hole they fell in by (`UNDER_SUN`): where it and its edge land in the picture. */
/** A chest's finds come out one after another: the first this long after the lid is thrown back, each further one this much later (s). */
const PAY_FIRST_S = 0.3
const PAY_GAP_S = 0.5
const CAGE_ROLES: ReadonlySet<string> = new Set(['cage', 'kingCage'])
/** A fire's circle in the Undercroft's veil: the metres round it lit in full, and the seconds it takes to grow as the fire catches. */
const UNDER_FIRE_M = 3.6
const UNDER_FIRE_GROW_S = 0.7
/** This far down the rails past the waiting train (m) he is walking it: the goal line stops asking him to climb in. */
const UNDER_AFOOT_M = 12
const sunAt = { x: 0, y: 0 }
const sunEdge = { x: 0, y: 0 }
/** A drag on the cart leans once for every this many pixels it travels sideways. */
const CART_DRAG_PX = 34
const screen = { x: 0, y: 0 }
const frustum = new Frustum()
const _size = new Vector2()
const _wc = new Vector3()
/** The see-through copies of the rigs' materials, one per kind, alive for the session so their programs are too. */
const SEE_VARIANTS = new Map<string, Material>()
const _view = new Vector4()
/** How far (m) from the hero's start the scenery is warmed with the load; the rest streams in (#190). */
const WARM_NEAR = 44
/** The most of the far scenery sent to the GPU at once while he plays (bytes; a single larger piece goes alone). */
const WARM_BYTES = 200_000
/** What a mesh's first draw uploads. */
const meshBytes = (o: Mesh): number => {
  const g = o.geometry
  if (!g) return 0
  let n = g.index?.array.byteLength ?? 0
  for (const k in g.attributes) n += (g.attributes[k] as { array?: ArrayLike<number> & { byteLength: number } }).array?.byteLength ?? 0
  return n
}
/** Metres from (x, z) to the nearest edge of a mesh's bounds (0 when inside); a tile of instances or one drawn piece. */
/** How much further back the colosseum's camera stands than the usual shot, to take the stands in. */
const ARENA_VIEW_SCALE = 1.32

/** Thrown out of a bake whose place he has left. */
const LEFT = new Error('left')
const distanceTo = (m: Mesh, x: number, z: number): number => {
  const inst = m as InstancedMesh
  let s: Sphere | null
  if (inst.isInstancedMesh) { if (!inst.boundingSphere) { quickSphere(m.geometry); inst.computeBoundingSphere() } s = inst.boundingSphere } else s = quickSphere(m.geometry)
  if (!s) return -1
  m.updateWorldMatrix(true, false)
  _wc.copy(s.center).applyMatrix4(m.matrixWorld)
  return Math.max(0, Math.hypot(_wc.x - x, _wc.z - z) - s.radius * m.matrixWorld.getMaxScaleOnAxis())
}
const _px = new Uint8Array(4)
const viewProj = new Matrix4()
const bound = new Sphere()

/** How far (m) the view looks ahead of the cart on the Hollows' run (over the lead its speed already gives); once the dynamite crate
 *  is warned of, the view draws back too, so the cart (clear of the skill bar) and the crate are both in the picture. */
const RIDE_LEAN = 1
const RIDE_CRATE_ZOOM = 1.3
/** The Undercroft's train: how far the view draws back while it rolls, and how far up the rails (m) its middle moves from the hero.
 *  Measured in the browser (1280 × 720, 2026-12-14): the hero's cart sits at 0.78 of the picture's height, just over the skill bar,
 *  and the rails are in view for about 13 m ahead of him, so the barrel 9 m past a crossover's start is in the picture before the
 *  points are thrown (8.2 m ahead at 1.34 put him 0.28 of a screen BELOW the picture). */
const UNDER_RIDE_ZOOM = 2
const UNDER_RIDE_AHEAD = 4.6
/** "No enemies nearby!" is said at most this often (s of the place's clock). */
const NO_FOE_SAY_S = 1.2
/** "Barrel ahead!" is worth saying for this long after it was called (ms): later, the barrel is under the wheels. */
const BARREL_SHOUT_MS = 1800
/** The train's lamp in the dark: the middle of its light this far up the rails from the hero (m), and the metres round it lit in full. */
const UNDER_LAMP_AHEAD = 7.5
const UNDER_LAMP_M = 8.5

const zoneArgs = (setup: ZoneSetup): Parameters<typeof generateZone> => [setup.invaded ? invadedZone(setup.zone!) : ZONES[setup.zone!], setup.seed, {
  tutorial: setup.tutorial, alt: setup.altTutorial, openingPack: setup.tutorial ? OPENING.pack : undefined, ambush: setup.ambush, extra: setup.extra,
  pieces: setup.pieces, treasure: setup.treasure, cage: setup.cage, kingCage: setup.kingCage, rebels: setup.rebels,
  // DEV: `?branches=0` plays the zone as one road (the perf A/B arm of roadmap #70).
  ...(import.meta.env.DEV && typeof location !== 'undefined' && new URLSearchParams(location.search).get('branches') === '0' ? { branches: false } : {})
}]

/** The map of a visit: the same for the same setup. */
const mapOf = (setup: ZoneSetup): ZonePlan => setup.kind === 'town'
  ? townSim().generateTown(TOWNS[setup.town!], setup.flags, setup.seed, setup.tunnelOut ? 'tunnel' : '')
  : setup.siege
    ? generateSiege(setup.seed)
  : setup.celebrate
    ? generateCelebration(setup.seed)
  : setup.descent
    ? generateDescent(setup.seed)
  : setup.undercroft
    ? generateUndercroft(setup.seed)
  : setup.chase
    ? generateChase(setup.seed)
  : setup.assault
    ? generateAssault(setup.seed)
  : setup.kind === 'arena'
    ? generateArena(setup.seed)
    : setup.encounter
      ? generateEncounter(setup.encounter, setup.seed, { escort: setup.escort })
      : generateZone(...zoneArgs(setup))

/** Maps made before their visit is built (`mapAhead`). */
const mapped = new WeakMap<ZoneSetup, ZonePlan>()
/** Make the first level's map now, a step at a time: more than a second of work on a weak phone, in one piece a frozen screen. */
export const mapAhead = async (setup: ZoneSetup, slice: Slice): Promise<void> => {
  const steps = zoneSteps(...zoneArgs(setup))
  for (let s = steps.next(); ; s = steps.next()) {
    if (s.done) { mapped.set(setup, s.value); return }
    await slice()
  }
}

/** `setTalk` for a finale's decision: with whoever puts it (`sim/spare.ts`). */
export const SPARED = 'spared'

export class ZoneMode implements GameMode {
  readonly scene = new Scene()
  readonly cam = new FollowCam()
  readonly camera = this.cam.camera
  readonly sim: Sim
  readonly plan: ZonePlan
  readonly setup: ZoneSetup
  /** The camp fires (the Hollows, #120): a goblin asleep beside one squats by it. */
  private fires: Array<{ x: number; z: number }> = []
  private input: Input
  private cb: ZoneCallbacks
  private terrain!: Terrain
  private vfx!: Vfx
  /** The charges the hero's skills build, circling him (`gfx/stackOrbs.ts`). */
  private orbs!: StackOrbs
  private critShakes = new ShakeBudget()
  private markers!: Markers
  /** The hero, his foe, a boss and the nearest chest, seen through whatever covers them (#playtest-weakspots #5). */
  private xray = new Xray()
  private bars!: HealthBars
  /** The ground's theme (the intro re-sets the haze for its pulled-back camera). */
  terrainTheme(): Terrain['theme'] { return this.terrain.theme }

  /** No health bars over anyone (the intro's film, #189). */
  hideBars = false
  /** A frame the camera holds instead of the hero (the intro's film is centred on its dragon, #217). */
  camShot: { x: number; z: number } | null = null
  private walls = new WallRocks()
  /** The still world (scenery tiles, ground, props, houses), culled by its boxes. */
  private still = new StillCull()
  /** The still world merged into a few draws per tile (`gfx/stillBake.ts`, roadmap #151). */
  private baked = new StillBake()
  private bakeTile = BAKE_TILE
  private bakeOn = true
  private bakeStarted = false
  /** The scenery still to be uploaded to the GPU, nearest first (see `warmUp`, `warmStep`). */
  private warmQueue: Object3D[] = []
  private gone = false
  /** See-through copies of materials, held so their programs stay compiled (`warmUp`). */
  /** The height of this place's ground. */
  private field: HeightField | null = null
  /** Chests, plates, doors, bridges and the water (`gfx/levelProps.ts`). */
  private props: LevelProps | null = null
  /** A town's houses, props and life (`gfx/townView.ts`). */
  private town: TownView | null = null
  /** The town from straight above, for its map (#292): being taken, piece by piece. */
  private picture: TownPicture | null = null
  /** The colosseum's stands, crowd and banners (#117), and the waves it has seen fall. */
  private crowd: ArenaCrowd | null = null
  /** The wave's chariots and catapults (#237). */
  private waveProps: ArenaWaveProps | null = null
  private crowdCleared = 0
  /** The siege's gate, bell, platforms, ballistas, fires and rams (`gfx/siegeProps.ts`). */
  private siegeProps: SiegeProps | null = null
  /** The Hollows' besieged gate (#204): its props, whether the hand-over was made, and the camera's zoom while it frames the scene. */
  private assaultProps: AssaultProps | null = null
  /** The wagon chase (#260): its props, whether the hand-over was made, the bow the hero's rig holds, and the camera's zoom. */
  private chaseProps: ChaseProps | null = null
  private chaseFired = false
  private chaseBow = false
  private chaseZoom = 1
  private underProps: UndercroftProps | null = null
  private rideProps: RideProps | null = null
  private underFired = false
  private tricksFx: HollowsTricks | null = null
  /** The last hop beat sounded for each mimic (unit id). */
  private mimicBeat = new Map<number, number>()
  private rebelProps: RebelProps | null = null
  private celebrateProps: CelebrateProps | null = null
  private descentProps: DescentProps | null = null
  private descentFired = false
  private celebrateFired = false
  private celebrateZoom = 1
  private descentZoom = 1
  private assaultFired = false
  private assaultZoom = 1
  /** Everybody in the way of a cape, this frame. */
  private readonly inWay: CapeBody[] = []
  private readonly capes = capePhysics()
  private chest: { root: Group; lid: Object3D; dispose(): void } | null = null
  private chestOpen = 0
  private views = new Map<number, View>()
  private time = 0
  /** Real seconds of hit-stop left. */
  private stop = 0
  /** The level-up slow-motion: seconds into it (`SLOW_MO` = off), and how long
   *  a boss's own beat (its entrance, a phase) still holds the stage. */
  private slowT = SLOW_MO
  /** Seconds into the finisher's slow motion (#EXT-10); FINISHER_S: none running. */
  private finT = FINISHER_S
  /** Sim time of the last pack finisher (they are at least 3 s apart). */
  private finAt = -99
  private beat = 0
  private hudT = 0
  private dragT = 0
  /** Where the last lean of a drag on the cart was thrown (surface x), so a long swipe can lean again. NaN: no drag running. */
  private leanAnchor = Number.NaN
  private endFired = false
  /** The first-clear hoard has been asked about (once the finale has been won for two seconds). */
  private hoardAsked = false
  /** The finale's next beat is not before this (seconds after the win): the beaten boss is seen to leave first. */
  private askAfter = 0
  private finaleAt(): number {
    const s = this.sim.spare
    if (!s?.unit || s.phase !== 'kneel') return Math.max(HOARD_AT, this.askAfter)
    return SPARE[s.quest]!.guestSpeaks && s.guests.some(g => g.in) ? GUEST_BY : SPARE_AT
  }
  /** Nothing of the finale's beats (the decision, the hoard) is owed any more. */
  get finaleSettled(): boolean { return this.hoardAsked }
  /** The decision is made: whatever else the finale owes comes a moment later. */
  askFinaleAgain(): void { this.hoardAsked = false; this.askAfter = this.sim.endedT + 3.2 }
  /** The beaten boss has his answer (#321): he gets up and leaves, or falls. The picture stays where the two were. */
  releaseSpared(choice: string): SpareEnd | '' {
    const end = releaseSpared(this.sim, choice)
    if (end && this.talkNpc === this.sim.spare?.unit) { this.talkNpc = 0; this.talkStay = true }
    return end
  }
  private talkStay = false
  private talkLow = false
  /** Second wind was asked for this visit (once, taken or not). */
  private windAsked = false
  /** The campaign's Goblin Hollows: two falls are got up from (the first free, the second by a video that also brings flasks). */
  get hollowsRun(): boolean { return this.setup.kind === 'zone' && this.setup.zone === 'hollows' && !this.setup.invaded && !this.setup.encounter }
  /** The defeat waits on the player's answer to Second wind. */
  private windHeld = false
  /** The first cry for help has cut the view to the cages (seconds into the shot; -1: not showing). */
  private helpShotT = -1
  private helpBackT = 0
  private helpShown = false
  /** The cut is owed: it waits for the dummy and any lesson (#playtest-weakspots round 2 #6: it panned away mid-dummy). */
  private helpOwed = false
  /**
   * The cut to the cages as a scene (#297): the three cries said there, over the teachers in the picture; the Bandit Chief taken
   * from his camp to stand beside the cage (where he lay, kept, for the way back) and his roar once they are said.
   */
  private helpScene: { chief: number; x: number; z: number; facing: number; said: boolean; roarT: number } | null = null
  /** Seconds the hero has been out of any fight, on him or about to be (`heroInTrouble`): the owed cut to the cages waits for two. */
  private peaceT = 0
  /** The tutorial level (the plains before their first clear): revives are free and unlimited, big blows are capped. */
  readonly tutorialLevel: boolean
  /** The goblin rush waits round the landing (`RUSH_FIRST_WAKE_S`): seconds the hero has been his player's, and where he stood. */
  private rushFirst = false
  /** The plan's rush waits round the landing (the classic first level only: the stretched one has none since 2026-12-12). */
  private rushFirstLayout = false
  /** The stretched first level (the one a new player gets): its dog, its shaman in the grass, its trapdoor. */
  private stretched = false
  /** The drake's second glide is owed: the trapdoor's raiders have just come out (owner, 2026-12-12). */
  private skyGlide = false
  /** Nettle stands beside the hero: her card opens at the first free moment after `MENTOR_OFFER_WAIT_S` (-1: not due). */
  private mentorOffer = -1
  /** The bridge under the archers (#279, `sim/gorge.ts`): its first volley's slow motion has been shown this visit; and the dodge
   *  lesson running now is the bridge's (it marks no tip: the trapdoor's lesson is still to come). */
  private gorgeShown = false
  private dodgeGorge = false
  /** A place with a view (`ZonePlan.vistas`): the view's lean toward what lies beyond, eased. */
  private vista = { x: 0, z: 0 }
  private rushT = 0
  private rushFrom: { x: number; z: number } | null = null
  private stepSfx = 0
  /** The enemy the pointer is over (the drag line snaps to it). */
  private hoverId = 0
  private entered = false
  private low = sceneQuality() === 'low'
  /** A conversation is on (`setTalk`): input locked, speakers turned, camera framing them. */
  private talkOn = false
  /** A town's way out may take the hero to the map (#131): armed once he has stood outside it, so coming back from the map in the gateway does not send him again. */
  private exitArmed = false
  /** The townsperson spoken to (unit id; 0: the speaker is not in the scene). */
  private talkNpc = 0
  /** Where they were looking before they turned to the hero. */
  private talkFace = 0
  /** 0..1: how far the camera is into the conversation's framing. */
  private talkK = 0
  /** The framing: the look-at point's offset from the hero, and the zoom. */
  private talkDx = 0
  private talkDz = 0
  private talkZoom = 1
  /** Seconds after a conversation in which input is still swallowed (the key
   *  or tap that ended it is not an order). */
  private talkHold = 0
  /** Seconds of silence (no bubble, no talk, no window) since the knight's last words, for the poster (#247). */
  private wantedQuiet = 0
  /** The knight's nudge to the camp's free lesson, and his word to go (#257). */
  private campNudge = newCampNudge()
  /** Where the last boss of this visit fell: the way out's light rises near it (#268). */
  /** The awake enemies near him this frame (the see-through hole over the fight). */
  private seeFoes: Array<{ x: number; y: number; z: number }> = []
  /** When the hero was last in the fight his objective names (sim seconds). */
  private atCampT = -99
  private bossFell: { x: number; z: number } | null = null
  private exitFx: ExitLightFx | null = null
  /** A camp teacher's lesson window was up (#268: once it closes, the free lesson no longer holds the way out). */
  private campLessonUp = false
  /** The camp's cards came up by themselves after the knight's thanks (owner's batch of 2026-12-05), and the Chief's purse was paid. */
  private campCardsShown = false
  private campPurse = false
  /** Seconds since the knight pointed at the Goblin King's poster in this visit (-1: not in this visit). */
  private posterT = -1
  /**
   * The camp's words are all said (owner's batch of 2026-12-05: "after the aegis knight had his goblin King poster VO, the guidance
   * leads the player to the extraction light, and the chip updates"): the poster's line said to its end in this visit, or said in an
   * earlier one. Elsewhere (no camp, not the first visit) there is nothing to wait for.
   */
  /** The chief's offer answered (#286): freed, his key falls; sold, the cage's people are gone (the flow does this under a black card)
   *  and the blood doctor starts down from the exit gate. */
  answerChief(choice: 'free' | 'deal'): void {
    if (this.sim.camp?.offer !== 'ask') return
    this.releaseSpared(choice)
    if (choice === 'free') { freeTeachers(this.sim); return }
    sellTeachers(this.sim)
    const cage = this.sim.chests.find(q => q.role === 'cage')
    if (cage) this.props?.dropCage(cage.id)
    sendBloodTeacher(this.sim)
  }
  /** The offer is still waiting for its answer. */
  get chiefAsking(): boolean { return this.sim.camp?.offer === 'ask' }

  get campWordsDone(): boolean {
    if (!this.sim.camp || !(this.setup.kind === 'zone' && this.setup.tutorial)) return true
    // The teachers sold (#286): nobody is left to send the hero on; the blood doctor's card offered is the camp's last word.
    if (campSold(this.sim)) return !!this.sim.camp.blood?.asked
    if (!profile.tips[CAMP_WANTED_TIP]) return false
    return this.posterT < 0 || (this.posterT >= POSTER_HEARD_S && !hud.barkUp)
  }
  /** The truce watchdog's clock (#153, `sim/truce.ts`). */
  private truceWatch = { t: 0 }
  /** The opening fight's potion stop (#154): the world waits until the hero drinks. */
  private potionStop = false
  /** The siege's allies under rings this frame (reused), and whether any ring is up. */
  private allyMarks: Unit[] = []
  private allyMarksOn = false
  /** The dodge lesson (tutorial level): seconds of the first boss charge's wind-up left before the world stops (-1: not running). */
  private dodgeT = -1
  /** The dodge lesson is up: the world runs in slow motion (`dodgeSlowIn`) until the roll, or until the danger lands. */
  private dodgeStop = false
  /** Real seconds since the dodge lesson began, and since it ended (its ease back up; past `DODGE_SLOW_OUT_S`: over). */
  private dodgeSlowT = 0
  private dodgeOutT = DODGE_SLOW_OUT_S
  /** The first level's middle, measured (`coach/fightRows.ts`): which fights were seen, ran long, which walks began, idle spells. */
  private fightRows = newFightRows()
  /** The player gave any input this frame (read before `handleInput` takes it). */
  private actedNow = false
  /** The lane the charge was aimed along (its start, its direction), for the way out. */
  private dodgeLane = { x: 0, z: 0, a: 0, src: 0 }
  private dodgeDone = !!profile.tips[DODGE_TIP]
  /** The shield-bash lesson: seconds of the foe's wind-up left before the world stops (-1: not running), whose wind-up it is, and the stop itself. */
  private bashT = -1
  private bashFoe = 0
  private bashStop = false
  /** The trapdoor lesson (stretched level): seconds until the world stops, the hatch being open a third (-1: none). */
  private trapT = -1
  /** The bag lesson (#221), in the Goblin Hollows: seconds in the level (the hint comes at `BAG_HINT_AT_S`, goes at `BAG_HINT_END_S`; -1: taught or not here). */
  private bagT = -1
  private bagShown = false
  /** The Hollows monologue: seconds of walking since the bag lesson ended (-1: not running), and the lines said. */
  private monoT = -1
  private monoN = 0
  private bagShownT = 0
  /** The hero coming to after the film's faint: seconds since the level opened (-1: not waking). He lies, then gets up; no order is his until then. */
  private wakeT = -1
  /** Something big crosses the sky (#277): the first level's drake passes, the seconds of play counted for them, and how many flew. */
  private sky: SkyDrake | null = null
  private skyT = 0
  private skyN = 0
  /** The wolf pack the drake strafes as it wakes (owner's batch of 2026-12-05; -1: none, or done), the strafe's seconds (-1: not on),
   *  the way back after it, where the view looks meanwhile, and the drake's landing at the victory. */
  private wolfGroup = -1
  private strafeT = -1
  private strafeBackT = 0
  private strafeAt: { x: number; z: number } | null = null
  private skyLanded = false
  /**
   * The first level comes up with whom its first picture shows (owner, 2026-12-05 and 2026-12-30: a first-time cold load waits for
   * nobody else); everybody else is built after it is on screen, the nearest first, as their sculpts arrive (`fetchFigures`). One step
   * a frame on a quiet frame, several while a window or a lesson holds the world; the bake (`bakeLater`) waits for them. `late`: the
   * units without a figure yet; `lateKinds`: whoever is called in or steps in later; `lateJobs`: what is left of a kind's template.
   */
  private opening = false
  private late = new Set<number>()
  private lateKinds = new Set<string>()
  private lateJobs = new Map<string, Array<() => void>>()
  private lateWait = 0
  /** The level's own figures have all come (or will not). */
  private figuresIn = false
  /** Drawn because their sculpts were still on the way: they change into them once nobody sees it. */
  private plain = new Set<number>()
  /** Mara's call on the first day in Sunford (`data/kingCall.ts`): seconds since the arrival (-1: not owed, or done), her walk's retry. */
  private maraT = -1
  /** What she walks up for: the Goblin King (the first day), or her thanks after him. */
  private maraWhy: 'king' | 'thanks' = 'king'
  private maraRetry = 0
  private maraOff = false
  /** One surprise every 20–30 seconds (#277): the balloon and the lightning, the play second of the last surprise, how many came. */
  private surprises: Surprises | null = null
  private lastSurprise = 0
  private surpriseN = 0
  /** The Goblin King's fight entered with points unspent (#277): how many fight as Dexterity for it (0: none). */
  private dexVirtual = 0
  /** The first level's packs already counted for its numbered step rows (#277). */
  private beatGroups = new Set<number>()
  /** The dodge stop is the trapdoor's: the roll goes back down the screen (`dodgeWay`). */
  private dodgeBack = false
  private bashHeld = 0
  private bashDone = !!profile.tips[BASH_TIP]
  /** The units as this visit was generated: what a saved game is told apart from. */
  private baseline: SimBaseline | null = null
  /** The share of the hero's run gold already paid into the purse (see `bankRunGold`). */
  bankedGold = 0
  /** The coins of this same visit (same seed) a reload already paid: the first of the new run's are not paid again (#196). */
  private goldCredit = 0
  private visitKey = ''
  /** The training dummy was set up in this visit. */
  private dummy = false
  /** The early art was moved up for this visit's first boss. */
  private bossArt = false
  /** The gunslinger on the plains (#210, `coach/cameo.ts`): armed in the opening fight of a save that has not seen it. */
  private cameo: CameoState | null = null
  /** The wall clock (ms) the cameo last kept time by: it runs on the music's seconds, which a slow device's capped steps would lose. */
  private cameoWall = 0
  /** Skills the hero knew when the loadout was last copied into the scene. */
  private learnedN = profile.hero.learned.length
  /** The play stats (#Analytics-1): the scene clock's zero (a restored visit does not start at 0), and the hero alive last frame. */
  private statsT0 = -1
  private statsAlive = true
  /** The finale's fight was reached this visit (#playtest-weakspots #2): its leader's kind, '' before (and where there is none). */
  private bossMet = ''
  /** The cart's hop lesson: the world stands still before the first barrel; how long it has; done this visit; the HOP button pressed. */
  private hopStop = false
  private hopHeld = 0
  private hopDone = false
  private hopTap = false
  /** The Jump button on the Hollows' cart, pressed since the last input step. */
  private jumpTap = false
  private rideAt = { x: 0, z: 0, yaw: 0 }
  private rideLeanAt = { x: 0, z: 0 }
  private rideZoomK = 0

  private constructor(setup: ZoneSetup, plan: ZonePlan, input: Input, cb: ZoneCallbacks) {
    // Lines still queued from the place left name its units: none carries over (`sayBark`).
    clearBarks()
    this.setup = setup
    this.plan = plan
    this.fires = (plan.dressing ?? []).filter(d => d.kind === 'fire').map(d => ({ x: d.x, z: d.z }))
    this.input = input
    this.cb = cb
    this.sim = new Sim({
      seed: setup.seed, w: plan.w, h: plan.h, level: setup.level, difficulty: setup.difficulty,
      mode: setup.kind, zone: setup.zone ?? setup.town ?? 'arena'
    })
    this.tutorialLevel = setup.kind === 'zone' && setup.zone === TUTORIAL_NODE && !setup.invaded && !setup.encounter && !setup.assault && !setup.celebrate && tutorialLevelOpen()
    if (this.tutorialLevel) this.sim.chargedCap = TUTORIAL_CHARGED_CAP
  }

  /** Build a visit, time-sliced so the loader keeps painting. */
  static async create(setup: ZoneSetup, input: Input, cb: ZoneCallbacks, onProgress: (p01: number) => void = () => {}, resume?: VisitResume, slice: Slice = createSlicer(12)): Promise<ZoneMode> {
    // A town's simulation and its people's conversations are chunks of their
    // own (roadmap #142), usually fetched long before on the idle queue.
    if (setup.kind === 'town') await Promise.all([loadTownSim(), loadTalk()])
    const plan = mapped.get(setup) ?? mapOf(setup)
    mapped.delete(setup)
    setup.carve?.(plan)
    const m = new ZoneMode(setup, plan, input, cb)
    const sim = m.sim
    // The sculpted cast (#300; `VITE_APP_HD_MODELS`): its file is fetched while the ground is built.
    // A new player's film and first level start with the figures of their first picture; the others follow while he plays (`firstCast.ts`).
    // DEV: `?lazy=0` builds the whole first level now (the A/B arm).
    const lazyOff = import.meta.env.DEV && typeof location !== 'undefined' && new URLSearchParams(location.search).get('lazy') === '0'
    m.opening = m.tutorialLevel && !resume && !lazyOff && plan.packs.some(p => !!p.ambush)
    const step: CastStep | null = setup.kind !== 'zone' ? null : setup.firstCast ? 'film' : !setup.tutorial ? null : m.opening ? 'land' : 'first'
    const castOf = (to: CastStep | null, gently?: Slice): Promise<RigDresser | null> =>
      import('../gfx/sculpt/live').then(async (l) => { const c = await (to ? l.loadCastTo(to) : l.loadCast(gently)); return c && l.dresserOf(c) }).catch(() => null)
    const sculpted = hdModels() ? castOf(step) : null
    // The sculpted things of the place, the same way: a town's houses and props (#310), a fight location's scenery and set pieces (#311).
    const placeSculpts = !hdModels() ? null : (setup.kind === 'town'
      ? import('../gfx/sculpt/townLive').then(l => l.loadTownParts()) : import('../gfx/sculpt/wilds').then(l => l.loadWildParts(!step ? 'all' : setup.firstCast ? 'film' : 'land'))).catch(() => null)
    // (Asked twice, for the scenery and for what stands in it: one answer, so a place is never half sculpted.)
    let placeAnswer: Promise<TownParts | null> | null = null
    const placeParts = (): Promise<TownParts | null> => placeAnswer ??= Promise.race([placeSculpts ?? Promise.resolve(null), new Promise<null>((r) => { setTimeout(() => r(null), CAST_WAIT_MS) })])
    if (setup.arenaMod) sim.arenaMod = setup.arenaMod
    // Enemy blows take their minimum share of the hero's health (#233).
    sim.damageFloors = true
    // From the second visit the ladder may begin part of the way up: the waves before it count as fought.
    if (setup.arenaStart && setup.arenaStart > 1) { sim.wave.n = setup.arenaStart - 1; sim.wave.cleared = setup.arenaStart - 1 }
    // The opening fight's own tuning (`OPENING`): harder blows, the level-up on the result screen.
    if (setup.kind === 'zone' && setup.tutorial) {
      sim.enemyDmgMul = OPENING.dmg
      // XP is paid into the profile on every kill and the hero levels on the spot, with a celebration (no banking for the result screen).
      // The first level pays so that the boss's fall leaves the hero at level 2 and a half (the siege then takes him to 3, `siegeXp`).
      sim.xpMul = OPENING.xpMul
      // …and on the stretched level by its own plan (`firstXp.ts`): level 2 with the second raider, level 3 as the Chief's crew falls.
      sim.firstXp = !!setup.altTutorial
      // A hero who already knows the teacher's skill meets foes that carry it in (a saved visit regenerates the same).
      if (profile.hero.learned.includes(MENTOR_SKILL)) sim.enemyHpMul = OPENING.skillHp
    }
    // A place's own XP pay (#250): the campaign's visits only (not the opening fight, the Undercroft, the siege films or the afterplay).
    if (setup.kind === 'zone' && setup.zone && !setup.tutorial && !setup.invaded && !setup.assault && !setup.chase && !setup.undercroft && !setup.celebrate && !setup.descent) sim.xpMul *= ZONE_XP_MUL[setup.zone] ?? 1
    // The campaign's Frostlands and Temple hold more than their level band says (the invaded ones have their own multipliers).
    const harder = setup.kind === 'zone' && !setup.invaded && setup.zone ? CAMPAIGN_HARDER[setup.zone] : undefined
    if (harder) { sim.enemyHpMul *= harder.hp; sim.enemyDmgMul *= harder.dmg }
    // The foes meet the hero's kit: fewer skills learned than the level is tuned for, softer foes (`coach/kitEase.ts`).
    const kitLevel = setup.kind === 'zone' && !setup.invaded ? (setup.tutorial ? 'plains' : setup.zone) : undefined
    if (isKitLevel(kitLevel)) {
      const e = kitEase(kitLevel, profile.hero.learned.length)
      sim.enemyDmgMul *= e.dmg
      sim.enemyHpMul *= e.hp
    }
    // The Whispering Woods' first visit (#273): every foe a fifth softer (not the chase before it, nor an invaded visit).
    const first = setup.kind === 'zone' && !setup.invaded && !setup.chase && !setup.encounter
      ? firstVisitEase(setup.zone, profile.world.visits[setup.zone ?? ''] ?? 0, profile.world.cleared.includes(setup.zone ?? '')) : null
    if (first) { sim.enemyDmgMul *= first.dmg; sim.enemyHpMul *= first.hp }
    // The Hollows' bosses until the Goblin King's first fall (#Event-Analysis round 3, A): the Warchiefs, Tusker and the King softer.
    const bosses = setup.kind === 'zone' && !setup.invaded && !setup.encounter && !setup.undercroft && !setup.assault && !setup.celebrate && !setup.descent ? bossEase(setup.zone, hasFlag(KING_DONE_FLAG)) : null
    if (bosses) { sim.bossHpMul = bosses.hp; sim.bossHitMul = bosses.dmg }
    applyPlan(sim, plan)
    createHero(sim, {
      build: heroBuild(), skills: loadoutActive(), x: plan.start.x, z: plan.start.z, xpInto: profile.hero.xp,
      // A "No potions" week in the colosseum (#10) carries none in.
      potions: setup.kind === 'town' || setup.arenaMod === 'nopotions' ? 0 : profile.inv.potions,
      // Mana potions are a carried stock: as many slots as the health belt has.
      manaPotions: setup.kind === 'town' || setup.arenaMod === 'nopotions' ? 0 : profile.inv.manaPotions, manaPotionsMax: profile.inv.potions,
      // Elixirs too (#87): none drunk in town, none in a "No potions" week.
      elixirs: setup.kind === 'town' || setup.arenaMod === 'nopotions' ? {} : profile.inv.elixirs, elixirPick: profile.inv.elixirPick,
      rested: setup.kind === 'town' ? 0 : profile.meta.rested
    })
    // Adaptive pressure (#124, D144): zones only — never a town, the colosseum
    // (its ladder climbs by itself, and its board stays fair) or the opening fight.
    if (setup.kind === 'zone' && !setup.tutorial && !setup.assault && !setup.chase && !setup.celebrate && !setup.descent && !setup.undercroft) sim.pressure = newPressure(sessionPressure(), sessionRampPool())
    // An invaded zone or an encounter in its wilds (the afterplay): kills pay more, pylons and scars stand.
    if (setup.kind === 'zone' && setup.invaded) armInvasion(sim)
    if (setup.kind === 'zone' && setup.celebrate) armCelebration(sim, { freed: setup.celebrate.freed, kept: !!setup.celebrate.kept })
    else if (setup.kind === 'zone' && setup.descent) armDescent(sim)
    else if (setup.kind === 'zone' && setup.undercroft) armUndercroft(sim)
    else if (setup.kind === 'zone' && setup.assault) armAssault(sim, { low: m.low })
    else if (setup.kind === 'zone' && setup.chase) armChase(sim)
    else if (setup.kind === 'zone') {
      populateZone(sim, plan, setup.zone!, profile.inv.items, profile.world.chests)
      // The opening fight's first pack sees the hero late, so its first goblin is met in the middle of the picture (on a phone the
      // goblins' full sight range is the band under the HUD; #playtest-weakspots #3).
      if (setup.tutorial && sim.groups[0] && !sim.groups[0].finale) sim.groups[0].wakeR = FIRST_PACK_WAKE
      // The rush round the landing sleeps on until it charges (`stepRushFirst`).
      const p0 = plan.packs[0]
      if (setup.tutorial && setup.altTutorial && p0?.rush && sim.groups[0] && Math.hypot(p0.x - plan.start.x, p0.z - plan.start.z) < 4) {
        sim.groups[0].wakeR = 0
        m.rushFirst = true
        m.rushFirstLayout = true
      }
      // "Try Boss again": every other camp beaten, the cart ridden, the hero at the boss's door; the boss counts as reached.
      if (setup.bossCheckpoint && armBossCheckpoint(sim)) m.meetBoss()
    }
    // The colosseum knows what is owned: a milestone's mythic is given once (#117).
    else if (setup.kind === 'arena') for (const id of profile.inv.items) sim.owned.add(id)
    // The siege (afterplay §8): its gate, its commander, its first build phase.
    if (setup.siege) {
      armSiege(sim, {
        tier: setup.siege.tier, story: setup.siege.story, rotation: setup.siege.rotation, cap: m.low ? SIEGE_CAP_LOW : SIEGE_CAP,
        commander: setup.siege.commander === 'mara' ? { look: 'elder', voice: 'mara' } : { look: 'captain', voice: 'hale' }
      })
    }
    // An encounter pays in gold and experience, never in the zone's gear.
    // The chase's bandits (#260) leave nothing on a road the scene leaves behind: the trader's coins are its reward.
    if (setup.encounter || setup.chase) { sim.dropTable.mob = []; sim.dropTable.chest = []; sim.dropTable.boss = []; sim.dropTable.infernal = []; sim.dropTable.after = [] }
    // The first visit's training dummy, until it has been dealt with once.
    // (A saved game says whether it stood: the visit may have dealt with it since.)
    // (Back on the stretched first level since 2026-12-12: the dummy first, the chest up and to the left of it, the dying guard beyond.)
    m.stretched = setup.kind === 'zone' && !!setup.tutorial && !!setup.altTutorial && sim.groups.some(g => !!g.ambush)
    m.dummy = setup.kind === 'zone' && !!setup.tutorial && !m.rushFirstLayout && (resume ? !!resume.dummy : !profile.tips.dummy)
    if (m.dummy) spawnDummy(sim, plan)
    // A weak device leaves out most of the folk; every visit is a different day.
    else if (setup.kind === 'town') populateTown(sim, plan, { lite: sceneQuality() === 'low', visit: profile.world.visits[setup.town!] ?? 0 })
    else sim.wave.rest = 1.6
    if (setup.dragonAlly) summonDragonAlly(sim)
    // The road teacher (#136) walks into the opening fight once its first pack is down.
    if (setup.kind === 'zone' && setup.tutorial && !profile.hero.learned.includes(MENTOR_SKILL)) {
      // On the stretched level she waits in the corridor past the two goblins from the first frame (`MENTOR_POST_AT`).
      armMentor(sim, { post: m.stretched })
      // …and shows the skill on a dummy below the puzzle's stone (#245), which nobody may hit until she has. (Not where she comes after
      // the raiders and walks up to the hero, owner's batch of 2026-12-05: the dummy by the stone would stand in the rush's clearing.)
      // (…nor on the stretched level, where she walks up to the hero and her card is one tap.)
      if (!m.stretched && !adoptDemoDummy(sim) && !m.rushFirstLayout) spawnDemoDummy(sim, plan)
    }
    // The stray dog of the stretched first level (`sim/dog.ts`): it comes once the dying guard has spoken.
    if (m.stretched) armDog(sim)
    // The gunslinger and the chimera (#210) pass by once the pack of four is down: once per save, never on a replay.
    if (setup.kind === 'zone' && setup.tutorial && !profile.tips[CAMEO_TIP]) m.cameo = armCameo()
    // The Bandit Chief's offer (#286, `sim/chiefDeal.ts`): put to a hero who has not answered it, on a first level whose cage is still
    // shut (a save from before it, whose teachers were freed, is never asked).
    if (sim.camp && setup.kind === 'zone' && setup.tutorial && !profile.quests.done[CHIEF_QUEST] && !hasFlag('foundBeastcaller') &&
      sim.chests.some(c => c.role === 'cage' && c.state !== 'open')) sim.camp.offer = 'ask'
    // Brann at the opening level's ore rock (#195) is not in the scene of the first level any more: a second person to talk to,
    // mid-fight, took the first-timer's eyes off the action (the playtests' early leavers). Smithing is taught in Sunford
    // (`sunfordSmith`), and Brann is met at the start of the Whispering Woods instead, with the potion-maker (`coach/woodsFolk.ts`).
    if (setup.kind === 'zone' && setup.zone === 'woods' && !setup.tutorial && !setup.invaded && !setup.chase) placeWoodsFolk(sim)
    // Weapony Landfill (#256) trades just inside the Goblin Hollows: the Hollows themselves, never the Undercroft, the gate's siege or
    // assault, the films or an invasion staged on the same node.
    if (setup.kind === 'zone' && setup.zone === 'hollows' && !setup.tutorial && !setup.invaded && !setup.undercroft && !setup.assault && !setup.celebrate && !setup.descent) {
      placeWeapony(sim)
      // …the Windrunner's master a few steps past him (`coach/hollowsTeacher.ts`), and the Hollows' three soft minutes, armed for a hero who falls under 70 % of his health (`sim/grace.ts`).
      placeHollowsTeacher(sim)
      armGrace(sim)
    }
    // An escort (#85): what the visit is about, said once at the start.
    if (setup.escort) pushHud({ t: 'toast', key: 'escort.start' })
    sim.events.length = 0
    m.baseline = captureBaseline(sim)
    // A saved game: the same visit, put back as it was saved.
    if (resume?.sim && !restoreSim(sim, m.baseline, resume.sim)) throw new Error('[zone] the saved visit does not match this zone')
    // A visit saved mid-cameo kept its actors: they go (the scene was marked seen as it began, it is not played again).
    clearCameoUnits(sim)
    // The teachers sold: the blood doctor stands by the plains' way in on every later visit (#313).
    if (setup.kind === 'zone' && setup.zone === 'plains' && !setup.tutorial && !setup.invaded && !setup.chase && !setup.encounter && !setup.siege && hasFlag(TEACHERS_SOLD)) {
      placeBloodTeacher(sim, plan.start)
    }
    // The story's decision is still open: this visit's boss kneels for it (#321).
    const decides = sim.camp?.offer === 'ask' ? CHIEF_QUEST
      : setup.kind === 'zone' && !setup.tutorial && !setup.invaded && !setup.chase && !setup.encounter && !setup.siege && !setup.undercroft && !setup.assault && !setup.celebrate && !setup.descent
        ? questOfNode(setup.zone ?? '')?.id ?? '' : ''
    if (decides && SPARE[decides] && !profile.quests.done[decides] && !PREVIEW_ON) {
      armSpare(sim, decides)
      placeGuests(sim, plan.exitGate)
    } else clearSpare(sim)
    m.bankedGold = sim.hero.gold
    m.visitKey = `${setup.kind}:${setup.zone ?? setup.town ?? ''}:${setup.seed}:${setup.tutorial ? 1 : 0}:${setup.encounter ? 1 : 0}`
    const paid = profile.meta.visitGold
    m.goldCredit = !resume?.sim && paid && paid.key === m.visitKey ? paid.gold : 0
    // Experience is paid as it is earned: what a reloaded visit paid before is not paid again (the same seed brings the same foes).
    const paidXp = profile.meta.visitXp
    m.xpCredit = !resume?.sim && paidXp && paidXp.key === m.visitKey ? paidXp.xp : 0
    m.bankedXp = sim.hero.xp
    m.levelStart = profile.level
    if (resume?.hero) {
      const h = sim.hero.unit
      h.x = h.px = h.homeX = resume.hero.x
      h.z = h.pz = h.homeZ = resume.hero.z
      h.facing = resume.hero.facing
    }
    onProgress(0.08)
    await slice()

    m.scene.add(new AmbientLight(0xffffff, 1))
    // The ground everything in this place stands on (`gfx/ground.ts`).
    // DEV: `?relief=0` lays every place flat (the perf A/B arm of roadmap #57).
    if (import.meta.env.DEV && typeof location !== 'undefined' && new URLSearchParams(location.search).get('relief') === '0') plan.height.fill(0)
    m.field = { w: plan.w, h: plan.h, height: plan.height }
    setGround(m.field)
    performance.mark('zone:ground-start')
    m.terrain = await buildTerrain(plan, setup.theme, m.scene, slice, placeSculpts
      ? async () => {
        const p = await placeParts()
        return p && (setup.kind === 'town' ? (await import('../gfx/sculpt/townLive')).townScenery(p) : (await import('../gfx/sculpt/wilds')).wildScenery(p))
      } : undefined, !!setup.chase)
    /** What a fight location's props are built of (a town has its own builder). */
    const wild = setup.kind === 'town' ? null : await placeParts()
    performance.mark('zone:terrain-built')
    // Invaded (afterplay §3), or the siege's field: the mood darkens toward dried blood, embers drift.
    if ((setup.kind === 'zone' && setup.invaded) || setup.siege) {
      m.terrain.theme = corruptTheme(m.terrain.theme)
      setCelMood({ ambient: m.terrain.theme.ambient, shadowTint: m.terrain.theme.shadow })
      m.scene.background = new Color(m.terrain.theme.sky)
    }
    // The haze now, not at the first resize: every program is compiled with
    // it, so the first live frame does not recompile them all (a 0.6 s task
    // at 4× CPU, measured).
    // The colosseum is drawn from a little further back: its stands, and the crowd in them, are in the picture.
    if (setup.kind === 'arena' && !setup.siege) { m.cam.distScale = ARENA_VIEW_SCALE; m.cam.setViewport(m.cam.width, m.cam.height) }
    setZoneFog(m.scene, m.terrain.theme, m.cam.dist)
    m.fogHome = null
    onProgress(0.5)

    // Every rig template this visit can need, one per slice: the pack's kinds,
    // what they summon, and what the hero's own skills call in.
    // The first level on a cold first load: everybody who is not in its first picture waits (`late`).
    if (m.opening) for (const u of sim.units) if (u.rank !== 'hero' && !(LAND_KINDS.includes(u.kind) && Math.hypot(u.x - plan.start.x, u.z - plan.start.z) < LATE_NEAR_M)) m.late.add(u.id)
    // (The film has the place to itself: its packs are gone before anybody is built for them.)
    if (setup.firstCast) for (const e of [...sim.units]) if (e.team === 1) sim.dismiss(e)
    const kinds = new Set<string>()
    for (const u of sim.units) if (u.rank !== 'hero' && !m.late.has(u.id)) kinds.add(u.kind)
    for (const k of [...kinds]) for (const a of ENEMY_BY_ID[k]?.abilities ?? []) if (a.spawn) kinds.add(a.spawn)
    // (In the first level whoever is called or steps in later waits too: `lateKinds`.)
    const soon = m.opening ? m.lateKinds : kinds
    if (sim.mimicLeft > 0) for (const c of sim.chests) if (mimicable(c)) soon.add(`mimic:${c.tier}`)
    const skills = sim.hero.skills
    if (skills.includes('royalGuard') || skills.includes('armyOfTheRealm')) { kinds.add('guard'); kinds.add('archer'); kinds.add('mage') }
    if (skills.includes('deployTurret')) { kinds.add('turret'); kinds.add('rocketTurret') }
    // The cameo's three rigs are built now, not on the frame they leap in.
    if (m.cameo) for (const k of [CAMEO_HERO, CAMEO_BEAST, CAMEO_TOWER]) soon.add(k)
    if (setup.kind === 'zone' && setup.assault) for (const id of SALLY_KINDS) kinds.add(id)
    if (setup.kind === 'zone' && setup.undercroft) { kinds.add('boreMole'); kinds.add('cragMole') }
    if (setup.siege) for (const id of [...siegeKinds(setup.siege.tier), 'guard']) kinds.add(id)
    else if (setup.kind === 'arena') for (const id of arenaKinds(setup.level)) kinds.add(id)
    // The sculpted cast, if its file came while the ground was built (or comes soon): or everybody stays drawn for the visit.
    const inTime = (d: Promise<RigDresser | null>): Promise<RigDresser | null> => Promise.race([d, new Promise<null>((r) => { setTimeout(() => r(null), CAST_WAIT_MS) })])
    let dresser = sculpted && await inTime(sculpted)
    if (step && dresser) {
      // (Somebody the first files have not: all of them, never half a cast.)
      const away = whosOf(kinds, heroLook(profile.inv.equipped, profile.hero.gender)).filter(w => !dresser!.has!(w))
      if (away.length) {
        if (import.meta.env.DEV) console.info('[sculpt] not in the first file:', away.map(w => w.id).join(' '))
        dresser = await inTime(castOf(null))
      }
      else m.castLater = () => castOf(null, createPacer(() => CAST_STEP_MS))
    }
    setRigDresser(dresser)
    performance.mark('zone:cast-ready')
    const jobs = prewarmKinds(kinds)
    performance.mark('zone:rigs-start')
    // The hero is a job of its own too (his rig is the richest: ~0.1 s at 4× CPU).
    jobs.unshift(() => prewarmLook(heroLook(profile.inv.equipped, profile.hero.gender)))
    // The chase's bow (#260): the hero's rig with it in his hands is built now, not on the frame he lands on the wagon.
    if (setup.chase) jobs.unshift(() => prewarmLook(m.heroLookNow(true)))
    for (let i = 0; i < jobs.length; i++) {
      jobs[i]!()
      onProgress(0.5 + ((i + 1) / jobs.length) * 0.35)
      await slice()
    }

    performance.mark('zone:rigs-built')
    m.vfx = new Vfx(m.scene)
    m.vfx.prepare(loadoutActive().filter(id => typeof id === 'string'), kinds)
    if (m.terrain) setFxGround(m.terrain.theme.ground[0])
    m.orbs = new StackOrbs(m.scene)
    m.markers = new Markers(m.scene)
    m.bars = new HealthBars(m.scene, 72)
    m.scene.add(m.walls.root)
    // A zone's chests (the finale's too) are level props; the colosseum keeps its prize chest.
    // A town on a river (#103) has its water drawn the same way.
    if (setup.kind === 'zone' || (setup.kind === 'town' && plan.liquid)) {
      m.props = new LevelProps(sim, m.vfx, m.terrain.theme, n => m.cam.addTrauma(n))
      await m.props.build(plan, m.scene, slice, wild, !!setup.chase)
      if (resume?.sim) m.props.syncFromSim()
    }
    // The corruption's tint, baked into the vertex colours of the ground, the
    // scenery and the props before anything is baked (no shader, no draw call).
    if ((setup.kind === 'zone' && setup.invaded) || setup.siege) {
      corruptColors(m.terrain.root)
      if (m.props) corruptColors(m.props.root)
      await slice()
    }
    if (setup.kind === 'town' && plan.town) {
      const { TownView } = await loadTownView()
      const parts = await placeParts()
      m.town = await TownView.build(plan, sim, m.scene, slice, m.vfx.particles, parts)
    }
    // The Hollows' chain gang (#205), while the King lives.
    if (plan.rebels) {
      m.rebelProps = new RebelProps(sim, m.vfx)
      withParts(wild, () => m.rebelProps!.build(m.scene, plan.rebels!))
    }
    if (setup.celebrate) {
      m.celebrateProps = new CelebrateProps(sim, m.vfx, id => m.views.get(id)?.v.rig ?? null)
      m.celebrateProps.build(m.scene)
    }
    if (setup.descent) {
      m.descentProps = new DescentProps(sim, m.vfx, n => m.cam.addTrauma(n))
      m.descentProps.build(m.scene)
    }
    if (sim.tricks) {
      m.tricksFx = new HollowsTricks(sim, m.vfx, n => m.cam.addTrauma(n))
      m.tricksFx.build(m.scene)
    }
    if (setup.undercroft) {
      m.underProps = new UndercroftProps(sim, m.vfx, n => m.cam.addTrauma(n))
      withParts(wild, () => m.underProps!.build(m.scene))
    }
    // The Hollows' cart run up to the King's hall.
    if (sim.ride) {
      m.rideProps = new RideProps(sim, m.vfx, n => m.cam.addTrauma(n))
      m.rideProps.build(m.scene)
    }
    if (setup.assault) {
      m.assaultProps = new AssaultProps(sim, m.vfx, n => m.cam.addTrauma(n))
      withParts(wild, () => m.assaultProps!.build(m.scene))
    }
    // The first level's sky drake (#277): it passes twice, view only.
    if (m.tutorialLevel) m.sky = new SkyDrake(m.scene, m.vfx, (what, x) => {
      if (what === 'roar') { if (!playBossSfx('roarSkyfire', m.pan(x), 0.8)) sfx('roar', m.pan(x)) } else if (!playBossSfx('skyBreath', m.pan(x), 0.8)) sfx('telegraph', m.pan(x))
    })
    // Its strafe over the wolf pack, when the plan has one.
    if (m.sky) m.wolfGroup = plan.packs.findIndex(p => !!p.doomed)
    // Sunford's first day: the elder walks up with the Goblin King.
    if (setup.kind === 'town' && kingCallDue(setup.town, profile.tips, profile.quests.done.goblinKing)) m.maraT = 0
    // Back from the Goblin King: he lands by her, and she walks up with her thanks.
    else if (setup.kind === 'town' && setup.maraReturn && !resume) { m.maraT = 0; m.maraWhy = 'thanks'; m.landByMara(plan.start) }
    if (m.tutorialLevel) m.surprises = new Surprises(m.scene, m.vfx, (what, x) => {
      const pan = m.pan(x)
      if (what === 'thunder') { sfx('quake', pan); sfx('castShock', pan, 0.7) } else if (what === 'land') sfx('cartLand', pan)
      else if (what === 'pop') sfx('poison', pan, 0.4)
      else sfx('castWind', pan, 0.6)
    }, () => { pushHud({ t: 'flash', color: '#eef6ff', strength: 0.7 }); m.cam.addTrauma(0.35) })
    if (setup.chase) {
      // The rigs the scene reaches into (#261): the arrow on the hero's string, the trader's hands on the reins.
      m.chaseProps = new ChaseProps(sim, m.vfx, n => m.cam.addTrauma(n, true), x => m.pan(x), () => { m.slowT = SLOW_MO }, id => m.views.get(id)?.v.rig ?? null)
      m.chaseProps.build(m.scene)
    }
    if (setup.siege) {
      m.siegeProps = new SiegeProps(sim, m.vfx)
      withParts(wild, () => m.siegeProps!.build(m.scene))
    } else if (setup.kind === 'arena') {
      m.crowd = new ArenaCrowd(plan, m.vfx.particles, m.low, wild)
      m.scene.add(m.crowd.root)
      m.waveProps = new ArenaWaveProps(sim, m.vfx, wild)
      m.waveProps.build(m.scene)
    }
    if (setup.kind === 'arena' && plan.chest) {
      m.chest = buildChest()
      m.chest.root.position.set(plan.chest.x, 0, plan.chest.z)
      m.chest.root.visible = false
      m.scene.add(m.chest.root)
    }
    performance.mark('zone:props-built')
    for (const u of sim.units) {
      if (m.late.has(u.id)) continue
      m.addView(u)
      if ((u.id & 3) === 3) await slice()
    }
    // Whom they call in, once they stand there themselves.
    for (const id of m.late) for (const a of ENEMY_BY_ID[sim.get(id)?.kind ?? '']?.abilities ?? []) if (a.spawn) m.lateKinds.add(a.spawn)
    performance.mark('zone:views-built')
    // DEV: `?bake=0` keeps the builders' meshes, `?bakeTile=<m>|all` sizes the
    // baked tiles (the A/B arms of roadmap #151).
    const q = import.meta.env.DEV && typeof location !== 'undefined' ? new URLSearchParams(location.search) : null
    // The bake (a merge of the still world into a few draws, a pure speed-up: the builders' own pieces draw the same
    // pixels meanwhile) is the second-longest step of a load and nothing the first frame needs: it runs after the place
    // is on screen (`bakeLater`, #190), in slices, the merged programs compiled before the swap.
    m.bakeTile = q?.get('bakeTile') === 'all' ? Infinity : q?.get('bakeTile') ? Number(q.get('bakeTile')) : BAKE_TILE
    m.bakeOn = q?.get('bake') !== '0'
    performance.mark('zone:baked')
    m.still.collect(m.scene)
    onProgress(0.95)
    m.cam.snap()
    const at = resume || m.maraWhy === 'thanks' ? sim.hero.unit : plan.start
    m.cam.follow(at.x, at.z, 0, 0, 0.016, groundAt(at.x, at.z))
    m.syncHud(true)
    onProgress(1)
    return m
  }

  /** This visit as a save slot keeps it (null: nothing to keep — the visit
   *  is over, or the hero has fallen). */
  snapshot(): VisitResume | null {
    const sim = this.sim
    // A siege is fought in one sitting: a save slot keeps the hero, not the siege.
    if (!this.baseline || !sim.hero.unit.alive || sim.siege || sim.assault || sim.chase || sim.celebrate || sim.descent) return null
    if (this.setup.kind === 'town') {
      const h = sim.hero.unit
      return { hero: { x: h.x, z: h.z, facing: h.facing } }
    }
    return { sim: snapshotSim(sim, this.baseline), dummy: this.dummy }
  }

  // ─── Views ─────────────────────────────────────────────────────────────────

  private addView(u: Unit): void {
    // The training dummy is a level prop, not a rig (`gfx/dummyProp.ts`).
    if (this.views.has(u.id) || isDummy(u) || isPylon(u) || SIEGE_PROP_KINDS.has(u.kind)) return
    const v = makeRigView(u, u.rank === 'hero' ? this.heroLookNow(!!this.sim.chase?.bow) : undefined)
    const shadow = makeBlobShadow(u.r)
    this.scene.add(v.rig.root, shadow)
    this.views.set(u.id, { v, shadow, pin: null })
  }

  /** A goblin asleep by a camp fire warms its hands at it (or huddles, if it holds nothing that would stand at its head); woken, it is up. */
  private restPose(v: RigView, u: Unit, dt: number): void {
    const by = !u.awake && u.alive && u.kind.startsWith('goblin') && this.fires.some(f => Math.hypot(f.x - u.x, f.z - u.z) < 3.6)
    if (!by) {
      v.loop = null
      return
    }
    v.loop = townLoop(v.set, u.id % 3 || (v.held !== 'none' && v.held !== 'sling') ? 'warm' : 'huddle')
    v.loopT += dt
  }

  private dropView(id: number): void {
    const w = this.views.get(id)
    if (!w) return
    this.scene.remove(w.v.rig.root, w.shadow)
    this.town?.drop(id)
    disposeRigView(w.v)
    this.views.delete(id)
  }

  /** The hero's look from his gear; on the chase's wagon (#260) with the bow in his hands. */
  private heroLookNow(bow: boolean): ReturnType<typeof heroLook> {
    const look = heroLook(profile.inv.equipped, profile.hero.gender)
    return bow ? { ...look, held: 'bow', off: 'none' } : look
  }

  /**
   * The den's hat (owner, 2026-12-12): like the first chest's blade it is owned and worn at once in the first level, the hero's
   * stats and rig rebuilt, and a toast says what it adds. False when it could not be put on.
   */
  private takeFirstHat(x: number, z: number): boolean {
    const sim = this.sim
    const u = sim.hero.unit
    const before = u.s.maxMana
    if (!owns(FIRST_HAT)) gainItem(FIRST_HAT)
    if (!equipItem(FIRST_HAT)) return false
    const at = sim.hero.items.indexOf(FIRST_HAT)
    if (at >= 0) sim.hero.items.splice(at, 1)
    sim.owned.add(FIRST_HAT)
    saveProfile()
    refreshHeroStats(sim, heroBuild())
    const n = Math.max(1, Math.round(u.s.maxMana - before))
    u.mana = Math.min(u.s.maxMana, u.mana + n)
    void this.restyleSoon()
    this.vfx.lootBeam(x, z, ITEM_BY_ID[FIRST_HAT]?.tier ?? 2)
    this.vfx.ring(u.x, u.z, 0.3, 2.4, '#67e08a', 0.6)
    pushHud({ t: 'toast', key: 'toast.hatUp', params: { item: 'item.' + FIRST_HAT + '.name', n }, icon: FIRST_HAT, at: { x: u.x, y: 1.4, z: u.z } })
    pushHud({ t: 'flash', color: '#c8ffd8', strength: 0.3 })
    this.cam.punchZoom(0.9, 0.12, 0.4)
    sfx('lootRare', this.pan(x))
    this.stepRow('hat')
    return true
  }

  /**
   * The first chest's blade (#277): owned and worn at once (not at the visit's end, where it would only be a find on the result
   * screen), the hero's stats and rig rebuilt, and a toast with the damage it adds. False when it could not be put on.
   */
  private takeFirstBlade(x: number, z: number): boolean {
    const sim = this.sim
    const u = sim.hero.unit
    const before = u.s.baseDmg * u.s.damageMul
    // (Already in the bag when the visit's finds were banked first, `bankRunItems`: not a second copy sold for gold.)
    if (!owns(FIRST_BLADE)) gainItem(FIRST_BLADE)
    if (!equipItem(FIRST_BLADE)) return false
    // Owned now: the visit's end must not count it again (a second copy is sold for gold).
    const at = sim.hero.items.indexOf(FIRST_BLADE)
    if (at >= 0) sim.hero.items.splice(at, 1)
    sim.owned.add(FIRST_BLADE)
    saveProfile()
    refreshHeroStats(sim, heroBuild())
    const n = Math.max(1, Math.round(u.s.baseDmg * u.s.damageMul - before))
    void this.restyleSoon()
    this.vfx.lootBeam(x, z, ITEM_BY_ID[FIRST_BLADE]?.tier ?? 2)
    this.vfx.ring(u.x, u.z, 0.3, 2.4, '#67e08a', 0.6)
    pushHud({ t: 'toast', key: 'toast.bladeUp', params: { item: 'item.' + FIRST_BLADE + '.name', n }, icon: FIRST_BLADE, at: { x: u.x, y: 1.4, z: u.z } })
    pushHud({ t: 'flash', color: '#c8ffd8', strength: 0.35 })
    this.cam.punchZoom(0.9, 0.12, 0.4)
    sfx('lootRare', this.pan(x))
    return true
  }

  /** The first level's boss leaves a weapon for what the hero has put his points into (`data/chiefArm.ts`), once in a save. */
  private chiefPays(): void {
    const sim = this.sim
    if (!this.tutorialLevel || this.setup.kind !== 'zone' || !this.setup.tutorial || profile.tips.chiefArm) return
    const build = this.heroBuildNow()
    const main = build.equipped.main ? ITEM_BY_ID[build.equipped.main] : undefined
    const arm = chiefArm(build, id => owns(id) || sim.hero.items.includes(id), main?.weapon?.scale)
    markTip('chiefArm')
    if (!arm) return
    if (arm.forge > (profile.inv.upgrades[arm.id] ?? 0)) profile.inv.upgrades[arm.id] = arm.forge
    sim.hero.items.push(arm.id)
    const at = this.bossFell ?? sim.hero.unit
    sim.emit({ t: 'loot', x: at.x, z: at.z, gold: 0, item: arm.id })
  }

  /** The boss whose health the big bar at the top shows: no small one over his head (0: none). */
  private plateBoss = 0
  /** Each helper's health when last seen, and until when his bar shows. */
  private helperHurt = new Map<number, { hp: number; until: number }>()
  private helperSum = { n: 0, x: 0, y: 0, z: 0, hp: 0, max: 0 }
  /** Is this helper's own bar to be drawn now? On a phone it is added to the group's instead. */
  private helperBar(u: Unit, x: number, z: number, lift: number): boolean {
    const now = this.sim.time
    let h = this.helperHurt.get(u.id)
    if (!h) { if (this.helperHurt.size > 200) this.helperHurt.clear(); h = { hp: u.hp, until: -1 }; this.helperHurt.set(u.id, h) }
    if (u.hp < h.hp - 0.01) h.until = now + HELPER_BAR_S
    h.hp = u.hp
    if (now > h.until) return false
    if (hud.device !== 'touch') return true
    const s = this.helperSum
    s.n++; s.x += x; s.z += z; s.hp += u.hp; s.max += u.s.maxHp
    s.y = Math.max(s.y, groundAt(x, z) + u.h + 0.45 + lift)
    return false
  }
  private sharedHelperBar(): void {
    const s = this.helperSum
    if (s.n) this.bars.add(-7, s.x / s.n, s.y, s.z / s.n, s.hp / Math.max(1, s.max), 0, '#5fe08a', s.n > 1 ? 1.3 : 1, BAR_RANK.ally, 0)
    s.n = s.x = s.y = s.z = s.hp = s.max = 0
  }

  /** The hero was picked or switched (roadmap #71, the hero choice): the rig
   *  is rebuilt in place from the profile. */
  restyleHero(): void {
    this.restyling++
    const u = this.sim.hero.unit
    this.dropView(u.id)
    this.addView(u)
  }

  /** Counts the changes of the hero's look: a later one takes the place of one still being made ready. */
  private restyling = 0
  /** Gear put on in the middle of play: the new rig is made ready a step a frame, then he changes into it (#312). */
  async restyleSoon(): Promise<void> {
    const mine = ++this.restyling
    for (const job of lookJobs(this.heroLookNow(!!this.sim.chase?.bow))) {
      await nextFrame()
      if (this.gone || mine !== this.restyling) return
      job()
    }
    await nextFrame()
    if (!this.gone && mine === this.restyling) this.restyleHero()
  }

  /** Upload every mesh and compile every program before the first live frame. */
  async warmUp(slice: Slice, onProgress: (f01: number) => void = () => {}, own: Slice = createSlicer(12)): Promise<void> {
    const r = getRenderer()
    this.cam.update(0)
    updateCelFrame(this.camera, this.cam.refDepth)
    // A few meshes per draw, sliced: the first draw of a mesh uploads its
    // buffers and the first draw of a program reads back its uniforms, and the
    // whole place in one render was a single task of ~0.8 s at 4× CPU. What is
    // hidden now stays hidden (and is uploaded when it first shows, as before).
    // Drawn into ONE pixel: the uploads are the point, not the picture, and a
    // backlog of full-screen warm-up frames would stall the first real one.
    // (Whole again whenever it gives way: another scene may be on screen meanwhile, `gfx/sceneLook.ts`.)
    const pixel = (on: boolean): void => {
      if (on) { r.setScissorTest(true); r.setScissor(0, 0, 1, 1); r.setViewport(0, 0, 1, 1); return }
      const size = r.getSize(_size)
      r.setScissorTest(false)
      r.setViewport(0, 0, size.x, size.y)
    }
    pixel(true)
    const everything: Object3D[] = []
    this.scene.traverse((o) => { if ((o as Mesh).isMesh || (o as Points).isPoints || (o as Line).isLine) everything.push(o) })
    // The still world far from where the hero starts (more than ~2 screens of walking) is warmed after the place is up (#190):
    // its geometry is uploaded in small steps, nearest first, a few milliseconds a frame (`warmStep`), long before a walk
    // reaches it; the load itself pays only for what is round the hero and for everything that is not scenery.
    const all: Object3D[] = []
    const hero = this.sim.hero?.unit
    const far: Array<{ o: Object3D; d: number }> = []
    for (const o of everything) {
      const d = hero && o.userData.stillCull ? distanceTo(o as Mesh, hero.x, hero.z) : -1
      if (d > WARM_NEAR) far.push({ o, d }); else all.push(o)
    }
    far.sort((a, b) => a.d - b.d)
    this.warmQueue = far.map(f => f.o)
    const shown = all.map(o => o.visible)
    // …so the far pieces are hidden while the near ones are drawn (a render draws whatever is shown).
    const farShown = far.map(f => f.o.visible)
    for (const f of far) f.o.visible = false
    for (const o of all) o.visible = false
    try {
      let i = 0
      while (i < all.length) {
        let verts = 0
        const from = i
        while (i < all.length && (i === from || (i - from < 8 && verts < 20000))) {
          const o = all[i]!
          o.visible = shown[i]!
          verts += ((o as Mesh).geometry?.attributes.position?.count ?? 0) * Math.max(1, (o as InstancedMesh).count ?? 1)
          i++
        }
        r.clear()
        r.render(this.scene, this.camera)
        for (let k = from; k < i; k++) all[k]!.visible = false
        onProgress((i / all.length) * 0.9)
        const w = own()
        if (w) { pixel(false); await w; updateCelFrame(this.camera, this.cam.refDepth); pixel(true) }
        await slice()
      }
    } finally {
      for (let k = 0; k < all.length; k++) all[k]!.visible = shown[k]!
      far.forEach((f, k) => { f.o.visible = farShown[k]! })
      pixel(false)
    }
    performance.mark('zone:warm-near-done')
    // A body fading in or out (a spawn, a death, stealth, a house's cut-away
    // front) is drawn see-through, and three gives a see-through material its
    // own program: compiled here, one kind of mesh at a time, not on the first
    // frame that fades someone (~0.15 s at 4× CPU, measured on the boot).
    const fades = async (own: Slice): Promise<void> => {
      const kinds = new Set<string>()
      // (A rig has a list of materials, its body's first: until #312 those were passed over, and every body that faded was compiled anew.)
      for (const o of everything) for (const m of [(o as Mesh).material].flat() as Array<ShaderMaterial | undefined>) {
        if (!m || m.transparent || !m.uniforms?.uOpacity) continue
        const key = ((o as SkinnedMesh).isSkinnedMesh ? 's' : (o as InstancedMesh).isInstancedMesh ? 'i' : 'm') + m.vertexShader.length + ':' + m.fragmentShader.length + Object.keys(m.defines ?? {}).join()
        if (kinds.has(key)) continue
        kinds.add(key)
        // A see-through copy, kept for the whole session (#190): three frees a program once no material uses it, and a
        // copy made and thrown away per visit meant re-deriving the same programs on every place entered (~0.4 s).
        if (SEE_VARIANTS.has(key)) continue
        const see = m.clone()
        see.transparent = true
        SEE_VARIANTS.set(key, see)
        const worn = (o as Mesh).material
        ;(o as Mesh).material = see
        try {
          for (const c of r.compile(o, this.camera, this.scene)) (r.properties.get(c) as { currentProgram?: { getUniforms(): unknown } }).currentProgram?.getUniforms()
        } finally {
          ;(o as Mesh).material = worn
        }
        await own()
      }
      await warmPrograms(r, keepers(), this.camera, this.scene, own)
      await warmXray(r, this.camera, own)
    }
    // On a weak device each program takes long to make (without a graphics chip these few are 3 to 5 s of the start, #315): there
    // the place comes up first, and they are made one a picture before its merge (`bakeLater`).
    if (deviceClass() === 'weak') this.fadesLater = fades
    else await fades(own)
    performance.mark('zone:warm-fade-done')
    // Programs compiled for things hidden until their moment (a chest's glow, a
    // ring) read their uniforms back here, one a slice, not on the frame that
    // first shows them; the read also waits for the GPU to finish the above.
    const gl = r.getContext()
    for (const p of r.info.programs ?? []) {
      p.getUniforms()
      await own()
    }
    gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, _px)
    onProgress(1)
    await slice()
    // What follows (the scene taking over, the HUD mounting) is a task of its own.
    await yieldToBrowser()
  }

  /**
   * Upload ALL the far scenery now, a slice at a time (#272): a scene that has no quiet "later" (the intro's film starts at a
   * tap and never stops) has it done under the loader instead of in its first seconds.
   */
  async warmFar(slice: Slice): Promise<void> {
    while (this.warmQueue.length) {
      this.warmStep(8, true)
      await slice()
    }
  }

  /**
   * Upload the far scenery in the background (#190): a few milliseconds of a frame, nearest first, each batch drawn into one
   * pixel exactly as `warmUp` does, then put back as it was. A piece the bake has since replaced is skipped. Called at the
   * top of the frame, before the cull sets what is shown.
   *
   * Our own milliseconds are not what it costs: a batch that took us 1 ms held the browser's GPU process for 20–60, and two a frame
   * for five seconds were frames of 100–300 ms through the first fight (#312, `PERF-LEDGER.md`). So while he plays it is one small
   * batch (`WARM_BYTES`), and the next only once the GPU says it has done with the last.
   */
  private warmFence: WebGLSync | null = null
  private warmStep(budgetMs = 3, force = false): void {
    const q = this.warmQueue
    if (!q.length || (!this.entered && !force)) return
    const r = getRenderer()
    const gl = r.getContext() as WebGL2RenderingContext
    const held = force || heroChoice.open || isGamePaused.value
    if (this.warmFence) {
      if (!force && gl.getSyncParameter(this.warmFence, gl.SYNC_STATUS) === gl.UNSIGNALED) return
      gl.deleteSync(this.warmFence)
      this.warmFence = null
    }
    const t0 = performance.now()
    const view = r.getViewport(_view)
    const test = r.getScissorTest()
    r.setScissorTest(true)
    r.setScissor(0, 0, 1, 1)
    r.setViewport(0, 0, 1, 1)
    const was: Array<[Object3D, boolean]> = []
    try {
      do {
        let bytes = 0
        let n = 0
        while (q.length && n < (held ? 8 : 3) && bytes < (held ? WARM_BYTES * 6 : WARM_BYTES)) {
          const o = q.shift()!
          if (!o.parent) continue
          was.push([o, o.visible])
          o.visible = true
          bytes += meshBytes(o as Mesh)
          n++
        }
        if (!was.length) continue
        // Everything else of the scene is hidden for the call, so the one pixel draws these and nothing more.
        const rest: Array<[Object3D, boolean]> = []
        this.scene.traverse((o) => { if (((o as Mesh).isMesh || (o as Points).isPoints || (o as Line).isLine) && !was.some(w => w[0] === o)) { rest.push([o, o.visible]); o.visible = false } })
        r.render(this.scene, this.camera)
        for (const [o, v] of rest) o.visible = v
        for (const [o, v] of was) o.visible = v
        was.length = 0
        if (!held) break
      } while (q.length && performance.now() - t0 < budgetMs)
      if (!force) { this.warmFence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); gl.flush() }
    } finally {
      for (const [o, v] of was) o.visible = v
      r.setScissorTest(test)
      r.setViewport(view)
    }
  }

  /**
   * Merge the still world into its few draws, once the place is showing (#190). Safe to call twice (the second is a no-op),
   * and nothing happens to a mode that has been disposed meanwhile. Sliced like the build; the merged programs are compiled
   * before the swap, and the cull list is made again from what the scene holds then.
   */
  /** The rest of the sculpted cast, to be fetched once this first level is up (#315-1). */
  private castLater: (() => Promise<unknown>) | null = null
  fetchCast (): Promise<unknown> {
    const go = this.castLater
    this.castLater = null
    return go?.() ?? Promise.resolve()
  }

  /** The hero has landed in the first level: the gnomes come first, then the rest of the level, then everybody else; sounds after them. */
  private fetchFigures (): void {
    const to = async (s: CastStep): Promise<void> => { if (hdModels()) await (await import('../gfx/sculpt/live')).loadCastTo(s, createPacer(() => CAST_STEP_MS)) }
    const level = to('gnomes').then(() => to('first')).catch(() => {}).then(() => { this.figuresIn = true })
    figuresComing('level', level)
    figuresComing('all', level.then(() => this.fetchCast()))
  }
  private fadesLater: ((own: Slice) => Promise<void>) | null = null
  async bakeLater(): Promise<void> {
    if (this.bakeStarted || !this.bakeOn || this.gone) return
    // The far half first: the merge is of the whole place, made once.
    if (this.late.size || this.lateKinds.size) { window.setTimeout(() => { void this.bakeLater() }, 500); return }
    this.bakeStarted = true
    // A few milliseconds a frame while he plays (15 % of a slow device's frame), more while a window holds the world (#312). Left meanwhile: thrown away.
    const pace = createPacer(() => heroChoice.open || isGamePaused.value || this.cb.menuOpen?.() ? 12 : 4, 0.15)
    const slice = (): void | Promise<void> => { if (this.gone) throw LEFT; return pace() }
    const fades = this.fadesLater
    this.fadesLater = null
    if (fades) try { await fades(async () => { await nextFrame(); if (this.gone) throw LEFT }) } catch (e) { if (e === LEFT) return; console.warn('[zone] programs for later', e) }
    // What lies off screen is hidden by the cull, and the bake leaves hidden meshes alone: until 2026-12-26 it merged only the tiles
    // in the picture at that moment, and the rest of the level was drawn piece by piece. (It picks its meshes before it first yields.)
    this.still.showAll()
    try { await this.baked.bake(this.scene, this.bakeTile, slice, async (root) => {
      try {
        const cam = this.camera
        const r = getRenderer()
        const pre = [...(root.children as Mesh[])]
        // One representative per material program is enough.
        const seen = new Set<unknown>()
        for (const mesh of pre) {
          const key = (mesh.material as Material).uuid
          if (seen.has(key)) continue
          seen.add(key)
          r.compile(mesh, cam, this.scene)
          await slice()
        }
      } catch { /* compiled on its first draw instead */ }
    }, !!this.setup.chase) } catch (e) { if (e !== LEFT) throw e }
    if (this.gone) { this.baked.dispose(); return }
    this.still = new StillCull()
    this.still.collect(this.scene)
    // The merged tiles are new buffers: the ones round the hero are drawn at once, the rest are uploaded like the far scenery.
    const h = this.sim.hero?.unit
    const merged = [...(this.baked.root.children as Mesh[])].map(o => ({ o, d: h ? distanceTo(o, h.x, h.z) : 0 })).sort((a, b) => a.d - b.d)
    this.warmQueue.push(...merged.map(m => m.o))
  }

  enter(): void {
    this.entered = true
    // The belt refilled to another count than the last visit ended with: said once, as the visit begins.
    const belt = this.sim.hero.potions
    if (this.setup.kind === 'zone' && hud.beltLast >= 0 && hud.beltLast !== belt && belt > 0) pushHud({ t: 'toast', key: 'toast.belt', params: { n: belt } })
    hud.beltLast = -1
    if (this.opening) this.fetchFigures()
    // The first level's late figures are built while a window holds the world (a frame lost there is not seen), then the bake.
    if (this.late.size) void this.drainWhileHeld()
    // The bake waits until the first frames are drawn, then runs in the background.
    window.setTimeout(() => { void this.bakeLater() }, 1200)
    // The bag lesson is the Hollows' own: never in a set piece staged on their node (the Undercroft, the siege, the film, the
    // descent, the chase, an invasion), where a teacher or a scene has the player's eye.
    const s = this.setup
    const setPiece = s.tutorial || s.undercroft || s.assault || s.celebrate || s.descent || s.invaded || s.chase
    if (s.kind === 'zone' && s.zone === 'hollows' && !setPiece && !profile.tips[BAG_TIP]) this.bagT = 0
    // The film's faint is over: the hero comes to on the ground and gets up (`stepWake`).
    if (introWake.pending) {
      introWake.pending = false
      if (this.setup.kind === 'zone' && this.setup.tutorial) this.startWake()
    }
    // The siege's buttons reach this scene while it is the live one.
    celebrateHud.active = !!(this.sim.celebrate || this.sim.descent)
    if (this.sim.celebrate) {
      celebrateActions.skip = () => skipCelebration(this.sim)
      this.syncCelebrate()
    }
    if (this.sim.descent) {
      celebrateActions.skip = () => skipDescent(this.sim)
      this.syncDescent()
    }
    underHud.active = !!this.sim.under
    if (this.sim.under) {
      // Dark before the first picture: the veil is on as the overlay comes up, never fading in over a lit hall.
      underHud.phase = 'corridor'
      underHud.dark = true
      underActions.ride = () => { if (boardCart(this.sim)) sfx('uiClick') }
      // The HOP button: the hop itself, or the answer to the hop lesson's stop.
      underActions.hop = () => { this.hopTap = true }
    }
    rideHud.active = !!this.sim.ride
    rideHud.canRide = false
    if (this.sim.ride) {
      rideActions.ride = () => { if (boardRide(this.sim)) sfx('uiClick') }
      rideActions.jump = () => { this.jumpTap = true }
    }
    chaseHud.active = !!this.sim.chase
    if (this.sim.chase) {
      chaseActions.skip = () => { if (skipChase(this.sim)) sfx('uiClick') }
      this.syncChase()
    }
    assaultHud.active = !!this.sim.assault
    if (this.sim.assault) {
      assaultActions.skipCut = () => skipPanorama(this.sim)
      assaultActions.skipSiege = () => skipAssault(this.sim)
      this.syncAssault()
    }
    siegeHud.active = !!this.sim.siege
    if (this.sim.siege) {
      siegeActions.build = id => this.siegeBuild(id)
      siegeActions.ready = () => this.siegeReady()
    }
    // (What later moments need is fetched as they near: `assets/loadPlan.ts`, `use/useLoadAhead.ts`.)
    // The gunslinger's scene has a cue cut to it: its hall is built before he rides in (#325).
    if (this.cameo) idleTask('music:cameo', () => prepareMusic('introFight'), 30)
    hud.phase = this.setup.kind === 'town' ? 'town' : 'play'
    this.syncHud(true)
  }

  // ─── Input ─────────────────────────────────────────────────────────────────

  private unitAtScreen(sx: number, sy: number, pad: number): Unit | undefined {
    // The ground point under a finger on a character's HEAD is behind the
    // character; try the feet and a point pulled toward the camera too.
    if (this.cam.screenToGround(sx, sy, ground)) {
      const u = this.sim.pick(-1, ground.x, ground.z, pad) ?? this.sim.pick(-1, ground.x, ground.z + 0.9, pad * 0.8)
      if (u) return u
    }
    return this.unitInBody(sx, sy)
  }

  /** How far outside a foe's drawn body a click (or a finger's tap) still counts as one on it, surface px. */
  static readonly BODY_SLACK_PX = { mouse: 6, touch: 14 } as const
  private readonly bodyA = { x: 0, y: 0 }
  private readonly bodyB = { x: 0, y: 0 }
  private readonly bodyC = { x: 0, y: 0 }

  /**
   * A foe (or someone to talk to) whose drawn body is under the point: a capsule from its feet to the top of its head, as wide as
   * it is on the screen, and a few pixels more (owner, 2026-12-15: players clicked an enemy and the hero walked instead). The
   * ground pick above misses a tall one's upper half, the dummy's head, a bandit's chest: the ground under them lies well behind
   * him. Tight on purpose: a drag that passes beside a foe still walks.
   */
  private unitInBody(sx: number, sy: number): Unit | undefined {
    const slack = this.input.device === 'touch' ? ZoneMode.BODY_SLACK_PX.touch : ZoneMode.BODY_SLACK_PX.mouse
    const a = this.bodyA
    const b = this.bodyB
    const c = this.bodyC
    let best: Unit | undefined
    let bd = Infinity
    for (const u of this.sim.units) {
      if (!u.alive || u.rank === 'hero' || (u.team !== 1 && u.rank !== 'npc') || outOfReach(u)) continue
      if (u.rank === 'npc' && this.sim.captives.some(p => p.unit === u.id && p.phase === 'caged')) continue
      if (!this.project(u.x, 0, u.z, a) || !this.project(u.x, u.h, u.z, b) || !this.project(u.x + u.r, u.h * 0.5, u.z, c)) continue
      // Its half-width on the screen: from its middle to a point its radius to the side.
      const mx = (a.x + b.x) / 2
      const my = (a.y + b.y) / 2
      const half = Math.hypot(c.x - mx, c.y - my)
      // How far the point is from the line feet-to-head, less that half-width.
      const vx = b.x - a.x
      const vy = b.y - a.y
      const len2 = vx * vx + vy * vy
      const t = len2 > 0 ? Math.max(0, Math.min(1, ((sx - a.x) * vx + (sy - a.y) * vy) / len2)) : 0
      const d = Math.hypot(sx - (a.x + vx * t), sy - (a.y + vy * t)) - half
      if (d <= slack && d < bd) { bd = d; best = u }
    }
    return best
  }

  /** Metres around an awake foe that still count as a tap on it (#playtest-weakspots round 2 #5: a click on a running foe
   *  landed beside him and became a walk). */
  static readonly FOE_TAP_SLACK = 0.9

  /** An awake foe near a tapped point, when no one is under it exactly: a tap that just missed a moving foe attacks him. */
  private foeNearScreen(sx: number, sy: number, pad: number): Unit | undefined {
    if (!this.cam.screenToGround(sx, sy, ground)) return undefined
    const p = pad + ZoneMode.FOE_TAP_SLACK
    const u = this.sim.pick(1, ground.x, ground.z, p) ?? this.sim.pick(1, ground.x, ground.z + 0.9, p)
    return u && u.awake ? u : undefined
  }

  /** The cart's steering from the pointer: a tap on the left or right of the cart, or a drag of a thumb's width to either side. */
  private steerCart(i: Input): void {
    const hu = this.sim.hero.unit
    for (const t of i.taps) {
      if (!this.cam.screenToGround(t.x, t.y, ground)) continue
      const dx = ground.x - hu.x
      if (Math.abs(dx) > 0.25 && cartLean(this.sim, dx)) sfx('uiClick')
    }
    if (i.held && i.dragging) {
      if (Number.isNaN(this.leanAnchor)) this.leanAnchor = i.ptrX0
      const d = i.ptrX - this.leanAnchor
      if (Math.abs(d) >= CART_DRAG_PX) {
        cartLean(this.sim, d)
        this.leanAnchor = i.ptrX
      }
    } else this.leanAnchor = Number.NaN
  }

  private handleInput(): void {
    const i = this.input
    const sim = this.sim
    const h = sim.hero
    // A won zone is still the hero's to walk (and to leave: the Leave button).
    const live = (!sim.ended || (sim.ended === 'victory' && this.setup.kind === 'zone' && !sim.leaving)) && h.unit.alive
    hud.device = i.device
    // A conversation holds the hero still: its own layer takes the taps and keys.
    if (this.talkOn) { setStick(sim, 0, 0); return }
    // Just after it: the tap or key that ended it is no order, but a thumb already on the stick walks (#playtest-weakspots round 2
    // #5: the first drag after a dialog was eaten).
    if (this.talkHold > 0) consumeEdges(i)
    // The besieged gate's panorama: the camera has the scene, nothing the player does counts.
    if (sim.assault?.phase === 'panorama' || sim.celebrate || sim.descent) { setStick(sim, 0, 0); return }
    // The breach: he walks into the cave by himself (`sim/assault.ts`); Pause still answers.
    if (sim.assault?.phase === 'breach') { if (i.pauseQueued) this.cb.onPause(); setStick(sim, 0, 0); return }

    if (i.pauseQueued) this.cb.onPause()
    if (i.panelQueued) this.cb.onPanel(i.panelQueued)
    if (!live) { setStick(sim, 0, 0); return }
    // The wagon chase (#260): aboard, a tap (or a click) on a bandit puts the bow on him; the scene moves the hero until the fight on foot.
    if (sim.chase && sim.chase.phase !== 'ground') { this.chaseInput(i); return }

    // The stick and the keys are screen-space: up on screen is −Z in the world.
    setStick(sim, i.moveX, -i.moveY)
    if (Math.hypot(i.moveX, i.moveY) > 0.3) coach.progress('move', 0.02)

    // On the cart a tap on one side of it, or a drag to one side, leans that way (the keys and the stick do too): the way to dodge for the mouse and the finger.
    const riding = !!sim.under?.cart.on
    if (riding) this.steerCart(i)
    else this.leanAnchor = Number.NaN
    // In the Hollows' cart he only rides: a tap or a drag walks nobody anywhere.
    const carried = riding || onRide(sim)

    const pad = i.device === 'touch' ? 0.7 : 0.35
    for (const t of carried ? [] : i.taps) {
      this.boardWalk = false
      const u = this.unitAtScreen(t.x, t.y, pad) ?? (sim.assault || sim.celebrate || sim.descent ? undefined : this.foeNearScreen(t.x, t.y, pad))
      // The hunter and his beast passing through: the hero answers, no order.
      if (u && tapCameo(sim, this.cameo, u)) continue
      // (The rebels and the archers at the besieged gate are scenery: a tap there is a tap on the ground.)
      if (u && !sim.assault && !sim.celebrate && !sim.descent && (u.team === 1 || u.rank === 'npc')) {
        orderAttack(sim, u.id)
        if (u.team === 1) { coach.use('target'); sfx('uiClick') }
      } else if (this.cam.screenToGround(t.x, t.y, ground)) {
        // The notice board under the finger (#85): walk up to it and read it.
        const board = this.boardSpot()
        if (board && Math.hypot(ground.x - board.x, ground.z - board.z) < 1.6) {
          orderMove(sim, board.ax, board.az)
          this.boardWalk = true
          sfx('uiClick')
          continue
        }
        // A chest under the finger is opened, not walked onto.
        if (!this.openAt(ground.x, ground.z, pad)) {
          orderMove(sim, ground.x, ground.z)
          this.markers.tapAt(ground.x, ground.z)
          coach.use('move')
        }
      }
    }

    // The drag line: from the hero to the pointer, snapping to an enemy.
    this.hoverId = 0
    if (carried) {
      // (Nothing to walk to or attack from the cart: its taps and drags are the lean, above.)
    } else if (i.held && i.dragging) {
      const u = this.unitAtScreen(i.ptrX, i.ptrY, pad + 0.25)
      if (u && u.team === 1) this.hoverId = u.id
      // A long drag over open ground steers him there as it goes.
      this.dragT -= 1 / 60
      if (!this.hoverId && this.dragT <= 0 && this.cam.screenToGround(i.ptrX, i.ptrY, ground)) {
        this.dragT = 0.18
        orderMove(sim, ground.x, ground.z)
      }
    } else if (i.hoverX >= 0 && i.device === 'mouse') {
      const u = this.unitAtScreen(i.hoverX, i.hoverY, 0.3)
      if (u && u.team === 1) this.hoverId = u.id
    }
    if (i.dropped && !carried) {
      const u = this.unitAtScreen(i.dropX, i.dropY, pad + 0.25)
      if (u && tapCameo(sim, this.cameo, u)) {
        // (The scene's pieces: the hero's answer, no order.)
      } else if (u && (u.team === 1 || u.rank === 'npc')) {
        orderAttack(sim, u.id)
        if (u.team === 1) { coach.use('target'); sfx('uiClick') }
      } else if (this.cam.screenToGround(i.dropX, i.dropY, ground)) {
        // A chest under the finger is opened, not walked onto.
        if (!this.openAt(ground.x, ground.z, pad)) {
          orderMove(sim, ground.x, ground.z)
          this.markers.tapAt(ground.x, ground.z)
          coach.use('move')
        }
      }
    }

    if (i.skillTap >= 0) {
      if (castSkill(sim, i.skillTap, null)) coach.use('skill')
    }
    if (i.aimDrop >= 0 && this.cam.screenToGround(i.aimDropX, i.aimDropY, ground)) {
      if (castSkill(sim, i.aimDrop, { x: ground.x, z: ground.z })) { coach.use('skill'); coach.use('aim') }
    }
    // On the cart the dodge key is a hop over what lies on the rails; the interact key climbs into the waiting cart.
    if (i.rollQueued || this.hopTap) { if (sim.under?.cart.on) cartHop(sim); else if (i.rollQueued && !onRide(sim)) rollHero(sim, h.stickX, h.stickZ) }
    this.hopTap = false
    // The Hollows' cart: the crate ahead is jumped by the interact key, the dodge key or the Jump button.
    if ((i.rollQueued || i.interactQueued || this.jumpTap) && canJump(sim) && jumpRide(sim)) { sfx('uiClick'); i.interactQueued = false }
    this.jumpTap = false
    if (i.interactQueued && sim.under?.cart.ready) { boardCart(sim); sfx('uiClick'); i.interactQueued = false }
    if (i.interactQueued && canRide(sim) && boardRide(sim)) { sfx('uiClick'); i.interactQueued = false }
    if (i.potionQueued && usePotion(sim)) coach.use('potion')
    if (i.manaPotionQueued && useManaPotion(sim)) { coach.use('mana'); markRevealUsed('mana') }
    if (i.elixirNextQueued) cycleElixir(sim)
    if (i.elixirQueued) useElixir(sim)
    if (i.targetQueued) cycleTarget(sim)
    if (i.leaveQueued && (leaveVisit(sim) || leaveLadder(sim))) sfx('uiOpen')
    if (i.findChestQueued && findChest(sim)) {
      // Where it is: a column of light over it, the crumbs run there, the camera leans.
      this.vfx.pillar(finder.x, finder.z, 0.6, 6, '#ffd84a', 1.6)
      this.vfx.ring(finder.x, finder.z, 0.3, 2.6, '#ffd84a', 0.8)
      sfx('uiOpen')
    }
    if (i.interactQueued) {
      const u = h.unit
      let best: Unit | undefined
      let bd = 4
      for (const n of sim.units) {
        if (n.rank !== 'npc' || !n.npc) continue
        // Not through a wall: in the same room, or either side of a doorway.
        if (this.plan.town && !townSim().townCanTalk(this.plan.town, u.x, u.z, n.x, n.z)) continue
        const d = Math.hypot(n.x - u.x, n.z - u.z)
        if (d < bd) { bd = d; best = n }
      }
      if (best) orderAttack(sim, best.id)
      else if (hud.interactBoard) this.cb.onInteract(BOARD)
      else {
        // No one to talk to: the chest in reach, if there is one; else an
        // outcrop to mine (#99).
        const c = nearChest(sim)
        const o = c ? undefined : nearOre(sim)
        if (c) orderOpen(sim, c.id)
        else if (o) orderMine(sim, o.id)
      }
    }
  }

  /** The town square's notice board (#85): where it stands and where one reads it from. */
  private boardAt: { x: number; z: number; ax: number; az: number } | null | undefined
  /** The hero was sent to the board: it opens when he gets there. */
  private boardWalk = false
  boardSpot(): { x: number; z: number; ax: number; az: number } | null {
    if (this.boardAt !== undefined) return this.boardAt
    const t = this.plan.town
    const b = t?.props.find(p => p.kind === 'board')
    if (!t || !b) return (this.boardAt = null)
    const spot = t.spots.find(s => s.kind === 'look' && s.prop === t.props.indexOf(b))
    return (this.boardAt = { x: b.x, z: b.z, ax: spot?.ax ?? b.x, az: spot?.az ?? b.z + 1.2 })
  }

  /** Open the chest at a tapped ground point. The point under a finger on a
   *  chest's lid is behind the chest, so a point nearer the camera counts too. */
  private openAt(x: number, z: number, pad: number): boolean {
    // A big chest's lid stands taller: a finger on it lands further behind (#playtest-weakspots round 2 #5: a stash chest above
    // the hero ignored taps).
    const c = pickChest(this.sim, x, z, pad) ?? pickChest(this.sim, x, z + 0.7, pad) ?? pickChest(this.sim, x, z + 1.4, pad)
    if (!c) {
      // An outcrop under the finger is mined, not walked onto (#99).
      const o = pickOre(this.sim, x, z, pad) ?? pickOre(this.sim, x, z + 0.7, pad)
      if (!o) return false
      if (orderMine(this.sim, o.id)) sfx('uiClick')
      return true
    }
    if (orderOpen(this.sim, c.id)) sfx('uiClick')
    return true
  }

  // ─── Events ────────────────────────────────────────────────────────────────

  private hitStop(sec: number): void {
    this.stop = Math.max(this.stop, sec)
  }

  /** A finisher (#EXT-10): half a second of slow motion once the freeze ends, and a burst of gold where it fell. */
  private finisher(x: number, z: number, coins: number): void {
    this.finT = 0
    this.vfx.coins(x, z, coins)
    sfx('coin', this.pan(x), 0.6)
  }

  private pan(x: number): number {
    return Math.max(-1, Math.min(1, (x - this.cam.target.x) / 9))
  }

  /**
   * A chest's finds, held back to be shown one after another (owner, 2026-12-14: the opening was "a very quick, very hard to read
   * click event"): the sim has handed everything over at once (the gold is his, the things are in the bag); the picture lets the
   * first find out `PAY_FIRST_S` after the lid is thrown back and each further one `PAY_GAP_S` later, each with its own sound,
   * its own burst and its own badge over the chest. The picture's clock (`time`); a scene torn down pays out nothing more (it was
   * only the show).
   */
  private payouts: Array<{ at: number; e: Extract<SimEvent, { t: 'loot' | 'pickup' }> }> = []
  private paySlot = new Map<number, number>()
  private holdPayout(e: Extract<SimEvent, { t: 'loot' | 'pickup' }>): void {
    const slot = this.paySlot.get(e.chest!) ?? 0
    this.paySlot.set(e.chest!, slot + 1)
    this.payouts.push({ at: this.time + PAY_FIRST_S + slot * PAY_GAP_S, e: { ...e, chest: undefined, slot } })
  }
  private readonly payDue: SimEvent[] = []
  private duePayouts(): SimEvent[] {
    const due = this.payDue
    due.length = 0
    if (!this.payouts.length) return due
    for (let k = 0; k < this.payouts.length; k++) {
      const q = this.payouts[k]!
      if (q.at > this.time) continue
      due.push(q.e)
      this.payouts.splice(k--, 1)
    }
    if (!this.payouts.length) this.paySlot.clear()
    return due
  }

  private drain(): void {
    const sim = this.sim
    const hero = sim.hero.unit
    const ev = sim.events
    // A chest's finds due now (`payouts`) come first, as events of their own.
    const due = this.duePayouts()
    for (let n = 0; n < due.length + ev.length; n++) {
      const e = n < due.length ? due[n]! : ev[n - due.length]!
      // Out of a chest: held back, and paid out one after another (the gold, then each thing), so each is seen for itself.
      if ((e.t === 'loot' || e.t === 'pickup') && e.chest !== undefined) { this.holdPayout(e); continue }
      this.props?.onEvent(e)
      this.siegeProps?.onEvent(e)
      this.assaultProps?.onEvent(e)
      this.chaseProps?.onEvent(e)
      this.underProps?.onEvent(e)
      this.descentProps?.onEvent(e)
      this.rideProps?.onEvent(e)
      this.tricksFx?.onEvent(e)
      if (e.t === 'trick' && (e.id === 'potHint' || e.id === 'leverHint' || e.id === 'galleryHint')) pushHud({ t: 'toast', key: e.id === 'potHint' ? 'tricks.pot' : e.id === 'leverHint' ? 'tricks.lever' : 'tricks.gallery' })
      this.rebelProps?.onEvent(e)
      this.statsBeat(e)
      switch (e.t) {
        case 'rebel':
          // The overseers still guard the gang: the hero is told once in a while.
          if (e.id === 'guarded') pushHud({ t: 'toast', key: 'rebels.toast.guarded' })
          else if (e.id === 'snap' && sim.rebels && sim.rebels.freed === 1) pushHud({ t: 'toast', key: 'rebels.toast.freed' })
          break
        case 'mimic':
          // The first mimic the hero meets opens the boards' mimic hunts (#225).
          if (e.id === 'wake') { meetMimic(); this.cam.addTrauma(TRAUMA_HEAVY); this.hitStop(HIT_STOP_BOSS * 0.6); this.cam.punchZoom(0.82, 0.1, 0.35) }
          break
        case 'chest':
          // The lid thrown back: the picture leans in a little, for as long as the finds come out.
          if (e.state === 'open' && !CAGE_ROLES.has(sim.chests.find(c => c.id === e.id)?.role ?? '')) this.cam.punchZoom(0.93, 0.18, 0.9)
          // The Goblin King's prisoners out (#269): the Frostwarden's class is found on the spot, to be learned from him here.
          if (e.state === 'open' && sim.chests.find(c => c.id === e.id)?.role === 'kingCage') raiseFlags(KING_CAGE_FLAGS)
          // The camp's teachers out: the beast caller among them teaches his rescuer in town from now on (no test asked).
          else if (e.state === 'open' && sim.camp && sim.chests.find(c => c.id === e.id)?.role === 'cage') raiseFlags(CAMP_CAGE_FLAGS)
          break
        case 'tusker':
          // His throne smashed by the boar's charge (#270): the hall shakes; the King's own howl is his bark.
          if (e.id === 'throne') { this.cam.addTrauma(TRAUMA_HEAVY); this.hitStop(HIT_STOP_HEAVY); break }
          if (e.id === 'lore' || e.id === 'ruin') { pushHud({ t: 'toast', key: e.id === 'lore' ? 'tusker.throne' : 'tusker.throneRuin' }); break }
          // The King's mount: the way to hurt him is shown once, and the crash gets its own line (#EXT-4).
          pushHud({ t: 'toast', key: e.id === 'beams' ? 'tusker.hint' : 'tusker.crash' })
          if (e.id === 'beams') { this.pillarPointT = 6; this.rotT = 0 }
          if (e.id === 'crash') { this.cam.addTrauma(TRAUMA_HEAVY); this.hitStop(HIT_STOP_HEAVY) }
          break
        case 'chase':
          if (e.id === 'reward') { this.cb.onChaseReward?.(); pushHud({ t: 'toast', key: 'chase.toast.reward', params: { gold: CHASE_REWARD } }) }
          else if (e.id === 'strike') { const w = sim.get(sim.chase?.wagon ?? 0); if (w) w.flinch = 1 }
          else if (e.id === 'muleDown') pushHud({ t: 'toast', key: 'chase.toast.mule' })
          break
        case 'assault':
          // The two news of the siege that get a line of their own.
          if (e.id === 'tower') pushHud({ t: 'toast', key: 'assault.toast.tower' })
          else if (e.id === 'breach') pushHud({ t: 'toast', key: 'assault.toast.breach' })
          else if (e.id === 'sally') pushHud({ t: 'toast', key: 'assault.toast.sally' })
          else if (e.id === 'held') pushHud({ t: 'toast', key: 'assault.toast.held' })
          break
        case 'hit': {
          const y = e.h * 0.6
          const from = sim.get(e.src)
          // A freed gnome fights beside him, but its blows are not his: one summed number now and then, no freeze, no shake (#playtest-weakspots #12).
          const gnome = !!from && from.team === 0 && from.kind === REBEL_KIND
          const mine = !gnome && (e.src === hero.id || from?.ownerId === hero.id)
          // The blow's way on the ground, from whoever dealt it: the impact is
          // thrown along it, and the body rocks (or falls) away from it.
          let bx = 0
          let bz = 0
          if (from && from.id !== e.tgt) {
            bx = e.x - from.x
            bz = e.z - from.z
            const l = Math.hypot(bx, bz)
            if (l > 1e-3) { bx /= l; bz /= l } else bx = bz = 0
          }
          const by = this.views.get(e.src)?.v
          const hit = sim.get(e.tgt)
          const r = hit?.r ?? 0.45
          this.vfx.impact({
            x: e.x - bx * r * 0.55, y, z: e.z - bz * r * 0.55, dx: bx, dz: bz, type: e.type, blow: blowOf(by), heavy: e.heavy,
            crit: e.crit, dot: e.dot, size: r, toHero: e.toHero, tgt: e.tgt, skill: e.skill && SKILL_BY_ID[e.skill] ? e.skill : undefined
          })
          if (!e.dot) {
            const on = this.views.get(e.tgt)?.v
            if (on) struck(on, bx || bz ? Math.atan2(bx, bz) : on.yaw + Math.PI, e.crit ? 1 : 0, '#ffd84a')
            if (by) by.fxHit = true
          }
          const kind: TextKind = e.toHero ? 'hurt' : e.crit ? 'crit' : 'normal'
          // Every blow the hero deals or takes is counted; the minions' own are not.
          // (A tick with no source on one of his allies is its own slow fade, a spirit's or a summon's: no number, it was a steady stream of 2s.)
          if (gnome) this.gnomeNum(e.tgt, e.amount, e.x, e.h + 0.3, e.z)
          else if (e.toHero || mine || (e.src === 0 && !(e.dot && hit && hit.team === 0))) pushHud({ t: 'num', x: e.x, y: e.h + 0.3, z: e.z, amount: e.amount, kind })
          // A tick of damage over time is a number and a small mark: no freeze, no shake.
          if (e.dot) break
          if (mine && e.skill && !e.toHero) this.tally.hit(e.skill, e.tgt, e.x, e.h, e.z, sim.time)
          if (e.toHero) {
            // #284: how hard it was decides his cry and how far his chest is thrown (`audio/hitCry.ts`); a blocked blow is no cry.
            const hard = isHardHit(e.amount, hero.s.maxHp, e.heavy && sim.get(e.src)?.rank === 'boss')
            const hv = this.views.get(e.tgt)?.v
            if (hv) hv.kick = flinchKick(hitStrength(e.amount, hero.s.maxHp, hard))
            pushHud({ t: 'hurt', strength: Math.min(1, e.amount / Math.max(1, hero.s.maxHp) * 4), cry: hero.alive, hard, from: from && from.id !== hero.id ? { x: from.x, z: from.z } : undefined })
            this.cam.addTrauma(e.heavy ? TRAUMA_HEAVY * 0.7 : TRAUMA_LIGHT)
            sfx('hurt', this.pan(e.x))
          } else if (mine) {
            const boss = sim.get(e.tgt)?.rank === 'boss'
            if (e.killed && boss) {
              // A boss's finishing blow: the long freeze, and the camera pushes in.
              this.hitStop(HIT_STOP_BOSS)
              this.cam.punchZoom(0.78, 0.12, 0.3)
              this.cam.addTrauma(TRAUMA_HEAVY)
              this.finisher(e.x, e.z, 18)
            } else if (e.killed && sim.time - this.finAt > 3 && lastOfPack(sim, hit)) {
              // The last foe of a fight (#EXT-10), in the tutorial and every zone, siege and arena alike: a freeze, half a second of slow motion and a burst of gold.
              this.finAt = sim.time
              this.hitStop(HIT_STOP_HEAVY)
              this.cam.addTrauma(TRAUMA_LIGHT * 1.6)
              this.finisher(e.x, e.z, 9)
            } else if (e.crit || e.heavy) {
              this.hitStop(HIT_STOP_HEAVY)
              // A crit shakes at half strength and only a few times per 5 s (#140).
              this.cam.addTrauma(e.crit ? critTrauma(this.critShakes, sim.time, TRAUMA_HEAVY) : TRAUMA_LIGHT * 1.6)
            } else {
              this.hitStop(HIT_STOP_LIGHT)
              this.cam.addTrauma(TRAUMA_LIGHT)
            }
            // It sounds like what landed: an edge, a weight or a point, and the element it carried.
            const blow = e.type === 'pierce' ? 'pierce' : blowOf(by)
            // A skill's hit sounds like its element landing (#101): the fireball's
            // explosion, ice shattering. Anything else carries its damage's element.
            const sk = e.skill && !e.dot ? SKILL_BY_ID[e.skill] : undefined
            const elem = sk ? skillElement(sk) : null
            // An elemental skill is its element alone: under a staff's blunt hit a
            // fireball sounded like a punch (#118). A crit still rings, softly.
            const spell = !!elem && elem !== 'physical' && elem !== 'command'
            if (!spell) sfx(e.crit ? 'crit' : e.heavy ? 'hitHeavy' : blow === 'blunt' ? 'hitBlunt' : blow === 'pierce' ? 'hitPierce' : 'hit', this.pan(e.x))
            else if (e.crit) sfx('crit', this.pan(e.x), 0.45)
            if (sk) sfx(IMPACT_SOUND[elem!], this.pan(e.x), spell ? 1 : 0.8)
            else {
              const elem = HIT_ELEMENT[e.type]
              if (elem) sfx(elem, this.pan(e.x), 0.45)
            }
          } else if (e.killed && sim.time - this.finAt > 3 && from?.team === 0 && lastOfPack(sim, hit)) {
            // The party's blow takes the last guard of a sally (or of any fight beside the hero): the same finisher.
            this.finAt = sim.time
            this.hitStop(HIT_STOP_HEAVY)
            this.cam.addTrauma(TRAUMA_LIGHT * 1.6)
            this.finisher(e.x, e.z, 9)
          }
          break
        }
        case 'miss':
          pushHud({ t: 'word', x: e.x, y: e.h + 0.3, z: e.z, key: 'combat.' + e.why, kind: 'status' })
          sfx(e.why === 'block' ? 'block' : e.why === 'guardBreak' ? 'hitHeavy' : 'dodge', this.pan(e.x))
          if (e.why === 'block') this.bruteLesson(e.tgt)
          break
        case 'heal':
          pushHud({ t: 'num', x: e.x, y: e.h + 0.3, z: e.z, amount: e.amount, kind: 'heal' })
          break
        case 'mana':
          pushHud({ t: 'num', x: e.x, y: e.h + 0.5, z: e.z, amount: e.amount, kind: 'mana' })
          break
        case 'status':
          pushHud({ t: 'word', x: e.x, y: e.h + 0.55, z: e.z, key: 'status.' + e.id, kind: 'status' })
          break
        case 'swing':
          if (sim.get(e.src)?.kind === 'mimic') { sfx('mimicChomp', this.pan(sim.get(e.src)?.x ?? 0)); break }
          // A boss's plain blow with a recorded sound of its own (#249).
          if (e.src !== hero.id && BOSS_SWING_SFX[sim.get(e.src)?.kind ?? ''] && playBossSfx(BOSS_SWING_SFX[sim.get(e.src)!.kind]!, this.pan(sim.get(e.src)?.x ?? 0))) break
          sfx(swingSound(e.style, e.heavy, this.views.get(e.src)?.v), this.pan(sim.get(e.src)?.x ?? 0), e.src === hero.id ? 1 : 0.55)
          break
        case 'cast': {
          if (e.skill === 'enemy:leap' && sim.get(e.src)?.kind === 'mimic') { sfx('mimicLeap', this.pan(e.x)); break }
          // A boss's attack with a recorded sound (#249): marked by its script, or by its def's ability.
          if (e.skill.startsWith('enemy:')) {
            const rec = e.sfx ?? BOSS_ABILITY_SFX[`${sim.get(e.src)?.kind}:${e.skill.slice(6)}`]
            if (rec && playBossSfx(rec, this.pan(e.x))) break
          }
          const def = SKILL_BY_ID[e.skill]
          // Each skill gathers in its element's own sound (#101).
          if (def) sfx(castSoundOf(def), this.pan(e.x))
          else sfx('telegraph', this.pan(e.x), 0.7)
          // The skill's colour gathers under the caster as the cast begins.
          if (def && e.src === hero.id) this.vfx.cast(def.id, e.x, e.z, hero.h, def.cast >= 0.4, hero)
          // The skill has been used, once and for all: its button never bounces for attention (`coach/skillNudge.ts`).
          if (def && e.src === hero.id) markTip(usedTip(def.id))
          break
        }
        case 'rout':
          // The boss is down: the hall's last foes run (`director.stepRout`), and the place counts as won.
          if (e.n > 0) pushHud({ t: 'toast', key: 'toast.rout' })
          break
        case 'fx':
          if (e.id === 'interact') {
            const npc = e.unit ? sim.get(e.unit)?.npc : undefined
            if (npc) this.cb.onInteract(npc)
            // One of the folk, walked up to: a wave and a bubble.
            else if (e.unit) townSimReady()?.townGreet(sim, e.unit)
            break
          }
          // The goblin rush's slam (#277): a shockwave over the grass, the screen shakes, the world in slow motion for a beat.
          if (e.id === 'rushSlam') {
            const r = e.r ?? 8
            this.vfx.ring(e.x, e.z, 0.6, r, '#ffe7a0', 0.55)
            this.vfx.ring(e.x, e.z, 0.3, r * 0.7, '#ffffff', 0.4, 0.1)
            this.vfx.ring(e.x, e.z, 1, r * 1.15, '#ffc24a', 0.8, 0.04)
            this.cam.addTrauma(TRAUMA_HEAVY)
            this.cam.punchZoom(0.86, 0.08, 0.5)
            this.hitStop(HIT_STOP_HEAVY)
            this.slowT = 0
            sfx('quake', this.pan(e.x))
            sfx('impactShock', this.pan(e.x))
            break
          }
          if (e.id === 'moleHereSay') { pushHud({ t: 'word', x: e.x, y: 1.6, z: e.z, key: 'under.here', kind: 'status' }); break }
          if (e.id === 'pitFall') { this.stepRow('raider-pit'); this.cam.addTrauma(TRAUMA_HEAVY * 0.35) }
          this.vfx.play(e, id => sim.get(id)?.h ?? 1.2, id => sim.get(id))
          if (e.id.startsWith('cameo:')) { this.cameoSound(e.id.slice(6), e.x, e.z); break }
          // A boss attack's recorded sound replaces the generic one of its effect (`-`: the attack's own sound covers it).
          if (e.sfx === QUIET || (e.sfx && playBossSfx(e.sfx, this.pan(e.x)))) { /* played, or kept quiet */ } else this.fxSound(e.id, e.x)
          if (e.id.startsWith('burst:') || e.id === 'slam' || e.id === 'quake' || e.id === 'blast' || e.id.startsWith('spat:')) this.cam.addTrauma(TRAUMA_HEAVY * (e.id === 'quake' || e.id.startsWith('spat:') ? 1 : 0.55))
          break
        case 'bossSfx':
          playBossSfx(e.id, this.pan(e.x))
          break
        case 'gorge':
          this.gorgeEvent(e)
          break
        // The Hollows' soft minutes (`sim/grace.ts`): when they began (the hero fell under 70 % of his health) and that they ran out (the fit test's rows).
        case 'grace':
          noteStep(e.id === 'begin' ? 'hollows-soft' : 'hollows-soft-end')
          break
        case 'trapCrack':
          this.armTrapLesson(e)
          break
        // The raiders are out: the hero, rolled back off the hatch, turns to them; the drake's shadow glides over once more.
        case 'trapSprung': {
          const hu = sim.hero.unit
          if (this.stretched && hu.alive && !hu.action) hu.facing = Math.atan2(e.x - hu.x, e.z - hu.z)
          if (this.stretched && this.sky) this.skyGlide = true
          break
        }
        // The shaman in the grass (`sim/shaman.ts`): out it leaps, the thorns shut the room; down it goes, they wither.
        case 'shaman': {
          const p = this.pan(e.x)
          if (e.id === 'leap') {
            sfx('mimicLeap', p, 0.9)
            sfx('alert', p, 0.7)
            this.vfx.burst(e.x, e.z, 1.6, 'leaf', '#8fce5a')
            this.cam.addTrauma(TRAUMA_HEAVY * 0.4)
            this.noteSurprise()
          } else if (e.id === 'land') {
            sfx('cartLand', p, 0.7)
            this.cam.addTrauma(TRAUMA_HEAVY * 0.6)
            this.slowT = 0
            pushHud({ t: 'toast', key: 'toast.bossJoins', params: { boss: 'enemy.' + SHAMAN_KIND } })
          } else {
            sfx('summon', p, 0.6)
            this.stepRow('shaman')
          }
          break
        }
        case 'tele':
          this.vfx.telegraph(e.tele, sim.get(e.tele.src ?? 0) ?? null, sim.time, e.tele.follow ? sim.get(e.tele.follow) ?? null : null)
          this.armDodgeLesson(e.tele)
          this.armBashLesson(e.tele)
          break
        case 'death': {
          const def = ENEMY_BY_ID[e.kind]
          const big = e.rank === 'boss' ? 2.4 : e.rank === 'elite' ? 1.5 : 1
          const u = sim.get(e.unit)
          // Beaten, not dead (#321): the one who kneels takes over the drawn body; the blow still lands with its weight.
          if (e.spared) {
            this.bossFell = { x: e.x, z: e.z }
            const w = this.views.get(e.unit)
            if (w) { this.views.delete(e.unit); this.views.set(e.spared, w) }
            this.vfx.ring(e.x, e.z, 0.4, 3.4, def?.color ?? '#ffffff', 0.6)
            // The speaker's painted face is fetched while he goes down: the talk opens with it.
            const face = PORTRAIT_ART.get((sim.spare?.quest === CHIEF_QUEST ? 'banditChief' : questOfNode(this.setup.zone ?? '')?.speaker) ?? '')
            if (face && typeof Image !== 'undefined') new Image().src = face
            this.crowd?.react(e.x, e.z)
            sfx('deathBig', this.pan(e.x))
            break
          }
          if (e.team === 1) {
            // Where the place's own boss fell (its finale), for the way out's light: not a side pocket's mini-boss far off (owner: the
            // light rose nowhere near the fight).
            if (e.rank === 'boss' && (!u || !!sim.groups.find(g => g.id === u.group)?.finale || !this.bossFell)) this.bossFell = { x: e.x, z: e.z }
            this.vfx.death(e.x, e.z, u?.h ?? 1.2, def?.color ?? '#ffffff', big)
            this.crowd?.react(e.x, e.z)
            sfx(e.rank === 'boss' ? 'deathBig' : 'death', this.pan(e.x))
          } else if (e.rank === 'hero') {
            this.vfx.death(e.x, e.z, 1.4, '#ff5a5a', 1.6)
            sfx('deathBig')
          } else this.vfx.poof(e.x, e.z, MINIONS[e.kind]?.color ?? (ENEMY_BY_ID[e.kind] && e.team === 0 ? SPIRIT_COLOR : '#ffffff'), 0.8)
          break
        }
        case 'spawn': {
          const u = sim.get(e.unit)
          if (u) this.addView(u)
          break
        }
        case 'wall':
          this.walls.set(e.cells, sim.grid.w, e.on, e.fx)
          if (e.on && !ARENA_PROPS.has(e.fx)) { sfx('quake'); this.cam.addTrauma(TRAUMA_LIGHT * 1.5) }
          break
        case 'loot':
          if (e.gold > 0) {
            this.vfx.coins(e.x, e.z, Math.ceil(e.gold / 10))
            // Out of a chest: on its reward badge, the coin beside the number, and the coins fly to the purse. Elsewhere the number, as before.
            if (e.slot !== undefined) {
              pushHud({ t: 'reward', x: e.x, y: CHEST_BADGE_Y, z: e.z, icon: 'coin', amount: e.gold, slot: e.slot })
              pushHud({ t: 'coins', x: e.x, y: 0.9, z: e.z, n: Math.min(12, Math.ceil(e.gold / 10)) })
              this.vfx.ring(e.x, e.z, 0.2, 1.6, '#ffd84a', 0.4)
            } else pushHud({ t: 'num', x: e.x, y: 1.2, z: e.z, amount: e.gold, kind: 'gold' })
            sfx('coin', this.pan(e.x))
          }
          // The first chest's blade (#277): on at once, the hero's look changes, and the toast says by how much he hits harder.
          if (e.item === FIRST_BLADE && this.takeFirstBlade(e.x, e.z)) break
          // The den's hat (owner, 2026-12-12): on at once in the first level, like the blade.
          if (e.item === FIRST_HAT && this.tutorialLevel && this.takeFirstHat(e.x, e.z)) break
          if (e.item) {
            // A find is an event: a beam in its tier's colour, a fanfare by tier,
            // and its icon flying from the drop to the bag (`FloatLayer`).
            const tier = ITEM_BY_ID[e.item]?.tier ?? 1
            pushHud({ t: 'toast', key: 'toast.item', params: { item: 'item.' + e.item + '.name' }, icon: e.item, at: { x: e.x, y: 0.9, z: e.z } })
            this.vfx.lootBeam(e.x, e.z, tier)
            // Better than this place usually pays (an uncommon thing on the Sunford Plains; owner, 2026-12-14): the big fanfare
            // whatever its tier, a second beam, a flash of gold and the picture leaning in for a moment.
            const better = betterFind(sim.zone, e.item)
            if (better) {
              this.vfx.lootBeam(e.x, e.z, Math.max(4, tier))
              this.vfx.ring(e.x, e.z, 0.3, 4.2, '#ffe9a8', 0.7)
              pushHud({ t: 'flash', color: '#ffe9a8', strength: 0.35 })
              this.cam.punchZoom(0.9, 0.16, 0.6)
            }
            sfx(tier >= 6 ? 'lootLegend' : tier >= 4 || better ? 'lootEpic' : tier >= 3 ? 'lootRare' : 'loot', this.pan(e.x))
          }
          break
        case 'purse':
          this.surprises?.taken(e.x, e.z)
          // A purse lying on the road: its coins pop up, a number floats, and they fly to the coins badge.
          this.vfx.coins(e.x, e.z, Math.ceil(e.gold / 10))
          pushHud({ t: 'num', x: e.x, y: 1.2, z: e.z, amount: e.gold, kind: 'gold' })
          pushHud({ t: 'coins', x: e.x, y: 0.7, z: e.z, n: Math.ceil(e.gold / 10) })
          sfx('coin', this.pan(e.x))
          break
        case 'xp':
          break
        case 'levelUp':
          this.vfx.levelUp(hero.x, hero.z, this.views.get(hero.id)?.v.rig.root.position)
          // What the bars still show (the mirror is written later this frame): they fill up from there (`LevelUpMoment.vue`).
          hud.rise = { id: (hud.rise?.id ?? 0) + 1, level: e.level, hp01: hud.hp / Math.max(1, hud.maxHp), mana01: hud.mana / Math.max(1, hud.maxMana) }
          pushHud({ t: 'flash', color: '#ffe9a8', strength: 0.35 })
          // The picture leans in a moment: the hero's moment.
          this.cam.punchZoom(0.9, 0.18, 0.5)
          this.cam.addTrauma(0.18)
          sfx('levelUp')
          // A second of slow motion — unless a boss has the stage, or the visit is over.
          if (this.beat <= 0 && !this.talkOn && !sim.ended) this.slowT = 0
          break
        case 'awake':
          sfx(e.boss && ENEMY_BY_ID[e.boss]?.rank === 'boss' ? 'bossIntro' : 'alert')
          if (e.boss && ENEMY_BY_ID[e.boss]?.rank === 'boss') { this.beat = 2; this.slowT = SLOW_MO }
          if (e.boss && ENEMY_BY_ID[e.boss]?.rank === 'boss') pushHud({ t: 'toast', key: 'toast.boss', params: { boss: foeKey(sim.invaded, e.boss) } })
          break
        case 'groupDone':
          break
        case 'wave': {
          // The announcer's moment (#117): the wave's number big over the sand,
          // and the next prize the ladder holds.
          const next = nextMilestone(id => profile.inv.items.includes(id) || sim.hero.items.includes(id))
          hud.arenaBanner = { id: (hud.arenaBanner?.id ?? 0) + 1, kind: 'wave', n: e.n, flavor: waveKind(e.n), item: next?.item ?? '', at: next?.wave ?? 0, need: next && !prizeOpen(next, sim.level) ? next.level : 0 }
          sfx('arenaCall')
          this.crowd?.stir()
          break
        }
        case 'herb':
          this.herbThought()
          break
        case 'pylonsDown':
          // An invaded zone's last pylon (afterplay §3): its hoard spills out.
          pushHud({ t: 'toast', key: 'invasion.pylonsDown' })
          this.cam.addTrauma(TRAUMA_LIGHT)
          break
        case 'milestone':
          // A milestone falls: the crowd roars, the mythic is in the sand.
          hud.arenaBanner = { id: (hud.arenaBanner?.id ?? 0) + 1, kind: e.fresh ? 'prize' : 'milestone', n: e.wave, flavor: 'plain', item: e.item, at: e.wave }
          this.crowd?.cheer(sim.hero.unit.x, sim.hero.unit.z, true)
          sfx('crowdRoar')
          break
        case 'bark':
          // The first cry from the cages: the view cuts to them, so the player sees where the goal is (`helpShot`). It is said
          // there, in the picture with the other two (`beginHelpScene`; #297: said before the cut, its bubble was over a teacher
          // off screen, and with the sound off the cut came with no word of why).
          if (!this.helpShown && e.key === HELP_CALLS[0]!.key) { this.helpShown = true; this.helpOwed = true; this.stepRow('cagepan'); break }
          sayBark(e.unit, e.key, e.key === UNDER_LINES.barrel.key ? BARREL_SHOUT_MS : undefined)
          if (e.key === CAMP_THANKS) this.campNudge.thanked = true
          break
        case 'bossPhase': {
          const u = sim.get(e.unit)
          if (u) { this.vfx.slam(u.x, u.z, 5, ENEMY_BY_ID[u.kind]?.color ?? '#ff5a5a'); const w = this.views.get(u.id); if (w) squash(w.v, 0.3) }
          this.cam.addTrauma(TRAUMA_HEAVY)
          // The boss's own recorded roar (#249), else the generic one.
          { const rec = bossPhaseSfx(u?.boss?.script, e.phase); if (rec !== QUIET && !(rec && playBossSfx(rec, this.pan(u?.x ?? 0)))) sfx('roar') }
          this.beat = 1.5
          this.slowT = SLOW_MO
          // Said, not only shown (#playtest-weakspots #2): a boss that leaps into the fight (the King off his boar) is named, and a
          // boss turning fiercer says which phase it is in.
          if (u && u.rank === 'boss') pushHud({ t: 'toast', key: e.phase <= 1 ? 'toast.bossJoins' : 'toast.bossPhase', params: { boss: foeKey(sim.invaded, u.kind), n: e.phase } })
          break
        }
        case 'overheat':
          if (e.on) { sfx('overheat'); pushHud({ t: 'word', x: hero.x, y: hero.h + 0.6, z: hero.z, key: 'status.overheat', kind: 'status' }) }
          break
        case 'denied':
          sfx('denied')
          if (e.slot !== undefined) { hud.deniedSlot = e.slot; hud.deniedN++ }
          // Nobody to cast it at: said, not only shaken (owner, 2026-12-15: the deny sound and the wiggle "does not explain why
          // nothing happens"). Not once per press of a hammered key.
          if (e.why === 'target' && sim.time - this.noFoeSaidT > NO_FOE_SAY_S) {
            this.noFoeSaidT = sim.time
            pushHud({ t: 'word', x: hero.x, y: hero.h + 0.5, z: hero.z, key: 'hud.noFoes', kind: 'status', to: 'right' })
          }
          break
        case 'potion':
          sfx('potion')
          break
        case 'victory':
          // The map opens next: its art decoded before it does.
          for (const u of mapImages()) prefetchNow(u)
          this.chestOpen = 0.001
          this.chiefPays()
          if (this.chest) this.chest.root.visible = true
          pushHud({ t: 'flash', color: '#ffffff', strength: 0.35 })
          break
        case 'defeat':
          this.cam.addTrauma(TRAUMA_HEAVY)
          // A fallen hero starts the next visit at the designed difficulty (#124).
          if (!sim.hero.unit.alive) { setSessionPressure(0); setSessionRampPool(0) }
          break
        case 'pressure':
          setSessionPressure(graceBonus(sim))
          pushHud({ t: 'toast', key: e.up ? 'toast.pressureUp' : 'toast.pressureDown', params: { skulls: '\u2620'.repeat(e.pips) } })
          break
        case 'caravan':
          // The escort's word on its cart (#85): only the moments that matter.
          if (e.phase === 'waiting') pushHud({ t: 'toast', key: 'escort.waiting' })
          else if (e.phase === 'arrived') { pushHud({ t: 'toast', key: 'escort.arrived' }); sfx('levelUp') }
          else if (e.phase === 'lost') { pushHud({ t: 'toast', key: 'escort.lost' }); this.vfx.death(e.x, e.z, 1.6, '#c8a070', 1.4); sfx('deathBig') }
          break
      }
    }
    ev.length = 0
    this.flushGnomeNums(false)
    const struckNow = this.tally.due(sim.time)
    if (struckNow) pushHud({ t: 'tally', ...struckNow })
  }

  /**
   * The shield brute's lesson (#playtest-weakspots #7), once per save: three of the hero's blows stopped by its shield in a row, and he
   * is told how through (keep hitting and the guard breaks, strike from behind, or stun it).
   */
  private bruteBlocks = 0
  /** Chests opened this visit (the play stats' `chest1`, `chest2` …). */
  private chestsOpened = 0
  /**
   * The play stats' beats (#Event-Analysis, `playStats.noteStep`): what the player got to in the story's first scenes, sent
   * when it happens. Only the scenes in `STEP_SCENES` send them, each beat once a session.
   */
  private statsBeat(e: SimEvent): void {
    switch (e.t) {
      case 'groupDone': if (this.tutorialLevel) this.packBeats(); else noteStep(`pack${e.done}`); break
      // The archer at his post: his row as he falls (a side pack ends without a `groupDone`).
      case 'death': {
        if (!this.tutorialLevel || e.team !== 1) break
        const g = this.sim.sideGroups.find(q => q.post && !q.gorge && q.members.includes(e.unit))
        if (!g || this.beatGroups.has(g.id) || g.members.some(id => id !== e.unit && this.sim.get(id)?.alive)) break
        this.beatGroups.add(g.id)
        this.stepRow('archer')
        break
      }
      case 'chest': {
        if (e.state !== 'open') break
        const role = this.sim.chests.find(c => c.id === e.id)?.role
        if (this.tutorialLevel && (role === 'tutorial' || role === 'cage')) { this.stepRow(role === 'tutorial' ? 'chest' : 'cage'); break }
        // The sleeping bear's golden chest (owner, 2026-12-16): its ring.
        if (role === 'bear') this.stepRow('bear-ring')
        if (role === 'stash') this.stepRow('stash')
        if (this.chestsOpened < 6) noteStep(`chest${++this.chestsOpened}`)
        break
      }
      case 'plate': if (e.solved) noteStep('rune'); break
      case 'cageKey': noteStep(e.gate ? 'gate-key' : 'cage-key'); break
      case 'awake': this.noteSurprise(); if (e.boss) this.kingDex(e.boss); if (e.boss && ENEMY_BY_ID[e.boss]?.rank === 'boss') noteStep(`boss-${e.boss}`); break
      case 'levelUp': noteStep(`level${e.level}`); break
      case 'victory': this.stepRow('won'); break
      case 'defeat': noteStep('lost'); if (this.tutorialLevel) this.stepRow(`down-${this.downAt()}`); break
      case 'under': if (e.id === 'brazier' || e.id === 'cartStart' || e.id === 'cartEnd' || e.id === 'warden' || e.id === 'won') noteStep(`under-${e.id}`); break
      case 'assault': if (e.id === 'tower' || e.id === 'breach' || e.id === 'sally') noteStep(`${e.id}${e.id === 'tower' ? e.n : ''}`); break
      case 'ride': if (e.id === 'leap' || e.id === 'clear') noteStep(`ride-${e.id}`); break
      case 'trapSprung': noteStep('trap'); this.noteSurprise(); break
      // The optional bear (owner, 2026-12-16; `sim/bear.ts`): who sees her, who goes to her, who wakes her, who kills her cub and her.
      case 'bear': {
        this.stepRow(e.id === 'wake' ? 'bear-fight' : e.id === 'rage' ? 'bear-cub' : `bear-${e.id}`)
        // (Her roar is the fx's own sound: `bear.ts` lets it out at her rage, here at her waking.)
        if (e.id === 'wake' || e.id === 'rage') {
          this.cam.addTrauma(e.id === 'rage' ? TRAUMA_HEAVY * 0.6 : TRAUMA_HEAVY * 0.35)
          if (e.id === 'wake') this.sim.emit({ t: 'fx', id: 'roar', x: e.x, z: e.z, r: 5, color: '#c9a070' })
        }
        break
      }
      // The gnomes at their ore across the river (#294; `sim/gnomeMine.ts`): who sees them, who crosses, who fights the overseer, who
      // frees them, who picks up what they leave.
      case 'gnomes': if (e.id !== 'spent') this.stepRow(`gnomes-${e.id}`); break
      // The wolves after the raiders (owner, 2026-12-07): a snarl from the trees on their side, then the leap.
      case 'pounce': {
        const p = this.pan(e.x)
        if (e.id === 'snarl') sfx('wolfSnarl', p)
        else if (e.id === 'leap') { sfx('cameoLeap', p, 0.5); this.noteSurprise(); this.stepRow('wolfScare') }
        break
      }
      case 'mimic': if (e.id === 'wake') noteStep('mimic'); break
      // The chest thief (the classic first level's rush only): up with the chest, darting away when cornered.
      case 'thief':
        if (e.id === 'grab') { sfx('chest', this.pan(e.x), 0.8); this.noteSurprise(); this.stepRow('thief') } else sfx('dodge', this.pan(e.x), 0.6)
        break
      case 'bark': if (this.stretched && e.key === DYING_LINE) this.stepRow('guard'); break
    }
  }
  /**
   * The first flower he ever picks (owner, 2026-12-13): a thought said aloud, in the line queue like every monologue, so the
   * player learns what herbs are for. Once a save; a save that already carries herbs picked its first long ago and hears nothing.
   */
  private herbThought(): void {
    if (profile.tips[HERB_THOUGHT_TIP]) return
    const first = !Object.keys(profile.inv.herbs).length
    markTip(HERB_THOUGHT_TIP)
    this.herbOwed = first
  }
  /** The thought is owed: it waits for the "Picked: …" toast to go (a bubble steps back under a toast, so the line would be heard and not read). */
  private herbOwed = false
  private stepHerbThought(): void {
    if (!this.herbOwed || hud.toastUp || this.talkOn) return
    this.herbOwed = false
    if (this.sim.hero.unit.alive) sayBark(this.sim.hero.unit.id, HERB_LINE)
  }
  private bruteLesson(tgt: number): void {
    if (profile.tips[BRUTE_TIP]) return
    const u = this.sim.get(tgt)
    if (!u || u.kind !== 'shieldBrute') return
    this.bruteBlocks++
    if (this.bruteBlocks < BRUTE_LESSON_AT) return
    markTip(BRUTE_TIP)
    pushHud({ t: 'toast', key: 'combat.bruteTip' })
  }

  /** The freed gnomes' blows on one foe, summed until `GNOME_NUM_S` has passed since the first: one number for the lot. */
  /** How many each of his attacks struck (#322). */
  private readonly tally = new HitTally()
  private gnomeNums = new Map<number, { amount: number; t: number; x: number; y: number; z: number }>()
  private gnomeNum(tgt: number, amount: number, x: number, y: number, z: number): void {
    const n = this.gnomeNums.get(tgt)
    if (n) { n.amount += amount; n.x = x; n.y = y; n.z = z; return }
    this.gnomeNums.set(tgt, { amount, t: this.sim.time, x, y, z })
  }
  private flushGnomeNums(all: boolean): void {
    if (!this.gnomeNums.size) return
    for (const [k, n] of this.gnomeNums) {
      if (!all && this.sim.time - n.t < GNOME_NUM_S) continue
      pushHud({ t: 'num', x: n.x, y: n.y, z: n.z, amount: Math.round(n.amount), kind: 'normal' })
      this.gnomeNums.delete(k)
    }
  }

  /**
   * The cameo's own sounds (#210): distinct, but under the player's fight (each recipe is trimmed in `synth.ts`, and here
   * they are played at part gain, a little muffled, and fainter the further the hero is from them).
   */
  private cameoSound(id: string, x: number, z: number): void {
    const name = CAMEO_SOUND[id]
    const h = this.sim.hero.unit
    const far = Math.max(0.3, Math.min(1, 1 - (Math.hypot(x - h.x, z - h.z) - 10) / 24))
    if (name) sfx(name[0], this.pan(x), name[1] * far, 0.12)
    // The superhero landing: a small shake (the player's own blows shake harder); a touch of one as the fire starts and as
    // the tail cracks on the shield, so those blows land too.
    if (id === 'land') this.cam.addTrauma(TRAUMA_LIGHT * 1.2 * far)
    else if (id === 'breath' || id === 'lash') this.cam.addTrauma(TRAUMA_LIGHT * 0.5 * far)
  }

  private fxSound(id: string, x: number): void {
    const p = this.pan(x)
    if (id.startsWith('burst:')) {
      const k = id.slice(6)
      sfx(k === 'flask' || k === 'venom' ? 'poison' : k === 'icicle' || k === 'geyser' ? 'ice' : k === 'curse' ? 'shadow' : k === 'roots' ? 'quake' : 'explode', p)
    } else if (id === 'slam' || id === 'quake' || id === 'spike') sfx('quake', p)
    else if (id === 'blink' || id === 'rewind') sfx('teleport', p)
    else if (id === 'summon' || id === 'deploy') sfx('summon', p)
    else if (id === 'heal') sfx('heal', p)
    else if (id === 'roar') sfx('roar', p)
    else if (id === 'beam') sfx('beam', p)
    else if (id === 'breath') sfx('fire', p)
    else if (id === 'cleave' || id === 'dash') sfx('swingHeavy', p, 0.8)
    else if (id === 'shield' || id === 'bastion' || id === 'buff' || id === 'fatalSave') sfx('shieldUp', p)
    else if (id === 'chest') sfx('chest', p)
    else if (id === 'swordFall' || id === 'swordBounce' || id === 'wolfDie') sfx(id, p)
    else if (id === 'impact:arrow') sfx('hitPierce', p, 0.45)
    else if (id === 'pitLeap') sfx('cameoLeap', p, 0.6)
    else if (id === 'pitFall') sfx('cartLand', p, 0.85)
  }

  // ─── The step ──────────────────────────────────────────────────────────────

  update(dt: number, first: boolean): void {
    // Before anything reads (and drains) this frame's input.
    if (first) this.notePlay()
    this.actedNow = first && this.playerActed()
    // A lesson that stops the world stops the cameo and its music with it (they go on together after).
    if (cameoPlaying(this.cameo)) {
      holdSceneCue(this.potionStop || this.dodgeStop || this.bashStop || this.prepStop)
      // Stopped, its clock does not run either.
      if (this.potionStop || this.dodgeStop || this.bashStop || this.prepStop) this.cameoWall = performance.now()
    }
    if (this.potionStop) { this.holdForPotion(first); return }
    // The dodge lesson does not stop the world: it slows it (below), and only the roll is taken.
    if (this.dodgeStop) this.holdForDodge(first)
    if (this.hopStop) { this.holdForHop(first, dt); return }
    // The cart's hop lesson (#playtest-weakspots #6): once per save, just short of the first barrel in his lane.
    if (this.sim.under && !this.hopDone && !profile.tips[HOP_TIP] && hopLessonDue(this.sim)) {
      this.hopStop = true
      this.hopHeld = 0
      underHud.hopStop = true
      return
    }
    if (this.bashStop) { this.holdForBash(first, dt); return }
    // Before the Goblin King (#273): out of the cart at the top, the world stops for the points and the gear.
    if (this.prepStop) { this.holdForPrep(first); return }
    if (this.kingPrepDue()) {
      this.prepStop = true
      hud.prepStop = true
      markTip(KING_PREP_TIP)
      noteStep('lesson-kingPrep')
      return
    }
    // The owed cut to the cages: once the dummy is down and no lesson or talk is on, and no fight is on the hero or about to be
    // (a sleeping pack he has all but walked into counts), for two seconds after the last one ended. Queued, never dropped.
    this.peaceT = heroInTrouble(this.sim) ? 0 : this.peaceT + dt
    // (Nor over the drake's pass: the view stays on the sky while it crosses.)
    // (And for the hero's own "is somebody screaming?" to be said: its bubble is over him, who is not in the shot.)
    if (this.helpOwed && !this.dodgeStop && !(this.dummy && !profile.tips.dummy) && !this.talkOn && !this.sim.ended && this.peaceT >= TROUBLE_PEACE_S && !this.sky?.flying &&
      hud.barkKey !== HELP_MONOLOG && !barkQueued(HELP_MONOLOG)) {
      this.helpOwed = false
      this.helpShotT = 0
      this.restForShot()
      this.beginHelpScene()
      // What the shot shows (the cage, the teachers, the Chief's camp) is among the late figures, built a step at a time since the
      // level began (`pumpLate`): whoever is still owed is built now, under the cut, so nobody is missing in the picture.
      while (this.late.size && this.buildLate(true));
      this.cam.snap()
    }
    // (The road teacher also waits out the gunslinger's scene, which comes after the same pack.)
    this.sim.cutAway = this.helpOwed || this.helpShotT >= 0 || this.helpBackT > 0 || cameoPlaying(this.cameo)
    // The cut to the cages and the way back: nobody fights or walks while the view is away from the fight.
    if (this.helpShotT >= 0 || this.helpBackT > 0) {
      if (this.helpShotT < 0) { this.helpBackT -= dt; if (this.helpBackT <= 0) this.endHelpScene() }
      this.holdForShot(first)
      return
    }
    // The drake's strafe over the waking wolves (owner's batch of 2026-12-05): the fight holds while the view is on it.
    if (this.wolfGroup >= 0 && this.sky && !this.sim.ended && this.sim.groups[this.wolfGroup]?.awake) this.beginStrafe()
    if (this.strafeT >= 0 || this.strafeBackT > 0) {
      if (this.strafeT >= 0) this.stepStrafe(dt)
      else this.strafeBackT -= dt
      this.holdForShot(first)
      return
    }
    if (this.wakeT >= 0) this.stepWake(dt)
    else if (this.rushFirst) this.stepRushFirst(dt)
    if (this.bagT >= 0) this.stepBagLesson(dt)
    else this.stepMonologue(dt)
    this.stepHerbThought()
    this.stepWeaponyHint(dt)
    if (this.maraT >= 0) this.stepMaraCall(dt)
    if (first && this.wakeT < 0 && !this.dodgeStop) this.handleInput()
    if (this.talkOn) this.holdTalk()
    else if (this.talkHold > 0) this.talkHold -= dt
    // Hit-stop: the world all but freezes, for attacker and victim alike.
    let simDt = dt
    if (this.stop > 0) {
      this.stop -= dt
      simDt = dt * HIT_STOP_SCALE
    } else {
      let sc = 1
      if (this.slowT < SLOW_MO) sc = slowMoScale(this.slowT)
      if (this.finT < FINISHER_S) { sc = Math.min(sc, finisherScale(this.finT)); this.finT += dt }
      // The Hollows' cart: half speed while the dynamite crate is in sight.
      sc = Math.min(sc, rideTimeScale(this.sim))
      // The dodge lesson's slow motion, and its ease back up once it is over.
      if (this.dodgeStop) { sc = Math.min(sc, dodgeSlowIn(this.dodgeSlowT)); this.dodgeSlowT += dt } else if (this.dodgeOutT < DODGE_SLOW_OUT_S) { sc = Math.min(sc, dodgeSlowOut(this.dodgeOutT)); this.dodgeOutT += dt }
      simDt = dt * sc
    }
    if (this.slowT < SLOW_MO) this.slowT += dt
    if (this.beat > 0) this.beat -= dt
    stepSim(this.sim, this.plan, simDt)
    // The opening fight's helping hands (`coach/tutorialAid.ts`).
    if (this.setup.kind === 'zone' && this.setup.tutorial) {
      stepMercy(this.sim, simDt)
      if (potionStopDue(this.sim)) { this.potionStop = true; hud.potionStop = true; noteStep('lesson-potion') }
    }
    // The tutorial level softens the blows while the hero runs, misses or cancels his own swings.
    if (this.tutorialLevel) stepRelief(this.sim, simDt)
    // The dodge lesson: half a second into the first boss charge the world stops (`beginDodgeStop`).
    if (this.dodgeT >= 0) {
      this.dodgeT -= simDt
      if (this.dodgeT <= 0) this.beginDodgeStop()
    }
    if (this.trapT >= 0) {
      this.trapT -= simDt
      if (this.trapT <= 0) this.beginTrapStop()
    }
    if (this.tutorialLevel) {
      const held = this.talkOn || !!this.cb.menuOpen?.() || heroChoice.open || this.dodgeStop
      for (const r of stepFightRows(this.fightRows, this.sim, this.plan, dt, this.actedNow, held)) this.stepRow(r)
    }
    // Nobody rolled and the danger has landed (the hatch gave way, the charge struck or broke off): the lesson ends with it.
    if (this.dodgeStop && this.dodgeMissed()) this.endDodge(false)
    // The goblin rush (#277): once three of them are on the hero, one swinging, the same lesson stops the world, so the first
    // Shield Slam lands among them (`rushSlam`). A goblin's plain blow has no wind-up to arm it, and they fall to one blow each.
    this.armRushBash()
    // The shield-bash lesson: a moment into the first foe's wind-up the world stops (`beginBashStop`).
    if (this.bashT >= 0) {
      this.bashT -= simDt
      if (this.bashT <= 0) this.beginBashStop()
    }
    // The Undercroft is over (the warden down, or skipped): the tunnel comes out under the smithy (#EXT-1, #EXT-9).
    if (this.sim.under?.phase === 'done' && !this.underFired) {
      this.underFired = true
      this.cb.onUndercroftEnd?.(this.sim.under.outcome === 'won' ? 'won' : 'skipped')
    }
    // The wagon chase is over: the Whispering Woods follow (#260).
    if (this.sim.chase?.phase === 'done' && !this.chaseFired) {
      this.chaseFired = true
      this.cb.onChaseEnd?.(this.sim.chase.outcome === 'won' ? 'won' : 'skipped')
    }
    // The besieged gate is over: the Hollows follow (or the hero chose to skip).
    if (this.sim.assault?.phase === 'done' && !this.assaultFired) {
      this.assaultFired = true
      this.cb.onAssaultEnd?.(this.sim.assault.outcome === 'won' ? 'won' : 'skipped', this.sim.assault.sally.held)
    }
    // The descent is over: the Undercroft follows (or the hero skipped the film).
    if (this.sim.descent?.phase === 'done' && !this.descentFired) {
      this.descentFired = true
      this.cb.onDescentEnd?.(this.sim.descent.outcome === 'watched' ? 'watched' : 'skipped')
    }
    // The celebration is over: the story goes on (or the hero skipped it).
    if (this.sim.celebrate?.phase === 'done' && !this.celebrateFired) {
      this.celebrateFired = true
      this.cb.onCelebrateEnd?.(this.sim.celebrate.outcome === 'watched' ? 'watched' : 'skipped')
    }
    // A truce never outlives its conversation (#153).
    watchTruce(this.sim, this.truceWatch, dt, this.talkOn || !!this.cb.menuOpen?.())
    // The dummy knocked apart (or walked past): the opening beat is done for good.
    if (stepDummy(this.sim)) { markTip('dummy'); this.stepRow('dummy') }
    // She has walked up to the hero (the stretched first level): her card, at the first moment nothing else is open.
    if (stepMentor(this.sim, simDt) === 'stand' && mentorBeside(this.sim) && !profile.hero.learned.includes(MENTOR_SKILL)) this.mentorOffer = MENTOR_OFFER_WAIT_S
    // Seen standing beside him first, turned to him, before the card.
    if (this.mentorOffer > 0) this.mentorOffer = Math.max(0, this.mentorOffer - simDt)
    // While her card is due the archers over the bridge hold their breath.
    if (this.mentorOffer >= 0 && this.sim.gorge) this.sim.gorge.hush = Math.max(this.sim.gorge.hush, 1.5)
    if (this.mentorOffer === 0 && !this.talkOn && !this.cb.menuOpen?.() && this.sim.hero.unit.alive && !this.sim.ended && !heroInTrouble(this.sim) && !this.dodgeStop) {
      this.mentorOffer = -1
      this.cb.onInteract?.(MENTOR_NPC)
    }
    // The stray dog: in from the top, at the hero's heel, to the cage (`sim/dog.ts`).
    switch (stepDog(this.sim, simDt)) {
      case 'come': sfx('dogBark', this.pan(dogUnit(this.sim)?.x ?? this.sim.hero.unit.x), 0.8); this.noteSurprise(); break
      case 'heel': this.stepRow('dog'); break
      case 'cage': sfx('dogBark', this.pan(dogUnit(this.sim)?.x ?? this.sim.hero.unit.x), 0.9); break
      case 'camp': sfx('dogBark', this.pan(dogUnit(this.sim)?.x ?? this.sim.hero.unit.x), 0.6); break
      default: break
    }
    stepShadowDemo(this.sim, simDt)
    this.stepSky(simDt)
    this.stepSurprises(simDt)
    if (this.setup.kind === 'zone' && this.setup.zone === 'woods') stepWoodsFolk(this.sim, this.talkOn, simDt)
    this.stepCameo(dt, first)
    // A skill learned on the way (hers) joins the hero in the scene at once.
    if (profile.hero.learned.length !== this.learnedN) {
      this.learnedN = profile.hero.learned.length
      syncHeroSkills(this.sim, loadoutActive())
      // Learned mid-fight in the opening: the foes still standing toughen to match.
      if (this.setup.kind === 'zone' && this.setup.tutorial && profile.hero.learned.includes(MENTOR_SKILL)) boostOpeningFoes(this.sim, OPENING.skillHp)
    }
    // The bounty (#EXT-8, #247): after his last words ("the Goblin King must be stopped too") have been said to their end, and nobody else
    // speaks, the knight points at the Goblin King's poster and it is pinned up, once. Never over his thanks or those words: a bark
    // cuts the one before it.
    if (this.sim.camp && !profile.tips[CAMP_WANTED_TIP] && profile.tips[CAMP_NEXT_TIP] && this.setup.kind === 'zone' && this.setup.tutorial) {
      if (hud.barkUp || this.talkOn || this.cb.menuOpen?.()) this.wantedQuiet = 0
      else {
        this.wantedQuiet += dt
        const knight = this.sim.units.find(q => q.alive && q.npc === CAMP_SPEAKER)
        if (knight && this.wantedQuiet >= CAMP_WANTED_GAP) {
          this.sim.emit({ t: 'bark', unit: knight.id, key: CAMP_WANTED })
          hud.wanted++
          markTip(CAMP_WANTED_TIP)
          this.posterT = 0
          sfx('chest', 0, 0.5)
        }
      }
    }
    if (this.posterT >= 0) this.posterT += dt
    // The Bandit Chief's purse (owner's batch of 2026-12-05): as the cage opens, the coins the three cards' lessons cost, all of them.
    if (this.sim.camp && this.sim.ended === 'victory' && !this.campPurse && !campPending(this.sim) && !campSold(this.sim) && this.setup.kind === 'zone' && this.setup.tutorial) {
      this.campPurse = true
      this.bankRunGold()
      const need = campCardsCost() - profile.gold
      if (need > 0) {
        const gold = Math.ceil(need / 5) * 5
        const at = this.bossFell ?? this.sim.hero.unit
        this.sim.hero.gold += gold
        this.sim.emit({ t: 'loot', x: at.x, z: at.z, gold, item: '' })
        this.bankRunGold()
      }
    }
    // The skill book's card, once nothing else is up.
    const book = this.sim.books.find(b => b.taken && !b.asked)
    if (book && !hud.barkUp && !this.talkOn && !this.cb.menuOpen?.() && this.sim.hero.unit.alive && !this.sim.leaving) {
      book.asked = this.cb.onSkillBook?.(book.skill) ?? true
    }
    // The blood doctor's card (#286): a moment after his offer is said, once nothing else is up.
    const blood = this.sim.camp?.blood
    if (blood && blood.phase === 'there' && !blood.asked && blood.t >= BLOOD_CARD_AFTER_S && !hud.barkUp && !this.talkOn &&
      !this.cb.menuOpen?.() && this.sim.hero.unit.alive && !this.sim.leaving) blood.asked = this.cb.onBloodGift?.() ?? true
    // The cards come up by themselves once the knight's thanks is said (owner's batch of 2026-12-05: no walk to a teacher).
    if (this.sim.camp && this.sim.ended === 'victory' && !this.campCardsShown && this.campNudge.thanked && !hud.barkUp && !this.talkOn &&
      !this.cb.menuOpen?.() && campLessonPending(this.sim) && this.sim.hero.unit.alive && !this.sim.leaving) {
      this.campCardsShown = true
      this.campNudge.stopped = true
      this.cb.onCampCards?.()
    }
    // The camp's last words: once the free lesson is taken the knight sends the hero on (Mara, or the Goblin King), and the objective follows.
    if (this.sim.ended === 'victory' && this.sim.camp && !profile.tips[CAMP_NEXT_TIP] && !campPending(this.sim) && !campLessonPending(this.sim)) {
      const knight = this.sim.units.find(q => q.alive && q.npc === CAMP_SPEAKER)
      if (knight) {
        this.sim.emit({ t: 'bark', unit: knight.id, key: CAMP_NEXT })
        markTip(CAMP_NEXT_TIP)
      }
    }
    // The free lesson waits: the knight nudges the hero to it until a lesson window is opened; once it is learned, "let's leave" (#257).
    if (this.sim.camp && this.sim.ended === 'victory') {
      const menu = !!this.cb.menuOpen?.()
      // A lesson window seen and closed (#268): the way out opens, the lesson still free.
      if (lesson.camp && menu) this.campLessonUp = true
      else if (this.campLessonUp && !menu) { this.campLessonUp = false; this.sim.camp.lessonSeen = true }
      const knight = this.sim.units.find(q => q.alive && q.npc === CAMP_SPEAKER)
      const say = stepCampNudge(this.campNudge, simDt, {
        pending: campLessonPending(this.sim),
        learned: !!profile.tips[CAMP_GIFT_TIP],
        learnUi: lesson.camp && menu,
        quiet: !hud.barkUp && !this.talkOn && !menu,
        goOn: !!profile.tips[CAMP_NEXT_TIP] && (!!profile.tips[CAMP_WANTED_TIP] || !(this.setup.kind === 'zone' && this.setup.tutorial)),
        able: !!knight && !this.sim.leaving && this.sim.hero.unit.alive
      })
      if (say && knight) this.sim.emit({ t: 'bark', unit: knight.id, key: say })
    }
    // The way out in the world (#268): once the place may be left, a light rises a few steps from where the boss fell; walking
    // into it asks whether he leaves. Not in the scenes that end themselves (the Undercroft, the siege, the chase, the assault).
    if (hud.canLeave && this.setup.kind === 'zone' && !this.sim.exitLight && !this.sim.under && !this.sim.siege && !this.sim.chase && !this.sim.assault) {
      raiseExitLight(this.sim, this.bossFell ?? this.sim.hero.unit)
      sfx('uiOpen', this.pan(this.sim.exitLight!.x), 0.5)
    }
    if (this.sim.exitLight && stepExitLight(this.sim, simDt)) {
      // Not over a conversation or a window: it asks again as soon as they are gone.
      if (this.talkOn || this.cb.menuOpen?.()) this.sim.exitLight.armed = true
      else this.cb.onExitLight?.()
    }
    // The gate in the north rim of the boss's room (owner, 2026-12-12): a won place is walked out of. At once, where it may be left
    // (the Leave button's own rule); on the first level always, after a question while the teachers are caged or their lesson waits.
    const xg = this.sim.exitGate
    if (xg && stepExitGate(this.sim)) {
      const sim = this.sim
      if (this.talkOn || this.cb.menuOpen?.()) xg.armed = true
      else if (this.tutorialLevel && campPending(sim)) this.cb.onExitGate?.('cage')
      else if (this.tutorialLevel && campLessonPending(sim)) this.cb.onExitGate?.('lesson')
      else if (hud.canLeave || this.tutorialLevel) this.cb.onExitGate?.('')
      // (A window is still owed, the hoard or the decision: it acts as soon as the place may be left.)
      else xg.armed = true
    }
    // The robbed caravan's dying guard (#255): he waves once the hero is on his feet; right up to him, his last words.
    if (this.sim.fallen) {
      const menu = !!this.cb.menuOpen?.()
      const say = stepFallen(this.sim, simDt, { ready: this.wakeT < 0 && !this.sim.ended, quiet: !hud.barkUp && !this.talkOn && !menu })
      if (say) this.sim.emit({ t: 'bark', unit: this.sim.fallen.dying, key: say })
    }
    // Something under the road (#254): the ground gives once as he passes the second mound: a muffled rumble, the smallest nudge.
    if (this.sim.dig && stepDig(this.sim)) {
      sfx('quake', this.pan(this.sim.dig.x), 0.45, 0.55)
      this.cam.addTrauma(TRAUMA_LIGHT * 0.6)
    }
    // The caravan's mule (#254): it lifts its head at the hero and brays, once.
    if (this.sim.mule && stepMule(this.sim, simDt)) {
      const m = this.sim.get(this.sim.mule.id)
      if (m) sfx('muleBray', this.pan(m.x), 0.8)
    }
    this.drain()
    coach.step(this, simDt)
    this.stepSkillNudge(simDt)
    if (first) consumeEdges(this.input)

    const sim = this.sim
    if (sim.ended === 'defeat' && !this.windAsked && sim.endedT >= WIND_AT) {
      this.windAsked = true
      this.windHeld = !!this.cb.askSecondWind?.()
    }
    // The Goblin King's hoard: about two seconds after the finale falls, before Leave is pressed.
    if (sim.ended === 'victory' && !this.hoardAsked && sim.endedT >= this.finaleAt() && this.setup.kind === 'zone' && sim.hero.unit.alive) {
      this.hoardAsked = !this.cb.onFinaleWon || this.cb.onFinaleWon()
    }
    if (sim.ended === 'victory' && !sim.leaving && this.setup.kind === 'zone' && sim.hero.unit.alive) this.cb.onWonStep?.(simDt)
    if (sim.ended && !this.endFired && !this.windHeld && sim.endedT >= END_BEAT[sim.ended] && (sim.ended !== 'victory' || sim.endReady)) {
      this.endFired = true
      hud.phase = sim.ended === 'victory' ? 'won' : 'dead'
      this.cb.onEnd(sim.ended)
    }
  }

  /**
   * The cameo (#210): waits for its moment and for room in the view, then plays on wall seconds, once a frame: the scene
   * keeps the music's time, not the fight's (its hit-stop and slow motion, nor the steps a slow device drops: the loop caps
   * the steps of a frame, and on a busy machine the fight's clock fell a third behind the cue; a 0.25 s clamp on the frame
   * still lost 2.6 s of 13 to long frames). A pause (no frames) or a lesson's stop does not count: the cue stopped with it
   * and comes back where the scene is.
   */
  private stepCameo(dt: number, first: boolean): void {
    const c = this.cameo
    if (!c || c.phase === 'done') return
    if (c.phase === 'wait') {
      if (!tryStartCameo(this.sim, c, dt, this.screenGround, this.talkOn)) return
      markTip(CAMEO_TIP)
      this.cameoWall = performance.now()
      startSceneCue(() => c.t - INTRO_FIGHT_AT)
      return
    }
    if (!first) return
    const now = performance.now()
    // A long frame (a hitch, a screenshot) is kept; a gap of over a second was a pause (no frames ran): it counts as one step.
    const gap = Math.max(0, (now - this.cameoWall) / 1000)
    const real = gap > 1 ? dt : gap
    this.cameoWall = now
    if (stepCameo(this.sim, c, real)) endSceneCue()
  }

  /**
   * Something big crosses the sky (#277): at `SKY_PASSES_S` seconds of play in the first level (the world running: a lesson's
   * stop, a window or a talk holds the count) the drake's shadow glides over, across the view a little up the screen from the hero,
   * and again the moment the trapdoor's raiders have come out (`skyGlide`). It sets nothing alight on these two (owner, 2026-12-12:
   * the tree it spat at is gone; its fire is kept for the wolves, `beginStrafe`). Not while the cut to the cages or a lesson has the view.
   */
  private stepSky(dt: number): void {
    const sky = this.sky
    if (!sky) return
    sky.update(dt)
    // The victory: its shadow passes up the screen over the cage, it roars, and it is off toward the Goblin Hollows.
    if (this.sim.ended === 'victory' && !this.skyLanded) {
      this.skyLanded = true
      const cage = this.sim.chests.find(q => q.role === 'cage')
      const h = this.sim.hero.unit
      sky.farewell(cage ? { x: cage.x, z: cage.z } : { x: h.x, z: h.z - 3 })
      this.stepRow('drakeLand')
    }
    if (sky.flying || this.sim.ended || this.talkOn) return
    const timed = this.skyN < SKY_PASSES_S.length
    if (timed) this.skyT += dt
    const due = timed && this.skyT >= SKY_PASSES_S[this.skyN]!
    if (!due && !this.skyGlide) return
    const h = this.sim.hero.unit
    if (!h.alive || hud.bagHint || this.dodgeStop || this.helpShotT >= 0 || this.helpBackT > 0) return
    // The glide over the raiders comes from the other side than the first.
    const side = due ? (this.skyN % 2 ? -1 : 1) : -1
    if (due) { this.skyN++; noteStep(`drake${this.skyN}`) } else { this.skyGlide = false; noteStep('drakeRaiders') }
    // In from the side, across the field a little up the screen from the hero, and off past the other side: a shadow, no fire.
    const from = { x: h.x - SKY_HALF * side, z: h.z + 2 }
    const to = { x: h.x + SKY_HALF * side, z: h.z - 5 }
    sky.fly(from, to, null)
    this.lastSurprise = this.skyT
  }

  /**
   * Mara's call (owner's batch of 2026-12-05, `data/kingCall.ts`): a moment after the arrival she is put a short walk from the hero
   * (where nobody is looking yet), walks up to him and speaks; the scene hands over to the flow (`onKingCall`) by `MARA_TALK_BY_S`.
   */
  private stepMaraCall(dt: number): void {
    if (this.talkOn || this.cb.menuOpen?.()) return
    const sim = this.sim
    const h = sim.hero.unit
    const u = sim.units.find(q => q.npc === MARA_NPC && q.alive)
    if (!u || !h.alive) { this.maraT = -1; return }
    this.maraT += dt
    if (this.maraT < MARA_SET_OFF_S) return
    const town = townSimReady()
    if (!this.maraOff) {
      this.maraOff = true
      town?.townSummon(sim, u.id)
      // The first day she is put a short walk off (he arrived at the gate, far from her); for her thanks he landed by her, and she
      // walks from where she stands.
      const spot = this.maraWhy === 'thanks' ? null : this.maraSpot(u)
      if (spot) { u.x = u.px = spot.x; u.z = u.pz = spot.z }
      this.maraRetry = 0
    }
    const d = Math.hypot(h.x - u.x, h.z - u.z)
    if (d <= MARA_TALK_R || this.maraT >= MARA_TALK_BY_S) {
      u.hasGoal = false
      u.path.length = 0
      u.vx = u.vz = 0
      u.facing = Math.atan2(h.x - u.x, h.z - u.z)
      town?.townSummon(sim, 0)
      this.maraT = -1
      if (this.maraWhy === 'thanks') { this.cb.onMaraThanks?.(); return }
      this.stepRow('mara')
      this.cb.onKingCall?.()
      return
    }
    // Toward the hero (a step short of him), the way re-read as he moves.
    this.maraRetry -= dt
    if (this.maraRetry <= 0) {
      this.maraRetry = 0.4
      setGoal(sim, u, h.x + ((u.x - h.x) / (d || 1)) * 1.4, h.z + ((u.z - h.z) / (d || 1)) * 1.4)
    }
    // Her steps are the scene's: the town's day leaves a summoned person alone (`townSummon`), and nothing else moved her, so she
    // stood where she was and spoke across the square when her time ran out (found 2026-12-15).
    u.anim = walk(sim, u, dt) ? 'walk' : 'idle'
  }

  /**
   * Back from the Goblin King: the hero is put on open ground `MARA_LAND_M` from where Mara stands, on the side the town's gate is
   * (the street side), with a short way between them, and turned to her. Left at the gate if no such ground is found: she walks
   * the whole way then, and speaks by `MARA_TALK_BY_S` whatever happens.
   */
  private landByMara(gate: { x: number; z: number }): void {
    const sim = this.sim
    const h = sim.hero.unit
    const u = sim.units.find(q => q.npc === MARA_NPC && q.alive)
    if (!u) return
    const base = Math.atan2(gate.z - u.z, gate.x - u.x)
    const path: number[] = []
    const out: [number, number] = [0, 0]
    for (const r of [MARA_LAND_M, MARA_LAND_M + 1.5, MARA_LAND_M - 1.5]) {
      for (let q = 0; q < 12; q++) {
        const a = base + (q % 2 ? 1 : -1) * Math.ceil(q / 2) * (Math.PI / 6)
        if (!nearestOpen(sim.grid, u.x + Math.cos(a) * r, u.z + Math.sin(a) * r, out, 1)) continue
        if (Math.hypot(out[0] - u.x, out[1] - u.z) < 3) continue
        const n = findPath(sim.grid, u.x, u.z, out[0], out[1], path)
        if (!n) continue
        let len = 0
        let px = u.x
        let pz = u.z
        for (let k = 0; k + 1 < n; k += 2) { len += Math.hypot(path[k]! - px, path[k + 1]! - pz); px = path[k]!; pz = path[k + 1]! }
        if (len > r * 1.6) continue
        h.x = h.px = h.homeX = out[0]
        h.z = h.pz = h.homeZ = out[1]
        h.facing = Math.atan2(u.x - h.x, u.z - h.z)
        return
      }
    }
  }

  /** Where Mara starts her walk: open ground `MARA_FROM_M` from the hero, on her own side of him, with a short way to him. */
  private maraSpot(u: Unit): { x: number; z: number } | null {
    const h = this.sim.hero.unit
    const base = Math.atan2(u.z - h.z, u.x - h.x)
    const path: number[] = []
    const out: [number, number] = [0, 0]
    for (const r of [MARA_FROM_M, MARA_FROM_M - 1.5, MARA_FROM_M + 1.5]) {
      for (let q = 0; q < 12; q++) {
        const a = base + (q % 2 ? 1 : -1) * Math.ceil(q / 2) * (Math.PI / 6)
        if (!nearestOpen(this.sim.grid, h.x + Math.cos(a) * r, h.z + Math.sin(a) * r, out, 1)) continue
        const n = findPath(this.sim.grid, out[0], out[1], h.x, h.z, path)
        if (!n) continue
        let len = 0
        let px = out[0]
        let pz = out[1]
        for (let k = 0; k + 1 < n; k += 2) { len += Math.hypot(path[k]! - px, path[k + 1]! - pz); px = path[k]!; pz = path[k + 1]! }
        if (len <= r * 1.5) return { x: out[0], z: out[1] }
      }
    }
    return null
  }

  /**
   * While the game is paused under a window, the late figures are built step by step between the browser's own frames, and the bake
   * follows at once: the world is still, nobody sees a frame go long. Once play runs, what is left goes to `pumpLate`.
   */
  private async drainWhileHeld(): Promise<void> {
    while (this.late.size && !this.gone) {
      if ((heroChoice.open || isGamePaused.value) && this.buildLate()) await yieldToBrowser()
      else await new Promise(r => window.setTimeout(r, 150))
    }
    if (!this.gone && (heroChoice.open || isGamePaused.value)) void this.bakeLater()
  }

  /** Have the sculpts of this kind come (or will they not)? */
  private sculptHere(kind: string): boolean {
    return this.figuresIn || !hdModels() || rigsHere([kind])
  }

  /** One step of the late figures: the nearest whose sculpt is here (`must`: whether it is or not). False: nobody can be built now. */
  private buildLate(must = false): boolean {
    const h = this.sim.hero.unit
    let u: Unit | null = null
    let best = Infinity
    for (const id of this.late) {
      const q = this.sim.get(id)
      if (!q) { this.late.delete(id); continue }
      const d = Math.hypot(q.x - h.x, q.z - h.z)
      if (d < best && (must || this.sculptHere(q.kind))) { best = d; u = q }
    }
    let kind = u?.kind
    if (!u) for (const k of this.lateKinds) if (this.sculptHere(k)) { kind = k; break }
    if (!kind) return false
    let jobs = this.lateJobs.get(kind)
    if (!jobs) this.lateJobs.set(kind, jobs = prewarmKinds([kind]))
    const job = jobs.shift()
    if (job) { job(); return true }
    if (!u) { this.lateKinds.delete(kind); return true }
    this.late.delete(u.id)
    if (!this.sculptHere(kind)) this.plain.add(u.id)
    this.addView(u)
    return true
  }

  /**
   * The late figures' build, a step at a time. While a window, a talk or a lesson holds the world, as many as fit in 10 ms (nobody is
   * watching the fight); someone the hero comes near, a step every frame; otherwise one on a frame that came in time, and after a
   * costly one a few frames off. Whoever he is about to meet is there, sculpt or not.
   */
  private pumpLate(dt: number): void {
    if (!this.entered) return
    const h = this.sim.hero.unit
    let near = false
    for (const id of this.late) {
      const u = this.sim.get(id)
      const d = u ? Math.hypot(u.x - h.x, u.z - h.z) : Infinity
      if (d < LATE_MUST_M) { while (this.late.has(id) && this.buildLate(true)); return }
      if (d < LATE_NEAR_M) near = true
    }
    for (const id of this.plain) {
      const u = this.sim.get(id), v = this.views.get(id)
      if (!u || !v) { this.plain.delete(id); continue }
      if (v.v.rig.root.visible || !this.sculptHere(u.kind)) continue
      this.plain.delete(id)
      this.dropView(id)
      this.addView(u)
      return
    }
    const held = heroChoice.open || this.talkOn || !!this.cb.menuOpen?.() || this.bashStop || this.potionStop || this.helpShotT >= 0
    const t0 = performance.now()
    if (held) {
      while (performance.now() - t0 < 10 && this.buildLate());
      this.lateWait = 0
      return
    }
    if (!near) {
      if (this.lateWait > 0) { this.lateWait--; return }
      // A late frame: the device is busy now (a fight, the drake), the step waits.
      if (dt > 1 / 40) return
    }
    this.buildLate()
    const ms = performance.now() - t0
    this.lateWait = ms > 8 ? 4 : ms > 3 ? 1 : 0
  }

  /** The pack wakes: the drake comes low over it and burns the three that are its (`ALT_DOOMED`), a cutscene of a few seconds. */
  private beginStrafe(): void {
    const gi = this.wolfGroup
    this.wolfGroup = -1
    const g = this.sim.groups[gi]
    const n = this.plan.packs[gi]?.doomed ?? 0
    const sky = this.sky
    if (!g || !n || !sky) return
    const targets: Array<{ id: number; x: number; z: number }> = []
    for (const id of g.members.slice(-n)) { const u = this.sim.get(id); if (u?.alive) targets.push({ id, x: u.x, z: u.z }) }
    if (!targets.length) return
    const h = this.sim.hero.unit
    let mx = 0
    let mz = 0
    for (const q of targets) { mx += q.x; mz += q.z }
    mx /= targets.length
    mz /= targets.length
    // Across the picture, from the side the hero is not on, a little down the screen as it goes.
    const side = h.x <= mx ? 1 : -1
    sky.strafe(targets, { x: side, z: 0.18 }, id => this.burnWolf(id))
    this.restForShot()
    this.strafeAt = { x: (mx * 2 + h.x) / 3, z: (mz * 2 + h.z) / 3 }
    this.strafeT = 0
    this.stepRow('strafe')
  }

  private stepStrafe(dt: number): void {
    const sky = this.sky
    this.strafeT += dt
    sky?.update(dt)
    this.drain()
    if ((this.strafeT >= STRAFE_MIN_S && !sky?.strafing) || this.strafeT >= STRAFE_MAX_S) {
      // Anything the fire missed (a slow frame, a lost breath) burns all the same: the fight is the four.
      for (const g of this.sim.groups) for (const id of g.members) { const u = this.sim.get(id); if (u?.alive && u.doomed) this.burnWolf(id) }
      this.drain()
      this.strafeT = -1
      this.strafeBackT = HELP_BACK_S
    }
  }

  /** One of the drake's wolves: it burns where it stands. */
  private burnWolf(id: number): void {
    const u = this.sim.get(id)
    if (!u || !u.alive) return
    u.doomed = false
    dealDamage(this.sim, this.sim.hero.unit, u, u.hp * 10 + 500, { type: 'fire', canCrit: false, heavy: true })
    this.cam.addTrauma(TRAUMA_LIGHT)
  }

  /** The camera's shot during the strafe: on the wolves (and the hero a little). */
  private strafeShot(): { x: number; z: number } | null {
    return this.strafeT >= 0 && this.strafeAt ? this.strafeAt : null
  }

  /**
   * One surprise every 20–30 seconds (#277): after `SURPRISE_GAP_S` seconds of play with nothing surprising (a pack charging, the
   * drake, a trapdoor, a find), and while it is quiet round the hero, a goblin balloon drops a crate of loot ahead of him, or
   * lightning strikes a tree of the edge and bares a little chest. Three at most, in turn.
   */
  private stepSurprises(dt: number): void {
    const s = this.surprises
    if (!s) return
    s.update(dt, this.time)
    if (this.surpriseN >= 3 || this.sim.ended || this.talkOn || hud.bagHint || this.sky?.flying) return
    const now = this.skyT
    if (now - this.lastSurprise < SURPRISE_GAP_S || now < 12) return
    const h = this.sim.hero.unit
    if (!h.alive || this.sim.units.some(u => u.alive && u.awake && u.team === 1 && !isDummy(u) && Math.hypot(u.x - h.x, u.z - h.z) < 16)) return
    // Ahead: toward the next pack still standing.
    const next = this.sim.groups.find(g => !g.cleared)
    const dx = next ? next.x - h.x : 0
    const dz = next ? next.z - h.z : -1
    const dl = Math.hypot(dx, dz) || 1
    const ux = dx / dl
    const uz = dz / dl
    const at: [number, number] = [0, 0]
    const gold = (base: number): number => base + this.sim.level * 3
    this.lastSurprise = now
    const side = this.surpriseN % 2 ? -1 : 1
    if (this.surpriseN % 2 === 0) {
      if (!nearestOpen(this.sim.grid, h.x + ux * 6.5, h.z + uz * 6.5, at)) return
      const drop = { x: at[0], z: at[1] }
      s.balloon({ x: h.x, z: h.z }, drop, side, () => { this.sim.purses.push({ x: drop.x, z: drop.z, gold: gold(12), taken: false }) })
      noteStep(`balloon${this.surpriseN + 1}`)
    } else {
      const tree = this.burnSpot(h.x + ux * 7 - uz * 6 * side, h.z + uz * 7 + ux * 6 * side)
      if (!tree || !nearestOpen(this.sim.grid, tree.x, tree.z, at)) return
      const cache = { x: at[0], z: at[1] }
      s.bolt(tree, cache, () => { this.sim.purses.push({ x: cache.x, z: cache.z, gold: gold(20), taken: false }) })
      noteStep(`bolt${this.surpriseN + 1}`)
    }
    this.surpriseN++
  }

  /** Something surprising just happened (a pack charging, a trapdoor, a find): the next set surprise waits its gap from now. */
  private noteSurprise(): void { this.lastSurprise = this.skyT }

  /** Any input this frame (read before `handleInput` takes it). */
  private playerActed(): boolean {
    const i = this.input
    return i.anyPressed || i.moveX !== 0 || i.moveY !== 0 || i.taps.length > 0 || i.skillTap >= 0 || i.aimLive || i.held
  }

  /**
   * A play-stats beat (#277, "step rows inside the first level"): in the first level the beats of its story are numbered, so the
   * dashboard lists them in order (`FIRST_LEVEL_BEATS`); elsewhere the beat's own word.
   */
  /** Where the hero fell on the first level (#Event-Analysis round 5 C: no row said where): the fight nearest him, by its row's word. */
  private downAt(): string {
    const sim = this.sim
    const h = sim.hero.unit
    let best = ''
    let bd = Infinity
    const near = (g: { members: number[]; x: number; z: number }): number => {
      let d = Infinity
      for (const id of g.members) { const m = sim.get(id); if (m?.alive) d = Math.min(d, Math.hypot(m.x - h.x, m.z - h.z)) }
      return d
    }
    for (const g of sim.groups) {
      if (!g.awake || g.cleared) continue
      const d = near(g)
      if (d < bd) { bd = d; best = packBeatOf(this.plan, g.id) || `pack${g.id}` }
    }
    for (const g of sim.sideGroups) {
      if (!g.awake || g.cleared) continue
      const d = near(g)
      if (d < bd) { bd = d; best = g.gorge ? 'gorge' : g.post ? 'archer' : 'side' }
    }
    return best || 'road'
  }

  /**
   * The bridge under the archers (#279, `sim/gorge.ts`): the scene's rows, each archer's red line as he draws (it follows the hero
   * until it locks, in the game's own warning: the fill arrives as the arrows do), the bows' sound, and the first volley's lesson.
   */
  private gorgeEvent(e: Extract<SimEvent, { t: 'gorge' }>): void {
    const sim = this.sim
    const g = sim.gorge
    switch (e.id) {
      case 'begin': this.stepRow('gorge'); break
      case 'draw':
        for (const s of g?.aim?.shots ?? []) {
          const len = Math.hypot(s.x1 - s.x0, s.z1 - s.z0)
          this.vfx.telegraphAim({ shape: 'line', x: s.x0, z: s.z0, r: len + GORGE.over, w: GORGE.r, a: Math.atan2(s.x1 - s.x0, s.z1 - s.z0), dur: GORGE.aim + len / GORGE.speed, team: 1, src: s.src, lock: GORGE.aim }, sim.get(s.src) ?? null, sim.time, s, GORGE.over)
        }
        sfx('telegraph', this.pan(e.x), 0.5)
        break
      case 'loose':
        sfx('shootBow', this.pan(g ? (g.plan.top.x0 + g.plan.top.x1) / 2 : e.x), 0.9)
        if (e.n === 1) this.beginGorgeLesson()
        break
      case 'hit':
      case 'roll':
      case 'clear':
        if (e.n === 1) this.stepRow(`gorge-${e.id}`)
        break
      case 'step': this.stepRow('gorge-step'); break
      case 'climb': this.stepRow('gorge-climb'); break
      case 'out': this.stepRow('gorge-out'); break
    }
  }

  /**
   * The first volley is in the air: the world slows as it does at the trapdoor and the dodge is the only order taken, once a visit,
   * for a player who has not learned the dodge yet. It marks nothing: the trapdoor's lesson comes as it always did.
   */
  private beginGorgeLesson(): void {
    if (!this.tutorialLevel || this.gorgeShown || this.dodgeDone || this.dodgeStop || this.trapT >= 0 || this.dodgeT >= 0) return
    const h = this.sim.hero
    if (!h.unit.alive || this.sim.ended || h.unit.action?.id === 'roll') return
    this.gorgeShown = true
    this.readyDodge()
    this.dodgeGorge = true
    this.dodgeStop = true
    this.dodgeSlowT = 0
    hud.rollStop = true
    this.stepRow('lesson-gorge')
  }

  /** The view's lean at a place with a view (`ZonePlan.vistas`): toward what lies beyond the water, and a little back. */
  private vistaLean(hx: number, hz: number, dt: number, quiet: boolean): { x: number; z: number } {
    const vs = this.plan.vistas
    if (!vs) return this.vista
    let tx = 0
    let tz = 0
    let zoom = 1
    let top = 0
    if (!quiet && !this.sim.ended) {
      for (const v of vs) {
        const k = Math.max(0, Math.min(1, (v.r - Math.hypot(hx - v.x, hz - v.z)) / (v.r * 0.45)))
        if (k <= top) continue
        const e = k * k * (3 - 2 * k)
        top = k
        tx = v.dx * e
        tz = v.dz * e
        zoom = 1 + (v.zoom - 1) * e
      }
    }
    const a = 1 - Math.exp(-dt * 1.8)
    this.vista.x += (tx - this.vista.x) * a
    this.vista.z += (tz - this.vista.z) * a
    this.cam.vista += (zoom - this.cam.vista) * a
    return this.vista
  }

  private stepRow(b: string): void {
    noteStep(this.tutorialLevel ? FIRST_LEVEL_BEATS[b] ?? b : b)
  }

  /** Points the hero could spend now: the banked ones and those of levels gained in this visit. */
  private unspentPoints(): number {
    return profile.hero.points + Math.max(0, this.sim.hero.unit.level - profile.level) * POINTS_PER_LEVEL
  }

  /**
   * The Goblin King's fight entered with points unspent (#277): they fight as Dexterity, as if spent there, for this visit only.
   * Spending any of them (the character window, closed) puts the real build back (`flow.closeModal` asks `heroBuildNow`), and the
   * visit's end forgets it: nothing is saved.
   */
  private kingDex(boss: string): void {
    if (this.dexVirtual || this.setup.kind !== 'zone' || this.setup.zone !== 'hollows' || this.setup.invaded) return
    if (this.plan.packs.find(p => p.finale)?.boss !== boss) return
    const n = this.unspentPoints()
    if (n <= 0) return
    this.dexVirtual = n
    refreshHeroStats(this.sim, this.heroBuildNow())
    pushHud({ t: 'toast', key: 'toast.virtualDex', params: { n } })
  }

  /**
   * The hero's build for the scene: the profile's, with the King fight's unspent points as Dexterity while none of them has been
   * spent (#277). A point spent (fewer unspent than when the fight began) ends it for good.
   */
  heroBuildNow(): ReturnType<typeof heroBuild> {
    if (this.dexVirtual > 0 && this.unspentPoints() < this.dexVirtual) this.dexVirtual = -1
    if (this.dexVirtual <= 0) return heroBuild()
    const a = profile.hero.attrs
    return heroBuild({ ...a, dex: a.dex + this.dexVirtual })
  }

  /** The first level's packs by what they are (the rush, the raiders, the wolves, the key's four, the chief): its numbered rows. */
  private packBeats(): void {
    const plan = this.plan
    for (const g of this.sim.groups) {
      if (!g.cleared || this.beatGroups.has(g.id)) continue
      this.beatGroups.add(g.id)
      const b = packBeatOf(plan, g.id)
      // (The shaman's row goes out as it falls, `shaman` / `down`.)
      if (b && b !== 'shaman') this.stepRow(b)
    }
    // The archer behind the cart (a side pack at its post).
    for (const g of this.sim.sideGroups) {
      if (!g.post || g.gorge || !g.cleared || this.beatGroups.has(g.id)) continue
      this.beatGroups.add(g.id)
      this.stepRow('archer')
    }
  }

  /** The edge's tree nearest a point, for the drake's fire: a solid cell with open ground beside it (none within 10 m: no fire). */
  private burnSpot(x: number, z: number): { x: number; z: number } | null {
    const g = this.sim.grid
    let best: { x: number; z: number; d: number } | null = null
    for (let dz = -10; dz <= 10; dz += 1) {
      for (let dx = -10; dx <= 10; dx += 1) {
        const px = x + dx
        const pz = z + dz
        if (!isSolidAt(g, px, pz)) continue
        if (!isSolidAt(g, px + 1.5, pz) && !isSolidAt(g, px - 1.5, pz) && !isSolidAt(g, px, pz + 1.5) && !isSolidAt(g, px, pz - 1.5)) continue
        const d = Math.hypot(dx, dz)
        if (!best || d < best.d) best = { x: px, z: pz, d }
      }
    }
    return best ? { x: best.x, z: best.z } : null
  }

  /** The ground under a point of the view (fractions of its width and height), for the cameo's stage. */
  private screenGround = (fx: number, fy: number): { x: number; z: number } | null =>
    this.cam.screenToGround(fx * this.cam.width, fy * this.cam.height, ground) ? { x: ground.x, z: ground.z } : null

  /** #224: once the bag lesson is done, two thoughts while he walks: where the King hides, and the gnomes. */
  private stepMonologue(dt: number): void {
    if (this.setup.kind !== 'zone' || this.setup.zone !== 'hollows' || this.setup.tutorial || profile.tips[MONO_TIP] || !profile.tips[BAG_TIP]) return
    // Only in the real Hollows, after the siege at the gate: never in the Undercroft, the siege, the film or an invasion (those are staged on the Hollows' node too).
    if (this.setup.undercroft || this.setup.assault || this.setup.celebrate || this.setup.descent || this.setup.invaded || this.sim.under || !hasFlag(ASSAULT_FLAG)) return
    if (hud.bagHint || this.talkOn || this.sim.siege || this.sim.celebrate || this.sim.descent || (this.sim.assault && this.sim.assault.phase !== 'done')) return
    const h = this.sim.hero.unit
    if (!h.alive || h.anim !== 'walk') return
    // Not over a fight.
    if (this.sim.units.some(e => e.alive && e.team === 1 && e.rank !== 'npc' && e.awake && Math.hypot(e.x - h.x, e.z - h.z) < BAG_CLEAR_R)) return
    this.monoT = Math.max(0, this.monoT) + dt
    if (this.monoT < MONO_FIRST_S + this.monoN * MONO_GAP_S) return
    this.sim.emit({ t: 'bark', unit: h.id, key: MONO_LINES[this.monoN]! })
    this.monoN++
    if (this.monoN >= MONO_LINES.length) markTip(MONO_TIP)
  }

  /**
   * The fires' circles of light in the veil: each lit brazier or lamp stand in (or just off) the picture, the nearest to the hero
   * first, as many as the veil has holes for. A circle grows as its fire catches and breathes a little with the flame.
   */
  private syncUnderFires(u: NonNullable<Sim['under']>): void {
    const v = underHud
    const hu = this.sim.hero.unit
    const w = this.cam.width
    const h = this.cam.height
    const now = performance.now() / 1000
    const seen: Array<{ d: number; x: number; y: number; r: number }> = []
    // The train's lamp: while it rolls, the rails ahead are lit a long way up the picture (the barrels have to be seen to be dodged).
    if (this.underRideK > 0 && this.cam.project(hu.x, 0, hu.z - UNDER_LAMP_AHEAD, sunAt) && this.cam.project(hu.x + UNDER_LAMP_M, 0, hu.z - UNDER_LAMP_AHEAD, sunEdge)) {
      const e = this.underRideK * this.underRideK * (3 - 2 * this.underRideK)
      seen.push({ d: -1, x: sunAt.x / w, y: sunAt.y / h, r: Math.hypot(sunEdge.x - sunAt.x, sunEdge.y - sunAt.y) * e })
    }
    underFires(u).forEach((b, q) => {
      if (!b.lit) return
      if (!this.cam.project(b.x, 0, b.z, sunAt) || !this.cam.project(b.x + UNDER_FIRE_M, 0, b.z, sunEdge)) return
      const grow = Math.min(1, Math.max(0, (u.t - (b.at ?? 0)) / UNDER_FIRE_GROW_S))
      const r = Math.hypot(sunEdge.x - sunAt.x, sunEdge.y - sunAt.y) * grow * (2 - grow) * (1 + Math.sin(now * 9 + q * 1.7) * 0.025 + Math.sin(now * 4.3 + q) * 0.02)
      // Off the picture by more than its own glow: nothing of it shows.
      if (sunAt.x < -r * 2 || sunAt.x > w + r * 2 || sunAt.y < -r * 2 || sunAt.y > h + r * 2) return
      seen.push({ d: Math.hypot(b.x - hu.x, b.z - hu.z), x: sunAt.x / w, y: sunAt.y / h, r })
    })
    seen.sort((a, b) => a.d - b.d)
    v.lights.forEach((l, k) => {
      const s = seen[k]
      if (!s) { if (l.r !== 0) l.r = 0; return }
      l.x = s.x
      l.y = s.y
      l.r = s.r
    })
  }

  /** The Undercroft's HUD mirror, and the hero standing on the cart while he rides it. */
  private syncUnder(): void {
    const u = this.sim.under!
    const v = underHud
    v.phase = u.phase
    // Dark from the moment they fall in (owner, 2026-12-13: the hall stood fully lit for the fall and the Bore Mole's peek and then
    // went dark at a stroke) to the way out (owner, 2026-12-14: the rails' room and everything past it stood fully lit with no light
    // in it). What is seen is what a light reaches: the daylight's pool, his lantern's circle, and every fire that burns.
    v.dark = u.phase !== 'done'
    v.station = u.phase === 'corridor' && u.cart.station
    const hu = this.sim.hero.unit
    v.afoot = v.station && !u.cart.on && hu.z < TRAIN_Z - UNDER_AFOOT_M
    if (this.cam.project(hu.x, 0.9, hu.z, sunAt)) {
      v.heroX = sunAt.x / this.cam.width
      v.heroY = sunAt.y / this.cam.height
    }
    this.syncUnderFires(u)
    v.canRide = u.cart.ready
    v.riding = u.cart.stage === 'ride'
    v.aboard = u.cart.stage === 'board' || u.cart.stage === 'ride'
    v.lane = railAt(u.cart.route, u.cart.z).lane
    v.want = u.cart.want
    v.hopReady = u.cart.stage === 'ride' && u.cart.air <= 0 && u.cart.hopCd <= 0
    const lit = u.braziers.filter(b => b.lit).length
    v.lit = Math.min(1, 0.2 + lit * 0.25)
    // The daylight falling through the hole they came in by: a wide pool over where they landed and where the mole dives; past
    // it, the lantern's small one.
    const s = UNDER_SUN
    const on = this.cam.project(s.x, 0, s.z, sunAt) && this.cam.project(s.x + s.r, 0, s.z, sunEdge)
    v.sun = on
    if (on) {
      v.sunX = sunAt.x / this.cam.width
      v.sunY = sunAt.y / this.cam.height
      v.sunR = Math.hypot(sunEdge.x - sunAt.x, sunEdge.y - sunAt.y)
    }
    v.hits = u.cart.hits + u.cart.falls
    v.chests = u.stash.opened
    v.thieves = u.stash.thieves.some(id => !!this.sim.get(id)?.alive)
    v.won = u.won >= 0
  }

  /** Weapony's lightbox (#256): two quiet seconds after his window and talk are closed, put on what was bought; then it goes. */
  private weaponyHintT = -1
  private stepWeaponyHint(dt: number): void {
    const id = stepWeaponyHint(dt, this.talkOn || !!this.cb.menuOpen?.())
    // (Already worn, or no better than what is: nothing to say.)
    const hint = id && !equippedIn(id) && beatsWorn(id) ? weaponyHint(id, this.sim.hero.unit.level) : null
    if (hint) {
      hud.bagHintText = hint.key
      hud.bagHintArgs = hint.args
      if (!hud.bagHint) sayBark(this.sim.hero.unit.id, BAG_LINE)
      hud.bagHint = true; noteStep('lesson-bag')
      this.weaponyHintT = 0
      return
    }
    if (this.weaponyHintT < 0) return
    this.weaponyHintT += dt
    if (!hud.bagHint || hud.bagHintText === '') { this.weaponyHintT = -1; return }
    if (this.weaponyHintT >= WEAPONY_HINT_FOR_S) { hud.bagHint = false; this.weaponyHintT = -1 }
  }

  /** The bag lesson's clock: the hint shows once, when nothing else holds the player's eye (no talk, no cut, no stop). */
  private stepBagLesson(dt: number): void {
    // A talk opened over the lesson: it steps aside, and comes back a few quiet seconds after.
    if (this.talkOn && this.bagShown && hud.bagHint && hud.bagHintText === '') {
      hud.bagHint = false
      this.bagShown = false
      this.bagT = BAG_HINT_AT_S - BAG_REARM_S
    }
    if (this.talkOn || this.potionStop || this.dodgeStop || this.bashStop || this.prepStop) return
    // Nothing else teaching or speaking: no lesson or nudge on screen, no one's speech bubble up (not over a teacher's words).
    if (!this.bagShown && (onboard.shown || !!onboard.nudge || hud.barkUp)) return
    // Someone to talk to stands close (Weapony at the Hollows' mouth): his greeting first, the lesson once the hero walks on.
    if (!this.bagShown) {
      const h = this.sim.hero.unit
      if (this.sim.units.some(n => n.alive && n.rank === 'npc' && !!n.npc && Math.hypot(n.x - h.x, n.z - h.z) < BAG_NPC_CLEAR_R)) return
    }
    // Not on the mine cart: the ride is the whole picture.
    if (this.sim.under?.cart.on) { hud.bagHint = false; return }
    // Only at the way in (#273): once he has walked on into the Hollows it waits for the next visit.
    if (!this.bagShown) {
      const h = this.sim.hero.unit
      if (Math.hypot(h.x - this.plan.start.x, h.z - this.plan.start.z) > BAG_ENTRY_R) return
    }
    // The siege at the gate comes first: the lesson's ten seconds count from the Hollows themselves.
    if (this.sim.siege || this.sim.celebrate || this.sim.descent || (this.sim.assault && this.sim.assault.phase !== 'done')) return
    // Never over a fight: while any foe is awake and near (in the picture) the lesson waits, and a shown one goes when one comes.
    const foes = this.sim.units.some(e => e.alive && e.team === 1 && e.rank !== 'npc' && e.awake && Math.hypot(e.x - this.sim.hero.unit.x, e.z - this.sim.hero.unit.z) < BAG_CLEAR_R)
    if (foes) { hud.bagHint = false; if (this.bagShown) this.bagT = -1; return }
    this.bagT += dt
    // Only with something better to put on in the bag (#playtest-weakspots round 2 #9: it fired with nothing to wear).
    if (this.bagT >= BAG_HINT_AT_S && !this.bagShown && !bagHasUpgrade()) return
    if (this.bagT >= BAG_HINT_AT_S && !this.bagShown) { this.bagShown = true; this.bagShownT = this.bagT; hud.bagHint = true; noteStep('lesson-bag'); markTip(BAG_TIP); sayBark(this.sim.hero.unit.id, BAG_LINE) }
    if (this.bagShown && this.bagT >= this.bagShownT + BAG_HINT_FOR_S) { hud.bagHint = false; this.bagT = -1 }
  }

  /** The goblin rush round the landing: once the hero has had a moment, or has moved off, out of the grass they come. */
  private stepRushFirst(dt: number): void {
    const g = this.sim.groups[0]
    const u = this.sim.hero.unit
    if (!g || g.awake || g.cleared || !u.alive) { this.rushFirst = false; return }
    if (this.talkOn || this.cb.menuOpen?.() || heroChoice.open) return
    this.rushFrom ??= { x: u.x, z: u.z }
    this.rushT += dt
    if (this.rushT < RUSH_FIRST_WAKE_S && Math.hypot(u.x - this.rushFrom.x, u.z - this.rushFrom.z) < RUSH_FIRST_WAKE_M) return
    const first = g.members.map(id => this.sim.get(id)).find(q => q?.alive)
    if (first) wakeGroup(this.sim, first)
    this.rushFirst = false
  }

  /** The hero lies where the film left him: out cold, lifted a little so he lies on the snow and not in it. */
  private startWake(): void {
    const u = this.sim.hero.unit
    applyStatus(this.sim, u, 'knockdown', 1e9, 1, null, { quiet: true })
    u.stunt = { lift: WAKE_LIFT, flip: 0 }
    u.hasGoal = false
    this.wakeT = 0
  }

  /** He lies a moment, then the body rises (the knock-down lifts, the lift eases off) and only then is he the player's. */
  private stepWake(dt: number): void {
    this.wakeT += dt
    const u = this.sim.hero.unit
    u.hasGoal = false
    if (this.wakeT < WAKE_LIE_S) return
    removeStatus(u, 'knockdown')
    const k = Math.min(1, (this.wakeT - WAKE_LIE_S) / WAKE_RISE_S)
    u.stunt = k >= 1 ? undefined : { lift: WAKE_LIFT * (1 - k * k), flip: 0 }
    if (k >= 1) this.wakeT = -1
  }

  /** The first lane charge of the tutorial level's boss starts: the dodge lesson comes half a second into it. */
  private armDodgeLesson(t: { shape: string; x: number; z: number; a: number; src?: number }): void {
    if (!this.tutorialLevel || this.dodgeDone || this.dodgeT >= 0 || this.dodgeStop || t.shape !== 'line') return
    const src = this.sim.get(t.src ?? 0)
    const ab = src ? ENEMY_BY_ID[src.kind]?.abilities[src.action?.ability ?? -1] : undefined
    if (!src || src.team !== 1 || ab?.kind !== 'charge') return
    this.dodgeLane = { x: t.x, z: t.z, a: t.a, src: src.id }
    this.dodgeT = DODGE_STOP_AFTER_S
  }

  /**
   * The stretched level's trapdoor starts to crack under the hero's feet: the world slows almost to a stand and the dodge roll is the
   * only order taken, out of the pit, whichever way he stands (nobody rolling: the hatch gives way at last, `dodgeMissed`).
   */
  private armTrapLesson(e: { x: number; z: number; dx: number; dz: number }): void {
    if (!this.tutorialLevel || this.dodgeDone || this.dodgeStop || this.trapT >= 0) return
    const h = this.sim.hero
    if (!h.unit.alive || this.sim.ended) return
    this.dodgeLane = { x: e.x, z: e.z, a: Math.atan2(-e.dz, e.dx), src: -1 }
    this.trapT = TRAP_HOLD_S
  }

  /** The hatch is open a fifth: the world slows and the dodge roll, back down the screen the way he came (owner, 2026-12-12: he ends
   *  up facing the raiders as they come out, the shut pit between him and the way on), is the only order taken. */
  private beginTrapStop(): void {
    this.trapT = -1
    const h = this.sim.hero
    if (!h.unit.alive || this.sim.ended || this.dodgeStop) return
    this.readyDodge()
    this.dodgeStop = true
    this.dodgeSlowT = 0
    hud.rollStop = true; this.stepRow('lesson-dodge')
    this.dodgeBack = true
  }

  /**
   * The dodge is ready for the lesson: its cooldown cleared AND a roll the player began just before (Space in front of the hatch) cut
   * short. The world is about to stand still, so a roll left running would never end, and the lesson's own roll would be refused for
   * ever (the soft-lock).
   */
  private readyDodge(): void {
    readyDodge(this.sim)
  }

  /** Half a second in: the world slows, the dodge is ready (its cooldown cleared if it was running) and its button is lit. */
  private beginDodgeStop(): void {
    this.dodgeT = -1
    const sim = this.sim
    const h = sim.hero
    const src = sim.get(this.dodgeLane.src)
    // The charge was stunned or the hero is down or busy: the lesson waits for the next one.
    if (!h.unit.alive || sim.ended || !src || !src.alive || !src.action || src.action.done) return
    this.readyDodge()
    this.dodgeStop = true
    this.dodgeSlowT = 0
    hud.rollStop = true; this.stepRow('lesson-dodge')
  }

  /** The dodge lesson's danger has landed without a roll: the hatch gave way, or the charge struck, broke off or lost its boss. */
  private dodgeMissed(): boolean {
    const sim = this.sim
    if (!sim.hero.unit.alive || sim.ended) return true
    // The bridge's first volley: its arrows have struck or passed.
    if (this.dodgeGorge) return !sim.gorge || sim.gorge.arrows.length === 0
    if (this.dodgeLane.src < 0) return sim.groups.some(g => !!g.ambush?.sprung)
    const src = sim.get(this.dodgeLane.src)
    return !src || !src.alive || !src.action || src.action.done
  }

  /** The dodge lesson is over: rolled (taught, for good), or missed (`dodge-missed`; the next charge teaches it). The world eases back up. */
  private endDodge(rolled: boolean): void {
    this.dodgeStop = false
    this.dodgeBack = false
    hud.rollStop = false
    this.dodgeOutT = 0
    // (The bridge's lesson marks nothing and sends no row of its own here: `gorge-roll` / `gorge-hit` say how it went.)
    if (this.dodgeGorge) { this.dodgeGorge = false; return }
    if (rolled) { this.dodgeDone = true; markTip(DODGE_TIP) } else this.stepRow('dodge-missed')
  }

  /** The slot the stun skill sits in, ready to cast (-1: none). */
  private bashSlotOf(): number {
    for (let s = 0; s < ACTIVE_SLOTS; s++) {
      const st = slotState(this.sim, s)
      if (st.def?.id === BASH_SKILL && st.cd <= 0 && !st.locked && !st.noMana) return s
    }
    return -1
  }

  /** The first telegraphed melee blow (a cone: not the dodge's lane charge, not arrows from afar) of a foe the hero can reach: the shield-bash lesson comes a moment into it. */
  private armBashLesson(t: { shape: string; src?: number }): void {
    if (!this.tutorialLevel || this.bashDone || this.bashT >= 0 || this.bashStop || this.dodgeStop || this.dodgeT >= 0 || t.shape !== 'cone') return
    const src = this.sim.get(t.src ?? 0)
    const hero = this.sim.hero.unit
    if (!src || src.team !== 1 || src.rank === 'npc' || !src.action) return
    if (Math.hypot(src.x - hero.x, src.z - hero.z) - src.r > BASH_REACH || this.bashSlotOf() < 0) return
    this.bashFoe = src.id
    this.bashT = BASH_STOP_AFTER_S
  }

  /** The rush's moment for the bash lesson: three goblins of it within the slam's reach, one of them swinging at the hero. */
  private armRushBash(): void {
    const sim = this.sim
    if (!this.tutorialLevel || this.bashDone || this.bashT >= 0 || this.bashStop || this.dodgeStop || this.dodgeT >= 0 || sim.rushSlammed) return
    const hero = sim.hero.unit
    if (!hero.alive || this.bashSlotOf() < 0) return
    let near = 0
    let swing: Unit | null = null
    for (const u of sim.units) {
      if (!u.rush || !u.alive || !u.awake) continue
      if (Math.hypot(u.x - hero.x, u.z - hero.z) > RUSH_SLAM_R - 1) continue
      near++
      if (!swing && u.action && !u.action.done && this.bashReach(u)) swing = u
    }
    if (near < 3 || !swing) return
    this.bashFoe = swing.id
    this.bashT = 0.12
  }

  /** A moment in: the world stops and the stun skill's button is lit. A foe that was stunned or struck down meanwhile: it waits for the next. */
  private beginBashStop(): void {
    this.bashT = -1
    const sim = this.sim
    const src = sim.get(this.bashFoe)
    const slot = this.bashSlotOf()
    if (!sim.hero.unit.alive || sim.ended || !src || !src.alive || !src.action || src.action.done || slot < 0) return
    // Rolled away meanwhile (the dodge lesson says so): the key could not reach him; the lesson waits for a blow close by.
    if (!this.bashReach(src)) return
    this.bashStop = true
    this.bashHeld = 0
    hud.bashSlot = slot
    hud.bashStop = true; noteStep('lesson-bash')
  }

  /** The bash stop: nothing moves; the pause still opens, and the stun skill (button or key) is the only order taken. */
  private holdForBash(first: boolean, dt: number): void {
    if (!first) return
    this.bashHeld += dt
    const i = this.input
    hud.device = i.device
    if (i.pauseQueued) this.cb.onPause()
    let cast = false
    if (i.skillTap === hud.bashSlot && this.bashLunge() && castSkill(this.sim, hud.bashSlot, null)) { coach.use('skill'); cast = true }
    // Unanswered: the hero does it himself, so the stop never outlasts a moment and the blow is still stopped.
    if (!cast && this.bashHeld > BASH_HOLD_MAX_S && this.bashLunge()) castSkill(this.sim, hud.bashSlot, null)
    if (cast || this.bashHeld > BASH_HOLD_MAX_S) {
      this.bashStop = false
      this.bashDone = true
      hud.bashStop = false
      hud.bashSlot = -1
      markTip(BASH_TIP)
    }
    consumeEdges(i)
  }

  /** Is the lesson's foe within the stun's lunge: near enough, and in clear sight? */
  private bashReach(src: Unit): boolean {
    const u = this.sim.hero.unit
    return Math.hypot(src.x - u.x, src.z - u.z) - src.r - u.r <= BASH_LUNGE && hasLineOfSight(this.sim.grid, u.x, u.z, src.x, src.z)
  }

  /**
   * The stun pressed out of melee reach: a shield lunge carries the hero to the foe's side (the world is still, so a walk to it would
   * never arrive), and he has it as his target. False when there is no foe to lunge at.
   */
  private bashLunge(): boolean {
    const sim = this.sim
    const src = sim.get(this.bashFoe)
    const u = sim.hero.unit
    if (!src || !src.alive || !u.alive) return false
    const d = Math.hypot(src.x - u.x, src.z - u.z)
    const reach = src.r + u.r + 0.5
    if (d > reach + 0.6 && this.bashReach(src)) {
      const k = (d - reach) / d
      const x = u.x + (src.x - u.x) * k
      const z = u.z + (src.z - u.z) * k
      if (!isSolidAt(sim.grid, x, z)) {
        sim.emit({ t: 'fx', id: 'dash', x: u.x, z: u.z, x2: x, z2: z, color: '#e8dcc0', sfx: '-' })
        u.x = u.px = x
        u.z = u.pz = z
      }
    }
    sim.hero.order.targetId = src.id
    u.targetId = src.id
    return true
  }

  /** The way out: sideways across the charge's lane, to the side the hero already stands on (the other if rock is there). */
  private dodgeWay(): { x: number; z: number } {
    const u = this.sim.hero.unit
    // The bridge's: on along the way he is walking (across the planks), else up the road, else back.
    if (this.dodgeGorge) {
      const sp = Math.hypot(u.vx, u.vz)
      const fx = sp > 0.5 ? u.vx / sp : Math.sin(u.facing)
      const fz = sp > 0.5 ? u.vz / sp : Math.cos(u.facing)
      for (const [x, z] of [[fx, fz], [0, -1], [0, 1]] as const) {
        if (!isSolidAt(this.sim.grid, u.x + x * ROLL_DIST, u.z + z * ROLL_DIST) && !isSolidAt(this.sim.grid, u.x + x * ROLL_DIST * 0.5, u.z + z * ROLL_DIST * 0.5)) return { x, z }
      }
      return { x: fx, z: fz }
    }
    // The trapdoor's: back down the screen, off the hatch the way he came (the raiders come out on that side, the pit shuts behind them).
    if (this.dodgeBack) {
      if (!isSolidAt(this.sim.grid, u.x, u.z + ROLL_DIST) && !isSolidAt(this.sim.grid, u.x, u.z + ROLL_DIST * 0.5)) return { x: 0, z: 1 }
    }
    const { a, x, z } = this.dodgeLane
    const px = Math.cos(a)
    const pz = -Math.sin(a)
    let side = (u.x - x) * px + (u.z - z) * pz >= 0 ? 1 : -1
    if (isSolidAt(this.sim.grid, u.x + px * side * ROLL_DIST, u.z + pz * side * ROLL_DIST)) side = -side
    return { x: px * side, z: pz * side }
  }

  /** The hop stop: nothing moves; the pause still opens, and the hop (the HOP button or the dodge key) is the only order taken. Unanswered,
   *  the ride goes on after a moment and the cart hits what it was to hop over (owner, 2026-12-12: the crash is all but never deadly, and it
   *  teaches the same); the tip is kept for a ride on which the hop was pressed. The stop never outlasts what it teaches. */
  private holdForHop(first: boolean, dt: number): void {
    if (!first) return
    this.hopHeld += dt
    const i = this.input
    hud.device = i.device
    if (i.pauseQueued) this.cb.onPause()
    const pressed = i.rollQueued || this.hopTap
    if (pressed || this.hopHeld > HOP_HOLD_MAX_S) {
      if (pressed) { cartHop(this.sim); markTip(HOP_TIP) }
      this.hopStop = false
      this.hopDone = true
      underHud.hopStop = false
      noteStep(pressed ? 'lesson-hop' : 'lesson-hop-missed')
    }
    this.hopTap = false
    consumeEdges(i)
  }

  /** The dodge stop: nothing moves; the pause still opens, and the dodge (button or Space) is the only order taken. */
  private holdForDodge(first: boolean): void {
    if (!first) return
    const i = this.input
    hud.device = i.device
    if (i.pauseQueued) this.cb.onPause()
    if (i.rollQueued) {
      // Whatever kept the dodge cooling or rolling while the world stood still is cleared: the lesson never refuses its own roll.
      this.readyDodge()
      const way = this.dodgeWay()
      if (rollHero(this.sim, way.x, way.z)) this.endDodge(true)
    }
    consumeEdges(i)
  }

  /** The stop before the King (#273) is up: the world waits until it is tapped away (`hud.prepStop` cleared by the lightbox), or a
   *  window opens over it (the portrait opens the book: the window is the answer). */
  private prepStop = false
  private holdForPrep(first: boolean): void {
    if (!hud.prepStop || this.cb.menuOpen?.()) { this.prepStop = false; hud.prepStop = false; return }
    if (!first) return
    const i = this.input
    hud.device = i.device
    if (i.pauseQueued) this.cb.onPause()
    consumeEdges(i)
  }
  /** Out of the cart at the top of the King's tunnel (or thrown clear of the burnt one), the first time in this save, the King still
   *  to come, nothing awake near, and something to do: points to spend or a better piece in the bag. */
  private kingPrepDue(): boolean {
    const r = this.sim.ride
    if (!r || r.runs <= 0 || profile.tips[KING_PREP_TIP] || this.sim.ended || this.talkOn) return false
    if (!((r.stage === 'wait' && r.end === 1) || r.stage === 'done')) return false
    if (this.setup.kind !== 'zone' || this.setup.zone !== 'hollows' || hasFlag(KING_DONE_FLAG)) return false
    const h = this.sim.hero.unit
    if (!h.alive || this.sim.units.some(e => e.alive && e.team === 1 && e.rank !== 'npc' && e.awake && Math.hypot(e.x - h.x, e.z - h.z) < KING_PREP_CLEAR_R)) return false
    const points = profile.hero.points + Math.max(0, h.level - profile.level) * POINTS_PER_LEVEL
    return points > 0 || !!equipCandidate()
  }

  /** The view is on the cages (or on its way back): the world waits; only the pause is taken, and the hero's orders are dropped. */
  /**
   * A shot is about to take the view away while the sim holds (the cut to the cage, the drake's strafe): everybody comes to rest first.
   * The sim does not step under a shot, so a body caught mid-stride kept its walk cycle and ran on the spot for the whole of it (owner,
   * 2026-12-12: "it looks like a bug"). The hero's order is dropped (he stands when the view comes back); the others take their walk up
   * again with the sim's next step.
   */
  private restForShot(): void {
    orderStop(this.sim)
    setStick(this.sim, 0, 0)
    for (const u of this.sim.units) {
      if (!u.alive) continue
      u.vx = u.vz = 0
      u.px = u.x
      u.pz = u.z
      if (u.anim === 'walk') u.anim = 'idle'
    }
    // The rigs stand too (#282): out of the picture they are not animated, so a hero caught mid-stride kept that stride and ran on
    // the spot when the view came back to him, until it faded.
    for (const w of this.views.values()) w.v.walkK = 0
  }

  private holdForShot(first: boolean): void {
    if (!first) return
    const i = this.input
    if (i.pauseQueued) this.cb.onPause()
    consumeEdges(i)
  }

  /** The potion stop (#154): nothing moves; the pause still opens, and the
   *  flask (button or key) is the only order taken. */
  private holdForPotion(first: boolean): void {
    if (!first) return
    const i = this.input
    hud.device = i.device
    if (i.pauseQueued) this.cb.onPause()
    if (i.potionQueued) usePotion(this.sim)
    // Drunk by any road, or no longer needed: the world goes on, the hint goes.
    if (potionStopOver(this.sim)) {
      if (this.sim.hero.potionCd > 0) coach.use('potion')
      this.potionStop = false
      hud.potionStop = false
    }
    consumeEdges(i)
  }

  /** Visits whose final boss may be tried again on its own: a story zone's (not the opening fight, an encounter or a film). */
  private bossRetryOk(): boolean {
    const s = this.setup
    return s.kind === 'zone' && !s.tutorial && !s.encounter && !s.assault && !s.undercroft && !s.descent && !s.celebrate && !s.siege && this.sim.groups.some(g => g.finale)
  }

  /** The finale's fight is reached: remembered for the result window, and the boss's head for its button is fetched now, so it is
   *  there the moment the hero falls. */
  private meetBoss(): void {
    const fin = this.sim.groups.find(g => g.finale)
    const kind = fin ? this.plan.packs[fin.id]?.kinds[0] ?? '' : ''
    if (!kind || this.bossMet) return
    this.bossMet = kind
    preloadBossHead(kind)
  }

  /** "Try Boss again" may be offered: the finale leader's kind (its head's icon), else ''. */
  get bossRetry(): string {
    return this.bossRetryOk() ? this.bossMet : ''
  }

  /** The answer to Second wind: up again, or the defeat goes on to its result. */
  secondWind(take: boolean, flasks = false): void {
    this.windHeld = false
    if (take && reviveHero(this.sim)) {
      hud.phase = 'play'
      this.cam.addTrauma(TRAUMA_LIGHT)
      if (flasks) giveReviveFlasks(this.sim)
      // The Hollows ask again at the next fall (`offerSecondWind` knows how many there may be).
      if (this.hollowsRun) this.windAsked = false
      // The tutorial level's revive is free and as many as it takes: the next fall is asked about again,
      // and the foes that felled the hero hit softer from here on.
      if (this.tutorialLevel) {
        this.windAsked = false
        grantMercy(this.sim)
      }
    }
  }

  // ─── The frame ─────────────────────────────────────────────────────────────

  render(alpha: number, dt: number): void {
    const sim = this.sim
    const hero = sim.hero.unit
    if (this.late.size || this.lateKinds.size || this.plain.size) this.pumpLate(dt)
    // Effects slow with the hit-stop (so the frozen frame reads) but never stop.
    const fxDt = this.stop > 0 ? dt * 0.2 : dt * Math.min(slowMoScale(this.slowT), this.finT < FINISHER_S ? finisherScale(this.finT) : 1, rideTimeScale(sim))
    this.time += fxDt
    const a = this.stop > 0 ? 1 : alpha

    const hx = hero.px + (hero.x - hero.px) * a
    const hz = hero.pz + (hero.z - hero.pz) * a
    // A conversation eases the view from the hero to a frame for both speakers.
    const tk = this.talkFrame(hx, hz, dt)
    // A place built behind the veil (or by the recorder) may have set its own ground since.
    setGround(this.field)
    // A nudge may lean the view toward a chest nearby (`coach/nudgeFx.ts`).
    const peek = peekOffset(dt, hx, hz)
    const shot = this.camShot ?? this.descentShot() ?? this.celebrateShot(dt) ?? this.assaultShot(hx, hz, dt) ?? this.chaseShot(dt) ?? this.helpShot(dt) ?? this.strafeShot()
    // A film of the scene's own (the descent, the siege's panorama, the cut to the cages, a scripted shot): the HUD's corners step
    // aside, the stick too (#playtest-weakspots round 2 #6).
    hud.film = !!(this.sim.descent || (this.sim.assault && this.sim.assault.phase === 'panorama') || this.camShot || this.helpShotT >= 0 || this.strafeT >= 0)
    if (shot) { this.vistaLean(hx, hz, dt, true); this.cam.follow(shot.x, shot.z, 0, 0, dt, groundAt(shot.x, shot.z)) } else {
      const vista = this.vistaLean(hx, hz, dt, tk > 0.01)
      const lean = this.bossLean(hx, hz, dt, tk)
      const ride = this.rideLean(dt)
      this.cam.follow(hx + this.talkDx * tk + peek.x + lean.x + ride.x + vista.x, hz + this.talkDz * tk + peek.z + lean.z + ride.z + vista.z, hero.vx, hero.vz, dt, groundAt(hx, hz))
    }
    if (shot && !this.camShot) this.cam.zoom = this.sim.descent ? this.descentZoom : this.sim.celebrate ? this.celebrateZoom : this.sim.chase ? this.chaseZoom : this.strafeT >= 0 && this.helpShotT < 0 ? HELP_SHOT_ZOOM : this.assaultZoom
    this.cam.update(dt)
    if (this.town) this.stepTownPicture(dt)
    updateCelFrame(this.camera, this.cam.refDepth)
    // Scenery between the camera and the hero opens round them (a tall rock at a field's near edge).
    updateSeeThrough(this.camera, hx, groundAt(hx, hz), hz, hero.alive, this.camera.aspect)
    this.seeFoes.length = 0
    if (hero.alive && this.setup.kind !== 'town') for (const u of sim.units) {
      if (u.alive && u.team === 1 && u.awake && this.seeFoes.length < 12 && Math.hypot(u.x - hx, u.z - hz) < 11) this.seeFoes.push({ x: u.x, y: groundAt(u.x, u.z), z: u.z })
    }
    updateSeeFoes(this.camera, this.seeFoes, fxDt)

    // Things far outside the view are not posed or drawn: past the camera's
    // reach, or wholly outside the picture (a rig is not culled by three: its
    // bounds would be its rest pose's).
    const reach = this.cam.dist * this.cam.zoom * 0.62 + 7
    const reach2 = reach * reach
    viewProj.multiplyMatrices(this.camera.projectionMatrix, this.camera.matrixWorldInverse)
    frustum.setFromProjectionMatrix(viewProj)
    this.warmStep()
    this.still.update(frustum)
    this.bars.begin(dt)
    this.town?.begin()
    // Capes hang in this place: off its walls, its furniture and whoever stands about (#302).
    let n = 0
    if (this.capes) for (const u of sim.units) if (u.alive && !u.stunt) {
      const b = this.inWay[n] ?? (this.inWay[n] = { x: 0, z: 0, r: 0, h: 0 })
      b.x = u.x; b.z = u.z; b.r = u.r * 0.6; b.h = u.h
      n++
    }
    this.inWay.length = n
    setCapeWorld(sim.grid, this.inWay)
    for (const [id, w] of this.views) {
      const u = sim.get(id)
      if (!u || w.v.gone) { this.dropView(id); continue }
      const x = u.px + (u.x - u.px) * a
      const z = u.pz + (u.z - u.pz) * a
      const dx = x - this.cam.target.x
      const dz = z - this.cam.target.z
      let seen = dx * dx + dz * dz < reach2
      if (seen) {
        // Room for a raised weapon, a cape, a knock-up and a big swing's trail.
        const s = Math.max(1, w.v.scale)
        bound.radius = (u.h + u.r) * s + 1.2 + Math.max(0, w.v.float)
        bound.center.set(x, groundAt(x, z) + u.h * s * 0.5 + (u.stunt?.lift ?? 0), z)
        seen = frustum.intersectsSphere(bound)
      }
      w.v.rig.root.visible = seen
      // Its ~30 bones are not walked by the scene's matrix update either.
      w.v.rig.root.matrixWorldAutoUpdate = seen
      w.shadow.visible = seen && u.alive
      if (!seen) continue
      // A townsperson's loop, held prop and bubble are set before the pose is made.
      if (u.rank === 'npc') this.town?.pose(w.v, u, fxDt)
      else if (this.helpScene?.chief === u.id) this.chiefPose(w.v)
      else if (this.fires.length && u.team === 1) this.restPose(w.v, u, fxDt)
      animate(w.v, u, x, z, this.time, fxDt)
      if (u.rank === 'npc') this.town?.hold(w.v, u, fxDt)
      // Swing trails, muzzle flashes and the like are read off the pose just made.
      trackUnit(this.vfx, w.v, u)
      placeBlobShadow(w.shadow, w.v.x, w.v.z)
      if (!this.hideBars && u.alive && u.rank !== 'npc' && (u.rank !== 'hero') && (u.awake || u.hp < u.s.maxHp) && id !== this.plateBoss) {
        // The frame says how special it is (D42); allies are green, the hero's own summons teal.
        const ours = u.team === 0
        // A helper's bar shows only while he is being hurt; on a phone the group shares one (#fix-5).
        if (ours && !this.helperBar(u, w.v.x, w.v.z, w.v.float)) continue
        const rank: BarRank = ours ? BAR_RANK.ally : barRank(u)
        const col = ours ? (u.ownerId === hero.id ? '#3fd8c8' : '#5fe08a') : rank === BAR_RANK.elite ? '#ffb02a' : rank === BAR_RANK.champion ? '#ff7a3a' : '#ff5a5a'
        this.bars.add(
          id, w.v.x, groundAt(w.v.x, w.v.z) + u.h * w.v.scale / Math.max(0.5, w.v.scale) + 0.45 + w.v.float + (rank === BAR_RANK.boss ? 0.25 : 0), w.v.z,
          u.hp / u.s.maxHp, u.shield / u.s.maxHp, col, Math.min(1.5, 0.7 + u.r * 0.7), rank,
          // Every enemy's level, on its tier's colour against the hero's (#77).
          ours ? 0 : barBadge(u.level, unitLevelTier(u.level, sim.hero.level))
        )
      }
    }
    this.sharedHelperBar()
    // An invaded zone's pylons are props, not rigs: their bars once struck.
    for (const id of sim.pylons) {
      const p = sim.live(id)
      if (!p || p.hp >= p.s.maxHp) continue
      this.bars.add(id, p.x, groundAt(p.x, p.z) + p.h + 0.4, p.z, p.hp / p.s.maxHp, 0, '#ff5a5a', 1.1, barRank(p), barBadge(p.level, unitLevelTier(p.level, sim.hero.level)))
    }
    // The siege's props that can be struck: a ram's bar always, a ballista's once hurt (the gate's is the HUD's).
    if (sim.siege) {
      for (const r of sim.siege.rams) {
        const p = sim.live(r.id)
        if (p) this.bars.add(p.id, p.x, groundAt(p.x, p.z) + p.h + 0.5, p.z, p.hp / p.s.maxHp, 0, '#ffb02a', 1.3, BAR_RANK.elite, barBadge(p.level, unitLevelTier(p.level, sim.hero.level)))
      }
      for (const id of sim.siege.ballistas) {
        const p = id ? sim.live(id) : undefined
        if (p && p.hp < p.s.maxHp) this.bars.add(p.id, p.x, groundAt(p.x, p.z) + 1.9, p.z, p.hp / p.s.maxHp, 0, '#5fe08a', 1, BAR_RANK.ally, 0)
      }
    }
    this.bars.end()
    setCapeWorld(null)
    this.town?.update(fxDt, hx, hz, sim.get(this.talkNpc), this.cam.target.x, this.cam.target.z)
    // DEV: the recorder's textless cut hides what the renderer itself paints.
    if (PREVIEW_FEED === 'pure') { this.bars.mesh.visible = false; this.markers.root.visible = false }
    this.statusFx(fxDt)
    this.orbs.update(hero.alive ? hero.statuses : NO_STATUSES, hx, hz, hero.r, hero.h, fxDt, this.time, this.camera, groundAt(hx, hz))

    // ── Markers ──
    const live = hero.alive && (!sim.ended || (sim.ended === 'victory' && !sim.leaving))
    this.markers.hero(hx, hz, hero.r, live && !this.sim.descent)
    const tgt = chaseMark(sim) ?? sim.live(sim.hero.order.targetId) ?? sim.live(this.hoverId)
    if (tgt && tgt.rank !== 'hero') this.markers.target(tgt.px + (tgt.x - tgt.px) * a, tgt.pz + (tgt.z - tgt.pz) * a, tgt.r, true, tgt.team === 1, tgt.team === 1 ? Math.max(0, barRank(tgt) - 1) as 0 | 1 | 2 | 3 : 0)
    else this.markers.target(0, 0, 1, false)
    // The siege's storming party on green rings: they look like the goblins they storm (#playtest-weakspots #10).
    const asl = sim.assault
    if (asl && asl.phase !== 'panorama' && asl.phase !== 'done') {
      this.allyMarks.length = 0
      for (const r of asl.rebels) { const u = sim.get(r.unit); if (u && u.alive) this.allyMarks.push(u) }
      this.markers.allies(this.allyMarks)
      this.allyMarksOn = true
    } else if (this.allyMarksOn) { this.allyMarks.length = 0; this.markers.allies(this.allyMarks); this.allyMarksOn = false }
    const i = this.input
    if (live && i.held && i.dragging && this.cam.screenToGround(i.ptrX, i.ptrY, ground)) {
      const snap = sim.live(this.hoverId)
      this.markers.drag(true, hx, hz, snap ? snap.x : ground.x, snap ? snap.z : ground.z, !!snap)
    } else this.markers.drag(false)
    // A skill being dragged out of its button: where it would land.
    if (live && i.aimSlot >= 0 && i.aimLive && this.cam.screenToGround(i.aimX, i.aimY, ground)) {
      const def = SKILL_BY_ID[sim.hero.skills[i.aimSlot] ?? '']
      if (def) {
        let ax = ground.x
        let az = ground.z
        const d = Math.hypot(ax - hx, az - hz)
        const inRange = def.range <= 0 || d <= def.range + 0.4 || def.target === 'enemy'
        if (def.target === 'ground' && d > def.range && d > 1e-3) { ax = hx + ((ax - hx) / d) * def.range; az = hz + ((az - hz) / d) * def.range }
        if (def.target === 'self') { ax = hx; az = hz }
        this.markers.aim(true, hx, hz, def.range, ax, az, def.target === 'dir' ? 0 : def.radius ?? (def.target === 'enemy' ? 0.9 : 0), def.color, inRange)
      } else this.markers.aim(false)
    } else this.markers.aim(false)
    this.markers.way(dt, hintGeo.talk.on || hintPath.lead, hx, hz, hintPath.world, hintPath.world.length >> 1)
    this.markers.update(dt)

    this.vfx.syncProjectiles(sim.projectiles, a, fxDt)
    // The volleys over the bridge (`sim/gorge.ts`): each arrow on its line, from the bow down to the mark.
    if (sim.gorge?.arrows.length) {
      for (const ar of sim.gorge.arrows) {
        if (ar.done) continue
        const k = ar.d / ar.len
        const ax = ar.x0 + (ar.x1 - ar.x0) * k
        const az = ar.z0 + (ar.z1 - ar.z0) * k
        const y0 = groundAt(ar.x0, ar.z0) + 1.25
        const y1 = groundAt(ar.x1, ar.z1) + 0.3
        this.vfx.arrowAt(ax, y0 + (y1 - y0) * k, az, ((ar.x1 - ar.x0) / ar.len) * GORGE.speed, ((y1 - y0) / ar.len) * GORGE.speed, ((ar.z1 - ar.z0) / ar.len) * GORGE.speed, fxDt)
      }
    }
    this.vfx.update(fxDt, sim.time)
    if (sim.exitLight && !this.exitFx) this.exitFx = new ExitLightFx(this.scene, this.vfx.particles, this.low)
    this.exitFx?.update(fxDt, sim.exitLight, sim.leaving)
    this.walls.update(fxDt)
    this.props?.update(fxDt, hx, hz)
    this.siegeProps?.update(fxDt)
    this.assaultProps?.update(fxDt)
    this.chaseProps?.update(fxDt)
    // The bow comes into his hands on the wagon and goes when he jumps off (#260).
    if (sim.chase && sim.chase.bow !== this.chaseBow) { this.chaseBow = sim.chase.bow; this.restyleHero() }
    this.underProps?.update(fxDt, a)
    this.rideProps?.update(fxDt, a)
    this.tricksFx?.update(fxDt)
    // The mimic's hop: a thud for every landing, at the beat of its stride.
    for (const m of this.sim.mimics) {
      const u = this.sim.get(m.unit)
      if (!u || !u.alive || u.anim !== 'walk') continue
      const beat = Math.floor(this.sim.time / 0.349)
      if (beat !== this.mimicBeat.get(m.unit)) { this.mimicBeat.set(m.unit, beat); sfx('mimicHop', this.pan(u.x), 0.9) }
    }
    this.celebrateProps?.update(fxDt)
    this.descentProps?.update(fxDt)
    this.rebelProps?.update(fxDt)
    this.waveProps?.update(fxDt)
    if (this.crowd) {
      // A wave fought to its end: the crowd is on its feet (#117).
      if (sim.wave.cleared > this.crowdCleared) {
        this.crowdCleared = sim.wave.cleared
        this.crowd.cheer(hx, hz, true)
        sfx('arenaTriumph')
        sfx('crowdCheer')
      }
      this.crowd.update(fxDt, hx, hz, sim.wave.alive > 0, this.camera)
    }
    emitCrumbs(sim, this.vfx.particles, fxDt, this.low || fxLevel() >= 1)
    if (this.chestOpen > 0 && this.chest) {
      this.chestOpen = Math.min(1, this.chestOpen + dt * 2.2)
      const k = this.chestOpen
      this.chest.lid.rotation.x = -1.9 * (1 - (1 - k) * (1 - k))
      if (k > 0.3 && k < 0.36) this.vfx.levelUp(this.chest.root.position.x, this.chest.root.position.z)
    }
    this.ambient(fxDt)
    this.markRotten(fxDt)

    const r = getRenderer()
    r.clear()
    r.render(this.scene, this.camera)
    this.renderXray(r, tgt)

    // ── HUD ──
    if (this.project(hx, 1.6, hz, screen)) { hudLive.heroX = screen.x; hudLive.heroY = screen.y }
    this.hudT -= dt
    if (this.hudT <= 0) {
      this.hudT = 1 / 15
      this.syncHud(false)
    }
    const h = sim.hero
    for (let s = 0; s < ACTIVE_SLOTS; s++) { hudLive.cd[s] = h.cd[s]!; hudLive.cdMax[s] = h.cdMax[s]! }
    hudLive.potionCd = h.potionCd
    hudLive.potionCdMax = POTION_CD
    hudLive.elixirCd = h.elixirCd
    hudLive.elixirCdMax = POTION_CD
    hudLive.rollCd = h.rollCd
    hudLive.rollCdMax = ROLL_CD
    hudLive.manaPotionCd = h.manaPotionCd
    hudLive.manaPotionCdMax = POTION_CD
    tickHud(dt)
  }

  /**
   * The rotten pillars of Tusker's hall (#EXT-4) named by his hint, shown for what they are (#playtest-weakspots #9: nobody found
   * one): while Tusker fights, a ring of crumbling amber opens round each one now and then, dust falling off it.
   */
  private rotT = 0
  /** Seconds the hint's pillar (the one nearest the hero when the hint came) still pulses gold (#playtest-weakspots round 2 #3). */
  private pillarPointT = 0
  private markRotten(dt: number): void {
    const sim = this.sim
    if (!sim.walls.length) return
    this.rotT -= dt
    if (this.pillarPointT > 0) this.pillarPointT -= dt
    if (this.rotT > 0) return
    // Quicker and wider than before (round 2: still nobody found one), and quicker yet while the hint points.
    this.rotT = this.pillarPointT > 0 ? 0.6 : 1.1
    if (!sim.units.some(u => u.alive && u.awake && u.kind === 'tusker')) return
    const w = sim.grid.w
    const h = sim.hero.unit
    let near = -1
    let nd = Infinity
    sim.walls.forEach((wall, q) => {
      const k = wall.cells[0]
      if (wall.fx !== 'beam' || k === undefined) return
      const d = Math.hypot(((k % w) + 0.5) * CELL - h.x, (Math.floor(k / w) + 0.5) * CELL - h.z)
      if (d < nd) { nd = d; near = q }
    })
    sim.walls.forEach((wall, q) => {
      if (wall.fx !== 'beam') return
      const k = wall.cells[0]
      if (k === undefined) return
      const x = ((k % w) + 0.5) * CELL
      const z = (Math.floor(k / w) + 0.5) * CELL
      const pointed = this.pillarPointT > 0 && q === near
      if (pointed) this.vfx.ring(x, z, 0.5, 3, '#ffd24a', 0.9, 0.12)
      else if (this.pillarPointT <= 0) this.vfx.ring(x, z, 0.4, 2.1, '#e0a040', 0.8, 0.09)
      if (!this.low) this.vfx.particles.emit({ x, y: 2.6, z, vx: 0, vy: -0.4, vz: 0, color: pointed ? '#ffe08a' : '#b39a7a', size: pointed ? 0.34 : 0.24, sizeEnd: 0.05, life: 1.1, gravity: 2 })
    })
  }

  /**
   * The lean toward a boss (#playtest-weakspots #5): with an awake boss (or an elite he is on) within `BOSS_LEAN_R`, the view's middle
   * moves a share of the way from the hero toward it, at most `BOSS_LEAN_MAX`, and the most when the boss is below him (the skill bar's
   * side); eased in and out. Not in a talk or while a lesson holds the scene (the view never moves under a lesson, #playtest-weakspots #3).
   */
  private leanX = 0
  private leanZ = 0
  private readonly leanOut = { x: 0, z: 0 }
  /**
   * The Hollows' cart run: the view eases ahead along the rails while the cart rolls (the way ahead, not the way behind), and further
   * once the crate is warned of (drawing back a little), so the crate is in the picture when the world slows for it, not a second later.
   */
  private underRideK = 0
  private rideLean(dt: number): { x: number; z: number } {
    const r = this.sim.ride
    let tx = 0
    let tz = 0
    const crate = !!r && r.stage === 'ride' && r.warn !== ''
    const was = this.rideZoomK
    this.rideZoomK = Math.max(0, Math.min(1, was + (crate ? dt : -dt) * 1.6))
    if (this.rideZoomK > 0) {
      const e = this.rideZoomK * this.rideZoomK * (3 - 2 * this.rideZoomK)
      this.cam.zoom = 1 + (RIDE_CRATE_ZOOM - 1) * e
    } else if (was > 0) this.cam.zoom = 1
    if (r && r.stage === 'ride') {
      const p = railPoint(r.path, r.s, this.rideAt)
      tx = Math.sin(p.yaw) * r.dir * RIDE_LEAN
      tz = Math.cos(p.yaw) * r.dir * RIDE_LEAN
    }
    // The Undercroft's train (owner, 2026-12-14: "the player actually has a chance at dodging the barrels"): the view draws back
    // and looks up the rails, the train at the picture's bottom edge and the way ahead filling the rest.
    const uc = this.sim.under?.cart
    const under = !!uc && (uc.stage === 'ride' || uc.stage === 'board')
    const wasU = this.underRideK
    this.underRideK = Math.max(0, Math.min(1, wasU + (under ? dt : -dt) * 1.1))
    if (this.underRideK > 0) {
      const e = this.underRideK * this.underRideK * (3 - 2 * this.underRideK)
      this.cam.zoom = 1 + (UNDER_RIDE_ZOOM - 1) * e
      // (North is up the picture and the way the train runs.)
      tz -= UNDER_RIDE_AHEAD * e
      // The haze begins just past the playfield at the usual distance (`setZoneFog`): drawn back to twice that, the whole picture
      // was in it (measured 2026-12-14: black from the train up). It goes back with the view, and comes home with it.
      this.rideFog(this.cam.zoom)
    } else if (wasU > 0) { this.cam.zoom = 1; this.rideFog(1) }
    const k = 1 - Math.exp(-dt * 2.2)
    this.rideLeanAt.x += (tx - this.rideLeanAt.x) * k
    this.rideLeanAt.z += (tz - this.rideLeanAt.z) * k
    return this.rideLeanAt
  }

  /** The scene's haze at `k` times its own distances (1: as the place set it). */
  private fogHome: { near: number; far: number } | null = null
  private rideFog(k: number): void {
    const fog = this.scene.fog as { near?: number; far?: number } | null
    if (!fog || fog.near === undefined || fog.far === undefined) return
    this.fogHome ??= { near: fog.near, far: fog.far }
    fog.near = this.fogHome.near * k
    fog.far = this.fogHome.far * k
    if (k === 1) this.fogHome = null
  }

  private bossLean(hx: number, hz: number, dt: number, talk: number): { x: number; z: number } {
    const sim = this.sim
    let tx = 0
    let tz = 0
    const still = talk > 0.01 || this.potionStop || this.dodgeStop || this.bashStop || this.prepStop || sim.ended || !sim.hero.unit.alive
    if (!still) {
      const on = sim.live(sim.hero.order.targetId)
      let best: Unit | null = null
      let bd = BOSS_LEAN_R
      for (const u of sim.units) {
        if (!u.alive || u.team !== 1 || !u.awake || outOfReach(u)) continue
        if (u.rank !== 'boss' && !(u === on && (u.rank === 'elite' || u.champion))) continue
        // Under the floor (the Bore Mole's dive): it comes up where the hero stands, so the view stays on him (round 2 #11: leaning
        // to the buried mole had it surface under the skill buttons).
        if (u.boss?.mode === 'air' && (u.boss.alt ?? 0) > 0.5) continue
        const d = Math.hypot(u.x - hx, u.z - hz)
        if (d < bd) { bd = d; best = u }
      }
      if (best) {
        const dx = best.x - hx
        const dz = best.z - hz
        // Below him (toward the camera) it leans further: that is where the skill bar covers the picture.
        const k = dz > 0 ? (dx > 0 ? BOSS_LEAN_CORNER : BOSS_LEAN_BELOW) : BOSS_LEAN_SHARE
        tx = dx * k
        tz = dz * k
        const l = Math.hypot(tx, tz)
        if (l > BOSS_LEAN_MAX) { tx *= BOSS_LEAN_MAX / l; tz *= BOSS_LEAN_MAX / l }
      } else {
        // The Hollows' waiting cart, when it is below him or in the skill bar's corner: the view leans to show it
        // (#playtest-weakspots round 2 #7: on a phone it sat under the skill bar).
        const st = rideStation(sim)
        if (st && Math.hypot(st.x - hx, st.z - hz) < 12 && st.z > hz) {
          const k = st.x > hx ? BOSS_LEAN_CORNER : BOSS_LEAN_BELOW
          tx = (st.x - hx) * k
          tz = (st.z - hz) * k
          const l = Math.hypot(tx, tz)
          if (l > BOSS_LEAN_MAX) { tx *= BOSS_LEAN_MAX / l; tz *= BOSS_LEAN_MAX / l }
        }
      }
    }
    // Never so far that the hero leaves the picture's middle: at most LEAN_SCREEN_Y of the height up or down from the middle and
    // LEAN_SCREEN_X of the width aside (#playtest-weakspots round 2 #11: on a phone the Bore Mole's lean put him at the top edge,
    // under the boss bar).
    const ppm = this.cam.pxPerMetre
    if (ppm > 0) {
      const zMax = (LEAN_SCREEN_Y * this.cam.height) / (ppm * Math.sin(CAM_PITCH))
      const xMax = (LEAN_SCREEN_X * this.cam.width) / ppm
      tz = Math.max(-zMax, Math.min(zMax, tz))
      tx = Math.max(-xMax, Math.min(xMax, tx))
    }
    const e = 1 - Math.exp(-dt * 1.6)
    this.leanX += (tx - this.leanX) * e
    this.leanZ += (tz - this.leanZ) * e
    this.leanOut.x = this.leanX
    this.leanOut.z = this.leanZ
    return this.leanOut
  }

  /**
   * The silhouettes over the frame (#playtest-weakspots #5): the hero (gold), the foe he is on and every awake boss near (red),
   * and the nearest closed chest (gold), wherever something stands between them and the camera. Not in a film.
   */
  private renderXray(r: WebGLRenderer, tgt: Unit | undefined): void {
    const sim = this.sim
    const x = this.xray
    x.begin()
    const film = !!(sim.celebrate || sim.descent || (sim.assault && sim.assault.phase === 'panorama') || this.camShot)
    const hero = sim.hero?.unit
    if (!film && hero?.alive) {
      const hv = this.views.get(hero.id)
      if (hv) x.add(hv.v.rig.root, 'ally')
      if (tgt && tgt.alive && tgt.team === 1) {
        const tv = this.views.get(tgt.id)
        if (tv) x.add(tv.v.rig.root, 'foe')
      }
      for (const u of sim.units) {
        if (!u.alive || u.rank !== 'boss' || !u.awake || u === tgt || Math.hypot(u.x - hero.x, u.z - hero.z) > 24) continue
        const bv = this.views.get(u.id)
        if (bv) x.add(bv.v.rig.root, 'foe')
      }
      const chest = this.props?.nearChest(hero.x, hero.z, 13)
      if (chest) x.add(chest, 'ally')
    }
    x.render(r, this.camera)
  }

  /**
   * The town's map (#292): one piece a frame, once the far scenery is on the GPU, so no frame waits for an upload. A paused town
   * (`dt` 0: its map has just been opened) draws one frame and stops: what is missing is taken in that one.
   */
  private stepTownPicture(dt: number): void {
    if (!this.entered || (dt > 0 && this.warmQueue.length)) return
    const frame = townFrame(this.plan)
    const size = pictureSize(frame, window.innerWidth, window.innerHeight, screenDpr())
    // Taken already, and with enough pixels for the window as it is now.
    if (!this.picture && townShot.plan === this.plan && (townShot.canvas?.width ?? 0) >= size.w * 0.98) return
    const pic = this.picture ??= new TownPicture(frame, size)
    const own = new Set<Object3D | undefined>([this.terrain.root, this.town!.root, this.baked.root, this.props?.root])
    this.town!.asPicture(() => {
      do pic.step(getRenderer(), this.scene, o => own.has(o), f => this.still.update(f)); while (dt === 0 && !pic.done && !getRenderer().getContext().isContextLost())
    })
    if (!pic.done) return
    townShot.canvas = pic.canvas
    townShot.plan = this.plan
    this.picture = null
  }

  /** What every unit is under, shown on its body (`Vfx.statusTells`), and the hero's footfalls. */
  private statusFx(dt: number): void {
    const ps = this.vfx.particles
    for (const u of this.sim.units) {
      if (u.alive && (u.statuses.length || u.shield > 0)) this.vfx.statusTells(u, dt)
      // A boss stands in its own light.
      if (u.alive && u.rank === 'boss' && u.team === 1) this.vfx.aura(u.x, u.z, u.r * 2.6, ENEMY_BY_ID[u.kind]?.color ?? '#ff5a5a', dt)
    }
    // The hero's footfalls.
    const hero = this.sim.hero.unit
    if (hero.alive && hero.anim === 'walk') {
      this.stepSfx -= dt
      if (this.stepSfx <= 0) { this.stepSfx = 0.3; ps.emit({ x: hero.x, y: 0.08, z: hero.z, vy: 0.6, color: '#e8dcc8', size: 0.3, sizeEnd: 0.7, life: 0.28 }) }
    }
  }

  /** Motes in the air round the camera: fireflies, embers, snow. */
  private ambient(dt: number): void {
    // The effects ladder's last rung: no motes at all.
    if (fxLevel() >= 3 || Math.random() > dt * (this.low || fxLevel() >= 1 ? 1.5 : 5)) return
    const t = this.cam.target
    const x = t.x + (Math.random() - 0.5) * 22
    const z = t.z + (Math.random() - 0.5) * 22
    this.vfx.particles.emit({ x, y: 0.3 + Math.random() * 2.5, z, vx: (Math.random() - 0.5) * 0.4, vy: 0.15 + Math.random() * 0.3, vz: (Math.random() - 0.5) * 0.4, color: this.terrain.theme.mote, size: 0.16, sizeEnd: 0.03, life: 2 + Math.random() * 2 })
  }

  /**
   * Coins are the player's the moment they are picked up: they go into the
   * purse at once, so a trainer or a shop met inside the visit sees them. The
   * hero's run total (`sim.hero.gold`) stays the visit's tally for the result
   * screen and its "triple the purse" offer, which pays twice that on top.
   */
  /**
   * The hero keeps a piece of the Goblin King's hoard: it goes into this
   * visit's finds (banked with the rest, shown on the result screen with its
   * Equip button), and the finale chest no longer rolls a piece of gear of
   * its own, only its purse.
   */
  claimHoard(id: string): void {
    const sim = this.sim
    const h = sim.hero
    if (!h.items.includes(id)) h.items.push(id)
    sim.owned.add(id)
    for (const c of sim.chests) if (c.role === 'finale') c.loot = c.loot.filter(d => d.kind !== 'item')
    sim.emit({ t: 'loot', x: h.unit.x, z: h.unit.z, gold: 0, item: id })
  }

  /**
   * Whether this scene pays the hero's XP and gold into the profile as they are earned. Off for the intro's film (a scene that is
   * not a visit): its fight would level the new save to 4 and the opening level would no longer be the first-timer's tutorial.
   */
  banksRun = true
  /** The level the hero was when the visit began (the result screen's "level up" counts from it, the profile having leveled on the way). */
  levelStart = 1
  /** XP of this run already paid into the profile, and what a reload's earlier run had paid (the first of it is not paid twice). */
  bankedXp = 0
  private xpCredit = 0

  /** Pay the XP earned since the last time into the profile, now: a kill counts at once, in the hero screen too (the profile levels with it). */
  bankRunXp(): void {
    if (!this.banksRun) return
    const xp = this.sim.hero.xp
    const d = xp - this.bankedXp
    if (d <= 0) return
    const pay = Math.max(0, xp - Math.max(this.bankedXp, this.xpCredit))
    this.bankedXp = xp
    profile.meta.visitXp = { key: this.visitKey, xp: Math.max(xp, this.xpCredit) }
    if (pay > 0) grantProfileXp(pay)
    saveProfile()
  }

  /**
   * The finds of this visit already put in the bag, each with what it came to (a second copy of one owned is gold). Owner: "why do I
   * have to wait till the result screen to find items in my inventory? I want to equip items directly when I find them". The
   * visit's end counts these as given (`VisitTally.itemsBanked`) and lists them on the result screen as before.
   */
  bankedItems: { id: string; added: boolean; gold: number }[] = []
  /** How many finds the visit's list held when last banked (nothing to do while it is the same). */
  private itemsSeenN = 0

  /** Put every find of the visit not yet in the bag into it, now; where the game still puts better gear on by itself, it does so. */
  bankRunItems(): void {
    if (!this.banksRun) return
    const items = this.sim.hero.items
    if (items.length === this.itemsSeenN) return
    this.itemsSeenN = items.length
    const seen = new Map<string, number>()
    for (const b of this.bankedItems) seen.set(b.id, (seen.get(b.id) ?? 0) + 1)
    const want = new Map<string, number>()
    let any = false
    for (const id of items) {
      const n = (want.get(id) ?? 0) + 1
      want.set(id, n)
      if (n <= (seen.get(id) ?? 0)) continue
      const r = gainItem(id)
      this.bankedItems.push({ id, added: r.added, gold: r.gold })
      seen.set(id, n)
      any = true
    }
    if (!any) return
    // On by itself only where the game does that at the result screen too (until the Woods): elsewhere it waits in the bag, marked new.
    const on = autoEquipOn() ? autoEquipBetter() : []
    if (on.length) {
      refreshHeroStats(this.sim, this.heroBuildNow())
      void this.restyleSoon()
    }
    saveProfile()
  }

  bankRunGold(): void {
    if (!this.banksRun) return
    const gold = this.sim.hero.gold
    const d = gold - this.bankedGold
    if (!d) return
    // A reloaded visit: its first `goldCredit` coins were paid before the reload (the ledger is saved with the purse).
    const pay = d > 0 ? Math.max(0, gold - Math.max(this.bankedGold, this.goldCredit)) : d
    profile.gold = Math.max(0, profile.gold + pay)
    this.bankedGold = gold
    if (gold > 0) profile.meta.visitGold = { key: this.visitKey, gold: Math.max(gold, this.goldCredit) }
  }

  /** Mirror the fight into the reactive HUD state. */
  /**
   * A skill never cast yet (`coach/skillNudge.ts`): its time runs in places with fighting (a level, an encounter, the arena; not a
   * town, a film, a ride or the siege's ram), and its button bounces once it has waited long enough with a foe near.
   */
  private noFoeSaidT = -99
  private stepSkillNudge(dt: number): void {
    const sim = this.sim
    const h = sim.hero
    const u = h.unit
    const fight = this.setup.kind === 'zone' && u.alive && !sim.ended && !this.talkOn && !hud.film && !sim.celebrate && !sim.descent && !sim.chase && !u.noFight && !(sim.assault && sim.assault.phase !== 'play') && !(sim.under && sim.under.cart.on)
    if (!fight || dt <= 0) { if (hud.skillNudge !== -1) hud.skillNudge = -1; return }
    const near = sim.units.some(e => e.alive && e.team === 1 && e.awake && e.rank !== 'npc' && Math.hypot(e.x - u.x, e.z - u.z) < SKILL_NUDGE_FOE_M)
    const slot = stepSkillNudge(h.skills.slice(0, ACTIVE_SLOTS), s => slotState(sim, s).ready, near, id => profile.tips[usedTip(id)] === true, dt)
    if (hud.skillNudge !== slot) hud.skillNudge = slot
  }

  private syncHud(force: boolean): void {
    this.bankRunItems()
    this.bankRunGold()
    this.bankRunXp()
    const sim = this.sim
    const h = sim.hero
    const u = h.unit
    hud.hp = Math.max(0, Math.ceil(u.hp))
    hud.maxHp = u.s.maxHp
    hud.shield = Math.round(u.shield)
    hud.mana = Math.floor(u.mana)
    hud.maxMana = u.s.maxMana
    hud.heat = h.usesHeat ? Math.round(h.heat) : -1
    hud.overheated = h.overheatT > 0
    hud.level = h.level
    hud.gold = profile.gold
    hud.rested = h.rested > 0
    hud.potions = h.potions
    hud.potionsMax = h.potionsMax
    hud.potionReady = h.potionCd <= 0
    hud.manaPotions = h.manaPotions
    hud.manaPotionMax = h.manaPotionsMax
    hud.manaPotionReady = h.manaPotionCd <= 0
    hud.elixir = h.elixirPick
    hud.elixirs = h.elixirPick ? h.elixirs[h.elixirPick] ?? 0 : 0
    hud.elixirKinds = Object.values(h.elixirs).filter(n => n > 0).length
    hud.elixirReady = h.elixirCd <= 0
    let changed = force
    const next: SkillSlotView[] = []
    for (let s = 0; s < ACTIVE_SLOTS; s++) {
      const st = slotState(sim, s)
      const v: SkillSlotView = { id: h.skills[s] ?? '', ready: st.ready, noMana: st.noMana, locked: st.locked, active: false }
      const cur = hud.skills[s]
      if (!cur || cur.id !== v.id || cur.ready !== v.ready || cur.noMana !== v.noMana || cur.locked !== v.locked) changed = true
      next.push(v)
    }
    if (changed) hud.skills = next
    const st = heroStatusView(u.statuses)
    if (!sameChips(st, hud.statuses)) hud.statuses = st
    hud.chi = u.statuses.find(s => s.id === 'chi')?.n ?? 0
    // The bar at the top names a foe the player can see: one off the picture (a goblin behind the rock, a straggler far off) is no
    // bar (#playtest-weakspots round 2 #7: a "Goblin" bar hung over an empty tunnel).
    const t0 = sim.live(h.order.targetId)
    const t = t0 && this.onScreen(t0) ? t0 : undefined
    const ts = targetStackView(t && t.team === 1 ? t.statuses : undefined)
    if (!sameChips(ts, hud.targetStacks)) hud.targetStacks = ts
    hud.targetKey = t && t.team === 1 ? foeKey(sim.invaded, t.kind) : ''
    hud.targetLevel = t?.level ?? 0
    hud.targetTier = unitLevelTier(t?.level ?? 0, h.level)
    hud.targetHp01 = t ? t.hp / t.s.maxHp : 0
    hud.targetElite = t?.rank === 'elite'
    let boss: Unit | undefined
    // A zone may hold several bosses (a branch boss, the finale's, roadmap
    // #70): the plate shows the nearest one that is up.
    let bossD = Infinity
    for (const e of sim.units) {
      if (!e.alive || e.rank !== 'boss' || e.team !== 1 || !e.awake || e.boss?.mode === 'exit') continue
      const d = Math.hypot(e.x - u.x, e.z - u.z)
      if (d < bossD) { bossD = d; boss = e }
    }
    // A first-timer's first boss: what follows the fight (the level-up, the
    // loot, the book) has its art moved to the head of the idle queue (D149).
    if (boss && !hud.bossKey && !this.bossArt && profile.stats.runs === 0) { this.bossArt = true; queueEarlyArt(true) }
    hud.bossKey = boss ? foeKey(sim.invaded, boss.kind) : ''
    hud.bossKind = boss?.kind ?? ''
    this.plateBoss = boss?.id ?? 0
    hud.bossFinale = !!boss && !!sim.groupById(boss.group)?.finale
    if (!this.bossMet && this.bossRetryOk()) {
      // Any of the finale's pack awake (an elite leader shows no plate): the boss fight is reached.
      for (const e of sim.units) if (e.alive && e.team === 1 && e.awake && sim.groupById(e.group)?.finale) { this.meetBoss(); break }
    }
    // The opening boss wakes: the level-up the first fights banked is paid out now (a breather before the fight, shown with the
    // burst and the toast), instead of waiting for the result screen with the hero at level 1 through the whole boss fight.
    if (boss && sim.holdLevelUp && this.setup.kind === 'zone' && this.setup.tutorial) {
      sim.holdLevelUp = false
      const was = h.level
      grantXp(sim, 1)
      // The goblin rush paid level 2 early (#277): when what was banked since is no new level, the breather comes all the same.
      if (h.level === was && h.unit.alive) {
        const got = h.unit.s.maxHp - h.unit.hp
        h.unit.hp = h.unit.s.maxHp
        h.unit.mana = h.unit.s.maxMana
        if (got >= 1) sim.emit({ t: 'heal', tgt: h.unit.id, x: h.unit.x, z: h.unit.z, h: h.unit.h, amount: Math.round(got) })
      }
    }
    hud.bossHp01 = boss ? boss.hp / boss.s.maxHp : 0
    hud.bossLevel = boss?.level ?? 0
    hud.bossTier = unitLevelTier(boss?.level ?? 0, h.level)
    // Where its fight changes: the script's phase lines, or an old boss's one.
    const lines = !boss ? [] : boss.boss ? BOSS_SCRIPTS[boss.boss.script]?.phases ?? [] : ENEMY_BY_ID[boss.kind]?.phase2 ? [ENEMY_BY_ID[boss.kind]!.phase2!] : []
    if (lines.join() !== hud.bossPhases.join()) hud.bossPhases = [...lines]
    // The boss theme plays for exactly as long as the boss plate shows.
    setBossMusic(boss !== undefined && !sim.ended)
    hud.groupsDone = sim.groupsDone
    hud.groupsTotal = sim.groups.length
    hud.wave = sim.wave.n
    hud.arenaMod = sim.arenaMod
    // The descent and the Undercroft are staged on the Hollows' node, but they are not the Hollows (#playtest-weakspots #9).
    hud.zoneKey = this.setup.siege ? 'bastion' : this.setup.undercroft || this.setup.descent ? 'undercroft' : this.setup.zone ?? this.setup.town ?? 'arena'
    hud.zoneLevel = sim.level
    if (sim.siege) this.syncSiege()
    if (sim.assault) this.syncAssault()
    if (sim.chase) this.syncChase()
    if (sim.under) this.syncUnder()
    if (sim.ride) {
      const r = sim.ride
      if (rideHud.canRide !== r.ready) rideHud.canRide = r.ready
      const riding = r.stage === 'ride'
      if (rideHud.riding !== riding) rideHud.riding = riding
      const warn = riding && r.crate?.state === 'set' ? r.warn : ''
      if (rideHud.warn !== warn) rideHud.warn = warn
      const braced = riding && r.crate?.state === 'braced'
      if (rideHud.braced !== braced) rideHud.braced = braced
    }
    if (sim.celebrate) this.syncCelebrate()
    if (sim.descent) this.syncDescent()
    // The townsperson within reach.
    let near = ''
    if (this.setup.kind !== 'arena') {
      let bd = 3.2
      for (const n of sim.units) {
        if (n.rank !== 'npc' || !n.npc) continue
        if (this.plan.town && !townSim().townCanTalk(this.plan.town, u.x, u.z, n.x, n.z)) continue
        const d = Math.hypot(n.x - u.x, n.z - u.z)
        if (d < bd) { bd = d; near = n.npc }
      }
    }
    hud.interactKey = near
    // Walking into the town's way out leaves for the map (#131).
    if (this.setup.kind === 'town' && this.plan.town && u.alive) {
      if (!townExitAt(this.plan.town.exits, cellOf(u.x), cellOf(u.z))) this.exitArmed = true
      else if (this.exitArmed && !this.talkOn) { this.exitArmed = false; this.cb.onPanel('map') }
    }
    // The notice board in the square (#85), when nobody nearer has the word.
    const board = this.boardSpot()
    hud.interactBoard = !near && !!board && Math.hypot(board.x - u.x, board.z - u.z) < BOARD_REACH
    if (this.boardWalk && hud.interactBoard) { this.boardWalk = false; this.cb.onInteract(BOARD) }
    // A fight on: the townsfolk's Talk pins and the Mine prompt step aside (#playtest-weakspots round 2 #8: they floated over the Woods'
    // fights). An awake foe within FOES_NEAR_M that is not a dummy.
    // In the middle of the fight the objective badge names (and a moment after): the badge steps aside (owner, 2026-12-29).
    const inIt = u.alive && !sim.ended && sim.units.some(e => e.alive && e.team === 1 && e.awake && !isDummy(e) && !outOfReach(e) && Math.hypot(e.x - u.x, e.z - u.z) < AT_CAMP_M)
    if (inIt) this.atCampT = sim.time
    // (…and while the beaten boss waits for his answer: that is what there is to do.)
    hud.atCamp = inIt || (sim.spare?.phase === 'kneel' && !this.hoardAsked) || (sim.time - this.atCampT < AT_CAMP_HOLD_S && this.atCampT > 0)
    hud.foesNear = u.alive && sim.units.some(e => e.alive && e.team === 1 && e.awake && !isDummy(e) && !outOfReach(e) && Math.hypot(e.x - u.x, e.z - u.z) < FOES_NEAR_M)
    // The chest within reach, for the "Open" prompt.
    hud.interactChest = ((!sim.ended || (sim.ended === 'victory' && !sim.leaving)) && u.alive && this.props && nearChest(sim)?.tier) || ''
    // An outcrop within reach, for the "Mine" prompt (#99): not while he mines.
    hud.interactOre = (!hud.interactChest && (!sim.ended || (sim.ended === 'victory' && !sim.leaving)) && u.alive && this.props && u.action?.id !== 'mine' && nearOre(sim)?.kind) || ''
    // After the finale falls: the Leave button, whether the finale's chest is
    // open yet, and how many chests the place still holds.
    // The first level's way out says where it goes: with the teachers (they were freed), or back to town (they were sold).
    hud.leaveKey = sim.camp?.offer === 'free' ? 'level.leaveTeachers' : sim.camp?.offer === 'sold' ? 'level.leaveTown' : 'level.leave'
    hud.canLeave = (this.setup.kind === 'zone' && sim.ended === 'victory' && !sim.leaving && !campPending(sim) && !campLessonPending(sim) && this.campWordsDone && (!sim.spare?.unit || this.hoardAsked)) ||
      // The ladder (#10): between waves, from the eighth on.
      (this.setup.kind === 'arena' && !sim.ended && sim.wave.alive === 0 && sim.wave.cleared >= ARENA_WAVES)
    let left = 0
    let finaleOpen = false
    // The first visit's funnel (#178), for the portal's event sink: where do the people who leave stop?
    if (this.setup.kind === 'zone' && this.setup.tutorial) {
      const at = Math.round(sim.time)
      if (hud.bossKey) trackFtue('boss_seen', { at })
      if (!sim.hero.unit.alive) trackFtue('hero_fell', { at })
      if (sim.ended === 'victory') trackFtue('boss_down', { at })
      if (sim.cageKey?.taken) trackFtue('key_taken', { at })
    }
    for (const c of sim.chests) {
      if (c.state === 'open' && this.setup.kind === 'zone' && this.setup.tutorial) trackFtue(c.role === 'cage' ? 'cage_open' : c.role === 'finale' ? 'finale_open' : 'chest_open', { at: Math.round(sim.time) })
      if (c.role === 'finale') finaleOpen = c.state === 'open'
      if (c.state === 'closed' || c.state === 'opening') left++
    }
    hud.chestsLeft = left
    hud.finaleOpen = finaleOpen
  }

  /** The play stats (`playStats.ts`): the scene's first input, and every fall of the hero with what felled him. */
  private notePlay(): void {
    const sim = this.sim
    if (this.statsT0 < 0) this.statsT0 = sim.time
    const i = this.input
    if (!sceneHasInput() && (i.anyPressed || i.moveX !== 0 || i.moveY !== 0 || i.taps.length > 0 || i.skillTap >= 0 || i.aimLive || i.held)) {
      noteFirstInput(sim.time - this.statsT0)
    }
    const u = sim.hero.unit
    if (this.statsAlive && !u.alive) {
      const d = sim.hero.downBy
      noteHeroDown(d?.cause ?? 'hazard', { by: d?.kind || undefined, t: Math.round(sim.time - this.statsT0), x: Math.round(u.x), z: Math.round(u.z) })
    }
    this.statsAlive = u.alive
  }

  // ─── The besieged gate (roadmap #204) ─────────────────────────────────────

  /**
   * The camera's shot at the besieged gate: the panorama sweeps from the left tower along the wall to the
   * right one, pulls back over the whole field and comes home to the hero; the breach frames the cave
   * mouth. Null otherwise (the hero's follow shot, with the zoom eased back to normal).
   */
  private assaultShot(hx: number, hz: number, dt: number): { x: number; z: number } | null {
    const a = this.sim.assault
    if (!a) return null
    const L = ASSAULT_LAYOUT
    let shot: { x: number; z: number; zoom: number } | null = null
    if (a.phase === 'panorama') {
      const A = L.towers[0]!
      const B = L.towers[1]!
      const T = PANORAMA_S
      // Time, ground point, zoom. Close on the gate that has to fall, a slow push in, its towers' archers left and right of it; then
      // back over the storm to the two catapults, held a second so the player has seen what he will use; then home (#fix-9, #fix-12).
      const gx = (A.x + B.x) / 2
      // Beside the gate the goblins jeer over the palisade (`stepJeerers`).
      const wall = B.z - 0.6
      const cz = L.catapults[0]!.z
      const keys: Array<[number, number, number, number]> = [
        [0, gx, A.z - 1.2, 1.06], [1.7, gx, A.z - 2, 0.88], [2.7, gx + 5.4, wall, 0.74], [3.7, gx + 6, wall, 0.7], [5, gx, A.z + 5, 1.75],
        [5.9, gx, cz - 3, 2.2], [6.9, gx, cz - 2.4, 2.15], [T - 0.4, hx, hz, 1], [T + 1, hx, hz, 1]
      ]
      let q = 0
      while (q < keys.length - 2 && a.t > keys[q + 1]![0]) q++
      const k0 = keys[q]!
      const k1 = keys[q + 1]!
      const u = Math.min(1, Math.max(0, (a.t - k0[0]) / (k1[0] - k0[0])))
      const e = u * u * (3 - 2 * u)
      shot = { x: k0[1] + (k1[1] - k0[1]) * e, z: k0[2] + (k1[2] - k0[2]) * e, zoom: k0[3] + (k1[3] - k0[3]) * e }
    } else if (a.phase === 'breach') {
      shot = { x: hx * 0.4 + L.mouth.x * 0.6, z: hz * 0.4 + L.mouth.z * 0.6 + 6, zoom: 1.3 }
    }
    if (!shot) {
      // Back to the hero's own shot: the zoom eases home.
      if (this.assaultZoom !== 1) {
        this.assaultZoom += (1 - this.assaultZoom) * (1 - Math.exp(-dt * 4))
        if (Math.abs(this.assaultZoom - 1) < 0.004) this.assaultZoom = 1
        if (this.terrain) setZoneFog(this.scene, this.terrain.theme, this.cam.dist * Math.max(1, this.assaultZoom))
        this.cam.zoom = this.assaultZoom
      }
      return null
    }
    this.assaultZoom += (shot.zoom - this.assaultZoom) * (a.phase === 'panorama' ? 1 : 1 - Math.exp(-dt * 3))
    // The haze is fitted to the hero's own distance: pulled back it swallowed the gate and the storm. It moves back with the camera.
    if (this.terrain) setZoneFog(this.scene, this.terrain.theme, this.cam.dist * Math.max(1, this.assaultZoom))
    return shot
  }

  /**
   * The wagon chase's shots (#260): the opening from in front of the wagon (the camera low in the north, the wagon coming at it, the
   * bandits behind), the swing round to the usual view from the south as the hero leaps aboard, the wagon framed high in the picture
   * with the road behind it while he shoots, a close two-shot for the thanks. On foot and in a skip's ride-off: the hero's own shot.
   */
  private chaseShot(dt: number): { x: number; z: number } | null {
    const c = this.sim.chase
    if (!c) return null
    const w = this.sim.get(c.wagon)
    const home = (): null => {
      this.cam.pitch = null
      this.cam.yaw = 0
      if (this.chaseZoom !== 1) {
        this.chaseZoom += (1 - this.chaseZoom) * (1 - Math.exp(-dt * 3))
        if (Math.abs(this.chaseZoom - 1) < 0.004) this.chaseZoom = 1
        this.cam.zoom = this.chaseZoom
        this.rideFog(Math.max(1, this.chaseZoom))
      }
      return null
    }
    if (!w || c.phase === 'ground' || c.phase === 'leaving' || c.phase === 'done') return home()
    const ease = (k: number): number => (k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k))
    const k = ease((c.clock - HOP_AT) / SWING_S)
    if (c.phase === 'intro' || k < 1) {
      // From the north, low; round by the east to the south, rising to the usual pitch.
      const yaw = Math.PI + Math.PI * k
      this.cam.yaw = k >= 1 ? 0 : yaw
      this.cam.pitch = k >= 1 ? null : (36 + (52 - 36) * k) * Math.PI / 180
    } else { this.cam.pitch = null; this.cam.yaw = 0 }
    // The shooting frame: the wagon near the top, every bandit still running in the picture below it. The furthest one sets how far
    // the camera looks back and how far out it goes, so the frame tightens as they close in or fall.
    let span = 2
    // The southern edge of the last bandit's target ring: what has to stay above the badge at the bottom of the screen (#305).
    let lastZ = -Infinity
    for (const f of c.foes) {
      const u = this.sim.live(f.id)
      if (!u || f.downT >= 0) continue
      span = Math.max(span, u.z - w.z)
      lastZ = Math.max(lastZ, u.z + targetReach(u.r, f.leader ? 1 : 0))
    }
    span = Math.min(span, 16)
    let shootZ = w.z + 0.3 + span * 0.38
    let shootZoom = Math.min(1.55, Math.max(1.1, 0.82 + span * 0.05))
    if (chaseHud.badgeTop > 0 && lastZ > -Infinity) {
      const low = 1 - (2 * (chaseHud.badgeTop - CHASE_BADGE_GAP)) / this.cam.height
      // Look further back until he clears the badge; further out only while that would push the mule out at the top.
      while (shootZoom < CHASE_ZOOM_MAX && this.cam.ndcAt(w.z - MULE_NOSE, MULE_EARS, Math.max(shootZ, this.cam.lookFor(lastZ, 0, low, shootZoom)), shootZoom) > CHASE_TOP) shootZoom *= 1.02
      shootZ = Math.max(shootZ, this.cam.lookFor(lastZ, 0, low, Math.min(this.chaseZoom, shootZoom)))
    }
    let zoom = shootZoom
    let x = w.x
    let z = shootZ
    if (c.phase === 'intro') {
      const h = this.sim.hero.unit
      // The hero and the wagon in one picture, the men behind; the swing settles on the shooting frame.
      x = w.x * 0.6 + h.x * 0.4
      z = (w.z + 1.5) * (1 - k) + shootZ * k
      zoom = 0.92 + (shootZoom - 0.92) * k
    } else if (c.phase === 'later' || c.phase === 'thanks') {
      const h = this.sim.hero.unit
      const tr = this.sim.get(c.trader) ?? h
      x = (h.x + tr.x) / 2
      z = (h.z + tr.z) / 2 + 0.4
      zoom = 0.78
    }
    this.chaseZoom += (zoom - this.chaseZoom) * (1 - Math.exp(-dt * 2.5))
    // A level gained aboard leaned the picture in to 0.9 for a second: the bandits went under the badge.
    this.cam.dropPunch()
    // The haze goes back with the view: far out, the hero at the top of the picture was lost in it (#305).
    this.rideFog(Math.max(1, this.chaseZoom))
    return { x, z }
  }

  /** Aboard the chase's wagon (#260): taps and clicks are for the bow; a mouse over a bandit marks him. */
  private chaseInput(i: Input): void {
    const sim = this.sim
    const c = sim.chase!
    setStick(sim, 0, 0)
    this.hoverId = c.target
    if (c.phase !== 'shoot') return
    const pad = i.device === 'touch' ? 0.95 : 0.55
    for (const t of i.taps) {
      const u = this.unitAtScreen(t.x, t.y, pad)
      let id = u && u.team === 1 && !u.carried ? u.id : 0
      if (!id && this.cam.screenToGround(t.x, t.y, ground)) id = chaseFoeNear(sim, ground.x, ground.z, i.device === 'touch' ? 2.2 : 1.6)
      if (id && chaseTap(sim, id)) { sfx('uiClick'); coach.use('target') }
    }
    if (!this.hoverId && i.hoverX >= 0 && i.device === 'mouse') {
      const u = this.unitAtScreen(i.hoverX, i.hoverY, 0.4)
      if (u && u.team === 1) this.hoverId = u.id
    }
  }

  /** The chase's HUD (#260): the bandits, the mule, the hint, the skip, the black and the bow's mark. */
  private syncChase(): void {
    const c = this.sim.chase!
    const v = chaseHud
    v.active = true
    const play = c.phase === 'shoot' || c.phase === 'stop' || c.phase === 'ground'
    v.phase = c.phase === 'intro' ? 'cut' : play ? 'play' : 'end'
    v.foot = c.phase === 'ground'
    v.cut01 = Math.min(1, c.clock / (HOP_AT + HOP_S))
    c.foes.forEach((f, q) => {
      const down = f.downT >= 0 || !this.sim.get(f.id)?.alive
      if (v.down[q] !== down) v.down[q] = down
    })
    v.mule = Math.max(0, 1 - c.muleHits / MULE_HITS)
    v.muleDown = c.muleDown
    v.hint = c.phase === 'shoot' && !c.target ? (c.kills ? 'next' : 'tap') : c.phase === 'ground' && c.t < 5 ? 'ground' : ''
    v.skip = canSkipChase(this.sim)
    v.veil = chaseVeil(c)
    v.later = c.phase === 'later'
    // The sim holds the thanks' fade while a line is up or waiting (`ChaseState.voice`).
    c.voice = hud.barkUp || barksWaiting() > 0
    // The bow's mark: on the bandit it is on, or on the nearest one in reach, asking for the tap.
    let mark = chaseMark(this.sim) ?? null
    v.locked = !!mark
    if (!mark && c.phase === 'shoot') {
      const h = this.sim.hero.unit
      let best = BOW_RANGE
      for (const f of c.foes) {
        const u = this.sim.live(f.id)
        if (!u || f.downT >= 0) continue
        const d = Math.hypot(u.x - h.x, u.z - h.z)
        if (d < best) { best = d; mark = u }
      }
    }
    const p = { x: 0, y: 0 }
    // The hero on the screen: the hint chip stands beside him (owner: not over the bandits coming in, nor over him).
    const hu = this.sim.hero.unit
    v.heroOn = this.project(hu.x, 1.2, hu.z, p)
    if (v.heroOn) { v.heroX = Math.round(p.x); v.heroY = Math.round(p.y) }
    if (mark && this.project(mark.x, 1.9, mark.z, p)) {
      v.aim = true
      v.aimX = p.x
      v.aimY = p.y
    } else v.aim = false
    // The chase's own music plays while the bandits are after him (`useSound.setChaseMusic`).
    setChaseMusic(c.phase === 'intro' || play)
  }

  /**
   * The first cry for help in the tutorial level: the view cuts to the cages and rests there for `HELP_SHOT_S`
   * seconds, then the ordinary follow shot carries it back to the hero.
   */
  private helpShot(dt: number): { x: number; z: number } | null {
    const cage = this.sim.chests.find(q => q.role === 'cage')
    if (this.helpShotT < 0) return null
    this.helpShotT += dt
    const sc = this.helpScene
    // The teachers have said their cries, recordings and all (none waiting, none up): the Chief roars, once.
    if (sc && !sc.said && this.helpShotT > 0.3 && !HELP_CALLS.some(c => hud.barkKey === c.key || barkQueued(c.key))) {
      sc.said = true
      const chief = this.sim.get(sc.chief)
      if (chief?.alive) {
        sc.roarT = 0
        sfx('roar', this.pan(chief.x))
        this.vfx.play({ t: 'fx', id: 'roar', x: chief.x, z: chief.z, r: 3, color: '#c9a070' }, () => chief.h)
        this.cam.addTrauma(TRAUMA_LIGHT)
      }
    }
    if (sc && sc.roarT >= 0) sc.roarT += dt
    const over = !sc || (sc.said && (sc.roarT < 0 || sc.roarT >= ROAR_S + ROAR_HOLD_S))
    if (!cage || (this.helpShotT >= HELP_SHOT_S && over) || this.helpShotT >= HELP_SHOT_MAX_S) {
      this.helpShotT = -1
      if (cage) this.helpBackT = HELP_BACK_S
      else this.endHelpScene()
      return null
    }
    // The zoom comes home with the assault's own easing once the shot is over.
    this.assaultZoom = HELP_SHOT_ZOOM
    // His roar: the view leans to him and closes in, so it reads from the camera's height.
    const chief = sc && sc.roarT >= 0 ? this.sim.get(sc.chief) : undefined
    if (chief) {
      const k = Math.min(1, sc!.roarT / 0.35)
      const e = k * k * (3 - 2 * k) * ROAR_LEAN
      this.assaultZoom = HELP_SHOT_ZOOM + (ROAR_ZOOM - HELP_SHOT_ZOOM) * e / ROAR_LEAN
      return { x: cage.x + (chief.x - cage.x) * e, z: cage.z + (chief.z - cage.z) * e }
    }
    return { x: cage.x, z: cage.z }
  }

  /**
   * The cut to the cages begins (#297): the three cries queued over the teachers in the picture, one after another, each to its
   * end (the cage's own round is over with them, so none is said twice), and the Bandit Chief — asleep in his camp a few steps
   * west — stood beside the cage, half turned to the camera, until the view is back on the hero. The world is held throughout
   * (`holdForShot`), so where he is in between changes nothing.
   */
  private beginHelpScene(): void {
    const sim = this.sim
    for (const call of HELP_CALLS) {
      const who = sim.captives.find(p => p.npc === call.npc && p.phase === 'caged')
      if (who) sayBark(who.unit, call.key)
    }
    // (The cage's first round is over with them; armed already, in the game, by the cry that owed the cut.)
    const help = sim.camp ? (sim.camp.help ??= { armed: true, t: 0, n: 0 }) : undefined
    if (help) { help.armed = true; help.n = Math.max(help.n, HELP_CALLS.length); help.t = 0 }
    const cage = sim.chests.find(q => q.role === 'cage')
    const chief = cage ? sim.units.find(u => u.alive && u.kind === 'banditChief' && u.team === 1 && !u.awake) : undefined
    this.helpScene = { chief: chief?.id ?? -1, x: chief?.x ?? 0, z: chief?.z ?? 0, facing: chief?.facing ?? 0, said: false, roarT: -1 }
    if (chief && cage) {
      chief.x = chief.px = cage.x + CHIEF_BESIDE[0]
      chief.z = chief.pz = cage.z + CHIEF_BESIDE[1]
      chief.facing = CHIEF_FACING
      chief.anim = 'idle'
      const w = this.views.get(chief.id)
      if (w) w.v.loopT = 0
    }
  }

  /** The cut is over and the view back on the hero: the Chief lies where he lay. */
  private endHelpScene(): void {
    const sc = this.helpScene
    this.helpScene = null
    const chief = sc ? this.sim.get(sc.chief) : undefined
    if (!sc || !chief) return
    chief.x = chief.px = sc.x
    chief.z = chief.pz = sc.z
    chief.facing = sc.facing
    const w = this.views.get(chief.id)
    if (w) w.v.loop = null
  }

  /** The Chief beside the cage: standing, then his roar (`ROAR_S`, played once). */
  private chiefPose(v: RigView): void {
    const t = this.helpScene?.roarT ?? -1
    if (t < 0 || t >= ROAR_S) { v.loop = null; return }
    v.loop = townLoop(v.set, 'roar')
    v.loopT = t
  }

  /**
   * The camera's shot at the celebration: from behind the feast table over the crowd to the fire, round the dancers,
   * then a slow pull back to the whole camp (the hero in front of it) for the last seconds.
   */
  private celebrateShot(dt: number): { x: number; z: number } | null {
    const c = this.sim.celebrate
    if (!c) return null
    const F = PARTY_LAYOUT.fire
    const T = PARTY_S
    // Time, ground point, zoom (a bigger number is farther, but the distance fog swallows the scene past about 1.9: the film starts on the feast table and ends on the camp).
    const keys: Array<[number, number, number, number]> = [
      [0, F.x - 8, F.z - 6, 1.5], [4.5, F.x - 2.5, F.z - 2.5, 1.55], [9, F.x + 3, F.z - 1.5, 1.6], [13.5, F.x, F.z - 0.5, 1.65], [T, F.x, F.z + 2.5, 1.65], [T + 2, F.x, F.z + 2.5, 1.65]
    ]
    let q = 0
    while (q < keys.length - 2 && c.t > keys[q + 1]![0]) q++
    const k0 = keys[q]!
    const k1 = keys[q + 1]!
    const u = Math.min(1, Math.max(0, (c.t - k0[0]) / (k1[0] - k0[0])))
    const e = u * u * (3 - 2 * u)
    this.celebrateZoom = k0[3] + (k1[3] - k0[3]) * e
    void dt
    return { x: k0[1] + (k1[1] - k0[1]) * e, z: k0[2] + (k1[2] - k0[2]) * e }
  }

  /**
   * The camera's shot at the descent (#248): behind and a little above the party as they walk up the road, closing in as the ground
   * begins to tremble, holding on them standing, then drawing back to see the whole pit open under them.
   */
  private descentShot(): { x: number; z: number } | null {
    const d = this.sim.descent
    if (!d) return null
    const h = this.sim.hero.unit
    // Time, how far ahead of the leader the view looks (m), zoom (bigger is farther).
    const keys: Array<[number, number, number]> = [[0, 2.5, 1.5], [4.2, 2.2, 1.36], [5.8, 0.8, 1.14], [7.6, 0.4, 1.2], [9.4, 0.6, 1.5], [DESCENT_S, 0.6, 1.55]]
    let q = 0
    while (q < keys.length - 2 && d.t > keys[q + 1]![0]) q++
    const k0 = keys[q]!
    const k1 = keys[q + 1]!
    const u = Math.min(1, Math.max(0, (d.t - k0[0]) / (k1[0] - k0[0])))
    const e = u * u * (3 - 2 * u)
    this.descentZoom = k0[2] + (k1[2] - k0[2]) * e
    const ahead = k0[1] + (k1[1] - k0[1]) * e
    // The view's middle: the leader while they walk, the pit once they stand.
    const k = Math.min(1, Math.max(0, (d.t - 4.6) / 1.6))
    const fx = d.t < 4.6 ? h.x : h.x + (d.pit.x - h.x) * k
    const fz = d.t < 4.6 ? h.z - ahead : h.z - ahead + (d.pit.z - (h.z - ahead)) * k * 0.7
    return { x: fx, z: fz }
  }

  /** The descent's state into the HUD's mirror: the film's chrome, and the black it opens from and closes to. */
  private syncDescent(): void {
    const d = this.sim.descent!
    celebrateHud.active = true
    celebrateHud.title = false
    celebrateHud.t01 = Math.min(1, d.t / DESCENT_S)
    const inn = 1 - Math.min(1, d.t / DESCENT_FADE_IN)
    const out = Math.min(1, Math.max(0, (d.t - DESCENT_BLACK_AT) / (DESCENT_S - DESCENT_BLACK_AT - 0.2)))
    celebrateHud.veil = Math.max(inn * inn, out)
  }

  /** The celebration's state into the HUD's mirror. */
  private syncCelebrate(): void {
    const c = this.sim.celebrate!
    celebrateHud.active = true
    celebrateHud.title = c.t >= PARTY_TITLE_AT && c.t < PARTY_S - 2.5
    celebrateHud.kept = !!c.kept
    celebrateHud.ransom = profile.quests.done.goblinKing === 'ransom'
    celebrateHud.t01 = Math.min(1, c.t / PARTY_S)
  }

  /** The siege's state into the HUD's mirror. */
  private syncAssault(): void {
    const a = this.sim.assault!
    const v = assaultHud
    v.active = true
    v.phase = a.phase === 'panorama' ? 'panorama' : a.phase === 'play' ? 'play' : 'breach'
    v.towers = a.towers.filter(t => !t.down).length
    v.hint = assaultHint(a)
    v.sally = a.sally.state === 'on'
    v.foes = sallyFoes(this.sim, a)
    v.cut01 = a.phase === 'panorama' ? Math.min(1, a.t / PANORAMA_S) : 1
    // The ram's direction on the screen: a chevron over the ram, pointing to the tower it rolls to (the nearest still standing).
    // Over the ram, pointing to its tower; while the hero is still far from a ram that waits, over the hero, pointing to the ram (the second one stands almost at the wall).
    const r = a.ram
    const hero = this.sim.hero.unit
    let tw: { x: number; z: number } | null = null
    let from = { x: r.x, z: r.z }
    if (a.phase === 'play' && (r.mode === 'idle' || r.mode === 'roll') && !a.towers[r.tower]!.down) {
      tw = ASSAULT_LAYOUT.towers[r.tower]!
      if (r.mode === 'idle' && Math.hypot(r.x - hero.x, r.z - hero.z) > 6 && hero.alive) { tw = { x: r.x, z: r.z }; from = { x: hero.x, z: hero.z } }
    }
    const p1 = { x: 0, y: 0 }
    const p2 = { x: 0, y: 0 }
    if (tw && this.project(from.x, 2.2, from.z, p1) && this.project(tw.x, 2.2, tw.z, p2)) {
      v.aim = true
      v.aimX = p1.x
      v.aimY = p1.y
      v.aimAngle = Math.atan2(p2.y - p1.y, p2.x - p1.x)
    } else v.aim = false
  }

  // ─── The siege (afterplay §8) ─────────────────────────────────────────────

  /** Buy a defence in the build phase (the HUD's buttons). */
  siegeBuild(id: DefenceId): boolean {
    const ok = buildDefence(this.sim, id)
    sfx(ok ? 'uiBuy' : 'denied')
    if (ok) this.syncSiege()
    return ok
  }

  /** Ready: the next wave comes now. */
  siegeReady(): boolean {
    const ok = skipBuild(this.sim)
    if (ok) sfx('uiClick')
    return ok
  }

  /** The siege's news (`sim/siege.ts`) into toasts and sounds, and its state into the HUD's mirror. */
  private syncSiege(): void {
    const sim = this.sim
    const s = sim.siege
    if (!s) return
    for (const n of s.news) {
      switch (n.t) {
        case 'wave': sfx('bossIntro'); if (n.ram) pushHud({ t: 'toast', key: 'siege.toast.ram' }); break
        case 'cleared':
          pushHud({ t: 'toast', key: n.unharmed ? 'siege.toast.clearedUnharmed' : 'siege.toast.cleared', params: { n: n.n, marks: n.marks } })
          sfx('chest')
          break
        case 'horn': pushHud({ t: 'toast', key: 'siege.toast.horn', params: { pct: n.pct } }); sfx('alert'); this.cam.addTrauma(TRAUMA_LIGHT); break
        case 'lost': pushHud({ t: 'flash', color: '#c0202a', strength: 0.6 }); sfx('deathBig'); this.cam.addTrauma(TRAUMA_HEAVY); break
        case 'rally': pushHud({ t: 'toast', key: 'siege.toast.rally' }); break
        case 'won': case 'build': case 'built': case 'ram': break
      }
    }
    s.news.length = 0
    const v = siegeHud
    const gate = sim.get(s.gate)
    v.active = true
    v.tier = s.tier
    v.story = s.story
    v.phase = s.phase
    v.wave = s.wave
    v.buildT = Math.ceil(Math.max(0, s.buildT))
    v.gateMax = s.gateMax
    v.gateHp = gate && gate.alive ? Math.ceil(gate.hp) : 0
    v.gate01 = v.gateHp / Math.max(1, s.gateMax)
    v.marks = s.marks
    for (const d of DEFENCES) { const b = buildBlock(sim, d); if (v.blocks[d] !== b) v.blocks[d] = b }
    const boss = s.boss ? sim.live(s.boss) : undefined
    v.bossKey = boss ? (boss.kind === SIEGE_LORD ? 'siege.lord' : foeKey(true, boss.kind)) : ''
    v.boss01 = boss ? boss.hp / boss.s.maxHp : 0
    let b = 0
    for (const id of s.ballistas) if (id && sim.live(id)) b++
    v.ballistas = b
    v.cauldrons = s.cauldrons.filter(Boolean).length
    v.barricades = s.barricades.filter(Boolean).length
    v.militia = s.militia.filter(id => sim.live(id)).length
    // The badge under the hero's frame counts the waves held.
    hud.groupsDone = s.cleared
    hud.groupsTotal = SIEGE_WAVES
  }

  // ─── Conversations ─────────────────────────────────────────────────────────

  /**
   * A conversation starts or ends (`flow.ts`). The world keeps running; the
   * hero's input is locked. With a townsperson of this scene, the two turn to
   * each other and the camera frames both; without one (a decision after a
   * fight) it only closes in on the hero a little.
   */
  setTalk(on: boolean, npcId = ''): void {
    const sim = this.sim
    const was = sim.get(this.talkNpc)
    if (was && !was.beaten && !was.guest) was.facing = this.talkFace
    this.talkStay = false
    this.talkLow = on && npcId === SPARED
    this.talkNpc = 0
    this.talkOn = on
    // Untouchable while he listens, and not a moment longer (#153).
    setTruce(sim, on)
    if (!on) { this.talkHold = 0.3; townSimReady()?.townAddress(sim, 0); return }
    // (A story's decision: whoever puts it, the beaten boss or the one who came in.)
    const npc = npcId === SPARED ? spareSpeaker(sim) ?? undefined : npcId ? sim.units.find(u => u.npc === npcId) : undefined
    if (npc) { this.talkNpc = npc.id; this.talkFace = npc.facing }
    // Odile at the woods' kettle is met out here once: from now on she stays in Silverbridge (`coach/woodsFolk.ts`).
    if (npcId === ALCHEMIST_NPC && this.setup.kind === 'zone') markTip(ALCHEMIST_WOODS_TIP)
    // They stop what they are doing and turn to him (`sim/townLife.ts`).
    townSimReady()?.townAddress(sim, npc ? npc.id : 0)
    // Whatever he was on his way to, he stands and listens.
    const h = sim.hero
    h.order.kind = 'none'
    h.unit.hasGoal = false
    setStick(sim, 0, 0)
    // Too close to a big one on its knee (a dragon's head reaches far): he steps back a little.
    const down = this.talkLow ? sim.get(sim.spare?.unit ?? 0) : undefined
    if (down) {
      const want = down.r + (ENEMY_BY_ID[down.kind]?.rig === 'dragon' ? 5.6 : 1.7)
      const d = Math.hypot(h.unit.x - down.x, h.unit.z - down.z) || 1
      if (d < want) orderMove(sim, down.x + ((h.unit.x - down.x) / d) * want, down.z + ((h.unit.z - down.z) / d) * want)
    }
    this.holdTalk()
  }

  /** Each step of a conversation: a townsperson who was walking stops, and
   *  both keep facing each other. */
  private holdTalk(): void {
    const npc = this.sim.get(this.talkNpc)
    if (!npc) return
    const hero = this.sim.hero.unit
    npc.hasGoal = false
    if (Math.hypot(hero.x - npc.x, hero.z - npc.z) < 0.05) return
    npc.facing = Math.atan2(hero.x - npc.x, hero.z - npc.z)
    hero.facing = Math.atan2(npc.x - hero.x, npc.z - hero.z)
  }

  /** Ease the camera into (and out of) the conversation's framing; returns
   *  the eased weight of its offset from the hero. */
  private talkFrame(hx: number, hz: number, dt: number): number {
    const was = this.talkK
    this.talkK = Math.max(0, Math.min(1, was + (this.talkOn ? dt : -dt) * 2.4))
    const k = this.talkK
    if (k <= 0) {
      if (was > 0) this.cam.zoom = 1
      return 0
    }
    if (this.talkOn && !this.talkStay) {
      const npc = this.sim.get(this.talkNpc)
      this.talkZoom = !npc ? TALK_ZOOM_SOLO : this.cam.width < this.cam.height ? TALK_ZOOM_TALL : TALK_ZOOM
      let dx = npc ? (npc.x - hx) / 2 : 0
      let dz = npc ? (npc.z - hz) / 2 : 0
      if (npc) {
        // Leave the topics' part of the screen free: beside the speakers on a
        // short landscape screen, under them everywhere else.
        const c = this.cam
        const ppm = c.height / (2 * Math.tan((CAM_FOV * Math.PI) / 360) * c.dist * this.talkZoom)
        // (A point further toward the camera puts the speakers higher up.)
        if (c.height < TALK_SIDE_MAX_H && c.width > c.height) { dx += (c.width * 0.21) / ppm; dz -= (c.height * 0.1) / (ppm * Math.sin(CAM_PITCH)) }
        else dz += (c.height * 0.09) / (ppm * Math.sin(CAM_PITCH))
        // (A decision's words stand at the top, over the scene: the two go lower, and lower still where the boss is a tall one.)
        const tall = this.talkLow ? this.sim.get(this.sim.spare?.unit ?? 0)?.h ?? 0 : 0
        if (this.talkLow) dz -= (c.height * (c.height > c.width ? 0.14 : c.height < TALK_SIDE_MAX_H ? 0.03 : 0.08)) / (ppm * Math.sin(CAM_PITCH)) + Math.max(0, tall - 2) * 0.55
      }
      this.talkDx = dx
      this.talkDz = dz
    }
    const e = k * k * (3 - 2 * k)
    this.cam.zoom = 1 - (1 - this.talkZoom) * e
    return e
  }

  /** Where a speaker is on the surface: just over their head (the speech
   *  bubble's anchor), or just under their feet. False when they are not in
   *  this scene. */
  speakerAnchor(who: 'hero' | 'npc', out: { x: number; y: number }, feet = false): boolean {
    const u = who === 'hero' ? this.sim.hero.unit : this.sim.get(this.talkNpc)
    if (!u) return false
    return this.project(u.x, feet ? -0.2 : u.h + 0.5, u.z, out)
  }

  /** A speaker starts a line: a small bounce, so the eye finds who is talking. */
  speakerBeat(who: 'hero' | 'npc'): void {
    const u = who === 'hero' ? this.sim.hero.unit : this.sim.get(this.talkNpc)
    const w = u ? this.views.get(u.id) : undefined
    if (w) squash(w.v, 0.16)
  }

  /** A point `y` metres above the ground at (x, z) → surface pixels (damage
   *  text, pins, coach glyphs). */
  project(x: number, y: number, z: number, out: { x: number; y: number }): boolean {
    return this.cam.project(x, y + groundAt(x, z), z, out)
  }

  /** The unit is in the picture (its middle, with a little margin). */
  private readonly onScreenAt = { x: 0, y: 0 }
  private onScreen(u: Unit): boolean {
    const p = this.onScreenAt
    if (!this.project(u.x, u.h * 0.5, u.z, p)) return false
    const m = 24
    return p.x >= -m && p.y >= -m && p.x <= this.cam.width + m && p.y <= this.cam.height + m
  }

  resize(w: number, h: number): void {
    this.cam.setViewport(w, h)
    this.vfx?.setViewport(h, CAM_FOV)
    if (this.terrain) setZoneFog(this.scene, this.terrain.theme, this.cam.dist)
    this.fogHome = null
  }

  get isEntered(): boolean {
    return this.entered
  }

  dispose(): void {
    setBossMusic(false)
    setChaseMusic(false)
    this.cam.pitch = null
    this.cam.yaw = 0
    this.chaseProps?.dispose()
    this.sky?.dispose()
    this.surprises?.dispose()
    if (cameoPlaying(this.cameo)) { endCameo(this.sim, this.cameo!); endSceneCue(0.4) }
    hud.potionStop = false
    hud.rollStop = false
    hud.bashStop = false
    hud.prepStop = false
    hud.bashSlot = -1
    hud.bagHint = false
    hud.bagHintText = ''
    if (this.sim.siege) {
      siegeHud.active = false
      siegeActions.build = () => false
      siegeActions.ready = () => false
    }
    this.siegeProps?.dispose()
    if (this.sim.celebrate) {
      celebrateHud.active = false
      celebrateActions.skip = () => {}
    }
    this.celebrateProps?.dispose()
    if (this.sim.descent) {
      celebrateHud.active = false
      celebrateHud.veil = 0
      celebrateActions.skip = () => {}
    }
    this.descentProps?.dispose()
    if (this.sim.assault) {
      assaultHud.active = false
      assaultActions.skipCut = () => {}
      assaultActions.skipSiege = () => {}
    }
    if (this.sim.under) { underHud.active = false; underHud.hopStop = false; underHud.aboard = false; underHud.riding = false; underActions.ride = () => {}; underActions.hop = () => {} }
    if (this.sim.ride) { rideHud.active = false; rideHud.canRide = false; rideHud.riding = false; rideHud.warn = ''; rideHud.braced = false; rideActions.ride = () => {}; rideActions.jump = () => {} }
    this.underProps?.dispose()
    this.rideProps?.dispose()
    this.assaultProps?.dispose()
    this.tricksFx?.dispose()
    this.rebelProps?.dispose()
    for (const id of [...this.views.keys()]) this.dropView(id)
    this.vfx.dispose()
    this.exitFx?.dispose()
    this.orbs.dispose()
    this.markers.dispose()
    this.xray.dispose()
    this.bars.dispose()
    this.walls.dispose()
    this.props?.dispose()
    this.town?.dispose()
    this.crowd?.dispose()
    this.waveProps?.dispose()
    this.chest?.dispose()
    this.terrain.dispose()
    this.gone = true
    if (townShot.plan === this.plan) { townShot.canvas = null; townShot.plan = null }
    this.baked.dispose()
    clearGround(this.field)
    this.scene.clear()
  }
}
