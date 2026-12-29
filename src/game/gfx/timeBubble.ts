import { Color, CustomBlending, FrontSide, Mesh, OneFactor, OneMinusSrcAlphaFactor, ShaderMaterial, SphereGeometry } from 'three'
import { FIRE_GLSL, fireNoise } from './fireNoise'
import { groundAt } from './ground'

/**
 * A bubble of slow time (#322): a dome of glass over its whole reach. Its skin shimmers and creeps, light lies on its shoulder, and rings of
 * slowed air sink down inside it. It hides nothing: only its rim and its lights cover what is behind.
 */
const VERT = /* glsl */`
uniform vec3 uAt;
uniform float uR;
uniform float uH;
varying vec3 vP;
varying float vRim;
void main() {
  vP = position;
  vec3 w = uAt + position * vec3(uR, uH, uR);
  vec4 mv = viewMatrix * vec4(w, 1.0);
  vec3 n = normalize((viewMatrix * vec4(normalize(position / vec3(uR, uH, uR)), 0.0)).xyz);
  vRim = 1.0 - abs(dot(n, normalize(-mv.xyz)));
  gl_Position = projectionMatrix * mv;
}
`
const FRAG = /* glsl */`
uniform float uTime;
uniform float uSeen;
uniform vec3 uCol;
varying vec3 vP;
varying float vRim;
${FIRE_GLSL}
void main() {
  float a = atan(vP.x, vP.z) / 6.2831853;
  float n = fireAt(vec2(a * 2.0 + uTime * 0.012, vP.y * 0.35 - uTime * 0.02)).r;
  float rim = pow(vRim, 3.2);
  // Oil on water: a thin band of other colours near the rim.
  vec3 film = mix(uCol, 0.5 + 0.5 * cos(6.2831853 * (vRim * 1.6 + n * 0.8 + vec3(0.0, 0.33, 0.67))), 0.32);
  // Rings that sink, slower and slower.
  float y = fract(vP.y * 3.0 + uTime * 0.16 + n * 0.06);
  float ring = smoothstep(0.06, 0.0, abs(y - 0.5)) * 0.2 * (1.0 - vP.y);
  // A window's light on its shoulder: a sickle, and a small one under it.
  vec3 q = normalize(vP);
  float s1 = dot(q, normalize(vec3(-0.55, 0.72, -0.1)));
  float shine = smoothstep(0.945, 0.96, s1) * smoothstep(0.975, 0.95, dot(q, normalize(vec3(-0.42, 0.78, 0.02)))) * 0.75;
  shine = max(shine, smoothstep(0.996, 0.998, dot(q, normalize(vec3(-0.66, 0.5, 0.34)))) * 0.6);
  float foot = smoothstep(0.07, 0.0, vP.y) * 0.5;
  float cover = (0.09 + 0.1 * n + rim * 0.8 + ring + foot) * uSeen;
  vec3 c = mix(film, vec3(1.0), clamp(shine + rim * 0.45, 0.0, 1.0));
  cover = clamp(max(cover, shine * uSeen), 0.0, 0.95);
  gl_FragColor = vec4(c, 1.0);
  #include <colorspace_fragment>
  gl_FragColor = vec4(gl_FragColor.rgb * cover, cover);
}
`

export class TimeBubble {
  readonly mesh: Mesh
  live = false
  private t = 0
  private dur = 1
  private r = 1
  private u = { uTime: { value: 0 }, uSeen: { value: 0 }, uR: { value: 1 }, uH: { value: 1 }, uAt: { value: { x: 0, y: 0, z: 0 } }, uCol: { value: new Color() }, uFire: { value: fireNoise() } }

  constructor() {
    this.mesh = new Mesh(new SphereGeometry(1, 40, 12, 0, Math.PI * 2, 0, Math.PI / 2), new ShaderMaterial({
      uniforms: this.u, vertexShader: VERT, fragmentShader: FRAG, transparent: true, side: FrontSide, depthWrite: false, blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor
    }))
    this.mesh.frustumCulled = false
    this.mesh.renderOrder = 6
    this.mesh.visible = false
  }

  start(x: number, z: number, r: number, dur: number, color: string): void {
    this.live = true
    this.t = 0
    this.r = r
    this.dur = dur
    const at = this.u.uAt.value
    at.x = x; at.y = groundAt(x, z); at.z = z
    this.u.uCol.value.set(color)
    this.update(0)
  }

  update(dt: number): void {
    if (!this.live) return
    this.t += dt
    if (this.t >= this.dur) { this.stop(); return }
    const u = this.u
    u.uTime.value += dt
    // Blown up past its size and back, wobbling; at the end it thins and pops.
    const i = Math.min(1, this.t / 0.34)
    const o = Math.min(1, (this.dur - this.t) / 0.22)
    const k = i < 1 ? 1 - Math.pow(1 - i, 3) + 0.1 * Math.sin(i * Math.PI) : 1
    const wob = 0.05 * Math.exp(-this.t * 1.6) * Math.sin(this.t * 17)
    u.uR.value = this.r * (k - wob + (1 - o) * 0.08)
    u.uH.value = this.r * 0.72 * (k + wob * 1.6 + (1 - o) * 0.08)
    u.uSeen.value = o
    this.mesh.visible = true
  }

  stop(): void { this.live = false; this.mesh.visible = false }
  dispose(): void { this.mesh.geometry.dispose(); (this.mesh.material as ShaderMaterial).dispose(); this.mesh.removeFromParent() }
}
