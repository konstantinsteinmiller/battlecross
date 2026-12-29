import {
  BufferAttribute, Color, DoubleSide, DynamicDrawUsage, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, ShaderMaterial,
  type Object3D
} from 'three'
import type { Action, Telegraph, Unit } from '../sim/types'
import { CHARGED_TELE } from '../data/enemies'
import { GROUND_GLSL, withGround } from './ground'
import { PEN_GLSL, calmMarks } from './tellPen'

const vec3 = (c: readonly number[]): string => `vec3(${c.map(n => n.toFixed(2)).join(', ')})`

/**
 * ─── Ground attack previews, and every other flat mark ───────────────────────
 *
 * The warning under an attack before it lands (roadmap #43), in the language of `tellPen.ts`. Two questions, and the drawing
 * answers each with a different part of itself:
 *
 *   WHERE   the rim on its ink line: the exact edge of the hit. An enemy's has teeth pointing in; the hero's side strikes inside
 *           smooth blue guards, so nobody dodges their own meteor;
 *   WHEN    a fuller wash that sweeps from where the blow starts to that rim and meets it on the frame it lands; the last fifth of
 *           the wait beats, and the landing is a short flash that hands over to the hit effect.
 *
 * Lanes carry arrows that run the way the blow will; so does a blast out of its own middle.
 *
 * A preview is CANCELLED (it fades without a flash) when its caster dies, is stunned or otherwise loses the action: the sim says
 * nothing when that happens, so the caster's action is polled.
 *
 * The same mesh draws what the effects lay on the ground (`stamp`, written anew each frame by `vfx.ts`): rings that run out,
 * standing fields, a boss's presence, the crescent of a sweep. All of it is ONE draw call: instances of one quad, the shape cut
 * out in the fragment shader. The quad is a fine grid whose every vertex is set down on the ground's height (`gfx/ground.ts`), so
 * a slam on a hillside lies on the hill instead of cutting into it.
 */

/** Shapes past the four previews: what `stamp` can lay down. */
export const MARK = { ring: 4, field: 5, presence: 6, crescent: 7, breath: 8 } as const

const VERT = /* glsl */`
${GROUND_GLSL}
attribute vec4 iA;   // x, z, heading, lift
attribute vec4 iB;   // shape (0 circle, 1 cone, 2 line, 3 frame, 4 ring, 5 field, 6 presence, 7 crescent, 8 breath), radius / length / half the outer width, half-angle / half-width / band, spare
attribute vec4 iC;   // progress 0..1, flash 0..1, alpha, flags (1 hero's side, 2 boss, 4 charged, 8 out of its own middle)
attribute vec3 iD;   // colour (shapes from 4 on)
varying vec2 vP;
varying vec4 vB;
varying vec4 vC;
varying vec3 vD;
void main() {
  vB = iB;
  vC = iC;
  vD = iD;
  float r = iB.y;
  float m = 0.35;
  vec2 half_ = vec2(r + m);
  vec2 mid = vec2(0.0);
  if (iB.x > 2.5 && iB.x < 6.5) {
    // A frame, a ring, a field: the square it stands in, like a circle's.
  } else if (iB.x > 1.5 && iB.x < 2.5) {
    half_ = vec2(iB.z + m, r * 0.5 + m);
    mid = vec2(0.0, r * 0.5);
  } else if (iB.x > 0.5 && iB.z < 1.5) {
    half_ = vec2(r * sin(iB.z) + m, r * 0.5 + m);
    mid = vec2(0.0, r * 0.5);
  }
  vec2 p = mid + position.xy * half_;
  vP = p;
  // Local +y runs along the heading: (sin a, cos a) on the ground.
  float s = sin(iA.z);
  float c = cos(iA.z);
  vec3 world = vec3(iA.x + p.x * c + p.y * s, iA.w, iA.y - p.x * s + p.y * c);
  world.y += groundY(world.xz);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(world, 1.0);
}
`

