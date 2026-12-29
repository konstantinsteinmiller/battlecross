import {
  AmbientLight, AnimationMixer, Box3, CircleGeometry, Color, DirectionalLight, GridHelper, Group, HemisphereLight, Mesh, MeshBasicMaterial,
  PerspectiveCamera, Scene, SRGBColorSpace, Vector3, WebGLRenderer, type AnimationClip, type Material, type Object3D, type Texture
} from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { cel as celFlat, celTextured, outlineMat, updateCelFrame } from './cel'
import { makeBlobShadow } from './markers'
import { Trails } from './trails'
import { animate } from './rigs/anim'
import { disposeRigView, makeRigView, type RigView } from './rigs/index'
import { driveAnim, labDrop, labAnims, labCharacters, labLook, labUnit, type LabAnim, type LabChar } from './rigs/labCatalogue'
import { compressedFormat, dressAsModel, takeMergeMs, textureBytes, type CrowdMode } from './labCrowd'
import type { BufferGeometry } from 'three'
import type { Held } from './rigs/humanoid'
import type { Unit } from '../sim/types'

/**
 * ─── The 3D lab (DEV only, roadmap #266) ─────────────────────────────────────
 *
 * Mounted by `/3d-lab` (`views/ThreeLab.vue`). One character at a time, on a turntable of grass, with the game's own animator and
 * swing trails: pick a character and any of its animations (`rigs/labCatalogue.ts`), play it at any speed, pause and step a frame.
 * The camera orbits (drag, wheel) or sits at the game's own angle. Beside the game's rig it can stand a Tripo3D model (#265),
 * scaled to the rig's height: as Tripo delivered it (lit), or in the game's cel shader with the ink outline; its own animation
 * clips, if the file has any, play too.
 *
 * Also scriptable as `window.__lab3d` (screenshots, checks).
 */

export interface Lab3d {
  show(c: LabChar, o?: { held?: Held }): LabAnim[]
  play(anim: LabAnim): void
  speed: number
  paused: boolean
  step(): void
  /** The game's camera angle (true) or a free orbit. */
  gameView(on: boolean): void
  /** A Tripo3D model beside the rig (null: none). Resolves with its own clip names. */
  model(url: string | null, cel: boolean): Promise<string[]>
  modelClip(name: string | null): void
  /**
   * The crowd probe (#265): `n` characters (ten looks, each twice) walking in a block, under the game's camera, as today's rigs
   * or dressed as Tripo models (`labCrowd.ts`). 0 ends it. Resolves once the first frame with them is drawn.
   */
  crowd(n: number, mode: CrowdMode): Promise<void>
  /** Frame times since the last call (ms: p50, p95, max, frames), and what the last frame drew. */
  stats(): { p50: number; p95: number; max: number; frames: number; work: number; calls: number; tris: number; textures: number; geometries: number; texMB: number; mergeMs: number; format: string }
  /** Where the round of the playing animation is (0..1). */
  progress(): number
  dispose(): void
}

const GROUND = '#6fae5a'

/** A rig off the stage, and what it holds on the GPU: its material and its skeletons' bone textures. */
const freeRig = (rv: RigView): void => {
  rv.rig.root.removeFromParent()
  disposeRigView(rv)
}
const DT = 1 / 60

