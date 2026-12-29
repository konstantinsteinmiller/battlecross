// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { Frustum, InstancedMesh, Matrix4, Mesh, PerspectiveCamera, Quaternion, Scene, Vector3, type BufferGeometry } from 'three'
import { readFileSync } from 'node:fs'
import { stubCanvas, trisOfScene, type Tri } from './zfightTools'
import { StillBake } from '@/game/gfx/stillBake'
import { StillCull, markStill } from '@/game/gfx/cull'
import { celVC, celVCInst, outlineMat } from '@/game/gfx/cel'
import { dropBuried } from '@/game/gfx/buried'
import { dropUnseen } from '@/game/gfx/unseen'
import { merge, paint, sph, xform } from '@/game/gfx/kit'
import { CAM_FOV, CAM_PITCH } from '@/game/engine/camera'
import { mulberry32 } from '@/game/sim/rng'

/**
 * Triangles nobody can see are not drawn (owner, 2026-12-26: 55k triangles by the ambush): faces that point away from every view of
 * the fixed camera (`gfx/stillBake.ts`), faces buried in a neighbour (`gfx/buried.ts`), and a level merged whole, not only the part
 * that was on screen as the merge began.
 */
stubCanvas()

const ball = (): BufferGeometry => paint(sph(0.8, 12, 9), '#4fa84a')
const trisOf = (g: BufferGeometry): number => (g.getIndex()?.count ?? g.getAttribute('position').count) / 3

const grove = (): Scene => {
  const scene = new Scene()
  const g = ball()
  const n = 60
  const lit = markStill(new InstancedMesh(g, celVCInst(), n))
  const line = markStill(new InstancedMesh(g, outlineMat(undefined, undefined, true), n))
  const m = new Matrix4()
  for (let i = 0; i < n; i++) {
    m.compose(new Vector3((i % 10) * 4, 0.8, Math.floor(i / 10) * 4), new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), i), new Vector3(1, 1 + (i % 3) * 0.2, 1))
    lit.setMatrixAt(i, m)
    line.setMatrixAt(i, m)
  }
  scene.add(lit, line)
  return scene
}

const facesEye = (t: Tri, eye: Vector3): number => t.nx * (eye.x - t.ax) + t.ny * (eye.y - t.ay) + t.nz * (eye.z - t.az)
const keyOf = (t: Tri): string => [t.ax, t.ay, t.az, t.bx, t.by, t.bz, t.cx, t.cy, t.cz].map(v => v.toFixed(3)).join()

describe('the faces no view can see', () => {
  it('are left out, a good part of them, and none of them faces the eye in any view the game has', async () => {
    const whole = new StillBake()
    await whole.bake(grove(), undefined, undefined, undefined, true)
    const shed = new StillBake()
    await shed.bake(grove())
    expect(whole.unseen).toBe(0)
    const all = whole.root.children as Mesh[]
    const kept = shed.root.children as Mesh[]
    const sum = (l: Mesh[]): number => l.reduce((a, m) => a + trisOf(m.geometry), 0)
    expect(sum(kept) + shed.unseen).toBe(sum(all))
    expect(shed.unseen / sum(all)).toBeGreaterThan(0.12)
    for (const hull of [false, true]) {
      const side = (l: Mesh[]): Mesh[] => l.filter(m => (m.material as { side: number }).side === (hull ? 1 : 0))
      const have = new Set(side(kept).flatMap(m => trisOfScene(new Mesh(m.geometry, celVC()), [], 1e9)).map(keyOf))
      const gone = side(all).flatMap(m => trisOfScene(new Mesh(m.geometry, celVC()), [], 1e9)).filter(t => !have.has(keyOf(t)))
      expect(gone.length).toBeGreaterThan(50)
      for (const aspect of [0.46, 1.78, 2.4, 3.5]) {
        const cam = new PerspectiveCamera(CAM_FOV, aspect, 0.5, 300)
        for (const [x, z] of [[0, 0], [18, 10], [36, 20]] as const) {
          cam.position.set(x, 24 * Math.sin(CAM_PITCH), z + 24 * Math.cos(CAM_PITCH))
          cam.lookAt(x, 0, z)
          cam.updateMatrixWorld()
          const fr = new Frustum().setFromProjectionMatrix(new Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse))
          for (const t of gone) {
            if (!fr.containsPoint(new Vector3(t.ax, t.ay, t.az))) continue
            // A lit face would have to face the eye to be drawn, a hull's to face away from it.
            if (hull) expect(facesEye(t, cam.position)).toBeGreaterThan(0)
            else expect(facesEye(t, cam.position)).toBeLessThan(0)
          }
        }
      }
    }
  })

  it('are left out of a shape before the merge too, for every turn it can stand at', () => {
    const turned = (g: BufferGeometry, a: number): BufferGeometry => xform(g, [0, 0, 0], [0, a, 0])
    const names = (g: BufferGeometry): string[] => trisOfScene(new Mesh(g, celVC()), [], 1e9).map(keyOf)
    for (const hull of [false, true]) {
      const once = dropUnseen(ball(), hull, true)
      expect(trisOf(once), 'some go').toBeLessThan(trisOf(ball()) * 0.95)
      for (let a = 0; a < 6.3; a += 0.37) {
        const whole = turned(ball(), a)
        // Whatever the turn, what stands there exactly so could spare them as well.
        const have = new Set(names(turned(once.toNonIndexed(), a))), exact = new Set(names(dropUnseen(whole, hull, false)))
        for (const t of names(whole)) if (!have.has(t)) expect(exact.has(t), `turn ${a.toFixed(2)}`).toBe(false)
      }
    }
  })

  it('the wagon chase, whose film swings the camera round, is merged whole', () => {
    expect(readFileSync('src/game/modes/zoneMode.ts', 'utf8')).toContain('}, !!this.setup.chase)')
    const src = readFileSync('src/game/modes/zoneMode.ts', 'utf8')
    expect(src).toContain('} : undefined, !!setup.chase)')
    expect(src).toContain('slice, wild, !!setup.chase)')
  })
})

