import { describe, expect, it } from 'vitest'
import { ENEMIES, MINIONS } from '@/game/data/enemies'
import { EQUIP_SLOTS, ITEMS, ITEM_BY_ID, type EquipSlot } from '@/game/data/items'
import { buildHumanoid, type Look } from '@/game/gfx/rigs/humanoid'
import { LOOKS, heroLook, lookKey, tierHex } from '@/game/gfx/rigs/looks'
import { describe1, findFights, trisOf } from './zfightTools'

/**
 * The chibi rig, held to its budget and its skeleton. The animation poses
 * bones by NAME and the swing trails read the weapon bone, so a look that
 * loses one is a silent bug in the picture; and a look that grows past its
 * triangle budget is a slow phone.
 */

// (3200 and 2200 before the domes were closed for the outline: a fan under each dome's rim is a few triangles a head, see `kit.dome`.)
const HERO_BUDGET = 3240
const ENEMY_BUDGET = 2240
const NEEDED = [
  'root', 'hips', 'torso', 'neck', 'head', 'armL', 'armR', 'foreL', 'foreR', 'handL', 'handR', 'weapon', 'offhand',
  'legL', 'legR', 'shinL', 'shinR', 'footL', 'footR', 'hairF', 'hairB'
]

/** Every slot the game has, empty. */
const bare = Object.fromEntries(EQUIP_SLOTS.map(s => [s, null])) as Record<EquipSlot, string | null>

describe('humanoid rig', () => {
  it('builds every look at every detail level, with the bones the animation poses', () => {
    for (const [id, look] of Object.entries(LOOKS)) {
      for (const detail of [0, 1, 2] as const) {
        const rig = buildHumanoid(look, detail)
        for (const b of NEEDED) expect(rig.bones[b], `${id} @${detail} is missing bone ${b}`).toBeDefined()
        expect(rig.tris, `${id} @${detail}`).toBeGreaterThan(400)
        if (look.cape) expect(rig.bones.cape2, `${id} cape`).toBeDefined()
      }
    }
  })

  it('gives a face to every look that shows one: brows, lids that blink, a mouth that opens', () => {
    for (const [id, look] of Object.entries(LOOKS)) {
      const rig = buildHumanoid(look, 1)
      const faced = look.head !== 'greathelm'
      for (const b of ['browL', 'browR', 'lids', 'mouth']) expect(!!rig.bones[b], `${id} ${b}`).toBe(faced)
    }
  })

  it('keeps a standard human enemy within its triangle budget, and is leaner on a weak device', () => {
    const humans = [...ENEMIES.filter(e => e.rig === 'humanoid' && (e.rank === 'normal' || e.rank === 'weak')).map(e => e.look ?? e.id),
      ...Object.values(MINIONS).filter(m => m.rig === 'humanoid').map(m => m.look)]
    expect(humans.length).toBeGreaterThan(8)
    for (const id of humans) {
      const look = LOOKS[id]!
      const std = buildHumanoid(look, 1).tris
      const low = buildHumanoid(look, 0).tris
      expect(std, `${id} standard`).toBeLessThanOrEqual(ENEMY_BUDGET)
      expect(low, `${id} low`).toBeLessThan(std)
    }
  })

  it('keeps every other look (elites, bosses, townsfolk) within the hero budget', () => {
    for (const [id, look] of Object.entries(LOOKS)) expect(buildHumanoid(look, 1).tris, id).toBeLessThanOrEqual(HERO_BUDGET)
  })

  it('keeps the hero within budget in every weapon, off hand and armour he can wear (the boy and the girl hero)', () => {
    const mains = ITEMS.filter(i => i.slot === 'main')
    const offs = [null, ...ITEMS.filter(i => i.slot === 'off').map(i => i.id)]
    const bodies = [null, ...ITEMS.filter(i => i.slot === 'body').map(i => i.id)]
    for (const gender of ['m', 'f'] as const) {
      let worst = 0
      for (const main of mains) {
        for (const body of bodies) {
          const off = offs[(mains.indexOf(main) + bodies.indexOf(body)) % offs.length]!
          const look = heroLook({ ...bare, main: main.id, off, body }, gender)
          expect(look.hero).toBe(true)
          const tris = buildHumanoid(look, 2).tris
          worst = Math.max(worst, tris)
          expect(tris, `${gender}: ${main.id} + ${off} + ${body}`).toBeLessThanOrEqual(HERO_BUDGET)
        }
      }
      expect(worst, gender).toBeGreaterThan(1800)
    }
  })
})

