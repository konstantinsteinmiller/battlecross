import { Vector3 } from 'three'
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { __resetSceneQuality } from '@/game/engine/quality'
import { CLOTH_BONES, NODES, clothCape } from '@/game/gfx/cloth/capeGeo'
import { setCapeWorld, type CapeBody } from '@/game/gfx/cloth/capeSim'
import { capePhysics } from '@/game/gfx/cloth/flag'
import { animate } from '@/game/gfx/rigs/anim'
import { disposeRigView, makeRigView } from '@/game/gfx/rigs/index'
import { labUnit } from '@/game/gfx/rigs/labCatalogue'
import { BACK_AT, BACK_WAY, backZ } from '@/game/gfx/rigs/townHold'
import { assemble, dressRig } from '@/game/gfx/sculpt/assemble'
import { withGrips } from '@/game/gfx/sculpt/grips'
import type { KitParts } from '@/game/gfx/sculpt/kit'
import { meshChecks } from '@/game/gfx/sculpt/verify'
import { CELL, SOLID_TERRAIN, createGrid, setBlocks, setCellBit, type Grid } from '@/game/sim/grid'
import { describe1, findFights, trisOf } from '../game/zfightTools'
import { capeRun } from './capeTools'
import { KIT_CAST, dressed, readKitFile } from './sculptKitCast'

/** Capes as cloth (#302): when they are, what they are made of, and that they go through neither their wearer nor what stands about. */
let kit: KitParts
beforeAll(async () => { kit = await readKitFile('low') }, 60_000)
const who = (id: string) => KIT_CAST.find(d => d.id === id)!
const caped = (id: string) => {
  const d = who(id), { bones, geo, opts } = dressed(d, kit)
  return { d, bones, geo, opts, a: assemble(geo, d.look, bones, { ...opts, cape: true }) }
}

describe('the flag (VITE_APP_USE_CAPE_PHYSICS)', () => {
  afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); __resetSceneQuality() })
  const at = (search: string): void => { vi.stubGlobal('location', { search }); vi.stubGlobal('window', { location: { search }, matchMedia: () => ({ matches: false }) }); __resetSceneQuality() }
  const on = (search: string): boolean => { at(search); return capePhysics() }

  it('never on a weak device, and either way by hand on a dev server', async () => {
    expect(on('?scenery=low')).toBe(false)
    expect(on('?scenery=low&cape=1')).toBe(true)
    expect(on('?scenery=full&cape=0')).toBe(false)
    for (const flag of ['true', 'false']) {
      vi.resetModules()
      vi.stubEnv('VITE_APP_USE_CAPE_PHYSICS', flag)
      at('?scenery=full')
      expect((await import('@/game/gfx/cloth/flag')).capePhysics(), flag).toBe(flag === 'true')
    }
  })

  it('off, a sculpt is what it was: no net, no bone, no triangle more', () => {
    const { d, bones, geo, opts, a } = caped('look:goblinKing')
    const plain = assemble(geo, d.look, bones, opts)
    expect(plain.cape).toBeUndefined()
    expect(plain.tris).toBeLessThan(a.tris)
    const v = makeRigView(labUnit(d.c), d.look, null)
    dressRig(v.rig, plain)
    expect(v.rig.cape).toBeUndefined()
    expect(v.rig.mesh.skeleton.bones.some(b => CLOTH_BONES.includes(b.name))).toBe(false)
    disposeRigView(v)
  })
})

describe('the net', () => {
  it('every cape of the kit: closed, on known bones, some 250 triangles more at the most, no two faces in one plane', () => {
    let n = 0
    for (const d of KIT_CAST) {
      const { bones, geo, opts } = dressed(d, kit), cloth = clothCape(geo)
      if (!cloth) continue
      n++
      expect(meshChecks(cloth.geo, [...withGrips(bones), ...CLOTH_BONES]).filter(x => !x.ok), d.id).toEqual([])
      expect((cloth.geo.index.length - geo.index.length) / 3, d.id).toBeLessThanOrEqual(260)
      if (n % 6 === 0) expect(findFights(trisOf(assemble(geo, d.look, bones, { ...opts, cape: true }).geometry, null, d.id, [], 'rig'), 0.003, 0.004, 8).map(describe1), d.id).toEqual([])
    }
    expect(n).toBeGreaterThan(25)
  }, 60_000)
})

describe('in motion', () => {
  it('no cape is inside out: every node is turned as its wearer is drawn (rigs are drawn mirrored)', () => {
    const { d, a } = caped('look:goblinKing')
    const u = labUnit(d.c), v = makeRigView(u, d.look, null)
    dressRig(v.rig, a)
    for (let i = 0; i < 40; i++) animate(v, u, 0, 0, i / 60, 1 / 60)
    v.rig.root.updateMatrixWorld(true)
    const { bones, boneInverses } = v.rig.mesh.skeleton, hand = Math.sign(v.rig.mesh.matrixWorld.determinant())
    const turned = bones.map((b, i) => [b.name, b.matrixWorld.determinant() * boneInverses[i]!.determinant()] as const).filter(([n]) => n.startsWith('cloth'))
    expect(turned.length).toBe(NODES)
    expect(turned.filter(([, det]) => Math.sign(det) !== hand).map(([n]) => n)).toEqual([])
    disposeRigView(v)
  })

  const HARD = /^(idle|walk|run|attack:\d|cast:(leap|cleave|roll)|react:(spawn|knockdown|death)|town:(sit|hammer))$/
  // (Measured 2026-12-25 over every animation of eight figures: 0 to 0.3 % of the frames with a point inside, the deepest 25 mm.)
  it.each(['look:mayorBrenna', 'look:goblinKing', 'look:chronicler', 'look:sbMasterAegis'])('%s: the cape stays out of its wearer, whole and no longer than it is', (id) => {
    const { d, bones, a } = caped(id)
    const names = [...withGrips(bones), ...CLOTH_BONES]
    const si = a.geometry.attributes.skinIndex!, sw = a.geometry.attributes.skinWeight!
    const r = capeRun(d.c, d.look, a, i => [0, 1, 2, 3].some(k => sw.getComponent(i, k) > 0 && names[si.getComponent(i, k)]!.startsWith('cloth')), 16, HARD)
    expect(r.frames).toBeGreaterThan(50)
    expect(r.broken, r.drawn).toBe(false)
    expect(r.stretch, r.drawn).toBeLessThan(1.14)
    expect(r.bad / r.frames, r.at).toBeLessThan(0.02)
    expect(r.deep, r.at).toBeLessThan(0.03)
  }, 60_000)
})

