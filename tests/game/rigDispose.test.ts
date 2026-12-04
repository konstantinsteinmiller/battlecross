import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import type { Object3D, Skeleton } from 'three'
import { disposeRigView, makeRigView } from '@/game/gfx/rigs'
import { labCharacters, labLook, labUnit } from '@/game/gfx/rigs/labCatalogue'

/**
 * A rig taken off the stage frees what it holds on the GPU. Each cloned rig has its own skeletons (the body's, the outline's), and
 * a skeleton keeps a bone texture once it has been drawn: removing the rig alone left two textures per unit for the rest of the
 * session (every foe killed, every zone left). Found by the 3D lab's crowd probe (#265), where 20 rigs left 40 textures behind.
 */
const skeletons = (root: Object3D): Skeleton[] => {
  const out = new Set<Skeleton>()
  root.traverse((o) => { const s = (o as Object3D & { skeleton?: Skeleton }).skeleton; if (s) out.add(s) })
  return [...out]
}

describe('a dropped rig frees its bone textures', () => {
  const pick = (id: string) => labCharacters().find(c => c.id === id)!
  const build = (id: string) => { const c = pick(id); const look = labLook(c); return look ? makeRigView(labUnit(c), look) : makeRigView(labUnit(c)) }

  for (const id of ['hero-m', 'enemy:goblin', 'enemy:wolf']) {
    it(`${id}: its own skeletons are freed, another unit of the same look keeps its`, () => {
      const a = build(id)
      const b = build(id)
      const sa = skeletons(a.rig.root)
      const sb = skeletons(b.rig.root)
      expect(sa.length).toBeGreaterThanOrEqual(1)
      // Clones never share a skeleton (freeing one must not free the other's).
      for (const s of sa) expect(sb.includes(s)).toBe(false)
      // As a frame would: every skeleton gets its bone texture.
      for (const s of [...sa, ...sb]) s.computeBoneTexture()
      let freed = 0
      for (const s of sa) s.boneTexture!.addEventListener('dispose', () => { freed++ })
      disposeRigView(a)
      expect(freed).toBe(sa.length)
      for (const s of sa) expect(s.boneTexture).toBeNull()
      for (const s of sb) expect(s.boneTexture).not.toBeNull()
      // Twice is harmless.
      expect(() => disposeRigView(a)).not.toThrow()
    })
  }

  it('every place that drops a rig view frees it this way', () => {
    for (const f of ['src/game/modes/zoneMode.ts', 'src/game/gfx/rigs/bench.ts', 'src/components/screens/hero/HeroTurntable.vue', 'src/game/gfx/lab3d.ts']) {
      const src = readFileSync(f, 'utf8')
      expect(src, f).toContain('disposeRigView(')
      expect(src, f).not.toMatch(/rig\.material\.dispose\(\)/)
    }
  })
})
