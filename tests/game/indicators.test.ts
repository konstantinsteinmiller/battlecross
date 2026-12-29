import { readFileSync } from 'node:fs'
import { AdditiveBlending, Scene, type InstancedBufferGeometry, type Material, type Mesh } from 'three'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { ENEMIES, type AbilityDef } from '@/game/data/enemies'
import { Markers } from '@/game/gfx/markers'
import { MARK, Telegraphs } from '@/game/gfx/telegraphs'
import { Vfx } from '@/game/gfx/vfx'
import { startAbility } from '@/game/sim/abilities'
import { setupRun } from '@/game/sim/bot'
import { spawnEnemy } from '@/game/sim/spawn'
import { stepSim } from '@/game/sim/step'
import type { Telegraph } from '@/game/sim/types'
import { edgeFrame, edgeOf, hitArc, hitBearing } from '@/components/hud/hudMarks'

/** The marks that warn, aim and point (owner, 2026-12-25: `indicator-polish`): they say the truth, in one language, in one draw. */

/** Metres from (x, z) to the edge of a preview's area (negative inside it). */
const outside = (t: Telegraph, x: number, z: number): number => {
  const dx = x - t.x
  const dz = z - t.z
  const l = Math.hypot(dx, dz)
  if (t.shape === 'circle') return l - t.r
  const px = dx * Math.cos(t.a) - dz * Math.sin(t.a)
  const py = dx * Math.sin(t.a) + dz * Math.cos(t.a)
  if (t.shape === 'cone') return Math.max(l - t.r, l * Math.sin(Math.min(1.5, Math.abs(Math.atan2(px, py)) - t.w)))
  return Math.max(Math.abs(px) - t.w, -py, py - t.r)
}

/** Play `ab` of enemy `id` at a hero who then stands `at` (metres off the preview's edge, + outside), and say what he lost. */
const play = (id: string, index: number, at: number): { lost: number; tele: Telegraph } => {
  const { sim, plan } = setupRun({ zone: 'peak', level: 20, cls: 'aegis', seed: 5 })
  const hero = sim.hero.unit
  const u = spawnEnemy(sim, id, hero.x + 2.5, hero.z)!
  // (Everyone else far off and asleep.)
  const away = (): void => { for (const o of sim.units) if (o !== u && o.team === 1) { o.x = o.px = 3; o.z = o.pz = 3; o.awake = false; o.action = null } }
  away()
  u.x = u.px = hero.x + 2.5
  u.z = u.pz = hero.z
  u.awake = true
  const ab = ENEMIES.find(e => e.id === u.kind)!.abilities[index]!
  hero.s.dodge = 0
  hero.hp = hero.s.maxHp
  hero.shield = 0
  sim.events.length = 0
  startAbility(sim, u, ab, index, hero)
  const e = sim.events.find(q => q.t === 'tele')
  if (!e || e.t !== 'tele') throw new Error(`${id} ${ab.kind}: no preview`)
  const tele = { ...e.tele }
  // Out along the middle of the area until he stands `at` metres off its far edge.
  const a = tele.shape === 'circle' ? -Math.PI / 2 : tele.a
  let d = 0
  while (d < 40 && outside(tele, tele.x + Math.sin(a) * d, tele.z + Math.cos(a) * d) < at) d += 0.02
  const x = tele.x + Math.sin(a) * d
  const z = tele.z + Math.cos(a) * d
  let low = hero.hp
  for (let i = 0; i < 60 * (tele.dur + 0.12); i++) {
    hero.x = hero.px = x
    hero.z = hero.pz = z
    away()
    stepSim(sim, plan, 1 / 60)
    low = Math.min(low, hero.hp)
  }
  return { lost: hero.s.maxHp - low, tele }
}

describe('a preview tells the truth', () => {
  // One enemy for every kind of blow that lands on the ground under its own preview.
  const kinds: AbilityDef['kind'][] = ['slam', 'smash', 'cone', 'line']
  for (const kind of kinds) {
    it(`${kind}: it hits up to the drawn edge and not past it`, () => {
      const e = ENEMIES.find(q => !q.script && q.abilities.some(a => a.kind === kind && !a.patch && !a.charged))!
      expect(e, kind).toBeTruthy()
      const i = e.abilities.findIndex(a => a.kind === kind && !a.patch && !a.charged)
      const inside = play(e.id, i, -0.15)
      expect(inside.lost, `${e.id} ${kind}, just inside`).toBeGreaterThan(0)
      // (His own body counts: he is clear once it is.)
      const past = play(e.id, i, 0.75)
      expect(past.lost, `${e.id} ${kind}, just outside`).toBe(0)
    })
  }
})

