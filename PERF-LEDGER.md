# Performance ledger

One entry per experiment: what was tried, how it was measured, what it cost or
bought, and whether it stayed. Null results are recorded too, so an idea is not
re-tried every time somebody has it.

## How to measure

- Probe: `?perfprobe=1` publishes `window.__perf` / `window.__perfProbe`
  (`src/use/usePerfProbe.ts`): p50 / p95 / p99 of the work inside one frame
  callback, the RAF interval, long tasks, the heap slope.
- Scene: a staged fight that lasts the whole window. `?preview=1` gives
  `window.__preview`: `hero({ level: 19, cls: 'aegis' })`, `build('tundra')`,
  `cut(shot)`, `stage({ pack: 'finale', gap: 3.5 })`, then every unit's health is
  multiplied so nobody dies, `bot(true)`, `hold(false)`. Six seconds of warm-up,
  `__perfProbe.reset()`, 24 seconds of recording.
- Profile: phone portrait 390 × 780, touch, CPU throttled 4× over CDP
  (`Emulation.setCPUThrottlingRate`), `?scenery=low` and `?scenery=full`.
- Caveat for this machine: headless Chrome draws through SwiftShader (software
  GL), so the frame's cost is dominated by rasterising in the GPU process and
  swings with whatever else the machine is doing. Use it to catch a regression
  of tens of percent, not of a few. For the script's own share, take a CPU
  profile (`Profiler.start` over CDP) and read self time by file.

## 2026-10-03: combat look (rigs, choreography, trails, impacts, previews, bars)

Roadmap #38, #39, #40, #43, #44. What changed on the frame:

| | Before | After |
| --- | --- | --- |
| Bones in a humanoid rig | 10 | 26–33 (elbows, knees, neck, feet, weapon, face, hair) |
| Triangles, hero | ~2.3 k (estimate) | 2.6–3.2 k (tested ≤ 3.2 k); 1.7–2.2 k on a weak device |
| Triangles, standard human enemy | ~2.3 k (estimate) | 1.5–2.2 k (tested ≤ 2.2 k); 1.3–1.8 k on a weak device |
| Draws per character | 3 | 3 |
| Swing trails | none | 1 draw for all (22 trails, 10 on a weak device) |
| Shaped sprites (sparks, cut marks) | none | 1 instanced draw (380, 180 on a weak device) |
| Ground previews | 2 draws each | 1 instanced draw for all |
| Health bars | 1 instanced draw | 1 instanced draw (frames drawn in the fragment shader) |
| Rings, aim preview | 10 meshes | 8 meshes, one shader |

Frame work, phone profile, 4× CPU throttle, the Frost Jarl's court (boss, 4–8
foes, the hero fighting on the reference player):

| Run | Scenery | Frames in 24 s | Work p50 | Work p95 | Interval p50 |
| --- | --- | --- | --- | --- | --- |
| before | low | 138 | 45.8 ms | 90.1 ms | 83.4 ms |
| before | full | 133 | 45.9 ms | 74.4 ms | 83.4 ms |
| after (machine busy: four other jobs) | low | 103 | 49.9 ms | 83.0 ms | 100.1 ms |
| after (machine busy) | full | 120 | 46.4 ms | 79.9 ms | 100.0 ms |
| after (machine quiet) | low | 154 | 37.6 ms | 70.1 ms | 83.3 ms |
| after (machine quiet) | full | 144 | 41.4 ms | 70.5 ms | 83.4 ms |

Read: no regression that this rig can see; the spread between two "after" runs
(busy and quiet machine) is larger than the spread between before and after.

CPU profile of the same fight (12 s, no throttle, main thread): 80 % idle;
`three` 3.7 %; `gfx/rigs/anim.ts` 0.2 %; `gfx/vfx.ts` 0.1 %; `gfx/trails.ts`
< 0.05 %; `modes/zoneMode.ts` 0.3 %. The new layers are not where a frame goes.

Kept. Things done so that it stays cheap:

- The pose is a flat array of ~48 numbers per humanoid; a frame samples one
  clip, blends once and writes the bones. No per-frame allocation in `animate`,
  `trackUnit`, the trails, the sprites, the previews or the bars.
- Trails, sprites, previews and bars upload only the part of their buffers in
  use (`addUpdateRange`), and are skipped entirely when empty.
- At most 6 full impacts a frame (3 on a weak device); the rest are a flash.
- Fixed pools everywhere a fight can spam: a swing past the trail cap takes
  over the oldest trail, a sprite past the cap recycles a slot. Previews and
  bars are the two that must never be dropped, so those two GROW.
- The new programs (trails, sprites, previews, marks) are left visible and
  empty until their first update, so the zone's warm-up render compiles them
  instead of the first blow of a fight.

Not measured: a real phone's GPU. The preview and bar shaders do more per pixel
than the flat fills they replace (a boss's 8 m slam covers most of a phone's
screen for a second). If a device shows it, the first thing to cut is the
chevron and hatch terms in `gfx/telegraphs.ts`, behind `sceneQuality() === 'low'`.

## 2026-10-03: elevation (roadmap #57)

What changed on the frame: the ground mesh has real heights and normals (same
vertex count); ledges add a few instanced draws (brow stones, steps, kerbs) on
zones that have one; ground marks (hero / target rings, aim previews) and the
attack previews are fine grids (16 × 16) whose vertices read the height field
from a float texture in the vertex shader (`gfx/ground.ts`); everything else
that stands on the ground calls `groundAt(x, z)`, four array reads.

Method: the Frost Jarl's court as above, phone 390 × 780, 4× CPU throttle,
`?scenery=low`. A/B arm: `?relief=0` (DEV only) lays the place flat with
everything else identical. Arms interleaved, two runs each.

| Run | Frames in 24 s | Work p50 | Work p95 | Interval p50 |
| --- | --- | --- | --- | --- |
| before (morning, old build, machine busy) | 132 | 42.8 ms | 81.1 ms | 83.4 ms |
| flat, run 1 | 37 | 72.1 ms | 133.5 ms | 150.0 ms |
| relief, run 1 | 15 | 60.9 ms | 114.3 ms | 133.4 ms |
| flat, run 2 | 31 | 67.9 ms | 106.6 ms | 133.3 ms |
| relief, run 2 | 48 | 62.4 ms | 98.3 ms | 116.7 ms |

Read: relief and flat are inside each other's noise. The whole build is
slower than in the morning in BOTH arms; that drop is not the relief (the flat
arm has it too) and arrived with other work in the tree since (characters
with more gear slots, the town rebuild); it needs its own look.

Deterministic counts, one frame of the same fight (no throttle):

| | Draw calls | Triangles | CPU per `render()` |
| --- | --- | --- | --- |
| flat, low | 77 | 129 150 | 1.93 ms |
| relief, low | 77 | 129 150 | 1.43 ms |
| flat, full | 84 | 171 302 | 1.91 ms |
| relief, full | 86 | 173 462 | 2.08 ms |

CPU profile (12 s, no throttle): 83 % idle; no file of the levels work above
0.1 % self time. Hiding every ground-reading material (the marks and the
previews) changed frames in 5 s from 24 to 25: the vertex texture reads are
not where a frame goes.

Kept. Not measured: a real phone GPU's cost of the vertex texture fetch (four
per vertex on ~2.6 k mark / preview vertices). If a device shows it, the
first cut is the tessellation (`TESS` in `telegraphs.ts`, the marks' 16 × 16
plane) behind `sceneQuality() === 'low'`.


## 2026-10-03: towns (houses, props, interiors, town life)

Roadmap #41, #42. What a town costs now (`gfx/townView.ts`, `houses.ts`,
`townProps.ts`; the sim's `townLife.ts`):

| | Before | After |
| --- | --- | --- |
| Town geometry (houses, props, fences, cobbles), whole town | ~1 k tris (pillow houses) | 49–56 k tris lit at full, 40–45 k on a weak device (+ 7–11 k in outline hulls) |
| Draws, whole town | 3 | merged per 20 m quarter (lit + hull + glow), + 3 per room's cut, + 1 per room, + 2 per dummy / animal, + 1 cobbles, + 1 smoke, + 1 bubbles |
| Drawn per frame, phone portrait | — | +28–35 draws, +53–73 k tris (in-session A/B, town view shown vs hidden) |
| People in Sunford | 7 statues | 7 cast + 7 folk (3 on a weak device), all walking a routine |

Frame work, phone 390 × 780, touch, 4× CPU throttle, Sunford (no fight):

| Run | Scenery | Frames in 24 s | Work p50 | Work p95 | Interval p50 |
| --- | --- | --- | --- | --- | --- |
| before | low | 380 | 26.1 ms | 47.7 ms | 50 ms |
| before | full | 364 | 28.3 ms | 46.1 ms | 50 ms |
| after (machine busy: 10–13 of 20 budget workers in use) | low | 215 | 42.4 ms | 65.8 ms | 66.7 ms |
| after (machine busy) | full | 145 | 55.2 ms | 87.7 ms | 83.4 ms |

In-session A/B on the same page (town view shown vs hidden, same units, low,
three rounds of 12 s): p50 35.0 / 36.6 / 58.2 ms shown, 34.3 / 47.4 / 54.4 ms
hidden; the spread between rounds is larger than between arms.

CPU profile (Sunford, 10 s, no throttle): 76 % idle; `gfx/townView.ts` 0.1 %,
`sim/townLife.ts` 0.1 %, `rigs/townClips.ts` < 0.05 %. What the town adds is
raster (SwiftShader draws in software): more triangles and more people.

Kept. Done so that it stays cheap: one merged mesh per quarter of the town;
small details carry no outline hull; faces flush against a wall are never
built; a room's furniture is drawn only while it can be seen (the cut open,
or the hero at its door); smoke is alpha puffs from one instanced draw (none
on a weak device), bubbles one instanced draw; a weak device keeps only the
`lite` folk, paves the square only, and drops pickets, braces, jetty joists,
vegetables and half the shingle rows. Not measured on a real phone GPU.

## 2026-10-03: the playtest pass, measured and bisected (perf gate)

Several workers saw the phone profile slow down during the day and none could
place it. This entry finds where it went, fixes what it found, and names the
rest.

### Method

- Same rig as above: headless Chrome (SwiftShader), phone portrait 390 × 780,
  touch, 4× CPU throttle, `?scenery=low` and `full`. Own dev servers, one per
  checkpoint (a `git worktree` each, no HMR, no file watcher, own dep cache).
- Scenes: (a) the Frost Jarl's court (the staged fight above), (b) Sunford's
  square with its folk, (c) a plains fight by the river and a ledge (pack 1),
  (d) the world map open, (e) the hero's book on the bag page.
- Deterministic counts first, of one frame of the live mode: draw calls,
  triangles, program switches, texture binds and uploads, buffer bytes (every
  GL call wrapped in the page), and overdraw: every material keeps its vertex
  stage, depth and order but writes 1/255 additively; the frame is read back,
  so "layers" = fragments passing the depth test per screen pixel (also per
  object). Then the unthrottled cost of one `render()` and of the raster it
  queues (a 1-pixel read waits for it).
- Frozen-frame A/B for every render change (`scripts/perf-still.mjs`): both
  builds build the same place, hold the world, pin `Math.random`, put the
  camera on the same spots (start, every pack, six townsfolk) and compare
  calls, triangles and pixels. A change that draws less and changes no pixel
  is proven by that alone.
- Time: the probe (`?perfprobe=1`), 6 s warm-up, 24 s recorded, three arms
  interleaved (A B C, C B A, A B C), three rounds, GL counting off; CPU
  profiles and timeline traces at 4× (self time by function, main-thread time
  per game frame by kind) to attribute it.

