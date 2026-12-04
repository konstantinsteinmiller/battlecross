import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { animate } from '@/game/gfx/rigs/anim'
import { makeRigView } from '@/game/gfx/rigs'
import { driveAnim, labAnims, labCharacters, labLook, labUnit } from '@/game/gfx/rigs/labCatalogue'
import { LOOKS } from '@/game/gfx/rigs/looks'
import { ENEMIES, MINIONS } from '@/game/data/enemies'
import { TOWN_LOOP_NAMES } from '@/game/gfx/rigs/townClips'

/**
 * #266: the 3D lab lists every character the game draws and every animation each has, and plays each one with the game's own
 * animator. Every one of them must build and play without a throw, and the ones that move must move.
 */
const DT = 1 / 60
const build = (c: ReturnType<typeof labCharacters>[number]) => {
  const u = labUnit(c)
  const look = labLook(c)
  const v = look ? makeRigView(u, look) : makeRigView(u)
  return { u, v }
}

describe('the 3D lab (#266)', () => {
  const all = labCharacters()

  it('lists both heroes, every look, every enemy and boss and every minion, once each', () => {
    expect(all.filter(c => c.kind === 'hero').map(c => c.ref).sort()).toEqual(['f', 'm'])
    expect(all.filter(c => c.kind === 'look').length).toBe(Object.keys(LOOKS).length)
    expect(all.filter(c => c.kind === 'enemy').length).toBe(ENEMIES.length)
    expect(all.filter(c => c.group === 'Bosses').length).toBe(ENEMIES.filter(e => e.rank === 'boss').length)
    expect(all.filter(c => c.kind === 'minion').length).toBe(Object.keys(MINIONS).length)
    expect(new Set(all.map(c => c.id)).size).toBe(all.length)
    // Nettle Quickhand (#265) is there under her look.
    expect(all.some(c => c.id === 'look:sfShadow')).toBe(true)
  })

  it('every character plays every one of its animations through the game animator', () => {
    let played = 0
    for (const c of all) {
      const { u, v } = build(c)
      const anims = labAnims(c, v)
      expect(new Set(anims.map(a => a.id)).size, c.id).toBe(anims.length)
      for (const a of anims) {
        // Three moments of a round: the start, the middle, near the end.
        for (const k of [0, 0.45, 0.9]) {
          const t = a.period * k
          expect(() => { driveAnim(c, v, u, a, t); animate(v, u, 0, 0, 1 + t, DT) }, `${c.id} ${a.id}`).not.toThrow()
        }
        played++
      }
    }
    expect(played).toBeGreaterThan(all.length * 9)
  })

  it('a hero has every kind: moves, three-hit attacks, every cast clip, the reactions and every town loop', () => {
    const hero = all.find(c => c.id === 'hero-m')!
    const { v } = build(hero)
    const anims = labAnims(hero, v)
    const kinds = new Set(anims.map(a => a.kind))
    expect([...kinds].sort()).toEqual(['attack', 'cast', 'move', 'react', 'town'])
    expect(anims.filter(a => a.kind === 'attack').length).toBe(v.set.attacks.length)
    expect(anims.filter(a => a.kind === 'cast').length).toBeGreaterThan(15)
    expect(anims.filter(a => a.kind === 'town').length).toBe(TOWN_LOOP_NAMES.length)
    for (const id of ['react:hit', 'react:stun', 'react:knockdown', 'react:knockup', 'react:death', 'react:spawn', 'cast:roll']) {
      expect(anims.some(a => a.id === id), id).toBe(true)
    }
  })

  it('an attack plays the swing asked for (not the next one) and moves the body away from the stance', () => {
    const hero = all.find(c => c.id === 'hero-m')!
    const { u, v } = build(hero)
    const anims = labAnims(hero, v)
    const idle = anims.find(a => a.id === 'idle')!
    for (let i = 0; i < 30; i++) { driveAnim(hero, v, u, idle, i * DT); animate(v, u, 0, 0, i * DT, DT) }
    const stance = Float32Array.from(v.pose)
    for (const a of anims.filter(x => x.kind === 'attack')) {
      for (let t = 0; t <= 0.3; t += DT) { driveAnim(hero, v, u, a, t); animate(v, u, 0, 0, 1 + t, DT) }
      expect(v.clip, a.id).toBe(v.set.attacks[Number(a.id.split(':')[1])])
      const moved = v.pose.reduce((m, x, i) => Math.max(m, Math.abs(x - stance[i]!)), 0)
      expect(moved, a.id).toBeGreaterThan(0.2)
    }
  })

  it('the lab is a dev page: its route is registered only in dev, and its Tripo models are not in the build', () => {
    const router = readFileSync('src/router/index.ts', 'utf8')
    const dev = router.slice(router.indexOf('import.meta.env.DEV'), router.indexOf(': []'))
    expect(dev).toContain("path: '/3d-lab'")
    // The models are read by the lab alone (a glob of art-3d/, outside public/).
    expect(readFileSync('src/views/ThreeLab.vue', 'utf8')).toContain("import.meta.glob('/art-3d/tripo/*.glb'")
  })
})
