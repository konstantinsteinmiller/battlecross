import { BufferAttribute, BufferGeometry, Color, CustomBlending, DoubleSide, Matrix4, Mesh, OneFactor, OneMinusSrcAlphaFactor, ShaderMaterial, Vector3, Vector4, type Camera } from 'three'
import { FIRE_GLSL, fireNoise } from './fireNoise'
import { DECAL } from './fxDecals'
import type { FxKit } from './fxKit'
import { groundAt } from './ground'
import { SHAPE } from './particles'

/**
 * ─── What a great beast spits (#322, owner 2026-12-29: "not fitting its colossal design") ─
 *
 * One gush of matter, not a ball: a dozen lumps that leave the open mouth one after another, each where the head is at that moment, and run
 * together into one body with a heavy head and a tail that thins and tears. Venom is thick and wet: light goes through its thin places, it
 * shines, bubbles roll in it. Fire is a mass of burning pitch, its flames torn backwards. Where it lands the same matter is thrown up out of
 * the ground (`burst`) and falls back.
 *
 * One flat piece turned to the camera, one draw: the lumps are melted together for each pixel.
 */
export type SpitBody = 'venom' | 'fire'

export const LUMPS = 12
/** Seconds between two lumps: the last leaves the mouth a quarter of a second after the first. */
const GAP = 0.021
/** Seconds until a lump has swollen to its size (the mouth is narrower than the gush). */
const SWELL = 0.12
/** How high over the straight way it flies. */
const ARC = 1.1
const GRAVITY = 15
/** The piece is drawn this much nearer than it is, along the way it is seen: its foot would cut into the ground. */
const PULL = 1.3

