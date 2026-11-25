// The boss-attack sound catalogue (roadmap #249): every attack the game's bosses make, one sound-designer brief each, and the
// three directions each is asked in. Built from the boss scripts (`src/game/sim/bosses/*.ts`), so it names the attacks as the
// fights play them. `today` is the game's own sound for it right now (a `SfxName`, shown beside the takes to compare).
//
// The prompts follow what works with ElevenLabs' sound-effect model (see sounds-rework-needed.md): describe the SOURCE, the
// ACTION, the MATERIAL and the SPACE, not the feeling; one isolated sound; no music, no voice, no background noise.

/** What every brief ends with. */
export const STYLE = 'One isolated game sound effect, foley style, close microphone, no music, no voices, no background noise.'

/** A boss: who it is, where it is met, and the material its sounds are made of (so one boss's attacks sound related). */
export const BOSSES = {
  tusker: { name: 'Goblin King and Tusker', where: 'Goldfield Hollows', palette: 'wood, bone, leather and a heavy tusked boar' },
  warden: { name: 'Bore Mole (was the Tunnel Warden)', where: 'Smugglers’ Undercroft', palette: 'a huge mole with a steel drill: grinding steel, loose earth and cave stone' },
  skyfire: { name: 'Skyfire, the Void Dragon', where: 'Dragonspine Peak', palette: 'a huge dragon, leathery wings, roaring flame and dark void energy' },
  hellgate: { name: 'Hellgate, the Arch-Demon', where: 'Dread Fortress', palette: 'a demon’s huge iron blade, brimstone and roaring hellfire' },
  shatterlake: { name: 'Frost Jarl', where: 'Frostpeak Tundra', palette: 'a giant armoured warrior, ice, frozen lake and a heavy war hammer' },
  chimera: { name: 'The Chimera', where: 'Wildwood', palette: 'a lion, a goat and a serpent: animal, fur, frost and venom' },
  centaur: { name: 'Centaur Warchief', where: 'Outskirts', palette: 'galloping hooves, leather, wood, bowstrings and spears' },
  cyclops: { name: 'The Cyclops', where: 'Ironhold Mines', palette: 'a stone giant, boulders, timber beams and a red energy eye' },
  sphinx: { name: 'The Sphinx', where: 'Sunken Temple', palette: 'a great lion’s claws, swirling desert sand and temple stone' },
  leviathan: { name: 'The Leviathan', where: 'Void Citadel', palette: 'a giant sea beast, deep water, wet stone and bubbles' },
  hydra: { name: 'The Hydra', where: 'Dread Fortress moat', palette: 'giant serpent heads, wet flesh, hissing, venom and fire' },
  elderDragon: { name: 'The Elder Dragon', where: 'The Rift (final fight)', palette: 'an ancient colossal dragon, thundering wings, deep fire and void energy' },
  grove: { name: 'The Elder Treant', where: 'Whispering Woods', palette: 'living ancient wood, creaking timber, roots and leaves' },
  brood: { name: 'Brood Mother', where: 'The spider ways', palette: 'a giant spider, clicking legs, sticky web and crumbling earth' },
  mimic: { name: 'The Mimic', where: 'Treasure chests', palette: 'a wooden treasure chest, iron bands and loose coins' }
}

/**
 * id → [boss, attack, when it plays in the fight, seconds, the brief, today's sound ('' = none of its own)].
 * The ids are the names a picked take is installed under (`install.mjs`).
 */
