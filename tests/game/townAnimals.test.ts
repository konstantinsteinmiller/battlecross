// @vitest-environment jsdom
import { describe, expect, it } from 'vitest'
import type { Rig } from '@/game/gfx/kit'
import { stubCanvas } from './zfightTools'

/**
 * The towns' animals (roadmap #97): who lives in which town, and the three
 * things they do for the hero — the dog trots up and sits, the strolling cat
 * keeps out of reach, the squirrel runs up its tree and hides.
 */

stubCanvas()

const build = async (town: 'sunford' | 'oakhaven' | 'ironhold' | 'silverbridge', flags: string[] = [], low = false) => {
  const { generateTown } = await import('@/game/sim/townGen')
  const { TOWNS } = await import('@/game/data/zones')
  const { setGround } = await import('@/game/gfx/ground')
  const { Sim } = await import('@/game/sim/world')
  const { TownAnimals } = await import('@/game/gfx/townAnimals')
  const plan = generateTown(TOWNS[town], new Set(flags), 7)
  setGround({ w: plan.w, h: plan.h, height: plan.height })
  const sim = new Sim({ seed: 7, w: plan.w, h: plan.h, level: 1, difficulty: 1, mode: 'town', zone: town })
  const zoo = new TownAnimals(plan.town!, plan.w, plan.h, sim.grid)
  if (!plan.town!.ruined) zoo.populate(low, plan.seed)
  return { plan, zoo }
}

const count = (zoo: { beasts: Array<{ kind: string }> }, kind: string): number => zoo.beasts.filter(b => b.kind === kind).length

