import { Matrix4, Vector3 } from 'three'
import { FIELD_HALF, gardenRows, type TownProp } from '../../sim/town'
import { shade, type Col, type Kit } from '../archKit'
import type { PropCtx } from '../townProps'
import { hasPart, stamp, townParts, type Stamp } from './townParts'

/**
 * The street's props put together from their sculpts (roadmap #310), each under the kit's present transform like the drawn ones in
 * `townProps.ts`. False: nothing sculpted for it here, the caller draws it.
 */
const HILL = { stone: '#9a98a6', stoneLow: '#8d8b9a', roof: '#56607c' }
const PLAIN = { stone: '#a39888', roof: '#c9503c' }
const CLOTHS = ['#d24a3a', '#3f7fd6', '#5aa84a', '#dd962c']
const WASH = ['#f4f0e8', '#7fb0e8', '#ee8a78', '#f2cf62', '#93d088']
/** What a burnt town's things are darkened to. */
const BURNT = 0.55
const STALL_W = 2.4
const GATE_W = 4.5

export const drawSculpted = (k: Kit, p: TownProp, c: PropCtx, r: () => number): boolean => {
  const has = townParts()
  if (!has) return false
  const { ruined, low } = c
  const hill = c.style === 'mountain'
  const dim = ruined ? BURNT : 1
  const stone = hill ? HILL.stone : PLAIN.stone
  const roof = hill ? HILL.roof : PLAIN.roof
  /** All of these, one after the other (false when the first is not there: the thing is drawn then). */
  const all = (...parts: Array<[string, Stamp?]>): boolean => {
    if (!has.has(parts[0]![0])) return false
    for (const [id, o] of parts) stamp(k, id, { dim, ...o })
    return true
  }
  switch (p.kind) {
    case 'well':
      if (!all(['well', { a: stone }])) return false
      if (ruined) k.detail.beam(-0.6, 0.72, 0, 0.3, 1.22, 0.1, 0.1, '#2e2622', 0.1)
      else stamp(k, 'wellRoof', { a: roof })
      return true
    case 'fountain':
      if (ruined || !all(['fountain'])) return false
      for (let i = 0; i < 8; i += 2) stamp(k, 'fall', { ry: (i + 1) * Math.PI / 4 })
      return true
    case 'barrel': return all(['barrel', { ry: p.v }])
    case 'barrels':
      return all(['barrel', { x: -0.25, z: -0.1, ry: 0.4 }], ['barrel', { x: 0.3, z: 0.12, s: 0.9, ry: 1.3 }], ['crate', { x: 0.05, z: 0.5, ry: 0.4, s: 0.7 }])
    case 'crates':
      return all(['crate', { x: -0.35, ry: 0.1, s: 1.1 }], ['crate', { x: 0.4, z: 0.05, ry: -0.15 }], ['crate', { y: 0.56, ry: 0.3, s: 0.85 }])
    case 'bench': return all(['bench'])
    case 'trough': return all(['trough'])
    case 'grindstone': return all(['grindstone'])
    case 'lamp': return all(['lamp'], ['lantern', { x: 0.33, y: 2.17, a: ruined ? '#3a3438' : '#ffd27a' }])
    case 'stall': {
      if (ruined) return false
      const w = Math.max(1.4, p.w - 0.35), s = [w / STALL_W, 1, 1] as const
      return all(['stall', { s, a: CLOTHS[p.v % 4]! }], ['stallGoods', { s: [Math.min(1.05, w / STALL_W), 1, 1] }], ['barrel', { x: w / 2 - 0.12, z: -0.66, s: 0.7 }])
    }
    case 'board': return all(['board'])
    case 'signpost': return all(['signpost'])
    case 'table': {
      if (!all(['table'])) return false
      if (!ruined) stamp(k, 'tableThings')
      if (p.w === 1 && !low) stamp(k, 'pack', { x: -0.6 + (p.v % 2) * 1.2, y: 0.05, z: 0.42, ry: 0.4 + (p.v % 3) * 0.5, dim, a: ['#7a6a3a', '#5a6a8a', '#8a4a3a'][p.v % 3]! })
      return true
    }
    case 'cart': {
      if (!all(['cart'])) return false
      const broken = p.v % 2 === 0 && !low
      stamp(k, 'wheel', { x: -0.1, y: 0.42, z: -0.7, ry: Math.PI, dim })
      if (broken) {
        stamp(k, 'cartTools', { dim })
        for (const m of [k.hull, k.detail, k.glow]) m.pushMatrix(LEAN)
        stamp(k, 'wheel', { dim })
        for (const m of [k.hull, k.detail, k.glow]) m.pop()
      } else stamp(k, 'wheel', { x: -0.1, y: 0.42, z: 0.7, dim })
      if (!ruined) stamp(k, 'cartHay')
      return true
    }
    case 'hay': {
      if (!has.has('bale')) return false
      const two = r() < 0.6
      stamp(k, 'bale', { x: two ? -0.42 : 0, dim })
      if (two) stamp(k, 'bale', { x: 0.45, z: 0.05, ry: 0.15 + Math.PI, dim })
      if (r() < 0.35) stamp(k, 'bale', { x: two ? 0.02 : 0, y: 0.75, ry: 0.05, dim })
      return true
    }
    case 'woodpile': return low ? all(['logs']) : all(['logs'], ['woodshed'])
    case 'laundry': {
      if (!has.has('linePost')) return false
      const w = p.w * 0.95
      for (const s of [-1, 1]) stamp(k, 'linePost', { x: s * w / 2, ry: s, dim })
      k.detail.beam(-w / 2, 1.70, 0, 0, 1.655, 0, 0.022, '#e8dcc0', 0.022)
      k.detail.beam(0, 1.655, 0, w / 2, 1.70, 0, 0.022, '#e8dcc0', 0.022)
      const n = Math.max(1, Math.min(4, Math.floor((w - 0.3) / 0.62)))
      for (let i = 0; i < n; i++) {
        const x = n === 1 ? 0 : -w / 2 + 0.35 + i * ((w - 0.7) / (n - 1))
        const cw = 0.36 + r() * 0.2, ch = 0.48 + r() * 0.28
        stamp(k, (i + p.v) % 3 === 1 ? 'shirt' : 'sheet', { x, y: 1.69, s: [cw, ch, 1], a: WASH[(i + p.v) % WASH.length]!, dim })
      }
      stamp(k, 'laundryBasket', { x: w / 2 - 0.35, z: 0.42, dim })
      return true
    }
    case 'garden': {
      if (!has.has('soil')) return false
      const half = p.cells.length ? FIELD_HALF : 0.55
      for (const [i, x] of gardenRows(p.w).entries()) {
        stamp(k, 'soil', { x, s: [1, 1, half * 2], dim })
        if (ruined || low) continue
        for (let j = 0; j < 2; j++) {
          const v = (i + j + p.v) % 5
          stamp(k, v === 0 ? 'pumpkin' : v % 2 ? 'cabbage' : 'carrots', { x, y: 0.085, z: -0.22 + j * 0.44, ry: i * 2.1 + j, s: v === 0 ? 0.95 : 0.9 + (v % 2) * 0.12 })
        }
      }
      return true
    }
    case 'planter': return all(['planter', { a: hill ? HILL.stoneLow : PLAIN.stone }]) && (ruined || stamp(k, 'flowers', { ry: p.v }))
    case 'bush': return all(['bush', { a: hill ? '#3f7a4a' : ruined ? '#6a7a44' : '#58b04a', ry: p.v }])
    case 'tree':
      if (ruined) return false
      if (hill) return all(['pine', { a: '#3f7f56', ry: p.v }])
      return all(['tree', { a: '#5fae4a', b: '#86cc5c', ry: p.v * 1.3 }]) && (c.style !== 'rural' || stamp(k, 'apples'))
    case 'rack': return all(['rack'])
    case 'anvil': return all(['anvil'], ['hammer'])
    case 'dummy':
    case 'stone': return all(['dummyBase', { dim: 1 }])
    case 'armorStand': return all(['armourStand', { a: '#c0c8d4', s: 0.92 }], ['shieldLean', { x: 0.17, z: 0.25, ry: -0.3, s: 0.92, a: '#3f6fd6' }])
    case 'ore': return all(['ore'], ['pick', { x: 0.80, z: 0.12, ry: 1.2 }])
    case 'brazier': return all(['brazier'], ['fire', { y: 0.86, s: 0.85, dim: 1 }])
    case 'campfire': return all(['campfire'], ['fire', { y: 0.10, s: 1.05, dim: 1 }])
    case 'rubble': return all(['rubble', { ry: p.v, dim: 1 }])
    case 'spill': return all(['spill'])
    case 'gate': {
      if (ruined || !has.has('gatePost')) return false
      const w = p.w / 2, s = [p.w / GATE_W, 1, 1] as const
      if (hill) {
        for (const q of [-1, 1]) {
          stamp(k, 'gatePillar', { x: q * w, ry: q > 0 ? 0 : Math.PI })
          stamp(k, 'fireBowl', { x: q * w, y: 3.81 })
          stamp(k, 'fire', { x: q * w, y: 3.95, s: 0.8 })
        }
        stamp(k, 'gateLintel', { s })
      } else {
        for (const q of [-1, 1]) { stamp(k, 'gatePost', { x: q * w }); stamp(k, 'gateBrace', { x: q * w, s: [-q, 1, 1] }) }
        stamp(k, 'gateBeam', { s, a: roof })
        stamp(k, 'garland', { s })
      }
      stamp(k, 'gateBoard')
      stamp(k, c.style === 'rural' ? 'markSun' : c.style === 'mercantile' ? 'markLeaf' : 'markAnvil', { y: 2.50, z: 0.045 })
      return true
    }
    default: return false
  }
}

