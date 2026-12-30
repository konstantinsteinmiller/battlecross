import { readFileSync, readdirSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { SCREEN_CHUNKS, WINDOW_SCREEN } from '@/components/screens/chunks'
import { WINDOW_ART, npcArt, windowsOf } from '@/game/assets/npcNeeds'
import { PORTRAIT_ART, SKILL_ART } from '@/game/assets/overrides'
import { conversationOf } from '@/game/data/dialogs'
import { TOWNS, type NpcDef } from '@/game/data/zones'
import type { TalkWindow } from '@/game/dialog/types'

/** A table, a teacher's window, a mini-game: loaded as the hero walks up to who offers it, and only then. */
const everybody: NpcDef[] = Object.values(TOWNS).flatMap(t => t.npcs)
const GAMES: TalkWindow[] = ['memory', 'itemBattle', 'cups', 'whack', 'ring', 'arm']
const FILES: Record<string, string> = {
  shop: 'screens/trade/TradeScreen', trainer: 'screens/trade/TeachScreen', healer: 'screens/trade/HealerScreen', alchemy: 'screens/trade/AlchemyScreen',
  smithing: 'screens/trade/SmithScreen', sellOre: 'screens/trade/SellOreScreen', memory: 'modals/MemoryGame', itemBattle: 'modals/ItemBattle',
  cups: 'modals/CupsGame', whack: 'modals/WhackGame', ring: 'modals/RingTossGame', arm: 'modals/ArmWrestleGame'
}
const paintings = readdirSync('public/images/guild/ui').map(f => f.replace('.webp', ''))

describe('what a townsperson brings', () => {
  it('every mini-game and every table belongs to somebody in a town', () => {
    const offered = new Set(everybody.flatMap(n => windowsOf(n, conversationOf(n.id))))
    expect(Object.keys(WINDOW_SCREEN).filter(w => !offered.has(w as TalkWindow))).toEqual([])
  })
  it('a mini-game comes with nobody but who offers it', () => {
    for (const g of GAMES) {
      const by = everybody.filter(n => windowsOf(n, conversationOf(n.id)).includes(g))
      expect(by.length, g).toBeGreaterThan(0)
      expect(by.length, g).toBeLessThan(8)
    }
  })
  it.each(Object.keys(FILES))('%s: the list names every painting its window shows, and no other', (w) => {
    const src = readFileSync(`src/components/${FILES[w]}.vue`, 'utf8'), art = /\bart="([a-zA-Z]+)"/.exec(src)?.[1]
    const shown = new Set(paintings.filter(p => new RegExp(`['"\`]${p}['"\`]`).test(src)))
    if (art) shown.add(`bg-${art}`)
    if (w === 'arm') for (let i = 1; i <= 5; i++) shown.add(`arm-${i}`)
    // (The coin is on the HUD already.)
    shown.delete('coin')
    expect([...WINDOW_ART[w as TalkWindow] ?? []].sort()).toEqual([...shown].sort())
  })
  it('the person\'s portrait comes too, a teacher\'s with the class\'s skills', () => {
    const t = everybody.find(n => n.role === 'trainer' && n.cls === 'aegis')!
    // (The tests' list of files is a short one.)
    PORTRAIT_ART.set(t.look, 'face.webp')
    SKILL_ART.set('shieldSlam', 'slam.webp')
    const art = npcArt(t, windowsOf(t))
    expect(art).toContain('face.webp')
    expect(art).toContain('slam.webp')
  })
})

describe('nothing loads them earlier', () => {
  it('only the hero\'s own screens are ever queued', () => {
    const src = readFileSync('src/use/useLoadAhead.ts', 'utf8')
    const queued = [...src.matchAll(/queueScreens\((.*)\)\n/g)].flatMap(m => [...m[1]!.matchAll(/'([a-zA-Z]+)'/g)].map(q => q[1]!))
    const offered = new Set<string>(Object.values(WINDOW_SCREEN))
    expect(queued.length).toBeGreaterThan(4)
    expect(queued.filter(q => offered.has(q) || !(q in SCREEN_CHUNKS))).toEqual([])
  })
})

describe('the plates of a conversation', () => {
  it('every plate a topic can wear outside a decision is held as the hero walks up', () => {
    const talk = readFileSync('src/assets/css/guild/_talk.sass', 'utf8'), hold = readFileSync('src/game/assets/guildHold.ts', 'utf8')
    const worn = ['.choice', '.choice--story', '.choice--end', '.bubble__name'].map(c => new RegExp(`\\n  \\${c}\\n    \\+(?:plate|swap)\\('([a-z-]+)'`).exec(talk)?.[1]!.replace(/^btn-/, ''))
    expect(worn).toEqual(['blue', 'green', 'orange', 'blue'])
    for (const w of worn) expect(hold).toContain(`btn-${w}.webp`)
  })
})
