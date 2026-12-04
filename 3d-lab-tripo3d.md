# 3D lab and Tripo3D models: the experiment, and how to continue it

Roadmap #264 (art style), #265 (first Tripo3D models), #266 (the 3D lab), #267 (the lean, part-based models, measured).
Started 2026-12-01; the measurements are from 2026-12-04. Everything here is dev-only: no Tripo model ships, and nothing
under `art-3d/` is in a build.

**The question:** can Tripo3D models replace the game's procedural rigs without making the game slower on weak phones,
Chromebooks and laptops, and how big would the build get?

**The answer so far** (stand-ins, not yet real Tripo files):
- As Tripo generates them (about 19k triangles, a 2K texture each), no: **5.2× today's frame** on a weak GPU and about
  220 MB of texture memory for ten looks.
- As **lean, part-based models** (3,500 triangles per assembled character, merged into one mesh before the first frame, one
  shared 512 px GPU-compressed texture), yes for players with a good GPU: **about 1.45× today's frame** on the weak-GPU
  stand-in, **no extra main-thread cost**, 0.17 MB of texture memory, about **7 MB** added to the build for the whole cast.
- The procedural rigs stay for the low quality tier and for weak devices.

The next step is #267: make the parts for 5 characters in Tripo, export them, assemble and merge them, and repeat the
20-character probe with the real files (see [Next: #267](#next-267)).

---

## 1. What exists

| Piece | Where | What it does |
| --- | --- | --- |
| The 3D lab page | `/#/3d-lab` (dev server only), `src/views/ThreeLab.vue` | Every character (224: 2 heroes, 126 people, 59 enemies, 25 bosses, 12 minions), every animation it has, played by the game's own animator. Speeds 0.1–2×, pause and single-frame step, the game's camera or a free orbit, any held weapon. URL state: `#/3d-lab?c=<character id>&a=<animation id>` |
| Its scene | `src/game/gfx/lab3d.ts` | Renderer at the device pixel ratio, grass, grid, swing trails, a fixed 1/60 s step. Scriptable as `window.__lab3d` |
| The catalogue | `src/game/gfx/rigs/labCatalogue.ts` | Lists the characters (`labCharacters`) and each one's animations (`labAnims`: moves, attacks, casts, reactions, town loops), and drives one (`driveAnim`) |
| Tripo models in the lab | `art-3d/tripo/<character>--<label>.glb` | Any GLB named like this shows up beside that character's rig: as delivered (lit) or in the game's cel shader with the ink outline. `<character>` is the lab id with `:` as `-`: `hero-m`, `hero-f`, `look-sfShadow` (Nettle Quickhand), `enemy-goblin`. `<label>` names the version, e.g. `h35`, `h25`, `h35-3k6` |
| The crowd probe | `src/game/gfx/labCrowd.ts`, `__lab3d.crowd(n, mode)`, `__lab3d.stats()` | Twenty characters under the game's camera, as today's rigs or as model stand-ins of a budget (below) |
| The probe runner | `scripts/crowd-probe.mjs` | Runs the crowd in headed Chrome, interleaved, in three settings, and prints medians |
| Tripo inputs | `art-3d/tripo/inputs/` | The front views fed to Tripo: `hero-m.png` (cut from the #264 toon sheet), `hero-f.png`, `nettle.png` |
| Painting more inputs | `tools/art-desk/tripo-265.mjs` | Paints single front views (toon chibi, A-pose, empty hands, plain ground) on the Art Desk's Gemini window |
| Driving Tripo Studio | `tools/tripo/drive.mjs`, `tools/tripo/steps/*.mjs` | Attaches to the logged-in Tripo window over CDP and runs one step (upload a picture, generate and wait) |
| Tests | `tests/ui/labCatalogue.test.ts`, `tests/ui/labCrowd.test.ts`, `tests/game/rigDispose.test.ts` | Every animation of every character plays; the stand-ins keep the rig's shape and bones; parts merge back exactly; a removed rig frees its GPU memory |
| Results | `PERF-LEDGER.md`, sections "2026-12-04: Tripo3D models in a fight" | The full tables |

The style: **cel-shaded toon chibi** (#264, `reports/hero-art-styles-264.html`): about 2.5 heads tall, flat two-tone cel
shading, a dark purple-grey ink outline, no texture detail.

---

## 2. Re-running the lab and the probe

1. Start a dev server of THIS game on a free port and check it is ours (another game's stale server answers too):
   `npx vite --port 5893 --strictPort --host 127.0.0.1`, then the page title must be `Battlecross`.
   Restart it after editing `src/`: hot updates can leave duplicate modules behind.
2. Open `http://127.0.0.1:5893/#/3d-lab`.
3. The crowd by hand, in the browser console:
   ```js
   await __lab3d.crowd(20, 'm3500')   // modes below; 0 ends it
   __lab3d.stats()                    // frame times since the last call, draw calls, triangles, texture MB, merge ms
   ```
4. The measured run (headed Chrome on a fresh profile, muted; about 2 minutes per setting):
   ```sh
   node "$HOME/.claude/skills/worker-budget/budget.mjs" run -- node scripts/crowd-probe.mjs
   MODES=rig,dense,lean SETTINGS=gpu-cpu4x,swiftshader REPS=3 SECS=6 node scripts/crowd-probe.mjs
   LEAK=1 node scripts/crowd-probe.mjs    # textures and geometries must come back to the start after the crowd is gone
   ```
   `OUT=<dir>` sets where results.json and the screenshots go, `PORT` the server's port.
5. Blur-probe every screenshot (`render-sharpness-guard`), then stop the server by its PID. On this machine `netstat`
   prints German: the listening state reads `ABHÖREN`, not `LISTENING`.

### The crowd's modes

The stand-ins are the game's own rigs with each triangle cut into smaller ones up to the budget: the shape and the bones stay
exactly the rig's, so the animator drives them unchanged. They are painted with a noise texture of the model's size, so the
texture upload, its memory and its sampling cost what a painted one would. The outline hull draws the same finer mesh, as it
would a model's. Twenty characters: ten looks (people and humanoid foes), each twice, half walking and half swinging.

| Mode | Triangles per body | Texture | Parts |
| --- | --- | --- | --- |
| `rig` | today's (about 1.7k on average in this crowd; hero 2.6k) | none (vertex colours) | one mesh |
| `dense` | 19,136 (Tripo H3.5 as generated) | 2K RGBA per look | one mesh |
| `lean` | 4,500 | one shared 1K RGBA | one mesh |
| `m3500`, `m3000`, `m2500` | 3,500 / 3,000 / 2,500 | one shared 512 px, GPU-compressed (BC1 on desktop GPUs, ETC2 on phones and SwiftShader: 4 bits a texel, 0.17 MB with mips) | 7 parts (body, head, gloves, boots, cape, weapon, off hand), merged into one mesh before the first frame; the merge is timed |
| `parts3000` | 3,000 | as above | the same 7 parts left as 7 meshes (what merging saves) |

A stand-in can only add triangles: a rig already over a budget (the hero's body is 2,590) keeps its own count. The probe
reports the triangles actually drawn.

### The three settings

- **`swiftshader`**: Chrome renders in software. Frame time is roughly proportional to triangles and fragments, which makes
  it the stand-in for a weak GPU (the same method as the rest of `PERF-LEDGER.md`). A phone's GPU is cheaper per vertex than
  this, so triangle costs read as an upper bound.
- **`gpu-cpu4x`**: the real GPU, CPU throttled 4×: the main thread's cost (animating, draw calls).
- **`gpu`**: the real GPU, no frame cap. On this laptop (RTX 4090) every variant runs above 700 fps, so it says nothing about
  weak devices; use it only for screenshots.

Real phone numbers come from Poki playtests, not from a hand-held phone.

---

## 3. Results (2026-12-04)

Canvas 1324×934, 3 interleaved reps of 6 s each, medians.

| 20 characters | Triangles drawn | Draw calls | SwiftShader frame p50 | vs today | Real GPU, CPU 4×: main thread | Texture memory |
| --- | --- | --- | --- | --- | --- | --- |
| today's rigs | 61–73k | 63 | 82–87 ms | 1× | 6.5–12 ms (noisy) | 0 |
| `dense`: as Tripo generates | 765k | 63 | 453 ms | **5.2×** | no difference | ~220 MB for 10 looks |
| `lean`: 4,500 + 1K | 180k | 63 | 180 ms | 2.1× | no difference | 5.6 MB |
| `m3500` merged | 140k | 43 | 120 ms | **1.45×** | 5.6 ms | 0.17 MB |
| `m3000` merged | 120k | 43 | 122 ms | 1.5× | 5.9 ms | 0.17 MB |
| `m2500` merged | 100k | 43 | 114 ms | 1.4× | 7.0 ms | 0.17 MB |
| `parts3000` unmerged | 120k | 283 | 128 ms | 1.55× | **10.2 ms (+70 %)** | 0.17 MB |

What it means:
- **The GPU pays for triangles and textures, the CPU for draw calls.** Skinning runs on the GPU and the bones are the same,
  so triangle counts never showed on the main thread.
- **3,500, 3,000 and 2,500 are within each other's noise** on the weak-GPU stand-in: at that size the shading and the
  texture read weigh as much as the triangles. 3,500 is the budget for players with a good GPU (owner's call, 2026-12-04;
  the owner's own retopology of the male hero to 3.6k looked good enough).
- **Texture memory is the real danger of models as generated**: ten 2K looks are about 220 MB, enough to crash a tab on a
  3–4 GB phone. One shared 512 px compressed texture is 0.17 MB.
- **Merging is required**: unmerged parts cost +4.3 ms of main thread per frame at CPU 4× for twenty characters. Merged, a
  model draws in 2 calls (body and outline), fewer than today's rig (about 3: its glow part is its own draw).
- **The merge** costs 3–4 ms per character at CPU 4× (0.6–1.2 ms unthrottled): do it behind the loader or when gear
  changes, once per look (copies share the result), never on a spawn mid-fight.
- Today's characters average about 1.7k triangles per body, so even 2,500 is about +40 % triangles.

### Build size (estimate, to be measured on the real files)

Assumptions: geometry quantized and meshopt-compressed at about 12 bytes per triangle (about 37 uncompressed); textures 512 px
KTX2 ETC1S at about 30 KB each; the lean kit for the whole cast is about 78 full models (8 hero bodies: 2 genders × 4
outfits, about 70 enemies and bosses with variants sharing a model), about 58 smaller parts (28 gear pieces: 7 head, 3 gloves,
3 boots, 1 cape, 9 main weapons, 5 off hands; about 30 NPC heads and hair, about 800 triangles each) and about 80 textures;
the KTX2 transcoder and the loaders about 0.6 MB.

| | 3.5k | 3k | 2.5k |
| --- | --- | --- | --- |
| Model geometry | 3.3 MB | 2.8 MB | 2.3 MB |
| Gear and head parts | 0.6 MB | 0.6 MB | 0.6 MB |
| 80 textures at 512 px | 2.5 MB | 2.5 MB | 2.5 MB |
| Decoders and loaders | 0.6 MB | 0.6 MB | 0.6 MB |
| **Added to the build** | **≈ 7 MB** | **≈ 6.5 MB** | **≈ 6 MB** |

For scale: today's build is about 107 MB unpacked (79 MB of it audio); the Poki zip is 77 MB. Without mesh compression
the geometry roughly triples. Models should load per zone, like the painted art, not before the first frame.

### Fixed on the way

- A removed rig never freed its skeletons' bone textures (two per character, two more for a rider) — every foe killed,
  every zone left. `disposeRigView` (`gfx/rigs/index.ts`) now frees materials and skeletons wherever a rig view is dropped
  (zone mode, the hero turntable, the rig bench, the lab). Test: `tests/game/rigDispose.test.ts`.
- The cel material (`makeCel`, `gfx/cel.ts`) passed its texture through `UniformsUtils.merge`, which clones textures, so
  disposing a texture freed nothing on the GPU. The uniform now holds the texture itself.

---

## 4. Tripo3D Studio: what we learned

The account is the owner's; the window is a headed Chrome on its own profile
(`%LOCALAPPDATA%\bc-browser-profiles\battlecross-tripo`, CDP port 9477), logged in by the owner at studio.tripo3d.ai
(German UI). Never use the MCP browser for it. Ask before spending credits; the owner authorised the #265 generations.

**Generating** (3D-Workspace → Modell → HD-Modell → the image tab, "Hochladen": JPG/PNG/WEBP up to 20 MB):
- One full figure per image, front view, A-pose, empty hands, plain light ground. A sheet with two views comes back as two
  figures.
- AI models and prices (credits, December 2026, Black Friday): H3.5 Vorschau 70 (140 normally), H3.1 55, H3.0 40,
  H2.5 Legacy 40 — all with Ultra mesh quality on.
- **Geometrie und Textur settings that cut the price**: Ultra Mesh-Qualität OFF, Texturqualität 2K, Beleuchtung entfernen
  ON (unlit albedo, which is what a cel shader wants), PBR OFF, Polygonanzahl 20000 (the minimum). With these, **H3.5 costs
  40** (110 normally) and **H2.5 25**. Studio remembers the settings.
- A generation takes about 1 minute. The male hero with H3.5 came out at 19,136 triangles / 12,126 vertices, faithful to
  the picture (face, hair, cape, buckle).
- Privacy (Datenschutz) defaults to **Öffentlich** (public).
- Side tools: Segmentieren, Retopologie (the owner retopologised the male hero to 3.6k), Smart UV, Textur, Rig, Animieren.
  Their credit prices were not read yet. The API's list prices: auto-rig 25, retarget 10 per animation.

**Exporting is subscriber-only**, for every model including H2.5 Legacy: the Export button (GLB, texture 2K, size) carries a
crown and opens an upgrade wall; the Assets page's tile menu has no download; "Senden an" sends to Blender through Tripo's DCC
Bridge add-on. Do not pull a GLB from the viewer's network traffic: that would get round their paywall.

**Plans** (seen 2026-12-03): Free 200 credits a month; Pro €8 the first month then €18 a month, 3,000 credits (6k and 12k
tiers too); Max €18 the first month then €81 a month, 25,000 credits. Yearly billing: Pro about €9 a month (€108 a year), Max
€33 a month (€388.80 a year). Credits are shared between Studio and MCP.

**Spent so far**: 65 credits (male hero, H3.5 40 + H2.5 25); 395 left on the free plan at the time.

**Driving it from a script**: `node tools/tripo/drive.mjs tools/tripo/steps/upload.mjs` (with `IMG=`), then
`tools/tripo/steps/generate.mjs` (with `SHOT=`). The model picker and the settings panel are best set by hand; clicks by
screen position break with the layout. The viewport ran at device pixel ratio 1.5, so a screenshot's pixels ÷ 1.5 are the
page's coordinates.

---

## 5. Next: #267

<a id="next-267"></a>The whole run, as written in `roadmap.md` #267 (defaults in `outstanding-decisions.md`):

1. **Parts for 5 characters** (the male hero, the female hero, Nettle Quickhand, a goblin, a bandit): 5 heads, 5 equipment
   pieces (one each: the hero's sword, the heroine's helm, Nettle's dagger, the goblin's club, the bandit's hood or bow) and
   the rest of the body ONCE, shared by all five (torso, arms with hands, legs with feet), coloured per character by a tint
   per region in code. Each part painted first as a single front view (Art Desk, toon chibi), then made in Tripo (H3.5,
   the settings above) and retopologised to its share of **3,500 triangles**: head ~1,200, torso ~900, arms and hands ~600,
   legs and feet ~500, the equipment piece ~300. About 13 parts, about 520 credits plus retopology.
2. **Export** every part as GLB into `art-3d/tripo/parts/`, packed (quantized, meshopt; textures 512 px KTX2 ETC1S, one per
   kit where possible). Record every file's size.
3. **Fit and bind**: place each part on its socket of the game's skeleton (neck, shoulders, hips, hand) and skin it to the
   game's own 26–33 bones, so every existing animation plays unchanged. Check every animation of the 5 assembled characters
   in `/3d-lab` beside their rigs: no gap at a seam, no stretched limb, the outline hull right.
4. **Merge once before the first frame**: shared body + head + equipment into one mesh. Swap one character's equipment in
   the lab and time the re-merge.
5. **Probe**: the 5 in the lab, then the 20-character crowd (the 5, 4 copies each) as merged parts, unmerged parts and
   today's rigs, with `scripts/crowd-probe.mjs` (a new mode for the real parts is needed in `labCrowd.ts`), into
   `PERF-LEDGER.md`. Pass: SwiftShader frame at most about 1.5× the rigs, main thread no worse than the rigs plus noise,
   about 1 MB of texture memory for the kit, sharp screenshots, real file sizes against the estimate above.

Still to build for it: the lab reads only `art-3d/tripo/*.glb` today (whole models); assembling characters from
`art-3d/tripo/parts/`, the socket fitting, the skinning to the game's skeleton and the packing step are new.

Open: the female hero and Nettle as whole models (#265) wait on the subscription; the male hero's H3.5 and H2.5 models and
the 3.6k retopology are in the owner's Tripo assets, not yet exported.
