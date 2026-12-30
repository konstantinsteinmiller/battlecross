import {
  Color, ShaderMaterial, BackSide, FrontSide, UniformsLib, UniformsUtils, Vector3, Vector4, MeshBasicMaterial,
  type Camera, type Material, type Texture, type IUniform
} from 'three'

/**
 * ─── The cel-shaded look (GDD §2.2) ──────────────────────────────────────────
 *
 * Every lit surface is ONE small shader: a two-tone step ramp over an albedo
 * that comes from vertex colours (and, optionally, an albedo map). No specular,
 * no normal maps, no light loop:
 *
 *   lit    = step(0.45, N·L remapped to 0..1)
 *   shadow = albedo × 0.65, tinted toward a deep purple-blue
 *   light  = albedo × 1.25, flat
 *
 * and every character carries an inverted-hull outline in a deep charcoal
 * (never pure black) whose width is constant ON SCREEN: the hull is pushed out
 * in proportion to its view depth, so a far goblin and a near hero wear the
 * same line.
 *
 * The shader uses three's own skinning / instancing / fog chunks, so the same
 * material shades a skinned rig, an instanced prop and static terrain. The
 * light direction, the tints and the outline's reference depth are SHARED
 * uniform objects: one write per frame reaches every material.
 */

/** GDD: light intensity threshold of the ramp. */
export const CEL_THRESHOLD = 0.45
/** GDD: shadow = base × 0.65, tinted toward deep purple / blue. */
export const CEL_SHADOW = 0.65
export const CEL_SHADOW_TINT = new Color(0.86, 0.82, 1.0)
/** GDD: highlight = base × 1.25, flattened. */
export const CEL_LIGHT = 1.25
/** GDD: RGBA(15, 12, 25, 255) — deep dark charcoal, never pure black. */
export const OUTLINE_COLOR = new Color(15 / 255, 12 / 255, 25 / 255)
/** Outline width in world units at the camera's reference depth: half of what it was until 2026-12-26 (0.035), on everything in the game
 *  as on the sculpts before (owner). */
export const OUTLINE_WIDTH = 0.0175

// ─── Shared uniforms (one object, every material) ───────────────────────────

const sharedLightDir: IUniform<Vector3> = { value: new Vector3(0.35, 0.8, 0.45).normalize() }
const sharedShadowTint: IUniform<Color> = { value: CEL_SHADOW_TINT.clone().multiplyScalar(CEL_SHADOW) }
const sharedLight: IUniform<number> = { value: CEL_LIGHT }
const sharedThreshold: IUniform<number> = { value: CEL_THRESHOLD }
/** Tints the whole lit world (a zone's mood: warm dusk, cold cave, void). */
const sharedAmbient: IUniform<Color> = { value: new Color(1, 1, 1) }
/** View depth at which an outline is exactly its nominal width. */
const sharedRefDepth: IUniform<number> = { value: 18 }
/** The see-through hole round the hero: their spot on screen (NDC x, y), their
 *  view depth, on; and its radius (NDC y), the screen's aspect, the knee height. */
const sharedSee: IUniform<Vector4> = { value: new Vector4(0, 0, 0, 0) }
const sharedSeeR: IUniform<Vector3> = { value: new Vector3(0.4, 1, 0) }
/** The second hole, over the enemies he is fighting: its middle (NDC), their view depth, how open it is (0..1); and its radius (NDC y). */
export const sharedSeeFoe: IUniform<Vector4> = { value: new Vector4(0, 0, 0, 0) }
const sharedSeeFoeR: IUniform<number> = { value: 0.3 }

/**
 * The haze at the edge of the walkable world (roadmap #83). One soft field of
 * how far each spot lies from where the hero can walk (`gfx/edgeFog.ts`),
 * sampled by the ground, the land beyond, the scenery and the scenery's
 * outlines alike: the playfield sinks into a dusk instead of ending on a line
 * (two meshes shaded apart, a step in a capped distance, lit props on dark
 * ground). Off (strength 0) where no zone has set one.
 */
const sharedEdgeTex: IUniform<Texture | null> = { value: null }
/** The field's world corner (x, z) and 1 / its size in metres. */
const sharedEdgeXf: IUniform<Vector4> = { value: new Vector4(0, 0, 1, 1) }
/** Where the haze begins and is full (m past the walkable), its strength, the field's top value (m). */
const sharedEdgeK: IUniform<Vector4> = { value: new Vector4(1, 9, 0, 24) }
const sharedEdgeCol: IUniform<Color> = { value: new Color('#1b1626') }

/** Lay the edge haze over the world (`tex`: the field; red 1 = `maxD` metres out). */
export const setEdgeFog = (tex: Texture, x0: number, z0: number, sizeX: number, sizeZ: number, maxD: number, from: number, to: number, strength: number, hex: string): void => {
  sharedEdgeTex.value = tex
  sharedEdgeXf.value.set(x0, z0, 1 / sizeX, 1 / sizeZ)
  sharedEdgeK.value.set(from, to, strength, maxD)
  sharedEdgeCol.value.set(hex)
}

