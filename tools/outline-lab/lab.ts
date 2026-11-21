import {
  BackSide, BoxGeometry, CircleGeometry, Color, Group, Mesh, MeshBasicMaterial, PerspectiveCamera, Scene, SRGBColorSpace, WebGLRenderer, type ShaderMaterial
} from 'three'
import { celVC, outlineMat, setCelMood, updateCelFrame } from '@/game/gfx/cel'
import { merge, paint, rcyl, rbox, sph, xform, ell } from '@/game/gfx/kit'
import { plantGeometry } from '@/game/gfx/plants'
import { mountBench } from '@/game/gfx/rigs/bench'

/**
 * The outline lab (DEV only): the game's own plants, props and rigs under the game's camera (fov 30, pitch 52 degrees), with the
 * outline in either of its forms, so a change to the hull can be judged side by side (see toon-outline.md). Import it into the
 * dev server's page (`await import('/tools/outline-lab/lab.ts')`); it is scriptable as window.__lab.
 */

const OLD_VERT = `
#include <common>
#include <skinning_pars_vertex>
#include <fog_pars_vertex>
uniform float uThickness;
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
  vec4 celPos = vec4(transformed, 1.0);
  #ifdef USE_INSTANCING
  celPos = instanceMatrix * celPos;
  #endif
  float celDepth = max(0.5, -(modelViewMatrix * celPos).z);
  #ifdef STILL
  transformed += normalize(objectNormal) * uThickness * celDepth / uRefDepth * aStill.z;
  #else
  transformed += normalize(objectNormal) * uThickness * celDepth / uRefDepth;
  #endif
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

const GROUND = '#5aa24a'
const PITCH = 52 * Math.PI / 180

// The lab lays itself over whatever page it is imported into (the dev server's game page: `await import('/tools/outline-lab/lab.ts')`).
const root = document.createElement('div')
root.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#222;color:#ddd;font:13px system-ui;overflow:auto'
root.innerHTML = '<div style="padding:6px 10px">Outline lab (dev): the game own props and rigs under the game camera, outline <b id="lab-mode">screen</b>. <code>window.__lab.mode(world or screen)</code></div>'
const mk = (): HTMLDivElement => { const d = document.createElement('div'); d.style.cssText = 'width:1000px;height:420px;margin:2px;background:#000'; root.appendChild(d); return d }
document.body.appendChild(root)
const host = mk()
const renderer = new WebGLRenderer({ antialias: true })
renderer.outputColorSpace = SRGBColorSpace
renderer.setPixelRatio(2)
renderer.setSize(1000, 420)
host.appendChild(renderer.domElement)
renderer.domElement.style.cssText = 'width:1000px;height:420px'
const scene = new Scene()
scene.background = new Color(GROUND)
const camera = new PerspectiveCamera(30, 1000 / 420, 1, 220)
const ground = new Mesh(new CircleGeometry(80, 24), new MeshBasicMaterial({ color: new Color(GROUND).multiplyScalar(0.9) }))
ground.rotation.x = -Math.PI / 2
scene.add(ground)
setCelMood({})

const outlines: ShaderMaterial[] = []
const add = (geo: ReturnType<typeof sph>, x: number, z: number, scale = 1, rotY = 0): void => {
  const g = new Group()
  g.add(new Mesh(geo, celVC()))
  const line = new Mesh(geo, outlineMat())
  line.renderOrder = -1
  outlines.push(line.material as ShaderMaterial)
  g.add(line)
  g.position.set(x, 0, z)
  g.scale.setScalar(scale)
  g.rotation.y = rotY
  scene.add(g)
}

// Herbs at the game's herb scale, then plain shapes: a flat disc (a shield), a leaf, a bulb, a box.
let x = -6.6
for (const id of ['moonbell', 'sunpetal', 'swiftfern', 'glowcap', 'ironmoss', 'emberbloom', 'frostmint', 'shadowthorn'] as const) {
  add(plantGeometry(id).lit, x, 1.4, 1.55 * 1.6, 0.6)
  x += 1.9
}
add(paint(rcyl(0.6, 0.12, 0.04, 14, 2), '#c8d8d0'), -6, -2, 1.6)
xform(paint(ell(0.7, 0.05, 0.3, 12, 6), '#4a9a4a'), [0, 0.15, 0], [0, 0, 0])
add(xform(paint(ell(0.7, 0.05, 0.3, 12, 6), '#4a9a4a'), [0, 0.15, 0]), -3.6, -2, 1.6)
add(xform(paint(sph(0.5, 12, 8), '#8a6ad8'), [0, 0.5, 0]), -1.2, -2, 1)
add(xform(paint(rbox(1, 0.7, 1.4, 0.2, 6, 6), '#c8602e'), [0, 0.35, 0]), 1.4, -2, 1)
add(xform(paint(rcyl(0.25, 1.4, 0.06, 10, 2), '#7a5232'), [0, 0.7, 0]), 3.6, -2, 1)
add(merge([xform(paint(ell(0.8, 0.4, 0.8, 12, 8), '#6a4aa8'), [0, 0.4, 0]), xform(paint(sph(0.4, 10, 8), '#a89ad8'), [0, 1.0, 0])]), 6, -2, 1)

const view = { d: 22, x: 0, z: 0 }
const frame = (): void => {
  const d = view.d
  camera.position.set(view.x, Math.sin(PITCH) * d, Math.cos(PITCH) * d + view.z)
  camera.lookAt(view.x, 0, view.z)
  camera.updateMatrixWorld()
  updateCelFrame(camera, d)
  renderer.render(scene, camera)
  requestAnimationFrame(frame)
}
frame()

const bench = mountBench(mk())
bench.enemies(['wolf', 'spider', 'goblin', 'bandit', 'ironColossus', 'skeleton'], { cols: 6 })

const patched = new Map<ShaderMaterial, string>()
const mode = (m: 'world' | 'screen'): void => {
  document.getElementById('lab-mode')!.textContent = m
  const all: ShaderMaterial[] = [...outlines]
  const walk = (o: any): void => { for (const c of o.children ?? []) { const mm = c.material; for (const q of Array.isArray(mm) ? mm : mm ? [mm] : []) if (q.uniforms?.uThickness) all.push(q); walk(c) } }
  walk(bench.scene)
  for (const q of all) {
    if (!patched.has(q)) patched.set(q, q.vertexShader)
    q.vertexShader = m === 'world' ? OLD_VERT : patched.get(q)!
    q.side = BackSide
    q.needsUpdate = true
  }
}
/** Many more of the same, to time the outline (render + wait for the GPU, ms a frame, averaged over n frames). */
const stress = (copies: number): void => {
  const base = scene.children.filter(c => c !== ground)
  for (let k = 0; k < copies; k++) for (const c of base) { const q = c.clone(); q.position.x += ((k % 20) - 10) * 0.9; q.position.z += (Math.floor(k / 20) - 5) * 0.9; scene.add(q) }
}
const time = (n: number): number => {
  const gl = renderer.getContext()
  const px = new Uint8Array(4)
  const t0 = performance.now()
  for (let i = 0; i < n; i++) { renderer.render(scene, camera); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px) }
  return (performance.now() - t0) / n
}
;(window as any).__lab = { stress, time, view, mode, bench, renderer, scene, camera }
