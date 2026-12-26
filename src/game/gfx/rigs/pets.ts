import { FINE_PALETTE } from '../sculpt/fine'
import { ell, limb, rcone, rcyl, RigBuilder, sph, spike, type Rig } from '../kit'
import { buildPetDog, plate, shade } from './creatures'

/**
 * ─── The town's animals as rigs (#310; owner, 2026-12-26: "realistic animal animations and a slightly more detailed look") ───
 *
 * A cat, a dog, a squirrel and a hen, each one skinned body on an animal's own joints (`quadRig.ts` gives the three four-legged ones
 * their knees, hocks and loins), so they walk, sit, wash and climb as the animal does (`petPose.ts`). These are the drawn ones; the
 * sculpts of the same bones (`tools/sculpt/blender/pets.py`) go over them like any other figure's.
 *
 * Built larger than they stand in a town (`PET_SCALE`), so that joints and outlines are worked at the size every other rig has.
 * Coats are palettes of the sculpts' colour roles (`sculpt/fine.json`, `pet:cat/grey`), the one source for the drawn and the sculpted.
 */
export type PetKind = 'cat' | 'dog' | 'squirrel' | 'hen'
export const PET_KINDS: readonly PetKind[] = ['cat', 'dog', 'squirrel', 'hen']

/** The model each is (the lab's and the sculpts' id). The dog is the first level's stray (`buildPetDog`). */
export const PET_MODEL: Readonly<Record<PetKind, string>> = { cat: 'pet:cat', dog: 'minion:strayDog', squirrel: 'pet:squirrel', hen: 'pet:hen' }

/** Coats: '' is the sheet's own colours. */
export const PET_COATS: Readonly<Record<PetKind, readonly string[]>> = {
  cat: ['', 'grey', 'black', 'cream', 'brown'],
  dog: ['', 'white', 'black', 'gold'],
  squirrel: [''],
  hen: ['', 'red']
}
/** The palette of a coat, by its key in `fine.json`. */
export const coatKey = (kind: PetKind, coat: string): string => coat ? `${kind === 'dog' ? 'pet:dog' : PET_MODEL[kind]}/${coat}` : PET_MODEL[kind]

/** Drawn a little larger than life, so the fixed camera reads them: a real cat or squirrel beside a hero is a few pixels on a phone. */
export const PET_SCALE: Readonly<Record<PetKind, number>> = { cat: 0.56, dog: 0.74, squirrel: 0.5, hen: 0.82 }

/** How fast each goes: at its ease, and in a hurry (m/s). */
export const PET_PACE: Readonly<Record<PetKind, readonly [number, number]>> = { cat: [0.7, 2.6], dog: [0.95, 2.9], squirrel: [2.4, 4], hen: [0.42, 2.1] }

const INK = '#1b1626'
interface Coat { top: string; bottom: string; trim: string; blush: string; iris: string; leather: string; gold: string }
const coat = (key: string): Coat => {
  const own = FINE_PALETTE[key] ?? {}, base = FINE_PALETTE[key.split('/')[0]!] ?? {}
  const pick = (r: keyof Coat, or: string): string => own[r] ?? base[r] ?? or
  return { top: pick('top', '#e08a3e'), bottom: pick('bottom', '#a85a24'), trim: pick('trim', '#f6ead6'), blush: pick('blush', '#e08a90'), iris: pick('iris', '#5aa04a'), leather: pick('leather', INK), gold: pick('gold', '#e8a02c') }
}

/** The bones of a four-legged one: `jointQuad` cuts the legs and the loins. The tail is a chain, so it can curl. */
const frame = (b: RigBuilder, y: number, head: [number, number], legs: { fx: number; fz: number; fy?: number; bx: number; bz: number; by?: number }, tail: ReadonlyArray<[number, number]>): void => {
  b.bone('root', null, [0, 0, 0])
  b.bone('body', 'root', [0, y, 0])
  b.bone('head', 'body', [0, head[0] - y, head[1]])
  tail.forEach(([ty, tz], i) => {
    const p = i ? tail[i - 1]! : [y, 0] as const
    b.bone(i ? `tail${i + 1}` : 'tail', i > 1 ? `tail${i}` : i ? 'tail' : 'body', [0, ty - p[0], tz - p[1]])
  })
  b.bone('legFL', 'body', [-legs.fx, legs.fy ?? 0, legs.fz])
  b.bone('legFR', 'body', [legs.fx, legs.fy ?? 0, legs.fz])
  b.bone('legBL', 'body', [-legs.bx, legs.by ?? 0, legs.bz])
  b.bone('legBR', 'body', [legs.bx, legs.by ?? 0, legs.bz])
}

