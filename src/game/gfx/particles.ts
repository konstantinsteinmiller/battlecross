import {
  BufferGeometry, BufferAttribute, Points, ShaderMaterial, AdditiveBlending, Color, CustomBlending, DoubleSide,
  DynamicDrawUsage, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, OneFactor, OneMinusSrcAlphaFactor, type Texture
} from 'three'
import { glowTexture } from './textures'
import { groundAt } from './ground'
import { FIRE_GLSL, fireNoise } from './fireNoise'

/**
 * ─── Pooled additive particles ───────────────────────────────────────────────
 *
 * ONE `Points` draw call for every spark, trail puff, muzzle flash and the
 * orb-ring death burst in the scene. A fixed-capacity pool with swap-remove
 * compaction: no allocation per particle, ever. Size is in world units and
 * attenuates with distance in the vertex shader.
 */

const VERT = /* glsl */`
attribute float aSize;
attribute float aAlpha;
attribute vec3 aColor;
uniform float uScale;
varying float vAlpha;
varying vec3 vColor;
void main() {
  vAlpha = aAlpha;
  vColor = aColor;
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_PointSize = clamp(aSize * uScale / max(0.05, -mv.z), 0.0, 256.0);
  gl_Position = projectionMatrix * mv;
}
`
/**
 * How much of an effect is light added on top of the picture: 1 on dark and green ground, less on snow and pale sand, where added
 * light has nowhere to go but white and buried the fight (#fix-3). Set per zone from its ground's colour.
 */
export const fxLight = { value: 1 }
export const setFxGround = (hex: string): void => {
  const n = parseInt(hex.slice(1), 16), l = (0.3 * ((n >> 16) & 255) + 0.59 * ((n >> 8) & 255) + 0.11 * (n & 255)) / 255
  fxLight.value = l > 0.68 ? 0.4 : 1
}

const FRAG = /* glsl */`
uniform sampler2D uMap;
uniform float uFxLight;
varying float vAlpha;
varying vec3 vColor;
void main() {
  vec4 t = texture2D(uMap, gl_PointCoord);
  gl_FragColor = vec4(vColor * t.rgb, t.a * vAlpha * uFxLight);
  #include <colorspace_fragment>
}
`

export interface ParticleSpec {
  x: number
  y: number
  z: number
  vx?: number
  vy?: number
  vz?: number
  color: Color | string
  size: number
  sizeEnd?: number
  life: number
  gravity?: number
  drag?: number
}

export class Particles {
  readonly points: Points
  private cap: number
  private n = 0
  private pos: Float32Array
  private col: Float32Array
  private size: Float32Array
  private alpha: Float32Array
  private vel: Float32Array
  private life: Float32Array
  private maxLife: Float32Array
  private s0: Float32Array
  private s1: Float32Array
  private grav: Float32Array
  private drag: Float32Array
  private geo: BufferGeometry
  private mat: ShaderMaterial
  private tmp = new Color()

  constructor(capacity = 900, map: Texture = glowTexture()) {
    this.cap = capacity
    this.pos = new Float32Array(capacity * 3)
    this.col = new Float32Array(capacity * 3)
    this.size = new Float32Array(capacity)
    this.alpha = new Float32Array(capacity)
    this.vel = new Float32Array(capacity * 3)
    this.life = new Float32Array(capacity)
    this.maxLife = new Float32Array(capacity)
    this.s0 = new Float32Array(capacity)
    this.s1 = new Float32Array(capacity)
    this.grav = new Float32Array(capacity)
    this.drag = new Float32Array(capacity)
    this.geo = new BufferGeometry()
    this.geo.setAttribute('position', new BufferAttribute(this.pos, 3))
    this.geo.setAttribute('aColor', new BufferAttribute(this.col, 3))
    this.geo.setAttribute('aSize', new BufferAttribute(this.size, 1))
    this.geo.setAttribute('aAlpha', new BufferAttribute(this.alpha, 1))
    this.geo.setDrawRange(0, 0)
    this.mat = new ShaderMaterial({
      uniforms: { uFxLight: fxLight, uMap: { value: map }, uScale: { value: 600 } },
      vertexShader: VERT,
      fragmentShader: FRAG,
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending
    })
    this.points = new Points(this.geo, this.mat)
    this.points.frustumCulled = false
    this.points.renderOrder = 5
  }

  /** Pixels-per-world-unit at distance 1: viewport height / (2·tan(fov/2)). */
  setScale(viewportHeightPx: number, fovDeg: number): void {
    this.mat.uniforms.uScale!.value = viewportHeightPx / (2 * Math.tan((fovDeg * Math.PI) / 360))
  }

  get count(): number {
    return this.n
  }

  emit(s: ParticleSpec): void {
    let i: number
    if (this.n < this.cap) i = this.n++
    else i = Math.floor(Math.random() * this.cap) // pool full: recycle a random slot
    this.pos[i * 3] = s.x
    // A spec's height is over the ground under it (`gfx/ground.ts`).
    this.pos[i * 3 + 1] = s.y + groundAt(s.x, s.z)
    this.pos[i * 3 + 2] = s.z
    this.vel[i * 3] = s.vx ?? 0
    this.vel[i * 3 + 1] = s.vy ?? 0
    this.vel[i * 3 + 2] = s.vz ?? 0
    const c = typeof s.color === 'string' ? this.tmp.set(s.color) : s.color
    this.col[i * 3] = c.r
    this.col[i * 3 + 1] = c.g
    this.col[i * 3 + 2] = c.b
    this.life[i] = s.life
    this.maxLife[i] = s.life
    this.s0[i] = s.size
    this.s1[i] = s.sizeEnd ?? s.size * 0.3
    this.size[i] = s.size
    this.alpha[i] = 1
    this.grav[i] = s.gravity ?? 0
    this.drag[i] = s.drag ?? 0
  }

