import { Matrix4, Vector3, type Object3D } from 'three'
import type { Rig } from '../kit'
import type { Look } from '../rigs/humanoid'
import { FINE_PIVOTS } from './fine'
import type { AssembleOptions } from './assemble'
import { readSculpt, type SculptGeo } from './partGeo'
import { recipeOf, type Recipe } from './recipes'
import { ROLES } from './roles'
import { clearOf, reachOf, spreadOver, tuckUnder } from './fit'

/**
 * ─── The kit: every person out of one box of parts (#300) ────────────────────
 *
 * The owner's request: every humanoid of the game put together from parts that are loaded once, so a new person costs no new
 * model. The parts are cut out of the sculpted figures in Blender (`tools/sculpt/blender/assembly.py`) into two files, high poly and
 * low; `recipes.ts` says which parts a look wears and in which colours; this puts them on that look's own rig:
 *
 *   size     the parts are for a plain body; a bulky look's trunk, limbs and shoulders widen with its rig, its head and hands keep
 *            their size (as the drawn one's nearly do) and hang where its bones are
 *   heads    a goblin's skull is bigger and sits higher: what a human wears on his head is fitted to it
 *   layers   what is worn over something covers it on every body (`fit.ts`): a hat the brow, a pad the cape
 *   armour   plate has a colour of its own, not the weapon's: a demon's glowing blade made his whole armour salmon
 *   hands    what is held is modelled in the weapon bone's own space, because its rest turns with every kind of weapon
 */
export type KitParts = ReadonlyMap<string, SculptGeo>

/** The parts out of a kit file GLTFLoader has read: one node each, named as the part. */
export const readKit = (scene: Object3D): Map<string, SculptGeo> => {
  const out = new Map<string, SculptGeo>()
  const at = scene.children.length === 1 && !(scene.children[0] as { isBone?: boolean }).isBone ? scene.children[0]! : scene
  for (const o of at.children) if (!(o as { isBone?: boolean }).isBone) out.set(o.name, readSculpt(o.name, scene, o.name))
  return out
}

const HEAD = new Set(['head', 'browL', 'browR', 'lids', 'mouth', 'hairF', 'hairB'])
const BACK = new Set(['wingL', 'wingR', 'tail'])
const IN_HAND = new Set(['weapon', 'offhand', 'strU', 'strL', 'nock'])
/** The shoulder's distance from the spine on a plain body (`humanoid.ts`): the arm and all on it moves out with the bulk. */
const SHOULDER_X = 0.225
/** How much less a body deepens than it widens. */
const DEEP = 0.6
/** A goblin's skull against a human's: its middle and how much bigger it is, so headgear fits both. */
const SKULL = { y: 0.99, up: 0.012, z: 0.008, wide: 1.25, tall: 1.09, deep: 1.10 }
/** The parts that sit on a head and were made for a human one. */
const ON_SKULL = /^(bandana|cap|leathercap|helm_(crest|guard|miner|horned)|greathelm|greathelm_glow|crown|circlet|horns|wizard|hat_\w+|goggles|hood_\w+|hair_\w+|under_\w+)$/
/** Steel that is worn. */
const ARMOR = /^(body_(plate|guard|dread)|pads_(plate|dread)|boots_plate|bracers|bracers_dread)$/
const METAL = ROLES.indexOf('metal')
const WORN = ROLES.indexOf('armor')
/** What covers a head, and what must be under it. */
export const HAT = /^(bandana|cap|leathercap|helm_\w+|greathelm|wizard\w*|hat_\w+|hood_\w+)$/
/** What rings a head: it needs widening on a goblin's only. */
const RING = /^(crown|circlet|goggles)$/
export const UNDER_HAT = /^(face|under|hoodHair)_/
export const SKULL_AT = [0, SKULL.y, 0] as const

const _p = new Vector3()

