import {
  BufferAttribute, CircleGeometry, Color, DoubleSide, DynamicDrawUsage, Group, InstancedBufferAttribute,
  InstancedBufferGeometry, Mesh, MeshBasicMaterial, PlaneGeometry, ShaderMaterial, Vector2, Vector3, Vector4, type Scene
} from 'three'
import { barGlyphs, softDisc } from './textures'
import { LEVEL_TIERS, LEVEL_TIER_COLORS, type LevelTier } from '../data/zones'
import { GROUND_GLSL, groundAt, groundSlopeAt, withGround } from './ground'
import { PEN_GLSL, TELL_FOE, calmMarks } from './tellPen'
import { WayMarks } from './wayMarks'
import { GUILD_UI } from '@/use/guildUi'
import { topBand } from '../state/topBand'

/**
 * ─── World-space UI ──────────────────────────────────────────────────────────
 *
 * The marks the player aims and reads by, drawn IN the scene so they sit under
 * the characters and scale with the camera:
 *
 *   • the hero's ring and the locked target's ring (framed by the target's rank);
 *   • the drag line from the hero to the pointer (GDD §7), gold over an enemy;
 *   • the tap marker where a move order landed;
 *   • the coach's chevrons on the ground, leading to a townsperson (`wayMarks.ts`);
 *   • a skill's aim preview (range ring + area disc) while its button is dragged;
 *   • blob shadows, and every health bar in one instanced draw.
 *
 * Rings, discs and lines share one small shader, drawn with the pen and in the
 * language of the ground attack previews (`tellPen.ts`): flat colour on an ink
 * line, so each reads on grass, snow, lava and the void alike.
 */

const MARK_VERT = /* glsl */`
${GROUND_GLSL}
uniform vec2 uSize;   // half extents of the quad, metres
varying vec2 vP;
void main() {
  vP = position.xy * uSize;
  // Laid on the ground: each vertex of the (fine) quad sits on its height.
  vec4 wp = modelMatrix * vec4(position, 1.0);
  wp.y += groundY(wp.xz);
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`

