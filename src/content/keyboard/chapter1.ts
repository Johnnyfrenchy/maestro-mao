// Chapitre 1 du clavier : repères, rythme, gamme de Do, La mineur, premiers accords et première progression.
// Notes en MIDI (C3 = 60 = Do central). Théorie relative : on pense en degrés (I, IV, V, vi…).
import type { Chapter, Lesson } from '../types';
import { GROOVES } from './grooves';
import { chordNotes, diatonicTriad, scaleNotes } from '../../core/theory';

const C4 = 60;
const A3 = 57;
const G4 = 67;

const cMajor = scaleNotes(C4, 'major'); // 60 62 64 65 67 69 71 72
const aMinor = scaleNotes(A3, 'minor'); // 57 59 60 62 64 65 67 69
const gMajor = scaleNotes(G4, 'major'); // 67 69 71 72 74 76 78 79

// Accords de Do majeur par tierces superposées (« une note sur deux »).
const I = diatonicTriad(C4, 'major', 0);   // Do Mi Sol
const IV = diatonicTriad(C4, 'major', 3);  // Fa La Do
const V = diatonicTriad(C4, 'major', 4);   // Sol Si Ré
const vi = diatonicTriad(C4, 'major', 5);  // La Do Mi

// La mineur : i – VI – III – VII
const mi = chordNotes(A3, 'min');                 // La Do Mi
const mVI = diatonicTriad(A3, 'minor', 5);        // Fa La Do
const mIII = diatonicTriad(A3, 'minor', 2);       // Do Mi Sol
const mVII = diatonicTriad(A3, 'minor', 6);       // Sol Si Ré

const lesson1: Lesson = {
  id: 'kb-1-01',
  title: 'Se repérer sur le clavier',
  summary: 'Touches blanches, touches noires, et la clé pour trouver tous les Do.',
  minutes: 5,
  xp: 20,
  steps: [
    {
      kind: 'text',
      title: 'Un clavier, deux couleurs',
      body:
        "Regarde ton Launchkey : des touches **blanches** et des touches **noires**.\n\nLes noires ne sont pas posées au hasard. Elles forment des **groupes de 2** et des **groupes de 3**, qui se répètent sans arrêt.\n\nCe motif est ta boussole. Tu n'auras plus jamais besoin de chercher une note à l'aveugle.",
    },
    {
      kind: 'play',
      instruction: 'Appuie en même temps sur les **2 touches noires** d\'un groupe de deux (n\'importe où sur le clavier).',
      notes: [61, 63],
      mode: 'together',
      anyOctave: true,
    },
    {
      kind: 'play',
      instruction: 'Maintenant le **groupe de 3 noires** : joue les trois ensemble.',
      notes: [66, 68, 70],
      mode: 'together',
      anyOctave: true,
    },
    {
      kind: 'text',
      title: 'Où est le Do ?',
      body:
        "Les touches blanches portent des noms. Le plus important : le **Do** est la blanche **juste à gauche d'un groupe de 2 noires**. Juste après viennent Ré, puis Mi.\n\nLe **Fa**, lui, est la blanche **juste à gauche d'un groupe de 3 noires**. Ensuite : Sol, La, Si, et on retombe sur Do.\n\nLes noires ont aussi des noms : on les verra très bientôt.",
    },
    {
      kind: 'quiz',
      question: 'Où se trouve le **Do** sur le clavier ?',
      choices: ['Juste à gauche du groupe de 2 noires', 'Juste à gauche du groupe de 3 noires', 'Entre les deux noires du groupe de 2'],
      answer: 0,
      explain: 'Do = blanche à gauche du groupe de 2 noires. Le Do revient toutes les 12 notes : c\'est la même note, en plus aigu ou plus grave.',
    },
    {
      kind: 'play',
      instruction: 'Trouve **3 Do**, à des endroits différents du clavier (graves ou aigus, peu importe). Les touches ne sont pas indiquées : à toi de jouer.',
      notes: [C4, C4, C4],
      mode: 'sequence',
      anyOctave: true,
      showTarget: false,
      distinct: true,
    },
    {
      kind: 'quiz',
      question: 'Le **Fa** est la touche blanche située juste à gauche de quel groupe de noires ?',
      choices: ['Le groupe de 2', 'Le groupe de 3', 'Aucun, le Fa est entre deux noires'],
      answer: 1,
      explain: 'Comme le Do se cale à gauche du groupe de 2, le Fa se cale à gauche du groupe de 3. Juste à sa gauche, il n\'y a pas de noire : c\'est le Mi, une blanche collée au Fa.',
    },
  ],
};

