import { Group, Vector3, type BufferGeometry } from 'three'
import { describe, expect, it, vi } from 'vitest'

vi.mock('@/game/engine/quality', () => ({ sceneQuality: () => 'high' }))

import { ENEMIES } from '@/game/data/enemies'
import { SKILL_BY_ID } from '@/game/data/skills'
import { DECAL, Decals } from '@/game/gfx/fxDecals'
import { Cracker, crackerGeometry } from '@/game/gfx/cracker'
import { fireTile } from '@/game/gfx/fireNoise'
import { FireWave } from '@/game/gfx/fireWave'
import { elOf, elOfSkill, FxKit, LOOK, OF_FOE, type KitHost } from '@/game/gfx/fxKit'
import { PROP_KINDS, propGeometry, propPieces, Props } from '@/game/gfx/fxProps'
import { rootsOf } from '@/game/gfx/rootFx'
import { surge, surgeOf } from '@/game/gfx/surgeFx'
import { Reel, type FxSink } from '@/game/gfx/fxReel'
import { LINK_STEP, linkGeo } from '@/game/gfx/linkGeo'
import { crooked, Lightning, MOST_PIECES } from '@/game/gfx/lightning'
import { phoenixGeometry } from '@/game/gfx/phoenix'
import { drawFx, SIGN } from '@/game/gfx/skillFx'
import { LUMPS, Spit, landSpit } from '@/game/gfx/spitFx'
import { Star } from '@/game/gfx/star'
import { TimeBubble } from '@/game/gfx/timeBubble'
import { Tethers } from '@/game/gfx/tether'
import { HitTally } from '@/game/state/hitTally'

/** The attack effects (#322): every attack says whose it is, and nothing of it grows without end. */

const ACTIVE = Object.values(SKILL_BY_ID).filter(s => s.kind === 'active')

describe('every attack has a look', () => {
  it('a row of its own for every active skill (or the one it grew out of)', () => {
    expect(ACTIVE.length).toBeGreaterThan(200)
    expect(ACTIVE.filter(s => !SIGN[s.id] && !SIGN[s.capstone ?? '']).map(s => s.id)).toEqual([])
  })

  it('no row for a skill that is not there', () => {
    expect(Object.keys(SIGN).filter(id => !SKILL_BY_ID[id])).toEqual([])
  })

  it('a breath is of its beast, whatever kind of damage it does', () => {
    for (const [by, el] of [['emberLord', 'fire'], ['elderDragon', 'fire'], ['voidDrake', 'shadow'], ['frostGiant', 'ice']] as const) expect(elOf(by + ':cone', 'breath'), by).toBe(el)
  })

  it('no enemy named that is not there', () => {
    const ids = new Set(ENEMIES.map(e => e.id))
    expect(Object.keys(OF_FOE).filter(id => !ids.has(id))).toEqual([])
  })

  it('an element for every skill, every enemy and every attack of it', () => {
    for (const s of ACTIVE) expect(LOOK[elOfSkill(s.id)], s.id).toBeDefined()
    for (const e of ENEMIES) for (const a of e.abilities) expect(elOf(`${e.id}:${a.kind}`, 'slam'), `${e.id}:${a.kind}`).not.toBe('')
  })
})

describe('the sim says whose effect it is', () => {
  /** What a fight sends, and what of it nobody signs. */
  const unsigned = (skill?: string, foe?: string, ability = 0): string[] => {
    const seen: string[] = []
    const none = (): void => {}
    const sink = {
      play: (e: { id: string; by?: string }) => { if (!e.by) seen.push(e.id) },
      telegraph: none, castStart: none, impact: none, syncProjectiles: none, statusTells: none
    } as unknown as FxSink
    const reel = new Reel(foe ? { foe, ability } : { skill })
    for (let i = 0; i < 150; i++) reel.step(1 / 60, sink)
    return seen
  }

  it('for a shot, a field, a leap, a call and a delayed blow', () => {
    for (const s of ['fireball', 'rimeField', 'avalancheLeap', 'callWolf', 'cataclysm', 'judgmentHammer']) expect(unsigned(s), s).toEqual([])
  })

  it('for an enemy\'s slam and its breath', () => {
    const pick = (kind: string): [string, number] => {
      const e = ENEMIES.find(q => q.abilities.some(a => a.kind === kind))!
      return [e.id, e.abilities.findIndex(a => a.kind === kind)]
    }
    for (const kind of ['slam', 'cone']) expect(unsigned(undefined, ...pick(kind)), kind).toEqual([])
  })
})

