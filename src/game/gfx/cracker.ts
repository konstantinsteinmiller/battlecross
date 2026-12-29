import { BufferAttribute, BufferGeometry, CatmullRomCurve3, FrontSide, Mesh, ShaderMaterial, Vector3 } from 'three'
import { FIRE_GLSL, fireNoise } from './fireNoise'

/**
 * ─── The firecracker (#322) ──────────────────────────────────────────────────
 *
 * Three fat sticks of powder in waxed red paper, tied with cord, one braided fuse. It is a clock: the fuse burns down in exactly the time that is
 * left, the paper beats like a heart that quickens, glowing cracks eat their way down from the cap, and in the last moment it swells.
 */

/** The fuse, from the powder to its free end. */
const FUSE = new CatmullRomCurve3([[0, 0.38, 0], [0.01, 0.52, 0.02], [0.08, 0.66, 0.05], [0.22, 0.74, 0.04], [0.36, 0.68, 0.0], [0.44, 0.56, 0.02], [0.55, 0.53, 0.06]].map(p => new Vector3(p[0], p[1], p[2])))
const R = 0.135
const STICKS = [[0, 0.158, 0.02], [-0.137, -0.079, -0.03], [0.137, -0.079, 0]] as const
const INK = 0.018
/** Half a stick's length. */
const HALF = 0.42

interface Out { pos: number[]; nor: number[]; uv: number[]; part: number[]; idx: number[] }
const add = (o: Out, x: number, y: number, z: number, nx: number, ny: number, nz: number, u: number, v: number, part: number): void => {
  o.pos.push(x, y, z); o.nor.push(nx, ny, nz); o.uv.push(u, v); o.part.push(part)
}
/** Rows of `m + 1` points joined into a skin. */
const skin = (o: Out, first: number, rows: number, m: number): void => {
  for (let i = 0; i < rows; i++) for (let j = 0; j < m; j++) { const a = first + i * (m + 1) + j, b = a + m + 1; o.idx.push(a, b, a + 1, a + 1, b, b + 1) }
}