### Bisect: what each checkpoint cost (one live frame, `low`)

| Checkpoint | Court calls / tris | Plains calls / tris | Sunford calls / tris | What it brought to the frame |
| --- | --- | --- | --- | --- |
| `779df68` (morning) | 82 / 134 k | 78 / 134 k | 51 / 75 k | the far land sheet (D36) is already here |
| `f213166` interface | 88 / 135 k | 76 / 133 k | 51 / 75 k | — |
| `6ee554e` levels | 85 / 129 k | 73 / 130 k | 51 / 75 k | water, bridges, caves (one zone-wide mesh each) |
| `d7d1c0f` dialogue | 83 / 129 k | 80 / 137 k | 50 / 65 k | pins, bubbles (DOM) |
| `f8e971e` combat look | 80 / 129 k | 80 / 137 k | 50 / 65 k | rigs, trails, bars: no visible change in counts |
| `66f8b9d` elevation (+ the town kit) | 84 / 130 k | 85 / 153 k | 55 / 91 k | ledges; the building kit landed in this checkpoint |
| `f5a1fa3` relief | 89 / 139 k | 90 / 157 k | 61 / 90 k | relief tells (crest stones, hollow tufts) |
| `c441c7b` towns (+ onboarding) | 93 / 139 k | 93 / 157 k | 60 / 88 k | town life; `LessonLayer`, the coach's new ticker |
| `4d7c975` HEAD | 89 / 137 k | 89 / 155 k | 70 / 89 k | taprooms, overheard talk |

The GPU side of a fight barely moved all day (court +9 % calls, +2 %
triangles); the plains and the town grew (+14 % / +16 % and +37 % / +19 %).
Most of the time went elsewhere. CPU profiles at 4×, morning vs HEAD, court:

| Main-thread cost found (4× CPU) | Introduced | Cost |
| --- | --- | --- |
| `CoachLayer` HUD ticker reads `innerWidth` every frame even with nothing to show: a forced style + layout | `c441c7b` / `e1804ed` | 30 ms per s |
| `getAnimations()` once per damage number (`FloatLayer`) and bar blink (`FBar`): a forced style recalc each | before the morning | 28 ms per s |
| `LessonLayer` idle: six breathing rings, a glow and an SVG tapping finger animate forever at opacity 0 | `c441c7b` | Sunford 21.5 → 27.3 game frames/s with it hidden |
| The scene-graph walk: ~400 static scenery tiles recomposed every frame, plus the bones of off-screen rigs | grew with every content wave | 31 ms per s (`updateMatrixWorld` self) |
| three re-derives a program each time the draw order alternates between an instanced and a plain mesh of one shared material | before the morning; more tiles, more often | ~15 ms per s (`getParameters`, `getProgram`) |

And the raster (deterministic): 2.55 layers of fragments for one layer of
picture. The far land sheet (renderOrder −3, drawn first) lay a hand's breadth
under the detailed ground and was shaded under every pixel of it: one full
screen of fragments, present since the morning.

### Fixes kept

Each proven by its own measurement. Frozen frames pixel-identical (0 px
differ) in tundra, plains, crags and Sunford, phone `low` and `full`, desktop
1100 × 650.

| Fix | Proof |
| --- | --- |
| The far land sheet leaves out its quads under the detailed ground, keeping a cell's margin round the edge (`gfx/terrain.ts`) | overdraw 2.55 → 1.56 layers; raster 38.0 → 31.6 ms (court low, unthrottled). In-session: hiding the sheet saved 8 of 47 ms, drawing it after the ground only 2 (SwiftShader barely early-z's) |
| Rigs culled by the camera frustum (a sphere round each unit with room for a weapon, a cape, a knock-up), not only by the reach circle, and not posed when out (`modes/zoneMode.ts`) | frozen frames: −3 to −18 calls, −5 to −18 k tris (Sunford −18 calls) |
| The still world culled by its world BOX instead of three's sphere (a flat 15 m tile's sphere reaches 10 m up and down): scenery tiles; the ground in 30 m and the land sheet in 60 m tiles (shared vertices, own index: no seams); level props and water in 30 m tiles; the town's quarters, its fences and cobbles (`gfx/cull.ts` new, `terrain.ts`, `levelProps.ts`, `townView.ts`) | in-session box vs sphere, court: −12 calls, −21 k tris, frame 38.1 → 34.2 ms. Frozen frames with the two above: court spots 64–90 → 50–78 calls, 117–141 k → 72–107 k tris; Sunford 61–91 → 39–74 calls, 90–103 k → 38–72 k tris |
| Still meshes and hidden rigs skip the per-frame matrix walk (`matrixAutoUpdate` / `matrixWorldAutoUpdate` off) | `updateMatrixWorld` self 30.7 → 16.6 ms per s (4× profile, court) |
| Instanced scenery and props get material objects of their own (`celVCInst`, `glowVCInst`, `outlineMat(…, true)`): the same shader and program, no re-derivation when the draw order alternates (`gfx/cel.ts`) | `getParameters` 10.6 → < 5 ms per s; pixels identical |
| `CoachLayer` ticker returns when no hint is up (one line, `components/hud/CoachLayer.vue`) | its 30 ms per s of self time gone from the profile |
| Damage numbers, screen pulses and bar blinks cancel their own last animation instead of asking `getAnimations()` (`FloatLayer.vue`, `FBar.vue`) | `getAnimations` 28 ms per s → gone |
| `LessonLayer` with nothing to show: `visibility: hidden` once its fades are done, every loop paused; a done-tick still pops (`components/onboarding/LessonLayer.vue`) | Sunford trace: 21.5 → 24.5 game frames/s at 4×; style + layerize + pre-paint 11.2 → 9.3 ms per frame |

Per frame after all of it (one live frame, same scenes, before → after):

| Scene | Calls | Triangles | Overdraw (layers) | Raster wait, unthrottled |
| --- | --- | --- | --- | --- |
| court low | 91 → 76 | 139 k → 89 k | 2.55 → 1.53 | 40.7 → 29.1 ms |
| court full | 102 → 81 | 189 k → 112 k | 2.54 → 1.50 | 48.8 → 32.4 ms |
| plains low | 88 → 59 | 157 k → 91 k | 2.54 → 1.58 | 43.2 → 26.1 ms |
| plains full | 106 → 67 | 221 k → 119 k | 2.54 → 1.58 | 55.2 → 32.9 ms |
| Sunford low | 70 → 43 | 91 k → 45 k | 2.62 → 1.76 | 37.1 → 21.4 ms |
| Sunford full | 91 → 56 | 139 k → 72 k | 2.95 → 2.06 | 43.5 → 29.2 ms |

Texture uploads per frame (the bone textures of the rigs drawn): 18 → 14 in
the court, 16 → 6 in Sunford.

### Frame work, phone 4×, three rounds interleaved (median of the rounds' p50)

| Scene | HEAD before | After | Morning (`779df68`) |
| --- | --- | --- | --- |
| court low | 58.0 ms (p95 110) | **42.3 ms** (p95 70) | 50.8 ms (p95 101) |
| court full | 57.9 ms (p95 110) | **43.0 ms** (p95 73) | 44.4 ms (p95 81) |
| plains low | 43.4 ms (p95 79) | **26.1 ms** (p95 43) | 32.7 ms (p95 55) |
| Sunford low | 35.7 ms (p95 53) | **19.7 ms** (p95 28) | 23.6 ms (p95 37) |
| Sunford full | 42.1 ms (p95 64) | **24.9 ms** (p95 36) | 23.6 ms (p95 35) |

The court on `low` is below the morning's 46 ms; in every round of every scene
the fixed build was ahead of HEAD. Draws in a fight on `low`: 59–76.

### Not fixed here (other owners' files), measured

Frames per second in the town still trail the morning (recorded frames,
Sunford low: 516 vs 616) though the game loop's own work is lower: the rest
is DOM.

- `dialog/NpcPins.vue`: the pins' infinite bob and "new" animations cost
  ~4–5 game frames/s in Sunford at 4× (24.2 → 27.8 with them stopped, 29.0
  with the pins hidden): every frame re-layerizes the page
  (`PaintArtifactCompositor::Update` 4.3 → 2.6 ms per frame). To try: bob the
  pin in its own transform from the ticker (written every frame anyway), or
  step it on threes like the map's parts.
- `onboarding/LessonLayer.vue` while a lesson IS up: the tapping finger is an
  SVG animated inside an element with `filter: drop-shadow`, so the filter
  repaints every frame. Over the world map (84 composited layers) that is
  ~440 ms per second of layerization at 4×; the map alone (lesson hidden)
  leaves the main thread 25 % idle. To try: the shadow drawn inside the SVG,
  or the hand animated as one transform.
- The map and the book themselves are fine: both are unmounted when not shown
  (`v-if`); the map's moving parts already step on threes and are composited;
  the book's 3D doll is off on `low` and costs ~5.5 ms per 30-fps doll frame
  at 4× on `full`, the page holding 60 fps.

### Tried, not kept

- Drawing the land sheet after the ground (early-z): 46.9 → 45.0 ms, inside
  the noise; the cut above replaced it.
- 15 m tiles for the ground, the sheet and the props: more draws (tundra
  spot 0: 64 → 91), measured while each tile's box was still the whole
  sheet's (three's `computeBoundingBox` ignores the index; fixed in
  `gfx/cull.ts`); not re-measured at 15 m after the fix. 30 / 60 m kept for
  fewer draws.
- Splitting every town quarter into tiles: a house across a seam became two
  draws; only the town-wide kits (fences, cobbles) are split.

### What only a real phone GPU can tell

SwiftShader rasterises in software, so its frame is roughly proportional to
triangles and fragments; a phone's tiler is far cheaper per vertex and pays
for fragments and bandwidth instead. The overdraw cut (one screen of the
ground's fragments) should carry over; the triangle cuts matter less there;
the draw-call and main-thread cuts (CPU) everywhere. Not measured: the ground
shader's derivative terms (`fwidth`, contours) per fragment, the outline
hulls, DOM layer costs under GPU raster, and a thermal run.

## 2026-10-03: the boot after the playtest pass (loader first, again)

The production boot had grown: `boot:adopted` 3.1 → 4.9 s and a 1.7 s task at
4× CPU on the coordinator's run; boot chunk 869 → 1 252 kB, scene chunk 196 →
356 kB.

### Method

Production builds (obfuscated, as shipped) of the morning (`779df68`, a
worktree), HEAD and the fix, each served by its own `vite preview`; headless
Chrome, phone portrait, 4× CPU; boot marks, every long task, console errors and
external requests; the three builds interleaved, three runs each. To say what
fills a task: a timeline trace with the V8 sampler of an unminified,
unobfuscated twin build, samples cut by task. This session's machine was
slower than the coordinator's (the morning build adopts at 3.8–4.6 s here, not
3.1 s), so compare within the table.

### What filled the boot (HEAD, 4× CPU)

