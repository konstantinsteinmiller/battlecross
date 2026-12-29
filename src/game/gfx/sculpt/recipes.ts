import { Color } from 'three'
import type { Look } from '../rigs/humanoid'
import { roleColors, type Role } from './roles'

/**
 * ─── Who wears what from the kit (#300) ──────────────────────────────────────
 *
 * A look (`rigs/looks.ts`) says a head, an outfit, what is held; the kit (`kit.ts`) has several parts for each. The rules below
 * pick one for any look, so a new person needs no entry here; `PICKS` names the parts and paints of those who should look
 * like someone in particular (their painted sheet, their trade), and keeps two neighbours from wearing the same face and coat.
 */
export interface Recipe { parts: string[]; palette: Partial<Record<Role, string>> }

type Face = 'hero' | 'stern' | 'calm' | 'broad' | 'old' | 'bearded' | 'f' | 'fStern' | 'goblin' | 'demon' | 'skull' | 'cyclops'
type Body = 'hero' | 'shirt' | 'vest' | 'tunic' | 'dress' | 'robe' | 'mage' | 'royal' | 'shaman' | 'leather' | 'coat' | 'scout' | 'hunter' | 'plate' | 'guard' | 'dread' | 'warden'
  | 'smith' | 'farmer' | 'tinker' | 'rags' | 'goblin' | 'bare' | 'bone' | 'king' | 'frost' | 'hide' | 'pit'

interface Pick {
  face?: Face
  /** The hair and what is on the head, by part name ('' for neither). */
  head?: string
  beard?: 'full' | 'square' | 'long' | 'short' | 'grey' | 'braids' | 'ember' | ''
  body?: Body
  legs?: string
  boots?: string
  pads?: 'plate' | 'leather' | 'dread' | ''
  cape?: 'roll' | 'drape' | 'cowl' | 'fur' | 'royal' | 'torn' | 'frost' | ''
  arms?: string
  held?: string
  plus?: string
  paint?: Partial<Record<Role, string>>
}

const LEATHER_BROWN = '#74492f'
const APRON = { trim: '#7b5138' } as const

