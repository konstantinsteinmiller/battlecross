import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { afterAll, expect, it } from 'vitest'
import { ENEMY_BY_ID } from '@/game/data/enemies'
import { MINIONS } from '@/game/data/enemies'
import { LOOKS } from '@/game/gfx/rigs/looks'
import { prewarmKinds, setRigDresser } from '@/game/gfx/rigs'
import { cloneRig } from '@/game/gfx/kit'
import { castOf, makeDresser } from '@/game/gfx/sculpt/live'

const file = (n: string) => castOf(new Uint8Array(gunzipSync(readFileSync(`public/models/${n}.bin`))))
afterAll(() => { setRigDresser(null) })

/** Owner, 2026-12-30: nobody is left in the old drawn look. Asked of the shipped files, through the game's own way of dressing them. */
it('every enemy, boss, summon and person wears a sculpt', () => {
  const all = ['film', 'land', 'gnomes', 'first', 'cast'].map(file)
  const d = makeDresser({ whole: new Map(all.flatMap(c => [...c.whole])), kit: new Map(all.flatMap(c => [...c.kit])) })
  const drawn = new Set<string>(), met = new Set<string>()
  setRigDresser({
    ...d, fit: () => {},
    prewarm: (template, who) => {
      const rig = cloneRig(template), was = rig.mesh.geometry
      met.add(who.id)
      d.dress(rig, who)
      if (rig.mesh.geometry === was) drawn.add(who.id)
    }
  })
  for (const id of [...Object.keys(ENEMY_BY_ID), ...Object.keys(MINIONS), ...Object.keys(LOOKS), 'mimic:wood', 'mimic:iron', 'mimic:gold']) for (const job of prewarmKinds([id])) job()
  expect(met.size).toBeGreaterThan(150)
  expect([...drawn].sort()).toEqual([])
}, 60_000)