  update(dt: number): void {
    let i = 0
    while (i < this.n) {
      this.life[i]! -= dt
      if (this.life[i]! <= 0) {
        this.kill(i)
        continue
      }
      const k = 1 - this.life[i]! / this.maxLife[i]!
      const d = Math.max(0, 1 - this.drag[i]! * dt)
      this.vel[i * 3]! *= d
      this.vel[i * 3 + 1] = this.vel[i * 3 + 1]! * d - this.grav[i]! * dt
      this.vel[i * 3 + 2]! *= d
      this.pos[i * 3]! += this.vel[i * 3]! * dt
      this.pos[i * 3 + 1]! += this.vel[i * 3 + 1]! * dt
      this.pos[i * 3 + 2]! += this.vel[i * 3 + 2]! * dt
      this.size[i] = this.s0[i]! + (this.s1[i]! - this.s0[i]!) * k
      this.alpha[i] = k < 0.15 ? 1 : Math.pow(1 - (k - 0.15) / 0.85, 1.3)
      i++
    }
    this.geo.setDrawRange(0, this.n)
    const a = this.geo.attributes
    a.position!.needsUpdate = true
    a.aColor!.needsUpdate = true
    a.aSize!.needsUpdate = true
    a.aAlpha!.needsUpdate = true
  }

  private kill(i: number): void {
    const last = --this.n
    if (i === last) return
    const copy = (arr: Float32Array, w: number) => {
      for (let c = 0; c < w; c++) arr[i * w + c] = arr[last * w + c]!
    }
    copy(this.pos, 3)
    copy(this.col, 3)
    copy(this.vel, 3)
    copy(this.size, 1)
    copy(this.alpha, 1)
    copy(this.life, 1)
    copy(this.maxLife, 1)
    copy(this.s0, 1)
    copy(this.s1, 1)
    copy(this.grav, 1)
    copy(this.drag, 1)
  }

  clear(): void {
    this.n = 0
    this.geo.setDrawRange(0, 0)
  }

  dispose(): void {
    this.geo.dispose()
    this.mat.dispose()
  }

  // ─── Presets ───────────────────────────────────────────────────────────────

  sparks(x: number, y: number, z: number, color: string, n = 10, speed = 6, size = 0.18): void {
    for (let k = 0; k < n; k++) {
      const a = Math.random() * Math.PI * 2
      const e = (Math.random() - 0.3) * Math.PI * 0.6
      const sp = speed * (0.4 + Math.random() * 0.8)
      this.emit({
        x, y, z,
        vx: Math.cos(a) * Math.cos(e) * sp, vy: Math.sin(e) * sp + 1.5, vz: Math.sin(a) * Math.cos(e) * sp,
        color, size: size * (0.7 + Math.random() * 0.6), sizeEnd: 0.02, life: 0.25 + Math.random() * 0.3, gravity: 9, drag: 2
      })
    }
  }

  /** Soft expanding flash (muzzle, impact). */
  flash(x: number, y: number, z: number, color: string, size = 0.9, life = 0.12): void {
    this.emit({ x, y, z, color, size, sizeEnd: size * 1.6, life })
  }

  /**
   * The classic robot death: two rings of glowing orbs (one flat, one upright)
   * drifting outward and fading, plus a white core pop. Instantly recognisable.
   */
  orbBurst(x: number, y: number, z: number, color: string, scale = 1): void {
    this.flash(x, y, z, '#ffffff', 1.6 * scale, 0.18)
    this.flash(x, y, z, color, 2.4 * scale, 0.32)
    const n = 8
    for (let k = 0; k < n; k++) {
      const a = (k / n) * Math.PI * 2
      const sp = 3.2 * scale
      this.emit({ x, y, z, vx: Math.cos(a) * sp, vy: 0, vz: Math.sin(a) * sp, color, size: 0.55 * scale, sizeEnd: 0.4 * scale, life: 0.75, drag: 0.6 })
      this.emit({ x, y, z, vx: Math.cos(a) * sp * 0.7, vy: Math.sin(a) * sp * 0.7, vz: 0, color: '#ffffff', size: 0.38 * scale, sizeEnd: 0.2 * scale, life: 0.65, drag: 0.6 })
    }
    this.sparks(x, y, z, color, 12, 7, 0.16 * scale)
  }

  /** Rising ring of motes (level up, pickups, beam). */
  riseRing(x: number, y: number, z: number, color: string, r = 0.8, n = 16): void {
    for (let k = 0; k < n; k++) {
      const a = (k / n) * Math.PI * 2
      this.emit({ x: x + Math.cos(a) * r, y, z: z + Math.sin(a) * r, vy: 2.5 + Math.random() * 1.5, color, size: 0.22, sizeEnd: 0.05, life: 0.9 })
    }
  }
}