describe('the girl hero (roadmap #71)', () => {
  const boy = heroLook(bare)
  const girl = heroLook(bare, 'f')

  it('is the same chibi in the same gear, with her own head: a ponytail, lashes, finer brows', () => {
    expect(boy.head).toBe('short')
    expect(boy.fem).toBeUndefined()
    expect(girl.head).toBe('ponytail')
    expect(girl.style).toBe('ponytail')
    expect(girl.fem).toBe(true)
    expect(girl.hair).not.toBe(boy.hair)
    expect(girl.eye).not.toBe(boy.eye)
    // Everything the gear decides is the boy's.
    for (const k of ['outfit', 'top', 'bottom', 'trim', 'held', 'off', 'cape', 'metal', 'skin', 'bulk'] as const) expect(girl[k], k).toEqual(boy[k])
    expect(lookKey(girl)).not.toBe(lookKey(boy))
    // The default is the boy hero: every caller that does not know of the choice keeps today's look.
    expect(lookKey(heroLook(bare, 'm'))).toBe(lookKey(boy))
  })

  it('builds with every bone at every detail level; her ponytail swings on the hair spring', () => {
    for (const detail of [0, 1, 2] as const) {
      const rig = buildHumanoid(girl, detail)
      for (const b of NEEDED) expect(rig.bones[b], `@${detail} ${b}`).toBeDefined()
      for (const b of ['browL', 'browR', 'lids', 'mouth']) expect(rig.bones[b], `@${detail} ${b}`).toBeDefined()
      // The tail hangs from high on the back of the head, not from the nape.
      const hinge = rig.bones.hairB!.position
      expect(hinge.y, 'hinge height').toBeGreaterThan(rig.bones.lids!.position.y - 0.05)
      expect(hinge.z, 'behind the head').toBeLessThan(-0.2)
    }
    // A boy's back hair hinges at the nape, lower.
    expect(buildHumanoid(boy, 2).bones.hairB!.position.y).toBeLessThan(buildHumanoid(girl, 2).bones.hairB!.position.y)
  })

  it('costs a little more than the boy and stays within the hero budget, and is leaner on a weak device', () => {
    const b = buildHumanoid(boy, 2).tris
    const g = buildHumanoid(girl, 2).tris
    expect(g).toBeGreaterThan(b)
    expect(g - b).toBeLessThan(400)
    expect(g).toBeLessThanOrEqual(HERO_BUDGET)
    expect(buildHumanoid(girl, 0).tris).toBeLessThan(buildHumanoid(girl, 1).tris)
  })

  it('wears every head gear layer over her ponytail, within budget', () => {
    const keys = new Set<string>()
    for (const head of ['ponytail', 'hood', 'cap', 'leathercap', 'helm', 'greathelm', 'circlet', 'hat', 'wizard', 'magehat'] as const) {
      for (const g of ['none', 'cloth', 'leather', 'plate'] as const) {
        const look: Look = { ...girl, head, headCol: '#c9d3e4', gloves: g, boots: g, cape: '#c9483a', pauldrons: true, outfit: 'plate', held: 'greatsword', off: 'shield' }
        keys.add(lookKey(look))
        const rig = buildHumanoid(look, 2)
        expect(rig.tris, `${head} / ${g}`).toBeLessThanOrEqual(HERO_BUDGET)
        expect(rig.bones.hairB, head).toBeDefined()
      }
    }
    expect(keys.size).toBe(10 * 4)
  })
})

