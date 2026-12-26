import type { BufferGeometry } from 'three'
import type { DressKind } from '../../sim/dressing'
import { newKit, type Kit } from '../archKit'
import { xform } from '../kit'
import { crownFace, handPrint, sunStamp } from '../marks'
import type { PartRef } from './partRef'
import type { PieceGeo, PiecePalette } from '../setPieces'
import { hasPart, stamp, stampOn, type Stamp } from './townParts'

/**
 * The fight locations' things put together from their sculpts (roadmap #311): the scenery round a level (trees, rocks, mushrooms, built
 * walls; `terrain.ts`) and its set pieces (`setPieces.ts`). False / null: nothing sculpted for it, the caller draws it. Carts and wagons
 * stay drawn (owner). Runs only while the parts are in use (`setTownParts`).
 */

/** One shape of the scenery in the colours it was asked for. A mushroom's caps are a part of their own (`<id>Cap`): they glow or not. */
export const drawScenery = (k: Kit, ref: PartRef): boolean => {
  const o: Stamp = { a: ref.a, b: ref.b, c: ref.c }
  if (!stamp(k, ref.id, o)) return false
  if (ref.glows) stampOn(k.glow, `${ref.id}Cap`, o)
  else stamp(k, `${ref.id}Cap`, o)
  return true
}

/** Where the liquid's surface lies below the ground's height at a wet cell (`terrain.ts`'s WATER_Y). */
const WET = -0.17
const HIDES = ['#9a3a1e', '#6a7a2a', '#8a5a1e']
const SACKS = ['#c9a86e', '#bf9c62', '#d2b27a']
const SOILS = ['#7a5a3a', '#6a4c30', '#86643f']
type P3 = [number, number, number]