describe('living fire', () => {
  const N = 128, t = fireTile(), at = (x: number, y: number, c: number): number => t[((y & 127) * N + (x & 127)) * 4 + c]!
  it('its noise fills its range and runs on over every edge without a seam', () => {
    for (const c of [0, 1]) {
      let lo = 255, hi = 0, inside = 0, seam = 0
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
        const v = at(x, y, c)
        lo = Math.min(lo, v); hi = Math.max(hi, v)
        const step = Math.max(Math.abs(at(x + 1, y, c) - v), Math.abs(at(x, y + 1, c) - v))
        if (x === N - 1 || y === N - 1) seam = Math.max(seam, step)
        else inside = Math.max(inside, step)
      }
      expect([lo, hi]).toEqual([0, 255])
      expect(seam).toBeLessThanOrEqual(inside * 1.2)
    }
  })
  it('burns the ground instead of cracking it: cracks are the earth\'s', () => {
    expect(LOOK.fire.mark).toBe(DECAL.scorch)
    expect(LOOK.earth.mark).toBe(DECAL.cracks)
  })
})

describe('the pools stay their size', () => {
  it('marks on the ground: a full pool lets go of the oldest, and time empties it', () => {
    const d = new Decals(new Group(), 12)
    for (let i = 0; i < 60; i++) d.add({ kind: DECAL.struck, x: i, z: 0, r: 1, dur: 0.5, color: '#ffffff' })
    expect(d.count).toBe(12)
    for (let i = 0; i < 40; i++) d.update(1 / 60)
    expect(d.count).toBe(0)
    d.dispose()
  })

  it('things: a full pool lets go of the oldest, and time empties it', () => {
    const p = new Props(new Group(), 10)
    for (let i = 0; i < 50; i++) p.add({ kind: 'rock', x: i, z: 0, size: 1, color: '#998877', dur: 0.4 })
    expect(p.count).toBe(10)
    for (let i = 0; i < 40; i++) p.update(1 / 60)
    expect(p.count).toBe(0)
    p.dispose()
  })
})

describe('the things themselves', () => {
  const tris = (g: BufferGeometry): number => (g.index ? g.index.count : g.getAttribute('position')!.count) / 3

  it.each(PROP_KINDS)('%s is whole, small and light', (kind) => {
    const g = propGeometry(kind)
    const at = g.getAttribute('position')!
    let far = 0
    for (let i = 0; i < at.count; i++) {
      const l = Math.hypot(at.getX(i), at.getY(i), at.getZ(i))
      expect(Number.isFinite(l)).toBe(true)
      far = Math.max(far, l)
    }
    expect(far).toBeGreaterThan(0.2)
    expect(far).toBeLessThan(2.2)
    // (The three that stand alone in the middle of a big spell may cost more: they are never a swarm.)
    expect(tris(g)).toBeLessThan(['crown', 'bell', 'orrery'].includes(kind) ? 2800 : 1500)
    g.dispose()
  })
})

describe('how many he struck', () => {
  const at = (t: HitTally, skill: string, ids: number[], now: number): void => { for (const id of ids) t.hit(skill, id, id, 1, 0, now) }

  it('says it once they have all been struck, over their middle', () => {
    const t = new HitTally()
    at(t, 'fireball', [1, 2, 3], 1)
    expect(t.due(1.05)).toBeNull()
    expect(t.due(1.2)).toMatchObject({ n: 3, x: 2 })
    expect(t.due(1.3)).toBeNull()
  })

  it('one struck twice is one, and one alone is not said', () => {
    const t = new HitTally()
    at(t, 'fireball', [4, 4], 1)
    expect(t.due(2)).toBeNull()
  })

  it('a field is not counted out with every bite, only when it holds more', () => {
    const t = new HitTally()
    at(t, 'rimeField', [1, 2], 1)
    expect(t.due(1.2)?.n).toBe(2)
    at(t, 'rimeField', [1, 2], 1.6)
    expect(t.due(1.8)).toBeNull()
    at(t, 'rimeField', [1, 2, 3], 2.2)
    expect(t.due(2.4)?.n).toBe(3)
  })
})

