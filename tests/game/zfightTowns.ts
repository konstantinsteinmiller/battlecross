import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { Scene, type Object3D } from 'three'
import { bareParts, setTownParts, type TownParts } from '@/game/gfx/sculpt/townParts'
import { stubCanvas, trisOf, trisOfMesher, trisOfScene, findFights, describe1, type Tri } from './zfightTools'

/** The towns' part of `zfight.test.ts`, for the drawn towns and for the sculpted ones (#310): each in a file of its own, side by side. */
stubCanvas()

const fights = (tris: Tri[], tol = 0.006): string[] => findFights(tris, tol, 0.004, 8).map(describe1)

export const townFights = (name: string, load: () => TownParts | null): void => describe(`z-fighting: ${name}`, () => {
  let parts: TownParts | null = null
  beforeEach(() => { parts ??= load(); setTownParts(parts); bareParts.clear() })
  // (A sculpted part placed without a colour stands there white, as the used-up ore did.)
  afterEach(() => { setTownParts(null); expect([...bareParts], 'parts placed without a colour: white').toEqual([]) })

  it('every house archetype, whole and ruined, closed and with its room', async () => {
    const { buildHouse } = await import('@/game/gfx/houses')
    const { newKit } = await import('@/game/gfx/archKit')
    const kinds = ['cottage', 'townhouse', 'workshop', 'tavern', 'hall', 'chapel'] as const
    const jobs = ['scholar', 'healer', 'merchant', 'rogue', 'tinker', 'noble', 'alchemist'] as const
    const bad: string[] = []
    for (const style of ['rural', 'mercantile', 'mountain'] as const) {
      for (const ruined of [false, true]) {
        for (const kind of kinds) {
          for (const inside of [false, true]) {
            if (inside && kind === 'workshop') continue
            for (const storeys of [1, 2] as const) {
              const tris: Tri[] = []
              for (let s = 0; s < 3; s++) {
                const k = newKit()
                const cw = kind === 'cottage' ? 4 : 6
                // The door where the town puts it: the middle cell, or the one left of it.
                const h = { kind, i0: 0, j0: 0, cw, cd: inside ? 5 : 4, doorI: Math.floor(cw / 2) - (s % 2), inside, owner: '', owners: [], sign: kind === 'tavern' ? 'tavern' : 'smith', cls: 'pyro', storeys, setback: false, seed: 1000 + s * 77, yard: null, row: 0 } as never
                const o = buildHouse(k, h, { style, ruined, low: false, x: s * 30, y: 0, z: 0, job: jobs[s % jobs.length], cls: 'pyro' })
                for (const [nm, kit] of [['base', k], ['cut', o.cut], ['room', o.room], ['clutter', o.clutter]] as const) {
                  if (kit) for (const [ln, m] of [['hull', kit.hull], ['detail', kit.detail], ['glow', kit.glow]] as const) trisOfMesher(m, `${nm}.${ln}`, tris)
                }
              }
              const f = fights(tris)
              if (f.length) bad.push(`${style} ${kind}${ruined ? ' ruined' : ''}${inside ? ' inside' : ''} ${storeys}st: ${f.join(' | ')}`)
            }
          }
        }
      }
    }
    expect(bad).toEqual([])
  }, 300_000)

  it('every room story: home, taproom, healer, shop, a school of each class; whole and ruined, either hand', async () => {
    const { buildHouse } = await import('@/game/gfx/houses')
    const { newKit } = await import('@/game/gfx/archKit')
    const { CLASS_IDS } = await import('@/game/data/skills')
    // [label, kind, cw, cd, job, cls]
    const rooms: Array<[string, 'cottage' | 'townhouse' | 'tavern' | 'hall' | 'chapel', number, number, string | undefined, string | undefined]> = [
      ['home', 'cottage', 4, 4, undefined, undefined], ['home (town house)', 'townhouse', 5, 4, undefined, undefined],
      ['taproom', 'tavern', 7, 5, undefined, undefined], ['taproom (shallow)', 'tavern', 7, 4, undefined, undefined],
      ['healer', 'chapel', 5, 5, 'healer', undefined], ['shop', 'townhouse', 5, 4, 'merchant', undefined],
      ...CLASS_IDS.map(cls => [`school ${cls}`, 'hall', 7, 5, undefined, cls] as [string, 'hall', number, number, undefined, string])
    ]
    const bad: string[] = []
    for (const [label, kind, cw, cd, job, cls] of rooms) {
      for (const style of ['rural', 'mercantile', 'mountain'] as const) {
        for (const ruined of [false, true]) {
          const tris: Tri[] = []
          for (let s = 0; s < 2; s++) {
            const k = newKit()
            // The door where the town puts it (the middle cell, or one left of it in an
            // even house): the second house is a cell narrower, the work wall on its other side.
            const w = s ? cw - 1 : cw
            const h = { kind, i0: s, j0: 0, cw: w, cd, doorI: s + Math.floor(w / 2) - (w % 2 === 0 ? 1 : 0), inside: true, owner: '', owners: [], sign: '', cls, storeys: 1, setback: false, seed: 300 + s * 31, yard: null, row: 0 } as never
            const o = buildHouse(k, h, { style, ruined, low: false, x: s * 30, y: 0, z: 0, job: job as never, cls: cls as never })
            for (const [nm, kit] of [['base', k], ['cut', o.cut], ['room', o.room], ['clutter', o.clutter]] as const) {
              if (kit) for (const [ln, m] of [['hull', kit.hull], ['detail', kit.detail], ['glow', kit.glow]] as const) trisOfMesher(m, `${nm}.${ln}`, tris)
            }
          }
          const f = fights(tris)
          if (f.length) bad.push(`${label} ${style}${ruined ? ' ruined' : ''}: ${f.join(' | ')}`)
        }
      }
    }
    expect(bad).toEqual([])
  }, 300_000)

  it('every town prop', async () => {
    const { newKit } = await import('@/game/gfx/archKit')
    const { buildProp } = await import('@/game/gfx/townProps')
    const kinds = ['well', 'fountain', 'stall', 'board', 'bench', 'table', 'barrel', 'crates', 'cart', 'hay', 'lamp', 'tree', 'dummy', 'stone', 'rack', 'anvil', 'trough', 'woodpile', 'laundry', 'garden', 'campfire', 'brazier', 'rubble', 'signpost', 'bush', 'planter', 'barrels', 'gate', 'armorStand', 'ore', 'chalk', 'spill'] as const
    const bad: string[] = []
    for (const style of ['rural', 'mercantile', 'mountain'] as const) {
      for (const ruined of [false, true]) {
        for (const kind of kinds) {
          const k = newKit()
          // Both variants: w 3 / v 5, and w 1 / v 4 (a taproom's table with a pack, the broken cart).
          buildProp(k, { kind, x: 0, z: 0, rot: 0.3, w: 3, v: 5, cells: [] }, { style, ruined, low: false, gy: () => 0 })
          buildProp(k, { kind, x: 9, z: 0, rot: 0.3, w: 1, v: 4, cells: [] }, { style, ruined, low: false, gy: () => 0 })
          const tris: Tri[] = []
          for (const [ln, m] of [['hull', k.hull], ['detail', k.detail], ['glow', k.glow]] as const) trisOfMesher(m, `${kind}.${ln}`, tris)
          const f = fights(tris)
          if (f.length) bad.push(`${style} ${kind}${ruined ? ' ruined' : ''}: ${f.join(' | ')}`)
        }
      }
    }
    expect(bad).toEqual([])
  }, 120_000)

  it('every town as built, rooms open; and no ground drawn under a building', async () => {
    const { generateTown } = await import('@/game/sim/townGen')
    const { TOWNS } = await import('@/game/data/zones')
    const { buildTerrain } = await import('@/game/gfx/terrain')
    const { TownView } = await import('@/game/gfx/townView')
    const { setGround, groundAt } = await import('@/game/gfx/ground')
    const { Sim } = await import('@/game/sim/world')
    const slice = async (): Promise<void> => {}
    const bad: string[] = []
    for (const [t, flags] of [['sunford', []], ['oakhaven', []], ['ironhold', []], ['silverbridge', []], ['oakhaven', ['oakhavenFallen']]] as const) {
      const name = `${t}${flags.length ? ' (fallen)' : ''}`
      const plan = generateTown(TOWNS[t], new Set(flags), 7)
      setGround({ w: plan.w, h: plan.h, height: plan.height })
      const scene = new Scene()
      await buildTerrain(plan, flags.length ? 'ruin' : 'town', scene, slice)
      const ground = scene.children.slice()
      const sim = new Sim({ seed: 7, w: plan.w, h: plan.h, level: 1, difficulty: 1, mode: 'town', zone: t })
      const v = await TownView.build(plan, sim, scene, slice, {} as never, parts)
      // Every room open, as the hero sees it from inside; the animals at their
      // homes (the first frame puts them there).
      const tv = v as unknown as { cuts: Array<{ room: { visible: boolean } | null; clutter: { visible: boolean } | null }>; animals: Array<{ obj: Object3D; x: number; z: number }> }
      for (const c of tv.cuts) { if (c.room) c.room.visible = true; if (c.clutter) c.clutter.visible = true }
      for (const a of tv.animals) a.obj.position.set(a.x, groundAt(a.x, a.z), a.z)
      const f = fights(trisOfScene(scene, [], 300))
      if (f.length) bad.push(`${name}: ${f.join(' | ')}`)

      // The terrain draws nothing at ground height inside a footprint (the
      // land sheet far below it is no matter: the house's pad covers it).
      const terrainTris: Tri[] = []
      for (const o of ground) trisOfScene(o, terrainTris, 0)
      for (const b of plan.buildings) {
        const x0 = b.x - b.w / 2 + 0.05, x1 = b.x + b.w / 2 - 0.05
        const z0 = b.z - b.d / 2 + 0.05, z1 = b.z + b.d / 2 - 0.05
        const under = terrainTris.filter((q) => {
          const cx = (q.ax + q.bx + q.cx) / 3, cy = (q.ay + q.by + q.cy) / 3, cz = (q.az + q.bz + q.cz) / 3
          return cx > x0 && cx < x1 && cz > z0 && cz < z1 && cy > groundAt(cx, cz) - 0.1
        })
        if (under.length) bad.push(`${name}: ${under.length} ground faces under the building at ${b.x}, ${b.z}`)
      }

      // And the house closes it: its pad (or its floor, plinth, walls) covers
      // every point of the footprint, the relief applied.
      const town: Tri[] = []
      scene.traverse((o: Object3D) => {
        const m = o as Mesh
        if (m.isMesh && (o.name === 'town' || o.parent?.name === 'town')) trisOf(m.geometry, m.matrixWorld, 'town', town)
      })
      const ups = town.filter(q => q.ny > 0.9)
      const cell = new Map<string, Tri[]>()
      for (const q of ups) {
        const i0 = Math.floor(Math.min(q.ax, q.bx, q.cx)), i1 = Math.floor(Math.max(q.ax, q.bx, q.cx))
        const j0 = Math.floor(Math.min(q.az, q.bz, q.cz)), j1 = Math.floor(Math.max(q.az, q.bz, q.cz))
        for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const k = `${i},${j}`; const l = cell.get(k); if (l) l.push(q); else cell.set(k, [q]) }
      }
      const inside = (q: Tri, x: number, z: number): boolean => {
        const d = (ax: number, az: number, bx: number, bz: number): number => (bx - ax) * (z - az) - (bz - az) * (x - ax)
        const s1 = d(q.ax, q.az, q.bx, q.bz), s2 = d(q.bx, q.bz, q.cx, q.cz), s3 = d(q.cx, q.cz, q.ax, q.az)
        return (s1 >= -1e-9 && s2 >= -1e-9 && s3 >= -1e-9) || (s1 <= 1e-9 && s2 <= 1e-9 && s3 <= 1e-9)
      }
      for (const b of plan.buildings) {
        const pad = groundAt(b.x, b.z)
        let holes = 0
        for (let x = b.x - b.w / 2 + 0.03; x < b.x + b.w / 2; x += 0.2) {
          for (let z = b.z - b.d / 2 + 0.03; z < b.z + b.d / 2; z += 0.2) {
            const list = cell.get(`${Math.floor(x)},${Math.floor(z)}`) ?? []
            if (!list.some(q => inside(q, x, z) && Math.abs(q.ay - pad) < 0.02)) holes++
          }
        }
        if (holes) bad.push(`${name}: ${holes} points of the building at ${b.x}, ${b.z} with no pad under them`)
      }
    }
    expect(bad).toEqual([])
  }, 300_000)
})
