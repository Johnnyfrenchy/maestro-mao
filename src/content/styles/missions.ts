// Projets de fin de chapitre de la V4 « Terres lointaines » : des briefs de compositeur.
// Les missions « imposées » ont une valeur pédagogique précise ; les « libres » laissent Loïc choisir ses couleurs.

export interface Mission {
  id: string;
  title: string;
  brief: string;
  constraints: string[];
  /** Id du chapitre de style concerné (ex. 'st-epic'), ou 'atelier-ia' pour l'atelier Suno/AIVA. */
  style: string;
  minutes: number;
  xp: number;
  imposed: boolean;
}

export const MISSIONS: Mission[] = [
  {
    id: 'mi-epic-theme',
    title: 'Thème épique d\'1 minute en 3 actes',
    brief:
      "Une bande-annonce imaginaire te commande un thème d'une minute. Il doit raconter une montée : un début presque nu, une machine qui s'allume, puis un impact. Tu choisis l'histoire (un voyage, une bataille, un retour chez soi), la musique doit la rendre évidente sans image.",
    constraints: [
      'Tonalité : Ré mineur, tempo entre 80 et 100 bpm',
      'Progression de base : i – VI – III – VII (tu peux ajouter un V majeur avant le final)',
      'Un ostinato de cordes en croches pendant l\'acte 2',
      'Trois actes marqués par des repères (locators) : « souffle », « machine », « impact »',
      'Au moins un riser (une montée de bruit) et un silence ou un hit avant l\'impact',
      'Démarre avec l\'Atelier de Maestro (style Épique / trailer) pour trouver ta progression',
    ],
    style: 'st-epic',
    minutes: 45,
    xp: 120,
    imposed: true,
  },
  {
    id: 'mi-orch-libre',
    title: 'Électro orchestrale : ton morceau « vague »',
    brief:
      "Écris un morceau d'environ 1 minute 30 où cordes et arpèges rencontrent un beat. Le kick n'arrive pas tout de suite, et tu peux choisir la couleur (mineur, dorien).",
    constraints: [
      'Au moins un arpège (Arpeggiator ou programmé à la main)',
      'Une mélodie de cordes ou de piano qui revient trois fois, légèrement variée',
      'Le kick entre après au moins 8 mesures',
      'Tempo libre entre 110 et 125 bpm',
    ],
    style: 'st-orchelectro',
    minutes: 40,
    xp: 100,
    imposed: false,
  },
  {
    id: 'mi-house-sidechain',
    title: 'Boucle house de 16 mesures avec side-chain',
    brief:
      "Un DJ ami te demande une boucle de 16 mesures qu'il pourra faire tourner pendant son set. Elle doit groover seule, avec une vraie respiration entre kick et basse.",
    constraints: [
      'Tempo entre 122 et 126 bpm, mesure 4/4',
      'Kick sur chaque temps, clap sur 2 et 4, charleston ouvert sur les contretemps',
      'Une basse et des stabs en septièmes (m7) avec side-chain (circuit de déclenchement) activé depuis le kick',
      'Un filtre automatisé (Auto Filter, paramètre Freq) qui évolue sur au moins 8 mesures',
      'Structure : 4 mesures de kick seul, 4 mesures avec basse, 4 mesures avec stabs, 4 mesures de build',
    ],
    style: 'st-house',
    minutes: 45,
    xp: 120,
    imposed: true,
  },
  {
    id: 'mi-glitch-libre',
    title: 'Un riff glitch-hop qui parle',
    brief:
      "Construis un petit morceau autour d'une basse qui « parle » et d'un riff mémorable. Ajoute des bégaiements et des samples découpés à ta façon.",
    constraints: [
      'Tempo entre 90 et 110 bpm, avec un groove (swing)',
      'Une basse modulée par un LFO',
      'Au moins un effet de bégaiement (Beat Repeat ou programmé)',
      'Mode dorien ou mixolydien',
    ],
    style: 'st-glitch',
    minutes: 40,
    xp: 100,
    imposed: false,
  },
  {
    id: 'mi-jazz-ii-v-i',
    title: 'Un standard fusion : ii – V – I et walking bass',
    brief:
      "Compose un thème de 16 mesures dans l'esprit du jazz fusion : la cadence ii – V – I, une basse qui marche, un Rhodes et une mélodie chantante. Le but est de comprendre comment les accords de septième se relient par les notes guides.",
    constraints: [
      'Tonalité : Do majeur, tempo 90 à 110 bpm',
      'Utiliser ii7 – V7 – Imaj7 au moins deux fois, plus vi7 une fois',
      'Walking bass en noires avec au moins une note d\'approche chromatique',
      'Les notes de la mélodie à la fin de chaque phrase doivent être des notes guides (tierces ou septièmes)',
      'Un son de Rhodes (instrument Electric ou Operator) avec un comping syncopé',
    ],
    style: 'st-jazz',
    minutes: 50,
    xp: 130,
    imposed: true,
  },
  {
    id: 'mi-indie-libre',
    title: 'Une chanson indie sans paroles',
    brief:
      "Écris le squelette d'une chanson : couplet, refrain, un petit pont. Tu pourras plus tard poser une voix dessus. Cherche une mélodie que tu peux chanter.",
    constraints: [
      'Tempo entre 100 et 120 bpm',
      'Au moins deux progressions différentes (une pour le couplet, une pour le refrain)',
      'Chorus ou phaser quelque part, et une piste de retour (Return) pour la réverbération',
      'Structure d\'au moins 24 mesures',
    ],
    style: 'st-indie',
    minutes: 45,
    xp: 100,
    imposed: false,
  },
  {
    id: 'mi-hybride',
    title: 'Le mash-up de régions',
    brief:
      "Choisis deux genres qui n'ont rien à voir (par exemple épique et house, ou jazz et glitch-hop) et fais-les cohabiter dans un seul morceau de 8 à 16 mesures. Un genre donne l'harmonie, l'autre le rythme.",
    constraints: [
      'Deux régions de style nommées avec des repères (locators)',
      'Un accord ou une gamme venant d\'un des genres, un groove venant de l\'autre',
      'Une explication de deux phrases : pourquoi ça marche (ou pas)',
    ],
    style: 'st-orchelectro',
    minutes: 40,
    xp: 100,
    imposed: false,
  },
  {
    id: 'mi-remix-ostinato',
    title: 'Ostinato : une seule idée, quatre costumes',
    brief:
      "Écris un motif de 4 notes. Fais-le vivre successivement en cordes épiques, en arpège électro, en stab house et en riff glitch-hop, 4 mesures chacun, sur le même fond harmonique. Tu vas comprendre qu'un style est surtout une affaire de rythme et de timbre.",
    constraints: [
      'Le même motif de 4 notes, transposé si besoin, dans les quatre sections',
      'Un tempo unique pour tout le morceau (entre 100 et 120 bpm)',
      'Chaque section a au moins une différence de batterie et de timbre',
      'Utilise des repères (locators) pour nommer les quatre costumes',
    ],
    style: 'st-glitch',
    minutes: 50,
    xp: 130,
    imposed: true,
  },
  {
    id: 'mi-atelier-ia',
    title: 'Atelier Suno / AIVA : décortiquer et recréer',
    brief:
      "Prends un de TES morceaux générés avec Suno ou AIVA, un que tu aimes. Tu vas jouer le détective : trouver son tempo, sa tonalité, sa progression et sa structure, puis le recréer dans Live avec tes propres sons. Le but n'est pas de copier, mais de comprendre ce que la machine a fait, et pourquoi ça sonne comme ça.",
    constraints: [
      'Étape 1, le tempo : glisse le fichier audio dans une piste audio de Live. Si l\'option Auto-Warp échantillons longs est active (onglet Record, Warp & Launch des Réglages), Live analyse le morceau et propose un tempo. Sinon, bats le tempo avec le bouton Tap de la barre de contrôle. Vérifie à l\'oreille avec le métronome, puis note le tempo.',
      'Étape 2, la tonique : écoute la musique en boucle et cherche, au clavier, la note qui sonne comme « chez soi ». Teste les touches une à une jusqu\'à ce que l\'une d\'elles s\'accorde avec la fin des phrases. C\'est ta tonique probable.',
      'Étape 3, le mode : joue la gamme majeure et la gamme mineure à partir de cette tonique. Laquelle sonne le mieux avec le morceau ? Si rien ne colle, essaie le dorien ou le mixolydien.',
      'Étape 4, la progression : va dans l\'onglet Oreille de Maestro pour t\'entraîner à reconnaître les degrés, puis écoute le morceau mesure par mesure. Chante ou joue la basse de chaque mesure, repère le degré, note la progression en chiffres romains (I, V, vi, IV…).',
      'Étape 5, la structure : place des repères (locators) dans l\'écran Arrangement à chaque changement (intro, couplet, refrain, pont…), avec un clic droit sur la zone de scrub puis Ajouter Repère. Nomme-les, compte les mesures de chaque partie.',
      'Étape 6, le résumé : écris en 5 lignes tempo, tonalité, progression, structure et instruments principaux.',
      'Étape 7, le recréer : dans Live, reconstruis le morceau avec tes propres sons et ta propre mélodie, en gardant la structure. Utilise l\'Atelier de Maestro (style le plus proche) pour comparer ta progression avec une version générée.',
      'Étape 8, la variante : change un élément (tonalité, mode ou tempo) et écoute ce que ça change.',
      'Attention : tes relevés sont des estimations à l\'oreille, pas des certitudes. Un morceau généré peut moduler ou changer de tempo ; note les doutes dans un repère.',
    ],
    style: 'atelier-ia',
    minutes: 60,
    xp: 150,
    imposed: false,
  },
];
