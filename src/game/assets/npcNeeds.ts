import type { ConversationDef, TalkWindow } from '../dialog/types'
import type { NpcDef } from '../data/zones'
import { skillsOf } from '../data/skills'
import { ICON_ART, PORTRAIT_ART, SKILL_ART, UI_ART } from './overrides'

/**
 * ─── What a townsperson has to offer, fetched as the hero walks up (2026-12-30) ─
 *
 * A trader's table, a teacher's window, a mini-game: their code and paintings are nobody's business until he nears the one who
 * offers them (`use/useLoadAhead.ts`, `loadPlan.ts` NPC_NEAR_M). `tests/ui/npcNeeds.test.ts` holds the lists to what the windows show.
 */

/** The paintings (`UI_ART`) each window shows. */
export const WINDOW_ART: Readonly<Partial<Record<TalkWindow, readonly string[]>>> = {
  shop: ['bg-trade'],
  trainer: ['bg-skills'],
  healer: ['bg-trade'],
  alchemy: ['bg-alchemy'],
  smithing: ['bg-forge', 'forge-anvil', 'smith-hammer', 'gauge-smith', 'whack-star'],
  sellOre: ['bg-ore'],
  memory: ['memory-table', 'gauge-sand', 'card-back', 'card-face'],
  itemBattle: ['battle-table'],
  cups: ['cups-counter', 'cups-gem', 'gauge-sand', 'cup'],
  whack: ['whack-yard', 'cup', 'whack-imp', 'whack-imp-hit', 'whack-gold', 'whack-gold-hit', 'whack-mallet', 'whack-star'],
  ring: ['ring-stall', 'ring-plate', 'ring-head', 'ring-head-hit', 'ring-back', 'ring-front', 'ring-arrow', 'gauge-power'],
  arm: ['arm-1', 'arm-2', 'arm-3', 'arm-4', 'arm-5']
}

const ROLE_WINDOW: Readonly<Partial<Record<NpcDef['role'], TalkWindow>>> = { shop: 'shop', trainer: 'trainer', healer: 'healer', alchemist: 'alchemy' }

/** Every window this person can open: their trade's, their game's, and those their conversation leads to. */
export const windowsOf = (npc: Pick<NpcDef, 'role' | 'game'>, conv?: ConversationDef): TalkWindow[] => {
  const out = new Set<TalkWindow>()
  const own = ROLE_WINDOW[npc.role]
  if (own) out.add(own)
  if (npc.role === 'gambler') out.add(npc.game && npc.game !== 'items' ? npc.game : 'itemBattle')
  const walk = (v: unknown): void => {
    if (Array.isArray(v)) { v.forEach(walk); return }
    if (!v || typeof v !== 'object') return
    const o = v as Record<string, unknown>
    if (o.t === 'open' && typeof o.window === 'string') out.add(o.window as TalkWindow)
    for (const k in o) walk(o[k])
  }
  walk(conv)
  return [...out]
}

/** The pictures of the person and of their windows. */
export const npcArt = (npc: Pick<NpcDef, 'look' | 'cls'>, windows: readonly TalkWindow[]): string[] => {
  const out = [PORTRAIT_ART.get(npc.look), ...windows.flatMap(w => (WINDOW_ART[w] ?? []).map(n => UI_ART.get(n)))]
  if (npc.cls && windows.includes('trainer')) out.push(ICON_ART.get(`class-${npc.cls}`), ...skillsOf(npc.cls).map(s => SKILL_ART.get(s.id)))
  return [...new Set(out.filter((u): u is string => !!u))]
}
