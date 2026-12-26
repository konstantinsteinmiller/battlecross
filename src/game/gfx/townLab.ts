import { CircleGeometry, Color, Group, Mesh, MeshBasicMaterial, PerspectiveCamera, Scene, SRGBColorSpace, WebGLRenderer, type BufferGeometry } from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { Mesher, newKit, type Kit } from './archKit'
import { celVC, glowVC, outlineMat, updateCelFrame } from './cel'
import { readSculpt } from './sculpt/partGeo'
import { partOf, setTownParts, type TownPart, type TownParts } from './sculpt/townParts'
import { townItems, type TownItem } from './sculpt/townCatalogue'
import { wildItems } from './sculpt/wildCatalogue'

/**
 * ─── The town lab (DEV only, roadmap #310) ───────────────────────────────────
 *
 * Mounted by `/town-lab`: each thing of a town as the code draws it, in its low-poly sculpt (the game's) and in the high-poly one it
 * was made from, side by side, built by the game's own builders and lit by its own shader. Scriptable as `window.__townLab`.
 */
const LOW = import.meta.glob('/art-3d/town/low/*.glb', { query: '?url', import: 'default', eager: true }) as Record<string, string>
const WILD_LOW = import.meta.glob('/art-3d/wilds/low/*.glb', { query: '?url', import: 'default', eager: true }) as Record<string, string>
const WILD_HIGH = import.meta.glob('/art-3d/wilds/high/*.glb', { query: '?url', import: 'default', eager: true }) as Record<string, string>
const HIGH = import.meta.glob('/art-3d/town/high/*.glb', { query: '?url', import: 'default', eager: true }) as Record<string, string>

const load = async (files: Record<string, string>): Promise<TownParts> => {
  const loader = new GLTFLoader(), out = new Map<string, TownPart>()
  await Promise.all(Object.entries(files).map(async ([f, url]) => {
    const id = /([^/]+)\.glb$/.exec(f)![1]!
    out.set(id, partOf(readSculpt(id, (await loader.loadAsync(`${url}?t=${Date.now()}`)).scene)))
  }))
  return out
}

export type LabKind = 'drawn' | 'low' | 'high'
export interface TownLab {
  items: TownItem[]
  /** Show these things in a grid, each in these kinds. */
  show(ids: string[], kinds?: LabKind[], cols?: number): void
  turn(a: number): void
  /** The camera's height over the horizon, degrees (the game's: 52). */
  pitch(deg: number): void
  /** Triangles of a thing, the outline's counted once. */
  tris(id: string, kind: LabKind): number
  dispose(): void
}

