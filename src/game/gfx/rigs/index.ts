import type { Object3D, Skeleton } from 'three'
import { ENEMY_BY_ID, MINIONS } from '../../data/enemies'
import { SPIRIT_COLOR } from '../../sim/spawn'
import { setCelRim, setCelTint } from '../cel'
import { INFERNAL_RIM, INFERNAL_TINT } from '../corruption'
import { cloneRig, type Rig } from '../kit'
import { CHEST_LOOK, setChestSculptor, type ChestSculptor } from '../chest'
import { coatKey, PET_BUILD, PET_MODEL, PET_SCALE, type PetKind } from './pets'
import { petMove, type PetMove } from './petPose'
import { buildBeast, buildBoar, buildPetDog, buildCart, buildMule, buildWagon, CART_MULE_Z, WAGON_MULE_Z, buildDragon, buildHarpy, buildHydra, buildElemental, buildGolem, buildMimic, buildNaga, buildSpider, buildTreant, buildTurret, buildWyvern } from './creatures'
import { clipSet, styleOf, type ClipSet, type Style } from './clips'
import { buildSnake } from './snakeRig'
import { buildHumanoid, WEAPON_EDGE, WEAPON_REACH, type Held, type Look, type OffHand } from './humanoid'
import { LOOKS, lookKey } from './looks'
import { N, type Clip, type Pose } from './pose'
import type { LoopClip } from './townClips'
import type { Action, Unit } from '../../sim/types'
import { stickWound } from './wounds'

/** The warm edge a treant is lit with (amber, against the woods' greens). */
const TREANT_RIM = '#ffb347'

/**
 * ─── Rig factory ─────────────────────────────────────────────────────────────
 *
 * Maps a unit to its rig. Every distinct look is BUILT once (a template that
 * never enters a scene) and every unit gets a clone of it: shared geometry, its
 * own bones and material. Building is the expensive part (merging a couple of
 * dozen primitives); cloning is cheap enough to do when a necromancer raises
 * two skeletons mid-fight.
 */

export type Family = 'humanoid' | 'beast' | 'spider' | 'naga' | 'wyvern' | 'dragon' | 'turret' | 'cart' | 'mule' | 'mimic' | 'pet'

export interface RigView {
  rig: Rig
  family: Family
  /** World scale of the unit. */
  scale: number
  /** Hovers this far off the ground (0: walks). */
  float: number
  /** The caravan's mule (#254): how far its head is bowed to the grass (rad). */
  mulePitch?: number
  /** How far a mule has fallen on its side (0 to 1). */
  muleDown?: number
  held: Held
  /** A hat as wide as his shoulders: a staff is held out past its brim. */
  brim: boolean
  off: OffHand
  /** How it carries its weapon: the stance, the attacks and the casts (`clips.ts`). */
  set: ClipSet
  /** Drawn see-through at rest. */
  ghost: boolean
  /** Walk-cycle phase, advanced by distance. */
  phase: number
  /** Seconds since the last squash was triggered (−1: none running). */
  squashT: number
  squashDepth: number
  squashAction: object | null
  /** The unit's action it was last posed for. */
  lastAction: Action | null
  /** Smoothed heading, radians, and how fast it is turning. */
  yaw: number
  yawRate: number
  /** The speed the stride is made for (eased), the speed a moment ago, and how hard he is setting off or pulling up (`gait.ts`). */
  gaitV: number
  lastSpeed: number
  push: number
  /** Speed along its own heading, m/s. */
  fwd: number
  /** What the legs go by (`travel` in `anim.ts`, #298): how fast the body moves over the ground, and whether it is on its feet for it. */
  vx: number
  vz: number
  go: boolean
  /** The way it really covered, eased, and where it was drawn last. */
  wentX: number
  wentZ: number
  goX: number
  goZ: number
  /** Shoved along by the crowd: for how long (s), and how much of the stride the legs of a swing take up. */
  pushT: number
  pushK: number
  /** Death: the body has finished fading. */
  gone: boolean
  /** Signature colour for its effects. */
  color: string
  /** A mount's rider (#74), seated in its `saddle` bone until it leaps off (`anim.ts` poses it). */
  rider?: Rig
  /** A centaur's upper half (#300): a humanoid view on the horse's `waist`, whose stance, bow and face `anim.ts` drives with the horse. */
  man?: RigView
  /** A town animal (`petPose.ts`): what it is, and what it does this frame (the lab's; a town drives its own, `townAnimals.ts`). */
  pet?: { kind: PetKind; move: PetMove }
  /** The mule in a cart's or a wagon's shafts (#300): a rig of its own on the cart's root, posed with it (`anim.ts`). */
  mule?: Rig
  /** The pickaxe while the hero mines (#99, `anim.ts`). */
  pick?: Object3D | null