export const mountLab3d = (host: HTMLElement): Lab3d => {
  const renderer = new WebGLRenderer({ antialias: true, alpha: false })
  renderer.outputColorSpace = SRGBColorSpace
  // Never below the screen's own pixel ratio (a lab that judges sharpness must be sharp itself).
  renderer.setPixelRatio(window.devicePixelRatio || 1)
  host.appendChild(renderer.domElement)
  renderer.domElement.style.cssText = 'display:block;width:100%;height:100%'
  const scene = new Scene()
  scene.background = new Color(GROUND).multiplyScalar(0.8)
  const camera = new PerspectiveCamera(30, 1, 0.1, 200)
  camera.position.set(2.6, 2.2, 5.2)
  const orbit = new OrbitControls(camera, renderer.domElement)
  orbit.target.set(0.6, 0.75, 0)
  orbit.enableDamping = true
  const ground = new Mesh(new CircleGeometry(14, 40), new MeshBasicMaterial({ color: new Color(GROUND) }))
  ground.rotation.x = -Math.PI / 2
  scene.add(ground)
  // A faint metre grid a few centimetres over the grass (never on it).
  const grid = new GridHelper(8, 8, 0x4d7f3e, 0x5a9149)
  grid.position.y = 0.03
  scene.add(grid)
  // Light for a delivered model's own (lit) materials; the game's cel shader ignores it.
  scene.add(new HemisphereLight(0xffffff, 0x58704a, 1.4), new AmbientLight(0xffffff, 0.35))
  const sun = new DirectionalLight(0xffffff, 1.8)
  sun.position.set(3, 6, 4)
  scene.add(sun)
  const trails = new Trails(scene)

  let char: LabChar | null = null
  let held: Held | undefined
  let v: RigView | null = null
  let u: Unit | null = null
  let shadow: Mesh | null = null
  let anim: LabAnim | null = null
  let t = 0
  let time = 0
  let game = false
  let raf = 0
  let model: Group | null = null
  let modelMats: Material[] = []
  let modelTex: Texture[] = []
  let mixer: AnimationMixer | null = null
  let clips: AnimationClip[] = []
  let gen = 0
  // The crowd probe.
  let crowd: Array<{ c: LabChar; v: RigView; u: Unit; a: LabAnim; x: number; z: number }> = []
  let crowdGeos = new Map<string, BufferGeometry>()
  let crowdTex = new Map<string, Texture>()
  let crowdMats: Material[] = []
  const frameMs: number[] = []
  const workMs: number[] = []
  let lastNow = 0
  let lastMerge = 0
  const dropCrowd = (): void => {
    for (const k of crowd) freeRig(k.v)
    for (const g of crowdGeos.values()) g.dispose()
    for (const t of crowdTex.values()) t.dispose()
    for (const m of crowdMats) m.dispose()
    crowd = []
    crowdGeos = new Map()
    crowdTex = new Map()
    crowdMats = []
  }

  const dropRig = (): void => {
    if (v) freeRig(v)
    if (shadow) { scene.remove(shadow); shadow.geometry.dispose() }
    trails.clear()
    v = null
    u = null
    shadow = null
  }

  const build = (): void => {
    dropRig()
    if (!char) return
    const look = labLook(char, held)
    u = labUnit(char)
    v = look ? makeRigView(u, look) : makeRigView(u)
    v.yaw = u.facing
    shadow = makeBlobShadow(0.45 * v.scale)
    shadow.position.set(0, 0.02, 0)
    scene.add(v.rig.root, shadow)
  }

  const frameCamera = (): void => {
    const w = Math.max(1, host.clientWidth)
    const h = Math.max(1, host.clientHeight)
    if (renderer.domElement.width !== Math.round(w * renderer.getPixelRatio()) || renderer.domElement.height !== Math.round(h * renderer.getPixelRatio())) renderer.setSize(w, h, false)
    camera.aspect = w / h
    if (game) {
      // The game's angle (52° down) and its framing of a hero: about seven metres of ground across.
      const p = (52 * Math.PI) / 180
      const dist = crowd.length ? 13 : 9
      camera.fov = 30
      camera.position.set(0.6, Math.sin(p) * dist, Math.cos(p) * dist)
      camera.lookAt(0.6, 0.5, 0)
    } else orbit.update()
    camera.near = 0.1
    camera.far = 200
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    updateCelFrame(camera, camera.position.distanceTo(orbit.target))
  }

  const advance = (dt: number): void => {
    if (crowd.length) {
      time += dt
      for (const k of crowd) {
        driveAnim(k.c, k.v, k.u, k.a, time % k.a.period)
        animate(k.v, k.u, k.x, k.z, time, dt)
      }
      return
    }
    if (!v || !u || !char || !anim) return
    t += dt
    if (t >= anim.period) {
      t = 0
      // A finished death leaves the rig gone: build it again for the next round.
      if (anim.id === 'react:death') build()
    }
    if (!v || !u) return
    driveAnim(char, v, u, anim, t)
    time += dt
    animate(v, u, 0, 0, time, dt)
    v.rig.root.position.y -= labDrop(u)
    trails.feed(u.id * 2, v, false, v.trail, v.color, v.trailHeavy)
    trails.feed(u.id * 2 + 1, v, true, v.trailOff, v.color, v.trailHeavy)
    trails.update(dt)
    mixer?.update(dt)
  }

  const api: Lab3d = {
    speed: 1,
    paused: false,
    show(c, o) {
      char = c
      held = o?.held
      build()
      t = 0
      return v ? labAnims(c, v) : []
    },
    play(a) {
      anim = a
      t = 0
      // A fresh rig per animation: nothing of the last one carries over (a held stun, a fallen body).
      build()
    },
    step() { advance(DT) },
    gameView(on) {
      game = on
      orbit.enabled = !on
    },
    progress: () => (anim ? t / anim.period : 0),
    async model(url, cel) {
      const my = ++gen
      if (model) {
        scene.remove(model)
        for (const m of modelMats) m.dispose()
        model.traverse(o => { const g = (o as Mesh).geometry; if (g) g.dispose() })
        for (const tx of modelTex) tx.dispose()
      }
      model = null
      modelMats = []
      modelTex = []
      mixer = null
      clips = []
      if (!url) return []
      const gltf = await new GLTFLoader().loadAsync(url)
      if (my !== gen) return []
      const root = gltf.scene
      // Stood on the grass beside the rig, as tall as the rig is (its own scale is whatever Tripo chose).
      const box = new Box3().setFromObject(root)
      const size = box.getSize(new Vector3())
      const rigH = v ? new Box3().setFromObject(v.rig.root).getSize(new Vector3()).y : 1.45
      const k = (rigH > 0.2 ? rigH : 1.45) / Math.max(0.01, size.y)
      root.scale.setScalar(k)
      const c = box.getCenter(new Vector3())
      root.position.set(1.3 - c.x * k, -box.min.y * k, -c.z * k)
      if (cel) {
        const outlines: Array<[Object3D, Mesh]> = []
        root.traverse((o) => {
          const m = o as Mesh & { isSkinnedMesh?: boolean }
          // The cel shader and the ink line do not skin: a rigged mesh keeps the material it came with.
          if (!m.isMesh || m.isSkinnedMesh) return
          const old = m.material as Material & { map?: Texture | null }
          const map = (Array.isArray(old) ? old[0] : old)?.map ?? null
          if (map) modelTex.push(map)
          const mat = map ? celTextured(map) : celFlat('#d8d8d8')
          if (map) modelMats.push(mat)
          modelMats.push(...(Array.isArray(old) ? old : [old]))
          m.material = mat
          // The game's ink line: the same mesh, pushed out and drawn back-faced behind it.
          const line = new Mesh(m.geometry, outlineMat())
          line.renderOrder = -1
          outlines.push([o.parent ?? root, line])
          line.position.copy(m.position)
          line.quaternion.copy(m.quaternion)
          line.scale.copy(m.scale)
        })
        for (const [parent, line] of outlines) { parent.add(line); modelMats.push(line.material as Material) }
      } else {
        root.traverse((o) => {
          const m = o as Mesh
          if (!m.isMesh) return
          for (const mat of Array.isArray(m.material) ? m.material : [m.material]) modelMats.push(mat)
        })
      }
      model = root
      scene.add(root)
      clips = gltf.animations
      if (clips.length) mixer = new AnimationMixer(root)
      return clips.map(c => c.name)
    },
    modelClip(name) {
      if (!mixer) return
      mixer.stopAllAction()
      const c = clips.find(x => x.name === name)
      if (c) mixer.clipAction(c).play()
    },
    async crowd(n, mode) {
      dropCrowd()
      if (n <= 0) { if (v) v.rig.root.visible = true; return }
      if (v) v.rig.root.visible = false
      if (model) model.visible = false
      // Ten looks of the kinds a fight has (people, humanoid foes), each twice.
      const pool = labCharacters().filter(c => c.kind === 'hero' || c.kind === 'look' || c.kind === 'enemy').filter((_, i) => i % 7 === 0).slice(0, 10)
      const cols = 5
      for (let i = 0; i < n; i++) {
        const c = pool[i % pool.length]!
        const cu = labUnit(c)
        const look = labLook(c)
        const cv = look ? makeRigView(cu, look) : makeRigView(cu)
        const anims = labAnims(c, cv)
        const a = anims.find(x => x.id === (i % 2 ? 'walk' : 'attack:0')) ?? anims[0]!
        const x = (i % cols - (cols - 1) / 2) * 1.5 + 0.6
        const z = (Math.floor(i / cols) - (Math.ceil(n / cols) - 1) / 2) * 1.5
        if (mode !== 'rig') crowdMats.push(...dressAsModel(cv, c.id, mode, crowdGeos, crowdTex, compressedFormat(e => renderer.extensions.has(e))))
        cv.yaw = cu.facing
        scene.add(cv.rig.root)
        crowd.push({ c, v: cv, u: cu, a, x, z })
      }
      lastMerge = takeMergeMs()
      api.gameView(true)
      await new Promise<void>(r => requestAnimationFrame(() => requestAnimationFrame(() => r())))
      frameMs.length = 0
      workMs.length = 0
    },
    stats() {
      const q = (arr: number[], p: number): number => { const s2 = [...arr].sort((a, b) => a - b); return s2.length ? s2[Math.min(s2.length - 1, Math.floor(p * s2.length))]! : 0 }
      const out = {
        p50: q(frameMs, 0.5), p95: q(frameMs, 0.95), max: q(frameMs, 1), frames: frameMs.length, work: q(workMs, 0.5),
        calls: renderer.info.render.calls, tris: renderer.info.render.triangles, textures: renderer.info.memory.textures, geometries: renderer.info.memory.geometries,
        texMB: [...crowdTex.values()].reduce((n, x) => n + textureBytes(x), 0) / 1048576,
        mergeMs: lastMerge,
        format: ({ 33776: 'BC1', 37492: 'ETC2' } as Record<number, string>)[compressedFormat(e => renderer.extensions.has(e)) ?? 0] ?? 'none'
      }
      frameMs.length = 0
      workMs.length = 0
      return out
    },
    dispose() {
      dropCrowd()
      cancelAnimationFrame(raf)
      gen++
      void api.model(null, false)
      dropRig()
      trails.dispose()
      orbit.dispose()
      renderer.dispose()
      renderer.domElement.remove()
      delete (window as unknown as { __lab3d?: Lab3d }).__lab3d
    }
  }

  const tick = (): void => {
    raf = requestAnimationFrame(tick)
    const now = performance.now()
    if (lastNow) frameMs.push(now - lastNow)
    lastNow = now
    if (frameMs.length > 4000) frameMs.splice(0, 2000)
    if (!api.paused) {
      // A fixed step (as the game's animator is used to), as many as the speed asks for.
      let budget = DT * api.speed
      while (budget > 1e-6) { const d = Math.min(DT, budget); advance(d); budget -= d }
    }
    frameCamera()
    renderer.render(scene, camera)
    // Main-thread work of the frame (animating and submitting it; the GPU's own time is not in it). A pixel read would stall
    // for it, so the frame interval above is the number that carries the GPU.
    workMs.push(performance.now() - now)
    if (workMs.length > 4000) workMs.splice(0, 2000)
  }
  raf = requestAnimationFrame(tick)
  ;(window as unknown as { __lab3d: Lab3d }).__lab3d = api
  return api
}
