// @vitest-environment jsdom
import { describe, expect, it } from 'vitest'
import { Matrix4 } from 'three'
import { generateZone, type ZonePlan } from '@/game/sim/zoneGen'
import { OPENING, ZONES, ZONE_IDS } from '@/game/data/zones'
import { CELL } from '@/game/sim/grid'
import { Sim } from '@/game/sim/world'
import { createHero } from '@/game/sim/hero'
import { applyPlan, populateZone } from '@/game/sim/director'
import { referenceBuild } from '@/game/sim/bot'
import { EXIT_GATE_IN, EXIT_GATE_REARM, EXIT_GATE_ROWS, EXIT_GATE_STYLE, EXIT_GATE_W, exitGateEnd, exitGateHasLane, exitGateLane, exitGateMouth, exitGatePost, exitGateSpot, stepExitGate, type ExitGateStyle } from '@/game/sim/exitGate'
import { LEAF_HINGE, LEAF_OPEN_RAD, MOUTH_BACK, MOUTH_H, MOUTH_W, exitGateEndGeo, exitGateGeo, exitGateMouthGeo } from '@/game/gfx/exitGateProp'
import { THEMES, layScenery } from '@/game/gfx/terrain'
import { mulberry32 } from '@/game/sim/rng'
import { FootIndex, cellSamples, footOf } from '@/game/gfx/footprint'
import { describe1, findFights, stubCanvas, trisOf, type Tri } from './zfightTools'

/**
 * The way out through a gate in the north rim of the boss's room (owner, 2026-12-12: "so the player does not have to use the
 * light node or the leave button, but can naturally walk out of the level"). A short way into the rim with the place's own gate at
 * its mouth; the map's edge stays solid; walking in leaves once the place is won.
 */

stubCanvas()

const SEEDS = [1, 3, 7, 42, 4242, 123456]

const plans = function * (): Generator<{ tag: string; plan: ZonePlan }> {
  for (const id of ZONE_IDS) for (const seed of SEEDS) yield { tag: `${id}#${seed}`, plan: generateZone(ZONES[id], seed) }
  for (const seed of [1753042044, 1, 5, 42]) yield { tag: `first level#${seed}`, plan: generateZone(ZONES.plains, seed, { tutorial: true, alt: true, openingPack: OPENING.pack }) }
}