  // ── The pose layer (humanoids) ──
  /** The core pose as last drawn, and the pose a crossfade started from. */
  pose: Pose
  from: Pose
  blendT: number
  blendDur: number
  blendKey: object | null
  /** A townsperson's loop (`townClips.ts`) and how far into it they are; null for everybody else. */
  loop: LoopClip | null
  loopT: number
  /** The clip in hand, the action it belongs to, where its strike begins
   *  (0..1 of the wind-up), seconds since its hit (−1: not yet), and how long
   *  its follow-through runs. */
  clip: Clip | null
  clipSrc: Action | null
  clipS: number
  clipAfter: number
  clipFollow: number
  /** Basic attacks made (they alternate). */
  combo: number
  /** 0 standing … 1 walking. */
  walkK: number
  /** How far the next blow throws the upper body (1 = as ever; the hero's is set per blow by how hard it was, #284). */
  kick: number
  /** Stride length (robes shorten it). */
  stride: number
  /** Springs: cape, hem, hair, sway, the recoil of a hit, the tail. */
  sec: Float32Array
  lastFlinch: number
  lastRootZ: number
  /** The chest's turn away from the legs while a swing is made on the run (radians, eased). */
  twist: number
  /** Where the last blow came from: the direction it travelled, radians. */
  hitYaw: number
  /** An extra flash on the body (a critical hit's gold), fading. */
  flash: number
  flashHex: string
  blinkT: number
  /** Eased 0..1: stunned or confused, afraid, in the air, on its back. */
  dazed: number
  scared: number
  air: number
  down: number
  /** A two-legged body's fall (`tumble.ts`): how far down, how far up again, onto its back or its face, to which side, and how far down it
   *  was when it died. */
  fallK: number
  /** How far it is still crouched as it comes into the world, 1 … 0 (`spawn`, #306). */
  crouch: number
  riseK: number
  fallBack: boolean
  fallSide: number
  fallFrom: number
  /** A naga's place in its slither (rad). */
  coil: number
  /** What the rig has: a neck, elbows, a face; leg lengths for grounding. */
  neck: boolean
  fore: boolean
  face: boolean
  jaw: boolean
  mouthRest: number
  l1: number
  l2: number

  // ── What the pose says to the effects this frame ──
  /** The weapon's trail, 0..1 (and the off hand's), and whether the blow is heavy. */
  trail: number
  trailOff: number
  trailHeavy: boolean
  /** The bones the trails are read from, and the cutting edge along them. */
  trailBone: string
  trailOffBone: string
  reach: number
  edge: number
  offReach: number
  /** Root offsets of the pose: a lunge along the heading, a hop, a lean, a spin. */
  rootZ: number
  /** Half the distance between the hip joints; and how far the footwork of a blow (`footwork.ts`) has the legs, 0..1. */
  hx: number
  /** A stiff robe to the ground: no stride shows under it. */
  robe: boolean
  /** Feet that are roots (a treant's), which only stride (`gait.ts`). */
  roots: boolean
  stepK: number
  /** How far a staff stands planted at his side, 0..1 (`anim.ts`, `holdStaff`). */
  staffK: number
  /** How far the weapon is slung on the back for two-handed work, 0..1 (`townHold.ts`, `stowWeapon`). */
  stow: number
  rootY: number
  hopY: number
  hopFrom: number
  leapK: number
  pitch: number
  roll: number
  spin: number
  /** Where the body was drawn (lunge and leap included). */
  x: number
  z: number
  /** Where he stood when his cape last moved (#302; NaN: not yet). */
  capeX: number
  capeZ: number

  // ── The effects' own bookkeeping (`combatFx.ts`) ──
  /** The action last seen, whether its release has been drawn, and whether it hit anything. */
  fxAct: Action | null
  fxDone: boolean
  fxHit: boolean
  /** The last puff of its breath (`combatFx.ts`); -1: it is not breathing. */
  fxPuff: number
  trailWas: boolean
  trailOffWas: boolean
  /** Where the unit was at the last frame (NaN: not seen yet). */
  lastX: number
  lastZ: number
}

