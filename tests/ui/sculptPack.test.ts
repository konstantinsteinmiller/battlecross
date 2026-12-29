import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { resolve } from 'node:path'
import { gunzipSync, gzipSync } from 'node:zlib'
import type { BufferGeometry, ShaderMaterial } from 'three'
import { beforeAll, describe, expect, it } from 'vitest'
import { EQUIP_SLOTS, FIRST_BLADE, ITEM_BY_ID, type EquipSlot } from '@/game/data/items'
import { bodyHeight } from '@/game/gfx/sculpt/assemble'
import { FINE_BUDGET, modelOf } from '@/game/gfx/sculpt/fine'
import { castOf, KIT_PREFIX, makeDresser, wholeOf, type Cast } from '@/game/gfx/sculpt/live'
import { packSculpts, unpackSculpts } from '@/game/gfx/sculpt/pack'
import version from '@/game/gfx/sculpt/pack.json'
import { readSculpt, type SculptGeo } from '@/game/gfx/sculpt/partGeo'
import { recipeOf } from '@/game/gfx/sculpt/recipes'
import { profile } from '@/game/state/profile'
import { registerLooks } from '@/game/intro/looks'
import { FIRST_KINDS } from '@/game/gfx/sculpt/firstCast'
import { disposeRigView, makeRigView, setRigDresser, whosOf } from '@/game/gfx/rigs/index'
import { labCharacters, labUnit } from '@/game/gfx/rigs/labCatalogue'
import { heroLook } from '@/game/gfx/rigs/looks'
import { CHEST_HINGE, CHEST_LOOK, chestGeo, chestMats, drawnChest } from '@/game/gfx/chest'
import { OUTLINE_WIDTH } from '@/game/gfx/cel'
import { readKitFile } from './sculptKitCast'
import { readGlb } from './sculptTools'

const FILE = resolve(__dirname, '../../public/models/cast.bin')
/** Whom the first level shows; `cast.bin` holds the others (#315-1). */
const FIRST = resolve(__dirname, '../../public/models/first.bin')
const VERSION = resolve(__dirname, '../../src/game/gfx/sculpt/pack.json')

const HERO = resolve(__dirname, '../../public/models/hero.bin')

let cast: Cast
let hero: Cast
beforeAll(() => {
  if (existsSync(FILE) && existsSync(FIRST)) {
    const [a, b] = [FIRST, FILE].map(f => castOf(new Uint8Array(gunzipSync(readFileSync(f)))))
    cast = { whole: new Map([...a!.whole, ...b!.whole]), kit: new Map([...a!.kit, ...b!.kit]) }
  }
  if (existsSync(HERO)) hero = castOf(new Uint8Array(gunzipSync(readFileSync(HERO))))
})

const none = Object.fromEntries(EQUIP_SLOTS.map(s => [s, null])) as Record<EquipSlot, string | null>
/** Every kit part the hero may wear, and what for: each item on its own, on the boy and the girl. */
const heroParts = (): Map<string, string> => {
  const out = new Map<string, string>()
  for (const g of ['m', 'f'] as const) for (const it of Object.values(ITEM_BY_ID)) for (const worn of [none, { ...none, main: 'rustedShortsword' }]) {
    const l = heroLook({ ...worn, [it.slot]: it.id }, g)
    for (const p of recipeOf(`hero-${g}`, l).parts) if (!out.has(p)) out.set(p, it.id)
  }
  return out
}
/** The pack's names of the first level's figures: whole ones, and the parts of those put together and of the hero in his first gear. */
const firstNames = (): Set<string> => {
  registerLooks()
  const out = new Set<string>()
  // As a new save dresses him, bare, and each with the first level's blade.
  const worn = profile.inv.equipped
  const looks = (['m', 'f'] as const).flatMap(g => [none, worn, { ...worn, main: FIRST_BLADE }, { ...worn, off: null }].map(w => heroLook(w, g)))
  for (const w of [...whosOf(FIRST_KINDS), ...looks.flatMap(l => whosOf([], l))]) {
    const own = wholeOf(w.id)
    if (own) out.add(modelOf(own))
    else if (w.look) for (const p of recipeOf(w.id, w.look).parts) out.add(KIT_PREFIX + p)
  }
  return out
}
const digest = (b: Uint8Array): string => createHash('sha1').update(b).digest('hex').slice(0, 10)