describe('the towns\' animals (#97)', () => {
  it('every living town has cats and a dog; the leafy ones squirrels; the rural ones hens', async () => {
    for (const town of ['sunford', 'oakhaven', 'ironhold', 'silverbridge'] as const) {
      const { plan, zoo } = await build(town)
      expect(count(zoo, 'cat'), town).toBeGreaterThanOrEqual(2)
      expect(count(zoo, 'dog'), town).toBeGreaterThanOrEqual(1)
      const trees = plan.town!.props.filter(p => p.kind === 'tree').length
      if (trees) expect(count(zoo, 'squirrel'), town).toBeGreaterThanOrEqual(1)
      if (plan.town!.style === 'mountain') expect(count(zoo, 'hen'), town).toBe(0)
      // Each stands on open town ground, never in a house or a wall.
      for (const b of zoo.beasts) {
        const c = plan.town!.cell[Math.floor(b.z / 1.5) * plan.w + Math.floor(b.x / 1.5)]
        expect([0, 1, 2, 6, 9], `${town} ${b.kind} at ${b.x.toFixed(1)}, ${b.z.toFixed(1)}`).toContain(c)
      }
    }
  })

  it('the big town has the most; a weak device fewer; a burnt town none', async () => {
    const big = await build('silverbridge')
    const small = await build('sunford')
    expect(big.zoo.beasts.length).toBeGreaterThanOrEqual(small.zoo.beasts.length)
    const low = await build('silverbridge', [], true)
    expect(low.zoo.beasts.length).toBeLessThan(big.zoo.beasts.length)
    expect(low.zoo.beasts.length).toBeGreaterThan(0)
    const fallen = await build('oakhaven', ['oakhavenFallen'])
    expect(fallen.zoo.beasts).toHaveLength(0)
  })

  it('the dog trots up to the hero and sits at his feet, then goes back to its rounds', async () => {
    const { zoo } = await build('sunford')
    const dog = zoo.beasts.find(b => b.kind === 'dog')!
    // The hero a few steps off, on open ground the dog can walk to.
    const canWalk = (zoo as unknown as { canWalk: (ax: number, az: number, bx: number, bz: number) => boolean }).canWalk.bind(zoo)
    let hx = dog.x
    let hz = dog.z
    for (let a = 0; a < 16; a++) {
      const x = dog.x + Math.cos(a * 0.39) * 4
      const z = dog.z + Math.sin(a * 0.39) * 4
      if (canWalk(dog.x, dog.z, x, z)) { hx = x; hz = z; break }
    }
    expect(hx !== dog.x || hz !== dog.z).toBe(true)
    const start = Math.hypot(hx - dog.x, hz - dog.z)
    for (let i = 0; i < 30; i++) zoo.update(1 / 20, hx, hz)
    expect(dog.mode).toBe('greet')
    expect(Math.hypot(hx - dog.x, hz - dog.z)).toBeLessThan(start)
    // Within its nine seconds it reaches him, bows, and sits.
    for (let i = 0; i < 70; i++) zoo.update(1 / 20, hx, hz)
    expect(dog.mode).toBe('greet')
    expect(Math.hypot(hx - dog.x, hz - dog.z)).toBeLessThan(1.6)
    expect(dog.move.act).toBe('sit')
    expect(dog.move.glad).toBe(1)
    // After a while it loses interest, and waits before greeting again.
    for (let i = 0; i < 200; i++) zoo.update(1 / 20, hx, hz)
    expect(dog.mode).not.toBe('greet')
    expect(dog.cool).toBeGreaterThan(0)
  })

  it('a squirrel runs up its tree when the hero comes near, hides, and comes down when he has gone', async () => {
    const { zoo } = await build('sunford')
    const sq = zoo.beasts.find(b => b.kind === 'squirrel')
    if (!sq) return
    for (let i = 0; i < 200 && sq.obj.visible; i++) zoo.update(1 / 20, sq.x + 1, sq.z)
    expect(sq.obj.visible).toBe(false)
    expect(sq.mode).toBe('sit')
    // The hero far away: it comes back down to the ground.
    for (let i = 0; i < 200 && sq.mode !== 'idle'; i++) zoo.update(1 / 20, sq.x + 40, sq.z)
    expect(sq.obj.visible).toBe(true)
    expect(sq.mode).toBe('idle')
  })

  it('a strolling cat keeps out of the hero\'s reach; a doorstep cat watches him', async () => {
    const { zoo } = await build('silverbridge')
    const stroller = zoo.beasts.find(b => b.kind === 'cat' && !b.sitter)!
    for (let i = 0; i < 10; i++) zoo.update(1 / 20, stroller.x + 1, stroller.z)
    expect(stroller.mode).toBe('flee')
    expect(stroller.tx).toBeLessThan(stroller.x + 0.01)
    const sitter = zoo.beasts.find(b => b.kind === 'cat' && b.sitter)!
    for (let i = 0; i < 40; i++) zoo.update(1 / 20, sitter.x + 3, sitter.z)
    // Looking toward him (to its right of where it faces, within reach).
    expect(sitter.move.look).toBe(1)
    const { Euler } = await import('three')
    expect(Math.abs(new Euler().setFromQuaternion(sitter.rig.bones.head!.quaternion, 'YXZ').y)).toBeGreaterThan(0.2)
  })
})

/** The sculpted cast as the game packs it (`public/models/film.bin` to `cast.bin`), for the animals in their sculpts. */
const sculpted = async () => {
  const { readFileSync } = await import('node:fs')
  const { gunzipSync } = await import('node:zlib')
  const { castOf, makeDresser } = await import('@/game/gfx/sculpt/live')
  const all = ['film', 'land', 'gnomes', 'first', 'cast'].map(f => castOf(new Uint8Array(gunzipSync(readFileSync(`public/models/${f}.bin`)))))
  return makeDresser({ whole: new Map(all.flatMap(c => [...c.whole])), kit: new Map(all.flatMap(c => [...c.kit])) })
}

/** Every vertex of an animal's body as posed, in the world. */
const posed = async (rig: Rig, each: (x: number, y: number, z: number) => void, only?: RegExp): Promise<void> => {
  const { Vector3 } = await import('three')
  const v = new Vector3(), p = rig.mesh.geometry.getAttribute('position'), si = rig.mesh.geometry.getAttribute('skinIndex')
  const names = rig.mesh.skeleton.bones.map(b => b.name)
  rig.root.updateMatrixWorld(true)
  rig.mesh.skeleton.update()
  for (let i = 0; i < p.count; i++) {
    if (only && !only.test(names[si.getX(i)]!)) continue
    rig.mesh.getVertexPosition(i, v).applyMatrix4(rig.mesh.matrixWorld)
    each(v.x, v.y, v.z)
  }
}