const PICKS: Readonly<Record<string, Pick>> = {
  // ── The townsfolk ──
  villager: { face: 'stern', head: 'hair_neat', body: 'shirt' },
  villagerF: { face: 'f', head: 'hair_bun', body: 'dress' },
  farmer: { face: 'calm', head: 'under_fringe hat_straw', body: 'farmer', legs: 'legs_patched', paint: { headCol: '#d3ab5c', headTrim: '#8a4a30', trim: '#8a6a48', hair: '#7a4c2c' } },
  freedFarmers: { face: 'broad', head: 'under_short hat_straw', beard: 'short', body: 'farmer', legs: 'legs_patched', paint: { headCol: '#c09a55', headTrim: '#6d4a30', trim: '#8b7a54' } },
  child: { face: 'calm', head: 'hair_spiky', body: 'shirt' },
  childF: { face: 'f', head: 'hair_long', body: 'dress' },
  peddler: { face: 'f', head: 'under_long cap', body: 'vest', paint: { headCol: '#9a5236', hair: '#5a3828' } },
  freedPeddler: { face: 'old', head: 'under_short hat_felt', beard: 'grey', body: 'tinker', paint: { trim: '#8b6a42' } },
  woodsTrader: { face: 'broad', head: 'under_short hat_felt', beard: 'grey', body: 'vest', legs: 'legs_patched' },
  goblinTrader: { head: 'cap', body: 'vest', boots: 'boots_cuffed' },
  merchantF: { face: 'fStern', head: 'hair_bun', body: 'dress' },
  survivor: { face: 'broad', head: 'bandana', body: 'rags', legs: 'legs_rags', boots: '' },
  miner: { face: 'bearded', head: 'helm_miner', beard: 'full', body: 'smith' },
  // ── Elders, healers, the learned ──
  elder: { face: 'old', head: 'hair_long', body: 'robe', paint: { trim: '#4d3f72', hair: '#d9d8dc' } },
  healer: { face: 'f', head: 'hair_bun', body: 'robe' },
  sbHealer: { face: 'bearded', head: '', beard: 'short', body: 'robe' },
  oakHealer: { face: 'calm', head: '', beard: 'long', body: 'robe' },
  ironHealer: { face: 'fStern', head: 'hair_long', body: 'mage' },
  freedHerbalist: { face: 'f', head: 'hair_long', body: 'dress' },
  chronicler: { face: 'broad', head: '', beard: 'long', body: 'robe', cape: 'drape' },
  sunkenPriest: { face: 'calm', head: 'hoodHair_long hood_trim', beard: 'grey', body: 'mage' },
  mayorBrenna: { face: 'fStern', head: 'hair_bun', body: 'royal', cape: 'drape' },
  // ── Smiths, armourers, weapon sellers ──
  smith: { face: 'bearded', head: '', beard: 'square', body: 'smith' },
  dwarf: { face: 'bearded', head: 'helm_miner', beard: 'full', body: 'smith' },
  fairHob: { face: 'broad', head: '', beard: 'square', body: 'smith' },
  sbArmorer: { face: 'fStern', head: 'hair_bun', body: 'smith' },
  oakArmorer: { face: 'broad', head: 'hair_neat', body: 'smith' },
  ironArmor: { face: 'stern', head: 'hair_long', body: 'smith' },
  ironOrderArmor: { face: 'bearded', head: 'hair_neat', beard: 'short', body: 'smith', paint: { trim: '#8a5a3c' } },
  ironWeapons: { face: 'fStern', head: 'hair_spiky', body: 'smith' },
  oakWeapons: { face: 'fStern', head: 'under_ponytail bandana', body: 'vest', paint: { hair: '#4a2c22' } },
  sbWeapons: { face: 'stern', head: 'hair_neat', body: 'tunic', cape: 'drape' },
  weaponyLandfill: { face: 'bearded', head: 'under_short helm_miner', beard: 'full', body: 'smith' },
  // ── Alchemists, jewellers, gamblers, fences, the fair ──
  sbAlchemist: { face: 'f', head: 'hair_bun', body: 'tinker', paint: APRON },
  tinker: { face: 'calm', head: 'hair_spiky goggles', body: 'tinker', paint: APRON },
  sbJeweler: { face: 'calm', head: 'under_short leathercap', body: 'vest' },
  sbCollector: { face: 'old', head: '', beard: 'grey', body: 'robe' },
  sbGambler: { face: 'fStern', head: 'under_long hat_felt', body: 'mage', cape: 'drape', paint: { headCol: '#4a2452', hair: '#2a2024' } },
  sunfordGambler: { face: 'broad', head: 'under_short bandana', beard: 'short', body: 'vest', paint: { headCol: '#a8522e', hair: '#4a2f20' } },
  sunfordCups: { face: 'f', head: 'hoodHair_long hood_trim', body: 'tinker', paint: { trim: '#c9a24a' } },
  oakGambler: { face: 'stern', head: 'under_short leathercap', body: 'coat', paint: { hair: '#8a5a30' } },
  fence: { face: 'stern', head: 'hoodHair_short hood_deep', body: 'mage' },
  sbFence: { face: 'fStern', head: 'hoodHair_short hood_deep', body: 'scout', cape: 'cowl' },
  fairPip: { face: 'calm', head: 'under_short hat_straw', body: 'shirt', paint: { headTrim: '#c8383a' } },
  fairBess: { face: 'f', head: 'hair_bun', body: 'dress' },
  syndicateBoss: { face: 'fStern', head: 'under_long hat_felt', body: 'tunic', cape: 'drape', paint: { headCol: '#3a1a26', hair: '#2a1c20' } },
  // ── Soldiers ──
  royalGuard: { face: 'stern', head: 'helm_guard', body: 'guard', pads: 'plate' },
  orderGuard: { face: 'broad', head: 'helm_guard', body: 'guard', pads: 'plate' },
  townGuard: { face: 'calm', head: 'helm_guard', body: 'guard' },
  captain: { face: 'bearded', head: 'helm_crest', beard: 'short', body: 'plate', pads: 'plate', paint: { headTrim: '#8a2a24', trim: '#a9803c' } },
  dwarfGuard: { face: 'bearded', head: 'helm_miner', beard: 'full', body: 'guard' },
  squire: { face: 'calm', head: 'under_short leathercap', body: 'leather' },
  frostDisciple: { face: 'calm', head: 'hair_neat', beard: 'short', body: 'plate', cape: 'drape' },
  windDisciple: { face: 'calm', head: 'hair_short', body: 'hunter', cape: 'roll' },
  scoutWren: { face: 'f', head: 'hoodHair_long hood_plain', body: 'hunter', cape: 'roll' },
  caravanTurncoat: { face: 'broad', head: 'under_short bandana', beard: 'short', body: 'coat' },
  // ── Teachers ──
  trainerSovereign: { face: 'stern', head: 'hair_smooth crown', body: 'royal', cape: 'royal' },
  trainerShadow: { face: 'fStern', head: 'hoodHair_short hood_deep', body: 'scout', cape: 'cowl', pads: 'leather' },
  trainerChrono: { face: 'old', head: 'hair_bun', body: 'mage' },
  trainerBlood: { face: 'stern', head: 'hair_long', body: 'royal' },
  trainerAether: { face: 'calm', head: 'hair_spiky goggles', body: 'coat' },
  trainerGeo: { face: 'broad', head: 'hoodHair_short hood_trim', body: 'robe' },
  sfGeo: { face: 'bearded', head: '', beard: 'long', body: 'robe' },
  sbMasterWindrunner: { face: 'f', head: 'hoodHair_long hood_plain', body: 'hunter', cape: 'roll', plus: 'mantle' },
  sbMasterFrostwarden: { face: 'bearded', head: 'under_short helm_crest', beard: 'full', body: 'plate', pads: 'plate', cape: 'fur' },
  sbMasterLightbringer: { face: 'f', head: 'hair_bun', body: 'mage' },
  lightDisciple: { face: 'f', head: 'hair_bun', body: 'robe' },
  sbMasterElementalist: { face: 'f', head: 'hair_ponytail', body: 'mage' },
  sbMasterSoulwarden: { face: 'fStern', head: 'hoodHair_long hood_trim', body: 'mage' },
  sbMasterBard: { face: 'calm', head: 'under_short hat_felt', body: 'royal', cape: 'drape' },
  sbMasterAegis: { face: 'fStern', head: 'under_long helm_crest', body: 'plate', pads: 'plate', cape: 'drape', paint: { hair: '#c4c6cc', headCol: '#a7b2bf', headTrim: '#4a7fb8' } },
  sbMasterPyro: { face: 'bearded', head: 'wizard', beard: 'long', body: 'mage' },
  sbMasterShadow: { face: 'fStern', head: 'hoodHair_short hood_deep', body: 'scout', cape: 'cowl' },
  sbMasterSovereign: { face: 'stern', head: 'hair_smooth circlet', body: 'royal', cape: 'royal' },
  sbMasterGeo: { face: 'old', head: 'hair_bun', body: 'robe' },
  sbMasterAether: { face: 'bearded', head: 'hair_spiky goggles', beard: 'square', body: 'coat' },
  cameoGunslinger: { face: 'broad', head: 'hair_spiky goggles', beard: 'square', body: 'coat', pads: 'plate', cape: 'drape', boots: 'boots_plate' },
  sbMasterChrono: { face: 'bearded', head: 'hair_smooth circlet', beard: 'long', body: 'royal' },
  sbMasterBlood: { face: 'fStern', head: 'hair_long', body: 'scout', cape: 'drape' },
  royalMage: { face: 'calm', head: 'under_short wizard', body: 'mage' },
  mysteriousWanderer: { face: 'bearded', head: 'hood_deep', body: 'robe', cape: 'roll' },
  // ── Goblins ──
  goblinSlinger: { head: 'bandana', body: 'goblin' },
  celebGoblin: { head: 'bandana', body: 'goblin' },
  bombGoblin: { head: 'goggles', body: 'tinker', boots: 'boots_plain', paint: { trim: '#8a5a34' } },
  grassShaman: { head: 'wizard_torn', body: 'shaman' },
  goblinKing: { head: 'crown', body: 'king', cape: 'royal', legs: 'legs_rags', boots: '', paint: { legs: '#62a83e', shin: '#62a83e', boot: '#62a83e' } },
  goblinTyrant: { head: 'helm_horned', body: 'dread', pads: 'dread', cape: 'drape' },
  goblinWarchief: { head: 'helm_horned', body: 'leather', pads: 'leather', cape: 'fur', boots: 'boots_cuffed' },
  shieldBrute: { head: 'greathelm', body: 'dread', pads: 'dread' },
  // ── The rest of the foes ──
  banditBaron: { face: 'bearded', head: 'under_short hat_felt', beard: 'short', body: 'coat', pads: 'leather', cape: 'drape', held: 'held_sabre' },
  warlord: { head: 'greathelm', body: 'dread', pads: 'dread', cape: 'drape', plus: 'greathelm_glow', paint: { metal: '#565a62', headCol: '#565a62', eyeGlow: '#ff4a3a', trim: '#a8342c' } },
  // The jailer between the stars (the owner, 2026-12-24): black steel and old brass, wine-red quilting, violet only where it is light.
  warden: { head: 'greathelm', body: 'warden', pads: 'dread', cape: 'torn', plus: 'greathelm_glow warden_gear', paint: { metal: '#5b6474', headCol: '#4d5564', headTrim: '#96733c', trim: '#a07a3e', top: '#6e2c3c', bottom: '#241f30', gold: '#b88d44', belt: '#4a3228', cape: '#2b3150', ribbon: '#8b8892', eyeGlow: '#c56bff', glow: '#c56bff', gloveTrim: '#a07a3e', bootTrim: '#a07a3e' } },
  cultist: { face: 'stern', head: 'hood_trim', body: 'mage' },
  necromancer: { face: 'old', head: 'hood_deep', body: 'mage' },
  syndicate: { face: 'stern', head: 'hoodHair_short hood_deep', body: 'scout', cape: 'cowl' },
  // ── Story arc 2's giants and demons, after their own sheets (#324, `giants.py`) ──
  frostGiant: { face: 'broad', head: 'under_mane helm_horned', beard: 'full', body: 'frost', legs: 'thighs', boots: 'boots_fur', paint: { headCol: '#7d8692', headTrim: '#5c6470', trim: '#9aa3ae', bottom: '#5c4634', belt: '#5a3c2a', metal: '#8f98a4', boot: '#5e4330' } },
  frostJarl: { face: 'stern', head: 'hair_smooth crown_ice crown_ice_glow', beard: 'braids', body: 'dread', pads: 'dread', cape: 'frost', plus: 'ice_pads rune_chest fur_shins', paint: { metal: '#5f7fa6', headCol: '#39424f', trim: '#a9c4dc', top: '#2f4a72', gold: '#c39a4e', cape: '#2b4368', glow: '#63e6ff' } },
  frostThane: { face: 'broad', head: 'helm_horned', beard: 'full', body: 'leather', pads: 'leather', cape: 'fur' },
  centaurRaider: { face: 'stern', head: 'hair_long', beard: 'short', body: 'hunter', arms: 'bracers' },
  centaurWarchief: { face: 'broad', head: 'helm_horned', beard: 'full', body: 'leather', pads: 'leather', cape: 'fur' },
  cyclopsBrute: { face: 'cyclops', head: '', body: 'hide', legs: 'legs_bare', paint: { skin: '#d6a06e', upper: '#d6a06e', fore: '#d6a06e', hand: '#d6a06e', legs: '#d6a06e', boot: '#c8925f', shin: '#d6a06e', blush: '#c98260', lid: '#bd875a', skinLo: '#bd875a', bottom: '#5b4030', brow: '#4a2f20', leather: '#7a4c30' } },
  demonMiner: { face: 'demon', head: 'horns_stub lamp', beard: 'ember', body: 'smith', arms: 'gauntlets', plus: 'ore_basket', paint: { beard: '#ff8a2a', trim: '#6b4630', headCol: '#2e2224', glow: '#ff9a34' } },
  imp: { face: 'demon', head: 'horns', body: 'bare', paint: { metal: '#8b909c', trim: '#7a4c30', bottom: '#5a2026' } },
  demon: { face: 'demon', head: 'horns_ram', body: 'bare', legs: 'legs_hoof', plus: 'bone_spikes sigil fur_shins', paint: { headCol: '#2c2026', beard: '#3a2028', glow: '#ffb02e' } },
  pitLord: { face: 'demon', head: 'horns_banded', beard: 'ember', body: 'pit', legs: 'legs_hoof', boots: 'greaves', arms: 'bracers_pit', plus: 'pit_glow pad_pit', paint: { skin: '#8c3444', skinLo: '#702836', lid: '#702836', blush: '#8c3444', upper: '#8c3444', hand: '#8c3444', fore: '#8c3444', legs: '#8c3444', headCol: '#46302a', beard: '#ff8420', metal: '#4b4e59', gold: '#dba445', belt: '#5c3b28', bottom: '#3f2f26', leather: '#5a4030', glow: '#ff7f1e' } },
  archDemon: { head: 'horns', body: 'dread', pads: 'dread' }
}

