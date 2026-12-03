import {
  AdditiveBlending, BufferAttribute, CircleGeometry, CylinderGeometry, DoubleSide, Group, Mesh, MeshBasicMaterial, NormalBlending,
  RingGeometry, type BufferGeometry, type Scene
} from 'three'
import { groundAt } from './ground'
import type { Particles } from './particles'
import type { ExitLight } from '../sim/exitLight'
import { EXIT_R } from '../sim/exitLight'

/**
 * ─── The way out, drawn (#268) ───────────────────────────────────────────────
 *
 * A warp light of pale blue: a soft disc and a bright ring laid on the ground, a tall column of light fading to nothing at the
 * top with a whiter core inside it, motes drifting up it, the whole of it breathing slowly. It rises out of the ground in a
 * second and sinks away as the hero leaves. Nothing in it writes depth (a decal and glows), so it can never fight the ground.
 */
const BLUE = '#5cc2ff'
const RING = '#3aa8f5'
const CORE = '#a8e4ff'

/** An open tube whose alpha runs from `foot` at the bottom to 0 at the top. */
const fadeTube = (foot: number): BufferGeometry => {
  const g = new CylinderGeometry(1, 1, 1, 24, 8, true)
  g.translate(0, 0.5, 0)
  const pos = g.getAttribute('position')
  const col = new Float32Array(pos.count * 4)
  for (let i = 0; i < pos.count; i++) {
    col[i * 4] = col[i * 4 + 1] = col[i * 4 + 2] = 1
    col[i * 4 + 3] = foot * Math.pow(1 - pos.getY(i), 1.4)
  }
  g.setAttribute('color', new BufferAttribute(col, 4))
  return g
}

/** A flat disc whose alpha falls from the middle to its rim (`edge`: how much is left at the rim). */
const softDisc = (edge: number): BufferGeometry => {
  const g = new CircleGeometry(1, 40, 0, Math.PI * 2)
  g.rotateX(-Math.PI / 2)
  const pos = g.getAttribute('position')
  const col = new Float32Array(pos.count * 4)
  for (let i = 0; i < pos.count; i++) {
    const r = Math.hypot(pos.getX(i), pos.getZ(i))
    col[i * 4] = col[i * 4 + 1] = col[i * 4 + 2] = 1
    col[i * 4 + 3] = (1 - r) * (1 - edge) + edge * (1 - r * 0.5)
  }
  g.setAttribute('color', new BufferAttribute(col, 4))
  return g
}

const mat = (color: string, additive: boolean, decal = false): MeshBasicMaterial => new MeshBasicMaterial({
  color, vertexColors: true, transparent: true, depthWrite: false, side: DoubleSide, toneMapped: false,
  blending: additive ? AdditiveBlending : NormalBlending,
  // Laid on the ground: drawn over it (no depth fight), never through a hill in front of it.
  polygonOffset: decal, polygonOffsetFactor: decal ? -4 : 0, polygonOffsetUnits: decal ? -4 : 0
})

export class ExitLightFx {
  readonly root = new Group()
  private disc: Mesh
  private ring: Mesh
  private column: Mesh
  private core: Mesh
  private ringMat: MeshBasicMaterial
  private discMat: MeshBasicMaterial
  private colMat: MeshBasicMaterial
  private coreMat: MeshBasicMaterial
  private mote = 0
  /** 0..1: risen (1), or sinking away (to 0) once the hero leaves. */
  private shown = 0

  constructor(scene: Scene, private particles: Particles, private low: boolean) {
    // Laid OVER the ground, not added to it (an added blue on bright grass turns white, as the loot beams found); only the
    // thin core is added, faintly, for the glow.
    this.discMat = mat(BLUE, false, true)
    this.ringMat = mat(RING, false, true)
    this.colMat = mat(BLUE, false)
    this.coreMat = mat(CORE, true)
    this.disc = new Mesh(softDisc(0.25), this.discMat)
    const ringGeo = new RingGeometry(EXIT_R * 0.86, EXIT_R, 48)
    ringGeo.rotateX(-Math.PI / 2)
    this.ring = new Mesh(ringGeo, this.ringMat)
    // (A ring has no vertex alpha: it is drawn whole.)
    this.ringMat.vertexColors = false
    this.column = new Mesh(fadeTube(0.55), this.colMat)
    this.core = new Mesh(fadeTube(0.9), this.coreMat)
    this.disc.renderOrder = 5
    this.ring.renderOrder = 6
    this.column.renderOrder = 7
    this.core.renderOrder = 8
    for (const m of [this.disc, this.ring, this.column, this.core]) m.frustumCulled = false
    this.root.add(this.disc, this.ring, this.column, this.core)
    this.root.visible = false
    scene.add(this.root)
  }

  /** Each frame: where the light stands (null: none), and whether the hero is leaving (it sinks away). */
  update(dt: number, e: ExitLight | null, leaving: boolean): void {
    if (!e) { this.root.visible = false; this.shown = 0; return }
    this.shown = leaving ? Math.max(0, this.shown - dt / 0.8) : Math.min(1, e.t / 1.1)
    if (this.shown <= 0) { this.root.visible = false; return }
    this.root.visible = true
    const y = groundAt(e.x, e.z)
    this.root.position.set(e.x, y, e.z)
    // Rises out of the ground (ease-out), then breathes.
    const rise = 1 - Math.pow(1 - this.shown, 3)
    const breathe = 0.5 + 0.5 * Math.sin(e.t * 2.2)
    const h = 5.2 * rise
    this.disc.position.y = 0.03
    this.ring.position.y = 0.04
    this.disc.scale.setScalar(EXIT_R * 1.25)
    this.ring.scale.setScalar(0.94 + 0.06 * breathe)
    this.column.scale.set(EXIT_R * 0.9, h, EXIT_R * 0.9)
    this.core.scale.set(EXIT_R * 0.42, h * 0.92, EXIT_R * 0.42)
    this.core.rotation.y += dt * 0.6
    this.discMat.opacity = rise * (0.32 + 0.1 * breathe)
    this.ringMat.opacity = rise * (0.7 + 0.2 * breathe)
    this.colMat.opacity = rise * (0.3 + 0.08 * breathe)
    this.coreMat.opacity = rise * (0.22 + 0.1 * breathe)
    // Motes drifting up the column.
    if (!leaving) {
      this.mote -= dt
      if (this.mote <= 0) {
        this.mote = this.low ? 0.16 : 0.08
        const a = Math.random() * Math.PI * 2
        const r = Math.random() * EXIT_R * 0.8
        this.particles.emit({ x: e.x + Math.cos(a) * r, y: y + 0.15, z: e.z + Math.sin(a) * r, vx: 0, vy: 1.4 + Math.random() * 1.2, vz: 0, color: Math.random() < 0.4 ? '#ffffff' : BLUE, size: 0.16, sizeEnd: 0.03, life: 1.6 + Math.random() * 0.8, drag: 0.2, gravity: 0 })
      }
    }
  }

  dispose(): void {
    this.root.removeFromParent()
    for (const m of [this.disc, this.ring, this.column, this.core]) {
      m.geometry.dispose()
      ;(m.material as MeshBasicMaterial).dispose()
    }
  }
}