it('the packed cast is the low-poly sculpts as they are now', async () => {
  const names = [...new Set(Object.keys(FINE_BUDGET).filter(id => wholeOf(id)).map(modelOf))].sort()
  const models: Array<[string, SculptGeo]> = await Promise.all(names.map(async n => [n, await readGlb(`low/${n}.glb`, s => readSculpt(n, s))] as [string, SculptGeo]))
  for (const [id, g] of await readKitFile('low')) models.push([KIT_PREFIX + id, g])
  const early = firstNames()
  expect([...early].filter(n => !models.some(m => m[0] === n)), 'nobody of the first level is missing').toEqual([])
  const firstBytes = packSculpts(models.filter(([id]) => early.has(id)))
  const bytes = packSculpts(models.filter(([id]) => !early.has(id)))
  const fv = digest(firstBytes)
  const v = digest(bytes)
  // The hero close up (the hero screen): what he may wear, out of the high-poly kit.
  const worn = heroParts()
  // His shields go in low poly: twenty forms of 15,000 triangles would be two megabytes for a thing as big as a thumbnail there.
  const thin = await readKitFile('low')
  const heroBytes = packSculpts([...await readKitFile('high')].filter(([id]) => worn.has(id)).map(([id, g]): [string, SculptGeo] => [id, /^off_shield./.test(id) ? thin.get(id)! : g]).map(([id, g]) => [KIT_PREFIX + id, g]))
  const hv = digest(heroBytes)
  if (process.env.SCULPT_PACK_WRITE) {
    mkdirSync(resolve(FILE, '..'), { recursive: true })
    writeFileSync(FILE, gzipSync(bytes, { level: 9 }))
    writeFileSync(FIRST, gzipSync(firstBytes, { level: 9 }))
    writeFileSync(HERO, gzipSync(heroBytes, { level: 9 }))
    writeFileSync(VERSION, `{ "v": "${v}", "first": "${fv}", "hero": "${hv}" }\n`)
  } else expect(version, 'the packs are stale: SCULPT_PACK_WRITE=1 pnpm vitest run tests/ui/sculptPack.test.ts').toEqual({ v, first: fv, hero: hv })
  expect(digest(gunzipSync(readFileSync(FILE)))).toBe(v)
  expect(digest(gunzipSync(readFileSync(FIRST)))).toBe(fv)
  expect(readFileSync(FIRST).length, 'what a new player waits for').toBeLessThan(900_000)
  expect(digest(gunzipSync(readFileSync(HERO)))).toBe(hv)
  // What comes back is what went in, to a tenth of a millimetre.
  const back = new Map([...unpackSculpts(firstBytes), ...unpackSculpts(bytes)])
  for (const [id, g] of models) {
    const b = back.get(id)!
    expect(Array.from(b.index), id).toEqual(Array.from(g.index))
    let far = 0
    for (let i = 0; i < g.pos.length; i++) far = Math.max(far, Math.abs(g.pos[i]! - b.pos[i]!))
    expect(far, id).toBeLessThan(1e-4)
  }
}, 120_000)

