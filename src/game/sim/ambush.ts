import { ALT_AMBUSH_KINDS, AMBUSH_WOLVES, RAIDER_OUT_M, WOLF_POUNCE, TRAP_AVOID_R, TRAP_CRACK_S, TRAP_HOLE_R, TRAP_RADIUS, TRAP_SIZE } from '../data/altTutorial'
import { K_BLOCK, K_CLIFF, K_GROUND, K_WATER } from './zoneFeatures'
import { CELL, SOLID_LOW, SOLID_ROUND, isSolidAt, nearestOpen, setCellBit } from './grid'
import { applyStatus, dealDamage, knockback } from './combat'
import { ROLL_CD } from './hero'
import { spawnEnemy } from './spawn'
import type { DressPlan } from './dressing'
import type { GroupState, Sim } from './world'

/**
 * ─── The ambush (#218, the stretched tutorial level) ──────────────────────────
 *
 * The hero walks into a clearing with broken-down wagons and no sign of anyone. Under the middle lies a trapdoor (`gfx`): the
 * moment he stands on it, it gives way under his feet and the raiders hidden in the wagons jump out — three bandits, one with
 * a lane charge (the dodge roll's lesson) and a cone (the shield bash's). Nobody exists before that: the group is empty and
 * uncleared, so the road does not count it done, the chevrons lead into it and the palisade gate waits for it.
 */

/**
 * The roll pays off (#Event-Analysis round 5 C): a hero who rolled off the hatch in time has the first raider, who leaps out of
 * his wagon at where the hero stood, come down on the hatch as it gives way and go into the pit with it. Two to fight, not three;
 * the one in the pit is the hero's kill (its experience, its place in the level's count). The leap takes `PIT_LEAP_S`, the fall
 * `PIT_FALL_S`; "in time" is a roll begun since the hatch began to crack, and the hero off it.
 */
export const PIT_LEAP_S = 0.42
export const PIT_FALL_S = 0.6
const PIT_ROLL_SINCE = TRAP_CRACK_S + 0.4
const PIT_DEEP = 3.6

/** Each step: the hero near the trapdoor makes it crack; a moment later it gives way (the raiders jump out) and the pit stays shut to every foot. */
export const stepAmbush = (sim: Sim): void => {
  const hero = sim.hero?.unit
  for (const g of sim.groups) {
    const a = g.ambush
    if (!a) continue
    if (a.sprung) {
      if (a.pit) stepPit(sim, a)
      stepWolves(sim, g, a)
      continue
    }
    if (!hero?.alive) continue
    if (a.crackAt === undefined) {
      if (Math.hypot(hero.x - a.x, hero.z - a.z) > TRAP_RADIUS) continue
      a.crackAt = sim.time
      // The way out: straight away from the middle (the way the hero came in when he stands on it).
      let dx = hero.x - a.x
      let dz = hero.z - a.z
      const dl = Math.hypot(dx, dz)
      if (dl < 0.2) { dx = -Math.sin(hero.facing); dz = -Math.cos(hero.facing) } else { dx /= dl; dz /= dl }
      sim.emit({ t: 'trapCrack', x: a.x, z: a.z, dx, dz })
      continue
    }
    if (sim.time - a.crackAt < TRAP_CRACK_S) continue
    a.sprung = true
    g.awake = true
    const ids: number[] = []
    const off = Math.hypot(hero.x - a.x, hero.z - a.z) >= TRAP_SIZE / 2 + 0.1
    const rolled = off && (hero.action?.id === 'roll' || sim.hero.rollCd > ROLL_CD - PIT_ROLL_SINCE)
    // The cart on either side of the hatch falls to pieces: nothing of them blocks any more (foes, hero and helpers move through).
    const w = sim.grid.w
    for (const sm of [a.smash, a.smash2]) if (sm) for (const k of sm.cells) { const i = k % w; const j = (k - i) / w; setCellBit(sim.grid, i, j, SOLID_LOW | SOLID_ROUND, false) }
    a.kinds.forEach((kind, k) => {
      // Out of the wagons on the side the hero came from (down the screen from the wall), in a cloud of smoke: he has rolled back
      // off the hatch and has all three in front of him (owner, 2026-12-12).
      const cart = a.carts[k % Math.max(1, a.carts.length)]
      let x = cart ? cart.x + (k >= a.carts.length ? 1.2 : 0) : a.x + (k - (a.kinds.length - 1) / 2) * 2.6
      let z = a.z + RAIDER_OUT_M + (k % 2) * 0.6
      if (isSolidAt(sim.grid, x, z) && nearestOpen(sim.grid, x, z, landAt, 5)) { x = landAt[0]; z = landAt[1] }
      const u = spawnEnemy(sim, kind, x, z, g.id)
      if (!u) return
      u.x = u.px = x
      u.z = u.pz = z
      sim.emit({ t: 'fx', id: 'reveal', x, z, r: 2.2 })
      u.awake = true
      u.facing = Math.atan2(hero!.x - u.x, hero!.z - u.z)
      g.members.push(u.id)
      ids.push(u.id)
      // The first of them, for a hero who rolled off in time: onto the hatch, and down with it.
      if (k === 0 && rolled && a.kinds.length > 1) {
        a.pit = { unit: u.id, at: sim.time, x: u.x, z: u.z }
        u.facing = Math.atan2(a.x - u.x, a.z - u.z)
        applyStatus(sim, u, 'stun', PIT_LEAP_S + PIT_FALL_S + 0.3, 1, null, { quiet: true })
        sim.emit({ t: 'fx', id: 'pitLeap', x: u.x, z: u.z })
      }
    })
    // A hero still over the hatch when it gives way falls onto the spikes: hurt, and set on the rim.
    if (Math.hypot(hero.x - a.x, hero.z - a.z) < TRAP_SIZE / 2 + 0.1) hero.hp = Math.max(1, hero.hp - hero.s.maxHp * 0.3)
    sim.emit({ t: 'trapSprung', x: a.x, z: a.z, ids })
    // (The broken carts' ground stays open even where it lies in the pit's ring: the wagons stand tight round the hatch.)
    closePit(sim, a.x, a.z, new Set([...(a.smash?.cells ?? []), ...(a.smash2?.cells ?? [])]))
  }
}

