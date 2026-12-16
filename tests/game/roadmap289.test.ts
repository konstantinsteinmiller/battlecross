import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { SCHOOL_PATH, schoolPath } from '@/game/data/schoolPath'
import { CLASS_IDS, SKILL_BY_ID } from '@/game/data/skills'
import { CAMP_LESSONS } from '@/game/sim/camp'
import { LANGUAGES } from '@/utils/enums'

/**
 * #289, idea 6: the camp's cards show where each school leads. Each school's path is three of its later active skills (the last
 * its level-20 signature or the nearest), shown under the chosen card; one line per camp school says what it becomes.
 */
const src = (f: string): string => readFileSync(f, 'utf8').replace(/\r\n/g, '\n')

describe('#289 · where each school leads', () => {
  it('every school has a path of three of its own actives, in the order they are taught, ending high', () => {
    for (const cls of CLASS_IDS) {
      const ids = SCHOOL_PATH[cls]
      expect(ids, cls).toHaveLength(3)
      const defs = ids.map(id => SKILL_BY_ID[id])
      for (const [i, d] of defs.entries()) {
        expect(d, `${cls} ${ids[i]}`).toBeDefined()
        expect(d!.cls, ids[i]).toBe(cls)
        expect(d!.kind, ids[i]).toBe('active')
        expect(d!.capstone, ids[i]).toBeUndefined()
      }
      const lv = defs.map(d => d!.level)
      expect([...lv].sort((a, b) => a - b), cls).toEqual(lv)
      // Far beyond the first skill: the last of the path is taught from level 12 on at the earliest.
      expect(lv[2]!, cls).toBeGreaterThanOrEqual(12)
      expect(schoolPath(cls)).toEqual([...ids])
    }
    expect(schoolPath('nope')).toEqual([])
  })

  it('the camp\'s window shows the chosen school\'s path with the cards\' own look, and the card below follows a tap', () => {
    const v = src('src/components/modals/CampPick.vue')
    expect(v).toContain(`div.pick__path(v-if="seenCls && pathOf(seenCls).length"`)
    expect(v).toContain(`button.pick__card.pick__step(`)
    expect(v).toContain(`SkillCard(:id="peek || seen")`)
    expect(v).toContain(`turn.value?.cast(peek.value || seen.value)`)
    expect(v).toContain(`{{ t('hud.level', { n: levelOf(id) }) }}`)
  })

  it('every locale has the label and a line for every school the camp teaches', async () => {
    expect(LANGUAGES).toHaveLength(39)
    for (const code of LANGUAGES) {
      const l = (await import(`@/i18n/locales/${code}.ts`)).default as { camp: { pick: { grows?: string; becomes?: Record<string, string> } } }
      expect(typeof l.camp.pick.grows, code).toBe('string')
      for (const t of CAMP_LESSONS) expect(typeof l.camp.pick.becomes?.[t.cls], `${code} ${t.cls}`).toBe('string')
    }
  })
})
