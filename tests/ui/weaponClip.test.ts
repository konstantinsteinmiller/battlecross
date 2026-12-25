import { describe, expect, it } from 'vitest'
import { labAnims, labUnit } from '@/game/gfx/rigs/labCatalogue'
import { makeRigView } from '@/game/gfx/rigs/index'
import { assemble, dressRig } from '@/game/gfx/sculpt/assemble'
import { KIT_CAST, dressed, readKitFile } from './sculptKitCast'
import { weaponClipping } from './clipTools'

/**
 * No weapon goes through the body that swings it (the owner, 2026-12-24: "Attack 2 of necromancer clips the scythe through his
 * own body … all attack 2 swings"). Measured on the sculpts, two of each way of fighting, the bulkiest among them. A sample is
 * 3 cm of the weapon: up to 9 cm grazing the cloth for a frame is let go, a blade through the chest was 30 to 80.
 */
const CAST: Record<string, string[]> = {
  sword: ['captain', 'banditBaron'], dagger: ['sbFence'], heavy: ['goblinTyrant', 'smith'], great: ['warlord'], scythe: ['necromancer'],
  staff: ['royalMage', 'elder'], wand: ['trainerChrono'], flask: ['freedHerbalist']
}
/** The cheer with the shield up is a goblin's who carries nothing else (`hail`). */
const SKIP = /^cast:hail$/

describe('no weapon passes through its bearer', () => {
  for (const [style, ids] of Object.entries(CAST)) for (const id of ids) {
    it(`${style}: ${id}`, async () => {
      const kit = await readKitFile('low')
      const d = KIT_CAST.find(x => x.id.replace('look:', '') === id)!
      const x = dressed(d, kit), u = labUnit(d.c), v = makeRigView(u, d.look)
      expect(v.set.style).toBe(style)
      dressRig(v.rig, assemble(x.geo, d.look, v.rig.mesh.skeleton.bones.map(b => b.name), x.opts), { line: 'none' })
      const all = labAnims(d.c, v)
      const attacks = weaponClipping(d.c, v, u, all.filter(a => /^(idle|walk|run|attack)/.test(a.id)), 1 / 48)
      const casts = weaponClipping(d.c, v, u, all.filter(a => a.id.startsWith('cast') && !SKIP.test(a.id)), 1 / 24)
      const bad = [...attacks.filter(r => r.worst > 0.095), ...casts.filter(r => r.worst > 0.155)]
      expect(bad.map(r => `${r.id}: ${r.worst.toFixed(2)} m in the ${r.in} at ${r.at.toFixed(2)} s`)).toEqual([])
    }, 60000)
  }
})