/** A colour with its saturation and lightness multiplied (and capped). */
export const mixed = (hex: string, s: number, l: number, maxL = 1): string => {
  _c.set(hex).getHSL(_hsl)
  return `#${_c.setHSL(_hsl.h, Math.min(1, _hsl.s * s), Math.min(maxL, _hsl.l * l)).getHexString()}`
}
/** How strong a colour is, 0 (grey) to 1. */
const chroma = (hex: string): number => { _c.set(hex).getHSL(_hsl); return _hsl.s * (1 - Math.abs(2 * _hsl.l - 1)) }
/** Whether two colours are too alike to tell a border from what it borders. */
const near = (a: string, b: string): boolean => { _c.set(a); const { r, g, b: c } = _c; _c.set(b); return Math.hypot(Math.sqrt(r) - Math.sqrt(_c.r), Math.sqrt(g) - Math.sqrt(_c.g), Math.sqrt(c) - Math.sqrt(_c.b)) < 0.26 }
const _c = new Color()
const _hsl = { h: 0, s: 0, l: 0 }

/**
 * The looks' colours were mixed for the drawn cast's flat cel areas and read as plastic under painted light: a painter's are
 * calmer (measured on the eighteen sheets of the first cast: a strong colour loses about a fifth of its saturation and a tenth of its
 * lightness, skin a twentieth, steel most of its blue).
 */