export const ATTACKS = {
  // ── The Goblin King and Tusker ───────────────────────────────────────────────
  tuskerPaw: ['tusker', 'Paws the ground', 'The wind-up of the charge: Tusker scrapes the dirt for 1.2 s.', 1.4, 'A huge armoured boar scraping and pawing its hooves on packed dirt, snorting heavily through its nose, tension building before a charge', 'telegraph'],
  tuskerCharge: ['tusker', 'Gore charge', 'Tusker runs the lane to the wall.', 1.8, 'A massive armoured boar charging: heavy hooves pounding on dirt and accelerating, rattling armour plates, snorting', 'swingHeavy'],
  tuskerGore: ['tusker', 'Gore and pin', 'The hero is caught and pinned to the wall.', 1.0, 'A giant tusked boar ramming a person against a wooden palisade: a crunching impact, splintering timber and a short grunt', 'quake'],
  tuskerDaze: ['tusker', 'Rams the rock (dazed)', 'A missed charge: Tusker hits the rock and stands dazed.', 1.4, 'A huge boar skull hitting solid rock head-on: one dull massive crack, rocks rattling, a groggy snort and wobbling hooves', 'quake'],
  warHorn: ['tusker', 'War horn', 'At 75 %: the King blows his horn and goblins come running.', 1.6, 'A crude goblin war horn made of a bone horn, one rough low wavering blast, outdoors, with a short natural echo', 'summon'],
  kingBombs: ['tusker', 'Bomb barrage', 'The King throws bombs from Tusker’s back.', 1.5, 'Small black-powder bombs landing in dirt with hissing fuses, then going off one after another with crackling bangs and thrown soil', 'explode'],
  kingLeap: ['tusker', 'The King leaps off', 'At 50 %: he leaps off and lands with a shockwave.', 1.3, 'A heavy armoured brute leaping off an animal and landing: a clank of armour, then a ground-shaking boom with dust', 'quake'],
  kingDash: ['tusker', 'Triple dash', 'On foot, the King dashes along three lanes.', 0.8, 'A heavy goblin warrior dashing forward: fast scuffing boots on dirt and a heavy club whoosh', 'swingHeavy'],
  kingSpin: ['tusker', 'Club spin', 'The King spins his club around himself.', 1.2, 'A giant spiked wooden club spinning in a wide circle: a long low whoosh with a woody whirr', 'swingHeavy'],
  kingBombRing: ['tusker', 'Bomb ring', 'A ring of bombs lands round the hero.', 1.6, 'A ring of bombs landing in a circle and exploding in a rolling sequence: several thumps, then overlapping bangs and dirt falling', 'explode'],
  roarTusker: ['tusker', 'Roar (phase change)', 'The King and his boar rage at the phase lines.', 1.8, 'A giant boar squealing and bellowing with a goblin’s guttural war cry mixed in, rough and animal', 'roar'],

  // ── The Tunnel Warden ────────────────────────────────────────────────────────
  drillWind: ['warden', 'Drill spins up', 'Wind-up of the drill run.', 1.4, 'A heavy mechanical drill spinning up: iron gears whining and rising in pitch, chains rattling', 'telegraph'],
  drillRun: ['warden', 'Drill run', 'He bores down the lane at the hero.', 1.8, 'A huge drill bit boring along rock at speed: a grinding screech of steel on stone, showers of sparks, a deep rumble', 'swingHeavy'],
  drillJam: ['warden', 'Drill jams in the rock', 'A missed run into plain rock.', 1.3, 'A big drill hitting solid rock and jamming: a heavy clang, a grinding stall, then metal rattling and settling', 'quake'],
  wardenSlam: ['warden', 'Ground slam', 'Between runs he slams the floor round him.', 1.2, 'A massive iron fist hammering a stone floor: a sub-bass boom, cracking stone and debris skittering, short tail', 'quake'],
  rockfall: ['warden', 'Rockfall from the roof', 'Below half health the roof sheds rock.', 1.6, 'Chunks of rock and dust falling from a cave ceiling and crashing onto stone: crumbling, then several heavy thuds', 'explode'],
  pillarFall: ['warden', 'Rotten pillar topples', 'Also in Tusker’s fight: the pillar breaks, the roof comes down.', 2.0, 'A rotten stone pillar toppling and breaking apart: groaning stone, a loud crack, a heavy crash and rubble rolling', 'quake'],
  // The Bore Mole's own five (#251): its dive, the tunnelling under the floor, the rise, the stone cage and the cone of drills.
  moleBore: ['warden', 'Bore opens the hole', 'The mole points its drill at the floor and bores a hole to dive into (each dive).', 1.6, 'A huge steel drill boring down into packed earth: a rising grinding whine, cracking rock, dirt pouring away, ending in a deep gulping thud as a heavy body drops in', 'quake'],
  moleBurrow: ['warden', 'Tunnelling under the floor', 'The mound runs under the stone toward the hero.', 1.8, 'A big animal tunnelling fast under the ground: a deep rolling rumble, earth heaving and crumbling, small stones skittering above, steady and heavy', 'quake'],
  moleRise: ['warden', 'Rises under the hero', 'The mole breaks up out of the floor, drill first (the wide blow).', 1.5, 'A giant drill bursting up out of the ground: a violent eruption of earth and stone, a shrieking steel whirr, debris raining down and a deep boom', 'explode'],
  moleCage: ['warden', 'Stone cage', 'The slam raises a ring of stone spires round the hero for three seconds.', 1.6, 'A ring of jagged stone spires thrusting up out of the ground one after another: sharp cracking rock, a deep rumble, heavy stone knocks, then still', 'quake'],
  moleDrills: ['warden', 'Cone of drills', 'The mole fires five bore heads in a cone.', 1.3, 'Several small steel drill bits fired at once and spinning through the air: a burst of sharp whirring whooshes with a metallic zing, fanning out and fading', 'shoot'],
  roarWarden: ['warden', 'Roar (phase change)', 'The Warden rages.', 1.7, 'A huge brute bellowing, a deep chesty growl with a metallic rattle from heavy armour', 'roar'],

  // ── Skyfire, the Void Dragon ─────────────────────────────────────────────────
  skyBreath: ['skyfire', 'Sweeping breath', 'The cone shows 1.3 s, then fire sweeps across it.', 2.2, 'A dragon sweeping a long stream of fire: roaring flame with a deep rumble and crackling embers, building then fading', 'fire'],
  skyStomp: ['skyfire', 'Stomp', 'A basic grounded attack.', 0.9, 'A colossal dragon foot stomping: a heavy ground thump with falling rubble', 'quake'],
  skyBite: ['skyfire', 'Bite', 'A basic grounded attack.', 0.8, 'A huge reptilian jaw snapping shut with a wet crunch and a low growl', 'swingHeavy'],
  skyTakeoff: ['skyfire', 'Takes off', 'At 60 %: it climbs out of reach.', 2.0, 'A giant dragon taking off: powerful leathery wingbeats, strong gusts of wind and a deep roar', 'roar'],
  skyStrafe: ['skyfire', 'Strafing run', 'It dives along a lane breathing fire.', 2.0, 'A dragon diving low and strafing: a whooshing flyby with a rush of fire and beating wings', 'fire'],
  skyCrash: ['skyfire', 'Crash landing', 'Its shadow grows, then it crashes down dazed.', 2.2, 'A giant dragon crash-landing: a huge impact boom, rock shattering, a long tail of debris and a pained groan', 'quake'],
  roarSkyfire: ['skyfire', 'Roar (enrage)', 'At 30 % and 15 %.', 2.0, 'A dragon roaring: a deep resonant reptilian roar with a rasping fiery breath', 'roar'],

  // ── Hellgate, the Arch-Demon ─────────────────────────────────────────────────
  swordWave: ['hellgate', 'Sword wave', 'A wall of fire runs down a lit lane.', 1.7, 'A giant demonic greatsword slashing the ground and sending a wall of fire racing along it: a heavy blade whoosh then a roaring surge of flame', 'swingHeavy'],
  hellPillars: ['hellgate', 'Hellfire pillars', 'Pillars of fire step out toward the hero.', 1.6, 'Pillars of hellfire erupting from cracked ground one after another: roaring gouts of flame, brimstone crackle, ground cracking', 'explode'],
  diveLeap: ['hellgate', 'Dive: leaps away', 'It leaps out of reach; its shadow hunts the hero.', 1.1, 'A huge demon leaping high: a powerful push-off from stone and a rising rush of wind that fades away', 'swingHeavy'],
  diveCrash: ['hellgate', 'Dive: blade sticks', 'The blade crashes into the stone and sticks (the window).', 1.8, 'A colossal sword stabbing into stone from above: a huge crash, stone cracking, then the blade ringing and creaking as it is stuck', 'quake'],
  hellGate: ['hellgate', 'The Gate closes', 'At 55 %: a ring of hellfire closes in.', 2.4, 'A ring of hellfire igniting and closing in: a roaring circular fire swell with a dark demonic rumble, rising', 'summon'],
  impsThrough: ['hellgate', 'Imps come through', 'Two imps come through the fire.', 1.4, 'A fiery portal tearing open: crackling flame, a low demonic rumble and small clawed things scampering through', 'summon'],
  roarHellgate: ['hellgate', 'Roar (phase change)', 'The Arch-Demon rages.', 2.0, 'A giant demon roaring: a deep distorted growl with a burning rasp, low and menacing', 'roar'],

  // ── Frost Jarl ───────────────────────────────────────────────────────────────
  hammerfall: ['shatterlake', 'Hammerfall', 'The hammer comes down where the hero stood.', 1.4, 'A giant war hammer coated in ice slamming into a frozen floor: a deep boom with ice cracking outward', 'quake'],
  iceSpikes: ['shatterlake', 'Ice spikes burst up', 'A row of spikes bursts across the circle.', 1.4, 'A row of ice spikes bursting out of the ground: sharp cracking, glassy crystals growing, a splintering rush', 'ice'],
  shoulderCharge: ['shatterlake', 'Shoulder charge', 'He runs the lane and throws aside whoever he meets.', 1.6, 'A huge armoured giant charging: heavy boots pounding on ice, clanking armour, a grunt of effort', 'swingHeavy'],
  spikeShatter: ['shatterlake', 'Spike shatters (dazed)', 'He hits an ice spike: it shatters and he is stunned.', 1.3, 'A big ice spike shattering as a giant body smashes into it: a glass-like crash and shards tinkling across ice', 'ice'],
  lakeBreak: ['shatterlake', 'The ice breaks', 'At 50 %: he smashes the lake.', 2.2, 'A frozen lake cracking open: a deep booming crack, huge ice sheets splitting apart and water gurgling underneath', 'quake'],
  glacier: ['shatterlake', 'Rolling glacier', 'A wall of ice grinds across the field.', 2.5, 'A wall of ice grinding across the ground: a deep rumble, creaking and groaning ice, slowly rising in intensity', 'quake'],
  roarShatterlake: ['shatterlake', 'Roar (phase change)', 'The Jarl bellows.', 1.8, 'A giant frost warrior bellowing a deep guttural war cry, chesty and cold, breath hissing', 'roar'],

  // ── The Chimera ──────────────────────────────────────────────────────────────
  chimGlow: ['chimera', 'A head glows', 'Wind-up: the head about to strike glows 0.8 s.', 0.9, 'A creature gathering elemental energy: a low rising hum with a faint crackle and a held breath', 'telegraph'],
  chimPounce: ['chimera', 'Lion pounce', 'The lion pounces down a lane.', 1.2, 'A huge lion pouncing: a short throaty snarl and heavy paws landing on dirt with a thud', 'swingHeavy'],
  chimFrost: ['chimera', 'Goat frost breath', 'The goat breathes a cone of frost.', 1.5, 'A beast exhaling a cone of frost: a cold hissing blast with icy crackle and a rattling cold wind', 'ice'],
  chimSpit: ['chimera', 'Serpent venom spit', 'The tail spits a lob that leaves a poison pool.', 1.3, 'A serpent spitting a glob of venom: a wet hiss, a spit, a splat and then a bubbling toxic pool', 'poison'],
  chimTail: ['chimera', 'Tail cut off', 'At 30 %: a shockwave, the serpent fights alone.', 1.6, 'A thick serpent tail being severed: a wet slice, a heavy thud, a shockwave boom and a hissing shriek', 'quake'],
  roarChimera: ['chimera', 'Roar (phase change)', 'Lion, goat and serpent together.', 1.9, 'A three-headed beast: a lion’s roar layered with a goat’s bleating scream and a serpent’s hiss', 'roar'],

  // ── Centaur Warchief ─────────────────────────────────────────────────────────
  centVolley: ['centaur', 'Arrow volley', 'It keeps its distance and shoots.', 1.2, 'A centaur archer loosing a volley: several heavy bowstring twangs and arrows whistling away', 'shootBow'],
  centRain: ['centaur', 'Arrow rain', 'Arrows fall on circles round the hero.', 1.5, 'Many arrows raining down: a descending whistle and then dozens thudding into dirt', 'shootBow'],
  centTrample: ['centaur', 'Trample', 'Close in and it runs straight through.', 1.5, 'A centaur galloping: fast powerful hooves thundering on hard ground with a short whinny, rushing past', 'swingHeavy'],
  centSpears: ['centaur', 'Spear throw', 'At 60 %: spears down three lanes.', 1.0, 'Three heavy spears thrown: whooshing through air and thudding deep into the ground', 'swingHeavy'],
  centRear: ['centaur', 'Rears up', 'At 30 %: it rears before every charge.', 1.4, 'A huge horse body rearing up: a loud whinny, hooves pawing the air, a snort and then slamming down', 'telegraph'],
  wagonSmash: ['centaur', 'Smashes a hay wagon', 'A charge into a wagon: the Warchief is stunned.', 1.3, 'A wooden hay wagon smashed by a charging animal: splintering wood, creaking axles and hay thrown about', 'quake'],
  roarCentaur: ['centaur', 'War cry', 'The Warchief rallies.', 1.6, 'A centaur war cry: a horse’s whinny blended with a deep human battle shout, rough and wild', 'roar'],

  // ── The Cyclops ──────────────────────────────────────────────────────────────
  boulderLob: ['cyclops', 'Hurls a boulder', 'The circle shows where it lands.', 1.2, 'A giant lifting and hurling a boulder: a grunt of effort and a heavy rock whoosh', 'swingHeavy'],
  boulderLand: ['cyclops', 'Boulder lands', 'A miss opens the eye.', 1.2, 'A huge boulder crashing onto the ground: a deep thud, rock cracking and rubble rolling', 'quake'],
  eyeBeam: ['cyclops', 'Eye beam', 'A lit lane, then it sweeps 90°.', 2.2, 'A huge eye charging and firing a sweeping red energy beam: a rising whine then a sizzling roaring blast of energy', 'beam'],
  beamBreak: ['cyclops', 'Support beam breaks', 'A charge into a beam: rocks come down.', 1.6, 'A thick timber support beam snapping and rocks falling from a mine ceiling: a loud wood crack, then crumbling and thuds', 'quake'],
  blindRage: ['cyclops', 'Blind rage', 'At 30 %: it stomps toward the last noise.', 1.6, 'A blinded giant stomping and swinging wildly: heavy footsteps shaking the ground, a growl and a huge swish', 'roar'],
  roarCyclops: ['cyclops', 'Roar (phase change)', 'The Cyclops bellows.', 1.8, 'A one-eyed giant bellowing: a vast deep guttural roar with stony resonance', 'roar'],

  // ── The Sphinx ───────────────────────────────────────────────────────────────
  sphClaw: ['sphinx', 'Claw cone', 'A claw swipe at whoever comes close.', 0.9, 'A giant lion’s claws swiping: a fast heavy whoosh with a scrape of claws on stone', 'swingHeavy'],
  sphSand: ['sphinx', 'Sand barrage', 'Circles of sand come down round the hero.', 1.5, 'Sand whipped into a circle and slamming down: a rushing swirl of hissing sand and a heavy thump', 'explode'],
  sphAcolytes: ['sphinx', 'Sand acolytes appear', 'At 30 %: two sand-spinning acolytes.', 1.4, 'Swirling sand whirling up into two figures with soft chimes: a hissing sand vortex and a gentle metallic shimmer', 'summon'],
  roarSphinx: ['sphinx', 'Roar (phase change)', 'She roars; her attacks come quicker.', 1.8, 'A great lion’s roar with a regal rasp, dry and echoing in a stone temple', 'roar'],

  // ── The Leviathan ────────────────────────────────────────────────────────────
  levSurface: ['leviathan', 'Surfaces', 'Bubbles show the spot, then it surfaces.', 1.6, 'A giant sea beast surfacing: bubbling water rising, a heavy splashing eruption and a low groan', 'explode'],
  levBite: ['leviathan', 'Bite', 'It bites whoever stands at the island’s edge.', 1.0, 'A huge jaw crunching shut out of the water: a big splash, a crunch and water pouring off', 'swingHeavy'],
  tidalWave: ['leviathan', 'Tidal wave', 'Every 14 s a wave crosses the hall.', 2.5, 'A big tidal wave rushing across a stone hall: a deep roaring water rush building to a crash', 'explode'],
  islandSink: ['leviathan', 'Island sinks', 'At 60 %: islands sink one by one.', 1.6, 'A stone island sinking into water: grinding stone, a gurgling gulp and bubbling', 'quake'],
  levGrab: ['leviathan', 'Grab', 'At 30 %: bubbles rise under the hero and it grabs.', 1.4, 'A massive creature grabbing from beneath the water: water bursting upward, a squeezing grip and bubbles', 'summon'],
  roarLeviathan: ['leviathan', 'Roar (phase change)', 'The Leviathan rises and bellows.', 1.9, 'A gigantic sea monster bellowing: a deep whale-like groan with a rough watery growl', 'roar'],

  // ── The Hydra ────────────────────────────────────────────────────────────────
  hydraSlam: ['hydra', 'Head slam', 'A head slams down in a circle.', 1.0, 'A giant serpent head slamming into stone: a heavy thud with a wet hiss', 'quake'],
  hydraVenom: ['hydra', 'Venom spit', 'A head spits venom at the hero.', 1.2, 'A giant snake spitting venom: a hiss, a wet spit, a splat and bubbling acid', 'poison'],
  hydraFire: ['hydra', 'Fire spit', 'A head spits fire at the hero.', 1.2, 'A serpent head spitting a fireball: a hissing intake, a whoomph and flames crackling where it lands', 'explode'],
  hydraCut: ['hydra', 'Head cut off', 'A head falls; a stump remains.', 1.2, 'A giant serpent head being severed: a wet crunch, a pained hiss and a heavy thud', 'hit'],
  hydraRegrow: ['hydra', 'Two heads regrow', 'A stump regrows two heads in 8 s.', 1.6, 'Two serpent heads growing out of a stump: wet stretching sinew, bubbling flesh and rising hissing', 'summon'],
  hydraSear: ['hydra', 'Stump seared shut', 'Fire reaches a stump.', 1.0, 'Flames searing a stump shut: a violent sizzle of burning flesh and a hiss of steam', 'fire'],
  brazierSpill: ['hydra', 'Brazier knocked over', 'A slam reaches a brazier: burning coals spill.', 1.2, 'A metal brazier knocked over: a clang, burning coals spilling and a whoosh of flame', 'fire'],
  roarHydra: ['hydra', 'Roar (phase change)', 'The heads rage.', 1.9, 'Several giant snakes hissing and screeching together, a wet rasping chorus with a deep growl', 'roar'],

  // ── The Elder Dragon ─────────────────────────────────────────────────────────
  edBreath: ['elderDragon', 'Sweeping breath', 'On the ground: the cone shows, then it sweeps.', 2.4, 'An ancient colossal dragon breathing a vast sweeping stream of fire: a deep roaring blast with a massive rumble and crackling embers', 'fire'],
  edTail: ['elderDragon', 'Tail swipe', 'At whoever stands behind it.', 1.0, 'A huge dragon tail swiping: a heavy whoosh with a crack of scales across stone', 'swingHeavy'],
  edGust: ['elderDragon', 'Wing gust', 'Throws everyone near 6 m back.', 1.3, 'A giant dragon beating its wings once: a powerful thump of leathery wings and a blast of wind', 'swingHeavy'],
  edRuneBreak: ['elderDragon', 'Rune stone breaks', 'A rune stone takes the breath, breaks after two.', 1.3, 'A magic rune stone cracking and breaking under dragon fire: a stone crack, a magical fizzle and shards falling', 'quake'],
  edMeteor: ['elderDragon', 'Meteors', 'Meteors rain round the hero while it breathes from the air.', 1.5, 'Meteors raining down: a descending whistle then fiery impacts thumping the ground', 'explode'],
  edVoidRing: ['elderDragon', 'The void ring closes', 'At 40 %: a ring of void closes to nine metres.', 2.2, 'A ring of dark void energy closing in: a deep humming swell with a crackle, rising and tightening', 'summon'],
  edRiftPull: ['elderDragon', 'The rift pulls it back', 'At 15 %: it hangs rooted for 30 s.', 2.5, 'A rift tearing open in the sky and pulling at a dragon: a deep ripping void drone, wind sucked inward and a rising strain', 'summon'],
  edVoidShards: ['elderDragon', 'Void shards fall', 'Shards fall round the hero while it hangs.', 1.4, 'Dark crystal shards falling and shattering: sharp glassy impacts over a low void hum', 'ice'],
  roarElderDragon: ['elderDragon', 'Roar (phase change)', 'The Elder Dragon roars.', 2.4, 'An ancient colossal dragon roaring: a vast deep resonant roar with a long rumbling tail, shaking the air', 'roar'],

  // ── The Elder Treant ─────────────────────────────────────────────────────────
  treantSlam: ['grove', 'Slam', 'A wooden fist on the ground.', 1.2, 'A giant living tree slamming a huge wooden fist into earth: a woody boom with cracking branches', 'quake'],
  treantRoots: ['grove', 'Root volley', 'Roots burst out of the ground in a line.', 1.4, 'Thick roots bursting out of the ground in a line: earth ripping, wood creaking and snapping', 'quake'],
  treantMend: ['grove', 'Shaman beam mends it', 'A green beam from a shaman heals the treant.', 1.4, 'A green healing beam connecting to an ancient tree: a soft rising magical hum with leaves rustling', 'heal'],
  roarTreant: ['grove', 'Roar (phase change)', 'The treant groans in rage.', 1.8, 'An ancient giant tree groaning in rage: a long deep creaking of wood with a hollow wooden moan', 'roar'],

  // ── The Brood Mother ─────────────────────────────────────────────────────────
  broodJump: ['brood', 'Bounce', 'She bounces onto the spot the hero stood on.', 1.0, 'A giant spider landing after a jump: a heavy thump with a clatter of hard legs on dirt', 'quake'],
  broodRun: ['brood', 'Retreat', 'She backs away across the clearing, quick.', 1.0, 'A giant spider’s legs skittering very fast over dry ground: rapid clicking and scraping', 'swingHeavy'],
  webLay: ['brood', 'Lays webs', 'Three webs on the ground slow whoever stands in them.', 1.0, 'Thick sticky web shot onto the ground: a wet stringy thwip and a stretchy sticky splat', 'summon'],
  broodCall: ['brood', 'Brood call', 'Up to six spiderlings crawl out of the ground.', 1.8, 'A spider’s chittering call and many small creatures crawling up out of dirt: clicking chitters and crumbling earth', 'summon'],
  spiderlingPounce: ['brood', 'Spiderling pounces', 'A spiderling crouches and jumps with no warning.', 0.6, 'A small spider crouching and pouncing: a quick skitter, a tiny leap and a wet little splat', 'hit'],
  roarBrood: ['brood', 'Roar (phase change)', 'The Brood Mother shrieks.', 1.7, 'A giant spider shrieking: a high rasping hiss and clicking chitter, harsh and rattling', 'roar'],

  // ── The Mimic ────────────────────────────────────────────────────────────────
  mimicHop: ['mimic', 'Hop (bounce 1)', 'The first of three bounces.', 0.5, 'A heavy wooden chest landing with a thud and a rattle of loose coins and hinges', 'mimicHop'],
  mimicBigHop: ['mimic', 'Bigger hop (bounce 2)', 'The second, wider bounce.', 0.7, 'A heavy wooden chest landing hard after a bigger hop: a deeper thud, iron bands rattling and coins spilling', 'mimicHop'],
  mimicCrash: ['mimic', 'High leap (bounce 3)', 'A high slow leap that crashes hard.', 1.1, 'A wooden chest crashing down from a high leap: a huge splintering thud, iron bands clanking and a flurry of coins', 'mimicLeap']
}

