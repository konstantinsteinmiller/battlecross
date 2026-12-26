import { rebelPieceParts } from '../rebelProps'
import { siegePieceParts } from '../siegeProps'
import { assaultPieceParts } from '../assaultProps'
import { fanParts } from '../arenaCrowd'
import { waveProps } from '../arenaWaveProps'
import { exitGateEndGeo, exitGateGeo, exitGateMouthGeo, LEAF_HINGE } from '../exitGateProp'
import type { PropGeo } from './propDraw'
import type { BufferGeometry } from 'three'
import type { DressKind } from '../../sim/dressing'
import type { Kit, Mesher } from '../archKit'
import { demonPylon, piecePalette, drawnPiece, type PieceGeo } from '../setPieces'
import { sceneryShapes } from '../terrain'
import type { TownItem } from './townCatalogue'
import { townParts } from './townParts'
import { drawScenery, sculptedPiece } from './wildDraw'

/** Everything of the fight locations that has a sculpt, as the game builds it (roadmap #311): for the lab (`/town-lab`) and the tests. */
const into = (m: Mesher, gs: readonly BufferGeometry[]): void => {
  for (const g of gs) {
    const n = g.attributes.position!.count
    m.stamp(g.attributes.position!.array as Float32Array, g.attributes.normal!.array as Float32Array, g.attributes.color!.array as Float32Array,
      g.index?.array ?? Uint32Array.from({ length: n }, (_, i) => i))
    g.dispose()
  }
}
const PAL = piecePalette('#6a5c54', '#3a3038')
/** The seeds a piece is shown with: every one of its sculpts. */
export const PIECES: ReadonlyArray<readonly [DressKind, ...number[]]> = [
  ['bed', 1], ['club', 0], ['fire', 0], ['banner', 0], ['tent', 1], ['mill', 0], ['scarecrow', 0], ['column', 0], ['brokenColumn', 1], ['rubble', 0], ['boulder', 0], ['lavaRock', 0],
  ['log', 0], ['oldTree', 0], ['timber', 0], ['rail', 0], ['crates', 0], ['floe', 0], ['pylon', 0], ['gateTower', 0], ['warBanner', 1], ['shard', 0], ['ruin', 0], ['wheel', 0],
  ['wheelHeap', 0], ['spikes', 0], ['grainSack', 0, 1], ['tallGrass', 0], ['coal', 1], ['digMound', 0], ['digBurst', 0], ['roadSign', 0], ['warnPost', 1], ['pennant', 1],
  ['guardCloak', 0], ['trophyHelm', 1], ['trophyPennant', 0], ['brokenShield', 0], ['campTent', 0], ['rowBoat', 0], ['boatWreck', 0], ['wreckSupplies', 0]
]

export const wildItems = (): TownItem[] => {
  const out: TownItem[] = []
  for (const [id, s] of sceneryShapes()) {
    out.push({
      id: `w-${id}`, name: id, group: 'Scenery',
      build: (k) => {
        if (townParts() && drawScenery(k, s.build.part!)) return
        const b = s.build()
        into(k.hull, b.lit)
        into(k.glow, b.glow ?? [])
      }
    })
  }
  const piece = (id: string, sculpted: () => PieceGeo | null, drawn: () => PieceGeo, group: TownItem['group'] = 'Set pieces'): void => {
    out.push({
      id: `p-${id}`, name: id, group,
      build: (k) => {
        const p = (townParts() ? sculpted() : null) ?? drawn()
        for (const g of p.lit) into(g.userData.ink === 'none' ? k.detail : k.hull, [g])
        into(k.glow, p.glow)
      }
    })
  }
  for (const [kind, ...seeds] of PIECES) for (const s of seeds) piece(seeds.length > 1 ? `${kind}-${s}` : kind, () => sculptedPiece(kind, PAL, s), () => drawnPiece(kind, PAL, s))
  piece('demonPylon', () => sculptedPiece('demonPylon', PAL, 0), demonPylon)
  // What stands in some places only: each asks for its sculpts itself.
  const place = (id: string, make: () => PropGeo): void => piece(id, make, make, 'Places')
  for (const c of [0, 1, 2]) for (const up of [false, true]) place(`arena-fan-${c}${up ? '-up' : ''}`, () => ({ lit: fanParts(c, up), glow: [] }))
  const THEME = { ground: ['#6a9a4a', '#5a8a3e'], rim: '#6a5c50' } as unknown as Parameters<typeof exitGateGeo>[1]
  for (const style of ['trees', 'timber', 'arch', 'stones'] as const) place(`gate-${style}`, () => exitGateGeo(style, THEME, 3))
  for (const style of ['trees', 'arch'] as const) place(`gateEnd-${style}`, () => { const g = exitGateEndGeo(style); return { lit: [...g.posts, ...[-1, 1].flatMap(q => g.leaf(q as 1).map(x => x.translate(q * LEAF_HINGE, 0, 0)))], glow: [] } })
  place('gateMouth', () => exitGateMouthGeo(THEME, 3))
  for (const id of ['gate', 'bell', 'platform', 'stand', 'ballista', 'ram'] as const) place(`siege-${id}`, () => siegePieceParts()[id])
  for (const id of ['tower', 'rubble', 'palisade', 'gate', 'mouth', 'catapult', 'arm', 'lever', 'ram', 'log', 'banner'] as const) place(`assault-${id}`, () => assaultPieceParts()[id])
  for (const id of ['catapult', 'arm'] as const) place(`arena-${id}`, () => ({ lit: waveProps()[id].lit, glow: [] }))
  for (const id of ['post', 'heap'] as const) place(`rebel-${id}`, () => ({ lit: rebelPieceParts()[id].lit, glow: [] }))
  return out
}
