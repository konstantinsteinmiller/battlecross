// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { readFileSync } from 'node:fs'
import { drainAndResetModules, drainPersist, holdGameState } from '../stubs/drainPersist'
import { CHIEF_DEAL_QUEST, CHIEF_QUEST, DEAL_GOLD, TEACHERS_SOLD } from '@/game/data/quests'
import { STORY_QUESTS } from '@/game/data/breaking'
import { townNpcs } from '@/game/data/zones'
import { underDue } from '@/game/data/undercroft'
import { campPending } from '@/game/sim/camp'
import { BLOOD_GIFT, BLOOD_TEACHER, chiefHolds, sellTeachers } from '@/game/sim/chiefDeal'
import { SKILL_BY_ID } from '@/game/data/skills'
import { CONVERSATION_BY_ID } from '@/game/data/dialogs'
import { LANGUAGES } from '@/utils/enums'

/**
 * Roadmap #286 (from #285): the Bandit Chief's offer on the first level. Free the four caged teachers, or sell them to the Syndicate
 * for 750 gold: the cage's people are gone, the Undercroft is skipped, none of the four teaches in Sunford again, the beast caller
 * wants his test in Silverbridge, and Doctor Sangrel walks down from the exit gate with his first lesson as a gift.
 */
const src = (f: string): string => readFileSync(f, 'utf8').replace(/\r\n/g, '\n')

type P = typeof import('@/game/state/profile')
let p: P
beforeEach(async () => {
  drainAndResetModules()
  await holdGameState()
  p = await import('@/game/state/profile')
  p.initProfile()
})
afterEach(() => { drainPersist(); vi.restoreAllMocks() })

describe('#286 · the offer and what the deal leaves in the save', () => {
  it('is a story quest of the first level: free (the Order) or the deal (750 gold, the Syndicate, the teachers sold)', () => {
    expect(STORY_QUESTS[CHIEF_QUEST]).toBe(CHIEF_DEAL_QUEST)
    expect(CHIEF_DEAL_QUEST.node).toBe('plains')
    expect(CHIEF_DEAL_QUEST.choices.map(c => c.id)).toEqual(['free', 'deal'])
    const deal = CHIEF_DEAL_QUEST.choices[1]!
    expect(DEAL_GOLD).toBe(750)
    expect(deal).toMatchObject({ gold: 750, flags: [TEACHERS_SOLD], rep: { syndicate: 1, order: -1 }, tone: 'ruthless' })
    // Two choices only: no Charisma one (the player has had no chance to raise it yet).
    expect(CHIEF_DEAL_QUEST.choices.some(c => c.needs)).toBe(false)
  })

  it('the deal pays 750, sets the flag and the favour, once', () => {
    const gold = p.profile.gold
    expect(p.decideQuest(CHIEF_QUEST, 'deal')).toBe(true)
    expect(p.profile.gold).toBe(gold + 750)
    expect(p.profile.world.flags).toContain(TEACHERS_SOLD)
    expect(p.profile.quests.rep.syndicate).toBe(1)
    expect(p.decideQuest(CHIEF_QUEST, 'free')).toBe(false)
  })

  it('after the deal the four never teach in Sunford, the Undercroft is never offered, and the smith never greets a hero from his tunnel', () => {
    const four = ['trainerAegis', 'trainerPyro', 'sbMasterBeastcaller', 'sbMasterIronmonk']
    const here = (flags: string[]) => townNpcs('sunford', new Set(flags)).map(n => n.id)
    for (const id of four) expect(here([]), id).toContain(id)
    for (const id of four) expect(here([TEACHERS_SOLD]), id).not.toContain(id)
    // Silverbridge keeps its own masters (the beast caller back from the wagon, the iron monk).
    expect(townNpcs('silverbridge', new Set([TEACHERS_SOLD])).map(n => n.id)).toEqual(expect.arrayContaining(['sbMasterBeastcaller', 'sbMasterIronmonk']))
    expect(underDue(f => f === TEACHERS_SOLD)).toBe(false)
    expect(underDue(() => false)).toBe(true)
    expect(src('src/game/data/dialogs/sunford.ts')).toContain(`news('helloTunnel', { met: false, flags: [UNDER_FLAG] }`)
  })
})