const MARK_FRAG = /* glsl */`
uniform float uKind;
uniform vec3 uColor;
uniform float uOpacity;
uniform float uTime;
uniform float uR;       // the ring's radius, or a line's half width
uniform float uLen;     // a line's length
uniform float uRank;    // 0 normal, 1 elite, 2 champion, 3 boss
uniform float uBad;     // 1: the skill cannot go there
varying vec2 vP;
${PEN_GLSL}

// An arrow head at (x, 0) that points to the middle, on the nearest of four points. Metres outside it.
float tick4(float r, float a, float at, float long_, float half_) {
  float q = (fract(a / TAU * 4.0 + 0.5) - 0.5) * TAU / 4.0;
  vec2 p = vec2(r * cos(q) - at, abs(r * sin(q)));
  return max(p.x - long_, (p.y * long_ - p.x * half_) / length(vec2(long_, half_)));
}
// Arcs of a thin ring: n of them, each filling the share of its place. Metres outside them.
float arcs(float r, float a, float R, float w, float n, float share, float turn) {
  float x = abs(fract(a / TAU * n + turn) - 0.5) * 2.0;
  return max(abs(r - R) - w, (x - share) * r * TAU / (2.0 * n));
}

void main() {
  vec2 p = vP;
  float r = length(p);
  float a = atan(p.y, p.x);
  float px = max(max(fwidth(p.x), fwidth(p.y)), 0.0005) * 0.6;
  float ink = inkW(px);
  float R = uR;
  vec3 col = uColor;
  float f = 0.0;    // the wash
  float s = 1e3;    // metres outside what is drawn in uColor
  vec3 col2 = vec3(1.0, 0.70, 0.12);
  float s2 = 1e3;   // metres outside what is drawn in col2
  if (uKind < 0.5) {
    // The hero, his friends: three thin turning arcs, no fill to speak of. Look here.
    f = 0.07 * cover(r - R, px);
    s = arcs(r, a, R, 0.032, 3.0, 0.72, uTime * 0.11);
  } else if (uKind < 1.5) {
    // The target: a frame of four brackets with a head pointing in between each two; its rank adds gold (a champion's silver)
    // studs on a second line, a boss's a crown of spikes.
    f = 0.13 * cover(r - R, px);
    s = arcs(r, a, R, 0.045, 4.0, 0.62, 0.0);
    s = min(s, tick4(r, a, R - 0.17, 0.25, 0.13));
    if (uRank > 0.5) {
      if (uRank > 1.5 && uRank < 2.5) col2 = vec3(0.52, 0.80, 1.0);
      float o = R + 0.17;
      s2 = arcs(r, a, o, 0.02, 4.0, 0.8, uTime * 0.03 + 0.5);
      float g = (fract(a / TAU * 4.0 + uTime * 0.03) - 0.5) * TAU / 4.0;
      s2 = min(s2, (abs(r * cos(g) - o) + abs(r * sin(g)) - 0.095) * 0.707);
      if (uRank > 2.5) {
        float t = abs(fract(a / TAU * 12.0 + uTime * 0.09) - 0.5) * 2.0;
        s2 = min(s2, max(o - r, (r - o - 0.2 * max(0.0, 1.0 - t * 2.2)) * 0.6));
      }
    }
  } else if (uKind < 2.5) {
    // A move order: a ring that closes on the spot, four heads pointing in.
    s = min(arcs(r, a, R, 0.032, 4.0, 0.74, 0.5), tick4(r, a, R * 0.42, 0.17, 0.12));
  } else if (uKind < 3.5) {
    // A skill's reach: a thin dashed line, still.
    s = arcs(r, a, R, 0.024, floor(6.0 + R * 3.0), 0.55, 0.0);
  } else if (uKind < 4.5) {
    // Where a skill will land, exactly as wide as it will be: smooth guards and four heads pointing in; teeth where it cannot go.
    float d = r - R;
    float rim = penRim(R) * 0.8;
    f = penFill(0.0, 0.0) * cover(d, px);
    if (uBad > 0.5) s = min(max(d, -d - rim), max(d, penTeeth(r, a / TAU, floor(6.0 + 2.6 * R), R, rim, 0.10 + 0.07 * min(R, 4.0))));
    else {
      s = max(max(d, -d - rim), (abs(fract(a / TAU * 4.0 + 0.5) - 0.5) * 2.0 - 0.84) * r * TAU / 8.0);
      float big = clamp(R * 0.18, 0.1, 0.3);
      s = min(s, tick4(r, a, R - rim - big * 1.5, big * 1.3, big * 0.62));
      s = min(s, r - clamp(R * 0.045, 0.04, 0.09));
    }
  } else {
    // A line: a lane with arrows running along it, a head at its end.
    float w = uR;
    float y = p.y + uLen * 0.5;
    float hl = min(w * 3.2, uLen * 0.45);
    float shaft = max(abs(p.x) - w * 0.72, max(-y, y - (uLen - hl)));
    vec2 h = vec2(abs(p.x), uLen - y);
    float head = max((h.x * hl - h.y * w * 1.9) / length(vec2(hl, w * 1.9)), h.y - hl);
    float d = min(shaft, head);
    f = 0.30 * cover(d, px);
    float gap = 0.42 + w;
    float v = (fract((y + abs(p.x) * 0.9) / gap - uTime * 1.5) - 0.5) * gap;
    float run = max(abs(v) - gap * 0.17, abs(p.x) - w * 0.42);
    s = min(max(d, -d - max(w * 0.2, px * 1.6)), max(run, shaft + w * 0.2));
  }
  vec4 c = penPaint(col, f, 0.0, max(cover(s - ink - px * 0.5, px), cover(s2 - ink * 0.8 - px * 0.5, px)), cover(s - px * 0.35, px), 0.0);
  float over = cover(s2 - px * 0.35, px);
  c = vec4(mix(c.rgb, col2, over), max(c.a, over * 0.97));
  c.a *= uOpacity;
  if (c.a < 0.004) discard;
  gl_FragColor = c;
  #include <colorspace_fragment>
}
`

type MarkKind = 0 | 1 | 2 | 3 | 4 | 5

const mark = (geo: PlaneGeometry, kind: MarkKind, color: string, y: number): Mesh => {
  const m = new Mesh(geo, new ShaderMaterial({
    uniforms: withGround({
      uKind: { value: kind }, uColor: { value: new Color(color) }, uOpacity: { value: 1 }, uTime: { value: 0 }, uR: { value: 1 },
      uLen: { value: 1 }, uRank: { value: 0 }, uBad: { value: 0 }, uSize: { value: new Vector2(1, 1) }
    }),
    vertexShader: MARK_VERT, fragmentShader: MARK_FRAG, transparent: true, depthWrite: false, side: DoubleSide
  }))
  m.rotation.x = -Math.PI / 2
  m.position.y = y
  m.renderOrder = 3
  m.visible = false
  return m
}

const uni = (m: Mesh): ShaderMaterial['uniforms'] => (m.material as ShaderMaterial).uniforms

/** A target's frame, by how special it is. */
export type MarkRank = 0 | 1 | 2 | 3
/** The target ring: this far outside the body, and its rim beyond that (wider for a champion or a boss). */
const RING_OUT = 0.32
const ringRim = (rank: MarkRank): number => (rank > 0 ? 0.48 : 0.2)
/** How far the target ring reaches from the middle of a body of radius `r` (m). */
export const targetReach = (r: number, rank: MarkRank): number => r + RING_OUT + ringRim(rank)

/** The most ally rings drawn at once. */
export const ALLY_RINGS_MAX = 16

