import { RigBuilder, ell, gradY, limb, mixHex, paintBy, sph, spike, tone, type Rig } from '../kit'
import { BONE_WHITE, glare, plate, shade } from './creatures'

/**
 * ─── The snakes without arms (#324) ─────────────────────────────────────────────────────────────
 *
 * The chimera's cut-off tail (a hooded viper) and the hydra's spawn (one body, two necks). They stand on the naga's hips, torso and
 * tail, so its animator moves them; a neck, a head and a jaw of their own strike (`snake.ts`). The drawn figure is what stands there
 * until the sculpt has loaded, with the same joints.
 */
export type SnakeVariant = 'viper' | 'hydraSpawn'

const LOOK: Record<SnakeVariant, { scale: string; belly: string; fin: string; eye: string }> = {
  viper: { scale: '#4f9e3c', belly: '#c9d08c', fin: '#c8692a', eye: '#ffc83a' },
  hydraSpawn: { scale: '#4a8a34', belly: '#b9c48c', fin: '#a03444', eye: '#ffc83a' }
}
/** Joints from the ground, as the sculpts have them. */
export const VIPER = { neck: [0, 0.78, -0.045], head: [0, 1.12, -0.01], jaw: [0, 1.1, 0.04] } as const
export const TWIN = { neck: [0.1, 0.72, -0.02], head: [0.205, 1.12, -0.01], jaw: [0.205, 1.1, 0.04] } as const

export const buildSnake = (variant: SnakeVariant): Rig => {
  const P = LOOK[variant], b = new RigBuilder()
  const skin = (g: Parameters<typeof paintBy>[0]) => paintBy(g, (_x, y, z) => z > 0.045 ? P.belly : tone(P.scale, 0.85 + 0.2 * Math.max(0, y)))
  b.bone('root', null, [0, 0, 0])
  b.bone('hips', 'root', [0, 0.42, 0])
  b.bone('torso', 'hips', [0, 0.02, 0])
  b.bone('tail1', 'hips', [0, -0.1, -0.1])
  b.bone('tail2', 'tail1', [0, -0.2, -0.3])
  b.bone('tail3', 'tail2', [0, -0.06, -0.34])
  b.painted('hips', skin(ell(0.165, 0.24, 0.16, 10, 7)), { p: [0, -0.16, 0] })
  b.painted('torso', skin(ell(0.15, 0.24, 0.13, 10, 7)), { p: [0, 0.18, -0.01] })
  b.painted('tail1', shade(ell(0.14, 0.13, 0.27, 9, 6), P.scale, 0.75, 1.1), { p: [0, -0.18, -0.16] })
  b.painted('tail2', shade(ell(0.11, 0.1, 0.25, 9, 6), P.scale, 0.75, 1.1), { p: [0, -0.02, -0.17] })
  b.painted('tail3', shade(limb(0.07, 0.02, 0.36, 7, 2), P.scale, 0.75, 1.1), { p: [0, 0.02, 0], r: [Math.PI / 2, 0, 0] })
  for (const [bone, y, z] of [['tail1', -0.08, -0.06], ['tail1', -0.09, -0.22], ['tail2', 0.05, -0.1], ['tail2', 0.03, -0.26]] as const) {
    b.part(bone, spike(0.03, 0.09, 4), P.fin, { p: [0, y, z], r: [-0.5, 0, 0] })
  }
  const head = (t: string, J: { neck: readonly number[]; head: readonly number[]; jaw: readonly number[] }, s: number): void => {
    const [nx, ny, nz] = J.neck as [number, number, number], [hx, hy, hz] = J.head as [number, number, number], [, jy, jz] = J.jaw as [number, number, number]
    b.bone('neck' + t, 'torso', [s * nx, ny - 0.44, nz])
    b.bone('head' + t, 'neck' + t, [s * (hx - nx), hy - ny, hz - nz])
    b.bone('jaw' + t, 'head' + t, [0, jy - hy, jz - hz])
    b.painted('neck' + t, skin(ell(0.1, 0.24, 0.1, 9, 6)), { p: [s * (hx - nx) * 0.5, (hy - ny) * 0.45, 0], r: [0, 0, -s * Math.atan2(hx - nx, hy - ny)] })
    b.painted('head' + t, shade(ell(0.135, 0.1, 0.15, 11, 7), P.scale, 0.75, 1.15), { p: [0, 0.055, 0.07] })
    b.painted('head' + t, shade(ell(0.092, 0.05, 0.11, 9, 5), P.scale, 0.8, 1.1), { p: [0, 0.03, 0.2] })
    b.part('jaw' + t, ell(0.09, 0.032, 0.14, 9, 5), P.belly, { p: [0, -0.02, 0.12] })
    b.mirror((q) => { b.part('head' + t, spike(0.013, 0.07, 4), BONE_WHITE, { p: [q * 0.05, -0.005, 0.27], r: [Math.PI, 0, 0], outline: false }) })
    glare(b, 'head' + t, 0.07, 0.085, 0.185, 0.036, P.eye, { brow: tone(P.scale, 0.75), tilt: 0.4 })
  }
  if (variant === 'viper') {
    head('', VIPER, 1)
    // The hood behind the head, and the lion's hair it was cut from round the tail.
    b.mirror((s) => {
      const hood = plate(([[0, 0.3], [0.17, 0.28], [0.27, 0.12], [0.2, -0.08], [0, -0.18]] as Array<[number, number]>).map(([x, y]) => [s * x, y] as [number, number]), 0.03)
      b.painted('neck', gradY(hood, tone(P.scale, 0.7), tone(P.scale, 1.15)), { p: [0, 0.12, -0.04], r: [-Math.PI / 2, 0, 0] })
      b.part('head', spike(0.028, 0.1, 5), '#5a4038', { p: [s * 0.1, 0.14, 0.03], r: [0, 0, -s * 0.3] })
    })
    b.painted('tail3', shade(sph(0.085, 8, 6), P.fin, 0.7, 1.15), { p: [0, 0.01, -0.12] })
  } else {
    head('R', TWIN, 1); head('L', TWIN, -1)
    for (const t of ['R', 'L']) {
      for (const [y, z, h, r] of [[0.15, 0.06, 0.2, -0.1], [0.14, -0.03, 0.17, -0.6], [0.06, -0.07, 0.13, -1.1]] as const) b.part('head' + t, spike(0.03, h, 4), P.fin, { p: [0, y, z], r: [r, 0, 0] })
      b.mirror((s) => { b.part('head' + t, spike(0.028, 0.12, 4), mixHex(P.fin, '#ffffff', 0.1), { p: [s * 0.125, 0.07, 0.01], r: [-0.4, 0, -s * 1.1] }) })
    }
  }
  return b.build({ height: 1.6 })
}