/** Where the sword's blade leaves its guard, along the weapon's Z, and how long it is. */
const BLADE = { from: 0.114, len: 0.511 }
/** A better sword is longer and broader, as the drawn one is (#277: the first chest's blade must show). */
const longer = (p: SculptGeo, edge: number): SculptGeo => {
  const up = Math.min(edge, 5) - 1
  const pos = p.pos.slice()
  for (let i = 0; i < pos.length; i += 3) if (pos[i + 2]! > BLADE.from + 0.005) {
    pos[i + 1]! *= 1 + 0.1 * up
    pos[i + 2] = BLADE.from + (pos[i + 2]! - BLADE.from) * (1 + 0.16 * up)
  }
  return { ...p, pos }
}
/** … and the light in its fuller: a six-sided bar through the blade, thicker than it, so it shares no face with it. */
const fuller = (edge: number): SculptGeo => {
  const up = Math.min(edge, 5) - 1
  const z0 = BLADE.from + 0.02, z1 = z0 + BLADE.len * (1 + 0.16 * up) * 0.66
  const x = 0.026, y = 0.0125 * (1 + 0.1 * up)
  const ring = [[x, y * 0.6], [0, y], [-x, y * 0.6], [-x, -y * 0.6], [0, -y], [x, -y * 0.6]]
  const pos = [...[z0, z1].flatMap(z => ring.flatMap(([a, b]) => [a!, b!, z])), 0, 0, z1 + 0.03]
  const index = ring.flatMap((_, i) => { const j = (i + 1) % 6; return [i, j, 6 + j, i, 6 + j, 6 + i, 6 + i, 6 + j, 12, ...(i > 0 && i < 5 ? [0, i + 1, i] : [])] })
  const n = pos.length / 3
  return {
    id: 'held_fuller', pos: new Float32Array(pos), role: new Float32Array(n).fill(ROLES.indexOf('glow')), shade: new Float32Array(n).fill(1), col: new Float32Array(n * 3).fill(1),
    joint: new Uint16Array(n * 4), weight: new Float32Array(n * 4).map((_, i) => i % 4 ? 0 : 1), joints: ['weapon'], index: new Uint32Array(index), mat: new Uint8Array(index.length / 3).fill(2)
  }
}

export interface KitSpan { id: string; /** First vertex, how many. */ v: number; n: number; /** First index, how many. */ i: number; m: number }

/** The figure of a look, joined on its rig (bind pose): one geometry in the kit's roles. Parts the kit has not are listed in `missing`. */
export const kitGeo = (id: string, look: Look, kit: KitParts, rig: Rig, recipe: Recipe = recipeOf(id, look)): { geo: SculptGeo; missing: string[]; /** Where each part lies in it. */ spans: KitSpan[] } => {
  const missing = recipe.parts.filter(p => !kit.has(p))
  const parts = recipe.parts.flatMap(p => kit.get(p) ?? []).flatMap(p => p.id === 'held_sword' && (look.edge ?? 0) >= 2 ? [longer(p, look.edge!), fuller(look.edge!)] : [p])
  const nv = parts.reduce((s, p) => s + p.pos.length / 3, 0)
  const ni = parts.reduce((s, p) => s + p.index.length, 0)
  const out: SculptGeo = {
    id, pos: new Float32Array(nv * 3), role: new Float32Array(nv), shade: new Float32Array(nv), col: new Float32Array(nv * 3),
    joint: new Uint16Array(nv * 4), weight: new Float32Array(nv * 4), joints: [], index: new Uint32Array(ni), mat: new Uint8Array(ni / 3)
  }
  const wide = (look.bulk ?? 1) - 1
  const goblin = look.ears === 'goblin'
  const sk = rig.mesh.skeleton
  const bind = new Map<string, Matrix4>()
  sk.bones.forEach((b, i) => { if (IN_HAND.has(b.name)) bind.set(b.name, sk.boneInverses[i]!.clone().invert()) })
  const has = new Set(sk.bones.map(b => b.name))
  const jointAt = new Map<string, number>()
  let vo = 0
  let io = 0
  const spans: KitSpan[] = []
  for (const p of parts) {
    const local = p.joints.map((bone) => {
      // A closed helmet has no face bones on its rig: the lights in its slit ride the head.
      const n = HEAD.has(bone) && !has.has(bone) ? 'head' : bone
      let j = jointAt.get(n)
      if (j === undefined) { j = out.joints.length; out.joints.push(n); jointAt.set(n, j) }
      return j
    })
    const fit = goblin && ON_SKULL.test(p.id)
    const n = p.pos.length / 3
    for (let i = 0; i < n; i++) {
      let body = 0
      let handR = 0
      let handL = 0
      let back = 0
      let held = ''
      for (let k = 0; k < 4; k++) {
        const w = p.weight[i * 4 + k]!
        const j = p.joint[i * 4 + k]!
        out.weight[(vo + i) * 4 + k] = w
        out.joint[(vo + i) * 4 + k] = w > 0 ? local[j]! : 0
        if (!(w > 0)) continue
        const b = p.joints[j]!
        if (IN_HAND.has(b)) held = b
        else if (b === 'handR' || b === 'gripR') handR += w
        else if (b === 'handL' || b === 'gripL') handL += w
        else if (BACK.has(b)) back += w
        else if (!HEAD.has(b)) body += w
      }
      _p.fromArray(p.pos, i * 3)
      if (held) _p.applyMatrix4(bind.get(held) ?? _m.identity())
      else {
        if (fit) _p.set(_p.x * SKULL.wide, SKULL.y + SKULL.up + (_p.y - SKULL.y) * SKULL.tall, SKULL.z + _p.z * SKULL.deep)
        if (wide) {
          _p.x += wide * (body * _p.x + (handR - handL) * SHOULDER_X)
          _p.z += wide * DEEP * (body * _p.z - back * 0.12)
        }
      }
      _p.toArray(out.pos, (vo + i) * 3)
    }
    spans.push({ id: p.id, v: vo, n, i: io, m: p.index.length })
    out.role.set(ARMOR.test(p.id) ? p.role.map(r => r === METAL ? WORN : r) : p.role, vo); out.shade.set(p.shade, vo); out.col.set(p.col, vo * 3)
    for (let t = 0; t < p.index.length; t++) out.index[io + t] = p.index[t]! + vo
    out.mat.set(p.mat, io / 3)
    vo += n
    io += p.index.length
  }
  layered(out, spans, goblin, SHOULDER_X * (1 + wide))
  return { geo: out, missing, spans }
}

