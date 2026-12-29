import { heroLook, LOOKS } from '../gfx/rigs/looks'
import type { Look } from '../gfx/rigs/humanoid'

/** The heroes' mythic gear: what each carries (items of the game's own highest tiers). */
const MAGE_GEAR = { main: 'staffOfTheStarlessSky', off: 'tomeOfEternalReign', body: 'vestmentsOfSovereign', head: 'laurelOfTheVictor', hands: null, feet: null } as const
const BEAST_GEAR = { main: 'tidecallerStaff', off: 'bastionBanner', body: 'vestmentsOfSovereign', head: 'crownOfTheLastBastion', hands: null, feet: null } as const

/** The two heroes' looks: the hero rig in mythic gear, in the masters' own colours. */
export const registerLooks = (): void => {
  const gear = (g: Record<string, string | null>): Look => heroLook({ main: null, off: null, head: null, body: null, hands: null, feet: null, trinket1: null, trinket2: null, ...g } as Parameters<typeof heroLook>[0], 'm')
  const looks = LOOKS as Record<string, Look>
  const mage = gear(MAGE_GEAR)
  const beast = gear(BEAST_GEAR)
  looks.introMage = { ...mage, hero: true, top: '#7a35d8', glow: '#ff9a3a' }
  looks.introBeast = { ...beast, hero: true, top: '#2f8f4a', glow: '#7ff0a0' }
}
