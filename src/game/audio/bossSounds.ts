/**
 * ─── Boss attack sounds (roadmap #249) ───────────────────────────────────────
 *
 * The picked ElevenLabs takes from `tools/boss-sfx-lab` (`public/audio/boss-sfx/<attack id>.ogg`, played by `playBossSfx`) and where
 * the fights ask for them. A boss script marks the sim events of its attacks with the attack's id (`sfx` on a `fx` / `cast` event, or
 * a `bossSfx` event); what an `Ability` of a def, a basic swing or a phase change plays is looked up here. An attack with no file
 * (not picked yet, or rejected) keeps the sound it had: the zone mode plays the old one when `playBossSfx` says it has none.
 */

/**
 * An attack's own level, where the picked take is louder than the fight wants (1 where it is not listed). The Bore Mole's are all a
 * boring drill head, not a pleasant sound to begin with: a quarter quieter (owner, 2026-12-14).
 */
export const BOSS_SFX_TRIM: Readonly<Record<string, number>> = {
  moleBore: 0.75, moleBurrow: 0.75, moleCage: 0.75, moleDrills: 0.75, moleRise: 0.75, roarWarden: 0.75, wardenSlam: 0.75,
  drillRun: 0.75, drillJam: 0.75, drillWind: 0.75, rockfall: 0.75
}

/** The sound id marking an event whose old generic sound is to stay silent (the attack's own sound replaces it). */
export const QUIET = '-'

/** `<enemy def id>:<ability kind>` → the attack's sound, for the abilities that live in the enemy defs, not in a boss script. */
export const BOSS_ABILITY_SFX: Readonly<Record<string, string>> = {
  'goblinKing:slam': 'kingSpin',
  'goblinKing:barrage': 'kingBombRing',
  'voidDragon:slam': 'skyStomp',
  'tusker:barrage': 'kingBombs',
  'centaurWarchief:volley': 'centVolley',
  'centaurWarchief:rain': 'centRain',
  'elderTreant:slam': 'treantSlam',
  'elderTreant:barrage': 'treantRoots',
  'broodling:lunge': 'spiderlingPounce',
  // The smaller dragons wear the Void Dragon's sounds (the drake is its old fight, the intro film's dragon); the Goblin Tyrant is the King's elite echo.
  'voidDrake:cone': 'skyBreath',
  'voidDrake:slam': 'skyStomp',
  'voidDrake:barrage': 'edMeteor',
  'wyvernMatriarch:cone': 'skyBreath',
  'goblinTyrant:slam': 'kingSpin',
  'goblinTyrant:barrage': 'kingBombs'
}

/** `<enemy def id>` → the sound of its plain melee swing. */
export const BOSS_SWING_SFX: Readonly<Record<string, string>> = { voidDragon: 'skyBite', voidDrake: 'skyBite' }

/** The sound a boss's phase change plays: its roar (`-` for none: the script's own sound for that moment is the roar). */
export const bossPhaseSfx = (script: string | undefined, phase: number): string => {
  switch (script) {
    case 'tusker': case 'kingAfoot': return 'roarTusker'
    case 'boreMole': return 'roarWarden'
    // The first phase line is the take-off, which has its own roar; the later ones are the enrage.
    case 'skyfire': return phase === 2 ? '-' : 'roarSkyfire'
    case 'hellgate': return 'roarHellgate'
    case 'shatterlake': return 'roarShatterlake'
    // The chimera's third phase line is the tail cut off (its own sound); the cyclops' is the blind rage; the elder dragon's fourth the rift.
    case 'chimera': return phase === 2 ? 'roarChimera' : QUIET
    case 'cyclops': return phase === 2 ? 'roarCyclops' : QUIET
    case 'elderDragon': return phase >= 4 ? QUIET : 'roarElderDragon'
    case 'centaur': return 'roarCentaur'
    case 'sphinx': return 'roarSphinx'
    case 'leviathan': return 'roarLeviathan'
    case 'hydra': return 'roarHydra'
    case 'grove': return 'roarTreant'
    case 'brood': return 'roarBrood'
    default: return ''
  }
}