/** A set piece of `kind`, as `setPieces.ts` would draw it (the same place, size and `seed`), out of sculpted parts; null when there are none. */
export const sculptedPiece = (kind: DressKind | 'demonPylon', pal: PiecePalette, seed: number): PieceGeo | null => {
  const k = newKit()
  /** Drawn marks laid on a surface (a sun, a hand): without a line of their own. */
  const marks: BufferGeometry[] = []
  const mark = (geos: BufferGeometry[], p: P3, r: P3 = [0, 0, 0]): true => { for (const g of geos) marks.push(xform(g, p, r)); return true }
  /** All of these; false when the first is not there. */
  const all = (...parts: Array<[string, Stamp?]>): boolean => {
    if (!hasPart(parts[0]![0])) return false
    for (const [id, o] of parts) stamp(k, id, o)
    return true
  }
  const made = ((): boolean => {
    switch (kind) {
      case 'bed': return all(['strawBed', { a: seed % 2 ? '#7a5a3a' : '#5e4a3a' }])
      case 'club': return all(['club'])
      case 'fire': return all(['campRing'], ['spit'], ['campFlames', { y: 0.06 }])
      case 'banner': return all(['hideBanner', { a: HIDES[seed % 3]! }], ['cairn', { ry: seed }])
      case 'tent': return all(['hideTent', { a: seed % 2 ? '#8a6440' : '#7a5a3c' }])
      case 'mill': return all(['mill'])
      case 'scarecrow': return all(['scarecrow'])
      case 'column': return all(['templeColumn'])
      case 'brokenColumn': {
        const h = 1 + (seed % 3) * 0.25
        return all(['templePlinth'], ['templeShaft', { y: 0.3, s: [1, h, 1] }], ['templeBreak', { y: 0.3 + h, ry: seed }], ['templeDrum', { x: 0.8, z: 0.3 }])
      }
      case 'rubble': return all(['templeRubble', { ry: (seed % 4) * Math.PI / 2 }])
      case 'boulder': return all(['boulder', { a: pal.rock, b: pal.rock2, s: [1.1, 0.95, 1.1], ry: seed % 7 }])
      case 'lavaRock': return all(['lavaRock', { y: WET, ry: seed % 7 }])
      case 'log': return all(['log', { ry: seed % 2 ? Math.PI : 0 }])
      case 'oldTree': return all(['oldTree', { ry: seed % 6 }])
      case 'timber': return all(['timber'], ['mineLantern', { x: 0.6, y: 2.66 }])
      case 'rail': return all(['rail'])
      case 'crates': return all(['crateStack'])
      case 'floe': { const s = 1 + (seed % 3) * 0.17; return all(['floe', { y: WET, ry: seed, s: [s, 1, s] }]) }
      case 'pylon': return all(['pylon', { a: pal.rock, b: pal.rock2, c: '#b872ff' }])
      case 'demonPylon': return all(['pylon', { a: '#4a2024', b: '#3a2a2c', c: '#ff4a2a' }])
      case 'gateTower': return all(['gateTower', { a: pal.rock, b: pal.rock2 }])
      case 'warBanner': return all(['warBanner', { a: seed % 2 ? '#7a1420' : '#5a0e1a' }])
      case 'shard': return all(['shard', { a: pal.rock, b: pal.rock2, ry: seed }])
      case 'ruin': return all(['burntWall', { a: seed % 2 ? '#4a3e3c' : '#433836', s: [1, 1 + (seed % 3) * 0.14, 1] }], ['burntHeap'])
      case 'wheel': return all(['wheelFallen', { ry: seed % 5 }])
      case 'wheelHeap': return all(['wheelHeap'])
      case 'spikes': return all(['spikes', { ry: seed % 6 }])
      case 'grainSack': {
        const a = SACKS[seed % 3]!
        if (!all([seed % 2 ? 'sackSpilt' : 'sackUp', { a }])) return false
        return seed % 2 ? mark(sunStamp(0.24, '#b8862a'), [0.02, 0.44, -0.06], [-Math.PI / 2, 0, 0.12]) : mark(sunStamp(0.24, '#b8862a'), [0, 0.3, 0.295], [0.08, 0, -0.06])
      }
      case 'tallGrass': return all(['tallGrass', { ry: seed % 7 }])
      case 'coal': return all(['coal', { ry: seed }])
      case 'digMound': { const s = 1.15 + (seed % 3) * 0.12; return all(['digMound', { a: SOILS[seed % 3]!, s, ry: seed }]) }
      case 'digBurst': return all(['digBurst', { a: SOILS[seed % 3]!, ry: seed }])
      case 'roadSign': return all(['roadSign'], ['cairn', { s: 0.84, ry: 0.4 }]) && mark(sunStamp(0.16), [-0.62, 1.68, 0.075]) && mark(crownFace(0.34), [0.31, 1.0, 0.08], [0, 0, -0.95 + Math.PI / 2])
      case 'warnPost': return all(['warnPost', { a: seed % 2 ? '#8a6a48' : '#9a7650' }], ['cairn', { s: 0.8, ry: seed }]) && mark(handPrint(0.4), [0, 1.58, 0.1], [0, 0, 0.05 + ((seed % 3) - 1) * 0.12])
      case 'pennant': return all(['pennant']) && mark(sunStamp(0.34), [0.02, 2.5, 0.125])
      case 'guardCloak': return all(['guardCloak', { ry: seed % 3 }]) && mark(sunStamp(0.22), [-0.02, 0.165, 0.02], [-Math.PI / 2, 0, 0.3])
      case 'trophyHelm': return all(['trophyHelm', { y: 1.5 + (seed % 3) * 0.08 }])
      case 'trophyPennant': return all(['trophyPennant']) && mark(sunStamp(0.3), [0, 1.24, 0.1], [0, 0, Math.PI + 0.06])
      case 'brokenShield': return all(['brokenShield', { ry: (seed % 5) * 0.3 }])
      case 'campTent': return all(['campTent'])
      case 'rowBoat': return all(['rowBoat'])
      case 'boatWreck': return all(['boatWreck'])
      case 'wreckSupplies': return all(['wreckSupplies'])
      default: return false
    }
  })()
  if (!made) return null
  const lit = ([[k.hull, 'weld'], [k.detail, 'none']] as const).filter(([m]) => !m.empty).map(([m, ink]) => {
    const g = m.build()
    g.userData.ink = ink
    return g
  })
  for (const g of marks) g.userData.ink = 'none'
  return { lit: [...lit, ...marks], glow: k.glow.empty ? [] : [k.glow.build()] }
}