/** No haze (the zone is gone). */
export const clearEdgeFog = (tex?: Texture): void => {
  if (tex && sharedEdgeTex.value !== tex) return
  sharedEdgeK.value.z = 0
}

/** The haze's numbers, for tests. */
export const edgeFogState = (): { on: boolean; from: number; to: number; strength: number } =>
  ({ on: sharedEdgeK.value.z > 0 && !!sharedEdgeTex.value, from: sharedEdgeK.value.x, to: sharedEdgeK.value.y, strength: sharedEdgeK.value.z })

/** Let a material sink into the edge haze. */
export const edgeFog = <T extends ShaderMaterial>(m: T): T => {
  m.defines.EDGE_FOG = ''
  m.uniforms.uEdgeTex = sharedEdgeTex
  m.uniforms.uEdgeXf = sharedEdgeXf
  m.uniforms.uEdgeK = sharedEdgeK
  m.uniforms.uEdgeCol = sharedEdgeCol
  return m
}

/** GLSL: how deep in the haze a fragment stands (0..strength). */
export const EDGE_FOG_K = 'uEdgeK.z * smoothstep(uEdgeK.x, uEdgeK.y, texture2D(uEdgeTex, vEdgeUv).r * uEdgeK.w)'

const WORLD_LIGHT = new Vector3(0.4, 0.82, 0.42).normalize()
const _v = new Vector3()

/** Per frame: the world light as the camera sees it, and the outline's
 *  reference depth (the follow camera's distance to its target). */
export const updateCelFrame = (camera: Camera, refDepth: number): void => {
  _v.copy(WORLD_LIGHT).transformDirection(camera.matrixWorldInverse)
  sharedLightDir.value.copy(_v)
  sharedRefDepth.value = Math.max(0.1, refDepth)
}

/** A close-up's own key light, in VIEW space (a figure on a turntable, #125):
 *  the world light seen from the side lights every face he shows, and he
 *  reads flat. The next `updateCelFrame` puts the world light back. */
export const setCelViewLight = (x: number, y: number, z: number): void => {
  sharedLightDir.value.set(x, y, z).normalize()
}

const _see = new Vector3()

/**
 * Per frame: where the hero is, for the scenery to open a see-through hole
 * round them (`SEE_THROUGH`: instanced scenery and its outlines). `on`
 * false closes it (a cut-scene, no hero).
 */
export const updateSeeThrough = (camera: Camera, x: number, y: number, z: number, on: boolean, aspect: number): void => {
  const s = sharedSee.value
  s.w = on ? 1 : 0
  if (!on) return
  _see.set(x, y + 0.9, z).applyMatrix4(camera.matrixWorldInverse)
  s.z = -_see.z
  _see.set(x, y + 0.9, z).project(camera)
  s.x = _see.x
  s.y = _see.y
  sharedSeeR.value.y = aspect
  sharedSeeR.value.z = y + 0.35
}

/**
 * Per frame, after `updateSeeThrough`: the awake enemies near him, for scenery in front of THEM to open as well. One hole over the
 * whole group (it glides and fades, `dt`), so every fragment pays one more test and nothing when nobody is awake.
 */
export const updateSeeFoes = (camera: Camera, foes: ReadonlyArray<{ x: number; y: number; z: number }>, dt: number): void => {
  const s = sharedSeeFoe.value
  if (!foes.length) { s.w = Math.max(0, s.w - dt * 3); return }
  let x0 = 9, x1 = -9, y0 = 9, y1 = -9, depth = 0
  for (const f of foes) {
    _see.set(f.x, f.y + 0.9, f.z).applyMatrix4(camera.matrixWorldInverse)
    depth += -_see.z / foes.length
    _see.set(f.x, f.y + 0.9, f.z).project(camera)
    x0 = Math.min(x0, _see.x); x1 = Math.max(x1, _see.x); y0 = Math.min(y0, _see.y); y1 = Math.max(y1, _see.y)
  }
  const r = Math.min(0.5, 0.24 + 0.5 * Math.hypot((x1 - x0) * sharedSeeR.value.y, y1 - y0))
  // From nothing it opens where they are; after that it glides.
  const k = s.w < 0.02 ? 1 : 1 - Math.exp(-dt * 6)
  s.x += ((x0 + x1) / 2 - s.x) * k
  s.y += ((y0 + y1) / 2 - s.y) * k
  s.z += (depth - s.z) * k
  sharedSeeFoeR.value += (r - sharedSeeFoeR.value) * k
  s.w = Math.min(1, s.w + dt * 3)
}

/** A zone's light: where it comes from and how it colours the world. */
export const setCelMood = (opts: { light?: [number, number, number]; ambient?: string; shadowTint?: string } = {}): void => {
  if (opts.light) WORLD_LIGHT.set(opts.light[0], opts.light[1], opts.light[2]).normalize()
  sharedAmbient.value.set(opts.ambient ?? '#ffffff')
  sharedShadowTint.value.set(opts.shadowTint ?? '#dbd1ff').multiplyScalar(CEL_SHADOW)
}

