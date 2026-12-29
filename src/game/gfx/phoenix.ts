import { BufferAttribute, BufferGeometry, Color, DoubleSide, Mesh, ShaderMaterial, Vector3 } from 'three'
import { FIRE_GLSL, fireNoise } from './fireNoise'

/**
 * ─── The phoenix (#322) ──────────────────────────────────────────────────────
 *
 * Every feather is a blade of its own: ten hand feathers and nine arm feathers a wing with two rows of coverts laid over them like
 * shingles, seven long ones in the tail, a crest. Deep red at the root, orange, gold at the tip, and the tips burn. The wings beat in
 * the shader (the hand lags behind the arm), so it is one mesh and one draw. Flies to +z, a metre from the body to a wing's tip.
 */

interface Out { pos: number[]; nor: number[]; col: number[]; uv: number[]; way: number[]; idx: number[] }
/** `way`: which side's wing it hangs on (-1, 0, 1), how loose it is (tail, crest), how much of it burns away. */
type Way = [number, number, number]

const c0 = new Color(), c1 = new Color(), c2 = new Color(), mix = new Color()
const push = (o: Out, p: Vector3, n: Vector3, c: Color, u: number, v: number, w: Way): number => {
  o.pos.push(p.x, p.y, p.z); o.nor.push(n.x, n.y, n.z); o.col.push(c.r, c.g, c.b); o.uv.push(u, v); o.way.push(...w)
  return o.pos.length / 3 - 1
}
const V = (x: number, y: number, z: number): Vector3 => new Vector3(x, y, z)

/** A round body drawn through rings: z, height, half width, half height, colour above and below. */
const loft = (o: Out, rings: Array<[number, number, number, number]>, sides: number, top: string[], under: string, w: Way, x = 0): void => {
  const first = o.pos.length / 3
  rings.forEach(([z, y, rx, ry], i) => {
    const a = rings[Math.max(0, i - 1)]!, b = rings[Math.min(rings.length - 1, i + 1)]!
    const slope = -((b[2] + b[3]) - (a[2] + a[3])) / 2 / Math.max(1e-3, b[0] - a[0])
    const f = i / (rings.length - 1) * (top.length - 1)
    c0.set(top[Math.floor(f)]!).lerp(c1.set(top[Math.min(top.length - 1, Math.floor(f) + 1)]!), f % 1)
    for (let j = 0; j < sides; j++) {
      const t = (j / sides) * Math.PI * 2
      const s = Math.sin(t), c = Math.cos(t)
      mix.copy(c0).lerp(c2.set(under), Math.max(0, -c) * 0.85)
      push(o, V(x + s * rx, y + c * ry, z), V(s, c, slope).normalize(), mix, 0, 0, w)
    }
  })
  for (let i = 0; i + 1 < rings.length; i++) for (let j = 0; j < sides; j++) {
    const a = first + i * sides + j, b = first + i * sides + (j + 1) % sides
    o.idx.push(a, b, a + sides, b, b + sides, a + sides)
  }
}

/**
 * One feather: from `root` along `dir`, `len` long and `wide` broad, bowed down (`sag`) and sideways (`curl`), its two vanes roofed off the
 * quill. `up` is the way its face looks.
 */
const feather = (o: Out, root: Vector3, dir: Vector3, up: Vector3, len: number, wide: number, segs: number, tint: [string, string, string], w: Way, sag = 0.1, curl = 0): void => {
  const f = dir.clone().normalize()
  const side = f.clone().cross(up).normalize()
  const n = side.clone().cross(f).normalize()
  const first = o.pos.length / 3
  const p = V(0, 0, 0)
  for (let i = 0; i <= segs; i++) {
    const t = i / segs
    // Narrow where it is held, broad past the middle, round at the tip.
    const half = wide * 0.5 * Math.pow(Math.sin(Math.PI * Math.pow(t * 0.93 + 0.045, 0.72)), 0.7)
    p.copy(root).addScaledVector(f, len * t).addScaledVector(n, -sag * len * t * t).addScaledVector(side, curl * len * t * t)
    c0.set(tint[0]).lerp(c1.set(tint[1]), Math.min(1, t * 1.9))
    if (t > 0.55) c0.lerp(c2.set(tint[2]), (t - 0.55) * 2.1)
    const burn: Way = [w[0], w[1] * t * len, w[2] * t]
    for (const s of [-1, 0, 1]) push(o, p.clone().addScaledVector(side, s * half).addScaledVector(n, s ? -half * 0.32 : 0), n.clone().addScaledVector(side, s * 0.45).normalize(), c0, s, t, burn)
  }
  for (let i = 0; i < segs; i++) for (const j of [0, 1]) {
    const a = first + i * 3 + j
    o.idx.push(a, a + 1, a + 3, a + 1, a + 4, a + 3)
  }
}