/** The group's raiders are all down, the hero has walked on past the hatch, the wolves have pounced and landed: from here it clears
 *  like any pack (`director.ts`). */
export const ambushHolds = (g: GroupState): boolean => !!g.ambush && (!g.ambush.sprung || !g.ambush.wolves?.done)

/** The raider the pit takes: his leap onto the hatch, his fall, his end. */
const stepPit = (sim: Sim, a: NonNullable<GroupState['ambush']>): void => {
  const p = a.pit!
  const u = sim.get(p.unit)
  if (!u || !u.alive) { delete a.pit; return }
  const t = sim.time - p.at
  if (t < PIT_LEAP_S) {
    const k = t / PIT_LEAP_S
    u.x = u.px = p.x + (a.x - p.x) * k
    u.z = u.pz = p.z + (a.z - p.z) * k
    u.stunt = { lift: Math.sin(k * Math.PI) * 1.1, flip: 0 }
    return
  }
  const k = Math.min(1, (t - PIT_LEAP_S) / PIT_FALL_S)
  u.x = u.px = a.x
  u.z = u.pz = a.z
  u.stunt = { lift: -PIT_DEEP * k * k, flip: 0, pitch: -0.9 * k }
  if (k < 1) return
  delete a.pit
  sim.emit({ t: 'fx', id: 'pitFall', x: a.x, z: a.z })
  const hero = sim.hero?.unit
  dealDamage(sim, hero?.alive ? hero : null, u, u.s.maxHp * 100, { type: 'true', canCrit: false })
  // (Gone under the ground for good: nothing of him is drawn, alive or dead.)
  u.stunt = { lift: -PIT_DEEP, flip: 0 }
}

const landAt: [number, number] = [0, 0]

/**
 * The wolves after the raiders (owner, 2026-12-07; a little north of the trapdoor since 2026-12-12): once the last raider is down and
 * the hero has walked on `WOLF_POUNCE.north` past the hatch, a wolf and a pup lying in the trees just off the picture to the left and
 * the right snarl and pounce at him, through trees and boulders (no body stops them in the air, nothing can hit them there). Where
 * they land they are wolves like any other. The group is not cleared until they are down too; until they come its point lies on the
 * road past the hatch, so the way (the chevrons, the goal) leads on.
 */
