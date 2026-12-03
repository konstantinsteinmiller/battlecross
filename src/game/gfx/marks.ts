import type { BufferGeometry } from 'three'
import { ell, paint, rbox, rcone, xform } from './kit'

/**
 * ─── The signs the road and the cove share (#254) ────────────────────────────
 *
 * Painted marks that tie the first level's road, its camp and the Undercroft into one story, wordless:
 *
 *   • the raiders' RED HAND, daubed on their posts, the palisade and their crates in the cove;
 *   • SUNFORD'S SUN, on the caravan guards' chests, its grain sacks, its pennants and its cloaks;
 *   • the SMITH'S ANVIL, branded on the crates in the cove's stash and on the winch at its exit;
 *   • the CROWNED GOBLIN FACE, scrawled in red over a signpost's board (the Goblin King, before his poster).
 *
 * Each is built facing +Z in the XY plane round the origin, `s` metres across, a few centimetres thick and rounded (never a flat
 * plane): the caller turns it onto its surface and sets it a centimetre or two proud of it, so it is never coplanar with it.
 */

type V3 = [number, number, number]
const P = (g: BufferGeometry, hex: string, p?: V3, r?: V3, s?: number | V3): BufferGeometry => xform(paint(g, hex), p, r, s ?? 1)

/** The raiders' mark: a red hand-print, fingers up, the thumb out to the left. */
export const handPrint = (s: number, hex = '#b3211c'): BufferGeometry[] => {
  const k = s / 0.62
  const out: BufferGeometry[] = [P(ell(0.2 * k, 0.21 * k, 0.012, 10, 4), hex, [0, -0.1 * k, 0])]
  const fingers: Array<[number, number, number]> = [[-0.13, 0.2, 0.1], [-0.045, 0.23, 0.03], [0.045, 0.22, -0.03], [0.13, 0.18, -0.12]]
  fingers.forEach(([x, l, a], q) => out.push(P(rbox(0.075 * k, l * k, 0.022, 0.5, 6, 4), hex, [x * k, (0.08 + l / 2) * k, 0.004 * (q % 2)], [0, 0, a])))
  out.push(P(rbox(0.075 * k, 0.17 * k, 0.022, 0.5, 6, 4), hex, [-0.21 * k, -0.06 * k, 0.003], [0, 0, 0.95]))
  return out
}

/** Sunford's sign: a gold disc with eight rays. */
export const sunStamp = (s: number, hex = '#e8b83a'): BufferGeometry[] => {
  const k = s / 0.5
  const out: BufferGeometry[] = [P(ell(0.13 * k, 0.13 * k, 0.016 * Math.max(0.5, k), 10, 4), hex, [0, 0, 0.004])]
  for (let q = 0; q < 8; q++) {
    const a = (q / 8) * Math.PI * 2
    out.push(P(rcone(0.045 * k, 0.004, 0.1 * k, 0.003, 4), hex, [Math.cos(a) * 0.19 * k, Math.sin(a) * 0.19 * k, 0], [0, 0, a - Math.PI / 2], [1, 1, 0.3]))
  }
  return out
}

/** The smith's brand: an anvil with a hammer laid across it, burnt dark. */
export const anvilBrand = (s: number, hex = '#2a1c14'): BufferGeometry[] => {
  const k = s / 0.5
  return [
    P(rbox(0.34 * k, 0.08 * k, 0.02, 0.4, 6, 4), hex, [0.02 * k, 0.06 * k, 0]),
    P(rcone(0.04 * k, 0.005, 0.14 * k, 0.003, 5), hex, [-0.21 * k, 0.07 * k, 0.003], [0, 0, Math.PI / 2], [1, 1, 0.3]),
    P(rbox(0.12 * k, 0.1 * k, 0.02, 0.4, 5, 4), hex, [0.03 * k, -0.03 * k, 0.002]),
    P(rbox(0.26 * k, 0.06 * k, 0.02, 0.4, 6, 4), hex, [0.03 * k, -0.11 * k, 0.004]),
    // The hammer: a handle slanting up to the right, its head on top.
    P(rbox(0.03 * k, 0.24 * k, 0.02, 0.5, 4, 4), hex, [0.14 * k, 0.19 * k, 0.006], [0, 0, -0.6]),
    P(rbox(0.1 * k, 0.055 * k, 0.022, 0.4, 5, 4), hex, [0.21 * k, 0.29 * k, 0.008], [0, 0, -0.6])
  ]
}

/** A goblin's face in a three-pointed crown, scrawled in red paint with drips: the Goblin King, as his raiders draw him. */
export const crownFace = (s: number, hex = '#c22a22'): BufferGeometry[] => {
  const k = s / 0.6
  const out: BufferGeometry[] = [
    // The face, the ears out wide, two eyes and a grin left as the board showing through (dark strokes on top).
    P(ell(0.16 * k, 0.13 * k, 0.012, 10, 4), hex, [0, -0.06 * k, 0]),
    P(rcone(0.05 * k, 0.004, 0.16 * k, 0.003, 4), hex, [-0.2 * k, -0.04 * k, 0.002], [0, 0, Math.PI / 2 + 0.3], [1, 1, 0.3]),
    P(rcone(0.05 * k, 0.004, 0.16 * k, 0.003, 4), hex, [0.2 * k, -0.04 * k, 0.002], [0, 0, -Math.PI / 2 - 0.3], [1, 1, 0.3]),
    P(ell(0.025 * k, 0.03 * k, 0.012, 6, 3), '#2a1a14', [-0.06 * k, -0.03 * k, 0.012]),
    P(ell(0.025 * k, 0.03 * k, 0.012, 6, 3), '#2a1a14', [0.06 * k, -0.03 * k, 0.012]),
    P(rbox(0.14 * k, 0.025 * k, 0.012, 0.5, 6, 3), '#2a1a14', [0, -0.12 * k, 0.012], [0, 0, 0.08]),
    // The crown: a band and three points.
    P(rbox(0.26 * k, 0.05 * k, 0.02, 0.4, 6, 3), hex, [0, 0.1 * k, 0.003])
  ]
  for (const x of [-0.1, 0, 0.1]) out.push(P(rcone(0.045 * k, 0.004, 0.12 * k, 0.003, 4), hex, [x * k, 0.18 * k, 0.004], [0, 0, 0], [1, 1, 0.3]))
  // The paint ran: drips down from the chin and an ear.
  for (const [x, l] of [[-0.05, 0.12], [0.03, 0.18], [0.17, 0.1]] as const) out.push(P(rbox(0.022 * k, l * k, 0.016, 0.5, 4, 4), hex, [x * k, (-0.17 - l / 2) * k, 0.005]))
  return out
}
