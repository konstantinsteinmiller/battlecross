// The two sound sets the lab serves (same page, same ElevenLabs flow, same picks → files route):
//   boss  the boss attacks         (catalogue.mjs)       report on :5191   reports/boss-sfx   → public/audio/boss-sfx
//   mob   the normal enemies,      (catalogue-mobs.mjs)  report on :5192   reports/mob-sfx    → public/audio/mob-sfx
//         champions and elites
// `node tools/boss-sfx-lab/server.mjs --set mob` (the package scripts `mob-sfx:*` do that).
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const HERE = dirname(fileURLToPath(import.meta.url))
const ROOT = resolve(HERE, '../..')
const argSet = process.argv.indexOf('--set') > 0 ? process.argv[process.argv.indexOf('--set') + 1] : ''
export const SET = (argSet || process.env.SFX_LAB_SET) === 'mob' ? 'mob' : 'boss'

const SETS = {
  boss: {
    catalogue: './catalogue.mjs', lab: join(ROOT, 'reports', 'boss-sfx'), out: join(ROOT, 'public', 'audio', 'boss-sfx'), port: 5191, picks: 'picks.json',
    meta: { title: 'Boss Attack Sounds', heading: 'Boss attack sounds', group: 'Boss', groups: 'bosses', thing: 'attack', exportName: 'boss-sfx-picks.json' }
  },
  mob: {
    catalogue: './catalogue-mobs.mjs', lab: join(ROOT, 'reports', 'mob-sfx'), out: join(ROOT, 'public', 'audio', 'mob-sfx'), port: 5192, picks: 'picks-mobs.json',
    meta: { title: 'Enemy Sounds', heading: 'Normal enemy, champion and elite sounds', group: 'Creature', groups: 'creatures', thing: 'sound', exportName: 'mob-sfx-picks.json' }
  }
}
export const CFG = { ...SETS[SET], root: ROOT, here: HERE }
export const CAT = await import(CFG.catalogue)