const templates = new Map<string, Rig>()

const template = (key: string, build: () => Rig): Rig => {
  let t = templates.get(key)
  if (!t) {
    t = build()
    templates.set(key, t)
  }
  return t
}

const VOID_LORD: Look = {
  skin: '#3a2466', hair: '#e0c8ff', head: 'horns', top: '#241048', bottom: '#180a34', trim: '#c44aff', outfit: 'robe',
  held: 'staff', off: 'orb', eyeGlow: '#f0c8ff', cape: '#4a1c8a', bulk: 1.3, pauldrons: true, glow: '#e0a8ff', ears: 'none'
}

/** Who a rig is for: its character in the lab's catalogue (`labCatalogue.ts`), the template's key, and its look if it is a humanoid. */
export interface RigWho { id: string; key: string; look: Look | null }
/** What puts another body on the drawn rigs (the sculpted cast, `sculpt/live.ts`); null: the drawn cast as built. */
export interface RigDresser {
  prewarm(template: Rig, who: RigWho): void
  /** Is this one's body here already (the first level comes with its own figures only, #315)? Left out: yes. */
  has?(who: RigWho): boolean
  /** Measure the body a cape lies on (after `prewarm`): the other costly half of the first figure of a look. */
  fit?(template: Rig, who: RigWho): void
  dress(clone: Rig, who: RigWho): void
  /** The level's chests, in the same sculpt as its mimics; left out: both are drawn. */
  chest?: ChestSculptor
}
let dresser: RigDresser | null = null
/** Set by a level before it builds its rigs, so nobody changes while it is on screen. */
export const setRigDresser = (d: RigDresser | null): void => { dresser = d; setChestSculptor(d?.chest ?? null) }

interface Spec { look?: Look; id?: string; key: string; family: Family; build: () => Rig; float: number; held: Held; ghost: boolean; off?: OffHand; robe?: boolean; roots?: boolean; brim?: boolean; mule?: { hat: boolean; z: number } }

const humanoid = (look: Look, id?: string): Spec => ({
  look, id,
  key: 'h:' + lookKey(look), family: 'humanoid', build: () => buildHumanoid(look), float: 0, held: look.held, ghost: !!look.ghost,
  off: look.off, robe: look.outfit === 'robe', brim: look.head === 'wizard'
})

/** How far a creature's jaws (or a fist with nothing in it) reach, for its trail. */
const BITE_REACH: Partial<Record<Family, number>> = { beast: 0.55, spider: 0.4, wyvern: 0.6, dragon: 1.0 }

