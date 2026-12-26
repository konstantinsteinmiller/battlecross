import { readdirSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { gunzipSync } from 'node:zlib'
import { readSculpt, type SculptGeo } from '@/game/gfx/sculpt/partGeo'
import { townPartsOf } from '@/game/gfx/sculpt/townLive'
import type { TownParts } from '@/game/gfx/sculpt/townParts'
import { readGlb } from './sculptTools'

/** What the tests of the sculpted towns (#310) share. */
export const TOWN_BIN = resolve(__dirname, '../../public/models/town.bin')
const DIR = resolve(__dirname, '../../art-3d/town')

/** The parts as the game loads them. */
export const packedTown = (): TownParts => townPartsOf(new Uint8Array(gunzipSync(readFileSync(TOWN_BIN))))

/** Blender's files, by part. */
export const readTown = (kind: 'low' | 'high'): Promise<Array<[string, SculptGeo]>> =>
  Promise.all(readdirSync(resolve(DIR, kind)).filter(f => f.endsWith('.glb')).sort().map(async (f) => {
    const id = f.slice(0, -4)
    return [id, await readGlb(`../town/${kind}/${f}`, s => readSculpt(id, s))] as [string, SculptGeo]
  }))