/** The light, the mood and the edge haze as they are now: call what comes back to have them so again (`sceneLook.ts`). */
export const celLook = (): (() => void) => {
  const light = WORLD_LIGHT.clone(), ambient = sharedAmbient.value.clone(), tint = sharedShadowTint.value.clone()
  const tex = sharedEdgeTex.value, xf = sharedEdgeXf.value.clone(), k = sharedEdgeK.value.clone(), col = sharedEdgeCol.value.clone()
  return () => {
    WORLD_LIGHT.copy(light)
    sharedAmbient.value.copy(ambient)
    sharedShadowTint.value.copy(tint)
    sharedEdgeTex.value = tex
    sharedEdgeXf.value.copy(xf)
    sharedEdgeK.value.copy(k)
    sharedEdgeCol.value.copy(col)
  }
}

// ─── The cel material ───────────────────────────────────────────────────────

/**
 * A BAKED still mesh (`gfx/stillBake.ts`) holds scenery that opens round the
 * hero and sinks into the edge haze beside props that do neither, in one
 * draw: per vertex, `aStill` = (see-through on, haze on, outline scale: the
 * scale its instance had, which pushed its hull out in proportion). Without
 * `STILL` every term is the constant it always was.
 */
const STILL_FRAG = /* glsl */`
#ifdef STILL
varying vec2 vStill;
#define STILL_SEE (vStill.x > 0.5)
#define STILL_FOG vStill.y
#else
#define STILL_SEE true
#define STILL_FOG 1.0
#endif
`

const CEL_VERT = /* glsl */`
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <skinning_pars_vertex>
#include <fog_pars_vertex>
varying vec3 vViewNormal;
#ifdef USE_CEL_MAP
varying vec2 vCelUv;
#endif
#ifdef SEE_THROUGH
varying vec4 vSeeClip;
varying float vSeeDepth;
varying float vSeeY;
#endif
#ifdef EDGE_FOG
uniform vec4 uEdgeXf;
varying vec2 vEdgeUv;
#endif
#ifdef STILL
attribute vec3 aStill;
varying vec2 vStill;
#endif
void main() {
  #ifdef STILL
  vStill = aStill.xy;
  #endif
  #include <color_vertex>
  #include <beginnormal_vertex>
  #include <skinbase_vertex>
  #include <skinnormal_vertex>
  #include <defaultnormal_vertex>
  vViewNormal = normalize(transformedNormal);
  #ifdef USE_CEL_MAP
  vCelUv = uv;
  #endif
  #include <begin_vertex>
  #include <skinning_vertex>
  #include <project_vertex>
  #ifdef EDGE_FOG
  vec4 edgeW = vec4(transformed, 1.0);
  #ifdef USE_INSTANCING
  edgeW = instanceMatrix * edgeW;
  #endif
  edgeW = modelMatrix * edgeW;
  vEdgeUv = (edgeW.xz - uEdgeXf.xy) * uEdgeXf.zw;
  #endif
  #ifdef SEE_THROUGH
  vSeeClip = gl_Position;
  vSeeDepth = -mvPosition.z;
  vec4 seeW = vec4(transformed, 1.0);
  #ifdef USE_INSTANCING
  seeW = instanceMatrix * seeW;
  #endif
  vSeeY = (modelMatrix * seeW).y;
  #endif
  #include <fog_vertex>
}
`

/** The inner ink (#239): the normal's change per pixel where it starts and where it is full, and how dark it goes. */
const INK_FROM = '0.30'
const INK_TO = '0.55'
const INK_STRENGTH = '0.92'
const INK_COLOR = `vec3(${OUTLINE_COLOR.r.toFixed(5)}, ${OUTLINE_COLOR.g.toFixed(5)}, ${OUTLINE_COLOR.b.toFixed(5)})`