/** The rig for an enemy (or minion) of `rig` and `look`. A foe's humanoid wears a foe's face (`fierce`). */
const specFor = (rig: string, look: string, foe = false): Spec => {
  switch (rig) {
    case 'beast': {
      if (look === 'boar') return { key: 'beast:boar', family: 'beast', build: buildBoar, float: 0, held: 'none', ghost: false }
      // The first level's stray: Sunford's dog, not a wolf in a dog's colours (owner, 2026-12-15).
      if (look === 'dog') return { key: 'beast:petDog', family: 'beast', build: () => buildPetDog(), float: 0, held: 'none', ghost: false }
      // The Beastcaller's companions (#86) have looks of their own: a green spirit wolf, a bear.
      const v = look === 'rat' || look === 'stalker' || look === 'mole' || look === 'boreMole' || look === 'wolfSire' || look === 'pup' || look === 'dog' || look === 'howler' || look === 'spiritWolf' || look === 'spiritBear' || look === 'brownBear' || look === 'bearCub' ||
        look === 'hellhound' || look === 'frostHound' || look === 'acolyte' || look === 'chimera' || look === 'centaur' || look === 'sphinx' ? look : 'wolf'
      return { key: 'beast:' + v, family: 'beast', build: () => buildBeast(v), float: 0, held: 'none', ghost: false }
    }
    case 'spider': {
      const v = look === 'brood' ? 'brood' : look === 'mother' ? 'mother' : 'spider'
      return { key: 'spider:' + v, family: 'spider', build: () => buildSpider(v), float: 0, held: 'none', ghost: false }
    }
    case 'treant': {
      const v = look === 'elder' ? 'elder' : look === 'thorn' ? 'thorn' : look === 'blight' ? 'blight' : 'treant'
      return { key: 'treant:' + v, family: 'humanoid', build: () => buildTreant(v), float: 0, held: 'club', ghost: false, roots: true }
    }
    case 'golem': {
      const v = look === 'colossus' ? 'colossus' : look === 'cinder' ? 'cinder' : look === 'gargoyle' ? 'gargoyle' : look === 'cyclops' ? 'cyclops' : 'iron'
      return { key: 'golem:' + v, family: 'humanoid', build: () => buildGolem(v), float: 0, held: 'hammer', ghost: false }
    }
    case 'elemental': {
      const v = look === 'emberLord' ? 'emberLord' : look === 'void' ? 'void' : 'fire'
      return { key: 'elem:' + v, family: 'humanoid', build: () => buildElemental(v), float: 0.22, held: 'wand', ghost: false }
    }
    case 'naga': {
      if (look === 'hydraSpawn' || look === 'viper') return { key: 'naga:' + look, family: 'naga', build: () => buildSnake(look), float: 0, held: 'none', ghost: false }
      const v = look === 'oracle' || look === 'serpent' || look === 'seaDemon' || look === 'leviathan' ? look : 'naga'
      return { key: 'naga:' + v, family: 'naga', build: () => buildNaga(v), float: 0, held: v === 'oracle' ? 'wand' : v === 'leviathan' ? 'none' : 'sword', ghost: false }
    }
    case 'wyvern': {
      if (look === 'harpy') return { key: 'wyvern:harpy', family: 'wyvern', build: buildHarpy, float: 0.5, held: 'none', ghost: false }
      const v = look === 'matriarch' || look === 'hatchling' ? look : 'wyvern'
      return { key: 'wyvern:' + v, family: 'wyvern', build: () => buildWyvern(v), float: 0.5, held: 'none', ghost: false }
    }
    case 'dragon': {
      const v = look === 'ally' ? 'ally' : look === 'drake' ? 'drake' : look === 'elderDragon' ? 'elder' : 'void'
      if (look === 'hydra') return { key: 'dragon:hydra', family: 'dragon', build: buildHydra, float: 0, held: 'none', ghost: false }
      return { key: 'dragon:' + v, family: 'dragon', build: () => buildDragon(v), float: 0, held: 'none', ghost: false }
    }
    case 'voidlord':
      return { ...humanoid({ ...VOID_LORD, fierce: foe }), float: 0.3 }
    case 'mimic':
      return { key: 'mimic:' + look, family: 'mimic', build: () => buildMimic(look),  float: 0, held: 'none', ghost: false }
    case 'turret': {
      const v = look === 'rocket' ? 'rocket' : 'gatling'
      return { key: 'turret:' + v, family: 'turret', build: () => buildTurret(v), float: 0, held: 'gun', ghost: false }
    }
    default: {
      const l = LOOKS[look] ?? LOOKS.bandit!
      return humanoid(foe ? { ...l, fierce: true } : l, `look:${LOOKS[look] ? look : 'bandit'}`)
    }
  }
}

/**
 * What a rig view holds on the GPU, freed once it is off the stage: its materials and every skeleton's bone texture (a cloned rig
 * has its own skeleton for the body and another for the outline hull, a rider two more). Removing the rig alone leaves them: a few
 * KB of GPU memory and a texture object per unit, for the rest of the session. Safe to call twice.
 */
export const disposeRigView = (v: RigView): void => {
  v.rig.material.dispose()
  v.rider?.material.dispose()
  v.man?.rig.material.dispose()
  v.mule?.material.dispose()
  for (const root of [v.rig.root, v.rider?.root]) root?.traverse((o) => { (o as Object3D & { skeleton?: Skeleton }).skeleton?.dispose() })
}

const muleSpec = (hat: boolean): { id: string; key: string; build: () => Rig } =>
  hat ? { id: 'prop:raidersMule', key: 'mule:hat', build: () => buildMule(true) } : { id: 'prop:mule', key: 'mule', build: () => buildMule() }

const petSpec = (kind: PetKind, coat: string): Spec => {
  const key = coatKey(kind, coat)
  return { id: PET_MODEL[kind], key, family: 'pet', build: () => PET_BUILD[kind](key), float: 0, held: 'none', ghost: false }
}
/** A town animal in its coat, dressed as the level's cast is: its rig alone (`townAnimals.ts` moves it). */
export const makePet = (kind: PetKind, coat: string): Rig => {
  const s = petSpec(kind, coat)
  const rig = cloneRig(template(s.key, s.build))
  dresser?.dress(rig, { id: s.id!, key: s.key, look: null })
  rig.root.scale.setScalar(PET_SCALE[kind])
  return rig
}

