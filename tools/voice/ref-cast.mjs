// Ten native voices per language for the local engines' French and Spanish lines (owner, 2026-12-05: "10 reference voices are
// enough", for French and for Spanish). `pnpm voice:native-refs` voices one short clip per voice with ElevenLabs (about 100 characters
// each, once) into vo-src/refs/_cast/<lang>/<voice>.wav; Chatterbox then clones that clip for every line of the speakers cast to it
// (engines/local.mjs), so the lines are local and free and the accent is a native speaker's. A speaker missing here falls back to its
// English clip (the test in tests/voice/refCast.test.ts lists them). Library voices only: France French, Castilian Spanish.

/** voice → ElevenLabs library voice, per language. */
export const REF_VOICES = {
  fr: {
    boy: { id: 'mvhJVdVoTWVUtL4keT7W', name: 'Simon - Cheerful, Energetic and Rapid' },
    girl: { id: 'KmqhNPEmmOndTBOPk4mJ', name: 'Lucie - Sweet and Clear' },
    youngWoman: { id: 'txtf1EDouKke753vN8SL', name: 'Jeanne - Narrator' },
    woman: { id: 'ucMmKRQbfDEYyb2IIGax', name: 'Aurore' },
    oldWoman: { id: 'EMuO6fFLrXKOryHzij6K', name: 'Grandma Clo – Warm Storyteller' },
    man: { id: 'fEtpdogpDkBrq53KdupV', name: 'David - Professional Narrator' },
    gruff: { id: 'IBGoh6rlxdauchOCULhL', name: 'Bellami - Narrative, Deep and Smoky' },
    oldMan: { id: 't2969wgUwHbBoVCZNHRU', name: 'Zion Aquila - Deep, Aged & Warm' },
    deep: { id: 'wyZnrAs18zdIj8UgFSV8', name: 'Martin Dupont - Thriller Narrator' },
    goblin: { id: 'GFj5Qf6cNQ3Lgp8VKBwc', name: 'Olivier - Eccentric and Aged' }
  },
  es: {
    boy: { id: 'QgCtSwnXVKRyDKcdnGOE', name: 'Carlos - Dynamic, Bright and Expressive' },
    girl: { id: '1eHrpOW5l98cxiSRjbzJ', name: 'Raquel - Young, Bright and Cheerful' },
    youngWoman: { id: 'gD1IexrzCvsXPHUuT0s3', name: 'Sara Martin - Young and Reflective' },
    woman: { id: 'JSouvZziOrLXZOlrsYkf', name: 'Alma - Mystical Serenity' },
    oldWoman: { id: 'ypIbR1aohyRSdDv25DPr', name: 'Rosa - Neutral, Calm and Genuine' },
    man: { id: '43h7ymOnaaYdWr3dRbsS', name: 'Jaime - Confident, Clear and Warm' },
    gruff: { id: 'YKrm0N1EAM9Bw27j8kuD', name: 'Leónidas - Legendary Spartan Warrior' },
    oldMan: { id: 'orF2qy9215xjwqqxqsWW', name: 'Rafael - Expressive and Theatrical' },
    deep: { id: 'z3kTTwYbQrmL7ckdGcJi', name: 'Martin Osborne - Polished and Intense' },
    goblin: { id: 'HMCmDsbKeaSZp5LMOYKR', name: 'Johnny - Mocking, Sarcastic and Rich' }
  }
}

/** voice → the speakers it plays (the same in every language). */
export const REF_CAST = {
  boy: ['hero', 'windDisciple', 'pyroCry'],
  girl: ['heroine'],
  youngWoman: ['scoutWren', 'lightDisciple', 'hydra'],
  woman: ['sfShadow', 'syndicateBoss', 'mayorBrenna', 'oracle', 'freedHerbalist', 'sphinx', 'sbMasterSoulwarden', 'chimera'],
  oldWoman: ['elderMara'],
  man: ['trainerAegis', 'weaponyLandfill', 'banditChief', 'sbMasterAether', 'caravanGuard', 'centaurWarchief', 'frostDisciple', 'freedFarmers'],
  gruff: ['captainHale', 'smalltalkIronhold', 'forgemaster', 'frostJarl', 'warlord', 'cyclops'],
  oldMan: ['chronicler', 'trainerSovereign', 'sunkenPriest', 'mysteriousWanderer', 'sbMasterBeastcaller', 'sbMasterIronmonk', 'freedPeddler', 'woodsTrader'],
  deep: ['dragon', 'archDemon', 'leviathan', 'elderDragon', 'trainerBlood'],
  goblin: ['goblinKing', 'rebelGoblin', 'rebelGnome']
}

/** What every clip reads: one calm sentence, about six seconds. */
export const REF_TEXT = {
  fr: 'Le chemin est long, mais nous arriverons avant la nuit. Reste près de moi et garde les yeux ouverts.',
  es: 'El camino es largo, pero llegaremos antes de que caiga la noche. Quédate cerca y no bajes la guardia.'
}

/** The voice a speaker is cast to, or null. */
export const refVoiceOf = (speaker) => Object.keys(REF_CAST).find(v => REF_CAST[v].includes(speaker)) ?? null
