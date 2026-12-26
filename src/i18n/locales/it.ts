// Italian locale — mirrors the key shape of en.ts exactly.
export default {
  // ─── Afterplay phase 8: items, materials and capstones ───
  // ─── Afterplay phase 10: the prestige classes ───
  'prestige': { 'toast': { 'wanderer': "Un viandante misterioso attende al forte." } },
  'relic': {
    'infernal': "{name} · Infernale",
    'set': "Indossato con {item}:",
    'heroicBadge': "Eroico {n}",
    'heroic': "Eroico {n}: {gold} oro, {glass} vetro demoniaco",
    'heroicIchor': "Eroico {n}: {gold} oro, {glass} vetro demoniaco, {ichor} icore",
    'heroicMax': "Tutti i gradi eroici raggiunti.",
    'infernalForge': "Forgia infernale: {gold} oro, {glass} vetro demoniaco",
    'lens': "Lente dell'Oracolo: qui attende {boss}.",
    'hydraKey': "Sigillato. La chiave di fuoco dell'Idra apre il cuore della Faglia.",
    'marksGlass': "Compra {glass} vetro demoniaco per {marks} marchi",
    'capstone': "Apice",
    'fortOnly': "Questo apice si insegna solo al Guado del Bastione."
  },
  // ─── The fort's fair games (afterplay §9) ───
  'fair': {
    'fee': "Gioca · {n}",
    'again': "Gioca ancora",
    'noGold': "Oro insufficiente.",
    'capped': "Zone da ripulire prima che tornino i premi grossi: {n}",
    'top': "Primo premio! +{gold} oro, +{xp} PE",
    'topGold': "Primo premio, solo in oro: +{n} oro",
    'won': "Vinto! +{n} oro",
    'lost': "Niente da fare. La serie riparte da capo.",
    'row': "Vittorie di fila: {n} su {max}",
    'mats': "+{n} materiale Eroico+",
    'discount': "Il fabbro ora ti fa uno sconto del {n}% sui potenziamenti!"
  },
  'whack': {
    'title': "Acchiappa-Imp",
    'lead': "Colpisci 20 imp in 30 secondi. Lascia stare quelli con l'armatura d'oro: ognuno che colpisci costa una vita.",
    'hits': "Imp: {n} / {max}",
    'lives': "Vite: {n}",
    'time': "Tempo: {n} s",
    'hint': "Tocca gli imp o premi da 1 a 9.",
    'barrel': "Barile {n}",
    'timeout': "Tempo scaduto!",
    'dead': "Niente più vite!"
  },
  'ring': {
    'title': "Lancio degli anelli all'Idra",
    'lead': "Tieni premuto per la potenza, rilascia per lanciare. Una testa prende l'anello solo vicino al centro della sua oscillazione. Ogni testa di fila vale un punto in più.",
    'hint': "Tieni premuto e rilascia sul tavolo, o tieni premuto Spazio.",
    'rings': "Anelli rimasti: {n}",
    'score': "Punti: {n}",
    'hit': "Preso! +{n}",
    'miss': "Mancato!",
    'perfect': "Un turno perfetto!",
    'nothing': "{n} punti. Niente premio stavolta.",
    'power': "Potenza"
  },
  'arm': {
    'title': "Braccio di ferro",
    'lead': "Tocca quando l'anello incontra il cerchio per abbassargli il braccio. La Forza allarga il ritmo. Tre vittorie di fila danno uno sconto dal fabbro, cinque danno materiale Eroico+.",
    'hint': "Tocca il tavolo o premi Spazio.",
    'good': "Spingi!",
    'off': "Fuori tempo!"
  },
  // ─── The Siege of Bastion (afterplay §8) ───
  'siege': {
    'title': "Assedio del Guado del Bastione",
    'lead': "Tieni la porta per dieci ondate. Tra un'ondata e l'altra, spendi i Marchi d'assedio in difese.",
    'story': "L'orda è alla porta. Resisti dieci ondate: questo primo assedio non si può perdere.",
    'bell': "Suona la campana dell'assedio! L'orda si raduna davanti alla porta.",
    'mapBell': "Assedio!",
    'start': "Suona la campana",
    'wins': "Vittorie: {n}",
    'marksBank': "Marchi d'assedio messi da parte: {n}",
    'tier': {
      'normal': "Normale",
      'hard': "Difficile",
      'nightmare': "Incubo"
    },
    'tierDesc': {
      'normal': "Nemici di un livello sopra il tuo.",
      'hard': "Nemici 3 livelli più alti, con il 30% di vita in più.",
      'nightmare': "Nemici 6 livelli più alti e due ondate d'élite mitiche."
    },
    'locked': {
      'hard': "Vinci prima un assedio normale.",
      'nightmare': "Si apre quando la fenditura è sigillata o lasciata socchiusa."
    },
    'lord': "Signore dell'Assedio",
    'hud': {
      'wave': "Ondata {n}/{total}",
      'marks': "Marchi: {n}",
      'gate': "Porta {pct}%",
      'build': "Ondata {n} tra {s} s",
      'ready': "Pronto!",
      'buy': "{name}: {n} Marchi"
    },
    'def': {
      'ballista': {
        'name': "Balista",
        'desc': "Scaglia un dardo perforante lungo la sua corsia ogni 2 secondi."
      },
      'cauldron': {
        'name': "Calderone di fuoco",
        'desc': "Dà fuoco alla strettoia della sua corsia."
      },
      'barricade': {
        'name': "Barricata",
        'desc': "Blocca una corsia per 20 secondi."
      },
      'militia': {
        'name': "Milizia",
        'desc': "Due guardie combattono al tuo fianco."
      },
      'repair': {
        'name': "Ripara la porta",
        'desc': "Ripristina un quarto della porta."
      }
    },
    'block': {
      'marks': "Non hai abbastanza Marchi d'assedio.",
      'full': "Non c’è più posto.",
      'phase': "Solo tra un'ondata e l'altra."
    },
    'toast': {
      'cleared': "Ondata {n} respinta! +{marks} Marchi",
      'clearedUnharmed': "Ondata {n} respinta, porta intatta! +{marks} Marchi",
      'horn': "Suona il corno! Alla porta resta il {pct}%.",
      'ram': "Un ariete! Fermalo prima che raggiunga la porta!",
      'rally': "Di nuovo in piedi! Tieni la porta!"
    },
    'banner': {
      'wave': "Ondata {n}",
      'final': "Il Signore dell'Assedio!"
    },
    'result': {
      'tier': "Assedio del Guado del Bastione: {tier}",
      'waves': "Ondate respinte: {n}/{total}",
      'marks': "Marchi d'assedio tenuti: {banked} su {earned}",
      'glass': "Vetro demoniaco: +{n}"
    },
    'milestone': {
      'normal1': "Traguardo raggiunto: lo Stendardo del Bastione.",
      'normal5': "Traguardo raggiunto: la Corazza del Guardamura.",
      'hard1': "Traguardo raggiunto: Istinto del veterano, un quinto slot passivo.",
      'hard5': "Traguardo raggiunto: Sfondaporte.",
      'nightmare1': "Traguardo raggiunto: la Corona dell'Ultimo Bastione.",
      'hardFlawless': "Traguardo raggiunto: la chiave di una prova di classe nascosta."
    }
  },
  // ─── The Breaking (the afterplay's story) ───
  'breaking': {
    'title': "La Frattura",
    'toast': {
      brk6: "Il Maestro Fabbro ha riavuto la sua forgia. La forgiatura infernale è aperta.",
      brk7: "La Sfinge è morta. La Lente dell'Oracolo mostra dove attendono le grandi bestie.",
      brk8: "Il Leviatano è morto. La sua scaglia ti fa camminare sulle secche.",
      brk9: "L'Idra è morta. La sua chiave di fuoco è tua.",
      brk10: "Il Drago Antico è morto. La spaccatura è aperta.",
      sealed: "La spaccatura è sigillata. Sei il Sigillatore della Spaccatura.",
      ajar: "La spaccatura resta socchiusa. I demoni metteranno alla prova le mura e il colosseo.",
      'brk2': "Guado del Bastione ti accoglie. La sua gente ora conta su di te.",
      'rescued': "Sopravvissuti salvati! Sono al sicuro a Guado del Bastione.",
      'brk3': "La strada è libera. La gente di Sunford è al sicuro.",
      'brk4': "L'erborista si unisce al forte.",
      'brk5': "L'orda dei centauri è spezzata. Il forte si prepara a un assedio.",
    },
  },
  // ─── The intro (#130): its skip, and its narrator's name ───
  chapter: {
    prologue: "Prologo",
    n: "Capitolo {n}"
  },
  intro: {
    narrator: 'Il Cronista',
    skip: 'Salta',
    later: 'Qualche ora dopo…',
    holdKey: 'Tieni premuto {key} per saltare',
    holdTouch: 'Tieni premuto per saltare',
    replay: 'Guarda l’intro'
  },
  arena: {
    allWon: 'Tutti i premi mitici sono tuoi.',
    needLevel: 'Il premio richiede il livello {n}: {item}',
    call: 'La storia è raccontata. Ora dimostra il valore della tua build: sali più in alto che puoi e vinci i premi mitici che nessun altro può darti.',
    prize: 'Premio conquistato: {item}!',
    milestone: 'Ondata {n}!',
    next: 'Prossimo premio all’ondata {at}: {item}',
    champion: 'Ondata del campione',
    kind_boss: 'Ondata del boss',
    kind_pillars: 'Pilastri che cadono',
    kind_siege: 'Assedio',
    kind_chariots: 'Carri da guerra',
    kind_gladiators: 'Proteggi i gladiatori',
    wave: 'Ondata {n}'
  },
  sellOre: {
    talk: 'Buon minerale, prezzo giusto. Quanto me ne cedi?',
    lead: 'Scegli quante pepite di ogni minerale vendere. Non si vende nulla finché non premi Vendi.',
    have: 'Ne hai {n}',
    each: '{n} oro l\'una',
    none: 'Nessuno',
    all: 'Tutto',
    less: '{ore}: uno in meno',
    more: '{ore}: uno in più',
    total: 'Ricevi: {n} oro',
    sell: 'Vendi',
    selectAll: 'Seleziona tutto',
    empty: 'Non hai più minerale da vendere.'
  },
  smith: {
    why: {
      max: 'Li possiedi entrambi, migliorati al massimo.',
      gold: 'Oro insufficiente.',
      ore: 'Minerale insufficiente.',
      metal: 'Estrai prima questo minerale.',
      learn: 'Prima un fabbro deve insegnarti.'
    },
    stamp: 'Forgiato',
    take: 'Prendi',
    worked: '{item} migliorato fino a +{n}',
    made: '{item} +{n}',
    grade: {
      perfect: 'Perfetto!',
      great: 'Ottimo lavoro!',
      good: 'Buon lavoro',
      poor: 'Lavoro grezzo'
    },
    hint: 'Tocca «Colpisci», o premi Spazio, quando il bagliore è nella zona calda.',
    strikes: 'Colpo {n} di {max}',
    strike: 'Colpisci!',
    forge: 'Forgia',
    gold: '{n} oro',
    nuggets: '{ore}: {have} su {n}',
    master: 'Un gran colpo lo trasforma in: {item}.',
    locked: 'Estrai prima {ore} per imparare i suoi pezzi.',
    lead: 'Ogni metallo che estrai ti rivela i suoi pezzi. Colpisci il bagliore dove è più caldo: tre colpi decidono il pezzo.',
    talk: 'Il ferro caldo non aspetta nessuno.'
  },
  gameName: 'Battlecross',
  cancel: 'Annulla',
  close: 'Chiudi',
  ok: 'Ok',
  continue: 'Continua',
  onlyAvailableOn: 'Questo gioco è disponibile solo su',
  ui: {
    next: 'Avanti',
    replay: 'Riprova',
    back: 'Indietro',
    play: 'Gioca',
    pause: 'Pausa',
    menu: 'Menu',
    home: 'Home',
    info: 'Info',
    help: 'Comandi',
    ok: 'Capito',
    continue: 'Continua'
  },
  hud: {
    equipHint: "Indossa il tuo nuovo equipaggiamento: la borsa si apre qui!",
    equipHintLater: "Il tuo nuovo equipaggiamento si indossa dal livello {level}: la borsa si apre qui!",
    camps: { hollows: "Accampamenti goblin", any: "Accampamenti nemici" },
    bagKey: "o premi {key}",
    level: 'Liv. {n}',
    health: 'Salute {n} su {max}',
    mana: 'Mana {n} su {max}',
    heat: 'Calore',
    xp: 'XP',
    gold: '{n} oro',
    potion: 'Pozione di cura (ne restano {n})',
    manaPotion: 'Pozione di mana (ne restano {n})',
    potionStop: 'Bevi una pozione di salute per continuare',
    rollStop: 'Schiva fuori dalla zona di pericolo!', noFoes: 'Nessun nemico nelle vicinanze!',
    rollStopKey: 'Spazio',
    bagHintFirst: "Apri zaino ed equipaggiamento dal tuo ritratto!",
    bagHint: 'Apri zaino ed equipaggiamento dal tuo ritratto, proprio come in città!',
    bashStop: "Interrompi l'attacco con {skill}!",
    'kingPrep': "Il Re Goblin è vicino! Spendi i tuoi punti attributo e indossa il tuo equipaggiamento migliore.",
    'tapContinue': "Tocca per continuare",
    'clickContinue': "Clicca per continuare",
    minimap: 'Mappa della città: maestri, mercanti, fabbri e guaritori',
    minimapOpen: 'Apri la mappa completa della città',
    groups: '{n} gruppi di nemici sconfitti su {total}',
    wave: 'Ondata {n} / {total}',
    roll: 'Rotolata',
    elixir: '{name} (ne restano {n})',
    elixirNext: 'Elisir successivo'
  },
  // ─── The fullscreen town map (#244) ───
  townmap: {
    title: 'Mappa della città',
    close: 'Chiudi la mappa',
    hint: 'Tocca un’icona per vedere chi è e che cosa fa.',
    you: 'Sei qui',
    out: 'Uscita dalla città',
    walk: 'Portami lì',
    role: { quest: 'Assegna missioni', shop: 'Mercante', smith: 'Fabbro', trainer: 'Maestro di classe', healer: 'Guaritore', alchemist: 'Alchimista', gambler: 'Giocatore' },
    about: {
      teaches: 'Insegna la classe {class}.',
      teachesMany: 'Insegna più classi una volta superate le loro prove.',
      sells: 'Vende: {slots}.',
      plays: 'Gioca a: {game}.',
      quest: 'Ha un compito per te. Parlagli per accettarlo.',
      healer: 'Ripristina la tua salute.',
      alchemist: 'Prepara pozioni ed elisir.'
    }
  },
  menu: {
    map: 'Mappa del mondo',
    character: 'Eroe',
    skills: 'Abilità',
    inventory: 'Borsa',
    journal: 'Diario'
  },
  combat: { guardBreak: "Guardia spezzata!", bruteTip: "Il suo scudo ferma i colpi frontali. Continua a colpire per spezzarlo, attaccalo alle spalle o stordiscilo!",
    dodge: 'Schivata',
    block: 'Parato',
    immune: 'Immune'
  },
  level: {
    exitTitle: "Lasciare la zona?",
    exitLead: "La luce ti porta via da qui.",
    exitCage: "I maestri sono ancora chiusi nella gabbia. Andare via lo stesso?",
    exitLesson: "La tua lezione gratuita ti aspetta ancora. Andare via lo stesso?",
    'dealCard': "Il carro del Sindacato si allontana con la gabbia.",
    mentorLead: "{name} ti insegna {skill}",
    mentorTake: "Prendilo",
    mentorTakeSkill: "Prendi {skill}",
    stay: "Resta",
    mine: 'Scava',
    open: 'Apri',
    guarded: 'Sorvegliato',
    locked: 'Chiuso',
    potion: '+1 pozione',
    manaPotion: '+1 pozione di mana',
    leave: 'Esci',
    leaveTeachers: 'Accompagna i maestri',
    leaveTown: 'Verso la città',
    bookLead: 'Un libro di abilità della scuola {school}! Insegna {skill}.',
    bookLearn: 'Impara {skill}',
    bookDecline: 'Non mi serve',
    chestsLeft: 'Ancora {n} forzieri chiusi qui'
  },
  status: {
    stun: 'Stordito',
    knockup: 'In aria',
    knockdown: 'A terra',
    stasis: 'Stasi',
    petrify: 'Pietrificato',
    frozen: 'Congelato',
    fear: 'Impaurito',
    slow: 'Rallentato',
    confuse: 'Confuso',
    taunt: 'Provocato',
    armorShred: 'Armatura rotta',
    weaken: 'Indebolito',
    vulnerable: 'Vulnerabile',
    burn: 'In fiamme',
    poison: 'Avvelenato',
    bleed: 'Sanguinante',
    delayed: 'Danno ritardato',
    haste: 'Celerità',
    attackSpeed: 'Attacchi rapidi',
    damageUp: 'Potenziato',
    defenseUp: 'Fortificato',
    regen: 'Rigenerazione',
    lifestealUp: 'Furto di vita',
    invulnerable: 'Invulnerabile',
    unkillable: 'Immortale',
    stealth: 'Nascosto',
    reflect: 'Riflesso',
    envenom: 'Lama velenosa',
    exosuit: 'Esotuta',
    focus: 'Concentrato',
    accelerate: 'Accelerazione',
    overheat: 'Surriscaldato',
    enrage: 'Infuriato',
    ambush: 'Imboscata',
    elixirMight: 'Elisir di potenza',
    elixirIron: 'Pelle di ferro',
    elixirSwift: 'Rapidità',
    elixirMind: 'Mente lucida',
    elixirVigor: 'Vigore',
    elixirShadow: 'Lama assetata',
    chi: 'Chi'
  },
  toast: {
    'belt': "Cintura delle pozioni ricaricata: {n}",
    'rout': "Gli altri fuggono!",
    bossJoins: "{boss} si unisce alla lotta!",
    bossPhase: "{boss} si fa più feroce! Fase {n}",
    cageLocked: 'Chiusa a chiave. La chiave dev’essere da qualche parte qui.',
    cageKey: 'Una chiave! Deve aprire la gabbia.',
    gateKey: 'Una chiave d’argento! Deve aprire il cancello.',
    kingKey: "La chiave d’oro del Re dei goblin! Apre la gabbia dei suoi prigionieri.",
    bladeUp: "{item}: +{n} danni!",
    hatUp: "{item}: +{n} mana!",
    virtualDex: "I tuoi {n} punti non spesi combattono come Destrezza finché il Re non cade. Spendili quando vuoi.",
    kingCageLocked: "Chiusa. La chiave ce l’ha il Re dei goblin.",
    ore: 'Estratto: {n} × {ore}',
    mineBusy: 'Non con nemici nei paraggi!',
    pressureUp: 'I tuoi nemici si fanno più feroci {skulls}',
    pressureDown: 'I tuoi nemici allentano la presa {skulls}',
    item: 'Trovato: {item}',
    oreFound: 'Trovato: {n} × {ore}',
    levelUp: 'Livello {level}! +3 punti attributo',
    boss: 'Appare: {boss}',
    wave: 'Ondata {n}',
    herb: 'Raccolto: {plant}',
    piece: 'Un pezzo della mappa del tesoro!'
  },
  coach: {
    move: {
      touch: 'Tocca il terreno per andarci, oppure usa lo stick.',
      mouse: 'Clicca sul terreno per andarci, oppure muoviti con i tasti di movimento.'
    },
    target: {
      touch: 'Tocca un nemico, o trascina dal tuo eroe fino a lui, per attaccarlo.',
      touch__f: 'Tocca un nemico, o trascina dalla tua eroina fino a lui, per attaccarlo.',
      mouse: 'Clicca su un nemico per attaccarlo.'
    },
    skill: {
      touch: 'Tocca un’abilità per usarla sul tuo bersaglio.',
      mouse: 'Premi il tasto di un’abilità per usarla sul tuo bersaglio.'
    },
    aim: {
      touch: 'Trascina un’abilità sul campo per mirare, poi rilascia per lanciarla.',
      mouse: 'Trascina un’abilità sul campo per mirare, poi rilascia per lanciarla.'
    },
    potion: {
      touch: 'Tocca la pozione per curarti.',
      mouse: 'Premi il tasto della pozione per curarti.'
    },
    mana: {
      touch: 'Tocca la fiala blu per ricaricare il mana.',
      mouse: 'Premi il tasto della pozione di mana per ricaricare il mana.'
    },
    chest: {
      touch: 'Tocca un forziere per aprirlo.',
      mouse: 'Clicca su un forziere per aprirlo.'
    },
    talk: {
      touch: 'Segui la scia fino al maestro e toccalo per parlare.',
      mouse: 'Segui la scia fino al maestro e clicca su di lui per parlare.'
    },
    teach: {
      touch: 'Tocca «Mi insegni qualcosa?» per vedere cosa insegna questo maestro.',
      mouse: 'Clicca su «Mi insegni qualcosa?» per vedere cosa insegna questo maestro.'
    },
    learn: {
      touch: 'Tocca un’abilità, poi tocca Impara.',
      mouse: 'Clicca su un’abilità, poi su Impara.'
    },
    slot: {
      touch: 'Tocca la tua nuova abilità, poi uno slot per portarla in battaglia.',
      mouse: 'Trascina la tua nuova abilità su uno slot per portarla in battaglia.'
    },
    equip: {
      touch: 'Tocca il nuovo oggetto, confronta i numeri verdi e rossi, poi tocca il suo slot per indossarlo.',
      mouse: 'Trascina il nuovo oggetto sul suo slot per indossarlo. I numeri verdi salgono, quelli rossi scendono.'
    },
    attr: {
      touch: 'Tocca un più per spendere un punto attributo.',
      mouse: 'Clicca su un più per spendere un punto attributo.'
    },
    travel: {
      touch: 'Tocca il prossimo luogo sulla mappa, poi il pulsante per viaggiare fin lì.',
      mouse: 'Clicca sul prossimo luogo sulla mappa, poi sul pulsante per viaggiare fin lì.'
    },
    buy: {
      touch: 'Tocca un oggetto per vederne il prezzo, poi tocca Compra.',
      mouse: 'Clicca su un oggetto per vederne il prezzo, poi su Compra.'
    },
    exit: {
      touch: 'Tocca il pulsante mappa per lasciare la città e partire per la prossima avventura.',
      mouse: 'Clicca sul pulsante mappa per lasciare la città e partire per la prossima avventura.'
    },
    roll: {
      touch: 'Tocca il pulsante di rotolata per schivare il pericolo. Niente può farti male durante la rotolata.',
      mouse: 'Premi il tasto di rotolata per schivare il pericolo. Niente può farti male durante la rotolata.'
    }
  },
  camp: {
    sealed: 'Altre {n} si sbloccano dopo il re demone',
    met: 'Scuole incontrate: {n}/{total}',
    pick: {
      'buyTitle': "Impara una nuova abilità",
      'buyLead': "Ogni maestro combatte a modo suo. Il tuo bottino basta per impararle tutte e tre.",
      title: "Scegli una lezione gratuita",
      lead: 'È gratis. Ognuno di questi maestri ha uno stile diverso e potrai imparare da tutti più avanti.',
      learn: 'Impara gratis',
      go: 'Vai da {name}',
      style: {
        aegis: 'Reggere e rispondere ai colpi',
        pyro: 'Bruciare tutto ciò che è a tiro',
        beastcaller: 'Combattere al fianco delle tue bestie',
        ironmonk: 'Colpire a mani nude'
      },
      'grows': "Diventa",
      'becomes': { 'aegis': "Col tempo: un muro di luce sacra che contrattacca.", 'pyro': "Col tempo: una tempesta di fuoco che brucia intere orde.", 'beastcaller': "Col tempo: un branco di lupi, un falco e un orso.", 'ironmonk': "Col tempo: pugni che colpiscono cento volte." }
    }
  },
  celebrate: {
    'ransom': "Il tesoro del re è tuo!", kept: "Le razzie sono finite!",
    title: 'Le Grotte sono libere!'
  },
  rebels: {
    toast: {
      guarded: 'Sconfiggi prima i sorveglianti!',
      freed: 'Gli scavatori sono liberi!'
    }
  },
  wanted: { title: "Ricercato" },
  tricks: { pot: "Il pentolone del cuoco cura il branco. Zittisci prima il cuoco!", lever: "Una leva! Tirala per far rotolare i massi sul branco.", gallery: "Frombolieri sull’impalcatura, fuori portata! Taglia la corda del palo per farli cadere." },
  under: {
    'here': "È qui!", place: "La Cripta", hop: "Salta", hopStop: "Un barile davanti! Saltalo!", jump: "Salta", dynamite: "Dinamite sui binari! Salta!", goal: { corridor: "Segui il tunnel e accendi i bracieri.", ride: "Sali sul vagone di testa e premi Sali!", cart: "Tieniti forte! Inclinati a sinistra o a destra per scegliere il binario al prossimo scambio e salta botti e buchi.", stash: "Apri i forzieri dei contrabbandieri.", rails: "Segui i binari più a fondo.", stashDone: "Il nascondiglio è tuo. Segui il tunnel più a fondo.", thieves: "Ladri! Rivogliono il loro nascondiglio. Respingili!", warden: "La talpa trivella! Schiva le sue trivelle, evita la gabbia di pietra e colpisci quando riemerge.", done: "La via d'uscita è aperta." }, ride: "Sali", toast: { drop: "Il pavimento della gabbia cede: una seconda botola!", purse: "La borsa dei contrabbandieri: +{gold} oro", out: "Il tunnel esce sotto la fucina di Sunford." } },
  tusker: { hint: "Attira la carica di Tusker contro un pilastro marcio!", crash: "Il soffitto crolla sul Re!", throne: "Il trono del Re dei goblin: un sedile di carro rubato su un mucchio d’oro rubato, coronato dal teschio della nonna di Tusker.", throneRuin: "Schegge e monete: è tutto ciò che resta del trono del Re dei goblin." },
  chase: {
    title: "Banditi sulla strada!", goal: "Respingi i banditi!",
    later: "…più tardi",
    mule: "Mulo",
    foes: "{n} banditi su {total} abbattuti",
    hint: { tap: "Clicca su un bandito per tirare!", tapTouch: "Tocca un bandito per tirare!", next: "Clicca sul prossimo bandito!", nextTouch: "Tocca il prossimo bandito!", ground: "Il mulo è a terra! Respingili!" },
    toast: { reward: "Il ringraziamento del mercante: {gold} oro", mule: "I banditi hanno abbattuto il mulo!" }
  },
  assault: {
    title: 'Assedio alla porta delle Grotte',
    skipCut: 'Salta la scena',
    skip: 'Salta l\'assedio',
    goal: 'Sfonda la porta: abbatti entrambe le torri', ready: 'Tutto pronto per sconfiggere il Re Goblin?',
    sally: "Tenete la linea! Guardie rimaste: {n}",
    breach: 'La porta è aperta!',
    towers: '{n} torri su {total} abbattute',
    hint: {
      levers: 'Tira la leva di una catapulta, oppure mettiti sotto l\'ariete e spingi.',
      idle: 'Avvicinati a una leva di catapulta luminosa, oppure mettiti sotto l\'ariete per spingerlo.',
      push: 'Continua! Premi un tasto di movimento qualsiasi, in qualsiasi direzione, per spingere l’ariete più veloce.',
      pushTouch: 'Continua! Muovi lo stick in qualsiasi direzione per spingere l’ariete più veloce.'
    },
    toast: {
      tower: 'Una torre crolla!',
      breach: 'La palizzata è caduta. Nelle Grotte!',
      sally: "Il cancello si apre: le guardie caricano!",
      held: "La linea tiene! Le guardie sono sconfitte.",
      purse: "Lo scrigno delle guardie: +{gold} oro"
    }
  },
  hoard: { under: "Il tesoro dei contrabbandieri",
    title: 'Il tesoro del re',
    lead: 'Scegli un pezzo di equipaggiamento da tenere.',
    best: 'Il più adatto',
    pick: 'Scegli un pezzo',
    take: 'Prendi {item}',
    open: 'Slot vuoto',
    over: 'Meglio di {item}'
  },
  'kingCall': {
    'lead': "I suoi predoni continuano ad attaccare la città. Lo affronterai?",
    'gift': "Doni di {who} se parti ora:",
    'stay': "Resta in città", 'woods': "Parti adesso per il Bosco Sussurrante?"
  },
  arenaUnlock: {
    'onTitle': "La strada è aperta!",
    'onBody': "La tua storia continua lungo la strada.",
    title: "Due strade aperte!",
    body: "Segui la storia nel bosco, o metti alla prova la tua abilità contro orde di mostri nell'arena.",
    go: 'Al Colosseo',
    woods: 'Nel Bosco Sussurrante', why: 'Di sicuro ora Mara mi manderà nel Bosco Sussurrante.', mara: 'Torna da Mara a Sunford'
  },

  goal: {
    'chest': "Apri il forziere",
    'thief': "Acchiappa il ladro!",
    'smith': "Vai da {who} per un equipaggiamento migliore",
    'king': "Sconfiggi il Re Goblin",
    camp: { hollows: "Sconfiggi il prossimo accampamento goblin", any: "Sconfiggi il prossimo accampamento nemico" },
    dummy: 'Abbatti il manichino da allenamento',
    clear: 'Libera {place}',
    boss: 'Sconfiggi {foe}',
    find: 'Trova i prigionieri',
    accompany: "Accompagna i maestri in città.",
    choice: 'Vai da Mara a Sunford oppure sconfiggi il Re Goblin nelle Grotte dei Goblin.',
    rescue: 'Salva i prigionieri',
    exit: "Lascia la zona",
    wave: 'Sopravvivi alle ondate',
    trainer: 'Parla con un maestro',
    learn: 'Impara un’abilità',
    points: 'Spendi i tuoi punti',
    leave: 'Parti per {place}',
    travel: 'Viaggia verso {place}',
    decide: 'Fai la tua scelta',
    explore: 'Esplora il regno',
    mara: '{who} conosce la strada da seguire',
    fight: 'Vinci lo scontro',
    show: 'Mostrami la strada: {goal}',
    escort: 'Proteggi la carovana'
  },
  node: {
    'bastion': {
      'name': "Guado del Bastione",
      'desc': "Un vecchio forte di confine, le ultime mura ancora in piedi. Qui si radunano i sopravvissuti.",
    },
    sunford: {
      name: 'Sunford',
      desc: 'Un borgo di contadini al margine delle pianure. Casa tua, un fabbro e due maestri.'
    },
    plains: {
      name: 'Pianure di Sunford',
      desc: 'Goblin, lupi e banditi tormentano le carovane sulla strada aperta.'
    },
    hollows: {
      name: 'Grotte dei Goblin',
      desc: 'Le caverne sotto le colline. Il Re Goblin tiene corte laggiù in fondo.'
    },
    arena: {
      name: 'Il Colosseo',
      desc: 'Ondata dopo ondata, ognuna più dura della precedente. Fin dove riesci ad arrivare? Una nuova classifica ogni lunedì.'
    },
    woods: {
      name: 'Bosco Sussurrante',
      desc: 'Vecchi alberi che camminano, e ragni che tessono fra l’uno e l’altro.'
    },
    outskirts: {
      name: 'Dintorni di Oakhaven',
      desc: 'Le fattorie in fiamme fuori Oakhaven. L’esercito di un signore della guerra è alle porte.'
    },
    oakhaven: {
      name: 'Oakhaven',
      desc: 'Una città mercantile cinta da mura. Che cosa diventerà dipende da te.'
    },
    crags: {
      name: 'Rupi di Cenere',
      desc: 'Roccia nera e fuoco vivo. I cultisti alimentano le fiamme.'
    },
    mines: {
      name: 'Miniere di Ironhold',
      desc: 'I nani hanno scavato troppo a fondo e svegliato qualcosa che brilla.'
    },
    ironhold: {
      name: 'Ironhold',
      desc: 'La città-fucina della montagna. Qui si batte il miglior acciaio del regno.'
    },
    tundra: {
      name: 'Tundra Mordigelo',
      desc: 'Una distesa bianca dove camminano i giganti e i morti non restano a terra.'
    },
    temple: {
      name: 'Tempio Sommerso',
      desc: 'Le sale allagate dei naga, e un oracolo che vede ogni finale.'
    },
    citadel: {
      name: 'Cittadella del Vuoto',
      desc: 'Una fortezza che l’anno scorso non c’era. Le sue mura ronzano.'
    },
    peak: {
      name: 'Picco del Drago',
      desc: 'Le viverne volano in cerchio sulla vetta. Lassù dorme qualcosa di molto più grande.'
    },
    fortress: {
      name: 'Fortezza del Terrore',
      desc: 'La sede dell’Arcidemone, e il trono che ogni fazione vuole.'
    },
    rift: {
      name: 'Lo Squarcio del Vuoto',
      desc: 'La ferita da cui sono arrivati i demoni. Il Signore del Vuoto aspetta dall’altra parte.'
    },
    silverbridge: {
      name: 'Silverbridge',
      desc: 'La grande città sul fiume, sul vecchio ponte di pietra. Qui insegna un maestro per ogni classe.'
    }
  },
  map: {
    title: 'Il Regno',
    town: 'Città',
    levels: 'Liv. {min}–{max}',
    arenaBest: 'Record: ondata {n}',
    travel: 'Viaggia',
    again: 'Di nuovo',
    enter: 'Entra',
    fight: 'Combatti',
    back: 'Torna in città',
    locked: 'Ripulisci una zona vicina per aprire la strada.',
    lockedArena: 'Le sue porte si aprono una volta sistemata la faccenda del Re Goblin.',
    lockedRift: 'Si apre quando sarà deciso il trono della Fortezza del Terrore.',
    invaded: 'Invasa',
    invadedDesc: 'I demoni dominano questa terra. I loro piloni fanno colpire più forte i nemici vicini, le cicatrici della faglia bruciano e rallentano, e ogni nemico abbattuto qui vale di più.',
    lockedInvaded: 'I demoni la tengono stretta. Riconquista prima {zone}.',
    danger: {
      '1': 'Un po’ sopra il tuo livello.',
      '2': 'Pericoloso al tuo livello.',
      '3': 'Molto sopra il tuo livello.'
    },
    questOpen: '{quest}: qui ti aspetta una decisione.',
    questDone: '{quest}: {choice}',
    trainer: 'Maestro nascosto: {cls}',
    new: 'Nuovo',
    trueTest: 'La vera prova',
    skip: 'Tocca per saltare',
    compass: {
      n: 'N',
      e: 'E',
      s: 'S',
      w: 'O'
    },
    region: {
      vale: 'Valle di Praterasole',
      hills: 'Le Colline dei Goblin',
      peaks: 'I Picchi di Ferro',
      ash: 'Le Terre di Cenere',
      frost: 'La Marca del Gelo',
      fields: 'I Campi d’Oro',
      mere: 'La Palude dei Naga',
      reach: 'Le Distese del Vuoto',
      dread: 'Le Terre del Terrore',
      sea: 'Il Mare di Zaffiro',
      bay: 'Baia dei Mercanti'
    },
    walkTouch: 'Tocca la mappa per andare lì, oppure guida con lo stick',
    walkMouse: 'Clicca sulla mappa per andare lì, oppure guida con {keys}'
  },
  encounter: {
    kicker: 'Sulla strada',
    title: {
      fight: 'Imboscata!',
      elite: 'Un campione sbarra la strada!',
      chest: 'Uno scrigno nell’erba!',
      merchant: 'Un mercante ambulante'
    },
    result: 'Sulla strada, vicino a {place}',
    gold: '+{n} oro',
    xp: '+{n} XP'
  },
  travel: {
    to: 'In viaggio verso',
    loading: 'Caricamento'
  },
  attr: {
    str: {
      name: 'Forza',
      short: 'FOR',
      desc: 'Potenza in mischia, probabilità di parata, armature pesanti.'
    },
    dex: {
      name: 'Destrezza',
      short: 'DES',
      desc: 'Colpi critici, velocità d’attacco e di movimento.'
    },
    int: {
      name: 'Intelligenza',
      short: 'INT',
      desc: 'Potenza degli incantesimi, mana, resistenza elementale.'
    },
    end: {
      name: 'Vigore',
      short: 'VIG',
      desc: 'Salute, rigenerazione, armatura, resistenza allo stordimento.'
    },
    skl: {
      name: 'Tecnica',
      short: 'TEC',
      desc: 'Danno critico, tempi di ricarica, armi a distanza.'
    },
    cha: {
      name: 'Carisma',
      short: 'CAR',
      desc: 'Servitori, prezzi in bottega, ricompense, opzioni di dialogo.'
    }
  },
  stat: {
    damage: 'Danno',
    health: 'Salute',
    mana: 'Mana',
    armor: 'Armatura',
    resist: 'Resistenza',
    crit: 'Prob. critico',
    critDamage: 'Danno critico',
    attackSpeed: 'Vel. d’attacco',
    moveSpeed: 'Vel. di movimento',
    cdr: 'Riduz. ricarica',
    block: 'Parata',
    dodge: 'Schivata',
    hpRegen: 'Salute / s'
  },
  statinfo: {
    h: { does: 'Cosa fa', fights: 'In combattimento', source: 'Da dove viene', synergy: 'Sinergie' },
    cap: 'Oltre 300 in un attributo, ogni punto in più vale metà.',
    src: { points: 'Punti attributo', level: 'Livelli', gear: 'Equipaggiamento', passive: 'Abilità passive', forge: 'Forgiatura', blessing: 'Benedizione di fazione', elixir: 'Elisir', weapon: 'Scelta dell\'arma' },
    str: { does: 'La potenza del tuo braccio. Spade, asce, martelli e pugni nudi colpiscono per 6 + 1,6 × FOR, e le abilità FOR crescono allo stesso modo.', fights: 'Ogni punto dà {block}% di probabilità di parata (un colpo parato fa solo il 40%) e {plate}% della tua armatura di piastre come armatura extra.', synergy: 'Ottima con armatura di piastre, scudi e VIG per un tank. Un solo bacino di punti alimenta sia gli attacchi base sia le abilità FOR.' },
    dex: { does: 'Velocità e precisione. Aumenta probabilità di critico, velocità d\'attacco e di movimento; i pugnali crescono con DES.', fights: 'Per punto: +{crit}% probabilità di critico, +{as}% velocità d\'attacco, +{ms}% velocità di movimento. Un pugnale o una pistola con la mano libera aggiunge un colpo di rimando che vale 10% + {dual}% per punto di un colpo.', synergy: 'I critici hanno bisogno di TEC per il danno. Più colpi significano più tiri di critico e più furto vitale, e la velocità ti porta alle spalle dei nemici, dove i colpi fanno il 25% in più.' },
    int: { does: 'Magia. Bastoni e bacchette crescono con INT, come le abilità INT.', fights: 'Per punto: +{mana} mana max, +{manaRegen} mana al secondo e +{res}% di resistenza ai danni elementali e magici (max {capRes}%).', synergy: 'Il mana alimenta ogni abilità attiva, quindi abbinalo a TEC per ridurre le ricariche. La resistenza copre ciò che l\'armatura non ferma; aggiungi VIG per una difesa completa.' },
    end: { does: 'Quanta punizione sopporti. È la maggiore fonte della tua salute.', fights: 'Per punto: +{hp} salute max, +{hpRegen} salute al secondo, +{armor} armatura e stordimenti e congelamenti più brevi del {stun}% (max {capStun}%).', synergy: 'L\'armatura ferma solo i colpi fisici, quindi aggiungi INT contro la magia. I bonus percentuali di salute dell\'equipaggiamento moltiplicano ciò che dà VIG.' },
    skl: { does: 'Maestria e finezza. Aumenta il danno critico e la riduzione di ricarica; armi da fuoco e cannoni crescono con TEC.', fights: 'Per punto: +{cd}% danno critico (max {capCritDmg}%) e {cdr}% riduzione di ricarica (max {capCdr}%).', synergy: 'Il danno critico richiede la probabilità di critico di DES. Ricariche più brevi consumano il mana più in fretta: abbinalo a INT o equipaggiamento da mana.' },
    cha: { does: 'Influenza oltre il braccio armato. I servitori colpiscono più forte, i negozi vendono a meno e le missioni pagano di più.', fights: 'Per punto: +{minion}% danno dei servitori, {disc}% di sconto nei negozi (max {capDisc}%), +{reward}% ricompensa delle missioni e più scelte di dialogo.', synergy: 'Le build da evocatore e da compagno animale prendono il danno da CAR. L\'oro risparmiato nei negozi paga forgiatura e abilità.' },
    damage: { does: 'Un attacco base prima di critici e armatura: 6 + 1,6 × l\'attributo della tua arma, scalato da livello ed equipaggiamento.', fights: 'Le abilità applicano la propria percentuale alla stessa potenza. Armatura o resistenza poi la riducono; critici e colpi alle spalle (+25%) la aumentano.', synergy: 'Abbina arma e attributo: FOR per spade, asce e martelli, DES per pugnali, INT per bastoni e bacchette, TEC per armi da fuoco e cannoni.' },
    health: { does: 'Quanto sopporti prima di cadere: {hpBase} + {hpLevel} per livello + {hp} per punto di VIG, più l\'equipaggiamento.', fights: 'Armatura e resistenza riducono ogni colpo; la salute decide quanti ne sopravvivi. A 0 cadi.', synergy: 'Rigenerazione e furto vitale valgono di più con una riserva ampia, e l\'armatura fa durare ogni punto di salute più a lungo.' },
    mana: { does: 'Paga le abilità attive: 30 + {manaLevel} per livello + {mana} per punto di INT, più l\'equipaggiamento.', fights: 'Senza mana funzionano solo gli attacchi base. Si ricarica da solo, più in fretta con livello e INT.', synergy: 'La riduzione di ricarica te lo fa consumare più in fretta; sconti di mana e rigenerazione INT tengono il passo.' },
    armor: { does: 'Riduce il danno fisico di armatura ÷ (armatura + 60 + 12 × livello dell\'attaccante).', fights: 'I nemici di livello più alto passano l\'armatura più facilmente. Non riduce mai il danno magico o elementale, e gli effetti che spezzano l\'armatura la abbassano.', synergy: 'FOR fa valere di più le piastre, VIG aggiunge armatura fissa e i bonus percentuali di armatura moltiplicano il totale.' },
    resist: { does: 'Riduce il danno non fisico (fuoco, gelo, sacro, magia) di questa percentuale.', fights: 'Incantesimi ed esplosioni elementali ignorano l\'armatura; solo resistenza e riduzione del danno li riducono. Non aiuta mai contro i colpi d\'arma.', synergy: 'Abbinala all\'armatura per una copertura completa. Solo INT la aumenta: {res}% per punto (max {capRes}%).' },
    crit: { does: 'La probabilità che un attacco o un\'abilità sia critico e faccia il tuo danno critico: 5% + {crit}% per punto di DES (max {capCrit}%).', fights: 'Il danno nel tempo non può essere critico. Un colpo dalla bomba fumogena è sempre critico.', synergy: 'Vale di più con molto danno critico (TEC) e attacchi veloci (DES); alcuni equipaggiamenti danno probabilità di critico solo agli incantesimi.' },
    critDamage: { does: 'Quanto fa un critico: 150% + {cd}% per punto di TEC (max {capCritDmg}%).', fights: 'Moltiplica tutto il colpo, prima che armatura e resistenza prendano la loro parte.', synergy: 'Inutile senza probabilità di critico (DES): le due si moltiplicano.' },
    attackSpeed: { does: 'Quanto veloce attacchi: 100% + {as}% per punto di DES (max {capAs}%), oltre al ritmo proprio dell\'arma.', fights: 'Più colpi significano più danno, più tiri di critico e più effetti al colpo come il furto vitale. Le armi pesanti colpiscono più lentamente.', synergy: 'Pugnali e pistole ci guadagnano di più; la probabilità di critico moltiplica i colpi extra.' },
    moveSpeed: { does: 'Quanto veloce corri: 4,3 × (1 + {ms}% per punto di DES), fino a ×{capMs}.', fights: 'Schiva gli attacchi segnalati, tieni a distanza i nemici in mischia, raggiungi le spalle del nemico (+25% di danno) e scappa. Rallentamenti e stordimenti la riducono.', synergy: 'Ottima con armi a distanza e pugnali; equipaggiamento di velocità ed elisir si sommano a DES.' },
    cdr: { does: 'Accorcia la ricarica di ogni abilità di questa percentuale: {cdr}% per punto di TEC (max {capCdr}%).', fights: 'Più lanci per scontro e combo più rapide. Non rende le abilità più economiche: il mana le paga comunque.', synergy: 'Abbinala a INT per il mana. Le abilità potenti con ricarica lunga ne guadagnano di più.' },
    block: { does: 'Probabilità di parare un colpo d\'arma fisico: {block}% per punto di FOR più equipaggiamento (max {capBlock}%).', fights: 'Una parata riduce quel colpo al 40% del danno, e l\'armatura si applica ancora dopo. Abilità, danni nel tempo e magia non si parano, e non si para da storditi.', synergy: 'Scudi e FOR; alcuni equipaggiamenti rimandano il danno quando pari. Si somma a schivata e armatura.' },
    dodge: { does: 'Probabilità di evitare del tutto un colpo d\'arma. Nessun attributo la aumenta: solo equipaggiamento e passive (max {capDodge}%).', fights: 'Una schivata non infligge alcun danno, e alcuni equipaggiamenti danno velocità dopo. Non si schiva da storditi o congelati.', synergy: 'Si tira prima della parata, quindi le due si sommano; l\'armatura copre ciò che passa.' },
    hpRegen: { does: 'Salute recuperata ogni secondo: {hpRegen} per punto di VIG, più l\'equipaggiamento.', fights: 'Un filo lento: conta nei combattimenti lunghi e quando sei ferito e non ancora curato.', synergy: 'Pozioni e furto vitale curano a raffiche; la rigenerazione è il pavimento costante sotto di essi.' },
  },
  quickSell: { title: 'Vendita rapida', lead: 'Svuotare la borsa un pezzo alla volta? Vendi subito:', click: 'Clic', shift: 'Vendi il pezzo all\'istante, senza passaggi extra.', toggle: 'Attivala sopra la borsa e ogni tocco su un pezzo lo vende.', undo: 'Hai venduto troppo? Ricompralo dalla fila del riacquisto finché non lasci il negozio. L\'equipaggiamento indossato non si vende mai.', space: 'Premi Spazio per chiudere', hint: 'Maiusc + clic su un pezzo per venderlo subito' },
  arenaStart: { title: 'Da dove inizi?', lead: 'Il tuo record nel colosseo è l\'ondata {best}. Iniziare più avanti o dall\'inizio?', why: 'L\'ondata consigliata dipende dalla tua ondata migliore, dai tuoi attributi, dalle abilità di alto livello e dalle passive.', from: 'Inizia dall\'ondata {n}', fromOne: 'Dall\'ondata 1' },
  sheet: {
    points: '{n} punti da spendere',
    raise: 'Aumenta {attr}',
    maxLevel: 'Livello massimo raggiunto',
    next: 'Prossimo punto:'
  },
  heroChoice: {
    clickToStart: 'Clicca per iniziare',
    tapToStart: 'Tocca per iniziare',
    title: 'Scegli il tuo eroe',
    boy: 'Gioca col ragazzo',
    girl: 'Gioca con la ragazza',
    switch: 'Il tuo eroe'
  },
  skills: {
    active: 'Abilità attive',
    passive: 'Abilità passive',
    known: 'Apprese',
    none: 'Ancora niente di appreso. Trova un maestro in città.',
    emptySlot: 'Slot vuoto {n}',
    slotLocked: 'Bloccato: si apre al livello {n}',
    equip: 'Assegna',
    remove: 'Rimuovi',
    unmet: 'Non ne soddisfi più i requisiti.',
    how: 'Tocca un’abilità, poi uno slot, oppure trascinala lì. Trascinala fuori da uno slot per toglierla.',
    howSlot: 'Ora tocca uno slot per inserirla.',
    classCount: '{cls}: {n} di {total} apprese',
    filter: { button: 'Filtro', title: 'Risultati del filtro', found: 'Corrispondenze: {n}', none: 'Nessuna abilità corrisponde al filtro.', clear: 'Azzera', type: 'Tipo', scales: 'Scala con' },
    hint: {
      find: 'Trova l’insegnante',
      met: 'Imparala da {name} a {place}.',
      unmet: 'Un maestro di {place} la insegna.'
    }
  },
  class: {
    // ── The prestige classes (afterplay phase 10) ──
    'demonhunter': { 'name': "Cacciatore di demoni", 'desc': "Ombra e luce sacra, votate a una sola preda. Marchia i demoni, e i marchiati cadono in fretta." },
    'dragoon': { 'name': "Dragone", 'desc': "Vento sotto gli stivali, uno scudo al braccio. Balza dal cielo e infilza intere file." },
    'hexsmith': { 'name': "Fabbro del maleficio", 'desc': "Arte dell'etere nutrita di sangue. Costruisce torrette che prosciugano il nemico per curare il fabbro." },
    'tidecaller': { 'name': "Richiamamaree", 'desc': "Gelo ed elementi, versati nel mare. Onde che respingono e inzuppano i nemici." },
    aegis: {
      name: 'Cavaliere dell’Egida',
      desc: 'Scudo e acciaio sacro. Incassa i colpi perché nessun altro debba farlo.'
    },
    shadow: {
      name: 'Lama d’Ombra',
      desc: 'Esce dal buio, colpisce alle spalle e sparisce.'
    },
    pyro: {
      name: 'Piromante',
      desc: 'Il fuoco risponde a ogni domanda. Bruciali, poi falli esplodere.'
    },
    sovereign: {
      name: 'Gran Sovrano',
      desc: 'Perché combattere da soli? Evoca le guardie e comandale.'
    },
    chrono: {
      name: 'Cronotessitore',
      desc: 'Ferma i nemici nel tempo, accelera gli alleati e annulla gli errori.'
    },
    blood: {
      name: 'Alchimista del Sangue',
      desc: 'Paga il potere in salute, poi se la riprende bevendola dal nemico.'
    },
    aether: {
      name: 'Etere-Tech',
      desc: 'Pistole, torrette e un indicatore di calore. Sfiatalo prima che ti blocchi.'
    },
    geo: {
      name: 'Geomante',
      desc: 'Alza muri e spuntoni, e spacca il terreno stesso.'
    },
    windrunner: {
      name: 'Corrivento',
      desc: 'Un arco e il vento alle spalle. Tira, scatta e non fermarti mai.'
    },
    frostwarden: {
      name: 'Custode del Gelo',
      desc: 'Una lama di ghiaccio e un cuore freddo. Rallentali, congelali, poi frantumali.'
    },
    lightbringer: {
      name: 'Portatore di Luce',
      desc: 'Luce che cura gli amici e acceca i nemici. Restaci dentro e niente potrà fermarti.'
    },
    beastcaller: {
      name: 'Signore delle Bestie',
      desc: 'Un branco di lupi, un orso e un falco combattono al tuo fianco. Chiamali e comandali.'
    },
    elementalist: {
      name: 'Elementalista',
      desc: 'Fuoco, gelo, fulmine e pietra. Combinali, e ognuno innesca il successivo.'
    },
    soulwarden: {
      name: 'Custode delle Anime',
      desc: 'I nemici sconfitti risorgono come spiriti amici, combattono al tuo fianco e poi tornano a riposare.'
    },
    ironmonk: {
      name: 'Monaco di Ferro',
      desc: 'Mani nude, piedi veloci. Ogni colpo accumula chi; spendilo tutto in un unico colpo possente.'
    },
    bard: {
      name: 'Bardo',
      desc: 'Canzoni che rinforzano la tua squadra e melodie che addormentano l’altra o la mettono contro se stessa.'
    }
  },
  skill: {
    // ── The prestige classes (afterplay phase 10) ──
    'timeShear': { 'name': "Cesoia temporale", 'desc': "Squarcia il tempo in un punto: {dmg}% di danni di Intelligenza entro {radius} m e {slow}% di rallentamento per {dur}s." },
    'temporalMastery': { 'name': "Maestria temporale", 'desc': "{cdr}% di ricarica in meno e +{dodge}% di schivata." },
    'echoVolley': { 'name': "Salva d’eco", 'desc': "Un’esplosione temporale da {dmg}% di danni di Intelligenza entro {radius} m; dopo {delay}s un’eco la ripete al {echo}% della potenza." },
    'stasisField': { 'name': "Campo di stasi", 'desc': "Congela tutto entro {radius} m per {stun}s; i nemici subiscono il {vuln}% di danni in più per {dur}s." },
    'eternalMoment': { 'name': "Istante eterno", 'desc': "+{crit}% di critico degli incantesimi e {cdr}% di ricarica in meno." },
    'timeCollapse': { 'name': "Collasso temporale", 'desc': "Dopo {delay}s il tempo si ripiega su un punto: {dmg}% di danni di Intelligenza entro {radius} m e {stun}s di stordimento." },
    'bloodTide': { 'name': "Marea di sangue", 'desc': "Costa il {hp}% della tua salute. Un’onda cremisi: {dmg}% di danni di Vigore entro {radius} m; curi il {heal}% dei danni inflitti." },
    'crimsonVigor': { 'name': "Vigore cremisi", 'desc': "+{hp}% di salute massima e +{regen} di salute al secondo." },
    'leechingMist': { 'name': "Nebbia sanguisuga", 'desc': "Costa il {hp}% della tua salute. Una nebbia di sangue: {dmg}% di danni di Intelligenza entro {radius} m, sanguinamento del {bleed}% in {dur}s; curi il {heal}% dei danni inflitti." },
    'sanguineAegis': { 'name': "Egida sanguigna", 'desc': "Costa il {hp}% della tua salute. Uno scudo pari al {shield}% della tua salute e {def}% di danni subiti in meno per {dur}s." },
    'bloodPact': { 'name': "Patto di sangue", 'desc': "+{dmg}% di danni sotto il 30% di salute e {reduce}% di danni subiti in meno." },
    'exsanguinate': { 'name': "Dissanguare", 'desc': "Costa il {hp}% della tua salute. Prosciuga un nemico: {dmg}% di danni di Intelligenza e sanguinamento del {bleed}% in {dur}s; ti cura del {heal}% della tua salute." },
    'plasmaCannon': { 'name': "Cannone al plasma", 'desc': "Un proiettile al plasma: {dmg}% di danni di Abilità entro {radius} m. Genera {heat} di calore." },
    'overclock': { 'name': "Overclock", 'desc': "+{dmg}% di danni e {cdr}% di ricarica in meno." },
    'droneSwarm': { 'name': "Sciame di droni", 'desc': "Droni ti circondano: {dmg}% di danni di Abilità entro {radius} m, {hits} volte. Genera {heat} di calore." },
    'gravityWell': { 'name': "Pozzo gravitazionale", 'desc': "Un pozzo gravitazionale: {dmg}% di danni di Abilità entro {radius} m, {slow}% di rallentamento per {dur}s e {stun}s di stordimento." },
    'quantumLens': { 'name': "Lente quantica", 'desc': "+{crit}% di probabilità critica e +{critDmg}% di danni critici." },
    'ionStorm': { 'name': "Tempesta ionica", 'desc': "Una tempesta di fulmini su {radius} m: {strikes} colpi da {dmg}% di danni di Abilità, ognuno stordisce {stun}s." },
    'aftershock': { 'name': "Scossa di assestamento", 'desc': "Il suolo trema: {dmg}% di danni di Forza entro {radius} m e {slow}% di rallentamento per {dur}s." },
    'graniteSoul': { 'name': "Anima di granito", 'desc': "+{armor}% di armatura e +{hp}% di salute massima." },
    'crystalLance': { 'name': "Lancia di cristallo", 'desc': "Una lancia di cristallo da {dmg}% di danni di Forza; il nemico subisce il {vuln}% di danni in più per {dur}s." },
    'mountainsEmbrace': { 'name': "Abbraccio della montagna", 'desc': "Uno scudo di pietra pari al {shield}% della tua salute e {def}% di danni subiti in meno per {dur}s." },
    'worldShaper': { 'name': "Plasmatore del mondo", 'desc': "+{boss}% di danni ai boss e {reduce}% di danni subiti in meno." },
    'cataclysmQuake': { 'name': "Sisma cataclismatico", 'desc': "La terra si spezza {hits} volte: {dmg}% di danni di Forza entro {radius} m ciascuna; la prima stordisce {stun}s." },
    'zephyrBarrage': { 'name': "Raffica di zefiro", 'desc': "Una pioggia di frecce su un punto: {dmg}% di danni abilità entro {radius} m e {slow}% di rallentamento per {dur}s." },
    'tailwindSoul': { 'name': "Anima del vento in poppa", 'desc': "+{move}% di velocità di movimento e +{speed}% di velocità d’attacco." },
    'cycloneRip': { 'name': "Squarcio del ciclone", 'desc': "Un vortice si scatena attorno a te: {dmg}% di danni destrezza entro {radius} m, i nemici volano in aria per {air}s." },
    'galeVeil': { 'name': "Velo di burrasca", 'desc': "Il vento ti avvolge: +{haste}% di velocità di movimento e {def}% di danni subiti in meno per {dur}s." },
    'stormsEye': { 'name': "Occhio della tempesta", 'desc': "+{crit}% di probabilità di critico e +{boss}% di danni contro i boss." },
    'hurricaneRain': { 'name': "Pioggia d’uragano", 'desc': "Un uragano di frecce su {radius} m: {strikes} raffiche da {dmg}% di danni abilità, ognuna scaglia i nemici in aria per {air}s." },
    'glacierSlam': { 'name': "Schianto del ghiacciaio", 'desc': "Colpisci il suolo: {dmg}% di danni gelo forza entro {radius} m e {slow}% di rallentamento per {dur}s." },
    'permafrostSoul': { 'name': "Anima del permafrost", 'desc': "+{bonus}% di danni contro i nemici gelati e {reduce}% di danni subiti in meno." },
    'iceComet': { 'name': "Cometa di ghiaccio", 'desc': "Una cometa di ghiaccio colpisce un nemico: {dmg}% di danni gelo intelligenza entro {radius} m e {freeze}s di congelamento." },
    'frozenBulwark': { 'name': "Baluardo gelato", 'desc': "Uno scudo pari al {shield}% della tua salute e {def}% di danni subiti in meno per {dur}s." },
    'winterbound': { 'name': "Legato all’inverno", 'desc': "Stordimenti più brevi del {cut}% e +{hp}% di salute massima." },
    'whiteout': { 'name': "Bufera bianca", 'desc': "Una bufera entro {radius} m: {dmg}% di danni gelo intelligenza e {freeze}s di congelamento." },
    'divineSmite': { 'name': "Punizione divina", 'desc': "Punisci un nemico con {dmg}% di danni sacri intelligenza; infligge {weaken}% di danni in meno per {dur}s." },
    'radiantAura': { 'name': "Aura radiosa", 'desc': "+{heal}% di potere curativo e {reduce}% di danni subiti in meno." },
    'cleansingNova': { 'name': "Nova purificatrice", 'desc': "Un’onda di luce: gli alleati entro {radius} m recuperano il {heal}% della loro salute; i nemici subiscono {dmg}% di danni sacri carisma." },
    'consecration': { 'name': "Consacrazione", 'desc': "Consacra il suolo per {dur}s: ogni secondo {dmg}% di danni sacri intelligenza entro {radius} m, e recuperi il {heal}% della tua salute finché ci stai sopra." },
    'zealotsFaith': { 'name': "Fede dello zelota", 'desc': "+{crit}% di probabilità di critico degli incantesimi e +{heal}% di potere curativo." },
    'solarJudgment': { 'name': "Giudizio solare", 'desc': "Dopo {delay}s il sole cade su un punto: {dmg}% di danni sacri intelligenza entro {radius} m; i nemici infliggono {weaken}% di danni in meno per {dur}s." },
    'rendingPounce': { 'name': "Balzo dilaniante", 'desc': "Balza su un nemico: {dmg}% di danni carisma e sanguinamento del {bleed}% in {dur}s." },
    'primalBond': { 'name': "Legame primordiale", 'desc': "Le tue bestie hanno +{hp}% di salute e +{dmg}% di danni." },
    'thunderStampede': { 'name': "Carica del tuono", 'desc': "Una mandria carica in linea: {dmg}% di danni carisma, i nemici cadono a terra per {down}s." },
    'summonPack': { 'name': "Chiama il branco", 'desc': "Evoca {wolves} lupi e {bears} orso che combattono per {dur}s." },
    'apexPredator': { 'name': "Predatore supremo", 'desc': "Le tue bestie attaccano il {speed}% più veloci e infliggono +{dmg}% di danni." },
    'spiritOfTheWild': { 'name': "Spirito della natura", 'desc': "Per {dur}s tu e il tuo branco entro {radius} m siete curati del tutto, infliggete +{atk}% di danni e vi muovete il {move}% più veloci." },
    'pyroclasm': { 'name': "Piroclasma", 'desc': "Il fuoco erutta in un punto: {dmg}% di danni intelligenza entro {radius} m, brucia per il {burn}% in {burnDur}s." },
    'elementalAttunement': { 'name': "Sintonia elementale", 'desc': "+{crit}% di probabilità di critico degli incantesimi e +{dmg}% di danni." },
    'stormcall': { 'name': "Richiamo della tempesta", 'desc': "Una tempesta su {radius} m: {strikes} fulmini da {dmg}% di danni intelligenza, ognuno stordisce per {stun}s." },
    'primordialSurge': { 'name': "Ondata primordiale", 'desc': "Gli elementi ti rispondono: +{atk}% di danni e +{haste}% di velocità di movimento per {dur}s." },
    'arcaneMastery': { 'name': "Maestria arcana", 'desc': "Ricariche più brevi del {cdr}% e incantesimi più economici del {mana}%." },
    'elementalCataclysm': { 'name': "Cataclisma elementale", 'desc': "Fuoco e ghiaccio insieme entro {radius} m: {dmg}% di danni intelligenza, brucia per il {burn}% in {burnDur}s e {freeze}s di congelamento." },
    'soulRend': { 'name': "Strappo dell’anima", 'desc': "Strappa l’anima di un nemico: {dmg}% di danni intelligenza e {fear}s di paura." },
    'graveBond': { 'name': "Legame della tomba", 'desc': "I tuoi spiriti hanno +{hp}% di salute e +{dmg}% di danni." },
    'spectralLegion': { 'name': "Legione spettrale", 'desc': "Risveglia fino a {max} nemici caduti entro {radius} m come spiriti per {life}s." },
    'wailOfTheDamned': { 'name': "Lamento dei dannati", 'desc': "Un lamento entro {radius} m: {dmg}% di danni intelligenza, {fear}s di paura, e i nemici infliggono {weaken}% di danni in meno per {dur}s." },
    'eternalVigil': { 'name': "Veglia eterna", 'desc': "Ricariche più brevi del {cdr}% e {reduce}% di danni subiti in meno." },
    'reapersHarvest': { 'name': "Mietitura del mietitore", 'desc': "Una mietitura entro {radius} m: {dmg}% di danni intelligenza, recuperi il {heal}% della tua salute per ogni nemico colpito, e fino a {max} nemici caduti si rialzano come spiriti per {life}s." },
    'dragonFist': { 'name': "Pugno del drago", 'desc': "Un colpo fulmineo da {dmg}% di danni destrezza. Genera {chi} chi." },
    'stillWaters': { 'name': "Acque quiete", 'desc': "+{dodge}% di schivata e {reduce}% di danni subiti in meno." },
    'stormOfBlows': { 'name': "Tempesta di colpi", 'desc': "Una tempesta di colpi entro {radius} m: {hits} colpi da {dmg}% di danni destrezza. Genera {chi} chi." },
    'diamondBody': { 'name': "Corpo di diamante", 'desc': "Uno scudo pari al {shield}% della tua salute e {def}% di danni subiti in meno per {dur}s." },
    'zenMind': { 'name': "Mente zen", 'desc': "+{crit}% di probabilità di critico e ricariche più brevi del {cdr}%." },
    'celestialPalm': { 'name': "Palmo celeste", 'desc': "Spendi tutto il chi in un palmo: {dmg}% di danni destrezza entro {radius} m, +{per}% per ogni chi speso, e i nemici cadono a terra per {down}s." },
    'discordantChord': { 'name': "Accordo dissonante", 'desc': "Un accordo stridente entro {radius} m: {dmg}% di danni carisma; i nemici infliggono {weaken}% di danni in meno per {dur}s." },
    'bravura': { 'name': "Bravura", 'desc': "I canti durano il {pct}% in più e le ricariche sono più brevi del {cdr}%." },
    'anthemOfWar': { 'name': "Inno di guerra", 'desc': "Un canto di guerra di {dur}s: tu e gli alleati entro {radius} m infliggete +{dmg}% di danni e vi muovete il {speed}% più veloci." },
    'sirenSong': { 'name': "Canto di sirena", 'desc': "Un canto ammaliante entro {radius} m: {dmg}% di danni carisma, e i nemici sono ammaliati per {charm}s." },
    'maestro': { 'name': "Maestro", 'desc': "+{dmg}% di danni e canti più lunghi del {pct}%." },
    'magnumOpus': { 'name': "Capolavoro", 'desc': "Un canto di {dur}s: gli alleati entro {radius} m ottengono +{buff}% di velocità, danni e difesa. L’ultimo accordo infligge {dmg}% di danni carisma e ammalia i nemici per {charm}s." },
    'earthsplitter': { 'name': "Spaccaterra", 'desc': "Colpisci il suolo: {dmg}% di danni di Forza entro {radius} m, stordimento di {stun}s e una forte spinta." },
    'ironResolve': { 'name': "Volontà di ferro", 'desc': "+{hp}% di salute massima e {reduce}% di danni subiti in meno." },
    'guardiansVow': { 'name': "Voto del guardiano", 'desc': "Uno scudo pari al {shield}% della tua salute e {def}% di danni subiti in meno per {dur}s." },
    'judgmentHammer': { 'name': "Martello del giudizio", 'desc': "Un colpo schiacciante da {dmg}% di danni di Forza: ti cura del {heal}% della salute e indebolisce il nemico del {weak}% per {dur}s." },
    'undyingBastion': { 'name': "Bastione immortale", 'desc': "+{block}% di probabilità di parata e {reduce}% di danni subiti in meno sotto il 30% di salute." },
    'crusadersWrath': { 'name': "Ira del crociato", 'desc': "Per {dur}s: +{atk}% di danni e {steal}% di furto di vita." },
    'phantomRush': { 'name': "Assalto fantasma", 'desc': "Compari alle spalle di un nemico: {dmg}% di danni di Destrezza, poi un sanguinamento del {bleed}% in {dur}s." },
    'predatorsInstinct': { 'name': "Istinto del predatore", 'desc': "+{crit}% di probabilità critica e +{critDmg}% di danni critici." },
    'bladeVortex': { 'name': "Vortice di lame", 'desc': "Una tempesta di lame: {dmg}% di danni di Destrezza entro {radius} m, colpito {hits} volte." },
    'veilOfNight': { 'name': "Velo della notte", 'desc': "Svanisci per {dur}s con +{haste}% di velocità; il primo colpo dall’ombra infligge +{bonus}%." },
    'deathsLegacy': { 'name': "Eredità della morte", 'desc': "+{back}% di danni alle spalle e +{dodge}% di schivata." },
    'execution': { 'name': "Esecuzione", 'desc': "Un colpo mortale da {dmg}% di danni di Destrezza, {exec}% in più contro un nemico sotto il {low}% di salute." },
    'infernoWave': { 'name': "Onda infernale", 'desc': "Un’onda di fuoco: {dmg}% di danni di Intelligenza entro {radius} m e una bruciatura del {burn}% in {burnDur}s." },
    'emberHeart': { 'name': "Cuore di brace", 'desc': "+{dmg}% di danni, e le tue bruciature sono più forti del {burn}%." },
    'sunSpear': { 'name': "Lancia del sole", 'desc': "Una lancia di luce solare: {dmg}% di danni di Intelligenza entro {radius} m dal bersaglio e una bruciatura del {burn}% in {burnDur}s." },
    'ashenVeil': { 'name': "Velo di cenere", 'desc': "Uno scudo pari al {shield}% della tua salute per {dur}s, mentre i nemici entro {radius} m subiscono {dmg}% di danni di Intelligenza." },
    'moltenCore': { 'name': "Nucleo fuso", 'desc': "+{crit}% di probabilità critica degli incantesimi e {cdr}% di ricarica in meno." },
    'supernova': { 'name': "Supernova", 'desc': "Dopo {delay}s la stella esplode: {dmg}% di danni di Intelligenza entro {radius} m e una bruciatura del {burn}% in {burnDur}s." },
    'standardBearer': { 'name': "Alfiere", 'desc': "I servitori entro {radius} m recuperano il {heal}% della salute e infliggono +{atk}% di danni per {dur}s." },
    'crownedPresence': { 'name': "Presenza incoronata", 'desc': "+{dmg}% di danni e +{hp}% di salute dei servitori." },
    'summonVanguard': { 'name': "Evoca l’avanguardia", 'desc': "Evoca {max} guardie d’avanguardia che combattono per {dur}s." },
    'decreeOfSilence': { 'name': "Decreto del silenzio", 'desc': "I nemici entro {radius} m sono storditi per {stun}s e indeboliti del {weak}% per {dur}s." },
    'eternalCourt': { 'name': "Corte eterna", 'desc': "+{speed}% di velocità d’attacco e +{dmg}% di danni dei servitori; un servitore caduto ti cura del {heal}%." },
    'imperialAscension': { 'name': "Ascesa imperiale", 'desc': "Per {dur}s tu e i tuoi servitori entro {radius} m infliggete +{atk}% di danni e subite {def}% in meno." },
    'locked': "Bloccato finché il Re Demone non cadrà.",
    'huntersMark': { 'name': "Marchio del cacciatore", 'desc': "Un dardo sacro per {dmg}% di danni di Destrezza. Per {dur} s il bersaglio subisce {vuln}% di danni in più, un demone {demon}%." },
    'demonsBane': { 'name': "Flagello dei demoni", 'desc': "+{bane}% di danni ai demoni e {ward}% di danni in meno da loro." },
    'silverVolley': { 'name': "Raffica d'argento", 'desc': "Dardi d'argento in linea: {dmg}% di danni di Destrezza, +{bane}% a demoni e nemici marchiati." },
    'skyfallLeap': { 'name': "Caduta celeste", 'desc': "Balza fuori portata per {air} s, poi ricadi: {dmg}% di danni di Forza entro {radius} m, nemici atterrati." },
    'dragonBlood': { 'name': "Sangue di drago", 'desc': "+{boss}% di danni ai boss, +{hp}% di salute massima, e niente ti respinge." },
    'dragonLance': { 'name': "Lancia del drago", 'desc': "Un affondo di lancia in linea: {dmg}% di danni di Destrezza a ogni nemico colpito." },
    'hexTurret': { 'name': "Torretta maledetta", 'desc': "Costruisci una torretta per {dur} s. Ogni secondo prosciuga il nemico più vicino entro {radius} m per {dmg}% di danni di Tecnica; ne recuperi il {drain}%." },
    'soulForge': { 'name': "Forgia delle anime", 'desc': "+{hp}% di salute massima, {regen} di salute al secondo e subisci {reduce}% di danni in meno." },
    'hexBolt': { 'name': "Dardo maledetto", 'desc': "Paga {hp}% di salute: un dardo per {dmg}% di danni di Tecnica. Ne recuperi il {heal}% e il nemico infligge {weak}% di danni in meno per {dur} s." },
    'tidalWave': { 'name': "Maremoto", 'desc': "Un'onda in linea: {dmg}% di danni di Intelligenza, nemici respinti e inzuppati ({slow}% di rallentamento per {dur} s)." },
    'seaborn': { 'name': "Figlio del mare", 'desc': "+{bonus}% di danni ai nemici gelati, {reduce}% di danni subiti in meno, +{move}% di velocità." },
    'undertow': { 'name': "Risacca", 'desc': "Un gorgo per {dur} s: {dmg}% di danni di Intelligenza in totale entro {radius} m. Attira i nemici e li rallenta del {slow}%." },
    'bastionWall': { 'name': "Muro del Bastione", 'desc': "Per {dur} s ogni nemico entro {radius} m deve attaccarti e subisci il {def}% in meno. Poi la luce infligge {dmg}% di Forza +{back}% dei colpi subiti." },
    'thousandCuts': { 'name': "Mille Tagli", 'desc': "Scatta tra i nemici entro {radius} m colpendo {hits} volte, ogni colpo per {dmg}% di danni da Destrezza. Un boss subisce un solo colpo. Niente può colpirti mentre tagli." },
    'cinderSun': { 'name': "Sole di cenere", 'desc': "Un sole morente si frantuma per {dur} s: {meteors} frammenti ardenti, ognuno per {dmg}% di danni da Intelligenza." },
    'royalLegion': { 'name': "Legione reale", 'desc': "Chiama la legione per {dur} s: {archers} arcieri, {guards} guardie e {mages} maghi da battaglia." },
    'stoppedHour': { 'name': "Ora fermata", 'desc': "Ferma l'ora entro {radius} m per {dur} s. Quando riparte, ogni nemico subisce {dmg}% di danni da Intelligenza." },
    'redCovenant': { 'name': "Patto rosso", 'desc': "Prendi il {pct}% della vita di ogni nemico entro {radius} m. Ne recuperi il {heal}%." },
    'orbitalLance': { 'name': "Lancia orbitale", 'desc': "Una lancia di luce dal cielo brucia dove miri: {dmg}% di danni da Abilità in {dur} s." },
    'tectonicHeart': { 'name': "Cuore tettonico", 'desc': "Il cuore della terra si spacca: {dmg}% di danni da Forza a tutto ciò che è vicino, e macerie che rallentano per {dur} s." },
    'eyeOfTheGale': { 'name': "Occhio della burrasca", 'desc': "Una tempesta di frecce per {dur} s: {dmg}% di danni da Abilità in totale e {slow}% di rallentamento." },
    'endlessWinter': { 'name': "Inverno senza fine", 'desc': "Un inverno senza fine esplode da te: {dmg}% di danni da Intelligenza entro {radius} m, congelando tutti per {freeze} s." },
    'dawnbreak': { 'name': "Aurora nascente", 'desc': "Diventa l'alba per {dur} s: ogni secondo, {dmg}% di danni da Intelligenza entro {radius} m e cura del {heal}%." },
    'alphasCall': { 'name': "Richiamo dell'alfa", 'desc': "{wolves} lupi rispondono e corrono con te per {dur} s. Tutto il branco infligge +{dmg}% di danni e va il {move}% più veloce." },
    'prismStorm': { 'name': "Tempesta prismatica", 'desc': "Per {dur} s infuriano i quattro elementi: {strikes} colpi da {dmg}% di Intelligenza che si innescano a vicenda." },
    'ferryman': { 'name': "Traghettatore", 'desc': "Per {dur} s ogni nemico che cade vicino a te risorge come tuo spirito, e gli spiriti infliggono il {atk}% in più." },
    'unmovingMountain': { 'name': "Montagna immobile", 'desc': "Consuma tutto il chi: una montagna crolla per {dmg}% di danni da Destrezza, +{per}% per chi, e atterra i nemici." },
    'encore': { 'name': "Bis", 'desc': "Ancora una volta per {dur} s (+{buff}% velocità, danni, Difesa), poi l'ultimo accordo: {dmg}% di Carisma, nemici ammaliati." },
    kind: {
      active: 'Attiva',
      passive: 'Passiva'
    },
    cooldown: 'Ricarica: {n}s',
    mana: '{n} mana',
    hpCost: '{n}% salute',
    heat: '+{n} calore',
    aimed: 'Trascina per mirare',
    shieldSlam: {
      name: 'Colpo di scudo',
      desc: 'Travolgi il bersaglio: {dmg}% di danno da Forza e stordimento per {stun}s.'
    },
    aegisAura: {
      name: 'Aura dell’Egida',
      desc: '+{armor}% Armatura, e il danno fisico subito è ridotto del {reduce}%.'
    },
    radiantStrike: {
      name: 'Colpo radioso',
      desc: 'Un colpo sacro da {dmg}% di danno da Forza che ti cura del {heal}% del danno inflitto.'
    },
    fortitude: {
      name: 'Tempra',
      desc: 'Un colpo che supera il {hit}% della tua salute ti dà uno scudo pari al {shield}% di essa per {dur}s. Una volta ogni {icd}s.'
    },
    tauntingCry: {
      name: 'Grido di sfida',
      desc: 'I nemici entro {radius} m ti attaccano per {dur}s. Nel frattempo ottieni {def}% di Difesa.'
    },
    holyBastion: {
      name: 'Bastione sacro',
      desc: 'Invulnerabile per {dur}s. Chi ti attacca subisce il {reflect}% del proprio danno.'
    },
    shadowstep: {
      name: 'Passo d’ombra',
      desc: 'Compari alle spalle del bersaglio e pugnalalo: {dmg}% di danno da Destrezza.'
    },
    lethality: {
      name: 'Letalità',
      desc: '+{crit}% probabilità di Critico e +{critDmg}% danno Critico.'
    },
    venomousBlade: {
      name: 'Lama velenosa',
      desc: 'Per {dur}s i tuoi attacchi avvelenano: {poison}% della Destrezza in {over}s, cumulabile {stacks} volte.'
    },
    evasion: {
      name: 'Evasione',
      desc: '+{dodge}% Schivata. Una schivata dà {haste}% di Celerità per {dur}s.'
    },
    smokeBomb: {
      name: 'Bomba fumogena',
      desc: 'Sparisci per {dur}s. Il tuo prossimo attacco dal nascondiglio infligge +{bonus}% di danno.'
    },
    danceOfBlades: {
      name: 'Danza delle lame',
      desc: 'Scatta tra i nemici entro {radius} m colpendo {hits} volte, ogni colpo per {dmg}% di danno da Destrezza. Un boss subisce un solo colpo. Mentre danzi nessuno può colpirti.'
    },
    fireball: {
      name: 'Palla di fuoco',
      desc: 'Una palla di fuoco che esplode per {dmg}% di danno da Intelligenza e brucia per un altro {burn}% in {burnDur}s.'
    },
    cauterize: {
      name: 'Cauterizzazione',
      desc: 'I nemici in fiamme ti infliggono il {reduce}% di danno in meno.'
    },
    flamePillar: {
      name: 'Pilastro di fiamme',
      desc: 'Un pilastro di fuoco erompe dove miri: {dmg}% di danno da Intelligenza in {dur}s. I nemici presi in mezzo vengono scagliati in aria.'
    },
    pyromaniac: {
      name: 'Piromane',
      desc: 'Un incantesimo critico toglie {cut}s alle tue ricariche di fuoco.'
    },
    combustion: {
      name: 'Combustione',
      desc: 'Fai detonare ogni ustione entro {radius} m: ognuna infligge subito il {pct}% del danno rimanente, come un’esplosione.'
    },
    cataclysm: {
      name: 'Cataclisma',
      desc: 'Evoca {meteors} meteore in {dur}s. Ognuna cade per {dmg}% di danno da Intelligenza.'
    },
    royalGuard: {
      name: 'Guardia reale',
      desc: 'Evoca una guardia che combatte al tuo fianco e colpisce per {dmg}% di danno da Carisma. Fino a {max} alla volta.'
    },
    inspiringPresence: {
      name: 'Presenza ispiratrice',
      desc: 'I tuoi servitori attaccano il {speed}% più in fretta e hanno il {hp}% di salute in più.'
    },
    commandFocus: {
      name: 'Ordine di carica',
      desc: 'Tutti i servitori caricano il bersaglio: +{move}% velocità di movimento e +{atk}% velocità d’attacco per {dur}s.'
    },
    sovereignsTribute: {
      name: 'Tributo del Sovrano',
      desc: 'Il {share}% del danno che subisci passa ai tuoi servitori.'
    },
    bannerOfVictory: {
      name: 'Stendardo della vittoria',
      desc: 'Pianta uno stendardo per {dur}s. Gli alleati vicini infliggono +{dmg}% di danno e rigenerano il {regen}% di salute al secondo.'
    },
    armyOfTheRealm: {
      name: 'Esercito del regno',
      desc: 'Evoca {archers} arcieri, {guards} guardie e un mago da battaglia per {dur}s.'
    },
    temporalStasis: {
      name: 'Stasi temporale',
      desc: 'Congela il bersaglio nel tempo per {dur}s. Non può agire e non può essere ferito.'
    },
    hasteField: {
      name: 'Campo di celerità',
      desc: 'Per {dur}s, tu e gli alleati vicini vi muovete il {move}% più in fretta e attaccate il {speed}% più in fretta.'
    },
    timeDistort: {
      name: 'Distorsione temporale',
      desc: 'Il {share}% del danno che subisci viene ritardato e inflitto in {over}s.'
    },
    paradoxShift: {
      name: 'Salto del paradosso',
      desc: 'Scambiati di posto con il bersaglio. Subisce {dmg}% di danno da Intelligenza e i nemici attorno restano confusi per {confuse}s.'
    },
    entropy: {
      name: 'Entropia',
      desc: 'Ogni lancio accorcia le tue ricariche del {cdr}%, cumulabile {stacks} volte.'
    },
    chronoRewind: {
      name: 'Riavvolgimento crono',
      desc: 'Torna dove ti trovavi {back}s fa, con la salute e il mana che avevi allora.'
    },
    sanguineFlask: {
      name: 'Fiala sanguigna',
      desc: 'Lancia una fiala del tuo stesso sangue: {dmg}% di danno da Vigore ad area, e armatura rotta del {shred}% per {shredDur}s. I nemici colpiti sanguinano.'
    },
    bloodTransmutation: {
      name: 'Trasmutazione del sangue',
      desc: 'Il {share}% del danno fisico che subisci ritorna come mana.'
    },
    essenceHarvest: {
      name: 'Raccolto d’essenza',
      desc: 'Prosciuga ogni nemico entro {radius} m: {dmg}% di danno da Intelligenza. Vieni curato del {heal}% di quel danno.'
    },
    hemophilia: {
      name: 'Emofilia',
      desc: 'Il drenaggio di vita è più forte del {drain}%. Colpire un nemico sanguinante ti cura del {heal}% della tua salute.'
    },
    mutagenicRage: {
      name: 'Furia mutagena',
      desc: 'Per {dur}s: +{speed}% velocità d’attacco, +{steal}% furto di vita e +{move}% velocità di movimento. I tuoi colpi fanno sanguinare i nemici.'
    },
    philosophersCrucible: {
      name: 'Crogiolo filosofale',
      desc: 'Una pozza di sangue bollente per {dur}s: {dmg}% di danno da Intelligenza ai nemici al suo interno, e ti cura finché ci resti dentro.'
    },
    aetherPistol: {
      name: 'Pistola a etere',
      desc: 'Un colpo rapido da {dmg}% di danno da Tecnica. Genera {heat} di calore.'
    },
    deployTurret: {
      name: 'Piazza torretta',
      desc: 'Piazza una torretta che spara per {dmg}% di danno da Tecnica per {dur}s. Fino a {max} alla volta.'
    },
    ventHeat: {
      name: 'Sfiato termico',
      desc: 'Scarica tutto il calore in un cono: fino a {dmg}% di danno da Tecnica; più calore, più danno.'
    },
    thermalOverload: {
      name: 'Sovraccarico termico',
      desc: 'Da surriscaldato, i tuoi colpi infliggono +{crit}% danno Critico. Il surriscaldamento blocca comunque le tue abilità per {lock}s.'
    },
    orbitalBeam: {
      name: 'Raggio orbitale',
      desc: 'Un raggio dal cielo brucia dove miri: {dmg}% di danno da Tecnica in {dur}s.'
    },
    exoSuit: {
      name: 'Esotuta',
      desc: 'Per {dur}s: +{armor}% Armatura, e i tuoi attacchi diventano razzi che infliggono {rocket}% di danno da Tecnica ad area.'
    },
    stoneSpike: {
      name: 'Spuntone di pietra',
      desc: 'Uno spuntone erompe sotto il bersaglio: {dmg}% di danno da Forza e rallentamento del {slow}% per {dur}s.'
    },
    earthBarrier: {
      name: 'Barriera di terra',
      desc: 'Alza un muro di roccia per {dur}s. Niente lo attraversa, né a piedi né sparando.'
    },
    seismicShock: {
      name: 'Scossa sismica',
      desc: 'Percuoti il terreno: {dmg}% di danno da Forza entro {radius} m, e i nemici finiscono a terra per {down}s.'
    },
    earthenSkin: {
      name: 'Pelle di terra',
      desc: 'Ottieni Armatura pari al {armor}% della tua Forza. Gli stordimenti su di te durano il {cut}% in meno.'
    },
    petrify: {
      name: 'Pietrificazione',
      desc: 'Trasforma il bersaglio in pietra per {dur}s. Quando si libera in frantumi subisce il {vuln}% di danno in più.'
    },
    tectonicRupture: {
      name: 'Frattura tettonica',
      desc: 'Squarcia il campo: {dmg}% di danno da Forza a tutto ciò che è vicino, e macerie che rallentano per {dur}s.'
    },
    scales: 'Scala con {attr}',
    shieldThrow: {
      name: 'Lancio dello scudo',
      desc: 'Il tuo scudo rimbalza su {bounces} nemici: {dmg}% di danno da Forza ciascuno. Infliggono il {weak}% in meno per {dur}s.'
    },
    shieldShove: {
      name: 'Spinta di scudo',
      desc: 'Spingi tutti quelli davanti a te per {dmg}% di danno da Forza. Volano indietro e smettono ciò che stavano facendo.'
    },
    holyChains: {
      name: 'Catene sacre',
      desc: 'Catene di luce trascinano verso di te ogni nemico entro {radius} m: {dmg}% di danno da Vigore e un rallentamento del {slow}%.'
    },
    bulwark: {
      name: 'Baluardo',
      desc: '+{block}% probabilità di Parata. Ogni parata infligge {back} danni all’attaccante.'
    },
    retribution: {
      name: 'Castigo',
      desc: 'Per {dur}s, i nemici entro {radius} m devono attaccarti. Poi la luce infligge {dmg}% di Forza +{back}% dei colpi subiti.'
    },
    unbreakable: {
      name: 'Infrangibile',
      desc: 'Sotto il {hp}% di salute, subisci il {reduce}% di danno in meno.'
    },
    starFan: {
      name: 'Ventaglio di stelle',
      desc: 'Lancia {stars} stelle d’ombra a ventaglio, ognuna per {dmg}% di danno da Destrezza.'
    },
    grapplingHook: {
      name: 'Rampino',
      desc: 'Tira a te il bersaglio per {dmg}% di danno da Destrezza e rallentalo del {slow}% per {dur}s. I nemici grossi tirano te verso di loro.'
    },
    silentStrike: {
      name: 'Colpo silenzioso',
      desc: 'I colpi alle spalle infliggono +{backstab}% di danno, e i nemici ti notano il {notice}% più tardi.'
    },
    shadowMark: {
      name: 'Marchio d’ombra',
      desc: 'Il bersaglio subisce il {vuln}% di danno in più per {dur}s, e il tuo prossimo colpo su chiunque è critico con +{bonus}%.'
    },
    bladeRhythm: {
      name: 'Ritmo delle lame',
      desc: 'I colpi critici tolgono {cut}s a ogni ricarica. +{speed}% velocità d’attacco.'
    },
    nightshadeMist: {
      name: 'Nebbia di belladonna',
      desc: 'Una nebbia velenosa per {dur}s: fino al {dmg}% di danno da Destrezza. I nemici intrappolati restano confusi per {confuse}s.'
    },
    firecracker: {
      name: 'Petardo',
      desc: 'Attacca un petardo al bersaglio. Dopo {delay}s scoppia per {dmg}% di danno da Intelligenza e brucia tutto attorno.'
    },
    fanTheFlames: {
      name: 'Ravviva le fiamme',
      desc: 'Ogni bruciatura entro {radius} m divampa il {pct}% più forte e riparte da capo. I nemici entro {push} m vengono sbalzati via.'
    },
    ringOfFire: {
      name: 'Anello di fuoco',
      desc: 'Un anello di fiamme si alza per {dur}s: fino al {dmg}% di danno da Intelligenza. I nemici all’interno sono rallentati del {slow}%.'
    },
    everflame: {
      name: 'Fiamma eterna',
      desc: 'Le tue bruciature sono più forti del {burn}%, e i tuoi incantesimi ottengono +{crit}% probabilità di Critico.'
    },
    wildfire: {
      name: 'Incendio',
      desc: 'Quando un nemico in fiamme viene sconfitto, il suo fuoco salta su ogni nemico entro {radius} m per {dur}s.'
    },
    phoenixFlight: {
      name: 'Volo della fenice',
      desc: 'Vola come una fenice lasciando una scia di fuoco: {dmg}% di danno da Intelligenza dove atterri. Cura il {regen}% al secondo per {dur}s.'
    },
    callArchers: {
      name: 'Chiama arcieri',
      desc: 'Evoca un arciere che tira da dietro di te per {dmg}% di danno da Carisma. Fino a {max} alla volta.'
    },
    royalRally: {
      name: 'Adunata reale',
      desc: 'I tuoi servitori corrono al tuo fianco e recuperano il {heal}% di salute. Tu e loro ottenete +{def}% di Difesa per {dur}s.'
    },
    warMarshal: {
      name: 'Maresciallo di guerra',
      desc: 'I tuoi servitori infliggono il {dmg}% di danno in più.'
    },
    royalDecree: {
      name: 'Decreto reale',
      desc: 'I nemici entro {radius} m devono inchinarsi: storditi per {stun}s, poi subiscono il {vuln}% di danno in più per {dur}s.'
    },
    loyalHearts: {
      name: 'Cuori leali',
      desc: 'Quando uno dei tuoi servitori cade, recuperi il {heal}% della tua salute.'
    },
    summonChampion: {
      name: 'Evoca campione',
      desc: 'Chiama il campione del regno per {dur}s: un cavaliere gigante con il {hp}% della tua salute, che colpisce per {dmg}% di Carisma.'
    },
    echoBolt: {
      name: 'Dardo d’eco',
      desc: 'Un dardo di tempo per {dmg}% di danno da Intelligenza. {delay}s dopo colpisce di nuovo per il {echo}%.'
    },
    foresight: {
      name: 'Preveggenza',
      desc: 'Vedi arrivare i colpi un attimo prima: +{dodge}% Schivata e ricariche più brevi del {cdr}%.'
    },
    timeBubble: {
      name: 'Bolla temporale',
      desc: 'Una bolla di tempo lento per {dur}s: i nemici dentro si muovono il {slow}% più piano e subiscono {dmg}% di danno da Intelligenza.'
    },
    timeLoop: {
      name: 'Ciclo temporale',
      desc: 'Dopo {dur}s il bersaglio torna di scatto dov’era: {dmg}% di danno da Intelligenza più il {echo}% di ciò che ha perso.'
    },
    frozenMoment: {
      name: 'Attimo congelato',
      desc: 'I tuoi attacchi hanno il {chance}% di probabilità di congelare il nemico nel tempo per {dur}s.'
    },
    timeStop: {
      name: 'Tempo fermo',
      desc: 'Ferma il tempo entro {radius} m per {dur}s. Quando riparte, ogni nemico subisce {dmg}% di danno da Intelligenza.'
    },
    essenceWard: {
      name: 'Scudo d’essenza',
      desc: 'Trasforma il {hp}% della tua salute in uno scudo luminoso che ne vale il {shield}%, per {dur}s.'
    },
    vitalReserve: {
      name: 'Riserva vitale',
      desc: '+{hp}% di salute massima, e recuperi {regen} di salute ogni secondo.'
    },
    enfeeblingTonic: {
      name: 'Tonico indebolente',
      desc: 'Lancia un tonico: {dmg}% di danno da Intelligenza ad area. I nemici colpiti infliggono il {weak}% di danno in meno per {dur}s.'
    },
    homunculus: {
      name: 'Omuncolo',
      desc: 'Prepara un aiutante frizzante con il {hp}% della tua salute per {dur}s. Prepararne uno nuovo ti restituisce il {back}% della sua vita.'
    },
    adrenalCatalyst: {
      name: 'Catalizzatore adrenalinico',
      desc: 'Meno salute hai, più danni infliggi: fino a +{dmg}% con il {low}% di salute o meno.'
    },
    grandTransmutation: {
      name: 'Grande trasmutazione',
      desc: 'Trasforma il {pct}% della vita dei nemici entro {radius} m in essenza. Ne recuperi il {heal}%.'
    },
    rocketJump: {
      name: 'Salto a razzo',
      desc: 'Decolla e atterra dove miri: {dmg}% di danno da Tecnica entro {radius} m. Genera {heat} di calore.'
    },
    coolantLoop: {
      name: 'Circuito refrigerante',
      desc: 'Il calore cala il {cool}% più in fretta, e le tue abilità ne generano il {cut}% in meno.'
    },
    shockGrenade: {
      name: 'Granata a shock',
      desc: 'Lancia una granata: {dmg}% di danno da Tecnica e stordimento di {stun}s entro {radius} m. Genera {heat} di calore.'
    },
    precisionOptics: {
      name: 'Ottica di precisione',
      desc: '+{crit}% probabilità di Critico. I tuoi colpi trapassano {pierce} nemico in più.'
    },
    arcCoil: {
      name: 'Bobina ad arco',
      desc: 'Un fulmine colpisce il bersaglio, poi salta su altri {jumps} nemici: {dmg}% di danno da Tecnica ciascuno. Genera {heat} di calore.'
    },
    thermalPlating: {
      name: 'Corazza termica',
      desc: 'Finché il tuo calore è a {heat} o più, subisci il {reduce}% di danno in meno.'
    },
    boulderRoll: {
      name: 'Masso rotolante',
      desc: 'Fai rotolare un masso in avanti: {dmg}% di danno da Forza a tutti sul suo percorso, che finiscono a terra per {down}s.'
    },
    bedrock: {
      name: 'Roccia viva',
      desc: 'Niente può spingerti indietro, buttarti a terra o lanciarti in aria. +{hp}% di salute massima.'
    },
    sinkhole: {
      name: 'Voragine',
      desc: 'Il terreno sprofonda e risucchia i nemici per {dur}s, poi crolla: {dmg}% di danno da Forza.'
    },
    mountainBreaker: {
      name: 'Spaccamontagne',
      desc: '+{boss}% di danno contro i boss e +{armor}% di Armatura.'
    },
    geodeShell: {
      name: 'Guscio di geode',
      desc: 'Un guscio di cristallo assorbe il {shield}% della tua salute per {dur}s, poi esplode per un massimo di {dmg}% di danno da Forza.'
    },
    crumble: {
      name: 'Sgretolamento',
      desc: 'Infliggi il {dmg}% di danno in più ai nemici rallentati, a terra o trasformati in pietra.'
    },
    galeArrow: {
      name: 'Freccia di raffica',
      desc: 'Una freccia portata da una raffica: {dmg}% di danno da Destrezza, e il bersaglio viene respinto.'
    },
    fleetfoot: {
      name: 'Piè veloce',
      desc: '+{move}% velocità di movimento e +{dodge}% Schivata.'
    },
    zephyrDash: {
      name: 'Scatto di zefiro',
      desc: 'Scatta fino a {dist} m dove miri, poi corri il {move}% più in fretta per {dur}s.'
    },
    piercingGale: {
      name: 'Raffica perforante',
      desc: 'Una freccia che trapassa ogni nemico in linea: {dmg}% di danno da Destrezza e rallentamento del {slow}% per {dur}s.'
    },
    cycloneSnare: {
      name: 'Trappola ciclone',
      desc: 'Un turbine per {dur}s attira i nemici verso il suo occhio e infligge {dmg}% di danno da Tecnica.'
    },
    keenEye: {
      name: 'Occhio acuto',
      desc: '+{critDmg}% danno Critico. I tuoi colpi trapassano {pierce} nemico in più.'
    },
    updraftLeap: {
      name: 'Balzo ascensionale',
      desc: 'Una raffica scaglia in aria i nemici entro {radius} m per {dmg}% di danno da Destrezza. Tu balzi via di {leap} m.'
    },
    swiftDraw: {
      name: 'Tiro rapido',
      desc: 'Attacchi il {speed}% più in fretta e le tue ricariche sono il {cdr}% più brevi.'
    },
    arrowStorm: {
      name: 'Tempesta di frecce',
      desc: 'Frecce piovono sull’area per {dur}s: {dmg}% di danno da Tecnica in totale e rallentamento del {slow}%.'
    },
    galeSpirits: {
      name: 'Spiriti del vento',
      desc: 'Spiriti del vento volano con te per {dur}s e scoccano {shots} frecce da {dmg}% di danno da Tecnica. +{move}% velocità di movimento.'
    },
    skyHunter: {
      name: 'Caccia nei cieli',
      desc: '+{boss}% di danno ai boss e +{crit}% probabilità di Critico.'
    },
    skyrender: {
      name: 'Squarciacielo',
      desc: 'Una freccia di tempesta apre un varco: {dmg}% di danno da Destrezza a tutti sulla linea, scagliati in alto e di lato.'
    },
    frostCleave: {
      name: 'Fendente di gelo',
      desc: 'Fendi davanti a te con la lama di ghiaccio: {dmg}% di danno da Forza e rallentamento del {slow}% per {dur}s.'
    },
    rimeLance: {
      name: 'Lancia di brina',
      desc: 'Scagli una lancia di ghiaccio per {dmg}% di danno da Intelligenza. Rallenta del {slow}% per {dur}s.'
    },
    wintersBite: {
      name: 'Morso d’inverno',
      desc: 'I tuoi attacchi rallentano il nemico del {slow}% per {dur}s.'
    },
    frostArmor: {
      name: 'Armatura di gelo',
      desc: 'Un’armatura di ghiaccio assorbe danni pari al {shield}% dell’Intelligenza per {dur}s. I nemici vicini rallentano del {slow}%.'
    },
    glacialCharge: {
      name: 'Carica glaciale',
      desc: 'Carichi il bersaglio per {dmg}% di danno da Forza e lo congeli per {freeze}s.'
    },
    frozenHeart: {
      name: 'Cuore di ghiaccio',
      desc: '+{hp}% salute massima, e tutto il danno che subisci è ridotto del {reduce}%.'
    },
    rimeField: {
      name: 'Campo di brina',
      desc: 'Terreno gelido per {dur}s: {dmg}% di danno da Intelligenza. I nemici rallentati al suo interno si congelano per {freeze}s.'
    },
    frostShatter: {
      name: 'Schianto di gelo',
      desc: '{dmg}% di danno da Forza entro {radius} m: +{chilled}% ai nemici rallentati, +{frozen}% a quelli congelati.'
    },
    shatterpoint: {
      name: 'Punto di rottura',
      desc: 'Infliggi il {bonus}% di danno in più ai nemici rallentati e congelati.'
    },
    avalancheLeap: {
      name: 'Balzo valanga',
      desc: 'Balza dove miri e atterra come una valanga: {dmg}% di danno da Forza, e i nemici finiscono a terra.'
    },
    iceborn: {
      name: 'Sangue di ghiaccio',
      desc: 'Niente ti spinge o ti scaglia via. Gli stordimenti su di te durano il {cut}% in meno.'
    },
    absoluteZero: {
      name: 'Zero assoluto',
      desc: 'L’inverno esplode da te: {dmg}% di danno da Intelligenza entro {radius} m, e tutti si congelano per {freeze}s.'
    },
    sunbolt: {
      name: 'Dardo solare',
      desc: 'Un dardo di luce solare per {dmg}% di danno da Intelligenza. Il bersaglio abbagliato infligge il {weaken}% in meno per {dur}s.'
    },
    mendingLight: {
      name: 'Luce curativa',
      desc: 'Ti cura subito del {heal}% del Carisma, poi del {regen}% della tua salute al secondo per {dur}s.'
    },
    kindledHope: {
      name: 'Speranza accesa',
      desc: 'Tutte le cure che ricevi sono il {heal}% più forti.'
    },
    lanceOfLight: {
      name: 'Lancia di luce',
      desc: 'Un raggio di luce: {dmg}% di danno da Intelligenza in linea. Ti curi del {heal}% di salute per ogni nemico colpito.'
    },
    dawnShield: {
      name: 'Scudo dell’alba',
      desc: 'Rimuove ogni effetto negativo su di te e ti dà uno scudo pari al {shield}% del Carisma per {dur}s.'
    },
    haloWard: {
      name: 'Aureola protettiva',
      desc: 'Tutto il danno che subisci è ridotto del {reduce}%.'
    },
    dawnSanctuary: {
      name: 'Santuario dell’alba',
      desc: 'Terreno sacro per {dur}s: ti cura del {heal}% del Carisma al secondo, e i nemici subiscono il {dmg}% dell’Intelligenza.'
    },
    blindingFlash: {
      name: 'Lampo accecante',
      desc: 'Un lampo di luce: i nemici entro {radius} m fuggono per {fear}s e infliggono il {weaken}% in meno per {dur}s.'
    },
    guardianLight: {
      name: 'Luce custode',
      desc: 'Un colpo che ti sconfiggerebbe ti lascia a 1 di salute, intoccabile per {dur}s. Una volta ogni {icd}s.'
    },
    sunfall: {
      name: 'Caduta del sole',
      desc: 'Una colonna di luce solare cade sul bersaglio: {dmg}% di danno da Intelligenza. I nemici subiscono il {vuln}% in più per {dur}s.'
    },
    searingLight: {
      name: 'Luce rovente',
      desc: '+{crit}% probabilità di Critico degli incantesimi e +{critDmg}% danno Critico.'
    },
    haloOfDawn: {
      name: 'Aureola dell’alba',
      desc: 'Risplendi per {dur}s: ogni secondo, {dmg}% di danno da Intelligenza entro {radius} m e ti curi del {heal}% di salute.'
    },
    callWolf: {
      name: 'Richiamo del lupo',
      desc: 'Un lupo spirituale si unisce a te e morde per {dmg}% di danno da Carisma. Fino a {max} alla volta.'
    },
    wolfPounce: {
      name: 'Assalto dei lupi',
      desc: 'I tuoi lupi balzano sul bersaglio: {dmg}% di danno da Carisma ciascuno, e lo mandano a terra per {down}s.'
    },
    wildKinship: {
      name: 'Legame selvaggio',
      desc: 'I tuoi compagni hanno il {hp}% di salute in più e infliggono il {dmg}% di danno in più.'
    },
    callHawk: {
      name: 'Richiamo del falco',
      desc: 'Un falco piomba sul bersaglio per {dmg}% di danno da Carisma: subisce il {vuln}% in più per {dur}s. Resta {life}s.'
    },
    callBear: {
      name: 'Richiamo dell’orso',
      desc: 'Un orso spirituale si unisce a te. Colpisce per {dmg}% di danno e tiene occupati i nemici. Fino a {max}.'
    },
    thickHide: {
      name: 'Pelle spessa',
      desc: '+{hp}% salute massima e +{regen} di rigenerazione della salute al secondo.'
    },
    packBond: {
      name: 'Legame del branco',
      desc: 'Tu e i compagni entro {radius} m rigenerate il {regen}% di salute al secondo e ottenete il {def}% di Difesa per {dur}s.'
    },
    spiritStampede: {
      name: 'Carica degli spiriti',
      desc: 'Una mandria di bestie spirituali carica: {dmg}% di danno da Carisma in linea, e i nemici finiscono a terra.'
    },
    packTactics: {
      name: 'Tattiche di branco',
      desc: 'Infliggi il {bonus}% di danno in più per ogni compagno con te, fino a {max}.'
    },
    alphaHowl: {
      name: 'Ululato alfa',
      desc: 'I tuoi compagni si curano del {heal}% e combattono il {rage}% più forte per {dur}s. I nemici vicini fuggono.'
    },
    leaderOfThePack: {
      name: 'Capobranco',
      desc: 'I tuoi compagni attaccano il {speed}% più in fretta e infliggono il {dmg}% di danno in più.'
    },
    wildHunt: {
      name: 'Caccia selvaggia',
      desc: '{wolves} lupi in più corrono con te per {dur}s. Tutto il branco infligge +{dmg}% di danno e si muove il {move}% più in fretta.'
    },
    prismBolt: {
      name: 'Dardo prismatico',
      desc: 'Un dardo da {dmg}% di danno da Intelligenza: gelo se il bersaglio brucia, altrimenti fuoco. Ognuno innesca l’altro.'
    },
    elementalHarmony: {
      name: 'Armonia elementale',
      desc: 'Le tue reazioni (Fusione, Vapore, Frantumazione, Sovraccarico, Cristallo) sono il {pct}% più forti.'
    },
    frostLance: {
      name: 'Lancia gelata',
      desc: 'Ghiaccio lungo una linea: {dmg}% di danno da Intelligenza e rallentamento del {slow}% per {dur}s. I nemici in fiamme fanno Vapore.'
    },
    chainSpark: {
      name: 'Scintilla a catena',
      desc: 'Un fulmine da {dmg}% di Intelligenza che salta su altri {jumps} nemici. Frantuma il ghiaccio, Sovraccarica il fuoco.'
    },
    smolderingCore: {
      name: 'Nucleo ardente',
      desc: 'Le tue ustioni infliggono il {burn}% di danno in più, e hai {mana} di mana in più.'
    },
    rollingBoulder: {
      name: 'Masso rotolante',
      desc: 'Un masso rotola via: {dmg}% di danno da Intelligenza, {down}s a terra. I nemici marchiati ti danno uno scudo.'
    },
    thunderSnow: {
      name: 'Neve tonante',
      desc: 'Una bufera di neve per {dur}s: {dmg}% di danno da gelo da Intelligenza, e un fulmine al secondo per il {bolt}%.'
    },
    spellweave: {
      name: 'Intreccio magico',
      desc: '+{crit}% probabilità di Critico degli incantesimi, e le tue abilità costano il {mana}% di mana in meno.'
    },
    prismaticNova: {
      name: 'Nova prismatica',
      desc: 'Colpisce tutto entro {radius} m per il {dmg}% dell’Intelligenza, ognuno con l’elemento a cui reagisce.'
    },
    prismaticWard: {
      name: 'Egida prismatica',
      desc: 'Subisci il {reduce}% di danno in meno e hai il {hp}% di salute in più.'
    },
    frostfireComet: {
      name: 'Cometa di fuoco e gelo',
      desc: 'Una cometa di fuoco e ghiaccio: {dmg}% di danno da Intelligenza. I nemici restano in fiamme e rallentati.'
    },
    elementalConvergence: {
      name: 'Convergenza elementale',
      desc: 'Per {dur}s quattro elementi si alternano: {strikes} colpi da {dmg}% di Intelligenza che si innescano a vicenda.'
    },
    wispBolt: {
      name: 'Dardo fatuo',
      desc: 'Un fuoco fatuo da {dmg}% di danno da Intelligenza. Un nemico che sconfigge risorge come tuo spirito.'
    },
    kindredSpirits: {
      name: 'Spiriti affini',
      desc: 'I tuoi spiriti e servitori hanno il {hp}% di salute in più e attaccano il {speed}% più in fretta.'
    },
    callTheFallen: {
      name: 'Richiamo dei caduti',
      desc: 'Fino a {max} nemici appena caduti entro {radius} m risorgono come tuoi spiriti.'
    },
    soulBond: {
      name: 'Legame d’anima',
      desc: 'Fai amicizia con un nemico: al {chance}% (al {low}% se ferito) si unisce a te come spirito. Altrimenti {dmg}% di danno.'
    },
    restlessSouls: {
      name: 'Anime inquiete',
      desc: 'Un nemico che sconfiggi ha il {chance}% di probabilità di risorgere come tuo spirito.'
    },
    spiritLantern: {
      name: 'Lanterna degli spiriti',
      desc: 'Una lanterna per {dur}s: i nemici nella sua luce subiscono il {dmg}% dell’Intelligenza, gli amici si curano, i caduti risorgono.'
    },
    hauntingWail: {
      name: 'Lamento spettrale',
      desc: 'Un BUU spettrale: {dmg}% di danno da Intelligenza entro {radius} m, e i nemici scappano per {fear}s.'
    },
    wardensVigil: {
      name: 'Veglia del custode',
      desc: 'I tuoi spiriti e servitori infliggono il {dmg}% di danno in più, e tu ne subisci il {reduce}% in meno.'
    },
    releaseSouls: {
      name: 'Liberazione delle anime',
      desc: 'I tuoi spiriti tornano a casa in lampi di luce: {dmg}% di Intelligenza attorno a ciascuno, {heal}% di salute in cambio per ognuno.'
    },
    lanternKeeper: {
      name: 'Custode della lanterna',
      desc: 'Ricariche più brevi del {cdr}%, e le tue abilità costano il {mana}% di mana in meno.'
    },
    wispSwarm: {
      name: 'Sciame fatuo',
      desc: '{wisps} fuochi fatui piombano sui nemici nell’area per il {dmg}% dell’Intelligenza in totale. Chi sconfiggono risorge.'
    },
    processionOfSouls: {
      name: 'Processione di anime',
      desc: 'Per {dur}s ogni nemico che cade vicino a te risorge come tuo spirito, e gli spiriti infliggono il {atk}% in più.'
    },
    palmStrike: {
      name: 'Colpo di palmo',
      desc: 'Un rapido colpo di palmo per {dmg}% di danno da Destrezza che respinge il nemico. Genera {chi} chi.'
    },
    ironBody: {
      name: 'Corpo di ferro',
      desc: 'Il danno fisico subito è ridotto del {reduce}%, e hai il {hp}% di salute in più.'
    },
    flyingKick: {
      name: 'Calcio volante',
      desc: 'Vola sul bersaglio e calcia per {dmg}% di danno da Destrezza; i nemici sul percorso subiscono il {path}%. Genera {chi} chi.'
    },
    tigerStance: {
      name: 'Posizione della tigre',
      desc: 'Per {dur}s: +{dmg}% di danno e +{speed}% velocità d’attacco. Termina la Posizione della gru.'
    },
    craneStance: {
      name: 'Posizione della gru',
      desc: 'Per {dur}s: +{def}% Difesa, e ti curi del {regen}% della salute al secondo. Termina la Posizione della tigre.'
    },
    flowingFists: {
      name: 'Pugni fluenti',
      desc: 'I tuoi attacchi hanno il {chance}% di probabilità di generare chi.'
    },
    hundredFists: {
      name: 'Cento pugni',
      desc: 'Una raffica di {hits} colpi per {dmg}% di danno da Destrezza in totale. Genera {chi} chi.'
    },
    risingDragon: {
      name: 'Drago nascente',
      desc: 'Spendi tutto il chi in un montante: {dmg}% di danno da Destrezza, +{per}% per ogni chi. Il nemico vola in alto.'
    },
    cranesGrace: {
      name: 'Grazia della gru',
      desc: '+{dodge}% Schivata, e stordimenti e atterramenti su di te durano il {cut}% in meno.'
    },
    whirlwindKick: {
      name: 'Calcio turbine',
      desc: 'Calcia due volte tutto ciò che è entro {radius} m per {dmg}% di danno da Destrezza in totale. Genera fino a {chi} chi.'
    },
    tigersFury: {
      name: 'Furia della tigre',
      desc: '+{crit}% probabilità di Critico e +{speed}% velocità d’attacco.'
    },
    mountainPalm: {
      name: 'Palmo della montagna',
      desc: 'Spendi tutto il chi: un palmo gigante cade per {dmg}% di danno da Destrezza, +{per}% per ogni chi, e manda a terra i nemici.'
    },
    sharpNote: {
      name: 'Nota acuta',
      desc: 'Una nota acuta per {dmg}% di danno da Carisma. Il nemico infligge il {weaken}% di danno in meno per {dur}s.'
    },
    stagePresence: {
      name: 'Presenza scenica',
      desc: 'Le tue abilità costano il {mana}% di mana in meno, e ti muovi il {move}% più in fretta.'
    },
    marchingSong: {
      name: 'Canto di marcia',
      desc: 'Una canzone per {dur}s: tu e gli alleati entro {radius} m vi muovete il {move}% e attaccate il {speed}% più in fretta.'
    },
    lullaby: {
      name: 'Ninna nanna',
      desc: 'Una melodia dolce a cono: ogni nemico che raggiunge si addormenta per {dur}s.'
    },
    longRefrain: {
      name: 'Ritornello lungo',
      desc: 'Le tue canzoni durano il {pct}% in più.'
    },
    balladOfValor: {
      name: 'Ballata del valore',
      desc: 'Una canzone per {dur}s: tu e gli alleati entro {radius} m infliggete il {dmg}% di danno in più e ottenete il {def}% di Difesa.'
    },
    charmingSerenade: {
      name: 'Serenata incantata',
      desc: 'Incanta il bersaglio e i nemici entro {radius} m: per {dur}s combattono tra loro.'
    },
    virtuoso: {
      name: 'Virtuoso',
      desc: 'Ricariche più brevi del {cdr}% e +{critDmg}% danno Critico.'
    },
    hymnOfMending: {
      name: 'Inno curativo',
      desc: 'Rimuove gli effetti negativi, poi per {dur}s tu e gli alleati entro {radius} m vi curate del {regen}% di salute al secondo.'
    },
    crescendo: {
      name: 'Crescendo',
      desc: 'Un’esplosione di suono entro {radius} m: {dmg}% di danno da Carisma, +{per}% per ogni canzone che stai suonando.'
    },
    standingOvation: {
      name: 'Ovazione',
      desc: '+{dmg}% di danno, e subisci il {reduce}% di danno in meno.'
    },
    grandFinale: {
      name: 'Gran finale',
      desc: 'Suona tutto per {dur}s (+{buff}% velocità, danno, Difesa), poi un ultimo accordo: {dmg}% di Carisma, nemici incantati.'
    }
  },
  slot: {
    main: 'Mano primaria',
    off: 'Mano secondaria',
    head: 'Testa',
    body: 'Armatura',
    hands: 'Mani',
    feet: 'Piedi',
    trinket: 'Ninnolo'
  },
  tier: {
    '7': 'Mitico',
    '1': 'Comune',
    '2': 'Non comune',
    '3': 'Raro',
    '4': 'Epico',
    '5': 'Eroico',
    '6': 'Leggendario'
  },
  weapon: {
    melee: 'Mischia · scala con {attr}',
    ranged: 'A distanza · scala con {attr}',
    magic: 'Magia · scala con {attr}',
    hit: 'danni per colpo',
    dps: '{n} al secondo'
  },
  source: {
    gift: "Si trova nel primo forziere di {zone}.",
    'siege': "Vinto nell'Assedio del Guado del Bastione.",
    'infernal': "Un gemello infernale: trovato in {zone} invasa, o forgiato da un fabbro.",
    arena: 'Vinto nel Colosseo.',
    smith: 'Forgiato in una fucina.',
    mob: '{zone}: lo lasciano cadere i mostri.',
    chest: '{zone}: si trova nei forzieri.',
    boss: '{zone}: lo lascia cadere il boss.',
    secret: '{zone}: nascosto in un forziere segreto.'
  },
  mod: {
    'demonBane': "+{n}% di danni contro i demoni",
    'demonLeech': "Il {n}% dei danni ai demoni ti cura",
    'beastBane': "+{n}% di danni contro le bestie mitiche",
    'fireWard': "{n}% di danni da fuoco subiti in meno",
    'shadowWard': "{n}% di danni d'ombra subiti in meno",
    'demonWard': "{n}% di danni dai demoni in meno",
    'pylonBreaker': "+{n}% di danni ai piloni demoniaci",
    'glassFinder': "{n}% di probabilità che un demone ucciso lasci vetro demoniaco in più",
    'waterWalk': "L'acqua non ti rallenta",
    str: '+{n} Forza',
    dex: '+{n} Destrezza',
    int: '+{n} Intelligenza',
    end: '+{n} Vigore',
    skl: '+{n} Tecnica',
    cha: '+{n} Carisma',
    allAttrs: '+{n} a tutti gli attributi',
    strOrDex: '+{n} Forza o Destrezza, la più alta delle due',
    armor: '{n} Armatura',
    armorPct: '+{n}% Armatura',
    armorFromStr: 'Armatura dalla Forza: +{n}%',
    block: '+{n}% probabilità di Parata',
    dodge: '+{n}% Schivata',
    damageReduction: '+{n}% riduzione del danno',
    physReduction: '{n}% di danno fisico subito in meno',
    maxHp: '+{n} Salute massima',
    maxHpPct: '+{n}% Salute massima',
    maxMana: '+{n} Mana massimo',
    hpRegen: '+{n} Salute al secondo',
    stunDurationCut: 'Gli stordimenti su di te durano il {n}% in meno',
    damagePct: '+{n}% danno inflitto',
    critChance: '+{n}% probabilità di Critico',
    critDamage: '+{n}% danno Critico',
    spellCrit: '+{n}% probabilità di Critico degli incantesimi',
    attackSpeed: '+{n}% velocità d’attacco',
    moveSpeed: '+{n}% velocità di movimento',
    cdr: 'Le ricariche durano il {n}% in meno',
    manaDiscount: 'Gli incantesimi costano il {n}% di mana in meno',
    lifesteal: '+{n}% furto di vita su tutti i danni',
    physLifesteal: '+{n}% furto di vita sui colpi fisici',
    lifeDrainPct: 'Il drenaggio di vita è più forte del {n}%',
    bossDamage: '+{n}% di danno contro i boss',
    backstab: '+{n}% danno alle spalle',
    minionDamage: 'I servitori infliggono +{n}% di danno',
    minionAttackSpeed: 'I servitori attaccano il {n}% più in fretta',
    minionHp: 'I servitori hanno +{n}% di salute',
    burnOnHit: 'Gli attacchi applicano un’Ustione da {n} danni',
    freezeOnHit: 'Gli attacchi hanno il {n}% di probabilità di congelare',
    pierce: 'I colpi trapassano {n} nemici in più',
    critCooldown: 'I colpi critici riducono tutte le ricariche di {n}s',
    extraBlastEvery: 'Una scarica di energia extra ogni {n} colpi',
    reflectOnBlock: 'Una parata riflette {n} danni',
    fatalSave: 'Un danno fatale ti rende invece invulnerabile per {n}s (una volta ogni 120s)',
    knockbackImmune: 'Immune al contraccolpo',
    heatBuildCut: 'Il calore sale il {n}% più lentamente',
    heatDissipation: 'Il calore cala il {n}% più in fretta',
    flaskDamage: 'Fiala sanguigna infligge +{n}% di danno',
    igniteBonus: 'Gli incantesimi di fuoco bruciano il {n}% più forte',
    stealthy: 'Passo silenzioso: i nemici ti notano da una distanza minore del {n}%',
    fortitude: 'I colpi pesanti danno uno scudo del {n}% della salute',
    evasionHaste: 'Una schivata dà {n}% di Celerità',
    cauterize: 'I nemici in fiamme ti infliggono il {n}% di danno in meno',
    pyromaniac: 'Gli incantesimi critici riducono le ricariche di fuoco di {n}s',
    tribute: 'I servitori subiscono il {n}% del tuo danno',
    timeDistort: 'Il {n}% del danno subito viene ritardato',
    entropy: 'Lanciare incantesimi accorcia le ricariche del {n}%',
    bloodToMana: 'Il {n}% del danno fisico subito ritorna come mana',
    bleedHeal: 'Colpire un nemico sanguinante cura il {n}% della salute',
    overheatCrit: '+{n}% danno Critico da surriscaldato',
    lowHealthDamage: 'Fino a +{n}% di danni man mano che la salute cala',
    heatArmor: '{n}% di danni subiti in meno finché il calore è a metà o più',
    crumble: '+{n}% di danni ai nemici rallentati, atterrati o pietrificati',
    lastStand: '{n}% di danni subiti in meno sotto il 30% di salute',
    wildfire: 'Un nemico in fiamme che cade incendia i nemici entro {n} m',
    loyalty: 'Un servitore caduto ti cura del {n}% di salute',
    chillOnHit: 'I colpi base rallentano del {n}% per 2 s',
    chillDamage: '+{n}% di danni ai nemici rallentati o congelati',
    healPower: 'Le cure che ricevi sono più forti del {n}%',
    packDamage: '+{n}% di danni per ogni compagno in vita (fino a 4)',
    reactionDamage: 'Le reazioni elementali sono più forti del {n}%',
    soulRise: 'I nemici sconfitti hanno il {n}% di probabilità di risorgere come tuo spirito',
    chiOnHit: 'Gli attacchi hanno il {n}% di probabilità di generare chi',
    songLength: 'I canti durano il {n}% in più'
  },
  item: {
    'chimeraMane': { 'name': "Criniera di chimera" },
    'triFang': { 'name': "Tridente" },
    'warchiefsLongbowGun': { 'name': "Arco-fucile del capoguerra" },
    'hoofbreakerGreaves': { 'name': "Schinieri spaccazoccoli" },
    'eyeOfTheDeep': { 'name': "Occhio degli abissi" },
    'beamSplitter': { 'name': "Spaccaraggi" },
    'riddleCrown': { 'name': "Corona dell'enigma" },
    'sandglassWand': { 'name': "Bacchetta della clessidra" },
    'leviathanScale': { 'name': "Scaglia di leviatano" },
    'tidecallerStaff': { 'name': "Bastone del richiamo delle maree" },
    'hydraScaleGauntlets': { 'name': "Manopole a scaglie d'idra" },
    'manyHeadedFlail': { 'name': "Flagello dalle molte teste" },
    'heartOfTheElderDragon': { 'name': "Cuore del Drago Antico" },
    'dragonboneGreatsword': { 'name': "Spadone d'osso di drago" },
    'bastionBanner': { 'name': "Stendardo del Bastione" },
    'wallwardensPlate': { 'name': "Corazza del guardiano delle mura" },
    'gatebreaker': { 'name': "Sfondaporte" },
    'crownOfTheLastBastion': { 'name': "Corona dell'ultimo Bastione" },
    heartOfTheArena: {
      name: 'Cuore dell’Arena'
    },
    mantleOfTheUndefeated: {
      name: 'Corazza dell’Imbattuto'
    },
    crimsonBulwark: {
      name: 'Baluardo Cremisi'
    },
    sandstriderGreaves: {
      name: 'Schinieri del Corridore delle Sabbie'
    },
    gripsOfTheGladiator: {
      name: 'Manopole del Gladiatore'
    },
    laurelOfTheVictor: {
      name: 'Alloro del Vincitore'
    },
    smithMasterMithrilGreaves: {
      name: 'Schinieri di mithril magistrali'
    },
    smithMasterAdamantGreaves: {
      name: 'Schinieri di adamantite magistrali'
    },
    smithMasterAetheriteGreaves: {
      name: 'Schinieri di eterite magistrali'
    },
    smithMithrilGreaves: {
      name: 'Schinieri di mithril'
    },
    smithAdamantGreaves: {
      name: 'Schinieri di adamantite'
    },
    smithAetheriteGreaves: {
      name: 'Schinieri di eterite'
    },
    smithMasterMithrilPlate: {
      name: 'Corazza di mithril magistrale'
    },
    smithMasterAdamantPlate: {
      name: 'Corazza di adamantite magistrale'
    },
    smithMasterAetheritePlate: {
      name: 'Corazza di eterite magistrale'
    },
    smithMithrilPlate: {
      name: 'Corazza di mithril'
    },
    smithAdamantPlate: {
      name: 'Corazza di adamantite'
    },
    smithAetheritePlate: {
      name: 'Corazza di eterite'
    },
    smithMasterMithrilHelm: {
      name: 'Elmo di mithril magistrale'
    },
    smithMasterAdamantHelm: {
      name: 'Elmo di adamantite magistrale'
    },
    smithMasterAetheriteHelm: {
      name: 'Elmo di eterite magistrale'
    },
    smithMithrilHelm: {
      name: 'Elmo di mithril'
    },
    smithAdamantHelm: {
      name: 'Elmo di adamantite'
    },
    smithAetheriteHelm: {
      name: 'Elmo di eterite'
    },
    smithMasterMithrilShield: {
      name: 'Scudo di mithril magistrale'
    },
    smithMasterAdamantShield: {
      name: 'Scudo di adamantite magistrale'
    },
    smithMasterAetheriteShield: {
      name: 'Scudo di eterite magistrale'
    },
    smithMithrilShield: {
      name: 'Scudo di mithril'
    },
    smithAdamantShield: {
      name: 'Scudo di adamantite'
    },
    smithAetheriteShield: {
      name: 'Scudo di eterite'
    },
    smithMasterMithrilHammer: {
      name: 'Martello di mithril magistrale'
    },
    smithMasterAdamantHammer: {
      name: 'Martello di adamantite magistrale'
    },
    smithMasterAetheriteHammer: {
      name: 'Martello di eterite magistrale'
    },
    smithMithrilHammer: {
      name: 'Martello di mithril'
    },
    smithAdamantHammer: {
      name: 'Martello di adamantite'
    },
    smithAetheriteHammer: {
      name: 'Martello di eterite'
    },
    smithMasterMithrilSword: {
      name: 'Spada di mithril magistrale'
    },
    smithMasterAdamantSword: {
      name: 'Spada di adamantite magistrale'
    },
    smithMasterAetheriteSword: {
      name: 'Spada di eterite magistrale'
    },
    smithMithrilSword: {
      name: 'Spada di mithril'
    },
    smithAdamantSword: {
      name: 'Spada di adamantite'
    },
    smithAetheriteSword: {
      name: 'Spada di eterite'
    },
    smithMasterGoldGreaves: {
      name: 'Schinieri d’oro magistrali'
    },
    smithGoldGreaves: {
      name: 'Schinieri d’oro'
    },
    smithMasterGoldPlate: {
      name: 'Corazza d’oro magistrale'
    },
    smithGoldPlate: {
      name: 'Corazza d’oro'
    },
    smithMasterGoldHelm: {
      name: 'Elmo d’oro magistrale'
    },
    smithGoldHelm: {
      name: 'Elmo d’oro'
    },
    smithMasterGoldShield: {
      name: 'Scudo d’oro magistrale'
    },
    smithGoldShield: {
      name: 'Scudo d’oro'
    },
    smithMasterGoldHammer: {
      name: 'Martello d’oro magistrale'
    },
    smithGoldHammer: {
      name: 'Martello d’oro'
    },
    smithMasterGoldSword: {
      name: 'Spada d’oro magistrale'
    },
    smithGoldSword: {
      name: 'Spada d’oro'
    },
    smithMasterSilverGreaves: {
      name: 'Schinieri d’argento magistrali'
    },
    smithSilverGreaves: {
      name: 'Schinieri d’argento'
    },
    smithMasterSilverPlate: {
      name: 'Corazza d’argento magistrale'
    },
    smithSilverPlate: {
      name: 'Corazza d’argento'
    },
    smithMasterSilverHelm: {
      name: 'Elmo d’argento magistrale'
    },
    smithSilverHelm: {
      name: 'Elmo d’argento'
    },
    smithMasterSilverShield: {
      name: 'Scudo d’argento magistrale'
    },
    smithSilverShield: {
      name: 'Scudo d’argento'
    },
    smithMasterSilverHammer: {
      name: 'Martello d’argento magistrale'
    },
    smithSilverHammer: {
      name: 'Martello d’argento'
    },
    smithMasterSilverSword: {
      name: 'Spada d’argento magistrale'
    },
    smithSilverSword: {
      name: 'Spada d’argento'
    },
    smithMasterIronGreaves: {
      name: 'Schinieri di ferro magistrali'
    },
    smithIronGreaves: {
      name: 'Schinieri di ferro'
    },
    smithMasterIronPlate: {
      name: 'Corazza di ferro magistrale'
    },
    smithIronPlate: {
      name: 'Corazza di ferro'
    },
    smithMasterIronHelm: {
      name: 'Elmo di ferro magistrale'
    },
    smithIronHelm: {
      name: 'Elmo di ferro'
    },
    smithMasterIronShield: {
      name: 'Scudo di ferro magistrale'
    },
    smithIronShield: {
      name: 'Scudo di ferro'
    },
    smithMasterIronHammer: {
      name: 'Martello di ferro magistrale'
    },
    smithIronHammer: {
      name: 'Martello di ferro'
    },
    smithMasterIronSword: {
      name: 'Spada di ferro magistrale'
    },
    smithMasterDexIronSword: {
      name: 'Pugnale di ferro magistrale · DES'
    },
    smithDexIronSword: {
      name: 'Pugnale di ferro · DES'
    },
    smithMasterDexIronHammer: {
      name: 'Stocco di ferro magistrale · DES'
    },
    smithDexIronHammer: {
      name: 'Stocco di ferro · DES'
    },
    smithMasterDexIronShield: {
      name: 'Brocchiere di ferro magistrale · DES'
    },
    smithDexIronShield: {
      name: 'Brocchiere di ferro · DES'
    },
    smithMasterDexIronHelm: {
      name: 'Cappuccio di ferro magistrale · DES'
    },
    smithDexIronHelm: {
      name: 'Cappuccio di ferro · DES'
    },
    smithMasterDexIronPlate: {
      name: 'Farsetto di ferro magistrale · DES'
    },
    smithDexIronPlate: {
      name: 'Farsetto di ferro · DES'
    },
    smithMasterDexIronGreaves: {
      name: 'Stivali di ferro magistrale · DES'
    },
    smithDexIronGreaves: {
      name: 'Stivali di ferro · DES'
    },
    smithMasterDexSilverSword: {
      name: 'Pugnale d\'argento magistrale · DES'
    },
    smithDexSilverSword: {
      name: 'Pugnale d\'argento · DES'
    },
    smithMasterDexSilverHammer: {
      name: 'Stocco d\'argento magistrale · DES'
    },
    smithDexSilverHammer: {
      name: 'Stocco d\'argento · DES'
    },
    smithMasterDexSilverShield: {
      name: 'Brocchiere d\'argento magistrale · DES'
    },
    smithDexSilverShield: {
      name: 'Brocchiere d\'argento · DES'
    },
    smithMasterDexSilverHelm: {
      name: 'Cappuccio d\'argento magistrale · DES'
    },
    smithDexSilverHelm: {
      name: 'Cappuccio d\'argento · DES'
    },
    smithMasterDexSilverPlate: {
      name: 'Farsetto d\'argento magistrale · DES'
    },
    smithDexSilverPlate: {
      name: 'Farsetto d\'argento · DES'
    },
    smithMasterDexSilverGreaves: {
      name: 'Stivali d\'argento magistrale · DES'
    },
    smithDexSilverGreaves: {
      name: 'Stivali d\'argento · DES'
    },
    smithMasterDexGoldSword: {
      name: 'Pugnale d\'oro magistrale · DES'
    },
    smithDexGoldSword: {
      name: 'Pugnale d\'oro · DES'
    },
    smithMasterDexGoldHammer: {
      name: 'Stocco d\'oro magistrale · DES'
    },
    smithDexGoldHammer: {
      name: 'Stocco d\'oro · DES'
    },
    smithMasterDexGoldShield: {
      name: 'Brocchiere d\'oro magistrale · DES'
    },
    smithDexGoldShield: {
      name: 'Brocchiere d\'oro · DES'
    },
    smithMasterDexGoldHelm: {
      name: 'Cappuccio d\'oro magistrale · DES'
    },
    smithDexGoldHelm: {
      name: 'Cappuccio d\'oro · DES'
    },
    smithMasterDexGoldPlate: {
      name: 'Farsetto d\'oro magistrale · DES'
    },
    smithDexGoldPlate: {
      name: 'Farsetto d\'oro · DES'
    },
    smithMasterDexGoldGreaves: {
      name: 'Stivali d\'oro magistrale · DES'
    },
    smithDexGoldGreaves: {
      name: 'Stivali d\'oro · DES'
    },
    smithMasterDexMithrilSword: {
      name: 'Pugnale di mithril magistrale · DES'
    },
    smithMasterDexAdamantSword: {
      name: 'Pugnale di adamantite magistrale · DES'
    },
    smithMasterDexAetheriteSword: {
      name: 'Pugnale di eterite magistrale · DES'
    },
    smithDexMithrilSword: {
      name: 'Pugnale di mithril · DES'
    },
    smithDexAdamantSword: {
      name: 'Pugnale di adamantite · DES'
    },
    smithDexAetheriteSword: {
      name: 'Pugnale di eterite · DES'
    },
    smithMasterDexMithrilHammer: {
      name: 'Stocco di mithril magistrale · DES'
    },
    smithMasterDexAdamantHammer: {
      name: 'Stocco di adamantite magistrale · DES'
    },
    smithMasterDexAetheriteHammer: {
      name: 'Stocco di eterite magistrale · DES'
    },
    smithDexMithrilHammer: {
      name: 'Stocco di mithril · DES'
    },
    smithDexAdamantHammer: {
      name: 'Stocco di adamantite · DES'
    },
    smithDexAetheriteHammer: {
      name: 'Stocco di eterite · DES'
    },
    smithMasterDexMithrilShield: {
      name: 'Brocchiere di mithril magistrale · DES'
    },
    smithMasterDexAdamantShield: {
      name: 'Brocchiere di adamantite magistrale · DES'
    },
    smithMasterDexAetheriteShield: {
      name: 'Brocchiere di eterite magistrale · DES'
    },
    smithDexMithrilShield: {
      name: 'Brocchiere di mithril · DES'
    },
    smithDexAdamantShield: {
      name: 'Brocchiere di adamantite · DES'
    },
    smithDexAetheriteShield: {
      name: 'Brocchiere di eterite · DES'
    },
    smithMasterDexMithrilHelm: {
      name: 'Cappuccio di mithril magistrale · DES'
    },
    smithMasterDexAdamantHelm: {
      name: 'Cappuccio di adamantite magistrale · DES'
    },
    smithMasterDexAetheriteHelm: {
      name: 'Cappuccio di eterite magistrale · DES'
    },
    smithDexMithrilHelm: {
      name: 'Cappuccio di mithril · DES'
    },
    smithDexAdamantHelm: {
      name: 'Cappuccio di adamantite · DES'
    },
    smithDexAetheriteHelm: {
      name: 'Cappuccio di eterite · DES'
    },
    smithMasterDexMithrilPlate: {
      name: 'Farsetto di mithril magistrale · DES'
    },
    smithMasterDexAdamantPlate: {
      name: 'Farsetto di adamantite magistrale · DES'
    },
    smithMasterDexAetheritePlate: {
      name: 'Farsetto di eterite magistrale · DES'
    },
    smithDexMithrilPlate: {
      name: 'Farsetto di mithril · DES'
    },
    smithDexAdamantPlate: {
      name: 'Farsetto di adamantite · DES'
    },
    smithDexAetheritePlate: {
      name: 'Farsetto di eterite · DES'
    },
    smithMasterDexMithrilGreaves: {
      name: 'Stivali di mithril magistrale · DES'
    },
    smithMasterDexAdamantGreaves: {
      name: 'Stivali di adamantite magistrale · DES'
    },
    smithMasterDexAetheriteGreaves: {
      name: 'Stivali di eterite magistrale · DES'
    },
    smithDexMithrilGreaves: {
      name: 'Stivali di mithril · DES'
    },
    smithDexAdamantGreaves: {
      name: 'Stivali di adamantite · DES'
    },
    smithDexAetheriteGreaves: {
      name: 'Stivali di eterite · DES'
    },
    smithMasterIntIronSword: {
      name: 'Bacchetta di ferro magistrale · INT'
    },
    smithIntIronSword: {
      name: 'Bacchetta di ferro · INT'
    },
    smithMasterIntIronHammer: {
      name: 'Bastone di ferro magistrale · INT'
    },
    smithIntIronHammer: {
      name: 'Bastone di ferro · INT'
    },
    smithMasterIntIronShield: {
      name: 'Tomo di ferro magistrale · INT'
    },
    smithIntIronShield: {
      name: 'Tomo di ferro · INT'
    },
    smithMasterIntIronHelm: {
      name: 'Diadema di ferro magistrale · INT'
    },
    smithIntIronHelm: {
      name: 'Diadema di ferro · INT'
    },
    smithMasterIntIronPlate: {
      name: 'Veste di ferro magistrale · INT'
    },
    smithIntIronPlate: {
      name: 'Veste di ferro · INT'
    },
    smithMasterIntIronGreaves: {
      name: 'Stivali di ferro magistrale · INT'
    },
    smithIntIronGreaves: {
      name: 'Stivali di ferro · INT'
    },
    smithMasterIntSilverSword: {
      name: 'Bacchetta d\'argento magistrale · INT'
    },
    smithIntSilverSword: {
      name: 'Bacchetta d\'argento · INT'
    },
    smithMasterIntSilverHammer: {
      name: 'Bastone d\'argento magistrale · INT'
    },
    smithIntSilverHammer: {
      name: 'Bastone d\'argento · INT'
    },
    smithMasterIntSilverShield: {
      name: 'Tomo d\'argento magistrale · INT'
    },
    smithIntSilverShield: {
      name: 'Tomo d\'argento · INT'
    },
    smithMasterIntSilverHelm: {
      name: 'Diadema d\'argento magistrale · INT'
    },
    smithIntSilverHelm: {
      name: 'Diadema d\'argento · INT'
    },
    smithMasterIntSilverPlate: {
      name: 'Veste d\'argento magistrale · INT'
    },
    smithIntSilverPlate: {
      name: 'Veste d\'argento · INT'
    },
    smithMasterIntSilverGreaves: {
      name: 'Stivali d\'argento magistrale · INT'
    },
    smithIntSilverGreaves: {
      name: 'Stivali d\'argento · INT'
    },
    smithMasterIntGoldSword: {
      name: 'Bacchetta d\'oro magistrale · INT'
    },
    smithIntGoldSword: {
      name: 'Bacchetta d\'oro · INT'
    },
    smithMasterIntGoldHammer: {
      name: 'Bastone d\'oro magistrale · INT'
    },
    smithIntGoldHammer: {
      name: 'Bastone d\'oro · INT'
    },
    smithMasterIntGoldShield: {
      name: 'Tomo d\'oro magistrale · INT'
    },
    smithIntGoldShield: {
      name: 'Tomo d\'oro · INT'
    },
    smithMasterIntGoldHelm: {
      name: 'Diadema d\'oro magistrale · INT'
    },
    smithIntGoldHelm: {
      name: 'Diadema d\'oro · INT'
    },
    smithMasterIntGoldPlate: {
      name: 'Veste d\'oro magistrale · INT'
    },
    smithIntGoldPlate: {
      name: 'Veste d\'oro · INT'
    },
    smithMasterIntGoldGreaves: {
      name: 'Stivali d\'oro magistrale · INT'
    },
    smithIntGoldGreaves: {
      name: 'Stivali d\'oro · INT'
    },
    smithMasterIntMithrilSword: {
      name: 'Bacchetta di mithril magistrale · INT'
    },
    smithMasterIntAdamantSword: {
      name: 'Bacchetta di adamantite magistrale · INT'
    },
    smithMasterIntAetheriteSword: {
      name: 'Bacchetta di eterite magistrale · INT'
    },
    smithIntMithrilSword: {
      name: 'Bacchetta di mithril · INT'
    },
    smithIntAdamantSword: {
      name: 'Bacchetta di adamantite · INT'
    },
    smithIntAetheriteSword: {
      name: 'Bacchetta di eterite · INT'
    },
    smithMasterIntMithrilHammer: {
      name: 'Bastone di mithril magistrale · INT'
    },
    smithMasterIntAdamantHammer: {
      name: 'Bastone di adamantite magistrale · INT'
    },
    smithMasterIntAetheriteHammer: {
      name: 'Bastone di eterite magistrale · INT'
    },
    smithIntMithrilHammer: {
      name: 'Bastone di mithril · INT'
    },
    smithIntAdamantHammer: {
      name: 'Bastone di adamantite · INT'
    },
    smithIntAetheriteHammer: {
      name: 'Bastone di eterite · INT'
    },
    smithMasterIntMithrilShield: {
      name: 'Tomo di mithril magistrale · INT'
    },
    smithMasterIntAdamantShield: {
      name: 'Tomo di adamantite magistrale · INT'
    },
    smithMasterIntAetheriteShield: {
      name: 'Tomo di eterite magistrale · INT'
    },
    smithIntMithrilShield: {
      name: 'Tomo di mithril · INT'
    },
    smithIntAdamantShield: {
      name: 'Tomo di adamantite · INT'
    },
    smithIntAetheriteShield: {
      name: 'Tomo di eterite · INT'
    },
    smithMasterIntMithrilHelm: {
      name: 'Diadema di mithril magistrale · INT'
    },
    smithMasterIntAdamantHelm: {
      name: 'Diadema di adamantite magistrale · INT'
    },
    smithMasterIntAetheriteHelm: {
      name: 'Diadema di eterite magistrale · INT'
    },
    smithIntMithrilHelm: {
      name: 'Diadema di mithril · INT'
    },
    smithIntAdamantHelm: {
      name: 'Diadema di adamantite · INT'
    },
    smithIntAetheriteHelm: {
      name: 'Diadema di eterite · INT'
    },
    smithMasterIntMithrilPlate: {
      name: 'Veste di mithril magistrale · INT'
    },
    smithMasterIntAdamantPlate: {
      name: 'Veste di adamantite magistrale · INT'
    },
    smithMasterIntAetheritePlate: {
      name: 'Veste di eterite magistrale · INT'
    },
    smithIntMithrilPlate: {
      name: 'Veste di mithril · INT'
    },
    smithIntAdamantPlate: {
      name: 'Veste di adamantite · INT'
    },
    smithIntAetheritePlate: {
      name: 'Veste di eterite · INT'
    },
    smithMasterIntMithrilGreaves: {
      name: 'Stivali di mithril magistrale · INT'
    },
    smithMasterIntAdamantGreaves: {
      name: 'Stivali di adamantite magistrale · INT'
    },
    smithMasterIntAetheriteGreaves: {
      name: 'Stivali di eterite magistrale · INT'
    },
    smithIntMithrilGreaves: {
      name: 'Stivali di mithril · INT'
    },
    smithIntAdamantGreaves: {
      name: 'Stivali di adamantite · INT'
    },
    smithIntAetheriteGreaves: {
      name: 'Stivali di eterite · INT'
    },
    smithMasterSklIronSword: {
      name: 'Pistola di ferro magistrale · TEC'
    },
    smithSklIronSword: {
      name: 'Pistola di ferro · TEC'
    },
    smithMasterSklIronHammer: {
      name: 'Fucile di ferro magistrale · TEC'
    },
    smithSklIronHammer: {
      name: 'Fucile di ferro · TEC'
    },
    smithMasterSklIronShield: {
      name: 'Batteria di ferro magistrale · TEC'
    },
    smithSklIronShield: {
      name: 'Batteria di ferro · TEC'
    },
    smithMasterSklIronHelm: {
      name: 'Berretto di ferro magistrale · TEC'
    },
    smithSklIronHelm: {
      name: 'Berretto di ferro · TEC'
    },
    smithMasterSklIronPlate: {
      name: 'Imbracatura di ferro magistrale · TEC'
    },
    smithSklIronPlate: {
      name: 'Imbracatura di ferro · TEC'
    },
    smithMasterSklIronGreaves: {
      name: 'Stivali di ferro magistrale · TEC'
    },
    smithSklIronGreaves: {
      name: 'Stivali di ferro · TEC'
    },
    smithMasterSklSilverSword: {
      name: 'Pistola d\'argento magistrale · TEC'
    },
    smithSklSilverSword: {
      name: 'Pistola d\'argento · TEC'
    },
    smithMasterSklSilverHammer: {
      name: 'Fucile d\'argento magistrale · TEC'
    },
    smithSklSilverHammer: {
      name: 'Fucile d\'argento · TEC'
    },
    smithMasterSklSilverShield: {
      name: 'Batteria d\'argento magistrale · TEC'
    },
    smithSklSilverShield: {
      name: 'Batteria d\'argento · TEC'
    },
    smithMasterSklSilverHelm: {
      name: 'Berretto d\'argento magistrale · TEC'
    },
    smithSklSilverHelm: {
      name: 'Berretto d\'argento · TEC'
    },
    smithMasterSklSilverPlate: {
      name: 'Imbracatura d\'argento magistrale · TEC'
    },
    smithSklSilverPlate: {
      name: 'Imbracatura d\'argento · TEC'
    },
    smithMasterSklSilverGreaves: {
      name: 'Stivali d\'argento magistrale · TEC'
    },
    smithSklSilverGreaves: {
      name: 'Stivali d\'argento · TEC'
    },
    smithMasterSklGoldSword: {
      name: 'Pistola d\'oro magistrale · TEC'
    },
    smithSklGoldSword: {
      name: 'Pistola d\'oro · TEC'
    },
    smithMasterSklGoldHammer: {
      name: 'Fucile d\'oro magistrale · TEC'
    },
    smithSklGoldHammer: {
      name: 'Fucile d\'oro · TEC'
    },
    smithMasterSklGoldShield: {
      name: 'Batteria d\'oro magistrale · TEC'
    },
    smithSklGoldShield: {
      name: 'Batteria d\'oro · TEC'
    },
    smithMasterSklGoldHelm: {
      name: 'Berretto d\'oro magistrale · TEC'
    },
    smithSklGoldHelm: {
      name: 'Berretto d\'oro · TEC'
    },
    smithMasterSklGoldPlate: {
      name: 'Imbracatura d\'oro magistrale · TEC'
    },
    smithSklGoldPlate: {
      name: 'Imbracatura d\'oro · TEC'
    },
    smithMasterSklGoldGreaves: {
      name: 'Stivali d\'oro magistrale · TEC'
    },
    smithSklGoldGreaves: {
      name: 'Stivali d\'oro · TEC'
    },
    smithMasterSklMithrilSword: {
      name: 'Pistola di mithril magistrale · TEC'
    },
    smithMasterSklAdamantSword: {
      name: 'Pistola di adamantite magistrale · TEC'
    },
    smithMasterSklAetheriteSword: {
      name: 'Pistola di eterite magistrale · TEC'
    },
    smithSklMithrilSword: {
      name: 'Pistola di mithril · TEC'
    },
    smithSklAdamantSword: {
      name: 'Pistola di adamantite · TEC'
    },
    smithSklAetheriteSword: {
      name: 'Pistola di eterite · TEC'
    },
    smithMasterSklMithrilHammer: {
      name: 'Fucile di mithril magistrale · TEC'
    },
    smithMasterSklAdamantHammer: {
      name: 'Fucile di adamantite magistrale · TEC'
    },
    smithMasterSklAetheriteHammer: {
      name: 'Fucile di eterite magistrale · TEC'
    },
    smithSklMithrilHammer: {
      name: 'Fucile di mithril · TEC'
    },
    smithSklAdamantHammer: {
      name: 'Fucile di adamantite · TEC'
    },
    smithSklAetheriteHammer: {
      name: 'Fucile di eterite · TEC'
    },
    smithMasterSklMithrilShield: {
      name: 'Batteria di mithril magistrale · TEC'
    },
    smithMasterSklAdamantShield: {
      name: 'Batteria di adamantite magistrale · TEC'
    },
    smithMasterSklAetheriteShield: {
      name: 'Batteria di eterite magistrale · TEC'
    },
    smithSklMithrilShield: {
      name: 'Batteria di mithril · TEC'
    },
    smithSklAdamantShield: {
      name: 'Batteria di adamantite · TEC'
    },
    smithSklAetheriteShield: {
      name: 'Batteria di eterite · TEC'
    },
    smithMasterSklMithrilHelm: {
      name: 'Berretto di mithril magistrale · TEC'
    },
    smithMasterSklAdamantHelm: {
      name: 'Berretto di adamantite magistrale · TEC'
    },
    smithMasterSklAetheriteHelm: {
      name: 'Berretto di eterite magistrale · TEC'
    },
    smithSklMithrilHelm: {
      name: 'Berretto di mithril · TEC'
    },
    smithSklAdamantHelm: {
      name: 'Berretto di adamantite · TEC'
    },
    smithSklAetheriteHelm: {
      name: 'Berretto di eterite · TEC'
    },
    smithMasterSklMithrilPlate: {
      name: 'Imbracatura di mithril magistrale · TEC'
    },
    smithMasterSklAdamantPlate: {
      name: 'Imbracatura di adamantite magistrale · TEC'
    },
    smithMasterSklAetheritePlate: {
      name: 'Imbracatura di eterite magistrale · TEC'
    },
    smithSklMithrilPlate: {
      name: 'Imbracatura di mithril · TEC'
    },
    smithSklAdamantPlate: {
      name: 'Imbracatura di adamantite · TEC'
    },
    smithSklAetheritePlate: {
      name: 'Imbracatura di eterite · TEC'
    },
    smithMasterSklMithrilGreaves: {
      name: 'Stivali di mithril magistrale · TEC'
    },
    smithMasterSklAdamantGreaves: {
      name: 'Stivali di adamantite magistrale · TEC'
    },
    smithMasterSklAetheriteGreaves: {
      name: 'Stivali di eterite magistrale · TEC'
    },
    smithSklMithrilGreaves: {
      name: 'Stivali di mithril · TEC'
    },
    smithSklAdamantGreaves: {
      name: 'Stivali di adamantite · TEC'
    },
    smithSklAetheriteGreaves: {
      name: 'Stivali di eterite · TEC'
    },
    smithMasterChaIronSword: {
      name: 'Scettro di ferro magistrale · CAR'
    },
    smithChaIronSword: {
      name: 'Scettro di ferro · CAR'
    },
    smithMasterChaIronHammer: {
      name: 'Stendardo di ferro magistrale · CAR'
    },
    smithChaIronHammer: {
      name: 'Stendardo di ferro · CAR'
    },
    smithMasterChaIronShield: {
      name: 'Codice di ferro magistrale · CAR'
    },
    smithChaIronShield: {
      name: 'Codice di ferro · CAR'
    },
    smithMasterChaIronHelm: {
      name: 'Corona di ferro magistrale · CAR'
    },
    smithChaIronHelm: {
      name: 'Corona di ferro · CAR'
    },
    smithMasterChaIronPlate: {
      name: 'Tabarro di ferro magistrale · CAR'
    },
    smithChaIronPlate: {
      name: 'Tabarro di ferro · CAR'
    },
    smithMasterChaIronGreaves: {
      name: 'Stivali di ferro magistrale · CAR'
    },
    smithChaIronGreaves: {
      name: 'Stivali di ferro · CAR'
    },
    smithMasterChaSilverSword: {
      name: 'Scettro d\'argento magistrale · CAR'
    },
    smithChaSilverSword: {
      name: 'Scettro d\'argento · CAR'
    },
    smithMasterChaSilverHammer: {
      name: 'Stendardo d\'argento magistrale · CAR'
    },
    smithChaSilverHammer: {
      name: 'Stendardo d\'argento · CAR'
    },
    smithMasterChaSilverShield: {
      name: 'Codice d\'argento magistrale · CAR'
    },
    smithChaSilverShield: {
      name: 'Codice d\'argento · CAR'
    },
    smithMasterChaSilverHelm: {
      name: 'Corona d\'argento magistrale · CAR'
    },
    smithChaSilverHelm: {
      name: 'Corona d\'argento · CAR'
    },
    smithMasterChaSilverPlate: {
      name: 'Tabarro d\'argento magistrale · CAR'
    },
    smithChaSilverPlate: {
      name: 'Tabarro d\'argento · CAR'
    },
    smithMasterChaSilverGreaves: {
      name: 'Stivali d\'argento magistrale · CAR'
    },
    smithChaSilverGreaves: {
      name: 'Stivali d\'argento · CAR'
    },
    smithMasterChaGoldSword: {
      name: 'Scettro d\'oro magistrale · CAR'
    },
    smithChaGoldSword: {
      name: 'Scettro d\'oro · CAR'
    },
    smithMasterChaGoldHammer: {
      name: 'Stendardo d\'oro magistrale · CAR'
    },
    smithChaGoldHammer: {
      name: 'Stendardo d\'oro · CAR'
    },
    smithMasterChaGoldShield: {
      name: 'Codice d\'oro magistrale · CAR'
    },
    smithChaGoldShield: {
      name: 'Codice d\'oro · CAR'
    },
    smithMasterChaGoldHelm: {
      name: 'Corona d\'oro magistrale · CAR'
    },
    smithChaGoldHelm: {
      name: 'Corona d\'oro · CAR'
    },
    smithMasterChaGoldPlate: {
      name: 'Tabarro d\'oro magistrale · CAR'
    },
    smithChaGoldPlate: {
      name: 'Tabarro d\'oro · CAR'
    },
    smithMasterChaGoldGreaves: {
      name: 'Stivali d\'oro magistrale · CAR'
    },
    smithChaGoldGreaves: {
      name: 'Stivali d\'oro · CAR'
    },
    smithMasterChaMithrilSword: {
      name: 'Scettro di mithril magistrale · CAR'
    },
    smithMasterChaAdamantSword: {
      name: 'Scettro di adamantite magistrale · CAR'
    },
    smithMasterChaAetheriteSword: {
      name: 'Scettro di eterite magistrale · CAR'
    },
    smithChaMithrilSword: {
      name: 'Scettro di mithril · CAR'
    },
    smithChaAdamantSword: {
      name: 'Scettro di adamantite · CAR'
    },
    smithChaAetheriteSword: {
      name: 'Scettro di eterite · CAR'
    },
    smithMasterChaMithrilHammer: {
      name: 'Stendardo di mithril magistrale · CAR'
    },
    smithMasterChaAdamantHammer: {
      name: 'Stendardo di adamantite magistrale · CAR'
    },
    smithMasterChaAetheriteHammer: {
      name: 'Stendardo di eterite magistrale · CAR'
    },
    smithChaMithrilHammer: {
      name: 'Stendardo di mithril · CAR'
    },
    smithChaAdamantHammer: {
      name: 'Stendardo di adamantite · CAR'
    },
    smithChaAetheriteHammer: {
      name: 'Stendardo di eterite · CAR'
    },
    smithMasterChaMithrilShield: {
      name: 'Codice di mithril magistrale · CAR'
    },
    smithMasterChaAdamantShield: {
      name: 'Codice di adamantite magistrale · CAR'
    },
    smithMasterChaAetheriteShield: {
      name: 'Codice di eterite magistrale · CAR'
    },
    smithChaMithrilShield: {
      name: 'Codice di mithril · CAR'
    },
    smithChaAdamantShield: {
      name: 'Codice di adamantite · CAR'
    },
    smithChaAetheriteShield: {
      name: 'Codice di eterite · CAR'
    },
    smithMasterChaMithrilHelm: {
      name: 'Corona di mithril magistrale · CAR'
    },
    smithMasterChaAdamantHelm: {
      name: 'Corona di adamantite magistrale · CAR'
    },
    smithMasterChaAetheriteHelm: {
      name: 'Corona di eterite magistrale · CAR'
    },
    smithChaMithrilHelm: {
      name: 'Corona di mithril · CAR'
    },
    smithChaAdamantHelm: {
      name: 'Corona di adamantite · CAR'
    },
    smithChaAetheriteHelm: {
      name: 'Corona di eterite · CAR'
    },
    smithMasterChaMithrilPlate: {
      name: 'Tabarro di mithril magistrale · CAR'
    },
    smithMasterChaAdamantPlate: {
      name: 'Tabarro di adamantite magistrale · CAR'
    },
    smithMasterChaAetheritePlate: {
      name: 'Tabarro di eterite magistrale · CAR'
    },
    smithChaMithrilPlate: {
      name: 'Tabarro di mithril · CAR'
    },
    smithChaAdamantPlate: {
      name: 'Tabarro di adamantite · CAR'
    },
    smithChaAetheritePlate: {
      name: 'Tabarro di eterite · CAR'
    },
    smithMasterChaMithrilGreaves: {
      name: 'Stivali di mithril magistrale · CAR'
    },
    smithMasterChaAdamantGreaves: {
      name: 'Stivali di adamantite magistrale · CAR'
    },
    smithMasterChaAetheriteGreaves: {
      name: 'Stivali di eterite magistrale · CAR'
    },
    smithChaMithrilGreaves: {
      name: 'Stivali di mithril · CAR'
    },
    smithChaAdamantGreaves: {
      name: 'Stivali di adamantite · CAR'
    },
    smithChaAetheriteGreaves: {
      name: 'Stivali di eterite · CAR'
    },
    smithMasterEndIronSword: {
      name: 'Mazza di ferro magistrale · VIG'
    },
    smithEndIronSword: {
      name: 'Mazza di ferro · VIG'
    },
    smithMasterEndIronHammer: {
      name: 'Ascia di ferro magistrale · VIG'
    },
    smithEndIronHammer: {
      name: 'Ascia di ferro · VIG'
    },
    smithMasterEndIronShield: {
      name: 'Scudo di ferro magistrale · VIG'
    },
    smithEndIronShield: {
      name: 'Scudo di ferro · VIG'
    },
    smithMasterEndIronHelm: {
      name: 'Elmo di ferro magistrale · VIG'
    },
    smithEndIronHelm: {
      name: 'Elmo di ferro · VIG'
    },
    smithMasterEndIronPlate: {
      name: 'Corazza di ferro magistrale · VIG'
    },
    smithEndIronPlate: {
      name: 'Corazza di ferro · VIG'
    },
    smithMasterEndIronGreaves: {
      name: 'Schinieri di ferro magistrali · VIG'
    },
    smithEndIronGreaves: {
      name: 'Schinieri di ferro · VIG'
    },
    smithMasterEndSilverSword: {
      name: 'Mazza d\'argento magistrale · VIG'
    },
    smithEndSilverSword: {
      name: 'Mazza d\'argento · VIG'
    },
    smithMasterEndSilverHammer: {
      name: 'Ascia d\'argento magistrale · VIG'
    },
    smithEndSilverHammer: {
      name: 'Ascia d\'argento · VIG'
    },
    smithMasterEndSilverShield: {
      name: 'Scudo d’argento magistrale · VIG'
    },
    smithEndSilverShield: {
      name: 'Scudo d’argento · VIG'
    },
    smithMasterEndSilverHelm: {
      name: 'Elmo d’argento magistrale · VIG'
    },
    smithEndSilverHelm: {
      name: 'Elmo d’argento · VIG'
    },
    smithMasterEndSilverPlate: {
      name: 'Corazza d’argento magistrale · VIG'
    },
    smithEndSilverPlate: {
      name: 'Corazza d’argento · VIG'
    },
    smithMasterEndSilverGreaves: {
      name: 'Schinieri d’argento magistrali · VIG'
    },
    smithEndSilverGreaves: {
      name: 'Schinieri d’argento · VIG'
    },
    smithMasterEndGoldSword: {
      name: 'Mazza d\'oro magistrale · VIG'
    },
    smithEndGoldSword: {
      name: 'Mazza d\'oro · VIG'
    },
    smithMasterEndGoldHammer: {
      name: 'Ascia d\'oro magistrale · VIG'
    },
    smithEndGoldHammer: {
      name: 'Ascia d\'oro · VIG'
    },
    smithMasterEndGoldShield: {
      name: 'Scudo d’oro magistrale · VIG'
    },
    smithEndGoldShield: {
      name: 'Scudo d’oro · VIG'
    },
    smithMasterEndGoldHelm: {
      name: 'Elmo d’oro magistrale · VIG'
    },
    smithEndGoldHelm: {
      name: 'Elmo d’oro · VIG'
    },
    smithMasterEndGoldPlate: {
      name: 'Corazza d’oro magistrale · VIG'
    },
    smithEndGoldPlate: {
      name: 'Corazza d’oro · VIG'
    },
    smithMasterEndGoldGreaves: {
      name: 'Schinieri d’oro magistrali · VIG'
    },
    smithEndGoldGreaves: {
      name: 'Schinieri d’oro · VIG'
    },
    smithMasterEndMithrilSword: {
      name: 'Mazza di mithril magistrale · VIG'
    },
    smithMasterEndAdamantSword: {
      name: 'Mazza di adamantite magistrale · VIG'
    },
    smithMasterEndAetheriteSword: {
      name: 'Mazza di eterite magistrale · VIG'
    },
    smithEndMithrilSword: {
      name: 'Mazza di mithril · VIG'
    },
    smithEndAdamantSword: {
      name: 'Mazza di adamantite · VIG'
    },
    smithEndAetheriteSword: {
      name: 'Mazza di eterite · VIG'
    },
    smithMasterEndMithrilHammer: {
      name: 'Ascia di mithril magistrale · VIG'
    },
    smithMasterEndAdamantHammer: {
      name: 'Ascia di adamantite magistrale · VIG'
    },
    smithMasterEndAetheriteHammer: {
      name: 'Ascia di eterite magistrale · VIG'
    },
    smithEndMithrilHammer: {
      name: 'Ascia di mithril · VIG'
    },
    smithEndAdamantHammer: {
      name: 'Ascia di adamantite · VIG'
    },
    smithEndAetheriteHammer: {
      name: 'Ascia di eterite · VIG'
    },
    smithMasterEndMithrilShield: {
      name: 'Scudo di mithril magistrale · VIG'
    },
    smithMasterEndAdamantShield: {
      name: 'Scudo di adamantite magistrale · VIG'
    },
    smithMasterEndAetheriteShield: {
      name: 'Scudo di eterite magistrale · VIG'
    },
    smithEndMithrilShield: {
      name: 'Scudo di mithril · VIG'
    },
    smithEndAdamantShield: {
      name: 'Scudo di adamantite · VIG'
    },
    smithEndAetheriteShield: {
      name: 'Scudo di eterite · VIG'
    },
    smithMasterEndMithrilHelm: {
      name: 'Elmo di mithril magistrale · VIG'
    },
    smithMasterEndAdamantHelm: {
      name: 'Elmo di adamantite magistrale · VIG'
    },
    smithMasterEndAetheriteHelm: {
      name: 'Elmo di eterite magistrale · VIG'
    },
    smithEndMithrilHelm: {
      name: 'Elmo di mithril · VIG'
    },
    smithEndAdamantHelm: {
      name: 'Elmo di adamantite · VIG'
    },
    smithEndAetheriteHelm: {
      name: 'Elmo di eterite · VIG'
    },
    smithMasterEndMithrilPlate: {
      name: 'Corazza di mithril magistrale · VIG'
    },
    smithMasterEndAdamantPlate: {
      name: 'Corazza di adamantite magistrale · VIG'
    },
    smithMasterEndAetheritePlate: {
      name: 'Corazza di eterite magistrale · VIG'
    },
    smithEndMithrilPlate: {
      name: 'Corazza di mithril · VIG'
    },
    smithEndAdamantPlate: {
      name: 'Corazza di adamantite · VIG'
    },
    smithEndAetheritePlate: {
      name: 'Corazza di eterite · VIG'
    },
    smithMasterEndMithrilGreaves: {
      name: 'Schinieri di mithril magistrali · VIG'
    },
    smithMasterEndAdamantGreaves: {
      name: 'Schinieri di adamantite magistrali · VIG'
    },
    smithMasterEndAetheriteGreaves: {
      name: 'Schinieri di eterite magistrali · VIG'
    },
    smithEndMithrilGreaves: {
      name: 'Schinieri di mithril · VIG'
    },
    smithEndAdamantGreaves: {
      name: 'Schinieri di adamantite · VIG'
    },
    smithEndAetheriteGreaves: {
      name: 'Schinieri di eterite · VIG'
    },
    smithIronSword: {
      name: 'Spada di ferro'
    },
    rustedShortsword: {
      name: 'Spada corta arrugginita'
    },
    hedgeMagesHat: { name: "Cappello dello stregone di siepe" },
    denMothersRing: { name: "Anello della madre della tana" },
    sunfordBlade: {
      name: "Lama di Sunford"
    },
    apprenticeStaff: {
      name: 'Bastone da apprendista'
    },
    scoutsHandgun: {
      name: 'Pistola da esploratore'
    },
    ironBroadsword: {
      name: 'Spadone di ferro'
    },
    vipinsStiletto: {
      name: 'Stiletto di Vipin'
    },
    aetherCarbine: {
      name: 'Carabina a etere'
    },
    ashenGreatsword: {
      name: 'Spada grande di cenere'
    },
    archmageWand: {
      name: 'Bacchetta dell’arcimago'
    },
    chronoBlade: {
      name: 'Lama crono'
    },
    bloodForgedAxe: {
      name: 'Ascia forgiata nel sangue'
    },
    voidCannon: {
      name: 'Cannone del Vuoto'
    },
    dragonSmasher: {
      name: 'Schiacciadraghi'
    },
    bladeOfTheUnbound: {
      name: 'Lama dell’Indomabile'
    },
    aetheriumDestroyer: {
      name: 'Distruttore di eterio'
    },
    woodenBuckler: {
      name: 'Brocchiere di legno'
    },
    tomeOfNovices: {
      name: 'Tomo dei novizi'
    },
    ironShield: {
      name: 'Scudo di ferro'
    },
    syringeOfTheAdept: {
      name: 'Siringa dell’adepto'
    },
    aethericBattery: {
      name: 'Batteria eterica'
    },
    aegisTowerShield: {
      name: 'Scudo torre dell’Egida'
    },
    orbOfEternalFlame: {
      name: 'Globo della fiamma eterna'
    },
    shieldOfTheFallen: {
      name: 'Scudo dei Caduti'
    },
    paddedTunic: {
      name: 'Tunica imbottita'
    },
    leatherDoublet: {
      name: 'Farsetto di cuoio'
    },
    chainmailVest: {
      name: 'Gilet di maglia'
    },
    scholarsRobe: {
      name: 'Veste da studioso'
    },
    reinforcedPlate: {
      name: 'Piastre rinforzate'
    },
    assassinsGarb: {
      name: 'Tenuta da assassino'
    },
    chronoWeaverCloak: {
      name: 'Mantello del Cronotessitore'
    },
    bloodSoakedPlate: {
      name: 'Piastre intrise di sangue'
    },
    exoArmorChassis: {
      name: 'Telaio di esoarmatura'
    },
    dragonscaleHauberk: {
      name: 'Usbergo di scaglie di drago'
    },
    vestmentsOfSovereign: {
      name: 'Paramenti del Sovrano'
    },
    armorOfTheTitan: {
      name: 'Armatura del Titano'
    },
    quiltedCap: {
      name: 'Berretto imbottito'
    },
    stalkersHood: {
      name: 'Cappuccio del cacciatore'
    },
    ironcladHelm: {
      name: 'Elmo corazzato'
    },
    seersCirclet: {
      name: 'Cerchietto del veggente'
    },
    wyrmguardGreathelm: {
      name: 'Grand’elmo guardiawyrm'
    },
    hatOfTheStarweaver: {
      name: 'Cappello del Tessistelle'
    },
    hideGloves: {
      name: 'Guanti di cuoio'
    },
    ironGauntlets: {
      name: 'Guanti di ferro'
    },
    emberweaveGloves: {
      name: 'Guanti di trama di brace'
    },
    duelistsGrips: {
      name: 'Impugnature del duellante'
    },
    voidforgedGauntlets: {
      name: 'Guanti forgiati nel Vuoto'
    },
    gripsOfTheTempest: {
      name: 'Morse della tempesta'
    },
    trailBoots: {
      name: 'Stivali da sentiero'
    },
    pathfindersBoots: {
      name: 'Stivali dell’esploratore'
    },
    forgeplateGreaves: {
      name: 'Schinieri di fucina'
    },
    mistwalkerBoots: {
      name: 'Stivali del camminatore di nebbia'
    },
    stormstrideGreaves: {
      name: 'Schinieri del passo di tempesta'
    },
    treadsOfTheHorizon: {
      name: 'Passi dell’orizzonte'
    },
    copperBand: {
      name: 'Fascetta di rame'
    },
    ringOfMending: {
      name: 'Anello del risanamento'
    },
    bandOfSwiftness: {
      name: 'Fascetta della rapidità'
    },
    castersEmblem: {
      name: 'Emblema dell’incantatore'
    },
    infiltratorsCharm: {
      name: 'Amuleto dell’infiltrato'
    },
    timekeepersHourglass: {
      name: 'Clessidra del Custode del tempo'
    },
    oraclesHourglass: { name: 'Clessidra dell\'Oracolo' },
    ringOfTheVampyre: {
      name: 'Anello del Vampiro'
    },
    sovereignsSignet: {
      name: 'Sigillo del Sovrano'
    },
    heraldsPin: {
      name: 'Spilla dell\'araldo'
    },
    hymnalOfTheRoad: {
      name: 'Innario della strada'
    },
    shepherdsCrook: {
      name: 'Bastone del pastore'
    },
    minstrelsHat: {
      name: 'Cappello del menestrello'
    },
    pilgrimsSandals: {
      name: 'Sandali del pellegrino'
    },
    falconersGloves: {
      name: 'Guanti del falconiere'
    },
    bellOfTheHerd: {
      name: 'Campanaccio del gregge'
    },
    bannerOfTheHost: {
      name: 'Stendardo dell\'esercito'
    },
    heraldsTabard: {
      name: 'Tabarro dell\'araldo'
    },
    codexOfOaths: {
      name: 'Codice dei giuramenti'
    },
    crownOfTheRightfulKing: {
      name: 'Corona del re legittimo'
    },
    scepterOfTheFirstKing: {
      name: 'Scettro del primo re'
    },
    pickpocketsKnife: {
      name: 'Coltello del borseggiatore'
    },
    serpentsFang: {
      name: 'Zanna di serpente'
    },
    phantomRapier: {
      name: 'Stocco fantasma'
    },
    fangOfTheWindless: {
      name: 'Zanna del Senzavento'
    },
    roguesBuckler: {
      name: 'Brocchiere del furfante'
    },
    venomVial: {
      name: 'Fiala di veleno'
    },
    swiftguardBuckler: {
      name: 'Brocchiere della guardia rapida'
    },
    nightshadeFlask: {
      name: 'Fiasco di belladonna'
    },
    windveilTarge: {
      name: 'Targa del velo di vento'
    },
    shadowdancersBuckler: {
      name: 'Brocchiere del danzatore d\'ombra'
    },
    scoutsBandana: {
      name: 'Bandana dell\'esploratore'
    },
    nightcowl: {
      name: 'Cappuccio notturno'
    },
    shadowveilHood: {
      name: 'Cappuccio del velo d\'ombra'
    },
    windrunnersCap: {
      name: 'Berretto del corridore del vento'
    },
    maskOfTheSilentWind: {
      name: 'Maschera del vento silenzioso'
    },
    rangersJerkin: {
      name: 'Farsetto del ranger'
    },
    nightstalkerLeathers: {
      name: 'Cuoio del predatore notturno'
    },
    windridersHarness: {
      name: 'Imbracatura del cavaliere del vento'
    },
    mantleOfTheShadowDancer: {
      name: 'Mantello del danzatore d\'ombra'
    },
    thiefsGloves: {
      name: 'Guanti da ladro'
    },
    cutpurseGloves: {
      name: 'Guanti da tagliaborse'
    },
    glovesOfTheGale: {
      name: 'Guanti della bufera'
    },
    softSoledShoes: {
      name: 'Scarpe a suola morbida'
    },
    catStepBoots: {
      name: 'Stivali passo di gatto'
    },
    shadowstepBoots: {
      name: 'Stivali passo d\'ombra'
    },
    windstrideBoots: {
      name: 'Stivali passo di vento'
    },
    luckyCoin: {
      name: 'Moneta fortunata'
    },
    shadowBand: {
      name: 'Anello d\'ombra'
    },
    sandglassOfTheSwift: {
      name: 'Clessidra del rapido'
    },
    talonCharm: {
      name: 'Amuleto d\'artiglio'
    },
    windheart: {
      name: 'Cuore di vento'
    },
    ashwallHeater: {
      name: 'Scudo Muro di Cenere'
    },
    wyrmhidePavise: {
      name: 'Pavese di pelle di viverna'
    },
    footmansKettleHat: {
      name: 'Cappello a pentola del fante'
    },
    ironbrowSallet: {
      name: 'Celata dalle sopracciglia di ferro'
    },
    warlordsBarbute: {
      name: 'Barbuta del signore della guerra'
    },
    helmOfTheSunderedThrone: {
      name: 'Elmo del trono spezzato'
    },
    recruitsCuirass: {
      name: 'Corazza della recluta'
    },
    stonecuttersMitts: {
      name: 'Muffole dello scalpellino'
    },
    ashforgedGauntlets: {
      name: 'Guanti d\'arme forgiati nella cenere'
    },
    warbringerGauntlets: {
      name: 'Guanti d\'arme del portatore di guerra'
    },
    titanfistGauntlets: {
      name: 'Guanti d\'arme pugno di titano'
    },
    footmansGreaves: {
      name: 'Schinieri del fante'
    },
    ironshodGreaves: {
      name: 'Schinieri ferrati'
    },
    warlordsSabatons: {
      name: 'Schinieri del signore della guerra'
    },
    greavesOfTheMountainfall: {
      name: 'Schinieri della frana'
    },
    sergeantsSignet: {
      name: 'Sigillo del sergente'
    },
    brawlersKnuckleRing: {
      name: 'Tirapugni dell\'attaccabrighe'
    },
    bloodiedWarMedal: {
      name: 'Medaglia di guerra insanguinata'
    },
    watchmansCudgel: {
      name: 'Randello della sentinella'
    },
    ironboundMace: {
      name: 'Mazza fasciata di ferro'
    },
    stonehideCleaver: {
      name: 'Spaccapietra di pelle di pietra'
    },
    bulwarkMaul: {
      name: 'Maglio del baluardo'
    },
    mountainsplitterAxe: {
      name: 'Ascia spaccamontagne'
    },
    everstandWarmace: {
      name: 'Mazza da guerra incrollabile'
    },
    emberwallBastion: {
      name: 'Bastione del muro di brace'
    },
    stonewardenHelm: {
      name: 'Elmo del guardiano di pietra'
    },
    colossusVisage: {
      name: 'Volto del colosso'
    },
    diggersGauntlets: {
      name: 'Guanti d\'arme dello scavatore'
    },
    bastionGauntlets: {
      name: 'Guanti d\'arme del bastione'
    },
    glacierplateGauntlets: {
      name: 'Guanti d\'arme di placche glaciali'
    },
    gauntletsOfEndlessVigil: {
      name: 'Guanti d\'arme della veglia eterna'
    },
    hearthstoneCharm: {
      name: 'Talismano di pietra del focolare'
    },
    ironheartPendant: {
      name: 'Ciondolo cuore di ferro'
    },
    hedgewizardsWand: {
      name: 'Bacchetta dello stregone di siepe'
    },
    frostglassStaff: {
      name: 'Bastone di vetro gelido'
    },
    voidthreadWand: {
      name: 'Bacchetta di filo del vuoto'
    },
    staffOfTheStarlessSky: {
      name: 'Bastone del cielo senza stelle'
    },
    studentsGrimoire: {
      name: 'Grimorio dello studente'
    },
    frostfireOrb: {
      name: 'Sfera di fuoco gelido'
    },
    orbOfTheUnwrittenHour: {
      name: 'Sfera dell\'ora non scritta'
    },
    apprenticesPointedCap: {
      name: 'Cappello a punta dell\'apprendista'
    },
    sagesCirclet: {
      name: 'Diadema del saggio'
    },
    cinderWizardsHat: {
      name: 'Cappello del mago di cenere'
    },
    voidseerCirclet: {
      name: 'Diadema del veggente del vuoto'
    },
    apprenticesRobe: {
      name: 'Veste dell\'apprendista'
    },
    cinderthreadRobe: {
      name: 'Veste di filo di cenere'
    },
    voidwovenRobe: {
      name: 'Veste intessuta di vuoto'
    },
    inkStainedGloves: {
      name: 'Guanti macchiati d\'inchiostro'
    },
    spellthreadGloves: {
      name: 'Guanti di filo d\'incantesimo'
    },
    frostweaveGloves: {
      name: 'Guanti di tessuto gelido'
    },
    starlitGloves: {
      name: 'Guanti stellati'
    },
    glovesOfTheLastWord: {
      name: 'Guanti dell\'ultima parola'
    },
    scribesSlippers: {
      name: 'Pantofole dello scriba'
    },
    moonstepSlippers: {
      name: 'Pantofole passo di luna'
    },
    emberstepBoots: {
      name: 'Stivali passo di brace'
    },
    voidwalkerBoots: {
      name: 'Stivali del camminatore del vuoto'
    },
    bootsOfTheWanderingStar: {
      name: 'Stivali della stella errante'
    },
    glowstonePendant: {
      name: 'Ciondolo di pietra luminosa'
    },
    scholarsSeal: {
      name: 'Sigillo dello studioso'
    },
    eyeOfTheArchon: {
      name: 'Occhio dell\'arconte'
    },
    cinderRepeater: {
      name: 'Ripetitore di cenere'
    },
    glacierMortar: {
      name: 'Mortaio a mano glaciale'
    },
    sparkCell: {
      name: 'Cella a scintille'
    },
    arcCapacitor: {
      name: 'Condensatore ad arco'
    },
    aetherheartCell: {
      name: 'Cella cuore d\'etere'
    },
    marksmansVisor: {
      name: 'Visiera del tiratore'
    },
    sharpshootersCap: {
      name: 'Berretto del cecchino'
    },
    gunnersHarness: {
      name: 'Imbracatura del cannoniere'
    },
    steadyhandGloves: {
      name: 'Guanti a mano ferma'
    },
    gunsmithsGloves: {
      name: 'Guanti dell\'armaiolo'
    },
    scrappersBoots: {
      name: 'Stivali dello zuffaiolo'
    },
    sharpshooterBoots: {
      name: 'Stivali del cecchino'
    },
    firingLineBoots: {
      name: 'Stivali della linea di tiro'
    },
    steadyfootBoots: {
      name: 'Stivali piede saldo'
    },
    aetherstepBoots: {
      name: 'Stivali passo d\'etere'
    },
    bootsOfTheLastShot: {
      name: 'Stivali dell\'ultimo colpo'
    },
    brassCartridgeCharm: {
      name: 'Talismano di cartuccia d\'ottone'
    },
    deadEyeLens: {
      name: 'Lente dell\'occhio infallibile'
    },
    eagleEyeScope: {
      name: 'Mirino dell\'occhio d\'aquila'
    },
    criersBaton: {
      name: 'Bastone del banditore'
    },
    droversStandard: {
      name: 'Stendardo del mandriano'
    },
    marshalsSceptre: {
      name: 'Scettro del maresciallo'
    },
    balladBook: {
      name: 'Libro di ballate'
    },
    chronicleOfHeroes: {
      name: 'Cronaca degli eroi'
    },
    psalterOfTheHost: {
      name: 'Salterio dell\'armata'
    },
    tomeOfEternalReign: {
      name: 'Tomo del regno eterno'
    },
    heraldsCap: {
      name: 'Berretto dell\'araldo'
    },
    singersCirclet: {
      name: 'Diadema del cantore'
    },
    diademOfTenThousandVoices: {
      name: 'Diadema delle diecimila voci'
    },
    travelersWaistcoat: {
      name: 'Panciotto del viandante'
    },
    minstrelsMotley: {
      name: 'Abito rattoppato del menestrello'
    },
    troubadoursCoat: {
      name: 'Cappotto del trovatore'
    },
    marshalsGreatcoat: {
      name: 'Cappotto del maresciallo'
    },
    buskersGloves: {
      name: 'Guanti del cantastorie di strada'
    },
    drummersGloves: {
      name: 'Guanti del tamburino'
    },
    standardBearersGloves: {
      name: 'Guanti del portastendardo'
    },
    gildedParadeGloves: {
      name: 'Guanti da parata dorati'
    },
    glovesOfTheCrownedHand: {
      name: 'Guanti della mano incoronata'
    },
    wayfarersShoes: {
      name: 'Scarpe del viandante'
    },
    troubadourBoots: {
      name: 'Stivali del trovatore'
    },
    heraldsRidingBoots: {
      name: 'Stivali da cavallo dell\'araldo'
    },
    paradeBoots: {
      name: 'Stivali da parata'
    },
    bootsOfTheLongProcession: {
      name: 'Stivali della lunga processione'
    },
    silverWhistle: {
      name: 'Fischietto d\'argento'
    },
    gatheringHorn: {
      name: 'Corno di raduno'
    },
    heartOfTheMountain: {
      name: 'Cuore della montagna'
    },
    ringOfAbsolutePower: {
      name: 'Anello del potere assoluto'
    }
  },
  bag: {
    oreCount: '{ore}: {n}',
    noOre: 'Ancora nessun minerale. Estrai i filoni contro la roccia, là fuori nelle terre selvagge.',
    equip: 'Equipaggia',
    unequip: 'Togli',
    worn: 'Lo stai indossando. Toglilo per venderlo.',
    versus: 'Rispetto a {item}',
    hint: 'Tocca un oggetto per guardarlo. Toccalo ancora, o trascinalo su uno slot, per indossarlo.',
    empty: 'Niente di questo tipo nella borsa.',
    slotEmpty: '{slot}: vuoto',
    slotHolds: '{slot}: {item}',
    filter: {
      ore: 'Minerale',
      all: 'Tutto',
      weapons: 'Armi',
      armor: 'Armature',
      trinkets: 'Ninnoli',
      herbs: 'Erbe'
    },
    sort: {
      slot: 'Tipo',
      tier: 'Qualità',
      level: 'Livello'
    },
    sortBy: 'Ordina per: {by}',
    noHerbs: 'Ancora nessuna erba. Crescono nella natura selvaggia: passaci sopra per raccoglierla.',
    herbCount: '{plant}: {n}'
  },
  shop: {
    sale: "{pct}% di sconto su tutto!",
    buy: 'Compra',
    sell: 'Vendi',
    owned: 'Posseduto',
    empty: 'Oggi gli scaffali sono vuoti.',
    goods: 'In vendita',
    price: 'Prezzo',
    value: 'Pagano',
    hint: 'Tocca qualcosa sullo scaffale o nella borsa per metterlo sul tavolo, oppure trascinalo lì.',
    buyBack: 'Venduto oggi',
    buyBackOne: 'Ricompra',
    deal: 'Affare fatto!',
    say: {
      buy: 'Buona scelta. Abbine cura e lui avrà cura di te.',
      sell: 'Va bene. Qualcuno lo vorrà.',
      back: 'Hai cambiato idea? Nessun problema, eccolo.',
      poor: 'Temo sia un po’ più di quello che hai con te.'
    }
  },
  trainer: {
    learn: 'Impara',
    known: 'Appresa',
    friend: 'Sconto del 20% per gli amici di questa fazione: {faction}.',
    fee: 'Costo',
    master: {
      button: 'Padroneggia {name}',
      done: 'Padroneggiata: agisce il doppio.',
      skills: 'Impara {n} abilità di questa classe per padroneggiarne una.',
      points: 'Nessun punto maestria rimasto in questa classe (ne ottieni uno al livello 25 e uno al 35).',
      left: 'Punti maestria rimasti in questa classe: {n}. Un’abilità padroneggiata agisce il doppio.',
      mark: 'Padroneggiata'
    },
    rank: {
      label: 'Grado {n}',
      up: 'Aumenta grado',
      effect: '+{effect}% effetto, −{cd}% ricarica',
      max: 'Grado massimo',
      level: 'Il grado {n} richiede il livello {lvl}.'
    },
    hint: 'Scegli una lezione. Un bordo verde significa che puoi impararla ora.',
    block: {
      'trial': "Non hai superato la prova di questa classe.",
      'parents': "Impara prima un'abilità di {a} e una di {b}.",
      level: 'Il tuo livello è troppo basso.',
      attrs: 'I tuoi attributi sono troppo bassi.',
      gold: 'Oro insufficiente.'
    }
  },
  healer: {
    talk: 'Siediti e riposa un po’. Le tue fiale sono di nuovo piene. Se vuoi, posso venderti una cintura più grande.',
    note: 'Porti {n} pozioni in ogni zona.',
    buy: 'Una fiala in più · {n}',
    full: 'La tua cintura non ne regge altre.',
    belt: 'Cintura delle pozioni',
    slotTitle: 'Cintura ampliata',
    slotBought: 'Un posto per fiaschetta in più: ora porti {n} pozioni di salute in ogni zona e puoi tenere {n} pozioni di mana.',
    mana: {
      title: 'Pozioni di mana',
      note: 'Scorta: {n} su {max}. Restano con te tra una visita e l’altra.',
      buy: 'Una pozione di mana · {n}',
      full: 'La tua scorta è piena.'
    }
  },
  faction: {
    order: 'L’Ordine di Ferro',
    syndicate: 'Il Sindacato della Cenere',
    circle: 'Il Circolo dell’Etere'
  },
  npc: {
    weaponyLandfill: { name: "Weapony Landfill", talk: "Solo armi magiche, scontate del quaranta per cento. Ai goblin non servivano più." },
    caravanGuard: { name: "Guardia della carovana" },
    woodsTrader: { name: "Mercante ambulante" },
    'mysteriousWanderer': { 'name': "Viandante misterioso" },
    'fairPip': { 'name': "Pip" },
    'fairBess': { 'name': "La vecchia Bess" },
    'fairHob': { 'name': "Hob" },
    sunkenPriest: { name: "Il Sacerdote Sommerso" },
    'fortHale': {
      'name': "Capitano Hale",
    },
    'fortMara': {
      'name': "Anziana Mara",
    },
    'scoutWren': {
      'name': "Esploratrice Wren",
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
      name: 'Sorella Aurelle'
    },
    freedPeddler: {
      talk: 'Tutto ciò che serve a un viaggiatore. Quasi nuovo, perlopiù.',
      name: 'Odo Marrow'
    },
    plainsMiner: {
      name: 'Brann Piccofesto'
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
      name: 'Pip il Vagabondo',
      talk: 'Strada lunga e borsa leggera? Ho un po’ di tutto.'
    },
    sunfordSmith: {
      name: 'Bram il Fabbro',
      talk: 'Acciaio semplice, prezzi onesti. Prenditi il tuo tempo.'
    },
    sunfordPeddler: {
      name: 'Tilly l’Ambulante',
      talk: 'Anelli, amuleti, cianfrusaglie. Quello magari porta pure fortuna.'
    },
    trainerAegis: {
      name: 'Ser Aldric'
    },
    trainerPyro: {
      name: 'Ember Wren'
    },
    elderMara: {
      name: 'Anziana Mara'
    },
    sunfordHealer: {
      name: 'Sorella Lune'
    },
    goblinTrader: {
      name: 'Grik il Mercante',
      talk: 'La mia famiglia ha fatto questi. Buon lavoro, prezzo giusto.'
    },
    captainHale: {
      name: 'Capitano Hale'
    },
    oakArmorer: {
      name: 'Odo l’Armaiolo',
      talk: 'Metà della mia merce è finita sulle mura. Prendi quel che resta, se ti sta.'
    },
    oakMasterArmorer: {
      name: 'Mastro Odo',
      talk: 'Le piastre buone sono fuori. Ti sei guadagnato più che il diritto di dare un’occhiata.'
    },
    oakWeapons: {
      name: 'Senna Blades',
      talk: 'Affilate, bilanciate, a prezzo giusto. Non toccare i fili.'
    },
    trainerShadow: {
      name: 'Il Sussurro'
    },
    trainerSovereign: {
      name: 'Lord Castellan'
    },
    oakHealer: {
      name: 'Fratello Fenn'
    },
    blackMarket: {
      name: 'Il Ricettatore',
      talk: 'Niente domande, da una parte e dall’altra. Il Sindacato prende la sua parte.'
    },
    trainerBlood: {
      name: 'Dottor Sangrel'
    },
    syndicateBoss: {
      name: 'Madama Ash'
    },
    forgemaster: {
      name: 'Mastro forgiatore Dorn'
    },
    ironWeapons: {
      name: 'Hilda Hammerhand',
      talk: 'Tutto forgiato da nani. Se un pezzo si rompe, voglio sapere come.'
    },
    ironAetherWorks: {
      name: 'Voss l’Inventore',
      talk: 'Tutto questo viene dallo studio del nucleo. Attento, quasi tutto è carico.'
    },
    ironArmor: {
      name: 'Garrun Ironside',
      talk: 'Armature sui supporti, anelli nel vassoio.'
    },
    ironOrderArmor: {
      name: 'Quartiermastro dell’Ordine',
      talk: 'Prendi quello che ti serve. L’Ordine si prende cura dei suoi.'
    },
    trainerGeo: {
      name: 'Vecchio Piedipietra'
    },
    trainerAether: {
      name: 'Pim il Meccanico'
    },
    ironHealer: {
      name: 'Madre Brynja'
    },
    exiledSovereign: {
      name: 'Lord Castellan, in esilio'
    },
    trainerChrono: {
      name: 'Il Custode delle Ore'
    },
    mayorBrenna: {
      name: 'Sindaca Brenna Quill'
    },
    sbHealer: {
      name: 'Fratello Ansel'
    },
    sbArmorer: {
      name: 'Greta Ironvein',
      talk: 'Acciaio di montagna a prezzi di fiume. Bussa pure dove vuoi.'
    },
    sbWeapons: {
      name: 'Corvin Ashby',
      talk: 'Le Belle Lame di Ashby. Ogni filo lucidato a mano. La mia mano.'
    },
    sbJeweler: {
      name: 'Tam Marlow',
      talk: 'Anelli, amuleti, pietre portafortuna. Tutto vero. Be’, quasi tutto.'
    },
    sbMasterAegis: {
      name: 'Dama Helga Stormshield'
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
      name: 'Nonna Tova Deeproot'
    },
    sbMasterAether: {
      name: 'Professor Quint Sprocket'
    },
    sbMasterChrono: {
      name: 'Custode dell’Orologio Selwyn'
    },
    sbMasterBlood: {
      name: 'Vesper Crimsonleaf'
    },
    sbAlchemist: {
      name: 'Odile Fernwhistle'
    },
    sbGambler: {
      name: 'Madame Pell'
    },
    sunfordGambler: {
      name: 'Dob Tumbler'
    },
    sunfordCups: {
      name: 'Nell Nimblefingers'
    },
    oakGambler: {
      name: 'Silky Ren'
    },
    sbCollector: {
      name: 'Alder Vane',
      talk: 'Pezzi rari, per amici rari. Non toccare niente con le dita sporche di marmellata.'
    },
    sbFence: {
      name: 'Mirela Thorne',
      talk: 'Armature pregiate, niente domande. Be’, pochissime domande.'
    },
    sbMasterWindrunner: {
      name: 'Sefa Galewing'
    },
    sbMasterFrostwarden: {
      name: 'Halvard Rimeheart'
    },
    sbMasterLightbringer: {
      name: 'Sorella Auriel Dawnmere'
    },
    sbMasterBeastcaller: {
      name: 'Il vecchio Rowan Thistlefoot'
    },
    sbMasterElementalist: {
      name: 'Magistra Iris Fourwinds'
    },
    sbMasterSoulwarden: {
      name: 'Custode Odalys Lanternlight'
    },
    sbMasterIronmonk: {
      name: 'Maestro Oru Stillwater'
    },
    sbMasterBard: {
      name: 'Lark Merriweather'
    }
  },
  quest: {
    'banditChief': { 'title': "L'offerta del capo dei banditi", 'free': { 'label': "Libera i maestri." }, 'deal': { 'label': "Vendili al Sindacato per 750 monete d’oro." } },
    final: 'Questa scelta è definitiva.',
    needsRep: 'Reputazione {n} richiesta: {faction}',
    gold: '+{n} oro',
    goblinKing: {
      title: 'Il Re Goblin',
      slay: {
        label: 'Porre fine al suo regno.'
      },
      pact: {
        label: 'Offrire un patto commerciale con Sunford.'
      },
      ransom: {
        label: 'Prendere il suo tesoro e lasciargli la corona.'
      }
    },
    siege: {
      title: 'L’Assedio di Oakhaven',
      defend: {
        label: 'Difendere Oakhaven.'
      },
      betray: {
        label: 'Aprire la porta al Sindacato.'
      }
    },
    core: {
      title: 'Il Cuore di Ironhold',
      destroy: {
        label: 'Frantumare il nucleo.'
      },
      study: {
        label: 'Darlo al Circolo perché lo studi.'
      },
      sell: {
        label: 'Venderlo al Sindacato.'
      }
    },
    oracle: {
      title: 'L’Oracolo Annegato',
      free: {
        label: 'Spezzare le sue catene.'
      },
      slay: {
        label: 'Prendere la clessidra che custodisce.'
      }
    },
    dragon: {
      title: 'Il Drago del Vuoto',
      slay: {
        label: 'Uccidere il drago.'
      },
      pact: {
        label: 'Stringere un patto contro l’Arcidemone.'
      }
    },
    throne: {
      title: 'Il Trono Vuoto',
      order: {
        label: 'Dare il trono all’Ordine di Ferro.'
      },
      syndicate: {
        label: 'Dare il trono al Sindacato della Cenere.'
      },
      circle: {
        label: 'Dare il trono al Circolo dell’Etere.'
      },
      shatter: {
        label: 'Frantumare il trono.'
      },
      claim: {
        label: 'Sederti tu sul trono.'
      }
    }
  },
  dlg: {
    // ── The Mysterious Wanderer (afterplay phase 10) ──
    'mysteriousWanderer': {
      'hello': { '1': "Dunque. Hai fatto ciò che pochi hanno mai fatto. L'ho sentito dall'altra parte della frattura.", '2': "Insegno le vecchie vie che uniscono due scuole in una. Solo a chi se le guadagna." },
      'sealed': { '1': "L'hai sigillata. Peccato, in un certo senso. Mi piaceva la vista." },
      'ajar': { '1': "L'hai lasciata socchiusa. Audace. I demoni ti terranno sveglio." },
      'again': { '1': "Di nuovo qui. La strada è lunga, ma la percorri bene." },
      'train': { '1': "Mostrami le due metà di ciò che sei, e ne farò una sola." },
      'trial': { 'say': "Di quali prove parli?", '1': "Una porta difesa senza un graffio. Un drago ucciso senza una caduta. Cinque forgiature infernali e cinque vittorie di fila.", '2': "La morte del Leviatano e un giro perfetto all'idra. Ognuna apre una porta che posso mostrarti." },
      'who': { '1': "Un viandante. Camminavo sull'orlo della frattura prima che nascesse tuo nonno. I nomi si consumano." },
      'trainBack': { '1': "Esercitati. Due scuole litigano prima di andare d'accordo." },
      'bye': { '1': "Cammina con prudenza. Sarò qui, finché non ci sarò più." }
    },
    'fairPip': {
      'hello': { '1': "Avanti, avanti! Nove barili, una banda di imp e un maglio. Ricacciateli giù!", '2': "Gli imp saltano fuori dai barili. Colpiscine venti prima che finisca la sabbia.", '3': "Lascia stare quelli d'oro corazzati, costano una vita. Tre vittorie di fila e il premio grosso è tuo." },
      'again': { '1': "Ancora botte? Prendi il maglio!" },
      'play': { '1': "Maglio in alto! Eccoli!" },
      'who': { '1': "Pip, acchiappa-imp di mestiere. Questi li ho presi io. Mordono." },
      'playBack': { '1': "Ah! Che baccano! Ancora?" },
      'bye': { '1': "Tieni sciolto il braccio!" }
    },
    'fairBess': {
      'hello': { '1': "Cinque anelli, tre teste, e nessuna morde. L'ho intagliata io, quindi attento alla vernice.", '2': "Tieni premuto per lo slancio, rilascia per lanciare. Una testa prende l'anello solo quando passa dal centro.", '3': "Ogni testa di fila conta uno in più. Prendile tutte e cinque e ti pago come si deve." },
      'again': { '1': "Torni a sfidare la mia vecchia signora?" },
      'play': { '1': "Ecco i tuoi anelli. Lancia piano, tesoro." },
      'who': { '1': "Quarant'anni sulle strade delle fiere. L'idra è arrivata con la guerra. Mi sembrava adatta." },
      'playBack': { '1': "Niente male. Il mio povero marito lanciava peggio." },
      'bye': { '1': "Occhio alla vernice uscendo." }
    },
    'fairHob': {
      'hello': { '1': "Oh. Ciao. Vuoi fare braccio di ferro? Andrò piano. Ci proverò.", '2': "Spingi quando l'anello incontra il cerchio. Fuori tempo, scivoli.", '3': "Le braccia forti aiutano. Battimi tre volte di fila e il Maestro Forgiatore ti farà uno sconto." },
      'again': { '1': "Un altro giro? Nessuno torna mai per un altro giro." },
      'play': { '1': "Gomito sul tavolo. Quando vuoi." },
      'who': { '1': "Sono l'apprendista del Maestro Forgiatore. Dice che non conosco la mia forza." },
      'playBack': { '1': "Bella sfida. Domani mi farà male il braccio. Probabilmente." },
      'bye': { '1': "Torna presto. La forgia è molto silenziosa." }
    },
    // ── The Breaking (the afterplay, B0–B5) ──
    'story': {
      forge: { back: { '1': "La mia forgia arde di nuovo, più calda che mai. Il ferro demoniaco fonde bene.", '2': "Portami ciò che trovi là fuori. Ora so forgiarlo infernale." } },
      oracle: { lens: { '1': "Una volta mi hai liberata. Ora vedrò per te. Prendi la mia Lente.", '2': "Guarda attraverso di essa, e la mappa ti mostrerà dove attendono le grandi bestie." } },
      priest: { lens: { '1': "L'Oracolo non c'è più, quindi ora custodisco il suo tempio. La Sfinge proteggeva questo.", '2': "La sua Lente. Guarda attraverso di essa, e la mappa ti mostrerà dove attendono le grandi bestie." } },
      herbs: { scale: { '1': "Una scaglia del Leviatano! Leggera come una foglia, e galleggia.", '2': "Indossala, e le secche ti reggeranno come terra ferma." } },
      ghost: { key: { '1': "Dunque, colui che prese il mio trono. Hai ucciso la mia Idra. Bene.", '2': "Prendi la sua chiave di fuoco. Il cuore della spaccatura brucia, e solo il fuoco lo apre." } },
      syndicate: { key: { '1': "L'Idra è morta? Allora la sua chiave di fuoco va a chi paga. O a te, suppongo.", '2': "Apre il cuore della spaccatura. Va' a chiuderla, prima che si mangi i miei affari." } },
      sealed: {
        sealed: { '1': "E così la spaccatura fu sigillata, e il mondo cominciò a guarire.", '2': "Le città furono ricostruite, le canzoni furono scritte, e in tutte c'era un nome." },
        ajar: { '1': "E così la spaccatura rimase socchiusa, e il mondo imparò a viverle accanto.", '2': "Le mura restarono presidiate, il colosseo restò rumoroso, e l'eroe restò pronto." },
      },
      'rift': {
        'scream': {
          '1': "Il Signore del Vuoto cade, e la fenditura dietro di lui urla.",
          '2': "Non è mai stato il suo trono. Era la sua gabbia, e lui ne era il coperchio.",
          '3': "Ora la fenditura è aperta, e tutto ciò che il vuoto teneva addormentato si sveglia.",
        },
      },
      'wren': {
        'found': {
          '1': "Eccoti! Sono Wren, un'esploratrice. Ti ho cercato ovunque.",
          '2': "Sunford brucia. Chi poteva fuggire è andato a Guado del Bastione.",
          '3': "È il vecchio forte sulla strada per le Rupi di Cenere. Sbrigati, hanno bisogno di te.",
        },
      },
    },
    'scoutWren': {
      sealed: { '1': "Il drago non c'è più! Le strade sembrano già più leggere." },
      'hello': {
        '1': "Sei venuto! Lo sapevo. Benvenuto a Guado del Bastione.",
        '2': "Esploro le strade per il capitano. Chiedimi dove sono i guai.",
        '1__f': "Sei venuta! Lo sapevo. Benvenuta a Guado del Bastione.",
      },
      'again': {
        '1': "Già di ritorno? Le strade non si esplorano da sole.",
      },
      'who': {
        '1': "Wren. Portavo messaggi per la guardia di Sunford, prima che Sunford bruciasse.",
      },
      'rumor': {
        'plains': {
          '1': "I demoni tengono la strada delle pianure di Sunford. I maestri di Sunford sono intrappolati oltre.",
        },
        'hollows': {
          '1': "Le Grotte dei Goblin brulicano di segugi infernali. Ripuliscile e la gente di Sunford potrà tornare.",
        },
        'woods': {
          '1': "Qualcosa con tre teste caccia nel Bosco Sussurrante. L'erborista si nasconde lì.",
        },
        'outskirts': {
          '1': "I centauri scorrazzano nei Dintorni. Se raggiungono le mura, servirà ogni spada.",
        },
        'siege': {
          '1': "La loro orda è spezzata, ma altri si radunano. Il capitano prepara le mura.",
        },
      },
      'bye': {
        '1': "Tieni d'occhio le strade. Lo farò anch'io.",
      },
    },
    'fortHale': {
      sealed: { '1': "Il drago è morto. Non pensavo di vivere abbastanza da vederlo. Grazie." },
      'siegeBack': { '1': "Non ancora? Allora riposa. Le mura ti aspetteranno." },
      'bell': { '1': "Alla porta, allora. Dimmi quanto duramente la teniamo." },
      'hello': {
        '1': "Ce l'hai fatta. Bene. Ci serve ogni spada, ora più che mai.",
        '2': "Benvenuto a Guado del Bastione. Mura vecchie, ma le uniche ancora in piedi.",
        '2__f': "Benvenuta a Guado del Bastione. Mura vecchie, ma le uniche ancora in piedi.",
      },
      'road': {
        '1': "La strada per Sunford è di nuovo aperta. La sua gente è al sicuro dietro le nostre mura.",
      },
      'herbs': {
        '1': "L'erborista è tornata, con le sue erbe. L'infermeria può respirare.",
      },
      'siege': {
        '1': "Hai spezzato i centauri. Ma arriva un esercito più grande, e punta a queste mura.",
      },
      'again': {
        '1': "Ancora in piedi. Le mura, gli uomini e io.",
      },
      'fort': {
        '1': "Un vecchio forte di confine. Vuoto per cinquant'anni, finché il cielo si è squarciato.",
        '2': "Ora è l'ultimo posto sicuro tra le pianure e le montagne.",
        'say': "Che posto è questo?",
      },
      'rumor': {
        'road': {
          '1': "Ripulisci le Pianure e le Grotte. La gente di Sunford è intrappolata là fuori.",
        },
        'woods': {
          '1': "L'erborista è nel Bosco Sussurrante, e con lei una bestia a tre teste. Stai in guardia.",
        },
        'centaurs': {
          '1': "Centauri nei Dintorni. Spezza la loro orda prima che ci raggiunga.",
        },
        'siege': {
          '1': "Riposati. Quando suonerà la campana dell'assedio, ti voglio sulle mura.",
        },
      },
      'bye': {
        '1': "Tieni la spada a portata di mano.",
      },
    },
    'fortMara': {
      sealed: { '1': "Ce l'hai fatta, figliolo. Ognuno di noi ti deve una casa." },
      'siegeBack': { '1': "Riposa un po’, figliolo. La campana suonerà di nuovo." },
      'bell': { '1': "Ora tocca a me custodire le mura del capitano. Scegli come le terremo." },
      'hello': {
        '1': "Figliolo! Sei vivo. Quando Sunford bruciò, temetti il peggio.",
        '2': "Ora siamo ospiti in un forte di soldati, vecchie comprese.",
        '1__f': "Figliola! Sei viva. Quando Sunford bruciò, temetti il peggio.",
      },
      'command': {
        '1': "Il capitano Hale è caduto con Oakhaven. Così il forte ascolta una vecchia anziana.",
      },
      'home': {
        '1': "Sunford si ricostruisce! I primi tetti sono su. Potrei piangere.",
      },
      'again': {
        '1': "Ancora qui, figliolo. Conto ancora le teste.",
        '1__f': "Ancora qui, figliola. Conto ancora le teste.",
      },
      'town': {
        '1': "I demoni sono scesi dal cielo notturno. Siamo fuggiti con ciò che potevamo portare.",
        '2': "Alcuni non ce l'hanno fatta. Riporta a casa gli altri, se puoi.",
        'say': "Cosa è successo a Sunford?",
      },
      'rumor': {
        'road': {
          '1': "I nostri maestri sono ancora sulla strada di Sunford. Portali qui, figliolo.",
          '1__f': "I nostri maestri sono ancora sulla strada di Sunford. Portali qui, figliola.",
        },
        'woods': {
          '1': "L'erborista andò nel Bosco Sussurrante per le erbe e non tornò più.",
        },
        'centaurs': {
          '1': "Cavalieri nei Dintorni. Zoccoli come tuoni, ogni notte.",
        },
        'siege': {
          '1': "Le mura saranno presto messe alla prova. Lo sento nelle mie vecchie ossa.",
        },
      },
      'bye': {
        '1': "Va' con prudenza, figliolo.",
        '1__f': "Va' con prudenza, figliola.",
      },
    },
    intro: {
      crossing: { 1: 'Ogni strada di questo mondo porta a un crocevia… e ogni crocevia è una battaglia.' },
      hero: { 1: 'Dai quieti campi di Sunford, un giovane eroe si mise in cammino.' },
      fire: { 1: 'Il fuoco rispose alla chiamata. L’acciaio imparò un nuovo nome.' },
      foes: { 1: 'Re goblin, jarl del gelo, un drago del vuoto… e l’Arcidemone.' },
      begin: { 1: 'La tua leggenda comincia ora.' }
    },
    frostDisciple: {
      bye: {
        '1': 'Tieniti al caldo.'
      },
      who: {
        '2': 'Le fucine di Ironhold sono calde. Qui mi trovo bene.',
        '1': 'Cacciavo nella tundra. Mi hanno tenuto in gabbia per un inverno.'
      },
      trainBack: {
        '1': 'Allenati. Il freddo è paziente. Siilo anche tu.'
      },
      ready: {
        weak: {
          '1': 'Non ancora. Più forza nel braccio e nella mente.'
        },
        able: {
          '1__f': 'Sei pronta. Prossima lezione.',
          '1': 'Sei pronto. Prossima lezione.'
        },
        strong: {
          '1': 'Sei più forte di quanto lo fossi io. Prendi ciò che ti serve.'
        }
      },
      class: {
        say: 'Che cos’è un Custode del Gelo?',
        '2': 'Forza per la lama. Intelligenza per il gelo.',
        '1': 'Raffreddali, congelali, poi spezza il ghiaccio.'
      },
      train: {
        '1__f': 'Sta’ ferma. Lascia che il freddo venga da te. Poi rimandalo indietro.',
        '1': 'Sta’ fermo. Lascia che il freddo venga da te. Poi rimandalo indietro.'
      },
      again: {
        '1': 'Torni. Bene.'
      },
      hello: {
        '2': 'Ivor Hask. Halvard Rimeheart mi ha insegnato il gelo. Ora lo insegno io, qui.',
        '1': 'Libero. Bene. Il freddo non mi ha preso, e nemmeno loro.'
      }
    },
    windDisciple: {
      bye: {
        '1': 'Tieni d’occhio il vento.'
      },
      who: {
        '2': 'Di’ a Sefa che sono vivo, ti va? Si preoccupa.',
        '1': 'Ero diretto a Silverbridge quando le Rupi mi hanno preso.'
      },
      trainBack: {
        '1': 'Va’ ad allenarti. Da qualche parte dove tira vento.'
      },
      ready: {
        weak: {
          '1': 'Non ancora. Prima diventa più veloce, poi torna.'
        },
        able: {
          '1__f': 'Sei pronta per la prossima. Guarda bene.',
          '1': 'Sei pronto per la prossima. Guarda bene.'
        },
        strong: {
          '1': 'Ora sei più veloce di me. Prendi quello che vuoi.'
        }
      },
      class: {
        say: 'Che cosa fa un Corrivento?',
        '2': 'Destrezza per piedi rapidi. Tecnica, perché ogni freccia vada a segno.',
        '1': 'Corri, tira, corri ancora. Non essere mai dove mirano.'
      },
      train: {
        '1': 'Piedi divaricati. Espira. Lascia che il vento la porti.'
      },
      again: {
        '1': 'Ehi! Oggi il vento è buono. Ci alleniamo?'
      },
      hello: {
        '2': 'Kestrel Vane. Sefa Galewing mi ha insegnato l’arco. Posso insegnarti quello che lei ha insegnato a me.',
        '1': 'Mi hai tirato fuori! Ti devo tutto. Be’, molto.'
      }
    },
    freedFarmers: {
      bye: {
        '1': 'Fai attenzione.'
      },
      who: {
        '2': 'Oakhaven ci ha accolti. La ripaghiamo con il pane.',
        '1': 'Dei banditi ci hanno portati via dal nostro campo e lasciati a marcire nel bosco.'
      },
      favorDone: {
        say: 'I lupi non vi daranno più fastidio.',
        '2': 'Prendi questo. Non è molto, ma è onesto.',
        '1': 'Di nuovo notti tranquille. Finalmente possiamo dormire.'
      },
      waiting: {
        say: 'A proposito di quei lupi...',
        '1': 'I lupi sono ancora in giro. Li abbiamo sentiti stanotte.'
      },
      favor: {
        say: 'Posso aiutare in qualche modo?',
        '2': 'Potresti sfoltirli un po’? Otto dovrebbero bastare a dargli una lezione.',
        '1': 'I lupi del Bosco Sussurrante continuano a portarci via le pecore.'
      },
      again: {
        '1__f': 'Ecco la nostra eroina. Vieni a mangiare un boccone?',
        '1': 'Ecco il nostro eroe. Vieni a mangiare un boccone?'
      },
      hello: {
        '2': 'Jory Toller. Ora coltiviamo fuori dalle mura. Be’, ci proviamo.',
        '1': 'Senza di te saremmo morti. Io e il mio ragazzo. Grazie.'
      }
    },
    freedHerbalist: {
      bye: {
        '1': 'Cammina con delicatezza. Là crescono delle cose.'
      },
      who: {
        '2': 'Non avevano del tutto torto.',
        '1': 'Un’erborista delle colline. I goblin mi hanno presa per una strega.'
      },
      favorDone: {
        say: 'Ecco i tuoi petali solari.',
        '2': 'Ecco, il tuo compenso. E ancora grazie.',
        '1': 'Oh, sono perfetti. Senti che profumo!'
      },
      waiting: {
        say: 'A proposito di quei petali solari...',
        '1': 'Cerchi ancora? I petali solari amano il sole aperto.'
      },
      favor: {
        say: 'Posso fare qualcosa per te?',
        '2': 'Crescono nelle pianure. Te li pagherò bene.',
        '1': 'Le mie scorte sono andate perse in quella gabbia. Potresti portarmi tre petali solari?'
      },
      again: {
        '1': 'Ah, ciao di nuovo. I tuoi stivali sanno di muschio. Bene.'
      },
      hello: {
        '2': 'Sono Briar. Raccolgo e secco ciò che cresce. Silverbridge è stata così gentile da accogliermi.',
        '1': 'Sapevo che sarebbe venuto qualcuno. I goblin non hanno mai capito le erbe. Né la gentilezza.'
      }
    },
    lightDisciple: {
      bye: {
        '1': 'Cammina nella luce.'
      },
      who: {
        '2': 'Sunford è luminosa e tranquilla. Avevo bisogno di entrambe le cose.',
        '1': 'Ero andata a pregare al Tempio Sommerso. I naga avevano altri piani.'
      },
      trainBack: {
        '1': 'Va’ con dolcezza. E lascia che ti vedano arrivare.'
      },
      ready: {
        weak: {
          '1': 'Non ancora. Prima una mente più limpida e un cuore più caldo.'
        },
        able: {
          '1__f': 'Sei pronta per la prossima lezione. Vieni, mettiti nella luce.',
          '1': 'Sei pronto per la prossima lezione. Vieni, mettiti nella luce.'
        },
        strong: {
          '1': 'Ora splendi più di me. Prendi tutto ciò che ti serve.'
        }
      },
      class: {
        say: 'Che cosa fa un Portatore di Luce?',
        '2': 'L’Intelligenza rende forte la luce. Il Carisma la rende calda.',
        '1': 'Portiamo l’alba. Luce per combattere, luce per guarire.'
      },
      train: {
        '1': 'Apri le mani. Lascia che la luce passi attraverso di esse, non che ne esca.'
      },
      again: {
        '1__f': 'Bentornata. Oggi il sole è gentile.',
        '1': 'Bentornato. Oggi il sole è gentile.'
      },
      hello: {
        '2': 'Sono Aurelle. Sorella Auriel mi ha insegnato la luce. Ora la insegno qui.',
        '1': 'La luce sia con te. Mi hai trovata nel buio, e non lo dimenticherò.'
      }
    },
    freedPeddler: {
      bye: {
        '1__f': 'Attenta ai banditi. Non amano dividere.',
        '1': 'Attento ai banditi. Non amano dividere.'
      },
      shopBack: {
        '1__f': 'È stato un piacere fare affari, amica.',
        '1': 'È stato un piacere fare affari, amico.'
      },
      who: {
        '2': 'Ora vendo da Sunford. Qui è più sicuro. Quasi sempre.',
        '1': 'Dei banditi mi hanno preso il carro e mi hanno chiuso in una scatola. Molto maleducati.'
      },
      trade: {
        '1': 'Anelli, guanti, stivali. Per te a metà prezzo. Be’, quasi.'
      },
      again: {
        '1__f': 'La mia salvatrice! Vieni, vieni, ho tenuto da parte le cose buone per te.',
        '1': 'Il mio salvatore! Vieni, vieni, ho tenuto da parte le cose buone per te.'
      },
      hello: {
        '2': 'Odo Marrow, al tuo servizio. Venditore ambulante, stagnino e uomo molto riconoscente.',
        '1__f': 'Tu! Sei tu quella che ha aperto la gabbia! Ci sarei marcito, là dentro.',
        '1': 'Tu! Sei tu quello che ha aperto la gabbia! Ci sarei marcito, là dentro.'
      }
    },
    plainsMiner: {
      forgeBack: {
        '1': 'Non male per un primo colpo. Continua così.'
      },
      sellBack: {
        '1': 'Peso giusto, moneta giusta. Portane altro quando ne trovi.'
      },
      hello: {
        '1': 'Occhio alla polvere! Ah, sei tu che hai ripulito la strada.',
        '2': 'Brann Piccofesto. Cavo minerale da queste colline.'
      },
      again: {
        '1': 'Di nuovo qui? Il filone oggi è buono.'
      },
      ore: {
        '1': 'Minerale, eh? Fammi vedere. Pago il giusto a pepita.'
      },
      learnSmith: {
        '1': 'Fabbro? Comincia proprio qui: un piccone e una roccia che luccica.',
        '2': 'Estrai il minerale, poi battilo nel tuo equipaggiamento in una forgia. Tre bei colpi. Dai, prova.',
        '3': 'Tieni, tre pepite di ferro, offre la casa. Quanto basta per una spada.'
      },
      forge: {
        '1': 'Usa la mia incudine. Attento alle dita.'
      },
      who: {
        '1': 'Brann. Cavo ciò che i fabbri battono. Ogni buona lama inizia come una roccia così.'
      },
      bye: {
        '1': 'Attento alla testa. Cadono sassi.'
      }
    },
    sfShadowRoad: {
      hello: {
        '1': 'Teletrasporto. Ti interessa?'
      },
      again: {
        '1': 'Di nuovo qui per un altro trucco?'
      },
      train: {
        '1': 'Guarda bene. Un passo, e sei da un\'altra parte.'
      },
      trainBack: {
        '1': 'Bene. Ora vai a essere altrove.'
      },
      bye: {
        '1': 'Non farti beccare.'
      }
    },
    sfShadow: {
      hello: {
        '1': 'Non ti ho sentito entrare. Di solito è il mio trucco.',
        '2': 'Nettle Quickhand. Insegno le arti silenziose: pugnali, ombre e andarsene presto.',
        '1__f': 'Non ti ho sentita entrare. Di solito è il mio trucco.'
      },
      again: {
        '1': 'Di nuovo qui? Bene. Nessuno ti ha visto, spero.',
        '1__f': 'Di nuovo qui? Bene. Nessuno ti ha vista, spero.'
      },
      train: {
        '1': 'Piedi leggeri, mani svelte. Cerca di non inciampare nella tua stessa lama.'
      },
      class: {
        '1': 'Colpire dove non guardano, e poi essere tutt’altrove.',
        '2': 'Tutto si regge sulla Destrezza. Mani svelte, piedi svelti, uscite svelte.',
        say: 'Cosa fa una Lama d’Ombra?'
      },
      ready: {
        strong: {
          '1': 'Ora sei più svelto di me. Prendi quello che vuoi, non me ne accorgerò nemmeno.',
          '1__f': 'Ora sei più svelta di me. Prendi quello che vuoi, non me ne accorgerò nemmeno.'
        },
        able: {
          '1': 'Sei pronto per il prossimo trucco. Guarda bene, lo faccio una volta sola.',
          '1__f': 'Sei pronta per il prossimo trucco. Guarda bene, lo faccio una volta sola.'
        },
        weak: {
          '1': 'Non ancora. Prima diventa più svelto, o le ombre ti fanno inciampare.',
          '1__f': 'Non ancora. Prima diventa più svelta, o le ombre ti fanno inciampare.'
        }
      },
      town: {
        '1': 'Paese tranquillo, gente onesta. Nessuno guarda due volte un mantello da contadino. Perfetto.',
        say: 'Perché insegni qui, a Sunford?'
      },
      trainBack: {
        '1': 'Vai pure. Esercitati dove le guardie non vedono.'
      },
      bye: {
        '1': 'Occhio alla borsa.'
      }
    },
    sfGeo: {
      hello: {
        '1': 'Attento alle rocce. Alcune stanno ascoltando.',
        '2': 'Harrow Flint. Insegno l’antica magia della terra: pietra, radici, un piccolo terremoto.',
        '1__f': 'Attenta alle rocce. Alcune stanno ascoltando.'
      },
      again: {
        '1': 'Ah, sei tornato. Il terreno mi aveva detto che stavi arrivando.',
        '1__f': 'Ah, sei tornata. Il terreno mi aveva detto che stavi arrivando.'
      },
      train: {
        '1': 'Piedi ben piantati, respira piano. Senti il peso sotto di te. Bene.'
      },
      class: {
        '1': 'Chiede aiuto alla terra. Muri quando ti servono, spuntoni quando agli altri non servono.',
        '2': 'Forza per reggere la pietra, Intelligenza per plasmarla. Ti servono entrambe.',
        say: 'Cosa fa un geomante?'
      },
      ready: {
        strong: {
          '1': 'Ormai la pietra risponde a te prima che a me. Prendi tutto ciò che ti serve.'
        },
        able: {
          '1': 'Sei pronto per la prossima lezione. Metti la mano sul terreno. Ascolta.',
          '1__f': 'Sei pronta per la prossima lezione. Metti la mano sul terreno. Ascolta.'
        },
        weak: {
          '1': 'Non ancora. Più forza e una mente più limpida, o la pietra non ti ascolterà.'
        }
      },
      farms: {
        '1': 'Ogni primavera. L’orzo cresce un palmo in più e nessuno sa perché. Non dirglielo.',
        say: 'La terra aiuta anche le fattorie?'
      },
      trainBack: {
        '1': 'Vai. E rimetti quel sasso dove l’hai trovato.'
      },
      bye: {
        '1': 'Cammina piano. Il terreno ricorda.'
      }
    },
    smalltalkSunford: {
      'heroSold': { '1': "La strada della pianura è di nuovo aperta. Dicono che qualcuno abbia pagato i banditi.", '2': "Aperta per chi, però?" },
      weather: {
        '1': 'Stanotte piove. Il ginocchio mi fa male da stamattina.',
        '2': 'Il tuo ginocchio lo diceva anche la settimana scorsa.',
        '3': 'E ha piovuto, no? Solo non qui.'
      },
      harvest: {
        '1': 'L’orzo è venuto bene quest’anno.',
        '2': 'Speriamo di poterlo tenere.'
      },
      goblins: {
        '1': 'I goblin si sono presi tre galline dalla fattoria del Mugnaio.',
        '2': 'Di nuovo? È la seconda volta questo mese.',
        '3': 'Qualcuno dovrebbe fare qualcosa per quelle grotte.'
      },
      kingGone: {
        '1': 'Dicono che il Re dei Goblin sia morto.',
        '2': 'Bene. Magari ora dormo una notte intera.'
      },
      pact: {
        '1': 'Stamattina ho comprato un mestolo da un goblin.',
        '2': 'È buono?',
        '3': 'Meglio del mio, onestamente. Non dirlo a nessuno.'
      },
      bram: {
        '1': 'Bram è all’incudine da prima dell’alba.',
        '2': 'Fa così quando è preoccupato.'
      },
      pie: {
        '1': 'Sento odore di torta di mele?',
        '2': 'C’era. I bambini l’hanno trovata per primi.',
        '3': 'Ne faccio un’altra. Nascondila meglio, stavolta.'
      },
      road: {
        '1': 'Da una settimana nessuno prende la strada delle pianure.',
        '2': 'Non con i banditi lì sopra. Non si può dar loro torto.'
      },
      hero: {
        '1': 'Qualcuno ha ripulito dai banditi la strada delle pianure.',
        '2': 'Per fortuna. Mia sorella potrà tornare a trovarci.'
      }
    },
    smalltalkOakhaven: {
      prices: {
        '1': 'Due monete d’argento per un cavolo. Due!',
        '2': 'Di questi tempi niente passa dal cancello a buon prezzo.',
        '3': 'Allora me lo coltivo da solo. Sul tetto, se serve.'
      },
      watch: {
        '1': 'Hanno raddoppiato la guardia al cancello.',
        '2': 'Bene. Dormo un po’ più tranquillo.'
      },
      caravan: {
        '1': 'La carovana delle spezie è di nuovo in ritardo.',
        '2': 'I banditi?',
        '3': 'O fango. Speriamo sia fango.'
      },
      siege: {
        '1': 'C’è un esercito accampato oltre le fattorie.',
        '2': 'Allora riempiamo la cantina finché possiamo.'
      },
      saved: {
        '1': 'Eri sulle mura quando l’assedio è stato spezzato?',
        '2': 'Io ero nascosto sotto il letto, a dire il vero.',
        '3': 'Come mezza città. Però siamo ancora qui.'
      },
      fountain: {
        '1': 'Ho lanciato una moneta nella fontana per fortuna.',
        '2': 'Spero che tu abbia desiderato cavoli più economici.'
      },
      ash: {
        '1': 'Tutto sa ancora di fumo.',
        '2': 'Passerà. Alla fine passa tutto.'
      },
      hide: {
        '1': 'Hai sentito degli stivali in strada stanotte?',
        '2': 'Più piano. Non sai chi ascolta.',
        '3': 'Scusa. È che... scusa.'
      },
      bread: {
        '1': 'Ho trovato mezza pagnotta. Tieni, prendine un po’.',
        '2': 'Sei un’anima buona. Grazie.'
      }
    },
    smalltalkIronhold: {
      ore: {
        '1': 'Bella vena di rame al quarto livello.',
        '2': 'Rame. Speravo nell’argento.',
        '3': 'Il rame paga l’affitto. L’argento paga i sogni.'
      },
      forge: {
        '1': 'La grande forgia non si spegne da cent’anni.',
        '2': 'Mio nonno ha aiutato ad accenderla, sai.'
      },
      beard: {
        '1': 'Ti sei accorciato la barba.',
        '2': 'Mi sono avvicinato troppo all’incudine.',
        '3': 'Ricrescerà. E più corta ti sta meglio, comunque.'
      },
      core: {
        '1': 'Qualcosa brilla laggiù, nei pozzi profondi.',
        '2': 'Là sotto non brilla niente di buono. Resta in superficie.'
      },
      order: {
        '1': 'Gli armaioli dell’Ordine lavorano in fretta, glielo concedo.',
        '2': 'In fretta, sì. Vedremo quanto regge.'
      },
      circle: {
        '1': 'Quelli del Circolo canticchiano mentre lavorano.',
        '2': 'Meglio del tuo canto, almeno.'
      },
      cold: {
        '1': 'Che freddo cane stamattina.',
        '2': 'Allora vieni a scaldarti vicino alla forgia.'
      }
    },
    smalltalkKids: {
      tag: {
        '1': 'Ce l’hai tu!',
        '2': 'Non è giusto, non ero pronto!'
      },
      dragon: {
        '1': 'Da grande cavalcherò un drago.',
        '2': 'I draghi non si lasciano cavalcare.',
        '3': 'Uno gentile magari sì.'
      },
      sword: {
        '1': 'Guarda, ho trovato una spada!',
        '2': 'È un bastone.'
      },
      frog: {
        '1': 'C’è una rana vicino al pozzo.',
        '2': 'Possiamo tenerla?',
        '3': 'La mamma ha detto niente più rane.'
      }
    },
    ui: {
      overheard: 'Abitanti',
      hero: 'Tu',
      leave: 'Termina la conversazione',
      topics: 'Cosa dire?',
      gotGold: 'Ricevuto: {n} oro',
      gotItem: 'Ricevuto: {item}',
      gotOre: 'Ricevuto: {n} × {ore}',
      hint: 'Segnato sulla mappa: {zone}',
      needs: {
        attr: 'Richiede {n} {attr}',
        level: 'Richiede livello {n}',
        rep: 'Richiede reputazione {n} con {faction}',
        gold: 'Richiede {n} oro',
        full: 'Porti già tutto quello che puoi',
        other: 'Non ancora'
      }
    },
    hero: {
      'siege': "Andiamo sulle mura.",
      forge: 'Vorrei usare la tua fucina.',
      learnSmith: 'Potresti insegnarmi a forgiare?',
      ore: 'Ho del minerale da vendere.',
      bye: 'Ti lascio al tuo lavoro.',
      trade: 'Posso vedere cosa hai?',
      train: 'Mi insegni qualcosa?',
      heal: 'Puoi darmi una sistemata?',
      mana: 'Hai qualcosa per il mana?',
      who: 'Chi sei, se posso chiedere?',
      rumor: 'Hai sentito qualcosa di recente?',
      ready: 'Pensi che io possa imparare di più?',
      brew: 'Puoi prepararmi qualcosa?',
      play: 'Dai le carte, ci sto.'
    },
    sunfordSmith: {
      'helloTunnel': { '1': "Sei sbucato dal mio pavimento, eh? Allora quei colpi non erano il mio mantice.", '2': "Bram. La forgia è mia. Se ti serve una lama, vieni da me." },
      forge: {
        '1__f': 'La fucina è calda. Attenta alle dita.',
        '1': 'La fucina è calda. Attento alle dita.'
      },
      learnSmith: {
        '2': 'Colpisci quando il metallo brilla di più. Sbagli, ed è rottame. Forza.',
        '1': 'Forgiare? Mh. Tieni il martello così, non come una clava.'
      },
      ore: { '1': 'Minerale, eh? Fammi vedere. Pago a pepita, peso giusto.' },
      sellBack: { '1': 'Peso giusto, moneta giusta. Portane altro quando ne trovi.' },
      forgeBack: {
        '1': 'Non male. Nemmeno bene, però. Continua così.'
      },
      hello: {
        '1': 'Non ti avevo mai visto. Sei tu che hai liberato la strada?',
        '1__f': 'Non ti avevo mai vista. Sei tu che hai liberato la strada?',
        '2': 'Bram. La forgia è mia. Se ti serve una lama, vieni da me.'
      },
      tunnel: { '1': "Un tunnel sotto la mia fucina? Credevo che quei colpi fossero il mio mantice." },
      kingDead: {
        '1': 'Ho sentito che il Re dei Goblin è morto. Non mi mancherà.'
      },
      kingPact: {
        '1': 'Goblin che commerciano in piazza. Non pensavo l’avrei mai visto.'
      },
      kingRansom: {
        '1': 'Hai lasciato la corona al Re dei Goblin. Tornerà, lo sai.'
      },
      ending: {
        '1': 'Tutto il regno parla di te. Ti serve ancora una cote, però?'
      },
      again: {
        '1': 'Di nuovo qui. Che posso fare per te?'
      },
      trade: {
        '1': 'Acciaio semplice, prezzi onesti. Dai un’occhiata.'
      },
      who: {
        '1': 'Bram. Trent’anni a questa incudine, più o meno.',
        '2': 'Ferri di cavallo, aratri, qualche spada. Ultimamente soprattutto spade.'
      },
      gear: {
        '1': 'Uno scudo, se pensi di farti colpire. Quasi tutti lo fanno.',
        '2': 'L’acciaio pesante vuole un braccio forte. Lavora prima sulla Forza.',
        say: 'Cosa dovrei portare là fuori?'
      },
      rumor: {
        plains: {
          '1': 'Banditi sulla strada delle pianure. Comincerei da lì, al posto tuo.'
        },
        hollows: {
          '1': 'I goblin vengono dalle Grotte, oltre le pianure. Il loro re è laggiù.'
        },
        woods: {
          '1': 'A est delle pianure c’è il Bosco Sussurrante. Dicono che gli alberi si muovano.'
        },
        siege: {
          '1': 'C’è del fumo verso Oakhaven. Un esercito è accampato ai margini.'
        },
        north: {
          '1': 'L’acciaio di Ironhold scende di nuovo lungo la strada. Meglio del mio, a dire il vero.'
        }
      },
      shopBack: {
        '1': 'Abbine cura e lui avrà cura di te.'
      },
      bye: {
        '1': 'Fai attenzione.'
      }
    },
    sunfordPeddler: {
      hello: {
        '1': 'Oh, ciao! Compri o guardi soltanto? Va bene tutto.',
        '2': 'Sono Tilly. Anelli, amuleti, cianfrusaglie da ogni dove.'
      },
      rival: {
        '1': 'Hai visto la bancarella del goblin? I suoi prezzi sono più bassi dei miei. Non è giusto.'
      },
      again: {
        '1': 'Eccoti! Ho messo da parte un po’ di cose che penso ti piaceranno.'
      },
      trade: {
        '1': 'Guarda pure. Quello porta fortuna. Probabilmente.'
      },
      who: {
        '1': 'Giro per le strade e compro quello di cui la gente vuole liberarsi.',
        '2': 'E a volte trovo delle cose. I banditi ne lasciano cadere un sacco quando scappano.'
      },
      trinkets: {
        '1': 'Puoi indossarne due, uno per mano. Là fuori ogni piccola cosa conta.',
        say: 'A cosa servono davvero i ninnoli?'
      },
      stolen: {
        '1': 'Ah. Hai un bel modo di chiedere, tu.',
        '2': 'Prendi questo anello e non parliamo di dove l’ho trovato.',
        say: 'Da dove viene davvero tutta questa roba?'
      },
      rumor: {
        arenaShut: {
          '1': 'A sud c’è un vecchio colosseo. Chiuso a doppia mandata finché i goblin saccheggiano.'
        },
        arenaOpen: {
          '1': 'Il colosseo ha riaperto. Otto ondate, dicono. La gente ci scommette.'
        },
        east: {
          '1': 'Oakhaven paga bene qualsiasi cosa luccichi. È a est, oltre il bosco.'
        }
      },
      shopBack: {
        '1': 'Torna quando avrai la borsa più pesante!'
      },
      bye: {
        '1': 'Buon viaggio. Tieni stretti i tuoi soldi là fuori.'
      }
    },
    trainerAegis: {
      hello: {
        '1': 'Stai dritto. Parli con un cavaliere dell’Ordine di Ferro.',
        '1__f': 'Stai dritta. Parli con un cavaliere dell’Ordine di Ferro.',
        '2': 'Ser Aldric. Insegno a mettersi tra gli altri e il pericolo.'
      },
      saved: {
        '1': 'Oakhaven è ancora in piedi, e sento che eri sulle sue mura. Ben fatto.'
      },
      fallen: {
        '1': 'Hai aperto il cancello di Oakhaven. Non fingerò di averlo dimenticato. Cosa vuoi?'
      },
      dragon: {
        '1': 'Hai ucciso il drago sul picco? Avrei voluto vederlo.'
      },
      friend: {
        '1': 'L’Ordine ha buona opinione di te. Per i suoi amici, le mie lezioni costano meno.'
      },
      foe: {
        '1': 'L’Ordine ti chiama nemico. Ti insegnerò lo stesso. È una scelta mia, non sua.',
        '1__f': 'L’Ordine ti chiama nemica. Ti insegnerò lo stesso. È una scelta mia, non sua.'
      },
      again: {
        '1': 'Sei tornato per altri esercizi?',
        '1__f': 'Sei tornata per altri esercizi?'
      },
      train: {
        '1': 'Bene. Guarda con attenzione, lo mostro una volta sola.'
      },
      class: {
        '1': 'Prendiamo i colpi destinati agli altri. È semplice, ed è difficile.',
        '2': 'Ti serve Forza per lo scudo e Vigore per reggerlo.',
        say: 'Cosa fa esattamente un Cavaliere dell’Egida?'
      },
      ready: {
        strong: {
          '1': 'Sei abbastanza forte per quasi tutto ciò che so. Continua con il Vigore.'
        },
        able: {
          '1': 'Sei pronto per la prossima lezione. Non montarti la testa.',
          '1__f': 'Sei pronta per la prossima lezione. Non montarti la testa.'
        },
        weak: {
          '1': 'Non ancora. Ti stancheresti prima dello scudo. Più Forza, più Vigore.'
        }
      },
      order: {
        '1': 'Teniamo le strade sicure e la legge in pugno. Qualcuno dice con troppa fermezza.',
        '2': 'Stai con noi, e i nostri armaioli e maestri si ricorderanno di te.',
        say: 'Parlami dell’Ordine di Ferro.'
      },
      trainBack: {
        '1': 'Esercitati finché diventa noioso. Poi continua.'
      },
      bye: {
        '1': 'Va’ con cautela.'
      }
    },
    trainerPyro: {
      hello: {
        '1': 'Oh, un allievo? Splendido. Magari fatti un po’ più in là.',
        '1__f': 'Oh, un’allieva? Splendido. Magari fatti un po’ più in là.',
        '2': 'Sono Ember Wren. Insegno il fuoco. Quasi sempre fa quello che chiedo.'
      },
      core: {
        '1': 'Hai dato il nucleo al Circolo! Non vedo l’ora di scoprire cosa impareremo.'
      },
      friend: {
        '1': 'Il Circolo parla bene di te. Significa sconto, a proposito.'
      },
      foe: {
        '1': 'Il Circolo non è contento di te. Ti insegnerò lo stesso. In silenzio.'
      },
      again: {
        '1': 'Sei tornato! Pronto ad accendere qualcosa?',
        '1__f': 'Sei tornata! Pronta ad accendere qualcosa?'
      },
      train: {
        '1': 'Bene. Guarda le mie mani e tieni le maniche lontane da me.'
      },
      class: {
        '1': 'Dare fuoco alle cose, per lo più. Poi far arrivare le fiamme dove vuoi.',
        '2': 'Viene tutto dall’Intelligenza. Più la mente è acuta, più la fiamma è calda.',
        say: 'Cosa fa esattamente un piromante?'
      },
      ready: {
        strong: {
          '1': 'Sinceramente? Potresti insegnarne una parte tu. Prendi quello che vuoi.'
        },
        able: {
          '1': 'Sei pronto per il prossimo incantesimo. Dai, te lo mostro.',
          '1__f': 'Sei pronta per il prossimo incantesimo. Dai, te lo mostro.'
        },
        weak: {
          '1': 'Non ancora, temo. Serve più Intelligenza, o il fuoco ha la meglio.'
        }
      },
      circle: {
        '1': 'Studiosi. Studiamo di cosa è fatto il mondo. Una parte esplode.',
        say: 'Chi sono quelli del Circolo dell’Etere?'
      },
      trainBack: {
        '1': 'Va’ a esercitarti. Da qualche parte dove non prenda fuoco niente, per favore.'
      },
      bye: {
        '1': 'Abbi cura di te!'
      }
    },
    elderMara: {
      'helloSold': { '1': "Dunque la strada della pianura è di nuovo aperta. Dicono sia opera tua.", '2': "E i nostri maestri non tornano a casa. Vorrei sapere perché." },
      hello: {
        '1': 'Quindi sei tu quello della strada. Vieni, fatti guardare.',
        '1__f': 'Quindi sei tu quella della strada. Vieni, fatti guardare.',
        '2': 'Sono Mara. Mi prendo cura di questo paese da... oh, quarant’anni ormai.'
      },
      slain: {
        '1': 'Le Grotte sono silenziose. È stata una cosa dura, ma grazie a essa dormiamo.'
      },
      pact: {
        '1': 'Goblin che vendono nella mia piazza. Li hai convinti tu, vero?'
      },
      ransom: {
        '1': 'Hai preso il suo oro e gli hai lasciato la corona. Non fingerò di non essere delusa.'
      },
      saved: {
        '1': 'Sono arrivate notizie da Oakhaven. Il cancello ha retto. Sono contenta che tu ci fossi.'
      },
      fallen: {
        '1': 'Dicono che Oakhaven sia bruciata. Preferisco non sentire come. Non oggi.'
      },
      ending: {
        '1': 'Dicono che tu abbia deciso la sorte della Fortezza del Terrore. Dalla nostra piccola strada a questo.'
      },
      again: {
        '1': 'Siediti un momento. La strada sarà ancora lì.'
      },
      reward: {
        '1': 'Hai tenuto la strada quando la nostra milizia non ce l’ha fatta. Il paese ha messo insieme qualcosa.',
        '2': 'Non è molto. È quello che potevamo risparmiare.',
        say: 'Mi hanno detto che volevi vedermi?'
      },
      quest: {
        '1': 'I raid vengono dalle Grotte dei Goblin. Si sono incoronati un re.',
        '2': 'E tu lo vuoi morto?',
        '3': 'Voglio che i raid finiscano. Come... lo deciderai tu, laggiù.',
        '4': 'Le Grotte sono subito oltre le pianure. Ti prego, stai attento.',
        say: 'Cosa preoccupa Sunford?'
      },
      king: {
        say: 'A proposito del Re dei Goblin...',
        slay: {
          '1': 'Se n’è andato, e le carovane viaggiano di nuovo. Non ti chiederò com’è stato.'
        },
        pact: {
          '1': 'Un patto commerciale. Mia madre sarebbe svenuta. Eppure, il commercio è meglio dei funerali.'
        },
        ransom: {
          '1': 'L’oro finisce in fretta. I rancori no. Ricordalo quando i raid ricominceranno.'
        }
      },
      town: {
        '1': 'Contadini, per lo più. Un fabbro, una guaritrice, due maestri che ci sopportano.',
        '2': 'Riposa qui tra un viaggio e l’altro. A questo serve una casa.',
        say: 'Parlami di Sunford.'
      },
      next: {
        say: 'Dove dovrei andare ora?',
        plains: {
          '1': 'La strada delle pianure, prima. Senza le carovane non mangiamo.'
        },
        hollows: {
          '1': 'Le Grotte dei Goblin. Niente è al sicuro finché i raid continuano.'
        },
        woods: {
          '1': 'A est, attraverso il Bosco Sussurrante. È la strada per Oakhaven.'
        },
        oakhaven: {
          '1': 'Oakhaven è assediata. Se cadono i dintorni, cade la città con loro.'
        },
        north: {
          '1': 'A nord, credo. Le Rupi di Cenere, e oltre Ironhold. Diventa solo più difficile.'
        }
      },
      bye: {
        '1': 'Torna da noi tutto intero. È tutto ciò che chiedo.'
      },
      map: {
        '1': 'La mappa del capitano Rook! L’ha strappata e ha nascosto i pezzi prima che i goblin lo catturassero.',
        '2': "Trova sei dei pezzi, e la X ti indicherà la strada: da qualche parte nelle Rupi di Cenere. Scava lì per l’oro.",
        say: 'Ho trovato un pezzo di una vecchia mappa.'
      }
    },
    sunfordHealer: {
      hello: {
        '1': 'Resta fermo un attimo. No, stai bene. Abitudine, scusa.',
        '1__f': 'Resta ferma un attimo. No, stai bene. Abitudine, scusa.',
        '2': 'Sono Sorella Lune. Rattoppo tutto ciò che la strada rompe.'
      },
      again: {
        '1': 'Ancora tutto intero? Bene. Siediti lo stesso.'
      },
      heal: {
        '1': 'Siediti, riposa un po’. Ti riempio le fiale prima che tu vada.'
      },
      mana: {
        '1': 'Questa è amara. Bevila quando gli incantesimi si esauriscono.'
      },
      brew: {
        '1': 'Fammi vedere le tue erbe. Preparerò qualcosa di più buono del mio tonico di mana.'
      },
      potions: {
        '1': 'Porti qualche fiala in ogni battaglia. Bevi prima di averne bisogno, non dopo.',
        '2': 'Se ne vuoi portare di più, posso venderti una cintura più grande.',
        say: 'Come funzionano le pozioni?'
      },
      rumor: {
        goblins: {
          '1': 'I goblin spalmano qualcosa sulle pietre delle fionde. Se ti senti male, torna.'
        },
        spiders: {
          '1': 'Questa settimana ho curato tre morsi di ragno dal Bosco. Fai attenzione lì.'
        },
        burns: {
          '1': 'Continuano a scendere dal nord soldati con ustioni. Le Rupi di Cenere, dicono.'
        }
      },
      healBack: {
        '1': 'Tieni la cintura piena e la testa bassa.'
      },
      brewBack: {
        '1': 'Attenzione, sono caldi. Non berli tutti insieme.'
      },
      bye: {
        '1': 'Abbi cura di te là fuori.'
      }
    },
    weaponyLandfill: {
      hello: { '1': "Ehi, salve! Weapony Landfill, il miglior rigattiere da queste parti.", '2': "Solo armi magiche, una per ogni modo di combattere, e uno scudo. Tutto scontato del quaranta per cento!" },
      again: { '1': "Di nuovo qui? Sempre il quaranta per cento di sconto, sempre tutto magico." },
      trade: { '1': "Scegli pure. Quaranta in meno, niente contrattazioni." },
      shopBack: { '1': "Ottima scelta! Ora indossalo. Nella borsa non serve a niente." },
      bye: { '1': "Attento ai goblin. Quasi tutta la mia merce era loro." }
    },
    goblinTrader: {
      hello: {
        '1': 'Sei tu che hai fatto il patto. Il mio re dice che qui sei il benvenuto.',
        '1__f': 'Sei tu che hai fatto il patto. Il mio re dice che qui sei la benvenuta.',
        '2': 'Sono Grik. Vendo quello che fanno i goblin. Buon lavoro, prezzo giusto.'
      },
      again: {
        '1': 'Amico. Bello rivederti.',
        '1__f': 'Amica. Bello rivederti.'
      },
      trade: {
        '1': 'Guarda, prego. La mia famiglia ha fatto questi.'
      },
      king: {
        '1': 'Ora mangia bene. Niente più raid. Il mio popolo ha meno fame.',
        '2': 'Parla spesso di te. Con rispetto.',
        say: 'Come sta il tuo re?'
      },
      town: {
        '1': 'La gente fissa ancora. Ma il fornaio mi dà la torta. Mi piace la torta.',
        say: 'Come ti sembra Sunford?'
      },
      rumor: {
        crags: {
          '1': 'I miei cugini scavano nella roccia nera a nord. Dicono che ora là cammini il fuoco.'
        },
        deep: {
          '1': 'Qualcosa si sta svegliando nei luoghi profondi. I goblin lo sentono nel terreno.'
        }
      },
      shopBack: {
        '1': 'Grazie. Torna ancora.'
      },
      bye: {
        '1': 'Va’ sicuro, amico.',
        '1__f': 'Va’ sicura, amica.'
      }
    },
    captainHale: {
      hello: {
        '1': 'Un’altra spada. Bene. Ce ne servono quante possiamo averne.',
        '2': 'Capitano Hale. Comando ciò che resta della guardia di Oakhaven.'
      },
      saved: {
        '1': 'Il cancello ha retto. Trecento anni, e uno in più. Ti devo questo.'
      },
      ending: {
        '1': 'Hai deciso della Fortezza del Terrore, dicono. Le mie mura sembrano piccole al confronto.'
      },
      again: {
        '1': 'Le mura sono ancora in piedi. Per oggi, almeno.'
      },
      after: {
        '1': 'Bello vederti. Oakhaven non ha dimenticato.'
      },
      quest: {
        '1': 'Male. Un signore della guerra di nome Krag ci ha circondati, e non combatte gratis.',
        '2': 'Chi lo paga?',
        '3': 'Il Sindacato della Cenere. Vogliono una città tutta loro, e la nostra ha le mura.',
        '4': 'Distruggi il suo accampamento nei Dintorni di Oakhaven. È lì che finisce, in un modo o nell’altro.',
        say: 'Quanto è grave?'
      },
      siege: {
        '1': 'Ti hanno offerto un terzo della città, vero? A me ne hanno offerto un quarto.',
        '2': 'Il Sindacato ora ti darà la caccia. Guardati le spalle sulle strade.',
        say: 'A proposito dell’assedio...'
      },
      town: {
        '1': 'Una città di mercato. Tutto ciò che va dalle pianure alle montagne paga un pedaggio qui.',
        '2': 'Per questo tutti la vogliono. E per questo io non la mollo.',
        say: 'Parlami di Oakhaven.'
      },
      order: {
        '1': 'Rispondo a Oakhaven. L’Ordine e io siamo d’accordo quasi sempre. Non sempre.',
        say: 'Rispondi all’Ordine di Ferro?'
      },
      rumor: {
        crags: {
          '1': 'A nord del bosco il terreno è nero e brucia. Le Rupi di Cenere. Per lo più cultisti.'
        },
        mines: {
          '1': 'Ironhold ha smesso di mandare acciaio. Qualcosa non va nelle loro miniere.'
        },
        north: {
          '1': 'L’estremo nord è diventato silenzioso. Per esperienza, non è mai un buon segno.'
        }
      },
      bye: {
        '1': 'Tieni la spada a portata di mano.'
      }
    },
    oakArmorer: {
      forge: {
        '1': 'L’incudine è tua. Fai qualcosa che regga.'
      },
      learnSmith: {
        '2': 'Guarda il bagliore. Colpisci al suo cuore, tre volte, e il metallo ricorda.',
        '1': 'Vuoi imparare il mestiere? Bene. Oakhaven ha bisogno di ogni martello.'
      },
      ore: { '1': 'Minerale grezzo! All\'armeria non basta mai. Vendimi quel che puoi.' },
      sellBack: { '1': 'Ogni pepita finisce nelle mura. Grazie.' },
      forgeBack: {
        '1': 'Buon acciaio. Le mura ti ringraziano.'
      },
      hello: {
        '1': 'Se cerchi un elmo, mi dispiace. Sono tutti sulle mura.',
        '2': 'Odo. Faccio armature. Ultimamente ho dormito poco.'
      },
      again: {
        '1': 'Sempre qui. Sempre a corto di quasi tutto.'
      },
      trade: {
        '1': 'Metà della mia merce è finita sulle mura. Prendi quel che resta, se ti sta.'
      },
      who: {
        '1': 'Armo questa città da vent’anni. Non l’ho mai vista indossare tutto insieme.'
      },
      armor: {
        '1': 'Piastre, se tieni la posizione. Cuoio, se ti muovi. Vesti, se sei veloce.',
        say: 'Che armatura dovrei indossare?'
      },
      rumor: {
        backRoom: {
          '1': 'Se l’assedio si spezza, aprirò il retrobottega. Le piastre buone sono lì dentro.'
        }
      },
      shopBack: {
        '1': 'Reggerà. Finora ha retto.'
      },
      bye: {
        '1': 'Testa bassa là fuori.'
      }
    },
    oakMasterArmorer: {
      forge: {
        '1': 'Il fuoco è coperto e aspetta. Vai pure.'
      },
      learnSmith: {
        '2': 'Tre colpi, ognuno nel cuore del bagliore. Tutto il segreto è qui.',
        '1': 'Dall’assedio insegno a chiunque lo chieda. Vieni, mettiti qui.'
      },
      ore: { '1': 'Altro minerale per le mura? Pago ogni pepita che puoi darmi.' },
      sellBack: { '1': 'Che tu sia benedetto. Sono altre piastre per le mura.' },
      forgeBack: {
        '1': 'Ogni colpo ti rende migliore. Torna quando vuoi.'
      },
      hello: {
        '1': 'Eccoti! Entra. Il retrobottega è aperto, e aperto per te.',
        '2': 'Mastro Odo, mi chiamano ora. Strano cosa fa un po’ di pace agli affari.'
      },
      ending: {
        '1': 'Dal nostro cancello alla Fortezza del Terrore. Dico a tutti che ho sistemato io la tua armatura.'
      },
      again: {
        '1': 'Bello vederti. Cosa sarà oggi?'
      },
      trade: {
        '1': 'Le piastre buone sono fuori. Ti sei guadagnato più che il diritto di dare un’occhiata.',
        '1__f': 'Le piastre buone sono fuori. Ti sei guadagnata più che il diritto di dare un’occhiata.'
      },
      town: {
        '1': 'Movimentata. Rumorosa. Piena di mercanti che brontolano per il pedaggio.',
        '2': 'È meraviglioso. Non ho un’ora di quiete da settimane.',
        say: 'Come va la città?'
      },
      rumor: {
        mines: {
          '1': 'Il mio acciaio viene da Ironhold, e sono rimasti zitti. Qualcuno dovrebbe controllare le loro miniere.'
        },
        tundra: {
          '1': 'Il miglior minerale che abbia mai lavorato veniva dalla tundra. Gli uomini che lo trovarono non tornarono.'
        }
      },
      shopBack: {
        '1': 'Se non ti calza bene, riportalo. Lo sistemo io.'
      },
      bye: {
        '1': 'Qui sei sempre il benvenuto.',
        '1__f': 'Qui sei sempre la benvenuta.'
      }
    },
    oakWeapons: {
      hello: {
        '1': 'Guardi o compri? Va bene tutto. Basta che non tocchi i fili.',
        '2': 'Senna. Vendo lame. Quello che ne fai è affar tuo.'
      },
      saved: {
        '1': 'Quindi l’assedio è stato spezzato. Bene per la città. La guerra era meglio per i miei affari, però.'
      },
      again: {
        '1': 'Sei tornato per qualcosa di più affilato?',
        '1__f': 'Sei tornata per qualcosa di più affilato?'
      },
      trade: {
        '1': 'Affilate, bilanciate e a prezzo giusto. Prenditi il tuo tempo.'
      },
      who: {
        '1': 'Ho venduto a entrambi i lati di tre guerre. Sono ancora qui. La maggior parte di loro no.'
      },
      rumor: {
        krag: {
          '1': 'Gli uomini di Krag portano buon acciaio. Soldi del Sindacato. Vale la pena prenderlo, se capita.'
        },
        which: {
          '1': 'Le lame veloci vogliono Destrezza. Archi e armi da fuoco vogliono Tecnica. Sappi quale sei.'
        }
      },
      shopBack: {
        '1': 'Tienila oliata. La ruggine rovina un buon filo più in fretta dell’osso.'
      },
      bye: {
        '1': 'Cerca di non morire con un debito con me.'
      }
    },
    trainerShadow: {
      hello: {
        '1': 'Non mi hai sentito arrivare. La maggior parte non mi sente.',
        '2': 'Mi chiamano il Sussurro. Insegno a non farsi vedere.'
      },
      fallen: {
        '1': 'La città è più tranquilla ora. Meno guardie. Lavoro più facile, per alcuni di noi.'
      },
      friend: {
        '1': 'Il Sindacato ti considera un amico. Gli amici pagano meno. Ricordalo.',
        '1__f': 'Il Sindacato ti considera un’amica. Gli amici pagano meno. Ricordalo.'
      },
      foe: {
        '1': 'Il Sindacato ti vuole morto. A me hanno pagato per insegnare, non per uccidere. Quindi, lezioni.',
        '1__f': 'Il Sindacato ti vuole morta. A me hanno pagato per insegnare, non per uccidere. Quindi, lezioni.'
      },
      again: {
        '1': 'Sei ancora troppo rumoroso. Ci lavoreremo.',
        '1__f': 'Sei ancora troppo rumorosa. Ci lavoreremo.'
      },
      train: {
        '1': 'In silenzio, allora. Guarda i miei piedi, non le mie mani.'
      },
      class: {
        '1': 'Qualcuno che è già dietro di te. Dentro, un taglio, e via.',
        '2': 'Conta soprattutto la Destrezza. La Tecnica, se vuoi che il taglio conti.',
        say: 'Cos’è una Lama d’Ombra?'
      },
      ready: {
        strong: {
          '1': 'Ora ti muovi bene. Prendi il resto. Porta un po’ di Tecnica per il fumo.'
        },
        able: {
          '1': 'Le tue mani sono abbastanza rapide. Prossimo passo.'
        },
        weak: {
          '1': 'Non ancora. Hai il passo pesante. Lavora sulla Destrezza.'
        }
      },
      syndicate: {
        '1': 'Gente che ha capito che la legge ha un prezzo. Non giudico. Vengo solo pagato.',
        say: 'Chi sono quelli del Sindacato della Cenere?'
      },
      trainBack: {
        '1': 'Ora esercitati dove nessuno può vederti.'
      },
      bye: {
        '1': 'Non mi hai mai visto.'
      }
    },
    trainerSovereign: {
      hello: {
        '1': 'Puoi avvicinarti. Ecco, abbastanza vicino.',
        '2': 'Lord Castellan, della più antica famiglia di Oakhaven. Insegno il comando.'
      },
      saved: {
        '1': 'La mia città è in piedi, e con lei il nome della mia famiglia. Hai la mia gratitudine. Davvero.'
      },
      friend: {
        '1': 'Un amico dell’Ordine. Abbasserò il mio compenso. Ti prego, non spargere la voce.',
        '1__f': 'Un’amica dell’Ordine. Abbasserò il mio compenso. Ti prego, non spargere la voce.'
      },
      foe: {
        '1': 'L’Ordine ha il tuo nome su una lista. Ti insegnerò lo stesso. Una moneta è una moneta.'
      },
      again: {
        '1': 'Ah, di nuovo tu. Continuiamo?'
      },
      train: {
        '1': 'Molto bene. Osserva come si dà un ordine, e come lo si segue.'
      },
      class: {
        '1': 'Qualcuno che non combatte da solo. Chiami le guardie, e combattono per te.',
        '2': 'Serve Carisma. Nessuno segue un capo che non riesce a sentire.',
        say: 'Cos’è un Gran Sovrano?'
      },
      ready: {
        strong: {
          '1': 'Hai una vera presenza ora. Prendi il resto delle mie lezioni.'
        },
        able: {
          '1': 'La tua voce arriva lontano. Sei pronto per la prossima lezione.',
          '1__f': 'La tua voce arriva lontano. Sei pronta per la prossima lezione.'
        },
        weak: {
          '1': 'Temo che nessuno ti seguirebbe ancora. Lavora sul Carisma.'
        }
      },
      family: {
        '1': 'Abbiamo costruito le mura su cui sta il Capitano Hale. Lo dimentica. Glielo ricordo io.',
        say: 'Parlami della tua famiglia.'
      },
      trainBack: {
        '1': 'Va’, dunque. Guida qualcuno.'
      },
      bye: {
        '1': 'Buona giornata.'
      }
    },
    oakHealer: {
      hello: {
        '1': 'Avanti il prossimo! Oh, cammini. Che bel cambiamento.',
        '2': 'Fratello Fenn. Quaranta feriti sulle mura, e io sono solo.'
      },
      saved: {
        '1': 'Nessun nuovo ferito da tre giorni. Non so che farmene di me stesso.'
      },
      again: {
        '1': 'Di nuovo tu, e sulle tue gambe. Bene.'
      },
      heal: {
        '1': 'Sdraiati qui, nel lettino pulito. Ecco. Fiale riempite, via.'
      },
      mana: {
        '1': 'Pozione di mana. Sa di monete vecchie, ma funziona.'
      },
      potions: {
        '1': 'Con una cintura più lunga, sì. Le vendo io. Riempire le fiale è gratis.',
        say: 'Posso portare più pozioni?'
      },
      rumor: {
        archers: {
          '1': 'Gli arcieri di Krag mirano basso. Continua a muoverti e per lo più sbaglieranno.'
        },
        north: {
          '1': 'Vedo ustioni, congelamenti e un uomo che giura che una statua l’abbia morso.'
        }
      },
      healBack: {
        '1': 'Via. La prossima volta vieni a fare due chiacchiere invece che per i punti.'
      },
      bye: {
        '1': 'Abbi cura di te. E mangia qualcosa.'
      }
    },
    blackMarket: {
      hello: {
        '1': 'Qui niente nomi. Ma so chi ha aperto il cancello. Lo sanno tutti.',
        '2': 'Puoi chiamarmi il Ricettatore. Tutto qui viene da qualche parte.'
      },
      foe: {
        '1': 'Il Sindacato non ti ama, in questo momento. Il tuo oro, però, è benvenuto.'
      },
      again: {
        '1': 'Di nuovo qui. Nessuno ti ha seguito, spero?',
        '1__f': 'Di nuovo qui. Nessuno ti ha seguita, spero?'
      },
      trade: {
        '1': 'Niente domande, da una parte e dall’altra. Il Sindacato prende la sua parte, tu prendi la merce.'
      },
      who: {
        '1': 'Prima dell’incendio vendevo candele. Lavoro onesto. Non rendeva.'
      },
      armor: {
        '1': 'Gli armaioli se ne sono andati, amico. Tu sai meglio di me perché.',
        '1__f': 'Gli armaioli se ne sono andati, amica. Tu sai meglio di me perché.',
        say: 'Avete armature in vendita?'
      },
      rumor: {
        citadel: {
          '1': 'L’anno scorso è comparsa una fortezza all’estremo nord. Nessuno l’ha costruita.'
        },
        crystals: {
          '1': 'Qualcuno compra ogni cristallo del Vuoto che trova. Non noi. Mi preoccupa.'
        }
      },
      shopBack: {
        '1': 'Non sei mai stato qui.',
        '1__f': 'Non sei mai stata qui.'
      },
      bye: {
        '1': 'Attento a dove metti i piedi. Le macerie si spostano.'
      }
    },
    trainerBlood: {
      hello: {
        '1': 'Un visitatore. Per favore, non toccare i vasi.',
        '2': 'Dottor Sangrel. I nuovi padroni di Oakhaven non chiedono cosa insegno. È riposante.'
      },
      found: {
        '1': 'Mi hai trovato. Non molti cercano un dottore in un posto così.',
        '2': 'Dottor Sangrel. Le città bruciano quelli come me, quindi lavoro dove non ce ne sono.'
      },
      friend: {
        '1': 'Il Sindacato garantisce per te. Ai suoi amici chiedo meno. I miei standard restano gli stessi.'
      },
      foe: {
        '1': 'Il Sindacato pagherebbe bene il tuo sangue. Preferisco che tu lo spenda qui.'
      },
      again: {
        '1': 'Sei pallido. Bene. Si addice al lavoro.',
        '1__f': 'Sei pallida. Bene. Si addice al lavoro.'
      },
      train: {
        '1': 'Arrotola la manica. Farà male. È un po’ questo il punto.'
      },
      class: {
        '1': 'Paghi il potere con la tua stessa salute, poi lo riprendi ai tuoi nemici.',
        '2': 'Il Vigore è ciò che hai da spendere. L’Intelligenza è quanto bene lo spendi.',
        say: 'Cos’è un Alchimista del Sangue?'
      },
      ready: {
        strong: {
          '1': 'Una costituzione notevole. Puoi imparare quasi tutto.'
        },
        able: {
          '1': 'Sei abbastanza robusto per la prossima lezione.',
          '1__f': 'Sei abbastanza robusta per la prossima lezione.'
        },
        weak: {
          '1': 'Sverresti al primo taglio. Costruisci prima il Vigore, per favore.'
        }
      },
      jars: {
        '1': 'Campioni. Donati liberamente, per la maggior parte.',
        say: 'Cosa c’è nei vasi?'
      },
      trainBack: {
        '1': 'Prendi appunti, mi raccomando. Mi piacerebbe sapere come va.'
      },
      bye: {
        '1': 'Resta in salute. Lo dico sul serio.'
      }
    },
    syndicateBoss: {
      hello: {
        '1': 'Quindi sei tu che hai aperto il cancello. Siediti. Ti sei guadagnato una sedia.',
        '1__f': 'Quindi sei tu che hai aperto il cancello. Siediti. Ti sei guadagnata una sedia.',
        '2': 'Mi chiamano Madama Ash. Oakhaven è nostra ora. In parte grazie a te.'
      },
      throneOurs: {
        '1': 'La Fortezza del Terrore, nelle nostre mani. Valevi ogni moneta.'
      },
      throneLost: {
        '1': 'Hai dato il trono a qualcun altro. Ne parleremo. Non oggi.'
      },
      foe: {
        '1': 'Hai lavorato contro di noi. Siediti lo stesso. Mi piace sapere con chi ho a che fare.'
      },
      again: {
        '1': 'Di nuovo qui. Cosa può fare il Sindacato per te?'
      },
      cut: {
        '1': 'E l’avrai. Una parte di una rovina, per ora. Ecco quella di questa stagione.',
        '2': 'Crescerà. Una rovina rende molto bene quando possiedi il suo unico mercato.',
        say: 'Mi era stata promessa una parte di Oakhaven.'
      },
      syndicate: {
        '1': 'Quello che vogliono tutti. Noi semplicemente non facciamo finta del contrario.',
        '2': 'Resta amichevole, e il Sussurro e il Dottore ti faranno pagare meno.',
        say: 'Cosa vuole davvero il Sindacato?'
      },
      order: {
        '1': 'Certo che sì. Hai bruciato una delle loro città. Porta pozioni extra.',
        say: 'L’Ordine di Ferro mi dà la caccia.'
      },
      rumor: {
        core: {
          '1': 'I nani hanno trovato qualcosa nelle loro miniere. Un nucleo. Portacelo e fissa il tuo prezzo.'
        },
        sold: {
          '1': 'Il nucleo è arrivato sano e salvo. Ti stupirebbe cosa fa a una serratura.'
        },
        north: {
          '1': 'Tutto ciò che vale è andato a nord. Anche noi.'
        }
      },
      bye: {
        '1': 'Non fare l’estraneo. Gli estranei li teniamo d’occhio.',
        '1__f': 'Non fare l’estranea. Gli estranei li teniamo d’occhio.'
      }
    },
    forgemaster: {
      hello: {
        '1': 'Sei salito dalle miniere. Sento la polvere addosso a te.',
        '1__f': 'Sei salita dalle miniere. Sento la polvere addosso a te.',
        '2': 'Dorn. Mastro forgiatore di Ironhold. E ho un problema grande quanto una montagna.'
      },
      destroyed: {
        '1': 'La luce è spenta e i golem sono rottami. I miei minatori hanno cantato ieri sera. La prima volta in un anno.'
      },
      studied: {
        '1': 'Fuoco blu nelle mie forge e studiosi in veste nelle mie sale. Almeno il lavoro è buono.'
      },
      sold: {
        '1': 'L’hai venduto. I golem camminano ancora, e le mie miniere sono ancora una tomba. Lasciami in pace.'
      },
      ending: {
        '1': 'Quindi il trono è deciso. Bene. Forse ora possiamo tornare a scavare.'
      },
      again: {
        '1': 'Che c’è? La forgia non aspetta.'
      },
      quest: {
        '1': 'Scavavamo per il ferro e abbiamo trovato un cuore. Un nucleo d’etere. Lo si sente battere.',
        '2': 'E i golem?',
        '3': 'Si muovono al suo ritmo. Tre potenze hanno scritto per averlo. Non mi fido di nessuna.',
        '4': 'Ci arriverai per primo, in fondo alle Miniere di Ironhold. Cosa accadrà poi dipende da te.',
        '4__f': 'Ci arriverai per prima, in fondo alle Miniere di Ironhold. Cosa accadrà poi dipende da te.',
        say: 'Cos’è successo laggiù nelle miniere?'
      },
      core: {
        say: 'A proposito del nucleo...',
        destroy: {
          '1': 'Hai spezzato una meraviglia per salvare il mio popolo. L’Ordine ha mandato armaioli. Io ho mandato birra.'
        },
        study: {
          '1': 'Quelli del Circolo sono strani, ma le loro armi sparano dritto. Va bene.'
        },
        sell: {
          '1': 'L’hai fatto per l’oro. Spero ti tenga caldo.'
        }
      },
      town: {
        '1': 'Il miglior acciaio del regno, quando le miniere funzionano.',
        '2': 'Piedipietra insegna la terra, Pim le macchine. Entrambi ti parleranno fino a stordirti.',
        say: 'Parlami di Ironhold.'
      },
      rumor: {
        tundra: {
          '1': 'A est delle Rupi la terra diventa bianca. La Tundra Mordigelo. Giganti, e di peggio.'
        },
        citadel: {
          '1': 'I miei esploratori hanno visto una fortezza a nord che l’anno scorso non c’era. Non mi piace.'
        },
        fortress: {
          '1': 'Tutto finisce alla Fortezza del Terrore. Ogni strada verso nord porta lì.'
        }
      },
      bye: {
        '1': 'Va’ bene.'
      }
    },
    ironWeapons: {
      forge: {
        '1__f': 'Attenta alle scintille, e non toccare il mio martello buono.',
        '1': 'Attento alle scintille, e non toccare il mio martello buono.'
      },
      learnSmith: {
        '2': 'Il bagliore ti dice quando. Il braccio ti dice quanto forte. Tre colpi.',
        '1__f': 'Una di superficie all’incudine? Be’, tutti cominciano da qualche parte.',
        '1': 'Uno di superficie all’incudine? Be’, tutti cominciano da qualche parte.'
      },
      ore: { '1': 'Metallo buono e onesto. Mettilo qui, pago a pepita.' },
      sellBack: { '1': 'Affare onesto. Ironhold paga sempre il buon metallo.' },
      forgeBack: {
        '1': 'Un nano avrebbe fatto meglio. Ma non di molto.'
      },
      hello: {
        '1': 'Attento all’esposizione. Quelle sono affilate da entrambi i lati.',
        '1__f': 'Attenta all’esposizione. Quelle sono affilate da entrambi i lati.',
        '2': 'Hilda Hammerhand. Ogni pezzo qui è stato forgiato da mani di nano.'
      },
      dragon: {
        '1': 'Hai ucciso il drago? Spero con una delle mie lame.'
      },
      again: {
        '1': 'Sei tornato per del vero acciaio?',
        '1__f': 'Sei tornata per del vero acciaio?'
      },
      trade: {
        '1': 'Forgiato da nani. Se una di queste si rompe, voglio sapere come.'
      },
      who: {
        '1': 'Mia madre forgiava per i re. Io forgio per chiunque entri dalla porta.'
      },
      rumor: {
        golems: {
          '1': 'Quei golem là sotto sono fatti del nostro stesso ferro. Brucia, te lo dico.'
        },
        arm: {
          '1': 'Una buona lama fa metà del lavoro. Il resto deve farlo la tua Forza.'
        }
      },
      shopBack: {
        '1': 'Riportala spuntata e saprò che l’hai usata bene.'
      },
      bye: {
        '1': 'Colpisci forte.'
      }
    },
    ironAetherWorks: {
      hello: {
        '1': 'Attento, quella è carica. Quasi tutte lo sono, in realtà.',
        '1__f': 'Attenta, quella è carica. Quasi tutte lo sono, in realtà.',
        '2': 'Voss l’Inventore. Il Circolo mi ha mandato a studiare il nucleo. Ci ha insegnato tantissimo.'
      },
      again: {
        '1': 'Ah, bene. Ho fatto qualche modifica dall’ultima volta.'
      },
      trade: {
        '1': 'Tutto questo viene dallo studio del nucleo. Basta che non lo punti contro di me.'
      },
      core: {
        '1': 'Quel metallo sa pensare, un po’. Cerco di non rifletterci troppo.',
        say: 'Cosa ti ha insegnato il nucleo?'
      },
      rumor: {
        heat: {
          '1': 'Le armi da fuoco vanno a Tecnica, e scaldano. Chiedi a Pim del calore prima di bruciarti una mano.'
        }
      },
      shopBack: {
        '1': 'Fammi sapere come si comporta. Prendo appunti.'
      },
      bye: {
        '1': 'Attento al rinculo.',
        '1__f': 'Attenta al rinculo.'
      }
    },
    ironArmor: {
      forge: {
        '1': 'La fucina è pronta quando lo sei tu.'
      },
      learnSmith: {
        '2': 'Scalda, colpisci, gira. Tre colpi, dritti nel bagliore. Poi lascia raffreddare.',
        '1': 'Le piastre sono un lavoro di pazienza. Ti mostro le basi.'
      },
      ore: { '1': 'Fammi pesare. Scegli cosa vendi, io conto le monete.' },
      sellBack: { '1': 'Pesato e pagato. Bene.' },
      forgeBack: {
        '1': 'Lasciala raffreddare prima di indossarla.'
      },
      hello: {
        '1': 'Garrun. Armature sui supporti, anelli nel vassoio.'
      },
      again: {
        '1': 'Di nuovo. Cosa ti serve?'
      },
      trade: {
        '1': 'Quella piastra fermerà la clava di un gigante. Dai un’occhiata.'
      },
      quiet: {
        '1': 'Non c’è molto da dire.',
        say: 'Non parli molto, eh?'
      },
      rumor: {
        giants: {
          '1': 'Giganti nella tundra. Clave come tronchi. Io prenderei la piastra pesante.'
        },
        demons: {
          '1': 'Demoni a nord. Fuoco e artigli. Io prenderei la piastra pesante.'
        }
      },
      shopBack: {
        '1': 'Buona scelta.'
      },
      bye: {
        '1': 'Abbi cura di te.'
      }
    },
    ironOrderArmor: {
      forge: {
        '1': 'Usa la fucina dell’Ordine con onore.'
      },
      learnSmith: {
        '2': 'Disciplina all’incudine come sul campo. Tre colpi, fedeli al bagliore.',
        '1': 'L’Ordine arma i suoi amici. Ti insegnerò.'
      },
      ore: { '1': 'L\'Ordine compra minerale per la guerra. Vendi quel che puoi.' },
      sellBack: { '1': 'Il tuo pagamento è registrato. L\'Ordine ti ringrazia.' },
      forgeBack: {
        '1': 'Ben forgiato. Servi bene con essa.'
      },
      hello: {
        '1': 'Sei tu che hai distrutto il nucleo. L’Ordine lo ricorda.',
        '2': 'Sono il quartiermastro dell’Ordine qui. Le nostre armerie sono aperte per te.'
      },
      throneOurs: {
        '1': 'L’Ordine tiene la Fortezza del Terrore, grazie a te. Riposo. Te lo sei guadagnato.'
      },
      foe: {
        '1': 'L’Ordine ti ha su una lista. I miei ordini dicono di venderti comunque. Li eseguo.'
      },
      again: {
        '1': 'Cosa ti serve?'
      },
      trade: {
        '1': 'Prendi quello che ti serve. L’Ordine si prende cura dei suoi.'
      },
      order: {
        '1': 'Niente, per ora. Non succede spesso. Goditela.',
        say: 'Cosa vuole l’Ordine da me?'
      },
      rumor: {
        throne: {
          '1': 'L’Ordine vorrà il trono della Fortezza del Terrore. Si ricorderà di chi ha aiutato.'
        }
      },
      shopBack: {
        '1': 'Abbine cura. È proprietà dell’Ordine finché non ci hai versato sangue.'
      },
      bye: {
        '1': 'Proseguite.'
      }
    },
    trainerGeo: {
      hello: {
        '1': 'Piano. La montagna non va da nessuna parte.',
        '2': 'Mi chiamano Vecchio Piedipietra. Ascolto il terreno. A volte risponde.'
      },
      core: {
        '1': 'La montagna si sente diversa da quando sei sceso laggiù. Più calma, o più vuota.',
        '1__f': 'La montagna si sente diversa da quando sei scesa laggiù. Più calma, o più vuota.'
      },
      dragon: {
        '1': 'Ieri un drago ha sorvolato il picco e ci ha lasciati in pace. Opera tua, mi dicono.'
      },
      again: {
        '1': 'Eccoti. Pensavo saresti tornato.',
        '1__f': 'Eccoti. Pensavo saresti tornata.'
      },
      train: {
        '1': 'Pianta i piedi. Lo senti? No? È da lì che iniziamo.'
      },
      class: {
        '1': 'Alziamo muri, facciamo sorgere punte e spezziamo il terreno quando serve.',
        '2': 'Forza per muovere la pietra. Intelligenza per sapere dove vuole andare.',
        say: 'Cosa fa un Geomante?'
      },
      ready: {
        strong: {
          '1': 'La pietra ora ti conosce. Impara il resto quando sei pronto.',
          '1__f': 'La pietra ora ti conosce. Impara il resto quando sei pronta.'
        },
        able: {
          '1': 'Sei abbastanza saldo per la prossima lezione.',
          '1__f': 'Sei abbastanza salda per la prossima lezione.'
        },
        weak: {
          '1': 'Non ancora. La pietra non si muoverà per te. Costruisci la Forza.'
        }
      },
      factions: {
        '1': 'Nessuna. Ordini e gilde vanno e vengono. La montagna resta.',
        say: 'Quale fazione servi?'
      },
      trainBack: {
        '1': 'Prenditi il tempo che ti serve. Il terreno è paziente.'
      },
      bye: {
        '1': 'Cammina leggero.'
      }
    },
    trainerAether: {
      hello: {
        '1': 'Ah, aspetta, non toccare quello! O quello. Mettiti sul tappeto, il tappeto è sicuro.',
        '2': 'Pim il Meccanico. Costruisco armi da fuoco, torrette e un sacco di indicatori di calore.'
      },
      core: {
        '1': 'Hai dato il nucleo al Circolo! Da allora ho dormito poco. In senso buono.'
      },
      oracle: {
        '1': 'Il Circolo è furioso per l’oracolo. Io costruisco solo cose. Preferirei non immischiarmi.'
      },
      friend: {
        '1': 'Sei amico del Circolo, quindi le tue lezioni costano meno. Ho fatto io le carte.',
        '1__f': 'Sei amica del Circolo, quindi le tue lezioni costano meno. Ho fatto io le carte.'
      },
      foe: {
        '1': 'Il Circolo dice che non dovrei insegnarti. Lo faccio lo stesso. Non dirglielo.'
      },
      again: {
        '1': 'Oh bene, hai ancora tutte le dita.'
      },
      train: {
        '1': 'Bene. Prima la sicurezza, poi la parte rumorosa.'
      },
      class: {
        '1': 'Armi da fuoco, torrette e un indicatore di calore. Sparare, costruire e sfiatare prima di bloccarsi.',
        '2': 'Per lo più Tecnica. Un po’ di Intelligenza per le macchine più grandi.',
        say: 'Cos’è un Etere-Tech?'
      },
      ready: {
        strong: {
          '1': 'Ora te la cavi con una torretta. Prendi le macchine grandi.'
        },
        able: {
          '1': 'Mani ferme. Sei pronto per la prossima.',
          '1__f': 'Mani ferme. Sei pronta per la prossima.'
        },
        weak: {
          '1': 'La mira è ancora un po’ tremolante. Metti qualche punto in Tecnica.'
        }
      },
      heat: {
        '1': 'Tutto si blocca per qualche secondo. Sfiata presto, sfiata spesso. Fidati.',
        say: 'Cosa succede se mi surriscaldo?'
      },
      trainBack: {
        '1': 'E ricordati di sfiatare il calore prima che sfiati te.'
      },
      bye: {
        '1': 'Stai attento là fuori!',
        '1__f': 'Stai attenta là fuori!'
      }
    },
    ironHealer: {
      hello: {
        '1': 'Stivali alla porta, per favore. Ho appena spazzato.',
        '2': 'Madre Brynja. Ho rimesso a posto la maggior parte delle ossa rotte di questa montagna.'
      },
      ending: {
        '1': 'Sei andato alla Fortezza del Terrore e sei tornato. Siediti. Fatti guardare.',
        '1__f': 'Sei andata alla Fortezza del Terrore e sei tornata. Siediti. Fatti guardare.'
      },
      again: {
        '1': 'Ancora vivo. Bene. Siediti.',
        '1__f': 'Ancora viva. Bene. Siediti.'
      },
      heal: {
        '1': 'Bevi questo, e non fare quella faccia. Le tue fiale sono piene.'
      },
      mana: {
        '1': 'Tieni. Ha un sapore orribile. Bevila quando finisce la magia, non prima.'
      },
      potions: {
        '1': 'Posso venderti una cintura più lunga. Cinque fiale sono tutto ciò che si può portare e correre ancora.',
        say: 'Posso portare più pozioni?'
      },
      rumor: {
        tundra: {
          '1': 'La tundra si prende dita di mani e piedi. Continua a muoverti, e non addormentarti nella neve.'
        },
        temple: {
          '1': 'C’è un tempio sommerso oltre la tundra. Le naga lì non fanno prigionieri.'
        },
        rift: {
          '1': 'Qualunque cosa ci sia in quello squarcio, non posso ricucirla. Non lasciare che ti raggiunga.'
        }
      },
      healBack: {
        '1': 'Via. E mangia qualcosa, sei troppo magro.',
        '1__f': 'Via. E mangia qualcosa, sei troppo magra.'
      },
      bye: {
        '1': 'Torna tutto intero.'
      }
    },
    exiledSovereign: {
      hello: {
        '1': 'Tu. Sei tu che hai aperto il mio cancello.',
        '2': 'Ora insegno in una cantina, perché devo mangiare. Non scambiarlo per perdono.'
      },
      ending: {
        '1': 'Quindi il trono è deciso, e Oakhaven è ancora cenere. Spero ne sia valsa la pena.'
      },
      again: {
        '1': 'Sei tornato. Il mio compenso non è cambiato.',
        '1__f': 'Sei tornata. Il mio compenso non è cambiato.'
      },
      train: {
        '1': 'Ti insegnerò a comandare. Se tu lo meriti è un altro discorso.'
      },
      class: {
        '1': 'Qualcuno che gli altri seguono. Le guardie arrivano quando chiami e combattono alla tua parola.',
        '2': 'Funziona con il Carisma. Tu ne hai. È ciò che rende così difficile perdonare.',
        say: 'Cos’è un Gran Sovrano?'
      },
      ready: {
        strong: {
          '1': 'Hai la presenza per tutto. Vorrei che l’avessi usata meglio.'
        },
        able: {
          '1': 'Sei pronto per la prossima lezione. Non fingerò di esserne lieto.',
          '1__f': 'Sei pronta per la prossima lezione. Non fingerò di esserne lieto.'
        },
        weak: {
          '1': 'Nessuno ti seguirebbe ancora. Lavora sul Carisma.'
        }
      },
      oakhaven: {
        '1': 'Trecento anni. La mia famiglia ha costruito quelle mura.',
        '2': 'Ti prego, non spiegare. Niente di ciò che potresti dire lo sistemerebbe.',
        say: 'A proposito di Oakhaven...'
      },
      trainBack: {
        '1': 'Va’. Esercitati su qualcun altro.'
      },
      bye: {
        '1': 'Lasciami, ti prego.'
      }
    },
    trainerChrono: {
      fled: {
        '1': 'L’hai uccisa. Lo vedevo arrivare da anni, e fa male lo stesso.',
        '2': 'Sono il Custode delle Ore. Ti insegnerò. Lei mi aveva detto che l’avrei fatto.'
      },
      hello: {
        '1': 'Eccoti. Ti aspetto da un po’. O ti avrò aspettato.',
        '2': 'Sono il Custode delle Ore. Insegno a piegare un poco il tempo.'
      },
      freed: {
        '1': 'È libera. Per una volta non so cosa accadrà dopo. È meraviglioso.'
      },
      friend: {
        '1': 'Il Circolo ha buona opinione di te, quindi le lezioni costano meno. L’hanno deciso la settimana scorsa.'
      },
      foe: {
        '1': 'Il Circolo ora è in collera con te. Passa. Fino ad allora, terremo la cosa tranquilla.'
      },
      again: {
        '1': 'Bentornato. Arrivi giusto in tempo.',
        '1__f': 'Bentornata. Arrivi giusto in tempo.'
      },
      train: {
        '1': 'Guarda bene. Poi guarda ancora, un attimo prima.'
      },
      class: {
        '1': 'Fermiamo un nemico nel tempo, acceleriamo un amico e riprendiamo un errore.',
        '2': 'Intelligenza per vedere il filo. Tecnica per tirarlo.',
        say: 'Cos’è un Cronotessitore?'
      },
      ready: {
        strong: {
          '1': 'Tieni bene il filo. Prendi il resto quando vuoi.'
        },
        able: {
          '1': 'Sei pronto. L’ho capito prima che chiedessi.',
          '1__f': 'Sei pronta. L’ho capito prima che chiedessi.'
        },
        weak: {
          '1': 'Il filo continua a scivolarti. Più Intelligenza, e più Tecnica.'
        }
      },
      oracle: {
        say: 'Parlami dell’oracolo.',
        freed: {
          '1': 'Vedeva ogni finale tranne il proprio. Ora potrà scoprirlo.'
        },
        slain: {
          '1': 'Non ha lottato. L’aveva già visto. Ti prego, non chiedermelo di nuovo.'
        },
        waits: {
          '1': 'Vede ogni finale. È un peso da portare. Sii gentile con lei.'
        }
      },
      trainBack: {
        '1': 'Avrà senso più tardi. Di solito ce l’ha.'
      },
      bye: {
        '1': 'Fino al prossimo incontro. O prima.'
      }
    },
    quest: {
      'banditChief': {
        'ask': { '1': "Aspetta! Non aprire ancora quella gabbia. Possiamo metterci d'accordo.", '2': "Quei quattro valgono di più per il Sindacato che per un villaggetto qualsiasi.", '3': "Lascia che i miei uomini li portino via, e 750 monete d'oro sono tue. Nessuno deve saperlo." },
        'free': { 'say': "Tieniti il tuo oro. Dammi la chiave.", '1': "Va bene! Prendila. Ma non dimenticherò la tua faccia." },
        'deal': { 'say': "Affare fatto. Portateli via.", '1': "Gli uomini del capo portano via la gabbia, e l'oro del Sindacato passa di mano.", '2': "Un piacere. Il Sindacato ricorderà il tuo nome." }
      },
      seal: {
        ask: { '1': "Il Drago Antico è morto, e la spaccatura si apre davanti a te.", '2': "Potresti sigillarla ora, per sempre. Le bestie tornerebbero a dormire.", '3': "Oppure potresti lasciarla socchiusa, e lasciare che i più coraggiosi si misurino con ciò che ne esce." },
        seal: { say: "Sigillala. Per sempre.", '1': "La spaccatura si chiude come una ferita che guarisce, e il cielo tace." },
        ajar: { say: "Lasciala socchiusa. Saremo pronti.", '1': "La spaccatura resta aperta di uno spiraglio, e qualcosa dietro di essa ride." },
      },
      goblinKing: {
        ask: {
          '1': 'Fermo. Ti prego. Mi arrendo.',
          '2': 'Il mio popolo fa razzie perché ha fame. Questa è la verità.',
          '3': 'Facciamo invece un accordo. La tua gente e la mia.'
        },
        slay: {
          '1': 'Il Re dei Goblin cade, e le Grotte si svuotano.',
          '2': 'Sunford dorme più tranquilla, e l’Ordine di Ferro sente il tuo nome.',
          say: 'Niente accordi. Le tue razzie finiscono qui.',
          3: 'Dite a Tusker... che è sempre stato il re migliore.'
        },
        pact: {
          '1': 'Commercio. Sì. Lo giuro, sulla mia corona.',
          '2': 'Mercanti goblin si installano nella piazza di Sunford e vendono ciò che nessun fabbro di lì saprebbe fare.',
          say: 'Ferma i raid e commercia invece con Sunford. Giuralo.',
          3: 'E Tusker tiene la sua sedia a tavola. Non negoziabile.'
        },
        ransom: {
          '1': 'Tutto? ...Va bene. Prendilo e vattene.',
          '2': 'Te ne vai con l’oro dei goblin. I raid ricominceranno, ma il Sindacato approva.',
          say: 'Dammi il tuo tesoro e puoi tenerti la corona.',
          3: 'Prendi l\'oro. Ma la sella resta. A Tusker piace la sella.'
        }
      },
      siege: {
        ask: {
          '1': 'Basta. Combatti bene, te lo concedo.',
          '2': 'Il Sindacato paga molto meglio di quanto quella città pagherà mai.',
          '3': 'Aprici la porta stanotte, e un terzo di Oakhaven è tuo.'
        },
        defend: {
          '1': 'Allora il Sindacato ti darà la caccia su ogni strada. Ricorda che l’avevo offerto.',
          '2': 'Il cancello regge. Oakhaven si arricchisce dietro di esso, e i suoi armaioli ricordano il tuo nome.',
          say: 'La porta resta chiusa. Prendi il tuo esercito e vattene.'
        },
        betray: {
          '1': 'Saggio. Madama Ash sarà lieta di saperlo.',
          '1__f': 'Saggia. Madama Ash sarà lieta di saperlo.',
          '2': 'Oakhaven brucia. Tra le rovine si apre un mercato nero, e un alchimista insegna in segreto.',
          '3': 'Gli armaioli se ne sono andati, e l’Ordine di Ferro ti chiama traditore.',
          say: 'Un terzo della città. Va bene. Il cancello si apre stanotte.'
        }
      },
      core: {
        ask: {
          '1': 'Il Colosso è un rottame. Non pensavo di vivere abbastanza per vederlo.',
          '2': 'Ed eccolo, il nucleo. Ancora ronza. È caldo, se lo tocchi.',
          '3': 'Sei arrivato per primo. Quindi... cosa ne facciamo?',
          '3__f': 'Sei arrivata per prima. Quindi... cosa ne facciamo?'
        },
        destroy: {
          '1': 'La luce si spegne, e i golem cadono dove stanno.',
          '2': 'In segno di gratitudine, l’Ordine di Ferro manda i suoi armaioli a Ironhold.',
          say: 'Stai indietro. Lo spezzo.'
        },
        study: {
          '1': 'Ne sai abbastanza per spostare il nucleo senza svegliarlo.',
          '2': 'In una stagione, le forge di Ironhold producono congegni d’etere che nessuno ha mai visto.',
          say: 'Il Circolo dovrebbe studiarlo. Credo di poterlo portare fuori in sicurezza.'
        },
        sell: {
          '1': 'Oro. Per la cosa che ha ucciso i miei minatori. Prendilo e vai.',
          '2': 'Una fortuna cambia di mano. Il nucleo resta acceso, e le miniere non saranno mai più tranquille.',
          say: 'Il Sindacato ha fatto l’offerta migliore.'
        }
      },
      oracle: {
        ask: {
          '1': 'Ho visto questo momento più volte di quante ne possa contare.',
          '2': 'In metà mi liberi. Nell’altra metà prendi ciò che custodisco.',
          '3': 'Scegli. Vorrei, una volta sola, non sapere cosa viene dopo.'
        },
        free: {
          '1': 'Oh. Questo non l’avevo visto. Davvero non l’avevo visto.',
          '2': 'L’oracolo sale attraverso l’acqua e scompare. La sua allieva resta a insegnare.',
          say: 'Stai ferma. Spezzo le tue catene.'
        },
        slay: {
          '1': 'Sì. Questa è l’altra metà.',
          '2': 'Non resiste. La Clessidra del Custode del tempo è tua.',
          '3': 'La sua ultima allieva fugge dal tempio, e il Circolo non ti perdonerà.',
          say: 'Sono venuto per la clessidra.',
          say__f: 'Sono venuta per la clessidra.'
        }
      },
      dragon: {
        ask: {
          '1': 'Basta. Hai i denti, creaturina.',
          '2': 'Il demone nella fortezza ha incatenato i miei simili. Voglio vederlo bruciare.',
          '3': 'Uccidimi, o lasciami aiutarti a farlo.'
        },
        slay: {
          '1': 'La montagna trema mentre il drago cade. Il suo tesoro è tuo.',
          '2': 'L’Ordine di Ferro canta dell’ammazzadraghi.',
          say: 'Non tratto con i draghi.'
        },
        pact: {
          '1': 'Pochi oserebbero chiedere. Molto bene. Cacceremo insieme.',
          '2': 'Quando marcerai sulla Fortezza del Terrore, un drago volerà sopra di te.',
          say: 'Allora combatti con me contro l’Arcidemone.'
        }
      },
      throne: {
        ask: {
          '1': 'Dunque. Finisce. Non pensavo saresti stato tu.',
          '1__f': 'Dunque. Finisce. Non pensavo saresti stata tu.',
          '2': 'Il mio trono non resterà vuoto. Chi lo prende comanda la fortezza e lo squarcio.',
          '3': 'Tre inviati aspettano già alla mia porta. Scegli chi viene dopo.'
        },
        order: {
          '1': 'L’Ordine presidia la fortezza e sigilla ciò che può.',
          '2': 'Il regno sarà al sicuro, e gli verrà detto cosa fare.',
          say: 'L’Ordine di Ferro lo terrà.'
        },
        syndicate: {
          '1': 'Il Sindacato si insedia prima dell’alba.',
          '2': 'D’ora in poi tutto ha un prezzo, perfino la pace.',
          say: 'Il Sindacato della Cenere se lo è guadagnato.'
        },
        circle: {
          '1': 'Il Circolo trasforma la fortezza in una scuola sopra lo squarcio.',
          '2': 'Lo chiamano ricerca. Tutti gli altri trattengono il respiro.',
          say: 'Che il Circolo dell’Etere lo abbia.'
        },
        shatter: {
          '1': 'Spezzi il trono con le tue stesse mani. Nessuno regnerà più da qui.',
          '2': 'Gli inviati se ne vanno senza una parola.',
          say: 'Nessuno lo avrà. Lo spezzo io.'
        },
        claim: {
          '1': 'Il trono è freddo, e ti sta bene.',
          '2': 'Tre fazioni scoprono di avere un nemico comune.',
          say: 'Lo prenderò io.'
        }
      }
    },
    bark: {
      caravanGuard: { raiders: { 1: "Predoni… a nord…" } },
      woodsTrader: { hopOn: { 1: "Banditi, salta su!" }, thanks: { 1: "Mi hai salvato la vita, il carro e il mulo! Tieni, è tutto quello che ho con me." } },
      'trainerBlood': { 'offer': { '1': "Il Sindacato ti ringrazia. E ti manda me. La mia prima lezione è tua, gratis." } },
      hero: { follow: { 1: "Seguitemi, se volete vendetta!" }, bags: { 1: "Dovrei controllare le borse. Forse c'è qualcosa di meglio da equipaggiare." }, cage: { 1: 'Qualcuno sta gridando aiuto?' }, dog: { 1: "E tu da dove arrivi?" }, herb: { 1: "Potrei farne delle pozioni, se trovo un maestro!" }, hunt: { 1: 'Qualcun altro sta dando la caccia a quella bestia.' }, levelUp: { 1: 'Sono diventato più forte!' }, king: { 1: "Il Re dei Goblin deve nascondersi qui da qualche parte!" }, gnomes: { 1: "Gnomi in catene? Forse posso liberarne qualcuno." }, introLeave: { 1: "Lasciami in pace!" }, introHit: { 1: "Aaargh!" }, hurt: { 1: "Ahi!", 2: "Ahia!", 3: "Agh!" }, hurtHard: { 1: "Aaargh!", 2: "Gaaah!", 3: "Ahiaaa!" }, introPrelude: { 1: "Ero solo una recluta alla prima missione, e attraversavo da solo i campi ghiacciati… quando qualcosa di enorme mi piombò addosso dal cielo.", '1__f': "Ero solo una recluta alla prima missione, e attraversavo da sola i campi ghiacciati… quando qualcosa di enorme mi piombò addosso dal cielo." } },
      trainerPyro: { help: { 1: 'Aiuto, c’è qualcuno?' }, clean: { 1: "Nemmeno un graffio! Sbruffone." }, tally: { 1: "Tacche di conteggio. Contavano le carovane." }, crown: { 1: "Una corona! Quindi i banditi obbediscono al Re dei Goblin." } },
      sbMasterIronmonk: { help: { 1: 'Mostri! Aiuto!' }, cart: { 1: "Tieniti forte!" }, hoard: { 1: "Tutto ciò che rubano finisce quaggiù." } },
      sbMasterAether: { fight: { 1: 'Affrontami, Chimera!' } },
      sbMasterBeastcaller: { introHelp: { 1: "Non temere, contadino, sconfiggerò questo mostro!" }, introSure: { 1: "Stanne certo!" }, help: { 1: 'Siamo stati rapiti!' }, hit: { 1: "Ahi! Attento ai barili!" }, trapdoor: { 1: "Una botola sotto un carro. Ecco come ci hanno presi." } },
      sphinx: {
        intro: { '1': "Rispondimi, piccolo, o sarai sepolto nella mia sabbia." },
        riddle: { '1': "Un indovinello, allora. Calpesta dove ti mostro, in quell'ordine." },
        sand: { '1': "Cinque, stavolta. E la mia sabbia non aspetterà." },
        death: { '1': "Hai risposto bene. La sabbia ora è tua." },
      },
      leviathan: {
        intro: { '1': "Ora cammini nella mia acqua." },
        sink: { '1': "Le tue isolette stanno affondando." },
        grab: { '1': "Scendi negli abissi con me!" },
        death: { '1': "La marea se ne va, e non torna." },
      },
      hydra: {
        intro: { '1': "Taglia una testa, e ne cresceranno due!" },
        heads: { '1': "Più teste, più denti!" },
        rage: { '1': "Bruciarci? Allora brucia con noi!" },
        death: { '1': "Niente più teste. Mai più." },
      },
      elderDragon: {
        intro: { '1': "Dormivo sotto il mondo prima che la tua gente conoscesse il fuoco." },
        flight: { '1': "Nasconditi pure dietro le tue pietruzze." },
        rift: { '1': "La spaccatura mi trascina indietro. Non ancora!" },
        death: { '1': "Sigillala, allora. Sono stanco del buio." },
      },
      'siegeHale': {
        'start': {
          '1': "Eccoli! Tenete la porta!"
        },
        'ram': {
          '1': "Un ariete! Abbattetelo prima che arrivi alla porta!"
        },
        'horn50': {
          '1': "Metà della porta è andata! Resistete!"
        },
        'horn25': {
          '1': "La porta non reggerà ancora a lungo!"
        },
        'won': {
          '1': "Sono in rotta! Il Bastione resiste!"
        }
      },
      'siegeMara': {
        'start': {
          '1': "Arrivano! State saldi, tutti quanti!"
        },
        'ram': {
          '1': "Un ariete! Fermatelo prima che sfondi la porta!"
        },
        'horn50': {
          '1': "Metà della porta è andata. Tenete duro!"
        },
        'horn25': {
          '1': "La porta cede! Respingeteli!"
        },
        'won': {
          '1': "Scappano! Il forte è ancora in piedi!"
        }
      },
      banditChief: {
        whistle: {
          1: 'Su, ragazzi! Mordeteli!'
        }
      },
      lightDisciple: {
        freed: {
          '1': 'Ti ha mandato la luce. Sono Sorella Aurelle. Cercami a Sunford, ti insegnerò la via del Portatore di Luce.'
        }
      },
      trainerAegis: {
        freed: {
          '1': 'Grazie per averci liberati dai banditi! Vieni accanto al fuoco: ti insegneremo tutti, la prima lezione è gratis.'
        },
        road: { '1': 'Ci hai trovati! I demoni ci hanno presi sulla strada per Sunford. Andiamo al Guado del Bastione: cercaci al forte.' },
        next: { '1': 'Mara, a Sunford, ti ricompenserà per averci salvati. Anche il Re Goblin va fermato. La scelta è tua.' },
        wanted: { 1: "Guarda, una taglia sul Re dei Goblin! Chi lo abbatte si tiene il suo tesoro." }, under: { 1: "Una voragine! Mi sa che dobbiamo trovare un modo per uscire da qui. Muoviamoci!" }, barrel: { 1: "Barile davanti!" }, fear: { 1: "Quello l'hanno grattato via. Qualunque cosa sia, ne hanno paura." }, won: { 1: "Sunford è proprio sopra di noi. Ben fatto, eroe!" },
        learn: { 1: "Su, impara la tua abilità gratuita da uno di noi. Poi potremo proseguire." }, leave: { 1: "Lasciamo questo posto!" }
      },
      sfShadow: {
        road: { '1': 'Era ora che arrivasse qualcuno. Partiamo per il Guado del Bastione. Cercaci al forte.' }
      },
      frostDisciple: {
        freed: {
          '1': 'Sei qui per me? Ivor Hask, discepolo del Custode del Gelo. Vieni a Ironhold e ti insegnerò.'
        }
      },
      windDisciple: {
        freed: {
          '1': 'Finalmente libero! Kestrel Vane, della via del Corrivento. Cercami a Oakhaven e ti insegnerò.'
        }
      },
      freedFarmers: {
        freed: {
          '1': 'Ci hai salvati! Siamo i Toller, contadini. Cercaci a Oakhaven, a casa ci sono guai.'
        }
      },
      freedHerbalist: {
        freed: {
          '1': 'Oh, grazie! Sono Briar, erborista. Vieni a trovarmi a Silverbridge. Mi farebbe comodo il tuo aiuto.'
        }
      },
      freedPeddler: {
        freed: {
          '1': 'Benedetti i tuoi stivali! Odo Marrow, venditore ambulante. Cercami a Sunford, avrò merce per te.'
        }
      },
      rebelGoblin: {
        down: { '1': 'Abbasso il re!' },
        nomore: { '1': 'Nessun re!' },
        free: { '1': 'Per la libertà!' }
      },
      rebelGnome: {
        down: { '1': 'Abbasso il re!' },
        nomore: { '1': 'Nessun re!' },
        free: { '1': 'Per la libertà!' },
        thanks: { '1': 'Grazie, siamo liberi!' }
      },
      goblinKing: {
        intro: {
          '1': 'Nessuno graffia Tusker! Ha appena fatto il bagno!'
        },
        dazed: {
          '1': 'Tusker? Sbatti le palpebre due volte se mi senti!'
        },
        charge: {
          '1': 'Travolgeteli, Tusker!'
        },
        horn: {
          '1': 'A me, ragazzi! Goblin, a me!'
        },
        dismount: {
          '1': 'Vai, Tusker, corri! Questa la finisco io!'
        },
        return: {
          '1': 'Tusker! Ancora una volta!'
        },
        throne: {
          '1': "Il mio trono! Tusker, grosso bestione peloso!"
        }
      },
      dragon: {
        takeoff: {
          '1': 'Basta. Che il cielo ti bruci.'
        },
        flight2: {
          '1': 'Non ho ancora finito con te!'
        }
      },
      archDemon: {
        gate: {
          '1': 'Il cancello è aperto. Nessuno esce.'
        },
        dive: {
          '1': 'In ginocchio.'
        }
      },
      chimera: {
        intro: {
          '1': "Tre teste, una sola fame. Chi di noi morde per prima?"
        },
        twin: {
          '1': "Ora siamo in due. Scegli bene il tuo lato."
        },
        tail: {
          '1': "La mia coda! Me la pagherai!"
        },
        death: {
          '1': "Tre teste, e nessuna l'ha visto arrivare."
        }
      },
      centaurWarchief: {
        intro: {
          '1': "Scappa pure. Le mie frecce corrono di più."
        },
        raiders: {
          '1': "Cavalieri! Travolgeteli!"
        },
        rear: {
          '1': "Basta frecce. Ti schiaccerò sotto gli zoccoli!"
        },
        death: {
          '1': "Le pianure ricorderanno i miei zoccoli."
        }
      },
      cyclops: {
        intro: {
          '1': "C'è qualcosa di piccolo qui. Avvicinati. Fammi vedere."
        },
        cover: {
          '1': "Basta guardare. Il mio occhio non lo avrai!"
        },
        blind: {
          '1': "Non ti vedo, ma ti sento!"
        },
        death: {
          '1': "Buio. È diventato tutto buio."
        }
      },
      frostJarl: {
        hammer: {
          '1': 'Stai fermo, piccolo.',
          '1__f': 'Stai ferma, piccola.'
        },
        iceBreak: {
          '1': 'Il lago ti inghiottirà!'
        }
      }
    },
    mayorBrenna: {
      hello: {
        '1': 'Attento al carro! Scusa, su questo ponte si muove tutto. Benvenuto a Silverbridge.',
        '2': 'Sono la sindaca Brenna Quill. Se qualcosa è perso, rotto o in ritardo, finisce sulla mia scrivania.'
      },
      ending: {
        '1': 'Tutto il fiume parla di te. Gli affari non sono mai andati meglio. Quindi, grazie.'
      },
      again: {
        '1': 'Di nuovo qui? Bene. Cerca di non bloccare i carri.'
      },
      who: {
        '1': 'Sindaca, da nove anni. Prima vendevo corde. In fondo è lo stesso lavoro: tenere insieme le cose.',
        '2': 'La città vota ogni primavera. Finora nessun altro vuole la scrivania.'
      },
      town: {
        '1': 'Prima è venuto il ponte. Poi un mercato sopra, poi le case, poi case sopra le case.',
        '2': 'Attento alle fontane. I bambini ci cadono dentro. Anche gli adulti, nei giorni di mercato.',
        say: 'Parlami di Silverbridge.'
      },
      masters: {
        '1': 'Per ognuna. Scudo, fuoco, ombra, pietra. Un maestro per ciascuna, tutti su un solo ponte.',
        '2': 'Gli allievi arrivano da ovunque. Bene per le locande. Meno bene per le mie finestre.',
        say: 'C’è davvero un maestro per ogni classe?'
      },
      river: {
        '1': 'Tutto quello che porta il fiume. Pesce, seta, acciaio di Ironhold, ogni tanto una cassa di galline arrabbiate.',
        '2': 'E non tutti i mercanti di Silverbridge appendono un’insegna. Tieni gli occhi aperti.',
        say: 'Cosa si commercia qui?'
      },
      rumor: {
        crags: {
          '1': 'Le barche dal nord non arrivano più. Qualcosa brucia lassù, nelle Rupi di Cenere.'
        },
        mines: {
          '1': 'Niente acciaio di Ironhold questo mese. I nani dicono che qualcosa è andato storto nelle miniere.'
        },
        tundra: {
          '1': 'I mercanti di pellicce non attraversano più la tundra. Dicono che i giganti si stanno muovendo.'
        },
        far: {
          '1': 'Del lontano nord i mercanti ormai parlano solo sottovoce. Qualunque cosa ci sia, non compra.'
        }
      },
      bye: {
        '1': 'Vai pure. E se qualcuno chiede, il pedaggio del ponte è giustissimo.'
      }
    },
    sbHealer: {
      hello: {
        '1': 'Mm? Oh, un paziente. Scusa, stavo riposando gli occhi. I guaritori lo fanno.',
        '2': 'Fratello Ansel. Entra, siediti. La sedia è più comoda di quanto sembri.'
      },
      again: {
        '1': 'Ah, sei tornato. E io mi ero appena seduto.'
      },
      heal: {
        '1': 'Sdraiati, chiudi gli occhi. Non troppo, o mi addormento anch’io. Ecco, fiale piene.'
      },
      mana: {
        '1': 'Tonico di cappellume. Fa bene alla mente, male all’alito. Sorseggialo piano.'
      },
      potions: {
        '1': 'Bevine una prima di essere disperato. Gli eroi aspettano sempre troppo.',
        '2': 'Se vuoi portarne di più, vendo cinture più lunghe. Riempire le fiale è gratis.',
        say: 'Qualche consiglio sulle pozioni?'
      },
      sleep: {
        '1': 'Non di notte. Allievi di ogni classe, tutti ad allenarsi. Qualcosa esplode sempre.',
        say: 'Ma tu dormi mai?'
      },
      healBack: {
        '1': 'Vai pure. La prossima volta vieni per un tè, non per le bende.'
      },
      bye: {
        '1': 'Attento ai gradini. Metà dei miei pazienti ci è solo inciampata.'
      }
    },
    sbArmorer: {
      forge: {
        '1': 'Serviti pure della fucina. Grida se prende fuoco qualcosa.'
      },
      learnSmith: {
        '2': 'Colpisci quando brilla più caldo. Tre buoni colpi fanno un buon pezzo.',
        '1__f': 'Vuoi provare il martello tu stessa? Non mi dispiace dividere la fucina.',
        '1': 'Vuoi provare il martello tu stesso? Non mi dispiace dividere la fucina.'
      },
      ore: { '1': 'Bel minerale. Mostrami cosa vendi, pago a pepita.' },
      sellBack: { '1': 'Un piacere. Silverbridge paga sempre un prezzo giusto.' },
      forgeBack: {
        '1': 'Guarda qui! Sei un talento naturale.'
      },
      hello: {
        '1': 'Ah! Guarda che ammaccatura. Spero che ti abbiano rimborsato quell’armatura.',
        '2': 'Greta Ironvein. Faccio armature che tornano a casa col loro padrone. Ogni volta, finora.'
      },
      again: {
        '1': 'Ancora tu! Sempre tutto intero. Il mio tipo di cliente preferito.'
      },
      trade: {
        '1': 'Dai, bussaci sopra. Forte quanto vuoi.'
      },
      who: {
        '1': 'Famiglia di montagna. Sono scesa lungo il fiume per gli affari e sono rimasta per il pesce.'
      },
      steel: {
        '1': 'Non quanto è spessa. Ma dove si piega. Una buona armatura si piega dove ti pieghi tu.',
        '2': 'Però le piastre pesanti vogliono Forza. Senza, cammini come un’anatra.',
        say: 'Cosa rende buona un’armatura?'
      },
      shopBack: {
        '1': 'Portala bene. Riportami le ammaccature, adoro una bella storia.'
      },
      bye: {
        '1': 'Vai pure. Non farti colpire dove non ti ho coperto.'
      }
    },
    sbWeapons: {
      hello: {
        '1': 'Ah, un cliente con gusto. Lo capisco sempre. Si vede da come entri.',
        '2': 'Corvin Ashby, delle Belle Lame di Ashby. Sì, proprio quell’Ashby. Avrai sentito parlare di me.'
      },
      again: {
        '1': 'Già di ritorno? Da Corvin tornano sempre.'
      },
      trade: {
        '1': 'Ogni lama lucidata a mano. Dalla mia mano, per la precisione. Occhio al riflesso.'
      },
      who: {
        '1': 'Il miglior venditore di lame del fiume. Chiedi a chiunque. O leggi la mia insegna.'
      },
      blades: {
        '1': 'Scegline una adatta a te. Mani rapide, lama leggera. Braccia forti, lama pesante.',
        '2': 'E deve avere stile. Nessuno scappa da un eroe con una spada brutta.',
        say: 'Come scelgo una buona arma?'
      },
      shopBack: {
        '1': 'Ottima scelta. Non ottima quanto i miei capelli, ma quasi.'
      },
      bye: {
        '1': 'Racconta a tutti dove l’hai comprata, mi raccomando.'
      }
    },
    sbJeweler: {
      hello: {
        '1': 'Psst! Di qua! Anelli, amuleti, pietre portafortuna. La miglior bancarella del ponte.',
        '2': 'Mi chiamo Tam Marlow. Sono piccolo, ma i miei prezzi sono più piccoli.'
      },
      again: {
        '1': 'Il mio cliente preferito! Non dire agli altri che l’ho detto.'
      },
      trade: {
        '1': 'Tutto vero. Quasi sempre. Va bene, quella è di vetro, ma è un vetro bellissimo.'
      },
      who: {
        '1': 'Cresciuto su questo ponte. Conosco ogni crepa, ogni gatto e ogni scorciatoia.'
      },
      gossip: {
        '1': 'Il professor Sprocket si è bruciato di nuovo le sopracciglia. Terza volta questo mese.',
        '2': 'E la sindaca sa dei mercanti senza insegna. Ci sto lavorando.',
        say: 'Sentito qualche bel pettegolezzo?'
      },
      shopBack: {
        '1': 'Un piacere fare affari! Dillo ai tuoi amici. Non alle guardie.'
      },
      bye: {
        '1': 'Ci vediamo! Io sarò proprio qui. Probabilmente.'
      }
    },
    sbMasterAegis: {
      hello: {
        '1': 'Ah! Un altro giovanotto. Mento in su, spalle indietro. Gli scudi funzionano meglio con un sorriso.',
        '2': 'Dama Helga Stormshield. Un tempo ho difeso questo ponte. Ora insegno agli altri a non cedere.'
      },
      again: {
        '1': 'Eccoti! Scudo alzato? Bene. Sorridi? Ancora meglio.'
      },
      train: {
        '1': 'Piedi larghi. Spingi in avanti. Quando spingo io, tu non ti muovi. Pronto? Op!'
      },
      class: {
        '1': 'Stai davanti, così gli altri non devono farlo. Il lavoro più bello che ci sia.',
        '2': 'Forza per sollevare lo scudo. Vigore per tenerlo su fino a cena.',
        say: 'Cosa fa davvero un Cavaliere dell’Egida?'
      },
      ready: {
        strong: {
          '1': 'Ormai sei un vero muro, tesoro. Scegli la lezione che vuoi.'
        },
        able: {
          '1': 'Gambe salde! Sei pronto per la prossima.'
        },
        weak: {
          '1': 'Non ancora. Una bella spinta e cadresti. Più Forza e Vigore, per favore.'
        }
      },
      bridge: {
        '1': 'Quarant’anni fa, contro i pirati del fiume. Eravamo in sei, una porta, una notte lunghissima.',
        '2': 'Non abbiamo vinto colpendo più forte. Abbiamo vinto restando fermi. Ricordatelo.',
        say: 'Hai difeso questo ponte?'
      },
      trainBack: {
        '1': 'Ottimo lavoro! Ora mangia qualcosa. Gli scudi pesano.'
      },
      bye: {
        '1': 'Testa alta, là fuori!'
      }
    },
    sbMasterPyro: {
      hello: {
        '1': 'Entra pure. Attento agli appunti, e per favore non starnutire vicino al braciere.',
        '2': 'Magister Ignatius Vale. Insegno il fuoco su un ponte. C’è acqua in abbondanza, capisci.'
      },
      again: {
        '1': 'Puntuale. Eccellente. Riprendiamo da dove avevamo lasciato.'
      },
      train: {
        '1': 'Osserva. Una piccola fiamma, tenuta ferma. Le fiamme grandi sono facili. Quelle piccole richiedono abilità.'
      },
      class: {
        '1': 'Chiunque sa accendere un fuoco. Un piromante decide dove va, e dove si ferma.',
        '2': 'Tutto nasce dall’Intelligenza. Poi aiuta la Tecnica, quando il fuoco vuole una mano ferma.',
        say: 'Cosa fa davvero un piromante?'
      },
      ready: {
        strong: {
          '1': 'Il tuo controllo è eccellente. Mi resta ben poco da correggere. Scegli liberamente.'
        },
        able: {
          '1': 'Sufficiente. Più che sufficiente, a dire il vero. Puoi avere la prossima lezione.'
        },
        weak: {
          '1': 'Non ancora. La tua fiamma traballa. Una mente più acuta, per favore. Più Intelligenza.'
        }
      },
      sprocket: {
        '1': 'Un uomo brillante. Rumoroso, sbadato e brillante. Tengo un secchio vicino alla sua porta.',
        say: 'Cosa pensi del professor Sprocket?'
      },
      trainBack: {
        '1': 'Esercitati vicino all’acqua. Insisto.'
      },
      bye: {
        '1': 'Buona giornata. E tieni sempre le maniche arrotolate.'
      }
    },
    sbMasterShadow: {
      hello: {
        '1': 'Mi cercavi? Ti sono accanto dalla fontana. Mi sei passato davanti due volte.',
        '2': 'Nyx Halloway. Il miglior nascondiglio è la folla, e questo è il ponte più affollato che ci sia.'
      },
      again: {
        '1': 'Ciao di nuovo. Sono qui da un po’. Te ne sei accorto? No? Bene.'
      },
      train: {
        '1': 'Lezione uno: cammina come se fossi di casa. Nessuno guarda due volte chi è di casa.'
      },
      class: {
        '1': 'Non essere mai dove guardano. Infilarsi, un colpo rapido, e sparire di nuovo nella folla.',
        '2': 'Destrezza per piedi e mani veloci. Tecnica, perché il colpo vada a segno.',
        say: 'Cosa rende brava una Lama d’Ombra?'
      },
      ready: {
        strong: {
          '1': 'Ormai sei furtivo sul serio. Prendi quello che resta, te lo sei meritato.'
        },
        able: {
          '1': 'Passo leggero! Sei pronto per il prossimo trucco.'
        },
        weak: {
          '1': 'Non ancora. Ti sento arrivare dalla fontana. Più Destrezza.'
        }
      },
      past: {
        '1': 'Facevo il borseggiatore proprio su questo ponte. Ed ero pure bravo.',
        '2': 'Poi la sindaca mi ha beccato e mi ha dato un lavoro, non una cella. Non dirle che le sono grato.',
        say: 'Come hai imparato tutto questo?'
      },
      trainBack: {
        '1': 'Ora vai ad allenarti. Cerca di non farti beccare da me.'
      },
      bye: {
        '1': 'Ci vediamo. Be’, tu non vedrai me.'
      }
    },
    sbMasterSovereign: {
      hello: {
        '1': 'Oh! Salve, salve. Perdonami, chiacchieravo con le mie guardie. Ascoltano così bene.',
        '2': 'Percival Ashcombe. Potrei insegnare in un castello, ma a guidare si impara solo dove c’è gente.'
      },
      again: {
        '1': 'Mio caro amico! Proseguiamo? Solo se ti va, naturalmente.'
      },
      train: {
        '1': 'Bene, allora. Un buon ordine è chiaro, gentile e dato una volta sola. Così.'
      },
      class: {
        '1': 'Un capo. Le tue guardie vengono al tuo fianco e combattono con te, non solo per te.',
        '2': 'Il Carisma è tutto. La gente segue chi le sta simpatico. E chi si ricorda i nomi.',
        say: 'Cos’è un Gran Sovrano?'
      },
      ready: {
        strong: {
          '1': 'Splendido! Ora la gente ti seguirebbe ovunque. Prendi tutte le lezioni.'
        },
        able: {
          '1': 'Le tue guardie ti darebbero ascolto. Sei pronto per la prossima lezione.'
        },
        weak: {
          '1': 'Non ancora del tutto, temo. Un po’ più di Carisma, e verranno.'
        }
      },
      please: {
        '1': 'Sempre. Urlando ottieni obbedienza. Con un per favore ottieni lealtà, e la lealtà dura di più.',
        say: 'Dici davvero per favore alle tue guardie?'
      },
      trainBack: {
        '1': 'Bel lavoro. Ricordati di ringraziarli, dopo.'
      },
      bye: {
        '1': 'Abbi cura di te, e saluta tutti da parte mia.'
      }
    },
    sbMasterGeo: {
      hello: {
        '1': 'Attento al muschio, caro, ha avuto una settimana lunga. Allora, fatti un po’ guardare.',
        '2': 'Nonna Tova Deeproot. Il letto del fiume qui è pietra bellissima, fino in fondo.'
      },
      again: {
        '1': 'Già di ritorno? Siediti, ho appena fatto il tè. Tè di pietra. È soprattutto tè.'
      },
      train: {
        '1': 'Mani piatte sul terreno. Non così. Come se accarezzassi un cane assonnato.'
      },
      class: {
        '1': 'Chiediamo aiuto alla terra. Un muro quando serve, una punta quando qualcuno è maleducato.',
        '2': 'La pietra è come un orto. Forza per scavare, Intelligenza per sapere dove piantare.',
        say: 'Cosa fa un Geomante?'
      },
      ready: {
        strong: {
          '1': 'Ora la terra ti vuole bene. Impara quello che preferisci, caro.'
        },
        able: {
          '1': 'Buone radici! Sei pronto per la prossima lezione.'
        },
        weak: {
          '1': 'Non ancora, tesoro. La pietra non si smuove per te. Prima più Forza.'
        }
      },
      garden: {
        '1': 'Quarant’anni di lavoro. Ogni roccia coltivata a mano. Be’, con la magia. Soprattutto a mano.',
        '2': 'Prendi un sassolino quando esci. Sono fermaporta deliziosi.',
        say: 'Quello è un giardino di pietra?'
      },
      trainBack: {
        '1': 'Bravo. Ora vai a scavare qualcosa. Con delicatezza.'
      },
      bye: {
        '1': 'Vai pure. Copriti bene, vicino al fiume è umido.'
      }
    },
    sbMasterAether: {
      plains: { '1': 'Tu! Eri nelle pianure quel giorno! Quella chimera mi è sfuggita. Le do ancora la caccia.' },
      hello: {
        '1': 'Benvenuto, benvenuto! Sei giusto in tempo per la dimostrazione. Tappati le orecchie, per favore.',
        '2': 'Professor Quint Sprocket. Il fiume fa girare le mie ruote gratis. Dove altro potrei insegnare?'
      },
      again: {
        '1': 'Ah, il mio allievo preferito! La dimostrazione di oggi è extra rumorosa.'
      },
      train: {
        '1': 'Guarda la lavagna. Ora dimentica la lavagna e guarda la macchina.'
      },
      class: {
        '1': 'Usciamo dai guai costruendo. Una pistola, una torretta e un indicatore di calore che ti tiene a bada.',
        '2': 'Tecnica per la mira, Intelligenza per le parti ingegnose. L’ideale è averle entrambe.',
        say: 'Cosa fa davvero un Etere-Tech?'
      },
      ready: {
        strong: {
          '1': 'Meraviglioso! Potresti tenere le mie lezioni. Però non farlo, ti prego. Prendi il resto.'
        },
        able: {
          '1': 'Mano ferma! Sei pronto per la prossima macchina.'
        },
        weak: {
          '1': 'Non ancora. La tua mira sbanda. Più Tecnica, poi ne riparliamo.'
        }
      },
      eyebrows: {
        '1': 'Una dimostrazione è riuscita un po’ troppo bene. Ricresceranno. Ricrescono sempre.',
        say: 'Cos’è successo alle tue sopracciglia?'
      },
      trainBack: {
        '1': 'Splendido. Ora vai a sfogare quel calore. Fuori, possibilmente.'
      },
      bye: {
        '1': 'La lezione è finita! Attento ai gradini.'
      }
    },
    sbMasterChrono: {
      hello: {
        '1': 'Il mio vecchio allievo, il Custode delle Ore, mi ha scritto che saresti venuto. Proprio in questo minuto.',
        '2': 'Custode dell’Orologio Selwyn. Curo l’orologio del ponte. Una città così indaffarata non può fare tardi.'
      },
      again: {
        '1': 'Sette minuti dopo l’ora. Un buon momento per cominciare.'
      },
      train: {
        '1': 'Conta con me. Uno, due, e tieni. Il tempo si allunga, se lo tieni nel modo giusto.'
      },
      class: {
        '1': 'Mettiamo in ordine il tempo. Rallentare un nemico, far correre un amico, cancellare qualche errore.',
        '2': 'Intelligenza per capirlo. Tecnica per toccarlo senza rompere niente.',
        say: 'Cos’è un Cronotessitore?'
      },
      ready: {
        strong: {
          '1': 'Tempismo eccellente. Prendi il resto delle mie lezioni quando ti è comodo.'
        },
        able: {
          '1': 'Sei pronto. La prossima lezione comincia… oh, adesso.'
        },
        weak: {
          '1': 'Non ancora. Sei sempre un battito indietro. Più Intelligenza, e più Tecnica.'
        }
      },
      keeper: {
        '1': 'Gli ho fatto da maestro, anni fa. Un allievo brillante. Sempre in anticipo o in ritardo, mai puntuale.',
        say: 'Come conosci il Custode delle Ore?'
      },
      trainBack: {
        '1': 'Esercitati ogni giorno. Alla stessa ora ogni giorno, se non ti dispiace.'
      },
      bye: {
        '1': 'Vai pure. Non fare tardi.'
      }
    },
    sbMasterBlood: {
      hello: {
        '1': 'Il dottor Sangrel mi ha scritto di te. Dice che non sei svenuto. Detto da lui, è un gran complimento.',
        '2': 'Vesper Crimsonleaf. Ogni erba del mondo passa sotto questo ponte. Qui sono viziata.'
      },
      again: {
        '1': 'Bentornato. Oggi sembri pieno di vita. Me ne accorgo sempre.'
      },
      train: {
        '1': 'Inspira. Senti la tua forza? Ora spendine un po’. Con saggezza.'
      },
      class: {
        '1': 'Spendiamo la nostra forza vitale in cambio di potere, poi ce la riprendiamo dai nemici.',
        '2': 'Il Vigore è il tuo borsellino. L’Intelligenza decide quanto bene lo spendi.',
        say: 'Cos’è davvero un Alchimista del Sangue?'
      },
      ready: {
        strong: {
          '1': 'Che vitalità! Sei pronto per quasi tutto quello che so.'
        },
        able: {
          '1': 'La tua essenza scorre forte. Avanti con la prossima lezione.'
        },
        weak: {
          '1': 'Non ancora. Ti stancheresti dopo un solo incantesimo. Prima aumenta il tuo Vigore.'
        }
      },
      herbs: {
        '1': 'Soprattutto per i tonici. Un po’ di essenza, tanta menta. La menta migliora tutto.',
        '2': 'Se trovi piante rare là fuori, portamele. Mi piacerebbe tanto vederle.',
        say: 'A cosa servono tutte queste erbe?'
      },
      trainBack: {
        '1': 'Riposa dopo l’allenamento. L’essenza torna, ma le piace fare un pisolino.'
      },
      bye: {
        '1': 'Abbi cura di te. Bevi acqua. Mangia qualcosa di verde.'
      }
    },
    smalltalkSilverbridge: {
      barges: {
        '1': 'Stamattina sono arrivate tre chiatte dalla costa.',
        '2': 'Di nuovo pesce salato?',
        '3': 'Seta, per una volta. Però dopo annusati le dita.'
      },
      lesson: {
        '1': 'Com’è andata la lezione?',
        '2': 'Mi sono dato fuoco alla manica. Il maestro dice che è un progresso.'
      },
      masters: {
        '1': 'Tutti i maestri del regno insegnano in una sola via.',
        '2': 'E ognuno dice che la sua classe è la migliore.',
        '3': 'E hanno tutti ragione, ed è questo che dà fastidio.'
      },
      bridge: {
        '1': 'Dicono che il ponte sia più vecchio della città.',
        '2': 'Di sicuro scricchiola come se lo fosse.'
      },
      fish: {
        '1': 'Preso qualcosa?',
        '2': 'Uno stivale.',
        '3': 'Be’, è già mezzo paio.'
      },
      newMaster: {
        '1': 'C’è un maestro nuovo nella via a nord. Parla un sacco del tempo.',
        '2': 'Scommetto che arriva tardi a ogni lezione.'
      },
      siege: {
        '1': 'Da Oakhaven arrivano brutte notizie. Banditi sotto le mura.',
        '2': 'Allora le chiatte verranno qui. Poveretti.'
      }
    },
    sbAlchemist: {
      hello: {
        '1': 'Oh! Occhio ai barattoli. Quello morde. Be’, mordicchia.',
        '2': 'Odile Fernwhistle, alchimista. Portami delle erbe e ti imbottiglio un po’ di coraggio.'
      },
      again: {
        '1': 'Eccoti di nuovo! Mi hai portato qualcosa di verde?'
      },
      brew: {
        '1': 'Vediamo la tua borsa. Ooh, che meraviglia. Scegli quello che vuoi e metto su il bollitore.'
      },
      who: {
        '1': 'Ho dato fuoco al giardino della mamma con una margherita. Nessuno sapeva spiegarlo, così ho dovuto imparare.'
      },
      herbs: {
        '1': 'Là fuori, nelle terre selvagge, ovunque combatti. Ti basta passare sopra una pianta ed è tua.',
        '2': 'Quelle rare sono schizzinose. Le campanule lunari sbocciano nel Bosco Sussurrante; la spina d’ombra vuole i posti bui.',
        say: 'Dove trovo le erbe?'
      },
      elixirs: {
        '1': 'Ognuno ti rende più forte in combattimento per 5 minuti interi. Colpi più duri, pelle più resistente, piedi più veloci.',
        '2': 'Stanno nella tua terza fiala. Tocca la freccetta per scegliere quale bere.',
        say: 'A cosa servono gli elisir?'
      },
      brewBack: {
        '1': 'Attenzione, sono ancora caldi. Torna quando la borsa è piena!'
      },
      bye: {
        '1': 'Ciao ciao! Se vedi un fiore viola, cogline due. Uno per me.'
      }
    },
    sbGambler: {
      hello: {
        '1': 'Avvicinati, avvicinati! Dodici carte, una clessidra e una borsa che potrebbe raddoppiare!',
        '2': 'Madame Pell. Non dimentico mai un volto. Vediamo se tu non dimentichi mai una carta.'
      },
      again: {
        '1': 'Di nuovo qui per un altro giro? La sabbia ti stava aspettando.'
      },
      play: {
        '1': 'Monete sul panno, occhi sulle carte. Si comincia? Giro la clessidra!'
      },
      rules: {
        '1': 'Gira due carte. Una coppia resta scoperta. Trova tutte le coppie prima che finisca la sabbia e ti pago il doppio.',
        '2': 'Se vinci ancora, la clessidra corre più veloce. Vinci cinque volte di fila e ti darò un premio leggendario.',
        say: 'Come funziona?'
      },
      who: {
        '1': 'A nove anni sono scappata con il circo itinerante. Si è rivelato un ottimo calcolo.'
      },
      prize: {
        '1': 'Un nano, una volta. Da allora nessuno l’ha più visto sbattere le palpebre.',
        say: 'Qualcuno ha mai vinto il premio?'
      },
      playBack: {
        '1': 'Vittoria o sconfitta, è stata una bella partita. Torna quando avrai gli occhi riposati.'
      },
      bye: {
        '1': 'Su, vai! E ricordati dove metti i piedi.'
      }
    },
    sunfordGambler: {
      hello: {
        '1': 'Psst. Hai qualche cianfrusaglia nella borsa? Stivali vecchi, spade storte? Me la gioco con te.',
        '2': 'Dob Tumbler. Gioco più che altro per divertimento. E per gli stivali.'
      },
      again: {
        '1': 'Ancora tu! Hai altre di quelle belle cianfrusaglie?'
      },
      play: {
        '1': 'La quota sul tavolo. Metti giù la tua roba, il prezzo più alto prende il punto.'
      },
      rules: {
        '1': 'Ognuno mette un oggetto. Il più caro prende il punto. Due punti vincono la partita.',
        '2': 'Quello che metti è mio, che tu vinca o perda. Ma se vinci tre partite di fila, ho qualcosa di speciale.',
        say: 'Quali sono le regole?'
      },
      who: {
        '1': 'Facevo il venditore ambulante. A quanto pare la gente preferisce scommettere la sua roba che venderla.'
      },
      luck: {
        '1': 'Sempre! Ma torno a casa ogni volta con un paio di stivali nuovi.',
        say: 'Perdi mai?'
      },
      playBack: {
        '1': 'Bella partita! La tua roba starà benissimo sul mio scaffale.'
      },
      bye: {
        '1': 'Porta altre cianfrusaglie! Sono la mia passione.'
      }
    },
    sunfordCups: {
      hello: {
        1: 'Avvicinatevi! Tre bicchieri, una gemma, e il primo giro è offerto dalla casa!',
        2: 'Nell Nimblefingers. Nessuno ha ancora ingannato le mie mani. Vuoi provare?'
      },
      again: {
        1: 'Di nuovo qui? Tieni gli occhi aperti!'
      },
      play: {
        1: 'Occhi sulla gemma, amico. Non battere ciglio!'
      },
      rules: {
        1: 'Nascondo la gemma sotto un bicchiere e li mescolo. Tu indichi quello che la nasconde.',
        2: 'Ogni vittoria di fila paga di più. Tre vittorie portano un premio, cinque un tesoro. Il primo giro di ogni giorno è gratis.',
        say: 'Come funziona?'
      },
      who: {
        1: 'Sapevo mescolare prima di saper camminare. Mamma dice che spiega molte cose.'
      },
      luck: {
        1: 'A volte! Allora mugugno forte e il pubblico mi compatisce.',
        say: 'Perdi mai?'
      },
      playBack: {
        1: 'Bel giro! Torna domani, il primo è sempre gratis.'
      },
      bye: {
        1: 'A presto! Tieni gli occhi aperti là fuori.'
      }
    },
    oakGambler: {
      hello: {
        '1': 'Una faccia nuova. Siediti pure, non mordo. I miei prezzi sì, un pochino.',
        '2': 'Mi chiamano Silky Ren. Colleziono cose raffinate, una partita alla volta.'
      },
      again: {
        '1': 'Ah, che piacere rivederti. Cominciamo?'
      },
      play: {
        '1': 'La quota, prego. Poi metti giù qualcosa che ne valga la pena.'
      },
      rules: {
        '1': 'Un oggetto a testa, al massimo tre volte. Il pezzo più pregiato prende il punto. Due punti prendono la partita.',
        '2': 'I tuoi pezzi restano a me comunque vada. Vinci tre partite di fila e te ne andrai con un vero tesoro.',
        say: 'Come si gioca?'
      },
      who: {
        '1': 'Un mercante di cose rare. Le trovo, le tengo e ogni tanto ne perdo una.'
      },
      collection: {
        '1': 'La ordino per lucentezza. Le cose più lucenti vanno sullo scaffale più alto, accanto alle mie tazze da tè.',
        say: 'Cosa ci fai con tutta questa roba?'
      },
      playBack: {
        '1': 'Splendida partita. Torna pure quando la tua borsa sarà più pesante.'
      },
      bye: {
        '1': 'Occhio alla borsa, là fuori. Non tutti giocano pulito.'
      }
    },
    sbCollector: {
      hello: {
        '1': 'Chiudi la porta, c’è spiffero. Le tarme puntano ai miei arazzi.',
        '2': 'Alder Vane. Qualcuno mi chiama il Collezionista. Compro cose rare e le vendo a chi mi sta simpatico.'
      },
      open: {
        '1': 'Eccoti qua! Entra, entra. Ho spolverato qualcosa di speciale per te.'
      },
      again: {
        '1': 'Ancora tu. Vedo che quel favore non me l’hai ancora fatto.'
      },
      trade: {
        '1': 'Le vetrine sono aperte. Solo il meglio, e ricordo ogni prezzo.'
      },
      favor: {
        '1': 'Non agli sconosciuti. Ma fammi un favore e saremo amici.',
        '2': 'Dei treant nel Bosco Sussurrante custodiscono le campanule lunari che mi servono. Sconfiggine quattro e portami due campanule lunari.',
        say: 'Vendi qualcosa?'
      },
      waiting: {
        '1': 'Quattro treant, due campanule lunari. Purtroppo le campanule non si raccolgono da sole.',
        say: 'Riguardo a quel favore...'
      },
      favorDone: {
        '1': 'Oh, profumano ancora di bosco! Meraviglioso.',
        '2': 'Un patto è un patto. Le mie vetrine sono a tua disposizione, quando vuoi.',
        say: 'Ti ho portato le campanule lunari.'
      },
      who: {
        '1': 'Colleziono da quando avevo sei anni. Prima erano bottoni. Ora sono spade che ronzano.'
      },
      shopBack: {
        '1': 'Tratta bene quel pezzo. È più antico di noi due.'
      },
      bye: {
        '1': 'Chiudi la porta quando esci. Piano, i vasi tremano.'
      }
    },
    sbFence: {
      hello: {
        '1': 'Mi stai fissando. O compri qualcosa o smetti di farmi ombra.',
        '2': 'Mirela Thorne. Trovo le cose che la gente perde. Poi trovo loro un nuovo padrone.'
      },
      open: {
        '1': 'Ah, eccoti. Ho tenuto la roba buona sotto il telo, per te.'
      },
      again: {
        '1': 'Di nuovo qui? Ricorda cosa ti ho chiesto. Poi parleremo d’affari.'
      },
      trade: {
        '1': 'Armature da ogni dove. Non chiedere da dove. Ora è tutto pulito, promesso.'
      },
      favor: {
        '1': 'Buone armature. Per gli amici. E gli amici si fanno favori.',
        '2': 'Dei banditi nei Dintorni di Oakhaven continuano a rapinare le mie consegne. Sconfiggine quindici, poi chiedi al ragazzo dei ninnoli chi li manda.',
        say: 'Cosa c’è sotto il telo?'
      },
      waiting: {
        '1': 'Quindici banditi, poi due parole col ragazzo dei ninnoli. Su, vai.',
        say: 'Riguardo a quei banditi...'
      },
      favorDone: {
        '1': 'Quindi era quel chiacchierone fin dall’inizio. Ah! Ti devo un favore.',
        '2': 'Alza il telo quando vuoi. Gli amici scelgono per primi.',
        say: 'I banditi sono sconfitti, e so chi li mandava.'
      },
      who: {
        '1': 'Sono cresciuta su questi gradini del fiume. Tutto ciò che galleggia finisce da me, prima o poi.'
      },
      shopBack: {
        '1': 'Sfoggialo con stile. E se qualcuno chiede, l’hai comprato a Ironhold.'
      },
      bye: {
        '1': 'Occhio al borsellino. Non tutti qui sono onesti come me.'
      }
    },
    sbMasterWindrunner: {
      hello: {
        '1': 'Oh, ciao! Scusa, non posso fermarmi. Aspetto che giri il vento. Da un momento all’altro.',
        '2': 'Sefa Galewing. Scocco frecce e inseguo il vento. Di solito vince il vento.'
      },
      open: {
        '1': 'Eccoti qua, piedi veloci! Si parte? Certo che si parte. Andiamo, andiamo!'
      },
      again: {
        '1': 'Ciao di nuovo! Sono ancora qui. Be’, più o meno. I miei piedi continuano a scappare via.'
      },
      train: {
        '1': 'Senti il vento sulla guancia? Mira un po’ a sinistra di dove pensi. Ora lascia andare!'
      },
      favor: {
        '1': 'Solo a chi riesce a starmi dietro. Tu ci riesci? Scopriamolo.',
        '2': 'Sconfiggi otto arcieri banditi nei Dintorni di Oakhaven, poi portami due felci leste.',
        say: 'Insegni il tiro con l’arco?'
      },
      waiting: {
        '1': 'Otto arcieri banditi, due felci leste. Vai! Io resto qui. A saltellare.',
        say: 'Riguardo alla tua prova...'
      },
      favorDone: {
        '1': 'Ah! Hai tenuto il passo davvero! Nessuno tiene il passo!',
        '2': 'Bene, da oggi ti alleno io. Una regola: alle mie lezioni non ci si siede.',
        say: 'Gli arcieri sono sconfitti, ed ecco le tue felci leste.'
      },
      class: {
        '1': 'Tira, corri, tira di nuovo. Se ti prendono, è perché non ti muovevi abbastanza.',
        '2': 'Destrezza per piedi svelti e un arco svelto. Tecnica, perché ogni freccia vada a segno.',
        say: 'Cosa fa un Corrivento?'
      },
      ready: {
        strong: {
          '1': 'Ora sei veloce come il vento. Be’, quasi. Scegli la lezione che vuoi!'
        },
        able: {
          '1': 'Piedi leggeri! Puoi passare alla prossima. Vai, vai!'
        },
        weak: {
          '1': 'Non ancora. Corri come se portassi un divano. Più Destrezza, per favore.'
        }
      },
      who: {
        '1': 'Abito su nel vecchio mulino a vento vicino al fiume. La vista migliore sul vento di tutta la città.',
        '2': 'Duecento scalini fino in cima. Ottimo allenamento. Li ho contati tutti.'
      },
      trainBack: {
        '1': 'Ottimo! Ora torna a casa di corsa. Niente passeggiate. Anche correre è allenamento.'
      },
      bye: {
        '1': 'Ci vediamo! Occhio ai rami bassi. Io non ci sto mai attenta.'
      }
    },
    sbMasterFrostwarden: {
      hello: {
        '1': 'Hm. Sono tre volte che mi passi davanti. Cerchi la strada, o è curiosità?',
        '2': 'Halvard Rimeheart. Sono sceso a sud dalla neve. Qui fa caldo. Troppo caldo.'
      },
      open: {
        '1': 'Eccoti. Bene. Il ghiaccio è pronto, e anch’io.'
      },
      again: {
        '1': 'Di nuovo tu. Bene. Non parlo molto. Resta comunque.'
      },
      train: {
        '1': 'Espira piano. Vedi la nebbiolina? Ora mettila nella lama.'
      },
      favor: {
        '1': 'Sì. La insegno solo a chi tiene la testa fredda in un posto caldo.',
        '2': 'Spegni sette elementali del fuoco nelle Rupi di Cenere. Poi portami due rametti di menta gelida.',
        say: 'Quella spada è fatta di ghiaccio?'
      },
      waiting: {
        '1': 'Sette elementali del fuoco. Due rametti di menta gelida. Prenditi il tuo tempo. Non troppo.',
        say: 'Riguardo alla tua prova...'
      },
      favorDone: {
        '1': 'Hm. Neanche una bruciacchiatura. Bene.',
        '2': 'Hai tenuto la testa fredda. Era la prima lezione. Ti insegnerò il resto.',
        say: 'Gli elementali del fuoco sono spenti. Ecco la tua menta gelida.'
      },
      class: {
        '1': 'Un cavaliere del freddo. Rallentali, congelali, poi spezza il ghiaccio.',
        '2': 'Forza per la lama. Intelligenza per il gelo. Servono entrambe.',
        say: 'Cos’è un Custode del Gelo?'
      },
      ready: {
        strong: {
          '1': 'Ora hai dentro il freddo del nord. Scegli una lezione qualsiasi.'
        },
        able: {
          '1': 'Bene. Mano ferma. La prossima lezione è tua.'
        },
        weak: {
          '1': 'Non ancora. Il tuo gelo si scioglie troppo in fretta. Più Intelligenza, e più Forza.'
        }
      },
      who: {
        '1': 'Facevo la guardia a un passo di montagna, al nord. Poi ho voluto vedere un fiume che non gela.'
      },
      trainBack: {
        '1': 'Bene. Ora riposa. Il ghiaccio non ha fretta. E nemmeno tu dovresti averne.'
      },
      bye: {
        '1': 'Buon cammino. E sangue freddo.'
      }
    },
    sbMasterLightbringer: {
      hello: {
        '1': 'Mm-mm-mmm... Oh! Scusa, tesoro, stavo canticchiando. Ti ho canticchiato addosso? Mi succede.',
        '2': 'Sorella Auriel Dawnmere. Tengo accesa la piccola lampada in fondo al ponte.'
      },
      open: {
        '1': 'Ecco la mia stellina! Vieni un attimo nella luce. Te lo sei meritato.'
      },
      again: {
        '1': 'Ciao di nuovo! Sempre qui, sempre a canticchiare. Alla lampada piace la compagnia.'
      },
      train: {
        '1': 'Mani aperte, mento in su. Pensa al mattino più bello che tu abbia mai vissuto. Ecco. Lo senti?'
      },
      favor: {
        '1': 'Tutti hanno un po’ di luce dentro. Io insegno a farla uscire, quando è il momento giusto.',
        '2': 'Sconfiggi sette cultisti nelle Rupi di Cenere, poi portami tre petali solari per la mia lampada.',
        say: 'Quella lampada è magica?'
      },
      waiting: {
        '1': 'Sette cultisti, tre petali solari. Sconfiggili con gentilezza. Tutti meritano una seconda possibilità.',
        say: 'Riguardo alla tua prova...'
      },
      favorDone: {
        '1': 'Oh, guardali! La lampada brillerà d’oro per un mese.',
        '2': 'E anche tu, tesoro. Sarò felice di insegnarti.',
        say: 'I cultisti sono sconfitti. Ecco i tuoi petali solari.'
      },
      class: {
        '1': 'Portiamo l’alba. Luce per combattere, luce per guarire, luce dietro cui nascondersi.',
        '2': 'L’Intelligenza rende forte la luce. Il Carisma la rende calda. Ti serviranno entrambi.',
        say: 'Cosa fa un Portatore di Luce?'
      },
      ready: {
        strong: {
          '1': 'Risplendi come un’alba, tesoro. Scegli la lezione che vuoi.'
        },
        able: {
          '1': 'Che bel bagliore! Puoi passare alla prossima.'
        },
        weak: {
          '1': 'Non ancora, tesoro. La tua luce è un po’ fioca. Più Carisma, e brillerai.'
        }
      },
      who: {
        '1': 'Una volta cantavo in un grande tempio. Ma qui la mia lampada guida le barche a casa. È meglio così.'
      },
      trainBack: {
        '1': 'Splendido. Ora vai a illuminare la giornata di qualcuno. Ordini della Sorella.'
      },
      bye: {
        '1': 'Vai pure, tesoro. E sorridi agli angoli bui. Lo detestano.'
      }
    },
    sbMasterBeastcaller: {
      'sold': { '1': "Tu. Per colpa tua ho passato una settimana sul carro del Sindacato.", '2': "Vuoi le mie lezioni? Prima guadagnatele. Non mi fido di te." },
      hello: {
        '1': 'Occhio ai piedi. Quella è Bramble. Lei era qui prima.',
        '2': 'Rowan Thistlefoot. Mi piacciono gli animali. Sulla gente, ci sto ancora pensando.'
      },
      open: {
        '1': 'Ah, sei tu. Bramble ti aspettava. Anch’io. Un po’.'
      },
      again: {
        '1': 'Di nuovo tu. A Bramble piaci. Io ci sto ancora pensando.'
      },
      train: {
        '1': 'Abbassati. Più piano. Tendi la mano e lascia che vengano loro da te. Bene.'
      },
      favor: {
        '1': 'Parlare? Io ascolto. È il trucco che quasi nessuno impara.',
        '2': 'I ragni giganti coprono di ragnatele i sentieri degli animali nel Bosco Sussurrante. Sconfiggine otto.',
        '3': 'Poi portami due campanule lunari per la mia tana. Bramble dorme meglio vicino a loro.',
        say: 'Sai parlare con gli animali?'
      },
      waiting: {
        '1': 'Otto ragni, due campanule lunari. Gli animali aspettano. E anche Bramble.',
        say: 'Riguardo alla tua prova...'
      },
      favorDone: {
        '1': 'Hm. Stamattina i cervi sono scesi al fiume. Ho pensato che fosse merito tuo.',
        '2': 'Va bene. Ti insegnerò. Non fare storie. Bramble, smettila di scodinzolare.',
        say: 'I sentieri sono liberi, ed ecco le tue campanule lunari.'
      },
      class: {
        '1': 'Chiami la natura, e la natura arriva. Lupi, un falco, un orso. Amici, non animali da compagnia.',
        '2': 'Carisma, perché vogliano venire. Vigore, per riuscire a star loro dietro.',
        say: 'Cos’è un Signore delle Bestie?'
      },
      ready: {
        strong: {
          '1': 'Ormai tutto il branco si fida di te. Prendi quello che vuoi.'
        },
        able: {
          '1': 'Piaci ai lupi. Puoi passare alla prossima.'
        },
        weak: {
          '1': 'Non ancora. Non si fidano di te. Più Carisma, e molta più pazienza.'
        }
      },
      who: {
        '1': 'Ho trovato Bramble in una trappola, anni fa. Tre zampe, tutto carattere. Da allora siamo una coppia.',
        '2': 'Dormo nel fienile della stalla. I cavalli russano meno della gente.'
      },
      trainBack: {
        '1': 'Bene. Vai, allora. E saluta i corvi. Loro si ricordano.'
      },
      bye: {
        '1': 'Vai pure. Bramble ti saluta.'
      }
    },
    sbMasterElementalist: {
      hello: {
        '1': 'Ciao! Un attimo, sto facendo giocoleria. Fuoco, gelo, scintilla, pietra e... presi! Ciao!',
        '2': 'Magistra Iris Fourwinds. Insegno tutti e quattro gli elementi. Mescolarli è la parte divertente.'
      },
      again: {
        '1': 'Di nuovo qui! Bene, mi serviva un pubblico. Guarda qui. Ta-dà!'
      },
      train: {
        '1': 'Scegli due sfere. Due qualsiasi. Ora falle scontrare. Piano! Visto? Una reazione!'
      },
      class: {
        '1': 'Mescoliamo! Gelo e poi fuoco, si scioglie. Fuoco e poi fulmine, bum. Ogni coppia fa qualcosa.',
        '2': 'Intelligenza per ogni incantesimo. Tecnica, perché quelli belli vogliono mani veloci.',
        say: 'Cosa fa un Elementalista?'
      },
      ready: {
        strong: {
          '1': 'Ormai mescoli alla perfezione! Prendi una lezione qualsiasi. Anzi, due!'
        },
        able: {
          '1': 'Ooh, bella scintilla! Puoi passare alla prossima.'
        },
        weak: {
          '1': 'Non ancora! I tuoi elementi continuano a spegnersi. Più Intelligenza, per favore.'
        }
      },
      sleeve: {
        '1': 'Oh! È vero. Aspetta... Ecco.',
        '2': 'Fuoco, poi gelo. Era una lezione, in realtà. Prego!',
        say: 'Ehm, la tua manica sta andando a fuoco.'
      },
      trainBack: {
        '1': 'Fantastico! Ora esercitati fuori, per favore. Le tende sono nuove.'
      },
      bye: {
        '1': 'Ciao! Se senti odore di fumo, probabilmente sono io. Niente paura!'
      }
    },
    sbMasterSoulwarden: {
      hello: {
        '1': 'Shh, va tutto bene, sono amichevoli. Oh, non tu. Parlavo con i fuochi fatui.',
        '2': 'Custode Odalys Lanternlight. Aiuto gli spiriti smarriti a ritrovare la strada di casa.'
      },
      again: {
        '1': 'Ciao di nuovo. I fuochi fatui si ricordano di te. Quello là ti sta salutando.'
      },
      train: {
        '1': 'Tieni la lanterna bassa e parla piano. Le cose smarrite vanno verso una voce gentile.'
      },
      class: {
        '1': 'Quando un nemico è sconfitto, il suo spirito si smarrisce un po’. Noi lo aiutiamo, e lui aiuta noi.',
        '2': 'Intelligenza per guidare la luce. Carisma, perché gli spiriti vogliano restare un po’.',
        say: 'Cosa fa un Custode delle Anime?'
      },
      ready: {
        strong: {
          '1': 'Ora anche gli spiriti più timidi vengono da te. Scegli una lezione qualsiasi.'
        },
        able: {
          '1': 'I fuochi fatui si fidano di te. Puoi passare alla prossima lezione.'
        },
        weak: {
          '1': 'Non ancora. Sono ancora timidi con te. Più Intelligenza, e un po’ di Carisma.'
        }
      },
      wisps: {
        '1': 'Più o meno! Sono spiriti che si sono allontanati. Questo è Fidget. Gli piace il lato caldo.',
        '2': 'Nessuno spirito è mai cattivo, sai. Solo smarrito. Tornano a casa quando sono pronti.',
        say: 'Le lucine nella tua lanterna sono vive?'
      },
      trainBack: {
        '1': 'Ben fatto. Ora lasciali andare con dolcezza. Hanno avuto una lunga giornata.'
      },
      bye: {
        '1': 'Abbi cura di te. E se vedi una piccola luce smarrita, salutala.'
      }
    },
    sbMasterIronmonk: {
      hello: {
        '1': 'Siediti. Respira. No, respiri come se fossi in ritardo per qualcosa. Di nuovo.',
        '2': 'Maestro Oru Stillwater. Insegno la mano aperta. Pugni di ferro, cuore calmo.'
      },
      again: {
        '1': 'Ah. Ritorni. Come il fiume. Ogni giorno.'
      },
      train: {
        '1': 'Piedi come radici, mani come pioggia. Colpisci. Ancora. È il centesimo che conta.'
      },
      class: {
        '1': 'Nessuna lama. Mani, piedi, respiro. Ogni colpo prepara il successivo, fino a quello grande.',
        '2': 'Destrezza per mani rapide. Vigore per mantenere la calma mentre gli altri restano senza fiato.',
        say: 'Cos’è un Monaco di Ferro?'
      },
      ready: {
        strong: {
          '1': 'Chi impara diventa chi insegna. Non dirlo a nessuno. Scegli una lezione qualsiasi.'
        },
        able: {
          '1': 'Bene. La tazza si sta riempiendo. Prendi la prossima lezione.'
        },
        weak: {
          '1': 'Non ancora. Un albero dalle radici corte cade col vento. Più Vigore.'
        }
      },
      noodles: {
        '1': 'Sì. Il brodo ha sobbollito per due giorni. Per favore, non respirarci sopra.',
        '2': 'Una buona ciotola insegna la pazienza. Una grande ciotola insegna tutto il resto.',
        say: 'Quella è una ciotola di noodles?'
      },
      trainBack: {
        '1': 'Bene. Ora mangia qualcosa di caldo. La forza viene dalla ciotola.'
      },
      bye: {
        '1': 'Buon cammino. Passo leggero. Calcio forte.'
      }
    },
    sbMasterBard: {
      hello: {
        '1': 'Avanti, avanti, lascia il freddo là fuori, qui dentro ci son canti e cuori! Oh no, ho fatto rima. Mi capita.',
        '2': 'Lark Merriweather. Suono accanto al fuoco e insegno il liuto a chiunque mi ascolti.'
      },
      again: {
        '1': 'Il mio pubblico preferito! Prendi uno sgabello. Attenzione alla gatta, è lei la critica.'
      },
      train: {
        '1': 'Strimpella con me. Uno, due, e tre... Non guardarti le dita. Sentilo!'
      },
      class: {
        '1': 'Canzoni che rendono più coraggiosa la tua parte, melodie che fanno addormentare l’altra.',
        '2': 'Carisma per conquistare il pubblico. Tecnica, perché le dita tengano il passo del cuore.',
        say: 'Cosa fa un Bardo?'
      },
      ready: {
        strong: {
          '1': 'Ormai riempiresti qualsiasi taverna! Prendi tutte le canzoni che ho.'
        },
        able: {
          '1': 'Che bella melodia! Puoi passare alla prossima strofa.'
        },
        weak: {
          '1': 'Non ancora. Il pubblico sbadiglia ancora. Più Carisma, mi raccomando.'
        }
      },
      story: {
        '1': 'Una volta, un cavaliere attraversò proprio questo ponte con nient’altro che una spada e una canzone...',
        '2': 'Aspetta, è meglio con la musica. La-la-là, il cavaliere andò... Dov’ero rimasto?',
        '3': 'Oh, lascia perdere. Bella canzone, però, vero?',
        say: 'Mi racconti una storia?'
      },
      trainBack: {
        '1': 'Bis! Esercitati ogni giorno. Anche quando suona malissimo. Soprattutto allora.'
      },
      bye: {
        '1': 'Arrivederci, e buon viaggio con coraggio! Ops. Un’altra rima. Ciao!'
      }
    }
  },
  invasion: {
    pylonsDown: 'L\'ultimo pilone cade e il suo tesoro si riversa fuori!',
    reborn: {
      tusker: 'Tusker rinato',
      emberLord: 'Il Signore delle Braci infernale',
      frostJarl: 'Lo Jarl del Gelo rinato',
      voidDragon: 'Il Drago del Vuoto rinato'
    }
  },
  enemy: {
    sphinx: "La Sfinge",
    leviathan: "Il Leviatano",
    hydra: "L'Idra",
    elderDragon: "Il Drago Antico",
    trainingDummy: 'Manichino da allenamento',
    goblin: 'Goblin',
    goblinOverseer: 'Sorvegliante goblin',
    gnomeOverseer: 'Sorvegliante goblin',
    goblinSlinger: 'Goblin fromboliere',
    goblinShaman: "Sciamano goblin",
    grassShaman: "Sciamano goblin",
    bombGoblin: "Goblin bomba",
    shieldBrute: "Bruto scudato",
    boreMole: "Talpa trivella",
    cragMole: "Talpa delle rocce",
    strayRat: "Ratto randagio",
    denBear: "Mamma orsa",
    bearCub: "Cucciolo d'orso",
    mimic: "Mimic",
    bandit: 'Bandito',
    banditArcher: 'Arciere bandito',
    banditRaider: 'Bandito predone',
    wolf: 'Lupo',
    wolfSire: 'Lupo',
    wolfPup: "Cucciolo di lupo",
    banditChief: 'Capo dei banditi',
    gnome: 'Gnomo',
    shamanGnome: 'Gnomo',
    goblinKing: 'Il Re Goblin',
    treant: 'Treant',
    spider: 'Ragno gigante',
    broodSpider: 'Ragnetto di covata',
    outlawCaptain: 'Capitano fuorilegge',
    elderTreant: 'Treant antico',
    groveShaman: 'Sciamano del boschetto',
    warlord: 'Signore della guerra Krag',
    fireElemental: 'Elementale del fuoco',
    ironGolem: 'Golem di ferro',
    cultist: 'Cultista',
    emberLord: 'Il Signore delle Braci',
    ironColossus: 'Il Colosso di Ferro',
    frostGiant: 'Gigante del gelo',
    naga: 'Naga',
    skeleton: 'Scheletro',
    necromancer: 'Negromante',
    chimera: "La Chimera",
    chimeraTail: "Coda di serpente",
    centaurWarchief: "Il Capo guerriero centauro",
    cyclops: "Il Ciclope",
    frostJarl: 'Lo Jarl del Gelo',
    nagaOracle: 'L’Oracolo Annegato',
    voidStalker: 'Predatore del Vuoto',
    wyvern: 'Viverna',
    highDemon: 'Alto demone',
    voidWarden: 'Il Guardiano del Vuoto',
    voidDragon: 'Il Drago del Vuoto',
    doomKnight: 'Cavaliere della rovina',
    imp: 'Diavoletto',
    archDemon: 'L’Arcidemone',
    voidling: 'Progenie del Vuoto',
    voidLord: 'Il Signore del Vuoto',
    demonPylon: 'Pilone demoniaco',
    orderGuard: 'Inquisitore dell’Ordine',
    syndicateBlade: 'Lama del Sindacato',
    goblinWarchief: 'Capoguerra goblin',
    thornfather: 'Padre delle Spine',
    broodMother: 'Madre della Covata',
    broodling: 'Ragnetto',
    banditBaron: 'Barone dei banditi',
    cinderGolem: 'Golem di brace',
    frostHowler: 'Ululatore del gelo',
    tideSerpent: 'Serpente delle maree',
    riftKnight: 'Cavaliere della Faglia',
    wyvernMatriarch: 'Matriarca viverna',
    tusker: 'Tusker, il Cinghiale da guerra',
    tuskerCameo: 'Tusker',
    goblinTyrant: 'Tiranno goblin',
    voidDrake: 'Draco del Vuoto',
    pitLord: 'Signore dell’Abisso',
    frostThane: 'Thane del Gelo',
    hellhound: 'Segugio infernale',
    frostHellhound: 'Segugio infernale del gelo',
    gargoyle: 'Gargoyle',
    harpy: 'Arpia',
    corruptedTreant: 'Ent corrotto',
    centaurRaider: 'Centauro predone',
    cyclopsBrute: 'Bruto ciclope',
    demonMiner: 'Minatore demoniaco',
    sphinxAcolyte: 'Accolito della sfinge',
    seaDemon: 'Demone marino',
    drakeHatchling: 'Cucciolo di drago',
    hydraSpawn: 'Progenie dell\'idra'
  },
  results: {
    'bossesMore': "Altri {n} sui sentieri laterali",
    retryBoss: "Riprova il boss",
    trainer: 'Dal maestro',
    spend: 'Spendi i punti ({n})',
    careful: 'Vittoria prudente ×{mult}',
    victory: 'Vittoria!',
    defeat: 'Sconfitta',
    retreat: 'Ritirata',
    details: "Dettagli",
    next: 'Prossima tappa: {place}',
    nextTown: 'Prossima tappa: {place}, dove ti aspettano maestri e negozi',
    waves: 'Ondate superate: {n}',
    levelUp: 'Livello {n}!',
    points: '+{n} punti attributo',
    xp: 'Esperienza',
    gold: 'Oro',
    lost: 'Perso',
    kills: 'Nemici sconfitti',
    chests: 'Forzieri',
    bosses: 'Boss',
    mastery: 'Padronanza della zona',
    masteryPct: '{n}%',
    newBest: 'Nuovo record!',
    time: 'Tempo',
    unlocked: 'Nuovo sulla mappa: {places}',
    equipped: 'Equipaggiato',
    better: 'Meglio di ciò che indossi',
    inspect: 'Ispeziona',
    retry: 'Riprova',
    tip: 'Esperienza e bottino restano tuoi. Spendi i tuoi punti, visita un maestro e torna con più forza.'
  },
  pause: {
    title: 'In pausa',
    resume: 'Riprendi',
    controls: 'Comandi',
    retreat: 'Ritirati sulla mappa',
    retreatNote: 'Tieni tutto ciò che hai guadagnato finora, ma la zona non risulta ripulita.'
  },
  ending: {
    more: 'L’Arcidemone è caduto, ma il regno non è ancora salvo. Resta una grande minaccia per il mondo, e attende dentro lo Squarcio del Vuoto.',
    order: {
      title: 'La Pace di Ferro',
      text: 'Gli stendardi dell’Ordine di Ferro sventolano sulla Fortezza del Terrore. Le strade sono sicure, le leggi sono tante, e il tuo nome è inciso sopra la porta.'
    },
    syndicate: {
      title: 'Il Patto di Cenere',
      text: 'Il Sindacato governa dalle ombre della fortezza. Nel regno non c’è più niente di proibito. È soltanto costoso.'
    },
    circle: {
      title: 'L’Era dell’Etere',
      text: 'Il Circolo illumina la fortezza con fuoco del Vuoto catturato. Dalle sue porte escono meraviglie a fiumi, e nessuno chiede quanto costano.'
    },
    free: {
      title: 'Nessun re',
      text: 'Il trono giace in pezzi e la fortezza è vuota. Per la prima volta da un’era, il regno appartiene alla gente che ci vive.'
    },
    unbound: {
      title: 'Indomabile',
      text: 'Hai preso il trono. Ordine, Sindacato e Circolo marciano insieme contro di te. Che vengano.'
    },
    note: {
      goblinPact: 'I mercanti goblin contrattano ancora nella piazza di Sunford.',
      goblinSlain: 'Le Grotte sono vuote, e le carovane arrivano in orario.',
      goblinRansom: 'Il Re Goblin è di nuovo ricco, e di nuovo razzia.',
      oakhavenSaved: 'Le mura di Oakhaven ora sono più alte, e i suoi mercati più pieni.',
      oakhavenFallen: 'Le erbacce crescono per le vie di Oakhaven. Il mercato nero prospera.',
      coreOrder: 'Le miniere di Ironhold sono tranquille, e i nani scavano di nuovo.',
      coreCircle: 'Le fucine di Ironhold brillano di blu, e le sue armi da fuoco sono le migliori del regno.',
      coreSold: 'Da qualche parte il nucleo ronza ancora. I golem camminano ancora.',
      oracleFreed: 'Nei giorni di calma, i pescatori vedono l’oracolo al largo sull’acqua.',
      oracleSlain: 'Il Tempio Sommerso tace. Nessuno sa più che cosa viene dopo.',
      dragonPact: 'Un drago fa il nido sul tetto della fortezza, e risponde a un solo nome.',
      dragonSlain: 'Un teschio di drago è appeso nella grande sala dell’Ordine.'
    }
  },
  options: {
    saves: {
      save: 'Salva',
      load: 'Carica',
      newGame: 'Nuova partita',
      newGameWarn: 'La partita attuale viene sostituita da una nuova. Salvala prima in uno slot se vuoi tenerla.',
      confirm: 'Sicuro? Tocca di nuovo',
      slot: 'Slot {n}',
      empty: 'Vuoto',
      level: 'Livello {n}',
      levelAt: '{level} · {place}',
      overwriteAsk: 'Sovrascrivi',
      saved: 'Salvato!',
      loadWarn: 'Caricare sostituisce la partita attuale. Salvala prima in uno slot se vuoi tenerla.',
      saveHint: 'La partita si salva da sola mentre giochi. Salva qui una copia per tornarci più tardi, per esempio per provare una build diversa.',
      loadHint: 'Carica una copia salvata. Il gioco riparte da lì.'
    },
    gameplay: 'Gioco',
    title: 'Opzioni',
    general: 'Generale',
    audio: 'Audio',
    language: 'Lingua',
    difficulty: 'Difficoltà',
    soundEffects: 'Effetti sonori',
    music: 'Musica',
    mute: 'Disattiva audio',
    musicTrack: 'Traccia musicale',
    musicTracks: {
      cozy: 'Calma',
      trance: 'Avventura'
    },
    haptics: 'Vibrazione',
    on: 'Attivo',
    off: 'Disattivo',
    close: 'Chiudi',
    keyboard: {
      auto: 'Rileva layout tastiera',
      layout: 'Layout tastiera',
      detected: 'Rilevato: {layout}',
      bindings: 'Assegnazione tasti',
      press: 'Premi un tasto… (Esc per annullare)',
      reset: 'Ripristina tasti'
    },
    actions: {
      up: 'Muovi su',
      down: 'Muovi giù',
      left: 'Muovi a sinistra',
      right: 'Muovi a destra',
      skill1: 'Abilità 1',
      skill2: 'Abilità 2',
      skill3: 'Abilità 3',
      skill4: 'Abilità 4',
      skill5: 'Abilità 5',
      skill6: 'Abilità 6',
      potion: 'Bevi pozione',
      manaPotion: 'Bevi pozione di mana',
      leave: 'Lascia una zona vinta',
      interact: 'Parla',
      target: 'Bersaglio successivo',
      map: 'Mappa del mondo',
      character: 'Eroe',
      inventory: 'Borsa',
      skills: 'Abilità',
      roll: 'Rotolata',
      elixir: 'Bevi elisir',
      elixirNext: 'Elisir successivo',
      skill7: 'Abilità 7',
      skill8: 'Abilità 8'
    },
    difficulties: {
      easy: 'Facile',
      medium: 'Media',
      hard: 'Difficile'
    },
    difficultyCoins: 'Monete {pct}',
    difficultyHints: {
      easy: 'I nemici colpiscono più piano e cadono prima.',
      medium: 'La sfida come è stata pensata.',
      hard: 'Nemici più resistenti che colpiscono più forte.'
    }
  },
  adsBlocked: {
    title: 'Impossibile mostrare l’annuncio',
    body: 'Abbiamo provato a mostrarti un video, ma qualcosa nel tuo browser blocca gli annunci.',
    allowPrefix: 'Consenti gli annunci su',
    allowSuffix: '(o metti in pausa il blocco annunci per questo gioco) e riprova.',
    gotIt: 'Capito'
  },
  forcedDark: {
    title: 'Disattiva la modalità scura per questo gioco',
    body: 'Il tuo browser o un’estensione sta ricolorando questa pagina. Il gioco ha i suoi colori e non funziona con le modalità scure forzate.',
    waiting: 'Il gioco riprende da solo appena la disattivi.',
    continueAnyway: 'Continua a mio rischio',
    hint: {
      darkReader: 'Dark Reader: clicca sulla sua icona e disattivalo per questo sito.',
      extension: 'Apri la tua estensione per la modalità scura e disattivala per questo sito.',
      chromiumFlag: 'Apri {flagUrl} e imposta «Auto Dark Mode for Web Contents» su Default, oppure disattiva «tema scuro per i siti» nelle impostazioni del tema del browser.',
      samsung: 'Samsung Internet: apri il menu e disattiva la modalità scura, oppure attiva Labs → «Use website dark theme».',
      forcedColors: 'Windows: disattiva i temi a contrasto in Impostazioni → Accessibilità → Temi a contrasto.',
      firefoxColors: 'Firefox: Impostazioni → Colori → imposta «Ignora i colori specificati dalla pagina» su Mai.'
    }
  },
  privacy: {
    policy: 'Informativa sulla privacy',
    settings: 'Impostazioni sulla privacy'
  },
  samsungFix: {
    title: 'Breve test dei colori',
    body: 'Alcuni telefoni cambiano i colori delle pagine web. Confronta i due quadrati qui sotto.',
    question: 'I due quadrati sembrano uguali?',
    refSquare: 'Quadrato di riferimento',
    pageSquare: 'Quadrato della pagina',
    yes: 'Sì, sono uguali',
    no: 'No, sembrano diversi',
    option: 'Correggi i colori (modalità scura Samsung)',
    optionHint: 'Attivalo se i menu appaiono scuri o il testo è difficile da leggere.',
    recheck: 'Ripeti il test dei colori'
  },
  saveStatus: {
    restoredTitle: 'Salvataggio cloud ripristinato',
    restoredBody: '+{n} oro bonus per il recupero',
    tap: 'tocca',
    pausedTitle: 'Sincronizzazione in pausa',
    pausedBody: 'Stai giocando offline. I progressi sono salvati qui.',
    retry: 'Riprova',
    dismiss: 'ignora'
  },
  loading: {
    tooLong: 'Il caricamento è troppo lento? Disattiva il blocco annunci e ricarica.'
  },
  license: {
    denied: 'Accesso negato: acquista una licenza.'
  },
  leaderboard: {
    title: 'Classifica',
    rank: '#',
    player: 'Giocatore',
    score: 'Esperienza',
    flair: 'Livello',
    empty: 'Ancora nessuno in classifica. Sii il primo!',
    failed: 'Classifica non raggiungibile.',
    loading: 'Caricamento…',
    you: 'Tu',
    yourRank: 'Sei #{n} su {total}',
    of: 'su {n} giocatori',
    tabGlobal: 'Globale'
  },
  iap: {
    title: 'Versione completa',
    body: 'Hai sconfitto il Re dei Goblin e finito la demo gratuita. Sblocca la versione completa una sola volta per proseguire: nuove terre, boss e missioni. Un solo acquisto, nessun abbonamento.',
    unlock: 'Sblocca la versione completa a {price}',
    unlockNoPrice: 'Sblocca la versione completa',
    noAds: 'La versione completa rimuove anche tutta la pubblicità.',
    ignore: 'Torna alla demo con pubblicità',
    ignoreHint: 'Per i test: ignora lo sblocco finché non acquisti o ripristini di nuovo.',
    ignoreAsk: 'Tornare alla demo con pubblicità? Puoi sbloccare di nuovo in qualsiasi momento.',
    restore: 'Ripristina acquisti',
    notNow: 'Non ora',
    pending: "In attesa di approvazione. La versione completa si sblocca appena l'acquisto viene approvato.",
    failed: "L'acquisto non è andato a buon fine. Riprova.",
    restoreNone: 'Nessun acquisto precedente trovato per questo account Apple.',
    thanks: 'Grazie! La versione completa è sbloccata.',
    locked: 'Parte della versione completa',
    working: "Connessione all'App Store..."
  },
  wind: {
    title: 'Secondo fiato',
    text: 'Sei a terra. Ti rialzi con il {n}% della salute e finisci il combattimento?',
    once: 'Una volta per visita.',
    free: 'Gratis',
    watch: 'Guarda un video',
    take: 'Rialzati',
    decline: 'No, grazie',
    healthPotion: "Pozione di cura",
    manaPotion: "Pozione di mana"
  },
  purse: {
    offer: 'Triplica il borsellino: +{n}'
  },
  shelf: {
    title: 'Merci rare',
    restock: 'Nuove merci',
    tomorrow: 'Nuove merci domani'
  },
  rested: {
    hud: '2× XP',
    banner: 'Bentornato! Sei riposato: {time} di XP doppi nei prossimi combattimenti.',
    banner__f: 'Bentornata! Sei riposata: {time} di XP doppi nei prossimi combattimenti.',
    hm: '{h} h {m} min',
    m: '{m} min',
    h: '{h} h'
  },
  preset: {
    title: 'Build',
    name: 'Build {n}',
    rename: 'Nome della build {n}',
    save: 'Salva',
    load: 'Usa',
    saved: '{name} salvata.',
    loaded: '{name} è attiva.',
    skipped: 'Lasciato fuori: {list}'
  },
  respec: {
    title: 'Dimentica il tuo addestramento',
    note: 'Riprendi tutti i {n} punti attributo che hai speso e spendili di nuovo.',
    none: 'Non hai ancora punti da riprendere.',
    free: 'Dimentica (gratis)',
    buy: 'Dimentica ({n} oro)',
    confirm: 'Sicuro? Tocca ancora',
    bench: 'Queste abilità tornano sullo scaffale: {list}',
    done: 'Ecco. I tuoi punti sono di nuovo tuoi da spendere.'
  },
  contract: {
    title: 'Bacheca dei contratti',
    lead: 'Ogni fazione pubblica un lavoro al giorno. Contano mentre giochi; consegnali in qualsiasi città.',
    slay: 'Sconfiggi: {enemy} — {place}',
    clear: 'Vinci una visita a {place}',
    chests: 'Apri forzieri ovunque',
    rep: '+1 reputazione',
    handIn: 'Consegna',
    handed: 'Fatto per oggi',
    thanks: '{name} ti ringrazia.'
  },
  rep: {
    title: 'Reputazione',
    meter: '{name}: reputazione {n}',
    giftAt: 'Regalo a +{n}',
    giftClaim: 'Ritira regalo',
    giftTaken: 'Regalo ritirato',
    giftGot: 'Un regalo per te: 300 oro e {item}.',
    giftGold: 'Un regalo per te: 300 oro.',
    blessAt: 'Benedizione a +{n}',
    bless: {
      order: 'Benedetto: +5% salute',
      syndicate: 'Benedetto: +10% oro dalle uccisioni',
      circle: 'Benedetto: +10% rigenerazione mana',
      order__f: 'Benedetta: +5% salute',
      syndicate__f: 'Benedetta: +10% oro dalle uccisioni',
      circle__f: 'Benedetta: +10% rigenerazione mana'
    }
  },
  ladder: {
    tab: 'Colosseo',
    wave: 'Ondata',
    week: 'Questa settimana: {mod}',
    weekBest: 'Migliore della settimana: ondata {n}',
    yourBest: 'Il tuo migliore questa settimana: ondata {n}',
    none: 'Nessuna scalata questa settimana.',
    mod: {
      fire: 'Tutto fuoco',
      nopotions: 'Niente pozioni',
      glass: 'Vetro',
      swarm: 'Sciame',
      elites: 'Parata d’élite',
      haste: 'Fretta'
    },
    modDesc: {
      fire: 'ogni colpo nemico è di fuoco',
      nopotions: 'niente pozioni',
      glass: 'tutti colpiscono il 50% più forte',
      swarm: 'più nemici, con meno salute ciascuno',
      elites: 'un campione in ogni ondata',
      haste: 'i nemici si muovono e colpiscono più in fretta'
    }
  },
  forge: {
    upgrade: 'Migliora ({n} oro)',
    next: 'Prossimo +{level}: +{pct}% di statistiche',
    town: 'Il fabbro di qualsiasi città può migliorarlo.'
  },
  ore: {
    'demonglass': { 'name': "Vetro demoniaco" },
    'ichor': { 'name': "Icore mitico" },
    iron: {
      name: 'Minerale di ferro'
    },
    silver: {
      name: 'Minerale d\'argento'
    },
    gold: {
      name: 'Minerale d\'oro'
    },
    mithril: {
      name: 'Minerale di mithril'
    },
    adamant: {
      name: 'Minerale di adamantite'
    },
    aetherite: {
      name: 'Minerale di eterite'
    }
  },
  plant: {
    sunpetal: {
      name: 'Petalo solare',
      desc: 'Un fiore giallo brillante. I guaritori non ne fanno a meno.'
    },
    glowcap: {
      name: 'Cappellume',
      desc: 'Un fungo che brilla al buio. Fa bene alla mente.'
    },
    swiftfern: {
      name: 'Felce lesta',
      desc: 'Una felce leggera. Strofinala sugli stivali e corri.'
    },
    ironmoss: {
      name: 'Muschio di ferro',
      desc: 'Muschio robusto delle pietre. Rende la pelle dura.'
    },
    emberbloom: {
      name: 'Fior di brace',
      desc: 'Un fiore che sembra caldo nella mano.'
    },
    frostmint: {
      name: 'Menta gelida',
      desc: 'Foglie fredde e fresche. Ti schiariscono le idee.'
    },
    moonbell: {
      name: 'Campanula lunare',
      desc: 'Un raro fiore pallido che aguzza la vista.'
    },
    shadowthorn: {
      name: 'Spina d’ombra',
      desc: 'Una rara spina scura. Forte, e un po’ malvagia.'
    }
  },
  journal: {
    errands: 'Commissioni',
    empty: 'Il tuo diario è ancora vuoto. La gente in città ti chiederà aiuto.',
    from: 'Per {npc}',
    ready: 'Fatto! Torna da {npc}.',
    taken: 'Nuova commissione: {title}',
    done: 'Commissione completata: {title}',
    step: {
      slay: 'Sconfiggi {n} × {enemy}',
      slayAt: 'Sconfiggi {n} × {enemy} in {place}',
      slayAnyAt: 'Sconfiggi {n} nemici in {place}',
      clear: 'Libera {place}',
      visit: 'Vai a {place}',
      gather: 'Raccogli {n} × {plant}',
      bring: 'Porta {item}',
      pieces: 'Trova {n} pezzi della mappa del tesoro',
      dig: 'Scava in cerca del tesoro in {place}',
      talk: 'Parla con {npc}'
    }
  },
  board: {
    title: 'Bacheca di {town}',
    read: 'Leggi',
    lead: 'I compiti di oggi. Consegnali qui quando li hai finiti.',
    kind: {
      slay: 'Caccia',
      gather: 'Erbe',
      escort: 'Carovana'
    },
    slay: 'Sconfiggi {n} × {enemy} in {place}',
    hunt: "Dai la caccia a {n} × {enemy} ovunque: grande ricompensa",
    gather: 'Porta {n} × {plant}',
    escort: 'Proteggi la carovana sulla strada per Oakhaven',
    xp: '+{n} XP',
    setOut: 'Parti',
    thanks: 'Fatto! La città ti ringrazia.'
  },
  escort: {
    start: 'Proteggi la carovana fino alla fine della strada!',
    waiting: 'La carovana ti aspetta.',
    arrived: 'La carovana ce l’ha fatta!',
    lost: 'La carovana è perduta…'
  },
  elixir: {
    might: {
      name: 'Elisir di potenza',
      desc: '+{n}% di danno per 5 minuti'
    },
    iron: {
      name: 'Filtro pelle di ferro',
      desc: '+{n}% di armatura per 5 minuti'
    },
    swift: {
      name: 'Tonico della rapidità',
      desc: '+{n}% di velocità e velocità d’attacco per 5 minuti'
    },
    mind: {
      name: 'Infuso di mente lucida',
      desc: 'Le abilità si ricaricano il {n}% più in fretta per 5 minuti'
    },
    vigor: {
      name: 'Elisir di vigore',
      desc: 'Cura il {n}% della tua salute ogni secondo per 5 minuti'
    },
    shadow: {
      name: 'Filtro assetato',
      desc: 'I tuoi colpi ti curano del {n}% dei loro danni per 5 minuti'
    }
  },
  alchemy: {
    talk: 'Dentro le erbe, fuori gli elisir. Quale prepariamo?',
    lead: 'Ogni elisir agisce per 5 minuti in combattimento. Bevilo dalla tua terza fiala. Puoi portarne {n} di ciascuno.',
    brew: 'Prepara · {n}',
    carry: 'Porta questo',
    carried: 'Nella tua fiala',
    count: '{n} / {max}',
    herb: '{plant}: {have} su {n}',
    done: 'Pronto!',
    why: {
      full: 'Ne porti già il massimo.',
      herbs: 'Erbe insufficienti. Raccoglile nelle terre selvagge.',
      gold: 'Oro insufficiente.'
    }
  },
  memory: {
    title: 'Il banco della memoria',
    lead: 'Trova tutte le coppie prima che finisca la sabbia e vinci il doppio della puntata. Cinque vittorie di fila aggiungono un premio leggendario.',
    bet: 'Punta {n}',
    row: 'Vittorie di fila: {n} su {max}',
    pairs: '{n} coppie · {s} secondi',
    won: 'Tutte le coppie trovate! Vinci {n} oro.',
    lost: 'La sabbia è finita. La puntata è persa.',
    again: 'Gioca ancora',
    noGold: 'Oro insufficiente per questa puntata.',
    card: 'Carta {n}'
  },
  cups: {
    title: 'Banco dei bicchieri',
    lead: 'Guarda la gemma, segui il suo bicchiere, poi scegline uno. Ogni vittoria di fila paga di più. La terza porta un pezzo premio, la quinta un tesoro.',
    free: 'Giro gratis',
    fee: 'Gioca · {n}',
    row: 'Vittorie di fila: {n} su {max}',
    next: 'Prossima vittoria: {n} oro',
    watch: 'Guarda la gemma!',
    follow: 'Seguila…',
    pick: 'Scegli un bicchiere!',
    hint: 'Tocca un bicchiere o premi il suo numero.',
    won: 'Trovata! +{n} oro',
    lost: 'Non era quello. La serie ricomincia.',
    near: 'Per un soffio! Era proprio accanto.',
    timeout: 'Troppo lento! La serie ricomincia.',
    again: 'Gioca ancora',
    noGold: 'Oro insufficiente. Domani il primo giro è gratis.',
    cup: 'Bicchiere {n}'
  },
  battle: {
    title: 'Sfida di oggetti',
    lead: 'Metti un oggetto contro quello dello scommettitore: il prezzo di vendita più alto prende il punto, due punti vincono. I tuoi oggetti li perdi comunque. Tre vittorie di fila portano un pezzo in premio.',
    fee: 'Siediti · {n}',
    row: 'Vittorie di fila: {n} su {max}',
    needItems: 'Ti servono almeno {n} oggetti non indossati nella borsa.',
    noGold: 'Oro insufficiente per la quota.',
    theirs: 'Lo scommettitore mette',
    pick: 'Scegli un oggetto',
    lay: 'Mettilo',
    value: '{n} oro',
    score: 'Tu {a} · {b} Scommettitore',
    roundWon: 'Il tuo vale di più. Punto a te!',
    roundLost: 'L’altro vale di più. Punto allo scommettitore.',
    won: 'Vinci la partita! +{n} XP',
    lost: 'Lo scommettitore vince la partita.',
    again: 'Gioca ancora'
  },
  gamble: {
    prize: 'Premio: {item}!',
    prizeGold: 'Li hai già tutti, quindi ricevi {n} oro al loro posto!'
  },
  errand: {
    farmersFavor: {
      title: 'I lupi dei Toller'
    },
    herbalistFavor: {
      title: 'I petali solari di Briar'
    },
    collectorFavor: {
      title: 'Le campanule lunari del Collezionista'
    },
    mirelaFavor: {
      title: 'Le consegne perdute di Mirela'
    },
    treasureMap: {
      title: 'La mappa del tesoro del capitano Rook'
    },
    windrunnerTest: {
      title: 'La prova: Corrivento'
    },
    frostwardenTest: {
      title: 'La prova: Custode del Gelo'
    },
    lightbringerTest: {
      title: 'La prova: Portatore di Luce'
    },
    beastcallerTest: {
      title: 'La prova: Signore delle Bestie'
    }
  }
}
