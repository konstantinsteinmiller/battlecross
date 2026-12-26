import { type SkinnedMesh, Vector3 } from 'three'
import { describe, expect, it } from 'vitest'
import { animate } from '@/game/gfx/rigs/anim'
import { makeRigView, type RigView } from '@/game/gfx/rigs/index'
import { driveAnim, labAnims, type LabChar, labCharacters, labLook, labUnit } from '@/game/gfx/rigs/labCatalogue'
import { skinner } from '@/game/gfx/sculpt/verify'

/**
 * #306, "all animations look like natural movement and no shortcuts like bump forward for an attack": what can be measured of it, on every
 * character of the lab. How it looks is judged in film strips (`scripts/anim-strip.mjs`); this keeps the shortcuts from coming back.
 */
const DT = 1 / 30
const q = new Vector3()

interface Frame { t: number; low: number; high: number; v: RigView }
const play = (c: LabChar, id: string, each: (f: Frame) => void, measure = true): RigView => {
  const u = labUnit(c), v = makeRigView(u, labLook(c) ?? undefined, null)
  const a = labAnims(c, v).find(x => x.id === id)
  if (!a) return v
  const mesh = v.rig.mesh as SkinnedMesh, g = mesh.geometry, skin = skinner(mesh, g), n = g.attributes.position!.count
  const stride = Math.max(1, Math.floor(n / 700))
  // (A cape is cloth and finds the ground itself: `sculptCape.test.ts`.)
  const si = g.attributes.skinIndex!, cape = new Set(mesh.skeleton.bones.flatMap((b, i) => b.name.startsWith('cape') ? [i] : []))
  let time = 0
  // It stands a moment first.
  const idle = labAnims(c, v)[0]!
  for (let k = 0; k < 12; k++) { driveAnim(c, v, u, idle, k * DT); animate(v, u, 0, 0, time += DT, DT) }
  for (let t = 0; t < a.period; t += DT) {
    driveAnim(c, v, u, a, t); animate(v, u, 0, 0, time += DT, DT)
    let low = Infinity, high = -Infinity
    if (measure) {
      v.rig.root.updateMatrixWorld(true)
      if (!skin.pose()) continue
      for (let i = 0; i < n; i += stride) { if (cape.has(si.getX(i))) continue; skin.at(i, q); q.applyMatrix4(mesh.matrixWorld); low = Math.min(low, q.y); high = Math.max(high, q.y) }
    }
    each({ t, low, high, v })
  }
  return v
}

const cast = labCharacters().filter(c => c.kind !== 'prop')
const views = new Map(cast.map(c => [c.id, makeRigView(labUnit(c), labLook(c) ?? undefined, null)]))
const of = (...f: string[]): Array<[string, LabChar]> => cast.filter(c => f.includes(views.get(c.id)!.family)).map(c => [c.id, c])
const tall = (c: LabChar): number => { let h = 0; play(c, 'idle', f => { if (f.t < 0.1) h = f.high - Math.min(0, f.low) }); return h }

describe('natural motion (#306)', () => {
  it.each(of('humanoid', 'naga', 'beast', 'spider', 'dragon', 'wyvern'))('%s dies lying on the ground: not on its head, not in it, not over it', (id, c) => {
    const h = tall(c)
    let low = 0, high = 0, up = 1
    play(c, 'react:death', (f) => { if (f.t > 0.9 && f.t < 1.05) { low = f.low; high = f.high; up = q.setFromMatrixColumn(f.v.rig.bones.body?.matrixWorld ?? f.v.rig.root.matrixWorld, 1).normalize().y } })
    expect(low, 'sunk').toBeGreaterThan(-0.12 * h)
    expect(low, 'hanging in the air').toBeLessThan(0.1 * h)
    // (A summon is dismissed, not killed.)
    // (A spider lies on its back, its legs drawn in over it.)
    if (views.get(id)!.family === 'spider') expect(up, 'on its back').toBeLessThan(-0.8)
    // (A mole on its side is as high as on its feet: its back must be level instead.)
    else if (id.startsWith('minion')) return
    else if (views.get(id)!.family === 'beast') expect(Math.abs(up), 'on its side').toBeLessThan(0.6)
    else expect(high, 'still up').toBeLessThan(0.86 * h)
  })

  // (Not a centaur: the horse stands while its man shoots, `centaurRig.test.ts`.)
  it.each(of('beast', 'spider', 'dragon', 'wyvern').filter(([id]) => !views.get(id)!.man))('%s attacks with its body: the trunk, the legs or the wings and the head each take part, and it is no slide', (_id, c) => {
    const rest = new Map<string, number[]>(), far = new Map<string, number>()
    let slid = 0
    play(c, 'attack:0', ({ v, t }) => {
      for (const [n, b] of Object.entries(v.rig.bones)) {
        if (!b) continue
        const now = [...b.quaternion.toArray(), ...b.position.toArray()]
        if (t === 0) rest.set(n, now)
        const r = rest.get(n)!
        const d = 2 * Math.acos(Math.min(1, Math.abs(r[0]! * now[0]! + r[1]! * now[1]! + r[2]! * now[2]! + r[3]! * now[3]!))) + Math.hypot(now[4]! - r[4]!, now[5]! - r[5]!, now[6]! - r[6]!)
        far.set(n, Math.max(far.get(n) ?? 0, d))
      }
      slid = Math.max(slid, Math.abs(v.rootZ))
    }, false)
    const most = (re: RegExp): number => Math.max(...[...far].filter(([n]) => re.test(n)).map(([, d]) => d), 0)
    expect(most(/^body$/), 'the trunk').toBeGreaterThan(0.12)
    expect(most(/^(leg|shin|wing)/), 'the limbs').toBeGreaterThan(0.25)
    expect(most(/^(head|neck|abdomen)/), 'the head').toBeGreaterThan(0.12)
    expect(slid, 'a bump forward of the whole model').toBeLessThan(0.05)
  })

  it('every animal has knees, and every four-legged one a back that bends', () => {
    for (const [id, c] of of('beast', 'spider', 'dragon')) {
      const b = views.get(id)!.rig.bones
      expect(Object.keys(b).some(n => /^(shin|knee)/.test(n)), id + ' knees').toBe(true)
      if (views.get(id)!.family === 'beast') expect(b.rump, c.id + ' rump').toBeTruthy()
    }
  })

  it.each(of('humanoid').filter(([id]) => /^(hero|look)/.test(id)).slice(0, 6))('%s rolls over on the ground: neither through it nor above it', (_id, c) => {
    const h = tall(c)
    const lows: string[] = []
    play(c, 'cast:roll', (f) => { if (f.low < -0.1 * h || (f.v.pitch > 0.8 && f.v.pitch < 5.6 && f.low > 0.14 * h)) lows.push(`${f.t.toFixed(2)} pitch ${f.v.pitch.toFixed(2)}: ${f.low.toFixed(2)}`) })
    expect(lows).toEqual([])
  })

  it.each(cast.filter(c => c.kind === 'enemy').map(c => [c.id, c] as const))('%s comes into the world at its own size: nothing swells past it', (_id, c) => {
    let big = 0
    play(c, 'react:spawn', ({ v, t }) => { if (t < 0.6) big = Math.max(big, v.rig.root.scale.y / v.scale) }, false)
    expect(big).toBeLessThan(1.08)
  })
})
