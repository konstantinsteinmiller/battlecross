// ─── The loader's figures, step 1 of 2: out of the running game ─────────────
//
//   node tools/loader-figures/export.mjs <dev server's url> <empty folder>
//   python tools/loader-figures/encode.py <that folder>
//
// Opens the character lab, dresses the thinned hero, goblin and treant as the game does and writes each one's triangles and its bones at
// the poses the loading screen's mini-game shows (src/utils/loadingClicker). Do both again when one of the three sculpts changes. Needs a
// real GPU: it runs headed.
import { chromium } from 'playwright-core'
import { writeFileSync, mkdirSync } from 'node:fs'
const [url, out] = process.argv.slice(2); if (!out) throw Error('usage: export.mjs <url> <folder>')
mkdirSync(out, { recursive: true })
const b = await chromium.launch({ channel: 'chrome', headless: false, args: ['--mute-audio', '--window-position=0,0', '--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding'] })
const p = await b.newPage({ viewport: { width: 900, height: 700 } })
p.on('pageerror', e => console.log('ERR', String(e).slice(0, 300)))
await p.goto(new URL('#/lab?c=hero-m', url).href)
for (let i = 0; i < 300 && !(await p.evaluate(() => !!window.__lab?.fine.value.size && !!window.__sculptLab)); i++) await p.waitForTimeout(200)
const plan = { 'hero-m': { idle: [0, .33, .67, 1, 1.33, 1.67], 'attack:0': [.03, .07, .1, .13, .16, .19, .22, .26, .3, .36, .43, .5, .6] }, 'enemy:goblin': { idle: [0, .33, .67, 1, 1.33, 1.67] }, 'enemy:treant': { idle: [0, .33, .67, 1, 1.33, 1.67] } }
for (const [id, anims] of Object.entries(plan)) {
  const r = await p.evaluate(async ({ id, anims }) => {
    window.__sculptLab.paused = true
    const three = (await (await fetch('/src/game/gfx/sculptLab.ts')).text()).match(/"(\/[^"]*deps\/three\.js[^"]*)"/)[1]
    const T = await import(three)
    const m = (f) => import(`/src/game/gfx/${f}.ts`)
    const cat = await m('rigs/labCatalogue'), rigs = await m('rigs/index'), an = await m('rigs/anim'), asm = await m('sculpt/assemble'), fine = await m('sculpt/fine'), glb = await m('sculpt/glb'), gr = await m('ground')
    const low = window.__lowSet ??= await glb.loadFine(glb.lowFile)
    const c = cat.labCharacters().find(x => x.id === id), look = (await m('sculpt/reference')).sculptLook(id)   // (a foe's too: its fists turn with what they hold)
    const enemy = id !== 'hero-m', yaw = enemy ? -(Math.PI / 2 - .55) : Math.PI / 2 - .55
    const res = { meshes: [], frames: {} }
    for (const [aid, times] of Object.entries(anims)) {
      const u = cat.labUnit(c); u.facing = yaw
      const v = rigs.makeRigView(u, look ?? undefined, null)
      const g = low.get(id), bones = v.rig.mesh.skeleton.bones.map(b => b.name)
      const dress = asm.assemble(g, look, bones, { palette: fine.FINE_PALETTE[id], pivots: fine.FINE_PIVOTS[id], cape: false })
      asm.dressRig(v.rig, dress, { line: 'thin' }); v.yaw = yaw
      const scene = new T.Scene(); scene.add(v.rig.root)
      const anim = cat.labAnims(c, v).find(a => a.id === aid)
      if (!anim) throw Error(aid)
      let time = 0, t = 0
      const adv = (dt) => { cat.driveAnim(c, v, u, anim, t); an.animate(v, u, 0, 0, time, dt); v.rig.root.position.y -= gr.groundAt(0, 0) }
      if (aid === 'idle') for (let i = 0; i < 60; i++) { adv(1 / 60); time += 1 / 60 }
      const list = [...times]
      while (list.length) {
        adv(1 / 60)
        if (t >= list[0] - 1e-6) {
          const at = list.shift()
          v.rig.root.updateWorldMatrix(true, true); scene.updateMatrixWorld(true)
          {
            const ms = []
            v.rig.root.traverse(o => { if ((o.isMesh || o.isSkinnedMesh) && o !== v.rig.outline && !o.material?.uniforms?.uThickness) { let on = true; o.traverseAncestors(a => { if (!a.visible) on = false }); if (on && o.visible) ms.push(o) } })
            res.frames[aid] ??= []
            res.frames[aid].push(ms.map(o => {
              if (!o.isSkinnedMesh) return { n: o.name || o.parent?.name, m: [o.matrixWorld.toArray()] }
              o.skeleton.update(); const pre = o.matrixWorld.clone().multiply(o.bindMatrixInverse), q = new T.Matrix4()
              return { n: 'skin', m: o.skeleton.bones.map((_, i) => q.fromArray(o.skeleton.boneMatrices, i * 16).premultiply(pre).multiply(o.bindMatrix).toArray()) }
            }))
            if (!res.meshes.length) res.meshes = ms.map(o => { const G = o.geometry, A = {}; for (const k of Object.keys(G.attributes)) A[k] = { s: G.attributes[k].itemSize, a: Array.from(G.attributes[k].array) }; return { n: o.isSkinnedMesh ? 'skin' : (o.name || o.parent?.name), index: G.index ? Array.from(G.index.array) : null, groups: G.groups, attrs: A, mats: (Array.isArray(o.material) ? o.material : [o.material]).map(x => ({ t: x.type, c: x.color?.getHexString?.() ?? x.uniforms?.uColor?.value?.getHexString?.() })) } })
          }
        }
        t += 1 / 60; time += 1 / 60
      }
      rigs.disposeRigView(v)
    }
    return res
  }, { id, anims })
  const n = id.replace('enemy:', '').replace('hero-m', 'hero')
  writeFileSync(`${out}/${n}.json`, JSON.stringify(r))
  console.log(n, r.meshes.map(x => `${(x.index?.length ?? 0) / 3} triangles`).join())
}
await b.close()
