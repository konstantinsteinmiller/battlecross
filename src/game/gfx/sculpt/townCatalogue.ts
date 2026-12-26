import { Matrix4 } from 'three'
import type { TownStyle } from '../../data/zones'
import { CELL } from '../../sim/grid'
import type { TownHouse, TownProp, TownPropKind } from '../../sim/town'
import type { Kit } from '../archKit'
import { buildHouse } from '../houses'
import { ROOM_PIECES } from '../interiors'
import { buildFences, buildProp, buildTownStone } from '../townProps'
import { TC_FENCE, TC_GRASS, TC_PARAPET, TC_TOWNWALL, TC_YARD, type TownPlan } from '../../sim/town'

/**
 * Everything of a town that has a sculpt, as the game builds it (roadmap #310): what the town lab (`/town-lab`) shows and the tests go
 * through. An entry calls the game's own builder; whether it comes out drawn or sculpted depends on the parts in use (`setTownParts`).
 */
export interface TownItem { id: string; name: string; group: 'Street' | 'Houses' | 'Rooms' | 'Scenery' | 'Set pieces' | 'Places'; build: (k: Kit) => void }

const prop = (kind: TownPropKind, style: TownStyle, o: Partial<TownProp> & { ruined?: boolean } = {}): ((k: Kit) => void) => (k) => {
  const { ruined = false, ...p } = o
  buildProp(k, { kind, x: 0, z: 0, rot: 0, w: 1.5, v: 1, cells: [0], ...p }, { style, ruined, low: false, gy: () => 0 })
}

const street: Array<[TownPropKind, string, Array<TownStyle>?, Partial<TownProp>?]> = [
  ['well', 'Well', ['rural', 'mountain']], ['fountain', 'Fountain'], ['barrel', 'Barrel'], ['barrels', 'Barrels and a crate'], ['crates', 'The fence\'s crates'],
  ['trough', 'Trough'], ['grindstone', 'Grindstone'], ['stall', 'Market stall', undefined, { w: 3 }], ['board', 'Notice board'], ['signpost', 'Signpost'], ['lamp', 'Street lamp'],
  ['bench', 'Bench'], ['table', 'Table and stools'], ['cart', 'Hay cart', undefined, { v: 1 }], ['hay', 'Hay bales'], ['woodpile', 'Wood pile'], ['laundry', 'Laundry', undefined, { w: 3 }],
  ['garden', 'Garden beds', undefined, { w: 1.5 }], ['planter', 'Planter', ['rural', 'mountain']], ['bush', 'Bush', ['rural', 'mountain']], ['tree', 'Tree', ['rural', 'mountain']],
  ['rack', 'Weapon rack'], ['anvil', 'Anvil'], ['armorStand', 'Armour stand'], ['ore', 'Ore bench'], ['brazier', 'Brazier'], ['campfire', 'Camp fire'], ['rubble', 'Rubble'],
  ['spill', 'Spilled apples'], ['chalk', 'Chalk drawing'], ['gate', 'Town gate', ['rural', 'mercantile', 'mountain'], { w: 4.5 }]
]