const CEL_FRAG = /* glsl */`
#include <common>
#include <color_pars_fragment>
#include <fog_pars_fragment>
uniform vec3 uLightDir;
uniform vec3 uShadowTint;
uniform vec3 uAmbient;
uniform float uLight;
uniform float uThreshold;
uniform vec3 uTint;
uniform vec3 uFlash;
uniform float uFlashK;
uniform float uOpacity;
uniform float uUnlit;
uniform vec3 uRim;
uniform float uRimK;
#ifdef USE_CEL_MAP
uniform sampler2D uMap;
varying vec2 vCelUv;
#endif
varying vec3 vViewNormal;
#ifdef SEE_THROUGH
uniform vec4 uSee;
uniform vec3 uSeeR;
uniform vec4 uSeeFoe;
uniform float uSeeFoeR;
varying vec4 vSeeClip;
varying float vSeeDepth;
varying float vSeeY;
float seeBayer2(vec2 a) { a = floor(a); return fract(a.x / 2.0 + a.y * a.y * 0.75); }
float seeBayer4(vec2 a) { return seeBayer2(0.5 * a) * 0.25 + seeBayer2(a); }
#endif
#ifdef EDGE_FOG
uniform sampler2D uEdgeTex;
uniform vec4 uEdgeK;
uniform vec3 uEdgeCol;
varying vec2 vEdgeUv;
#endif
${STILL_FRAG}
void main() {
  #ifdef SEE_THROUGH
  // In front of the hero (nearer the camera), above their knees, round them on
  // screen: an ordered dither takes most of it away (no sorting, no blending).
  if (STILL_SEE && uSee.w > 0.5 && vSeeDepth < uSee.z - 0.8 && vSeeY > uSeeR.z) {
    vec2 seeD = (vSeeClip.xy / vSeeClip.w - uSee.xy) * vec2(uSeeR.y, 1.0);
    float seeK = 1.0 - smoothstep(uSeeR.x * 0.5, uSeeR.x, length(seeD));
    if (seeK * 0.8 > seeBayer4(gl_FragCoord.xy)) discard;
  }
  // The fight behind it (updateSeeFoes): a gate tower or a wall in front of the enemies he is fighting opens over them too (#fix-2).
  if (STILL_SEE && uSeeFoe.w > 0.01 && vSeeDepth < uSeeFoe.z - 0.8 && vSeeY > uSeeR.z) {
    vec2 foeD = (vSeeClip.xy / vSeeClip.w - uSeeFoe.xy) * vec2(uSeeR.y, 1.0);
    float foeK = (1.0 - smoothstep(uSeeFoeR * 0.72, uSeeFoeR, length(foeD))) * uSeeFoe.w;
    if (foeK * 0.8 > seeBayer4(gl_FragCoord.xy)) discard;
  }
  #endif
  vec3 base = uTint;
  #ifdef USE_COLOR
  base *= vColor.rgb;
  #endif
  #ifdef USE_CEL_MAP
  base *= texture2D(uMap, vCelUv).rgb;
  #endif
  float ndl = dot(normalize(vViewNormal), uLightDir) * 0.5 + 0.5;
  #ifdef CEL_SOFT
  // A painted figure (\`softenCel\`): its light and dark are in its vertex colours, so the light only rolls over the form.
  float lit = smoothstep(0.12, 0.88, ndl);
  // Its darks are mixed already: the world's cool shadow over them would turn skin grey, so most of the cool is taken out.
  vec3 shadowTint = mix(uShadowTint, vec3(1.16, 1.0, 0.96) * dot(uShadowTint, vec3(0.3334)), 0.65);
  #else
  vec3 shadowTint = uShadowTint;
  // The ramp is a hard step; the 1.2 % shoulder only anti-aliases the edge.
  float lit = smoothstep(uThreshold - 0.012, uThreshold + 0.012, ndl);
  #endif
  vec3 col = mix(base * shadowTint, min(base * uLight, vec3(1.0)), lit) * uAmbient;
  // A rim of light round the silhouette (a boss's presence, #74): a hard band
  // where the surface turns away from the camera, cel like the rest.
  float rim = 1.0 - max(0.0, normalize(vViewNormal).z);
  col += uRim * uRimK * smoothstep(0.58, 0.62, rim);
  col = mix(col, base, uUnlit);
  // (The flash keeps the figure's light and dark, so its pose still reads through it.)
  col = mix(col, uFlash * mix(0.7, 1.0, lit), uFlashK);
  #ifdef CEL_INK
  // Ink where the surface changes direction between neighbouring pixels (#239): the creases and overlaps the outline hull cannot
  // reach (one lobe of a crown over the next, an arm over a torso, a post against its beam, a facet edge), and the silhouette
  // wherever the hull is hidden. Read off the screen-space derivatives of the normal, so the line is the same one to two pixels
  // wide at every zoom and costs no extra pass. Smooth ground and smooth curves change too slowly to trip it.
  vec3 inkN = normalize(vViewNormal);
  vec3 inkD = fwidth(inkN);
  float inkEdge = smoothstep(${INK_FROM}, ${INK_TO}, max(inkD.x, max(inkD.y, inkD.z)));
  col = mix(col, ${INK_COLOR}, inkEdge * ${INK_STRENGTH});
  #endif
  #ifdef EDGE_FOG
  col = mix(col, uEdgeCol, STILL_FOG * ${EDGE_FOG_K});
  #endif
  gl_FragColor = vec4(col, uOpacity);
  #include <colorspace_fragment>
  #include <fog_fragment>
}
`

export interface CelOptions {
  /** Flat colour over the vertex colours (sRGB hex). */
  tint?: string
  /** Use the geometry's vertex colours. Default true. */
  vertexColors?: boolean
  /** Albedo map (needs uvs). */
  map?: Texture
  /** Starts see-through (a ghost, a stealthed hero). */
  transparent?: boolean
  /** Ink the creases and overlaps inside the shape (#239). Default true; the ground has none. */
  ink?: boolean
}

export type CelMaterial = ShaderMaterial