export const FRAG = /* glsl */`
uniform float uTime;
uniform float uCalm;
varying vec2 vP;
varying vec4 vB;
varying vec4 vC;
varying vec3 vD;
${PEN_GLSL}

// What has landed or stands there: a ring running out, a field, a boss's presence, a sweep.
vec4 laid(float shape, float l, float a, float px, float time) {
  float r = vB.y;
  float k = vC.x;
  float ink = inkW(px);
  if (shape < 4.5) {
    // A ring that runs out: it thins and breaks up as it spends itself. (Its ink thins with it: a spark's ring is no wheel.)
    float wide = max((0.05 + 0.055 * r) * (1.0 - 0.75 * k), px * 1.5);
    float d = max(l - r, r - wide - l);
    float n = floor(5.0 + 1.5 * r);
    float x = abs(fract(a / TAU * n + vB.w) - 0.5) * 2.0;
    d = max(d, (x - 1.15 + 0.75 * k) * l * 3.14159 / n);
    float body = cover(d - px * 0.35, px);
    float i = cover(d - min(ink, 0.02 + wide * 0.45) - px * 0.5, px) * 0.72;
    return vec4(mix(PEN_INK, mix(vD, vec3(1.0), 0.06), body), max(i, body * 0.96) * (1.0 - k * k * k));
  }
  if (shape < 5.5) {
    // A standing field: an enemy's keeps its teeth out for as long as it burns, the hero's is three long smooth arcs.
    float d = l - r;
    float rim = penRim(r);
    float s = max(d, -d - rim);
    if (vB.z > 0.5) s = min(s, max(d, penTeeth(l, a / TAU + time * 0.012, floor(6.0 + 2.6 * r), r, rim, 0.12 + 0.08 * min(r, 4.0))));
    else s = max(s, (abs(fract(a / TAU * 3.0 + time * 0.05) - 0.5) * 2.0 - 0.8) * l * TAU / 6.0);
    // Three waves of it wash slowly out to the rim.
    float w = fract(l / r * 1.5 - time * 0.35);
    float inside = cover(d, px);
    float f = inside * (0.17 + 0.10 * step(0.55, w));
    return penPaint(vD, f, 0.0, cover(s - ink - px * 0.5, px), cover(s - px * 0.35, px), 0.0);
  }
  if (shape < 6.5) {
    // A boss stands here: two thin broken rings that turn against each other. No teeth: it is no blow.
    float o = max(abs(l - r) - 0.035, (abs(fract(a / TAU * 4.0 + time * 0.03) - 0.5) * 2.0 - 0.72) * l * TAU / 8.0);
    float q = r * 0.84;
    float in_ = max(abs(l - q) - 0.02, (abs(fract(a / TAU * 12.0 - time * 0.06) - 0.5) * 2.0 - 0.5) * l * TAU / 24.0);
    // A small diamond in each gap of the outer one.
    float g = (fract(a / TAU * 4.0 + time * 0.03 + 0.5) - 0.5) * TAU / 4.0;
    float dia = abs(l * cos(g) - r) + abs(l * sin(g)) - 0.13;
    float s = min(min(o, in_), dia);
    return penPaint(vD, 0.12 * cover(l - r, px), 0.0, cover(s - ink * 0.75 - px * 0.5, px), cover(s - px * 0.35, px), 0.0);
  }
  if (shape < 7.5) {
    // The crescent a sweep cuts: thick in its middle, drawn out to nothing at both ends, its edge white.
    float t = clamp(abs(a) / vB.z, 0.0, 1.0);
    float thick = r * 0.34 * cos(t * 1.5708) * (1.0 - 0.55 * k);
    float d = max(max(l - r, r - thick - l), (abs(a) - vB.z) * l);
    float body = cover(d - px * 0.35, px);
    float i = cover(d - ink - px * 0.5, px) * 0.7;
    float edge = cover(r - thick * 0.32 - l, px);
    return vec4(mix(PEN_INK, mix(vD, vec3(1.0), 0.15 + 0.7 * edge), body), max(i, body * 0.95) * (1.0 - k * k));
  }
  // A breath's ground, under the flames: a flat wash, no line.
  float d = max(l - r, l * sin(clamp(abs(a) - vB.z, -1.5, 1.5)));
  return vec4(vD, 0.32 * cover(d, max(px, 0.05)) * (1.0 - k));
}

void main() {
  vec2 p = vP;
  float shape = floor(vB.x + 0.5);
  float r = vB.y;
  float w = vB.z;
  float l = length(p);
  float a = atan(p.x, p.y);
  // Half a pixel, in metres. (Off the plain position: a derivative across an angle's or a fract's jump draws a seam.)
  float px = max(max(fwidth(p.x), fwidth(p.y)), 0.0005) * 0.6;
  float time = uCalm > 0.5 ? 0.0 : uTime;
  vec4 c;
  if (shape > 3.5) {
    c = laid(shape, l, a, px, time);
  } else {
    // The flags arrive interpolated: round before reading the bits (a bare mod() of 2.0 ± an epsilon flips between the two sides'
    // colours line by line).
    float flags = floor(vC.w + 0.5);
    bool ally = mod(flags, 2.0) > 0.5;
    bool boss = mod(floor(flags / 2.0), 2.0) > 0.5;
    // A boss's charged blow (#147): dark red at the caster, violet at the far edge.
    bool charged = mod(floor(flags / 4.0), 2.0) > 0.5;
    bool blast = flags > 7.5;
    float k = vC.x;
    // The last fifth of the wait beats.
    float hot = k > 0.8 && k < 1.0 && uCalm < 0.5 ? 0.5 + 0.5 * sin(uTime * 26.0) : 0.0;
    float rim = penRim(min(r, shape > 1.5 && shape < 2.5 ? w * 2.0 : r)) * (boss ? 1.2 : 1.0);
    float bite = (0.14 + 0.10 * min(r, 4.0)) * (0.7 + 0.3 * k) * (boss ? 1.3 : 1.0);
    float d;     // metres outside the area: its zero is the edge of the hit
    float s;     // metres outside what is drawn
    float run;   // metres past the front that comes
    float along; // 0 where the blow starts, 1 at its far edge
    float arrows = 1.0;
    if (shape > 2.5) {
      // A square frame, its inside cut out: the band a wall rises on. It fills from its inner edge outward.
      float m = max(abs(p.x), abs(p.y));
      d = max(m - r, (r - w) - m);
      s = max(d, -d - rim);
      along = clamp((m - (r - w)) / w, 0.0, 1.0);
      run = m - (r - w) - k * w;
      float side = abs(p.x) > abs(p.y) ? p.y : p.x;
      if (!ally) s = min(s, max(d, (r - rim - min(bite, w * 0.45) * max(0.0, 1.0 - abs(fract(side * 1.3) - 0.5) * 3.8) - m) * 0.72));
    } else if (shape > 1.5) {
      // A lane: arrows the way it comes, short teeth along both sides of an enemy's.
      vec2 e = vec2(abs(p.x) - w, abs(p.y - r * 0.5) - r * 0.5) + 0.1;
      d = length(max(e, 0.0)) + min(max(e.x, e.y), 0.0) - 0.1;
      s = max(d, -d - rim);
      along = clamp(p.y / r, 0.0, 1.0);
      run = p.y - k * r;
      if (!ally) s = min(s, max(d, (w - rim - min(0.2, w * 0.3) * smoothstep(0.4, 0.6, w) * max(0.0, 1.0 - abs(fract(p.y * 1.25) - 0.5) * 3.8) - abs(p.x)) * 0.72));
      arrows = penArrows(abs(p.x), p.y, w, rim, r - rim, time);
    } else {
      d = l - r;
      if (shape > 0.5) d = max(d, l * sin(clamp(abs(a) - w, -1.5, 1.5)));
      s = max(d, -d - rim);
      along = l / r;
      run = l - k * r;
      float n = floor(6.0 + 2.6 * r);
      if (!ally) s = min(s, max(d, penTeeth(l, a / TAU + (shape < 0.5 ? time * 0.02 : 0.5 / n), n, r, rim, bite)));
      else if (shape < 0.5) s = max(s, (abs(fract(a / TAU * 4.0 + time * 0.05) - 0.5) * 2.0 - 0.86) * l * TAU / 8.0);
      if (blast) {
        // Rows of arrows run out of the middle, two to a row; a cone's stand evenly between its sides.
        float open = shape > 0.5 ? 2.0 * w : TAU;
        float m = max(1.0, floor(open / TAU * (5.0 + r) + 0.5));
        float x = abs(fract(a / open * m + (shape > 0.5 && mod(m, 2.0) > 0.5 ? 0.5 : 0.0)) - 0.5) / m * open * l;
        // (A big one gets more arrows, not bigger ones.)
        float ar = min(r, 5.0);
        float gap = 0.42 * ar;
        float v = (fract((l + x * 0.8) / gap - time * (0.5 + 0.4 * r / max(r, 3.0))) - 0.5) * gap;
        arrows = max(max(abs(v) - 0.032 * ar, x - 0.075 * ar), max(l - 0.76 * r, 0.24 * ar - l));
        if (shape > 0.5) arrows = max(arrows, l * sin(clamp(abs(a) - w, -1.5, 1.5)) + 0.1);
      }
    }
    vec3 col = ally ? PEN_ALLY : PEN_FOE;
    if (charged) {
      col = mix(${vec3(CHARGED_TELE.near)}, ${vec3(CHARGED_TELE.far)}, clamp(along, 0.0, 1.0));
      col = mix(col, ${vec3(CHARGED_TELE.rim)}, 0.18 * cover(s, px));
    }
    float ink = inkW(px);
    float inside = cover(d, px);
    float line = cover(abs(run + 0.035) - 0.035, px) * step(k, 0.985) * step(0.015, k) * inside;
    float b = max(cover(s - px * 0.35, px), cover(arrows, px) * 0.88);
    float i = max(cover(s - ink - px * 0.5, px), cover(arrows - ink * 0.7, px) * 0.8);
    c = penPaint(col, inside * penFill(cover(run, px), hot), line, i, b, hot);
    // The landing: the whole shape goes pale for a beat.
    float flash = vC.y * inside;
    c.rgb = mix(c.rgb, vec3(1.0), flash * 0.8);
    c.a = max(c.a, flash * 0.72);
  }
  c.a *= vC.z;
  if (c.a < 0.004) discard;
  gl_FragColor = c;
  #include <colorspace_fragment>
}
`