/** `part`: 0 paper, 1 the powder's clay plug, 2 cord, 3 fuse; + 4: its ink line. */
export const crackerGeometry = (): BufferGeometry => {
  const o: Out = { pos: [], nor: [], uv: [], part: [], idx: [] }
  const M = 14
  STICKS.forEach(([sx, sz, sy], s) => {
    // Rounded shoulders, a rolled lip, the plug sunk into it.
    const prof: Array<[number, number, number, number, number]> = [[0.001, -HALF, 0, -1, 0], [R * 0.8, -HALF, 0.3, -0.95, 0], [R, -HALF + 0.04, 0.95, -0.3, 0], [R, 0, 1, 0, 0], [R, HALF - 0.05, 1, 0, 0], [R * 0.98, HALF - 0.01, 0.7, 0.7, 0], [R * 0.84, HALF, 0, 1, 0], [R * 0.8, HALF - 0.038, -0.9, 0.4, 1], [R * 0.5, HALF - 0.038, 0, 1, 1], [0.001, HALF - 0.02, 0, 1, 1]]
    const first = o.pos.length / 3
    for (const [r, y, nr, ny, part] of prof) for (let j = 0; j <= M; j++) {
      const a = (j / M) * Math.PI * 2
      add(o, sx + Math.sin(a) * r, y + sy, sz + Math.cos(a) * r, Math.sin(a) * nr, ny, Math.cos(a) * nr, j / M + s * 0.31, (y + HALF) / (2 * HALF), part)
    }
    skin(o, first, prof.length - 1, M)
  })
  // The cord: twice round all three, pressed to their outline.
  const N = 24
  for (const [y, tilt] of [[0.17, 0.04], [-0.2, -0.03]] as const) {
    const first = o.pos.length / 3
    for (let i = 0; i <= N; i++) {
      const a = (i / N) * Math.PI * 2
      const nx = Math.sin(a), nz = Math.cos(a)
      const [cx, cz] = STICKS.reduce<readonly [number, number, number]>((b, c) => (c[0] * nx + c[1] * nz > b[0] * nx + b[1] * nz ? c : b), STICKS[0])
      for (let j = 0; j <= 5; j++) {
        const b = -(j / 5) * Math.PI * 2
        const c = Math.cos(b), h = Math.sin(b)
        add(o, cx + nx * (R + 0.012 + c * 0.026), y + tilt * Math.sin(a) + h * 0.026, cz + nz * (R + 0.012 + c * 0.026), nx * c, h, nz * c, (i / N) * 9, j / 5, 2)
      }
    }
    skin(o, first, N, 5)
  }
  // The fuse.
  const F = 22
  const first = o.pos.length / 3
  const up = new Vector3(0, 0, 1), t = new Vector3(), n = new Vector3(), b = new Vector3(), p = new Vector3()
  for (let i = 0; i <= F; i++) {
    FUSE.getPointAt(i / F, p); FUSE.getTangentAt(i / F, t)
    b.crossVectors(t, up).normalize(); n.crossVectors(b, t)
    for (let j = 0; j <= 5; j++) {
      const a = (j / 5) * Math.PI * 2
      const x = Math.cos(a), y = Math.sin(a)
      add(o, p.x + (b.x * x + n.x * y) * 0.026, p.y + (b.y * x + n.y * y) * 0.026, p.z + (b.z * x + n.z * y) * 0.026, b.x * x + n.x * y, b.y * x + n.y * y, b.z * x + n.z * y, j / 5, i / F, 3)
    }
  }
  skin(o, first, F, 5)
  // Every face looks the way its points say.
  const P = (i: number): Vector3 => new Vector3(o.pos[i * 3], o.pos[i * 3 + 1], o.pos[i * 3 + 2])
  for (let i = 0; i < o.idx.length; i += 3) {
    const [a, c, d] = [o.idx[i]!, o.idx[i + 1]!, o.idx[i + 2]!]
    const face = P(c).sub(P(a)).cross(P(d).sub(P(a)))
    if (face.x * o.nor[a * 3]! + face.y * o.nor[a * 3 + 1]! + face.z * o.nor[a * 3 + 2]! < -1e-9) { o.idx[i + 1] = d; o.idx[i + 2] = c }
  }
  // The ink: the same again, turned inside out and pushed out.
  const pts = o.part.length, tris = o.idx.length
  for (let i = 0; i < pts; i++) {
    const k = o.part[i] === 3 ? INK * 0.55 : INK
    const h = i * 3
    add(o, o.pos[h]! + o.nor[h]! * k, o.pos[h + 1]! + o.nor[h + 1]! * k, o.pos[h + 2]! + o.nor[h + 2]! * k, o.nor[h]!, o.nor[h + 1]!, o.nor[h + 2]!, o.uv[i * 2]!, o.uv[i * 2 + 1]!, o.part[i]! + 4)
  }
  for (let i = 0; i < tris; i += 3) o.idx.push(o.idx[i]! + pts, o.idx[i + 2]! + pts, o.idx[i + 1]! + pts)
  const g = new BufferGeometry()
  g.setAttribute('position', new BufferAttribute(new Float32Array(o.pos), 3))
  g.setAttribute('normal', new BufferAttribute(new Float32Array(o.nor), 3))
  g.setAttribute('uv', new BufferAttribute(new Float32Array(o.uv), 2))
  g.setAttribute('aPart', new BufferAttribute(new Float32Array(o.part), 1))
  g.setIndex(o.idx)
  return g
}