| Task | Cause |
| --- | --- |
| ~1.0 s inside the build | the warm-up: the whole place drawn in ONE render (every buffer uploaded, every program's uniforms read back) |
| ~1.5 s right after `built` | the warm-up's tail, the music switching songs (a second song, a second convolution reverb) and the HUD mounting, chained through promise continuations into one task |
| ~0.7 s on the first live frame | programs compiled on that frame: the zone's haze was only set at the first resize (every program rebuilt with fog), and the precompile kept ONE representative per material type, so every custom shader after the first (rings, bars, previews, water) waited for its first frame |
| ~0.5 s during the loader | the scene's mount started the DEFAULT music track; the boot then switched to the place's track |
| ~0.2 s | the level props built in one piece; the hero's rig built in the same slice as the enemies' list |

### Fixes kept

| Fix | Effect |
| --- | --- |
| The haze is set when the terrain is built; a resize updates it in place (`zoneMode.ts`, `terrain.ts`) | no recompile of every program on the first frame |
| The precompile tells custom shaders apart (`boot.ts`, minimal edit) | measured in the dev build: programs created after the warm-up 1 → 0 |
| The warm-up draws a few meshes per render, sliced, into ONE pixel (scissor + viewport); then compiles the see-through variant of every fading material (kept as copies for the visit, so three does not free the opaque program); then reads every program's uniforms, one a slice | the 1.0 s task gone; no first-frame compile |
| The level props build in slices (`LevelProps.build` is async); the hero's rig is a prewarm job of its own | no build task over ~0.4 s |
| Yields at the end of the warm-up and after `built`; the first number formatter built during the loader (`boot.ts`) | the HUD mount is its own task (~0.4 s), not chained to the music and the warm-up |
| The music starts after the first frame, in the place's own track, AudioContext and song in two tasks (`GameScene.vue`, minimal edit) | one song set up instead of two; it was the loader's longest task. On a phone the context waits for the first tap anyway |
| Lazy chunks, fetched in the background after the first frame: the town's view (`gfx/townLoader.ts`), the world map, the hero's book (with its doll), the trade, trainer and healer screens (`components/screens/chunks.ts`, `GameModals.vue`); obfuscator excludes for the three loader modules (`vite.config.ts`) | boot chunk 1 254 → 1 177 kB, scene chunk 356 → 190 kB (morning 196); new chunks townView 84, WorldMap 66, HeroBook 32, trade screens 23 kB |

Boot, 4× CPU, phone, medians of three interleaved runs:

| Build | Loader | `boot:adopted` | Longest task | Errors / external requests |
| --- | --- | --- | --- | --- |
| morning (`779df68`) | 726 ms | 4 619 ms | 1 230 ms | 0 / none |
| HEAD before | 805 ms | 5 491 ms | 1 573 ms (+ a 0.7 s first frame) | 0 / none |
| after | 736 ms | 5 075 ms | 425 ms | 0 / none |

The lazy chunks load in the obfuscated build (200, no console error); e2e 94 / 94.

### Not reached, and why

- `boot:adopted` is 0.4 s behind the morning on this machine (≈ 3.4 s on the
  coordinator's): the build itself has more to do. The hero's rig alone
  (26–33 bones, gear parts) is a ~0.3 s job at 4× CPU, the relief and the
  level features add to the plan, and slicing costs its yields. Next: build
  rig templates in slices (`RigBuilder.build` merges every part in one go).
- The boot chunk is 1 177 kB, not ~900: three.js is ~650 kB of it, and the
  growth is game code the first fight needs (rigs and clips, level props,
  relief, zone features). What could still leave needs edits in the sim and
  the flow: the town's simulation (`sim/town.ts`, `sim/townLife.ts`, ~35 kB
  minified, imported by `zoneGen`, `director` and `step`) and the dialogue
  (`data/dialogs`, `dialog/*`, `talk.ts`, ~25 kB, imported by `flow.ts`).
- The music's first song still costs ~0.35 s at 4× on its own task (a
  convolution reverb's impulse computed and handed to a `ConvolverNode`, the
  piano's wave tables): `audio/voices.ts` could build those in slices ahead
  of time.

## 2026-10-03: interiors and the towns' small stories (roadmap #62)

Every room now tells what it is (`gfx/interiors.ts` new, `houses.ts`,
`townProps.ts`, `townView.ts`, `sim/town.ts`): a furniture kit (bevelled
boxes, turned legs, drawers with knobs, cloth folded in its vertex colours),
a story per room (a family's home, the taproom, the healer's, a shop, a school
for each class, the fallen town's broken versions), one or two family homes
per town walked into, and street scenes (wash day, a broken cart, chalk on the
square, spilled apples, a cat asleep in a window or on a step).

How it stays cheap:

| Choice | Effect |
| --- | --- |
| Each room in two merged kits: its furniture (lit + outline + glow, as before) and its CLUTTER (lit + glow, no outline) | the clutter is drawn only while the front is lifted; never built on `low` |
| A room behind a closed front is drawn only from its doorstep (4 m across, 1 m in to 5 m out; was 7 × 9 m round the door) | fewer rooms drawn while walking the streets (the family homes added rooms) |
| Family homes: the first two ambient homes of the deep rows (4 × 4 cells) | each one's front and roof are their own 3 draws (they fade); no more than two a town |
| Street scenes are props in the town's quarter kits, the cat in the house's own kit | no new draws |

Method: frozen frames (`scripts/perf-still.mjs`), the shipping tree before
the change (`git archive HEAD`, own `vite` on 5409) against the change (5408),
the same seven camera spots per town (the start, the packs, six townsfolk),
phone portrait 390 × 780.

| Scene | Draw calls before → after (7 spots) | Triangles before → after |
| --- | --- | --- |
| Sunford low | start 40 → 38; 37–74 → 38–76 | start 45.7 k → 45.7 k; 37.8–72.3 k → 33.8–73.1 k |
| Sunford full | start 53 → 57; 50–108 → 50–112 | 57.5–110.1 k → 53.3–115.4 k |
| Oakhaven low | start 44 → 44; 44–66 → 44–69 | 47.1–70.7 k → 45.6–73.4 k |
| Oakhaven full | 57–74 → 57–80 | 71.0–101.3 k → 69.6–104.0 k |
| Ironhold low | start 37 → 37; 37–52 → 37–60 | 44.0–59.7 k → 44.0–60.5 k |
| Ironhold full | 47–59 → 47–67 | 60.6–87.7 k → 60.7–88.3 k |

The largest rises are where the hero stands in a room with its front lifted
(Ironhold spot 5: +8 calls, +5 k triangles: the room and its clutter) and where
two family homes are in view (Oakhaven spots 1 and 4: +6, their fronts). On
`low` Sunford stays at the perf pass's ~43 at the start (38).

A room's size, for the record (`tests/game/interiors.test.ts` keeps it under
budget): furniture < 16 k triangles, clutter < 9 k.

Frame time: NOT measured. The probe runs (`?perfprobe=1`, 4× CPU, phone,
6 s + 24 s, both builds interleaved, three rounds) ran at 3–4 game frames a
second on a machine at 66–80 % load from other sessions (34–40 Chrome
processes), two of six recorded no frames; the numbers (63–81 ms p50 for both
builds alike) say nothing. To redo on a quiet machine: the same three rounds,
Sunford `low` and `full`, the start spot and a spot in the taproom.

Not done: a camp by a road in the zones (scenery props there are scattered by
the hundred: a camp would need a placement of its own); the smith's cot and
apron are in his forge but barely read through the dark mouth from the street.

## 2026-10-03: rooms arranged by a layout (roadmap #68), stalls turned to their customers (#67)

The rooms' furniture is now placed by a small layout (`gfx/roomLayout.ts`):
against walls and in corners, clear of doorways, windows (above the sill), the
people's places and the stair's foot, with the way from the door to each kept
open. Same kits as before (furniture merged per room, clutter merged and drawn
only while the front is lifted), so the frame is unchanged:

| Scene (`low`, frozen frames, HEAD → this) | Draw calls | Triangles |
| --- | --- | --- |
| Sunford, 7 spots | 38–76 → 38–76 (every spot equal) | 33.8–73.1 k → 34.0–73.1 k |
| Oakhaven, 7 spots | 44–69 → 44–69 (every spot equal) | 45.6–73.4 k → 45.6–72.6 k |

The layout runs when a town is built (a 10 cm walking grid per room, cached
between pieces): `tests/game/roomLayout.test.ts` arranges every room of the
three towns twice over in ~0.5 s.

## 2026-10-03: branching ways and branch bosses (roadmap #70)

A zone with branches is 60 cells wide instead of 40: the main chain is laid
exactly as before and set in by 10 cells of rock on each side, where the
loops and the boss arenas run. More ground and more scenery are built, but
the camera sees the same window. The view adds one signpost per fork, merged
into the level-prop tiles, so it costs no extra draw call.

Method: the Ironhold Mines, phone 390 × 780, preview staging (the same fight,
frozen), one frame counted, then 60 renders timed. A/B arm: `?branches=0`
(DEV only) builds the zone as one road at the old width. Arms interleaved,
two runs each, and the counts were equal in both runs.

| Spot | `low` calls / tris, one road → branches | `full` calls / tris, one road → branches |
| --- | --- | --- |
| pack 1 | 67 / 60.6 k → 75 / 66.8 k | 73 / 84.4 k → 76 / 98.6 k |
| pack 2 | 76 / 74.9 k → 78 / 81.3 k | 79 / 100.1 k → 75 / 91.7 k |
| finale | 46 / 40.9 k → 52 / 41.4 k | 54 / 70.0 k → 57 / 58.3 k |

CPU per `render()`: 0.4 to 1.6 ms in both arms, with no pattern across the
runs (noise on a busy machine). Building the zone, as staged, takes the same
time in both arms: 0.5 to 1.7 s per staging. Read: up to 8 more draw calls
on `low` where a way's mouth is in view; on `full` it goes either way,
because the scenery is laid out differently. Kept.

## 2026-10-03: loading by progress, no pop-ins (roadmap #36)

The ask: load only what the first scene needs before the loader clears, the
rest after the scene is playing, in the order the player is likely to need
it, and no pop-ins.

### Method

Obfuscated production builds, each on its own `vite preview`; headless
Chrome, phone portrait, 4× CPU, AND a phone's network (CDP: 90 ms round trip,
9 Mbit/s down; on localhost every file arrives at once and no pop-in can be
seen). Three saves: FRESH (the plains, the hero choice), TOWN (saved in
Sunford, level 6), DEEP (saved in Ironhold, level 24, ten places cleared).
Per boot: the marks, first contentful paint, requests and bytes finished
before `boot:adopted`, long tasks, and pop-ins: every `<img>` / CSS
background on screen 4 s after the scene was shown whose file finished
AFTER `boot:adopted`. Before and after interleaved, three rounds.
(`scratchpad/perf/bootscn.mjs`.)

### What was found

- The boot already fetched almost nothing it did not need: before the scene,
  5 images (the splash's logo and mascot, a loader glyph, the ground's
  texture) and the JS of the boot and the scene. Locales, the town's view,
  the screens, the map art and the backdrops were already lazy (the earlier
  boot entry). The boot is CPU-bound (the build: 3–5 s at 4×), not
  network-bound: 0.8 MB before the scene, ~0.8 s at 9 Mbit/s, overlapped.
- The pop-ins: the HUD's painted glyphs, the coin, the hero's portrait and
  his skill icons were requested only when the HUD mounted, i.e. as the
  scene was shown. On the phone network they arrived 30–110 ms later:
  7 (fresh), 10 (town), 9 (deep) images popping in, every boot.
- A painted icon / item / skill / portrait / backdrop is otherwise first
  requested when its window opens (the bag, the trade table, a conversation's
  portrait): the same pop-in, later.

### Kept

