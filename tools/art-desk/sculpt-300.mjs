#!/usr/bin/env node
// ─── #300: concept sheets for the sculpted characters ────────────────────────
//
// node tools/art-desk/sculpt-300.mjs [--only id,id] [outDir]      (outDir defaults to art-3d/sculpt/concepts)
//
// Paints, on the Art Desk's own Gemini window (its profile, usage ledger and spacing), one turnaround sheet per character
// (front, side, back, in an A-pose) in the style art-style.md describes: what a sculpt in Blender aims for. The style text is
// read from that file's prompt block, so the document is the one source. The attached picture is the character as the game
// has it today, for who it is and its colours only. Delete a sheet to have it painted again.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { loadConfig } from './config.mjs'
import { Gemini } from './gemini.mjs'
import { ledger } from './usage.mjs'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
const args = process.argv.slice(2)
const flag = (n) => { const i = args.indexOf(n); if (i < 0) return null; const v = args[i + 1]; args.splice(i, 2); return v }
const only = flag('--only')?.split(',')
const outDir = resolve(args.find(a => !a.startsWith('--')) ?? join(ROOT, 'art-3d/sculpt/concepts'))
mkdirSync(outDir, { recursive: true })

const doc = readFileSync(join(ROOT, 'art-style.md'), 'utf8')
const style = /<!-- art-desk:begin -->([\s\S]*?)<!-- art-desk:end -->/.exec(doc)?.[1].trim()
if (!style) throw new Error('art-style.md has no prompt block')