describe('worn gear on the hero', () => {
  /** A stand-in for the head / hands / feet items the item worker adds. */
  const withGear = (over: Record<string, string>): Look => {
    const fake: Record<string, { kind: string; tier: number }> = {
      tHood: { kind: 'hood', tier: 1 }, tCap: { kind: 'cap', tier: 2 }, tHelm: { kind: 'helm', tier: 3 },
      tGreat: { kind: 'greathelm', tier: 5 }, tCirclet: { kind: 'circlet', tier: 4 }, tHat: { kind: 'hat', tier: 2 },
      tGloves: { kind: 'gloves', tier: 1 }, tGloves3: { kind: 'gloves', tier: 3 }, tGauntlets: { kind: 'gauntlets', tier: 4 },
      tBoots: { kind: 'boots', tier: 2 }, tBoots4: { kind: 'boots', tier: 4 }, tGreaves: { kind: 'greaves', tier: 5 }
    }
    const db = ITEM_BY_ID as unknown as Record<string, unknown>
    for (const [id, it] of Object.entries(fake)) db[id] = { id, slot: 'body', level: 1, mods: {}, ...it }
    try {
      return heroLook({ ...bare, ...over } as Record<EquipSlot, string | null>)
    } finally {
      for (const id of Object.keys(fake)) delete db[id]
    }
  }

  it('wears today\'s defaults when the save has no head, hands or feet slot', () => {
    const l = heroLook(bare)
    expect(l.head).toBe('short')
    expect(l.gloves).toBeUndefined()
    expect(l.boots).toBeUndefined()
  })

  it('shows a head item as head gear over tucked hair', () => {
    expect(withGear({ head: 'tHood' }).head).toBe('hood')
    expect(withGear({ head: 'tCap' }).head).toBe('leathercap')
    expect(withGear({ head: 'tHelm' }).head).toBe('helm')
    expect(withGear({ head: 'tGreat' }).head).toBe('greathelm')
    expect(withGear({ head: 'tCirclet' }).head).toBe('circlet')
    expect(withGear({ head: 'tHat' }).head).toBe('hat')
    expect(withGear({ head: 'tHelm' }).style).toBe('short')
    // An open helmet keeps the face (and its blink) in view; a great helm closes it.
    expect(buildHumanoid(withGear({ head: 'tHelm' }), 2).bones.lids).toBeDefined()
    expect(buildHumanoid(withGear({ head: 'tGreat' }), 2).bones.lids).toBeUndefined()
  })

  it("a hat that gives Intelligence is the pointed mage hat, in the item's colours with its tier's leaf; any other hat is the traveller's", () => {
    // (Owner, 2026-12-12: the first level's Hedge Mage's Hat showed as a fedora, not the pointed hat of its icon.)
    for (const id of ['hedgeMagesHat', 'apprenticesPointedCap', 'cinderWizardsHat', 'hatOfTheStarweaver']) {
      const it = ITEM_BY_ID[id]!
      const l = heroLook({ ...bare, head: id } as Record<EquipSlot, string | null>)
      expect(l.head, id).toBe('magehat')
      expect(l.headGem, `${id}: its tier's colour`).toBe(tierHex(it.tier))
      expect(l.headCol, id).toBeTruthy()
      // Its point swings on the hair spring, at every detail level.
      for (const d of [0, 1, 2] as const) expect(buildHumanoid(l, d).bones.hairB, `${id} / ${d}`).toBeDefined()
    }
    for (const id of ['minstrelsHat', 'heraldsCap']) expect(heroLook({ ...bare, head: id } as Record<EquipSlot, string | null>).head, id).toBe('hat')
    // Two tiers are two templates (the leaf's colour is part of the look), and no two of its faces lie in one plane.
    const a = heroLook({ ...bare, head: 'hedgeMagesHat' } as Record<EquipSlot, string | null>)
    const b = heroLook({ ...bare, head: 'cinderWizardsHat' } as Record<EquipSlot, string | null>)
    expect(lookKey(a)).not.toBe(lookKey(b))
    for (const look of [a, heroLook({ ...bare, head: 'hedgeMagesHat' } as Record<EquipSlot, string | null>, 'f')]) {
      for (const d of [0, 1, 2] as const) {
        const tris = trisOf(buildHumanoid(look, d).mesh.geometry, null, 'magehat', [], 'rig')
        expect(findFights(tris, 0.003, 0.004, 8).map(describe1), `detail ${d}`).toEqual([])
      }
    }
  })

  it('maps gloves and boots to cloth or leather by tier, gauntlets and greaves to plate', () => {
    expect(withGear({ hands: 'tGloves' }).gloves).toBe('cloth')
    expect(withGear({ hands: 'tGloves3' }).gloves).toBe('leather')
    expect(withGear({ hands: 'tGauntlets' }).gloves).toBe('plate')
    expect(withGear({ feet: 'tBoots' }).boots).toBe('cloth')
    expect(withGear({ feet: 'tBoots4' }).boots).toBe('leather')
    expect(withGear({ feet: 'tGreaves' }).boots).toBe('plate')
  })

  it('shows every head, hand and foot item the game ships as its own layer', () => {
    const worn = ITEMS.filter(i => (i.slot as string) === 'head' || (i.slot as string) === 'hands' || (i.slot as string) === 'feet')
    for (const it of worn) {
      const slot = it.slot as string
      const look = heroLook({ ...bare, [slot]: it.id } as Record<EquipSlot, string | null>)
      if (slot === 'head') expect(look.head, it.id).not.toBe('short')
      if (slot === 'hands') expect(look.gloves, it.id).toBeDefined()
      if (slot === 'feet') expect(look.boots, it.id).toBeDefined()
      expect(lookKey(look), it.id).not.toBe(lookKey(heroLook(bare)))
      expect(buildHumanoid(look, 2).tris, it.id).toBeLessThanOrEqual(HERO_BUDGET)
    }
  })

  it('builds every gear layer within the hero budget, and each one is its own template', () => {
    const keys = new Set<string>()
    const base = heroLook(bare)
    for (const head of ['short', 'hood', 'cap', 'leathercap', 'helm', 'greathelm', 'circlet', 'hat', 'wizard', 'magehat'] as const) {
      for (const g of ['none', 'cloth', 'leather', 'plate'] as const) {
        const look: Look = { ...base, head, headCol: '#c9d3e4', gloves: g, boots: g, cape: '#c9483a', pauldrons: true, outfit: 'plate', held: 'greatsword', off: 'shield' }
        keys.add(lookKey(look))
        expect(buildHumanoid(look, 2).tris, `${head} / ${g}`).toBeLessThanOrEqual(HERO_BUDGET)
      }
    }
    expect(keys.size).toBe(10 * 4)
    expect(lookKey({ ...base, gloves: 'plate' })).not.toBe(lookKey({ ...base, gloves: 'plate', gloveTrim: '#ff0000' }))
    expect(lookKey({ ...base, boots: 'plate' })).not.toBe(lookKey({ ...base, boots: 'plate', bootTrim: '#ff0000' }))
  })
})