// ─── Sprites: shaped, stretched, turned ─────────────────────────────────────
//
// What a round soft dot cannot say: a spark that is a STREAK along the way it
// flies, the cut mark of a blade, the star of a blunt blow, a needle, a shard
// of ice, a bubble of venom. One instanced draw call for all of them; every
// shape is drawn in the fragment shader from the quad's own coordinates, so
// there is no texture to load and a shape is crisp at any size.
//
// A sprite either faces the camera at an angle (`rot`), or is ALIGNED: its
// long axis follows its velocity as the camera sees it, and it stretches with
// its speed. Colours are premultiplied, and `add` slides a sprite from plain
// alpha (0: dust, dark shadow-stuff) to additive (1: light).

export const SHAPE = {
  streak: 0, star: 1, slash: 2, ring: 3, needle: 4, shard: 5, bolt: 6, bubble: 7, cross: 8, puff: 9, claw: 10, dot: 11, band: 12, flame: 13,
  /** A shot's body: round at its head (+x), drawn out to a point behind, a white-hot eye in it. */
  comet: 14,
  /** Drawn like the characters, flat tones on ink: a cloud of dust or smoke, a tongue of flame, a straight stroke, a curl of wind (#322). */
  cloud: 15, blaze: 16, bar: 17, swoosh: 18,
  /** Living fire (`blaze` too): a churning ball with its flames torn off behind it (head at +x, aspect 0.5), and burning gas that cools to smoke. */
  fireball: 19, gas: 20,
  /** A round of aether: a slim glowing slug at the head (+x), the air it splits, two strands wound round its way behind it (aspect 0.3; `rot` is its clock). */
  slug: 21
} as const
export type Shape = (typeof SHAPE)[keyof typeof SHAPE]