const wing = (o: Out, s: number): void => {
  const w: Way = [s, 0, 1]
  // The arm: shoulder, elbow, wrist, hand.
  const arm = [V(0.09, 0.05, 0.12), V(0.3, 0.09, 0.05), V(0.52, 0.1, 0.24), V(0.74, 0.08, 0.2)]
  const on = (t: number): Vector3 => {
    const q = t * 3, i = Math.min(2, Math.floor(q)), k = q - i
    const m = k * k * (3 - 2 * k)
    return arm[i]!.clone().lerp(arm[i + 1]!, m)
  }
  const mir = (v: Vector3): Vector3 => V(v.x * s, v.y, v.z)
  const row = (n: number, from: number, to: number, a0: number, a1: number, l0: number, l1: number, wide: number, lift: number, segs: number, tint: [string, string, string], back: number, burn: number): void => {
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1)
      const a = a0 + (a1 - a0) * t
      const at = on(from + (to - from) * t)
      at.y += lift + t * 0.012
      at.z -= back
      // (Each lies tilted over its neighbour, or they would share a plane.)
      feather(o, mir(at), V(Math.sin(a) * s, 0, -Math.cos(a)), V(-0.24 * s, 1, 0), l0 + (l1 - l0) * Math.sin(t * Math.PI * 0.62), wide, segs, tint, [w[0], 0, burn], 0.1, -0.1 * s)
    }
  }
  row(9, 0.05, 0.62, 0.02, 0.42, 0.42, 0.52, 0.125, -0.012, 5, ['#5a0a08', '#cc2c0a', '#ffb02c'], 0, 0.8)
  row(10, 0.6, 1, 0.5, 1.62, 0.56, 0.66, 0.12, -0.004, 6, ['#6a0c08', '#e23c0a', '#ffd450'], 0, 1)
  row(12, 0.04, 0.96, 0.06, 1.2, 0.24, 0.3, 0.11, 0.016, 3, ['#7a1008', '#c62a0a', '#f8761a'], 0, 0)
  row(12, 0.03, 0.97, 0.02, 1.05, 0.14, 0.17, 0.09, 0.034, 3, ['#c8380a', '#ff9a24', '#ffdc6a'], -0.012, 0)
  // The arm itself, and the thumb's little feathers.
  const first = o.pos.length / 3
  for (let i = 0; i <= 8; i++) {
    const p = on(i / 8), r = 0.05 - 0.034 * (i / 8)
    c0.set('#ff8a1e').lerp(c1.set('#ffd050'), i / 8)
    for (let j = 0; j < 6; j++) { const t = (j / 6) * Math.PI * 2; push(o, mir(V(p.x, p.y + Math.cos(t) * r + 0.012, p.z + Math.sin(t) * r * 1.25)), V(0, Math.cos(t), Math.sin(t)), c0, 0, 0, [s, 0, 0]) }
  }
  for (let i = 0; i < 8; i++) for (let j = 0; j < 6; j++) { const a = first + i * 6 + j, b = first + i * 6 + (j + 1) % 6; o.idx.push(a, b, a + 6, b, b + 6, a + 6) }
}