const paints = (look: Look): Partial<Record<Role, string>> => {
  const goblin = look.ears === 'goblin'
  const rc = roleColors(look)
  const skin = goblin ? mixed(look.skin, 0.8, 0.92) : mixed(look.skin, 0.95, 0.96)
  const cloth = (hex: string): string => mixed(hex, 0.84, 0.93, 0.88)
  // Steel loses its blue; brass and glowing iron keep their colour.
  const steel = (hex: string): string => chroma(hex) > 0.45 ? mixed(hex, 0.86, 0.86) : mixed(hex, 0.45, 0.76, 0.68)
  const own = (r: Role): string => rc[r] === look.skin ? skin : cloth(rc[r])
  const bareFoot = !look.boots && (look.outfit === 'bare' || look.outfit === 'rags')
  const plate = look.outfit === 'plate'
  // Worn plate: the look's steel; but a glowing or a coloured blade is only the blade, and the plate has the drawn plate's colour.
  const hot = chroma(rc.metal) > 0.45
  const armor = hot ? mixed(look.trim, 0.88, 0.80) : steel(rc.metal)
  // Its borders must be seen on it: a trim too near the plate's own colour turns deep.
  const edge = plate && (hot || near(cloth(look.trim), armor)) ? mixed(look.trim, 0.62, 0.42) : ''
  const helmet = look.head === 'helm' || look.head === 'greathelm' || look.head === 'horns'
  // Legacy looks colour their headgear with the hair's colour: the hair under it, if any shows, is a plain brown.
  const geared = !look.style && !['none', 'short', 'long', 'spiky', 'bun', 'ponytail', 'bald', 'goggles', 'crown', 'circlet'].includes(look.head)
  const hair = geared ? look.beard ?? '#4a2f20' : look.hair
  return {
    skin, blush: mixed(rc.blush, 0.85, 0.92), lid: mixed(skin, 0.95, 0.88), skinLo: mixed(skin, 0.95, 0.86), mouth: goblin ? '#3a1a18' : '#7c4433',
    hair: cloth(hair), beard: cloth(look.beard ?? hair), brow: mixed(goblin ? skin : look.beard ?? hair, 0.9, goblin ? 0.82 : 0.78),
    top: cloth(look.top), bottom: own('bottom'), trim: look.outfit === 'apron' ? mixed(look.trim, 0.66, 0.80) : cloth(look.trim), upper: own('upper'), fore: own('fore'),
    legs: own('legs'), shin: bareFoot ? skin : '#7a5038', boot: bareFoot ? skin : '#6a4631', bootTrim: cloth(rc.bootTrim), gloveTrim: cloth(rc.gloveTrim),
    wing: cloth(rc.wing), tailSkin: cloth(rc.tailSkin),
    hand: rc.hand === look.skin ? skin : plate ? '#623f2c' : LEATHER_BROWN,
    metal: steel(rc.metal), headCol: helmet ? steel(rc.headCol) : cloth(rc.headCol), headTrim: cloth(rc.headTrim), cape: cloth(rc.cape),
    ...(edge ? { trim: edge, bootTrim: edge, gloveTrim: edge } : {}), armor,
    belt: '#6b4430', leather: LEATHER_BROWN, gold: '#e0ab42', wood: '#7d5434', ribbon: cloth(rc.ribbon)
  }
}

