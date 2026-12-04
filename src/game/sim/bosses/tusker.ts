import { hasLineOfSight, isSolidAt, nearestOpen } from '../grid'
import { dealDamage, knockback } from '../combat'
import { spawnEnemy } from '../spawn'
import type { Sim } from '../world'
import type { Unit } from '../types'
import type { BossScript } from './index'
import { startStampede } from '../rebels'
import { givePotion } from '../interact'
import { bark, bossTeleLive, daze, exitField, move, other, raiseProps, raisePropToward, shatterWallAt, warn, windCharge, type ChargeOpts } from './kit'

/**
 * ─── The Goblin King on Tusker (Goldfield Hollows) ──────────────────────────
 *
 *   100–50 %  mounted: Tusker paws the ground, the lane to the wall shows for
 *             1.2 s, then he charges. Caught: the hero is carried to the wall
 *             and pinned there, stunned 2 s. Missed: he rams the rock and
 *             stands dazed 3.5 s, hurt half again as much. The King on his
 *             back throws bombs (the def's barrage); at 75 % he blows his war
 *             horn and two goblins come running.
 *   50 %      the King leaps off (a shockwave where he lands); Tusker turns
 *             and runs off down the way in, gone.
 *   the King  on foot, a fresh health bar: three dashes along three lanes,
 *             then panting (dazed 1.5 s); his club spin and his bomb ring
 *             (the def's abilities). At half of his own health Tusker comes
 *             charging back in once, then leaves for good.
 */

/** The rotten pillars (#EXT-4): how many stand, a share of the King's health the roof takes off him, and how long Tusker is stunned in the rubble. */
const PILLARS = 3
const CRUSH = 0.1
const BEAM_DAZE = 5

/**
 * The King's throne (#270): a wagon seat on a heap of stolen gold under a boar's skull, standing behind the boar's home (the side
 * away from the way in), 3.5-6 m out. Tusker's charge smashes it like a pillar (no roof falls); the King howls, and the boar
 * stands in the splinters a little longer than against rock.
 */
const THRONE_DAZE = 4.5
/** How near (m) the hero comes to it before its lore is told (once, while no boss is awake). */
export const THRONE_LORE_REACH = 6

/** Tusker rams a rotten pillar: it breaks, the roof drops rock on the King, and the freed gnomes charge in. Plain rock only dazes him. */
const GORE: ChargeOpts = {
  speed: 11, max: 20, dmg: 1.2, pinDmg: 2.6, pinStun: 2, daze: 3.5, carry: true,
  // The recorded sounds (#249): the paw, the run, the pin on the wall, the ram into rock, a pillar coming down, the throne smashed.
  sfx: { wind: 'tuskerPaw', run: 'tuskerCharge', pin: 'tuskerGore', daze: 'tuskerDaze', prop: { beam: 'pillarFall', throne: 'wagonSmash' } },
  wallDaze: (sim, x, z, u) => {
    const hit = shatterWallAt(sim, x, z)
    if (hit === 'throne') {
      // The King's throne in splinters and coins (#270).
      if (sim.throne) sim.throne.broken = true
      sim.emit({ t: 'fx', id: 'burst:rock', x, z, r: 2.4, color: '#6a4a2e', sfx: '-' })
      sim.emit({ t: 'fx', id: 'burst:rock', x, z, r: 1.6, color: '#ffd84a', sfx: '-' })
      sim.emit({ t: 'tusker', id: 'throne', x, z })
      bark(sim, u, 'goblinKing', 'throne')
      return THRONE_DAZE
    }
    if (hit !== 'beam') return 3.5
    // (the ram's own blow carries the pillar's sound)
    sim.emit({ t: 'fx', id: 'burst:rock', x, z, r: 2.6, color: '#8a6a4a', sfx: '-' })
    sim.emit({ t: 'fx', id: 'quake', x, z, r: 3, color: '#8a6a4a', sfx: '-' })
    sim.emit({ t: 'tusker', id: 'crash', x, z })
    const victim = sim.units.find(q => q.alive && q.boss && Math.hypot(q.x - x, q.z - z) < 4.5)
    if (victim) {
      dealDamage(sim, null, victim, victim.s.maxHp * CRUSH, { type: 'true', canCrit: false, echo: true })
      startStampede(sim, 'second', victim)
    }
    return BEAM_DAZE
  }
}
/**
 * His first charge waits for the hero to come in (#playtest-weakspots round 2): he used to charge the moment he saw the hero
 * from his full sight (14 m), and mostly ran into the doorway before the player had arrived. The first one now needs the hero
 * within three quarters of that, and runs three quarters as far.
 */