const VERT = /* glsl */`
uniform vec4 uBox;   // in view space: its middle, half its width and height
uniform float uDepth;
varying vec2 vP;
void main() {
  vP = uBox.xy + position.xy * uBox.zw;
  gl_Position = projectionMatrix * vec4(vec3(vP, uDepth) * (1.0 + ${PULL.toFixed(1)} / uDepth), 1.0);
}
`
const FRAG = /* glsl */`
uniform vec4 uLump[${LUMPS}];   // x, y in view space, size, how hot
uniform vec2 uWay;     // where it flies, as it is seen
uniform float uTime;
uniform float uFires;
uniform float uWhole;
uniform vec3 uCol;
varying vec2 vP;
${FIRE_GLSL}
void main() {
  vec2 across = vec2(-uWay.y, uWay.x);
  vec2 q = vec2(dot(vP, uWay), dot(vP, across));
  // It rolls as it goes: matter a little, fire a lot.
  vec2 n1 = fireAt(q * mix(vec2(0.16, 0.24), vec2(0.11, 0.3), uFires) + vec2(uTime * mix(0.5, 1.5, uFires), 0.0)).rg - 0.5;
  vec2 n2 = fireAt(q * mix(vec2(0.42, 0.6), vec2(0.27, 0.72), uFires) + n1 * 0.2 + vec2(uTime * mix(0.8, 2.6, uFires), 0.3)).rg - 0.5;
  vec2 p = vP + (n1 * 0.42 + n2 * 0.2) * mix(0.8, 1.5, uFires);
  float f = 0.0;
  float hot = 0.0;
  vec2 g = vec2(0.0);
  for (int i = 0; i < ${LUMPS}; i++) {
    vec4 b = uLump[i];
    if (b.z < 0.02) continue;
    vec2 d = (p - b.xy) / b.z;
    float k = 1.0 - dot(d, d);
    if (k <= 0.0) continue;
    f += k * k;
    hot += k * k * b.w;
    g -= d * k * (4.0 / b.z);
  }
  if (f < 0.03) discard;
  vec3 col;
  float cover;
  if (uFires > 0.5) {
    float n = n1.r * 0.9 + n2.g * 1.1;
    float h = f * 0.85 + n * 0.85 - 0.3;
    cover = smoothstep(0.0, 0.2, h) * uWhole;
    // Burning pitch: tongues that run back over it, hot in their middle, and dark crust torn open between them. It cools toward its tail.
    float fine = fireAt(q * vec2(0.5, 1.15) + n1 * 0.35 + vec2(uTime * 3.1, 0.7)).g;
    float vein = 1.0 - abs(fine * 2.0 - 1.0);
    float fresh = clamp(hot / f, 0.0, 1.0);
    float heat = 0.2 + smoothstep(0.0, 1.1, h) * 0.2 + vein * 0.36 + n1.r * 0.7 + n2.g * 0.55 + fresh * 0.16;
    float crust = smoothstep(0.08, 0.26, n2.r - n1.g * 0.6) * smoothstep(0.1, 0.5, h);
    col = fireRamp(clamp(heat - crust * 0.44, 0.03, 0.97), uCol);
  } else {
    float h = f - 0.24;
    if (h < 0.0) discard;
    float px = max(length(g), 0.4);
    // Metres to its edge, roughly; how deep one looks into it.
    float edge = h / px;
    float thick = 1.0 - exp(-h * 1.7);
    vec3 n = normalize(vec3(-g * 0.42 * (1.0 - thick * 0.55) + n2 * 1.7 + n1 * 0.9, 1.0));
    vec3 light = normalize(vec3(-0.45, 0.72, 0.53));
    float lit = max(dot(n, light), 0.0);
    // Through its thin places the light comes yellow; its depth is dark.
    vec3 deep = uCol * vec3(0.1, 0.2, 0.06);
    vec3 thin = min(uCol * vec3(1.55, 1.25, 0.6) + vec3(0.12, 0.1, 0.0), 1.0);
    col = mix(thin, uCol, smoothstep(0.1, 0.55, thick));
    col = mix(deep, col, 0.24 + 0.9 * lit);
    // Light that has gone through it, on the side away from the sun.
    col += thin * 0.32 * smoothstep(0.1, 0.8, dot(-n.xy, light.xy)) * (1.0 - thick * 0.5);
    // Bubbles in it.
    float cell = fireAt(q * 0.95 + n1 * 0.3 + vec2(uTime * 0.7, 0.55)).g;
    float ring = smoothstep(0.68, 0.72, cell) - smoothstep(0.75, 0.8, cell);
    col = mix(col, thin, ring * 0.6);
    // Wet: a hard glint and a broad sheen.
    float gl = max(dot(n, normalize(light + vec3(0.0, 0.0, 1.0))), 0.0);
    col += vec3(1.0, 1.0, 0.86) * (smoothstep(0.965, 0.985, gl) * 0.95 + pow(gl, 14.0) * 0.16);
    // Its own dark edge holds it off the grass, as the ink does the bodies.
    col = mix(uCol * vec3(0.05, 0.1, 0.03), col, smoothstep(0.02, 0.075, edge));
    cover = smoothstep(0.0, 0.03, edge) * uWhole * mix(0.86, 0.97, thick);
  }
  if (cover < 0.01) discard;
  gl_FragColor = vec4(min(col, 1.0), 1.0);
  #include <colorspace_fragment>
  gl_FragColor = vec4(gl_FragColor.rgb * cover, cover);
}
`

interface Lump { x: number; y: number; z: number; r: number; hot: number; /** Out of the mouth, and from where. */ out: boolean; x0: number; y0: number; z0: number; vx: number; vy: number; vz: number; size: number; off: number }

const _v = new Vector3()
const _m = new Matrix4()
let sheet: BufferGeometry | null = null
const sheetGeo = (): BufferGeometry => {
  if (sheet) return sheet
  sheet = new BufferGeometry()
  sheet.setAttribute('position', new BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3))
  sheet.setIndex([0, 1, 2, 0, 2, 3])
  return sheet
}

