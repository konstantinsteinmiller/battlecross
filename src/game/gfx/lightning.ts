import { BufferAttribute, BufferGeometry, Color, CustomBlending, DoubleSide, DynamicDrawUsage, Mesh, OneFactor, OneMinusSrcAlphaFactor, ShaderMaterial, type Group, type Scene } from 'three'
import { groundAt } from './ground'

/**
 * Lightning (#322): one crooked channel, broken again and again down to hand-long pieces, that throws off thinner branches on its way. It
 * does what the real thing does: the way opens downward in a blink, the stroke burns white, the branches die, and the channel lights up
 * again once or twice along the very same way before it glows out. All of it is one ribbon mesh that faces the camera; it is laid once
 * when it strikes, and the shader does the rest.
 */
export interface BoltSpec {
  x0: number; y0: number; z0: number
  x1: number; y1: number; z1: number
  /** Metres: the white core. The light round it is seven times as wide. */
  w?: number
  /** The light round it. */
  color?: string
  /** Side branches off the main way. */
  branches?: number
  dur?: number
  /** How far it strays from the straight line, as a share of its length. */
  wild?: number
}

/** Pieces of lightning in the air at once, on a strong device and on a weak one. */
export const MOST_PIECES = { strong: 1100, weak: 360 } as const
/** The light, in core widths. */
const HALO = 7

const VERT = /* glsl */`
attribute vec3 aWay;     // along the channel, here
attribute vec4 aAt;      // side -1..1, width, how far along (0 top, 1 foot), branch (0 the channel, else 1)
attribute vec2 aTime;    // born, how long
attribute vec4 aLight;   // the light's colour, how strong
uniform float uTime;
varying float vSide;
varying float vPower;
varying float vCore;
varying vec3 vCol;
void main() {
  float t = uTime - aTime.x;
  float dur = max(aTime.y, 0.01);
  float k = t / dur;
  vSide = aAt.x;
  vCol = aLight.rgb;
  // The way opens; then the stroke, and two more along the same way, each weaker.
  float open = step(aAt.z, k * 7.0);
  float s1 = exp(-max(k - 0.12, 0.0) * 9.0);
  float s2 = step(0.36, k) * exp(-(k - 0.36) * 13.0) * 0.85;
  float s3 = step(0.58, k) * exp(-(k - 0.58) * 11.0) * 0.6;
  float p = k < 0.12 ? 0.55 : max(s1, max(s2, s3));
  // A branch has only the first of them.
  if (aAt.w > 0.5) p = k < 0.12 ? 0.5 : s1 * 0.9;
  p = max(p, 0.24 * (1.0 - k)) * (1.0 - smoothstep(0.8, 1.0, k));
  vPower = open * p * aLight.a * step(0.0, t) * step(t, dur);
  vCore = p;
  if (vPower < 0.004) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vec2 d = (modelViewMatrix * vec4(aWay, 0.0)).xy;
  float l = length(d);
  d = l > 1e-5 ? d / l : vec2(0.0, 1.0);
  mv.xy += vec2(-d.y, d.x) * aAt.x * aAt.y * ${HALO.toFixed(1)} * (0.75 + 0.25 * p);
  // (A hand nearer the camera: it stands before what it strikes.)
  mv.z += 0.25;
  gl_Position = projectionMatrix * mv;
}
`
const FRAG = /* glsl */`
varying float vSide;
varying float vPower;
varying float vCore;
varying vec3 vCol;
void main() {
  float s = abs(vSide);
  float px = fwidth(vSide);
  float w = ${(1 / HALO).toFixed(4)} * (0.45 + 0.55 * vCore);
  float core = smoothstep(w + px, w - px, s) * smoothstep(0.04, 0.3, vPower);
  // Close round the core the air itself glows; farther out only light. (It covers, too: on snow plain light would be nothing.)
  float near = exp(-s * s * 16.0);
  float far = (1.0 - s) * (1.0 - s);
  float light = (near * 0.85 + far * 0.3) * vPower;
  // Beside the core a hard blue edge: without it a white stroke is lost before snow.
  float edge = smoothstep(w * 2.5 + px, w * 1.5, s) * smoothstep(0.05, 0.3, vPower) * (1.0 - core);
  vec3 col = mix(mix(vCol, vec3(1.0), near * 0.35 * vPower), vCol * vCol * 0.8, edge * 0.75);
  col = mix(col, vec3(1.0), core * 0.96);
  float cover = clamp(max(max(core, light), edge * 0.85), 0.0, 1.0);
  if (cover < 0.004) discard;
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
  gl_FragColor = vec4(gl_FragColor.rgb * cover, cover * mix(0.72, 1.0, max(core, edge)));
}
`
const mid = (): number => Math.random() - 0.5

