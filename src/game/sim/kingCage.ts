import { foundFlag } from '../data/zones'
import type { ClassId } from '../data/skills'
import { KEY_DROP_T } from './camp'
import { centerOf, nearestOpen } from './grid'
import { PICK_REACH, walkableFrom, type SpotPlan } from './herbs'
import { mulberry32 } from './rng'
import { plainStats } from './stats'
import { K_BLOCK, K_GROUND, type ChestPlan } from './zoneFeatures'
import { orderMove } from './hero'
import { orderOpen } from './interact'
import type { Unit } from './types'
import type { Sim } from './world'

/**
 * ─── The Goblin King's prisoners (roadmap #269) ─────────────────────────────
 *
 * In the King's hall (the Hollows' finale) an iron cage stands a few steps off the boss's floor, to one side, never between the
 * way in and the boss: two of Silverbridge's masters are held in it, the Frostwarden (the ice paladin) and the Aether-Tech. The King
 * carries its golden key: it falls where he falls (or where the hall's boss fell, should the King not be in it), arcs to the ground
 * and is picked up by walking over it. The cage opens with it; the two step out, line up in front of it and stay there, where each
 * opens only their lesson window (no small talk: their Silverbridge lines would not fit the hall, `flow.talkTo`). Freeing them
 * finds the Frostwarden's class at once (`foundFrostwarden`: no master's test), so his skills can be learned on the spot. The cage
 * is laid only while the Goblin King lives (they are in Silverbridge too: once he has fallen, a visit never holds them again),
 * and not once they are free (`KING_CAGE_FLAG`). Nobody waits on it: the way out stays open.
 *
 * It is a chest of its own role (`kingCage`) beside the place's own cage (the herbalist's), with its own key (`sim.kingKey`) and its
 * captives marked `cage: 'king'`, so opening one cage never frees the other's people.
 */

export const KING_CAGE_FLAG = 'freedKingMasters'

/** Who is in the cage: Silverbridge's masters, by their town ids, looks and voices. */
export const KING_CAGE_TEACHERS: ReadonlyArray<{ npc: string; look: string; cls: ClassId }> = [
  { npc: 'sbMasterFrostwarden', look: 'sbMasterFrostwarden', cls: 'frostwarden' },
  { npc: 'sbMasterAether', look: 'sbMasterAether', cls: 'aether' }
]

/** What freeing them sets in the save, at once: theirs, and the Frostwarden's class found. */
export const KING_CAGE_FLAGS: readonly string[] = [KING_CAGE_FLAG, foundFlag('frostwarden')]

/** How far (m) from the boss's floor the cage stands. */
const NEAR = 4.5
const FAR = 8.5
/** Metres between the two in their row in front of the cage, and how far in front of it they stand. */
const ROW_GAP = 1.45
const ROW_AHEAD = 2.5
const SALT = 0x2b9e7c41

/**
 * Stand the cage by the King's floor: open ground all round it, the stand in front of it (toward the camera) and the row the two
 * line up on open too, reachable from the start, 4.5-8.5 m from the boss, never on the side the hero comes in from, clear of the
 * other chests and of `avoid`. The nearest to 6.5 m wins. Null when the hall has no such room.
 */
export const placeKingCage = (
  p: SpotPlan,
  boss: { x: number; z: number },
  avoid: ReadonlyArray<{ x: number; z: number }>
): { chest: Omit<ChestPlan, 'id'>; key: { x: number; z: number } } | null => {
  const reach = walkableFrom(p.w, p.h, p.solid, p.sealed, p.start)
  const open = (i: number, j: number): boolean => {
    if (i < 1 || j < 1 || i >= p.w - 1 || j >= p.h - 1) return false
    const k = j * p.w + i
    return !p.solid[k] && p.kind[k] === K_GROUND && !p.sealed[k]
  }
  // The way in: from the boss toward the start.
  const inX = p.start.x - boss.x
  const inZ = p.start.z - boss.z
  const inL = Math.hypot(inX, inZ) || 1
  let best = -1
  let bestScore = Infinity
  for (let j = 2; j < p.h - 4; j++) {
    for (let i = 2; i < p.w - 2; i++) {
      const k = j * p.w + i
      if (!reach[k] || !open(i, j)) continue
      const x = centerOf(i)
      const z = centerOf(j)
      const d = Math.hypot(x - boss.x, z - boss.z)
      if (d < NEAR || d > FAR) continue
      // Not on the side of the way in (within ~70° of it).
      if (((x - boss.x) * inX + (z - boss.z) * inZ) / (d * inL) > 0.35) continue
      let ok = true
      for (let dj = -1; dj <= 2 && ok; dj++) for (let di = -1; di <= 1 && ok; di++) if (!open(i + di, j + dj) || !reach[(j + dj) * p.w + i + di]) ok = false
      if (!ok) continue
      if (p.trail[(j + 1) * p.w + i]) continue
      if (p.chests.some(c => Math.hypot(c.x - x, c.z - z) < 3.5)) continue
      if (avoid.some(a => Math.hypot(a.x - x, a.z - z) < 3)) continue
      const score = Math.abs(d - 6.5) + k * 1e-7
      if (score < bestScore) { bestScore = score; best = k }
    }
  }
  if (best < 0) return null
  const i = best % p.w
  const j = (best - i) / p.w
  p.kind[best] = K_BLOCK
  const x = centerOf(i)
  const z = centerOf(j)
  return { chest: { x, z, tier: 'iron', role: 'kingCage', sx: x, sz: centerOf(j + 1), door: -1, guard: -1 }, key: { x: boss.x, z: boss.z } }
}

