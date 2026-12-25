import { Box3, Vector3 } from 'three'
import { describe, expect, it } from 'vitest'
import { animate } from '@/game/gfx/rigs/anim'
import { driveAnim, labAnims, labUnit } from '@/game/gfx/rigs/labCatalogue'
import { reachOf, type Layer } from '@/game/gfx/sculpt/fit'
import { HAT, SKULL_AT, UNDER_HAT, type KitSpan } from '@/game/gfx/sculpt/kit'
import type { SculptGeo } from '@/game/gfx/sculpt/partGeo'
import { ROLES } from '@/game/gfx/sculpt/roles'
import { KIT_CAST, dressed, readKitFile } from './sculptKitCast'

/**
 * What is worn over something lies over it, and what is carried on the palm is over the palm (the owner, 2026-12-24: foreheads
 * through caps and helmets, a cape through the shoulder pads, orbs and books beside the head).
 */
const layer = (g: SculptGeo, spans: KitSpan[], re: RegExp): Layer => ({ pos: g.pos, tris: spans.filter(s => re.test(s.id)).flatMap(s => Array.from(g.index.subarray(s.i, s.i + s.m))) })
/**
 * The most `under` reaches past `over` (metres): against the farthest of the direction's neighbours, for a direction is six degrees
 * wide, and not along `over`'s own edge.
 */
const AZ = 64, EL = 32
const through = (over: Float32Array, under: Float32Array): number => {
  let most = 0
  for (let e = 1; e < EL - 2; e++) for (let a = 0; a < AZ; a++) {
    const u = under[e * AZ + a]!
    if (u <= 0) continue
    let far = 0, edge = false
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const o = over[(e + j) * AZ + (a + i + AZ) % AZ]!; if (o <= 0) edge = true; far = Math.max(far, o) }
    if (!edge) most = Math.max(most, u - far)
  }
  return most
}

describe.each(['high', 'low'] as const)('layers of the assembled people (%s)', level => {
  it('no scalp comes through hair, no head through a hat, no back through a cape', async () => {
    const kit = await readKitFile(level), bad: string[] = []
    for (const d of KIT_CAST) {
      const { geo, spans } = dressed(d, kit)
      const goblin = d.look.ears === 'goblin'
      const hat = layer(geo, spans, HAT)
      if (hat.tris.length) {
        // The crown of the head: the ears and the locks before them hang out of a hat.
        const t = through(reachOf(hat, SKULL_AT), reachOf(layer(geo, spans, UNDER_HAT), SKULL_AT, (x, y) => y < SKULL_AT[1] + 0.05 || (goblin && Math.abs(x) > 0.14)))
        if (t > 0.004) bad.push(`${d.id}: ${(t * 1000).toFixed(0)} mm through the hat`)
      }
      const hair = layer(geo, spans, /^hair_/)
      if (hair.tris.length) {
        const t = through(reachOf(hair, SKULL_AT), reachOf(layer(geo, spans, /^face_/), SKULL_AT, (_x, y) => y < SKULL_AT[1] + 0.06))
        if (t > 0.001) bad.push(`${d.id}: ${(t * 1000).toFixed(0)} mm of scalp through the hair`)
      }
      const cape = layer(geo, spans, /^cape_/), c = [0, 0.66, 0.02]
      if (cape.tris.length) {
        const t = through(reachOf(cape, c, (_x, _y, z) => z > -0.05), reachOf(layer(geo, spans, /^body_/), c, (x, y, z) => z > -0.05 || y < 0.52 || Math.abs(x) > 0.14))
        if (t > 0.004) bad.push(`${d.id}: ${(t * 1000).toFixed(0)} mm through the cape`)
      }
    }
    expect(bad).toEqual([])
  }, 60000)
})

describe('a book or an orb lies on the open palm', () => {
  const carriers = KIT_CAST.filter(d => d.look.off === 'tome' || d.look.off === 'orb')
  it('has carriers to check', () => { expect(carriers.length).toBeGreaterThan(12) })
  it('a book has its spine on the holder\'s left', async () => {
    const kit = await readKitFile('low'), p = new Vector3()
    for (const d of carriers.filter(x => x.look.off === 'tome')) {
      const { v, geo, bones } = dressed(d, kit), u = labUnit(d.c), inv = v.rig.mesh.skeleton.boneInverses[bones.indexOf('offhand')]!
      for (let k = 0; k < 40; k++) animate(v, u, 0, 0, k / 30, 1 / 30)
      v.rig.root.updateMatrixWorld(true)
      // The pages are the one part of it with a colour of its own.
      const pages = new Box3(), book = new Box3()
      for (let i = 0; i < geo.pos.length / 3; i++) if (geo.joints[geo.joint[i * 4]!] === 'offhand') { p.fromArray(geo.pos, i * 3).applyMatrix4(inv); book.expandByPoint(p); if (ROLES[geo.role[i]!] === 'fixed') pages.expandByPoint(p) }
      const o = v.rig.bones.offhand!, a = o.localToWorld(book.getCenter(new Vector3())), b = o.localToWorld(pages.getCenter(new Vector3()))
      const left = v.rig.bones.armL!.getWorldPosition(new Vector3()).sub(v.rig.bones.armR!.getWorldPosition(new Vector3())).normalize()
      // Between the spine and the fore edge the pages lie towards the fore edge.
      expect(b.sub(a).dot(left), d.id).toBeLessThan(-0.002)
    }
  })
  it('above the hand and below the chin, standing, walking and striking', async () => {
    const kit = await readKitFile('low'), bad: string[] = [], hand = new Vector3(), head = new Vector3(), p = new Vector3()
    for (const d of carriers) {
      const { v, geo, bones } = dressed(d, kit), u = labUnit(d.c), box = new Box3()
      const off = bones.indexOf('offhand')
      const inv = v.rig.mesh.skeleton.boneInverses[off]!
      for (let i = 0; i < geo.pos.length / 3; i++) if (geo.joints[geo.joint[i * 4]!] === 'offhand' && geo.weight[i * 4]! > 0.9) box.expandByPoint(p.fromArray(geo.pos, i * 3).applyMatrix4(inv))
      if (box.isEmpty()) { bad.push(`${d.id}: nothing in the hand`); continue }
      const mid = box.getCenter(new Vector3()), scale = v.rig.root.scale.y
      let time = 0
      for (const an of labAnims(d.c, v).filter(a => /^(idle|walk|attack)/.test(a.id))) for (let t = 0; t < an.period; t += 1 / 30) {
        driveAnim(d.c, v, u, an, t); animate(v, u, 0, 0, time += 1 / 30, 1 / 30); v.rig.root.updateMatrixWorld(true)
        if (time < 0.4) continue
        v.rig.bones.handL!.getWorldPosition(hand); v.rig.bones.head!.getWorldPosition(head)
        const at = v.rig.bones.offhand!.localToWorld(p.copy(mid))
        const up = (at.y - hand.y) / scale, under = (head.y - at.y) / scale
        // (Mid-swing the hand passes the chin for a frame or two.)
        const swing = an.id.startsWith('attack')
        if (up < (swing ? 0 : 0.04) || under < (swing ? -0.03 : 0.04)) { bad.push(`${d.id} ${an.id} ${t.toFixed(2)} s: ${(up * 100).toFixed(0)} cm over the hand, ${(under * 100).toFixed(0)} cm under the head`); break }
      }
    }
    expect(bad).toEqual([])
  }, 60000)
})