const has = (l: Look): boolean => l.head === 'short' || l.head === 'long' || l.head === 'spiky' || l.head === 'bun' || l.head === 'ponytail'
/** A number out of a name: the same person wears the same face every time. */
const of = (id: string, n: number): number => { let h = 7; for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h % n }

const headOf = (l: Look, id: string): string => {
  const under = l.style === 'long' ? 'under_long' : l.style === 'ponytail' ? 'under_ponytail' : l.style ? 'under_short' : ''
  if (has(l)) return l.head === 'short' ? ['hair_short', 'hair_neat'][of(id, 2)]! : `hair_${l.head}`
  switch (l.head) {
    case 'hood': return `${l.style || l.fem ? (l.style === 'short' ? 'hoodHair_short' : 'hoodHair_long') : ''} ${l.outfit === 'robe' ? 'hood_trim' : l.held === 'bow' ? 'hood_plain' : 'hood_deep'}`
    case 'helm': return `${under} ${l.ears === 'goblin' ? 'helm_goblin' : l.outfit === 'plate' ? 'helm_guard' : 'helm_miner'}`
    case 'greathelm': return `greathelm${l.eyeGlow ? ' greathelm_glow' : ''}`
    case 'crown': return l.hair === l.skin ? 'crown' : 'hair_smooth crown'
    case 'circlet': return 'hair_smooth circlet'
    case 'wizard': case 'magehat': return `${under} ${l.ears === 'goblin' ? 'wizard_torn' : 'wizard'}`
    case 'bandana': case 'cap': case 'leathercap': return `${under || (l.ears === 'goblin' ? '' : 'under_fringe')} ${l.head}`
    case 'hat': return `${under || (l.fem ? 'under_long' : 'under_short')} hat_felt`
    case 'goggles': return l.ears === 'goblin' ? 'goggles' : 'hair_spiky goggles'
    case 'horns': return l.beard || l.ears === 'goblin' ? 'helm_horned' : 'horns'
    default: return ''
  }
}