let made: BufferGeometry | null = null
/** Under 4,000 triangles (`tests/game/attackVfx.test.ts`); made once a session. */
export const phoenixGeometry = (): BufferGeometry => {
  if (made) return made
  const o: Out = { pos: [], nor: [], col: [], uv: [], way: [], idx: [] }
  loft(o, [[-0.4, 0.0, 0.02, 0.02], [-0.32, 0.0, 0.06, 0.045], [-0.2, 0.0, 0.1, 0.085], [-0.05, -0.012, 0.14, 0.125], [0.08, -0.015, 0.15, 0.14], [0.2, 0.0, 0.125, 0.125], [0.3, 0.035, 0.086, 0.092], [0.4, 0.08, 0.062, 0.068], [0.48, 0.108, 0.062, 0.064],
    [0.55, 0.118, 0.074, 0.074], [0.62, 0.114, 0.066, 0.066], [0.68, 0.102, 0.04, 0.044], [0.705, 0.096, 0.012, 0.014]], 12, ['#a81c08', '#d8380a', '#f2600e', '#ff8a1c', '#ffa82c'], '#ffd668', [0, 0, 0])
  // A hooked beak, two dark eyes under a bright brow.
  loft(o, [[0.66, 0.104, 0.034, 0.036], [0.72, 0.098, 0.026, 0.03], [0.775, 0.08, 0.016, 0.022], [0.81, 0.052, 0.004, 0.008]], 6, ['#ffe28a', '#7a3a10'], '#c87818', [0, 0, 0])
  for (const s of [-1, 1]) {
    loft(o, [[0.592, 0.128, 0.002, 0.002], [0.6, 0.128, 0.014, 0.016], [0.618, 0.127, 0.016, 0.018], [0.634, 0.126, 0.002, 0.002]], 6, ['#1a0604', '#1a0604'], '#1a0604', [0, 0, 0], s * 0.058)
    feather(o, V(s * 0.04, 0.15, 0.645), V(s * 0.12, 0.12, -1), V(s * 0.7, 1, 0), 0.15, 0.04, 3, ['#ffe070', '#ffb030', '#ff7a18'], [0, 0, 0], -0.1)
  }
  // The crest, laid back and curling up.
  for (let i = 0; i < 5; i++) {
    const x = (i - 2) * 0.5
    feather(o, V(x * 0.05, 0.17, 0.55 - Math.abs(x) * 0.02), V(x * 0.34, 0.75 - Math.abs(x) * 0.2, -1), V(x * 0.3, 1, 0.7), 0.3 - Math.abs(x) * 0.06, 0.05, 5, ['#ff7a18', '#ffb030', '#fff0a0'], [0, 0.5, 0.7], -0.25)
  }
  // The breast: small feathers over the join of neck and body.
  for (let r = 0; r < 3; r++) for (let i = 0; i < 7; i++) {
    const a = ((i + (r % 2) * 0.5) / 6.5 - 0.5) * 2.5
    const z = 0.3 - r * 0.115, k = [0.094, 0.128, 0.146][r]!
    feather(o, V(Math.sin(a) * k, 0.028 - r * 0.018 + Math.cos(a) * k, z), V(Math.sin(a) * 0.22, 0.04, -1), V(Math.sin(a), Math.cos(a), 0.25), 0.17, 0.095, 2, ['#c83a0c', '#ff7a18', '#ffc040'], [0, 0, 0], 0.04)
  }
  wing(o, 1)
  wing(o, -1)
  // The tail: long, waving, the outer ones curling out; short ones over their roots.
  for (let i = 0; i < 7; i++) {
    const x = (i - 3) / 3
    feather(o, V(x * 0.05, -0.004 + (3 - Math.abs(i - 3)) * 0.007, -0.3), V(x * 0.42, 0.02, -1), V(-x * 0.35, 1, 0), 1.25 - Math.abs(x) * 0.42, 0.13, 10, ['#5a0a08', '#dc360a', '#ffd450'], [0, 1, 1.2], 0.06, x * 0.16)
  }
  for (let i = 0; i < 7; i++) {
    const x = (i - 3) / 3
    feather(o, V(x * 0.06, 0.036 + (3 - Math.abs(i - 3)) * 0.006, -0.22), V(x * 0.5, 0.04, -1), V(-x * 0.4, 1, 0), 0.36, 0.11, 4, ['#a81c08', '#f0560e', '#ffa428'], [0, 0.3, 0], 0.08)
  }
  const g = new BufferGeometry()
  g.setAttribute('position', new BufferAttribute(new Float32Array(o.pos), 3))
  g.setAttribute('normal', new BufferAttribute(new Float32Array(o.nor), 3))
  g.setAttribute('aCol', new BufferAttribute(new Float32Array(o.col), 3))
  g.setAttribute('uv', new BufferAttribute(new Float32Array(o.uv), 2))
  g.setAttribute('aWay', new BufferAttribute(new Float32Array(o.way), 3))
  g.setIndex(o.idx)
  return (made = g)
}