export class Markers {
  readonly root = new Group()
  // Fine enough to follow a hill under a 10 m range ring.
  private quad = new PlaneGeometry(2, 2, 16, 16)
  private heroRing: Mesh
  private targetRing: Mesh
  private tap: Mesh
  private tapT = 1
  private line: Mesh
  private lineTip: Mesh
  private rangeRing: Mesh
  private aimDisc: Mesh
  private aimLine: Mesh
  private all: Mesh[]
  /** The storming party's rings (#playtest-weakspots #10): friend and foe goblins look alike, the friends stand on green. Made as needed. */
  private allyRings: Mesh[] = []
  private time = 0
  private wayMarks = new WayMarks()
  private calm = calmMarks()
  /** Where the target's frame is drawn against where the target stands: it glides over to a new one (`target`). */
  private tgX = 0
  private tgZ = 0
  private tgOffX = 0
  private tgOffZ = 0

  constructor(scene: Scene) {
    this.heroRing = mark(this.quad, 0, '#5fe8ff', 0.035)
    // Shown from the start (it is the one mark every zone has): the zone's
    // warm-up render compiles the marks' program with it.
    this.heroRing.visible = true
    this.targetRing = mark(this.quad, 1, TELL_FOE, 0.04)
    this.tap = mark(this.quad, 2, '#ffffff', 0.045)
    this.line = mark(this.quad, 5, '#ffd24a', 0.07)
    this.lineTip = mark(this.quad, 4, '#ffd24a', 0.075)
    this.rangeRing = mark(this.quad, 3, '#ffffff', 0.05)
    this.aimDisc = mark(this.quad, 4, '#ffd24a', 0.055)
    this.aimLine = mark(this.quad, 5, '#ffd24a', 0.052)
    this.all = [this.heroRing, this.targetRing, this.tap, this.line, this.lineTip, this.rangeRing, this.aimDisc, this.aimLine]
    this.root.add(...this.all, this.wayMarks.mesh)
    scene.add(this.root)
  }

  /** Place a round mark: radius `r`, with `pad` metres of room for what sits outside the ring. */
  private round(m: Mesh, x: number, z: number, r: number, pad = 0.12): void {
    const u = uni(m)
    m.position.x = x
    m.position.z = z
    m.scale.set(r + pad, r + pad, 1)
    u.uR!.value = r
    ;(u.uSize!.value as Vector2).set(r + pad, r + pad)
  }

  hero(x: number, z: number, r: number, visible: boolean): void {
    this.heroRing.visible = visible
    this.round(this.heroRing, x, z, r * 1.45)
  }

  /** The locked target's ring; `on` false hides it. `rank` frames it. */
  target(x: number, z: number, r: number, on: boolean, hostile = true, rank: MarkRank = 0): void {
    const was = this.targetRing.visible
    this.targetRing.visible = on
    if (!on) return
    // Another target than in the last frame: the frame glides over instead of jumping.
    const jx = this.tgX - x
    const jz = this.tgZ - z
    if (!was || this.calm) this.tgOffX = this.tgOffZ = 0
    else if (jx * jx + jz * jz > 0.64) { this.tgOffX += jx; this.tgOffZ += jz }
    this.tgX = x
    this.tgZ = z
    const u = uni(this.targetRing)
    ;(u.uColor!.value as Color).set(hostile ? TELL_FOE : '#5fe07a')
    u.uRank!.value = rank
    this.round(this.targetRing, x + this.tgOffX, z + this.tgOffZ, r + RING_OUT, ringRim(rank))
  }

/**
   * A thin green ring under each of these allies (the siege's goblins and gnomes, who look like the foes they storm); the rest of the
   * pool is hidden. One small draw each, at most `ALLY_RINGS_MAX`.
   */
  allies(list: ReadonlyArray<{ x: number; z: number; r: number }>): void {
    const n = Math.min(list.length, ALLY_RINGS_MAX)
    while (this.allyRings.length < n) {
      const m = mark(this.quad, 0, '#5fe07a', 0.03)
      uni(m).uOpacity!.value = 0.8
      this.allyRings.push(m)
      this.root.add(m)
    }
    for (let i = 0; i < this.allyRings.length; i++) {
      const m = this.allyRings[i]!
      const p = i < n ? list[i] : undefined
      m.visible = !!p
      if (p) this.round(m, p.x, p.z, p.r * 1.35, 0.14)
    }
  }

  /** A move order landed here: a ring that closes and fades. */
  tapAt(x: number, z: number, color = '#ffffff'): void {
    ;(uni(this.tap).uColor!.value as Color).set(color)
    this.tap.position.x = x
    this.tap.position.z = z
    this.tapT = 0
    this.tap.visible = true
  }

  private segment(m: Mesh, x0: number, z0: number, x1: number, z1: number, w: number): void {
    const dx = x1 - x0
    const dz = z1 - z0
    const len = Math.hypot(dx, dz) || 0.01
    const u = uni(m)
    m.position.x = (x0 + x1) / 2
    m.position.z = (z0 + z1) / 2
    // Laid flat (local +Y then points at −Z), and turned so it runs from A to B.
    m.rotation.set(-Math.PI / 2, 0, Math.atan2(-dx, -dz), 'XYZ')
    const hw = w * 2 + 0.12
    const hl = len / 2 + 0.05
    m.scale.set(hw, hl, 1)
    u.uR!.value = w
    u.uLen!.value = len
    ;(u.uSize!.value as Vector2).set(hw, hl)
  }