const faceOf = (l: Look, id: string): Face | '' => l.head === 'greathelm' ? '' : l.head === 'skull' ? 'skull' : l.ears === 'goblin' ? 'goblin'
  : l.head === 'horns' && (l.eyeGlow || l.tail || l.wings) && l.outfit !== 'rags' && l.off === 'none' ? 'demon'
  : l.fem ? (['f', 'fStern'] as const)[of(id, 2)]! : l.beard ? 'bearded' : (['stern', 'calm', 'broad'] as const)[of(id, 3)]!

const bodyOf = (l: Look, id: string): Body => {
  const goblin = l.ears === 'goblin'
  switch (l.outfit) {
    case 'robe': return goblin ? 'shaman' : l.fem && of(id, 2) ? 'dress' : l.cape ? 'royal' : (['mage', 'robe'] as const)[of(id, 2)]!
    case 'plate': return l.head === 'greathelm' ? 'dread' : l.pauldrons ? 'plate' : 'guard'
    case 'leather': return l.held === 'bow' ? 'hunter' : l.emblem ? 'coat' : (['leather', 'coat', 'scout'] as const)[of(id, 3)]!
    case 'apron': return l.held === 'hammer' ? 'smith' : (['tinker', 'farmer'] as const)[of(id, 2)]!
    case 'rags': return goblin ? 'goblin' : 'rags'
    case 'bare': return l.head === 'skull' ? 'bone' : 'bare'
    default: return (['shirt', 'vest', 'tunic'] as const)[of(id, 3)]!
  }
}

