import { onUnmounted, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { SCREEN_CHUNKS, WINDOW_SCREEN, queueScreens, type ScreenChunk } from '@/components/screens/chunks'
import { AHEAD, BOSS_NEAR_M, GROWN, LEAVING, NPC_FAR_M, NPC_NEAR_M, bossSongDue, stageOf, type Progress, type Stage } from '@/game/assets/loadPlan'
import { npcArt, windowsOf } from '@/game/assets/npcNeeds'
import { mapImages, prefetchLikely, queueEarlyArt, warmCampCards, warmImage } from '@/game/assets/preload'
import { bossSoundsOf, UNDERCROFT_SOUNDS } from '@/game/audio/bossSounds'
import { warmBossSong, warmMusicFiles } from '@/game/audio/music'
import { allSounds, startSounds } from '@/game/audio/sfxNeeds'
import { loadBossSfx, loadSfx } from '@/game/audio/synth'
import { preloadDecisionVoices, preloadLaterVoices, preloadPersonVoices } from '@/game/audio/voicePreload'
import { ENEMY_BY_ID } from '@/game/data/enemies'
import { decisionQuestOf } from '@/game/data/quests'
import { app } from '@/game/engine/app'
import { afterFigures, figuresAwaited } from '@/game/assets/figureGate'
import { flow, npcById } from '@/game/flow'
import { loadTownView } from '@/game/gfx/townLoader'
import { ZoneMode } from '@/game/modes/zoneMode'
import { loadTownSim } from '@/game/sim/townSimLoader'
import { conversationOf } from '@/game/talk'
import { loadTalk } from '@/game/talkLoader'
import { profile } from '@/game/state/profile'
import { idleStopped, idleTask, trackLoad } from '@/utils/idleQueue'
import { GUILD_UI } from './guildUi'

/** How often the scene is asked: at a run the hero is 2 to 3 m further on. */
const LOOK_MS = 400
/** A place is left alone for this long after it has come up: its first frames are the dearest. */
const SETTLE_MS = 2000

/** The world map, code and pictures: a retreat or a lost fight leads there. (A won place fetches it with the victory, `zoneMode.ts`.) */
export const loadMapAhead = (): void => { void trackLoad(Promise.all([SCREEN_CHUNKS.worldMap(), ...mapImages().map(warmImage)])).catch(() => { /* the map asks again */ }) }

/**
 * What later moments need, fetched as they near (`game/assets/loadPlan.ts`): by how far the hero has come in the place, whom he walks up
 * to and which boss is near. Nothing under a loading screen, in the film or at the start screen (`idleStopped`).
 */
export const useLoadAhead = (): void => {
  const { locale } = useI18n({ useScope: 'global' })
  let place: ZoneMode | null = null
  let since = 0
  let stage: Stage | -1 = -1
  let song = false
  /** The fight with the place's last boss has begun: his camp has woken. (Not his plate: the Bandit Chief has none.) */
  let faced = false
  const met = new Set<string>()
  const heard = new Set<string>()
  const got = new Set<ScreenChunk>()
  const load = (p: Promise<unknown>): void => { void trackLoad(p).catch(() => { /* whoever needs it asks again */ }) }
  const chunk = (name: ScreenChunk): void => { if (!got.has(name)) { got.add(name); load(SCREEN_CHUNKS[name]().catch((e) => { got.delete(name); throw e })) } }

  /** Someone the hero walks up to: their portrait, first words, and the code and pictures of every window they can open. */
  const meet = async (id: string): Promise<void> => {
    chunk('dialog')
    if (GUILD_UI) load(import('@/game/assets/guildHold').then(m => m.holdTalkArt()))
    await loadTalk()
    const npc = npcById(id)
    if (!npc) return
    // The words come before the wares: on a slow line the windows' pictures would hold up the greeting.
    load(Promise.all(npcArt(npc, []).map(warmImage)))
    // (A teacher out in a field gives a lesson and has no conversation there.)
    if (flow.screen === 'town' || npc.role !== 'trainer') await preloadPersonVoices(id, locale.value, () => !!flow.talk || !met.has(id))
    const windows = windowsOf(npc, conversationOf(id))
    for (const w of windows) { const s = WINDOW_SCREEN[w]; if (s) chunk(s) }
    load(Promise.all(npcArt(npc, windows).map(warmImage)))
  }

  /** Whoever the place's story ends with speaks as the fight is over: the first words of that decision. */
  const decision = (m: ZoneMode): void => {
    const quest = decisionQuestOf(flow.node)
    if (quest && !profile.quests.done[quest]) load(loadTalk().then(() => preloadDecisionVoices(quest, locale.value, () => !!flow.talk || app.mode !== m)))
  }

  const reach = (m: ZoneMode, to: Stage, p: Progress): void => {
    if (to >= GROWN && stage < GROWN) {
      prefetchLikely(m.setup.zone ?? m.setup.town ?? 'arena', new Set(m.sim.units.filter(u => u.team === 1).map(u => u.kind)), 0)
      queueEarlyArt()
      queueScreens(p.town ? ['dialog', 'heroBook', 'worldMap', 'overheard'] : ['heroBook'])
      // (Everybody's figures go before sounds and songs, `game/assets/figureGate.ts`.)
      void afterFigures('all').then(() => {
        if (app.mode !== m) return
        load(preloadLaterVoices(flow.node, locale.value))
        warmMusicFiles()
      })
      // (The other schools' sounds: the first level's foes strike and shoot, nobody in it casts them yet.)
      if (!p.first && !p.town) load(loadSfx(allSounds()))
    }
    if (to >= AHEAD && stage < AHEAD && !p.town) {
      if (m.sim.camp) warmCampCards()
      load(m.fetchCast())
      if (p.first) void afterFigures('all').then(() => load(loadSfx(allSounds())))
      queueScreens(['dialog', 'worldMap'])
      idleTask('talk', loadTalk, 12.5)
      // (The first level leads down into the caves; a town comes after them.)
      if (!p.first) { idleTask('town-sim', loadTownSim, 13.4); idleTask('town-view', loadTownView, 13.5) }
    }
    // (Asked again once it is won: what the fight changed may have changed the words.)
    if (to >= LEAVING && stage < LEAVING && !p.town) decision(m)
    stage = to
  }

  const look = (): void => {
    const m = app.mode instanceof ZoneMode ? app.mode : null
    if (!m || idleStopped() || (flow.screen !== 'zone' && flow.screen !== 'town')) { if (!m) place = null; return }
    if (m !== place) { place = m; since = performance.now(); stage = -1; met.clear(); song = false; faced = false }
    // The first level's own figures have the line to themselves as he lands.
    if (figuresAwaited('level')) return
    const sim = m.sim, h = sim.hero.unit
    // Whom he walks up to, and which fight is near: at once, however slow the frames are.
    let boss = Infinity
    const near = new Set<string>()
    for (const u of sim.units) {
      const d = Math.hypot(u.x - h.x, u.z - h.z)
      if (u.rank === 'npc') {
        // (Left behind, they are met anew: what they would say may have changed.)
        if (u.npc && d < NPC_NEAR_M && !met.has(u.npc)) { met.add(u.npc); load(meet(u.npc)) }
        else if (u.npc && d > NPC_FAR_M) met.delete(u.npc)
        continue
      }
      if (!u.alive || u.team !== 1) continue
      if (!faced && u.awake && sim.groupById(u.group)?.finale) { faced = true; decision(m) }
      if (u.rank === 'boss') boss = Math.min(boss, d)
      if (d < BOSS_NEAR_M && !heard.has(u.kind)) near.add(u.kind)
    }
    for (const k of near) { heard.add(k); load(loadBossSfx(bossSoundsOf(k, ENEMY_BY_ID[k]?.script))) }
    if (sim.under && !heard.has('under')) { heard.add('under'); load(loadBossSfx(UNDERCROFT_SOUNDS)) }
    const p: Progress = { town: m.setup.kind === 'town', first: m.setup.kind === 'zone' && !!m.setup.tutorial, done: sim.groupsDone, total: m.setup.kind === 'zone' ? sim.groups.length : 0, won: sim.ended === 'victory' }
    if (bossSongDue(boss, p) && !song) { song = true; load(warmBossSong()) }
    if (performance.now() - since < SETTLE_MS) return
    const to = stageOf(p)
    if (to > stage) reach(m, to, p)
  }
  const timer = window.setInterval(look, LOOK_MS)
  // A skill he has just taken casts with its own sound.
  const skills = watch(() => profile.hero.active.join(), () => load(loadSfx(startSounds(profile.hero.active))))
  // The pause menu leads to the options, the result screen to the map.
  const stop = watch(() => flow.modal, (w) => { if (w === 'pause') chunk('options'); else if (w === 'results') loadMapAhead() })
  onUnmounted(() => { window.clearInterval(timer); stop(); skills() })
}
