/**
 * ─── The sculpts' reference: the game's rig, written out for Blender (#300) ───
 *
 *   node tools/sculpt/export-ref.mjs [characterId ...]      (default: hero-m enemy:goblin)
 *
 * Builds each character's DRAWN rig with the game's own code (the same `buildHumanoid` the game runs, loaded through Vite's
 * SSR loader so the `@/` alias and `import.meta.env` work) and writes `art-3d/sculpt/ref/<id>.json`:
 *
 *   bones    every bone: name, parent, its bind position and rotation in rig space, its rest scale
 *   parts    the drawn mesh, split by the bone each vertex rides, with its vertex colours (a ghost to sculpt against)
 *   look     the look it was built from
 *
 * `tools/sculpt/fine.py` reads it inside Blender. Rig space is the space the rig's
 * parts are baked into before the mirror group: +Y up, +Z the figure's front, its "R" bones at +X.
 */
import { createServer } from 'vite'
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..')
const OUT = resolve(ROOT, 'art-3d/sculpt/ref')
const ids = process.argv.slice(2).length ? process.argv.slice(2) : ['hero-m', 'enemy:goblin']

const server = await createServer({
  root: ROOT,
  configFile: false,
  logLevel: 'warn',
  server: { middlewareMode: true, hmr: false, watch: null },
  appType: 'custom',
  optimizeDeps: { noDiscovery: true, include: [] },
  resolve: { alias: { '@': resolve(ROOT, 'src'), 'virtual:asset-overrides': resolve(ROOT, 'tests/stubs/assetOverrides.ts') } },
  define: { APP_VERSION: JSON.stringify('tool'), __PLATFORM_POLICY__: JSON.stringify({}) }
})

try {
  const ref = await server.ssrLoadModule('/src/game/gfx/sculpt/reference.ts')
  mkdirSync(OUT, { recursive: true })
  for (const id of ids) {
    const data = ref.rigReference(id)
    const file = resolve(OUT, `${id.replace(':', '-')}.json`)
    writeFileSync(file, JSON.stringify(data))
    console.log(`${id}: ${data.bones.length} bones, ${data.parts.length} drawn parts, ${data.tris} triangles -> ${file}`)
  }
} finally {
  await server.close()
}