const lesson2: Lesson = {
  id: 'kb-1-02',
  title: 'Les 7 notes et le Do central',
  summary: 'Do Ré Mi Fa Sol La Si : les noms des touches blanches.',
  minutes: 6,
  xp: 25,
  steps: [
    {
      kind: 'text',
      title: 'Sept noms, puis on recommence',
      body:
        "Les touches blanches portent 7 noms : **Do, Ré, Mi, Fa, Sol, La, Si**. Après le Si, on retombe sur Do, un cran plus aigu.\n\nLe **Do central** est le Do le plus proche du milieu de ton clavier. Dans Maestro, c'est notre point de départ (MIDI 60).\n\nMaestro et Live le nomment pareil : **Do3 (C3)**, dans l'éditeur de notes MIDI (MIDI Note Editor) comme ici. Certains livres et logiciels l'appellent C4, mais ce n'est qu'une question de numérotation des octaves : c'est la même touche.",
    },
    {
      kind: 'play',
      instruction: 'Joue le **Do central**, la touche marquée sur le clavier à l\'écran.',
      notes: [C4],
      mode: 'together',
    },
    {
      kind: 'play',
      instruction: 'Monte les 7 touches blanches, une par une : **Do Ré Mi Fa Sol La Si**.',
      notes: [60, 62, 64, 65, 67, 69, 71],
      mode: 'sequence',
    },
    {
      kind: 'play',
      instruction: 'Redescends en sens inverse : **Si La Sol Fa Mi Ré Do**.',
      notes: [71, 69, 67, 65, 64, 62, 60],
      mode: 'sequence',
      showTarget: false,
    },
    {
      kind: 'quiz',
      question: 'Quelle note vient juste après **Si** ?',
      choices: ['Do (plus aigu)', 'La', 'Do#'],
      answer: 0,
      explain: 'Après Si, on boucle : Do, mais une octave plus haut. Le clavier est un cycle de 12 notes.',
    },
    {
      kind: 'play',
      instruction: 'Petit jeu : joue **Do – Mi – Sol** une note à la fois. Tu viens de dessiner l\'accord de Do.',
      notes: [60, 64, 67],
      mode: 'sequence',
    },
  ],
};