| Change | Effect |
| --- | --- |
| `game/assets/preload.ts`: the CRITICAL images of the boot's place (the HUD's glyphs, the menu's once revealed, the pins' in a town, the coin, the hero's portrait as dressed, his slotted skills, the hero choice's portrait on a new save) are fetched and DECODED while the place builds, started after the ground texture (which the build needs and which 47 requests had queued behind: +0.7 s in a first try), and the splash does not clear before they are (capped 2.5 s) | pop-ins 7 / 10 / 9 → 0 / 0 / 0; boot time unchanged (below) |
| The critical set is the measured one (what the HUD requested as it mounted, per scenario), not every `ui-*` glyph: 47 → 14–20 requests | the first try (all glyphs) cost +0.3–0.7 s on HTTP/1.1; the measured set costs nothing measurable |
| The LIKELY images, fetched and decoded on a two-lane drip from 2 s after the scene is playing, in the order of where the player goes next: in a town its people's portraits, the trade backdrop, the map, then the glyphs and the book; in a zone the glyphs first (a status on his frame), the bag and the book, the map last (and at once when the zone is won). Other towns' people, wares not owned and unlearned skills are left to the moment they show | the windows open on decoded art; the drip is network + off-thread decode, no long task |
| The conversation layer and the options window are lazy chunks too, fetched with the screens after the first frame (`components/screens/chunks.ts`) | scene chunk 230 → 200 kB |
| App icons (`public/icons`, the favicon is fetched twice at boot) and the three logo files were not compressed: compressed, backups in `public-backup/` (outside `public/`) | 354 → 167 kB; favicon 21 → 11 kB |

Boot, phone network + 4× CPU, medians of three interleaved rounds:

| Save | | Loader | FCP | `boot:adopted` | Requests / kB before | Longest task | Pop-ins |
| --- | --- | --- | --- | --- | --- | --- | --- |
| fresh | before | 1 263 | 808 | 5 193 | 21 / 782 | 363 | 7 |
| fresh | after | 1 313 | 832 | 5 205 | 33 / 806 | 328 | 0 |
| town | before | 1 287 | 864 | 7 286 | 22 / 836 | 454 | 10 |
| town | after | 1 283 | 816 | 6 998 | 42 / 869 | 399 | 0 |
| deep | before | 1 242 | 796 | 6 101 | 22 / 836 | 489 | 9 |
| deep | after | 1 252 | 804 | 6 192 | 43 / 876 | 589 | 0 |

The spread between rounds is ±1 s (a shared machine); no arm is consistently
faster. Read: the pop-ins are gone at no cost to the boot. The boot is not
faster, because nothing heavy was left on its network path: what remains is
the build (CPU) and the JS (boot 1 221 kB, three.js ~650 kB of it).

### Considered, not done

- Smaller icon files (`srcset`, a 96 px variant): items and skills are 192 px
  for a ~56–64 px slot; on a 2–3× phone that is the right size, and the
  files are 4–5 kB. Not worth a second set of files.
- Splitting more of the boot chunk: since the last boot entry it grew 61 kB
  (rendered), all of it code the first fight runs (zone features, enemies,
  loot beams, routes). What could move (the town's simulation, the dialogue
  data) needs edits in the sim and the flow.

### What only a real phone can tell

The CDN's protocol (HTTP/2 lets the critical images go in parallel; the
preview server here is HTTP/1.1, six at a time), a real radio's latency
spikes, how long a phone keeps decoded images of `Image` objects nobody draws
(the warm set holds them), and the cost of the drip on a radio that sleeps.

## 2026-10-06: the screen's own pixel ratio, an effects ladder instead (outstanding question 43)

The renderer capped its pixel ratio (1× weak, 1.5× iPhone, 1.6× touch, 2×
else), so a 3× phone drew at about half its resolution each way and stretched
it up: the sharpness probe read canvas ratio 0.67 at 390 × 844 @3×. The house
rule is never to draw below the screen's ratio. Lifted; a device that cannot
keep up now gives up effects, not resolution (`engine/effectsLadder.ts`).

Measured: the A/B on an emulated phone (390 × 844 @3×, touch, CPU throttled
4×, HEADED Chrome on a private profile, `fxlevel=0` pinned in both arms), a
staged Frostpeak finale, 6 s warm-up, 18 s recorded, A B A B A B
(`perf=dpr-legacy` the baseline arm):

| Arm | Canvas | Work p50 / p95 | Interval p50 / p95 |
| --- | --- | --- | --- |
| old caps (1.6×) | 624 × 1350 | 31.5 / 88.0 ms | 66.6 / 150.0 ms |
| screen's ratio (3×) | 1170 × 2532 | 33.8 / 81.7 ms | 67.5 / 166.2 ms |

Medians of three runs each; the runs spread more than the arms differ. Read:
on this machine the frame is bound by the script under the 4× throttle, not
by fill, so 3.5× the pixels cost nothing measurable here. A phone's GPU pays
for fill where this desktop GPU does not: that is what the ladder answers.
The losing arm and its flag are deleted (`?perf=dpr1` stays, for profiling).

The ladder, rung by rung (an average frame over ~22 ms for 2 s steps down,
under ~17.5 ms for 8 s steps up; a weak or budget device starts on rung 1;
`?fxlevel=0..3` pins it):

| Rung | Gives up |
| --- | --- |
| 1 | half the particles (bursts, sparks, crumbs, dust) |
| 2 | + the scenery's outlines (one shared material: a second draw of every rock, tree and prop) |
| 3 | + the motes in the air |

Characters, loot, telegraphs and the field are never trimmed. The hero
preview on the character screen also drew at 1.5× at most: it now draws at
the screen's ratio too (a small canvas).

Sharpness probe after: canvas ratio 1.00 at 390 × 844 @3× and at 1280 × 720 @1×.

### What only a real phone can tell

The fill cost of 3× on a mid-range phone's GPU, and whether the ladder's
thresholds step down soon enough there (or too eagerly on a 120 Hz screen,
whose frames are shorter, so it never trims there by mistake). The owner
reads that from the Poki playtests rather than a hand-held phone test
(2026-10-06).

## 2026-10-19: critical first, the rest on an idle queue (roadmap #142)

### Method

Obfuscated production builds (default mode), each served by its own gzip
server; headless Chrome, fresh context. Two saves: FRESH (the plains) and
RETURNING (level 9, saved in Oakhaven). Normal, and a phone (CDP 1.6 Mbit/s,
150 ms, 4x CPU). "Playable" = `boot:adopted` and the splash gone. Before
and after interleaved, three rounds (`scratchpad/measure.mjs`). Pop-ins: each
HUD menu opened 12 s after playable, every visible `<img>` that is undecoded or
finished after the open (`scratchpad/walk.mjs`).

### What was found

- The engine-chunk `modulepreload` plugin emitted NOTHING: in the obfuscated
  build the boot and scene chunks have a null `facadeModuleId`. The 525 kB
  (gzip) boot chunk started only after main.ts, the App mount and BOTH
  locales: at 375 ms on localhost, ~5 s on the phone link.
- A non-English player downloaded English too (67 kB gzip) before the
  loader could start, as a fallback that the parity test makes redundant.
- The options window's chunk loaded before the first frame (always mounted).
- After the first frame, ~36 screen requests at 1.5 s, the town code at 2.5 s
  and the image drip at 2 s, all on timers inside the first fight.
- In a town the drip fetched the book's art after ~60 glyphs: bag items and
  backdrops still arriving 12 s into a visit (old build too).

### Kept

| Change | Effect |
| --- | --- |
| Preload hints match the chunk's module list; `fetchpriority=low` | the engine downloads beside the entry; at high priority it starved the entry on the phone link |
| English fallback on the idle queue (at boot only if the active locale failed) | -1 request, -67 kB gzip before playable (non-English) |
| Options window mounted on first open; language watch moved to the scene | -2 requests before playable |
| `utils/idleQueue.ts`: one ranked queue, 2 lanes, idle-gated, from the first paint | the screens, the town code and English load in the order of the next likely step; one lane was too slow over a 150 ms link (it slowed the image drip) |
| Town drip: book art before the generic glyphs | backdrops and bag items on time at 12 s (were late in both builds) |

Phone link + 4x CPU, three interleaved rounds (ms to playable / requests /
kB before):

| Save | Before | After |
| --- | --- | --- |
| fresh | 19 189, 16 176, 13 063 / 44 / 1 258 | 20 450, 13 106, 19 683 / 40 / 1 182 |
| returning | 27 233, 25 000, 17 198 / 53 / 1 318 | 22 316, 12 845, 14 307 / 49 / 1 242 |
| fresh, normal | 3 059, 2 800, 2 487 | 2 801, 2 763, 2 862 |
| returning, normal | 3 220, 3 025, 4 311 | 6 758, 2 966, 3 768 |

Read: fewer bytes and requests before the first frame every time; the times
swing by +-7 s between rounds on this shared machine, so a time gain is not
shown (returning on the phone looks better, fresh does not). The boot stays
CPU-bound (the build).

### Not reached

- Panels opened in a town's first ~12 s: a few glyphs, the book portrait and
  the skill tree's unlearned icons still land late (answered: D149, below).
- Splitting the town simulation / dialogue out of the boot chunk (still the
  biggest lever; edits in the sim and the flow).

## 2026-10-19: panels wait for their art, town and talk code lazy (roadmap #142, D149)

### Method

As the entry above (`scratchpad/measure.mjs`, three interleaved rounds,
obfuscated builds, gzip server). Before = the tree after D148; after = D149.
Pop-ins: `walk2.mjs`, the returning save in Oakhaven on the phone link, each
HUD menu opened 12 s after playable, an image is late when it lands after the
panel is SHOWN (the hold is not counted as open).

### Kept

| Change | Effect |
| --- | --- |
| `sim/townCode.ts` + `talkCode.ts` lazy (town layout/life, dialogue engine, conversations); small talk layer a chunk | engine chunk -47 kB raw / -16 kB gzip; fresh boot -36 to -42 kB before playable |
| `useArtGate`: a panel invisible until its images decode, 300 ms cap | the close/plus/shield/play/check glyphs, the bag's items and slots and the skill tree's icons no longer pop in at 12 s |
| Early art as QUIET idle tasks (one at a time, idle connection), to the head at a first-timer's first boss | unit-tested; not separately timed |

Phone link + 4x CPU (ms to playable / requests / kB before):

| Save | Before | After |
| --- | --- | --- |
| fresh | 30 681, 22 761, 23 482 / 45 / 1 207 | 35 957, 22 223, 18 144 / 45 / 1 165-1 171 |
| returning (town) | 36 838, 34 008, 19 397 / 54-65 / 1 257-1 316 | 42 709, 35 458, 24 201 / 66-71 / 1 285-1 314 |
| fresh, normal | 5 545, 4 792, 3 352 / 43 / 1 197 | 5 051, 5 776, 3 421 / 43-50 / 1 155-1 197 |
| returning, normal | 7 199, 5 971, 3 849 / 65 / 1 316 | 5 935, 5 204, 6 732 / 71 / 1 311 |

Late images at 12 s (before -> after): character 9 -> 2 (bg-inventory, a
portrait), bag ~12 -> 1 (slot-trinket, 92 ms), skills ~30 -> ~12 (bg-skills
and the class emblems, past the cap), contracts and map 0 -> 0.

### Not reached

- Booting into a town waits for the two new chunks: +6 requests (same bytes);
  the time is within this machine's +-7 s noise.