interface Tele {
  live: boolean
  shape: number
  x: number
  z: number
  a: number
  r: number
  w: number
  flags: number
  /** Sim time it was raised at, how far in it is, and how long it runs. */
  t0: number
  t: number
  dur: number
  /** Seconds since it landed (−1: still waiting). */
  landed: number
  /** Seconds since it was cancelled (−1: it was not). */
  cancelled: number
  /** The caster, the action it began with, and how long that action must hold. */
  caster: Unit | null
  action: Action | null
  wind: number
  /** The unit it tracks, and how long (seconds) until it locks in place. */
  follow: Unit | null
  lock: number
  /** A line that is still being aimed (the first level's volleys, `sim/gorge.ts`): until it locks it runs from the bow to the mark
   *  the sim keeps moving, and `over` metres on past it. */
  aim: { x0: number; z0: number; x1: number; z1: number } | null
  over: number
}

const upload = (at: InstancedBufferAttribute, n: number): void => {
  at.clearUpdateRanges()
  at.addUpdateRange(0, n)
  at.needsUpdate = true
}

const FLASH = 0.16
const FADE = 0.18
const _c = new Color()
/** Numbers a stamped mark is kept in. */
const STAMP = 14
/** Grid steps across a preview (a 10 m slam: a vertex every 1.4 m). */
const TESS = 16

