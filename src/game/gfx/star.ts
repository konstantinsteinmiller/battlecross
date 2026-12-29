import { Color, CustomBlending, FrontSide, IcosahedronGeometry, Mesh, OneFactor, OneMinusSrcAlphaFactor, PlaneGeometry, ShaderMaterial, BufferGeometry, BufferAttribute } from 'three'
import { FIRE_GLSL, fireNoise } from './fireNoise'
import { groundAt } from './ground'

/**
 * A star (#322): a boiling ball with grains of fire rolling over it, dark spots, a rim that burns brighter than its middle, and a corona of
 * flames streaming off it. It can swell and then fall into itself (a supernova just before it goes up), or come down out of the sky.
 * The ball and the corona are one draw: the corona is a flat piece behind it, turned to the camera by the shader.
 */
export interface StarSpec {
  x: number; y: number; z: number
  r: number
  dur: number
  /** The heart's own colour: orange fire, or the sun's gold. */
  color: string
  /** The sun, not a fire: it burns a good deal hotter all over. */
  gold?: boolean
  /** How long it takes to swell to its size. */
  swell?: number
  /** Over its last part it falls into itself, to a white point. */
  collapse?: number
  /** It comes down to here, faster and faster. */
  to?: { x: number; y: number; z: number; ease?: number }
}

let made: BufferGeometry | null = null
const starGeo = (): BufferGeometry => {
  if (made) return made
  const ball = new IcosahedronGeometry(1, 7)
  const flat = new PlaneGeometry(2, 2).toNonIndexed()
  const a = ball.attributes.position!
  const b = flat.attributes.position!
  const pos = new Float32Array((a.count + b.count) * 3)
  const part = new Float32Array(a.count + b.count)
  // (The corona first: the ball is drawn over it.)
  pos.set(b.array as Float32Array, 0)
  pos.set(a.array as Float32Array, b.count * 3)
  part.fill(1, 0, b.count)
  made = new BufferGeometry()
  made.setAttribute('position', new BufferAttribute(pos, 3))
  made.setAttribute('aCorona', new BufferAttribute(part, 1))
  return made
}
/** How far the corona's flat piece reaches, in radii. */
const REACH = 2.5

const VERT = /* glsl */`
attribute float aCorona;
uniform vec3 uAt;
uniform float uR;
varying vec3 vP;
varying vec3 vN;
varying float vCorona;
void main() {
  vCorona = aCorona;
  vP = position;
  vN = normalize((viewMatrix * vec4(position, 0.0)).xyz);
  vec4 mv = viewMatrix * vec4(uAt + (aCorona > 0.5 ? vec3(0.0) : position * uR), 1.0);
  if (aCorona > 0.5) { mv.xy += position.xy * uR * ${REACH.toFixed(1)}; mv.z -= uR * 0.2; }
  gl_Position = projectionMatrix * mv;
}
`
const FRAG = /* glsl */`
uniform float uTime;
uniform float uHot;    // 0 a star, 1 a white point about to burst
uniform vec3 uCol;
uniform vec3 uTop;
uniform float uGold;
varying vec3 vP;
varying vec3 vN;
varying float vCorona;
${FIRE_GLSL}
void main() {
  if (vCorona > 0.5) {
    vec2 p = vP.xy * ${REACH.toFixed(1)};
    float l = length(p);
    if (l > ${REACH.toFixed(1)}) discard;
    float a = atan(p.y, p.x) / 6.2831853;
    float d = max(l - 0.94, 0.0);
    // Flames streaming outward: long hair, bent a little, each lock as long as the noise says.
    float curl = a + d * 0.05 * sin(uTime * 1.3 + a * 12.0);
    float big = fireAt(vec2(curl * 2.0, d * 0.16 - uTime * 0.34)).r;
    float fine = fireAt(vec2(curl * 5.0 + big * 0.1, d * 0.34 - uTime * 0.7)).g;
    float reach = 0.2 + 1.35 * big * big + 0.35 * fine;
    float h = 1.0 - d / reach;
    float body = smoothstep(0.0, 0.5, h + (fine - 0.5) * 0.9);
    float glow = exp(-d * 2.1) * 0.6 * smoothstep(${REACH.toFixed(1)}, 1.6, l);
    vec3 c = fireRamp(clamp(uGold * 0.26 + h * 0.75 + (fine - 0.5) * 0.5 + uHot * 0.4, 0.0, 1.0), uCol);
    c = mix(c, uTop, uHot * 0.6);
    float cover = body * (0.9 - 0.25 * uHot);
    if (cover + glow < 0.004) discard;
    gl_FragColor = vec4(c, 1.0);
    #include <colorspace_fragment>
    gl_FragColor = vec4(gl_FragColor.rgb * cover + uCol * glow * (1.0 - cover), cover + glow * 0.35 * (1.0 - cover));
    return;
  }
  // Its skin: rolled round three ways so it has no seam and no poles. Grains between dark lanes, larger tides of heat, and spots.
  vec3 w = abs(vP); w = w * w * w; w /= w.x + w.y + w.z;
  float t = uTime * 0.05;
  float big = 0.0, fine = 0.0;
  vec4 s;
  s = fireAt(vP.yz * 0.22 + vec2(t, 0.1)); big += s.r * w.x;
  s = fireAt(vP.zx * 0.22 + vec2(0.4, t)); big += s.r * w.y;
  s = fireAt(vP.xy * 0.22 + vec2(-t, 0.7)); big += s.r * w.z;
  float roll = big * 0.24;
  fine += fireAt(vP.yz * 0.62 + vec2(roll, t * 2.2)).g * w.x;
  fine += fireAt(vP.zx * 0.62 + vec2(-t * 2.0, roll)).g * w.y;
  fine += fireAt(vP.xy * 0.62 + vec2(roll + t * 2.0, -t)).g * w.z;
  float grain = 1.0 - abs(fine * 2.0 - 1.0) * 1.7;
  float rim = 1.0 - max(vN.z, 0.0);
  float spot = smoothstep(0.3, 0.16, big);
  float h = 0.36 + grain * 0.3 + (big - 0.5) * 0.75 + rim * rim * 0.42 - spot * 0.45;
  h = mix(mix(h, 0.55 + h * 0.5, uGold), 1.0, uHot);
  vec3 c = fireRamp(clamp(h, 0.06, 1.0), uCol);
  c = mix(c, uTop, smoothstep(0.86, 1.15, h + uHot * 0.5) * 0.85);
  gl_FragColor = vec4(c, 1.0);
  #include <colorspace_fragment>
}
`

