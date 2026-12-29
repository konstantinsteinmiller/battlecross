import {
  BufferAttribute, Color, CustomBlending, DoubleSide, DynamicDrawUsage, Group, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, OneFactor,
  OneMinusSrcAlphaFactor, ShaderMaterial, type Scene
} from 'three'
import { GROUND_GLSL, withGround } from './ground'
import { FIRE_GLSL, fireNoise } from './fireNoise'

/**
 * ─── What an attack leaves on the ground (#322) ──────────────────────────────
 *
 * One drawn pattern for every element, laid on the ground where a skill or an attack works: the size of the pattern IS the area
 * it reaches, and its shape says what it is before its colour does (a snowflake, a clock, a splash, a rune, cracks). Flat colour
 * on an ink line, like the previews (`telegraphs.ts`) and the characters.
 *
 * All of them are ONE draw: instances of one quad, the pattern cut in the fragment shader, set down on the ground's own height.
 */

export const DECAL = {
  /** Fissures running out: earth. */
  cracks: 0,
  /** A six-armed snowflake: ice. */
  frost: 1,
  /** What lightning burns into the ground: a tree of forks, twice as many ways every step out: shock. */
  forks: 2,
  /** A disc with long and short rays: holy light. */
  sun: 3,
  /** A splash with drops round it: poison, blood. */
  splat: 4,
  /** Rings, two triangles, runes: arcane. */
  rune: 5,
  /** Twelve marks and two running hands: time. */
  clock: 6,
  /** Curved arms round an eye: wind. */
  spiral: 7,
  /** A wreath of leaves: nature. */
  wreath: 8,
  /** A dark pool with feelers reaching in from its rim: shadow. */
  gloom: 9,
  /** Rings that swing like a string: song. */
  chord: 10,
  /** Honeycomb inside four brackets: tech. */
  hex: 11,
  /** A crown's points and chevrons that march inward: command. */
  crown: 12,
  /** Rings running out, unevenly: water. */
  ripple: 13,
  /** A turning ring of wisps: spirits. */
  wisps: 14,
  /** Four ticks round a struck body: "this one was hit". */
  struck: 15,
  /** Three gouges side by side: claws. */
  gouge: 16,
  /** Short dashes thrown out from the middle: steel. */
  dashes: 17,
  /** Burnt ground, embers glowing in it until they go out: fire. */
  scorch: 18,
  // Time, one picture a skill: what they had in common (a clock) told none of them apart.
  /** Chevrons that race round a track: haste. */
  track: 19,
  /** One arrow that chases its own tail: a loop. */
  loop: 20,
  /** Two arrows round each other: two change places. */
  swap: 21,
  /** A sundial: strokes round its rim, the shadow sweeping round once as it opens. */
  dial: 22,
  /** Rings that run back into their middle: an echo. */
  echo: 23,
  /** A great clock whose hands race and stop dead at twelve as it opens. */
  halt: 24,
  /** A clock running backward, and arrows with it. */
  rewind: 25,
  /** A tear along its heading, dark inside. */
  rift: 26,
  // What a charged blow leaves of the ground in its whole wedge (`strength`: half its angle): no signs, the ground itself.
  /** Burnt, fire still in it. */
  swathe: 27,
  /** White with frost, cracked. */
  rime: 28,
  /** Pools of venom. */
  slime: 29,
  /** Broken into plates. */
  torn: 30,
  /** Wet, foam running out over it. */
  wash: 31,
  /** Blown into ripples. */
  dunes: 32,
  /** Scored by a blade. */
  scored: 33,
  /** A pool of acid, wet and boiling, eating what it lies on. */
  acid: 34
} as const
export type Decal = (typeof DECAL)[keyof typeof DECAL]

const VERT = /* glsl */`
${GROUND_GLSL}
attribute vec4 iA;   // x, z, heading, radius
attribute vec4 iB;   // pattern, how far it has opened 0..1, how whole it still is 1..0, seed
attribute vec4 iC;   // colour, strength (over 1: a wave, gone from the middle out)
attribute vec3 iD;   // the lighter colour
varying vec2 vP;
varying vec4 vB;
varying vec3 vC;
varying vec3 vD;
varying float vR;
varying float vS;
void main() {
  vB = iB;
  vS = iC.w;
  vC = iC.rgb;
  vD = iD;
  vR = iA.w;
  vP = position.xy * 1.12;
  float s = sin(iA.z);
  float c = cos(iA.z);
  vec2 p = vP * iA.w;
  vec3 world = vec3(iA.x + p.x * c + p.y * s, 0.035 + iB.w * 0.006, iA.y - p.x * s + p.y * c);
  world.y += groundY(world.xz);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(world, 1.0);
}
`

