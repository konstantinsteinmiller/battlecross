// Swedish locale — mirrors the key shape of en.ts exactly.
export default {
  // ─── Afterplay phase 8: items, materials and capstones ───
  // ─── Afterplay phase 10: the prestige classes ───
  'prestige': { 'toast': { 'wanderer': "En mystisk vandrare väntar i fästet." } },
  'relic': {
    'infernal': "{name} · Helvetes",
    'set': "Buren med {item}:",
    'heroicBadge': "Heroisk {n}",
    'heroic': "Heroisk {n}: {gold} guld, {glass} demonglas",
    'heroicIchor': "Heroisk {n}: {gold} guld, {glass} demonglas, {ichor} ichor",
    'heroicMax': "Alla heroiska rang är tagna.",
    'infernalForge': "Helvetessmide: {gold} guld, {glass} demonglas",
    'lens': "Orakelns lins: här väntar {boss}.",
    'hydraKey': "Förseglat. Hydrans eldnyckel öppnar Rämnans hjärta.",
    'marksGlass': "Köp {glass} demonglas för {marks} märken",
    'capstone': "Mästarförmåga",
    'fortOnly': "Den här mästarförmågan lärs bara ut vid Bastionsvadet."
  },
  // ─── The fort's fair games (afterplay §9) ───
  'fair': {
    'fee': "Spela · {n}",
    'again': "Spela igen",
    'noGold': "Inte tillräckligt med guld.",
    'capped': "Zoner att rensa innan de stora priserna kommer tillbaka: {n}",
    'top': "Högsta vinsten! +{gold} guld, +{xp} XP",
    'topGold': "Högsta vinsten, bara i guld: +{n} guld",
    'won': "Du vinner! +{n} guld",
    'lost': "Otur. Sviten börjar om.",
    'row': "Vinster i rad: {n} av {max}",
    'mats': "+{n} Heroiskt+-material",
    'discount': "Smeden ger dig nu {n} % rabatt på uppgraderingar!"
  },
  'whack': {
    'title': "Bonka en Imp",
    'lead': "Träffa 20 imps på 30 sekunder. Låt de guldpansrade vara: varje du träffar kostar ett liv.",
    'hits': "Imps: {n} / {max}",
    'lives': "Liv: {n}",
    'time': "Tid: {n} s",
    'hint': "Tryck på imparna, eller tryck 1 till 9.",
    'barrel': "Tunna {n}",
    'timeout': "Tiden är ute!",
    'dead': "Slut på liv!"
  },
  'ring': {
    'title': "Ringkastning vid Hydran",
    'lead': "Håll för kraft, släpp för att kasta. Ett huvud fångar ringen bara nära mitten av sin svängning. Varje huvud i rad är värt en poäng mer.",
    'hint': "Håll och släpp på bordet, eller håll Mellanslag.",
    'rings': "Ringar kvar: {n}",
    'score': "Poäng: {n}",
    'hit': "Träff! +{n}",
    'miss': "Miss!",
    'perfect': "En perfekt runda!",
    'nothing': "Poäng {n}. Inget pris den här gången.",
    'power': "Kraft"
  },
  'arm': {
    'title': "Armbrytning",
    'lead': "Tryck när ringen möter cirkeln för att pressa ner hans arm. Styrka gör takten bredare. Tre vinster i rad ger smedrabatt, fem ger Heroiskt+-material.",
    'hint': "Tryck på bordet, eller tryck Mellanslag.",
    'good': "Pressa!",
    'off': "Ur takt!"
  },
  // ─── The Siege of Bastion (afterplay §8) ───
  'siege': {
    'title': "Belägringen av Bastionsvadet",
    'lead': "Håll porten i tio vågor. Mellan vågorna lägger du belägringsmärken på försvar.",
    'story': "Horden står vid porten. Håll den i tio vågor: den här första belägringen kan inte förloras.",
    'bell': "Belägringsklockan ringer! Horden samlas vid porten.",
    'mapBell': "Belägring!",
    'start': "Ring i klockan",
    'wins': "Vunna: {n}",
    'marksBank': "Sparade belägringsmärken: {n}",
    'tier': {
      'normal': "Normal",
      'hard': "Svår",
      'nightmare': "Mardröm"
    },
    'tierDesc': {
      'normal': "Fiender en nivå över dig.",
      'hard': "Fiender 3 nivåer högre, med 30 % mer liv.",
      'nightmare': "Fiender 6 nivåer högre och två vågor av mytiska eliter."
    },
    'locked': {
      'hard': "Vinn en normal belägring först.",
      'nightmare': "Öppnas när rämnan är förseglad eller hålls på glänt."
    },
    'lord': "Belägringsherre",
    'hud': {
      'wave': "Våg {n}/{total}",
      'marks': "Märken: {n}",
      'gate': "Port {pct} %",
      'build': "Våg {n} om {s} s",
      'ready': "Redo!",
      'buy': "{name}: {n} märken"
    },
    'def': {
      'ballista': {
        'name': "Ballista",
        'desc': "Skjuter en genomborrande bult längs sin fil var 2:a sekund."
      },
      'cauldron': {
        'name': "Eldkittel",
        'desc': "Sätter eld på filens flaskhals."
      },
      'barricade': {
        'name': "Barrikad",
        'desc': "Spärrar en fil i 20 sekunder."
      },
      'militia': {
        'name': "Milis",
        'desc': "Två vakter strider vid din sida."
      },
      'repair': {
        'name': "Laga porten",
        'desc': "Återställer en fjärdedel av porten."
      }
    },
    'block': {
      'marks': "Inte tillräckligt med belägringsmärken.",
      'full': "Ingen plats för fler.",
      'phase': "Bara mellan vågorna."
    },
    'toast': {
      'cleared': "Våg {n} hållen! +{marks} märken",
      'clearedUnharmed': "Våg {n} hållen, porten oskadd! +{marks} märken",
      'horn': "Hornet ljuder! Porten är nere på {pct} %.",
      'ram': "En murbräcka! Stoppa den innan den når porten!",
      'rally': "På fötter igen! Håll porten!"
    },
    'banner': {
      'wave': "Våg {n}",
      'final': "Belägringsherren!"
    },
    'result': {
      'tier': "Belägringen av Bastionsvadet: {tier}",
      'waves': "Vågor hållna: {n}/{total}",
      'marks': "Belägringsmärken behållna: {banked} av {earned}",
      'glass': "Demonglas: +{n}"
    },
    'milestone': {
      'normal1': "Milstolpe nådd: Bastionens baner.",
      'normal5': "Milstolpe nådd: Murväktarens harnesk.",
      'hard1': "Milstolpe nådd: Veteranens instinkt, en femte passiv plats.",
      'hard5': "Milstolpe nådd: Portkrossaren.",
      'nightmare1': "Milstolpe nådd: Den sista bastionens krona.",
      'hardFlawless': "Milstolpe nådd: nyckeln till ett dolt klassprov."
    }
  },
  // ─── The Breaking (the afterplay's story) ───
  'breaking': {
    'title': "Brytningen",
    'toast': {
      brk6: "Smidesmästaren har fått tillbaka sin smedja. Helvetessmide är öppet.",
      brk7: "Sfinxen är död. Orakelns lins visar var de stora bestarna väntar.",
      brk8: "Leviatan är död. Dess fjäll låter dig gå på grunt vatten.",
      brk9: "Hydran är död. Hennes eldnyckel är din.",
      brk10: "Urdraken är död. Rämnan ligger öppen.",
      sealed: "Rämnan är förseglad. Du är Rämnans Förseglare.",
      ajar: "Rämnan står på glänt. Demoner kommer att pröva murarna och colosseumet.",
      'brk2': "Bastionsvadet tar emot dig. Folket ser till dig nu.",
      'rescued': "Överlevande räddade! De är trygga i Bastionsvadet.",
      'brk3': "Vägen är fri. Sunfords folk är i säkerhet.",
      'brk4': "Örtkvinnan ansluter sig till borgen.",
      'brk5': "Kentaurhorden är krossad. Borgen rustar för en belägring.",
    },
  },
  // ─── The intro (#130): its skip, and its narrator's name ───
  chapter: {
    prologue: "Prolog",
    n: "Kapitel {n}"
  },
  intro: {
    narrator: 'Krönikören',
    skip: 'Hoppa över',
    later: 'Några timmar senare…',
    holdKey: 'Håll {key} för att hoppa över',
    holdTouch: 'Håll inne för att hoppa över',
    replay: 'Se introt'
  },
  arena: {
    allWon: 'Alla mytiska priser är dina.',
    needLevel: 'Priset kräver nivå {n}: {item}',
    call: 'Berättelsen är berättad. Bevisa nu ditt build: klättra så högt du kan och vinn de mytiska priserna som ingen annan kan ge dig.',
    prize: 'Du vann {item}!',
    milestone: 'Våg {n}!',
    next: 'Nästa pris vid våg {at}: {item}',
    champion: 'Mästarvåg',
    kind_boss: 'Bossvåg',
    kind_pillars: 'Fallande pelare',
    kind_siege: 'Belägring',
    kind_chariots: 'Stridsvagnar',
    kind_gladiators: 'Skydda gladiatorerna',
    wave: 'Våg {n}'
  },
  sellOre: {
    talk: 'Bra malm, schysst pris. Hur mycket säljer du?',
    lead: 'Välj hur många klumpar av varje malm du säljer. Inget säljs förrän du trycker på Sälj.',
    have: 'Du har {n}',
    each: '{n} guld styck',
    none: 'Ingen',
    all: 'Alla',
    less: '{ore}: en mindre',
    more: '{ore}: en till',
    total: 'Du får: {n} guld',
    sell: 'Sälj',
    selectAll: 'Välj alla',
    empty: 'Du har ingen malm kvar att sälja.'
  },
  smith: {
    why: {
      max: 'Du äger båda, fullt förbättrade.',
      gold: 'Inte tillräckligt med guld.',
      ore: 'Inte tillräckligt med malm.',
      metal: 'Bryt den här malmen först.',
      learn: 'En smed måste lära dig först.'
    },
    stamp: 'Smidd',
    take: 'Ta den',
    worked: '{item} förbättrad till +{n}',
    made: '{item} +{n}',
    grade: {
      perfect: 'Perfekt!',
      great: 'Utmärkt arbete!',
      good: 'Bra arbete',
      poor: 'Grovt arbete'
    },
    hint: 'Tryck på Slå, eller på mellanslag, när glöden är i den heta punkten.',
    strikes: 'Slag {n} av {max}',
    strike: 'Slå!',
    forge: 'Smid',
    gold: '{n} guld',
    nuggets: '{ore}: {have} av {n}',
    master: 'Ett riktigt bra slag ger: {item}.',
    locked: 'Bryt {ore} först för att lära dig vad den kan bli.',
    lead: 'Varje metall du bryter visar vad den kan bli. Slå på glöden där den är hetast: tre slag avgör föremålet.',
    talk: 'Hett järn väntar inte på någon.'
  },
  gameName: 'Battlecross',
  cancel: 'Avbryt',
  close: 'Stäng',
  ok: 'Ok',
  continue: 'Fortsätt',
  onlyAvailableOn: 'Det här spelet finns bara på',
  ui: {
    next: 'Nästa',
    replay: 'Spela igen',
    back: 'Tillbaka',
    play: 'Spela',
    pause: 'Paus',
    menu: 'Meny',
    home: 'Start',
    info: 'Info',
    help: 'Kontroller',
    ok: 'Uppfattat',
    continue: 'Fortsätt'
  },
  hud: {
    equipHint: "Ta på dig din nya utrustning: väskan öppnas här!",
    equipHintLater: "Din nya utrustning passar från nivå {level}: väskan öppnas här!",
    camps: { hollows: "Goblinläger", any: "Fiendeläger" },
    bagKey: "eller tryck {key}",
    level: 'Nv {n}',
    health: 'Hälsa {n} av {max}',
    mana: 'Mana {n} av {max}',
    heat: 'Hetta',
    xp: 'XP',
    gold: '{n} guld',
    potion: 'Hälsodryck ({n} kvar)',
    manaPotion: 'Manadryck ({n} kvar)',
    potionStop: 'Drick en hälsodryck för att fortsätta',
    rollStop: 'Rulla ut ur farozonen!', noFoes: 'Inga fiender i närheten!',
    rollStopKey: 'Mellanslag',
    bagHintFirst: "Öppna väskan och utrustningen från ditt porträtt!",
    bagHint: 'Öppna väskan och utrustningen från ditt porträtt, precis som i staden!',
    bashStop: 'Stoppa attacken med {skill}!',
    'kingPrep': "Goblinkungen är nära! Spendera dina egenskapspoäng och sätt på dig din bästa utrustning.",
    'tapContinue': "Tryck för att fortsätta",
    'clickContinue': "Klicka för att fortsätta",
    minimap: 'Stadskarta: lärare, handlare, smeder och helare',
    minimapOpen: 'Öppna hela stadskartan',
    groups: '{n} av {total} fiendegrupper besegrade',
    wave: 'Våg {n} / {total}',
    roll: 'Rulla',
    elixir: '{name} ({n} kvar)',
    elixirNext: 'Nästa elixir'
  },
  // ─── The fullscreen town map (#244) ───
  townmap: {
    title: 'Stadskarta',
    close: 'Stäng kartan',
    hint: 'Tryck på en ikon för att se vem det är och vad de gör.',
    you: 'Du är här',
    out: 'Vägen ut ur staden',
    walk: 'Gå dit',
    role: { quest: 'Uppdragsgivare', shop: 'Handlare', smith: 'Smed', trainer: 'Klasslärare', healer: 'Helare', alchemist: 'Alkemist', gambler: 'Spelare' },
    about: {
      teaches: 'Lär ut klassen {class}.',
      teachesMany: 'Lär ut flera klasser när deras prov är avklarade.',
      sells: 'Säljer: {slots}.',
      plays: 'Spelar: {game}.',
      quest: 'Har ett uppdrag åt dig. Prata med dem för att ta det.',
      healer: 'Återställer din hälsa.',
      alchemist: 'Brygger drycker och elixir.'
    }
  },
  menu: {
    map: 'Världskarta',
    character: 'Hjälte',
    skills: 'Färdigheter',
    inventory: 'Väska',
    journal: 'Dagbok'
  },
  combat: { guardBreak: "Garden bruten!", bruteTip: "Skölden stoppar slag framifrån. Fortsätt slå för att bryta den, slå bakifrån eller bedöva den!",
    dodge: 'Undvek',
    block: 'Blockerat',
    immune: 'Immun'
  },
  level: {
    exitTitle: "Lämna området?",
    exitLead: "Ljuset tar dig härifrån.",
    exitCage: "Lärarna är fortfarande inlåsta i buren. Vill du gå ändå?",
    exitLesson: "Din gratislektion väntar fortfarande. Vill du gå ändå?",
    'dealCard': "Syndikatets vagn rullar bort med buren.",
    mentorLead: "{name} lär dig {skill}",
    mentorTake: "Ta den",
    mentorTakeSkill: "Ta {skill}",
    stay: "Stanna",
    mine: 'Bryt',
    open: 'Öppna',
    guarded: 'Bevakad',
    locked: 'Låst',
    potion: '+1 dryck',
    manaPotion: '+1 manadryck',
    leave: 'Lämna',
    leaveTeachers: 'Följ lärarna',
    leaveTown: 'Till staden',
    bookLead: 'En färdighetsbok från {school}-skolan! Den lär ut {skill}.',
    bookLearn: 'Lär dig {skill}',
    bookDecline: 'Behöver den inte',
    chestsLeft: 'Här finns fortfarande {n} stängda kistor'
  },
  status: {
    stun: 'Bedövad',
    knockup: 'I luften',
    knockdown: 'Nedslagen',
    stasis: 'Stasis',
    petrify: 'Förstenad',
    frozen: 'Frusen',
    fear: 'Rädd',
    slow: 'Nedsaktad',
    confuse: 'Förvirrad',
    taunt: 'Hånad',
    armorShred: 'Rustning bruten',
    weaken: 'Försvagad',
    vulnerable: 'Sårbar',
    burn: 'Brinner',
    poison: 'Förgiftad',
    bleed: 'Blöder',
    delayed: 'Fördröjd skada',
    haste: 'Hast',
    attackSpeed: 'Snabba attacker',
    damageUp: 'Förstärkt',
    defenseUp: 'Befäst',
    regen: 'Återhämtar',
    lifestealUp: 'Livstjuv',
    invulnerable: 'Osårbar',
    unkillable: 'Odödlig',
    stealth: 'Dold',
    reflect: 'Reflekterar',
    envenom: 'Giftklinga',
    exosuit: 'Exodräkt',
    focus: 'Fokuserad',
    accelerate: 'Accelererad',
    overheat: 'Överhettad',
    enrage: 'Rasande',
    ambush: 'Bakhåll',
    elixirMight: 'Styrkeelixir',
    elixirIron: 'Järnhud',
    elixirSwift: 'Snabbhet',
    elixirMind: 'Klart sinne',
    elixirVigor: 'Livskraft',
    elixirShadow: 'Törstande klinga',
    chi: 'Chi'
  },
  toast: {
    'belt': "Elixirbältet påfyllt: {n}",
    'rout': "Resten flyr!",
    bossJoins: "{boss} ansluter till striden!",
    bossPhase: "{boss} blir vildare! Fas {n}",
    cageLocked: 'Låst. Nyckeln måste finnas någonstans här.',
    cageKey: 'En nyckel! Den måste öppna buren.',
    gateKey: 'En silvernyckel! Den måste öppna porten.',
    kingKey: "Goblinkungens gyllene nyckel! Den öppnar hans fångars bur.",
    bladeUp: "{item}: +{n} skada!",
    hatUp: "{item}: +{n} mana!",
    virtualDex: "Dina {n} oanvända poäng kämpar som Smidighet tills Kungen faller. Använd dem när du vill.",
    kingCageLocked: "Låst. Goblinkungen bär nyckeln.",
    ore: 'Brutet: {n} × {ore}',
    mineBusy: 'Inte med fiender i närheten!',
    pressureUp: 'Dina fiender blir vildare {skulls}',
    pressureDown: 'Dina fiender lättar på trycket {skulls}',
    item: 'Hittade: {item}',
    oreFound: 'Hittade: {n} × {ore}',
    levelUp: 'Nivå {level}! +3 attributpoäng',
    boss: '{boss} dyker upp',
    wave: 'Våg {n}',
    herb: 'Plockade: {plant}',
    piece: 'En bit av skattkartan!'
  },
  coach: {
    move: {
      touch: 'Tryck på marken för att gå dit, eller använd spaken.',
      mouse: 'Klicka på marken för att gå dit, eller styr med rörelsetangenterna.'
    },
    target: {
      touch: 'Tryck på en fiende, eller dra från din hjälte till den, för att anfalla.',
      mouse: 'Klicka på en fiende för att anfalla den.'
    },
    skill: {
      touch: 'Tryck på en färdighet för att använda den på ditt mål.',
      mouse: 'Tryck på en färdighetstangent för att använda den på ditt mål.'
    },
    aim: {
      touch: 'Dra en färdighet ut på fältet för att sikta, och släpp för att kasta.',
      mouse: 'Dra en färdighet ut på fältet för att sikta, och släpp för att kasta.'
    },
    potion: {
      touch: 'Tryck på drycken för att läka dig.',
      mouse: 'Tryck på drycktangenten för att läka dig.'
    },
    mana: {
      touch: 'Tryck på den blå flaskan för att fylla på din mana.',
      mouse: 'Tryck på manadryckens tangent för att fylla på din mana.'
    },
    chest: {
      touch: 'Tryck på en kista för att öppna den.',
      mouse: 'Klicka på en kista för att öppna den.'
    },
    talk: {
      touch: 'Följ spåret till läromästaren och tryck på hen för att prata.',
      mouse: 'Följ spåret till läromästaren och klicka på hen för att prata.'
    },
    teach: {
      touch: 'Tryck på “Kan du lära mig?” för att se vad tränaren lär ut.',
      mouse: 'Klicka på “Kan du lära mig?” för att se vad tränaren lär ut.'
    },
    learn: {
      touch: 'Tryck på en färdighet och sedan på Lär dig.',
      mouse: 'Klicka på en färdighet och sedan på Lär dig.'
    },
    slot: {
      touch: 'Tryck på din nya färdighet och sedan på en plats för att ta den med i striden.',
      mouse: 'Dra din nya färdighet till en plats för att ta den med i striden.'
    },
    equip: {
      touch: 'Tryck på den nya saken, jämför de gröna och röda siffrorna och tryck sedan på dess plats för att ta på dig den.',
      mouse: 'Dra den nya saken till dess plats för att ta på dig den. Gröna siffror går upp, röda går ner.'
    },
    attr: {
      touch: 'Tryck på ett plus för att lägga en attributpoäng.',
      mouse: 'Klicka på ett plus för att lägga en attributpoäng.'
    },
    travel: {
      touch: 'Tryck på nästa plats på kartan och sedan på knappen för att resa dit.',
      mouse: 'Klicka på nästa plats på kartan och sedan på knappen för att resa dit.'
    },
    buy: {
      touch: 'Tryck på en sak för att se priset och sedan på Köp.',
      mouse: 'Klicka på en sak för att se priset och sedan på Köp.'
    },
    exit: {
      touch: 'Tryck på kartknappen för att lämna staden och ge dig av på nästa äventyr.',
      mouse: 'Klicka på kartknappen för att lämna staden och ge dig av på nästa äventyr.'
    },
    roll: {
      touch: 'Tryck på rullknappen för att ta dig ur fara. Inget kan skada dig medan du rullar.',
      mouse: 'Tryck på rulltangenten för att ta dig ur fara. Inget kan skada dig medan du rullar.'
    }
  },
  camp: {
    sealed: '{n} till låses upp efter demonkungen',
    met: 'Skolor mötta: {n}/{total}',
    pick: {
      'buyTitle': "Lär dig en ny förmåga",
      'buyLead': "Varje lärare slåss på sitt eget sätt. Ditt byte räcker till alla tre.",
      title: "Välj en gratis lektion",
      lead: 'Den är gratis. Varje lärare här har sin egen stil, och senare kan du lära dig av alla.',
      learn: 'Lär dig gratis',
      go: 'Gå till {name}',
      style: {
        aegis: 'Stå fast och slå tillbaka',
        pyro: 'Bränn allt inom räckhåll',
        beastcaller: 'Kämpa sida vid sida med dina djur',
        ironmonk: 'Slå med bara nävarna'
      },
      'grows': "Blir till",
      'becomes': { 'aegis': "Med tiden: en mur av heligt ljus som slår tillbaka.", 'pyro': "Med tiden: en eldstorm som bränner hela horder.", 'beastcaller': "Med tiden: en flock vargar, en hök och en björn.", 'ironmonk': "Med tiden: nävar som slår hundra gånger." }
    }
  },
  celebrate: {
    'ransom': "Kungens skatt är din!", kept: "Plundringarna är över!",
    title: 'Grottorna är fria!'
  },
  rebels: {
    toast: {
      guarded: 'Besegra tillsyningsmännen först!',
      freed: 'Grävarna är fria!'
    }
  },
  wanted: { title: "Efterlyst" },
  tricks: { pot: "Kockens gryta läker gänget. Tysta kocken först!", lever: "En spak! Dra i den så rullar stenblocken ner över gänget.", gallery: "Slungare på ställningen, utom räckhåll! Kapa repstolpen så faller de ner." },
  under: {
    'here': "Den är här!", place: "Undervalvet", hop: "Hoppa", hopStop: "En tunna framför! Hoppa över den!", jump: "Hoppa", dynamite: "Dynamit på rälsen! Hoppa!", goal: { corridor: "Följ tunneln och tänd eldskålarna.", ride: "Kliv upp i den främsta vagnen och tryck på Åk!", cart: "Håll i dig! Luta dig åt vänster eller höger för att välja spår vid nästa växel, och hoppa över tunnor och hål.", stash: "Öppna smugglarnas kistor.", rails: "Följ rälsen längre in.", stashDone: "Gömstället är ditt. Följ tunneln längre in.", thieves: "Tjuvar! De vill ha tillbaka sitt gömställe. Slå tillbaka dem!", warden: "Borrmullvaden! Undvik borrarna, håll dig ur stenburen och slå när den kommer upp.", done: "Vägen ut är öppen." }, ride: "Åk", toast: { drop: "Burens golv ger vika: en andra lucka!", purse: "Smugglarnas pung: +{gold} guld", out: "Tunneln kommer upp under smedjan i Sunford." } },
  tusker: { hint: "Locka Tuskers anfall in i en murken pelare!", crash: "Taket störtar ner över kungen!", throne: "Goblinkungens tron: ett stulet vagnssäte på en hög stulet guld, krönt med Tuskers mormors skalle.", throneRuin: "Flisor och mynt: allt som är kvar av Goblinkungens tron." },
  chase: {
    title: "Banditer på vägen!", goal: "Slå tillbaka banditerna!",
    later: "…senare",
    mule: "Mula",
    foes: "{n} av {total} banditer nedslagna",
    hint: { tap: "Klicka på en bandit för att skjuta!", tapTouch: "Tryck på en bandit för att skjuta!", next: "Klicka på nästa bandit!", nextTouch: "Tryck på nästa bandit!", ground: "Mulan har fallit! Slå tillbaka dem!" },
    toast: { reward: "Handlarens tack: {gold} guld", mule: "Banditerna slog ner mulan!" }
  },
  assault: {
    title: 'Belägringen av Grottornas port',
    skipCut: 'Hoppa över scenen',
    skip: 'Hoppa över belägringen',
    goal: 'Bryt porten: fäll båda tornen', ready: 'Redo att besegra Goblinkungen?',
    sally: "Håll linjen! Vakter kvar: {n}",
    breach: 'Porten är öppen!',
    towers: '{n} av {total} torn har fallit',
    hint: {
      levers: 'Dra i en katapults spak, eller gå under stormbocken och knuffa.',
      idle: 'Gå fram till en glödande katapultspak, eller ställ dig under stormbocken för att knuffa den.',
      push: 'Fortsätt! Tryck på valfri rörelsetangent, i valfri riktning, för att knuffa murbrukan snabbare.',
      pushTouch: 'Fortsätt! Rör styrspaken i valfri riktning för att knuffa murbrukan snabbare.'
    },
    toast: {
      tower: 'Ett torn faller!',
      breach: 'Palissaden har fallit. In i Grottorna!',
      sally: "Porten svänger upp: vakterna stormar ut!",
      held: "Linjen håller! Vakterna är slagna.",
      purse: "Vakternas kista: +{gold} guld"
    }
  },
  hoard: { under: "Smugglarnas skatt",
    title: 'Kungens skatt',
    lead: 'Välj en utrustningsdel att behålla.',
    best: 'Bäst match',
    pick: 'Välj en pjäs',
    take: 'Ta {item}',
    open: 'Tom plats',
    over: 'Slår din {item}'
  },
  'kingCall': {
    'lead': "Hans plundrare anfaller staden gång på gång. Ska du möta honom?",
    'gift': "Gåvor från {who} om du går nu:",
    'stay': "Stanna i staden", 'woods': "Vill du ge dig av till Viskande skogen nu?"
  },
  arenaUnlock: {
    'onTitle': "Vägen ligger öppen!",
    'onBody': "Din berättelse fortsätter på vägen framåt.",
    title: "Två vägar ligger öppna!",
    body: "Följ berättelsen in i skogen, eller testa din skicklighet mot horder av monster på arenan.",
    go: 'Till Kolosseum',
    woods: 'In i Viskande skogen', why: 'Mara skickar mig nog till Viskande skogen härnäst.', mara: 'Återvänd till Mara i Sunford'
  },

  goal: {
    'chest': "Öppna kistan",
    'thief': "Fånga tjuven!",
    'smith': "Besök {who} för bättre utrustning",
    'king': "Besegra Goblinkungen",
    camp: { hollows: "Besegra nästa goblinläger", any: "Besegra nästa fiendeläger" },
    dummy: 'Slå ner övningsdockan',
    clear: 'Rensa {place}',
    boss: 'Besegra {foe}',
    find: 'Hitta fångarna',
    accompany: "Följ med lärarna till staden.",
    choice: 'Gå till Mara i Sunford, eller besegra Goblinkungen i Goblinhålorna.',
    rescue: 'Rädda fångarna',
    exit: "Lämna området",
    wave: 'Överlev vågorna',
    trainer: 'Prata med en läromästare',
    learn: 'Lär dig en färdighet',
    points: 'Fördela dina poäng',
    leave: 'Ge dig av mot {place}',
    travel: 'Res till {place}',
    decide: 'Gör ditt val',
    explore: 'Utforska riket',
    mara: '{who} känner vägen framåt',
    fight: 'Vinn striden',
    show: 'Visa mig vägen: {goal}',
    escort: 'Vakta karavanen'
  },
  node: {
    'bastion': {
      'name': "Bastionsvadet",
      'desc': "En gammal gränsborg, de sista murarna som står kvar. De överlevande samlas här.",
    },
    sunford: {
      name: 'Sunford',
      desc: 'En bondby vid slättens kant. Ett hem, en smed och två läromästare.'
    },
    plains: {
      name: 'Sunfordslätten',
      desc: 'Goblins, vargar och banditer ger sig på karavanerna längs den öppna vägen.'
    },
    hollows: {
      name: 'Goblinhålorna',
      desc: 'Grottorna under kullarna. Längst ner håller Goblinkungen hov.'
    },
    arena: {
      name: 'Colosseum',
      desc: 'Våg efter våg, var och en svårare än den förra. Hur långt kan du klättra? En ny topplista varje måndag.'
    },
    woods: {
      name: 'Viskande skogen',
      desc: 'Gamla träd som går, och spindlar som spinner mellan dem.'
    },
    outskirts: {
      name: 'Oakhavens utkanter',
      desc: 'De brinnande gårdarna utanför Oakhaven. En krigsherres armé står vid porten.'
    },
    oakhaven: {
      name: 'Oakhaven',
      desc: 'En muromgärdad handelsstad. Vad den blir är upp till dig.'
    },
    crags: {
      name: 'Askklipporna',
      desc: 'Svart klippa och öppen eld. Kultister matar lågorna.'
    },
    mines: {
      name: 'Ironholds gruvor',
      desc: 'Dvärgarna grävde för djupt och väckte något som lyser.'
    },
    ironhold: {
      name: 'Ironhold',
      desc: 'Smedjestaden i berget. Här hamras rikets bästa stål.'
    },
    tundra: {
      name: 'Frostbettstundran',
      desc: 'En vit ödemark där jättar går och de döda inte ligger kvar.'
    },
    temple: {
      name: 'Sjunkna templet',
      desc: 'Nagernas dränkta salar, och ett orakel som ser varje slut.'
    },
    citadel: {
      name: 'Tomhetens citadell',
      desc: 'En fästning som inte fanns där i fjol. Dess murar surrar.'
    },
    peak: {
      name: 'Draktoppen',
      desc: 'Wyverner kretsar kring toppen. Något mycket större sover på den.'
    },
    fortress: {
      name: 'Fasans fästning',
      desc: 'Ärkedemonens säte, och tronen som varje fraktion vill ha.'
    },
    rift: {
      name: 'Tomhetsrevan',
      desc: 'Såret som demonerna kom igenom. Tomhetsfursten väntar på andra sidan.'
    },
    silverbridge: {
      name: 'Silverbridge',
      desc: 'Den stora flodstaden på den gamla stenbron. En mästare för varje klass undervisar här.'
    }
  },
  map: {
    title: 'Riket',
    town: 'Stad',
    levels: 'Nv {min}–{max}',
    arenaBest: 'Bäst: våg {n}',
    travel: 'Res',
    again: 'Igen',
    enter: 'Gå in',
    fight: 'Strid',
    back: 'Till staden',
    locked: 'Rensa ett angränsande område för att öppna vägen.',
    lockedArena: 'Portarna öppnas när saken med Goblinkungen är avklarad.',
    lockedRift: 'Den öppnas när tronen i Fasans fästning har fått sitt avgörande.',
    invaded: 'Invaderad',
    invadedDesc: 'Demoner härskar över detta land. Deras pyloner får fiender i närheten att slå hårdare, rämnans ärr bränner och saktar ner, och varje fiende som besegras här är värd mer.',
    lockedInvaded: 'Demonerna håller den hårt. Ta först tillbaka {zone}.',
    danger: {
      '1': 'Lite över din nivå.',
      '2': 'Farligt på din nivå.',
      '3': 'Långt över din nivå.'
    },
    questOpen: '{quest}: ett beslut väntar här.',
    questDone: '{quest}: {choice}',
    trainer: 'Dold läromästare: {cls}',
    new: 'Ny',
    trueTest: 'Det sanna provet',
    skip: 'Tryck för att hoppa över',
    compass: {
      n: 'N',
      e: 'Ö',
      s: 'S',
      w: 'V'
    },
    region: {
      vale: 'Solängsdalen',
      hills: 'Goblinkullarna',
      peaks: 'Järntopparna',
      ash: 'Asklanden',
      frost: 'Frostmarken',
      fields: 'De gyllene fälten',
      mere: 'Nagasjön',
      reach: 'Tomhetsrymden',
      dread: 'Fasalanden',
      sea: 'Safirhavet',
      bay: 'Handlarnas vik'
    },
    walkTouch: 'Tryck på kartan för att gå dit, eller styr med spaken',
    walkMouse: 'Klicka på kartan för att gå dit, eller styr med {keys}'
  },
  encounter: {
    kicker: 'På vägen',
    title: {
      fight: 'Bakhåll!',
      elite: 'En mästare spärrar vägen!',
      chest: 'En kista i gräset!',
      merchant: 'En kringresande handlare'
    },
    result: 'På vägen nära {place}',
    gold: '+{n} guld',
    xp: '+{n} XP'
  },
  travel: {
    to: 'Reser till',
    loading: 'Laddar'
  },
  attr: {
    str: {
      name: 'Styrka',
      short: 'STY',
      desc: 'Närstridskraft, blockchans, tung rustning.'
    },
    dex: {
      name: 'Smidighet',
      short: 'SMI',
      desc: 'Kritiska träffar, attack- och rörelsefart.'
    },
    int: {
      name: 'Intelligens',
      short: 'INT',
      desc: 'Trollkraft, mana, elementmotstånd.'
    },
    end: {
      name: 'Uthållighet',
      short: 'UTH',
      desc: 'Hälsa, återhämtning, rustning, motstånd mot bedövning.'
    },
    skl: {
      name: 'Teknik',
      short: 'TEK',
      desc: 'Kritisk skada, nedkylning, avståndsvapen.'
    },
    cha: {
      name: 'Karisma',
      short: 'KAR',
      desc: 'Tjänare, butikspriser, belöningar, samtalsval.'
    }
  },
  stat: {
    damage: 'Skada',
    health: 'Hälsa',
    mana: 'Mana',
    armor: 'Rustning',
    resist: 'Motstånd',
    crit: 'Krit. chans',
    critDamage: 'Krit. skada',
    attackSpeed: 'Attackfart',
    moveSpeed: 'Rörelsefart',
    cdr: 'Kortare nedkylning',
    block: 'Block',
    dodge: 'Undvik',
    hpRegen: 'Hälsa / s'
  },
  statinfo: {
    h: { does: 'Vad den gör', fights: 'I strid', source: 'Varifrån den kommer', synergy: 'Synergier' },
    cap: 'Över 300 i ett attribut räknas varje extra poäng som hälften.',
    src: { points: 'Attributpoäng', level: 'Nivåer', gear: 'Utrustning', passive: 'Passiva färdigheter', forge: 'Smide', blessing: 'Fraktionens välsignelse', elixir: 'Elixir', weapon: 'Val av vapen' },
    str: { does: 'Kraften i din arm. Svärd, yxor, hammare och bara nävar slår för 6 + 1,6 × STY, och STY-färdigheter växer på samma sätt.', fights: 'Varje poäng ger {block}% blockchans (en blockad träff gör bara 40%) och {plate}% av din plåtrustning som extra rustning.', synergy: 'Bäst med plåtrustning, sköldar och UTH för en tank. En enda poängpool driver både dina basattacker och dina STY-färdigheter.' },
    dex: { does: 'Fart och precision. Höjer kritchans, attackhastighet och rörelsehastighet; dolkar skalar med SMI.', fights: 'Per poäng: +{crit}% kritchans, +{as}% attackhastighet, +{ms}% rörelsehastighet. En dolk eller pistol med fri andra hand ger ett uppföljande slag värt 10% + {dual}% per poäng av en träff.', synergy: 'Krit behöver TEK för sin skada. Fler hugg ger fler kritkast och mer livstjuvning, och fart tar dig bakom fienderna, där träffar gör 25% mer.' },
    int: { does: 'Magi. Stavar och trollstavar skalar med INT, liksom INT-färdigheter.', fights: 'Per poäng: +{mana} max mana, +{manaRegen} mana per sekund och +{res}% motstånd mot elementär- och magiskada (max {capRes}%).', synergy: 'Mana driver varje aktiv färdighet, så para ihop den med TEK för kortare återhämtning. Motstånd täcker det rustning inte klarar; lägg till UTH för fullt försvar.' },
    end: { does: 'Hur mycket stryk du tål. Den största källan till ditt liv.', fights: 'Per poäng: +{hp} max liv, +{hpRegen} liv per sekund, +{armor} rustning och {stun}% kortare bedövningar och frysningar (max {capStun}%).', synergy: 'Rustning stoppar bara fysiska träffar, så lägg till INT mot magi. Procentuella livbonusar på utrustning multiplicerar det UTH ger.' },
    skl: { does: 'Hantverk och finess. Höjer kritskada och minskad återhämtning; skjutvapen och kanoner skalar med TEK.', fights: 'Per poäng: +{cd}% kritskada (max {capCritDmg}%) och {cdr}% minskad återhämtning (max {capCdr}%).', synergy: 'Kritskada behöver kritchans från SMI. Kortare återhämtning förbrukar mana snabbare, så para ihop med INT eller manautrustning.' },
    cha: { does: 'Inflytande bortom svärdsarmen. Hantlangare slår hårdare, butiker säljer billigare och uppdrag betalar mer.', fights: 'Per poäng: +{minion}% skada från hantlangare, {disc}% rabatt i butiker (max {capDisc}%), +{reward}% uppdragsbelöning och fler dialogval.', synergy: 'Sammankallar- och djurbyggen hämtar sin skada från KAR. Guld som sparas i butiker betalar smide och färdigheter.' },
    damage: { does: 'En basattack före krit och rustning: 6 + 1,6 × attributet ditt vapen använder, skalat av nivå och utrustning.', fights: 'Färdigheter tillämpar sin egen procent på samma kraft. Rustning eller motstånd skär sedan ner den; krit och träffar bakifrån (+25%) höjer den.', synergy: 'Matcha vapen och attribut: STY för svärd, yxor och hammare, SMI för dolkar, INT för stavar och trollstavar, TEK för skjutvapen och kanoner.' },
    health: { does: 'Hur mycket du tål innan du faller: {hpBase} + {hpLevel} per nivå + {hp} per UTH-poäng, plus utrustning.', fights: 'Rustning och motstånd krymper varje träff; livet avgör hur många träffar du överlever. Vid 0 faller du.', synergy: 'Regeneration och livstjuvning är värda mer med en stor pool, och rustning får varje livspoäng att räcka längre.' },
    mana: { does: 'Betalar aktiva färdigheter: 30 + {manaLevel} per nivå + {mana} per INT-poäng, plus utrustning.', fights: 'Utan mana fungerar bara basattacker. Den fylls på av sig själv, snabbare med nivå och INT.', synergy: 'Minskad återhämtning gör att du gör av med den snabbare; manarabatter och INT-regeneration hänger med.' },
    armor: { does: 'Minskar fysisk skada med rustning ÷ (rustning + 60 + 12 × angriparens nivå).', fights: 'Fiender på högre nivå tar sig lättare igenom rustning. Den minskar aldrig magisk eller elementär skada, och rustningsbrytande effekter sänker den.', synergy: 'STY gör plåt mer värd, UTH ger fast rustning och procentuella rustningsbonusar multiplicerar summan.' },
    resist: { does: 'Minskar icke-fysisk skada (eld, frost, helig, magi) med denna procent.', fights: 'Besvärjelser och elementära utbrott ignorerar rustning; bara motstånd och skademinskning krymper dem. Det hjälper aldrig mot vapenträffar.', synergy: 'Para ihop med rustning för full täckning. Bara INT höjer det: {res}% per poäng (max {capRes}%).' },
    crit: { does: 'Chansen att en attack eller färdighet blir kritisk och gör din kritskada: 5% + {crit}% per SMI-poäng (max {capCrit}%).', fights: 'Skada över tid kan inte krita. Ett slag efter en rökbomb är alltid kritiskt.', synergy: 'Mest värt med hög kritskada (TEK) och snabba attacker (SMI); viss utrustning ger kritchans bara åt besvärjelser.' },
    critDamage: { does: 'Hur mycket en krit gör: 150% + {cd}% per TEK-poäng (max {capCritDmg}%).', fights: 'Den multiplicerar hela träffen, innan rustning och motstånd tar sin del.', synergy: 'Värdelös utan kritchans (SMI): de två multipliceras med varandra.' },
    attackSpeed: { does: 'Hur snabbt du attackerar: 100% + {as}% per SMI-poäng (max {capAs}%), ovanpå vapnets eget tempo.', fights: 'Fler träffar ger mer skada, fler kritkast och fler träffeffekter som livstjuvning. Tunga vapen svingas långsammare.', synergy: 'Dolkar och pistoler vinner mest; kritchans multiplicerar de extra träffarna.' },
    moveSpeed: { does: 'Hur snabbt du springer: 4,3 × (1 + {ms}% per SMI-poäng), upp till ×{capMs}.', fights: 'Undvik annonserade attacker, håll närstridsfiender på avstånd, nå en fiendes rygg (+25% skada) och fly. Nedsaktningar och bedövningar sänker den.', synergy: 'Utmärkt med avståndsvapen och dolkar; fartutrustning och elixir staplas med SMI.' },
    cdr: { does: 'Förkortar varje färdighets återhämtning med denna procent: {cdr}% per TEK-poäng (max {capCdr}%).', fights: 'Fler kast per strid och snabbare kombon. Den gör inte färdigheter billigare: mana måste fortfarande betala dem.', synergy: 'Para ihop med INT för manan. Hårt slående färdigheter med lång återhämtning vinner mest.' },
    block: { does: 'Chans att blockera en fysisk vapenträff: {block}% per STY-poäng plus utrustning (max {capBlock}%).', fights: 'Ett block sänker träffen till 40% skada, och rustning gäller fortfarande efteråt. Färdigheter, skada över tid och magi kan inte blockeras, och bedövad kan du inte blockera.', synergy: 'Sköldar och STY; viss utrustning reflekterar skada vid block. Den staplas med undvikande och rustning.' },
    dodge: { does: 'Chans att helt undvika en vapenträff. Inget attribut höjer den: bara utrustning och passiva (max {capDodge}%).', fights: 'Ett undvikande gör ingen skada alls, och viss utrustning ger hastighet efteråt. Bedövad eller frusen kan du inte undvika.', synergy: 'Det slås före blocket, så de staplas; rustning täcker det som tar sig igenom.' },
    hpRegen: { does: 'Liv som återställs varje sekund: {hpRegen} per UTH-poäng, plus utrustning.', fights: 'Ett långsamt rinnande: det spelar roll i långa strider och när du är skadad och ännu inte läkt.', synergy: 'Drycker och livstjuvning läker i skurar; regeneration är det jämna golvet under dem.' },
  },
  quickSell: { title: 'Snabbförsäljning', lead: 'Tömma väskan bit för bit? Sälj på stället i stället:', click: 'Klicka', shift: 'Sälj biten direkt, utan extra steg.', toggle: 'Slå på den ovanför väskan, så säljer varje tryck på en bit den.', undo: 'Sålt för mycket? Köp tillbaka från återköpsraden tills du lämnar butiken. Utrustning du bär säljs aldrig.', space: 'Tryck på mellanslag för att stänga', hint: 'Skift + klick på en bit säljer den direkt' },
  arenaStart: { title: 'Var börjar du?', lead: 'Ditt bästa i kolosseum är våg {best}. Börja längre upp eller från början?', why: 'Den föreslagna vågen kommer från din bästa våg, dina attribut, dina högnivåfärdigheter och dina passiva.', from: 'Börja vid våg {n}', fromOne: 'Från våg 1' },
  sheet: {
    points: '{n} poäng att fördela',
    raise: 'Höj {attr}',
    maxLevel: 'Högsta nivån nådd',
    next: 'Nästa poäng:'
  },
  heroChoice: {
    clickToStart: 'Klicka för att börja',
    tapToStart: 'Tryck för att börja',
    title: 'Välj din hjälte',
    boy: 'Spela som pojken',
    girl: 'Spela som flickan',
    switch: 'Din hjälte'
  },
  skills: {
    active: 'Aktiva färdigheter',
    passive: 'Passiva färdigheter',
    known: 'Inlärda',
    none: 'Inget inlärt än. Leta upp en läromästare i en stad.',
    emptySlot: 'Tom plats {n}',
    slotLocked: 'Låst: öppnas på nivå {n}',
    equip: 'Sätt i',
    remove: 'Ta bort',
    unmet: 'Du uppfyller inte längre kraven.',
    how: 'Tryck på en färdighet och sedan på en plats, eller dra dit den. Dra bort den från en plats för att ta ut den.',
    howSlot: 'Tryck nu på en plats för att sätta i den.',
    classCount: '{cls}: {n} av {total} inlärda',
    filter: { button: 'Filter', title: 'Filterresultat', found: 'Träffar: {n}', none: 'Ingen färdighet matchar filtret.', clear: 'Rensa', type: 'Typ', scales: 'Skalar med' },
    hint: {
      find: 'Hitta läraren',
      met: 'Lär dig den av {name} i {place}.',
      unmet: 'En läromästare i {place} lär ut den här.'
    }
  },
  class: {
    // ── The prestige classes (afterplay phase 10) ──
    'demonhunter': { 'name': "Demonjägare", 'desc': "Skugga och heligt ljus, svurna åt ett enda byte. Märker demoner, och de märkta faller fort." },
    'dragoon': { 'name': "Dragon", 'desc': "Vind under stövlarna, en sköld på armen. Hoppar ner från himlen och spetsar hela led." },
    'hexsmith': { 'name': "Förbannelsesmed", 'desc': "Eterhantverk närt med blod. Bygger torn som suger fienden tom för att läka smeden." },
    'tidecaller': { 'name': "Tidvattenkallare", 'desc': "Frost och element hällda i havet. Vågor som kastar fiender bakåt och dränker dem." },
    aegis: {
      name: 'Aegisriddare',
      desc: 'Sköld och heligt stål. Tar smällarna så att ingen annan behöver.'
    },
    shadow: {
      name: 'Skuggklinga',
      desc: 'Kliver ur mörkret, hugger bakifrån och är borta.'
    },
    pyro: {
      name: 'Pyromantiker',
      desc: 'Eld är svaret på varje fråga. Bränn dem, och spräng dem sedan.'
    },
    sovereign: {
      name: 'Storsuverän',
      desc: 'Varför slåss ensam? Frammana vakter och för befäl över dem.'
    },
    chrono: {
      name: 'Kronovävare',
      desc: 'Stoppar fiender i tiden, snabbar upp allierade och gör misstag ogjorda.'
    },
    blood: {
      name: 'Blodalkemist',
      desc: 'Betalar med hälsa för kraft, och dricker tillbaka den ur fienden.'
    },
    aether: {
      name: 'Etertekniker',
      desc: 'Bössor, kanontorn och en hettamätare. Släpp ut hettan innan den låser dig.'
    },
    geo: {
      name: 'Geomantiker',
      desc: 'Reser murar och spikar, och bryter upp själva marken.'
    },
    windrunner: {
      name: 'Vindlöpare',
      desc: 'En båge och vinden i ryggen. Skjut, rusa och stå aldrig still.'
    },
    frostwarden: {
      name: 'Frostväktare',
      desc: 'En isklinga och ett kallt hjärta. Sakta ner dem, frys dem och krossa dem sedan.'
    },
    lightbringer: {
      name: 'Ljusbringare',
      desc: 'Ljus som läker vänner och bländar fiender. Stå i det, så kan ingenting stoppa dig.'
    },
    beastcaller: {
      name: 'Djurkallare',
      desc: 'En vargflock, en björn och en hök slåss vid din sida. Kalla på dem och för befäl över dem.'
    },
    elementalist: {
      name: 'Elementmagiker',
      desc: 'Eld, frost, blixt och sten. Blanda dem, så sätter varje element igång nästa.'
    },
    soulwarden: {
      name: 'Själaväktare',
      desc: 'Besegrade fiender reser sig som vänliga andar, slåss vid din sida och går sedan hem och vilar.'
    },
    ironmonk: {
      name: 'Järnmunk',
      desc: 'Bara händer, snabba fötter. Varje slag samlar chi; lägg allt på ett mäktigt slag.'
    },
    bard: {
      name: 'Bard',
      desc: 'Sånger som lyfter ditt lag, och melodier som söver fienden eller får dem att anfalla varandra.'
    }
  },
  skill: {
    // ── The prestige classes (afterplay phase 10) ──
    'timeShear': { 'name': "Tidssnitt", 'desc': "Riv upp tiden på en punkt: {dmg}% Intelligensskada inom {radius} m och {slow}% nedsaktning i {dur}s." },
    'temporalMastery': { 'name': "Tidsbehärskning", 'desc': "{cdr}% kortare återhämtningstid och +{dodge}% undvikande." },
    'echoVolley': { 'name': "Ekosalva", 'desc': "En tidsexplosion på {dmg}% Intelligensskada inom {radius} m; {delay}s senare upprepar ett eko den med {echo}% styrka." },
    'stasisField': { 'name': "Stasisfält", 'desc': "Frys allt inom {radius} m i {stun}s; fiender tar {vuln}% mer skada i {dur}s." },
    'eternalMoment': { 'name': "Evigt ögonblick", 'desc': "+{crit}% kritisk chans för besvärjelser och {cdr}% kortare återhämtningstid." },
    'timeCollapse': { 'name': "Tidskollaps", 'desc': "Efter {delay}s viks tiden ihop på en punkt: {dmg}% Intelligensskada inom {radius} m och {stun}s bedövning." },
    'bloodTide': { 'name': "Blodflod", 'desc': "Kostar {hp}% av din hälsa. En karmosinröd våg: {dmg}% Uthållighetsskada inom {radius} m; du läker {heal}% av den utdelade skadan." },
    'crimsonVigor': { 'name': "Karmosinröd kraft", 'desc': "+{hp}% maximal hälsa och +{regen} hälsa per sekund." },
    'leechingMist': { 'name': "Blodsugande dimma", 'desc': "Kostar {hp}% av din hälsa. En blodig dimma: {dmg}% Intelligensskada inom {radius} m, {bleed}% blödning över {dur}s; du läker {heal}% av den utdelade skadan." },
    'sanguineAegis': { 'name': "Blodsegis", 'desc': "Kostar {hp}% av din hälsa. En sköld på {shield}% av din hälsa och {def}% mindre skada i {dur}s." },
    'bloodPact': { 'name': "Blodspakt", 'desc': "+{dmg}% skada under 30% hälsa och {reduce}% mindre skada." },
    'exsanguinate': { 'name': "Förblöda", 'desc': "Kostar {hp}% av din hälsa. Tappa en fiende: {dmg}% Intelligensskada och {bleed}% blödning över {dur}s; läker dig för {heal}% av din hälsa." },
    'plasmaCannon': { 'name': "Plasmakanon", 'desc': "Ett plasmaskott: {dmg}% Skicklighetsskada inom {radius} m. Bygger upp {heat} hetta." },
    'overclock': { 'name': "Överklocka", 'desc': "+{dmg}% skada och {cdr}% kortare återhämtningstid." },
    'droneSwarm': { 'name': "Drönarsvärm", 'desc': "Drönare kretsar runt dig: {dmg}% Skicklighetsskada inom {radius} m, {hits} gånger. Bygger upp {heat} hetta." },
    'gravityWell': { 'name': "Gravitationsbrunn", 'desc': "En gravitationsbrunn: {dmg}% Skicklighetsskada inom {radius} m, {slow}% nedsaktning i {dur}s och {stun}s bedövning." },
    'quantumLens': { 'name': "Kvantlins", 'desc': "+{crit}% kritisk chans och +{critDmg}% kritisk skada." },
    'ionStorm': { 'name': "Jonstorm", 'desc': "En åskstorm över {radius} m: {strikes} slag på {dmg}% Skicklighetsskada, vart och ett bedövar i {stun}s." },
    'aftershock': { 'name': "Efterskalv", 'desc': "Marken skakar: {dmg}% Styrkeskada inom {radius} m och {slow}% nedsaktning i {dur}s." },
    'graniteSoul': { 'name': "Granitsjäl", 'desc': "+{armor}% rustning och +{hp}% maximal hälsa." },
    'crystalLance': { 'name': "Kristallans", 'desc': "En kristallans för {dmg}% Styrkeskada; fienden tar {vuln}% mer skada i {dur}s." },
    'mountainsEmbrace': { 'name': "Bergets famn", 'desc': "En stensköld på {shield}% av din hälsa och {def}% mindre skada i {dur}s." },
    'worldShaper': { 'name': "Världsformare", 'desc': "+{boss}% skada mot bossar och {reduce}% mindre skada." },
    'cataclysmQuake': { 'name': "Katastrofskalv", 'desc': "Jorden brister {hits} gånger: {dmg}% Styrkeskada inom {radius} m vardera; den första bedövar i {stun}s." },
    'zephyrBarrage': { 'name': "Sefirsalva", 'desc': "Ett pilregn över en punkt: {dmg}% färdighetsskada inom {radius} m och {slow}% nedsaktning i {dur}s." },
    'tailwindSoul': { 'name': "Medvindens själ", 'desc': "+{move}% rörelsehastighet och +{speed}% attackhastighet." },
    'cycloneRip': { 'name': "Cyklonrivning", 'desc': "En virvelvind rasar kring dig: {dmg}% skicklighetsskada inom {radius} m, fiender slungas upp i luften i {air}s." },
    'galeVeil': { 'name': "Stormslöja", 'desc': "Vinden omsluter dig: +{haste}% rörelsehastighet och {def}% mindre skada i {dur}s." },
    'stormsEye': { 'name': "Stormens öga", 'desc': "+{crit}% chans till kritiskt slag och +{boss}% skada mot bossar." },
    'hurricaneRain': { 'name': "Orkanregn", 'desc': "En orkan av pilar över {radius} m: {strikes} vindkast på {dmg}% färdighetsskada, varje slungar upp fiender i luften i {air}s." },
    'glacierSlam': { 'name': "Glaciärsmäll", 'desc': "Slå i marken: {dmg}% styrke-frostskada inom {radius} m och {slow}% nedsaktning i {dur}s." },
    'permafrostSoul': { 'name': "Permafrostens själ", 'desc': "+{bonus}% skada mot nedkylda fiender och {reduce}% mindre skada." },
    'iceComet': { 'name': "Iskomet", 'desc': "En iskomet slår ner på en fiende: {dmg}% intelligens-frostskada inom {radius} m och {freeze}s frysning." },
    'frozenBulwark': { 'name': "Frusen bastion", 'desc': "En sköld på {shield}% av din hälsa och {def}% mindre skada i {dur}s." },
    'winterbound': { 'name': "Vinterbunden", 'desc': "{cut}% kortare bedövningar och +{hp}% maximal hälsa." },
    'whiteout': { 'name': "Vit storm", 'desc': "En snöstorm inom {radius} m: {dmg}% intelligens-frostskada och {freeze}s frysning." },
    'divineSmite': { 'name': "Gudomligt straff", 'desc': "Straffa en fiende med {dmg}% intelligens-helig skada; den gör {weaken}% mindre skada i {dur}s." },
    'radiantAura': { 'name': "Strålande aura", 'desc': "+{heal}% helningskraft och {reduce}% mindre skada." },
    'cleansingNova': { 'name': "Renande nova", 'desc': "En ljusvåg: allierade inom {radius} m läker {heal}% av sin hälsa; fiender tar {dmg}% karisma-helig skada." },
    'consecration': { 'name': "Helgelse", 'desc': "Helga marken i {dur}s: varje sekund {dmg}% intelligens-helig skada inom {radius} m, och du läker {heal}% av din hälsa medan du står i den." },
    'zealotsFaith': { 'name': "Nitälskarens tro", 'desc': "+{crit}% chans till kritiskt slag med trollformler och +{heal}% helningskraft." },
    'solarJudgment': { 'name': "Solens dom", 'desc': "Efter {delay}s faller solen över en punkt: {dmg}% intelligens-helig skada inom {radius} m; fiender gör {weaken}% mindre skada i {dur}s." },
    'rendingPounce': { 'name': "Sliter hoppet", 'desc': "Hoppa på en fiende: {dmg}% karismaskada och blödning på {bleed}% under {dur}s." },
    'primalBond': { 'name': "Urband", 'desc': "Dina best har +{hp}% hälsa och +{dmg}% skada." },
    'thunderStampede': { 'name': "Dånande stormlöpning", 'desc': "En hjord stormar längs linjen: {dmg}% karismaskada, fiender faller omkull i {down}s." },
    'summonPack': { 'name': "Kalla på flocken", 'desc': "Kalla fram {wolves} vargar och {bears} björn som strider i {dur}s." },
    'apexPredator': { 'name': "Toppredator", 'desc': "Dina best attackerar {speed}% snabbare och gör +{dmg}% skada." },
    'spiritOfTheWild': { 'name': "Vildmarkens ande", 'desc': "I {dur}s läks du och din flock inom {radius} m helt, gör +{atk}% skada och rör er {move}% snabbare." },
    'pyroclasm': { 'name': "Pyroklasm", 'desc': "Eld bryter ut på en punkt: {dmg}% intelligensskada inom {radius} m, brinner {burn}% under {burnDur}s." },
    'elementalAttunement': { 'name': "Elementär inställning", 'desc': "+{crit}% chans till kritiskt slag med trollformler och +{dmg}% skada." },
    'stormcall': { 'name': "Stormrop", 'desc': "En storm över {radius} m: {strikes} blixtnedslag på {dmg}% intelligensskada, varje bedövar i {stun}s." },
    'primordialSurge': { 'name': "Urkraftsvåg", 'desc': "Elementen svarar dig: +{atk}% skada och +{haste}% rörelsehastighet i {dur}s." },
    'arcaneMastery': { 'name': "Arkan mästerskap", 'desc': "{cdr}% kortare nedkylningar och {mana}% billigare trollformler." },
    'elementalCataclysm': { 'name': "Elementär katastrof", 'desc': "Eld och is på en gång inom {radius} m: {dmg}% intelligensskada, brinner {burn}% under {burnDur}s och {freeze}s frysning." },
    'soulRend': { 'name': "Själsrivning", 'desc': "Riv en fiendes själ: {dmg}% intelligensskada och {fear}s rädsla." },
    'graveBond': { 'name': "Gravens band", 'desc': "Dina andar har +{hp}% hälsa och +{dmg}% skada." },
    'spectralLegion': { 'name': "Spöklegion", 'desc': "Res upp till {max} fallna fiender inom {radius} m som andar i {life}s." },
    'wailOfTheDamned': { 'name': "De fördömdas klagan", 'desc': "En klagan inom {radius} m: {dmg}% intelligensskada, {fear}s rädsla, och fiender gör {weaken}% mindre skada i {dur}s." },
    'eternalVigil': { 'name': "Evig vaka", 'desc': "{cdr}% kortare nedkylningar och {reduce}% mindre skada." },
    'reapersHarvest': { 'name': "Skördemannens skörd", 'desc': "En skörd inom {radius} m: {dmg}% intelligensskada, du läker {heal}% av din hälsa för varje träffad fiende, och upp till {max} fallna fiender reser sig som andar i {life}s." },
    'dragonFist': { 'name': "Drakens näve", 'desc': "Ett drakblixtsnabbt slag på {dmg}% skicklighetsskada. Bygger {chi} chi." },
    'stillWaters': { 'name': "Stilla vatten", 'desc': "+{dodge}% undvikande och {reduce}% mindre skada." },
    'stormOfBlows': { 'name': "Slagstorm", 'desc': "En slagstorm inom {radius} m: {hits} slag på {dmg}% skicklighetsskada. Bygger {chi} chi." },
    'diamondBody': { 'name': "Diamantkropp", 'desc': "En sköld på {shield}% av din hälsa och {def}% mindre skada i {dur}s." },
    'zenMind': { 'name': "Zensinne", 'desc': "+{crit}% chans till kritiskt slag och {cdr}% kortare nedkylningar." },
    'celestialPalm': { 'name': "Himmelsk handflata", 'desc': "Spendera all chi i ett handflatsslag: {dmg}% skicklighetsskada inom {radius} m, +{per}% per spenderad chi, och fiender faller omkull i {down}s." },
    'discordantChord': { 'name': "Disharmoniskt ackord", 'desc': "Ett skärande ackord inom {radius} m: {dmg}% karismaskada; fiender gör {weaken}% mindre skada i {dur}s." },
    'bravura': { 'name': "Bravur", 'desc': "Sånger varar {pct}% längre och nedkylningar är {cdr}% kortare." },
    'anthemOfWar': { 'name': "Krigshymn", 'desc': "En krigssång på {dur}s: du och allierade inom {radius} m gör +{dmg}% skada och rör er {speed}% snabbare." },
    'sirenSong': { 'name': "Sirensång", 'desc': "En förtrollande sång inom {radius} m: {dmg}% karismaskada, och fiender är förtrollade i {charm}s." },
    'maestro': { 'name': "Maestro", 'desc': "+{dmg}% skada och sånger varar {pct}% längre." },
    'magnumOpus': { 'name': "Mästerverk", 'desc': "En sång på {dur}s: allierade inom {radius} m får +{buff}% hastighet, skada och försvar. Det sista ackordet gör {dmg}% karismaskada och förtrollar fiender i {charm}s." },
    'earthsplitter': { 'name': "Jordklyvaren", 'desc': "Slå i marken: {dmg}% Styrka-skada inom {radius} m, {stun}s bedövning och en hård knuff." },
    'ironResolve': { 'name': "Järnvilja", 'desc': "+{hp}% maximal hälsa och {reduce}% mindre skada." },
    'guardiansVow': { 'name': "Väktarens ed", 'desc': "En sköld på {shield}% av din hälsa och {def}% mindre skada i {dur}s." },
    'judgmentHammer': { 'name': "Domens hammare", 'desc': "Ett krossande slag för {dmg}% Styrka-skada: läker dig med {heal}% av din hälsa och försvagar fienden med {weak}% i {dur}s." },
    'undyingBastion': { 'name': "Odödlig bastion", 'desc': "+{block}% blockchans och {reduce}% mindre skada under 30% hälsa." },
    'crusadersWrath': { 'name': "Korsfararens vrede", 'desc': "I {dur}s: +{atk}% skada och {steal}% livsstöld." },
    'phantomRush': { 'name': "Spökanfall", 'desc': "Blinka bakom en fiende: {dmg}% Smidighet-skada, sedan en blödning på {bleed}% över {dur}s." },
    'predatorsInstinct': { 'name': "Rovdjursinstinkt", 'desc': "+{crit}% kritisk chans och +{critDmg}% kritisk skada." },
    'bladeVortex': { 'name': "Bladvirvel", 'desc': "En storm av blad: {dmg}% Smidighet-skada inom {radius} m, {hits} gånger." },
    'veilOfNight': { 'name': "Nattens slöja", 'desc': "Försvinn i {dur}s med +{haste}% fart; ditt första slag från skuggorna gör +{bonus}%." },
    'deathsLegacy': { 'name': "Dödens arv", 'desc': "+{back}% rygghugsskada och +{dodge}% undvikande." },
    'execution': { 'name': "Avrättning", 'desc': "Ett dödligt slag för {dmg}% Smidighet-skada, {exec}% mer mot en fiende under {low}% hälsa." },
    'infernoWave': { 'name': "Infernovåg", 'desc': "En eldvåg: {dmg}% Intelligens-skada inom {radius} m och en brännskada på {burn}% över {burnDur}s." },
    'emberHeart': { 'name': "Glödhjärta", 'desc': "+{dmg}% skada, och dina brännskador är {burn}% starkare." },
    'sunSpear': { 'name': "Solspjut", 'desc': "Ett spjut av solljus: {dmg}% Intelligens-skada inom {radius} m från målet och en brännskada på {burn}% över {burnDur}s." },
    'ashenVeil': { 'name': "Asksjöja", 'desc': "En sköld på {shield}% av din hälsa i {dur}s, medan fiender inom {radius} m tar {dmg}% Intelligens-skada." },
    'moltenCore': { 'name': "Smält kärna", 'desc': "+{crit}% kritisk chans för besvärjelser och {cdr}% kortare nedkylning." },
    'supernova': { 'name': "Supernova", 'desc': "Efter {delay}s spricker stjärnan: {dmg}% Intelligens-skada inom {radius} m och en brännskada på {burn}% över {burnDur}s." },
    'standardBearer': { 'name': "Fanbärare", 'desc': "Hantlangare inom {radius} m läker {heal}% av sin hälsa och gör +{atk}% skada i {dur}s." },
    'crownedPresence': { 'name': "Krönt närvaro", 'desc': "+{dmg}% skada och +{hp}% hälsa hos hantlangare." },
    'summonVanguard': { 'name': "Kalla fram förtrupp", 'desc': "Kallar fram {max} förtruppsvakter som strider i {dur}s." },
    'decreeOfSilence': { 'name': "Tystnadens dekret", 'desc': "Fiender inom {radius} m är bedövade i {stun}s och försvagade med {weak}% i {dur}s." },
    'eternalCourt': { 'name': "Evigt hov", 'desc': "+{speed}% attackhastighet och +{dmg}% skada hos hantlangare; en fallen hantlangare läker dig med {heal}%." },
    'imperialAscension': { 'name': "Kejserlig himmelsfärd", 'desc': "I {dur}s gör du och dina hantlangare inom {radius} m +{atk}% skada och tar {def}% mindre." },
    'locked': "Låst tills Demonkungen faller.",
    'huntersMark': { 'name': "Jägarens märke", 'desc': "En helig bult för {dmg}% Smidighet i skada. I {dur} s tar målet {vuln}% mer skada, en demon {demon}% mer." },
    'demonsBane': { 'name': "Demonbane", 'desc': "+{bane}% skada mot demoner, och {ward}% mindre skada från dem." },
    'silverVolley': { 'name': "Silversalva", 'desc': "Silverbultar i en linje: {dmg}% Smidighet i skada, +{bane}% mot demoner och märkta fiender." },
    'skyfallLeap': { 'name': "Himlafall", 'desc': "Hoppa utom räckhåll i {air} s, fall sedan ner på platsen: {dmg}% Styrka i skada inom {radius} m, fiender fälls." },
    'dragonBlood': { 'name': "Drakblod", 'desc': "+{boss}% skada mot bossar, +{hp}% maxhälsa, och inget knuffar dig bakåt." },
    'dragonLance': { 'name': "Draklans", 'desc': "En spjutstöt i en linje: {dmg}% Smidighet i skada på varje fiende i den." },
    'hexTurret': { 'name': "Förbannat torn", 'desc': "Bygg ett torn i {dur} s. Varje sekund suger det närmaste fiende inom {radius} m för {dmg}% Teknik i skada; du läker {drain}% av det." },
    'soulForge': { 'name': "Själsässja", 'desc': "+{hp}% maxhälsa, {regen} hälsa per sekund, och du tar {reduce}% mindre skada." },
    'hexBolt': { 'name': "Förbannad bult", 'desc': "Betala {hp}% hälsa: en bult för {dmg}% Teknik i skada. Du läker {heal}% av den, och fienden gör {weak}% mindre skada i {dur} s." },
    'tidalWave': { 'name': "Flodvåg", 'desc': "En våg i en linje: {dmg}% Intelligens i skada, fiender kastas bakåt och blir genomblöta ({slow}% långsammare i {dur} s)." },
    'seaborn': { 'name': "Havsfödd", 'desc': "+{bonus}% skada mot nedkylda fiender, {reduce}% mindre tagen skada, +{move}% fart." },
    'undertow': { 'name': "Bakström", 'desc': "En virvel i {dur} s: totalt {dmg}% Intelligens i skada inom {radius} m. Drar in fiender och saktar ner dem {slow}%." },
    'bastionWall': { 'name': "Bastionsmur", 'desc': "I {dur}s måste varje fiende inom {radius} m anfalla dig, och du tar {def}% mindre. Sedan gör ljuset {dmg}% Styrka +{back}% av slagen du tagit." },
    'thousandCuts': { 'name': "Tusen snitt", 'desc': "Pila mellan fiender inom {radius} m och slå {hits} gånger för {dmg}% Smidighetsskada vardera. En boss tar bara ett hugg. Medan du skär kan inget träffa dig." },
    'cinderSun': { 'name': "Askans sol", 'desc': "En döende sol spricker under {dur}s: {meteors} brinnande skärvor, var och en med {dmg}% Intelligensskada." },
    'royalLegion': { 'name': "Kunglig legion", 'desc': "Kalla legionen i {dur}s: {archers} bågskyttar, {guards} vakter och {mages} stridsmagiker." },
    'stoppedHour': { 'name': "Stannad timme", 'desc': "Stoppa timmen inom {radius} m i {dur}s. När den går igen tar varje fiende {dmg}% Intelligensskada." },
    'redCovenant': { 'name': "Röd pakt", 'desc': "Ta {pct}% av livet från varje fiende inom {radius} m. Du helas med {heal}% av det." },
    'orbitalLance': { 'name': "Orbitallans", 'desc': "En ljuslans från himlen bränner där du siktar: {dmg}% Färdighetsskada under {dur}s." },
    'tectonicHeart': { 'name': "Tektoniskt hjärta", 'desc': "Jordens hjärta brister: {dmg}% Styrkeskada på allt nära, och bråte som saktar i {dur}s." },
    'eyeOfTheGale': { 'name': "Stormens öga", 'desc': "En pilstorm i {dur}s: totalt {dmg}% Färdighetsskada och {slow}% saktning." },
    'endlessWinter': { 'name': "Ändlös vinter", 'desc': "En vinter utan slut bryter ut ur dig: {dmg}% Intelligensskada inom {radius} m, alla fryser i {freeze}s." },
    'dawnbreak': { 'name': "Gryning", 'desc': "Bli gryningen i {dur}s: varje sekund {dmg}% Intelligensskada inom {radius} m och {heal}% läkning." },
    'alphasCall': { 'name': "Alfans rop", 'desc': "{wolves} vargar svarar och springer med dig i {dur}s. Hela flocken gör +{dmg}% skada och är {move}% snabbare." },
    'prismStorm': { 'name': "Prismastorm", 'desc': "I {dur}s rasar de fyra elementen: {strikes} slag med {dmg}% Intelligens som utlöser varandra." },
    'ferryman': { 'name': "Färjkarlen", 'desc': "I {dur}s reser sig varje fiende som faller nära dig som din ande, och andar gör {atk}% mer." },
    'unmovingMountain': { 'name': "Orubbligt berg", 'desc': "Använd all chi: ett berg faller för {dmg}% Smidighetsskada, +{per}% per chi, och fäller fienderna." },
    'encore': { 'name': "Extranummer", 'desc': "En gång till i {dur}s (+{buff}% fart, skada, Försvar), sedan sista ackordet: {dmg}% Karisma, fiender förtrollade." },
    kind: {
      active: 'Aktiv',
      passive: 'Passiv'
    },
    cooldown: '{n}s nedkylning',
    mana: '{n} mana',
    hpCost: '{n}% hälsa',
    heat: '+{n} hetta',
    aimed: 'Dra för att sikta',
    shieldSlam: {
      name: 'Sköldslag',
      desc: 'Drämmer till målet för {dmg}% Styrka i skada och bedövar det i {stun}s.'
    },
    aegisAura: {
      name: 'Aegisaura',
      desc: '+{armor}% Rustning, och du tar {reduce}% mindre fysisk skada.'
    },
    radiantStrike: {
      name: 'Strålande hugg',
      desc: 'Ett heligt hugg för {dmg}% Styrka i skada som läker dig med {heal}% av skadan du gör.'
    },
    fortitude: {
      name: 'Ståndaktighet',
      desc: 'En träff på mer än {hit}% av din hälsa ger en sköld värd {shield}% av den i {dur}s. En gång var {icd}s.'
    },
    tauntingCry: {
      name: 'Hånskri',
      desc: 'Fiender inom {radius} m anfaller dig i {dur}s. Under tiden får du {def}% Försvar.'
    },
    holyBastion: {
      name: 'Helig bastion',
      desc: 'Osårbar i {dur}s. Anfallare får tillbaka {reflect}% av sin skada.'
    },
    shadowstep: {
      name: 'Skuggsteg',
      desc: 'Dyk upp bakom målet och hugg det i ryggen för {dmg}% Smidighet i skada.'
    },
    lethality: {
      name: 'Dödlighet',
      desc: '+{crit}% Kritisk chans och +{critDmg}% Kritisk skada.'
    },
    venomousBlade: {
      name: 'Giftklinga',
      desc: 'I {dur}s förgiftar dina attacker för {poison}% Smidighet under {over}s, och kan staplas {stacks} gånger.'
    },
    evasion: {
      name: 'Undanflykt',
      desc: '+{dodge}% Undvik. När du undviker får du {haste}% Hast i {dur}s.'
    },
    smokeBomb: {
      name: 'Rökbomb',
      desc: 'Försvinn i {dur}s. Din nästa attack ur gömstället gör +{bonus}% skada.'
    },
    danceOfBlades: {
      name: 'Klingornas dans',
      desc: 'Rusa mellan fiender inom {radius} m och hugg {hits} gånger för {dmg}% Smidighet i skada vardera. En boss tar bara ett hugg. Du kan inte träffas medan du dansar.'
    },
    fireball: {
      name: 'Eldklot',
      desc: 'Ett klot av eld som brister för {dmg}% Intelligens i skada och bränner för {burn}% till under {burnDur}s.'
    },
    cauterize: {
      name: 'Kauterisera',
      desc: 'Brinnande fiender gör {reduce}% mindre skada på dig.'
    },
    flamePillar: {
      name: 'Flampelare',
      desc: 'En pelare av eld slår upp där du siktar: {dmg}% Intelligens i skada under {dur}s. Fiender i den kastas upp i luften.'
    },
    pyromaniac: {
      name: 'Pyroman',
      desc: 'En kritisk trollträff kortar din eldnedkylning med {cut}s.'
    },
    combustion: {
      name: 'Antändning',
      desc: 'Spräng varje brand inom {radius} m: var och en gör {pct}% av sin återstående skada direkt, som en explosion.'
    },
    cataclysm: {
      name: 'Kataklysm',
      desc: 'Kalla ner {meteors} meteorer under {dur}s. Var och en slår ner för {dmg}% Intelligens i skada.'
    },
    royalGuard: {
      name: 'Kungliga gardet',
      desc: 'Frammana en vakt som slåss vid din sida och hugger för {dmg}% Karisma i skada. Upp till {max} åt gången.'
    },
    inspiringPresence: {
      name: 'Inspirerande närvaro',
      desc: 'Dina tjänare anfaller {speed}% snabbare och har {hp}% mer hälsa.'
    },
    commandFocus: {
      name: 'Anfallsorder',
      desc: 'Alla tjänare stormar mot målet: +{move}% rörelsefart och +{atk}% attackfart i {dur}s.'
    },
    sovereignsTribute: {
      name: 'Suveränens tribut',
      desc: '{share}% av skadan du tar förs över till dina tjänare.'
    },
    bannerOfVictory: {
      name: 'Segerbaner',
      desc: 'Res ett baner i {dur}s. Allierade i närheten gör +{dmg}% skada och återfår {regen}% hälsa per sekund.'
    },
    armyOfTheRealm: {
      name: 'Rikets armé',
      desc: 'Frammana {archers} bågskyttar, {guards} vakter och en stridsmagiker i {dur}s.'
    },
    temporalStasis: {
      name: 'Tidsstasis',
      desc: 'Frys målet i tiden i {dur}s. Det kan inte agera och kan inte skadas.'
    },
    hasteField: {
      name: 'Hastfält',
      desc: 'I {dur}s rör du och allierade i närheten er {move}% snabbare och anfaller {speed}% snabbare.'
    },
    timeDistort: {
      name: 'Tidsförvrängning',
      desc: '{share}% av skadan du tar fördröjs och delas i stället ut under {over}s.'
    },
    paradoxShift: {
      name: 'Paradoxskifte',
      desc: 'Byt plats med målet. Det tar {dmg}% Intelligens i skada och fiender runt det blir förvirrade i {confuse}s.'
    },
    entropy: {
      name: 'Entropi',
      desc: 'Varje kast gör din nedkylning {cdr}% kortare, och kan staplas {stacks} gånger.'
    },
    chronoRewind: {
      name: 'Kronoåterspolning',
      desc: 'Återvänd dit du stod för {back}s sedan, med den hälsa och mana du hade då.'
    },
    sanguineFlask: {
      name: 'Blodflaska',
      desc: 'Kasta en flaska med ditt eget blod: {dmg}% Uthållighet i skada i ett område, och rustningen bryts med {shred}% i {shredDur}s. Träffade fiender blöder.'
    },
    bloodTransmutation: {
      name: 'Blodtransmutation',
      desc: '{share}% av den fysiska skada du tar kommer tillbaka som mana.'
    },
    essenceHarvest: {
      name: 'Essensskörd',
      desc: 'Sug kraft ur varje fiende inom {radius} m för {dmg}% Intelligens i skada. Du läks med {heal}% av den.'
    },
    hemophilia: {
      name: 'Hemofili',
      desc: 'Livssug är {drain}% starkare. Att träffa en blödande fiende läker {heal}% av din hälsa.'
    },
    mutagenicRage: {
      name: 'Mutagent raseri',
      desc: 'I {dur}s: +{speed}% attackfart, +{steal}% livstjuv och +{move}% rörelsefart. Dina slag får fiender att blöda.'
    },
    philosophersCrucible: {
      name: 'Filosofens degel',
      desc: 'En pöl av kokande blod i {dur}s: {dmg}% Intelligens i skada på fiender i den, och den läker dig medan du står i den.'
    },
    aetherPistol: {
      name: 'Eterpistol',
      desc: 'Ett snabbt skott för {dmg}% Teknik i skada. Bygger {heat} hetta.'
    },
    deployTurret: {
      name: 'Placera kanontorn',
      desc: 'Ställ ut ett kanontorn som skjuter för {dmg}% Teknik i skada i {dur}s. Upp till {max} åt gången.'
    },
    ventHeat: {
      name: 'Släpp ut hetta',
      desc: 'Töm all hetta i en kon: upp till {dmg}% Teknik i skada, ju mer hetta desto mer skada.'
    },
    thermalOverload: {
      name: 'Termisk överlast',
      desc: 'När du är överhettad gör dina skott +{crit}% Kritisk skada. Överhettning låser fortfarande dina färdigheter i {lock}s.'
    },
    orbitalBeam: {
      name: 'Orbitalstråle',
      desc: 'En stråle från skyn bränner där du siktar: {dmg}% Teknik i skada under {dur}s.'
    },
    exoSuit: {
      name: 'Exodräkt',
      desc: 'I {dur}s: +{armor}% Rustning, och dina attacker blir raketer som gör {rocket}% Teknik i skada i ett område.'
    },
    stoneSpike: {
      name: 'Stenspik',
      desc: 'En spik skjuter upp under målet: {dmg}% Styrka i skada och {slow}% nedsaktning i {dur}s.'
    },
    earthBarrier: {
      name: 'Jordbarriär',
      desc: 'Res en klippvägg i {dur}s. Inget går eller skjuter igenom den.'
    },
    seismicShock: {
      name: 'Seismisk chock',
      desc: 'Slå i marken: {dmg}% Styrka i skada inom {radius} m, och fiender slås ner i {down}s.'
    },
    earthenSkin: {
      name: 'Jordhud',
      desc: 'Få Rustning motsvarande {armor}% av din Styrka. Bedövningar på dig är {cut}% kortare.'
    },
    petrify: {
      name: 'Förstena',
      desc: 'Förvandla målet till sten i {dur}s. Det tar {vuln}% mer skada när det bryter sig loss.'
    },
    tectonicRupture: {
      name: 'Tektonisk spricka',
      desc: 'Slit upp fältet: {dmg}% Styrka i skada på allt i närheten, och sten som saktar ner i {dur}s.'
    },
    scales: 'Skalar med {attr}',
    shieldThrow: {
      name: 'Sköldkast',
      desc: 'Din sköld studsar mellan {bounces} fiender: {dmg}% Styrka i skada på var och en. De gör {weak}% mindre skada i {dur}s.'
    },
    shieldShove: {
      name: 'Sköldknuff',
      desc: 'Knuffa allt framför dig för {dmg}% Styrka i skada. De flyger bakåt och avbryts i det de gör.'
    },
    holyChains: {
      name: 'Heliga kedjor',
      desc: 'Kedjor av ljus drar varje fiende inom {radius} m till dig: {dmg}% Uthållighet i skada och {slow}% nedsaktning.'
    },
    bulwark: {
      name: 'Bålverk',
      desc: '+{block}% Blockchans. Varje block gör {back} skada tillbaka på anfallaren.'
    },
    retribution: {
      name: 'Vedergällning',
      desc: 'I {dur}s måste fiender inom {radius} m anfalla dig. Sedan gör ljuset {dmg}% Styrka +{back}% av träffarna du tagit.'
    },
    unbreakable: {
      name: 'Okuvlig',
      desc: 'Under {hp}% hälsa tar du {reduce}% mindre skada.'
    },
    starFan: {
      name: 'Stjärnsolfjäder',
      desc: 'Kasta {stars} skuggstjärnor i en solfjäder, som var och en gör {dmg}% Smidighet i skada.'
    },
    grapplingHook: {
      name: 'Änterhake',
      desc: 'Dra målet till dig för {dmg}% Smidighet i skada och sakta ner det {slow}% i {dur}s. Stora fiender drar in dig.'
    },
    silentStrike: {
      name: 'Tyst hugg',
      desc: 'Hugg i ryggen gör +{backstab}% skada, och fiender märker dig {notice}% senare.'
    },
    shadowMark: {
      name: 'Skuggmärke',
      desc: 'Målet tar {vuln}% mer skada i {dur}s, och din nästa träff på vem som helst blir kritisk för +{bonus}%.'
    },
    bladeRhythm: {
      name: 'Klingrytm',
      desc: 'Kritiska träffar kortar all nedkylning med {cut}s. +{speed}% attackfart.'
    },
    nightshadeMist: {
      name: 'Nattskattsdimma',
      desc: 'En giftdimma i {dur}s: upp till {dmg}% Smidighet i skada. Fiender i dimman blir förvirrade i {confuse}s.'
    },
    firecracker: {
      name: 'Smällare',
      desc: 'Fäst en smällare på målet. Efter {delay}s smäller den för {dmg}% Intelligens i skada och sätter eld på allt i närheten.'
    },
    fanTheFlames: {
      name: 'Blås på elden',
      desc: 'Varje brand inom {radius} m flammar upp {pct}% starkare och börjar om. Fiender inom {push} m blåses bakåt.'
    },
    ringOfFire: {
      name: 'Eldring',
      desc: 'En ring av lågor reser sig i {dur}s: upp till {dmg}% Intelligens i skada. Fiender inuti saktas ner {slow}%.'
    },
    everflame: {
      name: 'Evig låga',
      desc: 'Dina bränder är {burn}% starkare, och dina trollformler får +{crit}% Kritisk chans.'
    },
    wildfire: {
      name: 'Löpeld',
      desc: 'När en brinnande fiende besegras hoppar dess lågor över till varje fiende inom {radius} m i {dur}s.'
    },
    phoenixFlight: {
      name: 'Fenixflykt',
      desc: 'Flyg som en fenix med eld efter dig: {dmg}% Intelligens i skada där du landar. Läk {regen}% per sekund i {dur}s.'
    },
    callArchers: {
      name: 'Kalla bågskyttar',
      desc: 'Frammana en bågskytt som skjuter för {dmg}% Karisma i skada bakom dig. Upp till {max} åt gången.'
    },
    royalRally: {
      name: 'Kunglig samling',
      desc: 'Dina tjänare rusar till din sida och läker {heal}% hälsa. Ni får alla +{def}% Försvar i {dur}s.'
    },
    warMarshal: {
      name: 'Krigsmarskalk',
      desc: 'Dina tjänare gör {dmg}% mer skada.'
    },
    royalDecree: {
      name: 'Kungligt dekret',
      desc: 'Fiender inom {radius} m måste buga: bedövade i {stun}s, sedan tar de {vuln}% mer skada i {dur}s.'
    },
    loyalHearts: {
      name: 'Trogna hjärtan',
      desc: 'När en av dina tjänare faller läker du {heal}% av din hälsa.'
    },
    summonChampion: {
      name: 'Frammana kämpe',
      desc: 'Kalla rikets kämpe i {dur}s: en jätteriddare med {hp}% av din hälsa, som hugger för {dmg}% Karisma.'
    },
    echoBolt: {
      name: 'Ekoblixt',
      desc: 'En tidsblixt för {dmg}% Intelligens i skada. {delay}s senare träffar den igen för {echo}%.'
    },
    foresight: {
      name: 'Förutseende',
      desc: 'Du ser slagen komma en stund i förväg: +{dodge}% Undvik och {cdr}% kortare nedkylning.'
    },
    timeBubble: {
      name: 'Tidsbubbla',
      desc: 'En bubbla av långsam tid i {dur}s: fiender inuti rör sig {slow}% långsammare och tar {dmg}% Intelligens i skada.'
    },
    timeLoop: {
      name: 'Tidsslinga',
      desc: 'Efter {dur}s rycks målet tillbaka dit det var: {dmg}% Intelligens i skada plus {echo}% av det det förlorade.'
    },
    frozenMoment: {
      name: 'Fruset ögonblick',
      desc: 'Dina attacker har {chance}% chans att frysa fienden i tiden i {dur}s.'
    },
    timeStop: {
      name: 'Tidsstopp',
      desc: 'Stoppa tiden inom {radius} m i {dur}s. När den startar igen tar varje fiende {dmg}% Intelligens i skada.'
    },
    essenceWard: {
      name: 'Essensskydd',
      desc: 'Gör om {hp}% av din hälsa till ett glödande skydd värt {shield}% av den, i {dur}s.'
    },
    vitalReserve: {
      name: 'Livsreserv',
      desc: '+{hp}% max Hälsa, och du återfår {regen} hälsa varje sekund.'
    },
    enfeeblingTonic: {
      name: 'Försvagande tonikum',
      desc: 'Kasta ett tonikum: {dmg}% Intelligens i skada i ett område. Träffade fiender gör {weak}% mindre skada i {dur}s.'
    },
    homunculus: {
      name: 'Homunkulus',
      desc: 'Brygg en bubblande hjälpare av {hp}% av din hälsa i {dur}s. Brygger du en ny får du tillbaka {back}% av dess liv.'
    },
    adrenalCatalyst: {
      name: 'Adrenalinkatalysator',
      desc: 'Ju lägre hälsa, desto mer skada gör du: upp till +{dmg}% vid {low}% hälsa eller mindre.'
    },
    grandTransmutation: {
      name: 'Stor transmutation',
      desc: 'Förvandla {pct}% av livet hos fiender inom {radius} m till essens. Du läks med {heal}% av den.'
    },
    rocketJump: {
      name: 'Raketsprång',
      desc: 'Skjut iväg och landa där du siktar: {dmg}% Teknik i skada inom {radius} m. Bygger {heat} hetta.'
    },
    coolantLoop: {
      name: 'Kylslinga',
      desc: 'Hettan sjunker {cool}% snabbare, och dina färdigheter bygger {cut}% mindre av den.'
    },
    shockGrenade: {
      name: 'Chockgranat',
      desc: 'Kasta en granat: {dmg}% Teknik i skada och {stun}s bedövning inom {radius} m. Bygger {heat} hetta.'
    },
    precisionOptics: {
      name: 'Precisionsoptik',
      desc: '+{crit}% Kritisk chans. Dina skott går igenom {pierce} fiende extra.'
    },
    arcCoil: {
      name: 'Bågspole',
      desc: 'Blixten träffar målet och hoppar sedan till {jumps} fiender till: {dmg}% Teknik i skada på var och en. Bygger {heat} hetta.'
    },
    thermalPlating: {
      name: 'Värmepansar',
      desc: 'Medan din hetta är {heat} eller mer tar du {reduce}% mindre skada.'
    },
    boulderRoll: {
      name: 'Stenrullning',
      desc: 'Rulla ett stenblock framåt: {dmg}% Styrka i skada på allt i dess väg, och de slås ner i {down}s.'
    },
    bedrock: {
      name: 'Urberg',
      desc: 'Inget kan slå dig bakåt, omkull eller upp i luften. +{hp}% max Hälsa.'
    },
    sinkhole: {
      name: 'Slukhål',
      desc: 'Marken sjunker och drar in fiender i {dur}s, och rasar sedan in: {dmg}% Styrka i skada.'
    },
    mountainBreaker: {
      name: 'Bergkrossare',
      desc: '+{boss}% skada mot bossar och +{armor}% Rustning.'
    },
    geodeShell: {
      name: 'Geodskal',
      desc: 'Ett kristallskal tar upp skada värd {shield}% av din hälsa i {dur}s och spricker sedan för upp till {dmg}% Styrka i skada.'
    },
    crumble: {
      name: 'Smula sönder',
      desc: 'Du gör {dmg}% mer skada på fiender som är nedsaktade, nedslagna eller förstenade.'
    },
    galeArrow: {
      name: 'Vindbyspil',
      desc: 'En pil som rider på en vindby: {dmg}% Smidighet i skada, och målet knuffas bakåt.'
    },
    fleetfoot: {
      name: 'Snabbfot',
      desc: '+{move}% rörelsefart och +{dodge}% Undvik.'
    },
    zephyrDash: {
      name: 'Zefyrrusning',
      desc: 'Rusa upp till {dist} m dit du siktar, och spring sedan {move}% snabbare i {dur}s.'
    },
    piercingGale: {
      name: 'Genomborrande vind',
      desc: 'En pil som flyger genom alla fiender i en linje: {dmg}% Smidighet i skada och {slow}% nedsaktning i {dur}s.'
    },
    cycloneSnare: {
      name: 'Cyklonfälla',
      desc: 'En virvelvind i {dur}s drar fiender mot sitt öga och gör {dmg}% Teknik i skada.'
    },
    keenEye: {
      name: 'Skarpt öga',
      desc: '+{critDmg}% Kritisk skada. Dina skott går igenom {pierce} fiende extra.'
    },
    updraftLeap: {
      name: 'Uppvindssprång',
      desc: 'En vindby kastar fiender inom {radius} m upp i luften för {dmg}% Smidighet i skada. Du hoppar {leap} m bort.'
    },
    swiftDraw: {
      name: 'Snabbt drag',
      desc: 'Du anfaller {speed}% snabbare och din nedkylning är {cdr}% kortare.'
    },
    arrowStorm: {
      name: 'Pilstorm',
      desc: 'Pilar regnar över området i {dur}s: {dmg}% Teknik i skada totalt, och {slow}% nedsaktning.'
    },
    galeSpirits: {
      name: 'Vindandar',
      desc: 'Vindandar flyger med dig i {dur}s och skjuter {shots} pilar med {dmg}% Teknik i skada. +{move}% rörelsefart.'
    },
    skyHunter: {
      name: 'Himmelsjägare',
      desc: '+{boss}% skada mot bossar och +{crit}% Kritisk chans.'
    },
    skyrender: {
      name: 'Himmelsklyvare',
      desc: 'En stormpil river upp en väg: {dmg}% Smidighet i skada på alla i linjen, som kastas upp och åt sidan.'
    },
    frostCleave: {
      name: 'Frosthugg',
      desc: 'Svep isklingan framför dig: {dmg}% Styrka i skada och {slow}% nedsaktning i {dur}s.'
    },
    rimeLance: {
      name: 'Rimfrostlans',
      desc: 'Kasta en islans för {dmg}% Intelligens i skada. Den saktar ner med {slow}% i {dur}s.'
    },
    wintersBite: {
      name: 'Vinterns bett',
      desc: 'Dina attacker saktar ner fienden med {slow}% i {dur}s.'
    },
    frostArmor: {
      name: 'Frostrustning',
      desc: 'Isrustning tar upp {shield}% Intelligens i skada i {dur}s. Fiender nära dig saktas ner med {slow}%.'
    },
    glacialCharge: {
      name: 'Glaciäranfall',
      desc: 'Storma mot målet för {dmg}% Styrka i skada och frys det i {freeze}s.'
    },
    frozenHeart: {
      name: 'Fruset hjärta',
      desc: '+{hp}% max Hälsa, och all skada du tar minskar med {reduce}%.'
    },
    rimeField: {
      name: 'Rimfrostfält',
      desc: 'Isande mark i {dur}s: {dmg}% Intelligens i skada. Nedkylda fiender på den fryser i {freeze}s.'
    },
    frostShatter: {
      name: 'Frostkross',
      desc: '{dmg}% Styrka i skada inom {radius} m: +{chilled}% mot nedsaktade fiender, +{frozen}% mot frusna.'
    },
    shatterpoint: {
      name: 'Brytpunkt',
      desc: 'Du gör {bonus}% mer skada mot nedsaktade och frusna fiender.'
    },
    avalancheLeap: {
      name: 'Lavinsprång',
      desc: 'Hoppa dit du siktar och landa som en lavin: {dmg}% Styrka i skada, och fiender slås omkull.'
    },
    iceborn: {
      name: 'Isfödd',
      desc: 'Inget kan knuffa eller kasta dig. Bedövningar på dig är {cut}% kortare.'
    },
    absoluteZero: {
      name: 'Absoluta nollpunkten',
      desc: 'Vintern bryter ut ur dig: {dmg}% Intelligens i skada inom {radius} m, och alla fryser i {freeze}s.'
    },
    sunbolt: {
      name: 'Solstråle',
      desc: 'En stråle av solljus för {dmg}% Intelligens i skada. Det bländade målet gör {weaken}% mindre i {dur}s.'
    },
    mendingLight: {
      name: 'Läkande ljus',
      desc: 'Läk {heal}% Karisma direkt, och sedan {regen}% av din hälsa varje sekund i {dur}s.'
    },
    kindledHope: {
      name: 'Tänt hopp',
      desc: 'All läkning du får är {heal}% starkare.'
    },
    lanceOfLight: {
      name: 'Ljuslans',
      desc: 'En ljusstråle: {dmg}% Intelligens i skada i en linje. Läk {heal}% hälsa per träffad fiende.'
    },
    dawnShield: {
      name: 'Gryningssköld',
      desc: 'Ta bort alla dåliga effekter på dig och få en sköld på {shield}% Karisma i {dur}s.'
    },
    haloWard: {
      name: 'Glorians skydd',
      desc: 'All skada du tar minskar med {reduce}%.'
    },
    dawnSanctuary: {
      name: 'Gryningens fristad',
      desc: 'Helig mark i {dur}s: läker dig {heal}% Karisma i sekunden, och fiender tar {dmg}% Intelligens.'
    },
    blindingFlash: {
      name: 'Bländande blixt',
      desc: 'En ljusblixt: fiender inom {radius} m flyr i {fear}s och gör {weaken}% mindre i {dur}s.'
    },
    guardianLight: {
      name: 'Väktarljus',
      desc: 'Ett slag som skulle besegra dig lämnar dig på 1 hälsa, oberörbar i {dur}s. En gång var {icd}s.'
    },
    sunfall: {
      name: 'Solfall',
      desc: 'En pelare av solljus faller på målet: {dmg}% Intelligens i skada. Fiender tar {vuln}% mer i {dur}s.'
    },
    searingLight: {
      name: 'Brännande ljus',
      desc: '+{crit}% Kritisk chans för trollformler och +{critDmg}% Kritisk skada.'
    },
    haloOfDawn: {
      name: 'Gryningsgloria',
      desc: 'Lys i {dur}s: varje sekund {dmg}% Intelligens i skada inom {radius} m, och du läker {heal}% hälsa.'
    },
    callWolf: {
      name: 'Kalla varg',
      desc: 'En andevarg slår följe med dig och biter för {dmg}% Karisma i skada. Upp till {max} åt gången.'
    },
    wolfPounce: {
      name: 'Vargsprång',
      desc: 'Dina vargar hoppar på målet: {dmg}% Karisma i skada var, och det slås omkull i {down}s.'
    },
    wildKinship: {
      name: 'Vilt släktskap',
      desc: 'Dina följeslagare har {hp}% mer hälsa och gör {dmg}% mer skada.'
    },
    callHawk: {
      name: 'Kalla hök',
      desc: 'En hök dyker mot målet för {dmg}% Karisma i skada: det tar {vuln}% mer i {dur}s. Stannar {life}s.'
    },
    callBear: {
      name: 'Kalla björn',
      desc: 'En andebjörn slår följe med dig. Den slår för {dmg}% skada och håller fiender sysselsatta. Upp till {max}.'
    },
    thickHide: {
      name: 'Tjock päls',
      desc: '+{hp}% max Hälsa och +{regen} hälsa i återhämtning per sekund.'
    },
    packBond: {
      name: 'Flockband',
      desc: 'Du och följeslagare inom {radius} m återfår {regen}% hälsa i sekunden och får {def}% Försvar i {dur}s.'
    },
    spiritStampede: {
      name: 'Andeflock',
      desc: 'En hjord andedjur stormar fram: {dmg}% Karisma i skada i en linje, och fiender slås omkull.'
    },
    packTactics: {
      name: 'Flocktaktik',
      desc: 'Du gör {bonus}% mer skada för varje följeslagare med dig, upp till {max}.'
    },
    alphaHowl: {
      name: 'Alfavrål',
      desc: 'Dina följeslagare läker {heal}% och slåss {rage}% hårdare i {dur}s. Fiender nära dig flyr.'
    },
    leaderOfThePack: {
      name: 'Flockens ledare',
      desc: 'Dina följeslagare anfaller {speed}% snabbare och gör {dmg}% mer skada.'
    },
    wildHunt: {
      name: 'Vild jakt',
      desc: '{wolves} vargar till springer med dig i {dur}s. Hela flocken gör +{dmg}% skada och rör sig {move}% snabbare.'
    },
    prismBolt: {
      name: 'Prismaskott',
      desc: 'Ett skott för {dmg}% Intelligens i skada: frost om målet brinner, annars eld. De sätter igång varandra.'
    },
    elementalHarmony: {
      name: 'Elementharmoni',
      desc: 'Dina reaktioner (Smältning, Ånga, Splittring, Överladdning, Kristall) är {pct}% starkare.'
    },
    frostLance: {
      name: 'Frostlans',
      desc: 'Is genom en linje: {dmg}% Intelligens i skada och {slow}% nedsaktning i {dur}s. Brinnande fiender blir Ånga.'
    },
    chainSpark: {
      name: 'Kedjegnista',
      desc: 'Blixt för {dmg}% Intelligens som hoppar till {jumps} fiender till. Splittrar is, överladdar eld.'
    },
    smolderingCore: {
      name: 'Pyrande kärna',
      desc: 'Dina bränder gör {burn}% mer skada, och du har {mana} mer mana.'
    },
    rollingBoulder: {
      name: 'Rullande stenblock',
      desc: 'Ett stenblock rullar fram: {dmg}% Intelligens i skada, omkull i {down}s. Märkta fiender ger dig en sköld.'
    },
    thunderSnow: {
      name: 'Åsksnö',
      desc: 'En snöstorm i {dur}s: {dmg}% Intelligens i frostskada, och blixtar varje sekund för {bolt}%.'
    },
    spellweave: {
      name: 'Trollväv',
      desc: '+{crit}% Kritisk chans för trollformler, och dina färdigheter kostar {mana}% mindre mana.'
    },
    prismaticNova: {
      name: 'Prismanova',
      desc: 'Träffa allt inom {radius} m för {dmg}% Intelligens, var och en med elementet den reagerar på.'
    },
    prismaticWard: {
      name: 'Prismaskydd',
      desc: 'Du tar {reduce}% mindre skada och har {hp}% mer hälsa.'
    },
    frostfireComet: {
      name: 'Frosteldkomet',
      desc: 'En komet av eld och is: {dmg}% Intelligens i skada. Fienderna brinner och är nedsaktade efteråt.'
    },
    elementalConvergence: {
      name: 'Elementens möte',
      desc: 'I {dur}s turas fyra element om: {strikes} slag med {dmg}% Intelligens som sätter igång varandra.'
    },
    wispBolt: {
      name: 'Irrbloss',
      desc: 'Ett irrbloss för {dmg}% Intelligens i skada. En fiende det besegrar reser sig som din ande.'
    },
    kindredSpirits: {
      name: 'Själsfränder',
      desc: 'Dina andar och tjänare har {hp}% mer hälsa och anfaller {speed}% snabbare.'
    },
    callTheFallen: {
      name: 'Kalla de fallna',
      desc: 'Upp till {max} fiender som nyss föll inom {radius} m reser sig som dina andar.'
    },
    soulBond: {
      name: 'Själaband',
      desc: 'Bli vän med en fiende: {chance}% ({low}% om den är skadad) att den blir din ande. Annars {dmg}% skada.'
    },
    restlessSouls: {
      name: 'Rastlösa själar',
      desc: 'En fiende du besegrar har {chance}% chans att resa sig som din ande.'
    },
    spiritLantern: {
      name: 'Andelykta',
      desc: 'En lykta i {dur}s: fiender i dess ljus tar {dmg}% Intelligens, vänner läks, de fallna reser sig.'
    },
    hauntingWail: {
      name: 'Spöklik klagan',
      desc: 'Ett spökligt BU: {dmg}% Intelligens i skada inom {radius} m, och fiender springer iväg i {fear}s.'
    },
    wardensVigil: {
      name: 'Väktarens vaka',
      desc: 'Dina andar och tjänare gör {dmg}% mer skada, och du tar {reduce}% mindre.'
    },
    releaseSouls: {
      name: 'Släpp själarna',
      desc: 'Dina andar går hem i ljusskurar: {dmg}% Intelligens runt var och en, {heal}% hälsa tillbaka för var och en.'
    },
    lanternKeeper: {
      name: 'Lyktvaktare',
      desc: '{cdr}% kortare nedkylning, och dina färdigheter kostar {mana}% mindre mana.'
    },
    wispSwarm: {
      name: 'Irrblossvärm',
      desc: '{wisps} irrbloss dyker mot fiender i området för {dmg}% Intelligens totalt. De som besegras reser sig.'
    },
    processionOfSouls: {
      name: 'Själarnas tåg',
      desc: 'I {dur}s reser sig varje fiende som faller nära dig som din ande, och andar gör {atk}% mer.'
    },
    palmStrike: {
      name: 'Handflateslag',
      desc: 'Ett snabbt handflateslag för {dmg}% Smidighet i skada som knuffar fienden bakåt. Samlar {chi} chi.'
    },
    ironBody: {
      name: 'Järnkropp',
      desc: 'Fysisk skada du tar minskar med {reduce}%, och du har {hp}% mer hälsa.'
    },
    flyingKick: {
      name: 'Flygande spark',
      desc: 'Flyg mot målet och sparka för {dmg}% Smidighet i skada; fiender i vägen tar {path}%. Samlar {chi} chi.'
    },
    tigerStance: {
      name: 'Tigerställning',
      desc: 'I {dur}s: +{dmg}% skada och +{speed}% attackfart. Avslutar Tranställning.'
    },
    craneStance: {
      name: 'Tranställning',
      desc: 'I {dur}s: +{def}% Försvar, och du läker {regen}% av din hälsa i sekunden. Avslutar Tigerställning.'
    },
    flowingFists: {
      name: 'Flytande nävar',
      desc: 'Dina attacker har {chance}% chans att samla chi.'
    },
    hundredFists: {
      name: 'Hundra nävar',
      desc: 'En skur av {hits} slag för {dmg}% Smidighet i skada totalt. Samlar {chi} chi.'
    },
    risingDragon: {
      name: 'Stigande drake',
      desc: 'Lägg all chi på en uppercut: {dmg}% Smidighet i skada, +{per}% per chi. Fienden flyger upp.'
    },
    cranesGrace: {
      name: 'Tranans grace',
      desc: '+{dodge}% Undvik, och bedövningar och nedslag på dig är {cut}% kortare.'
    },
    whirlwindKick: {
      name: 'Virvelspark',
      desc: 'Sparka allt inom {radius} m två gånger för {dmg}% Smidighet i skada totalt. Samlar upp till {chi} chi.'
    },
    tigersFury: {
      name: 'Tigerns raseri',
      desc: '+{crit}% Kritisk chans och +{speed}% attackfart.'
    },
    mountainPalm: {
      name: 'Bergshand',
      desc: 'Lägg all chi: en jättehand faller för {dmg}% Smidighet i skada, +{per}% per chi, och slår fiender omkull.'
    },
    sharpNote: {
      name: 'Skarp ton',
      desc: 'En skarp ton för {dmg}% Karisma i skada. Fienden gör {weaken}% mindre skada i {dur}s.'
    },
    stagePresence: {
      name: 'Scennärvaro',
      desc: 'Dina färdigheter kostar {mana}% mindre mana, och du rör dig {move}% snabbare.'
    },
    marchingSong: {
      name: 'Marschsång',
      desc: 'En sång i {dur}s: du och allierade inom {radius} m rör er {move}% och anfaller {speed}% snabbare.'
    },
    lullaby: {
      name: 'Vaggvisa',
      desc: 'En mjuk melodi i en kon: varje fiende den når somnar i {dur}s.'
    },
    longRefrain: {
      name: 'Lång refräng',
      desc: 'Dina sånger varar {pct}% längre.'
    },
    balladOfValor: {
      name: 'Tapperhetens ballad',
      desc: 'En sång i {dur}s: du och allierade inom {radius} m gör {dmg}% mer skada och får {def}% Försvar.'
    },
    charmingSerenade: {
      name: 'Förtrollande serenad',
      desc: 'Förtrolla målet och fiender inom {radius} m: i {dur}s slåss de mot varandra.'
    },
    virtuoso: {
      name: 'Virtuos',
      desc: '{cdr}% kortare nedkylning och +{critDmg}% Kritisk skada.'
    },
    hymnOfMending: {
      name: 'Läkande hymn',
      desc: 'Tar bort dåliga effekter, sedan läker du och allierade inom {radius} m {regen}% hälsa i sekunden i {dur}s.'
    },
    crescendo: {
      name: 'Crescendo',
      desc: 'En ljudvåg inom {radius} m: {dmg}% Karisma i skada, +{per}% för varje sång du spelar.'
    },
    standingOvation: {
      name: 'Stående ovationer',
      desc: '+{dmg}% skada, och du tar {reduce}% mindre skada.'
    },
    grandFinale: {
      name: 'Stor final',
      desc: 'Spela allt i {dur}s (+{buff}% fart, skada, Försvar), sedan ett sista ackord: {dmg}% Karisma, fiender förtrollas.'
    }
  },
  slot: {
    main: 'Huvudhand',
    off: 'Andrahand',
    head: 'Huvud',
    body: 'Rustning',
    hands: 'Händer',
    feet: 'Fötter',
    trinket: 'Smycke'
  },
  tier: {
    '7': 'Mytisk',
    '1': 'Vanlig',
    '2': 'Ovanlig',
    '3': 'Sällsynt',
    '4': 'Episk',
    '5': 'Heroisk',
    '6': 'Legendarisk'
  },
  weapon: {
    melee: 'Närstrid · skalar med {attr}',
    ranged: 'Avstånd · skalar med {attr}',
    magic: 'Magi · skalar med {attr}',
    hit: 'skada per slag',
    dps: '{n} per sekund'
  },
  source: {
    gift: "Hittas i den första kistan i {zone}.",
    'siege': "Vunnen i belägringen av Bastionsvadet.",
    'infernal': "En helvetestvilling: faller i det invaderade {zone} eller smids av en smed.",
    arena: 'Vunnen i Colosseum.',
    smith: 'Smidd i en smedja.',
    mob: 'Släpps av monster. Område: {zone}.',
    chest: 'Finns i kistor. Område: {zone}.',
    boss: 'Släpps av bossen. Område: {zone}.',
    secret: 'Gömd i en hemlig kista. Område: {zone}.'
  },
  mod: {
    'demonBane': "+{n}% skada mot demoner",
    'demonLeech': "{n}% av skadan mot demoner helar dig",
    'beastBane': "+{n}% skada mot mytiska bestar",
    'fireWard': "{n}% mindre eldskada",
    'shadowWard': "{n}% mindre skuggskada",
    'demonWard': "{n}% mindre skada från demoner",
    'pylonBreaker': "+{n}% skada mot demonpyloner",
    'glassFinder': "{n}% chans att en dräpt demon lämnar extra demonglas",
    'waterWalk': "Vatten saktar inte ner dig",
    str: '+{n} Styrka',
    dex: '+{n} Smidighet',
    int: '+{n} Intelligens',
    end: '+{n} Uthållighet',
    skl: '+{n} Teknik',
    cha: '+{n} Karisma',
    allAttrs: '+{n} på varje attribut',
    strOrDex: '+{n} Styrka eller Smidighet, den som är högst',
    armor: '{n} Rustning',
    armorPct: '+{n}% Rustning',
    armorFromStr: 'Rustning från Styrka: +{n}%',
    block: '+{n}% Blockchans',
    dodge: '+{n}% Undvik',
    damageReduction: '+{n}% Skademinskning',
    physReduction: '{n}% mindre fysisk skada tagen',
    maxHp: '+{n} max Hälsa',
    maxHpPct: '+{n}% max Hälsa',
    maxMana: '+{n} max Mana',
    hpRegen: '+{n} Hälsa per sekund',
    stunDurationCut: 'Bedövningar på dig är {n}% kortare',
    damagePct: '+{n}% utdelad skada',
    critChance: '+{n}% Kritisk chans',
    critDamage: '+{n}% Kritisk skada',
    spellCrit: '+{n}% Kritisk chans för trollformler',
    attackSpeed: '+{n}% Attackfart',
    moveSpeed: '+{n}% Rörelsefart',
    cdr: 'Nedkylningen är {n}% kortare',
    manaDiscount: 'Trollformler kostar {n}% mindre mana',
    lifesteal: '+{n}% Livstjuv på all skada',
    physLifesteal: '+{n}% Livstjuv på fysiska träffar',
    lifeDrainPct: 'Livssug är {n}% starkare',
    bossDamage: '+{n}% skada mot bossar',
    backstab: '+{n}% Rygghuggsskada',
    minionDamage: 'Tjänare gör +{n}% skada',
    minionAttackSpeed: 'Tjänare anfaller {n}% snabbare',
    minionHp: 'Tjänare har +{n}% hälsa',
    burnOnHit: 'Attacker ger en Brand på {n} skada',
    freezeOnHit: 'Attacker har {n}% chans att frysa',
    pierce: 'Skott går igenom {n} fiender till',
    critCooldown: 'Kritiska träffar kortar all nedkylning med {n}s',
    extraBlastEvery: 'En extra energisalva var {n}:e skott',
    reflectOnBlock: 'En blockering kastar tillbaka {n} skada',
    fatalSave: 'Dödlig skada gör dig i stället osårbar i {n}s (en gång var 120s)',
    knockbackImmune: 'Immun mot knuffar',
    heatBuildCut: 'Hetta byggs upp {n}% långsammare',
    heatDissipation: 'Hetta sjunker {n}% snabbare',
    flaskDamage: 'Blodflaska gör +{n}% skada',
    igniteBonus: 'Eldformler bränner {n}% hårdare',
    stealthy: 'Rör sig tyst: fiender märker dig på {n}% kortare håll',
    fortitude: 'Stora träffar ger en sköld på {n}% hälsa',
    evasionHaste: 'När du undviker får du {n}% Hast',
    cauterize: 'Brinnande fiender gör {n}% mindre skada på dig',
    pyromaniac: 'Kritiska trollformler kortar eldnedkylning med {n}s',
    tribute: 'Tjänare tar {n}% av din skada',
    timeDistort: '{n}% av skadan du tar fördröjs',
    entropy: 'Kast kortar nedkylningen med {n}%',
    bloodToMana: '{n}% av den fysiska skada du tar kommer tillbaka som mana',
    bleedHeal: 'Att träffa en blödande fiende läker {n}% hälsa',
    overheatCrit: '+{n}% Kritisk skada medan du är överhettad',
    lowHealthDamage: 'Upp till +{n}% skada ju lägre din hälsa är',
    heatArmor: '{n}% mindre skada tagen medan värmen är halvfull eller mer',
    crumble: '+{n}% skada mot saktade, nedslagna eller förstenade fiender',
    lastStand: '{n}% mindre skada tagen under 30% hälsa',
    wildfire: 'En brinnande fiende som faller sätter fiender inom {n} m i brand',
    loyalty: 'En fallen tjänare helar dig {n}% hälsa',
    chillOnHit: 'Vanliga slag saktar ner med {n}% i 2 s',
    chillDamage: '+{n}% skada mot saktade eller frusna fiender',
    healPower: 'Helning du får är {n}% starkare',
    packDamage: '+{n}% skada för varje levande följeslagare (upp till 4)',
    reactionDamage: 'Elementreaktioner är {n}% starkare',
    soulRise: 'Besegrade fiender har {n}% chans att resa sig som din ande',
    chiOnHit: 'Attacker har {n}% chans att bygga upp chi',
    songLength: 'Sånger varar {n}% längre'
  },
  item: {
    'chimeraMane': { 'name': "Chimärens man" },
    'triFang': { 'name': "Tretand" },
    'warchiefsLongbowGun': { 'name': "Krigshövdingens långbågsgevär" },
    'hoofbreakerGreaves': { 'name': "Hovkrossar-benskydd" },
    'eyeOfTheDeep': { 'name': "Djupets öga" },
    'beamSplitter': { 'name': "Strålklyvare" },
    'riddleCrown': { 'name': "Gåtkronan" },
    'sandglassWand': { 'name': "Timglasstav" },
    'leviathanScale': { 'name': "Leviatanfjäll" },
    'tidecallerStaff': { 'name': "Tidvattenkallarens stav" },
    'hydraScaleGauntlets': { 'name': "Hydrafjällshandskar" },
    'manyHeadedFlail': { 'name': "Mångbent slaga" },
    'heartOfTheElderDragon': { 'name': "Den Uråldriga Drakens hjärta" },
    'dragonboneGreatsword': { 'name': "Drakbens-tvåhandssvärd" },
    'bastionBanner': { 'name': "Bastionens baner" },
    'wallwardensPlate': { 'name': "Murväktarens rustning" },
    'gatebreaker': { 'name': "Portkrossare" },
    'crownOfTheLastBastion': { 'name': "Den sista Bastionens krona" },
    heartOfTheArena: {
      name: 'Arenans hjärta'
    },
    mantleOfTheUndefeated: {
      name: 'Den obesegrades rustning'
    },
    crimsonBulwark: {
      name: 'Det karmosinröda bålverket'
    },
    sandstriderGreaves: {
      name: 'Sandvandrarens benskydd'
    },
    gripsOfTheGladiator: {
      name: 'Gladiatorns handskar'
    },
    laurelOfTheVictor: {
      name: 'Segrarens lager'
    },
    smithMasterMithrilGreaves: {
      name: 'Mästerliga mithrilbenskydd'
    },
    smithMasterAdamantGreaves: {
      name: 'Mästerliga adamantbenskydd'
    },
    smithMasterAetheriteGreaves: {
      name: 'Mästerliga aetheritbenskydd'
    },
    smithMithrilGreaves: {
      name: 'Mithrilbenskydd'
    },
    smithAdamantGreaves: {
      name: 'Adamantbenskydd'
    },
    smithAetheriteGreaves: {
      name: 'Aetheritbenskydd'
    },
    smithMasterMithrilPlate: {
      name: 'Mästerlig mithrilrustning'
    },
    smithMasterAdamantPlate: {
      name: 'Mästerlig adamantrustning'
    },
    smithMasterAetheritePlate: {
      name: 'Mästerlig aetheritrustning'
    },
    smithMithrilPlate: {
      name: 'Mithrilrustning'
    },
    smithAdamantPlate: {
      name: 'Adamantrustning'
    },
    smithAetheritePlate: {
      name: 'Aetheritrustning'
    },
    smithMasterMithrilHelm: {
      name: 'Mästerlig mithrilhjälm'
    },
    smithMasterAdamantHelm: {
      name: 'Mästerlig adamanthjälm'
    },
    smithMasterAetheriteHelm: {
      name: 'Mästerlig aetherithjälm'
    },
    smithMithrilHelm: {
      name: 'Mithrilhjälm'
    },
    smithAdamantHelm: {
      name: 'Adamanthjälm'
    },
    smithAetheriteHelm: {
      name: 'Aetherithjälm'
    },
    smithMasterMithrilShield: {
      name: 'Mästerlig mithrilsköld'
    },
    smithMasterAdamantShield: {
      name: 'Mästerlig adamantsköld'
    },
    smithMasterAetheriteShield: {
      name: 'Mästerlig aetheritsköld'
    },
    smithMithrilShield: {
      name: 'Mithrilsköld'
    },
    smithAdamantShield: {
      name: 'Adamantsköld'
    },
    smithAetheriteShield: {
      name: 'Aetheritsköld'
    },
    smithMasterMithrilHammer: {
      name: 'Mästerlig mithrilhammare'
    },
    smithMasterAdamantHammer: {
      name: 'Mästerlig adamanthammare'
    },
    smithMasterAetheriteHammer: {
      name: 'Mästerlig aetherithammare'
    },
    smithMithrilHammer: {
      name: 'Mithrilhammare'
    },
    smithAdamantHammer: {
      name: 'Adamanthammare'
    },
    smithAetheriteHammer: {
      name: 'Aetherithammare'
    },
    smithMasterMithrilSword: {
      name: 'Mästerligt mithrilsvärd'
    },
    smithMasterAdamantSword: {
      name: 'Mästerligt adamantsvärd'
    },
    smithMasterAetheriteSword: {
      name: 'Mästerligt aetheritsvärd'
    },
    smithMithrilSword: {
      name: 'Mithrilsvärd'
    },
    smithAdamantSword: {
      name: 'Adamantsvärd'
    },
    smithAetheriteSword: {
      name: 'Aetheritsvärd'
    },
    smithMasterGoldGreaves: {
      name: 'Mästerliga guldbenskydd'
    },
    smithGoldGreaves: {
      name: 'Guldbenskydd'
    },
    smithMasterGoldPlate: {
      name: 'Mästerlig guldrustning'
    },
    smithGoldPlate: {
      name: 'Guldrustning'
    },
    smithMasterGoldHelm: {
      name: 'Mästerlig guldhjälm'
    },
    smithGoldHelm: {
      name: 'Guldhjälm'
    },
    smithMasterGoldShield: {
      name: 'Mästerlig guldsköld'
    },
    smithGoldShield: {
      name: 'Guldsköld'
    },
    smithMasterGoldHammer: {
      name: 'Mästerlig guldhammare'
    },
    smithGoldHammer: {
      name: 'Guldhammare'
    },
    smithMasterGoldSword: {
      name: 'Mästerligt guldsvärd'
    },
    smithGoldSword: {
      name: 'Guldsvärd'
    },
    smithMasterSilverGreaves: {
      name: 'Mästerliga silverbenskydd'
    },
    smithSilverGreaves: {
      name: 'Silverbenskydd'
    },
    smithMasterSilverPlate: {
      name: 'Mästerlig silverrustning'
    },
    smithSilverPlate: {
      name: 'Silverrustning'
    },
    smithMasterSilverHelm: {
      name: 'Mästerlig silverhjälm'
    },
    smithSilverHelm: {
      name: 'Silverhjälm'
    },
    smithMasterSilverShield: {
      name: 'Mästerlig silversköld'
    },
    smithSilverShield: {
      name: 'Silversköld'
    },
    smithMasterSilverHammer: {
      name: 'Mästerlig silverhammare'
    },
    smithSilverHammer: {
      name: 'Silverhammare'
    },
    smithMasterSilverSword: {
      name: 'Mästerligt silversvärd'
    },
    smithSilverSword: {
      name: 'Silversvärd'
    },
    smithMasterIronGreaves: {
      name: 'Mästerliga järnbenskydd'
    },
    smithIronGreaves: {
      name: 'Järnbenskydd'
    },
    smithMasterIronPlate: {
      name: 'Mästerlig järnrustning'
    },
    smithIronPlate: {
      name: 'Järnrustning'
    },
    smithMasterIronHelm: {
      name: 'Mästerlig järnhjälm'
    },
    smithIronHelm: {
      name: 'Järnhjälm'
    },
    smithMasterIronShield: {
      name: 'Mästerlig järnsköld'
    },
    smithIronShield: {
      name: 'Järnsköld'
    },
    smithMasterIronHammer: {
      name: 'Mästerlig järnhammare'
    },
    smithIronHammer: {
      name: 'Järnhammare'
    },
    smithMasterIronSword: {
      name: 'Mästerligt järnsvärd'
    },
    smithMasterDexIronSword: {
      name: 'Mästerligt järndolk · SMI'
    },
    smithDexIronSword: {
      name: 'Järndolk · SMI'
    },
    smithMasterDexIronHammer: {
      name: 'Mästerligt järnrapier · SMI'
    },
    smithDexIronHammer: {
      name: 'Järnrapier · SMI'
    },
    smithMasterDexIronShield: {
      name: 'Mästerligt järnrundsköld · SMI'
    },
    smithDexIronShield: {
      name: 'Järnrundsköld · SMI'
    },
    smithMasterDexIronHelm: {
      name: 'Mästerligt järnhuva · SMI'
    },
    smithDexIronHelm: {
      name: 'Järnhuva · SMI'
    },
    smithMasterDexIronPlate: {
      name: 'Mästerligt järnläderrustning · SMI'
    },
    smithDexIronPlate: {
      name: 'Järnläderrustning · SMI'
    },
    smithMasterDexIronGreaves: {
      name: 'Mästerligt järnstövlar · SMI'
    },
    smithDexIronGreaves: {
      name: 'Järnstövlar · SMI'
    },
    smithMasterDexSilverSword: {
      name: 'Mästerligt silverdolk · SMI'
    },
    smithDexSilverSword: {
      name: 'Silverdolk · SMI'
    },
    smithMasterDexSilverHammer: {
      name: 'Mästerligt silverrapier · SMI'
    },
    smithDexSilverHammer: {
      name: 'Silverrapier · SMI'
    },
    smithMasterDexSilverShield: {
      name: 'Mästerligt silverrundsköld · SMI'
    },
    smithDexSilverShield: {
      name: 'Silverrundsköld · SMI'
    },
    smithMasterDexSilverHelm: {
      name: 'Mästerligt silverhuva · SMI'
    },
    smithDexSilverHelm: {
      name: 'Silverhuva · SMI'
    },
    smithMasterDexSilverPlate: {
      name: 'Mästerligt silverläderrustning · SMI'
    },
    smithDexSilverPlate: {
      name: 'Silverläderrustning · SMI'
    },
    smithMasterDexSilverGreaves: {
      name: 'Mästerligt silverstövlar · SMI'
    },
    smithDexSilverGreaves: {
      name: 'Silverstövlar · SMI'
    },
    smithMasterDexGoldSword: {
      name: 'Mästerligt gulddolk · SMI'
    },
    smithDexGoldSword: {
      name: 'Gulddolk · SMI'
    },
    smithMasterDexGoldHammer: {
      name: 'Mästerligt guldrapier · SMI'
    },
    smithDexGoldHammer: {
      name: 'Guldrapier · SMI'
    },
    smithMasterDexGoldShield: {
      name: 'Mästerligt guldrundsköld · SMI'
    },
    smithDexGoldShield: {
      name: 'Guldrundsköld · SMI'
    },
    smithMasterDexGoldHelm: {
      name: 'Mästerligt guldhuva · SMI'
    },
    smithDexGoldHelm: {
      name: 'Guldhuva · SMI'
    },
    smithMasterDexGoldPlate: {
      name: 'Mästerligt guldläderrustning · SMI'
    },
    smithDexGoldPlate: {
      name: 'Guldläderrustning · SMI'
    },
    smithMasterDexGoldGreaves: {
      name: 'Mästerligt guldstövlar · SMI'
    },
    smithDexGoldGreaves: {
      name: 'Guldstövlar · SMI'
    },
    smithMasterDexMithrilSword: {
      name: 'Mästerligt mithrildolk · SMI'
    },
    smithMasterDexAdamantSword: {
      name: 'Mästerligt adamantdolk · SMI'
    },
    smithMasterDexAetheriteSword: {
      name: 'Mästerligt aetheritdolk · SMI'
    },
    smithDexMithrilSword: {
      name: 'Mithrildolk · SMI'
    },
    smithDexAdamantSword: {
      name: 'Adamantdolk · SMI'
    },
    smithDexAetheriteSword: {
      name: 'Aetheritdolk · SMI'
    },
    smithMasterDexMithrilHammer: {
      name: 'Mästerligt mithrilrapier · SMI'
    },
    smithMasterDexAdamantHammer: {
      name: 'Mästerligt adamantrapier · SMI'
    },
    smithMasterDexAetheriteHammer: {
      name: 'Mästerligt aetheritrapier · SMI'
    },
    smithDexMithrilHammer: {
      name: 'Mithrilrapier · SMI'
    },
    smithDexAdamantHammer: {
      name: 'Adamantrapier · SMI'
    },
    smithDexAetheriteHammer: {
      name: 'Aetheritrapier · SMI'
    },
    smithMasterDexMithrilShield: {
      name: 'Mästerligt mithrilrundsköld · SMI'
    },
    smithMasterDexAdamantShield: {
      name: 'Mästerligt adamantrundsköld · SMI'
    },
    smithMasterDexAetheriteShield: {
      name: 'Mästerligt aetheritrundsköld · SMI'
    },
    smithDexMithrilShield: {
      name: 'Mithrilrundsköld · SMI'
    },
    smithDexAdamantShield: {
      name: 'Adamantrundsköld · SMI'
    },
    smithDexAetheriteShield: {
      name: 'Aetheritrundsköld · SMI'
    },
    smithMasterDexMithrilHelm: {
      name: 'Mästerligt mithrilhuva · SMI'
    },
    smithMasterDexAdamantHelm: {
      name: 'Mästerligt adamanthuva · SMI'
    },
    smithMasterDexAetheriteHelm: {
      name: 'Mästerligt aetherithuva · SMI'
    },
    smithDexMithrilHelm: {
      name: 'Mithrilhuva · SMI'
    },
    smithDexAdamantHelm: {
      name: 'Adamanthuva · SMI'
    },
    smithDexAetheriteHelm: {
      name: 'Aetherithuva · SMI'
    },
    smithMasterDexMithrilPlate: {
      name: 'Mästerligt mithrilläderrustning · SMI'
    },
    smithMasterDexAdamantPlate: {
      name: 'Mästerligt adamantläderrustning · SMI'
    },
    smithMasterDexAetheritePlate: {
      name: 'Mästerligt aetheritläderrustning · SMI'
    },
    smithDexMithrilPlate: {
      name: 'Mithrilläderrustning · SMI'
    },
    smithDexAdamantPlate: {
      name: 'Adamantläderrustning · SMI'
    },
    smithDexAetheritePlate: {
      name: 'Aetheritläderrustning · SMI'
    },
    smithMasterDexMithrilGreaves: {
      name: 'Mästerligt mithrilstövlar · SMI'
    },
    smithMasterDexAdamantGreaves: {
      name: 'Mästerligt adamantstövlar · SMI'
    },
    smithMasterDexAetheriteGreaves: {
      name: 'Mästerligt aetheritstövlar · SMI'
    },
    smithDexMithrilGreaves: {
      name: 'Mithrilstövlar · SMI'
    },
    smithDexAdamantGreaves: {
      name: 'Adamantstövlar · SMI'
    },
    smithDexAetheriteGreaves: {
      name: 'Aetheritstövlar · SMI'
    },
    smithMasterIntIronSword: {
      name: 'Mästerligt järntrollstav · INT'
    },
    smithIntIronSword: {
      name: 'Järntrollstav · INT'
    },
    smithMasterIntIronHammer: {
      name: 'Mästerligt järnstav · INT'
    },
    smithIntIronHammer: {
      name: 'Järnstav · INT'
    },
    smithMasterIntIronShield: {
      name: 'Mästerligt järnbok · INT'
    },
    smithIntIronShield: {
      name: 'Järnbok · INT'
    },
    smithMasterIntIronHelm: {
      name: 'Mästerligt järndiadem · INT'
    },
    smithIntIronHelm: {
      name: 'Järndiadem · INT'
    },
    smithMasterIntIronPlate: {
      name: 'Mästerligt järnmantel · INT'
    },
    smithIntIronPlate: {
      name: 'Järnmantel · INT'
    },
    smithMasterIntIronGreaves: {
      name: 'Mästerligt järnstövlar · INT'
    },
    smithIntIronGreaves: {
      name: 'Järnstövlar · INT'
    },
    smithMasterIntSilverSword: {
      name: 'Mästerligt silvertrollstav · INT'
    },
    smithIntSilverSword: {
      name: 'Silvertrollstav · INT'
    },
    smithMasterIntSilverHammer: {
      name: 'Mästerligt silverstav · INT'
    },
    smithIntSilverHammer: {
      name: 'Silverstav · INT'
    },
    smithMasterIntSilverShield: {
      name: 'Mästerligt silverbok · INT'
    },
    smithIntSilverShield: {
      name: 'Silverbok · INT'
    },
    smithMasterIntSilverHelm: {
      name: 'Mästerligt silverdiadem · INT'
    },
    smithIntSilverHelm: {
      name: 'Silverdiadem · INT'
    },
    smithMasterIntSilverPlate: {
      name: 'Mästerligt silvermantel · INT'
    },
    smithIntSilverPlate: {
      name: 'Silvermantel · INT'
    },
    smithMasterIntSilverGreaves: {
      name: 'Mästerligt silverstövlar · INT'
    },
    smithIntSilverGreaves: {
      name: 'Silverstövlar · INT'
    },
    smithMasterIntGoldSword: {
      name: 'Mästerligt guldtrollstav · INT'
    },
    smithIntGoldSword: {
      name: 'Guldtrollstav · INT'
    },
    smithMasterIntGoldHammer: {
      name: 'Mästerligt guldstav · INT'
    },
    smithIntGoldHammer: {
      name: 'Guldstav · INT'
    },
    smithMasterIntGoldShield: {
      name: 'Mästerligt guldbok · INT'
    },
    smithIntGoldShield: {
      name: 'Guldbok · INT'
    },
    smithMasterIntGoldHelm: {
      name: 'Mästerligt gulddiadem · INT'
    },
    smithIntGoldHelm: {
      name: 'Gulddiadem · INT'
    },
    smithMasterIntGoldPlate: {
      name: 'Mästerligt guldmantel · INT'
    },
    smithIntGoldPlate: {
      name: 'Guldmantel · INT'
    },
    smithMasterIntGoldGreaves: {
      name: 'Mästerligt guldstövlar · INT'
    },
    smithIntGoldGreaves: {
      name: 'Guldstövlar · INT'
    },
    smithMasterIntMithrilSword: {
      name: 'Mästerligt mithriltrollstav · INT'
    },
    smithMasterIntAdamantSword: {
      name: 'Mästerligt adamanttrollstav · INT'
    },
    smithMasterIntAetheriteSword: {
      name: 'Mästerligt aetherittrollstav · INT'
    },
    smithIntMithrilSword: {
      name: 'Mithriltrollstav · INT'
    },
    smithIntAdamantSword: {
      name: 'Adamanttrollstav · INT'
    },
    smithIntAetheriteSword: {
      name: 'Aetherittrollstav · INT'
    },
    smithMasterIntMithrilHammer: {
      name: 'Mästerligt mithrilstav · INT'
    },
    smithMasterIntAdamantHammer: {
      name: 'Mästerligt adamantstav · INT'
    },
    smithMasterIntAetheriteHammer: {
      name: 'Mästerligt aetheritstav · INT'
    },
    smithIntMithrilHammer: {
      name: 'Mithrilstav · INT'
    },
    smithIntAdamantHammer: {
      name: 'Adamantstav · INT'
    },
    smithIntAetheriteHammer: {
      name: 'Aetheritstav · INT'
    },
    smithMasterIntMithrilShield: {
      name: 'Mästerligt mithrilbok · INT'
    },
    smithMasterIntAdamantShield: {
      name: 'Mästerligt adamantbok · INT'
    },
    smithMasterIntAetheriteShield: {
      name: 'Mästerligt aetheritbok · INT'
    },
    smithIntMithrilShield: {
      name: 'Mithrilbok · INT'
    },
    smithIntAdamantShield: {
      name: 'Adamantbok · INT'
    },
    smithIntAetheriteShield: {
      name: 'Aetheritbok · INT'
    },
    smithMasterIntMithrilHelm: {
      name: 'Mästerligt mithrildiadem · INT'
    },
    smithMasterIntAdamantHelm: {
      name: 'Mästerligt adamantdiadem · INT'
    },
    smithMasterIntAetheriteHelm: {
      name: 'Mästerligt aetheritdiadem · INT'
    },
    smithIntMithrilHelm: {
      name: 'Mithrildiadem · INT'
    },
    smithIntAdamantHelm: {
      name: 'Adamantdiadem · INT'
    },
    smithIntAetheriteHelm: {
      name: 'Aetheritdiadem · INT'
    },
    smithMasterIntMithrilPlate: {
      name: 'Mästerligt mithrilmantel · INT'
    },
    smithMasterIntAdamantPlate: {
      name: 'Mästerligt adamantmantel · INT'
    },
    smithMasterIntAetheritePlate: {
      name: 'Mästerligt aetheritmantel · INT'
    },
    smithIntMithrilPlate: {
      name: 'Mithrilmantel · INT'
    },
    smithIntAdamantPlate: {
      name: 'Adamantmantel · INT'
    },
    smithIntAetheritePlate: {
      name: 'Aetheritmantel · INT'
    },
    smithMasterIntMithrilGreaves: {
      name: 'Mästerligt mithrilstövlar · INT'
    },
    smithMasterIntAdamantGreaves: {
      name: 'Mästerligt adamantstövlar · INT'
    },
    smithMasterIntAetheriteGreaves: {
      name: 'Mästerligt aetheritstövlar · INT'
    },
    smithIntMithrilGreaves: {
      name: 'Mithrilstövlar · INT'
    },
    smithIntAdamantGreaves: {
      name: 'Adamantstövlar · INT'
    },
    smithIntAetheriteGreaves: {
      name: 'Aetheritstövlar · INT'
    },
    smithMasterSklIronSword: {
      name: 'Mästerligt järnpistol · TEK'
    },
    smithSklIronSword: {
      name: 'Järnpistol · TEK'
    },
    smithMasterSklIronHammer: {
      name: 'Mästerligt järngevär · TEK'
    },
    smithSklIronHammer: {
      name: 'Järngevär · TEK'
    },
    smithMasterSklIronShield: {
      name: 'Mästerligt järnbatteri · TEK'
    },
    smithSklIronShield: {
      name: 'Järnbatteri · TEK'
    },
    smithMasterSklIronHelm: {
      name: 'Mästerligt järnmössa · TEK'
    },
    smithSklIronHelm: {
      name: 'Järnmössa · TEK'
    },
    smithMasterSklIronPlate: {
      name: 'Mästerligt järnsele · TEK'
    },
    smithSklIronPlate: {
      name: 'Järnsele · TEK'
    },
    smithMasterSklIronGreaves: {
      name: 'Mästerligt järnstövlar · TEK'
    },
    smithSklIronGreaves: {
      name: 'Järnstövlar · TEK'
    },
    smithMasterSklSilverSword: {
      name: 'Mästerligt silverpistol · TEK'
    },
    smithSklSilverSword: {
      name: 'Silverpistol · TEK'
    },
    smithMasterSklSilverHammer: {
      name: 'Mästerligt silvergevär · TEK'
    },
    smithSklSilverHammer: {
      name: 'Silvergevär · TEK'
    },
    smithMasterSklSilverShield: {
      name: 'Mästerligt silverbatteri · TEK'
    },
    smithSklSilverShield: {
      name: 'Silverbatteri · TEK'
    },
    smithMasterSklSilverHelm: {
      name: 'Mästerligt silvermössa · TEK'
    },
    smithSklSilverHelm: {
      name: 'Silvermössa · TEK'
    },
    smithMasterSklSilverPlate: {
      name: 'Mästerligt silversele · TEK'
    },
    smithSklSilverPlate: {
      name: 'Silversele · TEK'
    },
    smithMasterSklSilverGreaves: {
      name: 'Mästerligt silverstövlar · TEK'
    },
    smithSklSilverGreaves: {
      name: 'Silverstövlar · TEK'
    },
    smithMasterSklGoldSword: {
      name: 'Mästerligt guldpistol · TEK'
    },
    smithSklGoldSword: {
      name: 'Guldpistol · TEK'
    },
    smithMasterSklGoldHammer: {
      name: 'Mästerligt guldgevär · TEK'
    },
    smithSklGoldHammer: {
      name: 'Guldgevär · TEK'
    },
    smithMasterSklGoldShield: {
      name: 'Mästerligt guldbatteri · TEK'
    },
    smithSklGoldShield: {
      name: 'Guldbatteri · TEK'
    },
    smithMasterSklGoldHelm: {
      name: 'Mästerligt guldmössa · TEK'
    },
    smithSklGoldHelm: {
      name: 'Guldmössa · TEK'
    },
    smithMasterSklGoldPlate: {
      name: 'Mästerligt guldsele · TEK'
    },
    smithSklGoldPlate: {
      name: 'Guldsele · TEK'
    },
    smithMasterSklGoldGreaves: {
      name: 'Mästerligt guldstövlar · TEK'
    },
    smithSklGoldGreaves: {
      name: 'Guldstövlar · TEK'
    },
    smithMasterSklMithrilSword: {
      name: 'Mästerligt mithrilpistol · TEK'
    },
    smithMasterSklAdamantSword: {
      name: 'Mästerligt adamantpistol · TEK'
    },
    smithMasterSklAetheriteSword: {
      name: 'Mästerligt aetheritpistol · TEK'
    },
    smithSklMithrilSword: {
      name: 'Mithrilpistol · TEK'
    },
    smithSklAdamantSword: {
      name: 'Adamantpistol · TEK'
    },
    smithSklAetheriteSword: {
      name: 'Aetheritpistol · TEK'
    },
    smithMasterSklMithrilHammer: {
      name: 'Mästerligt mithrilgevär · TEK'
    },
    smithMasterSklAdamantHammer: {
      name: 'Mästerligt adamantgevär · TEK'
    },
    smithMasterSklAetheriteHammer: {
      name: 'Mästerligt aetheritgevär · TEK'
    },
    smithSklMithrilHammer: {
      name: 'Mithrilgevär · TEK'
    },
    smithSklAdamantHammer: {
      name: 'Adamantgevär · TEK'
    },
    smithSklAetheriteHammer: {
      name: 'Aetheritgevär · TEK'
    },
    smithMasterSklMithrilShield: {
      name: 'Mästerligt mithrilbatteri · TEK'
    },
    smithMasterSklAdamantShield: {
      name: 'Mästerligt adamantbatteri · TEK'
    },
    smithMasterSklAetheriteShield: {
      name: 'Mästerligt aetheritbatteri · TEK'
    },
    smithSklMithrilShield: {
      name: 'Mithrilbatteri · TEK'
    },
    smithSklAdamantShield: {
      name: 'Adamantbatteri · TEK'
    },
    smithSklAetheriteShield: {
      name: 'Aetheritbatteri · TEK'
    },
    smithMasterSklMithrilHelm: {
      name: 'Mästerligt mithrilmössa · TEK'
    },
    smithMasterSklAdamantHelm: {
      name: 'Mästerligt adamantmössa · TEK'
    },
    smithMasterSklAetheriteHelm: {
      name: 'Mästerligt aetheritmössa · TEK'
    },
    smithSklMithrilHelm: {
      name: 'Mithrilmössa · TEK'
    },
    smithSklAdamantHelm: {
      name: 'Adamantmössa · TEK'
    },
    smithSklAetheriteHelm: {
      name: 'Aetheritmössa · TEK'
    },
    smithMasterSklMithrilPlate: {
      name: 'Mästerligt mithrilsele · TEK'
    },
    smithMasterSklAdamantPlate: {
      name: 'Mästerligt adamantsele · TEK'
    },
    smithMasterSklAetheritePlate: {
      name: 'Mästerligt aetheritsele · TEK'
    },
    smithSklMithrilPlate: {
      name: 'Mithrilsele · TEK'
    },
    smithSklAdamantPlate: {
      name: 'Adamantsele · TEK'
    },
    smithSklAetheritePlate: {
      name: 'Aetheritsele · TEK'
    },
    smithMasterSklMithrilGreaves: {
      name: 'Mästerligt mithrilstövlar · TEK'
    },
    smithMasterSklAdamantGreaves: {
      name: 'Mästerligt adamantstövlar · TEK'
    },
    smithMasterSklAetheriteGreaves: {
      name: 'Mästerligt aetheritstövlar · TEK'
    },
    smithSklMithrilGreaves: {
      name: 'Mithrilstövlar · TEK'
    },
    smithSklAdamantGreaves: {
      name: 'Adamantstövlar · TEK'
    },
    smithSklAetheriteGreaves: {
      name: 'Aetheritstövlar · TEK'
    },
    smithMasterChaIronSword: {
      name: 'Mästerligt järnspira · KAR'
    },
    smithChaIronSword: {
      name: 'Järnspira · KAR'
    },
    smithMasterChaIronHammer: {
      name: 'Mästerligt järnbanér · KAR'
    },
    smithChaIronHammer: {
      name: 'Järnbanér · KAR'
    },
    smithMasterChaIronShield: {
      name: 'Mästerligt järnkodex · KAR'
    },
    smithChaIronShield: {
      name: 'Järnkodex · KAR'
    },
    smithMasterChaIronHelm: {
      name: 'Mästerligt järnkrona · KAR'
    },
    smithChaIronHelm: {
      name: 'Järnkrona · KAR'
    },
    smithMasterChaIronPlate: {
      name: 'Mästerligt järnvapenrock · KAR'
    },
    smithChaIronPlate: {
      name: 'Järnvapenrock · KAR'
    },
    smithMasterChaIronGreaves: {
      name: 'Mästerligt järnstövlar · KAR'
    },
    smithChaIronGreaves: {
      name: 'Järnstövlar · KAR'
    },
    smithMasterChaSilverSword: {
      name: 'Mästerligt silverspira · KAR'
    },
    smithChaSilverSword: {
      name: 'Silverspira · KAR'
    },
    smithMasterChaSilverHammer: {
      name: 'Mästerligt silverbanér · KAR'
    },
    smithChaSilverHammer: {
      name: 'Silverbanér · KAR'
    },
    smithMasterChaSilverShield: {
      name: 'Mästerligt silverkodex · KAR'
    },
    smithChaSilverShield: {
      name: 'Silverkodex · KAR'
    },
    smithMasterChaSilverHelm: {
      name: 'Mästerligt silverkrona · KAR'
    },
    smithChaSilverHelm: {
      name: 'Silverkrona · KAR'
    },
    smithMasterChaSilverPlate: {
      name: 'Mästerligt silvervapenrock · KAR'
    },
    smithChaSilverPlate: {
      name: 'Silvervapenrock · KAR'
    },
    smithMasterChaSilverGreaves: {
      name: 'Mästerligt silverstövlar · KAR'
    },
    smithChaSilverGreaves: {
      name: 'Silverstövlar · KAR'
    },
    smithMasterChaGoldSword: {
      name: 'Mästerligt guldspira · KAR'
    },
    smithChaGoldSword: {
      name: 'Guldspira · KAR'
    },
    smithMasterChaGoldHammer: {
      name: 'Mästerligt guldbanér · KAR'
    },
    smithChaGoldHammer: {
      name: 'Guldbanér · KAR'
    },
    smithMasterChaGoldShield: {
      name: 'Mästerligt guldkodex · KAR'
    },
    smithChaGoldShield: {
      name: 'Guldkodex · KAR'
    },
    smithMasterChaGoldHelm: {
      name: 'Mästerligt guldkrona · KAR'
    },
    smithChaGoldHelm: {
      name: 'Guldkrona · KAR'
    },
    smithMasterChaGoldPlate: {
      name: 'Mästerligt guldvapenrock · KAR'
    },
    smithChaGoldPlate: {
      name: 'Guldvapenrock · KAR'
    },
    smithMasterChaGoldGreaves: {
      name: 'Mästerligt guldstövlar · KAR'
    },
    smithChaGoldGreaves: {
      name: 'Guldstövlar · KAR'
    },
    smithMasterChaMithrilSword: {
      name: 'Mästerligt mithrilspira · KAR'
    },
    smithMasterChaAdamantSword: {
      name: 'Mästerligt adamantspira · KAR'
    },
    smithMasterChaAetheriteSword: {
      name: 'Mästerligt aetheritspira · KAR'
    },
    smithChaMithrilSword: {
      name: 'Mithrilspira · KAR'
    },
    smithChaAdamantSword: {
      name: 'Adamantspira · KAR'
    },
    smithChaAetheriteSword: {
      name: 'Aetheritspira · KAR'
    },
    smithMasterChaMithrilHammer: {
      name: 'Mästerligt mithrilbanér · KAR'
    },
    smithMasterChaAdamantHammer: {
      name: 'Mästerligt adamantbanér · KAR'
    },
    smithMasterChaAetheriteHammer: {
      name: 'Mästerligt aetheritbanér · KAR'
    },
    smithChaMithrilHammer: {
      name: 'Mithrilbanér · KAR'
    },
    smithChaAdamantHammer: {
      name: 'Adamantbanér · KAR'
    },
    smithChaAetheriteHammer: {
      name: 'Aetheritbanér · KAR'
    },
    smithMasterChaMithrilShield: {
      name: 'Mästerligt mithrilkodex · KAR'
    },
    smithMasterChaAdamantShield: {
      name: 'Mästerligt adamantkodex · KAR'
    },
    smithMasterChaAetheriteShield: {
      name: 'Mästerligt aetheritkodex · KAR'
    },
    smithChaMithrilShield: {
      name: 'Mithrilkodex · KAR'
    },
    smithChaAdamantShield: {
      name: 'Adamantkodex · KAR'
    },
    smithChaAetheriteShield: {
      name: 'Aetheritkodex · KAR'
    },
    smithMasterChaMithrilHelm: {
      name: 'Mästerligt mithrilkrona · KAR'
    },
    smithMasterChaAdamantHelm: {
      name: 'Mästerligt adamantkrona · KAR'
    },
    smithMasterChaAetheriteHelm: {
      name: 'Mästerligt aetheritkrona · KAR'
    },
    smithChaMithrilHelm: {
      name: 'Mithrilkrona · KAR'
    },
    smithChaAdamantHelm: {
      name: 'Adamantkrona · KAR'
    },
    smithChaAetheriteHelm: {
      name: 'Aetheritkrona · KAR'
    },
    smithMasterChaMithrilPlate: {
      name: 'Mästerligt mithrilvapenrock · KAR'
    },
    smithMasterChaAdamantPlate: {
      name: 'Mästerligt adamantvapenrock · KAR'
    },
    smithMasterChaAetheritePlate: {
      name: 'Mästerligt aetheritvapenrock · KAR'
    },
    smithChaMithrilPlate: {
      name: 'Mithrilvapenrock · KAR'
    },
    smithChaAdamantPlate: {
      name: 'Adamantvapenrock · KAR'
    },
    smithChaAetheritePlate: {
      name: 'Aetheritvapenrock · KAR'
    },
    smithMasterChaMithrilGreaves: {
      name: 'Mästerligt mithrilstövlar · KAR'
    },
    smithMasterChaAdamantGreaves: {
      name: 'Mästerligt adamantstövlar · KAR'
    },
    smithMasterChaAetheriteGreaves: {
      name: 'Mästerligt aetheritstövlar · KAR'
    },
    smithChaMithrilGreaves: {
      name: 'Mithrilstövlar · KAR'
    },
    smithChaAdamantGreaves: {
      name: 'Adamantstövlar · KAR'
    },
    smithChaAetheriteGreaves: {
      name: 'Aetheritstövlar · KAR'
    },
    smithMasterEndIronSword: {
      name: 'Mästerligt järnstridsklubba · UTH'
    },
    smithEndIronSword: {
      name: 'Järnstridsklubba · UTH'
    },
    smithMasterEndIronHammer: {
      name: 'Mästerligt järnyxa · UTH'
    },
    smithEndIronHammer: {
      name: 'Järnyxa · UTH'
    },
    smithMasterEndIronShield: {
      name: 'Mästerlig järnsköld · UTH'
    },
    smithEndIronShield: {
      name: 'Järnsköld · UTH'
    },
    smithMasterEndIronHelm: {
      name: 'Mästerlig järnhjälm · UTH'
    },
    smithEndIronHelm: {
      name: 'Järnhjälm · UTH'
    },
    smithMasterEndIronPlate: {
      name: 'Mästerlig järnrustning · UTH'
    },
    smithEndIronPlate: {
      name: 'Järnrustning · UTH'
    },
    smithMasterEndIronGreaves: {
      name: 'Mästerliga järnbenskydd · UTH'
    },
    smithEndIronGreaves: {
      name: 'Järnbenskydd · UTH'
    },
    smithMasterEndSilverSword: {
      name: 'Mästerligt silverstridsklubba · UTH'
    },
    smithEndSilverSword: {
      name: 'Silverstridsklubba · UTH'
    },
    smithMasterEndSilverHammer: {
      name: 'Mästerligt silveryxa · UTH'
    },
    smithEndSilverHammer: {
      name: 'Silveryxa · UTH'
    },
    smithMasterEndSilverShield: {
      name: 'Mästerlig silversköld · UTH'
    },
    smithEndSilverShield: {
      name: 'Silversköld · UTH'
    },
    smithMasterEndSilverHelm: {
      name: 'Mästerlig silverhjälm · UTH'
    },
    smithEndSilverHelm: {
      name: 'Silverhjälm · UTH'
    },
    smithMasterEndSilverPlate: {
      name: 'Mästerlig silverrustning · UTH'
    },
    smithEndSilverPlate: {
      name: 'Silverrustning · UTH'
    },
    smithMasterEndSilverGreaves: {
      name: 'Mästerliga silverbenskydd · UTH'
    },
    smithEndSilverGreaves: {
      name: 'Silverbenskydd · UTH'
    },
    smithMasterEndGoldSword: {
      name: 'Mästerligt guldstridsklubba · UTH'
    },
    smithEndGoldSword: {
      name: 'Guldstridsklubba · UTH'
    },
    smithMasterEndGoldHammer: {
      name: 'Mästerligt guldyxa · UTH'
    },
    smithEndGoldHammer: {
      name: 'Guldyxa · UTH'
    },
    smithMasterEndGoldShield: {
      name: 'Mästerlig guldsköld · UTH'
    },
    smithEndGoldShield: {
      name: 'Guldsköld · UTH'
    },
    smithMasterEndGoldHelm: {
      name: 'Mästerlig guldhjälm · UTH'
    },
    smithEndGoldHelm: {
      name: 'Guldhjälm · UTH'
    },
    smithMasterEndGoldPlate: {
      name: 'Mästerlig guldrustning · UTH'
    },
    smithEndGoldPlate: {
      name: 'Guldrustning · UTH'
    },
    smithMasterEndGoldGreaves: {
      name: 'Mästerliga guldbenskydd · UTH'
    },
    smithEndGoldGreaves: {
      name: 'Guldbenskydd · UTH'
    },
    smithMasterEndMithrilSword: {
      name: 'Mästerligt mithrilstridsklubba · UTH'
    },
    smithMasterEndAdamantSword: {
      name: 'Mästerligt adamantstridsklubba · UTH'
    },
    smithMasterEndAetheriteSword: {
      name: 'Mästerligt aetheritstridsklubba · UTH'
    },
    smithEndMithrilSword: {
      name: 'Mithrilstridsklubba · UTH'
    },
    smithEndAdamantSword: {
      name: 'Adamantstridsklubba · UTH'
    },
    smithEndAetheriteSword: {
      name: 'Aetheritstridsklubba · UTH'
    },
    smithMasterEndMithrilHammer: {
      name: 'Mästerligt mithrilyxa · UTH'
    },
    smithMasterEndAdamantHammer: {
      name: 'Mästerligt adamantyxa · UTH'
    },
    smithMasterEndAetheriteHammer: {
      name: 'Mästerligt aetherityxa · UTH'
    },
    smithEndMithrilHammer: {
      name: 'Mithrilyxa · UTH'
    },
    smithEndAdamantHammer: {
      name: 'Adamantyxa · UTH'
    },
    smithEndAetheriteHammer: {
      name: 'Aetherityxa · UTH'
    },
    smithMasterEndMithrilShield: {
      name: 'Mästerlig mithrilsköld · UTH'
    },
    smithMasterEndAdamantShield: {
      name: 'Mästerlig adamantsköld · UTH'
    },
    smithMasterEndAetheriteShield: {
      name: 'Mästerlig aetheritsköld · UTH'
    },
    smithEndMithrilShield: {
      name: 'Mithrilsköld · UTH'
    },
    smithEndAdamantShield: {
      name: 'Adamantsköld · UTH'
    },
    smithEndAetheriteShield: {
      name: 'Aetheritsköld · UTH'
    },
    smithMasterEndMithrilHelm: {
      name: 'Mästerlig mithrilhjälm · UTH'
    },
    smithMasterEndAdamantHelm: {
      name: 'Mästerlig adamanthjälm · UTH'
    },
    smithMasterEndAetheriteHelm: {
      name: 'Mästerlig aetherithjälm · UTH'
    },
    smithEndMithrilHelm: {
      name: 'Mithrilhjälm · UTH'
    },
    smithEndAdamantHelm: {
      name: 'Adamanthjälm · UTH'
    },
    smithEndAetheriteHelm: {
      name: 'Aetherithjälm · UTH'
    },
    smithMasterEndMithrilPlate: {
      name: 'Mästerlig mithrilrustning · UTH'
    },
    smithMasterEndAdamantPlate: {
      name: 'Mästerlig adamantrustning · UTH'
    },
    smithMasterEndAetheritePlate: {
      name: 'Mästerlig aetheritrustning · UTH'
    },
    smithEndMithrilPlate: {
      name: 'Mithrilrustning · UTH'
    },
    smithEndAdamantPlate: {
      name: 'Adamantrustning · UTH'
    },
    smithEndAetheritePlate: {
      name: 'Aetheritrustning · UTH'
    },
    smithMasterEndMithrilGreaves: {
      name: 'Mästerliga mithrilbenskydd · UTH'
    },
    smithMasterEndAdamantGreaves: {
      name: 'Mästerliga adamantbenskydd · UTH'
    },
    smithMasterEndAetheriteGreaves: {
      name: 'Mästerliga aetheritbenskydd · UTH'
    },
    smithEndMithrilGreaves: {
      name: 'Mithrilbenskydd · UTH'
    },
    smithEndAdamantGreaves: {
      name: 'Adamantbenskydd · UTH'
    },
    smithEndAetheriteGreaves: {
      name: 'Aetheritbenskydd · UTH'
    },
    smithIronSword: {
      name: 'Järnsvärd'
    },
    rustedShortsword: {
      name: 'Rostigt kortsvärd'
    },
    hedgeMagesHat: { name: "Häcktrollkarlens hatt" },
    denMothersRing: { name: "Idmoderns ring" },
    sunfordBlade: {
      name: "Sunford-klingan"
    },
    apprenticeStaff: {
      name: 'Lärlingsstav'
    },
    scoutsHandgun: {
      name: 'Spejarens pistol'
    },
    ironBroadsword: {
      name: 'Bredsvärd av järn'
    },
    vipinsStiletto: {
      name: 'Vipins stilett'
    },
    aetherCarbine: {
      name: 'Eterkarbin'
    },
    ashenGreatsword: {
      name: 'Askgrått storsvärd'
    },
    archmageWand: {
      name: 'Ärkemagikerns trollstav'
    },
    chronoBlade: {
      name: 'Kronoklinga'
    },
    bloodForgedAxe: {
      name: 'Blodsmidd yxa'
    },
    voidCannon: {
      name: 'Tomhetskanon'
    },
    dragonSmasher: {
      name: 'Drakkrossare'
    },
    bladeOfTheUnbound: {
      name: 'De obundnas klinga'
    },
    aetheriumDestroyer: {
      name: 'Eteriumförgörare'
    },
    woodenBuckler: {
      name: 'Träbuckla'
    },
    tomeOfNovices: {
      name: 'Novisernas lunta'
    },
    ironShield: {
      name: 'Järnsköld'
    },
    syringeOfTheAdept: {
      name: 'Adeptens spruta'
    },
    aethericBattery: {
      name: 'Eterbatteri'
    },
    aegisTowerShield: {
      name: 'Aegis-tornsköld'
    },
    orbOfEternalFlame: {
      name: 'Den eviga lågans klot'
    },
    shieldOfTheFallen: {
      name: 'De fallnas sköld'
    },
    paddedTunic: {
      name: 'Vadderad tunika'
    },
    leatherDoublet: {
      name: 'Läderjacka'
    },
    chainmailVest: {
      name: 'Ringbrynjeväst'
    },
    scholarsRobe: {
      name: 'Den lärdes kåpa'
    },
    reinforcedPlate: {
      name: 'Förstärkt plåtrustning'
    },
    assassinsGarb: {
      name: 'Lönnmördarens dräkt'
    },
    chronoWeaverCloak: {
      name: 'Kronovävarens mantel'
    },
    bloodSoakedPlate: {
      name: 'Bloddränkt plåtrustning'
    },
    exoArmorChassis: {
      name: 'Exorustningschassi'
    },
    dragonscaleHauberk: {
      name: 'Drakfjällsbrynja'
    },
    vestmentsOfSovereign: {
      name: 'Suveränens skrud'
    },
    armorOfTheTitan: {
      name: 'Titanens rustning'
    },
    quiltedCap: {
      name: 'Vadderad mössa'
    },
    stalkersHood: {
      name: 'Smygarens huva'
    },
    ironcladHelm: {
      name: 'Järnklädd hjälm'
    },
    seersCirclet: {
      name: 'Siarens diadem'
    },
    wyrmguardGreathelm: {
      name: 'Drakvaktens storhjälm'
    },
    hatOfTheStarweaver: {
      name: 'Stjärnvävarens hatt'
    },
    hideGloves: {
      name: 'Skinnhandskar'
    },
    ironGauntlets: {
      name: 'Järnhandskar'
    },
    emberweaveGloves: {
      name: 'Glödvävda handskar'
    },
    duelistsGrips: {
      name: 'Duellantens grepp'
    },
    voidforgedGauntlets: {
      name: 'Tomhetssmidda pansarhandskar'
    },
    gripsOfTheTempest: {
      name: 'Stormens grepp'
    },
    trailBoots: {
      name: 'Stigstövlar'
    },
    pathfindersBoots: {
      name: 'Stigfinnarens stövlar'
    },
    forgeplateGreaves: {
      name: 'Smedjeplåtens benskydd'
    },
    mistwalkerBoots: {
      name: 'Dimvandrarens stövlar'
    },
    stormstrideGreaves: {
      name: 'Stormstegets benskydd'
    },
    treadsOfTheHorizon: {
      name: 'Horisontens steg'
    },
    copperBand: {
      name: 'Kopparring'
    },
    ringOfMending: {
      name: 'Läkningens ring'
    },
    bandOfSwiftness: {
      name: 'Snabbhetens ring'
    },
    castersEmblem: {
      name: 'Besvärjarens emblem'
    },
    infiltratorsCharm: {
      name: 'Infiltratörens amulett'
    },
    timekeepersHourglass: {
      name: 'Tidväktarens timglas'
    },
    oraclesHourglass: { name: 'Orakelns timglas' },
    ringOfTheVampyre: {
      name: 'Vampyrens ring'
    },
    sovereignsSignet: {
      name: 'Suveränens sigill'
    },
    heraldsPin: {
      name: 'Härolds nål'
    },
    hymnalOfTheRoad: {
      name: 'Vägens psalmbok'
    },
    shepherdsCrook: {
      name: 'Herdestav'
    },
    minstrelsHat: {
      name: 'Spelmanshatt'
    },
    pilgrimsSandals: {
      name: 'Pilgrimssandaler'
    },
    falconersGloves: {
      name: 'Falkenerarhandskar'
    },
    bellOfTheHerd: {
      name: 'Hjordens bjällra'
    },
    bannerOfTheHost: {
      name: 'Härskarans fana'
    },
    heraldsTabard: {
      name: 'Härolds vapenrock'
    },
    codexOfOaths: {
      name: 'Edernas kodex'
    },
    crownOfTheRightfulKing: {
      name: 'Den rättmätige kungens krona'
    },
    scepterOfTheFirstKing: {
      name: 'Den förste kungens spira'
    },
    pickpocketsKnife: {
      name: 'Ficktjuvens kniv'
    },
    serpentsFang: {
      name: 'Ormfång'
    },
    phantomRapier: {
      name: 'Spökrappir'
    },
    fangOfTheWindless: {
      name: 'Vindlöshetens huggtand'
    },
    roguesBuckler: {
      name: 'Skurkens parerbuckla'
    },
    venomVial: {
      name: 'Giftflaska'
    },
    swiftguardBuckler: {
      name: 'Snabbvaktens buckla'
    },
    nightshadeFlask: {
      name: 'Nattskuggeflaska'
    },
    windveilTarge: {
      name: 'Vindslöjans targe'
    },
    shadowdancersBuckler: {
      name: 'Skuggdansarens buckla'
    },
    scoutsBandana: {
      name: 'Spejarens bandana'
    },
    nightcowl: {
      name: 'Nattkåpa'
    },
    shadowveilHood: {
      name: 'Skuggslöjans huva'
    },
    windrunnersCap: {
      name: 'Vindlöparens keps'
    },
    maskOfTheSilentWind: {
      name: 'Den tysta vindens mask'
    },
    rangersJerkin: {
      name: 'Rangerns jacka'
    },
    nightstalkerLeathers: {
      name: 'Nattjägarens läder'
    },
    windridersHarness: {
      name: 'Vindryttarens sele'
    },
    mantleOfTheShadowDancer: {
      name: 'Skuggdansarens mantel'
    },
    thiefsGloves: {
      name: 'Tjuvens handskar'
    },
    cutpurseGloves: {
      name: 'Fickkniveshandskar'
    },
    glovesOfTheGale: {
      name: 'Stormens handskar'
    },
    softSoledShoes: {
      name: 'Mjuksulade skor'
    },
    catStepBoots: {
      name: 'Kattstegsstövlar'
    },
    shadowstepBoots: {
      name: 'Skuggstegsstövlar'
    },
    windstrideBoots: {
      name: 'Vindstegsstövlar'
    },
    luckyCoin: {
      name: 'Lyckomynt'
    },
    shadowBand: {
      name: 'Skuggband'
    },
    sandglassOfTheSwift: {
      name: 'De snabbas timglas'
    },
    talonCharm: {
      name: 'Klokarm'
    },
    windheart: {
      name: 'Vindhjärta'
    },
    ashwallHeater: {
      name: 'Askmurssköld'
    },
    wyrmhidePavise: {
      name: 'Drakhudspaves'
    },
    footmansKettleHat: {
      name: 'Fotsoldatens kokkärlshatt'
    },
    ironbrowSallet: {
      name: 'Järnbrynshjälm'
    },
    warlordsBarbute: {
      name: 'Krigsherrens barbut'
    },
    helmOfTheSunderedThrone: {
      name: 'Den söndrade tronens hjälm'
    },
    recruitsCuirass: {
      name: 'Rekryts kyrass'
    },
    stonecuttersMitts: {
      name: 'Stenhuggarens vantar'
    },
    ashforgedGauntlets: {
      name: 'Askesmidda pansarhandskar'
    },
    warbringerGauntlets: {
      name: 'Krigsbringarens pansarhandskar'
    },
    titanfistGauntlets: {
      name: 'Titanknytnävens pansarhandskar'
    },
    footmansGreaves: {
      name: 'Fotsoldatens benskenor'
    },
    ironshodGreaves: {
      name: 'Järnbeslagna benskenor'
    },
    warlordsSabatons: {
      name: 'Krigsherrens sabatoner'
    },
    greavesOfTheMountainfall: {
      name: 'Bergrasets benskenor'
    },
    sergeantsSignet: {
      name: 'Sergeantens signetring'
    },
    brawlersKnuckleRing: {
      name: 'Slagskämpens knogjärn'
    },
    bloodiedWarMedal: {
      name: 'Blodbesudlad krigsmedalj'
    },
    watchmansCudgel: {
      name: 'Väktarens batong'
    },
    ironboundMace: {
      name: 'Järnbunden stridsklubba'
    },
    stonehideCleaver: {
      name: 'Stenhudsklyvare'
    },
    bulwarkMaul: {
      name: 'Bålverksslägga'
    },
    mountainsplitterAxe: {
      name: 'Bergklyvarexe'
    },
    everstandWarmace: {
      name: 'Orubblig krigsklubba'
    },
    emberwallBastion: {
      name: 'Glödmursbastion'
    },
    stonewardenHelm: {
      name: 'Stenväktarens hjälm'
    },
    colossusVisage: {
      name: 'Kolossens anlete'
    },
    diggersGauntlets: {
      name: 'Grävarens pansarhandskar'
    },
    bastionGauntlets: {
      name: 'Bastionens pansarhandskar'
    },
    glacierplateGauntlets: {
      name: 'Glaciärplåtens pansarhandskar'
    },
    gauntletsOfEndlessVigil: {
      name: 'Den eviga vakans pansarhandskar'
    },
    hearthstoneCharm: {
      name: 'Härdstenstalisman'
    },
    ironheartPendant: {
      name: 'Järnhjärtshänge'
    },
    hedgewizardsWand: {
      name: 'Häcktrollkarlens trollstav'
    },
    frostglassStaff: {
      name: 'Frostglasstav'
    },
    voidthreadWand: {
      name: 'Tomhetstrådens trollstav'
    },
    staffOfTheStarlessSky: {
      name: 'Den stjärnlösa himlens stav'
    },
    studentsGrimoire: {
      name: 'Elevens grimoar'
    },
    frostfireOrb: {
      name: 'Frosteldsklot'
    },
    orbOfTheUnwrittenHour: {
      name: 'Den oskrivna timmens klot'
    },
    apprenticesPointedCap: {
      name: 'Lärlingens spetsiga mössa'
    },
    sagesCirclet: {
      name: 'Den visas diadem'
    },
    cinderWizardsHat: {
      name: 'Askmagikerns hatt'
    },
    voidseerCirclet: {
      name: 'Tomhetsskådarens diadem'
    },
    apprenticesRobe: {
      name: 'Lärlingens mantel'
    },
    cinderthreadRobe: {
      name: 'Asktrådsmantel'
    },
    voidwovenRobe: {
      name: 'Tomhetsvävd mantel'
    },
    inkStainedGloves: {
      name: 'Bläckfläckade handskar'
    },
    spellthreadGloves: {
      name: 'Trollformelhandskar'
    },
    frostweaveGloves: {
      name: 'Frostvävda handskar'
    },
    starlitGloves: {
      name: 'Stjärnljushandskar'
    },
    glovesOfTheLastWord: {
      name: 'Det sista ordets handskar'
    },
    scribesSlippers: {
      name: 'Skrivarens tofflor'
    },
    moonstepSlippers: {
      name: 'Månstegstofflor'
    },
    emberstepBoots: {
      name: 'Glödstegsstövlar'
    },
    voidwalkerBoots: {
      name: 'Tomhetsvandrarens stövlar'
    },
    bootsOfTheWanderingStar: {
      name: 'Den vandrande stjärnans stövlar'
    },
    glowstonePendant: {
      name: 'Glödstenshänge'
    },
    scholarsSeal: {
      name: 'Lärdes sigill'
    },
    eyeOfTheArchon: {
      name: 'Arkontens öga'
    },
    cinderRepeater: {
      name: 'Askrepetergevär'
    },
    glacierMortar: {
      name: 'Glaciärhandmortel'
    },
    sparkCell: {
      name: 'Gnistcell'
    },
    arcCapacitor: {
      name: 'Ljusbågskondensator'
    },
    aetherheartCell: {
      name: 'Eterhjärtecell'
    },
    marksmansVisor: {
      name: 'Skyttens visir'
    },
    sharpshootersCap: {
      name: 'Prickskyttens keps'
    },
    gunnersHarness: {
      name: 'Artilleristens sele'
    },
    steadyhandGloves: {
      name: 'Stadiga handens handskar'
    },
    gunsmithsGloves: {
      name: 'Bössmakarens handskar'
    },
    scrappersBoots: {
      name: 'Slagskämpens stövlar'
    },
    sharpshooterBoots: {
      name: 'Prickskyttens stövlar'
    },
    firingLineBoots: {
      name: 'Eldlinjens stövlar'
    },
    steadyfootBoots: {
      name: 'Fastfotens stövlar'
    },
    aetherstepBoots: {
      name: 'Eterstegsstövlar'
    },
    bootsOfTheLastShot: {
      name: 'Sista skottets stövlar'
    },
    brassCartridgeCharm: {
      name: 'Mässingspatronstalisman'
    },
    deadEyeLens: {
      name: 'Dödsblickens lins'
    },
    eagleEyeScope: {
      name: 'Örnögats kikare'
    },
    criersBaton: {
      name: 'Utropares stav'
    },
    droversStandard: {
      name: 'Drivarens standar'
    },
    marshalsSceptre: {
      name: 'Marskalkens spira'
    },
    balladBook: {
      name: 'Balladbok'
    },
    chronicleOfHeroes: {
      name: 'Hjältarnas krönika'
    },
    psalterOfTheHost: {
      name: 'Härens psalmbok'
    },
    tomeOfEternalReign: {
      name: 'Det eviga väldets band'
    },
    heraldsCap: {
      name: 'Härolds mössa'
    },
    singersCirclet: {
      name: 'Sångarens diadem'
    },
    diademOfTenThousandVoices: {
      name: 'De tiotusen rösternas diadem'
    },
    travelersWaistcoat: {
      name: 'Resenärens väst'
    },
    minstrelsMotley: {
      name: 'Spelmannens lappade dräkt'
    },
    troubadoursCoat: {
      name: 'Trubadurens kappa'
    },
    marshalsGreatcoat: {
      name: 'Marskalkens rock'
    },
    buskersGloves: {
      name: 'Gatumusikantens handskar'
    },
    drummersGloves: {
      name: 'Trummarens handskar'
    },
    standardBearersGloves: {
      name: 'Fanbärarens handskar'
    },
    gildedParadeGloves: {
      name: 'Förgyllda paradhandskar'
    },
    glovesOfTheCrownedHand: {
      name: 'Den krönta handens handskar'
    },
    wayfarersShoes: {
      name: 'Vandrarens skor'
    },
    troubadourBoots: {
      name: 'Trubadurens stövlar'
    },
    heraldsRidingBoots: {
      name: 'Härolds ridstövlar'
    },
    paradeBoots: {
      name: 'Paradstövlar'
    },
    bootsOfTheLongProcession: {
      name: 'Det långa tågets stövlar'
    },
    silverWhistle: {
      name: 'Silverpipa'
    },
    gatheringHorn: {
      name: 'Samlingshorn'
    },
    heartOfTheMountain: {
      name: 'Bergets hjärta'
    },
    ringOfAbsolutePower: {
      name: 'Den absoluta maktens ring'
    }
  },
  bag: {
    oreCount: '{ore}: {n}',
    noOre: 'Ingen malm än. Bryt den ur malmådrorna vid klipporna ute i vildmarken.',
    equip: 'Utrusta',
    unequip: 'Ta av',
    worn: 'Du har den här på dig. Ta av den för att sälja den.',
    versus: 'Jämfört med {item}',
    hint: 'Tryck på en sak för att titta på den. Tryck igen, eller dra den till en plats, för att ta på dig den.',
    empty: 'Inget av det här slaget i väskan.',
    slotEmpty: '{slot}: tom',
    slotHolds: '{slot}: {item}',
    filter: {
      ore: 'Malm',
      all: 'Alla',
      weapons: 'Vapen',
      armor: 'Rustning',
      trinkets: 'Smycken',
      herbs: 'Örter'
    },
    sort: {
      slot: 'Typ',
      tier: 'Kvalitet',
      level: 'Nivå'
    },
    sortBy: 'Sortera efter: {by}',
    noHerbs: 'Inga örter än. De växer ute i det vilda: gå över en för att plocka den.',
    herbCount: '{plant}: {n}'
  },
  shop: {
    sale: "{pct} % rabatt på allt!",
    buy: 'Köp',
    sell: 'Sälj',
    owned: 'Ägs',
    empty: 'Inget på hyllorna i dag.',
    goods: 'Till salu',
    price: 'Pris',
    value: 'De betalar',
    hint: 'Tryck på något på hyllan eller i väskan för att lägga det på bordet, eller dra det dit.',
    buyBack: 'Sålt i dag',
    buyBackOne: 'Köp tillbaka',
    deal: 'Affär!',
    say: {
      buy: 'Bra val. Sköt om den, så sköter den om dig.',
      sell: 'Visst. Någon kommer att vilja ha den.',
      back: 'Ångrade du dig? Det är lugnt, varsågod.',
      poor: 'Det blir lite mer än du har, tyvärr.'
    }
  },
  trainer: {
    learn: 'Lär dig',
    known: 'Inlärd',
    friend: '{faction}: 20% rabatt för vänner.',
    fee: 'Avgift',
    master: {
      button: 'Bemästra {name}',
      done: 'Bemästrad: verkar dubbelt så starkt.',
      skills: 'Lär dig {n} färdigheter i den här klassen för att bemästra en.',
      points: 'Inga mästerskapspoäng kvar i den här klassen (du får en på nivå 25 och en på nivå 35).',
      left: 'Mästerskapspoäng kvar i den här klassen: {n}. En bemästrad färdighet verkar dubbelt så starkt.',
      mark: 'Bemästrad'
    },
    rank: {
      label: 'Rang {n}',
      up: 'Höj rang',
      effect: '+{effect} % effekt, −{cd} % nedkylning',
      max: 'Högsta rang',
      level: 'Rang {n} kräver nivå {lvl}.'
    },
    hint: 'Välj en lektion. En grön kant betyder att du kan lära dig den nu.',
    block: {
      'trial': "Du har inte klarat den här klassens prov än.",
      'parents': "Lär dig först en färdighet från {a} och en från {b}.",
      level: 'Din nivå är för låg.',
      attrs: 'Dina attribut är för låga.',
      gold: 'Inte tillräckligt med guld.'
    }
  },
  healer: {
    talk: 'Sätt dig och vila en stund. Dina flaskor är fulla igen. Jag kan sälja dig ett större bälte, om du vill.',
    note: 'Du tar med dig {n} drycker till varje område.',
    buy: 'En flaska till · {n}',
    full: 'Ditt bälte rymmer inte mer.',
    belt: 'Dryckesbälte',
    slotTitle: 'Bältet utökat',
    slotBought: 'En flaskplats till: du tar nu med {n} hälsodrycker in i varje område och kan ha {n} manadrycker i lager.',
    mana: {
      title: 'Manadrycker',
      note: 'I lager: {n} av {max}. De följer med dig mellan besöken.',
      buy: 'En manadryck · {n}',
      full: 'Ditt lager är fullt.'
    }
  },
  faction: {
    order: 'Järnorden',
    syndicate: 'Asksyndikatet',
    circle: 'Eterns cirkel'
  },
  npc: {
    weaponyLandfill: { name: "Weapony Landfill", talk: "Bara magiska vapen, fyrtio procent rabatt. Vättarna använde dem ändå inte." },
    caravanGuard: { name: "Karavanvakt" },
    woodsTrader: { name: "Kringresande handlare" },
    'mysteriousWanderer': { 'name': "Mystisk vandrare" },
    'fairPip': { 'name': "Pip" },
    'fairBess': { 'name': "Gamla Bess" },
    'fairHob': { 'name': "Hob" },
    sunkenPriest: { name: "Den sjunkne prästen" },
    'fortHale': {
      'name': "Kapten Hale",
    },
    'fortMara': {
      'name': "Byäldsten Mara",
    },
    'scoutWren': {
      'name': "Spejaren Wren",
    },
    frostDisciple: {
      name: 'Ivor Hask'
    },
    windDisciple: {
      name: 'Kestrel Vane'
    },
    freedFarmers: {
      name: 'Jory Toller'
    },
    freedHerbalist: {
      name: 'Briar Hollowell'
    },
    lightDisciple: {
      name: 'Syster Aurelle'
    },
    freedPeddler: {
      talk: 'Allt en resenär behöver. Nästan nytt, för det mesta.',
      name: 'Odo Marrow'
    },
    plainsMiner: {
      name: 'Brann Hackasnabb'
    },
    sfShadowRoad: {
      name: 'Nettle Quickhand'
    },
    sfShadow: {
      name: 'Nettle Quickhand'
    },
    sfGeo: {
      name: 'Harrow Flint'
    },
    wanderer: {
      name: 'Pip Vandraren',
      talk: 'Lång väg och lätt börs? Jag har lite av varje.'
    },
    sunfordSmith: {
      name: 'Smeden Bram',
      talk: 'Ärligt stål, schyssta priser. Ta det lugnt.'
    },
    sunfordPeddler: {
      name: 'Krämaren Tilly',
      talk: 'Ringar, amuletter, smått och gott. Den där kanske till och med ger tur.'
    },
    trainerAegis: {
      name: 'Ser Aldric'
    },
    trainerPyro: {
      name: 'Ember Wren'
    },
    elderMara: {
      name: 'Byäldsten Mara'
    },
    sunfordHealer: {
      name: 'Syster Lune'
    },
    goblinTrader: {
      name: 'Handlaren Grik',
      talk: 'Min familj gjorde det här. Gott hantverk, rimligt pris.'
    },
    captainHale: {
      name: 'Kapten Hale'
    },
    oakArmorer: {
      name: 'Rustningssmeden Odo',
      talk: 'Hälften av lagret gick till muren. Ta det som finns kvar, om det passar.'
    },
    oakMasterArmorer: {
      name: 'Mäster Odo',
      talk: 'Den fina plåten är framme. Du har mer än förtjänat att titta.'
    },
    oakWeapons: {
      name: 'Senna Klingor',
      talk: 'Vassa, välbalanserade, rimligt prissatta. Rör inte eggarna.'
    },
    trainerShadow: {
      name: 'Viskningen'
    },
    trainerSovereign: {
      name: 'Lord Castellan'
    },
    oakHealer: {
      name: 'Broder Fenn'
    },
    blackMarket: {
      name: 'Hälaren',
      talk: 'Inga frågor åt något håll. Syndikatet tar sin andel.'
    },
    trainerBlood: {
      name: 'Doktor Sangrel'
    },
    syndicateBoss: {
      name: 'Madam Ash'
    },
    forgemaster: {
      name: 'Smedmästare Dorn'
    },
    ironWeapons: {
      name: 'Hilda Hammarhand',
      talk: 'Dvärgsmitt, varenda bit. Går en sönder vill jag veta hur.'
    },
    ironAetherWorks: {
      name: 'Mekarn Voss',
      talk: 'Allt här kommer av att vi studerat kärnan. Försiktigt, de flesta är laddade.'
    },
    ironArmor: {
      name: 'Garrun Järnsida',
      talk: 'Rustningar på ställen, ringar i brickan.'
    },
    ironOrderArmor: {
      name: 'Ordens kvartermästare',
      talk: 'Ta vad du behöver. Orden tar hand om sina.'
    },
    trainerGeo: {
      name: 'Gamle Stenfot'
    },
    trainerAether: {
      name: 'Kugghjulsmakaren Pim'
    },
    ironHealer: {
      name: 'Moder Brynja'
    },
    exiledSovereign: {
      name: 'Lord Castellan, i exil'
    },
    trainerChrono: {
      name: 'Timmarnas väktare'
    },
    mayorBrenna: {
      name: 'Borgmästare Brenna Quill'
    },
    sbHealer: {
      name: 'Broder Ansel'
    },
    sbArmorer: {
      name: 'Greta Järnåder',
      talk: 'Bergsstål till flodpriser. Knacka på vad du vill.'
    },
    sbWeapons: {
      name: 'Corvin Ashby',
      talk: 'Ashbys Fina Klingor. Varje egg polerad för hand. Min hand.'
    },
    sbJeweler: {
      name: 'Tam Marlow',
      talk: 'Ringar, amuletter, lyckostenar. Allt äkta. Nåja, nästan allt.'
    },
    sbMasterAegis: {
      name: 'Dam Helga Stormsköld'
    },
    sbMasterPyro: {
      name: 'Magister Ignatius Vale'
    },
    sbMasterShadow: {
      name: 'Nyx Halloway'
    },
    sbMasterSovereign: {
      name: 'Lord Percival Ashcombe'
    },
    sbMasterGeo: {
      name: 'Mormor Tova Djuprot'
    },
    sbMasterAether: {
      name: 'Professor Quint Kugghjul'
    },
    sbMasterChrono: {
      name: 'Klockvaktare Selwyn'
    },
    sbMasterBlood: {
      name: 'Vesper Karmosinblad'
    },
    sbAlchemist: {
      name: 'Odile Ormbunksvissla'
    },
    sbGambler: {
      name: 'Madame Pell'
    },
    sunfordGambler: {
      name: 'Dob Kullerbytta'
    },
    sunfordCups: {
      name: 'Nell Nimblefingers'
    },
    oakGambler: {
      name: 'Silkeslena Ren'
    },
    sbCollector: {
      name: 'Alder Vane',
      talk: 'Sällsynta saker, för sällsynta vänner. Rör ingenting med syltfingrar.'
    },
    sbFence: {
      name: 'Mirela Thorne',
      talk: 'Fina rustningar, inga frågor. Nåja, väldigt få frågor.'
    },
    sbMasterWindrunner: {
      name: 'Sefa Vindvinge'
    },
    sbMasterFrostwarden: {
      name: 'Halvard Rimhjärta'
    },
    sbMasterLightbringer: {
      name: 'Syster Auriel Gryningssjö'
    },
    sbMasterBeastcaller: {
      name: 'Gamle Rowan Tistelfot'
    },
    sbMasterElementalist: {
      name: 'Magistra Iris Fyrvindar'
    },
    sbMasterSoulwarden: {
      name: 'Väktare Odalys Lyktljus'
    },
    sbMasterIronmonk: {
      name: 'Mäster Oru Stillvatten'
    },
    sbMasterBard: {
      name: 'Lark Glädjeväder'
    }
  },
  quest: {
    'banditChief': { 'title': "Bandithövdingens erbjudande", 'free': { 'label': "Befria lärarna." }, 'deal': { 'label': "Sälj dem till Syndikatet för 750 guld." } },
    final: 'Det här valet är för alltid.',
    needsRep: '{faction}: anseende {n}',
    gold: '+{n} guld',
    goblinKing: {
      title: 'Goblinkungen',
      slay: {
        label: 'Gör slut på hans välde.'
      },
      pact: {
        label: 'Erbjud en handelspakt med Sunford.'
      },
      ransom: {
        label: 'Ta hans skatt och låt honom behålla kronan.'
      }
    },
    siege: {
      title: 'Belägringen av Oakhaven',
      defend: {
        label: 'Försvara Oakhaven.'
      },
      betray: {
        label: 'Öppna porten åt Syndikatet.'
      }
    },
    core: {
      title: 'Ironholds hjärta',
      destroy: {
        label: 'Krossa kärnan.'
      },
      study: {
        label: 'Ge den till Cirkeln att studera.'
      },
      sell: {
        label: 'Sälj den till Syndikatet.'
      }
    },
    oracle: {
      title: 'Det dränkta oraklet',
      free: {
        label: 'Bryt hennes kedjor.'
      },
      slay: {
        label: 'Ta timglaset hon vaktar.'
      }
    },
    dragon: {
      title: 'Tomhetsdraken',
      slay: {
        label: 'Dräp draken.'
      },
      pact: {
        label: 'Slut en pakt mot Ärkedemonen.'
      }
    },
    throne: {
      title: 'Den tomma tronen',
      order: {
        label: 'Ge tronen till Järnorden.'
      },
      syndicate: {
        label: 'Ge tronen till Asksyndikatet.'
      },
      circle: {
        label: 'Ge tronen till Eterns cirkel.'
      },
      shatter: {
        label: 'Krossa tronen.'
      },
      claim: {
        label: 'Sätt dig på den själv.'
      }
    }
  },
  dlg: {
    // ── The Mysterious Wanderer (afterplay phase 10) ──
    'mysteriousWanderer': {
      'hello': { '1': "Så. Du gjorde det få någonsin gjort. Jag kände det från andra sidan revan.", '2': "Jag lär ut de gamla vägarna som gör två skolor till en. Bara åt dem som förtjänar dem." },
      'sealed': { '1': "Du förseglade den. Synd, på sätt och vis. Jag tyckte om utsikten." },
      'ajar': { '1': "Du lämnade den på glänt. Djärvt. Demonerna kommer att hålla dig skärpt." },
      'again': { '1': "Tillbaka igen. Vägen är lång, men du går den väl." },
      'train': { '1': "Visa mig båda halvorna av den du är, så gör jag dem till en." },
      'trial': { 'say': "Vilka prov menar du?", '1': "En port som hölls utan en skråma. En drake dräpt utan ett enda fall. Fem helvetessmiden och fem segrar i rad.", '2': "Leviatanens död, och en perfekt runda vid hydran. Var och en öppnar en dörr som jag kan visa dig." },
      'who': { '1': "En vandrare. Jag gick längs revans kant innan din farfar föddes. Namn nöts ut." },
      'trainBack': { '1': "Öva. Två skolor grälar innan de enas." },
      'bye': { '1': "Gå varsamt. Jag är här, tills jag inte är det." }
    },
    'fairPip': {
      'hello': { '1': "Kom närmare! Nio tunnor, en hop imps och en klubba. Bonka ner dem igen!", '2': "Imparna hoppar upp ur tunnorna. Träffa tjugo innan sanden runnit ut.", '3': "Låt de guldpansrade vara, de kostar ett liv. Tre vinster i rad och storvinsten är din." },
      'again': { '1': "Mer bonkande? Ta klubban!" },
      'play': { '1': "Klubban upp! Här kommer de!" },
      'who': { '1': "Pip, impfångare till yrket. De här fångade jag själv. De bits." },
      'playBack': { '1': "Ha! Vilket oväsen! Igen?" },
      'bye': { '1': "Håll klubbarmen lös!" }
    },
    'fairBess': {
      'hello': { '1': "Fem ringar, tre huvuden, och inget av dem bits. Jag snidade henne själv, så akta färgen.", '2': "Håll för att ta sats, släpp för att kasta. Ett huvud fångar ringen bara när det svänger mot mitten.", '3': "Varje huvud i rad räknas en mer. Träffa alla fem så betalar jag ordentligt." },
      'again': { '1': "Kommer du tillbaka för att pröva lyckan mot min gamla flicka?" },
      'play': { '1': "Här är dina ringar. Kasta mjukt, lilla vän." },
      'who': { '1': "Fyrtio år på marknadsvägarna. Hydran kom med kriget. Kändes passande." },
      'playBack': { '1': "Inte illa. Min salig man kastade sämre." },
      'bye': { '1': "Akta färgen på vägen ut." }
    },
    'fairHob': {
      'hello': { '1': "Åh. Hej. Vill du bryta arm? Jag tar det lugnt. Jag ska försöka.", '2': "Pressa när ringen möter cirkeln. Ur takt, så glider du.", '3': "Starka armar hjälper. Slå mig tre gånger i rad så ger Smidesmästaren dig rabatt." },
      'again': { '1': "En runda till? Ingen kommer någonsin tillbaka för en runda till." },
      'play': { '1': "Armbågen på bordet. När du vill." },
      'who': { '1': "Jag är Smidesmästarens lärling. Han säger att jag inte känner min egen styrka." },
      'playBack': { '1': "Bra match. Armen blir öm i morgon. Antagligen." },
      'bye': { '1': "Kom snart igen. Smedjan är väldigt tyst." }
    },
    // ── The Breaking (the afterplay, B0–B5) ──
    'story': {
      forge: { back: { '1': "Min smedja brinner igen, hetare än någonsin. Demonjärn smälter bra.", '2': "Ta med det du hittar där ute. Nu kan jag smida det helvetiskt." } },
      oracle: { lens: { '1': "Du befriade mig en gång. Nu ser jag åt dig. Ta min lins.", '2': "Titta genom den, så visar kartan var de stora bestarna väntar." } },
      priest: { lens: { '1': "Oraklet är borta, så nu vaktar jag hennes tempel. Sfinxen vaktade det här.", '2': "Hennes lins. Titta genom den, så visar kartan var de stora bestarna väntar." } },
      herbs: { scale: { '1': "Ett fjäll från Leviatan! Lätt som ett löv, och det flyter.", '2': "Bär det, så håller det grunda vattnet dig som fast mark." } },
      ghost: { key: { '1': "Så, den som tog min tron. Du dödade min Hydra. Bra.", '2': "Ta hennes eldnyckel. Rämnans hjärta brinner, och bara eld öppnar det." } },
      syndicate: { key: { '1': "Är Hydran död? Då går eldnyckeln till den som betalar. Eller till dig, antar jag.", '2': "Den öppnar rämnans hjärta. Gå och stäng den, innan den äter upp mina affärer." } },
      sealed: {
        sealed: { '1': "Och så förseglades rämnan, och världen började läka.", '2': "Städer byggdes upp igen, sånger skrevs, och ett namn fanns i dem alla." },
        ajar: { '1': "Och så lämnades rämnan på glänt, och världen lärde sig leva bredvid den.", '2': "Murarna förblev bemannade, colosseumet högljutt och hjälten redo." },
      },
      'rift': {
        'scream': {
          '1': "Tomhetens herre faller, och rämnan bakom honom skriker.",
          '2': "Det var aldrig hans tron. Det var hans bur, och han var locket.",
          '3': "Nu står rämnan öppen, och allt som tomheten höll sovande vaknar.",
        },
      },
      'wren': {
        'found': {
          '1': "Där är du! Jag är Wren, spejare. Jag har letat överallt efter dig.",
          '2': "Sunford brinner. Alla som kunde fly gick till Bastionsvadet.",
          '3': "Det är den gamla borgen vid vägen mot Askklipporna. Skynda, de behöver dig.",
        },
      },
    },
    'scoutWren': {
      sealed: { '1': "Draken är borta! Vägarna känns redan lättare." },
      'hello': {
        '1': "Du kom! Jag visste det. Välkommen till Bastionsvadet.",
        '2': "Jag spanar längs vägarna åt kaptenen. Fråga mig var faran finns.",
      },
      'again': {
        '1': "Redan tillbaka? Vägarna spanar inte av sig själva.",
      },
      'who': {
        '1': "Wren. Jag bar bud åt Sunfords vakt, innan Sunford brann.",
      },
      'rumor': {
        'plains': {
          '1': "Demoner håller vägen genom Sunfordslätten. Sunfords lärare sitter fast bakom den.",
        },
        'hollows': {
          '1': "Goblinhålorna kryllar av helveteshundar. Rensa dem, så kan Sunfords folk komma hem.",
        },
        'woods': {
          '1': "Något med tre huvuden jagar i Viskande skogen. Örtkvinnan gömmer sig där.",
        },
        'outskirts': {
          '1': "Kentaurer rider i Oakhavens utkanter. Når de våra murar behövs varje svärd.",
        },
        'siege': {
          '1': "Deras hord är krossad, men fler samlas. Kaptenen förbereder murarna.",
        },
      },
      'bye': {
        '1': "Håll koll på vägarna. Det gör jag också.",
      },
    },
    'fortHale': {
      sealed: { '1': "Draken är död. Jag trodde aldrig att jag skulle få se det. Tack." },
      'siegeBack': { '1': "Inte än? Vila dig, då. Murarna väntar på dig." },
      'bell': { '1': "Till porten, då. Säg hur hårt vi håller den." },
      'hello': {
        '1': "Du klarade det. Bra. Vi behöver varje svärd, mer än någonsin.",
        '2': "Välkommen till Bastionsvadet. Gamla murar, men de enda som står kvar.",
      },
      'road': {
        '1': "Vägen till Sunford är öppen igen. Folket är tryggt bakom våra murar.",
      },
      'herbs': {
        '1': "Örtkvinnan är tillbaka, med sina örter. Sjukstugan kan andas igen.",
      },
      'siege': {
        '1': "Du krossade kentaurerna. Men en större här kommer, och den kommer för de här murarna.",
      },
      'again': {
        '1': "Står kvar än. Murarna, männen och jag.",
      },
      'fort': {
        '1': "En gammal gränsborg. Obemannad i femtio år, tills himlen rämnade.",
        '2': "Nu är den sista trygga platsen mellan slätten och bergen.",
        'say': "Vad är det här för ställe?",
      },
      'rumor': {
        'road': {
          '1': "Rensa slätten och hålorna. Sunfords folk sitter fast där ute.",
        },
        'woods': {
          '1': "Örtkvinnan är i Viskande skogen, och ett odjur med tre huvuden också. Var redo.",
        },
        'centaurs': {
          '1': "Kentaurer i utkanterna. Krossa deras hord innan den når oss.",
        },
        'siege': {
          '1': "Vila lite. När belägringsklockan ringer behöver jag dig på muren.",
        },
      },
      'bye': {
        '1': "Håll svärdet nära.",
      },
    },
    'fortMara': {
      sealed: { '1': "Du klarade det, barn. Var och en av oss är skyldig dig ett hem." },
      'siegeBack': { '1': "Vila dig en stund, barn. Klockan ringer igen." },
      'bell': { '1': "Kaptenens murar är mina att vakta nu. Välj hur vi håller dem." },
      'hello': {
        '1': "Barn! Du lever. När Sunford brann fruktade jag det värsta.",
        '2': "Vi är gäster i en soldatborg nu, gamla kvinnor och allt.",
      },
      'command': {
        '1': "Kapten Hale föll med Oakhaven. Så borgen lyssnar på en gammal byäldste nu.",
      },
      'home': {
        '1': "Sunford byggs upp igen! De första taken står. Jag kunde gråta.",
      },
      'again': {
        '1': "Fortfarande här, barn. Räknar fortfarande huvuden.",
      },
      'town': {
        '1': "Demoner kom ur natthimlen. Vi flydde med det vi kunde bära.",
        '2': "Några av oss kom aldrig ut. För hem resten, om du kan.",
        'say': "Vad hände med Sunford?",
      },
      'rumor': {
        'road': {
          '1': "Våra lärare är kvar ute på Sunfordvägen. För hit dem, barn.",
        },
        'woods': {
          '1': "Örtkvinnan gick in i Viskande skogen efter örter och kom aldrig tillbaka.",
        },
        'centaurs': {
          '1': "Ryttare i utkanterna. Hovar som åska, varje natt.",
        },
        'siege': {
          '1': "Murarna sätts snart på prov. Jag känner det i mina gamla ben.",
        },
      },
      'bye': {
        '1': "Gå varsamt, barn.",
      },
    },
    intro: {
      crossing: { 1: 'Varje väg i den här världen möts vid ett vägskäl… och varje vägskäl är ett slag.' },
      hero: { 1: 'Från Sunfords stilla fält gav sig en ung hjälte av.' },
      fire: { 1: 'Elden svarade på kallet. Stålet lärde sig ett nytt namn.' },
      foes: { 1: 'Goblinkungar, frostjarlar, en tomhetens drake… och Ärkedemonen.' },
      begin: { 1: 'Din legend börjar nu.' }
    },
    frostDisciple: {
      bye: {
        '1': 'Håll dig varm.'
      },
      who: {
        '2': 'Ironholds smedjor är varma. Jag trivs här.',
        '1': 'Jag jagade på tundran. De höll mig i bur en hel vinter.'
      },
      trainBack: {
        '1': 'Öva. Kylan är tålmodig. Var likadan.'
      },
      ready: {
        weak: {
          '1': 'Inte än. Mer styrka i armen och i sinnet.'
        },
        able: {
          '1': 'Du är redo. Nästa lektion.'
        },
        strong: {
          '1': 'Du är starkare än jag var. Ta vad du behöver.'
        }
      },
      class: {
        say: 'Vad är en Frostväktare?',
        '2': 'Styrka för klingan. Intelligens för frosten.',
        '1': 'Kyl dem, frys dem, krossa sedan isen.'
      },
      train: {
        '1': 'Stå still. Låt kylan komma till dig. Skicka sedan tillbaka den.'
      },
      again: {
        '1': 'Du återvänder. Bra.'
      },
      hello: {
        '2': 'Ivor Hask. Halvard Rimhjärta lärde mig frosten. Nu lär jag ut den, här.',
        '1': 'Fri. Bra. Kylan tog mig inte, och det gjorde inte de heller.'
      }
    },
    windDisciple: {
      bye: {
        '1': 'Håll ögonen på vinden.'
      },
      who: {
        '2': 'Säg till Sefa att jag lever, är du snäll? Hon oroar sig.',
        '1': 'Jag var på väg till Silverbridge när klipporna fångade mig.'
      },
      trainBack: {
        '1': 'Gå och öva. Någonstans där det blåser.'
      },
      ready: {
        weak: {
          '1': 'Inte än. Bli snabbare först, kom sedan tillbaka.'
        },
        able: {
          '1': 'Du är redo för nästa. Titta noga.'
        },
        strong: {
          '1': 'Du är snabbare än jag nu. Ta vad du vill.'
        }
      },
      class: {
        say: 'Vad gör en Vindlöpare?',
        '2': 'Smidighet för snabba fötter. Teknik, så att varje pil träffar.',
        '1': 'Spring, skjut, spring igen. Var aldrig där de siktar.'
      },
      train: {
        '1': 'Fötterna isär. Andas ut. Låt vinden bära den.'
      },
      again: {
        '1': 'Hej! Bra vind i dag. Ska vi öva?'
      },
      hello: {
        '2': 'Kestrel Vane. Sefa Vindvinge lärde mig bågen. Jag kan lära dig det hon lärde mig.',
        '1': 'Du fick ut mig! Jag är skyldig dig allt. Nåja, mycket.'
      }
    },
    freedFarmers: {
      bye: {
        '1': 'Ta hand om dig på vägen.'
      },
      who: {
        '2': 'Oakhaven tog emot oss. Vi betalar tillbaka i bröd.',
        '1': 'Banditer tog oss från vår åker och lämnade oss att ruttna i skogen.'
      },
      favorDone: {
        say: 'Vargarna kommer inte att besvära er mer.',
        '2': 'Ta det här. Det är inte mycket, men det är ärligt.',
        '1': 'Lugna nätter igen. Äntligen kan vi sova.'
      },
      waiting: {
        say: 'Angående vargarna...',
        '1': 'Vargarna stryker fortfarande omkring. Vi hörde dem i natt.'
      },
      favor: {
        say: 'Kan jag hjälpa till med något?',
        '2': 'Kan du tunna ut dem lite? Åtta borde lära dem.',
        '1': 'Vargar från Viskande skogen tar våra får hela tiden.'
      },
      again: {
        '1': 'Där är vår hjälte. Kommit för en bit mat?'
      },
      hello: {
        '2': 'Jory Toller. Vi brukar jorden utanför murarna nu. Ja, vi försöker.',
        '1': 'Vi hade varit döda utan dig. Både jag och min pojke. Tack.'
      }
    },
    freedHerbalist: {
      bye: {
        '1': 'Gå varsamt. Saker växer där.'
      },
      who: {
        '2': 'De hade inte helt fel.',
        '1': 'En örtkunnig från kullarna. Goblinerna trodde att jag var en häxa.'
      },
      favorDone: {
        say: 'Här är dina solblad.',
        '2': 'Här, din betalning. Och tack igen.',
        '1': 'Åh, de är perfekta. Känn bara doften!'
      },
      waiting: {
        say: 'Angående solbladen...',
        '1': 'Letar du fortfarande? Solblad älskar öppen sol.'
      },
      favor: {
        say: 'Finns det något jag kan göra för dig?',
        '2': 'De växer ute på slätterna. Jag betalar bra för dem.',
        '1': 'Mina förråd försvann i den där buren. Kan du hämta tre solblad åt mig?'
      },
      again: {
        '1': 'Ah, hej igen. Dina stövlar luktar mossa. Bra.'
      },
      hello: {
        '2': 'Jag heter Briar. Jag samlar och torkar det som växer. Silverbridge var vänligt nog att ta emot mig.',
        '1': 'Jag visste att någon skulle komma. Goblinerna förstod sig aldrig på örter. Eller vänlighet.'
      }
    },
    lightDisciple: {
      bye: {
        '1': 'Vandra i ljuset.'
      },
      who: {
        '2': 'Sunford är ljust och stilla. Jag behövde båda.',
        '1': 'Jag gick till Sjunkna templet för att be. Nagorna hade andra planer.'
      },
      trainBack: {
        '1': 'Gå varsamt. Och låt dem se dig komma.'
      },
      ready: {
        weak: {
          '1': 'Inte än. Först ett klarare sinne och ett varmare hjärta.'
        },
        able: {
          '1': 'Du är redo för nästa lektion. Kom, ställ dig i ljuset.'
        },
        strong: {
          '1': 'Du lyser starkare än jag nu. Ta vad du behöver.'
        }
      },
      class: {
        say: 'Vad gör en Ljusbringare?',
        '2': 'Intelligens gör ljuset starkt. Karisma gör det varmt.',
        '1': 'Vi bär gryningen. Ljus att strida med, ljus att hela med.'
      },
      train: {
        '1': 'Öppna händerna. Låt ljuset gå genom dem, inte från dem.'
      },
      again: {
        '1': 'Välkommen tillbaka. Solen är vänlig i dag.'
      },
      hello: {
        '2': 'Jag heter Aurelle. Syster Auriel lärde mig ljuset. Nu lär jag ut det här.',
        '1': 'Ljuset vare med dig. Du fann mig i mörkret, och det glömmer jag aldrig.'
      }
    },
    freedPeddler: {
      bye: {
        '1': 'Akta dig för banditerna. De gillar inte att dela.'
      },
      shopBack: {
        '1': 'Ett nöje att göra affärer, min vän.'
      },
      who: {
        '2': 'Nu säljer jag i Sunford. Det är säkrare här. För det mesta.',
        '1': 'Banditer tog min kärra och stoppade mig i en låda. Mycket ohyfsat.'
      },
      trade: {
        '1': 'Ringar, handskar, stövlar. Halva priset för dig. Nåja, nästan.'
      },
      again: {
        '1': 'Min räddare! Kom, kom, jag har sparat det bästa åt dig.'
      },
      hello: {
        '2': 'Odo Marrow, till din tjänst. Gårdfarihandlare, kittelflickare och mycket tacksam man.',
        '1': 'Du! Det var du som öppnade buren! Jag hade ruttnat där inne.'
      }
    },
    plainsMiner: {
      forgeBack: {
        '1': 'Inte illa för ett första slag. Fortsätt så.'
      },
      sellBack: {
        '1': 'Rättvis vikt, rättvis mynt. Kom med mer när du hittar något.'
      },
      hello: {
        '1': 'Se upp för dammet! Åh, det är du som röjde vägen.',
        '2': 'Brann Hackasnabb. Jag bryter malm ur de här kullarna.'
      },
      again: {
        '1': 'Här igen? Ådern är bra idag.'
      },
      ore: {
        '1': 'Malm, säger du? Låt mig se. Jag betalar ett rättvist pris per klump.'
      },
      learnSmith: {
        '1': 'Smide? Det börjar här: en hacka och en sten som glittrar.',
        '2': 'Bryt malmen och hamra in den i din utrustning vid en smedja. Tre bra slag. Kom igen, försök.',
        '3': 'Här, tre järnklumpar, på huset. Det räcker till ett svärd.'
      },
      forge: {
        '1': 'Låna mitt städ. Akta fingrarna.'
      },
      who: {
        '1': 'Brann. Jag bryter det smederna hamrar. Varje bra klinga börjar som en sten som den här.'
      },
      bye: {
        '1': 'Se upp med huvudet. Det faller sten.'
      }
    },
    sfShadowRoad: {
      hello: {
        '1': 'Teleportering. Intresserad?'
      },
      again: {
        '1': 'Tillbaka för ett nytt trick?'
      },
      train: {
        '1': 'Titta noga. Ett steg, och du är någon annanstans.'
      },
      trainBack: {
        '1': 'Bra. Gå nu och var någon annanstans.'
      },
      bye: {
        '1': 'Låt dig inte åka fast.'
      }
    },
    sfShadow: {
      hello: {
        '1': 'Hörde dig inte komma in. Det brukar vara mitt trick.',
        '2': 'Nettle Quickhand. Jag lär ut de tysta konsterna: dolkar, skuggor, att smita i förtid.'
      },
      again: {
        '1': 'Tillbaka igen? Bra. Ingen såg dig, hoppas jag.'
      },
      train: {
        '1': 'Lätta fötter, snabba händer. Försök att inte snubbla på din egen klinga.'
      },
      class: {
        '1': 'Slår till där de inte tittar, och är sedan någon helt annanstans.',
        '2': 'Allt hänger på Smidighet. Snabba händer, snabba fötter, snabba reträtter.',
        say: 'Vad gör en skuggklinga?'
      },
      ready: {
        strong: {
          '1': 'Du är snabbare än jag nu. Ta vad du vill, jag märker inget ändå.'
        },
        able: {
          '1': 'Du är redo för nästa trick. Titta noga, jag gör det bara en gång.'
        },
        weak: {
          '1': 'Inte än. Bli snabbare först, annars snubblar du på skuggorna.'
        }
      },
      town: {
        '1': 'Lugn stad, ärligt folk. Ingen tittar två gånger på en bondkappa. Perfekt.',
        say: 'Varför lär du ut här, i Sunford?'
      },
      trainBack: {
        '1': 'Iväg med dig. Öva där vakterna inte ser.'
      },
      bye: {
        '1': 'Akta börsen.'
      }
    },
    sfGeo: {
      hello: {
        '1': 'Se upp för stenarna. Några av dem lyssnar.',
        '2': 'Harrow Flint. Jag lär ut den gamla jordmagin: sten, rötter, ett litet skalv.'
      },
      again: {
        '1': 'Ah, du är tillbaka. Marken sa att du var på väg.'
      },
      train: {
        '1': 'Fötterna platt, andas långsamt. Känn tyngden under dig. Bra.'
      },
      class: {
        '1': 'Ber jorden om hjälp. Murar när du behöver dem, taggar när fienden inte gör det.',
        '2': 'Styrka för att hålla stenen, Intelligens för att forma den. Du behöver båda.',
        say: 'Vad gör en geomantiker?'
      },
      ready: {
        strong: {
          '1': 'Stenen svarar dig före mig nu. Ta vad du behöver.'
        },
        able: {
          '1': 'Du är redo för nästa lektion. Lägg handen på marken. Lyssna.'
        },
        weak: {
          '1': 'Inte än. Mer styrka och ett klarare huvud, annars lyssnar inte stenen.'
        }
      },
      farms: {
        '1': 'Varje vår. Kornet växer en handsbredd högre och ingen vet varför. Säg inget till dem.',
        say: 'Hjälper jorden gårdarna också?'
      },
      trainBack: {
        '1': 'Gå nu. Och lägg tillbaka den där stenen där du hittade den.'
      },
      bye: {
        '1': 'Gå varsamt. Marken minns.'
      }
    },
    smalltalkSunford: {
      'heroSold': { '1': "Vägen över slätten är öppen igen. Det sägs att någon betalade banditerna.", '2': "Öppen för vem, då?" },
      weather: {
        '1': 'Det blir regn i kväll. Knät har värkt hela dagen.',
        '2': 'Det sa ditt knä förra veckan också.',
        '3': 'Och det regnade, eller hur? Bara inte här.'
      },
      harvest: {
        '1': 'Kornet har blivit fint i år.',
        '2': 'Låt oss hoppas att vi får behålla det.'
      },
      goblins: {
        '1': 'Goblins tog tre höns från Mjölnargården.',
        '2': 'Igen? Det är andra gången den här månaden.',
        '3': 'Någon borde göra något åt de där grottorna.'
      },
      kingGone: {
        '1': 'De säger att Goblinkungen är död.',
        '2': 'Bra. Kanske jag får sova en hel natt nu.'
      },
      pact: {
        '1': 'Jag köpte en slev av en goblin i morse.',
        '2': 'Var den bra?',
        '3': 'Bättre än min, ärligt talat. Säg det inte till någon.'
      },
      bram: {
        '1': 'Bram har stått vid städet sedan före gryningen.',
        '2': 'Han blir så när han oroar sig.'
      },
      pie: {
        '1': 'Luktar det äppelpaj här?',
        '2': 'Det gjorde det. Barnen hittade den först.',
        '3': 'Jag bakar en till. Göm den bättre den här gången.'
      },
      road: {
        '1': 'Ingen har gått slättvägen på en vecka.',
        '2': 'Inte med banditer där. Man kan inte skylla på dem.'
      },
      hero: {
        '1': 'Någon har röjt undan banditerna från slättvägen.',
        '2': 'Gudskelov. Nu kan min syster komma på besök igen.'
      }
    },
    smalltalkOakhaven: {
      prices: {
        '1': 'Två silver för ett kålhuvud. Två!',
        '2': 'Ingenting kommer billigt genom porten nuförtiden.',
        '3': 'Då odlar jag mitt eget. På taket, om det måste vara.'
      },
      watch: {
        '1': 'De har fördubblat vakten vid porten.',
        '2': 'Bra. Jag sover lite lugnare för det.'
      },
      caravan: {
        '1': 'Kryddkaravanen är sen igen.',
        '2': 'Banditer?',
        '3': 'Eller lera. Låt oss hoppas att det är lera.'
      },
      siege: {
        '1': 'Det ligger en armé och lägrar bortom gårdarna.',
        '2': 'Då fyller vi väl källaren medan vi kan.'
      },
      saved: {
        '1': 'Stod du på muren när belägringen bröts?',
        '2': 'Jag låg under sängen, om jag ska vara ärlig.',
        '3': 'Det gjorde halva stan. Vi är i alla fall kvar.'
      },
      fountain: {
        '1': 'Jag kastade ett mynt i fontänen för tur.',
        '2': 'Hoppas du önskade billigare kål.'
      },
      ash: {
        '1': 'Allt luktar fortfarande rök.',
        '2': 'Det går över. Allt gör det, till slut.'
      },
      hide: {
        '1': 'Hörde du stövlar på gatan i natt?',
        '2': 'Inte så högt. Man vet inte vem som lyssnar.',
        '3': 'Förlåt. Jag bara... förlåt.'
      },
      bread: {
        '1': 'Jag hittade ett halvt bröd. Här, ta lite.',
        '2': 'Du är en go själ. Tack.'
      }
    },
    smalltalkIronhold: {
      ore: {
        '1': 'Fin kopparåder på fjärde nivån.',
        '2': 'Koppar. Jag hoppades på silver.',
        '3': 'Koppar betalar hyran. Silver betalar drömmar.'
      },
      forge: {
        '1': 'Den stora smedjan har inte svalnat på hundra år.',
        '2': 'Min farfar hjälpte till att tända den, vet du.'
      },
      beard: {
        '1': 'Du har trimmat skägget.',
        '2': 'Kom för nära städet.',
        '3': 'Det växer ut igen. Du klär i det kortare, förresten.'
      },
      core: {
        '1': 'Något lyser därnere i djupschakten.',
        '2': 'Inget bra lyser där nere. Stanna uppe.'
      },
      order: {
        '1': 'Ordens rustningssmeder jobbar fort, det får man säga.',
        '2': 'Fort, jo. Vi får se hur det håller.'
      },
      circle: {
        '1': 'Cirkelfolket nynnar medan de jobbar.',
        '2': 'Bättre än din sång, i alla fall.'
      },
      cold: {
        '1': 'Bitande kallt i morse.',
        '2': 'Kom och ställ dig vid smedjan då.'
      }
    },
    smalltalkKids: {
      tag: {
        '1': 'Kull, nu är det du!',
        '2': 'Det är inte rättvist, jag var inte redo!'
      },
      dragon: {
        '1': 'När jag blir stor ska jag rida på en drake.',
        '2': 'Drakar låter ingen rida på sig.',
        '3': 'En snäll kanske gör det.'
      },
      sword: {
        '1': 'Titta, jag hittade ett svärd!',
        '2': 'Det är en pinne.'
      },
      frog: {
        '1': 'Det sitter en groda vid brunnen.',
        '2': 'Får vi behålla den?',
        '3': 'Mamma sa inga fler grodor.'
      }
    },
    ui: {
      overheard: 'Stadsborna',
      hero: 'Du',
      leave: 'Avsluta samtalet',
      topics: 'Vad vill du säga?',
      gotGold: 'Fick {n} guld',
      gotItem: 'Fick: {item}',
      gotOre: 'Fick: {n} × {ore}',
      hint: 'Markerat på kartan: {zone}',
      needs: {
        attr: 'Kräver {n} {attr}',
        level: 'Kräver nivå {n}',
        rep: 'Kräver anseende {n} hos {faction}',
        gold: 'Kräver {n} guld',
        full: 'Du bär redan allt du kan',
        other: 'Inte än'
      }
    },
    hero: {
      'siege': "Låt oss bemanna murarna.",
      forge: 'Jag skulle vilja använda din smedja.',
      learnSmith: 'Kan du lära mig att smida?',
      ore: 'Jag har lite malm att sälja.',
      bye: 'Jag låter dig hålla på.',
      trade: 'Får jag se vad du har?',
      train: 'Kan du lära mig?',
      heal: 'Kan du lappa ihop mig?',
      mana: 'Har du något för mana?',
      who: 'Vem är du, om jag får fråga?',
      rumor: 'Hört något nytt?',
      ready: 'Tror du att jag är redo för mer?',
      brew: 'Kan du brygga något åt mig?',
      play: 'Jag är med.'
    },
    sunfordSmith: {
      'helloTunnel': { '1': "Kom du upp genom mitt golv? Då var knackandet alltså inte min blåsbälg.", '2': "Bram. Jag sköter smedjan. Behöver du ett blad, kom till mig." },
      forge: {
        '1': 'Ässjan är het. Akta fingrarna.'
      },
      learnSmith: {
        '2': 'Slå när metallen glöder som starkast. Missar du blir det skrot. Kör.',
        '1': 'Smide? Hm. Håll hammaren så här, inte som en klubba.'
      },
      ore: { '1': 'Malm, va? Visa mig. Jag betalar per klump, ärlig vikt.' },
      sellBack: { '1': 'Ärlig vikt, ärligt mynt. Kom med mer när du hittar.' },
      forgeBack: {
        '1': 'Inte dåligt. Inte bra heller. Fortsätt.'
      },
      hello: {
        '1': 'Har inte sett dig förut. Är du den som röjde vägen?',
        '2': 'Bram. Jag sköter smedjan. Behöver du ett blad, kom till mig.'
      },
      tunnel: { '1': "En tunnel under min smedja? Jag trodde att knackandet var min blåsbälg." },
      kingDead: {
        '1': 'Jag hörde att Goblinkungen är död. Jag kommer inte sakna honom.'
      },
      kingPact: {
        '1': 'Goblins som handlar på torget nu. Aldrig trodde jag att jag skulle se det.'
      },
      kingRansom: {
        '1': 'Du lät Goblinkungen behålla sin krona. Han kommer tillbaka, vet du.'
      },
      ending: {
        '1': 'Hela riket pratar om dig. Behöver du en brynsten ändå?'
      },
      again: {
        '1': 'Tillbaka igen. Vad kan jag göra för dig?'
      },
      trade: {
        '1': 'Ärligt stål, schyssta priser. Titta runt.'
      },
      who: {
        '1': 'Bram. Trettio år vid det här städet, ungefär.',
        '2': 'Hästskor, plogar, ett och annat svärd. På sistone mest svärd.'
      },
      gear: {
        '1': 'En sköld, om du tänker bli träffad. Det blir de flesta.',
        '2': 'Tungt stål kräver en stark arm. Träna upp Styrkan först.',
        say: 'Vad borde jag ta med mig ut?'
      },
      rumor: {
        plains: {
          '1': 'Banditer på slättvägen. Jag skulle börja där, om jag var du.'
        },
        hollows: {
          '1': 'Goblinerna kommer från Hålorna, bortom slätten. Deras kung är där nere.'
        },
        woods: {
          '1': 'Öster om slätten ligger Viskande skogen. Folk säger att träden rör sig.'
        },
        siege: {
          '1': 'Det ryker mot Oakhaven. En armé ligger i utkanten.'
        },
        north: {
          '1': 'Ironhold-stål kommer nerför vägen igen. Bättre än mitt, ärligt talat.'
        }
      },
      shopBack: {
        '1': 'Sköt om den, så sköter den om dig.'
      },
      bye: {
        '1': 'Ta hand om dig.'
      }
    },
    sunfordPeddler: {
      hello: {
        '1': 'Åh, hej! Ska du köpa eller bara titta? Båda går bra.',
        '2': 'Jag heter Tilly. Ringar, amuletter, smått och gott från hela världen.'
      },
      rival: {
        '1': 'Har du sett goblinens stånd? Hans priser är lägre än mina. Det är orättvist.'
      },
      again: {
        '1': 'Där är du ju! Jag har lagt undan några saker som du nog gillar.'
      },
      trade: {
        '1': 'Titta runt. Den där ger tur. Förmodligen.'
      },
      who: {
        '1': 'Jag går längs vägarna och köper det folk vill bli av med.',
        '2': 'Och ibland hittar jag saker. Banditer tappar en hel del när de springer.'
      },
      trinkets: {
        '1': 'Du kan bära två, en på varje hand. Det räknas ihop där ute.',
        say: 'Vad är smycken egentligen bra för?'
      },
      stolen: {
        '1': 'Aha. Du har ett sätt att fråga, du.',
        '2': 'Ta den här ringen, så pratar vi inte om var jag hittade den.',
        say: 'Var kommer allt det här egentligen ifrån?'
      },
      rumor: {
        arenaShut: {
          '1': 'Det finns ett gammalt colosseum söder om här. Stängt och låst medan goblinerna plundrar.'
        },
        arenaOpen: {
          '1': 'Colosseum är öppet igen. Åtta vågor, hör jag. Folk slår vad om det.'
        },
        east: {
          '1': 'Oakhaven betalar bra för allt som glänser. Det ligger österut, bortom skogen.'
        }
      },
      shopBack: {
        '1': 'Kom tillbaka när börsen är tyngre!'
      },
      bye: {
        '1': 'Trevlig resa. Håll i slantarna där ute.'
      }
    },
    trainerAegis: {
      hello: {
        '1': 'Rak i ryggen. Du talar med en riddare av Järnorden.',
        '2': 'Ser Aldric. Jag lär folk att ställa sig mellan andra och faran.'
      },
      saved: {
        '1': 'Oakhaven står kvar, och jag hör att du stod på muren. Bra jobbat.'
      },
      fallen: {
        '1': 'Du öppnade Oakhavens port. Jag låtsas inte att jag glömt det. Vad vill du?'
      },
      dragon: {
        '1': 'Dödade du draken på toppen? Det hade jag gärna sett.'
      },
      friend: {
        '1': 'Orden tänker gott om dig. För dess vänner kostar mina lektioner mindre.'
      },
      foe: {
        '1': 'Orden kallar dig fiende. Jag lär dig ändå. Det är mitt val, inte deras.'
      },
      again: {
        '1': 'Tillbaka för fler övningar?'
      },
      train: {
        '1': 'Bra. Titta noga, jag visar dig bara en gång.'
      },
      class: {
        '1': 'Vi tar emot slagen som var tänkta för andra. Det är enkelt, och det är svårt.',
        '2': 'Du behöver Styrka för skölden och Uthållighet för att orka hålla den.',
        say: 'Vad gör en Aegisriddare egentligen?'
      },
      ready: {
        strong: {
          '1': 'Du är stark nog för det mesta jag kan. Fortsätt med Uthålligheten.'
        },
        able: {
          '1': 'Du är redo för nästa lektion. Låt det inte stiga dig åt huvudet.'
        },
        weak: {
          '1': 'Inte än. Du skulle bli trött före skölden. Mer Styrka, mer Uthållighet.'
        }
      },
      order: {
        '1': 'Vi håller vägarna säkra och lagen i hand. Vissa säger för hårt.',
        '2': 'Stå på vår sida, så minns våra rustningssmeder och lärare dig.',
        say: 'Berätta om Järnorden.'
      },
      trainBack: {
        '1': 'Öva tills det blir tråkigt. Fortsätt sedan.'
      },
      bye: {
        '1': 'Gå försiktigt.'
      }
    },
    trainerPyro: {
      hello: {
        '1': 'Åh, en elev? Härligt. Ställ dig kanske lite längre bort.',
        '2': 'Jag är Ember Wren. Jag lär ut eld. För det mesta gör den som jag säger.'
      },
      core: {
        '1': 'Du gav kärnan till Cirkeln! Jag kan knappt vänta på att se vad vi lär oss av den.'
      },
      friend: {
        '1': 'Cirkeln talar väl om dig. Det betyder förresten rabatt.'
      },
      foe: {
        '1': 'Cirkeln är inte nöjd med dig. Jag lär dig ändå. I det tysta.'
      },
      again: {
        '1': 'Du är tillbaka! Redo att tända på något?'
      },
      train: {
        '1': 'Okej. Titta på mina händer, och håll ärmarna borta från mig.'
      },
      class: {
        '1': 'Mest att tända på saker. Sedan få elden att sprida sig dit du vill.',
        '2': 'Allt kommer från Intelligens. Ju vassare sinne, desto hetare låga.',
        say: 'Vad gör en pyromantiker egentligen?'
      },
      ready: {
        strong: {
          '1': 'Ärligt talat? Du kunde lära ut en del av det här. Ta vad du vill.'
        },
        able: {
          '1': 'Du är redo för nästa trollformel. Kom, jag visar dig.'
        },
        weak: {
          '1': 'Inte än, tyvärr. Du behöver mer Intelligens, annars tar elden över.'
        }
      },
      circle: {
        '1': 'Lärde. Vi studerar vad världen är gjord av. En del av det exploderar.',
        say: 'Vilka är Eterns cirkel?'
      },
      trainBack: {
        '1': 'Gå och öva. Någonstans där inget tar fyr, tack.'
      },
      bye: {
        '1': 'Ta hand om dig!'
      }
    },
    elderMara: {
      'helloSold': { '1': "Så vägen över slätten är öppen igen. Det sägs att det var ditt verk.", '2': "Och våra lärare kommer inte hem. Jag skulle vilja veta varför." },
      hello: {
        '1': 'Så det är du som kom från vägen. Kom hit, låt mig titta på dig.',
        '2': 'Jag heter Mara. Jag har tagit hand om den här byn i... ja, fyrtio år nu.'
      },
      slain: {
        '1': 'Hålorna är tysta. Det var svårt, det du gjorde, men vi sover tack vare det.'
      },
      pact: {
        '1': 'Goblins som säljer saker på mitt torg. Det var du som pratade dem till det, eller hur?'
      },
      ransom: {
        '1': 'Du tog hans guld och lät honom behålla kronan. Jag tänker inte låtsas att jag inte är besviken.'
      },
      saved: {
        '1': 'Det kom bud från Oakhaven. Porten höll. Jag är glad att du var där.'
      },
      fallen: {
        '1': 'Oakhaven brann, säger de. Jag vill helst inte höra hur. Inte i dag.'
      },
      ending: {
        '1': 'De säger att du avgjorde Fasans fästnings öde. Från vår lilla väg till det.'
      },
      again: {
        '1': 'Sitt ner en stund. Vägen finns kvar sedan.'
      },
      reward: {
        '1': 'Du höll vägen öppen när vår milis inte kunde. Byn har lagt ihop en slant.',
        '2': 'Det är inte mycket. Det är vad vi kunde avvara.',
        say: 'Någon sa att du ville träffa mig?'
      },
      quest: {
        '1': 'Räderna kommer från Goblinhålorna. De har krönt sig en kung.',
        '2': 'Och du vill ha honom död?',
        '3': 'Jag vill att räderna ska sluta. Hur... det får du avgöra där nere.',
        '4': 'Hålorna ligger strax bortom slätten. Var försiktig, snälla.',
        say: 'Vad är det som oroar Sunford?'
      },
      king: {
        say: 'Om Goblinkungen...',
        slay: {
          '1': 'Han är borta, och karavanerna rullar igen. Jag frågar inte hur det kändes.'
        },
        pact: {
          '1': 'Ett handelsavtal. Min mor hade svimmat. Men handel slår begravningar.'
        },
        ransom: {
          '1': 'Guld tar slut fort. Agg gör det inte. Kom ihåg det när räderna börjar.'
        }
      },
      town: {
        '1': 'Mest bönder. En smed, en läkare, två lärare som står ut med oss.',
        '2': 'Vila här mellan resorna. Det är vad ett hem är till för.',
        say: 'Berätta om Sunford.'
      },
      next: {
        say: 'Vart ska jag gå härnäst?',
        plains: {
          '1': 'Slättvägen först. Utan karavanerna får vi inget att äta.'
        },
        hollows: {
          '1': 'Goblinhålorna. Inget annat är säkert så länge räderna pågår.'
        },
        woods: {
          '1': 'Österut, genom Viskande skogen. Det är vägen till Oakhaven.'
        },
        oakhaven: {
          '1': 'Oakhaven är belägrat. Faller utkanten faller staden med den.'
        },
        north: {
          '1': 'Norrut, tror jag. Askklipporna, och Ironhold bortom. Det blir bara svårare.'
        }
      },
      bye: {
        '1': 'Kom tillbaka till oss helskinnad. Det är allt jag ber om.'
      },
      map: {
        '1': 'Kapten Rooks karta! Han rev sönder den och gömde bitarna innan goblins fick tag i honom.',
        '2': "Hitta sex av bitarna, så visar krysset vägen: någonstans i Askklipporna. Gräv där efter guldet.",
        say: 'Jag har hittat en bit av en gammal karta.'
      }
    },
    sunfordHealer: {
      hello: {
        '1': 'Stå still en stund. Nej, du är okej. Vana, förlåt.',
        '2': 'Jag är Syster Lune. Jag lappar ihop det vägen slår sönder.'
      },
      again: {
        '1': 'Fortfarande hel? Bra. Sätt dig ändå.'
      },
      heal: {
        '1': 'Sitt, vila en stund. Jag fyller dina flaskor innan du går.'
      },
      mana: {
        '1': 'Den här är bitter. Drick den när trollformlerna tar slut.'
      },
      brew: {
        '1': 'Låt mig se dina örter. Jag blandar något som smakar bättre än min manatonic.'
      },
      potions: {
        '1': 'Du tar med några flaskor i varje strid. Drick innan du behöver det, inte efter.',
        '2': 'Vill du bära fler kan jag sälja dig ett större bälte.',
        say: 'Hur fungerar dryckerna?'
      },
      rumor: {
        goblins: {
          '1': 'Goblinerna doppar slungstenarna i något. Mår du illa, kom tillbaka.'
        },
        spiders: {
          '1': 'Jag har behandlat tre spindelbett från Skogen den här veckan. Se upp där.'
        },
        burns: {
          '1': 'Soldater kommer hela tiden från norr med brännskador. Askklipporna, säger de.'
        }
      },
      healBack: {
        '1': 'Håll bältet fullt och huvudet nere.'
      },
      brewBack: {
        '1': 'Försiktigt, de är varma. Drick inte allihop på en gång.'
      },
      bye: {
        '1': 'Ta hand om dig där ute.'
      }
    },
    weaponyLandfill: {
      hello: { '1': "Nämen, hej där! Weapony Landfill, traktens bästa skrothandlare.", '2': "Bara magiska vapen, ett för varje sätt att slåss, och en sköld. Allt fyrtio procent billigare!" },
      again: { '1': "Tillbaka igen? Fortfarande fyrtio procent rabatt, fortfarande allt magiskt." },
      trade: { '1': "Välj fritt. Fyrtio procent av, inget prutande." },
      shopBack: { '1': "Bra val! Ta på dig det nu. I väskan gör det ingen nytta." },
      bye: { '1': "Akta dig för vättarna. Det mesta här var deras en gång." }
    },
    goblinTrader: {
      hello: {
        '1': 'Du är den som slöt avtalet. Min kung säger att du är välkommen här.',
        '2': 'Jag är Grik. Jag säljer det goblins tillverkar. Gott hantverk, rimligt pris.'
      },
      again: {
        '1': 'Vän. Det är bra att se dig igen.'
      },
      trade: {
        '1': 'Titta gärna. Min familj gjorde de här.'
      },
      king: {
        '1': 'Han äter gott nu. Inga fler räder. Mitt folk är mindre hungrigt.',
        '2': 'Han talar ofta om dig. Med respekt.',
        say: 'Hur mår din kung?'
      },
      town: {
        '1': 'Folk stirrar fortfarande. Men bagaren ger mig paj. Jag tycker om pajen.',
        say: 'Hur gillar du Sunford?'
      },
      rumor: {
        crags: {
          '1': 'Mina kusiner gräver i den svarta berggrunden i norr. De säger att eld vandrar där nu.'
        },
        deep: {
          '1': 'Något vaknar i de djupa platserna. Goblins känner det i marken.'
        }
      },
      shopBack: {
        '1': 'Tack. Kom gärna igen.'
      },
      bye: {
        '1': 'Färdas väl, vän.'
      }
    },
    captainHale: {
      hello: {
        '1': 'Ännu ett svärd. Bra. Vi behöver varenda ett.',
        '2': 'Kapten Hale. Jag befaller över det som finns kvar av Oakhavens vakt.'
      },
      saved: {
        '1': 'Porten höll. Trehundra år, och ett till. Jag står i tacksamhetsskuld till dig.'
      },
      ending: {
        '1': 'Du avgjorde Fasans fästning, säger de. Mina murar känns små bredvid det.'
      },
      again: {
        '1': 'Murarna står kvar. I dag i alla fall.'
      },
      after: {
        '1': 'Bra att se dig. Oakhaven har inte glömt.'
      },
      quest: {
        '1': 'Illa. En krigsherre vid namn Krag har oss omringade, och han slåss inte gratis.',
        '2': 'Vem betalar honom?',
        '3': 'Asksyndikatet. De vill ha en egen stad, och vår har murar.',
        '4': 'Bryt hans läger i Oakhavens utkanter. Det är där det här tar slut, så eller så.',
        say: 'Hur illa är det?'
      },
      siege: {
        '1': 'De erbjöd dig en tredjedel av staden, eller hur? Mig erbjöd de en fjärdedel.',
        '2': 'Syndikatet kommer vara efter dig nu. Se upp på vägarna.',
        say: 'Om belägringen...'
      },
      town: {
        '1': 'En handelsstad. Allt som går mellan slätten och bergen betalar tull här.',
        '2': 'Därför vill alla ha den. Och därför ger jag den inte ifrån mig.',
        say: 'Berätta om Oakhaven.'
      },
      order: {
        '1': 'Jag svarar inför Oakhaven. Orden och jag är överens de flesta dagar. Inte alla.',
        say: 'Svarar du inför Järnorden?'
      },
      rumor: {
        crags: {
          '1': 'Norr om skogen är marken svart och brinnande. Askklipporna. Kultister, mest.'
        },
        mines: {
          '1': 'Ironhold har slutat skicka stål. Något är fel i deras gruvor.'
        },
        north: {
          '1': 'Allra längst i norr har det blivit tyst. Enligt min erfarenhet är det aldrig bra.'
        }
      },
      bye: {
        '1': 'Håll svärdet nära.'
      }
    },
    oakArmorer: {
      forge: {
        '1': 'Städet är ditt. Gör något som håller.'
      },
      learnSmith: {
        '2': 'Håll ögonen på glöden. Slå i dess hjärta, tre gånger, så minns metallen.',
        '1': 'Vill du lära dig yrket? Bra. Oakhaven behöver varenda hammare.'
      },
      ore: { '1': 'Rå malm! Vapenkammaren har aldrig nog. Sälj mig det du kan avvara.' },
      sellBack: { '1': 'Varje klump går till muren. Tack.' },
      forgeBack: {
        '1': 'Bra stål. Murarna tackar dig.'
      },
      hello: {
        '1': 'Är du ute efter en hjälm, så beklagar jag. De är alla uppe på muren.',
        '2': 'Odo. Jag gör rustningar. Har inte sovit mycket på sistone.'
      },
      again: {
        '1': 'Fortfarande här. Fortfarande brist på nästan allt.'
      },
      trade: {
        '1': 'Hälften av lagret gick till muren. Ta det som finns kvar, om det passar.'
      },
      who: {
        '1': 'Jag har rustat den här staden i tjugo år. Aldrig sett allt bäras på en gång.'
      },
      armor: {
        '1': 'Plåt, om du håller stånd. Läder, om du rör dig. Kåpor, om du är snabb.',
        say: 'Vilken sorts rustning borde jag bära?'
      },
      rumor: {
        backRoom: {
          '1': 'Om belägringen bryts öppnar jag bakrummet. Den fina plåten ligger där.'
        }
      },
      shopBack: {
        '1': 'Den håller. Den har hållit hittills.'
      },
      bye: {
        '1': 'Håll huvudet nere där ute.'
      }
    },
    oakMasterArmorer: {
      forge: {
        '1': 'Elden är täckt och väntar. Sätt igång.'
      },
      learnSmith: {
        '2': 'Tre slag, vart och ett i glödens hjärta. Det är hela hemligheten.',
        '1': 'Sedan belägringen lär jag alla som frågar. Kom, ställ dig här.'
      },
      ore: { '1': 'Mer malm till murarna? Jag betalar för varje klump du kan avvara.' },
      sellBack: { '1': 'Välsignad vare du. Det blir fler plåtar till murarna.' },
      forgeBack: {
        '1': 'Varje slag gör dig bättre. Kom tillbaka när du vill.'
      },
      hello: {
        '1': 'Där är du ju! Kom in. Bakrummet är öppet, och det är öppet för dig.',
        '2': 'Mäster Odo kallar de mig nu. Underligt vad lite fred gör för affärerna.'
      },
      ending: {
        '1': 'Från vår port till Fasans fästning. Jag berättar för alla att jag passade din rustning.'
      },
      again: {
        '1': 'Bra att se dig. Vad blir det i dag?'
      },
      trade: {
        '1': 'Den fina plåten är framme. Du har mer än förtjänat att titta.'
      },
      town: {
        '1': 'Livlig. Högljudd. Full av köpmän som gnäller över tullen.',
        '2': 'Det är underbart. Jag har inte haft en lugn timme på flera veckor.',
        say: 'Hur mår staden?'
      },
      rumor: {
        mines: {
          '1': 'Mitt stål kommer från Ironhold, och de har blivit tysta. Någon borde kolla deras gruvor.'
        },
        tundra: {
          '1': 'Den bästa malm jag arbetat kom från tundran. Männen som hittade den kom aldrig tillbaka.'
        }
      },
      shopBack: {
        '1': 'Sitter den inte rätt, kom tillbaka med den. Jag fixar det.'
      },
      bye: {
        '1': 'Du är alltid välkommen här.'
      }
    },
    oakWeapons: {
      hello: {
        '1': 'Tittar du eller köper du? Båda går bra. Rör bara inte eggarna.',
        '2': 'Senna. Jag säljer blad. Vad du gör med dem är din sak.'
      },
      saved: {
        '1': 'Så belägringen bröts. Bra för staden. Kriget var bättre för mina affärer, dock.'
      },
      again: {
        '1': 'Tillbaka för något vassare?'
      },
      trade: {
        '1': 'Vassa, välbalanserade och rimligt prissatta. Ta god tid på dig.'
      },
      who: {
        '1': 'Jag har sålt till båda sidor i tre krig. Jag är fortfarande här. De flesta av dem är det inte.'
      },
      rumor: {
        krag: {
          '1': 'Krags män bär gott stål. Syndikatets pengar. Värt att ta, om du får chansen.'
        },
        which: {
          '1': 'Snabba blad vill ha Smidighet. Bågar och vapen vill ha Teknik. Vet vilken du är.'
        }
      },
      shopBack: {
        '1': 'Håll det oljat. Rost förstör en bra egg fortare än ben.'
      },
      bye: {
        '1': 'Försök att inte dö skyldig mig pengar.'
      }
    },
    trainerShadow: {
      hello: {
        '1': 'Du hörde mig inte komma bakom dig. Det gör de flesta inte.',
        '2': 'De kallar mig Viskningen. Jag lär folk hur man inte syns.'
      },
      fallen: {
        '1': 'Staden är tystare nu. Färre vakter. Lättare arbete, för en del av oss.'
      },
      friend: {
        '1': 'Syndikatet räknar dig som vän. Vänner betalar mindre. Kom ihåg det.'
      },
      foe: {
        '1': 'Syndikatet vill se dig död. Jag blev betald för att lära ut, inte döda. Så, lektioner.'
      },
      again: {
        '1': 'Du är fortfarande för högljudd. Vi jobbar på det.'
      },
      train: {
        '1': 'Tyst då. Titta på mina fötter, inte mina händer.'
      },
      class: {
        '1': 'Någon som redan står bakom dig. In, ett snitt, och borta.',
        '2': 'Smidighet betyder mest. Teknik, om du vill att snittet ska räknas.',
        say: 'Vad är en Skuggklinga?'
      },
      ready: {
        strong: {
          '1': 'Du rör dig bra nu. Ta resten. Ta med lite Teknik till röken.'
        },
        able: {
          '1': 'Dina händer är snabba nog. Nästa steg.'
        },
        weak: {
          '1': 'Inte än. Du är tung på fötterna. Träna upp din Smidighet.'
        }
      },
      syndicate: {
        '1': 'Folk som insåg att lagen har ett pris. Jag dömer inte. Jag får bara betalt.',
        say: 'Vilka är Asksyndikatet?'
      },
      trainBack: {
        '1': 'Öva nu där ingen kan se dig.'
      },
      bye: {
        '1': 'Du såg mig aldrig.'
      }
    },
    trainerSovereign: {
      hello: {
        '1': 'Du får komma närmare. Där, så nära räcker.',
        '2': 'Lord Castellan, av Oakhavens äldsta släkt. Jag lär ut befäl.'
      },
      saved: {
        '1': 'Min stad står kvar, och min släkts namn med den. Du har min tacksamhet. På riktigt.'
      },
      friend: {
        '1': 'En vän till Orden. Jag sänker min avgift. Sprid det inte vidare.'
      },
      foe: {
        '1': 'Orden har ditt namn på en lista. Jag lär dig ändå. Mynt är mynt.'
      },
      again: {
        '1': 'Ah, du igen. Ska vi fortsätta?'
      },
      train: {
        '1': 'Mycket väl. Se hur en order ges, och hur den följs.'
      },
      class: {
        '1': 'Någon som inte slåss ensam. Du kallar på vakter, och de slåss för dig.',
        '2': 'Det kräver Karisma. Ingen följer en ledare de inte kan höra.',
        say: 'Vad är en Storsuverän?'
      },
      ready: {
        strong: {
          '1': 'Du har verklig utstrålning nu. Ta resten av mina lektioner.'
        },
        able: {
          '1': 'Din röst bär. Du är redo för nästa lektion.'
        },
        weak: {
          '1': 'Jag fruktar att ingen skulle följa dig än. Träna upp din Karisma.'
        }
      },
      family: {
        '1': 'Vi byggde murarna som Kapten Hale står på. Det glömmer han. Jag påminner honom.',
        say: 'Berätta om din släkt.'
      },
      trainBack: {
        '1': 'Gå då. Led någon.'
      },
      bye: {
        '1': 'Ha en bra dag.'
      }
    },
    oakHealer: {
      hello: {
        '1': 'Nästa! Åh, du går. Det är en trevlig omväxling.',
        '2': 'Broder Fenn. Fyrtio sårade på muren, och bara en av mig.'
      },
      saved: {
        '1': 'Inga nya sårade på tre dagar. Jag vet knappt vad jag ska ta mig till.'
      },
      again: {
        '1': 'Du igen, och på egna ben. Bra.'
      },
      heal: {
        '1': 'Lägg dig här, den rena britsen. Så där. Flaskorna fyllda, iväg med dig.'
      },
      mana: {
        '1': 'Manadryck. Smakar gamla mynt, men den funkar.'
      },
      potions: {
        '1': 'Med ett längre bälte, ja. Sådana säljer jag. Att fylla flaskorna är gratis.',
        say: 'Kan jag bära fler drycker?'
      },
      rumor: {
        archers: {
          '1': 'Krags bågskyttar siktar lågt. Fortsätt röra dig, så missar de för det mesta.'
        },
        north: {
          '1': 'Jag ser brännskador, köldskador och en man som svär att en staty bet honom.'
        }
      },
      healBack: {
        '1': 'Iväg med dig. Kom nästa gång för en pratstund i stället för stygn.'
      },
      bye: {
        '1': 'Ta hand om dig. Och ät något.'
      }
    },
    blackMarket: {
      hello: {
        '1': 'Inga namn här. Men jag vet vem som öppnade porten. Det gör alla.',
        '2': 'Du kan kalla mig Hälaren. Allt här kommer från någonstans.'
      },
      foe: {
        '1': 'Syndikatet är inte förtjust i dig just nu. Ditt guld är dock välkommet.'
      },
      again: {
        '1': 'Tillbaka igen. Ingen följde efter dig, hoppas jag?'
      },
      trade: {
        '1': 'Inga frågor åt något håll. Syndikatet tar sin andel, du tar varorna.'
      },
      who: {
        '1': 'Före branden sålde jag ljus. Ärligt arbete. Det lönade sig inte.'
      },
      armor: {
        '1': 'Rustningssmederna är borta, vännen. Du vet varför bättre än jag.',
        say: 'Någon rustning till salu?'
      },
      rumor: {
        citadel: {
          '1': 'En fästning dök upp längst i norr i fjol. Ingen byggde den.'
        },
        crystals: {
          '1': 'Någon köper upp varenda tomhetskristall de hittar. Inte vi. Det oroar mig.'
        }
      },
      shopBack: {
        '1': 'Du har aldrig varit här.'
      },
      bye: {
        '1': 'Se var du går. Rasmassorna rör sig.'
      }
    },
    trainerBlood: {
      hello: {
        '1': 'En besökare. Rör inte burkarna, tack.',
        '2': 'Doktor Sangrel. Oakhavens nya ägare frågar inte vad jag lär ut. Det är vilsamt.'
      },
      found: {
        '1': 'Du hittade mig. Inte många söker en doktor på en plats som den här.',
        '2': 'Doktor Sangrel. Städer bränner folk som mig, så jag jobbar där det inte finns några.'
      },
      friend: {
        '1': 'Syndikatet talar för dig. Jag tar mindre av dess vänner. Mina krav förblir desamma.'
      },
      foe: {
        '1': 'Syndikatet skulle betala bra för ditt blod. Jag vill hellre att du spenderar det här.'
      },
      again: {
        '1': 'Du ser blek ut. Bra. Det passar arbetet.'
      },
      train: {
        '1': 'Kavla upp ärmen. Det kommer göra ont. Det är ganska poängen.'
      },
      class: {
        '1': 'Du betalar för makt med din egen hälsa, och tar sedan tillbaka den från dina fiender.',
        '2': 'Uthållighet är vad du har att spendera. Intelligens är hur väl du spenderar det.',
        say: 'Vad är en Blodalkemist?'
      },
      ready: {
        strong: {
          '1': 'En anmärkningsvärd konstitution. Du får lära dig nästan allt.'
        },
        able: {
          '1': 'Du är kraftig nog för nästa lektion.'
        },
        weak: {
          '1': 'Du skulle svimma vid första snittet. Bygg upp din Uthållighet först, tack.'
        }
      },
      jars: {
        '1': 'Prover. Frivilligt givna, för det mesta.',
        say: 'Vad finns i burkarna?'
      },
      trainBack: {
        '1': 'För gärna anteckningar. Jag vill höra hur det går.'
      },
      bye: {
        '1': 'Håll dig frisk. Jag menar det.'
      }
    },
    syndicateBoss: {
      hello: {
        '1': 'Så det är du som öppnade porten. Sitt ner. Du har förtjänat en stol.',
        '2': 'De kallar mig Madam Ash. Oakhaven är vårt nu. Delvis tack vare dig.'
      },
      throneOurs: {
        '1': 'Fasans fästning, i våra händer. Du var värd varenda mynt.'
      },
      throneLost: {
        '1': 'Du gav tronen till någon annan. Det pratar vi om. Inte i dag.'
      },
      foe: {
        '1': 'Du har jobbat mot oss. Sitt ändå. Jag vill veta vem jag har att göra med.'
      },
      again: {
        '1': 'Tillbaka igen. Vad kan Syndikatet göra för dig?'
      },
      cut: {
        '1': 'Och det får du. En andel av en ruin, så länge. Här är säsongens.',
        '2': 'Den växer. En ruin betalar mycket bra när man äger dess enda marknad.',
        say: 'Jag blev lovad en andel av Oakhaven.'
      },
      syndicate: {
        '1': 'Vad alla vill ha. Vi låtsas bara inte om något annat.',
        '2': 'Förbli vänlig, så tar Viskningen och Doktorn mindre av dig.',
        say: 'Vad vill Syndikatet egentligen?'
      },
      order: {
        '1': 'Naturligtvis är de det. Du brände en av deras städer. Ta med extra drycker.',
        say: 'Järnorden är efter mig.'
      },
      rumor: {
        core: {
          '1': 'Dvärgarna hittade något i sina gruvor. En kärna. För den till oss och nämn ditt pris.'
        },
        sold: {
          '1': 'Kärnan kom fram oskadd. Du skulle bli förvånad över vad den gör med ett lås.'
        },
        north: {
          '1': 'Allt som är värt att ha har flyttat norrut. Det har vi också.'
        }
      },
      bye: {
        '1': 'Var ingen främling. Vi håller ögonen på främlingar.'
      }
    },
    forgemaster: {
      hello: {
        '1': 'Du kom upp genom gruvorna. Jag känner dammet på dig.',
        '2': 'Dorn. Smedmästare i Ironhold. Och jag har ett problem stort som ett berg.'
      },
      destroyed: {
        '1': 'Ljuset är släckt och golemerna är skrot. Mina gruvarbetare sjöng i går kväll. Första gången på ett år.'
      },
      studied: {
        '1': 'Blå eld i mina smedjor och klädda lärde i mina salar. Arbetet är åtminstone bra.'
      },
      sold: {
        '1': 'Du sålde den. Golemerna går fortfarande, och mina gruvor är fortfarande en grav. Lämna mig i fred.'
      },
      ending: {
        '1': 'Så tronen är avgjord. Bra. Nu kanske vi kan börja gräva igen.'
      },
      again: {
        '1': 'Vad är det? Smedjan väntar inte.'
      },
      quest: {
        '1': 'Vi grävde efter järn och hittade ett hjärta. En eterkärna. Man kan känna hur den slår.',
        '2': 'Och golemerna?',
        '3': 'De rör sig i dess takt. Tre makter har skrivit och begärt den. Jag litar inte på någon av dem.',
        '4': 'Du når den först, längst ner i Ironholds gruvor. Vad som händer sedan är upp till dig.',
        say: 'Vad hände därnere i gruvorna?'
      },
      core: {
        say: 'Om kärnan...',
        destroy: {
          '1': 'Du krossade ett under för att rädda mitt folk. Orden skickade rustningssmeder. Jag skickade öl.'
        },
        study: {
          '1': 'Cirkelns folk är udda, men deras vapen skjuter rakt. Rättvist nog.'
        },
        sell: {
          '1': 'Du gjorde det för guldet. Jag hoppas det håller dig varm.'
        }
      },
      town: {
        '1': 'Rikets bästa stål, när gruvorna fungerar.',
        '2': 'Stenfot lär ut jord, Pim lär ut maskiner. Båda pratar av dig öronen.',
        say: 'Berätta om Ironhold.'
      },
      rumor: {
        tundra: {
          '1': 'Öster om Klipporna blir landet vitt. Frostbettstundran. Jättar, och värre.'
        },
        citadel: {
          '1': 'Mina spejare såg en fästning i norr som inte fanns där i fjol. Det gillar jag inte.'
        },
        fortress: {
          '1': 'Allt slutar vid Fasans fästning. Varje väg norrut leder dit.'
        }
      },
      bye: {
        '1': 'Gå väl.'
      }
    },
    ironWeapons: {
      forge: {
        '1': 'Akta gnistorna, och rör inte min fina hammare.'
      },
      learnSmith: {
        '2': 'Glöden säger när. Armen säger hur hårt. Tre slag.',
        '1': 'En ytbo vid städet? Nåväl, alla börjar någonstans.'
      },
      ore: { '1': 'Bra, ärlig metall. Lägg fram den, jag betalar per klump.' },
      sellBack: { '1': 'Schysst handel. Ironhold betalar alltid för bra metall.' },
      forgeBack: {
        '1': 'En dvärg hade gjort det bättre. Men inte mycket.'
      },
      hello: {
        '1': 'Försiktigt med utställningen. De är vassa på båda eggarna.',
        '2': 'Hilda Hammarhand. Varje bit här är smidd av dvärghänder.'
      },
      dragon: {
        '1': 'Dödade du draken? Jag hoppas det var med ett av mina blad.'
      },
      again: {
        '1': 'Tillbaka för riktigt stål?'
      },
      trade: {
        '1': 'Dvärgsmitt. Går en av dessa sönder vill jag veta hur.'
      },
      who: {
        '1': 'Min mor smidde åt kungar. Jag smider åt den som kommer in genom dörren.'
      },
      rumor: {
        golems: {
          '1': 'Golemerna där nere är gjorda av vårt eget järn. Det svider, ska jag säga.'
        },
        arm: {
          '1': 'Ett bra blad gör halva jobbet. Din Styrka måste göra resten.'
        }
      },
      shopBack: {
        '1': 'Kom tillbaka med det slött, så vet jag att du använt det väl.'
      },
      bye: {
        '1': 'Slå hårt.'
      }
    },
    ironAetherWorks: {
      hello: {
        '1': 'Försiktigt, den där är laddad. De flesta är det, faktiskt.',
        '2': 'Mekarn Voss. Cirkeln skickade mig för att studera kärnan. Den har lärt oss så mycket.'
      },
      again: {
        '1': 'Ah, bra. Jag har gjort några ändringar sedan du var här.'
      },
      trade: {
        '1': 'Allt här kommer av att vi studerat kärnan. Rikta den bara inte mot mig.'
      },
      core: {
        '1': 'Den metallen kan tänka, lite grann. Jag försöker att inte grubbla på det.',
        say: 'Vad lärde kärnan dig?'
      },
      rumor: {
        heat: {
          '1': 'Vapen drivs av Teknik, och de går varma. Fråga Pim om hetta innan du bränner en hand.'
        }
      },
      shopBack: {
        '1': 'Berätta hur den fungerar. Jag för anteckningar.'
      },
      bye: {
        '1': 'Akta rekylen.'
      }
    },
    ironArmor: {
      forge: {
        '1': 'Ässjan är redo när du är det.'
      },
      learnSmith: {
        '2': 'Värm, slå, vänd. Tre slag, mitt i glöden. Låt den sedan svalna.',
        '1': 'Plåt är tålamodsarbete. Jag visar dig grunderna.'
      },
      ore: { '1': 'Låt mig väga. Välj vad du säljer, jag räknar mynten.' },
      sellBack: { '1': 'Vägt och betalt. Bra.' },
      forgeBack: {
        '1': 'Låt den svalna innan du tar på dig den.'
      },
      hello: {
        '1': 'Garrun. Rustningar på ställen, ringar i brickan.'
      },
      again: {
        '1': 'Tillbaka. Vad behöver du?'
      },
      trade: {
        '1': 'Den plåten stoppar en jättes påk. Titta på den.'
      },
      quiet: {
        '1': 'Inte mycket värt att säga.',
        say: 'Du säger inte mycket, va?'
      },
      rumor: {
        giants: {
          '1': 'Jättar i tundran. Påkar som trädstammar. Jag skulle ta den tunga plåten.'
        },
        demons: {
          '1': 'Demoner i norr. Eld och klor. Jag skulle ta den tunga plåten.'
        }
      },
      shopBack: {
        '1': 'Bra val.'
      },
      bye: {
        '1': 'Ta hand om dig.'
      }
    },
    ironOrderArmor: {
      forge: {
        '1': 'Använd Ordens ässja med heder.'
      },
      learnSmith: {
        '2': 'Disciplin vid städet, som på fältet. Tre slag, trogna glöden.',
        '1': 'Orden beväpnar sina vänner. Jag ska lära dig.'
      },
      ore: { '1': 'Orden köper malm till kriget. Sälj det du kan avvara.' },
      sellBack: { '1': 'Din betalning är noterad. Orden tackar dig.' },
      forgeBack: {
        '1': 'Väl smitt. Tjäna väl i den.'
      },
      hello: {
        '1': 'Du är den som förstörde kärnan. Orden minns det.',
        '2': 'Jag är Ordens kvartermästare här. Våra rustkammare står öppna för dig.'
      },
      throneOurs: {
        '1': 'Orden håller Fasans fästning, tack vare dig. Rör på dig, ledigt. Du har förtjänat det.'
      },
      foe: {
        '1': 'Orden har dig på en lista. Mina order säger att jag ska sälja till dig ändå. Jag följer dem.'
      },
      again: {
        '1': 'Vad behöver du?'
      },
      trade: {
        '1': 'Ta vad du behöver. Orden tar hand om sina.'
      },
      order: {
        '1': 'Ingenting, just nu. Det händer inte ofta. Njut av det.',
        say: 'Vad vill Orden ha av mig?'
      },
      rumor: {
        throne: {
          '1': 'Orden vill ha tronen i Fasans fästning. Den kommer ihåg vem som hjälpte.'
        }
      },
      shopBack: {
        '1': 'Sköt om den. Den är Ordens egendom tills du har blött i den.'
      },
      bye: {
        '1': 'Genomför.'
      }
    },
    trainerGeo: {
      hello: {
        '1': 'Ta det lugnt. Berget ska ingenstans.',
        '2': 'De kallar mig Gamle Stenfot. Jag lyssnar på marken. Ibland svarar den.'
      },
      core: {
        '1': 'Berget känns annorlunda sedan du gick ner dit. Lugnare, eller tommare.'
      },
      dragon: {
        '1': 'En drake flög över toppen i går och lämnade oss ifred. Ditt verk, har jag hört.'
      },
      again: {
        '1': 'Där är du. Jag trodde du skulle komma tillbaka.'
      },
      train: {
        '1': 'Plantera fötterna. Känner du det? Nej? Där börjar vi.'
      },
      class: {
        '1': 'Vi reser murar, kallar fram spikar och spräcker marken när vi måste.',
        '2': 'Styrka för att flytta stenen. Intelligens för att veta vart den vill.',
        say: 'Vad gör en Geomantiker?'
      },
      ready: {
        strong: {
          '1': 'Stenen känner dig nu. Lär dig resten när du är redo.'
        },
        able: {
          '1': 'Du är stadig nog för nästa lektion.'
        },
        weak: {
          '1': 'Inte än. Stenen rör sig inte för dig. Bygg upp din Styrka.'
        }
      },
      factions: {
        '1': 'Ingen av dem. Ordnar och gillen kommer och går. Berget består.',
        say: 'Vilken fraktion tjänar du?'
      },
      trainBack: {
        '1': 'Ta det i din egen takt. Marken är tålmodig.'
      },
      bye: {
        '1': 'Gå mjukt.'
      }
    },
    trainerAether: {
      hello: {
        '1': 'Ah, vänta, rör inte den! Eller den. Ställ dig på mattan, mattan är säker.',
        '2': 'Kugghjulsmakaren Pim. Jag bygger vapen, kanontorn och en massa värmemätare.'
      },
      core: {
        '1': 'Du gav kärnan till Cirkeln! Jag har knappt sovit sedan dess. På ett bra sätt.'
      },
      oracle: {
        '1': 'Cirkeln är arg över oraklet. Jag bygger bara saker. Jag vill helst inte blanda mig.'
      },
      friend: {
        '1': 'Du är vän till Cirkeln, så dina lektioner är billigare. Jag fixade pappersarbetet.'
      },
      foe: {
        '1': 'Cirkeln säger att jag inte ska lära dig. Det gör jag ändå. Berätta inte för dem.'
      },
      again: {
        '1': 'Åh bra, du har alla fingrar kvar.'
      },
      train: {
        '1': 'Okej. Säkerheten först, sedan den högljudda delen.'
      },
      class: {
        '1': 'Vapen, kanontorn och en värmemätare. Skjut, bygg och släpp ut hettan innan det låser sig.',
        '2': 'Mest Teknik. Lite Intelligens för de större maskinerna.',
        say: 'Vad är en Etertekniker?'
      },
      ready: {
        strong: {
          '1': 'Du kan ditt kanontorn nu. Ta de stora maskinerna.'
        },
        able: {
          '1': 'Stadiga händer. Du är redo för nästa.'
        },
        weak: {
          '1': 'Du siktar lite darrigt än. Lägg några poäng på Teknik.'
        }
      },
      heat: {
        '1': 'Allt låser sig i några sekunder. Släpp ut tidigt, släpp ut ofta. Lita på mig.',
        say: 'Vad händer om jag överhettas?'
      },
      trainBack: {
        '1': 'Och kom ihåg att släppa ut hettan innan den släpper ut dig.'
      },
      bye: {
        '1': 'Var försiktig där ute!'
      }
    },
    ironHealer: {
      hello: {
        '1': 'Stövlarna av vid dörren, tack. Jag har precis sopat.',
        '2': 'Moder Brynja. Jag har satt de flesta brutna ben i det här berget.'
      },
      ending: {
        '1': 'Du gick till Fasans fästning och kom tillbaka. Sitt. Låt mig titta på dig.'
      },
      again: {
        '1': 'Fortfarande vid liv. Bra. Sitt.'
      },
      heal: {
        '1': 'Drick det här, och gör inte den där minen. Dina flaskor är fulla.'
      },
      mana: {
        '1': 'Här. Den smakar förfärligt. Drick den när din magi tar slut, inte innan.'
      },
      potions: {
        '1': 'Jag kan sälja dig ett längre bälte. Fem flaskor är ungefär vad någon orkar bära och ändå springa.',
        say: 'Kan jag bära fler drycker?'
      },
      rumor: {
        tundra: {
          '1': 'Tundran tar fingrar och tår. Fortsätt röra dig, och somna inte i snön.'
        },
        temple: {
          '1': 'Det finns ett sjunket tempel bortom tundran. Nagorna där tar inga fångar.'
        },
        rift: {
          '1': 'Vad som än finns i den revan kan jag inte sy ihop. Låt det inte nå dig.'
        }
      },
      healBack: {
        '1': 'Iväg med dig. Och ät något, du är för smal.'
      },
      bye: {
        '1': 'Kom tillbaka i ett stycke.'
      }
    },
    exiledSovereign: {
      hello: {
        '1': 'Du. Du är den som öppnade min port.',
        '2': 'Jag undervisar i en källare nu, för jag måste äta. Tro inte att det är förlåtelse.'
      },
      ending: {
        '1': 'Så tronen är avgjord, och Oakhaven är fortfarande aska. Jag hoppas det var värt det.'
      },
      again: {
        '1': 'Du är tillbaka. Min avgift har inte ändrats.'
      },
      train: {
        '1': 'Jag lär dig att befalla. Om du förtjänar det är en annan sak.'
      },
      class: {
        '1': 'Någon som andra följer. Vakter kommer när du ropar och slåss på ditt ord.',
        '2': 'Det drivs av Karisma. Du har lite. Det är det som gör det svårt att förlåta.',
        say: 'Vad är en Storsuverän?'
      },
      ready: {
        strong: {
          '1': 'Du har utstrålningen för allt. Jag önskar att du hade använt den bättre.'
        },
        able: {
          '1': 'Du är redo för nästa lektion. Jag låtsas inte att jag är glad.'
        },
        weak: {
          '1': 'Ingen skulle följa dig än. Träna upp din Karisma.'
        }
      },
      oakhaven: {
        '1': 'Trehundra år. Min släkt byggde de murarna.',
        '2': 'Förklara inte, snälla. Inget du kan säga gör det rätt.',
        say: 'Om Oakhaven...'
      },
      trainBack: {
        '1': 'Gå. Öva på någon annan.'
      },
      bye: {
        '1': 'Lämna mig, snälla.'
      }
    },
    trainerChrono: {
      fled: {
        '1': 'Du dödade henne. Jag såg det komma i åratal, och det gör ändå ont.',
        '2': 'Jag är Timmarnas väktare. Jag lär dig. Hon sa att jag skulle.'
      },
      hello: {
        '1': 'Där är du. Jag har väntat på dig en tid. Eller kommer ha väntat.',
        '2': 'Jag är Timmarnas väktare. Jag lär ut hur man böjer tiden, lite grann.'
      },
      freed: {
        '1': 'Hon är fri. För en gångs skull kan jag inte säga vad som händer härnäst. Det är underbart.'
      },
      friend: {
        '1': 'Cirkeln tänker gott om dig, så lektionerna kostar mindre. De bestämde det förra veckan.'
      },
      foe: {
        '1': 'Cirkeln är arg på dig nu. Det går över. Tills dess håller vi det tyst.'
      },
      again: {
        '1': 'Välkommen tillbaka. Du kommer precis i tid.'
      },
      train: {
        '1': 'Titta noga. Titta sedan igen, ett ögonblick tidigare.'
      },
      class: {
        '1': 'Vi håller en fiende stilla i tiden, skyndar på en vän och tar tillbaka ett misstag.',
        '2': 'Intelligens för att se tråden. Teknik för att dra i den.',
        say: 'Vad är en Kronovävare?'
      },
      ready: {
        strong: {
          '1': 'Du håller tråden väl. Ta resten när du vill.'
        },
        able: {
          '1': 'Du är redo. Jag visste det innan du frågade.'
        },
        weak: {
          '1': 'Tråden slinter hela tiden. Mer Intelligens, och mer Teknik.'
        }
      },
      oracle: {
        say: 'Berätta om oraklet.',
        freed: {
          '1': 'Hon såg varje slut utom sitt eget. Nu får hon ta reda på det.'
        },
        slain: {
          '1': 'Hon kämpade inte emot. Hon hade redan sett det. Fråga mig inte igen, snälla.'
        },
        waits: {
          '1': 'Hon ser varje slut. Det är tungt att bära. Var snäll mot henne.'
        }
      },
      trainBack: {
        '1': 'Det blir begripligt senare. Det brukar det bli.'
      },
      bye: {
        '1': 'Tills vi ses igen. Eller innan.'
      }
    },
    quest: {
      'banditChief': {
        'ask': { '1': "Vänta! Öppna inte buren än. Vi kan komma överens.", '2': "De fyra är värda mer för Syndikatet än för någon liten by.", '3': "Låt mina män ta dem, så är 750 guld ditt. Ingen behöver få veta." },
        'free': { 'say': "Behåll ditt guld. Hit med nyckeln.", '1': "Fint! Ta den då. Men ditt ansikte glömmer jag inte." },
        'deal': { 'say': "Avgjort. Ta dem.", '1': "Hövdingens män kör bort buren, och Syndikatets guld byter ägare.", '2': "Ett nöje. Syndikatet kommer att minnas ditt namn." }
      },
      seal: {
        ask: { '1': "Urdraken är död, och rämnan ligger öppen framför dig.", '2': "Du kan försegla den nu, för alltid. Bestarna skulle somna igen.", '3': "Eller så lämnar du den på glänt, och låter de modigaste pröva sig mot det som kommer igenom." },
        seal: { say: "Försegla den. För alltid.", '1': "Rämnan sluter sig som ett läkande sår, och himlen tystnar." },
        ajar: { say: "Lämna den på glänt. Vi kommer att vara redo.", '1': "Rämnan står på glänt, och något bakom den skrattar." },
      },
      goblinKing: {
        ask: {
          '1': 'Sluta. Snälla. Jag ger mig.',
          '2': 'Mitt folk plundrar för att de är hungriga. Det är sanningen.',
          '3': 'Låt oss sluta ett avtal i stället. Ditt släkte och mitt.'
        },
        slay: {
          '1': 'Goblinkungen faller, och Hålorna töms.',
          '2': 'Sunford sover lugnare, och Järnorden hör ditt namn.',
          say: 'Inga avtal. Dina räder slutar här.',
          3: 'Säg till Tusker... att han alltid var den bättre kungen.'
        },
        pact: {
          '1': 'Handel. Ja. Jag svär det, på min krona.',
          '2': 'Goblinhandlare slår upp stånd på Sunfords torg och säljer saker ingen smed där kunde göra.',
          say: 'Sluta med räderna och handla med Sunford i stället. Svär på det.',
          3: 'Och Tusker behåller sin egen stol vid bordet. Inte förhandlingsbart.'
        },
        ransom: {
          '1': 'Allt? ...Bra. Ta det, och gå.',
          '2': 'Du lämnar med goblinguld. Räderna börjar igen, men Syndikatet godkänner.',
          say: 'Ge mig din skatt så får du behålla kronan.',
          3: 'Ta guldet. Men sadeln stannar. Tusker gillar sadeln.'
        }
      },
      siege: {
        ask: {
          '1': 'Nog. Du slåss bra, det ska du ha.',
          '2': 'Syndikatet betalar mycket bättre än den där staden någonsin kommer att göra.',
          '3': 'Öppna porten åt oss i natt, så är en tredjedel av Oakhaven din.'
        },
        defend: {
          '1': 'Då kommer Syndikatet att jaga dig på varje väg. Kom ihåg att jag erbjöd.',
          '2': 'Porten håller. Oakhaven blir rikt bakom den, och dess rustningssmeder minns ditt namn.',
          say: 'Porten förblir stängd. Ta din armé och gå.'
        },
        betray: {
          '1': 'Förnuftigt. Madam Ash blir glad att höra det.',
          '2': 'Oakhaven brinner. I ruinerna öppnas en svart marknad, och en alkemist undervisar i hemlighet.',
          '3': 'Rustningssmederna är borta, och Järnorden kallar dig förrädare.',
          say: 'En tredjedel av staden. Okej. Porten öppnas i kväll.'
        }
      },
      core: {
        ask: {
          '1': 'Kolossen är skrot. Jag trodde aldrig att jag skulle få se det.',
          '2': 'Och där är kärnan. Den surrar fortfarande. Den är varm om man rör vid den.',
          '3': 'Du kom hit först. Så... vad händer med den?'
        },
        destroy: {
          '1': 'Ljuset slocknar, och golemerna faller där de står.',
          '2': 'Som tack skickar Järnorden sina egna rustningssmeder till Ironhold.',
          say: 'Backa. Jag ska krossa den.'
        },
        study: {
          '1': 'Du kan nog för att flytta kärnan utan att väcka den.',
          '2': 'Inom en säsong tillverkar Ironholds smedjor eterverk som ingen sett förut.',
          say: 'Cirkeln borde studera den. Jag tror att jag kan bära ut den säkert.'
        },
        sell: {
          '1': 'Guld. För det som dödade mina gruvarbetare. Ta det och gå.',
          '2': 'En förmögenhet byter ägare. Kärnan lyser kvar, och gruvorna blir aldrig tysta igen.',
          say: 'Syndikatet gav det bästa erbjudandet.'
        }
      },
      oracle: {
        ask: {
          '1': 'Jag har sett det här ögonblicket fler gånger än jag kan räkna.',
          '2': 'I hälften av dem befriar du mig. I andra hälften tar du det jag vaktar.',
          '3': 'Välj. Jag skulle vilja, bara en gång, inte veta vad som kommer.'
        },
        free: {
          '1': 'Åh. Det såg jag inte. Det såg jag verkligen inte.',
          '2': 'Oraklet stiger genom vattnet och är borta. Hennes elev stannar kvar för att undervisa.',
          say: 'Stå still. Jag bryter dina kedjor.'
        },
        slay: {
          '1': 'Ja. Det här är den andra hälften.',
          '2': 'Hon gör inget motstånd. Tidväktarens timglas är ditt.',
          '3': 'Hennes sista elev flyr templet, och Cirkeln förlåter dig inte.',
          say: 'Jag kom för timglaset.'
        }
      },
      dragon: {
        ask: {
          '1': 'Nog. Du har tänder, lilla vän.',
          '2': 'Demonen i fästningen band mina släktingar. Jag vill se honom brinna.',
          '3': 'Döda mig, eller låt mig hjälpa dig att göra det.'
        },
        slay: {
          '1': 'Berget skakar när draken faller. Dess skatt är din.',
          '2': 'Järnorden sjunger om drakdödaren.',
          say: 'Jag förhandlar inte med drakar.'
        },
        pact: {
          '1': 'Få skulle våga fråga. Mycket väl. Vi jagar tillsammans.',
          '2': 'När du marscherar mot Fasans fästning flyger en drake över dig.',
          say: 'Slåss då vid min sida mot Ärkedemonen.'
        }
      },
      throne: {
        ask: {
          '1': 'Så. Det tar slut. Jag trodde inte att det skulle vara du.',
          '2': 'Min tron blir inte tom. Den som tar den befaller över fästningen och revan.',
          '3': 'Tre sändebud väntar redan vid min dörr. Välj vem som kommer härnäst.'
        },
        order: {
          '1': 'Orden garnisonerar fästningen och förseglar vad den kan.',
          '2': 'Riket blir tryggt, och får höra vad det ska göra.',
          say: 'Järnorden ska hålla den.'
        },
        syndicate: {
          '1': 'Syndikatet flyttar in före gryningen.',
          '2': 'Från och med nu har allt ett pris, till och med freden.',
          say: 'Asksyndikatet har förtjänat den.'
        },
        circle: {
          '1': 'Cirkeln gör fästningen till en skola ovanför revan.',
          '2': 'De kallar det forskning. Alla andra håller andan.',
          say: 'Låt Eterns cirkel få den.'
        },
        shatter: {
          '1': 'Du krossar tronen med dina egna händer. Ingen kommer att styra härifrån igen.',
          '2': 'Sändebuden går utan ett ord.',
          say: 'Ingen får den. Jag krossar den.'
        },
        claim: {
          '1': 'Tronen är kall, och den passar.',
          '2': 'Tre fraktioner upptäcker att de har en gemensam fiende.',
          say: 'Jag tar den själv.'
        }
      }
    },
    bark: {
      caravanGuard: { raiders: { 1: "Plundrare… norrut…" } },
      woodsTrader: { hopOn: { 1: "Banditer, hoppa upp!" }, thanks: { 1: "Du räddade mitt liv, min vagn och min mula! Här, det är allt jag har på mig." } },
      'trainerBlood': { 'offer': { '1': "Syndikatet tackar. Och skickar mig. Min första lektion är din, gratis." } },
      hero: { follow: { 1: "Följ mig, om ni vill ha hämnd!" }, bags: { 1: "Jag borde kolla i väskorna. Kanske finns det något bättre att utrusta mig med." }, cage: { 1: 'Är det någon som skriker på hjälp?' }, dog: { 1: "Var kommer du ifrån?" }, herb: { 1: "Av den här kunde jag brygga drycker, om jag hittar en lärare!" }, hunt: { 1: 'Någon annan jagar också det odjuret.' }, levelUp: { 1: 'Jag blev starkare!' }, king: { 1: "Goblinkungen måste gömma sig här någonstans!" }, gnomes: { 1: "Gnomer i kedjor? Kanske kan jag befria några av dem." }, introLeave: { 1: "Lämna mig ifred!" }, introHit: { 1: "Aaargh!" }, hurt: { 1: "Aj!", 2: "Ajaj!", 3: "Agh!" }, hurtHard: { 1: "Aaargh!", 2: "Gaaah!", 3: "Uaaa!" }, introPrelude: { 1: "Jag var bara en rekryt på mitt första uppdrag och gick ensam över de frusna fälten… när något enormt störtade ner mot mig från himlen." } },
      trainerPyro: { help: { 1: 'Hjälp, någon!' }, clean: { 1: "Inte en skråma! Skrytmåns." }, tally: { 1: "Räknestreck. De har räknat karavaner." }, crown: { 1: "En krona! Så banditerna lyder under Goblinkungen." } },
      sbMasterIronmonk: { help: { 1: 'Monster! Hjälp!' }, cart: { 1: "Håll i dig!" }, hoard: { 1: "Allt de stjäl hamnar här nere." } },
      sbMasterAether: { fight: { 1: 'Slåss mot mig, Chimär!' } },
      sbMasterBeastcaller: { introHelp: { 1: "Oroa dig inte, bonde, jag ska besegra det här monstret!" }, introSure: { 1: "Var lugn!" }, help: { 1: 'Vi blev kidnappade!' }, hit: { 1: "Aj! Se upp för tunnorna!" }, trapdoor: { 1: "En fallucka under en vagn. Så det var så de fångade oss." } },
      sphinx: {
        intro: { '1': "Svara mig, lilla du, eller begravs i min sand." },
        riddle: { '1': "En gåta då. Kliv där jag visar, i den ordningen." },
        sand: { '1': "Fem den här gången. Och min sand väntar inte." },
        death: { '1': "Du svarade väl. Sanden är din nu." },
      },
      leviathan: {
        intro: { '1': "Nu går du i mitt vatten." },
        sink: { '1': "Dina små öar sjunker." },
        grab: { '1': "Följ med mig ner i djupet!" },
        death: { '1': "Tidvattnet drar sig undan och kommer inte tillbaka." },
      },
      hydra: {
        intro: { '1': "Hugg av ett huvud, så växer två!" },
        heads: { '1': "Fler huvuden, fler tänder!" },
        rage: { '1': "Bränna oss? Brinn då med oss!" },
        death: { '1': "Inga fler huvuden. Inga fler." },
      },
      elderDragon: {
        intro: { '1': "Jag sov under världen innan din sort kände elden." },
        flight: { '1': "Göm dig bakom dina små stenar, då." },
        rift: { '1': "Rämnan drar mig tillbaka. Inte än!" },
        death: { '1': "Försegla den, då. Jag är trött på mörkret." },
      },
      'siegeHale': {
        'start': {
          '1': "Där kommer de! Håll porten!"
        },
        'ram': {
          '1': "En murbräcka! Döda den innan den når porten!"
        },
        'horn50': {
          '1': "Halva porten är borta! Håll stånd!"
        },
        'horn25': {
          '1': "Porten håller inte mycket längre!"
        },
        'won': {
          '1': "De är krossade! Bastionen står!"
        }
      },
      'siegeMara': {
        'start': {
          '1': "De kommer! Stå fast, allihop!"
        },
        'ram': {
          '1': "En murbräcka! Stoppa den innan den krossar porten!"
        },
        'horn50': {
          '1': "Halva porten är borta. Håll ut!"
        },
        'horn25': {
          '1': "Porten ger vika! Driv dem tillbaka!"
        },
        'won': {
          '1': "De flyr! Fortet står fortfarande!"
        }
      },
      banditChief: {
        whistle: {
          1: 'Upp, grabbar! Bit dem!'
        }
      },
      lightDisciple: {
        freed: {
          '1': 'Ljuset sände dig. Jag är Syster Aurelle. Sök upp mig i Sunford, så lär jag dig Ljusbringarens väg.'
        }
      },
      trainerAegis: {
        freed: {
          '1': 'Tack för att du befriade oss från banditerna! Kom till elden: vi lär dig alla, första lektionen är gratis.'
        },
        road: { '1': 'Du hittade oss! Demonerna fångade oss på vägen till Sunford. Vi beger oss till Bastionsvadet: hitta oss i fortet.' },
        next: { '1': 'Mara i Sunford belönar dig för att du räddade oss. Goblinkungen måste också stoppas. Valet är ditt.' },
        wanted: { 1: "Titta, en dusör på Goblinkungen! Den som fäller honom behåller hans skatt." }, under: { 1: "Ett slukhål! Vi får visst hitta en väg ut härifrån på något sätt. Kom, vi går!" }, barrel: { 1: "Tunna framför oss!" }, fear: { 1: "Den där har de skrapat bort. Vad det än är, så fruktar de det." }, won: { 1: "Sunford ligger rakt ovanför oss. Bra jobbat, hjälte!" },
        learn: { 1: "Kom igen, lär dig din gratis färdighet hos någon av oss. Sedan kan vi gå vidare." }, leave: { 1: "Låt oss lämna den här platsen!" }
      },
      sfShadow: {
        road: { '1': 'Det var på tiden att någon kom. Vi drar till Bastionsvadet. Leta efter oss i fortet.' }
      },
      frostDisciple: {
        freed: {
          '1': 'Kom du för min skull? Ivor Hask, Frostväktarens lärjunge. Kom till Ironhold så lär jag dig.'
        }
      },
      windDisciple: {
        freed: {
          '1': 'Äntligen fri! Kestrel Vane, av Vindlöparens väg. Sök upp mig i Oakhaven så lär jag dig.'
        }
      },
      freedFarmers: {
        freed: {
          '1': 'Du räddade oss! Vi är familjen Toller, bönder. Sök upp oss i Oakhaven, det är problem där hemma.'
        }
      },
      freedHerbalist: {
        freed: {
          '1': 'Åh, tack! Jag är Briar, örtkunnig. Kom och hälsa på mig i Silverbridge. Jag skulle behöva din hjälp.'
        }
      },
      freedPeddler: {
        freed: {
          '1': 'Välsignade vare dina stövlar! Odo Marrow, gårdfarihandlare. Sök upp mig i Sunford, så har jag varor åt dig.'
        }
      },
      rebelGoblin: {
        down: { '1': 'Ner med kungen!' },
        nomore: { '1': 'Ingen kung!' },
        free: { '1': 'För friheten!' }
      },
      rebelGnome: {
        down: { '1': 'Ner med kungen!' },
        nomore: { '1': 'Ingen kung!' },
        free: { '1': 'För friheten!' },
        thanks: { '1': 'Tack, vi är fria!' }
      },
      goblinKing: {
        intro: {
          '1': 'Ingen rör Tusker! Han har just badat!'
        },
        dazed: {
          '1': 'Tusker? Blinka två gånger om du hör mig!'
        },
        charge: {
          '1': 'Kör över dem, Tusker!'
        },
        horn: {
          '1': 'Till mig, grabbar! Goblins, till mig!'
        },
        dismount: {
          '1': 'Spring, Tusker! Jag klarar det här själv!'
        },
        return: {
          '1': 'Tusker! En gång till!'
        },
        throne: {
          '1': "Min tron! Tusker, din stora håriga klumpeduns!"
        }
      },
      dragon: {
        takeoff: {
          '1': 'Nog nu. Låt himlen bränna dig.'
        },
        flight2: {
          '1': 'Jag är inte klar med dig!'
        }
      },
      archDemon: {
        gate: {
          '1': 'Porten är öppen. Ingen går härifrån.'
        },
        dive: {
          '1': 'Knäböj.'
        }
      },
      chimera: {
        intro: {
          '1': "Tre huvuden, en hunger. Vem av oss biter först?"
        },
        twin: {
          '1': "Nu är vi två. Välj din sida väl."
        },
        tail: {
          '1': "Min svans! Det ska du få betala för!"
        },
        death: {
          '1': "Tre huvuden, och inget såg detta komma."
        }
      },
      centaurWarchief: {
        intro: {
          '1': "Spring om du vill. Mina pilar springer fortare."
        },
        raiders: {
          '1': "Ryttare! Rid ner dem!"
        },
        rear: {
          '1': "Nog med pilar. Jag ska trampa dig platt!"
        },
        death: {
          '1': "Slätterna kommer att minnas mina hovar."
        }
      },
      cyclops: {
        intro: {
          '1': "Något litet är här. Kom närmare. Låt mig se."
        },
        cover: {
          '1': "Inget mer tittande. Mitt öga får du inte!"
        },
        blind: {
          '1': "Jag ser dig inte, men jag hör dig!"
        },
        death: {
          '1': "Mörkt. Allt har blivit mörkt."
        }
      },
      frostJarl: {
        hammer: {
          '1': 'Stå still, lilla vän.'
        },
        iceBreak: {
          '1': 'Sjön sluter sig över dig!'
        }
      }
    },
    mayorBrenna: {
      hello: {
        '1': 'Se upp för kärran! Förlåt, allt på den här bron rör sig. Välkommen till Silverbridge.',
        '2': 'Jag är borgmästare Brenna Quill. Är något borta, trasigt eller sent hamnar det på mitt skrivbord.'
      },
      ending: {
        '1': 'Hela floden pratar om dig. Handeln har aldrig gått bättre. Så, tack.'
      },
      again: {
        '1': 'Tillbaka igen? Bra. Försök att inte stå i vägen för kärrorna.'
      },
      who: {
        '1': 'Borgmästare i nio år nu. Innan dess sålde jag rep. Samma jobb, egentligen. Hålla ihop saker.',
        '2': 'Staden röstar varje vår. Hittills vill ingen annan ha skrivbordet.'
      },
      town: {
        '1': 'Bron kom först. Sen en marknad på den, sen hus, sen hus ovanpå de husen.',
        '2': 'Akta dig för fontänerna. Barn ramlar i. Vuxna också, på marknadsdagen.',
        say: 'Berätta om Silverbridge.'
      },
      masters: {
        '1': 'Varenda en. Sköld, eld, skugga, sten. En mästare för varje, allihop på en bro.',
        '2': 'Elever kommer från alla håll. Bra för värdshusen. Mindre bra för mina fönster.',
        say: 'Finns det verkligen en lärare för varje klass här?'
      },
      river: {
        '1': 'Allt som floden för med sig. Fisk, siden, stål från Ironhold, en och annan låda arga höns.',
        '2': 'Och alla handlare i Silverbridge hänger inte ut en skylt. Håll ögonen öppna.',
        say: 'Vad handlar folk med här?'
      },
      rumor: {
        crags: {
          '1': 'Båtarna från norr har slutat komma. Något brinner uppe i Askklipporna.'
        },
        mines: {
          '1': 'Inget stål från Ironhold den här månaden. Dvärgarna säger att något gått snett i gruvorna.'
        },
        tundra: {
          '1': 'Pälshandlarna korsar inte tundran längre. De säger att jättarna är i rörelse.'
        },
        far: {
          '1': 'Handlarna viskar bara om längst upp i norr nu. Vad som än finns där, så köper det inget.'
        }
      },
      bye: {
        '1': 'Iväg med dig. Och om någon frågar är broavgiften väldigt rimlig.'
      }
    },
    sbHealer: {
      hello: {
        '1': 'Mm? Åh, en patient. Förlåt, jag vilade ögonen. Det gör helare.',
        '2': 'Broder Ansel. Kom in, sätt dig. Stolen är skönare än den ser ut.'
      },
      again: {
        '1': 'Ah, du är tillbaka. Och jag hade precis satt mig.'
      },
      heal: {
        '1': 'Luta dig bakåt, blunda. Inte för länge, då somnar jag också. Så, flaskorna är fulla.'
      },
      mana: {
        '1': 'Lyshattsdryck. Bra för huvudet, dålig för andedräkten. Smutta långsamt.'
      },
      potions: {
        '1': 'Drick en innan det är kris. Hjältar väntar alltid för länge.',
        '2': 'Vill du bära fler säljer jag längre bälten. Att fylla flaskorna är gratis.',
        say: 'Har du några tips om drycker?'
      },
      sleep: {
        '1': 'Inte på nätterna. Elever från varje klass, alla övar. Något exploderar alltid.',
        say: 'Sover du någonsin på riktigt?'
      },
      healBack: {
        '1': 'Iväg med dig. Kom på te nästa gång i stället för förband.'
      },
      bye: {
        '1': 'Akta trappan. Hälften av mina patienter har bara snubblat i den.'
      }
    },
    sbArmorer: {
      forge: {
        '1': 'Smedjan är din. Ropa om något fattar eld.'
      },
      learnSmith: {
        '2': 'Slå när glöden är som hetast. Tre bra slag ger ett bra föremål.',
        '1': 'Vill du prova hammaren själv? Jag delar gärna smedjan.'
      },
      ore: { '1': 'Fin malm. Visa vad du säljer, jag betalar per klump.' },
      sellBack: { '1': 'Ett nöje. Silverbridge betalar alltid ett schysst pris.' },
      forgeBack: {
        '1': 'Titta där! Du är en naturbegåvning.'
      },
      hello: {
        '1': 'Ha! Titta på den bucklan. Jag hoppas du fick pengarna tillbaka för den rustningen.',
        '2': 'Greta Järnåder. Jag gör rustningar som kommer hem med sin ägare. Varje gång, hittills.'
      },
      again: {
        '1': 'Du igen! Fortfarande hel. Min favoritsorts kund.'
      },
      trade: {
        '1': 'Varsågod, knacka på den. Så hårt du vill.'
      },
      who: {
        '1': 'Bergsfamilj. Jag kom nedför floden för handelns skull och stannade för fiskens.'
      },
      steel: {
        '1': 'Det handlar inte om hur tjock den är, utan var den böjer sig. Bra rustning böjer sig där du gör det.',
        '2': 'Tung plåt kräver Styrka, tänk på det. Utan den vaggar du som en anka.',
        say: 'Vad gör en rustning bra?'
      },
      shopBack: {
        '1': 'Bär den väl. Kom med bucklorna till mig, jag gillar en bra historia.'
      },
      bye: {
        '1': 'Iväg med dig. Bli inte träffad någonstans där jag inte har skyddat dig.'
      }
    },
    sbWeapons: {
      hello: {
        '1': 'Ah, en kund med smak. Det märker jag alltid. Det syns på hur du kliver in.',
        '2': 'Corvin Ashby, från Ashbys Fina Klingor. Ja, den Ashby. Du har väl hört talas om mig?'
      },
      again: {
        '1': 'Redan tillbaka? Alla kommer tillbaka till Corvin.'
      },
      trade: {
        '1': 'Varje klinga polerad för hand. Min hand, faktiskt. Akta dig för spegelbilden.'
      },
      who: {
        '1': 'Flodens finaste klingförsäljare. Fråga vem som helst. Eller läs bara min skylt.'
      },
      blades: {
        '1': 'Välj ett som passar dig. Snabba händer vill ha en lätt klinga, starka armar en tung.',
        '2': 'Och det ska se snyggt ut. Ingen flyr från en hjälte med ett fult svärd.',
        say: 'Hur väljer jag ett bra vapen?'
      },
      shopBack: {
        '1': 'Ett fint val. Inte riktigt lika fint som mitt hår, men nästan.'
      },
      bye: {
        '1': 'Berätta gärna för folk var du köpte det.'
      }
    },
    sbJeweler: {
      hello: {
        '1': 'Psst! Hitåt! Ringar, amuletter, lyckostenar. Brons bästa stånd.',
        '2': 'Jag heter Tam Marlow. Jag är liten, men mina priser är ännu mindre.'
      },
      again: {
        '1': 'Min favoritkund! Säg inte till de andra att jag sa det.'
      },
      trade: {
        '1': 'Allt äkta. För det mesta. Okej, den där är glas, men det är väldigt fint glas.'
      },
      who: {
        '1': 'Växte upp på den här bron. Jag känner varje spricka, varje katt och varje genväg.'
      },
      gossip: {
        '1': 'Professor Kugghjul sprängde bort ögonbrynen igen. Tredje gången den här månaden.',
        '2': 'Och borgmästaren vet om handlare som inte hänger ut någon skylt. Jag jobbar på det.',
        say: 'Hört något bra skvaller?'
      },
      shopBack: {
        '1': 'Trevligt att göra affärer! Berätta för dina vänner. Inte för vakterna.'
      },
      bye: {
        '1': 'Vi ses! Jag är kvar här. Antagligen.'
      }
    },
    sbMasterAegis: {
      hello: {
        '1': 'Ha! Ännu en ung en. Upp med hakan, axlarna bakåt. Sköldar funkar bättre med ett leende.',
        '2': 'Dam Helga Stormsköld. Jag höll den här bron en gång. Nu lär jag andra att stå på sig.'
      },
      again: {
        '1': 'Där är du! Skölden uppe? Bra. Ler du? Ännu bättre.'
      },
      train: {
        '1': 'Fötterna isär. Luta dig framåt. När jag knuffar rör du dig inte. Redo? Hopp!'
      },
      class: {
        '1': 'Du står längst fram, så att de andra slipper. Bästa jobbet som finns.',
        '2': 'Styrka för att lyfta skölden. Uthållighet för att hålla den uppe till middagen.',
        say: 'Vad gör en Aegisriddare egentligen?'
      },
      ready: {
        strong: {
          '1': 'Du är en riktig mur nu, kära du. Ta vilken lektion du vill.'
        },
        able: {
          '1': 'Stadiga ben! Du är redo för nästa.'
        },
        weak: {
          '1': 'Inte än. En ordentlig knuff och du skulle välta. Mer Styrka och Uthållighet, tack.'
        }
      },
      bridge: {
        '1': 'För fyrtio år sedan, mot flodpirater. Sex av oss, en port, en väldigt lång natt.',
        '2': 'Vi vann inte genom att slå hårdast. Vi vann genom att inte flytta oss. Kom ihåg det.',
        say: 'Höll du den här bron?'
      },
      trainBack: {
        '1': 'Bra jobbat! Ät något nu. Sköldar är tunga.'
      },
      bye: {
        '1': 'Upp med hakan där ute!'
      }
    },
    sbMasterPyro: {
      hello: {
        '1': 'Stig på. Akta anteckningarna, och nys inte nära fyrfatet, tack.',
        '2': 'Magister Ignatius Vale. Jag lär ut eld på en bro. Gott om vatten runtomkring, förstår du.'
      },
      again: {
        '1': 'Punktlig. Utmärkt. Vi fortsätter där vi slutade.'
      },
      train: {
        '1': 'Se här. En liten låga, hållen stilla. Stora lågor är lätta. Små kräver skicklighet.'
      },
      class: {
        '1': 'Vem som helst kan tända en eld. En pyromantiker bestämmer vart den går, och var den stannar.',
        '2': 'Allt kommer från Intelligens. Senare hjälper Teknik, när elden kräver en stadig hand.',
        say: 'Vad gör en pyromantiker egentligen?'
      },
      ready: {
        strong: {
          '1': 'Din kontroll är utmärkt. Jag har väldigt lite kvar att rätta. Välj fritt.'
        },
        able: {
          '1': 'Godtagbart. Mer än godtagbart, faktiskt. Du får ta nästa lektion.'
        },
        weak: {
          '1': 'Inte än. Din låga fladdrar. Ett skarpare sinne, tack. Mer Intelligens.'
        }
      },
      sprocket: {
        '1': 'En briljant man. Högljudd, slarvig och briljant. Jag har en hink vid hans dörr.',
        say: 'Vad tycker du om professor Kugghjul?'
      },
      trainBack: {
        '1': 'Öva nära vatten. Jag insisterar.'
      },
      bye: {
        '1': 'Adjö. Och håll ärmarna uppkavlade.'
      }
    },
    sbMasterShadow: {
      hello: {
        '1': 'Letar du efter mig? Jag har gått bredvid dig sen fontänen. Du gick förbi mig två gånger.',
        '2': 'Nyx Halloway. Bästa gömstället är en folkmassa, och det här är den livligaste bron som finns.'
      },
      again: {
        '1': 'Hej igen. Jag har varit här ett tag. Märkte du det? Nej? Bra.'
      },
      train: {
        '1': 'Lektion ett: gå som om du hör hemma här. Ingen tittar två gånger på någon som hör hemma.'
      },
      class: {
        '1': 'Att aldrig vara där de tittar. Smyg in, ett snabbt hugg, och smält in igen.',
        '2': 'Smidighet för snabba fötter och händer. Teknik, så att hugget räknas.',
        say: 'Vad gör en bra Skuggklinga?'
      },
      ready: {
        strong: {
          '1': 'Du är riktigt smygig nu. Ta det som är kvar, du har förtjänat det.'
        },
        able: {
          '1': 'Lätt på foten! Du är redo för nästa trick.'
        },
        weak: {
          '1': 'Inte än. Jag hör dig komma redan från fontänen. Mer Smidighet.'
        }
      },
      past: {
        '1': 'Jag var ficktjuv på just den här bron. Jag var bra på det också.',
        '2': 'Sen fångade borgmästaren mig och gav mig ett jobb, inte en cell. Säg inte till henne att jag är tacksam.',
        say: 'Hur lärde du dig allt det här?'
      },
      trainBack: {
        '1': 'Gå och öva nu. Försök att inte låta mig ta dig på bar gärning.'
      },
      bye: {
        '1': 'Vi ses. Fast du ser inte mig.'
      }
    },
    sbMasterSovereign: {
      hello: {
        '1': 'Oj! Hej, hej. Förlåt mig, jag pratade med mina vakter. Underbara lyssnare.',
        '2': 'Percival Ashcombe. Jag kunde undervisa i ett slott, men att leda lär man sig där folket är.'
      },
      again: {
        '1': 'Min käre vän! Ska vi fortsätta? Bara om du vill, förstås.'
      },
      train: {
        '1': 'Nåväl. En bra order är tydlig, vänlig och ges bara en gång. Så här.'
      },
      class: {
        '1': 'En ledare. Dina vakter kommer till din sida och slåss med dig, inte bara för dig.',
        '2': 'Karisma är allt. Folk följer dem de tycker om. Och dem som minns deras namn.',
        say: 'Vad är en Storsuverän?'
      },
      ready: {
        strong: {
          '1': 'Utmärkt! Folk skulle följa dig vart som helst nu. Ta alla lektionerna.'
        },
        able: {
          '1': 'Dina vakter skulle lyssna på dig. Du är redo för nästa lektion.'
        },
        weak: {
          '1': 'Inte riktigt än, tyvärr. Lite mer Karisma, så kommer de.'
        }
      },
      please: {
        '1': 'Alltid. Att skrika ger lydnad. Snälla ger lojalitet, och lojalitet varar längre.',
        say: 'Säger du verkligen snälla till dina vakter?'
      },
      trainBack: {
        '1': 'Fint arbete. Kom ihåg att tacka dem efteråt.'
      },
      bye: {
        '1': 'Sköt om dig, och hälsa till alla.'
      }
    },
    sbMasterGeo: {
      hello: {
        '1': 'Akta mossan, kära du, den har haft en lång vecka. Så, nu ska vi titta på dig.',
        '2': 'Mormor Tova Djuprot. Flodbädden här är härlig sten, ända ner.'
      },
      again: {
        '1': 'Redan tillbaka? Sätt dig, jag har just gjort te. Stente. Det är mest te.'
      },
      train: {
        '1': 'Händerna platt mot marken. Inte så. Som om du klappar en sömnig hund.'
      },
      class: {
        '1': 'Vi ber marken om hjälp. En mur när du behöver en, en spets när någon är oförskämd.',
        '2': 'Sten är som en trädgård. Styrka för att gräva, Intelligens för att veta var man planterar.',
        say: 'Vad gör en Geomantiker?'
      },
      ready: {
        strong: {
          '1': 'Marken gillar dig nu. Lär dig vad du vill, kära du.'
        },
        able: {
          '1': 'Fina rötter! Du är redo för nästa lektion.'
        },
        weak: {
          '1': 'Inte än, gullet. Stenen rubbas inte för dig. Mer Styrka först.'
        }
      },
      garden: {
        '1': 'Fyrtio års arbete. Varje sten odlad för hand. Nåja, med magi. Mest för hand.',
        '2': 'Ta en småsten när du går. De blir fina dörrstopp.',
        say: 'Är det där en trädgård av sten?'
      },
      trainBack: {
        '1': 'Härligt. Gå och gräv i något nu. Försiktigt.'
      },
      bye: {
        '1': 'Iväg med dig. Klä dig varmt, det är fuktigt vid floden.'
      }
    },
    sbMasterAether: {
      plains: { '1': 'Du! Jag såg dig ute på slätterna! Den chimären kom undan mig den dagen. Jag jagar den fortfarande.' },
      hello: {
        '1': 'Välkommen, välkommen! Du kommer lagom till demonstrationen. Håll för öronen, tack.',
        '2': 'Professor Quint Kugghjul. Floden driver mina hjul gratis. Var annars skulle jag undervisa?'
      },
      again: {
        '1': 'Ah, min favoritelev! Dagens demonstration blir extra högljudd.'
      },
      train: {
        '1': 'Titta på tavlan. Glöm nu tavlan och titta på maskinen.'
      },
      class: {
        '1': 'Vi bygger oss ur knipor. En pistol, ett kanontorn och en hettamätare som håller dig ärlig.',
        '2': 'Teknik för siktet, Intelligens för de smarta bitarna. Helst båda.',
        say: 'Vad gör en Etertekniker egentligen?'
      },
      ready: {
        strong: {
          '1': 'Fantastiskt! Du kunde hålla mina föreläsningar. Gör det inte, bara. Ta resten.'
        },
        able: {
          '1': 'En stadig hand! Du är redo för nästa maskin.'
        },
        weak: {
          '1': 'Inte än. Ditt sikte vandrar. Mer Teknik, sen pratar vi.'
        }
      },
      eyebrows: {
        '1': 'En demonstration gick lite för bra. De växer ut igen. Det gör de alltid.',
        say: 'Vad hände med dina ögonbryn?'
      },
      trainBack: {
        '1': 'Utmärkt. Gå och släpp ut hettan nu. Helst utomhus.'
      },
      bye: {
        '1': 'Lektionen är slut! Akta trappan.'
      }
    },
    sbMasterChrono: {
      hello: {
        '1': 'Min gamla elev, Timmarnas väktare, skrev att du skulle komma. Just den här minuten, faktiskt.',
        '2': 'Klockvaktare Selwyn. Jag sköter broklockan. En så livlig stad har inte råd att vara sen.'
      },
      again: {
        '1': 'Sju minuter över. En bra tid att börja.'
      },
      train: {
        '1': 'Räkna med mig. Ett, två, och håll. Tiden töjer sig, om du håller den rätt.'
      },
      class: {
        '1': 'Vi städar i tiden. Saktar ner en fiende, skyndar på en vän, ångrar ett och annat misstag.',
        '2': 'Intelligens för att förstå den. Teknik för att röra den utan att ha sönder något.',
        say: 'Vad är en Kronovävare?'
      },
      ready: {
        strong: {
          '1': 'Utmärkt tajming. Ta resten av mina lektioner när det passar dig.'
        },
        able: {
          '1': 'Du är redo. Nästa lektion börjar, åh, nu.'
        },
        weak: {
          '1': 'Inte än. Du ligger alltid ett slag efter. Mer Intelligens, och mer Teknik.'
        }
      },
      keeper: {
        '1': 'Jag undervisade honom för länge sen. En briljant elev. Alltid för tidig eller sen, aldrig i tid.',
        say: 'Hur känner du Timmarnas väktare?'
      },
      trainBack: {
        '1': 'Öva varje dag. Samma tid varje dag, om jag får be.'
      },
      bye: {
        '1': 'Iväg med dig. Kom inte för sent.'
      }
    },
    sbMasterBlood: {
      hello: {
        '1': 'Doktor Sangrel skrev till mig om dig. Han säger att du inte svimmade. Högt beröm, från honom.',
        '2': 'Vesper Karmosinblad. Varje ört i världen flyter förbi den här bron. Jag är bortskämd här.'
      },
      again: {
        '1': 'Välkommen tillbaka. Du ser pigg ut i dag. Det märker jag alltid.'
      },
      train: {
        '1': 'Andas in. Känner du din kraft? Spendera lite av den nu. Klokt.'
      },
      class: {
        '1': 'Vi spenderar vår egen livskraft för makt, och tar sen tillbaka den från våra fiender.',
        '2': 'Uthållighet är din börs. Intelligens avgör hur väl du spenderar den.',
        say: 'Vad är en Blodalkemist, egentligen?'
      },
      ready: {
        strong: {
          '1': 'Vilken livskraft! Du är redo för nästan allt jag kan.'
        },
        able: {
          '1': 'Din essens är stark. Vidare till nästa lektion.'
        },
        weak: {
          '1': 'Inte än. Du skulle tröttna efter en besvärjelse. Bygg upp din Uthållighet först.'
        }
      },
      herbs: {
        '1': 'Mest drycker. Lite essens, mycket mynta. Mynta gör allt bättre.',
        '2': 'Hittar du sällsynta växter där ute, kom förbi med dem. Jag tittar gärna.',
        say: 'Vad är alla de här örterna till för?'
      },
      trainBack: {
        '1': 'Vila efter träningen. Essensen kommer tillbaka, men den gillar en tupplur.'
      },
      bye: {
        '1': 'Ta hand om dig. Drick vatten. Ät något grönt.'
      }
    },
    smalltalkSilverbridge: {
      barges: {
        '1': 'Tre pråmar in från kusten i morse.',
        '2': 'Saltfisk igen?',
        '3': 'Siden, för en gångs skull. Lukta på fingrarna efteråt, bara.'
      },
      lesson: {
        '1': 'Hur gick lektionen?',
        '2': 'Jag tände eld på ärmen. Mästaren säger att det är framsteg.'
      },
      masters: {
        '1': 'Varje mästare i landet undervisar på en enda gata.',
        '2': 'Och var och en säger att just deras klass är bäst.',
        '3': 'Alla har rätt, och det är det irriterande.'
      },
      bridge: {
        '1': 'Det sägs att bron är äldre än staden.',
        '2': 'Den knarrar onekligen så.'
      },
      fish: {
        '1': 'Fått något?',
        '2': 'En stövel.',
        '3': 'Tja, det är ett halvt par.'
      },
      newMaster: {
        '1': 'Det finns en ny mästare på norra gatan. Pratar mycket om tid.',
        '2': 'Sen till varje lektion, slår jag vad om.'
      },
      siege: {
        '1': 'Nyheterna från Oakhaven är dåliga. Banditer vid murarna.',
        '2': 'Då kommer pråmarna hit i stället. Stackars människor.'
      }
    },
    sbAlchemist: {
      hello: {
        '1': 'Oj! Akta burkarna. Den där bits. Nåja, den nafsar.',
        '2': 'Odile Ormbunksvissla, alkemist. Ge mig örter, så tappar jag upp lite mod på flaska åt dig.'
      },
      again: {
        '1': 'Du är tillbaka! Har du med dig något grönt?'
      },
      brew: {
        '1': 'Får jag se din påse. Åh, härligt. Välj vad du vill ha, så sätter jag på kitteln.'
      },
      who: {
        '1': 'Jag satte eld på mammas trädgård med en tusensköna. Ingen kunde förklara det, så jag fick lära mig.'
      },
      herbs: {
        '1': 'Ute i det vilda, överallt där du slåss. Gå bara över en växt, så är den din.',
        '2': 'De sällsynta är kräsna. Månklockor slår ut i Viskande skogen; skuggtagg vill ha de mörka platserna.',
        say: 'Var hittar jag örter?'
      },
      elixirs: {
        '1': 'Vart och ett gör dig starkare i en strid i 5 hela minuter. Hårdare slag, tåligare hud, snabbare fötter.',
        '2': 'De ligger i din tredje flaska. Tryck på den lilla pilen för att byta vilket du dricker.',
        say: 'Vad gör elixiren?'
      },
      brewBack: {
        '1': 'Försiktigt med de där, de är fortfarande varma. Kom tillbaka när påsen är full!'
      },
      bye: {
        '1': 'Hej då! Ser du en lila blomma, plocka två. En till mig.'
      }
    },
    sbGambler: {
      hello: {
        '1': 'Stig fram, stig fram! Tolv kort, ett timglas och en pung som kan dubblas!',
        '2': 'Madame Pell. Jag glömmer aldrig ett ansikte. Få se om du aldrig glömmer ett kort.'
      },
      again: {
        '1': 'Tillbaka för en runda till? Sanden har väntat på dig.'
      },
      play: {
        '1': 'Mynten på duken, ögonen på korten. Redo? Vänd glaset!'
      },
      rules: {
        '1': 'Vänd två kort. Ett par blir liggande uppvänt. Hitta alla par innan sanden runnit ut, så betalar jag dubbelt.',
        '2': 'Vinn igen så går glaset fortare. Vinn fem i rad så ger jag dig ett legendariskt pris.',
        say: 'Hur går det till?'
      },
      who: {
        '1': 'Jag rymde med en kringresande cirkus när jag var nio. Det visade sig vara en riktigt bra skola i matte.'
      },
      prize: {
        '1': 'En dvärg, en gång. Ingen har sett honom blinka sedan dess.',
        say: 'Har någon någonsin vunnit priset?'
      },
      playBack: {
        '1': 'Vinst eller förlust, det var ett bra spel. Kom tillbaka när ögonen har vilat.'
      },
      bye: {
        '1': 'Iväg med dig! Kom ihåg var du sätter fötterna.'
      }
    },
    sunfordGambler: {
      hello: {
        '1': 'Psst. Har du något skräp i väskan? Gamla stövlar, böjda svärd? Jag spelar med dig om det.',
        '2': 'Dob Kullerbytta. Jag spelar mest för skojs skull. Och för stövlar.'
      },
      again: {
        '1': 'Du igen! Har du mer av det där underbara skräpet?'
      },
      play: {
        '1': 'Avgiften på bordet. Lägg fram dina saker, högst pris tar poängen.'
      },
      rules: {
        '1': 'Vi lägger en sak var. Den dyraste vinner poängen. Två poäng vinner spelet.',
        '2': 'Det du lägger blir mitt, vinst eller förlust. Men vinn tre spel i rad, så har jag något speciellt.',
        say: 'Vilka är reglerna?'
      },
      who: {
        '1': 'Var gårdfarihandlare förr. Det visade sig att folk hellre spelar om sina saker än säljer dem.'
      },
      luck: {
        '1': 'Hela tiden! Men jag går alltid hem med ett par nya stövlar.',
        say: 'Förlorar du någonsin?'
      },
      playBack: {
        '1': 'Bra spelat! Dina grejer kommer att se fina ut på min hylla.'
      },
      bye: {
        '1': 'Ta med mer skräp! Skräp är det bästa jag vet.'
      }
    },
    sunfordCups: {
      hello: {
        1: 'Stig fram! Tre bägare, en ädelsten, och din första runda bjuder jag på!',
        2: 'Nell Nimblefingers. Ingen har lurat mina händer än. Vill du pröva?'
      },
      again: {
        1: 'Tillbaka igen? Håll ögonen öppna!'
      },
      play: {
        1: 'Ögonen på stenen, vän. Blinka inte!'
      },
      rules: {
        1: 'Jag gömmer stenen under en bägare och blandar. Du pekar ut bägaren som gömmer den.',
        2: 'Varje vinst i rad betalar mer. Tre vinster ger ett pris, fem en skatt. Dagens första runda är gratis.',
        say: 'Hur funkar det?'
      },
      who: {
        1: 'Jag kunde blanda innan jag kunde gå. Mamma säger att det förklarar mycket.'
      },
      luck: {
        1: 'Ibland! Då stönar jag högt och publiken tycker synd om mig.',
        say: 'Förlorar du nån gång?'
      },
      playBack: {
        1: 'Fin runda! Kom tillbaka i morgon, den första är alltid gratis.'
      },
      bye: {
        1: 'Vi ses! Håll ögonen öppna där ute.'
      }
    },
    oakGambler: {
      hello: {
        '1': 'En nykomling. Sätt dig, jag bits inte. Det gör mina priser, lite grann.',
        '2': 'De kallar mig Silkeslena Ren. Jag samlar fina saker, ett spel i taget.'
      },
      again: {
        '1': 'Ah, min favoritmotståndare. Ska vi?'
      },
      play: {
        '1': 'Avgiften, tack. Lägg sedan fram något som är värt min tid.'
      },
      rules: {
        '1': 'En sak var, högst tre gånger. Den finaste saken tar poängen. Två poäng tar spelet.',
        '2': 'Dina saker stannar hos mig hur det än går. Vinn tre spel i rad, så går du härifrån med en riktig skatt.',
        say: 'Hur spelar vi?'
      },
      who: {
        '1': 'En handlare i sällsynta ting. Jag hittar dem, jag behåller dem, och då och då förlorar jag ett.'
      },
      collection: {
        '1': 'Jag sorterar efter glans. De blankaste hamnar på översta hyllan, bredvid mina tekoppar.',
        say: 'Vad gör du med allt?'
      },
      playBack: {
        '1': 'Förtjusande. Kom gärna tillbaka när väskan är tyngre.'
      },
      bye: {
        '1': 'Akta pungen där ute. Alla spelar inte ärligt.'
      }
    },
    sbCollector: {
      hello: {
        '1': 'Stäng dörren, det drar. Malarna är ute efter mina gobelänger.',
        '2': 'Alder Vane. Vissa kallar mig Samlaren. Jag köper sällsynta saker och säljer dem till folk jag gillar.'
      },
      open: {
        '1': 'Där är du ju! Kom in, kom in. Jag har dammat av något speciellt åt dig.'
      },
      again: {
        '1': 'Du igen. Du har visst fortfarande inte gjort mig den där tjänsten.'
      },
      trade: {
        '1': 'Skåpen är öppna. Bara det bästa, och jag minns varje pris.'
      },
      favor: {
        '1': 'Inte till främlingar. Men gör mig en tjänst, så blir vi vänner.',
        '2': 'Trädväsen i Viskande skogen vaktar månklockorna jag behöver. Besegra fyra av dem och ge mig två månklockor.',
        say: 'Säljer du något?'
      },
      waiting: {
        '1': 'Fyra trädväsen, två månklockor. Månklockorna plockar tyvärr inte sig själva.',
        say: 'Angående den där tjänsten...'
      },
      favorDone: {
        '1': 'Åh, de doftar fortfarande skog! Underbart.',
        '2': 'Lovat är lovat. Mina skåp står öppna för dig, när du vill.',
        say: 'Här är dina månklockor.'
      },
      who: {
        '1': 'Jag har samlat sedan jag var sex. Först var det knappar. Nu är det svärd som surrar.'
      },
      shopBack: {
        '1': 'Var rädd om den. Den är äldre än oss båda.'
      },
      bye: {
        '1': 'Stäng dörren efter dig. Försiktigt, vaserna skramlar.'
      }
    },
    sbFence: {
      hello: {
        '1': 'Du stirrar. Köp något eller sluta stå i ljuset för mig.',
        '2': 'Mirela Thorne. Jag hittar saker som folk tappar bort. Sedan hittar jag nya ägare åt dem.'
      },
      open: {
        '1': 'Ah, min favorithjälte. Jag har sparat det fina under tyget åt dig.'
      },
      again: {
        '1': 'Tillbaka? Kom ihåg vad jag bad om. Sedan kan vi göra affärer.'
      },
      trade: {
        '1': 'Rustningar från alla håll. Fråga inte varifrån. Allt är rent nu, jag lovar.'
      },
      favor: {
        '1': 'Bra rustningar. För vänner. Och vänner gör varandra tjänster.',
        '2': 'Banditer i Oakhavens utkanter rånar hela tiden mina leveranser. Besegra femton och fråga sedan krimskramsgrabben vem som skickar dem.',
        say: 'Vad finns under tyget?'
      },
      waiting: {
        '1': 'Femton banditer, sedan ett snack med krimskramsgrabben. Iväg med dig.',
        say: 'Angående de där banditerna...'
      },
      favorDone: {
        '1': 'Så det var skvallerbyttan hela tiden. Ha! Jag står i skuld till dig.',
        '2': 'Lyft på tyget när du vill. Vänner får välja först.',
        say: 'Banditerna är besegrade, och jag vet vem som skickade dem.'
      },
      who: {
        '1': 'Jag växte upp på de här trapporna vid floden. Allt som flyter förbi hamnar hos mig förr eller senare.'
      },
      shopBack: {
        '1': 'Bär den med stil. Och om någon frågar köpte du den i Ironhold.'
      },
      bye: {
        '1': 'Akta din börs. Alla här är inte lika ärliga som jag.'
      }
    },
    sbMasterWindrunner: {
      hello: {
        '1': 'Åh, hej! Förlåt, kan inte stanna. Jag väntar på att vinden ska vända. Vilken minut som helst.',
        '2': 'Sefa Vindvinge. Jag skjuter pilar och jagar vinden. Vinden brukar vinna.'
      },
      open: {
        '1': 'Där är min löpare! Redo? Klart du är. Kom igen, kom igen!'
      },
      again: {
        '1': 'Hej igen! Jag är fortfarande här. Nåja, nästan. Mina fötter vandrar hela tiden iväg.'
      },
      train: {
        '1': 'Känner du vinden mot kinden? Sikta lite till vänster om där du tror. Släpp nu!'
      },
      favor: {
        '1': 'Bara till dem som hänger med. Hänger du med? Det ska vi ta reda på.',
        '2': 'Besegra åtta banditbågskyttar i Oakhavens utkanter, och ge mig sedan två snabbräkor.',
        say: 'Lär du ut bågskytte?'
      },
      waiting: {
        '1': 'Åtta banditbågskyttar, två snabbräkor. Iväg nu! Jag är kvar här. Studsande.',
        say: 'Om ditt prov...'
      },
      favorDone: {
        '1': 'Ha! Du hängde faktiskt med! Ingen hänger med!',
        '2': 'Okej, nu är du min elev. En regel: ingen får sitta ner på mina lektioner.',
        say: 'Bågskyttarna är besegrade, och här är dina snabbräkor.'
      },
      class: {
        '1': 'Skjut, spring, skjut igen. Fångar de dig stod du still för länge.',
        '2': 'Smidighet för snabba fötter och en snabb båge. Teknik, så att varje pil träffar.',
        say: 'Vad gör en Vindlöpare?'
      },
      ready: {
        strong: {
          '1': 'Nu är du snabb som vinden. Nåja, nästan. Ta vilken lektion du vill!'
        },
        able: {
          '1': 'Lätta fötter! Du är redo för nästa. Spring, spring!'
        },
        weak: {
          '1': 'Inte än. Du springer som om du bar på en soffa. Mer Smidighet, tack.'
        }
      },
      who: {
        '1': 'Jag bor uppe i den gamla väderkvarnen vid floden. Stadens bästa utsikt över vinden.',
        '2': 'Tvåhundra trappsteg upp till toppen. Perfekt träning. Jag har räknat vartenda ett.'
      },
      trainBack: {
        '1': 'Bra! Spring hem nu. Gå inte. Att springa räknas som träning.'
      },
      bye: {
        '1': 'Vi ses! Akta dig för låga grenar. Det gör aldrig jag.'
      }
    },
    sbMasterFrostwarden: {
      hello: {
        '1': 'Hm. Du har gått förbi mig tre gånger. Vilse, eller nyfiken?',
        '2': 'Halvard Rimhjärta. Jag kom söderut från snön. Det är varmt här. För varmt.'
      },
      open: {
        '1': 'Elev. Bra. Isen är redo, och det är jag också.'
      },
      again: {
        '1': 'Du igen. Bra. Jag pratar inte mycket. Stanna ändå.'
      },
      train: {
        '1': 'Andas ut långsamt. Ser du dimman? Lägg den i klingan nu.'
      },
      favor: {
        '1': 'Ja. Jag lär bara ut det till dem som håller huvudet kallt på en het plats.',
        '2': 'Släck sju eldelementarer i Askklipporna. Ge mig sedan två kvistar frostmynta.',
        say: 'Är det där svärdet gjort av is?'
      },
      waiting: {
        '1': 'Sju eldelementarer. Två kvistar frostmynta. Ta den tid du behöver. Inte för mycket tid.',
        say: 'Om ditt prov...'
      },
      favorDone: {
        '1': 'Hm. Inte ens svedd. Bra.',
        '2': 'Du höll huvudet kallt. Det var första lektionen. Resten lär jag dig.',
        say: 'Eldelementarerna är släckta. Här är din frostmynta.'
      },
      class: {
        '1': 'En riddare av kylan. Kyl ner dem, frys dem och krossa sedan isen.',
        '2': 'Styrka för klingan. Intelligens för frosten. Du behöver båda.',
        say: 'Vad är en Frostväktare?'
      },
      ready: {
        strong: {
          '1': 'Nu är du kall som norden. Ta vilken lektion du vill.'
        },
        able: {
          '1': 'Bra. Stadigt. Nästa lektion är din.'
        },
        weak: {
          '1': 'Inte än. Din frost smälter för fort. Mer Intelligens, och mer Styrka.'
        }
      },
      who: {
        '1': 'Jag vaktade ett bergspass i norr. Sedan ville jag se en flod som inte fryser.'
      },
      trainBack: {
        '1': 'Bra. Vila nu. Isen har ingen brådska. Det ska inte du heller ha.'
      },
      bye: {
        '1': 'Gå i frid. Håll dig kall.'
      }
    },
    sbMasterLightbringer: {
      hello: {
        '1': 'Mm-hm-hmm... Åh! Förlåt, kära du, jag nynnade. Nynnade jag på dig? Det gör jag ibland.',
        '2': 'Syster Auriel Gryningssjö. Jag håller den lilla lampan vid brons ände tänd.'
      },
      open: {
        '1': 'Där är min ljusa vän! Kom och stå i ljuset en stund. Det har du förtjänat.'
      },
      again: {
        '1': 'Hej igen! Fortfarande här, nynnar fortfarande. Lampan tycker om sällskapet.'
      },
      train: {
        '1': 'Öppna händer, hakan upp. Tänk på den finaste morgon du haft. Så. Känner du det?'
      },
      favor: {
        '1': 'Alla har ett litet ljus inombords. Jag lär folk att släppa ut det, när de är redo.',
        '2': 'Besegra sju kultister i Askklipporna, och ge mig sedan tre solblad till min lampa.',
        say: 'Är den där lampan magisk?'
      },
      waiting: {
        '1': 'Sju kultister, tre solblad. Besegra dem varsamt. Alla förtjänar en andra chans.',
        say: 'Om ditt prov...'
      },
      favorDone: {
        '1': 'Åh, titta på dem! Lampan kommer att lysa gyllene i en månad.',
        '2': 'Och det kommer du också, kära du. Jag lär gärna ut till dig.',
        say: 'Kultisterna är besegrade. Här är dina solblad.'
      },
      class: {
        '1': 'Vi bär gryningen. Ljus att slåss med, ljus att läka med, ljus att gömma sig bakom.',
        '2': 'Intelligens gör ljuset starkt. Karisma gör det varmt. Du vill ha båda.',
        say: 'Vad gör en Ljusbringare?'
      },
      ready: {
        strong: {
          '1': 'Du lyser som en soluppgång, kära du. Ta vilken lektion du vill.'
        },
        able: {
          '1': 'Du glöder fint! Du är redo för nästa.'
        },
        weak: {
          '1': 'Inte än, kära du. Ditt ljus är lite svagt. Mer Karisma, så glöder du.'
        }
      },
      who: {
        '1': 'Jag sjöng i ett stort tempel en gång. Men min lampa här ute leder båtarna hem. Det är bättre.'
      },
      trainBack: {
        '1': 'Underbart. Gå nu och lys upp någons dag. Syster säger så.'
      },
      bye: {
        '1': 'Iväg med dig, kära du. Och le mot de mörka hörnen. Det hatar de.'
      }
    },
    sbMasterBeastcaller: {
      'sold': { '1': "Du. För din skull satt jag en vecka i Syndikatets vagn.", '2': "Vill du ha mina lektioner? Förtjäna dem först. Jag litar inte på dig." },
      hello: {
        '1': 'Se upp var du sätter fötterna. Det där är Björnbär. Hon var här först.',
        '2': 'Rowan Tistelfot. Jag gillar djur. Människor har jag inte bestämt mig om än.'
      },
      open: {
        '1': 'Jaså, det är du. Björnbär har väntat. Jag också. Lite.'
      },
      again: {
        '1': 'Du igen. Björnbär gillar dig. Jag funderar fortfarande.'
      },
      train: {
        '1': 'Huka dig. Långsammare. Sträck fram handen och låt dem komma till dig. Bra.'
      },
      favor: {
        '1': 'Prata? Jag lyssnar. Det är knepet som de flesta aldrig lär sig.',
        '2': 'Jättespindlar spinner igen djurstigarna i Viskande skogen. Rensa bort åtta.',
        '3': 'Ge mig sedan två månklockor till min lya. Björnbär sover bättre nära dem.',
        say: 'Kan du prata med djur?'
      },
      waiting: {
        '1': 'Åtta spindlar, två månklockor. Djuren väntar. Det gör Björnbär också.',
        say: 'Om ditt prov...'
      },
      favorDone: {
        '1': 'Hm. Rådjuren kom ner till floden i morse. Tänkte att det kunde vara du.',
        '2': 'Okej. Jag lär dig. Gör ingen stor sak av det. Björnbär, sluta vifta.',
        say: 'Stigarna är fria, och här är dina månklockor.'
      },
      class: {
        '1': 'Du kallar på det vilda, och det vilda kommer. Vargar, en hök, en björn. Vänner, inte husdjur.',
        '2': 'Karisma, så att de vill komma. Uthållighet, så att du hänger med dem.',
        say: 'Vad är en Djurkallare?'
      },
      ready: {
        strong: {
          '1': 'Hela flocken litar på dig nu. Ta vad du vill.'
        },
        able: {
          '1': 'Vargarna gillar dig. Du är redo för nästa.'
        },
        weak: {
          '1': 'Inte än. De litar inte på dig. Mer Karisma, och mycket mer tålamod.'
        }
      },
      who: {
        '1': 'Hittade Björnbär i en fälla för många år sedan. Tre ben, massor av attityd. Vi har hört ihop sedan dess.',
        '2': 'Jag sover på höskullen i stallet. Hästar snarkar mindre än människor.'
      },
      trainBack: {
        '1': 'Bra. Iväg med dig då. Och hälsa på kråkorna. De minns.'
      },
      bye: {
        '1': 'Iväg med dig. Björnbär säger hej då.'
      }
    },
    sbMasterElementalist: {
      hello: {
        '1': 'Hej! En sekund, jag jonglerar. Eld, frost, gnista, sten och... fångade dem! Hej!',
        '2': 'Magistra Iris Fyrvindar. Jag lär ut alla fyra elementen. Att blanda dem är det roliga.'
      },
      again: {
        '1': 'Tillbaka igen! Bra, jag behövde någon som tittar. Titta här. Tadaa!'
      },
      train: {
        '1': 'Välj två klot. Vilka två som helst. Låt dem stöta ihop nu. Försiktigt! Ser du? En reaktion!'
      },
      class: {
        '1': 'Vi blandar! Frost och sedan eld, det smälter. Eld och sedan blixt, pang. Varje par gör något.',
        '2': 'Intelligens för varje trollformel. Teknik, för de bästa kräver snabba händer.',
        say: 'Vad gör en Elementmagiker?'
      },
      ready: {
        strong: {
          '1': 'Du blandar som en mästare nu! Ta vilken lektion du vill. Ta två!'
        },
        able: {
          '1': 'Åh, fin gnista! Du är redo för nästa.'
        },
        weak: {
          '1': 'Inte än! Dina element fräser ut hela tiden. Mer Intelligens, tack.'
        }
      },
      sleeve: {
        '1': 'Åh! Det gör den ju. Vänta lite... Så.',
        '2': 'Eld, sedan frost. Det var faktiskt en lektion. Varsågod!',
        say: 'Öh, din ärm brinner.'
      },
      trainBack: {
        '1': 'Strålande! Öva utomhus nu, tack. Gardinerna är nya.'
      },
      bye: {
        '1': 'Hej då! Känner du röklukt är det nog jag. Oroa dig inte!'
      }
    },
    sbMasterSoulwarden: {
      hello: {
        '1': 'Sch, det är ingen fara, de är snälla. Åh, inte du. Jag pratade med irrblossen.',
        '2': 'Väktare Odalys Lyktljus. Jag hjälper vilsna andar att hitta hem.'
      },
      again: {
        '1': 'Hej igen. Irrblossen minns dig. Den där vinkar.'
      },
      train: {
        '1': 'Håll lyktan lågt och tala mjukt. Vilsna saker kommer till en snäll röst.'
      },
      class: {
        '1': 'När en fiende besegras går dess ande lite vilse. Vi hjälper den, och den hjälper oss tillbaka.',
        '2': 'Intelligens för att leda ljuset. Karisma, så att andarna vill stanna en stund.',
        say: 'Vad gör en Själaväktare?'
      },
      ready: {
        strong: {
          '1': 'Till och med de blygaste andarna kommer till dig nu. Ta vilken lektion du vill.'
        },
        able: {
          '1': 'Irrblossen litar på dig. Du är redo för nästa lektion.'
        },
        weak: {
          '1': 'Inte än. De är fortfarande blyga för dig. Mer Intelligens, och lite Karisma.'
        }
      },
      wisps: {
        '1': 'Typ! De är andar som har vandrat iväg. Den här heter Fnatte. Han gillar den varma sidan.',
        '2': 'Ingen ande är någonsin elak, vet du. Bara vilsen. De går hem när de är redo.',
        say: 'Lever de små ljusen i din lykta?'
      },
      trainBack: {
        '1': 'Bra gjort. Släpp dem varsamt nu. De har haft en lång dag.'
      },
      bye: {
        '1': 'Ta hand om dig. Och ser du ett litet vilset ljus, säg hej.'
      }
    },
    sbMasterIronmonk: {
      hello: {
        '1': 'Sitt. Andas. Nej, du andas som om du var sen till något. Igen.',
        '2': 'Mäster Oru Stillvatten. Jag lär ut den öppna handen. Järnnävar, lugnt hjärta.'
      },
      again: {
        '1': 'Ah. Eleven återvänder. Det gör floden också. Varje dag.'
      },
      train: {
        '1': 'Fötter som rötter, händer som regn. Slå. Igen. Det hundrade slaget räknas.'
      },
      class: {
        '1': 'Ingen klinga. Händer, fötter, andning. Varje slag bygger nästa, tills det stora kommer.',
        '2': 'Smidighet för snabba händer. Uthållighet för att hålla dig lugn när andra tappar andan.',
        say: 'Vad är en Järnmunk?'
      },
      ready: {
        strong: {
          '1': 'Eleven blir läraren. Berätta inte för någon. Ta vilken lektion du vill.'
        },
        able: {
          '1': 'Bra. Koppen fylls. Ta nästa lektion.'
        },
        weak: {
          '1': 'Inte än. Ett träd med korta rötter faller i vinden. Mer Uthållighet.'
        }
      },
      noodles: {
        '1': 'Ja. Buljongen har sjudit i två dagar. Andas inte på den, tack.',
        '2': 'En god skål lär ut tålamod. En fantastisk skål lär ut allt annat.',
        say: 'Är det där en skål nudlar?'
      },
      trainBack: {
        '1': 'Bra. Ät något varmt nu. Styrka kommer ur skålen.'
      },
      bye: {
        '1': 'Gå i frid. Gå mjukt. Sparka hårt.'
      }
    },
    sbMasterBard: {
      hello: {
        '1': 'Välkommen, välkommen! Kom in ur snö och is, här vid elden är det varmt på alla vis! Oj då, det rimmade. Det händer.',
        '2': 'Lark Glädjeväder. Jag spelar vid elden och lär ut luta till alla som vill lyssna.'
      },
      again: {
        '1': 'Min favoritlyssnare! Ta fram en pall. Akta katten, hon är kritikern.'
      },
      train: {
        '1': 'Knäpp med mig. Ett, två och tre... Titta inte på fingrarna. Känn det!'
      },
      class: {
        '1': 'Sånger som gör ditt lag modigare, melodier som söver det andra laget.',
        '2': 'Karisma för att vinna publiken. Teknik, så att fingrarna hänger med hjärtat.',
        say: 'Vad gör en Bard?'
      },
      ready: {
        strong: {
          '1': 'Du skulle fylla vilken krog som helst nu! Ta varenda sång jag har.'
        },
        able: {
          '1': 'Härlig melodi! Du är redo för nästa vers.'
        },
        weak: {
          '1': 'Inte än. Publiken gäspar fortfarande. Mer Karisma, min vän.'
        }
      },
      story: {
        '1': 'En gång gick en riddare över just den här bron med inget annat än ett svärd och en sång...',
        '2': 'Vänta, den är bättre med musik. La-la-la, riddaren gick... Var var jag?',
        '3': 'Äsch, strunt samma. Fin sång i alla fall, eller hur?',
        say: 'Berättar du en historia för mig?'
      },
      trainBack: {
        '1': 'Bravo! Öva varje dag. Även när det låter hemskt. Speciellt då.'
      },
      bye: {
        '1': 'Ha det gott och ha det bra, kom tillbaka en annan dag! Hoppsan. Rimmade igen. Hej då!'
      }
    }
  },
  invasion: {
    pylonsDown: 'Den sista pylonen faller och dess skatt väller ut!',
    reborn: {
      tusker: 'Tusker Återfödd',
      emberLord: 'Den helvetiska Glödfursten',
      frostJarl: 'Den återfödde Frostjarlen',
      voidDragon: 'Den återfödda Tomhetsdraken'
    }
  },
  enemy: {
    sphinx: "Sfinxen",
    leviathan: "Leviatan",
    hydra: "Hydran",
    elderDragon: "Urdraken",
    trainingDummy: 'Övningsdocka',
    goblin: 'Goblin',
    goblinOverseer: 'Goblinuppsyningsman',
    gnomeOverseer: 'Goblinuppsyningsman',
    goblinSlinger: 'Goblinslungare',
    goblinShaman: "Goblinshaman",
    grassShaman: "Goblinshaman",
    bombGoblin: "Bombgoblin",
    shieldBrute: "Sköldbrutus",
    boreMole: "Borrmullvad",
    cragMole: "Klippmullvad",
    strayRat: "Strövråtta",
    denBear: "Björnmor",
    bearCub: "Björnunge",
    mimic: "Mimic",
    bandit: 'Bandit',
    banditArcher: 'Banditbågskytt',
    banditRaider: 'Banditplundrare',
    wolf: 'Varg',
    wolfSire: 'Varg',
    wolfPup: "Vargvalp",
    banditChief: 'Bandithövding',
    gnome: 'Gnom',
    shamanGnome: 'Gnom',
    goblinKing: 'Goblinkungen',
    treant: 'Trädväsen',
    spider: 'Jättespindel',
    broodSpider: 'Spindelunge',
    outlawCaptain: 'De fredlösas kapten',
    elderTreant: 'Uråldrigt trädväsen',
    groveShaman: 'Lundshaman',
    warlord: 'Krigsherren Krag',
    fireElemental: 'Eldelementar',
    ironGolem: 'Järngolem',
    cultist: 'Kultist',
    emberLord: 'Glödfursten',
    ironColossus: 'Järnkolossen',
    frostGiant: 'Frostjätte',
    naga: 'Naga',
    skeleton: 'Skelett',
    necromancer: 'Nekromantiker',
    chimera: "Chimären",
    chimeraTail: "Ormsvansen",
    centaurWarchief: "Kentaurhövdingen",
    cyclops: "Cyklopen",
    frostJarl: 'Frostjarlen',
    nagaOracle: 'Det dränkta oraklet',
    voidStalker: 'Tomhetssmygare',
    wyvern: 'Wyvern',
    highDemon: 'Högdemon',
    voidWarden: 'Tomhetsväktaren',
    voidDragon: 'Tomhetsdraken',
    doomKnight: 'Domedagsriddare',
    imp: 'Smådjävul',
    archDemon: 'Ärkedemonen',
    voidling: 'Tomhetsyngel',
    voidLord: 'Tomhetsfursten',
    demonPylon: 'Demonpylon',
    orderGuard: 'Ordens inkvisitor',
    syndicateBlade: 'Syndikatklinga',
    goblinWarchief: 'Goblinkrigshövding',
    thornfather: 'Törnfadern',
    broodMother: 'Yngelmodern',
    broodling: 'Spindelunge',
    banditBaron: 'Rövarbaronen',
    cinderGolem: 'Glödgolem',
    frostHowler: 'Frostylaren',
    tideSerpent: 'Tidvattensormen',
    riftKnight: 'Riftriddare',
    wyvernMatriarch: 'Wyvernmatriark',
    tusker: 'Tusker, krigsgalten',
    tuskerCameo: 'Tusker',
    goblinTyrant: 'Goblintyrann',
    voidDrake: 'Tomhetslindorm',
    pitLord: 'Avgrundsfurste',
    frostThane: 'Frosthövding',
    hellhound: 'Helveteshund',
    frostHellhound: 'Frosthelveteshund',
    gargoyle: 'Gargoyle',
    harpy: 'Harpya',
    corruptedTreant: 'Fördärvad träent',
    centaurRaider: 'Kentaurplundrare',
    cyclopsBrute: 'Kyklopbjässe',
    demonMiner: 'Demongruvarbetare',
    sphinxAcolyte: 'Sfinxens akolyt',
    seaDemon: 'Havsdemon',
    drakeHatchling: 'Drakunge',
    hydraSpawn: 'Hydraavkomma'
  },
  results: {
    'bossesMore': "{n} till på sidostigarna",
    retryBoss: "Försök med bossen igen",
    trainer: 'Besök en lärare',
    spend: 'Använd poäng ({n})',
    careful: 'Försiktig seger ×{mult}',
    victory: 'Seger!',
    defeat: 'Besegrad',
    retreat: 'Reträtt',
    details: "Detaljer",
    next: 'Nästa: {place}',
    nextTown: 'Nästa: {place}, där lärare och butiker väntar',
    waves: 'Överlevda vågor: {n}',
    levelUp: 'Nivå {n}!',
    points: '+{n} attributpoäng',
    xp: 'Erfarenhet',
    gold: 'Guld',
    lost: 'Tappat',
    kills: 'Besegrade',
    chests: 'Kistor',
    bosses: 'Bossar',
    mastery: 'Områdesbemästring',
    masteryPct: '{n} %',
    newBest: 'Nytt rekord!',
    time: 'Tid',
    unlocked: 'Nytt på kartan: {places}',
    equipped: 'Utrustad',
    better: 'Bättre än det du bär',
    inspect: 'Granska',
    retry: 'Försök igen',
    tip: 'Du behåller erfarenheten och bytet. Fördela dina poäng, besök en läromästare och kom tillbaka starkare.'
  },
  pause: {
    title: 'Pausat',
    resume: 'Fortsätt',
    controls: 'Kontroller',
    retreat: 'Retirera till kartan',
    retreatNote: 'Du behåller allt du har tjänat hittills, men området är inte rensat.'
  },
  ending: {
    more: 'Ärkedemonen har fallit, men riket är ännu inte säkert. Ett stort hot återstår för världen, och det väntar inne i Tomhetsrevan.',
    order: {
      title: 'Järnfreden',
      text: 'Järnordens baner vajar över Fasans fästning. Vägarna är trygga, lagarna många, och ditt namn är inhugget ovanför porten.'
    },
    syndicate: {
      title: 'Askaffären',
      text: 'Syndikatet styr från fästningens skuggor. Inget i riket är förbjudet längre. Det är bara dyrt.'
    },
    circle: {
      title: 'Eteråldern',
      text: 'Cirkeln lyser upp fästningen med infångad tomhetseld. Underverk väller ut genom portarna, och ingen frågar vad de kostar.'
    },
    free: {
      title: 'Inga kungar',
      text: 'Tronen ligger i bitar och fästningen står tom. För första gången på en tidsålder tillhör riket folket som bor i det.'
    },
    unbound: {
      title: 'Den obundna',
      text: 'Du tog tronen. Orden, Syndikatet och Cirkeln tågar mot dig tillsammans. Låt dem komma.'
    },
    note: {
      goblinPact: 'Goblinhandlare prutar fortfarande på Sunfords torg.',
      goblinSlain: 'Hålorna står tomma, och karavanerna går i tid.',
      goblinRansom: 'Goblinkungen är rik igen, och rövar igen.',
      oakhavenSaved: 'Oakhavens murar är högre nu, och marknaderna fullare.',
      oakhavenFallen: 'Ogräs växer på Oakhavens gator. Den svarta marknaden blomstrar.',
      coreOrder: 'Ironholds gruvor är tysta, och dvärgarna gräver igen.',
      coreCircle: 'Ironholds smedjor glöder blått, och dess gevär är rikets bästa.',
      coreSold: 'Någonstans surrar kärnan än. Golemarna går än.',
      oracleFreed: 'Lugna dagar ser fiskare oraklet långt ute på vattnet.',
      oracleSlain: 'Sjunkna templet är tyst. Ingen vet längre vad som kommer sedan.',
      dragonPact: 'En drake har sitt näste på fästningens tak, och lyder bara ett namn.',
      dragonSlain: 'En drakskalle hänger i Ordens stora sal.'
    }
  },
  options: {
    saves: {
      save: 'Spara',
      load: 'Ladda',
      newGame: 'Starta nytt spel',
      newGameWarn: 'Ditt nuvarande spel ersätts med ett nytt. Spara det i en plats först om du vill behålla det.',
      confirm: 'Säker? Tryck igen',
      slot: 'Plats {n}',
      empty: 'Tom',
      level: 'Nivå {n}',
      levelAt: '{level} · {place}',
      overwriteAsk: 'Skriv över',
      saved: 'Sparat!',
      loadWarn: 'Att ladda ersätter ditt nuvarande spel. Spara det i en plats först om du vill behålla det.',
      saveHint: 'Ditt spel sparar sig självt medan du spelar. Spara en kopia här för att komma tillbaka till den senare, till exempel för att testa ett annat bygge.',
      loadHint: 'Ladda en sparad kopia. Spelet startar om från den.'
    },
    gameplay: 'Spel',
    title: 'Inställningar',
    general: 'Allmänt',
    audio: 'Ljud',
    language: 'Språk',
    difficulty: 'Svårighetsgrad',
    soundEffects: 'Ljudeffekter',
    music: 'Musik',
    mute: 'Ljud av',
    musicTrack: 'Musikstil',
    musicTracks: {
      cozy: 'Lugn',
      trance: 'Äventyr'
    },
    haptics: 'Vibration',
    on: 'På',
    off: 'Av',
    close: 'Stäng',
    keyboard: {
      auto: 'Känn av tangentbordslayout',
      layout: 'Tangentbordslayout',
      detected: 'Hittad: {layout}',
      bindings: 'Tangenter',
      press: 'Tryck på en tangent… (Esc avbryter)',
      reset: 'Återställ tangenter'
    },
    actions: {
      up: 'Gå uppåt',
      down: 'Gå nedåt',
      left: 'Gå åt vänster',
      right: 'Gå åt höger',
      skill1: 'Färdighet 1',
      skill2: 'Färdighet 2',
      skill3: 'Färdighet 3',
      skill4: 'Färdighet 4',
      skill5: 'Färdighet 5',
      skill6: 'Färdighet 6',
      potion: 'Drick dryck',
      manaPotion: 'Drick manadryck',
      leave: 'Lämna ett vunnet område',
      interact: 'Prata',
      target: 'Nästa mål',
      map: 'Världskarta',
      character: 'Hjälte',
      inventory: 'Väska',
      skills: 'Färdigheter',
      roll: 'Rulla undan',
      elixir: 'Drick elixir',
      elixirNext: 'Nästa elixir',
      skill7: 'Färdighet 7',
      skill8: 'Färdighet 8'
    },
    difficulties: {
      easy: 'Lätt',
      medium: 'Medel',
      hard: 'Svår'
    },
    difficultyCoins: 'Mynt {pct}',
    difficultyHints: {
      easy: 'Fiender slår lösare och faller snabbare.',
      medium: 'Den tänkta utmaningen.',
      hard: 'Tåligare fiender som slår hårdare.'
    }
  },
  adsBlocked: {
    title: 'Kunde inte visa reklam',
    body: 'Vi försökte visa en video, men något i din webbläsare blockerar reklam.',
    allowPrefix: 'Tillåt reklam på',
    allowSuffix: '(eller pausa din annonsblockerare för det här spelet) och försök igen.',
    gotIt: 'Uppfattat'
  },
  forcedDark: {
    title: 'Stäng av mörkt läge för det här spelet',
    body: 'Din webbläsare eller ett tillägg färgar om den här sidan. Spelet har egna färger och fungerar inte med påtvingat mörkt läge.',
    waiting: 'Spelet fortsätter av sig självt så fort det är avstängt.',
    continueAnyway: 'Fortsätt på egen risk',
    hint: {
      darkReader: 'Dark Reader: klicka på ikonen och stäng av det för den här sidan.',
      extension: 'Öppna ditt tillägg för mörkt läge och stäng av det för den här sidan.',
      chromiumFlag: 'Öppna {flagUrl} och ställ «Auto Dark Mode for Web Contents» på Default, eller stäng av «mörkt tema för webbplatser» i webbläsarens temainställningar.',
      samsung: 'Samsung Internet: öppna menyn och stäng av mörkt läge, eller slå på Labs → «Use website dark theme».',
      forcedColors: 'Windows: stäng av kontrastteman under Inställningar → Hjälpmedel → Kontrastteman.',
      firefoxColors: 'Firefox: Inställningar → Färger → ställ «Åsidosätt färgerna som anges av sidan» på Aldrig.'
    }
  },
  privacy: {
    policy: 'Integritetspolicy',
    settings: 'Integritetsinställningar'
  },
  samsungFix: {
    title: 'Snabb färgkontroll',
    body: 'Vissa telefoner ändrar färgerna på webbsidor. Jämför de två kvadraterna nedan.',
    question: 'Ser båda kvadraterna likadana ut?',
    refSquare: 'Referenskvadrat',
    pageSquare: 'Sidans kvadrat',
    yes: 'Ja, de ser likadana ut',
    no: 'Nej, de ser olika ut',
    option: 'Korrigera färger (Samsungs mörka läge)',
    optionHint: 'Slå på om menyerna ser mörka ut eller texten är svår att läsa.',
    recheck: 'Kör färgkontrollen igen'
  },
  saveStatus: {
    restoredTitle: 'Molnsparning återställd',
    restoredBody: '+{n} bonusguld för återställningen',
    tap: 'tryck',
    pausedTitle: 'Molnsynk pausad',
    pausedBody: 'Spelar offline. Dina framsteg sparas här.',
    retry: 'Försök igen',
    dismiss: 'stäng'
  },
  loading: {
    tooLong: 'Tar laddningen för lång tid? Testa att stänga av annonsblockeraren och ladda om.'
  },
  license: {
    denied: 'Åtkomst nekad: köp en licens.'
  },
  leaderboard: {
    title: 'Topplista',
    rank: '#',
    player: 'Spelare',
    score: 'Erfarenhet',
    flair: 'Nivå',
    empty: 'Ingen finns på listan än. Bli först!',
    failed: 'Kunde inte nå topplistan.',
    loading: 'Laddar…',
    you: 'Du',
    yourRank: 'Du är #{n} av {total}',
    of: 'av {n} spelare',
    tabGlobal: 'Världen'
  },
  iap: {
    title: 'Fullversion',
    body: 'Du besegrade Goblinkungen och klarade den gratis demon. Lås upp fullversionen en gång för att fortsätta: nya länder, bossar och uppdrag. Ett köp, ingen prenumeration.',
    unlock: 'Lås upp fullversionen för {price}',
    unlockNoPrice: 'Lås upp fullversionen',
    noAds: 'Fullversionen tar också bort all reklam.',
    ignore: 'Tillbaka till demo med reklam',
    ignoreHint: 'För test: ignorerar din upplåsning tills du köper eller återställer igen.',
    ignoreAsk: 'Tillbaka till demon med reklam? Du kan låsa upp igen när som helst.',
    restore: 'Återställ köp',
    notNow: 'Inte nu',
    pending: 'Väntar på godkännande. Fullversionen låses upp så fort köpet godkänns.',
    failed: 'Köpet gick inte igenom. Försök igen.',
    restoreNone: 'Inget tidigare köp hittades för det här Apple-kontot.',
    thanks: 'Tack! Fullversionen är upplåst.',
    locked: 'Del av fullversionen',
    working: 'Kontaktar App Store ...'
  },
  wind: {
    title: 'Andra andningen',
    text: 'Du föll. Res dig med {n} % av din hälsa och avsluta striden?',
    once: 'En gång per besök.',
    free: 'Gratis',
    watch: 'Se en video',
    take: 'Res dig igen',
    decline: 'Nej tack',
    healthPotion: "Hälsodryck",
    manaPotion: "Manadryck"
  },
  purse: {
    offer: 'Tredubbla börsen: +{n}'
  },
  shelf: {
    title: 'Sällsynta varor',
    restock: 'Nya varor',
    tomorrow: 'Nya varor i morgon'
  },
  rested: {
    hud: '2× XP',
    banner: 'Välkommen tillbaka! Du är utvilad: {time} dubbel XP i dina nästa strider.',
    hm: '{h} h {m} min',
    m: '{m} min',
    h: '{h} h'
  },
  preset: {
    title: 'Uppsättningar',
    name: 'Uppsättning {n}',
    rename: 'Namn på uppsättning {n}',
    save: 'Spara',
    load: 'Använd',
    saved: '{name} sparad.',
    loaded: '{name} är vald.',
    skipped: 'Utelämnat: {list}'
  },
  respec: {
    title: 'Glöm din träning',
    note: 'Få tillbaka alla {n} attributpoäng du har använt och använd dem på nytt.',
    none: 'Du har inga poäng att få tillbaka ännu.',
    free: 'Glöm (gratis)',
    buy: 'Glöm ({n} guld)',
    confirm: 'Säker? Tryck igen',
    bench: 'De här färdigheterna går tillbaka på hyllan: {list}',
    done: 'Så där. Dina poäng är dina att använda igen.'
  },
  contract: {
    title: 'Uppdragstavla',
    lead: 'Varje fraktion sätter upp ett uppdrag om dagen. De räknas medan du spelar; lämna in dem i vilken stad som helst.',
    slay: 'Besegra: {enemy} — {place}',
    clear: 'Vinn ett besök i {place}',
    chests: 'Öppna kistor var som helst',
    rep: '+1 anseende',
    handIn: 'Lämna in',
    handed: 'Klart för i dag',
    thanks: '{name} tackar dig.'
  },
  rep: {
    title: 'Anseende',
    meter: '{name}: anseende {n}',
    giftAt: 'Gåva vid +{n}',
    giftClaim: 'Hämta gåva',
    giftTaken: 'Gåva hämtad',
    giftGot: 'En gåva till dig: 300 guld och {item}.',
    giftGold: 'En gåva till dig: 300 guld.',
    blessAt: 'Välsignelse vid +{n}',
    bless: {
      order: 'Välsignad: +5 % hälsa',
      syndicate: 'Välsignad: +10 % guld från nedgjorda fiender',
      circle: 'Välsignad: +10 % manaregenerering'
    }
  },
  ladder: {
    tab: 'Colosseum',
    wave: 'Våg',
    week: 'Den här veckan: {mod}',
    weekBest: 'Veckans bästa: våg {n}',
    yourBest: 'Ditt bästa den här veckan: våg {n}',
    none: 'Ingen klättring den här veckan ännu.',
    mod: {
      fire: 'Allt eld',
      nopotions: 'Inga drycker',
      glass: 'Glas',
      swarm: 'Svärm',
      elites: 'Eliteparad',
      haste: 'Hast'
    },
    modDesc: {
      fire: 'varje fiendeslag är eld',
      nopotions: 'inga drycker',
      glass: 'alla slår 50 % hårdare',
      swarm: 'fler fiender, med mindre hälsa var',
      elites: 'en mästare i varje våg',
      haste: 'fiender rör sig och slår snabbare'
    }
  },
  forge: {
    upgrade: 'Uppgradera ({n} guld)',
    next: 'Nästa +{level}: +{pct} % stats',
    town: 'Smeden i vilken stad som helst kan uppgradera den.'
  },
  ore: {
    'demonglass': { 'name': "Demonglas" },
    'ichor': { 'name': "Mytisk ichor" },
    iron: {
      name: 'Järnmalm'
    },
    silver: {
      name: 'Silvermalm'
    },
    gold: {
      name: 'Guldmalm'
    },
    mithril: {
      name: 'Mithrilmalm'
    },
    adamant: {
      name: 'Adamantmalm'
    },
    aetherite: {
      name: 'Aetheritmalm'
    }
  },
  plant: {
    sunpetal: {
      name: 'Solblad',
      desc: 'En klargul blomma. Helare svär vid den.'
    },
    glowcap: {
      name: 'Lyshatt',
      desc: 'En svamp som lyser i mörkret. Bra för sinnet.'
    },
    swiftfern: {
      name: 'Snabbräken',
      desc: 'En lätt ormbunke. Gnid den på stövlarna och spring.'
    },
    ironmoss: {
      name: 'Järnmossa',
      desc: 'Seg mossa från stenarna. Gör huden hård.'
    },
    emberbloom: {
      name: 'Glödblomma',
      desc: 'En blomma som känns varm i handen.'
    },
    frostmint: {
      name: 'Frostmynta',
      desc: 'Kalla, friska blad. De rensar huvudet.'
    },
    moonbell: {
      name: 'Månklocka',
      desc: 'En sällsynt, blek blomma som skärper blicken.'
    },
    shadowthorn: {
      name: 'Skuggtagg',
      desc: 'En sällsynt mörk tagg. Stark, och lite elak.'
    }
  },
  journal: {
    errands: 'Ärenden',
    empty: 'Inget i din dagbok än. Folk i staden kommer att be dig om hjälp.',
    from: 'Åt {npc}',
    ready: 'Klart! Gå tillbaka till {npc}.',
    taken: 'Nytt ärende: {title}',
    done: 'Ärende klart: {title}',
    step: {
      slay: 'Besegra {n} × {enemy}',
      slayAt: 'Besegra {n} × {enemy} i {place}',
      slayAnyAt: 'Besegra {n} fiender i {place}',
      clear: 'Rensa {place}',
      visit: 'Gå till {place}',
      gather: 'Samla {n} × {plant}',
      bring: 'Ta med {item}',
      pieces: 'Hitta {n} delar av skattkartan',
      dig: 'Gräv efter skatten i {place}',
      talk: 'Prata med {npc}'
    }
  },
  board: {
    title: 'Anslagstavlan i {town}',
    read: 'Läs',
    lead: 'Dagens uppdrag. Lämna in dem här när de är klara.',
    kind: {
      slay: 'Jakt',
      gather: 'Örter',
      escort: 'Karavan'
    },
    slay: 'Besegra {n} × {enemy} i {place}',
    hunt: "Jaga {n} × {enemy} var som helst: stor belöning",
    gather: 'Ta hit {n} × {plant}',
    escort: 'Vakta karavanen på vägen till Oakhaven',
    xp: '+{n} XP',
    setOut: 'Ge dig av',
    thanks: 'Klart! Staden tackar dig.'
  },
  escort: {
    start: 'Vakta karavanen till vägens slut!',
    waiting: 'Karavanen väntar på dig.',
    arrived: 'Karavanen kom fram!',
    lost: 'Karavanen gick förlorad…'
  },
  elixir: {
    might: {
      name: 'Styrkeelixir',
      desc: '+{n}% skada i 5 minuter'
    },
    iron: {
      name: 'Järnhudsdryck',
      desc: '+{n}% rustning i 5 minuter'
    },
    swift: {
      name: 'Snabbhetstonikum',
      desc: '+{n}% fart och attackfart i 5 minuter'
    },
    mind: {
      name: 'Klarsinnesbrygd',
      desc: 'Färdigheter kommer tillbaka {n}% snabbare i 5 minuter'
    },
    vigor: {
      name: 'Livskraftselixir',
      desc: 'Helar {n}% av din hälsa varje sekund i 5 minuter'
    },
    shadow: {
      name: 'Törstande dryck',
      desc: 'Dina träffar helar dig med {n}% av skadan i 5 minuter'
    }
  },
  alchemy: {
    talk: 'In med örter, ut med elixir. Vilket ska vi brygga?',
    lead: 'Varje elixir verkar i 5 minuter i en strid. Drick det ur din tredje flaska. Du kan bära {n} av varje.',
    brew: 'Brygg · {n}',
    carry: 'Bär det här',
    carried: 'I din flaska',
    count: '{n} / {max}',
    herb: '{plant}: {have} av {n}',
    done: 'Bryggt!',
    why: {
      full: 'Du bär redan så många du kan av det här.',
      herbs: 'För lite örter. Plocka fler i det vilda.',
      gold: 'Inte tillräckligt med guld.'
    }
  },
  memory: {
    title: 'Minnesståndet',
    lead: 'Hitta alla par innan sanden runnit ut och vinn dubbla insatsen. Fem vinster i rad ger ett legendariskt pris.',
    bet: 'Satsa {n}',
    row: 'Vinster i rad: {n} av {max}',
    pairs: '{n} par · {s} sekunder',
    won: 'Alla par hittade! Du vinner {n} guld.',
    lost: 'Sanden tog slut. Insatsen är borta.',
    again: 'Spela igen',
    noGold: 'Inte tillräckligt med guld för den insatsen.',
    card: 'Kort {n}'
  },
  cups: {
    title: 'Bägarstället',
    lead: 'Titta på stenen, följ dess bägare och peka sedan ut den. Varje vinst i rad betalar mer. Den tredje ger ett prisföremål, den femte en skatt.',
    free: 'Gratisrunda',
    fee: 'Spela · {n}',
    row: 'Vinster i rad: {n} av {max}',
    next: 'Nästa vinst: {n} guld',
    watch: 'Titta på stenen!',
    follow: 'Följ den…',
    pick: 'Välj en bägare!',
    hint: 'Tryck på en bägare eller tryck på dess nummer.',
    won: 'Hittad! +{n} guld',
    lost: 'Inte den. Serien börjar om.',
    near: 'Så nära! Den låg precis bredvid.',
    timeout: 'För långsamt! Serien börjar om.',
    again: 'Spela igen',
    noGold: 'Inte nog med guld. I morgon är din första runda gratis.',
    cup: 'Bägare {n}'
  },
  battle: {
    title: 'Föremålsduell',
    lead: 'Lägg en sak mot motspelarens: högst försäljningspris tar poängen, två poäng vinner. Dina saker försvinner hur det än går. Tre vinster i rad ger ett prisföremål.',
    fee: 'Slå dig ner · {n}',
    row: 'Vinster i rad: {n} av {max}',
    needItems: 'Du behöver minst {n} saker i väskan som du inte har på dig.',
    noGold: 'Inte tillräckligt med guld för avgiften.',
    theirs: 'Motspelaren lägger',
    pick: 'Välj en sak att lägga',
    lay: 'Lägg den',
    value: '{n} guld',
    score: 'Du {a} · {b} Motspelaren',
    roundWon: 'Din är värd mer. Poäng till dig!',
    roundLost: 'Den andra är värd mer. Poäng till motspelaren.',
    won: 'Du vinner spelet! +{n} XP',
    lost: 'Motspelaren vinner spelet.',
    again: 'Spela igen'
  },
  gamble: {
    prize: 'Pris: {item}!',
    prizeGold: 'Du har redan alla, så du får {n} guld i stället!'
  },
  errand: {
    farmersFavor: {
      title: 'Familjen Tollers vargar'
    },
    herbalistFavor: {
      title: 'Briars solblad'
    },
    collectorFavor: {
      title: 'Samlarens månklockor'
    },
    mirelaFavor: {
      title: 'Mirelas försvunna leveranser'
    },
    treasureMap: {
      title: 'Kapten Rooks skattkarta'
    },
    windrunnerTest: {
      title: 'Provet: Vindlöpare'
    },
    frostwardenTest: {
      title: 'Provet: Frostväktare'
    },
    lightbringerTest: {
      title: 'Provet: Ljusbringare'
    },
    beastcallerTest: {
      title: 'Provet: Djurkallare'
    }
  }
}
