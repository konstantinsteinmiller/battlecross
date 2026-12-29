import { AFTER_ITEMS, BEAR_RING, CHARISMA_ITEMS, DEXTERITY_ITEMS, GAPFILL_ITEMS, INFERNALS, ITEMS, MYTHICS, SMITHED, SMITH_LINES, SMITH_METAL, SMITH_PIECES, smithItemId, TIER_COLOR, type ItemDef, type SmithLine, type SmithMetal, type SmithPiece } from '../data/items'
import { CLASSES, CLASS_IDS, PRESTIGE_IDS, endgameOf, skillsOf, type ClassId } from '../data/skills'
import { HERO_OUTFITS, heroPortraitId } from './heroPortrait'
import { BRAND_REFS } from './brandRefs'
import { ORNAMENTS } from './ornamentRefs'
import { BOSS_HEADS, CHASE_HEADS, type BossHeadLook } from './bossHeadArt'
import { BAR_FRAME_REFS } from './barFrameRefs'
import { CG_BANNER, COVER_RECOMPOSED, COVER_SCENES, FAMILY_SIZE, VOID_DRAGON, type CoverScene } from './coverScenes'
import { CLASS_EMBLEM_BLURBS, HERB_BLURBS, MARK_ICONS, ORE_BLURBS, SLOT_BLURBS, SLOT_GLYPH, STATUS_BLURBS, UI_ICONS } from './iconBlurbs'
import { herbArtId, oreArtId } from './pouchRefs'
import { PLANTS } from '../data/plants'
import { MAT_LOOK, ORE_LOOK, POUCH_IDS, isMat } from '../data/ores'
import { GLYPHS } from '../../components/art/glyphs'
import { MAP } from '../data/zones'
import { statusTint } from '../../components/art/tints'

/**
 * ─── The art manifest ────────────────────────────────────────────────────────
 *
 * What a painter can replace, on which reference sheet it goes out, and the
 * prompt it goes out with. The game already loads painted files by name
 * (`game/assets/overrides.ts`); this module is the other half of that round
 * trip: the dev bench (`views/ArtSheets.vue`) draws every sheet from it, the
 * tools (`tools/art-prompts.mjs`, `art-status.mjs`, `slice-sheets.mjs`) read
 * it or the `sheet-index.json` built from it, and the Art Desk sends the
 * prompt blocks it writes.
 *
 * Pure TypeScript on purpose: no `.vue`, no canvas, no `import.meta.env`, so
 * plain Node can import it (`tools/ts-resolve.mjs`).
 *
 * THE LATTICE IS THE CONTRACT. Every panel is one cell (256 px square, or
 * 256 x 288 on the three-by-two sheets, see `TALL`), counted from the sheet's
 * origin, with no gutter and no padding, so a painted sheet is cut back with
 * integer arithmetic. Captions live on the separate key sheet.
 *
 * Every sheet is 4:3, 1:1 or 16:9: the shapes the image model offers.
 *
 * Not in here, by decision: `voidLord` (not a speaker), the status icons
 * (vector only). The hero is in, as four paintings of the same face, one per
 * outfit family (`art/heroPortrait.ts`); the code-drawn bust, which follows
 * every piece he wears, stays the fallback.
 */

/** One panel of a sheet, in px. */
export const CELL = 256
/**
 * The height of a panel on a three-by-two sheet. With square panels that
 * sheet is 3:2, a shape the image model does not offer; a return of any other
 * shape re-composes the grid. 256 x 288 panels make it 768 x 576, exactly 4:3,
 * with no blank panel for the model to invent content for and still one class
 * (one accent colour) per sheet.
 */
export const TALL = 288
/** How much of its panel a drawing's own box takes: the glyph's inset in
 *  `ArtIcon` (10 % a side), so a painted icon lands where the drawn one was.
 *  The margin around it is not empty by rule: a glyph that runs past its box
 *  is drawn whole (see `placeOf` in the bench). */
export const REF_SCALE = 0.8
/**
 * How much of its panel an ICON's longest side takes on a reference sheet
 * (items, skills, the coin; not the busts, which stay on their box).
 *
 * The image model paints a thing at the size the reference shows it, and
 * with detail to match: at the glyph's own inset an icon was 55 to 70 % of
 * its panel, and came back small, fine-lined and hard to read at 40 px. At
 * 84 % it is drawn, and painted, large and bold, and still keeps 8 % of
 * plain ground on every side so nothing touches a cut line. The slicer trims
 * an icon to its own paint, so this size never reaches the game.
 */
export const ICON_FILL = 0.84
/** An icon shown in a round frame stays inside its panel's inscribed circle:
 *  its farthest point from the middle, as a share of half the panel. */
export const ICON_FILL_ROUND = 0.9

// ─── What the renderer can load ──────────────────────────────────────────────

export type ArtKind = 'items' | 'skills' | 'portraits' | 'ui' | 'textures' | 'icons' | 'logo' | 'landmarks'

/** Town and quest speakers, as the brief sets them out. */
const TOWN_LOOKS = ['smith', 'peddler', 'elder', 'healer', 'goblinTrader', 'captain', 'fence', 'dwarf', 'tinker'] as const
const TRAINER_LOOKS = ['trainerAegis', 'trainerShadow', 'trainerPyro', 'trainerSovereign', 'trainerChrono', 'trainerBlood', 'trainerAether', 'trainerGeo'] as const
/** The other teachers: the class disciples and the masters of the skill UI, in two sheets. */
const MASTER_LOOKS_A = ['sfShadow', 'sfGeo', 'lightDisciple', 'windDisciple', 'frostDisciple', 'sbMasterAegis', 'sbMasterPyro', 'sbMasterShadow', 'sbMasterSovereign', 'sbMasterGeo', 'sbMasterAether', 'sbMasterChrono'] as const
const MASTER_LOOKS_B = ['sbMasterBlood', 'sbMasterWindrunner', 'sbMasterFrostwarden', 'sbMasterLightbringer', 'sbMasterBeastcaller', 'sbMasterElementalist', 'sbMasterSoulwarden', 'sbMasterIronmonk', 'sbMasterBard'] as const
const SPEAKER_LOOKS = ['goblinKing', 'warlord', 'oracle', 'dragon', 'archDemon'] as const
/** Everyone else with a face in the talk window (#164): the afterplay's people, the traders, the fair, the freed. */
const PEOPLE_LOOKS_A = ['scoutWren', 'sunkenPriest', 'mysteriousWanderer', 'mayorBrenna', 'freedPeddler', 'freedHerbalist', 'freedFarmers', 'villager', 'child'] as const
const PEOPLE_LOOKS_B = ['sbCollector', 'sbFence', 'sbGambler', 'sbAlchemist', 'sbHealer', 'sbArmorer', 'sbWeapons', 'sbJeweler', 'merchantF'] as const
/** The old storyteller of the intro and the Void Rift's seal (#172). */
const PEOPLE_LOOKS_D = ['chronicler'] as const
/** The shops, healers and smiths that shared a face with another (the portrait pass): one each now. */
const PEOPLE_LOOKS_E = ['oakArmorer', 'ironArmor', 'ironOrderArmor', 'oakWeapons', 'oakHealer', 'ironHealer', 'ironWeapons', 'syndicateBoss'] as const
const PEOPLE_LOOKS_C = ['sunfordGambler', 'sunfordCups', 'fairPip', 'fairBess', 'fairHob', 'oakGambler', 'miner'] as const
/** The people with a face in the talk window that had only the drawn bust: folk, guards, the survivor, the squire. */
const PEOPLE_LOOKS_F = ['villagerF', 'farmer', 'childF', 'squire', 'townGuard', 'dwarfGuard', 'survivor', 'orderGuard', 'syndicate'] as const
/** The Bandit Chief of the first level (his offer, his barks): the drawn bust until 2026-12-17. */
const PEOPLE_LOOKS_G = ['banditChief'] as const
/** Shipped townsfolk shown as the finish to match, never as a face to copy. */
const PEOPLE_FINISH = ['public/images/portraits/elder.webp', 'public/images/portraits/healer.webp'] as const
/** The hero, once per outfit family: `hero-tunic` … `hero-plate`. */
const HERO_LOOKS: readonly string[] = HERO_OUTFITS.map(o => heroPortraitId(o))
/** The girl hero (roadmap #71), the same four: `hero-f-tunic` … `hero-f-plate`. */
const HERO_F_LOOKS: readonly string[] = HERO_OUTFITS.map(o => heroPortraitId(o, 'f'))

/** Every drop-in the pipeline paints, by the folder the build scans. */
export const ART_CATALOGUE: Readonly<Record<ArtKind, readonly string[]>> = {
  items: [...ITEMS, ...SMITHED, ...MYTHICS, ...AFTER_ITEMS, ...INFERNALS].map(i => i.id),
  skills: CLASS_IDS.flatMap(c => [...skillsOf(c), ...endgameOf(c)].map(s => s.id)),
  portraits: [...TOWN_LOOKS, ...TRAINER_LOOKS, ...MASTER_LOOKS_A, ...MASTER_LOOKS_B, ...SPEAKER_LOOKS, ...PEOPLE_LOOKS_A, ...PEOPLE_LOOKS_B, ...PEOPLE_LOOKS_C, ...PEOPLE_LOOKS_D, ...PEOPLE_LOOKS_E, ...PEOPLE_LOOKS_F, ...PEOPLE_LOOKS_G, ...HERO_LOOKS, ...HERO_F_LOOKS],
  // ... and the border-inset ornaments of the cel interface (`ORNAMENTS`).
  ui: ['coin', 'cup', 'wanted', 'lesson-arrow', 'map', 'bg-trade', 'bg-inventory', 'bg-skills', 'bg-forge', 'bg-alchemy', 'bg-ore', ...ORNAMENTS.map(o => o.id), ...Object.keys(BAR_FRAME_REFS)],
  textures: ['ground'],
  // Defined below with their sheets (`ICON_CELLS`); a getter, because the
  // cells are built after this table.
  get icons() { return [...ICON_CELLS, ...BOSS_HEAD_CELLS, ...CHASE_HEAD_CELLS].map(c => c.id) },
  // The painted badge and the loader's mascot (roadmap #65); the two painted
  // title candidates (roadmap #76).
  logo: ['emblem', 'mascot', 'wordmark'],
  // Defined below with their sheets (`LANDMARK_SETS`): every place on the world
  // map, and the towns the demons can burn, as they stand burned.
  get landmarks() { return LANDMARK_CELLS.map(c => c.id) }
}

/** Where a painted file goes, relative to `public/`. The name is the id. */
export const artTarget = (kind: ArtKind, id: string): string => `images/${kind}/${id}.webp`

// ─── Blurbs: WHAT IT IS, in material and shape ───────────────────────────────
//
// 62 items share 31 kind glyphs, so the blurb is what tells two swords apart.
// Two rules, both learned from returns that could not be used:
//   · every noun is a thing the painter draws, so no lore nouns and no
//     metaphors ("heart of the mountain" paints a heart, "dragon smasher" a
//     dragon). The item's NAME never enters a prompt for the same reason;
//   · the Blood Alchemist reads as alchemy: vials and red essence.

const ITEM_BLURBS: Readonly<Record<string, string>> = {
  // Main hand
  sunfordBlade: 'a one-handed arming sword, a hand longer than a shortsword: a bright straight steel blade with a glowing green line down its fuller, a brass crossguard, a blue leather grip and a brass pommel shaped like a small sun',
  rustedShortsword: 'a short one-handed sword: a stubby straight blade of pitted, rust-flecked iron, a plain bar crossguard, a leather-wrapped grip and a round pommel',
  apprenticeStaff: 'a plain, slightly knotted wooden staff topped with one smooth round crystal ball held in a simple curved wooden fork',
  scoutsHandgun: 'a small single-barrel pistol: a short steel barrel, a curved wooden grip and one small sight block on top',
  ironBroadsword: 'a broad one-handed sword: a wide, clean straight blade of polished iron with a central ridge, a thick gold bar crossguard, a brown leather grip and a round gold pommel',
  vipinsStiletto: 'a slim, needle-pointed dagger: a narrow tapering blade, a short gold crossguard and a small wooden grip',
  aetherCarbine: 'a short carbine: a longer steel barrel with two brass bands, a wooden grip and one small glass capsule of bright liquid set on top of the barrel',
  ashenGreatsword: 'a very large two-handed sword: a long, wide blade of dark soot-grey steel with a pale groove down its middle, a wide crossguard and a long wooden grip',
  archmageWand: 'a short, slim wooden wand with a gold-capped handle, tipped with one large four-pointed star',
  chronoBlade: 'a slender one-handed sword: a straight blade of pale polished steel with a row of small engraved tick marks along it, a thin gold crossguard and a round pommel set with a small flat disc',
  bloodForgedAxe: 'a heavy battle axe: one broad curved blade and one small back blade of dark steel with a crimson band along the cutting edge, on a straight wooden haft',
  voidCannon: 'a stubby hand cannon: a thick dark-steel barrel with a wide flared muzzle ring, one round rivet on its side and a short wooden grip underneath',
  dragonSmasher: 'a huge two-handed war hammer: a long blocky steel head with a flat striking cap at each end, on a thick straight wooden shaft',
  bladeOfTheUnbound: 'an ornate one-handed sword: a long, bright mirror-steel blade with a gold inlay line, a wide curved gold crossguard, a wrapped grip and a jewelled pommel',
  aetheriumDestroyer: 'a heavy long-barrelled pistol plated in gold and steel: a thick barrel with three cooling fins, a large glass capsule of bright liquid on top and a sturdy curved grip',
  // Off hand
  woodenBuckler: 'a small shield of wooden planks with an iron rim, crossed by two iron straps',
  tomeOfNovices: 'a thick closed book seen from the front: a plain cloth cover, a leather spine down its left side and one four-pointed star stamped on the cover',
  ironShield: 'a shield of riveted iron plate with a raised cross-shaped rib and a rolled rim',
  syringeOfTheAdept: 'a brass-and-glass laboratory syringe held diagonally: a clear glass barrel half full of red liquid, a flat brass plunger on top and a short steel nozzle',
  aethericBattery: 'a squat power cell seen from the front: a steel casing with rounded corners, one terminal cap on top and a large lightning-bolt mark on its face',
  aegisTowerShield: 'a tall, heavy shield of thick polished steel plate with a wide raised rim, a cross-shaped rib and four round rivets',
  orbOfEternalFlame: 'a smooth glass sphere resting on a small flat foot, with one solid teardrop-shaped flame painted inside it',
  shieldOfTheFallen: 'a battle-worn shield of gold-edged steel with a cross-shaped rib, two shallow dents and one notch cut in its rim',
  // Body
  paddedTunic: 'a sleeveless quilted cloth tunic with diamond stitching, short shoulder flaps and a simple cloth belt',
  leatherDoublet: 'a fitted brown leather jerkin with short shoulder flaps, a row of small buckles down the front and a wide belt',
  chainmailVest: 'a sleeveless vest of small steel rings with a plain steel collar, short shoulder flaps and one round clasp on the chest',
  scholarsRobe: 'a long, loose cloth robe with wide short sleeves, a V-shaped collar and a pale trim line down the front',
  reinforcedPlate: 'a steel breastplate with riveted bands across the belly, short rounded shoulder plates and one round boss on the chest',
  assassinsGarb: 'a close-fitting dark leather vest with a high collar, crossed chest straps and a narrow belt',
  chronoWeaverCloak: 'a long cloth robe with wide short sleeves and a deep V collar, edged with a pale band and fastened by one round brass clasp',
  bloodSoakedPlate: 'a heavy steel breastplate lacquered deep crimson along its edges, with short rounded shoulder plates and one round boss on the chest',
  exoArmorChassis: 'a boxy mechanical chest rig of steel plates with bolted seams, short squared shoulder blocks and one round glass lens in the middle of the chest',
  dragonscaleHauberk: 'a breastplate covered in rows of large overlapping rounded scales, with short scaled shoulder plates and one round boss on the chest',
  vestmentsOfSovereign: 'a long ceremonial cloth robe with wide short sleeves, a deep V collar, a broad gold trim band down the front and a gold hem',
  armorOfTheTitan: 'a massive, thick-plated breastplate of gold-edged steel with large rounded shoulder plates, a raised centre ridge and one large round boss on the chest',
  // Head: seen from the front, never on a head (a face is a subject of its own)
  quiltedCap: 'a round, close-fitting skullcap of quilted cloth with diamond stitching, a thick rolled brim band and a small round button on top',
  stalkersHood: 'an empty soft cloth hood seen from the front: a pointed peak, a deep dark oval opening where a face would be, and two short ties hanging at the bottom',
  ironcladHelm: 'an empty open-faced steel helmet seen from the front: a round dome with a centre ridge, a riveted brow band, a short stubby crest block on top and a narrow gap down the front',
  seersCirclet: 'a thin gold headband seen from the front, rising to a point in the middle that holds one large diamond-cut stone, with one tiny round stone on each side',
  wyrmguardGreathelm: 'an empty closed bucket-shaped steel helmet seen from the front: a flat-topped barrel with one dark T-shaped slit, a centre ridge and two round rivets on the cheeks',
  hatOfTheStarweaver: 'a tall pointed cloth hat with a wide round brim, its tip bent slightly to one side, a broad gold band around the base of the cone and one small four-pointed star on the cone',
  // Hands: ONE glove, fingers up, nothing inside it
  hideGloves: 'one empty mitten of rough brown leather seen from the back, fingers up: a rounded hand, a separate thumb, two stitched seam lines and a wide turned-back cuff',
  ironGauntlets: 'one empty iron plate gauntlet seen from the back, fingers up: a boxy hand of riveted plates with a knuckle band, a separate thumb plate and a wide flared wrist cuff',
  emberweaveGloves: 'one empty fine cloth glove seen from the back, fingers up: a slim rounded hand, a separate thumb, a wide cuff with a pale trim line and one small flame-shaped patch stitched on the back of the hand',
  duelistsGrips: 'one empty fitted glove of dark leather seen from the back, fingers up: a rounded hand with a padded knuckle strip, a separate thumb and a narrow buckled wrist strap',
  voidforgedGauntlets: 'one empty heavy plate gauntlet of dark steel seen from the back, fingers up: thick layered plates, a studded knuckle band, a separate thumb plate and a long flared cuff with a bright rim',
  gripsOfTheTempest: 'one empty ornate leather glove seen from the back, fingers up: a rounded hand with gold stitching, a separate thumb, one small lightning-bolt plate on the back of the hand and a wide gold-edged cuff',
  // Feet: ONE boot from the side, toe to the right
  trailBoots: 'one worn ankle boot of soft brown leather seen from the side, toe pointing right: a rounded toe, a folded cuff, a thick dark sole and one creased seam at the ankle',
  pathfindersBoots: 'one calf-high leather boot seen from the side, toe pointing right: a folded cuff, two small buckled straps across the shin and a thick dark sole',
  forgeplateGreaves: 'one armoured steel boot seen from the side, toe pointing right: banded shin plates, a flared knee guard on top, a rounded steel toe cap and a thick dark sole',
  mistwalkerBoots: 'one soft cloth boot seen from the side, toe pointing right: a slim toe curling slightly up, a wide cuff with a pale trim band, cloth wrappings around the ankle and a thin sole',
  stormstrideGreaves: 'one heavy armoured steel boot seen from the side, toe pointing right: thick overlapping shin plates, a large pointed knee guard, one small fin-shaped flange at the heel and a thick dark sole',
  treadsOfTheHorizon: 'one ornate tall leather boot seen from the side, toe pointing right: gold edging along the cuff and the sole, one small wing-shaped ornament at the ankle and a gold toe cap',
  // Trinkets
  copperBand: 'a plain, slightly dented copper finger ring set with one small rough-cut stone on top',
  ringOfMending: 'a smooth gold finger ring set with one round polished stone on top, held by four tiny claws',
  bandOfSwiftness: 'a thin gold finger ring with one pointed diamond-cut stone on top and a small fin-shaped flange on each side of the setting',
  castersEmblem: 'a diamond-shaped pendant on a short loop of pale cord: a flat faceted plate with a smaller pale diamond inlaid in its middle',
  infiltratorsCharm: 'a diamond-shaped pendant on a short loop of pale cord: a dark matte plate with a narrow pale slit-shaped inlay in its middle',
  timekeepersHourglass: 'a small hourglass: two glass bulbs holding coloured sand, half in the top and half in the bottom, between two flat gold end plates',
  ringOfTheVampyre: 'a heavy gold finger ring with a pointed claw-shaped setting holding one deep, dark teardrop-cut stone',
  sovereignsSignet: 'a broad gold signet ring with a flat oval face on top, engraved with three small points in a row',
  // The Dexterity set
  pickpocketsKnife: 'a short plain dagger with a stubby single-edged blade, a bare iron crossguard and a wrapped cord grip',
  serpentsFang: 'a slim curved dagger whose blade bends like a snake fang, with a thin groove down its middle and a small green stone in the pommel',
  phantomRapier: 'a long thin rapier with a pale blade, a swept basket guard of fine silver wire and a narrow dark grip',
  fangOfTheWindless: 'a slim silver dagger with a gently curved blade etched with three swirling wind lines, a small gold wing-shaped crossguard and a pale blue gem in the pommel',
  roguesBuckler: 'a small round dark-leather buckler with a plain iron rim and a single iron stud in the middle',
  venomVial: 'a small round-bellied glass bottle with a long thin neck and a cork stopper, half full of bright green liquid',
  swiftguardBuckler: 'a small round steel buckler with a raised centre boss and two curved blade-like fins on its rim',
  nightshadeFlask: 'a tall slim brass-and-glass syringe held diagonally: a clear barrel filled with dark purple liquid, a flat brass plunger on top and a long thin steel nozzle',
  windveilTarge: 'a light round targe of pale wood edged with silver, painted with three swirling wind curls around a small silver boss',
  shadowdancersBuckler: 'a small round shield of dark blackened steel with a thin gold rim and a gold crescent moon inlaid across its face',
  scoutsBandana: 'an empty soft cloth hood seen from the front, short and rounded, in dull green, with a deep dark oval opening and two short ties at the bottom',
  nightcowl: 'an empty dark grey cloth hood seen from the front: a pointed peak, a deep dark oval opening and a narrow band of stitched leather across the brow',
  shadowveilHood: 'an empty deep purple cloth hood seen from the front: a pointed peak, a long draped cape collar around the bottom and a small silver clasp at the throat',
  windrunnersCap: 'a snug pale leather cap with a short curved brim at the front, two small silver wing shapes on its sides and a thin chin strap',
  maskOfTheSilentWind: 'an empty black hood seen from the front with a pale half-mask sewn onto it: a smooth plain mask with two narrow eye slits, and swirling silver wind lines stitched along the edge',
  rangersJerkin: 'a fitted green leather jerkin with short shoulder flaps, laced ties down the front and a wide brown belt with a small pouch',
  nightstalkerLeathers: 'a fitted dark leather tunic with overlapping scale-like plates on the chest, a high collar, dark straps across the front and a wide belt',
  windridersHarness: 'a light pale leather vest with crossed leather harness straps over the chest, small silver buckles and short shoulder flaps',
  mantleOfTheShadowDancer: 'a fitted black leather jacket with silver stitching and a high collar, two crossed gold-buckled straps over the chest and a short split cape hanging behind',
  thiefsGloves: 'one empty fitted glove of dark brown leather seen from the back, fingers up: a rounded hand, a separate thumb and a short plain cuff',
  cutpurseGloves: 'one empty fitted glove of black leather seen from the back, fingers up: a rounded hand with the fingertips cut open at the ends and a narrow buckled wrist strap',
  glovesOfTheGale: 'one empty fitted glove of pale grey leather seen from the back, fingers up: a rounded hand with a padded knuckle strip, a separate thumb and a flared silver-edged cuff shaped like a wing',
  softSoledShoes: 'one pair of low soft leather shoes seen from the side, toe pointing right: thin flexible soles, a simple lace across the top and no heel',
  catStepBoots: 'one soft calf-high dark boot seen from the side, toe pointing right: a folded cuff, a thin sole and a single small buckle at the ankle',
  shadowstepBoots: 'one calf-high purple-black leather boot seen from the side, toe pointing right: a close fit, a row of small silver buckles up the outside and a thin sole',
  windstrideBoots: 'one tall pale leather boot seen from the side, toe pointing right: a folded cuff, a small silver wing shape on the ankle and a thin grey sole',
  luckyCoin: 'a round gold coin on a short loop of cord with a square hole cut through its middle and a small star engraved above the hole',
  shadowBand: 'a thin dark steel finger ring with a flat black stone set on top and a thin silver line running around the band',
  sandglassOfTheSwift: 'a small hourglass: two glass bulbs holding pale silver sand, half in the top and half in the bottom, between two flat steel end plates each with a small wing shape',
  talonCharm: 'a single curved dark claw on a short loop of cord, capped at its base with a small gold ring and a red bead',
  windheart: 'a gemstone cut in a rounded heart outline with flat facets, pale blue with swirling white streaks inside it: a carved stone with hard, flat faces, set in a thin silver rim',
  // The Charisma set
  heraldsPin: 'a small round brass brooch with a pin behind it and a tiny trumpet engraved on its face',
  hymnalOfTheRoad: 'a small worn leather book with a cloth strap around it and a pale ribbon bookmark hanging out at the bottom',
  shepherdsCrook: 'a long plain wooden staff with a wide round hook curling over at its top end',
  minstrelsHat: 'a soft cloth cap with a floppy brim folded up at one side and one long feather standing up from the band',
  pilgrimsSandals: 'a pair of simple flat leather sandals with crossed straps that wrap around the ankle',
  falconersGloves: 'one thick leather glove with a long cuff reaching up the forearm and a padded patch across its back',
  bellOfTheHerd: 'a round bronze cow bell with a wide mouth, hanging from a short loop of leather strap',
  bannerOfTheHost: 'a tall wooden pole topped with a gold spearhead, with a long rectangular cloth flag hanging down from a crossbar',
  heraldsTabard: 'a sleeveless cloth tunic split into four squares of two alternating colours, with a broad belt at the waist',
  codexOfOaths: 'a thick heavy book bound in dark leather with brass corner plates and a single round gold clasp on its front',
  crownOfTheRightfulKing: 'a gold crown with five tall points, each tipped with a small round gem, and a band of square gems around it',
  scepterOfTheFirstKing: 'a short gold rod with a ribbed grip and a large round gem held in four curved claws at its top',
  heartOfTheMountain: 'a gemstone cut in a rounded heart outline with flat facets and one pale crack line down it: a carved stone with hard, flat faces',
  ringOfAbsolutePower: 'a thick, ornate gold finger ring with two engraved bands, set with one large brilliant-cut stone flanked by two tiny ones',
  // The colosseum's mythic prizes (#117)
  laurelOfTheVictor: 'a gold laurel wreath seen from the front: two curving branches of pointed gold leaves meeting at the front, tied there with a small crimson ribbon',
  gripsOfTheGladiator: 'one empty full-fingered armoured gauntlet in the reference\'s mitten shape, seen from the back: the fingers are one closed block of dark leather plates reaching to rounded leather tips, nothing pokes out of it (NOT fingerless, no open fingertips, no hand and no skin anywhere): crossed crimson straps over the back, a row of three gold knuckle studs, a separate covered thumb plate and a wide gold-banded cuff',
  sandstriderGreaves: 'one armoured boot seen from the side, toe pointing right: sand-coloured bronze shin plates laced over leather, a rounded knee guard, crimson straps at the ankle and a thick dark sole',
  crimsonBulwark: 'a large round shield lacquered deep crimson, with a broad gold rim, a raised gold boss in the middle and a ring of round gold rivets',
  mantleOfTheUndefeated: 'a heavy gold-trimmed steel breastplate with large rounded shoulder plates and a short crimson cape hanging behind both shoulders',
  heartOfTheArena: 'a large faceted crimson gemstone cut in a rounded heart outline, held in a ring of gold set with four small claws'
}