const makeCel = (o: CelOptions = {}): CelMaterial => {
  const m = new ShaderMaterial({
    uniforms: UniformsUtils.merge([
      UniformsLib.fog,
      {
        uTint: { value: new Color(o.tint ?? '#ffffff') },
        uFlash: { value: new Color(1, 1, 1) },
        uFlashK: { value: 0 },
        uOpacity: { value: 1 },
        uUnlit: { value: 0 },
        uRim: { value: new Color(0, 0, 0) },
        uRimK: { value: 0 }
      }
    ]),
    vertexShader: CEL_VERT,
    fragmentShader: CEL_FRAG,
    vertexColors: o.vertexColors !== false,
    fog: true,
    side: FrontSide,
    transparent: !!o.transparent
  })
  // Shared by reference (after `merge`, which would have cloned them).
  m.uniforms.uLightDir = sharedLightDir
  m.uniforms.uShadowTint = sharedShadowTint
  m.uniforms.uAmbient = sharedAmbient
  m.uniforms.uLight = sharedLight
  m.uniforms.uThreshold = sharedThreshold
  // The texture itself, not `merge`'s clone of it: a clone holds the upload, so disposing the texture would free nothing.
  m.uniforms.uMap = { value: o.map ?? null }
  if (o.map) m.defines.USE_CEL_MAP = ''
  if (o.ink !== false) m.defines.CEL_INK = ''
  return m
}

/**
 * Turn a figure's own cel material into the soft one the sculpted characters wear (#300, `art-style.md`): the same uniforms
 * (hit flash, tint, rim, fade), but a light that rolls over the form instead of the two-tone step, and no inner ink.
 */
export const softenCel = (m: CelMaterial): void => {
  m.defines.CEL_SOFT = ''
  delete m.defines.CEL_INK
  m.needsUpdate = true
}

let softShared: CelMaterial | null = null
/** Shared, for sculpted things that stand still (#300: the chests): the light a sculpted figure has. */
export const celSoftVC = (): CelMaterial => {
  if (!softShared) softenCel(softShared = makeCel())
  return softShared
}

let vcShared: CelMaterial | null = null
/** Shared vertex-coloured cel material (terrain, props: nothing that flashes). */
export const celVC = (): CelMaterial => (vcShared ??= makeCel())

// One material object per variant three compiles: a material drawn by both
// plain and instanced meshes makes three re-derive its program (parameters and
// cache key) every time the draw order alternates between the two — dozens of
// times a frame in a zone (`PERF-LEDGER.md`). The instanced scenery and
// props get their own (same shader, same program).
let vcInstShared: CelMaterial | null = null
/** `celVC` for instanced meshes: the scenery, so it opens round the hero (`SEE_THROUGH`). */
export const celVCInst = (): CelMaterial => (vcInstShared ??= edgeFog(seeThrough(makeCel())))

/** Let a material open its see-through hole round the hero. */
const seeThrough = <T extends ShaderMaterial>(m: T): T => {
  m.defines.SEE_THROUGH = ''
  m.uniforms.uSee = sharedSee
  m.uniforms.uSeeR = sharedSeeR
  m.uniforms.uSeeFoe = sharedSeeFoe
  m.uniforms.uSeeFoeR = sharedSeeFoeR
  return m
}

const flatCache = new Map<string, CelMaterial>()
/** Shared (cached) cel material of one flat colour. */
export const cel = (hex: string): CelMaterial => {
  const hit = flatCache.get(hex)
  if (hit) return hit
  const m = makeCel({ tint: hex, vertexColors: false })
  flatCache.set(hex, m)
  return m
}

const mapCache = new Map<Texture, CelMaterial>()
/** Vertex-coloured cel material with an albedo / detail map. */
export const celVCMap = (map: Texture): CelMaterial => {
  const hit = mapCache.get(map)
  if (hit) return hit
  const m = makeCel({ map, ink: false })
  mapCache.set(map, m)
  return m
}

/** A cel material over a model's own texture and no vertex colours (a Tripo3D mesh in the 3D lab, #265). Not cached. */
export const celTextured = (map: Texture): CelMaterial => makeCel({ map, vertexColors: false })

const mapEdgeCache = new Map<Texture, CelMaterial>()
/** `celVCMap` that sinks into the edge haze (the land beyond the playfield). */
export const celVCMapEdge = (map: Texture): CelMaterial => {
  const hit = mapEdgeCache.get(map)
  if (hit) return hit
  const m = edgeFog(makeCel({ map, ink: false }))
  mapEdgeCache.set(map, m)
  return m
}

/** A PER-CHARACTER cel material. Not cached: each rig owns its hit flash, its
 *  tint and its opacity. Same defines → same GL program, so an extra rig costs
 *  a uniform upload, never a shader compile. */
export const rigToon = (): CelMaterial => makeCel()

/** Unlit vertex-coloured material for glowing parts (eyes, runes, cores). */
export const rigGlow = (): MeshBasicMaterial =>
  new MeshBasicMaterial({ vertexColors: true, toneMapped: false })

let glowShared: MeshBasicMaterial | null = null
export const glowVC = (): MeshBasicMaterial => (glowShared ??= rigGlow())
let glowInstShared: MeshBasicMaterial | null = null
/** `glowVC` for instanced meshes (see `celVCInst`). */
export const glowVCInst = (): MeshBasicMaterial => (glowInstShared ??= rigGlow())