const lessonBlack: Lesson = {
  id: 'kb-1-02b',
  title: 'Les touches noires : dièses et bémols',
  summary: 'Une touche noire, deux noms : le dièse monte, le bémol descend.',
  minutes: 5,
  xp: 25,
  steps: [
    {
      kind: 'text',
      title: 'Monter ou descendre d’un cran',
      body:
        "Entre deux touches voisines (noires ou blanches comprises), il y a un **demi-ton** : le plus petit pas du clavier.\n\n- Le **dièse** (**#**) **monte** d'un demi-ton : **Do#** est la noire juste à droite du Do.\n- Le **bémol** (**♭**) **descend** d'un demi-ton : **Ré♭** est la noire juste à gauche du Ré.\n\nTu vois l'astuce ? **Do#** et **Ré♭**, c'est **la même touche**. Une noire a deux noms, selon qu'on la regarde depuis la blanche de gauche ou celle de droite.",
    },
    {
      kind: 'play',
      instruction: 'Joue **Do#** : la noire juste à droite du Do central.',
      notes: [61],
      mode: 'together',
    },
    {
      kind: 'play',
      instruction: 'Joue **Mi♭** : la noire juste à gauche du Mi.',
      notes: [63],
      mode: 'together',
      flats: true,
    },
    {
      kind: 'quiz',
      question: 'Sur le clavier, que sont **Ré#** et **Mi♭** ?',
      choices: ['La même touche noire', 'Deux touches différentes', 'Une blanche et une noire'],
      answer: 0,
      explain: 'Ré# = le Ré monté d\'un demi-ton ; Mi♭ = le Mi descendu d\'un demi-ton. Les deux tombent sur la même noire, entre Ré et Mi.',
    },
    {
      kind: 'play',
      instruction: 'Le **groupe de 3 noires**, de gauche à droite : **Fa#, Sol#, La#**. Joue-les une par une.',
      notes: [66, 68, 70],
      mode: 'sequence',
    },
    {
      kind: 'play',
      instruction: 'Les mêmes touches en bémols : **Sol♭, La♭, Si♭**. Ce sont bien les mêmes touches !',
      notes: [66, 68, 70],
      mode: 'sequence',
      flats: true,
    },
    {
      kind: 'quiz',
      question: 'Pourquoi n\'y a-t-il pas de noire entre **Mi et Fa** ?',
      choices: ['Mi et Fa sont déjà à un demi-ton l\'un de l\'autre', 'C\'est une erreur de fabrication', 'Il y en a une, mais cachée'],
      answer: 0,
      explain: 'Mi–Fa et Si–Do sont déjà des demi-tons : pas de place pour une noire. C\'est pour ça que les noires forment des groupes de 2 et de 3.',
    },
  ],
};

const lesson3: Lesson = {
  id: 'kb-1-03',
  title: 'Le rythme : pulsation, noires et croches',
  summary: 'Le battement régulier de la musique, et comment le subdiviser.',
  minutes: 8,
  xp: 35,
  steps: [
    {
      kind: 'text',
      title: 'La pulsation',
      body:
        "Tape du pied sur un morceau de Justice ou de Worakls : ce battement régulier, c'est la **pulsation**. On la compte **1, 2, 3, 4**, puis on recommence : une **mesure**.\n\nUne note qui dure un temps s'appelle une **noire**. Le tempo se mesure en **BPM** : battements par minute.",
    },
    {
      kind: 'groove',
      instruction: 'Joue un **Do** sur chaque temps, pile sur le clic. Reste détendu : régularité avant tout.',
      groove: GROOVES[0],
    },
    {
      kind: 'text',
      title: 'Couper le temps en deux',
      body:
        "Si tu coupes chaque temps en deux, tu obtiens des **croches** : on les compte **1 et 2 et 3 et 4 et**.\n\nLe « et » tombe entre deux battements. C'est là que vit tout le groove : house, glitch-hop, funk…",
    },
    {
      kind: 'quiz',
      question: 'Combien de croches entrent dans une mesure à 4 temps ?',
      choices: ['4', '8', '16'],
      answer: 1,
      explain: '2 croches par temps, 4 temps : 8 croches par mesure.',
    },
    {
      kind: 'groove',
      instruction: 'Maintenant les **croches**, toujours sur le **Do central** : deux notes par temps, bien égales. Compte « 1 et 2 et… ». Seul le rythme compte ici.',
      groove: GROOVES.find((g) => g.id === 'gv-eighths-c')!,
    },
  ],
};

