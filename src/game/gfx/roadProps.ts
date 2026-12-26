import { Group, Mesh, type BufferGeometry, type Scene } from 'three'
import { TRAP_BAIT } from '../data/altTutorial'
import { cartX } from '../sim/corridor'
import type { SimEvent } from '../sim/types'
import type { Sim } from '../sim/world'
import type { ZonePlan } from '../sim/zoneGen'
import { sfx } from '../audio/sfx'
import { celVC, outlineMat } from './cel'
import { groundAt } from './ground'
import { ell, lineOf, merge, paint, rcyl, sph, torus, xform } from './kit'
import { piecePalette, setPiece, wagonBase } from './setPieces'
import { WATER_Y } from './terrain'
import type { Vfx } from './vfx'

/**
 * ─── What lies on the stretched first level's long road, and on its trapdoor ──────────────────────────────────
 *
 * The cart across the road (slides aside into its niche: `sim/corridor.ts` keeps the time), the leather purse of fifty coins on the
 * way (gone when picked up), and the coins that lie on the trapdoor as bait (gone when it cracks: they would fall into the pit or fly
 * off the planks). The broken wheels are set pieces (`wheelHeap`, `setPieces.ts`), drawn with the rest of the dressing.
 */

const P = (g: BufferGeometry, hex: string, p?: [number, number, number], r?: [number, number, number], s?: number | [number, number, number]): BufferGeometry =>
  xform(paint(g, hex), p, r, s ?? 1)

/** The coin of the bait and of the purse's spill: a gold disc, edge-on a little, with a rim a hair thicker than its face. */
const coinGeo = (): BufferGeometry => merge([
  P(rcyl(0.22, 0.045, 0.014, 14, 1), '#e0a410', [0, 0, 0]),
  P(rcyl(0.16, 0.06, 0.014, 12, 1), '#ffd84a', [0, 0, 0])
])

/** A leather purse tied at the neck with a cord, a few coins spilled at its foot and one on its top. */
const purseGeo = (): BufferGeometry => merge([
  P(ell(0.34, 0.3, 0.3, 12, 9), '#8a5a30', [0, 0.3, 0]),
  P(rcyl(0.1, 0.16, 0.03, 10, 1), '#6e4526', [0, 0.62, 0]),
  P(torus(0.11, 0.025, 6, 12), '#e8c46a', [0, 0.56, 0], [Math.PI / 2, 0, 0]),
  P(sph(0.07, 6, 5), '#e8c46a', [0.15, 0.5, 0.02]),
  P(rcyl(0.15, 0.04, 0.012, 12, 1), '#e0a410', [0.42, 0.03, 0.18], [0.1, 0, 0.08]),
  P(rcyl(0.15, 0.04, 0.012, 12, 1), '#ffd84a', [-0.4, 0.03, 0.22], [0, 0, 0.12]),
  P(rcyl(0.15, 0.04, 0.012, 12, 1), '#e0a410', [0.1, 0.03, 0.46], [0.05, 0, 0]),
  P(rcyl(0.15, 0.045, 0.012, 12, 1), '#ffd84a', [0.0, 0.64, 0.02], [0.5, 0, 0.3])
])

const mesh = (g: BufferGeometry): Group => {
  const grp = new Group()
  const m = new Mesh(g, celVC())
  const ln = new Mesh(lineOf(g), outlineMat())
  ln.renderOrder = -1
  grp.add(m, ln)
  return grp
}

export class RoadProps {
  private root = new Group()
  private owned: BufferGeometry[] = []
  private block: { g: Group; y: number; dust: number } | null = null
  private purses: Array<{ g: Group; x: number; z: number; y: number }> = []
  private bait: { g: Group; coins: Group[]; x: number; z: number; y: number } | null = null
  /** The river boat (`sim/riverBoat.ts`), its wreck on the water by the bridge, and the supplies off it on the bank. */
  private boat: { g: Group; wreck: Group; heap: Group | null } | null = null
  private time = 0

  constructor(private sim: Sim, private vfx: Vfx) {}