/** The hero in the gear worn: every slot's kind picks its part, the starter's tunic, boots and gauntlets being the painted sheet's own. */
const heroPick = (l: Look, girl: boolean): Pick => {
  const tunic = l.outfit !== 'plate' && l.outfit !== 'robe' && l.outfit !== 'leather'
  const steel = l.outfit === 'plate'
  const hair = girl ? 'hair_ponytail' : 'hair_short'
  const boots = l.boots === 'plate' ? 'boots_plate' : l.boots === 'cloth' ? 'boots_plain' : l.boots === 'leather' ? 'boots_cuffed' : undefined
  const arms = l.gloves === 'plate' ? 'bracers' : l.gloves === 'cloth' || l.outfit === 'robe' ? '' : l.gloves === 'leather' || !steel ? tunic ? 'gauntlets_hero' : 'gauntlets' : 'bracers'
  return {
    ...(l.head === 'greathelm' ? {} : { face: girl ? 'f' : 'hero' }), ...(has(l) ? { head: hair } : l.head === 'circlet' ? { head: `${hair} circlet` } : {}),
    body: tunic ? 'hero' : steel ? 'plate' : l.outfit === 'robe' ? 'mage' : 'leather', ...(tunic ? { legs: 'legs_hero' } : {}),
    boots: boots ?? (tunic ? 'boots_hero' : steel ? 'boots_plate' : l.outfit === 'robe' ? 'boots_plain' : 'boots_cuffed'),
    pads: steel ? 'plate' : '', cape: steel ? 'drape' : 'roll', arms, paint: heroPaint(l, girl)
  }
}
/** The hero's skin, hair and leather are the painted sheet's; what an item colours is the item's (its icon's palette, `rigs/looks.ts`). */
const heroPaint = (l: Look, girl: boolean): Partial<Record<Role, string>> => {
  const leather = (own?: string, sheet = '#7d553a'): string => own ? mixed(own, 0.84, 0.93, 0.88) : sheet
  const plate = l.outfit === 'plate'
  const steelOf = (hex: string): string => mixed(hex, 0.7, 0.86, 0.72)
  return {
    skin: '#e8b28c', blush: '#dc9470', lid: '#cf9670', skinLo: '#cf9670', mouth: girl ? '#a34a4c' : '#7c4433', ...(girl ? {} : { hair: '#774729', brow: '#5b3722' }),
    ...(l.gloves || plate || l.outfit === 'robe' ? {} : { fore: '#e0a980' }),
    boot: l.boots === 'plate' ? steelOf(l.bootTrim ?? l.trim) : l.boots === 'cloth' ? mixed(l.bottom, 0.84, 0.6) : leather(l.bootCol), shin: l.boots === 'cloth' ? mixed(l.bottom, 0.84, 0.72) : leather(l.bootCol, '#8a5e3d'),
    hand: l.gloves === 'plate' ? '#623f2c' : l.gloves ? leather(l.gloveCol, '#8d5c3d') : l.outfit === 'robe' ? '#e8b28c' : plate ? '#623f2c' : '#8d5c3d',
    belt: '#70482f', leather: '#8d6140', gold: '#e0ab42', ...(plate ? { armor: steelOf(l.trim), trim: mixed(l.top, 0.8, 0.7) } : {})
  }
}