  /** The drag line from the hero to the pointer. Gold on an enemy, white on ground. */
  drag(on: boolean, x0 = 0, z0 = 0, x1 = 0, z1 = 0, onEnemy = false): void {
    this.line.visible = this.lineTip.visible = on
    if (!on) return
    const col = onEnemy ? '#ffb02a' : '#ffffff'
    ;(uni(this.line).uColor!.value as Color).set(col)
    ;(uni(this.lineTip).uColor!.value as Color).set(col)
    this.segment(this.line, x0, z0, x1, z1, 0.13)
    this.lineTip.visible = onEnemy
    this.round(this.lineTip, x1, z1, 0.5)
  }

  /**
   * A skill being aimed: its reach round the hero, and the area (or the line
   * of fire) at the aim point. `radius` 0 = a single-target skill.
   */
  aim(on: boolean, hx = 0, hz = 0, range = 0, x = 0, z = 0, radius = 0, color = '#ffd24a', inRange = true): void {
    this.rangeRing.visible = on && range > 0
    this.aimDisc.visible = on && radius > 0
    this.aimLine.visible = on && radius <= 0
    if (!on) return
    const col = inRange ? color : TELL_FOE
    uni(this.aimDisc).uBad!.value = inRange ? 0 : 1
    this.round(this.rangeRing, hx, hz, Math.max(0.1, range), 0.08)
    ;(uni(this.aimDisc).uColor!.value as Color).set(col)
    this.round(this.aimDisc, x, z, Math.max(0.4, radius))
    ;(uni(this.aimLine).uColor!.value as Color).set(col)
    this.segment(this.aimLine, hx, hz, x, z, 0.2)
  }

  /** The coach's chevrons along the walked way (x, z pairs) from the hero; `on` false hides them. */
  way(dt: number, on: boolean, hx: number, hz: number, pts: ArrayLike<number>, n: number): void {
    this.wayMarks.update(dt, on, hx, hz, pts, n)
  }

  update(dt: number): void {
    this.time += dt
    if (!this.calm) for (const m of this.all) uni(m).uTime!.value = this.time
    if (!this.calm) for (const m of this.allyRings) uni(m).uTime!.value = this.time
    const ease = Math.exp(-dt * 16)
    this.tgOffX *= ease
    this.tgOffZ *= ease
    if (this.tapT < 1) {
      this.tapT += dt / 0.4
      const k = Math.min(1, this.tapT)
      const u = uni(this.tap)
      const r = 0.95 - 0.5 * k
      this.tap.scale.set(r + 0.12, r + 0.12, 1)
      u.uR!.value = r
      ;(u.uSize!.value as Vector2).set(r + 0.12, r + 0.12)
      u.uOpacity!.value = 1 - k * k
      if (k >= 1) this.tap.visible = false
    }
  }

  dispose(): void {
    this.quad.dispose()
    this.wayMarks.dispose()
    for (const m of this.all) (m.material as ShaderMaterial).dispose()
    this.root.removeFromParent()
  }
}

// ─── Blob shadows ────────────────────────────────────────────────────────────

let shadowMat: MeshBasicMaterial | null = null
let shadowGeo: CircleGeometry | null = null
/** Soft blob shadow under a character (no shadow maps anywhere). */
export const makeBlobShadow = (r: number): Mesh => {
  if (!shadowMat) {
    shadowMat = new MeshBasicMaterial({
      map: softDisc(), color: new Color('#150f24'), transparent: true, opacity: 0.38, depthWrite: false, toneMapped: false
    })
    shadowGeo = new CircleGeometry(1, 20)
  }
  const m = new Mesh(shadowGeo!, shadowMat)
  m.rotation.x = -Math.PI / 2
  m.position.y = 0.02
  m.scale.set(r * 1.25, r * 1.25, 1)
  m.renderOrder = 1
  return m
}

const _slope: [number, number] = [0, 0]
const _sn = new Vector3()
const _sz = new Vector3(0, 0, 1)
/** Lay a blob shadow on the ground under (x, z), tilted to the slope there. */
export const placeBlobShadow = (m: Mesh, x: number, z: number): void => {
  groundSlopeAt(x, z, _slope)
  _sn.set(-_slope[0], 1, -_slope[1]).normalize()
  m.quaternion.setFromUnitVectors(_sz, _sn)
  m.position.set(x, groundAt(x, z) + 0.03, z)
}

// ─── Health bars: one instanced draw for the whole field ─────────────────────
//
// Every bar over every head is one quad of one instanced mesh. The quad is
// larger than the bar: the room round it is where the FRAME is drawn, and the
// frame says how special the thing under it is (decision D42):
//
//   minion / weak   a plain small bar
//   normal          end caps
//   elite           gold, winged, a gem
//   champion        a crest over the bar
//   boss            a crown, wings, and larger
//
// Inside: ticks at 25 / 50 / 75 %, a two-tone fill, the shield as a striped
// segment, and a GHOST of the health just lost that lingers and then drains.
// A round badge on the RIGHT end, a continuation of the bar, carries every
// enemy's level on the colour of its tier against the hero's (roadmap #77,
// `unitLevelTier`): the right wing of an elite or a boss grows out of it.
//
// Bars keep a minimum size on screen: on an upright phone the camera stands
// far back, and a bar scaled with the world would be five pixels tall.

