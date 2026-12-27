// @vitest-environment node
import { beforeEach, describe, expect, it } from 'vitest'
import { readFileSync, readdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { BOSS_TURN, BOSS_TURN_BY, bossTurn } from '@/game/gfx/rigs/anim'
import { SKILL_NUDGE_AFTER_S, resetSkillNudge, setSkillIdle, skillIdleOf, stepSkillNudge, usedTip } from '@/game/coach/skillNudge'
import { cageAt } from '@/game/sim/bosses/boreMole'
import { MOLE } from '@/game/data/undercroft'
import { CELL } from '@/game/sim/grid'
import { PLANTS } from '@/game/data/plants'
import { POUCH_IDS } from '@/game/data/ores'
import { POUCH_REFS, herbArtId, oreArtId, oreSvg, plantSvg } from '@/game/art/pouchRefs'
import { ICON_SETS } from '@/game/art/artSheet'
import { BRAND_REFS } from '@/game/art/brandRefs'
import { BREACH_MIN_S, BREACH_S, MOUTH_TOUCH_M } from '@/game/data/assault'

/**
 * The owner's notes of 2026-12-15 (eleven of them): what each one changed, held by the numbers and the lines that carry it.
 * (The fights themselves are in `boreMole.test.ts`, `assault.test.ts` and `arenaUnlockFlow.test.ts`.)
 */

const src = (f: string): string => readFileSync(f, 'utf8').replace(/\r\n/g, '\n')

describe('1 · the click is taught on the dummy alone: the hero attacks by himself', () => {
  it('the coach shows the click glyph beside the training dummy and over no foe', () => {
    const s = src('src/game/coach.ts')
    expect(s).toMatch(/const aimAt = !foe && atDummy \? dummy! : undefined/)
    expect(s).not.toMatch(/noTargetT/)
    expect(s).not.toMatch(/recalled\.add\('target'\)/)
  })
})

describe('2 · a boss turns its body to where it will strike, in time to be read', () => {
  it('it turns at a speed the eye follows, never in one frame', () => {
    // A quarter turn asked for, one frame at 60 a second: a few degrees, not the lot.
    const y = bossTurn(0, Math.PI / 2, 1 / 60, 0, 0)
    expect(y).toBeGreaterThan(0)
    expect(y).toBeLessThanOrEqual(BOSS_TURN / 60 + 1e-9)
    // And it gets there, without passing it.
    let a = 0
    for (let i = 0; i < 120; i++) a = bossTurn(a, Math.PI / 2, 1 / 60, 0, 0)
    expect(a).toBeCloseTo(Math.PI / 2, 6)
  })

  it('inside a wind-up it faces the blow by the wind-up\'s first half or so, however far round that is', () => {
    const hitAt = 0.6
    let a = 0
    let t = 0
    // Half a turn in a wind-up too short for the plain speed.
    expect(Math.PI / BOSS_TURN).toBeGreaterThan(hitAt * BOSS_TURN_BY)
    for (; t < hitAt * BOSS_TURN_BY + 1e-9; t += 1 / 60) a = bossTurn(a, Math.PI, 1 / 60, t, hitAt)
    // All but a few degrees of the half turn are behind it there (it eases into the last of them) ...
    expect(Math.abs(Math.PI - a)).toBeLessThan(0.2)
    expect(t).toBeLessThan(hitAt)
    // ... and it stands square to the blow well before it lands.
    for (; t < hitAt * 0.8; t += 1 / 60) a = bossTurn(a, Math.PI, 1 / 60, t, hitAt)
    expect(Math.abs(Math.PI - a)).toBeLessThan(0.01)
  })

  it('it takes the short way round, and only bosses turn so (the view\'s heading step)', () => {
    expect(bossTurn(3, -3, 1 / 60, 0, 0)).toBeGreaterThan(3)
    const s = src('src/game/gfx/rigs/anim.ts')
    expect(s).toMatch(/if \(u\.rank === 'boss' && u\.alive && !held\) v\.yaw = bossTurn\(/)
  })
})

describe('3 · on the Undercroft\'s train the screen is cleared', () => {
  it('the skill bar, Help, the speaker and the coach step aside while he is aboard; Pause, the stick and Hop stay', () => {
    const hud = src('src/components/hud/GameHud.vue')
    expect(hud).toMatch(/'hud--train': underTrain/)
    expect(hud).toMatch(/const underTrain = computed\(\(\) => flow\.screen === 'zone' && underHud\.active && underHud\.aboard\)/)
    expect(hud).toMatch(/HudMenu\(pause :help="!underTrain" :mute="!underTrain"/)
    const train = hud.slice(hud.indexOf('\n.hud--train\n'), hud.indexOf('\n.hud--chase\n'))
    expect(train).toContain('.hud__br')
    expect(train).toContain('opacity: 0')
    expect(train).toContain('visibility: hidden')
    expect(train).not.toContain('.hud__bl')
    expect(src('src/components/hud/HudMenu.vue')).toMatch(/FMuteButton\(v-if="mute"/)
    expect(src('src/game/modes/zoneMode.ts')).toMatch(/v\.aboard = u\.cart\.stage === 'board' \|\| u\.cart\.stage === 'ride'/)
  })

  it('the ride\'s instruction is read once and then leaves the picture', () => {
    const g = src('src/components/hud/GoalTracker.vue')
    expect(g).toMatch(/const RIDE_SAY_MS = 4500/)
    expect(g).toMatch(/underHud\.active && underHud\.aboard && rideSaid\.value/)
  })
})

describe('4 · the objective badge is the same paper chip, bright or dim', () => {
  it('dimmed, it is the paper chip a little quieter: no dark slip, no gold words', () => {
    const g = src('src/components/hud/GoalTracker.vue')
    const m = /\n {2}&\.is-dim\n((?: {4}.*\n)+)/.exec(g)
    expect(m).toBeTruthy()
    expect(m![1]).toMatch(/opacity: 0\.86/)
    expect(m![1]).not.toMatch(/background:|color:/)
    expect(g).not.toMatch(/rgba\(20, 12, 8, 0\.62\)/)
  })

  it('a click does not leave the keyboard\'s focus ring on it', () => {
    const g = src('src/components/hud/GoalTracker.vue')
    expect(g).toMatch(/@click="show\(\$event\)"/)
    expect(g).toMatch(/e\.detail > 0/)
  })
})

describe('5 · the Bore Mole\'s cage is shown as a square frame, its inside cut out', () => {
  it('the frame lies on exactly the cells the cage raises', () => {
    const c = cageAt(10.1, 7.9)
    // The middle of the cell under the slam's place.
    expect(c.x).toBeCloseTo((Math.floor(10.1 / CELL) + 0.5) * CELL, 9)
    expect(c.z).toBeCloseTo((Math.floor(7.9 / CELL) + 0.5) * CELL, 9)
    // Out to the far edge of the ring's cells, one cell thick.
    expect(c.r).toBeCloseTo((MOLE.slam.cage + 0.5) * CELL, 9)
    expect(c.w).toBeCloseTo(CELL, 9)
  })

  it('the warning, the shader and the bot know the shape', () => {
    expect(src('src/game/sim/types.ts')).toMatch(/shape: 'circle' \| 'cone' \| 'line' \| 'frame'/)
    expect(src('src/game/sim/bosses/boreMole.ts')).toMatch(/warn\(sim, u, \{ shape: 'frame', \.\.\.cageAt\(act\.x, act\.z\)/)
    const t = src('src/game/gfx/telegraphs.ts')
    expect(t).toMatch(/t\.shape === 'frame' \? 3 : 2/)
    // A square band: the larger of the two axis distances against the outer and the inner edge.
    expect(t).toMatch(/float m = max\(abs\(p\.x\), abs\(p\.y\)\);\n\s+d = max\(m - r, \(r - w\) - m\);/)
    // No arrows on it: nothing travels along a wall.
    const frame = t.slice(t.indexOf('if (shape > 2.5) {'), t.indexOf('} else if (shape > 1.5) {'))
    expect(frame).toContain('float side')
    expect(frame).not.toContain('arrows')
    expect(src('src/game/sim/bot.ts')).toMatch(/if \(t\.shape === 'frame'\) return Math\.max\(Math\.abs\(dx\), Math\.abs\(dz\)\) < t\.r \+ pr/)
  })
})

describe('6 · after the towers the hero walks into the cave, and a black card asks the question', () => {
  it('the walk has a floor and a cap, and the mouth a touch distance', () => {
    expect(BREACH_MIN_S).toBeGreaterThan(1)
    expect(BREACH_S).toBeGreaterThanOrEqual(12)
    expect(MOUTH_TOUCH_M).toBeGreaterThan(1.5)
  })

  it('the card shows the line with the Goblin King\'s wanted sheet right of it, while the Hollows load', () => {
    expect(src('src/game/flow.ts')).toMatch(/playSceneCard\('assault\.ready', true\)/)
    expect(src('src/game/flow.ts')).toMatch(/await Promise\.all\(\[card, travel\('hollows'\)\]\)/)
    const c = src('src/components/hud/ChapterCard.vue')
    expect(c).toMatch(/ChapterTitle\(:text="label" :line="!!chapterCard\.say"\)\n\s+\/\/-.*\n\s+span\.chapter-card__poster\(v-if="chapterCard\.poster"/)
    expect(c).toMatch(/\.chapter-card__title--scene\n {2}display: flex/)
    // The poster on the field is the same sheet.
    expect(src('src/components/hud/WantedPoster.vue')).toMatch(/\n\s+WantedSheet\n/)
  })
})

describe('7 · the hero on the equipment screen stands on his own floor', () => {
  it('the turntable takes the loaded place\'s ground height out of the figure', () => {
    const s = src('src/components/screens/hero/HeroTurntable.vue')
    expect(s).toMatch(/animate\(v, u, 0, 0, t, dt\)\n {2}v\.rig\.root\.position\.y -= groundAt\(0, 0\)/)
    // Nothing else there poses him.
    expect(s.match(/\banimate\(/g)!.length).toBe(1)
  })
})

describe('8 · a skill never used calls for a press', () => {
  beforeEach(() => resetSkillNudge())
  const never = (): boolean => false

  it('only after two minutes of fighting places, with a foe near and the skill ready', () => {
    const slots = ['bash', null, null, null]
    expect(SKILL_NUDGE_AFTER_S).toBe(120)
    for (let t = 0; t < SKILL_NUDGE_AFTER_S - 1; t++) expect(stepSkillNudge(slots, () => true, true, never, 1)).toBe(-1)
    expect(stepSkillNudge(slots, () => true, true, never, 1)).toBe(0)
    // No foe near, or the skill cooling down: not now.
    expect(stepSkillNudge(slots, () => true, false, never, 1)).toBe(-1)
    expect(stepSkillNudge(slots, () => false, true, never, 1)).toBe(-1)
    expect(stepSkillNudge(slots, () => true, true, never, 1)).toBe(0)
  })

  it('once cast it never bounces again; a newer skill in slot 2 has its own two minutes', () => {
    const used = new Set<string>()
    const is = (id: string): boolean => used.has(id)
    setSkillIdle('bash', 500)
    expect(stepSkillNudge(['bash', 'fireball'], () => true, true, is, 1)).toBe(0)
    used.add('bash')
    expect(stepSkillNudge(['bash', 'fireball'], () => true, true, is, 1)).toBe(-1)
    expect(skillIdleOf('fireball')).toBe(2)
    setSkillIdle('fireball', SKILL_NUDGE_AFTER_S)
    expect(stepSkillNudge(['bash', 'fireball'], () => true, true, is, 1)).toBe(1)
  })

  it('one button at a time: the first such slot', () => {
    setSkillIdle('a', 999)
    setSkillIdle('b', 999)
    expect(stepSkillNudge(['a', 'b'], () => true, true, never, 0.1)).toBe(0)
  })

  it('a cast marks the skill used in the save, and the bar bounces the slot', () => {
    expect(usedTip('fireball')).toBe('cast:fireball')
    const z = src('src/game/modes/zoneMode.ts')
    expect(z).toMatch(/if \(def && e\.src === hero\.id\) markTip\(usedTip\(def\.id\)\)/)
    const bar = src('src/components/hud/SkillBar.vue')
    expect(bar).toMatch(/'is-nudge': hud\.skillNudge === s\.slot/)
    expect(bar).toMatch(/\.is-nudge\n {2}animation: slot-nudge 3s/)
  })
})

describe('9 · a skill pressed at nobody says why', () => {
  it('"No enemies nearby!" rises to the upper right of the hero, besides the sound and the shake', () => {
    const z = src('src/game/modes/zoneMode.ts')
    expect(z).toMatch(/if \(e\.why === 'target' && sim\.time - this\.noFoeSaidT > NO_FOE_SAY_S\)/)
    expect(z).toMatch(/key: 'hud\.noFoes', kind: 'status', to: 'right'/)
    const f = src('src/components/hud/FloatLayer.vue')
    expect(f).toMatch(/const dx = to === 'right' \? 64 :/)
  })
})

describe('10 · the herbs and the ores are painter targets, and the game prefers the painting', () => {
  it('every herb and every nugget has a drawing of its own colours, and a panel', () => {
    const ids = ICON_SETS.flatMap(s => s.cells.flatMap(c => (c ? [c.id] : [])))
    for (const p of PLANTS) {
      expect(ids).toContain(herbArtId(p.id))
      expect(plantSvg(p.id)).toContain(p.bloom)
      expect(BRAND_REFS[herbArtId(p.id)]).toBe(POUCH_REFS[herbArtId(p.id)])
    }
    expect(new Set(PLANTS.map(p => plantSvg(p.id))).size).toBe(PLANTS.length)
    for (const id of POUCH_IDS) {
      expect(ids).toContain(oreArtId(id))
      expect(BRAND_REFS[oreArtId(id)]).toBe(oreSvg(id))
    }
    expect(new Set(POUCH_IDS.map(id => oreSvg(id))).size).toBe(POUCH_IDS.length)
  })

  it('the bag shows the painted file when there is one, the drawing when not', () => {
    expect(src('src/components/art/PlantIcon.vue')).toMatch(/img\.plant-icon\(v-if="art"[^\n]*\n\s+span\.plant-icon\(v-else[^\n]*v-html="svg"\)/)
    expect(src('src/components/art/PlantIcon.vue')).toMatch(/ICON_ART\.get\(herbArtId\(props\.id\)\)/)
    expect(src('src/components/art/OreIcon.vue')).toMatch(/ICON_ART\.get\(oreArtId\(props\.id\)\)/)
  })
})

describe('11 · after the Goblin King: back to Mara first, and why the Woods', () => {
  it('the window says why, offers Mara first and the Woods second', () => {
    const m = src('src/components/modals/ArenaUnlockModal.vue')
    expect(m).toMatch(/p\.arena__why\(data-arena-why\) \{\{ t\('arenaUnlock\.why'\) \}\}/)
    const mara = m.indexOf("closeArenaUnlock('mara')")
    const woods = m.indexOf("closeArenaUnlock('woods')")
    expect(mara).toBeGreaterThan(0)
    expect(woods).toBeGreaterThan(mara)
    // The first way is the lit one.
    expect(m).toMatch(/FButton\(:label="t\('arenaUnlock\.mara'\)" type="success" size="md" icon="forward" place="sunford" attention/)
    expect(m).not.toMatch(/arenaUnlock\.woods'\)"[^\n]*attention/)
  })

  it('her window afterwards is the King call\'s own, with the Woods and no gifts', () => {
    const k = src('src/components/modals/KingCallModal.vue')
    expect(k).toMatch(/FModal\(v-if="woods"/)
    const woods = k.slice(k.indexOf('FModal(v-if="woods"'), k.indexOf('FModal(v-else'))
    expect(woods).toMatch(/answerWoodsCall\(true\)/)
    expect(woods).toMatch(/answerWoodsCall\(false\)/)
    expect(woods).not.toMatch(/gift/)
    expect(src('src/components/modals/GameModals.vue')).toMatch(/KingCallModal\(v-else-if="flow\.modal === 'woodsCall'" woods\)/)
  })
})

describe('the five new lines are in every language', () => {
  it('all 39 locales carry them, none left in English by oversight', { timeout: 240_000 }, async () => {
    const files = readdirSync('src/i18n/locales').filter(f => f.endsWith('.ts'))
    expect(files.length).toBe(39)
    const en = (await import('@/i18n/locales/en')).default as Record<string, Record<string, unknown>>
    const pick = (m: Record<string, Record<string, unknown>>): string[] => [m.hud!.noFoes, m.assault!.ready, m.arenaUnlock!.why, m.arenaUnlock!.mara, m.kingCall!.woods] as string[]
    expect(pick(en)).toEqual(['No enemies nearby!', 'Ready to defeat the Goblin King?', 'Mara will probably send me to the Whispering Woods next.', 'Return to Mara in Sunford', 'Set out for the Whispering Woods now?'])
    for (const f of files) {
      const m = (await import(`../../src/i18n/locales/${f.slice(0, -3)}.ts`)).default as Record<string, Record<string, unknown>>
      const got = pick(m)
      for (const [i, v] of got.entries()) {
        expect(typeof v, `${f} #${i}`).toBe('string')
        expect((v as string).length, `${f} #${i}`).toBeGreaterThan(3)
        if (f !== 'en.ts') expect(v, `${f} #${i}`).not.toBe(pick(en)[i])
      }
    }
  })
})

describe('what the browser showed on 2026-12-15', () => {
  const src = (q: string): string => readFileSync(resolve(__dirname, '../..', q), 'utf8').replace(/\r\n/g, '\n')
  it('on the train a shout stands beside the cart, on the screen, never over the hero or the rails ahead', () => {
    const b = src('src/components/hud/BossBarkLayer.vue')
    expect(b).toContain('if (on && underHud.active && underHud.aboard && zone.project(u.x - RIDE_SIDE_M, u.h + LIFT, u.z, side)) {')
    expect(b).toContain('const off = Math.max(30, p.x - side.x)')
    expect(b).toContain('Math.max(6, Math.min(window.innerHeight - h - 6, p.y - h / 2))')
  })
  it('the hop lesson grows its button where it always is, not in the middle of the picture', () => {
    const u = src('src/components/hud/UndercroftHud.vue')
    const stop = u.slice(u.indexOf('.under__hop.is-stop {'), u.indexOf('.under__hop-say {'))
    expect(stop).not.toContain("left: 50%")
    expect(stop).not.toContain("translateX(-50%)")
  })
  it('Mara walks up: the scene steps her, as the town leaves a summoned person alone', () => {
    const z = src('src/game/modes/zoneMode.ts')
    const step = z.slice(z.indexOf('private stepMaraCall(dt: number): void {'), z.indexOf('private landByMara('))
    expect(step).toContain("u.anim = walk(sim, u, dt) ? 'walk' : 'idle'")
  })
  it('the coach is quiet while he walks into the cave by himself', () => {
    const h = src('src/components/hud/GameHud.vue')
    expect(h).toContain("const walkIn = computed(() => flow.screen === 'zone' && assaultHud.active && assaultHud.phase === 'breach')")
    expect(h).toContain("&& !underTrain && !walkIn\")")
  })
  it("the siege's last steps and the time after it: the stick does not move him", () => {
    expect(src('src/game/sim/step.ts')).toContain("if (sim.assault && (sim.assault.phase === 'breach' || sim.assault.phase === 'done')) sim.hero.stickX = sim.hero.stickZ = 0")
  })
})