describe('the merge', () => {
  it('takes the tiles that are off screen as it begins', async () => {
    const scene = new Scene()
    for (let i = 0; i < 8; i++) {
      const m = markStill(new Mesh(ball(), celVC()))
      m.position.x = i * 30
      scene.add(m)
    }
    const cull = new StillCull()
    cull.collect(scene)
    cull.update(new Frustum().setFromProjectionMatrix(new Matrix4().makeOrthographic(-5, 5, 5, -5, -50, 50)))
    expect(scene.children.filter(o => o.visible).length).toBeLessThan(8)
    cull.showAll()
    const bake = new StillBake()
    await bake.bake(scene)
    expect(bake.replaced).toBe(8)
    // The scene asks for it right before its merge.
    expect(readFileSync('src/game/modes/zoneMode.ts', 'utf8').replace(/\r\n/g, '\n')).toMatch(/this\.still\.showAll\(\)\n\s+try \{ await this\.baked\.bake\(/)
  })
})

describe('buried faces', () => {
  it('go, and what is left still covers the shape from outside', () => {
    const parts = [ball(), xform(ball(), [0.6, 0.3, 0])]
    const out = dropBuried(parts)
    const before = parts.reduce((a, g) => a + trisOf(g), 0)
    const after = out.reduce((a, g) => a + trisOf(g), 0)
    expect(after).toBeLessThan(before * 0.9)
    // From every side a ray at the shape meets a face of what is left exactly where it met the whole.
    const first = (ts: Tri[], o: Vector3, d: Vector3): number => {
      let best = Infinity
      for (const t of ts) {
        const e1 = new Vector3(t.bx - t.ax, t.by - t.ay, t.bz - t.az), e2 = new Vector3(t.cx - t.ax, t.cy - t.ay, t.cz - t.az)
        const p = d.clone().cross(e2), det = e1.dot(p)
        if (Math.abs(det) < 1e-9) continue
        const s = o.clone().sub(new Vector3(t.ax, t.ay, t.az)), u = s.dot(p) / det
        if (u < 0 || u > 1) continue
        const q = s.cross(e1), v = d.dot(q) / det
        if (v < 0 || u + v > 1) continue
        const k = e2.dot(q) / det
        if (k > 0 && k < best) best = k
      }
      return best
    }
    const a = trisOfScene(new Mesh(merge(parts), celVC()), [], 1e9)
    const b = trisOfScene(new Mesh(merge(out), celVC()), [], 1e9)
    const rnd = mulberry32(7)
    for (let i = 0; i < 300; i++) {
      const o = new Vector3(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).normalize().multiplyScalar(4)
      const d = new Vector3(0.3 + (rnd() - 0.5) * 1.6, (rnd() - 0.5) * 1.6, (rnd() - 0.5) * 1.6).sub(o).normalize()
      const x = first(a, o, d), y = first(b, o, d)
      if (Number.isFinite(x)) expect(y).toBeCloseTo(x, 4)
      else expect(y).toBe(Infinity)
    }
  })

  it('a part that stands clear is returned as it came', () => {
    const parts = [ball(), xform(ball(), [5, 0, 0])]
    expect(dropBuried(parts)).toEqual(parts)
  })
})

describe('the perf overlay', () => {
  beforeEach(() => { vi.resetModules() })
  it('counts per frame of the game, not per render pass', async () => {
    const info = { render: { calls: 0, triangles: 0, frame: 0 } }
    vi.doMock('@/game/engine/renderer', async (orig) => ({ ...(await orig<object>()), hasRenderer: () => true, getRenderer: () => ({ info }) }))
    const { notePerfFrame, perfSnapshot } = await import('@/game/engine/perfReport')
    // Four passes a frame: 100 draws and 80,000 triangles in all.
    for (let f = 0; f < 200; f++) { info.render.calls += 100; info.render.triangles += 80000; info.render.frame += 4; notePerfFrame(f * 16.7) }
    expect(perfSnapshot().calls).toBeGreaterThan(95)
    expect(perfSnapshot().calls).toBeLessThan(105)
    expect(perfSnapshot().tris).toBeGreaterThan(76000)
    vi.doUnmock('@/game/engine/renderer')
  })
})