describe('one language, one draw', () => {
  // The soft textures are painted on a canvas nobody looks at here.
  beforeAll(() => {
    const g: unknown = new Proxy({}, { get: (_, k) => (k === 'createRadialGradient' || k === 'createLinearGradient' ? () => ({ addColorStop: () => {} }) : k === 'getImageData' ? () => ({ data: new Uint8ClampedArray(4) }) : () => {}), set: () => true })
    vi.stubGlobal('document', { createElement: () => ({ width: 0, height: 0, getContext: () => g }) })
  })
  afterAll(() => { vi.unstubAllGlobals() })
  const live = (t: Telegraphs): number => (t.mesh.geometry as InstancedBufferGeometry).instanceCount
  const shapes = (t: Telegraphs): number[] => Array.from({ length: live(t) }, (_, i) => (t.mesh.geometry.getAttribute('iB').array as Float32Array)[i * 4]!)

  it('rings, fields, sweeps and a boss\'s presence are instances of the previews\' mesh, never a mesh of their own', () => {
    const v = new Vfx(new Scene())
    const count = (): number => { let n = 0; v.root.traverse(() => { n++ }); return n }
    const before = count()
    for (let i = 0; i < 30; i++) v.ring(i, 0, 0.2, 2, '#ffffff', 0.5)
    v.field('venom', 0, 0, 2, 3, '#7be03a', true)
    v.arc(0, 0, 0, 2, 0.9, '#ffffff', 0.3)
    v.aura(0, 0, 2, '#ff5a5a', 0)
    v.update(1 / 60, 0)
    expect(count()).toBe(before)
    const s = shapes(v.teles)
    expect(s.filter(q => q === MARK.ring)).toHaveLength(31) // (and the one a field opens with)
    for (const q of [MARK.field, MARK.presence, MARK.crescent]) expect(s).toContain(q)
    // Gone when their time is up; a presence only as long as it is called for.
    for (let i = 0; i < 40; i++) v.update(1 / 60, 0)
    expect(shapes(v.teles)).toEqual([MARK.field])
    v.clear()
    v.update(1 / 60, 0)
    expect(live(v.teles)).toBe(0)
  })

  it('an enemy\'s field shows its teeth, the hero\'s does not', () => {
    const v = new Vfx(new Scene())
    v.field('burning', 0, 0, 2, 3, '#ff7a1a', true)
    v.field('banner', 5, 0, 2, 3, '#ffd84a')
    v.update(1 / 60, 0)
    const b = v.teles.mesh.geometry.getAttribute('iB').array as Float32Array
    const teeth = Array.from({ length: live(v.teles) }, (_, i) => i).filter(i => b[i * 4] === MARK.field).map(i => b[i * 4 + 2])
    expect(teeth).toEqual([1, 0])
  })

  it('burning patches that touch are one lane without rims; one that stands alone keeps its teeth', () => {
    const v = new Vfx(new Scene())
    const rims = (): number => { v.update(1 / 60, 0); return shapes(v.teles).filter(q => q === MARK.field).length }
    v.field('burning', 0, 0, 1.35, 6, '#c87aff', true)
    expect(rims()).toBe(1)
    for (let i = 1; i < 12; i++) v.field('burning', i * 1.1, 0, 1.35, 6, '#c87aff', true)
    expect(rims()).toBe(0)
    v.field('burning', 0, 9, 1.35, 6, '#c87aff', true)
    expect(rims()).toBe(1)
    // A fire that lasts the whole siege keeps its rim.
    v.field('burning', 0, 20, 2, 1e9, '#ff7a1a', true)
    expect(rims()).toBe(2)
  })

  it('no mark on the ground is made of added light: it burns out on snow and sand', () => {
    const scene = new Scene()
    const m = new Markers(scene)
    const t = new Telegraphs(scene)
    const mats: Material[] = [t.mesh.material as Material]
    m.root.traverse(o => { const q = (o as Mesh).material as Material | undefined; if (q) mats.push(q) })
    expect(mats.length).toBeGreaterThan(5)
    for (const q of mats) { expect(q.blending).not.toBe(AdditiveBlending); expect(q.depthWrite).toBe(false) }
    // One pen: neither file draws its ink by hand.
    for (const f of ['telegraphs', 'markers']) expect(readFileSync(`src/game/gfx/${f}.ts`, 'utf8')).toContain('${PEN_GLSL}')
  })

  it('the target\'s frame glides to a new target and stays on a walking one', () => {
    const m = new Markers(new Scene())
    const ring = (): Mesh => (m as unknown as { targetRing: Mesh }).targetRing
    m.target(0, 0, 0.5, true)
    m.target(0.1, 0, 0.5, true)
    expect(ring().position.x).toBeCloseTo(0.1, 5)
    m.target(6, 0, 0.5, true)
    expect(ring().position.x).toBeLessThan(1)
    for (let i = 0; i < 30; i++) { m.update(1 / 60); m.target(6, 0, 0.5, true) }
    expect(ring().position.x).toBeCloseTo(6, 1)
  })
})

describe('the HUD\'s marks', () => {
  it('a hit\'s arc points at whoever dealt it, as the screen shows them', () => {
    const p = 0.9
    expect(hitBearing(0, -5, p)).toBeCloseTo(0, 5) // north: up
    expect(hitBearing(5, 0, p)).toBeCloseTo(Math.PI / 2, 5) // east: right
    expect(Math.abs(hitBearing(0, 5, p))).toBeCloseTo(Math.PI, 5) // south: down
    expect(hitBearing(-5, 0, p)).toBeCloseTo(-Math.PI / 2, 5)
    expect(hitArc(1).length).toBeGreaterThan(40)
  })

  it('the frame at the edge says what holds him before what eats at him, each in a shape of its own', () => {
    expect(edgeOf(['haste'])).toBe('')
    expect(edgeOf(['poison', 'frozen'])).toBe('frost')
    expect(edgeOf(['poison', 'burn'])).toBe('fire')
    const all = (['danger', 'frost', 'venom', 'fire'] as const).map(edgeFrame)
    expect(new Set(all).size).toBe(4)
    for (const f of all) expect(f).toMatch(/^url\("data:image\/svg\+xml,/)
  })
})