export class Star {
  readonly mesh: Mesh
  live = false
  private s!: StarSpec
  private t = 0
  private u = { uTime: { value: 0 }, uHot: { value: 0 }, uR: { value: 1 }, uGold: { value: 0 }, uAt: { value: { x: 0, y: 0, z: 0 } }, uCol: { value: new Color() }, uTop: { value: new Color('#fffbe6') }, uFire: { value: fireNoise() } }

  constructor() {
    this.mesh = new Mesh(starGeo().clone(), new ShaderMaterial({
      uniforms: this.u, vertexShader: VERT, fragmentShader: FRAG, transparent: true, side: FrontSide, depthWrite: false, blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor
    }))
    // (Only its near side: it leaves no depth, so the far one would show through.)
    this.mesh.frustumCulled = false
    // (Over the marks on the ground, the warning of its own fall too: it is far above them.)
    this.mesh.renderOrder = 12
    this.mesh.visible = false
  }

  start(s: StarSpec): void { this.s = s; this.t = 0; this.live = true; this.u.uCol.value.set(s.color); this.u.uGold.value = s.gold ? 1 : 0; this.update(0) }

  update(dt: number): void {
    if (!this.live) return
    const s = this.s
    this.t += dt
    if (this.t >= s.dur) { this.stop(); return }
    const u = this.u
    u.uTime.value += dt
    const swell = s.swell ?? 0.2
    const i = Math.min(1, this.t / swell)
    let r = s.r * (0.08 + 0.92 * i * i * (3 - 2 * i)) * (1 + 0.025 * Math.sin(this.t * 23))
    const fall = s.collapse ?? 0
    const c = fall ? Math.max(0, 1 - (s.dur - this.t) / fall) : 0
    // It shudders, white, and drops into itself.
    r *= 1 - 0.86 * c * c * c
    u.uHot.value = Math.min(1, c * 1.5) + 0.12 * (1 - c) * Math.max(0, Math.sin(this.t * 9))
    u.uR.value = r
    const f = s.to ? Math.pow(this.t / s.dur, s.to.ease ?? 1) : 0
    const x = s.to ? s.x + (s.to.x - s.x) * f : s.x
    const z = s.to ? s.z + (s.to.z - s.z) * f : s.z
    u.uAt.value.x = x
    u.uAt.value.y = (s.to ? s.y + (s.to.y - s.y) * f : s.y) + groundAt(x, z)
    u.uAt.value.z = z
    this.mesh.visible = true
  }

  get at(): { x: number; y: number; z: number; r: number } { return { ...this.u.uAt.value, r: this.u.uR.value } }
  stop(): void { this.live = false; this.mesh.visible = false }
  dispose(): void { this.mesh.geometry.dispose(); (this.mesh.material as ShaderMaterial).dispose(); this.mesh.removeFromParent() }
}