- Big backdrops (bg-inventory, bg-skills) and the class emblems still land
  after the 300 ms cap on the phone link; the quiet queue had not reached the
  emblems 12 s into a town visit (the place's own drip keeps the connection busy).

### Follow-up (same day): the town's chunks at boot, the book's art first

- Booting into a town starts the town-sim and conversation chunks beside the
  renderer's start-up (`boot.ts`), not when the build asks for them.
- A town's image drip leads with bg-inventory, bg-skills, the class emblems and
  the whole tree of the class the skill book opens on.

Phone link, before (D148 tree) -> after, three interleaved rounds:

| Save | Before | After |
| --- | --- | --- |
| fresh | 12 292, 15 240, 10 881 / 43 / 1 197 | 13 331, 13 733, 11 226 / 39 / 1 152 |
| returning (town) | 17 242, 15 442, 11 645 / 65 / 1 316 | 18 190, 12 708, 13 138 / 54 / 1 249 |

Pop-ins at 12 s: none in any panel (character, bag, skills, contracts, map).
Opened the instant the town is playable: the bag shows three small glyphs up
to 105 ms late; everything else on time. #142 ticked.


## 2026-10-19: the still world baked into a few draws per tile (roadmap #151)

`gfx/stillBake.ts` (new), wired at the end of a place's build in
`modes/zoneMode.ts`, downstream of every placement (map generation, prop
placement and collision untouched). Every mesh a builder marked still
(`markStill`) and that is opaque is baked: each instance's matrix applied to
its vertices in world space, everything that shades alike merged, cut into
15 m tiles by where each triangle lies, culled by box as before. Kinds that
stay apart (the most a tile can draw): cel-lit (scenery, props, houses: one
material, `celStill`, a per-vertex flag `aStill` chooses see-through and
haze, so a plain prop does not open round the hero), scenery hulls (the
effects ladder drops them as one), prop / house hulls, glow, ground + land
sheet (detail map, relief), water / lava (animated shader). Blended things
(decals, mist, smoke) and everything that moves, opens, fades or is hidden by
the game (rigs, chests, plates, doors, house fronts, rooms, pickups) are not
touched. Shadows are blob shadows on the rigs: unchanged. DEV arms:
`?bake=0`, `?bakeTile=<m>|all`.

Method: frozen frames (`scripts/perf-still.mjs`, now takes `<port>&flag` for
an arm on one server), `low` unless named, phone 390 × 780, current tree
(with the invisible-walls worker's filler props and set-piece bases).
Pixels: 0–3 px differ per frame in every spot (float32 world maths), i.e.
identical.

Tile size, plains `low`, 5 spots, calls / triangles (unbaked 64–85 / 83–141 k):

| Tile | Calls | Triangles |
| --- | --- | --- |
| 15 m (kept) | 39–47 | 103–142 k |
| 20 m | 32–52 | 125–241 k |
| 30 m | 30–47 | 168–335 k |
| whole zone (one per kind) | 28–35 | ~700 k every spot |

One mesh per location is the fewest draws (the rest of the 28–35 are rigs,
bars, effects) but draws the whole zone's ~700 k triangles every frame:
rejected. 15 m keeps the triangles where they were.

Per location, unbaked → baked (calls; triangles):

| Place | Calls | Triangles |
| --- | --- | --- |
| plains low | 64–85 → 39–47 | 83–141 k → 102–141 k |
| plains full | 64–96 → 40–48 | 102–169 k → 128–169 k |
| woods (forest) low | 69–93 → 38–72 | 110–158 k → 121–186 k |
| tundra low | 66–107 → 26–70 | 86–198 k → 90–205 k |
| arena (colosseum) low | 35 → 30 | 92 k → 99 k |
| Sunford low | 52–96 → 48–90 | 47–75 k → 54–82 k |
| Sunford full | 68–116 → 57–107 | 68–114 k → 84–124 k |

Zones: −35 to −60 % draws. Towns: −2 to −20 %: most of a town's draws are
the house fronts, rooms and folk, which the game drives and the bake leaves
alone. Triangles rise up to ~+40 % in some spots (a baked tile's box is the
union of what lies in it; a big prop no longer culls on its own).

Frame time, one frozen spot (the first pack), 60 renders + raster wait,
4× CPU, SwiftShader, two interleaved rounds each (p50, ms, off → on):
phone plains 58.9/52.7 → 54.6/56.8, tundra 59.4/59.3 → 69.1/69.8, Sunford
41.2/47.0 → 46.1/50.9, arena 39.8/40.7 → 42.0/45.8; desktop 1100 × 650
plains 74.8/92.5 → 87.8/78.3, tundra 80.9/83.8 → 85.5/67.1, Sunford
67.9/47.3 → 59.6/50.3, arena 38.3/39.1 → 41.8/34.7. Read: inside the noise
everywhere but phone tundra, where both rounds are ~10 ms worse (more
triangles to rasterise in software). SwiftShader prices triangles, not draw
calls; a phone's driver pays per draw on the CPU. Kept on the draw-call
count, NOT proven on frame time: the real-device answer is a Poki playtest
(`?bake=0` is DEV only), so compare the playtest's frame numbers before and
after this build.

Guards: `tests/game/stillBake.test.ts` (six zones: the baked world triangles
are the builders' one for one, so `zfight.test.ts` on the builders' output
still covers what is drawn; at most 6 kinds; nothing opaque and still left
unbaked; at least 30 % fewer draws than builder meshes).

Not done (why #151 is not ticked): one draw per location (measured above:
costs more than it saves); the town's driven meshes (fronts, rooms) stay
per house; triangle growth in tiles could be cut by bucketing per instance
rather than per triangle.

### Follow-up, same day: whole pieces per tile (supersedes the 15 m tables above)

The first cut put each TRIANGLE in the tile of its centre and merged every
kind per 15 m tile: a tile's box became the union of all its shapes, and
from the game's camera ~40 % more triangles passed the cull. Now:

- a whole piece goes to one tile by its centre (an instance by its origin, a
  builder's mesh by the middle of what it draws): nothing is split;
- a piece wider than a tile (a 30 m ground tile, the land sheet, a 20 m town
  quarter) is not merged at all: its draw and box stay as they were (merged
  even with its own size, Sunford's start drew +40 % triangles);
- tiles of 7.5 m. Sweep (`stillBake.test.ts`'s camera, plains + tundra +
  temple, all spots summed, still world only; unbaked 502 draws / 1.01 M
  triangles): 5 m 347 / 835 k; **7.5 m 298 / 784 k**; 10 m 222 / 1.09 M;
  15 m 240 / 1.42 M.

Frozen frames, unbaked → baked, pixels 0–3 differ per frame:

| Place | Calls | Triangles |
| --- | --- | --- |
| plains (tutorial) low | 64–85 → 50–63 | 83–141 k → 79–135 k |
| plains full | 64–96 → 50–63 | 102–169 k → 97–159 k |
| woods low | 69–93 → 47–82 | 110–158 k → 105–138 k |
| tundra low | 66–107 → 37–81 | 86–198 k → 75–156 k |
| arena (colosseum) low | 35 → 36 | 91.5 k → 92.8 k |
| Sunford low | 52–96 → 50–96 | 47–75 k → 45–71 k (spot 6 +1.6 %) |
| Sunford full | 68–116 → 61–116 | 68–114 k → 61–102 k (spot 6 +2 %) |

Frame time, 4× CPU, first pack, two interleaved rounds (p50 ms, off → on):
phone plains 45.2/41.0 → 39.3/37.8, **tundra 47.7/44.0 → 41.1/39.4**,
Sunford 31.3/28.9 → 27.6/28.5, arena 30.2/33.7 → 31.4/30.3; desktop
1100 × 650 plains 55.1/58.6 → 63.6/57.5, tundra 56.1/58.6 → 57.0/75.1,
Sunford 41.1/44.2 → 52.0/48.8, arena 36.1/34.7 → 47.6/37.2. Read: phone
ahead in every round but arena (even); desktop rounds spread 10–20 ms
within one arm (machine load), no call either way.

The arena has almost nothing mergeable (its stands and crowd are their own
draws): +1 call, +1.4 % triangles, i.e. held.

`stillBake.test.ts` now also asserts, from the game's camera at the start
and every pack of six zones: summed triangles drawn ≤ unbaked, summed still
draws ≤ 70 % of unbaked, no spot more than 15 % more triangles. #151 ticked:
one draw per kind per 7.5 m tile is the measured minimum that does not draw
more; one draw per location is not (see above).

## 2026-10-20: slow PowerVR phones and fractional pixel ratios (#Perf1-#Perf3)

Method: production builds, served privately; headless Chrome, fresh save
(tutorial), phone emulation with the playtesters' GPU strings spoofed
(PowerVR GE8320 @1.875, GE8322 @2), 6× CPU, 35-45 s after the hero pick;
GL calls wrapped for draws / triangles / program links / texture uploads.
GPU cost from frozen frames (render + 1-px readback, loop suspended).

Found:
- The idle queue ran ~140 loads (~520 kB of script, ~100 images, a style
  recalc per stylesheet) during the first fight, one every 2.5 s: at <10 fps
  no idle period comes and every task ran on the timeout, for ~40 s.
- The effects ladder counted the clamped 0.1 s game step: at 1-3 fps a rung
  took 7-20 s of wall time, and frames over 0.5 s were ignored outright.
- No program links or texture uploads after the first frame (warm-up holds).
- The buffer was floor(clientHeight × dpr): 1599 rows on a 1600-row screen.

Kept: weak GPU starts on the last rung (frozen GPU frame, tutorial, 1.875×:
rung 1 88-95 ms → rung 3 62-68 ms); the ladder hears the real interval;
the idle queue is held while the loop runs over 34 ms a frame (script
loaded after play: 524-545 kB → 11-90 kB); device-pixel buffer sizing.
Steady fps in emulation: inside the noise (8-14 fps both builds; the old
build also reached rung 3 within seconds at ~10 fps). Draws 47-48,
triangles 69-73 k unchanged. The 1-3 fps phase does not reproduce on
SwiftShader: the real-device answer is the new `perf_sample` events.

## 2026-12-03: the intro was built after the hero pick in every obfuscated build

Report: a Poki playtester (Mali-G52 MC2, pixel ratio 2.8125, Samsung Internet 29)
saw 3 fps for the first 5 s of the intro and quit.

Method: production builds with source maps, served privately; headed Chrome
(real GPU), phone landscape 853 × 384 at 2.8125, touch, `?device=weak`, CPU
6× from navigation; from the tap on the hero: every frame interval, long
tasks, GL links / compiles / uploads, fetches, a CPU profile mapped to source
files. A: the shipped code, B: the fix; interleaved, 3 reps each.

Found: `flow.ts` is obfuscated, and the obfuscator moved its
`import('./intro/runner')` into its string table, so the bundler never
rewrote it to the hashed chunk: it shipped as `./intro/runner`, a 404. The
boot's `prepareIntro` failed and fell back to the opening level, and after
the pick `runIntro` built the film's whole tundra scene (geometry merges,
3.4 MB of vertex data, precompile, warm-up) beside the live opening level.
On a Samsung user agent the film never played at all: it waits for the colour
check, which only opens over the boot-time intro. The guard test
(`obfuscatorExcludes.test.ts`) checked only `@/` imports, not relative ones.

Fix: the import moved to `intro/runnerLoader.ts`, on the obfuscator's exclude
list (as `talkLoader.ts`); the guard now covers relative paths.

| First 6 s after the pick, 6× CPU | A (shipped) | B (fix) |
| --- | --- | --- |
| Frames (median of 3 reps) | 78 | 241 |
| Frame interval p95 | 249 ms | 51 ms |
| Long-task time | 2744 ms | 454 ms |
| Worst second | 4 frames | 26 frames |
| Boot to the hero choice | 11-12 s | 10.8-11 s |

Kept.

Then: the two who ride in and the beast caller's pack built their rigs as each
appeared (hitches of 0.17-0.29 s). Their templates are now built in
`prepareIntro`, under the loader. 4.5-10 s after the pick, 3 reps each:
long-task time 577 → 306 ms (ranges 543-673 vs 284-350), worst frame
316 → 266 ms, long tasks 3 → 2, boot 10.9 → 10.8 s. Kept.

Left: two hitches of about 0.25 s at 6× CPU in the film's middle, and the
first second after the pick (the hero's rebuild for the chosen face, the
pick's pop): not attributed yet. GPU-side cost on a Mali is not visible on
this rig: the real-device answer is the next Poki playtest's `perf_sample`.

Follow-up, same day: the obfuscator is off in every build (the owner's call).
`VITE_ENABLE_OBFUSCATION` now only keeps source maps out of a build that sets
it. The loader stays, and the exclude-list guard test went with the plugin.

## 2026-12-04: Tripo3D models in a fight, before any exist (#265, crowd probe)

Twenty characters (ten looks, each twice, walking and swinging) in `/3d-lab` under the game's camera (`__lab3d.crowd(20, mode)`,
`gfx/labCrowd.ts`). The model variants are the game's own rigs cut finer, triangle by triangle, to a model's count (same shape,
same bones, so the animator is unchanged) and painted with a noise texture of the model's size. Headed Chrome, canvas
1324×934, interleaved A/B/C, 3 reps × 6 s, medians.

| Variant | Triangles drawn | Textures | SwiftShader frame (p50 / p95) | Real GPU, CPU 4× (p50 / main thread) |
| --- | --- | --- | --- | --- |
| Today's rigs | 61–74 k | 0 | 87 / 114 ms | 18.4 / 12.2 ms |
| Tripo H3.5 as generated (19,136 tris + hull, 2K texture per look) | 765 k | 10 × ~22 MB | 453 / 590 ms (**5.2×**) | 11.8 / 7.5 ms |
| Lean budget (4,500 tris + hull, one shared 1K texture) | 180 k | 1 × ~5.6 MB | 180 / 217 ms (**2.1×**) | 14.9 / 10.1 ms |

- The CPU side is a null result: skinning runs on the GPU and the bones are the same, so the main thread is unchanged
  (spread between reps ±3 ms is larger than any difference). Draw calls are equal (63) as long as a model stays one mesh.
- SwiftShader rasterises in software (frame ∝ triangles and fragments), the weak-GPU stand-in used above. A phone's tiler is
  cheaper per vertex than this, so read 5.2× as an upper bound for triangle cost; texture memory (≈ 220 MB for ten 2K
  looks) is not in these frame times at all and is the bigger risk on a 3–4 GB phone. Real-device numbers: a Poki playtest.
- Budget that matches today on the GPU: about 2–2.5 k triangles per body (today's median), not 4.5 k.
- Found on the way: a dropped rig never frees its skeletons' bone textures (2 per character; `zoneMode.dropView` disposes the
  material only), and `makeCel` cloned its texture through `UniformsUtils.merge`, so disposing a texture freed nothing (fixed:
  the uniform holds the texture itself).

### Same probe, the lean budgets (merged parts, one shared 512 px compressed texture)

Each character put together from seven parts (body, head, gloves, boots, cape, weapon, off hand), merged into one mesh once
before its first frame, all twenty on ONE 512 px texture in the GPU's own compressed format (BC1 here, ETC2 on phones: 4 bits a
texel, mips included, 0.17 MB). `parts3000` leaves the seven parts as seven meshes. 3 reps interleaved, medians.

| Variant | Triangles drawn | Calls | SwiftShader frame p50 / p95 | Real GPU, CPU 4×: frame p50 / main thread | Merge, 20 characters (CPU 4×) |
| --- | --- | --- | --- | --- | --- |
| Today's rigs | 61–73 k | 63 | 82 / 100 ms | 10.2 / 6.5 ms | — |
| 3,500 merged | 140 k | 43 | 120 / 144 ms (1.45×) | 9.2 / 5.6 ms | 87 ms |
| 3,000 merged | 120 k | 43 | 122 / 147 ms (1.5×) | 9.9 / 5.9 ms | 66 ms |
| 2,500 merged | 100 k | 43 | 114 / 146 ms (1.4×) | 10.9 / 7.0 ms | 69 ms |
| 3,000 as 7 parts | 120 k | 283 | 128 / 147 ms | 14.4 / 10.2 ms (+45 % / +70 %) | — |

- The three budgets are within each other's noise on the software GPU (fragments and the texture fetch weigh as much as the
  triangles there); all cost about 1.4–1.5× today's rigs, against 5.2× for the models as generated and 2.1× for 4,500 tris
  with a 1K texture.
- Merging is the CPU win: 7 parts unmerged cost +4.3 ms main thread a frame at 4× for twenty characters (283 calls vs 43).
  Merged, a model draws in fewer calls than today's rig (2 vs ~3: the rig's glow part is its own draw).
- The merge itself: 3–4 ms a character at 4× CPU (0.6–1.2 ms unthrottled). Do it behind the loader or when gear changes, once
  per look (copies share it), never on a spawn mid-fight.
- Today's characters in this crowd average about 1.6–1.8 k triangles a body, so even 2,500 is about +40 % triangles.

## 2026-12-04: the film froze for a moment after the hero pick (#272)

Report: "the player lands in the intro and then the screen freezes for 2 seconds".

Method: unminified production builds, served privately; headed Chrome (real GPU, Dawn/Graphite raster), phone landscape
844 × 390 at DPR 2, touch, CPU 4×; a Chrome trace (renderer AND GPU process) and a CPU profile of the 5 s after the tap on the
hero; frames counted per 250 ms. A: the shipped code, B: the fix; interleaved, 3 reps each.

Found: not the game's own code (its frames cost about 5-6 ms of script at 4×). The page's first paint of the film's overlay
(the Skip button above all: its glyph's four stacked drop-shadows, the cel fill; then the speech bubble on its own layer and
the stick) made the GPU process build Skia's drawing pipelines for them: `RasterDecoderImpl::DoEndRasterCHROMIUM` blocked the
GPU main thread for 249 + 161 ms (670 ms in all), and the WebGL frames queued behind it. Hiding the Skip button alone halved it.
Then ~60 ms of the far-scenery upload (`warmStep`, #190), which in the film starts at the tap.

Fix: the overlay's pieces are drawn once at 1 % opacity while the loader is up (`introWarm`, `IntroLayer.vue`), and the loader
stays until three frames in a row come under 50 ms (cap 3 s); the film's far scenery is uploaded under the loader too
(`ZoneMode.warmFar`).

| After the pick, 4× CPU | A (shipped) | B (fix) |
| --- | --- | --- |
| GPU raster blocking, first 3 s | 672-676 ms (worst block 192-249 ms) | 192-196 ms (worst 96-112 ms; the portrait's own "picked" pop) |
| Frames in the first 2 s (3 reps) | 82 / 76 / 77 | 98 / 102 / 98 |
| Worst 250 ms | 0-2 frames | 8-10 frames |
| Load to the hero choice | 5.8-6.2 s | 6.4-6.6 s |

Kept. The loader is ~0.6 s longer by design (the owner's call: the loader stays until the film can run smoothly). Mali GPU cost
is not visible on this rig: the next Poki playtest's `perf_sample` and the `intro:shown*` step rows are the real-device answer.

## 2026-12-25: the sculpted cast (#300) against the drawn one

`scripts/sculpt-level-probe.mjs`, first level on a fresh save, phone size, CPU slowed 4×, headed Chrome, dev server, A/B/A/B, one at a time.

| 4× CPU | Drawn (`sculpt=0`) | Sculpted |
| --- | --- | --- |
| Waiting for the cast after the ground (first load) | 0 ms | 331 / 338 ms |
| Building the rigs (first load) | 238 / 242 ms | 600 / 571 ms |
| Building the rigs (the level) | 384 / 310 ms | 635 / 527 ms |
| Frame time in the level, median (95th percentile) | 16.7 (17.4 / 16.9) ms | 16.7 (32.5 / 16.9) ms |

Kept (the owner's call). About 0.7 s more on the first load, 0.2 s in the level; one of two sculpted runs had a 95th percentile of 32.5 ms.
A network's own time comes on top: 2.2 MB, once. A real phone was not measured.

## 2026-12-25: capes as cloth (#302)

First level on a fresh save, 1280 × 720 at 2×, headed Chrome, dev server; CPU profile over 8 s, everything under `drape` (`rigs/anim.ts`), one
cape in the picture. The bench is the bundled code in Node.

| | Cost of one cape |
| --- | --- |
| Bench: `animate` with and without | 40 to 54 µs against 6 to 10 µs a frame |
| In the level | 0.14 ms of 4.4 ms script a frame |
| In the level, CPU slowed 4× (24 frames a second) | 1.3 ms of 31.7 ms |
| Building a figure, once | about 13 ms (net and body table) |
| Triangles | 188 to 280 more, no draw call |

- Flat number arrays for the threads, no quaternions, four passes for five: 210 µs down to about 120 µs on a busy machine.
- Halving only cape edges over 20 cm (10 cm before) clips no more and adds a third of the triangles.
- A slow frame ran up to four steps of cloth. It is two at the most now; the 4× figure above is from before that.
- Off on the low tier: no net, no triangles, no step. A real phone was not measured.
- Could not be measured: frame times with capes switched on and off in one page. The tab crashed at random, with and without cloth capes; the
  machine's display driver had logged errors that evening.

## 2026-12-25: every ground mark in the previews' one draw

Rings, sweeps, breaths, burning fields and a boss's presence were a mesh each; they are now instances of the attack previews' mesh (`telegraphs.ts`, `stamp`).
First level on a fresh save, 844 × 390, CPU slowed 4×, headed Chrome, dev server, no frame cap; 96 rings and 6 fields in full view, off and on in turn, 140 frames each.

| 4× CPU | Draw calls | In `render()`, median | Frame, median |
| --- | --- | --- | --- |
| No marks (first run, still warming up) | 60 | 13.3 ms | 37.0 ms |
| 102 marks | 61 | 7.8 ms | 24.1 ms |
| No marks | 53 | 7.4 ms | 24.4 ms |
| 102 marks | 55 | 7.7 ms | 24.9 ms |

Kept. Within the noise on this machine's GPU: one or two draws for 102 marks (drawn the old way, a mesh each, they would have been 102).
The old code was not run beside it, and a weak phone's fill rate was not measured.

## 2026-12-26: animations with joints (#306)

The pose alone (`animate`), drawn rigs, Node, best of 30 rounds of 200 frames, the committed code against the new one; µs a body and frame.

| | Walk | Attack | Dying |
| --- | --- | --- | --- |
| Wolf | 10 → 26 | 15 → 17 | 5 → 39 |
| Spider | 8 → 17 | 9 → 14 | 3 → 14 |
| Wyvern | 12 → 19 | 10 → 18 | 3 → 9 |
| Dragon | 21 → 17 | 31 → 24 | 6 → 53 |
| Goblin | 25 → 25 | 17 → 20 | 8 → 70 |
| Archer | 26 → 45 | 43 → 65 | 11 → 67 |

Kept: thirty walking animals cost about 0.5 ms more at the worst. Dying costs most because the lowest points of the skin are looked for (`contact.ts`), for the
two seconds a body lies there. The first level ran at 60 frames a second on desktop. Other jobs ran on the machine meanwhile; no phone was measured.

## 2026-12-26: the town map's picture (#292)

The town drawn once a visit from straight above, a piece the size of the canvas per frame, copied off the canvas (no render target, no read-back). Sunford, desktop
1280×720, real GPU, dev build, picture on and off in turn: **12 and 17 ms, once**,
over 0.55 s before the small map first shows. Frames over 40 ms in the first 5 s of the visit: 1573 and 1009 ms in all without it, 672 and 412 ms with it: they are the
town's own start, not the picture. Kept.

The gold arcs round the goal turned behind the open fullscreen map, whose blurred backdrop was redrawn each time (44 frames a second instead of 60): they stand still
there now, and turn as a layer of their own. Not measured: a throttled CPU (the browser crashed in that arm) and a real phone.

## 2026-12-26: the sculpted towns (#310)

Silverbridge, the square, desktop 1280×720, real GPU, dev build, no frame limit, sculpted and drawn in turn, a new browser each. Median frame:

| CPU | Drawn | Sculpted |
|---|---|---|
| full speed | 3.0, 2.8 ms | 3.1, 3.1 ms |
| slowed four times | 20.0, 21.9, 20.5, 25.3 ms | 24.4, 27.3, 23.7, 21.7, 24.1 ms |

Slowed, that is about 2 ms more on average, with runs of the same arm up to 5 ms apart. From the start of the ground to its end (the wait for the
file is in it): 512–536 ms drawn, 726–786 ms sculpted. Kept, for the look. Triangles of the whole town: 0.97 to 1.13 times the drawn ones.

Tried and taken out: making each part ready only when it is first asked for. The build took as long as before (726–786 against 746–768 ms).
Not measured: draw calls per frame, and a real phone.

## 2026-12-26: triangles in the first level

Reported: 51,000 to 59,000 triangles round the camp, against 25,000 to 35,000 elsewhere. The overlay divided by the wrong number of frames, so the real
count was higher still; it now shows what one frame draws. Triangles a frame, desktop 1280×720, before and after:

| Spot | Before | After |
|---|---|---|
| The camp | 204,000 | 70,000 |
| The ambush | 225,000 | 85,000 |
| Beside the ambush | 261,000 | 122,000 |
| The mule cart | 183,000 | 107,000 |

Scenery is thinned out where nobody can walk, faces that are buried in the ground or in a neighbour are left out. Kept.

## 2026-12-26: the sculpted fight locations (#311)

Triangles and draw calls a frame at a place's heaviest spots, desktop 1280×720, real GPU, dev build:

| Place | Before | After |
|---|---|---|
| Arena | about 750,000 triangles | 46,000 to 54,000 |
| Undercroft | about 150,000 triangles, 200 to 310 calls | 46,000 to 57,000, 90 to 141 calls |
| Assault on the gate | 243 to 369 calls | 65 to 92 calls, 37,000 to 66,000 triangles |
| Outskirts | 122,000 and 81,000 triangles (drawn) | 103,000 to 106,000 and 71,000 |

The other zones draw 32,000 to 72,000 triangles; they have no figure from before at the same spots. What helped was not the new shapes but seeing to it that
only what the camera sees is drawn: seats of the arena one by one, long meshes cut into 12 m tiles, standing towers and gates merged until they break.
The file is 0.35 MB. Not measured: frame times, and a real phone.

## 2026-12-26: loading hiccups (#312)

A brand-new save, the game plays the first level by itself; every frame over 34 ms is written down. Desktop 1280×720, headless Chrome, unminified
production build, no throttling, one run each, same machine but not idle.

| | Before | After |
|---|---|---|
| Frames over 34 ms, first 235 s | 163 (21.7 s in all) | 123 (19.4 s) |
| From the first fights to the results (60 to 200 s) | 38 (3.3 s), longest 411 ms | 22 (1.5 s), longest 191 ms |
| Longest as the opening level appears | 1138 ms | 467 ms |

A run between the two, with the same code but for the last painted fills and the scenery of #311, had 51 such frames in the middle stretch (3.8 s, longest 251 ms):
the number of frames varies a lot from run to run, the longest stall much less.

What did it: work is cut into slices of a few ms between frames (`engine/slicer.ts`), nearest first; shader programs are held by stand-ins for as long
as the page lives, for three drops them with the last material and compiled them again in the fight (`gfx/keepers.ts`); the interface is painted once
unseen (`PaintWarm.vue`). In what is left our own code is nearly idle: it is the browser building its own drawing pipelines. The first results
window still took 676 ms.

The start of the app with and without the scenery file, four runs each in turn: 12.7 and 14.7 s of long frames on average, single runs from 9 to 18 s
(other programs were busy). No cost to be seen. Not measured: a throttled CPU with the final build, and a real phone.

## 2026-12-28: the loading screen's mini-game in real 3D (#314)

Production build, headed Chrome with a graphics chip, phone view (844x390 at 3x), a tap every 0.4 s, the app's own code held back:

| CPU | First picture after the first paint | Script a picture | Share of the time |
|---|---|---|---|
| as it is | 284 ms | 0.3 ms | 0.7 % |
| 4x slowed | 270 ms | 1.5 ms | 5.8 % |
| 6x slowed | 604 ms | 3.1 ms | 14.4 % |

Over a 15 Mbit/s line it starts 0.5 s after the page is asked for. The start screen with and without it (2x slowed, in turn): 9.1 to 14.1 s with (3 runs),
11.5 to 17.4 s without (4 runs). The runs differ by more than the mini-game could cost: no slowdown to be seen, none ruled out below a second or two.
Page: 41.8 KB gzip. Weak devices and those without a graphics chip get no canvas at all; a device whose pictures cost over 7 ms gets half as many, then none.
Not measured: a real phone.

## 2026-12-28: is the sculpted scenery too heavy? (#315)

`18616d2b` (before the sculpts and Guild Enamel) against the working tree, first level, both servers warm, one page drawing at a time, paired rounds in turn, own
processor cores a page. Full tables: `reports/perf-315/index.html`.

| Playing | Triangles | Time a picture (median of six pairs) |
|---|---|---|
| Intel UHD | 126,000 to 222,000, now 61,000 to 116,000 | -17 to +6 % |
| 4x slowed CPU | same | -28 to -19 % |
| Phone 844x390 at 3x, 4x slowed | 131,000 to 233,000, now 65,000 to 132,000 | -27 to +2 % |
| No graphics chip, 1366x768 with the interface | 82,000 to 139,000, now 38,000 to 94,000 | 196 to 219 ms, now 109 to 174 ms |

| Start (production build, to "Click to start") | Before | As found | Before, second run | After the fixes |
|---|---|---|---|---|
| No graphics chip | 16.7 s | 34.5 s | 18.6 s | 25.8 s |
| 4x slowed CPU | 7.1 s | 8.8 s | 9.9 s | 10.7 s |

What stayed in:
- Faces the tilted camera can never see are dropped (`gfx/unseen.ts`): about 150,000 triangles over the whole first level. Instanced plants lose only the faces
  hidden at every turn, about a tenth of a round crown.
- Merging the scenery behind the game takes a share of each frame (15 %, at most 40 ms) instead of a fixed few ms: done after 12.5 s at 4x, before not after 76 s.
- An endless animation of nothing but opacity inside an SVG gets a layer of its own each picture: the mouse hint cost 130 ms without a chip (443, now 312 ms). A
  second property that changes nothing (`stroke-miterlimit`) keeps it in one layer.
- The loading screen stands still until a graphics chip has answered (`lively` on `<html>`), the old look's frames are trimmed once a picture on readable
  canvases, see-through programs come after the start on weak devices. Together 34.5 to about 25.8 s.
- Figures bring their bounding sphere: three.js otherwise bends every vertex by its bones at the first picture, for the drawing order alone (about 0.3 s at 4x).
  Not timed on its own.

Wrong on the way: a comparison with both windows on the same cores said "17 to 37 % slower", another at half size "50 to 170 %". Give each page its own cores.
Still open: 11.6 MB before the first level against 7.3 (`cast.bin` 2.4 MB, painted pictures 0.9 MB). Not measured: a real phone.

### 2026-12-29: #315-1 to #315-5, what waits and what moves

Downloaded on a first visit up to "Click to start" (dev server, pictures, sounds and models): from about 5.6 MB to 2.3 MB.

- `cast.bin` in two files: `first.bin` (0.8 MB) holds the film's and the first level's figures, the other 1.6 MB come 4 s into play (`afterStart.ts`).
- The boss song (0.9 MB) and 85 of the 103 boss sounds (0.9 MB) wait for the same moment; the film's drake keeps his.
- The painted screen edges at quality 60: danger 174 to 55 KB, the other three likewise.

Endless animations without a graphics chip (SwiftShader, 1366x768, median time a picture, one animation running alone):

| Where | All running | All still | What costs it |
|---|---|---|---|
| World map | 184 ms | 26 ms | clouds 189, birds 168, wing beats 166, badge 191, seek arrow 197; marks inside landmarks 17 to 71 each |
| In a level, the 3D scene held | 191 ms | 27 ms | only the breathing danger frame (191); skill glow, Leave button, health bar 17 each |

One moving layer over a large painted sheet has all of it put together anew, whatever its own size. So with `html.no-chip` the map's life and the danger
frame stand still; the small glows stay.

### 2026-12-29: #322, the new attack effects against the old ones

Method: `/vfx-lab`, `window.__vfxlab.measure()`: the same fights for both sets of effects (ten heavy skills and the Elder Dragon, 2 s each at a fixed step, no
bodies). "Draw" is one picture of the effects to its last pixel, 16 drawn in a row.

| Machine | | Work a frame | Draw calls (most) | Triangles (most) | Draw |
|---|---|---|---|---|---|
| This PC, 1280x720 | old | 0.03 ms | 12 | 9,400 | 1.02 ms |
| | new | 0.08 ms | 9 | 11,900 | 0.99 ms |
| No graphics chip (SwiftShader), lowest rung, 640x360, two skills | old | 0.13 ms | 8 | 1,760 | 11.6 ms |
| | new | 0.88 ms | 6 | 1,650 | 13.9 ms |

- This PC's chip is too fast for the draw to show (an empty picture takes 1.01 ms too): not a proof for phones.
- Without a chip the new marks cost about 2 ms more a picture while an effect stands. It was 4: a third of every mark's square is empty corner, now thrown away
  first; the lowest rungs leave out the mark under the caster, the extra rings and flashes, and end the marks a third sooner.
- The 47 solid shapes take 66 ms to build in all. One is made every eighth picture; made on first use, a skill's first cast cost up to 6 ms.
  The largest single one still shows as one long picture (14 ms of work at worst without a chip) in the first seconds.
- **WebGPU: not taken.** three.js' `WebGPURenderer` does not run `ShaderMaterial` / `onBeforeCompile` (its manual says so), and everything this game draws is
  made of them. A second WebGPU canvas over the game would lose the depth (effects behind bodies) and would be missing in Poki's playtest videos.
  The effects keep to WebGL 2 with the effects ladder's rungs instead. Not measured here.
- Open: a real phone.
- The old set was deleted on 2026-12-29 (in git at `834ec6bf`); `measure()` now compares the effects with none.
- The Hydra's gush (`spitFx.ts`, one draw, twelve lumps melted together per pixel), without a chip at 640x360 on the lowest rung, median of 14 pictures with
  and without it: venom +4 ms, fire +11 ms while it flies (0.7 s), +0.3 to 2 ms once it has landed. Nothing measurable with a chip.

Later the same day, fire redrawn after the owner's first change request (`fireNoise.ts`: noise from one 128x128 tile instead of drawn tongues):

- No chip, lowest rung, both skills: 16.9 ms a picture (old effects 10.2 in the same run). The fireball alone 12.8 against 12.7. The fire's code in the shared
  shader costs the other shapes too, about 3 of 23 ms on the judgment hammer.
- What brought it down from 21.2: empty corners thrown away before the noise is read, 4 billows instead of 9 and one ground mark a heavy blow on the lowest rungs.
- With a chip under 1 ms at 1280x720; the runs differ among themselves by more than old and new do.
- `textureLod` instead of `texture2D` made no measurable difference here; kept, since reads that compare neighbours inside a branch may be worked out for all shapes.

**Third round (chains, wave of fire, phoenix, lightning, star, time skills, new models), same method**

| Machine | | Work a frame | Draw calls (most) | Triangles (most) | Draw |
|---|---|---|---|---|---|
| This PC, 1280x720, eight skills | old | 0.04 ms | 20 | 10,000 | 1.07 ms |
| | new | 0.30 ms | 8 | 9,800 | 1.52 ms |
| No graphics chip, lowest rung, 640x360, four skills | old | 0.12 ms | 20 | 9,900 | 13.2 ms |
| | new, one program for all ground marks | 0.75 ms | 7 | 4,550 | 19.6 ms |
| | **new, four programs** | 1.42 ms | 8 | 4,550 | **10.5 ms** |

- **Kept: the ground marks are four programs instead of one with 27 patterns.** SwiftShader appears to run every branch of a shader, taken or not: a cheaper
  branch for the burns alone saved nothing, the split halved it (Stormcall 25 to 13 ms, Inferno Wave 29 to 12, Time Stop 17 to 9). New patterns go into the pen
  they belong to (`penOf`), never all into one.
- The longest single picture (work, not drawing) is 16 ms here and 32 ms without a chip: the models are built one every eighth picture in the first seconds,
  the dearest ones (sun, crown, shield, orrery) take 6 to 8 ms each. Not measured on a real phone.

## Charged blows (2026-12-29)

- What a wedge leaves on the ground is ONE mark of its own program (the fifth pen), not six discs laid over each other: every pixel of the wedge is painted once. On the lowest rungs the broken ground is laid in staggered rows (one look at a cell) instead of a search through nine.
- A blow is one or two rolling walls (960 triangles each, 480 on the lowest rungs), one mark, at most 25 solid things and 160 loose bits (110 on weak devices); a test holds it to that.
- Not measured on a real phone.

## The seven-necked Hydra (2026-12-29)

- One page, 844x390 at 2x, desktop chip, profile of 4 s each: nobody 233 frames, Void Dragon 225, nobody 218, Hydra 242, nobody 242 (all at 60 fps; idle share with the Hydra 10.7 ms a frame, with the dragon 5.9 ms). The Hydra is no dearer than the dragon.
- Its animation alone (vitest, no slowdown): 0.06-0.08 ms a frame for 85 bones, the Void Dragon 0.03-0.06 ms for 34.
- Triangles, all seven necks counted: under 22,600 high poly, under 5,400 low poly, 8,606 drawn. A neck that is not there is drawn at size 0.
- NOT known: a real weak phone. The runs at 4x CPU slowdown were thrown away: the empty scene alone swung between 60 and 240 ms.

## Journeys without waiting: paintings, item pictures, music (#325, 2026-12-29)

Phone view 844x390 at 2x, 9 Mbit/s, 90 ms, 4x CPU slowdown, desktop chip; two runs each way (from the map; from the Goblin King's card).

| | before | after |
|---|---|---|
| Loading screen really visible after the press | 682 / 754 ms | 175 / 143 ms |
| Its painting there | 831 / 867 ms after the screen | in its first picture |
| Item pictures of the place card | came in one by one | all 17 there as it opened |
| New song's reverb | built under the loading screen | 0.4 to 1.4 s after landing, three parts of 35 to 77 ms |

- **Kept: the reverb in three parts.** Handing one whole room to the browser holds the page 64 to 175 ms in one piece; three rooms with delays 45 to 57 ms each. The sound differs by about -43 dB.
- The late loading screen had three causes: a 120 ms cap on waiting for the first picture, a class toggled off the map (770 elements restyled, 278 ms), and the building starting before the fade was visible (`veilSeen`).
- Boss song: asked for 11 s after landing, last of all, nothing else open (`musicLanding.test.ts` holds the order).
- Trap for probes: `timeout N node probe.mjs` kills the browser at N seconds and Playwright reports it as "Page crashed" with 0xc0000005. Compare the time with the limit before looking for a crash in the game.
- NOT known: a real phone.

## Story arc 2 sculpted (#324, 2026-12-29)

- Download: `cast.bin` 1,596 kB to 1,765 kB (+168 kB), fetched after the first level's file, which did not change. The other model packs did not change.
- Triangles, low poly against drawn: Elder Dragon 4,424 / 6,852, cobra 1,312 / 1,712, Frost Giant 1,980 / 1,604, Pit Lord 1,880 / 1,512. Every one within 1.25 times (tested).
- Still one merged mesh each, so the same number of draws. The Centaur Raider is the exception: it now carries a rider on a horse's body, as the Warchief does.
- NOT measured: frame time with a full pack of them, or on a real phone.

## A new player's start on a weak phone (2026-12-30)

Poki playtest of 0.18.0 on a PowerVR GE8322: the old drawn cast, and a picture that stood for 15.6 s after the film was skipped.

- **Poki's server unpacks our gzipped `.bin` files by itself** (and sends them brotli-packed). Unpacking them again failed, so no sculpt was ever shown there. `readPack.ts` looks at the first two bytes.
  A local server that does the same (`gunzip` before sending) shows it at once; the usual preview server does not.
- The 15.6 s were the first level being built behind the black after a skip. The recording films the canvas only, so it looks like a frozen fight.

Imitated: 760x360 at 1.5x, 6x CPU slowdown, desktop chip, one run each (single runs differ by about a second), skip 5 s after the tap.

| | before | after |
|---|---|---|
| From the skip to the level built | 11.6 s | 8.6 s |
| Files asked for from the tap to the level (3x slowdown, counted at the network) | 167 | 38 |
| Longest pause in the film's fight | not measured the same way | 0.14 s |

- **Kept: work under the black screens** (`workAhead`): the cue's hall, the effects' shapes, the first level's figures (2.4 s to 0) and its map (one block of 1 to 2 s). Whoever skips at once gains little of it.
- **Kept: nothing loads in the background from the tap to the first level.**
- **Kept: `quickSphere`.** three reads every coordinate through an accessor; all of a place's meshes were 0.9 s in one block.
- **Kept: `cast.bin` is read in steps of 4 ms a frame** while he plays (it was a block of a quarter of a second).
- The sculpts cost no frames against the drawn cast here (5x slowdown, the same fight).
- Trap: `performance.getEntriesByType('resource')` stops at 250 entries. Count requests at the network.
- NOT known: a real phone.

## Nothing loads before its sign (2026-12-30)

One plan decides what is fetched when (`game/assets/loadPlan.ts`, watched by `use/useLoadAhead.ts`), instead of queues filled as a place begins. The same recorded
journey in both builds (new player, first level, four towns, every townsperson, all six mini-games; 760x360 at 1.5x, 2x CPU slowdown, 9 Mbit/s, one run each,
unminified code). Every file with its moment: `reports/load-order.html`.

| Asked for | before | after |
|---|---|---|
| As the first level begins (12 s) | 243 files, 7.2 MB | 0 |
| From the start screen to the end of the film | 43 files, 408 kB | 20 files, 109 kB |
| All up to the first camp | 464 files, 19.9 MB | 130 files, 11.6 MB |
| The whole journey | 967 files, 29.2 MB | 894 files, 27.5 MB |
| On opening the arm-wrestling game | 5 files, 428 kB | 1 file, 6 kB (a voice) |

- **Kept: `cast.bin` (4.9 MB unpacked) a third of the way through the first level**, not as it begins.
- **Kept: a table or mini-game as the hero comes within 9 m of who offers it**, its paintings with its code. Towns load a little more in all for it (teachers' skill icons).
- **Kept: a boss's sounds within 55 m, the boss song with them** (or half-way through a place that has a boss).
- **Kept: the English text only when a line is missing.** Trap: `t('node..name')` with an empty id counts as missing and fetched it at every start.
- Trap: a relative picture address in a CSS variable is looked up beside the stylesheet. With `--base=./` (Poki) five windows were blank; use `cssUrl` (`assets/pictures.ts`).
- NOT known: frame rate on a real phone in the level's first seconds.

## A new player's start: the first picture's figures, no interface pictures, the level built in the dark (2026-12-30)

New player, 0.18.4 against this build, served as Poki does (`.bin` unpacked), headed Chrome, alternating runs, nothing else running.

| | before | after |
|---|---|---|
| Ready at 1.5 Mbit/s, 80 ms (1030x580, 4 runs each) | 27.8-29.1 s | 20.9-21.0 s |
| Our own files before the start | 117, 3.35 MB | 78, 2.1 MB |
| Film watched 6 s, then skipped, to the first level (phone page, 4x CPU slowdown) | 7.0-8.5 s | 2.5-6.1 s |
| Film skipped at once, to the first level (4x) | 7.1-8.8 s | 6.4-8.1 s |
| The same, no slowdown | 1.8-2.0 s | 0.8 s |

- **Kept: figures in steps** (`firstCast.ts`): film, landing (rat, overseer, two guards), then while he plays the gnomes, the rest of the level, everybody else; sounds and songs after
  them (`figureGate.ts`, at most 6 s / 25 s late). Views are built the nearest first (`ZoneMode.late`); within 13 m of the hero whoever has no sculpt yet is drawn, and changes out of sight.
- **Kept: interface pictures from the start picture on** (`startArt.ts`).
- **Kept: the level built beside the film's scene** under "tap to start" and the hero's sentence, standing still while the film plays (`sceneLook.ts` hands light, haze and ground over at every step).
- Trap: the sentence ran on a clock that counted a long frame as 0.1 s. With work behind it, it took 20 s instead of 6.
- Trap: the map (`generateZone`) was one task of 2.1 s at 4x: `zoneSteps` yields between its stages.
- Not ours: 0.6-0.8 s without a frame as "tap to start" first appears (4x, fresh profile): Chrome's GPU process builds its own pipelines; the page answers meanwhile.
- Trap in measuring: a run at a steady 1 fps had its window hidden by Windows; thrown away.
- NOT known: a real phone.

## Voices in the order they may be spoken (2026-12-30)

A talk used to request up to 120 recordings at once as it began, so the line needed first shared a slow connection with all the others and started late or not at
all. Now: greeting, then every topic's first line, then every second (`DialogRunner.ahead`), three at a time, from 9 m away and asked again with every line.
Six people in Sunford, two topics each, a hasty player, 45 lines (German; 760x360 at 1.5x, one run each, unminified code):

| Connection | | before | after |
|---|---|---|---|
| 1.6 Mbit/s, 300 ms | cut before heard / later than 150 ms | 1 / 1 (worst 236 ms) | 0 / 0 (worst 12 ms) |
| 0.7 Mbit/s, 400 ms | cut before heard / later than 150 ms | 14 / 6 (worst 653 ms) | 3 / 1 (worst 169 ms) |

- **Kept: the words before the wares.** The pictures of a person's windows wait for their first lines: side by side the greeting came 0.8 s late.
- **Kept: the conversation's plates on approach** (`guildHold.ts`): the "leave" topic stood without its frame when the first list opened on a slow line.
- **Kept: a decision's first words as the fight before it begins**: the last camp wakes (requested within 0.3 s; not the boss's plate, the Bandit Chief has none),
  and once more when the place is won, since the fight may have changed the words.
- **Kept: the world map as a retreat is tapped** (21 files within 0.1 s; before: none until the map opened), and as a lost fight's result screen opens.