// The forge's catalogue (#99, #148): one shape per piece and build, its metal and its finish said apart.
const SMITH_SHAPE_BLURB: Readonly<Record<SmithLine, Record<SmithPiece, string>>> = {
  str: {
    sword: 'a straight one-handed sword: a plain double-edged blade of {m} with a central ridge, a bar crossguard, a leather-wrapped grip and a round pommel',
    hammer: 'a one-handed war hammer: a blocky {m} head with a flat striking face, on a straight wooden haft bound with leather',
    shield: 'a kite-shaped shield of riveted {m} plate with a raised centre rib and a rolled rim',
    helm: 'an empty {m} helmet seen from the front: a round dome with a centre ridge, a riveted brow band and two cheek guards',
    plate: 'a {m} breastplate with short rounded shoulder plates, two riveted bands across the belly and a plain round boss on the chest',
    greaves: 'one armoured {m} boot seen from the side, toe pointing right: banded shin plates, a rounded knee guard, a rounded toe cap and a thick dark sole'
  },
  dex: {
    sword: 'a slim {m} dagger: a short narrow double-edged blade, a small curved guard, a thin leather-wrapped grip and a ring pommel',
    hammer: 'a light {m} rapier: a long thin blade with a swept hilt of curved bars around the hand, a thin grip and a round pommel',
    shield: 'a small round {m} buckler with a raised centre boss and a thin rolled rim, light and handy, a leather grip strap showing',
    helm: 'an empty leather hood with a pointed {m}-studded brow band, seen from the front, with a narrow face opening',
    plate: 'a fitted leather jerkin seen from the front, with overlapping {m} scale plates on the chest and shoulders, laced at the sides',
    greaves: 'one light leather boot seen from the side, toe pointing right: a {m} shin band, a buckled strap at the ankle and a thin dark sole'
  },
  int: {
    sword: 'a short magic wand: a slim dark rod with a {m} cap at each end and a small round blue gem floating above the tip',
    hammer: "a tall mage's staff: a straight dark wooden shaft bound with {m} rings, a {m} crown of three curved prongs holding a round blue gem",
    shield: 'a closed spellbook bound in dark blue leather with {m} corner plates and a {m} clasp, a round blue gem set in the cover',
    helm: 'a {m} circlet seen from the front: a thin band with a pointed centre peak holding one round blue gem',
    plate: "a flowing scholar's robe seen from the front, dark blue cloth with a {m} thread hem, a {m} clasp at the collar and wide sleeves",
    greaves: 'one soft cloth boot seen from the side, toe pointing right: dark blue cloth with a {m} cuff, a {m} buckle and a thin dark sole'
  },
  skl: {
    sword: 'a compact one-handed pistol seen from the side, muzzle pointing right: a short {m} barrel, a dark wooden grip and a small round sight on top',
    hammer: 'a long-barrelled rifle seen from the side, muzzle pointing right: a {m} barrel with a ribbed jacket, a dark wooden stock and a small round scope',
    shield: 'a boxy aether battery: a squat dark case with {m} corner plates, two {m} terminals on top and a glowing violet gem window in the front',
    helm: 'a close-fitting leather cap with a short {m}-trimmed brim, seen from the front, and a small round violet gem at the brow',
    plate: 'a fitted leather harness seen from the front, with crossed straps, {m} buckles, a row of small pouches and a violet gem at the chest',
    greaves: 'one practical leather boot seen from the side, toe pointing right: {m} shin strap buckles, a small pouch at the ankle and a thick dark sole'
  },
  cha: {
    sword: 'a short ceremonial sceptre: a gold-ribbed rod, a {m} grip and a large round gold gem held in four curved {m} claws at the top',
    hammer: "a tall standard-bearer's staff: a straight dark shaft topped by a {m} crossbar from which hangs a small gold-trimmed banner",
    shield: 'a heavy codex bound in dark red leather with {m} corner plates and a single round gold clasp on its front',
    helm: 'a {m} crown seen from the front: a band with five tall points, each tipped with a small round gold gem',
    plate: "a herald's tabard seen from the front: a long dark red cloth with a {m} embroidered border and a large {m} sun emblem on the chest",
    greaves: 'one fine boot seen from the side, toe pointing right: soft dark red leather with a {m} cuff, a {m} buckle and a thin dark sole'
  },
  end: {
    sword: 'a heavy flanged mace: a round {m} head with six raised ridges, on a short thick haft bound with leather and a flared pommel',
    hammer: 'a broad single-bladed battle axe: a wide {m} blade with a rounded edge and a thick back, on a straight wooden haft bound with leather',
    shield: 'a tall heavy tower shield of riveted {m} plate with a thick rolled rim, a raised centre boss and two bands across it',
    helm: 'an empty heavy {m} helmet seen from the front: a rounded dome, a broad riveted brow band, a nose guard and deep cheek guards',
    plate: 'a thick {m} cuirass with broad rounded shoulder plates, three riveted bands across the belly and a wide belt',
    greaves: 'one heavy armoured {m} boot seen from the side, toe pointing right: broad banded shin plates, a large knee guard, a steel toe cap and a thick dark sole'
  }
}
const SMITH_METAL_BLURB: Readonly<Record<SmithMetal, string>> = {
  iron: 'dull grey hammered iron', silver: 'bright pale silver', gold: 'polished warm gold', mithril: 'pale blue-white gleaming mithril',
  adamant: 'dark gunmetal-charcoal adamant, a dense near-black grey metal (NOT red, NOT crimson), with a thin red glow only along its edges and a few small red rivets or gems',
  aetherite: 'glowing violet aetherite, a luminous crystalline metal with pale lilac light running along its edges'
}
const SMITH_BLURBS: Readonly<Record<string, string>> = Object.fromEntries(SMITH_LINES.flatMap(line => (Object.keys(SMITH_METAL) as SmithMetal[]).flatMap(metal => SMITH_PIECES.flatMap(piece => [false, true].map(master => [
  smithItemId(metal, piece, master, line),
  SMITH_SHAPE_BLURB[line][piece].split('{m}').join(SMITH_METAL_BLURB[metal]) + (master ? ', finished as a masterwork: a fine engraved border line along every edge and one small round gem set in the middle' : '')
])))))
/** The gap-fill set's blurbs (the audit's hundred and five pieces), by line. Same rules as above. */
const GAPFILL_BLURBS: Readonly<Record<string, string>> = {
  // Strength
  ashwallHeater: 'a kite-shaped shield of soot-black steel with a pale riveted rim and a raised ash-grey cross rib',
  wyrmhidePavise: 'a tall shield faced with rows of overlapping dull green rounded scales, an iron rim and a short curved horn standing out of its centre boss',
  footmansKettleHat: 'an empty round iron bowl of a helmet seen from the front, with a broad flat brim all the way round and a simple leather chin strap',
  ironbrowSallet: 'an empty steel helmet seen from the front: a smooth rounded dome that sweeps down at the back, a heavy riveted brow ridge and a narrow eye slit',
  warlordsBarbute: 'an empty steel helmet seen from the front with a deep T-shaped face opening, a high rounded crown, a short red horsehair crest and a pair of bronze cheek rivets',
  helmOfTheSunderedThrone: 'an empty heavy gold-edged steel helmet seen from the front: a tall domed crown split by one deep crack, a gold band across the brow, a narrow T-shaped slit and two short curved gold horns',
  recruitsCuirass: 'a plain dull steel cuirass with short strap shoulders, a single riveted band across the belly and a patched leather belt',
  stonecuttersMitts: 'one empty stubby gauntlet of thick brown leather with riveted iron knuckle plates, seen from the back, fingers up: a rounded mitten shape with a short cuff',
  ashforgedGauntlets: 'one empty heavy gauntlet of soot-dark steel seen from the back, fingers up: a rounded mitten shape of overlapping plates, a pale ember-orange seam along the knuckles and a flared cuff',
  warbringerGauntlets: 'one empty gauntlet of dark steel seen from the back, fingers up: a rounded mitten shape with three short spikes across the knuckles, a crimson cloth wrap at the wrist and a broad flared cuff',
  titanfistGauntlets: 'one empty massive gauntlet of gold-edged steel seen from the back, fingers up: a rounded mitten shape of thick plates, a large round gold boss on the back of the hand and a broad gold cuff',
  footmansGreaves: 'one plain armoured boot seen from the side, toe pointing right: a single dull iron shin plate strapped over brown leather, a rounded toe and a thick sole',
  ironshodGreaves: 'one armoured boot seen from the side, toe pointing right: two riveted iron shin bands, a small round knee guard, a heavy iron toe cap and a thick dark sole',
  warlordsSabatons: 'one heavy armoured boot seen from the side, toe pointing right: overlapping dark steel plates over the foot, a pointed toe, a crimson strap at the ankle and a broad rounded knee guard',
  greavesOfTheMountainfall: 'one massive armoured boot seen from the side, toe pointing right: thick gold-edged steel shin plates, a large rounded knee guard shaped like a boulder and a heavy stone-grey sole',
  sergeantsSignet: 'a thick plain iron finger ring with a flat square top engraved with two crossed swords',
  brawlersKnuckleRing: 'a heavy steel ring made as a short row of four blunt knuckle studs, with a dull ember-orange line along its inside',
  bloodiedWarMedal: 'a round bronze medal hanging from a short red ribbon, a sword pointing down stamped on its face and a dark red stain along one edge',
  // Endurance
  watchmansCudgel: 'a short thick wooden cudgel with a rounded knobbed head bound by two iron bands and a leather wrist loop on its handle',
  ironboundMace: 'a heavy flanged mace: a round iron head with six raised ridges on a short thick wooden haft bound with leather and a flared iron pommel',
  stonehideCleaver: 'a broad single-bladed axe: a wide, thick blade of grey stone-dull steel with a notched back, on a short thick haft wrapped in rough hide',
  bulwarkMaul: 'a heavy one-handed maul: a squat blocky steel head with a wide flat face and a thick back spike, a broad steel plate guard above the grip and a wrapped haft',
  mountainsplitterAxe: 'a huge single-bladed battle axe: a wide curved blade of dark steel with a pale frost-blue edge and a heavy hammer-like back, on a long thick haft with a steel cap',
  everstandWarmace: 'a grand war mace: a large round gold-and-steel head with eight raised flanges and a gold ring around its middle, on a thick haft wrapped in dark leather with a round gold pommel',
  emberwallBastion: 'a tall heavy tower shield of dark steel plate with a thick rolled rim, a broad band across its middle and a raised round boss glowing a faint orange',
  stonewardenHelm: 'an empty heavy grey stone-coloured steel helmet seen from the front: a rounded dome, a thick riveted brow band, a flat nose guard and deep cheek guards',
  colossusVisage: 'an empty enormous gold-trimmed steel helmet seen from the front: a flat-topped barrel shape, a gold band round the middle, one long dark slit and a thick rounded neck guard',
  diggersGauntlets: 'one empty plain gauntlet of thick grey leather with a hard rounded cap over the knuckles, seen from the back, fingers up: a stubby mitten shape with a wide cuff',
  bastionGauntlets: 'one empty heavy gauntlet of banded steel seen from the back, fingers up: a rounded mitten shape with three riveted bands across the back of the hand and a deep flared cuff',
  glacierplateGauntlets: 'one empty gauntlet of pale blue-white steel seen from the back, fingers up: a rounded mitten shape with a frosty ridge down its back and a thick fur-lined cuff',
  gauntletsOfEndlessVigil: 'one empty massive gauntlet of gold-edged dark steel seen from the back, fingers up: a rounded mitten shape with a large round open eye engraved in gold on the back of the hand',
  hearthstoneCharm: 'a small smooth round brown pebble with a warm orange glow in its middle, held in a loop of coarse cord',
  ironheartPendant: 'a heart-shaped lump of dark riveted iron on a thick chain, with a small round steel plate bolted onto its middle',
  // Intelligence
  hedgewizardsWand: 'a slim crooked twig of a wand with a bundle of dried herbs tied at its handle, and a small pale blue gem set in its tip',
  frostglassStaff: 'a tall slender staff of pale wood topped with a jagged cluster of clear ice-blue crystal held in a silver cage',
  voidthreadWand: 'a slim dark wand with thin violet threads wrapped along it and a hovering teardrop of deep violet crystal above the tip',
  staffOfTheStarlessSky: 'a tall black staff with a gold crescent at its top holding a dark sphere speckled with tiny pale stars, and a ring of gold runes around the shaft',
  studentsGrimoire: 'a thin closed book seen from the front: a worn blue cloth cover, a leather spine down its left side and a single small ink-stained star on the cover',
  frostfireOrb: 'a smooth glass sphere on a small silver foot, with a swirl of pale blue flame inside it that turns white at its centre',
  orbOfTheUnwrittenHour: 'a large clear sphere held between two gold crescent arms on a stepped gold foot, with a tiny pale clock face floating in its centre',
  denMothersRing: 'a heavy bronze finger ring whose band is a bear\'s paw curling round, its claws meeting on top round one small round amber stone',
  hedgeMagesHat: 'a tall pointed moss-green felt hat with a bent tip and a wide soft brim, a braided straw band round the cone with one small glowing green leaf tucked into it',
  apprenticesPointedCap: 'a plain pointed blue cloth hat with a floppy tip, a narrow brim and one small pale star stitched on the cone',
  sagesCirclet: 'a thin silver headband seen from the front, with one small round blue stone set in its middle and a fine engraved line running along it',
  cinderWizardsHat: 'a tall pointed charcoal-grey cloth hat with a wide curled brim, a band of dull orange embroidery at its base and a scorched tip',
  voidseerCirclet: 'a dark metal headband seen from the front, rising to a point in the middle that holds one tall violet crystal, with two thin curved prongs on each side',
  apprenticesRobe: 'a plain long blue cloth robe with wide short sleeves, a round neck and a simple rope belt',
  cinderthreadRobe: 'a long charcoal-grey cloth robe with wide short sleeves, a deep V collar and orange ember-coloured thread stitched along the hem and cuffs',
  voidwovenRobe: 'a long robe of deep violet cloth shot with fine silver threads, wide short sleeves, a deep V collar and a high stiff dark collar behind',
  inkStainedGloves: 'one empty plain cloth glove seen from the back, fingers up: a rounded hand and a separate thumb, with dark ink stains on the fingertips and a short cuff',
  spellthreadGloves: 'one empty soft blue cloth glove seen from the back, fingers up: a rounded hand and a separate thumb, with a silver thread spiral stitched on the back and a short cuff',
  frostweaveGloves: 'one empty pale blue-white woven glove seen from the back, fingers up: a rounded hand and a separate thumb, a fluffy white fur cuff and a tiny snowflake on the back',
  starlitGloves: 'one empty dark indigo cloth glove seen from the back, fingers up: a rounded hand and a separate thumb, with a scatter of tiny silver stars across the back and a flared cuff',
  glovesOfTheLastWord: 'one empty fine black silk glove seen from the back, fingers up: a rounded hand and a separate thumb, with a gold rune ring around each knuckle and a long gold-edged cuff',
  scribesSlippers: 'one soft cloth slipper seen from the side, toe pointing right: plain blue cloth, a thin flat sole and a small ribbon bow at the ankle',
  moonstepSlippers: 'one soft ankle-high cloth boot seen from the side, toe pointing right: pale blue cloth, a turned-up pointed toe, a tiny silver crescent on the side and a thin sole',
  emberstepBoots: 'one calf-high charcoal cloth boot seen from the side, toe pointing right: a folded cuff edged with orange thread, a single small brass buckle and a thin dark sole',
  voidwalkerBoots: 'one tall dark violet cloth boot seen from the side, toe pointing right: a close fit, a silver-trimmed folded cuff, a small glowing violet gem at the ankle and a thin dark sole',
  bootsOfTheWanderingStar: 'one tall black cloth boot seen from the side, toe pointing right: gold star shapes of three sizes stitched up the outside, a gold-edged cuff and a thin dark sole',
  glowstonePendant: 'a small rough pale stone with a soft blue glow in its middle, hanging from a thin cord',
  scholarsSeal: 'a silver finger ring with a flat round top engraved with a tiny open book',
  eyeOfTheArchon: 'a round violet glass lens like an eye with a dark slit pupil, held in a ring of thin gold rays on a short gold chain',
  // Skill
  cinderRepeater: 'a long-barrelled repeating pistol: a dark steel barrel with an orange-tinted brass tube underneath, a notched wooden grip and a ring of small brass cooling fins',
  glacierMortar: 'a stubby hand mortar: a thick pale blue-grey barrel with a flared muzzle, a ring of frosty ridges, a short wooden grip and a brass pressure dial on its side',
  sparkCell: 'a small squat power cell seen from the front: a copper case with rounded corners, one terminal cap on top and a small zigzag mark on its face',
  arcCapacitor: 'a tall boxy capacitor seen from the front: a steel case with brass corner plates, two terminal coils on top and a bright violet arc of light behind a glass window',
  aetherheartCell: 'a large ornate power cell seen from the front: a gold-and-steel casing with rounded corners, a big glowing violet crystal in a glass window and three gold terminal rods on top',
  marksmansVisor: 'a snug dark leather cap with a long stiff brim, seen from the front, with a small round brass lens clipped to one side of the brim',
  sharpshootersCap: 'a snug grey leather cap with a short folded brim, seen from the front, a small silver target mark on the front and two narrow ear flaps tied up on top',
  gunnersHarness: 'a fitted brown leather harness vest with two crossed bandolier straps over the chest holding small brass cartridges, and a wide belt',
  steadyhandGloves: 'one empty fitted glove of grey leather seen from the back, fingers up: a rounded hand and a separate thumb, a grippy stitched pad on the palm edge and a narrow buckled wrist strap',
  gunsmithsGloves: 'one empty fitted glove of oiled dark leather seen from the back, fingers up: a rounded hand with brass-capped fingertips, a separate thumb and a tooled cuff with a small brass gear',
  scrappersBoots: 'one worn ankle-high brown leather boot seen from the side, toe pointing right: a patched toe, a crooked lace and a thick scuffed sole',
  sharpshooterBoots: 'one calf-high grey leather boot seen from the side, toe pointing right: a close fit, two buckled straps across the shin and a small brass spur plate at the heel',
  firingLineBoots: 'one sturdy calf-high leather boot seen from the side, toe pointing right: a thick sole with deep grip lines, a row of brass eyelets up the front and a small pouch at the ankle',
  steadyfootBoots: 'one calf-high leather boot seen from the side, toe pointing right: a wide thick sole, a reinforced dark steel toe cap, a folded cuff and a violet gem stud at the ankle',
  aetherstepBoots: 'one tall leather boot seen from the side, toe pointing right: pale grey with thin glowing violet lines running up the outside and a brass cuff',
  bootsOfTheLastShot: 'one tall black leather boot seen from the side, toe pointing right: gold-buckled straps up the shin, a gold heel plate shaped like a bullet casing and a thick dark sole',
  brassCartridgeCharm: 'a single small brass cartridge case hanging on a short loop of cord, with a bright copper cap at its base',
  deadEyeLens: 'a round glass lens in a thin brass ring with a short loop of leather cord and a tiny cross-hair line engraved in the glass',
  eagleEyeScope: 'a short brass telescope tube with a clear glass lens at each end and a violet gem in its middle band, hanging from a loop of gold chain',
  // Charisma
  criersBaton: 'a short wooden baton with a leather-wrapped grip and a small brass bell-shaped flare at its top end',
  droversStandard: 'a tall wooden pole topped with a small iron hook and a short green pennant hanging from a crossbar',
  marshalsSceptre: 'a short silver rod with a ribbed grip and a large rounded orange gem held in a ring of eight small silver rays at its top',
  balladBook: 'a thin closed book seen from the front: a red cloth cover with a brass musical-note mark in the middle and a leather strap round its middle',
  chronicleOfHeroes: 'a thick closed book seen from the front: a deep green leather cover with brass corner plates and a gold sword stamped in the middle',
  psalterOfTheHost: 'a heavy closed book seen from the front: a dark blue leather cover edged in gold, a large round gold sun stamped in the middle and a silver clasp',
  tomeOfEternalReign: 'a huge closed book seen from the front: a deep red leather cover with broad gold corner plates, a gold crown stamped in the middle and a large gold clasp set with a round gem',
  heraldsCap: 'a soft round red cloth cap with a narrow turned-up brim and a small brass trumpet badge pinned on the front',
  singersCirclet: 'a thin silver headband seen from the front with three small round pale gems along it and a tiny silver note shape at its middle',
  diademOfTenThousandVoices: 'a tall gold diadem seen from the front: a band rising in a wide arch of many thin gold rays, each tipped with a small pearl, and one large round gem in the middle',
  travelersWaistcoat: 'a sleeveless cloth waistcoat in dull red with a row of small round buttons down the front and a plain cloth belt',
  minstrelsMotley: 'a short cloth tunic made of patches in two bright colours, a ruffled collar, a belt with a small tin bell hanging from it',
  troubadoursCoat: 'a long fitted dark green cloth coat with brass buttons down the front, a stiff turned-up collar and a pale gold trim round the cuffs and hem',
  marshalsGreatcoat: 'a long deep red cloth greatcoat with two rows of gold buttons, a wide turned-over collar, gold braid on the shoulders and a gold sash at the waist',
  buskersGloves: 'one empty worn brown glove with the fingertips cut open, seen from the back, fingers up: a rounded hand, a separate thumb and a small stitched patch on the back',
  drummersGloves: 'one empty padded red leather glove seen from the back, fingers up: a rounded hand and a separate thumb with a thick padded strip across the knuckles and a short cuff',
  standardBearersGloves: 'one empty thick cream leather glove seen from the back, fingers up: a rounded hand and a separate thumb with a wide red stripe across the cuff and a small brass clasp',
  gildedParadeGloves: 'one empty white glove seen from the back, fingers up: a rounded hand and a separate thumb, with gold thread along every finger seam and a tall flared gold-trimmed cuff',
  glovesOfTheCrownedHand: 'one empty fine white glove seen from the back, fingers up: a rounded hand and a separate thumb, with a small gold crown embroidered on the back and a long gold cuff set with tiny gems',
  wayfarersShoes: 'one simple low leather shoe seen from the side, toe pointing right: a rounded toe, a plain lace across the top and a thin worn sole',
  troubadourBoots: 'one soft calf-high dark green boot seen from the side, toe pointing right: a wide folded cuff trimmed with a thin gold band, a pointed toe and a thin sole',
  heraldsRidingBoots: 'one tall polished red-brown riding boot seen from the side, toe pointing right: a smooth shaft, a small brass spur at the heel and a brass buckle strap at the top',
  paradeBoots: 'one tall gleaming black boot seen from the side, toe pointing right: a gold band at the top, a row of small gold buttons down the outside and a thick polished sole',
  bootsOfTheLongProcession: 'one tall white boot seen from the side, toe pointing right: gold-edged fold-over cuff, a gold sun emblem on the shin and a thin pale gold sole',
  silverWhistle: 'a small silver whistle with a short curved mouthpiece and a tiny loop on top, hanging from a thin cord',
  gatheringHorn: 'a short curved ivory horn banded in gold at the mouth and the tip, hanging from a loop of red cord'
}
/** The afterplay's boss pairs and the siege's prizes (`AFTER_ITEMS`): the legendary and mythic pieces a level 35+ hero wears. */
const AFTER_BLURBS: Readonly<Record<string, string>> = {
  oraclesHourglass: 'a legendary hourglass: two glass bulbs holding glowing gold sand, half in the top and half in the bottom, between two ornate gold end plates with small blue gems and a faint ring of light around it',
  chimeraMane: 'a fierce helm crowned with a thick tawny lion mane, a snarling goat horn curling up each side and a green-scaled brow plate',
  triFang: 'a short dagger whose blade is three curved, tooth-like fangs of pale bone joined at one steel guard, with a dark scaled grip',
  warchiefsLongbowGun: 'a long hybrid of a bow and a rifle: a curved wooden bow limb on each end of a long steel gun barrel with a bowstring drawn across it and a brass-banded stock',
  hoofbreakerGreaves: 'heavy steel boots with a thick horseshoe-shaped toe plate, studded leather straps and a tuft of brown horsehair at the top',
  eyeOfTheDeep: 'a round charm: one big glowing yellow cyclops eye in a rough stone setting with a short chain loop',
  beamSplitter: 'a round steel shield with a glass prism lens in its middle that splits a bright beam of light into three coloured rays',
  riddleCrown: 'a sandy gold circlet with a row of small hieroglyph-like symbols and one tall pointed centre jewel in turquoise',
  sandglassWand: 'a slim wand topped with a small hourglass full of glowing gold sand, in a gold frame with a curl at each end',
  leviathanScale: 'a breastplate of overlapping sea-blue scales with a coral-pink trim, a pearl at the neck and two small fin-shaped shoulder plates',
  tidecallerStaff: 'a tall staff of pale driftwood topped with a big spiral shell that holds a swirl of blue water, wrapped with a strand of seaweed',
  hydraScaleGauntlets: 'a pair of green-scaled gauntlets with a small hydra head fang rising from each knuckle plate and an ember-orange glow in the seams',
  manyHeadedFlail: 'a heavy flail: a short black handle with three chains each ending in a spiked green hydra-head ball, all three glowing ember-orange at the mouths',
  heartOfTheElderDragon: 'a trinket of a fist-sized glowing crimson heart-shaped jewel bound in gold claws on a short chain, with tiny flames licking from the top',
  dragonboneGreatsword: 'a huge two-handed greatsword whose blade is a long ridged spine of ivory horn-bone with a glowing red core and a gold clawed crossguard',
  bastionBanner: 'a small tome-shaped banner: a book with a blue cloth cover showing a white castle tower, wrapped in a gold cord with a short flag on top',
  wallwardensPlate: 'a heavy grey steel breastplate shaped like a fortress wall with stone-block lines, a gold gate emblem in the middle and two crenellated shoulder plates',
  gatebreaker: 'a huge siege war hammer: a massive iron battering-ram head with a gold ram horn on each side, on a thick wooden shaft with iron bands',
  crownOfTheLastBastion: 'a heavy greathelm with a castle-battlement crest on top, a narrow visor slit, thick gold trim and a small white-blue banner flying from the crest'
}

/**
 * An Infernal twin (afterplay §2.4) is painted as its own icon, not its original's tinted: the same object, remade by the
 * demons. The blurb is the original's with what changed: charred black metal, glowing cracks, horns and spikes.
 */
const INFERNAL_TWIST = 'Remade as its Infernal twin: the same object and the same shape and pose, but forged by demons: every metal part blackened to dark charred iron with a dull red edge, glowing red-orange cracks and small runes running through it, a few small horns or spikes added, an ember-red glow around it and two or three floating embers.'
const BASE_BLURBS: Readonly<Record<string, string>> = { ...ITEM_BLURBS, ...GAPFILL_BLURBS, ...SMITH_BLURBS, ...AFTER_BLURBS }
const INFERNAL_BLURBS: Readonly<Record<string, string>> = Object.fromEntries(INFERNALS.map(i => {
  const base = i.infernal ? BASE_BLURBS[i.infernal] : undefined
  return [i.id, base ? `${base.replace(/\.$/, '')}. ${INFERNAL_TWIST}` : '']
}).filter(([, b]) => b))
const ALL_ITEM_BLURBS: Readonly<Record<string, string>> = { ...BASE_BLURBS, ...INFERNAL_BLURBS }