const VERT = /* glsl */`
attribute float aPart;
varying vec3 vN;
varying vec3 vEye;
varying vec2 vUv;
varying float vPart;
void main() {
  vPart = aPart;
  vUv = uv;
  vN = normalize(mat3(modelMatrix) * normal);
  vec4 w = modelMatrix * vec4(position, 1.0);
  vEye = normalize(cameraPosition - w.xyz);
  gl_Position = projectionMatrix * viewMatrix * w;
}
`
const FRAG = /* glsl */`
${FIRE_GLSL}
uniform float uK;     // 0 lit .. 1 it goes off
uniform float uTick;  // 1 on the beat, falling
uniform float uTime;
varying vec3 vN;
varying vec3 vEye;
varying vec2 vUv;
varying float vPart;
void main() {
  // (Rounded: 4.0 comes in as 3.9999 on some faces, and the ink was taken for a burnt fuse there.)
  float whole = floor(vPart + 0.5);
  float part = mod(whole, 4.0);
  // What the ember has eaten of the fuse is gone.
  float left = 1.0 - uK;
  if (part > 2.5 && vUv.y > left) discard;
  if (whole > 3.5) { gl_FragColor = vec4(mix(vec3(0.03, 0.012, 0.02), vec3(0.5, 0.05, 0.0), uTick * uK), 1.0); return; }
  vec3 n = normalize(vN);
  vec3 sun = normalize(vec3(0.4, 0.82, 0.42));
  float day = dot(n, sun) * 0.5 + 0.5;
  float shine = pow(max(0.0, dot(n, normalize(sun + normalize(vEye)))), 40.0);
  vec4 noise = fireAt(vec2(vUv.x * 0.5, vUv.y * 0.55));
  vec3 col;
  if (part < 0.5) {
    // Waxed paper: creased, wound on the slant, its ends in gold foil.
    float crease = fireAt(vec2(vUv.x * 2.0 + vUv.y * 0.7, vUv.y * 0.35)).g;
    col = mix(vec3(0.42, 0.012, 0.012), vec3(0.76, 0.045, 0.022), 0.35 + 0.65 * crease);
    float seam = abs(fract(vUv.x + vUv.y * 0.8) - 0.5);
    col *= mix(0.55, 1.0, smoothstep(0.0, 0.022, seam));
    float foil = smoothstep(0.93, 0.94, vUv.y) + smoothstep(0.07, 0.06, vUv.y);
    col = mix(col, mix(vec3(0.5, 0.2, 0.02), vec3(1.0, 0.62, 0.12), crease), foil);
    float line = smoothstep(0.012, 0.006, abs(abs(vUv.y - 0.5) - 0.425));
    col = mix(col, vec3(0.12, 0.01, 0.01), line);
    col += (0.35 + foil * 0.9) * shine * vec3(1.0, 0.9, 0.75);
  } else if (part < 1.5) {
    col = mix(vec3(0.1, 0.06, 0.05), vec3(0.24, 0.16, 0.12), noise.g);
  } else if (part < 2.5) {
    col = mix(vec3(0.3, 0.17, 0.07), vec3(0.82, 0.6, 0.32), smoothstep(-0.5, 0.6, sin((vUv.x * 3.0 + vUv.y * 1.6) * 6.2832)));
  } else {
    // Braided, charred just before the ember, and the ember itself.
    col = mix(vec3(0.3, 0.2, 0.12), vec3(0.88, 0.76, 0.54), smoothstep(-0.4, 0.5, sin((vUv.y * 17.0 + vUv.x) * 6.2832)));
    float near = left - vUv.y;
    col = mix(vec3(0.05, 0.03, 0.03), col, smoothstep(0.05, 0.12, near));
    col = mix(vec3(1.0, 0.8, 0.35), col, smoothstep(0.012, 0.05, near));
  }
  col *= mix(vec3(0.3, 0.22, 0.38), vec3(1.12, 1.06, 0.98), smoothstep(0.3, 0.78, day));
  if (part < 1.5) {
    // It heats from the cap down: a glow in the paper, then cracks with fire behind them, and every beat runs through it.
    float down = smoothstep(1.25 - uK * 1.5, 1.45 - uK * 0.9, vUv.y + uK * 0.25);
    float crack = smoothstep(0.09, 0.0, abs(noise.r - 0.5) - 0.035 * uK * uK) * down * smoothstep(0.12, 0.45, uK);
    col = mix(col, fireRamp(0.5 + 0.4 * noise.g + 0.2 * uTick, vec3(1.0, 0.14, 0.01)), crack);
    col += vec3(1.0, 0.22, 0.03) * down * uK * (0.22 + 0.5 * uTick);
    col += vec3(1.0, 0.45, 0.16) * uTick * (0.1 + 0.5 * uK * uK);
    col = mix(col, vec3(1.0, 0.78, 0.32), smoothstep(0.93, 1.0, uK) * 0.85);
  }
  gl_FragColor = vec4(min(col, vec3(1.0)), 1.0);
  #include <colorspace_fragment>
}
`