/** A house by itself, its front to the camera (one that is walked into shows its cut-away parts too, not its room). */
const house = (style: TownStyle, o: Partial<TownHouse>, ruined = false): ((k: Kit) => void) => (k) => {
  const h: TownHouse = { kind: 'cottage', i0: 0, j0: 0, cw: 4, cd: 3, doorI: 1, inside: false, owner: '', owners: [], sign: '', storeys: 1, setback: false, seed: 7, yard: null, row: 0, ...o } as TownHouse
  const out = buildHouse(k, h, { style, ruined, low: false, x: 0, y: 0, z: 0, cls: h.cls })
  if (out.cut) { k.hull.append(out.cut.hull); k.detail.append(out.cut.detail); k.glow.append(out.cut.glow) }
}
const houses: Array<[string, string, TownStyle, Partial<TownHouse>, boolean?]> = [
  ['cottage', 'Cottage', 'rural', { seed: 3 }],
  ['thatch', 'Cottage (thatch)', 'rural', { seed: 2 }],
  ['farm', 'House with a sign (rural)', 'rural', { kind: 'townhouse', storeys: 2, seed: 11, sign: 'trinkets' }],
  ['tavern', 'Tavern', 'rural', { kind: 'tavern', cw: 6, cd: 4, doorI: 2, storeys: 2, seed: 5, sign: 'tavern' }],
  ['town', 'Town house (mercantile)', 'mercantile', { kind: 'townhouse', storeys: 2, seed: 9, sign: 'weapons' }],
  ['hall', 'School hall', 'mercantile', { kind: 'hall', cw: 6, cd: 4, doorI: 2, storeys: 2, seed: 4, sign: 'class', cls: 'aegis' }],
  ['chapel', 'Chapel', 'mercantile', { kind: 'chapel', cw: 4, cd: 4, doorI: 1, seed: 8, sign: 'healer' }],
  ['forge', 'Forge', 'mountain', { kind: 'workshop', cw: 5, cd: 3, doorI: 2, seed: 6, sign: 'smith' }],
  ['stone', 'Stone house (mountain)', 'mountain', { kind: 'townhouse', storeys: 2, seed: 12 }],
  ['ruin', 'Ruined house', 'rural', { kind: 'townhouse', storeys: 2, seed: 11 }, true]
]

/** A little plan of cells for the fence and wall builders. */
const cells = (rows: string[], style: TownStyle, of: 'fence' | 'stone'): ((k: Kit) => void) => (k) => {
  const w = rows[0]!.length, h = rows.length
  const code: Record<string, number> = { '#': TC_FENCE, '.': TC_GRASS, y: TC_YARD, W: TC_TOWNWALL, p: TC_PARAPET }
  const t = { cell: Uint8Array.from(rows.join('').split('').map(c => code[c]!)) } as unknown as TownPlan
  const c = { style, ruined: false, low: false, gy: () => 0 }
  const m = new Matrix4().makeTranslation(-w * CELL / 2, 0, -h * CELL / 2)
  for (const l of [k.hull, k.detail, k.glow]) l.pushMatrix(m)
  if (of === 'fence') buildFences(k, t, w, h, c); else buildTownStone(k, t, w, h, c)
  for (const l of [k.hull, k.detail, k.glow]) l.pop()
}

export const townItems = (): TownItem[] => {
  const out: TownItem[] = []
  for (const [kind, name, styles, o] of street) {
    for (const s of styles ?? ['rural']) out.push({ id: `${kind}${styles ? '-' + s : ''}`, name: styles ? `${name} (${s})` : name, group: 'Street', build: prop(kind, s as TownStyle, o) })
  }
  for (const [id, name, style, o, ruined] of houses) out.push({ id: `house-${id}`, name, group: 'Houses', build: house(style, o, ruined) })
  for (const [style, name] of [['rural', 'Picket fence'], ['mercantile', 'Hedge'], ['mountain', 'Dry stone wall']] as const) out.push({ id: `fence-${style}`, name, group: 'Houses', build: cells(['....', '.yy.', '....'], style, 'fence') })
  out.push({ id: 'fence-yard', name: 'Yard fence', group: 'Houses', build: cells(['....', '.##.', '.#..', '....'], 'rural', 'fence') })
  out.push({ id: 'wall-town', name: 'Town wall', group: 'Houses', build: cells(['.....', '.WWW.', '.W...', '.....'], 'mountain', 'stone') })
  out.push({ id: 'wall-parapet', name: 'Parapet', group: 'Houses', build: cells(['.....', '.ppp.', '.....'], 'mercantile', 'stone') })
  for (const [id, build] of Object.entries(ROOM_PIECES)) out.push({ id: `room-${id}`, name: id, group: 'Rooms', build })
  return out
}
