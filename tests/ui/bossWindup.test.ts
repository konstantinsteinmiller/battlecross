import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { type SkinnedMesh, Vector3 } from 'three'
import { describe, expect, it } from 'vitest'
import { ENEMIES } from '@/game/data/enemies'
import { animate } from '@/game/gfx/rigs/anim'
import { makeRigView } from '@/game/gfx/rigs/index'
import { SCRIPT_MOVES, driveAnim, labAnims, labCharacters, labLook, labUnit } from '@/game/gfx/rigs/labCatalogue'
import { BURN_HEX, NOW_HEX, windOf } from '@/game/gfx/rigs/windup'
import { skinner } from '@/game/gfx/sculpt/verify'

/** #283: every attack of every boss is seen coming on its body, not only on the ground. */
const DT = 1 / 60
const cast = labCharacters()
const bosses = ENEMIES.filter(e => e.rank === 'boss')

describe('boss wind-ups (#283)', () => {
  it('knows every move the boss scripts make', () => {
    const dir = join(process.cwd(), 'src/game/sim/bosses')
    const known = new Set(Object.values(SCRIPT_MOVES).flat().map(m => m[0]))
    const made = readdirSync(dir).flatMap(f => [...readFileSync(join(dir, f), 'utf8').matchAll(/move\(sim, u, '(\w+)'/g)].map(m => m[1]!))
    expect(made.length).toBeGreaterThan(25)
    for (const id of made) expect(known.has(id), id).toBe(true)
    // A boss with a script of moves has them in the lab.
    for (const e of bosses) if (e.script && !['leviathan', 'grove'].includes(e.script)) expect(SCRIPT_MOVES[e.script]?.length, e.id).toBeGreaterThan(0)
  })

  it.each(bosses.map(e => [e.id]))('%s: every attack moves the whole body before it lands, and says when', (id) => {
    const c = cast.find(q => q.id === `enemy:${id}`)!
    const probe = labAnims(c, makeRigView(labUnit(c), labLook(c) ?? undefined, null)).filter(a => a.kind === 'attack' || a.kind === 'cast')
    expect(probe.length).toBeGreaterThan(0)
    for (const a of probe) {
      const u = labUnit(c), v = makeRigView(u, labLook(c) ?? undefined, null)
      // (A centaur's bow is its man's, its charge the horse's: whichever moves more.)
      const bodies = [v.rig, ...(v.man ? [v.man.rig] : [])].map((r) => { const mesh = r.mesh as SkinnedMesh; return { mesh, skin: skinner(mesh, mesh.geometry), n: mesh.geometry.attributes.position!.count } })
      const shape = (): number[][] => bodies.map(({ mesh, skin, n }) => {
        v.rig.root.updateMatrixWorld(true); skin.pose()
        const out: number[] = [], q = new Vector3()
        for (let i = 0; i < n; i += Math.max(1, Math.floor(n / 300))) { skin.at(i, q); q.applyMatrix4(mesh.matrixWorld); out.push(q.x, q.y, q.z) }
        return out
      })
      let time = 0
      for (let k = 0; k < 20; k++) { driveAnim(c, v, u, { id: 'idle', name: '', kind: 'move', period: 4 }, k * DT); animate(v, u, 0, 0, time += DT, DT) }
      const rest = shape(), h = u.h
      let far = 0, burnt = 0, now = 0, after = 0, big = 0
      for (let t = 0; t < a.period; t += DT) {
        driveAnim(c, v, u, a, t); animate(v, u, 0, 0, time += DT, DT)
        const act = u.action
        if (!act) continue
        const w = windOf(u)
        if (act.t < act.hitAt) {
          big = Math.max(big, w.swell)
          if (w.hex === BURN_HEX) burnt = Math.max(burnt, w.glow)
          if (w.hex === NOW_HEX) now = Math.max(now, w.glow)
          // Two thirds in: still well before the blow.
          if (act.t >= act.hitAt * 0.66 && !far) {
            // How far the body has gone from its stance: the mean way of all its points.
            for (const [k, p] of shape().entries()) {
              const r = rest[k]!
              let d = 0
              for (let i = 0; i < p.length; i += 3) d += Math.hypot(p[i]! - r[i]!, p[i + 1]! - r[i + 1]!, p[i + 2]! - r[i + 2]!) / (p.length / 3)
              far = Math.max(far, d)
            }
          }
        } else if (act.t > act.hitAt + 0.12) after = Math.max(after, w.glow + w.swell)
      }
      expect(far / h, `${a.name}: the body barely moves`).toBeGreaterThan(0.06)
      expect(burnt, `${a.name}: no burn`).toBeGreaterThan(0.05)
      expect(now, `${a.name}: no glint before the blow`).toBeGreaterThan(burnt)
      expect(big).toBeGreaterThan(0.04)
      expect(after, `${a.name}: still lit after the blow`).toBe(0)
    }
  })

  it('leaves ordinary foes and the hero as they are', () => {
    for (const id of ['enemy:goblin', 'enemy:wolf', 'hero-m']) {
      const c = cast.find(q => q.id === id)!, u = labUnit(c), v = makeRigView(u, labLook(c) ?? undefined, null)
      const a = labAnims(c, v).find(q => q.kind === 'attack')!
      driveAnim(c, v, u, a, 0); driveAnim(c, v, u, a, 0.15)
      expect(u.action).toBeTruthy()
      expect(windOf(u).glow + windOf(u).swell, id).toBe(0)
    }
  })
})