describe('whatever the frame', () => {
  const swing = (id: string, dt: number, before?: (v: ReturnType<typeof makeRigView>) => void) => {
    const { d, a } = caped(id)
    const u = labUnit(d.c), v = makeRigView(u, d.look, null)
    dressRig(v.rig, a)
    for (let t = 0; t < 4; t += dt) { Object.assign(u, { anim: t % 2 < 1 ? 'run' : 'idle', vz: t % 2 < 1 ? 5 : 0, facing: Math.floor(t) * 2 }); before?.(v); animate(v, u, 0, 0, t, dt) }
    return v
  }
  it.each([1 / 144, 1 / 30, 1 / 12, 0.1])('a frame of %f s: whole, and no longer than it is', (dt) => {
    const v = swing('look:warden', dt), c = v.rig.cape!, s = Math.cbrt(Math.abs(v.rig.mesh.matrixWorld.determinant()))
    for (let n = 5; n < NODES; n++) {
      const top = (n % 5) * 3, L = Math.hypot(c.p[n * 3]! - c.p[top]!, c.p[n * 3 + 1]! - c.p[top + 1]!, c.p[n * 3 + 2]! - c.p[top + 2]!) / s
      expect(L).toBeLessThan(c.hang[n]! * 1.13)
    }
    disposeRigView(v)
  })

  it.each(['look:warden', 'look:sbMasterAegis'])('%s: a weapon slung on the back lies over the cape, not in it', (id) => {
    /** How far behind the slung haft (toward the camera at his back) the nodes near it come, metres. */
    const over = (stow: number): number => {
      const v = swing(id, 1 / 60, (w) => { w.stow = stow }), c = v.rig.cape!, m = v.rig.bones.torso!.matrixWorld.clone().invert(), p = new Vector3()
      let most = -Infinity
      for (let n = 5; n < 20; n++) {
        p.set(c.p[n * 3]!, c.p[n * 3 + 1]!, c.p[n * 3 + 2]!).applyMatrix4(m)
        const k = (p.y - BACK_AT.y) / BACK_WAY.y, side = Math.sign(v.rig.rest.armR!.p.x) || 1
        if (Math.abs(p.x - (BACK_AT.x + BACK_WAY.x * k) * side) < 0.06) most = Math.max(most, backZ(v) + BACK_WAY.z * k - p.z)
      }
      disposeRigView(v)
      return most
    }
    expect(over(1)).toBeLessThan(0)
  })
})

describe('the place', () => {
  afterEach(() => setCapeWorld(null))
  /** Four seconds of a run on the spot with the back to −X (the cape trails there): the furthest any node came, world metres. */
  const trail = (grid: Grid | null, others: CapeBody[] = []) => {
    const { d, a } = caped('look:mayorBrenna')
    const u = labUnit(d.c), v = makeRigView(u, d.look, null), at = 5.5 * CELL
    dressRig(v.rig, a)
    setCapeWorld(grid, others)
    let minX = Infinity, minY = Infinity, near = Infinity
    for (let i = 0; i < 240; i++) {
      Object.assign(u, { anim: 'run', vx: 5, vz: 0, facing: Math.PI / 2, x: at, z: at, px: at, pz: at })
      animate(v, u, at, at, i / 60, 1 / 60)
      const c = v.rig.cape!
      if (i > 60) for (let n = 5; n < NODES; n++) {
        const x = at + c.p[n * 3]!, z = at + c.p[n * 3 + 2]!
        minX = Math.min(minX, x); minY = Math.min(minY, c.p[n * 3 + 1]!)
        for (const o of others) near = Math.min(near, Math.hypot(x - o.x, z - o.z) / o.r)
      }
    }
    disposeRigView(v)
    return { back: at - minX, minY, near }
  }

  it('hangs free where nothing is, and never under the ground', () => {
    const r = trail(null)
    expect(r.back).toBeGreaterThan(0.76)
    expect(r.minY).toBeGreaterThan(0)
  })

  it('goes through no wall behind the wearer', () => {
    const g = createGrid(12, 12)
    for (let j = 0; j < 12; j++) setCellBit(g, 4, j, SOLID_TERRAIN, true)
    // (The wall's face is half a cell behind him.)
    expect(trail(g).back).toBeLessThan(CELL / 2 + 0.03)
  })

  it('goes through no furniture and nobody close behind', () => {
    const g = createGrid(12, 12), at = 5.5 * CELL
    setBlocks(g, [{ x0: at - 1.4, x1: at - 0.55, z0: at - 1, z1: at + 1 }])
    expect(trail(g).back).toBeLessThan(0.6)
    expect(trail(createGrid(12, 12), [{ x: at - 0.8, z: at, r: 0.3, h: 1.4 }]).near).toBeGreaterThan(0.93)
  })
})