/** A wheel taken off, leaning on the cart's side. */
const LEAN = new Matrix4().makeRotationX(-0.35).setPosition(0.35, 0.42, 0.86)

type P3 = readonly [number, number, number]
/** From a to b as a fence runs: x along (up and down with the ground), y straight up, z across it. */
const run = (a: P3, b: P3, h = 1, t = 1): Matrix4 => {
  const dx = b[0] - a[0], dz = b[2] - a[2], l = Math.hypot(dx, dz) || 1
  return new Matrix4().makeBasis(_a.set(dx, b[1] - a[1], dz), _b.set(0, h, 0), _c.set((-dz / l) * t, 0, (dx / l) * t)).setPosition(a[0], a[1], a[2])
}
const _a = new Vector3(), _b = new Vector3(), _c = new Vector3()

/** One length of a fence from a to b (a post at a), as `townProps.ts` runs them. */
/** The posts that stand already, kit by kit. */
const posts = new WeakMap<Kit, Set<string>>()
export const drawFence = (k: Kit, a: P3, b: P3, len: number, c: PropCtx, yard: boolean): boolean => {
  if (!hasPart('pickets')) return false
  const n = Math.round(a[0] * 3 + a[2])
  if (c.style !== 'rural' && !yard) {
    if (len < 0.01) return true
    const m = run(a, b)
    if (c.style === 'mountain') stamp(k, 'dryWall', { m, a: shade('#8d8b96', 0.92 + (((n % 3) + 3) % 3) * 0.07) })
    else stamp(k, 'hedge', { m, a: c.ruined ? '#6f6f40' : '#55a048' })
    return true
  }
  const col = c.ruined ? '#4a3e34' : yard ? '#8f6038' : '#f2ead8'
  // (Two runs that start at one post share it.)
  const at = `${Math.round(a[0] * 20)},${Math.round(a[2] * 20)}`, set = posts.get(k) ?? new Set<string>()
  posts.set(k, set)
  if (!set.has(at)) stamp(k, yard ? 'yardPost' : 'fencePost', { x: a[0], y: a[1], z: a[2], ry: n, a: yard ? shade(col, 0.8) : col })
  set.add(at)
  if (len < 0.01) return true
  if (yard) stamp(k, 'yardRails', { m: run(a, b), a: col })
  else if (c.low || (c.ruined && Math.round(a[0] * 7 + a[2] * 3) % 3 === 0)) for (const y of [0.25, 0.55]) k.detail.beam(a[0], a[1] + y, a[2], b[0], b[1] + y, b[2], 0.06, col, 0.08)
  else stamp(k, 'pickets', { m: run(a, b), a: col })
  return true
}