const whoOf = (s: Spec, kind: string): RigWho => ({ id: s.id ?? `${ENEMY_BY_ID[kind] ? 'enemy' : 'minion'}:${kind}`, key: s.key, look: s.look ?? null })

/** How large a centaur's man is beside his horse, and how high his waist is above his feet, which nobody sees. */
const MAN = { scale: 0.94, waist: 0.374 }

/**
 * The rig for a unit. `heroLook` is the hero's gear-derived look; `by`: who dresses it, if not the level's own (`setRigDresser`);
 * `man`: the look of a centaur's upper half (a view of its own on the horse's, `RigView.man`).
 */
export const makeRigView = (u: Unit, heroLook?: Look, by: RigDresser | null = dresser, man?: string): RigView => {
  let spec: Spec
  let scale = 1
  let color = '#ffffff'
  let pet: RigView['pet']
  if (man) {
    spec = humanoid({ ...LOOKS[man]!, fierce: true }, `look:${man}`)
    color = ENEMY_BY_ID[u.kind]?.color ?? color
  } else if (u.rank === 'hero' && heroLook) {
    spec = humanoid(heroLook, heroLook.fem ? 'hero-f' : 'hero-m')
    // His weapon's own light (its tier's colour) is what his swings are drawn in.
    color = heroLook.glow ?? '#7ff4ff'
  } else if (u.kind === 'traderWagon') {
    // The trader's wagon of the chase at the Whispering Woods (#260), its mule in the shafts.
    spec = { key: 'cart:wagon', family: 'cart', build: buildWagon, float: 0, held: 'none', ghost: false, mule: { hat: false, z: WAGON_MULE_Z } }
  } else if (u.kind === 'mule') {
    // The robbed caravan's mule on the first level's road (#254): the escort's cart, a bandit's hat on its head.
    spec = { key: 'cart', family: 'cart', build: buildCart, float: 0, held: 'none', ghost: false, mule: { hat: true, z: CART_MULE_Z } }
  } else if (u.kind === 'pet') {
    // A town's cat, dog, squirrel or hen (the 3D lab's): 'cat', 'cat/grey'.
    const [kind, coat] = (u.variant ?? 'cat').split('/') as [PetKind, string?]
    pet = { kind, move: petMove(PET_SCALE[kind]) }
    spec = petSpec(kind, coat ?? '')
    scale = PET_SCALE[kind]
  } else if (u.kind === 'muleAlone') {
    // The mule out of its shafts (the 3D lab's).
    spec = { ...muleSpec(u.variant === 'raidersMule'), family: 'mule', float: 0, held: 'none', ghost: false }
  } else if (u.rank === 'npc' && !LOOKS[u.kind] && (ENEMY_BY_ID[u.kind] || MINIONS[u.kind])) {
    // A beast or a machine that is a scene piece (the chimera and the turret of #210's cameo): its own rig, not a ghost.
    const e = ENEMY_BY_ID[u.kind]
    const m = MINIONS[u.kind]
    spec = e ? specFor(e.rig, e.look ?? e.id, true) : specFor(m!.rig, m!.look, false)
    scale = (e ? e.scale * NPC_BEAST_SCALE : m!.scale)
    color = e ? e.color : m!.color
  } else if (u.rank === 'npc') {
    const look = LOOKS[u.kind] ?? LOOKS.peddler!
    spec = humanoid(look, `look:${LOOKS[u.kind] ? u.kind : 'peddler'}`)
    // A digger of the chain gang (#205) is a small one, chained or running.
    scale = NPC_SCALE[u.kind] ?? MINIONS[u.kind]?.scale ?? 1
    // A hero of another league (the intro's, the cameo's gunslinger) shoots and swings in their own light.
    if (look.hero && look.glow) color = look.glow
  } else if (u.kind === 'mimic') {
    // The mimic IS the chest it hid in (#225; owner, 2026-12-24): the same shape, colours and size, so nothing changes until its lid lifts.
    const tier = u.variant === 'wood' || u.variant === 'gold' ? u.variant : 'iron'
    spec = specFor('mimic', tier, true)
    scale = CHEST_LOOK[tier].scale
    color = ENEMY_BY_ID.mimic!.color
  } else if (u.kind === 'chest') {
    // A real chest on the mimic's bones (the 3D lab's: the level's chests are `levelProps.ts`).
    const tier = u.variant === 'wood' || u.variant === 'gold' ? u.variant : 'iron'
    spec = { key: 'chest:' + tier, family: 'mimic', build: () => buildMimic(tier, true), float: 0, held: 'none', ghost: false }
    scale = CHEST_LOOK[tier].scale
  } else if (u.kind === 'caravan') {
    // The escort's cart (#85).
    spec = { key: 'cart', family: 'cart', build: buildCart, float: 0, held: 'none', ghost: false, mule: { hat: false, z: CART_MULE_Z } }
  } else {
    const e = ENEMY_BY_ID[u.kind]
    const m = MINIONS[u.kind]
    // A Soul Warden's spirit (#95): its old shape, drawn as a glowing ghost.
    if (e && u.team === 0) { spec = { ...specFor(e.rig, e.look ?? e.id, true), ghost: true }; scale = e.scale; color = SPIRIT_COLOR } else if (e && u.variant === 'turncoat') {
      // The caravan guard gone over to the raiders (#259): his guard's coat and Sunford's sun, a bandit's bandana and sword.
      spec = specFor('humanoid', 'caravanTurncoat', true); scale = e.scale; color = e.color
    } else if (e && u.variant === 'skull' && LOOKS.banditArcherSkull) {
      // The second archer over the first level's bridge: a skull mask over fair hair, so the pair are not twins.
      spec = specFor('humanoid', 'banditArcherSkull', true); scale = e.scale; color = e.color
    } else if (e) { spec = specFor(e.rig, e.look ?? e.id, true); scale = e.scale; color = e.color } else if (m) { spec = specFor(m.rig, m.look, u.team !== 0); scale = m.scale; color = m.color } else spec = humanoid(LOOKS.bandit!, 'look:bandit')
  }
  const rig = cloneRig(template(spec.key, spec.build))
  by?.dress(rig, whoOf(spec, u.kind))
  rig.root.scale.setScalar(scale)
  // A robbed caravan's guard (#255): the spear in his back, the knife in his belly.
  if (u.wounded && !man) stickWound(rig, u.variant)
  // A boss (and, less, an elite) is lit round its edge in its own colour: it reads as the one that matters.
  if (u.rank === 'boss') setCelRim(rig.material, color, 0.55)
  else if (spec.ghost && u.team === 0 && ENEMY_BY_ID[u.kind]) setCelRim(rig.material, SPIRIT_COLOR, 0.45)
  else if (u.rank === 'elite') setCelRim(rig.material, color, 0.3)
  // A treant is green bark in a green wood: a warm rim lifts it off the leaves behind it (#playtest-weakspots #12).
  else if (u.kind === 'treant' && u.team === 1) setCelRim(rig.material, TREANT_RIM, 0.42)
  // The Breaking's hordes (an invaded zone): the same foes, tinted toward
  // blood and rimmed in ember red (afterplay §6: "by level and tint only").
  if (u.infernal) {
    setCelTint(rig.material, INFERNAL_TINT)
    if (u.rank !== 'boss') setCelRim(rig.material, INFERNAL_RIM, u.rank === 'elite' ? 0.4 : 0.28)
  }
  const off = spec.off ?? 'none'
  // A townsman with a staff or a wand has no attack of his own to tell it by: he carries it as a mage does, not as a club.
  const atk = u.rank === 'npc' && (spec.held === 'staff' || spec.held === 'wand') ? 'magic' : u.s.atkStyle
  const own = NPC_STYLE[u.kind] ?? styleOf(spec.held, off, atk)
  const set = clipSet(u.rank === 'npc' && own === 'unarmed' && !BOXERS.has(u.kind) ? 'folk' : own, off === 'shield', u.s.dual > 0 || off === 'dagger' || off === 'gun', off === 'tome' || off === 'orb', !!spec.robe)
  const posed = spec.family === 'humanoid' || spec.family === 'naga'
  const rest = rig.rest
  const pose = new Float32Array(N)
  pose.set(set.stance)
  const bite = BITE_REACH[spec.family]
  const mouth = rig.bones.mouth
  // A mount carries its rider (#74): a foe's look, seated in the saddle.
  const riderLook = u.rank !== 'hero' ? ENEMY_BY_ID[u.kind]?.rider : undefined
  let rider: Rig | undefined
  const saddle = rig.bones.saddle
  if (riderLook && saddle) {
    const look: Look = { ...(LOOKS[riderLook] ?? LOOKS.goblin!), fierce: true }
    const key = 'rider:' + lookKey(look)
    rider = cloneRig(template(key, () => buildHumanoid(look)))
    by?.dress(rider, { id: `look:${LOOKS[riderLook] ? riderLook : 'goblin'}`, key, look })
    rider.root.scale.setScalar(0.6)
    saddle.add(rider.root)
  }
  // A centaur's man (#300): out of the horse's shoulders, his own legs gone; he stands, aims and shoots as any archer does.
  let half: RigView | undefined
  if (riderLook && rig.bones.waist && !man) {
    half = makeRigView(u, undefined, by, riderLook)
    const root = half.rig.root
    root.scale.setScalar(MAN.scale)
    root.position.y = -MAN.waist * MAN.scale
    for (const l of ['legL', 'legR']) half.rig.bones[l]?.scale.setScalar(0.001)
    rig.bones.waist.add(root)
  }
  // The mule in the shafts.
  let mule: Rig | undefined
  if (spec.mule) {
    const m = muleSpec(spec.mule.hat)
    mule = cloneRig(template(m.key, m.build))
    by?.dress(mule, { id: m.id, key: m.key, look: null })
    mule.root.position.z = spec.mule.z
    rig.root.add(mule.root)
  }
  return {
    rig,
    rider,
    man: half,
    mule,
    ...(pet ? { pet } : {}),
    family: spec.family,
    scale,
    float: spec.float,
    held: spec.held,
    brim: !!spec.brim,
    off,
    set,
    ghost: spec.ghost,
    phase: (u.id * 1.7) % 6.28,
    squashT: -1,
    squashDepth: 0.2,
    squashAction: null,
    lastAction: null,
    yaw: u.facing,
    yawRate: 0,
    gaitV: 0,
    lastSpeed: 0,
    push: 0,
    fwd: 0,
    gone: false,
    color,
    pose,
    from: new Float32Array(N),
    blendT: 1,
    blendDur: 0,
    blendKey: null,
    loop: null,
    loopT: 0,
    clip: null,
    clipSrc: null,
    clipS: 0.7,
    clipAfter: -1,
    clipFollow: 0.3,
    combo: (u.id * 7) % 3,
    walkK: 0,
    kick: 1,
    stride: spec.robe ? 0.7 : 1,
    sec: new Float32Array(12),
    lastFlinch: 0,
    lastRootZ: 0,
    twist: 0,
    hitYaw: 0,
    flash: 0,
    flashHex: '#ffffff',
    blinkT: 0.5 + ((u.id * 0.37) % 3),
    dazed: 0,
    scared: 0,
    air: 0,
    down: 0,
    fallK: 0,
    crouch: 0,
    riseK: 0,
    fallBack: true,
    fallSide: u.id % 2 ? 1 : -1,
    fallFrom: 0,
    coil: (u.id * 1.7) % 6.28,
    neck: !!rig.bones.neck,
    fore: !!rig.bones.foreR,
    face: !!rig.bones.lids,
    jaw: !!mouth && mouth.scale.y > 0.99,
    mouthRest: mouth ? mouth.scale.y : 1,
    l1: posed && rest.legL ? (rest.shinL ? Math.abs(rest.shinL.p.y) : rest.hips ? rest.hips.p.y : 0) : 0,
    hx: rest.legR ? Math.abs(rest.legR.p.x) : 0,
    robe: !!spec.robe,
    roots: !!spec.roots,
    stepK: 0,
    staffK: 1,
    stow: 0,
    l2: posed && rest.footL ? Math.abs(rest.footL.p.y) : 0,
    trail: 0,
    trailOff: 0,
    trailHeavy: false,
    trailBone: bite ? 'head' : rig.bones.weapon ? 'weapon' : 'handR',
    trailOffBone: rig.bones.offhand ? 'offhand' : 'handL',
    reach: bite ?? WEAPON_REACH[spec.held],
    edge: bite ? 0.35 : WEAPON_EDGE[spec.held],
    offReach: off === 'dagger' ? 0.32 : off === 'shield' ? 0.3 : 0.16,
    rootZ: 0,
    rootY: 0,
    hopY: 0,
    hopFrom: 1,
    leapK: 0,
    pitch: 0,
    roll: 0,
    spin: 0,
    x: u.x,
    z: u.z,
    capeX: NaN,
    capeZ: NaN,
    vx: 0,
    vz: 0,
    go: false,
    wentX: 0,
    wentZ: 0,
    goX: u.x,
    goZ: u.z,
    pushT: 0,
    pushK: 0,
    fxAct: null,
    fxDone: false,
    fxHit: false,
    fxPuff: -1,
    trailWas: false,
    trailOffWas: false,
    lastX: NaN,
    lastZ: NaN
  }
}

