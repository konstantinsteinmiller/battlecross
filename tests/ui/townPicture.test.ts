// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest'
import { existsSync } from 'node:fs'
import { Mesh, OrthographicCamera, Scene, Vector3, BoxGeometry, MeshBasicMaterial, Fog } from 'three'
import { TOWNS, type TownId } from '@/game/data/zones'
import { CELL } from '@/game/sim/grid'
import { TC_RIM } from '@/game/sim/town'
import { generateTown } from '@/game/sim/townGen'
import { TownPicture, framePoint, pictureSize, townFrame } from '@/game/gfx/townPicture'
import { goalMark, pinIcon, townWaysOut } from '@/components/hud/townMapPaint'
import { CLASSES } from '@/game/data/skills'
import type { ZoneMode } from '@/game/modes/zoneMode'

/** #292: the town map is the town itself, seen from straight above, and every marker stands on its person. */
const TOWN_IDS = Object.keys(TOWNS) as TownId[]
const FULL = new Set<string>()
const plans = TOWN_IDS.map(id => [id, generateTown(TOWNS[id], FULL, 7)] as const)

describe('what the map shows of a town', () => {
  for (const [id, plan] of plans) {
    it(`${id}: everybody and every house is on it, the empty ring of trees is not`, () => {
      const f = townFrame(plan)
      for (const p of plan.town!.people) {
        expect(p.x, `${id} ${p.id}`).toBeGreaterThan(f.x)
        expect(p.x, `${id} ${p.id}`).toBeLessThan(f.x + f.w)
        expect(p.z, `${id} ${p.id}`).toBeGreaterThan(f.z)
        expect(p.z, `${id} ${p.id}`).toBeLessThan(f.z + f.d)
      }
      for (const h of plan.town!.houses) {
        expect(h.i0 * CELL).toBeGreaterThanOrEqual(f.x)
        expect((h.i0 + h.cw) * CELL).toBeLessThanOrEqual(f.x + f.w)
        expect(h.j0 * CELL).toBeGreaterThanOrEqual(f.z)
        expect((h.j0 + h.cd) * CELL).toBeLessThanOrEqual(f.z + f.d)
      }
      // Its first row and column hold trees or a way out only: no more than one cell of them is kept.
      const j = f.z / CELL + 1
      expect(Array.from({ length: plan.w }, (_, i) => plan.town!.cell[j * plan.w + i]).some(c => c !== TC_RIM), id).toBe(true)
    })
  }
})

describe('the picture and the markers agree', () => {
  /** A renderer that only notes what it was asked to draw. */
  const fake = (w: number, h: number) => {
    const shots: Array<{ cam: OrthographicCamera; seen: string[]; near: number }> = []
    return {
      shots,
      domElement: document.createElement('canvas'),
      getContext: () => ({ isContextLost: () => false }),
      getDrawingBufferSize: (v: { set(x: number, y: number): unknown }) => v.set(w, h),
      clear: () => {},
      render: (s: Scene, c: OrthographicCamera) => { shots.push({ cam: c.clone(), seen: s.children.filter(o => o.visible).map(o => o.name), near: (s.fog as Fog).near }) }
    }
  }
  const drawn: number[][] = []
  beforeEach(() => {
    drawn.length = 0
    HTMLCanvasElement.prototype.getContext = (() => ({ drawImage: (...a: unknown[]) => { drawn.push(a.slice(1) as number[]) } })) as never
  })

  for (const [id, plan] of plans) {
    it(`${id}: a person's marker lies where the camera puts that person, at any height`, () => {
      const f = townFrame(plan)
      const size = pictureSize(f, 1280, 720, 1)
      const r = fake(500, 400)
      const pic = new TownPicture(f, size)
      const scene = new Scene()
      scene.fog = new Fog('#fff', 10, 20)
      for (let n = 0; n < 400 && !pic.done; n++) pic.step(r as never, scene, () => true, () => {})
      expect(pic.done).toBe(true)
      expect(scene.fog).toMatchObject({ near: 10, far: 20 })
      // The pieces cover the whole picture, edge to edge.
      expect(r.shots.length).toBe(Math.ceil(size.w / 500) * Math.ceil(size.h / 400))
      for (const p of plan.town!.people) {
        const at = framePoint(f, p.x, p.z)
        const px = (at.x / 100) * size.w
        const py = (at.y / 100) * size.h
        const k = Math.floor(py / 400) * Math.ceil(size.w / 500) + Math.floor(px / 500)
        const [, , , , dx, dy] = drawn[k]!
        for (const y of [0, 3]) {
          const v = new Vector3(p.x, y, p.z).project(r.shots[k]!.cam)
          expect(dx! + ((v.x + 1) / 2) * 500, `${id} ${p.id} across`).toBeCloseTo(px, 1)
          expect(dy! + ((1 - v.y) / 2) * 400, `${id} ${p.id} down`).toBeCloseTo(py, 1)
        }
      }
    })
  }

  it('hides what is not the town for the shot only, and takes the haze off it', () => {
    const plan = plans[0]![1]
    const scene = new Scene()
    scene.fog = new Fog('#fff', 10, 20)
    const add = (name: string, visible = true): Mesh => { const m = new Mesh(new BoxGeometry(), new MeshBasicMaterial()); m.name = name; m.visible = visible; scene.add(m); return m }
    const [town, hero, off] = [add('town'), add('hero'), add('off', false)]
    const r = fake(4000, 4000)
    new TownPicture(townFrame(plan), { w: 1024, h: 1024 }).step(r as never, scene, o => o === town, () => {})
    expect(r.shots[0]!.seen).toEqual(['town'])
    expect(r.shots[0]!.near).toBeGreaterThan(1e4)
    expect([town!.visible, hero!.visible, off!.visible]).toEqual([true, true, false])
  })

  it('never has fewer pixels than the fullscreen map can show', () => {
    for (const [, plan] of plans) {
      const f = townFrame(plan)
      for (const [w, h, dpr] of [[1280, 720, 1], [390, 844, 3], [844, 390, 3], [2560, 1440, 1], [667, 375, 2]] as const) {
        const s = pictureSize(f, w, h, dpr)
        const shown = Math.min(w, (h * f.w) / f.d) * dpr
        expect(s.w, `${w}x${h}@${dpr}`).toBeGreaterThanOrEqual(Math.floor(Math.min(shown, 2560 * Math.min(1, f.w / f.d))))
      }
    }
  })
})

