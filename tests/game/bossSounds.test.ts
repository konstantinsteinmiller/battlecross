import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { Sim } from '@/game/sim/world'
import { createHero } from '@/game/sim/hero'
import { spawnEnemy } from '@/game/sim/spawn'
import { stepSim } from '@/game/sim/step'
import { generateArena } from '@/game/sim/zoneGen'
import { applyPlan } from '@/game/sim/director'
import { startAttrs } from '@/game/data/attributes'
import { laneLength } from '@/game/sim/bosses/kit'
import type { SimEvent } from '@/game/sim/types'
import { BOSS_ABILITY_SFX, BOSS_SWING_SFX, QUIET, bossPhaseSfx } from '@/game/audio/bossSounds'

/**
 * The boss attacks' recorded sounds (roadmap #249): every picked file installed in `public/audio/boss-sfx` is asked for by some
 * fight, and every sound a fight asks for has its file (a typo in an id would play nothing and say nothing).
 */

const ROOT = join(__dirname, '..', '..')
const files = readdirSync(join(ROOT, 'public', 'audio', 'boss-sfx')).filter(f => f.endsWith('.ogg')).map(f => f.slice(0, -4))

/** Every attack sound id the fights name: `sfx: 'id'`, a `bossSfx` event's `id`, the lookup tables and the phase roars. */
const asked = (): Set<string> => {
  const ids = new Set<string>()
  const dir = join(ROOT, 'src', 'game', 'sim', 'bosses')
  for (const f of readdirSync(dir).filter(n => n.endsWith('.ts'))) {
    const src = readFileSync(join(dir, f), 'utf8')
    // Every quoted id on a line that carries an `sfx:` (a plain one, a choice of two, a table of a charge's sounds).
    for (const m of src.matchAll(/sfx: (.*)/g)) for (const k of m[1]!.matchAll(/'([A-Za-z]+)'/g)) ids.add(k[1]!)
    // A scripted move's last argument is its cast sound: `move(sim, u, 'enrage', 1, 0.5, null, u.x, u.z, 1, 'blindRage')`.
    for (const m of src.matchAll(/move\([^)]*, 1, '([A-Za-z]+)'\)/g)) ids.add(m[1]!)
    for (const m of src.matchAll(/t: 'bossSfx', id: '([A-Za-z]+)'/g)) ids.add(m[1]!)
  }
  for (const v of [...Object.values(BOSS_ABILITY_SFX), ...Object.values(BOSS_SWING_SFX)]) ids.add(v)
  for (const s of ['tusker', 'kingAfoot', 'boreMole', 'skyfire', 'hellgate', 'shatterlake', 'chimera', 'centaur', 'cyclops', 'sphinx', 'leviathan', 'hydra', 'elderDragon', 'grove', 'brood']) for (const p of [2, 3, 4]) ids.add(bossPhaseSfx(s, p))
  ids.delete(QUIET)
  ids.delete('')
  return ids
}

describe('boss attack sounds', () => {
  it('has picked files installed', () => expect(files.length).toBeGreaterThan(0))
  it('every installed file is played by a fight', () => {
    const want = asked()
    expect(files.filter(id => !want.has(id))).toEqual([])
  })
  it('every sound a fight asks for has its file', () => {
    expect([...asked()].filter(id => !files.includes(id))).toEqual([])
  })
})

describe('a charge marks its sounds on the events', () => {
  it('Tusker: the paw at the wind-up, the run, and the ram into plain rock', () => {
    const plan = generateArena(7)
    const sim = new Sim({ seed: 7, w: plan.w, h: plan.h, level: 5, difficulty: 1, mode: 'zone', zone: 'hollows' })
    applyPlan(sim, plan)
    createHero(sim, {
      build: { level: 5, attrs: startAttrs(), equipped: { main: null, off: null, body: null, trinket1: null, trinket2: null }, passives: [] },
      skills: [], x: plan.start.x, z: plan.start.z, xpInto: 0, potions: 0
    })
    const h = sim.hero.unit
    h.s.maxHp = h.hp = 1e6
    let ax = 0
    let az = 1
    for (let k = 0; k < 24; k++) {
      const a = (k / 24) * Math.PI * 2
      const len = laneLength(sim, h.x, h.z, Math.sin(a), Math.cos(a), 40)
      if (len > 8 && len < 30) { ax = Math.sin(a); az = Math.cos(a); h.x += ax * (len - 7); h.z += az * (len - 7); h.px = h.x; h.pz = h.z; break }
    }
    const t = spawnEnemy(sim, 'tusker', h.x - ax * 6, h.z - az * 6)!
    t.awake = true
    t.targetId = h.id
    t.boss!.next = 0
    t.aiT = 0
    for (let i = 0; i < t.cds.length; i++) t.cds[i] = 99
    const seen: SimEvent[] = []
    let stepped = false
    for (let time = 0; time < 8 && t.boss!.mode !== 'dazed'; time += 1 / 30) {
      stepSim(sim, plan, 1 / 30)
      seen.push(...sim.events)
      sim.events.length = 0
      // Out of the lane during the wind-up: the run misses and rams the rock.
      if (!stepped && t.action?.id === 'charge') { stepped = true; h.x += Math.cos(t.action.a) * 4; h.z -= Math.sin(t.action.a) * 4; h.px = h.x; h.pz = h.z }
    }
    expect(seen.some(e => e.t === 'cast' && e.sfx === 'tuskerPaw')).toBe(true)
    expect(seen.some(e => e.t === 'fx' && e.id === 'dash' && e.sfx === 'tuskerCharge')).toBe(true)
    expect(seen.some(e => e.t === 'fx' && e.id === 'quake' && e.sfx === 'tuskerDaze')).toBe(true)
  })
})
