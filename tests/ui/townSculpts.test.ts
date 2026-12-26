import { createHash } from 'node:crypto'
import { appendFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { gunzipSync, gzipSync } from 'node:zlib'
import type { BufferGeometry } from 'three'
import { afterEach, beforeAll, describe, expect, it } from 'vitest'
import { TOWNS } from '@/game/data/zones'
import { newKit, type Kit } from '@/game/gfx/archKit'
import { buildHouse, roomPropsOf } from '@/game/gfx/houses'
import { buildFences, buildProp, buildTownStone } from '@/game/gfx/townProps'
import { generateTown } from '@/game/sim/townGen'
import { packSculpts, unpackSculpts } from '@/game/gfx/sculpt/pack'
import type { SculptGeo } from '@/game/gfx/sculpt/partGeo'
import version from '@/game/gfx/sculpt/town.json'
import { townItems } from '@/game/gfx/sculpt/townCatalogue'
import { setTownParts, type TownParts } from '@/game/gfx/sculpt/townParts'
import { townScenery } from '@/game/gfx/sculpt/townLive'
import { THEMES } from '@/game/gfx/terrain'
import { packedTown, readTown, TOWN_BIN } from './townTools'

/** Things that were next to nothing before: a grindstone of ten triangles and two bare pillars for a mountain gate (one each in a town), a town's
 *  wall of plain boxes (Bastion's) and hedges that were green boxes; the whole town stays within its budget, see below. */
const RICHER: Record<string, number> = { grindstone: 110, 'gate-mountain': 400, 'wall-town': 260, 'fence-mercantile': 240 }
const VERSION = resolve(__dirname, '../../src/game/gfx/sculpt/town.json')
const digest = (b: Uint8Array): string => createHash('sha1').update(b).digest('hex').slice(0, 10)

let low: Array<[string, SculptGeo]>, high: Array<[string, SculptGeo]>, parts: TownParts
beforeAll(async () => {
  [low, high] = await Promise.all([readTown('low'), readTown('high')])
  if (existsSync(TOWN_BIN)) parts = packedTown()
}, 60_000)
afterEach(() => setTownParts(null))

it('the packed town is the low-poly sculpts as they are now', () => {
  const bytes = packSculpts(low), v = digest(bytes)
  if (process.env.SCULPT_PACK_WRITE) {
    writeFileSync(TOWN_BIN, gzipSync(bytes, { level: 9 }))
    writeFileSync(VERSION, `{ "v": "${v}" }\n`)
  } else expect(version.v, 'the pack is stale: SCULPT_PACK_WRITE=1 pnpm vitest run tests/ui/townSculpts.test.ts').toBe(v)
  expect(digest(gunzipSync(readFileSync(TOWN_BIN)))).toBe(v)
  const back = unpackSculpts(bytes)
  for (const [id, g] of low) {
    const b = back.get(id)!
    expect(Array.from(b.index), id).toEqual(Array.from(g.index))
    let far = 0
    for (let i = 0; i < g.pos.length; i++) far = Math.max(far, Math.abs(g.pos[i]! - b.pos[i]!))
    expect(far, id).toBeLessThan(2e-4)
  }
})

describe('the sculpts', () => {
  it('every part has both versions, the high one within 20,000 triangles', () => {
    expect(low.map(x => x[0])).toEqual(high.map(x => x[0]))
    expect(high.filter(([, g]) => g.index.length / 3 > 20_000).map(x => x[0])).toEqual([])
    expect(high.filter(([id, g]) => g.index.length < low.find(x => x[0] === id)![1].index.length).map(x => x[0])).toEqual([])
  })

  it('no part has a triangle without an area, a corner that is no number, or a colour outside its range', () => {
    const bad: string[] = []
    for (const [id, g] of low) {
      const P = (i: number): number[] => [0, 1, 2].map(k => g.pos[i * 3 + k]!)
      if (![...g.pos, ...g.shade, ...g.col].every(Number.isFinite)) bad.push(`${id}: not a number`)
      let flat = 0
      for (let t = 0; t < g.index.length; t += 3) {
        const [a, b, c] = [P(g.index[t]!), P(g.index[t + 1]!), P(g.index[t + 2]!)] as [number[], number[], number[]]
        const u = b.map((x, k) => x - a[k]!), v = c.map((x, k) => x - a[k]!)
        if (Math.hypot(u[1]! * v[2]! - u[2]! * v[1]!, u[2]! * v[0]! - u[0]! * v[2]!, u[0]! * v[1]! - u[1]! * v[0]!) < 1e-9) flat++
      }
      if (flat) bad.push(`${id}: ${flat} without an area`)
    }
    expect(bad).toEqual([])
  })
})

describe('in the game', () => {
  const tris = (k: Kit): number => (k.hull.idx.length + k.detail.idx.length + k.glow.idx.length) / 3
  /** The outline is drawn once more over the hull. */
  const cost = (k: Kit): number => tris(k) + k.hull.idx.length / 3
  const built = (id: string, p: TownParts | null): Kit => {
    setTownParts(p)
    const k = newKit()
    townItems().find(x => x.id === id)!.build(k)
    setTownParts(null)
    return k
  }

  it('a whole town costs about as many triangles as the drawn one, its ink lines included', () => {
    const over: string[] = []
    for (const [t, flags] of [['sunford', []], ['oakhaven', []], ['ironhold', []], ['silverbridge', []], ['bastion', []], ['oakhaven', ['oakhavenFallen']]] as const) {
      const plan = generateTown(TOWNS[t], new Set(flags), 7), town = plan.town!
      const total = (p: TownParts | null): number => {
        setTownParts(p)
        const k = newKit(), ctx = { style: town.style, ruined: town.ruined, low: false, gy: () => 0 }
        let n = 0
        town.houses.forEach((h, hi) => {
          const o = buildHouse(k, h, { style: town.style, ruined: town.ruined, low: false, x: 0, y: 0, z: 0, cls: h.cls, inRoom: h.inside ? roomPropsOf(town, hi) : undefined })
          for (const q of [o.cut, o.room, o.clutter]) if (q) n += cost(q)
        })
        for (const q of town.props) buildProp(k, q, ctx)
        buildFences(k, town, plan.w, plan.h, ctx)
        buildTownStone(k, town, plan.w, plan.h, ctx)
        setTownParts(null)
        return n + cost(k)
      }
      const [d, s] = [total(null), total(parts)]
      if (process.env.TOWN_COST) appendFileSync(process.env.TOWN_COST, `${t} ${flags} ${d} drawn, ${s} sculpted (${(s / d).toFixed(2)})\n`)
      if (s > d * 1.2) over.push(`${t} ${flags}: ${d} drawn, ${s} sculpted`)
    }
    expect(over).toEqual([])
  }, 60_000)

  it('the trees, bushes and hay round a town are sculpted too, as tall as the drawn ones and lighter', () => {
    const dress = townScenery(parts), seen = new Set<string>()
    for (const shape of THEMES.town.border) {
      const g = dress(shape)!, n = (l: readonly BufferGeometry[]): number => l.reduce((a, q) => a + (q.index?.count ?? q.attributes.position!.count) / 3, 0)
      const top = (l: readonly BufferGeometry[]): number => Math.max(...l.map((q) => { q.computeBoundingBox(); return q.boundingBox!.max.y }))
      expect(top(g.lit), shape.kind).toBeCloseTo(top(shape.build().lit), 3)
      expect(n(g.lit), shape.kind).toBeLessThanOrEqual(n(shape.build().lit))
      seen.add(shape.kind)
    }
    expect([...seen].sort()).toEqual(['bush', 'hay', 'tree'])
  })

  it.each(townItems().map(x => x.id))('%s: about as many triangles as the drawn one, and as large', (id) => {
    expect(parts?.size, 'no pack').toBeGreaterThan(100)
    const a = built(id, null), b = built(id, parts)
    const [d, s] = [tris(a), tris(b)]
    expect(s, `${id}: ${d} drawn, ${s} sculpted`).toBeLessThanOrEqual(RICHER[id] ?? Math.max(d * 1.25, d + 70))
    const box = (k: Kit): number[] => {
      const o = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity]
      for (const m of [k.hull, k.detail, k.glow]) for (let i = 0; i < m.pos.length; i++) { o[i % 3] = Math.min(o[i % 3]!, m.pos[i]!); o[3 + i % 3] = Math.max(o[3 + i % 3]!, m.pos[i]!) }
      return o
    }
    const [p, q] = [box(a), box(b)]
    const off = Math.max(...p.map((x, i) => Math.abs(x - q[i]!)))
    const span = Math.max(...[0, 1, 2].map(i => p[3 + i]! - p[i]!))
    expect(off, `${id}: ${p.map(x => x.toFixed(2)).join()} drawn, ${q.map(x => x.toFixed(2)).join()} sculpted`).toBeLessThan(id === 'grindstone' ? 0.45 : Math.max(0.3, span * 0.16))
  })
})