describe('the big models (#322, second round)', () => {
  const tris = (g: BufferGeometry): number => (g.index ? g.index.count : g.attributes.position!.count) / 3

  it('a chain is one: every link passes through the eye of the next, and touches none', () => {
    // The wire's middle line, for two links a step apart, one of them a quarter turned.
    const g = linkGeo(24, 5)
    const p = g.attributes.position!
    const line: Vector3[] = []
    for (let i = 0; i < 24; i++) { const m = new Vector3(); for (let j = 0; j < 5; j++) m.add(new Vector3().fromBufferAttribute(p, i * 5 + j)); line.push(m.divideScalar(5)) }
    const next = line.map(v => new Vector3(-v.y, v.x, v.z + LINK_STEP))
    // The second runs through the first one's plane (y = 0) twice: once inside its eye, once outside.
    const cuts: Vector3[] = []
    next.forEach((a, i) => { const b = next[(i + 1) % next.length]!; if (a.y * b.y < 0) cuts.push(a.clone().lerp(b, a.y / (a.y - b.y))) })
    const zs = line.map(v => v.z)
    const inEye = cuts.filter(c => Math.abs(c.x) < 0.1 && c.z < Math.max(...zs) && c.z > Math.min(...zs))
    expect(cuts).toHaveLength(2)
    expect(inEye).toHaveLength(1)
    // Wire on wire: they rest on each other (two radii apart), neither cuts into the other.
    let near = Infinity
    for (const a of line) for (const b of next) near = Math.min(near, a.distanceTo(b))
    expect(near).toBeGreaterThan(0.095)
    expect(near).toBeLessThan(0.14)
  })

  it('a chain in a fight keeps its links hooked from the hand to the one it holds, however he moves, and drops none of many', () => {
    const laid: Array<{ kind: string; x: number; y: number; z: number; size: number }> = []
    const t = new Tethers({ stamp: (s: never) => { laid.push(s) } } as never, 60)
    const foe = { x: 0, z: 6 }
    t.add({ from: { x: 0, z: 0 }, to: foe, color: '#fff', light: '#fff', dur: 0.8, size: 0.8 })
    for (let i = 0; i < 30; i++) {
      if (i > 10) foe.z -= 0.1
      laid.length = 0
      t.update(1 / 60)
      for (let q = 1; q < laid.length; q++) {
        const a = laid[q - 1]!, b = laid[q]!
        const d = Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z)
        // Never apart: the wire of one would be out of the eye of the other.
        expect(d).toBeLessThan((LINK_STEP + 0.09) * a.size)
      }
    }
    expect(Math.abs(laid[0]!.z - foe.z)).toBeLessThan(0.3)
    expect(laid.at(-1)!.z).toBeLessThan(0.3)
    for (let i = 0; i < 12; i++) t.add({ from: { x: 0, z: 0 }, to: { x: i, z: 7 }, color: '#fff', light: '#fff', dur: 0.8 })
    laid.length = 0
    t.update(0.2)
    expect(laid.length).toBeGreaterThan(30)
    expect(laid.length).toBeLessThanOrEqual(60)
  })

  it('the phoenix has under 4,000 triangles, and none of the others is dearer', () => {
    expect(tris(phoenixGeometry())).toBeLessThan(4000)
    expect(tris(phoenixGeometry())).toBeGreaterThan(2000)
    expect(tris(crackerGeometry())).toBeLessThan(4000)
    expect(tris(new FireWave().mesh.geometry)).toBeLessThan(2000)
  })

  it('the firecracker beats faster and faster and is gone when its time is up; its ember eats its way to the powder', () => {
    const c = new Cracker()
    c.start(null, 0, 1, 0, 2)
    const at: number[] = []
    let first = 0
    for (let i = 1; i <= 119; i++) { if (c.update(1 / 60, () => 0)) at.push(i / 60); if (i === 6) first = c.ember.distanceTo(c.mesh.position) }
    expect(at.length).toBeGreaterThan(7)
    expect(at[1]! - at[0]!).toBeGreaterThan(2 * (at.at(-1)! - at.at(-2)!))
    expect(c.ember.distanceTo(c.mesh.position)).toBeLessThan(first)
    c.update(0.05, () => 0)
    expect(c.live).toBe(false)
    expect(c.mesh.visible).toBe(false)
  })

  it('the wall of fire only ever runs outward, and out to where the skill hurts', () => {
    const w = new FireWave()
    w.start(0, 0, 8, 2, '#ff6a1c', 0.8, false)
    let was = 0
    for (let i = 0; i < 48; i++) { w.update(1 / 60); expect(w.front).toBeGreaterThanOrEqual(was); was = w.front }
    expect(was).toBeCloseTo(8, 1)
    for (let i = 0; i < 20; i++) w.update(1 / 60)
    expect(w.live).toBe(false)
  })
})