const SKILL_BLURBS: Readonly<Record<string, string>> = {
  // The endgame (#168), wave 1
  earthsplitter: 'a fist-sized boulder cracked in two by a jagged gold fissure, short grey rays shooting out of the crack',
  ironResolve: 'a steel shield with a small solid red heart in its centre and thick bands of plate around the rim',
  guardiansVow: 'a tall glowing shield with a small cross on it, wrapped in a ring of eight gold rays',
  judgmentHammer: 'a huge war hammer with a square head coming down from the upper left, a gold star burst under the head',
  undyingBastion: 'a steel shield with a thick gold boss in the middle and a vertical and a horizontal rib, solid and unbroken',
  crusadersWrath: 'a long sword pointing upward in front of eight solid gold rays arranged in a ring',
  phantomRush: 'three thick grey speed streaks trailing behind a dagger, with a small red droplet at the tip',
  predatorsInstinct: 'a large round eye with a tiny black pupil and a small red four-pointed spark at its upper right',
  bladeVortex: 'three daggers arranged in a circle like a pinwheel, points chasing each other, grey',
  veilOfNight: 'a purple crescent moon with a few small gold stars and a faint white wisp of mist',
  deathsLegacy: 'a white skull with a dagger stabbed through it from the side',
  execution: 'a white skull crossed by one thick red diagonal slash with a small red spark',
  infernoWave: 'a big orange flame sitting on top of three flat curved shock waves of fire',
  emberHeart: 'a red heart with a small orange flame burning on its upper half',
  sunSpear: 'a long spear flying to the upper right, its tip a gold spiked sun burst',
  ashenVeil: 'a purple shield with a small orange flame on its face, soft grey ash flakes around it',
  moltenCore: 'a round orb with orange outer glow, a gold middle ring and a white-hot centre',
  supernova: 'a twelve-pointed gold star bursting out of an orange sphere with a white-hot centre',
  standardBearer: 'a tall dark pole with a large purple pennant flag and a small gold star on the flag',
  crownedPresence: 'a gold crown with a small steel helmet sitting under it',
  summonVanguard: 'three steel helmets, one big in front and two small behind it, with a gold glow',
  decreeOfSilence: 'a gold crown with a bold red diagonal bar across a small round mark, like a forbidding sign',
  eternalCourt: 'a gold crown with a small red heart beneath it',
  imperialAscension: 'a gold crown above a bold upward arrow, surrounded by white rays',
  // The endgame (#168), wave 2
  timeShear: 'a round clock face torn open by a thick red diagonal rip, with a small gold spark where it splits',
  temporalMastery: 'a white clock face ringed by eight solid gold rays, the hands at a crisp angle',
  echoVolley: 'three round energy orbs in a row, big orange then medium blue then small white, trailing to the right like an echo',
  stasisField: 'a pale blue bubble holding a small white clock inside it, a faint frost sheen on the bubble',
  eternalMoment: 'a stout hourglass with orange sand and a small gold four-pointed star beside it',
  timeCollapse: 'concentric rings collapsing inward: a dark outer disc, an orange middle ring and a white-hot centre',
  bloodTide: 'a wide red breaking wave with a single red droplet above its crest',
  crimsonVigor: 'a solid red heart ringed by eight short gold rays',
  leechingMist: 'a puffy white cloud with a small red droplet hanging under it',
  sanguineAegis: 'a red shield with a white droplet in its centre',
  bloodPact: 'a red heart cut by one grey diagonal slash with a tiny gold bead at its end',
  exsanguinate: 'a large red droplet pierced by a thin grey needle, with a white highlight',
  plasmaCannon: 'a stubby grey cannon with a glowing orange plasma ball at its muzzle',
  overclock: 'a grey round gauge with a red needle at the limit, ringed by gold rays',
  droneSwarm: 'four small round grey drones at the corners around a glowing orange core',
  gravityWell: 'concentric dark and blue rings pulled to a white centre, short grey arrows pointing inward from the corners',
  quantumLens: 'a blue lens with a white core and a small gold four-pointed spark at its upper right',
  ionStorm: 'a grey storm cloud with a thick gold lightning bolt and short grey rain streaks',
  aftershock: 'a brown boulder on a cracked ground line with two gold shock ripples',
  graniteSoul: 'a grey granite boulder with a small red heart on its face',
  crystalLance: 'a long grey spear flying to the upper right with a blue crystal head and white glints',
  mountainsEmbrace: 'a brown shield with a grey mountain peak in its centre',
  worldShaper: 'a blue globe with a brown boulder resting on its face',
  cataclysmQuake: 'a brown boulder above a huge red jagged crack in the ground and a gold burst',
  // The endgame (#168), wave 3
  zephyrBarrage: 'two orange arrows flying side by side to the upper right, each trailing pale blue wind curls',
  tailwindSoul: 'a blue wave streaking to the right under eight short gold rays',
  cycloneRip: 'a blue spiral whirlwind cut by a grey diagonal slash, with a small gold spark',
  galeVeil: 'a pale blue disc wrapped in a white spiral of wind',
  stormsEye: 'a blue ring around a white ring around a dark centre, ringed by eight short gold rays',
  hurricaneRain: 'a grey storm cloud with an orange arrow dropping out of it and grey rain streaks',
  glacierSlam: 'an ice-blue boulder landing on a cracked ground line with a white six-pointed frost burst',
  permafrostSoul: 'an ice-blue heart ringed by eight short white rays',
  iceComet: 'an ice-blue fireball with a long ice-blue tail streaking down-left and a white six-pointed core',
  frozenBulwark: 'an ice-blue shield with a white six-pointed snowflake in its centre',
  winterbound: 'an ice-blue heart with a small white shield in front of it',
  whiteout: 'a large ice-blue disc filled by a huge white twelve-pointed snowflake',
  divineSmite: 'a thick gold lightning bolt striking down with short white rays around it',
  radiantAura: 'a red heart ringed by eight short gold rays',
  cleansingNova: 'concentric white and gold rings with a small white four-pointed star in the centre',
  consecration: 'a gold disc with a white inner disc and a bold dark cross inside it',
  zealotsFaith: 'a white open hand raised up in front of gold rays',
  solarJudgment: 'a big gold sun with a white core and three gold beams falling straight down from it',
  rendingPounce: 'an orange wolf head with two long red claw slashes across it',
  primalBond: 'a red heart with a small orange wolf head inside it',
  thunderStampede: 'a brown charging beast with three grey speed lines behind it and a gold lightning bolt',
  summonPack: 'two small orange wolf heads side by side above a gold summoning circle',
  apexPredator: 'a red fanged jaw shape pointing up with a small white eye in its middle',
  // The endgame (#168), wave 4
  pyroclasm: 'an orange flame above a cracked ground line with a small gold spark',
  elementalAttunement: 'an orange flame with a small blue water drop in front of it, ringed by short gold rays',
  stormcall: 'a grey storm cloud with a thick gold lightning bolt and short grey rain streaks',
  primordialSurge: 'an orange disc wrapped in a white spiral of energy, ringed by short gold rays',
  arcaneMastery: 'a blue disc with a big white eight-pointed star, ringed by short gold rays',
  elementalCataclysm: 'an orange disc split by a huge ice-blue eight-pointed star with a white-hot centre',
  soulRend: 'a white sheet ghost with two dark eyes slashed by a bold red diagonal rip',
  graveBond: 'a white sheet ghost holding a small red heart on its front',
  spectralLegion: 'three white sheet ghosts in a triangle, one big in front and two small behind',
  wailOfTheDamned: 'a white sheet ghost with an open mouth and two grey sound arcs on each side',
  eternalVigil: 'a hanging gold lantern with a bright glow, surrounded by white rays',
  reapersHarvest: 'a white skull with a curved grey scythe blade sweeping over it and a small gold spark',
  dragonFist: 'an orange clenched fist with a red serpent-shaped flame curling above it and a gold impact burst',
  stillWaters: 'a blue disc with three calm white wave lines across it',
  stormOfBlows: 'two orange clenched fists, one behind the other, with gold impact lines at the upper right',
  diamondBody: 'a blue faceted gem with a small white shield on its face',
  zenMind: 'a white disc with a dark centre ringed by eight short gold rays',
  celestialPalm: 'an orange open palm raised up in front of gold rays',
  discordantChord: 'an orange musical note split by two bold red jagged lines',
  bravura: 'an orange musical note ringed by eight short gold rays',
  anthemOfWar: 'a red musical note beside a small orange war banner',
  sirenSong: 'a blue musical note over three white wave lines',
  maestro: 'an orange lute with a small gold four-pointed star beside it',
  magnumOpus: 'a gold musical note inside an orange disc, surrounded by white rays',
  spiritOfTheWild: 'a gold ring holding an orange wolf head with a faint green glow',
  // Aegis Knight
  shieldThrow: 'a round shield flying to the upper right, with short curved motion arcs bouncing off it in a zigzag',
  shieldShove: 'a shield seen from the side with three bold curved push arcs spreading out in front of it',
  holyChains: 'three gold chain links curving inward to a small shield in the centre',
  bulwark: 'a tall shield with a short arrow bouncing back off its face',
  retribution: 'a shield with two small arrows striking it and one big arrow of light bouncing back out, gold rays behind it',
  unbreakable: 'a cracked steel shield that still stands, with a small red heart showing in the crack',
  shieldSlam: 'a shield tilted forward with a six-pointed impact burst at its upper right edge',
  aegisAura: 'a shield with a cross-shaped rib, sitting in the middle of a solid round disc of light',
  radiantStrike: 'a pale sword pointing up and to the right, in front of eight short solid light rays arranged in a ring',
  fortitude: 'a shield with a small red playing-card heart shape on its face',
  tauntingCry: 'a horn-shaped megaphone pointing right, with two curved solid sound arcs in front of its mouth',
  holyBastion: 'a small pale castle tower with three battlements and an arched door, standing in front of a solid half-dome, with one four-pointed star above it',
  // Shadowblade
  starFan: 'three steel four-pointed throwing stars spread in a fan',
  grapplingHook: 'a three-pronged grappling hook with a curling rope tail',
  silentStrike: 'a steel dagger beside a small closed eye drawn as a curved line',
  shadowMark: 'a round crosshair with a violet crescent moon in its middle',
  bladeRhythm: 'a steel dagger crossed with a thick circular arrow',
  nightshadeMist: 'a soft violet cloud with three green bubbles rising and a small bell-shaped flower in front',
  shadowstep: 'a crescent shape curving to the right, with three short horizontal speed lines trailing on its left',
  lethality: 'a steel dagger pointing up and to the right, with a red four-pointed star at its tip',
  venomousBlade: 'a steel dagger pointing up and to the right, with one fat green droplet falling from its blade',
  evasion: 'a small cloak shape with a zigzag hem and two round eye holes, leaning away from two short speed lines on its left',
  smokeBomb: 'a round black bomb with a short fuse and a spark, half covered by one puffy solid cloud',
  danceOfBlades: 'three short steel blades pointing outward from a small round hub, evenly spaced like a three-armed pinwheel',
  // Pyromancer
  firecracker: 'a bundle of three fat red powder sticks tied together with cord, tilted to the right, a braided fuse burning down to them with a big gold spark, glowing cracks in the red paper',
  fanTheFlames: 'a folding steel hand fan with an orange flame flaring up above it',
  ringOfFire: 'a bold circle of five small flames seen from above',
  everflame: 'a flame inside an infinity loop',
  wildfire: 'one big flame with two smaller flames jumping off it along curved arcs',
  phoenixFlight: 'a firebird with spread orange wings, a gold body and a red flame tail',
  fireball: 'a teardrop-shaped ball of flame with a yellow core, flying up and to the right, with three short streaks behind it',
  cauterize: 'a flame with a thick white plus sign on its lower half',
  flamePillar: 'a tall, narrow column of flame with a yellow core, rising from a flat ground line',
  pyromaniac: 'a flame with a yellow core, with two white four-pointed sparks beside it, one large and one small',
  combustion: 'a nine-pointed explosion burst with a smaller yellow nine-pointed burst in its middle',
  cataclysm: 'a round cratered boulder falling toward the lower left, with three streaks behind it at the upper right and a flat ground line below',
  // Grand Sovereign
  callArchers: 'a bow with a white arrow nocked and a tiny gold crown on its grip',
  royalRally: 'a gold horn blowing to the right, with three small dots converging on its mouth',
  warMarshal: 'a sword and a baton crossed under a gold crown',
  royalDecree: 'an unrolled white scroll with lines of writing and a bold red wax seal',
  loyalHearts: 'a red playing-card heart wearing a small gold crown',
  summonChampion: 'a big gold knight\'s helmet with a face opening and a small crown on top',
  royalGuard: 'a steel knight\'s helmet with a face opening, topped with a short rounded plume',
  inspiringPresence: 'a gold crown with five points and one red jewel, with two white four-pointed sparks above it',
  commandFocus: 'a round target of three rings, with four short crosshair ticks at top, bottom, left and right',
  sovereignsTribute: 'a shield with a small gold crown on its face',
  bannerOfVictory: 'a swallow-tailed flag on a wooden pole, with one gold five-pointed star on the cloth',
  armyOfTheRealm: 'three knight\'s helmets in a group: one larger in front, two smaller steel ones behind it at left and right',
  // Chrono-Weaver
  temporalStasis: 'an hourglass with gold end plates, sitting in the middle of a solid round disc',
  hasteField: 'a white round clock face with two hands, with two small fast-forward triangles at its lower right',
  timeDistort: 'a white clock face with a wobbly, bent outline and two bent hands, with one short wavy line at its upper left and one at its lower right',
  paradoxShift: 'two thick arrows stacked one above the other, the upper pointing right and the lower pointing left',
  entropy: 'a solid round disc with one thick white spiral line on it',
  chronoRewind: 'a white round clock face with two hands, with a curved arrow hooking back around its upper left',
  echoBolt: 'a jagged lightning bolt with two faint ghostly copies of itself trailing behind it to the lower left',
  foresight: 'a wide almond-shaped eye whose round pupil is a small clock face with two hands',
  timeBubble: 'a big round soap bubble with a small white clock face floating inside it',
  timeLoop: 'a thick circular arrow that nearly closes on itself, with a solid dot in the middle of the circle',
  frozenMoment: 'a white round clock face with a six-pointed ice crystal at its upper right edge',
  timeStop: 'a white round clock face with two thick upright pause bars across its middle',
  // Windrunner
  galeArrow: 'a lime-green arrow flying to the right with three curly wind lines trailing behind it',
  fleetfoot: 'a soft boot with a small white wing at its heel',
  zephyrDash: 'a small running figure leaving three speed streaks behind it',
  piercingGale: 'one arrow passing straight through two hollow rings in a row',
  cycloneSnare: 'a funnel-shaped tornado with an arrow spiralling down into it',
  keenEye: 'a wide eye whose pupil is a crosshair',
  updraftLeap: 'a thick arrow pointing up, springing off a swirl of wind',
  swiftDraw: 'a drawn bow with a small gold lightning bolt on its string',
  arrowStorm: 'a cloud with arrows falling from it',
  galeSpirits: 'two small wind wisps with spiral tails circling a bow',
  skyHunter: 'a curved bow aimed up at a big gold five-pointed star',
  skyrender: 'a huge arrow splitting a cloud in two',
  // Frostwarden
  frostCleave: 'a pale blue crystal sword sweeping a curved arc, a small white snowflake at the arc\'s end',
  rimeLance: 'a long jagged blue icicle pointing up and to the right',
  wintersBite: 'a single fang made of blue ice',
  frostArmor: 'a steel breastplate with a blue six-pointed snowflake on its front',
  glacialCharge: 'a blue sword pointing right with ice shards streaming behind it',
  frozenHeart: 'a blue heart cut with facets like a crystal',
  rimeField: 'a flat oval on the ground with frost spikes around its rim',
  frostShatter: 'a solid blue ice cube cracking apart, four pointed ice shards flying off its corners',
  shatterpoint: 'a tall faceted blue ice crystal split down the middle by a jagged dark crack, three chips flying off its sides',
  avalancheLeap: 'a snow-capped peak with a big white burst of snow exploding on its top, blue ice chunks flying off it',
  iceborn: 'a knight\'s helmet carved from clear blue ice, two long frost horns sweeping up from its sides',
  absoluteZero: 'a big six-pointed ice crystal star, a smaller white star crystal inside it and a pale blue gem in its centre',
  // Lightbringer
  sunbolt: 'a blazing gold sun orb with a white-hot centre, trailing a short solid golden tail to the lower left as it flies',
  mendingLight: 'a rose heart with a white plus sign on it and small gold sparkles rising beside it',
  kindledHope: 'a short white wax candle with a small gold flame burning on top',
  lanceOfLight: 'a long spear of solid gold light flying up and to the right, its tip a white-hot point',
  dawnShield: 'a rose shield with a gold half-sun rising across its lower half',
  haloWard: 'a gold halo ring floating above a small rose shield',
  dawnSanctuary: 'a flat oval of light on the ground with a gold cross of light rising out of it',
  blindingFlash: 'a wide eye with a big gold eight-pointed starburst flashing above it',
  guardianLight: 'gold wings of light folded around a rose heart',
  sunfall: 'a gold sun hanging at the top, pouring a thick solid pillar of golden light straight down to the ground',
  searingLight: 'a gold sun with rays and a sharp white four-pointed star in its centre',
  haloOfDawn: 'a big golden halo ring floating flat, with solid gold sun rays fanning out all around it',
  // Beastcaller
  callWolf: 'a leaf-green spirit wolf\'s head seen from the front: tall pointed ears, a long muzzle with a dark nose, narrow fierce eyes and pale cheek ruffs',
  wolfPounce: 'a leaf-green spirit wolf\'s head lunging forward with jaws open, its two front paws stretched out below it, claws out',
  wildKinship: 'a green heart with a white paw print on it',
  callHawk: 'a golden-brown hawk swooping down at the viewer, broad feathered wings spread wide, a hooked yellow beak and sharp eyes',
  callBear: 'a honey-brown bear\'s head seen from the front: round ears with pale insides, a pale muzzle, a dark nose and small fierce eyes',
  thickHide: 'a shield shape covered in short fur stripes',
  packBond: 'a necklace of three white wolf fangs hanging from a dark cord, two small green beads between them',
  spiritStampede: 'three leaf-green spirit wolves\' heads charging forward side by side, the middle one in front',
  packTactics: 'a steel spearhead pointing up on a short wooden shaft, a green paw print engraved on its blade',
  alphaHowl: 'a leaf-green spirit wolf\'s head seen from the front, jaws wide open in a howl with white fangs showing',
  leaderOfThePack: 'a leaf-green spirit wolf\'s head seen from the front, wearing a small gold crown between its ears',
  wildHunt: 'a curved hunting horn of pale bone with a gold mouthpiece, a small gold crescent moon above it',
  // Elementalist
  prismBolt: 'a faceted diamond-shaped crystal prism, its left half flame orange and its right half ice blue, a pale facet down its middle',
  elementalHarmony: 'four round orbs, red, blue, gold and stone grey, set evenly around a thin white ring',
  frostLance: 'a thick spear of clear blue ice pointing to the right, a broad diamond-shaped ice head, small ice spikes jutting from its shaft',
  chainSpark: 'a jagged gold lightning bolt with three small sparks crackling off it',
  smolderingCore: 'a rounded brown lump of coal split by a burst of glowing red-orange cracks, a hot gold core in the middle, a small blue water drop above it',
  rollingBoulder: 'a big round grey boulder with a few cracks across its face, a small puff of dust behind it',
  thunderSnow: 'a cloud with a snowflake and a lightning bolt falling from it',
  spellweave: 'two crossing ribbons of light, one blue and one red, a gold four-pointed star where they cross',
  prismaticNova: 'a burst of four long pointed rays, red, blue, gold and grey, from a bright white star in the centre',
  prismaticWard: 'a six-sided blue crystal shield with a pale hexagonal facet in its centre',
  frostfireComet: 'a white comet flying up and to the right, its wide tail half red flame and half blue ice',
  elementalConvergence: 'a short wooden staff with a glowing white orb on top, four small coloured orbs, red, blue, gold and grey, floating around the orb',
  // Soul Warden
  wispBolt: 'a friendly flame-shaped periwinkle wisp with two dot eyes, streaking to the right with two short speed lines behind it',
  kindredSpirits: 'two small friendly white ghost shapes side by side, one with a small heart',
  callTheFallen: 'a small grey gravestone with three little periwinkle wisps rising above it',
  soulBond: 'two small periwinkle wisps side by side, a small gold heart floating between them',
  restlessSouls: 'a periwinkle wisp rising out of a small brown mound of earth',
  spiritLantern: 'a gold hanging lantern with a warm glow inside its glass, short white rays shining around it',
  hauntingWail: 'a small white sheet ghost wailing with a wide open round mouth, curved sound arcs beside it',
  wardensVigil: 'a small gold hanging lantern in front of a pale blue shield',
  releaseSouls: 'an open clay pot with its lid off, three small periwinkle wisps rising out of it',
  lanternKeeper: 'a gold hanging lantern with a small white clock beside it',
  wispSwarm: 'a swarm of four small periwinkle wisps of different sizes flying together',
  processionOfSouls: 'a row of three small white sheet ghosts following a small gold lantern',
  // Iron Monk
  palmStrike: 'an open jade-green palm facing forward, fingers up, three short motion lines beside it',
  ironBody: 'a steel chest plate with a raised centre ridge and a brown leather belt across its waist',
  flyingKick: 'a jade-trousered leg kicking up and to the right, a wooden sandal on the foot, two short speed lines behind it',
  tigerStance: 'a big gold tiger paw print: one wide pad and four round toe pads',
  craneStance: 'a white crane standing tall on one leg, its wings half raised and a yellow beak',
  flowingFists: 'a clenched jade-green fist above a curling blue water wave',
  hundredFists: 'four small clenched jade-green fists punching together in a cluster',
  risingDragon: 'a clenched jade-green fist driving upward, a wide pale green ribbon curling up behind it',
  cranesGrace: 'a single long white feather, slanting, with a dark quill down its middle',
  whirlwindKick: 'a jade-sleeved leg sweeping round in a high spinning kick, a wide pale curved swoosh following the foot',
  tigersFury: 'a clenched jade-green fist with three red claw slashes above it',
  mountainPalm: 'an open jade-green palm raised above a grey mountain with a snowy peak',
  // Bard
  sharpNote: 'a single pink musical eighth note with a small gold spark at its tip',
  stagePresence: 'a big gold five-pointed star shining above a small wooden stage',
  marchingSong: 'a pink drum with a white top, two wooden drumsticks crossed above it',
  lullaby: 'a gold crescent moon with a small pink musical note and two tiny white stars',
  longRefrain: 'a pink musical note with a long wavy pale ribbon trailing from it',
  balladOfValor: 'a pink lute with a wooden neck, crossed with a steel sword',
  charmingSerenade: 'a pink heart with a white musical note on it',
  virtuoso: 'a pink lute with three small gold sparks flying from its strings',
  hymnOfMending: 'a green plus sign with a white musical note on it',
  crescendo: 'a pink brass horn, its bell flaring wide to the upper right, a gold four-pointed sparkle at its mouth',
  standingOvation: 'two pale hands clapping together, two small gold sparkles around them',
  grandFinale: 'a pink lute with a wooden neck under a big bursting gold firework',
  // Blood Alchemist: alchemy, never gore
  essenceWard: 'a round red flask with a small white shield shape on its glass',
  vitalReserve: 'a red playing-card heart with a white plus sign on it and a small gold arrow pointing up at its upper right',
  enfeeblingTonic: 'a tilted green flask with a curved arrow drooping downward above it',
  homunculus: 'a happy round red blob with two big white eyes and a smile, a little cork on top of its head',
  adrenalCatalyst: 'a red playing-card heart with a gold lightning bolt across it',
  grandTransmutation: 'a white droplet in the middle of a circle with a triangle drawn inside it, on a pale round disc',
  sanguineFlask: 'a conical glass laboratory flask with a cork, one third full of red liquid with two small bubbles in it',
  bloodTransmutation: 'two fat droplets of liquid side by side, a red one on the left and a blue one on the right, with a small arrowhead between them pointing right',
  essenceHarvest: 'one fat red droplet of liquid in the middle, circled by two curved arrows that chase each other',
  hemophilia: 'a flat red playing-card heart shape with one small white droplet mark on it',
  mutagenicRage: 'a round red cartoon face with angry slanted brows, two dot eyes and a zigzag row of teeth',
  philosophersCrucible: 'a wide steel bowl-shaped cauldron full of red liquid, with three round red bubbles rising above it',
  // Aether-Tech
  rocketJump: 'a steel boot with a flame jet blasting out under it and a small gold arrow pointing up',
  coolantLoop: 'a pale blue six-pointed ice crystal inside a thick circular arrow',
  shockGrenade: 'a round steel grenade with a dark cap on top and a gold zig-zag spark across its face',
  precisionOptics: 'a round crosshair scope with a white arrow passing straight through its middle',
  arcCoil: 'a steel coil standing upright with a gold lightning bolt branching off its top',
  thermalPlating: 'a steel shield with a white thermometer on it, filled halfway with red',
  aetherPistol: 'a steel pistol pointing right with a small four-pointed spark at its muzzle',
  deployTurret: 'a small boxy steel gun turret with one short barrel pointing right and a round lens, on a wooden tripod base',
  ventHeat: 'a steel nozzle on the left blowing a wide solid cone to the right, with three streak lines inside the cone',
  thermalOverload: 'a glass thermometer full to the top with red liquid, with a small gold lightning bolt at its upper right',
  orbitalBeam: 'a thick vertical beam with a white core coming down from the top edge onto a flat oval of ground, with a white six-pointed burst where it lands',
  exoSuit: 'a six-sided steel armour shell seen from the front, with one wide visor slot across it',
  // Geomancer
  boulderRoll: 'a big round boulder rolling to the right with three short speed lines behind it',
  bedrock: 'a solid block of layered rock with a thick arrow pointing down into it',
  sinkhole: 'a dark round hole in the ground with a thick white spiral swirling down into it',
  mountainBreaker: 'a mountain peak split by a jagged crack, with a white fist above it',
  geodeShell: 'an egg-shaped rock split open with pointed blue crystals inside',
  crumble: 'a stone block cracking apart, three small pieces falling from it',
  stoneSpike: 'one tall sharp rock spike rising from a flat ground line, with a small spike on each side of it',
  earthBarrier: 'a wall of five rounded stone blocks in two staggered rows',
  seismicShock: 'a jagged zigzag shock line above a flat ground line, with two curved ripple arcs between them',
  earthenSkin: 'a shield made of stone, with a branching crack line running down it',
  petrify: 'a rounded standing stone statue with two dot eyes, a straight mouth line and one crack at its top right',
  tectonicRupture: 'two slabs of ground split apart by a zigzag crack down the middle, with a small pointed wedge of molten yellow rock rising in the gap'
}

const PORTRAIT_BLURBS: Readonly<Record<string, string>> = {
  oakArmorer: 'a short-haired armourer woman with silver-grey hair, tan skin and a worn brown leather work apron with a bronze collar line',
  ironArmor: 'a stocky dwarf woman with long chestnut hair, ruddy skin and a slate-blue work apron with a gold collar line',
  ironOrderArmor: 'a stern armourer with short black hair and a black beard, fair skin and a white-and-silver work apron with a gold collar line',
  oakWeapons: 'a lean weapon seller with a red bandana over dark-red hair, fair skin and a brown tunic with a bronze collar line',
  oakHealer: 'an elderly bald healer with a white beard, fair skin and a pale sage-green robe with a green collar line',
  ironHealer: 'a dwarf healer woman with long pink hair, ruddy skin and a white-blue robe with a pale-blue collar line',
  villagerF: 'a friendly village woman in her thirties with a ginger bun, a rose-pink top with a cream collar and kind, tired eyes',
  farmer: 'a sunburnt farmer with a flat straw-yellow cap, a short sandy beard, a green work shirt and a brown apron',
  childF: 'a small girl of about nine with long dark-brown hair, a pink hair ribbon, a bright orange tunic and a curious look',
  squire: 'a young squire in his late teens with copper hair under a brown leather cap, a steel-grey jerkin with a blue trim and an eager grin',
  townGuard: 'a town guard in a steel helmet with a blue crest, a blue tabard over plate and a grey moustache, stern but fair',
  dwarfGuard: 'a stocky dwarf guard in a dented iron helm with a long braided rust-brown beard, a leather-and-plate coat and a gold-trimmed collar',
  survivor: 'a worn survivor of the burned road with a grey-brown bandana, soot on a tanned face, ragged brown clothes and tired, watchful eyes',
  orderGuard: 'a knight of the Iron Order in a pale steel helmet with a visor slit, a polished breastplate with gold trim and a calm, hard stare',
  syndicate: 'a hooded Syndicate blade in a dark violet cowl with a thin violet trim, shadowed eyes and a faint sly smile',
  ironWeapons: 'a broad dwarf weaponsmith with spiky black hair and a thick black beard, ruddy skin and a dark-red work apron with a gold collar line',
  syndicateBoss: 'a crime boss in a wide dark-purple hat with a gold band, tan skin, a burgundy coat with a gold collar line and a black cape',
  smith: 'a bald, broad-faced blacksmith with a thick brown beard, tan skin and a brown work apron',
  peddler: 'a travelling merchant with a peaked rust-brown cap, fair skin and a green tunic',
  elder: 'an old village elder with long white hair, a long white beard, pale skin and a dusty-violet robe',
  healer: 'a healer with ginger hair tied in a round bun on top, fair skin and a cream-white robe with a green collar line',
  goblinTrader: 'a green-skinned goblin merchant with large pointed ears sticking out sideways, a plum-purple peaked cap and a mustard tunic',
  captain: 'a guard captain in an open-faced steel helmet with a centre ridge, fair skin and a dark red tunic with a grey collar line',
  fence: 'a shady trader with a violet-black hood up, tan skin and a matching dark robe with a violet collar line',
  dwarf: 'a stocky dwarf in a round steel helmet with a centre ridge, ruddy skin, a big ginger beard and a brown apron',
  tinker: 'an inventor with blond hair, round glass goggles on a teal strap pushed up on the forehead, fair skin and a blue-grey apron',
  trainerAegis: 'a knight in an open-faced polished steel helmet with a centre ridge, fair skin, silver plate with a gold collar line and a blue cape at the shoulders',
  trainerShadow: 'a rogue with a near-black hood up, tan skin and dark leather with a violet collar line',
  trainerPyro: 'a fire mage with a red-orange hood up, fair skin and a red-orange robe with a gold collar line',
  trainerSovereign: 'a monarch with a gold crown set with one red jewel, golden-blond hair, fair skin, a purple robe with a gold collar line and a red cape at the shoulders',
  trainerChrono: 'a mage with sky-blue hair tied in a round bun on top, pale blue-tinted skin and a blue robe with a pale collar line',
  trainerBlood: 'an alchemist with long crimson hair, pale skin, small pointed ears and a cream-white robe with a crimson collar line',
  trainerAether: 'an engineer with blond hair, round glass goggles on a teal strap pushed up on the forehead, fair skin and a steel-blue jacket with a teal collar line',
  trainerGeo: 'an earth mage with a sand-brown hood up, brown skin and a sand-brown robe',
  // The other teachers of the skill screen: disciples and masters.
  sfShadow: 'a rogue with a dark olive hood up, fair skin and dark olive leather with a pale green collar line',
  sfGeo: 'an old earth sage with a bald head, a long ash-white beard, tan-brown skin and a dusty olive-brown robe with a lime collar line',
  banditChief: 'a burly bandit chief in a bone-white horned helmet with two short curved horns, tan weathered skin, a full dark-brown beard and a hard grin, a rust-red leather jerkin with dark iron shoulder plates and a dark red cape',
  chronicler: 'an old storyteller with a bald crown, long white hair at the sides and a long white beard, weathered fair skin, a warm brown robe with a gold collar line and a dark brown cape at the shoulders',
  scoutWren: 'a young scout with a moss-green hood up, auburn hair at the edges, fair skin, a green leather jerkin with a pale bandage collar line',
  sunkenPriest: 'an old priest with a sea-green hood up, long white hair and a white beard, pale grey-green skin and a deep teal robe with a gold collar line',
  // Everyone else who talks to the hero with a face in the window (#164).
  villager: 'a villager with short brown hair, fair skin and a rust-orange cloth tunic with a dark brown collar line',
  child: 'a young child with spiky golden-blond hair, rosy fair skin and a bright blue cloth tunic with a yellow collar line',
  merchantF: 'a merchant woman with black hair in a round bun on top, warm tan skin and a teal robe with a gold collar line',
  miner: 'a sturdy miner in a brass mining helmet, a bushy rust-red beard, ruddy skin and a slate-grey work apron with a brown collar line',
  mayorBrenna: 'a mayor with auburn hair in a round bun on top, fair skin, a deep blue robe with a silver-white collar line and a dark blue cape at the shoulders',
  freedPeddler: 'an old peddler in a brown felt hat, a short grey beard, fair skin and a rust-orange work apron with a pale gold collar line',
  freedHerbalist: 'a herbalist with long brown hair, warm tan skin and a leaf-green robe with a pale green collar line',
  freedFarmers: 'a farmer in a brown cloth cap, a short dark-brown beard, sun-tanned skin and a mustard-yellow tunic with a cream collar line',
  sbCollector: 'an old collector with a bald head, a short white beard, fair skin and a deep plum robe with a gold collar line',
  sbFence: 'a fence with a dark teal hood up, tan skin, dark teal leather with a gold collar line and a dark slate cape at the shoulders',
  sbGambler: 'a gambler in a black wide-brimmed hat, black hair, fair skin, a purple robe with a gold collar line and a dark purple cape at the shoulders',
  sunfordGambler: 'a gambler in a brown bandana, a short brown beard, tan skin and a brown cloth tunic with an amber collar line',
  sunfordCups: 'a cups-game host with a yellow hood up, a ginger ponytail, fair skin and a green work apron with a gold collar line',
  fairPip: 'a fairground caller in a yellow hat, short brown hair, fair skin and a bright red tunic with a white collar line',
  fairBess: 'an old fortune teller with silver-grey hair in a round bun on top, fair skin and a moss-green robe with a gold collar line',
  fairHob: 'a burly strongman with a bald head, a thick black beard, tan skin and a brown leather work apron with a gold collar line',
  mysteriousWanderer: 'a hooded wanderer whose face is mostly hidden in the shadow of a charcoal hood, a pale violet glint for eyes, a charcoal robe with a lavender collar line and a dark cape at the shoulders',
  oakGambler: 'a card sharp in a dark violet leather cap, golden hair, fair skin and dark navy leather with a gold collar line',
  sbAlchemist: 'an alchemist with fiery red hair in a round bun on top, fair skin and a lavender work apron with a lime-green collar line',
  sbHealer: 'a healer with a bald head, a short brown beard, tan skin and a white robe with a sky-blue collar line',
  sbArmorer: 'a strong armourer woman with red hair in a round bun on top, ruddy skin and a dark brick-red work apron with a gold collar line',
  sbWeapons: 'a weaponsmith with short black hair, fair skin, a wine-red tunic with a gold collar line and a dark purple cape at the shoulders',
  sbJeweler: 'a jeweller in a brown leather cap, spiky orange hair, fair skin and a leaf-green tunic with a gold collar line',
  lightDisciple: 'a light disciple with dark hair in a round bun on top, brown skin and a cream-white robe with a gold collar line',
  windDisciple: 'a wind disciple with short dark-brown hair, fair skin, a sky-teal leather jerkin with a pale lime collar line and a green cape at the shoulders',
  frostDisciple: 'a frost disciple with short sandy hair and a short sandy beard, pale skin and pale blue plate armour with an icy white collar line and a pale blue cape at the shoulders',
  sbMasterAegis: 'a master knight in an open-faced steel helmet with long silver hair, fair skin, silver plate with a blue collar line and a deep blue cape at the shoulders',
  sbMasterPyro: 'a master fire mage in a tall wizard hat, fair skin, a grey beard and a burnt-orange robe with a gold collar line',
  sbMasterShadow: 'a master rogue with a deep teal-black hood up, fair skin and dark teal leather with a bright turquoise collar line',
  sbMasterSovereign: 'a master monarch with a gold circlet, short golden hair, fair skin, a royal-blue robe with a gold collar line and a crimson cape at the shoulders',
  sbMasterGeo: 'a master earth mage with white hair in a round bun on top, tan skin and an olive-green robe with a sand collar line',
  sbMasterAether: 'a master engineer in round brass goggles, white hair and a white beard, tan skin and a brown leather jacket with an amber collar line',
  sbMasterChrono: 'a master time mage with a gold circlet, short silver hair and a short silver beard, pale skin and a deep blue robe with a gold collar line',
  sbMasterBlood: 'a master alchemist with long near-black hair, very pale skin and a dark wine-red leather coat with a pink collar line and a darker red cape at the shoulders',
  sbMasterWindrunner: 'a master ranger with a leaf-green hood up, an orange ponytail, tan skin and a green leather jerkin with a lime collar line',
  sbMasterFrostwarden: 'a master frost knight in an icy white-blue open-faced helmet, a white beard, pale skin, pale blue plate with an ice-blue collar line and a white cape at the shoulders',
  sbMasterLightbringer: 'a master priestess with golden hair in a round bun on top, fair skin and a white robe with a rose-pink collar line',
  sbMasterBeastcaller: 'a master beast caller with a grey-green hood up, long grey hair and a grey beard, tan skin and a forest-green leather coat with a brown cape at the shoulders',
  sbMasterElementalist: 'a master elementalist with an orange ponytail tied with a cyan ribbon, fair skin and a violet robe with a bright magenta collar line',
  sbMasterSoulwarden: 'a master soul warden with a dark indigo hood up, long pale silver hair, fair skin and a periwinkle-blue robe with a light blue collar line',
  sbMasterIronmonk: 'a master monk with a bald head, a white beard, tan skin and a plain jade-green tunic with a dark green collar line, no weapon',
  sbMasterBard: 'a master bard in a plum wide-brimmed hat with a gold band, short ginger hair, fair skin, a bright pink tunic with a gold collar line and a sky-blue cape at the shoulders',
  goblinKing: 'a goblin chief with bright green skin, large pointed ears sticking out sideways, a gold crown set with one red jewel, a purple robe with a gold collar line and a red cape at the shoulders',
  warlord: 'a warlord whose whole head is inside a closed steel great helm with a T-shaped slit, no face showing, in dark red armour with a red cape at the shoulders',
  oracle: 'a sea-green-skinned seer with small pointed ears, teal hair, a gold crown set with one red jewel, solid pale-gold eyes with no pupils and a teal robe',
  dragon: 'a violet-skinned horned figure with two curved ivory horns, small pointed ears, dark violet hair, solid yellow eyes with no pupils and a dark violet collar with a yellow line',
  archDemon: 'a crimson-skinned horned figure with two curved ivory horns, near-black hair, solid pale-yellow eyes with no pupils, dark armour with an amber collar line and a dark red cape at the shoulders',
  // The hero: the face, hair and skin are the sheet's ONE CHARACTER clause;
  // a blurb says only what he wears.
  'hero-tunic': 'the hero in his starting clothes: a plain blue cloth tunic with a gold collar line and a red cape at the shoulders',
  'hero-leather': 'the hero in a fitted brown leather jerkin with a pale collar line and a red cape at the shoulders',
  'hero-robe': 'the hero in a royal-blue cloth robe with a green collar line and a red cape at the shoulders',
  'hero-plate': 'the hero in polished steel plate armour with rounded shoulder plates, a green collar line and a red cape at the shoulders',
  // The girl hero (roadmap #71): the same four outfits; her face, hair and
  // ribbon are her sheet's ONE CHARACTER clause.
  'hero-f-tunic': 'the girl hero in her starting clothes: a plain blue cloth tunic with a gold collar line and a red cape at the shoulders',
  'hero-f-leather': 'the girl hero in a fitted brown leather jerkin with a pale collar line and a red cape at the shoulders',
  'hero-f-robe': 'the girl hero in a royal-blue cloth robe with a green collar line and a red cape at the shoulders',
  'hero-f-plate': 'the girl hero in polished steel plate armour with rounded shoulder plates, a green collar line and a red cape at the shoulders'
}

const COIN_BLURB = 'a thick round gold coin seen flat from the front: an orange-gold rim, a lighter raised centre disc stamped with one five-pointed star, and one short curved highlight at the upper left'

// ─── Colour names: the hue identity a prompt hands over ──────────────────────

const TIER_NAME: Readonly<Record<number, string>> = { 1: 'pale silver-grey', 2: 'green', 3: 'blue', 4: 'violet', 5: 'orange', 6: 'gold', 7: 'deep crimson' }
/** Operator-facing (headings, the desk's search). Never in a prompt. */
const CLASS_NAME: Readonly<Record<ClassId, string>> = {
  aegis: 'Aegis Knight', shadow: 'Shadowblade', pyro: 'Pyromancer', sovereign: 'Grand Sovereign', chrono: 'Chrono-Weaver', blood: 'Blood Alchemist', aether: 'Aether-Tech', geo: 'Geomancer',
  windrunner: 'Windrunner', frostwarden: 'Frostwarden', lightbringer: 'Lightbringer', beastcaller: 'Beastcaller',
  elementalist: 'Elementalist', soulwarden: 'Soul Warden', ironmonk: 'Iron Monk', bard: 'Bard',
  demonhunter: 'Demonhunter', dragoon: 'Dragoon', hexsmith: 'Hexsmith', tidecaller: 'Tidecaller'
}
const CLASS_HUE: Readonly<Record<ClassId, string>> = {
  aegis: 'gold', shadow: 'violet', pyro: 'orange', sovereign: 'amber', chrono: 'cyan', blood: 'crimson', aether: 'teal', geo: 'sand',
  windrunner: 'lime', frostwarden: 'ice blue', lightbringer: 'rose', beastcaller: 'leaf green',
  elementalist: 'magenta', soulwarden: 'periwinkle', ironmonk: 'jade', bard: 'pink',
  demonhunter: 'pale lilac', dragoon: 'sky blue', hexsmith: 'rust', tidecaller: 'sea teal'
}

// ─── The sheets ──────────────────────────────────────────────────────────────

/** What the bench draws into a panel. */
/** What the bench draws into a panel. `glyph`: an `ArtIcon` glyph (status,
 *  class emblem, empty-slot marker); `ui`: a `GameIcon`; `mark`: one of
 *  `components/icons/marks.ts`; `landmark`: a world-map place as
 *  `screens/map/landmarks.ts` draws it (`glyph` is its node id, with
 *  `-ruined` for the burned state). */