const stepWolves = (sim: Sim, g: GroupState, a: NonNullable<GroupState['ambush']>): void => {
  const hero = sim.hero?.unit
  if (g.cleared || !hero) return
  const P = WOLF_POUNCE
  let w = a.wolves
  if (!w) {
    if (!hero.alive || g.members.some(id => sim.get(id)?.alive)) return
    if (!a.on) {
      a.on = true
      g.x = a.x
      g.z = a.z - P.north - 2.2
      if (isSolidAt(sim.grid, g.x, g.z) && nearestOpen(sim.grid, g.x, g.z, landAt, 6)) { g.x = landAt[0]; g.z = landAt[1] }
    }
    if (hero.z > a.z - P.north) return
    w = a.wolves = { t0: sim.time, snarled: false, done: false, pack: [] }
    const W = sim.grid.w * CELL
    const H = sim.grid.h * CELL
    for (const d of AMBUSH_WOLVES) {
      const x0 = Math.max(1, Math.min(W - 1, hero.x + d.side * P.side))
      const z0 = Math.max(1, Math.min(H - 1, hero.z - P.up))
      const u = spawnEnemy(sim, d.kind, x0, z0, g.id)
      if (!u) continue
      // In the trees, where it was put (a spawn is otherwise set on the nearest open ground).
      u.x = u.px = x0
      u.z = u.pz = z0
      u.scripted = true
      u.carried = true
      u.truce = true
      u.anim = 'idle'
      u.facing = Math.atan2(hero.x - x0, hero.z - z0)
      g.members.push(u.id)
      w.pack.push({ id: u.id, at: d.at, x0, z0, x1: x0, z1: z0, up: false, down: false })
    }
    if (!w.pack.length) w.done = true
    return
  }
  if (w.done) return
  const t = sim.time - w.t0
  if (!w.snarled && t >= P.snarl) {
    w.snarled = true
    for (const p of w.pack) sim.emit({ t: 'pounce', id: 'snarl', unit: p.id, x: p.x0, z: p.z0 })
  }
  for (const p of w.pack) {
    if (p.down) continue
    const u = sim.get(p.id)
    if (!u?.alive) { p.down = true; continue }
    // Lying in the trees until it springs: held where it lies (nothing nudges it out of the trunks).
    if (t < p.at) { u.x = p.x0; u.z = p.z0; continue }
    if (!p.up) {
      // At the hero where he stands now, landing a little short of him on its own side.
      p.up = true
      const dx = hero.x - p.x0
      const dz = hero.z - p.z0
      const d = Math.max(0.01, Math.hypot(dx, dz))
      const short = Math.min(P.land, d)
      p.x1 = hero.x - (dx / d) * short
      p.z1 = hero.z - (dz / d) * short
      u.anim = 'cast'
      u.animStyle = 2
      u.animT = 0
      sim.emit({ t: 'pounce', id: 'leap', unit: u.id, x: u.x, z: u.z })
    }
    const f = Math.min(1, (t - p.at) / P.fly)
    u.x = p.x0 + (p.x1 - p.x0) * f
    u.z = p.z0 + (p.z1 - p.z0) * f
    u.facing = Math.atan2(p.x1 - p.x0, p.z1 - p.z0)
    // Up in an arc, the nose up as it springs and down as it comes in.
    u.stunt = { lift: Math.sin(f * Math.PI) * P.lift, flip: 0, pitch: (f - 0.5) * 0.7 }
    if (f < 1) continue
    p.down = true
    u.stunt = undefined
    if (isSolidAt(sim.grid, u.x, u.z) && nearestOpen(sim.grid, u.x, u.z, landAt, 4)) { u.x = landAt[0]; u.z = landAt[1] }
    u.scripted = false
    u.carried = false
    u.truce = false
    u.awake = true
    u.targetId = hero.id
    u.anim = 'idle'
    u.animT = 0
    sim.emit({ t: 'fx', id: 'slam', x: u.x, z: u.z, r: 1.3, color: '#7a6a52' })
    sim.emit({ t: 'pounce', id: 'land', unit: u.id, x: u.x, z: u.z })
    if (hero.alive && !hero.truce && Math.hypot(hero.x - u.x, hero.z - u.z) <= hero.r + u.r + P.bite) {
      dealDamage(sim, u, hero, u.s.baseDmg, { type: 'physical', canCrit: false })
      knockback(hero, u.x, u.z, 4)
    }
  }
  if (w.pack.every(p => p.down)) w.done = true
}