/** Small folk that are scene pieces (npc rank, drawn at their own size): the celebration's goblins (#206); the chain gang's gnomes (#205) take the minion table's. */
const NPC_SCALE: Readonly<Record<string, number>> = { celebGoblin: 0.85 }
/** Scene pieces that stand their own way, whatever they hold: the celebration's goblins carry a crest on the shield arm (`celebrateProps.ts`). */
const NPC_STYLE: Readonly<Record<string, Style>> = { celebGoblin: 'bearer' }
/** Townsfolk whose bare hands are their weapon: they keep the guard. */
const BOXERS: ReadonlySet<string> = new Set(['sbMasterIronmonk'])
/** A boss beast seen as a scene piece (#210's chimera) is drawn a little under its fight size: a glimpse, not the stage. */
const NPC_BEAST_SCALE = 0.8

/** What a kind is built as, with whom it carries: a mount's rider, a centaur's man, and the chest's mimic (`mimic:gold`). */
const specsOf = (kind: string): Array<[Spec, string]> => {
  if (kind.startsWith('mimic:')) return [[specFor('mimic', kind.slice(6), true), 'mimic']]
  const e = ENEMY_BY_ID[kind]
  const m = MINIONS[kind]
  const spec = e ? specFor(e.rig, e.look ?? e.id, true) : m ? specFor(m.rig, m.look, true) : LOOKS[kind] ? humanoid(LOOKS[kind]!, `look:${kind}`) : null
  if (!spec) return []
  if (!e?.rider || !LOOKS[e.rider]) return [[spec, kind]]
  const id = `look:${e.rider}`
  return [[spec, kind], [humanoid({ ...LOOKS[e.rider]!, fierce: true }, id), id]]
}
/** Who the figures of these kinds are, and the hero in `look`: what the dresser is asked for. */
export const whosOf = (kinds: Iterable<string>, look?: Look): RigWho[] => [
  ...[...kinds].flatMap(k => specsOf(k).map(([s, id]) => whoOf(s, id))),
  ...(look ? [whoOf(humanoid(look, look.fem ? 'hero-f' : 'hero-m'), 'hero')] : [])
]