export class Spit {
  readonly mesh: Mesh
  live = false
  body: SpitBody = 'venom'
  /** Whose mouth (a unit's id): `mouth` moves it while the gush lasts. */
  by = 0
  /** Flying, or thrown up where it came down. */
  flying = false
  t = 0
  private dur = 0.5
  /** Its mouth has been told: until then it leaves from about where the beast's head is. */
  private heard = false
  private from = new Vector3()
  private to = new Vector3()
  private lumps: Lump[] = Array.from({ length: LUMPS }, () => ({ x: 0, y: 0, z: 0, r: 0, hot: 0, out: false, x0: 0, y0: 0, z0: 0, vx: 0, vy: 0, vz: 0, size: 0, off: 0 }))
  private u = {
    uBox: { value: new Vector4() }, uDepth: { value: -10 }, uLump: { value: Array.from({ length: LUMPS }, () => new Vector4()) }, uWay: { value: [1, 0] },
    uTime: { value: 0 }, uFires: { value: 0 }, uWhole: { value: 1 }, uCol: { value: new Color() }, uFire: { value: fireNoise() }
  }

  constructor() {
    this.mesh = new Mesh(sheetGeo().clone(), new ShaderMaterial({
      uniforms: this.u, vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, side: DoubleSide, blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor
    }))
    this.mesh.frustumCulled = false
    // (Over its own warning on the ground: it is metres above it.)
    this.mesh.renderOrder = 12
    this.mesh.visible = false
    this.mesh.onBeforeRender = (_r, _s, camera) => this.face(camera)
  }

  private begin(body: SpitBody, color: string): void {
    this.live = true
    this.t = 0
    this.body = body
    this.u.uFires.value = body === 'fire' ? 1 : 0
    this.u.uCol.value.set(color)
    this.u.uTime.value = Math.random() * 40
    this.u.uWhole.value = 1
  }

  /** A gush from the mouth of `by` (at (x, y, z) until `mouth` says better; heights over the ground) to the place it comes down, in `dur` seconds. */
  spit(body: SpitBody, color: string, by: number, x: number, y: number, z: number, x1: number, z1: number, dur: number, size = 1): void {
    this.begin(body, color)
    this.flying = true
    this.heard = false
    this.by = by
    this.dur = dur
    this.from.set(x, y + groundAt(x, z), z)
    this.to.set(x1, groundAt(x1, z1) + 0.25, z1)
    this.lumps.forEach((l, i) => {
      const k = i / (LUMPS - 1)
      l.out = false
      l.r = 0
      // A heavy head; behind it it thins, unevenly.
      l.size = size * (i < 3 ? 1.12 - i * 0.05 : (1.02 - k * 0.66) * (0.84 + Math.random() * 0.3)) * (body === 'fire' ? 1.12 : 1)
      l.hot = 1 - k
      l.off = Math.random() * 6.283
    })
  }

  /** It is thrown up out of the ground where it came down, and falls back within `r`. */
  burst(body: SpitBody, color: string, x: number, z: number, r: number): void {
    this.begin(body, color)
    this.flying = false
    this.by = 0
    this.dur = 0.85
    const y = groundAt(x, z)
    this.lumps.forEach((l, i) => {
      const a = (i / LUMPS) * 6.283 + Math.random() * 0.5
      // A crown, open in the middle: whoever stands there is seen.
      const tall = i % 3 === 0
      const up = tall ? 5.6 + Math.random() * 1.4 : 3.4 + Math.random() * 1.6
      const start = r * 0.42
      // (Down again just inside the rim.)
      const v = (r * (0.8 + Math.random() * 0.15) - start) / ((2 * up) / GRAVITY)
      l.out = true
      l.x0 = x + Math.sin(a) * start; l.y0 = y + 0.1; l.z0 = z + Math.cos(a) * start
      l.vx = Math.sin(a) * v; l.vy = up; l.vz = Math.cos(a) * v
      l.size = r * (0.2 + Math.random() * 0.1) * (tall ? 1.15 : 1)
      l.hot = Math.random()
    })
    this.update(0)
  }

