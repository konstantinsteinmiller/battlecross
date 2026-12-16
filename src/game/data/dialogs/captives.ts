import type { ConversationDef, Emotion } from '../../dialog/types'
import { CAGES } from '../cages'

/**
 * ─── What a freed captive says (#100) ────────────────────────────────────────
 *
 * Out of the cage, the first of them turns to the hero and says, in one
 * breath, who they are and where to find them: a trader, a herbalist with a
 * favour, a farming family, a disciple who teaches a secret class. Said once,
 * in a bubble over their head (`BossBarkLayer.vue`, the bosses' bubble), with
 * its recording. Never talked through.
 *
 * Line ids: `dlg.bark.<npc>.freed.1`.
 */

const FEEL: Readonly<Record<string, Emotion>> = {
  freedPeddler: 'excited', freedHerbalist: 'warm', freedFarmers: 'excited',
  windDisciple: 'proud', frostDisciple: 'grave', lightDisciple: 'warm'
}

/** Each line a freed one may say, by its greet id: `freed`, or a cage's own (`road`, #164). */
const freed = (npc: string, look: string, emotion: Emotion, says: readonly string[] = ['freed'], voice = npc): ConversationDef => ({
  id: `bark.${npc}`,
  name: `npc.${npc}.name`,
  look,
  voice,
  greet: says.map(id => ({ id, lines: [{ id: `dlg.bark.${npc}.${id}.1`, by: 'npc', emotion }] })),
  nodes: {},
  back: {},
  bye: []
})

/** The hero's thought as the first chest opens, and the cries from the cage (#187; `sim/camp.ts`'s `stepHelp`); and the
 *  one line as the chimera bounds away from its hunter on the plains (#210, `coach/cameo.ts`). */
const heroThought: ConversationDef = {
  id: 'bark.hero',
  name: 'dlg.ui.hero',
  look: 'hero',
  voice: 'hero',
  greet: [
    { id: 'cage', lines: [{ id: 'dlg.bark.hero.cage.1', by: 'hero', emotion: 'neutral' }] },
    // The stray dog trots up to him on the first level's road (`sim/dog.ts`): "Where do you come from?"
    { id: 'dog', lines: [{ id: 'dlg.bark.hero.dog.1', by: 'hero', emotion: 'warm' }] },
    // The first flower he ever picks (`zoneMode`'s `herbThought`): "I could make potions from it, if I find a teacher!"
    { id: 'herb', lines: [{ id: 'dlg.bark.hero.herb.1', by: 'hero', emotion: 'warm' }] },
    { id: 'hunt', lines: [{ id: 'dlg.bark.hero.hunt.1', by: 'hero', emotion: 'neutral' }] },
    { id: 'king', lines: [{ id: 'dlg.bark.hero.king.1', by: 'hero', emotion: 'neutral' }] },
    { id: 'gnomes', lines: [{ id: 'dlg.bark.hero.gnomes.1', by: 'hero', emotion: 'warm' }] },
    { id: 'levelUp', lines: [{ id: 'dlg.bark.hero.levelUp.1', by: 'hero', emotion: 'warm' }] },
    // The bag lightbox comes up (`zoneMode`'s bag lesson and Weapony's hint): a thought to himself, not a call to anyone.
    { id: 'bags', lines: [{ id: 'dlg.bark.hero.bags.1', by: 'hero', emotion: 'neutral' }] },
    // A gang of gnomes is let go (`sim/rebels.ts`, once per gang): he calls them to follow him.
    { id: 'follow', lines: [{ id: 'dlg.bark.hero.follow.1', by: 'hero', emotion: 'shout' }] },
    // The intro film: the hero in the snow before the drake, and the cry as its second fireball finds him (`intro/script.ts` INTRO_BARKS).
    { id: 'introLeave', lines: [{ id: 'dlg.bark.hero.introLeave.1', by: 'hero', emotion: 'angry' }] },
    { id: 'introHit', lines: [{ id: 'dlg.bark.hero.introHit.1', by: 'hero', emotion: 'shout' }] },
    // #281: before the film, on black, he says how it began (`intro/runner.ts`'s prelude): read in his own voice.
    { id: 'introPrelude', lines: [{ id: 'dlg.bark.hero.introPrelude.1', by: 'hero', emotion: 'grave' }] },
    // #284: his cries as a blow lands, never written on screen (`audio/hitCry.ts`): three for an ordinary blow, three for a hard one.
    { id: 'hurt', lines: [1, 2, 3].map(n => ({ id: `dlg.bark.hero.hurt.${n}`, by: 'hero' as const, emotion: 'afraid' as const })) },
    { id: 'hurtHard', lines: [1, 2, 3].map(n => ({ id: `dlg.bark.hero.hurtHard.${n}`, by: 'hero' as const, emotion: 'shout' as const })) }
  ],
  nodes: {},
  back: {},
  bye: []
}