export type DrawKind = 'item' | 'skill' | 'portrait' | 'coin' | 'glyph' | 'ui' | 'mark' | 'svg' | 'landmark'

export interface SheetCell {
  id: string
  draw: DrawKind
  /** Operator-facing: the key sheet, the index, the desk's search. NEVER in a prompt. */
  label: string
  /** WHAT IT IS, for the prompt. */
  blurb: string
  /** Relative to `public/`. */
  target: string
  /** The glyph `ArtIcon` draws (items, skills). */
  glyph?: string
  /** The owner's colour: a tier, a class. */
  tint?: string
  tintName?: string
  /** Shown clipped to a circle in the game (passive skills). */
  round?: boolean
}

export interface ArtSet {
  /** File stem: `<stem>.png` goes out, `painted/<stem>.<ext>` comes back. */
  stem: string
  title: string
  kind: ArtKind
  /** The prompt document its block is written into. */
  doc: string
  cols: number
  rows: number
  /**
   * The panel's height when it is not a square `CELL` (see `TALL`). The
   * drawing's square sits in the MIDDLE of the taller panel, with a band of
   * plain ground above and below it: every fit, every crop and every anchor
   * is still measured on that square, so nothing else changes with the shape.
   */
  panelH?: number
  /**
   * The panel's width when it is not a square `CELL` (a wide strip's sheet). The
   * drawing is then placed inside the whole panel, not a square in its middle.
   */
  panelW?: number
  /**
   * A STRIP: a drawing of fixed proportions (a bar frame, 4:1) that is not a square
   * file. `x, y, w, h` is its box inside the panel, px; `outW x outH` the file the
   * slicer writes. The slicer trims the painting to its paint and stretches that
   * onto the file, so the drawing must touch all four edges of its box.
   */
  strip?: { x: number; y: number; w: number; h: number; outW: number; outH: number }
  /** Longest edge a sliced file is written at, px. */
  maxEdge: number
  /**
   * How much of the panel a sliced file keeps, centred. 1: the whole panel
   * (`ArtIcon` draws a painted file edge to edge and the glyph inset by 10 %,
   * which is exactly the reference's placement). `REF_SCALE`: only the
   * drawing's own box, for `Portrait`, whose vector fills its frame.
   */
  crop: number
  /** What a return is registered by: its middle, or its bottom edge. */
  anchor: 'centre' | 'feet'
  /**
   * Written at `maxEdge` whatever the slicer's 256 px default says: a file read
   * at a fixed size outside the game's HUD (the logo on the splash and the
   * store art, the app icons cut from it).
   */
  exact?: boolean
  /** Row by row; `null` is a panel left blank (flat magenta). */
  cells: ReadonlyArray<SheetCell | null>
  /** One accent for the whole sheet (a class's skills). */
  accent?: { hex: string; name: string }
  /**
   * FINISH references: shipped paintings (project-relative paths) attached
   * BEFORE the layout reference, to show what "painted" means in this game.
   * The prompt document names them on an `Attach, in this order:` line under
   * the heading, which is how the Art Desk learns to attach them.
   */
  styleRefs?: readonly string[]
  /** Every panel is the same person (the hero's outfits): the consistency clause. */
  oneCharacter?: string
}

export interface ArtScenery {
  stem: string
  title: string
  kind: ArtKind
  doc: string
  width: number
  height: number
  target: string
  maxEdge: number
  /** Must repeat without a seam in both directions. */
  tileable: boolean
  /** A backdrop is all artwork: never keyed, never trimmed. */
  bg: 'opaque'
  /** The plate the bench draws as its reference. */
  plate: 'map' | 'ground' | 'screen'
  /** One quarter of the big world map (`MAP_PARTS`): which corner of the
   *  plate it shows, as fractions of the whole. */
  part?: MapPart
  /** One piece of a subdivided quarter (`MAP_SUBDIVIDED`): which corner of
   *  `part` it shows, as fractions of the quarter. */
  sub?: MapPart
  /** Finished paintings attached before the reference (see `ArtSet.styleRefs`). */
  styleRefs?: readonly string[]
  label: string
  /** A screen's backdrop (`components/game/backdrops.ts`): which one, and
   *  what is in it, left, right and in the calm middle, for its prompt. */
  screen?: { name: 'trade' | 'inventory' | 'skills' | 'forge' | 'alchemy' | 'ore'; what: string; left: string; right: string; middle: string }
}

/** `rustedShortsword` → `Rusted Shortsword`. */
const labelOf = (id: string): string => id.replace(/([a-z0-9])([A-Z])/g, '$1 $2').replace(/^./, c => c.toUpperCase())

const need = (blurbs: Readonly<Record<string, string>>, id: string): string => {
  const b = blurbs[id]
  if (!b) throw new Error(`artSheet: no blurb for "${id}" — every drawable needs its WHAT IT IS`)
  return b
}

const itemCell = (it: ItemDef): SheetCell => ({
  id: it.id, draw: 'item', label: labelOf(it.id), blurb: need(ALL_ITEM_BLURBS, it.id), target: artTarget('items', it.id),
  glyph: it.kind, tint: TIER_COLOR[it.tier] ?? '#c9d2e3', tintName: TIER_NAME[it.tier] ?? 'grey'
})

const portraitCell = (look: string): SheetCell => ({
  id: look, draw: 'portrait', label: labelOf(look), blurb: need(PORTRAIT_BLURBS, look), target: artTarget('portraits', look)
})

/** Pad a list out to a full grid with blank panels. */
const grid = (cells: SheetCell[], cols: number, rows: number): Array<SheetCell | null> => {
  if (cells.length > cols * rows) throw new Error(`artSheet: ${cells.length} cells do not fit ${cols}x${rows}`)
  return [...cells, ...Array.from({ length: cols * rows - cells.length }, () => null)]
}

// The Charisma set has its own sheet; the slot sheets keep the tables' pieces.
// The first chest's blade (#277) is on a sheet of its own: added late, it must not shift the painted slot sheets.
const TABLED = ITEMS.filter(i => !CHARISMA_ITEMS.has(i.id) && !DEXTERITY_ITEMS.has(i.id) && !GAPFILL_ITEMS.has(i.id) && i.drop.src !== 'gift')
// (The bear's ring, owner 2026-12-16, came after the two were painted: a sheet of its own, so theirs did not change.)
const gifts = ITEMS.filter(i => i.drop.src === 'gift' && i.id !== BEAR_RING)
const charisma = ITEMS.filter(i => CHARISMA_ITEMS.has(i.id))
// The Dexterity set: ten weapons and off-hands, twelve head, body and hands, nine boots and trinkets.
const dexterity = ITEMS.filter(i => DEXTERITY_ITEMS.has(i.id))
// The gap-fill set: a hundred and five pieces on nine sheets of twelve (three panels blank), in the audit's order (line, slot, quality).
const gapfill = ITEMS.filter(i => GAPFILL_ITEMS.has(i.id))
const GAPFILL_SHEETS = Math.ceil(gapfill.length / 12)
// The Infernal twins, twelve to a sheet in the catalogue's order.
const INFERNAL_SHEETS = Math.ceil(INFERNALS.length / 12)
const infernalSet = (n: number): ArtSet =>
  itemSet(`sheet-items-infernal-${n + 1}`, `Item icons: the Infernal twins, ${n + 1} of ${INFERNAL_SHEETS}`, INFERNALS.slice(n * 12, n * 12 + 12))
const gapfillSet = (n: number): ArtSet =>
  itemSet(`sheet-items-fill-${n + 1}`, `Item icons: the gap-fill set, ${n + 1} of ${GAPFILL_SHEETS}`, gapfill.slice(n * 12, n * 12 + 12))
const dexOf = (...slots: string[]): ItemDef[] => slots.flatMap(sl => dexterity.filter(i => i.slot === sl))
const main = TABLED.filter(i => i.slot === 'main')
const off = TABLED.filter(i => i.slot === 'off')
const body = TABLED.filter(i => i.slot === 'body')
const trinkets = TABLED.filter(i => i.slot === 'trinket')
// Helmets, gloves and boots (D39): eighteen pieces on two sheets, a slot never split across them.
const head = TABLED.filter(i => i.slot === 'head')
const hands = TABLED.filter(i => i.slot === 'hands')
const feet = TABLED.filter(i => i.slot === 'feet')

// A metal's twelve forge pieces of one build, each plain one beside its masterwork twin.
const smithedOf = (metal: SmithMetal, line: SmithLine): ItemDef[] => {
  const ids = new Set(SMITH_PIECES.flatMap(p => [smithItemId(metal, p, false, line), smithItemId(metal, p, true, line)]))
  return SMITHED.filter(i => ids.has(i.id))
}

/**
 * #287: the item sheets whose return came back as the reference neatly redrawn (flat fills, no volume: "drawn icons", the
 * owner said), beside sheets painted with real volume. They are painted again with the finish of four shipped icons attached
 * (`ITEM_FINISH_REFS`) and the `FINISH` clause in their prompt. Measured on a contact sheet of every item return.
 */
export const ITEM_REPAINT: ReadonlySet<string> = new Set([
  'sheet-items-smith-iron', 'sheet-items-smith-silver', 'sheet-items-smith-gold', 'sheet-items-smith-mithril', 'sheet-items-smith-adamant', 'sheet-items-smith-aetherite',
  'sheet-items-smith-end-silver', 'sheet-items-smith-end-mithril', 'sheet-items-smith-end-adamant', 'sheet-items-smith-end-aetherite',
  'sheet-items-smith-dex-silver', 'sheet-items-smith-dex-mithril', 'sheet-items-smith-dex-adamant', 'sheet-items-smith-dex-aetherite',
  'sheet-items-dexterity-boots'
])
/** What "painted" means for an item icon: shipped icons whose finish came back right (a sword, a cuirass, a helm, a greave). */
export const ITEM_FINISH_REFS: readonly string[] = ['ironBroadsword', 'reinforcedPlate', 'warlordsBarbute', 'stormstrideGreaves'].map(id => `public/${artTarget('items', id)}`)

const itemSet = (stem: string, title: string, items: ItemDef[]): ArtSet => ({
  ...(ITEM_REPAINT.has(stem) ? { styleRefs: ITEM_FINISH_REFS } : {}),
  stem, title, kind: 'items', doc: 'PROMPTS-ITEMS.md', cols: 4, rows: 3, maxEdge: 192, crop: 1, anchor: 'centre',
  cells: grid(items.map(itemCell), 4, 3)
})

/**
 * What a skill sheet is shown as "finished": three painted weapons, the icons
 * whose volume came back right. Single square sprites, as the pipeline's
 * rules ask (a sheet of another subject is read as subjects to copy), and the
 * prompt says they are never subjects.
 */
export const SKILL_FINISH_REFS: readonly string[] = ['ironBroadsword', 'dragonSmasher', 'voidCannon'].map(id => `public/${artTarget('items', id)}`)

/** A class's skill icons, six to a sheet: its first six, then (#95) its next, then (#168) its endgame six. */
const sheetSkills = (cls: ClassId) => [...skillsOf(cls), ...endgameOf(cls)]
const skillSet = (cls: ClassId, part: 0 | 1 | 2): ArtSet => ({
  stem: part ? `sheet-skills${part + 1}-${cls}` : `sheet-skills-${cls}`,
  title: `Skill icons: ${CLASS_NAME[cls]}${sheetSkills(cls).length > 12 ? ` (${part + 1} of 3)` : part ? ' (2 of 2)' : ''}`,
  kind: 'skills', doc: 'PROMPTS-SKILLS.md', cols: 3, rows: 2, panelH: TALL, maxEdge: 192, crop: 1, anchor: 'centre',
  accent: { hex: CLASSES[cls].color, name: CLASS_HUE[cls] },
  styleRefs: SKILL_FINISH_REFS,
  cells: grid(sheetSkills(cls).slice(part * 6, part * 6 + 6).map(s => ({
    id: s.id, draw: 'skill' as const, label: labelOf(s.id), blurb: need(SKILL_BLURBS, s.id), target: artTarget('skills', s.id),
    glyph: `skill.${s.id}`, tint: CLASSES[cls].color, tintName: CLASS_HUE[cls], round: s.kind === 'passive'
  })), 3, 2)
})

const portraitSet = (stem: string, title: string, looks: readonly string[], cols: number, rows: number): ArtSet => ({
  // A bust is cut flat along the bottom of its box, so it registers by that
  // edge, and the sliced file keeps the box alone: `Portrait` draws it edge to
  // edge, exactly where the vector bust was.
  stem, title, kind: 'portraits', doc: 'PROMPTS-PORTRAITS.md', cols, rows, maxEdge: 256, crop: REF_SCALE, anchor: 'feet',
  // Three across and two down would be 3:2 with square panels.
  ...(cols * 2 === rows * 3 ? { panelH: TALL } : {}),
  cells: grid(looks.map(portraitCell), cols, rows)
})

// ─── Every other icon the player sees ───────────────────────────────────────
//
// The UI glyphs, the status effects, the class emblems, the empty-slot markers
// of the equipment doll and the few marks drawn outside the icon set. Next to
// painted items and skills the vectors read as another game, so they go
// through the same round trip. All of them are `public/images/icons/
// <family>-<id>.webp` (`ICON_ART`); a missing file keeps the vector. Most are
// drawn small, so their prompt asks for 24 px, not 40.

/** A hue name for a status colour, for the prompt. */
const hueName = (hex: string): string => {
  const n = Number.parseInt(hex.slice(1), 16)
  const r = (n >> 16) & 255
  const g = (n >> 8) & 255
  const b = n & 255
  const mx = Math.max(r, g, b)
  const mn = Math.min(r, g, b)
  if (mx - mn < 30) return 'grey'
  const h = mx === r ? ((g - b) / (mx - mn) + 6) % 6 * 60 : mx === g ? ((b - r) / (mx - mn) + 2) * 60 : ((r - g) / (mx - mn) + 4) * 60
  if (h < 15 || h >= 345) return 'red'
  if (h < 40) return 'orange'
  if (h < 65) return 'gold'
  if (h < 160) return 'green'
  if (h < 190) return 'teal'
  if (h < 215) return 'sky blue'
  if (h < 245) return 'blue'
  if (h < 290) return 'violet'
  return 'pink'
}

const iconCell = (id: string, draw: DrawKind, ref: string, blurb: string, tint: string, tintName: string, round = false): SheetCell => ({
  id, draw, label: labelOf(id), blurb, target: artTarget('icons', id), glyph: ref, tint, tintName, ...(round ? { round } : {})
})

const STATUS_IDS = Object.keys(GLYPHS).filter(k => k.startsWith('status.')).map(k => k.slice(7))
const statusCells = STATUS_IDS.map(id => {
  const blurb = STATUS_BLURBS[id]
  if (!blurb) throw new Error(`artSheet: no blurb for status "${id}"`)
  return iconCell(`status-${id}`, 'glyph', `status.${id}`, blurb, statusTint(id), hueName(statusTint(id)), true)
})
const classCell = (cls: ClassId): SheetCell => iconCell(`class-${cls}`, 'glyph', `skill.${skillsOf(cls)[0]!.id}`, CLASS_EMBLEM_BLURBS[cls], CLASSES[cls].color, CLASS_HUE[cls], true)
const classCells = CLASS_IDS.map(classCell)
/** The prestige four (afterplay §10): emblems of their own to paint; their skills wear a parent's drawing. */
const prestigeCells = PRESTIGE_IDS.map(classCell)
const uiCells = UI_ICONS.map(i => iconCell(`ui-${i.ref}`, 'ui', i.ref, i.blurb, i.tint, i.tintName))
const slotCells = Object.entries(SLOT_BLURBS).map(([slot, blurb]) => iconCell(`slot-${slot}`, 'glyph', SLOT_GLYPH[slot] ?? 'unknown', blurb, '#b8b2c8', 'pale stone grey'))
const markCells = MARK_ICONS.map(m => iconCell(`mark-${m.ref}`, 'mark', m.ref, m.blurb, m.tint, m.tintName))
/** The pouch (owner, 2026-12-15: the bag's herbs and ores were drawings beside painted gear): every herb and every nugget, from the drawing the game shows (`pouchRefs.ts`). */
const herbCells = PLANTS.map(p => iconCell(herbArtId(p.id), 'svg', herbArtId(p.id), need(HERB_BLURBS, p.id), p.bloom, hueName(p.bloom)))
const oreCells = POUCH_IDS.map((id) => {
  const vein = (isMat(id) ? MAT_LOOK[id] : ORE_LOOK[id]).vein
  return iconCell(oreArtId(id), 'svg', oreArtId(id), need(ORE_BLURBS, id), vein, hueName(vein))
})

const iconSet = (stem: string, title: string, cells: SheetCell[], cols: number, rows: number, maxEdge: number): ArtSet => ({
  stem, title, kind: 'icons', doc: 'PROMPTS-ICONS.md', cols, rows, maxEdge, crop: 1, anchor: 'centre',
  // The painted weapons show what "painted" means, as they do for the skills.
  styleRefs: SKILL_FINISH_REFS,
  cells: grid(cells, cols, rows)
})

/** The icon sheets, in the order to paint them: what stands out most first. */
export const ICON_SETS: readonly ArtSet[] = [
  iconSet('sheet-icons-classes', 'Icons: class emblems (1 of 2)', classCells.slice(0, 8), 3, 3, 128),
  // The eight classes of #86 and #95.
  iconSet('sheet-icons-crests', 'Icons: class emblems (2 of 2)', classCells.slice(8), 3, 3, 128),
  iconSet('sheet-icons-prestige', 'Icons: prestige class emblems', prestigeCells, 3, 3, 128),
  iconSet('sheet-icons-status-1', 'Icons: status effects (1 of 4)', statusCells.slice(0, 12), 4, 3, 96),
  iconSet('sheet-icons-status-2', 'Icons: status effects (2 of 4)', statusCells.slice(12, 24), 4, 3, 96),
  iconSet('sheet-icons-status-3', 'Icons: status effects (3 of 4)', statusCells.slice(24, 36), 4, 3, 96),
  // The alchemist's elixirs (#87) and what comes after them.
  iconSet('sheet-icons-status-4', 'Icons: status effects (4 of 4)', statusCells.slice(36), 4, 3, 96),
  iconSet('sheet-icons-ui-1', 'Icons: HUD and menu buttons', uiCells.slice(0, 12), 4, 3, 96),
  iconSet('sheet-icons-ui-2', 'Icons: screen buttons', uiCells.slice(12, 24), 4, 3, 96),
  iconSet('sheet-icons-ui-3', 'Icons: badges, pins and help', uiCells.slice(24, 36), 4, 3, 96),
  iconSet('sheet-icons-misc', 'Icons: equipment slots and marks', [...uiCells.slice(36), ...slotCells, ...markCells].slice(0, 12), 4, 3, 128),
  // What came after the twelve (a sheet holds twelve): the same kind, a sheet of their own.
  iconSet('sheet-icons-misc-2', 'Icons: equipment slots and marks (2)', [...uiCells.slice(36), ...slotCells, ...markCells].slice(12), 4, 3, 128),
  // The pouch: eight herbs, and the six ores with the afterplay's two materials.
  iconSet('sheet-icons-herbs', 'Icons: herbs', herbCells, 3, 3, 128),
  iconSet('sheet-icons-ores', 'Icons: ores and materials', oreCells, 3, 3, 128)
]
const ICON_CELLS: readonly SheetCell[] = ICON_SETS.flatMap(s => s.cells.flatMap(c => (c ? [c] : [])))

// ─── The bosses' heads (#playtest-weakspots #2) ──────────────────────────────
//
// The "Try Boss again" button's painted head, one per final boss fight (`bossHeadArt.ts`). Their own prompt
// (`bossHeadPrompt`): a character's head, not an object. The painted portraits of the Goblin King, the Arch Demon and
// the drake go along as the finish and the hand.
const BOSS_HEAD_FINISH = ['public/images/portraits/goblinKing.webp', 'public/images/portraits/archDemon.webp', 'public/images/portraits/dragon.webp'] as const
const bossHeadCell = (b: BossHeadLook): SheetCell => ({
  id: `boss-${b.kind}`, draw: 'svg', glyph: `boss-${b.kind}`, label: b.label, blurb: b.blurb, target: artTarget('icons', `boss-${b.kind}`), tint: b.tint, tintName: b.tintName
})
const bossHeadSet = (stem: string, title: string, looks: readonly BossHeadLook[], cols: number, rows: number): ArtSet => ({
  stem, title, kind: 'icons', doc: 'PROMPTS-ICONS.md', cols, rows, maxEdge: 128, crop: 1, anchor: 'centre',
  styleRefs: BOSS_HEAD_FINISH,
  cells: grid(looks.map(bossHeadCell), cols, rows)
})
export const BOSS_HEAD_SETS: readonly ArtSet[] = [
  bossHeadSet('sheet-icons-boss-1', 'Icons: the bosses\' heads (1 of 2)', BOSS_HEADS.slice(0, 12), 4, 3),
  bossHeadSet('sheet-icons-boss-2', 'Icons: the bosses\' heads (2 of 2)', BOSS_HEADS.slice(12), 4, 2)
]
const BOSS_HEAD_CELLS: readonly SheetCell[] = BOSS_HEAD_SETS.flatMap(s => s.cells.flatMap(c => (c ? [c] : [])))
// The wagon chase's badge (#261): a bandit's head and the mule's, in the bosses' hand and by their prompt (`head-<kind>`).
const chaseHeadCell = (b: BossHeadLook): SheetCell => ({ ...bossHeadCell(b), id: `head-${b.kind}`, glyph: `head-${b.kind}`, target: artTarget('icons', `head-${b.kind}`) })
export const CHASE_HEAD_SETS: readonly ArtSet[] = [
  { ...bossHeadSet('sheet-icons-heads-chase', 'Icons: the wagon chase\'s heads', CHASE_HEADS, 2, 1), cells: grid(CHASE_HEADS.map(chaseHeadCell), 2, 1) }
]
const CHASE_HEAD_CELLS: readonly SheetCell[] = CHASE_HEAD_SETS.flatMap(s => s.cells.flatMap(c => (c ? [c] : [])))

// ─── The interface ornaments (roadmaps #127, #128) ───────────────────────────
//
// The gilded corner brackets, rivet, rule, crest and leaf scroll that the cel
// mixins lay inside the border of every button, card and window. One sheet, 3
// across and 2 down on tall panels (exactly 4:3). The game draws each as a
// vector (`ornamentRefs.ts`) until `images/ui/orn-<name>.webp` exists; the
// corners and the scroll are painted ONCE, in one orientation, and mirrored by
// the game (`components/art/ornaments.ts`).

const ORNAMENT_BLURBS: Readonly<Record<string, { label: string; blurb: string }>> = {
  'orn-corner': { label: 'Ornament: window corner', blurb: 'an ornate gilded corner bracket for the TOP LEFT corner of a window, carved fantasy metalwork: two thick bevelled gold arms, one running down the left edge and one along the top edge, each with an engraved groove along its length and ending in a small curled leaf finial; where they meet, a rounded corner boss set with one small cut ruby-red gem, and a curled acanthus scroll tucked into the inner angle' },
  'orn-corner-sm': { label: 'Ornament: button corner', blurb: 'a small gilded corner bracket for the TOP LEFT corner of a button: two short thick bevelled gold arms, one down the left and one along the top, meeting in a rounded corner with one round domed gold stud on the corner, each arm ending in a small pointed leaf tip. Bold and simple: it is seen 16 to 24 pixels wide' },
  'orn-rivet': { label: 'Ornament: rivet', blurb: 'one round domed gold rivet stud seen from the front, like the studs on a knight\'s shield: a polished gold dome with a hard-edged white highlight at the upper left, set in an engraved bevelled ring, the ring\'s lower right in a deeper bronze-gold shadow step' },
  'orn-rule': { label: 'Ornament: rule', blurb: 'a wide, low, left-right SYMMETRIC gold filigree divider: in the middle one small cut ruby-red gem in a pointed bevelled gold setting; from it on each side a tapering bevelled gold blade with one small curled leaf scroll halfway along, ending in a round gold bead' },
  'orn-crest': { label: 'Ornament: crest', blurb: 'a small left-right SYMMETRIC gold cartouche: one cut ruby-red diamond gem in a pointed, bevelled gold setting, a curled gold acanthus leaf sweeping out to each side of it, and a tiny gold bead above and below' },
  'orn-wing': { label: 'Ornament: button scroll', blurb: 'a small gold leaf scroll for the LEFT end of a button: a bevelled pointed gold leaf at the LEFT whose tip curls back on itself, an engraved line down its middle, on a short stem running to a round gold bead at the RIGHT; wide and low' }
}

const ORNAMENT_TINT = { tint: '#ffc526', tintName: 'warm gold' }

/** The ornaments painted on the second sheet. */
const ORNAMENTS_2: ReadonlySet<string> = new Set(['orn-rule', 'orn-crest'])

const ornamentCell = (id: string): SheetCell => {
  const t = ORNAMENT_BLURBS[id]
  if (!t) throw new Error(`artSheet: no blurb for ornament "${id}"`)
  return { id, draw: 'svg' as const, glyph: id, label: t.label, blurb: t.blurb, target: artTarget('ui', id), ...ORNAMENT_TINT }
}

/** #287: what the ornaments are painted to match: the champion's and the boss's painted bar frames, the same set of fittings. */
export const ORNAMENT_FINISH_REFS: readonly string[] = ['bar-frame-champion', 'bar-frame-boss'].map(id => `public/${artTarget('ui', id)}`)

const ornamentSet: ArtSet = {
  stem: 'sheet-ui-ornaments', title: 'UI: the border-inset ornaments (windows, cards, buttons)', kind: 'ui', doc: 'PROMPTS-UI.md',
  cols: 3, rows: 2, panelH: TALL, maxEdge: 192, crop: 1, anchor: 'centre',
  styleRefs: ORNAMENT_FINISH_REFS,
  // The rule and the crest are on `sheet-ui-rule-crest`; their panels stay BLANK here so the other four keep their places.
  cells: ORNAMENTS.map(o => (ORNAMENTS_2.has(o.id) ? null : ornamentCell(o.id)))
}

// The rule and the crest, on a sheet of their own (roadmap #128): the first sheet's
// painter drew the rule across two panels and left half of it in the crest's. Two wide
// panels (2.67:1, a 4:3 canvas) so that each ornament has a room of its own.
const ornamentSet2: ArtSet = {
  stem: 'sheet-ui-rule-crest', title: 'UI: the border-inset ornaments, the rule and the crest', kind: 'ui', doc: 'PROMPTS-UI.md',
  cols: 1, rows: 2, panelW: 512, panelH: 192, maxEdge: 192, crop: 1, anchor: 'centre',
  styleRefs: ORNAMENT_FINISH_REFS,
  cells: ORNAMENTS.filter(o => ORNAMENTS_2.has(o.id)).map(o => ornamentCell(o.id))
}

// ─── The rank frames of the health bars (roadmap #137) ───────────────────────
//
// An elite's, a champion's and a boss's bar are framed in ornaments (`FBar.vue`
// draws them from `barFrameRefs.ts`). `images/ui/bar-frame-<rank>.webp`
// replaces the drawn frame when it exists; the drawing stays the fallback.
// Each reference is the 4:1 STRIP (512 x 128, the bar's window 384 x 32, 12:1, in its
// middle) in a wide panel of its own: one column of three panels on a 16:9 canvas, so
// that a strip is never squeezed into a square. The slicer trims the return to its
// paint and writes it at 512 x 128, so the file is the strip, edge to edge: exactly
// what `FBar`'s three-slice cuts (12.5 % / 75 % / 12.5 % of its width).

const BAR_FRAME_BLURBS: Readonly<Record<string, { label: string; blurb: string; tint: string; tintName: string }>> = {
  'bar-frame-elite': {
    label: 'Bar frame: elite', tint: '#e3ecfa', tintName: 'silver',
    blurb: 'a silver frame, 4:1, left-right SYMMETRIC: a long rounded metal band with a DARK EMPTY slot (12:1) in its middle, one small spread five-feather silver wing in each end cap sweeping up and out (no taller than one and a half slots), a cut amber stone on the root of each wing (in the cap, never on the slot), and one small amber stone over the middle of the top edge and its twin upside down under the bottom edge'
  },
  'bar-frame-champion': {
    label: 'Bar frame: champion', tint: '#ffd266', tintName: 'gold',
    blurb: 'a gold frame, 4:1, left-right SYMMETRIC: a long rounded metal band with a DARK EMPTY slot (12:1) in its middle, a small gold winged crest over the middle of the top edge (a shield with a red gem in it, a swept blade-like wing on each side) and the same crest upside down under the bottom edge, and in each end cap a gilded scroll finial: two small gold curls rolling away from the bar round a round red gem set in a gold bead (round and curled, NEVER a pointed triangle or spearhead)'
  },
  'bar-frame-boss': {
    label: 'Bar frame: boss', tint: '#8a3fd1', tintName: 'royal violet and gold',
    blurb: 'a gold frame, 4:1, for a boss, the grandest of the three, left-right SYMMETRIC: a long rounded thick metal band with a DARK EMPTY slot (12:1) in its middle, a jewelled gold crown with five points over the middle of the top edge between two sweeping pale-bone horns (the same crown and horns upside down under the bottom edge), a small spread five-feather gold wing in each end cap (no taller than one and a half slots) and a cut violet gem on the root of each wing (in the cap, never on the slot)'
  }
}

// One sheet per frame (roadmap #137): a strip shares its sheet with nothing, so the painter
// spends the whole canvas width on it (608 of 640 px, 95 %), and the file is cut from about
// 1300 painted pixels across. Three strips on one 16:9 canvas got only 400 of 640 (860 px),
// which a DPR-3 phone shows soft. 640 x 360 (16:9): the strip is 608 x 152 (4:1), 104 px of ground above and below.
const barFrameSet = (id: string): ArtSet => {
  const t = BAR_FRAME_BLURBS[id]
  if (!t) throw new Error(`artSheet: no blurb for bar frame "${id}"`)
  return {
    stem: `sheet-ui-${id}`, title: `UI: the ${id.slice(10)} bar frame`, kind: 'ui', doc: 'PROMPTS-UI.md',
    cols: 1, rows: 1, panelW: 640, panelH: 360, strip: { x: 16, y: 104, w: 608, h: 152, outW: 1024, outH: 256 },
    maxEdge: 1024, exact: true, crop: 1, anchor: 'centre',
    styleRefs: SKILL_FINISH_REFS,
    cells: [{ id, draw: 'svg' as const, glyph: id, label: t.label, blurb: t.blurb, target: artTarget('ui', id), tint: t.tint, tintName: t.tintName }]
  }
}
const barFrameSets: readonly ArtSet[] = Object.keys(BAR_FRAME_REFS).map(barFrameSet)

// ─── The landmarks of the world map ──────────────────────────────────────────
//
// Each place on the map stands as one small picture (`screens/map/landmarks.ts`,
// a 100 x 100 box whose foot line is y = 82) over the painted terrain, which
// keeps its clearings bare for them. `images/landmarks/<node id>.webp` replaces
// the drawing; `<town>-ruined` is the town the demons burned (Oakhaven after its
// siege was lost, an overrun town in the afterplay). A missing file keeps the
// drawing, and a place not reached yet is shown washed out by the map itself.
//
// Three sets of six by family (towns and the colosseum, the early wilds, the
// late wilds), each 3 x 2 on tall panels (exactly 4:3), so one hand paints a
// family and every panel gets a third of the canvas's width; the burned towns
// on a fourth sheet, with the finished towns attached so they stay the same
// places. The box is drawn at `REF_SCALE` in the middle of its square (flags and
// spires stand over its top edge, water runs under its foot), and the whole
// square is kept: in the game the file covers the box plus that margin.