/** A piece of a chain between two points of the side plane, seen from its bone (at the first). */
const link = (b: RigBuilder, bone: string, from: readonly [number, number], to: readonly [number, number], r0: number, r1: number, hex: string, seg = 8): void => {
  const dy = to[0] - from[0], dz = to[1] - from[1]
  b.part(bone, rcone(r0, r1, Math.hypot(dy, dz) + r1 * 0.8, 0.01, seg), hex, { p: [0, dy / 2, dz / 2], r: [Math.atan2(dz, dy), 0, 0] })
}

/** Cat: stocky, a big round head low over the chest, the tail up with a crook; the ears on bones of their own (they turn to a sound). */
export const CAT_TAIL: ReadonlyArray<[number, number]> = [[0.455, -0.28], [0.585, -0.415], [0.745, -0.45]]
export const buildPetCat = (key = PET_MODEL.cat): Rig => {
  const c = coat(key)
  const b = new RigBuilder()
  frame(b, 0.39, [0.5, 0.22], { fx: 0.1, fz: 0.185, bx: 0.104, bz: -0.2, by: 0.02 }, CAT_TAIL)
  b.bone('earL', 'head', [-0.112, 0.21, 0.09])
  b.bone('earR', 'head', [0.112, 0.21, 0.09])
  b.painted('body', shade(ell(0.17, 0.165, 0.2, 12, 8), c.top), { p: [0, -0.02, 0.14] })
  b.painted('body', shade(ell(0.158, 0.148, 0.22, 12, 8), c.top), { p: [0, -0.01, -0.06] })
  b.painted('body', shade(ell(0.17, 0.165, 0.155, 12, 8), c.top), { p: [0, -0.01, -0.18] })
  b.part('body', ell(0.105, 0.13, 0.08, 10, 6), c.trim, { p: [0, -0.02, 0.29] })
  for (const z of [0.1, 0, -0.1, -0.2]) b.part('body', ell(0.12, 0.05, 0.02, 10, 4), c.bottom, { p: [0, 0.108, z], outline: false })
  b.painted('head', shade(ell(0.182, 0.162, 0.17, 14, 10), c.top), { p: [0, 0.1, 0.11] })
  b.part('head', ell(0.095, 0.06, 0.07, 10, 6), c.trim, { p: [0, 0.02, 0.24] })
  b.part('head', ell(0.02, 0.013, 0.013, 6, 4), c.blush, { p: [0, 0.056, 0.305], outline: false })
  b.mirror((s) => {
    const n = s < 0 ? 'earL' : 'earR'
    b.part(n, plate([[-0.066, -0.03], [0.066, -0.03], [s * 0.03, 0.115]], 0.036), c.top, { r: [0, s * 0.35, -s * 0.12] })
    b.part(n, plate([[-0.04, -0.012], [0.04, -0.012], [s * 0.019, 0.076]], 0.01), c.blush, { p: [s * 0.008, 0, 0.038], r: [0, s * 0.35, -s * 0.12], outline: false })
    b.part('head', ell(0.034, 0.037, 0.02, 9, 6), c.iris, { p: [s * 0.078, 0.108, 0.255], outline: false })
    b.part('head', ell(0.012, 0.028, 0.01, 6, 4), INK, { p: [s * 0.08, 0.108, 0.274], outline: false })
  })
  for (const [n, len, r] of [['legFL', 0.325, 0.06], ['legFR', 0.325, 0.06], ['legBL', 0.345, 0.08], ['legBR', 0.345, 0.08]] as const) {
    b.part(n, limb(r, 0.045, len, 8, 4), c.top, {})
    b.part(n, ell(0.054, 0.034, 0.066, 9, 5), c.trim, { p: [0, -(len + 0.031), 0.014] })
  }
  link(b, 'tail', CAT_TAIL[0]!, CAT_TAIL[1]!, 0.046, 0.044, c.top)
  link(b, 'tail2', CAT_TAIL[1]!, CAT_TAIL[2]!, 0.044, 0.044, c.bottom)
  link(b, 'tail3', CAT_TAIL[2]!, [0.86, -0.41], 0.044, 0.034, c.trim)
  return b.build({ height: 0.8 })
}