/** The open pit is not ground: its cells stop every body (the paths go round it), and whoever stands over it is set on its rim. */
const closePit = (sim: Sim, x: number, z: number, open: ReadonlySet<number> = new Set()): void => {
  const g = sim.grid
  const r = Math.ceil(TRAP_HOLE_R / CELL) + 1
  const ci = Math.floor(x / CELL)
  const cj = Math.floor(z / CELL)
  const shut = new Set<number>()
  for (let j = cj - r; j <= cj + r; j++) {
    for (let i = ci - r; i <= ci + r; i++) {
      if (open.has(j * g.w + i)) continue
      if (Math.hypot((i + 0.5) * CELL - x, (j + 0.5) * CELL - z) > TRAP_HOLE_R) continue
      if (!isSolidAt(g, (i + 0.5) * CELL, (j + 0.5) * CELL)) shut.add(j * g.w + i)
      setCellBit(g, i, j, SOLID_LOW, true)
    }
  }
  for (const u of sim.units) {
    if (!u.alive) continue
    let dx = u.x - x
    let dz = u.z - z
    const d = Math.hypot(dx, dz)
    // Only who stood where the ground went, or on the rim: the caravan's mule stands on blocked cells of its own at the level's other
    // end, and was shoved off them, cart and all (owner, 2026-12-26: the hero walked into the cart).
    if (d >= TRAP_SIZE / 2 + 0.45 && !shut.has(Math.floor(u.z / CELL) * g.w + Math.floor(u.x / CELL))) continue
    if (d < 0.05) { dx = 1; dz = 0 } else { dx /= d; dz /= d }
    // Out along the line from the middle until the ground is open again, and (onto a broken wagon's ground beside the hatch, which
    // stays open inside the ring) a body's half clear of the hatch's own square.
    const clear = TRAP_SIZE / 2 + 0.45
    for (let step = 0; step < 24 && (isSolidAt(g, u.x, u.z) || (d < clear && Math.hypot(u.x - x, u.z - z) < clear)); step++) { u.x = u.px = u.x + dx * 0.25; u.z = u.pz = u.z + dz * 0.25 }
  }
}

/**
 * Close the clearing: the ground a hero may walk without setting the hatch off (the cells further than `TRAP_AVOID_R` from its middle, on
 * open ground) must not lead from the road he comes by to the road he leaves by. While it does, a wagon (or a heap of wheels where no wagon
 * fits) is stood across the way round, where it is narrowest: the nearest of the way's cells to the hatch that lies off the hatch.
 */
export interface SealCtx { w: number; h: number; solid: Uint8Array; kind: Uint8Array; sealed?: Uint8Array; /** The ground of the cart that breaks up when the hatch gives way: the way on once it has. */ smash?: ReadonlySet<number>; from: { i: number; j: number }; to: { i: number; j: number } }

/**
 * ─── The wall of wagons ───────────────────────────────────────────────────────
 *
 * The clearing is shut across its width by a row of wagons, two cells deep, from rock to rock, with one gap: the hatch, two cells wide
 * (the hatch's square is exactly those four cells: `TRAP_SIZE` is two cells, its middle on their common corner). Nobody gets from the
 * road in to the road out but over the hatch, and a body on it sets it off. The wagon beside the gap on the left (or the right, where the
 * left is rock) is the one that breaks up when the hatch gives way: the pit shuts its ring to every foot, and that cart's ground is the
 * way on. Where a wagon does not fit, a heap of broken wheels fills the cell.
 */

export interface SealCtx {
  w: number
  h: number
  solid: Uint8Array
  kind: Uint8Array
  sealed?: Uint8Array
  /** The ground of the cart that breaks up when the hatch gives way: the way on once it has. */
  smash?: ReadonlySet<number>
  from: { i: number; j: number }
  to: { i: number; j: number }
}

/** Open ground a body walks on (as the dresser's walk judges it: doors not counted). */
const walks = (c: SealCtx, k: number): boolean => !c.solid[k] && c.kind[k] !== K_WATER && c.kind[k] !== K_BLOCK && c.kind[k] !== K_CLIFF

