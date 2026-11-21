# Toon outline that does not break (inverted hull, done properly)

Applied in Battlecross (`src/game/gfx/cel.ts`, `kit.ts`), written to be lifted into any three.js game with a cel look. The
same text lives in `~/.claude/skills/toon-outline.md`.

## The symptom

The black border of every model is an inverted hull: a second copy of the mesh, back faces only, pushed out along the normals.
Seen from the game camera (a high pitch, ~50 degrees) the line was fine on some sides of an object and **simply missing on
others**: the near (bottom) edge of leaves, the lower rim of a mushroom cap, the underside of anything flat. The look read as
inconsistent: lines of three different widths and gaps that changed as things were walked past.

## Why (three separate causes, each fixed on its own)

1. **The push was in the world, so the camera foreshortened it.** A hull pushed 3.5 cm along a normal that points down or
   toward the camera is 0.6 of that on screen, so the line under a thing seen from above was a third thinner than at its flanks.
   The push also sank *into the ground* wherever an object stands on it, and the terrain hid the near edge. Textbook inverted
   hulls all have this; it is invisible on a side-on camera.
2. **Open meshes have no back faces where the hole is.** A dome (hemisphere without its bottom), a tube, a card: where the open
   rim is a silhouette there is nothing for the hull to draw. From above, a mushroom cap had no outline on its near half.
3. **Split normals crack the hull.** (Already avoided in this kit: every primitive has smooth, welded normals. Keep it so: a box
   with hard edges leaves a gap at every corner.)

## The fix

### 1. Extrude on the screen, by a constant number of pixels (shader, free)

Keep the hull's depth exactly where the surface is and move each vertex in clip space along the **on-screen direction of its
normal**. The line is as wide under an object as beside it, at any distance and pitch, and nothing of it can dip into the ground.
The width is the old nominal one (`uThickness` world units at `uRefDepth`) read off the projection matrix, so no new uniforms,
no resize hook, any pixel ratio:

```glsl
// vertex shader of the hull material (BackSide). After <project_vertex> (and the varyings that read gl_Position / mvPosition):
vec3 celN = objectNormal;                                  // after <skinnormal_vertex> for skinned meshes
float celScale = length(modelMatrix[0].xyz);               // keep a scaled object's line scaled with it (as a world push did)
#ifdef USE_INSTANCING
mat3 celIm = mat3(instanceMatrix);
celN = celIm * (celN / vec3(dot(celIm[0], celIm[0]), dot(celIm[1], celIm[1]), dot(celIm[2], celIm[2])));
celScale *= length(instanceMatrix[0].xyz);
#endif
vec3 celV = normalize(normalMatrix * celN);                // view-space normal
vec4 celP = projectionMatrix * (mvPosition + vec4(celV * 0.05, 0.0));
float celAspect = projectionMatrix[1][1] / projectionMatrix[0][0];
vec2 celD = celP.xy / celP.w - gl_Position.xy / gl_Position.w;   // where the normal points on screen
celD.x *= celAspect;                                       // in isotropic (pixel-square) units
float celK = smoothstep(0.04, 0.3, length(celV.xy));       // a normal straight at/away from the camera has no side: stay put
vec2 celDir = celD / max(length(celD), 1e-6);
gl_Position.xy += vec2(celDir.x / celAspect, celDir.y)
                * (uThickness * celScale * projectionMatrix[1][1] / uRefDepth)   // NDC-y per world unit at the reference depth
                * gl_Position.w * celK;
```

`uRefDepth` is the camera's distance to its target (set per frame); the old `transformed += normal * t * depth / refDepth`
line is deleted. Baked/merged hulls that carried a per-vertex scale keep using it as `celScale`.

### 2. Every shape is watertight (geometry, a few triangles)