const basicCache = new Map<string, MeshBasicMaterial>()
export const glow = (hex: string): MeshBasicMaterial => {
  const hit = basicCache.get(hex)
  if (hit) return hit
  const m = new MeshBasicMaterial({ color: new Color(hex), toneMapped: false })
  basicCache.set(hex, m)
  return m
}

/** Hit flash: blend the whole surface toward `hex` by `k` (0..1). */
export const setCelFlash = (m: Material, k: number, hex?: string): void => {
  const u = (m as ShaderMaterial).uniforms
  if (!u?.uFlashK) return
  u.uFlashK.value = k
  if (hex) (u.uFlash!.value as Color).set(hex)
}

/** Fade a rig (stealth, a summoned spirit, a death fade). */
export const setCelOpacity = (m: Material, opacity: number): void => {
  const u = (m as ShaderMaterial).uniforms
  if (!u?.uOpacity) return
  u.uOpacity.value = opacity
  const t = opacity < 0.999
  if (m.transparent !== t) {
    m.transparent = t
    m.needsUpdate = true
  }
  // (A body all but faded hides nothing any more: writing its depth on, it cut a hole of its own shape into every mark on the ground.)
  m.depthWrite = !t || (!!m.userData.ownDepth && opacity > 0.3)
}

/** Multiply the surface colour (petrified grey, frozen blue, a recolour). */
/** A rim of light in `hex` round a rig's silhouette, `k` strong (0: none). */
export const setCelRim = (m: Material, hex: string, k: number): void => {
  const u = (m as ShaderMaterial).uniforms
  if (!u?.uRimK) return
  u.uRimK.value = k
  ;(u.uRim!.value as Color).set(hex)
}

export const setCelTint = (m: Material, hex: string): void => {
  const u = (m as ShaderMaterial).uniforms
  if (u?.uTint) (u.uTint.value as Color).set(hex)
}

// ─── Inverted-hull outline, extruded on the SCREEN ───────────────────────────
//
// A back-face-only copy of the mesh, ONE extra draw call per rig, bound to the same skeleton. It is NOT pushed out along the
// normals in the world (that is the textbook version, and it is what broke): a world-space push is foreshortened by the
// camera's pitch (a flat leaf, a shield, the underside of anything seen from above shows a hull a third as wide as the one at
// its sides), it sinks below the ground where an object sits on it (the terrain eats the near edge), and it leaves a hairline
// gap wherever two faces split. Instead every hull vertex keeps its own depth and is moved in CLIP SPACE by a constant number
// of pixels along the on-screen direction of its normal: the line is as wide on the near rim of a thing seen from above as on
// its flanks, at any distance, at any pitch, and nothing of it can dip into the ground. The width is the old nominal one
// (`uThickness` world units at `uRefDepth`) read off the projection matrix, so the look is the one the art was tuned to and the
// cost is the same draw call and the same triangles (a few ALU ops per hull vertex). Where an object is scaled (an instance, a
// big monster) its line is scaled with it, as it always was. See `toon-outline.md`.