  build(plan: ZonePlan, scene: Scene): void {
    this.root.name = 'roadProps'
    // The cart across the road: the teachers' wagon shape, turned across it, a tenth longer so that its ends reach the rock.
    if (plan.cart) {
      const c = plan.cart
      const geo = merge(setPiece('wagon', piecePalette('#557744', '#223322'), plan.seed).lit)
      this.owned.push(geo)
      const g = mesh(geo)
      const y = wagonBase(c.x, c.z, c.a, groundAt, 1.1)
      g.position.set(c.x, y, c.z)
      g.rotation.y = c.a
      g.scale.set(1, 1, 1.1)
      this.root.add(g)
      this.block = { g, y, dust: 0 }
      this.place()
    }
    // The purse(s): where they lie, a hand above the ground, turning a little (the river boat's supplies are drawn with the boat).
    for (const [i, p] of (plan.purses ?? []).entries()) {
      if (this.sim.purses[i]?.taken || p.wreck) continue
      const geo = purseGeo()
      this.owned.push(geo)
      const g = mesh(geo)
      const y = groundAt(p.x, p.z)
      g.position.set(p.x, y, p.z)
      g.userData.i = i
      this.root.add(g)
      this.purses.push({ g, x: p.x, z: p.z, y })
    }
    // The river boat: afloat where the sim has it; its wreck and its supplies hidden until it breaks on the bridge.
    const bs = this.sim.boat
    if (plan.boat && bs) {
      const piece = (kind: 'rowBoat' | 'boatWreck' | 'wreckSupplies'): Group => {
        const geo = merge(setPiece(kind, piecePalette('#8a5a30', '#5a3a1e'), plan.seed).lit)
        this.owned.push(geo)
        return mesh(geo)
      }
      const g = piece('rowBoat')
      g.position.set(bs.x, WATER_Y, bs.z)
      // Bow first down the river (west): its length along -X.
      g.rotation.y = Math.PI / 2
      g.visible = bs.phase === 'drift'
      const wreck = piece('boatWreck')
      wreck.position.set(plan.boat.x1 - 0.4, WATER_Y, plan.boat.z)
      wreck.visible = bs.phase === 'wreck'
      this.root.add(g, wreck)
      const wi = (plan.purses ?? []).findIndex(p => p.wreck)
      let heap: Group | null = null
      if (wi >= 0 && !this.sim.purses[wi]?.taken) {
        const p = plan.purses![wi]!
        heap = piece('wreckSupplies')
        heap.position.set(p.x, groundAt(p.x, p.z), p.z)
        heap.visible = bs.phase === 'wreck'
        this.root.add(heap)
      }
      this.boat = { g, wreck, heap }
    }
    // The bait on the trapdoor: three coins hanging over it, turning. Not when it has already given way.
    const a = plan.packs.find(q => q.ambush)?.ambush
    if (a && TRAP_BAIT > 0 && !this.sim.groups.some(g => g.ambush && (g.ambush.sprung || g.ambush.crackAt !== undefined))) {
      const geo = coinGeo()
      this.owned.push(geo)
      const base = Math.max(groundAt(a.x - 1.7, a.z - 1.7), groundAt(a.x + 1.7, a.z - 1.7), groundAt(a.x - 1.7, a.z + 1.7), groundAt(a.x + 1.7, a.z + 1.7), groundAt(a.x, a.z))
      const g = new Group()
      const coins: Group[] = []
      for (let q = 0; q < TRAP_BAIT; q++) {
        const ang = (q / TRAP_BAIT) * Math.PI * 2 + 0.5
        const c = mesh(geo)
        c.position.set(a.x + Math.cos(ang) * 0.85, base + 0.62, a.z + Math.sin(ang) * 0.85)
        c.rotation.x = Math.PI / 2
        coins.push(c)
        g.add(c)
      }
      this.root.add(g)
      this.bait = { g, coins, x: a.x, z: a.z, y: base }
    }
    scene.add(this.root)
  }

  /** The cart where the sim has it. */
  private place(): void {
    const b = this.block
    const c = this.sim.cart
    if (b && c) b.g.position.x = cartX(c)
  }