export const FIRST_CHARGE_RANGE = 14 * 0.75
const FIRST_GORE: ChargeOpts = { ...GORE, max: GORE.max * 0.75 }
const DASH: ChargeOpts = { speed: 15, max: 6.5, dmg: 1.3, pinDmg: 0, pinStun: 0, daze: 0, carry: false, sfx: { run: 'kingDash' } }
const out2: [number, number] = [0, 0]

/** A spot `d` metres from (x, z) away from the hero, on open ground. */
const awayFromHero = (sim: Sim, x: number, z: number, d: number): [number, number] => {
  const h = sim.hero.unit
  const a = Math.atan2(x - h.x, z - h.z)
  for (let k = 0; k < 8; k++) {
    const aa = a + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.5
    const px = x + Math.sin(aa) * d
    const pz = z + Math.cos(aa) * d
    if (!isSolidAt(sim.grid, px, pz)) return [px, pz]
  }
  return nearestOpen(sim.grid, x, z, out2, 3) ? [out2[0], out2[1]] : [x, z]
}

/** Every step while the throne stands in the hall: its lore, once, the first time the hero comes near it with no boss awake. */
export const stepThrone = (sim: Sim): void => {
  const t = sim.throne
  const h = sim.hero.unit
  if (!t || t.told || !h.alive || Math.hypot(h.x - t.x, h.z - t.z) > THRONE_LORE_REACH) return
  if (sim.units.some(q => q.alive && q.awake && q.rank === 'boss' && q.team === 1)) return
  t.told = true
  sim.emit({ t: 'tusker', id: t.broken ? 'ruin' : 'lore', x: t.x, z: t.z })
}

const tusker: BossScript = {
  phases: [0.5],
  // Three rotten pillars hold up the roof round the boar's home: lure his charge into one.
  arena(sim, u) {
    // His throne first (#270), behind the boar's home as the hero comes in: then the pillars round it.
    const h = sim.hero.unit
    const at = raisePropToward(sim, u, 'throne', Math.atan2(u.homeX - h.x, u.homeZ - h.z), 3.5, 6)
    sim.throne = at ? { x: at.x, z: at.z, broken: false } : null
    raiseProps(sim, u, 'beam', PILLARS, 4.5, 8)
  },
  // The King's first worry is the boar, not the hero; and when Tusker rams the wall he asks if he is all right.
  tick(sim, u) {
    if (u.boss!.mode === 'dazed') bark(sim, u, 'goblinKing', 'dazed')
  },
  think(sim, u, tgt) {
    const b = u.boss!
    const d = Math.hypot(tgt.x - u.x, tgt.z - u.z)
    bark(sim, u, 'goblinKing', 'intro')
    // The freed gnomes (#205) storm him as the fight begins.
    if (!b.marks.includes('stampede')) { b.marks.push('stampede'); startStampede(sim, 'first', u) }
    // The war horn, once.
    if (!b.marks.includes('horn') && u.hp <= u.s.maxHp * 0.75) {
      b.marks.push('horn')
      move(sim, u, 'enrage', 0.9, 0.4, tgt)
      bark(sim, u, 'goblinKing', 'horn')
      return true
    }
    const first = !b.marks.includes('gored')
    if (b.next <= 0 && d >= 3.2 && (!first || d <= FIRST_CHARGE_RANGE) && !bossTeleLive(sim, u) && hasLineOfSight(sim.grid, u.x, u.z, tgt.x, tgt.z)) {
      b.next = 7 + sim.rng() * 2.5
      if (first) b.marks.push('gored')
      windCharge(sim, u, tgt, 1.2, first ? FIRST_GORE : GORE)
      // The first time: the toast that shows the way to hurt him (the pillars stand in the hall).
      if (!b.marks.includes('beamsHint')) { b.marks.push('beamsHint'); sim.emit({ t: 'tusker', id: 'beams', x: u.x, z: u.z }) }
      bark(sim, u, 'goblinKing', 'charge')
      return true
    }
    return false
  },
  land(sim, u, act) {
    if (act.id === 'enrage') {
      // The horn: its blast is the sound of the moment the goblins come running.
      sim.emit({ t: 'fx', id: 'roar', x: u.x, z: u.z, r: 7, color: '#c9a24a', sfx: 'warHorn' })
      for (let i = 0; i < 2; i++) {
        const [x, z] = awayFromHero(sim, u.x, u.z, 4 + i)
        const m = spawnEnemy(sim, i === 1 ? 'goblinSlinger' : 'goblin', x, z, u.group, u)
        if (m) sim.emit({ t: 'fx', id: 'summon', x: m.x, z: m.z, color: '#c9a24a' })
      }
    }
  },
  onPhase(sim, u, phase) {
    if (phase !== 2) return
    const b = u.boss!
    b.marks.push('dismounted')
    // A potion rolls off the boar's saddlebag (#playtest-weakspots round 2 #3: the potions were all gone by the King on foot).
    givePotion(sim, sim.hero.unit.x, sim.hero.unit.z)
    // The King leaps off beside his boar, and lands with a shockwave.
    const [x, z] = awayFromHero(sim, u.x, u.z, 1.8)
    const king = spawnEnemy(sim, 'goblinKing', x, z, u.group, null)
    if (king) {
      king.awake = true
      king.targetId = sim.hero.unit.id
      king.aiT = 1.2
      sim.emit({ t: 'fx', id: 'slam', x, z, r: 3, color: '#58c23f', sfx: 'kingLeap' })
      for (const t of sim.inCircle(other(king), x, z, 3, [])) knockback(t, x, z, 6)
      sim.emit({ t: 'bossPhase', unit: king.id, phase: 1 })
      bark(sim, king, 'goblinKing', 'dismount')
      // And five of them run at him once more as he leaps (#205).
      startStampede(sim, 'second', king)
    }
    // Tusker turns and runs off.
    exitField(sim, u)
  }
}

