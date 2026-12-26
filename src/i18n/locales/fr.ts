// French locale — mirrors the key shape of en.ts exactly.
export default {
  // ─── Afterplay phase 8: items, materials and capstones ───
  // ─── Afterplay phase 10: the prestige classes ───
  'prestige': { 'toast': { 'wanderer': "Un vagabond mystérieux attend au fort." } },
  'relic': {
    'infernal': "{name} · Infernal",
    'set': "Porté avec {item} :",
    'heroicBadge': "Héroïque {n}",
    'heroic': "Héroïque {n} : {gold} or, {glass} verre démoniaque",
    'heroicIchor': "Héroïque {n} : {gold} or, {glass} verre démoniaque, {ichor} ichor",
    'heroicMax': "Tous les rangs héroïques sont atteints.",
    'infernalForge': "Forge infernale : {gold} or, {glass} verre démoniaque",
    'lens': "Lentille de l'Oracle : {boss} attend ici.",
    'hydraKey': "Scellé. La clé de feu de l'Hydre ouvre le cœur de la Faille.",
    'marksGlass': "Acheter {glass} verre démoniaque pour {marks} marques",
    'capstone': "Apogée",
    'fortOnly': "Cet apogée ne s'enseigne qu'au Gué-du-Bastion."
  },
  // ─── The fort's fair games (afterplay §9) ───
  'fair': {
    'fee': "Jouer · {n}",
    'again': "Rejouer",
    'noGold': "Pas assez d'or.",
    'capped': "Zones à nettoyer avant le retour des gros lots : {n}",
    'top': "Gros lot ! +{gold} or, +{xp} XP",
    'topGold': "Gros lot, en or seulement : +{n} or",
    'won': "Gagné ! +{n} or",
    'lost': "Pas de chance. La série repart de zéro.",
    'row': "Victoires d'affilée : {n} sur {max}",
    'mats': "+{n} matériau Héroïque+",
    'discount': "Le forgeron t'accorde maintenant {n} % de remise sur les améliorations !"
  },
  'whack': {
    'title': "Tape-l'Imp",
    'lead': "Frappe 20 imps en 30 secondes. Laisse les imps en armure dorée : chacun touché coûte une vie.",
    'hits': "Imps : {n} / {max}",
    'lives': "Vies : {n}",
    'time': "Temps : {n} s",
    'hint': "Touche les imps, ou appuie sur 1 à 9.",
    'barrel': "Tonneau {n}",
    'timeout': "Temps écoulé !",
    'dead': "Plus de vies !"
  },
  'ring': {
    'title': "Lancer d'anneaux à l'Hydre",
    'lead': "Maintiens pour la puissance, relâche pour lancer. Une tête ne prend l'anneau que près du milieu de son balancement. Chaque tête enchaînée vaut un point de plus.",
    'hint': "Maintiens et relâche sur la table, ou maintiens Espace.",
    'rings': "Anneaux restants : {n}",
    'score': "Score : {n}",
    'hit': "Encerclée ! +{n}",
    'miss': "Raté !",
    'perfect': "Une manche parfaite !",
    'nothing': "Score {n}. Pas de lot cette fois.",
    'power': "Puissance"
  },
  'arm': {
    'title': "Bras de fer",
    'lead': "Touche quand l'anneau rejoint le cercle pour faire plier son bras. La Force élargit le rythme. Trois victoires d'affilée offrent une remise de forge, cinq du matériau Héroïque+.",
    'hint': "Touche la table, ou appuie sur Espace.",
    'good': "Pousse !",
    'off': "À contretemps !"
  },
  // ─── The Siege of Bastion (afterplay §8) ───
  'siege': {
    'title': "Siège du Gué-du-Bastion",
    'lead': "Tiens la porte pendant dix vagues. Entre les vagues, dépense tes marques de siège en défenses.",
    'story': "La horde est à la porte. Tiens-la dix vagues : ce premier siège ne peut pas être perdu.",
    'bell': "La cloche du siège sonne ! La horde se rassemble devant la porte.",
    'mapBell': "Siège !",
    'start': "Sonner la cloche",
    'wins': "Victoires : {n}",
    'marksBank': "Marques de siège en réserve : {n}",
    'tier': {
      'normal': "Normal",
      'hard': "Difficile",
      'nightmare': "Cauchemar"
    },
    'tierDesc': {
      'normal': "Ennemis d'un niveau au-dessus du tien.",
      'hard': "Ennemis 3 niveaux plus haut, avec 30 % de vie en plus.",
      'nightmare': "Ennemis 6 niveaux plus haut, et deux vagues d'élites mythiques."
    },
    'locked': {
      'hard': "Remporte d'abord un siège normal.",
      'nightmare': "Se débloque une fois la faille scellée ou laissée entrouverte."
    },
    'lord': "Seigneur du siège",
    'hud': {
      'wave': "Vague {n}/{total}",
      'marks': "Marques : {n}",
      'gate': "Porte {pct} %",
      'build': "Vague {n} dans {s} s",
      'ready': "Prêt !",
      'buy': "{name} : {n} marques"
    },
    'def': {
      'ballista': {
        'name': "Baliste",
        'desc': "Tire un carreau perforant dans son couloir toutes les 2 secondes."
      },
      'cauldron': {
        'name': "Chaudron de feu",
        'desc': "Embrase le goulet de son couloir."
      },
      'barricade': {
        'name': "Barricade",
        'desc': "Bloque un couloir pendant 20 secondes."
      },
      'militia': {
        'name': "Milice",
        'desc': "Deux gardes combattent à tes côtés."
      },
      'repair': {
        'name': "Réparer la porte",
        'desc': "Rend un quart de la porte."
      }
    },
    'block': {
      'marks': "Pas assez de marques de siège.",
      'full': "Plus de place.",
      'phase': "Seulement entre les vagues."
    },
    'toast': {
      'cleared': "Vague {n} repoussée ! +{marks} marques",
      'clearedUnharmed': "Vague {n} repoussée, porte intacte ! +{marks} marques",
      'horn': "Le cor retentit ! La porte ne tient plus qu’à {pct} %.",
      'ram': "Un bélier ! Arrête-le avant qu'il n'atteigne la porte !",
      'rally': "Debout ! Tiens la porte !"
    },
    'banner': {
      'wave': "Vague {n}",
      'final': "Le Seigneur du siège !"
    },
    'result': {
      'tier': "Siège du Gué-du-Bastion : {tier}",
      'waves': "Vagues tenues : {n}/{total}",
      'marks': "Marques de siège gardées : {banked} sur {earned}",
      'glass': "Verre démoniaque : +{n}"
    },
    'milestone': {
      'normal1': "Palier atteint : la Bannière du Bastion.",
      'normal5': "Palier atteint : la Cuirasse du Gardien des remparts.",
      'hard1': "Palier atteint : Instinct du vétéran, un cinquième emplacement passif.",
      'hard5': "Palier atteint : Brise-porte.",
      'nightmare1': "Palier atteint : la Couronne du Dernier Bastion.",
      'hardFlawless': "Palier atteint : la clé d'une épreuve de classe cachée."
    }
  },
  // ─── The Breaking (the afterplay's story) ───
  'breaking': {
    'title': "La Brisure",
    'toast': {
      brk6: "Le Maître-forgeron a retrouvé sa forge. La forge infernale est ouverte.",
      brk7: "Le Sphinx est mort. La Lentille de l'Oracle montre où guettent les grandes bêtes.",
      brk8: "Le Léviathan est mort. Son écaille te laisse marcher sur les hauts-fonds.",
      brk9: "L'Hydre est morte. Sa clé de feu est à toi.",
      brk10: "Le Dragon Ancestral est mort. La faille est ouverte.",
      sealed: "La faille est scellée. Tu es le Scelleur de la Faille.",
      ajar: "La faille reste entrouverte. Les démons éprouveront les murs et le colisée.",
      'brk2': "Gué-du-Bastion t'accueille. Ses gens comptent sur toi maintenant.",
      'rescued': "Survivants secourus ! Ils sont en sécurité à Gué-du-Bastion.",
      'brk3': "La route est dégagée. Les gens de Sunford sont saufs.",
      'brk4': "L'herboriste rejoint le fort.",
      'brk5': "La horde des centaures est brisée. Le fort se prépare à un siège.",
    },
  },
  // ─── The intro (#130): its skip, and its narrator's name ───
  chapter: {
    prologue: "Prologue",
    n: "Chapitre {n}"
  },
  intro: {
    narrator: 'Le Chroniqueur',
    skip: 'Passer',
    later: 'Quelques heures plus tard…',
    holdKey: 'Maintenez {key} pour passer',
    holdTouch: 'Maintenez pour passer',
    replay: 'Revoir l’intro'
  },
  arena: {
    allWon: 'Tous les prix mythiques sont à toi.',
    needLevel: 'Le prix demande le niveau {n} : {item}',
    call: 'L’histoire est racontée. Prouve maintenant la valeur de ton build : grimpe aussi loin que possible et gagne les prix mythiques que personne d’autre ne peut t’offrir.',
    prize: '{item} est à toi !',
    milestone: 'Vague {n} !',
    next: 'Prochain prix à la vague {at} : {item}',
    champion: 'Vague du champion',
    kind_boss: 'Vague de boss',
    kind_pillars: 'Piliers qui tombent',
    kind_siege: 'Siège',
    kind_chariots: 'Chars de guerre',
    kind_gladiators: 'Protège les gladiateurs',
    wave: 'Vague {n}'
  },
  sellOre: {
    talk: 'Bon minerai, juste prix. Combien m\'en cèdes-tu ?',
    lead: 'Choisis combien de pépites de chaque minerai vendre. Rien n\'est vendu avant d\'appuyer sur Vendre.',
    have: 'Tu en as {n}',
    each: '{n} or pièce',
    none: 'Aucun',
    all: 'Tout',
    less: '{ore} : un de moins',
    more: '{ore} : un de plus',
    total: 'Tu reçois : {n} or',
    sell: 'Vendre',
    selectAll: 'Tout sélectionner',
    empty: 'Tu n\'as plus de minerai à vendre.'
  },
  smith: {
    why: {
      max: 'Tu possèdes les deux, améliorés au maximum.',
      gold: 'Pas assez d’or.',
      ore: 'Pas assez de minerai.',
      metal: 'Extrais d’abord ce minerai.',
      learn: 'Un forgeron doit d’abord t’apprendre.'
    },
    stamp: 'Forgé',
    take: 'Prendre',
    worked: '{item} amélioré jusqu’à +{n}',
    made: '{item} +{n}',
    grade: {
      perfect: 'Parfait !',
      great: 'Excellent travail !',
      good: 'Bon travail',
      poor: 'Travail grossier'
    },
    hint: 'Touche « Frappe », ou appuie sur Espace, quand la lueur est dans la zone chaude.',
    strikes: 'Coup {n} sur {max}',
    strike: 'Frappe !',
    forge: 'Forger',
    gold: '{n} or',
    nuggets: '{ore} : {have} sur {n}',
    master: 'Un coup magistral en fait : {item}.',
    locked: 'Extrais d’abord : {ore}, pour apprendre ses pièces.',
    lead: 'Chaque métal que tu extrais te révèle ses pièces. Frappe la lueur là où elle est la plus chaude : trois coups décident de la pièce.',
    talk: 'Le fer chaud n’attend personne.'
  },
  gameName: 'Battlecross',
  cancel: 'Annuler',
  close: 'Fermer',
  ok: 'Ok',
  continue: 'Continuer',
  onlyAvailableOn: 'Ce jeu est uniquement disponible sur',
  ui: {
    next: 'Suivant',
    replay: 'Rejouer',
    back: 'Retour',
    play: 'Jouer',
    pause: 'Pause',
    menu: 'Menu',
    home: 'Accueil',
    info: 'Infos',
    help: 'Commandes',
    ok: 'Compris',
    continue: 'Continuer'
  },
  hud: {
    equipHint: "Équipe ton nouvel équipement : ton sac s'ouvre ici !",
    equipHintLater: "Ton nouvel équipement se porte dès le niveau {level} : ton sac s'ouvre ici !",
    camps: { hollows: "Camps gobelins", any: "Camps ennemis" },
    bagKey: "ou appuie sur {key}",
    level: 'Niv. {n}',
    health: 'Santé {n} sur {max}',
    mana: 'Mana {n} sur {max}',
    heat: 'Chaleur',
    xp: 'XP',
    gold: '{n} pièces d’or',
    potion: 'Potion de soin (reste : {n})',
    manaPotion: 'Potion de mana (reste : {n})',
    potionStop: 'Bois une potion de soin pour continuer',
    rollStop: 'Esquive hors de la zone de danger !', noFoes: 'Aucun ennemi à proximité !',
    rollStopKey: 'Espace',
    bagHintFirst: "Ouvre ton sac et ton équipement depuis ton portrait !",
    bagHint: 'Ouvre ton sac et ton équipement depuis ton portrait, comme en ville !',
    bashStop: "Interromps l'attaque avec {skill} !",
    'kingPrep': "Le Roi gobelin est proche ! Dépense tes points de caractéristiques et équipe ton meilleur équipement.",
    'tapContinue': "Touche pour continuer",
    'clickContinue': "Clique pour continuer",
    minimap: 'Plan de la ville : maîtres, marchands, forgerons et guérisseurs',
    minimapOpen: 'Ouvrir la carte complète de la ville',
    groups: '{n} groupes d’ennemis vaincus sur {total}',
    wave: 'Vague {n} / {total}',
    roll: 'Roulade',
    elixir: '{name} (reste : {n})',
    elixirNext: 'Élixir suivant'
  },
  // ─── The fullscreen town map (#244) ───
  townmap: {
    title: 'Carte de la ville',
    close: 'Fermer la carte',
    hint: 'Touchez une icône pour voir qui c’est et ce qu’il fait.',
    you: 'Vous êtes ici',
    out: 'Sortie de la ville',
    walk: 'M’y conduire',
    role: { quest: 'Donneur de quêtes', shop: 'Marchand', smith: 'Forgeron', trainer: 'Maître de classe', healer: 'Guérisseur', alchemist: 'Alchimiste', gambler: 'Joueur' },
    about: {
      teaches: 'Enseigne la classe {class}.',
      teachesMany: 'Enseigne plusieurs classes une fois leurs épreuves réussies.',
      sells: 'Vend : {slots}.',
      plays: 'Joue à : {game}.',
      quest: 'A une tâche pour vous. Parlez-lui pour l’accepter.',
      healer: 'Rend votre santé.',
      alchemist: 'Prépare potions et élixirs.'
    }
  },
  menu: {
    map: 'Carte du monde',
    character: 'Héros',
    skills: 'Compétences',
    inventory: 'Sac',
    journal: 'Journal'
  },
  combat: { guardBreak: "Garde brisée !", bruteTip: "Son bouclier arrête les coups de face. Continue de frapper pour le briser, frappe dans son dos ou étourdis-le !",
    dodge: 'Esquive',
    block: 'Bloqué',
    immune: 'Insensible'
  },
  level: {
    exitTitle: "Quitter la zone ?",
    exitLead: "La lumière t’emmène loin d’ici.",
    exitCage: "Les maîtres sont encore enfermés dans la cage. Partir quand même ?",
    exitLesson: "Ta leçon gratuite t’attend encore. Partir quand même ?",
    'dealCard': "Le chariot du Syndicat s'éloigne avec la cage.",
    mentorLead: "{name} t'enseigne {skill}",
    mentorTake: "Je le prends",
    mentorTakeSkill: "Prendre {skill}",
    stay: "Rester",
    mine: 'Miner',
    open: 'Ouvrir',
    guarded: 'Gardé',
    locked: 'Verrouillé',
    potion: '+1 potion',
    manaPotion: '+1 potion de mana',
    leave: 'Partir',
    leaveTeachers: 'Accompagner les maîtres',
    leaveTown: 'Vers la ville',
    bookLead: 'Un livre de compétences de l’école {school} ! Il enseigne {skill}.',
    bookLearn: 'Apprendre {skill}',
    bookDecline: 'Pas besoin',
    chestsLeft: 'Encore {n} coffres fermés ici'
  },
  status: {
    stun: 'Étourdi',
    knockup: 'En l’air',
    knockdown: 'Renversé',
    stasis: 'Stase',
    petrify: 'Pétrifié',
    frozen: 'Gelé',
    fear: 'Apeuré',
    slow: 'Ralenti',
    confuse: 'Confus',
    taunt: 'Provoqué',
    armorShred: 'Armure brisée',
    weaken: 'Affaibli',
    vulnerable: 'Vulnérable',
    burn: 'En feu',
    poison: 'Empoisonné',
    bleed: 'Saigne',
    delayed: 'Dégâts retardés',
    haste: 'Hâte',
    attackSpeed: 'Attaques rapides',
    damageUp: 'Renforcé',
    defenseUp: 'Fortifié',
    regen: 'Régénération',
    lifestealUp: 'Vol de vie',
    invulnerable: 'Invulnérable',
    unkillable: 'Increvable',
    stealth: 'Caché',
    reflect: 'Renvoi',
    envenom: 'Lame venimeuse',
    exosuit: 'Exo-combinaison',
    focus: 'Concentré',
    accelerate: 'Accélération',
    overheat: 'En surchauffe',
    enrage: 'Enragé',
    ambush: 'Embuscade',
    elixirMight: 'Élixir de puissance',
    elixirIron: 'Peau de fer',
    elixirSwift: 'Célérité',
    elixirMind: 'Esprit clair',
    elixirVigor: 'Vigueur',
    elixirShadow: 'Lame assoiffée',
    chi: 'Chi'
  },
  toast: {
    'belt': "Ceinture de potions remplie : {n}",
    'rout': "Les autres prennent la fuite !",
    bossJoins: "{boss} entre dans la mêlée !",
    bossPhase: "{boss} devient plus féroce ! Phase {n}",
    cageLocked: 'Fermée à clé. La clé doit se trouver quelque part ici.',
    cageKey: 'Une clé ! Elle doit ouvrir la cage.',
    gateKey: 'Une clé d’argent ! Elle doit ouvrir la porte.',
    kingKey: "La clé d’or du Roi gobelin ! Elle ouvre la cage de ses prisonniers.",
    bladeUp: "{item} : +{n} dégâts !",
    hatUp: "{item} : +{n} mana !",
    virtualDex: "Tes {n} points non dépensés combattent comme Dextérité jusqu'à la chute du Roi. Dépense-les quand tu veux.",
    kingCageLocked: "Verrouillé. C’est le Roi gobelin qui porte la clé.",
    ore: 'Extrait : {n} × {ore}',
    mineBusy: 'Pas avec des ennemis dans les parages !',
    pressureUp: 'Vos ennemis deviennent plus féroces {skulls}',
    pressureDown: 'Vos ennemis relâchent la pression {skulls}',
    item: 'Trouvé : {item}',
    oreFound: 'Trouvé : {n} × {ore}',
    levelUp: 'Niveau {level} ! +3 points d’attribut',
    boss: '{boss} apparaît',
    wave: 'Vague {n}',
    herb: 'Cueilli : {plant}',
    piece: 'Un morceau de la carte au trésor !'
  },
  coach: {
    move: {
      touch: 'Touche le sol pour t’y rendre, ou utilise le stick.',
      mouse: 'Clique sur le sol pour t’y rendre, ou dirige-toi avec les touches de déplacement.'
    },
    target: {
      touch: 'Touche un ennemi, ou glisse de ton héros jusqu’à lui, pour l’attaquer.',
      touch__f: 'Touche un ennemi, ou glisse de ton héroïne jusqu’à lui, pour l’attaquer.',
      mouse: 'Clique sur un ennemi pour l’attaquer.'
    },
    skill: {
      touch: 'Touche une compétence pour l’utiliser sur ta cible.',
      mouse: 'Appuie sur la touche d’une compétence pour l’utiliser sur ta cible.'
    },
    aim: {
      touch: 'Glisse une compétence sur le terrain pour viser, puis relâche pour la lancer.',
      mouse: 'Glisse une compétence sur le terrain pour viser, puis relâche pour la lancer.'
    },
    potion: {
      touch: 'Touche la potion pour te soigner.',
      mouse: 'Appuie sur la touche de potion pour te soigner.'
    },
    mana: {
      touch: 'Touche la fiole bleue pour recharger ton mana.',
      mouse: 'Appuie sur la touche de potion de mana pour recharger ton mana.'
    },
    chest: {
      touch: 'Touche un coffre pour l’ouvrir.',
      mouse: 'Clique sur un coffre pour l’ouvrir.'
    },
    talk: {
      touch: 'Suis la piste jusqu’au maître et touche-le pour lui parler.',
      mouse: 'Suis la piste jusqu’au maître et clique sur lui pour lui parler.'
    },
    teach: {
      touch: 'Touche « Tu veux bien m’apprendre ? » pour voir ce que ce maître enseigne.',
      mouse: 'Clique sur « Tu veux bien m’apprendre ? » pour voir ce que ce maître enseigne.'
    },
    learn: {
      touch: 'Touche une compétence, puis touche Apprendre.',
      mouse: 'Clique sur une compétence, puis sur Apprendre.'
    },
    slot: {
      touch: 'Touche ta nouvelle compétence, puis un emplacement pour l’emmener au combat.',
      mouse: 'Glisse ta nouvelle compétence sur un emplacement pour l’emmener au combat.'
    },
    equip: {
      touch: 'Touche le nouvel objet, compare les chiffres verts et rouges, puis touche son emplacement pour l’équiper.',
      mouse: 'Glisse le nouvel objet sur son emplacement pour l’équiper. Les chiffres verts montent, les rouges baissent.'
    },
    attr: {
      touch: 'Touche un plus pour dépenser un point d’attribut.',
      mouse: 'Clique sur un plus pour dépenser un point d’attribut.'
    },
    travel: {
      touch: 'Touche le prochain lieu sur la carte, puis le bouton pour t’y rendre.',
      mouse: 'Clique sur le prochain lieu sur la carte, puis sur le bouton pour t’y rendre.'
    },
    buy: {
      touch: 'Touche un objet pour voir son prix, puis touche Acheter.',
      mouse: 'Clique sur un objet pour voir son prix, puis sur Acheter.'
    },
    exit: {
      touch: 'Touche le bouton carte pour quitter la ville et partir à l’aventure.',
      mouse: 'Clique sur le bouton carte pour quitter la ville et partir à l’aventure.'
    },
    roll: {
      touch: 'Touche le bouton de roulade pour esquiver le danger. Rien ne peut te blesser pendant la roulade.',
      mouse: 'Appuie sur la touche de roulade pour esquiver le danger. Rien ne peut te blesser pendant la roulade.'
    }
  },
  camp: {
    sealed: '{n} autres se débloquent après le roi démon',
    met: 'Écoles rencontrées : {n}/{total}',
    pick: {
      'buyTitle': "Apprends une nouvelle compétence",
      'buyLead': "Chaque maître se bat à sa manière. Ton butin suffit pour apprendre les trois.",
      title: "Choisis une leçon gratuite",
      lead: 'Elle est gratuite. Chacun de ces maîtres a son style, et tu pourras apprendre de tous plus tard.',
      learn: 'L’apprendre gratuitement',
      go: 'Aller voir {name}',
      style: {
        aegis: 'Tenir bon et riposter',
        pyro: 'Tout brûler à portée',
        beastcaller: 'Combattre aux côtés de tes bêtes',
        ironmonk: 'Frapper à mains nues'
      },
      'grows': "Devient",
      'becomes': { 'aegis': "Avec le temps : un mur de lumière sacrée qui riposte.", 'pyro': "Avec le temps : une tempête de feu qui brûle des foules entières.", 'beastcaller': "Avec le temps : une meute de loups, un faucon et un ours.", 'ironmonk': "Avec le temps : des poings qui frappent cent fois." }
    }
  },
  celebrate: {
    'ransom': "Le trésor du roi est à toi !", kept: "Les raids sont finis !",
    title: 'Les Cavernes sont libres !'
  },
  rebels: {
    toast: {
      guarded: 'Bats d\'abord les contremaîtres !',
      freed: 'Les mineurs sont libres !'
    }
  },
  wanted: { title: "Recherché" },
  tricks: { pot: "La marmite du cuisinier soigne la bande. Fais d’abord taire le cuisinier !", lever: "Un levier ! Tire-le pour faire rouler les rochers sur la bande.", gallery: "Frondeurs sur l’échafaudage, hors de portée ! Coupe la corde du poteau pour les faire tomber." },
  under: {
    'here': "Il est là !", place: "La Crypte", hop: "Sauter", hopStop: "Un tonneau devant ! Saute par-dessus !", jump: "Sauter", dynamite: "De la dynamite sur les rails ! Saute !", goal: { corridor: "Suis le tunnel et allume les braseros.", ride: "Monte dans le wagon de tête et appuie sur Monter !", cart: "Accroche-toi ! Penche-toi à gauche ou à droite pour choisir la voie à la prochaine aiguille, et saute par-dessus tonneaux et trous.", stash: "Ouvre les coffres des contrebandiers.", rails: "Suis les rails plus loin.", stashDone: "La planque est à toi. Suis le tunnel plus loin.", thieves: "Des voleurs ! Ils veulent reprendre leur cache. Repousse-les !", warden: "La taupe-foreuse ! Esquive ses forets, évite la cage de pierre et frappe quand elle remonte.", done: "La sortie est ouverte." }, ride: "Monter", toast: { drop: "Le sol de la cage cède : une seconde trappe !", purse: "La bourse des contrebandiers : +{gold} or", out: "Le tunnel débouche sous la forge de Sunford." } },
  tusker: { hint: "Attire la charge de Tusker dans un pilier pourri !", crash: "Le plafond s’effondre sur le Roi !", throne: "Le trône du Roi gobelin : un siège de chariot volé sur un tas d’or volé, couronné du crâne de la grand-mère de Tusker.", throneRuin: "Des échardes et des pièces : tout ce qui reste du trône du Roi gobelin." },
  chase: {
    title: "Bandits sur la route !", goal: "Repousse les bandits !",
    later: "…plus tard",
    mule: "Mule",
    foes: "{n} bandits sur {total} à terre",
    hint: { tap: "Clique sur un bandit pour tirer !", tapTouch: "Touche un bandit pour tirer !", next: "Clique sur le bandit suivant !", nextTouch: "Touche le bandit suivant !", ground: "La mule est à terre ! Repousse-les !" },
    toast: { reward: "Les remerciements du marchand : {gold} or", mule: "Les bandits ont abattu la mule !" }
  },
  assault: {
    title: 'Siège de la porte des Cavernes',
    skipCut: 'Passer la scène',
    skip: 'Passer le siège',
    goal: 'Brise la porte : abats les deux tours', ready: 'Prêt à vaincre le Roi gobelin ?',
    sally: "Tenez la ligne ! Gardes restants : {n}",
    breach: 'La porte est ouverte !',
    towers: '{n} tour(s) sur {total} abattue(s)',
    hint: {
      levers: 'Tire le levier d\'une catapulte, ou glisse-toi sous le bélier et pousse.',
      idle: 'Approche-toi d\'un levier de catapulte lumineux, ou place-toi sous le bélier pour le pousser.',
      push: 'Continue ! Appuie sur n’importe quelle touche de déplacement, dans n’importe quelle direction, pour pousser le bélier plus vite.',
      pushTouch: 'Continue ! Agite le stick dans n’importe quelle direction pour pousser le bélier plus vite.'
    },
    toast: {
      tower: 'Une tour s\'effondre !',
      breach: 'La palissade est tombée. Dans les Cavernes !',
      sally: "La porte s’ouvre : les gardes chargent !",
      held: "La ligne tient ! Les gardes sont vaincus.",
      purse: "Le coffre des gardes : +{gold} or"
    }
  },
  hoard: { under: "Le trésor des contrebandiers",
    title: 'Le trésor du roi',
    lead: 'Choisis une pièce d\'équipement à garder.',
    best: 'Le meilleur choix',
    pick: 'Choisis une pièce',
    take: 'Prendre {item}',
    open: 'Emplacement vide',
    over: 'Meilleur que {item}'
  },
  'kingCall': {
    'lead': "Ses pillards attaquent sans cesse la ville. L’affronteras-tu ?",
    'gift': "Cadeaux de {who} si tu pars maintenant :",
    'stay': "Rester en ville", 'woods': "Tu pars maintenant pour les Bois Murmurants ?"
  },
  arenaUnlock: {
    'onTitle': "La route est ouverte !",
    'onBody': "Ton histoire continue sur la route.",
    title: "Deux routes s'ouvrent !",
    body: "Suis l'histoire dans la forêt, ou mets ton talent à l'épreuve contre des hordes de monstres dans l'arène.",
    go: 'Vers le Colisée',
    woods: 'Dans les Bois Murmurants', why: 'Mara va sûrement m’envoyer dans les Bois Murmurants ensuite.', mara: 'Retourner voir Mara à Sunford'
  },

  goal: {
    'chest': "Ouvre le coffre",
    'thief': "Attrape le voleur !",
    'smith': "Va voir {who} pour un meilleur équipement",
    'king': "Vaincs le Roi gobelin",
    camp: { hollows: "Bats le prochain camp gobelin", any: "Bats le prochain camp ennemi" },
    dummy: 'Renverse le mannequin d’entraînement',
    clear: 'Nettoie {place}',
    boss: 'Bats {foe}',
    find: 'Trouve les prisonniers',
    accompany: "Accompagne les maîtres en ville.",
    choice: 'Va voir Mara à Sunford ou bats le Roi gobelin dans les Cavernes gobelines.',
    rescue: 'Délivre les prisonniers',
    exit: "Quitte la zone",
    wave: 'Survis aux vagues',
    trainer: 'Parle à un maître',
    learn: 'Apprends une compétence',
    points: 'Dépense tes points',
    leave: 'Pars pour {place}',
    travel: 'Va à {place}',
    decide: 'Fais ton choix',
    explore: 'Explore le royaume',
    mara: '{who} connaît la route à suivre',
    fight: 'Gagne le combat',
    show: 'Montre-moi le chemin : {goal}',
    escort: 'Protège la caravane'
  },
  node: {
    'bastion': {
      'name': "Gué-du-Bastion",
      'desc': "Un vieux fort frontalier, les derniers murs encore debout. Les survivants s'y rassemblent.",
    },
    sunford: {
      name: 'Sunford',
      desc: 'Un bourg paysan au bord des plaines. Ton foyer, un forgeron et deux maîtres.'
    },
    plains: {
      name: 'Plaines de Sunford',
      desc: 'Gobelins, loups et bandits harcèlent les caravanes sur la grand-route.'
    },
    hollows: {
      name: 'Cavernes gobelines',
      desc: 'Les grottes sous les collines. Le Roi gobelin tient sa cour tout au fond.'
    },
    arena: {
      name: 'Le Colisée',
      desc: 'Vague après vague, chacune plus dure que la précédente. Jusqu’où peux-tu monter ? Un nouveau classement chaque lundi.'
    },
    woods: {
      name: 'Bois Murmurants',
      desc: 'De vieux arbres qui marchent, et des araignées qui tissent entre eux.'
    },
    outskirts: {
      name: 'Abords d’Oakhaven',
      desc: 'Les fermes en flammes devant Oakhaven. L’armée d’un seigneur de guerre est aux portes.'
    },
    oakhaven: {
      name: 'Oakhaven',
      desc: 'Une ville marchande fortifiée. Ce qu’elle deviendra dépend de toi.'
    },
    crags: {
      name: 'Rocs de Cendre',
      desc: 'Roche noire et feu à ciel ouvert. Des cultistes nourrissent les flammes.'
    },
    mines: {
      name: 'Mines d’Ironhold',
      desc: 'Les nains ont creusé trop profond et réveillé quelque chose qui luit.'
    },
    ironhold: {
      name: 'Ironhold',
      desc: 'La ville-forge de la montagne. On y martèle le meilleur acier du royaume.'
    },
    tundra: {
      name: 'Toundra Mordante',
      desc: 'Un désert blanc où marchent les géants et où les morts ne restent pas couchés.'
    },
    temple: {
      name: 'Temple Englouti',
      desc: 'Les salles noyées des nagas, et un oracle qui voit toutes les fins.'
    },
    citadel: {
      name: 'Citadelle du Vide',
      desc: 'Une forteresse qui n’était pas là l’an dernier. Ses murs bourdonnent.'
    },
    peak: {
      name: 'Pic du Dragon',
      desc: 'Des wyvernes tournent autour du sommet. Quelque chose de bien plus grand y dort.'
    },
    fortress: {
      name: 'Forteresse de l’Effroi',
      desc: 'Le siège de l’Archidémon, et le trône que toutes les factions convoitent.'
    },
    rift: {
      name: 'La Faille du Vide',
      desc: 'La plaie par où sont venus les démons. Le Seigneur du Vide attend de l’autre côté.'
    },
    silverbridge: {
      name: 'Silverbridge',
      desc: 'La grande ville fluviale sur le vieux pont de pierre. Un maître de chaque classe y enseigne.'
    }
  },
  map: {
    title: 'Le Royaume',
    town: 'Ville',
    levels: 'Niv. {min}–{max}',
    arenaBest: 'Record : vague {n}',
    travel: 'Voyager',
    again: 'Y retourner',
    enter: 'Entrer',
    fight: 'Combattre',
    back: 'Retour en ville',
    locked: 'Nettoie une zone voisine pour ouvrir la route.',
    lockedArena: 'Ses portes s’ouvriront une fois le sort du Roi gobelin réglé.',
    lockedRift: 'Elle s’ouvrira quand le sort du trône de la Forteresse de l’Effroi sera décidé.',
    invaded: 'Envahie',
    invadedDesc: 'Des démons tiennent cette terre. Leurs pylônes font frapper plus fort les ennemis proches, les cicatrices de faille brûlent et ralentissent, et chaque ennemi vaincu ici rapporte davantage.',
    lockedInvaded: 'Les démons la tiennent fermement. Reprenez d\'abord {zone}.',
    danger: {
      '1': 'Un peu au-dessus de ton niveau.',
      '2': 'Dangereux à ton niveau.',
      '3': 'Bien au-dessus de ton niveau.'
    },
    questOpen: '{quest} : une décision t’attend ici.',
    questDone: '{quest} : {choice}',
    trainer: 'Maître caché : {cls}',
    new: 'Nouveau',
    trueTest: 'La vraie épreuve',
    skip: 'Touche pour passer',
    compass: {
      n: 'N',
      e: 'E',
      s: 'S',
      w: 'O'
    },
    region: {
      vale: 'Val de Prairie-Soleil',
      hills: 'Les Collines gobelines',
      peaks: 'Les Pics de Fer',
      ash: 'Les Terres de Cendre',
      frost: 'La Marche du Givre',
      fields: 'Les Champs d’Or',
      mere: 'Le Marais des Nagas',
      reach: 'Les Confins du Vide',
      dread: 'Les Terres de l’Effroi',
      sea: 'La Mer de Saphir',
      bay: 'Baie des Marchands'
    },
    walkTouch: 'Touche la carte pour y aller, ou dirige avec le joystick',
    walkMouse: 'Clique sur la carte pour y aller, ou dirige avec {keys}'
  },
  encounter: {
    kicker: 'Sur la route',
    title: {
      fight: 'Embuscade !',
      elite: 'Un champion barre la route !',
      chest: 'Un coffre dans l’herbe !',
      merchant: 'Un marchand ambulant'
    },
    result: 'Sur la route près de {place}',
    gold: '+{n} pièces d’or',
    xp: '+{n} XP'
  },
  travel: {
    to: 'En route vers',
    loading: 'Chargement'
  },
  attr: {
    str: {
      name: 'Force',
      short: 'FOR',
      desc: 'Puissance au corps à corps, chances de blocage, armures lourdes.'
    },
    dex: {
      name: 'Dextérité',
      short: 'DEX',
      desc: 'Coups critiques, vitesse d’attaque et de déplacement.'
    },
    int: {
      name: 'Intelligence',
      short: 'INT',
      desc: 'Puissance des sorts, mana, résistance élémentaire.'
    },
    end: {
      name: 'Endurance',
      short: 'END',
      desc: 'Santé, régénération, armure, résistance à l’étourdissement.'
    },
    skl: {
      name: 'Technique',
      short: 'TEC',
      desc: 'Dégâts critiques, temps de recharge, armes à distance.'
    },
    cha: {
      name: 'Charisme',
      short: 'CHA',
      desc: 'Sbires, prix en boutique, récompenses, options de dialogue.'
    }
  },
  stat: {
    damage: 'Dégâts',
    health: 'Santé',
    mana: 'Mana',
    armor: 'Armure',
    resist: 'Résistance',
    crit: 'Chances de critique',
    critDamage: 'Dégâts critiques',
    attackSpeed: 'Vitesse d’attaque',
    moveSpeed: 'Vitesse de dépl.',
    cdr: 'Réduc. de recharge',
    block: 'Blocage',
    dodge: 'Esquive',
    hpRegen: 'Santé / s'
  },
  statinfo: {
    h: { does: 'Ce que ça fait', fights: 'En combat', source: 'D\'où ça vient', synergy: 'Synergies' },
    cap: 'Au-delà de 300 dans un attribut, chaque point de plus compte pour moitié.',
    src: { points: 'Points d\'attribut', level: 'Niveaux', gear: 'Équipement', passive: 'Compétences passives', forge: 'Forge', blessing: 'Bénédiction de faction', elixir: 'Élixirs', weapon: 'Choix de l\'arme' },
    str: { does: 'La puissance de ton bras. Épées, haches, marteaux et poings nus frappent pour 6 + 1,6 × FOR, et les compétences FOR progressent de même.', fights: 'Chaque point donne {block}% de chances de blocage (un coup bloqué ne fait que 40%) et {plate}% de ton armure de plates en armure supplémentaire.', synergy: 'Idéal avec armure de plates, boucliers et END pour un tank. Une seule réserve de points alimente tes attaques de base comme tes compétences FOR.' },
    dex: { does: 'Vitesse et précision. Augmente les chances de critique, la vitesse d\'attaque et de déplacement ; les dagues évoluent avec DEX.', fights: 'Par point : +{crit}% de chances de critique, +{as}% de vitesse d\'attaque, +{ms}% de vitesse de déplacement. Une dague ou un pistolet avec la main libre ajoute un coup de suivi valant 10% + {dual}% par point d\'un coup.', synergy: 'Les critiques ont besoin de TEC pour leurs dégâts. Plus de coups, c\'est plus de jets de critique et de vol de vie, et la vitesse te place derrière l\'ennemi, où les coups font 25% de plus.' },
    int: { does: 'La magie. Les bâtons et baguettes évoluent avec INT, tout comme les compétences INT.', fights: 'Par point : +{mana} de mana max., +{manaRegen} de mana par seconde et +{res}% de résistance aux dégâts élémentaires et magiques (max. {capRes}%).', synergy: 'Le mana alimente chaque compétence active : associe-le à TEC pour réduire les délais. La résistance couvre ce que l\'armure ne peut pas ; ajoute END pour une défense complète.' },
    end: { does: 'Ce que tu encaisses. C\'est la plus grande source de ta vie.', fights: 'Par point : +{hp} de vie max., +{hpRegen} de vie par seconde, +{armor} d\'armure et des étourdissements et gels {stun}% plus courts (max. {capStun}%).', synergy: 'L\'armure n\'arrête que les coups physiques : ajoute INT contre la magie. Les bonus de vie en pourcentage de l\'équipement multiplient ce que donne END.' },
    skl: { does: 'Le savoir-faire et la finesse. Augmente les dégâts critiques et la réduction des délais ; les armes à feu et canons évoluent avec TEC.', fights: 'Par point : +{cd}% de dégâts critiques (max. {capCritDmg}%) et {cdr}% de réduction des délais (max. {capCdr}%).', synergy: 'Les dégâts critiques ont besoin des chances de critique de DEX. Des délais plus courts brûlent le mana plus vite : associe INT ou un équipement de mana.' },
    cha: { does: 'L\'influence au-delà du bras armé. Les serviteurs frappent plus fort, les boutiques vendent moins cher et les quêtes paient mieux.', fights: 'Par point : +{minion}% de dégâts des serviteurs, {disc}% de remise en boutique (max. {capDisc}%), +{reward}% de récompense de quête, et plus de choix de dialogue.', synergy: 'Les builds d\'invocateur et de familier tirent leurs dégâts de CHA. L\'or économisé en boutique paie la forge et les compétences.' },
    damage: { does: 'Une attaque de base avant critiques et armure : 6 + 1,6 × l\'attribut de ton arme, modulé par ton niveau et ton équipement.', fights: 'Les compétences appliquent leur propre pourcentage à cette même puissance. L\'armure ou la résistance la réduit ensuite ; critiques et coups dans le dos (+25%) l\'augmentent.', synergy: 'Accorde arme et attribut : FOR pour épées, haches et marteaux, DEX pour dagues, INT pour bâtons et baguettes, TEC pour armes à feu et canons.' },
    health: { does: 'Ce que tu encaisses avant de tomber : {hpBase} + {hpLevel} par niveau + {hp} par point d\'END, plus l\'équipement.', fights: 'L\'armure et la résistance réduisent chaque coup ; la vie décide du nombre de coups que tu survis. À 0, tu tombes.', synergy: 'La régénération et le vol de vie valent plus sur une grande réserve, et l\'armure fait durer chaque point de vie plus longtemps.' },
    mana: { does: 'Paie les compétences actives : 30 + {manaLevel} par niveau + {mana} par point d\'INT, plus l\'équipement.', fights: 'Sans mana, seules les attaques de base fonctionnent. Il se remplit tout seul, plus vite avec le niveau et INT.', synergy: 'La réduction des délais te le fait dépenser plus vite ; les remises de mana et la régénération d\'INT suivent le rythme.' },
    armor: { does: 'Réduit les dégâts physiques de armure ÷ (armure + 60 + 12 × niveau de l\'attaquant).', fights: 'Les ennemis de niveau supérieur percent l\'armure plus facilement. Elle ne réduit jamais les dégâts magiques ou élémentaires, et les effets de brisure d\'armure la diminuent.', synergy: 'FOR rend les plates plus précieuses, END ajoute de l\'armure fixe, et les bonus d\'armure en pourcentage multiplient le total.' },
    resist: { does: 'Réduit les dégâts non physiques (feu, givre, sacré, magie) de ce pourcentage.', fights: 'Les sorts et explosions élémentaires ignorent l\'armure ; seules la résistance et la réduction de dégâts les atténuent. Elle n\'aide jamais contre les coups d\'arme.', synergy: 'Associe-la à l\'armure pour une couverture complète. Seule INT l\'augmente : {res}% par point (max. {capRes}%).' },
    crit: { does: 'La chance qu\'une attaque ou compétence soit critique et inflige tes dégâts critiques : 5% + {crit}% par point de DEX (max. {capCrit}%).', fights: 'Les dégâts sur la durée ne peuvent pas être critiques. Un coup porté depuis une bombe fumigène est toujours critique.', synergy: 'Vaut le plus avec de gros dégâts critiques (TEC) et des attaques rapides (DEX) ; certains équipements ajoutent des chances de critique aux sorts seulement.' },
    critDamage: { does: 'Ce qu\'un critique inflige : 150% + {cd}% par point de TEC (max. {capCritDmg}%).', fights: 'Il multiplie le coup entier, avant que l\'armure et la résistance prennent leur part.', synergy: 'Inutile sans chances de critique (DEX) : les deux se multiplient.' },
    attackSpeed: { does: 'La vitesse de tes attaques : 100% + {as}% par point de DEX (max. {capAs}%), en plus du rythme propre à ton arme.', fights: 'Plus de coups, c\'est plus de dégâts, plus de jets de critique et plus d\'effets au toucher comme le vol de vie. Les armes lourdes frappent plus lentement.', synergy: 'Dagues et pistolets en profitent le plus ; les chances de critique multiplient les coups supplémentaires.' },
    moveSpeed: { does: 'Ta vitesse de course : 4,3 × (1 + {ms}% par point de DEX), jusqu\'à ×{capMs}.', fights: 'Esquive les attaques annoncées, harcèle les ennemis de mêlée, atteins le dos d\'un ennemi (+25% de dégâts) et fuis. Ralentissements et étourdissements la réduisent.', synergy: 'Excellent avec les armes à distance et les dagues ; l\'équipement de vitesse et les élixirs s\'ajoutent à DEX.' },
    cdr: { does: 'Raccourcit le délai de chaque compétence de ce pourcentage : {cdr}% par point de TEC (max. {capCdr}%).', fights: 'Plus de lancers par combat et des enchaînements plus rapides. Les compétences ne coûtent pas moins : le mana doit toujours les payer.', synergy: 'Associe-la à INT pour le mana. Les compétences puissantes à long délai en profitent le plus.' },
    block: { does: 'Chance de bloquer un coup d\'arme physique : {block}% par point de FOR plus l\'équipement (max. {capBlock}%).', fights: 'Un blocage réduit ce coup à 40% de dégâts, et l\'armure s\'applique encore après. Compétences, dégâts sur la durée et magie ne se bloquent pas, et on ne bloque pas non plus étourdi.', synergy: 'Boucliers et FOR ; certains équipements renvoient des dégâts quand tu bloques. Cela se cumule avec l\'esquive et l\'armure.' },
    dodge: { does: 'Chance d\'éviter totalement un coup d\'arme. Aucun attribut ne l\'augmente : seulement l\'équipement et les passifs (max. {capDodge}%).', fights: 'Une esquive n\'inflige aucun dégât, et certains équipements donnent de la hâte après. Impossible d\'esquiver étourdi ou gelé.', synergy: 'Elle est tirée avant le blocage : les deux se cumulent ; l\'armure couvre ce qui passe.' },
    hpRegen: { does: 'Vie rendue chaque seconde : {hpRegen} par point d\'END, plus l\'équipement.', fights: 'Un mince filet : il compte dans les longs combats et quand tu es blessé et pas encore soigné.', synergy: 'Potions et vol de vie soignent par à-coups ; la régénération est le socle régulier en dessous.' },
  },
  quickSell: { title: 'Vente rapide', lead: 'Vider le sac pièce par pièce ? Vends plutôt sur-le-champ :', click: 'Clic', shift: 'Vendre la pièce tout de suite, sans étape de plus.', toggle: 'Active-la au-dessus de ton sac, et chaque toucher sur une pièce la vend.', undo: 'Trop vendu ? Rachète-le dans la rangée de rachat jusqu\'à ce que tu quittes la boutique. L\'équipement porté n\'est jamais vendu.', space: 'Appuie sur Espace pour fermer', hint: 'Maj + clic sur une pièce pour la vendre aussitôt' },
  arenaStart: { title: 'Où commences-tu ?', lead: 'Ton record au colisée est la vague {best}. Commencer plus haut, ou depuis le début ?', why: 'La vague suggérée vient de ta meilleure vague, de tes attributs, de tes compétences de haut niveau et de tes passifs.', from: 'Commencer à la vague {n}', fromOne: 'Dès la vague 1' },
  sheet: {
    points: '{n} points à dépenser',
    raise: 'Augmenter : {attr}',
    maxLevel: 'Niveau maximum atteint',
    next: 'Prochain point :'
  },
  heroChoice: {
    clickToStart: 'Cliquez pour commencer',
    tapToStart: 'Touchez pour commencer',
    title: 'Choisis ton héros',
    boy: 'Jouer le garçon',
    girl: 'Jouer la fille',
    switch: 'Ton héros'
  },
  skills: {
    active: 'Compétences actives',
    passive: 'Compétences passives',
    known: 'Apprises',
    none: 'Rien d’appris pour l’instant. Trouve un maître en ville.',
    emptySlot: 'Emplacement vide {n}',
    slotLocked: 'Verrouillé : s’ouvre au niveau {n}',
    equip: 'Assigner',
    remove: 'Retirer',
    unmet: 'Tu ne remplis plus ses conditions.',
    how: 'Touche une compétence, puis un emplacement, ou glisse-la dessus. Fais-la glisser hors d’un emplacement pour la retirer.',
    howSlot: 'Touche maintenant un emplacement pour la placer.',
    classCount: '{cls} : {n} sur {total} apprises',
    filter: { button: 'Filtre', title: 'Résultats du filtre', found: 'Correspondances : {n}', none: 'Aucune compétence ne correspond au filtre.', clear: 'Effacer', type: 'Type', scales: 'Évolue avec' },
    hint: {
      find: 'Trouver le maître',
      met: 'Apprends-la auprès de {name} à {place}.',
      unmet: 'Un maître de {place} l’enseigne.'
    }
  },
  class: {
    // ── The prestige classes (afterplay phase 10) ──
    'demonhunter': { 'name': "Chasseur de démons", 'desc': "Ombre et lumière sacrée, vouées à une seule proie. Marque les démons, et les marqués tombent vite." },
    'dragoon': { 'name': "Dragon", 'desc': "Le vent sous les bottes, un bouclier au bras. Bondit du ciel et embroche des rangs entiers." },
    'hexsmith': { 'name': "Forgemaléfice", 'desc': "L'art de l'éther nourri de sang. Bâtit des tourelles qui vident l'ennemi pour soigner le forgeron." },
    'tidecaller': { 'name': "Mande-marée", 'desc': "Le givre et les éléments, versés dans la mer. Des vagues qui repoussent et trempent l'ennemi." },
    aegis: {
      name: 'Chevalier de l’Égide',
      desc: 'Bouclier et acier sacré. Encaisse les coups pour que personne d’autre n’ait à le faire.'
    },
    shadow: {
      name: 'Lame de l’ombre',
      desc: 'Sort de l’ombre, frappe dans le dos, et disparaît.'
    },
    pyro: {
      name: 'Pyromancien',
      desc: 'Le feu répond à toutes les questions. Brûle-les, puis fais-les exploser.'
    },
    sovereign: {
      name: 'Grand Souverain',
      desc: 'Pourquoi se battre seul ? Invoque des gardes et commande-les.'
    },
    chrono: {
      name: 'Tisse-Temps',
      desc: 'Fige les ennemis dans le temps, accélère les alliés et efface les erreurs.'
    },
    blood: {
      name: 'Alchimiste du sang',
      desc: 'Paie le pouvoir en santé, puis la reprend à l’ennemi.'
    },
    aether: {
      name: 'Éther-Tech',
      desc: 'Pistolets, tourelles et une jauge de chaleur. Purge-la avant qu’elle ne te bloque.'
    },
    geo: {
      name: 'Géomancien',
      desc: 'Dresse des murs et des pics, et brise le sol lui-même.'
    },
    windrunner: {
      name: 'Coureur des vents',
      desc: 'Un arc et le vent dans le dos. Tire, fonce, et ne t’arrête jamais.'
    },
    frostwarden: {
      name: 'Gardien du givre',
      desc: 'Une lame de glace et un cœur froid. Ralentis-les, gèle-les, puis brise-les.'
    },
    lightbringer: {
      name: 'Porte-Lumière',
      desc: 'Une lumière qui soigne les amis et aveugle les ennemis. Tiens-toi dedans et rien ne t’arrête.'
    },
    beastcaller: {
      name: 'Maître des bêtes',
      desc: 'Une meute de loups, un ours et un faucon combattent à tes côtés. Appelle-les, commande-les.'
    },
    elementalist: {
      name: 'Élémentaliste',
      desc: 'Feu, givre, foudre et pierre. Mélange-les, et chacun déclenche le suivant.'
    },
    soulwarden: {
      name: 'Gardien des âmes',
      desc: 'Les ennemis vaincus se relèvent en esprits amis, combattent à tes côtés, puis rentrent se reposer.'
    },
    ironmonk: {
      name: 'Moine de fer',
      desc: 'Mains nues, pieds rapides. Chaque coup accumule du chi ; dépense-le tout en un seul coup puissant.'
    },
    bard: {
      name: 'Barde',
      desc: 'Des chants qui renforcent ton camp, et des airs qui endorment l’autre ou le retournent contre lui-même.'
    }
  },
  skill: {
    // ── The prestige classes (afterplay phase 10) ──
    'timeShear': { 'name': "Cisaille temporelle", 'desc': "Déchire le temps en un point : {dmg} % de dégâts d’Intelligence dans {radius} m et {slow} % de ralentissement pendant {dur} s." },
    'temporalMastery': { 'name': "Maîtrise du temps", 'desc': "{cdr} % de recharge en moins et +{dodge} % d’esquive." },
    'echoVolley': { 'name': "Salve d’écho", 'desc': "Une déflagration temporelle de {dmg} % de dégâts d’Intelligence dans {radius} m ; {delay} s plus tard, un écho la répète à {echo} % de sa puissance." },
    'stasisField': { 'name': "Champ de stase", 'desc': "Fige tout dans {radius} m pendant {stun} s ; les ennemis subissent {vuln} % de dégâts en plus pendant {dur} s." },
    'eternalMoment': { 'name': "Instant éternel", 'desc': "+{crit} % de critique des sorts et {cdr} % de recharge en moins." },
    'timeCollapse': { 'name': "Effondrement temporel", 'desc': "Après {delay} s, le temps se replie sur un point : {dmg} % de dégâts d’Intelligence dans {radius} m et {stun} s d’étourdissement." },
    'bloodTide': { 'name': "Marée de sang", 'desc': "Coûte {hp} % de votre santé. Une vague écarlate : {dmg} % de dégâts d’Endurance dans {radius} m ; vous soignez {heal} % des dégâts infligés." },
    'crimsonVigor': { 'name': "Vigueur écarlate", 'desc': "+{hp} % de santé maximale et +{regen} de santé par seconde." },
    'leechingMist': { 'name': "Brume sangsue", 'desc': "Coûte {hp} % de votre santé. Une brume de sang : {dmg} % de dégâts d’Intelligence dans {radius} m, saignement de {bleed} % sur {dur} s ; vous soignez {heal} % des dégâts infligés." },
    'sanguineAegis': { 'name': "Égide sanguine", 'desc': "Coûte {hp} % de votre santé. Un bouclier de {shield} % de votre santé et {def} % de dégâts subis en moins pendant {dur} s." },
    'bloodPact': { 'name': "Pacte de sang", 'desc': "+{dmg} % de dégâts sous 30 % de santé et {reduce} % de dégâts subis en moins." },
    'exsanguinate': { 'name': "Exsanguination", 'desc': "Coûte {hp} % de votre santé. Draine un ennemi : {dmg} % de dégâts d’Intelligence et saignement de {bleed} % sur {dur} s ; vous soigne de {heal} % de votre santé." },
    'plasmaCannon': { 'name': "Canon à plasma", 'desc': "Un obus de plasma : {dmg} % de dégâts d’Adresse dans {radius} m. Génère {heat} de chaleur." },
    'overclock': { 'name': "Surcadençage", 'desc': "+{dmg} % de dégâts et {cdr} % de recharge en moins." },
    'droneSwarm': { 'name': "Essaim de drones", 'desc': "Des drones vous encerclent : {dmg} % de dégâts d’Adresse dans {radius} m, {hits} fois. Génère {heat} de chaleur." },
    'gravityWell': { 'name': "Puits gravitationnel", 'desc': "Un puits gravitationnel : {dmg} % de dégâts d’Adresse dans {radius} m, {slow} % de ralentissement pendant {dur} s et {stun} s d’étourdissement." },
    'quantumLens': { 'name': "Lentille quantique", 'desc': "+{crit} % de critique et +{critDmg} % de dégâts critiques." },
    'ionStorm': { 'name': "Tempête ionique", 'desc': "Une tempête d’éclairs sur {radius} m : {strikes} frappes de {dmg} % de dégâts d’Adresse, chacune étourdit {stun} s." },
    'aftershock': { 'name': "Réplique sismique", 'desc': "Le sol tremble : {dmg} % de dégâts de Force dans {radius} m et {slow} % de ralentissement pendant {dur} s." },
    'graniteSoul': { 'name': "Âme de granit", 'desc': "+{armor} % d’armure et +{hp} % de santé maximale." },
    'crystalLance': { 'name': "Lance de cristal", 'desc': "Une lance de cristal pour {dmg} % de dégâts de Force ; l’ennemi subit {vuln} % de dégâts en plus pendant {dur} s." },
    'mountainsEmbrace': { 'name': "Étreinte de la montagne", 'desc': "Un bouclier de pierre de {shield} % de votre santé et {def} % de dégâts subis en moins pendant {dur} s." },
    'worldShaper': { 'name': "Façonneur du monde", 'desc': "+{boss} % de dégâts aux boss et {reduce} % de dégâts subis en moins." },
    'cataclysmQuake': { 'name': "Séisme cataclysmique", 'desc': "La terre se brise {hits} fois : {dmg} % de dégâts de Force dans {radius} m chacune ; la première étourdit {stun} s." },
    'zephyrBarrage': { 'name': "Salve du zéphyr", 'desc': "Une pluie de flèches sur un point : {dmg}% de dégâts de compétence dans {radius} m et {slow}% de ralentissement pendant {dur}s." },
    'tailwindSoul': { 'name': "Âme du vent arrière", 'desc': "+{move}% de vitesse de déplacement et +{speed}% de vitesse d’attaque." },
    'cycloneRip': { 'name': "Déchirure du cyclone", 'desc': "Un tourbillon se déchaîne autour de vous : {dmg}% de dégâts de dextérité dans {radius} m, les ennemis sont projetés en l’air pendant {air}s." },
    'galeVeil': { 'name': "Voile de bourrasque", 'desc': "Le vent vous enveloppe : +{haste}% de vitesse de déplacement et {def}% de dégâts subis en moins pendant {dur}s." },
    'stormsEye': { 'name': "Œil de la tempête", 'desc': "+{crit}% de chances de critique et +{boss}% de dégâts contre les boss." },
    'hurricaneRain': { 'name': "Pluie d’ouragan", 'desc': "Un ouragan de flèches sur {radius} m : {strikes} rafales de {dmg}% de dégâts de compétence, chacune projetant les ennemis en l’air pendant {air}s." },
    'glacierSlam': { 'name': "Fracas du glacier", 'desc': "Frappez le sol : {dmg}% de dégâts de givre de force dans {radius} m et {slow}% de ralentissement pendant {dur}s." },
    'permafrostSoul': { 'name': "Âme du pergélisol", 'desc': "+{bonus}% de dégâts contre les ennemis glacés et {reduce}% de dégâts subis en moins." },
    'iceComet': { 'name': "Comète de glace", 'desc': "Une comète de glace s’abat sur un ennemi : {dmg}% de dégâts de givre d’intelligence dans {radius} m et {freeze}s de gel." },
    'frozenBulwark': { 'name': "Rempart gelé", 'desc': "Un bouclier de {shield}% de votre santé et {def}% de dégâts subis en moins pendant {dur}s." },
    'winterbound': { 'name': "Lié à l’hiver", 'desc': "Étourdissements {cut}% plus courts et +{hp}% de santé maximale." },
    'whiteout': { 'name': "Voile blanc", 'desc': "Un blizzard dans {radius} m : {dmg}% de dégâts de givre d’intelligence et {freeze}s de gel." },
    'divineSmite': { 'name': "Châtiment divin", 'desc': "Frappez un ennemi de {dmg}% de dégâts sacrés d’intelligence ; il inflige {weaken}% de dégâts en moins pendant {dur}s." },
    'radiantAura': { 'name': "Aura radieuse", 'desc': "+{heal}% de puissance de soin et {reduce}% de dégâts subis en moins." },
    'cleansingNova': { 'name': "Nova purificatrice", 'desc': "Une vague de lumière : les alliés dans {radius} m récupèrent {heal}% de leur santé ; les ennemis subissent {dmg}% de dégâts sacrés de charisme." },
    'consecration': { 'name': "Consécration", 'desc': "Consacrez le sol pendant {dur}s : chaque seconde {dmg}% de dégâts sacrés d’intelligence dans {radius} m, et vous récupérez {heal}% de votre santé tant que vous y restez." },
    'zealotsFaith': { 'name': "Foi du zélote", 'desc': "+{crit}% de chances de critique des sorts et +{heal}% de puissance de soin." },
    'solarJudgment': { 'name': "Jugement solaire", 'desc': "Après {delay}s, le soleil tombe sur un point : {dmg}% de dégâts sacrés d’intelligence dans {radius} m ; les ennemis infligent {weaken}% de dégâts en moins pendant {dur}s." },
    'rendingPounce': { 'name': "Bond déchirant", 'desc': "Bondissez sur un ennemi : {dmg}% de dégâts de charisme et saignement de {bleed}% sur {dur}s." },
    'primalBond': { 'name': "Lien primal", 'desc': "Vos bêtes ont +{hp}% de santé et +{dmg}% de dégâts." },
    'thunderStampede': { 'name': "Ruée tonitruante", 'desc': "Un troupeau charge en ligne : {dmg}% de dégâts de charisme, les ennemis sont renversés pendant {down}s." },
    'summonPack': { 'name': "Appel de la meute", 'desc': "Appelez {wolves} loups et {bears} ours qui combattent pendant {dur}s." },
    'apexPredator': { 'name': "Prédateur suprême", 'desc': "Vos bêtes attaquent {speed}% plus vite et infligent +{dmg}% de dégâts." },
    'spiritOfTheWild': { 'name': "Esprit de la nature", 'desc': "Pendant {dur}s, vous et votre meute dans {radius} m êtes soignés entièrement, infligez +{atk}% de dégâts et courez {move}% plus vite." },
    'pyroclasm': { 'name': "Pyroclasme", 'desc': "Le feu jaillit en un point : {dmg}% de dégâts d’intelligence dans {radius} m, brûlure de {burn}% sur {burnDur}s." },
    'elementalAttunement': { 'name': "Accord élémentaire", 'desc': "+{crit}% de chances de critique des sorts et +{dmg}% de dégâts." },
    'stormcall': { 'name': "Appel de la tempête", 'desc': "Une tempête sur {radius} m : {strikes} éclairs de {dmg}% de dégâts d’intelligence, chacun étourdit pendant {stun}s." },
    'primordialSurge': { 'name': "Poussée primordiale", 'desc': "Les éléments vous répondent : +{atk}% de dégâts et +{haste}% de vitesse de déplacement pendant {dur}s." },
    'arcaneMastery': { 'name': "Maîtrise arcanique", 'desc': "Recharges {cdr}% plus courtes et sorts {mana}% moins chers." },
    'elementalCataclysm': { 'name': "Cataclysme élémentaire", 'desc': "Feu et glace à la fois dans {radius} m : {dmg}% de dégâts d’intelligence, brûlure de {burn}% sur {burnDur}s et {freeze}s de gel." },
    'soulRend': { 'name': "Déchirure d’âme", 'desc': "Arrachez l’âme d’un ennemi : {dmg}% de dégâts d’intelligence et {fear}s de peur." },
    'graveBond': { 'name': "Lien de la tombe", 'desc': "Vos esprits ont +{hp}% de santé et +{dmg}% de dégâts." },
    'spectralLegion': { 'name': "Légion spectrale", 'desc': "Relevez jusqu’à {max} ennemis tombés dans {radius} m comme esprits pendant {life}s." },
    'wailOfTheDamned': { 'name': "Plainte des damnés", 'desc': "Une plainte dans {radius} m : {dmg}% de dégâts d’intelligence, {fear}s de peur, et les ennemis infligent {weaken}% de dégâts en moins pendant {dur}s." },
    'eternalVigil': { 'name': "Veille éternelle", 'desc': "Recharges {cdr}% plus courtes et {reduce}% de dégâts subis en moins." },
    'reapersHarvest': { 'name': "Moisson du faucheur", 'desc': "Une moisson dans {radius} m : {dmg}% de dégâts d’intelligence, vous récupérez {heal}% de votre santé par ennemi touché, et jusqu’à {max} ennemis tombés se relèvent comme esprits pendant {life}s." },
    'dragonFist': { 'name': "Poing du dragon", 'desc': "Une frappe fulgurante de {dmg}% de dégâts de dextérité. Génère {chi} chi." },
    'stillWaters': { 'name': "Eaux calmes", 'desc': "+{dodge}% d’esquive et {reduce}% de dégâts subis en moins." },
    'stormOfBlows': { 'name': "Tempête de coups", 'desc': "Une tempête de coups dans {radius} m : {hits} coups de {dmg}% de dégâts de dextérité. Génère {chi} chi." },
    'diamondBody': { 'name': "Corps de diamant", 'desc': "Un bouclier de {shield}% de votre santé et {def}% de dégâts subis en moins pendant {dur}s." },
    'zenMind': { 'name': "Esprit zen", 'desc': "+{crit}% de chances de critique et recharges {cdr}% plus courtes." },
    'celestialPalm': { 'name': "Paume céleste", 'desc': "Dépensez tout votre chi dans une paume : {dmg}% de dégâts de dextérité dans {radius} m, +{per}% par chi dépensé, et les ennemis sont renversés pendant {down}s." },
    'discordantChord': { 'name': "Accord discordant", 'desc': "Un accord strident dans {radius} m : {dmg}% de dégâts de charisme ; les ennemis infligent {weaken}% de dégâts en moins pendant {dur}s." },
    'bravura': { 'name': "Bravoure", 'desc': "Les chants durent {pct}% plus longtemps et les recharges sont {cdr}% plus courtes." },
    'anthemOfWar': { 'name': "Hymne de guerre", 'desc': "Un chant de guerre de {dur}s : vous et vos alliés dans {radius} m infligez +{dmg}% de dégâts et courez {speed}% plus vite." },
    'sirenSong': { 'name': "Chant de sirène", 'desc': "Un chant envoûtant dans {radius} m : {dmg}% de dégâts de charisme, et les ennemis sont charmés pendant {charm}s." },
    'maestro': { 'name': "Maestro", 'desc': "+{dmg}% de dégâts et chants {pct}% plus longs." },
    'magnumOpus': { 'name': "Chef-d’œuvre", 'desc': "Un chant de {dur}s : les alliés dans {radius} m gagnent +{buff}% de vitesse, de dégâts et de défense. Le dernier accord inflige {dmg}% de dégâts de charisme et charme les ennemis pendant {charm}s." },
    'earthsplitter': { 'name': "Fendeterre", 'desc': "Frappe le sol : {dmg} % de dégâts de Force dans {radius} m, un étourdissement de {stun} s et une forte poussée." },
    'ironResolve': { 'name': "Volonté de fer", 'desc': "+{hp} % de santé maximale et {reduce} % de dégâts subis en moins." },
    'guardiansVow': { 'name': "Serment du gardien", 'desc': "Un bouclier de {shield} % de ta santé et {def} % de dégâts subis en moins pendant {dur} s." },
    'judgmentHammer': { 'name': "Marteau du jugement", 'desc': "Un coup écrasant de {dmg} % de dégâts de Force : te soigne de {heal} % de ta santé et affaiblit l’ennemi de {weak} % pendant {dur} s." },
    'undyingBastion': { 'name': "Bastion immortel", 'desc': "+{block} % de chances de blocage et {reduce} % de dégâts subis en moins sous 30 % de santé." },
    'crusadersWrath': { 'name': "Courroux du croisé", 'desc': "Pendant {dur} s : +{atk} % de dégâts et {steal} % de vol de vie." },
    'phantomRush': { 'name': "Ruée fantôme", 'desc': "Apparais derrière un ennemi : {dmg} % de dégâts de Dextérité, puis un saignement de {bleed} % sur {dur} s." },
    'predatorsInstinct': { 'name': "Instinct du prédateur", 'desc': "+{crit} % de chances critiques et +{critDmg} % de dégâts critiques." },
    'bladeVortex': { 'name': "Tourbillon de lames", 'desc': "Une tempête de lames : {dmg} % de dégâts de Dextérité dans {radius} m, {hits} fois." },
    'veilOfNight': { 'name': "Voile de la nuit", 'desc': "Disparais pendant {dur} s avec +{haste} % de vitesse ; ta première frappe depuis l’ombre inflige +{bonus} %." },
    'deathsLegacy': { 'name': "Héritage de la mort", 'desc': "+{back} % de dégâts dans le dos et +{dodge} % d’esquive." },
    'execution': { 'name': "Exécution", 'desc': "Un coup mortel de {dmg} % de dégâts de Dextérité, {exec} % de plus contre un ennemi sous {low} % de santé." },
    'infernoWave': { 'name': "Vague infernale", 'desc': "Une vague de feu : {dmg} % de dégâts d’Intelligence dans {radius} m et une brûlure de {burn} % sur {burnDur} s." },
    'emberHeart': { 'name': "Cœur de braise", 'desc': "+{dmg} % de dégâts, et tes brûlures sont {burn} % plus fortes." },
    'sunSpear': { 'name': "Lance du soleil", 'desc': "Une lance de lumière solaire : {dmg} % de dégâts d’Intelligence à {radius} m de la cible et une brûlure de {burn} % sur {burnDur} s." },
    'ashenVeil': { 'name': "Voile de cendre", 'desc': "Un bouclier de {shield} % de ta santé pendant {dur} s, tandis que les ennemis à {radius} m subissent {dmg} % de dégâts d’Intelligence." },
    'moltenCore': { 'name': "Cœur en fusion", 'desc': "+{crit} % de chances critiques des sorts et {cdr} % de récupération en moins." },
    'supernova': { 'name': "Supernova", 'desc': "Après {delay} s, l’étoile explose : {dmg} % de dégâts d’Intelligence dans {radius} m et une brûlure de {burn} % sur {burnDur} s." },
    'standardBearer': { 'name': "Porte-étendard", 'desc': "Les sbires à {radius} m récupèrent {heal} % de leur santé et infligent +{atk} % de dégâts pendant {dur} s." },
    'crownedPresence': { 'name': "Présence couronnée", 'desc': "+{dmg} % de dégâts et +{hp} % de santé des sbires." },
    'summonVanguard': { 'name': "Invoquer l’avant-garde", 'desc': "Appelle {max} gardes d’avant-garde qui combattent pendant {dur} s." },
    'decreeOfSilence': { 'name': "Décret du silence", 'desc': "Les ennemis à {radius} m sont étourdis {stun} s et affaiblis de {weak} % pendant {dur} s." },
    'eternalCourt': { 'name': "Cour éternelle", 'desc': "+{speed} % de vitesse d’attaque et +{dmg} % de dégâts des sbires ; un sbire tombé te soigne de {heal} %." },
    'imperialAscension': { 'name': "Ascension impériale", 'desc': "Pendant {dur} s, toi et tes sbires à {radius} m infligez +{atk} % de dégâts et subissez {def} % de moins." },
    'locked': "Verrouillé jusqu’à la chute du Roi démon.",
    'huntersMark': { 'name': "Marque du chasseur", 'desc': "Un trait sacré pour {dmg}% de dégâts de Dextérité. Pendant {dur} s, la cible subit {vuln}% de dégâts en plus, un démon {demon}%." },
    'demonsBane': { 'name': "Fléau des démons", 'desc': "+{bane}% de dégâts contre les démons, et {ward}% de dégâts en moins venant d'eux." },
    'silverVolley': { 'name': "Salve d'argent", 'desc': "Des traits d'argent en ligne : {dmg}% de dégâts de Dextérité, +{bane}% contre les démons et les ennemis marqués." },
    'skyfallLeap': { 'name': "Chute céleste", 'desc': "Bondis hors d'atteinte pendant {air} s, puis retombe : {dmg}% de dégâts de Force dans un rayon de {radius} m, ennemis renversés." },
    'dragonBlood': { 'name': "Sang de dragon", 'desc': "+{boss}% de dégâts contre les boss, +{hp}% de santé max, et rien ne te repousse." },
    'dragonLance': { 'name': "Lance du dragon", 'desc': "Un coup de lance en ligne : {dmg}% de dégâts de Dextérité à chaque ennemi touché." },
    'hexTurret': { 'name': "Tourelle maudite", 'desc': "Construis une tourelle pour {dur} s. Chaque seconde, elle draine l'ennemi le plus proche dans {radius} m pour {dmg}% de dégâts de Technique ; tu en soignes {drain}%." },
    'soulForge': { 'name': "Forge des âmes", 'desc': "+{hp}% de santé max, {regen} de santé par seconde, et tu subis {reduce}% de dégâts en moins." },
    'hexBolt': { 'name': "Trait maudit", 'desc': "Paie {hp}% de santé : un trait pour {dmg}% de dégâts de Technique. Tu en soignes {heal}%, et l'ennemi inflige {weak}% de dégâts en moins pendant {dur} s." },
    'tidalWave': { 'name': "Raz-de-marée", 'desc': "Une vague en ligne : {dmg}% de dégâts d'Intelligence, ennemis repoussés et trempés ({slow}% de lenteur pendant {dur} s)." },
    'seaborn': { 'name': "Né des flots", 'desc': "+{bonus}% de dégâts contre les ennemis glacés, {reduce}% de dégâts subis en moins, +{move}% de vitesse." },
    'undertow': { 'name': "Ressac", 'desc': "Un tourbillon pendant {dur} s : {dmg}% de dégâts d'Intelligence au total dans {radius} m. Il attire les ennemis et les ralentit de {slow}%." },
    'bastionWall': { 'name': "Mur du Bastion", 'desc': "Pendant {dur} s, chaque ennemi à {radius} m doit vous attaquer, et vous subissez {def} % de moins. Puis la lumière inflige {dmg} % de Force +{back} % des coups subis." },
    'thousandCuts': { 'name': "Mille Entailles", 'desc': "Bondissez entre les ennemis à {radius} m et frappez {hits} fois, chaque coup pour {dmg} % de dégâts de Dextérité. Un boss ne subit qu’un seul coup. Rien ne peut vous toucher pendant ce temps." },
    'cinderSun': { 'name': "Soleil de cendres", 'desc': "Un soleil mourant éclate pendant {dur} s : {meteors} fragments ardents, chacun infligeant {dmg} % de dégâts d'Intelligence." },
    'royalLegion': { 'name': "Légion royale", 'desc': "Appelez la légion pour {dur} s : {archers} archers, {guards} gardes et {mages} mages de bataille." },
    'stoppedHour': { 'name': "Heure suspendue", 'desc': "Arrêtez l'heure dans un rayon de {radius} m pendant {dur} s. Quand elle repart, chaque ennemi subit {dmg} % de dégâts d'Intelligence." },
    'redCovenant': { 'name': "Pacte rouge", 'desc': "Prenez {pct} % de la vie de chaque ennemi à {radius} m. Vous en récupérez {heal} %." },
    'orbitalLance': { 'name': "Lance orbitale", 'desc': "Une lance de lumière tombée du ciel brûle là où vous visez : {dmg} % de dégâts de Technique en {dur} s." },
    'tectonicHeart': { 'name': "Cœur tectonique", 'desc': "Le cœur de la terre s'ouvre : {dmg} % de dégâts de Force à tout ce qui est proche, et des gravats qui ralentissent pendant {dur} s." },
    'eyeOfTheGale': { 'name': "Œil de la tempête", 'desc': "Une tempête de flèches pendant {dur} s : {dmg} % de dégâts de Technique au total, et {slow} % de ralentissement." },
    'endlessWinter': { 'name': "Hiver sans fin", 'desc': "Un hiver sans fin jaillit de vous : {dmg} % de dégâts d'Intelligence dans un rayon de {radius} m, gelant tout pendant {freeze} s." },
    'dawnbreak': { 'name': "Point du jour", 'desc': "Devenez l'aube pendant {dur} s : chaque seconde, {dmg} % de dégâts d'Intelligence dans un rayon de {radius} m et {heal} % de soins." },
    'alphasCall': { 'name': "Appel de l'alpha", 'desc': "{wolves} loups répondent et courent avec vous pendant {dur} s. Toute la meute inflige +{dmg} % de dégâts et va {move} % plus vite." },
    'prismStorm': { 'name': "Tempête prismatique", 'desc': "Pendant {dur} s, les quatre éléments se déchaînent : {strikes} frappes de {dmg} % d'Intelligence qui se déclenchent entre elles." },
    'ferryman': { 'name': "Passeur", 'desc': "Pendant {dur} s, chaque ennemi qui tombe près de vous se relève en esprit à vos ordres, et les esprits infligent {atk} % de plus." },
    'unmovingMountain': { 'name': "Montagne immuable", 'desc': "Dépensez tout le chi : une montagne s'abat pour {dmg} % de dégâts de Dextérité, +{per} % par chi, et renverse les ennemis." },
    'encore': { 'name': "Rappel", 'desc': "Encore une fois pendant {dur} s (+{buff} % vitesse, dégâts, Défense), puis le dernier accord : {dmg} % de Charisme, ennemis charmés." },
    kind: {
      active: 'Active',
      passive: 'Passive'
    },
    cooldown: 'Recharge : {n} s',
    mana: '{n} mana',
    hpCost: '{n} % de santé',
    heat: '+{n} chaleur',
    aimed: 'Glisse pour viser',
    shieldSlam: {
      name: 'Coup de bouclier',
      desc: 'Percute la cible : {dmg} % de dégâts de Force et étourdissement de {stun} s.'
    },
    aegisAura: {
      name: 'Aura de l’Égide',
      desc: '+{armor} % d’Armure, et les dégâts physiques subis sont réduits de {reduce} %.'
    },
    radiantStrike: {
      name: 'Frappe radieuse',
      desc: 'Un coup sacré : {dmg} % de dégâts de Force, et tu récupères {heal} % des dégâts infligés.'
    },
    fortitude: {
      name: 'Force d’âme',
      desc: 'Un coup qui dépasse {hit} % de ta santé t’accorde un bouclier de {shield} % de celle-ci pendant {dur} s. Une fois toutes les {icd} s.'
    },
    tauntingCry: {
      name: 'Cri provocateur',
      desc: 'Les ennemis à moins de {radius} m t’attaquent pendant {dur} s. Tu gagnes {def} % de Défense pendant ce temps.'
    },
    holyBastion: {
      name: 'Bastion sacré',
      desc: 'Invulnérable pendant {dur} s. Les attaquants subissent {reflect} % de leurs propres dégâts.'
    },
    shadowstep: {
      name: 'Pas de l’ombre',
      desc: 'Apparais derrière la cible et poignarde-la dans le dos : {dmg} % de dégâts de Dextérité.'
    },
    lethality: {
      name: 'Létalité',
      desc: '+{crit} % de chances de Critique et +{critDmg} % de dégâts Critiques.'
    },
    venomousBlade: {
      name: 'Lame venimeuse',
      desc: 'Pendant {dur} s, tes attaques empoisonnent : {poison} % de la Dextérité en {over} s, cumulable {stacks} fois.'
    },
    evasion: {
      name: 'Insaisissable',
      desc: '+{dodge} % d’Esquive. Une esquive accorde {haste} % de Hâte pendant {dur} s.'
    },
    smokeBomb: {
      name: 'Bombe fumigène',
      desc: 'Disparais pendant {dur} s. Ta prochaine attaque depuis ta cachette inflige +{bonus} % de dégâts.'
    },
    danceOfBlades: {
      name: 'Danse des lames',
      desc: 'Bondis d’un ennemi à l’autre dans un rayon de {radius} m et frappe {hits} fois, chaque coup pour {dmg} % de dégâts de Dextérité. Un boss ne subit qu’un seul coup. Rien ne peut te toucher pendant la danse.'
    },
    fireball: {
      name: 'Boule de feu',
      desc: 'Une boule de feu qui explose pour {dmg} % de dégâts d’Intelligence et brûle pour {burn} % de plus en {burnDur} s.'
    },
    cauterize: {
      name: 'Cautérisation',
      desc: 'Les ennemis en feu t’infligent {reduce} % de dégâts en moins.'
    },
    flamePillar: {
      name: 'Pilier de flammes',
      desc: 'Un pilier de feu jaillit là où tu vises : {dmg} % de dégâts d’Intelligence en {dur} s. Les ennemis pris dedans sont projetés en l’air.'
    },
    pyromaniac: {
      name: 'Pyromane',
      desc: 'Un sort critique retire {cut} s à tes recharges de feu.'
    },
    combustion: {
      name: 'Combustion',
      desc: 'Fais détoner toutes les brûlures à moins de {radius} m : chacune inflige d’un coup {pct} % de ses dégâts restants, en déflagration.'
    },
    cataclysm: {
      name: 'Cataclysme',
      desc: 'Appelle {meteors} météores en {dur} s. Chacun inflige {dmg} % de dégâts d’Intelligence.'
    },
    royalGuard: {
      name: 'Garde royale',
      desc: 'Invoque un garde qui combat à tes côtés et frappe pour {dmg} % de dégâts de Charisme. Jusqu’à {max} à la fois.'
    },
    inspiringPresence: {
      name: 'Présence inspirante',
      desc: 'Tes sbires attaquent {speed} % plus vite et ont {hp} % de santé en plus.'
    },
    commandFocus: {
      name: 'Ordre de charge',
      desc: 'Tous les sbires chargent la cible : +{move} % de vitesse de déplacement et +{atk} % de vitesse d’attaque pendant {dur} s.'
    },
    sovereignsTribute: {
      name: 'Tribut du Souverain',
      desc: '{share} % des dégâts que tu subis sont reportés sur tes sbires.'
    },
    bannerOfVictory: {
      name: 'Bannière de la victoire',
      desc: 'Plante une bannière pendant {dur} s. Les alliés proches infligent +{dmg} % de dégâts et régénèrent {regen} % de santé par seconde.'
    },
    armyOfTheRealm: {
      name: 'Armée du royaume',
      desc: 'Invoque {archers} archers, {guards} gardes et un mage de bataille pendant {dur} s.'
    },
    temporalStasis: {
      name: 'Stase temporelle',
      desc: 'Fige la cible dans le temps pendant {dur} s. Elle ne peut ni agir ni être blessée.'
    },
    hasteField: {
      name: 'Champ de hâte',
      desc: 'Pendant {dur} s, toi et tes alliés proches vous déplacez {move} % plus vite et attaquez {speed} % plus vite.'
    },
    timeDistort: {
      name: 'Distorsion du temps',
      desc: '{share} % des dégâts que tu subis sont retardés et infligés en {over} s.'
    },
    paradoxShift: {
      name: 'Saut paradoxal',
      desc: 'Échange ta place avec la cible. Elle subit {dmg} % de dégâts d’Intelligence et les ennemis autour d’elle sont confus pendant {confuse} s.'
    },
    entropy: {
      name: 'Entropie',
      desc: 'Chaque sort lancé réduit tes recharges de {cdr} %, cumulable {stacks} fois.'
    },
    chronoRewind: {
      name: 'Retour chrono',
      desc: 'Reviens là où tu étais il y a {back} s, avec la santé et le mana d’alors.'
    },
    sanguineFlask: {
      name: 'Fiole sanguine',
      desc: 'Lance une fiole de ton propre sang : {dmg} % de dégâts d’Endurance en zone, et armure brisée de {shred} % pendant {shredDur} s. Les ennemis touchés saignent.'
    },
    bloodTransmutation: {
      name: 'Transmutation du sang',
      desc: '{share} % des dégâts physiques que tu subis te reviennent en mana.'
    },
    essenceHarvest: {
      name: 'Moisson d’essence',
      desc: 'Draine tous les ennemis à moins de {radius} m : {dmg} % de dégâts d’Intelligence. Tu récupères {heal} % de ces dégâts en santé.'
    },
    hemophilia: {
      name: 'Hémophilie',
      desc: 'Le drain de vie est {drain} % plus puissant. Frapper un ennemi qui saigne te rend {heal} % de ta santé.'
    },
    mutagenicRage: {
      name: 'Rage mutagène',
      desc: 'Pendant {dur} s : +{speed} % de vitesse d’attaque, +{steal} % de vol de vie et +{move} % de vitesse de déplacement. Tes coups font saigner les ennemis.'
    },
    philosophersCrucible: {
      name: 'Creuset philosophal',
      desc: 'Une mare de sang bouillant pendant {dur} s : {dmg} % de dégâts d’Intelligence aux ennemis qui s’y trouvent, et elle te soigne tant que tu y restes.'
    },
    aetherPistol: {
      name: 'Pistolet à éther',
      desc: 'Un tir rapide : {dmg} % de dégâts de Technique. Génère {heat} de chaleur.'
    },
    deployTurret: {
      name: 'Pose de tourelle',
      desc: 'Pose une tourelle qui tire pour {dmg} % de dégâts de Technique pendant {dur} s. Jusqu’à {max} à la fois.'
    },
    ventHeat: {
      name: 'Purge thermique',
      desc: 'Évacue toute la chaleur en cône : jusqu’à {dmg} % de dégâts de Technique. Plus il y a de chaleur, plus ça fait mal.'
    },
    thermalOverload: {
      name: 'Surcharge thermique',
      desc: 'En surchauffe, tes tirs infligent +{crit} % de dégâts Critiques. La surchauffe bloque quand même tes compétences pendant {lock} s.'
    },
    orbitalBeam: {
      name: 'Rayon orbital',
      desc: 'Un rayon venu du ciel brûle là où tu vises : {dmg} % de dégâts de Technique en {dur} s.'
    },
    exoSuit: {
      name: 'Exo-combinaison',
      desc: 'Pendant {dur} s : +{armor} % d’Armure, et tes attaques deviennent des roquettes qui infligent {rocket} % de dégâts de Technique en zone.'
    },
    stoneSpike: {
      name: 'Pic de pierre',
      desc: 'Un pic jaillit sous la cible : {dmg} % de dégâts de Force et ralentissement de {slow} % pendant {dur} s.'
    },
    earthBarrier: {
      name: 'Barrière de terre',
      desc: 'Dresse un mur de roche pendant {dur} s. Rien ne le traverse, ni à pied ni par un tir.'
    },
    seismicShock: {
      name: 'Choc sismique',
      desc: 'Frappe le sol : {dmg} % de dégâts de Force dans un rayon de {radius} m, et les ennemis sont renversés pendant {down} s.'
    },
    earthenSkin: {
      name: 'Peau de terre',
      desc: 'Gagne une Armure égale à {armor} % de ta Force. Les étourdissements que tu subis durent {cut} % moins longtemps.'
    },
    petrify: {
      name: 'Pétrification',
      desc: 'Change la cible en pierre pendant {dur} s. Elle subit {vuln} % de dégâts en plus quand elle se libère en éclats.'
    },
    tectonicRupture: {
      name: 'Rupture tectonique',
      desc: 'Éventre le terrain : {dmg} % de dégâts de Force à tout ce qui est proche, et des gravats qui ralentissent pendant {dur} s.'
    },
    scales: 'Évolue avec {attr}',
    shieldThrow: {
      name: 'Lancer de bouclier',
      desc: 'Ton bouclier rebondit sur {bounces} ennemis : {dmg} % de dégâts de Force chacun. Ils infligent {weak} % de moins pendant {dur} s.'
    },
    shieldShove: {
      name: 'Poussée de bouclier',
      desc: 'Repousse tout ce qui est devant toi pour {dmg} % de dégâts de Force. Ils volent en arrière et arrêtent ce qu’ils faisaient.'
    },
    holyChains: {
      name: 'Chaînes sacrées',
      desc: 'Des chaînes de lumière attirent vers toi chaque ennemi à moins de {radius} m : {dmg} % de dégâts d’Endurance et un ralentissement de {slow} %.'
    },
    bulwark: {
      name: 'Rempart',
      desc: '+{block} % de chances de Blocage. Chaque blocage renvoie {back} dégâts à l’attaquant.'
    },
    retribution: {
      name: 'Châtiment',
      desc: 'Pendant {dur} s, les ennemis à moins de {radius} m doivent t’attaquer. Puis la lumière inflige {dmg} % de Force +{back} % des coups reçus.'
    },
    unbreakable: {
      name: 'Inébranlable',
      desc: 'Sous {hp} % de santé, tu subis {reduce} % de dégâts en moins.'
    },
    starFan: {
      name: 'Éventail d’étoiles',
      desc: 'Lance {stars} étoiles d’ombre en éventail, chacune infligeant {dmg} % de dégâts de Dextérité.'
    },
    grapplingHook: {
      name: 'Grappin',
      desc: 'Attire la cible vers toi pour {dmg} % de dégâts de Dextérité et ralentis-la de {slow} % pendant {dur} s. Les gros ennemis t’attirent à eux.'
    },
    silentStrike: {
      name: 'Frappe silencieuse',
      desc: 'Les coups dans le dos infligent +{backstab} % de dégâts, et les ennemis te remarquent {notice} % plus tard.'
    },
    shadowMark: {
      name: 'Marque de l’ombre',
      desc: 'La cible subit {vuln} % de dégâts en plus pendant {dur} s, et ton prochain coup sur n’importe qui est critique à +{bonus} %.'
    },
    bladeRhythm: {
      name: 'Rythme des lames',
      desc: 'Les coups critiques retirent {cut} s à chaque recharge. +{speed} % de vitesse d’attaque.'
    },
    nightshadeMist: {
      name: 'Brume de belladone',
      desc: 'Une brume toxique pendant {dur} s : jusqu’à {dmg} % de dégâts de Dextérité. Les ennemis pris dedans sont confus pendant {confuse} s.'
    },
    firecracker: {
      name: 'Pétard',
      desc: 'Colle un pétard sur la cible. Après {delay} s, il éclate pour {dmg} % de dégâts d’Intelligence et brûle tout autour.'
    },
    fanTheFlames: {
      name: 'Attiser les flammes',
      desc: 'Chaque brûlure à moins de {radius} m flambe {pct} % plus fort et repart de zéro. Les ennemis à moins de {push} m sont projetés.'
    },
    ringOfFire: {
      name: 'Cercle de feu',
      desc: 'Un cercle de flammes s’élève pendant {dur} s : jusqu’à {dmg} % de dégâts d’Intelligence. Les ennemis à l’intérieur sont ralentis de {slow} %.'
    },
    everflame: {
      name: 'Flamme éternelle',
      desc: 'Tes brûlures sont {burn} % plus fortes, et tes sorts gagnent +{crit} % de chances de Critique.'
    },
    wildfire: {
      name: 'Incendie',
      desc: 'Quand un ennemi en feu est vaincu, ses flammes sautent sur chaque ennemi à moins de {radius} m pendant {dur} s.'
    },
    phoenixFlight: {
      name: 'Vol du phénix',
      desc: 'Vole en phénix en laissant une traînée de feu : {dmg} % de dégâts d’Intelligence là où tu atterris. Soigne {regen} % par seconde pendant {dur} s.'
    },
    callArchers: {
      name: 'Appel des archers',
      desc: 'Invoque un archer qui tire derrière toi pour {dmg} % de dégâts de Charisme. Jusqu’à {max} à la fois.'
    },
    royalRally: {
      name: 'Ralliement royal',
      desc: 'Tes sbires accourent à tes côtés et récupèrent {heal} % de santé. Vous gagnez tous +{def} % de Défense pendant {dur} s.'
    },
    warMarshal: {
      name: 'Maréchal de guerre',
      desc: 'Tes sbires infligent {dmg} % de dégâts en plus.'
    },
    royalDecree: {
      name: 'Décret royal',
      desc: 'Les ennemis à moins de {radius} m doivent s’incliner : étourdis {stun} s, puis ils subissent {vuln} % de dégâts en plus pendant {dur} s.'
    },
    loyalHearts: {
      name: 'Cœurs loyaux',
      desc: 'Quand un de tes sbires tombe, tu récupères {heal} % de ta santé.'
    },
    summonChampion: {
      name: 'Invoquer le champion',
      desc: 'Appelle le champion du royaume pendant {dur} s : un chevalier géant avec {hp} % de ta santé, qui frappe pour {dmg} % de Charisme.'
    },
    echoBolt: {
      name: 'Trait d’écho',
      desc: 'Un trait de temps pour {dmg} % de dégâts d’Intelligence. {delay} s plus tard, il frappe à nouveau pour {echo} %.'
    },
    foresight: {
      name: 'Prescience',
      desc: 'Tu vois venir les coups un instant plus tôt : +{dodge} % d’Esquive et recharges {cdr} % plus courtes.'
    },
    timeBubble: {
      name: 'Bulle temporelle',
      desc: 'Une bulle de temps ralenti pendant {dur} s : les ennemis dedans bougent {slow} % moins vite et subissent {dmg} % de dégâts d’Intelligence.'
    },
    timeLoop: {
      name: 'Boucle temporelle',
      desc: 'Après {dur} s, la cible revient d’un coup là où elle était : {dmg} % de dégâts d’Intelligence plus {echo} % de ce qu’elle a perdu.'
    },
    frozenMoment: {
      name: 'Instant figé',
      desc: 'Tes attaques ont {chance} % de chances de figer l’ennemi dans le temps pendant {dur} s.'
    },
    timeStop: {
      name: 'Arrêt du temps',
      desc: 'Arrête le temps à moins de {radius} m pendant {dur} s. Quand il repart, chaque ennemi subit {dmg} % de dégâts d’Intelligence.'
    },
    essenceWard: {
      name: 'Garde d’essence',
      desc: 'Change {hp} % de ta santé en bouclier lumineux qui en vaut {shield} %, pendant {dur} s.'
    },
    vitalReserve: {
      name: 'Réserve vitale',
      desc: '+{hp} % de santé max, et tu récupères {regen} de santé chaque seconde.'
    },
    enfeeblingTonic: {
      name: 'Tonique affaiblissant',
      desc: 'Lance un tonique : {dmg} % de dégâts d’Intelligence en zone. Les ennemis touchés infligent {weak} % de dégâts en moins pendant {dur} s.'
    },
    homunculus: {
      name: 'Homoncule',
      desc: 'Prépare un assistant pétillant avec {hp} % de ta santé pendant {dur} s. En préparer un nouveau te rend {back} % de sa vie.'
    },
    adrenalCatalyst: {
      name: 'Catalyseur d’adrénaline',
      desc: 'Moins tu as de santé, plus tu infliges de dégâts : jusqu’à +{dmg} % à {low} % de santé ou moins.'
    },
    grandTransmutation: {
      name: 'Grande transmutation',
      desc: 'Change {pct} % de la vie des ennemis à moins de {radius} m en essence. Tu en récupères {heal} %.'
    },
    rocketJump: {
      name: 'Saut-fusée',
      desc: 'Décolle et atterris là où tu vises : {dmg} % de dégâts de Technique dans un rayon de {radius} m. Génère {heat} de chaleur.'
    },
    coolantLoop: {
      name: 'Circuit de refroidissement',
      desc: 'La chaleur baisse {cool} % plus vite, et tes compétences en génèrent {cut} % de moins.'
    },
    shockGrenade: {
      name: 'Grenade à choc',
      desc: 'Lance une grenade : {dmg} % de dégâts de Technique et {stun} s d’étourdissement dans un rayon de {radius} m. Génère {heat} de chaleur.'
    },
    precisionOptics: {
      name: 'Optique de précision',
      desc: '+{crit} % de chances de Critique. Tes tirs traversent {pierce} ennemi de plus.'
    },
    arcCoil: {
      name: 'Bobine à arc',
      desc: 'La foudre frappe la cible, puis saute sur {jumps} autres ennemis : {dmg} % de dégâts de Technique chacun. Génère {heat} de chaleur.'
    },
    thermalPlating: {
      name: 'Blindage thermique',
      desc: 'Tant que ta chaleur est à {heat} ou plus, tu subis {reduce} % de dégâts en moins.'
    },
    boulderRoll: {
      name: 'Roc roulant',
      desc: 'Fais rouler un rocher devant toi : {dmg} % de dégâts de Force à tout ce qui est sur son passage, renversé pendant {down} s.'
    },
    bedrock: {
      name: 'Socle rocheux',
      desc: 'Rien ne peut te repousser, te renverser ou te projeter en l’air. +{hp} % de santé max.'
    },
    sinkhole: {
      name: 'Gouffre',
      desc: 'Le sol s’enfonce et aspire les ennemis pendant {dur} s, puis s’effondre : {dmg} % de dégâts de Force.'
    },
    mountainBreaker: {
      name: 'Brise-montagne',
      desc: '+{boss} % de dégâts contre les boss et +{armor} % d’Armure.'
    },
    geodeShell: {
      name: 'Coque de géode',
      desc: 'Une coque de cristal absorbe {shield} % de ta santé pendant {dur} s, puis éclate pour jusqu’à {dmg} % de dégâts de Force.'
    },
    crumble: {
      name: 'Effritement',
      desc: 'Tu infliges {dmg} % de dégâts en plus aux ennemis ralentis, renversés ou changés en pierre.'
    },
    galeArrow: {
      name: 'Flèche de rafale',
      desc: 'Une flèche portée par une rafale : {dmg} % de dégâts de Dextérité, et la cible est repoussée.'
    },
    fleetfoot: {
      name: 'Pied léger',
      desc: '+{move} % de vitesse de déplacement et +{dodge} % d’Esquive.'
    },
    zephyrDash: {
      name: 'Course du zéphyr',
      desc: 'Fonce jusqu’à {dist} m là où tu vises, puis cours {move} % plus vite pendant {dur} s.'
    },
    piercingGale: {
      name: 'Rafale perçante',
      desc: 'Une flèche qui traverse chaque ennemi en ligne : {dmg} % de dégâts de Dextérité et ralentissement de {slow} % pendant {dur} s.'
    },
    cycloneSnare: {
      name: 'Piège cyclone',
      desc: 'Un tourbillon attire les ennemis vers son œil pendant {dur} s et inflige {dmg} % de dégâts de Technique.'
    },
    keenEye: {
      name: 'Œil perçant',
      desc: '+{critDmg} % de Dégâts critiques. Tes tirs traversent {pierce} ennemi de plus.'
    },
    updraftLeap: {
      name: 'Bond ascendant',
      desc: 'Une rafale projette en l’air les ennemis à {radius} m : {dmg} % de dégâts de Dextérité. Tu bondis à {leap} m.'
    },
    swiftDraw: {
      name: 'Tir éclair',
      desc: 'Tu attaques {speed} % plus vite et tes recharges sont {cdr} % plus courtes.'
    },
    arrowStorm: {
      name: 'Tempête de flèches',
      desc: 'Des flèches pleuvent sur la zone pendant {dur} s : {dmg} % de dégâts de Technique au total, et {slow} % de ralentissement.'
    },
    galeSpirits: {
      name: 'Esprits du vent',
      desc: 'Des esprits du vent volent avec toi pendant {dur} s et tirent {shots} flèches de {dmg} % de dégâts de Technique. +{move} % de vitesse.'
    },
    skyHunter: {
      name: 'Chasseur céleste',
      desc: '+{boss} % de dégâts contre les boss et +{crit} % de chances de Critique.'
    },
    skyrender: {
      name: 'Déchire-ciel',
      desc: 'Une flèche d’orage ouvre un passage : {dmg} % de dégâts de Dextérité à tous sur la ligne, projetés en l’air et sur le côté.'
    },
    frostCleave: {
      name: 'Taille de givre',
      desc: 'Balaie devant toi avec ta lame de glace : {dmg} % de dégâts de Force et ralentissement de {slow} % pendant {dur} s.'
    },
    rimeLance: {
      name: 'Lance de givre',
      desc: 'Lance une pique de glace pour {dmg} % de dégâts d’Intelligence. Elle ralentit de {slow} % pendant {dur} s.'
    },
    wintersBite: {
      name: 'Morsure de l’hiver',
      desc: 'Tes attaques ralentissent l’ennemi de {slow} % pendant {dur} s.'
    },
    frostArmor: {
      name: 'Armure de givre',
      desc: 'Une armure de glace absorbe {shield} % d’Intelligence en dégâts pendant {dur} s. Les ennemis proches sont ralentis de {slow} %.'
    },
    glacialCharge: {
      name: 'Charge glaciale',
      desc: 'Charge la cible : {dmg} % de dégâts de Force, et elle gèle pendant {freeze} s.'
    },
    frozenHeart: {
      name: 'Cœur gelé',
      desc: '+{hp} % de santé max, et tous les dégâts que tu subis baissent de {reduce} %.'
    },
    rimeField: {
      name: 'Champ de givre',
      desc: 'Un sol glacial pendant {dur} s : {dmg} % de dégâts d’Intelligence. Les ennemis transis dessus gèlent pendant {freeze} s.'
    },
    frostShatter: {
      name: 'Éclat de givre',
      desc: '{dmg} % de dégâts de Force à {radius} m : +{chilled} % contre les ennemis ralentis, +{frozen} % contre les gelés.'
    },
    shatterpoint: {
      name: 'Point de rupture',
      desc: 'Tu infliges {bonus} % de dégâts en plus aux ennemis ralentis et gelés.'
    },
    avalancheLeap: {
      name: 'Saut avalanche',
      desc: 'Saute là où tu vises et retombe comme une avalanche : {dmg} % de dégâts de Force, et les ennemis sont renversés.'
    },
    iceborn: {
      name: 'Sang de glace',
      desc: 'Rien ne peut te pousser ni te projeter. Les étourdissements sur toi sont {cut} % plus courts.'
    },
    absoluteZero: {
      name: 'Zéro absolu',
      desc: 'L’hiver jaillit de toi : {dmg} % de dégâts d’Intelligence à {radius} m, et tout gèle pendant {freeze} s.'
    },
    sunbolt: {
      name: 'Trait solaire',
      desc: 'Un trait de soleil pour {dmg} % de dégâts d’Intelligence. La cible éblouie inflige {weaken} % de moins pendant {dur} s.'
    },
    mendingLight: {
      name: 'Lumière guérisseuse',
      desc: 'Soigne {heal} % de Charisme d’un coup, puis {regen} % de ta santé par seconde pendant {dur} s.'
    },
    kindledHope: {
      name: 'Espoir ravivé',
      desc: 'Tous les soins que tu reçois sont {heal} % plus forts.'
    },
    lanceOfLight: {
      name: 'Lance de lumière',
      desc: 'Un rayon de lumière : {dmg} % de dégâts d’Intelligence en ligne. Soigne {heal} % de santé par ennemi touché.'
    },
    dawnShield: {
      name: 'Bouclier de l’aube',
      desc: 'Retire tous les effets néfastes sur toi et gagne un bouclier de {shield} % de Charisme pendant {dur} s.'
    },
    haloWard: {
      name: 'Halo protecteur',
      desc: 'Tous les dégâts que tu subis baissent de {reduce} %.'
    },
    dawnSanctuary: {
      name: 'Sanctuaire de l’aube',
      desc: 'Un sol sacré pendant {dur} s : il te soigne de {heal} % de Charisme par seconde, et les ennemis subissent {dmg} % d’Intelligence.'
    },
    blindingFlash: {
      name: 'Éclair aveuglant',
      desc: 'Un éclair de lumière : les ennemis à {radius} m fuient pendant {fear} s et infligent {weaken} % de moins pendant {dur} s.'
    },
    guardianLight: {
      name: 'Lumière gardienne',
      desc: 'Un coup qui devrait te vaincre te laisse à 1 de santé, intouchable pendant {dur} s. Une fois toutes les {icd} s.'
    },
    sunfall: {
      name: 'Chute solaire',
      desc: 'Un pilier de soleil tombe sur la cible : {dmg} % de dégâts d’Intelligence. Les ennemis subissent {vuln} % de plus pendant {dur} s.'
    },
    searingLight: {
      name: 'Lumière ardente',
      desc: '+{crit} % de chances de Critique des sorts et +{critDmg} % de Dégâts critiques.'
    },
    haloOfDawn: {
      name: 'Halo de l’aube',
      desc: 'Brille pendant {dur} s : chaque seconde, {dmg} % de dégâts d’Intelligence à {radius} m, et tu soignes {heal} % de santé.'
    },
    callWolf: {
      name: 'Appel du loup',
      desc: 'Un loup-esprit te rejoint et mord pour {dmg} % de dégâts de Charisme. Jusqu’à {max} à la fois.'
    },
    wolfPounce: {
      name: 'Bond du loup',
      desc: 'Tes loups bondissent sur la cible : {dmg} % de dégâts de Charisme chacun, et elle est renversée pendant {down} s.'
    },
    wildKinship: {
      name: 'Lien sauvage',
      desc: 'Tes compagnons ont {hp} % de santé en plus et infligent {dmg} % de dégâts en plus.'
    },
    callHawk: {
      name: 'Appel du faucon',
      desc: 'Un faucon pique sur la cible : {dmg} % de dégâts de Charisme, et elle subit {vuln} % de plus pendant {dur} s. Reste {life} s.'
    },
    callBear: {
      name: 'Appel de l’ours',
      desc: 'Un ours-esprit te rejoint. Il frappe pour {dmg} % de dégâts et occupe les ennemis. Jusqu’à {max}.'
    },
    thickHide: {
      name: 'Cuir épais',
      desc: '+{hp} % de santé max et +{regen} de régénération de santé par seconde.'
    },
    packBond: {
      name: 'Lien de meute',
      desc: 'Toi et tes compagnons à {radius} m régénérez {regen} % de santé par seconde et gagnez {def} % de Défense pendant {dur} s.'
    },
    spiritStampede: {
      name: 'Ruée des esprits',
      desc: 'Un troupeau de bêtes-esprits charge : {dmg} % de dégâts de Charisme en ligne, et les ennemis sont renversés.'
    },
    packTactics: {
      name: 'Tactique de meute',
      desc: 'Tu infliges {bonus} % de dégâts en plus par compagnon avec toi, jusqu’à {max}.'
    },
    alphaHowl: {
      name: 'Hurlement alpha',
      desc: 'Tes compagnons soignent {heal} % et se battent {rage} % plus fort pendant {dur} s. Les ennemis proches fuient.'
    },
    leaderOfThePack: {
      name: 'Chef de meute',
      desc: 'Tes compagnons attaquent {speed} % plus vite et infligent {dmg} % de dégâts en plus.'
    },
    wildHunt: {
      name: 'Chasse sauvage',
      desc: '{wolves} loups de plus courent avec toi pendant {dur} s. Toute la meute inflige +{dmg} % de dégâts et va {move} % plus vite.'
    },
    prismBolt: {
      name: 'Trait prismatique',
      desc: 'Un trait de {dmg} % de dégâts d’Intelligence : givre si la cible brûle, sinon feu. Chacun déclenche l’autre.'
    },
    elementalHarmony: {
      name: 'Harmonie élémentaire',
      desc: 'Tes réactions (Fonte, Vapeur, Éclatement, Surcharge, Cristal) sont {pct} % plus fortes.'
    },
    frostLance: {
      name: 'Lance de glace',
      desc: 'De la glace en ligne : {dmg} % de dégâts d’Intelligence et ralentissement de {slow} % pendant {dur} s. Les ennemis en feu déclenchent Vapeur.'
    },
    chainSpark: {
      name: 'Étincelle en chaîne',
      desc: 'Un éclair de {dmg} % d’Intelligence qui saute sur {jumps} ennemis de plus. Fait éclater la glace, surcharge le feu.'
    },
    smolderingCore: {
      name: 'Cœur de braise',
      desc: 'Tes brûlures infligent {burn} % de dégâts en plus, et tu as {mana} de mana en plus.'
    },
    rollingBoulder: {
      name: 'Rocher roulant',
      desc: 'Un rocher roule : {dmg} % de dégâts d’Intelligence, renversé {down} s. Les ennemis marqués te donnent un bouclier.'
    },
    thunderSnow: {
      name: 'Neige d’orage',
      desc: 'Une tempête de neige pendant {dur} s : {dmg} % de dégâts de givre d’Intelligence, et un éclair par seconde pour {bolt} %.'
    },
    spellweave: {
      name: 'Tissage de sorts',
      desc: '+{crit} % de chances de Critique des sorts, et tes compétences coûtent {mana} % de mana en moins.'
    },
    prismaticNova: {
      name: 'Nova prismatique',
      desc: 'Frappe tout à {radius} m pour {dmg} % d’Intelligence, chacun avec l’élément auquel il réagit.'
    },
    prismaticWard: {
      name: 'Garde prismatique',
      desc: 'Tu subis {reduce} % de dégâts en moins et as {hp} % de santé en plus.'
    },
    frostfireComet: {
      name: 'Comète de givrefeu',
      desc: 'Une comète de feu et de glace : {dmg} % de dégâts d’Intelligence. Les ennemis restent en feu et ralentis.'
    },
    elementalConvergence: {
      name: 'Convergence élémentaire',
      desc: 'Pendant {dur} s, quatre éléments alternent : {strikes} frappes de {dmg} % d’Intelligence qui se déclenchent entre elles.'
    },
    wispBolt: {
      name: 'Trait follet',
      desc: 'Un feu follet pour {dmg} % de dégâts d’Intelligence. L’ennemi qu’il vainc se relève comme ton esprit.'
    },
    kindredSpirits: {
      name: 'Esprits fraternels',
      desc: 'Tes esprits et tes sbires ont {hp} % de santé en plus et attaquent {speed} % plus vite.'
    },
    callTheFallen: {
      name: 'Appel des tombés',
      desc: 'Jusqu’à {max} ennemis tout juste tombés à {radius} m se relèvent comme tes esprits.'
    },
    soulBond: {
      name: 'Lien d’âme',
      desc: 'Apprivoise un ennemi : {chance} % ({low} % s’il est blessé) qu’il te rejoigne en esprit. Sinon {dmg} % de dégâts.'
    },
    restlessSouls: {
      name: 'Âmes errantes',
      desc: 'Un ennemi que tu vaincs a {chance} % de chances de se relever comme ton esprit.'
    },
    spiritLantern: {
      name: 'Lanterne des esprits',
      desc: 'Une lanterne pendant {dur} s : les ennemis dans sa lumière subissent {dmg} % d’Intelligence, les amis guérissent, les tombés se relèvent.'
    },
    hauntingWail: {
      name: 'Plainte hantée',
      desc: 'Un BOUH fantôme : {dmg} % de dégâts d’Intelligence à {radius} m, et les ennemis s’enfuient pendant {fear} s.'
    },
    wardensVigil: {
      name: 'Veille du gardien',
      desc: 'Tes esprits et tes sbires infligent {dmg} % de dégâts en plus, et tu en subis {reduce} % de moins.'
    },
    releaseSouls: {
      name: 'Libérer les âmes',
      desc: 'Tes esprits rentrent chez eux dans un éclat de lumière : {dmg} % d’Intelligence autour de chacun, {heal} % de santé rendue pour chacun.'
    },
    lanternKeeper: {
      name: 'Gardien de lanterne',
      desc: 'Recharges {cdr} % plus courtes, et tes compétences coûtent {mana} % de mana en moins.'
    },
    wispSwarm: {
      name: 'Nuée de follets',
      desc: '{wisps} feux follets plongent sur les ennemis de la zone : {dmg} % d’Intelligence au total. Ceux qu’ils vainquent se relèvent.'
    },
    processionOfSouls: {
      name: 'Procession des âmes',
      desc: 'Pendant {dur} s, chaque ennemi qui tombe près de toi se relève comme ton esprit, et les esprits infligent {atk} % de plus.'
    },
    palmStrike: {
      name: 'Frappe de paume',
      desc: 'Une paume rapide pour {dmg} % de dégâts de Dextérité qui repousse l’ennemi. Donne {chi} de chi.'
    },
    ironBody: {
      name: 'Corps de fer',
      desc: 'Les dégâts physiques subis baissent de {reduce} %, et tu as {hp} % de santé en plus.'
    },
    flyingKick: {
      name: 'Coup de pied volant',
      desc: 'Vole vers la cible et frappe pour {dmg} % de dégâts de Dextérité ; les ennemis sur le chemin subissent {path} %. Donne {chi} de chi.'
    },
    tigerStance: {
      name: 'Posture du tigre',
      desc: 'Pendant {dur} s : +{dmg} % de dégâts et +{speed} % de vitesse d’attaque. Met fin à la posture de la grue.'
    },
    craneStance: {
      name: 'Posture de la grue',
      desc: 'Pendant {dur} s : +{def} % de Défense, et tu soignes {regen} % de ta santé par seconde. Met fin à la posture du tigre.'
    },
    flowingFists: {
      name: 'Poings fluides',
      desc: 'Tes attaques ont {chance} % de chances de donner du chi.'
    },
    hundredFists: {
      name: 'Cent poings',
      desc: 'Une rafale de {hits} coups pour {dmg} % de dégâts de Dextérité au total. Donne {chi} de chi.'
    },
    risingDragon: {
      name: 'Dragon ascendant',
      desc: 'Dépense tout ton chi dans un uppercut : {dmg} % de dégâts de Dextérité, +{per} % par chi. L’ennemi s’envole.'
    },
    cranesGrace: {
      name: 'Grâce de la grue',
      desc: '+{dodge} % d’Esquive, et les étourdissements et chutes sur toi sont {cut} % plus courts.'
    },
    whirlwindKick: {
      name: 'Coup de pied tourbillon',
      desc: 'Frappe deux fois tout ce qui est à {radius} m pour {dmg} % de dégâts de Dextérité au total. Donne jusqu’à {chi} de chi.'
    },
    tigersFury: {
      name: 'Fureur du tigre',
      desc: '+{crit} % de chances de Critique et +{speed} % de vitesse d’attaque.'
    },
    mountainPalm: {
      name: 'Paume de la montagne',
      desc: 'Dépense tout ton chi : une paume géante tombe pour {dmg} % de dégâts de Dextérité, +{per} % par chi, et renverse les ennemis.'
    },
    sharpNote: {
      name: 'Note aiguë',
      desc: 'Une note aiguë pour {dmg} % de dégâts de Charisme. L’ennemi inflige {weaken} % de dégâts en moins pendant {dur} s.'
    },
    stagePresence: {
      name: 'Présence scénique',
      desc: 'Tes compétences coûtent {mana} % de mana en moins, et tu te déplaces {move} % plus vite.'
    },
    marchingSong: {
      name: 'Chant de marche',
      desc: 'Un chant pendant {dur} s : toi et tes alliés à {radius} m bougez {move} % et attaquez {speed} % plus vite.'
    },
    lullaby: {
      name: 'Berceuse',
      desc: 'Un air doux en cône : chaque ennemi qu’il atteint s’endort pendant {dur} s.'
    },
    longRefrain: {
      name: 'Long refrain',
      desc: 'Tes chants durent {pct} % plus longtemps.'
    },
    balladOfValor: {
      name: 'Ballade de bravoure',
      desc: 'Un chant pendant {dur} s : toi et tes alliés à {radius} m infligez {dmg} % de dégâts en plus et gagnez {def} % de Défense.'
    },
    charmingSerenade: {
      name: 'Sérénade charmeuse',
      desc: 'Charme la cible et les ennemis à {radius} m : pendant {dur} s, ils se battent entre eux.'
    },
    virtuoso: {
      name: 'Virtuose',
      desc: 'Recharges {cdr} % plus courtes et +{critDmg} % de Dégâts critiques.'
    },
    hymnOfMending: {
      name: 'Hymne de guérison',
      desc: 'Retire les effets néfastes, puis pendant {dur} s, toi et tes alliés à {radius} m soignez {regen} % de santé par seconde.'
    },
    crescendo: {
      name: 'Crescendo',
      desc: 'Une onde sonore à {radius} m : {dmg} % de dégâts de Charisme, +{per} % pour chaque chant que tu joues.'
    },
    standingOvation: {
      name: 'Ovation debout',
      desc: '+{dmg} % de dégâts, et tu subis {reduce} % de dégâts en moins.'
    },
    grandFinale: {
      name: 'Grand final',
      desc: 'Joue tout pendant {dur} s (+{buff} % de vitesse, dégâts, Défense), puis un dernier accord : {dmg} % de Charisme, ennemis charmés.'
    }
  },
  slot: {
    main: 'Main principale',
    off: 'Main secondaire',
    head: 'Tête',
    body: 'Armure',
    hands: 'Mains',
    feet: 'Pieds',
    trinket: 'Babiole'
  },
  tier: {
    '7': 'Mythique',
    '1': 'Commun',
    '2': 'Peu commun',
    '3': 'Rare',
    '4': 'Épique',
    '5': 'Héroïque',
    '6': 'Légendaire'
  },
  weapon: {
    melee: 'Mêlée · attribut : {attr}',
    ranged: 'Distance · attribut : {attr}',
    magic: 'Magie · attribut : {attr}',
    hit: 'dégâts par coup',
    dps: '{n} par seconde'
  },
  source: {
    gift: "Trouvé dans le premier coffre de {zone}.",
    'siege': "Remporté lors du siège du Gué-du-Bastion.",
    'infernal': "Un jumeau infernal : trouvé dans {zone} envahi, ou forgé par un forgeron.",
    arena: 'Remporté au Colisée.',
    smith: 'Forgé dans une forge.',
    mob: '{zone} : butin des monstres.',
    chest: '{zone} : se trouve dans les coffres.',
    boss: '{zone} : butin du boss.',
    secret: '{zone} : caché dans un coffre secret.'
  },
  mod: {
    'demonBane': "+{n} % de dégâts contre les démons",
    'demonLeech': "{n} % des dégâts infligés aux démons vous soignent",
    'beastBane': "+{n} % de dégâts contre les bêtes mythiques",
    'fireWard': "{n} % de dégâts de feu subis en moins",
    'shadowWard': "{n} % de dégâts d'ombre subis en moins",
    'demonWard': "{n} % de dégâts des démons en moins",
    'pylonBreaker': "+{n} % de dégâts contre les pylônes démoniaques",
    'glassFinder': "{n} % de chances qu'un démon tué laisse du verre démoniaque en plus",
    'waterWalk': "L'eau ne vous ralentit pas",
    str: '+{n} Force',
    dex: '+{n} Dextérité',
    int: '+{n} Intelligence',
    end: '+{n} Endurance',
    skl: '+{n} Technique',
    cha: '+{n} Charisme',
    allAttrs: '+{n} à tous les attributs',
    strOrDex: '+{n} Force ou Dextérité, selon la plus élevée',
    armor: '{n} Armure',
    armorPct: '+{n} % d’Armure',
    armorFromStr: 'Armure issue de la Force : +{n} %',
    block: '+{n} % de chances de Blocage',
    dodge: '+{n} % d’Esquive',
    damageReduction: '+{n} % de réduction des dégâts',
    physReduction: '{n} % de dégâts physiques subis en moins',
    maxHp: '+{n} Santé max',
    maxHpPct: '+{n} % de Santé max',
    maxMana: '+{n} Mana max',
    hpRegen: '+{n} Santé par seconde',
    stunDurationCut: 'Les étourdissements que tu subis durent {n} % moins longtemps',
    damagePct: '+{n} % de dégâts infligés',
    critChance: '+{n} % de chances de Critique',
    critDamage: '+{n} % de dégâts Critiques',
    spellCrit: '+{n} % de chances de Critique des sorts',
    attackSpeed: '+{n} % de vitesse d’attaque',
    moveSpeed: '+{n} % de vitesse de déplacement',
    cdr: 'Recharges {n} % plus courtes',
    manaDiscount: 'Les sorts coûtent {n} % de mana en moins',
    lifesteal: '+{n} % de vol de vie sur tous les dégâts',
    physLifesteal: '+{n} % de vol de vie sur les coups physiques',
    lifeDrainPct: 'Le drain de vie est {n} % plus puissant',
    bossDamage: '+{n} % de dégâts contre les boss',
    backstab: '+{n} % de dégâts dans le dos',
    minionDamage: 'Les sbires infligent +{n} % de dégâts',
    minionAttackSpeed: 'Les sbires attaquent {n} % plus vite',
    minionHp: 'Les sbires ont +{n} % de santé',
    burnOnHit: 'Les attaques appliquent une Brûlure de {n} dégâts',
    freezeOnHit: 'Les attaques ont {n} % de chances de geler',
    pierce: 'Les tirs transpercent {n} ennemis de plus',
    critCooldown: 'Les coups critiques réduisent toutes les recharges de {n} s',
    extraBlastEvery: 'Une décharge d’énergie en plus tous les {n} tirs',
    reflectOnBlock: 'Un blocage renvoie {n} dégâts',
    fatalSave: 'Des dégâts mortels te rendent à la place invulnérable pendant {n} s (une fois toutes les 120 s)',
    knockbackImmune: 'Insensible au recul',
    heatBuildCut: 'La chaleur monte {n} % moins vite',
    heatDissipation: 'La chaleur retombe {n} % plus vite',
    flaskDamage: 'Fiole sanguine inflige +{n} % de dégâts',
    igniteBonus: 'Les sorts de feu brûlent {n} % plus fort',
    stealthy: 'Pas silencieux : les ennemis te repèrent de {n} % moins loin',
    fortitude: 'Les gros coups accordent un bouclier de {n} % de santé',
    evasionHaste: 'Une esquive accorde {n} % de Hâte',
    cauterize: 'Les ennemis en feu t’infligent {n} % de dégâts en moins',
    pyromaniac: 'Les sorts critiques réduisent les recharges de feu de {n} s',
    tribute: 'Les sbires encaissent {n} % de tes dégâts',
    timeDistort: '{n} % des dégâts subis sont retardés',
    entropy: 'Lancer un sort réduit les recharges de {n} %',
    bloodToMana: '{n} % des dégâts physiques subis reviennent en mana',
    bleedHeal: 'Frapper un ennemi qui saigne rend {n} % de santé',
    overheatCrit: '+{n} % de dégâts Critiques en surchauffe',
    lowHealthDamage: 'Jusqu\'à +{n}% de dégâts à mesure que ta santé baisse',
    heatArmor: '{n}% de dégâts subis en moins tant que la chaleur est à moitié ou plus',
    crumble: '+{n}% de dégâts contre les ennemis ralentis, renversés ou pétrifiés',
    lastStand: '{n}% de dégâts subis en moins sous 30% de santé',
    wildfire: 'Un ennemi en feu qui tombe embrase les ennemis à {n} m autour',
    loyalty: 'Un serviteur tombé te soigne de {n}% de santé',
    chillOnHit: 'Les coups normaux ralentissent de {n}% pendant 2 s',
    chillDamage: '+{n}% de dégâts contre les ennemis ralentis ou gelés',
    healPower: 'Les soins que tu reçois sont {n}% plus forts',
    packDamage: '+{n}% de dégâts par compagnon en vie (jusqu\'à 4)',
    reactionDamage: 'Les réactions élémentaires sont {n}% plus fortes',
    soulRise: 'Les ennemis vaincus ont {n}% de chances de se relever en esprit à ton service',
    chiOnHit: 'Les attaques ont {n}% de chances de générer du chi',
    songLength: 'Les chants durent {n}% plus longtemps'
  },
  item: {
    'chimeraMane': { 'name': "Crinière de chimère" },
    'triFang': { 'name': "Triple-Croc" },
    'warchiefsLongbowGun': { 'name': "Arc-fusil du chef de guerre" },
    'hoofbreakerGreaves': { 'name': "Jambières brise-sabots" },
    'eyeOfTheDeep': { 'name': "Œil des profondeurs" },
    'beamSplitter': { 'name': "Fend-rayon" },
    'riddleCrown': { 'name': "Couronne-énigme" },
    'sandglassWand': { 'name': "Baguette du sablier" },
    'leviathanScale': { 'name': "Écaille de Léviathan" },
    'tidecallerStaff': { 'name': "Bâton de l'appel des marées" },
    'hydraScaleGauntlets': { 'name': "Gantelets en écailles d'hydre" },
    'manyHeadedFlail': { 'name': "Fléau aux mille têtes" },
    'heartOfTheElderDragon': { 'name': "Cœur du Dragon ancestral" },
    'dragonboneGreatsword': { 'name': "Espadon en os de dragon" },
    'bastionBanner': { 'name': "Bannière du Bastion" },
    'wallwardensPlate': { 'name': "Harnois du gardien des remparts" },
    'gatebreaker': { 'name': "Brise-porte" },
    'crownOfTheLastBastion': { 'name': "Couronne du dernier Bastion" },
    heartOfTheArena: {
      name: 'Cœur de l’Arène'
    },
    mantleOfTheUndefeated: {
      name: 'Cuirasse de l’Invaincu'
    },
    crimsonBulwark: {
      name: 'Rempart Écarlate'
    },
    sandstriderGreaves: {
      name: 'Jambières du Coureur des sables'
    },
    gripsOfTheGladiator: {
      name: 'Gantelets du Gladiateur'
    },
    laurelOfTheVictor: {
      name: 'Laurier du Vainqueur'
    },
    smithMasterMithrilGreaves: {
      name: 'Jambières de mithril de maître'
    },
    smithMasterAdamantGreaves: {
      name: 'Jambières d\'adamantite de maître'
    },
    smithMasterAetheriteGreaves: {
      name: 'Jambières d\'éthérite de maître'
    },
    smithMithrilGreaves: {
      name: 'Jambières de mithril'
    },
    smithAdamantGreaves: {
      name: 'Jambières d\'adamantite'
    },
    smithAetheriteGreaves: {
      name: 'Jambières d\'éthérite'
    },
    smithMasterMithrilPlate: {
      name: 'Plastron de mithril de maître'
    },
    smithMasterAdamantPlate: {
      name: 'Plastron d\'adamantite de maître'
    },
    smithMasterAetheritePlate: {
      name: 'Plastron d\'éthérite de maître'
    },
    smithMithrilPlate: {
      name: 'Plastron de mithril'
    },
    smithAdamantPlate: {
      name: 'Plastron d\'adamantite'
    },
    smithAetheritePlate: {
      name: 'Plastron d\'éthérite'
    },
    smithMasterMithrilHelm: {
      name: 'Casque de mithril de maître'
    },
    smithMasterAdamantHelm: {
      name: 'Casque d\'adamantite de maître'
    },
    smithMasterAetheriteHelm: {
      name: 'Casque d\'éthérite de maître'
    },
    smithMithrilHelm: {
      name: 'Casque de mithril'
    },
    smithAdamantHelm: {
      name: 'Casque d\'adamantite'
    },
    smithAetheriteHelm: {
      name: 'Casque d\'éthérite'
    },
    smithMasterMithrilShield: {
      name: 'Bouclier de mithril de maître'
    },
    smithMasterAdamantShield: {
      name: 'Bouclier d\'adamantite de maître'
    },
    smithMasterAetheriteShield: {
      name: 'Bouclier d\'éthérite de maître'
    },
    smithMithrilShield: {
      name: 'Bouclier de mithril'
    },
    smithAdamantShield: {
      name: 'Bouclier d\'adamantite'
    },
    smithAetheriteShield: {
      name: 'Bouclier d\'éthérite'
    },
    smithMasterMithrilHammer: {
      name: 'Marteau de mithril de maître'
    },
    smithMasterAdamantHammer: {
      name: 'Marteau d\'adamantite de maître'
    },
    smithMasterAetheriteHammer: {
      name: 'Marteau d\'éthérite de maître'
    },
    smithMithrilHammer: {
      name: 'Marteau de mithril'
    },
    smithAdamantHammer: {
      name: 'Marteau d\'adamantite'
    },
    smithAetheriteHammer: {
      name: 'Marteau d\'éthérite'
    },
    smithMasterMithrilSword: {
      name: 'Épée de mithril de maître'
    },
    smithMasterAdamantSword: {
      name: 'Épée d\'adamantite de maître'
    },
    smithMasterAetheriteSword: {
      name: 'Épée d\'éthérite de maître'
    },
    smithMithrilSword: {
      name: 'Épée de mithril'
    },
    smithAdamantSword: {
      name: 'Épée d\'adamantite'
    },
    smithAetheriteSword: {
      name: 'Épée d\'éthérite'
    },
    smithMasterGoldGreaves: {
      name: 'Jambières d’or de maître'
    },
    smithGoldGreaves: {
      name: 'Jambières d’or'
    },
    smithMasterGoldPlate: {
      name: 'Plastron d’or de maître'
    },
    smithGoldPlate: {
      name: 'Plastron d’or'
    },
    smithMasterGoldHelm: {
      name: 'Casque d’or de maître'
    },
    smithGoldHelm: {
      name: 'Casque d’or'
    },
    smithMasterGoldShield: {
      name: 'Bouclier d’or de maître'
    },
    smithGoldShield: {
      name: 'Bouclier d’or'
    },
    smithMasterGoldHammer: {
      name: 'Marteau d’or de maître'
    },
    smithGoldHammer: {
      name: 'Marteau d’or'
    },
    smithMasterGoldSword: {
      name: 'Épée d’or de maître'
    },
    smithGoldSword: {
      name: 'Épée d’or'
    },
    smithMasterSilverGreaves: {
      name: 'Jambières d’argent de maître'
    },
    smithSilverGreaves: {
      name: 'Jambières d’argent'
    },
    smithMasterSilverPlate: {
      name: 'Plastron d’argent de maître'
    },
    smithSilverPlate: {
      name: 'Plastron d’argent'
    },
    smithMasterSilverHelm: {
      name: 'Casque d’argent de maître'
    },
    smithSilverHelm: {
      name: 'Casque d’argent'
    },
    smithMasterSilverShield: {
      name: 'Bouclier d’argent de maître'
    },
    smithSilverShield: {
      name: 'Bouclier d’argent'
    },
    smithMasterSilverHammer: {
      name: 'Marteau d’argent de maître'
    },
    smithSilverHammer: {
      name: 'Marteau d’argent'
    },
    smithMasterSilverSword: {
      name: 'Épée d’argent de maître'
    },
    smithSilverSword: {
      name: 'Épée d’argent'
    },
    smithMasterIronGreaves: {
      name: 'Jambières de fer de maître'
    },
    smithIronGreaves: {
      name: 'Jambières de fer'
    },
    smithMasterIronPlate: {
      name: 'Plastron de fer de maître'
    },
    smithIronPlate: {
      name: 'Plastron de fer'
    },
    smithMasterIronHelm: {
      name: 'Casque de fer de maître'
    },
    smithIronHelm: {
      name: 'Casque de fer'
    },
    smithMasterIronShield: {
      name: 'Bouclier de fer de maître'
    },
    smithIronShield: {
      name: 'Bouclier de fer'
    },
    smithMasterIronHammer: {
      name: 'Marteau de fer de maître'
    },
    smithIronHammer: {
      name: 'Marteau de fer'
    },
    smithMasterIronSword: {
      name: 'Épée de fer de maître'
    },
    smithMasterDexIronSword: {
      name: 'Dague en fer de maître · DEX'
    },
    smithDexIronSword: {
      name: 'Dague en fer · DEX'
    },
    smithMasterDexIronHammer: {
      name: 'Rapière en fer de maître · DEX'
    },
    smithDexIronHammer: {
      name: 'Rapière en fer · DEX'
    },
    smithMasterDexIronShield: {
      name: 'Rondache en fer de maître · DEX'
    },
    smithDexIronShield: {
      name: 'Rondache en fer · DEX'
    },
    smithMasterDexIronHelm: {
      name: 'Capuche en fer de maître · DEX'
    },
    smithDexIronHelm: {
      name: 'Capuche en fer · DEX'
    },
    smithMasterDexIronPlate: {
      name: 'Pourpoint en fer de maître · DEX'
    },
    smithDexIronPlate: {
      name: 'Pourpoint en fer · DEX'
    },
    smithMasterDexIronGreaves: {
      name: 'Bottes en fer de maître · DEX'
    },
    smithDexIronGreaves: {
      name: 'Bottes en fer · DEX'
    },
    smithMasterDexSilverSword: {
      name: 'Dague en argent de maître · DEX'
    },
    smithDexSilverSword: {
      name: 'Dague en argent · DEX'
    },
    smithMasterDexSilverHammer: {
      name: 'Rapière en argent de maître · DEX'
    },
    smithDexSilverHammer: {
      name: 'Rapière en argent · DEX'
    },
    smithMasterDexSilverShield: {
      name: 'Rondache en argent de maître · DEX'
    },
    smithDexSilverShield: {
      name: 'Rondache en argent · DEX'
    },
    smithMasterDexSilverHelm: {
      name: 'Capuche en argent de maître · DEX'
    },
    smithDexSilverHelm: {
      name: 'Capuche en argent · DEX'
    },
    smithMasterDexSilverPlate: {
      name: 'Pourpoint en argent de maître · DEX'
    },
    smithDexSilverPlate: {
      name: 'Pourpoint en argent · DEX'
    },
    smithMasterDexSilverGreaves: {
      name: 'Bottes en argent de maître · DEX'
    },
    smithDexSilverGreaves: {
      name: 'Bottes en argent · DEX'
    },
    smithMasterDexGoldSword: {
      name: 'Dague en or de maître · DEX'
    },
    smithDexGoldSword: {
      name: 'Dague en or · DEX'
    },
    smithMasterDexGoldHammer: {
      name: 'Rapière en or de maître · DEX'
    },
    smithDexGoldHammer: {
      name: 'Rapière en or · DEX'
    },
    smithMasterDexGoldShield: {
      name: 'Rondache en or de maître · DEX'
    },
    smithDexGoldShield: {
      name: 'Rondache en or · DEX'
    },
    smithMasterDexGoldHelm: {
      name: 'Capuche en or de maître · DEX'
    },
    smithDexGoldHelm: {
      name: 'Capuche en or · DEX'
    },
    smithMasterDexGoldPlate: {
      name: 'Pourpoint en or de maître · DEX'
    },
    smithDexGoldPlate: {
      name: 'Pourpoint en or · DEX'
    },
    smithMasterDexGoldGreaves: {
      name: 'Bottes en or de maître · DEX'
    },
    smithDexGoldGreaves: {
      name: 'Bottes en or · DEX'
    },
    smithMasterDexMithrilSword: {
      name: 'Dague en mithril de maître · DEX'
    },
    smithMasterDexAdamantSword: {
      name: 'Dague en adamantite de maître · DEX'
    },
    smithMasterDexAetheriteSword: {
      name: 'Dague en éthérite de maître · DEX'
    },
    smithDexMithrilSword: {
      name: 'Dague en mithril · DEX'
    },
    smithDexAdamantSword: {
      name: 'Dague en adamantite · DEX'
    },
    smithDexAetheriteSword: {
      name: 'Dague en éthérite · DEX'
    },
    smithMasterDexMithrilHammer: {
      name: 'Rapière en mithril de maître · DEX'
    },
    smithMasterDexAdamantHammer: {
      name: 'Rapière en adamantite de maître · DEX'
    },
    smithMasterDexAetheriteHammer: {
      name: 'Rapière en éthérite de maître · DEX'
    },
    smithDexMithrilHammer: {
      name: 'Rapière en mithril · DEX'
    },
    smithDexAdamantHammer: {
      name: 'Rapière en adamantite · DEX'
    },
    smithDexAetheriteHammer: {
      name: 'Rapière en éthérite · DEX'
    },
    smithMasterDexMithrilShield: {
      name: 'Rondache en mithril de maître · DEX'
    },
    smithMasterDexAdamantShield: {
      name: 'Rondache en adamantite de maître · DEX'
    },
    smithMasterDexAetheriteShield: {
      name: 'Rondache en éthérite de maître · DEX'
    },
    smithDexMithrilShield: {
      name: 'Rondache en mithril · DEX'
    },
    smithDexAdamantShield: {
      name: 'Rondache en adamantite · DEX'
    },
    smithDexAetheriteShield: {
      name: 'Rondache en éthérite · DEX'
    },
    smithMasterDexMithrilHelm: {
      name: 'Capuche en mithril de maître · DEX'
    },
    smithMasterDexAdamantHelm: {
      name: 'Capuche en adamantite de maître · DEX'
    },
    smithMasterDexAetheriteHelm: {
      name: 'Capuche en éthérite de maître · DEX'
    },
    smithDexMithrilHelm: {
      name: 'Capuche en mithril · DEX'
    },
    smithDexAdamantHelm: {
      name: 'Capuche en adamantite · DEX'
    },
    smithDexAetheriteHelm: {
      name: 'Capuche en éthérite · DEX'
    },
    smithMasterDexMithrilPlate: {
      name: 'Pourpoint en mithril de maître · DEX'
    },
    smithMasterDexAdamantPlate: {
      name: 'Pourpoint en adamantite de maître · DEX'
    },
    smithMasterDexAetheritePlate: {
      name: 'Pourpoint en éthérite de maître · DEX'
    },
    smithDexMithrilPlate: {
      name: 'Pourpoint en mithril · DEX'
    },
    smithDexAdamantPlate: {
      name: 'Pourpoint en adamantite · DEX'
    },
    smithDexAetheritePlate: {
      name: 'Pourpoint en éthérite · DEX'
    },
    smithMasterDexMithrilGreaves: {
      name: 'Bottes en mithril de maître · DEX'
    },
    smithMasterDexAdamantGreaves: {
      name: 'Bottes en adamantite de maître · DEX'
    },
    smithMasterDexAetheriteGreaves: {
      name: 'Bottes en éthérite de maître · DEX'
    },
    smithDexMithrilGreaves: {
      name: 'Bottes en mithril · DEX'
    },
    smithDexAdamantGreaves: {
      name: 'Bottes en adamantite · DEX'
    },
    smithDexAetheriteGreaves: {
      name: 'Bottes en éthérite · DEX'
    },
    smithMasterIntIronSword: {
      name: 'Baguette en fer de maître · INT'
    },
    smithIntIronSword: {
      name: 'Baguette en fer · INT'
    },
    smithMasterIntIronHammer: {
      name: 'Bâton en fer de maître · INT'
    },
    smithIntIronHammer: {
      name: 'Bâton en fer · INT'
    },
    smithMasterIntIronShield: {
      name: 'Grimoire en fer de maître · INT'
    },
    smithIntIronShield: {
      name: 'Grimoire en fer · INT'
    },
    smithMasterIntIronHelm: {
      name: 'Diadème en fer de maître · INT'
    },
    smithIntIronHelm: {
      name: 'Diadème en fer · INT'
    },
    smithMasterIntIronPlate: {
      name: 'Robe en fer de maître · INT'
    },
    smithIntIronPlate: {
      name: 'Robe en fer · INT'
    },
    smithMasterIntIronGreaves: {
      name: 'Bottes en fer de maître · INT'
    },
    smithIntIronGreaves: {
      name: 'Bottes en fer · INT'
    },
    smithMasterIntSilverSword: {
      name: 'Baguette en argent de maître · INT'
    },
    smithIntSilverSword: {
      name: 'Baguette en argent · INT'
    },
    smithMasterIntSilverHammer: {
      name: 'Bâton en argent de maître · INT'
    },
    smithIntSilverHammer: {
      name: 'Bâton en argent · INT'
    },
    smithMasterIntSilverShield: {
      name: 'Grimoire en argent de maître · INT'
    },
    smithIntSilverShield: {
      name: 'Grimoire en argent · INT'
    },
    smithMasterIntSilverHelm: {
      name: 'Diadème en argent de maître · INT'
    },
    smithIntSilverHelm: {
      name: 'Diadème en argent · INT'
    },
    smithMasterIntSilverPlate: {
      name: 'Robe en argent de maître · INT'
    },
    smithIntSilverPlate: {
      name: 'Robe en argent · INT'
    },
    smithMasterIntSilverGreaves: {
      name: 'Bottes en argent de maître · INT'
    },
    smithIntSilverGreaves: {
      name: 'Bottes en argent · INT'
    },
    smithMasterIntGoldSword: {
      name: 'Baguette en or de maître · INT'
    },
    smithIntGoldSword: {
      name: 'Baguette en or · INT'
    },
    smithMasterIntGoldHammer: {
      name: 'Bâton en or de maître · INT'
    },
    smithIntGoldHammer: {
      name: 'Bâton en or · INT'
    },
    smithMasterIntGoldShield: {
      name: 'Grimoire en or de maître · INT'
    },
    smithIntGoldShield: {
      name: 'Grimoire en or · INT'
    },
    smithMasterIntGoldHelm: {
      name: 'Diadème en or de maître · INT'
    },
    smithIntGoldHelm: {
      name: 'Diadème en or · INT'
    },
    smithMasterIntGoldPlate: {
      name: 'Robe en or de maître · INT'
    },
    smithIntGoldPlate: {
      name: 'Robe en or · INT'
    },
    smithMasterIntGoldGreaves: {
      name: 'Bottes en or de maître · INT'
    },
    smithIntGoldGreaves: {
      name: 'Bottes en or · INT'
    },
    smithMasterIntMithrilSword: {
      name: 'Baguette en mithril de maître · INT'
    },
    smithMasterIntAdamantSword: {
      name: 'Baguette en adamantite de maître · INT'
    },
    smithMasterIntAetheriteSword: {
      name: 'Baguette en éthérite de maître · INT'
    },
    smithIntMithrilSword: {
      name: 'Baguette en mithril · INT'
    },
    smithIntAdamantSword: {
      name: 'Baguette en adamantite · INT'
    },
    smithIntAetheriteSword: {
      name: 'Baguette en éthérite · INT'
    },
    smithMasterIntMithrilHammer: {
      name: 'Bâton en mithril de maître · INT'
    },
    smithMasterIntAdamantHammer: {
      name: 'Bâton en adamantite de maître · INT'
    },
    smithMasterIntAetheriteHammer: {
      name: 'Bâton en éthérite de maître · INT'
    },
    smithIntMithrilHammer: {
      name: 'Bâton en mithril · INT'
    },
    smithIntAdamantHammer: {
      name: 'Bâton en adamantite · INT'
    },
    smithIntAetheriteHammer: {
      name: 'Bâton en éthérite · INT'
    },
    smithMasterIntMithrilShield: {
      name: 'Grimoire en mithril de maître · INT'
    },
    smithMasterIntAdamantShield: {
      name: 'Grimoire en adamantite de maître · INT'
    },
    smithMasterIntAetheriteShield: {
      name: 'Grimoire en éthérite de maître · INT'
    },
    smithIntMithrilShield: {
      name: 'Grimoire en mithril · INT'
    },
    smithIntAdamantShield: {
      name: 'Grimoire en adamantite · INT'
    },
    smithIntAetheriteShield: {
      name: 'Grimoire en éthérite · INT'
    },
    smithMasterIntMithrilHelm: {
      name: 'Diadème en mithril de maître · INT'
    },
    smithMasterIntAdamantHelm: {
      name: 'Diadème en adamantite de maître · INT'
    },
    smithMasterIntAetheriteHelm: {
      name: 'Diadème en éthérite de maître · INT'
    },
    smithIntMithrilHelm: {
      name: 'Diadème en mithril · INT'
    },
    smithIntAdamantHelm: {
      name: 'Diadème en adamantite · INT'
    },
    smithIntAetheriteHelm: {
      name: 'Diadème en éthérite · INT'
    },
    smithMasterIntMithrilPlate: {
      name: 'Robe en mithril de maître · INT'
    },
    smithMasterIntAdamantPlate: {
      name: 'Robe en adamantite de maître · INT'
    },
    smithMasterIntAetheritePlate: {
      name: 'Robe en éthérite de maître · INT'
    },
    smithIntMithrilPlate: {
      name: 'Robe en mithril · INT'
    },
    smithIntAdamantPlate: {
      name: 'Robe en adamantite · INT'
    },
    smithIntAetheritePlate: {
      name: 'Robe en éthérite · INT'
    },
    smithMasterIntMithrilGreaves: {
      name: 'Bottes en mithril de maître · INT'
    },
    smithMasterIntAdamantGreaves: {
      name: 'Bottes en adamantite de maître · INT'
    },
    smithMasterIntAetheriteGreaves: {
      name: 'Bottes en éthérite de maître · INT'
    },
    smithIntMithrilGreaves: {
      name: 'Bottes en mithril · INT'
    },
    smithIntAdamantGreaves: {
      name: 'Bottes en adamantite · INT'
    },
    smithIntAetheriteGreaves: {
      name: 'Bottes en éthérite · INT'
    },
    smithMasterSklIronSword: {
      name: 'Pistolet en fer de maître · TEC'
    },
    smithSklIronSword: {
      name: 'Pistolet en fer · TEC'
    },
    smithMasterSklIronHammer: {
      name: 'Fusil en fer de maître · TEC'
    },
    smithSklIronHammer: {
      name: 'Fusil en fer · TEC'
    },
    smithMasterSklIronShield: {
      name: 'Batterie en fer de maître · TEC'
    },
    smithSklIronShield: {
      name: 'Batterie en fer · TEC'
    },
    smithMasterSklIronHelm: {
      name: 'Bonnet en fer de maître · TEC'
    },
    smithSklIronHelm: {
      name: 'Bonnet en fer · TEC'
    },
    smithMasterSklIronPlate: {
      name: 'Harnais en fer de maître · TEC'
    },
    smithSklIronPlate: {
      name: 'Harnais en fer · TEC'
    },
    smithMasterSklIronGreaves: {
      name: 'Bottes en fer de maître · TEC'
    },
    smithSklIronGreaves: {
      name: 'Bottes en fer · TEC'
    },
    smithMasterSklSilverSword: {
      name: 'Pistolet en argent de maître · TEC'
    },
    smithSklSilverSword: {
      name: 'Pistolet en argent · TEC'
    },
    smithMasterSklSilverHammer: {
      name: 'Fusil en argent de maître · TEC'
    },
    smithSklSilverHammer: {
      name: 'Fusil en argent · TEC'
    },
    smithMasterSklSilverShield: {
      name: 'Batterie en argent de maître · TEC'
    },
    smithSklSilverShield: {
      name: 'Batterie en argent · TEC'
    },
    smithMasterSklSilverHelm: {
      name: 'Bonnet en argent de maître · TEC'
    },
    smithSklSilverHelm: {
      name: 'Bonnet en argent · TEC'
    },
    smithMasterSklSilverPlate: {
      name: 'Harnais en argent de maître · TEC'
    },
    smithSklSilverPlate: {
      name: 'Harnais en argent · TEC'
    },
    smithMasterSklSilverGreaves: {
      name: 'Bottes en argent de maître · TEC'
    },
    smithSklSilverGreaves: {
      name: 'Bottes en argent · TEC'
    },
    smithMasterSklGoldSword: {
      name: 'Pistolet en or de maître · TEC'
    },
    smithSklGoldSword: {
      name: 'Pistolet en or · TEC'
    },
    smithMasterSklGoldHammer: {
      name: 'Fusil en or de maître · TEC'
    },
    smithSklGoldHammer: {
      name: 'Fusil en or · TEC'
    },
    smithMasterSklGoldShield: {
      name: 'Batterie en or de maître · TEC'
    },
    smithSklGoldShield: {
      name: 'Batterie en or · TEC'
    },
    smithMasterSklGoldHelm: {
      name: 'Bonnet en or de maître · TEC'
    },
    smithSklGoldHelm: {
      name: 'Bonnet en or · TEC'
    },
    smithMasterSklGoldPlate: {
      name: 'Harnais en or de maître · TEC'
    },
    smithSklGoldPlate: {
      name: 'Harnais en or · TEC'
    },
    smithMasterSklGoldGreaves: {
      name: 'Bottes en or de maître · TEC'
    },
    smithSklGoldGreaves: {
      name: 'Bottes en or · TEC'
    },
    smithMasterSklMithrilSword: {
      name: 'Pistolet en mithril de maître · TEC'
    },
    smithMasterSklAdamantSword: {
      name: 'Pistolet en adamantite de maître · TEC'
    },
    smithMasterSklAetheriteSword: {
      name: 'Pistolet en éthérite de maître · TEC'
    },
    smithSklMithrilSword: {
      name: 'Pistolet en mithril · TEC'
    },
    smithSklAdamantSword: {
      name: 'Pistolet en adamantite · TEC'
    },
    smithSklAetheriteSword: {
      name: 'Pistolet en éthérite · TEC'
    },
    smithMasterSklMithrilHammer: {
      name: 'Fusil en mithril de maître · TEC'
    },
    smithMasterSklAdamantHammer: {
      name: 'Fusil en adamantite de maître · TEC'
    },
    smithMasterSklAetheriteHammer: {
      name: 'Fusil en éthérite de maître · TEC'
    },
    smithSklMithrilHammer: {
      name: 'Fusil en mithril · TEC'
    },
    smithSklAdamantHammer: {
      name: 'Fusil en adamantite · TEC'
    },
    smithSklAetheriteHammer: {
      name: 'Fusil en éthérite · TEC'
    },
    smithMasterSklMithrilShield: {
      name: 'Batterie en mithril de maître · TEC'
    },
    smithMasterSklAdamantShield: {
      name: 'Batterie en adamantite de maître · TEC'
    },
    smithMasterSklAetheriteShield: {
      name: 'Batterie en éthérite de maître · TEC'
    },
    smithSklMithrilShield: {
      name: 'Batterie en mithril · TEC'
    },
    smithSklAdamantShield: {
      name: 'Batterie en adamantite · TEC'
    },
    smithSklAetheriteShield: {
      name: 'Batterie en éthérite · TEC'
    },
    smithMasterSklMithrilHelm: {
      name: 'Bonnet en mithril de maître · TEC'
    },
    smithMasterSklAdamantHelm: {
      name: 'Bonnet en adamantite de maître · TEC'
    },
    smithMasterSklAetheriteHelm: {
      name: 'Bonnet en éthérite de maître · TEC'
    },
    smithSklMithrilHelm: {
      name: 'Bonnet en mithril · TEC'
    },
    smithSklAdamantHelm: {
      name: 'Bonnet en adamantite · TEC'
    },
    smithSklAetheriteHelm: {
      name: 'Bonnet en éthérite · TEC'
    },
    smithMasterSklMithrilPlate: {
      name: 'Harnais en mithril de maître · TEC'
    },
    smithMasterSklAdamantPlate: {
      name: 'Harnais en adamantite de maître · TEC'
    },
    smithMasterSklAetheritePlate: {
      name: 'Harnais en éthérite de maître · TEC'
    },
    smithSklMithrilPlate: {
      name: 'Harnais en mithril · TEC'
    },
    smithSklAdamantPlate: {
      name: 'Harnais en adamantite · TEC'
    },
    smithSklAetheritePlate: {
      name: 'Harnais en éthérite · TEC'
    },
    smithMasterSklMithrilGreaves: {
      name: 'Bottes en mithril de maître · TEC'
    },
    smithMasterSklAdamantGreaves: {
      name: 'Bottes en adamantite de maître · TEC'
    },
    smithMasterSklAetheriteGreaves: {
      name: 'Bottes en éthérite de maître · TEC'
    },
    smithSklMithrilGreaves: {
      name: 'Bottes en mithril · TEC'
    },
    smithSklAdamantGreaves: {
      name: 'Bottes en adamantite · TEC'
    },
    smithSklAetheriteGreaves: {
      name: 'Bottes en éthérite · TEC'
    },
    smithMasterChaIronSword: {
      name: 'Sceptre en fer de maître · CHA'
    },
    smithChaIronSword: {
      name: 'Sceptre en fer · CHA'
    },
    smithMasterChaIronHammer: {
      name: 'Bannière en fer de maître · CHA'
    },
    smithChaIronHammer: {
      name: 'Bannière en fer · CHA'
    },
    smithMasterChaIronShield: {
      name: 'Codex en fer de maître · CHA'
    },
    smithChaIronShield: {
      name: 'Codex en fer · CHA'
    },
    smithMasterChaIronHelm: {
      name: 'Couronne en fer de maître · CHA'
    },
    smithChaIronHelm: {
      name: 'Couronne en fer · CHA'
    },
    smithMasterChaIronPlate: {
      name: 'Tabard en fer de maître · CHA'
    },
    smithChaIronPlate: {
      name: 'Tabard en fer · CHA'
    },
    smithMasterChaIronGreaves: {
      name: 'Bottes en fer de maître · CHA'
    },
    smithChaIronGreaves: {
      name: 'Bottes en fer · CHA'
    },
    smithMasterChaSilverSword: {
      name: 'Sceptre en argent de maître · CHA'
    },
    smithChaSilverSword: {
      name: 'Sceptre en argent · CHA'
    },
    smithMasterChaSilverHammer: {
      name: 'Bannière en argent de maître · CHA'
    },
    smithChaSilverHammer: {
      name: 'Bannière en argent · CHA'
    },
    smithMasterChaSilverShield: {
      name: 'Codex en argent de maître · CHA'
    },
    smithChaSilverShield: {
      name: 'Codex en argent · CHA'
    },
    smithMasterChaSilverHelm: {
      name: 'Couronne en argent de maître · CHA'
    },
    smithChaSilverHelm: {
      name: 'Couronne en argent · CHA'
    },
    smithMasterChaSilverPlate: {
      name: 'Tabard en argent de maître · CHA'
    },
    smithChaSilverPlate: {
      name: 'Tabard en argent · CHA'
    },
    smithMasterChaSilverGreaves: {
      name: 'Bottes en argent de maître · CHA'
    },
    smithChaSilverGreaves: {
      name: 'Bottes en argent · CHA'
    },
    smithMasterChaGoldSword: {
      name: 'Sceptre en or de maître · CHA'
    },
    smithChaGoldSword: {
      name: 'Sceptre en or · CHA'
    },
    smithMasterChaGoldHammer: {
      name: 'Bannière en or de maître · CHA'
    },
    smithChaGoldHammer: {
      name: 'Bannière en or · CHA'
    },
    smithMasterChaGoldShield: {
      name: 'Codex en or de maître · CHA'
    },
    smithChaGoldShield: {
      name: 'Codex en or · CHA'
    },
    smithMasterChaGoldHelm: {
      name: 'Couronne en or de maître · CHA'
    },
    smithChaGoldHelm: {
      name: 'Couronne en or · CHA'
    },
    smithMasterChaGoldPlate: {
      name: 'Tabard en or de maître · CHA'
    },
    smithChaGoldPlate: {
      name: 'Tabard en or · CHA'
    },
    smithMasterChaGoldGreaves: {
      name: 'Bottes en or de maître · CHA'
    },
    smithChaGoldGreaves: {
      name: 'Bottes en or · CHA'
    },
    smithMasterChaMithrilSword: {
      name: 'Sceptre en mithril de maître · CHA'
    },
    smithMasterChaAdamantSword: {
      name: 'Sceptre en adamantite de maître · CHA'
    },
    smithMasterChaAetheriteSword: {
      name: 'Sceptre en éthérite de maître · CHA'
    },
    smithChaMithrilSword: {
      name: 'Sceptre en mithril · CHA'
    },
    smithChaAdamantSword: {
      name: 'Sceptre en adamantite · CHA'
    },
    smithChaAetheriteSword: {
      name: 'Sceptre en éthérite · CHA'
    },
    smithMasterChaMithrilHammer: {
      name: 'Bannière en mithril de maître · CHA'
    },
    smithMasterChaAdamantHammer: {
      name: 'Bannière en adamantite de maître · CHA'
    },
    smithMasterChaAetheriteHammer: {
      name: 'Bannière en éthérite de maître · CHA'
    },
    smithChaMithrilHammer: {
      name: 'Bannière en mithril · CHA'
    },
    smithChaAdamantHammer: {
      name: 'Bannière en adamantite · CHA'
    },
    smithChaAetheriteHammer: {
      name: 'Bannière en éthérite · CHA'
    },
    smithMasterChaMithrilShield: {
      name: 'Codex en mithril de maître · CHA'
    },
    smithMasterChaAdamantShield: {
      name: 'Codex en adamantite de maître · CHA'
    },
    smithMasterChaAetheriteShield: {
      name: 'Codex en éthérite de maître · CHA'
    },
    smithChaMithrilShield: {
      name: 'Codex en mithril · CHA'
    },
    smithChaAdamantShield: {
      name: 'Codex en adamantite · CHA'
    },
    smithChaAetheriteShield: {
      name: 'Codex en éthérite · CHA'
    },
    smithMasterChaMithrilHelm: {
      name: 'Couronne en mithril de maître · CHA'
    },
    smithMasterChaAdamantHelm: {
      name: 'Couronne en adamantite de maître · CHA'
    },
    smithMasterChaAetheriteHelm: {
      name: 'Couronne en éthérite de maître · CHA'
    },
    smithChaMithrilHelm: {
      name: 'Couronne en mithril · CHA'
    },
    smithChaAdamantHelm: {
      name: 'Couronne en adamantite · CHA'
    },
    smithChaAetheriteHelm: {
      name: 'Couronne en éthérite · CHA'
    },
    smithMasterChaMithrilPlate: {
      name: 'Tabard en mithril de maître · CHA'
    },
    smithMasterChaAdamantPlate: {
      name: 'Tabard en adamantite de maître · CHA'
    },
    smithMasterChaAetheritePlate: {
      name: 'Tabard en éthérite de maître · CHA'
    },
    smithChaMithrilPlate: {
      name: 'Tabard en mithril · CHA'
    },
    smithChaAdamantPlate: {
      name: 'Tabard en adamantite · CHA'
    },
    smithChaAetheritePlate: {
      name: 'Tabard en éthérite · CHA'
    },
    smithMasterChaMithrilGreaves: {
      name: 'Bottes en mithril de maître · CHA'
    },
    smithMasterChaAdamantGreaves: {
      name: 'Bottes en adamantite de maître · CHA'
    },
    smithMasterChaAetheriteGreaves: {
      name: 'Bottes en éthérite de maître · CHA'
    },
    smithChaMithrilGreaves: {
      name: 'Bottes en mithril · CHA'
    },
    smithChaAdamantGreaves: {
      name: 'Bottes en adamantite · CHA'
    },
    smithChaAetheriteGreaves: {
      name: 'Bottes en éthérite · CHA'
    },
    smithMasterEndIronSword: {
      name: 'Masse en fer de maître · END'
    },
    smithEndIronSword: {
      name: 'Masse en fer · END'
    },
    smithMasterEndIronHammer: {
      name: 'Hache en fer de maître · END'
    },
    smithEndIronHammer: {
      name: 'Hache en fer · END'
    },
    smithMasterEndIronShield: {
      name: 'Bouclier de fer de maître · END'
    },
    smithEndIronShield: {
      name: 'Bouclier de fer · END'
    },
    smithMasterEndIronHelm: {
      name: 'Casque de fer de maître · END'
    },
    smithEndIronHelm: {
      name: 'Casque de fer · END'
    },
    smithMasterEndIronPlate: {
      name: 'Plastron de fer de maître · END'
    },
    smithEndIronPlate: {
      name: 'Plastron de fer · END'
    },
    smithMasterEndIronGreaves: {
      name: 'Jambières de fer de maître · END'
    },
    smithEndIronGreaves: {
      name: 'Jambières de fer · END'
    },
    smithMasterEndSilverSword: {
      name: 'Masse en argent de maître · END'
    },
    smithEndSilverSword: {
      name: 'Masse en argent · END'
    },
    smithMasterEndSilverHammer: {
      name: 'Hache en argent de maître · END'
    },
    smithEndSilverHammer: {
      name: 'Hache en argent · END'
    },
    smithMasterEndSilverShield: {
      name: 'Bouclier d’argent de maître · END'
    },
    smithEndSilverShield: {
      name: 'Bouclier d’argent · END'
    },
    smithMasterEndSilverHelm: {
      name: 'Casque d’argent de maître · END'
    },
    smithEndSilverHelm: {
      name: 'Casque d’argent · END'
    },
    smithMasterEndSilverPlate: {
      name: 'Plastron d’argent de maître · END'
    },
    smithEndSilverPlate: {
      name: 'Plastron d’argent · END'
    },
    smithMasterEndSilverGreaves: {
      name: 'Jambières d’argent de maître · END'
    },
    smithEndSilverGreaves: {
      name: 'Jambières d’argent · END'
    },
    smithMasterEndGoldSword: {
      name: 'Masse en or de maître · END'
    },
    smithEndGoldSword: {
      name: 'Masse en or · END'
    },
    smithMasterEndGoldHammer: {
      name: 'Hache en or de maître · END'
    },
    smithEndGoldHammer: {
      name: 'Hache en or · END'
    },
    smithMasterEndGoldShield: {
      name: 'Bouclier d’or de maître · END'
    },
    smithEndGoldShield: {
      name: 'Bouclier d’or · END'
    },
    smithMasterEndGoldHelm: {
      name: 'Casque d’or de maître · END'
    },
    smithEndGoldHelm: {
      name: 'Casque d’or · END'
    },
    smithMasterEndGoldPlate: {
      name: 'Plastron d’or de maître · END'
    },
    smithEndGoldPlate: {
      name: 'Plastron d’or · END'
    },
    smithMasterEndGoldGreaves: {
      name: 'Jambières d’or de maître · END'
    },
    smithEndGoldGreaves: {
      name: 'Jambières d’or · END'
    },
    smithMasterEndMithrilSword: {
      name: 'Masse en mithril de maître · END'
    },
    smithMasterEndAdamantSword: {
      name: 'Masse en adamantite de maître · END'
    },
    smithMasterEndAetheriteSword: {
      name: 'Masse en éthérite de maître · END'
    },
    smithEndMithrilSword: {
      name: 'Masse en mithril · END'
    },
    smithEndAdamantSword: {
      name: 'Masse en adamantite · END'
    },
    smithEndAetheriteSword: {
      name: 'Masse en éthérite · END'
    },
    smithMasterEndMithrilHammer: {
      name: 'Hache en mithril de maître · END'
    },
    smithMasterEndAdamantHammer: {
      name: 'Hache en adamantite de maître · END'
    },
    smithMasterEndAetheriteHammer: {
      name: 'Hache en éthérite de maître · END'
    },
    smithEndMithrilHammer: {
      name: 'Hache en mithril · END'
    },
    smithEndAdamantHammer: {
      name: 'Hache en adamantite · END'
    },
    smithEndAetheriteHammer: {
      name: 'Hache en éthérite · END'
    },
    smithMasterEndMithrilShield: {
      name: 'Bouclier de mithril de maître · END'
    },
    smithMasterEndAdamantShield: {
      name: 'Bouclier d\'adamantite de maître · END'
    },
    smithMasterEndAetheriteShield: {
      name: 'Bouclier d\'éthérite de maître · END'
    },
    smithEndMithrilShield: {
      name: 'Bouclier de mithril · END'
    },
    smithEndAdamantShield: {
      name: 'Bouclier d\'adamantite · END'
    },
    smithEndAetheriteShield: {
      name: 'Bouclier d\'éthérite · END'
    },
    smithMasterEndMithrilHelm: {
      name: 'Casque de mithril de maître · END'
    },
    smithMasterEndAdamantHelm: {
      name: 'Casque d\'adamantite de maître · END'
    },
    smithMasterEndAetheriteHelm: {
      name: 'Casque d\'éthérite de maître · END'
    },
    smithEndMithrilHelm: {
      name: 'Casque de mithril · END'
    },
    smithEndAdamantHelm: {
      name: 'Casque d\'adamantite · END'
    },
    smithEndAetheriteHelm: {
      name: 'Casque d\'éthérite · END'
    },
    smithMasterEndMithrilPlate: {
      name: 'Plastron de mithril de maître · END'
    },
    smithMasterEndAdamantPlate: {
      name: 'Plastron d\'adamantite de maître · END'
    },
    smithMasterEndAetheritePlate: {
      name: 'Plastron d\'éthérite de maître · END'
    },
    smithEndMithrilPlate: {
      name: 'Plastron de mithril · END'
    },
    smithEndAdamantPlate: {
      name: 'Plastron d\'adamantite · END'
    },
    smithEndAetheritePlate: {
      name: 'Plastron d\'éthérite · END'
    },
    smithMasterEndMithrilGreaves: {
      name: 'Jambières de mithril de maître · END'
    },
    smithMasterEndAdamantGreaves: {
      name: 'Jambières d\'adamantite de maître · END'
    },
    smithMasterEndAetheriteGreaves: {
      name: 'Jambières d\'éthérite de maître · END'
    },
    smithEndMithrilGreaves: {
      name: 'Jambières de mithril · END'
    },
    smithEndAdamantGreaves: {
      name: 'Jambières d\'adamantite · END'
    },
    smithEndAetheriteGreaves: {
      name: 'Jambières d\'éthérite · END'
    },
    smithIronSword: {
      name: 'Épée de fer'
    },
    rustedShortsword: {
      name: 'Épée courte rouillée'
    },
    hedgeMagesHat: { name: "Chapeau du sorcier de haie" },
    denMothersRing: { name: "Anneau de la mère de la tanière" },
    sunfordBlade: {
      name: "Lame de Sunford"
    },
    apprenticeStaff: {
      name: 'Bâton d’apprenti'
    },
    scoutsHandgun: {
      name: 'Pistolet d’éclaireur'
    },
    ironBroadsword: {
      name: 'Épée large en fer'
    },
    vipinsStiletto: {
      name: 'Stylet de Vipin'
    },
    aetherCarbine: {
      name: 'Carabine à éther'
    },
    ashenGreatsword: {
      name: 'Espadon de cendre'
    },
    archmageWand: {
      name: 'Baguette d’archimage'
    },
    chronoBlade: {
      name: 'Lame chrono'
    },
    bloodForgedAxe: {
      name: 'Hache forgée dans le sang'
    },
    voidCannon: {
      name: 'Canon du Vide'
    },
    dragonSmasher: {
      name: 'Broyeur de dragons'
    },
    bladeOfTheUnbound: {
      name: 'Lame de l’Indomptable'
    },
    aetheriumDestroyer: {
      name: 'Destructeur d’éthérium'
    },
    woodenBuckler: {
      name: 'Rondache en bois'
    },
    tomeOfNovices: {
      name: 'Grimoire des novices'
    },
    ironShield: {
      name: 'Bouclier de fer'
    },
    syringeOfTheAdept: {
      name: 'Seringue de l’adepte'
    },
    aethericBattery: {
      name: 'Batterie éthérique'
    },
    aegisTowerShield: {
      name: 'Pavois de l’Égide'
    },
    orbOfEternalFlame: {
      name: 'Orbe de la flamme éternelle'
    },
    shieldOfTheFallen: {
      name: 'Bouclier des Déchus'
    },
    paddedTunic: {
      name: 'Tunique matelassée'
    },
    leatherDoublet: {
      name: 'Pourpoint de cuir'
    },
    chainmailVest: {
      name: 'Gilet de mailles'
    },
    scholarsRobe: {
      name: 'Robe d’érudit'
    },
    reinforcedPlate: {
      name: 'Plates renforcées'
    },
    assassinsGarb: {
      name: 'Tenue d’assassin'
    },
    chronoWeaverCloak: {
      name: 'Cape du Tisse-Temps'
    },
    bloodSoakedPlate: {
      name: 'Plates gorgées de sang'
    },
    exoArmorChassis: {
      name: 'Châssis d’exo-armure'
    },
    dragonscaleHauberk: {
      name: 'Haubert en écailles de dragon'
    },
    vestmentsOfSovereign: {
      name: 'Habits du Souverain'
    },
    armorOfTheTitan: {
      name: 'Armure du Titan'
    },
    quiltedCap: {
      name: 'Bonnet matelassé'
    },
    stalkersHood: {
      name: 'Capuche du traqueur'
    },
    ironcladHelm: {
      name: 'Heaume cuirassé'
    },
    seersCirclet: {
      name: 'Diadème du voyant'
    },
    wyrmguardGreathelm: {
      name: 'Grand heaume garde-wyrm'
    },
    hatOfTheStarweaver: {
      name: 'Chapeau du Tisse-Étoiles'
    },
    hideGloves: {
      name: 'Gants de cuir'
    },
    ironGauntlets: {
      name: 'Gantelets de fer'
    },
    emberweaveGloves: {
      name: 'Gants tissebraise'
    },
    duelistsGrips: {
      name: 'Poignes du duelliste'
    },
    voidforgedGauntlets: {
      name: 'Gantelets forgés dans le Vide'
    },
    gripsOfTheTempest: {
      name: 'Poignes de la tempête'
    },
    trailBoots: {
      name: 'Bottes de sentier'
    },
    pathfindersBoots: {
      name: 'Bottes de l’éclaireur'
    },
    forgeplateGreaves: {
      name: 'Jambières de forge'
    },
    mistwalkerBoots: {
      name: 'Bottes du marcheur de brume'
    },
    stormstrideGreaves: {
      name: 'Jambières du pas d’orage'
    },
    treadsOfTheHorizon: {
      name: 'Pas de l’horizon'
    },
    copperBand: {
      name: 'Anneau de cuivre'
    },
    ringOfMending: {
      name: 'Anneau de guérison'
    },
    bandOfSwiftness: {
      name: 'Anneau de célérité'
    },
    castersEmblem: {
      name: 'Emblème du lanceur de sorts'
    },
    infiltratorsCharm: {
      name: 'Charme de l’infiltré'
    },
    timekeepersHourglass: {
      name: 'Sablier du Gardien du temps'
    },
    oraclesHourglass: { name: 'Sablier de l\'Oracle' },
    ringOfTheVampyre: {
      name: 'Anneau du Vampyre'
    },
    sovereignsSignet: {
      name: 'Sceau du Souverain'
    },
    heraldsPin: {
      name: 'Broche du héraut'
    },
    hymnalOfTheRoad: {
      name: 'Hymnaire de la route'
    },
    shepherdsCrook: {
      name: 'Houlette du berger'
    },
    minstrelsHat: {
      name: 'Chapeau du ménestrel'
    },
    pilgrimsSandals: {
      name: 'Sandales du pèlerin'
    },
    falconersGloves: {
      name: 'Gants du fauconnier'
    },
    bellOfTheHerd: {
      name: 'Cloche du troupeau'
    },
    bannerOfTheHost: {
      name: 'Bannière de l\'armée'
    },
    heraldsTabard: {
      name: 'Tabard du héraut'
    },
    codexOfOaths: {
      name: 'Codex des serments'
    },
    crownOfTheRightfulKing: {
      name: 'Couronne du roi légitime'
    },
    scepterOfTheFirstKing: {
      name: 'Sceptre du premier roi'
    },
    pickpocketsKnife: {
      name: 'Couteau du pickpocket'
    },
    serpentsFang: {
      name: 'Croc de serpent'
    },
    phantomRapier: {
      name: 'Rapière fantôme'
    },
    fangOfTheWindless: {
      name: 'Croc du Sans-Vent'
    },
    roguesBuckler: {
      name: 'Targe du voleur'
    },
    venomVial: {
      name: 'Fiole de venin'
    },
    swiftguardBuckler: {
      name: 'Targe de la garde vive'
    },
    nightshadeFlask: {
      name: 'Flasque de belladone'
    },
    windveilTarge: {
      name: 'Rondache du voile de vent'
    },
    shadowdancersBuckler: {
      name: 'Targe du danseur d\'ombre'
    },
    scoutsBandana: {
      name: 'Bandana d\'éclaireur'
    },
    nightcowl: {
      name: 'Capuche de nuit'
    },
    shadowveilHood: {
      name: 'Capuche du voile d\'ombre'
    },
    windrunnersCap: {
      name: 'Casquette du coureur de vent'
    },
    maskOfTheSilentWind: {
      name: 'Masque du vent silencieux'
    },
    rangersJerkin: {
      name: 'Pourpoint de rôdeur'
    },
    nightstalkerLeathers: {
      name: 'Cuirs du traqueur nocturne'
    },
    windridersHarness: {
      name: 'Harnais du cavalier des vents'
    },
    mantleOfTheShadowDancer: {
      name: 'Manteau du danseur d\'ombre'
    },
    thiefsGloves: {
      name: 'Gants de voleur'
    },
    cutpurseGloves: {
      name: 'Gants de coupe-bourse'
    },
    glovesOfTheGale: {
      name: 'Gants de la bourrasque'
    },
    softSoledShoes: {
      name: 'Souliers à semelle souple'
    },
    catStepBoots: {
      name: 'Bottes pas de chat'
    },
    shadowstepBoots: {
      name: 'Bottes pas d\'ombre'
    },
    windstrideBoots: {
      name: 'Bottes foulée de vent'
    },
    luckyCoin: {
      name: 'Pièce porte-bonheur'
    },
    shadowBand: {
      name: 'Anneau d\'ombre'
    },
    sandglassOfTheSwift: {
      name: 'Sablier du preste'
    },
    talonCharm: {
      name: 'Amulette de serre'
    },
    windheart: {
      name: 'Cœur de vent'
    },
    ashwallHeater: {
      name: 'Écu de Murcendre'
    },
    wyrmhidePavise: {
      name: 'Pavois en peau de wyrm'
    },
    footmansKettleHat: {
      name: 'Chapeau de fer du fantassin'
    },
    ironbrowSallet: {
      name: 'Salade à sourcils de fer'
    },
    warlordsBarbute: {
      name: 'Barbute du seigneur de guerre'
    },
    helmOfTheSunderedThrone: {
      name: 'Heaume du trône brisé'
    },
    recruitsCuirass: {
      name: 'Cuirasse de recrue'
    },
    stonecuttersMitts: {
      name: 'Moufles du tailleur de pierre'
    },
    ashforgedGauntlets: {
      name: 'Gantelets forgés dans la cendre'
    },
    warbringerGauntlets: {
      name: 'Gantelets du porte-guerre'
    },
    titanfistGauntlets: {
      name: 'Gantelets poing-de-titan'
    },
    footmansGreaves: {
      name: 'Jambières du fantassin'
    },
    ironshodGreaves: {
      name: 'Jambières ferrées'
    },
    warlordsSabatons: {
      name: 'Solerets du seigneur de guerre'
    },
    greavesOfTheMountainfall: {
      name: 'Jambières de l\'éboulement'
    },
    sergeantsSignet: {
      name: 'Chevalière du sergent'
    },
    brawlersKnuckleRing: {
      name: 'Poing américain du bagarreur'
    },
    bloodiedWarMedal: {
      name: 'Médaille de guerre ensanglantée'
    },
    watchmansCudgel: {
      name: 'Gourdin du guetteur'
    },
    ironboundMace: {
      name: 'Masse cerclée de fer'
    },
    stonehideCleaver: {
      name: 'Fendoir en peau de pierre'
    },
    bulwarkMaul: {
      name: 'Maillet du rempart'
    },
    mountainsplitterAxe: {
      name: 'Hache fend-montagne'
    },
    everstandWarmace: {
      name: 'Masse de guerre inébranlable'
    },
    emberwallBastion: {
      name: 'Bastion du mur de braise'
    },
    stonewardenHelm: {
      name: 'Heaume du gardien de pierre'
    },
    colossusVisage: {
      name: 'Visage du colosse'
    },
    diggersGauntlets: {
      name: 'Gantelets du terrassier'
    },
    bastionGauntlets: {
      name: 'Gantelets du bastion'
    },
    glacierplateGauntlets: {
      name: 'Gantelets en plaques de glacier'
    },
    gauntletsOfEndlessVigil: {
      name: 'Gantelets de la veille éternelle'
    },
    hearthstoneCharm: {
      name: 'Amulette de pierre du foyer'
    },
    ironheartPendant: {
      name: 'Pendentif cœur-de-fer'
    },
    hedgewizardsWand: {
      name: 'Baguette du sorcier de haie'
    },
    frostglassStaff: {
      name: 'Bâton de verre de givre'
    },
    voidthreadWand: {
      name: 'Baguette de fil du vide'
    },
    staffOfTheStarlessSky: {
      name: 'Bâton du ciel sans étoiles'
    },
    studentsGrimoire: {
      name: 'Grimoire de l\'élève'
    },
    frostfireOrb: {
      name: 'Orbe de givre-feu'
    },
    orbOfTheUnwrittenHour: {
      name: 'Orbe de l\'heure non écrite'
    },
    apprenticesPointedCap: {
      name: 'Bonnet pointu de l\'apprenti'
    },
    sagesCirclet: {
      name: 'Diadème du sage'
    },
    cinderWizardsHat: {
      name: 'Chapeau du mage de cendre'
    },
    voidseerCirclet: {
      name: 'Diadème du voyant du vide'
    },
    apprenticesRobe: {
      name: 'Robe de l\'apprenti'
    },
    cinderthreadRobe: {
      name: 'Robe en fil de cendre'
    },
    voidwovenRobe: {
      name: 'Robe tissée de vide'
    },
    inkStainedGloves: {
      name: 'Gants tachés d\'encre'
    },
    spellthreadGloves: {
      name: 'Gants de fil de sort'
    },
    frostweaveGloves: {
      name: 'Gants de tissage de givre'
    },
    starlitGloves: {
      name: 'Gants étoilés'
    },
    glovesOfTheLastWord: {
      name: 'Gants du dernier mot'
    },
    scribesSlippers: {
      name: 'Pantoufles du scribe'
    },
    moonstepSlippers: {
      name: 'Pantoufles pas-de-lune'
    },
    emberstepBoots: {
      name: 'Bottes pas-de-braise'
    },
    voidwalkerBoots: {
      name: 'Bottes du marcheur du vide'
    },
    bootsOfTheWanderingStar: {
      name: 'Bottes de l\'étoile errante'
    },
    glowstonePendant: {
      name: 'Pendentif de pierre lumineuse'
    },
    scholarsSeal: {
      name: 'Sceau de l\'érudit'
    },
    eyeOfTheArchon: {
      name: 'Œil de l\'archonte'
    },
    cinderRepeater: {
      name: 'Répétiteur de cendre'
    },
    glacierMortar: {
      name: 'Mortier de poing glaciaire'
    },
    sparkCell: {
      name: 'Cellule d\'étincelles'
    },
    arcCapacitor: {
      name: 'Condensateur à arc'
    },
    aetherheartCell: {
      name: 'Cellule cœur-d\'éther'
    },
    marksmansVisor: {
      name: 'Visière du tireur d\'élite'
    },
    sharpshootersCap: {
      name: 'Casquette du tireur d\'élite'
    },
    gunnersHarness: {
      name: 'Harnais du canonnier'
    },
    steadyhandGloves: {
      name: 'Gants à main sûre'
    },
    gunsmithsGloves: {
      name: 'Gants de l\'armurier'
    },
    scrappersBoots: {
      name: 'Bottes du bagarreur'
    },
    sharpshooterBoots: {
      name: 'Bottes du tireur d\'élite'
    },
    firingLineBoots: {
      name: 'Bottes de ligne de tir'
    },
    steadyfootBoots: {
      name: 'Bottes pied-ferme'
    },
    aetherstepBoots: {
      name: 'Bottes pas-d\'éther'
    },
    bootsOfTheLastShot: {
      name: 'Bottes du dernier tir'
    },
    brassCartridgeCharm: {
      name: 'Amulette de cartouche en laiton'
    },
    deadEyeLens: {
      name: 'Lentille de l\'œil mort'
    },
    eagleEyeScope: {
      name: 'Lunette de l\'œil d\'aigle'
    },
    criersBaton: {
      name: 'Bâton du crieur'
    },
    droversStandard: {
      name: 'Étendard du bouvier'
    },
    marshalsSceptre: {
      name: 'Sceptre du maréchal'
    },
    balladBook: {
      name: 'Livre de ballades'
    },
    chronicleOfHeroes: {
      name: 'Chronique des héros'
    },
    psalterOfTheHost: {
      name: 'Psautier de l\'armée'
    },
    tomeOfEternalReign: {
      name: 'Tome du règne éternel'
    },
    heraldsCap: {
      name: 'Calot du héraut'
    },
    singersCirclet: {
      name: 'Diadème du chanteur'
    },
    diademOfTenThousandVoices: {
      name: 'Diadème des dix mille voix'
    },
    travelersWaistcoat: {
      name: 'Gilet du voyageur'
    },
    minstrelsMotley: {
      name: 'Habit bigarré du ménestrel'
    },
    troubadoursCoat: {
      name: 'Manteau du troubadour'
    },
    marshalsGreatcoat: {
      name: 'Grand manteau du maréchal'
    },
    buskersGloves: {
      name: 'Gants du saltimbanque'
    },
    drummersGloves: {
      name: 'Gants du tambour'
    },
    standardBearersGloves: {
      name: 'Gants du porte-étendard'
    },
    gildedParadeGloves: {
      name: 'Gants de parade dorés'
    },
    glovesOfTheCrownedHand: {
      name: 'Gants de la main couronnée'
    },
    wayfarersShoes: {
      name: 'Souliers du voyageur'
    },
    troubadourBoots: {
      name: 'Bottes du troubadour'
    },
    heraldsRidingBoots: {
      name: 'Bottes de cavalier du héraut'
    },
    paradeBoots: {
      name: 'Bottes de parade'
    },
    bootsOfTheLongProcession: {
      name: 'Bottes de la longue procession'
    },
    silverWhistle: {
      name: 'Sifflet d\'argent'
    },
    gatheringHorn: {
      name: 'Cor de ralliement'
    },
    heartOfTheMountain: {
      name: 'Cœur de la montagne'
    },
    ringOfAbsolutePower: {
      name: 'Anneau du pouvoir absolu'
    }
  },
  bag: {
    oreCount: '{ore} : {n}',
    noOre: 'Pas encore de minerai. Extrais les filons contre la roche, dans la nature.',
    equip: 'Équiper',
    unequip: 'Enlever',
    worn: 'Tu portes cet objet. Enlève-le pour le vendre.',
    versus: 'Comparé à {item}',
    hint: 'Touche un objet pour l’examiner. Touche-le encore, ou glisse-le sur un emplacement, pour l’équiper.',
    empty: 'Rien de ce genre dans le sac.',
    slotEmpty: '{slot} : vide',
    slotHolds: '{slot} : {item}',
    filter: {
      ore: 'Minerai',
      all: 'Tout',
      weapons: 'Armes',
      armor: 'Armures',
      trinkets: 'Babioles',
      herbs: 'Herbes'
    },
    sort: {
      slot: 'Type',
      tier: 'Qualité',
      level: 'Niveau'
    },
    sortBy: 'Trier par : {by}',
    noHerbs: 'Pas encore d’herbes. Elles poussent dans la nature : marche sur l’une d’elles pour la cueillir.',
    herbCount: '{plant} : {n}'
  },
  shop: {
    sale: "-{pct} % sur tout !",
    buy: 'Acheter',
    sell: 'Vendre',
    owned: 'Possédé',
    empty: 'Rien en rayon aujourd’hui.',
    goods: 'En vente',
    price: 'Prix',
    value: 'Ils paient',
    hint: 'Touche un objet sur l’étagère ou dans ton sac pour le poser sur la table, ou fais-le glisser jusque-là.',
    buyBack: 'Vendu aujourd’hui',
    buyBackOne: 'Racheter',
    deal: 'Marché conclu !',
    say: {
      buy: 'Bon choix. Prends-en soin, et il prendra soin de toi.',
      sell: 'Très bien. Quelqu’un en voudra.',
      back: 'Tu as changé d’avis ? Pas de souci, tiens.',
      poor: 'C’est un peu plus que ce que tu as sur toi, je le crains.'
    }
  },
  trainer: {
    learn: 'Apprendre',
    known: 'Apprise',
    friend: 'Remise de 20% pour les amis de cette faction : {faction}.',
    fee: 'Tarif',
    master: {
      button: 'Maîtriser {name}',
      done: 'Maîtrisée : elle agit deux fois plus fort.',
      skills: 'Apprends {n} compétences de cette classe pour en maîtriser une.',
      points: 'Plus de point de maîtrise dans cette classe (tu en gagnes un au niveau 25 et un au niveau 35).',
      left: 'Points de maîtrise restants dans cette classe : {n}. Une compétence maîtrisée agit deux fois plus fort.',
      mark: 'Maîtrisée'
    },
    rank: {
      label: 'Rang {n}',
      up: 'Monter de rang',
      effect: '+{effect} % d’effet, −{cd} % de recharge',
      max: 'Rang maximal',
      level: 'Le rang {n} demande le niveau {lvl}.'
    },
    hint: 'Choisis une leçon. Un bord vert signifie que tu peux l’apprendre maintenant.',
    block: {
      'trial': "Tu n'as pas réussi l'épreuve de cette classe.",
      'parents': "Apprends d'abord une compétence de {a} et une de {b}.",
      level: 'Ton niveau est trop bas.',
      attrs: 'Tes attributs sont trop bas.',
      gold: 'Pas assez d’or.'
    }
  },
  healer: {
    talk: 'Assieds-toi et repose-toi un moment. Tes fioles sont de nouveau pleines. Je peux te vendre une ceinture plus grande, si tu veux.',
    note: 'Tu emportes {n} potions dans chaque zone.',
    buy: 'Une fiole de plus · {n}',
    full: 'Ta ceinture ne peut pas en porter plus.',
    belt: 'Ceinture de potions',
    slotTitle: 'Ceinture agrandie',
    slotBought: 'Un emplacement de flasque en plus : tu emportes désormais {n} potions de soin dans chaque zone, et tu peux garder {n} potions de mana.',
    mana: {
      title: 'Potions de mana',
      note: 'En stock : {n} sur {max}. Elles restent avec toi entre les visites.',
      buy: 'Une potion de mana · {n}',
      full: 'Ton stock est plein.'
    }
  },
  faction: {
    order: 'L’Ordre de Fer',
    syndicate: 'Le Syndicat des Cendres',
    circle: 'Le Cercle de l’Éther'
  },
  npc: {
    weaponyLandfill: { name: "Weapony Landfill", talk: "Que des armes magiques, à moins quarante pour cent. Les gobelins ne s'en servaient plus." },
    caravanGuard: { name: "Garde de la caravane" },
    woodsTrader: { name: "Marchand ambulant" },
    'mysteriousWanderer': { 'name': "Vagabond mystérieux" },
    'fairPip': { 'name': "Pip" },
    'fairBess': { 'name': "La vieille Bess" },
    'fairHob': { 'name': "Hob" },
    sunkenPriest: { name: "Le Prêtre Englouti" },
    'fortHale': {
      'name': "Capitaine Hale",
    },
    'fortMara': {
      'name': "Doyenne Mara",
    },
    'scoutWren': {
      'name': "Éclaireuse Wren",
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
      name: 'Sœur Aurelle'
    },
    freedPeddler: {
      talk: 'Tout ce qu\'il faut au voyageur. Presque neuf, en général.',
      name: 'Odo Marrow'
    },
    plainsMiner: {
      name: 'Brann Pioche-Vive'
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
      name: 'Pip le Vagabond',
      talk: 'Longue route, bourse légère ? J’ai un peu de tout.'
    },
    sunfordSmith: {
      name: 'Bram le Forgeron',
      talk: 'De l’acier simple, des prix honnêtes. Prends ton temps.'
    },
    sunfordPeddler: {
      name: 'Tilly la Colporteuse',
      talk: 'Bagues, porte-bonheur, bricoles. Celui-là porte peut-être même chance.'
    },
    trainerAegis: {
      name: 'Ser Aldric'
    },
    trainerPyro: {
      name: 'Ember Wren'
    },
    elderMara: {
      name: 'Doyenne Mara'
    },
    sunfordHealer: {
      name: 'Sœur Lune'
    },
    goblinTrader: {
      name: 'Grik le Marchand',
      talk: 'Ma famille a fait ça. Bon travail, prix juste.'
    },
    captainHale: {
      name: 'Capitaine Hale'
    },
    oakArmorer: {
      name: 'Odo l’Armurier',
      talk: 'La moitié de mon stock est partie sur le rempart. Prends ce qui reste, si ça te va.'
    },
    oakMasterArmorer: {
      name: 'Maître Odo',
      talk: 'Les belles plaques sont sorties. Tu as largement mérité d’y jeter un œil.'
    },
    oakWeapons: {
      name: 'Senna Blades',
      talk: 'Tranchant, bien équilibré, prix correct. Ne touche pas aux lames.'
    },
    trainerShadow: {
      name: 'Le Murmure'
    },
    trainerSovereign: {
      name: 'Seigneur Castellan'
    },
    oakHealer: {
      name: 'Frère Fenn'
    },
    blackMarket: {
      name: 'Le Receleur',
      talk: 'Pas de questions, dans les deux sens. Le Syndicat prend sa part.'
    },
    trainerBlood: {
      name: 'Docteur Sangrel'
    },
    syndicateBoss: {
      name: 'Madame Ash'
    },
    forgemaster: {
      name: 'Maître-forgeron Dorn'
    },
    ironWeapons: {
      name: 'Hilda Hammerhand',
      talk: 'Tout est forgé par des nains. Si une pièce casse, je veux savoir comment.'
    },
    ironAetherWorks: {
      name: 'Voss le Bricoleur',
      talk: 'Tout vient de l’étude du noyau. Attention, la plupart sont chargés.'
    },
    ironArmor: {
      name: 'Garrun Ironside',
      talk: 'Des armures sur les présentoirs, des bagues dans le plateau.'
    },
    ironOrderArmor: {
      name: 'Intendant de l’Ordre',
      talk: 'Prends ce qu’il te faut. L’Ordre s’occupe des siens.'
    },
    trainerGeo: {
      name: 'Vieux Pied-de-Pierre'
    },
    trainerAether: {
      name: 'Pim le Mécanicien'
    },
    ironHealer: {
      name: 'Mère Brynja'
    },
    exiledSovereign: {
      name: 'Seigneur Castellan, en exil'
    },
    trainerChrono: {
      name: 'Le Gardien des Heures'
    },
    mayorBrenna: {
      name: 'Maire Brenna Quill'
    },
    sbHealer: {
      name: 'Frère Ansel'
    },
    sbArmorer: {
      name: 'Greta Ironvein',
      talk: 'De l’acier des montagnes, aux prix du fleuve. Tape sur ce que tu veux.'
    },
    sbWeapons: {
      name: 'Corvin Ashby',
      talk: 'Les Belles Lames d’Ashby. Chaque tranchant poli à la main. La mienne.'
    },
    sbJeweler: {
      name: 'Tam Marlow',
      talk: 'Bagues, amulettes, pierres porte-bonheur. Tout est vrai. Enfin, presque tout.'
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
      name: 'Seigneur Percival Ashcombe'
    },
    sbMasterGeo: {
      name: 'Grand-mère Tova Deeproot'
    },
    sbMasterAether: {
      name: 'Professeur Quint Sprocket'
    },
    sbMasterChrono: {
      name: 'Gardien de l’Horloge Selwyn'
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
      talk: 'Des pièces rares, pour des amis rares. Ne touche à rien avec de la confiture sur les doigts.'
    },
    sbFence: {
      name: 'Mirela Thorne',
      talk: 'De belles armures, sans questions. Bon, très peu de questions.'
    },
    sbMasterWindrunner: {
      name: 'Sefa Galewing'
    },
    sbMasterFrostwarden: {
      name: 'Halvard Rimeheart'
    },
    sbMasterLightbringer: {
      name: 'Sœur Auriel Dawnmere'
    },
    sbMasterBeastcaller: {
      name: 'Le vieux Rowan Thistlefoot'
    },
    sbMasterElementalist: {
      name: 'Magistra Iris Fourwinds'
    },
    sbMasterSoulwarden: {
      name: 'Gardienne Odalys Lanternlight'
    },
    sbMasterIronmonk: {
      name: 'Maître Oru Stillwater'
    },
    sbMasterBard: {
      name: 'Lark Merriweather'
    }
  },
  quest: {
    'banditChief': { 'title': "L'offre du chef des bandits", 'free': { 'label': "Libérer les maîtres." }, 'deal': { 'label': "Les vendre au Syndicat pour 750 pièces d’or." } },
    final: 'Ce choix est définitif.',
    needsRep: 'Réputation {n} requise : {faction}',
    gold: '+{n} pièces d’or',
    goblinKing: {
      title: 'Le Roi gobelin',
      slay: {
        label: 'Mettre fin à son règne.'
      },
      pact: {
        label: 'Proposer un pacte de commerce avec Sunford.'
      },
      ransom: {
        label: 'Prendre son trésor et lui laisser sa couronne.'
      }
    },
    siege: {
      title: 'Le Siège d’Oakhaven',
      defend: {
        label: 'Défendre Oakhaven.'
      },
      betray: {
        label: 'Ouvrir la porte au Syndicat.'
      }
    },
    core: {
      title: 'Le Cœur d’Ironhold',
      destroy: {
        label: 'Briser le noyau.'
      },
      study: {
        label: 'Le confier au Cercle pour étude.'
      },
      sell: {
        label: 'Le vendre au Syndicat.'
      }
    },
    oracle: {
      title: 'L’Oracle noyé',
      free: {
        label: 'Briser ses chaînes.'
      },
      slay: {
        label: 'Prendre le sablier qu’elle garde.'
      }
    },
    dragon: {
      title: 'Le Dragon du Vide',
      slay: {
        label: 'Tuer le dragon.'
      },
      pact: {
        label: 'Sceller un pacte contre l’Archidémon.'
      }
    },
    throne: {
      title: 'Le Trône vide',
      order: {
        label: 'Donner le trône à l’Ordre de Fer.'
      },
      syndicate: {
        label: 'Donner le trône au Syndicat des Cendres.'
      },
      circle: {
        label: 'Donner le trône au Cercle de l’Éther.'
      },
      shatter: {
        label: 'Briser le trône.'
      },
      claim: {
        label: 'T’y asseoir.'
      }
    }
  },
  dlg: {
    // ── The Mysterious Wanderer (afterplay phase 10) ──
    'mysteriousWanderer': {
      'hello': { '1': "Bien. Tu as fait ce que peu ont jamais fait. Je l'ai senti de l'autre côté de la faille.", '2': "J'enseigne les vieilles voies qui unissent deux écoles. Seulement à ceux qui les méritent." },
      'sealed': { '1': "Tu l'as scellée. Dommage, d'une certaine façon. J'aimais la vue." },
      'ajar': { '1': "Tu l'as laissée entrouverte. Audacieux. Les démons te garderont vif." },
      'again': { '1': "Te revoilà. La route est longue, mais tu la marches bien." },
      'train': { '1': "Montre-moi les deux moitiés de ce que tu es, et j'en ferai une seule." },
      'trial': { 'say': "De quelles épreuves parles-tu ?", '1': "Une porte tenue sans une égratignure. Un dragon tué sans une chute. Cinq forges infernales et cinq victoires d'affilée.", '2': "La mort du Léviathan, et une manche parfaite à l'hydre. Chacune ouvre une porte que je peux te montrer." },
      'who': { '1': "Un vagabond. Je longeais la faille avant la naissance de ton grand-père. Les noms s'usent." },
      'trainBack': { '1': "Entraîne-toi. Deux écoles se battent avant de s'entendre." },
      'bye': { '1': "Marche prudemment. Je serai là, jusqu'à ce que je n'y sois plus." }
    },
    'fairPip': {
      'hello': { '1': "Approchez ! Neuf tonneaux, une bande d'imps et un maillet. Renvoyez-les au fond !", '2': "Les imps sortent des tonneaux. Frappes-en vingt avant que le sable ne s'écoule.", '3': "Laisse les imps en armure dorée, ils coûtent une vie. Trois victoires d'affilée et le gros lot est à toi." },
      'again': { '1': "Encore envie de taper ? Prends le maillet !" },
      'play': { '1': "Maillet levé ! Les voilà !" },
      'who': { '1': "Pip, chasseur d'imps de métier. Ceux-là, je les ai attrapés moi-même. Ils mordent." },
      'playBack': { '1': "Ha ! Quel vacarme ! Encore ?" },
      'bye': { '1': "Garde le bras souple !" }
    },
    'fairBess': {
      'hello': { '1': "Cinq anneaux, trois têtes, et aucune ne mord. Je l'ai sculptée moi-même, alors attention à la peinture.", '2': "Maintiens pour l'élan, relâche pour lancer. Une tête ne prend l'anneau que lorsqu'elle passe au milieu.", '3': "Chaque tête enchaînée compte un de plus. Encercle les cinq et je paie comme il faut." },
      'again': { '1': "Tu reviens tenter ta chance contre ma vieille fille ?" },
      'play': { '1': "Voici tes anneaux. Lance en douceur, mon petit." },
      'who': { '1': "Quarante ans sur les routes des foires. L'hydre est venue avec la guerre. Ça semblait de circonstance." },
      'playBack': { '1': "Pas mal. Feu mon mari lançait plus mal." },
      'bye': { '1': "Attention à la peinture en sortant." }
    },
    'fairHob': {
      'hello': { '1': "Oh. Bonjour. Tu veux faire un bras de fer ? J'irai doucement. J'essaierai.", '2': "Pousse quand l'anneau rejoint le cercle. À contretemps, tu glisses.", '3': "Des bras forts aident. Bats-moi trois fois d'affilée et le Maître de forge te fera une remise." },
      'again': { '1': "Encore une manche ? Personne ne revient jamais pour une autre manche." },
      'play': { '1': "Le coude sur la table. Prêt quand tu veux." },
      'who': { '1': "Je suis l'apprenti du Maître de forge. Il dit que je ne connais pas ma propre force." },
      'playBack': { '1': "Beau match. J'aurai mal au bras demain. Sans doute." },
      'bye': { '1': "Reviens vite. La forge est bien silencieuse." }
    },
    // ── The Breaking (the afterplay, B0–B5) ──
    'story': {
      forge: { back: { '1': "Ma forge brûle de nouveau, plus fort que jamais. Le fer démoniaque fond bien.", '2': "Apporte-moi ce que tu trouves là-bas. Je sais le forger infernal, maintenant." } },
      oracle: { lens: { '1': "Tu m'as libérée autrefois. Maintenant, je vois pour toi. Prends ma Lentille.", '2': "Regarde au travers, et la carte te montrera où guettent les grandes bêtes." } },
      priest: { lens: { '1': "L'Oracle n'est plus, alors je garde son temple. Le Sphinx gardait ceci.", '2': "Sa Lentille. Regarde au travers, et la carte te montrera où guettent les grandes bêtes." } },
      herbs: { scale: { '1': "Une écaille du Léviathan ! Légère comme une feuille, et elle flotte.", '2': "Porte-la, et les hauts-fonds te porteront comme la terre ferme." } },
      ghost: { key: { '1': "Tiens, celui qui a pris mon trône. Tu as tué mon Hydre. Bien.", '2': "Prends sa clé de feu. Le cœur de la faille brûle, et seul le feu l'ouvre." } },
      syndicate: { key: { '1': "L'Hydre est morte ? Alors sa clé de feu revient à qui paie. Ou à toi, j'imagine.", '2': "Elle ouvre le cœur de la faille. Va la fermer, avant qu'elle ne dévore mes affaires." } },
      sealed: {
        sealed: { '1': "Ainsi la faille fut scellée, et le monde commença à guérir.", '2': "Les villes furent rebâties, des chansons furent écrites, et un nom était dans toutes." },
        ajar: { '1': "Ainsi la faille resta entrouverte, et le monde apprit à vivre à ses côtés.", '2': "Les murs restèrent gardés, le colisée resta bruyant, et le héros resta prêt." },
      },
      'rift': {
        'scream': {
          '1': "Le Seigneur du Néant tombe, et la faille derrière lui hurle.",
          '2': "Ce n'était pas son trône. C'était sa cage, et il en était le couvercle.",
          '3': "Maintenant la faille est ouverte, et tout ce que le néant endormait se réveille.",
        },
      },
      'wren': {
        'found': {
          '1': "Te voilà ! Je suis Wren, éclaireuse. Je t'ai cherché partout.",
          '2': "Sunford brûle. Tous ceux qui ont pu fuir sont allés à Gué-du-Bastion.",
          '3': "C'est le vieux fort sur la route des Rocs de Cendre. Vite, ils ont besoin de toi.",
        },
      },
    },
    'scoutWren': {
      sealed: { '1': "Le dragon n'est plus ! Les routes semblent déjà plus légères." },
      'hello': {
        '1': "Tu es venu ! Je le savais. Bienvenue à Gué-du-Bastion.",
        '2': "J'éclaire les routes pour le capitaine. Demande-moi où sont les ennuis.",
        '1__f': "Tu es venue ! Je le savais. Bienvenue à Gué-du-Bastion.",
      },
      'again': {
        '1': "Déjà de retour ? Les routes ne vont pas s'éclairer toutes seules.",
      },
      'who': {
        '1': "Wren. Je portais les messages du guet de Sunford, avant que Sunford brûle.",
      },
      'rumor': {
        'plains': {
          '1': "Des démons tiennent la route des plaines de Sunford. Les maîtres de Sunford sont bloqués derrière.",
        },
        'hollows': {
          '1': "Les Cavernes gobelines grouillent de chiens infernaux. Nettoie-les, et Sunford pourra rentrer chez lui.",
        },
        'woods': {
          '1': "Une chose à trois têtes chasse dans le Bois Murmurants. L'herboriste s'y cache.",
        },
        'outskirts': {
          '1': "Des centaures parcourent les Abords d’Oakhaven. S'ils atteignent nos murs, il faudra chaque épée.",
        },
        'siege': {
          '1': "Leur horde est brisée, mais d'autres se rassemblent. Le capitaine prépare les murs.",
        },
      },
      'bye': {
        '1': "Surveille les routes. Je les surveille aussi.",
      },
    },
    'fortHale': {
      sealed: { '1': "Le dragon est mort. Je n'aurais jamais cru vivre assez pour le voir. Merci." },
      'siegeBack': { '1': "Pas encore ? Repose-toi, alors. Les remparts t’attendront." },
      'bell': { '1': "À la porte, alors. Dis-moi avec quelle force on la tient." },
      'hello': {
        '1': "Tu as réussi. Bien. Il nous faut chaque épée, plus que jamais.",
        '2': "Bienvenue à Gué-du-Bastion. De vieux murs, mais les seuls encore debout.",
      },
      'road': {
        '1': "La route de Sunford est de nouveau ouverte. Ses gens sont à l'abri derrière nos murs.",
      },
      'herbs': {
        '1': "L'herboriste est revenue, avec ses herbes. L'infirmerie peut respirer.",
      },
      'siege': {
        '1': "Tu as brisé les centaures. Mais une plus grande armée arrive, et elle vise ces murs.",
      },
      'again': {
        '1': "Toujours debout. Les murs, les hommes, et moi.",
      },
      'fort': {
        '1': "Un vieux fort frontalier. Vide pendant cinquante ans, jusqu'à ce que le ciel se déchire.",
        '2': "C'est désormais le dernier refuge entre les plaines et les montagnes.",
        'say': "Quel est cet endroit ?",
      },
      'rumor': {
        'road': {
          '1': "Nettoie les Plaines et les Cavernes. Les gens de Sunford y sont piégés.",
        },
        'woods': {
          '1': "L'herboriste est dans le Bois Murmurants, avec une bête à trois têtes. Sois sur tes gardes.",
        },
        'centaurs': {
          '1': "Des centaures aux Abords d’Oakhaven. Brise leur horde avant qu'elle nous atteigne.",
        },
        'siege': {
          '1': "Repose-toi. Quand la cloche du siège sonnera, je te voudrai sur le mur.",
        },
      },
      'bye': {
        '1': "Garde ton épée à portée de main.",
      },
    },
    'fortMara': {
      sealed: { '1': "Tu as réussi, petit. Chacun de nous te doit un foyer." },
      'siegeBack': { '1': "Repose-toi un peu, mon enfant. La cloche sonnera de nouveau." },
      'bell': { '1': "Les murs du capitaine sont à moi de garder, maintenant. Choisis comment nous les tiendrons." },
      'hello': {
        '1': "Mon enfant ! Tu es vivant. Quand Sunford a brûlé, j'ai craint le pire.",
        '2': "Nous voilà invités dans un fort de soldats, vieilles femmes comprises.",
        '1__f': "Mon enfant ! Tu es vivante. Quand Sunford a brûlé, j'ai craint le pire.",
      },
      'command': {
        '1': "Le capitaine Hale est tombé avec Oakhaven. Le fort écoute donc une vieille doyenne.",
      },
      'home': {
        '1': "Sunford se reconstruit ! Les premiers toits sont posés. J'en pleurerais.",
      },
      'again': {
        '1': "Toujours là, mon enfant. Je compte encore les têtes.",
      },
      'town': {
        '1': "Des démons sont tombés du ciel nocturne. Nous avons fui avec ce que nous pouvions porter.",
        '2': "Certains ne s'en sont pas sortis. Ramène les autres, si tu peux.",
        'say': "Qu'est-il arrivé à Sunford ?",
      },
      'rumor': {
        'road': {
          '1': "Nos maîtres sont encore sur la route de Sunford. Amène-les ici, mon enfant.",
        },
        'woods': {
          '1': "L'herboriste est partie au Bois Murmurants cueillir des herbes, et n'est jamais revenue.",
        },
        'centaurs': {
          '1': "Des cavaliers aux Abords d’Oakhaven. Des sabots comme le tonnerre, chaque nuit.",
        },
        'siege': {
          '1': "Les murs seront bientôt mis à l'épreuve. Je le sens dans mes vieux os.",
        },
      },
      'bye': {
        '1': "Va prudemment, mon enfant.",
      },
    },
    intro: {
      crossing: { 1: 'Chaque route de ce monde mène à un carrefour… et chaque carrefour est une bataille.' },
      hero: { 1: 'Des champs de Sunford, un jeune héros partit.' },
      fire: { 1: 'Le feu répondit à l’appel. L’acier apprit un nouveau nom.' },
      foes: { 1: 'Rois gobelins, jarls du givre, un dragon du vide… et l’Archidémon.' },
      begin: { 1: 'Ta légende commence maintenant.' }
    },
    frostDisciple: {
      bye: {
        '1': 'Reste au chaud.'
      },
      who: {
        '2': 'Les forges d’Ironhold sont chaudes. Je me plais ici.',
        '1': 'Je chassais dans la toundra. Ils m’ont mis en cage tout un hiver.'
      },
      trainBack: {
        '1': 'Entraîne-toi. Le froid est patient. Sois-le aussi.'
      },
      ready: {
        weak: {
          '1': 'Pas encore. Plus de force dans le bras, et dans l’esprit.'
        },
        able: {
          '1__f': 'Tu es prête. Leçon suivante.',
          '1': 'Tu es prêt. Leçon suivante.'
        },
        strong: {
          '1__f': 'Tu es plus forte que je ne l’étais. Prends ce qu’il te faut.',
          '1': 'Tu es plus fort que je ne l’étais. Prends ce qu’il te faut.'
        }
      },
      class: {
        say: 'Qu’est-ce qu’un Gardien du givre ?',
        '2': 'La Force pour la lame. L’Intelligence pour le givre.',
        '1': 'Refroidis-les, gèle-les, puis brise la glace.'
      },
      train: {
        '1': 'Reste immobile. Laisse le froid venir à toi. Puis renvoie-le.'
      },
      again: {
        '1': 'Tu reviens. Bien.'
      },
      hello: {
        '2': 'Ivor Hask. Halvard Rimeheart m’a enseigné le givre. Je l’enseigne maintenant, ici.',
        '1': 'Libre. Bien. Le froid ne m’a pas eu, et eux non plus.'
      }
    },
    windDisciple: {
      bye: {
        '1': 'Garde l’œil sur le vent.'
      },
      who: {
        '2': 'Dis à Sefa que je suis vivant, tu veux ? Elle s’inquiète.',
        '1': 'J’étais en route pour Silverbridge quand les Rocs m’ont attrapé.'
      },
      trainBack: {
        '1': 'Va t’entraîner. Quelque part où il y a du vent.'
      },
      ready: {
        weak: {
          '1': 'Pas encore. Gagne en vitesse d’abord, puis reviens.'
        },
        able: {
          '1__f': 'Tu es prête pour la suivante. Regarde bien.',
          '1': 'Tu es prêt pour la suivante. Regarde bien.'
        },
        strong: {
          '1': 'Tu es plus rapide que moi maintenant. Prends ce que tu veux.'
        }
      },
      class: {
        say: 'Que fait un Coureur des vents ?',
        '2': 'La Dextérité pour des pieds vifs. La Technique pour que chaque flèche touche.',
        '1': 'Courir, tirer, courir encore. Ne sois jamais là où ils visent.'
      },
      train: {
        '1': 'Pieds écartés. Expire. Laisse le vent la porter.'
      },
      again: {
        '1': 'Salut ! Le vent est bon aujourd’hui. On s’entraîne ?'
      },
      hello: {
        '2': 'Kestrel Vane. Sefa Galewing m’a appris l’arc. Je peux t’apprendre ce qu’elle m’a appris.',
        '1': 'Tu m’as sorti de là ! Je te dois tout. Enfin, beaucoup.'
      }
    },
    freedFarmers: {
      bye: {
        '1': 'Fais attention à toi.'
      },
      who: {
        '2': 'Oakhaven nous a accueillis. On le lui rend en pain.',
        '1': 'Des bandits nous ont enlevés de notre champ et laissés pourrir dans les bois.'
      },
      favorDone: {
        say: 'Les loups ne vous embêteront plus.',
        '2': 'Prends ça. Ce n’est pas grand-chose, mais c’est honnête.',
        '1': 'Des nuits calmes, enfin. On va pouvoir dormir.'
      },
      waiting: {
        say: 'À propos de ces loups…',
        '1': 'Les loups rôdent encore. On les a entendus cette nuit.'
      },
      favor: {
        say: 'Je peux aider en quelque chose ?',
        '2': 'Tu pourrais les éclaircir un peu ? Huit, ça devrait leur servir de leçon.',
        '1': 'Des loups sortis des Bois Murmurants n’arrêtent pas de prendre nos moutons.'
      },
      again: {
        '1__f': 'Voilà notre héroïne. Tu viens manger un morceau ?',
        '1': 'Voilà notre héros. Tu viens manger un morceau ?'
      },
      hello: {
        '2': 'Jory Toller. On cultive hors des murs maintenant. Enfin, on essaie.',
        '1': 'Sans toi, on serait morts. Moi et mon fils. Merci.'
      }
    },
    freedHerbalist: {
      bye: {
        '1': 'Marche doucement. Des choses poussent là-bas.'
      },
      who: {
        '2': 'Ils n’avaient pas entièrement tort.',
        '1': 'Une herboriste des collines. Les gobelins m’ont prise pour une sorcière.'
      },
      favorDone: {
        say: 'Voici tes pétales de soleil.',
        '2': 'Tiens, ton paiement. Et encore merci.',
        '1': 'Oh, ils sont parfaits. Sens-moi ça !'
      },
      waiting: {
        say: 'À propos de ces pétales de soleil…',
        '1': 'Tu cherches encore ? Les pétales de soleil adorent le plein soleil.'
      },
      favor: {
        say: 'Est-ce que je peux faire quelque chose pour toi ?',
        '2': 'Ils poussent dans les plaines. Je te les paierai bien.',
        '1': 'Mes réserves sont restées dans cette cage. Pourrais-tu m’apporter trois pétales de soleil ?'
      },
      again: {
        '1': 'Ah, re-bonjour. Tes bottes sentent la mousse. Bien.'
      },
      hello: {
        '2': 'Je suis Briar. Je cueille et je fais sécher ce qui pousse. Silverbridge a eu la bonté de m’accueillir.',
        '1': 'Je savais que quelqu’un viendrait. Les gobelins n’ont jamais rien compris aux herbes. Ni à la gentillesse.'
      }
    },
    lightDisciple: {
      bye: {
        '1': 'Marche dans la lumière.'
      },
      who: {
        '2': 'Sunford est lumineux et calme. J’avais besoin des deux.',
        '1': 'Je suis allée prier au Temple Englouti. Les nagas avaient d’autres projets.'
      },
      trainBack: {
        '1': 'Va doucement. Et laisse-les te voir venir.'
      },
      ready: {
        weak: {
          '1': 'Pas encore. D’abord un esprit plus clair et un cœur plus chaud.'
        },
        able: {
          '1__f': 'Tu es prête pour la prochaine leçon. Viens, tiens-toi dans la lumière.',
          '1': 'Tu es prêt pour la prochaine leçon. Viens, tiens-toi dans la lumière.'
        },
        strong: {
          '1': 'Tu brilles plus fort que moi maintenant. Prends tout ce qu’il te faut.'
        }
      },
      class: {
        say: 'Que fait un Porte-Lumière ?',
        '2': 'L’Intelligence rend la lumière forte. Le Charisme la rend chaleureuse.',
        '1': 'Nous portons l’aube. De la lumière pour combattre, de la lumière pour soigner.'
      },
      train: {
        '1': 'Ouvre les mains. Laisse la lumière passer à travers elles, pas en sortir.'
      },
      again: {
        '1': 'Bon retour. Le soleil est clément aujourd’hui.'
      },
      hello: {
        '2': 'Je suis Aurelle. Sœur Auriel m’a enseigné la lumière. Maintenant, je l’enseigne ici.',
        '1': 'Que la lumière soit avec toi. Tu m’as trouvée dans le noir, et je ne l’oublierai pas.'
      }
    },
    freedPeddler: {
      bye: {
        '1': 'Gare aux bandits. Ils n’aiment pas partager.'
      },
      shopBack: {
        '1__f': 'Un plaisir de faire affaire, mon amie.',
        '1': 'Un plaisir de faire affaire, mon ami.'
      },
      who: {
        '2': 'Maintenant, je vends depuis Sunford. C’est plus sûr ici. En général.',
        '1': 'Des bandits ont pris ma charrette et m’ont mis dans une boîte. Très impoli.'
      },
      trade: {
        '1': 'Anneaux, gants, bottes. Moitié prix pour toi. Enfin, presque.'
      },
      again: {
        '1__f': 'Ma sauveuse ! Viens, viens, je t’ai gardé les bonnes choses.',
        '1': 'Mon sauveur ! Viens, viens, je t’ai gardé les bonnes choses.'
      },
      hello: {
        '2': 'Odo Marrow, à ton service. Colporteur, rétameur, et homme très reconnaissant.',
        '1': 'Toi ! C’est toi qui as ouvert cette cage ! J’y aurais pourri.'
      }
    },
    plainsMiner: {
      forgeBack: {
        '1': 'Pas mal pour un premier coup. Continuez.'
      },
      sellBack: {
        '1': 'Poids honnête, pièces honnêtes. Rapportez-en quand vous en trouvez.'
      },
      hello: {
        '1': 'Doucement avec la poussière ! Ah, c\'est vous qui avez dégagé la route.',
        '2': 'Brann Pioche-Vive. Je tire du minerai de ces collines.'
      },
      again: {
        '1': 'Déjà de retour ? Le filon est bon aujourd\'hui.'
      },
      ore: {
        '1': 'Du minerai ? Montrez. Je paie un prix honnête à la pépite.'
      },
      learnSmith: {
        '1': 'La forge ? Ça commence ici : une pioche et un rocher qui brille.',
        '2': 'Extrayez le minerai, puis martelez-le dans votre équipement à une forge. Trois bons coups. Allez, essayez.',
        '3': 'Tiens, trois pépites de fer, c\'est cadeau. Juste de quoi forger une épée.'
      },
      forge: {
        '1': 'Empruntez mon enclume. Attention à vos doigts.'
      },
      who: {
        '1': 'Brann. J\'extrais ce que les forgerons martèlent. Toute bonne lame commence comme un rocher pareil.'
      },
      bye: {
        '1': 'Attention à la tête. Des pierres tombent.'
      }
    },
    sfShadowRoad: {
      hello: {
        '1': 'Téléportation. Ça t\'intéresse ?'
      },
      again: {
        '1': 'Déjà de retour pour un autre tour ?'
      },
      train: {
        '1': 'Regarde bien. Un pas, et te voilà ailleurs.'
      },
      trainBack: {
        '1': 'Bien. Maintenant, va être ailleurs.'
      },
      bye: {
        '1': 'Ne te fais pas prendre.'
      }
    },
    sfShadow: {
      hello: {
        '1': 'Je ne t’ai pas entendu entrer. D’habitude, c’est mon tour.',
        '2': 'Nettle Quickhand. J’enseigne les arts discrets : dagues, ombres, et filer avant la fin.',
        '1__f': 'Je ne t’ai pas entendue entrer. D’habitude, c’est mon tour.'
      },
      again: {
        '1': 'Encore toi ? Bien. Personne ne t’a vu, j’espère.',
        '1__f': 'Encore toi ? Bien. Personne ne t’a vue, j’espère.'
      },
      train: {
        '1': 'Pieds légers, mains vives. Essaie de ne pas trébucher sur ta propre lame.'
      },
      class: {
        '1': 'Frapper là où ils ne regardent pas, puis être tout à fait ailleurs.',
        '2': 'Tout repose sur la Dextérité. Mains vives, pieds vifs, sorties vives.',
        say: 'Que fait une Lame de l’ombre ?'
      },
      ready: {
        strong: {
          '1': 'Tu es plus rapide que moi maintenant. Prends ce que tu veux, je ne remarquerai même pas.'
        },
        able: {
          '1': 'Tu es prêt pour le prochain tour. Regarde bien, je ne le fais qu’une fois.',
          '1__f': 'Tu es prête pour le prochain tour. Regarde bien, je ne le fais qu’une fois.'
        },
        weak: {
          '1': 'Pas encore. Gagne en vitesse d’abord, sinon les ombres te font trébucher.'
        }
      },
      town: {
        '1': 'Ville calme, gens honnêtes. Personne ne regarde deux fois une cape de fermier. Parfait.',
        say: 'Pourquoi enseigner ici, à Sunford ?'
      },
      trainBack: {
        '1': 'File. Entraîne-toi là où les gardes ne voient rien.'
      },
      bye: {
        '1': 'Surveille ta bourse.'
      }
    },
    sfGeo: {
      hello: {
        '1': 'Attention aux pierres. Certaines écoutent.',
        '2': 'Harrow Flint. J’enseigne la vieille magie de la terre : pierre, racines, un petit séisme.'
      },
      again: {
        '1': 'Ah, te revoilà. Le sol m’avait prévenu de ta venue.'
      },
      train: {
        '1': 'Pieds à plat, respire lentement. Sens le poids sous toi. Bien.'
      },
      class: {
        '1': 'Demander de l’aide à la terre. Des murs quand tu en as besoin, des pics quand les autres n’en veulent pas.',
        '2': 'La Force pour tenir la pierre, l’Intelligence pour la façonner. Il te faut les deux.',
        say: 'Que fait un géomancien ?'
      },
      ready: {
        strong: {
          '1': 'La pierre te répond avant moi maintenant. Prends tout ce qu’il te faut.'
        },
        able: {
          '1': 'Tu es prêt pour la prochaine leçon. Pose ta main sur le sol. Écoute.',
          '1__f': 'Tu es prête pour la prochaine leçon. Pose ta main sur le sol. Écoute.'
        },
        weak: {
          '1': 'Pas encore. Plus de force et l’esprit plus clair, sinon la pierre ne t’écoutera pas.'
        }
      },
      farms: {
        '1': 'Chaque printemps. L’orge pousse d’une main de plus et personne ne sait pourquoi. Ne leur dis pas.',
        say: 'La terre aide-t-elle aussi les fermes ?'
      },
      trainBack: {
        '1': 'Vas-y. Et remets ce caillou là où tu l’as trouvé.'
      },
      bye: {
        '1': 'Marche doucement. Le sol se souvient.'
      }
    },
    smalltalkSunford: {
      'heroSold': { '1': "La route de la plaine est rouverte. On dit que quelqu'un a payé les bandits.", '2': "Rouverte pour qui, au juste ?" },
      weather: {
        '1': 'Il va pleuvoir cette nuit. Mon genou me fait mal depuis ce matin.',
        '2': 'Ton genou disait déjà ça la semaine dernière.',
        '3': 'Et il a plu, non ? Juste pas ici.'
      },
      harvest: {
        '1': 'L’orge a bien poussé cette année.',
        '2': 'Espérons qu’on pourra la garder.'
      },
      goblins: {
        '1': 'Des gobelins ont pris trois poules à la ferme du Meunier.',
        '2': 'Encore ? C’est la deuxième fois ce mois-ci.',
        '3': 'Quelqu’un devrait faire quelque chose pour ces cavernes.'
      },
      kingGone: {
        '1': 'Il paraît que le Roi gobelin est mort.',
        '2': 'Tant mieux. Je dormirai peut-être une nuit entière, maintenant.'
      },
      pact: {
        '1': 'J’ai acheté une louche à un gobelin ce matin.',
        '2': 'Elle est bien ?',
        '3': 'Mieux que la mienne, franchement. Ne le dis à personne.'
      },
      bram: {
        '1': 'Bram est à l’enclume depuis avant le lever du soleil.',
        '2': 'Il est comme ça quand il s’inquiète.'
      },
      pie: {
        '1': 'C’est une tarte aux pommes que je sens ?',
        '2': 'C’en était une. Les enfants l’ont trouvée les premiers.',
        '3': 'J’en referai une. Cache-la mieux, cette fois.'
      },
      road: {
        '1': 'Personne n’a pris la route des plaines depuis une semaine.',
        '2': 'Pas avec des bandits dessus. On ne peut pas leur en vouloir.'
      },
      hero: {
        '1': 'Quelqu’un a chassé les bandits de la route des plaines.',
        '2': 'Dieu merci. Ma sœur pourra revenir nous voir.'
      }
    },
    smalltalkOakhaven: {
      prices: {
        '1': 'Deux pièces d’argent pour un chou. Deux !',
        '2': 'Plus rien ne passe la porte à bon prix, ces temps-ci.',
        '3': 'Alors je ferai pousser les miens. Sur le toit, s’il le faut.'
      },
      watch: {
        '1': 'Ils ont doublé la garde à la porte.',
        '2': 'Tant mieux. Je dors un peu mieux grâce à ça.'
      },
      caravan: {
        '1': 'La caravane d’épices est encore en retard.',
        '2': 'Des bandits ?',
        '3': 'Ou la boue. Espérons que ce soit la boue.'
      },
      siege: {
        '1': 'Il y a une armée campée derrière les fermes.',
        '2': 'Alors remplissons la cave tant qu’on peut.'
      },
      saved: {
        '1': 'Tu étais sur le rempart quand le siège a cédé ?',
        '2': 'J’étais caché sous mon lit, pour être honnête.',
        '3': 'La moitié de la ville aussi. On est toujours là, pourtant.'
      },
      fountain: {
        '1': 'J’ai jeté une pièce dans la fontaine pour la chance.',
        '2': 'J’espère que tu as souhaité des choux moins chers.'
      },
      ash: {
        '1': 'Tout sent encore la fumée.',
        '2': 'Ça passera. Tout finit par passer.'
      },
      hide: {
        '1': 'Tu as entendu des bottes dans la rue cette nuit ?',
        '2': 'Moins fort. Tu ne sais pas qui écoute.',
        '3': 'Pardon. Je suis juste... pardon.'
      },
      bread: {
        '1': 'J’ai trouvé un demi-pain. Tiens, prends-en.',
        '2': 'Tu es un cœur d’or. Merci.'
      }
    },
    smalltalkIronhold: {
      ore: {
        '1': 'Beau filon de cuivre au quatrième niveau.',
        '2': 'Du cuivre. J’espérais de l’argent.',
        '3': 'Le cuivre paie le loyer. L’argent paie les rêves.'
      },
      forge: {
        '1': 'La grande forge ne s’est pas éteinte depuis cent ans.',
        '2': 'Mon grand-père a aidé à l’allumer, tu sais.'
      },
      beard: {
        '1': 'Tu t’es taillé la barbe.',
        '2': 'Je me suis trop approché de l’enclume.',
        '3': 'Elle repoussera. Et le court te va mieux, de toute façon.'
      },
      core: {
        '1': 'Quelque chose brille au fond des galeries profondes.',
        '2': 'Rien de bon ne brille là-dessous. Reste en haut.'
      },
      order: {
        '1': 'Les armuriers de l’Ordre travaillent vite, je leur accorde ça.',
        '2': 'Vite, oui. On verra si ça tient.'
      },
      circle: {
        '1': 'Les gens du Cercle fredonnent en travaillant.',
        '2': 'Au moins, c’est mieux que ton chant.'
      },
      cold: {
        '1': 'Il fait un froid de loup ce matin.',
        '2': 'Alors viens te mettre près de la forge.'
      }
    },
    smalltalkKids: {
      tag: {
        '1': 'Chat, c’est toi !',
        '2': 'C’est pas juste, j’étais pas prêt !'
      },
      dragon: {
        '1': 'Quand je serai grand, je monterai un dragon.',
        '2': 'Les dragons ne se laissent pas monter.',
        '3': 'Un gentil, peut-être.'
      },
      sword: {
        '1': 'Regarde, j’ai trouvé une épée !',
        '2': 'C’est un bâton.'
      },
      frog: {
        '1': 'Il y a une grenouille près du puits.',
        '2': 'On peut la garder ?',
        '3': 'Maman a dit plus de grenouilles.'
      }
    },
    ui: {
      overheard: 'Habitants',
      hero: 'Toi',
      leave: 'Terminer la conversation',
      topics: 'Que dire ?',
      gotGold: '{n} pièces d’or reçues',
      gotItem: 'Reçu : {item}',
      gotOre: 'Reçu : {n} × {ore}',
      hint: 'Marqué sur ta carte : {zone}',
      needs: {
        attr: 'Requiert {n} en {attr}',
        level: 'Requiert le niveau {n}',
        rep: 'Requiert la réputation {n} auprès de {faction}',
        gold: 'Requiert {n} pièces d’or',
        full: 'Tu portes déjà tout ce que tu peux',
        other: 'Pas encore'
      }
    },
    hero: {
      'siege': "Gardons les remparts.",
      forge: 'J’aimerais utiliser ta forge.',
      learnSmith: 'Tu pourrais m’apprendre à forger ?',
      ore: 'J’ai du minerai à vendre.',
      bye: 'Je te laisse à tes affaires.',
      trade: 'Je peux voir ce que tu as ?',
      train: 'Tu veux bien m’apprendre ?',
      heal: 'Tu peux me soigner ?',
      mana: 'Tu as quelque chose pour le mana ?',
      who: 'Qui es-tu, si je peux me permettre ?',
      rumor: 'Des nouvelles, ces temps-ci ?',
      ready: 'Tu crois que je peux en apprendre plus ?',
      brew: 'Tu peux me préparer quelque chose ?',
      play: 'J’en suis !'
    },
    sunfordSmith: {
      'helloTunnel': { '1': "Tu es sorti par mon plancher, hein ? Alors ces coups, ce n'était pas mon soufflet.", '2': "Bram. C’est moi qui tiens la forge. Si tu as besoin d’une lame, viens me voir." },
      forge: {
        '1': 'La forge est chaude. Attention à tes doigts.'
      },
      learnSmith: {
        '2': 'Frappe quand le métal brille le plus. Rate, et c’est de la ferraille. Vas-y.',
        '1': 'Forger ? Hm. Tiens le marteau comme ça, pas comme un gourdin.'
      },
      ore: { '1': 'Du minerai ? Montre. Je paie à la pépite, au juste poids.' },
      sellBack: { '1': 'Juste poids, juste prix. Rapporte-m\'en quand tu en trouves.' },
      forgeBack: {
        '1': 'Pas mal. Pas bien non plus. Continue.'
      },
      hello: {
        '1': 'Je ne t’ai jamais vu. C’est toi qui as dégagé la route ?',
        '1__f': 'Je ne t’ai jamais vue. C’est toi qui as dégagé la route ?',
        '2': 'Bram. C’est moi qui tiens la forge. Si tu as besoin d’une lame, viens me voir.'
      },
      tunnel: { '1': "Un tunnel sous ma forge ? Je croyais que ces coups, c'était mon soufflet." },
      kingDead: {
        '1': 'Il paraît que le Roi gobelin est mort. Je ne le regretterai pas.'
      },
      kingPact: {
        '1': 'Des gobelins qui commercent sur la place. Jamais je n’aurais cru voir ça.'
      },
      kingRansom: {
        '1': 'Tu as laissé sa couronne au Roi gobelin. Il reviendra, tu sais.'
      },
      ending: {
        '1': 'Tout le royaume parle de toi. Tu as quand même besoin d’une pierre à aiguiser ?'
      },
      again: {
        '1': 'Te revoilà. Qu’est-ce que je peux faire pour toi ?'
      },
      trade: {
        '1': 'De l’acier simple, des prix honnêtes. Regarde.'
      },
      who: {
        '1': 'Bram. Trente ans à cette enclume, à peu près.',
        '2': 'Des fers à cheval, des charrues, une épée de temps en temps. Ces derniers temps, surtout des épées.'
      },
      gear: {
        '1': 'Un bouclier, si tu comptes te faire toucher. La plupart des gens le font.',
        '2': 'L’acier lourd demande un bras solide. Travaille d’abord ta Force.',
        say: 'Qu’est-ce que je devrais emporter là-bas ?'
      },
      rumor: {
        plains: {
          '1': 'Des bandits sur la route des plaines. Je commencerais par là, à ta place.'
        },
        hollows: {
          '1': 'Les gobelins viennent des Cavernes, au-delà des plaines. Leur roi est là-dessous.'
        },
        woods: {
          '1': 'À l’est des plaines, c’est le Bois Murmurant. On dit que les arbres bougent.'
        },
        siege: {
          '1': 'Il y a de la fumée vers Oakhaven. Une armée campe aux abords de la ville.'
        },
        north: {
          '1': 'L’acier d’Ironhold redescend la route. Meilleur que le mien, pour être honnête.'
        }
      },
      shopBack: {
        '1': 'Prends-en soin, et il prendra soin de toi.'
      },
      bye: {
        '1': 'Fais attention à toi.'
      }
    },
    sunfordPeddler: {
      hello: {
        '1': 'Oh, bonjour ! Tu achètes, ou tu regardes ? Les deux me vont.',
        '2': 'Je suis Tilly. Des bagues, des porte-bonheur, des bricoles de partout.'
      },
      rival: {
        '1': 'Tu as vu l’étal du gobelin ? Ses prix sont plus bas que les miens. C’est pas juste.'
      },
      again: {
        '1': 'Te voilà ! J’ai mis de côté quelques trucs qui devraient te plaire.'
      },
      trade: {
        '1': 'Regarde. Celui-là porte chance. Probablement.'
      },
      who: {
        '1': 'Je parcours les routes et j’achète ce dont les gens veulent se débarrasser.',
        '2': 'Et parfois je trouve des choses. Les bandits en laissent plein quand ils fuient.'
      },
      trinkets: {
        '1': 'Tu peux en porter deux, un à chaque main. Tout compte, là-bas.',
        say: 'À quoi servent vraiment les babioles ?'
      },
      stolen: {
        '1': 'Ah. Tu as une façon de demander, toi.',
        '2': 'Prends cette bague et ne parlons pas de l’endroit où je l’ai trouvée.',
        say: 'D’où vient tout ça, au juste ?'
      },
      rumor: {
        arenaShut: {
          '1': 'Il y a un vieux colisée au sud. Fermé à clé tant que les gobelins pillent.'
        },
        arenaOpen: {
          '1': 'Le colisée a rouvert. Huit vagues, paraît-il. Les gens parient dessus.'
        },
        east: {
          '1': 'Oakhaven paie bien tout ce qui brille. C’est à l’est, après les bois.'
        }
      },
      shopBack: {
        '1': 'Reviens quand ta bourse sera plus lourde !'
      },
      bye: {
        '1': 'Bonne route. Garde bien ton argent, là-bas.'
      }
    },
    trainerAegis: {
      hello: {
        '1': 'Tiens-toi droit. Tu parles à un chevalier de l’Ordre de Fer.',
        '1__f': 'Tiens-toi droite. Tu parles à un chevalier de l’Ordre de Fer.',
        '2': 'Ser Aldric. J’apprends aux gens à se placer entre les autres et le danger.'
      },
      saved: {
        '1': 'Oakhaven tient toujours, et il paraît que tu étais sur son rempart. Bien joué.'
      },
      fallen: {
        '1': 'Tu as ouvert la porte d’Oakhaven. Je ne ferai pas semblant de l’avoir oublié. Que veux-tu ?'
      },
      dragon: {
        '1': 'Tu as tué le dragon du pic ? J’aurais aimé voir ça.'
      },
      friend: {
        '1': 'L’Ordre pense du bien de toi. Pour ses amis, mes leçons coûtent moins cher.'
      },
      foe: {
        '1': 'L’Ordre te traite d’ennemi. Je t’enseignerai quand même. C’est mon choix, pas le sien.'
      },
      again: {
        '1': 'Tu reviens pour d’autres exercices ?'
      },
      train: {
        '1': 'Bien. Regarde attentivement, je ne montrerai qu’une fois.'
      },
      class: {
        '1': 'On encaisse les coups destinés aux autres. C’est simple, et c’est dur.',
        '2': 'Il te faudra de la Force pour le bouclier et de l’Endurance pour le tenir.',
        say: 'Que fait au juste un Chevalier de l’Égide ?'
      },
      ready: {
        strong: {
          '1': 'Tu es assez fort pour presque tout ce que je sais. Continue sur ton Endurance.',
          '1__f': 'Tu es assez forte pour presque tout ce que je sais. Continue sur ton Endurance.'
        },
        able: {
          '1': 'Tu es prêt pour la leçon suivante. Ne t’en vante pas.',
          '1__f': 'Tu es prête pour la leçon suivante. Ne t’en vante pas.'
        },
        weak: {
          '1': 'Pas encore. Tu te fatiguerais avant le bouclier. Plus de Force, plus d’Endurance.'
        }
      },
      order: {
        '1': 'On garde les routes sûres et la loi en main. Certains disent trop fermement.',
        '2': 'Reste avec nous, et nos armuriers et nos maîtres se souviendront de toi.',
        say: 'Parle-moi de l’Ordre de Fer.'
      },
      trainBack: {
        '1': 'Entraîne-toi jusqu’à t’ennuyer. Puis continue.'
      },
      bye: {
        '1': 'Va prudemment.'
      }
    },
    trainerPyro: {
      hello: {
        '1': 'Oh, un élève ? Merveilleux. Recule un peu, peut-être.',
        '1__f': 'Oh, une élève ? Merveilleux. Recule un peu, peut-être.',
        '2': 'Je suis Ember Wren. J’enseigne le feu. La plupart du temps, il m’obéit.'
      },
      core: {
        '1': 'Tu as donné le noyau au Cercle ! J’ai hâte de voir ce qu’on va en apprendre.'
      },
      friend: {
        '1': 'Le Cercle dit du bien de toi. Ça veut dire une remise, au passage.'
      },
      foe: {
        '1': 'Le Cercle n’est pas content de toi. Je t’enseignerai quand même. Discrètement.'
      },
      again: {
        '1': 'Te revoilà ! Prêt à allumer quelque chose ?',
        '1__f': 'Te revoilà ! Prête à allumer quelque chose ?'
      },
      train: {
        '1': 'Bon. Regarde mes mains, et garde tes manches loin de moi.'
      },
      class: {
        '1': 'Mettre le feu, surtout. Puis le faire courir là où on veut.',
        '2': 'Tout vient de l’Intelligence. Plus l’esprit est vif, plus la flamme est chaude.',
        say: 'Que fait au juste un pyromancien ?'
      },
      ready: {
        strong: {
          '1': 'Franchement ? Tu pourrais enseigner une partie de tout ça. Prends ce que tu veux.'
        },
        able: {
          '1': 'Tu es prêt pour le prochain sort. Viens, je te le montre.',
          '1__f': 'Tu es prête pour le prochain sort. Viens, je te le montre.'
        },
        weak: {
          '1': 'Pas encore, je le crains. Il te faut plus d’Intelligence, sinon le feu prend le dessus.'
        }
      },
      circle: {
        '1': 'Des érudits. On étudie de quoi le monde est fait. Une partie explose.',
        say: 'Qui sont les gens du Cercle de l’Éther ?'
      },
      trainBack: {
        '1': 'Va t’entraîner. Quelque part où rien ne prend feu, s’il te plaît.'
      },
      bye: {
        '1': 'Prends soin de toi !'
      }
    },
    elderMara: {
      'helloSold': { '1': "Ainsi, la route de la plaine est de nouveau ouverte. On dit que c'est ton œuvre.", '2': "Et nos maîtres ne rentrent pas. J'aimerais savoir pourquoi." },
      hello: {
        '1': 'Alors c’est toi, celui de la route. Viens ici, que je te regarde.',
        '1__f': 'Alors c’est toi, celle de la route. Viens ici, que je te regarde.',
        '2': 'Je suis Mara. Je veille sur cette ville depuis... oh, quarante ans déjà.'
      },
      slain: {
        '1': 'Les Cavernes sont silencieuses. Ce que tu as fait était dur, mais c’est grâce à ça que nous dormons.'
      },
      pact: {
        '1': 'Des gobelins qui vendent sur ma place. C’est toi qui les as convaincus, n’est-ce pas ?'
      },
      ransom: {
        '1': 'Tu as pris son or et tu lui as laissé sa couronne. Je ne cacherai pas ma déception.'
      },
      saved: {
        '1': 'Des nouvelles d’Oakhaven. La porte a tenu. Je suis contente que tu y aies été.'
      },
      fallen: {
        '1': 'Oakhaven a brûlé, dit-on. Je préfère ne pas entendre comment. Pas aujourd’hui.'
      },
      ending: {
        '1': 'On dit que tu as décidé du sort de la Forteresse de l’Effroi. De notre petite route à ça.'
      },
      again: {
        '1': 'Assieds-toi un instant. La route sera toujours là.'
      },
      reward: {
        '1': 'Tu as tenu la route quand notre milice ne le pouvait pas. La ville a mis un peu de côté.',
        '2': 'Ce n’est pas grand-chose. C’est ce qu’on pouvait donner.',
        say: 'On m’a dit que tu voulais me voir ?'
      },
      quest: {
        '1': 'Les raids viennent des Cavernes gobelines. Ils se sont couronné un roi.',
        '2': 'Et tu veux qu’il meure ?',
        '3': 'Je veux que les raids cessent. Comment... c’est à toi d’en décider, là-bas.',
        '4': 'Les Cavernes sont juste après les plaines. S’il te plaît, sois prudent.',
        '4__f': 'Les Cavernes sont juste après les plaines. S’il te plaît, sois prudente.',
        say: 'Qu’est-ce qui inquiète Sunford ?'
      },
      king: {
        say: 'À propos du Roi gobelin...',
        slay: {
          '1': 'Il est parti, et les caravanes roulent de nouveau. Je ne te demanderai pas ce que ça t’a fait.'
        },
        pact: {
          '1': 'Un pacte de commerce. Ma mère se serait évanouie. Mais le commerce vaut mieux que des enterrements.'
        },
        ransom: {
          '1': 'L’or file vite. Les rancunes, non. Souviens-t’en quand les raids reprendront.'
        }
      },
      town: {
        '1': 'Des fermiers, surtout. Un forgeron, une guérisseuse, deux maîtres qui nous supportent.',
        '2': 'Repose-toi ici entre deux voyages. C’est à ça que sert un foyer.',
        say: 'Parle-moi de Sunford.'
      },
      next: {
        say: 'Où devrais-je aller ensuite ?',
        plains: {
          '1': 'La route des plaines, d’abord. Sans les caravanes, nous ne mangeons pas.'
        },
        hollows: {
          '1': 'Les Cavernes gobelines. Rien n’est sûr tant que les raids continuent.'
        },
        woods: {
          '1': 'À l’est, par le Bois Murmurant. C’est le chemin d’Oakhaven.'
        },
        oakhaven: {
          '1': 'Oakhaven est assiégée. Si les abords tombent, la ville tombe avec eux.'
        },
        north: {
          '1': 'Vers le nord, je crois. Les Rocs de Cendre, et Ironhold au-delà. Ça ne fait que se compliquer.'
        }
      },
      bye: {
        '1': 'Reviens-nous en un seul morceau. C’est tout ce que je demande.'
      },
      map: {
        '1': 'La carte du capitaine Rook ! Il l’a déchirée et a caché les morceaux avant que les gobelins ne l’attrapent.',
        '2': "Trouve six des morceaux, et le X te montrera le chemin : quelque part dans les Rocs de Cendre. Creuse là-bas pour l’or.",
        say: 'J’ai trouvé un morceau d’une vieille carte.'
      }
    },
    sunfordHealer: {
      hello: {
        '1': 'Ne bouge pas un instant. Non, tu vas bien. L’habitude, pardon.',
        '2': 'Je suis Sœur Lune. Je rafistole tout ce que la route abîme.'
      },
      again: {
        '1': 'Toujours en un seul morceau ? Bien. Assieds-toi quand même.'
      },
      heal: {
        '1': 'Assieds-toi, repose-toi un moment. Je remplirai tes fioles avant ton départ.'
      },
      mana: {
        '1': 'Celle-ci est amère. Bois-la quand tes sorts s’épuisent.'
      },
      brew: {
        '1': 'Montre-moi tes herbes. Je vais préparer quelque chose de meilleur que mon tonique de mana.'
      },
      potions: {
        '1': 'Tu emportes quelques fioles à chaque combat. Bois avant d’en avoir besoin, pas après.',
        '2': 'Si tu veux en porter plus, je peux te vendre une ceinture plus grande.',
        say: 'Comment marchent les potions ?'
      },
      rumor: {
        goblins: {
          '1': 'Les gobelins enduisent leurs pierres de fronde de je ne sais quoi. Si tu te sens malade, reviens.'
        },
        spiders: {
          '1': 'J’ai soigné trois morsures d’araignée venues du Bois cette semaine. Fais attention là-bas.'
        },
        burns: {
          '1': 'Des soldats descendent sans cesse du nord avec des brûlures. Les Rocs de Cendre, dit-on.'
        }
      },
      healBack: {
        '1': 'Garde ta ceinture pleine et la tête basse.'
      },
      brewBack: {
        '1': 'Attention, c\'est chaud. Ne les bois pas tous d\'un coup.'
      },
      bye: {
        '1': 'Prends soin de toi, là-bas.'
      }
    },
    weaponyLandfill: {
      hello: { '1': "Tiens, bonjour ! Weapony Landfill, le meilleur ferrailleur du coin.", '2': "Que des armes magiques, une pour chaque façon de se battre, et un bouclier. Tout à moins quarante pour cent !" },
      again: { '1': "De retour ? Toujours moins quarante pour cent, toujours que du magique." },
      trade: { '1': "Fais ton choix. Moins quarante, sans marchander." },
      shopBack: { '1': "Bon choix ! Maintenant, équipe-le. Dans ton sac, ça ne sert à rien." },
      bye: { '1': "Gare aux gobelins. Presque tout mon stock était à eux." }
    },
    goblinTrader: {
      hello: {
        '1': 'Tu es celui qui a fait le pacte. Mon roi dit que tu es le bienvenu ici.',
        '1__f': 'Tu es celle qui a fait le pacte. Mon roi dit que tu es la bienvenue ici.',
        '2': 'Je suis Grik. Je vends ce que les gobelins fabriquent. Bon travail, prix juste.'
      },
      again: {
        '1': 'Ami. Content de te revoir.',
        '1__f': 'Amie. Content de te revoir.'
      },
      trade: {
        '1': 'Regarde, s’il te plaît. Ma famille a fait ça.'
      },
      king: {
        '1': 'Il mange bien, maintenant. Plus de raids. Mon peuple a moins faim.',
        '2': 'Il parle souvent de toi. Avec respect.',
        say: 'Comment va ton roi ?'
      },
      town: {
        '1': 'Les gens regardent encore. Mais le boulanger me donne de la tarte. J’aime la tarte.',
        say: 'Comment tu trouves Sunford ?'
      },
      rumor: {
        crags: {
          '1': 'Mes cousins creusent dans la roche noire, au nord. Ils disent que le feu y marche, maintenant.'
        },
        deep: {
          '1': 'Quelque chose s’éveille dans les lieux profonds. Les gobelins le sentent dans le sol.'
        }
      },
      shopBack: {
        '1': 'Merci. Reviens.'
      },
      bye: {
        '1': 'Va en sécurité, ami.',
        '1__f': 'Va en sécurité, amie.'
      }
    },
    captainHale: {
      hello: {
        '1': 'Une épée de plus. Bien. On a besoin de toutes celles qu’on peut avoir.',
        '2': 'Capitaine Hale. Je commande ce qui reste du guet d’Oakhaven.'
      },
      saved: {
        '1': 'La porte a tenu. Trois cents ans, et un de plus. Je te dois ça.'
      },
      ending: {
        '1': 'Tu as décidé de la Forteresse de l’Effroi, dit-on. Mes remparts paraissent bien petits à côté.'
      },
      again: {
        '1': 'Les murs tiennent toujours. Pour aujourd’hui, en tout cas.'
      },
      after: {
        '1': 'Content de te voir. Oakhaven n’a pas oublié.'
      },
      quest: {
        '1': 'Mal. Un chef de guerre nommé Krag nous encercle, et il ne se bat pas gratuitement.',
        '2': 'Qui le paie ?',
        '3': 'Le Syndicat des Cendres. Ils veulent une ville à eux, et la nôtre a des remparts.',
        '4': 'Détruis son camp aux Abords d’Oakhaven. C’est là que tout se joue, d’une façon ou d’une autre.',
        say: 'C’est à quel point, grave ?'
      },
      siege: {
        '1': 'Ils t’ont offert un tiers de la ville, n’est-ce pas ? À moi, ils ont offert un quart.',
        '2': 'Le Syndicat va te traquer, maintenant. Surveille tes arrières sur les routes.',
        say: 'À propos du siège...'
      },
      town: {
        '1': 'Une ville marchande. Tout ce qui circule entre les plaines et les montagnes paie un péage ici.',
        '2': 'C’est pour ça que tout le monde la veut. Et pour ça que je ne la lâcherai pas.',
        say: 'Parle-moi d’Oakhaven.'
      },
      order: {
        '1': 'Je réponds à Oakhaven. L’Ordre et moi sommes d’accord presque tous les jours. Pas tous.',
        say: 'Tu réponds à l’Ordre de Fer ?'
      },
      rumor: {
        crags: {
          '1': 'Au nord du bois, le sol est noir et brûlant. Les Rocs de Cendre. Des cultistes, surtout.'
        },
        mines: {
          '1': 'Ironhold n’envoie plus d’acier. Quelque chose ne va pas dans leurs mines.'
        },
        north: {
          '1': 'L’extrême nord s’est tu. D’après mon expérience, ce n’est jamais bon signe.'
        }
      },
      bye: {
        '1': 'Garde ton épée à portée de main.'
      }
    },
    oakArmorer: {
      forge: {
        '1': 'L’enclume est à toi. Fais quelque chose de solide.'
      },
      learnSmith: {
        '2': 'Observe la lueur. Frappe en son cœur, trois fois, et le métal s’en souvient.',
        '1': 'Tu veux apprendre le métier ? Bien. Oakhaven a besoin de chaque marteau.'
      },
      ore: { '1': 'Du minerai brut ! L\'armurerie n\'en a jamais assez. Vends-moi ce que tu peux.' },
      sellBack: { '1': 'Chaque pépite va dans le rempart. Merci.' },
      forgeBack: {
        '1': 'Du bon acier. Les remparts te remercient.'
      },
      hello: {
        '1': 'Si tu cherches un casque, désolé. Ils sont tous sur le rempart.',
        '2': 'Odo. Je fabrique des armures. Je n’ai pas beaucoup dormi ces temps-ci.'
      },
      again: {
        '1': 'Toujours là. Toujours à court de presque tout.'
      },
      trade: {
        '1': 'La moitié de mon stock est partie sur le rempart. Prends ce qui reste, si ça te va.'
      },
      who: {
        '1': 'J’équipe cette ville depuis vingt ans. Je n’ai jamais vu tout mon travail porté en même temps.'
      },
      armor: {
        '1': 'Des plaques, si tu tiens bon. Du cuir, si tu bouges. Des robes, si tu es rapide.',
        say: 'Quelle armure devrais-je porter ?'
      },
      rumor: {
        backRoom: {
          '1': 'Si le siège cède, j’ouvrirai l’arrière-boutique. Les belles plaques y sont.'
        }
      },
      shopBack: {
        '1': 'Elle tiendra. Elle a tenu jusqu’ici.'
      },
      bye: {
        '1': 'Garde la tête basse, là-bas.'
      }
    },
    oakMasterArmorer: {
      forge: {
        '1': 'Le feu est couvert et attend. Vas-y.'
      },
      learnSmith: {
        '2': 'Trois coups, chacun au cœur de la lueur. C’est tout le secret.',
        '1': 'Depuis le siège, j’enseigne à quiconque le demande. Viens, mets-toi là.'
      },
      ore: { '1': 'Encore du minerai pour les remparts ? Je paie chaque pépite que tu peux céder.' },
      sellBack: { '1': 'Sois béni. Ça fera plus de plaques pour les remparts.' },
      forgeBack: {
        '1__f': 'Chaque coup te rend meilleure. Reviens quand tu veux.',
        '1': 'Chaque coup te rend meilleur. Reviens quand tu veux.'
      },
      hello: {
        '1': 'Te voilà ! Entre. L’arrière-boutique est ouverte, et ouverte pour toi.',
        '2': 'Maître Odo, on m’appelle maintenant. Drôle de voir ce qu’un peu de paix fait aux affaires.'
      },
      ending: {
        '1': 'De notre porte à la Forteresse de l’Effroi. Je dis à tout le monde que c’est moi qui ai ajusté ton armure.'
      },
      again: {
        '1': 'Content de te voir. Qu’est-ce que ce sera aujourd’hui ?'
      },
      trade: {
        '1': 'Les belles plaques sont sorties. Tu as largement mérité d’y jeter un œil.'
      },
      town: {
        '1': 'Animée. Bruyante. Pleine de marchands qui râlent à cause du péage.',
        '2': 'C’est merveilleux. Je n’ai pas eu une heure de calme depuis des semaines.',
        say: 'Comment va la ville ?'
      },
      rumor: {
        mines: {
          '1': 'Mon acier vient d’Ironhold, et ils se sont tus. Quelqu’un devrait aller voir leurs mines.'
        },
        tundra: {
          '1': 'Le meilleur minerai que j’aie jamais travaillé venait de la toundra. Les hommes qui l’ont trouvé ne sont pas revenus.'
        }
      },
      shopBack: {
        '1': 'Si ça ne te va pas, rapporte-le. Je l’arrangerai.'
      },
      bye: {
        '1': 'Tu es toujours le bienvenu ici.',
        '1__f': 'Tu es toujours la bienvenue ici.'
      }
    },
    oakWeapons: {
      hello: {
        '1': 'Tu regardes ou tu achètes ? Les deux me vont. Ne touche juste pas aux lames.',
        '2': 'Senna. Je vends des lames. Ce que tu en fais, ça te regarde.'
      },
      saved: {
        '1': 'Donc le siège a cédé. Bon pour la ville. La guerre était meilleure pour mon commerce, remarque.'
      },
      again: {
        '1': 'De retour pour quelque chose de plus tranchant ?'
      },
      trade: {
        '1': 'Tranchant, bien équilibré, prix correct. Prends ton temps.'
      },
      who: {
        '1': 'J’ai vendu aux deux camps de trois guerres. Je suis toujours là. Pas la plupart d’entre eux.'
      },
      rumor: {
        krag: {
          '1': 'Les hommes de Krag ont du bon acier. De l’argent du Syndicat. Ça vaut le coup de le ramasser, si tu en as l’occasion.'
        },
        which: {
          '1': 'Les lames rapides veulent de la Dextérité. Les arcs et les armes à feu, de la Technique. Sache lequel tu es.'
        }
      },
      shopBack: {
        '1': 'Garde-la huilée. La rouille ruine un bon tranchant plus vite que l’os.'
      },
      bye: {
        '1': 'Essaie de ne pas mourir en me devant de l’argent.'
      }
    },
    trainerShadow: {
      hello: {
        '1': 'Tu ne m’as pas entendu arriver. La plupart des gens non plus.',
        '2': 'On m’appelle le Murmure. J’apprends à ne pas être vu.'
      },
      fallen: {
        '1': 'La ville est plus calme, maintenant. Moins de gardes. Travail plus facile, pour certains d’entre nous.'
      },
      friend: {
        '1': 'Le Syndicat te compte parmi ses amis. Les amis paient moins. Retiens-le.'
      },
      foe: {
        '1': 'Le Syndicat te veut mort. On m’a payé pour enseigner, pas pour tuer. Donc, leçons.'
      },
      again: {
        '1': 'Tu es encore trop bruyant. On va y travailler.',
        '1__f': 'Tu es encore trop bruyante. On va y travailler.'
      },
      train: {
        '1': 'En silence, alors. Regarde mes pieds, pas mes mains.'
      },
      class: {
        '1': 'Quelqu’un qui est déjà derrière toi. Entrer, un coup, et disparaître.',
        '2': 'La Dextérité compte le plus. La Technique, si tu veux que le coup compte.',
        say: 'Qu’est-ce qu’une Lame de l’ombre ?'
      },
      ready: {
        strong: {
          '1': 'Tu te déplaces bien, maintenant. Prends le reste. Apporte de la Technique pour la fumée.'
        },
        able: {
          '1': 'Tes mains sont assez rapides. Étape suivante.'
        },
        weak: {
          '1': 'Pas encore. Tu es lourd sur tes pieds. Travaille ta Dextérité.',
          '1__f': 'Pas encore. Tu es lourde sur tes pieds. Travaille ta Dextérité.'
        }
      },
      syndicate: {
        '1': 'Des gens qui ont remarqué que la loi a un prix. Je ne juge pas. Je suis juste payé.',
        say: 'Qui sont les gens du Syndicat des Cendres ?'
      },
      trainBack: {
        '1': 'Maintenant, entraîne-toi là où personne ne te voit.'
      },
      bye: {
        '1': 'Tu ne m’as jamais vu.'
      }
    },
    trainerSovereign: {
      hello: {
        '1': 'Tu peux approcher. Voilà, c’est assez près.',
        '2': 'Seigneur Castellan, de la plus ancienne famille d’Oakhaven. J’enseigne le commandement.'
      },
      saved: {
        '1': 'Ma ville tient, et le nom de ma famille avec elle. Tu as ma gratitude. Sincèrement.'
      },
      friend: {
        '1': 'Un ami de l’Ordre. Je baisserai mes honoraires. Ne le répète pas, je te prie.',
        '1__f': 'Une amie de l’Ordre. Je baisserai mes honoraires. Ne le répète pas, je te prie.'
      },
      foe: {
        '1': 'L’Ordre a ton nom sur une liste. Je t’enseignerai quand même. Un sou est un sou.'
      },
      again: {
        '1': 'Ah, encore toi. Continuons-nous ?'
      },
      train: {
        '1': 'Fort bien. Observe comment un ordre se donne, et comment il se suit.'
      },
      class: {
        '1': 'Quelqu’un qui ne se bat pas seul. Tu appelles des gardes, et ils combattent pour toi.',
        '2': 'Il faut du Charisme. Personne ne suit un chef qu’il n’entend pas.',
        say: 'Qu’est-ce qu’un Grand Souverain ?'
      },
      ready: {
        strong: {
          '1': 'Tu as une vraie présence, maintenant. Prends le reste de mes leçons.'
        },
        able: {
          '1': 'Ta voix porte. Tu es prêt pour la leçon suivante.',
          '1__f': 'Ta voix porte. Tu es prête pour la leçon suivante.'
        },
        weak: {
          '1': 'Je crains que personne ne te suive encore. Travaille ton Charisme.'
        }
      },
      family: {
        '1': 'Nous avons bâti les murs sur lesquels se tient le Capitaine Hale. Il l’oublie. Je le lui rappelle.',
        say: 'Parle-moi de ta famille.'
      },
      trainBack: {
        '1': 'Va, alors. Commande quelqu’un.'
      },
      bye: {
        '1': 'Bonne journée.'
      }
    },
    oakHealer: {
      hello: {
        '1': 'Au suivant ! Oh, tu marches. Ça change.',
        '2': 'Frère Fenn. Quarante blessés sur le rempart, et un seul de moi.'
      },
      saved: {
        '1': 'Pas de nouveau blessé depuis trois jours. Je ne sais presque plus quoi faire de moi.'
      },
      again: {
        '1': 'Encore toi, et sur tes deux jambes. Bien.'
      },
      heal: {
        '1': 'Allonge-toi ici, sur le lit propre. Voilà. Fioles remplies, file.'
      },
      mana: {
        '1': 'Potion de mana. Elle a un goût de vieilles pièces, mais elle marche.'
      },
      potions: {
        '1': 'Avec une ceinture plus longue, oui. J’en vends. Remplir les fioles est gratuit.',
        say: 'Puis-je porter plus de potions ?'
      },
      rumor: {
        archers: {
          '1': 'Les archers de Krag visent bas. Bouge sans cesse et ils rateront presque tout.'
        },
        north: {
          '1': 'Je vois des brûlures, des engelures, et un homme qui jure qu’une statue l’a mordu.'
        }
      },
      healBack: {
        '1': 'File. La prochaine fois, viens pour discuter plutôt que pour des points de suture.'
      },
      bye: {
        '1': 'Prends soin de toi. Et mange quelque chose.'
      }
    },
    blackMarket: {
      hello: {
        '1': 'Pas de noms ici. Mais je sais qui a ouvert la porte. Tout le monde le sait.',
        '2': 'Tu peux m’appeler le Receleur. Tout ce qu’il y a ici vient de quelque part.'
      },
      foe: {
        '1': 'Le Syndicat ne t’aime pas beaucoup en ce moment. Ton or, en revanche, est le bienvenu.'
      },
      again: {
        '1': 'Te revoilà. Personne ne t’a suivi, j’espère ?',
        '1__f': 'Te revoilà. Personne ne t’a suivie, j’espère ?'
      },
      trade: {
        '1': 'Pas de questions, dans les deux sens. Le Syndicat prend sa part, tu prends la marchandise.'
      },
      who: {
        '1': 'Avant l’incendie, je vendais des bougies. Un travail honnête. Ça ne payait pas.'
      },
      armor: {
        '1': 'Les armuriers sont partis, ami. Tu sais mieux que moi pourquoi.',
        '1__f': 'Les armuriers sont partis, amie. Tu sais mieux que moi pourquoi.',
        say: 'Des armures à vendre ?'
      },
      rumor: {
        citadel: {
          '1': 'Une forteresse est apparue dans l’extrême nord l’an dernier. Personne ne l’a construite.'
        },
        crystals: {
          '1': 'Quelqu’un achète tous les cristaux du Vide qu’il trouve. Pas nous. Ça m’inquiète.'
        }
      },
      shopBack: {
        '1': 'Tu n’es jamais venu ici.',
        '1__f': 'Tu n’es jamais venue ici.'
      },
      bye: {
        '1': 'Fais attention où tu mets les pieds. Les gravats bougent.'
      }
    },
    trainerBlood: {
      hello: {
        '1': 'Un visiteur. Ne touche pas aux bocaux, s’il te plaît.',
        '2': 'Docteur Sangrel. Les nouveaux maîtres d’Oakhaven ne demandent pas ce que j’enseigne. C’est reposant.'
      },
      found: {
        '1': 'Tu m’as trouvé. Peu de gens viennent chercher un docteur dans un endroit pareil.',
        '2': 'Docteur Sangrel. Les villes brûlent les gens comme moi, alors je travaille là où il n’y en a pas.'
      },
      friend: {
        '1': 'Le Syndicat parle pour toi. Je fais payer moins cher ses amis. Mes exigences restent les mêmes.'
      },
      foe: {
        '1': 'Le Syndicat paierait bien pour ton sang. Je préfère que tu le dépenses ici.'
      },
      again: {
        '1': 'Tu as l’air pâle. Bien. Ça va avec le travail.'
      },
      train: {
        '1': 'Retrousse ta manche. Ça va faire mal. C’est un peu le but.'
      },
      class: {
        '1': 'Tu paies la puissance avec ta propre santé, puis tu la reprends à tes ennemis.',
        '2': 'L’Endurance, c’est ce que tu as à dépenser. L’Intelligence, c’est la façon dont tu le dépenses.',
        say: 'Qu’est-ce qu’un Alchimiste du sang ?'
      },
      ready: {
        strong: {
          '1': 'Une constitution remarquable. Tu peux apprendre presque tout.'
        },
        able: {
          '1': 'Tu es assez solide pour la leçon suivante.'
        },
        weak: {
          '1': 'Tu t’évanouirais à la première coupure. Développe d’abord ton Endurance, s’il te plaît.'
        }
      },
      jars: {
        '1': 'Des échantillons. Donnés de bon gré, pour la plupart.',
        say: 'Qu’y a-t-il dans les bocaux ?'
      },
      trainBack: {
        '1': 'Prends des notes, surtout. J’aimerais savoir comment ça se passe.'
      },
      bye: {
        '1': 'Reste en bonne santé. Je le pense vraiment.'
      }
    },
    syndicateBoss: {
      hello: {
        '1': 'Alors c’est toi qui as ouvert la porte. Assieds-toi. Tu as mérité une chaise.',
        '2': 'On m’appelle Madame Ash. Oakhaven est à nous, maintenant. En partie grâce à toi.'
      },
      throneOurs: {
        '1': 'La Forteresse de l’Effroi, entre nos mains. Tu valais chaque pièce.'
      },
      throneLost: {
        '1': 'Tu as donné le trône à quelqu’un d’autre. On en reparlera. Pas aujourd’hui.'
      },
      foe: {
        '1': 'Tu as travaillé contre nous. Assieds-toi quand même. J’aime savoir à qui j’ai affaire.'
      },
      again: {
        '1': 'Te revoilà. Que peut faire le Syndicat pour toi ?'
      },
      cut: {
        '1': 'Et tu l’auras. Une part de ruine, pour l’instant. Voici celle de la saison.',
        '2': 'Elle grandira. Une ruine rapporte très bien quand on possède son seul marché.',
        say: 'On m’a promis une part d’Oakhaven.'
      },
      syndicate: {
        '1': 'Ce que tout le monde veut. Nous, on ne fait juste pas semblant du contraire.',
        '2': 'Reste aimable, et le Murmure et le Docteur te feront payer moins.',
        say: 'Que veut vraiment le Syndicat ?'
      },
      order: {
        '1': 'Bien sûr. Tu as brûlé une de leurs villes. Prends des potions en plus.',
        say: 'L’Ordre de Fer est à mes trousses.'
      },
      rumor: {
        core: {
          '1': 'Les nains ont trouvé quelque chose dans leurs mines. Un noyau. Apporte-le-nous et fixe ton prix.'
        },
        sold: {
          '1': 'Le noyau est bien arrivé. Tu serais surpris de ce qu’il fait à une serrure.',
          '1__f': 'Le noyau est bien arrivé. Tu serais surprise de ce qu’il fait à une serrure.'
        },
        north: {
          '1': 'Tout ce qui vaut quelque chose est parti vers le nord. Nous aussi.'
        }
      },
      bye: {
        '1': 'Ne reste pas un étranger. Les étrangers, on les surveille.',
        '1__f': 'Ne reste pas une étrangère. Les étrangers, on les surveille.'
      }
    },
    forgemaster: {
      hello: {
        '1': 'Tu es passé par les mines. Je sens la poussière sur toi.',
        '1__f': 'Tu es passée par les mines. Je sens la poussière sur toi.',
        '2': 'Dorn. Maître-forgeron d’Ironhold. Et j’ai un problème grand comme une montagne.'
      },
      destroyed: {
        '1': 'La lumière est éteinte et les golems sont de la ferraille. Mes mineurs ont chanté hier soir. Une première depuis un an.'
      },
      studied: {
        '1': 'Du feu bleu dans mes forges et des érudits en robe dans mes salles. Au moins, le travail est bon.'
      },
      sold: {
        '1': 'Tu l’as vendu. Les golems marchent encore, et mes mines sont toujours une tombe. Laisse-moi tranquille.'
      },
      ending: {
        '1': 'Donc le trône est réglé. Bien. On va peut-être pouvoir se remettre à creuser.'
      },
      again: {
        '1': 'Qu’est-ce que c’est ? La forge n’attend pas.'
      },
      quest: {
        '1': 'On creusait pour du fer et on a trouvé un cœur. Un noyau d’éther. On sent qu’il bat.',
        '2': 'Et les golems ?',
        '3': 'Ils bougent à son rythme. Trois puissances ont écrit pour le réclamer. Je n’ai confiance en aucune.',
        '4': 'Tu l’atteindras le premier, au fond des Mines d’Ironhold. Ce qui se passera ensuite dépend de toi.',
        '4__f': 'Tu l’atteindras la première, au fond des Mines d’Ironhold. Ce qui se passera ensuite dépend de toi.',
        say: 'Que s’est-il passé dans les mines ?'
      },
      core: {
        say: 'À propos du noyau...',
        destroy: {
          '1': 'Tu as brisé une merveille pour sauver mon peuple. L’Ordre a envoyé des armuriers. J’ai envoyé de la bière.'
        },
        study: {
          '1': 'Les gens du Cercle sont étranges, mais leurs armes tirent droit. Soit.'
        },
        sell: {
          '1': 'Tu l’as fait pour l’or. J’espère qu’il te tiendra chaud.'
        }
      },
      town: {
        '1': 'Le meilleur acier du royaume, quand les mines fonctionnent.',
        '2': 'Pied-de-Pierre enseigne la terre, Pim les machines. Tous deux te casseront les oreilles.',
        say: 'Parle-moi d’Ironhold.'
      },
      rumor: {
        tundra: {
          '1': 'À l’est des Rocs, la terre devient blanche. La Toundra Mordante. Des géants, et pire.'
        },
        citadel: {
          '1': 'Mes éclaireurs ont vu une forteresse au nord qui n’y était pas l’an dernier. Ça ne me plaît pas.'
        },
        fortress: {
          '1': 'Tout finit à la Forteresse de l’Effroi. Toutes les routes du nord y mènent.'
        }
      },
      bye: {
        '1': 'Va bien.'
      }
    },
    ironWeapons: {
      forge: {
        '1': 'Attention aux étincelles, et ne touche pas à mon bon marteau.'
      },
      learnSmith: {
        '2': 'La lueur te dit quand. Ton bras te dit avec quelle force. Trois coups.',
        '1__f': 'Une habitante de la surface à l’enclume ? Bah, tout le monde commence quelque part.',
        '1': 'Un habitant de la surface à l’enclume ? Bah, tout le monde commence quelque part.'
      },
      ore: { '1': 'Du bon métal honnête. Pose-le là, je paie à la pépite.' },
      sellBack: { '1': 'Marché honnête. Ironhold paie toujours le bon métal.' },
      forgeBack: {
        '1': 'Un nain aurait fait mieux. Mais pas de beaucoup.'
      },
      hello: {
        '1': 'Attention à la vitrine. Elles sont tranchantes des deux côtés.',
        '2': 'Hilda Hammerhand. Chaque pièce ici a été forgée par des mains naines.'
      },
      dragon: {
        '1': 'Tu as tué le dragon ? J’espère que c’était avec une de mes lames.'
      },
      again: {
        '1': 'Tu reviens pour du vrai acier ?'
      },
      trade: {
        '1': 'Forgé par des nains. Si une pièce casse, je voudrai savoir comment.'
      },
      who: {
        '1': 'Ma mère forgeait pour des rois. Moi, je forge pour quiconque passe la porte.'
      },
      rumor: {
        golems: {
          '1': 'Les golems là-dessous sont faits de notre propre fer. Ça pique, je te le dis.'
        },
        arm: {
          '1': 'Une bonne lame fait la moitié du travail. Ta Force doit faire le reste.'
        }
      },
      shopBack: {
        '1': 'Rapporte-la émoussée et je saurai que tu l’as bien utilisée.'
      },
      bye: {
        '1': 'Frappe fort.'
      }
    },
    ironAetherWorks: {
      hello: {
        '1': 'Attention, celui-là est chargé. La plupart le sont, en fait.',
        '2': 'Voss le Bricoleur. Le Cercle m’a envoyé étudier le noyau. Il nous a tant appris.'
      },
      again: {
        '1': 'Ah, bien. J’ai fait quelques changements depuis ta dernière visite.'
      },
      trade: {
        '1': 'Tout ici vient de l’étude du noyau. Ne le pointe juste pas sur moi.'
      },
      core: {
        '1': 'Ce métal peut penser, un peu. J’essaie de ne pas trop y réfléchir.',
        say: 'Qu’est-ce que le noyau t’a appris ?'
      },
      rumor: {
        heat: {
          '1': 'Les armes à feu tournent à la Technique, et elles chauffent. Demande à Pim pour la chaleur avant de te brûler la main.'
        }
      },
      shopBack: {
        '1': 'Dis-moi comment elle se comporte. Je prends des notes.'
      },
      bye: {
        '1': 'Attention au recul.'
      }
    },
    ironArmor: {
      forge: {
        '1': 'La forge est prête quand tu l’es.'
      },
      learnSmith: {
        '2': 'Chauffer, frapper, tourner. Trois coups, en plein dans la lueur. Puis laisser refroidir.',
        '1': 'L’armure de plates, c’est un travail de patience. Je vais te montrer les bases.'
      },
      ore: { '1': 'Laisse-moi peser. Choisis ce que tu vends, je compte les pièces.' },
      sellBack: { '1': 'Pesé et payé. Bien.' },
      forgeBack: {
        '1': 'Laisse-la refroidir avant de la porter.'
      },
      hello: {
        '1': 'Garrun. Des armures sur les présentoirs, des bagues dans le plateau.'
      },
      again: {
        '1': 'Revoilà. De quoi as-tu besoin ?'
      },
      trade: {
        '1': 'Cette plaque arrêtera la massue d’un géant. Regarde.'
      },
      quiet: {
        '1': 'Pas grand-chose à dire.',
        say: 'Tu ne parles pas beaucoup, hein ?'
      },
      rumor: {
        giants: {
          '1': 'Des géants dans la toundra. Des massues comme des troncs. Je prendrais la plaque lourde.'
        },
        demons: {
          '1': 'Des démons dans le nord. Feu et griffes. Je prendrais la plaque lourde.'
        }
      },
      shopBack: {
        '1': 'Bon choix.'
      },
      bye: {
        '1': 'Prends soin de toi.'
      }
    },
    ironOrderArmor: {
      forge: {
        '1': 'Utilise la forge de l’Ordre avec honneur.'
      },
      learnSmith: {
        '2': 'De la discipline à l’enclume comme sur le champ de bataille. Trois coups, fidèles à la lueur.',
        '1': 'L’Ordre arme ses amis. Je vais t’enseigner.'
      },
      ore: { '1': 'L\'Ordre achète du minerai pour la guerre. Vends ce que tu peux céder.' },
      sellBack: { '1': 'Ton paiement est noté. L\'Ordre te remercie.' },
      forgeBack: {
        '1': 'Bien forgé. Sers bien sous cette armure.'
      },
      hello: {
        '1': 'C’est toi qui as détruit le noyau. L’Ordre s’en souvient.',
        '2': 'Je suis l’intendant de l’Ordre ici. Nos arsenaux te sont ouverts.'
      },
      throneOurs: {
        '1': 'L’Ordre tient la Forteresse de l’Effroi, grâce à toi. Repos. Tu l’as mérité.'
      },
      foe: {
        '1': 'L’Ordre t’a sur une liste. Mes ordres disent de te vendre quand même. Je les suis.'
      },
      again: {
        '1': 'De quoi as-tu besoin ?'
      },
      trade: {
        '1': 'Prends ce qu’il te faut. L’Ordre s’occupe des siens.'
      },
      order: {
        '1': 'Rien, pour l’instant. Ça n’arrive pas souvent. Profites-en.',
        say: 'Que veut l’Ordre de moi ?'
      },
      rumor: {
        throne: {
          '1': 'L’Ordre voudra le trône de la Forteresse de l’Effroi. Il se souviendra de ceux qui ont aidé.'
        }
      },
      shopBack: {
        '1': 'Prends-en soin. C’est la propriété de l’Ordre tant que tu n’y as pas versé ton sang.'
      },
      bye: {
        '1': 'Continuez.'
      }
    },
    trainerGeo: {
      hello: {
        '1': 'Doucement. La montagne ne va nulle part.',
        '2': 'On m’appelle Vieux Pied-de-Pierre. J’écoute le sol. Parfois, il répond.'
      },
      core: {
        '1': 'La montagne est différente depuis que tu es descendu là-bas. Plus calme, ou plus vide.',
        '1__f': 'La montagne est différente depuis que tu es descendue là-bas. Plus calme, ou plus vide.'
      },
      dragon: {
        '1': 'Un dragon a survolé le pic hier et nous a laissés en paix. C’est ton œuvre, paraît-il.'
      },
      again: {
        '1': 'Te voilà. Je pensais que tu reviendrais.'
      },
      train: {
        '1': 'Plante tes pieds. Tu sens ça ? Non ? C’est par là que nous commençons.'
      },
      class: {
        '1': 'Nous dressons des murs, faisons surgir des pointes et brisons le sol quand il le faut.',
        '2': 'La Force pour bouger la pierre. L’Intelligence pour savoir où elle veut aller.',
        say: 'Que fait un Géomancien ?'
      },
      ready: {
        strong: {
          '1': 'La pierre te connaît, maintenant. Apprends le reste quand tu seras prêt.'
        },
        able: {
          '1': 'Tu es assez stable pour la leçon suivante.'
        },
        weak: {
          '1': 'Pas encore. La pierre ne bougera pas pour toi. Développe ta Force.'
        }
      },
      factions: {
        '1': 'Aucune. Les ordres et les guildes vont et viennent. La montagne reste.',
        say: 'Quelle faction sers-tu ?'
      },
      trainBack: {
        '1': 'Prends ton temps. Le sol est patient.'
      },
      bye: {
        '1': 'Marche doucement.'
      }
    },
    trainerAether: {
      hello: {
        '1': 'Ah, attends, ne touche pas ça ! Ni ça. Mets-toi sur le tapis, le tapis est sûr.',
        '2': 'Pim le Mécanicien. Je construis des armes à feu, des tourelles et beaucoup de jauges de chaleur.'
      },
      core: {
        '1': 'Tu as donné le noyau au Cercle ! Je n’ai presque pas dormi depuis. Dans le bon sens.'
      },
      oracle: {
        '1': 'Le Cercle est furieux à cause de l’oracle. Moi, je construis des trucs. Je préfère ne pas m’en mêler.'
      },
      friend: {
        '1': 'Tu es un ami du Cercle, donc tes leçons sont moins chères. J’ai fait la paperasse.',
        '1__f': 'Tu es une amie du Cercle, donc tes leçons sont moins chères. J’ai fait la paperasse.'
      },
      foe: {
        '1': 'Le Cercle dit que je ne devrais pas t’enseigner. Je le ferai quand même. Ne leur dis pas.'
      },
      again: {
        '1': 'Oh bien, tu as encore tous tes doigts.'
      },
      train: {
        '1': 'Bon. La sécurité d’abord, puis la partie bruyante.'
      },
      class: {
        '1': 'Armes à feu, tourelles et jauge de chaleur. Tirer, construire, et purger avant de se bloquer.',
        '2': 'C’est surtout de la Technique. Un peu d’Intelligence pour les grosses machines.',
        say: 'Qu’est-ce qu’un Éther-Tech ?'
      },
      ready: {
        strong: {
          '1': 'Tu te débrouilles avec une tourelle, maintenant. Prends les grosses machines.'
        },
        able: {
          '1': 'Des mains sûres. Tu es prêt pour la suivante.',
          '1__f': 'Des mains sûres. Tu es prête pour la suivante.'
        },
        weak: {
          '1': 'Ta visée est encore un peu tremblante. Mets des points en Technique.'
        }
      },
      heat: {
        '1': 'Tout se bloque quelques secondes. Purge tôt, purge souvent. Fais-moi confiance.',
        say: 'Que se passe-t-il si je surchauffe ?'
      },
      trainBack: {
        '1': 'Et n’oublie pas de purger la chaleur avant qu’elle ne te purge.'
      },
      bye: {
        '1': 'Fais attention, là-bas !'
      }
    },
    ironHealer: {
      hello: {
        '1': 'Bottes à la porte, s’il te plaît. Je viens de balayer.',
        '2': 'Mère Brynja. J’ai remis la plupart des os cassés de cette montagne.'
      },
      ending: {
        '1': 'Tu es allé à la Forteresse de l’Effroi et tu en es revenu. Assieds-toi. Laisse-moi te regarder.',
        '1__f': 'Tu es allée à la Forteresse de l’Effroi et tu en es revenue. Assieds-toi. Laisse-moi te regarder.'
      },
      again: {
        '1': 'Toujours en vie. Bien. Assieds-toi.'
      },
      heal: {
        '1': 'Bois ça, et ne fais pas cette tête. Tes fioles sont pleines.'
      },
      mana: {
        '1': 'Tiens. C’est affreux. Bois-la quand ta magie s’épuise, pas avant.'
      },
      potions: {
        '1': 'Je peux te vendre une ceinture plus longue. Cinq fioles, c’est tout ce qu’on peut porter en courant encore.',
        say: 'Puis-je porter plus de potions ?'
      },
      rumor: {
        tundra: {
          '1': 'La toundra prend les doigts et les orteils. Reste en mouvement, et ne t’endors pas dans la neige.'
        },
        temple: {
          '1': 'Il y a un temple englouti au-delà de la toundra. Les nagas, là-bas, ne font pas de prisonniers.'
        },
        rift: {
          '1': 'Quoi que ce soit dans cette faille, je ne peux pas le recoudre. Ne le laisse pas t’atteindre.'
        }
      },
      healBack: {
        '1': 'File. Et mange quelque chose, tu es trop maigre.'
      },
      bye: {
        '1': 'Reviens en un seul morceau.'
      }
    },
    exiledSovereign: {
      hello: {
        '1': 'Toi. C’est toi qui as ouvert ma porte.',
        '2': 'J’enseigne dans une cave, maintenant, parce qu’il faut bien manger. Ne prends pas ça pour du pardon.'
      },
      ending: {
        '1': 'Donc le trône est décidé, et Oakhaven n’est que cendres. J’espère que ça en valait la peine.'
      },
      again: {
        '1': 'Tu es de retour. Mes honoraires n’ont pas changé.'
      },
      train: {
        '1': 'Je t’apprendrai à commander. Si tu le mérites, c’est une autre question.'
      },
      class: {
        '1': 'Quelqu’un que les autres suivent. Les gardes viennent quand tu appelles et se battent sur ta parole.',
        '2': 'Ça repose sur le Charisme. Tu en as. C’est ce qui rend le pardon si difficile.',
        say: 'Qu’est-ce qu’un Grand Souverain ?'
      },
      ready: {
        strong: {
          '1': 'Tu as la présence pour tout ça. J’aurais voulu que tu l’emploies mieux.'
        },
        able: {
          '1': 'Tu es prêt pour la leçon suivante. Je ne ferai pas semblant d’en être content.',
          '1__f': 'Tu es prête pour la leçon suivante. Je ne ferai pas semblant d’en être content.'
        },
        weak: {
          '1': 'Personne ne te suivrait encore. Travaille ton Charisme.'
        }
      },
      oakhaven: {
        '1': 'Trois cents ans. Ma famille a bâti ces murs.',
        '2': 'Ne t’explique pas, je te prie. Rien de ce que tu dirais ne pourrait réparer ça.',
        say: 'À propos d’Oakhaven...'
      },
      trainBack: {
        '1': 'Va. Entraîne-toi sur quelqu’un d’autre.'
      },
      bye: {
        '1': 'Laisse-moi, je te prie.'
      }
    },
    trainerChrono: {
      fled: {
        '1': 'Tu l’as tuée. Je le voyais venir depuis des années, et ça fait mal quand même.',
        '2': 'Je suis le Gardien des Heures. Je t’enseignerai. Elle m’avait dit que je le ferais.'
      },
      hello: {
        '1': 'Te voilà. Je t’attends depuis un moment. Ou je t’aurai attendu.',
        '2': 'Je suis le Gardien des Heures. J’enseigne à plier un peu le temps.'
      },
      freed: {
        '1': 'Elle est libre. Pour une fois, je ne sais pas ce qui va se passer. C’est merveilleux.'
      },
      friend: {
        '1': 'Le Cercle pense du bien de toi, donc les leçons coûtent moins. Ils l’ont décidé la semaine dernière.'
      },
      foe: {
        '1': 'Le Cercle est en colère contre toi, maintenant. Ça passe. D’ici là, on restera discrets.'
      },
      again: {
        '1': 'Bon retour. Tu arrives juste à l’heure.'
      },
      train: {
        '1': 'Regarde bien. Puis regarde encore, un instant plus tôt.'
      },
      class: {
        '1': 'Nous figeons un ennemi dans le temps, pressons un ami, et reprenons une erreur.',
        '2': 'L’Intelligence pour voir le fil. La Technique pour le tirer.',
        say: 'Qu’est-ce qu’un Tisse-Temps ?'
      },
      ready: {
        strong: {
          '1': 'Tu tiens bien le fil. Prends le reste quand tu veux.'
        },
        able: {
          '1': 'Tu es prêt. Je le savais avant que tu demandes.',
          '1__f': 'Tu es prête. Je le savais avant que tu demandes.'
        },
        weak: {
          '1': 'Le fil n’arrête pas de glisser. Plus d’Intelligence, et plus de Technique.'
        }
      },
      oracle: {
        say: 'Parle-moi de l’oracle.',
        freed: {
          '1': 'Elle voyait toutes les fins sauf la sienne. Maintenant, elle va la découvrir.'
        },
        slain: {
          '1': 'Elle ne s’est pas défendue. Elle l’avait déjà vu. Ne me le redemande pas, je te prie.'
        },
        waits: {
          '1': 'Elle voit toutes les fins. C’est lourd à porter. Sois gentil avec elle.',
          '1__f': 'Elle voit toutes les fins. C’est lourd à porter. Sois gentille avec elle.'
        }
      },
      trainBack: {
        '1': 'Ça aura du sens plus tard. En général, c’est le cas.'
      },
      bye: {
        '1': 'Jusqu’à notre prochaine rencontre. Ou avant.'
      }
    },
    quest: {
      'banditChief': {
        'ask': { '1': "Attends ! N'ouvre pas encore cette cage. On peut trouver un arrangement.", '2': "Ces quatre-là valent plus pour le Syndicat que pour un petit village.", '3': "Laisse mes hommes les emmener, et 750 pièces d'or sont à toi. Personne n'a besoin de savoir." },
        'free': { 'say': "Garde ton or. Donne-moi la clé.", '1': "Soit ! Prends-la. Mais je n'oublierai pas ton visage." },
        'deal': { 'say': "Marché conclu. Emmenez-les.", '1': "Les hommes du chef emportent la cage, et l'or du Syndicat change de mains.", '2': "Un plaisir. Le Syndicat se souviendra de ton nom." }
      },
      seal: {
        ask: { '1': "Le Dragon Ancestral est mort, et la faille s'ouvre devant toi.", '2': "Tu pourrais la sceller maintenant, pour toujours. Les bêtes se rendormiraient.", '3': "Ou tu pourrais la laisser entrouverte, et laisser les plus braves affronter ce qui en sort." },
        seal: { say: "Scelle-la. Pour toujours.", '1': "La faille se referme comme une plaie qui guérit, et le ciel se tait." },
        ajar: { say: "Laisse-la entrouverte. Nous serons prêts.", '1': "La faille reste entrouverte, et quelque chose derrière elle rit." },
      },
      goblinKing: {
        ask: {
          '1': 'Arrête. S’il te plaît. Je me rends.',
          '2': 'Mon peuple pille parce qu’il a faim. C’est la vérité.',
          '3': 'Faisons plutôt un marché. Les tiens et les miens.'
        },
        slay: {
          '1': 'Le Roi gobelin tombe, et les Cavernes se vident.',
          '2': 'Sunford dort plus tranquille, et l’Ordre de Fer entend ton nom.',
          say: 'Pas de marché. Tes raids s’arrêtent ici.',
          3: 'Dites à Tusker... qu\'il a toujours été le meilleur roi.'
        },
        pact: {
          '1': 'Le commerce. Oui. Je le jure, sur ma couronne.',
          '2': 'Des marchands gobelins s’installent sur la place de Sunford et vendent ce qu’aucun forgeron d’ici ne saurait faire.',
          say: 'Arrête les raids et commerce plutôt avec Sunford. Jure-le.',
          3: 'Et pour Tusker, une place à table, la sienne. Ce n\'est pas négociable.'
        },
        ransom: {
          '1': 'Tout ? ...Soit. Prends-le et pars.',
          '2': 'Tu repars avec de l’or gobelin. Les raids reprendront, mais le Syndicat approuve.',
          say: 'Donne-moi ton trésor et tu peux garder ta couronne.',
          3: 'Prends l\'or. Mais la selle reste. Tusker aime sa selle.'
        }
      },
      siege: {
        ask: {
          '1': 'Assez. Tu te bats bien, je te l’accorde.',
          '2': 'Le Syndicat paie bien mieux que cette ville ne le fera jamais.',
          '3': 'Ouvre-nous la porte ce soir, et un tiers d’Oakhaven est à toi.'
        },
        defend: {
          '1': 'Alors le Syndicat te traquera sur toutes les routes. Souviens-toi que j’ai proposé.',
          '2': 'La porte tient. Oakhaven s’enrichit derrière elle, et ses armuriers se souviennent de ton nom.',
          say: 'La porte reste fermée. Prends ton armée et pars.'
        },
        betray: {
          '1': 'Sage. Madame Ash sera ravie de l’apprendre.',
          '2': 'Oakhaven brûle. Dans les ruines, un marché noir s’ouvre, et un alchimiste enseigne en secret.',
          '3': 'Les armuriers sont partis, et l’Ordre de Fer te traite de traître.',
          say: 'Un tiers de la ville. D’accord. La porte s’ouvre cette nuit.'
        }
      },
      core: {
        ask: {
          '1': 'Le Colosse n’est plus que ferraille. Je n’aurais jamais cru vivre pour le voir.',
          '2': 'Et voilà le noyau. Il ronronne encore. Il est chaud, si on le touche.',
          '3': 'Tu es arrivé le premier. Alors... qu’en fait-on ?',
          '3__f': 'Tu es arrivée la première. Alors... qu’en fait-on ?'
        },
        destroy: {
          '1': 'La lumière s’éteint, et les golems tombent là où ils se tiennent.',
          '2': 'En remerciement, l’Ordre de Fer envoie ses propres armuriers à Ironhold.',
          say: 'Recule. Je vais le briser.'
        },
        study: {
          '1': 'Tu en sais assez pour déplacer le noyau sans l’éveiller.',
          '2': 'En une saison, les forges d’Ironhold fabriquent des ouvrages d’éther que personne n’a jamais vus.',
          say: 'Le Cercle devrait l’étudier. Je crois pouvoir le sortir sans danger.'
        },
        sell: {
          '1': 'De l’or. Pour la chose qui a tué mes mineurs. Prends-le et pars.',
          '2': 'Une fortune change de mains. Le noyau reste allumé, et les mines ne seront plus jamais calmes.',
          say: 'Le Syndicat a fait la meilleure offre.'
        }
      },
      oracle: {
        ask: {
          '1': 'J’ai vu cet instant plus de fois que je ne peux le compter.',
          '2': 'Dans la moitié, tu me libères. Dans l’autre moitié, tu prends ce que je garde.',
          '3': 'Choisis. J’aimerais, juste une fois, ne pas savoir ce qui vient ensuite.'
        },
        free: {
          '1': 'Oh. Je n’avais pas vu ça. Vraiment pas.',
          '2': 'L’oracle s’élève à travers l’eau et disparaît. Son élève reste pour enseigner.',
          say: 'Ne bouge pas. Je brise tes chaînes.'
        },
        slay: {
          '1': 'Oui. C’est l’autre moitié.',
          '2': 'Elle ne résiste pas. Le Sablier du Gardien du temps est à toi.',
          '3': 'Son dernier élève fuit le temple, et le Cercle ne te pardonnera pas.',
          say: 'Je suis venu pour le sablier.',
          say__f: 'Je suis venue pour le sablier.'
        }
      },
      dragon: {
        ask: {
          '1': 'Assez. Tu as des dents, petite créature.',
          '2': 'Le démon de la forteresse a enchaîné les miens. Je veux le voir brûler.',
          '3': 'Tue-moi, ou laisse-moi t’aider à le faire.'
        },
        slay: {
          '1': 'La montagne tremble quand le dragon tombe. Son trésor est à toi.',
          '2': 'L’Ordre de Fer chante le tueur de dragon.',
          say: 'Je ne marchande pas avec les dragons.'
        },
        pact: {
          '1': 'Peu oseraient demander. Très bien. Nous chasserons ensemble.',
          '2': 'Quand tu marcheras sur la Forteresse de l’Effroi, un dragon volera au-dessus de toi.',
          say: 'Alors bats-toi avec moi contre l’Archidémon.'
        }
      },
      throne: {
        ask: {
          '1': 'Ainsi. Cela finit. Je n’aurais pas cru que ce serait toi.',
          '2': 'Mon trône ne restera pas vide. Qui le prend commande la forteresse et la faille.',
          '3': 'Trois émissaires attendent déjà à ma porte. Choisis qui viendra ensuite.'
        },
        order: {
          '1': 'L’Ordre tient la forteresse en garnison et scelle ce qu’il peut.',
          '2': 'Le royaume sera en sécurité, et on lui dira quoi faire.',
          say: 'L’Ordre de Fer le tiendra.'
        },
        syndicate: {
          '1': 'Le Syndicat s’installe avant l’aube.',
          '2': 'Désormais, tout a un prix, même la paix.',
          say: 'Le Syndicat des Cendres l’a mérité.'
        },
        circle: {
          '1': 'Le Cercle transforme la forteresse en école au-dessus de la faille.',
          '2': 'Ils appellent ça de la recherche. Tous les autres retiennent leur souffle.',
          say: 'Que le Cercle de l’Éther l’ait.'
        },
        shatter: {
          '1': 'Tu brises le trône de tes propres mains. Plus personne ne régnera d’ici.',
          '2': 'Les émissaires partent sans un mot.',
          say: 'Personne ne l’aura. Je le brise.'
        },
        claim: {
          '1': 'Le trône est froid, et il te va.',
          '2': 'Trois factions découvrent qu’elles ont un ennemi commun.',
          say: 'Je le prendrai moi-même.'
        }
      }
    },
    bark: {
      caravanGuard: { raiders: { 1: "Des pillards… au nord…" } },
      woodsTrader: { hopOn: { 1: "Des bandits, monte !" }, thanks: { 1: "Tu m'as sauvé la vie, mon chariot et ma mule ! Tiens, c'est tout ce que j'ai sur moi." } },
      'trainerBlood': { 'offer': { '1': "Le Syndicat te remercie. Et il t'envoie moi. Ma première leçon est pour toi, gratuitement." } },
      hero: { follow: { 1: "Suivez-moi, si vous voulez vous venger !" }, bags: { 1: "Je devrais regarder dans mes sacs. Il y a peut-être mieux à équiper." }, cage: { 1: 'Quelqu’un crie à l’aide ?' }, dog: { 1: "Et toi, d’où viens-tu ?" }, herb: { 1: "Je pourrais en faire des potions, si je trouve un maître !" }, hunt: { 1: 'Quelqu’un d’autre traque cette bête.' }, levelUp: { 1: 'Je suis devenu plus fort !' }, king: { 1: "Le Roi Gobelin doit se cacher quelque part par ici !" }, gnomes: { 1: "Des gnomes enchaînés ? Je pourrais peut-être en libérer quelques-uns." }, introLeave: { 1: "Laisse-moi tranquille !" }, introHit: { 1: "Aaargh !" }, hurt: { 1: "Aïe !", 2: "Ouille !", 3: "Ouf !" }, hurtHard: { 1: "Aaargh !", 2: "Gaaah !", 3: "Aaaah !" }, introPrelude: { 1: "Je n'étais qu'une jeune recrue en première mission, seul à traverser les champs gelés… quand quelque chose d'énorme a fondu sur moi depuis le ciel.", '1__f': "Je n'étais qu'une jeune recrue en première mission, seule à traverser les champs gelés… quand quelque chose d'énorme a fondu sur moi depuis le ciel." } },
      trainerPyro: { help: { 1: 'À l’aide, quelqu’un !' }, clean: { 1: "Pas une égratignure ! Frimeur." }, tally: { 1: "Des bâtons de comptage. Ils comptaient les caravanes." }, crown: { 1: "Une couronne ! Les bandits obéissent donc au Roi gobelin." } },
      sbMasterIronmonk: { help: { 1: 'Des monstres ! Au secours !' }, cart: { 1: "Accroche-toi !" }, hoard: { 1: "Tout ce qu'ils dérobent finit ici, en bas." } },
      sbMasterAether: { fight: { 1: 'Affronte-moi, Chimère !' } },
      sbMasterBeastcaller: { introHelp: { 1: "Ne t'inquiète pas, paysan, je vais vaincre ce monstre !" }, introSure: { 1: "Sois-en assuré !" }, help: { 1: 'On nous a enlevés !' }, hit: { 1: "Aïe ! Attention aux tonneaux !" }, trapdoor: { 1: "Une trappe sous un chariot. Voilà donc comment ils nous ont eus." } },
      sphinx: {
        intro: { '1': "Réponds-moi, petit, ou sois enseveli sous mon sable." },
        riddle: { '1': "Une énigme, donc. Marche là où je te montre, dans cet ordre." },
        sand: { '1': "Cinq, cette fois. Et mon sable n'attendra pas." },
        death: { '1': "Tu as bien répondu. Le sable est à toi." },
      },
      leviathan: {
        intro: { '1': "Tu marches dans mon eau, maintenant." },
        sink: { '1': "Tes petites îles sombrent." },
        grab: { '1': "Descends dans les profondeurs avec moi !" },
        death: { '1': "La marée se retire, et ne revient pas." },
      },
      hydra: {
        intro: { '1': "Tranche une tête, et deux repousseront !" },
        heads: { '1': "Plus de têtes, plus de crocs !" },
        rage: { '1': "Tu veux nous brûler ? Alors brûle avec nous !" },
        death: { '1': "Plus de têtes. Plus jamais." },
      },
      elderDragon: {
        intro: { '1': "Je dormais sous le monde avant que ton peuple connaisse le feu." },
        flight: { '1': "Cache-toi donc derrière tes petites pierres." },
        rift: { '1': "La faille me rappelle. Pas encore !" },
        death: { '1': "Scelle-la, alors. Je suis las des ténèbres." },
      },
      'siegeHale': {
        'start': {
          '1': "Les voilà ! Tenez la porte !"
        },
        'ram': {
          '1': "Un bélier ! Abattez-le avant qu'il atteigne la porte !"
        },
        'horn50': {
          '1': "La moitié de la porte est tombée ! Tenez bon !"
        },
        'horn25': {
          '1': "La porte ne tiendra plus longtemps !"
        },
        'won': {
          '1': "Ils sont brisés ! Le Bastion tient !"
        }
      },
      'siegeMara': {
        'start': {
          '1': "Ils arrivent ! Tenez bon, tous !"
        },
        'ram': {
          '1': "Un bélier ! Arrêtez-le avant qu'il brise la porte !"
        },
        'horn50': {
          '1': "La moitié de la porte a cédé. Tenez bon !"
        },
        'horn25': {
          '1': "La porte lâche ! Repoussez-les !"
        },
        'won': {
          '1': "Ils fuient ! Le fort tient toujours !"
        }
      },
      banditChief: {
        whistle: {
          1: 'Debout, les gars ! Mordez-les !'
        }
      },
      lightDisciple: {
        freed: {
          '1': 'La lumière t’envoie. Je suis Sœur Aurelle. Cherche-moi à Sunford, je t’enseignerai la voie du Porte-Lumière.'
        }
      },
      trainerAegis: {
        freed: {
          '1': 'Merci de nous avoir délivrés des bandits ! Viens près du feu : nous t\'apprendrons tous, première leçon offerte.'
        },
        road: { '1': 'Tu nous as trouvés ! Les démons nous ont pris sur la route de Sunford. Nous partons pour Gué-du-Bastion : retrouve-nous au fort.' },
        next: { '1': 'Mara, à Sunford, te récompensera de nous avoir sauvés. Le Roi gobelin doit aussi être arrêté. À toi de choisir.' },
        wanted: { 1: "Regarde, une prime sur le Roi Gobelin ! Celui qui l’abat garde son trésor." }, under: { 1: "Un gouffre ! J'imagine qu'il va falloir trouver un moyen de sortir d'ici. En route !" }, barrel: { 1: "Attention, tonneau droit devant !" }, fear: { 1: "Celui-là, ils l'ont rayé. Quoi que ce soit, ils en ont peur." }, won: { 1: "Sunford est juste au-dessus de nous. Bien joué, héros !" },
        learn: { 1: "Allez, apprends ta compétence gratuite auprès de l'un de nous. Ensuite, nous pourrons repartir." }, leave: { 1: "Quittons cet endroit !" }
      },
      sfShadow: {
        road: { '1': 'Il était temps que quelqu’un vienne. Nous filons à Gué-du-Bastion. Cherche-nous au fort.' }
      },
      frostDisciple: {
        freed: {
          '1': 'C’est pour moi que tu es là ? Ivor Hask, disciple du Gardien du givre. Viens à Ironhold et je t’enseignerai.'
        }
      },
      windDisciple: {
        freed: {
          '1': 'Enfin libre ! Kestrel Vane, de la voie du Coureur des vents. Retrouve-moi à Oakhaven et je t’enseignerai.'
        }
      },
      freedFarmers: {
        freed: {
          '1': 'Tu nous as sauvés ! Nous sommes les Toller, fermiers. Retrouve-nous à Oakhaven, on a des ennuis à la maison.'
        }
      },
      freedHerbalist: {
        freed: {
          '1': 'Oh, merci ! Je suis Briar, herboriste. Viens me voir à Silverbridge. J’aurais bien besoin de ton aide.'
        }
      },
      freedPeddler: {
        freed: {
          '1': 'Que tes bottes soient bénies ! Odo Marrow, colporteur. Viens me voir à Sunford, j’aurai des marchandises pour toi.'
        }
      },
      rebelGoblin: {
        down: { '1': 'À bas le roi !' },
        nomore: { '1': 'Plus jamais de roi, jamais !' },
        free: { '1': 'Pour la liberté !' }
      },
      rebelGnome: {
        down: { '1': 'À bas le roi !' },
        nomore: { '1': 'Plus jamais de roi, jamais !' },
        free: { '1': 'Pour la liberté !' },
        thanks: { '1': 'Merci, nous sommes libres !' }
      },
      goblinKing: {
        intro: {
          '1': 'Personne n\'égratigne Tusker ! Il vient de prendre son bain !'
        },
        dazed: {
          '1': 'Tusker ? Cligne deux fois des yeux si tu m\'entends !'
        },
        charge: {
          '1': 'Écrase-les, Tusker !'
        },
        horn: {
          '1': 'À moi, les gars ! Gobelins, à moi !'
        },
        dismount: {
          '1': 'Va, Tusker, cours ! Je finis ça moi-même !'
        },
        return: {
          '1': 'Tusker ! Encore une fois !'
        },
        throne: {
          '1': "Mon trône ! Tusker, espèce de gros balourd poilu !"
        }
      },
      dragon: {
        takeoff: {
          '1': 'Assez. Que le ciel te brûle.'
        },
        flight2: {
          '1': 'Je n’en ai pas fini avec toi !'
        }
      },
      archDemon: {
        gate: {
          '1': 'La porte est ouverte. Personne ne sort.'
        },
        dive: {
          '1': 'À genoux.'
        }
      },
      chimera: {
        intro: {
          '1': "Trois têtes, une seule faim. Laquelle mordra la première ?"
        },
        twin: {
          '1': "Deux d'entre nous, maintenant. Choisis bien ton côté."
        },
        tail: {
          '1': "Ma queue ! Tu vas le payer !"
        },
        death: {
          '1': "Trois têtes, et aucune ne l'a vu venir."
        }
      },
      centaurWarchief: {
        intro: {
          '1': "Fuis si tu veux. Mes flèches courent plus vite."
        },
        raiders: {
          '1': "Cavaliers ! Écrasez-les !"
        },
        rear: {
          '1': "Assez de flèches. Je vais te piétiner !"
        },
        death: {
          '1': "Les plaines se souviendront de mes sabots."
        }
      },
      cyclops: {
        intro: {
          '1': "Quelque chose de petit est ici. Approche. Laisse-moi voir."
        },
        cover: {
          '1': "Fini de regarder. Tu n'auras pas mon œil !"
        },
        blind: {
          '1': "Je ne te vois pas, mais je t'entends !"
        },
        death: {
          '1': "Le noir. Tout est devenu noir."
        }
      },
      frostJarl: {
        hammer: {
          '1': 'Ne bouge plus, petit.',
          '1__f': 'Ne bouge plus, petite.'
        },
        iceBreak: {
          '1': 'Le lac va t’engloutir !'
        }
      }
    },
    mayorBrenna: {
      hello: {
        '1': 'Attention à la charrette ! Pardon, tout bouge sur ce pont. Bienvenue à Silverbridge.',
        '2': 'Je suis la maire, Brenna Quill. Tout ce qui est perdu, cassé ou en retard finit sur mon bureau.'
      },
      ending: {
        '1': 'Tout le fleuve parle de toi. Le commerce n’a jamais été aussi bon. Alors, merci.'
      },
      again: {
        '1': 'Encore toi ? Tant mieux. Essaie de ne pas bloquer les charrettes.'
      },
      who: {
        '1': 'Maire depuis neuf ans. Avant, je vendais de la corde. Au fond, c’est le même métier : tout faire tenir.',
        '2': 'La ville vote chaque printemps. Pour l’instant, personne d’autre ne veut du bureau.'
      },
      town: {
        '1': 'D’abord le pont. Puis un marché dessus, puis des maisons, puis des maisons sur les maisons.',
        '2': 'Attention aux fontaines. Les enfants tombent dedans. Les adultes aussi, les jours de marché.',
        say: 'Parle-moi de Silverbridge.'
      },
      masters: {
        '1': 'Pour chacune. Bouclier, feu, ombre, pierre. Un maître de chaque, tous sur un seul pont.',
        '2': 'Les élèves viennent de partout. C’est bon pour les auberges. Moins pour mes fenêtres.',
        say: 'Il y a vraiment un maître pour chaque classe ici ?'
      },
      river: {
        '1': 'Tout ce que le fleuve apporte. Poisson, soie, acier d’Ironhold, parfois une caisse de poules furieuses.',
        '2': 'Et tous les marchands de Silverbridge n’ont pas d’enseigne. Garde l’œil ouvert.',
        say: 'Qu’est-ce qu’on échange ici ?'
      },
      rumor: {
        crags: {
          '1': 'Les bateaux du nord n’arrivent plus. Quelque chose brûle là-haut, dans les Rocs de Cendre.'
        },
        mines: {
          '1': 'Pas d’acier d’Ironhold ce mois-ci. Les nains disent que quelque chose tourne mal dans leurs mines.'
        },
        tundra: {
          '1': 'Les marchands de fourrures ne traversent plus la toundra. Ils disent que les géants sont en marche.'
        },
        far: {
          '1': 'Les marchands ne parlent plus du grand nord qu’à voix basse. Ce qui vit là-haut n’achète rien.'
        }
      },
      bye: {
        '1': 'File. Et si on te demande, le péage du pont est très raisonnable.'
      }
    },
    sbHealer: {
      hello: {
        '1': 'Hm ? Oh, un patient. Pardon, je reposais mes yeux. Les guérisseurs font ça.',
        '2': 'Frère Ansel. Entre, assieds-toi. La chaise est plus confortable qu’elle n’en a l’air.'
      },
      again: {
        '1': 'Ah, te revoilà. Et moi qui venais juste de m’asseoir.'
      },
      heal: {
        '1': 'Allonge-toi, ferme les yeux. Pas trop longtemps, sinon je m’endors aussi. Voilà, fioles pleines.'
      },
      mana: {
        '1': 'Tonique au chapeau luisant. Bon pour l’esprit, mauvais pour l’haleine. Bois-le lentement.'
      },
      potions: {
        '1': 'Bois-en une avant d’être désespéré. Les héros attendent toujours trop longtemps.',
        '2': 'Pour en porter plus, je vends des ceintures plus longues. Remplir les fioles, c’est gratuit.',
        say: 'Un conseil sur les potions ?'
      },
      sleep: {
        '1': 'Pas la nuit. Des élèves de toutes les classes qui s’entraînent. Il y a toujours un truc qui explose.',
        say: 'Tu dors parfois, au moins ?'
      },
      healBack: {
        '1': 'File. La prochaine fois, viens pour un thé plutôt que pour des bandages.'
      },
      bye: {
        '1': 'Attention aux marches. La moitié de mes patients ont juste trébuché dessus.'
      }
    },
    sbArmorer: {
      forge: {
        '1': 'Sers-toi de la forge. Crie si quelque chose prend feu.'
      },
      learnSmith: {
        '2': 'Frappe quand ça rougeoie le plus. Trois bons coups font une bonne pièce.',
        '1': 'Tu veux essayer le marteau toi-même ? Ça ne me dérange pas de partager la forge.'
      },
      ore: { '1': 'Joli minerai. Montre-moi ce que tu vends, je paie à la pépite.' },
      sellBack: { '1': 'Avec plaisir. Silverbridge paie toujours un juste prix.' },
      forgeBack: {
        '1__f': 'Regarde-moi ça ! Tu es douée.',
        '1': 'Regarde-moi ça ! Tu es doué.'
      },
      hello: {
        '1': 'Ha ! Regarde-moi cette bosse. J’espère qu’on t’a remboursé cette armure.',
        '2': 'Greta Ironvein. Mes armures rentrent à la maison avec leur propriétaire. À chaque fois, jusqu’ici.'
      },
      again: {
        '1': 'Encore toi ! Toujours en un seul morceau. Mon genre de client préféré.'
      },
      trade: {
        '1': 'Vas-y, tape dessus. Aussi fort que tu veux.'
      },
      who: {
        '1': 'Famille de la montagne. J’ai descendu le fleuve pour le commerce et je suis restée pour le poisson.'
      },
      steel: {
        '1': 'Ce n’est pas l’épaisseur. C’est là où elle plie. Une bonne armure plie là où tu plies.',
        '2': 'Mais la plaque lourde demande de la Force. Sans ça, tu vas te dandiner comme un canard.',
        say: 'C’est quoi, une bonne armure ?'
      },
      shopBack: {
        '1': 'Porte-la bien. Rapporte-moi les bosses, j’adore les bonnes histoires.'
      },
      bye: {
        '1': 'File. Et ne te fais pas toucher là où je ne t’ai pas protégé.'
      }
    },
    sbWeapons: {
      hello: {
        '1': 'Ah, un client qui a du goût. Je le vois toujours. Ça se voit à ta façon d’entrer.',
        '2': 'Corvin Ashby, des Belles Lames d’Ashby. Oui, ce Ashby-là. Tu as forcément entendu parler de moi.'
      },
      again: {
        '1': 'Déjà de retour ? On revient toujours chez Corvin.'
      },
      trade: {
        '1': 'Chaque lame polie à la main. À ma main, en fait. Attention au reflet.'
      },
      who: {
        '1': 'Le meilleur vendeur de lames du fleuve. Demande à n’importe qui. Ou lis juste mon enseigne.'
      },
      blades: {
        '1': 'Prends-en une qui te va. Mains rapides, lame légère. Bras solides, lame lourde.',
        '2': 'Et elle doit avoir de l’allure. Personne ne fuit un héros avec une épée moche.',
        say: 'Comment choisir une bonne arme ?'
      },
      shopBack: {
        '1': 'Excellent choix. Pas aussi excellent que ma coiffure, mais presque.'
      },
      bye: {
        '1': 'Surtout, dis à tout le monde où tu l’as achetée.'
      }
    },
    sbJeweler: {
      hello: {
        '1': 'Psst ! Par ici ! Bagues, amulettes, pierres porte-bonheur. Le meilleur étal du pont.',
        '2': 'Moi, c’est Tam Marlow. Je suis petit, mais mes prix sont encore plus petits.'
      },
      again: {
        '1': 'Mon client préféré ! Ne dis pas aux autres que j’ai dit ça.'
      },
      trade: {
        '1': 'Tout est vrai. En général. Bon, celle-là est en verre, mais c’est du très joli verre.'
      },
      who: {
        '1': 'J’ai grandi sur ce pont. Je connais chaque fissure, chaque chat et chaque raccourci.'
      },
      gossip: {
        '1': 'Le professeur Sprocket s’est encore brûlé les sourcils. Troisième fois ce mois-ci.',
        '2': 'Et la maire est au courant pour les marchands sans enseigne. Je m’en occupe.',
        say: 'Des ragots intéressants ?'
      },
      shopBack: {
        '1': 'Un plaisir de faire affaire ! Parles-en à tes amis. Pas aux gardes.'
      },
      bye: {
        '1': 'À plus ! Je serai juste ici. Sans doute.'
      }
    },
    sbMasterAegis: {
      hello: {
        '1': 'Ha ! Encore un jeunot. Menton levé, épaules en arrière. Un bouclier marche mieux avec un sourire.',
        '2': 'Dame Helga Stormshield. J’ai tenu ce pont, autrefois. Aujourd’hui, j’apprends aux autres à tenir bon.'
      },
      again: {
        '1': 'Te voilà ! Bouclier levé ? Bien. Le sourire ? Encore mieux.'
      },
      train: {
        '1': 'Pieds écartés. Penche-toi. Quand je pousse, tu ne bouges pas. Prêt ? Hop !'
      },
      class: {
        '1': 'Tu te tiens devant, pour que les autres n’aient pas à le faire. Le plus beau métier du monde.',
        '2': 'De la Force pour lever le bouclier. De l’Endurance pour le tenir jusqu’au dîner.',
        say: 'Que fait vraiment un Chevalier de l’Égide ?'
      },
      ready: {
        strong: {
          '1': 'Tu es un vrai rempart maintenant, mon petit. Prends la leçon que tu veux.'
        },
        able: {
          '1': 'Les jambes solides ! Tu es prêt pour la suivante.'
        },
        weak: {
          '1': 'Pas encore. Une bonne poussée et tu tomberais. Plus de Force et d’Endurance, s’il te plaît.'
        }
      },
      bridge: {
        '1': 'Il y a quarante ans, contre des pirates du fleuve. Six d’entre nous, une porte, une très longue nuit.',
        '2': 'On n’a pas gagné en frappant le plus fort. On a gagné en ne bougeant pas. Souviens-t’en.',
        say: 'Tu as tenu ce pont ?'
      },
      trainBack: {
        '1': 'Beau travail ! Maintenant, mange quelque chose. Les boucliers, c’est lourd.'
      },
      bye: {
        '1': 'Garde la tête haute, là-dehors !'
      }
    },
    sbMasterPyro: {
      hello: {
        '1': 'Entre donc. Attention aux notes, et surtout, n’éternue pas près du brasero.',
        '2': 'Magister Ignatius Vale. J’enseigne le feu sur un pont. Il y a de l’eau partout, vois-tu.'
      },
      again: {
        '1': 'Ponctuel. Excellent. Reprenons là où nous nous étions arrêtés.'
      },
      train: {
        '1': 'Observe. Une petite flamme, bien immobile. Les grandes flammes, c’est facile. Les petites demandent du talent.'
      },
      class: {
        '1': 'N’importe qui peut allumer un feu. Un pyromancien décide où il va, et où il s’arrête.',
        '2': 'Tout vient de l’Intelligence. Plus tard, la Technique aide, quand le feu demande une main sûre.',
        say: 'Que fait vraiment un pyromancien ?'
      },
      ready: {
        strong: {
          '1': 'Ta maîtrise est excellente. Je n’ai presque plus rien à corriger. Choisis librement.'
        },
        able: {
          '1': 'Satisfaisant. Plus que satisfaisant, en vérité. Tu peux prendre la leçon suivante.'
        },
        weak: {
          '1': 'Pas encore. Ta flamme vacille. Un esprit plus vif, s’il te plaît. Plus d’Intelligence.'
        }
      },
      sprocket: {
        '1': 'Un homme brillant. Bruyant, imprudent et brillant. Je garde un seau près de sa porte.',
        say: 'Que penses-tu du professeur Sprocket ?'
      },
      trainBack: {
        '1': 'Entraîne-toi près de l’eau. J’insiste.'
      },
      bye: {
        '1': 'Bonne journée. Et garde bien tes manches retroussées.'
      }
    },
    sbMasterShadow: {
      hello: {
        '1': 'Tu me cherches ? Je suis à côté de toi depuis la fontaine. Tu es passé devant moi deux fois.',
        '2': 'Nyx Halloway. La meilleure cachette, c’est la foule, et ce pont est le plus animé qui soit.'
      },
      again: {
        '1': 'Re-salut. Je suis là depuis un moment. Tu avais remarqué ? Non ? Parfait.'
      },
      train: {
        '1': 'Leçon numéro un : marche comme si tu étais chez toi. Personne ne regarde deux fois quelqu’un qui est chez lui.'
      },
      class: {
        '1': 'Ne jamais être là où on regarde. Se faufiler, un coup rapide, et se fondre à nouveau dans la foule.',
        '2': 'De la Dextérité pour des pieds et des mains vifs. De la Technique, pour que le coup porte.',
        say: 'C’est quoi, une bonne Lame de l’ombre ?'
      },
      ready: {
        strong: {
          '1': 'Tu es vraiment discret maintenant. Prends ce qui reste, tu l’as mérité.'
        },
        able: {
          '1': 'Le pas léger ! Tu es prêt pour le tour suivant.'
        },
        weak: {
          '1': 'Pas encore. Je t’entends arriver depuis la fontaine. Plus de Dextérité.'
        }
      },
      past: {
        '1': 'Avant, je faisais les poches sur ce pont même. Et j’étais doué, en plus.',
        '2': 'Puis la maire m’a attrapé et m’a donné un travail, pas une cellule. Ne lui dis pas que je suis reconnaissant.',
        say: 'Comment as-tu appris tout ça ?'
      },
      trainBack: {
        '1': 'Maintenant, va t’entraîner. Essaie de ne pas te faire attraper par moi.'
      },
      bye: {
        '1': 'À plus. Enfin, toi, tu ne me verras pas.'
      }
    },
    sbMasterSovereign: {
      hello: {
        '1': 'Oh ! Bonjour, bonjour. Pardonne-moi, je bavardais avec mes gardes. Ils écoutent si bien.',
        '2': 'Percival Ashcombe. Je pourrais enseigner dans un château, mais on n’apprend à mener que là où sont les gens.'
      },
      again: {
        '1': 'Mon cher ami ! On continue ? Seulement si tu en as envie, bien sûr.'
      },
      train: {
        '1': 'Bien. Un bon ordre est clair, aimable, et donné une seule fois. Comme ceci.'
      },
      class: {
        '1': 'Un meneur. Tes gardes viennent à tes côtés et se battent avec toi, pas seulement pour toi.',
        '2': 'Le Charisme, c’est tout. On suit les gens qu’on aime bien. Et ceux qui retiennent notre nom.',
        say: 'C’est quoi, un Grand Souverain ?'
      },
      ready: {
        strong: {
          '1': 'Splendide ! Les gens te suivraient n’importe où maintenant. Prends toutes les leçons.'
        },
        able: {
          '1': 'Tes gardes t’écouteraient. Tu es prêt pour la leçon suivante.'
        },
        weak: {
          '1': 'Pas tout à fait, j’en ai peur. Un peu plus de Charisme, et ils viendront.'
        }
      },
      please: {
        '1': 'Toujours. En criant, on se fait obéir. En disant s’il vous plaît, on gagne la loyauté, et elle dure plus longtemps.',
        say: 'Tu dis vraiment s’il vous plaît à tes gardes ?'
      },
      trainBack: {
        '1': 'Très beau travail. Pense à les remercier après.'
      },
      bye: {
        '1': 'Prends bien soin de toi, et salue tout le monde de ma part.'
      }
    },
    sbMasterGeo: {
      hello: {
        '1': 'Attention à la mousse, mon petit, elle a eu une longue semaine. Bon, laisse-moi te regarder.',
        '2': 'Grand-mère Tova Deeproot. Le lit du fleuve ici, c’est de la belle pierre, jusqu’en bas.'
      },
      again: {
        '1': 'Déjà de retour ? Assieds-toi, je viens de faire du thé. Du thé de pierre. C’est surtout du thé.'
      },
      train: {
        '1': 'Les mains à plat sur le sol. Pas comme ça. Comme si tu caressais un chien endormi.'
      },
      class: {
        '1': 'On demande de l’aide au sol. Un mur quand il en faut un, un pic quand quelqu’un est malpoli.',
        '2': 'La pierre, c’est comme un jardin. La Force pour creuser, l’Intelligence pour savoir où planter.',
        say: 'Que fait un Géomancien ?'
      },
      ready: {
        strong: {
          '1': 'Le sol t’aime bien maintenant. Apprends ce qui te plaît, mon petit.'
        },
        able: {
          '1': 'De bonnes racines ! Tu es prêt pour la leçon suivante.'
        },
        weak: {
          '1': 'Pas encore, mon cœur. La pierre ne bouge pas pour toi. D’abord plus de Force.'
        }
      },
      garden: {
        '1': 'Quarante ans de travail. Chaque rocher cultivé à la main. Enfin, par magie. Surtout à la main.',
        '2': 'Prends un caillou en partant. Ça fait de très jolis cale-portes.',
        say: 'C’est un jardin en pierre ?'
      },
      trainBack: {
        '1': 'Très bien. Maintenant, va creuser quelque chose. Doucement.'
      },
      bye: {
        '1': 'File. Couvre-toi bien, c’est humide près du fleuve.'
      }
    },
    sbMasterAether: {
      plains: { '1': 'Toi ! Tu étais dans les plaines ce jour-là ! Cette chimère m’a échappé. Je la traque toujours.' },
      hello: {
        '1': 'Bienvenue, bienvenue ! Tu arrives pile pour la démonstration. Bouche-toi les oreilles, s’il te plaît.',
        '2': 'Professeur Quint Sprocket. Le fleuve fait tourner mes roues gratuitement. Où d’autre enseigner ?'
      },
      again: {
        '1': 'Ah, mon élève préféré ! La démonstration d’aujourd’hui est extra bruyante.'
      },
      train: {
        '1': 'Regarde le tableau. Maintenant, oublie le tableau et regarde la machine.'
      },
      class: {
        '1': 'On se sort des ennuis en construisant. Un pistolet, une tourelle, et une jauge de chaleur pour rester honnête.',
        '2': 'La Technique pour viser, l’Intelligence pour les trucs malins. Idéalement les deux.',
        say: 'Que fait vraiment un Éther-Tech ?'
      },
      ready: {
        strong: {
          '1': 'Merveilleux ! Tu pourrais donner mes cours. Mais ne le fais pas, s’il te plaît. Prends le reste.'
        },
        able: {
          '1': 'Une main sûre ! Tu es prêt pour la machine suivante.'
        },
        weak: {
          '1': 'Pas encore. Ta visée dérive. Plus de Technique, et on en reparle.'
        }
      },
      eyebrows: {
        '1': 'Une démonstration a un peu trop bien marché. Ils repousseront. Ils repoussent toujours.',
        say: 'Qu’est-il arrivé à tes sourcils ?'
      },
      trainBack: {
        '1': 'Splendide. Maintenant, va évacuer cette chaleur. Dehors, de préférence.'
      },
      bye: {
        '1': 'Le cours est terminé ! Attention aux marches.'
      }
    },
    sbMasterChrono: {
      hello: {
        '1': 'Mon ancien élève, le Gardien des Heures, m’a écrit que tu viendrais. À cette minute précise, d’ailleurs.',
        '2': 'Gardien de l’Horloge Selwyn. Je veille sur l’horloge du pont. Une ville si active ne peut pas être en retard.'
      },
      again: {
        '1': 'Sept minutes passées. Un bon moment pour commencer.'
      },
      train: {
        '1': 'Compte avec moi. Un, deux, et tiens. Le temps s’étire, si on le tient bien.'
      },
      class: {
        '1': 'On range le temps. Ralentir un ennemi, presser un ami, effacer une petite erreur.',
        '2': 'L’Intelligence pour le comprendre. La Technique pour le toucher sans rien casser.',
        say: 'C’est quoi, un Tisse-Temps ?'
      },
      ready: {
        strong: {
          '1': 'Excellent sens du rythme. Prends le reste de mes leçons quand ça t’arrange.'
        },
        able: {
          '1': 'Tu es prêt. La prochaine leçon commence… oh, maintenant.'
        },
        weak: {
          '1': 'Pas encore. Tu as toujours un temps de retard. Plus d’Intelligence, et plus de Technique.'
        }
      },
      keeper: {
        '1': 'Je l’ai eu comme élève, il y a des années. Brillant. Toujours en avance ou en retard, jamais à l’heure.',
        say: 'Comment connais-tu le Gardien des Heures ?'
      },
      trainBack: {
        '1': 'Entraîne-toi tous les jours. À la même heure chaque jour, s’il te plaît.'
      },
      bye: {
        '1': 'File. Et ne sois pas en retard.'
      }
    },
    sbMasterBlood: {
      hello: {
        '1': 'Le docteur Sangrel m’a écrit à ton sujet. Il dit que tu ne t’es pas évanoui. Venant de lui, c’est un compliment.',
        '2': 'Vesper Crimsonleaf. Toutes les herbes du monde passent sous ce pont. Ici, je suis gâtée.'
      },
      again: {
        '1': 'Bon retour. Tu as l’air en forme aujourd’hui. Je le vois toujours.'
      },
      train: {
        '1': 'Inspire. Tu sens ta force ? Maintenant, dépenses-en un peu. Avec sagesse.'
      },
      class: {
        '1': 'On dépense notre propre force vitale pour gagner en puissance, puis on la reprend à nos ennemis.',
        '2': 'L’Endurance, c’est ta bourse. L’Intelligence décide si tu la dépenses bien.',
        say: 'C’est quoi, vraiment, un Alchimiste du sang ?'
      },
      ready: {
        strong: {
          '1': 'Quelle vitalité ! Tu es prêt pour presque tout ce que je sais.'
        },
        able: {
          '1': 'Ton essence coule avec force. Passons à la leçon suivante.'
        },
        weak: {
          '1': 'Pas encore. Tu serais épuisé après un seul sort. Renforce d’abord ton Endurance.'
        }
      },
      herbs: {
        '1': 'Surtout à des toniques. Un peu d’essence, beaucoup de menthe. La menthe arrange tout.',
        '2': 'Si tu trouves des plantes rares là-dehors, apporte-les-moi. J’adorerais les voir.',
        say: 'À quoi servent toutes ces herbes ?'
      },
      trainBack: {
        '1': 'Repose-toi après l’entraînement. L’essence revient, mais elle aime faire la sieste.'
      },
      bye: {
        '1': 'Prends soin de toi. Bois de l’eau. Mange quelque chose de vert.'
      }
    },
    smalltalkSilverbridge: {
      barges: {
        '1': 'Trois péniches sont arrivées de la côte ce matin.',
        '2': 'Encore du poisson salé ?',
        '3': 'De la soie, pour une fois. Mais sens tes doigts après.'
      },
      lesson: {
        '1': 'C’était comment, ta leçon ?',
        '2': 'J’ai mis le feu à ma manche. Le maître dit que c’est un progrès.'
      },
      masters: {
        '1': 'Tous les maîtres du pays enseignent dans une seule rue.',
        '2': 'Et chacun dit que sa classe est la meilleure.',
        '3': 'Ils ont tous raison, et c’est ça qui est agaçant.'
      },
      bridge: {
        '1': 'On dit que le pont est plus vieux que la ville.',
        '2': 'En tout cas, il grince comme un vieux.'
      },
      fish: {
        '1': 'Ça mord ?',
        '2': 'Une botte.',
        '3': 'Bon, ça fait déjà une demi-paire.'
      },
      newMaster: {
        '1': 'Il y a un nouveau maître dans la rue du nord. Il parle beaucoup du temps.',
        '2': 'Je parie qu’il est en retard à chaque leçon.'
      },
      siege: {
        '1': 'Mauvaises nouvelles d’Oakhaven. Des bandits devant les murs.',
        '2': 'Alors les péniches viendront ici à la place. Les pauvres.'
      }
    },
    sbAlchemist: {
      hello: {
        '1': 'Oh ! Attention aux bocaux. Celui-là mord. Enfin, il mordille.',
        '2': 'Odile Fernwhistle, alchimiste. Apporte-moi des herbes et je te mettrai un peu de courage en bouteille.'
      },
      again: {
        '1': 'Te revoilà ! Tu m’as apporté quelque chose de vert ?'
      },
      brew: {
        '1': 'Montre-moi ta besace. Oh, magnifique. Choisis ce que tu veux, je mets la bouilloire à chauffer.'
      },
      who: {
        '1': 'J’ai mis le feu au jardin de ma maman avec une pâquerette. Personne n’a su l’expliquer, alors j’ai dû apprendre.'
      },
      herbs: {
        '1': 'Dans la nature, partout où tu te bats. Marche sur une plante et elle est à toi.',
        '2': 'Les plus rares sont difficiles. Les cloches-de-lune s’ouvrent dans les Bois Murmurants ; l’épine d’ombre veut les endroits sombres.',
        say: 'Où trouver des herbes ?'
      },
      elixirs: {
        '1': 'Chacun te donne plus de force en combat pendant 5 minutes entières. Des coups plus durs, une peau plus solide, des pieds plus vifs.',
        '2': 'Ils sont dans ta troisième fiole. Touche la petite flèche pour choisir celui que tu bois.',
        say: 'À quoi servent les élixirs ?'
      },
      brewBack: {
        '1': 'Doucement, ils sont encore chauds. Reviens quand ta besace sera pleine !'
      },
      bye: {
        '1': 'À bientôt ! Si tu vois une fleur violette, cueilles-en deux. Une pour moi.'
      }
    },
    sbGambler: {
      hello: {
        '1': 'Approche, approche ! Douze cartes, un sablier et une bourse qui pourrait doubler !',
        '2': 'Madame Pell. Je n’oublie jamais un visage. Voyons si toi, tu n’oublies jamais une carte.'
      },
      again: {
        '1': 'De retour pour une autre manche ? Le sable t’attendait.'
      },
      play: {
        '1': 'Les pièces sur le tapis, les yeux sur les cartes. On y va ? Je retourne le sablier !'
      },
      rules: {
        '1': 'Retourne deux cartes. Une paire reste visible. Trouve toutes les paires avant la fin du sable et je paie le double.',
        '2': 'Gagne encore et le sablier ira plus vite. Gagne cinq fois d’affilée et je te remets un prix légendaire.',
        say: 'Comment ça marche ?'
      },
      who: {
        '1': 'Je me suis enfuie avec le cirque ambulant à neuf ans. Ça s’est révélé un très bon calcul.'
      },
      prize: {
        '1': 'Un nain, une fois. Personne ne l’a vu cligner des yeux depuis.',
        say: 'Quelqu’un a déjà gagné le prix ?'
      },
      playBack: {
        '1': 'Gagné ou perdu, c’était une belle partie. Reviens quand tes yeux seront reposés.'
      },
      bye: {
        '1': 'File ! Et souviens-toi où tu mets les pieds.'
      }
    },
    sunfordGambler: {
      hello: {
        '1': 'Psst. Tu as de la camelote dans ton sac ? De vieilles bottes, des épées tordues ? Je te les joue.',
        '2': 'Dob Tumbler. Je joue surtout pour le plaisir. Et pour les bottes.'
      },
      again: {
        '1': 'Encore toi ! Tu as encore de cette jolie camelote ?'
      },
      play: {
        '1': 'Le tarif sur la table. Pose tes affaires, le prix le plus haut gagne le point.'
      },
      rules: {
        '1': 'Chacun pose un objet. Le plus cher gagne le point. Deux points gagnent la partie.',
        '2': 'Ce que tu poses est à moi, gagné ou perdu. Mais gagne trois parties d’affilée, et j’ai un truc spécial pour toi.',
        say: 'C’est quoi, les règles ?'
      },
      who: {
        '1': 'J’étais colporteur. En fait, les gens préfèrent parier leurs affaires plutôt que les vendre.'
      },
      luck: {
        '1': 'Tout le temps ! Mais je rentre toujours avec une nouvelle paire de bottes.',
        say: 'Il t’arrive de perdre ?'
      },
      playBack: {
        '1': 'Belle partie ! Tes affaires seront superbes sur mon étagère.'
      },
      bye: {
        '1': 'Rapporte de la camelote ! La camelote, c’est ce que je préfère.'
      }
    },
    sunfordCups: {
      hello: {
        1: 'Approchez ! Trois gobelets, une gemme, et votre première partie est offerte !',
        2: 'Nell Nimblefingers. Personne n\'a encore trompé mes mains. Un essai ?'
      },
      again: {
        1: 'Déjà de retour ? Gardez l\'œil ouvert !'
      },
      play: {
        1: 'Les yeux sur la gemme, l\'ami. Ne clignez pas !'
      },
      rules: {
        1: 'Je cache la gemme sous un gobelet et je mélange. Vous désignez celui qui la cache.',
        2: 'Chaque victoire d\'affilée rapporte plus. Trois victoires donnent un prix, cinq un trésor. La première partie du jour est gratuite.',
        say: 'Comment ça marche ?'
      },
      who: {
        1: 'Je savais mélanger avant de savoir marcher. Maman dit que ça explique beaucoup.'
      },
      luck: {
        1: 'Parfois ! Alors je gémis très fort et la foule me plaint.',
        say: 'Vous perdez parfois ?'
      },
      playBack: {
        1: 'Belle partie ! Revenez demain, la première est toujours gratuite.'
      },
      bye: {
        1: 'À bientôt ! Gardez l\'œil ouvert là-dehors.'
      }
    },
    oakGambler: {
      hello: {
        '1': 'Une nouvelle tête. Assieds-toi donc, je ne mords pas. Mes prix, un peu.',
        '2': 'On m’appelle Silky Ren. Je collectionne les belles choses, une partie à la fois.'
      },
      again: {
        '1': 'Ah, te revoilà. On commence ?'
      },
      play: {
        '1': 'Le tarif, s’il te plaît. Puis pose quelque chose qui en vaille la peine.'
      },
      rules: {
        '1': 'Un objet chacun, trois fois au plus. La plus belle pièce gagne le point. Deux points gagnent la partie.',
        '2': 'Tes pièces restent chez moi quoi qu’il arrive. Gagne trois parties de suite et tu repartiras avec un vrai trésor.',
        say: 'Comment on joue ?'
      },
      who: {
        '1': 'Un marchand de choses rares. Je les trouve, je les garde, et de temps en temps j’en perds une.'
      },
      collection: {
        '1': 'Je les range par éclat. Les plus brillantes vont sur l’étagère du haut, à côté de mes tasses à thé.',
        say: 'Que fais-tu de tout ça ?'
      },
      playBack: {
        '1': 'Un vrai plaisir. Reviens donc quand ton sac sera plus lourd.'
      },
      bye: {
        '1': 'Surveille ta bourse dehors. Tout le monde ne joue pas franc jeu.'
      }
    },
    sbCollector: {
      hello: {
        '1': 'Ferme la porte, il y a un courant d’air. Les mites en veulent à mes tapisseries.',
        '2': 'Alder Vane. Certains m’appellent le Collectionneur. J’achète des choses rares, et je les vends aux gens que j’aime bien.'
      },
      open: {
        '1': 'Ah, te voilà ! Entre, entre. J’ai épousseté quelque chose de spécial pour toi.'
      },
      again: {
        '1': 'Encore toi. Toujours pas rendu ce petit service, à ce que je vois.'
      },
      trade: {
        '1': 'Les vitrines sont ouvertes. Que le meilleur, et je me souviens de chaque prix.'
      },
      favor: {
        '1': 'Pas aux inconnus. Mais rends-moi un service, et nous serons amis.',
        '2': 'Des tréants des Bois Murmurants gardent les cloches-de-lune dont j’ai besoin. Bats-en quatre et rapporte-moi deux cloches-de-lune.',
        say: 'Tu vends quelque chose ?'
      },
      waiting: {
        '1': 'Quatre tréants, deux cloches-de-lune. Les cloches-de-lune ne vont pas se cueillir toutes seules, hélas.',
        say: 'À propos de ce service...'
      },
      favorDone: {
        '1': 'Oh, elles sentent encore la forêt ! Merveilleux.',
        '2': 'Marché conclu. Mes vitrines te sont ouvertes, quand tu veux.',
        say: 'J’ai tes cloches-de-lune.'
      },
      who: {
        '1': 'Je collectionne depuis mes six ans. D’abord des boutons. Maintenant, des épées qui bourdonnent.'
      },
      shopBack: {
        '1': 'Prends soin de cette pièce. Elle est plus vieille que nous deux.'
      },
      bye: {
        '1': 'Ferme la porte derrière toi. Doucement, les vases tremblent.'
      }
    },
    sbFence: {
      hello: {
        '1': 'Tu me fixes. Achète quelque chose ou arrête de me cacher la lumière.',
        '2': 'Mirela Thorne. Je trouve ce que les gens perdent. Puis je lui trouve un nouveau propriétaire.'
      },
      open: {
        '1': 'Ah, te revoilà. J’ai gardé le meilleur pour toi, sous la toile.'
      },
      again: {
        '1': 'De retour ? Souviens-toi de ce que je t’ai demandé. Ensuite, on parlera affaires.'
      },
      trade: {
        '1': 'Des armures de partout. Ne demande pas d’où. Tout est propre maintenant, promis.'
      },
      favor: {
        '1': 'De bonnes armures. Pour les amis. Et les amis se rendent service.',
        '2': 'Des bandits des Abords d’Oakhaven pillent sans arrêt mes livraisons. Bats-en quinze, puis demande au gamin aux babioles qui les envoie.',
        say: 'Qu’y a-t-il sous la toile ?'
      },
      waiting: {
        '1': 'Quinze bandits, puis un mot avec le gamin aux babioles. Allez, file.',
        say: 'À propos de ces bandits...'
      },
      favorDone: {
        '1': 'Alors c’était cette pipelette depuis le début. Ha ! Je t’en dois une.',
        '2': 'Soulève la toile quand tu veux. Les amis choisissent en premier.',
        say: 'Les bandits sont battus, et je sais qui les envoyait.'
      },
      who: {
        '1': 'J’ai grandi sur les marches du fleuve. Tout ce qui flotte finit chez moi, tôt ou tard.'
      },
      shopBack: {
        '1': 'Porte ça fièrement. Et si on te demande, ça vient d’Ironhold.'
      },
      bye: {
        '1': 'Surveille ta bourse. Tout le monde ici n’est pas aussi honnête que moi.'
      }
    },
    sbMasterWindrunner: {
      hello: {
        '1': 'Oh, salut ! Pardon, je ne peux pas m’arrêter. J’attends que le vent tourne. D’une minute à l’autre.',
        '2': 'Sefa Galewing. Je tire des flèches et je cours après le vent. En général, c’est le vent qui gagne.'
      },
      open: {
        '1': 'Te voilà ! On y va ? Bien sûr qu’on y va. Allez, allez !'
      },
      again: {
        '1': 'Re-salut ! Je suis toujours là. Enfin, presque. Mes pieds n’arrêtent pas de partir tout seuls.'
      },
      train: {
        '1': 'Tu sens le vent sur ta joue ? Vise un peu à gauche de là où tu crois. Maintenant, lâche !'
      },
      favor: {
        '1': 'Seulement à ceux qui arrivent à suivre. Tu arrives à suivre ? On va voir.',
        '2': 'Bats huit archers bandits aux Abords d’Oakhaven, puis rapporte-moi deux fougères-éclair.',
        say: 'Tu enseignes le tir à l’arc ?'
      },
      waiting: {
        '1': 'Huit archers bandits, deux fougères-éclair. Vas-y ! Je reste ici. À sautiller.',
        say: 'À propos de ton épreuve...'
      },
      favorDone: {
        '1': 'Ha ! Tu as vraiment suivi ! Personne n’y arrive !',
        '2': 'Bon, tu es mon élève maintenant. Une seule règle : on ne s’assoit pas pendant mes leçons.',
        say: 'Les archers sont battus, et voici tes fougères-éclair.'
      },
      class: {
        '1': 'Tirer, courir, tirer encore. S’ils t’attrapent, c’est que tu n’as pas bougé pendant trop longtemps.',
        '2': 'De la Dextérité pour des pieds vifs et un arc vif. De la Technique, pour que chaque flèche touche.',
        say: 'Que fait un Coureur des vents ?'
      },
      ready: {
        strong: {
          '1': 'Tu es aussi rapide que le vent maintenant. Enfin, presque. Prends la leçon que tu veux !'
        },
        able: {
          '1': 'Les pieds légers ! Tu peux passer à la suivante. Allez, allez !'
        },
        weak: {
          '1': 'Pas encore. Tu cours comme si tu portais un canapé. Plus de Dextérité, s’il te plaît.'
        }
      },
      who: {
        '1': 'J’habite en haut du vieux moulin à vent près de la rivière. La plus belle vue sur le vent de toute la ville.',
        '2': 'Deux cents marches jusqu’en haut. Super entraînement. Je les ai toutes comptées.'
      },
      trainBack: {
        '1': 'Bien ! Maintenant, rentre en courant. Ne marche pas. Courir, ça compte comme entraînement.'
      },
      bye: {
        '1': 'À plus ! Attention aux branches basses. Moi, je ne fais jamais attention.'
      }
    },
    sbMasterFrostwarden: {
      hello: {
        '1': 'Hm. Trois fois que tu passes devant moi. Tu cherches ton chemin, ou c’est de la curiosité ?',
        '2': 'Halvard Rimeheart. Je suis venu du pays des neiges, au nord. Il fait chaud ici. Trop chaud.'
      },
      open: {
        '1': 'Ah, te voilà. Bien. La glace est prête, et moi aussi.'
      },
      again: {
        '1': 'Encore toi. Bien. Je ne parle pas beaucoup. Reste quand même.'
      },
      train: {
        '1': 'Expire lentement. Tu vois la buée ? Maintenant, mets-la dans la lame.'
      },
      favor: {
        '1': 'Oui. Je ne l’enseigne qu’à ceux qui gardent la tête froide dans un endroit brûlant.',
        '2': 'Éteins sept élémentaires de feu dans les Rocs de Cendre. Puis rapporte-moi deux brins de menthe givrée.',
        say: 'Cette épée est en glace ?'
      },
      waiting: {
        '1': 'Sept élémentaires de feu. Deux brins de menthe givrée. Prends ton temps. Pas trop de temps.',
        say: 'À propos de ton épreuve...'
      },
      favorDone: {
        '1': 'Hm. Pas une seule brûlure. Bien.',
        '2': 'Tu as gardé la tête froide. C’était la première leçon. Je t’apprendrai le reste.',
        say: 'Les élémentaires de feu sont éteints. Voici ta menthe givrée.'
      },
      class: {
        '1': 'Un chevalier du froid. On les refroidit, on les gèle, puis on brise la glace.',
        '2': 'De la Force pour la lame. De l’Intelligence pour le givre. Il te faut les deux.',
        say: 'C’est quoi, un Gardien du givre ?'
      },
      ready: {
        strong: {
          '1': 'Tu portes le froid du nord en toi maintenant. Prends n’importe quelle leçon.'
        },
        able: {
          '1': 'Bien. Stable. La prochaine leçon est à toi.'
        },
        weak: {
          '1': 'Pas encore. Ton givre fond trop vite. Plus d’Intelligence, et plus de Force.'
        }
      },
      who: {
        '1': 'Je gardais un col de montagne au nord. Puis j’ai voulu voir une rivière qui ne gèle pas.'
      },
      trainBack: {
        '1': 'Bien. Maintenant, repose-toi. La glace ne se presse pas. Toi non plus.'
      },
      bye: {
        '1': 'Bonne route. Garde la tête froide.'
      }
    },
    sbMasterLightbringer: {
      hello: {
        '1': 'Mm-hm-hmm... Oh ! Pardon, mon cœur, je fredonnais. Je t’ai fredonné dessus ? Ça m’arrive.',
        '2': 'Sœur Auriel Dawnmere. J’entretiens la petite lampe au bout du pont.'
      },
      open: {
        '1': 'Voilà mon rayon de soleil ! Viens te mettre un moment dans la lumière. Tu l’as bien mérité.'
      },
      again: {
        '1': 'Re-bonjour ! Toujours là, toujours à fredonner. La lampe aime la compagnie.'
      },
      train: {
        '1': 'Mains ouvertes, menton levé. Pense au plus beau matin de ta vie. Voilà. Tu sens ça ?'
      },
      favor: {
        '1': 'Tout le monde a une petite lumière en soi. J’apprends aux gens à la laisser sortir, quand ils sont prêts.',
        '2': 'Bats sept cultistes dans les Rocs de Cendre, puis rapporte-moi trois pétales de soleil pour ma lampe.',
        say: 'Cette lampe est magique ?'
      },
      waiting: {
        '1': 'Sept cultistes, trois pétales de soleil. Bats-les gentiment. Tout le monde mérite une seconde chance.',
        say: 'À propos de ton épreuve...'
      },
      favorDone: {
        '1': 'Oh, regarde-les ! La lampe va briller comme de l’or pendant un mois.',
        '2': 'Et toi aussi, mon cœur. Je serais ravie de te donner des leçons.',
        say: 'Les cultistes sont battus. Voici tes pétales de soleil.'
      },
      class: {
        '1': 'Nous portons l’aube. De la lumière pour combattre, pour soigner, et pour se cacher derrière.',
        '2': 'L’Intelligence rend la lumière forte. Le Charisme la rend chaleureuse. Il te faudra les deux.',
        say: 'Que fait un Porte-Lumière ?'
      },
      ready: {
        strong: {
          '1': 'Tu brilles comme un lever de soleil, mon cœur. Prends la leçon que tu veux.'
        },
        able: {
          '1': 'Ça brille joliment ! Tu peux passer à la suivante.'
        },
        weak: {
          '1': 'Pas encore, mon cœur. Ta lumière est un peu faible. Plus de Charisme, et tu vas briller.'
        }
      },
      who: {
        '1': 'J’ai chanté dans un grand temple, autrefois. Mais ici, ma lampe guide les bateaux jusqu’au port. C’est mieux.'
      },
      trainBack: {
        '1': 'Magnifique. Maintenant, va illuminer la journée de quelqu’un. Ordre de la Sœur.'
      },
      bye: {
        '1': 'File, mon cœur. Et souris aux coins sombres. Ils détestent ça.'
      }
    },
    sbMasterBeastcaller: {
      'sold': { '1': "Toi. J'ai passé une semaine dans le chariot du Syndicat à cause de toi.", '2': "Tu veux mes leçons ? Mérite-les d'abord. Je n'ai pas confiance en toi." },
      hello: {
        '1': 'Attention où tu marches. C’est Bramble. Elle était là avant toi.',
        '2': 'Rowan Thistlefoot. J’aime les animaux. Les gens, je réfléchis encore.'
      },
      open: {
        '1': 'Ah, c’est toi. Bramble t’attendait. Moi aussi. Un peu.'
      },
      again: {
        '1': 'Encore toi. Bramble t’aime bien. Moi, je réfléchis encore.'
      },
      train: {
        '1': 'Accroupis-toi. Plus lentement. Tends la main et laisse-les venir à toi. Bien.'
      },
      favor: {
        '1': 'Parler ? J’écoute. C’est le truc que la plupart des gens n’apprennent jamais.',
        '2': 'Des araignées géantes tissent leurs toiles sur les sentiers des animaux, dans les Bois Murmurants. Élimines-en huit.',
        '3': 'Puis rapporte-moi deux cloches-de-lune pour ma tanière. Bramble dort mieux à côté.',
        say: 'Tu parles aux animaux ?'
      },
      waiting: {
        '1': 'Huit araignées, deux cloches-de-lune. Les animaux attendent. Bramble aussi.',
        say: 'À propos de ton épreuve...'
      },
      favorDone: {
        '1': 'Hm. Les cerfs sont descendus à la rivière ce matin. Je me suis dit que c’était grâce à toi.',
        '2': 'Bon. Je vais t’apprendre. Pas de chichis. Bramble, arrête de remuer la queue.',
        say: 'Les sentiers sont dégagés, et voici tes cloches-de-lune.'
      },
      class: {
        '1': 'Tu appelles la nature sauvage, et elle vient. Des loups, un faucon, un ours. Des amis, pas des animaux de compagnie.',
        '2': 'Du Charisme, pour qu’ils aient envie de venir. De l’Endurance, pour suivre leur rythme.',
        say: 'C’est quoi, un Maître des bêtes ?'
      },
      ready: {
        strong: {
          '1': 'Toute la meute te fait confiance maintenant. Prends ce que tu veux.'
        },
        able: {
          '1': 'Les loups t’aiment bien. Tu peux passer à la suivante.'
        },
        weak: {
          '1': 'Pas encore. Ils ne te font pas confiance. Plus de Charisme, et beaucoup plus de patience.'
        }
      },
      who: {
        '1': 'J’ai trouvé Bramble dans un piège il y a des années. Trois pattes, et un sacré caractère. On ne se quitte plus depuis.',
        '2': 'Je dors dans le grenier à foin de l’écurie. Les chevaux ronflent moins que les gens.'
      },
      trainBack: {
        '1': 'Bien. Allez, file. Et dis bonjour aux corbeaux. Ils s’en souviennent.'
      },
      bye: {
        '1': 'Allez, file. Bramble te dit au revoir.'
      }
    },
    sbMasterElementalist: {
      hello: {
        '1': 'Salut ! Une seconde, je jongle. Feu, givre, étincelle, pierre et... attrapés ! Bonjour !',
        '2': 'Magistra Iris Fourwinds. J’enseigne les quatre éléments. Les mélanger, c’est le plus amusant.'
      },
      again: {
        '1': 'Te revoilà ! Parfait, il me fallait un public. Regarde ça. Ta-da !'
      },
      train: {
        '1': 'Choisis deux orbes. N’importe lesquels. Maintenant, fais-les se cogner. Doucement ! Tu vois ? Une réaction !'
      },
      class: {
        '1': 'On mélange ! Givre puis feu, ça fond. Feu puis foudre, boum. Chaque paire fait quelque chose.',
        '2': 'De l’Intelligence pour chaque sort. De la Technique, parce que les meilleurs demandent des mains rapides.',
        say: 'Que fait un Élémentaliste ?'
      },
      ready: {
        strong: {
          '1': 'Tu mélanges à la perfection maintenant ! Prends n’importe quelle leçon. Prends-en deux !'
        },
        able: {
          '1': 'Oh, jolie étincelle ! Tu peux passer à la suivante.'
        },
        weak: {
          '1': 'Pas encore ! Tes éléments n’arrêtent pas de faire pschitt. Plus d’Intelligence, s’il te plaît.'
        }
      },
      sleeve: {
        '1': 'Oh ! C’est vrai. Attends... Voilà.',
        '2': 'Feu, puis givre. C’était une leçon, en fait. De rien !',
        say: 'Euh, ta manche est en feu.'
      },
      trainBack: {
        '1': 'Génial ! Maintenant, entraîne-toi dehors, s’il te plaît. Les rideaux sont neufs.'
      },
      bye: {
        '1': 'Salut ! Si tu sens une odeur de fumée, c’est sûrement moi. Ne t’inquiète pas !'
      }
    },
    sbMasterSoulwarden: {
      hello: {
        '1': 'Chut, tout va bien, ils sont gentils. Oh, pas toi. Je parlais aux feux follets.',
        '2': 'Gardienne Odalys Lanternlight. J’aide les esprits perdus à retrouver le chemin de la maison.'
      },
      again: {
        '1': 'Re-bonjour. Les feux follets se souviennent de toi. Celui-là te fait coucou.'
      },
      train: {
        '1': 'Tiens la lanterne bas et parle doucement. Ce qui est perdu vient vers une voix gentille.'
      },
      class: {
        '1': 'Quand un ennemi est vaincu, son esprit se perd un peu. On l’aide, et il nous aide en retour.',
        '2': 'De l’Intelligence pour guider la lumière. Du Charisme, pour que les esprits aient envie de rester un peu.',
        say: 'Que fait un Gardien des âmes ?'
      },
      ready: {
        strong: {
          '1': 'Même les esprits les plus timides viennent vers toi maintenant. Prends n’importe quelle leçon.'
        },
        able: {
          '1': 'Les feux follets te font confiance. Tu peux passer à la leçon suivante.'
        },
        weak: {
          '1': 'Pas encore. Ils sont encore timides avec toi. Plus d’Intelligence, et un peu de Charisme.'
        }
      },
      wisps: {
        '1': 'Un peu ! Ce sont des esprits qui se sont égarés. Celui-ci, c’est Fidget. Il aime le côté chaud.',
        '2': 'Aucun esprit n’est méchant, tu sais. Juste perdu. Ils rentrent chez eux quand ils sont prêts.',
        say: 'Les petites lumières dans ta lanterne sont vivantes ?'
      },
      trainBack: {
        '1': 'Bravo. Maintenant, laisse-les partir en douceur. Ils ont eu une longue journée.'
      },
      bye: {
        '1': 'Prends soin de toi. Et si tu vois une petite lumière perdue, dis-lui bonjour.'
      }
    },
    sbMasterIronmonk: {
      hello: {
        '1': 'Assieds-toi. Respire. Non, tu respires comme si tu étais en retard. Encore.',
        '2': 'Maître Oru Stillwater. J’enseigne la main ouverte. Poings de fer, cœur calme.'
      },
      again: {
        '1': 'Ah. Te revoilà. La rivière aussi. Chaque jour.'
      },
      train: {
        '1': 'Les pieds comme des racines, les mains comme la pluie. Frappe. Encore. C’est le centième qui compte.'
      },
      class: {
        '1': 'Pas de lame. Les mains, les pieds, le souffle. Chaque coup prépare le suivant, jusqu’au grand.',
        '2': 'De la Dextérité pour des mains rapides. De l’Endurance pour rester calme quand les autres s’essoufflent.',
        say: 'C’est quoi, un Moine de fer ?'
      },
      ready: {
        strong: {
          '1': 'Bientôt, c’est toi qui m’apprendras. Ne le dis à personne. Prends n’importe quelle leçon.'
        },
        able: {
          '1': 'Bien. La tasse se remplit. Prends la leçon suivante.'
        },
        weak: {
          '1': 'Pas encore. Un arbre aux racines courtes tombe dans le vent. Plus d’Endurance.'
        }
      },
      noodles: {
        '1': 'Oui. Le bouillon a mijoté deux jours. Merci de ne pas souffler dessus.',
        '2': 'Un bon bol enseigne la patience. Un grand bol enseigne tout le reste.',
        say: 'C’est un bol de nouilles ?'
      },
      trainBack: {
        '1': 'Bien. Maintenant, mange quelque chose de chaud. La force vient du bol.'
      },
      bye: {
        '1': 'Bonne route. Marche en douceur. Frappe fort.'
      }
    },
    sbMasterBard: {
      hello: {
        '1': 'Entre, entre, viens te réchauffer, près du feu tu vas t’installer ! Oh là, ça rime. Ça m’arrive.',
        '2': 'Lark Merriweather. Je joue au coin du feu et j’apprends le luth à qui veut bien écouter.'
      },
      again: {
        '1': 'Mon public préféré ! Prends un tabouret. Attention au chat, c’est le critique.'
      },
      train: {
        '1': 'Gratte avec moi. Un, deux, et trois... Ne regarde pas tes doigts. Ressens-le !'
      },
      class: {
        '1': 'Des chants qui rendent ton camp plus courageux, des airs qui endorment le camp d’en face.',
        '2': 'Du Charisme pour conquérir la foule. De la Technique, pour que tes doigts suivent ton cœur.',
        say: 'Que fait un Barde ?'
      },
      ready: {
        strong: {
          '1': 'Tu remplirais n’importe quelle taverne maintenant ! Prends toutes mes chansons.'
        },
        able: {
          '1': 'Bel air ! Tu peux passer au couplet suivant.'
        },
        weak: {
          '1': 'Pas encore. La foule bâille toujours. Plus de Charisme, l’artiste !'
        }
      },
      story: {
        '1': 'Un jour, un chevalier traversa ce pont même, avec pour seuls bagages une épée et une chanson...',
        '2': 'Attends, c’est mieux en musique. La-la-la, le chevalier s’en alla... Où en étais-je ?',
        '3': 'Oh, peu importe. Jolie chanson, non ?',
        say: 'Tu me racontes une histoire ?'
      },
      trainBack: {
        '1': 'Bravo ! Entraîne-toi tous les jours. Même quand c’est affreux. Surtout là.'
      },
      bye: {
        '1': 'Adieu, et bonne route sous le ciel bleu ! Oups. Encore une rime. Salut !'
      }
    }
  },
  invasion: {
    pylonsDown: 'Le dernier pylône tombe, et son trésor se répand !',
    reborn: {
      tusker: 'Tusker ressuscité',
      emberLord: 'Le Seigneur des Braises infernal',
      frostJarl: 'Le Jarl du Givre ressuscité',
      voidDragon: 'Le Dragon du Vide ressuscité'
    }
  },
  enemy: {
    sphinx: "Le Sphinx",
    leviathan: "Le Léviathan",
    hydra: "L'Hydre",
    elderDragon: "Le Dragon Ancestral",
    trainingDummy: 'Mannequin d’entraînement',
    goblin: 'Gobelin',
    goblinOverseer: 'Contremaître gobelin',
    gnomeOverseer: 'Contremaître gobelin',
    goblinSlinger: 'Gobelin frondeur',
    goblinShaman: "Chaman gobelin",
    grassShaman: "Chaman gobelin",
    bombGoblin: "Gobelin bombe",
    shieldBrute: "Brute au bouclier",
    boreMole: "Taupe-foreuse",
    cragMole: "Taupe des roches",
    strayRat: "Rat errant",
    denBear: "Mère ourse",
    bearCub: "Ourson",
    mimic: "Mimique",
    bandit: 'Bandit',
    banditArcher: 'Archer bandit',
    banditRaider: 'Bandit pillard',
    wolf: 'Loup',
    wolfSire: 'Loup',
    wolfPup: "Louveteau",
    banditChief: 'Chef des bandits',
    gnome: 'Gnome',
    shamanGnome: 'Gnome',
    goblinKing: 'Le Roi gobelin',
    treant: 'Tréant',
    spider: 'Araignée géante',
    broodSpider: 'Jeune araignée',
    outlawCaptain: 'Capitaine hors-la-loi',
    elderTreant: 'Tréant ancien',
    groveShaman: 'Chamane du bosquet',
    warlord: 'Seigneur de guerre Krag',
    fireElemental: 'Élémentaire de feu',
    ironGolem: 'Golem de fer',
    cultist: 'Cultiste',
    emberLord: 'Le Seigneur des Braises',
    ironColossus: 'Le Colosse de fer',
    frostGiant: 'Géant du givre',
    naga: 'Naga',
    skeleton: 'Squelette',
    necromancer: 'Nécromancien',
    chimera: "La Chimère",
    chimeraTail: "Queue de serpent",
    centaurWarchief: "Le Chef de guerre centaure",
    cyclops: "Le Cyclope",
    frostJarl: 'Le Jarl du Givre',
    nagaOracle: 'L’Oracle noyé',
    voidStalker: 'Rôdeur du Vide',
    wyvern: 'Wyverne',
    highDemon: 'Haut démon',
    voidWarden: 'Le Veilleur du Vide',
    voidDragon: 'Le Dragon du Vide',
    doomKnight: 'Chevalier funeste',
    imp: 'Diablotin',
    archDemon: 'L’Archidémon',
    voidling: 'Rejeton du Vide',
    voidLord: 'Le Seigneur du Vide',
    demonPylon: 'Pylône démoniaque',
    orderGuard: 'Inquisiteur de l’Ordre',
    syndicateBlade: 'Lame du Syndicat',
    goblinWarchief: 'Chef de guerre gobelin',
    thornfather: 'Père-des-Épines',
    broodMother: 'Mère de la Couvée',
    broodling: 'Araignon',
    banditBaron: 'Baron des bandits',
    cinderGolem: 'Golem de braise',
    frostHowler: 'Hurleur du givre',
    tideSerpent: 'Serpent des marées',
    riftKnight: 'Chevalier de la Faille',
    wyvernMatriarch: 'Matriarche vouivre',
    tusker: 'Tusker, le Sanglier de guerre',
    tuskerCameo: 'Tusker',
    goblinTyrant: 'Tyran gobelin',
    voidDrake: 'Drake du Vide',
    pitLord: 'Seigneur de l’Abîme',
    frostThane: 'Thane du Givre',
    hellhound: 'Molosse infernal',
    frostHellhound: 'Molosse infernal de givre',
    gargoyle: 'Gargouille',
    harpy: 'Harpie',
    corruptedTreant: 'Sylvain corrompu',
    centaurRaider: 'Centaure pillard',
    cyclopsBrute: 'Brute cyclope',
    demonMiner: 'Mineur démoniaque',
    sphinxAcolyte: 'Acolyte du sphinx',
    seaDemon: 'Démon marin',
    drakeHatchling: 'Dragonnet',
    hydraSpawn: 'Rejeton d\'hydre'
  },
  results: {
    'bossesMore': "Encore {n} sur les chemins de traverse",
    retryBoss: "Réaffronter le boss",
    trainer: 'Voir un maître',
    spend: 'Dépenser les points ({n})',
    careful: 'Victoire prudente ×{mult}',
    victory: 'Victoire !',
    defeat: 'Défaite',
    retreat: 'Retraite',
    details: "Détails",
    next: 'Ensuite : {place}',
    nextTown: 'Ensuite : {place}, où maîtres et boutiques t’attendent',
    waves: 'Vagues survécues : {n}',
    levelUp: 'Niveau {n} !',
    points: '+{n} points d’attribut',
    xp: 'Expérience',
    gold: 'Or',
    lost: 'Perdu',
    kills: 'Ennemis vaincus',
    chests: 'Coffres',
    bosses: 'Boss',
    mastery: 'Maîtrise de la zone',
    masteryPct: '{n} %',
    newBest: 'Nouveau record !',
    time: 'Temps',
    unlocked: 'Nouveau sur la carte : {places}',
    equipped: 'Équipé',
    better: 'Mieux que ta tenue',
    inspect: 'Examiner',
    retry: 'Réessayer',
    tip: 'Tu gardes l’expérience et le butin. Dépense tes points, va voir un maître, et reviens plus fort.',
    tip__f: 'Tu gardes l’expérience et le butin. Dépense tes points, va voir un maître, et reviens plus forte.'
  },
  pause: {
    title: 'Pause',
    resume: 'Reprendre',
    controls: 'Commandes',
    retreat: 'Se replier vers la carte',
    retreatNote: 'Tu gardes tout ce que tu as gagné jusqu’ici, mais la zone n’est pas nettoyée.'
  },
  ending: {
    more: 'L’Archidémon est tombé, mais le royaume n’est pas encore sauf. Une grande menace pèse encore sur le monde, et elle attend dans la Faille du Vide.',
    order: {
      title: 'La Paix de Fer',
      text: 'Les bannières de l’Ordre de Fer flottent sur la Forteresse de l’Effroi. Les routes sont sûres, les lois sont nombreuses, et ton nom est gravé au-dessus de la porte.'
    },
    syndicate: {
      title: 'Le Marché des Cendres',
      text: 'Le Syndicat règne depuis les ombres de la forteresse. Plus rien n’est interdit dans le royaume. C’est seulement cher.'
    },
    circle: {
      title: 'L’Âge de l’Éther',
      text: 'Le Cercle éclaire la forteresse avec du feu du Vide capturé. Des merveilles sortent à flots de ses portes, et personne ne demande ce qu’elles coûtent.'
    },
    free: {
      title: 'Sans rois',
      text: 'Le trône gît en morceaux et la forteresse est vide. Pour la première fois depuis une éternité, le royaume appartient à ceux qui y vivent.'
    },
    unbound: {
      title: 'L’Indomptable',
      text: 'Tu as pris le trône. L’Ordre, le Syndicat et le Cercle marchent ensemble contre toi. Qu’ils viennent.'
    },
    note: {
      goblinPact: 'Des marchands gobelins marchandent toujours sur la place de Sunford.',
      goblinSlain: 'Les Cavernes sont vides, et les caravanes arrivent à l’heure.',
      goblinRansom: 'Le Roi gobelin est de nouveau riche, et pille de nouveau.',
      oakhavenSaved: 'Les murs d’Oakhaven sont plus hauts désormais, et ses marchés plus remplis.',
      oakhavenFallen: 'Les mauvaises herbes envahissent les rues d’Oakhaven. Le marché noir prospère.',
      coreOrder: 'Les mines d’Ironhold sont calmes, et les nains creusent à nouveau.',
      coreCircle: 'Les forges d’Ironhold luisent d’un éclat bleu, et ses fusils sont les meilleurs du royaume.',
      coreSold: 'Quelque part, le noyau bourdonne encore. Les golems marchent toujours.',
      oracleFreed: 'Par temps calme, les pêcheurs aperçoivent l’oracle loin sur l’eau.',
      oracleSlain: 'Le Temple Englouti est silencieux. Plus personne ne sait ce qui vient ensuite.',
      dragonPact: 'Un dragon niche sur le toit de la forteresse, et ne répond qu’à un seul nom.',
      dragonSlain: 'Un crâne de dragon est accroché dans la grande salle de l’Ordre.'
    }
  },
  options: {
    saves: {
      save: 'Sauvegarder',
      load: 'Charger',
      newGame: 'Nouvelle partie',
      newGameWarn: 'Ta partie actuelle est remplacée par une nouvelle. Sauvegarde-la d\'abord dans un emplacement si tu veux la garder.',
      confirm: 'Sûr ? Touche encore',
      slot: 'Emplacement {n}',
      empty: 'Vide',
      level: 'Niveau {n}',
      levelAt: '{level} · {place}',
      overwriteAsk: 'Écraser',
      saved: 'Sauvegardé !',
      loadWarn: 'Charger remplace ta partie actuelle. Sauvegarde-la d\'abord dans un emplacement si tu veux la garder.',
      saveHint: 'Ta partie se sauvegarde toute seule pendant que tu joues. Sauvegarde ici une copie pour y revenir plus tard, par exemple pour essayer un autre build.',
      loadHint: 'Charge une copie sauvegardée. Le jeu redémarre à partir d\'elle.'
    },
    gameplay: 'Jeu',
    title: 'Options',
    general: 'Général',
    audio: 'Audio',
    language: 'Langue',
    difficulty: 'Difficulté',
    soundEffects: 'Effets sonores',
    music: 'Musique',
    mute: 'Couper le son',
    musicTrack: 'Piste musicale',
    musicTracks: {
      cozy: 'Calme',
      trance: 'Aventure'
    },
    haptics: 'Vibration',
    on: 'Activé',
    off: 'Désactivé',
    close: 'Fermer',
    keyboard: {
      auto: 'Détecter la disposition du clavier',
      layout: 'Disposition du clavier',
      detected: 'Détectée : {layout}',
      bindings: 'Touches',
      press: 'Appuie sur une touche… (Échap pour annuler)',
      reset: 'Réinitialiser les touches'
    },
    actions: {
      up: 'Aller en haut',
      down: 'Aller en bas',
      left: 'Aller à gauche',
      right: 'Aller à droite',
      skill1: 'Compétence 1',
      skill2: 'Compétence 2',
      skill3: 'Compétence 3',
      skill4: 'Compétence 4',
      skill5: 'Compétence 5',
      skill6: 'Compétence 6',
      potion: 'Boire une potion',
      manaPotion: 'Boire une potion de mana',
      leave: 'Quitter une zone gagnée',
      interact: 'Parler',
      target: 'Cible suivante',
      map: 'Carte du monde',
      character: 'Héros',
      inventory: 'Sac',
      skills: 'Compétences',
      roll: 'Roulade',
      elixir: 'Boire un élixir',
      elixirNext: 'Élixir suivant',
      skill7: 'Compétence 7',
      skill8: 'Compétence 8'
    },
    difficulties: {
      easy: 'Facile',
      medium: 'Moyen',
      hard: 'Difficile'
    },
    difficultyCoins: 'Pièces {pct}',
    difficultyHints: {
      easy: 'Les ennemis frappent moins fort et tombent plus vite.',
      medium: 'Le défi tel qu’il a été conçu.',
      hard: 'Des ennemis plus coriaces qui frappent plus fort.'
    }
  },
  adsBlocked: {
    title: 'Impossible d’afficher la publicité',
    body: 'Nous avons essayé de vous montrer une vidéo, mais quelque chose dans votre navigateur bloque les publicités.',
    allowPrefix: 'Autorisez les publicités sur',
    allowSuffix: '(ou mettez votre bloqueur en pause pour ce jeu) puis réessayez.',
    gotIt: 'Compris'
  },
  forcedDark: {
    title: 'Merci de désactiver le mode sombre pour ce jeu',
    body: 'Ton navigateur ou une extension recolore cette page. Le jeu a ses propres couleurs et ne fonctionne pas avec les forçages de mode sombre.',
    waiting: 'Le jeu reprend tout seul dès qu’il est désactivé.',
    continueAnyway: 'Continuer à mes risques',
    hint: {
      darkReader: 'Dark Reader : clique sur son icône et désactive-le pour ce site.',
      extension: 'Ouvre ton extension de mode sombre et désactive-la pour ce site.',
      chromiumFlag: 'Ouvre {flagUrl} et mets « Auto Dark Mode for Web Contents » sur Default, ou désactive « thème sombre pour les sites » dans les réglages de thème du navigateur.',
      samsung: 'Samsung Internet : ouvre le menu et désactive le mode sombre, ou active Labs → « Use website dark theme ».',
      forcedColors: 'Windows : désactive les thèmes à contraste élevé dans Paramètres → Accessibilité → Thèmes de contraste.',
      firefoxColors: 'Firefox : Paramètres → Couleurs → mets « Remplacer les couleurs spécifiées par la page » sur Jamais.'
    }
  },
  privacy: {
    policy: 'Politique de confidentialité',
    settings: 'Paramètres de confidentialité'
  },
  samsungFix: {
    title: 'Petit test de couleurs',
    body: 'Certains téléphones modifient les couleurs des pages web. Compare les deux carrés ci-dessous.',
    question: 'Les deux carrés sont-ils identiques ?',
    refSquare: 'Carré de référence',
    pageSquare: 'Carré de la page',
    yes: 'Oui, ils sont identiques',
    no: 'Non, ils sont différents',
    option: 'Corriger les couleurs (mode sombre Samsung)',
    optionHint: 'Active cette option si les menus paraissent sombres ou si le texte est difficile à lire.',
    recheck: 'Relancer le test de couleurs'
  },
  saveStatus: {
    restoredTitle: 'Sauvegarde cloud restaurée',
    restoredBody: '+{n} pièces d’or bonus pour la récupération',
    tap: 'toucher',
    pausedTitle: 'Synchronisation en pause',
    pausedBody: 'Vous jouez hors ligne. Votre progression est enregistrée ici.',
    retry: 'Réessayer',
    dismiss: 'ignorer'
  },
  loading: {
    tooLong: 'Le chargement est trop long ? Désactivez votre bloqueur de publicités et rechargez.'
  },
  license: {
    denied: 'Accès refusé : veuillez acheter une licence.'
  },
  leaderboard: {
    title: 'Classement',
    rank: '#',
    player: 'Joueur',
    score: 'Expérience',
    flair: 'Niveau',
    empty: 'Personne au classement pour l’instant. Sois le premier !',
    failed: 'Classement inaccessible.',
    loading: 'Chargement…',
    you: 'Toi',
    yourRank: 'Tu es #{n} sur {total}',
    of: 'sur {n} joueurs',
    tabGlobal: 'Mondial'
  },
  iap: {
    title: 'Version complète',
    body: 'Tu as vaincu le Roi gobelin et terminé la démo gratuite. Débloque la version complète une seule fois pour continuer : nouvelles terres, boss et quêtes. Un seul achat, sans abonnement.',
    unlock: 'Débloquer la version complète pour {price}',
    unlockNoPrice: 'Débloquer la version complète',
    noAds: 'La version complète supprime aussi toutes les publicités.',
    ignore: 'Revenir à la démo avec pubs',
    ignoreHint: 'Pour tester : ignore votre déblocage jusqu’à un nouvel achat ou une restauration.',
    ignoreAsk: 'Revenir à la démo avec publicités ? Vous pourrez débloquer à nouveau à tout moment.',
    restore: 'Restaurer les achats',
    notNow: 'Pas maintenant',
    pending: "En attente d'approbation. La version complète se débloque dès que l'achat est approuvé.",
    failed: "L'achat n'a pas abouti. Réessaie.",
    restoreNone: 'Aucun achat antérieur trouvé pour ce compte Apple.',
    thanks: 'Merci ! La version complète est débloquée.',
    locked: 'Fait partie de la version complète',
    working: "Connexion à l'App Store..."
  },
  wind: {
    title: 'Second souffle',
    text: 'Tu es à terre. Te relever avec {n} % de ta santé et finir le combat ?',
    once: 'Une fois par visite.',
    free: 'Gratuit',
    watch: 'Regarder une vidéo',
    take: 'Se relever',
    decline: 'Non merci',
    healthPotion: "Potion de soin",
    manaPotion: "Potion de mana"
  },
  purse: {
    offer: 'Triple la bourse : +{n}'
  },
  shelf: {
    title: 'Marchandises rares',
    restock: 'Nouveau stock',
    tomorrow: 'Nouveau stock demain'
  },
  rested: {
    hud: '2× XP',
    banner: 'Bon retour ! Tu es reposé : {time} d’XP doublés lors de tes prochains combats.',
    banner__f: 'Bon retour ! Tu es reposée : {time} d’XP doublés lors de tes prochains combats.',
    hm: '{h} h {m} min',
    m: '{m} min',
    h: '{h} h'
  },
  preset: {
    title: 'Builds',
    name: 'Build {n}',
    rename: 'Nom du build {n}',
    save: 'Sauver',
    load: 'Utiliser',
    saved: '{name} enregistré.',
    loaded: '{name} est actif.',
    skipped: 'Laissé de côté : {list}'
  },
  respec: {
    title: 'Oublie ton entraînement',
    note: 'Récupère les {n} points d’attribut que tu as dépensés et dépense-les à nouveau.',
    none: 'Tu n’as pas encore de points à récupérer.',
    free: 'Oublier (gratuit)',
    buy: 'Oublier ({n} pièces d’or)',
    confirm: 'Sûr ? Touche encore',
    bench: 'Ces compétences retournent sur l’étagère : {list}',
    done: 'Voilà. Tes points sont de nouveau à toi.'
  },
  contract: {
    title: 'Tableau des contrats',
    lead: 'Chaque faction affiche un contrat par jour. Ils comptent pendant que tu joues ; rends-les dans n’importe quelle ville.',
    slay: 'Vaincs : {enemy} — {place}',
    clear: 'Gagne une visite à {place}',
    chests: 'Ouvre des coffres n’importe où',
    rep: '+1 réputation',
    handIn: 'Rendre',
    handed: 'Fait pour aujourd’hui',
    thanks: '{name} te remercie.'
  },
  rep: {
    title: 'Réputation',
    meter: '{name} : réputation {n}',
    giftAt: 'Cadeau à +{n}',
    giftClaim: 'Prendre le cadeau',
    giftTaken: 'Cadeau pris',
    giftGot: 'Un cadeau pour toi : 300 pièces d’or et {item}.',
    giftGold: 'Un cadeau pour toi : 300 pièces d’or.',
    blessAt: 'Bénédiction à +{n}',
    bless: {
      order: 'Béni : +5 % de santé',
      syndicate: 'Béni : +10 % d’or sur les victimes',
      circle: 'Béni : +10 % de régénération de mana',
      order__f: 'Bénie : +5 % de santé',
      syndicate__f: 'Bénie : +10 % d’or sur les victimes',
      circle__f: 'Bénie : +10 % de régénération de mana'
    }
  },
  ladder: {
    tab: 'Colisée',
    wave: 'Vague',
    week: 'Cette semaine : {mod}',
    weekBest: 'Meilleur score de la semaine : vague {n}',
    yourBest: 'Ton meilleur score cette semaine : vague {n}',
    none: 'Pas encore d’ascension cette semaine.',
    mod: {
      fire: 'Tout en feu',
      nopotions: 'Sans potions',
      glass: 'Verre',
      swarm: 'Essaim',
      elites: 'Défilé d’élites',
      haste: 'Hâte'
    },
    modDesc: {
      fire: 'chaque coup ennemi est de feu',
      nopotions: 'pas de potions',
      glass: 'tout le monde frappe 50 % plus fort',
      swarm: 'plus d’ennemis, avec moins de santé chacun',
      elites: 'un champion à chaque vague',
      haste: 'les ennemis bougent et frappent plus vite'
    }
  },
  forge: {
    upgrade: 'Améliorer ({n} pièces d’or)',
    next: 'Suivant +{level} : +{pct} % de stats',
    town: 'Le forgeron de n’importe quelle ville peut l’améliorer.'
  },
  ore: {
    'demonglass': { 'name': "Verre démoniaque" },
    'ichor': { 'name': "Ichor mythique" },
    iron: {
      name: 'Minerai de fer'
    },
    silver: {
      name: 'Minerai d\'argent'
    },
    gold: {
      name: 'Minerai d\'or'
    },
    mithril: {
      name: 'Minerai de mithril'
    },
    adamant: {
      name: 'Minerai d\'adamantite'
    },
    aetherite: {
      name: 'Minerai d\'éthérite'
    }
  },
  plant: {
    sunpetal: {
      name: 'Pétale de soleil',
      desc: 'Une fleur d’un jaune vif. Les guérisseurs ne jurent que par elle.'
    },
    glowcap: {
      name: 'Chapeau luisant',
      desc: 'Un champignon qui luit dans le noir. Bon pour l’esprit.'
    },
    swiftfern: {
      name: 'Fougère-éclair',
      desc: 'Une fougère légère. Frotte-la sur tes bottes et cours.'
    },
    ironmoss: {
      name: 'Mousse de fer',
      desc: 'Une mousse coriace des pierres. Elle durcit la peau.'
    },
    emberbloom: {
      name: 'Fleur de braise',
      desc: 'Une fleur qui semble chaude dans la main.'
    },
    frostmint: {
      name: 'Menthe givrée',
      desc: 'Des feuilles froides et fraîches. Elles t’éclaircissent les idées.'
    },
    moonbell: {
      name: 'Cloche-de-lune',
      desc: 'Une fleur pâle et rare qui aiguise le regard.'
    },
    shadowthorn: {
      name: 'Épine d’ombre',
      desc: 'Une épine sombre et rare. Puissante, et un peu méchante.'
    }
  },
  journal: {
    errands: 'Missions',
    empty: 'Rien dans ton journal pour l’instant. Les gens en ville te demanderont de l’aide.',
    from: 'Pour {npc}',
    ready: 'Fini ! Retourne voir {npc}.',
    taken: 'Nouvelle mission : {title}',
    done: 'Mission accomplie : {title}',
    step: {
      slay: 'Vaincs {n} × {enemy}',
      slayAt: 'Vaincs {n} × {enemy} — {place}',
      slayAnyAt: 'Vaincs {n} ennemis — {place}',
      clear: 'Nettoie {place}',
      visit: 'Destination : {place}',
      gather: 'Cueille {n} × {plant}',
      bring: 'Apporte {item}',
      pieces: 'Trouve {n} morceaux de la carte au trésor',
      dig: 'Creuse pour trouver le trésor — {place}',
      talk: 'Parle à {npc}'
    }
  },
  board: {
    title: 'Tableau d’affichage — {town}',
    read: 'Lire',
    lead: 'Les tâches du jour. Rends-les ici une fois terminées.',
    kind: {
      slay: 'Chasse',
      gather: 'Herbes',
      escort: 'Caravane'
    },
    slay: 'Vaincs {n} × {enemy} — {place}',
    hunt: "Chasse {n} × {enemy} où que ce soit : grosse récompense",
    gather: 'Apporte {n} × {plant}',
    escort: 'Protège la caravane sur la route d’Oakhaven',
    xp: '+{n} XP',
    setOut: 'En route',
    thanks: 'Fini ! La ville te remercie.'
  },
  escort: {
    start: 'Protège la caravane jusqu’au bout de la route !',
    waiting: 'La caravane t’attend.',
    arrived: 'La caravane est arrivée !',
    lost: 'La caravane est perdue…'
  },
  elixir: {
    might: {
      name: 'Élixir de puissance',
      desc: '+{n} % de dégâts pendant 5 minutes'
    },
    iron: {
      name: 'Breuvage peau de fer',
      desc: '+{n} % d’armure pendant 5 minutes'
    },
    swift: {
      name: 'Tonique de célérité',
      desc: '+{n} % de vitesse et de vitesse d’attaque pendant 5 minutes'
    },
    mind: {
      name: 'Infusion d’esprit clair',
      desc: 'Tes compétences se rechargent {n} % plus vite pendant 5 minutes'
    },
    vigor: {
      name: 'Élixir de vigueur',
      desc: 'Rend {n} % de ta santé chaque seconde pendant 5 minutes'
    },
    shadow: {
      name: 'Breuvage assoiffé',
      desc: 'Tes coups te soignent de {n} % de leurs dégâts pendant 5 minutes'
    }
  },
  alchemy: {
    talk: 'Des herbes d’un côté, des élixirs de l’autre. Lequel on prépare ?',
    lead: 'Chaque élixir agit pendant 5 minutes en combat. Bois-le dans ta troisième fiole. Tu peux en porter {n} de chaque.',
    brew: 'Préparer · {n}',
    carry: 'Emporter',
    carried: 'Dans ta fiole',
    count: '{n} / {max}',
    herb: '{plant} : {have} sur {n}',
    done: 'Préparé !',
    why: {
      full: 'Tu en portes déjà le maximum.',
      herbs: 'Pas assez d’herbes. Cueilles-en d’autres dans la nature.',
      gold: 'Pas assez d’or.'
    }
  },
  memory: {
    title: 'Le stand de la mémoire',
    lead: 'Trouve toutes les paires avant la fin du sable et gagne le double de ta mise. Cinq victoires d’affilée ajoutent un prix légendaire.',
    bet: 'Miser {n}',
    row: 'Victoires d’affilée : {n} sur {max}',
    pairs: '{n} paires · {s} secondes',
    won: 'Toutes les paires trouvées ! Tu gagnes {n} pièces d’or.',
    lost: 'Le sable s’est écoulé. La mise est perdue.',
    again: 'Rejouer',
    noGold: 'Pas assez d’or pour cette mise.',
    card: 'Carte {n}'
  },
  cups: {
    title: 'Le jeu des gobelets',
    lead: 'Regardez la gemme, suivez son gobelet, puis désignez-le. Chaque victoire d\'affilée rapporte plus. La troisième donne une pièce de prix, la cinquième un trésor.',
    free: 'Partie gratuite',
    fee: 'Jouer · {n}',
    row: 'Victoires d\'affilée : {n} sur {max}',
    next: 'Prochaine victoire : {n} or',
    watch: 'Regardez la gemme !',
    follow: 'Suivez-la…',
    pick: 'Choisissez un gobelet !',
    hint: 'Touchez un gobelet ou appuyez sur son numéro.',
    won: 'Trouvé ! +{n} or',
    lost: 'Pas celui-là. La série repart de zéro.',
    near: 'Si près ! Elle était juste à côté.',
    timeout: 'Trop lent ! La série repart de zéro.',
    again: 'Rejouer',
    noGold: 'Pas assez d\'or. Demain, votre première partie est gratuite.',
    cup: 'Gobelet {n}'
  },
  battle: {
    title: 'Duel d’objets',
    lead: 'Pose un objet contre celui du parieur : le prix de vente le plus haut gagne le point, deux points pour gagner. Tes objets sont perdus quoi qu’il arrive. Trois victoires d’affilée rapportent un objet en récompense.',
    fee: 'S’asseoir · {n}',
    row: 'Victoires d’affilée : {n} sur {max}',
    needItems: 'Il te faut au moins {n} objets non portés dans ton sac.',
    noGold: 'Pas assez d’or pour le tarif.',
    theirs: 'Le parieur pose',
    pick: 'Choisis un objet à poser',
    lay: 'Poser',
    value: '{n} pièces d’or',
    score: 'Toi {a} · {b} Parieur',
    roundWon: 'Le tien vaut plus. Point pour toi !',
    roundLost: 'L’autre vaut plus. Point pour le parieur.',
    won: 'Tu gagnes la partie ! +{n} XP',
    lost: 'Le parieur gagne la partie.',
    again: 'Rejouer'
  },
  gamble: {
    prize: 'Prix : {item} !',
    prizeGold: 'Tu les as déjà tous, alors tu reçois {n} pièces d’or à la place !'
  },
  errand: {
    farmersFavor: {
      title: 'Les loups des Toller'
    },
    herbalistFavor: {
      title: 'Les pétales de soleil de Briar'
    },
    collectorFavor: {
      title: 'Les cloches-de-lune du Collectionneur'
    },
    mirelaFavor: {
      title: 'Les livraisons disparues de Mirela'
    },
    treasureMap: {
      title: 'La carte au trésor du capitaine Rook'
    },
    windrunnerTest: {
      title: 'L\'épreuve : Coureur des vents'
    },
    frostwardenTest: {
      title: 'L\'épreuve : Gardien du givre'
    },
    lightbringerTest: {
      title: 'L\'épreuve : Porte-Lumière'
    },
    beastcallerTest: {
      title: 'L\'épreuve : Maître des bêtes'
    }
  }
}