/** WHAT IT IS, per place: from its card (`node.<id>.desc` in the locale) and the drawing. No lore nouns: a noun gets painted. */
const LANDMARK_BLURBS: Readonly<Record<string, string>> = {
  sunford: 'a small, cosy farming town at the edge of the plains: in the middle a slim white clock tower with a round cream clock face (plain, no numbers) and a pointed red spire topped by a small plain yellow pennant; in front of it at the left a cream cottage with a steep red-tiled roof, a brown plank door and a small blue window; at the right a blacksmith\'s workshop with a blue slate roof, two warm yellow lit windows, a brown door and a short stone chimney puffing one round white cloud of smoke; one round green bush at the far right',
  plains: 'a bandit camp beside the open road: a big orange canvas tent in the middle with a dark open flap and a plain red pennant on its centre pole, a short wooden post with a blank plank sign at the left, a crackling campfire on two crossed logs at the right and a small wooden crate at the far right',
  hollows: 'a goblin cave in a rounded lilac-grey rocky hill with green moss along its top: a big dark arched cave mouth in the middle, two pale pointed stone teeth hanging from its top edge and two glowing yellow eyes peering out of the dark, a short fence of sharpened wooden stakes across the foot of the hill on either side of the mouth, a lit torch on a pole at the right and a small plain green pennant on the hilltop at the left',
  arena: 'a round stone colosseum seen from the front and a little above: a ring of warm sand-gold stone walls, a row of dark round-topped arches all along its outside, the oval sandy floor of the arena showing inside the ring, and three plain pennants on poles along its back rim, red at the left, gold in the middle and blue at the right',
  silverbridge: 'the big river town, built on a long old stone bridge: a row of round grey stone arches carrying the bridge over a turquoise river that flows under them with small white ripples (the water shows under the arches and a little way in front of them, its near edge a wavy rounded line and its two ends tucked behind the bridge\'s end piers: never a square-cut block or slab of water), and crowded along the bridge\'s back a row of tall, narrow, timbered houses with steep gleaming SILVER roofs (polished pale silver-blue slates, each with a bright white glint) — the town\'s whole look is those shining silver roofs; the tallest is a slim white tower in the middle-left with a silver pointed spire and a plain blue pennant; warm yellow lit windows, little balconies and one chimney with a round white puff of smoke',
  oakhaven: 'a walled trade town: a long pale grey stone wall with square battlements and a round-arched wooden gate in its middle, a round stone tower with a pointed blue roof at each end of the wall, two timber-framed houses rising behind the wall (the left one with a blue roof, the right one with an orange roof) and a tall plain red pennant on a pole over the gate',
  bastion: 'a squat old border fort: two square grey stone towers with battlements, one at each side, warm yellow lit windows in them, a lower battlemented wall between the towers with a round-arched wooden gate, a small signal fire burning on the wall above the gate, a plain blue pennant on the left tower and a plain red one on the right',
  ironhold: 'a forge town under a mountain: a tall tan rocky peak with a white snow cap behind, and in front of it a grey stone town wall with square battlements, a glowing orange arched forge doorway in its middle with white-hot light inside, two warm yellow lit windows, a tall dark iron chimney at the right puffing a round white cloud of smoke and a plain red pennant on the wall at the left',
  woods: 'an enchanted forest: one big round-crowned green tree in the middle on a thick brown trunk, its leafy crown wearing a friendly face of two glowing yellow eyes and a small curved mouth, a smaller round green tree on each side, a red toadstool with white spots at the foot on the left and a small round green bush at the foot on the right',
  outskirts: 'a farm on fire: a red barn with a dark brown roof and a white cross-braced door, bright orange flames licking from its roof and one wall, a grey cloud of smoke above, a short wooden rail fence at the right and a row of golden wheat stalks at the left',
  crags: 'a smoking volcano of dark mauve-brown rock: a jagged crater rim glowing with orange lava, a stream of glowing lava running down its front, a round puff of pale grey smoke above the crater and two dark boulders at its foot',
  mines: 'a mine entrance in a tan rocky hill: a dark square tunnel mouth framed by two thick timber posts and a timber lintel, a lantern glowing over the mouth, a pair of rail tracks running out toward the viewer, and a small steel mine cart heaped with shining gold ore on the tracks',
  tundra: 'a cluster of three tall jagged spires of crystal-clear pale blue ice, each cut in big flat faceted faces like a gem (a lit face, a mid face and a deep blue shadow face), the middle one tallest, rising out of a heaped white snowdrift with soft blue shadows in its hollows, and one small solid four-pointed white sparkle above the tallest tip',
  temple: 'a sunken temple seen from three-quarters: a white marble front of four columns with fluted shafts under a teal triangular roof of tiles, one round gold disc in its gable, the third column broken off short, green vines hanging down two columns, the whole front standing in turquoise water with small white ripples and a wavy rounded edge at its foot',
  citadel: 'a strange crystal citadel: three tall violet stone towers with sharp faceted slate tops on a jagged dark purple rocky mound, the middle tower tallest with a dark arched door, small glowing pale violet windows (violet, never pink), a pale lilac crystal floating above the middle tower and one small SOLID lilac crystal shard floating at each side of it (solid faceted crystal: no smoke, no wisps, no trails of light)',
  peak: 'a craggy blue-grey mountain with a white snow cap, built of big rocky faces and ledges (a lit face and a shadow face, snow lying on the ledges), and curled on its summit a huge purple winged beast asleep: two broad purple bat-like wings folded up behind the peak, a horned purple head resting on the top with one sleepy half-closed yellow eye, its long tail curling down one side, and a small dark cave opening at the mountain\'s foot',
  fortress: 'a dark fortress seen from three-quarters: a maroon-purple stone keep with a battlemented walkway along its top, a tall red pointed spire rising from it, a tall round maroon tower with a red pointed roof at each side, a glowing orange arched gate banded with black iron, two angry glowing orange slit windows over the gate, and a small plain red pennant on each tower top',
  rift: 'a jagged star-shaped chasm torn deep into the land, seen from three-quarters above: spiky dark rock lips around a deep dark pit, a violet inner rim lit from below, and in its centre a glowing teardrop of bright lilac light with a white-hot core (lilac and violet, never hot pink or magenta), three short sharp solid violet rays at its top and its two sides, and three small dark purple rock shards floating round it',
  'sunford-ruined': 'the same small farming town as the first attached image, burned: the white clock tower, the cottage and the smithy stand where they stood, but their walls are soot-grey, their doors are charred black, bright orange flames burn on the roofs and two dark grey clouds of smoke rise; no pennant',
  'oakhaven-ruined': 'the same walled trade town as the second attached image, fallen: the wall, the two round towers and the two houses stand where they stood, but everything is soot-dark and bruised violet-grey, a jagged black breach is broken through the wall beside the gate, the gate is a charred black hole, orange flames burn on the house roofs, a dark grey cloud of smoke rises and a tattered black pennant hangs over the gate',
  'ironhold-ruined': 'the same forge town under a mountain as the third attached image, overrun: the peak, the wall and the forge doorway stand where they stood, but the wall is soot-dark, bright orange flames burn along the top of the wall instead of the pennant, and a dark grey cloud of smoke rises over it'
}

/** The towns that can be burned (Oakhaven's lost siege; the afterplay's overrun towns, `OVERRUN_ROADS`). */
export const RUINED_TOWNS = ['sunford', 'oakhaven', 'ironhold'] as const

/** What "painted" means on this map: two finished painted icons, a house and a chest. Never subjects. */
export const LANDMARK_FINISH_REFS: readonly string[] = ['public/images/icons/ui-home.webp', 'public/images/icons/ui-chest.webp']

const landmarkCell = (id: string): SheetCell => ({
  id, draw: 'landmark', glyph: id, label: `Landmark: ${labelOf(id.replace(/-ruined$/, ''))}${id.endsWith('-ruined') ? ' (burned)' : ''}`,
  blurb: need(LANDMARK_BLURBS, id), target: artTarget('landmarks', id)
})

/**
 * Written at 384, not the 256 default (`exact`): the map shows a landmark's
 * file over 1.25 x its box, and the box is 120 sheet units, up to ~150 css px
 * on a big desktop map; at 256 a 2x screen drew it below its pixel ratio. A
 * 4:3 return paints each panel's square about 400 px across, so 384 is still a
 * downsample. The foot line is what a landmark hangs from (`feet`).
 */
const landmarkSet = (stem: string, title: string, ids: readonly string[], cols: number, rows: number, styleRefs: readonly string[]): ArtSet => ({
  stem, title, kind: 'landmarks', doc: 'PROMPTS-MAP.md', cols, rows, maxEdge: 384, exact: true, crop: 1, anchor: 'feet',
  ...(cols * 2 === rows * 3 ? { panelH: TALL } : {}),
  styleRefs,
  cells: grid(ids.map(landmarkCell), cols, rows)
})

/** The landmark sheets, in the order to paint them: the towns (the pilot), the wilds, then the burned towns from the finished ones. */
export const LANDMARK_SETS: readonly ArtSet[] = [
  landmarkSet('sheet-landmarks-towns', 'Map landmarks: the towns and the colosseum', ['sunford', 'silverbridge', 'oakhaven', 'bastion', 'ironhold', 'arena'], 3, 2, LANDMARK_FINISH_REFS),
  landmarkSet('sheet-landmarks-wilds-1', 'Map landmarks: the early wilds', ['plains', 'hollows', 'woods', 'outskirts', 'crags', 'mines'], 3, 2, LANDMARK_FINISH_REFS),
  landmarkSet('sheet-landmarks-wilds-2', 'Map landmarks: the far wilds', ['tundra', 'temple', 'citadel', 'peak', 'fortress', 'rift'], 3, 2, LANDMARK_FINISH_REFS),
  // The same three towns, finished, ride along in panel order: what burns is THAT town.
  landmarkSet('sheet-landmarks-ruins', 'Map landmarks: the burned towns', RUINED_TOWNS.map(t => `${t}-ruined`), 2, 2, RUINED_TOWNS.map(t => `public/${artTarget('landmarks', t)}`))
]
const LANDMARK_CELLS: readonly SheetCell[] = LANDMARK_SETS.flatMap(s => s.cells.flatMap(c => (c ? [c] : [])))

export const SETS: readonly ArtSet[] = [
  itemSet('sheet-items-weapons', 'Item icons: weapons', main.slice(0, 12)),
  itemSet('sheet-items-arms', 'Item icons: top weapons and off-hands', [...main.slice(12), ...off]),
  itemSet('sheet-items-armor', 'Item icons: body armour', body),
  itemSet('sheet-items-trinkets', 'Item icons: trinkets', trinkets),
  itemSet('sheet-items-headgear', 'Item icons: headgear and gloves', [...head, ...hands]),
  itemSet('sheet-items-boots', 'Item icons: boots', feet),
  itemSet('sheet-items-charisma', 'Item icons: the Charisma set', charisma),
  itemSet('sheet-items-dexterity-arms', 'Item icons: the Dexterity set, weapons and off-hands', dexOf('main', 'off')),
  itemSet('sheet-items-dexterity-armor', 'Item icons: the Dexterity set, head, body and hands', dexOf('head', 'body', 'hands')),
  itemSet('sheet-items-dexterity-boots', 'Item icons: the Dexterity set, boots and trinkets', dexOf('feet', 'trinket')),
  ...Array.from({ length: GAPFILL_SHEETS }, (_, n) => gapfillSet(n)),
  itemSet('sheet-items-mythic', 'Item icons: the colosseum prizes', [...MYTHICS]),
  itemSet('sheet-items-after-1', 'Item icons: the afterplay bosses and the siege, 1 of 2', AFTER_ITEMS.slice(0, 12)),
  itemSet('sheet-items-after-2', 'Item icons: the afterplay bosses and the siege, 2 of 2', AFTER_ITEMS.slice(12).filter(i => i.id !== 'oraclesHourglass')),
  itemSet('sheet-items-oracle', 'Item icons: the Oracle hourglass', AFTER_ITEMS.filter(i => i.id === 'oraclesHourglass')),
  itemSet('sheet-items-gift', "Item icons: the first level's gifts", gifts),
  itemSet('sheet-items-gift-bear', "Item icons: the first level's bear's ring", ITEMS.filter(i => i.id === BEAR_RING)),
  ...Array.from({ length: INFERNAL_SHEETS }, (_, n) => infernalSet(n)),
  // The strength line keeps its sheets' names; every other build's (#148) carries the attribute.
  ...SMITH_LINES.flatMap(line => (Object.keys(SMITH_METAL) as SmithMetal[]).map(metal => line === 'str'
    ? itemSet(`sheet-items-smith-${metal}`, `Item icons: smithed ${metal}`, smithedOf(metal, line))
    : itemSet(`sheet-items-smith-${line}-${metal}`, `Item icons: smithed ${metal}, ${line} build`, smithedOf(metal, line)))),
  ...CLASS_IDS.flatMap(cls => (sheetSkills(cls).length > 12 ? [skillSet(cls, 0), skillSet(cls, 1), skillSet(cls, 2)] : skillsOf(cls).length > 6 ? [skillSet(cls, 0), skillSet(cls, 1)] : [skillSet(cls, 0)])),
  portraitSet('sheet-portraits-town', 'Portraits: townsfolk', TOWN_LOOKS, 3, 3),
  portraitSet('sheet-portraits-trainers', 'Portraits: trainers', TRAINER_LOOKS, 3, 3),
  // The masters and disciples were painted flat and alike: they are repainted to the finish of the town people (#189 follow-up).
  { ...portraitSet('sheet-portraits-masters-1', 'Portraits: masters and disciples, 1', MASTER_LOOKS_A, 4, 3), styleRefs: PEOPLE_FINISH },
  { ...portraitSet('sheet-portraits-masters-2', 'Portraits: masters and disciples, 2', MASTER_LOOKS_B, 3, 3), styleRefs: PEOPLE_FINISH },
  portraitSet('sheet-portraits-speakers', 'Portraits: quest speakers', SPEAKER_LOOKS, 3, 2),
  // The first returns without a finish came back as flat emoji copies of the placeholder (#164):
  // two shipped townsfolk ride along to show the painted finish (ears, noses, brows, shading).
  { ...portraitSet('sheet-portraits-people-1', 'Portraits: the fort, the freed and the townsfolk', PEOPLE_LOOKS_A, 3, 3), styleRefs: PEOPLE_FINISH },
  { ...portraitSet('sheet-portraits-people-2', 'Portraits: Silverbridge traders', PEOPLE_LOOKS_B, 3, 3), styleRefs: PEOPLE_FINISH },
  { ...portraitSet('sheet-portraits-people-3', 'Portraits: gamblers, the fair and the mines', PEOPLE_LOOKS_C, 3, 3), styleRefs: PEOPLE_FINISH },
  { ...portraitSet('sheet-portraits-people-4', 'Portraits: the chronicler', PEOPLE_LOOKS_D, 1, 1), styleRefs: PEOPLE_FINISH },
  { ...portraitSet('sheet-portraits-people-6', 'Portraits: folk, guards, the squire and the survivor', PEOPLE_LOOKS_F, 3, 3), styleRefs: PEOPLE_FINISH },
  { ...portraitSet('sheet-portraits-people-5', 'Portraits: the smiths, healers and shops of Oakhaven and Ironhold', PEOPLE_LOOKS_E, 4, 2), styleRefs: PEOPLE_FINISH },
  { ...portraitSet('sheet-portraits-people-7', 'Portraits: the Bandit Chief', PEOPLE_LOOKS_G, 1, 1), styleRefs: PEOPLE_FINISH },
  {
    ...portraitSet('sheet-portraits-hero', 'Portraits: the hero, per outfit', HERO_LOOKS, 2, 2),
    // Four paintings of ONE face, shown as the same player all game: a face
    // that drifts between them is the one failure this sheet can have.
    oneCharacter: [
      'ONE CHARACTER — all 4 panels are the SAME young hero, the player\'s own character, painted four times. That is the whole point of this sheet.',
      '· The same face in every panel: the same head shape, the same eyes, the same small smile, the same proportions, the same age. A likeable, determined chibi adventurer, young but not a child.',
      '· The same hair in every panel: short, tousled, warm brown (about #7a4a2a), the same cut and the same parting.',
      '· The same skin in every panel: fair and warm (about #f2c8a0).',
      '· ONLY THE CLOTHES CHANGE between the panels, as each panel\'s line says. No helmet, no hat, no hood: the face and hair always show.',
      '· Four different people side by side is the wrong answer however well each is painted. Hold panel 1 against panel 4: if the face is not obviously the same person, it is not usable.'
    ].join('\n')
  },
  {
    // The girl hero (roadmap #71): the player picks her or the boy on the
    // first boot, so she is painted exactly like him: the same artist, the
    // same age and proportions, her own face. His finished portraits go along
    // as the finish to match, never as her face.
    ...portraitSet('sheet-portraits-girl', 'Portraits: the girl hero, per outfit', HERO_F_LOOKS, 2, 2),
    styleRefs: ['public/images/portraits/hero-tunic.webp', 'public/images/portraits/hero-plate.webp'],
    oneCharacter: [
      'ONE CHARACTER — all 4 panels are the SAME young girl hero, the player\'s own character, painted four times. That is the whole point of this sheet.',
      '· The same face in every panel: the same head shape, the same big eyes with dark lashes flicking out at the outer corners, the same fine arched brows, the same small smile and rosy cheeks, the same proportions, the same age. A likeable, determined chibi adventurer girl, young but not a child.',
      '· The same hair in every panel: warm auburn (about #9a4526), a soft side-swept fringe, one lock framing each cheek, and a high ponytail at the back of the head tied with a red ribbon bow (about #e0505e); the ponytail shows beside the head ON THE VIEWER’S LEFT and the fringe sweeps from the viewer’s right, exactly as in the layout reference.',
      '· She FACES THE VIEWER’S RIGHT: a slight three-quarter turn of the head and shoulders toward the right edge of the panel, the same way in all four panels (the game mirrors the portrait when she walks left). Never toward the left.',
      '· The same skin in every panel: fair and warm (about #f2c8a0). Green eyes (about #3fa66a).',
      '· ONLY THE CLOTHES CHANGE between the panels, as each panel\'s line says. No helmet, no hat, no hood: the face and hair always show.',
      '· Four different people side by side is the wrong answer however well each is painted. Hold panel 1 against panel 4: if the face is not obviously the same person, it is not usable.',
      '',
      'ATTACHED IMAGES — the first 2 are finished portraits of the BOY hero of this same game. She is his counterpart, a different person: take from them ONLY the finish and the hand — the outline, the hard-edged shading, the head size, the age, the proportions, the way the bust is cut. Never his face, never his short brown hair. The LAST image is the layout reference.'
    ].join('\n')
  },
  ornamentSet,
  ornamentSet2,
  ...barFrameSets,
  ...ICON_SETS,
  ...BOSS_HEAD_SETS,
  ...CHASE_HEAD_SETS,
  ...LANDMARK_SETS
]

/** One object per file. The same shape as a set, with one panel. */
export const SINGLES: readonly ArtSet[] = [
  {
    stem: 'single-ui-coin', title: 'UI: the gold coin', kind: 'ui', doc: 'PROMPTS-UI.md', cols: 1, rows: 1, maxEdge: 64, crop: 1, anchor: 'centre',
    cells: [{ id: 'coin', draw: 'coin', label: 'Coin', blurb: COIN_BLURB, target: artTarget('ui', 'coin') }]
  },
  // The shell-game cup of the cup stand: wood, not a striped dome. The number
  // on it is the stand's own text, so the painting leaves the middle plain.
  {
    stem: 'single-ui-cup', title: 'UI: the wooden cup', kind: 'ui', doc: 'PROMPTS-UI.md', cols: 1, rows: 1, maxEdge: 256, crop: 1, anchor: 'centre',
    cells: [{ id: 'cup', draw: 'svg', glyph: 'cup', label: 'Wooden cup', target: artTarget('ui', 'cup'), tint: '#b9793a', tintName: 'warm wood brown', blurb: 'a wooden shell-game cup seen from the side, standing upside down on the table: a tapered tumbler, narrow flat closed base on top and the wide open rim at the bottom, built of vertical wooden staves with visible wood grain and plank seams, two dark grey iron hoop bands around it and a lighter turned wooden disc on top; the broad middle between the hoops is plain wood with NO number, NO letters and NO marking' }]
  },
  // The bag lesson's arrow (#playtest-weakspots): from the lightbox's words to the hero's portrait. Laid along the line in code.
  {
    stem: 'single-ui-lesson-arrow', title: 'UI: the lesson arrow', kind: 'ui', doc: 'PROMPTS-UI.md', cols: 1, rows: 1, maxEdge: 256, crop: 1, anchor: 'centre',
    cells: [{ id: 'lesson-arrow', draw: 'svg', glyph: 'lesson-arrow', label: 'Lesson arrow', target: artTarget('ui', 'lesson-arrow'), tint: '#ffd24a', tintName: 'warm gold', blurb: 'a chunky hand-painted arrow lying flat, pointing RIGHT: a long, slightly curved tapering shaft that starts thin at the left and swells toward a big bold arrowhead at the right, warm gold with a lighter highlight along its top edge, a darker amber underside, and a thick dark ink outline like every other piece of this game\'s interface; NO letters, NO feathers, NO glow, NO second arrow' }]
  },
  // The Goblin King's wanted poster (#EXT-8): the card in the teachers' camp. The title and the reward are the card's own text.
  // Written at 512 (`exact`): the black card before the Hollows shows it up to 284 css px (owner, 2026-12-15), 568 device pixels on
  // a tablet; the slicer's 256 default made it soft there.
  {
    stem: 'single-ui-wanted', title: 'UI: the Goblin King wanted poster', kind: 'ui', doc: 'PROMPTS-UI.md', cols: 1, rows: 1, maxEdge: 512, exact: true, crop: 1, anchor: 'centre',
    cells: [{ id: 'wanted', draw: 'svg', glyph: 'wanted', label: 'Wanted poster', target: artTarget('ui', 'wanted'), tint: '#6fae3c', tintName: 'goblin green', blurb: 'a tall WANTED poster painted like the rest of the game: aged cream parchment with visible paper fibre, soft brown stains, scuffed and slightly ragged edges and a nail through each top corner; an empty darker parchment band across the top and another across the bottom (NO letters, NO numbers, NO writing anywhere, both bands completely plain), and between them a dark-inked frame holding the painted portrait of the Goblin King exactly as the reference shows him: a broad green face with a heavy scowling brow, yellow eyes, big pointed ears, a jagged gold crown with one red ruby, a purple-and-red cloak collar, drawn in the same bold cartoon outline and flat cel colours as the reference portrait, slightly sepia-toned as if printed on the poster' }]
  },
  // ── The brand (roadmap #65): the logo's badge and the loader's mascot ──
  // Written at 512 (`exact`): the splash shows them large, the store art and
  // the app icons are cut from them. The title letters stay code-drawn.
  {
    stem: 'single-logo-emblem', title: 'Logo: the badge (swords behind a shield)', kind: 'logo', doc: 'PROMPTS-UI.md', cols: 1, rows: 1, maxEdge: 512, exact: true, crop: 1, anchor: 'centre',
    cells: [{ id: 'emblem', draw: 'svg', glyph: 'emblem', label: 'Logo emblem', target: artTarget('logo', 'emblem'), tint: '#3f7fd6', tintName: 'blue', blurb: 'a heraldic badge: a blue heater shield with a gold inner rim and a white four-pointed star in its middle, in front of two steel swords crossed behind it, their gold crossguards and pommels showing at the lower corners and their blades rising past the shield\'s top corners' }]
  },
  {
    stem: 'single-logo-mascot', title: 'Logo: the mascot (the hero)', kind: 'logo', doc: 'PROMPTS-UI.md', cols: 1, rows: 1, maxEdge: 512, exact: true, crop: 1, anchor: 'centre',
    // Who he is: the painted portraits of the same hero.
    styleRefs: ['public/images/portraits/hero-tunic.webp', 'public/images/portraits/hero-leather.webp'],
    cells: [{ id: 'mascot', draw: 'svg', glyph: 'mascot', label: 'Mascot', target: artTarget('logo', 'mascot'), tint: '#3f7fd6', tintName: 'blue', blurb: 'the hero of the game, full figure, as a lovable squat chibi adventurer: short tousled brown hair, a big friendly confident grin, a blue tunic with a brown belt, brown boots and a red cape; one hand raises a steel sword with a gold crossguard high, the other waves at the viewer' }]
  },
  // ── The painted title (roadmap #76): candidates, the owner picks one ──
  // These DO carry the letters (the owner asked for a painted wordmark); a
  // take that misspells is discarded. Written at 1024: the covers set it large.
  // Round two: Battlecross is ONE word, on one line; the white, navy-outlined,
  // sky-blue-shaded lettering the owner liked; a glowing mage's staff.,
  // The pick (owner, round two): D's design — the shield, the sword, the
  // crescent staff — with C's lettering. Both paintings go along: D as the
  // design to keep, C as the letters to copy (`titlePrompt` says which is which).
  {
    stem: 'single-logo-wordmark', title: 'Logo: the wordmark (the pick)', kind: 'logo', doc: 'PROMPTS-UI.md', cols: 1, rows: 1, maxEdge: 1024, exact: true, crop: 1, anchor: 'centre',
    styleRefs: ['art-sheets/painted/single-logo-title-d.jpg', 'art-sheets/painted/lettering-c.png'],
    cells: [{ id: 'wordmark', draw: 'svg', glyph: 'logo-d', label: 'Wordmark', target: artTarget('logo', 'wordmark'), tint: '#5fc8ff', tintName: 'sky blue', blurb: 'the game\'s title across a shield, exactly the design of the first attached logo: a big blue heater shield with a gold rim (the game\'s badge), a heroic steel sword with a gold crossguard and an ornate glowing mage\'s staff (a gold crescent cradling a big glowing cyan crystal, sparkles around it) crossed in an X behind it, and the word BATTLECROSS on ONE line across the front of the shield, running out past both of its sides — lettered exactly like the word in the second attached logo' }]
  }
]

/**
 * The big world map (#94, D116). One painting of the whole map comes back at
 * 1376 px, which a phone's 3x screen stretches into mush; so the map is also
 * painted as four overlapping quarters, each at the same 1376 px, and
 * `pnpm art:stitch-map` joins them into one sheet of about 2500 px. Each
 * quarter shows `MAP_PART_SPAN` of the plate's width and height, so
 * neighbours share a strip the stitch cuts its seam through.
 */
export const MAP_PART_SPAN = 0.55
export interface MapPart { name: 'nw' | 'ne' | 'sw' | 'se'; x: number; y: number }
export const MAP_PARTS: readonly MapPart[] = [
  { name: 'nw', x: 0, y: 0 },
  { name: 'ne', x: 1 - MAP_PART_SPAN, y: 0 },
  { name: 'sw', x: 0, y: 1 - MAP_PART_SPAN },
  { name: 'se', x: 1 - MAP_PART_SPAN, y: 1 - MAP_PART_SPAN }
]
/** Where a quarter's slice goes: beside the sheets, never into a build. */
export const mapPartTarget = (p: MapPart): string => `../art-sheets/map-parts/${p.name}.webp`
/**
 * Quarters painted as four smaller pieces (#94): the top right one, whose
 * rift and edge of the realm the painter twice zoomed out of, adding a second
 * stone ring and lake, or dropping the rift. Each piece is `MAP_PARTS` again
 * inside its quarter (same span, so the same 16:9 plate); the rift sits whole
 * in its bottom right piece. `pnpm art:stitch-map` joins the pieces into the
 * quarter's own file first, then the quarters.
 */
export const MAP_SUBDIVIDED: readonly MapPart['name'][] = ['ne']
/** Where a piece's slice goes: `map-parts/<quarter>/<piece>.webp`. */
export const mapSubTarget = (p: MapPart, sub: MapPart): string => `../art-sheets/map-parts/${p.name}/${sub.name}.webp`
/** The part of the whole plate a quarter, or a piece of one, shows, as fractions. */
export const mapTileRect = (p: MapPart, sub?: MapPart): { x: number; y: number; w: number; h: number } => {
  const w = sub ? MAP_PART_SPAN * MAP_PART_SPAN : MAP_PART_SPAN
  return { x: p.x + (sub ? sub.x * MAP_PART_SPAN : 0), y: p.y + (sub ? sub.y * MAP_PART_SPAN : 0), w, h: w }
}
/**
 * The hand the map is painted in: the game's finished item and icon sheets
 * (#107). The earlier whole-map painting came back as flat clip-art that
 * matched nothing else in the game, so it is no longer the model for the
 * quarters; the icons are.
 */
const MAP_STYLE_REFS: readonly string[] = ['art-sheets/painted/sheet-items-weapons.jpg', 'art-sheets/painted/sheet-icons-misc.jpg']
/**
 * A quarter's model: its own crop of the finished whole-map painting
 * (`node tools/map-part-refs.mjs` cuts them), then one icon sheet. Four
 * quarters painted from the icons alone came back in four palettes and four
 * scales; fed the whole map, a quarter repainted the whole map shrunk into its
 * frame. Re-detailing its own crop, each keeps the one painting's colours,
 * light and layout, and the stitch finds no seam.
 */
const mapPartStyleRefs = (p: MapPart, sub?: MapPart): readonly string[] => [`art-sheets/map-parts/ref-${p.name}${sub ? `-${sub.name}` : ''}.jpg`, 'art-sheets/painted/sheet-items-weapons.jpg']
/** Water, word for word in every map prompt: the walk grid is baked from the
 *  painting's blue (`scripts/map-walk-bake.mjs`), so a grey or violet river
 *  is a ford, and a river moved off the plan is a wall across a road. */
const MAP_WATER = 'WATER — every sea, bay, river, stream and lake is SATURATED BLUE: bright turquoise to sky blue, never grey, violet, green or dark. It sits exactly where the reference has it, at its width: a river stays one unbroken band from its source to the sea (never interrupted by grass, never thinner than the reference), and the lake right of centre stays open water all round its island clearing. Water is crossed ONLY by the plank bridges the reference shows, where its roads cross; no other bridge, ford, stepping stone or causeway.'
/** The shared hand of the four quarters, word for word in each. */
const MAP_PART_STYLE = 'ONE MAP, FOUR PIECES — the same painter, palette, light and scale in every quarter: match the FIRST attached image (this very quarter, already painted, only blurry) exactly. Its grass green, its sand, its blue water, its outline weight, its two-step shading and the size of its trees, mountains and waves; no warmer, cooler, brighter or darker. Light from the top left everywhere. Nothing in it moves, grows, shrinks or is added: it is the first image again, only sharp. This is ONE QUARTER of the map, NOT the whole map: re-detail exactly the crop the first image shows, at the SAME scale, edge to edge. Never zoom out, never fit the whole realm into the frame, and add no ring of stones, river, lake, rift or region that the first image does not show. Nor drop one it does: the jagged black rift with its glowing hot-pink rim stays where the first image has it, and land that reaches an edge there stays land, never turned into sea or coast.'
const PART_NAME: Readonly<Record<MapPart['name'], string>> = { nw: 'top left', ne: 'top right', sw: 'bottom left', se: 'bottom right' }