  /** Its mouth is here now (world). */
  mouth(x: number, y: number, z: number): void {
    this.from.set(x, y, z)
    if (this.heard) return
    this.heard = true
    for (const l of this.lumps) if (l.out) { l.x0 = x; l.y0 = y; l.z0 = z }
  }

  /** Where a lump of it is now (world), and how thick: what it sheds comes from there. Null: not out, or already down. */
  at(i: number): Readonly<Lump> | null { const l = this.lumps[i]!; return l.r > 0.02 ? l : null }

  update(dt: number): void {
    if (!this.live) return
    this.t += dt
    this.u.uTime.value += dt
    const last = this.flying ? this.dur + GAP * (LUMPS - 1) : this.dur
    if (this.t >= last) { this.stop(); return }
    let some = false
    for (let i = 0; i < LUMPS; i++) {
      const l = this.lumps[i]!
      if (this.flying) {
        const t = this.t - i * GAP
        if (t < 0) { l.r = 0; continue }
        if (!l.out) { l.out = true; l.x0 = this.from.x; l.y0 = this.from.y; l.z0 = this.from.z }
        const k = t / this.dur
        if (k >= 1) { l.r = 0; continue }
        // It swings a little out of its line, more the further it is from the mouth.
        const w = 0.2 * k * (i ? 1 : 0.3)
        l.x = l.x0 + (this.to.x - l.x0) * k + Math.cos(l.off + t * 9) * w
        l.y = l.y0 + (this.to.y - l.y0) * k + Math.sin(k * Math.PI) * ARC + Math.sin(l.off + t * 11) * w
        l.z = l.z0 + (this.to.z - l.z0) * k + Math.sin(l.off + t * 9) * w
        l.r = l.size * (0.42 + 0.58 * Math.min(1, t / SWELL))
      } else {
        const t = this.t
        l.x = l.x0 + l.vx * t
        l.y = l.y0 + l.vy * t - 0.5 * GRAVITY * t * t
        l.z = l.z0 + l.vz * t
        const k = t / this.dur
        // (Down again: the pool has it.)
        l.r = l.y < l.y0 - 0.25 ? 0 : l.size * Math.min(1, 0.45 + t * 6) * (1 - 0.5 * k * k)
      }
      some = some || l.r > 0
    }
    this.u.uWhole.value = this.flying ? 1 : Math.min(1, (this.dur - this.t) / 0.2)
    this.mesh.visible = some
  }

  /** The lumps as this camera sees them, and the smallest sheet that holds them. */
  private face(camera: Camera): void {
    _m.copy(camera.matrixWorldInverse)
    const out = this.u.uLump.value
    let depth = 0, n = 0
    this.lumps.forEach((l, i) => {
      const o = out[i]!
      if (l.r <= 0) { o.set(0, 0, 0, 0); return }
      _v.set(l.x, l.y, l.z).applyMatrix4(_m)
      o.set(_v.x, _v.y, l.r, _v.z)
      depth += _v.z
      n++
    })
    if (!n) return
    depth /= n
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity
    let first: Vector4 | null = null, end: Vector4 | null = null
    out.forEach((o, i) => {
      if (o.z <= 0) return
      // All on one plane, each where the eye sees it.
      const s = depth / o.w
      o.set(o.x * s, o.y * s, o.z * s, this.lumps[i]!.hot)
      const r = o.z + 0.45
      x0 = Math.min(x0, o.x - r); x1 = Math.max(x1, o.x + r); y0 = Math.min(y0, o.y - r); y1 = Math.max(y1, o.y + r)
      first ??= o
      end = o
    })
    this.u.uBox.value.set((x0 + x1) / 2, (y0 + y1) / 2, (x1 - x0) / 2, (y1 - y0) / 2)
    this.u.uDepth.value = depth
    const f = first! as Vector4, e = end! as Vector4
    const dx = this.flying ? f.x - e.x : 0, dy = this.flying ? f.y - e.y : 1
    const l = Math.hypot(dx, dy)
    if (l > 0.05) this.u.uWay.value = [-dx / l, -dy / l]
    ;(this.mesh.material as ShaderMaterial).uniformsNeedUpdate = true
  }