const lesson4: Lesson = {
  id: 'kb-1-04',
  title: 'La gamme de Do majeur',
  summary: 'Ta première gamme : 8 notes, un doigté, et un passage de pouce.',
  minutes: 8,
  xp: 35,
  steps: [
    {
      kind: 'text',
      title: 'Une gamme, c\'est une famille de notes',
      body:
        "Une **gamme** est un petit groupe de notes qui vont bien ensemble. Do majeur utilise uniquement les touches blanches : Do Ré Mi Fa Sol La Si.\n\nC'est la sonorité « lumineuse » qu'on entend dans les envolées héroïques d'un trailer.",
    },
    {
      kind: 'listen',
      instruction: 'Écoute la gamme de Do majeur, en montant.',
      chords: [cMajor],
      arpeggio: true,
    },
    {
      kind: 'text',
      title: 'Le doigté',
      body:
        "Main droite, on numérote les doigts : **1** pouce, **2** index, **3** majeur, **4** annulaire, **5** auriculaire.\n\nOn joue **Do-1, Ré-2, Mi-3**, puis le **pouce passe sous** la main pour **Fa-1**, et on continue **Sol-2, La-3, Si-4, Do-5**. Garde le poignet souple, le pouce passe sans à-coup.",
    },
    {
      kind: 'play',
      instruction: 'Joue la gamme de Do majeur en montant, du Do central au Do aigu, avec le doigté **1-2-3, 1-2-3-4-5**.',
      notes: cMajor,
      mode: 'sequence',
    },
    {
      kind: 'quiz',
      question: 'Dans le doigté de Do majeur, quand le pouce passe-t-il sous la main ?',
      choices: ['Après le Mi, pour jouer le Fa', 'Après le Sol, pour jouer le La', 'Jamais, on garde la main fixe'],
      answer: 0,
      explain: 'Trois doigts (1-2-3) couvrent Do-Ré-Mi, puis le pouce se replace sur Fa. Ainsi la main continue sans se tordre.',
    },
    {
      kind: 'groove',
      instruction: 'En rythme : **Do Ré Mi Fa Sol** puis retour, une note par temps.',
      groove: GROOVES[1],
    },
  ],
};

const lesson5: Lesson = {
  id: 'kb-1-05',
  title: 'Tons, demi-tons et la formule majeure',
  summary: 'Pourquoi une gamme majeure sonne majeure, et comment la bâtir sur n\'importe quelle note.',
  minutes: 9,
  xp: 40,
  steps: [
    {
      kind: 'text',
      title: 'Le demi-ton et le ton',
      body:
        "Le plus petit écart du clavier est le **demi-ton** : deux touches voisines, noires ou blanches comprises. **Do → Do#** = 1 demi-ton (tu as vu le dièse : il monte d'un demi-ton).\n\nUn **ton** = 2 demi-tons. **Do → Ré** est un ton (on saute la noire entre les deux).\n\nÀ part deux endroits : **Mi → Fa** et **Si → Do** n'ont pas de noire entre elles. Ce sont des demi-tons.",
    },
    {
      kind: 'play',
      instruction: 'Joue un **demi-ton** : Mi puis Fa (deux blanches collées).',
      notes: [64, 65],
      mode: 'sequence',
    },
    {
      kind: 'text',
      title: 'La formule',
      body:
        "Toute gamme majeure suit le même plan :\n\n**T – T – ½ – T – T – T – ½**\n\n(T = ton, ½ = demi-ton). En Do, ça tombe sur les blanches. En partant d'une autre note, il faudra des noires pour respecter la formule.",
    },
    {
      kind: 'quiz',
      question: 'Entre quelles notes de la gamme de Do majeur trouve-t-on les deux demi-tons ?',
      choices: ['Mi–Fa et Si–Do', 'Do–Ré et Fa–Sol', 'Ré–Mi et La–Si'],
      answer: 0,
      explain: 'Les demi-tons tombent entre la 3e et la 4e note, puis entre la 7e et la 8e : c\'est Mi–Fa et Si–Do, exactement là où il n\'y a pas de noire.',
    },
    {
      kind: 'listen',
      instruction: 'Écoute **Sol majeur**, construit avec la même formule en partant de Sol.',
      chords: [gMajor],
      arpeggio: true,
    },
    {
      kind: 'play',
      instruction: 'Construis **Sol majeur** : Sol La Si Do Ré Mi **Fa#** Sol. La formule oblige à jouer la **touche noire** entre Fa et Sol : le Fa# (le Fa monté d\'un demi-ton), joué juste avant le Sol final.',
      notes: gMajor,
      mode: 'sequence',
    },
    {
      kind: 'quiz',
      question: 'Pourquoi Sol majeur a-t-il un **Fa#** et pas un Fa ?',
      choices: [
        'Pour respecter la formule : un ton entre la 6e et la 7e note, puis un demi-ton jusqu\'au Sol',
        'Parce que Sol est plus aigu que Do',
        'C\'est juste une habitude',
      ],
      answer: 0,
      explain: 'Entre la 6e note (Mi) et la 7e, il faut un ton : donc Fa#. Puis un demi-ton jusqu\'au Sol. La formule décide tout.',
    },
  ],
};