export const SCENERY: readonly ArtScenery[] = [
  {
    stem: 'bg-ui-map', title: 'UI: the world map terrain', kind: 'ui', doc: 'PROMPTS-UI.md', width: 1376, height: 768,
    target: artTarget('ui', 'map'), maxEdge: 1376, tileable: false, bg: 'opaque', plate: 'map', label: 'World map', styleRefs: MAP_STYLE_REFS
  },
  ...MAP_PARTS.map((p): ArtScenery => ({
    stem: `bg-ui-terrain-${p.name}`, title: `UI: the world map, ${PART_NAME[p.name]} quarter`, kind: 'ui', doc: 'PROMPTS-UI.md', width: 1376, height: 768,
    target: mapPartTarget(p), maxEdge: 1376, tileable: false, bg: 'opaque', plate: 'map', label: `Map ${p.name}`,
    part: p, styleRefs: mapPartStyleRefs(p)
  })),
  ...MAP_PARTS.filter(p => MAP_SUBDIVIDED.includes(p.name)).flatMap(p => MAP_PARTS.map((sub): ArtScenery => ({
    stem: `bg-ui-terrain-piece-${p.name}-${sub.name}`, title: `UI: the world map, ${PART_NAME[p.name]} quarter, its ${PART_NAME[sub.name]} piece`, kind: 'ui', doc: 'PROMPTS-UI.md', width: 1376, height: 768,
    target: mapSubTarget(p, sub), maxEdge: 1376, tileable: false, bg: 'opaque', plate: 'map', label: `Map ${p.name} ${sub.name}`,
    part: p, sub, styleRefs: mapPartStyleRefs(p, sub)
  }))),
  // The three big screens' backdrops (D38 to D40, D45). Drawn by
  // `components/game/backdrops.ts` until the file exists; shown `cover`, so the
  // middle of the sheet is always under the interface (see `screenPrompt`).
  {
    stem: 'bg-ui-trade', title: 'UI: the trade table backdrop', kind: 'ui', doc: 'PROMPTS-UI.md', width: 1376, height: 768,
    target: artTarget('ui', 'bg-trade'), maxEdge: 1376, tileable: false, bg: 'opaque', plate: 'screen', label: 'Trade table',
    screen: {
      name: 'trade',
      what: 'a merchant\'s wooden counter seen from straight above: warm honey-brown planks running across the whole picture, with a long runner of deep teal cloth laid down the middle from the top edge to the bottom edge, a gold band along each of its long sides.',
      left: 'on the planks left of the cloth: a brass lantern with a glowing glass body standing near the top, a hard-edged pool of warm light on the wood around it, a small stack of gold coins, and an open ledger with a quill lying across it near the bottom.',
      right: 'on the planks right of the cloth: brass merchant\'s scales near the top (one pan lower, holding a few coins), three small steel weights in a row above them, and an untied leather coin purse near the bottom with coins spilling from it.',
      middle: 'the teal cloth with a quiet woven diamond pattern, tone on tone.'
    }
  },
  {
    stem: 'bg-ui-inventory', title: 'UI: the equipment backdrop', kind: 'ui', doc: 'PROMPTS-UI.md', width: 1376, height: 768,
    target: artTarget('ui', 'bg-inventory'), maxEdge: 1376, tileable: false, bg: 'opaque', plate: 'screen', label: 'Equipment',
    screen: {
      name: 'inventory',
      what: 'the inside of an open adventurer\'s satchel seen from the front: a deep green quilted lining filling the picture, framed by the bag\'s stitched tan leather rim along all four edges, with two leather straps and brass buckles hanging over the top rim.',
      left: 'a wooden weapon rack standing in the bag: two posts and two rails, a sword hanging point down, an axe beside it, and a round blue shield leaning at its foot.',
      right: 'a wooden armour stand: a post on a foot, a steel breastplate hung on its shoulder bar and a steel helmet with a red plume on top.',
      middle: 'the quilted green lining, lit a little lighter toward the middle.'
    }
  },
  {
    stem: 'bg-ui-skills', title: 'UI: the skills backdrop', kind: 'ui', doc: 'PROMPTS-UI.md', width: 1376, height: 768,
    target: artTarget('ui', 'bg-skills'), maxEdge: 1376, tileable: false, bg: 'opaque', plate: 'screen', label: 'Skills',
    screen: {
      name: 'skills',
      what: 'a page of a star codex: a deep indigo night sky filling the picture inside a brass frame along all four edges, with turned brass ornaments in the corners and four coloured gems set into the frame down each side.',
      left: 'two constellations of four-pointed stars joined by dotted lines (one shaped like a sword in pale blue, one like a flame in orange), a shooting star, and many small stars.',
      right: 'two more constellations (a shield in pale gold, an hourglass in lilac), a shooting star near the bottom, and many small stars.',
      middle: 'the dark sky with the faint rings and tick marks of an astrolabe, and only a few faint stars.'
    }
  },
  {
    stem: 'bg-ui-forge', title: 'UI: the smithy backdrop', kind: 'ui', doc: 'PROMPTS-UI.md', width: 1376, height: 768,
    target: artTarget('ui', 'bg-forge'), maxEdge: 1376, tileable: false, bg: 'opaque', plate: 'screen', label: 'Smithy',
    screen: {
      name: 'forge',
      what: 'the inside wall of a busy blacksmith’s forge: courses of dark grey dressed stone blocks filling the picture, every other course offset, a warm orange glow from the hearth washing over the left of the wall, and iron tongs hanging from a hook high on the right.',
      left: 'a tall red-brick arched hearth with a black iron hood above it — its bricks laid in staggered courses that follow the arch and stop at its edge: inside the arch a roaring fire of orange and yellow flames on a bed of glowing coals, a few sparks rising; above the hood a wooden shelf with four iron ingots and a horseshoe hanging on a peg.',
      right: 'a steel anvil standing on a thick wooden block, a smith’s hammer lying on its face (a wooden handle running into a square steel head), a glowing orange bar of hot iron on its horn, and a few sparks; above it a wall rack with three hammers hanging head down and two finished swords; on the floor in front a wooden water barrel with iron hoops.',
      middle: 'the plain grey stone wall, slightly darker and smoke-stained, nothing on it.'
    }
  },
  {
    stem: 'bg-ui-alchemy', title: 'UI: the alchemist’s workroom backdrop', kind: 'ui', doc: 'PROMPTS-UI.md', width: 1376, height: 768,
    target: artTarget('ui', 'bg-alchemy'), maxEdge: 1376, tileable: false, bg: 'opaque', plate: 'screen', label: 'Alchemy',
    screen: {
      name: 'alchemy',
      what: 'a herbalist’s workroom wall: upright dark green wooden boards filling the picture, bunches of dried herbs hanging from the top edge on strings, warm lamplight from the right.',
      left: 'three wooden shelves one above another, each holding a row of corked glass bottles of coloured liquid (red, blue, green, purple, yellow) in different sizes, with small white glints on the glass.',
      right: 'a big round black iron cauldron with a thick rolled rim and two lugs, seen from slightly above so the rim is an oval ring around bubbling bright green liquid, standing over a crackling fire whose layered orange and yellow tongues lick up round its belly; pale steam curling up; a wooden ledge below with a stone mortar and pestle and an open book.',
      middle: 'the plain dark green boards, slightly darker and quiet, nothing on them.'
    }
  },
  {
    stem: 'bg-ui-ore', title: 'UI: the ore buyer’s backdrop', kind: 'ui', doc: 'PROMPTS-UI.md', width: 1376, height: 768,
    target: artTarget('ui', 'bg-ore'), maxEdge: 1376, tileable: false, bg: 'opaque', plate: 'screen', label: 'Ore counter',
    screen: {
      name: 'ore',
      what: 'the smith’s ore store room: a rough brown-grey rock wall of irregular blocks filling the picture, framed by two thick timber posts and a timber beam across the top, warm lantern light from the left.',
      left: 'an iron-banded wooden mine cart on short rails, heaped with chunky ore nuggets in six colours (dull iron grey, silver white, gold, icy cyan mithril, deep red adamant, violet aetherite) that glint; a pickaxe leaning against the post; a brass lantern hanging from the beam, glowing.',
      right: 'a sturdy wooden buying counter: a brass balance scale with a gold nugget in one pan and a coin in the other, three shallow wooden trays of sorted ore nuggets in those colours, and a bulging leather sack of ore on the floor.',
      middle: 'the plain rock wall between the posts, slightly darker and quiet, nothing on it.'
    }
  },
  {
    stem: 'bg-ground', title: 'Texture: the ground detail', kind: 'textures', doc: 'PROMPTS-UI.md', width: 512, height: 512,
    // The game bakes it into a 256 px tile, so more is payload.
    target: artTarget('textures', 'ground'), maxEdge: 256, tileable: true, bg: 'opaque', plate: 'ground', label: 'Ground'
  }
]

/**
 * The store covers (roadmap #1, `coverScenes.ts`): opaque full-bleed masters
 * like a backdrop, but nothing in the game loads them. The slicer writes its
 * preview copy to `store-art/covers/masters/` (outside `public/`, so no build
 * ships it); `store-art/covers.mjs` cuts the deliverables from the painting.
 */
export interface ArtCover {
  stem: string
  title: string
  doc: 'PROMPTS-COVERS.md'
  width: number
  height: number
  /** Relative to `public/`, like every target: it climbs out to `store-art/`. */
  target: string
  maxEdge: number
  scene: CoverScene
  styleRefs: readonly string[]
}

/** Where a cover master's preview copy lands, relative to `public/`. */
export const coverTarget = (stem: string): string => `../store-art/covers/masters/${stem}.webp`

/** The four scenarios (16:9), then the square and tall recompositions of the winners. */
export const COVERS: readonly ArtCover[] = [...COVER_SCENES, ...COVER_RECOMPOSED].map(scene => ({
  stem: scene.stem,
  title: scene.title,
  doc: 'PROMPTS-COVERS.md' as const,
  ...FAMILY_SIZE[scene.family],
  target: coverTarget(scene.stem),
  maxEdge: Math.max(FAMILY_SIZE[scene.family].width, FAMILY_SIZE[scene.family].height),
  scene,
  styleRefs: scene.refs
}))

/** A panel's height, px: `CELL` unless the set says otherwise. */
export const panelHeight = (s: ArtSet): number => s.panelH ?? CELL

/** A panel's width, px: `CELL` unless the set says otherwise. */
export const panelWidth = (s: ArtSet): number => s.panelW ?? CELL

export const sheetSize = (s: ArtSet): { width: number; height: number } => ({ width: s.cols * panelWidth(s), height: s.rows * panelHeight(s) })

/** Every stem a painted file may be filed under. */
export const allStems = (): string[] => [...SETS, ...SINGLES, ...SCENERY, ...COVERS].map(s => s.stem)

/** Every target the manifest writes, with the stem that owns it. */
export const manifestTargets = (): Map<string, string> => {
  const out = new Map<string, string>()
  for (const s of [...SETS, ...SINGLES]) for (const c of s.cells) if (c) out.set(c.target, s.stem)
  for (const a of [...SCENERY, ...COVERS]) out.set(a.target, a.stem)
  return out
}

// ─── The world map plate ─────────────────────────────────────────────────────
//
// The terrain `WorldMap.vue` draws under its landmarks until
// `images/ui/map.webp` exists: sea and coast, a region of terrain per stretch
// of the journey, rivers, bridges, the roads' beds and the bare sites the
// landmarks stand on. It is built from data in
// `components/screens/map/terrain.ts` (`mapPlateSvg`), and the bench bakes that
// same drawing as the reference. The landmarks, the travelled roads, the names
// and everything that moves are drawn by the game OVER the plate, painted or
// not: `mapPrompt` below tells the painter to leave them out.

// ─── The index: what the slicer and the desk read ────────────────────────────

/** A drawing's solid bounding box, as fractions of its panel. */
export interface Fit { h: number; w: number; bottom: number; cx: number }
/** Measured fits, keyed by TARGET: the one name no two panels share. */
export type Fits = Readonly<Record<string, Fit>>

export interface IndexCell { id: string; label: string; variant: string; x: number; y: number; w: number; h: number; target: string; round?: true; fit?: Fit; strip?: NonNullable<ArtSet['strip']> }
export interface IndexSheet {
  id: string
  kind: 'set' | 'single'
  title: string
  files: { clean: string; key: string }
  width: number
  height: number
  cols: number
  rows: number
  maxEdge: number
  crop: number
  anchor: 'centre' | 'feet'
  exact?: true
  cells: IndexCell[]
}
export interface IndexScenery { id: string; file: string; title: string; width: number; height: number; target: string; maxEdge: number; tileable: boolean; bg: 'opaque' }
export interface SheetIndex { version: 1; cell: number; sheets: IndexSheet[]; scenery: IndexScenery[] }

/** The index for the whole manifest; the bench adds the fits it measured. */
export const sheetIndex = (fits?: Fits): SheetIndex => ({
  version: 1,
  cell: CELL,
  sheets: [...SETS, ...SINGLES].map((s) => ({
    id: s.stem,
    kind: s.cols * s.rows === 1 ? 'single' as const : 'set' as const,
    title: s.title,
    files: { clean: `${s.stem}.png`, key: `${s.stem}-key.png` },
    ...sheetSize(s),
    cols: s.cols,
    rows: s.rows,
    maxEdge: s.maxEdge,
    ...(s.exact ? { exact: true } : {}),
    crop: s.crop,
    anchor: s.anchor,
    cells: s.cells.flatMap((c, i) => (c
      ? [{
          // The PANEL's rect. The slicer cuts the square in its middle, and a
          // fit is a fraction of that square, never of the taller panel.
          id: c.id, label: c.label, variant: s.kind, x: (i % s.cols) * panelWidth(s), y: Math.floor(i / s.cols) * panelHeight(s), w: panelWidth(s), h: panelHeight(s),
          ...(s.strip ? { strip: s.strip } : {}),
          // `round`: shown in a round frame, so the slicer fits it inside the circle.
          target: c.target, ...(c.round ? { round: true as const } : {}), ...(fits?.[c.target] ? { fit: fits[c.target] } : {})
        }]
      : []))
  })),
  scenery: [
    ...SCENERY.map(a => ({
      id: a.stem, file: `${a.stem}.png`, title: a.title, width: a.width, height: a.height, target: a.target, maxEdge: a.maxEdge, tileable: a.tileable, bg: a.bg,
      ...(a.part ? { part: { ...a.part, span: MAP_PART_SPAN } } : {}),
      ...(a.sub ? { sub: { ...a.sub, span: MAP_PART_SPAN } } : {})
    })),
    // A cover is an opaque picture to the slicer, exactly like a backdrop.
    ...COVERS.map(a => ({
      id: a.stem, file: `${a.stem}.png`, title: a.title, width: a.width, height: a.height, target: a.target, maxEdge: a.maxEdge, tileable: false, bg: 'opaque' as const
    }))
  ]
})

/** The fits an exported index carries, or `undefined` when it has none. */
export const fitsOfIndex = (index: { sheets?: Array<{ cells?: Array<{ target?: string; fit?: Fit }> }> } | null | undefined): Fits | undefined => {
  const fits: Record<string, Fit> = {}
  for (const s of index?.sheets ?? []) for (const c of s.cells ?? []) if (c.fit && c.target) fits[c.target] = c.fit
  return Object.keys(fits).length ? fits : undefined
}

// ─── The prompts ─────────────────────────────────────────────────────────────
//
// Generated, never hand-written per sheet: one style block, one background
// rule, per-sheet text only where a sheet genuinely differs. The order of the
// blocks is load-bearing (the skill's PROMPT-ANATOMY.md): what comes back
// first, what it is not, what it is, colour, view, consistency, style, size,
// background, the check list, and the output shape last.

/** The art direction, shared by every sheet. For anything that must NOT fill its panel. */
export const STYLE_PART = [
  'STYLE — the same hand as every other picture in this game.',
  '· Chunky, rounded, toy-like forms. Simplify: few large shapes, no fine detail that vanishes at thumbnail size.',
  '· ONE dark outline around every shape, in deep charcoal-violet (about #0F0C19, never pure black), brush-pen weight: at its heaviest about 2.5% of the panel\'s shorter side. Hold the picture at thumbnail size; if the outline has thinned to a hairline it is several times too thin.',
  '· Cel shading in hard steps, no blending: a base tone, ONE shadow step (the base darkened by about a third and pushed toward blue-violet) and ONE lighter step. No airbrush, no smooth gradients, no photographic texture, no noise.',
  '· Bright, saturated candy colours (saturation 60-85%, brightness 75-100%). Nothing muddy, grey or desaturated.',
  '· One small, hard-edged white glint on anything metal, glass, gem or liquid.',
  '· Light and energy are painted as SOLID shapes: a white-hot core, the colour, a darker edge. Nothing is ever see-through, hazy or ghostly.',
  '· People are squat chibi: the head is nearly half the figure, large oval eyes with one white glint, tiny nose or none, mitten hands, no fingers.',
  '· AN OBJECT WITH NO FACE IS NOT AN EXCEPTION TO ANY OF THIS. A sword, a ring, a flask or a rock gets the same outline, the same two-step shading and the same glint as a character.',
  '· The attached reference is a flat stand-in. Follow its SHAPE, its SIZE in the panel and its POSITION; take nothing else from it — not its line weight, flat fills or lack of shading. Its plain shapes are notation, and a sheet that comes back as the same flat shapes neatly repainted is unusable.',
  'AVOID: three-quarter or perspective views, realism, pixel art, thin technical line, soft glow around a shape, drop shadows, text, numbers, frames, badges or cards behind the object.',
  '· Each object floats in its own panel at the size the reference shows. It does NOT fill its panel; do not invent anything for a panel that is blank in the reference — flat magenta and nothing else.'
].join('\n')

/** The same block without the panel tail, which a full-bleed backdrop would contradict. */
export const STYLE_BACKDROP = STYLE_PART.split('\n').slice(0, -1).join('\n')

/**
 * The ground detail is a greyscale map multiplied over each zone's colours:
 * the candy-colour, outline, blue-violet shadow, glint, energy and character
 * bullets describe the opposite of it. Derived from the one block (no second
 * copy to drift), with those bullets taken out, so its prompt does not argue
 * with itself; the ground's own prompt states its flat-step shading.
 */
const GREY_DROPS = ['· ONE dark outline', '· Cel shading', '· Bright, saturated', '· One small, hard-edged white glint', '· Light and energy', '· People are squat', '· AN OBJECT WITH NO FACE']
export const STYLE_GREY = STYLE_BACKDROP.split('\n').filter(l => !GREY_DROPS.some(d => l.startsWith(d))).join('\n')

/** The magenta contract. */
export const BACKGROUND = [
  'BACKGROUND — this matters more than the style.',
  'Fill every pixel that is not an object with solid, flat, pure magenta #FF00FF. Treat it as a green-screen: one flat chroma-key colour, edge to edge.',
  '· EXACTLY #FF00FF — red 255, green 0, blue 255. Not pink, not rose, not mauve, not a soft or tinted version of it. Only the true colour can be cut away cleanly.',
  '· NOT transparent. Transparency gets exported as a grey-and-white CHECKERBOARD and then baked into the artwork as though the squares were paint.',
  '· NOT white, cream, parchment, paper, or any tinted or textured ground.',
  '· Nothing sits on a card, panel, tile, badge, frame, ring or rectangle of any kind. The magenta must touch the outline of each object on every side.',
  '· No drop shadow onto the background, and no vignette.',
  '· No object contains magenta or hot pink.',
  '· The candy palette above is for the OBJECTS. The ground is not part of the painting: it stays a vivid, eye-hurting #FF00FF.'
].join('\n')

export const GLOW = 'KEEP ANY GLOW TIGHT. A halo, aura or bloom spreading out into the background is measured as part of the object when the return is fitted back onto the reference, so a wide aura comes back as a tiny object inside a huge smear. It also cannot be keyed: soft light over magenta turns pink rather than transparent. Any glow belongs inside the shape\'s own outline.'

/** Effects only: the flat placeholder is notation, and what "painted" means. */
export const NOTATION = '· The reference\'s flat bands, stripes, dashes, dotted rings and hard single-colour shapes are NOTATION for where things go — never a look to copy. A sheet that comes back as the same flat bands, neatly repainted, is a trace of the placeholder, and it is unusable. So is a plain white block arrow (↓ →) in a reference panel: it marks which way something moves and is NEVER painted as an object (an archer\'s arrow that the panel\'s description names is an object, and is painted).'
/**
 * Effects only: what "painted" means, spelled out. The first skill sheets
 * came back as flat single-colour shapes with an outline (the reference,
 * neatly redrawn) while the weapons, from the same style block, came back
 * with real volume: an object brings its own material to shade, a symbol
 * does not. So the volume is demanded here, part by part, and the flat
 * answer is named as the wrong one.
 */
export const FINISH = [
  'PAINTED VOLUME — this is what the sheet is judged on.',
  '· Every shape is a chunky, solid, three-dimensional thing lit from the upper left: a LIT side and a SHADOW side that meet along a hard edge (two-tone cel shading), a thin rim light on the shadow side, and a few crisp white highlights.',
  '· Fire, light and energy are solid things too: a bright, almost white inner core, the accent colour around it, and a deeper shade of that colour at the rim, in hard steps.',
  '· A thick dark outline around every shape: the charcoal-violet line on a solid object, a DARK SHADE OF THE SHAPE\'S OWN COLOUR on fire, light and energy.',
  '· A shape filled with ONE flat colour is the wrong answer. So is the look of an icon font, a sticker, a logo or a road sign. An earlier attempt came back as flat single-colour shapes with an outline, just like the reference, and it could not be used.',
  '· The other wrong answer is a glossy 3D render: a plastic, vinyl, clay or rubber-toy look, soft airbrushed gradients, shiny specular blobs all over. That came back too and could not be used. This is a HAND-PAINTED 2D game icon, painted by the same hand as the attached weapons: hard-stepped cel shading, thick outline, a few crisp highlights.',
  '· The silhouette is the reference\'s, unchanged. Put the volume INSIDE the outline; do not add parts around it.',
  '· The accent colour stays the dominant colour of every panel.'
].join('\n')

/**
 * Icons are drawn at 40 px in the HUD. The first painted icons carried detail
 * that turned to mud there, so the size they are seen at is part of the brief.
 */
export const READABLE = [
  'READABLE AT 40 PIXELS — each of these is shown about 40 pixels wide in the game, and it has to be recognised at a glance.',
  '· Bold, chunky shapes and a thick outline. Few parts, each one large.',
  '· No thin lines, no hairline detail, no fine texture, no small engraving: anything thinner than the outline disappears at that size.',
  '· Where a description above names a small detail, paint it as one or two large, simple marks, or leave it out.',
  '· The game shows it on a DARK ground (deep violet-navy). Its big areas are light or bright: a thing painted dark grey, navy or black disappears there, so give a dark thing a lighter body colour, bright accents and a clear rim light.',
  '· Hold each panel at thumbnail size: if it is not instantly recognisable as a silhouette with two or three big areas of colour, simplify it.'
].join('\n')
/** The same clause, for icons drawn as small as 24 px (badges, pins, status chips). */
export const READABLE_SMALL = READABLE
  .replace('READABLE AT 40 PIXELS — each of these is shown about 40 pixels wide', 'READABLE AT 24 PIXELS — each of these is shown between 24 and 40 pixels wide')
  .replace('disappears at that size.', 'disappears at that size. At 24 pixels a shape has room for one idea: keep only the silhouette and its one or two biggest colour areas.')

export const SEE_THROUGH = 'NOTHING IS EVER SEE-THROUGH. Every piece that is present is painted at full, solid colour; light is painted as solid shapes (hard-edged rays, solid rim bands), never as a soft bloom around a shape and never half-transparent or ghostly.'

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a)
/** `4:3`, `3:2`, `1:1`, and `16:9` for the map's near-16:9 plate. */
const ratio = (w: number, h: number): string => {
  if (Math.abs(w / h - 16 / 9) < 0.02) return '16:9'
  if (Math.abs(h / w - 16 / 9) < 0.02) return '9:16'
  const g = gcd(w, h)
  return `${w / g}:${h / g}`
}
const shapeWord = (w: number, h: number): string => (w === h ? 'square' : w > h ? 'landscape' : 'portrait')
const pct = (v: number): number => Math.round(v * 100)

/** The widest and tallest drawing on a sheet, from the measured fits, else the nominal extent. */
const extent = (s: ArtSet, fits?: Fits): { w: number; h: number } => {
  let w = 0
  let h = 0
  for (const c of s.cells) {
    const f = c ? fits?.[c.target] : undefined
    if (f) { w = Math.max(w, f.w); h = Math.max(h, f.h) }
  }
  // Not measured yet: what the bench aims for. An icon's longest side, a bust's box.
  const nominal = s.anchor === 'centre' ? ICON_FILL : REF_SCALE
  const e = w > 0 && h > 0 ? { w, h } : { w: nominal, h: nominal }
  // A fit is measured on the drawing's square; the prompt speaks of the PANEL,
  // which may be taller than that square.
  return { w: e.w, h: (e.h * CELL) / panelHeight(s) }
}

const heading = (title: string, stem: string, target: string): string => `# ${title}  (${stem}.png → ${target})`

/** What every panel of a set is, by position. Names never appear: a name is a noun, and a noun gets painted. */
/** `tint`: say each panel's accent (items), or its main colour (icons, which have no colour of their own). */
const panelList = (s: ArtSet, withTint: boolean | 'main'): string[] =>
  s.cells.map((c, i) => {
    const at = `Panel ${i + 1} (row ${Math.floor(i / s.cols) + 1}, column ${(i % s.cols) + 1})`
    if (!c) return `${at}: BLANK — flat magenta and nothing else.`
    const tint = !withTint || !c.tint ? '' : withTint === 'main' ? ` Main colour: ${c.tintName} (about ${c.tint}).` : ` Accent, where the reference shows one: ${c.tintName} (about ${c.tint}).`
    // No "frame", no "round": the first passives came back with the frame PAINTED,
    // a dark ring or disc around the drawing. Say where the paint may go, and
    // name the ring as the thing not to draw.
    return `${at}: ${c.blurb}.${tint}${c.round ? ' Keep this one compact, well away from its panel\'s four corners (the game crops it to a circle). Do NOT draw a circle, ring, disc or badge around or behind it.' : ''}`
  })

const comesBack = (s: ArtSet, noun: string): string[] => {
  const { width, height } = sheetSize(s)
  const n = s.cols * s.rows
  const blanks = s.cells.filter(c => !c).length
  return [
    `WHAT COMES BACK IS A SHEET OF ${n} SEPARATE ${noun.toUpperCase()}S, NOT ONE PICTURE.`,
    `One ${shapeWord(width, height)} image, ${width} x ${height} pixels (${ratio(width, height)}), holding ${n} separate small drawings laid out ${s.cols} across and ${s.rows} down, on the same grid as the attached reference, read left to right along the top row first.`,
    `· ${n} panels. Not 1, not ${n - s.cols}, not ${n + s.cols}. Exactly ${s.rows} rows of ${s.cols} — do not add a row and do not drop one.`,
    `· ONE big illustration filling the canvas is the wrong answer however well it is painted, and so is a canvas of any other shape.`,
    '· Do NOT draw the panel edges: no boxes, borders, gutters, guides or numbers, in any colour, magenta included. The panels are found by measuring.',
    // Written after a return that did exactly this: "magenta included" was
    // read as the pure colour only, and the grid came back in a paler shade.
    '· That rule covers every SHADE of the ground too. An earlier attempt came back with a thin, lighter pink line around each panel, and it could not be used. The magenta is ONE unbroken field from one edge of the canvas to the other: where one panel ends and the next begins there is no lighter line, no darker line, no tint and no seam. Looking at the finished image, nobody should be able to tell where the panels are except by where the drawings sit.',
    ...(panelWidth(s) > panelHeight(s) ? [`· The panels are WIDE, not square: each is ${panelWidth(s)} x ${panelHeight(s)} (${ratio(panelWidth(s), panelHeight(s))}), because the canvas divides into ${s.cols} equal column${s.cols > 1 ? 's' : ''} and ${s.rows} equal rows. Each drawing sits in the MIDDLE of its own panel, with plain magenta on every side of it: it never reaches the panel's edge, never crosses into the next panel, and never needs a second panel's room. Do not stretch a drawing to fill the panel.`] : []),
    ...(panelHeight(s) > panelWidth(s) ? [`· The panels are NOT square: each is a little taller than it is wide (${ratio(panelWidth(s), panelHeight(s))}), because the canvas divides into ${s.cols} equal columns and ${s.rows} equal rows. Each drawing sits in the MIDDLE of its panel, with plain magenta above and below it: do not stretch a drawing to fill the extra height.`] : []),
    ...(blanks ? [`· ${blanks} panel${blanks > 1 ? 's are' : ' is'} BLANK in the reference. Leave ${blanks > 1 ? 'them' : 'it'} flat magenta: do not invent anything for ${blanks > 1 ? 'them' : 'it'}.`] : [])
  ]
}

/**
 * Which attached image is which, when a sheet goes out with finish references.
 * The model takes its grid and shape from the LAST image it is given and reads
 * any other as something to copy, so both facts are said in words.
 */
const attached = (s: ArtSet): string[] => {
  const n = s.styleRefs?.length ?? 0
  if (!n) return []
  return [
    '',
    `ATTACHED IMAGES — there are ${n + 1}, and they do two different jobs.`,
    `· The first ${n} are FINISH references: finished paintings from this same game. Take the FINISH from them and nothing else — how thick the outline is, how the lit side and the shadow side meet along a hard edge, where the highlights sit. They are never subjects: nothing they show may appear in any panel unless the layout reference shows it there.`,
    '· The LAST image is the LAYOUT reference: the grid, and the shape, size and place of each panel. Wherever this text says "the reference", it means that last image.'
  ]
}

const sizeClause = (s: ArtSet, fits?: Fits): string[] => {
  const e = extent(s, fits)
  return [
    'SIZE AND PLACE — measure against the PANEL, not against the paper.',
    `· In the reference no drawing is wider than about ${pct(e.w)}% of its panel or taller than about ${pct(e.h)}%, and every panel keeps a clear magenta margin on all four sides.`,
    ...(s.anchor === 'centre' ? ['· Paint each one as LARGE as the reference shows it: it takes up most of its panel, with a narrow, even margin of magenta around it. A small drawing in the middle of a big empty panel is the wrong answer.'] : []),
    '· Keep each one at the size and in the spot its own panel shows. If yours reaches a panel edge it is too big, and it will be cut in half by the slice.',
    '· Where a drawing sits in its panel is not a composition choice: do not re-centre, do not even out the spacing, do not let one lean into the next panel.'
  ]
}

const output = (width: number, height: number): string =>
  `OUTPUT: one image, ${width} x ${height} pixels (${ratio(width, height)}, ${shapeWord(width, height)}), or the same shape larger. If your tool has an aspect-ratio control, set it to ${ratio(width, height)} — any other shape crushes the grid and cannot be cut. PNG. No labels, captions, numbers or watermarks.`

const checks = (s: ArtSet, lines: string[]): string[] => {
  const { width, height } = sheetSize(s)
  return [
    'BEFORE YOU CALL IT FINISHED, count and check:',
    `· ${s.cols} panels across, ${s.rows} down, ${s.cols * s.rows} in all.`,
    `· The canvas is ${shapeWord(width, height)}, ${ratio(width, height)}.`,
    ...lines,
    '· Nothing in any panel reaches its panel\'s edge.',
    '· No line of any kind, in any shade, runs between the panels or around the canvas: the ground is one flat field.',
    '· Every pixel that is not an object is flat, vivid #FF00FF — hold it against a pure magenta swatch, not against your memory of one.'
  ]
}

const itemPrompt = (s: ArtSet, fits?: Fits): string => {
  const { width, height } = sheetSize(s)
  return [
    heading(s.title, s.stem, 'images/items/'),
    '',
    ...comesBack(s, 'object'),
    ...attached(s),
    '',
    'EACH PANEL IS ONE OBJECT, NOT A SCENE.',
    '· Paint ONLY the object the reference shows in that panel. No hand holding it, no wearer, no mannequin, no stand, no ground, no shadow, no sparkle cloud, no scenery.',
    '· The game draws its own coloured frame around each icon. Nothing here sits on a tile, badge or ring.',
    '',
    'WHAT EACH PANEL IS:',
    ...panelList(s, true),
    '',
    'COLOUR — each object keeps the colours its panel shows in the reference. Where the reference gives an object one strong accent colour, keep that accent: it tells the player how rare the object is. Take the HUE from it, not the flatness. Steel stays steel, wood stays brown, gold stays gold.',
    '',
    'THE VIEW — flat and front-on, the way the reference shows it, at the same tilt. No three-quarter view, no perspective, no foreshortening.',
    '',
    `ONE HAND — all ${s.cells.filter(c => c).length} objects are painted by the same artist in the same sitting: the same line weight, the same two-step shading, the same light from the upper left. A sheet where one object is glossy and the next is flat is not one set.`,
    '',
    // #287: a sheet painted again because it came back flat is told what the flat answer was.
    ...(s.styleRefs?.length ? [FINISH, ''] : []),
    STYLE_PART,
    '',
    READABLE,
    '',
    ...sizeClause(s, fits),
    '',
    BACKGROUND,
    '',
    GLOW,
    '',
    ...checks(s, [
      '· Each panel holds exactly one object and nothing else.',
      '· Every object would still be recognised 40 pixels wide.'
    ]),
    '',
    output(width, height)
  ].join('\n')
}

/**
 * The icon sheets: the items' brief (it came back with real volume) plus the
 * skills' painted-volume block, the 24 px readability clause, and one fixed
 * colour per panel, since a UI glyph has none of its own.
 */