export const IDS = Object.keys(ATTACKS)

/** Three directions per round, one per take: what makes take 1, 2 and 3 three different jobs of the same brief. */
const DIRECTIONS = [
  ['natural and realistic, recorded as real foley, grounded', 'heavier and bigger, with a deep low end and a longer natural tail', 'tighter and punchier, dry, with a very fast attack and a quick decay'],
  ['rougher and grittier, with an organic physical texture', 'more dramatic: a clear build-up followed by a powerful impact', 'cleaner and more restrained, less processed, with real material detail'],
  ['wetter and more visceral, close and intimate', 'wider and more spacious, as if heard in a large hall', 'sharper and more aggressive, with high-frequency detail and bite']
]
export const TAKES = 3

/** The text asked of the model for take `n` (0-based) of attack `id`, round `round`; `note` is the player's own correction on a reroll. */
export const promptFor = (id, n, round = 0, note = '') => {
  const a = ATTACKS[id]
  if (!a) throw new Error(`no attack "${id}"`)
  const boss = BOSSES[a[0]]
  const dir = DIRECTIONS[round % DIRECTIONS.length][n % TAKES]
  return `${a[4]}, ${dir}. Sounds of ${boss.palette}.${note ? ` ${note.trim().replace(/\.*$/, '.')}` : ''} ${STYLE}`
}
/** Seconds asked for (the model's shortest is half a second). */
export const secondsFor = (id) => Math.max(0.5, ATTACKS[id][3])
/** How closely the model follows the brief: the three takes ask for different firmness. */
export const influenceFor = (n) => [0.55, 0.7, 0.85][n % TAKES]
/** The direction take `n` (0-based) of `round` was asked in, for the report. */
export const directionFor = (n, round = 0) => DIRECTIONS[round % DIRECTIONS.length][n % TAKES]