const SPRITE_VERT = /* glsl */`
attribute vec4 iPos;    // xyz, w = length in metres
attribute vec4 iDir;    // xyz = world direction to align to (zero: use the angle), w = angle
attribute vec4 iColor;  // rgb, a
attribute vec4 iMisc;   // shape, aspect (width / length), additive 0..1, age 0..1
varying vec2 vUv;
varying vec4 vColor;
varying vec3 vMisc;
varying float vSeed;
void main() {
  vUv = position.xy;
  // (An aligned sprite has no use for its angle: fire takes it as its place in the noise, or its clock.)
  vSeed = iDir.w;
  vColor = iColor;
  vMisc = iMisc.xzw;
  vec4 mv = modelViewMatrix * vec4(iPos.xyz, 1.0);
  vec2 ax = vec2(cos(iDir.w), sin(iDir.w));
  if (dot(iDir.xyz, iDir.xyz) > 1e-6) {
    // The long axis follows the direction of travel as the camera sees it.
    vec2 d = (modelViewMatrix * vec4(iDir.xyz, 0.0)).xy;
    float l = length(d);
    if (l > 1e-5) ax = d / l;
  }
  vec2 up = vec2(-ax.y, ax.x);
  mv.xy += (ax * position.x + up * position.y * iMisc.y) * iPos.w * 0.5;
  gl_Position = projectionMatrix * mv;
}
`
const SPRITE_FRAG = /* glsl */`
varying vec2 vUv;
varying vec4 vColor;
uniform float uFxLight;
varying vec3 vMisc;
varying float vSeed;
${FIRE_GLSL}
/** Fire's three bodies: rgb and cover; glow: the light round it. */
vec4 fire(float shape, vec2 p, float age, out float glow) {
  glow = 0.0;
  if (shape < 16.5) {
    // A tongue of flame: broad at its foot (-x), torn to rags at its tip.
    float u = p.x * 0.5 + 0.5;
    float run = vSeed * 1.7 - age * 0.9;
    float a = fireAt(vec2(u * 0.3 + run, vSeed * 0.37 + p.y * 0.12)).r - 0.5;
    float y = p.y + a * 1.3 * u;
    float b = fireAt(vec2(u * 0.55 + run * 1.6, y * 0.32 + vSeed)).g - 0.5;
    float w = 0.8 * sin(3.14159 * pow(clamp(u, 0.0, 1.0), 0.6)) * (1.0 - 0.35 * u);
    float h = 1.0 - abs(y) / max(w, 0.02) + b * (0.7 + 1.5 * u) - 0.35 * u - 0.55 * age;
    float edge = smoothstep(1.0, 0.86, max(abs(p.x), abs(p.y)));
    return vec4(fireRamp(clamp(h * 1.05 + 0.08, 0.0, 1.0), vColor.rgb), smoothstep(-0.02, 0.2, h) * edge);
  }
  if (shape < 19.5) {
    // The ball. In half widths: x -2..2, the ball's middle at 1.08.
    vec2 q = vec2(p.x * 2.0, p.y);
    float s = clamp((1.08 - q.x) / 3.08, 0.0, 1.0);
    vec2 c = vec2(q.x - 1.08, q.y);
    float r = length(c) / 0.58;
    // Its skin bulges toward the eye, and all of it streams backwards.
    float bulge = 1.0 + 0.5 * min(r * r, 1.0);
    vec2 at = vec2(c.x * 0.2 * bulge + vSeed * 0.85, c.y * 0.24 * bulge + 0.21);
    float big = fireAt(at).r;
    float fine = fireAt(at * 1.9 + vec2(vSeed * 0.6, big * 0.22)).g;
    float n = big * 0.55 + fine * 0.45 - 0.5;
    float ball = 1.0 - r;
    // The tail: narrower and more torn the farther back.
    float y = q.y + (big - 0.5) * 1.5 * s;
    float tail = (1.0 - abs(y) / max(0.6 * pow(1.0 - s, 0.75), 0.02)) * step(0.001, s) - s * 0.75;
    float h = max(ball * 1.2, tail * 0.95) + n * (1.15 + 1.7 * s);
    float edge = smoothstep(1.0, 0.88, max(abs(p.x), abs(p.y)));
    float heart = smoothstep(0.7, 0.05, length(c - vec2(0.06, 0.0)) / 0.58) * 0.34;
    glow = 0.5 * pow(max(0.0, 1.0 - length(vec2(max(c.x, c.x * 0.45), c.y)) / 0.98), 2.0);
    return vec4(fireRamp(clamp(h * 0.7 + heart + 0.04 + n * 0.75, 0.0, 1.0), vColor.rgb), smoothstep(-0.02, 0.24, h) * edge);
  }
  // Burning gas: a billow that rolls, white-hot, orange, veins in the smoke, and is eaten away from its edge.
  vec2 o = vec2(vSeed * 0.731, vSeed * 0.417);
  float r = length(p);
  float big = fireAt(p * 0.2 + o - vec2(0.0, age * 0.12)).r;
  float fine = fireAt(p * 0.42 + o * 2.0 + vec2(big * 0.16, -age * 0.3)).g;
  float n = big * 0.6 + fine * 0.4 - 0.5;
  float d = (1.0 - r) * 1.25 + n * 1.5 - 0.06 - 1.05 * smoothstep(0.4, 1.0, age);
  float heat = d * 0.55 + 0.62 - age * 2.1 + n * 0.85;
  // (It turns with its angle; the light stays above it.)
  float up = p.x * sin(vSeed) + p.y * cos(vSeed);
  vec3 smoke = mix(vec3(0.012, 0.009, 0.01), vec3(0.085, 0.066, 0.062), clamp(0.45 + up * 0.4 + n * 1.3, 0.0, 1.0));
  glow = 0.3 * max(0.0, 1.0 - age * 2.4) * pow(max(0.0, 1.0 - r), 1.5);
  return vec4(mix(smoke, fireRamp(clamp(heat, 0.0, 1.0), vColor.rgb), smoothstep(-0.02, 0.2, heat)), smoothstep(0.0, 0.3, d) * mix(1.0, 0.5, smoothstep(0.25, 0.7, age)) * smoothstep(1.0, 0.92, r));
}
/**
 * The shapes with an edge (a star, a cut, a ring, a needle, a shard, a bolt, a bubble, a cross, a claw). x: how much is covered,
 * y: how much of that is the white-hot core. t: how thick it is drawn, 1 its ink line, less the body inside that line.
 */
vec2 edged(float shape, vec2 p, float r, float age, float t) {
  if (shape < 1.5) {
    // Four-point star.
    float d = sqrt(abs(p.x)) + sqrt(abs(p.y));
    float R = 0.7 + 0.3 * t;
    return vec2(smoothstep(R, R - 0.05, d), smoothstep(0.62, 0.52, d));
  } else if (shape < 2.5) {
    // The cut a blade leaves: a thin hard-edged lens.
    float w = max(0.2 * (1.0 - p.x * p.x), 1e-3) * t;
    return vec2(smoothstep(w, w * 0.82, abs(p.y)) * step(abs(p.x), 1.0), smoothstep(w * 0.6, w * 0.45, abs(p.y)));
  } else if (shape < 3.5) {
    // A ring that thins as it ages.
    float w = mix(0.12, 0.045, age);
    float d = abs(r - (1.0 - w));
    return vec2(smoothstep(w * t, w * t * 0.82, d), 0.0);
  } else if (shape < 4.5) {
    // Needle: a long thin diamond.
    float d = 0.12 * t * (1.0 - abs(p.x)) - abs(p.y);
    return vec2(smoothstep(0.0, 0.012, d), smoothstep(0.0, 0.01, 0.045 * (1.0 - abs(p.x)) - abs(p.y)));
  } else if (shape < 5.5) {
    // Shard: a six-armed crystal.
    float arm = pow(abs(cos(atan(p.y, p.x) * 3.0)), 7.0);
    float edge = (0.2 + 0.8 * arm) * (0.45 + 0.55 * t);
    return vec2(smoothstep(edge, edge * 0.9, r), smoothstep(edge * 0.5, edge * 0.3, r));
  } else if (shape < 6.5) {
    // Bolt: a zigzag.
    float z = abs(fract(p.x * 1.5 + 0.25) - 0.5) * 2.0 - 0.5;
    float y = p.y - z * 0.5 * (1.0 - abs(p.x));
    float w = 0.18 * (1.0 - abs(p.x) * 0.6) * t;
    return vec2(smoothstep(w, w * 0.8, abs(y)) * step(abs(p.x), 1.0), smoothstep(w * 0.55, w * 0.3, abs(y)));
  } else if (shape < 7.5) {
    // Bubble: a thin ring and a highlight.
    float hi = smoothstep(0.17, 0.13, length(p - vec2(-0.32, 0.36))) * step(t, 0.99);
    return vec2(smoothstep(0.13 * t, 0.10 * t, abs(r - 0.85)) + hi + 0.18 * step(r, 0.85) * step(t, 0.99), hi);
  } else if (shape < 8.5) {
    // Cross: a plus with tapered arms.
    float thin = min(abs(p.x), abs(p.y));
    float len = max(abs(p.x), abs(p.y));
    float w = 0.22 * (1.0 - len * 0.7) * t;
    return vec2(smoothstep(w, w * 0.8, thin) * step(len, 0.8 + 0.2 * t), smoothstep(w * 0.4, w * 0.2, thin));
  }
  if (shape > 14.5) {
    if (shape < 15.5) {
      // A cloud: five billows of different sizes, each lit on its upper left.
      float s = 0.78 + 0.22 * t;
      float o = 9.0, li = 9.0;
      for (int i = 0; i < 5; i++) {
        vec3 b = i == 0 ? vec3(0.0, 0.24, 0.6) : i == 1 ? vec3(-0.5, -0.02, 0.42) : i == 2 ? vec3(0.5, 0.0, 0.4) : i == 3 ? vec3(-0.18, -0.36, 0.48) : vec3(0.3, -0.36, 0.44);
        float w = b.z * s + 0.06 * (t - 0.6);
        o = min(o, length(p - b.xy) - w);
        li = min(li, max(length(p - b.xy - vec2(-0.07, 0.09)) - w * 0.62, 0.0) + (b.y < -0.1 ? 1.0 : 0.0));
      }
      return vec2(smoothstep(0.03, -0.03, o), 0.22 * smoothstep(0.04, 0.0, li));
    } else if (shape < 17.5) {
      // A stroke with square shoulders and pointed ends.
      float w = min(1.0, (1.0 - abs(p.x)) * 9.0) * (0.3 + 0.7 * t);
      return vec2(smoothstep(w, w * 0.84, abs(p.y)) * step(abs(p.x), 1.0), smoothstep(w * 0.5, w * 0.36, abs(p.y)));
    }
    // A curl: a stroke bent up at its head, thin at both ends.
    float bend = p.y - 0.55 * p.x * p.x + 0.3;
    float w = 0.26 * (1.0 - p.x * p.x) * (0.3 + 0.7 * t);
    float eye = abs(length(p - vec2(0.62, 0.2)) - 0.2) - 0.07 * t;
    return vec2(max(smoothstep(w, w * 0.8, abs(bend)) * step(abs(p.x), 1.0), smoothstep(0.0, -0.03, eye) * step(0.0, p.x)), smoothstep(w * 0.5, w * 0.3, abs(bend)));
  }
  if (shape > 13.5) {
    // Comet: a drop, round at its head (+x) and drawn out to a point.
    vec2 q = (p - vec2(0.2, 0.0)) / (0.5 + 0.5 * t) + vec2(0.2, 0.0);
    float u = clamp(q.x * 0.5 + 0.5, 0.0, 1.0);
    float w = 2.15 * pow(u, 0.95) * sqrt(1.0 - u);
    float eye = length((p - vec2(0.36, 0.0)) * vec2(1.0, 0.72));
    return vec2(smoothstep(w, w - 0.07, abs(q.y)) * step(abs(q.x), 1.0), max(smoothstep(0.27, 0.22, eye), 0.2 * smoothstep(0.62, 0.58, eye)));
  }
  // Claw: a crescent.
  float o = length(p - vec2(0.0, 0.42));
  float g = 0.12 * (1.0 - t);
  return vec2(smoothstep(1.0 - g, 0.96 - g, r) * smoothstep(0.84 + g, 0.88 + g, o) * step(p.y, 0.3 - g), 0.5 * smoothstep(0.98, 0.9, o));
}
void main() {
  vec2 p = vUv;
  float shape = vMisc.x;
  float age = vMisc.z;
  float r = length(p);
  float a = 0.0;
  // How much of the sprite is its white-hot core.
  float core = 0.0;
  if (shape > 20.5) {
    // In half widths: x -1..1 along its way, y to the same scale (a slug keeps its shape).
    vec2 q = vec2(p.x, p.y * 0.3);
    if (abs(q.y) > 0.05 + 0.26 * smoothstep(1.0, 0.2, p.x) ) discard;
    // The slug: a pointed nose, straight flanks, a flat foot.
    float u = (0.93 - q.x) / 0.5;
    float w = 0.052 * (1.0 - pow(max(0.0, 1.0 - u * 1.9), 2.0));
    float slug = max(abs(q.y) - w, max(q.x - 0.93, 0.43 - q.x));
    float body = smoothstep(0.006, -0.006, slug);
    float ring = body * smoothstep(0.016, 0.008, min(abs(q.x - 0.5), abs(q.x - 0.58)));
    float heart = smoothstep(-0.004, -0.03, slug);
    // Two strands wound round its way: one passes before the other, thinner and paler the farther behind.
    float back = clamp((0.43 - q.x) / 1.4, 0.0, 1.0);
    float on = step(q.x, 0.45) * (1.0 - smoothstep(0.55, 1.0, back));
    float turn = q.x * 17.0 + vSeed * 20.0;
    float wide = 0.028 + 0.085 * smoothstep(0.0, 0.5, back);
    float s1 = abs(q.y - sin(turn) * wide), s2 = abs(q.y + sin(turn) * wide);
    float thick = 0.02 * (1.0 - 0.6 * back);
    float near = cos(turn);
    float strands = max(smoothstep(thick, thick * 0.4, s1) * (0.72 + 0.28 * near), smoothstep(thick, thick * 0.4, s2) * (0.72 - 0.28 * near)) * on;
    // The straight thread in the middle: where it has just been.
    float thread = smoothstep(0.02 * (1.0 - back), 0.0, abs(q.y)) * on * 0.8 * (1.0 - back);
    // The air it splits: a bow wave, open behind.
    float bow = abs(abs(q.y) - (0.97 - q.x) * 0.42 - 0.012);
    bow = smoothstep(0.012, 0.0, bow) * smoothstep(0.42, 0.9, q.x) * step(q.x, 0.985) * 0.75;
    float ink = smoothstep(0.018, 0.006, slug) * (1.0 - body);
    float glow = exp(-pow(max(slug, 0.0) * 13.0, 1.0)) * 0.5 * vColor.a * uFxLight;
    float cover = clamp(max(max(body, ink * 0.8), max(strands, max(thread, bow))), 0.0, 1.0) * vColor.a;
    vec3 col = mix(vColor.rgb, vec3(1.0), clamp(max(max(heart, ring), max(thread, bow * 0.6)) + strands * 0.25, 0.0, 1.0));
    col = mix(col, vColor.rgb * 0.12, ink * (1.0 - max(strands, thread)));
    glow *= 1.0 - cover;
    if (cover + glow < 0.004) discard;
    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
    gl_FragColor = vec4(gl_FragColor.rgb * cover + vColor.rgb * glow, cover + glow * 0.3);
    return;
  }
  if ((shape > 15.5 && shape < 16.5) || shape > 18.5) {
    // Fire holds its own shape, without a line round it: a dark red rim keeps it apart from snow.
    // (What no flame can reach is thrown away before the noise is read: half of a quad, on a chipless device half the cost.)
    if (shape > 19.5 ? length(p) > 1.0 : shape > 18.5 ? abs(p.y) > 0.38 + 0.31 * (p.x + 1.0) : abs(p.y) > 1.05 - 0.45 * p.x) discard;
    float glow;
    vec4 f = fire(shape, p, age, glow);
    float cover = f.a * smoothstep(0.0, 0.6, vColor.a);
    glow *= vColor.a * uFxLight * (1.0 - cover);
    if (cover + glow < 0.004) discard;
    gl_FragColor = vec4(f.rgb, 1.0);
    #include <colorspace_fragment>
    gl_FragColor = vec4(gl_FragColor.rgb * cover + vColor.rgb * glow, cover);
    return;
  }
  if (shape < 0.5) {
    // Streak: a lens along x, brightest at the head.
    float w = max(0.9 * (1.0 - p.x * p.x), 1e-3);
    a = smoothstep(w, w * 0.25, abs(p.y)) * step(abs(p.x), 1.0);
    core = smoothstep(w * 0.45, 0.0, abs(p.y)) * smoothstep(-0.6, 0.8, p.x);
  } else if (shape < 8.5 || (shape > 9.5 && shape < 10.5) || shape > 13.5) {
    // A shape with an edge covers what is behind it, inside an ink line: as light alone it burned out to white on snow and sand.
    // It goes by growing thin, not by turning to glass: half-seen ink is only mud. (A bubble is glass.)
    bool glass = shape > 6.5 && shape < 7.5;
    float left = glass || (shape > 13.5 && shape < 14.5) ? 1.0 : smoothstep(0.0, 0.8, vColor.a);
    float seen = glass ? vColor.a : smoothstep(0.0, 0.3, vColor.a);
    vec2 ink = edged(shape, p, r, age, 0.35 + 0.65 * left);
    vec2 body = edged(shape, p, r, age, 0.6 * (0.35 + 0.65 * left));
    vec3 lit = mix(vColor.rgb, vec3(1.0), clamp(body.y, 0.0, 1.0) * (vMisc.y * uFxLight));
    float cover = clamp(max(ink.x * 0.8, body.x), 0.0, 1.0) * seen;
    gl_FragColor = vec4(mix(vColor.rgb * 0.06 + vec3(0.008, 0.006, 0.02), lit, clamp(body.x, 0.0, 1.0)), 1.0);
    #include <colorspace_fragment>
    gl_FragColor = vec4(gl_FragColor.rgb * cover, cover);
    return;
  } else if (shape < 9.5) {
    // Puff: a soft cloud, no core.
    a = smoothstep(1.0, 0.25, r) * 0.75;
  } else if (shape < 11.5) {
    // Dot: a soft glow.
    a = smoothstep(1.0, 0.0, r);
    a *= a;
    core = smoothstep(0.45, 0.0, r);
  } else if (shape < 12.5) {
    // Band: a soft-edged bar that does not taper, so a chain of them laid end
    // to end along a flight is one smooth ribbon (no beads where they meet).
    a = smoothstep(1.0, 0.45, abs(p.y)) * smoothstep(1.0, 0.55, abs(p.x));
    core = smoothstep(0.4, 0.0, abs(p.y)) * smoothstep(1.0, 0.6, abs(p.x));
  } else {
    // Flame: a tongue of fire, round at its foot (-x) and drawn out to a point
    // (+x), its edge licking from side to side as it ages. Its heart is a hot
    // yellow (not white: a heap of them is a fire, not a lamp), and it reddens
    // as it burns out.
    float t = p.x * 0.5 + 0.5;
    float w = 0.9 * sin(3.14159 * pow(t, 0.52)) * (1.0 - 0.25 * t);
    float y = p.y - 0.22 * t * sin(t * 5.5 - age * 16.0);
    a = smoothstep(w, w * 0.45, abs(y)) * smoothstep(0.0, 0.07, t);
    core = smoothstep(w * 0.62, 0.0, abs(y)) * smoothstep(0.85, 0.12, t);
  }
  a = clamp(a, 0.0, 1.0) * vColor.a;
  float fl = step(12.5, shape);
  // (A flame's heart is yellow however much of it is light: it is drawn mostly as matter, so a heap of them stays red and orange.)
  vec3 col = mix(vColor.rgb, mix(vec3(1.0), vec3(1.0, 0.86, 0.42), fl), clamp(core, 0.0, 1.0) * mix((vMisc.y * uFxLight), 0.85, fl));
  col *= mix(vec3(1.0), vec3(0.84, 0.42, 0.22), fl * smoothstep(0.4, 1.0, age));
  gl_FragColor = vec4(col * a, a * (1.0 - (vMisc.y * uFxLight)));
  #include <colorspace_fragment>
  // Matter (smoke, dust, a ribbon) is weighed by its cover AFTER the colour's curve: before it, grey smoke came out white.
  if (fl < 0.5) {
    vec3 light = gl_FragColor.rgb;
    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
    gl_FragColor = vec4(mix(gl_FragColor.rgb * a, light, (vMisc.y * uFxLight)), a * (1.0 - (vMisc.y * uFxLight)));
  }
}
`

