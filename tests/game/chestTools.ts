/**
 * From how many of 26 directions a triangle for which `maw` holds is in front (an orthographic picture in cells of 8 mm): the
 * directions, by name. The figure stands at the origin.
 */
export const mawSeen = (tri: readonly number[][], maw: (i: number) => boolean, cell = 0.008): string[] => {
  const out: string[] = []
  for (const dx of [-1, 0, 1]) for (const dy of [-1, 0, 1]) for (const dz of [-1, 0, 1]) {
    if (!dx && !dy && !dz) continue
    const l = Math.hypot(dx, dy, dz), d = [dx / l, dy / l, dz / l]
    const s = Math.abs(d[1]!) > 0.9 ? [1, 0, 0] : [0, 1, 0]
    let a = [s[1]! * d[2]! - s[2]! * d[1]!, s[2]! * d[0]! - s[0]! * d[2]!, s[0]! * d[1]! - s[1]! * d[0]!]
    const al = Math.hypot(...a as [number, number, number])
    a = a.map(v => v / al)
    const b = [d[1]! * a[2]! - d[2]! * a[1]!, d[2]! * a[0]! - d[0]! * a[2]!, d[0]! * a[1]! - d[1]! * a[0]!]
    const N = Math.ceil(4 / cell), z = new Float32Array(N * N).fill(-9), who = new Uint8Array(N * N)
    const dot = (p: number[], q: number[]): number => p[0]! * q[0]! + p[1]! * q[1]! + p[2]! * q[2]!
    tri.forEach((t, i) => {
      const v = [0, 3, 6].map((k) => { const p = t.slice(k, k + 3); return [dot(p, a) / cell + N / 2, dot(p, b) / cell + N / 2, dot(p, d)] }) as Array<[number, number, number]>
      const [p, q, r] = v as [[number, number, number], [number, number, number], [number, number, number]]
      const area = (q[0] - p[0]) * (r[1] - p[1]) - (r[0] - p[0]) * (q[1] - p[1])
      if (Math.abs(area) < 1e-6) return
      for (let y = Math.max(0, Math.ceil(Math.min(p[1], q[1], r[1]))); y <= Math.min(N - 1, Math.max(p[1], q[1], r[1])); y++) {
        for (let x = Math.max(0, Math.ceil(Math.min(p[0], q[0], r[0]))); x <= Math.min(N - 1, Math.max(p[0], q[0], r[0])); x++) {
          const u = ((x - p[0]) * (r[1] - p[1]) - (r[0] - p[0]) * (y - p[1])) / area, w = ((q[0] - p[0]) * (y - p[1]) - (x - p[0]) * (q[1] - p[1])) / area
          if (u < 0 || w < 0 || u + w > 1) continue
          const h = p[2] + u * (q[2] - p[2]) + w * (r[2] - p[2]), at = y * N + x
          if (h > z[at]!) { z[at] = h; who[at] = maw(i) ? 1 : 0 }
        }
      }
    })
    const n = who.reduce((m, v) => m + v, 0)
    if (n) out.push(`${dx},${dy},${dz}: ${n}`)
  }
  return out
}