  stop(): void { this.live = false; this.mesh.visible = false }
  dispose(): void { this.mesh.geometry.dispose(); (this.mesh.material as ShaderMaterial).dispose(); this.mesh.removeFromParent() }
}

const R = Math.random
const mid = (): number => R() - 0.5

/** What it sheds on its way, off its thin end: flames and black smoke, or drops. */
export const shedSpit = (k: FxKit, s: Spit, dt: number): void => {
  const rate = k.v.weak ? 0.45 : 1
  const l = s.at(Math.floor(R() * LUMPS))
  if (!l) return
  const y = l.y - groundAt(l.x, l.z)
  if (s.body === 'fire') {
    if (R() < dt * 46 * rate) k.blaze(l.x + mid() * l.r, y + mid() * l.r, l.z + mid() * l.r, 0.8 + R() * 0.8, 0.34, mid() * 2, 2.2, mid() * 2, R() < 0.35)
    if (R() < dt * 24 * rate) k.gas(l.x, y, l.z, 1 + R() * 0.7, 0.6, mid() * 1.4, 1.4, mid() * 1.4)
  } else if (R() < dt * 50 * rate) {
    k.sp({ x: l.x + mid() * l.r, y: y - l.r * 0.4, z: l.z + mid() * l.r, vx: mid() * 2.4, vy: R() * 1.4, vz: mid() * 2.4, color: R() < 0.35 ? '#e4f77c' : '#8fc42c', size: 0.13 + R() * 0.16, sizeEnd: 0.08, aspect: 0.6, align: true, stretch: 0.03, life: 0.6, gravity: 13, shape: SHAPE.dot, add: 0, hold: 0.7 })
  }
}

/** Where it comes down, over all that it hurts (`r`): thrown up again, and what it leaves on the ground. */
export const landSpit = (k: FxKit, again: Spit | null, body: SpitBody, x: number, z: number, r: number, color: string): void => {
  again?.burst(body, body === 'fire' ? color : VENOM, x, z, r)
  if (body === 'fire') {
    k.tinted('fire', color, () => {
      k.blast('fire', x, z, r)
      k.later(0.18, () => k.flare(x, z, r * 0.75))
      k.later(0.5, () => k.flare(x, z, r * 0.6))
    })
    return
  }
  k.v.decals.add({ kind: DECAL.acid, x, z, r, color: '#a4d420', light: '#f4ffb4', dur: 2.3, open: 0.16, fade: 1.3, strength: 10 })
  // It eats what it lies on: yellow fumes, and bubbles that burst.
  const n = k.v.weak ? 4 : 8
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 6.283 + R(), d = r * (0.25 + R() * 0.6)
    const px = x + Math.sin(a) * d, pz = z + Math.cos(a) * d
    k.later(0.12 + R() * 0.9, () => {
      k.sp({ x: px, y: 0.35, z: pz, vx: mid() * 0.5, vy: 0.9 + R() * 0.6, vz: mid() * 0.5, color: i % 2 ? '#b9c94a' : '#7f9a34', size: 0.7, sizeEnd: 1.8, rot: R() * 6, life: 0.95, drag: 1.4, shape: SHAPE.puff, add: 0, hold: 0.1 })
      k.sp({ x: px, y: 0.12, z: pz, color: '#eaff9c', size: 0.12, sizeEnd: 0.42 + R() * 0.2, life: 0.32, shape: SHAPE.bubble, hold: 0.7 })
    })
  }
}
/** Sicker than grass: the poison's own green was lost on it. */
export const VENOM = '#9ccc24'