export const mountTownLab = async (host: HTMLElement): Promise<TownLab> => {
  const renderer = new WebGLRenderer({ antialias: true, preserveDrawingBuffer: true })
  renderer.outputColorSpace = SRGBColorSpace
  renderer.setPixelRatio(window.devicePixelRatio || 1)
  host.appendChild(renderer.domElement)
  renderer.domElement.style.cssText = 'display:block;width:100%;height:100%'
  const scene = new Scene()
  scene.background = new Color('#6fae5a')
  const camera = new PerspectiveCamera(22, 1, 0.1, 300)
  const orbit = new OrbitControls(camera, renderer.domElement)
  const ground = new Mesh(new CircleGeometry(80, 40), new MeshBasicMaterial({ color: '#6fae5a' }))
  ground.rotation.x = -Math.PI / 2
  ground.position.y = -0.02
  scene.add(ground)
  const sets: Record<LabKind, TownParts | null> = { drawn: null, low: await load(LOW), high: await load(HIGH) }
  // The fight locations' things (#311) have parts of their own (some by the same name).
  const wild: Record<LabKind, TownParts | null> = { drawn: null, low: await load(WILD_LOW), high: await load(WILD_HIGH) }
  const items = [...wildItems(), ...townItems()]
  let root = new Group()
  scene.add(root)
  let geos: BufferGeometry[] = []
  let deg = 40, spin = 0, span = 6

  const kitOf = (it: TownItem, kind: LabKind): Kit => {
    setTownParts((it.group === 'Scenery' || it.group === 'Set pieces' || it.group === 'Places' ? wild : sets)[kind])
    const k = newKit()
    try { it.build(k) } finally { setTownParts(null) }
    return k
  }
  const meshes = (k: Kit): Group => {
    const g = new Group()
    const add = (geo: BufferGeometry, mat: Mesh['material'], order = 0): void => { geos.push(geo); const m = new Mesh(geo, mat); m.renderOrder = order; m.frustumCulled = false; g.add(m) }
    const lit = new Mesher().append(k.hull).append(k.detail)
    if (!lit.empty) add(lit.build(), celVC())
    if (!k.hull.empty) add(k.hull.welded(), outlineMat(), -1)
    if (!k.glow.empty) add(k.glow.build(), glowVC())
    return g
  }
  const size = (k: Kit): [number, number] => {
    let r = 0.3, h = 0.3
    for (const m of [k.hull, k.detail, k.glow]) for (let i = 0; i < m.pos.length; i += 3) { r = Math.max(r, Math.abs(m.pos[i]!)); h = Math.max(h, m.pos[i + 1]!) }
    return [r, h]
  }
  const aim = (): void => {
    const p = deg * Math.PI / 180
    camera.position.set(orbit.target.x, orbit.target.y + Math.sin(p) * span, orbit.target.z + Math.cos(p) * span)
    orbit.update()
  }
  const fit = (): void => {
    const w = host.clientWidth || 800, h = host.clientHeight || 600
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
  }
  const api: TownLab = {
    items,
    show(ids, kinds = ['drawn', 'low', 'high'], cols = 1) {
      root.removeFromParent()
      for (const g of geos) g.dispose()
      geos = []
      root = new Group()
      const cells = ids.map(id => items.find(i => i.id === id)!).filter(Boolean).map(it => kinds.map(k => kitOf(it, k)))
      // Each thing shown about as large as the next: a lamp is not lost beside a gate.
      const all = cells.length > 1
      const gap = all ? 2.3 : Math.max(...cells.flat().map(k => size(k)[0])) * 2.35
      const deep = 2.9
      cells.forEach((row, n) => {
        const [r, h] = row.map(size).reduce((a, b) => [Math.max(a[0], b[0]), Math.max(a[1], b[1])], [0, 0])
        const s = all ? Math.min(1 / r, 2 / h) : 1
        row.forEach((k, i) => {
          const g = meshes(k)
          g.scale.setScalar(s)
          g.rotation.y = spin
          g.position.set(((n % cols) * (kinds.length + 0.25) + i) * gap, 0, Math.floor(n / cols) * deep)
          root.add(g)
        })
      })
      scene.add(root)
      const w = (cols * (kinds.length + 0.25) - 1.25) * gap, rows = Math.ceil(cells.length / cols)
      const tall = Math.max(...cells.flat().map(k => size(k)[1]))
      orbit.target.set(w / 2, all ? 0.6 : tall / 2, ((rows - 1) * deep) / 2)
      fit()
      const t = Math.tan(11 * Math.PI / 180)
      span = Math.max((w + gap * 1.1) / 2 / t / camera.aspect, (all ? rows * deep * 0.75 + 1.2 : tall * 1.35 + 0.4) / 2 / t)
      aim()
    },
    turn(a) { spin = a; for (const g of root.children) g.rotation.y = a },
    pitch(d) { deg = d; aim() },
    tris(id, kind) { const k = kitOf(items.find(i => i.id === id)!, kind); return (k.hull.idx.length + k.detail.idx.length + k.glow.idx.length) / 3 },
    dispose() { cancelAnimationFrame(raf); for (const g of geos) g.dispose(); renderer.dispose(); renderer.domElement.remove(); window.removeEventListener('resize', fit) }
  }
  window.addEventListener('resize', fit)
  let raf = 0
  const frame = (): void => {
    raf = requestAnimationFrame(frame)
    orbit.update()
    // The outline is meant for the game's distance: as if from there.
    updateCelFrame(camera, camera.position.distanceTo(orbit.target))
    renderer.render(scene, camera)
  }
  fit()
  frame()
  return api
}
