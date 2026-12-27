import { CylinderGeometry, DoubleSide, Group, Mesh, PlaneGeometry, ShaderMaterial, type BufferGeometry } from 'three'
import { groundAt } from './ground'
import { PEN_GLSL, calmMarks } from './tellPen'

/**
 * ─── A level gained, round the hero (roadmap #307 round 2) ───────────────────
 *
 * Owner: "a high quality and super satisfying level up vfx around the player showing clearly that the player levels up". One thing
 * happens after the other, on the wall clock (the world itself is in slow motion just then):
 *
 *   0.00 s  a golden sun opens on the ground under him: rays pointing OUT, a star, a thin turning ring;
 *   0.05 s  two ribbons wind up round him from the feet over the head, and arrows climb between them ("up a level");
 *   0.75 s  the ribbons leave over his head, the sun's rays let go and run off along the ground.
 *
 * Flat gold with an ink line like every mark on the ground, laid over the picture and not added to it: it reads on snow as on grass.
 * Two draws, two small shaders, made once and compiled with the place. It follows him while it lasts.
 */

export const LEVEL_UP_S = 1.55
/** The tube the ribbons run on: its radius and height (m). */
const R = 0.92
const H = 2.9
const SUN = 3.3

const SUN_FRAG = /* glsl */`
uniform float uT;
uniform float uSpin;
varying vec2 vP;
${PEN_GLSL}
const vec3 GOLD = vec3(1.0, 0.62, 0.09);
const vec3 HOT = vec3(1.0, 0.93, 0.62);
void main() {
  float open = 1.0 - pow(1.0 - clamp(uT / 0.34, 0.0, 1.0), 3.0);
  float leave = smoothstep(0.78, ${LEVEL_UP_S.toFixed(2)}, uT);
  float r = 1.75 * open * (1.0 + 0.06 * sin(min(uT, 0.6) * 18.0) * exp(-uT * 5.0)) + leave * 1.45;
  float l = length(vP);
  float px = fwidth(vP.x) * 0.75;
  float ink = inkW(px);
  float a = atan(vP.y, vP.x) / TAU + 0.5;
  // Sixteen rays, every other one longer, pointing out; the sun's own body inside them.
  float n = 16.0;
  float cell = fract(a * n + uSpin) - 0.5;
  float odd = mod(floor(a * n + uSpin), 2.0);
  float reach = r * (odd > 0.5 ? 1.0 : 0.8);
  // It leaves from the inside out: the rays let go and run off, the ring and the star close.
  float reachMax = r * 0.99;
  float inner = mix(r * 0.56, reachMax, leave);
  float k = clamp((l - inner) / max(0.01, reach - inner), 0.0, 1.0);
  float side = abs(cell) / n * TAU * l;
  float w = mix(0.2, 0.0, k) * r * 0.62;
  float ray = max(side - w, max(inner - l, l - reach));
  float ring = abs(l - r * 0.5) - 0.055 * r * 0.6 * (1.0 - leave) + leave * 0.06;
  // A star in the middle, turning the other way.
  float sa = (fract((a - uSpin * 0.05) * 8.0) - 0.5) / 8.0 * TAU;
  float star = l * cos(sa) + abs(l * sin(sa)) * 1.9 - r * 0.34 * (1.0 - leave * 1.1);
  float d = min(min(ray, ring), max(star, 0.12 * r - l));
  float body = cover(d, px);
  float edge = cover(d - ink, px) * (1.0 - body);
  float wash = cover(l - r * 0.5, px) * 0.32 * (1.0 - leave);
  vec3 col = mix(GOLD, HOT, clamp(1.0 - k * 0.9, 0.0, 1.0) * 0.55 + 0.3 * smoothstep(0.3, 0.0, uT));
  float al = max(wash, max(body * 0.98, edge * 0.72));
  vec3 c = mix(mix(GOLD, col, step(0.01, body)), PEN_INK, edge * 0.86);
  al *= 1.0 - smoothstep(0.7, 1.0, leave);
  if (al < 0.01) discard;
  gl_FragColor = vec4(c, al);
  #include <colorspace_fragment>
}
`

