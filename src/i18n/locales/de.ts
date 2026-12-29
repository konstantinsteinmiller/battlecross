// German locale — mirrors the key shape of en.ts exactly.
export default {
  // ─── Afterplay phase 8: items, materials and capstones ───
  // ─── Afterplay phase 10: the prestige classes ───
  'prestige': { 'toast': { 'wanderer': "Ein geheimnisvoller Wanderer wartet in der Festung." } },
  'relic': {
    'infernal': "{name} · Höllisch",
    'set': "Getragen mit {item}:",
    'heroicBadge': "Heroisch {n}",
    'heroic': "Heroisch {n}: {gold} Gold, {glass} Dämonenglas",
    'heroicIchor': "Heroisch {n}: {gold} Gold, {glass} Dämonenglas, {ichor} Ichor",
    'heroicMax': "Alle heroischen Ränge sind erreicht.",
    'infernalForge': "Höllisch schmieden: {gold} Gold, {glass} Dämonenglas",
    'lens': "Linse des Orakels: Hier wartet {boss}.",
    'hydraKey': "Versiegelt. Der Feuerschlüssel der Hydra öffnet das Herz des Risses.",
    'marksGlass': "{glass} Dämonenglas für {marks} Marken kaufen",
    'capstone': "Meisterfähigkeit",
    'fortOnly': "Diese Meisterfähigkeit wird nur in Bastionsfurt gelehrt."
  },
  // ─── The fort's fair games (afterplay §9) ───
  'fair': {
    'fee': "Spielen · {n}",
    'again': "Nochmal spielen",
    'noGold': "Nicht genug Gold.",
    'capped': "Zonen bis zur Rückkehr der großen Preise: {n}",
    'top': "Hauptpreis! +{gold} Gold, +{xp} EP",
    'topGold': "Hauptpreis, nur in Gold: +{n} Gold",
    'won': "Gewonnen! +{n} Gold",
    'lost': "Pech gehabt. Die Serie beginnt von vorn.",
    'row': "Siege in Folge: {n} von {max}",
    'mats': "+{n} Heroisch+-Material",
    'discount': "Der Schmied gibt dir jetzt {n} % Rabatt auf Verbesserungen!"
  },
  'whack': {
    'title': "Hau-den-Imp",
    'lead': "Triff 20 Imps in 30 Sekunden. Lass die goldgepanzerten in Ruhe: Jeder Treffer kostet ein Leben.",
    'hits': "Imps: {n} / {max}",
    'lives': "Leben: {n}",
    'time': "Zeit: {n} s",
    'hint': "Tippe auf die Imps oder drücke 1 bis 9.",
    'barrel': "Fass {n}",
    'timeout': "Die Zeit ist um!",
    'dead': "Keine Leben mehr!"
  },
  'ring': {
    'title': "Ringwurf an der Hydra",
    'lead': "Halten für Kraft, loslassen zum Werfen. Ein Kopf nimmt den Ring nur nahe der Mitte seines Schwungs. Jeder Treffer in Folge zählt einen Punkt mehr.",
    'hint': "Auf dem Tisch halten und loslassen, oder Leertaste halten.",
    'rings': "Ringe übrig: {n}",
    'score': "Punkte: {n}",
    'hit': "Getroffen! +{n}",
    'miss': "Daneben!",
    'perfect': "Eine perfekte Runde!",
    'nothing': "{n} Punkte. Diesmal kein Preis.",
    'power': "Kraft"
  },
  'arm': {
    'title': "Armdrücken",
    'lead': "Tippe, wenn der Ring den Kreis trifft, um seinen Arm niederzudrücken. Stärke macht den Takt breiter. Drei Siege in Folge bringen Schmiederabatt, fünf bringen Heroisch+-Material.",
    'hint': "Tippe auf den Tisch oder drücke die Leertaste.",
    'good': "Drück!",
    'off': "Aus dem Takt!"
  },
  // ─── The Siege of Bastion (afterplay §8) ───
  'siege': {
    'title': "Belagerung von Bastionsfurt",
    'lead': "Halte das Tor zehn Wellen lang. Zwischen den Wellen gibst du Belagerungsmarken für Verteidigungen aus.",
    'story': "Die Horde steht vor dem Tor. Halte es zehn Wellen lang: Diese erste Belagerung kann nicht verloren gehen.",
    'bell': "Die Belagerungsglocke läutet! Die Horde sammelt sich vor dem Tor.",
    'mapBell': "Belagerung!",
    'start': "Glocke läuten",
    'wins': "Siege: {n}",
    'marksBank': "Gesparte Belagerungsmarken: {n}",
    'tier': {
      'normal': "Normal",
      'hard': "Schwer",
      'nightmare': "Albtraum"
    },
    'tierDesc': {
      'normal': "Feinde eine Stufe über dir.",
      'hard': "Feinde 3 Stufen höher, mit 30 % mehr Leben.",
      'nightmare': "Feinde 6 Stufen höher und zwei Wellen mythischer Elitekrieger."
    },
    'locked': {
      'hard': "Gewinne zuerst eine normale Belagerung.",
      'nightmare': "Öffnet sich, sobald der Riss versiegelt oder offen gelassen wurde."
    },
    'lord': "Belagerungsfürst",
    'hud': {
      'wave': "Welle {n}/{total}",
      'marks': "Marken: {n}",
      'gate': "Tor {pct} %",
      'build': "Welle {n} in {s} s",
      'ready': "Bereit!",
      'buy': "{name}: {n} Marken"
    },
    'def': {
      'ballista': {
        'name': "Balliste",
        'desc': "Schießt alle 2 Sekunden einen durchschlagenden Bolzen ihre Gasse hinab."
      },
      'cauldron': {
        'name': "Feuerkessel",
        'desc': "Setzt den Engpass seiner Gasse in Brand."
      },
      'barricade': {
        'name': "Barrikade",
        'desc': "Sperrt eine Gasse für 20 Sekunden."
      },
      'militia': {
        'name': "Miliz",
        'desc': "Zwei Wachen kämpfen an deiner Seite."
      },
      'repair': {
        'name': "Tor reparieren",
        'desc': "Stellt ein Viertel des Tors wieder her."
      }
    },
    'block': {
      'marks': "Nicht genug Belagerungsmarken.",
      'full': "Kein Platz mehr.",
      'phase': "Nur zwischen den Wellen."
    },
    'toast': {
      'cleared': "Welle {n} gehalten! +{marks} Marken",
      'clearedUnharmed': "Welle {n} gehalten, Tor unversehrt! +{marks} Marken",
      'horn': "Das Horn ertönt! Das Tor hält nur noch {pct} %.",
      'ram': "Ein Rammbock! Halte ihn auf, bevor er das Tor erreicht!",
      'rally': "Wieder auf den Beinen! Halte das Tor!"
    },
    'banner': {
      'wave': "Welle {n}",
      'final': "Der Belagerungsfürst!"
    },
    'result': {
      'tier': "Belagerung von Bastionsfurt: {tier}",
      'waves': "Gehaltene Wellen: {n}/{total}",
      'marks': "Behaltene Belagerungsmarken: {banked} von {earned}",
      'glass': "Dämonenglas: +{n}"
    },
    'milestone': {
      'normal1': "Meilenstein erreicht: das Banner der Bastion.",
      'normal5': "Meilenstein erreicht: der Harnisch des Mauerwächters.",
      'hard1': "Meilenstein erreicht: Veteraneninstinkt, ein fünfter passiver Platz.",
      'hard5': "Meilenstein erreicht: Torbrecher.",
      'nightmare1': "Meilenstein erreicht: die Krone der letzten Bastion.",
      'hardFlawless': "Meilenstein erreicht: der Schlüssel zu einer verborgenen Klassenprüfung."
    }
  },
  // ─── The Breaking (the afterplay's story) ───
  'breaking': {
    'title': "Der Bruch",
    'toast': {
      brk6: "Der Schmiedemeister hat seine Schmiede zurück. Höllisches Schmieden ist möglich.",
      brk7: "Die Sphinx ist tot. Die Linse des Orakels zeigt, wo die großen Bestien lauern.",
      brk8: "Der Leviathan ist tot. Seine Schuppe trägt dich über seichtes Wasser.",
      brk9: "Die Hydra ist tot. Ihr Feuerschlüssel gehört dir.",
      brk10: "Der Älteste Drache ist tot. Der Riss liegt offen.",
      sealed: "Der Riss ist versiegelt. Du bist der Versiegler des Risses.",
      ajar: "Der Riss bleibt einen Spalt offen. Dämonen werden die Mauern und das Kolosseum prüfen.",
      'brk2': "Bastionsfurt nimmt dich auf. Seine Leute blicken jetzt auf dich.",
      'rescued': "Überlebende gerettet! Sie sind in Bastionsfurt in Sicherheit.",
      'brk3': "Der Weg ist frei. Sunfords Leute sind in Sicherheit.",
      'brk4': "Die Kräuterkundige schließt sich der Festung an.",
      'brk5': "Die Zentaurenhorde ist zerschlagen. Die Festung rüstet sich für eine Belagerung.",
    },
  },
  // ─── The intro (#130): its skip, and its narrator's name ───
  chapter: {
    prologue: "Prolog",
    n: "Kapitel {n}"
  },
  intro: {
    narrator: 'Der Chronist',
    skip: 'Überspringen',
    later: 'Ein paar Stunden später …',
    holdKey: '{key} gedrückt halten zum Überspringen',
    holdTouch: 'Gedrückt halten zum Überspringen',
    replay: 'Intro ansehen'
  },
  arena: {
    allWon: 'Alle mythischen Preise gehören dir.',
    needLevel: 'Preis ab Stufe {n}: {item}',
    call: 'Die Geschichte ist erzählt. Jetzt beweise deinen Build: Steig so weit auf, wie du kannst, und gewinn die mythischen Preise, die dir sonst niemand geben kann.',
    prize: '{item} gehört dir!',
    milestone: 'Welle {n}!',
    next: 'Nächster Preis bei Welle {at}: {item}',
    champion: 'Champion-Welle',
    kind_boss: 'Boss-Welle',
    kind_pillars: 'Fallende Säulen',
    kind_siege: 'Belagerung',
    kind_chariots: 'Streitwagen',
    kind_gladiators: 'Beschütze die Gladiatoren',
    wave: 'Welle {n}'
  },
  sellOre: {
    talk: 'Gutes Erz, fairer Preis. Wie viel gibst du her?',
    lead: 'Wähle, wie viele Brocken jedes Erzes du verkaufst. Verkauft wird erst, wenn du auf Verkaufen drückst.',
    have: 'Du hast {n}',
    each: '{n} Gold pro Stück',
    none: 'Keins',
    all: 'Alle',
    less: 'Ein {ore} weniger',
    more: 'Ein {ore} mehr',
    total: 'Du erhältst: {n} Gold',
    sell: 'Verkaufen',
    selectAll: 'Alles auswählen',
    empty: 'Du hast kein Erz mehr zum Verkaufen.'
  },
  smith: {
    why: {
      max: 'Du besitzt beide, bis zum Maximum verbessert.',
      gold: 'Nicht genug Gold.',
      ore: 'Nicht genug Erz.',
      metal: 'Bau zuerst dieses Erz ab.',
      learn: 'Erst muss dich ein Schmied anlernen.'
    },
    stamp: 'Geschmiedet',
    take: 'Nehmen',
    worked: '{item} auf +{n} verbessert',
    made: '{item} +{n}',
    grade: {
      perfect: 'Perfekt!',
      great: 'Großartige Arbeit!',
      good: 'Gute Arbeit',
      poor: 'Grobe Arbeit'
    },
    hint: 'Tippe auf „Schlag“ oder drücke die Leertaste, während die Glut im heißen Bereich ist.',
    strikes: 'Schlag {n} von {max}',
    strike: 'Schlag!',
    forge: 'Schmieden',
    gold: '{n} Gold',
    nuggets: '{ore}: {have} von {n}',
    master: 'Ein großartiger Schlag macht daraus: {item}.',
    locked: 'Bau zuerst {ore} ab, um seine Stücke zu lernen.',
    lead: 'Jedes Metall, das du abbaust, zeigt dir seine Stücke. Schlag auf die Glut, wo sie am heißesten ist: Drei Schläge entscheiden über das Stück.',
    talk: 'Heißes Eisen wartet auf niemanden.'
  },
  gameName: 'Battlecross',
  cancel: 'Abbrechen',
  close: 'Schließen',
  ok: 'Ok',
  continue: 'Weiter',
  onlyAvailableOn: 'Dieses Spiel ist nur verfügbar auf',
  ui: {
    next: 'Weiter',
    replay: 'Wiederholen',
    back: 'Zurück',
    play: 'Spielen',
    pause: 'Pause',
    menu: 'Menü',
    home: 'Start',
    info: 'Info',
    help: 'Steuerung',
    ok: 'Alles klar',
    continue: 'Weiter'
  },
  hud: {
    equipHint: "Leg deine neue Ausrüstung an: Hier öffnest du deinen Beutel!",
    equipHintLater: "Deine neue Ausrüstung passt ab Stufe {level}: Hier öffnest du deinen Beutel!",
    camps: { hollows: "Goblinlager", any: "Feindlager" },
    bagKey: "oder drücke {key}",
    level: 'Lv. {n}',
    health: 'Leben {n} von {max}',
    mana: 'Mana {n} von {max}',
    heat: 'Hitze',
    xp: 'EP',
    gold: '{n} Gold',
    potion: 'Heiltrank (noch {n})',
    manaPotion: 'Manatrank (noch {n})',
    potionStop: 'Trink einen Heiltrank, um weiterzumachen',
    rollStop: 'Weiche aus der Gefahrenzone aus!', noFoes: 'Keine Gegner in der Nähe!',
    rollStopKey: 'Leertaste',
    bagHintFirst: "Öffne Tasche und Ausrüstung über dein Porträt!",
    bagHint: 'Öffne Tasche und Ausrüstung über dein Porträt, genau wie in der Stadt!',
    bashStop: 'Stoppe den Angriff mit {skill}!',
    'kingPrep': "Der Goblinkönig ist nah! Verteile deine Attributpunkte und leg deine beste Ausrüstung an.",
    'tapContinue': "Tippen zum Fortfahren",
    'clickContinue': "Klicken zum Fortfahren",
    minimap: 'Stadtplan: Lehrer, Händler, Schmiede und Heiler',
    minimapOpen: 'Die ganze Stadtkarte öffnen',
    groups: '{n} von {total} Gegnergruppen besiegt',
    wave: 'Welle {n} / {total}',
    roll: 'Ausweichrolle',
    elixir: '{name} (noch {n})',
    elixirNext: 'Nächstes Elixier'
  },
  // ─── The fullscreen town map (#244) ───
  townmap: {
    title: 'Stadtkarte',
    close: 'Karte schließen',
    hint: 'Tippe auf ein Symbol, um zu sehen, wer das ist und was er tut.',
    you: 'Du bist hier',
    out: 'Weg aus der Stadt',
    walk: 'Bring mich hin',
    role: { quest: 'Auftraggeber', shop: 'Händler', smith: 'Schmied', trainer: 'Klassenlehrer', healer: 'Heiler', alchemist: 'Alchemist', gambler: 'Glücksspieler' },
    about: {
      teaches: 'Lehrt die Klasse {class}.',
      teachesMany: 'Lehrt mehrere Klassen, sobald ihre Prüfungen bestanden sind.',
      sells: 'Verkauft: {slots}.',
      plays: 'Spielt: {game}.',
      quest: 'Hat eine Aufgabe für dich. Sprich ihn an, um sie anzunehmen.',
      healer: 'Stellt deine Gesundheit wieder her.',
      alchemist: 'Braut Tränke und Elixiere.'
    }
  },
  menu: {
    map: 'Weltkarte',
    character: 'Held',
    skills: 'Fähigkeiten',
    inventory: 'Tasche',
    journal: 'Tagebuch'
  },
  combat: { guardBreak: "Deckung gebrochen!", bruteTip: "Sein Schild hält Schläge von vorn ab. Schlag weiter, um ihn zu brechen, triff ihn von hinten oder betäube ihn!",
    dodge: 'Ausgewichen',
    block: 'Geblockt',
    immune: 'Immun'
  },
  level: {
    exitTitle: "Das Gebiet verlassen?",
    exitLead: "Das Licht bringt dich von hier fort.",
    exitCage: "Die Lehrmeister sind noch im Käfig eingesperrt. Trotzdem gehen?",
    exitLesson: "Deine kostenlose Lektion wartet noch. Trotzdem gehen?",
    'dealCard': "Der Wagen des Syndikats rollt mit dem Käfig davon.",
    mentorLead: "{name} bringt dir {skill} bei",
    mentorTake: "Nimm es",
    mentorTakeSkill: "{skill} nehmen",
    stay: "Bleiben",
    mine: 'Abbauen',
    open: 'Öffnen',
    guarded: 'Bewacht',
    locked: 'Verschlossen',
    potion: '+1 Trank',
    manaPotion: '+1 Manatrank',
    leave: 'Verlassen',
    leaveTeachers: 'Lehrer begleiten',
    leaveTown: 'Zur Stadt',
    bookLead: 'Ein Fertigkeitenbuch der Schule {school}! Es lehrt {skill}.',
    bookLearn: '{skill} lernen',
    bookDecline: 'Brauche ich nicht',
    chestsLeft: 'Hier sind noch {n} Truhen verschlossen'
  },
  status: {
    stun: 'Betäubt',
    knockup: 'In der Luft',
    knockdown: 'Am Boden',
    stasis: 'Stasis',
    petrify: 'Versteinert',
    frozen: 'Eingefroren',
    fear: 'Verängstigt',
    slow: 'Verlangsamt',
    confuse: 'Verwirrt',
    taunt: 'Verspottet',
    armorShred: 'Rüstung gebrochen',
    weaken: 'Geschwächt',
    vulnerable: 'Verwundbar',
    burn: 'Brennt',
    poison: 'Vergiftet',
    bleed: 'Blutet',
    delayed: 'Verzögerter Schaden',
    haste: 'Hast',
    attackSpeed: 'Schnelle Angriffe',
    damageUp: 'Gestärkt',
    defenseUp: 'Gefestigt',
    regen: 'Regeneriert',
    lifestealUp: 'Lebensraub',
    invulnerable: 'Unverwundbar',
    unkillable: 'Untötbar',
    stealth: 'Verborgen',
    reflect: 'Reflektiert',
    envenom: 'Giftklinge',
    exosuit: 'Exo-Anzug',
    focus: 'Fokussiert',
    accelerate: 'Beschleunigt',
    overheat: 'Überhitzt',
    enrage: 'Rasend',
    ambush: 'Hinterhalt',
    elixirMight: 'Elixier der Macht',
    elixirIron: 'Eisenhaut',
    elixirSwift: 'Flinkheit',
    elixirMind: 'Klarer Geist',
    elixirVigor: 'Lebenskraft',
    elixirShadow: 'Durstige Klinge',
    chi: 'Chi'
  },
  toast: {
    'belt': "Trankgürtel aufgefüllt: {n}",
    'rout': "Der Rest flieht!",
    bossJoins: "{boss} greift ein!",
    bossPhase: "{boss} wird wilder! Phase {n}",
    cageLocked: 'Verschlossen. Der Schlüssel muss hier irgendwo sein.',
    cageKey: 'Ein Schlüssel! Er muss den Käfig öffnen.',
    gateKey: 'Ein Silberschlüssel! Er muss das Tor öffnen.',
    kingKey: "Der goldene Schlüssel des Goblinkönigs! Er öffnet den Käfig seiner Gefangenen.",
    bladeUp: "{item}: +{n} Schaden!",
    hatUp: "{item}: +{n} Mana!",
    virtualDex: "Deine {n} unverteilten Punkte kämpfen als Geschick, bis der König fällt. Verteile sie jederzeit.",
    kingCageLocked: "Verschlossen. Den Schlüssel trägt der Goblinkönig.",
    ore: 'Abgebaut: {n} × {ore}',
    mineBusy: 'Nicht mit Feinden in der Nähe!',
    pressureUp: 'Deine Feinde werden grimmiger {skulls}',
    pressureDown: 'Deine Feinde lassen nach {skulls}',
    item: 'Gefunden: {item}',
    oreFound: 'Gefunden: {n} × {ore}',
    levelUp: 'Level {level}! +3 Attributspunkte',
    boss: '{boss} erscheint',
    wave: 'Welle {n}',
    herb: 'Gepflückt: {plant}',
    piece: 'Ein Stück der Schatzkarte!'
  },
  coach: {
    move: {
      touch: 'Tippe auf den Boden, um dorthin zu laufen, oder nutze den Stick.',
      mouse: 'Klicke auf den Boden, um dorthin zu laufen, oder steuere mit den Bewegungstasten.'
    },
    target: {
      touch: 'Tippe einen Gegner an oder ziehe von deinem Helden auf ihn, um anzugreifen.',
      touch__f: 'Tippe einen Gegner an oder ziehe von deiner Heldin auf ihn, um anzugreifen.',
      mouse: 'Klicke einen Gegner an, um ihn anzugreifen.'
    },
    skill: {
      touch: 'Tippe auf eine Fähigkeit, um sie auf dein Ziel einzusetzen.',
      mouse: 'Drücke eine Fähigkeitstaste, um sie auf dein Ziel einzusetzen.'
    },
    aim: {
      touch: 'Ziehe eine Fähigkeit aufs Feld, um zu zielen, und lass los, um sie zu wirken.',
      mouse: 'Ziehe eine Fähigkeit aufs Feld, um zu zielen, und lass los, um sie zu wirken.'
    },
    potion: {
      touch: 'Tippe auf den Trank, um dich zu heilen.',
      mouse: 'Drücke die Tranktaste, um dich zu heilen.'
    },
    mana: {
      touch: 'Tippe auf die blaue Flasche, um dein Mana aufzufüllen.',
      mouse: 'Drücke die Manatrank-Taste, um dein Mana aufzufüllen.'
    },
    chest: {
      touch: 'Tippe auf eine Truhe, um sie zu öffnen.',
      mouse: 'Klicke auf eine Truhe, um sie zu öffnen.'
    },
    talk: {
      touch: 'Folge der Spur zum Lehrer und tippe ihn an, um zu reden.',
      mouse: 'Folge der Spur zum Lehrer und klicke ihn an, um zu reden.'
    },
    teach: {
      touch: 'Tippe auf „Bringst du mir was bei?“, um zu sehen, was dieser Lehrer unterrichtet.',
      mouse: 'Klicke auf „Bringst du mir was bei?“, um zu sehen, was dieser Lehrer unterrichtet.'
    },
    learn: {
      touch: 'Tippe auf eine Fähigkeit, dann auf Lernen.',
      mouse: 'Klicke auf eine Fähigkeit, dann auf Lernen.'
    },
    slot: {
      touch: 'Tippe auf deine neue Fähigkeit, dann auf einen Platz, um sie in den Kampf mitzunehmen.',
      mouse: 'Ziehe deine neue Fähigkeit auf einen Platz, um sie in den Kampf mitzunehmen.'
    },
    equip: {
      touch: 'Tippe auf den neuen Gegenstand, vergleiche die grünen und roten Zahlen und tippe dann auf seinen Platz, um ihn anzulegen.',
      mouse: 'Ziehe den neuen Gegenstand auf seinen Platz, um ihn anzulegen. Grüne Zahlen steigen, rote sinken.'
    },
    attr: {
      touch: 'Tippe auf ein Plus, um einen Attributpunkt auszugeben.',
      mouse: 'Klicke auf ein Plus, um einen Attributpunkt auszugeben.'
    },
    travel: {
      touch: 'Tippe auf den nächsten Ort auf der Karte, dann auf den Knopf, um dorthin zu reisen.',
      mouse: 'Klicke auf den nächsten Ort auf der Karte, dann auf den Knopf, um dorthin zu reisen.'
    },
    buy: {
      touch: 'Tippe auf einen Gegenstand, um den Preis zu sehen, dann auf Kaufen.',
      mouse: 'Klicke auf einen Gegenstand, um den Preis zu sehen, dann auf Kaufen.'
    },
    exit: {
      touch: 'Tippe auf die Kartentaste, um die Stadt für dein nächstes Abenteuer zu verlassen.',
      mouse: 'Klicke auf die Kartentaste, um die Stadt für dein nächstes Abenteuer zu verlassen.'
    },
    roll: {
      touch: 'Tippe auf die Rolltaste, um der Gefahr auszuweichen. Mitten in der Rolle kann dir nichts schaden.',
      mouse: 'Drücke die Rolltaste, um der Gefahr auszuweichen. Mitten in der Rolle kann dir nichts schaden.'
    }
  },
  camp: {
    sealed: '{n} weitere schalten sich nach dem Dämonenkönig frei',
    met: 'Schulen getroffen: {n}/{total}',
    pick: {
      'buyTitle': "Lerne eine neue Fähigkeit",
      'buyLead': "Jeder Lehrer kämpft auf seine Art. Deine Beute reicht für alle drei.",
      title: "Wähle eine Gratis-Lektion",
      lead: 'Sie ist gratis. Jeder dieser Lehrmeister hat einen anderen Stil, und von allen kannst du später lernen.',
      learn: 'Gratis lernen',
      go: 'Zu {name} gehen',
      style: {
        aegis: 'Standhaft bleiben und zurückschlagen',
        pyro: 'Alles in Reichweite verbrennen',
        beastcaller: 'Seite an Seite mit Tieren kämpfen',
        ironmonk: 'Mit bloßen Händen zuschlagen'
      },
      'grows': "Wird zu",
      'becomes': { 'aegis': "Mit der Zeit: eine Wand aus heiligem Licht, die zurückschlägt.", 'pyro': "Mit der Zeit: ein Feuersturm, der ganze Horden verbrennt.", 'beastcaller': "Mit der Zeit: ein Rudel Wölfe, ein Falke und ein Bär.", 'ironmonk': "Mit der Zeit: Fäuste, die hundertmal zuschlagen." }
    }
  },
  celebrate: {
    'ransom': "Der Schatz des Königs gehört dir!", kept: "Die Raubzüge sind vorbei!",
    title: 'Die Höhlen sind frei!'
  },
  rebels: {
    toast: {
      guarded: 'Besiege zuerst die Aufseher!',
      freed: 'Die Gräber sind frei!'
    }
  },
  wanted: { title: "Gesucht" },
  tricks: { pot: "Der Eintopf des Kochs heilt das Rudel. Erst den Koch zum Schweigen bringen!", lever: "Ein Hebel! Zieh ihn, und die Felsbrocken rollen ins Rudel.", gallery: "Schleuderer auf dem Gerüst, außer Reichweite! Kappe den Seilpfosten, dann stürzen sie ab." },
  under: {
    'here': "Hier kommt er!", place: "Das Untergewölbe", hop: "Hüpfen", hopStop: "Ein Fass voraus! Spring drüber!", jump: "Springen", dynamite: "Dynamit auf den Schienen! Spring!", goal: { corridor: "Folge dem Tunnel und entzünde die Feuerschalen.", ride: "Steig in den vorderen Wagen und drücke Fahren!", cart: "Festhalten! Lehne dich nach links oder rechts, um an der nächsten Weiche das Gleis zu wählen, und hüpfe über Fässer und Lücken.", stash: "Öffne die Truhen der Schmuggler.", rails: "Folge den Schienen tiefer hinein.", stashDone: "Das Lager gehört dir. Folge dem Tunnel tiefer hinein.", thieves: "Diebe! Sie wollen ihr Versteck zurück. Wehr sie ab!", warden: "Der Bohrmaulwurf! Weiche den Bohrern aus, lass dich nicht einmauern und schlage zu, wenn er auftaucht.", done: "Der Weg nach draußen ist frei." }, ride: "Fahren", toast: { drop: "Der Käfigboden gibt nach: eine zweite Falltür!", purse: "Die Schmugglerbeute: +{gold} Gold", out: "Der Tunnel kommt unter der Schmiede in Sunford heraus." } },
  tusker: { hint: "Lock Tuskers Ansturm in einen morschen Pfeiler!", crash: "Die Decke stürzt auf den König!", throne: "Der Thron des Goblinkönigs: ein gestohlener Wagensitz auf einem Haufen gestohlenen Goldes, gekrönt vom Schädel von Tuskers Großmutter.", throneRuin: "Splitter und Münzen: alles, was vom Thron des Goblinkönigs übrig ist." },
  chase: {
    title: "Banditen auf der Straße!", goal: "Wehr die Banditen ab!",
    later: "…später",
    mule: "Maultier",
    foes: "{n} von {total} Banditen erledigt",
    hint: { tap: "Klick einen Banditen an, um zu schießen!", tapTouch: "Tipp einen Banditen an, um zu schießen!", next: "Klick den nächsten Banditen an!", nextTouch: "Tipp den nächsten Banditen an!", ground: "Das Maultier ist am Boden! Wehr sie ab!" },
    toast: { reward: "Der Dank des Händlers: {gold} Gold", mule: "Die Banditen haben das Maultier niedergeschlagen!" }
  },
  assault: {
    title: 'Belagerung des Höhlentors',
    skipCut: 'Zwischensequenz überspringen',
    skip: 'Belagerung überspringen',
    goal: 'Brich das Tor: stürze beide Türme', ready: 'Bereit, den Goblinkönig zu besiegen?',
    sally: "Haltet die Linie! Wachen übrig: {n}",
    breach: 'Das Tor ist offen!',
    towers: '{n} von {total} Türmen gefallen',
    hint: {
      levers: 'Zieh den Hebel eines Katapults oder tritt unter den Rammbock und schieb.',
      idle: 'Geh zu einem leuchtenden Katapulthebel oder stell dich unter den Rammbock, um ihn zu schieben.',
      push: 'Weiter so! Tippe eine beliebige Bewegungstaste, in jede Richtung, um den Rammbock schneller zu schieben.',
      pushTouch: 'Weiter so! Bewege den Daumenstick in eine beliebige Richtung, um den Rammbock schneller zu schieben.'
    },
    toast: {
      tower: 'Ein Turm fällt!',
      breach: 'Die Palisade ist gefallen. In die Höhlen!',
      sally: "Das Tor schwingt auf: die Wachen stürmen heraus!",
      held: "Die Linie hält! Die Wachen sind besiegt.",
      purse: "Die Truhe der Wachen: +{gold} Gold"
    }
  },
  hoard: { under: "Der Hort der Schmuggler",
    title: 'Der Hort des Königs',
    lead: 'Wähle ein Ausrüstungsstück, das du behältst.',
    best: 'Beste Wahl',
    pick: 'Wähle ein Stück',
    take: '{item} nehmen',
    open: 'Leerer Platz',
    over: 'Besser als {item}'
  },
  'kingCall': {
    'lead': "Seine Plünderer überfallen die Stadt immer wieder. Stellst du dich ihm?",
    'gift': "Geschenke von {who}, wenn du jetzt gehst:",
    'stay': "In der Stadt bleiben", 'woods': "Brichst du jetzt in den Flüsterwald auf?"
  },
  arenaUnlock: {
    'onTitle': "Der Weg ist frei!",
    'onBody': "Deine Geschichte geht auf der Straße weiter.",
    title: "Zwei Wege stehen offen!",
    body: "Folge der Geschichte in den Wald oder stelle dein Können in der Arena gegen Monsterhorden auf die Probe.",
    go: 'Zum Kolosseum',
    woods: 'In den Flüsterwald', why: 'Mara schickt mich als Nächstes bestimmt in den Flüsterwald.', mara: 'Zurück zu Mara nach Sunford'
  },

  goal: {
    'chest': "Öffne die Truhe",
    'thief': "Fang den Dieb!",
    'smith': "Besuche {who} für bessere Ausrüstung",
    'king': "Besiege den Goblinkönig",
    camp: { hollows: "Besiege das nächste Goblinlager", any: "Besiege das nächste Feindlager" },
    dummy: 'Wirf die Trainingspuppe um',
    clear: '{place} säubern',
    boss: 'Besiege {foe}',
    find: 'Finde die Gefangenen',
    accompany: "Begleite die Lehrmeister in die Stadt.",
    choice: 'Geh zu Mara nach Sunford oder besiege den Goblinkönig in den Goblinhöhlen.',
    rescue: 'Rette die Gefangenen',
    exit: "Verlasse das Gebiet",
    wave: 'Überlebe die Wellen',
    trainer: 'Sprich mit einem Lehrmeister',
    learn: 'Lerne eine Fähigkeit',
    points: 'Verteile deine Punkte',
    leave: 'Auf nach {place}',
    travel: 'Reise nach {place}',
    decide: 'Triff deine Wahl',
    explore: 'Erkunde die Welt',
    mara: '{who} kennt den weiteren Weg',
    fight: 'Gewinne den Kampf',
    show: 'Zeig mir den Weg: {goal}',
    escort: 'Bewache die Karawane'
  },
  node: {
    'bastion': {
      'name': "Bastionsfurt",
      'desc': "Eine alte Grenzfestung, die letzten Mauern, die noch stehen. Hier sammeln sich die Überlebenden.",
    },
    sunford: {
      name: 'Sunford',
      desc: 'Ein Bauernstädtchen am Rand der Ebene. Ein Zuhause, ein Schmied und zwei Lehrmeister.'
    },
    plains: {
      name: 'Sunford-Ebene',
      desc: 'Goblins, Wölfe und Banditen überfallen die Karawanen auf der offenen Straße.'
    },
    hollows: {
      name: 'Goblinhöhlen',
      desc: 'Die Höhlen unter den Hügeln. Ganz unten hält der Goblinkönig Hof.'
    },
    arena: {
      name: 'Das Kolosseum',
      desc: 'Welle um Welle, jede härter als die letzte. Wie weit schaffst du es? Jeden Montag eine neue Rangliste.'
    },
    woods: {
      name: 'Flüsterwald',
      desc: 'Alte Bäume, die wandern, und Spinnen, die zwischen ihnen ihre Netze spinnen.'
    },
    outskirts: {
      name: 'Umland von Oakhaven',
      desc: 'Die brennenden Höfe vor Oakhaven. Das Heer eines Kriegsherrn steht vor dem Tor.'
    },
    oakhaven: {
      name: 'Oakhaven',
      desc: 'Eine ummauerte Handelsstadt. Was aus ihr wird, liegt bei dir.'
    },
    crags: {
      name: 'Aschenklippen',
      desc: 'Schwarzer Fels und offenes Feuer. Kultisten nähren die Flammen.'
    },
    mines: {
      name: 'Minen von Ironhold',
      desc: 'Die Zwerge gruben zu tief und weckten etwas, das leuchtet.'
    },
    ironhold: {
      name: 'Ironhold',
      desc: 'Die Schmiedestadt im Berg. Hier wird der beste Stahl des Reiches gehämmert.'
    },
    tundra: {
      name: 'Frostbiss-Tundra',
      desc: 'Eine weiße Ödnis, in der Riesen wandern und die Toten nicht liegen bleiben.'
    },
    temple: {
      name: 'Versunkener Tempel',
      desc: 'Geflutete Hallen der Naga und ein Orakel, das jedes Ende sieht.'
    },
    citadel: {
      name: 'Zitadelle der Leere',
      desc: 'Eine Festung, die letztes Jahr noch nicht da war. Ihre Mauern summen.'
    },
    peak: {
      name: 'Drachengipfel',
      desc: 'Wyvern kreisen um den Gipfel. Etwas viel Größeres schläft darauf.'
    },
    fortress: {
      name: 'Schreckensfestung',
      desc: 'Der Sitz des Erzdämons und der Thron, den jede Fraktion will.'
    },
    rift: {
      name: 'Der Leerenriss',
      desc: 'Die Wunde, durch die die Dämonen kamen. Auf der anderen Seite wartet der Leerenfürst.'
    },
    silverbridge: {
      name: 'Silverbridge',
      desc: 'Die große Flussstadt auf der alten Steinbrücke. Hier lehrt ein Meister jeder Klasse.'
    }
  },
  map: {
    title: 'Das Reich',
    town: 'Stadt',
    levels: 'Lv. {min}–{max}',
    arenaBest: 'Rekord: Welle {n}',
    travel: 'Reisen',
    again: 'Noch mal',
    enter: 'Betreten',
    fight: 'Kämpfen',
    back: 'Zur Stadt',
    locked: 'Säubere ein Nachbargebiet, um die Straße zu öffnen.',
    lockedArena: 'Die Tore öffnen sich, sobald die Sache mit dem Goblinkönig geklärt ist.',
    lockedRift: 'Er öffnet sich, wenn über den Thron der Schreckensfestung entschieden ist.',
    invaded: 'Überrannt',
    invadedDesc: 'Dämonen halten dieses Land. Ihre Pylonen lassen Feinde in der Nähe härter zuschlagen, Risswunden brennen und verlangsamen, und jeder besiegte Feind ist hier mehr wert.',
    lockedInvaded: 'Die Dämonen halten es fest im Griff. Erobere zuerst {zone} zurück.',
    danger: {
      '1': 'Etwas über deinem Level.',
      '2': 'Gefährlich auf deinem Level.',
      '3': 'Weit über deinem Level.'
    },
    questOpen: '{quest}: Hier wartet eine Entscheidung.',
    questDone: '{quest}: {choice}',
    trainer: 'Versteckter Lehrmeister: {cls}',
    new: 'Neu',
    trueTest: 'Die wahre Prüfung',
    skip: 'Zum Überspringen tippen',
    compass: {
      n: 'N',
      e: 'O',
      s: 'S',
      w: 'W'
    },
    region: {
      vale: 'Sonnenwiesental',
      hills: 'Die Goblinhügel',
      peaks: 'Die Eisengipfel',
      ash: 'Die Aschelande',
      frost: 'Die Frostmark',
      fields: 'Die Goldenen Felder',
      mere: 'Der Nagasee',
      reach: 'Die Leerenweite',
      dread: 'Die Schreckenslande',
      sea: 'Das Saphirmeer',
      bay: 'Händlerbucht'
    },
    walkTouch: 'Tippe auf die Karte, um hinzulaufen, oder steuere mit dem Stick',
    walkMouse: 'Klicke auf die Karte, um hinzulaufen, oder steuere mit {keys}'
  },
  encounter: {
    kicker: 'Unterwegs',
    title: {
      fight: 'Hinterhalt!',
      elite: 'Ein Champion versperrt den Weg!',
      chest: 'Eine Truhe im Gras!',
      merchant: 'Ein fahrender Händler'
    },
    result: 'Unterwegs nahe {place}',
    gold: '+{n} Gold',
    xp: '+{n} EP'
  },
  travel: {
    to: 'Reise nach',
    loading: 'Lädt'
  },
  attr: {
    str: {
      name: 'Stärke',
      short: 'STÄ',
      desc: 'Nahkampfkraft, Blockchance, schwere Rüstung.'
    },
    dex: {
      name: 'Geschick',
      short: 'GES',
      desc: 'Kritische Treffer, Angriffs- und Lauftempo.'
    },
    int: {
      name: 'Intelligenz',
      short: 'INT',
      desc: 'Zauberkraft, Mana, Elementarresistenz.'
    },
    end: {
      name: 'Ausdauer',
      short: 'AUS',
      desc: 'Leben, Regeneration, Rüstung, Betäubungsresistenz.'
    },
    skl: {
      name: 'Technik',
      short: 'TEC',
      desc: 'Kritischer Schaden, Abklingzeiten, Fernkampfwaffen.'
    },
    cha: {
      name: 'Charisma',
      short: 'CHA',
      desc: 'Diener, Ladenpreise, Belohnungen, Gesprächsoptionen.'
    }
  },
  stat: {
    damage: 'Schaden',
    health: 'Leben',
    mana: 'Mana',
    armor: 'Rüstung',
    resist: 'Resistenz',
    crit: 'Krit. Chance',
    critDamage: 'Krit. Schaden',
    attackSpeed: 'Angriffstempo',
    moveSpeed: 'Lauftempo',
    cdr: 'Kürzere Abklingzeit',
    block: 'Block',
    dodge: 'Ausweichen',
    hpRegen: 'Leben / s'
  },
  statinfo: {
    h: { does: 'Was es bewirkt', fights: 'Im Kampf', source: 'Woher es kommt', synergy: 'Synergien' },
    cap: 'Ab 300 in einem Attribut zählt jeder weitere Punkt nur halb.',
    src: { points: 'Attributspunkte', level: 'Stufen', gear: 'Ausrüstung', passive: 'Passive Fähigkeiten', forge: 'Schmiedekunst', blessing: 'Segen einer Fraktion', elixir: 'Elixiere', weapon: 'Waffenwahl' },
    str: { does: 'Die Kraft deines Arms. Schwerter, Äxte, Hämmer und bloße Fäuste treffen mit 6 + 1,6 × STÄ, und STÄ-Fähigkeiten wachsen genauso.', fights: 'Jeder Punkt gibt {block}% Blockchance (ein geblockter Treffer macht nur 40%) und {plate}% deiner Plattenrüstung als zusätzliche Rüstung.', synergy: 'Am besten mit Plattenrüstung, Schilden und AUS für einen Tank. Ein Punktepool treibt Grundangriffe und STÄ-Fähigkeiten gleichermaßen an.' },
    dex: { does: 'Tempo und Präzision. Erhöht Krit-Chance, Angriffs- und Lauftempo; Dolche skalieren mit GES.', fights: 'Pro Punkt: +{crit}% Krit-Chance, +{as}% Angriffstempo, +{ms}% Lauftempo. Ein Dolch oder eine Pistole mit freier Nebenhand fügt einen Folgeschlag hinzu, der 10% + {dual}% pro Punkt eines Treffers wert ist.', synergy: 'Krits brauchen TEC für ihren Schaden. Mehr Hiebe bedeuten mehr Krit-Würfe und mehr Lebensraub, und Tempo bringt dich hinter Gegner, wo Treffer 25% mehr Schaden machen.' },
    int: { does: 'Magie. Stäbe und Zauberstäbe skalieren mit INT, ebenso INT-Fähigkeiten.', fights: 'Pro Punkt: +{mana} max. Mana, +{manaRegen} Mana pro Sekunde und +{res}% Resistenz gegen Elementar- und Magieschaden (max. {capRes}%).', synergy: 'Mana speist jede aktive Fähigkeit, also kombiniere es mit TEC für Abklingzeit-Verkürzung. Resistenz deckt ab, was Rüstung nicht kann; ergänze AUS für volle Verteidigung.' },
    end: { does: 'Wie viel Strafe du einsteckst. Die größte Quelle deiner Gesundheit.', fights: 'Pro Punkt: +{hp} max. Leben, +{hpRegen} Leben pro Sekunde, +{armor} Rüstung und {stun}% kürzere Betäubungen und Vereisungen (max. {capStun}%).', synergy: 'Rüstung hält nur körperliche Treffer auf, also ergänze INT gegen Magie. Prozentuale Lebensboni auf Ausrüstung vervielfachen, was AUS gibt.' },
    skl: { does: 'Handwerk und Finesse. Erhöht Krit-Schaden und Abklingzeit-Verkürzung; Schusswaffen und Kanonen skalieren mit TEC.', fights: 'Pro Punkt: +{cd}% Krit-Schaden (max. {capCritDmg}%) und {cdr}% Abklingzeit-Verkürzung (max. {capCdr}%).', synergy: 'Krit-Schaden braucht Krit-Chance von GES. Kürzere Abklingzeiten verbrauchen Mana schneller, also kombiniere mit INT oder Mana-Ausrüstung.' },
    cha: { does: 'Einfluss jenseits des Schwertarms. Diener schlagen härter zu, Läden verkaufen günstiger und Aufträge zahlen mehr.', fights: 'Pro Punkt: +{minion}% Dienerschaden, {disc}% Rabatt in Läden (max. {capDisc}%), +{reward}% Auftragsbelohnung und mehr Gesprächsoptionen.', synergy: 'Beschwörer- und Begleiter-Builds holen ihren Schaden aus CHA. In Läden gespartes Gold bezahlt Schmieden und Fähigkeiten.' },
    damage: { does: 'Ein Grundangriff vor Krits und Rüstung: 6 + 1,6 × das Attribut deiner Waffe, skaliert mit Stufe und Ausrüstung.', fights: 'Fähigkeiten wenden ihr eigenes Prozent auf dieselbe Kraft an. Rüstung oder Resistenz kürzt sie dann; Krits und Treffer von hinten (+25%) erhöhen sie.', synergy: 'Passe Waffe und Attribut an: STÄ für Schwerter, Äxte und Hämmer, GES für Dolche, INT für Stäbe und Zauberstäbe, TEC für Schusswaffen und Kanonen.' },
    health: { does: 'Wie viel du einsteckst, bevor du fällst: {hpBase} + {hpLevel} pro Stufe + {hp} pro AUS-Punkt, plus Ausrüstung.', fights: 'Rüstung und Resistenz schrumpfen jeden Treffer; die Gesundheit entscheidet, wie viele Treffer du überlebst. Bei 0 fällst du.', synergy: 'Regeneration und Lebensraub sind bei einem großen Vorrat mehr wert, und Rüstung lässt jeden Lebenspunkt länger halten.' },
    mana: { does: 'Bezahlt aktive Fähigkeiten: 30 + {manaLevel} pro Stufe + {mana} pro INT-Punkt, plus Ausrüstung.', fights: 'Ohne Mana funktionieren nur Grundangriffe. Es füllt sich von selbst, schneller mit Stufe und INT.', synergy: 'Abklingzeit-Verkürzung lässt dich es schneller verbrauchen; Manarabatte und INT-Regeneration halten dagegen.' },
    armor: { does: 'Senkt körperlichen Schaden um Rüstung ÷ (Rüstung + 60 + 12 × Stufe des Angreifers).', fights: 'Gegner höherer Stufe durchdringen Rüstung leichter. Sie senkt nie Magie- oder Elementarschaden, und Rüstungszerfall-Effekte verringern sie.', synergy: 'STÄ macht Platte wertvoller, AUS gibt feste Rüstung, und prozentuale Rüstungsboni vervielfachen die Summe.' },
    resist: { does: 'Senkt nichtkörperlichen Schaden (Feuer, Frost, Heilig, Magie) um diesen Prozentsatz.', fights: 'Zauber und Elementarstöße ignorieren Rüstung; nur Resistenz und Schadensminderung kürzen sie. Gegen Waffentreffer hilft sie nie.', synergy: 'Kombiniere sie mit Rüstung für vollen Schutz. Nur INT erhöht sie: {res}% pro Punkt (max. {capRes}%).' },
    crit: { does: 'Die Chance, dass ein Angriff oder eine Fähigkeit kritisch trifft und deinen Krit-Schaden macht: 5% + {crit}% pro GES-Punkt (max. {capCrit}%).', fights: 'Schaden über Zeit kann nicht kritisch treffen. Ein Schlag aus der Rauchbombe ist immer kritisch.', synergy: 'Am meisten wert mit hohem Krit-Schaden (TEC) und schnellen Angriffen (GES); manche Ausrüstung gibt Krit-Chance nur für Zauber.' },
    critDamage: { does: 'Wie viel ein Krit austeilt: 150% + {cd}% pro TEC-Punkt (max. {capCritDmg}%).', fights: 'Er vervielfacht den ganzen Treffer, bevor Rüstung und Resistenz ihren Anteil nehmen.', synergy: 'Nutzlos ohne Krit-Chance (GES): beide werden miteinander multipliziert.' },
    attackSpeed: { does: 'Wie schnell du angreifst: 100% + {as}% pro GES-Punkt (max. {capAs}%), zusätzlich zum Eigentempo deiner Waffe.', fights: 'Mehr Treffer bedeuten mehr Schaden, mehr Krit-Würfe und mehr Trefferwirkungen wie Lebensraub. Schwere Waffen schwingen langsamer.', synergy: 'Dolche und Pistolen profitieren am meisten; Krit-Chance vervielfacht die zusätzlichen Treffer.' },
    moveSpeed: { does: 'Wie schnell du rennst: 4,3 × (1 + {ms}% pro GES-Punkt), bis zu ×{capMs}.', fights: 'Weiche angekündigten Angriffen aus, halte Nahkämpfer auf Distanz, erreiche den Rücken eines Gegners (+25% Schaden) und flieh. Verlangsamung und Betäubung senken es.', synergy: 'Großartig mit Fernwaffen und Dolchen; Tempo-Ausrüstung und Elixiere addieren sich zu GES.' },
    cdr: { does: 'Verkürzt die Abklingzeit jeder Fähigkeit um diesen Prozentsatz: {cdr}% pro TEC-Punkt (max. {capCdr}%).', fights: 'Mehr Zauber pro Kampf und schnellere Kombos. Fähigkeiten werden nicht billiger: Mana muss sie trotzdem bezahlen.', synergy: 'Kombiniere mit INT für das Mana. Hart treffende Fähigkeiten mit langer Abklingzeit profitieren am meisten.' },
    block: { does: 'Chance, einen körperlichen Waffentreffer zu blocken: {block}% pro STÄ-Punkt plus Ausrüstung (max. {capBlock}%).', fights: 'Ein Block senkt diesen Treffer auf 40% Schaden, danach greift noch die Rüstung. Fähigkeiten, Schaden über Zeit und Magie lassen sich nicht blocken, und betäubt kannst du auch nicht blocken.', synergy: 'Schilde und STÄ; manche Ausrüstung wirft beim Blocken Schaden zurück. Es addiert sich mit Ausweichen und Rüstung.' },
    dodge: { does: 'Chance, einen Waffentreffer ganz zu vermeiden. Kein Attribut erhöht sie: nur Ausrüstung und Passive (max. {capDodge}%).', fights: 'Ein Ausweichen macht gar keinen Schaden, und manche Ausrüstung gibt danach Eile. Betäubt oder vereist kannst du nicht ausweichen.', synergy: 'Es wird vor dem Block gewürfelt, also addieren sich beide; Rüstung deckt ab, was durchkommt.' },
    hpRegen: { does: 'Pro Sekunde wiederhergestelltes Leben: {hpRegen} pro AUS-Punkt, plus Ausrüstung.', fights: 'Ein langsames Rinnsal: Es zählt in langen Kämpfen und wenn du verletzt und noch nicht geheilt bist.', synergy: 'Tränke und Lebensraub heilen in Schüben; Regeneration ist der stetige Boden darunter.' },
  },
  quickSell: { title: 'Schnellverkauf', lead: 'Den Beutel Stück für Stück leeren? Verkaufe lieber sofort:', click: 'Klick', shift: 'Das Stück sofort verkaufen, ohne Umwege.', toggle: 'Schalte ihn über deiner Tasche ein, und jeder Tipp auf ein Stück verkauft es.', undo: 'Zu viel verkauft? Kaufe es in der Rückkauf-Reihe zurück, bis du den Laden verlässt. Getragene Ausrüstung wird nie verkauft.', space: 'Leertaste zum Schließen', hint: 'Umschalt + Klick auf ein Stück verkauft es sofort' },
  arenaStart: { title: 'Wo fängst du an?', lead: 'Dein Bestwert im Kolosseum ist Welle {best}. Weiter oben anfangen oder von vorn?', why: 'Die vorgeschlagene Welle folgt aus deiner besten Welle, deinen Attributen, deinen hochstufigen Fähigkeiten und deinen Passiven.', from: 'Ab Welle {n} starten', fromOne: 'Ab Welle 1' },
  sheet: {
    points: '{n} Punkte zu vergeben',
    raise: '{attr} erhöhen',
    maxLevel: 'Höchstes Level erreicht',
    next: 'Nächster Punkt:'
  },
  heroChoice: {
    clickToStart: 'Klicken zum Starten',
    tapToStart: 'Tippen zum Starten',
    title: 'Wähle deinen Helden',
    boy: 'Als Junge spielen',
    girl: 'Als Mädchen spielen',
    switch: 'Dein Held'
  },
  skills: {
    active: 'Aktive Fähigkeiten',
    passive: 'Passive Fähigkeiten',
    known: 'Gelernt',
    none: 'Noch nichts gelernt. Such dir in einer Stadt einen Lehrmeister.',
    emptySlot: 'Freier Platz {n}',
    slotLocked: 'Gesperrt: öffnet sich auf Stufe {n}',
    equip: 'Einsetzen',
    remove: 'Entfernen',
    unmet: 'Du erfüllst die Voraussetzungen nicht mehr.',
    how: 'Tippe auf eine Fähigkeit, dann auf einen Platz, oder ziehe sie dorthin. Zieh sie von einem Platz weg, um sie zu entfernen.',
    howSlot: 'Tippe jetzt auf einen Platz, um sie einzusetzen.',
    classCount: '{cls}: {n} von {total} gelernt',
    filter: { button: 'Filter', title: 'Filterergebnisse', found: 'Treffer: {n}', none: 'Keine Fähigkeit passt zum Filter.', clear: 'Zurücksetzen', type: 'Art', scales: 'Skaliert mit' },
    hint: {
      find: 'Lehrer finden',
      met: 'Lerne sie bei {name} in {place}.',
      unmet: 'Ein Lehrer in {place} bringt das bei.'
    }
  },
  class: {
    // ── The prestige classes (afterplay phase 10) ──
    'demonhunter': { 'name': "Dämonenjäger", 'desc': "Schatten und heiliges Licht, einer Beute geschworen. Markiert Dämonen, und die Markierten fallen schnell." },
    'dragoon': { 'name': "Dragoner", 'desc': "Wind unter den Stiefeln, ein Schild am Arm. Springt vom Himmel und spießt ganze Reihen auf." },
    'hexsmith': { 'name': "Fluchschmied", 'desc': "Äther-Handwerk, mit Blut gespeist. Baut Geschütze, die dem Feind Leben entziehen und den Schmied heilen." },
    'tidecaller': { 'name': "Gezeitenrufer", 'desc': "Frost und Elemente, ins Meer gegossen. Wellen, die Feinde zurückwerfen und durchnässen." },
    aegis: {
      name: 'Aegis-Ritter',
      desc: 'Schild und heiliger Stahl. Steckt die Treffer ein, damit es sonst keiner muss.'
    },
    shadow: {
      name: 'Schattenklinge',
      desc: 'Tritt aus dem Dunkel, sticht von hinten zu und ist wieder weg.'
    },
    pyro: {
      name: 'Pyromant',
      desc: 'Feuer ist die Antwort auf jede Frage. Erst anzünden, dann sprengen.'
    },
    sovereign: {
      name: 'Großsouverän',
      desc: 'Warum allein kämpfen? Beschwöre Wachen und befehlige sie.'
    },
    chrono: {
      name: 'Chronoweber',
      desc: 'Hält Gegner in der Zeit an, beschleunigt Verbündete und macht Fehler ungeschehen.'
    },
    blood: {
      name: 'Blutalchemist',
      desc: 'Zahlt mit Leben für Macht und trinkt es sich vom Gegner zurück.'
    },
    aether: {
      name: 'Äthertechniker',
      desc: 'Knarren, Geschütze und eine Hitzeanzeige. Lass die Hitze ab, bevor sie dich sperrt.'
    },
    geo: {
      name: 'Geomant',
      desc: 'Lässt Wände und Stacheln wachsen und bricht den Boden selbst auf.'
    },
    windrunner: {
      name: 'Windläufer',
      desc: 'Ein Bogen und der Wind im Rücken. Schießen, sprinten und nie stillstehen.'
    },
    frostwarden: {
      name: 'Frostwächter',
      desc: 'Eine Eisklinge und ein kaltes Herz. Verlangsamen, einfrieren, dann zerschmettern.'
    },
    lightbringer: {
      name: 'Lichtbringer',
      desc: 'Licht, das Freunde heilt und Feinde blendet. Steh darin, und nichts hält dich auf.'
    },
    beastcaller: {
      name: 'Bestienrufer',
      desc: 'Ein Wolfsrudel, ein Bär und ein Falke kämpfen an deiner Seite. Ruf sie, befehlige sie.'
    },
    elementalist: {
      name: 'Elementarist',
      desc: 'Feuer, Frost, Blitz und Stein. Kombiniere sie, und jedes löst das nächste aus.'
    },
    soulwarden: {
      name: 'Seelenwächter',
      desc: 'Besiegte Feinde erheben sich als freundliche Geister, kämpfen an deiner Seite und kehren dann heim zur Ruhe.'
    },
    ironmonk: {
      name: 'Eisenmönch',
      desc: 'Bloße Hände, schnelle Füße. Jeder Schlag sammelt Chi; gib alles für einen mächtigen Hieb aus.'
    },
    bard: {
      name: 'Barde',
      desc: 'Lieder, die deine Seite stärken, und Melodien, die die andere einschläfern oder gegen sich selbst wenden.'
    }
  },
  skill: {
    // ── The prestige classes (afterplay phase 10) ──
    'timeShear': { 'name': "Zeitschnitt", 'desc': "Reiße die Zeit an einem Punkt auf: {dmg}% Intelligenz-Schaden im Umkreis von {radius} m und {slow}% Verlangsamung für {dur}s." },
    'temporalMastery': { 'name': "Zeitmeisterschaft", 'desc': "{cdr}% kürzere Abklingzeiten und +{dodge}% Ausweichen." },
    'echoVolley': { 'name': "Echosalve", 'desc': "Eine Zeitexplosion für {dmg}% Intelligenz-Schaden im Umkreis von {radius} m; {delay}s später wiederholt ein Echo sie mit {echo}% Stärke." },
    'stasisField': { 'name': "Stasisfeld", 'desc': "Friere alles im Umkreis von {radius} m für {stun}s ein; Gegner erleiden {dur}s lang {vuln}% mehr Schaden." },
    'eternalMoment': { 'name': "Ewiger Augenblick", 'desc': "+{crit}% kritische Zaubertreffer und {cdr}% kürzere Abklingzeiten." },
    'timeCollapse': { 'name': "Zeitkollaps", 'desc': "Nach {delay}s faltet sich die Zeit an einem Punkt zusammen: {dmg}% Intelligenz-Schaden im Umkreis von {radius} m und {stun}s Betäubung." },
    'bloodTide': { 'name': "Bluttide", 'desc': "Kostet {hp}% deiner Gesundheit. Eine purpurne Welle: {dmg}% Ausdauer-Schaden im Umkreis von {radius} m; du heilst {heal}% des verursachten Schadens." },
    'crimsonVigor': { 'name': "Purpurkraft", 'desc': "+{hp}% maximale Gesundheit und +{regen} Gesundheit pro Sekunde." },
    'leechingMist': { 'name': "Saugender Nebel", 'desc': "Kostet {hp}% deiner Gesundheit. Ein Blutnebel: {dmg}% Intelligenz-Schaden im Umkreis von {radius} m, Blutung von {bleed}% über {dur}s; du heilst {heal}% des verursachten Schadens." },
    'sanguineAegis': { 'name': "Blutegide", 'desc': "Kostet {hp}% deiner Gesundheit. Ein Schild von {shield}% deiner Gesundheit und {def}% weniger erlittener Schaden für {dur}s." },
    'bloodPact': { 'name': "Blutpakt", 'desc': "+{dmg}% Schaden unter 30% Gesundheit und {reduce}% weniger erlittener Schaden." },
    'exsanguinate': { 'name': "Ausbluten", 'desc': "Kostet {hp}% deiner Gesundheit. Sauge einen Gegner aus: {dmg}% Intelligenz-Schaden und Blutung von {bleed}% über {dur}s; heilt dich um {heal}% deiner Gesundheit." },
    'plasmaCannon': { 'name': "Plasmakanone", 'desc': "Ein Plasmageschoss: {dmg}% Geschick-Schaden im Umkreis von {radius} m. Erzeugt {heat} Hitze." },
    'overclock': { 'name': "Übertakten", 'desc': "+{dmg}% Schaden und {cdr}% kürzere Abklingzeiten." },
    'droneSwarm': { 'name': "Drohnenschwarm", 'desc': "Drohnen kreisen um dich: {hits}-mal {dmg}% Geschick-Schaden im Umkreis von {radius} m. Erzeugt {heat} Hitze." },
    'gravityWell': { 'name': "Gravitationsbrunnen", 'desc': "Ein Gravitationsbrunnen: {dmg}% Geschick-Schaden im Umkreis von {radius} m, {slow}% Verlangsamung für {dur}s und {stun}s Betäubung." },
    'quantumLens': { 'name': "Quantenlinse", 'desc': "+{crit}% Krit-Chance und +{critDmg}% kritischer Schaden." },
    'ionStorm': { 'name': "Ionensturm", 'desc': "Ein Blitzsturm über {radius} m: {strikes} Schläge zu je {dmg}% Geschick-Schaden, jeder betäubt {stun}s." },
    'aftershock': { 'name': "Nachbeben", 'desc': "Der Boden bebt: {dmg}% Stärke-Schaden im Umkreis von {radius} m und {slow}% Verlangsamung für {dur}s." },
    'graniteSoul': { 'name': "Granitseele", 'desc': "+{armor}% Rüstung und +{hp}% maximale Gesundheit." },
    'crystalLance': { 'name': "Kristalllanze", 'desc': "Eine Kristalllanze für {dmg}% Stärke-Schaden; der Gegner erleidet {dur}s lang {vuln}% mehr Schaden." },
    'mountainsEmbrace': { 'name': "Umarmung des Berges", 'desc': "Ein Steinschild von {shield}% deiner Gesundheit und {def}% weniger erlittener Schaden für {dur}s." },
    'worldShaper': { 'name': "Weltformer", 'desc': "+{boss}% Schaden gegen Bosse und {reduce}% weniger erlittener Schaden." },
    'cataclysmQuake': { 'name': "Kataklysmus-Beben", 'desc': "Die Erde bricht {hits}-mal: je {dmg}% Stärke-Schaden im Umkreis von {radius} m; der erste betäubt {stun}s." },
    'zephyrBarrage': { 'name': "Zephyr-Salve", 'desc': "Ein Pfeilhagel auf einen Punkt: {dmg}% Fertigkeitsschaden im Umkreis von {radius} m und {slow}% Verlangsamung für {dur}s." },
    'tailwindSoul': { 'name': "Seele des Rückenwinds", 'desc': "+{move}% Bewegungstempo und +{speed}% Angriffstempo." },
    'cycloneRip': { 'name': "Zyklonriss", 'desc': "Ein Wirbelsturm reißt um dich herum: {dmg}% Geschicklichkeitsschaden im Umkreis von {radius} m, Gegner fliegen {air}s lang in die Luft." },
    'galeVeil': { 'name': "Windschleier", 'desc': "Der Wind umhüllt dich: +{haste}% Bewegungstempo und {def}% weniger erlittener Schaden für {dur}s." },
    'stormsEye': { 'name': "Auge des Sturms", 'desc': "+{crit}% Krit-Chance und +{boss}% Schaden gegen Bosse." },
    'hurricaneRain': { 'name': "Hurrikanregen", 'desc': "Ein Pfeil-Hurrikan über {radius} m: {strikes} Böen mit je {dmg}% Fertigkeitsschaden, die Gegner {air}s lang in die Luft schleudern." },
    'glacierSlam': { 'name': "Gletscherschlag", 'desc': "Schlage auf den Boden: {dmg}% Stärke-Frostschaden im Umkreis von {radius} m und {slow}% Verlangsamung für {dur}s." },
    'permafrostSoul': { 'name': "Seele des Permafrosts", 'desc': "+{bonus}% Schaden gegen unterkühlte Gegner und {reduce}% weniger erlittener Schaden." },
    'iceComet': { 'name': "Eiskomet", 'desc': "Ein Eiskomet schlägt bei einem Gegner ein: {dmg}% Intelligenz-Frostschaden im Umkreis von {radius} m und {freeze}s Gefrierzeit." },
    'frozenBulwark': { 'name': "Gefrorenes Bollwerk", 'desc': "Ein Schild aus {shield}% deiner Gesundheit und {def}% weniger erlittener Schaden für {dur}s." },
    'winterbound': { 'name': "Winterbann", 'desc': "{cut}% kürzere Betäubungen und +{hp}% maximale Gesundheit." },
    'whiteout': { 'name': "Weißer Sturm", 'desc': "Ein Schneesturm im Umkreis von {radius} m: {dmg}% Intelligenz-Frostschaden und {freeze}s Gefrierzeit." },
    'divineSmite': { 'name': "Göttliches Strafgericht", 'desc': "Richte einen Gegner mit {dmg}% Intelligenz-Heiligschaden; er verursacht {weaken}% weniger Schaden für {dur}s." },
    'radiantAura': { 'name': "Strahlende Aura", 'desc': "+{heal}% Heilkraft und {reduce}% weniger erlittener Schaden." },
    'cleansingNova': { 'name': "Läuternde Nova", 'desc': "Eine Lichtwelle: Verbündete im Umkreis von {radius} m heilen {heal}% ihrer Gesundheit; Gegner erleiden {dmg}% Charisma-Heiligschaden." },
    'consecration': { 'name': "Weihe", 'desc': "Weihe den Boden für {dur}s: jede Sekunde {dmg}% Intelligenz-Heiligschaden im Umkreis von {radius} m, und du heilst {heal}% deiner Gesundheit, solange du darin stehst." },
    'zealotsFaith': { 'name': "Glaube des Eiferers", 'desc': "+{crit}% Zauber-Krit-Chance und +{heal}% Heilkraft." },
    'solarJudgment': { 'name': "Sonnengericht", 'desc': "Nach {delay}s fällt die Sonne auf einen Punkt: {dmg}% Intelligenz-Heiligschaden im Umkreis von {radius} m; Gegner verursachen {weaken}% weniger Schaden für {dur}s." },
    'rendingPounce': { 'name': "Reißender Sprung", 'desc': "Spring einen Gegner an: {dmg}% Charisma-Schaden und Blutung von {bleed}% über {dur}s." },
    'primalBond': { 'name': "Urbund", 'desc': "Deine Bestien haben +{hp}% Gesundheit und +{dmg}% Schaden." },
    'thunderStampede': { 'name': "Donnernde Stampede", 'desc': "Eine Herde stürmt die Linie entlang: {dmg}% Charisma-Schaden, Gegner stürzen für {down}s." },
    'summonPack': { 'name': "Rudel rufen", 'desc': "Rufe {wolves} Wölfe und {bears} Bär, die {dur}s lang kämpfen." },
    'apexPredator': { 'name': "Spitzenjäger", 'desc': "Deine Bestien greifen {speed}% schneller an und verursachen +{dmg}% Schaden." },
    'spiritOfTheWild': { 'name': "Geist der Wildnis", 'desc': "Für {dur}s werden du und dein Rudel im Umkreis von {radius} m voll geheilt, verursacht +{atk}% Schaden und bewegt euch {move}% schneller." },
    'pyroclasm': { 'name': "Pyroklasmus", 'desc': "Feuer bricht an einem Punkt aus: {dmg}% Intelligenzschaden im Umkreis von {radius} m, brennt für {burn}% über {burnDur}s." },
    'elementalAttunement': { 'name': "Elementare Einstimmung", 'desc': "+{crit}% Zauber-Krit-Chance und +{dmg}% Schaden." },
    'stormcall': { 'name': "Sturmruf", 'desc': "Ein Sturm über {radius} m: {strikes} Blitzschläge mit je {dmg}% Intelligenzschaden, jeder betäubt für {stun}s." },
    'primordialSurge': { 'name': "Urgewalt-Woge", 'desc': "Die Elemente antworten dir: +{atk}% Schaden und +{haste}% Bewegungstempo für {dur}s." },
    'arcaneMastery': { 'name': "Arkane Meisterschaft", 'desc': "{cdr}% kürzere Abklingzeiten und {mana}% günstigere Zauber." },
    'elementalCataclysm': { 'name': "Elementare Katastrophe", 'desc': "Feuer und Eis zugleich im Umkreis von {radius} m: {dmg}% Intelligenzschaden, brennt für {burn}% über {burnDur}s und friert {freeze}s lang ein." },
    'soulRend': { 'name': "Seelenriss", 'desc': "Reiße die Seele eines Gegners heraus: {dmg}% Intelligenzschaden und {fear}s Furcht." },
    'graveBond': { 'name': "Grabesband", 'desc': "Deine Geister haben +{hp}% Gesundheit und +{dmg}% Schaden." },
    'spectralLegion': { 'name': "Geisterlegion", 'desc': "Erwecke bis zu {max} gefallene Gegner im Umkreis von {radius} m für {life}s als Geister." },
    'wailOfTheDamned': { 'name': "Klagen der Verdammten", 'desc': "Ein Klagen im Umkreis von {radius} m: {dmg}% Intelligenzschaden, {fear}s Furcht, und Gegner verursachen {weaken}% weniger Schaden für {dur}s." },
    'eternalVigil': { 'name': "Ewige Wache", 'desc': "{cdr}% kürzere Abklingzeiten und {reduce}% weniger erlittener Schaden." },
    'reapersHarvest': { 'name': "Ernte des Schnitters", 'desc': "Eine Ernte im Umkreis von {radius} m: {dmg}% Intelligenzschaden, du heilst {heal}% deiner Gesundheit für jeden getroffenen Gegner, und bis zu {max} gefallene Gegner erheben sich für {life}s als Geister." },
    'dragonFist': { 'name': "Drachenfaust", 'desc': "Ein drachenschneller Schlag mit {dmg}% Geschicklichkeitsschaden. Baut {chi} Chi auf." },
    'stillWaters': { 'name': "Stille Wasser", 'desc': "+{dodge}% Ausweichen und {reduce}% weniger erlittener Schaden." },
    'stormOfBlows': { 'name': "Sturm der Schläge", 'desc': "Ein Sturm von Schlägen im Umkreis von {radius} m: {hits} Treffer mit je {dmg}% Geschicklichkeitsschaden. Baut {chi} Chi auf." },
    'diamondBody': { 'name': "Diamantkörper", 'desc': "Ein Schild aus {shield}% deiner Gesundheit und {def}% weniger erlittener Schaden für {dur}s." },
    'zenMind': { 'name': "Zen-Geist", 'desc': "+{crit}% Krit-Chance und {cdr}% kürzere Abklingzeiten." },
    'celestialPalm': { 'name': "Himmlische Handfläche", 'desc': "Setze all dein Chi in einer Handfläche ein: {dmg}% Geschicklichkeitsschaden im Umkreis von {radius} m, +{per}% pro eingesetztem Chi, Gegner stürzen für {down}s." },
    'discordantChord': { 'name': "Misstönender Akkord", 'desc': "Ein schriller Akkord im Umkreis von {radius} m: {dmg}% Charismaschaden; Gegner verursachen {weaken}% weniger Schaden für {dur}s." },
    'bravura': { 'name': "Bravour", 'desc': "Lieder dauern {pct}% länger und Abklingzeiten sind {cdr}% kürzer." },
    'anthemOfWar': { 'name': "Kriegshymne", 'desc': "Ein Kriegslied für {dur}s: du und Verbündete im Umkreis von {radius} m verursacht +{dmg}% Schaden und bewegt euch {speed}% schneller." },
    'sirenSong': { 'name': "Sirenengesang", 'desc': "Ein betörendes Lied im Umkreis von {radius} m: {dmg}% Charismaschaden, und Gegner sind für {charm}s verzaubert." },
    'maestro': { 'name': "Maestro", 'desc': "+{dmg}% Schaden und Lieder dauern {pct}% länger." },
    'magnumOpus': { 'name': "Meisterwerk", 'desc': "Ein Lied von {dur}s: Verbündete im Umkreis von {radius} m erhalten +{buff}% Tempo, Schaden und Verteidigung. Der letzte Akkord verursacht {dmg}% Charismaschaden und verzaubert Gegner für {charm}s." },
    'earthsplitter': { 'name': "Erdspalter", 'desc': "Schlage auf den Boden: {dmg}% Stärke-Schaden im Umkreis von {radius} m, {stun}s Betäubung und ein harter Stoß." },
    'ironResolve': { 'name': "Eiserner Wille", 'desc': "+{hp}% maximale Gesundheit und {reduce}% weniger erlittener Schaden." },
    'guardiansVow': { 'name': "Schwur des Wächters", 'desc': "Ein Schild von {shield}% deiner Gesundheit und {def}% weniger erlittener Schaden für {dur}s." },
    'judgmentHammer': { 'name': "Richterhammer", 'desc': "Ein vernichtender Schlag für {dmg}% Stärke-Schaden: heilt dich um {heal}% deiner Gesundheit und schwächt den Gegner {dur}s lang um {weak}%." },
    'undyingBastion': { 'name': "Unsterbliche Bastion", 'desc': "+{block}% Blockchance und {reduce}% weniger Schaden unter 30% Gesundheit." },
    'crusadersWrath': { 'name': "Zorn des Kreuzritters", 'desc': "{dur}s lang: +{atk}% Schaden und {steal}% Lebensraub." },
    'phantomRush': { 'name': "Phantomansturm", 'desc': "Blinzle hinter einen Gegner: {dmg}% Geschick-Schaden, dann eine Blutung von {bleed}% über {dur}s." },
    'predatorsInstinct': { 'name': "Raubtierinstinkt", 'desc': "+{crit}% kritische Trefferchance und +{critDmg}% kritischer Schaden." },
    'bladeVortex': { 'name': "Klingenwirbel", 'desc': "Ein Sturm aus Klingen: {dmg}% Geschick-Schaden im Umkreis von {radius} m, {hits}-mal getroffen." },
    'veilOfNight': { 'name': "Schleier der Nacht", 'desc': "Verschwinde {dur}s lang mit +{haste}% Tempo; dein erster Schlag aus dem Schatten verursacht +{bonus}%." },
    'deathsLegacy': { 'name': "Vermächtnis des Todes", 'desc': "+{back}% Schaden bei Rückenangriffen und +{dodge}% Ausweichchance." },
    'execution': { 'name': "Hinrichtung", 'desc': "Ein tödlicher Streich für {dmg}% Geschick-Schaden, {exec}% mehr gegen Gegner unter {low}% Gesundheit." },
    'infernoWave': { 'name': "Infernowelle", 'desc': "Eine Feuerwelle: {dmg}% Intelligenz-Schaden im Umkreis von {radius} m und ein Brand von {burn}% über {burnDur}s." },
    'emberHeart': { 'name': "Glutherz", 'desc': "+{dmg}% Schaden, und deine Brände sind {burn}% stärker." },
    'sunSpear': { 'name': "Sonnenspeer", 'desc': "Ein Speer aus Sonnenlicht: {dmg}% Intelligenz-Schaden im Umkreis von {radius} m um das Ziel und ein Brand von {burn}% über {burnDur}s." },
    'ashenVeil': { 'name': "Aschenschleier", 'desc': "Ein Schild von {shield}% deiner Gesundheit für {dur}s, während Gegner im Umkreis von {radius} m {dmg}% Intelligenz-Schaden erleiden." },
    'moltenCore': { 'name': "Geschmolzener Kern", 'desc': "+{crit}% kritische Zaubertrefferchance und {cdr}% kürzere Abklingzeiten." },
    'supernova': { 'name': "Supernova", 'desc': "Nach {delay}s birst der Stern: {dmg}% Intelligenz-Schaden im Umkreis von {radius} m und ein Brand von {burn}% über {burnDur}s." },
    'standardBearer': { 'name': "Bannerträger", 'desc': "Diener im Umkreis von {radius} m heilen {heal}% ihrer Gesundheit und verursachen {dur}s lang +{atk}% Schaden." },
    'crownedPresence': { 'name': "Gekrönte Präsenz", 'desc': "+{dmg}% Schaden und +{hp}% Gesundheit deiner Diener." },
    'summonVanguard': { 'name': "Vorhut beschwören", 'desc': "Rufe {max} Wächter der Vorhut, die {dur}s lang kämpfen." },
    'decreeOfSilence': { 'name': "Dekret der Stille", 'desc': "Gegner im Umkreis von {radius} m sind {stun}s betäubt und {dur}s lang um {weak}% geschwächt." },
    'eternalCourt': { 'name': "Ewiger Hof", 'desc': "+{speed}% Angriffstempo und +{dmg}% Schaden deiner Diener; ein gefallener Diener heilt dich um {heal}%." },
    'imperialAscension': { 'name': "Kaiserlicher Aufstieg", 'desc': "{dur}s lang verursachen du und deine Diener im Umkreis von {radius} m +{atk}% Schaden und erleiden {def}% weniger." },
    'locked': "Gesperrt, bis der Dämonenkönig fällt.",
    'huntersMark': { 'name': "Jägermal", 'desc': "Ein heiliger Bolzen für {dmg}% Geschick-Schaden. {dur} s lang erleidet das Ziel {vuln}% mehr Schaden, ein Dämon {demon}% mehr." },
    'demonsBane': { 'name': "Dämonenbann", 'desc': "+{bane}% Schaden gegen Dämonen und {ward}% weniger Schaden von ihnen." },
    'silverVolley': { 'name': "Silbersalve", 'desc': "Silberbolzen entlang einer Linie: {dmg}% Geschick-Schaden, +{bane}% gegen Dämonen und markierte Feinde." },
    'skyfallLeap': { 'name': "Himmelssturz", 'desc': "Spring {air} s lang außer Reichweite, dann stürze herab: {dmg}% Stärke-Schaden im Umkreis von {radius} m, Feinde werden umgeworfen." },
    'dragonBlood': { 'name': "Drachenblut", 'desc': "+{boss}% Schaden gegen Bosse, +{hp}% maximale Gesundheit, und nichts stößt dich zurück." },
    'dragonLance': { 'name': "Drachenlanze", 'desc': "Ein Speerstoß entlang einer Linie: {dmg}% Geschick-Schaden an jedem Feind darin." },
    'hexTurret': { 'name': "Fluchgeschütz", 'desc': "Baue ein Geschütz für {dur} s. Jede Sekunde entzieht es dem nächsten Feind im Umkreis von {radius} m {dmg}% Technik-Schaden; du heilst {drain}% davon." },
    'soulForge': { 'name': "Seelenschmiede", 'desc': "+{hp}% maximale Gesundheit, {regen} Gesundheit pro Sekunde, und du erleidest {reduce}% weniger Schaden." },
    'hexBolt': { 'name': "Fluchbolzen", 'desc': "Zahle {hp}% Gesundheit: ein Bolzen für {dmg}% Technik-Schaden. Du heilst {heal}% davon, und der Feind richtet {dur} s lang {weak}% weniger Schaden an." },
    'tidalWave': { 'name': "Flutwelle", 'desc': "Eine Welle entlang einer Linie: {dmg}% Intelligenz-Schaden, Feinde zurückgeworfen und durchnässt ({slow}% langsamer für {dur} s)." },
    'seaborn': { 'name': "Meeresgeboren", 'desc': "+{bonus}% Schaden gegen unterkühlte Feinde, {reduce}% weniger erlittener Schaden, +{move}% Bewegungstempo." },
    'undertow': { 'name': "Sog", 'desc': "Ein Strudel für {dur} s: insgesamt {dmg}% Intelligenz-Schaden im Umkreis von {radius} m. Er zieht Feinde hinein und verlangsamt sie um {slow}%." },
    'bastionWall': { 'name': "Bastionswall", 'desc': "{dur} s lang muss jeder Feind im Umkreis von {radius} m dich angreifen, und du erleidest {def}% weniger. Dann verursacht Licht {dmg}% Stärke +{back}% der erlittenen Treffer." },
    'thousandCuts': { 'name': "Tausend Schnitte", 'desc': "Springe zwischen Feinden im Umkreis von {radius} m hin und her und triff {hits}-mal für je {dmg}% Geschicklichkeitsschaden. Ein Boss bekommt nur einen Treffer ab. Während du schneidest, kann dich nichts treffen." },
    'cinderSun': { 'name': "Aschesonne", 'desc': "Eine sterbende Sonne zerbricht über {dur} s: {meteors} brennende Splitter, jeder schlägt mit {dmg}% Intelligenzschaden ein." },
    'royalLegion': { 'name': "Königliche Legion", 'desc': "Rufe die Legion für {dur} s: {archers} Bogenschützen, {guards} Wachen und {mages} Kampfmagier." },
    'stoppedHour': { 'name': "Angehaltene Stunde", 'desc': "Halte die Stunde im Umkreis von {radius} m für {dur} s an. Läuft sie wieder, erleidet jeder Feind {dmg}% Intelligenzschaden." },
    'redCovenant': { 'name': "Roter Bund", 'desc': "Nimm {pct}% des Lebens jedes Feindes im Umkreis von {radius} m. Du heilst dich um {heal}% davon." },
    'orbitalLance': { 'name': "Orbitallanze", 'desc': "Eine Lichtlanze vom Himmel brennt, wohin du zielst: {dmg}% Fertigkeitsschaden über {dur} s." },
    'tectonicHeart': { 'name': "Tektonisches Herz", 'desc': "Das Herz der Erde bricht auf: {dmg}% Stärkeschaden an allem in der Nähe und Geröll, das {dur} s lang verlangsamt." },
    'eyeOfTheGale': { 'name': "Auge des Sturms", 'desc': "Ein Pfeilsturm für {dur} s: insgesamt {dmg}% Fertigkeitsschaden und {slow}% Verlangsamung." },
    'endlessWinter': { 'name': "Endloser Winter", 'desc': "Ein Winter ohne Ende bricht aus dir hervor: {dmg}% Intelligenzschaden im Umkreis von {radius} m, alle erstarren {freeze} s lang." },
    'dawnbreak': { 'name': "Morgenbruch", 'desc': "Werde für {dur} s zur Morgenröte: jede Sekunde {dmg}% Intelligenzschaden im Umkreis von {radius} m und {heal}% Heilung." },
    'alphasCall': { 'name': "Ruf des Alphas", 'desc': "{wolves} Wölfe folgen dem Ruf und laufen {dur} s mit dir. Das ganze Rudel verursacht +{dmg}% Schaden und ist {move}% schneller." },
    'prismStorm': { 'name': "Prismasturm", 'desc': "{dur} s lang toben die vier Elemente: {strikes} Schläge mit {dmg}% Intelligenz, die einander auslösen." },
    'ferryman': { 'name': "Fährmann", 'desc': "{dur} s lang erhebt sich jeder Feind, der in deiner Nähe fällt, als dein Geist, und Geister verursachen {atk}% mehr." },
    'unmovingMountain': { 'name': "Unerschütterlicher Berg", 'desc': "Verbrauche alles Chi: Ein Berg stürzt herab für {dmg}% Geschicklichkeitsschaden, +{per}% pro Chi, und wirft Feinde um." },
    'encore': { 'name': "Zugabe", 'desc': "Noch einmal für {dur} s (+{buff}% Tempo, Schaden, Verteidigung), dann der letzte Akkord: {dmg}% Charisma, Feinde bezaubert." },
    kind: {
      active: 'Aktiv',
      passive: 'Passiv'
    },
    cooldown: '{n}s Abklingzeit',
    mana: '{n} Mana',
    hpCost: '{n}% Leben',
    heat: '+{n} Hitze',
    aimed: 'Zum Zielen ziehen',
    shieldSlam: {
      name: 'Schildschlag',
      desc: 'Ramme das Ziel für {dmg}% Stärke-Schaden und betäube es für {stun}s.'
    },
    aegisAura: {
      name: 'Aegis-Aura',
      desc: '+{armor}% Rüstung, und erlittener physischer Schaden sinkt um {reduce}%.'
    },
    radiantStrike: {
      name: 'Strahlender Hieb',
      desc: 'Ein heiliger Hieb für {dmg}% Stärke-Schaden, der dich um {heal}% des verursachten Schadens heilt.'
    },
    fortitude: {
      name: 'Standhaftigkeit',
      desc: 'Ein Treffer über {hit}% deines Lebens gewährt für {dur}s einen Schild in Höhe von {shield}% davon. Einmal alle {icd}s.'
    },
    tauntingCry: {
      name: 'Spottschrei',
      desc: 'Gegner im Umkreis von {radius} m greifen dich {dur}s lang an. Solange erhältst du {def}% Verteidigung.'
    },
    holyBastion: {
      name: 'Heilige Bastion',
      desc: 'Unverwundbar für {dur}s. Angreifer bekommen {reflect}% ihres Schadens zurück.'
    },
    shadowstep: {
      name: 'Schattenschritt',
      desc: 'Erscheine hinter dem Ziel und stich für {dmg}% Geschick-Schaden in den Rücken.'
    },
    lethality: {
      name: 'Tödlichkeit',
      desc: '+{crit}% Kritische Chance und +{critDmg}% Kritischer Schaden.'
    },
    venomousBlade: {
      name: 'Giftklinge',
      desc: 'Für {dur}s vergiften deine Angriffe für {poison}% Geschick über {over}s, bis zu {stacks}-fach stapelbar.'
    },
    evasion: {
      name: 'Ausweichkunst',
      desc: '+{dodge}% Ausweichen. Ein Ausweichen gewährt {haste}% Hast für {dur}s.'
    },
    smokeBomb: {
      name: 'Rauchbombe',
      desc: 'Verschwinde für {dur}s. Dein nächster Angriff aus dem Verborgenen verursacht +{bonus}% Schaden.'
    },
    danceOfBlades: {
      name: 'Klingentanz',
      desc: 'Springe zwischen Gegnern im Umkreis von {radius} m hin und her und triff {hits}-mal für je {dmg}% Geschick-Schaden. Ein Boss bekommt nur einen Treffer ab. Beim Tanzen bist du nicht zu treffen.'
    },
    fireball: {
      name: 'Feuerball',
      desc: 'Ein Feuerball, der für {dmg}% Intelligenz-Schaden platzt und über {burnDur}s weitere {burn}% Brand verursacht.'
    },
    cauterize: {
      name: 'Ausbrennen',
      desc: 'Brennende Gegner fügen dir {reduce}% weniger Schaden zu.'
    },
    flamePillar: {
      name: 'Flammensäule',
      desc: 'Wo du hinzielst, bricht eine Feuersäule aus: {dmg}% Intelligenz-Schaden über {dur}s. Getroffene Gegner werden in die Luft geschleudert.'
    },
    pyromaniac: {
      name: 'Pyromane',
      desc: 'Ein kritischer Zaubertreffer verkürzt deine Feuer-Abklingzeiten um {cut}s.'
    },
    combustion: {
      name: 'Verpuffung',
      desc: 'Zünde jeden Brand im Umkreis von {radius} m: Jeder verursacht sofort {pct}% seines restlichen Schadens als Explosion.'
    },
    cataclysm: {
      name: 'Kataklysmus',
      desc: 'Rufe {meteors} Meteore über {dur}s herab. Jeder schlägt für {dmg}% Intelligenz-Schaden ein.'
    },
    royalGuard: {
      name: 'Königsgarde',
      desc: 'Beschwöre eine Wache, die an deiner Seite kämpft und für {dmg}% Charisma-Schaden zuschlägt. Bis zu {max} gleichzeitig.'
    },
    inspiringPresence: {
      name: 'Inspirierende Präsenz',
      desc: 'Deine Diener greifen {speed}% schneller an und haben {hp}% mehr Leben.'
    },
    commandFocus: {
      name: 'Angriffsbefehl',
      desc: 'Alle Diener stürmen auf das Ziel: +{move}% Lauftempo und +{atk}% Angriffstempo für {dur}s.'
    },
    sovereignsTribute: {
      name: 'Tribut des Souveräns',
      desc: '{share}% des Schadens, den du erleidest, geht auf deine Diener über.'
    },
    bannerOfVictory: {
      name: 'Siegesbanner',
      desc: 'Stelle für {dur}s ein Banner auf. Verbündete in der Nähe verursachen +{dmg}% Schaden und regenerieren {regen}% Leben pro Sekunde.'
    },
    armyOfTheRealm: {
      name: 'Heer des Reiches',
      desc: 'Beschwöre {archers} Bogenschützen, {guards} Wachen und einen Kampfmagier für {dur}s.'
    },
    temporalStasis: {
      name: 'Zeitstasis',
      desc: 'Friere das Ziel für {dur}s in der Zeit ein. Es kann nicht handeln und nicht verletzt werden.'
    },
    hasteField: {
      name: 'Hastfeld',
      desc: 'Für {dur}s laufen du und Verbündete in der Nähe {move}% schneller und greifen {speed}% schneller an.'
    },
    timeDistort: {
      name: 'Zeitverzerrung',
      desc: '{share}% des Schadens, den du erleidest, wird verzögert und stattdessen über {over}s verteilt.'
    },
    paradoxShift: {
      name: 'Paradoxwechsel',
      desc: 'Tausche den Platz mit dem Ziel. Es erleidet {dmg}% Intelligenz-Schaden, und Gegner ringsum sind {confuse}s lang verwirrt.'
    },
    entropy: {
      name: 'Entropie',
      desc: 'Jeder Zauber verkürzt deine Abklingzeiten um {cdr}%, bis zu {stacks}-fach stapelbar.'
    },
    chronoRewind: {
      name: 'Chrono-Rücklauf',
      desc: 'Kehre dorthin zurück, wo du vor {back}s standest, mit dem Leben und Mana von damals.'
    },
    sanguineFlask: {
      name: 'Blutflakon',
      desc: 'Wirf einen Flakon mit deinem eigenen Blut: {dmg}% Ausdauer-Schaden in einem Bereich, und die Rüstung bricht um {shred}% für {shredDur}s. Getroffene Gegner bluten.'
    },
    bloodTransmutation: {
      name: 'Bluttransmutation',
      desc: '{share}% des physischen Schadens, den du erleidest, kehrt als Mana zurück.'
    },
    essenceHarvest: {
      name: 'Essenzernte',
      desc: 'Sauge jeden Gegner im Umkreis von {radius} m für {dmg}% Intelligenz-Schaden aus. Du wirst um {heal}% davon geheilt.'
    },
    hemophilia: {
      name: 'Hämophilie',
      desc: 'Lebensentzug ist {drain}% stärker. Ein Treffer gegen einen blutenden Gegner heilt {heal}% deines Lebens.'
    },
    mutagenicRage: {
      name: 'Mutagene Raserei',
      desc: 'Für {dur}s: +{speed}% Angriffstempo, +{steal}% Lebensraub und +{move}% Lauftempo. Deine Treffer lassen Gegner bluten.'
    },
    philosophersCrucible: {
      name: 'Tiegel des Philosophen',
      desc: 'Eine Lache aus kochendem Blut für {dur}s: {dmg}% Intelligenz-Schaden an Gegnern darin, und sie heilt dich, solange du darin stehst.'
    },
    aetherPistol: {
      name: 'Ätherpistole',
      desc: 'Ein schneller Schuss für {dmg}% Technik-Schaden. Erzeugt {heat} Hitze.'
    },
    deployTurret: {
      name: 'Geschütz aufstellen',
      desc: 'Stelle ein Geschütz auf, das {dur}s lang für {dmg}% Technik-Schaden feuert. Bis zu {max} gleichzeitig.'
    },
    ventHeat: {
      name: 'Hitze ablassen',
      desc: 'Lass alle Hitze in einem Kegel ab: bis zu {dmg}% Technik-Schaden, je mehr Hitze, desto mehr Schaden.'
    },
    thermalOverload: {
      name: 'Thermische Überlast',
      desc: 'Überhitzt verursachen deine Schüsse +{crit}% Kritischen Schaden. Überhitzen sperrt deine Fähigkeiten trotzdem für {lock}s.'
    },
    orbitalBeam: {
      name: 'Orbitalstrahl',
      desc: 'Ein Strahl vom Himmel brennt dort, wo du hinzielst: {dmg}% Technik-Schaden über {dur}s.'
    },
    exoSuit: {
      name: 'Exo-Anzug',
      desc: 'Für {dur}s: +{armor}% Rüstung, und deine Angriffe werden zu Raketen, die {rocket}% Technik-Schaden in einem Bereich verursachen.'
    },
    stoneSpike: {
      name: 'Steinstachel',
      desc: 'Ein Stachel bricht unter dem Ziel hervor: {dmg}% Stärke-Schaden und {slow}% Verlangsamung für {dur}s.'
    },
    earthBarrier: {
      name: 'Erdbarriere',
      desc: 'Errichte für {dur}s eine Felswand. Nichts läuft oder schießt hindurch.'
    },
    seismicShock: {
      name: 'Seismischer Schock',
      desc: 'Schlag auf den Boden: {dmg}% Stärke-Schaden im Umkreis von {radius} m, Gegner gehen für {down}s zu Boden.'
    },
    earthenSkin: {
      name: 'Erdenhaut',
      desc: 'Erhalte Rüstung in Höhe von {armor}% deiner Stärke. Betäubungen auf dir sind {cut}% kürzer.'
    },
    petrify: {
      name: 'Versteinern',
      desc: 'Verwandle das Ziel für {dur}s in Stein. Wenn es sich freisprengt, erleidet es {vuln}% mehr Schaden.'
    },
    tectonicRupture: {
      name: 'Tektonischer Riss',
      desc: 'Reiß das Feld auf: {dmg}% Stärke-Schaden an allem in der Nähe, und Geröll, das für {dur}s verlangsamt.'
    },
    scales: 'Skaliert mit {attr}',
    shieldThrow: {
      name: 'Schildwurf',
      desc: 'Dein Schild prallt von {bounces} Gegnern ab: je {dmg}% Stärke-Schaden. Sie verursachen {dur}s lang {weak}% weniger.'
    },
    shieldShove: {
      name: 'Schildstoß',
      desc: 'Stoße alle vor dir für {dmg}% Stärke-Schaden. Sie fliegen zurück und brechen ab, was sie gerade tun.'
    },
    holyChains: {
      name: 'Heilige Ketten',
      desc: 'Ketten aus Licht ziehen jeden Gegner im Umkreis von {radius} m zu dir: {dmg}% Ausdauer-Schaden und {slow}% Verlangsamung.'
    },
    bulwark: {
      name: 'Bollwerk',
      desc: '+{block}% Blockchance. Jeder Block fügt dem Angreifer {back} Schaden zu.'
    },
    retribution: {
      name: 'Vergeltung',
      desc: '{dur}s lang müssen Gegner im Umkreis von {radius} m dich angreifen. Dann trifft Licht für {dmg}% Stärke +{back}% der erlittenen Treffer.'
    },
    unbreakable: {
      name: 'Unbeugsam',
      desc: 'Unter {hp}% Leben erleidest du {reduce}% weniger Schaden.'
    },
    starFan: {
      name: 'Sternenfächer',
      desc: 'Wirf {stars} Schattensterne im Fächer, jeder für {dmg}% Geschick-Schaden.'
    },
    grapplingHook: {
      name: 'Enterhaken',
      desc: 'Zieh das Ziel für {dmg}% Geschick-Schaden zu dir und verlangsame es {dur}s lang um {slow}%. Große Gegner ziehen dich hin.'
    },
    silentStrike: {
      name: 'Lautloser Stoß',
      desc: 'Rückenstiche verursachen +{backstab}% Schaden, und Gegner bemerken dich {notice}% später.'
    },
    shadowMark: {
      name: 'Schattenmal',
      desc: 'Das Ziel erleidet {dur}s lang {vuln}% mehr Schaden, und dein nächster Treffer auf irgendwen ist kritisch mit +{bonus}%.'
    },
    bladeRhythm: {
      name: 'Klingenrhythmus',
      desc: 'Kritische Treffer ziehen {cut}s von jeder Abklingzeit ab. +{speed}% Angriffstempo.'
    },
    nightshadeMist: {
      name: 'Nachtschattennebel',
      desc: 'Ein Giftnebel für {dur}s: bis zu {dmg}% Geschick-Schaden. Gegner darin sind {confuse}s lang verwirrt.'
    },
    firecracker: {
      name: 'Knallfrosch',
      desc: 'Heft dem Ziel einen Knallfrosch an. Nach {delay}s knallt er für {dmg}% Intelligenz-Schaden und setzt alles in der Nähe in Brand.'
    },
    fanTheFlames: {
      name: 'Flammen schüren',
      desc: 'Jeder Brand im Umkreis von {radius} m lodert {pct}% stärker auf und beginnt von vorn. Gegner im Umkreis von {push} m werden weggeschleudert.'
    },
    ringOfFire: {
      name: 'Feuerring',
      desc: 'Ein Flammenring steigt {dur}s lang auf: bis zu {dmg}% Intelligenz-Schaden. Gegner darin werden um {slow}% verlangsamt.'
    },
    everflame: {
      name: 'Ewige Flamme',
      desc: 'Deine Brände sind {burn}% stärker, und deine Zauber erhalten +{crit}% Kritische Chance.'
    },
    wildfire: {
      name: 'Lauffeuer',
      desc: 'Wird ein brennender Gegner besiegt, springen seine Flammen {dur}s lang auf jeden Gegner im Umkreis von {radius} m über.'
    },
    phoenixFlight: {
      name: 'Phönixflug',
      desc: 'Flieg als Phönix mit Feuerschweif: {dmg}% Intelligenz-Schaden, wo du landest. Heile {dur}s lang {regen}% pro Sekunde.'
    },
    callArchers: {
      name: 'Bogenschützen rufen',
      desc: 'Beschwöre einen Bogenschützen, der hinter dir für {dmg}% Charisma-Schaden schießt. Bis zu {max} gleichzeitig.'
    },
    royalRally: {
      name: 'Königlicher Sammelruf',
      desc: 'Deine Diener eilen an deine Seite und heilen {heal}% Leben. Ihr alle erhaltet {dur}s lang +{def}% Verteidigung.'
    },
    warMarshal: {
      name: 'Kriegsmarschall',
      desc: 'Deine Diener verursachen {dmg}% mehr Schaden.'
    },
    royalDecree: {
      name: 'Königserlass',
      desc: 'Gegner im Umkreis von {radius} m müssen sich verneigen: {stun}s betäubt, dann erleiden sie {dur}s lang {vuln}% mehr Schaden.'
    },
    loyalHearts: {
      name: 'Treue Herzen',
      desc: 'Fällt einer deiner Diener, heilst du {heal}% deines Lebens.'
    },
    summonChampion: {
      name: 'Champion beschwören',
      desc: 'Ruf den Champion des Reiches für {dur}s: ein riesiger Ritter mit {hp}% deines Lebens, der für {dmg}% Charisma zuschlägt.'
    },
    echoBolt: {
      name: 'Echoblitz',
      desc: 'Ein Zeitblitz für {dmg}% Intelligenz-Schaden. {delay}s später trifft er erneut für {echo}%.'
    },
    foresight: {
      name: 'Vorahnung',
      desc: 'Du siehst Schläge einen Moment früher kommen: +{dodge}% Ausweichen und {cdr}% kürzere Abklingzeiten.'
    },
    timeBubble: {
      name: 'Zeitblase',
      desc: 'Eine Blase aus langsamer Zeit für {dur}s: Gegner darin bewegen sich {slow}% langsamer und erleiden {dmg}% Intelligenz-Schaden.'
    },
    timeLoop: {
      name: 'Zeitschleife',
      desc: 'Nach {dur}s schnellt das Ziel dorthin zurück, wo es war: {dmg}% Intelligenz-Schaden plus {echo}% dessen, was es verloren hat.'
    },
    frozenMoment: {
      name: 'Erstarrter Moment',
      desc: 'Deine Angriffe haben eine Chance von {chance}%, den Gegner {dur}s lang in der Zeit einzufrieren.'
    },
    timeStop: {
      name: 'Zeitstopp',
      desc: 'Halte die Zeit im Umkreis von {radius} m für {dur}s an. Läuft sie weiter, erleidet jeder Gegner {dmg}% Intelligenz-Schaden.'
    },
    essenceWard: {
      name: 'Essenzschild',
      desc: 'Verwandle {hp}% deines Lebens für {dur}s in einen leuchtenden Schild, der {shield}% davon wert ist.'
    },
    vitalReserve: {
      name: 'Lebensreserve',
      desc: '+{hp}% maximales Leben, und du erhältst jede Sekunde {regen} Leben zurück.'
    },
    enfeeblingTonic: {
      name: 'Schwächetrank',
      desc: 'Wirf einen Trank: {dmg}% Intelligenz-Schaden in einem Bereich. Getroffene Gegner verursachen {dur}s lang {weak}% weniger Schaden.'
    },
    homunculus: {
      name: 'Homunkulus',
      desc: 'Braue aus {hp}% deines Lebens einen blubbernden Helfer für {dur}s. Braust du einen neuen, kehren {back}% seines Lebens zurück.'
    },
    adrenalCatalyst: {
      name: 'Adrenalin-Katalysator',
      desc: 'Je weniger Leben du hast, desto mehr Schaden verursachst du: bis zu +{dmg}% bei {low}% Leben oder weniger.'
    },
    grandTransmutation: {
      name: 'Große Transmutation',
      desc: 'Verwandle {pct}% des Lebens von Gegnern im Umkreis von {radius} m in Essenz. Du heilst dich um {heal}% davon.'
    },
    rocketJump: {
      name: 'Raketensprung',
      desc: 'Heb ab und lande, wo du zielst: {dmg}% Technik-Schaden im Umkreis von {radius} m. Erzeugt {heat} Hitze.'
    },
    coolantLoop: {
      name: 'Kühlkreislauf',
      desc: 'Hitze sinkt {cool}% schneller, und deine Fähigkeiten erzeugen {cut}% weniger davon.'
    },
    shockGrenade: {
      name: 'Schockgranate',
      desc: 'Wirf eine Granate: {dmg}% Technik-Schaden und {stun}s Betäubung im Umkreis von {radius} m. Erzeugt {heat} Hitze.'
    },
    precisionOptics: {
      name: 'Präzisionsoptik',
      desc: '+{crit}% Kritische Chance. Deine Schüsse durchdringen {pierce} zusätzlichen Gegner.'
    },
    arcCoil: {
      name: 'Bogenspule',
      desc: 'Ein Blitz trifft das Ziel und springt dann auf {jumps} weitere Gegner: je {dmg}% Technik-Schaden. Erzeugt {heat} Hitze.'
    },
    thermalPlating: {
      name: 'Thermopanzerung',
      desc: 'Solange deine Hitze bei {heat} oder mehr liegt, erleidest du {reduce}% weniger Schaden.'
    },
    boulderRoll: {
      name: 'Rollender Fels',
      desc: 'Roll einen Felsbrocken nach vorn: {dmg}% Stärke-Schaden an allem auf seinem Weg, das {down}s lang zu Boden geht.'
    },
    bedrock: {
      name: 'Grundgestein',
      desc: 'Nichts kann dich zurückstoßen, umwerfen oder in die Luft schleudern. +{hp}% maximales Leben.'
    },
    sinkhole: {
      name: 'Erdloch',
      desc: 'Der Boden sinkt ein und zieht Gegner {dur}s lang hinein, dann stürzt er ein: {dmg}% Stärke-Schaden.'
    },
    mountainBreaker: {
      name: 'Bergbrecher',
      desc: '+{boss}% Schaden gegen Bosse und +{armor}% Rüstung.'
    },
    geodeShell: {
      name: 'Geodenpanzer',
      desc: 'Eine Kristallhülle absorbiert {dur}s lang {shield}% deines Lebens und platzt dann für bis zu {dmg}% Stärke-Schaden.'
    },
    crumble: {
      name: 'Zerbröckeln',
      desc: 'Du verursachst {dmg}% mehr Schaden an Gegnern, die verlangsamt, am Boden oder zu Stein verwandelt sind.'
    },
    galeArrow: {
      name: 'Böenpfeil',
      desc: 'Ein Pfeil auf einer Windböe: {dmg}% Geschick-Schaden, und das Ziel wird zurückgestoßen.'
    },
    fleetfoot: {
      name: 'Leichtfuß',
      desc: '+{move}% Lauftempo und +{dodge}% Ausweichen.'
    },
    zephyrDash: {
      name: 'Zephirsprint',
      desc: 'Sprinte bis zu {dist} m dorthin, wo du zielst, und lauf dann {dur}s lang {move}% schneller.'
    },
    piercingGale: {
      name: 'Durchdringende Böe',
      desc: 'Ein Pfeil, der jeden Gegner in einer Linie durchschlägt: {dmg}% Geschick-Schaden und {dur}s lang {slow}% Verlangsamung.'
    },
    cycloneSnare: {
      name: 'Wirbelfalle',
      desc: 'Ein Wirbelwind zieht {dur}s lang Gegner in sein Auge und verursacht {dmg}% Technik-Schaden.'
    },
    keenEye: {
      name: 'Scharfes Auge',
      desc: '+{critDmg}% Kritischer Schaden. Deine Schüsse durchschlagen {pierce} Gegner mehr.'
    },
    updraftLeap: {
      name: 'Aufwindsprung',
      desc: 'Eine Böe schleudert Gegner im Umkreis von {radius} m in die Luft: {dmg}% Geschick-Schaden. Du springst {leap} m weg.'
    },
    swiftDraw: {
      name: 'Schneller Zug',
      desc: 'Du greifst {speed}% schneller an, und deine Abklingzeiten sind {cdr}% kürzer.'
    },
    arrowStorm: {
      name: 'Pfeilsturm',
      desc: '{dur}s lang regnen Pfeile auf das Gebiet: insgesamt {dmg}% Technik-Schaden und {slow}% Verlangsamung.'
    },
    galeSpirits: {
      name: 'Windgeister',
      desc: 'Windgeister fliegen {dur}s lang mit dir und schießen {shots} Pfeile mit {dmg}% Technik-Schaden. +{move}% Lauftempo.'
    },
    skyHunter: {
      name: 'Himmelsjäger',
      desc: '+{boss}% Schaden gegen Bosse und +{crit}% Kritische Chance.'
    },
    skyrender: {
      name: 'Himmelsreißer',
      desc: 'Ein Sturmpfeil reißt eine Schneise: {dmg}% Geschick-Schaden an allen in der Linie, die hoch und zur Seite fliegen.'
    },
    frostCleave: {
      name: 'Frosthieb',
      desc: 'Schwing deine Eisklinge vor dir: {dmg}% Stärke-Schaden und {dur}s lang {slow}% Verlangsamung.'
    },
    rimeLance: {
      name: 'Raureiflanze',
      desc: 'Wirf eine Eislanze für {dmg}% Intelligenz-Schaden. Sie verlangsamt {dur}s lang um {slow}%.'
    },
    wintersBite: {
      name: 'Winterbiss',
      desc: 'Deine Angriffe verlangsamen den Gegner {dur}s lang um {slow}%.'
    },
    frostArmor: {
      name: 'Frostrüstung',
      desc: 'Eisrüstung fängt {dur}s lang {shield}% Intelligenz an Schaden ab. Gegner in deiner Nähe werden um {slow}% verlangsamt.'
    },
    glacialCharge: {
      name: 'Gletscheransturm',
      desc: 'Stürm auf das Ziel zu: {dmg}% Stärke-Schaden, und es friert {freeze}s lang ein.'
    },
    frozenHeart: {
      name: 'Gefrorenes Herz',
      desc: '+{hp}% max. Leben, und jeder Schaden, den du erleidest, sinkt um {reduce}%.'
    },
    rimeField: {
      name: 'Raureiffeld',
      desc: '{dur}s lang eisiger Boden: {dmg}% Intelligenz-Schaden. Unterkühlte Gegner darin frieren {freeze}s lang ein.'
    },
    frostShatter: {
      name: 'Frostbruch',
      desc: '{dmg}% Stärke-Schaden im Umkreis von {radius} m: +{chilled}% gegen verlangsamte, +{frozen}% gegen eingefrorene Gegner.'
    },
    shatterpoint: {
      name: 'Bruchpunkt',
      desc: 'Du verursachst {bonus}% mehr Schaden an verlangsamten und eingefrorenen Gegnern.'
    },
    avalancheLeap: {
      name: 'Lawinensprung',
      desc: 'Spring dorthin, wo du zielst, und lande wie eine Lawine: {dmg}% Stärke-Schaden, und Gegner gehen zu Boden.'
    },
    iceborn: {
      name: 'Eisgeboren',
      desc: 'Nichts stößt oder schleudert dich. Betäubungen auf dir sind {cut}% kürzer.'
    },
    absoluteZero: {
      name: 'Absoluter Nullpunkt',
      desc: 'Winter bricht aus dir hervor: {dmg}% Intelligenz-Schaden im Umkreis von {radius} m, und alle frieren {freeze}s lang ein.'
    },
    sunbolt: {
      name: 'Sonnenblitz',
      desc: 'Ein Sonnenstrahl für {dmg}% Intelligenz-Schaden. Das geblendete Ziel verursacht {dur}s lang {weaken}% weniger.'
    },
    mendingLight: {
      name: 'Heilendes Licht',
      desc: 'Heile sofort {heal}% Charisma, dann {dur}s lang {regen}% deines Lebens pro Sekunde.'
    },
    kindledHope: {
      name: 'Entfachte Hoffnung',
      desc: 'Jede Heilung, die du erhältst, ist {heal}% stärker.'
    },
    lanceOfLight: {
      name: 'Lichtlanze',
      desc: 'Ein Lichtstrahl: {dmg}% Intelligenz-Schaden in einer Linie. Heile {heal}% Leben pro getroffenem Gegner.'
    },
    dawnShield: {
      name: 'Morgenschild',
      desc: 'Entferne alle schlechten Effekte von dir und erhalte {dur}s lang einen Schild aus {shield}% Charisma.'
    },
    haloWard: {
      name: 'Heiligenschein',
      desc: 'Jeder Schaden, den du erleidest, sinkt um {reduce}%.'
    },
    dawnSanctuary: {
      name: 'Morgenrot-Heiligtum',
      desc: '{dur}s lang heiliger Boden: heilt dich um {heal}% Charisma pro Sekunde, Gegner erleiden {dmg}% Intelligenz.'
    },
    blindingFlash: {
      name: 'Blendblitz',
      desc: 'Ein Lichtblitz: Gegner im Umkreis von {radius} m fliehen {fear}s lang und verursachen {dur}s lang {weaken}% weniger.'
    },
    guardianLight: {
      name: 'Schutzlicht',
      desc: 'Ein Schlag, der dich besiegen würde, lässt dich mit 1 Leben zurück, {dur}s lang unberührbar. Einmal alle {icd}s.'
    },
    sunfall: {
      name: 'Sonnenfall',
      desc: 'Eine Säule aus Sonnenlicht fällt auf das Ziel: {dmg}% Intelligenz-Schaden. Gegner erleiden {dur}s lang {vuln}% mehr.'
    },
    searingLight: {
      name: 'Sengendes Licht',
      desc: '+{crit}% Kritische Zauberchance und +{critDmg}% Kritischer Schaden.'
    },
    haloOfDawn: {
      name: 'Schein der Morgenröte',
      desc: 'Leuchte {dur}s lang: jede Sekunde {dmg}% Intelligenz-Schaden im Umkreis von {radius} m, und du heilst {heal}% Leben.'
    },
    callWolf: {
      name: 'Wolf rufen',
      desc: 'Ein Geisterwolf schließt sich dir an und beißt für {dmg}% Charisma-Schaden. Bis zu {max} gleichzeitig.'
    },
    wolfPounce: {
      name: 'Wolfssprung',
      desc: 'Deine Wölfe springen das Ziel an: je {dmg}% Charisma-Schaden, und es geht {down}s lang zu Boden.'
    },
    wildKinship: {
      name: 'Wilde Verwandtschaft',
      desc: 'Deine Gefährten haben {hp}% mehr Leben und verursachen {dmg}% mehr Schaden.'
    },
    callHawk: {
      name: 'Falke rufen',
      desc: 'Ein Falke stößt auf das Ziel herab: {dmg}% Charisma-Schaden, und es erleidet {dur}s lang {vuln}% mehr. Bleibt {life}s.'
    },
    callBear: {
      name: 'Bär rufen',
      desc: 'Ein Geisterbär schließt sich dir an. Er trifft für {dmg}% Schaden und hält Gegner beschäftigt. Bis zu {max}.'
    },
    thickHide: {
      name: 'Dickes Fell',
      desc: '+{hp}% max. Leben und +{regen} Lebensregeneration pro Sekunde.'
    },
    packBond: {
      name: 'Rudelband',
      desc: 'Du und Gefährten im Umkreis von {radius} m regeneriert {dur}s lang {regen}% Leben pro Sekunde und erhaltet {def}% Verteidigung.'
    },
    spiritStampede: {
      name: 'Geisterherde',
      desc: 'Eine Herde Geistertiere stürmt los: {dmg}% Charisma-Schaden in einer Linie, und Gegner gehen zu Boden.'
    },
    packTactics: {
      name: 'Rudeltaktik',
      desc: 'Du verursachst {bonus}% mehr Schaden pro Gefährte bei dir, bis zu {max}.'
    },
    alphaHowl: {
      name: 'Alphageheul',
      desc: 'Deine Gefährten heilen {heal}% und kämpfen {dur}s lang {rage}% härter. Gegner in deiner Nähe fliehen.'
    },
    leaderOfThePack: {
      name: 'Leittier',
      desc: 'Deine Gefährten greifen {speed}% schneller an und verursachen {dmg}% mehr Schaden.'
    },
    wildHunt: {
      name: 'Wilde Jagd',
      desc: '{wolves} weitere Wölfe laufen {dur}s lang mit dir. Das ganze Rudel verursacht +{dmg}% Schaden und ist {move}% schneller.'
    },
    prismBolt: {
      name: 'Prismablitz',
      desc: 'Ein Geschoss für {dmg}% Intelligenz-Schaden: Frost, wenn das Ziel brennt, sonst Feuer. Beide lösen einander aus.'
    },
    elementalHarmony: {
      name: 'Elementare Harmonie',
      desc: 'Deine Reaktionen (Schmelzen, Dampf, Zersplittern, Überladung, Kristall) sind {pct}% stärker.'
    },
    frostLance: {
      name: 'Frostlanze',
      desc: 'Eis durch eine Linie: {dmg}% Intelligenz-Schaden und {dur}s lang {slow}% Verlangsamung. Brennende Gegner dampfen.'
    },
    chainSpark: {
      name: 'Kettenfunke',
      desc: 'Ein Blitz für {dmg}% Intelligenz, der auf {jumps} weitere Gegner überspringt. Zersplittert Eis, überlädt Feuer.'
    },
    smolderingCore: {
      name: 'Glimmender Kern',
      desc: 'Deine Brände verursachen {burn}% mehr Schaden, und du hast {mana} mehr Mana.'
    },
    rollingBoulder: {
      name: 'Rollender Brocken',
      desc: 'Ein Felsbrocken rollt los: {dmg}% Intelligenz-Schaden, {down}s am Boden. Markierte Gegner geben dir einen Schild.'
    },
    thunderSnow: {
      name: 'Donnerschnee',
      desc: '{dur}s lang Schneesturm: {dmg}% Intelligenz-Frostschaden und jede Sekunde ein Blitz für {bolt}%.'
    },
    spellweave: {
      name: 'Zauberweben',
      desc: '+{crit}% Kritische Zauberchance, und deine Fähigkeiten kosten {mana}% weniger Mana.'
    },
    prismaticNova: {
      name: 'Prismanova',
      desc: 'Triff alles im Umkreis von {radius} m für {dmg}% Intelligenz, jeweils mit dem Element, auf das es reagiert.'
    },
    prismaticWard: {
      name: 'Prismaschutz',
      desc: 'Du erleidest {reduce}% weniger Schaden und hast {hp}% mehr Leben.'
    },
    frostfireComet: {
      name: 'Frostfeuer-Komet',
      desc: 'Ein Komet aus Feuer und Eis: {dmg}% Intelligenz-Schaden. Gegner brennen danach und sind verlangsamt.'
    },
    elementalConvergence: {
      name: 'Elementare Konvergenz',
      desc: '{dur}s lang wechseln sich vier Elemente ab: {strikes} Treffer mit {dmg}% Intelligenz, die einander auslösen.'
    },
    wispBolt: {
      name: 'Irrlichtblitz',
      desc: 'Ein Irrlicht für {dmg}% Intelligenz-Schaden. Ein Gegner, den es besiegt, erhebt sich als dein Geist.'
    },
    kindredSpirits: {
      name: 'Verwandte Geister',
      desc: 'Deine Geister und Diener haben {hp}% mehr Leben und greifen {speed}% schneller an.'
    },
    callTheFallen: {
      name: 'Ruf der Gefallenen',
      desc: 'Bis zu {max} Gegner, die gerade im Umkreis von {radius} m gefallen sind, erheben sich als deine Geister.'
    },
    soulBond: {
      name: 'Seelenband',
      desc: 'Freunde dich mit einem Gegner an: Zu {chance}% ({low}%, wenn verletzt) folgt er dir als Geist. Sonst {dmg}% Schaden.'
    },
    restlessSouls: {
      name: 'Ruhelose Seelen',
      desc: 'Ein Gegner, den du besiegst, erhebt sich mit {chance}% Chance als dein Geist.'
    },
    spiritLantern: {
      name: 'Geisterlaterne',
      desc: 'Eine Laterne für {dur}s: Gegner in ihrem Licht erleiden {dmg}% Intelligenz, Freunde heilen, Gefallene erheben sich.'
    },
    hauntingWail: {
      name: 'Spukgeheul',
      desc: 'Ein gespenstisches BUH: {dmg}% Intelligenz-Schaden im Umkreis von {radius} m, und Gegner rennen {fear}s lang weg.'
    },
    wardensVigil: {
      name: 'Wächterwache',
      desc: 'Deine Geister und Diener verursachen {dmg}% mehr Schaden, und du erleidest {reduce}% weniger.'
    },
    releaseSouls: {
      name: 'Seelen freilassen',
      desc: 'Deine Geister kehren in Lichtblitzen heim: je {dmg}% Intelligenz ringsum und je {heal}% Leben zurück.'
    },
    lanternKeeper: {
      name: 'Laternenhüter',
      desc: '{cdr}% kürzere Abklingzeiten, und deine Fähigkeiten kosten {mana}% weniger Mana.'
    },
    wispSwarm: {
      name: 'Irrlichtschwarm',
      desc: '{wisps} Irrlichter stürzen sich auf Gegner im Gebiet: insgesamt {dmg}% Intelligenz. Wen sie besiegen, der erhebt sich.'
    },
    processionOfSouls: {
      name: 'Seelenprozession',
      desc: '{dur}s lang erhebt sich jeder Gegner, der in deiner Nähe fällt, als dein Geist, und Geister verursachen {atk}% mehr.'
    },
    palmStrike: {
      name: 'Handflächenstoß',
      desc: 'Ein schneller Handflächenstoß für {dmg}% Geschick-Schaden, der den Gegner zurückstößt. Baut {chi} Chi auf.'
    },
    ironBody: {
      name: 'Eiserner Körper',
      desc: 'Erlittener physischer Schaden sinkt um {reduce}%, und du hast {hp}% mehr Leben.'
    },
    flyingKick: {
      name: 'Flugtritt',
      desc: 'Flieg auf das Ziel zu und tritt für {dmg}% Geschick-Schaden zu; Gegner im Weg erleiden {path}%. Baut {chi} Chi auf.'
    },
    tigerStance: {
      name: 'Tigerhaltung',
      desc: '{dur}s lang: +{dmg}% Schaden und +{speed}% Angriffstempo. Beendet die Kranichhaltung.'
    },
    craneStance: {
      name: 'Kranichhaltung',
      desc: '{dur}s lang: +{def}% Verteidigung, und du heilst {regen}% deines Lebens pro Sekunde. Beendet die Tigerhaltung.'
    },
    flowingFists: {
      name: 'Fließende Fäuste',
      desc: 'Deine Angriffe bauen mit {chance}% Chance Chi auf.'
    },
    hundredFists: {
      name: 'Hundert Fäuste',
      desc: 'Ein Hagel aus {hits} Schlägen für insgesamt {dmg}% Geschick-Schaden. Baut {chi} Chi auf.'
    },
    risingDragon: {
      name: 'Aufsteigender Drache',
      desc: 'Setz alles Chi für einen Aufwärtshaken ein: {dmg}% Geschick-Schaden, +{per}% pro Chi. Der Gegner fliegt hoch.'
    },
    cranesGrace: {
      name: 'Kranichanmut',
      desc: '+{dodge}% Ausweichen, und Betäubungen und Niederwürfe auf dir sind {cut}% kürzer.'
    },
    whirlwindKick: {
      name: 'Wirbeltritt',
      desc: 'Tritt alles im Umkreis von {radius} m zweimal für insgesamt {dmg}% Geschick-Schaden. Baut bis zu {chi} Chi auf.'
    },
    tigersFury: {
      name: 'Tigerzorn',
      desc: '+{crit}% Kritische Chance und +{speed}% Angriffstempo.'
    },
    mountainPalm: {
      name: 'Berghand',
      desc: 'Setz alles Chi ein: Eine Riesenhand fällt für {dmg}% Geschick-Schaden, +{per}% pro Chi, und wirft Gegner zu Boden.'
    },
    sharpNote: {
      name: 'Schriller Ton',
      desc: 'Ein schriller Ton für {dmg}% Charisma-Schaden. Der Gegner verursacht {dur}s lang {weaken}% weniger Schaden.'
    },
    stagePresence: {
      name: 'Bühnenpräsenz',
      desc: 'Deine Fähigkeiten kosten {mana}% weniger Mana, und du bist {move}% schneller.'
    },
    marchingSong: {
      name: 'Marschlied',
      desc: 'Ein Lied für {dur}s: Du und Verbündete im Umkreis von {radius} m lauft {move}% und greift {speed}% schneller an.'
    },
    lullaby: {
      name: 'Wiegenlied',
      desc: 'Eine sanfte Melodie in einem Kegel: Jeder Gegner, den sie erreicht, schläft {dur}s lang ein.'
    },
    longRefrain: {
      name: 'Langer Refrain',
      desc: 'Deine Lieder halten {pct}% länger.'
    },
    balladOfValor: {
      name: 'Ballade der Tapferkeit',
      desc: 'Ein Lied für {dur}s: Du und Verbündete im Umkreis von {radius} m verursacht {dmg}% mehr Schaden und erhaltet {def}% Verteidigung.'
    },
    charmingSerenade: {
      name: 'Betörende Serenade',
      desc: 'Betöre das Ziel und Gegner im Umkreis von {radius} m: {dur}s lang kämpfen sie gegeneinander.'
    },
    virtuoso: {
      name: 'Virtuose',
      desc: '{cdr}% kürzere Abklingzeiten und +{critDmg}% Kritischer Schaden.'
    },
    hymnOfMending: {
      name: 'Hymne der Heilung',
      desc: 'Entfernt schlechte Effekte, dann heilen du und Verbündete im Umkreis von {radius} m {dur}s lang {regen}% Leben pro Sekunde.'
    },
    crescendo: {
      name: 'Crescendo',
      desc: 'Eine Schallwelle im Umkreis von {radius} m: {dmg}% Charisma-Schaden, +{per}% für jedes Lied, das du spielst.'
    },
    standingOvation: {
      name: 'Stehende Ovationen',
      desc: '+{dmg}% Schaden, und du erleidest {reduce}% weniger Schaden.'
    },
    grandFinale: {
      name: 'Großes Finale',
      desc: 'Spiel {dur}s lang alles (+{buff}% Tempo, Schaden, Verteidigung), dann ein letzter Akkord: {dmg}% Charisma, Gegner betört.'
    }
  },
  slot: {
    main: 'Haupthand',
    off: 'Nebenhand',
    head: 'Kopf',
    body: 'Rüstung',
    hands: 'Hände',
    feet: 'Füße',
    trinket: 'Schmuck'
  },
  tier: {
    '7': 'Mythisch',
    '1': 'Gewöhnlich',
    '2': 'Ungewöhnlich',
    '3': 'Selten',
    '4': 'Episch',
    '5': 'Heroisch',
    '6': 'Legendär'
  },
  weapon: {
    melee: 'Nahkampf · skaliert mit {attr}',
    ranged: 'Fernkampf · skaliert mit {attr}',
    magic: 'Magie · skaliert mit {attr}',
    hit: 'Schaden pro Treffer',
    dps: '{n} pro Sekunde'
  },
  source: {
    gift: "In der ersten Truhe in {zone} gefunden.",
    'siege': "In der Belagerung von Bastionsfurt errungen.",
    'infernal': "Ein höllischer Zwilling: erbeutet im besetzten Gebiet {zone} oder von einem Schmied geschmiedet.",
    arena: 'Im Kolosseum als Preis erkämpft.',
    smith: 'In einer Schmiede geschmiedet.',
    mob: 'Beute von Monstern. Gebiet: {zone}.',
    chest: 'Aus Truhen. Gebiet: {zone}.',
    boss: 'Beute vom Boss. Gebiet: {zone}.',
    secret: 'In einer geheimen Truhe versteckt. Gebiet: {zone}.'
  },
  mod: {
    'demonBane': "+{n}% Schaden gegen Dämonen",
    'demonLeech': "{n}% des Schadens an Dämonen heilt dich",
    'beastBane': "+{n}% Schaden gegen mythische Bestien",
    'fireWard': "{n}% weniger erlittener Feuerschaden",
    'shadowWard': "{n}% weniger erlittener Schattenschaden",
    'demonWard': "{n}% weniger Schaden von Dämonen",
    'pylonBreaker': "+{n}% Schaden gegen Dämonenpylone",
    'glassFinder': "{n}% Chance, dass ein erschlagener Dämon zusätzliches Dämonenglas hinterlässt",
    'waterWalk': "Wasser verlangsamt dich nicht",
    str: '+{n} Stärke',
    dex: '+{n} Geschick',
    int: '+{n} Intelligenz',
    end: '+{n} Ausdauer',
    skl: '+{n} Technik',
    cha: '+{n} Charisma',
    allAttrs: '+{n} auf jedes Attribut',
    strOrDex: '+{n} Stärke oder Geschick, je nachdem, was höher ist',
    armor: '{n} Rüstung',
    armorPct: '+{n}% Rüstung',
    armorFromStr: 'Rüstung aus Stärke: +{n}%',
    block: '+{n}% Blockchance',
    dodge: '+{n}% Ausweichen',
    damageReduction: '+{n}% Schadensreduktion',
    physReduction: '{n}% weniger physischer Schaden erlitten',
    maxHp: '+{n} max. Leben',
    maxHpPct: '+{n}% max. Leben',
    maxMana: '+{n} max. Mana',
    hpRegen: '+{n} Leben pro Sekunde',
    stunDurationCut: 'Betäubungen auf dir sind {n}% kürzer',
    damagePct: '+{n}% verursachter Schaden',
    critChance: '+{n}% Kritische Chance',
    critDamage: '+{n}% Kritischer Schaden',
    spellCrit: '+{n}% Kritische Zauberchance',
    attackSpeed: '+{n}% Angriffstempo',
    moveSpeed: '+{n}% Lauftempo',
    cdr: 'Abklingzeiten sind {n}% kürzer',
    manaDiscount: 'Zauber kosten {n}% weniger Mana',
    lifesteal: '+{n}% Lebensraub bei jedem Schaden',
    physLifesteal: '+{n}% Lebensraub bei physischen Treffern',
    lifeDrainPct: 'Lebensentzug ist {n}% stärker',
    bossDamage: '+{n}% Schaden gegen Bosse',
    backstab: '+{n}% Schaden von hinten',
    minionDamage: 'Diener verursachen +{n}% Schaden',
    minionAttackSpeed: 'Diener greifen {n}% schneller an',
    minionHp: 'Diener haben +{n}% Leben',
    burnOnHit: 'Angriffe verursachen einen Brand von {n} Schaden',
    freezeOnHit: 'Angriffe frieren mit {n}% Chance ein',
    pierce: 'Schüsse durchschlagen {n} weitere Gegner',
    critCooldown: 'Kritische Treffer verkürzen alle Abklingzeiten um {n}s',
    extraBlastEvery: 'Alle {n} Schüsse eine zusätzliche Energiesalve',
    reflectOnBlock: 'Ein Block wirft {n} Schaden zurück',
    fatalSave: 'Tödlicher Schaden macht dich stattdessen {n}s lang unverwundbar (einmal alle 120s)',
    knockbackImmune: 'Immun gegen Rückstoß',
    heatBuildCut: 'Hitze baut sich {n}% langsamer auf',
    heatDissipation: 'Hitze sinkt {n}% schneller',
    flaskDamage: 'Blutflakon verursacht +{n}% Schaden',
    igniteBonus: 'Feuerzauber brennen {n}% stärker',
    stealthy: 'Bewegt sich lautlos: Gegner bemerken dich aus {n}% geringerer Entfernung',
    fortitude: 'Schwere Treffer gewähren einen Schild von {n}% Leben',
    evasionHaste: 'Ein Ausweichen gewährt {n}% Hast',
    cauterize: 'Brennende Gegner fügen dir {n}% weniger Schaden zu',
    pyromaniac: 'Kritische Zauber verkürzen Feuer-Abklingzeiten um {n}s',
    tribute: 'Diener übernehmen {n}% deines Schadens',
    timeDistort: '{n}% des erlittenen Schadens wird verzögert',
    entropy: 'Zauber verkürzen Abklingzeiten um {n}%',
    bloodToMana: '{n}% des erlittenen physischen Schadens kehrt als Mana zurück',
    bleedHeal: 'Ein Treffer gegen einen blutenden Gegner heilt {n}% Leben',
    overheatCrit: '+{n}% Kritischer Schaden, solange überhitzt',
    lowHealthDamage: 'Bis zu +{n}% Schaden, je weiter deine Gesundheit sinkt',
    heatArmor: '{n}% weniger erlittener Schaden, solange die Hitze mindestens halb voll ist',
    crumble: '+{n}% Schaden gegen verlangsamte, niedergeworfene oder versteinerte Gegner',
    lastStand: '{n}% weniger erlittener Schaden unter 30% Gesundheit',
    wildfire: 'Ein brennender Gegner, der fällt, setzt Feinde im Umkreis von {n} m in Brand',
    loyalty: 'Ein gefallener Diener heilt dich um {n}% Gesundheit',
    chillOnHit: 'Normale Treffer verlangsamen 2 s lang um {n}%',
    chillDamage: '+{n}% Schaden gegen verlangsamte oder gefrorene Gegner',
    healPower: 'Heilung, die du erhältst, ist {n}% stärker',
    packDamage: '+{n}% Schaden für jeden lebenden Gefährten (bis zu 4)',
    reactionDamage: 'Elementreaktionen sind {n}% stärker',
    soulRise: 'Besiegte Gegner erheben sich mit {n}% Chance als dein Geist',
    chiOnHit: 'Angriffe bauen mit {n}% Chance Chi auf',
    songLength: 'Lieder halten {n}% länger'
  },
  item: {
    'chimeraMane': { 'name': "Chimärenmähne" },
    'triFang': { 'name': "Dreizahn" },
    'warchiefsLongbowGun': { 'name': "Langbogenbüchse des Kriegshäuptlings" },
    'hoofbreakerGreaves': { 'name': "Hufbrecher-Beinschienen" },
    'eyeOfTheDeep': { 'name': "Auge der Tiefe" },
    'beamSplitter': { 'name': "Strahlenspalter" },
    'riddleCrown': { 'name': "Rätselkrone" },
    'sandglassWand': { 'name': "Sanduhrstab" },
    'leviathanScale': { 'name': "Leviathanschuppe" },
    'tidecallerStaff': { 'name': "Gezeitenrufer-Stab" },
    'hydraScaleGauntlets': { 'name': "Hydraschuppen-Panzerhandschuhe" },
    'manyHeadedFlail': { 'name': "Vielköpfiger Flegel" },
    'heartOfTheElderDragon': { 'name': "Herz des Uralten Drachen" },
    'dragonboneGreatsword': { 'name': "Drachenknochen-Zweihänder" },
    'bastionBanner': { 'name': "Banner der Bastion" },
    'wallwardensPlate': { 'name': "Plattenpanzer des Mauerwächters" },
    'gatebreaker': { 'name': "Torbrecher" },
    'crownOfTheLastBastion': { 'name': "Krone der letzten Bastion" },
    heartOfTheArena: {
      name: 'Herz der Arena'
    },
    mantleOfTheUndefeated: {
      name: 'Harnisch des Unbesiegten'
    },
    crimsonBulwark: {
      name: 'Purpurnes Bollwerk'
    },
    sandstriderGreaves: {
      name: 'Sandläufer-Beinschienen'
    },
    gripsOfTheGladiator: {
      name: 'Panzerhandschuhe des Gladiators'
    },
    laurelOfTheVictor: {
      name: 'Lorbeer des Siegers'
    },
    smithMasterMithrilGreaves: {
      name: 'Meisterhafte Mithril-Beinschienen'
    },
    smithMasterAdamantGreaves: {
      name: 'Meisterhafte Adamant-Beinschienen'
    },
    smithMasterAetheriteGreaves: {
      name: 'Meisterhafte Aetherit-Beinschienen'
    },
    smithMithrilGreaves: {
      name: 'Mithril-Beinschienen'
    },
    smithAdamantGreaves: {
      name: 'Adamant-Beinschienen'
    },
    smithAetheriteGreaves: {
      name: 'Aetherit-Beinschienen'
    },
    smithMasterMithrilPlate: {
      name: 'Meisterhafter Mithrilharnisch'
    },
    smithMasterAdamantPlate: {
      name: 'Meisterhafter Adamantharnisch'
    },
    smithMasterAetheritePlate: {
      name: 'Meisterhafter Aetheritharnisch'
    },
    smithMithrilPlate: {
      name: 'Mithrilharnisch'
    },
    smithAdamantPlate: {
      name: 'Adamantharnisch'
    },
    smithAetheritePlate: {
      name: 'Aetheritharnisch'
    },
    smithMasterMithrilHelm: {
      name: 'Meisterhafter Mithrilhelm'
    },
    smithMasterAdamantHelm: {
      name: 'Meisterhafter Adamanthelm'
    },
    smithMasterAetheriteHelm: {
      name: 'Meisterhafter Aetherithelm'
    },
    smithMithrilHelm: {
      name: 'Mithrilhelm'
    },
    smithAdamantHelm: {
      name: 'Adamanthelm'
    },
    smithAetheriteHelm: {
      name: 'Aetherithelm'
    },
    smithMasterMithrilShield: {
      name: 'Meisterhafter Mithrilschild'
    },
    smithMasterAdamantShield: {
      name: 'Meisterhafter Adamantschild'
    },
    smithMasterAetheriteShield: {
      name: 'Meisterhafter Aetheritschild'
    },
    smithMithrilShield: {
      name: 'Mithrilschild'
    },
    smithAdamantShield: {
      name: 'Adamantschild'
    },
    smithAetheriteShield: {
      name: 'Aetheritschild'
    },
    smithMasterMithrilHammer: {
      name: 'Meisterhafter Mithrilhammer'
    },
    smithMasterAdamantHammer: {
      name: 'Meisterhafter Adamanthammer'
    },
    smithMasterAetheriteHammer: {
      name: 'Meisterhafter Aetherithammer'
    },
    smithMithrilHammer: {
      name: 'Mithrilhammer'
    },
    smithAdamantHammer: {
      name: 'Adamanthammer'
    },
    smithAetheriteHammer: {
      name: 'Aetherithammer'
    },
    smithMasterMithrilSword: {
      name: 'Meisterhaftes Mithrilschwert'
    },
    smithMasterAdamantSword: {
      name: 'Meisterhaftes Adamantschwert'
    },
    smithMasterAetheriteSword: {
      name: 'Meisterhaftes Aetheritschwert'
    },
    smithMithrilSword: {
      name: 'Mithrilschwert'
    },
    smithAdamantSword: {
      name: 'Adamantschwert'
    },
    smithAetheriteSword: {
      name: 'Aetheritschwert'
    },
    smithMasterGoldGreaves: {
      name: 'Meisterhafte Gold-Beinschienen'
    },
    smithGoldGreaves: {
      name: 'Gold-Beinschienen'
    },
    smithMasterGoldPlate: {
      name: 'Meisterhafter Goldharnisch'
    },
    smithGoldPlate: {
      name: 'Goldharnisch'
    },
    smithMasterGoldHelm: {
      name: 'Meisterhafter Goldhelm'
    },
    smithGoldHelm: {
      name: 'Goldhelm'
    },
    smithMasterGoldShield: {
      name: 'Meisterhafter Goldschild'
    },
    smithGoldShield: {
      name: 'Goldschild'
    },
    smithMasterGoldHammer: {
      name: 'Meisterhafter Goldhammer'
    },
    smithGoldHammer: {
      name: 'Goldhammer'
    },
    smithMasterGoldSword: {
      name: 'Meisterhaftes Goldschwert'
    },
    smithGoldSword: {
      name: 'Goldschwert'
    },
    smithMasterSilverGreaves: {
      name: 'Meisterhafte Silber-Beinschienen'
    },
    smithSilverGreaves: {
      name: 'Silber-Beinschienen'
    },
    smithMasterSilverPlate: {
      name: 'Meisterhafter Silberharnisch'
    },
    smithSilverPlate: {
      name: 'Silberharnisch'
    },
    smithMasterSilverHelm: {
      name: 'Meisterhafter Silberhelm'
    },
    smithSilverHelm: {
      name: 'Silberhelm'
    },
    smithMasterSilverShield: {
      name: 'Meisterhafter Silberschild'
    },
    smithSilverShield: {
      name: 'Silberschild'
    },
    smithMasterSilverHammer: {
      name: 'Meisterhafter Silberhammer'
    },
    smithSilverHammer: {
      name: 'Silberhammer'
    },
    smithMasterSilverSword: {
      name: 'Meisterhaftes Silberschwert'
    },
    smithSilverSword: {
      name: 'Silberschwert'
    },
    smithMasterIronGreaves: {
      name: 'Meisterhafte Eisen-Beinschienen'
    },
    smithIronGreaves: {
      name: 'Eisen-Beinschienen'
    },
    smithMasterIronPlate: {
      name: 'Meisterhafter Eisenharnisch'
    },
    smithIronPlate: {
      name: 'Eisenharnisch'
    },
    smithMasterIronHelm: {
      name: 'Meisterhafter Eisenhelm'
    },
    smithIronHelm: {
      name: 'Eisenhelm'
    },
    smithMasterIronShield: {
      name: 'Meisterhafter Eisenschild'
    },
    smithIronShield: {
      name: 'Eisenschild'
    },
    smithMasterIronHammer: {
      name: 'Meisterhafter Eisenhammer'
    },
    smithIronHammer: {
      name: 'Eisenhammer'
    },
    smithMasterIronSword: {
      name: 'Meisterhaftes Eisenschwert'
    },
    smithMasterDexIronSword: {
      name: 'Meisterhaftes Eisendolch · GES'
    },
    smithDexIronSword: {
      name: 'Eisendolch · GES'
    },
    smithMasterDexIronHammer: {
      name: 'Meisterhaftes Eisenrapier · GES'
    },
    smithDexIronHammer: {
      name: 'Eisenrapier · GES'
    },
    smithMasterDexIronShield: {
      name: 'Meisterhaftes Eisenbuckler · GES'
    },
    smithDexIronShield: {
      name: 'Eisenbuckler · GES'
    },
    smithMasterDexIronHelm: {
      name: 'Meisterhaftes Eisenkapuze · GES'
    },
    smithDexIronHelm: {
      name: 'Eisenkapuze · GES'
    },
    smithMasterDexIronPlate: {
      name: 'Meisterhaftes Eisenlederrüstung · GES'
    },
    smithDexIronPlate: {
      name: 'Eisenlederrüstung · GES'
    },
    smithMasterDexIronGreaves: {
      name: 'Meisterhaftes Eisenstiefel · GES'
    },
    smithDexIronGreaves: {
      name: 'Eisenstiefel · GES'
    },
    smithMasterDexSilverSword: {
      name: 'Meisterhaftes Silberdolch · GES'
    },
    smithDexSilverSword: {
      name: 'Silberdolch · GES'
    },
    smithMasterDexSilverHammer: {
      name: 'Meisterhaftes Silberrapier · GES'
    },
    smithDexSilverHammer: {
      name: 'Silberrapier · GES'
    },
    smithMasterDexSilverShield: {
      name: 'Meisterhaftes Silberbuckler · GES'
    },
    smithDexSilverShield: {
      name: 'Silberbuckler · GES'
    },
    smithMasterDexSilverHelm: {
      name: 'Meisterhaftes Silberkapuze · GES'
    },
    smithDexSilverHelm: {
      name: 'Silberkapuze · GES'
    },
    smithMasterDexSilverPlate: {
      name: 'Meisterhaftes Silberlederrüstung · GES'
    },
    smithDexSilverPlate: {
      name: 'Silberlederrüstung · GES'
    },
    smithMasterDexSilverGreaves: {
      name: 'Meisterhaftes Silberstiefel · GES'
    },
    smithDexSilverGreaves: {
      name: 'Silberstiefel · GES'
    },
    smithMasterDexGoldSword: {
      name: 'Meisterhaftes Golddolch · GES'
    },
    smithDexGoldSword: {
      name: 'Golddolch · GES'
    },
    smithMasterDexGoldHammer: {
      name: 'Meisterhaftes Goldrapier · GES'
    },
    smithDexGoldHammer: {
      name: 'Goldrapier · GES'
    },
    smithMasterDexGoldShield: {
      name: 'Meisterhaftes Goldbuckler · GES'
    },
    smithDexGoldShield: {
      name: 'Goldbuckler · GES'
    },
    smithMasterDexGoldHelm: {
      name: 'Meisterhaftes Goldkapuze · GES'
    },
    smithDexGoldHelm: {
      name: 'Goldkapuze · GES'
    },
    smithMasterDexGoldPlate: {
      name: 'Meisterhaftes Goldlederrüstung · GES'
    },
    smithDexGoldPlate: {
      name: 'Goldlederrüstung · GES'
    },
    smithMasterDexGoldGreaves: {
      name: 'Meisterhaftes Goldstiefel · GES'
    },
    smithDexGoldGreaves: {
      name: 'Goldstiefel · GES'
    },
    smithMasterDexMithrilSword: {
      name: 'Meisterhaftes Mithrildolch · GES'
    },
    smithMasterDexAdamantSword: {
      name: 'Meisterhaftes Adamantdolch · GES'
    },
    smithMasterDexAetheriteSword: {
      name: 'Meisterhaftes Aetheritdolch · GES'
    },
    smithDexMithrilSword: {
      name: 'Mithrildolch · GES'
    },
    smithDexAdamantSword: {
      name: 'Adamantdolch · GES'
    },
    smithDexAetheriteSword: {
      name: 'Aetheritdolch · GES'
    },
    smithMasterDexMithrilHammer: {
      name: 'Meisterhaftes Mithrilrapier · GES'
    },
    smithMasterDexAdamantHammer: {
      name: 'Meisterhaftes Adamantrapier · GES'
    },
    smithMasterDexAetheriteHammer: {
      name: 'Meisterhaftes Aetheritrapier · GES'
    },
    smithDexMithrilHammer: {
      name: 'Mithrilrapier · GES'
    },
    smithDexAdamantHammer: {
      name: 'Adamantrapier · GES'
    },
    smithDexAetheriteHammer: {
      name: 'Aetheritrapier · GES'
    },
    smithMasterDexMithrilShield: {
      name: 'Meisterhaftes Mithrilbuckler · GES'
    },
    smithMasterDexAdamantShield: {
      name: 'Meisterhaftes Adamantbuckler · GES'
    },
    smithMasterDexAetheriteShield: {
      name: 'Meisterhaftes Aetheritbuckler · GES'
    },
    smithDexMithrilShield: {
      name: 'Mithrilbuckler · GES'
    },
    smithDexAdamantShield: {
      name: 'Adamantbuckler · GES'
    },
    smithDexAetheriteShield: {
      name: 'Aetheritbuckler · GES'
    },
    smithMasterDexMithrilHelm: {
      name: 'Meisterhaftes Mithrilkapuze · GES'
    },
    smithMasterDexAdamantHelm: {
      name: 'Meisterhaftes Adamantkapuze · GES'
    },
    smithMasterDexAetheriteHelm: {
      name: 'Meisterhaftes Aetheritkapuze · GES'
    },
    smithDexMithrilHelm: {
      name: 'Mithrilkapuze · GES'
    },
    smithDexAdamantHelm: {
      name: 'Adamantkapuze · GES'
    },
    smithDexAetheriteHelm: {
      name: 'Aetheritkapuze · GES'
    },
    smithMasterDexMithrilPlate: {
      name: 'Meisterhaftes Mithrillederrüstung · GES'
    },
    smithMasterDexAdamantPlate: {
      name: 'Meisterhaftes Adamantlederrüstung · GES'
    },
    smithMasterDexAetheritePlate: {
      name: 'Meisterhaftes Aetheritlederrüstung · GES'
    },
    smithDexMithrilPlate: {
      name: 'Mithrillederrüstung · GES'
    },
    smithDexAdamantPlate: {
      name: 'Adamantlederrüstung · GES'
    },
    smithDexAetheritePlate: {
      name: 'Aetheritlederrüstung · GES'
    },
    smithMasterDexMithrilGreaves: {
      name: 'Meisterhaftes Mithrilstiefel · GES'
    },
    smithMasterDexAdamantGreaves: {
      name: 'Meisterhaftes Adamantstiefel · GES'
    },
    smithMasterDexAetheriteGreaves: {
      name: 'Meisterhaftes Aetheritstiefel · GES'
    },
    smithDexMithrilGreaves: {
      name: 'Mithrilstiefel · GES'
    },
    smithDexAdamantGreaves: {
      name: 'Adamantstiefel · GES'
    },
    smithDexAetheriteGreaves: {
      name: 'Aetheritstiefel · GES'
    },
    smithMasterIntIronSword: {
      name: 'Meisterhaftes Eisenzauberstab · INT'
    },
    smithIntIronSword: {
      name: 'Eisenzauberstab · INT'
    },
    smithMasterIntIronHammer: {
      name: 'Meisterhaftes Eisenstab · INT'
    },
    smithIntIronHammer: {
      name: 'Eisenstab · INT'
    },
    smithMasterIntIronShield: {
      name: 'Meisterhaftes Eisenfoliant · INT'
    },
    smithIntIronShield: {
      name: 'Eisenfoliant · INT'
    },
    smithMasterIntIronHelm: {
      name: 'Meisterhaftes Eisenstirnreif · INT'
    },
    smithIntIronHelm: {
      name: 'Eisenstirnreif · INT'
    },
    smithMasterIntIronPlate: {
      name: 'Meisterhaftes Eisenrobe · INT'
    },
    smithIntIronPlate: {
      name: 'Eisenrobe · INT'
    },
    smithMasterIntIronGreaves: {
      name: 'Meisterhaftes Eisenstiefel · INT'
    },
    smithIntIronGreaves: {
      name: 'Eisenstiefel · INT'
    },
    smithMasterIntSilverSword: {
      name: 'Meisterhaftes Silberzauberstab · INT'
    },
    smithIntSilverSword: {
      name: 'Silberzauberstab · INT'
    },
    smithMasterIntSilverHammer: {
      name: 'Meisterhaftes Silberstab · INT'
    },
    smithIntSilverHammer: {
      name: 'Silberstab · INT'
    },
    smithMasterIntSilverShield: {
      name: 'Meisterhaftes Silberfoliant · INT'
    },
    smithIntSilverShield: {
      name: 'Silberfoliant · INT'
    },
    smithMasterIntSilverHelm: {
      name: 'Meisterhaftes Silberstirnreif · INT'
    },
    smithIntSilverHelm: {
      name: 'Silberstirnreif · INT'
    },
    smithMasterIntSilverPlate: {
      name: 'Meisterhaftes Silberrobe · INT'
    },
    smithIntSilverPlate: {
      name: 'Silberrobe · INT'
    },
    smithMasterIntSilverGreaves: {
      name: 'Meisterhaftes Silberstiefel · INT'
    },
    smithIntSilverGreaves: {
      name: 'Silberstiefel · INT'
    },
    smithMasterIntGoldSword: {
      name: 'Meisterhaftes Goldzauberstab · INT'
    },
    smithIntGoldSword: {
      name: 'Goldzauberstab · INT'
    },
    smithMasterIntGoldHammer: {
      name: 'Meisterhaftes Goldstab · INT'
    },
    smithIntGoldHammer: {
      name: 'Goldstab · INT'
    },
    smithMasterIntGoldShield: {
      name: 'Meisterhaftes Goldfoliant · INT'
    },
    smithIntGoldShield: {
      name: 'Goldfoliant · INT'
    },
    smithMasterIntGoldHelm: {
      name: 'Meisterhaftes Goldstirnreif · INT'
    },
    smithIntGoldHelm: {
      name: 'Goldstirnreif · INT'
    },
    smithMasterIntGoldPlate: {
      name: 'Meisterhaftes Goldrobe · INT'
    },
    smithIntGoldPlate: {
      name: 'Goldrobe · INT'
    },
    smithMasterIntGoldGreaves: {
      name: 'Meisterhaftes Goldstiefel · INT'
    },
    smithIntGoldGreaves: {
      name: 'Goldstiefel · INT'
    },
    smithMasterIntMithrilSword: {
      name: 'Meisterhaftes Mithrilzauberstab · INT'
    },
    smithMasterIntAdamantSword: {
      name: 'Meisterhaftes Adamantzauberstab · INT'
    },
    smithMasterIntAetheriteSword: {
      name: 'Meisterhaftes Aetheritzauberstab · INT'
    },
    smithIntMithrilSword: {
      name: 'Mithrilzauberstab · INT'
    },
    smithIntAdamantSword: {
      name: 'Adamantzauberstab · INT'
    },
    smithIntAetheriteSword: {
      name: 'Aetheritzauberstab · INT'
    },
    smithMasterIntMithrilHammer: {
      name: 'Meisterhaftes Mithrilstab · INT'
    },
    smithMasterIntAdamantHammer: {
      name: 'Meisterhaftes Adamantstab · INT'
    },
    smithMasterIntAetheriteHammer: {
      name: 'Meisterhaftes Aetheritstab · INT'
    },
    smithIntMithrilHammer: {
      name: 'Mithrilstab · INT'
    },
    smithIntAdamantHammer: {
      name: 'Adamantstab · INT'
    },
    smithIntAetheriteHammer: {
      name: 'Aetheritstab · INT'
    },
    smithMasterIntMithrilShield: {
      name: 'Meisterhaftes Mithrilfoliant · INT'
    },
    smithMasterIntAdamantShield: {
      name: 'Meisterhaftes Adamantfoliant · INT'
    },
    smithMasterIntAetheriteShield: {
      name: 'Meisterhaftes Aetheritfoliant · INT'
    },
    smithIntMithrilShield: {
      name: 'Mithrilfoliant · INT'
    },
    smithIntAdamantShield: {
      name: 'Adamantfoliant · INT'
    },
    smithIntAetheriteShield: {
      name: 'Aetheritfoliant · INT'
    },
    smithMasterIntMithrilHelm: {
      name: 'Meisterhaftes Mithrilstirnreif · INT'
    },
    smithMasterIntAdamantHelm: {
      name: 'Meisterhaftes Adamantstirnreif · INT'
    },
    smithMasterIntAetheriteHelm: {
      name: 'Meisterhaftes Aetheritstirnreif · INT'
    },
    smithIntMithrilHelm: {
      name: 'Mithrilstirnreif · INT'
    },
    smithIntAdamantHelm: {
      name: 'Adamantstirnreif · INT'
    },
    smithIntAetheriteHelm: {
      name: 'Aetheritstirnreif · INT'
    },
    smithMasterIntMithrilPlate: {
      name: 'Meisterhaftes Mithrilrobe · INT'
    },
    smithMasterIntAdamantPlate: {
      name: 'Meisterhaftes Adamantrobe · INT'
    },
    smithMasterIntAetheritePlate: {
      name: 'Meisterhaftes Aetheritrobe · INT'
    },
    smithIntMithrilPlate: {
      name: 'Mithrilrobe · INT'
    },
    smithIntAdamantPlate: {
      name: 'Adamantrobe · INT'
    },
    smithIntAetheritePlate: {
      name: 'Aetheritrobe · INT'
    },
    smithMasterIntMithrilGreaves: {
      name: 'Meisterhaftes Mithrilstiefel · INT'
    },
    smithMasterIntAdamantGreaves: {
      name: 'Meisterhaftes Adamantstiefel · INT'
    },
    smithMasterIntAetheriteGreaves: {
      name: 'Meisterhaftes Aetheritstiefel · INT'
    },
    smithIntMithrilGreaves: {
      name: 'Mithrilstiefel · INT'
    },
    smithIntAdamantGreaves: {
      name: 'Adamantstiefel · INT'
    },
    smithIntAetheriteGreaves: {
      name: 'Aetheritstiefel · INT'
    },
    smithMasterSklIronSword: {
      name: 'Meisterhaftes Eisenpistole · TEC'
    },
    smithSklIronSword: {
      name: 'Eisenpistole · TEC'
    },
    smithMasterSklIronHammer: {
      name: 'Meisterhaftes Eisengewehr · TEC'
    },
    smithSklIronHammer: {
      name: 'Eisengewehr · TEC'
    },
    smithMasterSklIronShield: {
      name: 'Meisterhaftes Eisenbatterie · TEC'
    },
    smithSklIronShield: {
      name: 'Eisenbatterie · TEC'
    },
    smithMasterSklIronHelm: {
      name: 'Meisterhaftes Eisenkappe · TEC'
    },
    smithSklIronHelm: {
      name: 'Eisenkappe · TEC'
    },
    smithMasterSklIronPlate: {
      name: 'Meisterhaftes Eisengeschirr · TEC'
    },
    smithSklIronPlate: {
      name: 'Eisengeschirr · TEC'
    },
    smithMasterSklIronGreaves: {
      name: 'Meisterhaftes Eisenstiefel · TEC'
    },
    smithSklIronGreaves: {
      name: 'Eisenstiefel · TEC'
    },
    smithMasterSklSilverSword: {
      name: 'Meisterhaftes Silberpistole · TEC'
    },
    smithSklSilverSword: {
      name: 'Silberpistole · TEC'
    },
    smithMasterSklSilverHammer: {
      name: 'Meisterhaftes Silbergewehr · TEC'
    },
    smithSklSilverHammer: {
      name: 'Silbergewehr · TEC'
    },
    smithMasterSklSilverShield: {
      name: 'Meisterhaftes Silberbatterie · TEC'
    },
    smithSklSilverShield: {
      name: 'Silberbatterie · TEC'
    },
    smithMasterSklSilverHelm: {
      name: 'Meisterhaftes Silberkappe · TEC'
    },
    smithSklSilverHelm: {
      name: 'Silberkappe · TEC'
    },
    smithMasterSklSilverPlate: {
      name: 'Meisterhaftes Silbergeschirr · TEC'
    },
    smithSklSilverPlate: {
      name: 'Silbergeschirr · TEC'
    },
    smithMasterSklSilverGreaves: {
      name: 'Meisterhaftes Silberstiefel · TEC'
    },
    smithSklSilverGreaves: {
      name: 'Silberstiefel · TEC'
    },
    smithMasterSklGoldSword: {
      name: 'Meisterhaftes Goldpistole · TEC'
    },
    smithSklGoldSword: {
      name: 'Goldpistole · TEC'
    },
    smithMasterSklGoldHammer: {
      name: 'Meisterhaftes Goldgewehr · TEC'
    },
    smithSklGoldHammer: {
      name: 'Goldgewehr · TEC'
    },
    smithMasterSklGoldShield: {
      name: 'Meisterhaftes Goldbatterie · TEC'
    },
    smithSklGoldShield: {
      name: 'Goldbatterie · TEC'
    },
    smithMasterSklGoldHelm: {
      name: 'Meisterhaftes Goldkappe · TEC'
    },
    smithSklGoldHelm: {
      name: 'Goldkappe · TEC'
    },
    smithMasterSklGoldPlate: {
      name: 'Meisterhaftes Goldgeschirr · TEC'
    },
    smithSklGoldPlate: {
      name: 'Goldgeschirr · TEC'
    },
    smithMasterSklGoldGreaves: {
      name: 'Meisterhaftes Goldstiefel · TEC'
    },
    smithSklGoldGreaves: {
      name: 'Goldstiefel · TEC'
    },
    smithMasterSklMithrilSword: {
      name: 'Meisterhaftes Mithrilpistole · TEC'
    },
    smithMasterSklAdamantSword: {
      name: 'Meisterhaftes Adamantpistole · TEC'
    },
    smithMasterSklAetheriteSword: {
      name: 'Meisterhaftes Aetheritpistole · TEC'
    },
    smithSklMithrilSword: {
      name: 'Mithrilpistole · TEC'
    },
    smithSklAdamantSword: {
      name: 'Adamantpistole · TEC'
    },
    smithSklAetheriteSword: {
      name: 'Aetheritpistole · TEC'
    },
    smithMasterSklMithrilHammer: {
      name: 'Meisterhaftes Mithrilgewehr · TEC'
    },
    smithMasterSklAdamantHammer: {
      name: 'Meisterhaftes Adamantgewehr · TEC'
    },
    smithMasterSklAetheriteHammer: {
      name: 'Meisterhaftes Aetheritgewehr · TEC'
    },
    smithSklMithrilHammer: {
      name: 'Mithrilgewehr · TEC'
    },
    smithSklAdamantHammer: {
      name: 'Adamantgewehr · TEC'
    },
    smithSklAetheriteHammer: {
      name: 'Aetheritgewehr · TEC'
    },
    smithMasterSklMithrilShield: {
      name: 'Meisterhaftes Mithrilbatterie · TEC'
    },
    smithMasterSklAdamantShield: {
      name: 'Meisterhaftes Adamantbatterie · TEC'
    },
    smithMasterSklAetheriteShield: {
      name: 'Meisterhaftes Aetheritbatterie · TEC'
    },
    smithSklMithrilShield: {
      name: 'Mithrilbatterie · TEC'
    },
    smithSklAdamantShield: {
      name: 'Adamantbatterie · TEC'
    },
    smithSklAetheriteShield: {
      name: 'Aetheritbatterie · TEC'
    },
    smithMasterSklMithrilHelm: {
      name: 'Meisterhaftes Mithrilkappe · TEC'
    },
    smithMasterSklAdamantHelm: {
      name: 'Meisterhaftes Adamantkappe · TEC'
    },
    smithMasterSklAetheriteHelm: {
      name: 'Meisterhaftes Aetheritkappe · TEC'
    },
    smithSklMithrilHelm: {
      name: 'Mithrilkappe · TEC'
    },
    smithSklAdamantHelm: {
      name: 'Adamantkappe · TEC'
    },
    smithSklAetheriteHelm: {
      name: 'Aetheritkappe · TEC'
    },
    smithMasterSklMithrilPlate: {
      name: 'Meisterhaftes Mithrilgeschirr · TEC'
    },
    smithMasterSklAdamantPlate: {
      name: 'Meisterhaftes Adamantgeschirr · TEC'
    },
    smithMasterSklAetheritePlate: {
      name: 'Meisterhaftes Aetheritgeschirr · TEC'
    },
    smithSklMithrilPlate: {
      name: 'Mithrilgeschirr · TEC'
    },
    smithSklAdamantPlate: {
      name: 'Adamantgeschirr · TEC'
    },
    smithSklAetheritePlate: {
      name: 'Aetheritgeschirr · TEC'
    },
    smithMasterSklMithrilGreaves: {
      name: 'Meisterhaftes Mithrilstiefel · TEC'
    },
    smithMasterSklAdamantGreaves: {
      name: 'Meisterhaftes Adamantstiefel · TEC'
    },
    smithMasterSklAetheriteGreaves: {
      name: 'Meisterhaftes Aetheritstiefel · TEC'
    },
    smithSklMithrilGreaves: {
      name: 'Mithrilstiefel · TEC'
    },
    smithSklAdamantGreaves: {
      name: 'Adamantstiefel · TEC'
    },
    smithSklAetheriteGreaves: {
      name: 'Aetheritstiefel · TEC'
    },
    smithMasterChaIronSword: {
      name: 'Meisterhaftes Eisenzepter · CHA'
    },
    smithChaIronSword: {
      name: 'Eisenzepter · CHA'
    },
    smithMasterChaIronHammer: {
      name: 'Meisterhaftes Eisenbanner · CHA'
    },
    smithChaIronHammer: {
      name: 'Eisenbanner · CHA'
    },
    smithMasterChaIronShield: {
      name: 'Meisterhaftes Eisenkodex · CHA'
    },
    smithChaIronShield: {
      name: 'Eisenkodex · CHA'
    },
    smithMasterChaIronHelm: {
      name: 'Meisterhaftes Eisenkrone · CHA'
    },
    smithChaIronHelm: {
      name: 'Eisenkrone · CHA'
    },
    smithMasterChaIronPlate: {
      name: 'Meisterhaftes Eisenwappenrock · CHA'
    },
    smithChaIronPlate: {
      name: 'Eisenwappenrock · CHA'
    },
    smithMasterChaIronGreaves: {
      name: 'Meisterhaftes Eisenstiefel · CHA'
    },
    smithChaIronGreaves: {
      name: 'Eisenstiefel · CHA'
    },
    smithMasterChaSilverSword: {
      name: 'Meisterhaftes Silberzepter · CHA'
    },
    smithChaSilverSword: {
      name: 'Silberzepter · CHA'
    },
    smithMasterChaSilverHammer: {
      name: 'Meisterhaftes Silberbanner · CHA'
    },
    smithChaSilverHammer: {
      name: 'Silberbanner · CHA'
    },
    smithMasterChaSilverShield: {
      name: 'Meisterhaftes Silberkodex · CHA'
    },
    smithChaSilverShield: {
      name: 'Silberkodex · CHA'
    },
    smithMasterChaSilverHelm: {
      name: 'Meisterhaftes Silberkrone · CHA'
    },
    smithChaSilverHelm: {
      name: 'Silberkrone · CHA'
    },
    smithMasterChaSilverPlate: {
      name: 'Meisterhaftes Silberwappenrock · CHA'
    },
    smithChaSilverPlate: {
      name: 'Silberwappenrock · CHA'
    },
    smithMasterChaSilverGreaves: {
      name: 'Meisterhaftes Silberstiefel · CHA'
    },
    smithChaSilverGreaves: {
      name: 'Silberstiefel · CHA'
    },
    smithMasterChaGoldSword: {
      name: 'Meisterhaftes Goldzepter · CHA'
    },
    smithChaGoldSword: {
      name: 'Goldzepter · CHA'
    },
    smithMasterChaGoldHammer: {
      name: 'Meisterhaftes Goldbanner · CHA'
    },
    smithChaGoldHammer: {
      name: 'Goldbanner · CHA'
    },
    smithMasterChaGoldShield: {
      name: 'Meisterhaftes Goldkodex · CHA'
    },
    smithChaGoldShield: {
      name: 'Goldkodex · CHA'
    },
    smithMasterChaGoldHelm: {
      name: 'Meisterhaftes Goldkrone · CHA'
    },
    smithChaGoldHelm: {
      name: 'Goldkrone · CHA'
    },
    smithMasterChaGoldPlate: {
      name: 'Meisterhaftes Goldwappenrock · CHA'
    },
    smithChaGoldPlate: {
      name: 'Goldwappenrock · CHA'
    },
    smithMasterChaGoldGreaves: {
      name: 'Meisterhaftes Goldstiefel · CHA'
    },
    smithChaGoldGreaves: {
      name: 'Goldstiefel · CHA'
    },
    smithMasterChaMithrilSword: {
      name: 'Meisterhaftes Mithrilzepter · CHA'
    },
    smithMasterChaAdamantSword: {
      name: 'Meisterhaftes Adamantzepter · CHA'
    },
    smithMasterChaAetheriteSword: {
      name: 'Meisterhaftes Aetheritzepter · CHA'
    },
    smithChaMithrilSword: {
      name: 'Mithrilzepter · CHA'
    },
    smithChaAdamantSword: {
      name: 'Adamantzepter · CHA'
    },
    smithChaAetheriteSword: {
      name: 'Aetheritzepter · CHA'
    },
    smithMasterChaMithrilHammer: {
      name: 'Meisterhaftes Mithrilbanner · CHA'
    },
    smithMasterChaAdamantHammer: {
      name: 'Meisterhaftes Adamantbanner · CHA'
    },
    smithMasterChaAetheriteHammer: {
      name: 'Meisterhaftes Aetheritbanner · CHA'
    },
    smithChaMithrilHammer: {
      name: 'Mithrilbanner · CHA'
    },
    smithChaAdamantHammer: {
      name: 'Adamantbanner · CHA'
    },
    smithChaAetheriteHammer: {
      name: 'Aetheritbanner · CHA'
    },
    smithMasterChaMithrilShield: {
      name: 'Meisterhaftes Mithrilkodex · CHA'
    },
    smithMasterChaAdamantShield: {
      name: 'Meisterhaftes Adamantkodex · CHA'
    },
    smithMasterChaAetheriteShield: {
      name: 'Meisterhaftes Aetheritkodex · CHA'
    },
    smithChaMithrilShield: {
      name: 'Mithrilkodex · CHA'
    },
    smithChaAdamantShield: {
      name: 'Adamantkodex · CHA'
    },
    smithChaAetheriteShield: {
      name: 'Aetheritkodex · CHA'
    },
    smithMasterChaMithrilHelm: {
      name: 'Meisterhaftes Mithrilkrone · CHA'
    },
    smithMasterChaAdamantHelm: {
      name: 'Meisterhaftes Adamantkrone · CHA'
    },
    smithMasterChaAetheriteHelm: {
      name: 'Meisterhaftes Aetheritkrone · CHA'
    },
    smithChaMithrilHelm: {
      name: 'Mithrilkrone · CHA'
    },
    smithChaAdamantHelm: {
      name: 'Adamantkrone · CHA'
    },
    smithChaAetheriteHelm: {
      name: 'Aetheritkrone · CHA'
    },
    smithMasterChaMithrilPlate: {
      name: 'Meisterhaftes Mithrilwappenrock · CHA'
    },
    smithMasterChaAdamantPlate: {
      name: 'Meisterhaftes Adamantwappenrock · CHA'
    },
    smithMasterChaAetheritePlate: {
      name: 'Meisterhaftes Aetheritwappenrock · CHA'
    },
    smithChaMithrilPlate: {
      name: 'Mithrilwappenrock · CHA'
    },
    smithChaAdamantPlate: {
      name: 'Adamantwappenrock · CHA'
    },
    smithChaAetheritePlate: {
      name: 'Aetheritwappenrock · CHA'
    },
    smithMasterChaMithrilGreaves: {
      name: 'Meisterhaftes Mithrilstiefel · CHA'
    },
    smithMasterChaAdamantGreaves: {
      name: 'Meisterhaftes Adamantstiefel · CHA'
    },
    smithMasterChaAetheriteGreaves: {
      name: 'Meisterhaftes Aetheritstiefel · CHA'
    },
    smithChaMithrilGreaves: {
      name: 'Mithrilstiefel · CHA'
    },
    smithChaAdamantGreaves: {
      name: 'Adamantstiefel · CHA'
    },
    smithChaAetheriteGreaves: {
      name: 'Aetheritstiefel · CHA'
    },
    smithMasterEndIronSword: {
      name: 'Meisterhaftes Eisenstreitkolben · AUS'
    },
    smithEndIronSword: {
      name: 'Eisenstreitkolben · AUS'
    },
    smithMasterEndIronHammer: {
      name: 'Meisterhaftes Eisenaxt · AUS'
    },
    smithEndIronHammer: {
      name: 'Eisenaxt · AUS'
    },
    smithMasterEndIronShield: {
      name: 'Meisterhafter Eisenschild · AUS'
    },
    smithEndIronShield: {
      name: 'Eisenschild · AUS'
    },
    smithMasterEndIronHelm: {
      name: 'Meisterhafter Eisenhelm · AUS'
    },
    smithEndIronHelm: {
      name: 'Eisenhelm · AUS'
    },
    smithMasterEndIronPlate: {
      name: 'Meisterhafter Eisenharnisch · AUS'
    },
    smithEndIronPlate: {
      name: 'Eisenharnisch · AUS'
    },
    smithMasterEndIronGreaves: {
      name: 'Meisterhafte Eisen-Beinschienen · AUS'
    },
    smithEndIronGreaves: {
      name: 'Eisen-Beinschienen · AUS'
    },
    smithMasterEndSilverSword: {
      name: 'Meisterhaftes Silberstreitkolben · AUS'
    },
    smithEndSilverSword: {
      name: 'Silberstreitkolben · AUS'
    },
    smithMasterEndSilverHammer: {
      name: 'Meisterhaftes Silberaxt · AUS'
    },
    smithEndSilverHammer: {
      name: 'Silberaxt · AUS'
    },
    smithMasterEndSilverShield: {
      name: 'Meisterhafter Silberschild · AUS'
    },
    smithEndSilverShield: {
      name: 'Silberschild · AUS'
    },
    smithMasterEndSilverHelm: {
      name: 'Meisterhafter Silberhelm · AUS'
    },
    smithEndSilverHelm: {
      name: 'Silberhelm · AUS'
    },
    smithMasterEndSilverPlate: {
      name: 'Meisterhafter Silberharnisch · AUS'
    },
    smithEndSilverPlate: {
      name: 'Silberharnisch · AUS'
    },
    smithMasterEndSilverGreaves: {
      name: 'Meisterhafte Silber-Beinschienen · AUS'
    },
    smithEndSilverGreaves: {
      name: 'Silber-Beinschienen · AUS'
    },
    smithMasterEndGoldSword: {
      name: 'Meisterhaftes Goldstreitkolben · AUS'
    },
    smithEndGoldSword: {
      name: 'Goldstreitkolben · AUS'
    },
    smithMasterEndGoldHammer: {
      name: 'Meisterhaftes Goldaxt · AUS'
    },
    smithEndGoldHammer: {
      name: 'Goldaxt · AUS'
    },
    smithMasterEndGoldShield: {
      name: 'Meisterhafter Goldschild · AUS'
    },
    smithEndGoldShield: {
      name: 'Goldschild · AUS'
    },
    smithMasterEndGoldHelm: {
      name: 'Meisterhafter Goldhelm · AUS'
    },
    smithEndGoldHelm: {
      name: 'Goldhelm · AUS'
    },
    smithMasterEndGoldPlate: {
      name: 'Meisterhafter Goldharnisch · AUS'
    },
    smithEndGoldPlate: {
      name: 'Goldharnisch · AUS'
    },
    smithMasterEndGoldGreaves: {
      name: 'Meisterhafte Gold-Beinschienen · AUS'
    },
    smithEndGoldGreaves: {
      name: 'Gold-Beinschienen · AUS'
    },
    smithMasterEndMithrilSword: {
      name: 'Meisterhaftes Mithrilstreitkolben · AUS'
    },
    smithMasterEndAdamantSword: {
      name: 'Meisterhaftes Adamantstreitkolben · AUS'
    },
    smithMasterEndAetheriteSword: {
      name: 'Meisterhaftes Aetheritstreitkolben · AUS'
    },
    smithEndMithrilSword: {
      name: 'Mithrilstreitkolben · AUS'
    },
    smithEndAdamantSword: {
      name: 'Adamantstreitkolben · AUS'
    },
    smithEndAetheriteSword: {
      name: 'Aetheritstreitkolben · AUS'
    },
    smithMasterEndMithrilHammer: {
      name: 'Meisterhaftes Mithrilaxt · AUS'
    },
    smithMasterEndAdamantHammer: {
      name: 'Meisterhaftes Adamantaxt · AUS'
    },
    smithMasterEndAetheriteHammer: {
      name: 'Meisterhaftes Aetheritaxt · AUS'
    },
    smithEndMithrilHammer: {
      name: 'Mithrilaxt · AUS'
    },
    smithEndAdamantHammer: {
      name: 'Adamantaxt · AUS'
    },
    smithEndAetheriteHammer: {
      name: 'Aetheritaxt · AUS'
    },
    smithMasterEndMithrilShield: {
      name: 'Meisterhafter Mithrilschild · AUS'
    },
    smithMasterEndAdamantShield: {
      name: 'Meisterhafter Adamantschild · AUS'
    },
    smithMasterEndAetheriteShield: {
      name: 'Meisterhafter Aetheritschild · AUS'
    },
    smithEndMithrilShield: {
      name: 'Mithrilschild · AUS'
    },
    smithEndAdamantShield: {
      name: 'Adamantschild · AUS'
    },
    smithEndAetheriteShield: {
      name: 'Aetheritschild · AUS'
    },
    smithMasterEndMithrilHelm: {
      name: 'Meisterhafter Mithrilhelm · AUS'
    },
    smithMasterEndAdamantHelm: {
      name: 'Meisterhafter Adamanthelm · AUS'
    },
    smithMasterEndAetheriteHelm: {
      name: 'Meisterhafter Aetherithelm · AUS'
    },
    smithEndMithrilHelm: {
      name: 'Mithrilhelm · AUS'
    },
    smithEndAdamantHelm: {
      name: 'Adamanthelm · AUS'
    },
    smithEndAetheriteHelm: {
      name: 'Aetherithelm · AUS'
    },
    smithMasterEndMithrilPlate: {
      name: 'Meisterhafter Mithrilharnisch · AUS'
    },
    smithMasterEndAdamantPlate: {
      name: 'Meisterhafter Adamantharnisch · AUS'
    },
    smithMasterEndAetheritePlate: {
      name: 'Meisterhafter Aetheritharnisch · AUS'
    },
    smithEndMithrilPlate: {
      name: 'Mithrilharnisch · AUS'
    },
    smithEndAdamantPlate: {
      name: 'Adamantharnisch · AUS'
    },
    smithEndAetheritePlate: {
      name: 'Aetheritharnisch · AUS'
    },
    smithMasterEndMithrilGreaves: {
      name: 'Meisterhafte Mithril-Beinschienen · AUS'
    },
    smithMasterEndAdamantGreaves: {
      name: 'Meisterhafte Adamant-Beinschienen · AUS'
    },
    smithMasterEndAetheriteGreaves: {
      name: 'Meisterhafte Aetherit-Beinschienen · AUS'
    },
    smithEndMithrilGreaves: {
      name: 'Mithril-Beinschienen · AUS'
    },
    smithEndAdamantGreaves: {
      name: 'Adamant-Beinschienen · AUS'
    },
    smithEndAetheriteGreaves: {
      name: 'Aetherit-Beinschienen · AUS'
    },
    smithIronSword: {
      name: 'Eisenschwert'
    },
    rustedShortsword: {
      name: 'Rostiges Kurzschwert'
    },
    hedgeMagesHat: { name: "Wanderzauberer-Hut" },
    denMothersRing: { name: "Ring der Höhlenmutter" },
    sunfordBlade: {
      name: "Sunford-Klinge"
    },
    apprenticeStaff: {
      name: 'Lehrlingsstab'
    },
    scoutsHandgun: {
      name: 'Späherpistole'
    },
    ironBroadsword: {
      name: 'Eisernes Breitschwert'
    },
    vipinsStiletto: {
      name: 'Vipins Stilett'
    },
    aetherCarbine: {
      name: 'Ätherkarabiner'
    },
    ashenGreatsword: {
      name: 'Aschen-Großschwert'
    },
    archmageWand: {
      name: 'Zauberstab des Erzmagiers'
    },
    chronoBlade: {
      name: 'Chronoklinge'
    },
    bloodForgedAxe: {
      name: 'Blutgeschmiedete Axt'
    },
    voidCannon: {
      name: 'Leerenkanone'
    },
    dragonSmasher: {
      name: 'Drachenbrecher'
    },
    bladeOfTheUnbound: {
      name: 'Klinge der Entfesselten'
    },
    aetheriumDestroyer: {
      name: 'Ätherium-Zerstörer'
    },
    woodenBuckler: {
      name: 'Holzbuckler'
    },
    tomeOfNovices: {
      name: 'Foliant der Novizen'
    },
    ironShield: {
      name: 'Eisenschild'
    },
    syringeOfTheAdept: {
      name: 'Spritze des Adepten'
    },
    aethericBattery: {
      name: 'Ätherbatterie'
    },
    aegisTowerShield: {
      name: 'Aegis-Turmschild'
    },
    orbOfEternalFlame: {
      name: 'Kugel der Ewigen Flamme'
    },
    shieldOfTheFallen: {
      name: 'Schild der Gefallenen'
    },
    paddedTunic: {
      name: 'Gepolsterte Tunika'
    },
    leatherDoublet: {
      name: 'Lederwams'
    },
    chainmailVest: {
      name: 'Kettenweste'
    },
    scholarsRobe: {
      name: 'Gelehrtenrobe'
    },
    reinforcedPlate: {
      name: 'Verstärkter Plattenpanzer'
    },
    assassinsGarb: {
      name: 'Assassinengewand'
    },
    chronoWeaverCloak: {
      name: 'Umhang des Chronowebers'
    },
    bloodSoakedPlate: {
      name: 'Blutgetränkter Plattenpanzer'
    },
    exoArmorChassis: {
      name: 'Exo-Rüstungschassis'
    },
    dragonscaleHauberk: {
      name: 'Drachenschuppen-Kettenhemd'
    },
    vestmentsOfSovereign: {
      name: 'Ornat des Souveräns'
    },
    armorOfTheTitan: {
      name: 'Rüstung des Titanen'
    },
    quiltedCap: {
      name: 'Steppkappe'
    },
    stalkersHood: {
      name: 'Kapuze des Pirschers'
    },
    ironcladHelm: {
      name: 'Eisenhelm'
    },
    seersCirclet: {
      name: 'Stirnreif des Sehers'
    },
    wyrmguardGreathelm: {
      name: 'Wyrmwächter-Großhelm'
    },
    hatOfTheStarweaver: {
      name: 'Hut des Sternenwebers'
    },
    hideGloves: {
      name: 'Lederhandschuhe'
    },
    ironGauntlets: {
      name: 'Eisenhandschuhe'
    },
    emberweaveGloves: {
      name: 'Glutwebhandschuhe'
    },
    duelistsGrips: {
      name: 'Griffe des Duellanten'
    },
    voidforgedGauntlets: {
      name: 'Leerengeschmiedete Panzerhandschuhe'
    },
    gripsOfTheTempest: {
      name: 'Griffe des Sturms'
    },
    trailBoots: {
      name: 'Wanderstiefel'
    },
    pathfindersBoots: {
      name: 'Stiefel des Pfadfinders'
    },
    forgeplateGreaves: {
      name: 'Schmiedeplatten-Beinschienen'
    },
    mistwalkerBoots: {
      name: 'Nebelwandler-Stiefel'
    },
    stormstrideGreaves: {
      name: 'Sturmschritt-Beinschienen'
    },
    treadsOfTheHorizon: {
      name: 'Tritte des Horizonts'
    },
    copperBand: {
      name: 'Kupferreif'
    },
    ringOfMending: {
      name: 'Ring der Heilung'
    },
    bandOfSwiftness: {
      name: 'Reif der Schnelligkeit'
    },
    castersEmblem: {
      name: 'Emblem des Zauberers'
    },
    infiltratorsCharm: {
      name: 'Amulett des Infiltrators'
    },
    timekeepersHourglass: {
      name: 'Stundenglas des Zeithüters'
    },
    oraclesHourglass: { name: 'Stundenglas des Orakels' },
    ringOfTheVampyre: {
      name: 'Ring des Vampirs'
    },
    sovereignsSignet: {
      name: 'Siegel des Souveräns'
    },
    heraldsPin: {
      name: 'Heroldsnadel'
    },
    hymnalOfTheRoad: {
      name: 'Gesangbuch der Straße'
    },
    shepherdsCrook: {
      name: 'Hirtenstab'
    },
    minstrelsHat: {
      name: 'Spielmannshut'
    },
    pilgrimsSandals: {
      name: 'Pilgersandalen'
    },
    falconersGloves: {
      name: 'Falknerhandschuhe'
    },
    bellOfTheHerd: {
      name: 'Glocke der Herde'
    },
    bannerOfTheHost: {
      name: 'Banner des Heeres'
    },
    heraldsTabard: {
      name: 'Heroldsrock'
    },
    codexOfOaths: {
      name: 'Kodex der Eide'
    },
    crownOfTheRightfulKing: {
      name: 'Krone des rechtmäßigen Königs'
    },
    scepterOfTheFirstKing: {
      name: 'Zepter des ersten Königs'
    },
    pickpocketsKnife: {
      name: 'Taschendiebmesser'
    },
    serpentsFang: {
      name: 'Schlangenzahn'
    },
    phantomRapier: {
      name: 'Phantomrapier'
    },
    fangOfTheWindless: {
      name: 'Fang der Windstille'
    },
    roguesBuckler: {
      name: 'Schurkenbuckler'
    },
    venomVial: {
      name: 'Giftfläschchen'
    },
    swiftguardBuckler: {
      name: 'Flinkwacht-Buckler'
    },
    nightshadeFlask: {
      name: 'Tollkirschenflasche'
    },
    windveilTarge: {
      name: 'Windschleier-Tartsche'
    },
    shadowdancersBuckler: {
      name: 'Schattentänzer-Buckler'
    },
    scoutsBandana: {
      name: 'Späherkopftuch'
    },
    nightcowl: {
      name: 'Nachtkapuze'
    },
    shadowveilHood: {
      name: 'Schattenschleier-Kapuze'
    },
    windrunnersCap: {
      name: 'Windläufermütze'
    },
    maskOfTheSilentWind: {
      name: 'Maske des stillen Windes'
    },
    rangersJerkin: {
      name: 'Waldläuferwams'
    },
    nightstalkerLeathers: {
      name: 'Nachtpirsch-Leder'
    },
    windridersHarness: {
      name: 'Windreiter-Geschirr'
    },
    mantleOfTheShadowDancer: {
      name: 'Mantel des Schattentänzers'
    },
    thiefsGloves: {
      name: 'Diebeshandschuhe'
    },
    cutpurseGloves: {
      name: 'Beutelschneider-Handschuhe'
    },
    glovesOfTheGale: {
      name: 'Handschuhe des Sturms'
    },
    softSoledShoes: {
      name: 'Weichsohlenschuhe'
    },
    catStepBoots: {
      name: 'Katzenschrittstiefel'
    },
    shadowstepBoots: {
      name: 'Schattenschrittstiefel'
    },
    windstrideBoots: {
      name: 'Windschrittstiefel'
    },
    luckyCoin: {
      name: 'Glücksmünze'
    },
    shadowBand: {
      name: 'Schattenreif'
    },
    sandglassOfTheSwift: {
      name: 'Sanduhr der Flinken'
    },
    talonCharm: {
      name: 'Krallenamulett'
    },
    windheart: {
      name: 'Windherz'
    },
    ashwallHeater: {
      name: 'Aschenwall-Setzschild'
    },
    wyrmhidePavise: {
      name: 'Wyrmhaut-Pavese'
    },
    footmansKettleHat: {
      name: 'Fußsoldaten-Kesselhut'
    },
    ironbrowSallet: {
      name: 'Eisenbrauen-Schallern'
    },
    warlordsBarbute: {
      name: 'Barbuta des Kriegsherrn'
    },
    helmOfTheSunderedThrone: {
      name: 'Helm des zerbrochenen Throns'
    },
    recruitsCuirass: {
      name: 'Rekrutenkürass'
    },
    stonecuttersMitts: {
      name: 'Steinmetz-Fäustlinge'
    },
    ashforgedGauntlets: {
      name: 'Aschengeschmiedete Panzerhandschuhe'
    },
    warbringerGauntlets: {
      name: 'Kriegsbringer-Panzerhandschuhe'
    },
    titanfistGauntlets: {
      name: 'Titanfaust-Panzerhandschuhe'
    },
    footmansGreaves: {
      name: 'Fußsoldaten-Beinschienen'
    },
    ironshodGreaves: {
      name: 'Eisenbeschlagene Beinschienen'
    },
    warlordsSabatons: {
      name: 'Sabatons des Kriegsherrn'
    },
    greavesOfTheMountainfall: {
      name: 'Beinschienen des Bergsturzes'
    },
    sergeantsSignet: {
      name: 'Siegel des Feldwebels'
    },
    brawlersKnuckleRing: {
      name: 'Raufbold-Schlagring'
    },
    bloodiedWarMedal: {
      name: 'Blutbefleckte Kriegsmedaille'
    },
    watchmansCudgel: {
      name: 'Knüppel des Wächters'
    },
    ironboundMace: {
      name: 'Eisengebundene Streitkolben'
    },
    stonehideCleaver: {
      name: 'Steinhaut-Spalter'
    },
    bulwarkMaul: {
      name: 'Bollwerk-Schlägel'
    },
    mountainsplitterAxe: {
      name: 'Berghalter-Axt'
    },
    everstandWarmace: {
      name: 'Standhafter Kriegsstreitkolben'
    },
    emberwallBastion: {
      name: 'Glutwall-Bastion'
    },
    stonewardenHelm: {
      name: 'Steinwächter-Helm'
    },
    colossusVisage: {
      name: 'Kolossgesicht'
    },
    diggersGauntlets: {
      name: 'Gräber-Panzerhandschuhe'
    },
    bastionGauntlets: {
      name: 'Bastions-Panzerhandschuhe'
    },
    glacierplateGauntlets: {
      name: 'Gletscherplatten-Panzerhandschuhe'
    },
    gauntletsOfEndlessVigil: {
      name: 'Panzerhandschuhe der ewigen Wacht'
    },
    hearthstoneCharm: {
      name: 'Herdstein-Talisman'
    },
    ironheartPendant: {
      name: 'Eisenherz-Anhänger'
    },
    hedgewizardsWand: {
      name: 'Wanderzauberer-Zauberstab'
    },
    frostglassStaff: {
      name: 'Glaseis-Stab'
    },
    voidthreadWand: {
      name: 'Leerenfaden-Zauberstab'
    },
    staffOfTheStarlessSky: {
      name: 'Stab des sternlosen Himmels'
    },
    studentsGrimoire: {
      name: 'Grimoire des Schülers'
    },
    frostfireOrb: {
      name: 'Frostfeuer-Kugel'
    },
    orbOfTheUnwrittenHour: {
      name: 'Kugel der ungeschriebenen Stunde'
    },
    apprenticesPointedCap: {
      name: 'Spitzhut des Lehrlings'
    },
    sagesCirclet: {
      name: 'Reif des Weisen'
    },
    cinderWizardsHat: {
      name: 'Hut des Aschemagiers'
    },
    voidseerCirclet: {
      name: 'Reif des Leerenschauers'
    },
    apprenticesRobe: {
      name: 'Robe des Lehrlings'
    },
    cinderthreadRobe: {
      name: 'Aschenfaden-Robe'
    },
    voidwovenRobe: {
      name: 'Leerengewobene Robe'
    },
    inkStainedGloves: {
      name: 'Tintenfleckige Handschuhe'
    },
    spellthreadGloves: {
      name: 'Zauberfaden-Handschuhe'
    },
    frostweaveGloves: {
      name: 'Frostgewebe-Handschuhe'
    },
    starlitGloves: {
      name: 'Sternenlicht-Handschuhe'
    },
    glovesOfTheLastWord: {
      name: 'Handschuhe des letzten Wortes'
    },
    scribesSlippers: {
      name: 'Pantoffeln des Schreibers'
    },
    moonstepSlippers: {
      name: 'Mondschritt-Pantoffeln'
    },
    emberstepBoots: {
      name: 'Glutschritt-Stiefel'
    },
    voidwalkerBoots: {
      name: 'Leerenwandler-Stiefel'
    },
    bootsOfTheWanderingStar: {
      name: 'Stiefel des Wandersterns'
    },
    glowstonePendant: {
      name: 'Leuchtstein-Anhänger'
    },
    scholarsSeal: {
      name: 'Siegel des Gelehrten'
    },
    eyeOfTheArchon: {
      name: 'Auge des Archons'
    },
    cinderRepeater: {
      name: 'Aschen-Repetierer'
    },
    glacierMortar: {
      name: 'Gletscher-Handmörser'
    },
    sparkCell: {
      name: 'Funkenzelle'
    },
    arcCapacitor: {
      name: 'Lichtbogen-Kondensator'
    },
    aetherheartCell: {
      name: 'Ätherherz-Zelle'
    },
    marksmansVisor: {
      name: 'Visier des Schützen'
    },
    sharpshootersCap: {
      name: 'Scharfschützenmütze'
    },
    gunnersHarness: {
      name: 'Geschirr des Kanoniers'
    },
    steadyhandGloves: {
      name: 'Ruhige-Hand-Handschuhe'
    },
    gunsmithsGloves: {
      name: 'Büchsenmacher-Handschuhe'
    },
    scrappersBoots: {
      name: 'Stiefel des Raufbolds'
    },
    sharpshooterBoots: {
      name: 'Scharfschützen-Stiefel'
    },
    firingLineBoots: {
      name: 'Schusslinien-Stiefel'
    },
    steadyfootBoots: {
      name: 'Standfest-Stiefel'
    },
    aetherstepBoots: {
      name: 'Ätherschritt-Stiefel'
    },
    bootsOfTheLastShot: {
      name: 'Stiefel des letzten Schusses'
    },
    brassCartridgeCharm: {
      name: 'Messinghülsen-Talisman'
    },
    deadEyeLens: {
      name: 'Adlerauge-Linse'
    },
    eagleEyeScope: {
      name: 'Adlerauge-Zielfernrohr'
    },
    criersBaton: {
      name: 'Baton des Ausrufers'
    },
    droversStandard: {
      name: 'Standarte des Viehtreibers'
    },
    marshalsSceptre: {
      name: 'Zepter des Marschalls'
    },
    balladBook: {
      name: 'Balladenbuch'
    },
    chronicleOfHeroes: {
      name: 'Chronik der Helden'
    },
    psalterOfTheHost: {
      name: 'Psalter der Heerschar'
    },
    tomeOfEternalReign: {
      name: 'Foliant der ewigen Herrschaft'
    },
    heraldsCap: {
      name: 'Kappe des Herolds'
    },
    singersCirclet: {
      name: 'Reif des Sängers'
    },
    diademOfTenThousandVoices: {
      name: 'Diadem der zehntausend Stimmen'
    },
    travelersWaistcoat: {
      name: 'Reisewams'
    },
    minstrelsMotley: {
      name: 'Gaukler-Buntrock'
    },
    troubadoursCoat: {
      name: 'Mantel des Troubadours'
    },
    marshalsGreatcoat: {
      name: 'Mantel des Marschalls'
    },
    buskersGloves: {
      name: 'Gassenmusikanten-Handschuhe'
    },
    drummersGloves: {
      name: 'Trommler-Handschuhe'
    },
    standardBearersGloves: {
      name: 'Handschuhe des Fahnenträgers'
    },
    gildedParadeGloves: {
      name: 'Vergoldete Paradehandschuhe'
    },
    glovesOfTheCrownedHand: {
      name: 'Handschuhe der gekrönten Hand'
    },
    wayfarersShoes: {
      name: 'Schuhe des Wanderers'
    },
    troubadourBoots: {
      name: 'Troubadour-Stiefel'
    },
    heraldsRidingBoots: {
      name: 'Reitstiefel des Herolds'
    },
    paradeBoots: {
      name: 'Paradestiefel'
    },
    bootsOfTheLongProcession: {
      name: 'Stiefel der langen Prozession'
    },
    silverWhistle: {
      name: 'Silberpfeife'
    },
    gatheringHorn: {
      name: 'Sammelhorn'
    },
    heartOfTheMountain: {
      name: 'Herz des Berges'
    },
    ringOfAbsolutePower: {
      name: 'Ring der absoluten Macht'
    }
  },
  bag: {
    oreCount: '{ore}: {n}',
    noOre: 'Noch kein Erz. Bau draußen in der Wildnis die Erzadern am Gestein ab.',
    equip: 'Anlegen',
    unequip: 'Ablegen',
    worn: 'Du trägst das gerade. Lege es ab, um es zu verkaufen.',
    versus: 'Im Vergleich zu {item}',
    hint: 'Tippe auf einen Gegenstand, um ihn anzusehen. Tippe erneut oder ziehe ihn auf einen Platz, um ihn anzulegen.',
    empty: 'Nichts dieser Art im Beutel.',
    slotEmpty: '{slot}: leer',
    slotHolds: '{slot}: {item}',
    filter: {
      ore: 'Erz',
      all: 'Alle',
      weapons: 'Waffen',
      armor: 'Rüstung',
      trinkets: 'Schmuck',
      herbs: 'Kräuter'
    },
    sort: {
      slot: 'Art',
      tier: 'Qualität',
      level: 'Level'
    },
    sortBy: 'Sortieren nach: {by}',
    noHerbs: 'Noch keine Kräuter. Sie wachsen draußen in der Wildnis: Lauf über eins, um es zu pflücken.',
    herbCount: '{plant}: {n}'
  },
  shop: {
    sale: "{pct} % Rabatt auf alles!",
    buy: 'Kaufen',
    sell: 'Verkaufen',
    owned: 'Im Besitz',
    empty: 'Heute sind die Regale leer.',
    goods: 'Im Angebot',
    price: 'Preis',
    value: 'Sie zahlen',
    hint: 'Tippe auf etwas im Regal oder in deinem Beutel, um es auf den Tisch zu legen, oder ziehe es hinüber.',
    buyBack: 'Heute verkauft',
    buyBackOne: 'Zurückkaufen',
    deal: 'Abgemacht!',
    say: {
      buy: 'Gute Wahl. Pass gut drauf auf, dann passt es auch auf dich auf.',
      sell: 'Na gut. Irgendwer braucht das schon.',
      back: 'Doch anders überlegt? Kein Problem, hier.',
      poor: 'Das ist leider ein bisschen mehr, als du dabeihast.'
    }
  },
  trainer: {
    learn: 'Lernen',
    known: 'Gelernt',
    friend: '{faction}: 20% Rabatt für Freunde.',
    fee: 'Preis',
    master: {
      button: '{name} meistern',
      done: 'Gemeistert: wirkt doppelt so stark.',
      skills: 'Lerne {n} Fertigkeiten dieser Klasse, um eine zu meistern.',
      points: 'Keine Meisterpunkte mehr in dieser Klasse (einen bekommst du auf Stufe 25, einen auf Stufe 35).',
      left: 'Übrige Meisterpunkte in dieser Klasse: {n}. Eine gemeisterte Fertigkeit wirkt doppelt so stark.',
      mark: 'Gemeistert'
    },
    rank: {
      label: 'Rang {n}',
      up: 'Rang steigern',
      effect: '+{effect}% Wirkung, −{cd}% Abklingzeit',
      max: 'Höchster Rang',
      level: 'Rang {n} braucht Level {lvl}.'
    },
    hint: 'Wähle eine Lektion. Ein grüner Rand heißt, du kannst sie jetzt lernen.',
    block: {
      'trial': "Du hast die Prüfung dieser Klasse noch nicht bestanden.",
      'parents': "Lerne zuerst eine Fertigkeit von {a} und eine von {b}.",
      level: 'Dein Level ist zu niedrig.',
      attrs: 'Deine Attribute sind zu niedrig.',
      gold: 'Nicht genug Gold.'
    }
  },
  healer: {
    talk: 'Setz dich und ruh dich aus. Deine Flaschen sind wieder voll. Einen größeren Gürtel kann ich dir verkaufen, wenn du magst.',
    note: 'Du nimmst {n} Tränke in jedes Gebiet mit.',
    buy: 'Noch eine Flasche · {n}',
    full: 'Mehr passt nicht an deinen Gürtel.',
    belt: 'Trankgürtel',
    slotTitle: 'Gürtel erweitert',
    slotBought: 'Ein Flaschenplatz mehr: Du nimmst jetzt {n} Heiltränke in jedes Gebiet mit und kannst {n} Manatränke vorrätig haben.',
    mana: {
      title: 'Manatränke',
      note: 'Vorrat: {n} von {max}. Sie bleiben zwischen den Besuchen bei dir.',
      buy: 'Ein Manatrank · {n}',
      full: 'Dein Vorrat ist voll.'
    }
  },
  faction: {
    order: 'Der Eiserne Orden',
    syndicate: 'Das Aschensyndikat',
    circle: 'Der Zirkel des Äthers'
  },
  npc: {
    weaponyLandfill: { name: "Weapony Landfill", talk: "Nur magische Waffen, vierzig Prozent billiger. Die Goblins brauchten sie nicht mehr." },
    caravanGuard: { name: "Karawanenwache" },
    woodsTrader: { name: "Fahrender Händler" },
    'mysteriousWanderer': { 'name': "Geheimnisvoller Wanderer" },
    'fairPip': { 'name': "Pip" },
    'fairBess': { 'name': "Die alte Bess" },
    'fairHob': { 'name': "Hob" },
    sunkenPriest: { name: "Der Versunkene Priester" },
    'fortHale': {
      'name': "Hauptmann Hale",
    },
    'fortMara': {
      'name': "Älteste Mara",
    },
    'scoutWren': {
      'name': "Späherin Wren",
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
      name: 'Schwester Aurelle'
    },
    freedPeddler: {
      talk: 'Alles, was ein Reisender braucht. Fast neu, meistens.',
      name: 'Odo Marrow'
    },
    plainsMiner: {
      name: 'Brann Pickfest'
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
      name: 'Pip der Wanderer',
      talk: 'Langer Weg, leerer Beutel? Ich habe von allem ein bisschen dabei.'
    },
    sunfordSmith: {
      name: 'Bram der Schmied',
      talk: 'Schlichter Stahl, ehrliche Preise. Lass dir Zeit.'
    },
    sunfordPeddler: {
      name: 'Tilly die Krämerin',
      talk: 'Ringe, Glücksbringer, Krimskrams. Der da bringt vielleicht sogar Glück.'
    },
    trainerAegis: {
      name: 'Ser Aldric'
    },
    trainerPyro: {
      name: 'Ember Wren'
    },
    elderMara: {
      name: 'Älteste Mara'
    },
    sunfordHealer: {
      name: 'Schwester Lune'
    },
    goblinTrader: {
      name: 'Grik der Händler',
      talk: 'Meine Familie hat das gemacht. Gute Arbeit, fairer Preis.'
    },
    captainHale: {
      name: 'Hauptmann Hale'
    },
    oakArmorer: {
      name: 'Odo der Rüstungsschmied',
      talk: 'Die Hälfte meiner Ware ist an der Mauer. Nimm, was übrig ist, wenn es passt.'
    },
    oakMasterArmorer: {
      name: 'Meister Odo',
      talk: 'Der gute Plattenpanzer ist draußen. Du hast mehr als verdient, ihn dir anzusehen.'
    },
    oakWeapons: {
      name: 'Klingen-Senna',
      talk: 'Scharf, gut ausbalanciert, fair im Preis. Fass die Schneiden nicht an.'
    },
    trainerShadow: {
      name: 'Das Flüstern'
    },
    trainerSovereign: {
      name: 'Lord Castellan'
    },
    oakHealer: {
      name: 'Bruder Fenn'
    },
    blackMarket: {
      name: 'Der Hehler',
      talk: 'Keine Fragen, auf beiden Seiten. Das Syndikat nimmt seinen Anteil.'
    },
    trainerBlood: {
      name: 'Doktor Sangrel'
    },
    syndicateBoss: {
      name: 'Madame Ash'
    },
    forgemaster: {
      name: 'Schmiedemeister Dorn'
    },
    ironWeapons: {
      name: 'Hilda Hammerhand',
      talk: 'Alles zwergengeschmiedet. Wenn eins bricht, will ich wissen, wie.'
    },
    ironAetherWorks: {
      name: 'Tüftler Voss',
      talk: 'Das alles stammt aus der Erforschung des Kerns. Vorsicht, die meisten sind geladen.'
    },
    ironArmor: {
      name: 'Garrun Eisenflanke',
      talk: 'Rüstungen auf den Ständern, Ringe im Kasten.'
    },
    ironOrderArmor: {
      name: 'Quartiermeister des Ordens',
      talk: 'Nimm, was du brauchst. Der Orden sorgt für die Seinen.'
    },
    trainerGeo: {
      name: 'Alter Steinfuß'
    },
    trainerAether: {
      name: 'Zahnradmeister Pim'
    },
    ironHealer: {
      name: 'Mutter Brynja'
    },
    exiledSovereign: {
      name: 'Lord Castellan, im Exil'
    },
    trainerChrono: {
      name: 'Der Hüter der Stunden'
    },
    mayorBrenna: {
      name: 'Bürgermeisterin Brenna Quill'
    },
    sbHealer: {
      name: 'Bruder Ansel'
    },
    sbArmorer: {
      name: 'Greta Ironvein',
      talk: 'Bergstahl zu Flusspreisen. Klopf ruhig auf alles drauf.'
    },
    sbWeapons: {
      name: 'Corvin Ashby',
      talk: 'Ashbys Feine Klingen. Jede Schneide von Hand poliert. Von meiner Hand.'
    },
    sbJeweler: {
      name: 'Tam Marlow',
      talk: 'Ringe, Talismane, Glückssteine. Alles echt. Na ja, fast alles.'
    },
    sbMasterAegis: {
      name: 'Dame Helga Stormshield'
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
      name: 'Großmutter Tova Deeproot'
    },
    sbMasterAether: {
      name: 'Professor Quint Sprocket'
    },
    sbMasterChrono: {
      name: 'Uhrwächter Selwyn'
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
      talk: 'Seltene Stücke für seltene Freunde. Nichts mit Marmeladenfingern anfassen.'
    },
    sbFence: {
      name: 'Mirela Thorne',
      talk: 'Feine Rüstungen, keine Fragen. Na ja, sehr wenige Fragen.'
    },
    sbMasterWindrunner: {
      name: 'Sefa Galewing'
    },
    sbMasterFrostwarden: {
      name: 'Halvard Rimeheart'
    },
    sbMasterLightbringer: {
      name: 'Schwester Auriel Dawnmere'
    },
    sbMasterBeastcaller: {
      name: 'Der alte Rowan Thistlefoot'
    },
    sbMasterElementalist: {
      name: 'Magistra Iris Fourwinds'
    },
    sbMasterSoulwarden: {
      name: 'Wächterin Odalys Lanternlight'
    },
    sbMasterIronmonk: {
      name: 'Meister Oru Stillwater'
    },
    sbMasterBard: {
      name: 'Lark Merriweather'
    }
  },
  quest: {
    'banditChief': { 'title': "Das Angebot des Banditenanführers", 'free': { 'label': "Befreie die Lehrer." }, 'deal': { 'label': "Verkaufe sie für 750 Gold an das Syndikat." } },
    final: 'Diese Entscheidung ist endgültig.',
    needsRep: '{faction}: Ansehen {n}',
    gold: '+{n} Gold',
    goblinKing: {
      title: 'Der Goblinkönig',
      slay: {
        label: 'Beende seine Herrschaft.'
      },
      pact: {
        label: 'Biete einen Handelspakt mit Sunford an.'
      },
      ransom: {
        label: 'Nimm seinen Schatz und lass ihm die Krone.'
      }
    },
    siege: {
      title: 'Die Belagerung von Oakhaven',
      defend: {
        label: 'Verteidige Oakhaven.'
      },
      betray: {
        label: 'Öffne dem Syndikat das Tor.'
      }
    },
    core: {
      title: 'Das Herz von Ironhold',
      destroy: {
        label: 'Zerschlage den Kern.'
      },
      study: {
        label: 'Gib ihn dem Zirkel zur Erforschung.'
      },
      sell: {
        label: 'Verkaufe ihn dem Syndikat.'
      }
    },
    oracle: {
      title: 'Das Ertrunkene Orakel',
      free: {
        label: 'Sprenge ihre Ketten.'
      },
      slay: {
        label: 'Nimm das Stundenglas, das sie bewacht.'
      }
    },
    dragon: {
      title: 'Der Leerendrache',
      slay: {
        label: 'Erschlage den Drachen.'
      },
      pact: {
        label: 'Schließe einen Pakt gegen den Erzdämon.'
      }
    },
    throne: {
      title: 'Der leere Thron',
      order: {
        label: 'Gib den Thron dem Eisernen Orden.'
      },
      syndicate: {
        label: 'Gib den Thron dem Aschensyndikat.'
      },
      circle: {
        label: 'Gib den Thron dem Zirkel des Äthers.'
      },
      shatter: {
        label: 'Zerschlage den Thron.'
      },
      claim: {
        label: 'Setz dich selbst darauf.'
      }
    }
  },
  dlg: {
    // ── The Mysterious Wanderer (afterplay phase 10) ──
    'mysteriousWanderer': {
      'hello': { '1': "So. Du hast getan, was kaum einer je schaffte. Ich spürte es auf der anderen Seite des Risses.", '2': "Ich lehre die alten Wege, die zwei Schulen zu einer verbinden. Nur denen, die sie sich verdienen." },
      'sealed': { '1': "Du hast ihn versiegelt. Schade, in gewisser Weise. Mir gefiel die Aussicht." },
      'ajar': { '1': "Du hast ihn offen gelassen. Kühn. Die Dämonen werden dich wachsam halten." },
      'again': { '1': "Wieder da. Der Weg ist lang, aber du gehst ihn gut." },
      'train': { '1': "Zeig mir beide Hälften dessen, was du bist, und ich mache eins daraus." },
      'trial': { 'say': "Welche Prüfungen meinst du?", '1': "Ein Tor gehalten ohne einen Kratzer. Ein Drache erschlagen ohne einen Sturz. Fünf höllische Schmiedestücke und fünf Siege in Folge.", '2': "Der Tod des Leviathans und eine perfekte Runde an der Hydra. Jede öffnet eine Tür, die ich dir zeigen kann." },
      'who': { '1': "Ein Wanderer. Ich ging am Rand des Risses, bevor dein Großvater geboren war. Namen nutzen sich ab." },
      'trainBack': { '1': "Übe. Zwei Schulen streiten, bevor sie sich einigen." },
      'bye': { '1': "Geh vorsichtig. Ich bin hier, bis ich es nicht mehr bin." }
    },
    'fairPip': {
      'hello': { '1': "Hereinspaziert! Neun Fässer, ein Haufen Imps und ein Hammer. Hau sie zurück in ihre Fässer!", '2': "Die Imps springen aus den Fässern. Triff zwanzig, bevor der Sand durchgelaufen ist.", '3': "Lass die goldgepanzerten in Ruhe, die kosten ein Leben. Drei Siege in Folge und der große Preis gehört dir." },
      'again': { '1': "Noch mehr Gehaue? Schnapp dir den Hammer!" },
      'play': { '1': "Hammer hoch! Da kommen sie!" },
      'who': { '1': "Pip, Impfänger von Beruf. Die hier hab ich selbst gefangen. Sie beißen." },
      'playBack': { '1': "Ha! Was für ein Radau! Nochmal?" },
      'bye': { '1': "Lass den Hammerarm locker!" }
    },
    'fairBess': {
      'hello': { '1': "Fünf Ringe, drei Köpfe, und keiner davon beißt. Ich hab sie selbst geschnitzt, also Vorsicht mit der Farbe.", '2': "Halten für den Schwung, loslassen zum Werfen. Ein Kopf nimmt den Ring nur, wenn er zur Mitte schwingt.", '3': "Jeder Kopf in Folge zählt einen mehr. Triff alle fünf, und ich zahle ordentlich." },
      'again': { '1': "Willst du dich wieder an meinem alten Mädchen versuchen?" },
      'play': { '1': "Hier sind deine Ringe. Wirf sanft, Schätzchen." },
      'who': { '1': "Vierzig Jahre auf den Jahrmarktstraßen. Die Hydra kam mit dem Krieg. Passte irgendwie." },
      'playBack': { '1': "Nicht schlecht. Mein seliger Mann warf schlechter." },
      'bye': { '1': "Vorsicht mit der Farbe beim Rausgehen." }
    },
    'fairHob': {
      'hello': { '1': "Oh. Hallo. Willst du armdrücken? Ich mach langsam. Ich versuch es.", '2': "Drück, wenn der Ring den Kreis trifft. Drückst du aus dem Takt, rutschst du ab.", '3': "Starke Arme machen es leichter. Schlag mich dreimal in Folge, und der Schmiedemeister gibt dir Rabatt." },
      'again': { '1': "Noch eine Runde? Niemand will je noch eine Runde." },
      'play': { '1': "Ellbogen auf den Tisch. Bereit, wenn du es bist." },
      'who': { '1': "Ich bin der Lehrling des Schmiedemeisters. Er sagt, ich kenne meine eigene Kraft nicht." },
      'playBack': { '1': "Gutes Spiel. Mein Arm tut morgen weh. Wahrscheinlich." },
      'bye': { '1': "Komm bald wieder. In der Schmiede ist es sehr still." }
    },
    // ── The Breaking (the afterplay, B0–B5) ──
    'story': {
      forge: { back: { '1': "Meine Schmiede brennt wieder, heißer denn je. Dämoneneisen schmilzt gut.", '2': "Bring mir, was du da draußen findest. Ich kann es jetzt höllisch schmieden." } },
      oracle: { lens: { '1': "Du hast mich einst befreit. Nun sehe ich für dich. Nimm meine Linse.", '2': "Schau hindurch, und die Karte zeigt dir, wo die großen Bestien lauern." } },
      priest: { lens: { '1': "Das Orakel ist fort, also hüte ich nun seinen Tempel. Die Sphinx bewachte dies.", '2': "Ihre Linse. Schau hindurch, und die Karte zeigt dir, wo die großen Bestien lauern." } },
      herbs: { scale: { '1': "Eine Schuppe vom Leviathan! Leicht wie ein Blatt, und sie schwimmt.", '2': "Trag sie, und das seichte Wasser trägt dich wie fester Boden." } },
      ghost: { key: { '1': "Sieh an, der, der meinen Thron nahm. Du hast meine Hydra getötet. Gut.", '2': "Nimm ihren Feuerschlüssel. Das Herz des Risses brennt, und nur Feuer öffnet es." } },
      syndicate: { key: { '1': "Die Hydra ist tot? Dann gehört ihr Feuerschlüssel dem, der zahlt. Oder dir, schätze ich.", '2': "Er öffnet das Herz des Risses. Geh und schließ ihn, bevor er mein Geschäft frisst." } },
      sealed: {
        sealed: { '1': "Und so wurde der Riss versiegelt, und die Welt begann zu heilen.", '2': "Städte wurden neu gebaut, Lieder wurden geschrieben, und in allen stand ein Name." },
        ajar: { '1': "Und so blieb der Riss einen Spalt offen, und die Welt lernte, neben ihm zu leben.", '2': "Die Mauern blieben besetzt, das Kolosseum blieb laut, und der Held blieb bereit." },
      },
      'rift': {
        'scream': {
          '1': "Der Leerenfürst fällt, und der Riss hinter ihm schreit.",
          '2': "Es war nie sein Thron. Es war sein Käfig, und er war sein Deckel.",
          '3': "Jetzt ist der Riss offen, und alles, was die Leere schlafen ließ, erwacht.",
        },
      },
      'wren': {
        'found': {
          '1': "Da bist du ja! Ich bin Wren, eine Späherin. Ich habe dich überall gesucht.",
          '2': "Sunford brennt. Alle, die fliehen konnten, sind nach Bastionsfurt gegangen.",
          '3': "Das ist die alte Festung an der Straße zu den Aschenklippen. Bitte beeil dich, sie brauchen dich.",
        },
      },
    },
    'scoutWren': {
      sealed: { '1': "Der Drache ist weg! Die Straßen fühlen sich schon leichter an." },
      'hello': {
        '1': "Du bist gekommen! Ich wusste es. Willkommen in Bastionsfurt.",
        '2': "Ich erkunde die Straßen für den Hauptmann. Frag mich, wo es Ärger gibt.",
      },
      'again': {
        '1': "Schon zurück? Die Straßen erkunden sich nicht von selbst.",
      },
      'who': {
        '1': "Wren. Ich habe Botschaften für Sunfords Wache getragen, bevor Sunford brannte.",
      },
      'rumor': {
        'plains': {
          '1': "Dämonen halten die Straße durch die Sunford-Ebenen. Sunfords Lehrer sitzen dahinter fest.",
        },
        'hollows': {
          '1': "In den Goblinhöhlen wimmelt es von Höllenhunden. Säubere sie, und Sunfords Leute können heimkehren.",
        },
        'woods': {
          '1': "Etwas mit drei Köpfen jagt im Flüsterwald. Die Kräuterkundige versteckt sich dort.",
        },
        'outskirts': {
          '1': "Zentauren reiten durchs Umland. Erreichen sie unsere Mauern, brauchen wir jedes Schwert.",
        },
        'siege': {
          '1': "Ihre Horde ist zerschlagen, aber es sammeln sich mehr. Der Hauptmann bereitet die Mauern vor.",
        },
      },
      'bye': {
        '1': "Behalte die Straßen im Auge. Ich tue es auch.",
      },
    },
    'fortHale': {
      sealed: { '1': "Der Drache ist tot. Ich hätte nie gedacht, dass ich das erlebe. Danke." },
      'siegeBack': { '1': "Noch nicht? Dann ruh dich aus. Die Mauern warten auf dich." },
      'bell': { '1': "Dann ans Tor. Sag mir, wie hart wir es halten." },
      'hello': {
        '1': "Du hast es geschafft. Gut. Wir brauchen jedes Schwert, mehr denn je.",
        '2': "Willkommen in Bastionsfurt. Alte Mauern, aber die einzigen, die noch stehen.",
      },
      'road': {
        '1': "Der Weg nach Sunford ist wieder offen. Seine Leute sind hinter unseren Mauern sicher.",
      },
      'herbs': {
        '1': "Die Kräuterkundige ist zurück, mit ihren Kräutern. Das Lazarett kann aufatmen.",
      },
      'siege': {
        '1': "Du hast die Zentauren zerschlagen. Aber ein größeres Heer kommt, und es will diese Mauern.",
      },
      'again': {
        '1': "Wir stehen noch. Die Mauern, die Männer und ich.",
      },
      'fort': {
        '1': "Eine alte Grenzfestung. Fünfzig Jahre lang leer, bis der Himmel aufriss.",
        '2': "Jetzt ist sie der letzte sichere Ort zwischen Ebene und Bergen.",
        'say': "Was ist das hier für ein Ort?",
      },
      'rumor': {
        'road': {
          '1': "Säubere die Sunford-Ebene und die Goblinhöhlen. Sunfords Leute sitzen dort draußen fest.",
        },
        'woods': {
          '1': "Die Kräuterkundige ist im Flüsterwald, und mit ihr ein Biest mit drei Köpfen. Sei bereit.",
        },
        'centaurs': {
          '1': "Zentauren im Umland. Zerschlag ihre Horde, bevor sie uns erreicht.",
        },
        'siege': {
          '1': "Ruh dich aus. Wenn die Belagerungsglocke läutet, brauche ich dich auf der Mauer.",
        },
      },
      'bye': {
        '1': "Halte dein Schwert bereit.",
      },
    },
    'fortMara': {
      sealed: { '1': "Du hast es geschafft, Kind. Jeder von uns verdankt dir ein Zuhause." },
      'siegeBack': { '1': "Ruh dich ein wenig aus, Kind. Die Glocke läutet wieder." },
      'bell': { '1': "Die Mauern des Hauptmanns hüte jetzt ich. Wähle, wie wir sie halten." },
      'hello': {
        '1': "Kind! Du lebst. Als Sunford brannte, fürchtete ich das Schlimmste.",
        '2': "Wir sind jetzt Gäste in einer Soldatenfestung, alte Frauen und alle.",
      },
      'command': {
        '1': "Hauptmann Hale fiel mit Oakhaven. Nun hört die Festung auf eine alte Älteste.",
      },
      'home': {
        '1': "Sunford wird wieder aufgebaut! Die ersten Dächer stehen. Ich könnte weinen.",
      },
      'again': {
        '1': "Immer noch hier, Kind. Ich zähle noch die Köpfe.",
      },
      'town': {
        '1': "Dämonen kamen aus dem Nachthimmel. Wir flohen mit dem, was wir tragen konnten.",
        '2': "Manche von uns kamen nicht heraus. Bring die anderen heim, wenn du kannst.",
        'say': "Was ist mit Sunford passiert?",
      },
      'rumor': {
        'road': {
          '1': "Unsere Lehrer sind noch draußen an der Sunford-Straße. Bring sie her, Kind.",
        },
        'woods': {
          '1': "Die Kräuterkundige ging in den Flüsterwald, um Kräuter zu holen, und kam nie zurück.",
        },
        'centaurs': {
          '1': "Reiter im Umland. Hufe wie Donner, jede Nacht.",
        },
        'siege': {
          '1': "Die Mauern werden bald geprüft. Ich spüre es in meinen alten Knochen.",
        },
      },
      'bye': {
        '1': "Geh vorsichtig, Kind.",
      },
    },
    intro: {
      crossing: { 1: 'Jeder Weg führt zu einer Kreuzung … und jede Kreuzung ist eine Schlacht.' },
      hero: { 1: 'Aus den stillen Feldern von Sunford brach ein junger Held auf.' },
      fire: { 1: 'Feuer folgte dem Ruf. Stahl lernte einen neuen Namen.' },
      foes: { 1: 'Goblinkönige, Frostjarle, ein Leerendrache … und der Erzdämon.' },
      begin: { 1: 'Deine Legende beginnt jetzt.' }
    },
    frostDisciple: {
      bye: {
        '1': 'Halt dich warm.'
      },
      who: {
        '2': 'Die Schmieden von Ironhold sind warm. Mir gefällt es hier.',
        '1': 'Ich habe in der Tundra gejagt. Sie haben mich einen Winter lang eingesperrt.'
      },
      trainBack: {
        '1': 'Üb. Die Kälte ist geduldig. Sei es auch.'
      },
      ready: {
        weak: {
          '1': 'Noch nicht. Mehr Kraft im Arm und im Kopf.'
        },
        able: {
          '1': 'Du bist bereit. Nächste Lektion.'
        },
        strong: {
          '1': 'Du bist stärker, als ich es war. Nimm, was du brauchst.'
        }
      },
      class: {
        say: 'Was ist ein Frostwächter?',
        '2': 'Stärke für die Klinge. Intelligenz für den Frost.',
        '1': 'Kühl sie ab, friere sie ein, dann zerbrich das Eis.'
      },
      train: {
        '1': 'Steh still. Lass die Kälte zu dir kommen. Dann schick sie zurück.'
      },
      again: {
        '1': 'Du kommst zurück. Gut.'
      },
      hello: {
        '2': 'Ivor Hask. Halvard Rimeheart hat mich den Frost gelehrt. Jetzt lehre ich ihn, hier.',
        '1': 'Frei. Gut. Die Kälte hat mich nicht bekommen, und sie auch nicht.'
      }
    },
    windDisciple: {
      bye: {
        '1': 'Behalte den Wind im Auge.'
      },
      who: {
        '2': 'Sag Sefa, dass ich lebe, ja? Sie macht sich Sorgen.',
        '1': 'Ich war auf dem Weg nach Silverbridge, als mich die Klippen erwischt haben.'
      },
      trainBack: {
        '1': 'Geh üben. Irgendwo, wo es windig ist.'
      },
      ready: {
        weak: {
          '1': 'Noch nicht. Werd erst schneller, dann komm wieder.'
        },
        able: {
          '1': 'Du bist bereit für die nächste. Schau genau hin.'
        },
        strong: {
          '1': 'Du bist jetzt schneller als ich. Nimm, was du willst.'
        }
      },
      class: {
        say: 'Was tut ein Windläufer?',
        '2': 'Geschick für flinke Füße. Technik, damit jeder Pfeil trifft.',
        '1': 'Laufen, schießen, wieder laufen. Sei nie da, wo sie hinzielen.'
      },
      train: {
        '1': 'Füße auseinander. Ausatmen. Lass den Wind ihn tragen.'
      },
      again: {
        '1': 'Hey! Der Wind ist heute gut. Wollen wir üben?'
      },
      hello: {
        '2': 'Kestrel Vane. Sefa Galewing hat mich den Bogen gelehrt. Ich kann dir beibringen, was sie mir beigebracht hat.',
        '1': 'Du hast mich rausgeholt! Ich verdanke dir alles. Na ja, eine Menge.'
      }
    },
    freedFarmers: {
      bye: {
        '1': 'Pass auf dich auf.'
      },
      who: {
        '2': 'Oakhaven hat uns aufgenommen. Wir zahlen es in Brot zurück.',
        '1': 'Banditen haben uns vom Feld geholt und im Wald verrotten lassen.'
      },
      favorDone: {
        say: 'Die Wölfe werden euch nicht mehr belästigen.',
        '2': 'Nimm das. Es ist nicht viel, aber es ist ehrlich.',
        '1': 'Endlich wieder ruhige Nächte. Wir können wieder schlafen.'
      },
      waiting: {
        say: 'Wegen der Wölfe ...',
        '1': 'Die Wölfe sind immer noch da. Letzte Nacht haben wir sie gehört.'
      },
      favor: {
        say: 'Kann ich irgendwie helfen?',
        '2': 'Dünn sie ein bisschen aus, ja? Acht sollten ihnen eine Lehre sein.',
        '1': 'Wölfe aus dem Flüsterwald holen uns immer wieder die Schafe.'
      },
      again: {
        '1__f': 'Da ist ja unsere Heldin. Lust auf einen Happen?',
        '1': 'Da ist ja unser Held. Lust auf einen Happen?'
      },
      hello: {
        '2': 'Jory Toller. Wir bewirtschaften jetzt das Land vor den Mauern. Na ja, wir versuchen es.',
        '1': 'Ohne dich wären wir tot. Ich und mein Junge. Danke.'
      }
    },
    freedHerbalist: {
      bye: {
        '1': 'Geh behutsam. Dort wächst etwas.'
      },
      who: {
        '2': 'Ganz unrecht hatten sie nicht.',
        '1': 'Eine Kräuterkundige aus den Hügeln. Die Goblins hielten mich für eine Hexe.'
      },
      favorDone: {
        say: 'Hier sind deine Sonnenblüten.',
        '2': 'Hier, deine Bezahlung. Und noch einmal meinen Dank.',
        '1': 'Oh, die sind perfekt. Riech mal!'
      },
      waiting: {
        say: 'Wegen der Sonnenblüten ...',
        '1': 'Noch auf der Suche? Sonnenblüten lieben die offene Sonne.'
      },
      favor: {
        say: 'Kann ich etwas für dich tun?',
        '2': 'Sie wachsen draußen auf der Ebene. Ich zahle gut dafür.',
        '1': 'Meine Vorräte sind in diesem Käfig verloren gegangen. Bringst du mir drei Sonnenblüten?'
      },
      again: {
        '1': 'Ah, hallo noch mal. Deine Stiefel riechen nach Moos. Gut.'
      },
      hello: {
        '2': 'Ich bin Briar. Ich sammle und trockne, was wächst. Silverbridge war so freundlich, mich aufzunehmen.',
        '1': 'Ich wusste, dass jemand kommt. Die Goblins haben Kräuter nie verstanden. Oder Freundlichkeit.'
      }
    },
    lightDisciple: {
      bye: {
        '1': 'Wandle im Licht.'
      },
      who: {
        '2': 'Sunford ist hell und ruhig. Ich brauchte beides.',
        '1': 'Ich ging zum Beten in den Versunkenen Tempel. Die Naga hatten andere Pläne.'
      },
      trainBack: {
        '1': 'Geh behutsam. Und lass sie dich kommen sehen.'
      },
      ready: {
        weak: {
          '1': 'Noch nicht. Erst ein klarerer Geist und ein wärmeres Herz.'
        },
        able: {
          '1': 'Du bist bereit für die nächste Lektion. Komm, stell dich ins Licht.'
        },
        strong: {
          '1': 'Du strahlst jetzt heller als ich. Nimm, was du brauchst.'
        }
      },
      class: {
        say: 'Was tut ein Lichtbringer?',
        '2': 'Intelligenz macht das Licht stark. Charisma macht es warm.',
        '1': 'Wir tragen die Morgendämmerung. Licht zum Kämpfen, Licht zum Heilen.'
      },
      train: {
        '1': 'Öffne deine Hände. Lass das Licht durch sie hindurchgehen, nicht aus ihnen heraus.'
      },
      again: {
        '1': 'Willkommen zurück. Die Sonne ist heute gnädig.'
      },
      hello: {
        '2': 'Ich bin Aurelle. Schwester Auriel hat mich das Licht gelehrt. Jetzt lehre ich es hier.',
        '1': 'Das Licht sei mit dir. Du hast mich im Dunkeln gefunden, das vergesse ich nicht.'
      }
    },
    freedPeddler: {
      bye: {
        '1': 'Pass auf die Banditen auf. Die teilen nicht gern.'
      },
      shopBack: {
        '1__f': 'War mir ein Vergnügen, meine Freundin.',
        '1': 'War mir ein Vergnügen, mein Freund.'
      },
      who: {
        '2': 'Jetzt verkaufe ich von Sunford aus. Hier ist es sicherer. Meistens.',
        '1': 'Banditen haben meinen Karren genommen und mich in eine Kiste gesteckt. Sehr unhöflich.'
      },
      trade: {
        '1': 'Ringe, Handschuhe, Stiefel. Für dich zum halben Preis. Na ja, fast.'
      },
      again: {
        '1__f': 'Meine Retterin! Komm, komm, die guten Sachen hab ich für dich aufgehoben.',
        '1': 'Mein Retter! Komm, komm, die guten Sachen hab ich für dich aufgehoben.'
      },
      hello: {
        '2': 'Odo Marrow, zu Diensten. Hausierer, Kesselflicker, sehr dankbarer Mann.',
        '1': 'Du! Du hast diesen Käfig aufgemacht! Ich wäre da drin verrottet.'
      }
    },
    plainsMiner: {
      forgeBack: {
        '1': 'Nicht schlecht für den ersten Schlag. Bleib dran.'
      },
      sellBack: {
        '1': 'Faires Gewicht, faire Münze. Bring mehr, wenn du welches findest.'
      },
      hello: {
        '1': 'Vorsicht, der Staub! Ach, du bist der, der die Straße freigekämpft hat.',
        '2': 'Brann Pickfest. Ich hole Erz aus diesen Hügeln.'
      },
      again: {
        '1': 'Schon wieder da? Die Ader ist heute gut.'
      },
      ore: {
        '1': 'Erz, ja? Zeig her. Ich zahle einen fairen Preis pro Brocken.'
      },
      learnSmith: {
        '1': 'Schmieden? Das fängt genau hier an: mit einer Spitzhacke und einem Fels, der glitzert.',
        '2': 'Erz abbauen, dann an einer Schmiede in deine Ausrüstung hämmern. Drei gute Schläge. Los, probier es.',
        '3': 'Hier, drei Brocken Eisen, aufs Haus. Das reicht für ein Schwert.'
      },
      forge: {
        '1': 'Leih dir meinen Amboss. Pass auf deine Finger auf.'
      },
      who: {
        '1': 'Brann. Ich hole raus, was die Schmiede hämmern. Jede gute Klinge beginnt als Fels wie dieser.'
      },
      bye: {
        '1': 'Pass auf deinen Kopf auf. Es fallen Steine.'
      }
    },
    sfShadowRoad: {
      hello: {
        '1': 'Teleportieren. Interesse?'
      },
      again: {
        '1': 'Schon wieder da, für einen neuen Trick?'
      },
      train: {
        '1': 'Gut aufpassen. Ein Schritt, und du bist ganz woanders.'
      },
      trainBack: {
        '1': 'Gut. Und jetzt such dir einen anderen Ort.'
      },
      bye: {
        '1': 'Lass dich nicht erwischen.'
      }
    },
    sfShadow: {
      hello: {
        '1': 'Hab dich nicht reinkommen hören. Das ist sonst mein Trick.',
        '2': 'Nettle Quickhand. Ich lehre die leisen Künste: Dolche, Schatten, früh verschwinden.'
      },
      again: {
        '1': 'Schon wieder da? Gut. Hat dich hoffentlich keiner gesehen.'
      },
      train: {
        '1': 'Leichte Füße, flinke Hände. Stolper nicht über deine eigene Klinge.'
      },
      class: {
        '1': 'Zuschlagen, wo keiner hinschaut, und dann ganz woanders sein.',
        '2': 'Alles läuft über Geschick. Flinke Hände, flinke Füße, flinke Abgänge.',
        say: 'Was macht eine Schattenklinge?'
      },
      ready: {
        strong: {
          '1': 'Du bist jetzt schneller als ich. Nimm dir, was du willst, ich merk\'s eh nicht.'
        },
        able: {
          '1': 'Du bist bereit für den nächsten Trick. Pass gut auf, ich zeig ihn nur einmal.'
        },
        weak: {
          '1': 'Noch nicht. Werd erst schneller, sonst stellen dir die Schatten ein Bein.'
        }
      },
      town: {
        '1': 'Ruhiges Städtchen, ehrliche Leute. Keiner schaut zweimal auf einen Bauernmantel. Perfekt.',
        say: 'Warum lehrst du hier, in Sunford?'
      },
      trainBack: {
        '1': 'Ab mit dir. Üb da, wo die Wachen nicht hinsehen.'
      },
      bye: {
        '1': 'Pass auf deinen Geldbeutel auf.'
      }
    },
    sfGeo: {
      hello: {
        '1': 'Vorsicht mit den Steinen. Manche hören zu.',
        '2': 'Harrow Flint. Ich lehre die alte Erdmagie: Stein, Wurzeln, ein kleines Beben.'
      },
      again: {
        '1': 'Ah, du bist zurück. Der Boden hat mir gesagt, dass du kommst.'
      },
      train: {
        '1': 'Füße flach, langsam atmen. Spür das Gewicht unter dir. Gut.'
      },
      class: {
        '1': 'Die Erde um Hilfe bitten. Mauern, wenn du sie brauchst, Stacheln, wenn die anderen sie nicht wollen.',
        '2': 'Stärke, um den Stein zu halten, Intelligenz, um ihn zu formen. Du brauchst beides.',
        say: 'Was macht ein Geomant?'
      },
      ready: {
        strong: {
          '1': 'Der Stein antwortet dir jetzt schneller als mir. Nimm dir, was du brauchst.'
        },
        able: {
          '1': 'Du bist bereit für die nächste Lektion. Leg die Hand auf den Boden. Hör zu.'
        },
        weak: {
          '1': 'Noch nicht. Mehr Stärke und einen klareren Kopf, sonst hört der Stein nicht auf dich.'
        }
      },
      farms: {
        '1': 'Jeden Frühling. Die Gerste wächst eine Handbreit höher, und keiner weiß, warum. Verrat\'s ihnen nicht.',
        say: 'Hilft die Erde auch den Höfen?'
      },
      trainBack: {
        '1': 'Na los. Und leg den Stein zurück, wo du ihn gefunden hast.'
      },
      bye: {
        '1': 'Geh leise. Der Boden erinnert sich.'
      }
    },
    smalltalkSunford: {
      'heroSold': { '1': "Die Straße über die Ebene ist wieder frei. Es heißt, jemand hat die Banditen bezahlt.", '2': "Frei für wen, frage ich mich?" },
      weather: {
        '1': 'Heute Nacht regnet es. Mein Knie tut schon den ganzen Tag weh.',
        '2': 'Das hat dein Knie letzte Woche auch gesagt.',
        '3': 'Und es hat geregnet, oder? Nur nicht hier.'
      },
      harvest: {
        '1': 'Die Gerste ist dieses Jahr gut geworden.',
        '2': 'Hoffen wir, dass wir sie behalten dürfen.'
      },
      goblins: {
        '1': 'Goblins haben drei Hühner vom Müllerhof geholt.',
        '2': 'Schon wieder? Das ist das zweite Mal diesen Monat.',
        '3': 'Irgendjemand sollte etwas gegen diese Höhlen unternehmen.'
      },
      kingGone: {
        '1': 'Es heißt, der Goblinkönig ist tot.',
        '2': 'Gut. Vielleicht schlafe ich jetzt mal eine ganze Nacht durch.'
      },
      pact: {
        '1': 'Ich habe heute Morgen eine Kelle von einem Goblin gekauft.',
        '2': 'Und, taugt sie was?',
        '3': 'Ehrlich gesagt besser als meine. Sag es niemandem.'
      },
      bram: {
        '1': 'Bram steht schon seit vor Sonnenaufgang am Amboss.',
        '2': 'So wird er, wenn er sich Sorgen macht.'
      },
      pie: {
        '1': 'Riecht das hier nach Apfelkuchen?',
        '2': 'Hat es. Die Kinder waren schneller.',
        '3': 'Ich backe einen neuen. Versteck ihn diesmal besser.'
      },
      road: {
        '1': 'Seit einer Woche nimmt niemand mehr die Straße durch die Ebene.',
        '2': 'Nicht mit den Banditen dort. Wer kann es ihnen verdenken.'
      },
      hero: {
        '1': 'Jemand hat die Banditen von der Ebenenstraße vertrieben.',
        '2': 'Gott sei Dank. Meine Schwester kann uns wieder besuchen.'
      }
    },
    smalltalkOakhaven: {
      prices: {
        '1': 'Zwei Silber für einen Kohl. Zwei!',
        '2': 'Durchs Tor kommt heutzutage nichts mehr billig.',
        '3': 'Dann baue ich es eben selbst an. Auf dem Dach, wenn es sein muss.'
      },
      watch: {
        '1': 'Sie haben die Wache am Tor verdoppelt.',
        '2': 'Gut. Ich schlafe dadurch etwas ruhiger.'
      },
      caravan: {
        '1': 'Die Gewürzkarawane ist schon wieder spät dran.',
        '2': 'Banditen?',
        '3': 'Oder Schlamm. Hoffen wir, dass es Schlamm ist.'
      },
      siege: {
        '1': 'Hinter den Höfen lagert ein ganzes Heer.',
        '2': 'Dann füllen wir besser den Keller, solange wir können.'
      },
      saved: {
        '1': 'Warst du auf der Mauer, als die Belagerung brach?',
        '2': 'Ich habe mich ehrlich gesagt unter meinem Bett versteckt.',
        '3': 'Die halbe Stadt auch. Wir sind trotzdem noch da.'
      },
      fountain: {
        '1': 'Ich habe eine Münze für das Glück in den Brunnen geworfen.',
        '2': 'Hoffentlich hast du dir billigeren Kohl gewünscht.'
      },
      ash: {
        '1': 'Alles riecht noch nach Rauch.',
        '2': 'Das vergeht. Am Ende vergeht alles.'
      },
      hide: {
        '1': 'Hast du gestern Nacht Stiefel auf der Straße gehört?',
        '2': 'Nicht so laut. Du weißt nicht, wer zuhört.',
        '3': 'Tut mir leid. Ich bin nur... tut mir leid.'
      },
      bread: {
        '1': 'Ich habe ein halbes Brot gefunden. Hier, nimm was.',
        '2': 'Du bist ein guter Mensch. Danke.'
      }
    },
    smalltalkIronhold: {
      ore: {
        '1': 'Gute Kupferader auf der vierten Ebene.',
        '2': 'Kupfer. Ich hatte auf Silber gehofft.',
        '3': 'Kupfer bezahlt die Miete. Silber bezahlt Träume.'
      },
      forge: {
        '1': 'Die große Esse ist seit hundert Jahren nicht kalt geworden.',
        '2': 'Mein Großvater hat sie mit angezündet, weißt du.'
      },
      beard: {
        '1': 'Du hast dir den Bart gestutzt.',
        '2': 'Bin dem Amboss zu nahe gekommen.',
        '3': 'Er wächst nach. Kürzer steht er dir sowieso besser.'
      },
      core: {
        '1': 'Tief unten in den Schächten leuchtet etwas.',
        '2': 'Da unten leuchtet nichts Gutes. Bleib oben.'
      },
      order: {
        '1': 'Die Rüstungsschmiede des Ordens arbeiten schnell, das muss man ihnen lassen.',
        '2': 'Schnell, ja. Mal sehen, ob es hält.'
      },
      circle: {
        '1': 'Die Leute vom Zirkel summen bei der Arbeit.',
        '2': 'Immerhin besser als dein Gesang.'
      },
      cold: {
        '1': 'Heute Morgen ist es bitterkalt.',
        '2': 'Dann komm an die Esse und wärm dich auf.'
      }
    },
    smalltalkKids: {
      tag: {
        '1': 'Fangen, du bist dran!',
        '2': 'Das ist unfair, ich war noch nicht bereit!'
      },
      dragon: {
        '1': 'Wenn ich groß bin, reite ich auf einem Drachen.',
        '2': 'Drachen lassen sich nicht reiten.',
        '3': 'Ein netter vielleicht schon.'
      },
      sword: {
        '1': 'Guck mal, ich hab ein Schwert gefunden!',
        '2': 'Das ist ein Stock.'
      },
      frog: {
        '1': 'Unten am Brunnen sitzt ein Frosch.',
        '2': 'Dürfen wir ihn behalten?',
        '3': 'Mama hat gesagt, keine Frösche mehr.'
      }
    },
    ui: {
      overheard: 'Stadtbewohner',
      hero: 'Du',
      leave: 'Gespräch beenden',
      topics: 'Was sagen?',
      gotGold: '{n} Gold erhalten',
      gotItem: 'Erhalten: {item}',
      gotOre: 'Erhalten: {n} × {ore}',
      hint: 'Auf deiner Karte markiert: {zone}',
      needs: {
        attr: 'Braucht {n} {attr}',
        level: 'Braucht Level {n}',
        rep: 'Braucht Ansehen {n}: {faction}',
        gold: 'Braucht {n} Gold',
        full: 'Du trägst schon alles, was geht',
        other: 'Noch nicht'
      }
    },
    hero: {
      'siege': "Besetzen wir die Mauern.",
      forge: 'Ich würde gern deine Schmiede benutzen.',
      learnSmith: 'Kannst du mir das Schmieden beibringen?',
      ore: 'Ich habe Erz zu verkaufen.',
      bye: 'Ich lass dich weitermachen.',
      trade: 'Darf ich sehen, was du hast?',
      train: 'Bringst du mir was bei?',
      heal: 'Kannst du mich zusammenflicken?',
      mana: 'Hast du etwas für Mana?',
      who: 'Wer bist du, wenn ich fragen darf?',
      rumor: 'Was gibt es Neues?',
      ready: 'Meinst du, ich bin bereit für mehr?',
      brew: 'Kannst du mir was brauen?',
      play: 'Ich bin dabei.'
    },
    sunfordSmith: {
      'helloTunnel': { '1': "Durch meinen Boden gekommen, was? Dann war das Klopfen also nicht mein Blasebalg.", '2': "Bram. Mir gehört die Schmiede. Brauchst du eine Klinge, komm zu mir." },
      forge: {
        '1': 'Die Esse ist heiß. Pass auf deine Finger auf.'
      },
      learnSmith: {
        '2': 'Schlag zu, wenn das Metall am hellsten glüht. Daneben, und es ist Schrott. Los.',
        '1': 'Schmieden? Hm. Halt den Hammer so, nicht wie eine Keule.'
      },
      ore: { '1': 'Erz, was? Zeig her. Ich zahle pro Brocken, faires Gewicht.' },
      sellBack: { '1': 'Faires Gewicht, faire Münze. Bring mehr, wenn du welches findest.' },
      forgeBack: {
        '1': 'Nicht schlecht. Aber auch nicht gut. Bleib dran.'
      },
      hello: {
        '1': 'Dich habe ich noch nie gesehen. Du hast die Straße freigekämpft, oder?',
        '2': 'Bram. Mir gehört die Schmiede. Brauchst du eine Klinge, komm zu mir.'
      },
      tunnel: { '1': "Ein Tunnel unter meiner Schmiede? Ich dachte, das Klopfen wäre mein Blasebalg." },
      kingDead: {
        '1': 'Der Goblinkönig soll tot sein. Ich werde ihn nicht vermissen.'
      },
      kingPact: {
        '1': 'Goblins handeln jetzt auf dem Platz. Das hätte ich nie gedacht.'
      },
      kingRansom: {
        '1': 'Du hast dem Goblinkönig die Krone gelassen. Er kommt wieder, weißt du.'
      },
      ending: {
        '1': 'Das ganze Reich redet von dir. Brauchst du trotzdem einen Wetzstein?'
      },
      again: {
        '1': 'Schon wieder da. Was kann ich für dich tun?'
      },
      trade: {
        '1': 'Schlichter Stahl, ehrliche Preise. Sieh dich um.'
      },
      who: {
        '1': 'Bram. Dreißig Jahre an diesem Amboss, ungefähr.',
        '2': 'Hufeisen, Pflüge, ab und zu ein Schwert. In letzter Zeit vor allem Schwerter.'
      },
      gear: {
        '1': 'Einen Schild, wenn du vorhast, getroffen zu werden. Die meisten tun das.',
        '2': 'Schwerer Stahl braucht einen starken Arm. Arbeite zuerst an deiner Stärke.',
        say: 'Was soll ich da draußen mitnehmen?'
      },
      rumor: {
        plains: {
          '1': 'Banditen auf der Straße durch die Ebene. Dort würde ich an deiner Stelle anfangen.'
        },
        hollows: {
          '1': 'Die Goblins kommen aus den Höhlen hinter der Ebene. Ihr König sitzt da unten.'
        },
        woods: {
          '1': 'Östlich der Ebene liegt der Flüsterwald. Es heißt, die Bäume bewegen sich.'
        },
        siege: {
          '1': 'Richtung Oakhaven steigt Rauch auf. Ein Heer lagert vor der Stadt.'
        },
        north: {
          '1': 'Stahl aus Ironhold kommt wieder die Straße herunter. Besser als meiner, ehrlich gesagt.'
        }
      },
      shopBack: {
        '1': 'Pass gut drauf auf, dann passt es auf dich auf.'
      },
      bye: {
        '1': 'Pass auf dich auf.'
      }
    },
    sunfordPeddler: {
      hello: {
        '1': 'Oh, hallo! Kaufst du was, oder schaust du nur? Beides ist in Ordnung.',
        '2': 'Ich bin Tilly. Ringe, Glücksbringer, Krimskrams aus aller Welt.'
      },
      rival: {
        '1': 'Hast du den Stand des Goblins gesehen? Seine Preise sind niedriger als meine. Das ist unfair.'
      },
      again: {
        '1': 'Da bist du ja! Ich habe ein paar Sachen zurückgelegt, die dir gefallen könnten.'
      },
      trade: {
        '1': 'Schau dich um. Der da bringt Glück. Wahrscheinlich.'
      },
      who: {
        '1': 'Ich wandere über die Straßen und kaufe, was die Leute loswerden wollen.',
        '2': 'Und manchmal finde ich was. Banditen lassen beim Rennen eine Menge fallen.'
      },
      trinkets: {
        '1': 'Du kannst zwei tragen, einen an jeder Hand. Da draußen zählt jede Kleinigkeit.',
        say: 'Wofür sind Schmuckstücke eigentlich gut?'
      },
      stolen: {
        '1': 'Ah. Du hast eine Art zu fragen, oder?',
        '2': 'Nimm diesen Ring, und reden wir nicht darüber, wo ich ihn gefunden habe.',
        say: 'Woher kommt das alles wirklich?'
      },
      rumor: {
        arenaShut: {
          '1': 'Südlich von hier liegt ein altes Kolosseum. Fest verschlossen, solange die Goblins plündern.'
        },
        arenaOpen: {
          '1': 'Das Kolosseum hat wieder offen. Acht Wellen, hört man. Die Leute wetten darauf.'
        },
        east: {
          '1': 'Oakhaven zahlt gut für alles, was glänzt. Es liegt im Osten, hinter dem Wald.'
        }
      },
      shopBack: {
        '1': 'Komm wieder, wenn dein Beutel schwerer ist!'
      },
      bye: {
        '1': 'Gute Reise. Halt da draußen dein Geld fest.'
      }
    },
    trainerAegis: {
      hello: {
        '1': 'Steh gerade. Du sprichst mit einem Ritter des Eisernen Ordens.',
        '2': 'Ser Aldric. Ich bringe Leuten bei, sich zwischen andere und die Gefahr zu stellen.'
      },
      saved: {
        '1': 'Oakhaven steht noch, und ich höre, du warst auf seiner Mauer. Gut gemacht.'
      },
      fallen: {
        '1': 'Du hast Oakhavens Tor geöffnet. Ich tue nicht so, als hätte ich das vergessen. Was willst du?'
      },
      dragon: {
        '1': 'Du hast den Drachen auf dem Gipfel erlegt? Das hätte ich gern gesehen.'
      },
      friend: {
        '1': 'Der Orden hält viel von dir. Für seine Freunde sind meine Lektionen billiger.'
      },
      foe: {
        '1': 'Der Orden nennt dich einen Feind. Ich unterrichte dich trotzdem. Das ist meine Entscheidung, nicht seine.',
        '1__f': 'Der Orden nennt dich eine Feindin. Ich unterrichte dich trotzdem. Das ist meine Entscheidung, nicht seine.'
      },
      again: {
        '1': 'Zurück für mehr Übungen?'
      },
      train: {
        '1': 'Gut. Sieh genau hin, ich zeige es dir nur einmal.'
      },
      class: {
        '1': 'Wir fangen die Schläge ab, die anderen gelten. Das ist einfach, und es ist schwer.',
        '2': 'Du brauchst Stärke für den Schild und Ausdauer, um ihn zu halten.',
        say: 'Was macht ein Aegis-Ritter eigentlich?'
      },
      ready: {
        strong: {
          '1': 'Du bist stark genug für das meiste, was ich kann. Arbeite weiter an deiner Ausdauer.'
        },
        able: {
          '1': 'Du bist bereit für die nächste Lektion. Werd nur nicht übermütig.'
        },
        weak: {
          '1': 'Noch nicht. Du wärst eher müde als der Schild. Mehr Stärke, mehr Ausdauer.'
        }
      },
      order: {
        '1': 'Wir halten die Straßen sicher und das Gesetz in der Hand. Manche sagen, zu fest.',
        '2': 'Steh an unserer Seite, dann werden unsere Rüstungsschmiede und Lehrer dich nicht vergessen.',
        say: 'Erzähl mir vom Eisernen Orden.'
      },
      trainBack: {
        '1': 'Übe, bis es langweilig wird. Dann mach weiter.'
      },
      bye: {
        '1': 'Geh vorsichtig.'
      }
    },
    trainerPyro: {
      hello: {
        '1': 'Oh, ein Schüler? Wunderbar. Tritt vielleicht ein Stück zurück.',
        '1__f': 'Oh, eine Schülerin? Wunderbar. Tritt vielleicht ein Stück zurück.',
        '2': 'Ich bin Ember Wren. Ich lehre Feuer. Meistens tut es, was ich sage.'
      },
      core: {
        '1': 'Du hast den Kern dem Zirkel gegeben! Ich kann kaum erwarten, was wir daraus lernen.'
      },
      friend: {
        '1': 'Der Zirkel spricht lobend von dir. Das heißt übrigens Rabatt.'
      },
      foe: {
        '1': 'Der Zirkel ist nicht gut auf dich zu sprechen. Ich unterrichte dich trotzdem. Leise.'
      },
      again: {
        '1': 'Du bist zurück! Bereit, etwas anzuzünden?'
      },
      train: {
        '1': 'Gut. Schau auf meine Hände, und halte deine Ärmel von mir fern.'
      },
      class: {
        '1': 'Meistens Dinge anzünden. Und das Feuer dann dorthin lenken, wo man es haben will.',
        '2': 'Alles kommt aus Intelligenz. Je schärfer der Geist, desto heißer die Flamme.',
        say: 'Was macht ein Pyromant eigentlich?'
      },
      ready: {
        strong: {
          '1': 'Ehrlich? Du könntest einiges davon selbst lehren. Nimm dir, was du willst.'
        },
        able: {
          '1': 'Du bist bereit für den nächsten Zauber. Komm, ich zeig ihn dir.'
        },
        weak: {
          '1': 'Leider noch nicht. Du brauchst mehr Intelligenz, sonst übernimmt das Feuer.'
        }
      },
      circle: {
        '1': 'Gelehrte. Wir erforschen, woraus die Welt besteht. Manches davon explodiert.',
        say: 'Wer ist der Zirkel des Äthers?'
      },
      trainBack: {
        '1': 'Geh und üb. Irgendwo, wo nichts Feuer fängt, bitte.'
      },
      bye: {
        '1': 'Pass auf dich auf!'
      }
    },
    elderMara: {
      'helloSold': { '1': "Die Straße über die Ebene ist also wieder frei. Das soll dein Werk sein.", '2': "Und unsere Lehrer kommen nicht nach Hause. Ich wüsste gern, warum." },
      hello: {
        '1': 'Du bist also der von der Straße. Komm her, lass dich ansehen.',
        '1__f': 'Du bist also die von der Straße. Komm her, lass dich ansehen.',
        '2': 'Ich bin Mara. Ich sorge für diese Stadt seit... oh, vierzig Jahren.'
      },
      slain: {
        '1': 'In den Höhlen ist es still. Es war hart, was du getan hast, aber wir schlafen deshalb ruhig.'
      },
      pact: {
        '1': 'Goblins verkaufen Sachen auf meinem Platz. Du hast sie dazu überredet, nicht wahr?'
      },
      ransom: {
        '1': 'Du hast sein Gold genommen und ihm die Krone gelassen. Ich verhehle nicht, dass ich enttäuscht bin.'
      },
      saved: {
        '1': 'Aus Oakhaven kam Nachricht. Das Tor hat gehalten. Ich bin froh, dass du dort warst.'
      },
      fallen: {
        '1': 'Oakhaven ist verbrannt, heißt es. Ich möchte nicht hören, wie. Heute nicht.'
      },
      ending: {
        '1': 'Man sagt, du hast über das Schicksal der Schreckensfestung entschieden. Von unserer kleinen Straße bis dahin.'
      },
      again: {
        '1': 'Setz dich einen Moment. Die Straße läuft nicht weg.'
      },
      reward: {
        '1': 'Du hast die Straße gehalten, als unsere Miliz es nicht konnte. Die Stadt hat etwas zusammengelegt.',
        '2': 'Es ist nicht viel. Es ist, was wir entbehren konnten.',
        say: 'Jemand sagte, du wolltest mich sprechen?'
      },
      quest: {
        '1': 'Die Überfälle kommen aus den Goblinhöhlen. Sie haben sich einen König gekrönt.',
        '2': 'Und du willst ihn tot sehen?',
        '3': 'Ich will, dass die Überfälle aufhören. Wie... das entscheidest du da unten.',
        '4': 'Die Höhlen liegen gleich hinter der Ebene. Bitte, sei vorsichtig.',
        say: 'Was bedrückt Sunford?'
      },
      king: {
        say: 'Wegen des Goblinkönigs...',
        slay: {
          '1': 'Er ist fort, und die Karawanen fahren wieder. Ich frage nicht, wie es sich anfühlte.'
        },
        pact: {
          '1': 'Ein Handelspakt. Meine Mutter wäre in Ohnmacht gefallen. Aber Handel ist besser als Beerdigungen.'
        },
        ransom: {
          '1': 'Gold geht schnell aus. Groll nicht. Denk daran, wenn die Überfälle wieder anfangen.'
        }
      },
      town: {
        '1': 'Hauptsächlich Bauern. Ein Schmied, eine Heilerin, zwei Lehrer, die uns aushalten.',
        '2': 'Ruh dich hier zwischen den Reisen aus. Dafür ist ein Zuhause da.',
        say: 'Erzähl mir von Sunford.'
      },
      next: {
        say: 'Wohin soll ich als Nächstes?',
        plains: {
          '1': 'Zuerst die Straße durch die Ebene. Ohne die Karawanen haben wir nichts zu essen.'
        },
        hollows: {
          '1': 'Die Goblinhöhlen. Nichts anderes ist sicher, solange die Überfälle andauern.'
        },
        woods: {
          '1': 'Nach Osten, durch den Flüsterwald. Das ist der Weg nach Oakhaven.'
        },
        oakhaven: {
          '1': 'Oakhaven wird belagert. Fällt das Umland, fällt die Stadt mit.'
        },
        north: {
          '1': 'Nach Norden, denke ich. Die Aschenklippen, und dahinter Ironhold. Es wird nur schwerer.'
        }
      },
      bye: {
        '1': 'Komm heil zu uns zurück. Mehr verlange ich nicht.'
      },
      map: {
        '1': 'Kapitän Rooks Karte! Er hat sie zerrissen und die Stücke versteckt, bevor die Goblins ihn geschnappt haben.',
        '2': "Finde sechs der Stücke, dann zeigt dir das X den Weg: irgendwo in den Aschenklippen. Grab dort nach dem Gold.",
        say: 'Ich habe ein Stück einer alten Karte gefunden.'
      }
    },
    sunfordHealer: {
      hello: {
        '1': 'Halt kurz still. Nein, du bist in Ordnung. Gewohnheit, tut mir leid.',
        '2': 'Ich bin Schwester Lune. Ich flicke zusammen, was die Straße kaputt macht.'
      },
      again: {
        '1': 'Noch heil? Gut. Setz dich trotzdem.'
      },
      heal: {
        '1': 'Setz dich, ruh dich aus. Ich fülle dir die Flaschen, bevor du gehst.'
      },
      mana: {
        '1': 'Der hier ist bitter. Trink ihn, wenn deine Zauber versiegen.'
      },
      brew: {
        '1': 'Zeig mir deine Kräuter. Ich mische etwas, das besser schmeckt als mein Manatrank.'
      },
      potions: {
        '1': 'Du nimmst ein paar Flaschen mit in jeden Kampf. Trink, bevor du es brauchst, nicht danach.',
        '2': 'Wenn du mehr tragen willst, kann ich dir einen größeren Gürtel verkaufen.',
        say: 'Wie funktionieren die Tränke?'
      },
      rumor: {
        goblins: {
          '1': 'Die Goblins bestreichen ihre Schleudersteine mit irgendwas. Wenn dir übel wird, komm zurück.'
        },
        spiders: {
          '1': 'Diese Woche habe ich drei Spinnenbisse aus dem Wald behandelt. Gib dort acht.'
        },
        burns: {
          '1': 'Aus dem Norden kommen ständig Soldaten mit Verbrennungen. Von den Aschenklippen, heißt es.'
        }
      },
      healBack: {
        '1': 'Halt deinen Gürtel voll und den Kopf unten.'
      },
      brewBack: {
        '1': 'Vorsicht, die sind heiß. Trink nicht alle auf einmal.'
      },
      bye: {
        '1': 'Pass da draußen auf dich auf.'
      }
    },
    weaponyLandfill: {
      hello: { '1': "Na, hallo! Weapony Landfill, der beste Schrotthändler weit und breit.", '2': "Nur magische Waffen, eine für jede Kampfart, und ein Schild. Alles vierzig Prozent billiger!" },
      again: { '1': "Schon wieder da? Immer noch vierzig Prozent billiger, immer noch alles magisch." },
      trade: { '1': "Such dir was aus. Vierzig Prozent runter, ohne Feilschen." },
      shopBack: { '1': "Gute Wahl! Jetzt leg es an. Im Beutel nützt es nichts." },
      bye: { '1': "Pass auf die Goblins auf. Das meiste hier gehörte mal ihnen." }
    },
    goblinTrader: {
      hello: {
        '1': 'Du bist der, der den Pakt gemacht hat. Mein König sagt, du bist hier willkommen.',
        '1__f': 'Du bist die, die den Pakt gemacht hat. Mein König sagt, du bist hier willkommen.',
        '2': 'Ich bin Grik. Ich verkaufe, was Goblins machen. Gute Arbeit, fairer Preis.'
      },
      again: {
        '1': 'Freund. Schön, dich wiederzusehen.',
        '1__f': 'Freundin. Schön, dich wiederzusehen.'
      },
      trade: {
        '1': 'Schau, bitte. Meine Familie hat das gemacht.'
      },
      king: {
        '1': 'Er isst jetzt gut. Keine Überfälle mehr. Mein Volk hat weniger Hunger.',
        '2': 'Er spricht oft von dir. Mit Respekt.',
        say: 'Wie geht es deinem König?'
      },
      town: {
        '1': 'Die Leute starren noch. Aber der Bäcker gibt mir Kuchen. Ich mag den Kuchen.',
        say: 'Wie gefällt dir Sunford?'
      },
      rumor: {
        crags: {
          '1': 'Meine Vettern graben im schwarzen Fels im Norden. Sie sagen, dort geht jetzt Feuer um.'
        },
        deep: {
          '1': 'In den tiefen Orten erwacht etwas. Goblins spüren es im Boden.'
        }
      },
      shopBack: {
        '1': 'Danke. Komm wieder.'
      },
      bye: {
        '1': 'Geh sicher, Freund.',
        '1__f': 'Geh sicher, Freundin.'
      }
    },
    captainHale: {
      hello: {
        '1': 'Noch ein Schwert. Gut. Wir brauchen jedes, das wir kriegen können.',
        '2': 'Hauptmann Hale. Ich führe, was von Oakhavens Wache übrig ist.'
      },
      saved: {
        '1': 'Das Tor hat gehalten. Dreihundert Jahre, und noch eins. Dafür stehe ich in deiner Schuld.'
      },
      ending: {
        '1': 'Du hast über die Schreckensfestung entschieden, heißt es. Meine Mauern wirken dagegen klein.'
      },
      again: {
        '1': 'Die Mauern stehen noch. Für heute jedenfalls.'
      },
      after: {
        '1': 'Schön, dich zu sehen. Oakhaven hat nichts vergessen.'
      },
      quest: {
        '1': 'Schlimm. Ein Kriegsherr namens Krag hat uns umzingelt, und er kämpft nicht umsonst.',
        '2': 'Wer bezahlt ihn?',
        '3': 'Das Aschensyndikat. Sie wollen eine eigene Stadt, und unsere hat Mauern.',
        '4': 'Zerschlag sein Lager im Umland von Oakhaven. Dort endet das, so oder so.',
        say: 'Wie schlimm ist es?'
      },
      siege: {
        '1': 'Sie haben dir ein Drittel der Stadt angeboten, oder? Mir haben sie ein Viertel angeboten.',
        '2': 'Das Syndikat wird jetzt hinter dir her sein. Gib auf den Straßen auf deinen Rücken acht.',
        say: 'Wegen der Belagerung...'
      },
      town: {
        '1': 'Eine Handelsstadt. Alles zwischen der Ebene und den Bergen zahlt hier Zoll.',
        '2': 'Deshalb will jeder sie haben. Und deshalb gebe ich sie nicht her.',
        say: 'Erzähl mir von Oakhaven.'
      },
      order: {
        '1': 'Ich unterstehe Oakhaven. Der Orden und ich sind uns meistens einig. Nicht immer.',
        say: 'Unterstehst du dem Eisernen Orden?'
      },
      rumor: {
        crags: {
          '1': 'Nördlich des Waldes ist der Boden schwarz und brennt. Die Aschenklippen. Meist Kultisten.'
        },
        mines: {
          '1': 'Ironhold schickt keinen Stahl mehr. In ihren Minen stimmt etwas nicht.'
        },
        north: {
          '1': 'Im hohen Norden ist es still geworden. Meiner Erfahrung nach ist das nie gut.'
        }
      },
      bye: {
        '1': 'Halt dein Schwert griffbereit.'
      }
    },
    oakArmorer: {
      forge: {
        '1': 'Der Amboss gehört dir. Mach etwas, das hält.'
      },
      learnSmith: {
        '2': 'Achte auf die Glut. Schlag in ihr Herz, dreimal, und das Metall erinnert sich.',
        '1': 'Du willst das Handwerk lernen? Gut. Oakhaven braucht jeden Hammer.'
      },
      ore: { '1': 'Roherz! Die Rüstkammer hat nie genug. Verkauf mir, was du entbehren kannst.' },
      sellBack: { '1': 'Jeder Brocken geht in die Mauer. Danke dir.' },
      forgeBack: {
        '1': 'Guter Stahl. Die Mauern danken dir.'
      },
      hello: {
        '1': 'Wenn du einen Helm suchst, tut es mir leid. Die sind alle oben auf der Mauer.',
        '2': 'Odo. Ich mache Rüstungen. Habe in letzter Zeit kaum geschlafen.'
      },
      again: {
        '1': 'Immer noch hier. Immer noch knapp an fast allem.'
      },
      trade: {
        '1': 'Die Hälfte meiner Ware ist an der Mauer. Nimm, was übrig ist, wenn es passt.'
      },
      who: {
        '1': 'Ich rüste diese Stadt seit zwanzig Jahren aus. Aber noch nie habe ich alles auf einmal getragen gesehen.'
      },
      armor: {
        '1': 'Platte, wenn du stehen bleibst. Leder, wenn du in Bewegung bleibst. Roben, wenn du flink bist.',
        say: 'Welche Rüstung sollte ich tragen?'
      },
      rumor: {
        backRoom: {
          '1': 'Wenn die Belagerung bricht, öffne ich den Hinterraum. Der gute Plattenpanzer liegt dort.'
        }
      },
      shopBack: {
        '1': 'Sie hält. Bisher hat sie gehalten.'
      },
      bye: {
        '1': 'Kopf runter da draußen.'
      }
    },
    oakMasterArmorer: {
      forge: {
        '1': 'Das Feuer ist angefacht und wartet. Nur zu.'
      },
      learnSmith: {
        '2': 'Drei Schläge, jeder ins Herz der Glut. Mehr Geheimnis gibt es nicht.',
        '1': 'Seit der Belagerung unterrichte ich jeden, der fragt. Komm, stell dich hierher.'
      },
      ore: { '1': 'Mehr Erz für die Mauern? Ich zahle für jeden Brocken, den du entbehren kannst.' },
      sellBack: { '1': 'Sei gesegnet. Das gibt mehr Platten für die Mauern.' },
      forgeBack: {
        '1': 'Jeder Schlag macht dich besser. Komm jederzeit wieder.'
      },
      hello: {
        '1': 'Da bist du ja! Komm herein. Der Hinterraum ist offen, und zwar für dich.',
        '2': 'Meister Odo nennt man mich jetzt. Lustig, was ein bisschen Frieden fürs Geschäft tut.'
      },
      ending: {
        '1': 'Von unserem Tor bis zur Schreckensfestung. Ich erzähle jedem, dass ich deine Rüstung angepasst habe.'
      },
      again: {
        '1': 'Schön, dich zu sehen. Was darf es heute sein?'
      },
      trade: {
        '1': 'Der gute Plattenpanzer ist draußen. Du hast mehr als verdient, ihn dir anzusehen.'
      },
      town: {
        '1': 'Geschäftig. Laut. Voller Händler, die über den Zoll meckern.',
        '2': 'Es ist wunderbar. Ich hatte seit Wochen keine ruhige Stunde.',
        say: 'Wie geht es der Stadt?'
      },
      rumor: {
        mines: {
          '1': 'Mein Stahl kommt aus Ironhold, und dort ist es still geworden. Jemand sollte nach ihren Minen sehen.'
        },
        tundra: {
          '1': 'Das beste Erz, das ich je verarbeitet habe, kam aus der Tundra. Die Männer, die es fanden, kehrten nicht zurück.'
        }
      },
      shopBack: {
        '1': 'Wenn es nicht richtig sitzt, bring es zurück. Ich richte das.'
      },
      bye: {
        '1': 'Du bist hier immer willkommen.'
      }
    },
    oakWeapons: {
      hello: {
        '1': 'Schauen oder kaufen? Beides ist in Ordnung. Fass nur die Schneiden nicht an.',
        '2': 'Senna. Ich verkaufe Klingen. Was du damit machst, ist deine Sache.'
      },
      saved: {
        '1': 'Die Belagerung ist also gebrochen. Gut für die Stadt. Für mein Geschäft war der Krieg allerdings besser.'
      },
      again: {
        '1': 'Zurück für etwas Schärferes?'
      },
      trade: {
        '1': 'Scharf, gut ausbalanciert und fair im Preis. Lass dir Zeit.'
      },
      who: {
        '1': 'Ich habe an beide Seiten von drei Kriegen verkauft. Ich bin noch hier. Die meisten von ihnen nicht.'
      },
      rumor: {
        krag: {
          '1': 'Krags Männer tragen guten Stahl. Syndikatsgeld. Lohnt sich, ihn einzusammeln, wenn du kannst.'
        },
        which: {
          '1': 'Schnelle Klingen brauchen Geschick. Bögen und Gewehre brauchen Technik. Wisse, welcher Typ du bist.'
        }
      },
      shopBack: {
        '1': 'Halte sie geölt. Rost ruiniert eine gute Schneide schneller als Knochen.'
      },
      bye: {
        '1': 'Stirb bitte nicht, solange du mir Geld schuldest.'
      }
    },
    trainerShadow: {
      hello: {
        '1': 'Du hast mich nicht kommen hören. Die meisten nicht.',
        '2': 'Man nennt mich das Flüstern. Ich lehre, wie man nicht gesehen wird.'
      },
      fallen: {
        '1': 'Die Stadt ist jetzt ruhiger. Weniger Wachen. Leichtere Arbeit, für manche von uns.'
      },
      friend: {
        '1': 'Das Syndikat hält dich für einen Freund. Freunde zahlen weniger. Merk dir das.',
        '1__f': 'Das Syndikat hält dich für eine Freundin. Freunde zahlen weniger. Merk dir das.'
      },
      foe: {
        '1': 'Das Syndikat will dich tot sehen. Ich wurde fürs Lehren bezahlt, nicht fürs Töten. Also, Unterricht.'
      },
      again: {
        '1': 'Du bist immer noch zu laut. Daran arbeiten wir.'
      },
      train: {
        '1': 'Dann leise. Achte auf meine Füße, nicht auf meine Hände.'
      },
      class: {
        '1': 'Jemand, der schon hinter dir steht. Hinein, ein Schnitt, und weg.',
        '2': 'Geschick zählt am meisten. Technik, wenn der Schnitt sitzen soll.',
        say: 'Was ist eine Schattenklinge?'
      },
      ready: {
        strong: {
          '1': 'Du bewegst dich jetzt gut. Nimm den Rest. Bring etwas Technik für den Rauch mit.'
        },
        able: {
          '1': 'Deine Hände sind schnell genug. Nächster Schritt.'
        },
        weak: {
          '1': 'Noch nicht. Du bist schwer auf den Füßen. Arbeite an deinem Geschick.'
        }
      },
      syndicate: {
        '1': 'Leute, die gemerkt haben, dass das Gesetz einen Preis hat. Ich urteile nicht. Ich werde nur bezahlt.',
        say: 'Wer ist das Aschensyndikat?'
      },
      trainBack: {
        '1': 'Jetzt übe dort, wo dich niemand sieht.'
      },
      bye: {
        '1': 'Du hast mich nie gesehen.'
      }
    },
    trainerSovereign: {
      hello: {
        '1': 'Du darfst näherkommen. So nah genügt.',
        '2': 'Lord Castellan, aus Oakhavens ältester Familie. Ich lehre Befehlsgewalt.'
      },
      saved: {
        '1': 'Meine Stadt steht, und der Name meiner Familie mit ihr. Du hast meinen Dank. Wirklich.'
      },
      friend: {
        '1': 'Ein Freund des Ordens. Ich senke mein Honorar. Bitte erzähl das nicht herum.',
        '1__f': 'Eine Freundin des Ordens. Ich senke mein Honorar. Bitte erzähl das nicht herum.'
      },
      foe: {
        '1': 'Der Orden führt deinen Namen auf einer Liste. Ich unterrichte dich trotzdem. Geld ist Geld.'
      },
      again: {
        '1': 'Ah, du schon wieder. Fahren wir fort?'
      },
      train: {
        '1': 'Nun gut. Sieh zu, wie ein Befehl gegeben wird und wie man ihm folgt.'
      },
      class: {
        '1': 'Jemand, der nicht allein kämpft. Du rufst Wachen, und sie kämpfen für dich.',
        '2': 'Dafür braucht es Charisma. Niemand folgt einem Anführer, den er nicht hören kann.',
        say: 'Was ist ein Großsouverän?'
      },
      ready: {
        strong: {
          '1': 'Du hast jetzt echte Ausstrahlung. Nimm den Rest meiner Lektionen.'
        },
        able: {
          '1': 'Deine Stimme trägt. Du bist bereit für die nächste Lektion.'
        },
        weak: {
          '1': 'Ich fürchte, dir würde noch niemand folgen. Arbeite an deinem Charisma.'
        }
      },
      family: {
        '1': 'Wir haben die Mauern gebaut, auf denen Hauptmann Hale steht. Er vergisst das. Ich erinnere ihn daran.',
        say: 'Erzähl mir von deiner Familie.'
      },
      trainBack: {
        '1': 'Dann geh. Führe jemanden.'
      },
      bye: {
        '1': 'Guten Tag.'
      }
    },
    oakHealer: {
      hello: {
        '1': 'Der Nächste! Oh, du gehst ja selbst. Das ist mal eine Abwechslung.',
        '2': 'Bruder Fenn. Vierzig Verwundete auf der Mauer, und nur ich allein.'
      },
      saved: {
        '1': 'Seit drei Tagen keine neuen Verwundeten. Ich weiß kaum, was ich mit mir anfangen soll.'
      },
      again: {
        '1': 'Du schon wieder, und auf eigenen Füßen. Gut.'
      },
      heal: {
        '1': 'Leg dich hierher, in das saubere Bett. So. Flaschen gefüllt, ab mit dir.'
      },
      mana: {
        '1': 'Manatrank. Schmeckt nach alten Münzen, aber er wirkt.'
      },
      potions: {
        '1': 'Mit einem längeren Gürtel, ja. Den verkaufe ich. Das Füllen der Flaschen ist gratis.',
        say: 'Kann ich mehr Tränke tragen?'
      },
      rumor: {
        archers: {
          '1': 'Krags Bogenschützen zielen tief. Bleib in Bewegung, dann verfehlen sie meistens.'
        },
        north: {
          '1': 'Ich sehe Verbrennungen, Erfrierungen und einen Mann, der schwört, eine Statue hätte ihn gebissen.'
        }
      },
      healBack: {
        '1': 'Ab mit dir. Komm nächstes Mal für ein Gespräch statt für Stiche.'
      },
      bye: {
        '1': 'Pass auf dich auf. Und iss etwas.'
      }
    },
    blackMarket: {
      hello: {
        '1': 'Hier gibt es keine Namen. Aber ich weiß, wer das Tor geöffnet hat. Jeder weiß das.',
        '2': 'Du kannst mich den Hehler nennen. Alles hier kam irgendwoher.'
      },
      foe: {
        '1': 'Das Syndikat mag dich gerade nicht. Dein Gold ist aber willkommen.'
      },
      again: {
        '1': 'Schon wieder da. Dir ist hoffentlich niemand gefolgt?'
      },
      trade: {
        '1': 'Keine Fragen, auf beiden Seiten. Das Syndikat nimmt seinen Anteil, du nimmst die Ware.'
      },
      who: {
        '1': 'Vor dem Feuer habe ich Kerzen verkauft. Ehrliche Arbeit. Hat sich nicht gelohnt.'
      },
      armor: {
        '1': 'Die Rüstungsschmiede sind weg, Freund. Du weißt besser als ich, warum.',
        '1__f': 'Die Rüstungsschmiede sind weg, Freundin. Du weißt besser als ich, warum.',
        say: 'Gibt es Rüstungen zu kaufen?'
      },
      rumor: {
        citadel: {
          '1': 'Letztes Jahr tauchte im hohen Norden eine Festung auf. Niemand hat sie gebaut.'
        },
        crystals: {
          '1': 'Jemand kauft jeden Leerenkristall auf, den er finden kann. Nicht wir. Das beunruhigt mich.'
        }
      },
      shopBack: {
        '1': 'Du warst nie hier.'
      },
      bye: {
        '1': 'Gib acht, wohin du trittst. Der Schutt verschiebt sich.'
      }
    },
    trainerBlood: {
      hello: {
        '1': 'Ein Besucher. Bitte fass die Gläser nicht an.',
        '1__f': 'Eine Besucherin. Bitte fass die Gläser nicht an.',
        '2': 'Doktor Sangrel. Oakhavens neue Herren fragen nicht, was ich lehre. Das ist erholsam.'
      },
      found: {
        '1': 'Du hast mich gefunden. Nicht viele suchen an so einem Ort nach einem Arzt.',
        '2': 'Doktor Sangrel. Städte verbrennen Leute wie mich, also arbeite ich dort, wo es keine gibt.'
      },
      friend: {
        '1': 'Das Syndikat bürgt für dich. Seinen Freunden berechne ich weniger. Meine Ansprüche bleiben dieselben.'
      },
      foe: {
        '1': 'Das Syndikat würde gut für dein Blut zahlen. Mir wäre lieber, du gibst es hier aus.'
      },
      again: {
        '1': 'Du siehst blass aus. Gut. Das passt zur Arbeit.'
      },
      train: {
        '1': 'Krempel den Ärmel hoch. Es wird wehtun. Das ist ja gerade der Sinn.'
      },
      class: {
        '1': 'Du bezahlst für Macht mit deiner eigenen Gesundheit und holst sie dir von deinen Feinden zurück.',
        '2': 'Ausdauer ist, was du ausgeben kannst. Intelligenz ist, wie gut du es ausgibst.',
        say: 'Was ist ein Blutalchemist?'
      },
      ready: {
        strong: {
          '1': 'Eine bemerkenswerte Konstitution. Du darfst fast alles lernen.'
        },
        able: {
          '1': 'Du bist robust genug für die nächste Lektion.'
        },
        weak: {
          '1': 'Du würdest beim ersten Schnitt umkippen. Bau bitte zuerst deine Ausdauer auf.'
        }
      },
      jars: {
        '1': 'Proben. Größtenteils freiwillig gegeben.',
        say: 'Was ist in den Gläsern?'
      },
      trainBack: {
        '1': 'Mach dir unbedingt Notizen. Ich würde gern hören, wie es läuft.'
      },
      bye: {
        '1': 'Bleib gesund. Das meine ich ernst.'
      }
    },
    syndicateBoss: {
      hello: {
        '1': 'Du bist also der, der das Tor geöffnet hat. Setz dich. Einen Stuhl hast du dir verdient.',
        '1__f': 'Du bist also die, die das Tor geöffnet hat. Setz dich. Einen Stuhl hast du dir verdient.',
        '2': 'Man nennt mich Madame Ash. Oakhaven gehört jetzt uns. Zum Teil dank dir.'
      },
      throneOurs: {
        '1': 'Die Schreckensfestung, in unseren Händen. Du warst jede Münze wert.'
      },
      throneLost: {
        '1': 'Du hast den Thron jemand anderem gegeben. Darüber reden wir noch. Nicht heute.'
      },
      foe: {
        '1': 'Du hast gegen uns gearbeitet. Setz dich trotzdem. Ich will wissen, mit wem ich es zu tun habe.'
      },
      again: {
        '1': 'Schon wieder da. Was kann das Syndikat für dich tun?'
      },
      cut: {
        '1': 'Und den bekommst du. Einen Anteil an einer Ruine, vorerst. Hier ist der von dieser Saison.',
        '2': 'Er wird wachsen. Eine Ruine zahlt sich sehr gut aus, wenn einem ihr einziger Markt gehört.',
        say: 'Mir wurde ein Anteil an Oakhaven versprochen.'
      },
      syndicate: {
        '1': 'Was jeder will. Wir tun nur nicht so, als wäre es anders.',
        '2': 'Bleib freundlich, dann berechnen dir das Flüstern und der Doktor weniger.',
        say: 'Was will das Syndikat eigentlich?'
      },
      order: {
        '1': 'Natürlich sind sie das. Du hast eine ihrer Städte niedergebrannt. Nimm zusätzliche Tränke mit.',
        say: 'Der Eiserne Orden ist hinter mir her.'
      },
      rumor: {
        core: {
          '1': 'Die Zwerge haben in ihren Minen etwas gefunden. Einen Kern. Bring ihn uns und nenne deinen Preis.'
        },
        sold: {
          '1': 'Der Kern ist sicher angekommen. Du würdest staunen, was er mit einem Schloss anstellt.'
        },
        north: {
          '1': 'Alles, was etwas wert ist, ist nach Norden gezogen. Wir auch.'
        }
      },
      bye: {
        '1': 'Lass dich mal wieder blicken. Fremde behalten wir im Auge.'
      }
    },
    forgemaster: {
      hello: {
        '1': 'Du kommst durch die Minen. Ich rieche den Staub an dir.',
        '2': 'Dorn. Schmiedemeister von Ironhold. Und ich habe ein Problem so groß wie ein Berg.'
      },
      destroyed: {
        '1': 'Das Licht ist aus, und die Golems sind Schrott. Meine Bergleute haben gestern Abend gesungen. Zum ersten Mal seit einem Jahr.'
      },
      studied: {
        '1': 'Blaues Feuer in meinen Essen und Gelehrte in Roben in meinen Hallen. Die Arbeit ist wenigstens gut.'
      },
      sold: {
        '1': 'Du hast ihn verkauft. Die Golems laufen immer noch, und meine Minen sind immer noch ein Grab. Lass mich in Ruhe.'
      },
      ending: {
        '1': 'Der Thron ist also entschieden. Gut. Vielleicht können wir jetzt wieder graben.'
      },
      again: {
        '1': 'Was ist? Die Esse wartet nicht.'
      },
      quest: {
        '1': 'Wir gruben nach Eisen und fanden ein Herz. Einen Äther-Kern. Man spürt ihn schlagen.',
        '2': 'Und die Golems?',
        '3': 'Sie bewegen sich in seinem Rhythmus. Drei Mächte haben geschrieben und wollen ihn. Keiner traue ich.',
        '4': 'Du erreichst ihn als Erster, ganz unten in den Minen von Ironhold. Was dann geschieht, liegt bei dir.',
        '4__f': 'Du erreichst ihn als Erste, ganz unten in den Minen von Ironhold. Was dann geschieht, liegt bei dir.',
        say: 'Was ist unten in den Minen passiert?'
      },
      core: {
        say: 'Wegen des Kerns...',
        destroy: {
          '1': 'Du hast ein Wunder zerstört, um mein Volk zu retten. Der Orden schickte Rüstungsschmiede. Ich schickte Bier.'
        },
        study: {
          '1': 'Die Leute vom Zirkel sind seltsam, aber ihre Gewehre schießen gerade. Na gut.'
        },
        sell: {
          '1': 'Du hast es für Gold getan. Ich hoffe, es wärmt dich.'
        }
      },
      town: {
        '1': 'Der beste Stahl im Reich, wenn die Minen laufen.',
        '2': 'Steinfuß lehrt Erde, Pim lehrt Maschinen. Beide reden dir ein Loch in den Bauch.',
        say: 'Erzähl mir von Ironhold.'
      },
      rumor: {
        tundra: {
          '1': 'Östlich der Klippen wird das Land weiß. Die Frostbiss-Tundra. Riesen, und Schlimmeres.'
        },
        citadel: {
          '1': 'Meine Späher haben im Norden eine Festung gesehen, die letztes Jahr noch nicht da war. Das gefällt mir nicht.'
        },
        fortress: {
          '1': 'Alles endet an der Schreckensfestung. Jede Straße nach Norden führt dorthin.'
        }
      },
      bye: {
        '1': 'Geh gut.'
      }
    },
    ironWeapons: {
      forge: {
        '1': 'Pass auf die Funken auf, und fass meinen guten Hammer nicht an.'
      },
      learnSmith: {
        '2': 'Die Glut sagt dir, wann. Dein Arm sagt dir, wie fest. Drei Schläge.',
        '1__f': 'Eine Oberweltlerin am Amboss? Na, jeder fängt mal irgendwo an.',
        '1': 'Ein Oberweltler am Amboss? Na, jeder fängt mal irgendwo an.'
      },
      ore: { '1': 'Gutes, ehrliches Metall. Leg es hin, ich zahle pro Brocken.' },
      sellBack: { '1': 'Fairer Handel. Ironhold zahlt immer für gutes Metall.' },
      forgeBack: {
        '1': 'Ein Zwerg hätte es besser gemacht. Aber nicht viel besser.'
      },
      hello: {
        '1': 'Vorsicht mit der Auslage. Die sind auf beiden Seiten scharf.',
        '2': 'Hilda Hammerhand. Jedes Stück hier wurde von Zwergenhand geschmiedet.'
      },
      dragon: {
        '1': 'Du hast den Drachen erlegt? Hoffentlich mit einer meiner Klingen.'
      },
      again: {
        '1': 'Zurück für richtigen Stahl?'
      },
      trade: {
        '1': 'Zwergengeschmiedet. Wenn eins davon bricht, will ich wissen, wie.'
      },
      who: {
        '1': 'Meine Mutter schmiedete für Könige. Ich schmiede für jeden, der zur Tür hereinkommt.'
      },
      rumor: {
        golems: {
          '1': 'Die Golems da unten sind aus unserem eigenen Eisen. Das schmerzt, kann ich dir sagen.'
        },
        arm: {
          '1': 'Eine gute Klinge macht die halbe Arbeit. Den Rest muss deine Stärke tun.'
        }
      },
      shopBack: {
        '1': 'Bring sie stumpf zurück, und ich weiß, dass du sie gut genutzt hast.'
      },
      bye: {
        '1': 'Schlag hart zu.'
      }
    },
    ironAetherWorks: {
      hello: {
        '1': 'Vorsicht, die ist geladen. Die meisten sind es, ehrlich gesagt.',
        '2': 'Tüftler Voss. Der Zirkel hat mich geschickt, um den Kern zu erforschen. Er hat uns so viel gelehrt.'
      },
      again: {
        '1': 'Ah, gut. Seit deinem letzten Besuch habe ich ein paar Dinge geändert.'
      },
      trade: {
        '1': 'Alles hier stammt aus der Erforschung des Kerns. Richte es nur nicht auf mich.'
      },
      core: {
        '1': 'Dieses Metall kann ein bisschen denken. Ich versuche, nicht darüber nachzugrübeln.',
        say: 'Was hat dich der Kern gelehrt?'
      },
      rumor: {
        heat: {
          '1': 'Gewehre laufen auf Technik, und sie laufen heiß. Frag Pim nach der Hitze, bevor du dir die Hand verbrennst.'
        }
      },
      shopBack: {
        '1': 'Sag mir, wie es sich schlägt. Ich führe Notizen.'
      },
      bye: {
        '1': 'Achte auf den Rückstoß.'
      }
    },
    ironArmor: {
      forge: {
        '1': 'Die Schmiede ist bereit, wenn du es bist.'
      },
      learnSmith: {
        '2': 'Erhitzen, schlagen, wenden. Drei Schläge, mitten in die Glut. Dann abkühlen lassen.',
        '1': 'Plattenrüstung ist Geduldsarbeit. Ich zeige dir die Grundlagen.'
      },
      ore: { '1': 'Lass mich wiegen. Wähl, was du verkaufst, ich zähle die Münzen.' },
      sellBack: { '1': 'Gewogen und bezahlt. Gut.' },
      forgeBack: {
        '1': 'Lass es abkühlen, bevor du es anlegst.'
      },
      hello: {
        '1': 'Garrun. Rüstungen auf den Ständern, Ringe im Kasten.'
      },
      again: {
        '1': 'Zurück. Was brauchst du?'
      },
      trade: {
        '1': 'Diese Platte hält die Keule eines Riesen ab. Sieh sie dir an.'
      },
      quiet: {
        '1': 'Nicht viel, was sich zu sagen lohnt.',
        say: 'Du redest nicht viel, was?'
      },
      rumor: {
        giants: {
          '1': 'Riesen in der Tundra. Keulen wie Baumstämme. Ich würde die schwere Platte nehmen.'
        },
        demons: {
          '1': 'Dämonen im Norden. Feuer und Klauen. Ich würde die schwere Platte nehmen.'
        }
      },
      shopBack: {
        '1': 'Gute Wahl.'
      },
      bye: {
        '1': 'Pass auf dich auf.'
      }
    },
    ironOrderArmor: {
      forge: {
        '1': 'Benutze die Schmiede des Ordens mit Ehre.'
      },
      learnSmith: {
        '2': 'Disziplin am Amboss wie auf dem Feld. Drei Schläge, treu der Glut.',
        '1': 'Der Orden rüstet seine Freunde aus. Ich werde dich unterrichten.'
      },
      ore: { '1': 'Der Orden kauft Erz für den Krieg. Verkauf, was du entbehren kannst.' },
      sellBack: { '1': 'Deine Bezahlung ist vermerkt. Der Orden dankt dir.' },
      forgeBack: {
        '1': 'Gut geschmiedet. Diene gut darin.'
      },
      hello: {
        '1': 'Du hast den Kern zerstört. Der Orden erinnert sich daran.',
        '2': 'Ich bin hier der Quartiermeister des Ordens. Unsere Waffenkammern stehen dir offen.'
      },
      throneOurs: {
        '1': 'Der Orden hält die Schreckensfestung, dank dir. Rührt euch. Das hast du verdient.'
      },
      foe: {
        '1': 'Der Orden hat dich auf einer Liste. Meine Befehle sagen, ich soll dir trotzdem verkaufen. Ich folge ihnen.'
      },
      again: {
        '1': 'Was brauchst du?'
      },
      trade: {
        '1': 'Nimm, was du brauchst. Der Orden sorgt für die Seinen.'
      },
      order: {
        '1': 'Vorerst nichts. Das kommt nicht oft vor. Genieß es.',
        say: 'Was will der Orden von mir?'
      },
      rumor: {
        throne: {
          '1': 'Der Orden wird den Thron in der Schreckensfestung wollen. Er wird sich erinnern, wer geholfen hat.'
        }
      },
      shopBack: {
        '1': 'Gib gut acht darauf. Es ist Eigentum des Ordens, bis du darin geblutet hast.'
      },
      bye: {
        '1': 'Weitermachen.'
      }
    },
    trainerGeo: {
      hello: {
        '1': 'Langsam. Der Berg läuft nicht weg.',
        '2': 'Man nennt mich Alter Steinfuß. Ich höre auf den Boden. Manchmal antwortet er.'
      },
      core: {
        '1': 'Der Berg fühlt sich anders an, seit du da unten warst. Ruhiger, oder leerer.'
      },
      dragon: {
        '1': 'Gestern flog ein Drache über den Gipfel und ließ uns in Ruhe. Das war dein Werk, hört man.'
      },
      again: {
        '1': 'Da bist du ja. Ich dachte, du kommst wieder.'
      },
      train: {
        '1': 'Stell die Füße fest auf. Spürst du das? Nein? Genau da fangen wir an.'
      },
      class: {
        '1': 'Wir errichten Mauern, rufen Stacheln herauf und brechen den Boden, wenn es sein muss.',
        '2': 'Stärke, um den Stein zu bewegen. Intelligenz, um zu wissen, wohin er will.',
        say: 'Was macht ein Geomant?'
      },
      ready: {
        strong: {
          '1': 'Der Stein kennt dich jetzt. Lerne den Rest, wenn du so weit bist.'
        },
        able: {
          '1': 'Du stehst fest genug für die nächste Lektion.'
        },
        weak: {
          '1': 'Noch nicht. Der Stein bewegt sich nicht für dich. Bau deine Stärke auf.'
        }
      },
      factions: {
        '1': 'Keinem. Orden und Gilden kommen und gehen. Der Berg bleibt.',
        say: 'Welcher Fraktion dienst du?'
      },
      trainBack: {
        '1': 'Lass dir Zeit damit. Der Boden ist geduldig.'
      },
      bye: {
        '1': 'Geh leisen Schrittes.'
      }
    },
    trainerAether: {
      hello: {
        '1': 'Ah, warte, fass das nicht an! Oder das. Stell dich auf den Teppich, der ist sicher.',
        '2': 'Zahnradmeister Pim. Ich baue Gewehre, Türme und eine Menge Hitzeanzeigen.'
      },
      core: {
        '1': 'Du hast den Kern dem Zirkel gegeben! Seitdem habe ich kaum geschlafen. Im guten Sinn.'
      },
      oracle: {
        '1': 'Der Zirkel tobt wegen des Orakels. Ich baue nur Sachen. Ich möchte mich da lieber nicht einmischen.'
      },
      friend: {
        '1': 'Du bist ein Freund des Zirkels, deshalb ist dein Unterricht billiger. Den Papierkram habe ich erledigt.',
        '1__f': 'Du bist eine Freundin des Zirkels, deshalb ist dein Unterricht billiger. Den Papierkram habe ich erledigt.'
      },
      foe: {
        '1': 'Der Zirkel sagt, ich soll dich nicht unterrichten. Ich tue es trotzdem. Sag es ihnen nicht.'
      },
      again: {
        '1': 'Oh gut, du hast noch alle Finger.'
      },
      train: {
        '1': 'Gut. Erst die Sicherheit, dann der laute Teil.'
      },
      class: {
        '1': 'Gewehre, Türme und eine Hitzeanzeige. Schießen, bauen und Dampf ablassen, bevor man blockiert.',
        '2': 'Meistens Technik. Etwas Intelligenz für die größeren Maschinen.',
        say: 'Was ist ein Äthertechniker?'
      },
      ready: {
        strong: {
          '1': 'Du kennst dich jetzt mit Türmen aus. Nimm die großen Maschinen.'
        },
        able: {
          '1': 'Ruhige Hände. Du bist bereit für die nächste.'
        },
        weak: {
          '1': 'Dein Zielen ist noch etwas wackelig. Steck ein paar Punkte in Technik.'
        }
      },
      heat: {
        '1': 'Alles blockiert für ein paar Sekunden. Früh Dampf ablassen, und oft. Glaub mir das.',
        say: 'Was passiert, wenn ich überhitze?'
      },
      trainBack: {
        '1': 'Und denk daran, die Hitze abzulassen, bevor sie dich ablässt.'
      },
      bye: {
        '1': 'Sei vorsichtig da draußen!'
      }
    },
    ironHealer: {
      hello: {
        '1': 'Stiefel bitte an der Tür ausziehen. Ich habe gerade erst gefegt.',
        '2': 'Mutter Brynja. Ich habe die meisten gebrochenen Knochen in diesem Berg gerichtet.'
      },
      ending: {
        '1': 'Du warst in der Schreckensfestung und bist zurückgekommen. Setz dich. Lass mich dich ansehen.'
      },
      again: {
        '1': 'Noch am Leben. Gut. Sitz.'
      },
      heal: {
        '1': 'Trink das, und zieh nicht so ein Gesicht. Deine Flaschen sind voll.'
      },
      mana: {
        '1': 'Hier. Es schmeckt furchtbar. Trink es, wenn deine Magie ausgeht, nicht vorher.'
      },
      potions: {
        '1': 'Ich kann dir einen längeren Gürtel verkaufen. Fünf Flaschen sind alles, was man tragen und trotzdem rennen kann.',
        say: 'Kann ich mehr Tränke tragen?'
      },
      rumor: {
        tundra: {
          '1': 'Die Tundra holt sich Finger und Zehen. Bleib in Bewegung, und schlaf nicht im Schnee ein.'
        },
        temple: {
          '1': 'Hinter der Tundra liegt ein versunkener Tempel. Die Naga dort machen keine Gefangenen.'
        },
        rift: {
          '1': 'Was auch immer in diesem Riss ist, ich kann es nicht nähen. Lass es nicht an dich heran.'
        }
      },
      healBack: {
        '1': 'Ab mit dir. Und iss was, du bist zu dünn.'
      },
      bye: {
        '1': 'Komm heil zurück.'
      }
    },
    exiledSovereign: {
      hello: {
        '1': 'Du. Du hast mein Tor geöffnet.',
        '2': 'Ich unterrichte jetzt in einem Keller, weil ich essen muss. Halte das nicht für Vergebung.'
      },
      ending: {
        '1': 'Der Thron ist also entschieden, und Oakhaven ist immer noch Asche. Ich hoffe, es war es wert.'
      },
      again: {
        '1': 'Du bist zurück. Mein Honorar hat sich nicht geändert.'
      },
      train: {
        '1': 'Ich bringe dir bei zu befehlen. Ob du es verdienst, ist eine andere Frage.'
      },
      class: {
        '1': 'Jemand, dem andere folgen. Wachen kommen, wenn du rufst, und kämpfen auf dein Wort.',
        '2': 'Es läuft über Charisma. Du hast welches. Das macht es so schwer zu verzeihen.',
        say: 'Was ist ein Großsouverän?'
      },
      ready: {
        strong: {
          '1': 'Du hast die Ausstrahlung für alles. Ich wünschte, du hättest sie besser genutzt.'
        },
        able: {
          '1': 'Du bist bereit für die nächste Lektion. Ich tue nicht so, als würde ich mich freuen.'
        },
        weak: {
          '1': 'Noch würde dir niemand folgen. Arbeite an deinem Charisma.'
        }
      },
      oakhaven: {
        '1': 'Dreihundert Jahre. Meine Familie hat diese Mauern gebaut.',
        '2': 'Bitte erkläre nichts. Nichts, was du sagen könntest, macht es wieder gut.',
        say: 'Wegen Oakhaven...'
      },
      trainBack: {
        '1': 'Geh. Übe an jemand anderem.'
      },
      bye: {
        '1': 'Lass mich bitte allein.'
      }
    },
    trainerChrono: {
      fled: {
        '1': 'Du hast sie getötet. Ich sah es seit Jahren kommen, und es schmerzt trotzdem.',
        '2': 'Ich bin der Hüter der Stunden. Ich unterrichte dich. Sie hat mir gesagt, dass ich es tun würde.'
      },
      hello: {
        '1': 'Da bist du ja. Ich erwarte dich schon eine Weile. Oder werde es erwartet haben.',
        '2': 'Ich bin der Hüter der Stunden. Ich lehre, die Zeit ein wenig zu biegen.'
      },
      freed: {
        '1': 'Sie ist frei. Zum ersten Mal weiß ich nicht, was als Nächstes geschieht. Es ist wunderbar.'
      },
      friend: {
        '1': 'Der Zirkel hält viel von dir, also kostet der Unterricht weniger. Das wurde letzte Woche beschlossen.'
      },
      foe: {
        '1': 'Der Zirkel ist jetzt wütend auf dich. Das geht vorbei. Bis dahin halten wir es leise.'
      },
      again: {
        '1': 'Willkommen zurück. Du kommst genau rechtzeitig.'
      },
      train: {
        '1': 'Sieh genau hin. Dann sieh noch einmal hin, einen Moment früher.'
      },
      class: {
        '1': 'Wir halten einen Feind in der Zeit fest, beschleunigen einen Freund und nehmen einen Fehler zurück.',
        '2': 'Intelligenz, um den Faden zu sehen. Technik, um an ihm zu ziehen.',
        say: 'Was ist ein Chronoweber?'
      },
      ready: {
        strong: {
          '1': 'Du hältst den Faden gut. Nimm den Rest, wann immer du willst.'
        },
        able: {
          '1': 'Du bist bereit. Ich wusste es, bevor du gefragt hast.'
        },
        weak: {
          '1': 'Der Faden rutscht dir immer weg. Mehr Intelligenz und mehr Technik.'
        }
      },
      oracle: {
        say: 'Erzähl mir vom Orakel.',
        freed: {
          '1': 'Sie sah jedes Ende außer ihrem eigenen. Jetzt darf sie es herausfinden.'
        },
        slain: {
          '1': 'Sie hat sich nicht gewehrt. Sie hatte es schon gesehen. Bitte frag mich nicht noch einmal.'
        },
        waits: {
          '1': 'Sie sieht jedes Ende. Das ist schwer zu tragen. Sei nett zu ihr.'
        }
      },
      trainBack: {
        '1': 'Später wird es Sinn ergeben. Meistens tut es das.'
      },
      bye: {
        '1': 'Bis wir uns wiedersehen. Oder davor.'
      }
    },
    quest: {
      'banditChief': {
        'ask': { '1': "Warte! Öffne den Käfig noch nicht. Wir können uns einigen.", '2': "Die vier sind dem Syndikat mehr wert als irgendeinem kleinen Dorf.", '3': "Lass meine Männer sie mitnehmen, und 750 Gold gehören dir. Niemand muss davon erfahren." },
        'free': { 'say': "Behalt dein Gold. Her mit dem Schlüssel.", '1': "Schön! Dann nimm ihn. Aber dein Gesicht vergesse ich nicht." },
        'deal': { 'say': "Abgemacht. Nimm sie mit.", '1': "Die Männer des Anführers fahren den Käfig fort, und das Gold des Syndikats wechselt den Besitzer.", '2': "Ein Vergnügen. Das Syndikat wird sich deinen Namen merken." }
      },
      seal: {
        ask: { '1': "Der Älteste Drache ist tot, und der Riss liegt offen vor dir.", '2': "Du könntest ihn jetzt versiegeln, für immer. Die Bestien würden wieder schlafen.", '3': "Oder du lässt ihn einen Spalt offen, und die Mutigsten messen sich mit dem, was hindurchkommt." },
        seal: { say: "Versiegle ihn. Für immer.", '1': "Der Riss schließt sich wie eine heilende Wunde, und der Himmel wird still." },
        ajar: { say: "Lass ihn einen Spalt offen. Wir werden bereit sein.", '1': "Der Riss bleibt einen Spalt offen, und etwas dahinter lacht." },
      },
      goblinKing: {
        ask: {
          '1': 'Halt. Bitte. Ich ergebe mich.',
          '2': 'Mein Volk plündert, weil es hungrig ist. Das ist die Wahrheit.',
          '3': 'Lass uns stattdessen einen Handel schließen. Dein Volk und meines.'
        },
        slay: {
          '1': 'Der Goblinkönig fällt, und die Höhlen leeren sich.',
          '2': 'Sunford schläft ruhiger, und der Eiserne Orden hört deinen Namen.',
          say: 'Kein Handel. Deine Überfälle enden hier.',
          3: 'Sagt Tusker... er war immer der bessere König.'
        },
        pact: {
          '1': 'Handel. Ja. Ich schwöre es, bei meiner Krone.',
          '2': 'Goblinhändler bauen auf Sunfords Platz ihre Stände auf und verkaufen, was kein Schmied dort machen könnte.',
          say: 'Hör auf mit den Überfällen und handle stattdessen mit Sunford. Schwöre es.',
          3: 'Und Tusker behält seinen eigenen Stuhl am Tisch. Nicht verhandelbar.'
        },
        ransom: {
          '1': 'Alles? ...Gut. Nimm es und geh.',
          '2': 'Du gehst mit Goblingold. Die Überfälle beginnen wieder, aber das Syndikat ist zufrieden.',
          say: 'Gib mir deinen Schatz, dann darfst du deine Krone behalten.',
          3: 'Nimm das Gold. Aber der Sattel bleibt. Tusker mag den Sattel.'
        }
      },
      siege: {
        ask: {
          '1': 'Genug. Du kämpfst gut, das gebe ich zu.',
          '2': 'Das Syndikat zahlt weit besser, als diese Stadt es je wird.',
          '3': 'Öffne uns heute Nacht das Tor, und ein Drittel von Oakhaven gehört dir.'
        },
        defend: {
          '1': 'Dann wird das Syndikat dich auf jeder Straße jagen. Denk daran, dass ich es angeboten habe.',
          '2': 'Das Tor hält. Oakhaven wird dahinter reich, und seine Rüstungsschmiede erinnern sich an deinen Namen.',
          say: 'Das Tor bleibt zu. Nimm dein Heer und geh.'
        },
        betray: {
          '1': 'Vernünftig. Madame Ash wird sich freuen, das zu hören.',
          '2': 'Oakhaven brennt. In den Ruinen öffnet ein schwarzer Markt, und ein Alchemist unterrichtet im Geheimen.',
          '3': 'Die Rüstungsschmiede sind fort, und der Eiserne Orden nennt dich einen Verräter.',
          '3__f': 'Die Rüstungsschmiede sind fort, und der Eiserne Orden nennt dich eine Verräterin.',
          say: 'Ein Drittel der Stadt. Na gut. Das Tor öffnet sich heute Nacht.'
        }
      },
      core: {
        ask: {
          '1': 'Der Koloss ist Schrott. Ich hätte nie gedacht, dass ich das erlebe.',
          '2': 'Und da ist der Kern. Er summt noch. Er ist warm, wenn man ihn berührt.',
          '3': 'Du warst zuerst hier. Also... was geschieht mit ihm?'
        },
        destroy: {
          '1': 'Das Licht erlischt, und die Golems fallen, wo sie stehen.',
          '2': 'Zum Dank schickt der Eiserne Orden seine eigenen Rüstungsschmiede nach Ironhold.',
          say: 'Tritt zurück. Ich zerstöre ihn.'
        },
        study: {
          '1': 'Du weißt genug, um den Kern zu bewegen, ohne ihn zu wecken.',
          '2': 'Binnen einer Saison fertigen Ironholds Essen Äther-Werke, wie sie niemand je gesehen hat.',
          say: 'Der Zirkel sollte ihn erforschen. Ich glaube, ich kann ihn sicher hinaustragen.'
        },
        sell: {
          '1': 'Gold. Für das Ding, das meine Bergleute getötet hat. Nimm es und geh.',
          '2': 'Ein Vermögen wechselt den Besitzer. Der Kern bleibt hell, und die Minen werden nie wieder still sein.',
          say: 'Das Syndikat hat das beste Angebot gemacht.'
        }
      },
      oracle: {
        ask: {
          '1': 'Ich habe diesen Augenblick öfter gesehen, als ich zählen kann.',
          '2': 'In der Hälfte davon befreist du mich. In der anderen Hälfte nimmst du, was ich hüte.',
          '3': 'Wähle. Ich möchte einmal, nur ein einziges Mal, nicht wissen, was als Nächstes kommt.'
        },
        free: {
          '1': 'Oh. Das habe ich nicht gesehen. Das habe ich wirklich nicht gesehen.',
          '2': 'Das Orakel steigt durch das Wasser empor und ist fort. Ihr Schüler bleibt zurück, um zu lehren.',
          say: 'Halt still. Ich breche deine Ketten.'
        },
        slay: {
          '1': 'Ja. Das ist die andere Hälfte.',
          '2': 'Sie wehrt sich nicht. Das Stundenglas des Zeithüters gehört dir.',
          '3': 'Ihr letzter Schüler flieht aus dem Tempel, und der Zirkel wird dir nicht vergeben.',
          say: 'Ich bin wegen des Stundenglases gekommen.'
        }
      },
      dragon: {
        ask: {
          '1': 'Genug. Du hast Zähne, Winzling.',
          '2': 'Der Dämon in der Festung hat meine Verwandten in Ketten gelegt. Ich will ihn brennen sehen.',
          '3': 'Töte mich, oder lass mich dir dabei helfen.'
        },
        slay: {
          '1': 'Der Berg bebt, als der Drache fällt. Sein Hort gehört dir.',
          '2': 'Der Eiserne Orden besingt den Drachentöter.',
          '2__f': 'Der Eiserne Orden besingt die Drachentöterin.',
          say: 'Ich verhandle nicht mit Drachen.'
        },
        pact: {
          '1': 'Wenige würden zu fragen wagen. Nun gut. Wir jagen gemeinsam.',
          '2': 'Wenn du gegen die Schreckensfestung marschierst, fliegt ein Drache über dir.',
          say: 'Dann kämpfe an meiner Seite gegen den Erzdämon.'
        }
      },
      throne: {
        ask: {
          '1': 'So. Es endet. Ich dachte nicht, dass du es sein würdest.',
          '2': 'Mein Thron bleibt nicht leer. Wer ihn nimmt, gebietet über die Festung und den Riss.',
          '3': 'Drei Gesandte warten schon vor meiner Tür. Wähle, wer als Nächster kommt.'
        },
        order: {
          '1': 'Der Orden besetzt die Festung und versiegelt, was er kann.',
          '2': 'Das Reich wird sicher sein, und man wird ihm sagen, was es tun soll.',
          say: 'Der Eiserne Orden wird ihn halten.'
        },
        syndicate: {
          '1': 'Das Syndikat zieht vor der Dämmerung ein.',
          '2': 'Von nun an hat alles einen Preis, sogar der Frieden.',
          say: 'Das Aschensyndikat hat ihn verdient.'
        },
        circle: {
          '1': 'Der Zirkel macht die Festung zu einer Schule über dem Riss.',
          '2': 'Sie nennen es Forschung. Alle anderen halten den Atem an.',
          say: 'Der Zirkel des Äthers soll ihn bekommen.'
        },
        shatter: {
          '1': 'Du zerbrichst den Thron mit eigenen Händen. Von hier aus wird nie wieder jemand herrschen.',
          '2': 'Die Gesandten gehen ohne ein Wort.',
          say: 'Keiner bekommt ihn. Ich zerbreche ihn.'
        },
        claim: {
          '1': 'Der Thron ist kalt, und er passt.',
          '2': 'Drei Fraktionen entdecken, dass sie einen gemeinsamen Feind haben.',
          say: 'Ich nehme ihn selbst.'
        }
      }
    },
    bark: {
      caravanGuard: { raiders: { 1: "Räuber… Norden…" } },
      woodsTrader: { hopOn: { 1: "Banditen, spring auf!" }, thanks: { 1: "Du hast mein Leben gerettet, meinen Wagen und mein Maultier! Hier, mehr hab ich nicht dabei." } },
      'trainerBlood': { 'offer': { '1': "Das Syndikat lässt danken. Und schickt mich. Meine erste Lektion bekommst du umsonst." } },
      hero: { follow: { 1: "Mir nach, wenn ihr euch rächen wollt!" }, bags: { 1: "Ich sollte mal in meine Taschen schauen. Vielleicht ist da etwas Besseres zum Ausrüsten." }, cage: { 1: 'Schreit da jemand um Hilfe?' }, dog: { 1: "Wo kommst du denn her?" }, herb: { 1: "Daraus könnte ich Tränke brauen, wenn ich einen Lehrer finde!" }, hunt: { 1: 'Noch jemand jagt diese Bestie.' }, levelUp: { 1: 'Ich bin stärker geworden!' }, king: { 1: "Der Goblinkönig muss sich hier irgendwo verstecken!" }, gnomes: { 1: "Gnome in Ketten? Vielleicht kann ich ein paar von ihnen befreien." }, introLeave: { 1: "Lass mich in Ruhe!" }, introHit: { 1: "Aaargh!" }, hurt: { 1: "Au!", 2: "Aua!", 3: "Agh!" }, hurtHard: { 1: "Aaargh!", 2: "Gaaah!", 3: "Uaaah!" }, introPrelude: { 1: "Ich war nur ein Rekrut auf meinem ersten Botengang, allein unterwegs über die gefrorenen Felder… als etwas Riesiges vom Himmel auf mich herabstürzte.", '1__f': "Ich war nur eine Rekrutin auf meinem ersten Botengang, allein unterwegs über die gefrorenen Felder… als etwas Riesiges vom Himmel auf mich herabstürzte." } },
      trainerPyro: { help: { 1: 'Hilfe, ist da jemand?' }, clean: { 1: "Kein Kratzer! Angeber." }, tally: { 1: "Strichlisten. Die haben Karawanen gezählt." }, crown: { 1: "Eine Krone! Die Banditen dienen also dem Goblinkönig." } },
      sbMasterIronmonk: { help: { 1: 'Monster! Hilfe!' }, cart: { 1: "Halt dich fest!" }, hoard: { 1: "Alles, was sie stehlen, landet hier unten." } },
      sbMasterAether: { fight: { 1: 'Kämpf gegen mich, Chimäre!' } },
      sbMasterBeastcaller: { introHelp: { 1: "Keine Sorge, Bauer, ich werde dieses Monster besiegen!" }, introSure: { 1: "Verlass dich drauf!" }, help: { 1: 'Wir wurden entführt!' }, hit: { 1: "Autsch! Pass auf die Fässer auf!" }, trapdoor: { 1: "Eine Falltür unter einem Wagen. So haben sie uns also gefangen." } },
      sphinx: {
        intro: { '1': "Antworte mir, Kleines, oder mein Sand begräbt dich." },
        riddle: { '1': "Ein Rätsel also. Tritt dorthin, wo ich es zeige, in dieser Reihenfolge." },
        sand: { '1': "Diesmal fünf. Und mein Sand wartet nicht." },
        death: { '1': "Gut geantwortet. Der Sand gehört nun dir." },
      },
      leviathan: {
        intro: { '1': "Du gehst jetzt in meinem Wasser." },
        sink: { '1': "Deine kleinen Inseln versinken." },
        grab: { '1': "Komm mit mir hinab in die Tiefe!" },
        death: { '1': "Die Flut geht, und sie kommt nicht wieder." },
      },
      hydra: {
        intro: { '1': "Schlag einen Kopf ab, und zwei wachsen nach!" },
        heads: { '1': "Mehr Köpfe, mehr Zähne!" },
        rage: { '1': "Uns verbrennen? Dann brenn mit uns!" },
        death: { '1': "Keine Köpfe mehr. Nie mehr." },
      },
      elderDragon: {
        intro: { '1': "Ich schlief unter der Welt, bevor deinesgleichen das Feuer kannte." },
        flight: { '1': "Dann versteck dich hinter deinen kleinen Steinen." },
        rift: { '1': "Der Riss zieht mich zurück. Noch nicht!" },
        death: { '1': "Dann versiegle ihn. Ich bin die Dunkelheit leid." },
      },
      'siegeHale': {
        'start': {
          '1': "Da kommen sie! Haltet das Tor!"
        },
        'ram': {
          '1': "Ein Rammbock! Erledigt ihn, bevor er das Tor erreicht!"
        },
        'horn50': {
          '1': "Das Tor ist zur Hälfte hin! Haltet stand!"
        },
        'horn25': {
          '1': "Das Tor hält nicht mehr lange!"
        },
        'won': {
          '1': "Sie sind geschlagen! Die Bastion steht!"
        }
      },
      'siegeMara': {
        'start': {
          '1': "Sie kommen! Haltet stand, ihr alle!"
        },
        'ram': {
          '1': "Ein Rammbock! Haltet ihn auf, bevor er das Tor bricht!"
        },
        'horn50': {
          '1': "Das halbe Tor ist hin. Haltet durch!"
        },
        'horn25': {
          '1': "Das Tor gibt nach! Drängt sie zurück!"
        },
        'won': {
          '1': "Sie fliehen! Die Festung steht noch!"
        }
      },
      banditChief: {
        whistle: {
          1: 'Los, Jungs! Beißt sie!'
        }
      },
      lightDisciple: {
        freed: {
          '1': 'Das Licht hat dich gesandt. Ich bin Schwester Aurelle. Such mich in Sunford auf, ich lehre dich den Weg der Lichtbringer.'
        }
      },
      trainerAegis: {
        freed: {
          '1': 'Danke, dass du uns von den Banditen befreit hast! Komm ans Feuer: Wir alle lehren dich, die erste Lektion umsonst.'
        },
        road: { '1': 'Du hast uns gefunden! Die Dämonen haben uns auf der Straße nach Sunford erwischt. Wir gehen nach Bastionsfurt: Such uns in der Festung.' },
        next: { '1': 'Mara in Sunford belohnt deine Güte, uns zu retten. Der Goblinkönig muss auch aufgehalten werden. Du hast die Wahl.' },
        wanted: { 1: "Seht nur, ein Kopfgeld auf den Goblinkönig! Wer ihn erledigt, behält seinen Hort." }, under: { 1: "Ein Erdloch! Wir müssen wohl irgendwie einen Weg hier raus finden. Los, weiter!" }, barrel: { 1: "Achtung, Fass voraus!" }, fear: { 1: "Das haben sie weggekratzt. Was es auch ist, sie fürchten es." }, won: { 1: "Sunford liegt direkt über uns. Gut gemacht, Held!" },
        learn: { 1: "Na los, lerne deine Gratis-Fähigkeit bei einem von uns. Dann können wir weiterziehen." }, leave: { 1: "Lass uns diesen Ort verlassen!" }
      },
      sfShadow: {
        road: { '1': 'Wurde auch Zeit, dass jemand kommt. Wir machen uns auf nach Bastionsfurt. Such uns in der Festung.' }
      },
      frostDisciple: {
        freed: {
          '1': 'Du bist meinetwegen gekommen? Ivor Hask, Schüler der Frostwächter. Komm nach Ironhold, dann bring ich’s dir bei.'
        }
      },
      windDisciple: {
        freed: {
          '1': 'Endlich frei! Kestrel Vane, vom Weg der Windläufer. Such mich in Oakhaven auf, dann bring ich’s dir bei.'
        }
      },
      freedFarmers: {
        freed: {
          '1': 'Du hast uns gerettet! Wir sind die Tollers, Bauern. Komm nach Oakhaven, daheim gibt es Ärger.'
        }
      },
      freedHerbalist: {
        freed: {
          '1': 'Oh, danke dir! Ich bin Briar, Kräuterkundige. Besuch mich in Silverbridge. Ich könnte deine Hilfe brauchen.'
        }
      },
      freedPeddler: {
        freed: {
          '1': 'Gesegnet seien deine Stiefel! Odo Marrow, Hausierer. Such mich in Sunford auf, ich hab Waren für dich.'
        }
      },
      rebelGoblin: {
        down: { '1': 'Nieder mit dem König!' },
        nomore: { '1': 'Kein König!' },
        free: { '1': 'Für die Freiheit!' }
      },
      rebelGnome: {
        down: { '1': 'Nieder mit dem König!' },
        nomore: { '1': 'Kein König!' },
        free: { '1': 'Für die Freiheit!' },
        thanks: { '1': 'Danke, wir sind frei!' }
      },
      goblinKing: {
        intro: {
          '1': 'Niemand kratzt Tusker! Er hat gerade gebadet!'
        },
        dazed: {
          '1': 'Tusker? Blinzle zweimal, wenn du mich hörst!'
        },
        charge: {
          '1': 'Überrenn sie, Tusker!'
        },
        horn: {
          '1': 'Zu mir, Jungs! Goblins, zu mir!'
        },
        dismount: {
          '1': 'Los, Tusker, lauf! Den Rest erledige ich selbst!'
        },
        return: {
          '1': 'Tusker! Noch einmal!'
        },
        throne: {
          '1': "Mein Königssitz! Tusker, du Trampeltier!"
        }
      },
      dragon: {
        takeoff: {
          '1': 'Genug. Soll der Himmel dich verbrennen.'
        },
        flight2: {
          '1': 'Ich bin noch nicht fertig mit dir!'
        }
      },
      archDemon: {
        gate: {
          '1': 'Das Tor ist offen. Keiner geht.'
        },
        dive: {
          '1': 'Auf die Knie.'
        }
      },
      chimera: {
        intro: {
          '1': "Drei Köpfe, ein Hunger. Wer von uns beißt zuerst?"
        },
        twin: {
          '1': "Jetzt zwei von uns. Wähl deine Seite gut."
        },
        tail: {
          '1': "Mein Schwanz! Dafür wirst du bezahlen!"
        },
        death: {
          '1': "Drei Köpfe, und keiner sah das kommen."
        }
      },
      centaurWarchief: {
        intro: {
          '1': "Lauf nur. Meine Pfeile laufen schneller."
        },
        raiders: {
          '1': "Reiter! Reitet sie nieder!"
        },
        rear: {
          '1': "Genug der Pfeile. Ich trample dich platt!"
        },
        death: {
          '1': "Die Ebene wird sich an meine Hufe erinnern."
        }
      },
      cyclops: {
        intro: {
          '1': "Etwas Kleines ist hier. Komm näher. Lass mich sehen."
        },
        cover: {
          '1': "Kein Hinsehen mehr. Mein Auge kriegst du nicht!"
        },
        blind: {
          '1': "Ich sehe dich nicht, aber ich höre dich!"
        },
        death: {
          '1': "Dunkel. Alles ist dunkel geworden."
        }
      },
      frostJarl: {
        hammer: {
          '1': 'Halt still, Kleiner.',
          '1__f': 'Halt still, Kleine.'
        },
        iceBreak: {
          '1': 'Der See wird dich verschlingen!'
        }
      }
    },
    mayorBrenna: {
      hello: {
        '1': 'Vorsicht, der Karren! Entschuldige, auf dieser Brücke bewegt sich alles. Willkommen in Silverbridge.',
        '2': 'Ich bin Bürgermeisterin Brenna Quill. Was verloren, kaputt oder zu spät ist, landet auf meinem Tisch.'
      },
      ending: {
        '1': 'Der ganze Fluss redet über dich. Der Handel lief noch nie so gut. Also: danke.'
      },
      again: {
        '1': 'Schon wieder da? Gut. Versuch, den Karren nicht im Weg zu stehen.'
      },
      who: {
        '1': 'Bürgermeisterin, seit neun Jahren. Davor habe ich Seile verkauft. Eigentlich derselbe Job: Dinge zusammenhalten.',
        '2': 'Die Stadt wählt jeden Frühling. Bisher will sonst keiner den Tisch.'
      },
      town: {
        '1': 'Zuerst kam die Brücke. Dann ein Markt darauf, dann Häuser, dann Häuser auf den Häusern.',
        '2': 'Pass bei den Brunnen auf. Kinder fallen rein. Am Markttag auch Erwachsene.',
        say: 'Erzähl mir von Silverbridge.'
      },
      masters: {
        '1': 'Für jede einzelne. Schild, Feuer, Schatten, Stein. Von jeder ein Meister, alle auf einer Brücke.',
        '2': 'Schüler kommen von überall her. Gut für die Gasthäuser. Weniger gut für meine Fenster.',
        say: 'Gibt es hier wirklich einen Lehrer für jede Klasse?'
      },
      river: {
        '1': 'Mit allem, was der Fluss bringt. Fisch, Seide, Stahl aus Ironhold, ab und zu eine Kiste wütender Hühner.',
        '2': 'Und nicht jeder Händler in Silverbridge hängt ein Schild raus. Halt die Augen offen.',
        say: 'Womit handelt man hier?'
      },
      rumor: {
        crags: {
          '1': 'Die Boote aus dem Norden kommen nicht mehr. Oben in den Aschenklippen brennt etwas.'
        },
        mines: {
          '1': 'Diesen Monat kein Stahl aus Ironhold. Die Zwerge sagen, in ihren Minen ist etwas schiefgelaufen.'
        },
        tundra: {
          '1': 'Die Pelzhändler wollen nicht mehr über die Tundra. Sie sagen, die Riesen sind unterwegs.'
        },
        far: {
          '1': 'Über den hohen Norden flüstern die Händler nur noch. Was da oben ist, kauft jedenfalls nichts.'
        }
      },
      bye: {
        '1': 'Na los. Und falls jemand fragt: Der Brückenzoll ist sehr fair.'
      }
    },
    sbHealer: {
      hello: {
        '1': 'Hm? Oh, ein Patient. Entschuldige, ich habe nur die Augen ausgeruht. Heiler machen das.',
        '2': 'Bruder Ansel. Komm rein, setz dich. Der Stuhl ist bequemer, als er aussieht.'
      },
      again: {
        '1': 'Ah, du bist zurück. Und ich hatte mich gerade erst hingesetzt.'
      },
      heal: {
        '1': 'Leg dich zurück, Augen zu. Nicht zu lange, sonst schlafe ich auch ein. So, Flaschen voll.'
      },
      mana: {
        '1': 'Leuchtkappen-Trank. Gut für den Kopf, schlecht für den Atem. Trink ihn langsam.'
      },
      potions: {
        '1': 'Trink einen, bevor es verzweifelt wird. Helden warten immer zu lange.',
        '2': 'Wenn du mehr tragen willst, verkaufe ich längere Gürtel. Das Auffüllen ist umsonst.',
        say: 'Hast du Tipps zu Tränken?'
      },
      sleep: {
        '1': 'Nachts nicht. Schüler aus jeder Klasse, alle am Üben. Irgendwas explodiert immer.',
        say: 'Schläfst du eigentlich jemals?'
      },
      healBack: {
        '1': 'Na los. Komm nächstes Mal lieber auf einen Tee statt für Verbände.'
      },
      bye: {
        '1': 'Pass auf die Stufen auf. Die Hälfte meiner Patienten ist nur über die gestolpert.'
      }
    },
    sbArmorer: {
      forge: {
        '1': 'Bedien dich an der Schmiede. Ruf, wenn irgendwas Feuer fängt.'
      },
      learnSmith: {
        '2': 'Schlag zu, wenn es am heißesten glüht. Drei gute Schläge ergeben ein gutes Stück.',
        '1': 'Willst du selbst mal den Hammer schwingen? Ich teile die Schmiede gern.'
      },
      ore: { '1': 'Schönes Erz. Zeig mir, was du verkaufst, ich zahle pro Brocken.' },
      sellBack: { '1': 'Gern geschehen. Silverbridge zahlt immer einen fairen Preis.' },
      forgeBack: {
        '1': 'Sieh dir das an! Du bist ein Naturtalent.'
      },
      hello: {
        '1': 'Ha! Schau dir die Delle an. Ich hoffe, du hast dein Geld für die Rüstung zurückbekommen.',
        '2': 'Greta Ironvein. Ich mache Rüstungen, die mit ihrem Besitzer heimkommen. Bisher jedes Mal.'
      },
      again: {
        '1': 'Du schon wieder! Noch in einem Stück. Meine liebste Sorte Kunde.'
      },
      trade: {
        '1': 'Na los, klopf drauf. So fest du willst.'
      },
      who: {
        '1': 'Bergfamilie. Ich kam für den Handel flussabwärts und blieb wegen dem Fisch.'
      },
      steel: {
        '1': 'Nicht wie dick sie ist. Sondern wo sie nachgibt. Gute Rüstung biegt sich da, wo du dich biegst.',
        '2': 'Schwere Platte braucht aber Stärke. Ohne watschelst du darin wie eine Ente.',
        say: 'Was macht eine gute Rüstung aus?'
      },
      shopBack: {
        '1': 'Trag sie mit Stolz. Bring mir die Dellen, ich mag gute Geschichten.'
      },
      bye: {
        '1': 'Na los. Lass dich nirgends treffen, wo ich dich nicht geschützt habe.'
      }
    },
    sbWeapons: {
      hello: {
        '1': 'Ah, ein Kunde mit Geschmack. Das sehe ich sofort. Es liegt daran, wie du hereinkommst.',
        '2': 'Corvin Ashby, von Ashbys Feine Klingen. Ja, der Ashby. Du hast doch sicher von mir gehört.'
      },
      again: {
        '1': 'Schon zurück? Zu Corvin kommen sie immer zurück.'
      },
      trade: {
        '1': 'Jede Klinge von Hand poliert. Von meiner Hand, um genau zu sein. Vorsicht, Spiegelung.'
      },
      who: {
        '1': 'Der beste Klingenhändler am ganzen Fluss. Frag, wen du willst. Oder lies einfach mein Schild.'
      },
      blades: {
        '1': 'Nimm eine, die zu dir passt. Flinke Hände wollen eine leichte Klinge, starke Arme eine schwere.',
        '2': 'Und gut aussehen muss sie. Vor einem Helden mit hässlichem Schwert läuft keiner weg.',
        say: 'Wie wähle ich eine gute Waffe?'
      },
      shopBack: {
        '1': 'Eine feine Wahl. Nicht ganz so fein wie meine Frisur, aber fast.'
      },
      bye: {
        '1': 'Erzähl ruhig allen, wo du sie gekauft hast.'
      }
    },
    sbJeweler: {
      hello: {
        '1': 'Psst! Hier drüben! Ringe, Talismane, Glückssteine. Der beste Stand auf der Brücke.',
        '2': 'Ich heiße Tam Marlow. Ich bin klein, aber meine Preise sind kleiner.'
      },
      again: {
        '1': 'Mein Lieblingskunde! Sag den anderen nicht, dass ich das gesagt hab.'
      },
      trade: {
        '1': 'Alles echt. Meistens. Na gut, der da ist aus Glas, aber sehr hübschem Glas.'
      },
      who: {
        '1': 'Auf dieser Brücke aufgewachsen. Ich kenne jeden Riss, jede Katze und jede Abkürzung.'
      },
      gossip: {
        '1': 'Professor Sprocket hat sich schon wieder die Augenbrauen weggesprengt. Zum dritten Mal diesen Monat.',
        '2': 'Und die Bürgermeisterin weiß von Händlern ohne Schild. Ich arbeite dran.',
        say: 'Gibt\'s guten Klatsch?'
      },
      shopBack: {
        '1': 'War mir ein Vergnügen! Erzähl\'s deinen Freunden. Nicht den Wachen.'
      },
      bye: {
        '1': 'Bis dann! Ich bin genau hier. Wahrscheinlich.'
      }
    },
    sbMasterAegis: {
      hello: {
        '1': 'Ha! Noch ein junges Ding. Kinn hoch, Schultern zurück. Schilde wirken besser mit einem Lächeln.',
        '2': 'Dame Helga Stormshield. Ich habe diese Brücke einst gehalten. Jetzt lehre ich andere, standzuhalten.'
      },
      again: {
        '1': 'Da bist du ja! Schild oben? Gut. Lächeln? Noch besser.'
      },
      train: {
        '1': 'Füße breit. Lehn dich rein. Wenn ich schiebe, bewegst du dich nicht. Bereit? Hopp!'
      },
      class: {
        '1': 'Du stehst vorne, damit die anderen es nicht müssen. Der beste Job, den es gibt.',
        '2': 'Stärke, um den Schild zu heben. Ausdauer, um ihn bis zum Abendessen oben zu halten.',
        say: 'Was macht ein Aegis-Ritter wirklich?'
      },
      ready: {
        strong: {
          '1': 'Du bist jetzt eine richtige Mauer, Schätzchen. Nimm jede Lektion, die du willst.'
        },
        able: {
          '1': 'Feste Beine! Du bist bereit für die nächste.'
        },
        weak: {
          '1': 'Noch nicht. Ein kräftiger Stoß, und du kippst um. Mehr Stärke und Ausdauer, bitte.'
        }
      },
      bridge: {
        '1': 'Vor vierzig Jahren, gegen Flusspiraten. Sechs von uns, ein Tor, eine sehr lange Nacht.',
        '2': 'Wir haben nicht gewonnen, weil wir am härtesten zuschlugen. Sondern weil wir uns nicht bewegten. Merk dir das.',
        say: 'Du hast diese Brücke gehalten?'
      },
      trainBack: {
        '1': 'Gute Arbeit! Jetzt iss was. Schilde sind schwer.'
      },
      bye: {
        '1': 'Kopf hoch da draußen!'
      }
    },
    sbMasterPyro: {
      hello: {
        '1': 'Komm doch herein. Vorsicht mit den Notizen, und bitte nicht in der Nähe der Feuerschale niesen.',
        '2': 'Magister Ignatius Vale. Ich lehre Feuer auf einer Brücke. Wasser gibt es hier reichlich, verstehst du.'
      },
      again: {
        '1': 'Pünktlich. Ausgezeichnet. Wir machen da weiter, wo wir aufgehört haben.'
      },
      train: {
        '1': 'Sieh her. Eine kleine Flamme, ganz ruhig gehalten. Große Flammen sind leicht. Kleine brauchen Können.'
      },
      class: {
        '1': 'Feuer machen kann jeder. Ein Pyromant entscheidet, wohin es geht und wo es aufhört.',
        '2': 'Alles kommt aus der Intelligenz. Später hilft Technik, wenn das Feuer eine ruhige Hand braucht.',
        say: 'Was macht ein Pyromant wirklich?'
      },
      ready: {
        strong: {
          '1': 'Deine Kontrolle ist ausgezeichnet. Ich habe kaum noch etwas zu verbessern. Wähl frei.'
        },
        able: {
          '1': 'Ausreichend. Mehr als ausreichend, um ehrlich zu sein. Du darfst die nächste Lektion nehmen.'
        },
        weak: {
          '1': 'Noch nicht. Deine Flamme wackelt. Einen schärferen Verstand, bitte. Mehr Intelligenz.'
        }
      },
      sprocket: {
        '1': 'Ein brillanter Mann. Laut, leichtsinnig und brillant. Ich stelle einen Eimer neben seine Tür.',
        say: 'Was hältst du von Professor Sprocket?'
      },
      trainBack: {
        '1': 'Übe in der Nähe von Wasser. Ich bestehe darauf.'
      },
      bye: {
        '1': 'Guten Tag. Und lass die Ärmel immer schön hochgekrempelt.'
      }
    },
    sbMasterShadow: {
      hello: {
        '1': 'Suchst du mich? Ich stehe seit dem Brunnen neben dir. Du bist zweimal an mir vorbeigelaufen.',
        '2': 'Nyx Halloway. Das beste Versteck ist eine Menge, und das hier ist die vollste Brücke, die es gibt.'
      },
      again: {
        '1': 'Hallo nochmal. Ich bin schon eine Weile hier. Gemerkt? Nein? Gut.'
      },
      train: {
        '1': 'Lektion eins: Geh, als würdest du dazugehören. Wer dazugehört, den schaut keiner zweimal an.'
      },
      class: {
        '1': 'Nie da zu sein, wo alle hinschauen. Reinschlüpfen, ein schneller Stich, wieder untertauchen.',
        '2': 'Geschick für flinke Füße und Hände. Technik, damit der Stich auch sitzt.',
        say: 'Was macht eine gute Schattenklinge aus?'
      },
      ready: {
        strong: {
          '1': 'Du bist jetzt richtig gerissen. Nimm den Rest, du hast es dir verdient.'
        },
        able: {
          '1': 'Leichtfüßig! Du bist bereit für den nächsten Trick.'
        },
        weak: {
          '1': 'Noch nicht. Ich höre dich schon vom Brunnen aus kommen. Mehr Geschick.'
        }
      },
      past: {
        '1': 'Früher war ich Taschendieb, genau auf dieser Brücke. Und ich war gut darin.',
        '2': 'Dann erwischte mich die Bürgermeisterin und gab mir Arbeit statt einer Zelle. Sag ihr nicht, dass ich dankbar bin.',
        say: 'Wie hast du das alles gelernt?'
      },
      trainBack: {
        '1': 'Jetzt geh üben. Und lass dich nicht von mir erwischen.'
      },
      bye: {
        '1': 'Bis dann. Na ja, du wirst mich nicht sehen.'
      }
    },
    sbMasterSovereign: {
      hello: {
        '1': 'Oh! Hallo, hallo. Verzeih bitte, ich habe mit meinen Wachen geplaudert. Wunderbare Zuhörer.',
        '2': 'Percival Ashcombe. Ich könnte in einer Burg lehren, aber führen lernt man nur dort, wo Leute sind.'
      },
      again: {
        '1': 'Mein lieber Freund! Wollen wir weitermachen? Nur wenn du magst, natürlich.'
      },
      train: {
        '1': 'Also dann. Ein guter Befehl ist klar, freundlich und wird nur einmal gegeben. So etwa.'
      },
      class: {
        '1': 'Ein Anführer. Deine Wachen eilen an deine Seite und kämpfen mit dir, nicht nur für dich.',
        '2': 'Charisma ist alles. Menschen folgen denen, die sie mögen. Und die sich ihre Namen merken.',
        say: 'Was ist ein Großsouverän?'
      },
      ready: {
        strong: {
          '1': 'Großartig! Die Leute würden dir jetzt überallhin folgen. Nimm alle Lektionen.'
        },
        able: {
          '1': 'Deine Wachen würden auf dich hören. Du bist bereit für die nächste Lektion.'
        },
        weak: {
          '1': 'Leider noch nicht ganz. Ein wenig mehr Charisma, und sie werden kommen.'
        }
      },
      please: {
        '1': 'Immer. Mit Schreien bekommst du Gehorsam. Mit Bitte bekommst du Treue, und Treue hält länger.',
        say: 'Sagst du wirklich bitte zu deinen Wachen?'
      },
      trainBack: {
        '1': 'Schöne Arbeit. Denk daran, dich danach bei ihnen zu bedanken.'
      },
      bye: {
        '1': 'Pass gut auf dich auf, und grüß alle von mir.'
      }
    },
    sbMasterGeo: {
      hello: {
        '1': 'Vorsicht mit dem Moos, Kind, es hatte eine lange Woche. So, jetzt lass dich mal ansehen.',
        '2': 'Großmutter Tova Deeproot. Das Flussbett hier ist herrlicher Stein, bis ganz nach unten.'
      },
      again: {
        '1': 'Schon zurück? Setz dich, ich habe gerade Tee gemacht. Steintee. Ist hauptsächlich Tee.'
      },
      train: {
        '1': 'Hände flach auf den Boden. Nicht so. Als würdest du einen müden Hund streicheln.'
      },
      class: {
        '1': 'Wir bitten den Boden um Hilfe. Eine Mauer, wenn du eine brauchst, ein Stachel, wenn jemand frech wird.',
        '2': 'Stein ist wie ein Garten. Stärke zum Graben, Intelligenz, um zu wissen, wo man pflanzt.',
        say: 'Was macht ein Geomant?'
      },
      ready: {
        strong: {
          '1': 'Der Boden mag dich jetzt. Lern, was immer du willst, Kind.'
        },
        able: {
          '1': 'Gute Wurzeln! Du bist bereit für die nächste Lektion.'
        },
        weak: {
          '1': 'Noch nicht, Liebes. Der Stein rührt sich nicht für dich. Erst mehr Stärke.'
        }
      },
      garden: {
        '1': 'Vierzig Jahre Arbeit. Jeder Fels von Hand gezogen. Na ja, mit Magie. Meistens von Hand.',
        '2': 'Nimm dir beim Rausgehen einen Kiesel mit. Die sind herrliche Türstopper.',
        say: 'Ist das ein Garten aus Stein?'
      },
      trainBack: {
        '1': 'Schön. Jetzt geh und grab was um. Aber sanft.'
      },
      bye: {
        '1': 'Na los. Zieh dich warm an, am Fluss ist es feucht.'
      }
    },
    sbMasterAether: {
      plains: { '1': 'Du! Dich hab ich draußen in den Ebenen gesehen! Die Chimäre ist mir an dem Tag entwischt. Ich jage sie noch immer.' },
      hello: {
        '1': 'Willkommen, willkommen! Du kommst genau richtig zur Vorführung. Ohren zuhalten, bitte.',
        '2': 'Professor Quint Sprocket. Der Fluss dreht meine Räder umsonst. Wo sonst sollte ich lehren?'
      },
      again: {
        '1': 'Ah, mein Lieblingsschüler! Die heutige Vorführung ist extra laut.'
      },
      train: {
        '1': 'Sieh auf die Tafel. Jetzt vergiss die Tafel und schau auf die Maschine.'
      },
      class: {
        '1': 'Wir bauen uns aus jeder Klemme raus. Eine Pistole, ein Geschützturm und eine Hitzeanzeige, die dich ehrlich hält.',
        '2': 'Technik zum Zielen, Intelligenz für die cleveren Teile. Am besten beides.',
        say: 'Was macht ein Äthertechniker eigentlich?'
      },
      ready: {
        strong: {
          '1': 'Fabelhaft! Du könntest meine Vorlesungen halten. Bitte tu\'s aber nicht. Nimm den Rest.'
        },
        able: {
          '1': 'Eine ruhige Hand! Du bist bereit für die nächste Maschine.'
        },
        weak: {
          '1': 'Noch nicht. Dein Ziel wandert. Mehr Technik, dann reden wir.'
        }
      },
      eyebrows: {
        '1': 'Eine Vorführung ist etwas zu gut gelaufen. Die wachsen nach. Das tun sie immer.',
        say: 'Was ist mit deinen Augenbrauen passiert?'
      },
      trainBack: {
        '1': 'Prächtig. Jetzt geh und lass die Hitze ab. Am besten draußen.'
      },
      bye: {
        '1': 'Unterricht beendet! Vorsicht auf den Stufen.'
      }
    },
    sbMasterChrono: {
      hello: {
        '1': 'Mein alter Schüler, der Hüter der Stunden, schrieb, dass du kommst. Genau in dieser Minute sogar.',
        '2': 'Uhrwächter Selwyn. Ich hüte die Brückenuhr. Eine so geschäftige Stadt kann sich keine Verspätung leisten.'
      },
      again: {
        '1': 'Sieben Minuten nach. Eine gute Zeit, um anzufangen.'
      },
      train: {
        '1': 'Zähl mit mir. Eins, zwei, und halten. Die Zeit dehnt sich, wenn man sie richtig hält.'
      },
      class: {
        '1': 'Wir räumen die Zeit auf. Einen Feind bremsen, einen Freund antreiben, den einen oder anderen Fehler ungeschehen machen.',
        '2': 'Intelligenz, um sie zu verstehen. Technik, um sie zu berühren, ohne etwas kaputt zu machen.',
        say: 'Was ist ein Chronoweber?'
      },
      ready: {
        strong: {
          '1': 'Ausgezeichnetes Timing. Nimm den Rest meiner Lektionen, wann immer es dir passt.'
        },
        able: {
          '1': 'Du bist bereit. Die nächste Lektion beginnt, oh, jetzt.'
        },
        weak: {
          '1': 'Noch nicht. Du bist immer einen Takt zu spät. Mehr Intelligenz und mehr Technik.'
        }
      },
      keeper: {
        '1': 'Ich habe ihn unterrichtet, vor Jahren. Ein brillanter Schüler. Immer zu früh oder zu spät, nie pünktlich.',
        say: 'Woher kennst du den Hüter der Stunden?'
      },
      trainBack: {
        '1': 'Übe jeden Tag. Jeden Tag zur selben Zeit, wenn ich bitten darf.'
      },
      bye: {
        '1': 'Na los. Und sei nicht zu spät.'
      }
    },
    sbMasterBlood: {
      hello: {
        '1': 'Doktor Sangrel hat mir von dir geschrieben. Er sagt, du bist nicht ohnmächtig geworden. Hohes Lob, von ihm.',
        '2': 'Vesper Crimsonleaf. Jedes Kraut der Welt treibt an dieser Brücke vorbei. Ich bin hier verwöhnt.'
      },
      again: {
        '1': 'Willkommen zurück. Du wirkst heute munter. Das sehe ich immer.'
      },
      train: {
        '1': 'Atme ein. Spürst du deine Kraft? Jetzt gib ein wenig davon aus. Mit Bedacht.'
      },
      class: {
        '1': 'Wir zahlen mit unserer eigenen Lebenskraft für Macht und holen sie uns von unseren Feinden zurück.',
        '2': 'Ausdauer ist dein Geldbeutel. Intelligenz entscheidet, wie gut du ihn ausgibst.',
        say: 'Was ist ein Blutalchemist eigentlich?'
      },
      ready: {
        strong: {
          '1': 'Welch eine Lebenskraft! Du bist bereit für fast alles, was ich weiß.'
        },
        able: {
          '1': 'Deine Essenz fließt kräftig. Weiter zur nächsten Lektion.'
        },
        weak: {
          '1': 'Noch nicht. Nach einem Zauber wärst du erschöpft. Bau erst deine Ausdauer auf.'
        }
      },
      herbs: {
        '1': 'Meistens für Tränke. Ein wenig Essenz, viel Minze. Minze macht alles besser.',
        '2': 'Wenn du da draußen seltene Pflanzen findest, bring sie doch vorbei. Ich würde sie gern sehen.',
        say: 'Wofür sind all diese Kräuter?'
      },
      trainBack: {
        '1': 'Ruh dich nach dem Üben aus. Die Essenz kommt zurück, aber sie mag ein Nickerchen.'
      },
      bye: {
        '1': 'Pass auf dich auf. Trink Wasser. Iss etwas Grünes.'
      }
    },
    smalltalkSilverbridge: {
      barges: {
        '1': 'Heute Morgen sind drei Lastkähne von der Küste reingekommen.',
        '2': 'Schon wieder Salzfisch?',
        '3': 'Seide, ausnahmsweise. Riech aber danach mal an deinen Fingern.'
      },
      lesson: {
        '1': 'Wie war deine Stunde?',
        '2': 'Ich hab meinen Ärmel angezündet. Der Meister sagt, das ist ein Fortschritt.'
      },
      masters: {
        '1': 'Jeder Meister im Land unterrichtet in einer einzigen Straße.',
        '2': 'Und jeder von ihnen sagt, seine Klasse sei die beste.',
        '3': 'Und alle haben recht. Das ist das Ärgerliche daran.'
      },
      bridge: {
        '1': 'Man sagt, die Brücke ist älter als die Stadt.',
        '2': 'So, wie sie knarrt, glaub ich das sofort.'
      },
      fish: {
        '1': 'Was gefangen?',
        '2': 'Einen Stiefel.',
        '3': 'Na, das ist schon ein halbes Paar.'
      },
      newMaster: {
        '1': 'In der Nordstraße gibt\'s einen neuen Meister. Redet viel über die Zeit.',
        '2': 'Wetten, der kommt zu jeder Stunde zu spät.'
      },
      siege: {
        '1': 'Aus Oakhaven kommen schlechte Nachrichten. Banditen vor den Mauern.',
        '2': 'Dann kommen die Lastkähne eben hierher. Die armen Leute.'
      }
    },
    sbAlchemist: {
      hello: {
        '1': 'Oh! Vorsicht mit den Gläsern. Das da beißt. Na ja, es knabbert.',
        '2': 'Odile Fernwhistle, Alchemistin. Bring mir Kräuter, und ich fülle dir ein bisschen Mut ab.'
      },
      again: {
        '1': 'Du bist zurück! Hast du mir was Grünes mitgebracht?'
      },
      brew: {
        '1': 'Zeig mal deinen Beutel. Oh, herrlich. Such dir was aus, ich setz schon mal den Kessel auf.'
      },
      who: {
        '1': 'Ich hab mit einem Gänseblümchen Mamas Garten angezündet. Keiner konnte es erklären, also musste ich es lernen.'
      },
      herbs: {
        '1': 'Draußen in der Wildnis, überall, wo du kämpfst. Lauf einfach über eine Pflanze, und sie gehört dir.',
        '2': 'Die seltenen sind wählerisch. Mondglocken blühen im Flüsterwald; Schattendorn will die dunklen Orte.',
        say: 'Wo finde ich Kräuter?'
      },
      elixirs: {
        '1': 'Jedes macht dich im Kampf 5 volle Minuten lang stärker. Härtere Schläge, zähere Haut, flinkere Füße.',
        '2': 'Sie stecken in deiner dritten Flasche. Tippe auf den kleinen Pfeil, um zu wechseln, welches du trinkst.',
        say: 'Was bewirken die Elixiere?'
      },
      brewBack: {
        '1': 'Vorsicht, die sind noch warm. Komm wieder, wenn dein Beutel voll ist!'
      },
      bye: {
        '1': 'Tschüss! Wenn du eine lila Blume siehst, pflück zwei. Eine für mich.'
      }
    },
    sbGambler: {
      hello: {
        '1': 'Hereinspaziert! Zwölf Karten, eine Sanduhr und ein Geldbeutel, der sich verdoppeln kann!',
        '2': 'Madame Pell. Ich vergesse nie ein Gesicht. Mal sehen, ob du nie eine Karte vergisst.'
      },
      again: {
        '1': 'Zurück für noch eine Runde? Der Sand hat schon auf dich gewartet.'
      },
      play: {
        '1': 'Münzen aufs Tuch, Augen auf die Karten. Bereit? Sanduhr umdrehen!'
      },
      rules: {
        '1': 'Dreh zwei Karten um. Ein Paar bleibt offen. Findest du alle Paare, bevor der Sand durch ist, zahle ich doppelt.',
        '2': 'Gewinnst du wieder, läuft die Sanduhr schneller. Fünf Siege in Folge, und ich überreiche dir einen legendären Preis.',
        say: 'Wie funktioniert das?'
      },
      who: {
        '1': 'Mit neun bin ich mit dem Wanderzirkus durchgebrannt. Die Rechnung ist voll aufgegangen.'
      },
      prize: {
        '1': 'Ein Zwerg, einmal. Seitdem hat ihn niemand mehr blinzeln sehen.',
        say: 'Hat schon mal jemand den Preis gewonnen?'
      },
      playBack: {
        '1': 'Sieg oder Niederlage, das war ein gutes Spiel. Komm wieder, wenn deine Augen ausgeruht sind.'
      },
      bye: {
        '1': 'Na los! Und merk dir, wo du deine Füße hinsetzt.'
      }
    },
    sunfordGambler: {
      hello: {
        '1': 'Pssst. Hast du Plunder im Beutel? Alte Stiefel, verbogene Schwerter? Ich spiel mit dir drum.',
        '2': 'Dob Tumbler. Ich spiele meistens zum Spaß. Und um Stiefel.'
      },
      again: {
        '1': 'Du schon wieder! Hast du noch mehr von dem schönen Plunder?'
      },
      play: {
        '1': 'Gebühr auf den Tisch. Leg deine Sachen hin, der höchste Preis holt den Punkt.'
      },
      rules: {
        '1': 'Jeder legt einen Gegenstand hin. Der teurere holt den Punkt. Zwei Punkte gewinnen das Spiel.',
        '2': 'Was du hinlegst, gehört mir, ob du gewinnst oder verlierst. Gewinnst du aber drei Spiele in Folge, hab ich was Besonderes für dich.',
        say: 'Wie gehen die Regeln?'
      },
      who: {
        '1': 'War mal Hausierer. Wie sich zeigt, wetten die Leute ihr Zeug lieber, als es zu verkaufen.'
      },
      luck: {
        '1': 'Ständig! Aber ich gehe immer mit einem neuen Paar Stiefel nach Hause.',
        say: 'Verlierst du auch mal?'
      },
      playBack: {
        '1': 'Gutes Spiel! Dein Zeug wird sich prima in meinem Regal machen.'
      },
      bye: {
        '1': 'Bring mehr Plunder! Plunder ist mein Lieblingszeug.'
      }
    },
    sunfordCups: {
      hello: {
        1: 'Hereinspaziert! Drei Becher, ein Edelstein, und deine erste Runde geht aufs Haus!',
        2: 'Nell Nimblefingers. Meine Hände hat noch keiner ausgetrickst. Willst du es versuchen?'
      },
      again: {
        1: 'Schon wieder da? Halt die Augen offen!'
      },
      play: {
        1: 'Augen auf den Stein, Freund. Nicht blinzeln!'
      },
      rules: {
        1: 'Ich verstecke den Stein unter einem Becher und mische. Du zeigst auf den Becher, der ihn versteckt.',
        2: 'Jeder Sieg in Folge zahlt mehr. Drei Siege bringen einen Preis, fünf einen Schatz. Die erste Runde jeden Tages ist gratis.',
        say: 'Wie funktioniert das?'
      },
      who: {
        1: 'Ich konnte mischen, bevor ich laufen konnte. Mama sagt, das erklärt einiges.'
      },
      luck: {
        1: 'Manchmal! Dann stöhne ich ganz laut und das Publikum hat Mitleid mit mir.',
        say: 'Verlierst du auch mal?'
      },
      playBack: {
        1: 'Tolle Runde! Komm morgen wieder, die erste ist immer gratis.'
      },
      bye: {
        1: 'Bis bald! Halt draußen die Augen offen.'
      }
    },
    oakGambler: {
      hello: {
        '1': 'Ein neues Gesicht. Setz dich doch, ich beiße nicht. Meine Preise schon, ein bisschen.',
        '2': 'Man nennt mich Silky Ren. Ich sammle feine Dinge, ein Spiel nach dem anderen.'
      },
      again: {
        '1': 'Ah, schön, dich wiederzusehen. Wollen wir?'
      },
      play: {
        '1': 'Die Gebühr, bitte. Dann leg etwas hin, das sich für mich lohnt.'
      },
      rules: {
        '1': 'Je ein Gegenstand, höchstens dreimal. Das feinere Stück holt den Punkt. Zwei Punkte holen das Spiel.',
        '2': 'Deine Stücke bleiben so oder so bei mir. Gewinne drei Spiele hintereinander, und du gehst mit einem echten Schatz.',
        say: 'Wie spielen wir?'
      },
      who: {
        '1': 'Ein Händler für seltene Dinge. Ich finde sie, ich behalte sie, und ab und zu verliere ich eins.'
      },
      collection: {
        '1': 'Ich sortiere es nach Glanz. Das Glänzendste kommt ins oberste Regal, neben meine Teetassen.',
        say: 'Was machst du mit all dem Zeug?'
      },
      playBack: {
        '1': 'Entzückend. Komm gern wieder, wenn dein Beutel schwerer ist.'
      },
      bye: {
        '1': 'Pass da draußen auf deinen Geldbeutel auf. Nicht jeder spielt fair.'
      }
    },
    sbCollector: {
      hello: {
        '1': 'Mach die Tür zu, es zieht. Die Motten sind hinter meinen Wandteppichen her.',
        '2': 'Alder Vane. Manche nennen mich den Sammler. Ich kaufe seltene Dinge und verkaufe sie an Leute, die ich mag.'
      },
      open: {
        '1': 'Da bist du ja! Komm rein, komm rein. Ich hab extra etwas Besonderes für dich abgestaubt.'
      },
      again: {
        '1': 'Du schon wieder. Den Gefallen hast du mir wohl immer noch nicht getan.'
      },
      trade: {
        '1': 'Die Vitrinen sind offen. Nur das Beste, und ich merke mir jeden Preis.'
      },
      favor: {
        '1': 'Nicht an Fremde. Aber tu mir einen Gefallen, dann sind wir Freunde.',
        '2': 'Treants im Flüsterwald bewachen die Mondglocken, die ich brauche. Besiege vier davon und bring mir zwei Mondglocken.',
        say: 'Verkaufst du auch was?'
      },
      waiting: {
        '1': 'Vier Treants, zwei Mondglocken. Die Mondglocken pflücken sich leider nicht von selbst.',
        say: 'Wegen des Gefallens...'
      },
      favorDone: {
        '1': 'Oh, sie duften noch nach Wald! Wunderbar.',
        '2': 'Abgemacht ist abgemacht. Meine Vitrinen stehen dir jederzeit offen.',
        say: 'Ich hab deine Mondglocken.'
      },
      who: {
        '1': 'Ich sammle, seit ich sechs bin. Erst waren es Knöpfe. Jetzt sind es Schwerter, die summen.'
      },
      shopBack: {
        '1': 'Sei nett zu dem Stück. Es ist älter als wir beide.'
      },
      bye: {
        '1': 'Mach die Tür hinter dir zu. Sachte, die Vasen klappern.'
      }
    },
    sbFence: {
      hello: {
        '1': 'Du starrst. Kauf was oder geh mir aus dem Licht.',
        '2': 'Mirela Thorne. Ich finde Dinge, die Leute verlieren. Dann finde ich neue Besitzer dafür.'
      },
      open: {
        '1': 'Ah, da bist du ja. Die guten Sachen hab ich für dich unter dem Tuch versteckt.'
      },
      again: {
        '1': 'Zurück? Denk an meine Bitte. Dann reden wir übers Geschäft.'
      },
      trade: {
        '1': 'Rüstungen von überall her. Frag nicht, woher. Jetzt ist alles sauber, versprochen.'
      },
      favor: {
        '1': 'Gute Rüstungen. Für Freunde. Und Freunde tun einander Gefallen.',
        '2': 'Banditen im Umland von Oakhaven überfallen ständig meine Lieferungen. Besiege fünfzehn und frag dann den Krimskrams-Jungen, wer sie geschickt hat.',
        say: 'Was ist unter dem Tuch?'
      },
      waiting: {
        '1': 'Fünfzehn Banditen, dann ein Wort mit dem Krimskrams-Jungen. Los, ab mit dir.',
        say: 'Wegen der Banditen...'
      },
      favorDone: {
        '1': 'Also steckte die ganze Zeit diese Plaudertasche dahinter. Ha! Ich schulde dir was.',
        '2': 'Heb das Tuch, wann immer du willst. Freunde dürfen zuerst wählen.',
        say: 'Die Banditen sind besiegt, und ich weiß, wer sie geschickt hat.'
      },
      who: {
        '1': 'Ich bin auf diesen Flussstufen aufgewachsen. Alles, was vorbeitreibt, landet früher oder später bei mir.'
      },
      shopBack: {
        '1': 'Trag es mit Stolz. Und falls jemand fragt: Du hast es in Ironhold gekauft.'
      },
      bye: {
        '1': 'Pass auf deinen Geldbeutel auf. Nicht jeder hier ist so ehrlich wie ich.'
      }
    },
    sbMasterWindrunner: {
      hello: {
        '1': 'Oh, hi! Sorry, ich kann nicht stehen bleiben. Ich warte, dass der Wind dreht. Jeden Moment.',
        '2': 'Sefa Galewing. Ich schieße Pfeile und jage den Wind. Meistens gewinnt der Wind.'
      },
      open: {
        '1': 'Da bist du ja! Bereit? Na klar bist du das. Los, los!'
      },
      again: {
        '1': 'Hi, schon wieder! Ich bin noch da. Na ja, fast. Meine Füße laufen immer weg.'
      },
      train: {
        '1': 'Spürst du den Wind auf der Wange? Ziel ein bisschen links von da, wo du denkst. Und jetzt loslassen!'
      },
      favor: {
        '1': 'Nur Leuten, die mithalten können. Kannst du mithalten? Finden wir\'s raus.',
        '2': 'Besiege acht Banditenschützen im Umland von Oakhaven und bring mir dann zwei Flinkfarne.',
        say: 'Bringst du Bogenschießen bei?'
      },
      waiting: {
        '1': 'Acht Banditenschützen, zwei Flinkfarne. Na los! Ich bin gleich hier. Am Hüpfen.',
        say: 'Wegen deiner Prüfung ...'
      },
      favorDone: {
        '1': 'Ha! Du hast wirklich mitgehalten! Niemand hält mit!',
        '2': 'Gut, ab jetzt lernst du bei mir. Eine Regel: In meinen Stunden wird nicht gesessen.',
        say: 'Die Schützen sind besiegt, und hier sind deine Flinkfarne.'
      },
      class: {
        '1': 'Schießen, rennen, wieder schießen. Wenn sie dich kriegen, hast du zu lange stillgestanden.',
        '2': 'Geschick für flinke Füße und einen flinken Bogen. Technik, damit jeder Pfeil trifft.',
        say: 'Was macht ein Windläufer?'
      },
      ready: {
        strong: {
          '1': 'Du bist jetzt so schnell wie der Wind. Na ja, fast. Nimm jede Lektion, die du willst!'
        },
        able: {
          '1': 'Leichte Füße! Du bist bereit für die nächste. Los, los!'
        },
        weak: {
          '1': 'Noch nicht. Du rennst, als würdest du ein Sofa tragen. Mehr Geschick, bitte.'
        }
      },
      who: {
        '1': 'Ich wohne oben in der alten Windmühle am Fluss. Der beste Blick auf den Wind in der ganzen Stadt.',
        '2': 'Zweihundert Stufen bis nach oben. Super Training. Ich habe jede einzelne gezählt.'
      },
      trainBack: {
        '1': 'Gut! Jetzt renn nach Hause. Nicht gehen. Rennen zählt als Training.'
      },
      bye: {
        '1': 'Bis dann! Pass auf tiefe Äste auf. Ich tu\'s nie.'
      }
    },
    sbMasterFrostwarden: {
      hello: {
        '1': 'Hm. Du bist dreimal an mir vorbeigelaufen. Verlaufen oder neugierig?',
        '2': 'Halvard Rimeheart. Ich kam aus dem Schnee in den Süden. Hier ist es warm. Zu warm.'
      },
      open: {
        '1': 'Ah, du. Gut. Das Eis ist bereit, und ich bin es auch.'
      },
      again: {
        '1': 'Du schon wieder. Gut. Ich rede nicht viel. Bleib trotzdem.'
      },
      train: {
        '1': 'Atme langsam aus. Siehst du den Nebel? Jetzt leg ihn in die Klinge.'
      },
      favor: {
        '1': 'Ja. Ich lehre es nur denen, die an einem heißen Ort einen kühlen Kopf bewahren.',
        '2': 'Lösch sieben Feuerelementare in den Aschenklippen. Dann bring mir zwei Zweige Frostminze.',
        say: 'Ist das Schwert aus Eis?'
      },
      waiting: {
        '1': 'Sieben Feuerelementare. Zwei Zweige Frostminze. Lass dir Zeit. Nicht zu viel Zeit.',
        say: 'Wegen deiner Prüfung ...'
      },
      favorDone: {
        '1': 'Hm. Nicht mal angesengt. Gut.',
        '2': 'Du hast einen kühlen Kopf bewahrt. Das war die erste Lektion. Den Rest bringe ich dir bei.',
        say: 'Die Feuerelementare sind gelöscht. Hier ist deine Frostminze.'
      },
      class: {
        '1': 'Ein Ritter der Kälte. Kühl sie ab, friere sie ein, dann brich das Eis.',
        '2': 'Stärke für die Klinge. Intelligenz für den Frost. Du brauchst beides.',
        say: 'Was ist ein Frostwächter?'
      },
      ready: {
        strong: {
          '1': 'Du bist jetzt so kalt wie der Norden. Nimm jede Lektion.'
        },
        able: {
          '1': 'Gut. Ruhig. Die nächste Lektion gehört dir.'
        },
        weak: {
          '1': 'Noch nicht. Dein Frost schmilzt zu schnell. Mehr Intelligenz, und mehr Stärke.'
        }
      },
      who: {
        '1': 'Ich habe im Norden einen Bergpass bewacht. Dann wollte ich einen Fluss sehen, der nicht zufriert.'
      },
      trainBack: {
        '1': 'Gut. Jetzt ruh dich aus. Eis hat es nicht eilig. Du auch nicht.'
      },
      bye: {
        '1': 'Mach\'s gut. Bleib cool.'
      }
    },
    sbMasterLightbringer: {
      hello: {
        '1': 'Mm-hm-hmm ... Oh! Verzeih, Liebes, ich habe gesummt. Hab ich dich angesummt? Das mache ich manchmal.',
        '2': 'Schwester Auriel Dawnmere. Ich halte die kleine Lampe am Ende der Brücke am Brennen.'
      },
      open: {
        '1': 'Da ist ja mein Sonnenschein! Komm, stell dich einen Moment ins Licht. Das hast du dir verdient.'
      },
      again: {
        '1': 'Hallo, schon wieder! Ich bin noch da und summe noch. Die Lampe mag die Gesellschaft.'
      },
      train: {
        '1': 'Hände offen, Kinn hoch. Denk an den schönsten Morgen, den du je hattest. So. Spürst du das?'
      },
      favor: {
        '1': 'Jeder hat ein kleines Licht in sich. Ich bringe den Leuten bei, es herauszulassen, wenn sie so weit sind.',
        '2': 'Besiege sieben Kultisten in den Aschenklippen und bring mir dann drei Sonnenblüten für meine Lampe.',
        say: 'Ist die Lampe magisch?'
      },
      waiting: {
        '1': 'Sieben Kultisten, drei Sonnenblüten. Besiege sie sanft. Jeder verdient eine zweite Chance.',
        say: 'Wegen deiner Prüfung ...'
      },
      favorDone: {
        '1': 'Oh, schau sie dir an! Die Lampe wird einen Monat lang golden leuchten.',
        '2': 'Und du auch, Liebes. Ich unterrichte dich sehr gern.',
        say: 'Die Kultisten sind besiegt. Hier sind deine Sonnenblüten.'
      },
      class: {
        '1': 'Wir tragen die Morgenröte. Licht zum Kämpfen, Licht zum Heilen, Licht, hinter dem man sich verstecken kann.',
        '2': 'Intelligenz macht das Licht stark. Charisma macht es warm. Du willst beides.',
        say: 'Was macht ein Lichtbringer?'
      },
      ready: {
        strong: {
          '1': 'Du strahlst wie ein Sonnenaufgang, Liebes. Nimm jede Lektion, die du willst.'
        },
        able: {
          '1': 'Du leuchtest schön! Du bist bereit für die nächste.'
        },
        weak: {
          '1': 'Noch nicht, Liebes. Dein Licht ist etwas schwach. Mehr Charisma, dann leuchtest du.'
        }
      },
      who: {
        '1': 'Ich habe früher in einem großen Tempel gesungen. Aber meine Lampe hier draußen führt die Boote nach Hause. Das ist schöner.'
      },
      trainBack: {
        '1': 'Wunderbar. Jetzt geh und erhelle jemandem den Tag. Befehl von der Schwester.'
      },
      bye: {
        '1': 'Na los, Liebes. Und lächle die dunklen Ecken an. Das hassen sie.'
      }
    },
    sbMasterBeastcaller: {
      'sold': { '1': "Du. Deinetwegen saß ich eine Woche im Wagen des Syndikats.", '2': "Du willst meine Lektionen? Verdien sie dir erst. Ich traue dir nicht." },
      hello: {
        '1': 'Pass auf, wo du hintrittst. Das ist Bramble. Sie war zuerst hier.',
        '2': 'Rowan Thistlefoot. Ich mag Tiere. Bei Menschen bin ich mir noch nicht sicher.'
      },
      open: {
        '1': 'Ach, du bist\'s. Bramble hat gewartet. Ich auch. Ein bisschen.'
      },
      again: {
        '1': 'Du schon wieder. Bramble mag dich. Ich denke noch drüber nach.'
      },
      train: {
        '1': 'Geh in die Hocke. Langsamer. Streck die Hand aus und lass sie zu dir kommen. Gut.'
      },
      favor: {
        '1': 'Reden? Ich höre zu. Das ist der Trick, den die meisten nie lernen.',
        '2': 'Riesenspinnen spinnen im Flüsterwald die Tierpfade zu. Räum acht davon weg.',
        '3': 'Dann bring mir zwei Mondglocken für meinen Bau. Bramble schläft besser in ihrer Nähe.',
        say: 'Kannst du mit Tieren reden?'
      },
      waiting: {
        '1': 'Acht Spinnen, zwei Mondglocken. Die Tiere warten. Bramble auch.',
        say: 'Wegen deiner Prüfung ...'
      },
      favorDone: {
        '1': 'Hm. Die Rehe kamen heute Morgen runter zum Fluss. Dachte mir schon, dass du das warst.',
        '2': 'Na gut. Ich bringe es dir bei. Mach kein Theater. Bramble, hör auf zu wedeln.',
        say: 'Die Pfade sind frei, und hier sind deine Mondglocken.'
      },
      class: {
        '1': 'Du rufst die Wildnis, und die Wildnis kommt. Wölfe, ein Falke, ein Bär. Freunde, keine Haustiere.',
        '2': 'Charisma, damit sie kommen wollen. Ausdauer, damit du mit ihnen mithältst.',
        say: 'Was ist ein Bestienrufer?'
      },
      ready: {
        strong: {
          '1': 'Das ganze Rudel vertraut dir jetzt. Nimm, was du willst.'
        },
        able: {
          '1': 'Die Wölfe mögen dich. Du bist bereit für die nächste.'
        },
        weak: {
          '1': 'Noch nicht. Sie vertrauen dir nicht. Mehr Charisma, und viel mehr Geduld.'
        }
      },
      who: {
        '1': 'Hab Bramble vor Jahren in einer Falle gefunden. Drei Beine, jede Menge Dickkopf. Seitdem sind wir ein Paar.',
        '2': 'Ich schlafe auf dem Heuboden im Stall. Pferde schnarchen weniger als Menschen.'
      },
      trainBack: {
        '1': 'Gut. Na dann los. Und grüß die Krähen. Die merken sich das.'
      },
      bye: {
        '1': 'Na los. Bramble sagt tschüss.'
      }
    },
    sbMasterElementalist: {
      hello: {
        '1': 'Hi! Eine Sekunde, ich jongliere. Feuer, Frost, Funke, Stein und ... gefangen! Hallo!',
        '2': 'Magistra Iris Fourwinds. Ich lehre alle vier Elemente. Sie zu mischen ist das Lustige daran.'
      },
      again: {
        '1': 'Schon wieder da! Gut, ich brauchte jemanden zum Zuschauen. Schau mal. Ta-da!'
      },
      train: {
        '1': 'Nimm zwei Kugeln. Egal welche. Jetzt lass sie zusammenstoßen. Sanft! Siehst du? Eine Reaktion!'
      },
      class: {
        '1': 'Wir mischen! Erst Frost, dann Feuer: Es schmilzt. Feuer, dann Blitz: Bumm. Jedes Paar macht etwas.',
        '2': 'Intelligenz für jeden Zauber. Technik, weil die guten flinke Hände brauchen.',
        say: 'Was macht ein Elementarist?'
      },
      ready: {
        strong: {
          '1': 'Du mischst jetzt wie ein Profi! Nimm jede Lektion. Nimm zwei!'
        },
        able: {
          '1': 'Oh, schöner Funke! Du bist bereit für die nächste.'
        },
        weak: {
          '1': 'Noch nicht! Deine Elemente verpuffen ständig. Mehr Intelligenz, bitte.'
        }
      },
      sleeve: {
        '1': 'Oh! Stimmt. Moment ... So.',
        '2': 'Feuer, dann Frost. Das war eigentlich eine Lektion. Gern geschehen!',
        say: 'Ähm, dein Ärmel brennt.'
      },
      trainBack: {
        '1': 'Brillant! Jetzt übe bitte draußen. Die Vorhänge sind neu.'
      },
      bye: {
        '1': 'Tschüss! Wenn du Rauch riechst, bin\'s wahrscheinlich ich. Keine Sorge!'
      }
    },
    sbMasterSoulwarden: {
      hello: {
        '1': 'Psst, alles gut, die sind lieb. Oh, nicht du. Ich habe mit den Irrlichtern geredet.',
        '2': 'Wächterin Odalys Lanternlight. Ich helfe verirrten Geistern, den Weg nach Hause zu finden.'
      },
      again: {
        '1': 'Hallo, schon wieder. Die Irrlichter erinnern sich an dich. Das da winkt.'
      },
      train: {
        '1': 'Halt die Laterne tief und sprich leise. Verlorenes kommt zu einer freundlichen Stimme.'
      },
      class: {
        '1': 'Wenn ein Gegner besiegt ist, verirrt sich sein Geist ein bisschen. Wir helfen ihm, und er hilft uns zurück.',
        '2': 'Intelligenz, um das Licht zu lenken. Charisma, damit die Geister eine Weile bleiben wollen.',
        say: 'Was macht ein Seelenwächter?'
      },
      ready: {
        strong: {
          '1': 'Jetzt kommen sogar die schüchternsten Geister zu dir. Nimm jede Lektion.'
        },
        able: {
          '1': 'Die Irrlichter vertrauen dir. Du bist bereit für die nächste Lektion.'
        },
        weak: {
          '1': 'Noch nicht. Sie sind noch scheu bei dir. Mehr Intelligenz, und ein bisschen Charisma.'
        }
      },
      wisps: {
        '1': 'So ungefähr! Es sind Geister, die sich verlaufen haben. Das hier ist Fidget. Er mag die warme Seite.',
        '2': 'Kein Geist ist je böse, weißt du. Nur verloren. Sie gehen nach Hause, wenn sie so weit sind.',
        say: 'Leben die kleinen Lichter in deiner Laterne?'
      },
      trainBack: {
        '1': 'Gut gemacht. Jetzt lass sie sanft gehen. Sie hatten einen langen Tag.'
      },
      bye: {
        '1': 'Pass auf dich auf. Und wenn du ein verlorenes kleines Licht siehst, sag Hallo.'
      }
    },
    sbMasterIronmonk: {
      hello: {
        '1': 'Setz dich. Atme. Nein, du atmest, als wärst du zu spät dran. Noch mal.',
        '2': 'Meister Oru Stillwater. Ich lehre die offene Hand. Eiserne Fäuste, ruhiges Herz.'
      },
      again: {
        '1': 'Ah. Du kehrst zurück. Der Fluss auch. Jeden Tag.'
      },
      train: {
        '1': 'Füße wie Wurzeln, Hände wie Regen. Schlag. Noch mal. Der hundertste zählt.'
      },
      class: {
        '1': 'Keine Klinge. Hände, Füße, Atem. Jeder Schlag baut den nächsten auf, bis zum großen.',
        '2': 'Geschick für flinke Hände. Ausdauer, um ruhig zu bleiben, wenn anderen die Luft ausgeht.',
        say: 'Was ist ein Eisenmönch?'
      },
      ready: {
        strong: {
          '1': 'Bald lehrst du mich. Sag\'s niemandem. Nimm jede Lektion.'
        },
        able: {
          '1': 'Gut. Die Schale füllt sich. Nimm die nächste Lektion.'
        },
        weak: {
          '1': 'Noch nicht. Ein Baum mit kurzen Wurzeln fällt im Wind. Mehr Ausdauer.'
        }
      },
      noodles: {
        '1': 'Ja. Die Brühe hat zwei Tage geköchelt. Bitte nicht draufatmen.',
        '2': 'Eine gute Schüssel lehrt Geduld. Eine großartige Schüssel lehrt alles andere.',
        say: 'Ist das eine Schüssel Nudeln?'
      },
      trainBack: {
        '1': 'Gut. Jetzt iss etwas Warmes. Kraft kommt aus der Schüssel.'
      },
      bye: {
        '1': 'Mach\'s gut. Geh leise. Tritt fest.'
      }
    },
    sbMasterBard: {
      hello: {
        '1': 'Herein, herein, ins Warme hinein! Oje, das hat sich gereimt. Das passiert mir.',
        '2': 'Lark Merriweather. Ich spiele am Feuer und bringe jedem die Laute bei, der zuhört.'
      },
      again: {
        '1': 'Mein Lieblingspublikum! Zieh dir einen Hocker ran. Vorsicht, die Katze ist die Kritikerin.'
      },
      train: {
        '1': 'Spiel mit mir. Eins, zwei, und drei ... Schau nicht auf die Finger. Fühl es!'
      },
      class: {
        '1': 'Lieder, die deine Seite mutiger machen, und Melodien, die die andere Seite einschlafen lassen.',
        '2': 'Charisma, um das Publikum zu gewinnen. Technik, damit deine Finger mit deinem Herzen mithalten.',
        say: 'Was macht ein Barde?'
      },
      ready: {
        strong: {
          '1': 'Du würdest jetzt jede Taverne füllen! Nimm jedes Lied, das ich habe.'
        },
        able: {
          '1': 'Schöne Melodie! Du bist bereit für die nächste Strophe.'
        },
        weak: {
          '1': 'Noch nicht. Das Publikum gähnt noch. Mehr Charisma, bitte schön.'
        }
      },
      story: {
        '1': 'Einst überquerte ein Ritter genau diese Brücke, mit nichts als einem Schwert und einem Lied ...',
        '2': 'Moment, mit Musik ist es besser. La-la-la, der Ritter ging ... Wo war ich?',
        '3': 'Ach, egal. Schönes Lied, oder?',
        say: 'Erzählst du mir eine Geschichte?'
      },
      trainBack: {
        '1': 'Bravo! Übe jeden Tag. Auch wenn es furchtbar klingt. Gerade dann.'
      },
      bye: {
        '1': 'Mach\'s gut, und halt den Mut! Hoppla. Schon wieder gereimt. Tschüss!'
      }
    }
  },
  invasion: {
    pylonsDown: 'Der letzte Pylon fällt, und sein Hort ergießt sich!',
    reborn: {
      tusker: 'Tusker, wiedergeboren',
      emberLord: 'Der höllische Glutfürst',
      frostJarl: 'Der wiedergeborene Frostjarl',
      voidDragon: 'Der wiedergeborene Leerendrache'
    }
  },
  enemy: {
    sphinx: "Die Sphinx",
    leviathan: "Der Leviathan",
    hydra: "Die Hydra",
    elderDragon: "Der Älteste Drache",
    trainingDummy: 'Trainingspuppe',
    goblin: 'Goblin',
    goblinOverseer: 'Goblin-Aufseher',
    gnomeOverseer: 'Goblin-Aufseher',
    goblinSlinger: 'Goblin-Schleuderer',
    goblinShaman: "Goblin-Schamane",
    grassShaman: "Goblin-Schamane",
    bombGoblin: "Bombengoblin",
    shieldBrute: "Schildbrecher-Brocken",
    boreMole: "Bohrmaulwurf",
    cragMole: "Felsmaulwurf",
    strayRat: "Streunende Ratte",
    denBear: "Bärenmutter",
    bearCub: "Bärenjunges",
    mimic: "Mimic",
    bandit: 'Bandit',
    banditArcher: 'Banditenschütze',
    banditRaider: 'Banditen-Räuber',
    wolf: 'Wolf',
    wolfSire: 'Wolf',
    wolfPup: "Wolfswelpe",
    banditChief: 'Banditenanführer',
    gnome: 'Gnom',
    shamanGnome: 'Gnom',
    goblinKing: 'Der Goblinkönig',
    treant: 'Treant',
    spider: 'Riesenspinne',
    broodSpider: 'Brutling',
    outlawCaptain: 'Hauptmann der Gesetzlosen',
    elderTreant: 'Ur-Treant',
    groveShaman: 'Hainschamane',
    warlord: 'Kriegsherr Krag',
    fireElemental: 'Feuerelementar',
    ironGolem: 'Eisengolem',
    cultist: 'Kultist',
    emberLord: 'Der Glutfürst',
    ironColossus: 'Der Eisenkoloss',
    frostGiant: 'Frostriese',
    naga: 'Naga',
    skeleton: 'Skelett',
    necromancer: 'Nekromant',
    chimera: "Die Chimäre",
    chimeraTail: "Schlangenschwanz",
    centaurWarchief: "Der Zentaurenhäuptling",
    cyclops: "Der Zyklop",
    frostJarl: 'Der Frostjarl',
    nagaOracle: 'Das Ertrunkene Orakel',
    voidStalker: 'Leerenpirscher',
    wyvern: 'Wyvern',
    highDemon: 'Hochdämon',
    voidWarden: 'Der Leerenwächter',
    voidDragon: 'Der Leerendrache',
    doomKnight: 'Unheilsritter',
    imp: 'Teufelchen',
    archDemon: 'Der Erzdämon',
    voidling: 'Leerenbrut',
    voidLord: 'Der Leerenfürst',
    demonPylon: 'Dämonenpylon',
    orderGuard: 'Inquisitor des Ordens',
    syndicateBlade: 'Syndikatsklinge',
    goblinWarchief: 'Goblin-Kriegshäuptling',
    thornfather: 'Dornenvater',
    broodMother: 'Brutmutter',
    broodling: 'Spinnling',
    banditBaron: 'Banditenbaron',
    cinderGolem: 'Glutgolem',
    frostHowler: 'Frostheuler',
    tideSerpent: 'Gezeitenschlange',
    riftKnight: 'Riss-Ritter',
    wyvernMatriarch: 'Wyvern-Matriarchin',
    tusker: 'Tusker, der Kriegseber',
    tuskerCameo: 'Tusker',
    goblinTyrant: 'Goblin-Tyrann',
    voidDrake: 'Leerenlindwurm',
    pitLord: 'Abgrundfürst',
    frostThane: 'Frosthäuptling',
    hellhound: 'Höllenhund',
    frostHellhound: 'Frost-Höllenhund',
    gargoyle: 'Wasserspeier',
    harpy: 'Harpyie',
    corruptedTreant: 'Verderbter Baumhirte',
    centaurRaider: 'Kentaurenplünderer',
    cyclopsBrute: 'Zyklopenschläger',
    demonMiner: 'Dämonenbergmann',
    sphinxAcolyte: 'Akolyth der Sphinx',
    seaDemon: 'Seedämon',
    drakeHatchling: 'Drachenjunges',
    hydraSpawn: 'Hydrabrut'
  },
  results: {
    'bossesMore': "{n} weitere auf den Seitenwegen",
    retryBoss: "Boss noch mal",
    trainer: 'Zum Lehrer',
    spend: 'Punkte verteilen ({n})',
    careful: 'Vorsichtiger Sieg ×{mult}',
    victory: 'Sieg!',
    defeat: 'Besiegt',
    retreat: 'Rückzug',
    details: "Details",
    next: 'Als Nächstes: {place}',
    nextTown: 'Als Nächstes: {place}, wo Lehrmeister und Händler warten',
    waves: 'Überstandene Wellen: {n}',
    levelUp: 'Level {n}!',
    points: '+{n} Attributspunkte',
    xp: 'Erfahrung',
    gold: 'Gold',
    lost: 'Verloren',
    kills: 'Besiegt',
    chests: 'Truhen',
    bosses: 'Bosse',
    mastery: 'Gebietsmeisterschaft',
    masteryPct: '{n} %',
    newBest: 'Neuer Bestwert!',
    time: 'Zeit',
    unlocked: 'Neu auf der Karte: {places}',
    equipped: 'Angelegt',
    better: 'Besser als dein Gewand',
    inspect: 'Ansehen',
    retry: 'Noch mal',
    tip: 'Erfahrung und Beute behältst du. Verteile deine Punkte, besuche einen Lehrmeister und komm stärker zurück.'
  },
  pause: {
    title: 'Pausiert',
    resume: 'Fortsetzen',
    controls: 'Steuerung',
    retreat: 'Rückzug zur Karte',
    retreatNote: 'Du behältst alles, was du bisher verdient hast, aber das Gebiet gilt nicht als geschafft.'
  },
  ending: {
    more: 'Der Erzdämon ist gefallen, doch das Reich ist noch nicht sicher. Eine große Bedrohung ist der Welt geblieben, und sie wartet im Leerenriss.',
    order: {
      title: 'Der Eiserne Frieden',
      text: 'Über der Schreckensfestung wehen die Banner des Eisernen Ordens. Die Straßen sind sicher, die Gesetze zahlreich, und dein Name ist über dem Tor eingemeißelt.'
    },
    syndicate: {
      title: 'Der Aschenhandel',
      text: 'Das Syndikat herrscht aus den Schatten der Festung. Im Reich ist nichts mehr verboten. Es ist nur teuer.'
    },
    circle: {
      title: 'Das Ätherzeitalter',
      text: 'Der Zirkel erleuchtet die Festung mit gefangenem Leerenfeuer. Wunder strömen aus ihren Toren, und niemand fragt, was sie kosten.'
    },
    free: {
      title: 'Keine Könige',
      text: 'Der Thron liegt in Trümmern, und die Festung steht leer. Zum ersten Mal seit einem Zeitalter gehört das Reich den Menschen, die darin leben.'
    },
    unbound: {
      title: 'Entfesselt',
      text: 'Du hast den Thron genommen. Orden, Syndikat und Zirkel ziehen gemeinsam gegen dich. Sollen sie kommen.'
    },
    note: {
      goblinPact: 'Auf dem Marktplatz von Sunford feilschen noch immer Goblinhändler.',
      goblinSlain: 'Die Höhlen stehen leer, und die Karawanen kommen pünktlich.',
      goblinRansom: 'Der Goblinkönig ist wieder reich und raubt wieder.',
      oakhavenSaved: 'Die Mauern von Oakhaven sind jetzt höher und seine Märkte voller.',
      oakhavenFallen: 'In den Straßen von Oakhaven wuchert Unkraut. Der Schwarzmarkt blüht.',
      coreOrder: 'In den Minen von Ironhold ist es still, und die Zwerge graben wieder.',
      coreCircle: 'Die Schmieden von Ironhold glühen blau, und seine Gewehre sind die besten im Reich.',
      coreSold: 'Irgendwo summt der Kern noch. Die Golems gehen noch.',
      oracleFreed: 'An ruhigen Tagen sehen Fischer das Orakel weit draußen auf dem Wasser.',
      oracleSlain: 'Der Versunkene Tempel schweigt. Niemand weiß mehr, was als Nächstes kommt.',
      dragonPact: 'Auf dem Dach der Festung nistet ein Drache, und er hört nur auf einen Namen.',
      dragonSlain: 'In der großen Halle des Ordens hängt ein Drachenschädel.'
    }
  },
  options: {
    saves: {
      save: 'Speichern',
      load: 'Laden',
      newGame: 'Neues Spiel starten',
      newGameWarn: 'Dein aktuelles Spiel wird durch ein neues ersetzt. Speichere es vorher in einem Slot, wenn du es behalten willst.',
      confirm: 'Sicher? Nochmal tippen',
      slot: 'Slot {n}',
      empty: 'Leer',
      level: 'Level {n}',
      levelAt: '{level} · {place}',
      overwriteAsk: 'Überschreiben',
      saved: 'Gespeichert!',
      loadWarn: 'Laden ersetzt dein aktuelles Spiel. Speichere es vorher in einem Slot, wenn du es behalten willst.',
      saveHint: 'Dein Spiel speichert sich beim Spielen automatisch. Speichere hier eine Kopie, um später dorthin zurückzukehren, zum Beispiel um einen anderen Build auszuprobieren.',
      loadHint: 'Lade eine gespeicherte Kopie. Das Spiel startet damit neu.'
    },
    gameplay: 'Gameplay',
    title: 'Optionen',
    general: 'Allgemein',
    audio: 'Audio',
    language: 'Sprache',
    difficulty: 'Schwierigkeit',
    soundEffects: 'Soundeffekte',
    music: 'Musik',
    mute: 'Stumm',
    musicTrack: 'Musikstil',
    musicTracks: {
      cozy: 'Ruhig',
      trance: 'Abenteuer'
    },
    haptics: 'Vibration',
    on: 'An',
    off: 'Aus',
    close: 'Schließen',
    keyboard: {
      auto: 'Tastaturlayout erkennen',
      layout: 'Tastaturlayout',
      detected: 'Erkannt: {layout}',
      bindings: 'Tastenbelegung',
      press: 'Taste drücken … (Esc bricht ab)',
      reset: 'Tasten zurücksetzen'
    },
    actions: {
      up: 'Nach oben',
      down: 'Nach unten',
      left: 'Nach links',
      right: 'Nach rechts',
      skill1: 'Fähigkeit 1',
      skill2: 'Fähigkeit 2',
      skill3: 'Fähigkeit 3',
      skill4: 'Fähigkeit 4',
      skill5: 'Fähigkeit 5',
      skill6: 'Fähigkeit 6',
      potion: 'Trank trinken',
      manaPotion: 'Manatrank trinken',
      leave: 'Gewonnenes Gebiet verlassen',
      interact: 'Sprechen',
      target: 'Nächstes Ziel',
      map: 'Weltkarte',
      character: 'Held',
      inventory: 'Tasche',
      skills: 'Fähigkeiten',
      roll: 'Ausweichrolle',
      elixir: 'Elixier trinken',
      elixirNext: 'Nächstes Elixier',
      skill7: 'Fähigkeit 7',
      skill8: 'Fähigkeit 8'
    },
    difficulties: {
      easy: 'Leicht',
      medium: 'Mittel',
      hard: 'Schwer'
    },
    difficultyCoins: 'Münzen {pct}',
    difficultyHints: {
      easy: 'Gegner treffen schwächer und gehen schneller zu Boden.',
      medium: 'Die vorgesehene Herausforderung.',
      hard: 'Zähere Gegner, die härter zuschlagen.'
    }
  },
  adsBlocked: {
    title: 'Werbung konnte nicht geladen werden',
    body: 'Wir wollten dir ein Video zeigen, aber etwas in deinem Browser blockiert Werbung.',
    allowPrefix: 'Bitte erlaube Werbung auf',
    allowSuffix: '(oder pausiere deinen Adblocker für dieses Spiel) und versuche es erneut.',
    gotIt: 'Verstanden'
  },
  forcedDark: {
    title: 'Bitte schalte den Dunkelmodus für dieses Spiel aus',
    body: 'Dein Browser oder eine Erweiterung färbt diese Seite um. Das Spiel hat eigene Farben und funktioniert nicht mit Dunkelmodus-Überschreibungen.',
    waiting: 'Das Spiel geht von selbst weiter, sobald er aus ist.',
    continueAnyway: 'Auf eigene Gefahr fortfahren',
    hint: {
      darkReader: 'Dark Reader: Klicke auf sein Symbol und schalte ihn für diese Seite aus.',
      extension: 'Öffne deine Dunkelmodus-Erweiterung und schalte sie für diese Seite aus.',
      chromiumFlag: 'Öffne {flagUrl} und setze „Auto Dark Mode for Web Contents“ auf Default, oder schalte „dunkles Design für Websites“ in den Design-Einstellungen deines Browsers aus.',
      samsung: 'Samsung Internet: Öffne das Menü und schalte den Dunkelmodus aus, oder aktiviere Labs → „Dunkles Website-Design verwenden“.',
      forcedColors: 'Windows: Schalte die Kontrastdesigns unter Einstellungen → Barrierefreiheit → Kontrastdesigns aus.',
      firefoxColors: 'Firefox: Einstellungen → Farben → setze „Von der Seite festgelegte Farben überschreiben“ auf Nie.'
    }
  },
  privacy: {
    policy: 'Datenschutzerklärung',
    settings: 'Datenschutzeinstellungen'
  },
  samsungFix: {
    title: 'Kurzer Farbtest',
    body: 'Manche Handys färben Webseiten um. Vergleiche die beiden Quadrate unten.',
    question: 'Sehen beide Quadrate gleich aus?',
    refSquare: 'Referenzquadrat',
    pageSquare: 'Seitenquadrat',
    yes: 'Ja, sie sehen gleich aus',
    no: 'Nein, sie sehen unterschiedlich aus',
    option: 'Farben korrigieren (Samsung-Dunkelmodus)',
    optionHint: 'Aktiviere dies, wenn Menüs dunkel wirken oder Text schwer lesbar ist.',
    recheck: 'Farbtest erneut starten'
  },
  saveStatus: {
    restoredTitle: 'Cloud-Speicher wiederhergestellt',
    restoredBody: '+{n} Bonusgold für die Wiederherstellung',
    tap: 'tippen',
    pausedTitle: 'Cloud-Sync pausiert',
    pausedBody: 'Offline-Modus. Dein Fortschritt wird hier gespeichert.',
    retry: 'Erneut versuchen',
    dismiss: 'ausblenden'
  },
  loading: {
    tooLong: 'Laden dauert zu lange? Deaktiviere deinen Adblocker und lade neu.'
  },
  license: {
    denied: 'Zugriff verweigert: Bitte erwerbe eine Lizenz.'
  },
  leaderboard: {
    title: 'Bestenliste',
    rank: '#',
    player: 'Spieler',
    score: 'Erfahrung',
    flair: 'Level',
    empty: 'Noch niemand auf der Bestenliste. Sei der Erste!',
    failed: 'Bestenliste nicht erreichbar.',
    loading: 'Wird geladen…',
    you: 'Du',
    yourRank: 'Du bist #{n} von {total}',
    of: 'von {n} Spielern',
    tabGlobal: 'Global'
  },
  iap: {
    title: 'Vollversion',
    body: 'Du hast den Goblinkönig besiegt und die kostenlose Demo beendet. Schalte die Vollversion einmalig frei, um weiterzuziehen: neue Länder, Bosse und Quests. Ein Kauf, kein Abo.',
    unlock: 'Vollversion freischalten für {price}',
    unlockNoPrice: 'Vollversion freischalten',
    noAds: 'Die Vollversion entfernt außerdem alle Werbung.',
    ignore: 'Zurück zur Demo mit Werbung',
    ignoreHint: 'Zum Testen: ignoriert deine Freischaltung, bis du erneut kaufst oder wiederherstellst.',
    ignoreAsk: 'Zurück zur Demo mit Werbung? Du kannst jederzeit erneut freischalten.',
    restore: 'Käufe wiederherstellen',
    notNow: 'Nicht jetzt',
    pending: 'Warte auf Genehmigung. Die Vollversion wird freigeschaltet, sobald der Kauf genehmigt ist.',
    failed: 'Der Kauf ist nicht zustande gekommen. Bitte versuche es erneut.',
    restoreNone: 'Für diese Apple-ID wurde kein früherer Kauf gefunden.',
    thanks: 'Danke! Die Vollversion ist freigeschaltet.',
    locked: 'Teil der Vollversion',
    working: 'Verbinde mit dem App Store ...'
  },
  wind: {
    title: 'Zweiter Atem',
    text: 'Du bist gefallen. Steh mit {n}% deiner Gesundheit wieder auf und beende den Kampf?',
    once: 'Einmal pro Besuch.',
    free: 'Gratis',
    watch: 'Video ansehen',
    take: 'Wieder aufstehen',
    decline: 'Nein danke',
    healthPotion: "Heiltrank",
    manaPotion: "Manatrank"
  },
  purse: {
    offer: 'Beutel verdreifachen: +{n}'
  },
  shelf: {
    title: 'Seltene Waren',
    restock: 'Neue Waren',
    tomorrow: 'Neue Waren morgen'
  },
  rested: {
    hud: '2× EP',
    banner: 'Willkommen zurück! Du bist ausgeruht: {time} doppelte EP in deinen nächsten Kämpfen.',
    hm: '{h} Std. {m} Min.',
    m: '{m} Min.',
    h: '{h} Std.'
  },
  preset: {
    title: 'Builds',
    name: 'Build {n}',
    rename: 'Name von Build {n}',
    save: 'Speichern',
    load: 'Nutzen',
    saved: '{name} gespeichert.',
    loaded: '{name} ist aktiv.',
    skipped: 'Weggelassen: {list}'
  },
  respec: {
    title: 'Vergiss dein Training',
    note: 'Hol dir alle {n} ausgegebenen Attributspunkte zurück und vergib sie neu.',
    none: 'Du hast noch keine Punkte zurückzuholen.',
    free: 'Vergessen (gratis)',
    buy: 'Vergessen ({n} Gold)',
    confirm: 'Sicher? Nochmal tippen',
    bench: 'Diese Fähigkeiten kommen zurück ins Regal: {list}',
    done: 'So. Deine Punkte gehören wieder dir, vergib sie neu.'
  },
  contract: {
    title: 'Auftragstafel',
    lead: 'Jede Fraktion hängt pro Tag einen Auftrag aus. Sie zählen beim Spielen; gib sie in jeder Stadt ab.',
    slay: 'Besiege: {enemy} — {place}',
    clear: 'Gewinne einen Besuch: {place}',
    chests: 'Öffne Truhen überall',
    rep: '+1 Ansehen',
    handIn: 'Abgeben',
    handed: 'Für heute erledigt',
    thanks: '{name} dankt dir.'
  },
  rep: {
    title: 'Ansehen',
    meter: '{name}: Ansehen {n}',
    giftAt: 'Geschenk bei +{n}',
    giftClaim: 'Geschenk holen',
    giftTaken: 'Geschenk geholt',
    giftGot: 'Ein Geschenk für dich: 300 Gold und {item}.',
    giftGold: 'Ein Geschenk für dich: 300 Gold.',
    blessAt: 'Segen bei +{n}',
    bless: {
      order: 'Gesegnet: +5 % Leben',
      syndicate: 'Gesegnet: +10 % Gold durch Kills',
      circle: 'Gesegnet: +10 % Manaregeneration'
    }
  },
  ladder: {
    tab: 'Kolosseum',
    wave: 'Welle',
    week: 'Diese Woche: {mod}',
    weekBest: 'Bestwert diese Woche: Welle {n}',
    yourBest: 'Dein Bestwert diese Woche: Welle {n}',
    none: 'Diese Woche noch kein Aufstieg.',
    mod: {
      fire: 'Alles Feuer',
      nopotions: 'Keine Tränke',
      glass: 'Glas',
      swarm: 'Schwarm',
      elites: 'Elite-Parade',
      haste: 'Hast'
    },
    modDesc: {
      fire: 'jeder Treffer der Gegner ist Feuer',
      nopotions: 'keine Tränke',
      glass: 'alle schlagen 50 % härter zu',
      swarm: 'mehr Gegner, jeder mit weniger Leben',
      elites: 'ein Champion in jeder Welle',
      haste: 'Gegner bewegen sich und schlagen schneller'
    }
  },
  forge: {
    upgrade: 'Aufwerten ({n} Gold)',
    next: 'Nächste +{level}: +{pct} % Werte',
    town: 'Jeder Schmied in einer Stadt kann das aufwerten.'
  },
  ore: {
    'demonglass': { 'name': "Dämonenglas" },
    'ichor': { 'name': "Mythisches Ichor" },
    iron: {
      name: 'Eisenerz'
    },
    silver: {
      name: 'Silbererz'
    },
    gold: {
      name: 'Golderz'
    },
    mithril: {
      name: 'Mithrilerz'
    },
    adamant: {
      name: 'Adamanterz'
    },
    aetherite: {
      name: 'Aetheriterz'
    }
  },
  plant: {
    sunpetal: {
      name: 'Sonnenblüte',
      desc: 'Eine leuchtend gelbe Blume. Heiler schwören darauf.'
    },
    glowcap: {
      name: 'Leuchtkappe',
      desc: 'Ein Pilz, der im Dunkeln leuchtet. Gut für den Geist.'
    },
    swiftfern: {
      name: 'Flinkfarn',
      desc: 'Ein leichter Farn. Reib ihn an deine Stiefel und lauf los.'
    },
    ironmoss: {
      name: 'Eisenmoos',
      desc: 'Zähes Moos von den Steinen. Macht die Haut hart.'
    },
    emberbloom: {
      name: 'Glutblüte',
      desc: 'Eine Blume, die sich warm in der Hand anfühlt.'
    },
    frostmint: {
      name: 'Frostminze',
      desc: 'Kalte, frische Blätter. Sie machen den Kopf frei.'
    },
    moonbell: {
      name: 'Mondglocke',
      desc: 'Eine seltene, blasse Blume, die den Blick schärft.'
    },
    shadowthorn: {
      name: 'Schattendorn',
      desc: 'Ein seltener dunkler Dorn. Stark und ein bisschen böse.'
    }
  },
  journal: {
    errands: 'Aufgaben',
    empty: 'Noch nichts in deinem Tagebuch. Die Leute in der Stadt werden dich um Hilfe bitten.',
    from: 'Für {npc}',
    ready: 'Geschafft! Geh zurück zu {npc}.',
    taken: 'Neue Aufgabe: {title}',
    done: 'Aufgabe erledigt: {title}',
    step: {
      slay: 'Besiege {n} × {enemy}',
      slayAt: 'Besiege {n} × {enemy} in {place}',
      slayAnyAt: 'Besiege {n} Gegner in {place}',
      clear: 'Säubere {place}',
      visit: 'Geh zu {place}',
      gather: 'Sammle {n} × {plant}',
      bring: 'Bring {item}',
      pieces: 'Finde {n} Teile der Schatzkarte',
      dig: 'Grab in {place} nach dem Schatz',
      talk: 'Sprich mit {npc}'
    }
  },
  board: {
    title: 'Anschlagbrett von {town}',
    read: 'Lesen',
    lead: 'Die Aufgaben von heute. Gib sie hier ab, wenn sie erledigt sind.',
    kind: {
      slay: 'Jagd',
      gather: 'Kräuter',
      escort: 'Karawane'
    },
    slay: 'Besiege {n} × {enemy} in {place}',
    hunt: "Jage {n} × {enemy}, egal wo: große Belohnung",
    gather: 'Bring {n} × {plant}',
    escort: 'Bewache die Karawane auf dem Weg nach Oakhaven',
    xp: '+{n} EP',
    setOut: 'Aufbrechen',
    thanks: 'Geschafft! Die Stadt dankt dir.'
  },
  escort: {
    start: 'Bewache die Karawane bis zum Ende des Weges!',
    waiting: 'Die Karawane wartet auf dich.',
    arrived: 'Die Karawane hat es geschafft!',
    lost: 'Die Karawane ist verloren…'
  },
  elixir: {
    might: {
      name: 'Elixier der Macht',
      desc: '+{n}% Schaden für 5 Minuten'
    },
    iron: {
      name: 'Eisenhaut-Trank',
      desc: '+{n}% Rüstung für 5 Minuten'
    },
    swift: {
      name: 'Tonikum der Flinkheit',
      desc: '+{n}% Tempo und Angriffstempo für 5 Minuten'
    },
    mind: {
      name: 'Sud des klaren Geistes',
      desc: 'Fähigkeiten laden 5 Minuten lang {n}% schneller'
    },
    vigor: {
      name: 'Elixier der Lebenskraft',
      desc: 'Heilt 5 Minuten lang jede Sekunde {n}% deines Lebens'
    },
    shadow: {
      name: 'Durstiger Trank',
      desc: 'Deine Treffer heilen dich 5 Minuten lang um {n}% ihres Schadens'
    }
  },
  alchemy: {
    talk: 'Kräuter rein, Elixiere raus. Welches brauen wir?',
    lead: 'Jedes Elixier wirkt im Kampf 5 Minuten lang. Trink es aus deiner dritten Flasche. Du kannst {n} von jedem tragen.',
    brew: 'Brauen · {n}',
    carry: 'Mitnehmen',
    carried: 'In deiner Flasche',
    count: '{n} / {max}',
    herb: '{plant}: {have} von {n}',
    done: 'Gebraut!',
    why: {
      full: 'Davon trägst du schon so viel, wie du kannst.',
      herbs: 'Nicht genug Kräuter. Sammle mehr in der Wildnis.',
      gold: 'Nicht genug Gold.'
    }
  },
  memory: {
    title: 'Der Gedächtnisstand',
    lead: 'Finde alle Paare, bevor der Sand durchgelaufen ist, und gewinne das Doppelte deines Einsatzes. Fünf Siege in Folge bringen einen legendären Preis.',
    bet: 'Einsatz {n}',
    row: 'Siege in Folge: {n} von {max}',
    pairs: '{n} Paare · {s} Sekunden',
    won: 'Alle Paare gefunden! Du gewinnst {n} Gold.',
    lost: 'Der Sand ist durch. Der Einsatz ist weg.',
    again: 'Nochmal spielen',
    noGold: 'Nicht genug Gold für diesen Einsatz.',
    card: 'Karte {n}'
  },
  cups: {
    title: 'Becherstand',
    lead: 'Beobachte den Stein, folge seinem Becher und zeig dann darauf. Jeder Sieg in Folge zahlt mehr. Der dritte bringt ein Preisstück, der fünfte einen Schatz.',
    free: 'Gratisrunde',
    fee: 'Spielen · {n}',
    row: 'Siege in Folge: {n} von {max}',
    next: 'Nächster Sieg: {n} Gold',
    watch: 'Beobachte den Stein!',
    follow: 'Folge ihm …',
    pick: 'Wähle einen Becher!',
    hint: 'Tippe einen Becher an oder drücke seine Nummer.',
    won: 'Gefunden! +{n} Gold',
    lost: 'Der war es nicht. Die Serie beginnt von vorn.',
    near: 'Knapp daneben! Er war direkt nebenan.',
    timeout: 'Zu langsam! Die Serie beginnt von vorn.',
    again: 'Nochmal spielen',
    noGold: 'Nicht genug Gold. Morgen ist deine erste Runde gratis.',
    cup: 'Becher {n}'
  },
  battle: {
    title: 'Gegenstandsduell',
    lead: 'Lege einen Gegenstand gegen den des Zockers: Der höhere Verkaufspreis holt den Punkt, zwei Punkte gewinnen. Deine Gegenstände sind so oder so weg. Drei Siege in Folge bringen ein Preisstück.',
    fee: 'Hinsetzen · {n}',
    row: 'Siege in Folge: {n} von {max}',
    needItems: 'Du brauchst mindestens {n} nicht angelegte Gegenstände im Beutel.',
    noGold: 'Nicht genug Gold für die Gebühr.',
    theirs: 'Der Zocker legt',
    pick: 'Wähle einen Gegenstand',
    lay: 'Hinlegen',
    value: '{n} Gold',
    score: 'Du {a} · {b} Zocker',
    roundWon: 'Dein Stück ist mehr wert. Punkt für dich!',
    roundLost: 'Das andere Stück ist mehr wert. Punkt für den Zocker.',
    won: 'Du gewinnst das Spiel! +{n} EP',
    lost: 'Der Zocker gewinnt das Spiel.',
    again: 'Nochmal spielen'
  },
  gamble: {
    prize: 'Preis: {item}!',
    prizeGold: 'Du hast schon alle, darum bekommst du stattdessen {n} Gold!'
  },
  errand: {
    farmersFavor: {
      title: 'Die Wölfe der Tollers'
    },
    herbalistFavor: {
      title: 'Briars Sonnenblüten'
    },
    collectorFavor: {
      title: 'Die Mondglocken des Sammlers'
    },
    mirelaFavor: {
      title: 'Mirelas verschwundene Lieferungen'
    },
    treasureMap: {
      title: 'Kapitän Rooks Schatzkarte'
    },
    windrunnerTest: {
      title: 'Die Prüfung: Windläufer'
    },
    frostwardenTest: {
      title: 'Die Prüfung: Frostwächter'
    },
    lightbringerTest: {
      title: 'Die Prüfung: Lichtbringer'
    },
    beastcallerTest: {
      title: 'Die Prüfung: Bestienrufer'
    }
  }
}
