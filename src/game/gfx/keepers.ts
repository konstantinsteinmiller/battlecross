import {
  Bone, BufferAttribute, BufferGeometry, DoubleSide, Group, Mesh, MeshBasicMaterial, Skeleton, SkinnedMesh,
  type Camera, type Material, type Object3D, type Scene, type WebGLRenderer
} from 'three'
import type { Slice } from '../engine/slicer'
import { outlineMat, rigGlow, rigToon, sculptLine, setCelOpacity, softenCel } from './cel'

/**
 * ─── Shader programs that are never compiled during play (roadmap #312) ──────
 *
 * three throws a program away with the last material that used it. A foe that fades out is see-through for half a second, has a
 * program of its own for it, and takes it along when its rig goes: the next one to fade had it compiled again, 35–120 ms each
 * time, in the middle of the fight (seven times in the first level). So every look a figure or a find can take on is held here by
 * a mesh of one triangle that lives as long as the page: compiled with the first place, found ready ever after.
 *
 * What a program depends on is the material's defines, whether it is see-through, the kind of mesh and what its geometry
 * carries, so the stand-ins have what the rigs have (normal, colour, skin) and what the lights have (a colour with alpha).
 */
const triangle = (alpha: boolean): BufferGeometry => {
  const g = new BufferGeometry(), n = alpha ? 4 : 3
  g.setAttribute('position', new BufferAttribute(new Float32Array(9), 3))
  g.setAttribute('normal', new BufferAttribute(new Float32Array([0, 1, 0, 0, 1, 0, 0, 1, 0]), 3))
  g.setAttribute('color', new BufferAttribute(new Float32Array(3 * n).fill(1), n))
  return g
}

/** One triangle on one bone, as a rig is skinned. */
export const skinnedKeeper = (m: Material): SkinnedMesh => {
  const g = triangle(false)
  g.setAttribute('skinIndex', new BufferAttribute(new Uint16Array(12), 4))
  g.setAttribute('skinWeight', new BufferAttribute(new Float32Array([1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0]), 4))
  const mesh = new SkinnedMesh(g, m), bone = new Bone()
  mesh.add(bone)
  mesh.bind(new Skeleton([bone]))
  return mesh
}
export const plainKeeper = (m: Material, alpha = false): Mesh => new Mesh(triangle(alpha), m)

let kept: Group | null = null
/** The stand-ins, made once. */
export const keepers = (): Object3D => {
  if (kept) return kept
  kept = new Group()
  for (const soft of [true, false]) for (const see of [false, true]) {
    const m = rigToon()
    if (soft) softenCel(m)
    if (see) setCelOpacity(m, 0.5)
    kept.add(skinnedKeeper(m))
  }
  for (const m of [rigGlow(), outlineMat(), sculptLine()]) kept.add(skinnedKeeper(m))
  // The light over a find and the one at the way out: a colour that fades by vertex, seen from both sides.
  kept.add(plainKeeper(new MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: DoubleSide, toneMapped: false }), true))
  return kept
}

/** Compile what is under `root` for `scene`, one mesh a slice, and read its uniforms back (the first draw would, and wait). */
export const warmPrograms = async (r: WebGLRenderer, root: Object3D, camera: Camera, scene: Scene, slice: Slice): Promise<void> => {
  const meshes: Object3D[] = []
  root.traverse((o) => { if ((o as Mesh).isMesh) meshes.push(o) })
  const mats = new Set<Material>()
  for (const o of meshes) {
    for (const m of r.compile(o, camera, scene)) mats.add(m)
    await slice()
  }
  for (const m of mats) {
    (r.properties.get(m) as { currentProgram?: { getUniforms(): unknown } }).currentProgram?.getUniforms()
    await slice()
  }
}