describe('where to go', () => {
  const zone = (id: TownId, npcs: string[] = []): ZoneMode => ({ setup: { kind: 'town', town: id }, plan: plans.find(p => p[0] === id)![1], sim: { units: npcs.map(npc => ({ npc })) } }) as never

  it('every town shows its ways out at the edge they lead over', () => {
    for (const [id, plan] of plans) {
      const ways = townWaysOut(zone(id))
      expect(ways.length, id).toBe(plan.town!.exits.length)
      expect(ways.length, id).toBeGreaterThan(0)
      ways.forEach((w, k) => {
        const e = plan.town!.exits[k]!
        expect(w.turn, id).toBeCloseTo(e.dz > 0 ? 180 : e.dx > 0 ? 90 : -90)
        expect(e.dz > 0 ? w.y : e.dx > 0 ? w.x : 100 - w.x, id).toBeGreaterThan(94)
      })
    }
  })

  it('marks whom the goal is, or the way out when it lies beyond the town', () => {
    const z = zone('sunford', ['elderMara', 'sunfordSmith'])
    expect(goalMark(z, { id: 'smith' })).toBe('sunfordSmith')
    expect(goalMark(z, { id: 'mara' })).toBe('elderMara')
    expect(goalMark(z, { id: 'leave', place: 'hollows' })).toBe('out')
    expect(goalMark(zone('oakhaven'), { id: 'mara', place: 'sunford' })).toBe('out')
    expect(goalMark(z, { id: 'points' })).toBe('')
    expect(goalMark(z, null)).toBe('')
    // The teacher he asked to be led to comes first, where that teacher is.
    expect(goalMark(z, { id: 'leave' }, 'sunfordSmith')).toBe('sunfordSmith')
    expect(goalMark(z, { id: 'leave' }, 'nobodyHere')).toBe('out')
  })

  it('a smith, a jeweller and a trader do not look alike', () => {
    const icon = (id: string): unknown => { const n = TOWN_IDS.flatMap(t => TOWNS[t].npcs).find(x => x.id === id)!; return pinIcon('shop', n) }
    const shops = TOWN_IDS.flatMap(t => TOWNS[t].npcs).filter(n => n.role === 'shop')
    expect(icon('sunfordSmith')).toBe('anvil')
    for (const n of shops) expect(icon(n.id) === 'anvil', n.id).toBe(n.job === 'smith')
  })

  it('every class has a painted emblem for its teacher', () => {
    for (const cls of Object.keys(CLASSES)) expect(existsSync(`public/images/icons/class-${cls}.webp`), cls).toBe(true)
  })
})
