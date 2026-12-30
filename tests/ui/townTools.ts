import { readdirSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { gunzipSync } from 'node:zlib'
import { readSculpt, type SculptGeo } from '@/game/gfx/sculpt/partGeo'
import { townPartsOf } from '@/game/gfx/sculpt/townLive'
import type { TownParts } from '@/game/gfx/sculpt/townParts'
import { readGlb } from './sculptTools'

/** What the tests of the sculpted towns (#310) share. */
export const TOWN_BIN = resolve(__dirname, '../../public/models/town.bin')
/** The fight locations' parts, in the order a new player needs them (`wildSteps.ts`). */
export const WILDS_BINS = ['wildsFilm', 'wildsLand', 'wilds'].map(f => resolve(__dirname, `../../public/models/${f}.bin`))
const DIR = resolve(__dirname, '../../art-3d')

/** The parts as the game loads them. */
export const packedTown = (bin = TOWN_BIN): TownParts => townPartsOf(new Uint8Array(gunzipSync(readFileSync(bin))))
export const packedWilds = (): TownParts => new Map(WILDS_BINS.flatMap(f => [...packedTown(f)]))

/** Blender's files, by part. */
export const readTown = (kind: 'low' | 'high', of: 'town' | 'wilds' = 'town'): Promise<Array<[string, SculptGeo]>> =>
  Promise.all(readdirSync(resolve(DIR, of, kind)).filter(f => f.endsWith('.glb')).sort().map(async (f) => {
    const id = f.slice(0, -4)
    return [id, await readGlb(`../${of}/${kind}/${f}`, s => readSculpt(id, s))] as [string, SculptGeo]
  }))
