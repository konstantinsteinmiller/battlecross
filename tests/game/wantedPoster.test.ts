// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import sharp from 'sharp'

/**
 * #247: the words on the Goblin King's wanted poster sit inside the painted poster's two blank bands (measured on the picture), and the
 * painted bands are where the stylesheet says they are.
 */

const css = readFileSync('src/components/hud/WantedPoster.vue', 'utf8').replace(/\r\n/g, '\n')
const rule = (sel: string): Record<string, number> => {
  const m = new RegExp(`\\n\\.${sel}\\n((?:  .*\\n)+)`).exec(css)
  expect(m, sel).toBeTruthy()
  const out: Record<string, number> = {}
  for (const l of m![1]!.split('\n')) { const k = /^ {2}(top|height|left|width): ([0-9.]+)%/.exec(l); if (k) out[k[1]!] = Number(k[2]) }
  return out
}
// The words' common box (left/width), set on the shared rule.
const shared = (() => {
  const m = /\n\.wanted__title, \.wanted__name\n((?:  .*\n)+)/.exec(css)!
  const o: Record<string, number> = {}
  for (const l of m[1]!.split('\n')) { const k = /^ {2}(left|width): ([0-9.]+)%/.exec(l); if (k) o[k[1]!] = Number(k[2]) }
  return o
})()

/** The inside of the band (in percent of the square) that holds the point (x, y) of the picture: grown out from it until the ink outline. */
const band = async (fx: number, fy: number): Promise<{ x0: number; x1: number; y0: number; y1: number }> => {
  const { data, info } = await sharp('public/images/ui/wanted.webp').raw().ensureAlpha().toBuffer({ resolveWithObject: true })
  const W = info.width
  const H = info.height
  const lum = (x: number, y: number): number => { const k = (y * W + x) * 4; return 0.3 * data[k]! + 0.59 * data[k + 1]! + 0.11 * data[k + 2]! }
  const x = Math.round(W * fx)
  const y = Math.round(H * fy)
  let y0 = y
  let y1 = y
  while (lum(x, y0 - 1) >= 90) y0--
  while (lum(x, y1 + 1) >= 90) y1++
  let x0 = x
  let x1 = x
  while (lum(x0 - 1, y) >= 90) x0--
  while (lum(x1 + 1, y) >= 90) x1++
  return { x0: (x0 / W) * 100, x1: ((x1 + 1) / W) * 100, y0: (y0 / H) * 100, y1: ((y1 + 1) / H) * 100 }
}

describe('the wanted poster: words inside the painted bands', () => {
  it('the title sits in the upper band and the name in the lower one', async () => {
    const upper = await band(0.5, 0.225)
    const lower = await band(0.5, 0.8)
    for (const [name, b, r] of [['title', upper, rule('wanted__title')], ['name', lower, rule('wanted__name')]] as const) {
      const top = r.top!
      const bottom = r.top! + r.height!
      expect(top, `${name} top`).toBeGreaterThanOrEqual(b.y0 - 0.6)
      expect(bottom, `${name} bottom`).toBeLessThanOrEqual(b.y1 + 0.6)
      // Centred on the band, to within a hair.
      expect(Math.abs((top + bottom) / 2 - (b.y0 + b.y1) / 2), `${name} centre`).toBeLessThan(1)
      expect(shared.left!, `${name} left`).toBeGreaterThanOrEqual(b.x0 - 0.6)
      expect(shared.left! + shared.width!, `${name} right`).toBeLessThanOrEqual(b.x1 + 0.6)
    }
  })
})
