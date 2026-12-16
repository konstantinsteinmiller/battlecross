import { conversation } from '../../dialog/build'
import type { ConversationDef } from '../../dialog/types'
import { foe, friend, brew, heal, mana, news, play, ready, rumor, trade, train, who, smithing } from './shared'
import { UNDER_FLAG } from '../undercroft'

/**
 * Sunford: the farming town the hero comes home to. Its people talk about the
 * plains road, the goblins of the Hollows and — later — what became of them.
 */

/** Bram the Smith: gruff, few words, proud of plain steel. */
const sunfordSmith = conversation('sunfordSmith', {
  name: 'npc.sunfordSmith.name', look: 'smith', mood: 'gruff',
  greet: [
    // Met first as the hero climbs out of the Undercroft under his forge (#playtest-weakspots round 2 #12: he greeted him as a stranger
    // from the road); then the tunnel's news is said.
    news('helloTunnel', { met: false, flags: [UNDER_FLAG] }, { lines: 'nn' }),
    { id: 'hello', when: { met: false }, lines: 'nn' },
    { id: 'tunnel', when: { flags: [UNDER_FLAG], unsaid: ['tunnel', 'helloTunnel'] } },
    news('kingDead', { quest: { goblinKing: 'slay' } }),
    news('kingPact', { quest: { goblinKing: 'pact' } }),
    news('kingRansom', { quest: { goblinKing: 'ransom' } }),
    news('ending', { flags: ['throneDone'] }),
    { id: 'again' }
  ],
  topics: [
    trade(),
    // Ore and the forge (#99).
    ...smithing(),
    who({ lines: 'nn' }),
    { id: 'gear', lines: 'nn' },
    rumor([
      { id: 'plains', when: { uncleared: ['plains'] } },
      { id: 'hollows', when: { quest: { goblinKing: false } } },
      { id: 'woods', when: { uncleared: ['woods'] } },
      { id: 'siege', when: { uncleared: ['outskirts'] } },
      { id: 'north' }
    ])
  ],
  back: { shop: [{ id: 'shopBack' }], smithing: [{ id: 'forgeBack' }], sellOre: [{ id: 'sellBack' }] },
  bye: [{ id: 'bye' }]
})

/** Tilly the Peddler: chirpy, shifty, talks faster than she thinks. */
const sunfordPeddler = conversation('sunfordPeddler', {
  name: 'npc.sunfordPeddler.name', look: 'peddler', mood: 'amused',
  greet: [
    { id: 'hello', when: { met: false }, lines: 'nn' },
    news('rival', { flags: ['goblinPact'] }, { mood: 'afraid' }),
    { id: 'again' }
  ],
  topics: [
    trade(),
    who({ lines: 'nn' }),
    { id: 'trinkets' },
    // GDD §4.1: Charisma opens dialogue options. She pays for silence.
    { id: 'stolen', lines: 'nn', needs: { attrs: { cha: 8 } }, icon: 'gift', fx: [{ t: 'item', id: 'copperBand' }], mood: 'afraid' },
    rumor([
      { id: 'arenaShut', when: { not: ['arenaOpen'] } },
      { id: 'arenaOpen', when: { uncleared: ['arena'] }, mood: 'excited' },
      { id: 'east' }
    ])
  ],
  back: { shop: [{ id: 'shopBack' }] },
  bye: [{ id: 'bye' }]
})

/** Ser Aldric: an old knight of the Iron Order, formal and dutiful. */
const trainerAegis = conversation('trainerAegis', {
  name: 'npc.trainerAegis.name', look: 'trainerAegis', mood: 'grave',
  greet: [
    { id: 'hello', when: { met: false }, lines: 'nn', mood: 'proud' },
    news('saved', { flags: ['oakhavenSaved'] }, { mood: 'proud' }),
    news('fallen', { flags: ['oakhavenFallen'] }, { mood: 'angry' }),
    news('dragon', { flags: ['dragonSlain'] }, { mood: 'proud' }),
    friend('order'),
    foe('order'),
    { id: 'again' }
  ],
  topics: [
    train(),
    { id: 'class', lines: 'nn' },
    ready('aegis'),
    { id: 'order', lines: 'nn' }
  ],
  back: { trainer: [{ id: 'trainBack' }] },
  bye: [{ id: 'bye' }]
})

