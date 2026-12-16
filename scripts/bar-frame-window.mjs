// The painted bar frames (public/images/ui/bar-frame-<boss|elite|champion>.webp) have the well painted in solid dark,
// so the health fill under the frame never shows. This opens the well: the dark interior is flood-filled from the
// middle and made transparent. The untouched paintings stay as bar-frame-<name>-original.webp.
// Since #287 the slicer cuts the whole frame, wings included, so nothing is trimmed or faded at the ends any more.
// Run it after every re-slice of a frame: the slice is copied in as the new input first.
//
//   node scripts/bar-frame-window.mjs
import { copyFileSync, existsSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join } from 'node:path'

const require = createRequire(join(process.cwd(), 'package.json'))
const sharp = require('sharp')
// No cache: the script reads a frame and writes it again, and a cached file stays open on Windows.
sharp.cache(false)
const TOL = 46

for (const name of ['boss', 'elite', 'champion']) {
  const file = `public/images/ui/bar-frame-${name}.webp`
  const keep = `reports/bar-frames-pre-window/bar-frame-${name}-pre-window.webp`
  // A fresh slice (its well still solid) is the input; an already opened file is left as it is.
  const probe = await sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
  const mid = ((probe.info.height >> 1) * probe.info.width + (probe.info.width >> 1)) * 4 + 3
  if (probe.data[mid] > 200 || !existsSync(keep)) copyFileSync(file, keep)
  const { data, info } = await sharp(keep).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
  const W = info.width
  const H = info.height
  const at = (x, y) => (y * W + x) * 4
  const sx = W >> 1
  const sy = H >> 1
  const seed = [data[at(sx, sy)], data[at(sx, sy) + 1], data[at(sx, sy) + 2]]
  const near = (i) => Math.abs(data[i] - seed[0]) + Math.abs(data[i + 1] - seed[1]) + Math.abs(data[i + 2] - seed[2]) <= TOL * 3 / 2 && data[i + 3] > 200
  const seen = new Uint8Array(W * H)
  const stack = [[sx, sy]]
  let n = 0
  while (stack.length) {
    const [x, y] = stack.pop()
    if (x < 0 || y < 0 || x >= W || y >= H) continue
    const k = y * W + x
    if (seen[k] || !near(at(x, y))) continue
    seen[k] = 1
    n++
    stack.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1])
  }
  for (let k = 0; k < seen.length; k++) if (seen[k]) data[k * 4 + 3] = 0
  // The edge ring of the well: one pixel of the old dark, half-transparent, so no dark fringe shows against the fill.
  for (let y = 1; y < H - 1; y++) {
    for (let x = 1; x < W - 1; x++) {
      const k = y * W + x
      if (seen[k]) continue
      if (seen[k - 1] || seen[k + 1] || seen[k - W] || seen[k + W]) data[k * 4 + 3] = Math.min(data[k * 4 + 3], 150)
    }
  }
  await sharp(data, { raw: { width: W, height: H, channels: 4 } }).webp({ quality: 92, alphaQuality: 100 }).toFile(file)
  console.log(name, 'well pixels opened:', n)
}