describe('the animals move on joints of their own (owner, 2026-12-26)', () => {
  const PACES = [['cat', 0], ['cat', 1], ['dog', 0], ['dog', 1], ['hen', 0]] as const

  it('a foot on the ground stays put while the body goes over it, in every gait', async () => {
    const { makePet } = await import('@/game/gfx/rigs/index')
    const { petMove, posePet } = await import('@/game/gfx/rigs/petPose')
    const { PET_PACE, PET_SCALE } = await import('@/game/gfx/rigs/pets')
    const { Vector3 } = await import('three')
    for (const [kind, k] of PACES) {
      const rig = makePet(kind, '')
      const m = petMove(PET_SCALE[kind])
      m.speed = PET_PACE[kind][k]
      const feet = kind === 'hen' ? ['footL', 'footR'] : ['footFL', 'footFR', 'footBL', 'footBR']
      rig.root.updateMatrixWorld(true)
      // Each foot's sole, held in its last bone.
      const soles = feet.map((f) => { const b = rig.bones[f]!, w = b.getWorldPosition(new Vector3()); return b.worldToLocal(new Vector3(w.x, 0, rig.quad ? rig.quad.legs[f.slice(4) as 'FL'].footZ * PET_SCALE[kind] : w.z)) })
      const way: Array<Array<[number, number]>> = feet.map(() => []), now = new Vector3()
      for (let f = 0; f < 240; f++) {
        rig.root.position.z = f / 60 * m.speed
        posePet(rig, kind, m, f / 60, 0)
        rig.root.updateMatrixWorld(true)
        if (f > 40) feet.forEach((b, i) => { rig.bones[b]!.localToWorld(now.copy(soles[i]!)); way[i]!.push([now.y, now.z]) })
      }
      let slid = 0, planted = 0, lifted = 0
      for (const w of way) {
        const floor = Math.min(...w.map(q => q[0]))
        expect(Math.abs(floor), `${kind} ${k}: the ground it treads on`).toBeLessThan(0.02)
        w.forEach(([y, z], f) => {
          if (y > floor + 0.02) lifted++
          if (f > 1 && f < w.length - 1 && y < floor + 0.004 && [f - 2, f - 1, f + 1].every(g => w[g]![0] < floor + 0.004)) { planted++; slid = Math.max(slid, Math.abs(z - w[f - 1]![1])) }
        })
      }
      expect(planted, `${kind} ${k}: its feet are on the ground`).toBeGreaterThan(60)
      expect(lifted, `${kind} ${k}: and leave it`).toBeGreaterThan(60)
      // A frame's step of the body is speed / 60: a planted foot (not in the frame it comes down or leaves) moves less than an eighth of that.
      expect(slid, `${kind} ${k}: the most a planted foot slid in a frame`).toBeLessThan(m.speed / 60 / 8)
    }
  })

  it('each does what its kind does: the cat sits on its rump and brings a paw to its mouth, the dog bows, the squirrel sits up and eats from its hands, the hen pecks the ground', async () => {
    const { makePet } = await import('@/game/gfx/rigs/index')
    const { petMove, posePet } = await import('@/game/gfx/rigs/petPose')
    const { Vector3 } = await import('three')
    type Kind = 'cat' | 'dog' | 'squirrel' | 'hen'
    /** Rig units: where a spot of a bone (as built, in rig space) is after `secs` of `act`. */
    const spot = (kind: Kind, act: string, secs: number, ...at: Array<[string, number, number, number]>) => {
      const rig = makePet(kind, '')
      rig.root.scale.setScalar(1)
      rig.root.updateMatrixWorld(true)
      const local = at.map(([b, x, y, z]) => rig.bones[b]!.worldToLocal(new Vector3(x, y, z)))
      const m = petMove(1)
      m.act = act as never
      for (let f = 0; f <= secs * 60; f++) { m.actT = f / 60; posePet(rig, kind, m, 5 + f / 60, 0) }
      rig.root.updateMatrixWorld(true)
      return at.map(([b], i) => rig.bones[b]!.localToWorld(local[i]!))
    }
    const mouth: [string, number, number, number] = ['head', 0, 0.52, 0.52]
    const [rump, crown] = spot('cat', 'sit', 2, ['rump', 0, 0.3, -0.3], ['head', 0, 0.76, 0.33])
    expect(rump!.y, 'the cat sits on the ground').toBeLessThan(0.1)
    expect(crown!.y, 'and holds its head up').toBeGreaterThan(0.75)
    const [tip] = spot('cat', 'sit', 2, ['tail3', 0, 0.875, -0.405])
    expect(tip!.y, 'its tail lies on the ground').toBeLessThan(0.12)
    expect(tip!.y).toBeGreaterThan(0)
    expect(tip!.z, 'round its side, not out behind it').toBeGreaterThan(-0.25)
    const [lip, paw] = spot('cat', 'wash', 1, mouth, ['footFR', 0.107, 0.02, 0.2])
    expect(lip!.distanceTo(paw!), 'the paw is at its mouth').toBeLessThan(0.16)
    const [chest, loin] = spot('dog', 'bow', 1, ['body', 0, 0.55, 0.3], ['rump', 0, 0.6, -0.35])
    expect(loin!.y - chest!.y, 'the dog bows: rump over chest').toBeGreaterThan(0.2)
    const [nose, hand, foot] = spot('squirrel', 'nibble', 2, ['head', 0, 0.3, 0.38], ['footFR', 0.09, 0.02, 0.2], ['footBR', 0.124, 0.01, -0.04])
    expect(nose!.distanceTo(hand!), 'the squirrel\'s hands are at its mouth').toBeLessThan(0.16)
    expect(nose!.y, 'and it sits up').toBeGreaterThan(0.33)
    expect(Math.abs(foot!.y), 'on its hind feet').toBeLessThan(0.03)
    let low = Infinity
    for (let t = 0.5; t < 1.3; t += 0.1) low = Math.min(low, spot('hen', 'peck', t, ['head', 0, 0.51, 0.23])[0]!.y)
    expect(low, 'the hen\'s beak reaches the ground').toBeLessThan(0.07)
    expect(low, 'and does not go into it').toBeGreaterThan(-0.03)
  })

  it('a dog on its rounds, sitting, lying or greeting stands on the ground, on grass and on the cobbles, drawn and sculpted (#123)', async () => {
    const { groundAt } = await import('@/game/gfx/ground')
    const { setRigDresser } = await import('@/game/gfx/rigs/index')
    const { CELL } = await import('@/game/sim/grid')
    const { TC_GRASS, TC_STREET } = await import('@/game/sim/town')
    try {
      for (const dress of [null, await sculpted()]) {
        setRigDresser(dress)
        const { plan, zoo } = await build('sunford')
        const t = plan.town!
        // A flat cell of each kind, its neighbours the same (no slope under the body).
        const flatCell = (kind: number): [number, number] => {
          for (let j = 2; j < plan.h - 2; j++) {
            for (let i = 2; i < plan.w - 2; i++) {
              if ([[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].every(([a, b]) => t.cell[(j + b!) * plan.w + i + a!] === kind)) {
                const x = (i + 0.5) * CELL
                const z = (j + 0.5) * CELL
                if (Math.abs(groundAt(x + 0.5, z) - groundAt(x - 0.5, z)) + Math.abs(groundAt(x, z + 0.5) - groundAt(x, z - 0.5)) < 0.02) return [x, z]
              }
            }
          }
          throw new Error(`no flat ${kind}`)
        }
        const dog = zoo.beasts.find(b => b.kind === 'dog')!
        // Cobbles lie 2.5 cm up: on the street the dog must clear them, not the ground under them.
        for (const [cell, floor] of [[TC_GRASS, 0], [TC_STREET, 0.025]] as const) {
          const [x, z] = flatCell(cell)
          for (const act of ['none', 'sit', 'sniff', 'lie', 'greet'] as const) {
            dog.x = dog.hx = dog.tx = x
            dog.z = dog.hz = dog.tz = z
            dog.mode = 'idle'
            dog.speed = 0
            dog.move.act = act === 'greet' ? 'none' : act
            dog.t = 30
            dog.cool = act === 'greet' ? 0 : 99
            // Greeting, the hero stands close by: it sits at his feet. Else he is far off.
            const hx = act === 'greet' ? x + 1.2 : x + 20
            let worst = Infinity
            for (let i = 0; i < 160; i++) {
              zoo.update(1 / 60, hx, z)
              if (i > 60 && i % 20 === 0) await posed(dog.rig, (px, py, pz) => { worst = Math.min(worst, py - groundAt(px, pz)) })
            }
            if (act === 'greet') expect(dog.move.act).toBe('sit')
            const what = `${act} on ${cell}${dress ? ', sculpted' : ''}`
            expect(worst, what).toBeGreaterThan(floor - 0.02)
            expect(worst, `${what}: rests, not hovers`).toBeLessThan(floor + 0.03)
          }
        }
      }
    } finally { setRigDresser(null) }
  }, 60000)

  it('no town animal puts a foot into the ground, in any town, gait, act or slope (#161)', async () => {
    const { groundAt } = await import('@/game/gfx/ground')
    const { setRigDresser } = await import('@/game/gfx/rigs/index')
    const { vi } = await import('vitest')
    // Their wanderings drawn from a seeded die, so every run walks the same streets.
    let seed = 1
    const rand = vi.spyOn(Math, 'random').mockImplementation(() => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646)
    setRigDresser(await sculpted())
    try {
      for (const town of ['sunford', 'oakhaven', 'ironhold', 'silverbridge'] as const) {
        const { zoo } = await build(town)
        const worst = new Map<string, number>()
        const seen = new Set<string>()
        for (let f = 0; f < 1500; f++) {
          // The hero strolls the town in a wide loop: dogs greet him, cats keep off, squirrels flee.
          const t = f / 60
          zoo.update(1 / 60, 30 + Math.cos(t * 0.3) * 25, 30 + Math.sin(t * 0.2) * 25)
          if (f % 9) continue
          for (const b of zoo.beasts) {
            if (!b.obj.visible || b.mode === 'up' || b.mode === 'down') continue
            // (Only those near him are posed.)
            if (Math.hypot(30 + Math.cos(t * 0.3) * 25 - b.x, 30 + Math.sin(t * 0.2) * 25 - b.z) > 25) continue
            seen.add(`${b.kind} ${b.speed > 0 ? 'going' : b.move.act}`)
            const key = `${town} ${b.kind} (${b.mode}, ${b.move.act})`
            await posed(b.rig, (x, y, z) => { worst.set(key, Math.min(worst.get(key) ?? Infinity, y - groundAt(x, z))) }, /^foot/)
          }
        }
        expect([...seen].some(x => x.startsWith('dog')), `${town} has a dog`).toBe(true)
        // (Within a centimetre and a half: a paw that rolls over its toes on a slope.)
        for (const [key, d] of worst) expect(d, key).toBeGreaterThan(-0.015)
      }
    } finally {
      setRigDresser(null)
      rand.mockRestore()
    }
  }, 60000)

  it('one body and one line each: two draws an animal, and few triangles', async () => {
    const { setRigDresser } = await import('@/game/gfx/rigs/index')
    const { Mesh } = await import('three')
    setRigDresser(await sculpted())
    try {
      const { zoo } = await build('silverbridge')
      for (const b of zoo.beasts) {
        let draws = 0, tris = 0
        b.obj.traverse((o) => { if (o instanceof Mesh && o.visible) { draws++; tris += o.geometry.index!.count / 3 } })
        expect(draws, b.kind).toBeLessThanOrEqual(2)
        expect(tris, b.kind).toBeLessThan(4200)
      }
    } finally { setRigDresser(null) }
  })
})

describe('a frame with no time in it (iOS delivers two on one timestamp)', () => {
  it('leaves every animal\'s pace and pose finite', async () => {
    const { zoo } = await build('sunford')
    for (let i = 0; i < 400; i++) {
      zoo.update(i % 7 === 0 ? 0 : 1 / 60, 20 + (i % 50) * 0.3, 20)
      for (const b of zoo.beasts) {
        expect(Number.isFinite(b.speed), b.kind).toBe(true)
        expect(Number.isFinite(b.obj.position.y), b.kind).toBe(true)
        for (const q of Object.values(b.rig.bones)) expect(q.quaternion.toArray().every(Number.isFinite) && q.position.toArray().every(Number.isFinite), b.kind).toBe(true)
      }
    }
  })
})
