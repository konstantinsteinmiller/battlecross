import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

/** A song file is fetched whole before it plays (roadmap #211): streamed, a slow moment broke it up into noise. */
describe('music files', () => {
  const src = readFileSync('src/game/audio/music.ts', 'utf8')

  it('play from bytes already in the browser: an object URL of the fetched file, set before play()', () => {
    const start = src.slice(src.indexOf('const startFile = '), src.indexOf('const stopFile = '))
    expect(start).toContain('new Audio()')
    expect(start).not.toMatch(/new Audio\(url\)/)
    expect(start).toMatch(/void wholeFile\(url\)\.then\(\(src\) => \{[\s\S]*el\.src = src[\s\S]*el\.play\(\)/)
    expect(src).toContain('URL.createObjectURL(b)')
  })

  it('are fetched ahead in the background, and a file that cannot be fetched still streams', () => {
    expect(src).toMatch(/for \(const \[id, url\] of MUSIC_FILES\) if \(id !== 'boss'\) idleTask\(`music:\$\{id\}`, \(\) => wholeFile\(url, true\)/)
    expect(readFileSync('src/use/useLoadAhead.ts', 'utf8')).toMatch(/warmMusicFiles\(\)[\s\S]*bossSongDue\(boss, p\)[\s\S]*warmBossSong\(\)/)
    expect(src).toMatch(/\.catch\(\(\) => url\)/)
  })

  it('a refused object URL (a policy without blob:) falls back to the file itself, for this song and later ones', () => {
    const start = src.slice(src.indexOf('const startFile = '), src.indexOf('const stopFile = '))
    expect(start).toMatch(/addEventListener\('error'[\s\S]*wholeFiles\.set\(url, Promise\.resolve\(url\)\)[\s\S]*el\.src = url/)
  })
})