/** The bar's own height in metres (its track, without the frame). */
const BAR_H = 0.12

const BAR_VERT = /* glsl */`
attribute vec4 aBar;      // x, y, z of the anchor; w = fill 0..1
attribute vec4 aLook;     // r, g, b; a = width in metres
attribute vec4 aState;    // shield (share of max health), ghost 0..1, rank, badge (tier × 100 + level; 0 none)
uniform float uViewH;
uniform float uMinPx;
uniform vec4 uBand;       // the plates at the top of the screen (NDC): left, right, their lower edge; on
varying vec2 vP;
varying float vHw;
varying float vS;
varying float vFill;
varying vec4 vState;
varying vec3 vColor;
void main() {
  vFill = aBar.w;
  vState = aState;
  vColor = aLook.rgb;
  vec4 mv = modelViewMatrix * vec4(aBar.xyz, 1.0);
  // Never smaller on screen than uMinPx tall, however far the camera stands.
  float ppm = projectionMatrix[1][1] * uViewH * 0.5 / max(0.1, -mv.z);
  float s = max(1.0, uMinPx / (${BAR_H.toFixed(3)} * ppm)) * (aState.z > 3.5 && aState.z < 4.5 ? 1.5 : aState.z < 0.5 ? 0.8 : 1.0);
  float hw = aLook.a * 0.5 * s;
  // Room round the bar for its frame: wings and the badge at the sides, a crown above.
  vec2 pad = vec2(${GUILD_UI ? '0.64, 0.26' : '0.42, 0.19'}) * s;
  vec2 half_ = vec2(hw, ${(BAR_H / 2).toFixed(3)} * s) + pad;
  vP = position.xy * half_ + vec2(0.0, 0.06 * s);
  vHw = hw;
  vS = s;
  mv.xy += vP;
  gl_Position = projectionMatrix * mv;
  // Under a plate at the top it steps down below it, the whole bar at once (#fix-4).
  vec4 at = projectionMatrix * modelViewMatrix * vec4(aBar.xyz, 1.0);
  vec2 ndc = at.xy / at.w;
  float wide = projectionMatrix[0][0] * half_.x / at.w;
  float need = uBand.z - projectionMatrix[1][1] * half_.y / at.w;
  if (uBand.w > 0.5 && ndc.x + wide > uBand.x && ndc.x - wide < uBand.y && ndc.y > need && ndc.y < 1.05) gl_Position.y += (need - ndc.y) * gl_Position.w;
}
`
const glsl3 = (h: string): string => { const n = parseInt(h.slice(1), 16); return `vec3(${(((n >> 16) & 255) / 255).toFixed(3)}, ${(((n >> 8) & 255) / 255).toFixed(3)}, ${((n & 255) / 255).toFixed(3)})` }
const TIER_BG = LEVEL_TIERS.map(t => glsl3(LEVEL_TIER_COLORS[t].bg)).join(', ')
const TIER_INK = LEVEL_TIERS.map(t => glsl3(LEVEL_TIER_COLORS[t].ink)).join(', ')