/** A line broken in the middle, and each half again: `n` times. Three numbers a point. */
export const crooked = (a: readonly number[], b: readonly number[], n: number, wild: number, floor = 0.06): number[] => {
  let pts = [[...a], [...b]]
  let off = Math.hypot(b[0]! - a[0]!, b[1]! - a[1]!, b[2]! - a[2]!) * wild
  for (let k = 0; k < n; k++) {
    const next = [pts[0]!]
    for (let i = 0; i + 1 < pts.length; i++) {
      const p = pts[i]!
      const q = pts[i + 1]!
      next.push([(p[0]! + q[0]!) / 2 + mid() * off, Math.max(floor, (p[1]! + q[1]!) / 2 + mid() * off * 0.6), (p[2]! + q[2]!) / 2 + mid() * off], q)
    }
    pts = next
    off *= 0.56
  }
  return pts.flat()
}

export class Lightning {
  readonly mesh: Mesh
  private at: Float32Array
  private buf: { name: string; w: number; arr: Float32Array; attr: BufferAttribute }[]
  private next = 0
  private time = 0
  private until = 0
  private u = { uTime: { value: 0 } }
  private c = new Color()

  constructor(parent: Scene | Group, private cap: number) {
    const g = new BufferGeometry()
    this.buf = ([['position', 3], ['aWay', 3], ['aAt', 4], ['aTime', 2], ['aLight', 4]] as const).map(([name, w]) => {
      const arr = new Float32Array(cap * 4 * w)
      const attr = new BufferAttribute(arr, w)
      attr.setUsage(DynamicDrawUsage)
      g.setAttribute(name, attr)
      return { name, w, arr, attr }
    })
    this.at = this.buf[3]!.arr
    this.at.fill(-100)
    const idx = new Uint16Array(cap * 6)
    for (let i = 0; i < cap; i++) idx.set([i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 2, i * 4 + 1, i * 4 + 3], i * 6)
    g.setIndex(new BufferAttribute(idx, 1))
    this.mesh = new Mesh(g, new ShaderMaterial({
      uniforms: this.u, vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, side: DoubleSide, blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor
    }))
    this.mesh.frustumCulled = false
    this.mesh.renderOrder = 8
    this.mesh.visible = false
    parent.add(this.mesh)
  }