/**
 * The hunter on the plains (#210, `coach/cameo.ts`): Silverbridge's aether master, out hunting, shouts at the chimera as
 * he lands in front of it. His own voice (the same man the hero meets in Silverbridge), his hunting look.
 */
const gunslinger = freed('sbMasterAether', 'cameoGunslinger', 'shout', ['fight'])

/** The intro film's beast caller (Rowan Thistlefoot, mythic gear) lands beside the fallen hero and says two lines (`intro/script.ts`); caged with
 *  the teachers on the first level he cries for help, and in the Undercroft he grumbles at a barrel and reads the trapdoor's chalk (owner, 2026-12-12:
 *  he took the Soul Warden's place in the cage). */
const introBeast: ConversationDef = (() => {
  const proud = freed('sbMasterBeastcaller', 'sbMasterBeastcaller', 'proud', ['introHelp', 'introSure'])
  const caged = freed('sbMasterBeastcaller', 'sbMasterBeastcaller', 'gruff', ['help', 'hit', 'trapdoor'])
  return { ...proud, greet: [...proud.greet, ...caged.greet] }
})()

export const CAPTIVE_BARKS: readonly ConversationDef[] = [
  heroThought,
  gunslinger,
  introBeast,
  freed('trainerPyro', 'trainerPyro', 'excited', ['help', 'clean', 'tally', 'crown'], 'pyroCry'),
  freed('sbMasterIronmonk', 'sbMasterIronmonk', 'excited', ['help', 'cart', 'hoard']),
  ...CAGES.filter(c => !c.afterplay).map(c => freed(c.npc, c.look, FEEL[c.npc] ?? 'warm')),
  // The first visit's camp (#156): Ser Aldric thanks the hero for the three of them
  // and offers their lessons (`sim/camp.ts`, CAMP_THANKS); freed on the burned road in
  // the afterplay (#164), he sends the hero to the fort. In the camp he nudges the hero to the free lesson, then on (#257).
  // In the Undercroft's corridor the four read the bandits' chalk by each brazier as it lights (#254): tallies, the trapdoor, the
  // hoard, a thing scratched out, a crown.
  freed('trainerAegis', 'trainerAegis', 'proud', ['freed', 'road', 'next', 'wanted', 'under', 'barrel', 'won', 'learn', 'leave', 'fear']),
  freed('sfShadow', 'sfShadow', 'warm', ['road']),
  // The robbed caravan's dying guard by the first chest (#255, `sim/fallen.ts`): his last words, unasked, as the hero comes up.
  freed('caravanGuard', 'caravanGuard', 'weary', ['raiders']),
  // The travelling trader of the wagon chase at the Whispering Woods (#260, `sim/chase.ts`): "hop on!", and his thanks after.
  freed('woodsTrader', 'woodsTrader', 'warm', ['hopOn', 'thanks']),
  // Doctor Sangrel at the first level's camp, on the deal's path (#286, `sim/chiefDeal.ts`): his offer as he comes up to the hero.
  freed('trainerBlood', 'trainerBlood', 'cold', ['offer'])
]