describe('the way out through a gate', () => {
  it('nearly every place has one: a way two cells wide and one or two deep above its boss\'s room, rock beside it and behind it, never the map\'s edge', () => {
    let n = 0
    let with1 = 0
    const without: string[] = []
    for (const { tag, plan } of plans()) {
      n++
      const g = plan.exitGate
      if (!g) { without.push(tag); continue }
      with1++
      const { w, h } = plan
      const fin = plan.packs.find(p => p.finale)!
      expect(g.style, tag).toBe(EXIT_GATE_STYLE[ZONES[tag.startsWith('first') ? 'plains' : tag.split('#')[0] as keyof typeof ZONES].theme])
      expect(g.row - g.top, tag).toBeGreaterThanOrEqual(1)
      expect(g.row - g.top, tag).toBeLessThanOrEqual(EXIT_GATE_ROWS)
      expect(g.top, `${tag}: not the edge row`).toBeGreaterThanOrEqual(1)
      expect(g.x).toBe((g.col + EXIT_GATE_W / 2) * CELL)
      expect(g.z).toBe(g.row * CELL)
      expect(g.z, `${tag}: north of the boss`).toBeLessThan(fin.z)
      expect(Math.abs(g.x - fin.x), `${tag}: above his room`).toBeLessThan(fin.r + 12)
      for (let j = g.top; j < g.row; j++) for (let i = g.col; i < g.col + EXIT_GATE_W; i++) {
        const k = j * w + i
        expect(plan.solid[k], `${tag}: way cell ${i},${j}`).toBe(0)
        expect(plan.sealed[k], tag).toBe(0)
      }
      // The mouth opens on the room.
      expect(plan.solid[g.row * w + g.col] && plan.solid[g.row * w + g.col + 1], `${tag}: the mouth`).toBeFalsy()
      // Rock beside it and behind it: the way leads nowhere else.
      for (let j = g.top - 1; j < g.row; j++) for (const i of [g.col - 1, g.col + EXIT_GATE_W]) expect(plan.solid[j * w + i], `${tag}: side ${i},${j}`).toBe(1)
      for (let i = g.col - 1; i <= g.col + EXIT_GATE_W; i++) expect(plan.solid[(g.top - 1) * w + i], `${tag}: end ${i}`).toBe(1)
      // The map's rim is whole.
      for (let i = 0; i < w; i++) { expect(plan.solid[i], `${tag}: top rim`).toBe(1); expect(plan.solid[(h - 1) * w + i], tag).toBe(1) }
      // Nothing of the place stands in the mouth.
      for (const c of plan.chests) expect(Math.hypot(c.x - g.x, c.z - g.z), `${tag}: a chest in the mouth`).toBeGreaterThan(2)
    }
    expect(with1 / n, `without a gate: ${without.join(', ')}`).toBeGreaterThan(0.9)
  })

  it('the same seed plans the same gate', () => {
    for (const id of ['plains', 'hollows', 'temple'] as const) {
      expect(generateZone(ZONES[id], 7).exitGate).toEqual(generateZone(ZONES[id], 7).exitGate)
    }
  })

  for (const style of ['trees', 'timber', 'arch', 'stones'] as ExitGateStyle[]) {
    it(`the ${style} gate covers the two rim cells its sides stand on, leaves the way clear, and no two of its faces fight`, () => {
      const themeId = (Object.keys(EXIT_GATE_STYLE) as Array<keyof typeof EXIT_GATE_STYLE>).find(t => EXIT_GATE_STYLE[t] === style)!
      for (const seed of [1, 7, 99]) {
        const g = exitGateGeo(style, THEMES[themeId], seed)
        // Seen from above: every point of both side cells lies under the gate (within the cover rule's play).
        const idx = new FootIndex()
        // A gate at cell col 10, row 10: its mouth's middle at (11 · CELL, 10 · CELL).
        const plan = { col: 10, row: 10 }
        idx.add({ foot: footOf([...g.lit, ...g.glow]), x: (plan.col + 1) * CELL, z: plan.row * CELL, rot: 0, sc: 1 })
        for (const i of [plan.col - 1, plan.col + EXIT_GATE_W]) {
          expect(exitGatePost(plan, i, plan.row - 1)).toBe(true)
          const miss = cellSamples(i, plan.row - 1, CELL).filter(([x, z]) => !idx.covered(x, z))
          expect(miss.length, `${style}#${seed}: side cell ${i} bare at ${miss.length}/16 points`).toBe(0)
        }
        expect(exitGatePost(plan, plan.col, plan.row - 1), 'the way is not a side').toBe(false)
        // Nothing of it stands in the way below head height (the hero walks through; boughs and the arch pass overhead).
        for (const geo of [...g.lit, ...g.glow]) {
          const p = geo.attributes.position!
          for (let v = 0; v < p.count; v++) {
            if (p.getY(v) > 2.05) continue
            expect(Math.abs(p.getX(v)), `${style}#${seed}: a part in the way at y ${p.getY(v).toFixed(2)}`).toBeGreaterThan(CELL - 0.45)
          }
        }
        const tris: Tri[] = []
        for (const geo of g.lit) trisOf(geo, new Matrix4(), `${style}`, tris, 'lit')
        for (const geo of g.glow) trisOf(geo, new Matrix4(), `${style}:glow`, tris, 'glow')
        expect(findFights(tris, 0.006, 0.004, 8).map(describe1), `${style}#${seed}`).toEqual([])
      }
    })
  }

  it('between two trees the way goes on as a lane: no scenery behind its end out past the map, the crowns stand clear of it, a field gate bars it and swings open', () => {
    // (Owner, 2026-12-12, on the first level: "the exit gate is not present, but blocked by the level border bushes".)
    let seen = 0
    for (const seed of [1753042044, 1, 5, 42]) {
      const plan = generateZone(ZONES.plains, seed, { tutorial: true, alt: true, openingPack: OPENING.pack })
      const g = plan.exitGate
      if (!g) continue
      seen++
      expect(g.style).toBe('trees')
      // The lane: the way's columns behind its end, and a column more either side from one row further out.
      expect(exitGateLane(g, g.col, g.top - 1)).toBe(true)
      expect(exitGateEnd(g, g.col + 1, g.top - 1)).toBe(true)
      expect(exitGateLane(g, g.col - 1, g.top - 1), 'beside the end the bushes stay').toBe(false)
      expect(exitGateLane(g, g.col - 1, g.top - 2)).toBe(true)
      expect(exitGateLane(g, g.col, g.top), 'the way itself is not the lane').toBe(false)
      // No prop's middle stands in the lane, as far as the scenery goes.
      const x0 = g.col * CELL
      const x1 = (g.col + EXIT_GATE_W) * CELL
      for (const grp of layScenery(plan, 'plains', mulberry32(plan.seed ^ 0x51ab), false)) {
        for (const p of grp.places) {
          const i = Math.floor(p[0] / CELL)
          const j = Math.floor(p[1] / CELL)
          expect(exitGateLane(g, i, j), `seed ${seed}: ${grp.shape.kind} at ${p[0].toFixed(1)}, ${p[1].toFixed(1)} in the lane`).toBe(false)
          void x0; void x1
        }
      }
    }
    expect(seen).toBeGreaterThan(0)
    // A plan without the flag keeps its rim whole behind the way.
    expect(exitGateLane({ col: 10, top: 5 }, 10, 4)).toBe(false)
    expect(exitGateLane({ col: 10, top: 5, lane: true }, 10, 4)).toBe(true)
    // The two trees' crowns do not hang over the path at any height.
    const tg = exitGateGeo('trees', THEMES.plains, 1)
    for (const geo of tg.lit) {
      const p = geo.attributes.position!
      for (let v = 0; v < p.count; v++) expect(Math.abs(p.getX(v)), `a bough over the path at y ${p.getY(v).toFixed(2)}`).toBeGreaterThan(0.9)
    }
    // The field gate: shut, its two leaves reach from the posts to the middle at chest height; open, the way between is clear.
    const eg = exitGateEndGeo()
    const tris: Tri[] = []
    for (const geo of eg.posts) trisOf(geo, new Matrix4(), 'post', tris, 'lit')
    for (const side of [-1, 1] as const) {
      let reach = Infinity
      let top = 0
      const shut = new Matrix4().makeTranslation(side * LEAF_HINGE, 0, 0)
      const open = new Matrix4().makeTranslation(side * LEAF_HINGE, 0, 0).multiply(new Matrix4().makeRotationY(-side * LEAF_OPEN_RAD))
      for (const geo of eg.leaf(side)) {
        const p = geo.attributes.position!
        for (let v = 0; v < p.count; v++) {
          const x = p.getX(v) + side * LEAF_HINGE
          reach = Math.min(reach, Math.abs(x))
          top = Math.max(top, p.getY(v))
          // Swung open: nothing of it left in the way.
          const c = Math.cos(-side * LEAF_OPEN_RAD)
          const s = Math.sin(-side * LEAF_OPEN_RAD)
          const ox = p.getX(v) * c + p.getZ(v) * s + side * LEAF_HINGE
          const oz = -p.getX(v) * s + p.getZ(v) * c
          expect(Math.abs(ox), 'open, it clears the way').toBeGreaterThan(1.05)
          expect(oz, 'and swings away from him').toBeLessThan(0.3)
        }
        trisOf(geo, shut, `leaf${side}`, tris, 'lit')
        void open
      }
      expect(reach, 'shut, a leaf reaches the middle').toBeLessThan(0.12)
      expect(top).toBeGreaterThan(0.95)
    }
    expect(findFights(tris, 0.006, 0.004, 8).map(describe1)).toEqual([])
  })

  it("every kind of gate goes on past its end: a lane out of the picture or, on the peak, one row and the mouth of a tunnel; what is cleared there nobody can touch", () => {
    // (Owner, 2026-12-13: "so the exits look like real pathways out of the level and not dead-ends with a gate opening".)
    const seen: Record<string, { n: number; on: number; mouths: number }> = {}
    for (const { tag, plan } of plans()) {
      const g = plan.exitGate
      if (!g) continue
      const s = (seen[g.style] ??= { n: 0, on: 0, mouths: 0 })
      s.n++
      if (!exitGateHasLane(g)) continue
      s.on++
      if (g.mouth) s.mouths++
      expect(!!g.lane && !!g.mouth, tag).toBe(false)
      const { w, h, solid } = plan
      const open = (i: number, j: number): boolean => i >= 0 && j >= 0 && i < w && j < h && !solid[j * w + i]
      const way = (i: number, j: number): boolean => i >= g.col && i < g.col + EXIT_GATE_W && j >= g.top && j < g.row
      for (let j = 0; j < g.top; j++) {
        for (let i = 0; i < w; i++) {
          if (!exitGateLane(g, i, j) && !exitGateMouth(g, i, j)) continue
          expect(!!solid[j * w + i], `${tag}: the cleared cell ${i},${j} is rock`).toBe(true)
          // Open ground beside a cleared cell is the way's own end, and the cell then one the shut gate bars.
          for (let dj = -1; dj <= 1; dj++) {
            for (let di = -1; di <= 1; di++) {
              if (!open(i + di, j + dj)) continue
              expect(way(i + di, j + dj) && exitGateEnd(g, i, j), `${tag}: the cleared cell ${i},${j} lies beside open ground at ${i + di},${j + dj}`).toBe(true)
            }
          }
        }
      }
    }
    // Every kind has it nearly everywhere; the peak's summit, ringed by its own path, has the tunnel.
    for (const style of ['trees', 'timber', 'arch', 'stones']) {
      expect(seen[style]!.n, style).toBeGreaterThan(0)
      expect(seen[style]!.on / seen[style]!.n, `${style}: ${JSON.stringify(seen[style])}`).toBeGreaterThan(0.9)
    }
    for (const seed of SEEDS) {
      const g = generateZone(ZONES.peak, seed).exitGate
      if (g) expect(!!g.mouth, `peak#${seed}`).toBe(true)
    }
    // No prop's middle on a cleared cell, in any kind of place.
    for (const id of ZONE_IDS) {
      for (const seed of [1, 42]) {
        const plan = generateZone(ZONES[id], seed)
        const g = plan.exitGate
        if (!g || !exitGateHasLane(g)) continue
        for (const grp of layScenery(plan, ZONES[id].theme, mulberry32(plan.seed ^ 0x51ab), false)) {
          for (const p of grp.places) {
            const i = Math.floor(p[0] / CELL)
            const j = Math.floor(p[1] / CELL)
            expect(exitGateLane(g, i, j) || exitGateMouth(g, i, j), `${id}#${seed}: ${grp.shape.kind} at ${p[0].toFixed(1)}, ${p[1].toFixed(1)} on a cleared cell`).toBe(false)
          }
        }
      }
    }
  })

  it("the end gate of every kind and the tunnel's mouth: no two faces in a plane, and the dark of the mouth shows between its rocks", () => {
    for (const style of ['trees', 'timber', 'arch', 'stones'] as ExitGateStyle[]) {
      const eg = exitGateEndGeo(style)
      const tris: Tri[] = []
      for (const geo of eg.posts) trisOf(geo, new Matrix4(), 'post', tris, 'lit')
      for (const side of [-1, 1] as const) for (const geo of eg.leaf(side)) trisOf(geo, new Matrix4().makeTranslation(side * LEAF_HINGE, 0, 0), `leaf${side}`, tris, 'lit')
      expect(findFights(tris, 0.006, 0.004, 8).map(describe1), style).toEqual([])
    }
    for (const seed of [1, 7, 42]) {
      const mg = exitGateMouthGeo(THEMES.peak, seed)
      const tris: Tri[] = []
      for (const geo of mg.lit) trisOf(geo, new Matrix4(), 'mouth', tris, 'lit')
      expect(findFights(tris, 0.006, 0.004, 8).map(describe1), `mouth#${seed}`).toEqual([])
      // The dark is the first part: its front stands behind the line, and no rock stands in front of its middle.
      const dark = mg.lit[0]!.attributes.position!
      let front = -Infinity
      for (let v = 0; v < dark.count; v++) front = Math.max(front, dark.getZ(v))
      expect(front).toBeCloseTo(-MOUTH_BACK, 1)
      for (const geo of mg.lit.slice(1)) {
        const p = geo.attributes.position!
        for (let v = 0; v < p.count; v++) {
          // (But for the two stones on its sill.)
          if (Math.abs(p.getX(v)) > MOUTH_W / 2 - 0.45 || p.getY(v) > MOUTH_H - 0.6 || p.getY(v) < 0.4) continue
          expect(p.getZ(v), `mouth#${seed}: a rock in front of the dark at x ${p.getX(v).toFixed(2)}, y ${p.getY(v).toFixed(2)}`).toBeLessThan(front)
        }
        // Nothing of it reaches over the bare row before it by more than a hand: the gate's leaves swing there.
        for (let v = 0; v < p.count; v++) if (Math.abs(p.getX(v)) < CELL - 0.2) expect(p.getZ(v), `mouth#${seed}: a rock over the lane`).toBeLessThan(0.15)
      }
    }
  })

  it('walking into it leaves a won place, once; not before the win, and again only after stepping back out', () => {
    const seed = [7, 1, 3, 42].find(q => !!generateZone(ZONES.plains, q).exitGate)!
    const plan = generateZone(ZONES.plains, seed)
    const ref = referenceBuild({ cls: 'aegis', level: 3 })
    const sim = new Sim({ seed, w: plan.w, h: plan.h, level: 3, difficulty: 1, mode: 'zone', zone: 'plains' })
    applyPlan(sim, plan)
    createHero(sim, { build: ref.build, skills: ref.skills, x: plan.start.x, z: plan.start.z, xpInto: 0, potions: 3 })
    populateZone(sim, plan, 'plains', [])
    const g = sim.exitGate!
    expect(g, 'the sim knows its gate').toBeTruthy()
    const h = sim.hero.unit
    const put = (x: number, z: number): void => { h.x = h.px = x; h.z = h.pz = z }
    const deep = exitGateSpot(g)
    expect(g.z - deep.z, 'the spot a walk is sent to is far enough in').toBeGreaterThan(EXIT_GATE_IN)
    expect(g.z - deep.z, 'and inside the shortest way, half a body short of its end').toBeLessThan(CELL - 0.45)
    // Not won: nothing, wherever he stands.
    put(deep.x, deep.z)
    expect(stepExitGate(sim)).toBe(false)
    // Won while he stands in it: not sent off under his feet.
    sim.ended = 'victory'
    expect(stepExitGate(sim)).toBe(false)
    expect(stepExitGate(sim)).toBe(false)
    // Out in front of it, then in: once.
    put(g.x, g.z + EXIT_GATE_REARM + 0.2)
    expect(stepExitGate(sim)).toBe(false)
    put(g.x, g.z - EXIT_GATE_IN + 0.2)
    expect(stepExitGate(sim), 'not yet far enough in').toBe(false)
    put(deep.x, deep.z)
    expect(stepExitGate(sim)).toBe(true)
    expect(stepExitGate(sim), 'once').toBe(false)
    // He stayed (the first level's question): back out and in again asks again.
    put(g.x, g.z + EXIT_GATE_REARM + 0.2)
    expect(stepExitGate(sim)).toBe(false)
    put(deep.x, deep.z)
    expect(stepExitGate(sim)).toBe(true)
    // Beside the way (in the room, level with it) is not in it.
    put(g.x, g.z + EXIT_GATE_REARM + 0.2)
    stepExitGate(sim)
    put(g.x + CELL * 2, g.z - 0.2)
    expect(stepExitGate(sim)).toBe(false)
    // Leaving: no more.
    sim.leaving = true
    put(deep.x, deep.z)
    expect(stepExitGate(sim)).toBe(false)
  })
})
