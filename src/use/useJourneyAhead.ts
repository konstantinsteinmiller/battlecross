import { onUnmounted, watch } from 'vue'
import { flow } from '@/game/flow'
import { app } from '@/game/engine/app'
import { hud } from '@/game/state/hud'
import { ZoneMode } from '@/game/modes/zoneMode'
import { kingGoalDue } from '@/game/coach/goal'
import { makeReady, paintingsAhead, type Whereabouts } from '@/game/assets/journeyAhead'

const where = (): Whereabouts => {
  const sim = app.mode instanceof ZoneMode ? app.mode.sim : null
  return {
    modal: flow.modal, screen: flow.screen, node: flow.node, outcome: flow.results?.outcome ?? '',
    scene: !sim ? '' : sim.assault ? 'assault' : sim.chase ? 'chase' : sim.descent ? 'descent' : sim.under ? 'under' : sim.celebrate ? 'celebrate' : '',
    won: sim?.ended === 'victory', king: (flow.screen === 'town' || flow.screen === 'map') && kingGoalDue()
  }
}

/** How often the scene itself is asked (a level is won in the simulation, not in the interface). */
const LOOK_MS = 1000

/** The next journey's painting, fetched and decoded while the hero still stands where it begins (#325). Not under a loading screen. */
export const useJourneyAhead = (): void => {
  let last = ''
  const look = (): void => {
    if (flow.loading || flow.screen === 'boot') return
    const urls = paintingsAhead(where())
    const key = urls.join()
    if (key === last) return
    last = key
    void makeReady(urls)
  }
  watch(() => [flow.modal, flow.screen, flow.loading, hud.phase], look)
  const timer = window.setInterval(look, LOOK_MS)
  onUnmounted(() => window.clearInterval(timer))
}
