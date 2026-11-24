// The normal-enemy sound catalogue: what the game's ordinary mobs, champions and elites do over and over, one brief each, three directions
// each. The boss catalogue (catalogue.mjs) is big, loud and rare; these are SHORT, DRY and FREQUENT (a pack of eight wolves bites forty
// times a fight), so every brief asks for a small sound with a quick decay that sits under the player's own and the bosses'.
// Same shape as the boss catalogue, so the lab's server, generator and installer serve either: `SFX_LAB_SET=mob` (pnpm mob-sfx:*).
//
// Prompts follow what works with ElevenLabs' sound-effect model (sounds-rework-needed.md): the SOURCE, the ACTION, the MATERIAL and
// the SPACE, never the feeling; one isolated sound; no music, no speech, no background noise.

export const STYLE = 'One isolated short game sound effect, foley style, close microphone, dry with no reverb tail, no music, no speech, no background noise.'

/** A creature family: who they are, the enemies that use it, and the material its sounds are made of. */
export const BOSSES = {
  goblin: { name: 'Goblins and gnomes', where: 'Goblin Hollows (goblin, slinger, overseer, shaman, bomber, brute, gnome, tyrant)', palette: 'small raspy goblin creatures, crude wooden clubs, rusty daggers and leather' },
  bandit: { name: 'Bandits and soldiers', where: 'Roads and camps (bandit, raider, archer, outlaw, order guard, syndicate blade, doom knight)', palette: 'human fighters, steel swords, leather armour, bowstrings and cloth' },
  beast: { name: 'Wolves and hounds', where: 'Woods, fortress (wolf, hellhound, frost hound, void stalker, mole)', palette: 'wolves and big dogs: growls, snarls, claws on dirt and snapping jaws' },
  spider: { name: 'Spiders', where: 'The spider ways (spider, brood spider, spiderling)', palette: 'giant spiders: hard clicking legs, wet fangs, sticky web and chittering' },
  treant: { name: 'Treants and woodfolk', where: 'Whispering Woods (treant, corrupted treant, grove shaman, elder treant)', palette: 'living wood: creaking timber, snapping branches, roots and leaves' },
  golem: { name: 'Golems and gargoyles', where: 'Mines, citadel (iron golem, gargoyle, cyclops brute, ember lord)', palette: 'stone and iron constructs: grinding rock, heavy metal plates and dust' },
  elemental: { name: 'Elementals and imps', where: 'Hells and temples (fire elemental, imp, voidling, demon miner, high demon, pit lord)', palette: 'fire, sparks, embers, brimstone and small hissing demons' },
  naga: { name: 'Nagas and sea folk', where: 'Sunken Temple, moat (naga, sea demon, hydra spawn, naga oracle)', palette: 'serpent-people: wet hissing, water splashes, scales and trident metal' },
  wyvern: { name: 'Wyverns, drakes and harpies', where: 'Peaks and skies (wyvern, drake hatchling, harpy, void drake, wyvern matriarch)', palette: 'flying reptiles and birds of prey: leathery wings, screeches and short flames' },
  undead: { name: 'Skeletons, cultists and the void', where: 'Crypts and rifts (skeleton, cultist, necromancer, frost giant, frost thane, void warden)', palette: 'rattling bones, dry cloth, cold wind and dark magic' },
  rank: { name: 'Champion and elite stingers', where: 'Any place a champion or an elite appears', palette: 'a short heavy brass-and-drum sting with a metallic shimmer, no melody' }
}