describe('the models and strokes of the third round (#322)', () => {
  it('no piece of a model is turned inside out (the bell was: black, for only its ink was seen)', () => {
    for (const kind of PROP_KINDS) propPieces(kind).forEach((g, n) => {
      const p = g.attributes.position!
      const v = Array.from({ length: p.count }, (_, i) => new Vector3().fromBufferAttribute(p, i))
      const mid = v.reduce((a, b) => a.add(b), new Vector3()).divideScalar(v.length)
      let six = 0
      for (let i = 0; i < v.length; i += 3) six += v[i]!.clone().sub(mid).dot(v[i + 1]!.clone().sub(mid).cross(v[i + 2]!.clone().sub(mid)))
      expect(six, `${kind} piece ${n}`).toBeGreaterThan(0)
    })
  })

  it('a thing that leans flies nose up at first, level on top, and nose down at the end', () => {
    const props = new Props(new Group(), 4)
    props.add({ kind: 'rocket', x: 0, y: 0.5, z: 0, size: 1, color: '#fff', dur: 1, to: { x: 0, y: 0.5, z: 5, arc: 2.5 }, lean: true, tin: 0, tout: 0, enter: 'none', exit: 'none' })
    const mesh = (props as unknown as { pools: Map<string, { mesh: { instanceMatrix: { array: Float32Array } } }> }).pools.get('rocket')!.mesh
    // Its third column is where its nose points.
    const nose = (dt: number): number => { props.update(dt); return mesh.instanceMatrix.array[9]! }
    expect(nose(0.05)).toBeGreaterThan(0.6)
    expect(Math.abs(nose(0.45))).toBeLessThan(0.1)
    expect(nose(0.45)).toBeLessThan(-0.6)
  })

  it('a stroke is one unbroken way from cloud to ground, crooked, and never leaves its pool', () => {
    for (let k = 0; k < 20; k++) {
      const w = crooked([0, 13, 0], [2, 0.05, 1], 5, 0.17)
      expect(w).toHaveLength(33 * 3)
      expect(w.slice(0, 3)).toEqual([0, 13, 0])
      expect(w.slice(-3)).toEqual([2, 0.05, 1])
      let far = 0, off = 0
      for (let i = 3; i < w.length; i += 3) {
        far = Math.max(far, Math.hypot(w[i]! - w[i - 3]!, w[i + 1]! - w[i - 2]!, w[i + 2]! - w[i - 1]!))
        const f = i / (w.length - 3)
        off = Math.max(off, Math.hypot(w[i]! - 2 * f, w[i + 2]! - f))
        expect(w[i + 1]).toBeGreaterThan(0)
      }
      expect(far).toBeLessThan(1.6)
      expect(off).toBeGreaterThan(0.2)
      expect(off).toBeLessThan(3.5)
    }
    const l = new Lightning(new Group(), MOST_PIECES.weak)
    for (let i = 0; i < 40; i++) l.strike({ x0: 0, y0: 13, z0: 0, x1: i, y1: 0, z1: 0, branches: 7 })
    l.update(1 / 60)
    expect(l.live).toBe(true)
    expect(l.mesh.geometry.index!.count / 6).toBe(MOST_PIECES.weak)
    for (let i = 0; i < 60; i++) l.update(1 / 60)
    expect(l.live).toBe(false)
    expect(l.mesh.visible).toBe(false)
    // What was cleared away does not come back with the next stroke.
    l.strike({ x0: 0, y0: 9, z0: 0, x1: 0, y1: 0, z1: 0 })
    l.clear()
    const born = l.mesh.geometry.getAttribute('aTime')
    for (let i = 0; i < born.count; i++) if (born.getY(i) > 0) expect(born.getX(i)).toBeLessThan(-10)
  })

  it('a star swells, falls into itself before it goes up, and a bubble goes when its time is up', () => {
    const s = new Star()
    s.start({ x: 0, y: 3, z: 0, r: 1.5, dur: 1.2, swell: 0.7, collapse: 0.3, color: '#ff6a1c' })
    const r: number[] = []
    for (let i = 0; i < 71; i++) { s.update(1 / 60); r.push(s.at.r) }
    expect(Math.max(...r)).toBeGreaterThan(1.4)
    expect(r[0]!).toBeLessThan(0.3)
    expect(r.at(-1)!).toBeLessThan(0.5)
    s.update(0.1)
    expect(s.live).toBe(false)
    const b = new TimeBubble()
    b.start(0, 0, 3, 1, '#3fc8f0')
    b.update(0.5)
    expect(b.mesh.visible).toBe(true)
    b.update(0.6)
    expect(b.mesh.visible).toBe(false)
  })

  it('no two of the skills of time show the same picture', () => {
    const look = (id: string): string => {
      const seen = new Set<string>()
      const note = (what: string) => (s: { kind?: unknown }): void => { if (s?.kind !== undefined) seen.add(`${what}:${String(s.kind)}`) }
      const none = (): void => {}
      const host = {
        sprites: { emit: none }, heads: { emit: none }, decals: { add: note('mark') }, props: { add: note('thing') }, weak: false, bare: false, later: (_: number, fn: () => void) => fn(),
        ring: none, arc: none, pillar: none, flash: none, tether: none, fuse: none, phoenix: none, firewall: none, lightning: none, star: none, bubble: () => { seen.add('bubble') }
      } as unknown as KitHost
      const kit = new FxKit(host)
      for (const beat of Object.values(SIGN[id]!)) beat?.(kit, { t: 'fx', id: 'x', x: 0, z: 0, x2: 4, z2: 1, r: 4, dur: 1.2, by: id }, null, 1.2)
      return [...seen].filter(s => !s.includes('undefined')).sort().join(' ')
    }
    const time = ACTIVE.filter(s => elOfSkill(s.id) === 'time' && SIGN[s.id]).map(s => s.id)
    expect(time.length).toBeGreaterThan(10)
    const looks = new Map(time.map(id => [id, look(id)]))
    for (const [id, l] of looks) expect(l, id).not.toBe('')
    expect(new Set(looks.values()).size, [...looks].map(q => q.join(': ')).join(' | ')).toBe(time.length)
  })
})