/** Hats over heads, pads over capes. */
const layered = (g: SculptGeo, spans: KitSpan[], goblin: boolean, shoulder: number): void => {
  const layer = (re: RegExp): { pos: Float32Array; tris: number[]; verts: number[] } => {
    const tris: number[] = [], verts: number[] = []
    for (const p of spans) if (re.test(p.id)) {
      for (let k = p.i; k < p.i + p.m; k++) tris.push(g.index[k]!)
      for (let k = p.v; k < p.v + p.n; k++) verts.push(k)
    }
    return { pos: g.pos, tris, verts }
  }
  const hat = layer(goblin ? new RegExp(`${HAT.source}|${RING.source}`) : HAT)
  // Thinned hair over another figure's skull first: the scalp came through it.
  const hair = layer(/^hair_/)
  if (hair.tris.length) clearOf(hair, hair.verts, reachOf(layer(/^face_/), SKULL_AT, (x, y) => y < SKULL.y + 0.05), SKULL_AT, 0.003)
  if (hat.tris.length) {
    const head = layer(UNDER_HAT)
    // The skull without its ears, which stick out of a hat, and without the face under the brow.
    let half = 0
    for (const v of head.verts) if (g.pos[v * 3 + 2]! > 0.05 && g.pos[v * 3 + 1]! > SKULL.y) half = Math.max(half, Math.abs(g.pos[v * 3]!))
    clearOf(hat, hat.verts, reachOf(head, SKULL_AT, (x, y) => y < SKULL.y + 0.012 || (goblin && Math.abs(x) > half * 1.06)), SKULL_AT, goblin ? 0.010 : 0.005)
  }
  const cape = layer(/^cape_/), pads = layer(/^pads_/)
  if (cape.tris.length && pads.tris.length) for (const s of [1, -1]) {
    const c = [s * shoulder, 0.735, 0]
    tuckUnder(cape, cape.verts.filter(v => g.pos[v * 3]! * s > 0.02), reachOf(pads, c, x => x * s < 0), c, 0.016)
  }
  if (cape.tris.length) {
    // (After the pads, which draw it in towards the back.) The back alone: the sides are the arms', and in front a cape is only its collar.
    const c = [0, 0.66, 0.02]
    const back = (z: number): boolean => z < -0.03
    for (let q = 0; q < 2; q++) spreadOver(cape, cape.verts.filter(v => back(g.pos[v * 3 + 2]!)), reachOf(layer(/^body_/), c, (x, y, z) => !back(z) || y < 0.5 || Math.abs(x) > 0.17), c, 0.010)
  }
}
const _m = new Matrix4()

/** What `assemble` needs beside the geometry: the look's colours as a painter mixes them, and the pivots of the face it has. */
export const kitOptions = (id: string, look: Look, recipe: Recipe = recipeOf(id, look)): AssembleOptions => ({
  palette: recipe.palette, pivots: FINE_PIVOTS[look.ears === 'goblin' ? 'enemy:goblin' : 'hero-m']!,
  covered: recipe.parts.some(p => /^(hood_|helm_|greathelm|hat_|cap$|leathercap|bandana|wizard)/.test(p))
})

/** The kit's budgets: what one figure may have, high poly and against the drawn figure (`LOW_OVER_DRAWN`). */
export const KIT_HIGH_TRIS = 18500
