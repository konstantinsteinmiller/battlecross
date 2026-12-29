import { BufferAttribute, BufferGeometry, CustomBlending, DoubleSide, Mesh, OneFactor, OneMinusSrcAlphaFactor, ShaderMaterial, Color } from 'three'
import { FIRE_GLSL, fireNoise } from './fireNoise'
import { GROUND_GLSL, withGround } from './ground'

/**
 * A wave of fire (#322): one unbroken wall that rolls outward from the caster and sinks when it has run out, over a carpet of flame it drags
 * along behind it. (The wall stands upright: leaning, one side of the ring turned its edge to the camera and was a thread.) A ring of a few
 * hundred triangles whose radius the shader moves; it stands on the ground's own height.
 *
 * Not only fire and not only all round (2026-12-29): a wedge of it (`Sector.a`, `half`), and other matter than fire: dust, water, sand,
 * frost, venom (`body` 1: a thick roller with a pale crest), the flying edge of a cut (2: thin and clear, bright along its top).
 */
const ROUND = 80
const UP = 5

let made: BufferGeometry | null = null
const ringGeo = (): BufferGeometry => {
  if (made) return made
  const at: number[] = []
  const idx: number[] = []
  // (The lower one first: what is drawn later lies over it.)
  for (const which of [1, 0]) {
    const o = at.length / 3
    for (let i = 0; i <= ROUND; i++) for (let j = 0; j <= UP; j++) at.push(i / ROUND, j / UP, which)
    for (let i = 0; i < ROUND; i++) for (let j = 0; j < UP; j++) { const a = o + i * (UP + 1) + j; idx.push(a, a + UP + 1, a + 1, a + 1, a + UP + 1, a + UP + 2) }
  }
  made = new BufferGeometry()
  made.setAttribute('position', new BufferAttribute(new Float32Array(at), 3))
  made.setIndex(idx)
  return made
}
/** The front wall alone (the lowest rungs). */
const FRONT = { start: ROUND * UP * 6, count: ROUND * UP * 6 }

const VERT = /* glsl */`
${GROUND_GLSL}
uniform vec4 uAt;     // x, z, the front's radius, its height
uniform float uSeed;
uniform vec3 uArc;    // its heading, half its width, how thick it lies behind its front
varying vec2 vUv;
varying float vBack;
void main() {
  float a = uArc.x + (position.x * 2.0 - 1.0) * uArc.y;
  float v = position.y;
  vBack = position.z;
  vUv = vec2(position.x, v);
  // Uneven along the crest, so it is a wave and not a fence.
  float wild = 0.8 + 0.13 * sin(a * 5.0 + uSeed) + 0.1 * sin(a * 11.0 - uSeed * 2.0) + 0.06 * sin(a * 23.0 + uSeed * 5.0);
  float h = uAt.w * wild;
  // The front runs a little ahead and behind, too.
  float front = uAt.z + 0.22 * sin(a * 7.0 - uSeed) + 0.14 * sin(a * 17.0 + uSeed * 3.0);
  float r = vBack > 0.5 ? front + 0.25 - v * min(1.2 + uAt.w * 0.9, front * 0.8 + 0.25) : front + h * 0.14 * v;
  vec2 at = uAt.xy + vec2(sin(a), cos(a)) * max(0.05, r);
  gl_Position = projectionMatrix * viewMatrix * vec4(at.x, groundY(at) + (vBack > 0.5 ? 0.1 : 0.02 + h * v), at.y, 1.0);
}
`
const FRAG = /* glsl */`
${FIRE_GLSL}
uniform vec3 uCol;
uniform float uAge;
uniform float uClock;
uniform float uTiles;
uniform float uBody;
uniform float uOpen;
uniform vec3 uDeep;
uniform vec3 uCrest;
varying vec2 vUv;
varying float vBack;
void main() {
  float v = vUv.y;
  float x = vUv.x * uTiles + vBack * 0.37;
  // (The wall's flames climb; the carpet's are left behind.)
  float up = uClock * mix(1.25, 0.55, vBack);
  float big = fireAt(vec2(x, v * 0.32 - up)).r;
  float fine = fireAt(vec2(x * 2.0 + (big - 0.5) * 0.12, v * 0.6 - up * 1.85)).g;
  float n = big * 0.55 + fine * 0.45 - 0.5;
  float h = 1.05 - v * 1.1 + n * (0.5 + 1.8 * v) - uAge * 0.7 - vBack * 0.18;
  if (vBack > 0.5) h = min(h, v * 7.0 + n * 0.8);
  // (A wedge frays at its flanks.)
  float side = min(vUv.x, 1.0 - vUv.x);
  h -= uOpen * smoothstep(0.09, 0.0, side + n * 0.05) * 1.2;
  float cover = smoothstep(0.0, 0.2, h) * smoothstep(1.0, 0.75, uAge);
  // A roller of dust or water: dark at its foot, streaked as it climbs, its crest pale and torn. A cut: clear, with a bright top edge.
  float edge = clamp(1.0 - abs(h - 0.16) * 5.0, 0.0, 1.0);
  float climb = clamp(v * 0.75 + n * 0.9 + 0.12, 0.0, 1.0);
  vec3 roll = mix(mix(uDeep, uCol, climb), uCrest, clamp(edge * 0.85 + smoothstep(0.62, 0.95, climb), 0.0, 1.0));
  float solid = min(uBody, 1.0);
  float thin = max(uBody - 1.0, 0.0);
  cover *= mix(1.0, vBack > 0.5 ? 0.12 : 0.42 + 0.9 * edge + 0.4 * step(0.6, fract(fine * 3.0 + v)), thin);
  if (cover < 0.01) discard;
  gl_FragColor = vec4(mix(fireRamp(clamp(h * 0.8 + 0.12 + n * 0.5, 0.0, 1.0), uCol), roll, solid), 1.0);
  cover = min(cover, 1.0);
  #include <colorspace_fragment>
  gl_FragColor = vec4(gl_FragColor.rgb * cover, cover);
}
`

