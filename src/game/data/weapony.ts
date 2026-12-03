import { ITEMS, type ItemDef } from './items'
import type { Attr } from './attributes'

/**
 * ─── Weapony Landfill, the weapon trader at the Goblin Hollows' entrance (#256) ───
 *
 * A trader who stands just inside the Hollows and sells only magic arms: Uncommon weapons (the second tier, the Diablo "blue"),
 * one for each attribute a blow can scale with, so every build finds its own, and an Uncommon shield. Nothing of any other tier,
 * no armour, no trinkets: the shop is there so the player feels the loop of buying a weapon and putting it on. Everything is
 * forty percent off, and he says so. His wares are the game's own Uncommons as they are (owner decision: their level asks stay,
 * so a hero under it buys now and wears it a few levels on; the lightbox after the buy says from which level).
 */

export const WEAPONY_NPC = 'weaponyLandfill'
/** His discount on every piece (on top of the hero's own Charisma discount). */
export const WEAPONY_DISCOUNT = 0.4
/** The tier he sells (2: Uncommon, "magic"). */
export const WEAPONY_TIER = 2
/** The attributes a weapon's blow scales with, in the order his shelf shows them. */
export const WEAPONY_SCALES: readonly Attr[] = ['str', 'dex', 'int', 'end', 'skl', 'cha']

const lowest = (xs: readonly ItemDef[]): ItemDef | undefined => [...xs].sort((a, b) => a.level - b.level || a.id.localeCompare(b.id))[0]

/** His shelf: for each attribute the lowest-level Uncommon main-hand weapon whose blow scales on it, then the first Uncommon shield. */
export const WEAPONY_WARES: readonly string[] = (() => {
  const plain = ITEMS.filter(i => i.tier === WEAPONY_TIER && !i.infernal)
  const out: string[] = []
  for (const a of WEAPONY_SCALES) {
    const w = lowest(plain.filter(i => i.slot === 'main' && i.weapon?.scale === a))
    if (w) out.push(w.id)
  }
  const shield = lowest(plain.filter(i => i.slot === 'off' && i.kind === 'shield'))
  if (shield) out.push(shield.id)
  return out
})()