const iconPrompt = (s: ArtSet, fits?: Fits): string => {
  const { width, height } = sheetSize(s)
  return [
    heading(s.title, s.stem, 'images/icons/'),
    '',
    ...comesBack(s, 'object'),
    ...attached(s),
    '',
    'EACH PANEL IS ONE CHUNKY PAINTED OBJECT OR SIGN — NOT A FLAT SYMBOL, AND NOT A SCENE.',
    '· Paint ONLY what the reference shows in that panel. No hand, no character, no ground, no shadow, no sparkle cloud, no scenery.',
    '· The game puts each one on its own button, badge or frame. Nothing here sits on a tile, badge, ring, disc or button of its own.',
    '· Where a panel is a SIGN rather than a thing (an arrow, a tick, a cross, a plus, a question mark, a triangle), paint it as a thick, solid, enamelled token shape with the same volume, outline and glint as everything else — never as a flat letter from a font.',
    '',
    'WHAT EACH PANEL IS:',
    ...panelList(s, 'main'),
    '',
    'COLOUR — each panel\'s line names its main colour, and the reference shows it. Keep it: the game shows these on coloured buttons and dark frames, and the colour is how a player finds the right one. Take the HUE, not the flatness.',
    '',
    'THE VIEW — flat and front-on, the way the reference shows it, at the same tilt. No three-quarter view, no perspective, no foreshortening.',
    '',
    `ONE HAND — all ${s.cells.filter(c => c).length} are painted by the same artist in the same sitting: the same line weight, the same two-step shading, the same light from the upper left. A sheet where one panel has volume and the next is flat is not one set.`,
    '',
    FINISH,
    '',
    STYLE_PART,
    NOTATION,
    '',
    READABLE_SMALL,
    '',
    ...sizeClause(s, fits),
    '',
    BACKGROUND,
    '',
    GLOW,
    '',
    SEE_THROUGH,
    '',
    ...checks(s, [
      '· Each panel holds exactly one thing and nothing else, and no ring, disc, button or badge sits around or behind it.',
      '· Every shape has a lit side and a shadow side: not one of them is a single flat colour.',
      '· Every panel would still be recognised 24 pixels wide.'
    ]),
    '',
    output(width, height)
  ].join('\n')
}

/** The bosses' heads: each panel one boss's head and shoulders, painted like the game's portraits, read at a glance on a button. */
const bossHeadPrompt = (s: ArtSet, fits?: Fits): string => {
  const { width, height } = sheetSize(s)
  const boss = s.stem.startsWith('sheet-icons-boss-')
  const who = boss ? 'boss' : 'character'
  return [
    heading(s.title, s.stem, 'images/icons/'),
    '',
    ...comesBack(s, 'head'),
    ...attached(s),
    '',
    boss ? 'EACH PANEL IS ONE BOSS\'S HEAD AND SHOULDERS — A CHARACTER, PAINTED, FACING THE VIEWER.' : 'EACH PANEL IS ONE HEAD (AND SHOULDERS) — A CHARACTER OR AN ANIMAL, PAINTED, FACING THE VIEWER.',
    '· The attached finished portraits of this game (the Goblin King, a horned crimson fiend, a winged wyrm) show the finish and the hand: the bold dark outline, the hard-edged two-step cel shading, the warm light from the upper left, the chunky friendly-menacing proportions. Paint every head in exactly that hand. They are NOT the layout: the last image is.',
    `· In the layout reference each panel holds a plain coloured bust: it marks ONLY where the head sits, how big it is and its main hues. Replace it with the ${who} the panel's line describes; never copy the plain bust's flat shapes.`,
    boss
      ? '· The game shows each head small, on a button beside the words "Try Boss again": a big readable face, the boss\'s one most recognisable feature large (a crown, horns, tusks, one eye, a crest of flames), little fine detail.'
      : '· The game shows each head small, in a round slot of a badge over the play, one beside the other: a big readable face, the one most recognisable feature large (a red bandana, two long ears), little fine detail.',
    '· Nothing here sits on a tile, badge, ring, disc, frame or background of its own; no name, no letters.',
    '',
    'WHAT EACH PANEL IS:',
    ...panelList(s, 'main'),
    '',
    `COLOUR — each panel's line names its main colour, and the reference bust shows it. Keep it: it is how a player tells one ${who} from another.`,
    '',
    'THE VIEW — from the front or a slight three-quarter turn, the face clearly visible, cut at the shoulders by the bottom of the panel like the reference bust.',
    '',
    `ONE HAND — all ${s.cells.filter(c => c).length} are painted by the same artist in the same sitting: the same line weight, the same shading, the same light.`,
    '',
    FINISH,
    '',
    STYLE_PART,
    NOTATION,
    '',
    READABLE_SMALL,
    '',
    ...sizeClause(s, fits),
    '',
    BACKGROUND,
    '',
    GLOW,
    '',
    SEE_THROUGH,
    '',
    ...checks(s, [
      `· Each panel holds exactly one ${who}'s head and shoulders and nothing else: no frame, ring, disc or badge around it, no letters.`,
      '· Every head has a lit side and a shadow side, in the hand of the attached portraits.',
      `· Every ${who} would still be recognised 40 pixels wide.`
    ]),
    '',
    output(width, height)
  ].join('\n')
}

const skillPrompt = (s: ArtSet, fits?: Fits): string => {
  const { width, height } = sheetSize(s)
  const accent = s.accent ?? { hex: '#7fd8ff', name: 'blue' }
  return [
    heading(s.title, s.stem, 'images/skills/'),
    '',
    // "Object", not "icon" or "emblem": those two words are a style, and the
    // first skill sheets came back in it — flat, like an icon font.
    ...comesBack(s, 'object'),
    ...attached(s),
    '',
    'EACH PANEL IS ONE CHUNKY PAINTED OBJECT OR BURST OF ENERGY — NOT A FLAT SYMBOL, AND NOT A SCENE.',
    '· Paint ONLY what the reference shows in that panel. No character casting it, no hand, no target, no landscape, no extra sparks around it.',
    '· The game draws its own coloured frame around each one. Nothing here sits on a tile, badge, ring or disc.',
    '',
    'WHAT EACH PANEL IS:',
    ...panelList(s, false),
    '',
    `COLOUR — ONE accent for the whole sheet: ${accent.name} (about ${accent.hex}). Wherever the reference uses that colour, yours does; white, gold, steel, wood, red, green and blue details keep the colours the reference gives them. Take the HUE, not the flatness.`,
    '',
    'THE VIEW — flat and front-on, the way the reference shows it, at the same tilt. No three-quarter view, no perspective, no foreshortening.',
    '',
    `ONE HAND — all ${s.cells.filter(c => c).length} belong to one set, painted by the same artist in the same sitting: the same line weight, the same two-step shading, the same light from the upper left, the same accent colour. A sheet where one panel has volume and the next is flat is not one set.`,
    '',
    FINISH,
    '',
    STYLE_PART,
    NOTATION,
    '',
    READABLE,
    '',
    ...sizeClause(s, fits),
    '',
    BACKGROUND,
    '',
    GLOW,
    '',
    SEE_THROUGH,
    '',
    ...checks(s, [
      '· Each panel holds exactly one thing and nothing else, and no ring, disc or badge sits around or behind it.',
      '· Every shape has a lit side and a shadow side: not one of them is a single flat colour.',
      '· No panel is a flat copy of the reference\'s plain shapes.',
      '· Every panel would still be recognised 40 pixels wide.',
      '· Nothing anywhere is half-transparent, hazy or glowing out into the magenta.'
    ]),
    '',
    output(width, height)
  ].join('\n')
}

const portraitPrompt = (s: ArtSet, fits?: Fits): string => {
  const { width, height } = sheetSize(s)
  return [
    heading(s.title, s.stem, 'images/portraits/'),
    '',
    ...comesBack(s, 'portrait'),
    '',
    'EACH PANEL IS ONE HEAD-AND-SHOULDERS BUST, NOT A FIGURE AND NOT A SCENE.',
    '· Head, neck and the top of the shoulders, cut off flat along a level line exactly where the reference cuts it. No arms, no hands, no weapon, no body below the cut.',
    '· No backdrop behind the head: the game shows each bust inside its own round frame.',
    '',
    'WHO EACH PANEL IS:',
    ...panelList(s, false),
    '',
    'COLOUR — each bust keeps the skin, hair, headgear and clothing colours its panel shows in the reference. Take the HUES from it, not the flatness.',
    '',
    'THE VIEW — straight on, facing the viewer, eyes level, the way the reference shows it. No three-quarter turn, no tilt, no profile.',
    '',
    `ONE HAND — all ${s.cells.filter(c => c).length} busts are the same kind of character drawn by the same artist: the same head size, the same eye shape, the same line weight, the same light from the upper left.`,
    '',
    // Before the style, for the same reason the background rule is near the
    // top: it decides whether the sheet is usable at all.
    ...(s.oneCharacter ? [s.oneCharacter, ''] : []),
    STYLE_PART,
    '',
    ...sizeClause(s, fits),
    '· The flat cut along the bottom of each bust stays where the reference has it: it is the edge of the frame the game puts the bust in.',
    '',
    BACKGROUND,
    '',
    GLOW,
    '',
    ...checks(s, [
      '· Each panel holds exactly one bust, facing front, cut flat along the bottom.',
      '· There is not one arm, hand or weapon anywhere in it.'
    ]),
    '',
    output(width, height)
  ].join('\n')
}

/**
 * The logo badge and the mascot: shown large (the splash, the store art, the
 * app icons), so the brief is about appeal and finish rather than 24 px. The
 * badge carries NO letters; the mascot is the same hero as the portraits.
 */
/** How much of its wide panel an ornament takes in the reference (the bench fits it in `ICON_FILL` of the panel), as fractions. */
const ornamentRoom = (s: ArtSet, id: string): { w: number; h: number } => {
  const o = ORNAMENTS.find(x => x.id === id)
  if (!o) throw new Error(`artSheet: no ornament "${id}"`)
  const k = ICON_FILL * Math.min(panelWidth(s) / o.w, panelHeight(s) / o.h)
  return { w: (k * o.w) / panelWidth(s), h: (k * o.h) / panelHeight(s) }
}

/** The size clause of a sheet of wide panels: the drawings are measured against their own wide room. */
const wideSizeClause = (s: ArtSet, noun: string): string[] => [
  'SIZE AND PLACE — measure against the PANEL, not against the paper.',
  `· Each panel is ${panelWidth(s)} x ${panelHeight(s)} (${ratio(panelWidth(s), panelHeight(s))}). Its ${noun} is centred in it, with a clear magenta margin on all four sides.`,
  ...(s.strip ? [`· The ${noun} is ${pct(s.strip.w / panelWidth(s))}% of the panel's width and ${pct(s.strip.h / panelHeight(s))}% of its height, exactly 4:1, centred: a lane of magenta about ${pct(s.strip.y / panelHeight(s))}% of the panel's height lies above it and below it.`] : []),
  '· Keep each one at the size and in the spot its own panel shows. If yours reaches a panel edge it is too big, and it will be cut in half by the slice.',
  '· Where a drawing sits in its panel is not a composition choice: do not re-centre, do not even out the spacing, do not let one lean into the next panel.'
]

/** The border-inset ornaments: gilded pieces the game lays on its own frames, so nothing here is a frame. */
const ornamentPrompt = (s: ArtSet, fits?: Fits): string => {
  const { width, height } = sheetSize(s)
  const pair = s.stem === 'sheet-ui-rule-crest'
  const rule = ornamentRoom(s, 'orn-rule')
  const crest = ornamentRoom(s, 'orn-crest')
  return [
    heading(s.title, s.stem, 'images/ui/'),
    '',
    ...comesBack(s, 'ornament'),
    ...attached(s),
    '',
    'EACH PANEL IS ONE PAINTED GILDED ORNAMENT FOR A MEDIEVAL LOW-FANTASY INTERFACE — A PIECE OF METALWORK, NOT A PICTURE.',
    '· Hammered and gilded brass-gold, like the fittings on an old leather-bound book or a knight shield: chunky scrolls, round beads, pointed leaves.',
    '· The attached FINISH references are this game\'s own painted health-bar frames. These fittings are part of the SAME set of metalwork: the same bevelled gold with a lit face and a hard shadow step, the same engraved grooves, the same cut ruby gems with a white glint. Next to those frames, a plain flat gold shape is the wrong answer: an earlier attempt came back as flat gold shapes with an outline and looked unfinished.',
    '· Rich, but inside the reference\'s silhouette and size: the detail is in the bevels, grooves, scrolls and the one gem, never in extra parts that stick out past it.',
    '· Paint ONLY what the reference shows in that panel, in the same orientation and at the same size. No frame, border, card, button, plate, ground or shadow behind it, no leather, parchment or wood, no scene.',
    ...(pair
      ? [
          '· The game lays these two pieces INSIDE the borders of its own cards and windows. Each is ONE small, complete, free-standing shape, drawn once, exactly as the reference has it.',
          '· EACH PIECE LIVES IN ITS OWN PANEL AND NEVER SPANS TWO PANELS. The rule is wholly inside panel 1 (the upper one) and the crest wholly inside panel 2 (the lower one). Panel 2 holds the crest and NOTHING ELSE: no half of the rule, no leaf, bead or scrap of metal from the panel above. Panel 1 holds the rule and nothing else. A piece that is longer than the reference shows it, or that runs off the edge of its panel, is wrong.',
          `· In the reference the rule takes up about ${pct(rule.w)}% of its panel's width and ${pct(rule.h)}% of its height; the crest about ${pct(crest.w)}% of its width and ${pct(crest.h)}% of its height. Keep those sizes and keep each exactly centred.`
        ]
      : [
          '· The game lays these pieces INSIDE the borders of its own buttons, cards and windows, and mirrors the corner and the scroll for the other corners and the other end. So the piece is drawn exactly one way, as the reference has it, and is never drawn as a pair or a full frame.',
          '· A corner bracket keeps its two arms running to the left and top edges of its drawing, exactly as the reference does: an arm that stops short, or a bracket drawn in another corner, cannot be mirrored into place.'
        ]),
    ...(pair ? ['· Both pieces are exactly left-right symmetric.'] : []),
    '',
    'WHAT EACH PANEL IS:',
    ...panelList(s, 'main'),
    '',
    'COLOUR — warm gold: a bright lit side (about #ffe978), the base (about #ffc526) and a deeper shade (about #f09410) on the shadow side, with a charcoal-violet outline. Take the HUE, not the flatness. The gold must stay readable on blue, green, red and brown fills.',
    '',
    'THE VIEW — flat and front-on, the way the reference shows it. No three-quarter view, no perspective, no foreshortening.',
    '',
    `ONE HAND — all ${s.cells.filter(c => c).length} are painted by the same artist in the same sitting: the same line weight, the same two-step shading, the same light from the upper left. They are one set of fittings and must look like one.`,
    '',
    FINISH,
    '',
    STYLE_PART,
    NOTATION,
    '',
    READABLE_SMALL.replace('READABLE AT 24 PIXELS — each of these is shown between 24 and 40 pixels wide', 'READABLE AT 16 PIXELS — each of these is shown between 16 and 40 pixels wide'),
    '',
    ...(pair ? wideSizeClause(s, 'ornament') : sizeClause(s, fits)),
    '',
    BACKGROUND,
    '',
    GLOW,
    '',
    SEE_THROUGH,
    '',
    ...checks(s, [
      '· Each panel holds exactly one ornament, in the reference orientation, and nothing sits around or behind it.',
      pair ? '· The rule is entirely in panel 1 and the crest entirely in panel 2; both are exactly left-right symmetric.' : '· The two corner pieces keep their arms on the left and top.',
      '· Every piece is warm gold with a lit side and a shadow side: not one of them is a single flat colour.'
    ]),
    '',
    output(width, height)
  ].join('\n')
}

/** One rank frame of the health bars: a wide, low, symmetric piece of metalwork round an EMPTY slot. */
const barFramePrompt = (s: ArtSet, fits?: Fits): string => {
  const { width, height } = sheetSize(s)
  const st = s.strip!
  const rank = s.cells[0]!.id.slice(10)
  return [
    heading(s.title, s.stem, 'images/ui'),
    '',
    'WHAT COMES BACK IS ONE IMAGE WITH ONE VERY WIDE, LOW OBJECT IN IT.',
    `One ${shapeWord(width, height)} image, ${width} x ${height} pixels (${ratio(width, height)}), holding exactly ONE painted frame, laid out as the attached reference lays it out: a long horizontal strip across the middle of the canvas, with flat magenta above it and below it.`,
    '· ONE object. Not a sheet, not a set, not three frames, no second copy, no preview, no mock-up. A canvas of any other shape is wrong.',
    '· Do NOT draw any border, box, guide or number around the canvas.',
    ...attached(s),
    '',
    `THIS IS THE ${rank.toUpperCase()} HEALTH-BAR FRAME OF A MEDIEVAL LOW-FANTASY INTERFACE — A VERY WIDE, LOW PIECE OF METALWORK, NOT A PICTURE. It is one of a family of three (silver elite, gold champion, gold-and-violet boss) painted by the same artist.`,
    `· The frame is a STRIP exactly FOUR TIMES AS WIDE AS IT IS TALL (4:1), as the reference shows it: ${pct(st.w / panelWidth(s))}% of the canvas's width and ${pct(st.h / panelHeight(s))}% of its height, centred, with a lane of magenta (about ${pct(st.y / panelHeight(s))}% of the canvas's height) above and below it and a thin margin of magenta left and right. It is BIG: it runs almost from one side of the canvas to the other. Do not make it smaller, do not make it taller, do not make it square, do not rotate it.`,
    '· THE SLOT. In the middle of the strip is a LONG, LOW, ROUNDED SLOT, TWELVE TIMES AS WIDE AS IT IS TALL (12:1): three quarters (75%) of the strip\'s length and only a quarter (25%) of its height, exactly centred. It is EMPTY: a plain, flat, very dark violet-black fill with a thin dark outline, no liquid, no bar, no gauge, no text, no pattern. The game puts a live bar in it, so it must stay plain and keep exactly this size and place. A slot that is shorter, taller, rounder or smaller than the reference is wrong.',
    '· NOTHING OVERLAPS THE SLOT. Only the strip\'s own metal rim touches it. Wings, gems, scroll finials, horns, crowns and crests all sit OUTSIDE it: wings, gems and scroll finials only in the two END CAPS (the left and right eighth of the strip, beside the slot\'s ends), and a crown, crest or stone only over the very middle of the TOP edge (with its upside-down twin under the BOTTOM edge), in the middle 30% of the strip\'s length. The strip has three bands of height: 37.5% above the slot, 25% the slot, 37.5% under it.',
    '· THE LONG STRETCHES ARE PLAIN. The game stretches the metal between the end caps and the middle ornament to fit bars of different lengths, so on each side of the slot, between the cap and the middle 30%, the rim is only smooth, evenly lit metal band: an engraved line or a row of small rivets that looks the same all the way along is fine, but no gem, figure, scroll or any one-off detail there.',
    '· KEEP THE ORNAMENTS IN SCALE. A wing is small: at most one and a half times as tall as the slot (about 38% of the strip\'s height) and no wider than the end cap. A crown or crest is at most as tall as the band above the slot (37% of the strip). A wing that towers over the slot, or a crest that hangs down into it, is wrong.',
    '· Hammered metal with gems, wings, horns and crowns, like the fittings on ceremonial plate armour: chunky, pointed, rich, glinting. Paint it richer than the reference drawing, with more feathers, facets, rivets and engraving, as long as the silhouette, the sizes, the slot and the symmetry stay. Spectacular, but sharp: crisp edges and clean hard-edged shading, no blur, no soft glow, no noise.',
    '· Paint ONLY what the reference shows, in the same place and at the same size. No ground, shadow, table, card, scene or background behind it.',
    '· The frame is exactly LEFT-RIGHT symmetric, and what is over the slot is repeated, upside down, under it. It reaches all four edges of its strip (left and right at the end caps, top and bottom at the crown, crest or stones), as the reference does, and not one pixel beyond.',
    '',
    'WHAT IT IS:',
    ...panelList(s, 'main'),
    '',
    'COLOUR — the frame keeps the metal and the gem colour the reference gives it, with a bright lit side, a base and a deeper shade, and a charcoal-violet outline. Horns, where there are any, are pale bone. The metal must stay readable against dark red, green and blue bar fills.',
    '',
    'THE VIEW — flat and front-on, exactly as the reference shows it. No three-quarter view, no perspective.',
    '',
    FINISH,
    '',
    STYLE_PART,
    NOTATION,
    '',
    ...wideSizeClause(s, 'frame'),
    '',
    BACKGROUND,
    '',
    GLOW,
    '',
    SEE_THROUGH,
    '',
    'BEFORE YOU CALL IT FINISHED, count and check:',
    `· The canvas is ${shapeWord(width, height)}, ${ratio(width, height)}, with exactly one frame in it, four times as wide as tall, with an empty dark slot (12:1) in its middle.`,
    '· Nothing overlaps the slot; every wing is at most one and a half slot-heights tall; crown and crest are mirrored under the strip; the rim between the caps and the middle is plain.',
    '· The frame is symmetric left to right, and the slot is the size and place the reference gives it.',
    '· The frame does not touch the canvas edge.',
    '· No line of any kind, in any shade, runs round the canvas: the ground is one flat field.',
    '· Every pixel that is not the object is flat, vivid #FF00FF — hold it against a pure magenta swatch, not against your memory of one.',
    '',
    output(width, height)
  ].join('\n')
}

const brandPrompt = (s: ArtSet, fits?: Fits): string => {
  const c = s.cells[0]
  if (!c) throw new Error(`artSheet: ${s.stem} has no panel`)
  const e = extent(s, fits)
  const mascot = c.id === 'mascot'
  return [
    heading(s.title, s.stem, c.target),
    '',
    mascot ? 'WHAT COMES BACK IS ONE CHARACTER, FULL FIGURE, ON A FLAT MAGENTA GROUND.' : 'WHAT COMES BACK IS ONE BADGE ON A FLAT MAGENTA GROUND.',
    'One square image holding one subject, at the size and in the spot the attached layout reference shows it.',
    ...(mascot
      ? [
          '',
          `ATTACHED IMAGES — there are ${(s.styleRefs?.length ?? 0) + 1}.`,
          `· The first ${s.styleRefs?.length ?? 0} are painted portraits of THIS SAME HERO from the game. Copy his face from them exactly: the same face shape, the same eyes and brows, the same short tousled brown hair, the same skin, the same age. He must be recognisably the same person.`,
          '· The LAST image is the LAYOUT reference: his pose, his size and his place. Wherever this text says "the reference", it means that last image. Its flat shapes are notation; take only the pose from it.'
        ]
      : []),
    '',
    `WHAT IT IS: ${c.blurb}. NOTHING else: no ground, no shadow, no scenery, no frame or card behind it.`,
    ...(mascot
      ? ['', 'THE POSE — dynamic and friendly, the game\'s mascot on its loading screen: a little lean, weight on one leg, sword up, a wave, a grin that invites the player in. Facing the viewer (a slight three-quarter turn of the body is fine, the face looks at us).']
      : ['', 'NO LETTERS — not one letter, word, number or rune anywhere on it, not even the game\'s name: the title is set beside it by the game. A badge with lettering on it is the wrong answer.']),
    '',
    'APPEAL — this is the face of the game on its splash, on store pages and on a phone\'s home screen. Make it the most polished thing in the set: crisp, confident, bright and immediately likeable.',
    '',
    FINISH,
    '',
    STYLE_PART,
    '',
    'SIZE AND PLACE — measure against the image, not against a guess.',
    `· In the reference the subject takes about ${pct(e.w)}% of the image's width and ${pct(e.h)}% of its height, centred, with a clear magenta margin on all four sides. Keep it there.`,
    `· It must still read as a small square at 32 pixels${mascot ? '' : ' (it becomes the game\'s app icon and favicon)'}: a bold silhouette and two or three big areas of colour.`,
    '',
    BACKGROUND,
    '',
    GLOW,
    '',
    'BEFORE YOU CALL IT FINISHED, check:',
    `· There is exactly one ${mascot ? 'character' : 'badge'}, and it does not reach the edge of the image.`,
    ...(mascot ? ['· His face is the face in the attached portraits.'] : ['· There is not one letter, word or number anywhere in the image.']),
    '· Every pixel that is not the subject is flat, vivid #FF00FF.',
    '',
    'OUTPUT: one square image (1:1), 1024 x 1024 pixels or larger. If your tool has an aspect-ratio control, set it to 1:1. PNG. No labels, captions, numbers or watermarks.'
  ].join('\n')
}

/**
 * The painted title (roadmap #76): a cartoon wordmark, the letters part of the
 * painting. Spelling is the one thing that cannot be fixed afterwards, so it
 * is spelled out letter by letter, and checked before anything ships.
 */
const titlePrompt = (s: ArtSet, fits?: Fits): string => {
  const c = s.cells[0]
  if (!c) throw new Error(`artSheet: ${s.stem} has no panel`)
  const e = extent(s, fits)
  return [
    heading(s.title, s.stem, c.target),
    '',
    'WHAT COMES BACK IS ONE GAME LOGO ON A FLAT MAGENTA GROUND: the title of a cute fantasy action game for 10 to 15 year olds, painted as a cartoon wordmark.',
    'One square image holding the logo, at the size and in the spot the attached layout reference shows it.',
    '',
    `ATTACHED IMAGES — there are ${(s.styleRefs?.length ?? 0) + 1}.`,
    ...(c.id === 'wordmark'
      ? [
          '· The FIRST is the chosen DESIGN: keep it — the shield, the sword, the glowing crescent staff, their colours and how they sit. Repaint it, cleaner and crisper; do not redesign it. The shield stays plain blue with its gold rim (no extra trim or pattern). The sword is ONE sword: one blade, ONE gold crossguard just above its handle, its handle and pommel at the lower left — never a second guard on the blade.',
          '· The SECOND is the chosen LETTERING, cut out on its own: replace the word in the first image with THIS word, copied exactly — its round, puffy, soft letter shapes, its smooth gradient from white at the top to light sky blue at the bottom, its glossy shine and its thick navy outline. The word in the first image (flatter letters with a hard blue band) is the WRONG lettering and must not survive. Any weapon bits showing between its letters are not part of it.'
        ]
      : [`· The first ${s.styleRefs?.length ?? 0} are finished paintings from this same game (its badge and its hero). Take the FINISH from them: the outline weight, the hard-edged cel shading, the bright saturated colour, the glossy highlights. They are not part of the logo: neither the badge nor the hero appears in it.`]),
    '· The LAST image is the LAYOUT reference: where the letters and the shapes behind them go, and how big. Wherever this text says "the reference", it means that last image. Its letters are set in a plain placeholder typeface — notation for WHICH letters go WHERE, never a typeface to copy.',
    '',
    'THE LETTERS — spell them exactly. This is the part that cannot be wrong.',
    '· The game is called BATTLECROSS: ONE word, eleven letters, B A T T L E C R O S S (two T after the A, two S at the end).',
    '· ONE line. No space anywhere in it, no line break, no gap that splits it into two words: it must never read as "Battle Cross".',
    '· Nothing else is written anywhere: no other word, letter, number, slogan, subtitle, trademark sign or signature.',
    '· Every letter is clearly that letter at a glance: no letter merged into a shape, hidden behind the swords, or turned into a picture.',
    '',
    `WHAT IT IS: ${c.blurb}.`,
    '',
    'THE LETTERING — a hand-drawn cartoon title, the kind on the box of a top mobile game: fat, rounded and playful, white with a thick dark navy outline and a sky-blue shade on the lower half of every letter, a glossy highlight on top, with a little bounce (letters lean and sit slightly off the line, never stiff), heavy and readable. NOT a computer font, not thin, not serif, not a medieval blackletter.',
    '',
    'THE STAFF — a mage\'s staff worth looking at: ornate, glowing and magical (a big shining crystal, gold work, sparkles). A plain wooden stick or a monk\'s staff is the wrong answer.',
    '',
    'APPEAL — this is the face of the game on its splash, on store pages and on a thumbnail among forty others. Make it the most polished thing in the set: crisp, bold, bright and fun.',
    '',
    FINISH,
    '',
    STYLE_PART,
    '',
    'SIZE AND PLACE — measure against the image, not against a guess.',
    `· In the reference the logo takes about ${pct(e.w)}% of the image's width and ${pct(e.h)}% of its height, centred, with a clear magenta margin on all four sides. Keep it there.`,
    '· It must still read at 300 pixels wide, on a store tile: big letters, a bold outline, two or three big areas of colour.',
    '',
    BACKGROUND,
    '',
    GLOW,
    '',
    'BEFORE YOU CALL IT FINISHED, check:',
    '· Read the letters back, one by one: B-A-T-T-L-E-C-R-O-S-S, on one line with no gap. If any letter is missing, doubled, swapped or another letter, or the word is split in two, start again.',
    '· There is exactly one logo, and it does not reach the edge of the image.',
    '· Every pixel that is not the logo is flat, vivid #FF00FF.',
    '',
    'OUTPUT: one square image (1:1), 1024 x 1024 pixels or larger. If your tool has an aspect-ratio control, set it to 1:1. PNG. No labels, captions, numbers or watermarks.'
  ].join('\n')
}

const singlePrompt = (s: ArtSet, fits?: Fits): string => {
  const c = s.cells[0]
  if (!c) throw new Error(`artSheet: ${s.stem} has no panel`)
  const e = extent(s, fits)
  return [
    heading(s.title, s.stem, c.target),
    '',
    'WHAT COMES BACK IS ONE OBJECT ON A FLAT MAGENTA GROUND.',
    'One square image holding one object, at the size and in the spot the attached reference shows it.',
    '· ONE object. Not a pile, not a row, not a scene.',
    '',
    `WHAT IT IS: ${c.blurb}. NOTHING else: no hand, no sparkle, no ground, no shadow.`,
    '',
    'COLOUR — the colours the reference shows. Take the HUES from it, not the flatness.',
    '',
    'THE VIEW — flat and front-on, the way the reference shows it. No tilt, no perspective, no edge-on thickness.',
    '',
    STYLE_PART,
    '',
    READABLE,
    '',
    'SIZE AND PLACE — measure against the image, not against a guess.',
    `· In the reference the object is about ${pct(e.w)}% of the image's width and ${pct(e.h)}% of its height, centred, with a clear magenta margin on all four sides. Keep it there.`,
    '· In the game it is shown smaller still, at the size of a single letter: the simplest version of itself.',
    '',
    BACKGROUND,
    '',
    GLOW,
    '',
    'BEFORE YOU CALL IT FINISHED, check:',
    '· There is exactly one object, and it does not reach the edge of the image.',
    '· Every pixel that is not the object is flat, vivid #FF00FF.',
    '',
    'OUTPUT: one square image (1:1), 1024 x 1024 pixels or larger. If your tool has an aspect-ratio control, set it to 1:1. PNG. No labels, captions, numbers or watermarks.'
  ].join('\n')
}

/**
 * A big screen's backdrop: a still life the interface is laid over. It is
 * shown `cover`, so its sides are cropped on a narrow screen and its middle is
 * always under panels and lettering: the prompt keeps the objects out at the
 * sides and the middle one calm surface.
 */
const screenPrompt = (a: ArtScenery): string => {
  const sc = a.screen!
  return [
    heading(a.title, a.stem, a.target),
    '',
    'WHAT COMES BACK IS ONE FULL-BLEED ILLUSTRATED BACKDROP FOR A GAME SCREEN: A STILL LIFE WITH NO PEOPLE AND NO LETTERING.',
    `One ${shapeWord(a.width, a.height)} image, ${a.width} x ${a.height} pixels (${ratio(a.width, a.height)}), painted edge to edge.`,
    '',
    'IT FILLS THE IMAGE, edge to edge, corner to corner. There is NO background behind it and NO magenta anywhere in this one: it is itself the backdrop the screen is drawn on top of. No outer frame of your own, no vignette, no card, no matting, no rounded corners, no letterboxing.',
    '',
    `WHAT IT IS: ${sc.what} Repaint the attached reference: every object stays where the reference has it, at its size.`,
    `· LEFT: ${sc.left}`,
    `· RIGHT: ${sc.right}`,
    `· MIDDLE: ${sc.middle}`,
    '',
    'BUILD EVERY OBJECT RIGHT, even where the reference is crude. The reference is a LAYOUT drawn from flat shapes; it fixes where things stand and how big they are, not how they are built. Paint each object as the real, solid thing it is, with volume, light and a shadow: a pot\'s rim is a round rolled ring seen from slightly above, never a flat bar across it; a fire is layered tongues of flame, never one cut-out shape; mortar joints and brick courses stay inside the masonry and follow its curve, never a line running past an arch\'s edge; a tool\'s handle runs into its head. Never copy a flat rectangle or a stray line of the reference as if it were part of the object.',
    '',
    'THE CALM MIDDLE — read this twice. The game lays its interface over the middle of this picture: panels, buttons and white lettering with a dark outline. The middle 44% of the width (from 28% to 72% across) is ALWAYS covered, and on a phone held upright it is all that is seen. Keep that band one quiet, even surface: no objects, no strong pattern, no bright spot, no dark hole, nothing that draws the eye. Every object lives in the outer 28% at each side, and nothing important sits in the top 12% (a bar of buttons covers it).',
    '',
    'WHAT IT IS NOT: no people, no hands, no animals, no faces, no text, no letters, no numbers, no runes, no signs, no labels, no buttons, no frames or panels of an interface, no icons. Nothing that could be mistaken for something the player can tap.',
    '',
    'COLOUR — the reference\'s own, object by object. Take the HUES from it, not the flatness.',
    '',
    'THE VIEW — as the reference: straight on, flat, the objects as simple upright shapes. No perspective that tilts the surface away, no depth blur.',
    '',
    STYLE_BACKDROP,
    '',
    'BEFORE YOU CALL IT FINISHED, check:',
    '· The picture reaches all four edges of the image; there is no magenta and no added border.',
    '· Laid over the reference, every object is where the reference has it.',
    '· The middle band is calm and even, with not one object in it, and there is not one letter anywhere.',
    '',
    `OUTPUT: one image, ${a.width} x ${a.height} pixels (${ratio(a.width, a.height)}, ${shapeWord(a.width, a.height)}). If your tool has an aspect-ratio control, set it to ${ratio(a.width, a.height)}. PNG. No labels, captions, numbers or watermarks.`
  ].join('\n')
}