const VERT = /* glsl */`
attribute vec3 aCol;
attribute vec3 aWay;
uniform float uTime;
uniform float uBeat;  // where the wings are in their beat, radians
uniform float uSpread; // how wide the beat is
varying vec3 vCol;
varying vec3 vN;
varying vec3 vEye;
varying vec2 vUv;
varying float vBurn;
varying vec2 vAt;
void main() {
  vec3 p = position;
  vec3 n = normal;
  float out_ = max(0.0, abs(p.x) - 0.09);
  if (abs(aWay.x) > 0.5) {
    // The hand comes after the arm, and the wing folds a little on the way up.
    float th = 0.16 + uSpread * sin(uBeat - out_ * 1.7) * (0.55 + 0.6 * out_);
    float s = sin(th), c = cos(th);
    float x = p.x * aWay.x - 0.09;
    float y = p.y - 0.05;
    p.x = (0.09 + x * c - y * s) * aWay.x;
    p.y = 0.05 + x * s + y * c;
    float nx = n.x * aWay.x;
    n.x = (nx * c - n.y * s) * aWay.x;
    n.y = nx * s + n.y * c;
  }
  // What is loose streams after it.
  p.y += aWay.y * 0.16 * sin(uTime * 9.0 + p.z * 5.0 + p.x * 3.0);
  p.x += aWay.y * 0.12 * sin(uTime * 7.0 + p.z * 4.0);
  vCol = aCol;
  vUv = uv;
  vBurn = aWay.z;
  vAt = position.xz;
  vN = normalize(mat3(modelMatrix) * n);
  vec4 w = modelMatrix * vec4(p, 1.0);
  vEye = normalize(cameraPosition - w.xyz);
  gl_Position = projectionMatrix * viewMatrix * w;
}
`
const FRAG = /* glsl */`
${FIRE_GLSL}
uniform float uTime;
uniform float uGone;  // 0 whole .. 1 burnt away
varying vec3 vCol;
varying vec3 vN;
varying vec3 vEye;
varying vec2 vUv;
varying float vBurn;
varying vec2 vAt;
void main() {
  float big = fireAt(vAt * 0.7 + vec2(0.0, uTime * 0.7)).r;
  float fine = fireAt(vAt * 1.9 + vec2(big * 0.1, uTime * 1.5)).g;
  // The tips are eaten by their own fire, and at the end all of it is, from the tips inward.
  float left = 1.12 - vBurn * 0.62 - (big * 0.5 + fine * 0.5) * (0.25 + 0.6 * vBurn) - uGone * 1.5 + (1.0 - vBurn) * uGone * 0.35;
  if (left < 0.0) discard;
  vec3 n = normalize(gl_FrontFacing ? vN : -vN);
  float day = dot(n, normalize(vec3(0.4, 0.82, 0.42))) * 0.5 + 0.5;
  // Barbs, the quill, and the shadow a feather's edge throws on the next.
  float vane = abs(vUv.x);
  float isF = step(0.0001, vUv.y + vane);
  float barb = 0.92 + 0.08 * sin((vUv.y * 26.0 + vane * 7.0) * 3.0);
  vec3 col = vCol * mix(1.0, barb, isF);
  col *= mix(1.0, 0.36, isF * smoothstep(0.66, 1.0, vane) * (1.0 - 0.7 * vUv.y));
  col = mix(col, vec3(1.0, 0.62, 0.2), isF * smoothstep(0.1, 0.0, vane) * 0.4);
  // An eye near the end of each long tail feather, as a peacock's.
  if (vBurn > vUv.y * 1.1) {
    float e = length(vec2(vane * 0.55, (vUv.y - 0.8) * 5.0));
    col = mix(col, mix(vec3(0.45, 0.02, 0.05), vec3(1.0, 0.86, 0.4), smoothstep(0.2, 0.3, e) * smoothstep(0.5, 0.42, e)), smoothstep(0.52, 0.46, e));
  }
  col *= mix(vec3(0.34, 0.16, 0.2), vec3(1.12, 1.05, 0.95), smoothstep(0.18, 0.92, day));
  // Its own light: warm from inside, a burning rim, tongues of fire running over the feathers.
  float rim = pow(1.0 - abs(dot(n, normalize(vEye))), 2.5);
  col += vCol * 0.22 + vec3(1.0, 0.36, 0.05) * rim * 0.5;
  float run = smoothstep(0.62, 0.95, fine * 0.6 + big * 0.5) * (0.25 + 0.75 * vBurn);
  col = mix(col, fireRamp(0.55 + 0.4 * fine, vec3(1.0, 0.14, 0.01)), run * 0.75);
  col = mix(fireRamp(0.72, vec3(1.0, 0.14, 0.01)), col, smoothstep(0.0, 0.16, left));
  gl_FragColor = vec4(min(col, vec3(1.0)), 1.0);
  #include <colorspace_fragment>
}
`