const lesson6: Lesson = {
  id: 'kb-1-06',
  title: 'La mineur : la couleur sombre',
  summary: 'Même touches blanches, autre point de départ : l\'ambiance bascule.',
  minutes: 8,
  xp: 40,
  steps: [
    {
      kind: 'text',
      title: 'Même notes, autre maison',
      body:
        "Prends les mêmes touches blanches, mais pars du **La**. Tu obtiens **La mineur** : La Si Do Ré Mi Fa Sol.\n\nLa couleur change du tout au tout : plus sombre, plus tendue. C'est la couleur de Woodkid, de Zack Hemsey, de tout trailer qui monte en pression.",
    },
    {
      kind: 'listen',
      instruction: 'Écoute **Do majeur** (clair), puis **La mineur** (sombre). Compare les deux ambiances.',
      chords: [cMajor, aMinor],
      arpeggio: true,
    },
    {
      kind: 'quiz',
      question: 'Quelle gamme sonne « sombre et épique » ?',
      choices: ['Do majeur', 'La mineur', 'Les deux sonnent pareil'],
      answer: 1,
      explain: 'La mineur utilise les mêmes touches blanches que Do majeur, mais en partant du La : les demi-tons ne tombent plus au même endroit, et la 3e note (Do) est tout près de la base. C\'est ce petit écart qui rend l\'ambiance sombre.',
    },
    {
      kind: 'play',
      instruction: 'Joue **La mineur** : La Si Do Ré Mi Fa Sol La, sans les noires.',
      notes: aMinor,
      mode: 'sequence',
    },
    {
      kind: 'text',
      title: 'Le truc à retenir',
      body:
        "Majeur = **lumineux**. Mineur = **sombre**.\n\nCe qui change, c'est surtout la **3e note** de la gamme (la tierce) : plus haute en majeur, plus basse d'un demi-ton en mineur. Ton oreille le sent avant même que tu saches le nommer.",
    },
    {
      kind: 'quiz',
      question: 'Pour une musique de bande-annonce qui monte en tension, quelle gamme choisis-tu plutôt ?',
      choices: ['Une gamme majeure', 'Une gamme mineure', 'Ça ne change rien'],
      answer: 1,
      explain: 'Le mineur donne cette couleur dramatique. Mais un refrain majeur après un couplet mineur peut aussi être un super effet de libération.',
    },
  ],
};

