import { describe, expect, it } from 'vitest'
import { ATTRS, startAttrs, type Attr, type AttrBlock } from '@/game/data/attributes'
import { CHIEF_ARMS, chiefArm, mainAttr } from '@/game/data/chiefArm'
import { FIRST_BLADE, ITEM_BY_ID, noGear } from '@/game/data/items'
import { blowWith } from '@/game/data/upgrade'
import type { HeroBuild } from '@/game/sim/stats'

// Owner, 2026-12-29: the Bandit Chief leaves a weapon for the attribute the hero has the most points in.
const build = (a: Attr, pts: number, main = FIRST_BLADE): HeroBuild =>
  ({ level: 3, attrs: { ...startAttrs(), [a]: startAttrs()[a] + pts } as AttrBlock, equipped: { ...noGear(), main }, passives: [], upgrades: {} } as unknown as HeroBuild)

describe('the Bandit Chief\'s weapon', () => {
  it('draws on the attribute the hero has spent the most on, and hits harder than the sword he came with', () => {
    const seen: string[] = []
    for (const a of ATTRS) for (const pts of [3, 6, 9]) {
      const b = build(a, pts)
      const arm = chiefArm(b, id => id === FIRST_BLADE)!
      expect(ITEM_BY_ID[arm.id]!.weapon!.scale, `${a} +${pts}`).toBe(a)
      const now = blowWith(b, FIRST_BLADE)
      const then = blowWith({ ...b, upgrades: { [arm.id]: arm.forge } }, arm.id)
      seen.push(`${a} +${pts}: ${arm.id} +${arm.forge} ${now.toFixed(1)} -> ${then.toFixed(1)}`)
      expect(then / now, seen.join('\n')).toBeGreaterThan(1.05)
    }
  })
  it('stays with the weapon\'s own attribute while nothing is spent, and never gives a piece twice', () => {
    expect(mainAttr({ str: 5, dex: 5, int: 5, end: 5, skl: 5, cha: 5 }, 'int')).toBe('int')
    for (const a of ATTRS) {
      const first = chiefArm(build(a, 6), () => false)!.id
      expect(chiefArm(build(a, 6), id => id === first)?.id).not.toBe(first)
      expect(chiefArm(build(a, 6), id => CHIEF_ARMS[a].includes(id))).toBeNull()
    }
  })
})
