import { Color } from 'three'

/**
 * ─── The pen of every mark on the ground ─────────────────────────────────────
 *
 * One language for everything that warns, aims or points (GDD "The language of the marks"). Shape AND colour say it, so either is
 * enough by itself:
 *
 *   • TEETH pointing in, red: an enemy's blow lands here, get out. A boss's teeth are longer; its charged blow runs dark red → violet;
 *   • smooth GUARDS, blue: the hero's side strikes here. Nothing to run from;
 *   • a lane with running ARROWS: it comes this way;
 *   • thin turning ARCS, no fill: look here (the hero, his friends);
 *   • a frame of four TICKS pointing in: this one is meant (the target, an aim);
 *   • a ring that runs out and breaks up: that was the blow.
 *
 * Flat colour on a dark ink line, laid over the ground with real cover: light that is added burns out to white on snow and to pink
 * on sand. Three weights: the rim, a faint wash over the whole area, a fuller one behind the front that comes. Lengths are metres.
 */

const glsl = (hex: string): string => {
  const c = new Color(hex)
  return `vec3(${c.r.toFixed(3)}, ${c.g.toFixed(3)}, ${c.b.toFixed(3)})`
}

/** Get out of it. */
export const TELL_FOE = '#ff2d3f'
/** The hero's side strikes here. */
export const TELL_ALLY = '#2f9dff'

/** No beat, no turning: the player asked for less motion. */
export const calmMarks = (): boolean => {
  try { return typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches } catch { return false }
}

export const PEN_GLSL = /* glsl */`
#define TAU 6.2831853
const vec3 PEN_INK = vec3(0.010, 0.008, 0.026);
const vec3 PEN_FOE = ${glsl(TELL_FOE)};
const vec3 PEN_ALLY = ${glsl(TELL_ALLY)};
// How much of a pixel lies inside (d: metres outside the shape, px: half a pixel in metres).
float cover(float d, float px) { return smoothstep(px, -px, d); }
// The ink's width: never thinner than a pixel and a half, or it is lost on a phone.
float inkW(float px) { return max(0.045, px * 3.0); }
// The fill f, the front's line, the ink i over them, the shapes b on top. hot: the beat just before it lands.
vec4 penPaint(vec3 col, float f, float line, float i, float b, float hot) {
  vec3 lit = mix(col, vec3(1.0), 0.05 + 0.42 * hot);
  float al = mix(f, 0.85, line);
  vec3 c = mix(col, lit, line);
  i *= 0.78;
  c = (c * al * (1.0 - i) + PEN_INK * i) / max(0.0001, al * (1.0 - i) + i);
  al = al * (1.0 - i) + i;
  return vec4(mix(c, lit, b), max(al, b * 0.97));
}
float penFill(float full, float hot) { return 0.17 + 0.25 * full + 0.16 * hot; }
float penRim(float r) { return clamp(0.06 + 0.02 * r, 0.07, 0.16); }
// Metres outside a row of teeth of n round the circle, pointing in from the rim (l: the distance from the middle).
float penTeeth(float l, float a01, float n, float r, float rim, float bite) {
  float t = abs(fract(a01 * n) - 0.5) * 2.0;
  return (r - rim - bite * max(0.0, 1.0 - t * 1.9) - l) * 0.72;
}
// Metres outside the arrows running along y (x: metres off the middle line, half_: the lane's half width). They grow out of its
// start and shrink away before its end (from, to), never cut off by it.
float penArrows(float x, float y, float half_, float from, float to, float time) {
  float gap = 0.6 + 0.5 * min(half_, 2.0);
  float at = y + x * 0.75;
  float v = (fract(at / gap - time * 1.1) - 0.5) * gap;
  float mid = at - v;
  float g = smoothstep(0.0, gap * 0.45, mid - from - half_ * 0.41) * smoothstep(0.0, gap * 0.45, to - mid - gap * 0.1);
  return max(abs(v) - (0.09 * gap + 0.015) * g + 0.12 * (1.0 - g), x - half_ * 0.55 * (0.5 + 0.5 * g));
}
`