const BAR_FRAG = /* glsl */`
uniform sampler2D uGlyphs;
varying vec2 vP;
varying float vHw;
varying float vS;
varying float vFill;
varying vec4 vState;
varying vec3 vColor;

const vec3 INK = vec3(0.07, 0.055, 0.12);
// The level tiers' badge colours (LEVEL_TIER_COLORS): low, match, above, high, deadly.
const vec3 TIER_BG[5] = vec3[5](${TIER_BG});
const vec3 TIER_INK[5] = vec3[5](${TIER_INK});

float box(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}
float tri(vec2 p, vec2 a, vec2 b, vec2 c) {
  vec2 e0 = b - a, e1 = c - b, e2 = a - c;
  vec2 v0 = p - a, v1 = p - b, v2 = p - c;
  vec2 q0 = v0 - e0 * clamp(dot(v0, e0) / dot(e0, e0), 0.0, 1.0);
  vec2 q1 = v1 - e1 * clamp(dot(v1, e1) / dot(e1, e1), 0.0, 1.0);
  vec2 q2 = v2 - e2 * clamp(dot(v2, e2) / dot(e2, e2), 0.0, 1.0);
  float s = sign(e0.x * e2.y - e0.y * e2.x);
  vec2 d = min(min(vec2(dot(q0, q0), s * (v0.x * e0.y - v0.y * e0.x)), vec2(dot(q1, q1), s * (v1.x * e1.y - v1.y * e1.x))), vec2(dot(q2, q2), s * (v2.x * e2.y - v2.y * e2.x)));
  return -sqrt(d.x) * sign(d.y);
}
// Lay an inked shape over what is there: fill inside, a dark line round it.
void lay(float d, float aa, vec3 fill, inout vec3 col, inout float a) {
  float ink = 1.0 - smoothstep(0.012 * vS, 0.012 * vS + aa, d);
  col = mix(col, INK, ink);
  a = max(a, ink);
  float f = 1.0 - smoothstep(-aa, aa, d);
  col = mix(col, fill, f);
}
float glyph(vec2 uv, float cell) {
  if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) return 0.0;
  float cx = mod(cell, 4.0);
  float cy = floor(cell / 4.0);
  return texture2D(uGlyphs, vec2((cx + uv.x) / 4.0, 1.0 - (cy + 1.0 - uv.y) / 4.0)).a;
}

float number(vec2 q, float br, float n) {
  if (n < 9.5) return glyph(q / (br * 1.5) + 0.5, n);
  vec2 uv = q / (br * 1.26) + 0.5;
  return max(glyph(vec2(uv.x + 0.27, uv.y), floor(n / 10.0)), glyph(vec2(uv.x - 0.27, uv.y), mod(n, 10.0)));
}

void main() {
  vec2 p = vP;
  float s = vS;
  float hw = vHw;
  float hh = ${(BAR_H / 2).toFixed(3)} * s;
  float rank = vState.z;
  float aa = fwidth(p.x) * 1.1 + 0.0005;
  vec3 col = INK;
  float a = 0.0;

  // The frame's metal, by rank.
  vec3 metal = vec3(0.8, 0.84, 0.9);
  if (rank > 1.5 && rank < 2.5) metal = vec3(1.0, 0.72, 0.2);
  else if (rank > 2.5 && rank < 3.5) metal = vec3(0.74, 0.9, 1.0);
  else if (rank > 3.5 && rank < 4.5) metal = vec3(1.0, 0.8, 0.26);
  else if (rank > 4.5) metal = mix(vColor, vec3(1.0), 0.55);
  vec3 metalLo = metal * 0.72;
  float ax = abs(p.x);
  // The badge's round end: the right wing roots behind it.
  float badge = vState.w;
  float br = ${GUILD_UI ? '0.19' : '0.1'} * s;
  float bx = hw + br - 0.03 * s;
  float wingOff = badge > 0.5 && p.x > 0.0 ? bx + br * 0.4 - hw : 0.0;

  // ── Behind the bar: wings (elite, boss), then the crest or the crown ──
  if ((rank > 1.5 && rank < 2.5) || (rank > 3.5 && rank < 4.5)) {
    float wl = (rank > 3.5 ? 0.2 : 0.14) * s;
    vec2 q = vec2(ax - hw - wingOff, p.y);
    float w1 = tri(q, vec2(-0.02 * s, -hh), vec2(-0.02 * s, hh * 2.4), vec2(wl, hh * 1.5));
    float w2 = tri(q, vec2(-0.02 * s, -hh * 1.2), vec2(wl * 0.75, hh * 0.3), vec2(-0.02 * s, hh * 0.9));
    lay(min(w1, w2), aa, p.y > hh * 0.7 ? metal : metalLo, col, a);
  }
  if (rank > 3.5 && rank < 4.5) {
    // The crown: a band and three points, a red stone in the middle one.
    float band = box(p - vec2(0.0, hh + 0.022 * s), vec2(0.1 * s, 0.018 * s), 0.004 * s);
    float pk = min(tri(p, vec2(-0.03 * s, hh + 0.03 * s), vec2(0.0, hh + 0.13 * s), vec2(0.03 * s, hh + 0.03 * s)),
      min(tri(vec2(ax, p.y), vec2(0.045 * s, hh + 0.03 * s), vec2(0.085 * s, hh + 0.105 * s), vec2(0.1 * s, hh + 0.03 * s)), band));
    lay(pk, aa, p.y > hh + 0.04 * s ? metal : metalLo, col, a);
    float gem = length(p - vec2(0.0, hh + 0.05 * s)) - 0.02 * s;
    lay(gem, aa, vec3(1.0, 0.25, 0.3), col, a);
  } else if (rank > 2.5 && rank < 3.5) {
    // The crest: a kite over the bar, a smaller one each side of it.
    vec2 q = p - vec2(0.0, hh + 0.035 * s);
    float kite = abs(q.x) * 1.25 + abs(q.y) - 0.06 * s;
    vec2 q2 = vec2(ax - 0.085 * s, p.y - hh - 0.012 * s);
    float side = abs(q2.x) * 1.2 + abs(q2.y) - 0.03 * s;
    lay(min(kite, side), aa, q.y > 0.0 ? metal : metalLo, col, a);
    lay(abs(q.x) * 1.25 + abs(q.y) - 0.026 * s, aa, vec3(1.0), col, a);
  }

  // ── The track ──
  float dTrack = box(p, vec2(hw, hh), hh * 0.55);
  lay(dTrack, aa, vec3(0.13, 0.1, 0.19), col, a);
  float inset = 0.017 * s;
  float dIn = box(p, vec2(hw - inset, hh - inset), (hh - inset) * 0.5);
  float inner = 1.0 - smoothstep(-aa, aa, dIn);
  float x01 = (p.x + hw - inset) / max(0.001, 2.0 * (hw - inset));
  // The health just lost lingers pale, then drains.
  float ghost = step(x01, vState.y) * step(vFill, x01);
  col = mix(col, vec3(1.0, 0.9, 0.78), ghost * inner);
  // The fill: two flat tones and a hard highlight band along the top.
  float fill = step(x01, vFill);
  vec3 tone = vColor * (p.y > hh * 0.05 ? 1.0 : 0.74);
  tone = mix(tone, mix(vColor, vec3(1.0), 0.55), step(hh * 0.42, p.y) * step(p.y, hh * 0.7));
  col = mix(col, tone, fill * inner);
  // The shield: a striped pale segment after the health (over its end when the bar is full).
  float sh = vState.x;
  if (sh > 0.001) {
    float from = min(vFill, 1.0 - min(1.0, sh));
    float seg = step(from, x01) * step(x01, from + min(1.0, sh));
    float stripe = step(0.5, fract((p.x + p.y) / (0.05 * s)));
    col = mix(col, mix(vec3(1.0, 0.93, 0.6), vec3(1.0), stripe * 0.6), seg * inner * 0.92);
  }
  // Quarter marks; the half a little stronger.
  for (int i = 1; i < 4; i++) {
    float tx = (float(i) * 0.25 * 2.0 - 1.0) * (hw - inset);
    float t = 1.0 - smoothstep(0.004 * s, 0.004 * s + aa, abs(p.x - tx));
    float reach = i == 2 ? 1.0 : step(p.y, hh * 0.1);
    col = mix(col, INK, t * inner * reach * (i == 2 ? 0.85 : 0.7));
  }

  // ── On top: end caps (normal and up), the elite's gem ──
  if (rank > 0.5) {
    float cap = box(vec2(ax - hw + 0.004 * s, p.y), vec2(0.02 * s, hh + 0.012 * s), 0.008 * s);
    lay(cap, aa, p.y > 0.0 ? metal : metalLo, col, a);
  }
  if (rank > 1.5 && rank < 2.5) {
    vec2 q = p - vec2(0.0, hh + 0.012 * s);
    lay(abs(q.x) + abs(q.y) - 0.04 * s, aa, q.x + q.y > 0.0 ? vec3(1.0, 0.86, 0.4) : vec3(0.95, 0.55, 0.12), col, a);
  }

  // ── The badge: the level, on its tier's colour, a round end to the bar ──
  if (badge > 0.5) {
    float tier = floor(badge / 100.0 + 0.001);
    float n = floor(mod(badge, 100.0) + 0.5);
    vec3 bg = TIER_BG[0]; vec3 ink = TIER_INK[0];
    for (int i = 1; i < 5; i++) if (abs(tier - 1.0 - float(i)) < 0.5) { bg = TIER_BG[i]; ink = TIER_INK[i]; }
    vec2 q = p - vec2(bx, 0.0);
    float d = length(q) - br;
    // The rank's metal round it (a deadly one rimmed in hot red), the tier inside.
    lay(d, aa, tier > 4.5 ? vec3(1.0, 0.36, 0.3) : metal, col, a);
    float inner2 = length(q) - br * ${GUILD_UI ? '0.82' : '0.74'};
    col = mix(col, INK, 1.0 - smoothstep(-aa, aa, inner2 - 0.01 * s));
    col = mix(col, q.y > 0.0 ? mix(bg, vec3(1.0), 0.18) : bg, 1.0 - smoothstep(-aa, aa, inner2));
    ${GUILD_UI ? `// Cream in a dark outline, like every number of the guild look: it reads on every tier's colour.
    float ring = 0.0;
    for (int i = 0; i < 8; i++) { float w = float(i) * 0.7853982; ring = max(ring, number(q + vec2(cos(w), sin(w)) * br * 0.11, br, n)); }
    col = mix(col, INK, ring);
    col = mix(col, vec3(1.0, 0.96, 0.87), number(q, br, n));` : /* glsl */`float g = 0.0;
    if (n < 9.5) g = glyph(q / (br * 1.32) + 0.5, n);
    else {
      vec2 uv = q / (br * 1.05) + vec2(0.5);
      g = max(glyph(vec2(uv.x + 0.34, uv.y), floor(n / 10.0)), glyph(vec2(uv.x - 0.34, uv.y), mod(n, 10.0)));
    }
    col = mix(col, ink, g);`}
  }

  if (a < 0.01) discard;
  gl_FragColor = vec4(col, a);
  #include <colorspace_fragment>
}
`