/** Ember Wren: a pyromancer of the Circle who loves her work a little too much. */
const trainerPyro = conversation('trainerPyro', {
  name: 'npc.trainerPyro.name', look: 'trainerPyro', mood: 'excited',
  greet: [
    { id: 'hello', when: { met: false }, lines: 'nn' },
    news('core', { flags: ['coreCircle'] }),
    friend('circle'),
    foe('circle'),
    { id: 'again' }
  ],
  topics: [
    train(),
    { id: 'class', lines: 'nn' },
    ready('pyro'),
    { id: 'circle' }
  ],
  back: { trainer: [{ id: 'trainBack' }] },
  bye: [{ id: 'bye' }]
})

/** Nettle Quickhand: a retired cutpurse who teaches the quiet arts (#106). Sly, quick. */
const sfShadow = conversation('sfShadow', {
  name: 'npc.sfShadow.name', look: 'sfShadow', mood: 'sly',
  greet: [
    { id: 'hello', when: { met: false }, lines: 'nn' },
    { id: 'again' }
  ],
  topics: [
    train(),
    { id: 'class', lines: 'nn' },
    ready('shadow'),
    { id: 'town' }
  ],
  back: { trainer: [{ id: 'trainBack' }] },
  bye: [{ id: 'bye' }]
})

/** Harrow Flint: an old earth-mage who listens to stone (#106). Slow, warm, dry. */
const sfGeo = conversation('sfGeo', {
  name: 'npc.sfGeo.name', look: 'sfGeo', mood: 'warm',
  greet: [
    { id: 'hello', when: { met: false }, lines: 'nn' },
    { id: 'again' }
  ],
  topics: [
    train(),
    { id: 'class', lines: 'nn' },
    ready('geo'),
    { id: 'farms' }
  ],
  back: { trainer: [{ id: 'trainBack' }] },
  bye: [{ id: 'bye' }]
})

/** Elder Mara: forty years of Sunford's ledger and its peace. Warm, and tired. */
const elderMara = conversation('elderMara', {
  name: 'npc.elderMara.name', look: 'elder', mood: 'warm',
  greet: [
    // The teachers sold to the Syndicate on the first level (#286): she knows, and says so first.
    { id: 'helloSold', when: { met: false, flags: ['teachersSold'] }, lines: 'nn', mood: 'grave' },
    { id: 'hello', when: { met: false }, lines: 'nn' },
    news('slain', { quest: { goblinKing: 'slay' } }),
    news('pact', { quest: { goblinKing: 'pact' } }, { mood: 'amused' }),
    news('ransom', { quest: { goblinKing: 'ransom' } }, { mood: 'sad' }),
    news('saved', { flags: ['oakhavenSaved'] }),
    news('fallen', { flags: ['oakhavenFallen'] }, { mood: 'sad' }),
    news('ending', { flags: ['throneDone'] }, { mood: 'proud' }),
    { id: 'again' }
  ],
  topics: [
    // The treasure map (#89): she knows whose it was, and where it leads.
    { id: 'map', lines: 'nn', when: { errand: { treasureMap: ['active', 'ready'] } }, icon: 'quest', mood: 'amused' },
    // The town's thanks for the plains road.
    // (Nothing for a hero the Syndicate paid for the road, #286.)
    { id: 'reward', lines: 'nn', when: { cleared: ['plains'], not: ['teachersSold'] }, icon: 'gift', fx: [{ t: 'gold', n: 60 }] },
    // The Goblin King, told as an exchange; decided in the Hollows.
    { id: 'quest', lines: 'nhnn', when: { quest: { goblinKing: false } }, once: false, icon: 'quest', fx: [{ t: 'hint', quest: 'goblinKing' }], mood: 'grave' },
    {
      id: 'king', when: { quest: { goblinKing: true } },
      alt: [
        { id: 'slay', when: { quest: { goblinKing: 'slay' } }, mood: 'grave' },
        { id: 'pact', when: { quest: { goblinKing: 'pact' } }, mood: 'amused' },
        { id: 'ransom', mood: 'weary' }
      ]
    },
    { id: 'town', lines: 'nn' },
    {
      id: 'next', once: false,
      alt: [
        { id: 'plains', when: { uncleared: ['plains'] } },
        { id: 'hollows', when: { quest: { goblinKing: false } } },
        { id: 'woods', when: { uncleared: ['woods'] } },
        { id: 'oakhaven', when: { uncleared: ['outskirts'] } },
        { id: 'north' }
      ]
    }
  ],
  bye: [{ id: 'bye' }]
})