const COIL_FRAG = /* glsl */`
uniform float uT;
uniform float uSpin;
varying vec2 vC; // round the hero 0..1, up 0..1
${PEN_GLSL}
const vec3 GOLD = vec3(1.0, 0.66, 0.1);
const vec3 HOT = vec3(1.0, 0.95, 0.72);
void main() {
  float round_ = ${(Math.PI * 2 * R).toFixed(3)};
  vec2 m = vec2(vC.x * round_, vC.y * ${H.toFixed(2)});
  float px = fwidth(m.y) * 0.75;
  float ink = max(0.05, px * 2.5);
  float head = 1.18 * (1.0 - pow(1.0 - clamp((uT - 0.03) / 0.62, 0.0, 1.0), 2.4));
  float tail = 1.2 * smoothstep(0.55, 1.25, uT);
  // Two ribbons, half a turn apart, one and a half turns up.
  float ph = fract((vC.x - vC.y * 1.5 + uSpin) * 2.0) - 0.5;
  float along = clamp((head - vC.y) / 0.5, 0.0, 1.0) * clamp((vC.y - tail) / 0.22, 0.0, 1.0);
  float w = 0.3 * smoothstep(0.0, 1.0, along);
  float d = abs(ph) * 0.5 * round_ * 0.6 - w;
  if (vC.y > head || vC.y < tail) d = 1.0;
  float body = cover(d, px);
  float edge = cover(d - ink, px) * (1.0 - body) * smoothstep(0.02, 0.2, along);
  vec3 col = mix(GOLD, HOT, smoothstep(-0.1, -0.24, d) * 0.85);
  // Arrows climbing between them: up a level.
  float cx = (fract(vC.x * 4.0 + uSpin * 0.6) - 0.5) / 4.0 * round_;
  float lane = floor(vC.x * 4.0 + uSpin * 0.6);
  float gap = 0.95;
  float y = m.y - uT * 3.1 + fract(lane * 0.5) * gap;
  float cy = (fract(y / gap) - 0.5) * gap;
  float arrow = max(abs(cy + abs(cx) * 0.85) - 0.085, abs(cx) - 0.23);
  float fade = smoothstep(0.02, 0.2, vC.y) * (1.0 - smoothstep(0.62, 0.95, vC.y)) * smoothstep(0.06, 0.2, uT) * (1.0 - smoothstep(0.85, 1.2, uT));
  arrow += (1.0 - fade) * 0.24;
  float ab = cover(arrow, px);
  float ae = cover(arrow - ink, px) * (1.0 - ab);
  float light = 0.2 * (1.0 - vC.y) * smoothstep(0.0, 0.15, uT) * (1.0 - smoothstep(0.7, 1.3, uT));
  vec3 c = mix(GOLD, PEN_INK, max(ae, 0.0));
  c = mix(c, HOT, ab);
  c = mix(c, PEN_INK, edge);
  c = mix(c, col, body);
  float al = max(light, max(max(ab * 0.96, ae * 0.7), max(body * 0.97, edge * 0.75)));
  if (al < 0.01) discard;
  gl_FragColor = vec4(c, al);
  #include <colorspace_fragment>
}
`

export interface Follow { x: number; z: number }

export class LevelUpFx {
  readonly root = new Group()
  private sun: Mesh<BufferGeometry, ShaderMaterial>
  private coil: Mesh<BufferGeometry, ShaderMaterial>
  private t = LEVEL_UP_S
  private last = 0
  private who: Follow | null = null
  private still = calmMarks()

  constructor() {
    const make = (geo: BufferGeometry, frag: string, vert: string): Mesh<BufferGeometry, ShaderMaterial> => {
      const mesh = new Mesh(geo, new ShaderMaterial({
        uniforms: { uT: { value: 0 }, uSpin: { value: 0 } }, vertexShader: vert, fragmentShader: frag,
        transparent: true, depthWrite: false, side: DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4
      }))
      mesh.frustumCulled = false
      mesh.visible = false
      this.root.add(mesh)
      return mesh
    }
    const plane = new PlaneGeometry(SUN * 2, SUN * 2)
    plane.rotateX(-Math.PI / 2)
    this.sun = make(plane, SUN_FRAG, 'varying vec2 vP; void main() { vP = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }')
    this.sun.renderOrder = 3
    const tube = new CylinderGeometry(R, R, H, 40, 1, true)
    tube.translate(0, H / 2, 0)
    this.coil = make(tube, COIL_FRAG, `varying vec2 vC; void main() { vC = vec2(uv.x, position.y / ${H.toFixed(2)}); vec3 p = position; p.xz *= 1.0 + 0.16 * vC.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }`)
    this.coil.renderOrder = 8
  }

  /** `who`: where he is, read each frame while it lasts. */
  play(who: Follow): void {
    this.who = who
    this.t = 0
    this.last = 0
    this.sun.visible = this.coil.visible = true
  }

  /** `now`: ms on the wall clock (the world is slowed down while it plays). */
  update(now: number): void {
    if (this.t >= LEVEL_UP_S || !this.who) return
    const dt = this.last ? Math.min(0.1, (now - this.last) / 1000) : 0
    this.last = now
    this.t += dt
    if (this.t >= LEVEL_UP_S) { this.clear(); return }
    const { x, z } = this.who
    const y = groundAt(x, z)
    this.sun.position.set(x, y + 0.07, z)
    this.coil.position.set(x, y, z)
    for (const m of [this.sun, this.coil]) {
      m.material.uniforms.uT!.value = this.still ? Math.max(0.5, this.t) : this.t
      m.material.uniforms.uSpin!.value = this.still ? 0 : this.t * (m === this.sun ? 0.55 : 0.7)
    }
  }

  clear(): void {
    this.t = LEVEL_UP_S
    this.who = null
    this.sun.visible = this.coil.visible = false
  }

  dispose(): void {
    for (const m of [this.sun, this.coil]) { m.geometry.dispose(); m.material.dispose() }
  }
}
