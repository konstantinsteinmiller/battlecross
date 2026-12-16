import { CART_ARCHER, CART_HALF_X, CART_HALF_Z, CART_SLIDE_S, CART_TOUCH } from '../data/altTutorial'
import { PICK_REACH } from './herbs'
import { wakeGroup } from './combat'
import { givePotion, openDoor } from './interact'
import { boatWrecked } from './riverBoat'
import type { Sim } from './world'

/**
 * ─── The road between the ambush and the three goblins (the stretched tutorial) ───────────────────────────────
 *
 * A long, straight way: a few broken wheels to steer round (`wheelHeap` set pieces, `dressing.ts`), a leather purse with fifty
 * coins in it that is picked up by walking over it, as a herb or a piece of the treasure map is, and, near the next clearing, a cart
 * across the road. The cart gives way like the siege's ram does: the hero coming near is all it takes, and it slides aside into the
 * niche cut beside it. Not while the raiders of the trapdoor are alive (if they were sprung at all: a hero who slipped past the
 * hatch has nothing to wait for).
 */

/** The purse lying on the road (`taken`: it was picked up). */
export interface PursePlan {
  x: number
  z: number
  gold: number
  /** Health potions in it too (the river boat's supplies). */
  potions?: number
  /** It is the river boat's: there to pick up only once the boat has broken on the bridge (`riverBoat.ts`). */
  wreck?: boolean
}
export interface PurseState extends PursePlan { taken: boolean }

/** The cart across the road: the two doors (its own cells, the niche it slides into), where it stands and where it ends up. */
export interface CartPlan {
  /** The door of the cells the cart stands on (opened when it has slid aside). */
  door: number
  /** The door of the niche: never opened, the cart fills it. */
  nook: number
  x: number
  z: number
  /** The turn of the cart (radians; 0: its length runs along +Z), so that it lies across the road. */
  a: number
  /** The x it slides to (metres): the niche's middle. */
  tx: number
}
export interface CartState extends CartPlan {
  /** 0 shut, 1 slid aside: it moves from the moment the hero is let through. */
  t: number
  moving: boolean
  open: boolean
}

/** A side pack at its post this near the cart (m) is its guard: it wakes as the cart comes into the hero's sight (`CART_ARCHER.sight`). */
export const CART_GUARD_M = 9

export const cartOf = (plan: CartPlan | undefined): CartState | null => (plan ? { ...plan, t: 0, moving: false, open: false } : null)

/** Is the way free for the cart to go: the raiders of the trapdoor are down, or were never sprung. */
export const cartMayMove = (sim: Sim): boolean => {
  for (const g of sim.groups) {
    const a = g.ambush
    if (!a || !a.sprung) continue
    for (const id of g.members) if (sim.get(id)?.alive) return false
  }
  return true
}

/** The hero at (x, z) is leaning on the cart: within `CART_TOUCH` of its body (a walked-up-to hero, not one merely near). */
export const cartTouched = (c: CartPlan, x: number, z: number): boolean => {
  const dx = Math.max(0, Math.abs(x - c.x) - CART_HALF_X)
  const dz = Math.max(0, Math.abs(z - c.z) - CART_HALF_Z)
  return Math.hypot(dx, dz) <= CART_TOUCH
}

/** Where the cart's middle is now (m): on its way to the niche. */
export const cartX = (c: CartState): number => {
  const u = Math.max(0, Math.min(1, c.t))
  const e = u * u * (3 - 2 * u)
  return c.x + (c.tx - c.x) * e
}

const wakeCartGuard = (sim: Sim, c: CartState): void => {
  for (const sg of sim.sideGroups) {
    if (sg.awake || sg.cleared || !sg.post || Math.hypot(sg.x - c.x, sg.z - c.z) > CART_GUARD_M) continue
    const m = sg.members.map(id => sim.get(id)).find(q => q?.alive)
    if (m) wakeGroup(sim, m)
  }
}

export const stepCorridor = (sim: Sim, dt: number): void => {
  const h = sim.hero?.unit
  // The purse: walked over, it is the hero's.
  for (const p of sim.purses) {
    if (p.taken || !h?.alive || (p.wreck && !boatWrecked(sim))) continue
    if (Math.hypot(h.x - p.x, h.z - p.z) > PICK_REACH) continue
    p.taken = true
    sim.hero.gold += p.gold
    sim.emit({ t: 'purse', x: p.x, z: p.z, gold: p.gold })
    for (let k = 0; k < (p.potions ?? 0); k++) givePotion(sim, p.x, p.z)
  }
  const c = sim.cart
  if (!c) return
  // The cart in sight: whoever stands guard behind it (the archer at his post) has seen him, and looses over it.
  if (h?.alive && Math.hypot(h.x - c.x, h.z - c.z) <= CART_ARCHER.sight) wakeCartGuard(sim, c)
  if (c.open) return
  if (!c.moving) {
    if (!h?.alive || !cartTouched(c, h.x, h.z) || !cartMayMove(sim)) return
    c.moving = true
    sim.emit({ t: 'cart', id: 'move', x: c.x, z: c.z })
    wakeCartGuard(sim, c)
    return
  }
  c.t = Math.min(1, c.t + dt / CART_SLIDE_S)
  if (c.t >= 1) {
    c.open = true
    c.moving = false
    openDoor(sim, c.door)
    sim.emit({ t: 'cart', id: 'open', x: c.tx, z: c.z })
  }
}