A hull can only outline what has back faces. Close the open primitives (`dome` gets a fan across its rim whose rim vertices copy
the dome's own normals, so the hull stays continuous; open tubes are only for parts whose ends are hidden). Then **guard it with
a test** so it cannot come back (`tests/game/outlineClosed.test.ts`): weld vertices by position and count edges used by an odd
number of triangles; every kit primitive and every prop builder must be 0:

```ts
const openEdges = (g: BufferGeometry, weld = 1e3): number => {
  const p = g.attributes.position!, idx = g.index
  const key = (i: number) => `${Math.round(p.getX(i) * weld)},${Math.round(p.getY(i) * weld)},${Math.round(p.getZ(i) * weld)}`
  const n = idx ? idx.count : p.count, at = (k: number) => (idx ? idx.getX(k) : k)
  const edges = new Map<string, number>()
  for (let t = 0; t < n; t += 3) {
    const v = [key(at(t)), key(at(t + 1)), key(at(t + 2))]
    if (v[0] === v[1] || v[1] === v[2] || v[0] === v[2]) continue
    for (let e = 0; e < 3; e++) { const a = v[e]!, b = v[(e + 1) % 3]!; const k = a < b ? `${a}|${b}` : `${b}|${a}`; edges.set(k, (edges.get(k) ?? 0) + 1) }
  }
  return [...edges.values()].filter(c => c % 2 === 1).length
}
```

(Lathe pole rings of radius 0.002 are a 2 mm hole: weld at 1e2 for those.) Keep a triangle budget? A closed dome costs `segments`
more triangles; Battlecross raised its rig budgets by 20-40 triangles for it.

### 3. Smooth normals (already a rule)

Hard-edged primitives split their normals and crack the hull at every edge. Weld normals, or feed the hull a separate averaged
normal attribute if a mesh must stay faceted.

## What was tried and rejected

* **Hull with both sides drawn and pushed back along the view ray** (so open or thin meshes need no back faces): the front-face
  hull is *nearer* than its own body near the silhouette (the surface recedes outward), so it painted black bands over the
  model. A slope-scaled depth push only half works and sinks the line into the ground. Close the mesh instead.
* **Screen-space edge detection** (Sobel over depth + normals + object id): the most uniform line and independent of topology,
  but it needs a render target with depth, a second normal/id pass and no hardware MSAA; on a portal/mobile budget it costs far
  more than a second draw of the same triangles. The hull keeps one extra draw per object.
* **Bigger world thickness:** hides the gaps at the flanks and makes the line fat and uneven; the cause is not the width.

## Cost

Same extra draw call and same triangles as before; the vertex shader gains about ten ALU ops per hull vertex. Timed in a
deliberately heavy scene (1700 draw calls, 8 alternating rounds of 150 frames, headed Chrome on the real GPU, render + `readPixels`
to wait for the GPU): old 17-43 ms, new 17-42 ms, medians within noise. Closing domes adds a handful of triangles per head.

## How to verify (do not eyeball it in a fight)

`tools/outline-lab/lab.ts` (dev only): import it into the dev server's page,

```js
await import('/tools/outline-lab/lab.ts')       // a fixed game-camera view of herbs, plain shapes and the rig bench
__lab.mode('world')  // the old hull   |  __lab.mode('screen')  // the new one
__lab.view.d = 2.6; __lab.view.x = -6.6; __lab.view.z = 1.4      // zoom on one prop
__lab.stress(60); __lab.time(150)                                  // ms a frame
```

Shoot the same view in both modes and look at the **near (bottom) edges** and at anything flat or open. In the game, put a herb in
the middle of the screen with the enemies parked. Put shapes ABOVE the ground in the lab: a shape half-buried in the floor loses
its line to the terrain, which looks exactly like this bug and is not.

## Porting checklist

1. Hull material: `side: BackSide`, depth test on, drawn before the body (`renderOrder = -1`), same geometry/skeleton as the body.
2. Replace the world-space push with the clip-space step above (keep `uThickness`, `uRefDepth`, skinning/instancing includes).
3. Close open primitives; add the watertight test over every builder.
4. Smooth normals everywhere the hull is used.
5. Check scaled/instanced/baked hulls keep their relative line width (`celScale`).