const lesson7: Lesson = {
  id: 'kb-1-07',
  title: 'Tes premiers accords',
  summary: 'Trois notes ensemble : Do, Fa, Sol et La mineur avec la recette « une note sur deux ».',
  minutes: 9,
  xp: 45,
  steps: [
    {
      kind: 'text',
      title: 'La recette : une note sur deux',
      body:
        "Un accord de base, c'est **3 notes** : tu pars d'une note, tu en sautes une, tu prends la suivante, tu en sautes encore une, tu prends la suivante.\n\nDo → (Ré) → **Mi** → (Fa) → **Sol**. Voilà l'accord de **Do majeur**.\n\nCette recette marche sur chaque touche blanche. Tu obtiens 7 accords avec les mêmes notes.",
    },
    {
      kind: 'listen',
      instruction: 'Écoute les quatre accords que tu vas jouer : **Do, Fa, Sol, La mineur**.',
      chords: [I, IV, V, vi],
      beat: 1.2,
    },
    {
      kind: 'play',
      instruction: 'Joue l\'accord de **Do** : Do + Mi + Sol, ensemble.',
      notes: I,
      mode: 'together',
      anyOctave: true,
    },
    {
      kind: 'play',
      instruction: 'Accord de **Fa** : Fa + La + Do. Même recette, on part du Fa.',
      notes: IV,
      mode: 'together',
      anyOctave: true,
    },
    {
      kind: 'play',
      instruction: 'Accord de **Sol** : Sol + Si + Ré.',
      notes: V,
      mode: 'together',
      anyOctave: true,
    },
    {
      kind: 'play',
      instruction: 'Accord de **La mineur** : La + Do + Mi. Le seul qui sonne sombre des quatre.',
      notes: vi,
      mode: 'together',
      anyOctave: true,
    },
    {
      kind: 'quiz',
      question: 'Tu construis un accord sur **Ré** en prenant une touche blanche sur deux. Quelles notes joues-tu ?',
      choices: ['Ré – Fa – La', 'Ré – Mi – Fa', 'Ré – Fa# – La'],
      answer: 0,
      explain: 'Ré, saute Mi, Fa, saute Sol, La. C\'est Ré mineur (sombre).',
    },
  ],
};

const lesson8: Lesson = {
  id: 'kb-1-08',
  title: 'Ta première progression',
  summary: 'I – V – vi – IV : la suite d\'accords de milliers de tubes. Puis version épique en La mineur.',
  minutes: 10,
  xp: 50,
  steps: [
    {
      kind: 'text',
      title: 'Penser en degrés',
      body:
        "On numérote les accords par leur place dans la gamme avec des **chiffres romains** : **I** (Do), **IV** (Fa), **V** (Sol), **vi** (La mineur, en minuscule car c'est un accord mineur).\n\nLa suite **I – V – vi – IV** (Do – Sol – La mineur – Fa) se retrouve dans la pop, l'indie, l'électro. Et comme on pense en degrés, elle fonctionne dans **toutes** les tonalités.",
    },
    {
      kind: 'listen',
      instruction: 'Écoute la progression **I – V – vi – IV** en Do.',
      chords: [I, V, vi, IV],
      beat: 1.5,
    },
    {
      kind: 'play',
      instruction: '**I** : joue l\'accord de Do.',
      notes: I,
      mode: 'together',
      anyOctave: true,
    },
    {
      kind: 'play',
      instruction: '**V** : joue l\'accord de Sol.',
      notes: V,
      mode: 'together',
      anyOctave: true,
    },
    {
      kind: 'play',
      instruction: '**vi** : joue l\'accord de La mineur.',
      notes: vi,
      mode: 'together',
      anyOctave: true,
    },
    {
      kind: 'play',
      instruction: '**IV** : joue l\'accord de Fa. La boucle est bouclée.',
      notes: IV,
      mode: 'together',
      anyOctave: true,
    },
    {
      kind: 'quiz',
      question: 'Pourquoi écrit-on **vi** en minuscule ?',
      choices: ['Parce que c\'est un accord mineur', 'Parce qu\'il est moins fort', 'Pour faire joli'],
      answer: 0,
      explain: 'Majuscule = accord majeur, minuscule = accord mineur. Simple et rapide à lire.',
    },
    {
      kind: 'text',
      title: 'Variation : version épique',
      body:
        "Passons en **La mineur** avec la suite **i – VI – III – VII** : La mineur, Fa, Do, Sol.\n\nTu connais déjà ces accords, seul l'ordre change. Ce parcours donne une montée héroïque très « trailer ».",
    },
    {
      kind: 'listen',
      instruction: 'Écoute **i – VI – III – VII** en La mineur.',
      chords: [mi, mVI, mIII, mVII],
      beat: 1.5,
    },
    {
      kind: 'play',
      instruction: 'À toi : joue **La mineur (i)**.',
      notes: mi,
      mode: 'together',
      anyOctave: true,
    },
    {
      kind: 'play',
      instruction: 'Puis **Fa (VI)**.',
      notes: mVI,
      mode: 'together',
      anyOctave: true,
    },
    {
      kind: 'play',
      instruction: 'Puis **Do (III)**.',
      notes: mIII,
      mode: 'together',
      anyOctave: true,
    },
    {
      kind: 'play',
      instruction: 'Et enfin **Sol (VII)**. Tu viens de jouer une progression de bande-annonce.',
      notes: mVII,
      mode: 'together',
      anyOctave: true,
    },
    {
      kind: 'text',
      title: 'Bonus : le stab house',
      body:
        "Dernier défi : un **stab** syncopé façon house. Tu frappes sur les « et » du temps, jamais sur le 1 de chaque temps. Ici, tu joues surtout **Do**, avec un **Mi** à la toute fin. Plus tard, tu remplaceras ces notes par des accords entiers.",
    },
    {
      kind: 'groove',
      instruction: 'Joue le **stab** : les notes tombent sur les contretemps. Garde la main légère.',
      groove: GROOVES.find((g) => g.id === 'gv-house-stab')!,
    },
  ],
};