/** id → [family, what, when it plays, seconds, the brief, today's sound ('' = none of its own)]. */
export const ATTACKS = {
  // ── Goblins and gnomes ───────────────────────────────────────────────────────
  gobSwing: ['goblin', 'Club / dagger swing', 'Every goblin melee attack.', 0.5, 'A small goblin swinging a crude wooden club in a short quick arc: a light woody whoosh with a tiny grunt of effort', 'swing'],
  gobHurt: ['goblin', 'Hurt yelp', 'A goblin takes a hit.', 0.5, 'A small goblin giving a short raspy yelp of pain, high and cracked, over very quickly', 'hit'],
  gobDie: ['goblin', 'Death', 'A goblin falls.', 0.9, 'A small goblin dying: a raspy gasp, a weak wheeze and a light thud of a small body and a wooden club dropping in dirt', 'death'],
  gobSpot: ['goblin', 'Spots the hero', 'A goblin wakes and charges.', 0.9, 'A small excited goblin cackling and screeching a short war cry, raspy and gleeful', 'alert'],
  gobSling: ['goblin', 'Slinger shot', 'The slinger whirls and releases a stone.', 0.7, 'A leather sling whirling fast and releasing a stone: a quick rising whirr and a sharp snap', 'shoot'],
  gobBrute: ['goblin', 'Shield brute bash', 'The shield brute shoves with his shield.', 0.6, 'A heavy goblin brute slamming a wooden shield with iron rim forward: a dull wooden thud with a rattle of iron', 'swingBlunt'],
  gobBombThrow: ['goblin', 'Bomb goblin throw', 'The bomb goblin lobs a bomb.', 0.7, 'A goblin lighting a short fuse and lobbing a small bomb: a quick hiss of the fuse, a grunt and a light whoosh', 'shoot'],
  gobShaman: ['goblin', 'Shaman heal chant', 'The shaman heals an ally.', 1.0, 'A goblin shaman shaking a bone rattle and murmuring a short rhythmic chant with a soft magical chime', 'heal'],
  gnomeHurt: ['goblin', 'Gnome hurt', 'A gnome is hit.', 0.5, 'A small gnome squeaking in pain: a short high squeak over a light pickaxe clink', 'hit'],

  // ── Bandits and soldiers ─────────────────────────────────────────────────────
  banditSwing: ['bandit', 'Sword slash', 'Every bandit and soldier melee attack.', 0.5, 'A person swinging a steel shortsword in one quick slash: a thin metallic whoosh with a short breath of effort', 'swing'],
  banditHurt: ['bandit', 'Hurt grunt', 'A bandit takes a hit.', 0.5, 'A man grunting in pain from a hit: a short low breathy oof, close and dry', 'hit'],
  banditDie: ['bandit', 'Death', 'A bandit falls.', 1.0, 'A man dying in a fight: a last breathy groan, then armour and a sword clattering on dirt as the body drops', 'death'],
  banditBow: ['bandit', 'Arrow shot', 'An archer looses an arrow.', 0.6, 'A short hunting bow releasing an arrow: a tight bowstring twang and a quick airy whistle', 'shootBow'],
  banditCharge: ['bandit', 'Raider charge', 'A raider rushes the hero.', 0.9, 'A heavily armed man sprinting at full speed with a battle shout: boots pounding on dirt, leather and mail creaking', 'swingHeavy'],
  banditVolley: ['bandit', 'Volley whistle', 'Archers loose a volley.', 0.9, 'A flock of arrows loosed together: many bowstrings twanging and a rushing hiss through the air', 'shootBow'],
  knightSwing: ['bandit', 'Heavy blade (elites)', 'A doom knight or order guard swings a big weapon.', 0.7, 'A knight in plate armour swinging a heavy two-handed sword: a deep metallic whoosh with a clank of armour plates', 'swingHeavy'],

  // ── Wolves and hounds ────────────────────────────────────────────────────────
  wolfBite: ['beast', 'Snap and bite', 'Every wolf bite.', 0.5, 'A wolf snapping its jaws shut on cloth and flesh: a sharp clack of teeth with a short snarl', 'swing'],
  wolfHurt: ['beast', 'Yelp', 'A wolf takes a hit.', 0.5, 'A wolf yelping short and sharp as it is hit', 'hit'],
  wolfDie: ['beast', 'Death whine', 'A wolf falls.', 0.9, 'A wolf dying: a drawn-out weak whine tapering off and a soft thump of the body on dirt', 'death'],
  wolfGrowl: ['beast', 'Growl (spots the hero)', 'A wolf wakes and charges.', 1.0, 'A wolf snarling and growling low and aggressive with a short bark at the end', 'alert'],
  wolfLeap: ['beast', 'Pounce', 'A wolf or hound leaps.', 0.6, 'A wolf launching into a pounce: claws digging into dirt, a quick huff and a soft heavy landing', 'swing'],
  houndFire: ['beast', 'Hellhound snarl', 'A hellhound bites or leaps.', 0.8, 'A big hellhound snarling with a crackle of embers in its throat and a smouldering hiss', 'swing'],

  // ── Spiders ──────────────────────────────────────────────────────────────────
  spiderBite: ['spider', 'Fang bite', 'Every spider bite.', 0.5, 'A spider’s fangs piercing and a wet venomous click with a quick hiss', 'swing'],
  spiderHurt: ['spider', 'Hurt chitter', 'A spider takes a hit.', 0.5, 'A spider chittering sharply in pain with a crunchy click of its shell', 'hit'],
  spiderDie: ['spider', 'Death curl', 'A spider falls.', 0.9, 'A spider dying: legs curling up with dry clicks, a wet crunch and a last quiet chitter', 'death'],
  spiderSpit: ['spider', 'Venom spit', 'A spider spits venom.', 0.6, 'A spider spitting a glob of venom: a wet sputter and a hissing splat on stone', 'shoot'],
  spiderScuttle: ['spider', 'Scuttle (spots the hero)', 'A spider wakes and rushes.', 0.9, 'A spider’s legs skittering quickly over dry stone with sharp little clicks and a hiss', 'alert'],

  // ── Treants and woodfolk ─────────────────────────────────────────────────────
  treeSmash: ['treant', 'Branch smash', 'A treant swings its limb down.', 0.8, 'A living tree swinging a heavy branch arm down onto dirt: a creaking windup, a woody thud and snapping twigs', 'swingHeavy'],
  treeHurt: ['treant', 'Hurt creak', 'A treant takes a hit.', 0.6, 'An old tree creaking and splitting as it is struck: one hollow woody crack and a groan of timber', 'hitBlunt'],
  treeDie: ['treant', 'Death collapse', 'A treant falls.', 1.6, 'A great living tree dying: a long groaning creak, branches snapping and a heavy collapse onto the forest floor', 'deathBig'],
  treeRoots: ['treant', 'Root grab', 'Roots lash out of the ground.', 0.8, 'Roots whipping up out of soft earth: a tearing rustle and a creak of wood', 'quake'],

  // ── Golems and gargoyles ─────────────────────────────────────────────────────
  golemSlam: ['golem', 'Stone fist slam', 'Every golem or gargoyle blow.', 0.8, 'A stone golem slamming a heavy fist into the ground: a grinding windup and a deep stony thud with a spray of gravel', 'swingHeavy'],
  golemHurt: ['golem', 'Chip and crack', 'A golem takes a hit.', 0.5, 'Stone being struck: a dry chip and crack with small pebbles clattering', 'hitHeavy'],
  golemDie: ['golem', 'Crumble', 'A golem falls apart.', 1.6, 'A stone golem crumbling apart: grinding rocks collapsing in a heavy rumble and a settling of gravel and dust', 'deathBig'],
  gargoyleScreech: ['golem', 'Gargoyle screech', 'A gargoyle wakes.', 0.8, 'A stone gargoyle shrieking: a grating stone screech with a grinding rasp', 'alert'],

  // ── Elementals and imps ──────────────────────────────────────────────────────
  fireLob: ['elemental', 'Ember lob', 'An elemental or demon lobs fire.', 0.7, 'A small fireball thrown: a quick fiery whoosh with crackling sparks', 'castFire'],
  fireHurt: ['elemental', 'Fire sputter', 'An elemental takes a hit.', 0.5, 'A flame sputtering and hissing as it is struck, with a spray of sparks', 'hit'],
  fireDie: ['elemental', 'Fizzle out', 'An elemental dies.', 1.0, 'A fire dying out: a whoosh of flame collapsing into a hiss of steam and a few last embers popping', 'death'],
  impCackle: ['elemental', 'Imp cackle', 'An imp spots the hero.', 0.9, 'A small mischievous imp cackling in a high squeaky voice with a spark-crackle', 'alert'],
  voidPop: ['elemental', 'Voidling pop', 'A voidling dies.', 0.6, 'A small void creature popping out of existence: a soft deep pop with a short suck of air and a fading hum', 'death'],

  // ── Nagas and sea folk ───────────────────────────────────────────────────────
  nagaSpear: ['naga', 'Trident stab', 'A naga attacks.', 0.5, 'A trident thrust through the air: a sharp metallic whistle with a wet hiss', 'swing'],
  nagaHurt: ['naga', 'Hiss', 'A naga takes a hit.', 0.5, 'A serpent-person hissing in pain, wet and sharp', 'hit'],
  nagaDie: ['naga', 'Death', 'A naga falls.', 1.0, 'A sea creature dying: a gurgling hiss, a splash and a wet slap of a body on stone', 'death'],
  nagaVolley: ['naga', 'Water volley', 'A naga fires a water bolt.', 0.7, 'Bolts of water thrown: a quick watery whoosh and a splash', 'shoot'],

  // ── Wyverns, drakes and harpies ──────────────────────────────────────────────
  wyvernScreech: ['wyvern', 'Screech', 'A wyvern or harpy spots the hero.', 0.9, 'A flying reptile shrieking: a sharp rasping screech with a flap of leathery wings', 'alert'],
  wyvernBite: ['wyvern', 'Snap and claw', 'Every wyvern melee attack.', 0.6, 'A wyvern snapping and clawing: a quick leathery flap, a clack of teeth and a swipe of claws', 'swing'],
  wyvernHurt: ['wyvern', 'Hurt shriek', 'A wyvern takes a hit.', 0.5, 'A young dragon-like creature shrieking short and high as it is struck', 'hit'],
  wyvernDie: ['wyvern', 'Death crash', 'A wyvern falls.', 1.1, 'A flying reptile dying: a last pained screech, wings flapping weakly and a heavy thump on the ground', 'death'],
  harpyShot: ['wyvern', 'Feather volley', 'A harpy flings feathers.', 0.7, 'A harpy flinging a spread of sharp feathers: a rapid fluttering whoosh and a screech', 'shoot'],

  // ── Skeletons, cultists and the void ─────────────────────────────────────────
  boneSwing: ['undead', 'Rusty blade', 'A skeleton or cultist swings.', 0.5, 'A skeleton swinging a rusty blade: a dry whoosh with a rattle of bones', 'swing'],
  boneHurt: ['undead', 'Bone rattle', 'A skeleton takes a hit.', 0.5, 'Bones rattling and cracking as they are struck', 'hit'],
  boneDie: ['undead', 'Collapse', 'A skeleton falls.', 1.0, 'A skeleton collapsing: a cascade of bones clattering to the stone floor and a skull rolling to a stop', 'death'],
  cultistChant: ['undead', 'Dark chant', 'A cultist or necromancer casts.', 1.0, 'A hooded cultist murmuring a short dark incantation with a low unsettling hum and a quiet crackle of shadow', 'castShadow'],
  frostBreath: ['undead', 'Frost breath', 'A frost giant or thane breathes cold.', 1.0, 'A giant exhaling a freezing gust: a rushing icy wind with crystalline tinkling', 'castIce'],

  // ── Champion and elite stingers ──────────────────────────────────────────────
  championSting: ['rank', 'Champion appears', 'A champion wakes and turns to the hero.', 1.2, 'A short ominous brass and war-drum sting with a metallic shimmer, one hit, no melody', 'alert'],
  eliteSting: ['rank', 'Elite appears', 'An elite wakes and turns to the hero.', 1.6, 'A heavier ominous brass and drum sting with a deep rumble and a metallic ring, one hit, no melody', 'bossIntro'],
  championDeath: ['rank', 'Champion falls', 'A champion dies.', 1.0, 'A heavy armoured body collapsing with a deep thud, a metallic clatter and a short falling shimmer', 'deathBig']
}