describe('what is called stands in nobody', () => {
  it('a homunculus called onto a goblin, dead centre, comes out beside it and clear of all of them', () => {
    const none = (): void => {}
    const sink = { play: none, telegraph: none, castStart: none, impact: none, syncProjectiles: none, statusTells: none } as unknown as FxSink
    const reel = new Reel({ skill: 'homunculus' })
    let seen = 0
    for (let i = 0; i < 120; i++) {
      reel.step(1 / 60, sink)
      const us = reel.sim.units.filter(u => u.alive)
      const m = us.find(u => u.kind === 'homunculus')
      if (!m) continue
      seen++
      for (const u of us) if (u !== m) expect(Math.hypot(u.x - m.x, u.z - m.z), `${u.kind} after ${i}`).toBeGreaterThan((u.r + m.r) * 0.85)
    }
    expect(seen).toBeGreaterThan(60)
  })
})

describe('a treant\'s roots are wood', () => {
  const laid = (id: string, by: string, more: object = {}): { kinds: string[]; colors: Set<string>; far: number; at: Array<{ kind: string; x: number; z: number }> } => {
    const at: Array<{ kind: string; x: number; z: number; color: string }> = []
    const k = { n: (n: number) => n, prop: (p: never) => { at.push(p) }, later: (_t: number, f: () => void) => { f() }, v: { weak: false, decals: { add: () => {} }, ring: () => {} } }
    const e = { t: 'fx', id, by, x: 0, z: 0, r: 4, a: 0, dur: 1, color: '#fff', ...more }
    rootsOf(e as never)!(k as never, e as never)
    const roots = at.filter(p => /Root$/.test(p.kind))
    return { kinds: roots.map(p => p.kind), colors: new Set(roots.map(p => p.color)), far: Math.max(...roots.map(p => Math.hypot(p.x, p.z))), at }
  }
  it('every treant has its own bark, and the roots stay inside the blow', () => {
    const barks = ['treant', 'elderTreant', 'corruptedTreant', 'thornfather'].map((b) => {
      const s = laid('slam', b)
      expect(s.kinds.length).toBeGreaterThan(8)
      expect(s.far).toBeLessThan(4)
      expect(s.colors.size).toBe(1)
      return [...s.colors][0]
    })
    expect(new Set(barks).size).toBe(4)
    expect(rootsOf({ id: 'slam', by: 'golem' } as never)).toBeUndefined()
  })
  it('one winds up round whoever is held, where they stand', () => {
    expect(laid('rootGrip', 'treant', { x2: 1.2, z2: 0.4 }).at.filter(p => p.kind === 'coilRoot')).toMatchObject([{ x: 1.2, z: 0.4 }])
    expect(laid('rootGrip', 'treant').kinds).not.toContain('coilRoot')
  })
})