  update(dt: number): void {
    this.time += dt
    const c = this.sim.cart
    if (this.block && c) {
      this.place()
      if (c.moving) {
        // The wheels grind: a little dust at its foot as it goes.
        this.block.dust -= dt
        if (this.block.dust <= 0) {
          this.block.dust = 0.16
          this.vfx.particles.riseRing(cartX(c), 0.1, c.z, '#bda27a', 1.1, 5)
        }
        this.block.g.rotation.z = Math.sin(this.time * 38) * 0.008
      } else this.block.g.rotation.z = 0
    }
    for (const p of this.purses) {
      p.g.position.y = p.y + 0.03 * Math.sin(this.time * 2.4 + p.x)
      p.g.rotation.y += dt * 0.5
    }
    const bt = this.boat
    const bs = this.sim.boat
    if (bt && bs) {
      // Afloat: it bobs and rocks a little as it drifts.
      bt.g.visible = bs.phase === 'drift'
      if (bt.g.visible) {
        bt.g.position.x = bs.x
        bt.g.position.y = WATER_Y + 0.03 * Math.sin(this.time * 1.9)
        bt.g.rotation.z = 0.05 * Math.sin(this.time * 1.3)
        bt.g.rotation.x = 0.03 * Math.sin(this.time * 1.7 + 1)
      }
      if (bt.wreck.visible) {
        bt.wreck.position.y = WATER_Y + 0.02 * Math.sin(this.time * 1.6)
        bt.wreck.rotation.y = 0.04 * Math.sin(this.time * 0.5)
      }
    }
    const b = this.bait
    if (b && b.g.visible) {
      b.coins.forEach((m, i) => {
        m.rotation.y = this.time * 2.6 + i * 2.1
        m.position.y = b.y + 0.62 + 0.07 * Math.sin(this.time * 3 + i * 2)
      })
    }
  }

  onEvent(e: SimEvent): void {
    if (e.t === 'boat' && e.id === 'wreck' && this.boat) {
      // It breaks on the bridge: a crack and a splash, the planks on the water, what it carried on the bank.
      const bt = this.boat
      bt.g.visible = false
      bt.wreck.visible = true
      this.vfx.ring(e.x, e.z, 0.3, 2.4, '#e8f6ff', 0.6, WATER_Y + 0.08)
      this.vfx.particles.riseRing(e.x, WATER_Y + 0.1, e.z, '#dff2ff', 1.2, 16)
      this.vfx.particles.riseRing(e.x, WATER_Y + 0.2, e.z, '#8a5a30', 0.9, 8)
      sfx('boatWreck', 0)
      if (bt.heap) {
        bt.heap.visible = true
        this.vfx.ring(bt.heap.position.x, bt.heap.position.z, 0.2, 1.6, '#ffd84a', 0.8)
      }
      return
    }
    if (e.t === 'purse') {
      const bt = this.boat
      if (bt?.heap && Math.hypot(bt.heap.position.x - e.x, bt.heap.position.z - e.z) < 0.5) {
        this.root.remove(bt.heap)
        bt.heap = null
      }
      const k = this.purses.findIndex(p => Math.hypot(p.x - e.x, p.z - e.z) < 0.5)
      if (k >= 0) {
        this.root.remove(this.purses[k]!.g)
        this.purses.splice(k, 1)
      }
    } else if (e.t === 'cart') {
      if (e.id === 'move') sfx('quake', 0, 0.4)
      else {
        this.vfx.ring(e.x, e.z, 0.3, 3, '#cdb48a', 0.5)
        this.vfx.particles.riseRing(e.x, 0.1, e.z, '#bda27a', 1.4, 12)
      }
    } else if (e.t === 'trapCrack') {
      // The coins on the planks: gone, flung off as the leaves start to give.
      const b = this.bait
      if (b && b.g.visible) {
        b.g.visible = false
        this.vfx.coins(b.x, b.z, TRAP_BAIT)
      }
    }
  }

  dispose(): void {
    this.root.removeFromParent()
    for (const g of this.owned) g.dispose()
    this.owned.length = 0
    this.purses = []
    this.block = null
    this.bait = null
    this.boat = null
  }
}