const FRAG = /* glsl */`
uniform float uTime;
${FIRE_GLSL}
varying vec2 vP;
varying vec4 vB;
varying vec3 vC;
varying vec3 vD;
varying float vR;
varying float vS;
const float TAU = 6.2831853;
float hash(float n) { return fract(sin(n * 127.1) * 43758.5453); }
float cov(float d, float px) { return clamp(0.5 - d / px, 0.0, 1.0); }
float seg(vec2 p, vec2 a, vec2 b) {
  vec2 q = p - a, e = b - a;
  return length(q - e * clamp(dot(q, e) / dot(e, e), 0.0, 1.0));
}
// (Everything below is in shares of the pattern's radius.)
void main() {
  vec2 p = vP;
  float shape = floor(vB.x + 0.5);
  float k = vB.y;
  // (To a whole step: handed over per pixel it wavers in its last bits, and the hash tears the lines into rags.)
  float seed = floor(vB.w * 61.0 + 0.5) / 61.0;
  // (A dial has its twelve at the top of the picture, and what runs, runs the way a clock does.)
  if ((shape > 5.5 && shape < 6.5) || (shape > 18.5 && shape < 25.5)) p.y = -p.y;
  float l = length(p);
  // The quad's corners hold nothing: over a third of its pixels, on a device that paints them one by one.
  if (l > 1.11) discard;
#if PEN == 0
    if (l > k * 1.12) discard;
#ifdef BARE
      // The same burn from one look at the noise: soot, and veins that cool.
      vec2 n = fireAt(p * vR * 0.16 + seed * vec2(5.3, 9.7)).rg;
      float burnt = clamp((k * (1.02 + 0.2 * (n.x - 0.5)) - l) * 7.0, 0.0, 1.0);
      float lit = clamp((1.0 - abs(n.y * 2.0 - 1.0) * 2.4 + n.x * 0.9 - 0.3 - l * 0.55 - (1.0 - vB.z) * 1.6 - clamp(((k - l) * vR - 1.2) * 0.26, 0.0, 1.0) * 0.62) * 2.4, 0.0, 1.0) * burnt;
      float all = max(burnt * 0.74 * min(1.0, vB.z * 2.0), lit);
      if (vS > 1.0) all *= clamp((l - (1.0 - vB.z) * 1.15 + 0.2) * 4.0, 0.0, 1.0) * (vS - 1.0); else all *= vS;
      if (all < 0.01) discard;
      gl_FragColor = vec4(mix(vec3(0.03, 0.018, 0.015), mix(vC, vec3(1.0, 0.72, 0.25), lit * 0.5), lit), 1.0);
      #include <colorspace_fragment>
      gl_FragColor = vec4(gl_FragColor.rgb * all, all);
#else
    // Burnt, unevenly to its rim, and the fire still in it: patches and veins that cool from the rim inward. No pen here: it is not a sign, it is soot.
    vec2 m = p * vR * 0.11 + seed * vec2(5.3, 9.7);
    float big = fireAt(m).r;
    float fine = fireAt(m * 2.3 + big * 0.1).g;
    float R = k * (0.92 + 0.2 * (big - 0.5));
    float burnt = smoothstep(R, R - 0.26, l + (fine - 0.5) * 0.2);
    float vein = 1.0 - abs(fine * 2.0 - 1.0) * 2.4;
    float heat = vein * 0.75 + (big - 0.5) * 0.9 + 0.25 - l * 0.55 - (1.0 - vB.z) * 1.5 + 0.12 * sin(uTime * 7.0 + big * 20.0);
    // Over a wide place it burns only near its front: what lies metres behind that is soot with a few embers.
    heat -= smoothstep(1.2, 5.0, (k - l) * vR) * 0.62;
    // A last lick of light along the rim where it is still eating outward.
    heat = max(heat, (1.0 - smoothstep(0.0, 0.09, abs(l - R + 0.05 + (fine - 0.5) * 0.2))) * (0.75 - (1.0 - vB.z) * 1.8));
    vec3 soot = mix(vec3(0.012, 0.008, 0.008), vec3(0.05, 0.03, 0.022), fine);
    float lit = smoothstep(0.08, 0.4, heat) * burnt;
    float all = max(burnt * 0.74 * smoothstep(0.0, 0.5, vB.z), lit * 0.95);
    if (vS > 1.0) { float back = (1.0 - vB.z) * 1.15 - 0.15; all *= smoothstep(back - 0.06, back + 0.2, l) * (vS - 1.0); } else all *= vS;
    if (all < 0.004) discard;
    gl_FragColor = vec4(mix(soot, fireRamp(clamp(heat, 0.0, 0.8 - 0.2 * smoothstep(3.0, 7.0, vR)), vC), lit), 1.0);
    #include <colorspace_fragment>
    gl_FragColor = vec4(gl_FragColor.rgb * all, all);
#endif
#elif PEN == 4
  // The heading runs up the quad; everything here is measured in metres.
  float half_ = vS;
  float a = atan(p.x, p.y);
  vec2 w = p * vR;
  float big = fireAt(w * 0.075 + seed * vec2(5.3, 9.7)).r;
  float fine = fireAt(w * 0.19 + seed * vec2(2.1, 4.3)).g;
  float far = l * vR;
  float edge = min((half_ - abs(a)) * far, (k - l) * vR);
  float in_ = smoothstep(0.0, 0.34, edge + (fine - 0.5) * 0.55);
  // It goes in patches, from nowhere in particular.
  in_ *= smoothstep(0.0, 0.3, vB.z * 1.35 - big * 0.42);
  if (in_ < 0.01 && shape < 33.5) discard;
  vec3 col = vC;
  float all = in_;
  if (shape > 33.5) {
    // One pool, its rim lobed as it ran; it sinks back into its middle as it dries. Swells roll through it and catch the light.
    float rim = (k * (0.94 - 0.3 * (1.0 - vB.z)) - l) * vR + (big - 0.5) * 1.1 + (fine - 0.5) * 0.35 - 0.12;
    if (rim < 0.0) discard;
    vec2 m = w * 0.13 + seed * vec2(3.1, 6.7);
    vec2 roll = vec2(uTime * 0.05, -uTime * 0.04);
    float h0 = fireAt(m + roll).r + 0.5 * fireAt(m * 2.1 - roll * 2.0).g;
    float hx = fireAt(m + roll + vec2(0.02, 0.0)).r + 0.5 * fireAt((m + vec2(0.02, 0.0)) * 2.1 - roll * 2.0).g;
    float hy = fireAt(m + roll + vec2(0.0, 0.02)).r + 0.5 * fireAt((m + vec2(0.0, 0.02)) * 2.1 - roll * 2.0).g;
    float dome = 1.0 - smoothstep(0.0, 0.3, rim);
    vec2 slope = vec2(h0 - hx, h0 - hy) * 5.0 + p / max(l, 0.05) * dome * 0.8;
    float lit = dot(slope, vec2(-0.55, 0.83));
    col = mix(vC * vec3(0.3, 0.42, 0.16), vC, clamp(0.55 + lit * 0.6 + (h0 - 0.75) * 0.5, 0.0, 1.0));
    // Boiling: round blisters come up and are gone.
    float cell = fireAt(w * 0.21 + vec2(seed, uTime * 0.09)).g;
    float blister = smoothstep(0.66, 0.7, cell) - smoothstep(0.74, 0.8, cell);
    col = mix(col, vD, blister * 0.7);
    col = mix(col, vD, smoothstep(0.42, 0.62, lit));
    col = mix(vC * 0.1, col, smoothstep(0.02, 0.1, rim));
    all = smoothstep(0.0, 0.03, rim) * mix(0.0, 0.92, smoothstep(0.0, 0.35, vB.z));
  } else if (shape < 27.5) {
    float vein = 1.0 - abs(fine * 2.0 - 1.0) * 2.4;
    float heat = vein * 0.75 + (big - 0.5) * 0.9 + 0.2 - (1.0 - vB.z) * 1.7 - smoothstep(0.8, 6.0, (k - l) * vR) * 0.35;
    heat = max(heat, (1.0 - smoothstep(0.0, 0.5, abs(edge - 0.2 + (fine - 0.5) * 0.5))) * (0.7 - (1.0 - vB.z) * 2.0));
    float lit = smoothstep(0.08, 0.4, heat);
    col = mix(mix(vec3(0.012, 0.008, 0.008), vec3(0.05, 0.03, 0.022), fine), fireRamp(clamp(heat, 0.0, 0.62), vC), lit);
    all = in_ * mix(0.78, 0.95, lit);
  } else if (shape < 28.5) {
    float n2 = fireAt(w * 0.31 + 3.7).r;
    float vein = 1.0 - smoothstep(0.0, 0.1, abs(fine - 0.5));
    float vein2 = 1.0 - smoothstep(0.0, 0.07, abs(n2 - 0.5));
    col = mix(vC * 0.62, vC, smoothstep(0.3, 0.7, big));
    col = mix(col, vD, clamp(smoothstep(0.52, 0.72, fine) * 0.75 + vein * 0.55 + vein2 * 0.35, 0.0, 1.0));
    // Hoar at its rim, thicker than its middle.
    col = mix(col, vec3(1.0), 0.8 * (1.0 - smoothstep(0.1, 0.9, edge + (fine - 0.5) * 0.7)));
    all = in_ * 0.86;
  } else if (shape < 29.5) {
    float h = big * 0.62 + fine * 0.38;
    float hx = fireAt((w + vec2(0.22, 0.0)) * 0.075 + seed * vec2(5.3, 9.7)).r * 0.62 + fireAt((w + vec2(0.22, 0.0)) * 0.19 + seed * vec2(2.1, 4.3)).g * 0.38;
    float hy = fireAt((w + vec2(0.0, 0.22)) * 0.075 + seed * vec2(5.3, 9.7)).r * 0.62 + fireAt((w + vec2(0.0, 0.22)) * 0.19 + seed * vec2(2.1, 4.3)).g * 0.38;
    float pool = smoothstep(0.36, 0.43, h);
    vec2 slope = vec2(h - hx, h - hy) * 6.0;
    float shine = smoothstep(0.35, 0.8, dot(slope, vec2(-0.6, 0.8)));
    col = mix(vC * vec3(0.16, 0.34, 0.12), vC * 0.85, smoothstep(0.4, 0.62, h + slope.y * 0.12));
    col = mix(col, vC * 0.12, (1.0 - smoothstep(0.0, 0.05, h - 0.37)) * pool);
    col = mix(col, vD, shine * 0.85);
    all = in_ * max(pool * 0.93, 0.35);
    col = mix(vC * 0.18, col, pool);
  } else if (shape < 30.5) {
    // Plates, longer the way the blow ran, each at its own tilt; the dark between them, wider near him who struck.
    vec2 q = vec2(a * far, far * 0.72) * 0.85 + (big - 0.5) * 0.8 + seed * 31.0;
#ifdef BARE
    // (Laid in staggered rows, bent by the noise: nine cells a pixel is too much here.)
    q += (vec2(fine, big) - 0.5) * 0.55;
    q.x += 0.5 * mod(floor(q.y), 2.0);
    vec2 f0 = fract(q);
    float gap = min(min(f0.x, 1.0 - f0.x), min(f0.y, 1.0 - f0.y)) * 1.5;
    float tone = hash(dot(floor(q), vec2(1.0, 57.0)));
#else
    vec2 c0 = floor(q), f0 = q - c0;
    float d1 = 9.0, d2 = 9.0, tone = 0.0;
    vec2 to = vec2(0.0);
    for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
      vec2 g = vec2(float(i), float(j));
      float m = dot(c0 + g, vec2(1.0, 57.0));
      vec2 o = g + 0.15 + 0.7 * vec2(hash(m), hash(m + 0.37)) - f0;
      float dd = dot(o, o);
      if (dd < d1) { d2 = d1; d1 = dd; tone = hash(m + 0.71); to = o; } else if (dd < d2) d2 = dd;
    }
    float gap = sqrt(d2) - sqrt(d1);
    tone = tone * 0.6 + 0.4 * clamp(0.5 - to.y * 0.7 + to.x * 0.4, 0.0, 1.0);
#endif
    float wide = 0.07 + 0.11 * (1.0 - l) + (fine - 0.5) * 0.1;
    float open = 1.0 - smoothstep(wide, wide + 0.022, gap);
    float lip = (1.0 - smoothstep(wide + 0.07, wide + 0.11, gap)) * (1.0 - open);
    col = mix(vC * 0.55, vC, tone) * (0.86 + 0.28 * fine);
    col = mix(col, vD, lip * 0.5);
    col = mix(col, vec3(0.022, 0.013, 0.008), open);
    all = in_ * mix(0.88, 1.0, open);
  } else if (shape < 31.5) {
    float run = far * 1.5 - uTime * 2.2 + (big - 0.5) * 7.0;
    float foam = smoothstep(0.72, 0.95, sin(run) * 0.5 + 0.5 + (fine - 0.5) * 0.9) * smoothstep(0.35, 0.6, fine);
    foam = max(foam, 1.0 - smoothstep(0.05, 0.45, edge + (fine - 0.5) * 0.5));
    col = mix(vC * 0.32, vC * 0.8, smoothstep(0.3, 0.7, big));
    col = mix(col, vD, foam);
    all = in_ * mix(0.62, 0.95, foam);
  } else if (shape < 32.5) {
    float wave = sin(far * 5.2 + (big - 0.5) * 11.0 + a * 1.5);
    col = mix(vC * 0.62, vC, 0.5 + 0.5 * wave);
    col = mix(col, vD, smoothstep(0.7, 1.0, wave) * 0.7) * (0.9 + 0.2 * fine);
    all = in_ * (0.62 + 0.2 * smoothstep(-0.2, 0.8, wave));
  } else {
    // Many cuts side by side, each its own length; a lip of thrown-up earth on one side.
    float s = a * 5.0 + (big - 0.5) * 0.5 + 40.0;
    float id = floor(s);
    float from = 0.14 + 0.42 * hash(id + seed);
    float to = 0.7 + 0.28 * hash(id * 1.7 + seed);
    float along = (l - from) / (to - from);
    float thick = (0.035 + 0.065 * hash(id * 2.3 + seed)) * smoothstep(0.0, 0.25, along) * smoothstep(1.0, 0.7, along) * (0.7 + 0.6 * fine);
    float off = (s - id - 0.5) / 5.0 * far + 0.7 * (hash(id + 0.3) - 0.5);
    float cut = 1.0 - smoothstep(thick, thick + 0.03, abs(off));
    float lip = (1.0 - smoothstep(thick * 1.3, thick * 1.3 + 0.07, abs(off - 0.09))) * (1.0 - cut) * step(0.02, thick);
    col = mix(vC, vec3(0.03, 0.02, 0.014), cut);
    col = mix(col, vD, lip * 0.6);
    // The dust of it lies thin over the whole wedge.
    all = in_ * max(max(cut, lip * 0.85) * step(0.004, thick), 0.16 * smoothstep(0.4, 0.7, big));
  }
  all *= min(1.0, vB.z * 3.0);
  if (all < 0.01) discard;
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
  gl_FragColor = vec4(gl_FragColor.rgb * all, all);
#else
  float px = max(max(fwidth(p.x), fwidth(p.y)), 1e-4) * 1.1;
#if PEN == 1
    if (l > k * 1.12) discard;
    // The burn a stroke leaves: from its foot five ways run out, and every one splits, and splits again. White-hot, then its own colour, then char.
    vec2 q = p + (fireAt(p * 0.5 + seed * vec2(3.1, 7.7)).rg - 0.5) * 0.2 * smoothstep(0.02, 0.3, l);
#ifndef BARE
    q += (fireAt(p * 1.9 + seed).gr - 0.5) * 0.05 * smoothstep(0.05, 0.3, l);
#endif
    float l2 = length(q);
    float a2 = atan(q.x, q.y) / TAU;
    float b = l2 < 0.2 ? 0.0 : l2 < 0.44 ? 1.0 : l2 < 0.7 ? 2.0 : 3.0;
    float lo = b < 0.5 ? 0.0 : b < 1.5 ? 0.2 : b < 2.5 ? 0.44 : 0.7;
    float hi = b < 0.5 ? 0.2 : b < 1.5 ? 0.44 : b < 2.5 ? 0.7 : 1.0;
    float n = 5.0 * exp2(b);
    float t = (l2 - lo) / (hi - lo);
    t = t * t * (3.0 - 2.0 * t);
    float s = floor(seed * 61.0);
    float best = 9.0;
    for (int i = -1; i < 2; i++) {
      float id = floor(a2 * n) + float(i);
      float me = mod(id, n) + b * 41.0 + s * 7.0;
      float up = floor(id * 0.5);
      float par = mod(up, n * 0.5) + (b - 1.0) * 41.0 + s * 7.0;
      float to = (id + 0.5 + 0.62 * (hash(me) - 0.5)) / n;
      float from = b < 0.5 ? to : (up + 0.5 + 0.62 * (hash(par) - 0.5)) / (n * 0.5);
      // Some ways end early, and what would have come of them with them.
      bool dead = (b > 1.5 && hash(me + 3.0) < 0.26) || (b > 2.5 && hash(par + 3.0) < 0.26);
      if (!dead) best = min(best, abs(sin((a2 - mix(from, to, t)) * TAU)) * l2 + step(0.25, abs(a2 - mix(from, to, t))) * 9.0 + (b > 2.5 ? max(0.0, l2 - 0.78 - 0.2 * hash(me + 9.0)) * 2.0 : 0.0));
    }
    best = min(best, max(l2 - 0.045, 0.0));
    float w = (0.026 - 0.019 * l2) * min(1.0, 2.2 / vR + 0.25);
    float front = smoothstep(k * 1.02, k * 0.9, l2);
    float hot = smoothstep(0.35, 0.95, vB.z);
    float line = cov(best - w, px) * front;
    float glow = exp(-best * best / (w * w * 22.0)) * front * hot * (0.62 + 0.38 * step(0.35, hash(floor(uTime * 26.0) + s)));
    vec3 char_ = vec3(0.045, 0.03, 0.05);
    vec3 col = mix(char_, mix(vC, vec3(1.0), cov(best - w * 0.6, px) * hot), max(hot, 0.0));
    float cover = max(line * smoothstep(0.0, 0.3, vB.z), glow * 0.55);
    // The air over all of it glows for a blink, so its true reach is seen.
    float air = 0.07 * hot * smoothstep(0.98, 0.9, l) * front;
    col = mix(col, vC, (1.0 - line) * step(0.001, glow + air));
    cover = max(cover, air) * min(vS, 1.0);
    if (cover < 0.004) discard;
    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
    gl_FragColor = vec4(gl_FragColor.rgb * cover, cover);
#else
  float a = atan(p.x, p.y);
  float d = 9.0;   // the drawn line: outside > 0
  float h = 9.0;   // its lighter heart
  float fill = 0.0; // the wash inside
  float line = 0.028 + 0.02 / max(0.6, vR);
#if PEN == 2
  if (shape < 0.5) {
    // Fissures: long bends, each to its own reach, with a branch.
    float n = 7.0;
    float id = floor(a / TAU * n + 0.5);
    float who = mod(id + n, n) + seed * 17.0;
    float way = id / n * TAU + (hash(who) - 0.5) * 0.45;
    float z = l * 3.2 + hash(who + 3.0) * 4.0;
    float bend = (abs(fract(z) - 0.5) - 0.25) * 0.42 + sin(z * 4.1) * 0.03;
    float reach = k * (0.62 + 0.38 * hash(who + 7.0));
    float side = sin(a - way) * l - bend * smoothstep(0.0, 0.35, l) * 0.55;
    // (As wide in metres on a big quake as on a small one: more of them would be the same picture held closer.)
    float w = 0.062 * min(1.0, 6.0 / vR) * (1.0 - l / max(reach, 0.01)) + 0.006;
    d = max(abs(side) - w, l - reach);
    // The branch leaves it halfway.
    float turn = hash(who + 11.0) > 0.5 ? 1.0 : -1.0;
    float out_ = l - reach * 0.42;
    float s2 = side - turn * out_ * 0.62 - turn * (abs(fract(z * 1.3) - 0.5) - 0.25) * 0.1;
    d = min(d, max(max(abs(s2) - w * 0.62, -out_), l - reach * 0.86));
    d = min(d, l - 0.09 * k * min(1.0, 5.0 / vR));
    h = d + 0.03;
    fill = 0.26 * cov(l - 0.8 * k - 0.05 * sin(a * 9.0 + seed * 9.0), 0.25);
  } else if (shape < 1.5) {
    // Snowflake: six arms, three pairs of barbs each.
    float t = mod(a + TAU / 12.0, TAU / 6.0) - TAU / 12.0;
    vec2 q = l * vec2(cos(t), abs(sin(t)));
    float w = 0.026 + 0.012 * (1.0 - l);
    d = max(q.y - w, q.x - k * 0.97);
    for (int i = 0; i < 3; i++) {
      float at = 0.34 + 0.22 * float(i);
      if (at < k) d = min(d, seg(q, vec2(at, 0.0), vec2(at + 0.15 - 0.02 * float(i), 0.2 - 0.035 * float(i))) - w * 0.8);
    }
    d = min(d, abs(l * cos(t) - 0.2 * k) - w * 0.8 + step(0.22, l));
    h = d + 0.018;
    fill = 0.36 * cov(l - k * (0.86 + 0.1 * cos(a * 6.0)), 0.04);
  } else if (shape < 3.5) {
    // The sun: a ring, long and short rays.
    float n = 8.0;
    float x = fract(a / TAU * n + uTime * 0.06) - 0.5;
    float x2 = fract(a / TAU * n + 0.5 + uTime * 0.06) - 0.5;
    float R0 = 0.44 * k;
    float ray = max(abs(x) * TAU / n * l - 0.13 * (1.0 - smoothstep(R0, k * 0.98, l)), max(R0 + 0.05 - l, l - k * 0.98));
    float ray2 = max(abs(x2) * TAU / n * l - 0.09 * (1.0 - smoothstep(R0, k * 0.76, l)), max(R0 + 0.05 - l, l - k * 0.76));
    d = min(min(ray, ray2), abs(l - R0) - 0.026);
    h = d + 0.03;
    fill = 0.3 * cov(l - R0, px) + 0.1 * cov(l - k, 0.06);
  } else if (shape < 4.5) {
    // A splash: uneven lobes, drops flung past them.
    float n = 9.0;
    float id = floor(a / TAU * n + 0.5);
    float who = mod(id + n, n) + seed * 31.0;
    float x = (a / TAU * n - id);
    float R = k * (0.5 + 0.09 * sin(a * 3.0 + seed * 20.0) + 0.3 * hash(who) * pow(max(0.0, cos(x * 3.1416)), 1.6));
    d = l - R;
    vec2 q = l * vec2(sin(x * TAU / n), cos(x * TAU / n));
    float far = k * (0.76 + 0.2 * hash(who + 5.0));
    d = min(d, length((q - vec2(0.0, far)) * vec2(1.0, 0.7)) - 0.055 * hash(who + 9.0) - 0.012);
    // The shine on it, and bubbles.
    h = length(p - vec2(-0.16, 0.2) * k) - 0.1 * k;
    h = min(h, abs(length(p - vec2(0.2, -0.12) * k) - 0.09 * k) - 0.012);
  } else if (shape < 5.5) {
    // Runes: two rings, two triangles, a mark in every point.
    float turn = a + uTime * 0.25;
    d = min(abs(l - 0.95 * k), abs(l - 0.76 * k)) - 0.018;
    for (int i = 0; i < 2; i++) {
      float b = turn + float(i) * TAU / 6.0;
      float t = mod(b + TAU / 6.0, TAU / 3.0) - TAU / 6.0;
      d = min(d, abs(l * cos(t) - 0.38 * k) - 0.016 + step(0.77 * k, l));
    }
    float c = fract(turn / TAU * 12.0) - 0.5;
    vec2 q = vec2(c * TAU / 12.0 * l, l - 0.855 * k);
    float odd = mod(floor(turn / TAU * 12.0), 3.0);
    float g = odd < 0.5 ? abs(q.x) + abs(q.y) - 0.045 : odd < 1.5 ? max(abs(q.x) - 0.014, abs(q.y) - 0.045) : max(abs(abs(q.x) - 0.026) - 0.01, abs(q.y) - 0.036);
    d = min(d, g);
    h = min(d + 0.012, l - 0.07 * k);
    fill = 0.2 * cov(l - 0.95 * k, px);
  } else if (shape < 6.5) {
    // The clock: a rim, twelve marks, two hands that run.
    float x = fract(a / TAU * 12.0 + 0.5) - 0.5;
    float big = mod(floor(a / TAU * 12.0 + 0.5) + 12.0, 3.0) < 0.5 ? 1.0 : 0.0;
    d = abs(l - 0.93 * k) - 0.022;
    d = min(d, max(abs(x) * TAU / 12.0 * l - (0.014 + 0.012 * big), max(l - 0.86 * k, (0.74 - 0.06 * big) * k - l)));
    float w1 = uTime * 5.0 + seed * 6.0;
    float w2 = uTime * 0.8 + seed * 3.0;
    vec2 e1 = vec2(sin(w1), cos(w1)) * 0.66 * k;
    vec2 e2 = vec2(sin(w2), cos(w2)) * 0.42 * k;
    float hands = min(seg(p, -e1 * 0.18, e1) - 0.018, seg(p, vec2(0.0), e2) - 0.034);
    d = min(min(d, hands), l - 0.06 * k);
    h = min(d + 0.014, l - 0.03);
    // What it has run over.
    float swept = mod(w1 - a, TAU) / TAU;
    fill = (0.16 + 0.2 * (1.0 - smoothstep(0.0, 0.35, swept))) * cov(l - 0.93 * k, px);
  } else if (shape < 7.5) {
    // Wind: arms curling into an eye, drawn thick in their middle.
    float t = a / TAU * 4.0 + l * 1.15 / max(k, 0.05) + uTime * 1.6;
    float x = abs(fract(t) - 0.5) * TAU / 4.0 * l;
    float w = 0.085 * sin(clamp((l / max(k, 0.05) - 0.16) / 0.82, 0.0, 1.0) * 3.1416);
    d = x - w;
    float x2 = abs(fract(t + 0.42) - 0.5) * TAU / 4.0 * l;
    d = min(d, x2 - 0.4 * w * step(0.35 * k, l));
    if (w <= 0.003) d = 1.0;
    h = d + 0.036;
    fill = 0.16 * cov(l - 0.94 * k, 0.1);
  } else if (shape < 8.5) {
    // A wreath: leaves along a ring, every one with its rib.
    float n = 13.0;
    float x = fract(a / TAU * n + uTime * 0.02) - 0.5;
    vec2 q = vec2(x * TAU / n * 0.82 * k, l - 0.82 * k);
    float s = mod(floor(a / TAU * n + uTime * 0.02), 2.0) < 0.5 ? 1.0 : -1.0;
    q = mat2(0.82, 0.57 * s, -0.57 * s, 0.82) * q;
    float leaf = abs(q.y) - 0.115 * k * max(0.0, 1.0 - pow(abs(q.x) / (0.21 * k), 2.0));
    leaf = max(leaf, abs(q.x) - 0.2 * k);
    d = min(leaf, abs(l - 0.82 * k) - 0.014);
    h = max(abs(q.y) - 0.008, abs(q.x) - 0.15 * k);
    fill = 0.2 * cov(l - 0.8 * k, px);
  } else if (shape < 9.5) {
    // Gloom: a dark pool, feelers from its rim.
    float n = 11.0;
    float id = floor(a / TAU * n);
    float who = mod(id + n, n) + seed * 13.0;
    float x = fract(a / TAU * n) - 0.5 + 0.22 * sin(l * 9.0 - uTime * 2.4 + who);
    float in_ = k * (0.32 + 0.36 * hash(who));
    float w = 0.17 * smoothstep(in_, k * 0.94, l);
    d = max(abs(x) * TAU / n * l - w, max(in_ - l, l - 0.96 * k));
    d = min(d, abs(l - 0.94 * k) - 0.02);
    h = max(abs(l - 0.94 * k) - 0.008, -0.01);
    fill = -0.42 * cov(l - 0.93 * k, px);
  } else if (shape < 10.5) {
    // A chord: rings that swing like strings, a dot riding each.
    d = 9.0;
    for (int i = 0; i < 4; i++) {
      float R = k * (0.32 + 0.21 * float(i));
      float sw = 0.03 * sin(a * (6.0 + float(i) * 2.0) + uTime * (9.0 - float(i) * 3.0)) * k;
      d = min(d, abs(l - R - sw) - 0.013 - 0.004 * float(i));
      float b = uTime * (1.3 - 0.4 * float(i)) + float(i) * 1.9 + seed * 6.0;
      d = min(d, length(p - vec2(sin(b), cos(b)) * R) - 0.045);
    }
    h = d + 0.02;
    fill = 0.14 * cov(l - 0.95 * k, 0.05);
  } else if (shape < 11.5) {
    // Honeycomb inside four brackets.
    vec2 q = p * 4.6;
    vec2 r_ = vec2(1.0, 1.7320508);
    vec2 g1 = mod(q, r_) - r_ * 0.5;
    vec2 g2 = mod(q - r_ * 0.5, r_) - r_ * 0.5;
    vec2 g = dot(g1, g1) < dot(g2, g2) ? g1 : g2;
    vec2 cell = q - g;
    float hexd = max(abs(g.x), dot(abs(g), vec2(0.5, 0.8660254)));
    float on = step(length(cell) / 4.6, 0.7 * k);
    float lit = step(0.72, hash(dot(floor(cell * 2.0 + 0.5), vec2(3.0, 7.0)) + floor(uTime * 7.0 + seed * 9.0)));
    d = on > 0.5 ? (0.455 - hexd) / 4.6 : 1.0;
    float arc = max(abs(l - 0.92 * k) - 0.032, (abs(fract(a / TAU * 4.0 + 0.5) - 0.5) - 0.32) * 1.5 * l);
    d = min(d, arc);
    h = arc + 0.022;
    fill = on * (0.12 + 0.42 * lit) + 0.08 * cov(l - 0.92 * k, px);
  } else if (shape < 12.5) {
    // A crown laid flat: points all round, chevrons marching to the middle.
    float n = 10.0;
    float x = abs(fract(a / TAU * n) - 0.5) * 2.0;
    float top = k * (0.7 + 0.26 * (1.0 - x));
    d = max(l - top, k * 0.64 - l);
    float hole = max(l - top + 0.05, k * 0.69 - l);
    d = max(d, -hole);
    d = min(d, length(vec2((fract(a / TAU * n) - 0.5) * TAU / n * l, l - k * 0.985)) - 0.032);
    float m = 5.0;
    float y = abs(fract(a / TAU * m) - 0.5) * TAU / m * l;
    float v = (fract((l + y * 0.8) / 0.2 + uTime * 1.1) - 0.5) * 0.2;
    d = min(d, max(max(abs(v) - 0.03, y - 0.11), max(l - 0.56 * k, 0.16 * k - l)));
    h = d + 0.022;
    fill = 0.2 * cov(l - 0.66 * k, px);
  } else if (shape < 13.5) {
    // Ripples, uneven, broken where they pass.
    float R = k * (1.0 + 0.035 * sin(a * 5.0 + seed * 9.0) + 0.02 * sin(a * 11.0));
    d = abs(l - 0.95 * R) - 0.035;
    d = min(d, max(abs(l - 0.68 * R) - 0.024, abs(fract(a / TAU * 3.0 + seed) - 0.5) * 2.0 - 0.8));
    d = min(d, max(abs(l - 0.4 * R) - 0.018, abs(fract(a / TAU * 2.0 + seed + 0.3) - 0.5) * 2.0 - 0.75));
    h = d + 0.026;
    fill = 0.28 * cov(l - 0.95 * R, px);
  } else if (shape < 14.5) {
    // Wisps: drops with tails, turning.
    float n = 7.0;
    float t = a / TAU * n - uTime * 0.7;
    float x = fract(t) - 0.5;
    vec2 q = vec2(x * TAU / n * 0.76 * k, l - 0.76 * k);
    float u = clamp(0.5 - q.x / (0.62 * k), 0.0, 1.0);
    float w = 0.34 * k * pow(u, 1.0) * sqrt(max(0.0, 1.0 - u)) ;
    d = max(abs(q.y - 0.05 * sin(u * 7.0 + uTime * 5.0) * (1.0 - u)) - w, abs(q.x) - 0.31 * k);
    d = min(d, abs(l - 0.44 * k) - 0.014);
    h = length((q - vec2(-0.17 * k, 0.0))) - 0.045 * k;
    fill = 0.2 * cov(l - 0.94 * k, 0.05);
  } else if (shape < 15.5) {
    // Struck: four wedges that snap in round the body.
    float t = mod(a, TAU / 4.0) - TAU / 8.0;
    vec2 q = l * vec2(cos(t), sin(t));
    float in_ = 1.0 - 0.34 * k;
    d = max(abs(q.y) - 0.3 * (q.x - in_ + 0.02), q.x - in_ - 0.42);
    d = min(d, max(abs(l - in_ + 0.1) - 0.028, 0.2 - abs(t)));
    h = d + 0.05;
  } else if (shape < 16.5) {
    // Gouges: three long cuts along the heading.
    for (int i = 0; i < 3; i++) {
      float o = (float(i) - 1.0) * 0.4;
      float y = p.y + 0.12 * abs(float(i) - 1.0);
      float bend = o + 0.14 * o * y;
      float reach = k * 2.0 - 1.0;
      float w = 0.1 * max(0.0, 1.0 - pow(abs(y) / 0.92, 2.0));
      d = min(d, max(abs(p.x - bend) - w, y - reach));
    }
    h = d + 0.05;
  } else {
    // Dashes thrown out: steel on ground.
    float n = 14.0;
    float id = floor(a / TAU * n);
    float who = id + seed * 19.0;
    float x = (fract(a / TAU * n) - 0.5) * TAU / n * l;
    float from = k * (0.36 + 0.2 * hash(who));
    float to = k * (0.72 + 0.27 * hash(who + 4.0));
    d = max(abs(x) - 0.034 * smoothstep(from - 0.02, to, l), max(from - l, l - to));
    h = d + 0.02;
  }
#else
    // ── Time ──
    if (shape < 19.5) {
      // A track: chevrons race round it, a second lane inside runs faster, short dashes on the rim.
      float n = 14.0;
      vec2 q = vec2((fract(a / TAU * n - uTime * 1.5) - 0.5) * TAU / n * 0.8 * k, l - 0.8 * k);
      d = max(abs(q.x + abs(q.y) * 0.85 - 0.05 * k) - 0.034 * k, abs(q.y) - 0.115 * k);
      vec2 q2 = vec2((fract(a / TAU * 9.0 - uTime * 1.9) - 0.5) * TAU / 9.0 * 0.56 * k, l - 0.56 * k);
      d = min(d, max(abs(q2.y) - 0.014 - 0.02 * smoothstep(-0.2, 0.2, q2.x), abs(q2.x) - 0.12 * k));
      d = min(d, max(abs(l - 0.96 * k) - 0.014, (abs(fract(a / TAU * 28.0) - 0.5) - 0.32) * 0.3));
      h = d + 0.022;
      fill = 0.13 * cov(l - 0.96 * k, px) + 0.14 * cov(abs(l - 0.8 * k) - 0.14 * k, px);
    } else if (shape < 21.5) {
      // Arrows round a ring, thin at the tail, a broad head.
      float n = shape < 20.5 ? 1.0 : 2.0;
      float t = fract(a / TAU * n - uTime * (n < 1.5 ? 1.15 : 0.75) + seed);
      float R = 0.76 * k;
      float head = 0.86 - 0.05 * n;
      float w = t < head ? 0.012 + 0.07 * t * t : 0.2 * (0.97 - t) / (0.97 - head);
      d = max(abs(l - R) - w * k, max(t - 0.97, 0.06 - t) * TAU / n * R);
      d = min(d, abs(l - 0.95 * k) - 0.012);
      h = d + 0.024;
      fill = 0.16 * cov(abs(l - R) - 0.13 * k, px) + 0.08 * cov(l - 0.95 * k, px);
    } else if (shape < 22.5) {
      // A sundial: its rim is there at once, the shadow runs round once as it opens, and lies over all it has passed.
      float x = fract(a / TAU * 12.0 + 0.5) - 0.5;
      float id = mod(floor(a / TAU * 12.0 + 0.5) + 12.0, 12.0);
      float at = x * TAU / 12.0 * l;
      float many = mod(id, 3.0);
      float bars = many < 0.5 ? abs(at) - 0.022 : many < 1.5 ? abs(abs(at) - 0.028) - 0.009 : min(abs(at) - 0.009, abs(abs(at) - 0.042) - 0.009);
      d = min(abs(l - 0.95) - 0.018, abs(l - 0.72) - 0.01);
      d = min(d, max(bars, max(l - 0.905, 0.765 - l)));
      float run = mod(a, TAU) - k * TAU;
      // The shadow's edge: a long narrow blade from the middle.
      float edge = max(abs(sin(run)) * l - 0.045 * (1.0 - l), max(l - 0.7, -cos(run)));
      d = min(d, edge);
      h = min(d + 0.012, 1.0);
      fill = run < 0.0 || k > 0.999 ? -0.22 * cov(l - 0.72, px) : 0.16 * cov(l - 0.95, px);
    } else if (shape < 23.5) {
      // An echo: thin rings that run back in, closer to each other the nearer the middle.
      float t = pow(l / max(k, 0.05), 0.75) * 4.5 + uTime * 2.2;
      float x = abs(fract(t) - 0.5) / 4.5 * 1.33 * k;
      d = max(x - 0.004 - 0.024 * l, l - 0.97 * k);
      d = min(d, l - 0.05 * k);
      h = d + 0.016;
      fill = 0.12 * cov(l - 0.97 * k, px);
    } else if (shape < 25.5) {
      // Two great clocks: one whose hands race and stop dead at twelve, one that runs backward.
      bool back = shape > 24.5;
      float R = back ? k : min(1.0, k * 6.0);
      float x = fract(a / TAU * 12.0 + 0.5) - 0.5;
      float quarter = mod(floor(a / TAU * 12.0 + 0.5) + 12.0, 3.0) < 0.5 ? 1.0 : 0.0;
      d = min(abs(l - 0.95 * R) - 0.02, abs(l - 0.88 * R) - 0.007);
      float m = (fract(a / TAU * 60.0 + 0.5) - 0.5) * TAU / 60.0 * l;
      if (!back) d = min(d, max(abs(m) - 0.004, abs(l - 0.915 * R) - 0.02));
      d = min(d, max(abs(x) * TAU / 12.0 * l - (0.01 + 0.02 * quarter) * (0.4 + l), max(l - 0.84 * R, (0.7 - 0.1 * quarter) * R - l)));
      float left = 1.0 - k;
      float w1 = back ? -uTime * 9.0 : -left * 16.0;
      float w2 = back ? -uTime * 1.6 : -left * 4.0 - 0.0;
      vec2 e1 = vec2(sin(w1), cos(w1));
      vec2 e2 = vec2(sin(w2), cos(w2));
      vec2 c1 = vec2(dot(p, vec2(e1.y, -e1.x)), dot(p, e1));
      vec2 c2 = vec2(dot(p, vec2(e2.y, -e2.x)), dot(p, e2));
      // Hands with a leaf for a tip.
      float h1 = max(abs(c1.x) - 0.012 - 0.036 * max(0.0, 1.0 - abs(c1.y - 0.5 * R) / (0.16 * R)), max(c1.y - 0.7 * R, -c1.y - 0.12 * R));
      float h2 = max(abs(c2.x) - 0.018 - 0.055 * max(0.0, 1.0 - abs(c2.y - 0.32 * R) / (0.12 * R)), max(c2.y - 0.46 * R, -c2.y - 0.1 * R));
      d = min(d, min(min(h1, h2), l - 0.055 * R));
      if (back) {
        // Arrows on its rim, all pointing the way back.
        vec2 q = vec2((fract(a / TAU * 9.0 + uTime * 1.2) - 0.5) * TAU / 9.0 * 0.62 * R, l - 0.62 * R);
        d = min(d, max(abs(q.x - abs(q.y) * 0.9 + 0.03 * R) - 0.02 * R, abs(q.y) - 0.07 * R));
      }
      h = min(d + 0.013, l - 0.03 * R);
      float swept = back ? mod(a - w1, TAU) / TAU : 1.0;
      fill = (back ? 0.12 + 0.24 * (1.0 - smoothstep(0.0, 0.4, swept)) : 0.2) * cov(l - 0.95 * R, px);
    } else {
      // A tear along the heading: torn edges that burn, and nothing behind them.
      float y = p.y / max(k, 0.05);
      float jag = (fireAt(vec2(p.y * 0.6 + seed, 0.3)).g - 0.5) * 0.16 + (fireAt(vec2(p.y * 0.17 + seed, 0.8)).r - 0.5) * 0.14;
      float w = 0.13 * max(0.0, 1.0 - y * y) * (0.75 + 0.5 * fireAt(vec2(p.y * 0.9, seed)).r) * vB.z;
      d = max(abs(p.x - jag * (1.0 - y * y)) - w, abs(p.y) - k);
      // (Its body is the light; the hole lies in it as the heart, coloured by the caller.)
      h = d + 0.032;
      fill = 0.0;
    }
#endif
  // A wide one is drawn with the same pen as a small one, not with a broader; and it goes by its lines wearing thin.
  float thin = max(0.0, 0.02 - 0.05 / vR) + (1.0 - vB.z) * (1.0 - vB.z) * 0.07;
  d += thin;
  h += thin * 1.5;
  line *= 1.0 - 0.6 * smoothstep(3.0, 9.0, vR);
  float ink = cov(d - line, px);
  float body = cov(d, px);
  float heart = cov(h, px) * body;
  float dark = step(fill, -0.001);
  float w_ = abs(fill) * (1.0 - body);
  vec3 col = mix(vC * 0.07 + vec3(0.01, 0.008, 0.022), mix(vC, vD, heart), body);
  float cover = max(ink * 0.82, body);
  // A pool of many metres lets the ground through, or it is a coat of paint with the fight standing on it.
  if (shape > 3.5 && shape < 4.5) cover *= mix(1.0, 0.62, smoothstep(2.0, 4.5, vR) * body * (1.0 - heart));
  // The wash lies under the lines.
  vec3 wash = mix(vC, vec3(0.02, 0.01, 0.04), dark);
  float all = cover + w_ * (1.0 - cover);
  col = (col * cover + wash * w_ * (1.0 - cover)) / max(all, 1e-4);
  all *= smoothstep(0.0, 0.45, vB.z);
  if (vS > 1.0) {
    // A wave: it is where its front is, and lets go of the middle first.
    float back = (1.0 - vB.z) * 1.15 - 0.15;
    all *= smoothstep(back - 0.06, back + 0.2, l) * (vS - 1.0);
  } else all *= vS;
  if (all < 0.004) discard;
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
  gl_FragColor = vec4(gl_FragColor.rgb * all, all);
#endif
#endif
}
`