/** One flight: up out of the caster, over to where he lands, a last climb there with its wings wide, and it burns away. */
export class Phoenix {
  readonly mesh: Mesh
  private u = { uTime: { value: 0 }, uBeat: { value: 0 }, uSpread: { value: 0.5 }, uGone: { value: 0 }, uFire: { value: fireNoise() } }
  live = false
  t = 0
  private fly = 0.4
  private a = new Vector3()
  private b = new Vector3()
  private yaw = 0
  readonly at = new Vector3()

  constructor() {
    this.mesh = new Mesh(phoenixGeometry().clone(), new ShaderMaterial({ uniforms: this.u, vertexShader: VERT, fragmentShader: FRAG, side: DoubleSide }))
    this.mesh.frustumCulled = false
    this.mesh.visible = false
    this.mesh.rotation.order = 'YXZ'
  }

  get flying(): boolean { return this.t < this.fly }

  start(x0: number, z0: number, x1: number, z1: number): void {
    const len = Math.hypot(x1 - x0, z1 - z0)
    this.live = true
    this.t = 0
    this.fly = Math.max(0.3, Math.min(0.5, len / 24))
    this.a.set(x0, 1.1, z0)
    this.b.set(x1, 1.9, z1)
    this.yaw = Math.atan2(x1 - x0, z1 - z0)
    this.u.uBeat.value = 1.2
  }

  update(dt: number, ground: (x: number, z: number) => number): void {
    this.t += dt
    const REST = 0.75
    if (this.t >= this.fly + REST) { this.stop(); return }
    const f = Math.min(1, this.t / this.fly)
    const r = Math.max(0, (this.t - this.fly) / REST)
    const climb = 1 - (1 - r) * (1 - r)
    const p = this.at.copy(this.a).lerp(this.b, f)
    p.y += Math.sin(f * Math.PI) * 0.7 + climb * 1.5
    this.mesh.position.set(p.x, p.y + ground(p.x, p.z), p.z)
    // (Nose up out of the start and in the last climb, down towards the landing.)
    this.mesh.rotation.set(-0.35 * Math.cos(f * Math.PI) * (1 - r) - 0.75 * climb, this.yaw, Math.sin(f * Math.PI * 2) * 0.22 * (1 - r))
    this.mesh.scale.setScalar(1.7 * (0.45 + 0.55 * Math.min(1, this.t / 0.14)) * (1 + 0.15 * climb))
    this.u.uTime.value += dt
    this.u.uBeat.value += dt * (r > 0 ? 9 : 17)
    this.u.uSpread.value = 0.62 - 0.2 * climb
    this.u.uGone.value = Math.max(0, (r - 0.45) / 0.55)
    this.mesh.visible = true
  }

  stop(): void { this.live = false; this.mesh.visible = false }
  dispose(): void { this.mesh.geometry.dispose(); (this.mesh.material as ShaderMaterial).dispose() }
}