/** Squirrel: crouched on long folded hind legs, the back arched, the tail in an S up over it. */
export const SQUIRREL_TAIL: ReadonlyArray<[number, number]> = [[0.24, -0.2], [0.41, -0.25], [0.57, -0.13]]
export const buildPetSquirrel = (key = PET_MODEL.squirrel): Rig => {
  const c = coat(key)
  const b = new RigBuilder()
  frame(b, 0.2, [0.28, 0.16], { fx: 0.088, fz: 0.16, bx: 0.118, bz: -0.09, by: 0.01 }, SQUIRREL_TAIL)
  b.painted('body', shade(ell(0.125, 0.135, 0.15, 12, 8), c.top), { p: [0, 0.005, 0.1] })
  b.painted('body', shade(ell(0.16, 0.16, 0.16, 12, 8), c.top), { p: [0, 0.0, -0.07] })
  b.part('body', ell(0.078, 0.11, 0.17, 10, 6), c.trim, { p: [0, -0.045, 0.09] })
  b.painted('head', shade(ell(0.11, 0.102, 0.125, 12, 8), c.top), { p: [0, 0.055, 0.085] })
  b.part('head', ell(0.058, 0.044, 0.06, 8, 6), c.trim, { p: [0, 0.018, 0.175] })
  b.part('head', sph(0.016, 6, 4), INK, { p: [0, 0.042, 0.232], outline: false })
  b.mirror((s) => {
    b.part('head', plate([[-0.032, -0.01], [0.032, -0.01], [s * 0.01, 0.11]], 0.024), c.bottom, { p: [s * 0.074, 0.125, 0.065], r: [-0.1, s * 0.5, -s * 0.1] })
    b.part('head', sph(0.026, 8, 6), INK, { p: [s * 0.084, 0.072, 0.142], outline: false })
  })
  for (const [n, r, len] of [['legFL', 0.05, 0.16], ['legFR', 0.05, 0.16], ['legBL', 0.088, 0.17], ['legBR', 0.088, 0.17]] as const) {
    const hind = n[3] === 'B'
    b.part(n, limb(r, 0.03, len, 8, 3), c.top, { r: [hind ? -0.1 : -0.12, 0, 0] })
    b.part(n, ell(0.034, 0.02, hind ? 0.085 : 0.045, 7, 4), c.bottom, { p: [0, hind ? -0.19 : -0.18, hind ? 0.05 : 0.035] })
  }
  link(b, 'tail', SQUIRREL_TAIL[0]!, SQUIRREL_TAIL[1]!, 0.058, 0.085, c.bottom, 9)
  link(b, 'tail2', SQUIRREL_TAIL[1]!, SQUIRREL_TAIL[2]!, 0.085, 0.096, c.bottom, 9)
  link(b, 'tail3', SQUIRREL_TAIL[2]!, [0.73, -0.28], 0.096, 0.03, c.bottom, 9)
  return b.build({ height: 0.76 })
}

