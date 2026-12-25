import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { expect, it } from 'vitest'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { FINE_BUDGET, modelOf } from '@/game/gfx/sculpt/fine'
import { readSculpt, type SculptGeo } from '@/game/gfx/sculpt/partGeo'
import { todoMarkdown } from '@/game/gfx/sculpt/todo'
import { readKitFile } from './sculptKitCast'

const ROOT = resolve(__dirname, '../..')
const load = async (dir: 'fine' | 'low'): Promise<Map<string, SculptGeo>> => new Map(await Promise.all(Object.keys(FINE_BUDGET).map(async (id) => {
  const b = readFileSync(resolve(ROOT, `art-3d/sculpt/${dir}/${modelOf(id)}.glb`))
  return [id, await new Promise<SculptGeo>((res, rej) => new GLTFLoader().parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength), '', g => res(readSculpt(id, g.scene)), rej))] as const
})))

it('sculpt-todo.md says which models are sculpted and which are left', async () => {
  const md = todoMarkdown(await load('fine'), await load('low'), { high: await readKitFile('high'), low: await readKitFile('low') })
  const file = resolve(ROOT, 'sculpt-todo.md')
  if (process.env.SCULPT_TODO_WRITE) writeFileSync(file, md)
  expect(existsSync(file) ? readFileSync(file, 'utf8').replace(/\r\n/g, '\n') : '', 'sculpt-todo.md is stale: SCULPT_TODO_WRITE=1 pnpm vitest run tests/ui/sculptTodo.test.ts').toBe(md)
}, 120_000)