const OUTLINE_VERT = /* glsl */`
#include <common>
#include <skinning_pars_vertex>
#include <fog_pars_vertex>
uniform float uThickness;
uniform float uBack;
uniform float uRefDepth;
#ifdef SEE_THROUGH
varying vec4 vSeeClip;
varying float vSeeDepth;
varying float vSeeY;
#endif
#ifdef EDGE_FOG
uniform vec4 uEdgeXf;
varying vec2 vEdgeUv;
#endif
#ifdef STILL
attribute vec3 aStill;
varying vec2 vStill;
#endif
void main() {
  #ifdef STILL
  vStill = aStill.xy;
  #endif
  #include <skinbase_vertex>
  #include <beginnormal_vertex>
  #include <skinnormal_vertex>
  #include <begin_vertex>
  #include <skinning_vertex>
  #include <project_vertex>
  #ifdef EDGE_FOG
  vec4 edgeW = vec4(transformed, 1.0);
  #ifdef USE_INSTANCING
  edgeW = instanceMatrix * edgeW;
  #endif
  edgeW = modelMatrix * edgeW;
  vEdgeUv = (edgeW.xz - uEdgeXf.xy) * uEdgeXf.zw;
  #endif
  #ifdef SEE_THROUGH
  vSeeClip = gl_Position;
  vSeeDepth = -mvPosition.z;
  vec4 seeW = vec4(transformed, 1.0);
  #ifdef USE_INSTANCING
  seeW = instanceMatrix * seeW;
  #endif
  vSeeY = (modelMatrix * seeW).y;
  #endif
  #include <fog_vertex>
  // The line: this vertex's normal in view space, then the way it points ON SCREEN, and a constant-width step that way.
  vec3 celN = objectNormal;
  float celScale = length(modelMatrix[0].xyz);
  #ifdef USE_INSTANCING
  mat3 celIm = mat3(instanceMatrix);
  celN = celIm * (celN / vec3(dot(celIm[0], celIm[0]), dot(celIm[1], celIm[1]), dot(celIm[2], celIm[2])));
  celScale *= length(instanceMatrix[0].xyz);
  #endif
  #ifdef STILL
  celScale = aStill.z;
  #endif
  vec3 celV = normalize(normalMatrix * celN);
  vec4 celP = projectionMatrix * (mvPosition + vec4(celV * 0.05, 0.0));
  float celAspect = projectionMatrix[1][1] / projectionMatrix[0][0];
  vec2 celD = celP.xy / celP.w - gl_Position.xy / gl_Position.w;
  celD.x *= celAspect;
  // A normal that points straight at or away from the camera has no side to go to: it stays (it is inside the shape anyway).
  float celK = smoothstep(0.04, 0.3, length(celV.xy));
  vec2 celDir = celD / max(length(celD), 1e-6);
  gl_Position.xy += vec2(celDir.x / celAspect, celDir.y) * (uThickness * celScale * projectionMatrix[1][1] / uRefDepth) * gl_Position.w * celK;
  // Drawn a little behind itself, on the same spot of the screen (outlineMat, back).
  if (uBack > 0.0) {
    vec4 celB = projectionMatrix * vec4(mvPosition.xyz * (1.0 + uBack * celScale / length(mvPosition.xyz)), 1.0);
    gl_Position.z = celB.z / celB.w * gl_Position.w;
  }
}
`
const OUTLINE_FRAG = /* glsl */`
#include <common>
#include <fog_pars_fragment>
uniform vec3 uColor;
uniform float uOpacity;
#ifdef EDGE_FOG
uniform sampler2D uEdgeTex;
uniform vec4 uEdgeK;
uniform vec3 uEdgeCol;
varying vec2 vEdgeUv;
#endif
#ifdef SEE_THROUGH
uniform vec4 uSee;
uniform vec3 uSeeR;
uniform vec4 uSeeFoe;
uniform float uSeeFoeR;
varying vec4 vSeeClip;
varying float vSeeDepth;
varying float vSeeY;
float seeBayer2(vec2 a) { a = floor(a); return fract(a.x / 2.0 + a.y * a.y * 0.75); }
float seeBayer4(vec2 a) { return seeBayer2(0.5 * a) * 0.25 + seeBayer2(a); }
#endif
${STILL_FRAG}
void main() {
  #ifdef SEE_THROUGH
  // In front of the hero (nearer the camera), above their knees, round them on
  // screen: an ordered dither takes most of it away (no sorting, no blending).
  if (STILL_SEE && uSee.w > 0.5 && vSeeDepth < uSee.z - 0.8 && vSeeY > uSeeR.z) {
    vec2 seeD = (vSeeClip.xy / vSeeClip.w - uSee.xy) * vec2(uSeeR.y, 1.0);
    float seeK = 1.0 - smoothstep(uSeeR.x * 0.55, uSeeR.x, length(seeD));
    if (seeK * 0.85 > seeBayer4(gl_FragCoord.xy)) discard;
  }
  // The fight behind it (updateSeeFoes): a gate tower or a wall in front of the enemies he is fighting opens over them too (#fix-2).
  if (STILL_SEE && uSeeFoe.w > 0.01 && vSeeDepth < uSeeFoe.z - 0.8 && vSeeY > uSeeR.z) {
    vec2 foeD = (vSeeClip.xy / vSeeClip.w - uSeeFoe.xy) * vec2(uSeeR.y, 1.0);
    float foeK = (1.0 - smoothstep(uSeeFoeR * 0.72, uSeeFoeR, length(foeD))) * uSeeFoe.w;
    if (foeK * 0.85 > seeBayer4(gl_FragCoord.xy)) discard;
  }
  #endif
  vec3 ink = uColor;
  #ifdef EDGE_FOG
  // The ink fades into the haze with what it outlines.
  ink = mix(ink, uEdgeCol, STILL_FOG * ${EDGE_FOG_K});
  #endif
  gl_FragColor = vec4(ink, uOpacity);
  #include <colorspace_fragment>
  #include <fog_fragment>
}
`

const outlineCache = new Map<string, ShaderMaterial>()
/** The scenery's outlines (instanced), switched off together by the effects ladder. */
const sceneryOutlines = new Set<ShaderMaterial>()
let sceneryOutlinesOn = true

/** Draw the scenery's outlines (rocks, trees, props), or not (`engine/effectsLadder.ts`). */
export const setSceneryOutlines = (on: boolean): void => {
  sceneryOutlinesOn = on
  for (const m of sceneryOutlines) m.visible = on
}
/** Outline material of a given nominal thickness. Cached per thickness (and
 *  per use: `instanced` for instanced meshes, see `celVCInst`). `back`: how far behind its own surface the hull is drawn, in
 *  metres: only what stands clear of the body by more gets a line, so a head of hair or a fist is ringed once, not lock by
 *  lock and finger by finger. */