  strike(s: BoltSpec): void {
    const len = Math.hypot(s.x1 - s.x0, s.y1 - s.y0, s.z1 - s.z0)
    if (len < 0.05) return
    const w = s.w ?? 0.05
    const dur = s.dur ?? 0.36
    const wild = s.wild ?? 0.2
    // Pieces of about a third of a metre.
    const n = Math.max(2, Math.min(this.cap < 500 ? 4 : 5, Math.round(Math.log2(len / 0.32))))
    this.c.set(s.color ?? '#6f7bff')
    const main = crooked([s.x0, s.y0, s.z0], [s.x1, s.y1, s.z1], n, wild)
    this.lay(main, w, 0, 1, 0, dur, 1)
    const m = main.length / 3
    const b = s.branches ?? 0
    for (let i = 0; i < b; i++) {
      // Off somewhere along the way, on in about the same direction, and never as far as the channel itself.
      const f = 0.12 + 0.62 * ((i + Math.random()) / b)
      const j = Math.min(m - 2, Math.floor(f * m)) * 3
      const reach = len * (0.16 + 0.2 * Math.random()) * (1.1 - f * 0.4)
      const from = [main[j]!, main[j + 1]!, main[j + 2]!]
      const ux = (s.x1 - s.x0) / len
      const uy = (s.y1 - s.y0) / len
      const uz = (s.z1 - s.z0) / len
      const side = Math.random() * Math.PI * 2
      const to = [from[0]! + (ux * 0.75 + Math.sin(side) * 0.7) * reach, Math.max(0.1, from[1]! + (uy * 0.75 + mid() * 0.6) * reach), from[2]! + (uz * 0.75 + Math.cos(side) * 0.7) * reach]
      const arm = crooked(from, to, Math.max(2, n - 2), wild * 1.2)
      this.lay(arm, w * 0.55, f, f + 0.25, 1, dur, 0.85)
      if (reach > 1.6 && this.cap > 500) {
        const q = Math.floor(arm.length / 6) * 3
        const twig = [arm[q]!, arm[q + 1]!, arm[q + 2]!]
        this.lay(crooked(twig, [twig[0]! + (ux + mid() * 1.8) * reach * 0.4, Math.max(0.1, twig[1]! + (uy + mid()) * reach * 0.4), twig[2]! + (uz + mid() * 1.8) * reach * 0.4], 2, wild * 1.3), w * 0.35, f + 0.12, f + 0.3, 1, dur, 0.7)
      }
    }
    this.until = Math.max(this.until, this.time + dur)
  }

  /** One way of points, thinner toward its end. */
  private lay(p: number[], w: number, f0: number, f1: number, branch: number, dur: number, power: number): void {
    const m = p.length / 3
    const way = (i: number, o: number): number => p[Math.min(m - 1, i + 1) * 3 + o]! - p[Math.max(0, i - 1) * 3 + o]!
    const [pos, dir, at, time, light] = this.buf as [typeof this.buf[0], typeof this.buf[0], typeof this.buf[0], typeof this.buf[0], typeof this.buf[0]]
    for (let i = 0; i + 1 < m; i++) {
      const slot = this.next
      this.next = (this.next + 1) % this.cap
      for (let v = 0; v < 4; v++) {
        const o = slot * 4 + v
        const j = i + (v >> 1)
        const f = j / (m - 1)
        pos.arr[o * 3] = p[j * 3]!
        pos.arr[o * 3 + 1] = p[j * 3 + 1]! + groundAt(p[j * 3]!, p[j * 3 + 2]!)
        pos.arr[o * 3 + 2] = p[j * 3 + 2]!
        for (let a = 0; a < 3; a++) dir.arr[o * 3 + a] = way(j, a)
        at.arr[o * 4] = v & 1 ? 1 : -1
        at.arr[o * 4 + 1] = w * (branch ? 1 - 0.85 * f : 1 - 0.25 * f)
        at.arr[o * 4 + 2] = f0 + (f1 - f0) * f
        at.arr[o * 4 + 3] = branch
        time.arr[o * 2] = this.time
        time.arr[o * 2 + 1] = dur
        light.arr[o * 4] = this.c.r
        light.arr[o * 4 + 1] = this.c.g
        light.arr[o * 4 + 2] = this.c.b
        light.arr[o * 4 + 3] = branch ? power * (1 - 0.5 * f) : power
      }
      for (const b of this.buf) { b.attr.addUpdateRange(slot * 4 * b.w, 4 * b.w); b.attr.needsUpdate = true }
    }
  }

  get live(): boolean { return this.time < this.until }

  update(dt: number): void {
    this.time += dt
    this.u.uTime.value = this.time
    this.mesh.visible = this.live
    // (The clock starts over while nothing burns: a float that has run for an hour is too coarse for a stroke.)
    if (!this.mesh.visible && this.time > 60) this.clear()
  }

  /** (Every stroke is unmade, not only hidden: the next one would show them all again.) */
  clear(): void {
    this.time = this.until = this.u.uTime.value = 0
    this.at.fill(-100)
    this.buf[3]!.attr.clearUpdateRanges()
    this.buf[3]!.attr.needsUpdate = true
    this.mesh.visible = false
  }

  dispose(): void { this.mesh.geometry.dispose(); (this.mesh.material as ShaderMaterial).dispose(); this.mesh.removeFromParent() }
}