/** Sister Lune: gentle hands, dry humour. */
const sunfordHealer = conversation('sunfordHealer', {
  name: 'npc.sunfordHealer.name', look: 'healer', mood: 'warm',
  greet: [
    { id: 'hello', when: { met: false }, lines: 'nn' },
    { id: 'again', mood: 'amused' }
  ],
  topics: [
    heal(),
    mana(),
    brew(),
    { id: 'potions', lines: 'nn' },
    rumor([
      { id: 'goblins', when: { uncleared: ['hollows'] } },
      { id: 'spiders', when: { uncleared: ['woods'] } },
      { id: 'burns' }
    ])
  ],
  back: { healer: [{ id: 'healBack' }], alchemy: [{ id: 'brewBack' }] },
  bye: [{ id: 'bye', mood: 'amused' }]
})

/** Grik the Trader: a goblin who has discovered commerce, and pies. */
const goblinTrader = conversation('goblinTrader', {
  name: 'npc.goblinTrader.name', look: 'goblinTrader', mood: 'excited',
  greet: [
    { id: 'hello', when: { met: false }, lines: 'nn' },
    { id: 'again' }
  ],
  topics: [
    trade(),
    { id: 'king', lines: 'nn' },
    { id: 'town', mood: 'amused' },
    rumor([
      { id: 'crags', when: { uncleared: ['crags'] }, mood: 'afraid' },
      { id: 'deep', mood: 'grave' }
    ])
  ],
  back: { shop: [{ id: 'shopBack' }] },
  bye: [{ id: 'bye' }]
})

/** Dob Tumbler: plays for odds and ends, and for the fun of the bluff (#92). */
const sunfordGambler = conversation('sunfordGambler', {
  name: 'npc.sunfordGambler.name', look: 'sunfordGambler', mood: 'amused',
  greet: [
    { id: 'hello', when: { met: false }, lines: 'nn' },
    { id: 'again' }
  ],
  topics: [
    play('itemBattle'),
    { id: 'rules', lines: 'nn' },
    who(),
    { id: 'luck', mood: 'sly' }
  ],
  back: { itemBattle: [{ id: 'playBack' }] },
  bye: [{ id: 'bye' }]
})

/** Nell Nimblefingers: runs the cup stand, a gem and a few cups and a very quick pair of hands (#136). */
const sunfordCups = conversation('sunfordCups', {
  name: 'npc.sunfordCups.name', look: 'sunfordCups', mood: 'excited',
  greet: [
    { id: 'hello', when: { met: false }, lines: 'nn' },
    { id: 'again' }
  ],
  topics: [
    play('cups'),
    { id: 'rules', lines: 'nn' },
    who(),
    { id: 'luck', mood: 'sly' }
  ],
  back: { cups: [{ id: 'playBack' }] },
  bye: [{ id: 'bye' }]
})


