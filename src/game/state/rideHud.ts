import { reactive } from 'vue'

/**
 * ─── The Hollows' cart run's HUD mirror ──────────────────────────────────────
 *
 * Written by the live scene (`hollowsRide.ts`): whether the Ride button shows (the hero stands by the waiting cart, at either end, no
 * fight about him), whether he rides, and the dynamite crate's moment on the first run up: `warn` 'ahead' (the line and the Jump
 * button come up), 'jump' (it is in sight, the world at half speed), and `braced` once the jump is pressed. `active` is false outside a
 * place with a cart run.
 */
export const rideHud = reactive({
  active: false,
  canRide: false,
  riding: false,
  warn: '' as '' | 'ahead' | 'jump',
  braced: false
})

export const rideActions = {
  ride: (): void => {},
  jump: (): void => {}
}
