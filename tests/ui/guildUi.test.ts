// @vitest-environment node
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { compile } from 'sass'
import sharp from 'sharp'
import { afterEach, describe, expect, it, vi } from 'vitest'

// ─── The Guild Enamel interface (roadmap #307) ───────────────────────────────
// Behind a flag that must switch all of it off; made of painted parts that must all be there; and every word on them must read.

const root = resolve(__dirname, '../..')
const css = resolve(root, 'src/assets/css/guild')
const parts = resolve(root, 'src/assets/guild')
const out = compile(resolve(css, 'index.sass')).css

describe('the flag (VITE_APP_GUILD_ENAMEL_UI)', () => {
  afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); vi.resetModules() })
  const look = async (flag: string, search = ''): Promise<boolean> => {
    vi.resetModules()
    vi.stubEnv('VITE_APP_GUILD_ENAMEL_UI', flag)
    vi.stubGlobal('location', { search })
    return (await import('@/use/guildUi')).GUILD_UI
  }

  it('only "true" turns it on; on a dev server the address wins', async () => {
    expect(await look('true')).toBe(true)
    for (const off of ['false', '', '1']) expect(await look(off), off).toBe(false)
    expect(await look('true', '?ui=old')).toBe(false)
    expect(await look('false', '?ui=new')).toBe(true)
  })

  it('every rule of it waits for the class on the page', () => {
    const rules = out.replace(/\/\*[\s\S]*?\*\//g, '').replace(/@keyframes [^{]+\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g, '')
    for (const [, sel] of rules.matchAll(/(?:^|[{}])\s*([^{}@]+)\{/g)) for (const s of sel!.split(/,(?![^(]*\))/)) expect(s.trim()).toMatch(/^:root\.guild/)
    const splash = readFileSync(resolve(css, 'splash.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')
    for (const l of splash.split('\n').filter(x => x.includes('{'))) expect(l.trim()).toMatch(/^html\.guild /)
  })
})

describe('the painted parts', () => {
  const used = new Set([...out.matchAll(/assets\/guild\/([\w-]+)\.webp/g)].map(m => m[1]!))

  it('every part the stylesheet names is painted, and none lies about unused', () => {
    expect(used.size).toBeGreaterThan(30)
    for (const n of used) expect(existsSync(resolve(parts, `${n}.webp`)), n).toBe(true)
    expect(readdirSync(parts).map(f => f.replace('.webp', '')).filter(n => !used.has(n))).toEqual([])
  })

  it('every status, emblem, skill and item on the painter\'s list is there, and stands clear in its square', async () => {
    const names = (JSON.parse(readFileSync(resolve(root, 'tools/guild-ui/icons.json'), 'utf8')) as string[][]).flat()
    expect(new Set(names).size).toBe(names.length)
    const bad: string[] = []
    const look = async (n: string): Promise<void> => {
      const file = resolve(root, `public/images/guild/${n}.webp`)
      if (!existsSync(file)) { bad.push(`${n}: missing`); return }
      const { data, info } = await sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
      let rim = 0, full = 0
      for (let y = 0; y < info.height; y++) for (let x = 0; x < info.width; x++) if (data[(y * info.width + x) * 4 + 3]! > 128) { full++; if (!x || !y || x === info.width - 1 || y === info.height - 1) rim++ }
      if (info.width !== 192 || info.height !== 192 || rim || full < 192 * 192 * 0.06) bad.push(`${n}: ${info.width}x${info.height}, ${rim} on the rim, ${full} painted`)
    }
    for (let i = 0; i < names.length; i += 32) await Promise.all(names.slice(i, i + 32).map(look))
    expect(bad).toEqual([])
  }, 60_000)

  it('the corners that are kept are smaller than the part they are cut from', async () => {
    const seen = new Set<string>()
    for (const m of out.matchAll(/border-image-slice: ([\d. ]+?)(?: fill)?;\s*border-image-source: url\("@\/assets\/guild\/([\w-]+)\.webp"\)/g)) {
      const [t, r = t, b = t, l = r] = m[1]!.trim().split(' ').map(Number)
      const { width, height } = await sharp(resolve(parts, `${m[2]}.webp`)).metadata()
      expect(t! + b!, `${m[2]} height`).toBeLessThan(height!)
      expect(l! + r!, `${m[2]} width`).toBeLessThan(width!)
      seen.add(m[2]!)
    }
    expect(seen.size).toBeGreaterThan(10)
  })

  // Cream words have a dark outline as well; the plate alone must already do it.
  const lin = (c: number): number => (c / 255 <= 0.04045 ? c / 255 / 12.92 : ((c / 255 + 0.055) / 1.055) ** 2.4)
  const lum = ([r, g, b]: readonly number[]): number => 0.2126 * lin(r!) + 0.7152 * lin(g!) + 0.0722 * lin(b!)
  const contrast = (a: number, b: number): number => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
  const CREAM = lum([0xfd, 0xf4, 0xde])
  const INK = lum([0x2a, 0x1a, 0x10])
  const middle = async (name: string): Promise<number> => {
    const img = sharp(resolve(parts, `${name}.webp`))
    const { width, height } = await img.metadata()
    const { channels } = await img.clone().extract({ left: Math.round(width! * 0.3), top: Math.round(height! * 0.3), width: Math.round(width! * 0.4), height: Math.round(height! * 0.4) }).stats()
    return lum(channels.slice(0, 3).map(c => c.mean))
  }

  it('cream words on the dark plates, ink on gold and ivory: 4.5 to 1 and better', async () => {
    for (const n of ['btn-navy', 'btn-blue', 'btn-red', 'btn-purple', 'btn-green', 'btn-orange', 'sq-navy', 'sq-blue', 'sq-purple', 'sq-red', 'sq-green', 'sq-orange', 'sq-off', 'medal', 'medal-blue', 'medal-green', 'medal-off', 'medal-orange', 'medal-purple', 'medal-red', 'shield-red', 'shield-green', 'shield-purple', 'panel', 'tip', 'title-red', 'title-blue', 'level', 'shield', 'select']) {
      expect(contrast(await middle(n), CREAM), n).toBeGreaterThanOrEqual(4.5)
    }
    for (const n of ['btn-gold', 'sq-gold', 'card', 'row', 'tab-on', 'medal-gold']) expect(contrast(await middle(n), INK), n).toBeGreaterThanOrEqual(4.5)
  })
})