const kingAfoot: BossScript = {
  phases: [0.5],
  think(sim, u, tgt) {
    const b = u.boss!
    const d = Math.hypot(tgt.x - u.x, tgt.z - u.z)
    // A run of three dashes, then he stands panting.
    if (b.n > 0 && !bossTeleLive(sim, u)) {
      b.n--
      windCharge(sim, u, tgt, 0.8, DASH)
      if (b.n === 0) b.marks.push('pant')
      return true
    }
    if (b.marks.includes('pant')) {
      b.marks.splice(b.marks.indexOf('pant'), 1)
      daze(sim, u, 1.5, 0.3)
      return true
    }
    if (b.next <= 0 && d >= 2.5 && d < 11 && !bossTeleLive(sim, u) && hasLineOfSight(sim.grid, u.x, u.z, tgt.x, tgt.z)) {
      b.next = 9 + sim.rng() * 3
      b.n = 2
      windCharge(sim, u, tgt, 0.8, DASH)
      return true
    }
    return false
  },
  onPhase(sim, u, phase) {
    if (phase !== 2) return
    // Tusker comes back for one charge.
    const [x, z] = awayFromHero(sim, u.x, u.z, 7)
    const boar = spawnEnemy(sim, 'tuskerCameo', x, z, u.group, u)
    if (boar) {
      boar.awake = true
      boar.targetId = sim.hero.unit.id
      // (the phase change's own roar is the sound of this)
      sim.emit({ t: 'fx', id: 'roar', x, z, r: 4, color: '#8a5a3a', sfx: '-' })
      bark(sim, u, 'goblinKing', 'return')
    }
  }
}

const tuskerCameo: BossScript = {
  phases: [],
  think(sim, u, tgt) {
    const b = u.boss!
    if (b.marks.includes('charged')) {
      exitField(sim, u)
      return true
    }
    // He waits for the King's lane to land first: one warning at a time (#playtest-weakspots #2).
    if (bossTeleLive(sim, u)) { u.anim = 'idle'; return true }
    b.marks.push('charged')
    windCharge(sim, u, tgt, 1.2, { ...GORE, daze: 0, wallDaze: undefined })
    warn(sim, u, { shape: 'circle', x: u.x, z: u.z, r: 1.6, w: 0, a: 0, dur: 1.2 })
    return true
  }
}

export const TUSKER_SCRIPTS: Record<string, BossScript> = { tusker, kingAfoot, tuskerCameo }

/** For tests: the charge settings. */
export const TUSKER_TUNING = { GORE, FIRST_GORE, DASH, FIRST_CHARGE_RANGE }
