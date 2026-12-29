# Prompts

## 2026-10-02

- 14:45 run in  sequential-worker-playbook style
- 14:47 stop
- 14:51 Explore all files under src to get a good understanding of how the project is structured.
  
  You are given a 3d world project already. Before you start implementing, remove leftover code from the old project that will clearly not be needed anymore.
  But be careful, the 3d world has some really strong 3d web game optimizations for rendering built in, that might be very helpful for the 
  performant implementation of the next game.
  rename the previous Game title to the new game and replace the ids to the new one
  
  I would like to create a new game called "Battlecross" (id: battlecross), which is an 3d game described in GDD.md, read it and 
  create actionable tasks
  in an implementation plan to fully build the game world and absolutely all mechanics described. 
  
  Adapt the F-Components to the art style of chaos-machine (icons should look futuristic and cute).
  the art style should low poly and cute like in this reference image of the game-and-feel-reference.jpg[Image #1] .
  
  I think its easier to create new character rigs for the NPCs and monsters.
  Don't include the BattlePass, Achievements, dailyLogins or dailyMissions or AdReward Buttons and modals. Remove the TreasureChest.
   
   see these reference images to implement the gameplay but use existing assets under public for units and enemies where appl[Pasted text #2 +91 lines]
- 16:16 logged in wrangler, added new git remote
- 17:34 if your headless chrom instances are taking pointer lock, its           
    effecti
- 17:34 /btw whats the progress and whats the estimation on left ite
- 19:32 no harvest. 1. yes. 2 yes, 3. dont know yet
- 20:06 merge battlecross-build into main
- 20:07 always write outstanding important decisions and questions to outstanding-decisions.md
- 20:35 commit it and bring main along
- 22:40 The map has an unimmersive map end [Image #3]. Also compose new music fitting the action-rpg genre with violins, pianos, occasional bongos/drums, slow and adventurous while harmonous. The characters need better choreographed animations, especially attack animations, all attacks need impact vfx and weapon swing trails, so the attack is visible. The game needs a full dialog system with speech bubbles, dialog system like in Gothic 2, so it can be voice over later easily with dialog line ids and each talking to an NPC has a pleasent dialog interaction instead of jumping into a modal. All Trade UIs need to be fully redesigned with an intended trade system like in Gothic or Skyrim, so that a trade feels like a trade and not like icons in another FModal. All F-Components need to be adjusted to match the Battlecross RPG genre and artstyle, the current UI doesnt match the colorful and cel-shaded chibi toon look. Try to improve human models a bit, they look like dolls right now. Redesign the houses in town to look more realistic and appealing, improve the quality drastically of the human models and the house models. The Class teachers can also be inside the town houses and not stay in a row outside in the town like puppets, give them a small routine, so they look a bit busy wandering around in a small area or doing things like eating, smoking, drinking and fighting or smalltalking to other NPCs. The equipment UI needs to be drastically revamped and improved, allow equipping in equipment slots like in Battleheart Legacy from an inventory. The Player also needs to be introduced in paced intervals to the core game features like equipping items, skilling Skills (also needs to be overhauled and made fancy, you can already create the art for the SkillMenu background, the InventoryMenu background, the TradeInventory background), how to fight (before the very first fight), how to use skills, how to learn skills(probably after entering the town). You can write all the points here in the roadmap.md as items and tick them off when your done. The over the head health bars look very low effort, lets give all health bars a modern look with 25%, 50%, 75% markers and a different variations of fancy health bar frames with ornaments depending on how special the enemy is, this applies also to the players health and mana and experience bars, exp bar probably dont need ornaments. The UI buttons during battles for skill usage need a significant improvement too, currently they look boring and programmatically drawn (go create some good art for it with the art-pipeline). The attack previewers on the ground are a good start, but look very rough and unfinished, improve the quality and make them easier to read and look better. The fights in the woods are quite repetitive, add some variance, maybe some optional corner has only one enemy and there should be openable loot chest granting random (fixed loot table per level) items/equipment/heal potions/mana potions to the player, so that there is something to do besides killing mobs, add some simple puzzles even a 10 year old can solve, like pressure plates activation in a specific order to open a hidden passage to a chest that was not visible before, add elevation to some levels, so its not always just a flat ground which is boring, add rivers and small pond the player has to walk around, add small tunnel systems and caves that may hide loot or some optinal enemies, sometimes significantly higher level to level faster if you have a good build. Propose more additions to levels to make them more exciting to enter and explore in the level-ideas.md in bullet points.
- 23:10 #11 do also helmet, boots, gloves equipment slots. #13 mana potions are also items for the belt to use at a later time. #14 I already signed in to Gemini. # 15 parchment panels yes, do it
- 23:12 The map also insnt very exciting to watch, very low effort it seem [Image #4].

## 2026-10-03

- 00:09 enlarge the references so icons fill their frames
- 00:09 /btw whats teh estimated time for the outstanding items
- 00:10 17 reroll
- 02:31 18 yes, keep control with a Leave button. 22. you is fine. english fallback VO, otherwise gracefull fallback to silence(never show errors for not found VOs). 27: Keep it for sure.
- 02:43 The smithy floor has some overlapping planes problem leading to texture tearing/texture flickering. check other models for this problems too and keep in memory to not produce these errors ever again in a 3d web game project.
- 02:45 sometimes the city ground is seeable through the house ground.
- 02:47 Also improve the player portrait everywhere with a painted version
- 11:44 merge battlecross-build into main and move to main
- 11:59 delete the battlecross-build branch. The character preview is not correctly working [Image #5] in the inventory/equipment screen.
- 12:04 theses skill icon buttons need to be painted too, they stand out[Image #6], paint all icons in the game, otherwise there is a style break. What does the yellow like mean? No player understands it[Image #7].
- 12:10 do ###62 and ###63
- 13:23 do #62-65
- 14:55 do #66
- 14:56 do #2 next, then #3 (though I am not sure if the player may not get lost in the town after the action, migth be bad for playtesters on Poki)
- 14:57 also do #5 and #6
- 16:13 do #1 next or in parallel.
- 16:45 added gamemonetize id, no neeed to build it, clean up the outstanding decisions. main is the default branch.
- 16:45 do #68 and #67 next.
- 17:34 do #69 - #71
- 17:35 after that do #36

## 2026-10-04

- 00:20 run in  sequential-worker-playbook style and do #9,  #10, #14, #15, #16, #18, #19, #20
- 00:35 D57 of cause not. D61 yes. D65 yes. D68 yes. D72 I logged into wrangler, you do the deployment.
- 17:00 Is this the experience bar below the mana bar? [Image #2] it looks misplaced and lower quality, lets instead make the experience bar a fancy circular bar around the player portrait, make the background and framing of the level badge bottom right of the portait more fancy and special[Image #1].  The current starting level in the woods is too easy, its  impossible to die with 200 hp and the enemies being to few and being to weak to even make it close. Lets balance that level so that a player with that never uses his "1" skill does survive with 1-5 hp if he doest no drag the enemies out and just directly attacks and waits for the enemies to die on click and he does not cancel any of his attacks.
- 17:22 There is a weird light green to dark green transition without any transition smoothing of the colors[Image #3][Image #9], also there are some weird lines like this on the grass ground [Image #4], remove them. the grass details on the ground seem to be horizontally inverted[Image #5] [Image #6]. There are some visible seems on the houses built in the city, can you merge those vertices, so they dont produce this plane flicker?[Image #7], its bacically with every house[Image #8]. That green chekmark is a bit big and the "Gelernt text should be written below to not write out of bound of the card[Image #10]. All close buttons are a plus icon instead of the standardised X icon indicating cancellation[Image #11]. Do #72-73
- 18:41 do #73
- 20:10 hwo far is chatterbox, I dont see progress

## 2026-10-05

- 12:02 do #X1
- 12:05 do #X1
- 12:07 . The cinematic trailer should be around 60-90 seconds long
- 12:45 rename it to battlecross-cinematic-trailer.mp4
- 12:50 do #74
- 12:50 remove the VOs from the cinematic trailer, their quality makes the video worse, just use the music and sound effects from the fights.
- 15:30 make the sword trails differ by weapon type. The dragon boss is still looking ugly, improve his visuals. Also add two 4 seconds long walks through the city sunford in the next cinematic trailer run after fixing the dragon model
- 17:31 the vfx look better now, but the sound effects are really low-effort, polish them significantly to fit the action used, so the cinematic trailer sounds epic, not like a tetris game. the dragon boss looks better except for its feet stomp animation looking like a clay figure, give him some realistic movement and polished AAA game studio level animations for all parts of his body. Then after all is done recreate the cinematic trailer.
- 18:49 The sword swings still dont sound like a sword swing, but like a club. Improve the sound designs of the attacks and the impact sounds, so the trailer can actually render with high-quality sounds. Design a new cinematic trailer with realistically sounding piano and violins and percussion instruments and bongos and drums and accustic guitars and cellos, make the pacing fitting to the cinematic trailer, but keep the soundtrack as a track for the game too.
- 22:19 render the new cinematic trailer afterwards.
- 22:33 The boss battle read the same currently, a 3d model that spawn a bunch of attacks at the player, either meteor style or a cone outwards from where he stands, this is boring. Please do a web-search on Battleheart Legacy boss fights and other 3d top-down boss fights like in arpgs. In Battleheart legacy for example there is a goblin on a boar fight where the boar is occasionally charging at the player and can ram into the battlefield borders, making him not attack anyone as he knocked himself out for a while if the charge did not hit the player(if hit the player, then the player is brutally dragged along and stunned for 2 seconds hanging on a fence or wall for example, also after the boar has taken 50% of the total health bar the goblin jumps off and fights like the usual goblin but with stronger and more versatile attacks while the board runs towards the edge of the map(where there is a path) and despawns behind the edge, this is a fun and engaging boss design. Or a dragon that takes off mid fight and flies in to  burn down areas of the battlefield with a trail of fire coming from his mouth). Can we design some additional boss fights in that complexity level with the boss being more engaging and interesting to fight. Dont remove the old Bosses yet, we might reuse them later, but I want to use the improved boss fights in the next cinematic trailer and they need to look epic(also it would be cool if the player would occasionally dodge some attacks from the bosses, currently only the gunman fighting a boss moves during the fight due to his skills, but the mage and the knight just stand and hit or cast spells, this reads as boring an monotonous).
- 23:40 go ahead with the boss fight designs, the old bosses appear as mini-bosses on some other new maps mid-way in the level and are a lot weaker, counting and acting more like elite mobs than bosses, but have the same variety and have differently colored 3d models and slightly differen 3d model shape to distinguish from the new boss designs.
- 23:41 dont forget to redo the chatterbox VOs for the new boss texts and mentions

## 2026-10-06

- 01:26 keep the boss lines. zones are right for now. ok to blood-only. cap to 4 skeletons
- 01:28 outstanding-decisions.md is badly formatted, i cant see the rendered version in Webstorm
- 01:53 fade the rocks, go ahead with 42. call the skill publish-cinematic-trailer and publish the current trialer
- 02:03 dont rerender the trailer, the current one is ok for the youtube release.
- 04:26 fold the Studio lessons into the publish skill
- 13:44 lift the dpr cap, go with your recommendation on 43
- 14:46 ignore the real mid-range phone test, I will yield on poki playtests.
- 14:47 do #76 and #77 in optimal order, do your recommendations
- 15:10 if you were using stonixk profile, its should be free now and has quota, go on then. ok, show me the logo comparison when ready in a browser page comparison
- 16:35 I dont like both, especially the fonts, the game is called "Balltecross" and not "Battle Cross", the B image font of Battle is ok, try different designs. I also feel like the club/staff of the crossed sword with staff is just not spectacular enough, better us a glowing fancy mage staff instead of a monks staff. Do 3 new versions and show me the visual compare again
- 18:00 pick D but with the Font and text from C logo
- 18:12 yes go with D+C
- 19:15 yes update the youtube thumbnail
- 20:34 try to find stray processes, especially claude subagents or chrome processes that are not used for a long time or have not direct parent anymore, because they were forgotten or node.js instances. Something is blocking the cpu

## 2026-10-07

- 02:58 didnt we add english chatterbox VOs for all dialogs and text? When I play the game via wavedash, no sound and no music playes with volume turned on
- 03:00 music plays on surge.sh
- 03:00 nevermind, was physical mute button
- 03:55 it seems some chests drop its loot directin inside them and it cant be retrieved anymore, I opened 3 chests in the goblin hollow and searched for the 4th shown right to the "Leave" button but couldnt find it, I assume one path is cut off or missing to the last chest. Move the "Leave" button the top left corner and make him 20% smaller on mobile, otherwise the player cant explore the area anymore and search and fight other packs of enemies with the button hanging in the middle. The Map is too small on mobile landscape, it should cover almost the whole screenand the UI elements can overlap it. There is a bug right now that the select square is shown over the cut out map[Image #1]. The edges of each level has a contour line that seperates the art between a light and a dark area(the dark areas is assumed to be outside the map and therefore darkened, but this looks weird and not natural, better make a softer darkening transition with a soft fog or fog of war for example). The table at wren does not have collision. There should be tasks like "Kill 10 Goblins" or "collect 6 heal plants" or "defend caravan on the path to oakhaven" with a payment and some extra xp at questboards in town, there is already a blackboard in Sunford, probably need to put one in Oakhaven and a bigger town too. I think the game needs a big town with teachers for all classes and secret traders(unlocked via quests you do for them, offer more rare and epic items for offer if unlocked) and 4 secret classes, (add 8 different plants with new models to do alchemy with, add a teacher for alchemy, alchemy can create potions for temporary stat boosting during battles). add VOs with chatterbox for all new character dialogs. Spread 6 treasure chest map pieces in the low level areas as pickupable items and burry a treasure chest in one of the mid-level locations that can only be excavated once the map was fully assembled and the player explained how to get to the treasure chest and marked in the quest log. Add plants to all locations, they are rather rare, maybe 3-4 plants per location entry, they respawn on reentry to the same area just like the minor minions like goblins to farm exp. The player should be able to upgrade every piece of equipment he wears for gold which increases the stats marginally but they increase based on the quality level(common, uncommon, rare...), upgrading becomes increasingly expensive to prevent becoming overpowered fast, the main progression should be rare, epic and later legendary gear that has the best stats and increases fastest. Add a gambling type of character that allows the player to bet some amount of money to play a memory like game on a time counter, if the player finishes it on time, he doubles his money, successive plays become harder and harder as the games offers less and less time to win it (after winning 5 times - hardest time limit - the player gets a random legendary equipment piece as a reward in addition to the coin/gold reward. This type of gambler is inspired by the Zeldo OoC bow and slingshot gambler market stand). Create another gambler doing this with same sort of rewarding but with a item battle game(the player and the enemy offer items for salvage, whoever offers the highest coin value item wins a point, 2 win points are needed to win a game, games get harder as the gambler offers more and more expensive items, the clue is the player loses his items during this game no matter if he wins or loses, after 3 wins the player get a random epic equipment item, this gambler is always in Sunford and oakhaven, the game entry fee is quite low due to the player loosing items in this mini-game, the player can only participate in this game if he has at least 3 unequipped items in his inventory, each won game gives a little bit XP too). Create all the missing icons for this game with art-pipeline and then continue with the world map art. write all this tasks as new bulletpoints on the roadmap.md and tick them off when done.
- 04:51 add #95 and #96 when your done with the current task.
- 15:55 /btw whats the current estimated time, what is done code wise
- 17:11 also do #98
- 17:13 also do #97
- 18:21 /btw whats the current estimated time, what is done code wise
- 21:39 fix the bugs then

## 2026-10-09

- 13:28 I saved the game from wavedash as an PWA to the Iphone homescreen, but the progress didnt last across full app close. Can this be solved? A persistence that survives an IOS full close of the app?
- 13:35 yes build the cloud-save
- 14:24 Add a save system to the game that allows manual saves in the SettingsMenu->Save (4 different slots) and SettingsMenu->Load and a button "Start New Game" in the SettingsMenu at the top of the panel along with the automatic saving. So that a player can create multiple save games to try out different builds.
- 14:44 contineu
- 15:08 The save, load and "start new game" (below load button) should be on the pause menu not in the SettingsMenu, the Save and Load tabs should become own buttons below the continue button, so the player can quickly access saving and loading
- 15:14 I tried the manual save and load and it did not load me into the exact position I saved and the 2 goblins I killed right before saving also werent killed, I need you to cloud save the state at the moment of a manual save event. and loading loads the player at the exact coordinates, not just at the start of the level. It also seems that chests are in closed state on reload, maybe thats the re-entering a location re-populates it. A load into a location should not execute that as the location was not left after a clear but needs to load the exact location state it was saved under(saving the remaining enemies and their location and the plants and the chest contents and open/closed state etc.)
- 15:41 there is a layout shift between first view of the loading screen layout[Image #1] and after I clicked a load state button[Image #2]

## 2026-10-11

- 16:10 do #99 - #115
- 16:23 #108 means the character button that is highlighted with a yellow frame on the map. regarding the new location layouts, maybe add a mountain path winding upwards or around a mountain  for the moutain location. The sunken temple could be real temple layout with open doors to hallways an bigger temple rooms. The Oakhaven outskirts could be a real weat field with paths along the ways and the weat field having the enemies on them.
- 21:21 this result is bad[Image #3]
- 21:56 the mountains where overgrowing the landmass, the art is not matching the the other icons and item art-style
- 21:56 yes do the skill sheets
- 22:33 check all spell combinations and create a website launched on my github pages under https://konstantinsteinmiller.github.io/battlecross/wiki That give the player a way to explore and experiment with different builds with stats skilling and the full skills path. Meaning which skill a player playing this game would get at which level and at which locations in the game, this is mostly for engaged players who would like to enjoy maxing out different gameplay versions with the powerscaling fantasy, by optimizing skill selections to have a unique character build while being exceptionally good at something like "Glass Cannon"/"Crowd Control"/"Summoner" etc.. Take inspiration from how Diablo 2 builds and guides are structured. The website should be an excelent browsing experience for the desktop browser where the player can plan out his own build with a character builder tool and item and skill planer, but also have already finished standard character/class guides that not only go for 1-class builds but also mix and match skills from different classes to either maximize damage or roleplay a specific role, e.g. summoner could also use tech turrents and wolf summons along with soul revivals etc. be creative,  I need you to start with at least 16 unique game builds, a player can test out. This website will be updated regularly later and is supposed to keep player engaged beyond the first Main Quest clear. The website also offers a lookup where each item can be found, not only in the locations, but also which trader and secret trader might have an item early in the campaign.
- 22:34 The website must also be beautiful like the game and can reuse art e.g. for items and characters on the website, make it look extra fancy and worth coming back to.
- 22:34 the website should also give an overview of all available quests and also how to unlock the secret traders and secret classes
- 22:34 do both, in that order
- 22:56 paint them one at a time with review
- 22:57 The site is english only(web users can always use googles auto-translate)
- 22:57 yes, commit only the wiki work and push
- 23:08 The website should also be mobile friendly, so a mobile player can also use it while playing the game and having to lookup builds quickly
- 23:17 I enabled pages, check if the deploy works now
- 23:17 yes, resume the sheets tomorrow
- 23:33 repaint the map with the fixed prompt too. do #117
- 23:36 A build consists of 8 skills and 4 passives, the current wiki shows only 6 active skills. Also I think the builds should synergize on the same stat usage e.g. pyromancer with elementalist spells as both use mostly intelligence stat scaling for the spells and therefore have the highest damage output if intelligence is the highest stat through equipment and level up stats.

## 2026-10-12

- 00:14 add more builds, at least another 20 builds that are unique and approach the game from a different angle, maybe try some full glass cannon builds for dex, for skill and for intelligence, but also some immortal tank builds etc.
- 00:17 [Image #1] these cards also only show 6 skills, instead of all 12.
- 02:35 the dog now clips into the floor while walking. The mining nodes cannot ever be placed in connection hallways as the should have collision too and therefore would block the path, rearrange the spawn points or mining ore, so they can never block paths. The prisoner coming out of the cage should look like a real npc not some fake fading away. If its a quest relevant one or a unlock of a trader/class teacher, he should quickly explain who he is(VOed).
- 02:43 aegis tower shield has a stat called a block reflects 2000 damage, isnt that op, how is block working and how to trigger it?
- 02:46 are there even items with charisma as main stat for playing a pure charisma build?
- 02:47 add charisma items to fill those gaps, so a full charisma build is a viable option.
- 03:57 call bear actually spawns a wolf 3d model. Silverbridge is a bit tight on the bottom row, add a bit more space so the palyer can walk between the houses and past the teachers in the bottom street at the water
- 04:21 it seems some messages are not translated, I saw a notification or something with the windrunner teacher that was not translated, check all translation ids and translate all missing text messages

## 2026-10-13

- 15:12 is #107 and #108 done?
- 15:13 stop the pulse once the character page was opened
- 15:13 finish the icons
- 16:16 /btw whats the estimated time?
- 16:17 also do #94
- 16:42 please do #117 - #123 next. At the end verify all VOs are correctly speaking what the text says as a quality measure and no VOs are missing for all the characters in the game.
- 18:41 mark the bullet points done when the task are finished
- 19:04 also do #124
- 20:18 I submitted some sound ratings already, go fix them, while I keep ratign the rest
- 21:27 I rated more sounds, fix the new rejections too
- 21:50 I picked the alternatives, check them
- 21:53 I rated the rest, check them

## 2026-10-14

- 00:13 on mobile as PWA the game controls can bugg out and the player moves into one corner, only minimizing and maximizing app on iphone helps. Some new mythic icons are missing painted icons. new items have some translation keys missing like mod.healPower. Fix all missing translation keys.
- 02:55 repaint the gloves and do #94 too
- 14:45 rework the map prompts and try once more.
- 16:51 repaint the top-right quarter
- 17:55 split the top-right quarter into smaller pieces
- 20:13 do #125

## 2026-10-15

- 16:33 The games highlights like in this screenshot[Image #1], should not be rendered ontop of modals. Also the tabs are looking unprofessional with the hovering over the top side of the modal with a gap between the selected tab and the content border. Make it like in zora-arena, so the tabs acutally look decent and not buggy.
- 17:07 the windmill here seems broken [Image #2]
- 17:10 this ring on the island ground is chopped and looks very buggy[Image #3].
- 18:41 the mine button text has bad contrast to the background of the button. The enter a village or location button needs the same "E" shortcut.
- 18:52 I would like to bring this game to PlayStore using the tauri build and the PlayConsole like we did it for Chaos Arena, wich preferably all 3 ad providers AdMob, Ironsource and UnityAds. The C:\Users\konst\chaos-arena project already contains everything needed to make the workflow and ads integration work. Build a mobile release implementation plan based on the analysis of chaos-arena project and write it to mobile-release-implementation-plan.md using the planning mode.
- 18:58 The stones in this game have holes which shows the ground, this is a bug, either fix the stones with another quad that completes the convex hull or merge vertices, so the whole can nevers appear [Image #1]
- 19:00 lock to landscape is great on mobile build. Audience preferably 13+, 16+ or 18+ if rejected due to not child friendly in first submission.
- 19:52 lets remove this sunlight bubble on each of the buttons, I think it looks plastic and fake[Image #2]
- 21:55 this can still happen I think [Image #3]

## 2026-10-17

- 21:49 the muted icon shows a speaker and a plus icon instead of at speaker with an x icon that shows its turned off[Image #1]
- 21:50 do #137 and #138
- 21:54 The smithing UI background needs to be painted too[Image #2].
- 21:57 The Sister Lune should also have a dialog to create potions, also paint the UI background of the potions UI, try to reuse VOs from the other alchemist potions UI character in Silverbridge.
- 23:13 fix the muted icon prompt
- 23:20 do #143, #144, #145, #146 and #147
- 23:20 then mark all bullet points done that are done

## 2026-10-18

- 00:08 i updated #145
- 00:09 do #126 - #129 next and tick off once done
- 00:10 and do #131, #133, #134, #137, #138
- 01:12 do the paintings please with the art-desk
- 01:30 One user on an Android phone has the Samsung Internet browser with the native phone dark mode turned on and gets such an aggressively overridden CSS(I had tried to remove the overide CSS dynamically in the past, but was not successfull.)[Image #3], while the real game e.g. in Chrome looks like this[Image #4]. Is it possible to precorrect the colors, so that the aggressive, non-removable Dark Mode override can be countered, so the game looks like in the chrome version? How would the detection work, to not bother normal browsers (non-broken like Chrome Safari etc.). In the end if its successful, I want to create a skill from this learnings that allows me to do this situational correction in all games with CSS UIs.
- 01:35 publish that page for screenshotting to a surge.sh domain, so I can share it with my friend quickly to make the screenshot on his phone.
- 01:46 check the art desk results and slice them. Here are the screenshots from the Samsung mobile browser with dark mode on [Image #5] [Image #6] [Image #7][Image #9]
- 02:48 no need to check PNG, SVG and data-URI backgrounds, it just affects CSS styling
- 03:23 yes, repaint the bar frames and ornaments
- 03:24 check off done bullet points in the roadmap please
- 03:34 do #136
- 03:34 and #137
- 03:39 A first time player will have a hard time understanding how to browse the class skills in the SKills UI of the player inventory[Image #10] as the 16 class icons cover almost all of the height here, make the screen scroll to the classes skills once the player clicks on any of the class icons in the Skills UI[Image #11], that should make navigating easier.
- 04:00 do #137, #139, #135
- 04:36 keep track in a project memory to always add VOs to new or changed dialogs for all the VOed languages in this game.
- 04:44 on such a small screen viewport, all buttons are too big, they should automatically adapt to screen size by percent width and percent height[Image #12], otherwise the player is clustered with UI that is big and easy to click but doesnt allow to see the path and monsters etc.
- 05:05 do #148 and #149
- 11:54 yes, queue the 20 smith sheets. here are the 2nd round for the calibration on Samsung Internet [Image #13] [Image #14] [Image #15] [Image #16] [Image #17]
- 12:12 yes, publish calib3 to surge. Also These 2 Badges are kinda doing the same thing, they show the location name and the progress, but in different ways, they take a lot of space at the top, can you remove one and combine the two into one, so show the location icon (icon included in the left part of the framing of the badge like in portrait UI e.g. in WoW), the location name, the locactions level, and the clearing level with a number and a dot system over each other. Move this new badge below the Player portrait and coin UI. Make the players heal bar the iconic slighly light reddish colors, so its clear the top health bar is a health bar and not a endurance or whatever bar, probably the same reddish colors as the heart icon left of the frame. Change this triangle pointy ornaments to something fancy and nice looking[Image #18].
- 12:24 the prisoners cage cannot be opened by clicking on it with the key picked up, only E works
- 12:28 ok, lets stop the chatterbox voice-over work for now after the german translations and put the remaining on the vo-todo.md. 1400 files per language is anyways too big for CG, so we can only ship english.
- 12:31 A lot of dialog lines are duplicate, cant we just use one female and one male voice for this depending on the character speaking it and speak all female dialog lines in the one female chatterbox voice and the male in the male chatterbox voice? How many files would this shrink down (or is it like this already?) for e.g. French and the remaining languages?
- 12:40 yes, queue the champion frame repaint. Ok, so lets do the smaller voice over option version for the other languages other than english, mark it in the vo-todo.md, with the most important voice lines being "Can you teach me that?", the "I got to go" exit dialog line all story related lines like the goblin king beaten monolog, the dragon defeated monolog etc. which lead to a decision and the most important story driving dialog lines.
- 12:55 do #150 and #140.
- 13:05 I at max found 5/6 treasure maps, can you add 2 more spare treasure maps that can be found at oakhaven outskirts and the sunken temple (if there are none yet), so the player has a better chance to find them all, otherwise its really hard to get all exact 6(maybe not even possible, I searched for them in 3 full playthroughs)
- 13:26 yes, export and queue the adamant sheets
- 13:30 no need any treasure map pieces hints, its an optional puzzle for explorers. 52. yes expand the catalog with fixed items for the other stat weapons with fixed stats per item, no rolling stats values.
- 13:33 53. yes, do the the syntesis. create the generated files, but not into public/ yet. 54. yes paint with Gemini art desk. 57. recommended, 58. recommended. remove the answered or obsolete decisions from the outstanding-decision.md
- 14:24 yes, re-roll adamant darker and queue the rest. here are the remaining screens for the calib3 [Image #19] [Image #20]
- 14:27 ignore ending.note.* epilogue lines for VOs, its too much the player can read it if he made it that far.
- 14:33 Currently the  virtual joystick is fixed in a spot in the bottom left corner, allow to also spawn the virtual joystick on mobile if the player taps in the bottom left corner(dont make it too bug, but corfortable enough so the player has space to the left and bottom to drag the joystick handle down and left for good movement behaviour), the virtual joystick moves from its fixed position to the tapped position and the player can move the joystick from there, so its more comfortable to play on mobile portrait and landscape and tablet(for tablet mind that the distance from the tablet edges are more important here, as the tablet is bigger physically, and tapping in the bottom left corner is harder when the player tries to hold the tablet like a handheld console or mobile device.)
- 14:34 retry the adamant sheets after 15:23, the reset is at 15:11 I think.
- 14:56 yes, publish calib4 to surge. One playtester said the following on an android phone landscape: "Oh und die Sprechblasen bekommen manchmal ein Update oder sowas und verschwinden für einen Bruchteil einer Sekunde und tauchen dann wieder auf.", try to find out why and fix it.
- 15:38 lets use another gemini profile, as currently the art desk is shared with the mega droid profile
- 15:42 signed in, queue the adamant sheets
- 15:42 /btw what is out standing and whats the estimated time?
- 15:48 closed the window, queue the sheets. about the open questions: barks count as core voice lines. Elder Mara, yes. #150 yes do it.
- 15:50 here are the calibrate 4 screenshots [Image #22] [Image #23] [Image #24] [Image #25] [Image #26] [Image #27]
- 16:34 here the apply fix version: [Image #28] [Image #29] [Image #30] [Image #31] [Image #32]
- 16:35 yeah, keep the dex-adamant etc.
- 16:38 create support and hyper buffer build or 2 for the wiki section
- 16:39 update all items on the wiki with the new smithing posibilities, the new dex weapons and the new charisma wepaons and equipment
- 16:49 yes, fill the charisma and dexterity gaps, are there other gaps for skill based builds items or for endurance and strenght and intelligence? fix those too.
- 17:54 yes, queue the fill sheets
- 18:23 keep them, they look fine. mark done tasks done in the roadmap. is there any paints outstanding? what is with #107 and #94?
- 19:42 yes, fix the map manifest and queue the two pieces
- 21:25 yes, run the stitch and the type-check
- 21:31 yes, compress it and show me the map
- 21:31 yes, check the map in the world-map screen
- 21:37 there is a very hard texture edge now at the town exit areas, that clearly looks like a bug to the player and devalues the experience[Image #33], why is there such a big texture difference anyways, just keep the town ground texture with more grass and no stone for all around the town the forest borders.
- 21:38 there are now mountains reaching into the ocean on the new map[Image #34], better use the previous
- 21:41 The close button is an plus again and not the standard X icon[Image #35]. The blue buttons are very dark now, is the lumina correction applying on my brave browser?[Image #36], thats a bug, it should only apply on Samsung Internet browser with a dark mode on.
- 21:42 [Image #37], the muted X is also a plus, maybe from recutting painted sheets?
- 21:43 this call to action badge does not do anything when clicked[Image #38]
- 21:47 [Image #39] the player model is too far up and the head it cut off at the top edge, the "Item increases stats" green badge is also cut of at the top side (found on desktop, check mobile too). remove the brown plate below the characters rotating 3d model, it makes no sense and looks ugly.
- 21:53 Can you make that FLogoProgress and location change progress bar more fancy and having drawn ornaments that give it more style? [Image #40]. Please add a minimalistic monster clicker to kill game where each click makes one sword slash at the monster and when the monster is dead with a tiny spectacle, the next stronger monster appears. Its important that this mini-game is super small in code size and doesnt need any image, so that the player can play this mini-game during loading times and during the first-load to waste some time with a funny and dumb, yet time-bridging mini-game, e.g. like the chrome 404 dino game, but during the loading times as a quick distraction and fun entertainment. The hero can be the male on the first-load screen, but from the then on location or F5 reloads have also randomly male or female hero with a sword and shield fighting monsters, first wolfs, then golblins, then treants, then elementals, then golems, then dragons, then demons etc.
- 22:12 that ornaments look ugly[Image #41], the crystal progress indicator is fine. The mini-game should live below the progress bar and only react to any  keyboard key or tap or mouse click to make an attack. the drawn art itself need to be more like the 3d versions of the monsters and the heroes in game, but can be drawn approximations from code created from the real models.
- 22:12 The mini-game currently only reacts to mouseclick into the mini-game div itself, but it should react to every click on the window.
- 22:13 with the loading mini-game we dont need that maskot anymore for now, remove it from the loading screens[Image #42]
- 22:17 yes, add the ornaments to the static splash too. Also please repaint these wooden cuts, they dont read like wooden cups really[Image #43].
- 22:20 that tutorial puzzle is right in the players face at start and overwhelming move it north to a free plane after the first enemy group in the tutorial level[Image #44]
- 22:33 that character glided in instead of walking/running[Image #45]
- 22:35 The loading mini-game does not need a health bar or hit counter, remove them. But increase the model detail quality enourmously, so the player actually wants to look at the hero and the monsters.
- 22:39 The tutorial level balance is now extremely off if the player learns the shadowstep skill, I just too 20% of my hp bars as damage and basically shred everything. Rebalance that fight, so it becomes quite close (rebalance dynamically if the player learns shadowstep in the tutorial level, increase hp of all enemies by ~100% or whatever is fair, so the player can win at ~5% hp left and 0 attack dodges and no used potions during the fight)
- 22:41 or better start the loader mini-game with a goblin, that more iconic for a fantasy game and continue with the treant
- 22:42 the loader mini-game also loads quite late, it feels like 2 seconds after the loading screen appears(or FLogoProgress component mounted)
- 23:25 one automated playtest report says, there are overlapping elements: "Layout and element sizes
  The page layout was checked 15 time(s) during the session (menus and gameplay).
  
  Overlapping elements (3)
  
  button.goal.goal--travel "Udaj się do: Sunford" ↔ span.node__label "Smoczy Szczyt Poz. 24–25" — 33% of the smaller one is covered (seen in 1 of 15 checks)
  button.goal.goal--travel "Udaj się do: Sunford" ↔ button.card__close "Zamknij" — 34% of the smaller one is covered (seen in 1 of 15 checks)
  button.f-hud-button.tone-slate "Wycisz" ↔ button.node.node--zone "Twierdza Grozy Poz. 26–30" — 99% of the smaller one is covered (seen in 1 of 15 checks): on this device and resolution - Playtest report — battlecross
  2026-10-18 12:40 UTC · iPad Pro 11 (landscape) (game area 880×495 CSS px at 1.5× pixel ratio) · chrome 155.0.8059.82 · locale pl-PL · Europe/Moscow
  
  Address tested: https://wavedash.com/games/battlecross-1791328329034
  
  An automated tester opened the game as a first-time player, reached gameplay and played for about 21.7 of 22.0 minutes, using the controls a real player on this device would use. Input was touch (taps, drags, a virtual joystick where present)."
- 23:27 the mini-game does load late on cold-load, it should be integrated in the first html and start playing instantly as soon as the html page loads
- 23:28 the laoding bar diamond is rendered below the frame ornaments and bolts[Image #46]
- 23:29 there is still this hard color transition line between the town ground texture and the outer forest ground texture[Image #47]
- 23:37 these filters are cut off on desktop and cannot be scrolled horizontally by drag and scroll(check on mobile and tablet please too)[Image #48].
- 23:41 the bottom left ornament is colliding with the text of the guilds/fractions standing and gift etc labels, put them on a parchment background card like the tasks and missions.
- 23:41 [Image #49]
- 23:42 has #135 finished with the chatterbox core VOs?
- 23:48 On the questboard UI the parchement cards are missing[Image #51]

## 2026-10-19

- 00:08 please improve the loader mini-games treant model, it looks a bit low effort
- 00:23 yes, bake the outer sheet's edge into the town ground mesh
- 00:34 after all is done, do #142
- 03:31 63. yes hold panels, and move town sim out of engine. Do lazy preloading of the most important early used icons and backgrounds, especially when the first-time player starts fighting the first tutorial boss, the icons will probably be needed soon, so lazy-load them then or after the first-load and when the the connections are idle queue the next icon while it idles. Do #142 in the same process please
- 04:37 retry the 26 failed core voice lines for #135
- 04:39 keep the tutorial skillHp at 2.1. how far is #142
- 13:54 yes add respellings, and do the two #142 steps. Also Please fix Value formatting, all values must be having at max 2 digits after the floating point [Image #52] here the floating point number is not cut and fills the whole screen. Make the save 2 digit trim everywhere floating point values are calculated and shown. Several Playtester reported there are invisible walls[Image #53] in several monster locations, where the map is randomly seeded, remove all invisible walls in the game (maybe only world map needs it), all terrain and map building should be based on the collision of the props used (stones, boulders, lava, water, trees...), also every pathways to an object of interest or boss or chest or anything must be big enough, so the player can see its a path and not only by the player trying to squish through invisible walls, this must be valid for all randomly generated map locations.
- 14:33 accept the silent lines and tick #135. Do #151
- 15:09 keep it on, merge whole props per tile to fix triangles
- 15:14 keep hidden paths unmarked, look into the SOFT rating
- 15:23 do #130, make the intro feature flaged in .env file, so it can be switched off easily, it can be included in code, but the display is switched off.
- 15:58 keep the 15% allowance
- 17:04 open a browser window for elevenlabs, i will log you in, or you can use the brave inkognito window that is already logged in and has debugging allowed
- 17:36 allowed, try again
- 17:38 the logged in user is in the inkognito window
- 17:38 why do you need to request debugging a million times ?
- 17:39 allowed, go ahead
- 17:44 yes shorten it and keep the Arch-Demon
- 18:16 keep .env.example un-ignored, turn the intro on for crazygames
- 18:21 close the remaining subagents to clear their processeses and contexts
- 18:57 One playtester reported: "Die Audios hauen sich gegenseitig weg. Kann es sein, dass die nicht übereinander liegen z.b Musik und Abbausound sonder kämpfen um den Platz als abspielbare Datei?"
- 18:59 yes, make the music bypass change
- 19:01 The wavedash build failed, check why
- 19:06 One playtester wrote: 'Und wenn ich Erz verkaufen anklicke, will ich nicht all mein Erz einfach verkaufen, ich will sehen wieviel ich abgeben würde und gerne z.b nur 1 oder 2 Erz verkaufen können oder zumindest gefragt werden, "willst du alles dein Erz verkaufen?"' Fix that please in a player friendly and UX friendly way. Update the cli
- 19:24 are the VOs done?
- 20:12 check the sell window in the browser at phone width
- 20:44 yes, fix 1-3
- 21:47 reduce all level requirements to learn skills by ~30 percent, so that players building on one stat dont have to wait forever to get all skills available, that should make character builds easier to pull off before the final challenges.
- 22:08 stat requirements stay at the current levels. [Image #54] the player can clip into this structure, all props and objects of the environment  should have collison, except for grass and obviously walkable areas. Check every drawn prop and asset and find out why this could happen and how to prevent other such problems in the future and write tests for it.
- 22:11 keep skill prices at the old values
- 22:49 The contrast in this menu is really bad, improve the text contrast, so its always easy to read, no matter the text color.
- 22:50 [Image #55]
- 23:22 do #152
- 23:40 fix this asapindex-DX7yfozM.js:2 TypeError: Failed to resolve module specifier '@/utils/forcedDarkCounter'
      at De.immediate (index-DX7yfozM.js:4:154810)
      at co (index-DX7yfozM.js:2:23483)
      at Et (index-DX7yfozM.js:2:23553)
      at Zg.l.call (index-DX7yfozM.js:2[Pasted text #56 +37 lines]
- 23:44 show stacks (chi and others, only skill stacks) as circling vfx around the player(optimize for low-end mobile too)
- 23:44 similar to how the Diablo 2 assassin is building up stacks for a strong finisher

## 2026-10-20

- 00:34 how did this happen? I though we have a consistent way of preventing clipping props into each other?[Image #57]
- 01:13 yes, extend it to every multi-part prop
- 04:04 do  #139,  #141,  #132
- 04:07 start the build once the design doc is ready, put design decisions in short sentences as a list into extension-design-decisions.md, so I can go over there later and make adjustments.
- 12:20 raise the voice cap to 320
- 12:24 loosen the QA checker for sound-alike words
- 13:00 tone down the Shadow for afterplay bosses
- 13:03 do #153-#156 after your done with the other tasks.
- 16:30 commit it in those groups
- 16:32 Do all the Still open points form the last summary. Leave the Hard siege as is, Ill test later in a full run.
- 16:33 go ahead. What about #132 is it running?
- 16:52 remove the _dbg test
- 18:18 yes, commit it
- 18:20 do #Perf1 - #Perf3
- 19:08 do #159

## 2026-10-21

- 14:47 accept it, tick #159 and commit both.
- 14:48 stop all subagents that have no work to release the context
- 14:49 kill those [Image #58]
- 14:49 do #X2
- 14:50 the heroes have no neck [Image #59]
- 14:53 the "Q" heal freeze in the tutorial level is not that well readably, put a lightbox on the screen and only the heal button and the heal potion icon is not darkened
- 15:16 the new tutorial dialog lines are not VOed, do it all, also the new story after demon kings death need to be fully voiced by our rules.
- 15:19 the german lines also cover every voice line.
- 15:47 /btw whats the estimated time?
- 15:50 on the loader mini-game move the head a bit down, so the neck is not that long
- 15:54 the neck is still quite long[Image #60]
- 15:55 the males neck is still long [Image #61]
- 16:30 commit the neck, lightbox and trailer
- 17:26 # Set up Glitch for Battlecross
  
  You are my coding agent. Work directly in the game project I give you and complete the selected Glitch integration areas below. This request is for a developer who may not be comfortable with co
- 17:26 # Set up Glitch for Battlecross
  
  You are my coding agent. Work directly in the game project I give you and complete the selected Glitch integration areas below. This request is for a developer who may not be comfortable with code, so keep explanations short, use plain language, and make safe choices without asking unnecessary technical questions.
  
  ## Game details
  - Game name: Battlecross
  - Glitch Title ID: `6bf480b2-e4ce-43ba-9489-90b1d520c29b`
  - Project type: JavaScript / React / Web
  - Notes from the devel[Pasted text #66 +100 lines][Pasted text #67 +95 lines][Pasted text #68 +75 lines][Pasted text #69 +110 lines]
- 17:39 create in parralel cover image for these field [Image #70]
- 17:39 on glitch
- 21:56 where do you stand with the remaining VOs, is everything done?
- 21:58 do it

## 2026-10-22

- 22:52 do #157 and #158
- 23:35 include champions and elites but lower their difficulty ramp up
- 23:49 then tune the champion and elite values
- 23:50 no need to test every class, use a dexterity build

## 2026-10-23

- 00:02 1 champion fight is enough
- 18:12 do #161
- 18:12 do #162
- 18:16 bg_alchemy definetely is broken, look the quadratic bar and the flame [Image #71]
- 18:17 bg-forge.webp has some bad lines for the bricks and the hammer also looks weird, [Image #72]
- 18:36 do #160
- 18:38 stop it then, dont continue #160

## 2026-10-25

- 01:35 do #165 [Image #73], do #163, do #164
- 14:25 do it
- 14:51 do #160
- 14:54 I liked the old loader mini-game heroes better, they looked more polished. can you revert there? I mean, where they where more chubby, probably from 23.11 or 21.October.
- 14:54 only revert the heroes
- 15:04 do #160 and tick it off when done #160
- 15:54 show me the new wolf and dragon loader mini-game versions in image previewer app
- 20:29 whats the current status on rewarded ads and interstitials?
- 20:37 run the ad tests. Then do #Store-1
- 21:22 commit this
- 21:22 yes com.hyperg8.battlecross is the right app id.
- 21:23 can't I use a unified hyperg8 keystore for releasing?
- 21:27 I generated the battlecross keystore update #Store-3
- 21:27 the alias is battlecross, create key.properties
- 21:31 I recreated another keystore for hyperg8 with alias hyperg8. I put the password in, build the release AAB
- 21:36 please create all the ids needed using a debugging controlled brave browser tab, the playConsole is already logged in and levelPlay I will log you in in your window, same for admob and unityads
- 21:44 [Image #1]
- 21:46 Brave is running with the debug port, go ahead
- 21:46 I think I created the PlayConsole app already
- 21:47 [Image #2]
- 21:48 Brave is running with the debug port now
- 22:00 yes, continue with the networks in LevelPlay, then do #Store-8
- 22:04 I signed in to unity
- 22:18 tick off finished items in roadmap.md
- 22:18 I also opened https://github.com/konstantinsteinmiller/battlecross/settings/secrets/actions, so please add the variables and secrets for the IOS build pipeline
- 22:21 yes, do the the full IOS part too
- 22:45 do #Store-18. Also I opened the https://appstoreconnect.apple.com/apps
- 22:48 guide me through that or do it compeletely for me with battlecross and chaos arena[Image #3]
- 22:59 I am logged in in brave
- 23:00 whats missing for the android internal test track release?
- 23:02 please do the full playConsole setup, you know  what to put there https://play.google.com/console/u/0/developers/6829362737497959240/home
- 23:07 do #Store-20 in parallel
- 23:10 but the gambling is not for real money or exchangable for real money
- 23:14 No user data is collected, the leaderboard is anonymous and has no user data
- 23:36 yes, re-shoot the boss and add an overrun town shot. Also create a first internal test with the same testing setup as for chaos-arena, I will add it to the same android testing app to get past the 14 testing period
- 23:36 DO the remainder #Store- items
- 23:49 where do i find the apple team id
- 23:51 where do I get MATCH_GIT_BASIC_AUTHORIZATION and MATCH_PASSWORD
- 23:52 create the empty signing repo please
- 23:52 give me the instructions to creat MATCH_GIT_BASIC_AUTHORIZATION and MATCH_PASSWORD

## 2026-10-26

- 00:06 added all secrets i gues
- 00:07 i backuped the keystores and .p8
- 00:10 use the same testers list as for the closed release of chaos-arena. no need for internal test track if its skippable.I added APPLE_TEAM_ID myself
- 00:13 The map is still not really fully stretched, it was right before 21.10 iirc [Image #4]
- 00:14 why is the bosses health bar empty?[Image #5]
- 00:15 chose all countries
- 00:19 also prepare the IOS release with all the questionaires etc. on apple connect, while your waiting for the AAB build.
- 00:27 I updated the secret, rerun the bootstrap
- 00:28 accepted the agreemaent
- 00:29 do the EU shit for me
- 00:30 yeah, do the #Store-IAP and create the IAP when you are ready.
- 00:32 where is the questionaire gone?
- 00:42 go, trigger the iOS TestFlight build. My name is wrong in the apple account, change it to Konstantin Steinmiller[Image #6]
- 00:53 check the iOS build status
- 14:10 I think I filled the EU trader code in already. I added my bank account and tax details in Apple connect.  fill the App Store Connect forms
- 14:14 I logged in again, continue
- 15:12 open the  phone number input form
- 15:14 render the IAP review screenshot
- 15:14 I dont see Battlecross in Testflight
- 15:19 http://localhost:5391/#/ is a stray dev server, close it after your done with the screenshot, open the screenshot in windows previewer app
- 15:21 [Image #7] the english text does not fit the button, fix it in game
- 15:22 Create an appropriate image for this [Image #8]
- 15:24 make the screenshot on a mobile  landscape viewport
- 15:29 open the phone number page
- 15:31 phone number is in, save it
- 15:32 I am still not seeing battlecross as an entry in Testflight
- 15:42 I was able to redeem the test in testflight. I found a bug, in the tutorial level I get coins, namely 255 coins at the end of the tutorial level, where the teachers are freed and allow to teach skills, but in the teachers dialogs and skills UI the coins show 0 and i cant buy additional coins, this must be a miscalculation, the coins seem to wait for weather the 3x button was clicked in the result screen, but it should give the collected coins immediately and remember how many coins where collected in this location and then give a + 2x the collected coins from this location, so it totally ends up in 3x the normal coins collected if the player didnt spend any of the collected coins to the teachers for example.
- 15:51 The other locations aside from sunford, goblin hollow and sunford plains should not be enterable while the IOS IAP was not purchased, show a locked button for those locations with the option to unlock the with the Unlock modal as after the defeat of the goblin king.
- 15:52 I tested the ios unlock, it seems to work on testflight
- 15:54 commit this and trigger a new iOS TestFlight build. I uploaded the abb for the closed test, progress it
- 19:17 how do I add the closed test release to the closedTestPro app on android?
- 19:18 the app asks for a Play Store-Link
- 20:26 the animals are bugged, on Ios they disappear and flicker.
- 20:26 i mean dogs, cats and squirrels

## 2026-10-28

- 13:34 the ios unlocked battlecross version should not show any ads, the unlock modal should also mentions ads removal
- 23:58 commit this and trigger a new iOS TestFlight build
- 23:58 how can I remove the IAP buy and the unlock so I can test again on Testflight?

## 2026-10-29

- 00:08 add the hidden toggle to ignore the purchase. Add the ad removal to the IAP and store description.
- 00:09 then build the next Testflight build
- 14:03 I have unlocked the game with the IAP on IOS, but the cloud version of the locations still show the lock icon[Image #9]. Add the Gameplay options toggle to disable the effects of the IAP(only visible in IOS build)
- 17:38 but the locations are enterable once the fog is gone, so the locks make 0 sense, remove them, then
- 23:28 check if build #7 uploaded to TestFlight

## 2026-10-31

- 17:32 fix this on the "build:playgama"[Image #10]. Also add a cmunc cheat to anytime trigger a rewarded ad
- 17:39 add a button on the ios build in the Gameplay tab [Image #11] that allows me to unset the IAP purchase effect of unlocking the full map (so I can test the unlock and all implicated changes multiple times), call that button (reset to Demo Game Play with Ads) and add a ask dialog to prevent accidental presses.
- 17:47 cmunc does not trigger the rewarded ad in the playgama build
- 17:50 add 2 garantued spawns of the moonbell in the "Flüsterwald" otherwise its too hard to find them for the teacher unlock quests.
- 18:10 trigger a new iOS TestFlight build
- 18:14 are there no interstitial ads in the playgama build?
- 18:16 The interstitial should also play(if 121 seconds cooldown is ready) when leaving a location over the pause menu. the 121 seconds cooldown needs to be global, not per location.
- 18:26 Dont treat shop menues, skill menus, inventory UI, alchemists UI, smithing UI and the World Map UI, location clearing result screen etc. as stopped gameplay, only the pause menu should act as a paused gameplay and pause sounds menu, otherwise too much of actual gameplay is counted as paused for the  average playtime. On CrazyGames basic launch builds never stop gameplay for any menues(also dont call gameplayStart when closing menu modals or UIs), as that is allowed by CG, so on basic launch build with VITE_APP_CRAZY_GAMES_FULL_RELEASE=false the gameplay only start once the FLogoProgress is gone or the player clicked/tapped the game for focus.
- 18:29 why does this still happen?[Image #12] [Image #13], I told you to put the location enter popups to render over any button highlight multiple times now.
- 19:10 trigger a new iOS TestFlight build

## 2026-11-01

- 01:18 do #172
- 01:23 do  #173 and  #174
- 01:23 and mark them done when done
- 01:27 The life and mana bar becomes extremely small when the viewport height is very low like here [Image #14] or on phone browsers where a url bar is taking away a lot of the height
- 15:10 trigger a new iOS TestFlight build
- 15:11 do #166, then trigger a new iOS TestFlight build
- 15:12 do #169 and #170 and mark it done in roadmap
- 15:18 I notice in the description of Hemophilia of Blood Alchemist, it says "Hitting a bleeding enemy heals 3% of your health." but I couldn't find any info on how to inflict bleed on an enemy. Can you explain what does it mean? Thanks
- 15:19 Yes, add it to the descriptions
- 15:20 also update the wiki
- 16:28 run the i18n tests and type-check
- 16:29 trigger another testflight build
- 16:30 The 2500 leaderboard seed looks very fake, lets change it to 1573 seeds
- 16:31 I think invaded visits should have 2x health instead of 1.3x in #173 and hit 1.3x harder instead of 1.08x
- 16:56 go with option 1, then do #175
- 16:56 do #167
- 16:59 do #176
- 17:16 update the wiki with the new stats and soulwardens no time limit souls afterwards.
- 17:29 mark #167 done when ready and start #168 including the painting
- 17:52 do the demon king lock and the first wave
- 18:00 the mini-map shows the npc professions(maybe use the icons for each of the teachers class instead, so its easier to find the right teacher). The mini-map should also show the bare layout of the town, so its not just a beige background and resembles the town broadly[Image #1]
- 18:25 that yellow highlight on all buttons is a little bit annoying[Image #2] and overlaps some numbers, lets better build a button press animation hint instead with 1 small yellow arrow pointing at the button from the top right edged of the +stat button
- 20:09 do wave 2 with those four classes. I think there was a misunderstanding with the locked icon[Image #4], now all skills that are not learnt yet or not fullfil stats requirements are locked, but I meant to lock the 6 new skills per class that are only unlocked after the demon king kill and the second story arc unlock(so that the player is not overwhelmed with too many skills too early, also the 6 new skills per class need to be non-clickable untill unlocked, so the description is not readable in the skill info window[Image #5] until unlocked -> for the 6 new skills 13-18). the mini-map is barely of any use if its soo cramped as here [Image #6] [Image #7], so adjust it to available space a bit or make the the icons smaller on the mini-map. why are the icons stretched on that mini-map on desktop?[Image #8]
- 22:12 do wave 3 with the next four classes
- 23:01 do wave 4 with the last four classes
- 23:35 do the balance pass for the endgame skills

## 2026-11-02

- 00:16 commit this
- 00:23 did you paint all the new skill icons?
- 00:24 paint it
- 00:30 option 1, go ahead. Also all portraits are not painted, whereever a portrait of an npc appears, it should be painted to give off a professional look. right now only a part of portraits are painted [Image #9], but mostly in the traders and teachers UIs its missing, check everywhere and add them to the low priority art-desk queue
- 00:44 do #177
- 02:05 when the player chooses the female hero, the character icon on the button is still the male one, design a new female icon similar to the female hero portrait[Image #10]. The equipped and increses current stats on equip badges, the blue shield and the green badge with the chevron are stretched here[Image #11]. Check all layouts and verify it never stretches like this, it must be uniformly round on all viewports, no matter if mobile or touch or desktop, portrait and landscape.
- 02:06 the gemini usage reset, continue the art queue
- 02:07 The german voice-overs are quite bad as most character use english pronounciation for the german dialog lines. Please redo the german voice overs and make it sound like real german with eleven labs.
- 02:25 are the teacher portraits painted?
- 02:26 commit this features in logical groups if possible and document the commits
- 02:27 is #168 done now?
- 02:28 "unlock after the second story arc" is wrong, the late game skills should unlock after the demon king is defeated to open up for the second story arc with the demon invasion.
- 02:28 yes, tick #168
- 02:30 do #178
- 02:33 Do the browser playthrought and make best-effort improvement suggested after a web-search and success adventure titles, then create the browser report to present the suggestions to make high-quality fixes to keep way more players in the game
- 04:19 do R3 with a next-step line above the stats. add a first mining node, 2 plants and a treasure map piece to the  tutorial level, so it indicates there is more to explore in the world aside from battling.
- 04:20 open tutorial-funnel-report in the browser
- 04:24 continue with R3 and the tutorial extras. do #180
- 04:32 do all recommendations from the report than do #181 and #171, check if #171 is a good way to increase the player retention and keep the player hooked, or if it would overwhelm the Poki players.
- 04:47 commit this in logical groups. then do D1-D4 from the report
- 05:08 is wavedash not allowing external leaderboard/external links or why is the wavedash leaderboard baked
- 05:16 chaos arena leaderboard correclty fetches the live board [Image #12].
- 05:35 do #182
- 05:48 do also #183 when limit resets at 6:11
- 14:47 continue all tasks
- 14:50 also #183
- 14:51 recheck the updated #183
- 14:59 do also #184-#187
- 15:04 also consider #188 for the intro task
- 15:18 all builds ship the intro on. The intro should also play in another location, not the tutorial level forest, but is e.g. the frost lands. Do start the VO recordings with https://elevenlabs.io/app/voice-lab, the brave tab is logged in.
- 15:21 give me samples of the eleven labs voices and chatterbox voices to decide on in a structured brower report
- 15:23 there seems to be a dead dev server on 2194
- 15:45 use Brian for the pyromancers "Help, anybody!" and Liam for the german "Hilfe, ist da jemand". create female samples for the soul warden in the cages: "Wir wurden entführt!" and the english VO. use Liam voice for "Monster! Hilfe!" and Bill voice for "Monsters! Help!". The chatterbox voice for the pyromancer is a female voice, but the pyromancer is a male, use a male voice instead, the other chatterbox voice are good
- 15:47 use alice for "Wir wurden entführt Soul warden voice and Laura for the english "We were kidnapped VOs
- 15:47 use alice for "Wir wurden entführt" Soul warden voice and Laura for the english "We were kidnapped" VOs
- 15:48 mark the roadmap bullet points done when ready.
- 15:54 the english and german VOs should come from Elevenlabs with the logged in account, generate the VOs now. Run all the voice generations
- 15:56 Change to "Help! Anybody!
- 15:57 do the more interesting boss fight with the shamans for the treant boss fight in the wispering woods
- 15:57 from #171
- 16:02 These button ornaments dont look very professional or much fitting the game, please redesign it to make the mindblowingly fantastic and stand out, they also dont follow the buttons curvature at tall.[Image #13]
- 16:15 is #187 done?
- 16:42 There is still the bug that the elite/champion/boss hp is not showing in the new boss frame[Image #14], also the frame image is cut off a bit at the left and right edge, cutting off a bit of the wings ornamets.
- 16:44 These button ornaments dont look very professional or much fitting the game, please redesign it to make the mindblowingly fantastic and stand out, they also dont follow the buttons curvature at tall. The new button design is even more boring, I told you to create some mind-blowingly fantastic looking button ornaments and thats what you come up with?[Image #15]
- 16:50 do #189
- 16:51 The FlogoProgress frame is also cut off at the sides it seems [Image #16]
- 16:53 [Image #17] here too, the ornaments left and right are fading out or cut off and the healthbar does not correctly sit inside the frame, there is a visible gap on the left side.
- 16:56 do #190
- 16:57 do the planned #189
- 18:43 this does not look very epic, what is going on with the player character? this is not a good read[Image #19] and not screaming high-quality, also where are the superhero landings and cool usage of skills on the dragon? the dragon doesnt even move or looks dangerous? I only see a bunch of summons, but not the 2 heroes that should have mythic clothing and weapons and use all their top tier skills, the beastcaller minions also just stand around and dont attack the dragon, please make it awesome and not as lame as it is right now. Where is the second hero, he/she should land somewhere else to show off its skills on each own[Image #20]. the Dragon is also barely visible, maybe remove the fog or make it much weaker
- 19:49 The intro looks better already, only the other hero, the non-beastcaller is jumping into the woods at some point. The dragon is not showing signs of hit feedback on the attacks from the heroes. ALso the summoned minions of the beast-caller are just circling the dragon instead of attacking like in-game. Make it look like a realistic game scene.
- 19:51 what is with this weird ground stretch in the tutorial level now? [Image #21], is it simulating an hill climb?
- 19:51 seems gone after reload
- 19:56 why do all the teachers look at me as I walk around, this looks strange, they should stay around the camp fire and only turn to the player if the player is very near. Why are the teachers glowing in the cage with a yellow bubble?[Image #22] and also after the release[Image #23]. These portraits are still not painted, why? I said last time paint all teachers and all traders and all npcs that appear as portraits[Image #24], otherwise its inconsistent and the game reads as low-effort
- 19:57 [Image #25] this cage is not big enough for 4 npcs
- 20:49 The intro now ends on a bugged/frozen scene, can you fix that by defeating the dragon first and him falling down on the ground and the screen fading in the black background while the "1 month later..." appears?
- 21:06 The game still freezes in the intro while sounds escalate into an every increasingly annoying sound overlap[Image #26], let the heroes slap the dragon to death and then walk away calmly without helping the player character, which then stand up while the "1 month later..." label appears with the fading in black screen, the tutorial level starts loading while the heroes walk away with the minions.
- 21:12 only the beastcaller hero fights it seems. the other one stand almost idle and not uses spells. after the dragon is defeated the summoned minions walk away in a weird rotation movement, make it look natural. move the head of this loader mini-game goblin a bit right, so it looks as if it has a neck actually, right now it looks as if the head is handing a bit in the air[Image #27].
- 21:17 Is every button now shows a golden border? that bites with the cel-shaded look of the buttons and the different button colors, create beautiful ornaments for the button like a AAA UI/UX designer would do.
- 21:18 [Image #28] also the rouding is not following the button edge on the round part
- 21:33 the replay intro button is completely different from the other buttons in terms of design [Image #29]. In the intro, the game now freezes again after the dragon is defeated, there is no heroes walk away in cool style from the scene after dragon falls dead on the ground and while the "1 month later..." label slowly appears.
- 21:34 the replay intro button is completely different from the other buttons in terms of design [Image #29]. In the intro, the game now freezes again after the dragon is defeated, there is no heroes walk away in cool style from the scene after dragon falls dead on the ground and while the "1 month later..." label(label and loading should not be skippable as it loads the tutorial level) slowly appears.
- 21:45 why is the hero clipped into the ground? he should stand up after the dragon is defeated[Image #30]. The intro still freezes instead of the dragon dying and the heroes walking away in cool style, are you even listening to me?http://localhost:2194/#/
- 21:54 The wiki skills are not showing the same stat-badge that indicates if the skill is scaling with e.g. intelligence, dex or none at all[Image #31], the skill UI in-game does that
- 22:00 why are the beastcallers minions so weirdly looking at the hero while walking away, as if they try to attack the player, not like they want to follow the beastcaller hero[Image #32], smoothen the whole intro cutscene man, do it for good and verify visually.
- 22:08 do #192
- 22:09 The minions still stare at the player and not face the exit walk direction[Image #33].
- 22:49 I made all decisions outstanding on http://127.0.0.1:5190/ use the new sounds.
- 22:56 After the intro the training dummy and chest was not correctly loaded [Image #34], same with the puzzle in the next room [Image #35]. improve the post intro loader of the tutorial level please and finish loading the level after the player landed, so no assets are missed for the overall experience
- 22:57 same for flowers and mining ore is clickable but not rendered
- 22:59 The new cage is missplaced[Image #36], it clearly is not on the ground making it look as if the characters are clipping through the cage walls, make it consistent.
- 23:02 the help scream by the teachers in the tutorial level can get quite annoying, spread out the  frequency  more after the first 3 lines where spoken once, on 3rd tier make a random frequency of repeating the help screams between 12-15 seconds.
- 23:24 continue
- 23:24 do #193
- 23:26 on the wiki there are some level values "NaN"[Image #37] and I want these str/dex/int/end/skl/cha badges on the skill icons on the wiki[Image #38]
- 23:38 do #190
- 23:38 I guess #189 is also done? mark it done then
- 23:47 there is a bug on mobile portrait the first 3 skill card modal grows continuesly and outgrows the vieport, this is definetely a bug[Image #39], [Image #40], encountered on inkognito edge browser
- 23:56 do the full streaming rework for #190
- 23:58 currently the player has to scroll down on mobile landscape to reach the "Go to teacher" button on the 3 skill card, better show it as a fixed footer in the 3 skill card FModal once a skill was selected, so the scroll is not a soft blocker.

## 2026-11-03

- 00:22 the loading on the dev server takes really long now and doesnt finish[Image #41], but there are also no errors
- 00:32 if #185 is done mark it done
- 00:43 commit this in logical groups. kill the old dev server process, the new dev server process still take quite long, that must be a bug and maybe still watching files that are not needed, the wavedash deploy doesnt take to long to load
- 00:50 btw delete the unused sound files from the sound report, as we have decided on the sounds already and dont need the unused any further.
- 14:28 The sphinx fight is broken[Image #42], the model is not on the ground and it regened so fast, even my strong minion summon build was not able to beat it, at some point it did not loose any hp anymore while the mesh was in the air frozen. Fix it and test it in-game visuall that the boss plays right and fairly. Several item icons are not painted[Image #43], paint them all, even the new ones. On the map, the level badges indicating a locations difficulty only show when the player is close to that location, thats a bug (only appeared occasionally, so check all instances)[Image #44]. On mobile landscape when there is not enough space the "Sold today" tray is overlapping the "take off" and sell buttons, so that the game looks buggy[Image #45], also some portraits are still not painted[Image #46]. The item loot in the second story arc is bad too, when the demons have invaded the early locations like sunford planes and goblin hollow there are some item drops giving like 2 charisma and 2 dexterity, but the player is at level 25+ already and needs legendary+ items to improve his equipment, from story arc 2's ashen lands location onwards there should be mythic item drops to allow the player to scale further with equipment, otherwise the bosses become too hard. The sunken temple and frostland enemies are a bit too weak in the story arc 1 before the demon king dies(the player has a power spike by then when he can affort epic-heroic items and crushes those locations too easily right now), adapt the difficulty level please.
- 14:30 I dont like the "7 more skills later" abbreviation, only the 6 story arc 2 skills should be hidden at the beginning until the demon king is defeated.
- 15:48 the riddle fighting is too hard to understand on the sphinx fight, remove it. nobody will understand it and think the game is broken.
- 15:53 A few players are a bit overwhelmed by the 5 enemies group( shrink it by 1 melee bandit/goblin) and walk north running into the boss, which is too hard for a first-time player, lets have the new 4 enemies group after the puzzle screen drop a silver key that opens a small wooden palisade gate(that gates off the boss, so these enemy groups dont merge) that leads to the boss area with the cages and the broken cart.
- 15:54 the 3 skills card modal is loading the icons of the skills with a visible pop-in, preload these icons during the tutorial gameplay.
- 16:03 The spacing around the campfire is a bit narrow so the teacher need to be positioned evenly around the campfire in the tutorial level after they are released. Also remove any trees close to the campfire, so the player has space to walk around, Move Nettle Quickhand a bit left/west too, to make more room for walking.
- 17:02 are you running something in a loop? the machine is overheated
- 17:22 why is the dev server loading 1.28gb? that is definetely to much, some obsolete files are loaded
- 17:35 /btw why is that taking so long?
- 17:39 use a headed chrome instead of headless to render the 3d scene fastr
- 17:59 the pallisade looks fake around the boss alone and a key opening it directly without a gate door is looking like a dev shortcut, it should gate of the boss area with a horizontal pallisade and a gate piece in the middle, so the player can only enter the boss area through the gate with the silver key
- 18:01 /btw how long will that take?
- 18:12 here the npcs are quite cluttered right after leaving the cage and clip into each other which looks low-effort and buggy[Image #47]. Remove a bit of the stones and trees around the cage and let the prisoners exit one by one without clipping into each other and stand next to each other after leaving the  cage. also move the camp fire a little bit up, so it is not that close by the pallisade.
- 18:15 The yellow arrows should disappear after the player has invested min 6 stat points here [Image #48]
- 18:15 no need to reseed the leaderboard for the local dev server.
- 21:28 do #194
- 21:37 fix #196
- 21:44 on mobile landscape the result screen only shows 2 lines, but not the important items quick equip and rewarded ads button.[Image #49], optimize the layout to fit as much of the important info as possible. The location finish stats go last and can stay below the fold. Adjust cols and rows if necessary and shrink mobile landscape element to fit inside the screen and even possibly remove the Fmodal wrapper as it takes a lot of space on the sides.

## 2026-11-04

- 01:02 do #195
- 01:04 do #197
- 01:14 mark the task done
- 01:35 the help screams should not play while the player is in a dialog or talking to an npc like the smith introducer. All voice overs are missing especially the english and german elevenlabs VOs and the chatterbox for the other VOed languages
- 01:37 I wanted the smithing introduction npc to stand south west or south east of the puzzle hint board. reposition the npc and his mining ore node.
- 01:41 do  #198
- 01:55 ok then do as before with Chatterbox, do it now
- 15:19 do the respelling
- 15:37 what about the missing girls ore VO?
- 17:18 if the player starts a dialog while he is getting attacked by a monster or enemy, the player becomes untargetable, but the player character is still hitting and chasing enemies while in dialog mode. The enemies should stop chasing the player and the player should stop running away from the dialog npc.
- 19:30 do #199 [Image #50]
- 19:48 it seems those map ornaments are all wrongly rotated[Image #51] [Image #52] [Image #53]
- 20:01 do #201
- 20:21 do the updated  #201
- 20:25 The first time the Goblin King is defeated, instead of the normal "Random reward" in the chest, the player can choose one equipment item fitting his fight-style and build best as a "Rogue-like"-like 3 card selection (cards with maximum bounciness, playfull arrangement, not just blant 3 cards, make it AAA UI/UX expert level of quality), this happens before the Leave button is pressed, ~2 seconds after the Goblin King is defeated.
- 20:27 do Comic banter from the last report created from #199. Do #200
- 21:03 are all VO recording done now?
- 21:04 do #203
- 23:40 do #204

## 2026-11-05

- 00:08 pause please, your using a lot of tokens right now and it gets critical, I will unpause you later
- 01:24 continue
- 01:48 find the blank page error and finish #204
- 01:52 The player is looking weird while moving the siege ram, the pallisade flip over to the wrong side, i think some of the pallisade walls should splinter to smaller pieces like its breaking..
- 15:22 do #205
- 15:44 I might have overwritten your changes to roadmap.md
- 16:31 do #207 and then #206

## 2026-11-06

- 13:11 that label should be above the mini map [Image #1] "Leave for Goblin Hollow" and clicking it should open an ask dialog and allow to teleport to goblin Hollow and update the world map position.
- 13:18 The mini-map can become quite big part of the screen on bigger mobile screens, please shrink it by ~25%[Image #2], turn the while player marker into a greenish dot please.

## 2026-11-09

- 14:51 clicking the "Leave for Goblin Hollow" badge/pill should actually open the map and move the player along the map over to Goblin Hollow without entering it yet
- 15:32 that catapult lever is broken[Image #3], the knob is missplaced. These Icons are too low-effort and give 0 hints at want they mean or what they should help with [Image #4]. I think the  item selection cards after the goblin king defeat dont work as expected, they are above the top screen edge, verify for all viewport layouts, mobile, tablet, portrait, landscape, desktop, that the cards are correctly displayed [Image #5]. I cant even use AD or left and right arrows to choose the cards on desktop, so I am blocked.
- 15:56 the celebrating gnomes raise their shield, but in the lowered position the shield is clipping through their body[Image #6], this is very low-effort. Fix it, also in the celebration scene after Goblin defeat the players WASD instructions are seen during the cutscene.
- 15:56 also do #208
- 16:00 Improve the yellow chevron marker on the world map to a painted quest marker with art-desk
- 16:05 add a cheat mode activatable with "cmonc" that opens a modal with options to give gold, level ups or setting and resetting specific story events like the defeat of the goblin king or finished tutorial level.
- 16:35 The first manual smithing at brann should cost no gold. Also show the coin icond instead of showing "Gold" label.[Image #7]
- 16:40 The siege with the battling ram is working really bad, first the player is still clipping into the battle ram model[Image #8], while the player moves the battle ram, goblins are running through it cause the battling ram has no collision, this looks super low-effort. Fix it all.
- 16:42 when the tower falls due to the battling ram destroying it, it falls on the player but does not damage to him, better make the tower fall into loose wood stem that fall apart and fall to the ground until they sink in. that ways the player dont get smashed and it looks cool
- 16:43 simulate the siege with both the ram and the catapults in chrome mcp
- 18:31 now, in the celebration cutscene the gnomes have the shield clipping in the head[Image #9], please make it a realistic, non-clipping cheer animation that is very consistent, verify with chrome mcp that this cutscene is very consistent.
- 18:33 The "Watch Intro" button and the music style dropdown are too close to each other and badly layouted [Image #10]

## 2026-11-10

- 18:09 There are still too many people either dropping within the first 2 minutes or latest after killing the boss in the tutorial level and freeing the teachers. Run a 5 blind sonnet medium effort playtesters with different roles, that try to find out what is hindering the players fun, if the controls are an issue, if the game scene is not interesting enough, if the sounds are not good enough, or any other issue that might impact the lost interest of the players, since the players coming to the Poki playtests are all adventure or 3D gamers, so they should be a near perfect fit and actually enjoy the game beyond a few attacks and 1 dialog finished.
- 18:10 I want the player stay at least 10 minutes for first-time players, they need to finish the goblin hollows boss.
- 19:31 show the results in a structured browser report and open it
- 22:40 fix the top findings, starting with the first boss and camp. The first boss should have a weaker charged attack only doing max. 20% max life of the player. give the player unlimited revives during the tutorial level without the rewarded ad trigger and add a "free" label to it to make it clear the revives is free of any cost this times.
- 22:42 when the first "help" scream appears in the tutorial level, teleport the camera to the cages and after 3 seconds the camera flies back to the player character, so the player has a clear goal to go to.
- 22:46 teach the dodge with a time-freeze and a light box on the dodge button with keyboard shortcut of "Space" as a labeled hint during the time-freeze, it happens 0.5seconds after the first boss charge attack starts and the dodge brings the player out of the danger zone(the cooldown is automatically reset if it was not up before the time-freeze).
- 22:47 The objective marker should target the silver key for the tutorial level boss gate.
- 22:51 add a beautifully fitting sound for forging a weapon, I mean the forge strike when smithing mini-game is active. After the player has freed the teachers and learnt the free skill, the player gets new Quest objective after the eagis knight teacher says a new VO "Mara in Sunford will reward you for your kindness of saving us, the Goblin King must be stopped also, its your choice what to do next.", create all the VO files. new Quest objective then: "Go to Mara in Sunford or beat the Goblin King in Goblin Hollow."
- 23:23 soften tutorial level damage if the player is running away or clearly not hitting or move cancels his attacks, otherwise the player gets frustrated.

## 2026-11-11

- 00:17 clicking "Free the caged teachers" [Image #11] should make the player walk over to the cages and open it with the gold key.
- 02:38 commit this in logical groups. verify all my prompts are finished or finish them. Then check the P4D of Battlecross and see the last 20 playtests with 0.8.5 and try to keep optimizing the tutorial part. Maybe remove the Brann character to prevent distraction from the action. Add better adaptive difficulty for the tutorial level and the goblin king (based on amount of learnt skills to that point as it heavily influences the difficulty). Then run another playtest round to find out why players drop out, but with playtester that know the controls and understand the map to prevent false negatives due to AI vision and learning curve early.
- 05:24 fix these in that order, then commit
- 15:29 show level-ups during the boss fight, then fix the rest
- 16:12 no keep the "Teleports. Interested?" line, its fine. Do #209, then run another informed playtest and open the report in the browser.
- 17:29 goblin hollows siege should only play once, ever. so skipping it skips it forever. No new siege if the player dies before defeating the goblin king.
- 17:31 Points can't be spent in a level. The "+3" badge isn't clickable in a level and C shows a boss locator instead of the hero sheet (veteran). The defeat screen only says to spend points. Fix it, make the avatar icon open the stats distribution screen.
- 17:33 The siege. "Push the ram with the stick" gives no direction; the Skip button is small and half covered by the potion button on a phone. The skip button must be in the top right corner below the coin badge, so its easily accessible all the time.
- 20:59 continue the last task. make the defeat card's "Spend points" and "Visit trainer" buttons.
  Siege: an arrow or ghost for the ram direction; bigger Skip, away from the potion button.
- 21:12 given the #210 scene in the tutorial, do you think this will keep player more hooked or will they be baffled by what random thing just happened. The goal is to have the player get more engaged and be interested what the game has to offer instead of dropping after the first boss or even before that.
- 21:24 yes, implement it that way, I adjusted #210, reread it.

## 2026-11-12

- 01:36 continue with the last task. Also the goblin king charged attack oneshotted my level 5 character, thats too op, nerf it to 40% of current hp.
- 04:44 show the yellow questmarker [Image #12] also after clearing the tutorial level, when sunford is highlighted with a yellow box (remove the yellow box instead)
- 04:47 finishing the siege of the goblin hollows without skipping should give the player enough xp to level up to level 3 if he is level 1 or 2 by then, or to level 4 if the player is level 3 at during the siege, otherwise he gets 50% of his current levels necesssary xp.
- 04:49 replace all world map yellow boxes with the map quest marker that has an attention bounce
- 17:41 during the camera jump to the cage the enemies should not attack the player and the player should also not attack the 2 enemies in front of him. The enemies and player also should stop walking while the camera is showing the cage and while it returns back. Otherwise a healthbar of enemies depletes without a fight seeable.
- 18:29 this skip button is too big and overlaps the  goblin hollow siege objective[Image #13], shorten it to "Skip"/"Überspringen" and in smaller font size, so it does not overlap anything on any viewport (mobile, tablet, both orientations too). at the start of the goblin hollow siege there is another skip button at the bottom right of the screen, streamline it to the 1 button in the top right corner below the coin badge.
- 18:32 using the ram on the first tower during the goblin siege looks good, but moving the siege ram to the right side does not only look unrealistic as the wheels would tear up the ground in that position, but also the ram drags along goblins who dont walk around the siege ram, therefore leave the first ram alone after the first tower fell and show yellow chevron guidance to the  second tower where a second siege ram is waiting almost at the wall to be used by the player to destroy the 2nd tower. That way we can avoid scenes like this [Image #15]
- 22:35 remove this yellow box highlighter on the sunford town[Image #16]
- 22:37 I cant enter the sunford town, neither by click, nor with E on desktop[Image #17]
- 22:37 same for the other locaitons
- 22:39 those locations model images [Image #18] are rather ugly, please paint some better looking fancy location art using art-desk.
- 23:29 silverridge world map icon shows a river underneath it, but the town stands on solid highlands ground, can you move the location to the river north of it and fix everything around that move.

## 2026-11-13

- 14:58 use the deploy-poki-qa skill to fix the scripts
- 17:43 currently the player can only attack if the player is standing still, but I see many players running around the enemies and almost only using skills. Can we make the character auto-attack with the top half of the characters body faces one enemy roughly even while running(must physically correctly synchronize upper half attack animation with the walk animation). Targeting stays as is, the red marked enemy first, then the closest enemy nearby. Feature flag this new attack move as VITE_APP_WALK_ATTACK=true, so we may revert is a future version for A/B testing
- 17:55 All charged attack must be capped at current players damage, so it cannot wipe the player out 80% -> 0. change the damage to 30-50% of current health left(depends on level of the boss, higher level bosses can hit for a huge 50% current health blow, all bosses from location ashen lands and onwards), but minimum 20% of total players health per charged attack hit. For First-time players make the very first revive free of any rewarded ad video(show free label)
- 18:58 please tune the chimera scenic event better, the chimera jumps through the trees, but the chimera and the foreign hero should jump over the trees, so it does not look like they jump through solid wood, they should jump higher up.
- 19:02 also the chimera does nothing while the foreign hero sets up the tower and starts attacking, make the chimera attack with a breath attack and its snake tails at the foreign hero. The foreign hero should shout a VO "Fight me, Nightmare!" with a very short pause between "Fight me" and "Nightmare!" so Nightmare sounds like a name. Nightmare should be pronounced with some kind of disgust as the foreign hero is bitter and want to defeat it.
- 19:19 why are the colloseum visitors so ugly/low-poly?[Image #19] this makes a very bad impression imho. display some normal npcs like from the town, so it looks convincable.
- 19:51 continue and redo failed stuff.
- 19:56 harvest all the learnings from the PlayStore submission, the Admob setup, the LevelPlay, Unityads etc, that we did and all the tauri setup into our existing skills for it, so I can do it fast for Mega Droid in __p/mega-droid
- 20:08 while there are no loaded icons on the world map when you open a modal for a location (e.g. all equipment icons not loaded in time, show grey boxes with a white question mark instead and replace with all icons once all icons are loaded at once with as small reveal animation, so that it looks as if its an intented feature to reveal the icons after some time.)
- 20:47 yes, Nightmare is right, music duck is fine. Spanish take: I dont know the spanish words

## 2026-11-15

- 20:46 do #211 and #213 and #214 and #215 and #217. for #214 see this image, the yellow highlighted area is where the button should go [Image #1]. mark all items done after finishing in the roadmap.md
- 21:51 Do #216

## 2026-11-16

- 15:45 do #219. elevenlabs is logged in in brave
- 16:20 Please voice some of the remaining german voice overs with german voices from elevenlabs until all credits are gone from this account.
- 16:55 I logged into another account with 40k credits for elevenlabs, you might need to create a new API key and recreate the voices.
- 16:59 stop asking multiple times for remote access, you have it already
- 17:10 do #220
- 17:16 1 player suggested that the tutorial level is too short and has not enough action in it, he suggested to stretch it a bit and add more fights with smaller groups of enemies to make it more exciting. Please run a Sonnet mid effort subagent that plays the game with knowledge of the controls and who plays the tutorial level only and who reports back on what parts are good and what are not, weather the stretched level would be a good idea after he played the current tutorial level. Then build the stretched out tutorial level ending with the cage release and skills learning, build the level as a seperate alternative-tutorial-level and mount it on /alt-tutorial (starting with the same intro, but leading into a stretched version), the stretched level should also get the ambush scene from . Then let the same subagent play the new version of the stretched tutorial level. Is the tutorial level better afterwards? Or maybe not tight enough? Too long or too repetitive?
- 17:24 1 player suggested that the tutorial level is too short and has not enough action in it, he suggested to stretch it a bit and add more fights with smaller groups of enemies to make it more exciting. Please run a Sonnet mid effort subagent that plays the game with knowledge of the controls and who plays the tutorial level only and who reports back on what parts are good and what are not, weather the stretched level would be a good idea after he played the current tutorial level. Then build the stretched out tutorial level ending with the cage release and skills learning, build the level as a seperate alternative-tutorial-level and mount it on /alt-tutorial (starting with the same intro, but leading into a stretched version), the stretched level should also get the ambush scene from #218. Then let the same subagent play the new version of the stretched tutorial level. Is the tutorial level better afterwards? Or maybe not tight enough? Too long or too repetitive?
- 17:47 at the end I need a report detailing the subagents finding and a very clear recommendations weather to keep the stretched version or stay on the old one.
- 20:14 apply the three fixes. make the bottom of the trapdoor some bloodyish looking wooden spikes, the trapdoor area is not walkable after it opened. then replay the alt tutorial. make the trapdoor dodge lesson mendatory as its the only way to dodge the trapdoor. the player is super far away from the dragon in the initial intro scene and then even gets pushed further away while the camera is centered on the player, instead of the dragon and the player, move them a bit closer together and keep the camera focus on both in the frame and not the dragon being at the top edge of the screen and make the transition between player gets defeated and the foreign heroes helping smoother. Also after the blackscreen the player should awake from the ground as if he just woke up after the faint, he should stand up before becoming moveable by the player inputs in the tutorial level.
- 20:19 the dodge lecture on the trap door opening is not working yet, it should go into the lightbox right when the trapdoor opened 10% of it, the black box becomes the mentioned spikes with earth texture on the sides, or make it 3d, a real carved out trap hole with 3d wooden spikes in it. The opening of the trapdoor triggers the dodge tutorial to get into safety, the player dodges upwards. After the dodge, when the bandits appear, the left broken cart splits up and breaks into smaller pieces that dont block the player anymore, so the npcs and the player can move through there for fighting and for backtracking.
- 20:31 now the player character also stands up in the intro after the dragon fight, but that was not intended as the player fainted and the foreign heroes killed the dragon, let him lay still on the ground, so he can stand up in the tutorial level as a continuation of the action intro.
- 20:34 do the remaining german elevenlabs VOs
- 20:35 use the new stretched tutorials as the default tutorial level.
- 20:41 that gate placement is game breaking [Image #2]
- 21:06 lower all help scream frequencies by another 40%, as it still seems to feel as too many screens in too short time.
- 21:06 do #221
- 21:47 The cage camera scene triggers a bit too late, right before the player enters his first fight with the goblins, better trigger is a bit before, before the goblins start attacking or running at the player and move the first 2 goblin enemies a bit more north so they see the player later.
- 22:24 [Image #3] this trap looks like a walls coming out of the ground instead of looking like a dug out hole, fix it. also I can clip through the wall[Image #4]. The equipment UI open tutorial triggers upon entering the goblin hollow siege but should first trigger when the goblin hollows are entered. Also clicking on the avatar image and landing on the equipment/bag screen does not remove the lightbox after closing the UI.
- 22:33 test it with muted chrome mcp
- 22:55 remove the alt-tuturial route and start creating good preview videos with the preview:video script, choose good scenes from the boss battles for the failed state and success state. Also I needs some videos for youtube shorts
- 23:12 The  trap door are a bit too high up over the ground after they where opened[Image #5], if the player walks on it, it looks like the player is clipping into it. lower them, or make the player walk over them, by giving them collision and the player beeing able to step ontop of them. the player should not be able to dodge while pushing the ram. The player should not be able to auto-attack an enemy behind him or on his sides if he is running and auto-attacking, that looks bugged, he can only attack someone in his viewport, so ~135% of this facing direction with auto-attacks, especially with melee attacks. The player needs to get more xp for killing enemies in the tutorial level, by the time the player killed the boss, he should be level 2 and a half and level up to level 3 by finishing the siege manually. The bag open lightbox should not trigger until the player has no enemy on the screen, otherwise it hinders his fight and is frustrating.
- 23:23 are the german voice-over files complete now?
- 23:25 the preview videos for youtube shorts need sound and music, as they show in game action that is not muted.
- 23:55 also add the battlecross logo in the top left corner of every youtube short video the logo should take no more than 25% of the portrait viewport

## 2026-11-17

- 00:01 test them with muted chrome mcp
- 19:02 in the tutorial level the xp seems not to be attributed directly on killing an enemy, I cleared the whole tutorial level including the boss and released the teachers in the cage and am still at level 1 and  0 xp[Image #6]. This is demotivating, especially if I click on the avatar and enter the hero screen early. prevent giving double xp on reloading the page. Also take into account[Image #7], that this stat distribution button should correctly reflect the amount of stat points the player have left, e.g. he could have entered the character screen and distributed stats already by the time the location is left and the result screen is shown. I finished the goblin hollow siege and ended up with a level 3 character, which is expected. But I think the game lacks a level up celebration whenever the player gets enough xp to level up. XP should be given directly on finishing quests/dialogs/killing enemies/bosses and freeing cages or gnomes. Add a beautiful level up chime with instruments and a vfx that celebrates the leveling up visually, right now the player only sees a out of nowhere heal. Add a VO to the player that says: "I got stronger!"
- 19:34 the german one needs to be done with the elevenlabs german voice
- 20:30 on the loading screen the loading progressbar frame is sometimes loaded too late and pops in, that looks unprofessional, preload that frame and keep it in cache. solving the rune puzzle in the locations should give 1/5 of the current xp needed to level up. some voice overs are still not loaded in time or have a crisping interruption sound during play. Find out why, use correct VO preloading to prevent stream interruptions.
- 21:49 why are there black cuts in the colloseum tribune[Image #8]. Can you make the colloseum look more professional? especially when the player gets to the borders of the arena, the npcs should celebrate the fights(you can reduce the amount of npcs by 30%, its fine if not every seat/place is filled with an npc). Make the colloseum a spectable location. Use instrumental fanfares to announce a new wave and celebrate a finished wave.
- 22:34 some players are landing in the normal sunford plains level after the intro, how is that possible?[Image #9], im not sure if the skip button was pressed
- 22:44 its this https://app.poki.dev/hyperg8/games/5f6415aa-a3f3-461d-9d5a-93edf2b16b2e/playtests/2d0eacf9-01fe-4b9f-b5d3-4d20410a627e playtest, check it yourself
- 22:53 I expected the player to land in the tutorial level and not the no normal sunford plain level (no matter if skipped or not)

## 2026-11-18

- 04:11 check this playtest events. The average play time actually increased by ~50 seconds which is great. https://app.poki.dev/hyperg8/games/5f6415aa-a3f3-461d-9d5a-93edf2b16b2e/game-events/progress-events#filters={%22p4d_version_id%22:[%228460bfac-5f78-4730-a657-2bc61aaf20fd%22]}&startDate=18%20Nov%202026&endDate=18%20Nov%202026.
- 04:21 check this playtest events. The average play time actually increased by ~50 seconds to ~6:15 minutes in the last playtest which is great and probably related to the extention and the trapdoor in the tutorial level. https://app.poki.dev/hyperg8/games/5f6415aa-a3f3-461d-9d5a-93edf2b16b2e/game-events/progress-events#filters={%22p4d_version_id%22:[%228460bfac-5f78-4730-a657-2bc61aaf20fd%22]}&startDate=18%20Nov%202026&endDate=18%20Nov%202026 [Image #10]. Still this is not enough to get battlecross successfully launched. I would like the average playtime to get raised to at least 8 minutes before I start a Web Fit Test. Please run a playtest with 1 tester that knows the controls very well and that plays through the tutorial level and then goes to the goblin siege and the goblin hollows to finish the goblin king. the playtester needs to find boring passages and reasons to quit. At the end I needs real improvements and content stretch that is exciting and interesting enough to keep playing. Structure the 10+ suggestions in a structured browser report and open it in the browser. Maybe one additional area that gets opened after the player has freed the caged teachers and offers and even bigger and more fun escalation or some interesting moment like the trap door.
- 04:49 the playtesters is too stupid to read the labels on the screen to find the key to the cages
- 05:04 bro why is the  playtester so stupid and slow. he should know all the controls, all the quest objectives and everything, dont let him play blind and speed it up please.
- 05:41 the playtester seems to be stuck again [Image #12]
- 15:07 Please update the browser report with the platests from version 0.10.3[Image #13](here the events https://app.poki.dev/hyperg8/games/5f6415aa-a3f3-461d-9d5a-93edf2b16b2e/game-events/progress-events#filters={%22p4d_version_id%22:[%228460bfac-5f78-4730-a657-2bc61aaf20fd%22]}&startDate=18%20Nov%202026&endDate=18%20Nov%202026) and not the 0.9.1 version
- 15:15 heres the bucket chart of 0.10.3 [Image #14]
- 16:42 the 13 suggestions from the report are mostly great, put the mon the roadmap.md as bullet points, with full explanation like in the report as items #EXT-1...XXX below #Long-3.[Image #15]
- 16:47 do #EXT-8 and paint it. do #EXT-10, do #EXT-7 and mark all done when finished.
- 19:36 do #EXT-4. The painted goblin king poster is not fitting the rest of the art, so paint it using the art desk and the goblin king 3d modal as reference, so the wanted poster looks authentic with parchment texture and the painted goblin head and face. add the finishers from #EXT-10 also to the tutorial level and the other fighting locations. The yellowish goblins and gnomes seem to not have collision during the sally out or during the whole siege of the goblin hollows, they stack into each other causing severe clipping, this is a heavy bug, give them proper collision. the sieged wall has no gate right now at the beginning of the siege, but after the first tower falls, there is suddenly a hole in the pallisade wall, so better built a full pallisade gate with a big gate that can be opened and that opens when the first tower falls for the sally to work correctly. The player should not be able to attack the enemies while he activates the catapult or holds the siege ram. Make that sally and siege look smooth, the pallisade gate piece must also fall apart once both towers are destroyed.
- 20:25 paint the goblin king poster with the art desk now and finish the rest. then do #223 and #224
- 20:59 I may have overwritten some of your chandges to the roadmap.md after adding to #EXT-3. Do #EXT-3 and #EXT-2 next in combination
- 21:34 commit this in logical groups
- 21:34 is #EXT-2 done?
- 21:36 do #EXT-2
- 21:43 do #225
- 22:12 play the mimic with the chrome headed mcp (muted) and rate the fun factor and the animation visual style.
- 22:14 after the first mimic was encountered the quest board in town can have a mission to hunt 2 or 3 mimics for a big gold reward.
- 22:29 when the mimic reveals itself, it turns into a brown box, but the normal chest is blueish with silver metal parts, so lets just strip the normal chest model into pieces that fall off the mimic instead of a sudden model swap, so that it looks like the mimic was hiding in the chest and bursts it open and into pieces when the mimic reveals. yes apply the tweaks you suggested too. then do a sound improvment pass for the mimic.
- 22:34 change the mimics charged attack to a 3-jump/bounce attack instead, while each jump hits a bigger area and does more damage (a little bit like a slime would jump, but here the mimic hits the player in an area too). e.g. jump 1 does ~5% max hp of the player, jump 2 does ~8% of the players max hp and has a 30% bigger impact area (with hit area indicators) and jump 3 is a very high and slower leap that crashes hard for a 17% max hp to the player if it hits in a 50% bigger hitbox than the jump 2 or his charged attack.
- 23:05 is #EXT-2 complete? then tick it off or finish it and tick it off #EXT-2
- 23:32 do #EXT-1 fully, make it a fantastic experience, connect #EXT-12 and #EXT-13 and #EXT-9 if it fits.

## 2026-11-19

- 00:00 finish #EXT-1 and #EXT-12 now
- 17:52 When your on the result scree, you can see what equipment you got, but when you click to equip it you don’t see what stats they give only if it increases stats, add another inspect button that enlarges that specific item card a bit to show which stats get changed by how much and color code the changes like in the Equipment UI of the character.
- 18:02 Would be cool if equipping stuff/items changed visuals to look more as what the item icon is, e.g. equipping a mage cloth shows a cloth model on the player. mages hat item shows a mage hat on the 3d character model. If I remember it correctly that already worked for some items, but I think there are too few 3d variations to match equipment items and their exact coloring. When drag and dropping skills into active slots. The icon is not centered on the coursor but offset to the right top by quite a lot. I assume a bug.
- 18:30 dragging and dropping and item onto an equipment slot or a skill onto an skill slot has the drag cursor in the bottom left corner while the icon is offset to the top right by quite much[Image #16], center the dragged icon in the mouse icon so it looks like the icon is actually dragged and hold by the mouse icon. There is still no padding between the "watch Intro" button and the Music style dropdown [Image #17]. [Image #18] when hovering the stat, it shows which stats are changed on the right side in the total stats overview, but there is no way to find out what any general stat does, please add a onHover tooltip(UI style of a card/modal) per stat, that explains in detail what the stat does, how it impacts gameplay and fights, where to get the stat from, since this is an intentional information dump, include all relevant synergies information - also explain these stats on the wiki in a seperate tab/page. On Mobile/Touch/tablet, instead of hover, make that stat rows tappable to show the stat info card. On desktop in the skill UI: more sorting/filter options would be nice. Like only show passives, only show active skills, only show STR scaling skills, only show Dex scaling skills, only show INT scaling skills ... for all stat types, that should give hardcore character builder players a more comfortable UI, on mobile the is unfortunetly not enough space, but on tablet devices that filter could find a place, choose the positioning so smartly, keep the filter compact and easy to select. maybe on mobile add them as a dropdown that needs two taps (open dropdown and tap to select) to execute, but its important that the new filter button is not creating a new row which would push down the rest of the content down even further and make the UIs usage on moblie landscape impossible.
- 19:12 some labels are not translated (probably 2nd story arc, e.g. enemy.on.reborn.frostJarl), but check absolutely every used translation label and finish the translations. Add quick sell with like shift or some way (choose the optimal way to teach the player the quick sell option after the player has visited whispering woods and goes to the next trader or by detecting 3 consecutive item sells in a row and showing the Quick sell keybord shortcuts for desktop e.g. in a lightbox screen that the player can read the instructions from and close with a close button or SPACE), I have to click too much to just vendor all the trash items I get. The sound is very good quality. But some sound sometimes till have that ai cheap feel - Like boss attacks, find these sounds and list them in sounds-rework-needed.md as a list and give suggestions what to prompt for for elevenlabs sound generation to get a good sound design overall. [Image #19] The difficulty menu is broken for me can’t change difficulty as the dropdown area is cut off by the modal content overflow. The dropdown is bugged. And also I wish difficuly would increase rewards (medium is the base as right now, hard is increasing coin rewards by 30% and easy is reducing coin rewards by 10%, show it in the dropdown items).
- 19:14 Check also all other dropdowns like the music style dropdown and other dropdowns that may be cut off by the modal content overflow.
- 19:57 do #227 and #228 and #229
- 20:51 http://localhost:5391/?rigs#/models is still open. Paint with art-desk all new item icons, also the infernal ones. keep track of all unpainted icons in painting-todo.md
- 21:05 add a cheat mode triggerable with "cmonc" typing (and by tapping the hp bar 50 times in a row within 40 seconds on mobile) that toggles cheat=true in localStorage and that opens a cheats modal allowing the player to skip to arc 2 story line, change level and get level up attribute points according to reached level, unlock all skills with a button.
- 21:26 do paint the painting-todo.md things. then do #230, #231, #232, #233, #235. After that commit in logical groups.
- 23:47 retry painting the oracle hourglass when the Gemini limit resets at 23:47. do #242 and #241

## 2026-11-20

- 03:43 that frame is a big buggy painted, see [Image #20], if you accepted it, repaint it, the rest of the frame looked very good. put the Brood Mother as a non-optional mini-boss fight before the Elder Treant, extend the level in that way, so that the new Brood Mother fight area fits in before the boss fight. Place some slowing webbing from the entry of the whispering woods that leads to the Brood Mothers fight spot, in case someone follows it, he find out where it comes from, the Brood Mother. The Brood Mother should also use long range web  spits at the player while is backed off and all spiderlings are alive, but the does not run away constantly to not make this fight a chore.
- 05:12 the right part of the frame shield is still badly drawn  [Image #22]
- 17:14 do #237
- 17:58 check all the new waves in the browser, analyse for clipping, inconsistencies, bad models, 3d inconsistencies, bad design and all other bugs that might have appeared, you can use headed chrome mcp or your own browser to check the new colloseum gameplay visually, you can cheat yourself a strong enough player to survive the first 20 waves.
- 19:43 do #234
- 19:48 do the still open: "  Still open:                                                                      
    - Chariots have no beast pulling them. They read as hand-carts with a pole.      
    - Chariot bombs fall from the sky, not from the chariot. The catapult shells do  
      and passed on its own.             [Pasted text #25 +8 lines]   "

## 2026-11-21

- 10:21 we removed brann the smithing teacher/trainer from the tutorial level, but the overall function how he introduces the smithing is essential, please add him as in the starting area of the whispering woods and just like before in the tutorial level, he stands by a ore node and mines it, its up to the player to talk to him. Also add a similar working character for the Alchemy teaching, so the player finds the alchemy potion teacher in the open in the whispering woods and that one offers to to create potions for the player if he brings the plants. Give him the full VO just like Brann.
- 10:53 The toon black border outline is not working perfectly, the 1 sided black outline (because the front side is see through and only the backside is black) is not visible from some angles and makes for an inconsistent look, e.g. [Image #26], here on the bottom for example the black outline is almost completely gone[Image #27], is there a way to make this black toon outline consistent and correct like in a real toon shader? If so would it be costing a lot more performance? Do fix it and document the fix in the toon-outline.md so it can be applied to other projects. test and verify with chrome mcp, that it looks correct visually. Do not come back with a half-baked solution.
- 10:56 arent the VOs not already available from the alchemist in Silverbridge? reuse the same character and voice to avoid generating the same VOs again. Its fine if the alchemist exist in 2 places, after the first talk in whispering woods, the alchemist does not appear again in the whispering woods and stay in Silverbridge.
- 14:05 commit this in logical groups
- 15:09 do #240, #239, #243

## 2026-11-22

- 14:08 do #244
- 14:25 give that +3/+6/... label [Image #28] an small attention bounce, so the player notices it and can spend his attributes.
- 14:25 add the "walk me there" button please
- 18:36 the view at item card shows the item name and items icon redundantly[Image #29], also the stats of the item dont show the color coded improvments/decreases in stats, e.g. int +1 in green, if the item give 1 intelligence more than the currently equipped item. The second card border here is redundant and does not look good[Image #30]. why does "Abklingzeit -" has a dash after the word?[Image #31]. The player clips into this lightstand model(which looks ugly too, the fire is not convincing)[Image #32]. The player jumps out of nowhere into a lorey cart and starts riding, this is so sudden and unsatisfying, let the player click "ride" button next to a lorey cart to start the ride[Image #33]. Why do the teachers not jump into the lorey cart and run behind you? Make this smoother and more realistic please, dont just do minimum effort. The teachers glide along behind the player, which looks like a bug[Image #34]. why can the player steer the lorrey card if he is not on a lore track? The holes were not dodgeable in this lore mini-game and the mini-game is too long, it gets boring fast - please improve the left right cart lean in, so it actually looks like a real cart movement there and not an unrealistic generated mini-game. The starting area of the underground cove is quite boring with only the lighting of the lightstands, better add some occasional jump scare bats that fly along and make some realistic bat sounds to make the gameplay a bit more spooky and put a small chest there along the way, so its less boring, also place a group of 2 molelike creatures attacking the player there, which should be not treat to the player, but just a distraction from the boring walk up gameplay.
- 20:07 #245
- 20:07 do v
- 20:08 do #245
- 21:28 - Bug report: Found a reproducible soft-lock in the Lv.1 dodge-roll tutorial. If you press Space right in front of the wooden barrier/trap (before even stepping onto it), the tutorial overlay freezes and won't let you proceed. The  dodge skill should be cooled of after the trap door activates.
- 21:39 test with chrome mcp
- 21:48 do #248, #247

## 2026-11-23

- 07:49 do #249
- 12:03 I picked some sound already exported in boss-sfx-picks.json on http://127.0.0.1:5191/, please put them in the game already and update the boss-sfx:lab  to exclude the picked sounds.
- 13:10 the nettle quickhand shadowstep demonstrations feels a bit laggy, Nettle can already start walking down as soon as the player has killed the 2 goblins in the puzzle area of the tutorial level and as soon as nettle is in reach of the training dummy perform the shadowstep immediately without stopping and waiting on anything, otherwise it looks weird. why does the item icon and item name jump to the row below when clicking on "Ansehen", the UI could save a lot of space by keeping the folded Icon and name in the same row as the equip button and only show the stats in the below card opened[Image #35], this is crucial on mobile lanscape (the main target of the indented gameplay) to save space and show as much as possible. Make all rows and their element ~20% smaller(dont apply the shrink to the row itself, but the items should be smaller to fit more elements in the small viewport with as few scrolling as possible) on mobile landscape to fit more into the small height viewport. In the undercove fall down cutscene the decals of the ripping earth look really bad and not nearly the quality of the rest of the game, improve that, paint it with art-desk if needed. The player and the teachers are not walking on the road during that cutscene, they are gliding and their feet are not moving, this is super low-quality and will be perceived very badly by players, fix it, make it a realistic cutscene please with great cinematic value[Image #36]. when in the undercove the teachers follow the player in a weird line formation and the animations seem to be cut off when the player stops, leading to a head wobble/animation cut-off, check with chrome mcp what I mean, it must be fixed and looking like a real party movement with all teachers moving in different pacings and naturally and not like they are pulled by the player characters, let them have a walk start speedup and slowdown movement behaviour so it looks like a real human walking. The bats and the moles are making the lightstand lighting part really much better and less boring now, great job. That "drive" button is completely different from the usual UI buttons[Image #37], fix it, also add a steering wheel icon drawn is enough, and add "[E] drive SteeringWheelIcon" as a shortcut and label to show the shorcut key on desktop . This skip button[Image #39] is also different, reuse the intro skip button for all skip buttons in the game for consistency. The lore cart ride in the undercove has now weird jumps in camera looking like a bug and not smooth at all, check with chrome mcp what I mean by verifying visually that the camera jumps up and down all the time making the player visually sick. There are black holes on the ground during the lore ride, but the character says: "Autch, pass auf die Fässer auf" if he runs into one of the black holes, that is not very immersive, remove the black holes and keep only the barrels. The wooden lorey cart tracks dont look really good, they are too minimalistic, maybe use some standard train tracks design[Image #40]. One of the teachers clips into the lorey cart after disembarking, that should not happen, the party members should move naturally[Image #41] and have normal collision, player also clips into the cart[Image #42]. why is that X button not the same style as in a normal modal, reuse a standard modal for the zoomed in mini-map[Image #43]. Those buttons and card borders also dont match the rest of the game that has a consistent way of drawing cards and buttons [Image #44], fix it, use e.g. the style from the quest board. Make these icons[Image #45] in the class buttons 2.25x bigger, so the fill the whole round button and reuse these class buttons on the  mini-map fullscreen/zoomed in modal when selecting a class [Image #46] here after the "Lehrt die Klasse Pyromant <PyromancyIcon>". On this button[Image #47] show 3 yellow chevrons after the "bring me there" label to indicate it uses the guiding system. This white circle selection does not make sense for class teachers, as the class icon is the skill icon with rounded corners, but not fully round[Image #48], fix it. The yellow highlight is still rendered over modals[Image #49], here the mini-map zoomed modal. Why does the dialog close button[Image #50] not look like the FModal close button like here[Image #51]. Remove the yellow arrows on the stats + buttons [Image #52], as the attention bounce should be enough to tell the player he has to click it, I think. that yellow border hightlight is still rendered on top of the counter badge in the top right corner of the button[Image #53], fix it for all buttons[Image #54]. Exiting a class teaching UI, ALchemy UI, trade UI, smithing UI, ore sell UI or gamble UI should close the dialog and the dialog options with the character so the player can leave quicker and has not to click ESC or the x button another time, if the player still wants to talk, he can always start talking again with the same npc. Clicking the map button in sunford afte the undercove passage, made the game freeze instead of showing the world map where I wanted to go to the goblin hollows.
- 14:41 I exported the rest of the sound picks, discard all other elevenlabs generated files after setting the new picked sounds from boss-sfx-picks.json
- 17:04 continue last task. There are too many goblins and gnomes ganging up to fight the sallying enemies, its not any challenge at all for the player to fight it. Only 2 yellowish goblins and 3 gnomes should join the sally defense, the rest of the yellowish rebellish goblins should stay at the pallisade walls and hit against it with swords. In the goblin hollows the gnomes get off their chains without any activation and sometimes during the fight with some other enemies, but that does not make sense, who unchained them? Better make them get freed after all enemies from the nearby mob is down, then 1s later they get released and join the players party, so the cant partake in the fight before they are actually released in the calmness after battle. When the celebration scene starts after defeating the goblin king, several audio files seem to get cut-off or have a crisping fail sound, preload and cache those audio files(VOs, celebration audio) when the goblin king fight starts in the background with low priority and the goblin king sound and VO files with high priority to have all ready in time. do #250. Pick 2 from the tusker bomb throw sounds [Image #55].
- 22:35 why does the intro dragon not using the new boss sounds? shouldnt he have the same dragon sounds as the dragon boss
- 22:35 apply all boss sounds where they fit on normal mobs or do we need to do another pass of sound creation for normal enemies/champions/elites too?
- 22:56 yes, set up the lab for normal enemy sounds. the class icons are not too big, reduce its size by 30%, then they should fit well [Image #56]. Why does the player say that in the undercroft cove?[Image #57]. the player is not in the goblin hollows, so why is the player saying that, it should come when the player has entered the real goblin hollows location after the goblin siege. I opened all 3 treasure chests without any problems, what is the pressure plate warning about[Image #58]? Is there some feature missing for implementation, add a group of 3 thiefs appearing if the player plunders all 3 chests in the undercroft cove. the player becomes kind of op if the can slot in 8 skills right after finishing undercroft cove with 1k coins and 8 open slots, its too easy and makes him a bit too op too early. Let the player start with 3 skill slots and get his 1 additional unlocked active skill slot every on level 2 levels, level 4, 6, 9, 12. that way the player has to think more about which skills to slot. the passive skills start with 2 unlocked skill slots and get 1 additional slot at level 5 and level 10. When a skill slot is locked, it shows a small locked icon inside the slot and no skill can be put inside, when the player first visits the skills UI or a teacher after unlocking a skill slot, all unlocked skill slots visually reveal itself with the lock icon shrinking into oblivion and a short goldish pulse comes from the center of the skill slot, so the player understands, he got more romm to put more skills in.

## 2026-11-24

- 14:16 generate the mob sounds with elevenlabs. the deploy:poki-quick script fails, fix it
- 15:55 give the leave button inside a location a strong attention bounce, as some players dont understand that it's the only way out regularly. Move the leave button to the right side below the pause button row[Image #60] and change from greenish button color to goldish (make sure the contrast of label calor and right arrow icon fits well on the goldish button background). Some enemies lost its ai and stopped after killing the boss in sunford plains and the leave button appearing, looks like a bug[Image #59]
- 16:17 center the 3 chevron icon vertically in the button[Image #61]. The frame decoractions are overlapping the enemies name[Image #62]. Test visually for multiple enemies and types.
- 16:32 the lore ride is only navigatable with the A and D keys and not with the mouse dragging left or right or clicking to the right or left side, that way most players will not be able to dodge the barrels, which is frustrating, fix it, especially the mobile and touch players will have a big frustration moment here.
- 16:35 The skip button is too close to the top button row[Image #63], give it some margin to the top. If the player skips the undercroft cove scene with the skip button, he should not get the extra xp entering the town after the tunnel sentinel defeat.
- 16:37 hovering over the locked slots should show a small tooltip showing when the slot will unlock[Image #64], on touch devices clicking on the locked skill slot opens the tooltip and clicking anywhere else or after 3 seconds the tooltip disappears.
- 16:44 put some coin props aroung the 3 treasure chests in the undercroft cove, so it looks like a loot hort of thiefs. Skipping the undercroft cove is too easy and locks the player out of some huge xp spike, therefore please show an ask dialog where you mention in one short sentence "Do you really want to skip the boss fight and loot?" while boss is printed in bold.
- 19:37 fix the failing for other reasons tests and issues.  commit this in logical. groups
- 20:35 fix the remaining failing tests too. Currently in the intro, nobody speaks, but it would be great if the player character would have 2 short lines like "Leave me alone!" when the intro starts and then "Aarghh!" 1s before getting unconcious. The beastmaster hero that comes to help also has a monolog saying: "Dont worry peasant, I will defeat this monster!", second line: "Be rest assured!". That way the intro is less boring to watch, at least for the voiced languages, do the VO generation with the appropriate tools like previous VO recordings.
- 21:18 import the mob sound picks from mob-sfx-picks.json. Its too easy to pull the 3 bandits appearing after activating the trapdoor into the 3 enemies mob 1 room north, lets make that corridor beween the 2 areas longer and put some obstacle props along the way, like some broken wheels and a leather purse containing 50 coins when the player walks over like like a plant or a treasure map, the purse is picked up and coins are added with an animation to the coins badge. Also there place a movable cart that blocks the next area off and that cart can be moved as soon as the player has killed all enemies from the trapdoor encounter(in case they triggered and appeared at all, I was able to bypass the trapdoor trigger once on the left side hugging the left cart.), to move the movable cart to the side, it works like the siege ram, getting close is enough to activate the animation that moves the cart to the side, make sure to keep open space to the left side, so the cart does not clip into the trees or stones on the left side. Put 3 coins props on the trapdoor as a bait prop(they disappear on trapdoor activation, since they would fall into the pit or fling away anyways in reality), so the player has an incentive to walk onto the trapdoor in the tutorial level.
- 21:49 replace the 3 goblin pack after the trapdoor room, that is now guarded off by a movable cart with 2 wolves and 2 baby wolves, otherwise there is too much enemy repitition. And the wolves all pounce at the player on detection except for the baby wolves (~1/3 hp of a normal wolf). one of the older wolves has a slighly darker skin indicating hes a male.
- 23:36 after freeing and learning at least 1 skill from the freed teachers in the tutorial level, change the objective to "leave the area to accompany the teachers to town. [L]" -> [L] shortcut only visible on desktop. Some people seem to die multiple times in the goblin hollows, on first death the player can revive with a free revive, the second death is a rewarded ad guarded revive and gives the player 2 extra health and 1 mana potion(display that with +2 HealthpotionIcon and +1 ManaPotionIcon on the rewarded ad button after the revive label). Do the remaining VOs and test them in chrome mcp, also test the wolf pack in browser

## 2026-11-25

- 06:42 do #251
- 06:44 do the respelling the names, shortening the russian line etc, whatever is needed to finalize the other languages recordings of VOs
- 08:45 The trapdoor room layout changed too much, its too easy to evade the trapdoor, revert the inner room of the trapdoor area to how it was before with the 3 carts being tightly around the trapdoor, so its basicly impossible to evade the trapdoor activation in the tutorial level [Image #65], check the previous trapdoor room design. The mole boss jumps in at the start of the undercroft cove, but it does not create a ground opened decal like in the cutscene when the group falls down into the undercroft cove, also the mole boss should create this decal for 3 seconds on each usage of his dive ability and the boss needs to go with head horn first, which is opening the hole in the ground, so aim with his head at the ground, so the bore head can bore the hole. while the bore-mole boss is using his dive attack, he should actually disappear below ground creating the ground open decal and some of the smaller cracks like in the cutscene. Remove the charge attack from the mole boss, its interrupting the fight flow. if the player runs away from the bore-mole boss, the boss always uses the cage ability and follows up with the dive and ground break up ability from below the ground, make this look smooth and awesome to keep the player entertained and increase the average playtime with a fantastic gameplay experience. if you need new sound effects, generate with 5 sound effects for the bore-mole boss with elevenlabs and I will pick the best in a browser report.
- 10:19 there is a way around the cart on the left side, this defies the purpose of the trapdoor, the left wagon also partially stands on the trapdoor[Image #66], close the gap in the bottom left corner with another cart, so nobody can bypass the trapdoor. Also as you can see from the image, the trapdoor mechanic got triggered way too early before the player walked onto the trapdoor area.
- 10:47 the cart wheels are clipping into the ground [Image #67]
- 11:58 the sally out on the goblin hollow siege is not making much sense as afterwards the way to the cave is open, but the player still needs to destroy the second tower, therefore build a second gate in the boxed in area that is behind the sally crew of the defendig units, and the units are inside this box between the 2 gates, once tower 1 falls, the first gate opens, but the second stays closed, so that nobody can enter the cove, only on the destruction of the 2nd tower all the pallisade and tower and gates collapse like the current version of the pallisade, but now the second gate collapses too, so the player and the siege army can enter the cave. The bore-mole boss is currently pushing the player character away while it is moving below ground with the dive attack, this makes no sense, just use a small decal on the ground where it passes through to show that the earth is slighly swelling up and creating a small earth pile to indicate the bore mole pathing to know when to dodge the incoming reveal/crawl out  attack.
- 14:38 nettle quickhand should start coming when the player is past his training dummy horizontal line[Image #68]. the movable cart is moving too early, it should await the player getting to it and the player pushes the wagon to the left in the open area.
- 15:00 the chimera model has a wolf tail instead of it being the snake version only, otherwise it looks weird, the head of the chimera should be a goat head with goat horns. This should update both the tutorial level  chimera model and the 2nd story arc chimera.
- 16:31 boss-sfx:lab has an error
- 16:33 import the last boss sound picks boss-sfx-picks (1).json
- 16:35 deploy:poki-quick fails, fix it.

## 2026-11-26

- 15:24 hovering the stats in the stats UI is immediately showing the tooltip which can take most of the screen on small viewports on desktop, therefore let the tooltip only appear after 2.5 seconds of hovering over a stats row and not when hovering the green +stat button which is supposed to increase the stat and not show the description which prevents clicking the + button.

## 2026-12-02

- 03:09 do #Analytics-1 and do #playtest-weakspots
- 15:54 commit this and fix the CSP music bug. open the report in the brave tab first
- 16:03 fix the Hollows way-finding from the report. the #1 from file:///C:/Users/konst/Documents/__p/battlecross/reports/playtest-weakspots-report.html. Make the chevron guidance and extend all fight locations with a few short stretches, where some minor enemy groups stand as a small appetite pleaser along the way, so the player is not just fighting boss camps/groups. This should increase the location sizes by ~20-30% and add new connection paths (make them wide enough to fight in there) to the camps/level pockets. this should also eleviate the problem of the levels being too short. In the goblin hollows in specific, add a short cart ride sequence leading up to the boss fight with tusker and the goblin king, similar to the undercroft cove, but without obstacles and only one cart track, the gnomes that follow you, will not jump into the cart, but instead fall behind and reenter the screen at the final boss room from the bottom edge when the player exits the cart ride, the player then walks a few more seconds to find the Goblin King fight room.
- 17:51 if the player reached the boss fight during this entring the location, "try again" does not reset the level but instead allows to restart the boss fight, e.g. the player dies at the Goblin King, clicks revive, dies again and only sees try again or go to world map -> the "try Boss again BossHeadIcon" (paint the BossheadIcon specific to that fight with art-desk, preload after entering the boss fight so its ready when the player dies) should appear instead of "try again", so the player knows that he gets another chance to replay the boss fight. Also do weakpoint #2 and #3 and #4 and #6 from file:///C:/Users/konst/Documents/__p/battlecross/reports/playtest-weakspots-report.html. give the goal pill/badge a very small attention bounce for 2 seconds and a one time glow going off of the center of the badge to give the player attention to the updated goal, this is essential to guide the player. when the player is prompted with a lightbox to click on the avatar icon to open the stats screen, offer an Keyboard shortcut key like "C" on desktop in the text writing and show an arrow from the text to the avatar image (paint that arrow in the games art-style). From the open questions: do 1. add "Goblin camps 0/4", no to the arrow pinned to the screen for now, maybe after the playtest.
- 18:14 do #257 with a subagent
- 18:17 the aegis knight lines voice should match as closely as possible to his previous voice lines using the same voice from e.g. elevenlabs or rerecord his other line with the new voice for all monolog lines in the tutorial level.
- 18:55 I updated the ELEVENLABS_API_KEY in .env.voice.local. you can use that one now, the old voices are not reachable anymore.
- 19:46 do #255
- 20:25 do #256 and #keyboard-layout, is #257 done? then mark it done or finish it. Update the description.md, it should use a young cheerish and happy narrator voice that makes the description into a fantastic short game pitch that is showing the reader the excitement he awaits in Battlecross instead of just a lame description. The short description should also reflect that.
- 21:40 do #254 with a sonnet high effort subagent
- 21:55 do the top 3 storytelling suggestions from #254 and the file:///C:/Users/konst/Documents/__p/battlecross/reports/environmental-storytelling-254.html report.
- 22:39 do 4 and 5 and 6 and 7 and 8 and 9 and 10 (10 with red hand) with the new VOs and dialog lines and translations from the environmental storytelling suggestions from #254 and the file:///C:/Users/konst/Documents/__p/battlecross/reports/environmental-storytelling-254.html report. and do #258 and #259. No steel for the "The steel curl" decision. lootable for "unlootable bays","no names" decision -> no sign or line of dialog names the digger

## 2026-12-03

- 00:53 do #260
- 00:55 fix: " The bray is synthesised for now; a recorded one can replace it later.          
    - On 3 of 22 seeds the signpost sits where trees can partly hide it.              
    - I never got a clean close-up of the turncoat's chest sun. His coat and bandana 
      show clearly in the shots.                                                     
    - The monk's line in English, Spanish, Japanese, Portuguese and Chinese was      
      recorded before I set his tone to calm, so it sounds a little lively. It passed
      the read-back check." make the bray recorded
- 02:15 playtest all the new features we added yesterday and today and check them for consistency and for cohesion and weather they improve the gameplay and the hookness of the game.
- 02:17 do #261
- 03:44 commit #261 and continue with the paused playtest
- 04:02 show the results of this playtest in the browser report
- 04:15 fix findings 1 to 6 as a batch, "Talk to a trainer" is shown to early, maybe first show "Rescue the Prisoners" until the cage was opened. then "Talk to a trainer" should be the goal. "Beat the next enemy camp is vague, better say, "Find the prisoners". dont start the camera cage pan if the player is attacking the training dummy or currently opening the chest, otherwise players action is interrupted.
- 04:26 do #262 after your done with the fixes.
- 14:50 commit the fixes and #262
- 15:05 do weak spots 5,7,9,10, 11, 12 from  the weakspot report file:///C:/Users/konst/Documents/__p/battlecross/reports/playtest-weakspots-report.html. Remove "Just like in town" only if the player has not visited the town yet, but the player should have visited the town if the player followed the Undercroft cove level and boss fight. Make the first ram push about ~7-8 seconds under attack, otherwise its too long. fix the blob fights, keep characters from stacking on each other, but keep the full gnome followers visible, its the reward for freeing them (reduce the amount of freed gnomes from 6->5 for the big pack and from 3->2 for the second pack, the damage to Tusker and Goblin King second stage is unchanged). No ally-on-ally damage for the gnomes, reduce the amount of damage numbers shown from gnomes allies to not overwhelm the player with visual effects.
- 16:55 add a monolog VO for the player character when the avatar lightbox appears saying: "I should check my bags. Maybe there is something better to equip" and translate and do the full voice-overs for all languages we have VOs for.
- 17:06 When the player releases the gnomes the player should say: "Follow me, if you want revenge!" with a monolog VO in all language supported and all translated text. this should play with all gnome release action (it think there are 2 groups). In the intro the player is left alone after the dragon defeat, but the player awakes in a different spot, which is weird, better have him dragged by the coat by one of the wolfes of the beastmaster out of the screens right edge, the same way the beastmaster hero goes out of the screen, that way the player has less story gaps. Also make the Dragon knock out the player ~2x faster in the unwinnable intro dragon fight, otherwise its a drag to the player to watch it. Instead of just showing a "1 hour later..." label on a black screen, use a clean and short chapter introduction chime that introduces the chapter "Prologue" (in ~2x the size of the other label, goldish color and ~2px border(choose the best contrast color here for the gold letters and black background and that also looks great and fancy)) above the "1 hour later..." label. in a similar fashion show a "Chapter 1" label after leaving the tutorial level and a "Chapter 2" after the post Goblin King celebration cutscene and a "Chapter 3" after defeating the Oakshaven Outskirts bandit boss and "Chapter 4" before entering the Demon Kings level.
- 17:37 commit it and push it
- 17:41 do #264
- 17:56 the teachers following the player in the undercroft cove do not help the player and just watch stupidly, this is frustrating to watch as a player, better let the teachers attack at 1/20 of the damage of the player with their manual attacks, so they contribute a tiny bit (they are in your party and player receives the xp and gold from kills, but the teachers are not focused by the enemies until the player is dead), but the player still has to kill the 3 bandits and 2 moles spawning in the undercroft cove, the boss is player fight only and the teachers stay out of the figth screen with the mole boss.
- 17:57 the gemini quota is good, the request must be confusing [Image #1]
- 18:07 commit and push the teachers change
- 18:08 retry the gemini prompt with less young focused prompt or remove parts of the prompt to find out what is making gemini hickup
- 18:17 Some users noted that "Quest UI is blocking the view. " e.g. on mobile where space is limited, therefore show the next objective badge at the top only for 3 seconds with full opacity of 1 and then let it go to 0.3 opacity for 12 seconds and loop between the 3seconds opacity one and the 0.3 opacity, so the player sees most of the screen most of the time but does not have to miss out on the objective badge on mobile.
- 18:27 do #268
- 19:12 commit and push it
- 19:42 this weak mobile device[Image #2] had a 3 fps for the first 5 seconds of the intro which completely made  him ragequit even though the fps was better later and after the dragon was attacked by the hero, maybe the loading screen ends too early on weak devices and should be extended to load crucial assets that are otherwise loaded midfight for the intro.
- 20:50 disable the obfuscator for all builds
- 21:37 gemini seems to work again try #264 again
- 21:38 do #263
- 21:59 the bot plays a bit too flawlessly and not like a real player would, e.g. a real player would listen to some dialogs and not instantly click on the map tile to replay the same area for example before the map has actually fully loaded.
- 22:08 that trap or whatever the round thing was, stays black after activating, make it looks realistic please[Image #3].
- 22:10 is the player actually really spawned near the smithy if fully clearing the bore mole boss? I just watched a player ending up in the usual bottom edge at the gate entry, did he skip the last stretch or something?
- 22:13 in town the bot should choose to talk to 2 different npcs at random and learn 1-3 skills or buy a weapon.
- 22:15 the bot stands near the smithy for a while but does nothing [Image #4]
- 22:29 change the blue outline on the extraction point[Image #5], to something less procedurally looking or remove the blue circle on the ground at all. The equipment tutorial with the lightbox on the avatar icon is not triggering in undercroft cove and unfortunetly colliding with the first lightstand lighting when the fire teacher is talking and the player is telling to check the equipment, this is bad, such events should only trigger in a non-tutorial, non-event situation to not overlap and look low-effort[Image #6]. There is a hint "be careful of the tread plate" [Image #7] but the player cant know that, remove that hint, the trap is not super deadly, its supposed to surprise the player not spoiler him on whats going to happen.
- 22:30 is the bag/inventory lesson triggering twice? in the undercroft cove and the goblin hollows?
- 22:38 the cart ride in the goblin hollows is a joke, the player could have easily walked that stretch, make it 4x as long and spawn the same bat encounters like in the undercroft cove 2 times while the player drives, the player can take the cart ride back the other way too, make it drive both ways. During the first ride put a small dynamite crate on the tracks, the player is warned shortly before the crate arrives, the game than goes into 50% slow-mo as soon as the dynamite crate appears, so the player has an easier time to jump over the dynamite crate on the tracks with the lore cart. the player should have around 2.5-3 seconds to press the "E" or the "Space" or the button press to dodge that, if the player does not jump over it, the cart crashes and burns down but the player jumps out of the cart 3/4 of the track automatically (and loses 10% total hp for not dodging the dynamite) finished and has to walk the last stretch alone.
- 23:23 do #265
- 23:23 do #266 and show the #265 results in the /3d-lab for now only
- 23:26 use once the best model and once the 2.5 legacy model that allows exports with my credits

## 2026-12-04

- 00:04 how many models would I need to generate to cover the whole game?
- 00:10 if we go the lean way with shared body models, isnt 20k polys per full character too much for the rendering on weak phones and even laptops like cromebooks? I mean in a scene with 20+ character it would lag, no? or how is the performance impact of this models compared to our current approach? give me an rough estimate on the performance impacts
- 00:11 you could also probe with a 20 character scene with 20k polys for reference probe
- 00:30 rerun the 20 character experiment in the lab with e.g. 3.5k triangles, 3k triangles and 2.5k triangles models and 512px textures, maximally compressed, lean body parts reuse for maximum shared parts and maximum texture reuse, merging the bodies in-game once before first render. Like discussed here:" What would make Tripo models viable:                                                
    1. A 3–5k triangle budget per character. Tripo has a Retopologie tool and a low-poly
       Smart-Mesh mode, and that is the only setting that keeps triangles near today.   
    2. 1K or 512px textures, compressed (KTX2/Basis), with shared bodies using one      
       shared texture. That brings ~21 MB down to about 1 MB per model on the GPU, and  
       each GLB to roughly 0.3–0.6 MB.                                                  
    3. Merge the equipped gear into the body when gear changes, so a hero stays at 2    
       draw calls instead of about 14.                                                  
    4. Keep the procedural rigs as a fallback, both for weak devices (our low quality   
       setting) and for characters far from the camera" I retopologized to 3.6k triangles and the model looks good enough and it looks good enough at least for the player male character.
- 00:44 also add, how much MB would the 3.5k models, the 3k models and the 2.5k models with 512px textures and shared body parts add to the full build bundle.
- 01:18 fix "Still in the game: removing a unit's rig never frees its two bone textures. It's a
      small leak per removed unit; want me to fix it"
- 01:25 write the findings of our 3d-lab tests and the lean body parts model into #267, I would like to run a test probe with 5 characters as soon as I have a subscribed tripo3d model. aim for the 3.5k models for good GPU players and 512px textures for now. in the end #267 should run the generation, the export, the testing in the lab and how the 20 character simulation holds up against the procedurally modeled rigs.
- 01:29 I mean for #267, update it please, I meant not 5 characters as stand alone, I meant create bodyparts for 5 characters, so 5 heads, and 1 equipment piece each and all other body parts, so the lean apprach and the merging of the body parts can be tested.
- 01:33 also document the whole experiment in 3d-lab-tripo3d.md so we can easily recreate and continue it
- 01:38 commit the 3d lab, crowd probe and leak fixes
- 02:26 redo #playtest-weakspots after all the fixes and updates, update the report and open it in brave.
- 16:17 do #Event-Analysis
- 16:49 add the step rows and heartbeat to the play stats- do weakspot 1, 2, 3, 4,5,6,7,8,9, 11, 12, (paint the stunned icon with art-desk and other new icons and art). currently Tusker charges the player a bit too early as he sees him from afar and most often charges into the entrance area of the boss room, reduce Tuskers first charge distance by 25%, so the player has time to arrive. Enemies of the boss room should flee very quickly, so the boss and the full location count as won and fullfilled, so the player can exit through the extraction point or the "leave button". Skills with no target should have a short shake animation and a denial sound (pick one from the UI sounds). Auto equip strictly better gear (e.g. dexterity most skilled character goes for dexterity boosting gear) until the player arrives in Whispering Woods, from there on its the players task to equip the right items. MovieIcon only appear on ad-Provider builds, not locally
- 16:49 from taht report file:///C:/Users/konst/Documents/__p/battlecross/reports/playtest-weakspots-report.html
- 18:34 translate everything please. do #270, #271 and #272 and #269
- 19:43 remove these 2 lines, they are redundant and only clutter the screen and need too much to read[Image #1]. "First Clear!" is a completely useless information for a first-time player. make the stats row on the result screen collapsed at the beginning a player that is interested can open it with an accordion like toggle. Dont mention the location name in the result screen as it is not important to the player at all, he knows where he entered and all locations have a distinctive layout and enemy distribution to be able to remember those locations on its own. the teachers that are rescued in the goblin King boss room should not have any side dialogs like in Silverbridge, otherwise they might say things that dont match their new location, those teachers exits at both locations at the same time, therefore (the cage released teachers only appear while the Goblin King is not defeated in the Goblin King location, after that a revisit does not spawn caged teachers.).
- 19:44 do #273 and #276 and #278
- 21:05 ignore #276, its for later, commit all and deploy to poki.
- 21:05 is #277 done?
- 21:34 do #277
- 22:17 move this dead guard with the spear in his back to where the stone puzzle tablet was before [Image #2].
- 22:24 I copied painted images of public/images/ui/mouse-left.webp and public/images/ui/mouse-right.webp, replace the drawn ones in the game, and make the mouse images imitate a mouse click with a short animation, so the player better catches its attention.
- 22:37 the cage camera cutscene in tutorial level just triggered here[Image #3], mid fight with the 2 goblins in the tutorial level after the player is far from the trigger point (the trigger is latest after the player passed the wayfinder crossroads signpost), never trigger cutscenes during a fight or when the player is just about to getting attacked by enemies, this is super bad UX design (better wait for 2 seconds after the fight has ended, queue the cutscene until the player is free of trouble).
- 23:00 the cage pan cutscene in the tutorial level now player directly after killing the 8 goblins with the shield bash (give the player 3 seconds to breathe and process what has happened first please) and Nettle appears also mid-fight with the goblins, better let him appear after the 8 goblins were defeated.
- 23:48 commit it and push
- 23:53 I set VITE_INTRO_ENABLED=false, but the intro is still playing

## 2026-12-05

- 00:04 yes, set it to false in all of them. The aegis knight monolog lines are cut off by the next line, e.g. when the goblin king poster is shown and the group goes to the campfire and the next VO triggers and cuts off the poster VO mid-sentence, this is not very immersive, fix it, all monolog events should queue up, otherwise its really hard to follow.
- 00:26 yes, set it to false in all of them. The aegis knight monolog lines are cut off by the next line, e.g. when the goblin king poster is shown and the group goes to the campfire and the next VO triggers and cuts off the poster VO mid-sentence, this is not very immersive, fix it, all monolog events should queue up, otherwise its really hard to follow. That part is irrelevant too[Image #4], remove that line, it only clutters the result screen. I just talked to mara after undercroft cove, but nothing is telling me to go to the goblin hollows, where is the objective chip and the yellow chevron guidance?[Image #5]. the rotten pillars are useless, the tusker is never hitting them and they are placed at positions where its hard to lure tusker too, so better delete these. I saw 0 gnome camps to release in the Goblin Hollows, this must have been deleted accidentally, also the whole map is a lot smaller now, readd the previous goblin camps with warchief, the gnome overseer and the 2 gnomes spots where on the one 5 gnomes where chained and release after beating the goblin overseer and on the smaller spot it was 2 gnomes to release, those were doing an initial stampede on Tusker when the fight began and an additional when the goblin king got below half health, check how it was implemented before, that was really good already (I just wanted the amount of gnomes to free to be reduced to 6->5 and 3->2 on the packs, so the gnomes are taking less space) and I likes all its other behaviours like running away from the goblin king and helping the player in fights until the player reaches the Goblin King. Keep the cart ride as the last connection to the Goblin King and extend the rest of the Goblin Hollows Map like I said with the gnomes camps and the additional mini-bosses in the maps side-arm pockets, so the player can actually level up by killing everything. The chevron guidance should lead the player to the next goblin mini-boss camp and not directly to the Goblin King, only if all other bosses are killed the yellow chevrons should lead to the Goblin King. Place the first gnome group, the big one near the entrance and the second group in the room before the lore cart ride.
- 00:34 wtf is this cheering goblin animation, the shield is kind behind him, please fix this and animate him like a real humanoid would raise his shield for cheering while they celebrate the goblin kings defeat[Image #6]. That dialog box is insanely big for the few words that are written[Image #7], better use the standard badge like the objective chip that we use at the top of the screen and move the "Attack the bandits" chip out of the players sight to the right of the player characters model, so it does not overlap the incoming bandits or the player while the player is trying to aim on the bandits. The saved trader after the wagon chase is still talking and his VO is still playing when the scene is suddenly cut-off and the player lands in the whispering woods, while the VO is still playing and the character is in a completely other scene, please fix this, no scene change here until either the player clicked away the VO monolog or the VO monolog ended fully spoken.
- 00:39 Brams dialog after exiting the undercroft cove has a different voice in german than the other dialogs of Bram, please analyse the voice or find out which elevenlabs voice was used for the older dialogs with the trade window, the ambient dialogs etc. and revoice the new dialogs with that old voice please, otherwise its too uncomfortably low-effort VO.
- 00:48 the spawn points of these extraction points is absurdly unprecise, please calculate their positions based on a smaller circle around the location bosses dying positions, it should just not spawn below the player so the player accidentally walks into them [Image #8]. I think I found the treasure chest for the first time, and I think it dropped an epic item, but I didnt get anything in my inventory[Image #9].
- 00:50 the spawn points of these extraction points is absurdly unprecise, please calculate their positions based on a smaller circle around the location bosses dying positions, it should just not spawn below the player so the player accidentally walks into them [Image #8]. I think I found the treasure chest for the first time, and I think it dropped an epic item, but I didnt get anything in my inventory[Image #9], ahhh [Image #10] it was added after leaving from the area, but that does not make sense, why do I have to wait till the result screen to find items in my inventory? Please fix that, I want to equip items directly when I find them, especially if they have a more rarer level than the ones I equipped.
- 01:23 commit it and push and deploy to poki
- 01:26 the english ones were all chatterbox before, so keep them all chatterbox even the new ones, same for french I guess(I have not listened to the french chatterbox lines and dont know if the quality is good, are there french voices with correct french pronounciation? if so, then redo all the french voice-overs with french voices, so they talk correctly.)
- 01:29 dont do french in elevenlabs, its too expensive
- 01:30 I asked if chatterbox has french voices?
- 01:31 yes, design French reference clips with Elevenlabs french voices
- 01:38 shorten the french refrence clips, I think 10 refrence voices are enough
- 01:38 and do 10 refrence voices for spanish too
- 01:51 open a page where I can listen to the 10 voices
- 01:57 they sound good, continue
- 13:00 commit it as two commits and push
- 13:02 retry the 5 lines that kept their old take. do #Event-Analysis
- 14:54 Allow the player to learn the skills from the 3 skill card directly without having to go to a teacher to learn a skill (directly show a "learn (cost in coins)" button, the player should have enough coins to buy all of them, this should fullfill the aegis knights condition to trigger the goblin king poster VO and a change in the objective chip goal), remove the walk up to the teachers, player can still walk up to the teachers manually after closing the Modal and learn more skills from the teachers. Change order of the room with the first target dummy with a chest and the woulded caravan guard with the 8 goblin ambush room in the tutorial level, so that the player has the power moment with the shield bash and a first reward in the first 10 seconds (don't forget to update the guidance system correctly with the new flow and the objective chip and the left objective description), then in the second room with the target dummy, the player is first lead to the chest (containing the +6 weapon, the guidance chevrons lead the player there and the click/tap animation plays to incentivise the opening), then to the target dummy(needs to be taken down for the guidance to continue, can be skipped if the player moved on to the trapdoor, north of the target dummy, the half-dead with the "Raiders... north..." monolog is sitting on the side and always triggers when the player passes through the corridor to the trapdoor room) and then led to the trapdoor in the next room (when the player enters the trapdoor room in the tutorial level now the cage pan camera cutscene comes and previews that there is someone to save, after that the player stands a few meters away from the trapdoor), after the raiders are dead, Nettle comes in from the top edge(if the player is fighting at the movable cart, Nettle arrives from the bottom edge, as the cart would be blocking him from the top edge) of the screen and directly walks up to the player to offer the Shadowstep learn. after the aegis knight had his goblin King Poster VO, the guidance system leads the player to the extraction light (and the chip updates). Dont remove the wolves yet, I think it would be cooler to make the wolves that decimated by the dragons attack, e.g. when the player gets close to the wolves and they are just about to jump onto the player, the dragon sweeps by (flying over like in the void dragon fight) in a 3-4 second cutscene and kills 3 older wolves, so only the 2 old wolves and the 2 young wolves stay that were there before (this should make less people leave here due to "One more useless fight"-moment). Remove the "go to Colloseum option" from the post Goblin King Modal. In the first visit of the Sunford town, within 5 seconds after arriving, Mara walks up to the player and directly plays her dialog with the Goblin King needing to be defeated, after that dialog instead of returning to the normal dialog system, a Modal opens (option 1 on a standard green button: "Defeat the Goblin King", option 2 in standard blue button: "Stay in Town"). Do "The cage opens straight from the Chief's drop: no separate key pick-up walk.". Remove the silver key infront of the pallisade and let the pallisade gate open directly after killing all enemies in front of the pallisade instead of having to collect the silver key (remove the silver key drop too). do "Something is always moving in the sky" from file:///C:/Users/konst/Documents/__p/battlecross/reports/event-analysis-report-2.html. let the game not load the tutorials levels full mesh at once on cold load of a first-time player, everything from the wolves and the pre pallisade enemies and the bandit chief camp can be loading lazily in the background while the player is in the game, that should lower the first-time load of the tutorial level (but the background load should ne create fps spikes during the gameplay, dont forget to merge the level for less draw calls once it is fully loaded in the background). Do "Worth adding before the next test (cheap rows):
  step intro:pick-shown: the pick window on screen, so leaving at the pick can be told from returning players.
  step sunford:arrive and sunford:gate: the town's own funnel.
  step plains:12-out: the way out taken, on the numbered chain.
  player new / player returning: one row per session, to size the non-test traffic." and update the analytics game events to the new updated tutorial level design
- 16:38 the dragon looks shitty and moves abruptly while flying, better show only the shadow silhouette and make the dragon fly slowly but smoothly[Image #11]. Why does the dragon follow the player the whole time, this is stupid and distracting, remove his and only make the silhoute visible when he comes by to set something ablaze[Image #12]. Nettle appears out of nowhere and the player does not see him walking up to him before the skill learn card appears. the eagis knight says the first lecture is free in his VO, but the all three lectures cost 62 gold, make the very first buy cost 0 in the 3 skill learn card[Image #13]. there should be yellow chevrons leading to the extraction light here[Image #14], the chip says to leave the area already. change "Verlasse das Gebiet und begleite die Lehrmeister in die Stadt" to "Begleite die Lehrmeister in die Stadt". Show this "L" keyboard key inside the button at "[L] Verlassen"[Image #15]

## 2026-12-07

- 16:09 yes shorten all locales. The light in the opening sequence of the undercroft cove is normal (fully lit during the mole jumping into the ground and disappearing, then the light weirdly turns off and only the lightcone on the player is visible, fix it by showing a big light cone in the area where the players fell down as there is a hole in the earth right now letting in sunlight, so after leaving the lightcone the player behaves like now with the small lightcone showing the reduced length of sight[Image #16]),then commit and push and deploy to Poki.
- 16:41 right when the player killed the 3 bandits from the trapdoor spawn, spawn 1 aduld wolf and 1 young wolf that pounce at the player from the left and right side of the forest (they spawn in the trees and without collision pounce through the trees and boulders), this should give a small scare moment to the player and surprise him.
- 23:09 do #Event-Analysis. I seems the changes we made are not enough to make people stay, actually a lot of players seem to drop right after the 8 goblin instant kill with the shield bash or during the lightbox time freeze.

## 2026-12-08

- 17:18 do "A softer first attempt at the Warchief and Tusker", "Mara's call comes with a gift", player gets a +4 dex ring automatically equipped and a shield/book with +3-4 dex automatically equipped (existing item that has dex on it) as a gift for going straight to the Goblin Hollows on Maras Call. Don't do "B. After the Chief: the card is the exit"! Do C. "The 40 seconds after the slam: no empty stretch". Do Nettle's card is opened by 261 and taken by 204: 57 close it without the skill. "Make it one tap ("Take Shadowstep"), with no shop around it.". Instead of making the cage pan mid game, start the game with the camera on the caged teachers and their help cry, then pan to the players starting location after 3 seconds.
- 18:24 yes
- 18:47 continue and deploy to Poki

## 2026-12-10

- 12:32 do #Event-Analysis.
- 12:56 never remove the hero pick, if a players leaves without a pick, its not due to the hero pick. ban Action D from ever appearing again. Implement C and E from file:///C:/Users/konst/Documents/__p/battlecross/reports/event-analysis-report-4.html
- 18:52 why is this objective not saying what to do in the undercroft cove.

## 2026-12-12

- 15:37 clearly your last changes to improve the gameplay and tutorial scene is not working and the players are not staying longer in game, but moreover less players are inclined to stay more than 3 minutes[Image #1]. Lets revert some of the level changed we did, remove the dragon silouette attacking trees, but the dragon flying over the level stays. revert the first 3 rooms of the tutorial level to how they have been in version 0.13.2: First the small starting room with the dead soldier, the "Raiders... north..." soldier falling dead after the monolog and the training dummy and the treasure chest in the first room, but place the trainingsdummy first, and the treasure chest a bit northwest of the trainingsdummy, so there is kind of a walking path between them and an environmental guidance system. North of the first treasure chest comes the half-dead caravan guard. ( as  a new component lets spawn a dog that follows the players coming from the top edge as soon as the player passed the half-dead caravan soldier and triggers the "Raiders... north..." monolog, the player says: "Where do you come from?" when the dog is in close proximity of the player, but those monologs are always queued with other monologs in the world and camera events. When the player has met the dog and said his monolog, the player goes through a small corridor north, 2 seconds later the cage pan occurs with the help cries and the players monolog "Is there somebody screaming for help?", then the player enters the second room with the 2 goblins that were there before around the puzzle tableau, but move the goblins a bit more south, so they see the player earlier in the room). the player then enters the second room with the mining ore node, the puzzle tableau and the puzzle on the right side(even though almost nobody solves the puzzle, it was a good environmental design.), Nettle spawns in the corridor area between the second and the trapdoor room and only starts walkings towards the player when the 2 goblins from room 2 are dead or the player walks towards him. The tutorial level should have the previous extended rooms with connection corridors so that the player has time to comprehend the movement and what is happening in each room and generate some playtime while exploring those rooms. The 8 goblin ambush with its lightbox of using a shield bash is removed. If I forgot to mention any other features changes in the tutorial level, ask me first please. The wolf ambush after the 3 trapdoor raiders is still happening a bit north of the trapdoor(the player now does not forcibly dodges forwards when in the dodge lightbox, but backwards, so that he is facing the enemies below the trapdoor now and has to move around the disabled trapdoor afterwards, make the right wagon/cart get destroyed too in the raiders reveal and give the raiders a performance optimized smoke cloud reveal, the player should get to level 1 after killing 2 of the 3 raiders, make the xp distribution accordingly). place an archer bandit behind the movable cart, so the player is more intrigued to walk up to the movable cart. the dragon silouette still kills the 3 wolfs with his dragon fire in the wolf family room, put a golden chest with a common mage hat in that room as an intermediate reward for the player. After the player has defeated the first boss, he should be level 3 upon defeating the whole boss crew like the 2 goblins and the boss (if he killed all enemies along the way in the tutorial level). Add a mini-boss that can take 6 attacks from the player and looks like a goblin shaman and attacks with fireballs and summons two gnomes as support that attack in melee (can be killed with 1 strike) in a new area right after Nettle and before the Trapdoor area, so the player has a small battle escalation. the Shaman mini-boss does not just stand around, but is hiding in the high grass (used before for the 8 goblin ambush) that looks unsuspecious on the look when the player enters the area, but as soon as the player gets too close or too close to exiting the area north, the goblin shaman jumps out of the grass visibly and starts the mini-boss fight. In order for the player not being able to run away north or south, the entrances are blocked with some thorny bushes that vanish after the shamans defeat.
- 16:14 all defaults, no idle walk, remove all the earth dig ups in the tutorial level too, the player cant read them as mole-boss related anyways. keep the shadow gliding over at the 0:08 and add another one after the 3 trapdoor raiders appear, the dog leaves as soon as the player enters the palisade and then goes to the caged teachers to show that the player has to open it. sorry, change the mage hat reward to a uncommon(green item, auto-equip it in the tutorial level upon acquiring it) mage hat. Also add an exit gate for each level at the north border of the boss room, so the player does not have to use the light node or the leave button, but can naturally walk out of the level(this applies to every fighting location, towns already have town gate, make the level gates appropriate to the level map location, e.g. in the sunken temple the exit gate is a stone arc. in the tutorial level is a path between 2 bigger trees, in the tutorial level the player is asked like with the light node if he really wants to leave, but only if he has not freed the caged teachers or not learnt the free skill from the teachers, otherwise he can leave without an ask dialog) go ahead
- 17:23 continue
- 18:05 the archer behind the movable cart should attack the player from afar as soon as the player gets into the sight range of movable cart, otherwise its just one more enemy behind the movable cart area.
- 19:33 paint the new icon for the uncommon mage hat. No the stray dog stays in the tutorial level. it goes to the campfire with the teachers and sits there until the player leaves the area.
- 22:35 the player runs in place after the cage camera pan, the player should stop still before the camera pan starts, otherwise it looks like a bug. this quick learn modal[Image #2] is completely differently styled than the other modals in the game, reuse the FModal with its decorations and the FButton design, by using the right component for a coherent design. that dragon breath fire looks aweful, improve the initial dragon breath fire to look like a real fire particle effect and let the fire go out after 5 seconds of burning the wolves while becoming smaller and smaller of the stretch of 5 seconds[Image #3]. The player can easily clip into the donkey cart[Image #4] and the donkey itself[Image #5], give it a proper collision box. the player 3d model of the new uncommon hat is a fedora and not a pointy mage hat like on the item icon image[Image #6], fix that, probably need to add a new 3d model for the mage hat, make it look as cute as Vivis mage hat in Final Fantasy 9, but colored according to tier and item design. the exit gate is not present in the tutorial level, but blocked by the level border bushes, clear that area of bushes and other trees a bit so it looks like a real passage out of the level. if the player does not click the jump button on the frozen cart ride, the game continues after 3 seconds and crashes the obstacle thats it supposed to jump over (this is fine as the crash is pretty much never leathal). That trap[Image #7] is too obvious and only proceduarally painted, which makes it stand out a lot, and also the trap should be not visible before the player steps onto it and the trap should be right below the golden treasure chest in the undercroft cove[Image #8], so that the player runs into it accidentally (but has enough time to dodge out of it, ok as its not very leathal). the player clips into the environmental prop here[Image #9] in the undercroft cove, give it collision. Exchange the soulwarden teacher from the tutorial level with the silverbridge beast caller teacher, that also changes the first skill thought by the 3 skill quick learn card (now the no wish-light spell, but probably the call wolf), that should also connect the game better with the beastcaller foreign hero from the intro.
- 23:57 keep the soul warden teacher in sunford too. She stays near her previous location. the undercroft cove also had the soulwarden dialog line commenting the scriblings on the ground, might have to change to the beast call master, or just make the new rescued beast call master a woman and reuse all of the soul wardens VOs from the tutorial level and the undercroft cove. fix up the other fight location exit gates by removing map border decorations like adit, stones etc, so the exits look like real pathways out of the level and not dead-ends with a gate opening.

## 2026-12-13

- 03:25 continue
- 04:05 commit this and deploy to poki
- 04:16 these flowers are not perceived as pickupable[Image #10] by 95% of players, give the all flowers in the tutorial level and the sunford plains a special glow vfx that attracts players and makes them pickup flower (after picking up the first flower every the player plays a Monolog VO, queued in VO queue: "I could make potions from it, if I find a teacher!"). this initial bore-mole scene in the undercroft cove is fully lit with light[Image #11], and shortly afterwards the light suddenly vanishes and only the vision cone of the group is highlighted and the rest is dark[Image #12], this is bad and incosistent, better keep the area where the bore-mole is jumping into also lit together with the players landing area, so the light does not switch almost instantly and stays consistently dark with a stronger light at the fall down area as there is a hole in the ceiling now letting light in, that should be enough light to see the bore-mole diving in front of the players group.
- 04:18 [Image #13] this new beastcaller teacher dialogs seem not to be voiced[Image #14]. Check all dialog and monolog VOs and finish the outstanding VOs, use the Elevenlabs API where needed (like the german VOs), didnt you say you voiced all new beastmaster VOs? if you dont have Elevenlabs access to execute the voice-overs prompt me to give you access
- 04:54 commit this and deploy to poki
- 22:04 do #Event-Analysis, engaged players rose to up to 43%, but the playtime still not reach 8+ minutes. I need ultra-high quality, minimal peak interest additions to the tutorial level to achieve a higher median, since people who reach the goblin hollows tend to play longer than 10 minutes. how do you evaluate #279 in that regards, could we do something like in #279 and make it a high attention grabbing game element? The goal is to hook players even if they are not fully adventure and rpg enthusiasts.
- 23:43 put another dead caravan guard on the north side of the 2 goblin fight room with the puzzle tableau, shorty before entering the corridor to the next rooms, place a dead guard on the path, so the player can see it when he fights the goblins (the dead guard lies face up and has a sword sticking in his belly and a broken shield lies beside him. when the goblins die, the dead caravan guards swords falls over to the ground with a sound effects, hopefully taking the players attention, the falling sword also bounces a bit off the ground like a sword would bounce off the ground and the half-dead guard makes a few realistic limb movements of a dying guard for 1.5 seconds, than he gets stiff). Make the Goblin Hollows easier to win, the player is struggling and loosing too much hp in general, disable all balancing features that make enemies harder and actually make the enemies deal 30% damage, so the player survives longer, this effect can last for 3 minutes or until the player has left the location(only goblin hollows). I think the biggest issue why the players are loosing is Goblin Hollows is cause they didnt pick up all skills from the teachers to fill all slots, so add a windrunner teacher from silverbridge in the starting area of Goblin Hollows, right after the Weapony trader and make the entrance hall a bit bigger, so the player can walk past both npcs and then enter the goblin hollows map pocket based layout. do A with the dodge roll, B and C and F (move the puzzle and ore to the wolfs den area where the 3 wolfs die, make that part a bit bigger therefore). I also feel like the players are a bit bored of going north all the time in the tutorial level. Can we maybe make the tutorial level layout a bit more entangled, so the player can partially see the other rooms to come and getting some interest peaks, since right now the player only sees the current room and if he walks to the edges of the world, can cant move further and sees nothing interesting (do a very careful redesign of the tutorial level layout to make this a fun exploring experience and keeping the general ideas, environmental storytelling and scripted actions in place, dont remove features and props(like e.g. the grain sacks and the surviving mule and his cart or the dead caravan guard) outside what was stated above.).

## 2026-12-14

- 02:43 continue
- 04:10 re-bake the map and the soft minutes in outstanding decisions says enemies do 30% damage for 3 minute, but I meant that if the player takes more than 30% below total health in the goblin hollows, the player should get the soft minutes with all enemies dealing 30% less (instead of 30% from the previous total aka. 70% damage less, the goblin hollows should not become a cakewalk, as that would make the game boring) commit this.
- 04:11 deploy to poki when done with all
- 04:45 why is the card not showing the goblin king portrait here[Image #15] instead of the question mark? the shields of the goblins are clipping into the goblin head when fully raised during the celebration ceremony[Image #16], goblins facing the camera are holding the shield off on the left side, check that cutscene for animation consistency with chrome mcp
- 04:48 deploy to poki when done
- 21:04 in the tutorial level during the trapdoor freeze the text says "Stun the Attack with the shield slam", that does not read well, maybe change to "Stun the attacker with shield slam"
- 21:17 it does not make any sense when the Aegis Knight says, "We can't leave without the lantern bearer at the entry of the Undercroft Cove", because the player has not met anyone like that, instead the aegis knight should say: "A sinkhole! I guess we have to find a way out of here somehow, lets move!" and record in all languages for the VOs. The player is confused over the help screams across the whole map in the tutorial level, better have the screams timed (beside the initial help screams) to only once after the player has crossed the bridge and taken out the 2 archers and another time when the player enters the room with the closed palisade (here the player is very close and the help screams are in scream range). Revoice and rewrite the "Fight me, Nightmare!" Monolog to "Fight me, Chimera!"(of cause like always in all languages with the correct voices and german with Elevenlabs).
- 21:43 the lightstand was ignited with a visible flame vfx, but there is not more light around the lightstand [Image #17], fix that as lit fire should create a light cicle around the lightstand when the player is underground and there is no other lightsource. when the player enters the cart track area suddenly everything is lit and the player has full vision, this is super weird and make the game look broken as there clearly is no light sources in that area, not even light stands, so please remove the sudden full lighted area for the whole Undercroft cove area, but instead increase the players vision cirlce by another 30%, so the player can see most of the stuff, yet still has the I am underground feeling. why do these cart design[Image #18] have only a diamond as the ground layer of the cart box? this also is true for all other wagon and cart models, fix that, make it look more like a real cart/lore/wagon would be designed with a solid ground and planks on each side from keeping goods inside the cart/wagon/lore cart. The player can clip into the barrels[Image #19](why dont they have collision) on the track in case he decides not to ride the cart. if the player manually walks to the 3 chests without taking the cart, the objective is never updated and [Image #20] seems broken, entering the next area should update the quest objective badge. Why is the quest objective badge not the same as in the tutorial level[Image #21][Image #24], update all occasions where an quest objective badge is used and display it the way its displayed in the tutorial level to that the game feels very consistent and not a mix of different UI styles (this also applies for the Hollow Siege event and the wagon chase event, dont forget to make the text-to-background contrast well, so the text is easily readable and where it applies use fitting icons that we already have, e.g. opening the 3 chests could be accompanied by a chest icon or when the player has to defeat the goblin king, show the goblin king portrait in the objective badge, make the objective badge consistent please.). The chest opening is happening very quick and the reward text like "1 potion" or "+283" is gone very fast, maybe show that text label on a small badge (games art-style with high contrast for 2.5x the current time so the player can better read it, if it applies show an icon of what is gained like "+283 CoinIcon" and "1 Potion HealthPotionIcon", fix this for all chest openings.), also make the chest opening a bit more special and intentional and more rewarding to watch, right now its a very quick, very hard to read click event (use a dramatic reward sound if the item gained stronger or better than usual, e.g. an uncommon item in an usually common-item-location like the sunford plains or the tutorial level). One playtester said: "add a bit more diversity to the area borders and environmental props design like e.g.[Image #22] here, maybe add some moss on some of the boulders and stones and add different mushroom models with different colors and different compositions, so that the environments does look less like a build up of 3-4 assets but more like 10-15. why does the player clip into the cart model[Image #23]? continue the previous tasks first, I interrupted them at accident.
- 22:08 on the first cart ride in the undercroft cove zoom the camera out during the ride, so the player actually has a chance at dodging the barrels on the track by out-manuvaring them and move the barrels closer to the cross-tracks, so the player seems them earlier and the track change is actually rewarding the caring player who choses to dodge the barrels on the track, also the aegis knight should shout: "Barrel ahead!" when there is a barrel on that track your currently driving on (so that the player knows he has to switch to another track even if he doesnt see the barrel yet from the camera, also move the camera so that only the player is visible on the bottom edge and more of the camera viewport can look ahead what comes on the tracks). the damage numbers also disappear very fast, e.g. a red "-1" flies off within ~0.5 seconds, please increase the time this numbers need for the transition before disapparing by 80%. the bosses attack previewer is not matching the final attack execution most of the time, the should be 0.25 seconds before the attack move triggering where the attack previewer stops moving and the attack landing there than instead of constantly moving with the player, so the player has outplay possibilities if he moves around a lot or uses dodge skill, currently its hard to out move some attacks(e.g. the bore mole shows its going to attack at some point, but when the stalagtite attack actually executes, it appears perfectly around the player, even though the player moved around and tried not to get caught, he can only dodge it with a 100% perfectly times dodge which is not very satifying and very frustrating to play againts, check all other bosses too and verify with chrome mcp, the white arrows the bore-mole shoots e.g. are not staying in the red attack previewer cone, update the red cone until e.g. 0.5 seconds before the attack release). The Bore mole sound effects are a bit too loud, better tune them down by 25%, especially as the sound is a screwing bore head sound and is not very pleasant in the first place. During the Goblin siege the ram is always facing north even when the player moves the ram northwest or north-east, this doesnt look right from a realism perspective, it feels to the player as if the wheels are pushed through the ground instead of using its roll behaviour in push direction, please fix it, make the siege ram roll and face int the players move direction or simple move the starting location of the siege rams further horizontally, so the ramd does not have to be moves sideways and move the palisade tower a bit more inwards towards the gate, so the rams dont have to bridge so much horizontal space. continue the last tasks where the Api error broke the connection mid-response
- 23:58 the game is showing the players to click on the enemy with the mouse[Image #25], but actually the player auto-attacks, so this isnt correct and miss-leading most players. the boss should also turn his body towards the position it wants to shoot or activate a skill to, as otherwise the boss turns right on activation, making unrealistic teleport and not giving the player a chance to react. now during the lore ride in the Undercroft Cove the player does not see the lore cart and the player anymore and does not exactly know when to jump, also hide all unneccessary UI elements like skills or the dodge button or the mana potion button or the Help button and the SettingsButton, so they dont obstruct the viewport. [Image #26][Image #27] [Image #28] [Image #29][Image #30] this is still not in the usual objective badge design. the bore moles cage attack indicator should be a square with the inside cut out as an indicator that its a wall attack and not a damaging attack to the inside of the quare(right now it displays as a circle with is a wrong indicator design anyways.). Instead of the scene automatically changing after the two towers where destroyed in the Goblin Hollows Siege, make the player character automatically move towards the Cave entrance and enter Goblin Hollows when the player character touches the entrance of the cave (transition the game here with a black screen saying: "Ready to defeat the Goblin King?" and showing the Goblin King poster again right of the text like in other transition screens). The character seems to be hidden behind the stat change overlay[Image #31], at least on desktop I saw it, check other viewports especially tablet and phone with both orientations with chrome mcp to verify the 3d character is visible in the equipment screen and reflects the equipped items. some people simply dont understand that the game is about using skills, i just watched a player not using 1/first shield bash skill until minute 20. let's give the player a hint by applying a 3 seconds bounce if the player never activated a skill slot yet, so e.g. if the player never activate the fireball in slot 2 even after learning it, after 2 minutes in a fight location and enemies nearby the active slot 2 button starts bouncing until the player activates is by clicking or hitting 2 on the keyboard. If the player clicks on an active skill or presses its keyboard key with no enemy in range, the button just plays the deny sound and wiggles a bit, but that does not explain why nothing happens, also show a small text label flying to the top right side (like damage numbers) and saying: "No enemies nearby!". In the inventory the flowers have no painted icon[Image #32], paint with art-desk if needed, maybe the version I screenshoted this from is too old, but check anyways, probably the same for ore, ore probably also has no inventory icons. After beating the Goblin King the player is presented the chance to go to the wispering woods by simply clicking the button, but the player does not understand why he should go to the wispering woods next, so show explain it with text above the button, e.g. "Mara will probably send me to the Whispering Woods next". Also add another option with the main focus on "Return to Mara in Sunford" as Mara gave us the Goblin King quest and fast teleported us there, returning to her and getting the Whispering woods objective would be great, if the player clicks that he lands near Maras usual spot and Mara walks up to the player and triggers her Greatfulness dialog and afterwards continues with the wispering woods/next objective dialogs, so the player has a direct next goal to follow (she then at the end offers the player to go to the wispering woods with a button key and no item rewards this time, keep the usual Battlecross UI design in mind using F-Components, dont invent new modals or buttons).

## 2026-12-15

- 02:32 continue and finish the interrupted tasks and still open things.
- 04:50 the game is showing the players to click on the enemy with the mouse[Image #25], but actually the player auto-attacks, so this isnt correct and miss-leading most players. the boss should also turn his body towards the position it wants to shoot or activate a skill to, as otherwise the boss turns right on activation, making unrealistic teleport and not giving the player a chance to react. now during the lore ride in the Undercroft Cove the player does not see the lore cart and the player anymore and does not exactly know when to jump, also hide all unneccessary UI elements like skills or the dodge button or the mana potion button or the Help button and the SettingsButton, so they dont obstruct the viewport. [Image #26][Image #27] [Image #28] [Image #29][Image #30] this is still not in the usual objective badge design. the bore moles cage attack indicator should be a square with the inside cut out as an indicator that its a wall attack and not a damaging attack to the inside of the quare(right now it displays as a circle with is a wrong indicator design anyways.). Instead of the scene automatically changing after the two towers where destroyed in the Goblin Hollows Siege, make the player character automatically move towards the Cave entrance and enter Goblin Hollows when the player character touches the entrance of the cave (transition the game here with a black screen saying: "Ready to defeat the Goblin King?" and showing the Goblin King poster again right of the text like in other transition screens). The character seems to be hidden behind the stat change overlay[Image #31], at least on desktop I saw it, check other viewports especially tablet and phone with both orientations with chrome mcp to verify the 3d character is visible in the equipment screen and reflects the equipped items. some people simply dont understand that the game is about using skills, i just watched a player not using 1/first shield bash skill until minute 20. let's give the player a hint by applying a 3 seconds bounce if the player never activated a skill slot yet, so e.g. if the player never activate the fireball in slot 2 even after learning it, after 2 minutes in a fight location and enemies nearby the active slot 2 button starts bouncing until the player activates is by clicking or hitting 2 on the keyboard. If the player clicks on an active skill or presses its keyboard key with no enemy in range, the button just plays the deny sound and wiggles a bit, but that does not explain why nothing happens, also show a small text label flying to the top right side (like damage numbers) and saying: "No enemies nearby!". In the inventory the flowers have no painted icon[Image #32], paint with art-desk if needed, maybe the version I screenshoted this from is too old, but check anyways, probably the same for ore, ore probably also has no inventory icons. After beating the Goblin King the player is presented the chance to go to the wispering woods by simply clicking the button, but the player does not understand why he should go to the wispering woods next, so show explain it with text above the button, e.g. "Mara will probably send me to the Whispering Woods next". Also add another option with the main focus on "Return to Mara in Sunford" as Mara gave us the Goblin King quest and fast teleported us there, returning to her and getting the Whispering woods objective would be great, if the player clicks that he lands near Maras usual spot and Mara walks up to the player and triggers her Greatfulness dialog and afterwards continues with the wispering woods/next objective dialogs, so the player has a direct next goal to follow (she then at the end offers the player to go to the wispering woods with a button key and no item rewards this time, keep the usual Battlecross UI design in mind using F-Components, dont invent new modals or buttons).
- 05:02 the game is showing the players to click on the enemy with the mouse[Image #25], but actually the player auto-attacks, so this isnt correct and miss-leading most players. the boss should also turn his body towards the position it wants to shoot or activate a skill to, as otherwise the boss turns right on activation, making unrealistic teleport and not giving the player a chance to react. now during the lore ride in the Undercroft Cove the player does not see the lore cart and the player anymore and does not exactly know when to jump, also hide all unneccessary UI elements like skills or the dodge button or the mana potion button or the Help button and the SettingsButton, so they dont obstruct the viewport. [Image #26][Image #27] [Image #28] [Image #29][Image #30] this is still not in the usual objective badge design. the bore moles cage attack indicator should be a square with the inside cut out as an indicator that its a wall attack and not a damaging attack to the inside of the quare(right now it displays as a circle with is a wrong indicator design anyways.). Instead of the scene automatically changing after the two towers where destroyed in the Goblin Hollows Siege, make the player character automatically move towards the Cave entrance and enter Goblin Hollows when the player character touches the entrance of the cave (transition the game here with a black screen saying: "Ready to defeat the Goblin King?" and showing the Goblin King poster again right of the text like in other transition screens). The character seems to be hidden behind the stat change overlay[Image #31], at least on desktop I saw it, check other viewports especially tablet and phone with both orientations with chrome mcp to verify the 3d character is visible in the equipment screen and reflects the equipped items. some people simply dont understand that the game is about using skills, i just watched a player not using 1/first shield bash skill until minute 20. let's give the player a hint by applying a 3 seconds bounce if the player never activated a skill slot yet, so e.g. if the player never activate the fireball in slot 2 even after learning it, after 2 minutes in a fight location and enemies nearby the active slot 2 button starts bouncing until the player activates is by clicking or hitting 2 on the keyboard. If the player clicks on an active skill or presses its keyboard key with no enemy in range, the button just plays the deny sound and wiggles a bit, but that does not explain why nothing happens, also show a small text label flying to the top right side (like damage numbers) and saying: "No enemies nearby!". In the inventory the flowers have no painted icon[Image #32], paint with art-desk if needed, maybe the version I screenshoted this from is too old, but check anyways, probably the same for ore, ore probably also has no inventory icons. After beating the Goblin King the player is presented the chance to go to the wispering woods by simply clicking the button, but the player does not understand why he should go to the wispering woods next, so show explain it with text above the button, e.g. "Mara will probably send me to the Whispering Woods next". Also add another option with the main focus on "Return to Mara in Sunford" as Mara gave us the Goblin King quest and fast teleported us there, returning to her and getting the Whispering woods objective would be great, if the player clicks that he lands near Maras usual spot and Mara walks up to the player and triggers her Greatfulness dialog and afterwards continues with the wispering woods/next objective dialogs, so the player has a direct next goal to follow (she then at the end offers the player to go to the wispering woods with a button key and no item rewards this time, keep the usual Battlecross UI design in mind using F-Components, dont invent new modals or buttons).
- 05:59 /btw whats is the estimated time left?
- 06:35 skip the sharpness probe this times
- 06:36 /btw whats is the estimated time left?
- 06:40 /btw can you run the unit tests on the gpu to speed them up?
- 07:05 /btw whats is the estimated time left?
- 07:07 write down the untested tests to outstanding-tests.md, i will run them again after a pc restart with full cpu capacity.
- 07:07 and stop the units tests for now
- 07:28 finish the outstanding tests from outstanding-tests.md and the attacheds tasks and open the report then
- 14:02 do #284, #281 and #282 and #287
- 15:10 yes, the ore icons should differ in shape.
- 15:11 repaint the champion frame.
- 15:11 do #285.
- 15:16 /btw whats is the estimated time left?
- 17:23 keep the 2 choices as the player had no chance to skill charisma yet. 750 gold seems like a fair price. the  sunford teachers dont come back to Sunford (since the starting Sunford teachers are redundantly available in Silverbridge), but the beast caller comes back to Silverbridge and has a quest to unlock his skills for the bad path, since the teacher doesn't trust the player anymore that easily. The eagis knight is also sold with the other teachers on the evil choice as his class is also redundantly available in Silverbridge. If the player chooses the bad path and not release the teachers from the cage another teacher appear which usually only comes late in the game, the blood mage teacher with the blood resource for fighting, he appears in the exit gate area and walks down to the player offering the player his first skill for free like the other teachers card (Nettles quick teach modal). Update the #286 task and execute #286 now
- 18:51 continue
- 18:53 the gemini usage resets at 19:47 and every 5 hours after that, you can check the usage limits here https://gemini.google.com/usage
- 20:16 do #289
- 20:42 write a memory for this project to always stick to existing UI elements are reference for adding new UI, e.g. reusing FModal and FButton styles or the badge designs of e.g. the objective badge, so the AI does not invent custom UI elements that look different to the rest of the game.
- 20:47 do "The camp's cards show where each school leads" from file:///C:/Users/konst/Documents/__p/battlecross/reports/[left out] and write the feature "The skills window opens on the whole sky" into #290 for later implementation and write "Skill glyphs: what a skill does to a foe, as a small icon, everywhere" into #291 on the roadmap.md
- 21:11 the goblin shaman mini-boss in the tutorial level is a bit too weak, let him have ~25% more hp.
- 21:13 this badge has a low contrast text and looking weird[Image #33].
- 21:50 show a golden treasure chest behind the intro dragon (northwest or north of it), so the player is seeing that there is loot to be found in the game and place some environmental props behind the dragon (north of it) like some a broken down wagon and some supply crates and some arrows sticking in the crates and the broken wagon and place a campfire with a triangle tent below (south) the players spawn position in the intro cutscene (indicating the player was resting before the attack).
- 21:54 I just saw 3 poki players quitting the game on the cage camera pan to the caged teachers, please postpone this camera pan to after the player has killed the raiders after the trapdoor snapped.
- 21:55 PowerVR Rogue GE8320 seems to be indicating a weak GPU/device too.
- 21:57 make the treasure map item glow the same as the flowers in the tutorial level.
- 22:26 when the 3 wolfes are burned by the dragon fire, play a dying wolf sound as a response to that attack. As soon as the player reaches the bridge or killed the 2 first goblins, the stray dog runs ahead a bit and waits for the player to follow, that way the dog leads the way and acts as a guidance system too, the dog always stays in the viewport of the player though and moves up to the moveable cart(as the path is blocked until the player arrives there), then after opening the dog leads the player to the palisade. why is the player having some brownish outlines in his hair (seen in tutorial level, disappears during the undercroft cove cutscenes), is it some misplaced headwear[Image #35]? In the tutorial level: instead of writing "Leave" write "Accompany teachers" (if good decision was made) and "To Town" if bad decision made (fully translated). Some players get bored event after leaving the first area with the training dummy and nothing on the way, so lets give them a stray rat to fight (killable in 2 hits) right in between the 2 goblins and the training dummy, but a bit closer to the first chest, so the player definetly sees it. put a campfire south-east of the spawn location of the player and a tent south of the players spawn location indicating the beastcaller left him at a camp with heat for recovery after the dragon knockout. it seems some players confuse the stray dog for a wolf in the first area of the tutorial level, make the stray dog have the same model as the dog in Sunford. Many players are confused by the fact that they cant attack an enemy by clicking / tapping onto an enemy, lets allow that, clicking and enemy should stop move the player caharcter up to the enemies and start attacking the enemy, but the click area is not too big, so moving away from it with a drag move still still works. the first river in the tutorial level is quite boring and also insanely perfectly layed out[Image #36], give it some character with a bit of land giving into the river etc,so it looks more like a real river, also let there float a small boat over it down to the bridge and collapses there when it hits the bridge (player may observe it, the player can collect some 14 coins and 1 health potion from the wreck and supplies that then appear on the right side of the first bridge in the tutorial level). Add a skill book model that can be picked up like a treasure map (same golden glow in the tutorial level) and drop one east of the 2 archers after the bridge crossings, so the player is rewarded with something useful early, if the player picks up the skill book he can learn the "Sharp Note" skill from the bard(add some short details that the skill book teaches bard skills, present the skill learn like Nettles learn card/modal but make the modal not accidentally closable by clicking outside, the modal can be closed with a "Dont need that" button or by clicking the learn button, add the skills icon to the modal like on Nettles learn modal).

## 2026-12-16

- 00:56 At the tutorials level boss area hide another skill-book north-west of the broken wagons/carts that teaches "Mending Light", write a memory to rememeber how to add skill-books and how they teach spells. Move the wolf den pack a bit more north, right now the dragon attack on the wolfs cutscenes plays right when the player tries to kill the archer behind the moveable cart in the tutorial level, thats a bit too much at once, since after the dragon attack all wolves pounce at the player while he attacks the stray archer, also place a silver chest with a common item east of the wolf dens spawn location, so the player has a reason to go north. better change the stray dog behaviour in the tutorial level to lead the player from the first moment the dog approched the player, so the player has something to chase (the dog comes over to the player, sits for 1 second infront of him and then starts leading the player to the bridge... moveable cart... palisade... cage). Add an optional bear fight (mini-boss in the tutorial level) that can be accessed south of the pre-palisade room with the 4 bandit units, there is a opening to the south with some dead goblin and wolf corpses on the ground at the entry of the corridor leading to the optional bear fight (track how many players go to the bear fight and how many kill him, the player should be able to see the bear sleeping from the south bank of the starting river if he goes up to the river bed and explores the world a bit, the bear rewards the player with a uncommon ring giving 3 intelligence from a golden chest, the bear also has a small bear cub that can be killed with 1 hit and such a kill enrages the bear mama for 12 seconds if that happens while the mama bear is still alive). The female is not saying the "Leave me alone" and other VOs in the Intro, also the fight with the dragon lasts way too long, the player should go down after 2 hits by the dragon, otherwise it tears on too much on the players patience.
- 01:20 the knocked down effect badge is not using the Battlecross standard badge like the objective badge, please write a project memory to always reuse the Battlecross UI design for all new UI elements
- 03:01 shorten the rescue scene to about 6 seconds too
- 03:02 do #287 and paint the outstanding ring art too.
- 03:06 the next gemini reset will be at Resets at 5:47 AM
- 03:13 the gemini usage is at 0% [Image #37]
- 03:32 I would like to do #267, in order for you to easily control my tripo3d account, let me log you in on your chrome profile, just like we do it for Gemini, add a login to Tripo3d on Art Desk
- 03:42 you can use the best models here, we are not limited to the legacy models that export freely.
- 03:50 yes, start painting the part front views
- 03:56 the gemini usage reseted, you can paint now, then, go ahead with the Tripo generations after
- 06:10 go ahead with fitting, skinning and merging the parts
- 06:14 open the new assembled 3d characters in the /3d-lab
- 06:39 run the crowd probe with the assembled characters. some of the toon outline is creating as broken view due to bad perspective on some black faces [Image #38]
- 07:00 go ahead, trim the parts and build the shared compressed atlas
- 14:34 continue #267 painting the rest of the human parts, also dont forget the equipment parts and the cape (currently the hero and some other characters wear a cape that is not bound to an equipment slot)
- 15:12 I have gemini plus subscription now, so the usage lasts longer now[Image #39], is at 1% and resets at 3:47 pm
- 16:08 /btw what is the progress on the 3d model generation and 2d reference images?
- 19:02 continue the painting and the 3d model generations with Tripo3D
- 19:18 please quickly add a dev-server script "dev-static" that starts the dev server without hot-reload so I can play the game in piece without page refreshes
- 19:54 Gemini usage resets Resets at 8:47 PM
- 20:44 the bandit hat has some missing triangles[Image #40], fix them manually in the exported mesh, the iron helmet with the blue feathers too[Image #41], the beard too[Image #42]. the male head has some weirdly painted triangles in his both eyes[Image #43], the crown has one broken area[Image #44], try to fix manually if you can, you can use blender mcp if needed. the plate armor has some holes too that need manual fixing[Image #45] [Image #46]. the cloth body has some weirdly colored brown areas around the inner sides of the body and feet, I guess its painted over anyways with vertex paint[Image #47]. the knife has some of the leather texture pinning onto the metal blade texture[Image #48].
- 20:55 the bandit hat has some missing triangles[Image #40], fix them manually in the exported mesh, the iron helmet with the blue feathers too[Image #41], the beard too[Image #42]. the male head has some weirdly painted triangles in his both eyes[Image #43], the crown has one broken area[Image #44], try to fix manually if you can, you can use blender mcp if needed. the plate armor has some holes too that need manual fixing[Image #45] [Image #46]. the cloth body has some weirdly colored brown areas around the inner sides of the body and feet, I guess its painted over anyways with vertex paint[Image #47]. the knife has some of the leather texture pinning onto the metal blade texture[Image #48]. This all refers to the Tripo3D models I viewed in Tripo browser window
- 21:31 let's pause the tripo3d work task after all 47 kit parts are painted, but keep the progress and outstanding paints and 3d generations and model fixes and all other related stuff in a tripo3d-progress.md, so we can continue at a later point without missing anything and still know what to do, write into #292 the task to continue the painting and modeling.
- 22:11 do #294
- 23:54 the dog in the tutorial level is not walking ahead correctly, it should lead the way with at least 5 meters ahead to the next objective, the bridge, then the movable cart, then the palisade etc. right now it sits around the player a lot.

## 2026-12-17

- 00:18 the dog should not constantly turning to the player while running ahead, it should only do wait and turn to the player if the player is more than 6 meters away from the dog.
- 01:19 the bandit boss portrait is not painted[Image #49], do it now. The path to the bear mama is long, and nothing along the way to kite the player there, put very sparely more wolf and goblin corpses along the whole corridor to the bear mama area, so the player sees a trace of death if he really chooses to go there, add some more environmental props like along the way like 1 flower, 1 mining node and a crossroads signpost and 3 small rats along the way that are biting the dead corpses of the goblins and wolves there, so that the whole path to the bear mama is less boring to run down. I feel like its way too easy to survive the bandit chase event before the first entry to whispering woods, make the bandit run ~30% faster, so they reach the mule faster, that should still be enough to kill all enemies in time, verify with chrome, record the optimal kill time and how long it takes for the bandits to kill the mule, reduce the time between those values to 3 seconds apart, so perfect play is rewarded and if the player takes to long he has to fight normally.
- 04:46 do #292
- 16:20 the book model some holes in the mesh and is really fat, when I looked at it from the side[Image #50]. do the Still to fit. Mark the womens Look as female. lets accept the 8k triangles for now and test ingame how it influences performance, but keep the lower triangles versions in mind for later optimizations. the kits atlas should be smaller 0.7 MB is the desired size.
- 16:21 when your done with all of this open the 3d-lab in brave and show me several npcs fully merged together and show me their triangles count and texture size
- 22:02 why is the guidance system pointing left right after the player awakes, I though the player is supposed to destroy the training dummy first and then open the chest[Image #51]. remove the first chest in the tutorial level and remove the need to click it and update the objective order there, the player will find chest along the way in a natural way. the wolfs den area in the tutorial level has now a silver and a golden chest, remove the silver chest and move the wolf pack 1 meter south, so its earlier detected by the player that comes from the south. the dog now runs past the 2 goblins south of the bridge, move the goblins a bit further north, so the player can not circumvent the 2 goblins in the tutorial level. the crown of the goblin king is green[Image #52]. The dog now also runs back if the player runs back, the dog should not run in sync with the player but wait at its latest claimed position and if the player runs away more than 6 meters from the dog, the dog waits on the spot or catches up if the player for some reason went closer to the destination waypoint and the dog then continues to lead the player. Remove the beards on Mara and Hilda. the characters dont hold the bow correctly[Image #53]. analyse all humanoids and if they correctly hold their weapons, use reference images from the web to garantuee you have a correct understanding of how weapons as hold when drawn, e.g. a bow is held in the left hand with the string facing the belly of the character while only a few centimeter away from the left arm(so the string is not hitting the arm and the character can draw the string to apply the force to the arrow), most humanoids are right handed and hold the primary weapon like a knife or a sword in the right hand, but in this game the characters hold the melee weapon in the left hand and the shield in the right hand, fix that, the attack animations must follow that change. [Image #54] here the player is attacked by the archers directly as he comes from the bridge, but the idea was to be able to hide behind crates to not get hit by the archers, so move a crate to where archers are aiming right now in between the player and the archers, so the player experiences that the arrows are hitting the crates and the creates act as a defense without having to dodge the arrows. give one of those archers another look[Image #55], one of them gets a skull mask and blonde hair instead of the green hood cap, so they dont look like twins. in parallel (fan out a subagent) paint and model the goblin, wolf, rat and intro dragon and the shaman mini-boss and all other monsters needed for the tutorial level with tripo3d. Nettle currently stands in an suboptimal position, move Nettle onto the bridge, so he talks to the player as soon as the player enters the bridge (near the 2 archers). have the whole intro scene preloaded during the LoadingScreen(based on savegame, only for first-time players/new game restart), so that the player has no lags during the intro, shorten the black screen and transition the text to the halfway through the VO to the bottom of the screen, so the intro fight start earlier, the player now only says 1 line in the fight with the dragon and falls unconcious faster so that the player does not have to watch a boring fight, the speeded up foreign hero fight with the dragon and the quick drag away of the player character looks weird, better just let them do less attacks at normal attack speed instead of speeding up their animations and projectile speed. why is the first objective not to destroy the training dummy?[Image #56]. the picked up ore badge shows the non-painted icon, isnt it[Image #57]?, check the other badges, the should display the painted icons first, only the drawn one as fallback. that top side of the river bed in the tutorial level looks very perfect too[Image #58], make it look like a more realistic river shore, also the chest by the bear mama is at the north and the player can take it without having to fight the bears, better move it more south to the river bank, so the player might see it across the river if the takes the time to explore the world early. Make the glypht puzzle revealed chest silver in the tutorial level. there are like 15 gnomes and goblins on the sieging side, but during the sally out most of them stand around idle[Image #59], better let those who dont attack enemies hit at the palisade wall as a means to contributing something to the siege. Clicking any button or taping anywhere on the screen during the intros black screen skips the blackscreen and the VO is closed, so that the fight portion of the Intro can play. while the mimic is doing his 3 steps jump move he takes only 25% of the usual damage as a strenghtened resistence perk of the special jump moves, but only during mid-flight.
- 22:57 verify the first level and intro in the browser
- 22:58 adress the "Lab shots look soft" issue

## 2026-12-18

- 00:39 cant you rig the models like you rigged the existing 3d models ingame? reduce the texture size to maximum of 1k, preferably 512kb if it still looks good enough, show me both versions for the wolf and the goblin
- 00:41 do the Pack-leader wolf repaint. keep the bear cub
- 01:05 use 512 for all monsters and fix the wolf tail flip. Also the goblin and wolf and probably the other monsters too have toon shader black faces in their face[Image #60], that should not happen, no toon shading is allowed within the face, also the toon shader is horrible for the whole characters[Image #61], some parts are simply not showing the black faces correctly and that leads to ugly artifacts[Image #62], is there no better way to make this work?(does it need a shader maybe to make this reliably work for monsters and humanoids?), do a web-search on that topic to get the world-class toon-shader design that fixes all theses imperfect toon outline design.
- 01:47 open the images for me and the brave tab you mentioned
- 01:54 rig the other eight monsters and show me them. the cape is misplaced[Image #63], the hat has no character anymore as all is black, beard is misplaced[Image #64], do a full character consistency check on the assembled humanoids. all monsters still have the black faces in their face[Image #65] [Image #66], the pack wolf minion shouldnt be a seperate model, it should reuse the normal wolf model with a very small greenish tint on the tail. Make the wolf tail wag, it cant be so hard, make it work or create a new rig for the tripo3d model.
- 03:35 fix the cape, dwarf beard, helmets and bear/rat tails. the wolf leader tail seems broken still[Image #67]
- 12:50 regenerate the den bear in tripo. the beard is placed too high I think and the helmet has a grey visir part that is cutting off the face and also sits too high on the head[Image #68], make a real human consistency check.
- 12:54 wire in the new tripo models (monster and humanoid) for testing locally with VITE_APP_TRIPO_MODELS=true (I added in .env), fallback is the old models.
- 13:25 the beastcallers summoned bear should also reuse the bear model with a small greenish tint on the tail like the wolf(dont generate seperate 3d models for them as they are identical in fighting and movement), also reuse the same models in the procedural generated bodies and rigs, so ther is less code for the same type of design.
- 14:30 /btw whats the estimated time left
- 14:50 how does this look right to you?[Image #69], cut out the legion helmets blend where the face would be placed and move the helmet lower.[Image #70]
- 14:56 the cape sits too low, it looks weird [Image #71], check how the old capes were placed visually in chrome mcp. here the helmet also very visibly is too far above the head[Image #72].
- 15:02 /btw whats the estimated time left

## 2026-12-19

- 16:38 continue with painting and generating all the monsters and models for goblin Hollows and Whispering Woods with Tripo3d.
- 17:57 after that continue with all models that are needed to finish the story arc 1 including the void rift boss.

## 2026-12-20

- 01:38 show me the hollows and woods monsters and tutorial level monsters in game. [Image #73] this unit has a shield that is misplaced and not in the left hand of the unit. make the void dragon and elderly fierce dragon design, something that is less cute and more dangerously looking. You still have not fixed the cape placement on the back of character, the cape hangs too low, check with the old the designs, the cape should hang over the shoulder like all capes are worn. the hats and helmets and all headwear seems to be misplaced on all humanoids[Image #78], as if the head bone is at another place from the proceducal rig, seriously that should have been detected by you during the assembling of the characters, that character wears his staff the wrong way around[Image #74], the tip should point forward. why does the hat have brownish outlines on the mage hat tip[Image #75]? that npc has its helmet very broken, fix that[Image #76]. why is the character holding his shield so weirdly from the side instead in his left hand[Image #77]? remove the yellow circle/elipse on the click/tap indicator for the chest opening and when having to click/tap  anywhere like the tranings dummy[Image #79]. the archers are still not holding the bow correctly, check everything visually for consistency with chrome mcp. the goblin shaman model is not correctly weight painted, the 3d model is not correctly moving during the fight in the tutorial level mini-boss fight, check it with chrome to reproduce and verify the weights are correct afterwards on the new tripo3d rig and model. also paint and generate the chimera model for the cameo in the tutorial level. the player repeats the hurt sound way too often, maybe reduce the frequency by 50%. the new tripo3d models mode is not showing any pickaxe during the ore mining[Image #80]. generate the model and apply it there. the bear mama should not drop an item itself, only the golden chest is already a good reward with an uncommen item. Paint and generate the donkey from the tutorial level with tripo3d too and have him correctly applied to the old rig under the VITE_APP_TRIPO_MODELS=true. The goblin model is also not correctly weight painted, some models parts are deforming incorrectly just like the goblin shaman. Nettle should have a dark hoody as he is a teacher of the shadowblade class[Image #81].[Image #82]. the player now summons 2 wolfs with summon wolf, but the second one has no mesh[Image #83], yet a shadow and a health bar. actually all hair is misplaced too due to being at the wrong height.[Image #84] [Image #85] wrong vertex weights, the animation drags the models geormetries. The goblin king model also has wrongly assigned vertex waight paint and deforming 3d model during fighting, this must all be correctly fixed, check all monsters and all humanoid and npcs and animals for deforming models that dont match the old models movement and behaviour, this is not usable right now[Image #86].
- 14:56 repaint the mage hat without the patch
- 16:15 add short hair under the mage hat and goggles
- 16:55 fit the donkey model to the chase wagon's mule too
- 18:11 remove the hat from the wagon's donkey
- 19:16 check the wagon donkey in the actual chase scene
- 20:27 commit this
- 21:00 please do a playtest with a sonnet subagent and let him find inconsistencies and broken tripo3d models, or badly rigged characters and misplaced objects/bodyparts, so we have a very consistent game. Also I feel like the new tripo3d models feel a lot more pale than the previous procedural generated, especially the goblin models, but also others, is it due the the white texture from tripo3d generation? check out why that happens and why you have not corrected it.
- 23:13 fix the second dagger on the goblin model and fix the Bugs found along the way.

## 2026-12-21

- 00:15 [Image #87] the character holds the scythe wrongly, the frost ogers also have a broken club in their hands.
- 00:22 do #296. the cage camera pan in the tutorial level has sound, but no speech bubble which might confuse players with sound being switch off or very quiet. Let's add the short speech bubbles to the caged teachers, so even a 0 volume player can understand why there is a pan to the cage (also increase the time staying on the cage by 2.5 seconds, so the player has more time to understand what happens there. Also let the boss stand beside the cage and do a small roar animation and playing the roar sound of the boss after the teachers have n their VO)
- 01:25 oh, also for the ground, use a similar approach like the 3d models, the current ground of the loader-mini-game is super ugly
- 01:40 the player character and the monsters are hanging in the air [Image #88].
- 01:55 open the playtest finding in a structured browser report in brave
- 01:57 limit the amount of monster for a first-time player to 2 in the loader-mini-game to reduce cold load strain on the players device.
- 01:59 remove the female hero from the loader-mini-game completely even the old procedural drawn version, its too much to load.
- 02:15 but the arm looks broken here , dont you see ti?[Image #89], if you have stale dev servers or subagents, close them, the machine is becoming slower and sloower
- 03:42 so where do we continue with our tripo3d work, it feels like a big mess with all the broken animations and torn models, I have 0 overview anymore what is missing, what is broken and what is finished and working, sum it up in the /3d-lab, assemble each character, play his animations and take frame screenshots to see broken animation and mesh miss-deformations (all rig weight paints must be correct and not deforming wrong parts of the body, there cant be missing triangles ingame in the models, otherwise the meshes look broken ingame), do the same for each tripo3d monster and animal and whatever was generated for the story arc 1, so that we have an overview what is broken, also all npcs must have their body parts correctly assembled and at the same positions like the old rig, including hair, helmet, weapon placement, correct weapon orientation and holding and correct cape slot placement and all other equipped items on the tripo3d model. Write all inconsistencies to tripo-model-todo.md, so we can tackle them in a structural order. Open a brave report that lists what is broken and needs fixing. this problem assessment must be as complete as possible as it would be way to hard to find all this issues by hand in manual play from real playtesters. So be precise.
- 05:50 the hand is broken for example [Image #90]
- 19:51 do #298 and finish all the broken parts that #298 already delivered.
- 20:20 go ahead, then open the updated report in brave
- 20:22 the new loader-mini-game is now quite laggy and the players sword gets cut-off on the left side when the swings(css overflow issue). Merge all assets on the ground into one image for faster paint and less memory consumption.
- 21:54 commit this
- 21:55 turn the off-angle weapons onto the drawn line. fix the rest from that report file:///C:/Users/konst/Documents/__p/battlecross/reports/tripo-audit-2026-12-21/index.html
- 22:54 go ahead, then open the updated report in brave

## 2026-12-22

- 17:30 redo the 37 models with holes, do whats necessary in "Needs Tripo credits". do the "Code, still open"
- 23:14 reevaluate file:///C:/Users/konst/Documents/__p/battlecross/reports/tripo-audit-2026-12-21/index.html
- 23:15 do Open points

## 2026-12-23

- 10:51 I am not exactly happy with how the tripo3d meshes work and the weight problems and coloring problems etc that came along with it. Let's seperate the level and features that are not related to the new tripo3d changes from the new models and rigs and commit them seperately and put all tripo3d models and changes related to it into a seperate tripo3d-models branch, be careful with the git history rewrites and make it very precise, so no tripo3d related code and models and other assets leak into the other commit with the level changes and qol. I think the last build before we started creating tripo3d models was "Battlecross 0.17.6". please be very careful and switch to the new git branch tripo3d-models branch when the other things were commited on main.
- 12:50 revert the loader mini-game changes to 0.17.3, and then remove the female version completely from the loader-mini-game, hide the character selection before the new game start (player always starts as male version and hide also the sex change in the inventory/characters screen and wherever this is also possible), put this on the main branch commit. The weapon in the right hand and shield in left hand change should go to main commit, as it affects all character models, not only tripo3d rigs, same for the bow angle change, same for the skull-masked second archer, model the mask with your tools and the womens looks marked as female. put the roadmap.md changes to the main commit.
- 12:52 replace the hero pick at the start with an overlay and a big labels saying "Click to start" / "Tap to start" and blinking slowly awaiting the click
- 12:52 replace the hero pick at the start with an overlay and a big labels saying "Click to start" / "Tap to start" and blinking slowly awaiting the click, that also goes to main commit
- 14:49 old saves should be turned into the by on load.
- 15:22 keep the girls VO recordings, but since they will never be played again and we dont need to record new once, update on the main branch commit, that we wont generate new VOs for the girls version of the hero dialogs and monologs VOs. the boy load is also going to the main branch commit and everything we decided on that does not involve tripo3d work and rework.
- 15:23 move the girl VOs out of the public folder to not be included in the builds anymore either, keep the backups in src/assets/VOs
- 16:21 now do a comparison playtest of tutorial level till goblin hollows finished with the current branch build and the main build and the 0.17.6 build, does the 0.17.6 build plays like the main branch build?(tripo3d models off).
- 19:43 why are there unversioned files in the main branch, I though they are committed in tripo3d-models branch
- 21:44 do option
- 21:44 do option 1
- 21:46 install blender mcp in this project
- 21:48 ok, open Blender 5.1 and install the addon
- 21:56 do #300 from roadmap.md

## 2026-12-24

- 07:04 please to #300 again with  the boy hero and the goblin, but this time generate reference images with art-desk, like we did for the tripo3d task with gives the sculpting a better visual reference to aim for. The current sculpted goblin version isnt any different of more detailed than the code drawn one yet 2x more triangles, there is no benefit in that. use that type of art style with more stylized models[Image #1] [Image #2] [Image #3] [Image #4] [Image #5] [Image #6], derive an art style description from that and put it into art-style.md as an reference for art desk and future sculpting.
- 07:22 I think the hand rotations dont fit the drawn rig, as weapons seem not to be placed correctly in the scrupted hands for both models in idle pose
- 07:22 [Image #7]
- 07:53 create a new font file .ttf from [Image #1] [Image #2] [Image #5][Image #3] [Image #4] this text and use the new font as the standard font for text, labels and all titles and everywhere except the logo. Call the font "battlecross" and save it to src/assets/css/font
- 07:56 create also a bold and a regular version
- 07:59 try a half as thin toon outline on the current models(make it togglable in the /lab), I am not quite yet happy, add another higher poly sculpt of the reference images (which are both great artistically), try 15k triangles budget for the hero and 10k triangles budget for the goblin to match the reference images as closely as possible while fitting the character rigs
- 08:01 yes, the sculpted models need to be exactly the same size as the drawn owns and use exactly the same rig
- 08:09 yeah, the half toon outline look a lot cleaner and better.
- 08:09 dont throw away the current goblin and hero versions, add the higher quality models next to the other 2[Image #8]
- 08:16 draw cyrillic and greek in the same style too, same for chinese and japanese and thai and vietnamese and indonesian and spanish and portuguese and korean.
- 08:19 actually cover all languages listed there
- 08:19 do change and make the font a bit more beautiful in that area: change a few signature shapes such as the i
      flag and the dropped leg of the
- 08:19 the /lab should also use the new battlecross font
- 08:19 never add toon outlines to the face
- 08:19 only the basic head
- 08:23 I just noticed the sword is incorrectly hold[Image #9], the sword should be rotated by ~90degree so the "Heft" is pointing in arms direction[Image #10], this applies to the old drawn rig too.[Image #11] correct sword holding[Image #12] [Image #13], check other weapons too please.
- 08:27 please make the face match[Image #14] better to the reference image[Image #15]
- 08:34 why is the cape so short on the new models?[Image #16]
- 09:19 I like the high poly version except for the hero face [Image #17], why is it so blocky, the  reference image shows a more softer face. also do the higher triangle goblin with 10k triangles budget
- 09:23 commit the font changes
- 09:23 commit the font changes
- 09:32 the face looks flat with extremly extended cheeks[Image #18].
- 09:32 the face looks flat with extremly extended cheeks[Image #18].
- 09:33 oh sorry, thats the old one
- 09:33 oh sorry, thats the old one
- 09:33 but the new still have slighty extruded cheeks
- 09:33 but the new still have slighty extruded cheeks
- 09:44 where is the new high quality goblin sculpt
- 09:44 where is the new high quality goblin sculpt
- 09:45 I mean show the old drawn vs new low and high triangles version like for the hero
- 09:45 I mean show the old drawn vs new low and high triangles version like for the hero
- 09:48 the high poly goblin and hero look great, can you now derive the sculpted low poly model from it, being somewhere in the ballpack of the drawn model, while keeping as much of the detail of the high poly model as possible?
- 09:47 the high poly goblin and hero look great, can you now derive the sculpted low poly model from it, being somewhere in the ballpack of the drawn model, while keeping as much of the detail of the high poly model as possible?
- 09:52 for the attack animations all npcs and humanoid monsters should also lean in with the body and knees into the attack, just just swing their arm(which looks good enough), but the rest of the body looks stiff and not like a realistic attack(an attack is a full body movement, steping forward with one leg and going slightly into a knee bend, check realistic attack moves from videos and other attack animations).
- 09:52 for the attack animations all npcs and humanoid monsters should also lean in with the body and knees into the attack, just just swing their arm(which looks good enough), but the rest of the body looks stiff and not like a realistic attack(an attack is a full body movement, steping forward with one leg and going slightly into a knee bend, check realistic attack moves from videos and other attack animations).
- 10:18 I like the new low poly reduced model a lot better than the first sculpted, so we have a process now, build a high-poly version ~15k triangles and then reduce to the size of the drawn verison for the weak device tier/low poly version. note that as a project memory for the scupting of further 3d models and write to sculpt-3d-models.md. remove the first sculpted versions completely, they dont match what we aim for[Image #19], same for the goblin.
- 10:18 I like the new low poly reduced model a lot better than the first sculpted, so we have a process now, build a high-poly version ~15k triangles and then reduce to the size of the drawn verison for the weak device tier/low poly version. note that as a project memory for the scupting of further 3d models and write to sculpt-3d-models.md. remove the first sculpted versions completely, they dont match what we aim for[Image #19], same for the goblin.
- 10:26 lets build the next monsters and all kit parts needed to build all teachers and humanoids in the tutorial level next, start with the teachers and the wolf models. the gloves are a bit too big and clipping into the shirt of the hero[Image #20] on both arms
- 10:34 write all learnings to sculpt-3d-models.md, so you dont make the same mistakes again and can do the sculpting work faster with faster turnaround
- 10:59 all characters hold the staff incorrectly[Image #21] in their hand, check web references how a wizard staff or a druid staff is held in hand. fix it everywhere
- 11:04 I think the headwear needs to sit  abit lower on the head or the head mesh with hair needs to reach higher[Image #22], same for Nettle, as it seems not to match the reference images
- 11:06 or the hood is too big
- 11:18 they have a weird tip now [Image #23]
- 11:18 wolf eyes are hanging out[Image #24], do a check of the models from at least 3 angles please
- 11:21 that is not how you hold a bow[Image #25], fix it, take references from the web on realistic bow holding with the left hand, the arrow is hold by the right hand and put on the bow string before stretching the bow string, make it look realistic.
- 11:48 all wolves should make a bite motion with its mouth when attacking and not
    just swing its feet forward, same for all bears, rats
- 12:13 the bow string clips into the arm mesh[Image #26], make the string touch the inside of the left lower arm when the bow is not drawn.
- 12:21 the hood of the "bandit archer" and "bandit archer skull" is a bit clipped through by the shoulders[Image #27],improve that. rebel gnome should use the same mesh as the sculpted gnome, just with repainted cloths. Same for the minions (pack wolf, pack bear the archer minion is using the same model as the bandit archer), also for the old drawn code
- 12:22 do the kit parts next to be able to assemble all npcs(town npcs an remaining teachers and quest npcs, traders, entertainers and remaining humanoids)
- 12:51 dragon ally and void dragon should be exactly the same mesh and rig, just like elder dragon and the intro dragon, they only are colored differently and maybe have different sizes. similarly the pack hawk share the exact same model like the wyvern Matriarch, but differently colored and differently sized
- 12:51 the herbalist (e.g. freed herbalist) does hold the bottle wrongly[Image #28], he/she should hold the bottle by the throat of the bottle.
- 12:59 /btw whats the estimated time left
- 14:42 the armor needs to be properly painted[Image #29], fair bess is broken, the yellow thing is misplaced and not in her hand[Image #30], or is it intentional[Image #31], same for fence[Image #32] and Healer and Iron Healer[Image #40], whats the white spot on Frost Giant[Image #33]? The cape seems to clip into the shoulder pads, instead of beeing covered by the soulder pads here[Image #34] on the Frost Thane. Goblin Trader book seems to be misplaced[Image #35] [Image #47] [Image #48], Goblin Slingers hat seems to be misplaced[Image #36] [Image #41] [Image #42] [Image #45], same for Goblin Trader[Image #37], same for Goblin tyrant[Image #38], the forehead clips through, same for Goblin Warchief[Image #39]. The low poly version of the mysterious traders coat has broken violet triangles[Image #43] [Image #44], Attack 2 of necromancer clips the scythe through his own body during the animation, ths weapon art needs another attack 2 attack taht does not clip, seem to be the same for all attack 2 swings[Image #46], improve the body and arm movement to prevent the clipping. check all other npcs for inconsistencies in animations and missplaced accessories, weapons, shields, equipment pieces like shoes, gloves, trinkets.
- 14:45 gemini usage has reset, you can continue painting the other reference images e.g. for the animals and monsters and bosses.
- 15:51 the book needs to be flipped by 180 degree[Image #49], usually people holding the book in the left hand with the book spine on the left, so the can open it for westeners left to right reading.
- 20:04 the mysterious wanderer still has broken triangles[Image #50] [Image #51], same here [Image #53] [Image #54], the pink part clips into the amulet[Image #52] on the necromancer. the blue part clips into the shirt[Image #55] [Image #56], the golden part clips into the robe[Image #57] [Image #58]
- 20:05 Centaur Warchief true centaur
- 20:07 do Sea Demon and stray dog
- 20:19 the weapon seems to sit a bit too low in the hand of the new model[Image #59], that robe base mesh still has some broken triangles on the low poly sculpted tier[Image #60], the villager has a broken wrist on both hands[Image #61] [Image #62], same with [Image #63] "Villager F" and Woods Trader [Image #64]. Sculpt the Mimic too, it was forgotten. Crag Mole and Stray Rat are missing too. where is Tusker Cameo used? why is it a seperate mesh and not the same as Tusker? Give Void Warden a more nuanced design, not just purple armor, also on the old version.
- 20:50 redesign the games chests along with the mimic so the mimic is not detectable.
- 22:49 weaken the light column and repaint the Void Warden portrait, put the new mimic refrence sheet on the ui-todo.md
- 23:04 /btw whats the estimated time left
- 23:07 continue the accidentally interrupted task, put the Void Warden portrait on the ui-todo.md and write a project memory until the portrait was painted to paint it with art-desk. I will restart the PC soon.

## 2026-12-25

- 02:14 continue painting ui-todo.md
- 02:14 where do we stand in sculpting the new character models, open a structured brave report please
- 02:32 commit this, then put the low poly sculpts into the tutorial level and finish the rest of the sculpting of the remaining monsters and all bosses and minions and humanoid npcs
- 02:53 do "I recommend low poly on every device, starting with the tutorial level behind a switch, and the high-poly hero only for close-ups.". yes gear still recolors the hero. maybe by overwriting vertex paint? . Do wire all ready low-poly sculpted models into the game under the VITE_APP_HD_MODELS=true flag, but we will probably keep them for good.
- 02:53 when a character sits on a bench and holds a staff, the staff/mage staff is clipping into its body/head[Image #1].
- 05:00 commit this, then swap the chests and mimic and sculpt the mule. dont sculpt the wagon
- 14:19 whatever the npc is smoking or drinking here, it looks weird[Image #2]
- 17:06 give characters better walk animations that look like a realistic human movement[Image #3], take inspiration from Battleheart video and other games gameplay videos
- 17:09 die Harke ist falsch herum[Image #4], der Character sollte seinen Stab wegstecken whärend er das Feld harkt.
- 17:12 move the staircases a bit away from the wall on the right, so the player has room to walk up the stairs, fix the starcase model[Image #5]. the inside windows have no texture of glass[Image #6]. All animals in town should also have half thickness outlines like the new sculpted characters.
- 17:12 fix that[Image #7], there is a brown plane hanging in the air
- 17:19 why cant the player move between this fence and the lanterns?[Image #8] . the celebrating goblins after the goblin King defeat dont hold the shield correctly in their hand[Image #9]. Apply the indicator user skill and overhaul all attack and damage indicators in the game to have an astetically pleasant look.
- 20:49 yes, commit it all together
- 20:53 install Haro-4B voice model and generate 10 voices with english voice overs for the some characters in this game as a sample evaluation of the quality of the voices and dialog lines, if stage directions work with the model, give the model stage directions for the voice acting to be executed along the dialog lines spoken. each voice should record 2 dialog lines from the same dialog, so we have comparables, open a structured browser brave report where I can evaluate and rate all voices and recordings and decide if the voices and stage directed VOs are worth persuing.
- 21:23 make the chase ring follow the tapped bandit
- 21:36 commit this, write the issue with the camera and the bar to #305 on the roadmap.md
- 21:48 open the report in brave when the recordings are done
- 21:55 do #305 while the recordings finish
- 22:15 delete the Haro-4b model and all new vo we recorded for the report as it failed my quality bar and chatterbox was better in most tracks for english voices
- 22:18 do #302
- 22:52 guard the new cape feature behind VITE_APP_USE_CAPE_PHYSICS=true in .env, so I can turn it off, use no cape physics on weak device tiers.
- 23:16 /btw whats the estimated time left?
- 23:18 the dragon silouette in the tutorial level is too rough, too edgy, make it look like a more realistic elder western dragon silouette.
- 23:54 commit the cape physics and the dragon silhouette. Der Typ harkt auf dem Grass statt auf dem Gemüsebeet darunter [Image #10]. improve the attack animation, so it looks realistic.

## 2026-12-26

- 00:52 commit the hoeing too
- 01:26 commit the wagon chase work too
- 01:50 do #306
- 03:46 do also #299
- 03:53 /btw what is the estimated time left?
- 03:54 do #283 and #308, start with #308 until the report is opened.
- 04:00 do #288 when all is done.
- 04:43 /btw what is the estimated time left?
- 05:27 commit them all as separate commits
- 05:32 /btw what is the estimated time left?
- 05:44 do #292
- 13:18 commit #292
- 14:33 do #310
- 16:27 commit #310
- 16:50 just like #310, lets rework the town animals like the squirel, the cats and the dogs to have realistic animal animations and a slightly more detailed look, also adjust all assets toon outline thickness to the half thickness we used for all new sculpted characters and monsters and animals, this applies to all assets in the whole game, this should make a more decent look and less chunky black lines. the player can clip into the donkey cart [Image #16]. there is a strong trianlges count rise in this area [Image #11], 55k compared to 25-35 in the rest of the tutorial level, thin out the environmental props where not needed, eg. in the non-walkable area here [Image #12], same here
  the trianles rise to 59k[Image #13] and here 51k[Image #14], 52k here[Image #15]. One of the most annoying parts of the game are the short lags before something loads, e.g. after killing the bandit chief in the tutorial level, there are several "load"-hickups, cant we preload the assets lazily a few screen before during gameplay for the whole level, prioritizing assets that are closest and needs earliest(this includes sounds, VOs and Screens that soon will be needed, so everything is in memory by the time the assets are needed), try to cover the whole game like that and not just the tutorial level. after that do #311
- 16:54 do #313 too
- 17:30 /btw what is the estimated time left?
- 17:30 the font creation task was executed measely, this time do copy the font exactly with the same playfulness and roundness the reference images show: "create a new font file .ttf from [Image #1] [Image #2] [Image #5][Image #3] [Image #4] this text and use the new font as the standard font for text, labels and all titles and everywhere except the logo. Call the font "battlecross" and save it to src/assets/css/font" the battlecross font is already wired, just update the font and file, change the i dot to a more playful version adn the ä ü ö dots to a more playful version, do adjust the other languages too to match the referenced font as closely as possible. but finish the running tasks first.
- 20:29 /btw what is the estimated time left?

## 2026-12-27

- 00:29 commit them all as separate commits, then do #298
- 00:37 /btw what is the estimated time left?
- 02:11 commit #298
- 02:18 do #307 with #309 decision of going with the Guild Enamel or "C" UI design(guard the new UI design behind the feature flag VITE_APP_GUILD_ENAMEL_UI=true, so we can revert it if needed quickly), use this avatar + health bar + manabar + coin design[Image #17], though update the avatar image of cause to the new sculpted look. Paint all the neccessary art with art-desk to overhaul the  UI design in its entirety, at the end show me a screenshot of all before and after shot of all part that changed, once for mobile landscape and once for tablet landscape and once for desktop and open a structured browser report in brave when done. Dont leave out any UI elements, really this is essential.
- 02:18 paints that cannot be finished put them to ui-todo.md
- 04:09 I told you to use this design for integrating the healthbar + manabar + coins display into one integrated Avatar + stats badge like here[Image #18].
- 04:51 add a high quality and super satisfying level up vfx around the player showing clearly that the player levels up(which also refilled mana and health instantly, make the health and mana refill pop with and strong animation, so player actually notice it from the eyes side view and connect it to the level up moment). the red vinette does not fit[Image #19], improve on it. why do the "Leave" Buttons not use the battlecross font, all texts should use battlecross font. use animated tapping hand instead of an yellow chevron please[Image #20], same for all other lightbox highlights[Image #21] everywhere. The goblin Kings wanted poster just doesnt fit the game, the goblin face is good, but the poster just looks fake or AI generated(maybe its the thick black outline), improve the poster or paint it. make the mules health bar red with 50% marker. show the item the player gets as reward big enough to see, here the icon should cover the full height available imho[Image #22]. keep the old brigther background on FlogoProgress. Skip Icon is missing[Image #23]. this colors dont look good and the presentation is missing something to be pleasant to watch, find and optimal solution, maybe use some image related to the chapter?. Never use striped loading or progress bars[Image #24], excepts as damage dealt indicator like for hte health. this level text is not readable[Image #25], make the circle bigger and fit the text into the circle(min 2x as big as now), same[Image #26], check all level badges of enemies. The received item icon is barely visible, make it at least 1.5x bigger and vertically center the text and other icon in the same row, for a pleasant layout[Image #27]. some icons dont fit the badge image[Image #28]. all icons lost their color-coding of their rarity type in the new UI design [Image #29]. the sword is cut-off, but a bit too far left, no?[Image #30]. show the item selected on the left side of the green button, so "AshenGreatswordIcon Ashen Greatsword checkIcon"[Image #31]. skills in the new ui lost their color coding of the class schools they belong to[Image #32]. show the location icons left to the button label if a button navigates the player to a specific location, everywhere this happens[Image #33], here sunford world icon of sunford followed by Return to Mara in Sunford and the arrow right button, cancel buttons should be reddish[Image #34]. here a bit of space would be helpful between the button and reward badges/cards[Image #35]. color-codings are gone in the new design[Image #36], all shop items too [Image #37]. reduce gap between dialog options in the new UI design[Image #38]. most of the color coding is gone[Image #39]. Color coding is not bright enough to see the level range badges well[Image #40]. Color coding is gone for all items rarity, check everywhere an item is displayed for the new UI design[Image #41]. I think white font with black outlines looked better[Image #42] for the label text, same[Image #43]. black on black not readable[Image #44]. Sister aurelle not painted, check all avatars that are not painted and paint with art-desk[Image #45]. the hearts dont read well on red background [Image #46]. is 51 the coin cost here[Image #47]? shouldnt it show the CoinIcon before the 51? and instead of showing the red elixier everywhere show the appropriate elixier image that is also on the top left[Image #48] [Image #49], change for all designs. color coding missing with the new design[Image #50]. Arm wrestle needs painted UI with art-desk[Image #51].
- 06:30 commit the guild UI when all is done and push it.
- 06:31 do " 1. Cut the last portraits, the frost, venom and fire screen edges, and the
       remaining chapter scene.
    2. Retake the "after" pictures, since these fixes came later.
    3. Run the type check and the full tests once more.
    4. Open the before/after report in Brave.
                                               "
- 06:32 also repaint all avatars for the new 3d sculpted model art-style(using the reference images for the sculpt as reference for the portrait paint with art-desk, continue after the usage reset)
- 15:55 paint the remaining items, skills and status icons from ui-todo.md
- 15:58 change experience bar to a whitish exp bar around the character portrait. 4. dont know anymore. Keep the font change. 1. paint another small image as a chapter introduction portrait (landscape, but really rather small, max 400px wide or full widht on mobile portrait)
- 20:38 commit and push it when all icons are done
- 20:39 do continue painting
- 21:23 update the deploy-poki tools with the new user skill
- 22:14 /btw how many icons are left to be painted now?
- 23:27 ring toss game needs to be painted too, add to ui-todo.md

## 2026-12-28

- 14:36 is the paintings done?
- 14:37 do finish ui-todo.md
- 14:37 do go through the other mini-games and paint art for it with art-desk and put on ui-todo.md and tick off when done.
- 14:41 the current Loader-mini-game is not looking good, but cheap, what would a real 3d mini-game with a low-poly model of the player and 2 different enemies loaded with the hmtl add to the html initial size?(we can use webgl for that 3d renders or simplified 2d to 3d rotations or a spreadsheet to realise a realistic 3d like fighting style) evaluate the option and how much space this would cost for the intitial html file and how good the results would be with an example screen and give the a clear suggestion
- 14:42 continue the paintings, cancel the loader-mini-game task
- 14:42 the current Loader-mini-game is not looking good, but cheap, what would a real 3d mini-game with a low-poly model of the player and 2 different enemies loaded with the hmtl add to the html initial size?(we can use webgl for that 3d renders or simplified 2d to 3d rotations or a spreadsheet to realise a realistic 3d like fighting style) evaluate the option and how much space this would cost for the intitial html file and how good the results would be with an example screen and give the a clear suggestion. open the results in a structured brave report.
- 15:28 do the " real 3D, own small WebGL drawer", but remove the whole garound and shadows, keep only the hero and monsters. In case of weak devices (phone, tablet, desktop with weak renderer, only software rasterizer or no gpu) fallback, do not render anything at all on weak devices, to not strain the device any further, only the loadingbar and logo are shown. Devices without a graphics chip behave like the weak devices. After all the loader mini-game should be small enough to be able to entertain players before the game starts, but also not add too much strain on the cpu, as it needs to prepare the game. continue the interrupted tasks first
- 16:04 the loader mini-games rendered area is clipped of again as its too small for the rendered scene[Image #52] better make the rendered characters a bit smaller to fit them in or increase the rendered area for strong devices.
- 16:14 commit and push it when all tests are done, run the tests when the machine is quieter.
- 16:25 make the rendered loader mini-game a bit smaller in scale(~80% of the current size), then harvest the full loader-mini-game implementation a fallbacks for weak and medium devices, so the webgl approach to minimize the initial html size and performance are transferable to another loader-mini-game or can create one from scratch, the new user level skill is called loader-mini-game
- 16:27 if the tests yield later fixes and changes update the loader-mini-game skill
- 17:03 fix the goblin's floating hand in the death animation. why is this loader marker so ugly[Image #53] (remove the black outline), paint something beautiful in our new art-style. I feel like the new UI is a bit too far padded from the edges on desktop: [Image #54], dont you think, especially the Avatar + bars UI.
- 18:09 those used up mining ore nodes seem weird and not textures, maybe cause they are emptied out as the gnomes left?[Image #55]. the amount of tris in the tutorial level has doubled [Image #56], probably due to the higher detail props around the map, is this still managable for weak devices without gpu or with software rasterizer? Do a comparison on a quiet machine and open a brave browser report with the results, write actinable points into #315 if the performance of weak and medium devices deteriorated significantly or even by 20%+. The loader-mini-game is lagging during the attack, that is kinda destroying the purpose, is the re a way to prevent the lag during the heros attack? its not needed when the player is not clicking anything and the scene is idle. the stats label is rendered behind the selected skill frame[Image #57], search for other situations with such or similar inconsistencies in the game and fix them all, you should afterwards also run a playtester on desktop first to find issue while the playtester plays through the whole  story arc 1 and then another time on mobile landscape the whole story arc 1 to collect inconsistenciens, bugs, missing art, logical inconsistencies, bad player guidance, missing VOs or just missing vfx for enough juice, write all of this into a big structured brave browser report and write all action points to #fix-1...XXX, but dont start too many subagents or workers to do this at once as this would take a lot of this machines resources. this does not look good[Image #58] [Image #59], use the square frames too. the game is not updating the shield model on the players equiment when changing to another shield, add more shield models, one for each type of shield that matches what the icon shows roughly(keep it the low poly style we aim for ~500-1000 triangles for the low poly version created from a high poly version, rougly 15-20k triangles.). Mark main story dialog options with a greenish button[Image #60], so the player picks it first. Make the exit dialog option orangish/dark orange, so the player sees that is not a normal dialog option[Image #61]. Choice dialog option(e.g. in the stories decision moments like the bandit chief decision or Goblin King decision) should be differently colored based on if it's a "brave"/"evil"/"neutral" option.
- 18:38 /btw what is the estimated time left?
- 19:32 please free up unused resources like old servers and subagents you dont need in the next 2 hours.
- 19:43 you can also remove all triangles from props that can never be seen by the player due to how the camera is titled from top-down, especially roundish trees can probably save ~15-25% of triangles that way.
- 19:49 /btw what is the estimated time left?
- 21:27 your playtester is not using the optimal weapons, he skilled dex, but is using other stat based skills and weapons, thats why he is struggeling that hard
- 22:05 /btw what is the estimated time left?
- 22:17 /btw can you train a bot (train bot user-level skill) based on the 2 playtests you just did for a full sweap or would you need to restart for a full training?
- 22:28 that surrouding badge needs to have more space around it for the portait to be able to fit with a frame around the avatar image[Image #62]. do #320 using the playtest data you just gathered.
- 22:28 no need to play the desktop story from the start, the balancing of enemies is fine imho
- 22:34 /btw what is the estimated time left?
- 22:49 that surrouding badge needs to have more space around it for the portait to be able to fit with a frame around the avatar image[Image #62]. do #320 using the playtest data you just gathered.
- 22:50 /trained-bot do #320 with the playtest dat
- 22:52 /btw how is the bot started on a phone here?

## 2026-12-29

- 00:29 do #fix-1...14 and #fix-16 and #fix-18 (for 6, I dont know what those coins are[Image #63], but please remove them completely they look useless, do hide the objective banner during the levle up badge). give the silverbridge label[Image #64] a golden label text color until the player has visited silverbridge 2+ times, so the player is actually attacted to go there on the map, show the destination marker on the world map over silverbridge after the player has defeated the Goblin King, as Silverbridge holds all teachers in the game and is kind of a must go to place(the earlier the better, but a begginner is sent to Sunford as its a stripped down small town to not overwhelm first time players). for #fix-9, better not show the movement helper past Tutorial level, so entering the Goblin Hollow event should not show it anymore. add new paints to the ui-todo.md and tick them off when done, so the paintings are not forgotten if quota runs out. the bandit chiefs boss in the tutorial level should reward the player with the weapon type (stat-based) the player has the most stats in since that give him the highest damage to that point in game. do #321. while the player is at the camp he is supposed to defeat according to the objective badge, hide the objective badge please[Image #65]. the "The green "better" arrow recommended weapons of the wrong attribute
  Hurts playGuidanceBoth

  A Dexterity hero was told to take a Strength axe. The arrow now needs the weapon to fit the points spent." fix is probably wrong, as the damage numbers of weapons should be already calculated based on the stats and show a correct best attack damage number, an epic strength weapon can very well be better than a common dex weapon depending on the player stat investments. Make that town icon[Image #67] bigger inside the town crest icon[Image #66], right now its barely readable. if the windrunner was talked to in Goblin Hollows, the gift is still reasonable in silverbridge, otherwise the player has to do her quest to get access to the windrunner class in silverbridge.
- 00:30 do #315-1...6 and #321 after the current task is done.
- 00:33 ahh, those where heal and mana refill bubbles, readd them and make the look like the heart and the mana crystal icon before the health and manabars, I accidentally asked you to remove them, as  I didnt recognize them as health spawing from the level up and animated towards the health bar and mana bar.
- 01:03 /btw how is the bot started on a phone here?
- 01:04 /btw what is the estimated time left?
- 01:04 [Image #68] this hero does not match the new 3d sculpted design, use the sculpting reference image please
- 03:54 /btw what is the estimated time left?
- 04:27 commit and push it, split the slow level tests too
- 04:32 after that do #322. is #314 done? tick it off then.
- 04:43 and export the vfx into the /vfx-lab route for before and after comparison and judging by me at the end(I can send change requests better that way)
- 14:26 continue
- 15:10 Effect change requests (#322)
  - Feuerball (fireball): it does look like a drawn simplistic fireball and not like a ball of fire
- 15:36 improve the chains vfx in the game, their chain parts are not intertwined like a real chain does, here only several rings are drawn[Image #69], update all vfx that use a chain. The firecracker looks like a drawn cheap image[Image #70] and not like something ticking down for a big explosion, improve the drawn version too. the phoenixflight model looks too cheap, make it look more realistic(4k triangles max)[Image #71]. The flamewave skill does not spread out like a wave from the caster but more like field of single flame instances.
- 15:56 supernova model looks too simplistic and bad[Image #72]. Improve that crown model too[Image #73] [Image #75]. that bell does not have a color[Image #74]. most time-based skills look pretty much exactly the same and have no uniqueness to differentiate them from each other. homunkulus should not clip into enemies or anything[Image #76]. ether pistol looks like a bad fireball instead of an etheric bullet[Image #77]. rocketjump should have a better rocket model that actually leans into its flight trajectory and not stay horizontal the whole curved flight. the lightning strikes do not look good or realistic enough[Image #78].
- 17:24 irrlichtblitz looks weird, irrlichtschwarm too, probably all projectiles from soulwarden skills. improve the treants root vfx
- 17:28 the void dragons line attack while flying looks weird, especially his feet dont really move realistically, check that animation and compare it to dragon flight animations from videos, make it look way more realistic, so it doesnt look cheap.
- 17:30 the hydra has only 1 head, needs a full redesign, all dragons needs better body and leg and feet movement during attacks to make their animations look more realistic.
- 19:32 is the dragon not flying anymore in his line attack animation where he is supposed to scorch the area he flies over? the broodmother model is not sculpted like the other arc 1 story bosses and enemies, do another pass. some enemies charged cone attack looks super bad and low-effort[Image #79], check all with the same vfx. I reviewed all animations and some are rated in change, but some I forgot to click change and wrote here instead.
- 20:27 do #325
- 20:34 do #324 afterwards
- 20:35 /btw how many bosses and enemies are outstanding for the story arc 2 3d sculpting redesign?
- 20:38 like the loading screen background images in #325, also lazy load item icons of nearby fight locations on the world map, when the player is walking around or stands near a fighting location ,so its ready when the player is actually steps on a location and the card opens.
- 20:54 /btw what is the estimated time left?
- 23:40 the hydra projectiles are weird, not fitting its colossal design, rework it more realistically. keep the current effects as they are, they seem to be ok mostly. Yes, delete the old attack effects, I think I am done with them, unless I overlooked some old drawn ones, then list them for me in #326, so I can take a look. when done commit them all as separate commits and push it
- 23:40 I also compressed all images in public externally, include them in the commit.
