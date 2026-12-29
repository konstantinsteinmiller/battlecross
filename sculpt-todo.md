# Sculpt todo (#300)

Written by `tests/ui/sculptTodo.test.ts` (`SCULPT_TODO_WRITE=1 pnpm vitest run tests/ui/sculptTodo.test.ts`): do not edit by hand.
How a model is made: [sculpt-3d-models.md](sculpt-3d-models.md). `/lab` (dev server only) shows the drawn, the low-poly and the
high-poly figure side by side in every animation.

Budgets: high poly about 15,000 triangles; low poly about as many as the drawn figure, at most 1.25 times.

Done: 194 of 194 models, 84 sculpted whole and 110 put together from the kit.

## Sculpted whole (84)

| Character | Drawn | Low poly | High poly |
|---|---|---|---|
| Hero (boy) (`hero-m`) | 2,590 | 2,886 | 14,962 |
| Bandit, Bandit Raider (`look:bandit`, `enemy:bandit`, `enemy:banditRaider`) | 1,840 | 2,142 | 13,320 |
| Bandit Archer (`look:banditArcher`, `enemy:banditArcher`) | 2,212 | 2,306 | 12,994 |
| Bandit Archer Skull (`look:banditArcherSkull`) | 3,006 | 2,404 | 12,774 |
| Bandit Chief (`look:banditChief`, `enemy:banditChief`) | 2,108 | 2,586 | 15,878 |
| Caravan Guard (`look:caravanGuard`) | 2,466 | 2,174 | 12,894 |
| Caravan Guard B (`look:caravanGuardB`) | 2,370 | 2,110 | 12,342 |
| Caravan Guard C (`look:caravanGuardC`) | 2,254 | 2,226 | 12,274 |
| Gnome, Shaman Gnome (`look:gnome`, `enemy:shamanGnome`, `enemy:gnome`) | 1,848 | 1,946 | 11,406 |
| Goblin (`look:goblin`, `enemy:goblin`) | 1,568 | 1,754 | 9,958 |
| Goblin Overseer, Gnome Overseer (`look:goblinOverseer`, `enemy:goblinOverseer`, `enemy:gnomeOverseer`) | 2,196 | 2,562 | 15,272 |
| Goblin Shaman (`look:goblinShaman`, `enemy:goblinShaman`) | 1,804 | 2,010 | 11,984 |
| Miner (`look:miner`) | 1,840 | 1,892 | 11,612 |
| Rebel Gnome (`look:rebelGnome`, `minion:rebelGnome`) | 1,848 | 1,946 | 11,406 |
| Royal Archer, Archer (`look:royalArcher`, `minion:archer`) | 2,212 | 2,306 | 12,994 |
| Sb Master Beastcaller (`look:sbMasterBeastcaller`) | 2,222 | 2,714 | 16,576 |
| Sb Master Ironmonk (`look:sbMasterIronmonk`) | 1,492 | 1,848 | 12,932 |
| Sf Shadow (`look:sfShadow`) | 2,150 | 2,626 | 16,926 |
| Trainer Aegis (`look:trainerAegis`) | 2,246 | 2,758 | 15,876 |
| Trainer Pyro (`look:trainerPyro`) | 1,976 | 2,458 | 13,590 |
| Mimic (`enemy:mimic`) | 2,648 | 3,068 | 10,758 |
| Wolf (`enemy:wolf`) | 3,754 | 2,820 | 9,986 |
| Wolf Sire (`enemy:wolfSire`) | 3,754 | 2,820 | 9,986 |
| Wolf Pup (`enemy:wolfPup`) | 3,754 | 2,522 | 7,382 |
| Tusker, Tusker Cameo (`enemy:tusker`, `enemy:tuskerCameo`) | 4,010 | 2,680 | 12,434 |
| Crag Mole (`enemy:cragMole`) | 2,348 | 2,750 | 9,970 |
| Stray Rat (`enemy:strayRat`) | 1,958 | 2,232 | 8,782 |
| Den Bear (`enemy:denBear`) | 3,400 | 3,072 | 10,014 |
| Bear Cub (`enemy:bearCub`) | 3,400 | 3,072 | 10,014 |
| Bore Mole (`enemy:boreMole`) | 3,168 | 3,098 | 11,668 |
| Treant (`enemy:treant`) | 4,066 | 2,348 | 9,794 |
| Spider (`enemy:spider`) | 2,380 | 1,522 | 6,624 |
| Brood Spider (`enemy:broodSpider`) | 2,500 | 3,082 | 14,696 |
| Elder Treant (`enemy:elderTreant`) | 4,494 | 2,566 | 9,772 |
| Grove Shaman (`enemy:groveShaman`) | 4,066 | 2,504 | 9,764 |
| Fire Elemental (`enemy:fireElemental`) | 2,116 | 1,510 | 6,356 |
| Iron Golem (`enemy:ironGolem`) | 2,584 | 2,494 | 9,820 |
| Ember Lord (`enemy:emberLord`) | 2,648 | 2,480 | 9,804 |
| Iron Colossus (`enemy:ironColossus`) | 2,930 | 3,192 | 14,066 |
| Naga (`enemy:naga`) | 3,318 | 3,192 | 10,172 |
| Naga Oracle (`enemy:nagaOracle`) | 3,338 | 3,228 | 9,798 |
| Void Stalker (`enemy:voidStalker`) | 3,778 | 2,722 | 9,812 |
| Wyvern, Wyvern Matriarch, Pack Hawk (`enemy:wyvern`, `enemy:wyvernMatriarch`, `minion:packHawk`) | 2,574 | 1,734 | 8,754 |
| Void Dragon, Void Drake, Dragon Ally (`enemy:voidDragon`, `enemy:voidDrake`, `minion:dragonAlly`) | 6,852 | 4,132 | 14,690 |
| Voidling (`enemy:voidling`) | 2,116 | 1,052 | 4,068 |
| Void Lord (`enemy:voidLord`) | 2,080 | 2,546 | 15,094 |
| Hellhound (`enemy:hellhound`) | 3,904 | 3,166 | 9,772 |
| Frost Hellhound (`enemy:frostHellhound`) | 3,904 | 3,166 | 9,772 |
| Gargoyle (`enemy:gargoyle`) | 2,584 | 3,222 | 9,806 |
| Harpy (`enemy:harpy`) | 3,838 | 2,696 | 9,722 |
| Corrupted Treant (`enemy:corruptedTreant`) | 4,066 | 2,504 | 9,764 |
| Centaur Raider (`enemy:centaurRaider`) | 3,702 | 1,724 | 7,540 |
| Sphinx Acolyte (`enemy:sphinxAcolyte`) | 3,754 | 2,480 | 9,760 |
| Sea Demon (`enemy:seaDemon`) | 3,318 | 3,298 | 10,162 |
| Drake Hatchling (`enemy:drakeHatchling`) | 2,574 | 2,028 | 9,918 |
| Hydra Spawn (`enemy:hydraSpawn`) | 2,734 | 2,350 | 9,482 |
| Chimera (`enemy:chimera`) | 4,780 | 2,726 | 9,808 |
| Chimera Tail (`enemy:chimeraTail`) | 1,712 | 1,312 | 8,694 |
| Centaur Warchief (`enemy:centaurWarchief`) | 3,702 | 1,724 | 7,540 |
| Cyclops (`enemy:cyclops`) | 2,804 | 3,456 | 14,860 |
| Sphinx (`enemy:sphinx`) | 3,848 | 3,558 | 14,712 |
| Leviathan (`enemy:leviathan`) | 2,918 | 3,502 | 14,072 |
| Hydra (`enemy:hydra`) | 8,606 | 2,188 | 8,576 |
| Elder Dragon (`enemy:elderDragon`) | 6,852 | 4,424 | 14,672 |
| Thornfather (`enemy:thornfather`) | 4,306 | 2,726 | 12,874 |
| Broodling (`enemy:broodling`) | 2,380 | 1,522 | 6,624 |
| Brood Mother (`enemy:broodMother`) | 2,500 | 3,082 | 14,696 |
| Cinder Golem (`enemy:cinderGolem`) | 2,776 | 2,234 | 14,674 |
| Frost Howler (`enemy:frostHowler`) | 3,964 | 3,014 | 9,768 |
| Tide Serpent (`enemy:tideSerpent`) | 3,318 | 3,262 | 12,404 |
| Homunculus (`minion:homunculus`) | 2,116 | 1,150 | 4,312 |
| Pack Bear (`minion:packBear`) | 3,400 | 3,072 | 10,014 |
| Pack Wolf (`minion:packWolf`) | 3,754 | 2,820 | 9,986 |
| Rocket Turret (`minion:rocketTurret`) | 1,036 | 1,228 | 5,944 |
| Stray Dog, Dog (town), Dog (white), Dog (black), Dog (gold) (`minion:strayDog`, `pet:dog`, `pet:dog/white`, `pet:dog/black`, `pet:dog/gold`) | 2,092 | 1,946 | 7,932 |
| Turret (`minion:turret`) | 932 | 1,098 | 5,316 |
| Wooden chest (`prop:woodChest`) | 2,176 | 2,380 | 8,516 |
| Iron chest (`prop:ironChest`) | 2,176 | 2,380 | 8,516 |
| Golden chest (`prop:goldChest`) | 2,176 | 2,380 | 8,516 |
| Mule (`prop:mule`) | 1,724 | 2,124 | 9,812 |
| Mule with a hat (`prop:raidersMule`) | 1,952 | 2,318 | 9,812 |
| Cat (town), Cat (grey), Cat (black), Cat (cream), Cat (brown) (`pet:cat`, `pet:cat/grey`, `pet:cat/black`, `pet:cat/cream`, `pet:cat/brown`) | 2,716 | 1,914 | 8,820 |
| Squirrel (town) (`pet:squirrel`) | 1,890 | 1,292 | 7,504 |
| Hen (town), Hen (red) (`pet:hen`, `pet:hen/red`) | 1,902 | 1,448 | 7,850 |