/** Odo Marrow: a peddler the bandits caged on the plains (#100). Chatty, grateful, never quite honest about prices. */
const freedPeddler = conversation('freedPeddler', {
  name: 'npc.freedPeddler.name', look: 'freedPeddler', mood: 'amused',
  greet: [
    { id: 'hello', when: { met: false }, lines: 'nn', mood: 'excited' },
    { id: 'again' }
  ],
  topics: [
    trade(),
    who({ lines: 'nn' })
  ],
  back: { shop: [{ id: 'shopBack' }] },
  bye: [{ id: 'bye' }]
})

/** Sister Aurelle: a Lightbringer's disciple, freed from the Sunken Temple (#100). Gentle, glad to be in the sun. */
const lightDisciple = conversation('lightDisciple', {
  name: 'npc.lightDisciple.name', look: 'lightDisciple', mood: 'warm',
  greet: [
    { id: 'hello', when: { met: false }, lines: 'nn', mood: 'warm' },
    { id: 'again' }
  ],
  topics: [
    train(),
    { id: 'class', lines: 'nn' },
    ready('lightbringer'),
    who({ lines: 'nn' })
  ],
  back: { trainer: [{ id: 'trainBack' }] },
  bye: [{ id: 'bye' }]
})

/**
 * Nettle Quickhand on the plains road (#136): she walks into the opening fight
 * to teach the teleport. Her talk is the lesson and nothing else: one hook, the
 * trainer's window, a parting word. Her voice is the one she has in town.
 */
const sfShadowRoad = conversation('sfShadowRoad', {
  name: 'npc.sfShadowRoad.name', look: 'sfShadow', voice: 'sfShadow', mood: 'sly',
  greet: [
    { id: 'hello', when: { met: false } },
    { id: 'again' }
  ],
  topics: [train()],
  back: { trainer: [{ id: 'trainBack' }] },
  bye: [{ id: 'bye' }]
})

/**
 * Brann Pickfast, who works the opening level's ore rock (#195): the first person to ask about smithing. He sells nothing and
 * trains nobody else; the ore he buys, the smith's craft he teaches (`smithing()`), the forge is his portable anvil.
 */
/**
 * Weapony Landfill (#256): the weapon trader just inside the Goblin Hollows (`coach/weapony.ts`). Only a greeting, the trade and
 * goodbye: his first greeting says what he sells (magic weapons, one for every way of fighting, and a shield) and that it is all
 * forty percent off; his window is `data/weapony.ts`'s shelf.
 */
const weaponyLandfill = conversation('weaponyLandfill', {
  name: 'npc.weaponyLandfill.name', look: 'weaponyLandfill', mood: 'excited',
  greet: [
    { id: 'hello', when: { met: false }, lines: 'nn' },
    { id: 'again' }
  ],
  topics: [trade()],
  back: { shop: [{ id: 'shopBack' }] },
  bye: [{ id: 'bye' }]
})

const plainsMiner = conversation('plainsMiner', {
  name: 'npc.plainsMiner.name', look: 'miner', voice: 'smalltalkIronhold', mood: 'amused',
  greet: [
    { id: 'hello', when: { met: false }, lines: 'nn' },
    { id: 'again' }
  ],
  topics: [
    // Teaching it, Brann hands over three nuggets of iron: a sword's worth, so the first strike is not a promise (#207).
    ...smithing().map(t => (t.id === 'learnSmith'
      ? { ...t, lines: 'nnn', fx: [{ t: 'ore' as const, id: 'iron', n: 3 }, ...(t.fx ?? [])] }
      : t)),
    who()
  ],
  back: { smithing: [{ id: 'forgeBack' }], sellOre: [{ id: 'sellBack' }] },
  bye: [{ id: 'bye' }]
})

export const SUNFORD_TALK: ConversationDef[] = [
  freedPeddler, lightDisciple, sfShadowRoad, plainsMiner, weaponyLandfill,
  sunfordSmith, sunfordPeddler, trainerAegis, trainerPyro, sfShadow, sfGeo, elderMara, sunfordHealer, goblinTrader, sunfordGambler, sunfordCups
]