export const CHARACTERS = [
  {
    id: 'hero-m',
    ref: 'art-3d/tripo/inputs/hero-m.png',
    who: `the boy hero of my game: messy chestnut-brown hair in thick spikes, thick brows, a determined look; a royal-blue tunic to
the thighs with a gold collar trim, short sleeves and a slanted hem; a very wide brown leather belt with a big square gold buckle;
one brown leather shoulder pad on his right shoulder with a strap across the chest; big brown leather bracers; dark blue
trousers; huge brown leather boots with turned-down cuffs; a short red cape with a thick rolled collar`
  },
  {
    id: 'enemy-goblin',
    ref: 'art-3d/sculpt/concepts/ref-goblin.png',
    who: `a goblin thief, a small sneaky enemy: bright leaf-green skin, bald, a wide flat head with very long pointed ears sticking
out sideways (a notch torn out of one), a heavy brow over small yellow eyes, a long hooked nose, a wide jaw with two blunt teeth
sticking up over the lip; hunched, with a round belly; a ragged brown leather vest open over the belly, a rust-orange cloth sash
with a loose hanging end round the waist, a small loot pouch on the hip, ragged dark brown short trousers, big wrapped leather
bracers, big bare green feet with three toes and cloth wraps round the ankles`
  },
  {
    id: 'look-trainerPyro',
    ref: 'art-3d/sculpt/looks/look-trainerPyro.png',
    who: `a fire mage, a woman teacher: a warm determined face, auburn hair showing under a deep pointed ember-red hood; a long heavy red robe to the ankles, darker red in the skirt, flaring at the hem, with broad gold trim on the hem, the wide sleeves and down the front; a wide brown leather belt with a gold flame-shaped buckle and a rust sash; bare hands, small brown leather boots peeking out under the hem`
  },
  {
    id: 'look-trainerAegis',
    ref: 'art-3d/sculpt/looks/look-trainerAegis.png',
    who: `a veteran knight, a teacher: an open-faced polished steel helmet with gold edges, a brow band and a gold crest, a square jaw, heavy brows; massive steel plate armour, a big breastplate with gold trim, huge rounded steel shoulder plates edged in gold, thick steel bracers and gauntlets, a wide belt with a gold sun buckle, steel tassets over grey-blue trousers, heavy steel boots with gold toe rims; a royal-blue cape from the shoulders to the heels`
  },
  {
    id: 'look-sbMasterBeastcaller',
    ref: 'art-3d/sculpt/looks/look-sbMasterBeastcaller.png',
    who: `a beast master, an old ranger and teacher: weathered tanned face, long silver hair and a full silver beard, a hood made of a grey wolf's pelt with the wolf's ears standing up; a moss-green leather tunic with leaf-green trim, a strap across the chest with bone and claw charms, a fur collar over the shoulders, a wide brown belt with a bone buckle, dark brown trousers, big brown leather bracers with fur cuffs, heavy fur-topped leather boots, a long ragged brown cloak to the heels`
  },
  {
    id: 'look-sbMasterIronmonk',
    ref: 'art-3d/sculpt/looks/look-sbMasterIronmonk.png',
    who: `a martial arts master, a teacher: an old but mighty man, bald, bushy white brows, a long pointed white beard and moustache; a jade-green sleeveless wrap tunic with dark green edges crossed over the chest, a broad dark green sash knotted at the hip with hanging ends, muscular bare arms, white cloth wraps round forearms and fists, loose grey trousers gathered under the knee, cloth wraps round the shins, bare feet in simple straw sandals, a necklace of big wooden prayer beads`
  },
  {
    id: 'look-sfShadow',
    ref: 'art-3d/sculpt/looks/look-sfShadow.png',
    who: `a rogue, a sly young woman teacher: a dark charcoal hood over red-brown hair, a sharp clever face with a half smile; fitted dark olive-green leather armour with sage-green edging, layered leather shoulder pads, a strap across the chest with small throwing knives and pouches, a wide black-brown belt with two empty sheaths, dark trousers with leather knee pads, dark leather bracers and fingerless gloves, tall soft dark boots with folded cuffs, a short-hooded dark olive cloak to the heels with a jagged hem`
  },
  {
    id: 'enemy-wolf',
    ref: 'art-3d/sculpt/looks/enemy-wolf-side.png',
    who: `a big grey wolf, a monster of my game: a lean powerful body, deep chest, high shoulders, blue-grey fur darker along the back and pale on the belly, throat and muzzle; a jagged mane of thick pointed fur wedges down the neck and shoulders, a bushy tail with a pale tip, sharp upright ears, a long square muzzle with bared fangs, burning amber eyes under a heavy brow, big paws with blunt claws`, beast: true
  },
  {
    id: 'enemy-wolfPup',
    ref: 'art-3d/sculpt/looks/enemy-wolfPup-side.png',
    who: `a wolf pup, a small wild animal of my game: light blue-grey fluffy fur, darker along the back and nearly white on the belly and muzzle; a round head too big for its body, short blunt muzzle, big upright ears, amber eyes, a scruffy little mane of a few thick fur wedges, a stubby fluffy tail, short thick legs and paws too big for it; scrappy and feisty`, beast: true
  },
  {
    id: 'enemy-denBear',
    ref: 'art-3d/sculpt/looks/enemy-denBear-side.png',
    who: `a big brown she-bear, a wild animal of my game: a massive heavy body with a high hump of muscle over the shoulders, a broad low-carried head with a short square muzzle, small round ears and a heavy brow over small dark eyes; warm dark-brown shaggy fur in thick pointed wedges on the neck, shoulders and haunches, darker along the back and on the legs, a lighter tan muzzle and chest; pillar-thick legs, very broad paws with long pale claws, a stub of a tail`, beast: true
  },
  {
    id: 'look-bandit',
    ref: 'art-3d/sculpt/looks/look-bandit.png',
    who: `a bandit raider, a brutish highwayman: a red bandana tied round the head with its knot and tails at the back, stubble, a scar, a broken nose and a mean scowl; a rust-red padded leather jerkin with dark leather trim, a strap across the chest, one crude leather shoulder pad, a wide dark belt with an iron buckle, dark brown trousers, big dark leather bracers and gloves, heavy dark leather boots`
  },
  {
    id: 'look-banditArcher',
    ref: 'art-3d/sculpt/looks/look-banditArcher.png',
    who: `a bandit archer, a lean outlaw: a deep moss-green hood with a short shoulder cape, a dark cloth over the mouth and chin, narrow eyes; an olive-green leather jerkin with dark trim, a quiver of red-feathered arrows on the back with its strap across the chest, a wide dark belt with a pouch, brown trousers, a long leather arm guard, dark gloves, dark leather boots`
  },
  {
    id: 'look-banditArcherSkull',
    ref: 'art-3d/sculpt/looks/look-banditArcherSkull.png',
    who: `a bandit archer in a white bone skull mask that covers the whole face, with blond tousled hair in thick spikes above it; an olive-green leather jerkin with dark trim, a quiver of arrows on the back with its strap across the chest, a wide dark belt with a pouch, brown trousers, a long leather arm guard, dark gloves, dark leather boots`
  },
  {
    id: 'look-banditChief',
    ref: 'art-3d/sculpt/looks/look-banditChief.png',
    who: `the chief of the bandits, a huge brute: a bald scarred head in an iron-banded leather cap with two big curved ivory horns, a thick dark-brown braided beard, a furious scowl; a dark red leather coat with iron studs and dark trim, a fur collar, two massive layered leather and iron shoulder plates, a very wide belt with a skull buckle, dark trousers, big iron-banded bracers, heavy boots with iron toes, a torn dark-red cape to the heels`
  },
  {
    id: 'look-goblinShaman',
    ref: 'art-3d/sculpt/looks/look-goblinShaman.png',
    who: `a goblin shaman, a small sneaky witch doctor: dark green skin, very long pointed ears sticking out sideways, a long hooked nose, glowing pale-green eyes; a tall crooked bone-white pointed hat with a ragged brim and pale-green runes; a ragged dark-green robe to the feet with bright green rune trim on hem and wide sleeves, a necklace of bones and teeth, a rope belt with little potion bottles and a small skull`
  },
  {
    id: 'look-goblinOverseer',
    ref: 'art-3d/sculpt/looks/look-goblinOverseer.png',
    who: `a goblin overseer, a burly slave driver bigger than other goblins: bright green skin, long pointed ears sticking out sideways, an underbite with two tusks, a cruel grin; a red-painted iron helmet with gold bands and a nose guard, a dark red-brown leather coat with gold trim, spiked gold-edged shoulder plates, a strap across the chest with a ring of keys, a wide belt with a big gold buckle and a coiled whip, dark trousers, iron-banded bracers, heavy boots, a red cape to the heels`
  },
  {
    id: 'look-gnome',
    ref: 'art-3d/sculpt/looks/look-gnome.png',
    who: `a friendly gnome worker, very short and round: a tall pointed red hat with a bent tip and a leather band, a big round nose, rosy cheeks, bushy white brows and a huge white beard down to the belt; a leaf-green tunic with gold trim, rolled-up sleeves, a wide brown belt with a gold buckle, brown trousers, big round brown boots, bare hands`
  },
  {
    id: 'look-caravanGuard',
    ref: 'art-3d/sculpt/looks/look-caravanGuard.png',
    who: `a caravan guard, a sturdy town soldier: a brown leather cap with a short brim and ear flaps, dark brown hair and a short full brown beard, an honest tired face; a royal-blue padded tunic with a golden sun emblem on the chest, tan leather trim and a tan strap across the chest, a wide leather belt with a pouch, brown trousers, brown leather gloves with bracers, brown leather boots with folded cuffs`
  },
  {
    id: 'look-miner',
    ref: 'art-3d/sculpt/looks/look-miner.png',
    who: `a dwarf-like stocky miner: a dented brass mining helmet with a nose guard and a small candle lamp on the front, a big bushy red-brown beard, a round nose; a slate-blue work shirt with rolled sleeves, a heavy tan leather apron with a pocket and a strap round the neck, a wide belt with a hammer loop, dark grey trousers, thick leather gloves, heavy hobnailed boots`
  },
  {
    id: 'look-villager',
    ref: 'art-3d/sculpt/looks/look-villager.png',
    who: `a friendly townsman of a small market town: short tousled chestnut hair, an honest round face; a burnt-orange linen tunic to the thighs with a dark brown laced collar, rolled sleeves, a simple brown leather belt with a pouch, dark brown trousers, soft brown leather boots`
  },
  {
    id: 'look-villagerF',
    ref: 'art-3d/sculpt/looks/look-villagerF.png',
    who: `a friendly townswoman: copper hair in a round bun with a few loose strands, a kind smile; a rose-red long dress with puffed short sleeves over a cream blouse, a laced bodice, a cream apron in front, cream hem, brown leather shoes`
  },
  {
    id: 'look-farmer',
    ref: 'art-3d/sculpt/looks/look-farmer.png',
    who: `a farmer: a wide floppy straw cap, straw-blond hair, a weathered friendly face; a leaf-green shirt with rolled sleeves, a tan canvas bib apron with a pocket, brown trousers with patched knees, muddy brown boots, bare forearms`
  },
  {
    id: 'look-smith',
    ref: 'art-3d/sculpt/looks/look-smith.png',
    who: `a blacksmith, a big broad man: bald, a full brown beard, soot on the face, strong bare arms; a heavy dark brown leather apron with rivets and a wide neck strap over a brown shirt without sleeves, a wide belt with a tool loop, dark trousers, heavy boots, thick leather gloves`
  },
  {
    id: 'look-woodsTrader',
    ref: 'art-3d/sculpt/looks/look-woodsTrader.png',
    who: `a travelling merchant: a wide-brimmed dark brown leather hat with a feather, a full grey beard; a red waistcoat with gold buttons over a cream shirt with long sleeves, a gold sash, a small shoulder bag, dark brown trousers, folded brown boots`
  },
  {
    id: 'look-elder',
    ref: 'art-3d/sculpt/looks/look-elder.png',
    who: `a wise old village elder, a woman: long silver-white hair parted in the middle falling over the shoulders to the chest, a gentle wrinkled face; a long plain violet robe with wide sleeves, a darker violet stole down the front, a rope belt, simple shoes`
  },
  {
    id: 'look-tinker',
    ref: 'art-3d/sculpt/looks/look-tinker.png',
    who: `a gnomish tinkerer and gunsmith: big brass goggles pushed up on the forehead over wild short yellow hair standing up, a curious grin; a teal shirt with rolled sleeves, a dark brown leather apron with tool pockets full of wrenches, one brass mechanical bracer, a tool belt, slate trousers, sturdy boots`
  },
  {
    id: 'look-trainerSovereign',
    ref: 'art-3d/sculpt/looks/look-trainerSovereign.png',
    who: `a noble commander, a king-like teacher: a gold crown with points and a red jewel over golden shoulder-length hair, a proud face; a long royal-purple robe with broad gold trim down the front, gold shoulder collar, a wide gold belt, a long red cape with a white fur collar to the heels, dark boots`
  },
  {
    id: 'look-royalGuard',
    ref: 'art-3d/sculpt/looks/look-royalGuard.png',
    who: `a royal guard, a knight: a closed-cheek polished steel helmet with a short gold plume and gold brow band, face visible; full plate armour of pale steel with gold edges, rounded shoulder plates, a steel skirt of tassets over grey-blue trousers, steel gauntlets and steel boots`
  },
  {
    id: 'look-warlord',
    ref: 'art-3d/sculpt/looks/look-warlord.png',
    who: `a dark warlord, a huge enemy knight: a closed great helm of dark steel with a narrow eye slit and glowing red eyes behind it, short iron spikes on top; blackened heavy plate armour with crimson edges, big spiked shoulder plates, a wide studded belt, a torn dark-red cape to the heels, heavy spiked boots`
  },
  {
    id: 'look-demon',
    ref: 'art-3d/sculpt/looks/look-demon.png',
    who: `a horned demon brute, an enemy: crimson skin, a broad flat face with a heavy brow, glowing yellow eyes and tusks, two big curved black horns; a mighty bare chest with hard muscles, a dark leather loincloth with a wide iron belt, iron bracers with short spikes, clawed bare feet, a long tail with a spade tip, two short leathery dark-red bat wings on the back`
  },
  {
    id: 'look-skeleton',
    ref: 'art-3d/sculpt/looks/look-skeleton.png',
    who: `an undead skeleton warrior, an enemy: a big bone-white skull with green glowing eye sockets and a grim jaw, a rib cage and spine, thick simple arm and leg bones with chunky joints, big bony hands and feet, a ragged dark cloth round the hips on a cracked leather belt, one rusty shoulder plate`
  },
  {
    id: 'look-survivor',
    ref: 'art-3d/sculpt/looks/look-survivor.png',
    who: `a ragged refugee: a grey-brown cloth tied round the head, a tired unshaven face; a torn patched sleeveless brown-grey smock held by a rope belt, bare arms with a dirty bandage on one forearm, ragged knee-length trousers, cloth wraps round the feet`
  },
  {
    id: 'look-goblinKing',
    ref: 'art-3d/sculpt/looks/look-goblinKing.png',
    who: `the goblin king, a fat pompous goblin boss: bright green skin, very long pointed ears with gold rings, a long hooked nose, an underbite with two tusks, a big crooked gold crown with jewels; a purple robe with gold trim over a huge belly, a wide gold belt with a skull, a red cape with a ragged white fur collar, gold bracelets, big bare green feet`
  },
  {
    id: 'prop-chest',
    ref: 'art-3d/sculpt/looks/prop-chest.png',
    thing: `a treasure chest, an ordinary object and NOT a monster (the attached picture shows a monster made out of such a chest: take the wood, the build and the colours from it, and nothing that is alive: no teeth, no tongue, no eyes, no claws, no face): a heavy old chest of five thick, uneven blue-grey planks high, a barrel-domed lid of long planks, two broad straps of pale worn steel with round rivets running up the front, over the lid and down the back, steel corner plates, a steel frame round its foot, a thick steel rim where the lid meets the box, a big brass lock plate in the middle of the front with a dark keyhole and a small sky-blue gem set above it, an iron ring handle on either side, four short square wooden feet`,
    views: 'shut and seen from the front; shut and seen from the side; and with its lid thrown wide open, seen from the front, empty and dark inside'
  },
  {
    id: 'enemy-mimic',
    ref: 'art-3d/sculpt/concepts/prop-chest.png',
    thing: `a mimic, a monster that IS the treasure chest in the attached picture, with exactly the same planks, steel straps, rivets, brass lock, gem, ring handles and square feet, in the same colours and proportions, so that nobody can tell it from the real chest while its lid is shut: every part of the monster is hidden INSIDE. Only when the lid opens does it show a mouth: a row of big uneven ivory fangs standing up just inside the rim of the box and another hanging down inside the lid, a long fat pink tongue rolling out over the front, dark red gums, and two glowing yellow eyes glaring up out of the throat between the gums`,
    views: 'with its lid shut, seen from the front, looking like an ordinary chest with no teeth, tongue or eyes to be seen; with its mouth wide open, seen from the front; and with its mouth wide open, seen from the side'
  },
  {
    id: 'enemy-tusker',
    ref: 'art-3d/sculpt/looks/enemy-tusker.png',
    who: `a huge war boar, the mount of the goblin king and a boss: a massive barrel body with a high bristled hump, thick dark-brown hide in broad planes, a ridge of coarse bristle wedges down the back, a low heavy head with small angry eyes, torn ears, a big pink-brown snout and two enormous curved ivory tusks with iron rings; short pillar legs with black hooves; a crude dark-red saddle blanket with gold fringe and a leather saddle with straps, no rider`, beast: true,
    pose: 'standing square and still on four straight legs, mouth almost closed'
  },
  {
    id: 'enemy-cragMole',
    ref: 'art-3d/sculpt/looks/enemy-cragMole.png',
    who: `a crag mole, a small burrowing pest: a round low grey-brown furry body like a potato, a long pink fleshy nose, tiny black eyes, two buck teeth, short legs and very big pink shovel hands with blunt claws, a stub of a tail`, beast: true,
    pose: 'standing square and still on four straight legs, mouth almost closed'
  },
  {
    id: 'enemy-strayRat',
    ref: 'art-3d/sculpt/looks/enemy-strayRat.png',
    who: `a stray rat, a small pest: a scruffy grey-brown body with a hunched back, a pointed muzzle with two yellow front teeth and a pink nose, big round pink ears (a notch torn out of one), beady red eyes, small pink feet, a long bare pink tail`, beast: true,
    pose: 'standing square and still on four straight legs, mouth almost closed'
  },
  {
    id: 'enemy-boreMole',
    ref: 'art-3d/sculpt/looks/enemy-boreMole.png',
    who: `a gigantic mole with a drill for a nose, the boss of the mines: a huge low grey body with rough stone-like armour plates grown over its back, a great spiral steel drill strapped on its head by iron bands in place of the nose, small burning orange eyes, an open pink mouth under the drill, massive forelegs with enormous long steel-grey digging claws, short hind legs`, beast: true,
    pose: 'standing square and still on four straight legs, mouth almost closed'
  },
  {
    id: 'enemy-treant',
    ref: 'art-3d/sculpt/looks/enemy-treant.png',
    who: `a treant, a walking tree: a broad trunk of warm brown bark with deep grooves for a body, a grim face carved into the trunk with glowing pale-yellow eyes, a stump of a nose and a jagged mouth; two long branch arms ending in big twig hands, two thick root legs, a big round crown of bright green leaves in chunky clumps on top, a few leaf clumps and mushrooms on the shoulders`, beast: true,
    pose: 'standing upright and still, the arms held a little away from the body, empty hands, mouth almost closed'
  },
  {
    id: 'enemy-elderTreant',
    ref: 'art-3d/sculpt/looks/enemy-elderTreant.png',
    who: `an elder treant, an ancient and mighty walking tree: a very broad old trunk of dark brown bark with moss, a wise angry face carved into it with glowing yellow eyes under heavy bark brows and a long beard of hanging moss; two massive branch arms with root fingers, thick root legs, a wide heavy crown of deep green leaves with broken antler-like branches, shelf mushrooms on one shoulder`, beast: true,
    pose: 'standing upright and still, the arms held a little away from the body, empty hands, mouth almost closed'
  },
  {
    id: 'enemy-corruptedTreant',
    ref: 'art-3d/sculpt/looks/enemy-corruptedTreant.png',
    who: `a corrupted treant, a sick walking tree: a twisted trunk of dark purple-brown bark with glowing violet cracks, a hateful face carved into it with glowing violet eyes and a jagged mouth, two long crooked branch arms with claw twigs, root legs, a swollen crown of dusky purple leaves in heavy clumps, violet blisters on the bark`, beast: true,
    pose: 'standing upright and still, the arms held a little away from the body, empty hands, mouth almost closed'
  },
  {
    id: 'enemy-thornfather',
    ref: 'art-3d/sculpt/looks/enemy-thornfather.png',
    who: `the Thornfather, a boss, the oldest of the evil treants: a gigantic broad trunk of nearly black bark wound with thick thorny vines, long blood-red thorns standing out of shoulders, arms and brows, glowing red eyes in a furious carved face, huge clawed branch arms, thick root legs, a low dark crown of wine-red leaves and dead spiked branches like a crown`, beast: true,
    pose: 'standing upright and still, the arms held a little away from the body, empty hands, mouth almost closed'
  },
  {
    id: 'enemy-spider',
    ref: 'art-3d/sculpt/looks/enemy-spider.png',
    who: `a cave spider, an enemy: a big round violet abdomen with a pale pattern, a small dark purple head and chest, a cluster of glowing pink eyes, two short white fangs, eight thick jointed dark legs with pointed tips held in high arches, short bristle wedges`, beast: true,
    pose: 'standing square and still on eight legs, mouth almost closed'
  },
  {
    id: 'enemy-broodMother',
    ref: 'art-3d/sculpt/looks/enemy-broodMother.png',
    who: `the brood mother, a giant spider boss: a huge swollen dark-violet abdomen with a burning magenta hourglass and a crest of magenta spikes, an armoured purple chest, a crowned head with six glowing yellow eyes of different sizes, two long curved white fangs, eight long massive jointed legs with spiked knees and pointed tips held in high arches, white egg sacs of silk under the abdomen`, beast: true,
    pose: 'standing square and still on eight legs, mouth almost closed'
  },
  {
    id: 'enemy-fireElemental',
    ref: 'art-3d/sculpt/looks/enemy-fireElemental.png',
    who: `a fire elemental, an enemy: a floating body of living flame, broad molten orange chest tapering down to a single flickering point instead of legs, two big fists of fire on short thick arms, a dark charred stone mask for a head with glowing yellow eyes and a jagged grin, a crown of flames in thick pointed wedges on the head, black coal stones embedded in the body`, beast: true,
    pose: 'floating upright and still, the arms held a little away from the body'
  },
  {
    id: 'enemy-emberLord',
    ref: 'art-3d/sculpt/looks/enemy-emberLord.png',
    who: `the ember lord, a mighty fire elemental: a huge floating body of molten orange lava tapering to a point below, plates of black cracked rock as a breastplate, collar and shoulder armour with glowing cracks, massive fists of black rock with fire between the fingers, a horned black stone head with burning yellow eyes, tall flames as hair and beard, a heavy iron chain round the waist`, beast: true,
    pose: 'floating upright and still, the arms held a little away from the body'
  },
  {
    id: 'enemy-voidling',
    ref: 'art-3d/sculpt/looks/enemy-voidling.png',
    who: `a voidling, a small spirit of the void: a floating body of violet shadow flame tapering to a point below, two small round shadow fists, a dark mask of a head with bright white-violet eyes and a little fanged grin, a crown of violet flame wedges, small dark crystals floating close round it`, beast: true,
    pose: 'floating upright and still, the arms held a little away from the body'
  },
  {
    id: 'enemy-ironGolem',
    ref: 'art-3d/sculpt/looks/enemy-ironGolem.png',
    who: `an iron golem, an enemy: a hulking body built of big blue-grey iron-stone blocks, a tiny head sunk between enormous shoulders with two glowing amber eye slits, a round amber furnace glowing in the chest behind an iron ring, glowing amber runes, huge arms down to the ground ending in massive block fists, short thick legs`, beast: true,
    pose: 'standing upright and still, the arms held a little away from the body, empty hands, mouth almost closed'
  },
  {
    id: 'enemy-ironColossus',
    ref: 'art-3d/sculpt/looks/enemy-ironColossus.png',
    who: `the iron colossus, a gigantic boss golem: a towering body of riveted pale steel plates over dark iron, shoulders like castle towers with battlements, a small knight-helm head with a glowing cyan slit, a great round cyan core in the chest behind iron bars, cyan light in the joints and runes, enormous piston arms with gigantic plated fists, thick armoured legs`, beast: true,
    pose: 'standing upright and still, the arms held a little away from the body, empty hands, mouth almost closed'
  },
  {
    id: 'enemy-gargoyle',
    ref: 'art-3d/sculpt/looks/enemy-gargoyle.png',
    who: `a gargoyle, an enemy: a crouching brute carved from dark violet-grey stone with chips and cracks, a snarling horned head with glowing violet eyes and tusks, folded short stone bat wings on the back, a glowing violet gem in the chest, very big stone arms with clawed fists, short thick legs`, beast: true,
    pose: 'standing upright and still, the arms held a little away from the body, empty hands, mouth almost closed'
  },
  {
    id: 'enemy-cinderGolem',
    ref: 'art-3d/sculpt/looks/enemy-cinderGolem.png',
    who: `the cinder golem, a boss: a hulking body of black burnt rock slabs with bright orange lava glowing in all the cracks between them, a small horned rock head with burning eyes, a round lava core blazing in the chest, volcano-like vents on the shoulders, massive arms with boulder fists glowing at the knuckles, short thick legs`, beast: true,
    pose: 'standing upright and still, the arms held a little away from the body, empty hands, mouth almost closed'
  },
  {
    id: 'enemy-cyclops',
    ref: 'art-3d/sculpt/looks/enemy-cyclops.png',
    who: `a cyclops, a gigantic one-eyed boss: a hulking tan-skinned giant, one huge amber eye in the middle of a heavy bald head, a small broken horn over it, an underbite with two tusks, enormous arms with stone-studded leather bracers and huge fists, a broad hairy chest, a ragged fur loincloth with a skull belt, a shoulder guard made of a cart wheel, short thick legs and big bare feet`, beast: true,
    pose: 'standing upright and still, the arms held a little away from the body, empty hands, mouth almost closed'
  },
  {
    id: 'enemy-naga',
    ref: 'art-3d/sculpt/looks/enemy-naga.png',
    who: `a naga warrior, an enemy: an upright serpent man with teal scales and a pale belly, a broad snake head with a short frill and a bony crest, amber slit eyes, fangs; two muscular arms with gold bracers, a gold collar with a gem and a strap across the chest, from the waist down a thick long snake tail in coils with a finned tip`, beast: true,
    pose: 'upright and still on the coil of its tail, the arms held a little away from the body, empty hands, mouth almost closed'
  },
  {
    id: 'enemy-nagaOracle',
    ref: 'art-3d/sculpt/looks/enemy-nagaOracle.png',
    who: `the naga oracle, a priestess and powerful enemy: an upright serpent woman with bright turquoise scales and a pale belly, a wide cobra hood with violet and gold markings, a tall gold headdress with a glowing pale-blue gem, calm glowing eyes, a broad gold collar, gold armlets and bracers, a violet sash, from the waist down a long thick snake tail in coils with a violet fin`, beast: true,
    pose: 'upright and still on the coil of its tail, the arms held a little away from the body, empty hands, mouth almost closed'
  },
  {
    id: 'enemy-seaDemon',
    ref: 'art-3d/sculpt/looks/enemy-seaDemon.png',
    who: `an original creature of our own fantasy game, a brute of the deep sea: an upright eel-like guardian with dark slate-teal scales and a grey segmented belly, a broad anglerfish head with a strong lower jaw and short teeth, red eyes, a ragged dark-red fin along the head and back, webbed hands, barnacles and strands of seaweed on the shoulders, a red gem on a rope collar, from the waist down a thick long tail in coils with a dark-red tail fin`, beast: true,
    pose: 'upright and still on the coil of its tail, the arms held a little away from the body, empty hands, mouth almost closed'
  },
  {
    id: 'enemy-leviathan',
    ref: 'art-3d/sculpt/looks/enemy-leviathan.png',
    who: `the leviathan, a gigantic sea serpent boss: an upright mighty body of deep-blue armoured scales with a pale-blue segmented belly, a dragon-like head with a long jaw full of teeth, two swept-back coral horns, glowing cyan eyes, big red-tipped fins like a mane round the neck, two strong arms with webbed claws, from the waist down a very thick long tail in coils with a great red fluke`, beast: true,
    pose: 'upright and still on the coil of its tail, the arms held a little away from the body, empty hands, mouth almost closed'
  },
  {
    id: 'enemy-tideSerpent',
    ref: 'art-3d/sculpt/looks/enemy-tideSerpent.png',
    who: `the tide serpent, a boss: an upright sea snake of bright blue scales with a pale belly, a sleek crested head with pearl-white fangs and glowing aqua eyes, tall translucent aqua fins on head and back, two arms with webbed hands and gold bracers, a gold collar with a sea-green gem, shells grown on the shoulders, from the waist down a long thick tail in coils with a wide aqua fin`, beast: true,
    pose: 'upright and still on the coil of its tail, the arms held a little away from the body, empty hands, mouth almost closed'
  },
  {
    id: 'enemy-hydraSpawn',
    ref: 'art-3d/sculpt/looks/enemy-hydraSpawn.png',
    who: `a hydra spawn, an enemy: an upright swamp serpent of moss-green scales with a pale green belly, a blunt snake head with a dark-red frill, yellow slit eyes, dripping fangs, two short arms with claws, from the waist down a thick long tail in coils with a dark-red ridge`, beast: true,
    pose: 'upright and still on the coil of its tail, the arms held a little away from the body, empty hands, mouth almost closed'
  },
  {
    id: 'enemy-voidStalker',
    ref: 'art-3d/sculpt/looks/enemy-voidStalker.png',
    who: `a void stalker, an enemy: a lean predatory panther-hound of dark violet hide with angular plates, a ridge of glowing lilac crystal spikes down the spine, a long narrow head with no pupils, burning lilac eyes, bared fangs, tall swept ears, a long whip tail ending in a crystal blade, big paws with crystal claws`, beast: true,
    pose: 'standing square and still on four straight legs, mouth almost closed'
  },
  {
    id: 'enemy-hellhound',
    ref: 'art-3d/sculpt/looks/enemy-hellhound.png',
    who: `a hellhound, an enemy: a powerful wolf-like hound of black-brown burnt hide with glowing orange cracks, a mane and a back ridge of burning orange-yellow flame wedges, a broad skull-like muzzle with bared fangs, burning yellow eyes, short horns, a spiked iron collar with a broken chain, a tail of flame, big paws with ember claws`, beast: true,
    pose: 'standing square and still on four straight legs, mouth almost closed'
  },
  {
    id: 'enemy-frostHowler',
    ref: 'art-3d/sculpt/looks/enemy-frostHowler.png',
    who: `the frost howler, a boss: a gigantic ice wolf, white and pale-blue fur in huge jagged wedges, a great mane with long ice crystals standing out of the neck and shoulders, a broad muzzle with ice fangs, glowing cyan eyes with a dark mask round them, ice plates on the forelegs, a heavy bushy tail with icicles, big paws with ice claws`, beast: true,
    pose: 'standing square and still on four straight legs, mouth almost closed'
  },
  {
    id: 'enemy-sphinx',
    ref: 'art-3d/sculpt/looks/enemy-sphinx.png',
    who: `the sphinx, a boss: a mighty golden lion body with muscular shoulders, folded large feathered wings with blue and gold feathers, a calm noble human face of sandstone gold with glowing blue eyes under a blue and gold striped royal headdress with a golden cobra, a broad collar of gold with blue gems, gold bands on the legs, a tufted lion tail`, beast: true,
    pose: 'standing square and still on four straight legs, mouth almost closed'
  },
  {
    id: 'enemy-chimera',
    ref: 'art-3d/sculpt/looks/enemy-chimera.png',
    who: `the chimera, a boss: a massive orange-gold lion body and a roaring lion head with a flame-orange mane in thick wedges, beside it a second head on the shoulder, a white-grey goat with long curved horns and yellow eyes, a tail that is a living green snake with a snake head at its tip, big paws with claws, dark brown goat fur over the back`, beast: true,
    pose: 'standing square and still on four straight legs, mouth almost closed'
  },
  {
    id: 'look-warden',
    ref: 'art-3d/sculpt/looks/look-warden.png',
    who: `the Void Warden, an elite enemy, the jailer of a prison between the stars, in a NEW and richer design (the attached picture is the old one, all in one purple: keep only its build, its closed helmet with glowing violet eyes, its big spiked shoulders and its scythe-bearer's bearing, NOT its colours): heavy plate armour of blackened steel, nearly black with a cool blue-grey sheen and scratched lighter edges; borders, rivets and the ribs of the breastplate in worn antique brass; a closed great helm with a narrow eye slit glowing violet, a brass brow band and a jagged crown of three dark steel spikes; one round violet crystal set in the middle of the breastplate in a brass ring, thin glowing cracks running out from it; layered pauldrons with one spike each; a heavy iron chain worn slanting across the chest; a wide black leather belt with a big brass ring of old keys hanging at the hip; under the armour quilted cloth of dusky wine red; a long torn cape, midnight blue outside and pale ash grey inside, ragged at the hem; steel greaves and pointed steel boots. Violet appears ONLY as light: the eyes, the crystal, the cracks`
  },
  {
    id: 'enemy-centaurWarchief',
    ref: 'art-3d/sculpt/looks/look-centaurWarchief-top.png',
    who: `a centaur warchief, a boss: a true centaur of one body, half man and half horse, with no rider, no saddle, no human legs and only ONE head, the man's (the attached picture shows only his upper half, for his face, helmet and clothes): the body of a heavy brown war horse with shaggy fur over big hooves and a dark tail, and where the horse neck would be the torso of a brutal warrior: tanned skin, a full dark beard, an iron helmet with two big ivory horns, glowing amber eyes, a leather and iron breastplate, a fur collar, leather shoulder plates, a torn dark-red cape over the horse back, big leather bracers`, beast: true,
    pose: 'standing square and still on four straight legs, the arms held a little away from the body, empty hands'
  },
  {
    id: 'enemy-wyvern',
    ref: 'art-3d/sculpt/looks/enemy-wyvern.png',
    who: `a wyvern, a flying enemy: a compact orange-red scaled body with a pale segmented belly, two legs with talons, two big leathery bat wings with clawed joints instead of arms, a short strong neck, a beaked reptile head with two swept-back horns, yellow eyes, small fangs, a long tail with an arrow tip`, beast: true,
    pose: 'in the air with both wings spread straight out to the sides, legs hanging'
  },
  {
    id: 'enemy-voidDragon',
    ref: 'art-3d/sculpt/looks/enemy-voidDragon.png',
    who: `a great dragon, the final boss: a massive deep-violet scaled body with a lilac glowing gem-like chest and glowing lilac cracks, pillar legs with long pale claws, a thick strong neck, a long wedge-shaped head with a heavy brow, many teeth, glowing lilac eyes and a crown of long swept-back horns, big spined plates down the back, two huge folded bat wings, a long heavy tail with a spiked tip`, beast: true,
    pose: 'standing square and still on four straight legs, mouth almost closed, the wings half folded'
  },
  {
    id: 'enemy-hydra',
    ref: 'art-3d/sculpt/looks/enemy-hydra.png',
    who: `the hydra, a boss: a massive swamp-green scaled four-legged body with a pale segmented belly and a yellow-green glowing chest, three long thick necks side by side each with a dragon head, dark-red frills, yellow eyes, dripping fangs, a ridge of dark-red spines down the back, thick legs with long claws, a heavy tail, no wings`, beast: true,
    pose: 'standing square and still on four straight legs, mouth almost closed'
  },
  {
    id: 'enemy-voidLord',
    ref: 'art-3d/sculpt/looks/enemy-voidLord.png',
    who: `the void lord, a gigantic sorcerer king and boss: a towering figure in a long flowing dark-indigo robe with glowing magenta-violet trim and runes, a dark violet face with burning white-pink eyes and no mouth, a tall crown of curved black horns with a violet crystal, huge shoulder plates of dark crystal, a ragged violet cape to the ground, clawed dark hands`, beast: true,
    pose: 'standing upright and still, the arms held a little away from the body, empty hands, mouth almost closed'
  },
  {
    id: 'minion-homunculus',
    ref: 'art-3d/sculpt/looks/minion-homunculus.png',
    who: `a homunculus, a small helper made by alchemy: a little floating body of glowing blood-red essence tapering to a point below, a round belly like a glass flask with a brass ring and rivets, two short round fists, a small dark clay head with friendly glowing eyes and a tuft of red flame, a cork and a brass collar at the neck`, beast: true,
    pose: 'floating upright and still, the arms held a little away from the body'
  },
  {
    id: 'minion-turret',
    ref: 'art-3d/sculpt/looks/minion-turret.png',
    who: `a small clockwork gun turret, a helper machine: a rounded blue-enamelled steel body with brass rivets and bands, a lit mint-green lens as an eye on one side, twin steel barrels to the front, a round swivel joint below, three sturdy folding steel legs with brass feet`, beast: true,
    pose: 'standing still on its three legs, the barrels to the front'
  },
  {
    id: 'minion-rocketTurret',
    ref: 'art-3d/sculpt/looks/minion-rocketTurret.png',
    who: `a small clockwork rocket launcher, a helper machine: a rounded orange-enamelled steel body with brass rivets and bands, an orange lens as an eye, two fat steel launch tubes with red-tipped rockets in them, a round swivel joint below, three sturdy folding steel legs with brass feet`, beast: true,
    pose: 'standing still on its three legs, the tubes to the front'
  },
  {
    id: 'minion-strayDog',
    ref: 'art-3d/sculpt/looks/minion-strayDog.png',
    who: `a stray dog, a friendly town mutt: a light sandy-brown short-haired body with a cream chest, belly and paws, floppy darker brown ears, a black nose, a white blaze on the muzzle, warm brown eyes, a cheerful face, a worn red cloth collar, a curved tail with a cream tip`, beast: true,
    pose: 'standing square and still on four straight legs, mouth almost closed'
  },
  {
    id: 'prop-mule',
    ref: 'art-3d/sculpt/looks/prop-mule.png',
    who: `a trader's pack mule that pulls his cart, patient and stubborn: a sturdy barrel-shaped body in warm grey-brown, a cream belly and a big cream muzzle with dark nostrils, a long heavy head with very tall upright ears (dark tips, pale pink inside), sleepy half-closed dark eyes, a short stiff upright dark brown mane, four strong straight legs darkening to big dark brown hooves, a thin tail with a dark tuft at its end; it wears a thick stitched brown leather horse collar round the neck base with two iron rings, a simple brown leather bridle without reins, and a small brown leather harness pad on the back with a strap round the belly`, beast: true,
    pose: 'standing square and still on four straight legs, head level, mouth closed'
  },
  {
    id: 'pet-cat',
    ref: 'art-3d/sculpt/looks/pet-cat.png',
    who: `a town cat, a contented house cat: a slim supple body in orange tabby fur with darker orange stripes on the back, the flanks and the tail, a cream-white muzzle, chest, belly and four white paws, a round head a little large for the body with full cheeks, upright triangular ears with pink insides, big green almond eyes, a small pink nose, white whiskers, long slender legs with round paws, a long smooth tail held up with a softly hooked tip. A house cat, not a tiger, no collar`, beast: true,
    pose: 'standing still on four slender legs as in a slow walk, tail up, mouth closed'
  },
  {
    id: 'pet-squirrel',
    ref: 'art-3d/sculpt/looks/pet-squirrel.png',
    who: `a red squirrel of the town gardens: a small arched russet-red body with a cream-white chest and belly, a small round head with big shiny black eyes, a short blunt muzzle with a dark nose, upright ears with long pointed fur tufts, short forelegs with small dark hands, long strong folded hind legs with long feet, and a huge bushy russet tail as long as the body, standing up behind the back in an S curve, in thick fur wedges, darker at the edge`, beast: true,
    pose: 'crouched on all four feet on the ground, the back arched, the tail up behind it, mouth closed'
  },
  {
    id: 'pet-hen',
    ref: 'art-3d/sculpt/looks/pet-hen.png',
    who: `a farmyard hen: a plump round body in warm white feathers laid in broad overlapping wedges, folded wings with a pale golden-beige edge, a short fanned tail, a full breast, a small head with a bright red serrated comb and red wattles, a short yellow beak, round orange-brown eyes with black pupils, two short yellow scaly legs with three toes forward and one back. A plain farm hen`, beast: true,
    pose: 'standing still and upright on both legs, wings folded, beak closed'
  },
  // Arc 2, the invasion (#324). `-2`: painted anew, beside the sheet the first sculpt was made from.
  {
    id: 'enemy-harpy',
    ref: 'art-3d/sculpt/looks/arc2-harpy.png',
    who: `a harpy, a flying enemy, half bird and half woman, fierce and wild, a monster and no beauty (the attached picture is only her colours): a sharp stern face with a pointed nose, fierce amber eyes and a crest of long swept-back dark violet feathers instead of hair; the whole chest and belly covered in thick lilac plumage under a plain brown leather harness with a bronze buckle; two very big feathered bird wings, dusk violet with dark tips, instead of arms; feathered thighs, scaly bird legs with huge hooked talons, a fan of long tail feathers`,
    beast: true,
    pose: 'in the air with both wings spread straight out to the sides, legs hanging'
  },
  {
    id: 'enemy-elderDragon',
    ref: 'art-3d/sculpt/looks/arc2-elderDragon.png',
    who: `the Elder Dragon, thousands of years old, the last boss of the whole game: a colossal four-legged dragon with a scarred ember-crimson hide and heavy overlapping dark armour plates along neck and back, a broad bone-coloured belly with molten orange light between the plates, a massive old head with a heavy bone brow, a short beard of bone spikes under the jaw and a crown of six thick ivory horns, one of them broken off, burning amber eyes, torn wing edges, two huge folded wings with charred black fingers and glowing ember veins, thick pillar legs with ivory claws, a heavy tail ending in a club of bone spikes`,
    beast: true,
    pose: 'standing square and still on four straight legs, mouth almost closed, the wings half folded'
  },
  {
    id: 'enemy-leviathan-2',
    ref: 'art-3d/sculpt/looks/arc2-leviathan.png',
    who: `the Leviathan, a gigantic sea dragon, a boss that rises out of the flood: an upright enormously thick serpent body in deep-blue armour scales with a wide pale-blue plated belly, a huge flat crocodile-like dragon head with a very long jaw full of long teeth, glowing cyan eyes, two great branching coral-red antlers, a mane of big red webbed fins round the throat like a collar, a tall red sail fin down the whole back, two big webbed flipper claws instead of arms, barnacles and scars on the shoulders, from the waist down a very thick long tail in coils with a great red fluke`,
    beast: true,
    pose: 'upright and still on the coil of its tail, the flippers held a little away from the body, mouth almost closed'
  },
  {
    id: 'enemy-gargoyle-2',
    ref: 'art-3d/sculpt/looks/arc2-gargoyle.png',
    who: `a gargoyle, an enemy: a cathedral statue of dark violet-grey stone come alive, with chips, cracks and a little moss, a snarling bat-like head with a flat nose, big pointed ears and two long curved horns, glowing violet eyes, tusks; two GREAT stone bat wings standing up behind the shoulders, taller than the head; a glowing violet gem in a carved ring in the chest, big stone arms with claws, a carved stone loincloth, short thick legs with clawed feet`,
    beast: true,
    pose: 'standing upright and still, the arms held a little away from the body, empty hands, the wings half open behind it'
  },
  {
    id: 'enemy-hydraSpawn-2',
    ref: 'art-3d/sculpt/looks/arc2-hydraSpawn.png',
    who: `a hydra spawn, an enemy: a young two-headed swamp serpent, one thick upright body of moss-green scales with a pale yellow-green plated belly that splits at the chest into TWO strong necks side by side, each with its own dragon-like snake head: dark-red frill, yellow slit eyes, dripping fangs, the left head venom green at the mouth, the right head ember orange; no arms at all; a dark-red ridge down the back, from the middle down a thick long tail in coils`,
    beast: true,
    pose: 'upright and still on the coil of its tail, both heads looking forward, mouths almost closed'
  },
  {
    id: 'enemy-chimeraTail-2',
    ref: 'art-3d/sculpt/looks/arc2-hydraSpawn.png',
    who: `a big venomous snake, an enemy, the cut-off tail of a chimera: a thick bright-green snake without arms and without legs, rearing up like a cobra with a spread hood, a pale cream belly with plates, a broad flat viper head with two small horns over the brow, yellow slit eyes, two long fangs; the hind end of the body wears a torn ring of orange lion fur; the attached picture shows only the colours`,
    beast: true,
    pose: 'reared up and still on the coil of its body, looking forward, mouth almost closed'
  },
  {
    id: 'enemy-drakeHatchling-2',
    ref: 'art-3d/sculpt/looks/arc2-drakeHatchling.png',
    who: `a drake hatchling, a baby dragon, a small enemy: a chubby round amber-orange body with a big pale cream belly, a very big round head with a short blunt snout, huge red-orange eyes under a stubborn brow, two little horn stubs, one small tooth over the lip, small frills at the cheeks, two leathery wings a bit too small for it, two short sturdy legs with little claws, a short thick tail with a leaf-shaped tip, a broken piece of cream egg shell still sitting on its back`,
    beast: true,
    pose: 'in the air with both wings spread straight out to the sides, legs hanging'
  },
  {
    id: 'enemy-cyclopsBrute',
    ref: 'art-3d/sculpt/looks/arc2-cyclopsBrute.png',
    who: `a young cyclops, a big brutish enemy: ONE single huge amber eye in the middle of the forehead and no other eyes, one thick brow over it, a bald lumpy head with a short horn stub, small ears, a broad flat nose, an underbite with two blunt tusks; ochre-tan skin, a heavy bare belly and chest with a fur strap across, a collar of bones and teeth, a big fur hide round the waist held by a rope with a skull, thick leather wraps on the forearms, big bare feet`
  },
  {
    id: 'enemy-frostGiant',
    ref: 'art-3d/sculpt/looks/arc2-frostGiant.png',
    who: `a frost giant, a big enemy: pale ice-blue skin with darker blue war paint, a stern broad face with glowing ice-white eyes, a huge beard of white hair ending in icicles, a dark iron helmet with two bone horns, crystals of blue ice growing out of both shoulders and forearms, a bare chest with a thick grey-white fur over one shoulder, a dark brown leather belt with an iron ring, a fur kilt, legs wrapped in fur, big fur boots`
  },
  {
    id: 'enemy-frostJarl',
    ref: 'art-3d/sculpt/looks/arc2-frostJarl.png',
    who: `the Frost Jarl, king of the frozen north, a boss: blue-grey skin, glowing ice-blue eyes, a long braided white beard with iron rings, a tall crown made of jagged clear blue ice shards on a dark iron band; massive dark blue-black steel plate armour with silver knot borders and frost creeping over it, a big round frost rune glowing in the breastplate, shoulder plates with long ice crystals growing out of them, a heavy white bear fur over the shoulders and a dark blue torn cape, dark steel gauntlets and boots with fur at the top`
  },
  {
    id: 'enemy-imp',
    ref: 'art-3d/sculpt/looks/arc2-imp.png',
    who: `an imp, a small nasty demon, a weak enemy: a thin hunched body with a round belly, bright scarlet-orange skin with darker stripes on the back, a head too big for it with very long ears standing out sideways, two tiny horns, big yellow eyes, a wide grin full of small teeth, a long pointed nose, thin arms with big clawed hands, short legs with hoofed feet, small ragged bat wings, a long thin tail with an arrow tip, a torn black loincloth with a rusty chain as a belt`
  },
  {
    id: 'enemy-pitLord',
    ref: 'art-3d/sculpt/looks/arc2-pitLord.png',
    who: `the Pit Lord, a demon warlord: a huge heavy body with a bull neck, dark maroon skin cracked like cooled lava with glowing orange cracks on chest and arms, a broad bull-like demon face with a heavy jaw and big tusks, burning orange eyes, two great curved bull horns with gold rings, a short beard of fire, one massive spiked black iron shoulder plate, a wide black iron belt with a gold demon face, a torn dark loincloth, black iron greaves over hoofed feet, spiked iron bracers`
  }
]