## Put together from the kit (110)

200 parts, loaded once (`art-3d/sculpt/kit/high.glb`, `low.glb`); `src/game/gfx/sculpt/recipes.ts` says who wears what. High poly up to 18,500.

| Character | Drawn | Low poly | High poly | Parts |
|---|---|---|---|---|
| Hero (girl) (`hero-f`) | 2,626 | 2,598 | 13,904 | face_f, eyes_f, hair_ponytail, body_hero, legs_hero, boots_hero, cape_roll, gauntlets_hero, hand_r, hand_l, held_sword |
| Arch Demon (`look:archDemon`, `enemy:archDemon`) | 2,084 | 2,330 | 16,692 | face_demon, glow_demon, horns, body_dread, legs, boots_plate, pads_dread, cape_drape, bracers_dread, hand_r, hand_l, wings, tail_demon, held_greatsword |
| Bandit Baron (`look:banditBaron`, `enemy:banditBaron`) | 2,282 | 2,432 | 15,954 | face_bearded, eyes_bearded, under_short, hat_felt, beard_short, body_coat, legs, boots_cuffed, pads_leather, cape_drape, gauntlets, hand_r, fist_l, held_sabre, off_dagger |
| Bomb Goblin (`look:bombGoblin`, `enemy:bombGoblin`) | 2,204 | 1,828 | 11,304 | face_goblin, eyes_goblin, goggles, body_tinker, legs, boots_plain, hand_r, hand_l, held_flask |
| Cameo Gunslinger (`look:cameoGunslinger`) | 3,370 | 2,750 | 17,362 | face_broad, eyes_broad, hair_spiky, goggles, beard_square, body_coat, legs, boots_plate, pads_plate, cape_drape, gauntlets, hand_r, fist_l, held_gun, off_gun |
| Captain, Outlaw Captain (`look:captain`, `enemy:outlawCaptain`) | 2,072 | 2,420 | 15,896 | face_bearded, eyes_bearded, helm_crest, beard_short, body_plate, legs, boots_plate, pads_plate, bracers, hand_r, fist_l, held_sword, off_shield |
| Caravan Turncoat (`look:caravanTurncoat`) | 2,546 | 2,032 | 13,604 | face_broad, eyes_broad, under_short, bandana, beard_short, body_coat, legs, boots_cuffed, gauntlets, hand_r, hand_l, emblem, held_sword |
| Celeb Goblin (`look:celebGoblin`) | 1,586 | 1,736 | 11,080 | face_goblin, eyes_goblin, bandana, body_goblin, legs_goblin, bracers_goblin, hand_r, hand_l |
| Centaur Raider (`look:centaurRaider`) | 2,210 | 2,348 | 12,352 | face_stern, glow_stern, hair_long, beard_short, body_hunter, legs, boots_cuffed, bracers, hand_r, hand_l, quiver, held_bow |
| Centaur Warchief (`look:centaurWarchief`) | 2,340 | 2,632 | 16,950 | face_broad, glow_broad, helm_horned, beard_full, body_leather, legs, boots_cuffed, pads_leather, cape_fur, gauntlets, hand_r, hand_l, quiver, held_bow |
| Child (`look:child`) | 1,790 | 1,710 | 10,488 | face_calm, eyes_calm, hair_spiky, body_shirt, legs, boots_cuffed, hand_r, hand_l |
| Child F (`look:childF`) | 1,866 | 1,692 | 10,792 | face_f, eyes_f, hair_long, body_dress, boots_plain, hand_r, hand_l |
| Chronicler (`look:chronicler`) | 1,944 | 1,712 | 11,596 | face_broad, eyes_broad, beard_long, body_robe, boots_plain, cape_drape, hand_r, hand_l, held_staff |
| Cultist (`look:cultist`, `enemy:cultist`) | 1,848 | 1,892 | 11,892 | face_stern, glow_stern, hood_trim, body_mage, boots_plain, hand_r, hand_l, held_staff |
| Cyclops Brute (`look:cyclopsBrute`, `enemy:cyclopsBrute`) | 1,436 | 1,756 | 11,930 | face_cyclops, glow_cyclops, body_hide, legs_bare, hand_r, hand_l, held_club |
| Demon, High Demon (`look:demon`, `enemy:highDemon`) | 1,688 | 2,060 | 14,614 | face_demon, glow_demon, horns_ram, body_bare, legs_hoof, bracers_spiked, hand_r, hand_l, wings, tail_demon, held_axe, bone_spikes, sigil, fur_shins |
| Demon Miner (`look:demonMiner`, `enemy:demonMiner`) | 1,732 | 2,110 | 12,884 | face_demon, glow_demon, horns_stub, lamp, beard_ember, body_smith, legs, boots_cuffed, gauntlets, hand_r, hand_l, held_hammer, ore_basket |
| Doom Knight (`look:doomKnight`, `enemy:doomKnight`) | 1,978 | 1,790 | 14,102 | greathelm, greathelm_glow, body_dread, legs, boots_plate, pads_dread, cape_drape, bracers_dread, hand_r, hand_l, held_greatsword |
| Dwarf (`look:dwarf`) | 1,986 | 1,950 | 12,466 | face_bearded, eyes_bearded, helm_miner, beard_full, body_smith, legs, boots_cuffed, hand_r, hand_l, held_hammer |
| Dwarf Guard (`look:dwarfGuard`) | 2,102 | 2,316 | 14,818 | face_bearded, eyes_bearded, helm_miner, beard_full, body_guard, legs, boots_plate, bracers, hand_r, fist_l, held_axe, off_shield |
| Elder (`look:elder`) | 2,018 | 1,724 | 10,322 | face_old, eyes_old, hair_long, body_robe, boots_plain, hand_r, hand_l, held_staff |
| Fair Bess (`look:fairBess`) | 1,984 | 1,752 | 10,924 | face_f, eyes_f, hair_bun, body_dress, boots_plain, hand_r, hand_l, off_orb |
| Fair Hob (`look:fairHob`) | 1,776 | 1,704 | 11,276 | face_broad, eyes_broad, beard_square, body_smith, legs, boots_cuffed, hand_r, hand_l, held_hammer |
| Fair Pip (`look:fairPip`) | 1,882 | 1,686 | 10,992 | face_calm, eyes_calm, under_short, hat_straw, body_shirt, legs, boots_cuffed, hand_r, hand_l, held_hammer |
| Farmer (`look:farmer`) | 1,758 | 1,712 | 11,920 | face_calm, eyes_calm, under_fringe, hat_straw, body_farmer, legs_patched, boots_cuffed, hand_r, hand_l |
| Fence (`look:fence`) | 1,916 | 1,892 | 12,598 | face_stern, eyes_stern, hoodHair_short, hood_deep, body_mage, boots_plain, hand_r, hand_l, off_orb |
| Freed Farmers (`look:freedFarmers`) | 1,844 | 1,818 | 12,694 | face_broad, eyes_broad, under_short, hat_straw, beard_short, body_farmer, legs_patched, boots_cuffed, hand_r, hand_l |
| Freed Herbalist (`look:freedHerbalist`) | 2,006 | 1,832 | 11,050 | face_f, eyes_f, hair_long, body_dress, boots_plain, hand_r, hand_l, held_flask |
| Freed Peddler (`look:freedPeddler`) | 1,914 | 2,046 | 13,342 | face_old, eyes_old, under_short, hat_felt, beard_grey, body_tinker, legs, boots_cuffed, hand_r, hand_l |
| Frost Disciple (`look:frostDisciple`) | 2,146 | 2,184 | 14,606 | face_calm, eyes_calm, hair_neat, beard_short, body_plate, legs, boots_plate, cape_drape, bracers, hand_r, hand_l, held_sword |
| Frost Giant (`look:frostGiant`, `enemy:frostGiant`) | 1,604 | 1,980 | 16,490 | face_broad, glow_broad, under_mane, helm_horned, beard_full, body_frost, thighs, boots_fur, hand_r, hand_l, held_club |
| Frost Jarl (`look:frostJarl`, `enemy:frostJarl`) | 2,336 | 2,628 | 18,480 | face_stern, glow_stern, hair_smooth, crown_ice, crown_ice_glow, beard_braids, body_dread, legs, boots_plate, pads_dread, cape_frost, bracers_dread, hand_r, hand_l, held_hammer, ice_pads, rune_chest, fur_shins |
| Frost Thane (`look:frostThane`, `enemy:frostThane`) | 2,154 | 2,590 | 16,966 | face_broad, glow_broad, helm_horned, beard_full, body_leather, legs, boots_cuffed, pads_leather, cape_fur, gauntlets, hand_r, fist_l, held_axe, off_shield |
| Goblin King (`look:goblinKing`, `enemy:goblinKing`) | 2,064 | 2,174 | 12,970 | face_goblin, eyes_goblin, crown, body_king, legs_rags, cape_royal, hand_r, hand_l, held_club |
| Goblin Slinger (`look:goblinSlinger`, `enemy:goblinSlinger`) | 1,658 | 1,850 | 11,232 | face_goblin, eyes_goblin, bandana, body_goblin, legs_goblin, bracers_goblin, hand_r, hand_l, held_sling |
| Goblin Trader (`look:goblinTrader`) | 1,806 | 1,942 | 11,094 | face_goblin, eyes_goblin, cap, body_vest, legs, boots_cuffed, hand_r, hand_l, off_tome |
| Goblin Tyrant (`look:goblinTyrant`, `enemy:goblinTyrant`) | 2,014 | 2,264 | 16,140 | face_goblin, eyes_goblin, helm_horned, body_dread, legs, boots_plate, pads_dread, cape_drape, bracers_dread, hand_r, hand_l, held_hammer |
| Goblin Warchief (`look:goblinWarchief`, `enemy:goblinWarchief`) | 2,040 | 2,318 | 15,562 | face_goblin, eyes_goblin, helm_horned, body_leather, legs, boots_cuffed, pads_leather, cape_fur, gauntlets, hand_r, hand_l, held_axe |
| Grass Shaman (`look:grassShaman`, `enemy:grassShaman`) | 1,804 | 1,836 | 11,508 | face_goblin, glow_goblin, wizard_torn, body_shaman, legs, boots_plain, hand_r, hand_l, held_staff |
| Healer (`look:healer`) | 1,984 | 1,592 | 10,160 | face_f, eyes_f, hair_bun, body_robe, boots_plain, hand_r, hand_l, off_orb |
| Imp (`look:imp`, `enemy:imp`) | 1,556 | 1,902 | 13,092 | face_demon, glow_demon, horns, body_bare, legs_demon, bracers_spiked, hand_r, hand_l, wings, tail_demon |
| Iron Armor (`look:ironArmor`) | 1,988 | 1,892 | 11,070 | face_stern, eyes_stern, hair_long, body_smith, legs, boots_cuffed, hand_r, hand_l, held_hammer |
| Iron Healer (`look:ironHealer`) | 1,994 | 1,880 | 11,546 | face_fStern, eyes_fStern, hair_long, body_mage, boots_plain, hand_r, hand_l, off_orb |
| Iron Order Armor (`look:ironOrderArmor`) | 2,060 | 2,016 | 12,474 | face_bearded, eyes_bearded, hair_neat, beard_short, body_smith, legs, boots_cuffed, hand_r, hand_l, held_hammer |
| Iron Weapons (`look:ironWeapons`) | 2,054 | 1,916 | 11,226 | face_fStern, eyes_fStern, hair_spiky, body_smith, legs, boots_cuffed, hand_r, hand_l, held_hammer |
| Light Disciple (`look:lightDisciple`) | 2,008 | 1,674 | 10,206 | face_f, eyes_f, hair_bun, body_robe, boots_plain, hand_r, hand_l, held_staff |
| Mayor Brenna (`look:mayorBrenna`) | 2,132 | 2,068 | 13,148 | face_fStern, eyes_fStern, hair_bun, body_royal, legs, boots_cuffed, cape_drape, hand_r, hand_l, off_tome |
| Merchant F (`look:merchantF`) | 1,958 | 1,750 | 10,880 | face_fStern, eyes_fStern, hair_bun, body_dress, boots_plain, hand_r, hand_l, off_tome |
| Mysterious Wanderer (`look:mysteriousWanderer`) | 2,114 | 1,736 | 12,006 | face_bearded, eyes_bearded, hood_deep, body_robe, boots_plain, cape_roll, hand_r, hand_l, held_staff |
| Necromancer (`look:necromancer`, `enemy:necromancer`) | 1,822 | 1,742 | 11,602 | face_old, glow_old, hood_deep, body_mage, boots_plain, hand_r, hand_l, held_scythe |
| Oak Armorer (`look:oakArmorer`) | 1,928 | 1,956 | 11,924 | face_broad, eyes_broad, hair_neat, body_smith, legs, boots_cuffed, hand_r, hand_l, held_hammer |
| Oak Gambler (`look:oakGambler`) | 1,888 | 2,080 | 12,498 | face_stern, eyes_stern, under_short, leathercap, body_coat, legs, boots_cuffed, gauntlets, hand_r, hand_l, off_orb |
| Oak Healer (`look:oakHealer`) | 1,770 | 1,560 | 9,784 | face_calm, eyes_calm, beard_long, body_robe, boots_plain, hand_r, hand_l, held_staff |
| Oak Weapons (`look:oakWeapons`) | 1,818 | 1,974 | 12,328 | face_fStern, eyes_fStern, under_ponytail, bandana, body_vest, legs, boots_cuffed, hand_r, hand_l, held_sword |
| Order Guard (`look:orderGuard`, `enemy:orderGuard`) | 2,072 | 2,398 | 15,960 | face_broad, eyes_broad, helm_guard, body_guard, legs, boots_plate, pads_plate, bracers, hand_r, fist_l, held_sword, off_shield |
| Peddler (`look:peddler`) | 1,814 | 2,050 | 12,132 | face_f, eyes_f, under_long, cap, body_vest, legs, boots_cuffed, hand_r, hand_l, off_tome |
| Pit Lord (`look:pitLord`, `enemy:pitLord`) | 1,512 | 1,880 | 15,458 | face_demon, glow_demon, horns_banded, beard_ember, body_pit, legs_hoof, greaves, bracers_pit, hand_r, hand_l, tail_demon, held_axe, pit_glow, pad_pit |
| Rift Knight (`look:riftKnight`, `enemy:riftKnight`) | 1,978 | 1,790 | 14,102 | greathelm, greathelm_glow, body_dread, legs, boots_plate, pads_dread, cape_drape, bracers_dread, hand_r, hand_l, held_greatsword |
| Royal Guard, Guard, Knight Champion (`look:royalGuard`, `minion:guard`, `minion:knightChampion`) | 2,072 | 2,428 | 15,458 | face_stern, eyes_stern, helm_guard, body_guard, legs, boots_plate, pads_plate, bracers, hand_r, fist_l, held_sword, off_shield |
| Royal Mage, Mage (`look:royalMage`, `minion:mage`) | 1,868 | 1,908 | 11,964 | face_calm, eyes_calm, under_short, wizard, body_mage, boots_plain, hand_r, hand_l, held_staff |
| Sb Alchemist (`look:sbAlchemist`) | 2,110 | 2,064 | 12,474 | face_f, eyes_f, hair_bun, body_tinker, legs, boots_cuffed, hand_r, hand_l, held_flask, off_tome |
| Sb Armorer (`look:sbArmorer`) | 2,014 | 1,842 | 11,156 | face_fStern, eyes_fStern, hair_bun, body_smith, legs, boots_cuffed, hand_r, hand_l, held_hammer |
| Sb Collector (`look:sbCollector`) | 1,746 | 1,540 | 9,980 | face_old, eyes_old, beard_grey, body_robe, boots_plain, hand_r, hand_l, off_orb |
| Sb Fence (`look:sbFence`) | 2,044 | 1,988 | 14,212 | face_fStern, eyes_fStern, hoodHair_short, hood_deep, body_scout, legs, boots_cuffed, cape_cowl, hand_r, hand_l, held_dagger |
| Sb Gambler (`look:sbGambler`) | 2,030 | 2,154 | 13,948 | face_fStern, eyes_fStern, under_long, hat_felt, body_mage, boots_plain, cape_drape, hand_r, hand_l, off_orb |
| Sb Healer (`look:sbHealer`) | 1,746 | 1,426 | 9,980 | face_bearded, eyes_bearded, beard_short, body_robe, boots_plain, hand_r, hand_l, off_orb |
| Sb Jeweler (`look:sbJeweler`) | 1,908 | 1,916 | 11,582 | face_calm, eyes_calm, under_short, leathercap, body_vest, legs, boots_cuffed, hand_r, hand_l, off_orb |
| Sb Master Aegis (`look:sbMasterAegis`) | 2,496 | 2,646 | 17,468 | face_fStern, eyes_fStern, under_long, helm_crest, body_plate, legs, boots_plate, pads_plate, cape_drape, bracers, hand_r, fist_l, held_hammer, off_shield |
| Sb Master Aether (`look:sbMasterAether`) | 2,428 | 2,350 | 14,152 | face_bearded, eyes_bearded, hair_spiky, goggles, beard_square, body_coat, legs, boots_cuffed, gauntlets, hand_r, fist_l, held_gun, off_battery |
| Sb Master Bard (`look:sbMasterBard`) | 2,012 | 2,080 | 13,426 | face_calm, eyes_calm, under_short, hat_felt, body_royal, legs, boots_cuffed, cape_drape, hand_r, hand_l, off_tome |
| Sb Master Blood (`look:sbMasterBlood`) | 2,270 | 2,134 | 13,232 | face_fStern, eyes_fStern, hair_long, body_scout, legs, boots_cuffed, cape_drape, hand_r, hand_l, held_flask, off_tome |
| Sb Master Chrono (`look:sbMasterChrono`) | 2,272 | 2,212 | 13,112 | face_bearded, eyes_bearded, hair_smooth, circlet, beard_long, body_royal, legs, boots_cuffed, hand_r, hand_l, held_staff, off_orb |
| Sb Master Elementalist (`look:sbMasterElementalist`) | 2,086 | 2,110 | 12,044 | face_f, eyes_f, hair_ponytail, body_mage, boots_plain, hand_r, hand_l, held_staff, off_orb |
| Sb Master Frostwarden (`look:sbMasterFrostwarden`) | 2,318 | 2,456 | 17,430 | face_bearded, eyes_bearded, under_short, helm_crest, beard_full, body_plate, legs, boots_plate, pads_plate, cape_fur, bracers, hand_r, hand_l, held_sword |
| Sb Master Geo (`look:sbMasterGeo`) | 2,008 | 1,674 | 10,206 | face_old, eyes_old, hair_bun, body_robe, boots_plain, hand_r, hand_l, held_staff |
| Sb Master Lightbringer (`look:sbMasterLightbringer`) | 2,136 | 2,022 | 11,724 | face_f, eyes_f, hair_bun, body_mage, boots_plain, hand_r, hand_l, held_staff, off_orb |
| Sb Master Pyro (`look:sbMasterPyro`) | 1,964 | 2,012 | 12,656 | face_bearded, eyes_bearded, wizard, beard_long, body_mage, boots_plain, hand_r, hand_l, held_staff |
| Sb Master Shadow (`look:sbMasterShadow`) | 2,150 | 2,058 | 14,496 | face_fStern, eyes_fStern, hoodHair_short, hood_deep, body_scout, legs, boots_cuffed, cape_cowl, hand_r, fist_l, held_dagger, off_dagger |
| Sb Master Soulwarden (`look:sbMasterSoulwarden`) | 2,176 | 2,158 | 13,512 | face_fStern, eyes_fStern, hoodHair_long, hood_trim, body_mage, boots_plain, hand_r, hand_l, held_staff, off_orb |
| Sb Master Sovereign (`look:sbMasterSovereign`) | 2,200 | 2,166 | 12,994 | face_stern, eyes_stern, hair_smooth, circlet, body_royal, legs, boots_cuffed, cape_royal, hand_r, hand_l, held_sword |
| Sb Master Windrunner (`look:sbMasterWindrunner`) | 2,494 | 2,638 | 15,098 | face_f, eyes_f, hoodHair_long, hood_plain, body_hunter, legs, boots_cuffed, cape_roll, gauntlets, hand_r, hand_l, quiver, held_bow, mantle |
| Sb Weapons (`look:sbWeapons`) | 2,004 | 2,076 | 12,060 | face_stern, eyes_stern, hair_neat, body_tunic, legs, boots_cuffed, cape_drape, hand_r, hand_l, held_sword |
| Scout Wren (`look:scoutWren`) | 2,422 | 2,518 | 14,578 | face_f, eyes_f, hoodHair_long, hood_plain, body_hunter, legs, boots_cuffed, cape_roll, gauntlets, hand_r, hand_l, quiver, held_bow |
| Sf Geo (`look:sfGeo`) | 1,770 | 1,568 | 10,086 | face_bearded, eyes_bearded, beard_long, body_robe, boots_plain, hand_r, hand_l, held_staff |
| Shield Brute (`look:shieldBrute`, `enemy:shieldBrute`) | 1,958 | 1,846 | 13,220 | greathelm, body_dread, legs, boots_plate, pads_dread, bracers_dread, hand_r, fist_l, held_hammer, off_shield |
| Siege Goblin (`look:siegeGoblin`) | 1,492 | 1,712 | 10,240 | face_goblin, eyes_goblin, body_goblin, legs_goblin, bracers_goblin, hand_r, hand_l, held_knife |
| Skeleton (`look:skeleton`, `enemy:skeleton`) | 1,412 | 1,606 | 9,952 | face_skull, glow_skull, body_bone, legs_bone, bones_r, bones_l, held_sword |
| Smith (`look:smith`) | 1,776 | 1,668 | 11,076 | face_bearded, eyes_bearded, beard_square, body_smith, legs, boots_cuffed, hand_r, hand_l, held_hammer |
| Squire (`look:squire`) | 2,004 | 1,930 | 12,590 | face_calm, eyes_calm, under_short, leathercap, body_leather, legs, boots_cuffed, gauntlets, hand_r, hand_l, held_sword |
| Sunford Cups (`look:sunfordCups`) | 1,988 | 2,062 | 14,048 | face_f, eyes_f, hoodHair_long, hood_trim, body_tinker, legs, boots_cuffed, hand_r, hand_l, off_orb |
| Sunford Gambler (`look:sunfordGambler`) | 1,850 | 1,930 | 12,562 | face_broad, eyes_broad, under_short, bandana, beard_short, body_vest, legs, boots_cuffed, hand_r, hand_l, off_tome |
| Sunken Priest (`look:sunkenPriest`) | 2,108 | 2,118 | 13,912 | face_calm, eyes_calm, hoodHair_long, hood_trim, beard_grey, body_mage, boots_plain, hand_r, hand_l, held_staff |
| Survivor (`look:survivor`) | 1,558 | 1,466 | 10,650 | face_broad, eyes_broad, bandana, body_rags, legs_rags, hand_r, hand_l |
| Syndicate, Syndicate Blade (`look:syndicate`, `enemy:syndicateBlade`) | 2,114 | 2,058 | 14,294 | face_stern, eyes_stern, hoodHair_short, hood_deep, body_scout, legs, boots_cuffed, cape_cowl, hand_r, fist_l, held_dagger, off_dagger |
| Syndicate Boss (`look:syndicateBoss`) | 1,832 | 2,046 | 12,842 | face_fStern, eyes_fStern, under_long, hat_felt, body_tunic, legs, boots_cuffed, cape_drape, hand_r, hand_l |
| Tinker (`look:tinker`) | 2,216 | 2,030 | 12,742 | face_calm, eyes_calm, hair_spiky, goggles, body_tinker, legs, boots_cuffed, hand_r, hand_l, held_gun |
| Town Guard (`look:townGuard`) | 1,976 | 2,142 | 14,338 | face_calm, eyes_calm, helm_guard, body_guard, legs, boots_plate, bracers, hand_r, fist_l, held_sword, off_shield |
| Trainer Aether (`look:trainerAether`) | 2,192 | 2,104 | 12,604 | face_calm, eyes_calm, hair_spiky, goggles, body_coat, legs, boots_cuffed, gauntlets, hand_r, hand_l, held_gun |
| Trainer Blood (`look:trainerBlood`) | 2,088 | 2,174 | 12,448 | face_stern, eyes_stern, hair_long, body_royal, legs, boots_cuffed, hand_r, fist_l, ears_pointy, held_flask, off_syringe |
| Trainer Chrono (`look:trainerChrono`) | 2,074 | 1,948 | 11,596 | face_old, eyes_old, hair_bun, body_mage, boots_plain, hand_r, hand_l, held_wand, off_orb |
| Trainer Geo (`look:trainerGeo`) | 1,788 | 1,592 | 12,002 | face_broad, eyes_broad, hoodHair_short, hood_trim, body_robe, boots_plain, hand_r, hand_l |
| Trainer Shadow (`look:trainerShadow`) | 2,150 | 2,238 | 15,516 | face_fStern, eyes_fStern, hoodHair_short, hood_deep, body_scout, legs, boots_cuffed, pads_leather, cape_cowl, hand_r, fist_l, held_dagger, off_dagger |
| Trainer Sovereign (`look:trainerSovereign`) | 2,114 | 2,126 | 13,374 | face_stern, eyes_stern, hair_smooth, crown, body_royal, legs, boots_cuffed, cape_royal, hand_r, hand_l |
| Villager (`look:villager`) | 1,700 | 1,854 | 10,886 | face_stern, eyes_stern, hair_neat, body_shirt, legs, boots_cuffed, hand_r, hand_l |
| Villager F (`look:villagerF`) | 1,856 | 1,642 | 10,676 | face_f, eyes_f, hair_bun, body_dress, boots_plain, hand_r, hand_l |
| Warden, Void Warden (`look:warden`, `enemy:voidWarden`) | 2,588 | 2,216 | 17,230 | greathelm, body_warden, legs, boots_plate, pads_dread, cape_torn, bracers_dread, hand_r, hand_l, held_scythe, greathelm_glow, warden_gear |
| Warlord (`look:warlord`, `enemy:warlord`) | 1,918 | 1,790 | 14,102 | greathelm, body_dread, legs, boots_plate, pads_dread, cape_drape, bracers_dread, hand_r, hand_l, held_greatsword, greathelm_glow |
| Weapony Landfill (`look:weaponyLandfill`) | 2,084 | 2,052 | 12,922 | face_bearded, eyes_bearded, under_short, helm_miner, beard_full, body_smith, legs, boots_cuffed, hand_r, hand_l, held_sword |
| Wind Disciple (`look:windDisciple`) | 2,416 | 2,550 | 14,186 | face_calm, eyes_calm, hair_short, body_hunter, legs, boots_cuffed, cape_roll, gauntlets, hand_r, hand_l, quiver, held_bow |
| Woods Trader (`look:woodsTrader`) | 1,832 | 1,972 | 12,588 | face_broad, eyes_broad, under_short, hat_felt, beard_grey, body_vest, legs_patched, boots_cuffed, hand_r, hand_l |

## To sculpt: people and humanoid monsters (0)

| Character | Drawn | Low poly up to |
|---|---|---|

## To sculpt: animals and other monsters (0)

| Character | Drawn | Low poly up to |
|---|---|---|