export interface SpriteSpec {
  x: number
  y: number
  z: number
  vx?: number
  vy?: number
  vz?: number
  color: Color | string
  /** Length in metres (the long side), and what it ends at. */
  size: number
  sizeEnd?: number
  /** Width as a share of the length (1 = square). */
  aspect?: number
  life: number
  shape: Shape
  /** Angle on screen, radians, and its turn rate. Ignored when `align` is on. */
  rot?: number
  spin?: number
  /** Long axis along the velocity; `stretch` adds length per m/s of speed. */
  align?: boolean
  stretch?: number
  /** A fixed world direction to lie along instead (a cut mark across a blow). */
  dx?: number
  dy?: number
  dz?: number
  gravity?: number
  drag?: number
  /** 1 = light (additive), 0 = matter (plain alpha). Default 1. */
  add?: number
  /** Hold full strength this long (0..1 of life) before fading. Default 0.25. */
  hold?: number
}

export class Sprites {
  readonly mesh: Mesh
  private cap: number
  private n = 0
  private pos: Float32Array
  private dir: Float32Array
  private col: Float32Array
  private misc: Float32Array
  private vel: Float32Array
  private life: Float32Array
  private maxLife: Float32Array
  private s0: Float32Array
  private s1: Float32Array
  private grav: Float32Array
  private drag: Float32Array
  private spin: Float32Array
  private stretch: Float32Array
  private hold: Float32Array
  /** 0 angle, 1 velocity-aligned, 2 fixed direction. */
  private mode: Uint8Array
  private attrs: InstancedBufferAttribute[]
  private geo: InstancedBufferGeometry
  private tmp = new Color()