export interface DecalSpec {
  kind: Decal
  x: number
  z: number
  /** What it covers: its real reach, in metres. */
  r: number
  color: string
  light?: string
  /** Heading (the gouges lie along it). */
  a?: number
  dur: number
  /** Seconds to open to its full size, and to wear away at the end. */
  open?: number
  fade?: number
  strength?: number
  /** A wave running out: gone from the middle first. */
  wave?: boolean
  delay?: number
  /** Stay under this body. */
  follow?: { x: number; z: number } | null
}

interface Live extends Required<Omit<DecalSpec, 'color' | 'light' | 'follow' | 'delay'>> { t: number; seed: number; c: Color; l: Color; follow: { x: number; z: number } | null }

const TESS = 10
/** A wedge is twenty metres across: laid in two-metre cells, the bumps of the ground came through it. */
const WIDE_TESS = [48, 30] as const

/**
 * Five programs, not one: a processor that paints the pixels (no graphics chip) runs every branch of a shader, taken or not, so each mark
 * paid for every pattern there is. The soot and the lightning's burn lie under the signs.
 */
const PENS = 5
const penOf = (k: Decal): number => k >= DECAL.swathe ? 4 : k === DECAL.scorch ? 0 : k === DECAL.forks ? 1 : k > DECAL.scorch ? 3 : 2