export const outlineMat = (thickness = OUTLINE_WIDTH, color: Color = OUTLINE_COLOR, instanced = false, back = 0): ShaderMaterial => {
  const key = `${thickness.toFixed(4)}|${color.getHexString()}${instanced ? '|i' : ''}${back ? `|b${back.toFixed(3)}` : ''}`
  const hit = outlineCache.get(key)
  if (hit) return hit
  const m = new ShaderMaterial({
    uniforms: UniformsUtils.merge([
      UniformsLib.fog,
      {
        uThickness: { value: thickness },
        uBack: { value: back },
        uColor: { value: color.clone() },
        uOpacity: { value: 1 }
      }
    ]),
    vertexShader: OUTLINE_VERT,
    fragmentShader: OUTLINE_FRAG,
    side: BackSide,
    fog: true
  })
  m.uniforms.uRefDepth = sharedRefDepth
  if (instanced) {
    edgeFog(seeThrough(m))
    sceneryOutlines.add(m)
    m.visible = sceneryOutlinesOn
  }
  outlineCache.set(key, m)
  return m
}

/** How far behind the body a sculpt's line is drawn (metres): outer contours only, not every lock of hair and finger. */
const INK_BACK = 0.05
/** The line round a sculpt: as wide as everything's (`full`: twice that, the old one, for the lab). */
export const sculptLine = (width = OUTLINE_WIDTH, full = false): ShaderMaterial => outlineMat(full ? width * 2 : width, undefined, false, INK_BACK)

// ─── Baked still meshes (`gfx/stillBake.ts`) ─────────────────────────────────

let stillShared: CelMaterial | null = null
/** One cel material for every baked still mesh: the scenery's see-through and
 *  haze, and the plain props' neither, chosen per vertex (`aStill`). */
export const celStill = (): CelMaterial => {
  if (stillShared) return stillShared
  const m = edgeFog(seeThrough(makeCel()))
  m.defines.STILL = ''
  return (stillShared = m)
}

const stillOutlineCache = new Map<string, ShaderMaterial>()
/** The baked hulls of a thickness and colour; `scenery`: the ones the effects
 *  ladder switches off together (`setSceneryOutlines`). */
export const outlineStill = (thickness: number, color: Color, scenery: boolean): ShaderMaterial => {
  const key = `${thickness.toFixed(4)}|${color.getHexString()}|${scenery ? 's' : 'p'}`
  const hit = stillOutlineCache.get(key)
  if (hit) return hit
  const m = outlineMat(thickness, color).clone()
  m.uniforms.uRefDepth = sharedRefDepth
  edgeFog(seeThrough(m))
  m.defines.STILL = ''
  if (scenery) {
    sceneryOutlines.add(m)
    m.visible = sceneryOutlinesOn
  }
  stillOutlineCache.set(key, m)
  return m
}

/** What a still mesh's material becomes when it is baked: the material, its
 *  see-through and haze flags, the flat colour it painted with (a `cel(hex)`),
 *  and whether it is a hull (pushed out by its instance's scale). Null: not a
 *  shared material this file knows (the baker keeps it as it is). */
export interface StillTarget { mat: Material; see: number; fog: number; tint: Color | null; hull: boolean }

export const stillTarget = (m: Material): StillTarget | null => {
  if (m === vcShared) return { mat: celStill(), see: 0, fog: 0, tint: null, hull: false }
  if (m === vcInstShared) return { mat: celStill(), see: 1, fog: 1, tint: null, hull: false }
  for (const f of flatCache.values()) if (f === m) return { mat: celStill(), see: 0, fog: 0, tint: (f.uniforms.uTint!.value as Color), hull: false }
  if (m === glowShared || m === glowInstShared) return { mat: glowVC(), see: 0, fog: 0, tint: null, hull: false }
  for (const o of outlineCache.values()) {
    if (o !== m) continue
    const scenery = sceneryOutlines.has(o)
    const k = scenery ? 1 : 0
    return { mat: outlineStill(o.uniforms.uThickness!.value as number, o.uniforms.uColor!.value as Color, scenery), see: k, fog: k, tint: null, hull: true }
  }
  return null
}

/** A rig's OWN outline material (so it can fade with the rig). */
export const rigOutline = (thickness = OUTLINE_WIDTH): ShaderMaterial => {
  const m = outlineMat(thickness).clone()
  m.uniforms.uRefDepth = sharedRefDepth
  return m
}

export const setOutlineOpacity = (m: Material, opacity: number): void => {
  const u = (m as ShaderMaterial).uniforms
  if (!u?.uOpacity) return
  u.uOpacity.value = opacity
  m.visible = opacity > 0.02
  const t = opacity < 0.999
  if (m.transparent !== t) {
    m.transparent = t
    m.needsUpdate = true
  }
}

/** Scratch colour for vertex-colour writes (linear space). */
const tmp = new Color()
export const lin = (hex: string): Color => tmp.set(hex)

export const disposeMaterial = (m: Material | Material[]): void => {
  if (Array.isArray(m)) m.forEach(x => x.dispose())
  else m.dispose()
}