/** Hen: two legs with a hock each (the knee is in the feathers), a neck that carries the head, folded wings, a fanned tail. */
export const HEN = { hip: [0.075, 0.235, 0], hock: [0.075, 0.122, -0.04], ankle: [0.075, 0.02, -0.012], neck: [0, 0.37, 0.085], head: [0, 0.49, 0.1] } as const
export const buildHen = (key = PET_MODEL.hen): Rig => {
  const c = coat(key)
  const b = new RigBuilder()
  const by = 0.28
  b.bone('root', null, [0, 0, 0])
  b.bone('body', 'root', [0, by, 0])
  b.bone('neck', 'body', [0, HEN.neck[1] - by, HEN.neck[2]])
  b.bone('head', 'neck', [0, HEN.head[1] - HEN.neck[1], HEN.head[2] - HEN.neck[2]])
  b.bone('tail', 'body', [0, 0.32 - by, -0.16])
  b.bone('wingL', 'body', [-0.13, 0.34 - by, 0.06])
  b.bone('wingR', 'body', [0.13, 0.34 - by, 0.06])
  b.painted('body', shade(ell(0.155, 0.145, 0.2, 14, 9), c.top), { p: [0, -0.01, -0.03] })
  b.painted('body', shade(ell(0.14, 0.14, 0.13, 12, 8), c.top), { p: [0, -0.02, 0.05] })
  b.painted('neck', shade(limb(0.062, 0.115, 0.14, 10, 3), c.top), { p: [0, 0.115, 0.012], r: [0.12, 0, 0] })
  b.painted('head', shade(ell(0.062, 0.064, 0.07, 10, 8), c.top), { p: [0, 0.042, 0.004] })
  b.part('head', rcone(0.024, 0.004, 0.07, 0.004, 6), c.gold, { p: [0, 0.03, 0.098], r: [Math.PI / 2, 0, 0] })
  b.part('head', plate([[-0.05, 0], [0.052, 0], [0.048, 0.045], [0.026, 0.024], [0.012, 0.062], [-0.008, 0.03], [-0.026, 0.056], [-0.034, 0.024], [-0.06, 0.034]], 0.018), c.bottom, { p: [0, 0.098, 0.004], r: [0, -Math.PI / 2, 0] })
  b.mirror((s) => {
    b.part('head', ell(0.012, 0.03, 0.017, 6, 5), c.bottom, { p: [s * 0.024, -0.024, 0.06] })
    b.part('head', sph(0.013, 6, 5), INK, { p: [s * 0.058, 0.052, 0.036], outline: false })
    const w = s < 0 ? 'wingL' : 'wingR'
    b.part(w, ell(0.032, 0.085, 0.15, 8, 7), c.trim, { p: [s * 0.018, -0.045, -0.075], r: [-0.18, 0, 0] })
  })
  for (const [i, x] of [-0.055, 0, 0.055].entries()) b.part('tail', ell(0.032, 0.105, 0.045, 7, 6), i === 1 ? c.top : c.trim, { p: [x, 0.055, -0.045 + Math.abs(x) * 0.3], r: [-0.55, 0, -x * 5] })
  for (const [t, s] of [['L', -1], ['R', 1]] as const) {
    b.bone('leg' + t, 'body', [s * HEN.hip[0], HEN.hip[1] - by, HEN.hip[2]])
    b.bone('shin' + t, 'leg' + t, [0, HEN.hock[1] - HEN.hip[1], HEN.hock[2] - HEN.hip[2]])
    b.bone('foot' + t, 'shin' + t, [0, HEN.ankle[1] - HEN.hock[1], HEN.ankle[2] - HEN.hock[2]])
    b.part('leg' + t, limb(0.06, 0.028, 0.112, 8, 2), c.top, { r: [0.33, 0, 0] })
    b.part('shin' + t, rcyl(0.015, 0.11, 0.002, 6, 1), c.gold, { p: [0, -0.05, 0.014], r: [-0.27, 0, 0] })
    for (const [a, len] of [[0, 0.1], [0.6, 0.09], [-0.6, 0.09], [Math.PI, 0.055]] as const) b.part('foot' + t, spike(0.0115, len, 5), c.gold, { p: [Math.sin(a) * len * 0.5, -0.009, Math.cos(a) * len * 0.5], r: [Math.PI / 2, 0, -a] })
  }
  return b.build({ height: 0.68 })
}

export const PET_BUILD: Readonly<Record<PetKind, (key: string) => Rig>> = { cat: buildPetCat, dog: key => buildPetDog(coat(key)), squirrel: buildPetSquirrel, hen: buildHen }