/** Beats so far when `t` of `dur` seconds have run: two a second at first, nine at the end. */
export const beats = (t: number, dur: number): number => 2 * t + (7 * t * t * t) / (3 * dur * dur)

export class Cracker {
  readonly mesh: Mesh
  private u = { uK: { value: 0 }, uTick: { value: 0 }, uTime: { value: 0 }, uFire: { value: fireNoise() } }
  live = false
  private t = 0
  private dur = 2
  private x = 0
  private y = 0
  private z = 0
  private body: { x: number; z: number } | null = null
  /** How far its bang will reach, and how far along the fuse is. */
  r = 3
  get k(): number { return Math.min(1, this.t / this.dur) }
  get px(): number { return (this.body?.x ?? 0) + this.x }
  get pz(): number { return (this.body?.z ?? 0) + this.z }
  /** Where the ember is, in the world. */
  readonly ember = new Vector3()

  constructor() {
    this.mesh = new Mesh(crackerGeometry(), new ShaderMaterial({ uniforms: this.u, vertexShader: VERT, fragmentShader: FRAG, side: FrontSide }))
    this.mesh.frustumCulled = false
    this.mesh.visible = false
    this.mesh.rotation.order = 'YXZ'
  }

  /** Stuck to a body (then x, z are from its middle), or lying where it was thrown. */
  start(body: { x: number; z: number } | null, x: number, y: number, z: number, dur: number): void {
    this.live = true
    this.t = 0
    this.body = body; this.x = x; this.y = y; this.z = z; this.dur = dur
  }

  /** True on a beat. */
  update(dt: number, ground: (x: number, z: number) => number): boolean {
    this.t += dt
    if (this.t >= this.dur) { this.stop(); return false }
    const k = this.t / this.dur
    const b = beats(this.t, this.dur)
    const f = b % 1
    const tick = Math.pow(1 - f, 2.2)
    this.u.uK.value = k
    this.u.uTick.value = tick
    this.u.uTime.value += dt
    const x = this.px
    const z = this.pz
    // It lands with a smack, jumps on every beat, and in the last tenth it swells and shakes.
    const land = 1 + 1.4 * Math.pow(Math.max(0, 1 - this.t / 0.12), 2)
    const swell = Math.max(0, (k - 0.88) / 0.12)
    const s = 1.2 * land * (1 + tick * (0.05 + 0.1 * k) + swell * swell * 0.4)
    const shake = swell * 0.05 + tick * k * 0.02
    this.mesh.position.set(x + Math.sin(this.t * 91) * shake, this.y + ground(x, z), z + Math.cos(this.t * 77) * shake)
    this.mesh.rotation.set(-0.75, 0.3, 0.3 + Math.sin(this.t * 63) * shake * 1.5)
    this.mesh.scale.setScalar(s)
    this.mesh.updateMatrixWorld()
    FUSE.getPointAt(Math.max(0, 1 - k), this.ember).applyMatrix4(this.mesh.matrixWorld)
    this.ember.y -= ground(x, z)
    this.mesh.visible = true
    return Math.floor(b) !== Math.floor(beats(Math.max(0, this.t - dt), this.dur))
  }

  stop(): void { this.live = false; this.mesh.visible = false }
  dispose(): void { this.mesh.geometry.dispose(); (this.mesh.material as ShaderMaterial).dispose() }
}