export class Telegraphs {
  readonly mesh: Mesh
  private list: Tele[] = []
  private geo: InstancedBufferGeometry
  private mat: ShaderMaterial
  private a!: InstancedBufferAttribute
  private b!: InstancedBufferAttribute
  private c!: InstancedBufferAttribute
  private d!: InstancedBufferAttribute
  /** This frame's stamped marks, `STAMP` numbers each: x, z, heading, lift, shape, r, w, spare, progress, alpha, r, g, b, –. */
  private marks = new Float32Array(48 * STAMP)
  private nMarks = 0
  private cap = 0
  private time = 0

  constructor(scene: Object3D) {
    const g = new InstancedBufferGeometry()
    // A grid rather than one quad: each vertex is set down on the ground.
    const N = TESS
    const pos: number[] = []
    const idx: number[] = []
    for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) pos.push((i / N) * 2 - 1, (j / N) * 2 - 1, 0)
    for (let j = 0; j < N; j++) {
      for (let i = 0; i < N; i++) {
        const a = j * (N + 1) + i
        idx.push(a, a + 1, a + N + 2, a, a + N + 2, a + N + 1)
      }
    }
    g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3))
    g.setIndex(idx)
    this.geo = g
    this.grow(24)
    this.mat = new ShaderMaterial({
      uniforms: withGround({ uTime: { value: 0 }, uCalm: { value: calmMarks() ? 1 : 0 } }), vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, side: DoubleSide,
      // A nudge toward the camera: ground decals a few centimetres up must not cut through it.
      polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3
    })
    this.mesh = new Mesh(g, this.mat)
    this.mesh.frustumCulled = false
    // Above every burst and spark (8 and 9): the next blow's mark is read through the last one's light (#fix-3).
    this.mesh.renderOrder = 10
    // Left visible (and empty) until the first update: the zone's warm-up
    // render then compiles its program, not the first telegraph of a fight.
    scene.add(this.mesh)
  }

  /** More room (a boss's barrage on top of a meteor shower): never drop one. */
  private grow(cap: number): void {
    this.cap = cap
    const mk = (size = 4): InstancedBufferAttribute => {
      const at = new InstancedBufferAttribute(new Float32Array(cap * size), size)
      at.setUsage(DynamicDrawUsage)
      return at
    }
    this.a = mk()
    this.b = mk()
    this.c = mk()
    this.d = mk(3)
    this.geo.setAttribute('iA', this.a)
    this.geo.setAttribute('iB', this.b)
    this.geo.setAttribute('iC', this.c)
    this.geo.setAttribute('iD', this.d)
  }

  /**
   * Raise a preview. `caster` is the unit whose action it belongs to (null:
   * nobody's); `now` is the SIM's clock. The fill runs on that clock, not the
   * frame's: a hit-stop slows the sim and the effects by different amounts,
   * and the fill must still arrive exactly when the blow does.
   */
  add(t: Telegraph, caster: Unit | null, now: number, follow: Unit | null = null, aim: { x0: number; z0: number; x1: number; z1: number } | null = null, over = 0): void {
    let e = this.list.find(q => !q.live)
    if (!e) {
      e = { live: false, shape: 0, x: 0, z: 0, a: 0, r: 1, w: 0, flags: 0, t0: 0, t: 0, dur: 1, landed: -1, cancelled: -1, caster: null, action: null, wind: 0, follow: null, lock: 0, aim: null, over: 0 }
      this.list.push(e)
    }
    e.live = true
    e.shape = t.shape === 'circle' ? 0 : t.shape === 'cone' ? 1 : t.shape === 'frame' ? 3 : 2
    e.x = t.x
    e.z = t.z
    e.a = t.a
    e.r = t.r
    e.w = t.w
    // Out of its own middle: a slam's circle stands under whoever slams (never one thrown at a mark elsewhere), a charged cone.
    const blast = t.team !== 0 && ((t.shape === 'circle' && !!caster && Math.hypot(caster.x - t.x, caster.z - t.z) < 0.5) || (t.shape === 'cone' && !!t.charged))
    e.flags = (t.team === 0 ? 1 : 0) + (t.charged ? 6 : caster && caster.rank === 'boss' ? 2 : 0) + (blast ? 8 : 0)
    e.t0 = now
    e.t = 0
    e.dur = Math.max(0.05, t.dur)
    e.landed = -1
    e.cancelled = -1
    e.caster = caster
    e.action = caster ? caster.action : null
    e.wind = t.wind ?? 0
    e.follow = follow
    e.lock = t.lock ?? 0
    e.aim = aim
    e.over = over
  }

  /**
   * Lay a mark down for THIS frame (call it again in the next): a ring, a field, a presence, a crescent, a breath's ground
   * (`MARK`). `w` and `spare` are the shape's own (see the shader), `k` how far through its life it is.
   */
  stamp(shape: number, x: number, z: number, a: number, lift: number, r: number, w: number, spare: number, k: number, alpha: number, color: Color | string): void {
    const o = this.nMarks * STAMP
    if (o + STAMP > this.marks.length) {
      const more = new Float32Array(this.marks.length * 2)
      more.set(this.marks)
      this.marks = more
    }
    const m = this.marks
    const c = typeof color === 'string' ? _c.set(color) : color
    m[o] = x; m[o + 1] = z; m[o + 2] = a; m[o + 3] = lift
    m[o + 4] = shape; m[o + 5] = r; m[o + 6] = w; m[o + 7] = spare
    m[o + 8] = k; m[o + 9] = alpha; m[o + 10] = c.r; m[o + 11] = c.g; m[o + 12] = c.b
    this.nMarks++
  }

  /** `dt` is the frame's effect time (pulses, fades); `now` the sim's clock (the fill). */
  update(dt: number, now: number): void {
    this.time += dt
    this.mat.uniforms.uTime!.value = this.time
    let n = this.nMarks
    for (const e of this.list) if (e.live) n++
    if (n > this.cap) this.grow(Math.max(n, this.cap * 2))
    const a = this.a.array as Float32Array
    const b = this.b.array as Float32Array
    const c = this.c.array as Float32Array
    const col = this.d.array as Float32Array
    let i = 0
    // What lies on the ground first, the warnings over it.
    for (let q = 0; q < this.nMarks; q++, i++) {
      const m = this.marks
      const f = q * STAMP
      const o = i * 4
      a[o] = m[f]!; a[o + 1] = m[f + 1]!; a[o + 2] = m[f + 2]!; a[o + 3] = m[f + 3]!
      b[o] = m[f + 4]!; b[o + 1] = m[f + 5]!; b[o + 2] = m[f + 6]!; b[o + 3] = m[f + 7]!
      c[o] = m[f + 8]!; c[o + 1] = 0; c[o + 2] = m[f + 9]!; c[o + 3] = 0
      col[i * 3] = m[f + 10]!; col[i * 3 + 1] = m[f + 11]!; col[i * 3 + 2] = m[f + 12]!
    }
    this.nMarks = 0
    for (const e of this.list) {
      if (!e.live) continue
      if (e.cancelled >= 0) {
        e.cancelled += dt
        if (e.cancelled >= FADE) { e.live = false; continue }
      } else if (e.landed >= 0) {
        e.landed += dt
        if (e.landed >= FLASH) { e.live = false; continue }
      } else {
        // The caster fell, or lost the action it was winding up (a stun, an order).
        const u = e.caster
        if (u && (!u.alive || (e.t < e.wind - 0.02 && u.action !== e.action))) e.cancelled = 0
        else {
          e.t = Math.max(e.t, now - e.t0)
          if (e.t >= e.dur) e.landed = 0
        }
      }
      // A shadow that tracks its target until it locks (a dive's warning).
      // A circle goes with the one it follows; a cone or a line turns toward him from where it starts. Until `lock`, then it stands.
      // (One that was called off stands where it was while it fades.)
      if (e.follow && e.t < e.lock && e.follow.alive && e.cancelled < 0) {
        if (e.shape === 0) { e.x = e.follow.x; e.z = e.follow.z } else e.a = Math.atan2(e.follow.x - e.x, e.follow.z - e.z)
      }
      // A line still being aimed: from the bow to the mark, wherever the sim has it now.
      if (e.aim && e.t < e.lock) {
        const dx = e.aim.x1 - e.aim.x0
        const dz = e.aim.z1 - e.aim.z0
        e.x = e.aim.x0
        e.z = e.aim.z0
        e.a = Math.atan2(dx, dz)
        e.r = Math.hypot(dx, dz) + e.over
      }
      const prog = Math.min(1, e.t / e.dur)
      const flash = e.landed >= 0 ? 1 - e.landed / FLASH : 0
      const alpha = e.cancelled >= 0 ? 1 - e.cancelled / FADE : Math.min(1, e.t / 0.08 + 0.25) * (e.landed >= 0 ? 0.35 + 0.65 * flash : 1)
      const o = i * 4
      a[o] = e.x
      a[o + 1] = e.z
      a[o + 2] = e.a
      // Later instances a hair higher, so overlapping previews do not fight for depth.
      a[o + 3] = 0.07 + (i % 8) * 0.005
      b[o] = e.shape
      b[o + 1] = e.r
      b[o + 2] = e.w
      b[o + 3] = 0
      c[o] = prog
      c[o + 1] = flash
      c[o + 2] = alpha
      c[o + 3] = e.flags
      i++
    }
    this.geo.instanceCount = i
    this.mesh.visible = i > 0
    if (i === 0) return
    upload(this.a, i * 4)
    upload(this.b, i * 4)
    upload(this.c, i * 4)
    upload(this.d, i * 3)
  }

  clear(): void {
    this.nMarks = 0
    for (const e of this.list) e.live = false
    this.geo.instanceCount = 0
    this.mesh.visible = false
  }

  dispose(): void {
    this.geo.dispose()
    this.mat.dispose()
    this.mesh.removeFromParent()
  }
}