/** A bar's badge value: the tier (1-based, `LEVEL_TIERS`) × 100 + the level; 0 for none. */
export const barBadge = (level: number, tier: LevelTier): number => (LEVEL_TIERS.indexOf(tier) + 1) * 100 + Math.max(0, Math.min(99, Math.round(level)))

/** How a bar is framed (decision D42). */
export const BAR_RANK = { minion: 0, normal: 1, elite: 2, champion: 3, boss: 4, ally: 5 } as const
export type BarRank = (typeof BAR_RANK)[keyof typeof BAR_RANK]

interface Ghost { v: number; last: number; hold: number; seen: number }

/** Every unit's health bar: a pool of instances, rewritten each frame. */
export class HealthBars {
  readonly mesh: Mesh
  private geo: InstancedBufferGeometry
  private mat: ShaderMaterial
  private bar!: InstancedBufferAttribute
  private look!: InstancedBufferAttribute
  private state!: InstancedBufferAttribute
  private n = 0
  private cap = 0
  private c = new Color()
  private ghosts = new Map<number, Ghost>()
  private frame = 0
  private dt = 0
  private size = new Vector2()

  constructor(scene: Scene, capacity = 64) {
    const g = new InstancedBufferGeometry()
    g.setAttribute('position', new BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3))
    g.setIndex([0, 1, 2, 0, 2, 3])
    this.geo = g
    this.grow(capacity)
    this.mat = new ShaderMaterial({
      uniforms: { uGlyphs: { value: barGlyphs() }, uViewH: { value: 600 }, uMinPx: { value: 8 }, uBand: { value: new Vector4(0, 0, 0, 0) } },
      vertexShader: BAR_VERT, fragmentShader: BAR_FRAG, depthTest: false, depthWrite: false, transparent: true
    })
    this.mesh = new Mesh(g, this.mat)
    this.mesh.frustumCulled = false
    this.mesh.renderOrder = 30
    // The bars' minimum size is in screen pixels: the viewport is read as they are drawn.
    this.mesh.onBeforeRender = (renderer) => {
      const s = renderer.getSize(this.size)
      this.mat.uniforms.uViewH!.value = s.y
      const b = this.mat.uniforms.uBand!.value as Vector4
      if (topBand.bottom > 0) b.set((topBand.left / s.x) * 2 - 1, (topBand.right / s.x) * 2 - 1, 1 - (topBand.bottom / s.y) * 2, 1)
      else b.w = 0
    }
    scene.add(this.mesh)
  }

  /** More room: a bar is never dropped (a wave of summons, a crowded arena). */
  private grow(cap: number): void {
    const mk = (old?: InstancedBufferAttribute): InstancedBufferAttribute => {
      const arr = new Float32Array(cap * 4)
      if (old) arr.set(old.array as Float32Array)
      const at = new InstancedBufferAttribute(arr, 4)
      at.setUsage(DynamicDrawUsage)
      return at
    }
    this.bar = mk(this.bar)
    this.look = mk(this.look)
    this.state = mk(this.state)
    this.geo.setAttribute('aBar', this.bar)
    this.geo.setAttribute('aLook', this.look)
    this.geo.setAttribute('aState', this.state)
    this.cap = cap
  }

  /** Start a frame of bars. `dt` drives the damage ghosts. */
  begin(dt = 0): void {
    this.n = 0
    this.dt = dt
    this.frame++
  }

  /**
   * One unit's bar. `id` is the unit's (its damage ghost is remembered by
   * it); `shield` is a share of max health; `width` is in metres; `badge` is
   * `barBadge(level, tier)` (0: none).
   */
  add(id: number, x: number, y: number, z: number, fill01: number, shield: number, color: string, width: number, rank: BarRank, badge: number): void {
    if (this.n >= this.cap) this.grow(this.cap * 2)
    const i = this.n++
    const fill = Math.max(0, Math.min(1, fill01))
    let g = this.ghosts.get(id)
    if (!g) {
      g = { v: fill, last: fill, hold: 0, seen: this.frame }
      this.ghosts.set(id, g)
    }
    // A fresh loss holds for a beat, then the pale part drains to the fill.
    if (fill < g.last - 0.002) g.hold = 0.32
    if (fill >= g.v) g.v = fill
    else if (g.hold > 0) g.hold -= this.dt
    else g.v = Math.max(fill, g.v - this.dt * 0.7)
    g.last = fill
    g.seen = this.frame
    this.bar.setXYZW(i, x, y, z, fill)
    this.c.set(color)
    this.look.setXYZW(i, this.c.r, this.c.g, this.c.b, width)
    this.state.setXYZW(i, shield, g.v, rank, badge)
  }

  end(): void {
    this.geo.instanceCount = this.n
    const used = this.n * 4
    this.bar.clearUpdateRanges()
    this.bar.addUpdateRange(0, used)
    this.bar.needsUpdate = true
    this.look.clearUpdateRanges()
    this.look.addUpdateRange(0, used)
    this.look.needsUpdate = true
    this.state.clearUpdateRanges()
    this.state.addUpdateRange(0, used)
    this.state.needsUpdate = true
    // Forget the ghosts of things that have not had a bar for a while.
    if (this.frame % 240 === 0) {
      for (const [id, g] of this.ghosts) if (this.frame - g.seen > 120) this.ghosts.delete(id)
    }
  }

  dispose(): void {
    this.geo.dispose()
    this.mat.dispose()
    this.mesh.removeFromParent()
  }
}