describe('#286 · the camp: the key waits on the answer, a sold cage is empty and quiet', () => {
  it('holds the key while the offer is on the table, and a sold cage is nothing to open or call from', () => {
    const cage = { role: 'cage', state: 'closed' }
    expect(chiefHolds({ camp: { offer: 'ask' } } as never)).toBe(true)
    expect(chiefHolds({ camp: { offer: 'free' } } as never)).toBe(false)
    expect(campPending({ camp: {}, chests: [cage] } as never)).toBe(true)
    expect(campPending({ camp: { offer: 'sold' }, chests: [cage] } as never)).toBe(false)
    const camp = src('src/game/sim/camp.ts')
    expect(camp).toMatch(/if \(k\.drop < 0\) \{\n\s+\/\/[^\n]*\n\s+if \(sim\.camp\?\.offer === 'ask'\) return/)
    expect(camp).toContain(`if (!cage || cage.state === 'open' || c.offer === 'sold' || !h.unit.alive) return`)
    expect(src('src/game/sim/interact.ts')).toContain(`if (c.role === 'cage' && sim.camp?.offer === 'sold') return 'gone'`)
    expect(src('src/game/coach/campLesson.ts')).toContain(`!!sim.camp && sim.camp.offer !== 'sold' && !campPending(sim)`)
  })

  it('selling takes the cage\'s people and the cage away and leaves no key', () => {
    const units = new Map([[1, { id: 1, alive: true, x: 0, z: 0 }], [2, { id: 2, alive: true, x: 1, z: 0 }]])
    const events: unknown[] = []
    const sim = {
      camp: { offer: 'ask' },
      captives: [{ unit: 1, stay: true }, { unit: 2, stay: true }, { unit: 3, stay: false }],
      cageKey: { x: 0, z: 0, taken: false, drop: -1 },
      chests: [{ id: 0, role: 'cage', state: 'closed' }],
      get: (id: number) => units.get(id),
      emit: (e: unknown) => events.push(e)
    }
    sellTeachers(sim as never)
    expect(sim.camp.offer).toBe('sold')
    expect([...units.values()].every(u => !u.alive)).toBe(true)
    expect(sim.captives).toHaveLength(1)
    expect(sim.cageKey).toBeNull()
    // The wagon takes the cage too: hidden, and the scene drops it under the black card.
    expect(sim.chests[0]!.state).toBe('hidden')
    expect(src('src/game/modes/zoneMode.ts')).toContain('if (cage) this.props?.dropCage(cage.id)')
  })

  it('the scene asks once, on a first level whose cage is shut, and the flow asks before the hoard', () => {
    const zone = src('src/game/modes/zoneMode.ts')
    expect(zone).toContain(`!profile.quests.done[CHIEF_QUEST] && !hasFlag('foundBeastcaller')`)
    expect(zone).toContain(`if (campSold(this.sim)) return !!this.sim.camp.blood?.asked`)
    const flow = src('src/game/flow.ts')
    expect(flow).toMatch(/onFinaleWon: \(\) => \{\n\s+\/\/[^\n]*\n\s+const chief = offerChiefDeal\(\)\n\s+if \(chief\) return chief === 'asked'/)
    expect(flow).toContain(`if (kind === 'decision') { if (fieldTalk) { fieldTalk = false; if (chiefTalk) afterChiefTalk(); else afterFieldTalk() } else afterVisit() }`)
    // The deal pays the Undercroft's experience the hero will not earn down there, and the cage empties under the black card.
    expect(flow).toContain(`grantXp(Math.round(xpToNext(profile.level) * UNDER_XP))\n  saveProfile()\n  void playSceneCard('level.dealCard')`)
  })
})

describe('#286 · Doctor Sangrel and the people who remember', () => {
  it('the blood doctor gives the blood class\'s first skill on Nettle\'s card, whatever it asks, and finds his class', () => {
    expect(BLOOD_TEACHER).toBe('trainerBlood')
    expect(SKILL_BY_ID[BLOOD_GIFT]?.cls).toBe('blood')
    const flow = src('src/game/flow.ts')
    expect(flow).toContain(`Object.assign(giftCard, { npc: 'trainerBlood', skill: BLOOD_GIFT, bark: BLOOD_GIFT_BARK, row: BLOOD_GIFT_ROW, whatever: true, book: false })`)
    expect(flow).toContain(`const found = foundFlag(BLOOD_TEACHER_CLS)`)
    expect(flow).toContain(`if (zone && (isCampBloodTeacher(zone.sim, npc.id) || isPlainsBloodTeacher(zone.sim, npc.id))) {`)
    // He comes in at the exit gate and walks down to the hero.
    expect(src('src/game/sim/chiefDeal.ts')).toContain(`const x = g ? g.x : c.ex`)
  })

  it('Mara, the townsfolk and the beast caller speak to a hero who sold them; Mara pays nothing', () => {
    const mara = CONVERSATION_BY_ID.elderMara!
    expect(mara.greet[0]).toMatchObject({ id: 'helloSold', when: { met: false, flags: [TEACHERS_SOLD] } })
    expect(src('src/game/data/dialogs/sunford.ts')).toContain(`{ id: 'reward', lines: 'nn', when: { cleared: ['plains'], not: ['teachersSold'] }`)
    const beast = CONVERSATION_BY_ID.sbMasterBeastcaller!
    expect(beast.greet.find(g => g.id === 'sold')?.when).toMatchObject({ flags: [TEACHERS_SOLD], not: ['foundBeastcaller'] })
    expect(src('src/game/data/dialogs/smalltalk.ts')).toContain(`['heroSold', 'ab', { cleared: ['plains'], flags: ['teachersSold'] }]`)
    // Spoken: every new line is in the voice manifest (and so voiced).
    const manifest = src('data/voice-manifest.json')
    for (const id of ['dlg.quest.banditChief.ask.1', 'dlg.quest.banditChief.deal.say', 'dlg.quest.banditChief.deal.2', 'dlg.bark.trainerBlood.offer.1', 'dlg.elderMara.helloSold.1', 'dlg.sbMasterBeastcaller.sold.2', 'dlg.smalltalkSunford.heroSold.1']) expect(manifest, id).toContain(`"${id}"`)
  })

  it('every locale has the offer\'s words', async () => {
    const get = (o: unknown, path: string): unknown => path.split('.').reduce<unknown>((a, k) => (a as Record<string, unknown> | undefined)?.[k], o)
    const keys = ['quest.banditChief.title', 'quest.banditChief.free.label', 'quest.banditChief.deal.label', 'dlg.quest.banditChief.ask.3', 'dlg.quest.banditChief.free.say',
      'dlg.quest.banditChief.free.1', 'dlg.quest.banditChief.deal.1', 'dlg.bark.trainerBlood.offer.1', 'dlg.elderMara.helloSold.2', 'dlg.smalltalkSunford.heroSold.2',
      'dlg.sbMasterBeastcaller.sold.2', 'level.dealCard']
    expect(LANGUAGES).toHaveLength(39)
    for (const code of LANGUAGES) {
      const mod = await import(`@/i18n/locales/${code}.ts`)
      for (const k of keys) expect(typeof get(mod.default, k), `${code} ${k}`).toBe('string')
    }
  })
})
