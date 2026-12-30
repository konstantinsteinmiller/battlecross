// @vitest-environment jsdom
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { expect, it } from 'vitest'
import { UI_ART } from '@/game/assets/overrides'
import { pictureVars } from '@/game/assets/pictures'

/** The tables of the item duel, the cups and the memory game were blank on Poki (2026-12-30): `./images/…` in a style variable is looked up beside the stylesheet. */
it('a picture in a style variable has a whole address, whatever the build\'s base', () => {
  UI_ART.set('cups-counter', './images/guild/ui/cups-counter.webp')
  expect(pictureVars({ '--scene': 'cups-counter' })).toEqual({ '--scene': `url('${new URL('images/guild/ui/cups-counter.webp', document.baseURI).href}')` })
})

it('no component writes such an address by hand', () => {
  const bad = readdirSync('src/components', { recursive: true, encoding: 'utf8' }).filter(f => /\.(vue|ts)$/.test(f))
    .filter(f => /'--[\w-]+': ?`url\(/.test(readFileSync(join('src/components', f), 'utf8')))
  expect(bad).toEqual([])
})