const lessonDynamics: Lesson = {
  id: 'kb-1-09',
  title: 'Les nuances : jouer fort et doux',
  summary: 'La vélocité : la force de frappe qui donne vie à un rythme.',
  minutes: 8,
  xp: 35,
  steps: [
    {
      kind: 'text',
      title: 'La vélocité',
      body:
        "Ton Launchkey mesure **la vitesse à laquelle tu enfonces chaque touche** : c'est la **vélocité**, un nombre de 1 à 127. Doucement, le son est feutré ; franchement, il claque.\n\nDans Maestro : **doux** = moins de 60, **moyen** = 60 à 100, **fort** = plus de 100. Dans Live, c'est la même valeur que tu retrouves sous chaque note, dans la zone Dynamique (Velocity) de l'éditeur de notes MIDI.\n\n*Sans Launchkey* : au clavier de l'ordinateur, maintiens **Maj** pour jouer fort, et active **Verr. Maj** pour jouer doux.",
    },
    {
      kind: 'groove',
      instruction: 'Alterne **fort** et **doux** sur le **Do** : fort sur 1 et 3, doux sur 2 et 4. Lis les étiquettes sur les notes.',
      groove: GROOVES.find((g) => g.id === 'gv-dyn-loud-soft')!,
    },
    {
      kind: 'text',
      title: 'Les accents',
      body:
        "Un rythme où toutes les notes ont la même force sonne comme une machine. Les musiciens **accentuent** certains temps et jouent les autres plus légèrement. Écoute un charley chez Fred again.. ou CamelPhat : il respire grâce à ça.",
    },
    {
      kind: 'quiz',
      question: 'Tu veux qu\'une note sonne plus présente sans changer de note ni de rythme. Que changes-tu ?',
      choices: ['Le tempo', 'La vélocité', 'L\'octave'],
      answer: 1,
      explain: 'La vélocité, c\'est la force de frappe : plus elle est haute, plus la note ressort.',
    },
    {
      kind: 'groove',
      instruction: 'Des croches sur **Do** : **fort** sur les temps 1 et 3, toutes les autres **doucement**, comme un charley.',
      groove: GROOVES.find((g) => g.id === 'gv-dyn-accents')!,
    },
    {
      kind: 'groove',
      instruction: 'Un **crescendo** : Do Ré Mi Fa Sol Fa Mi Ré, en partant **doux** pour finir **fort**. C\'est la base d\'une montée épique.',
      groove: GROOVES.find((g) => g.id === 'gv-dyn-crescendo')!,
    },
  ],
};

export const keyboardChapter1: Chapter = {
  id: 'kb-1',
  space: 'clavier',
  title: 'Premiers pas au clavier',
  subtitle: 'Des repères aux premiers accords : tout ce qu\'il faut pour faire sonner le clavier.',
  lessons: [lesson1, lesson2, lessonBlack, lesson3, lesson4, lesson5, lesson6, lesson7, lesson8, lessonDynamics],
};