const MIRROR = new Matrix4().makeScale(-1, 1, 1).setPosition(1, 0, 0)
/** A length of a town's wall (or a bridge town's parapet) from a to b, `t` thick and `h` high above them: courses, flags, merlons. */
export const drawTownWall = (k: Kit, a: P3, b: P3, t: number, h: number, merlons: boolean, col: Col, n: number): boolean => {
  if (!hasPart('wallCourse')) return false
  const rows = Math.max(1, Math.round((h + 0.2) / 0.9)), foot = -0.3, rh = (h - 0.08 - foot) / rows
  for (let i = 0; i < rows; i++) {
    // A face a side; the one that looks north is never seen (the camera does not turn). Mirrored in every second course: no joint over a joint.
    const y = foot + i * rh, east = b[0] - a[0], ns = Math.abs(b[2] - a[2]) > Math.abs(east) * 0.2
    for (const back of [false, true]) {
      if (!ns && back === east > 0) continue
      const [p, q] = back ? [b, a] : [a, b], m = run([p[0], p[1] + y, p[2]], [q[0], q[1] + y, q[2]], rh, t)
      if ((i + n) % 2) m.multiply(MIRROR)
      stamp(k, 'wallCourse', { m, a: col })
    }
  }
  // (Each flag by its direction and turn a little higher or lower: where two meet, their tops do not share a plane.)
  const dir = Math.abs(b[2] - a[2]) < 0.01 ? 0 : Math.abs(b[0] - a[0]) < 0.01 ? 1 : b[0] > a[0] ? 2 : 3
  const cy = h - 0.09 + (((n % 2) + 2) % 2 + dir * 2) * 0.012
  stamp(k, 'wallCap', { m: run([a[0], a[1] + cy, a[2]], [b[0], b[1] + cy, b[2]], 1, t), a: col })
  if (merlons) for (const f of [0.25, 0.75]) stamp(k, 'merlon', { x: a[0] + (b[0] - a[0]) * f, y: a[1] + h - 0.02, z: a[2] + (b[2] - a[2]) * f, ry: Math.atan2(b[0] - a[0], b[2] - a[2]) + (f > 0.5 ? Math.PI : 0), a: col })
  return true
}