describe('the charged blow of an elite or a boss (2026-12-29)', () => {
  const strong = ENEMIES.flatMap(e => e.abilities.filter(a => a.charged).map(a => ({ e, a })))
  interface Seen { x: number; z: number }
  /** Everything it lays down, with the time it does. */
  const draw = (by: string, r: number, half: number, weak = false): { waves: Array<{ r: number; s: { a: number; half: number; body?: number } }>; marks: Array<{ kind: number; r: number; strength: number }>; things: Seen[]; loose: number } => {
    const waves: ReturnType<typeof draw>['waves'] = [], marks: ReturnType<typeof draw>['marks'] = [], things: Seen[] = []
    let loose = 0
    const none = (): void => {}
    const host = {
      sprites: { emit: () => { loose++ } }, heads: { emit: () => { loose++ } }, decals: { add: (d: never) => { marks.push(d) } }, props: { add: (p: Seen & { gravity?: number }) => { if (!p.gravity) things.push(p) } },
      weak, bare: false, later: (_: number, fn: () => void) => fn(), ring: none, arc: () => { throw new Error('the old strips') }, pillar: none, flash: none, tether: none, fuse: none, phoenix: none, lightning: none, star: none, bubble: none,
      firewall: (_x: number, _z: number, R: number, _h: number, _c: string, _d: number, s: never) => { waves.push({ r: R, s }) }
    } as unknown as KitHost
    drawFx(new FxKit(host), { t: 'fx', id: 'breath', by, x: 0, z: 0, r, a: 0.7, dur: half, color: '#b04cff', charged: true }, null, 1.6)
    return { waves, marks, things, loose }
  }

  it('the sim says that it is one', () => {
    let seen = 0
    const none = (): void => {}
    const sink = { play: (e: { id: string; charged?: true }) => { if (e.id === 'breath' && e.charged) seen++ }, telegraph: none, castStart: none, impact: none, syncProjectiles: none, statusTells: none } as unknown as FxSink
    const reel = new Reel({ foe: 'goblinTyrant', ability: ENEMIES.find(e => e.id === 'goblinTyrant')!.abilities.findIndex(a => a.charged) })
    for (let i = 0; i < 180; i++) reel.step(1 / 60, sink)
    expect(seen).toBe(1)
  })

  it('each fills the wedge it was marked with, to its rim and no further', () => {
    expect(strong.length).toBeGreaterThan(35)
    for (const { e, a } of strong) for (const weak of [false, true]) {
      const half = (a.w! * Math.PI) / 180, r = a.r!
      const s = draw(`${e.id}:cone`, r, half, weak)
      expect(s.waves[0], e.id).toMatchObject({ r, s: { a: 0.7, half } })
      for (const w of s.waves) { expect(w.r).toBeLessThanOrEqual(r); expect(w.s.half).toBeLessThanOrEqual(half + 1e-6) }
      // One picture of the ground, exactly the wedge.
      expect(s.marks.filter(m => m.kind >= DECAL.swathe), e.id).toMatchObject([{ r, strength: half }])
      for (const p of s.things) {
        expect(Math.hypot(p.x, p.z), `${e.id} reach`).toBeLessThan(r)
        const off = Math.atan2(p.x, p.z) - 0.7
        expect(Math.abs(Math.atan2(Math.sin(off), Math.cos(off))), `${e.id} side`).toBeLessThan(half + 0.06)
      }
      expect(s.things.length, e.id).toBeLessThan(26)
      expect(s.loose + s.things.length, e.id).toBeGreaterThan(8)
      expect(s.loose, e.id).toBeLessThan(weak ? 110 : 160)
    }
  })

  it('its mark is laid finely enough to follow the ground (bumps came through it)', () => {
    for (const bare of [false, true]) {
      const d = new Decals(new Group(), 8, bare)
      const last = d.mesh.children.at(-1) as unknown as { geometry: BufferGeometry }
      const cells = Math.sqrt(last.geometry.getAttribute('position').count) - 1
      // The widest usual wedge (11 m) in cells under 0.9 m.
      expect((2 * 11 * 1.12) / cells).toBeLessThan(0.9)
    }
  })

  it('a beast of fire breathes fire, a blade cuts, a brute breaks the ground', () => {
    for (const [id, what] of [['chimera', 'fire'], ['voidDragon', 'void'], ['outlawCaptain', 'blade'], ['goblinTyrant', 'rubble'], ['centaurWarchief', 'rubble'], ['thornfather', 'roots'], ['broodMother', 'venom']] as const) expect(surgeOf(`${id}:cone`), id).toBe(what)
    expect(new Set(strong.map(q => surgeOf(q.e.id))).size).toBe(9)
    expect(surge).toBeTypeOf('function')
  })
})

