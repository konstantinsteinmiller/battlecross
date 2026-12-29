import { mixHex } from '../kit'

/**
 * ─── Which shield an item is on the arm (owner, 2026-12-28) ──────────────────
 *
 * Every shield was the same steel disc, so putting on another one changed nothing. Each kind of shield ICON has a form of its own now
 * (`tools/sculpt/blender/shields.py`, the kit's `off_shield<Form>`); this table says which item wears which, in its icon's colours. Forms
 * are shared where the icons are of one kind (the smiths' pointed crosses); the four colours are what tells those apart.
 */
export type ShieldForm = 'Buckler' | 'Studded' | 'Targe' | 'Rings' | 'Disc' | 'Banded' | 'GemDisc' | 'Prism' | 'Cross' | 'Quarter' | 'Tower' | 'Fallen' | 'Panels' | 'Moon'
  | 'Flared' | 'Scales' | 'Ember' | 'Crest' | 'Jewel' | 'Star'

export interface ShieldLook { form: ShieldForm; face: string; rim: string; /** Cross, bands, star. */ mark: string; /** Stone or fire. */ gem: string }

const STEEL = '#a9b2c2', GOLD = '#dba038', WOOD = '#94592f'
type Row = readonly [ShieldForm, face: string, rim: string, mark?: string, gem?: string]

const OWN: Readonly<Record<string, Row>> = {
  woodenBuckler: ['Buckler', WOOD, STEEL],
  roguesBuckler: ['Studded', WOOD, STEEL],
  windveilTarge: ['Targe', WOOD, STEEL, '#e0a83c'],
  ironShield: ['Cross', '#8a8078', STEEL, '#3da04e'],
  aegisTowerShield: ['Tower', '#8f98a8', '#b8683a'],
  shieldOfTheFallen: ['Fallen', '#8a8578', '#d09a38', '#b8a888'],
  swiftguardBuckler: ['Panels', STEEL, '#b8c2d4', '#4a86d0'],
  shadowdancersBuckler: ['Moon', '#3c3e48', GOLD, '#f0b840'],
  ashwallHeater: ['Flared', '#3a3c48', STEEL, STEEL, '#3a86e8'],
  wyrmhidePavise: ['Scales', '#5f8f4c', '#7d8478', '#d8702c', STEEL],
  emberwallBastion: ['Ember', '#4a4c58', '#5a5e6e', '#5a5e6e', '#ff8a28'],
  crimsonBulwark: ['Rings', '#b8283a', '#e0a83c'],
  beamSplitter: ['Prism', STEEL, '#e0a83c', STEEL, '#c8f4ff']
}

/** The smiths' work: by build (plain, light, sturdy; a master's of each) and metal. */
const SMITH: Readonly<Record<string, Readonly<Record<string, Row>>>> = {
  '': {
    Iron: ['Crest', '#7b7d84', '#8f939c', '#a8adb8'], Silver: ['Crest', '#c2cad8', '#a9b4c6', '#2f9d55'], Gold: ['Crest', '#e0a336', '#c98a26', '#f0bc50'],
    Mithril: ['Crest', '#b07ce0', '#c6cede', '#9d62d4'], Adamant: ['Panels', '#50545f', '#3e414c', '#e8743a'], Aetherite: ['Tower', '#9a50d8', GOLD]
  },
  Dex: {
    Iron: ['Disc', '#8f949e', '#a3a8b2'], Silver: ['Disc', '#9c8a82', '#8a6248'], Gold: ['Banded', '#e0a336', '#c98a26', '#3f86c4'],
    Mithril: ['Banded', '#9fabbd', '#b8c2d2', '#8a5a34'], Adamant: ['Banded', '#54403a', '#6a6a74', '#c8683a'], Aetherite: ['Banded', '#9a50d8', '#b47ae8', '#c88a34']
  },
  End: {
    Iron: ['Crest', '#aab2c0', '#7b8290', '#c4ccd8'], Silver: ['Quarter', '#b8c0cc', '#a3adbc', '#2f9d55', '#c2cad8'], Gold: ['Panels', '#e0a336', '#c98a26', '#3a78b8'],
    Mithril: ['Crest', '#b07ce0', '#c6cede', '#8f98ac'], Adamant: ['Crest', '#e8743a', '#4a4d58', '#6a6e7c'], Aetherite: ['Quarter', '#6f3fae', '#a77ad8', '#a77ad8', '#b98af0']
  },
  Master: {
    Iron: ['Jewel', '#7b7d84', '#8f939c', '#a8adb8', '#2fbf60'], Silver: ['Jewel', '#c2cad8', '#a9b4c6', '#dde3ec', '#2f86e8'], Gold: ['Jewel', '#e0a336', '#c98a26', '#f0bc50', '#9a48d8'],
    Mithril: ['Crest', '#c4d0dc', '#d88a3a', '#f08a48'], Adamant: ['Tower', '#565b66', GOLD], Aetherite: ['Star', '#9a50d8', '#e0a83c', '#f4bc48', '#ffe27a']
  },
  MasterDex: {
    Iron: ['GemDisc', '#9aa2ae', '#a3a8b2', '#2f9d55', '#2fbf60'], Silver: ['Disc', '#b8c0cc', '#9aa4b4'], Gold: ['GemDisc', '#b884dc', '#e0a336', '#e0a336', '#a04ce0'],
    Mithril: ['Banded', '#8f9cae', '#9a6a48', '#8a5a34'], Adamant: ['GemDisc', '#565048', GOLD, '#8a6a3a', '#e03a48'], Aetherite: ['GemDisc', '#a860e0', '#d09a5a', '#c050f0', '#d080ff']
  },
  MasterEnd: {
    Iron: ['Jewel', '#9aa2ae', GOLD, '#c4ccd8', '#2fbf60'], Silver: ['Quarter', '#b8c0cc', GOLD, '#a9b4c6', '#2f86e8'], Gold: ['Jewel', '#e0a336', '#c98a26', '#d09a3a', '#9a48d8'],
    Mithril: ['Crest', '#f07a40', GOLD, '#f0b848'], Adamant: ['Crest', '#565b66', GOLD, '#f0b848'], Aetherite: ['Quarter', '#7a48c0', GOLD, GOLD, '#c050f0']
  }
}

/** The shield of an item (`infernal`: the piece an Infernal twin was made from; the twin is that one, blackened red). None: no shield of ours. */
export const shieldOf = (id: string, infernal?: string): ShieldLook | undefined => {
  const smith = /^smith(Master)?(Dex|End)?(Iron|Silver|Gold|Mithril|Adamant|Aetherite)Shield$/.exec(infernal ?? id)
  const row = OWN[infernal ?? id] ?? (smith ? SMITH[(smith[1] ?? '') + (smith[2] ?? '')]?.[smith[3]!] : undefined)
  if (!row) return undefined
  const [form, face, rim, mark = rim, gem = mark] = row
  const burnt = (c: string, k: number): string => (infernal ? mixHex(c, '#4a0f1a', k) : c)
  return { form, face: burnt(face, 0.55), rim: burnt(rim, 0.35), mark: burnt(mark, 0.2), gem: infernal ? '#ff4a30' : gem }
}