/** The map's regions, as the plate draws them: shared by the whole map and its quarters. */
const MAP_REGIONS: readonly string[] = [
  '· Sea along the left and the bottom edge and in the lower right corner: bright turquoise, a paler band of shallows hugging the coast, small white wave squiggles, a few rocks, a small wreck on the rocks of the left shore, a little sand island in the lower left corner and one at the right edge.',
  '· Lower left: bright green meadow with soft hills, tufts, flowers, lone round trees and a few sheep.',
  '· Left: olive-yellow hills dotted with grey rocks; a short river above them runs to the left shore.',
  '· Upper left: tan highlands crowded with brown, snow-capped mountains and dark pines.',
  '· Middle: a wood of round lollipop trees, a few in pink blossom or autumn orange; a blue river runs down its left side into the bay, with a plank bridge where a road crosses it; a ring of standing stones to the left of the wood.',
  '· Above the middle: an ashen grey-violet waste with cracks of glowing lava, cinder rocks, dead trees, and a stream of lava running into a small pool.',
  '· Top middle: snowfields with pale blue peaks, snow-tipped pines, drifts and frozen ponds; a river leaves them toward the lake, under a second plank bridge.',
  '· Lower middle to right: golden farmland, a patchwork of striped fields in wheat, green and brown, with hay stooks and hedge trees.',
  '· Right of centre: a pale green marsh of reeds around a turquoise lake with lily pads; a river runs from the lake to the sea.',
  '· Upper right: a violet land of pale crystal spikes and dark pools; beyond it, in the top right corner, a dark crimson land of black peaks with burning tips, thorn spikes and dead trees.',
  '· Right edge, under those: a jagged black tear in the land with a glowing hot-pink rim, running off the edge of the image.'
]

/** Which of a quarter's edges are the map's own edges, and which cut through its middle. */
const partEdges = (p: MapPart, sub?: MapPart): { outer: string; inner: string } => {
  const r = mapTileRect(p, sub)
  const outer: string[] = []
  const inner: string[] = []
  const side = (edge: string, isOuter: boolean): void => { (isOuter ? outer : inner).push(edge) }
  side('top', r.y < 1e-6)
  side('bottom', r.y + r.h > 1 - 1e-6)
  side('left', r.x < 1e-6)
  side('right', r.x + r.w > 1 - 1e-6)
  const words = (l: string[]): string => l.join(' and ')
  return { outer: words(outer), inner: words(inner) }
}

const mapPrompt = (a: ArtScenery): string => {
  const p = a.part
  const sub = a.sub
  const sites = MAP.length
  const edges = p ? partEdges(p, sub) : null
  // What one painting is: a quarter, or a piece of one.
  const tile = sub ? 'piece' : 'quarter'
  const where = p ? (sub ? `the ${PART_NAME[sub.name]} piece of the ${PART_NAME[p.name]} quarter` : `the ${PART_NAME[p.name]} quarter`) : ''
  return [
    heading(a.title, a.stem, a.target),
    '',
    p
      ? `WHAT COMES BACK IS ${where.toUpperCase()} OF AN ILLUSTRATED MAP OF A FANTASY REALM, ENLARGED: ITS TERRAIN ONLY, WITH NO BUILDINGS AND NO LETTERING.`
      : 'WHAT COMES BACK IS ONE FULL-BLEED ILLUSTRATED MAP OF A FANTASY REALM: ITS TERRAIN ONLY, WITH NO BUILDINGS AND NO LETTERING.',
    `One ${shapeWord(a.width, a.height)} image, ${a.width} x ${a.height} pixels (${ratio(a.width, a.height)}), painted edge to edge.`,
    '',
    'ATTACHED IMAGES — there are 3, and they do two different jobs.',
    p
      ? `· The FIRST is THIS ${tile.toUpperCase()}, already painted,` + ' but enlarged and blurry: repaint it SHARP, with crisp outlines and fine detail, keeping every shape, colour and position it has. It is not to be redrawn, rearranged or zoomed out: the same picture, only sharp. The SECOND is a sheet of the game\'s item icons: only its hand (thick charcoal-violet outlines, hard two-step cel shading, small white glints, chunky rounded forms). Nothing of its CONTENT (no swords, no icons, no magenta) goes on the map.'
      : '· The FIRST TWO are finished paintings from this same game: its item icons and its interface icons. Take from them ONLY the HAND: the thick charcoal-violet outline round every shape, the hard two-step cel shading, the small white glints, the saturated candy colours and the chunky, rounded, toy-like forms. Every mountain, tree, hill, rock, wave and bridge on the map is painted as if it were one more icon from those sheets. Nothing of their CONTENT (no swords, no icons, no panels, no magenta) goes on the map.',
    p
      ? `· The LAST is the layout reference: ${where} of the map's plan, enlarged to fill the image. Paint EXACTLY what it shows, at its scale: every coast, region, river, bridge, road and clearing where the reference has it.`
      : '· The LAST is the layout reference: the map\'s plan. Paint EXACTLY what it shows, at its scale: every coast, region, river, bridge, road and clearing where the reference has it.',
    '',
    ...(p
      ? [
          `Four such ${tile}s are painted and joined into one big map, each overlapping its neighbours by a wide strip, so they must meet without a visible join. ${edges!.outer ? `The ${edges!.outer} edges are the edges of the whole map.` : 'None of its edges is an edge of the whole map.'} The ${edges!.inner} edges cut straight through the middle of the land: the terrain simply runs on past them, cut off mid-tree and mid-field. No coast, no frame, no darkening, no fade and no empty margin along them.`,
          'Because it is enlarged, give every tree, mountain, wave and field MORE crisp detail than in the first image, at the SAME size against the roads and clearings — not more of them, and not smaller ones.',
          ''
        ]
      : []),
    `IT FILLS THE IMAGE, edge to edge, corner to corner. There is NO background behind it and NO magenta anywhere in this one: it is itself the sheet the map screen is drawn on top of. No frame, no border, no vignette, no card, no matting, no rounded corners, no letterboxing, no curled or torn paper edge (the game draws the paper\'s edge itself).`,
    '',
    p
      ? 'WHAT IT IS: part of the terrain of a hand-drawn storybook map, drawn the way such maps are: the land flat from above, and what stands on it (mountains, trees, hills) as small upright pictures. Repaint the LAST attached image. The game lays its own drawings over the picture by position. The whole map, for orientation (this quarter shows only some of it: paint only what the reference shows):'
      : 'WHAT IT IS: the terrain of a hand-drawn storybook map, drawn the way such maps are: the land flat from above, and what stands on it (mountains, trees, hills) as small upright pictures. Repaint the attached reference. Every coast, region, river, bridge, road and clearing stays exactly where the reference has it: the game lays its own drawings over the picture by position. In the reference:',
    ...MAP_REGIONS,
    p
      ? '· Pale dirt roads wind between bare, flat, oval clearings, each with a darker lip along its lower edge. Keep every road and every clearing the reference shows, at its place and its size (one cut by the edge stays cut), and keep the clearings EMPTY.'
      : `· Pale dirt roads wind between ${sites} bare, flat, oval clearings, each with a darker lip along its lower edge. Keep every road and every clearing, at its place and its size, and keep the clearings EMPTY.`,
    '',
    `WHAT IT IS NOT — read this twice. The game draws every landmark, every place marker and every name OVER this picture, on the ${p ? '' : `${sites} `}clearings, and they change as the player travels: a place is hidden under cloud, then opens, then is marked as cleared. So the clearings stay bare ground, and NOTHING painted anywhere may be a building or a sign: no towns, no houses, no castles, no towers, no temples, no tents, no camps, no windmills, no lighthouses, no ships under sail, no people, no monsters, no flags, no banners, no crosses, no compass rose, no title ribbon, no clouds, no text, no letters, no numbers. A painted town would sit beside the real one and read as a second, wrong place.`,
    '· Do not add regions, roads, rivers or clearings the reference does not have, and do not join, move or drop any it has.',
    'EVERY REGION KEEPS ITS OWN OUTLINE — the mistake to avoid above all. The mountains stand ONLY inside the mountain regions the reference marks, and no bigger and no more of them than it shows: a mountain range never spills over the green land, the fields, the forest, the coast, a road or a clearing, and never grows to cover a larger share of the map than its region does in the reference. The same holds for forest, hills, ice, lava and swamp: each fills its own region and stops at its edge. Where the reference shows open grassland, it stays open grassland.',
    '· Keep it bright and even: small landmarks and paper name tags sit on every part of it and must stay readable. No region darker or busier than the reference shows it.',
    '',
    p
      ? 'COLOUR — the first image\'s own, pixel for pixel in hue (so the four quarters match where they meet).'
      : 'COLOUR — the layout reference\'s own, region by region (so the four quarters match where they meet), in the saturation of the first two images. Take the HUES from the reference, not its flatness.',
    '',
    MAP_WATER,
    ...(p ? ['', sub ? MAP_PART_STYLE.replace(/quarter/g, 'piece').replace(/QUARTER/g, 'PIECE') : MAP_PART_STYLE] : []),
    '',
    'THE VIEW — the map convention the reference uses: the ground from straight above, each mountain, tree and hill as a small upright picture on it. No horizon, no perspective, no tilt of the sheet.',
    '',
    STYLE_BACKDROP,
    '',
    'BEFORE YOU CALL IT FINISHED, check:',
    '· The picture reaches all four edges of the image; there is no magenta and no border.',
    `· Laid over the ${p ? 'last attached image' : 'reference'}, every coast, river, bridge, road and clearing is where it has it.`,
    '· Every river, lake and sea is saturated blue and unbroken, where the reference has it; water is crossed only at the reference\'s bridges.',
    ...(p ? [`· Held next to the first attached image, this ${tile} has its colours, light and scale: cut from it, it would fit back in unseen.`] : []),
    '· Each region\'s outline matches the reference: no mountains, trees or hills outside their own region, and the mountain regions are no larger than the reference makes them.',
    '· Held next to the first two attached images, the map looks painted by the same hand: the same outline weight, the same two-step shading, the same glints. Flat, outline-thin clip-art stickers are wrong.',
    `· The ${p ? '' : `${sites} `}clearings are empty, and there is not one building, figure, symbol or letter anywhere in it.`,
    ...(p ? [`· Along the ${edges!.inner} edges the land runs straight on, as if the picture were cut from a bigger one.`] : []),
    '',
    `OUTPUT: one image, ${a.width} x ${a.height} pixels (${ratio(a.width, a.height)}, ${shapeWord(a.width, a.height)}). If your tool has an aspect-ratio control, set it to ${ratio(a.width, a.height)}. PNG. No labels, captions, numbers or watermarks.`
  ].join('\n')
}

const groundPrompt = (a: ArtScenery): string => [
  heading(a.title, a.stem, a.target),
  '',
  'WHAT COMES BACK IS ONE SEAMLESS, TILEABLE, GREYSCALE TEXTURE.',
  `One square image, ${a.width} x ${a.height} pixels (1:1), painted edge to edge.`,
  '',
  'IT FILLS THE IMAGE, edge to edge, corner to corner. There is NO background behind it and NO magenta anywhere in this one. No frame, no border, no vignette, no darker corners.',
  '',
  'WHAT IT IS: a hand-painted detail pattern for open ground, seen straight down: large rounded blotches a little lighter and a little darker than the base, small scattered speckles, and a few short tufts of two or three strokes. The game multiplies it over each land\'s own colour, so it carries light and dark only.',
  '· Flat steps only: each blotch is ONE flat grey with a clean, hand-cut edge, like cut paper. No airbrush, no smooth gradients, no photographic texture, no noise.',
  '',
  'COLOUR — NONE. Pure greyscale: no hue at all, no tint, no warm or cool cast.',
  '· Very light overall: the base is near white (about 90% brightness) and the darkest mark is a pale grey (no darker than about 65%). No black, no dark outline, no ink line.',
  '· Even all over: no part of the image is noticeably darker or busier than another, or the repeat will show as a grid of patches.',
  '',
  'IT MUST TILE. The left edge continues into the right edge and the top into the bottom with no seam: a blotch that leaves on one side comes back in on the other. The reference shows the pattern repeated twice across and twice down; paint ONE pattern that repeats the same way.',
  '',
  'THE VIEW — straight down, flat. No horizon, no perspective, no cast shadows with a direction.',
  '',
  STYLE_GREY,
  '',
  'BEFORE YOU CALL IT FINISHED, check:',
  '· There is no colour anywhere: it is greys only, and almost white on average.',
  '· Put two copies side by side and one above the other: no line shows where they meet.',
  '· Nothing in it is an object: no stones with outlines, no flowers, no footprints, no paths.',
  '',
  'OUTPUT: one square image (1:1), 1024 x 1024 pixels or larger. If your tool has an aspect-ratio control, set it to 1:1. PNG. No labels, captions, numbers or watermarks.'
].join('\n')

const pc = (v: number): string => `${Math.round(v * 100)}%`

/**
 * A store cover: the one prompt in the project that keeps its own ground (it
 * IS the floor, the light and the shadow out to its edges) and the one built
 * to sell. Every clause is a property a 250 px tile keeps for a fifth of a
 * second in a grid of forty games (`store-art/README.md` has the evidence).
 */
const coverPrompt = (a: ArtCover): string => {
  const s = a.scene
  const named = s.figures.filter(fig => fig.portrait)
  const dragon = s.id === 'dragon' ? [`· ${VOID_DRAGON}. It fills the middle and top of the picture behind him: the purple shapes in the reference are its head, body and wings.`] : []
  return [
    heading(a.title, a.stem, a.target),
    '',
    'WHAT COMES BACK IS ONE FULL-BLEED ILLUSTRATED COVER IMAGE FOR A GAME STORE PAGE: A SINGLE DRAMATIC MOMENT, PAINTED EDGE TO EDGE, WITH NO TEXT OF ANY KIND.',
    `One ${shapeWord(a.width, a.height)} image, ${a.width} x ${a.height} pixels (${ratio(a.width, a.height)}).`,
    '',
    'WHAT IT IS NOT: no title, no logo, no lettering, no numbers, no speech bubbles, no buttons, no health bars, no interface, no border, no frame, no watermark. The game\'s name is added later, by the store and by us; painted text would collide with it.',
    '',
    `THE HOOK: ${s.hook}`,
    `WHERE: ${s.where}.`,
    `THE MOMENT: ${s.moment}.`,
    '',
    'WHO IS IN IT — exactly these, nobody else:',
    ...s.figures.map(fig => `· ${fig.says}.`),
    ...dragon,
    '',
    'READ THE ATTACHED IMAGES:',
    ...(s.from ? [`· THE FIRST ATTACHED IMAGE IS THE FINISHED 16:9 COVER OF THIS SAME MOMENT. Paint it again for a ${shapeWord(a.width, a.height)} frame: the same characters, the same moment, the same expressions, light and colours, rearranged to fill this shape as the layout shows. Not a crop of it, not stretched, not a wider view with empty space: every figure is as big in the frame as the layout has it.`] : []),
    `· The finished paintings attached first show what the characters look like and what "painted" means in this game: ${named.map(fig => fig.portrait).join(', ')}${s.refs.some(r => r.includes('mascot')) ? ', and the full-figure hero (the mascot) for his body, clothes and proportions' : ''}. Keep their faces, colours and costumes exactly; give them the pose and expression written above, not the one in the portrait.`,
    '· The LAST image is the layout: a flat stand-in for this cover. Take from it WHERE each figure, effect and prop is and HOW BIG; the round heads with painted faces are where those faces go. Take nothing else from it — it is stiff, evenly lit and has no atmosphere, and fixing that is the job.',
    '',
    'WHAT MAKES IT GET CLICKED — each one is a check, not a mood:',
    '· One subject, enormous: the hero and the action fill at least half the frame. Faces are BIG and the expression reads from across a room.',
    '· The moment is mid-action, full of motion: a body leaning into it, speed lines, things flying outward.',
    `· Maximum contrast where the eye lands: ${s.contrast}. Those two colours meet there and nowhere else.`,
    '· Everything points at the hero\'s face and the action: bodies lean toward it, light falls on it, debris flies away from it.',
    '· Three planes of depth: something large and cropped by the frame in front, the subject crisp in the middle, a simpler, softer background behind.',
    '· A quiet edge and a bright centre: the background is simpler, darker and less saturated toward the corners.',
    `· THE TOP-LEFT CORNER IS COVERED by the store's own badges, from the left edge to ${pc(CG_BANNER.w)} across and ${pc(CG_BANNER.h)} down: nothing important there, only sky, foliage or background.`,
    `· ${s.logo.x < 0.1 ? 'THE LOWER LEFT' : 'THE BOTTOM BAND'}, from ${pc(s.logo.x)} to ${pc(s.logo.x + s.logo.w)} across and from ${pc(s.logo.y)} down to the bottom, is where the game's logo is laid on later: keep it simple and fairly dark (ground, shadow, a tumbling extra at most), no faces there.`,
    '· Nothing important in the outer twentieth on any side: stores crop.',
    '',
    'COLOUR — bright, saturated and warm on the subject; cooler and calmer behind. The characters\' own colours exactly as in their paintings.',
    '',
    'THE VIEW — a dynamic, slightly low camera close to the action, as on a game box: the figures large, three-quarter views, real depth in the scene. (This picture is not seen from straight above like the game.)',
    '',
    STYLE_BACKDROP.split('\n').filter(l => !l.startsWith('· The attached reference is a flat stand-in') && !l.startsWith('AVOID:') && !l.startsWith('· Light and energy')).join('\n'),
    '· Light and energy are bold painted shapes: a white-hot core, the colour, a darker edge. A soft glow around a light source and a little atmosphere in the distance are allowed in this picture, never over the faces.',
    '· This picture HAS its own ground, light and shadows, out to all four edges: cast shadows under the figures, rim light, atmosphere and depth. It is a finished illustration, not a cut-out on a background.',
    'AVOID: realism, pixel art, thin technical line, muddy or grey colour, a busy background that competes with the subject, small faces, any text.',
    '',
    'BEFORE YOU CALL IT FINISHED, check:',
    '· There is not one letter, number or logo anywhere in the picture.',
    `· Shrink it to 250 pixels wide: the hero's face and what is happening still read in a glance.`,
    '· The top-left corner and the lower left hold nothing important.',
    '· Everybody in it is one of the characters listed above, in their own colours.',
    '',
    `OUTPUT: one image, ${a.width} x ${a.height} pixels (${ratio(a.width, a.height)}, ${shapeWord(a.width, a.height)}). If your tool has an aspect-ratio control, set it to ${ratio(a.width, a.height)}. PNG. No labels, captions, numbers or watermarks.`
  ].join('\n')
}

/**
 * What "painted" means for a landmark. The reference is a handful of flat
 * vector shapes (a roof is one triangle, a wall one rectangle), and the style
 * block's flat-fill line is all a faceless building finds to hold on to, so
 * the build of each part is spelled out, and both wrong answers are named:
 * the flat trace and the glossy toy render.
 */
export const LANDMARK_FINISH = [
  'BUILT, GRAND AND PAINTED, NOT TRACED — this is what the sheet is judged on.',
  '· The reference is a crude layout made of flat shapes: it fixes WHAT stands in each panel, its footprint and its foot line — never how it is built or how plain it is. Build every part properly, as the solid thing it is: a roof has a ridge, overhanging eaves and rows of tiles or slates; a stone wall has courses of rounded blocks and a walkway along its top; a round tower has a curved shadow side; timber shows its planks and grain; rock is chunky and faceted; water has ripples and a white glint; a window glows warm with a frame and a sill.',
  '· Make each place CHARMING and a little grand, the jewel of its corner of the map: richer than the reference, with depth and character. Inside the reference\'s footprint you may add small parts that belong to that place — another little house roof peeking over a wall, a second chimney, a balcony, a lantern, window boxes, a gatehouse, a row of crenels, a cobbled lane between houses, a few barrels — never anything outside the footprint, and never something that turns it into another place.',
  '· Chunky and rich at once: a FEW big shapes, each with crisp detail inside it that still reads when the landmark is small — tiles, stones and planks drawn as bold marks, never a fine texture.',
  '· Real volume, in hard cel steps: every shape is lit from the upper left, with a LIT side and a clearly darker SHADOW side meeting along a hard edge (a wall that faces left is light, the wall that faces right is in shadow; a roof\'s two slopes are two different tones), a thin rim light on the shadow side and a few crisp white highlights.',
  '· The wrong answers, both of which came back before: a building painted as flat single-colour shapes with an outline, seen dead from the front like the reference — it looked flat and cheap; and a glossy 3D render (plastic, clay or vinyl-toy look, soft airbrushed gradients). This is a hand-painted 2D fantasy-map landmark in the same hand as the attached finished icons.',
  '· The FOOTPRINT is the reference\'s: about the same width and height in the panel, the same foot line, the same main parts (every tower, roof, door, tree and rock it shows) in the same places. The richness goes inside that footprint.'
].join('\n')

/**
 * The style block for a landmark. The shared one forbids three-quarter views
 * (an icon is flat on), and a map landmark is exactly a three-quarter
 * bird's-eye picture: the pilot, told "from the front and a little above"
 * under that ban, came back as flat elevations. One line differs, so the
 * prompt does not argue with itself.
 */
export const STYLE_LANDMARK = STYLE_PART.replace('AVOID: three-quarter or perspective views, realism,', 'AVOID: a flat front elevation, a strong vanishing-point perspective, realism,')

/** Readable on a map where the player picks places at a glance. */
const LANDMARK_READABLE = [
  'READABLE ON THE MAP — each landmark is shown between about 50 and 150 pixels wide, standing on a busy painted map of meadows, fields, forest, snow and lava.',
  '· It must be recognised as THAT place at a glance: its silhouette and its two or three main colours say which place it is.',
  '· A thick outline holds it apart from the map under it; nothing thinner than the outline survives at 50 pixels.'
].join('\n')

/**
 * The world map's landmarks: one place per panel, standing on its foot line,
 * with no ground plate (the map paints the ground, the game draws the ring,
 * the shadow and the name). The burned towns go out with their finished
 * selves attached, so what burns is the same town.
 */
const landmarkPrompt = (s: ArtSet, fits?: Fits): string => {
  const { width, height } = sheetSize(s)
  const n = s.cells.filter(c => c).length
  const ruins = s.cells.some(c => c?.id.endsWith('-ruined'))
  const refs = s.styleRefs?.length ?? 0
  return [
    heading(s.title, s.stem, 'images/landmarks/'),
    '',
    ...comesBack(s, 'map landmark'),
    '',
    'EACH PANEL IS ONE MAP LANDMARK: THE LITTLE PICTURE A STORYBOOK MAP STANDS ON A PLACE. NOT A SCENE, NOT A PIECE OF MAP.',
    '· The buildings, rocks or trees of that one place, whole, standing free, with clear magenta all round them and under them.',
    '· NO ground under it: no grass patch, no dirt disc, no island, no plinth, no base plate, no oval, no ring and no shadow on the ground. The map under it is painted already, and the game draws the ring, the shadow and the name of each place itself. Only what a panel\'s line names stands at its foot (water under a bridge, a snowdrift, water at a temple\'s steps, a rocky mound).',
    '· NO lettering anywhere: no names, no signs with writing, no letters, numbers or symbols on a pennant, a banner, a sign or a wall. A pennant is one plain colour; a sign is a blank plank.',
    '· No people and no figures, and no creatures except where a panel\'s line names one.',
    ...(ruins
      ? [
          '',
          `ATTACHED IMAGES — there are ${refs + 1}, and they do two different jobs.`,
          `· The first ${refs} are the SAME places, already finished, in panel order: the first attached image is panel 1's town, the second is panel 2's, the third is panel 3's. Paint each of them again, the same building for building, the same shapes, colours and hand, only burned as its panel's line says. Two different towns is the wrong answer.`,
          '· The LAST image is the LAYOUT reference: the grid, and the size and place of each panel. Wherever this text says "the reference", it means that last image.'
        ]
      : refs
        ? [
            '',
            `ATTACHED IMAGES — there are ${refs + 1}, and they do two different jobs.`,
            `· The first ${refs} are FINISH references: finished paintings from this same game (a little house and a chest). Take the FINISH from them and nothing else — how thick the outline is, how the lit side and the shadow side meet along a hard edge, where the highlights sit, how wood and roof tiles are painted. They are never subjects: no extra house and no chest may appear in any panel unless the layout reference shows it there.`,
            '· The LAST image is the LAYOUT reference: the grid, and the shape, size and place of each panel. Wherever this text says "the reference", it means that last image.'
          ]
        : []),
    '',
    'WHAT EACH PANEL IS:',
    ...panelList(s, false),
    '',
    'COLOUR — each landmark keeps the colours its panel shows in the reference: its roofs, walls, rock, trees and water. Take the HUES from it, not the flatness. Bright, saturated and clean: every place reads as itself by its colours.',
    '',
    'THE VIEW — a THREE-QUARTER BIRD\'S-EYE VIEW, the way a fantasy strategy game or an illustrated adventure map shows its towns: seen from the front and from about 35 degrees above, so the front walls show AND the tops show too — the slopes of the roofs, the walkways along the walls, the tops of towers, the inside of the colosseum\'s ring, the streets between houses — with real depth: the nearer parts lower in the drawing, the farther parts higher and behind them. Every landmark on the sheet from the SAME angle. The reference is drawn flat from the front only because it is a layout: do NOT copy that flatness. Not straight down from above either, no isometric diamond tile, no strong vanishing point, no tilted horizon. Its foot — the front bottom edge — sits level along the bottom of the drawing.',
    '',
    `ONE HAND — all ${n} landmarks are painted by the same artist for the same map: the same outline weight, the same light from the upper left, the same two-step shading, the same size of roof tiles, stones and windows. Side by side they belong on one map.`,
    '',
    LANDMARK_FINISH,
    '',
    STYLE_LANDMARK,
    '',
    LANDMARK_READABLE,
    '',
    ...sizeClause(s, fits),
    '· The foot of each landmark — its ground line — stays where the reference has it: the game stands the picture on the spot of its place by that line.',
    '',
    BACKGROUND,
    '',
    GLOW,
    '',
    ...checks(s, [
      '· Each panel holds exactly one landmark, standing on its own foot line, with magenta on every side of it and under it.',
      '· There is no ground patch, plate, ring, oval or cast shadow under any of them, and not one letter, number or symbol anywhere.',
      '· Every landmark is built and shaded, with tiles, stones and planks — not flat shapes with an outline.'
    ]),
    '',
    output(width, height)
  ].join('\n')
}

export interface PromptBlock {
  doc: string
  stem: string
  title: string
  text: string
  /** Finish references to attach BEFORE the layout reference (project-relative). */
  styleRefs?: readonly string[]
}

const setPrompt = (s: ArtSet, fits?: Fits): string =>
  s.kind === 'landmarks' ? landmarkPrompt(s, fits) : s.kind === 'items' ? itemPrompt(s, fits) : s.kind === 'skills' ? skillPrompt(s, fits) : s.kind === 'icons' ? (s.stem.startsWith('sheet-icons-boss-') || s.stem.startsWith('sheet-icons-heads-') ? bossHeadPrompt(s, fits) : iconPrompt(s, fits)) : s.kind === 'ui' ? (s.stem.startsWith('sheet-ui-bar-frame-') ? barFramePrompt(s, fits) : ornamentPrompt(s, fits)) : portraitPrompt(s, fits)

/** One block per reference, in document order. `text` is `# heading`, a blank line, the prompt. */
export const promptBlocks = (fits?: Fits): PromptBlock[] => [
  ...SETS.map(s => ({ doc: s.doc, stem: s.stem, title: s.title, text: setPrompt(s, fits), ...(s.styleRefs?.length ? { styleRefs: s.styleRefs } : {}) })),
  ...SINGLES.map(s => ({ doc: s.doc, stem: s.stem, title: s.title, text: s.kind === 'logo' ? (s.cells[0]?.id.startsWith('title-') || s.cells[0]?.id === 'wordmark' ? titlePrompt(s, fits) : brandPrompt(s, fits)) : singlePrompt(s, fits), ...(s.styleRefs?.length ? { styleRefs: s.styleRefs } : {}) })),
  ...SCENERY.map(a => ({ doc: a.doc, stem: a.stem, title: a.title, text: a.plate === 'map' ? mapPrompt(a) : a.plate === 'screen' ? screenPrompt(a) : groundPrompt(a), ...(a.styleRefs?.length ? { styleRefs: a.styleRefs } : {}) })),
  ...COVERS.map(a => ({ doc: a.doc, stem: a.stem, title: a.title, text: coverPrompt(a), styleRefs: a.styleRefs }))
]

/** A fence longer than any run of backticks in the body, so a prompt can never close its own block. */
const fenceFor = (body: string): string => {
  let longest = 0
  for (const run of body.match(/`+/g) ?? []) longest = Math.max(longest, run.length)
  return '`'.repeat(Math.max(3, longest + 1))
}

/** `# Title (ref.png → target)` + prompt → a `##` heading OUTSIDE a fenced block. */
const block = (b: PromptBlock): string => {
  const text = b.text
  const cut = text.indexOf('\n')
  const head = (cut < 0 ? text : text.slice(0, cut)).replace(/^#+\s*/, '')
  const bodyText = (cut < 0 ? '' : text.slice(cut + 1)).replace(/^\n+/, '')
  const fence = fenceFor(bodyText)
  // The operator's line, and the Art Desk's: which finished paintings go in
  // BEFORE the layout reference (the model takes its grid from the last image).
  const attach = b.styleRefs?.length ? [`Attach, in this order: ${b.styleRefs.map(f => `\`${f}\``).join(', ')}, then the reference named in the heading.`, ''] : []
  return [`## ${head}`, '', ...attach, `${fence}text`, bodyText, fence].join('\n')
}

const DOC_TITLES: Readonly<Record<string, string>> = {
  'PROMPTS-ITEMS.md': 'Item icons',
  'PROMPTS-SKILLS.md': 'Skill icons',
  'PROMPTS-PORTRAITS.md': 'Portraits',
  'PROMPTS-UI.md': 'UI and textures',
  'PROMPTS-ICONS.md': 'UI icons, statuses, class emblems and marks',
  'PROMPTS-COVERS.md': 'Store covers',
  'PROMPTS-MAP.md': 'World map landmarks'
}

const docIntro = (name: string): string[] => [
  `# Battlecross art prompts — ${DOC_TITLES[name] ?? name}`,
  '',
  'Generated from `src/game/art/artSheet.ts` by `pnpm art:prompts` (and by the',
  'bench at `/#/art-sheets` on export). Do not edit by hand: change the manifest.',
  '',
  'Each block is one generation. The heading names the reference image to attach',
  'and where the sliced result lands; it stays OUTSIDE the fence, so copy the',
  'fenced text only (a markdown preview gives it a copy button). Save the return',
  'as `art-sheets/painted/<reference name>.png`, then `pnpm art:slice`.',
  '',
  'A block with an "Attach, in this order" line goes out with finished paintings',
  'as well: attach those FIRST and the reference LAST (the model takes the grid',
  'from the last image). `pnpm art:desk` does this by itself.',
  ''
]

/** The prompt documents, by file name. Both routes (bench, `pnpm art:prompts`) render exactly this. */
export const promptDocs = (fits?: Fits): Record<string, string> => {
  const out: Record<string, string> = {}
  const blocks = promptBlocks(fits)
  for (const name of Object.keys(DOC_TITLES)) {
    const mine = blocks.filter(b => b.doc === name)
    if (!mine.length) continue
    out[name] = [...docIntro(name), ...mine.flatMap(b => [block(b), ''])].join('\n')
  }
  return out
}
