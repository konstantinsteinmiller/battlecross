import { reactive } from 'vue'

/**
 * ─── The Hollows' cart run's HUD mirror ──────────────────────────────────────
 *
 * Written by the live scene (`hollowsRide.ts`): whether the Ride button shows (the hero stands by the waiting cart, no fight about
 * him). `active` is false outside a place with a cart run.
 */
export const rideHud = reactive({
  active: false,
  canRide: false
})

export const rideActions = {
  ride: (): void => {}
}
