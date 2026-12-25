import { describe, expect, it } from 'vitest'
import type { BufferAttribute } from 'three'
import { ENEMY_BY_ID, MINIONS } from '@/game/data/enemies'
import { makeRigView } from '@/game/gfx/rigs/index'
import { labCharacters, labUnit } from '@/game/gfx/rigs/labCatalogue'
import { LOOKS } from '@/game/gfx/rigs/looks'

/**
 * One model in other colours (owner, 2026-12-24): the freed gnome is the gnome, the royal archer the bandit archer, the Beastcaller's
 * wolf and bear the forest's; the dragons are one model (the ally, the Void Dragon, the Elder Dragon, the intro's drake), and so are the
 * wyverns (the pack hawk is the Matriarch). Drawn and sculpted alike (`FINE_SHARED` has the sculpts).
 */
const shape = (id: string): number[] => {
  const c = labCharacters().find(x => x.id === id)!
  const look = c.kind === 'look' ? LOOKS[c.ref]! : LOOKS[(MINIONS[c.ref] ?? ENEMY_BY_ID[c.ref])!.look!]
  const v = look ? makeRigView(labUnit(c), look) : makeRigView(labUnit(c))
  return Array.from((v.rig.mesh.geometry.attributes.position as BufferAttribute).array as Float32Array)
}
const bones = (id: string): string[] => {
  const c = labCharacters().find(x => x.id === id)!
  const v = c.kind === 'look' ? makeRigView(labUnit(c), LOOKS[c.ref]!) : makeRigView(labUnit(c))
  return v.rig.mesh.skeleton.bones.map(b => b.name).sort()
}
const colours = (id: string): number[] => {
  const c = labCharacters().find(x => x.id === id)!
  const v = c.kind === 'look' ? makeRigView(labUnit(c), LOOKS[c.ref]!) : makeRigView(labUnit(c))
  return Array.from((v.rig.mesh.geometry.attributes.color as BufferAttribute).array as Float32Array)
}

describe('characters that share a model', () => {
  it.each([
    ['look:rebelGnome', 'look:gnome'], ['minion:rebelGnome', 'look:gnome'], ['look:royalArcher', 'look:banditArcher'], ['minion:archer', 'look:banditArcher'],
    ['minion:packWolf', 'enemy:wolf'], ['minion:packBear', 'enemy:denBear'], ['enemy:bearCub', 'enemy:denBear'],
    ['minion:dragonAlly', 'enemy:voidDragon'], ['enemy:elderDragon', 'enemy:voidDragon'], ['enemy:voidDrake', 'enemy:voidDragon'],
    ['minion:packHawk', 'enemy:wyvernMatriarch'], ['enemy:wyvern', 'enemy:wyvernMatriarch'], ['enemy:harpy', 'enemy:wyvernMatriarch'], ['enemy:drakeHatchling', 'enemy:wyvernMatriarch']
  ])('%s has the drawn mesh of %s', (a, b) => {
    expect(shape(a)).toEqual(shape(b))
    expect(bones(a)).toEqual(bones(b))
  })
  it.each([['look:rebelGnome', 'look:gnome'], ['look:royalArcher', 'look:banditArcher'], ['minion:packWolf', 'enemy:wolf'], ['minion:packBear', 'enemy:denBear'],
    ['minion:dragonAlly', 'enemy:voidDragon'], ['enemy:elderDragon', 'enemy:voidDragon'], ['enemy:voidDrake', 'enemy:voidDragon'], ['minion:packHawk', 'enemy:wyvernMatriarch']])('%s wears other colours than %s', (a, b) => {
    expect(colours(a)).not.toEqual(colours(b))
  })
})