/** The kit's parts and paints for a look (`id`: a lab id, or the look's own). */
export const recipeOf = (id: string, l: Look): Recipe => {
  const key = id.replace(/^look:/, '')
  const k = key === 'hero-m' || key === 'hero-f' ? heroPick(l, key === 'hero-f') : PICKS[key] ?? {}
  const goblin = l.ears === 'goblin'
  const face = k.face ?? faceOf(l, key)
  const body = k.body ?? bodyOf(l, key)
  const bone = body === 'bone'
  const steel = body === 'plate' || body === 'guard' || body === 'dread' || body === 'warden'
  const pads = k.pads ?? (l.pauldrons ? body === 'dread' ? 'dread' : steel ? 'plate' : 'leather' : '')
  const cape = k.cape ?? (l.cape ? steel ? 'drape' : l.head === 'hood' ? 'cowl' : 'drape' : '')
  const beard = k.beard ?? (l.beard ? (['full', 'square', 'short'] as const)[of(key, 3)]! : '')
  const barefoot = body === 'frost' || body === 'hide' || body === 'pit' || body === 'goblin' || body === 'rags' || body === 'bare' || bone
  // Under a long skirt there are only boots: trousers would come through the cloth where the hips swing.
  const skirted = body === 'mage' || body === 'robe' || body === 'dress'
  const legs = k.legs ?? (skirted ? '' : body === 'goblin' ? 'legs_goblin' : body === 'rags' ? goblin ? 'legs_goblin' : 'legs_rags' : body === 'bare' ? 'legs_demon' : bone ? 'legs_bone' : 'legs')
  const boots = k.boots ?? (barefoot ? '' : steel ? 'boots_plate' : skirted || body === 'shaman' ? 'boots_plain' : 'boots_cuffed')
  const arms = k.arms ?? (body === 'dread' || body === 'warden' ? 'bracers_dread' : steel ? 'bracers' : body === 'bare' ? 'bracers_spiked' : body === 'goblin' ? 'bracers_goblin' : l.outfit === 'leather' && body !== 'scout' ? 'gauntlets' : '')
  const held = k.held ?? (l.held === 'none' ? '' : `held_${goblin && l.held === 'dagger' ? 'knife' : l.held}`)
  const parts = [
    face && `face_${face}`, face && (face === 'skull' || (l.eyeGlow && face !== 'goblin') ? `glow_${face}` : l.eyeGlow ? `glow_${face}` : `eyes_${face}`),
    k.head ?? headOf(l, key), beard && `beard_${beard}`, `body_${body}`, legs, boots, pads && `pads_${pads}`, cape && `cape_${cape}`, arms,
    bone ? 'bones_r bones_l' : `hand_r ${l.off !== 'none' && l.off !== 'orb' && l.off !== 'tome' ? 'fist_l' : 'hand_l'}`,
    l.ears === 'pointy' && face !== 'demon' && 'ears_pointy', l.wings && 'wings', l.tail && 'tail_demon', l.emblem && 'emblem', l.held === 'bow' && 'quiver', held, l.off !== 'none' && `off_${l.off}${l.off === 'shield' ? l.shield?.form ?? '' : ''}`, k.plus
  ]
  return { parts: parts.filter(Boolean).join(' ').split(/\s+/), palette: { ...paints(l), ...(k.paint?.metal ? { armor: k.paint.metal } : {}), ...k.paint } }
}