/** A way from `from` to `to` that keeps `avoid` metres off the hatch's middle (4-way); null: there is none. `open`: ground that counts as walkable. */
export const wayRound = (c: SealCtx, hatch: { x: number; z: number }, avoid: number = TRAP_AVOID_R, open?: ReadonlySet<number>): number[] | null => {
  const { w, h, solid, kind } = c
  const ok = (i: number, j: number): boolean => {
    if (i < 1 || j < 1 || i >= w - 1 || j >= h - 1) return false
    const k = j * w + i
    if (open?.has(k)) return true
    if (solid[k] || kind[k] === K_BLOCK || kind[k] === K_WATER || kind[k] === K_CLIFF) return false
    return Math.hypot((i + 0.5) * CELL - hatch.x, (j + 0.5) * CELL - hatch.z) >= avoid
  }
  const s = c.from.j * w + c.from.i
  const t = c.to.j * w + c.to.i
  const from = new Int32Array(w * h).fill(-2)
  const q = [s]
  from[s] = -1
  for (let n = 0; n < q.length; n++) {
    const k = q[n]!
    if (k === t) {
      const path: number[] = []
      for (let at = t; at >= 0; at = from[at]!) path.push(at)
      return path
    }
    const i = k % w
    const j = (k - i) / w
    for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
      const ni = i + di
      const nj = j + dj
      if (!ok(ni, nj) || from[nj * w + ni] !== -2) continue
      from[nj * w + ni] = k
      q.push(nj * w + ni)
    }
  }
  return null
}

/**
 * Ground that only the hatch leads to: open now, but cut off once the pit has shut its ring (a hero set on its rim could be set down there
 * with no way out). The walkable cells within a few metres of the hatch that the road does not reach with the pit shut and the broken
 * cart's ground open.
 */
export const pockets = (c: SealCtx, p: { x: number; z: number }, cell: number = CELL): number[] => {
  const { w, h } = c
  const dist = (i: number, j: number): number => Math.hypot((i + 0.5) * cell - p.x, (j + 0.5) * cell - p.z)
  const ok = (i: number, j: number): boolean => {
    if (i < 1 || j < 1 || i >= w - 1 || j >= h - 1) return false
    const k = j * w + i
    if (c.smash?.has(k)) return true
    return walks(c, k) && dist(i, j) > TRAP_HOLE_R
  }
  const s = c.from.j * w + c.from.i
  const seen = new Uint8Array(w * h)
  const q = [s]
  seen[s] = 1
  for (let n = 0; n < q.length; n++) {
    const k = q[n]!
    const i = k % w
    const j = (k - i) / w
    for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
      const nk = (j + dj) * w + i + di
      if (!ok(i + di, j + dj) || seen[nk]) continue
      seen[nk] = 1
      q.push(nk)
    }
  }
  const out: number[] = []
  const R = 10
  const ci = Math.floor(p.x / cell)
  const cj = Math.floor(p.z / cell)
  for (let j = cj - R; j <= cj + R; j++) {
    for (let i = ci - R; i <= ci + R; i++) {
      const k = j * w + i
      if (ok(i, j) && !seen[k] && c.kind[k] === K_GROUND && !c.sealed?.[k]) out.push(k)
    }
  }
  return out
}

/** What the wall is made of, and which of its wagons the raiders hide in and which breaks up. */
export interface Wall {
  carts: Array<{ x: number; z: number }>
  smash: DressPlan
  /** The wagon beside the gap on the other side: it breaks up with the first (a second way on). */
  smash2?: DressPlan
}

/** The ground of the clearing's two rows at the hatch, between the rock on either side and the gap, nearest the gap first. */
const bandSide = (c: SealCtx, hi: number, rows: [number, number], side: -1 | 1): number[] => {
  const out: number[] = []
  for (let n = 0; n < 14; n++) {
    const i = side < 0 ? hi - 2 - n : hi + 1 + n
    const a = rows[0] * c.w + i
    const b = rows[1] * c.w + i
    const ok = (k: number): boolean => walks(c, k) && c.kind[k] === K_GROUND
    if (!ok(a) && !ok(b)) break
    out.push(i)
  }
  return out
}

/**
 * Build the wall across the hatch's rows (`hi`, `hj`: the common corner of the four cells of the hatch's square), from rock to rock.
 * Null (and nothing changed) where the clearing does not allow it: no wagon beside the gap has ground open on either side of it, or a way
 * round is left.
 */
