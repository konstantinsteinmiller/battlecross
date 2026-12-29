/**
 * Fireworks over a picture (the end of the story): shells that rise and burst into falling sparks, in the colours given, on a canvas at the
 * display's own pixel ratio. A few hundred short lines a frame at the most, one shell about every second. Returns the stop.
 */
interface Spark { x: number; y: number; vx: number; vy: number; t: number; life: number; c: string; w: number }
interface Shell { x: number; y: number; vy: number; top: number; c: string }

export const fireworks = (cv: HTMLCanvasElement, colours: readonly string[], few = false): (() => void) => {
  const g = cv.getContext('2d')
  if (!g) return () => {}
  let raf = 0
  let last = 0
  let next = 0.2
  let w = 0
  let h = 0
  const sparks: Spark[] = []
  const shells: Shell[] = []
  const pick = (): string => colours[Math.floor(Math.random() * colours.length)]!
  const size = (): void => {
    const k = window.devicePixelRatio || 1
    w = cv.clientWidth
    h = cv.clientHeight
    cv.width = Math.round(w * k)
    cv.height = Math.round(h * k)
    g.setTransform(k, 0, 0, k, 0, 0)
    g.lineCap = 'round'
  }
  const burst = (s: Shell): void => {
    const n = few ? 22 : 54
    const reach = Math.min(w, h) * (0.32 + Math.random() * 0.22)
    const second = pick()
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + Math.random() * 0.1
      const v = reach * (i % 3 ? 1 : 0.55) * (0.85 + Math.random() * 0.3)
      sparks.push({ x: s.x, y: s.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, life: 1.1 + Math.random() * 0.7, c: i % 3 ? s.c : second, w: Math.max(1.6, h / 260) })
    }
  }
  const frame = (now: number): void => {
    raf = requestAnimationFrame(frame)
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0
    last = now
    if (cv.clientWidth !== w || cv.clientHeight !== h) size()
    g.clearRect(0, 0, w, h)
    next -= dt
    if (next <= 0) {
      next = few ? 1.6 : 0.55 + Math.random() * 0.8
      shells.push({ x: w * (0.1 + Math.random() * 0.8), y: h, vy: h * 0.9, top: h * (0.1 + Math.random() * 0.26), c: pick() })
    }
    for (let i = shells.length - 1; i >= 0; i--) {
      const s = shells[i]!
      s.y -= s.vy * dt * Math.max(0.25, (s.y - s.top) / h + 0.25)
      g.globalAlpha = 0.9
      g.strokeStyle = s.c
      g.lineWidth = 2
      g.beginPath()
      g.moveTo(s.x, s.y)
      g.lineTo(s.x, s.y + h * 0.03)
      g.stroke()
      if (s.y <= s.top + 2) { burst(s); shells.splice(i, 1) }
    }
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i]!
      s.t += dt
      if (s.t >= s.life) { sparks[i] = sparks[sparks.length - 1]!; sparks.pop(); continue }
      const drag = Math.exp(-2.4 * dt)
      s.vx *= drag
      s.vy = s.vy * drag + h * 0.16 * dt
      s.x += s.vx * dt
      s.y += s.vy * dt
      g.globalAlpha = Math.min(1, (1 - s.t / s.life) * 1.6)
      g.strokeStyle = s.c
      g.lineWidth = s.w
      g.beginPath()
      g.moveTo(s.x, s.y)
      g.lineTo(s.x - s.vx * 0.05, s.y - s.vy * 0.05)
      g.stroke()
    }
    g.globalAlpha = 1
  }
  size()
  raf = requestAnimationFrame(frame)
  return () => cancelAnimationFrame(raf)
}