export const IDS = Object.keys(ATTACKS)

/** Three directions per round, one per take. */
const DIRECTIONS = [
  ['natural and realistic, recorded as real foley, grounded', 'a little bigger, with a deep body and a fast decay', 'tighter and punchier, very dry, with a very fast attack and a quick decay'],
  ['rougher and grittier, with an organic physical texture', 'a clear short build-up followed by a sharp impact', 'cleaner and more restrained, less processed, with real material detail'],
  ['wetter and closer, intimate', 'slightly stylised and cartoon-like, playful, as in a fantasy video game', 'sharper, with high-frequency detail and bite']
]
export const TAKES = 3

export const promptFor = (id, n, round = 0, note = '') => {
  const a = ATTACKS[id]
  if (!a) throw new Error(`no sound "${id}"`)
  const fam = BOSSES[a[0]]
  const dir = DIRECTIONS[round % DIRECTIONS.length][n % TAKES]
  return `${a[4]}, ${dir}. Sounds of ${fam.palette}.${note ? ` ${note.trim().replace(/\.*$/, '.')}` : ''} ${STYLE}`
}
export const secondsFor = (id) => Math.max(0.5, ATTACKS[id][3])
export const influenceFor = (n) => [0.55, 0.7, 0.85][n % TAKES]
export const directionFor = (n, round = 0) => DIRECTIONS[round % DIRECTIONS.length][n % TAKES]
