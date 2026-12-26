#!/usr/bin/env node
/**
 * Pictures of the fight locations on a RUNNING dev server (#311), their scenery and set pieces sculpted (`?sculpt=1`) or drawn (`?sculpt=0`):
 * the hero walks to a few spots of each zone, its enemies put to sleep. Triangles and draw calls of every spot are printed.
 *   node scripts/wild-shots.mjs <url> <out dir> [plains,hollows,...|all|places] [desktop|phone] [1|0] [--spots n] [--eval 'js, m the running place': one more picture 0.9 s after it, at the last spot] [--heavy n: name each spot's n costliest shapes]
 */
import { mkdirSync, mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { chromium } from 'playwright-core'
const args = process.argv.slice(2)
const opt = (n, d) => { const i = args.indexOf(`--${n}`); return i < 0 ? d : args.splice(i, 2)[1] }
const SPOTS = +opt('spots', 3)
const PLACES = ['siege', 'assault', 'undercroft', 'arena']
const EVAL = opt('eval', '')
const HEAVY = +opt('heavy', 0)
const [URL, OUT, zones = 'all', name = 'desktop', arm = '1'] = args
const ALL = ['plains', 'hollows', 'woods', 'outskirts', 'crags', 'mines', 'tundra', 'temple', 'citadel', 'peak', 'fortress', 'rift']
mkdirSync(OUT, { recursive: true })
const view = { desktop: { w: 1280, h: 720, s: 1, mobile: false }, phone: { w: 390, h: 844, s: 3, mobile: true } }[name]
const ctx = await chromium.launchPersistentContext(mkdtempSync(join(tmpdir(), 'bc-wild-')), {
  channel: 'chrome', headless: true, viewport: { width: view.w, height: view.h }, deviceScaleFactor: view.s, isMobile: view.mobile, hasTouch: view.mobile, locale: 'en',
  args: ['--mute-audio', '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist']
})
const errors = []
try {
  await ctx.routeWebSocket(/.*/, () => {})
  await ctx.addInitScript(() => { delete window.AudioContext; delete window.webkitAudioContext })
  const page = ctx.pages()[0] ?? await ctx.newPage()
  page.on('pageerror', e => errors.push(String(e.stack ?? e).slice(0, 300)))
  const until = async (fn, arg, ms = 90000) => { const t = Date.now(); while (Date.now() - t < ms) { if (await page.evaluate(fn, arg).catch(() => false)) return; await page.waitForTimeout(200) } throw new Error(`timeout ${arg}`) }
  const url = `${URL}?sculpt=${arm}`
  await page.goto(url, { waitUntil: 'load', timeout: 90000 })
  await until(() => !!(window.__game && window.__game.app.mode && window.__game.hud.phase !== 'boot'))
  // Past the film and the first level, as a hero who has been everywhere.
  await page.evaluate(async ({ all, one }) => {
    const p = await import('/src/game/state/profile.ts'), w = p.profile.world
    for (const n of [...all.filter(q => (q !== 'fortress' || one === 'rift') && q !== 'rift'), 'sunford', 'oakhaven', 'silverbridge', 'ironhold', 'bastion']) p.clearNode(n)
    for (const f of ['undercroftDone', 'kingAnswered', 'arenaOpen', 'maraWoods', 'hollowsSiege', 'woodsChase', ...(one === 'rift' ? ['hydraKey', 'throneDone'] : [])]) if (!w.flags.includes(f)) w.flags.push(f)
    w.at = 'sunford'; p.markTip((await import('/src/game/data/kingCall.ts')).KING_CALL_TIP)
    p.saveProfile(); (await import('/src/use/useGameState.ts')).flushPersist()
  }, { all: ALL, one: process.argv[4] ?? '' })
  await page.waitForTimeout(400)
  await page.goto(url, { waitUntil: 'load' })
  await until(() => !!window.__game?.zone?.()?.setup && window.__game.hud.phase !== 'boot')
  for (const z of zones === 'all' ? ALL : zones === 'places' ? PLACES : zones.split(',')) {
    const place = PLACES.includes(z)
    await until(() => !document.querySelector('.never') && window.__game.flow && !window.__game.flow.loading)
    await page.evaluate(async (z) => {
      const f = await import('/src/game/flow.ts'), { flow } = f, { profile } = await import('/src/game/state/profile.ts'); flow.talk = null; flow.modal = ''
      if (z === 'siege') { void f.startEncounter({ kind: 'fight', zone: 'outskirts', level: 40, seed: 5, packs: [['siegeLord']], siege: { tier: 'normal', story: false, rotation: 0 } }); return }
      if (z === 'undercroft') { profile.world.flags = profile.world.flags.filter(q => q !== 'undercroftDone'); void f.startUndercroft(); return }
      if (z === 'assault') profile.world.flags = profile.world.flags.filter(q => !['hollowsSiege', 'arenaOpen'].includes(q))
      void window.__game.travel({ assault: 'hollows', arena: 'arena' }[z] ?? z)
    }, z)
    if (place) await until(z => { const m = window.__game.zone(), t = m?.setup; return !!m?.terrain && !window.__game.flow.loading && (z === 'siege' ? !!t.siege : z === 'assault' ? !!m.sim.assault : z === 'undercroft' ? !!m.sim.under : t.kind === 'arena' && !t.siege) }, z)
    else await until(z => { const m = window.__game.zone(); return m?.setup?.zone === z && m.setup.kind === 'zone' && !!m.terrain }, z)
    await page.waitForTimeout(2500)
    const spots = await page.evaluate(({ n, place }) => {
      const m = window.__game.zone(), p = m.plan, h = m.sim.hero.unit
      for (const u of m.sim.units) if (u !== h && u.rank !== 'hero') { u.x = u.px = -400; u.z = u.pz = -400 }
      h.hpMax = 1e6; h.hp = 1e6
      // Where most of its set pieces stand, each spot far from the last.
      const d = (p.dressing ?? []).filter(q => !['mist', 'claws', 'scar'].includes(q.kind)), out = []
      const near = (x, z, r) => new Set(d.filter(q => Math.hypot(q.x - x, q.z - z) < r).map(q => q.kind)).size
      const C = 1.5, free = (x, z) => !p.solid[Math.floor(z / C) * p.w + Math.floor(x / C)]
      const all = []
      for (let j = 2; j < p.h - 2; j++) for (let i = 2; i < p.w - 2; i++) { const x = (i + 0.5) * C, z = (j + 0.5) * C; if (free(x, z)) all.push([near(x, z, 9), x, z]) }
      // A place built for one fight: spots from one end to the other, in the middle of the way.
      if (place) { for (let k = 0; k < n; k++) { const z = p.h * C * (0.1 + 0.8 * k / Math.max(1, n - 1)); const q = all.slice().sort((a, b) => Math.hypot((a[1] - p.w * C / 2) * 0.6, a[2] - z) - Math.hypot((b[1] - p.w * C / 2) * 0.6, b[2] - z))[0]; out.push([q[1], q[2]]) } return out }
      all.sort((a, b) => b[0] - a[0])
      for (const [, x, z] of all) { if (out.every(o => Math.hypot(o[0] - x, o[1] - z) > 22)) out.push([x, z]); if (out.length >= n) break }
      return out
    }, { n: SPOTS, place })
    for (const [i, [x, zz]] of spots.entries()) {
      const info = await page.evaluate(async ([x, z]) => {
        const m = window.__game.zone(), h = m.sim.hero.unit; h.x = h.px = x; h.z = h.pz = z; m.cam.snap(); await new Promise(r => setTimeout(r, 900))
        const { flow } = await import('/src/game/flow.ts'); flow.talk = null; flow.modal = null
        const p = (await import('/src/game/engine/perfReport.ts')).perfSnapshot(); return { tris: p.tris, calls: p.calls }
      }, [x, zz])
      await page.addStyleTag({ content: '.hud, .coach-layer, .game-hud { visibility: hidden !important }' }).catch(() => {})
      await page.screenshot({ path: join(OUT, `${z}-${i}${arm === '1' ? '' : '-drawn'}.png`) })
      console.log(z, i, JSON.stringify(info))
      if (HEAVY) console.log((await page.evaluate((n) => {
        const m = window.__game.zone(), out = {}
        m.scene.traverse(o => {
          if (!o.isMesh) return
          for (let p = o; p; p = p.parent) if (!p.visible) return
          const g = o.geometry, each = (Math.min(g.drawRange.count, g.index?.count ?? g.attributes.position.count)) / 3, c = o.isInstancedMesh ? o.count : 1
          const k = `${o.name || o.parent?.name || o.type}/${each}${o.frustumCulled || o.userData.stillCull ? "" : " never culled"}`, e = out[k] ??= { tris: 0, count: 0 }
          e.tris += each * c; e.count += c
        })
        return Object.entries(out).sort((a, b) => b[1].tris - a[1].tris).slice(0, n).map(([k, e]) => `   ${k} x${e.count} = ${Math.round(e.tris)}`)
      }, HEAVY)).join('\n'))
    }
    if (EVAL) { await page.evaluate((js) => { new Function('m', js)(window.__game.zone()) }, EVAL); await page.waitForTimeout(900); await page.screenshot({ path: join(OUT, `${z}-after.png`) }) }
  }
} catch (e) { console.log('failed', String(e).slice(0, 300)) } finally { console.log(errors.length ? `errors ${JSON.stringify([...new Set(errors)])}` : 'no errors'); await ctx.close().catch(() => {}) }
process.exit(0)