interface Pen { mesh: Mesh; geo: InstancedBufferGeometry; mat: ShaderMaterial; arr: Float32Array[]; attrs: InstancedBufferAttribute[]; n: number }

export class Decals {
  /** All its pens. */
  readonly mesh = new Group()
  private list: Live[] = []
  private free: Live[] = []
  private pens: Pen[]
  private u = withGround({ uTime: { value: 0 }, uFire: { value: fireNoise() } })
  private seeds = 0

  /** `bare`: a cheaper formula for the burns (the lowest rungs). It is chosen here and not in a fight, for it is another program. */
  constructor(parent: Scene | Group, private cap = 48, bare = false) {
    const sheet = (n: number): { pos: number[]; idx: number[] } => {
      const pos: number[] = [], idx: number[] = []
      for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) pos.push(i / n * 2 - 1, j / n * 2 - 1, 0)
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const o = j * (n + 1) + i; idx.push(o, o + 1, o + n + 2, o, o + n + 2, o + n + 1) }
      return { pos, idx }
    }
    const small = sheet(TESS), wide = sheet(WIDE_TESS[bare ? 1 : 0])
    this.pens = Array.from({ length: PENS }, (_, k) => {
      const geo = new InstancedBufferGeometry()
      const { pos, idx } = k === 4 ? wide : small
      geo.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3))
      geo.setIndex(idx)
      const arr = [4, 4, 4, 3].map(w => new Float32Array(cap * w))
      const attrs = arr.map((a, i) => {
        const at = new InstancedBufferAttribute(a, i < 3 ? 4 : 3)
        at.setUsage(DynamicDrawUsage)
        geo.setAttribute(['iA', 'iB', 'iC', 'iD'][i]!, at)
        return at
      })
      geo.instanceCount = 0
      const mat = new ShaderMaterial({
        uniforms: this.u, defines: { PEN: k, ...(bare ? { BARE: 1 } : {}) }, vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, side: DoubleSide,
        blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor, polygonOffset: true, polygonOffsetFactor: k === 4 ? -3 : -2, polygonOffsetUnits: k === 4 ? -3 : -2
      })
      const mesh = new Mesh(geo, mat)
      mesh.frustumCulled = false
      // Under the previews and the marks of the bodies: what warns is never covered by what has happened.
      mesh.renderOrder = 1 + k * 0.01
      this.mesh.add(mesh)
      return { mesh, geo, mat, arr, attrs, n: 0 }
    })
    parent.add(this.mesh)
  }

  /** (The lab: it changes the rung while it stands.) */
  set bare(on: boolean) { for (const p of this.pens) { if (on) p.mat.defines!.BARE = 1; else delete p.mat.defines!.BARE; p.mat.needsUpdate = true } }

  get count(): number { return this.list.length }

  add(s: DecalSpec): void {
    // Full: the oldest makes room.
    if (this.list.length >= this.cap) this.free.push(this.list.shift()!)
    const p = this.free.pop() ?? ({ c: new Color(), l: new Color() } as Live)
    p.kind = s.kind; p.x = s.x; p.z = s.z; p.r = s.r; p.a = s.a ?? 0; p.dur = s.dur
    p.open = s.open ?? 0.14
    p.fade = s.fade ?? Math.min(0.5, s.dur * 0.45)
    p.strength = (s.wave ? 1 : 0) + (s.strength ?? 1)
    p.wave = !!s.wave
    p.t = -(s.delay ?? 0)
    p.seed = (this.seeds = (this.seeds + 0.381966) % 1)
    p.follow = s.follow ?? null
    p.c.set(s.color)
    p.l.set(s.light ?? '#ffffff')
    this.list.push(p)
  }

  update(dt: number): void {
    this.u.uTime.value += dt
    for (const q of this.pens) q.n = 0
    let live = 0
    for (const p of this.list) {
      p.t += dt
      if (p.t >= p.dur) { this.free.push(p); continue }
      this.list[live++] = p
      if (p.t < 0) continue
      if (p.follow) { p.x = p.follow.x; p.z = p.follow.z }
      const o = Math.min(1, p.t / p.open)
      const q = this.pens[penOf(p.kind)]!
      const [a, b, c, d] = q.arr as [Float32Array, Float32Array, Float32Array, Float32Array]
      const n = q.n++
      const i = n * 4
      a[i] = p.x; a[i + 1] = p.z; a[i + 2] = p.a; a[i + 3] = p.r
      b[i] = p.kind; b[i + 1] = 1 - (1 - o) * (1 - o); b[i + 2] = Math.min(1, (p.dur - p.t) / p.fade); b[i + 3] = p.seed
      c[i] = p.c.r; c[i + 1] = p.c.g; c[i + 2] = p.c.b; c[i + 3] = p.strength
      d[n * 3] = p.l.r; d[n * 3 + 1] = p.l.g; d[n * 3 + 2] = p.l.b
    }
    this.list.length = live
    for (const q of this.pens) {
      q.geo.instanceCount = q.n
      q.mesh.visible = q.n > 0
      if (q.n) for (const at of q.attrs) { at.clearUpdateRanges(); at.addUpdateRange(0, q.n * at.itemSize); at.needsUpdate = true }
    }
  }

  clear(): void {
    this.free.push(...this.list)
    this.list.length = 0
    for (const q of this.pens) { q.geo.instanceCount = 0; q.mesh.visible = false }
  }

  dispose(): void {
    for (const q of this.pens) { q.geo.dispose(); q.mat.dispose() }
    this.mesh.removeFromParent()
  }
}