// An animal keeps the shapes and the light of the style, not its people's proportions and faces.
const beastStyle = style.replace(/PROPORTIONS:[\s\S]*?(?=\nSHAPES)/, 'PROPORTIONS: a stylized creature, true to its kind but stocky: a big head, a deep chest, thick limbs, big paws or hands.')
  .replace(/FACE:[\s\S]*?(?=\nSHADING)/, 'FACE: simple and readable from afar, a heavy brow, small bright eyes; fur as thick pointed wedges, never strands.')

// A thing (a chest) has neither proportions of a body nor a face: only the shapes and the light of the style.
const thingStyle = style.replace(/PROPORTIONS:[\s\S]*?(?=\nSHAPES)/, 'PROPORTIONS: chunky and stocky, a little fat in the middle, thick parts.')
  .replace(/FACE:[\s\S]*?(?=\nSHADING)/, '')

const promptOfThing = (c) => `Create a design sheet for a 3D model of ${c.thing.replace(/\s+/g, ' ')}.

${thingStyle.replace(/\n(?!PROPORTIONS|SHAPES|SHADING)/g, ' ')}

Show the same object three times side by side, all at the same scale: ${c.views}. Like a finished 3D game model rendered in a studio.
Plain light grey background. No text, no labels, no other objects, no loot. 16:9 landscape image.`