export const buildWall = (pieces: DressPlan[], c: SealCtx, hi: number, hj: number, cell: number = CELL): Wall | null => {
  const rows: [number, number] = [hj - 1, hj]
  const p = { x: hi * cell, z: hj * cell }
  const kinds0 = c.kind.slice()
  const n0 = pieces.length
  const undo = (): null => { c.kind.set(kinds0); pieces.length = n0; return null }
  // The gap is open ground both sides of the row, and the road in reaches it.
  const gapCells = [rows[0] * c.w + hi - 1, rows[0] * c.w + hi, rows[1] * c.w + hi - 1, rows[1] * c.w + hi]
  if (gapCells.some(k => !walks(c, k))) return null
  const wagons: Array<{ side: -1 | 1; t: number; piece: DressPlan }> = []
  for (const side of [-1, 1] as const) {
    const cols = bandSide(c, hi, rows, side)
    let t = 0
    while (t < cols.length) {
      // A wagon, three cells along the row and two deep, where all six cells are open ground; else the one column with heaps.
      const cs = [cols[t], cols[t + 1], cols[t + 2]]
      const six = cs.every(i => i !== undefined) ? cs.flatMap(i => [rows[0] * c.w + i!, rows[1] * c.w + i!]) : []
      if (six.length === 6 && six.every(k => walks(c, k) && c.kind[k] === K_GROUND && !c.sealed?.[k])) {
        for (const k of six) c.kind[k] = K_BLOCK
        const lo = Math.min(cs[0]!, cs[2]!)
        const piece: DressPlan = { kind: 'wagon', x: (lo + 1.5) * cell, z: hj * cell, a: Math.PI / 2, cells: six }
        pieces.push(piece)
        wagons.push({ side, t, piece })
        t += 3
        continue
      }
      // Or one standing across the row (two cells along it, three deep, a row more above or below), where that fits.
      const pair = [cols[t], cols[t + 1]]
      if (pair.every(i => i !== undefined)) {
        const lo = Math.min(pair[0]!, pair[1]!)
        const rs = [hj - 2, hj - 1].find(r0 => [r0, r0 + 1, r0 + 2].every(j => pair.every(i => { const k = j * c.w + i!; return walks(c, k) && c.kind[k] === K_GROUND && !c.sealed?.[k] })))
        if (rs !== undefined) {
          const ks = [rs, rs + 1, rs + 2].flatMap(j => pair.map(i => j * c.w + i!))
          for (const k of ks) c.kind[k] = K_BLOCK
          const piece: DressPlan = { kind: 'wagon', x: (lo + 1) * cell, z: (rs + 1.5) * cell, a: 0, cells: ks }
          pieces.push(piece)
          wagons.push({ side, t, piece })
          t += 2
          continue
        }
      }
      for (const i of [cols[t]!]) {
        for (const j of rows) {
          const k = j * c.w + i
          if (!walks(c, k) || c.kind[k] !== K_GROUND || c.sealed?.[k]) continue
          c.kind[k] = K_BLOCK
          pieces.push({ kind: 'wheelHeap', x: (i + 0.5) * cell, z: (j + 0.5) * cell, a: ((k * 0.37) % 3) - 1.5, cells: [k] })
        }
      }
      t += 1
    }
  }
  // The wagons beside the gap are the ones the raiders hide in first; the one that breaks up is the nearest to the gap whose ground is a way on.
  const near = wagons.filter(v => v.t === 0).sort((a, b) => a.side - b.side)
  const order = [...near, ...wagons.filter(v => v.t !== 0).sort((a, b) => a.t - b.t || a.side - b.side)]
  if (!near.length) return undo()
  const smash = near.find(v => wayRound({ ...c, smash: new Set(v.piece.cells) }, p, TRAP_HOLE_R + 0.01, new Set(v.piece.cells)) !== null)
  if (!smash) return undo()
  const ctx: SealCtx = { ...c, smash: new Set(smash.piece.cells) }
  if (wayRound(c, p) !== null) return undo()
  // Ground the shut pit would cut off from the road is filled with wheels, so that nobody is set down in a pocket.
  for (const k of pockets(ctx, p, cell)) {
    c.kind[k] = K_BLOCK
    pieces.push({ kind: 'wheelHeap', x: ((k % c.w) + 0.5) * cell, z: (Math.floor(k / c.w) + 0.5) * cell, a: ((k * 0.37) % 3) - 1.5, cells: [k] })
  }
  if (pockets(ctx, p, cell).length) return undo()
  const other = near.find(v => v !== smash)
  return { carts: order.slice(0, 3).map(v => ({ x: v.piece.x, z: v.piece.z })), smash: smash.piece, ...(other ? { smash2: other.piece } : {}) }
}