/** A wedge of it, and of what. */
export interface Sector { a: number; half: number; body?: 0 | 1 | 2; deep?: string; crest?: string }

export class FireWave {
  readonly mesh: Mesh
  private u = withGround({ uAt: { value: [0, 0, 1, 1] }, uSeed: { value: 0 }, uCol: { value: new Color() }, uAge: { value: 0 }, uClock: { value: 0 }, uTiles: { value: 4 }, uArc: { value: [Math.PI, Math.PI, 0] }, uBody: { value: 0 }, uOpen: { value: 0 }, uDeep: { value: new Color() }, uCrest: { value: new Color() }, uFire: { value: fireNoise() } })
  live = false
  t = 0
  x = 0
  z = 0
  r = 1
  h = 1
  dur = 0.6
  /** The wedge it runs in (none: all round), and its colour. */
  sector: Sector | undefined
  hex = ''
  /** How far the front is. */
  front = 0

  constructor() {
    this.mesh = new Mesh(ringGeo().clone(), new ShaderMaterial({
      uniforms: this.u, vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, side: DoubleSide, blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor
    }))
    this.mesh.frustumCulled = false
    this.mesh.renderOrder = 7
    this.mesh.visible = false
  }

  start(x: number, z: number, r: number, h: number, color: string, dur: number, bare: boolean, s?: Sector): void {
    this.live = true
    this.t = 0
    this.sector = s
    this.hex = color
    this.x = x; this.z = z; this.r = r; this.h = h; this.dur = dur
    this.u.uCol.value.set(color)
    this.u.uSeed.value = Math.random() * 20
    // (A whole number of tiles round it, or it shows a seam.)
    this.u.uTiles.value = s ? Math.max(1.2, Math.min(4, r * s.half * 0.22)) : Math.max(2, Math.min(5, Math.round(r * 0.6)))
    this.u.uArc.value = s ? [s.a, s.half, 0] : [Math.PI, Math.PI, 0]
    this.u.uOpen.value = s ? 1 : 0
    this.u.uBody.value = s?.body ?? 0
    this.u.uDeep.value.set(s?.deep ?? color)
    this.u.uCrest.value.set(s?.crest ?? '#ffffff')
    if (bare) this.mesh.geometry.setDrawRange(FRONT.start, FRONT.count)
    else this.mesh.geometry.setDrawRange(0, Infinity)
  }

  update(dt: number): void {
    if (!this.live) return
    this.t += dt
    const k = this.t / this.dur
    if (k >= 1.35) { this.live = false; this.mesh.visible = false; return }
    // Fast at first, slower as it spends itself; the last third it only sinks.
    const m = Math.min(1, k)
    this.front = this.r * (1 - Math.pow(1 - m, 1.7))
    const rise = Math.min(1, k / 0.14)
    const sink = k > 0.8 ? 1 - (k - 0.8) / 0.55 : 1
    this.u.uAt.value = [this.x, this.z, Math.max(0.3, this.front), this.h * rise * (0.35 + 0.65 * sink)]
    this.u.uAge.value = Math.max(0, (k - 0.7) / 0.65)
    this.u.uClock.value += dt
    this.mesh.visible = true
  }

  stop(): void { this.live = false; this.mesh.visible = false }
  dispose(): void { this.mesh.geometry.dispose(); (this.mesh.material as ShaderMaterial).dispose() }
}