describe('ground an enemy has set alight', () => {
  it('is drawn without a ring a patch', () => {
    const none = (): void => {}
    const host = { sprites: { emit: none }, heads: { emit: none }, decals: { add: () => { throw new Error('a sign') } }, props: { add: none }, weak: false, bare: false, later: none, ring: () => { throw new Error('a ring') } } as unknown as KitHost
    expect(drawFx(new FxKit(host), { t: 'fx', id: 'field:burning', by: 'voidDragon', x: 0, z: 0, r: 1.35, dur: 6, foe: true, color: '#c87aff' }, null, 1)).toBe(true)
    drawFx(new FxKit(host), { t: 'fx', id: 'burst:ember', by: 'voidDragon', x: 0, z: 0, r: 1.4, color: '#c87aff' }, null, 1)
  })
})

describe('what a great beast spits', () => {
  it('leaves its mouth wherever the head is, in one body, and comes down on the mark on time', () => {
    const s = new Spit()
    s.spit('venom', '#9ccc24', 7, 0, 2.6, 0, 6, 2, 0.5)
    // (The first word of the real mouth moves what has already left.)
    s.update(1 / 60)
    s.mouth(0.4, 4, -0.5)
    s.update(1 / 60)
    const head = s.at(0)!
    expect(Math.hypot(head.x - 0.4, head.y - 4, head.z + 0.5)).toBeLessThan(0.9)
    for (let i = 0; i < 27; i++) {
      s.mouth(0.4 + i * 0.01, 4 - i * 0.03, -0.5)
      s.update(1 / 60)
      // Each lump touches the next: it never falls into balls.
      for (let j = 1; j < LUMPS; j++) { const a = s.at(j - 1), b = s.at(j); if (a && b) expect(Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z)).toBeLessThan(a.r + b.r) }
    }
    const down = s.at(0)!
    expect(Math.hypot(down.x - 6, down.z - 2)).toBeLessThan(1)
    expect(down.y).toBeLessThan(1.2)
    for (let i = 0; i < 3; i++) s.update(1 / 60)
    expect(s.at(0)).toBeNull()
    for (let i = 0; i < 20; i++) s.update(1 / 60)
    expect(s.live).toBe(false)
  })

  it('is thrown up again inside what it hurts, and no further', () => {
    const s = new Spit()
    for (const body of ['venom', 'fire'] as const) {
      s.burst(body, '#ff7a2a', 0, 0, 2.2)
      let far = 0
      for (let i = 0; i < 60; i++) { s.update(1 / 60); for (let j = 0; j < LUMPS; j++) { const l = s.at(j); if (l) far = Math.max(far, Math.hypot(l.x, l.z)) } }
      expect(far, body).toBeGreaterThan(1.5)
      expect(far, body).toBeLessThan(2.5)
      expect(s.live).toBe(false)
    }
  })

  it('leaves a pool of venom, or burnt ground, as wide as the blow', () => {
    for (const [body, kind] of [['venom', DECAL.acid], ['fire', DECAL.scorch]] as const) {
      const marks: Array<{ kind: number; r: number }> = [], none = (): void => {}
      const host = { sprites: { emit: none }, heads: { emit: none }, decals: { add: (d: never) => { marks.push(d) } }, props: { add: none }, weak: false, bare: false, later: none, ring: none, flash: none } as unknown as KitHost
      landSpit(new FxKit(host), null, body, 0, 0, 2.2, '#ff7a2a')
      expect(marks.filter(m => m.kind === kind), body).toMatchObject([{ r: 2.2 }])
    }
  })
})