/** The two in the cage, and the key the King carries (nowhere until he falls). */
export const populateKingCage = (sim: Sim, key: { x: number; z: number } | undefined): void => {
  sim.kingKey = null
  const cage = sim.chests.find(c => c.role === 'kingCage')
  if (!cage || cage.state === 'open') return
  sim.kingKey = { x: key?.x ?? cage.x, z: key?.z ?? cage.z, taken: false, drop: -1 }
  const n = KING_CAGE_TEACHERS.length
  KING_CAGE_TEACHERS.forEach((t, q) => {
    const x = cage.x + (q - (n - 1) / 2) * 0.5
    const z = cage.z - 0.05
    // Born on a stream of their own: the hall's fight rolls its dice as it did without them.
    const born: { u: Unit | null } = { u: null }
    sim.withStream(mulberry32((sim.seed ^ SALT ^ q) >>> 0), () => {
      born.u = sim.addUnit({
        kind: t.look, team: 0, rank: 'npc', level: 1, x, z, r: 0.3, h: 1.45,
        s: plainStats({ hp: 1000, dmg: 0, speed: 3.2 }), facing: 0
      })
    })
    const u = born.u
    if (!u) return
    u.x = u.px = x
    u.z = u.pz = z
    u.rooted = true
    const hx = cage.x + (q - (n - 1) / 2) * ROW_GAP
    const hz = cage.z + ROW_AHEAD
    sim.captives.push({ unit: u.id, lead: false, phase: 'caged', t: 0, path: [[x, z]], hx, hz, npc: t.npc, stay: true, cage: 'king' })
  })
}

/** One of the King's freed masters, standing in the hall: talking to them opens their lessons and nothing else. */
export const isKingMaster = (sim: Sim, npc: string): boolean => sim.captives.some(p => p.cage === 'king' && p.npc === npc && p.phase !== 'caged')

/** The King's cage is still shut, its people in it. */
export const kingCagePending = (sim: Sim): boolean => sim.chests.some(c => c.role === 'kingCage' && c.state !== 'open')

/** Where the way to them leads once the hall is won: the key while it lies, then the cage's door. */
export const kingCageTarget = (sim: Sim): { id: number; x: number; z: number } | null => {
  const k = sim.kingKey
  // Still on the King (or falling): nothing to lead to yet.
  if (k && !k.taken) return (k.drop ?? KEY_DROP_T) >= KEY_DROP_T ? { id: -6, x: k.x, z: k.z } : null
  const cage = sim.chests.find(c => c.role === 'kingCage' && c.state !== 'open')
  return cage ? { id: -7, x: cage.sx, z: cage.sz } : null
}

/** The King has fallen (or, with no King in the hall, the hall is won): where his key falls from. */
const fallen = (sim: Sim): { x: number; z: number } | null => {
  const king = sim.units.find(u => !u.alive && u.kind === 'goblinKing' && u.deadT < 90)
  if (king) return { x: king.x, z: king.z }
  if (sim.ended !== 'victory') return null
  const g = sim.groups.find(q => q.finale)
  const boss = g ? sim.units.find(u => u.group === g.id && !u.alive && u.kind === g.boss) : undefined
  return boss ? { x: boss.x, z: boss.z } : null
}

/** Every step: the key falls with the King, arcs down, and is picked up by walking over it. */
export const stepKingCage = (sim: Sim, dt: number): void => {
  const k = sim.kingKey
  if (!k || k.taken || k.drop === undefined) return
  if (k.drop < 0) {
    const at = fallen(sim)
    if (!at) return
    const out: [number, number] = [at.x, at.z]
    if (nearestOpen(sim.grid, at.x, at.z, out, 4)) { k.x = out[0]; k.z = out[1] } else { k.x = at.x; k.z = at.z }
    k.drop = 0
    sim.emit({ t: 'cageKeyDrop', x: k.x, z: k.z, king: true })
    return
  }
  if (k.drop < KEY_DROP_T) { k.drop = Math.min(KEY_DROP_T, k.drop + dt); return }
  const u = sim.hero.unit
  if (u.alive && Math.hypot(k.x - u.x, k.z - u.z) <= PICK_REACH) {
    k.taken = true
    sim.emit({ t: 'cageKey', x: k.x, z: k.z, king: true })
  }
}

/** The goal's "Rescue the prisoners" tapped in the King's hall: walk to the key, then open the cage (as the first visit's camp). */
export const startKingRescue = (sim: Sim): boolean => {
  if (sim.ended !== 'victory' || !kingCagePending(sim) || !sim.hero.unit.alive) return false
  sim.kingAuto = { kind: '' }
  return true
}

export const stepKingRescue = (sim: Sim): void => {
  const a = sim.kingAuto
  if (!a) return
  const h = sim.hero
  const stopped = !kingCagePending(sim) || !h.unit.alive || sim.leaving || h.unit.truce
  const taken = Math.hypot(h.stickX, h.stickZ) > 0.2 || (a.kind !== '' && h.order.kind !== a.kind && h.order.kind !== 'none')
  if (stopped || taken) { sim.kingAuto = null; return }
  const cage = sim.chests.find(q => q.role === 'kingCage' && q.state !== 'open')
  const k = sim.kingKey
  if (!cage) { sim.kingAuto = null; return }
  if (k && !k.taken) {
    if ((k.drop ?? KEY_DROP_T) < KEY_DROP_T) { sim.kingAuto = null; return }
    if (!(a.kind === 'move' && h.order.kind === 'move')) {
      orderMove(sim, k.x, k.z)
      a.kind = 'move'
    }
    return
  }
  if (a.kind !== 'chest' || (h.order.kind === 'none' && h.opening < 0)) {
    if (!orderOpen(sim, cage.id)) { sim.kingAuto = null; return }
    a.kind = 'chest'
  }
}