const prompt = (c) => c.thing ? promptOfThing(c) : `Create a character design sheet for a 3D model of this character: ${c.who.replace(/\s+/g, ' ')}.
The attached image only shows who the character is and the colours, in an older art style: do not copy its proportions, its
outlines or its flat shading.

${(c.beast ? beastStyle : style).replace(/\n(?!PROPORTIONS|SHAPES|FACE|SHADING)/g, ' ')}

${c.beast ? `Show the same creature three times side by side: seen from the side in full length, from the front, and from the back, the whole
body from top to bottom, all at the same scale, ${c.pose ?? 'standing square and still on four straight legs, mouth almost closed'}, like a
finished 3D game model rendered in a studio. Plain light grey background. No text, no labels, no other objects. 16:9 landscape
image.` : `Show the same character three times side by side: front view, side view and back view, full body from head to feet, all at the
same size, standing upright in an A-pose with empty hands (no weapon), like a finished 3D game model rendered in a studio.
Plain light grey background. No text, no labels, no other objects. 16:9 landscape image.`}`

const cfg = loadConfig(ROOT)
const g = cfg.gemini
const count = ledger(g.usageFile)
// Refused at first and then "painted": the second answer can be any picture at all (a mountain valley, once).
let refused = false
const gemini = new Gemini({ root: ROOT, ...g, log: (l, lvl) => { if (/replied in words/.test(l)) refused = true; console.log(`  [gemini${lvl ? ' ' + lvl : ''}] ${l}`) } })
const jobs = CHARACTERS.filter(c => !only || only.includes(c.id))
console.log(`${jobs.length} paintings; used today on this profile: ${count.usedToday()} of ${g.dailyCap}`)
let first = true
for (const c of jobs) {
  const out = join(outDir, `${c.id}.png`)
  if (existsSync(out)) { console.log(`= ${c.id} (already painted)`); continue }
  if (count.usedToday() >= g.dailyCap) { console.log('daily cap reached: stop'); break }
  if (!first) {
    const wait = (g.gapSeconds + Math.random() * (g.jitterSeconds ?? 0)) * 1000
    console.log(`  waiting ${(wait / 1000).toFixed(0)} s`)
    await new Promise(r => setTimeout(r, wait))
  }
  first = false
  console.log(`▶ ${c.id}`)
  let phase = ''
  refused = false
  for (let attempt = 0; attempt <= (g.retries ?? 1); attempt++) {
    try {
      const { bytes } = await gemini.paint({ refFile: join(ROOT, c.ref), prompt: prompt(c), timeoutMs: g.timeoutSeconds * 1000, onPhase: (p, quiet) => { if (!quiet && p !== phase) console.log(`  … ${p}`); phase = p } })
      count.countGeneration()
      writeFileSync(out, bytes)
      console.log(`✔ ${c.id} → ${out} (${(bytes.length / 1024).toFixed(0)} kB)`)
      if (refused) console.log(`⚠ ${c.id}: refused first, LOOK AT THIS PICTURE before using it`)
      break
    } catch (e) {
      if (e.counted) count.countGeneration()
      console.log(`✘ ${c.id} [${e.code}] ${String(e.message).replace(/\s+/g, ' ').slice(0, 400)}`)
      if (['SIGNED_OUT', 'CONSENT', 'QUOTA'].includes(e.code)) process.exit(2)
      if (attempt < (g.retries ?? 1)) await new Promise(r => setTimeout(r, 30000))
    }
  }
}
console.log('ALLDONE')
process.exit(0)