describe('in the game', () => {
  it('a new player\'s first level is dressed from the first file alone', () => {
    const d = makeDresser({ ...castOf(new Uint8Array(gunzipSync(readFileSync(FIRST)))), part: true })
    registerLooks()
    const away = (['m', 'f'] as const).flatMap(g => whosOf(FIRST_KINDS, heroLook(profile.inv.equipped, g))).filter(w => !d.has!(w)).map(w => w.id)
    expect(away).toEqual([])
    expect(d.has!(whosOf(['hydra'])[0]!), 'and the hydra comes later').toBe(false)
  })

  it('every sculpted character wears the sculpt, as tall as it is drawn', () => {
    const drawn: string[] = [], wrong: string[] = []
    const dresser = makeDresser(cast)
    for (const c of labCharacters()) {
      if (c.kind === 'hero' || c.kind === 'prop') continue
      setRigDresser(null)
      const a = makeRigView(labUnit(c))
      setRigDresser(dresser)
      const b = makeRigView(labUnit(c))
      setRigDresser(null)
      const names = (v: typeof a): string[] => v.rig.mesh.skeleton.bones.map(x => x.name)
      if (a.rig.mesh.geometry === b.rig.mesh.geometry) drawn.push(c.id)
      else {
        const [h, k] = [bodyHeight(a.rig.mesh.geometry, names(a)), bodyHeight(b.rig.mesh.geometry, names(b)) * b.rig.mesh.scale.y]
        if (Math.abs(h - k) > 0.002) wrong.push(`${c.id} ${h.toFixed(3)} ${k.toFixed(3)}`)
      }
      disposeRigView(a); disposeRigView(b)
    }
    expect(wrong).toEqual([])
    expect(drawn.filter(id => wholeOf(id) || id.startsWith('look:'))).toEqual([])
  }, 60_000)

  it.each(['wood', 'iron', 'gold'] as const)('a level\'s %s chest is the mimic that hides as one, corner for corner and colour for colour', (tier) => {
    // Every triangle as nine places and nine colours, to the tenth of a millimetre.
    const list = (g: BufferGeometry, keep: (i: number) => boolean, k: number, o: readonly number[], col: boolean): string[] => {
      const out: string[] = [], ix = g.index!.array, p = g.attributes.position!, c = g.attributes.color!, n = g.attributes.normal!
      for (let t = 0; t < ix.length; t += 3) if (keep(ix[t]!)) out.push([0, 1, 2].map((q) => {
        const i = ix[t + q]!
        const at = [0, 1, 2].map(x => (p.getComponent(i, x) * k + o[x]!).toFixed(3)).join()
        return `${at}/${[0, 1, 2].map(x => n.getComponent(i, x).toFixed(2)).join()}${col ? '/' + [0, 1, 2].map(x => c.getComponent(i, x).toFixed(3)).join() : ''}`
      }).join(' ').replace(/-0\.0+(?=[,/ ]|$)/g, m => m.slice(1)))
      return out.sort()
    }
    setRigDresser(makeDresser(cast))
    const chest = chestGeo(tier), mats = chestMats(chest)
    const v = makeRigView({ ...labUnit(labCharacters().find(c => c.id === 'enemy:mimic')!), variant: tier })
    setRigDresser(null)
    expect(chest.soft).toBe(true)
    expect(chestGeo(tier).soft, 'the drawn chest is back with the drawn mimic').toBeUndefined()
    const { mesh, outline } = v.rig, names = mesh.skeleton.bones.map(b => b.name), j = mesh.geometry.attributes.skinIndex!
    const of = (bone: string) => (i: number): boolean => names[j.getX(i)] === bone
    const all = (): boolean => true, zero = [0, 0, 0]
    for (const [part, ink, bone, o] of [[chest.base, chest.baseInk, 'body', zero], [chest.lid, chest.lidInk, 'lid', CHEST_HINGE]] as const) {
      expect(list(part, all, 1, o, true)).toEqual(list(mesh.geometry, of(bone), mesh.scale.y, zero, true))
      expect(list(ink, all, 1, o, false)).toEqual(list(outline!.geometry, of(bone), mesh.scale.y, zero, false))
    }
    // The same line, the same light, the same size; and as large as the drawn one.
    expect(mats.ink).toBe(outline!.material)
    expect((mats.ink as ShaderMaterial).uniforms.uThickness!.value).toBeCloseTo(OUTLINE_WIDTH, 6)
    expect(Object.keys(mats.body.defines).sort()).toEqual(Object.keys(v.rig.material.defines).sort())
    expect(v.rig.root.scale.y).toBe(CHEST_LOOK[tier].scale)
    const top = (g: BufferGeometry): number => { g.computeBoundingBox(); return g.boundingBox!.max.y }
    expect(top(chest.lid)).toBeCloseTo(top(drawnChest(tier).lid), 3)
    disposeRigView(v)
  })

  it('the hero wears whatever is worn', () => {
    const parts = [...heroParts()]
    expect(parts.filter(([p]) => !cast.kit.has(p)).map(p => p.join(' for ')), 'low poly').toEqual([])
    expect(parts.filter(([p]) => !hero.kit.has(p)).map(p => p.join(' for ')), 'high poly').toEqual([])
  })

  it('a better sword is longer and has a light in it (#277)', () => {
    setRigDresser(makeDresser(cast))
    const reach = (main: string): { z: number; glow: number } => {
      const v = makeRigView(labUnit(labCharacters().find(c => c.id === 'hero-m')!), heroLook({ ...none, main }))
      const g = v.rig.mesh.geometry, j = v.rig.mesh.skeleton.bones.findIndex(b => b.name === 'weapon')
      const inv = v.rig.mesh.skeleton.boneInverses[j]!.elements
      let z = 0
      for (let i = 0; i < g.attributes.position!.count; i++) if (g.attributes.skinIndex!.getX(i) === j) {
        const p = g.attributes.position!
        z = Math.max(z, inv[2]! * p.getX(i) + inv[6]! * p.getY(i) + inv[10]! * p.getZ(i) + inv[14]!)
      }
      return { z, glow: g.groups[1]?.count ?? 0 }
    }
    const [plain, better] = [reach('rustedShortsword'), reach('sunfordBlade')]
    setRigDresser(null)
    expect(better.z).toBeGreaterThan(plain.z * 1.1)
    expect(better.glow).toBeGreaterThan(plain.glow)
  })
})
