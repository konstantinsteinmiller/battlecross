import { createHash } from 'node:crypto'
import { appendFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { gunzipSync, gzipSync } from 'node:zlib'
import type { BufferGeometry } from 'three'
import { afterEach, beforeAll, describe, expect, it } from 'vitest'
import { newKit, type Kit } from '@/game/gfx/archKit'
import { merge } from '@/game/gfx/kit'
import { packSculpts, unpackSculpts } from '@/game/gfx/sculpt/pack'
import type { SculptGeo } from '@/game/gfx/sculpt/partGeo'
import { setTownParts, withParts, type TownParts } from '@/game/gfx/sculpt/townParts'
import { wildItems } from '@/game/gfx/sculpt/wildCatalogue'
import { wildScenery } from '@/game/gfx/sculpt/wilds'
import version from '@/game/gfx/sculpt/wilds.json'
import { piecePalette, setPiece } from '@/game/gfx/setPieces'
import { sceneryShapes } from '@/game/gfx/terrain'
import { FILM_PARTS, LAND_PARTS } from '@/game/gfx/sculpt/wildSteps'
import { packedWilds, readTown, WILDS_BINS } from './townTools'

/** The sculpted scenery and set pieces of the fight locations (roadmap #311), as `townSculpts.test.ts` holds the towns'. */
const VERSION = resolve(__dirname, '../../src/game/gfx/sculpt/wilds.json')
const digest = (b: Uint8Array): string => createHash('sha1').update(b).digest('hex').slice(0, 10)

let low: Array<[string, SculptGeo]>, high: Array<[string, SculptGeo]>, parts: TownParts
beforeAll(async () => {
  [low, high] = await Promise.all([readTown('low', 'wilds'), readTown('high', 'wilds')])
  if (WILDS_BINS.every(existsSync)) parts = packedWilds()
}, 60_000)
afterEach(() => setTownParts(null))

it('the packed parts are the low-poly sculpts as they are now', () => {
  const files = [FILM_PARTS, LAND_PARTS, low.map(x => x[0]).filter(id => !FILM_PARTS.includes(id) && !LAND_PARTS.includes(id))].map(ids => packSculpts(low.filter(([id]) => ids.includes(id))))
  const [film, land, v] = files.map(digest)
  if (process.env.SCULPT_PACK_WRITE) {
    files.forEach((b, i) => writeFileSync(WILDS_BINS[i]!, gzipSync(b, { level: 9 })))
    writeFileSync(VERSION, `{ "v": "${v}", "film": "${film}", "land": "${land}" }\n`)
    parts = packedWilds()
  } else expect(version, 'the packs are stale: SCULPT_PACK_WRITE=1 pnpm vitest run tests/ui/wildSculpts.test.ts').toEqual({ v, film, land })
  expect(WILDS_BINS.map(f => digest(gunzipSync(readFileSync(f))))).toEqual([film, land, v])
  expect(files.flatMap(b => [...unpackSculpts(b).keys()]).sort()).toEqual(low.map(x => x[0]))
})

describe('the sculpts', () => {
  it('every part has both versions, the high one within 20,000 triangles', () => {
    expect(low.map(x => x[0])).toEqual(high.map(x => x[0]))
    expect(high.filter(([, g]) => g.index.length / 3 > 20_000).map(x => x[0])).toEqual([])
    expect(high.filter(([id, g]) => g.index.length < low.find(x => x[0] === id)![1].index.length).map(x => x[0])).toEqual([])
  })

  it('no part has a triangle without an area, or a corner that is no number', () => {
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
  const count = (l: readonly BufferGeometry[]): number => l.reduce((a, q) => a + (q.index?.count ?? q.attributes.position!.count) / 3, 0)
  /** What is drawn: the outline goes once more over the hull. */
  const tris = (k: Kit): number => (k.hull.idx.length * 2 + k.detail.idx.length + k.glow.idx.length) / 3
  const built = (id: string, p: TownParts | null): Kit => withParts(p, () => {
    const k = newKit()
    wildItems().find(x => x.id === id)!.build(k)
    return k
  })

  it('every shape of the scenery has its sculpt, and the ink round it is cheaper than the drawn one', () => {
    const dress = wildScenery(parts), over: string[] = []
    for (const [id, shape] of sceneryShapes()) {
      const g = dress(shape)
      expect(g, id).not.toBeNull()
      // (Wheat is never outlined, drawn or sculpted.)
      const drawn = shape.build(), cost = count(drawn.lit) * (id === 'wheat' ? 1 : 2) + count(drawn.glow ?? [])
      const now = count(g!.lit) + count(g!.glow ?? []) + (g!.ink ? count([g!.ink]) : 0)
      if (process.env.WILD_COST) appendFileSync(process.env.WILD_COST, `${id} ${cost} drawn, ${now} sculpted (${(now / cost).toFixed(2)})\n`)
      if (now > cost) over.push(`${id}: ${cost} drawn, ${now} sculpted`)
    }
    expect(over).toEqual([])
  })

  it('a set piece comes sculpted while the parts are in use and drawn without them; its parts can be merged', () => {
    const pal = piecePalette('#6a7a5a', '#3a4a3a')
    for (const kind of ['tent', 'shotCrates', 'roadSign', 'pylon', 'gateTower', 'lavaRock'] as const) {
      const g = withParts(parts, () => setPiece(kind, pal, 3))
      expect(g.lit.some(x => x.userData.ink === 'weld'), kind).toBe(true)
      expect(() => merge(g.lit), kind).not.toThrow()
      expect(setPiece(kind, pal, 3).lit.some(x => x.userData.ink), kind).toBe(false)
    }
    expect(withParts(parts, () => setPiece('wagon', pal, 3)).lit.some(x => x.userData.ink), 'wagons stay drawn').toBe(false)
  })

  it.each(wildItems().map(x => x.id))('%s: no more triangles than the drawn one, and as large', (id) => {
    expect(parts?.size, 'no pack').toBeGreaterThan(90)
    const a = built(id, null), b = built(id, parts)
    expect(tris(b), `${id}: ${tris(a)} drawn, ${tris(b)} sculpted`).toBeLessThanOrEqual(tris(a))
    const box = (k: Kit): number[] => {
      const o = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity]
      for (const m of [k.hull, k.detail, k.glow]) for (let i = 0; i < m.pos.length; i++) { o[i % 3] = Math.min(o[i % 3]!, m.pos[i]!); o[3 + i % 3] = Math.max(o[3 + i % 3]!, m.pos[i]!) }
      return o
    }
    const [p, q] = [box(a), box(b)], span = Math.max(...[0, 1, 2].map(i => p[3 + i]! - p[i]!))
    // (Not its underside: how deep a thing sinks into the ground nobody sees.)
    const off = Math.max(...p.map((x, i) => i === 1 ? 0 : Math.abs(x - q[i]!)))
    expect(off, `${id}: ${p.map(x => x.toFixed(2)).join()} drawn, ${q.map(x => x.toFixed(2)).join()} sculpted`).toBeLessThan(Math.max(0.16, span * 0.14))
  })
})