/** Are the bodies of these kinds here already (always, for the drawn cast)? */
export const rigsHere = (kinds: Iterable<string>): boolean => !dresser?.has || whosOf(kinds).every(w => dresser!.has!(w))

/** Build the templates a zone will need, one per call (the loader slices it). */
export const prewarmKinds = (kinds: Iterable<string>): Array<() => void> => {
  const jobs: Array<() => void> = []
  const seen = new Set<string>()
  for (const kind of kinds) {
    // (The mimic a chest may turn out to be is among them, by the chest's tier: ready before its lid lifts.)
    for (const [spec, id] of specsOf(kind)) {
      if (seen.has(spec.key)) continue
      seen.add(spec.key)
      jobs.push(() => { template(spec.key, spec.build) })
      if (!dresser) continue
      jobs.push(() => dresser?.prewarm(template(spec.key, spec.build), whoOf(spec, id)))
      if (id !== 'mimic') jobs.push(() => dresser?.fit?.(template(spec.key, spec.build), whoOf(spec, id)))
    }
  }
  return jobs
}

/** The hero's rig in `look`, made ready in steps of their own, so gear put on in play never holds a frame (#312). */
export const lookJobs = (look: Look): Array<() => void> => {
  const s = humanoid(look, look.fem ? 'hero-f' : 'hero-m')
  const rig = (): Rig => template(s.key, s.build)
  return [() => { rig() }, () => dresser?.prewarm(rig(), whoOf(s, 'hero')), () => dresser?.fit?.(rig(), whoOf(s, 'hero'))]
}
export const prewarmLook = (look: Look): void => { for (const job of lookJobs(look)) job() }

/** The template a monster's or minion's rig and look are built as (tests: no look falls through to another's). */
export const rigKeyFor = (rig: string, look: string): string => specFor(rig, look).key