  constructor(capacity = 320) {
    this.cap = capacity
    const f = (w: number): Float32Array => new Float32Array(capacity * w)
    this.pos = f(4)
    this.dir = f(4)
    this.col = f(4)
    this.misc = f(4)
    this.vel = f(3)
    this.life = f(1)
    this.maxLife = f(1)
    this.s0 = f(1)
    this.s1 = f(1)
    this.grav = f(1)
    this.drag = f(1)
    this.spin = f(1)
    this.stretch = f(1)
    this.hold = f(1)
    this.mode = new Uint8Array(capacity)
    const g = new InstancedBufferGeometry()
    g.setAttribute('position', new BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3))
    g.setIndex([0, 1, 2, 0, 2, 3])
    this.attrs = [this.pos, this.dir, this.col, this.misc].map((arr) => {
      const a = new InstancedBufferAttribute(arr, 4)
      a.setUsage(DynamicDrawUsage)
      return a
    })
    g.setAttribute('iPos', this.attrs[0]!)
    g.setAttribute('iDir', this.attrs[1]!)
    g.setAttribute('iColor', this.attrs[2]!)
    g.setAttribute('iMisc', this.attrs[3]!)
    g.instanceCount = 0
    this.geo = g
    const m = new ShaderMaterial({
      uniforms: { uFxLight: fxLight, uFire: { value: fireNoise() } }, vertexShader: SPRITE_VERT, fragmentShader: SPRITE_FRAG, transparent: true, depthWrite: false, side: DoubleSide,
      blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor
    })
    this.mesh = new Mesh(g, m)
    this.mesh.frustumCulled = false
    this.mesh.renderOrder = 8
    // Left visible (and empty) until the first update, so the zone's warm-up
    // render compiles its program rather than the first blow of a fight.
  }

  get count(): number {
    return this.n
  }

  emit(s: SpriteSpec): void {
    let i: number
    if (this.n < this.cap) i = this.n++
    else i = Math.floor(Math.random() * this.cap) // pool full: recycle a random slot
    const i4 = i * 4
    this.pos[i4] = s.x
    this.pos[i4 + 1] = s.y + groundAt(s.x, s.z)
    this.pos[i4 + 2] = s.z
    this.pos[i4 + 3] = s.size
    this.vel[i * 3] = s.vx ?? 0
    this.vel[i * 3 + 1] = s.vy ?? 0
    this.vel[i * 3 + 2] = s.vz ?? 0
    const fixed = s.dx !== undefined || s.dy !== undefined || s.dz !== undefined
    this.mode[i] = fixed ? 2 : s.align ? 1 : 0
    this.dir[i4] = fixed ? (s.dx ?? 0) : s.align ? (s.vx ?? 0) : 0
    this.dir[i4 + 1] = fixed ? (s.dy ?? 0) : s.align ? (s.vy ?? 0) : 0
    this.dir[i4 + 2] = fixed ? (s.dz ?? 0) : s.align ? (s.vz ?? 0) : 0
    this.dir[i4 + 3] = s.rot ?? 0
    const c = typeof s.color === 'string' ? this.tmp.set(s.color) : s.color
    this.col[i4] = c.r
    this.col[i4 + 1] = c.g
    this.col[i4 + 2] = c.b
    this.col[i4 + 3] = 1
    this.misc[i4] = s.shape
    this.misc[i4 + 1] = s.aspect ?? 1
    this.misc[i4 + 2] = s.add ?? 1
    this.misc[i4 + 3] = 0
    this.life[i] = s.life
    this.maxLife[i] = s.life
    this.s0[i] = s.size
    this.s1[i] = s.sizeEnd ?? s.size
    this.grav[i] = s.gravity ?? 0
    this.drag[i] = s.drag ?? 0
    this.spin[i] = s.spin ?? 0
    this.stretch[i] = s.stretch ?? 0
    this.hold[i] = s.hold ?? 0.25
  }

  // ─── A pool redrawn from scratch each frame ───
  // What lives exactly as long as a frame (the head of a projectile in flight):
  // `begin`, a `stamp` per sprite, `end`. Such a pool is never `update`d.

  begin(): void { this.n = 0 }

  /** One sprite for this frame only, at full strength times `alpha`. */
  stamp(s: SpriteSpec, alpha = 1): void {
    if (this.n >= this.cap) return
    this.emit(s)
    const i4 = (this.n - 1) * 4
    if (s.align) {
      const vx = s.vx ?? 0
      const vy = s.vy ?? 0
      const vz = s.vz ?? 0
      this.pos[i4 + 3] = s.size + Math.sqrt(vx * vx + vy * vy + vz * vz) * (s.stretch ?? 0)
    }
    this.col[i4 + 3] = alpha
  }

  end(): void {
    this.geo.instanceCount = this.n
    this.mesh.visible = this.n > 0
    if (this.n === 0) return
    for (const a of this.attrs) {
      a.clearUpdateRanges()
      a.addUpdateRange(0, this.n * 4)
      a.needsUpdate = true
    }
  }

  update(dt: number): void {
    let i = 0
    while (i < this.n) {
      this.life[i] = this.life[i]! - dt
      if (this.life[i]! <= 0) {
        this.kill(i)
        continue
      }
      const k = 1 - this.life[i]! / this.maxLife[i]!
      const i3 = i * 3
      const i4 = i * 4
      const d = Math.max(0, 1 - this.drag[i]! * dt)
      const vx = (this.vel[i3] = this.vel[i3]! * d)
      const vy = (this.vel[i3 + 1] = this.vel[i3 + 1]! * d - this.grav[i]! * dt)
      const vz = (this.vel[i3 + 2] = this.vel[i3 + 2]! * d)
      this.pos[i4] = this.pos[i4]! + vx * dt
      this.pos[i4 + 1] = this.pos[i4 + 1]! + vy * dt
      this.pos[i4 + 2] = this.pos[i4 + 2]! + vz * dt
      let size = this.s0[i]! + (this.s1[i]! - this.s0[i]!) * k
      if (this.mode[i] === 1) {
        this.dir[i4] = vx
        this.dir[i4 + 1] = vy
        this.dir[i4 + 2] = vz
        size += Math.sqrt(vx * vx + vy * vy + vz * vz) * this.stretch[i]!
      } else if (this.mode[i] === 0) {
        this.dir[i4 + 3] = this.dir[i4 + 3]! + this.spin[i]! * dt
      }
      this.pos[i4 + 3] = size
      const h = this.hold[i]!
      this.col[i4 + 3] = k < h ? 1 : Math.pow(1 - (k - h) / (1 - h), 1.4)
      this.misc[i4 + 3] = k
      i++
    }
    this.geo.instanceCount = this.n
    this.mesh.visible = this.n > 0
    if (this.n === 0) return
    for (const a of this.attrs) {
      a.clearUpdateRanges()
      a.addUpdateRange(0, this.n * 4)
      a.needsUpdate = true
    }
  }

  private kill(i: number): void {
    const last = --this.n
    if (i === last) return
    const copy = (arr: Float32Array | Uint8Array, w: number): void => {
      for (let c = 0; c < w; c++) arr[i * w + c] = arr[last * w + c]!
    }
    copy(this.pos, 4)
    copy(this.dir, 4)
    copy(this.col, 4)
    copy(this.misc, 4)
    copy(this.vel, 3)
    for (const arr of [this.life, this.maxLife, this.s0, this.s1, this.grav, this.drag, this.spin, this.stretch, this.hold]) copy(arr, 1)
    copy(this.mode, 1)
  }

  clear(): void {
    this.n = 0
    this.geo.instanceCount = 0
    this.mesh.visible = false
  }

  dispose(): void {
    this.geo.dispose()
    ;(this.mesh.material as ShaderMaterial).dispose()
  }
}
