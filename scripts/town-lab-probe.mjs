// Pictures of the town lab (#310): node scripts/town-lab-probe.mjs <dev url> <out.png> <ids, comma separated, or all> [--kinds drawn,low,high] [--cols 2] [--turn deg] [--pitch deg] [--size 1600x1000]
import { chromium } from 'playwright-core'
const args = process.argv.slice(2)
const flag = (n, d) => { const i = args.indexOf(n); if (i < 0) return d; const v = args[i + 1]; args.splice(i, 2); return v }
const kinds = flag('--kinds', 'drawn,low,high').split(','), cols = +flag('--cols', 1), turn = +flag('--turn', 0), pitch = +flag('--pitch', 35)
const [w, h] = flag('--size', '1600x1000').split('x').map(Number)
const [url, out, ids = 'all'] = args
const b = await chromium.launch({ channel: 'chrome', headless: false, args: ['--mute-audio', '--window-position=-2400,-2400', '--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding', '--disable-features=CalculateNativeWinOcclusion'] })
try {
  const p = await b.newPage({ viewport: { width: w + 220, height: h + 60 } })
  p.on('pageerror', e => console.log('error', String(e).slice(0, 300)))
  await p.goto(`${url}#/town-lab`)
  for (let i = 0; i < 200 && !(await p.evaluate(() => !!window.__townLab)); i++) await p.waitForTimeout(200)
  const list = await p.evaluate(({ ids, kinds, cols, turn, pitch }) => {
    const L = window.__townLab, a = ids === 'all' ? L.items.map(i => i.id) : ids.split(',').flatMap(q => q.endsWith('*') ? L.items.filter(i => i.id.startsWith(q.slice(0, -1))).map(i => i.id) : [q])
    L.show(a, kinds, cols); L.turn(turn * Math.PI / 180); L.pitch(pitch)
    return a.map(i => `${i} ${['drawn', 'low', 'high'].map(k => L.tris(i, k)).join('/')}`)
  }, { ids, kinds, cols, turn, pitch })
  await p.waitForTimeout(500)
  await p.locator('.tlab__stage').screenshot({ path: out })
  console.log(list.join('\n'))
} finally { await b.close() }
