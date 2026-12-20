// Chapitre 3 du clavier : couleurs, modes et langage épique.
// Notes en MIDI (C3 = 60). Théorie relative : on pense en formules et en degrés.
import type { Chapter, Groove, GrooveNote, Lesson, Step } from '../types';
import { chordNotes, diatonicTriad, scaleNotes } from '../../core/theory';

const C4 = 60;
const D4 = 62;

const I = diatonicTriad(C4, 'major', 0);    // 60 64 67
const Cmaj7 = diatonicTriad(C4, 'major', 0, true);   // 60 64 67 71
const Dm7 = diatonicTriad(D4, 'dorian', 0, true);    // 62 65 69 72
const G7 = chordNotes(55, 'dom7');                   // 55 59 62 65

const n = (beat: number, note: number, len = 0.5): GrooveNote => ({ beat, note, len });
const barPattern = (roots: number[], offsets: number[], len = 0.5): GrooveNote[] =>
  roots.flatMap((r, bar) => offsets.map((o) => n(bar * 4 + o, r, len)));

const play = (instruction: string, notes: number[], opts: { anyOctave?: boolean; showTarget?: boolean } = {}): Step => ({
  kind: 'play',
  instruction,
  notes,
  mode: 'together',
  ...opts,
});

// ───────────────────────── Leçon 1 : accords de 7e

const lesson1: Lesson = {
  id: 'kb-3-01',
  title: 'Accords de 7e : maj7, m7, 7',
  summary: 'Ajouter une 4e note pour colorer : rêveur, soul ou tendu.',
  minutes: 10,
  xp: 50,
  unlocksCards: ['th-7-maj7', 'th-7-min7', 'th-7-dom7'],
  steps: [
    {
      kind: 'text',
      title: 'Une 4e note',
      body:
        "Prends un accord de 3 notes. Ajoute **encore une tierce** au-dessus : tu obtiens un accord de **7e**. Plus riche, plus coloré.\n\nTrois familles à connaître :\n- **maj7** (0 – 4 – 7 – 11) : rêveur, planant. Indie pop, électro douce.\n- **m7** (0 – 3 – 7 – 10) : doux, soul, house.\n- **7** (0 – 4 – 7 – 10) : accord de dominante, tendu, bluesy.",
    },
    {
      kind: 'listen',
      instruction: 'Écoute **Do maj7**, **Ré m7**, **Sol 7**. Trois humeurs.',
      chords: [Cmaj7, Dm7, G7],
      beat: 1.4,
    },
    play('**Do maj7** : Do Mi Sol Si. Un demi-ton sous le Do aigu : le Si donne le côté rêveur.', Cmaj7, { anyOctave: true }),
    play('**Ré m7** : Ré Fa La Do. Doux et chaud, le ii de Do majeur.', Dm7, { anyOctave: true }),
    play('**Sol 7** : Sol Si Ré Fa. Le Fa ajoute la tension, c\'est un V en version nerveuse.', G7, { anyOctave: true }),
    {
      kind: 'quiz',
      question: 'Quelle note distingue **Do maj7** de **Do 7** ?',
      choices: ['Si (maj7) contre Si♭ (7)', 'Mi contre Mi♭', 'Sol contre La'],
      answer: 0,
      explain: 'maj7 contient la 7e majeure (Si, 11 demi-tons). Le « 7 » tout court contient la 7e mineure (Si♭, 10).',
    },
    {
      kind: 'text',
      title: 'ii7 – V7 – Imaj7',
      body:
        "L'enchaînement **ii – V – I** version 7e est la cadence reine du jazz, de Maalouf aux grooves de house chic. Avec de bons renversements, **deux notes seulement** bougent à chaque accord.",
    },
    play('**ii7** : Ré Fa La Do.', [62, 65, 69, 72]),
    play('**V7** : Ré Fa Sol Si. La et Do descendent d\'un demi-ton ou d\'un ton.', [62, 65, 67, 71]),
    play('**Imaj7** : Do Mi Sol Si. Fa → Mi, Ré → Do : tout se résout.', [60, 64, 67, 71]),
    {
      kind: 'quiz',
      question: 'Quel accord de 7e te donne un son **soul / house chaleureux** ?',
      choices: ['m7', 'maj7', '7'],
      answer: 0,
      explain: 'Le m7 est doux et ouvert : l\'ingrédient de beaucoup de vamps house et neo-soul. Le maj7 est plus rêveur, le 7 plus tendu.',
    },
  ],
};

// ───────────────────────── Leçon 2 : sus et add9

const lesson2: Lesson = {
  id: 'kb-3-02',
  title: 'sus2, sus4, add9 : les couleurs ouvertes',
  summary: 'Ni majeur ni mineur : des accords en suspension.',
  minutes: 8,
  xp: 40,
  unlocksCards: ['th-sus2', 'th-sus4', 'th-add9'],
  steps: [
    {
      kind: 'text',
      title: 'Remplacer la tierce',
      body:
        "La tierce décide si un accord est majeur ou mineur. Retire-la, mets autre chose : l'accord devient **ouvert**, flottant.\n\n- **sus2** : 0 – 2 – 7 (Do Ré Sol)\n- **sus4** : 0 – 5 – 7 (Do Fa Sol : la **quarte**, le Fa, prend la place de la tierce). Il veut se résoudre sur le majeur.\n- **add9** : un majeur avec la 9e en plus, c'est-à-dire le Ré une octave plus haut (Do Mi Sol Ré). Brillant, cinématographique.",
    },
    {
      kind: 'listen',
      instruction: 'Écoute **Do sus2**, **Do sus4**, **Do add9**. Très électro orchestrale.',
      chords: [[60, 62, 67], [60, 65, 67], [60, 64, 67, 74]],
      beat: 1.4,
    },
    play('**Do sus2** : Do Ré Sol.', [60, 62, 67], { anyOctave: true }),
    play('**Do sus4** : Do Fa Sol. Il est suspendu.', [60, 65, 67], { anyOctave: true }),
    play('Résous-le sur **Do majeur** : Do Mi Sol. Le Fa descend sur Mi.', [60, 64, 67], { anyOctave: true }),
    play('**Do add9** : Do Mi Sol Ré (aigu).', [60, 64, 67, 74], { anyOctave: true }),
    {
      kind: 'quiz',
      question: 'Que remplace-t-on dans un accord **sus4** ?',
      choices: ['La quinte', 'La tierce (par la quarte)', 'La fondamentale'],
      answer: 1,
      explain: 'sus4 = on supprime la tierce et on la remplace par la quarte. Sans tierce : ni majeur ni mineur.',
    },
    {
      kind: 'text',
      title: 'Progression ouverte',
      body:
        "Enchaîne **Do add9 – Fa add9 – Sol sus4 – Sol – Do add9**. Dans l'esprit d'un thème de Worakls : de la lumière, de l'espace, et un suspense qui se résout.",
    },
    play('**Do add9** : Do Mi Sol Ré.', [60, 64, 67, 74], { anyOctave: true }),
    play('**Fa add9** : Fa La Do Sol.', [60, 65, 67, 69], { anyOctave: true }),
    play('**Sol sus4** : Sol Do Ré.', [55, 60, 62], { anyOctave: true }),
    play('**Sol** : Sol Si Ré. La tension se résout.', [55, 59, 62], { anyOctave: true }),
  ],
};

// ───────────────────────── Leçon 3 : modes

const dorianRiff: Groove = {
  id: 'gv3-dorian-riff',
  title: 'Riff dorien groovy',
  bpm: 100,
  bars: 2,
  pass: 0.75,
  notes: [
    n(0, 62), n(0.5, 65), n(1.5, 69), n(2, 67), n(3, 65), n(3.5, 62),
    n(4, 62), n(4.5, 65), n(5.5, 69), n(6.5, 72), n(7, 69),
  ],
};

const lesson3: Lesson = {
  id: 'kb-3-03',
  title: 'Les modes : des couleurs de gamme',
  summary: 'Dorien, mixolydien, lydien, phrygien : chacun sa humeur.',
  minutes: 12,
  xp: 60,
  unlocksCards: ['th-mode-dorian', 'th-mode-mixolydian', 'th-mode-lydian', 'th-mode-phrygian'],
  steps: [
    {
      kind: 'text',
      title: 'Même touches blanches, autre centre',
      body:
        "Un **mode**, c'est une gamme avec une couleur propre. Astuce : prends les touches blanches, mais commence sur une autre note.\n\n- Sur **Ré** : dorien\n- Sur **Sol** : mixolydien\n- Sur **Fa** : lydien\n- Sur **Mi** : phrygien\n\nOn ne cherche pas la gamme, on cherche l'**ambiance**.\n\nDans la suite, « 2de, 4te, 6te » veulent dire 2e, 4e, 6e note de la gamme. Un **♯** monte d'un demi-ton, un **♭** descend d'un demi-ton.",
    },
    {
      kind: 'text',
      title: 'La carte des couleurs',
      body:
        "Par rapport au majeur ou au mineur, **une seule note change**.\n\n- **Dorien** : mineur avec 6te majeure. Groovy : funk, house, jazz fusion.\n- **Mixolydien** : majeur avec 7e mineure (♭7). Chaleureux, festif.\n- **Lydien** : majeur avec 4te augmentée (♯4). Merveilleux, magique, musique de film.\n- **Phrygien** : mineur avec 2de mineure (♭2). Menaçant, guerrier.",
    },
    {
      kind: 'listen',
      instruction: 'Écoute le **dorien** (sur Ré), touches blanches seulement.',
      chords: [scaleNotes(62, 'dorian')],
      arpeggio: true,
    },
    {
      kind: 'play',
      instruction: 'Joue la gamme **dorienne** : Ré Mi Fa Sol La Si Do Ré.',
      notes: scaleNotes(62, 'dorian'),
      mode: 'sequence',
    },
    {
      kind: 'listen',
      instruction: 'Écoute les **vamps** de chaque mode : dorien (Rém – Sol), lydien (Fa – Sol), mixolydien (Sol – Fa), phrygien (Mim – Fa).',
      chords: [[62, 65, 69], [67, 71, 74], [65, 69, 72], [67, 71, 74], [67, 71, 74], [65, 69, 72], [64, 67, 71], [65, 69, 72]],
      beat: 1.2,
    },
    play('**Dorien** : joue **Rém** (Ré Fa La).', [62, 65, 69], { anyOctave: true }),
    play('Puis **Sol majeur** (Sol Si Ré). Le IV majeur sur un i mineur, c\'est la signature dorienne.', [67, 71, 74], { anyOctave: true }),
    play('**Phrygien** : joue **Mim** (Mi Sol Si).', [64, 67, 71], { anyOctave: true }),
    play('Puis **Fa majeur** (Fa La Do). Le ♭II juste au-dessus : menaçant.', [65, 69, 72], { anyOctave: true }),
    {
      kind: 'quiz',
      question: 'Quel mode donne ce son **merveilleux** de musique de film ?',
      choices: ['Phrygien', 'Lydien', 'Dorien'],
      answer: 1,
      explain: 'Le lydien est un majeur avec la 4te augmentée (♯4) : un côté lumineux et rêveur, très John Williams.',
    },
    {
      kind: 'quiz',
      question: 'Qu\'est-ce qui distingue le **phrygien** du mineur naturel ?',
      choices: ['Une 6te majeure', 'Une 2de mineure (♭2)', 'Une 7e mineure'],
      answer: 1,
      explain: 'Phrygien = mineur avec ♭2. Ce demi-ton juste au-dessus de la tonique donne le côté menaçant.',
    },
    {
      kind: 'groove',
      instruction: 'Un **riff dorien** groovy, dans l\'esprit house / jazz fusion. Joue-le léger, sans forcer.',
      groove: dorianRiff,
    },
  ],
};

// ───────────────────────── Leçon 4 : pédale et ostinato

/** Ostinato de cordes en croches : fondamentale – quinte – octave – quinte, sur La mineur / Fa / Do / Sol. */
const stringOstinato: Groove = {
  id: 'gv3-string-ostinato',
  title: 'Ostinato de cordes, façon trailer',
  bpm: 90,
  bars: 4,
  pass: 0.75,
  notes: [57, 53, 60, 55].flatMap((r, bar) =>
    [r, r + 7, r + 12, r + 7, r, r + 7, r + 12, r + 7].map((p, i) => n(bar * 4 + i * 0.5, p, 0.4)),
  ),
};

const lesson4: Lesson = {
  id: 'kb-3-04',
  title: 'Pédale et ostinato',
  summary: 'Une basse qui ne bouge pas, un motif qui tourne : la tension continue.',
  minutes: 10,
  xp: 55,
  unlocksCards: ['th-pedal', 'th-ostinato'],
  steps: [
    {
      kind: 'text',
      title: 'La pédale',
      body:
        "Une **pédale**, c'est une note de basse **tenue** pendant que les accords changent au-dessus. Le sol reste immobile, le ciel bouge.\n\nEffet : de la tension, de la profondeur. Un classique du cinéma et de l'électro orchestrale (dans l'esprit de Worakls, ou d'un build de Woodkid).",
    },
    {
      kind: 'listen',
      instruction: 'Écoute **Do** tenu en basse, avec **Do – Fa – Sol – Do** au-dessus.',
      chords: [[48, 60, 64, 67], [48, 60, 65, 69], [48, 59, 62, 67], [48, 60, 64, 67]],
      beat: 1.4,
    },
    play('Pédale **Do** + accord **Do** (Do Mi Sol).', [48, 60, 64, 67]),
    play('Même basse, accord **Fa** (Do Fa La). Le Do reste, la couleur change.', [48, 60, 65, 69]),
    play('Même basse, accord **Sol** (Si Ré Sol). Frisson : une basse en Do sous un accord de Sol.', [48, 59, 62, 67]),
    play('Reviens sur **Do** : l\'accord et la basse se rejoignent. La tension se résout.', [48, 60, 64, 67]),
    {
      kind: 'text',
      title: 'L\'ostinato',
      body:
        "Un **ostinato** est un petit motif répété sans cesse. Dans les bandes-annonces, c'est le fameux **ostinato de cordes à la croche** : on martèle un arpège pendant que l'harmonie avance.\n\nIci : **fondamentale – quinte – octave – quinte**, en croches, sur La mineur, Fa, Do, Sol.",
    },
    {
      kind: 'groove',
      instruction: 'Joue l\'**ostinato** : 8 croches par mesure, sur **i – VI – III – VII**. Régulier, sans à-coups. Baisse le tempo si c\'est trop rapide.',
      groove: stringOstinato,
    },
    {
      kind: 'quiz',
      question: 'Qu\'est-ce qui caractérise une **pédale** ?',
      choices: ['Une note de basse tenue pendant que les accords changent', 'Un rythme très rapide', 'Une gamme jouée à l\'envers'],
      answer: 0,
      explain: 'La pédale reste fixe en basse. Les accords au-dessus bougent et créent tension et détente.',
    },
    {
      kind: 'text',
      title: 'Variation créative',
      body:
        "Rejoue l'ostinato en gardant **la même note de basse** (La) à la main gauche, et change seulement l'accord à la main droite. Ton propre build de trailer.",
    },
  ],
};

// ───────────────────────── Leçon 5 : médiantes chromatiques

const lesson5: Lesson = {
  id: 'kb-3-05',
  title: 'Médiantes chromatiques : le frisson',
  summary: 'Sauter d\'un majeur à un autre, à une tierce : Do → La♭, Do → Mi.',
  minutes: 8,
  xp: 45,
  unlocksCards: ['th-mediant'],
  steps: [
    {
      kind: 'text',
      title: 'Un saut qui fait lever la tête',
      body:
        "Depuis **Do majeur**, saute directement vers un autre accord **majeur** situé à une tierce :\n\n- **La♭ majeur** (tierce majeure sous Do, c'est un ♭VI)\n- **Mi majeur** (tierce majeure au-dessus)\n\nCes accords n'appartiennent pas à la gamme de Do. Mais ils partagent **une note** avec Do : le changement est brutal, pourtant il passe très bien. C'est un **frisson de film**.",
    },
    {
      kind: 'listen',
      instruction: 'Écoute **Do – La♭ – Do**, puis **Do – Mi – Do**. Deux types de frisson.',
      chords: [[60, 64, 67], [56, 60, 63], [60, 64, 67], [60, 64, 67], [64, 68, 71], [60, 64, 67]],
      beat: 1.2,
    },
    {
      kind: 'text',
      title: 'Conduite des voix en douceur',
      body:
        "Même avec un grand saut, les notes de chaque voix peuvent bouger d'un cran. C'est la conduite des voix, vue avec les renversements. Boucle **Do – Mi – La♭ – Do** : chaque note glisse presque par demi-ton.",
    },
    play('**Do majeur** : Do Mi Sol.', [60, 64, 67]),
    play('**Mi majeur** en 2e renversement : Si Mi Sol♯. Le Mi reste en place.', [59, 64, 68]),
    play('**La♭ majeur** en 1er renversement : Do Mi♭ La♭. Le Si monte d\'un demi-ton vers Do.', [60, 63, 68]),
    play('Retour sur **Do** : Do Mi Sol. Mi♭ → Mi, La♭ → Sol.', [60, 64, 67]),
    {
      kind: 'quiz',
      question: 'Pourquoi **Do → La♭ majeur** sonne-t-il bien malgré le grand saut ?',
      choices: ['Ils partagent la note Do', 'Ils sont dans la même gamme', 'Ils ont la même basse'],
      answer: 0,
      explain: 'La♭ majeur (La♭ Do Mi♭) et Do majeur (Do Mi Sol) ont une note commune : le Do. Ce fil rouge adoucit le saut.',
    },
    {
      kind: 'text',
      title: 'Variation créative',
      body:
        "Essaie **Do – Mi – La♭ – Do** avec un rythme lent de pad, puis en notes tenues + pédale de Do à la basse. Tu retrouves le grand frisson des musiques de film et d'une montée de drop.",
    },
  ],
};

// ───────────────────────── Leçon 6 : mini-projet

// Basse en croches : pédale La sur 4 mesures, puis la basse suit les accords.
const projectBass: Groove = {
  id: 'gv3-project-bass',
  title: 'Mini-projet : basse sur 8 mesures',
  bpm: 80,
  bars: 8,
  pass: 0.75,
  notes: barPattern([45, 45, 45, 45, 41, 43, 40, 45], [0, 1.5, 2, 3.5]),
};

const lesson6: Lesson = {
  id: 'kb-3-06',
  title: 'Mini-projet : 8 mesures épiques',
  summary: 'Une progression épique avec pédale de basse, à jouer à deux mains.',
  minutes: 12,
  xp: 60,
  steps: [
    {
      kind: 'text',
      title: 'Le plan',
      body:
        "On assemble tout ce que tu as appris. Tonalité : **La mineur**.\n\n**Partie A (mesures 1 à 4)** : **pédale de La** à la basse, et les accords **Lam – Fa – Do – Sol** au-dessus. Tension qui monte.\n\n**Partie B (mesures 5 à 8)** : la basse suit les accords : **Fa – Sol – Mi – Lam**. Le **Mi majeur** (V) tend le retour au i : c'est la dominante du mineur.\n\nChaque mesure : basse à la main gauche, accord à la main droite, joués ensemble.",
    },
    {
      kind: 'listen',
      instruction: 'Écoute l\'ensemble des 8 mesures.',
      chords: [
        [45, 60, 64, 69], [45, 60, 65, 69], [45, 60, 64, 67], [45, 59, 62, 67],
        [41, 60, 65, 69], [43, 59, 62, 67], [40, 59, 64, 68], [45, 60, 64, 69],
      ],
      beat: 1.6,
    },
    {
      kind: 'text',
      title: 'Partie A : pédale de La',
      body: "La basse ne bouge pas. Les accords glissent d'un cran : **Lam**, **Fa/La**, **Do/La**, **Sol/La**.",
    },
    play('Mesure 1 : **Lam** (basse La, accord Do Mi La).', [45, 60, 64, 69]),
    play('Mesure 2 : **Fa/La** (basse La, accord Do Fa La).', [45, 60, 65, 69]),
    play('Mesure 3 : **Do/La** (basse La, accord Do Mi Sol).', [45, 60, 64, 67]),
    play('Mesure 4 : **Sol/La** (basse La, accord Si Ré Sol). Tension max, avant la partie B.', [45, 59, 62, 67]),
    {
      kind: 'text',
      title: 'Partie B : la basse bouge',
      body: "Maintenant la basse suit les fondamentales : **Fa, Sol, Mi, La**. Le Mi majeur utilise le **Sol♯**, à un demi-ton sous le La : il « tire » vers lui, comme le Si vers le Do. C'est la dominante qui précède le retour au Lam.",
    },
    play('Mesure 5 : **Fa** (basse Fa, accord Do Fa La).', [41, 60, 65, 69]),
    play('Mesure 6 : **Sol** (basse Sol, accord Si Ré Sol).', [43, 59, 62, 67]),
    play('Mesure 7 : **Mi majeur** (basse Mi, accord Si Mi Sol♯). La dominante, tendue.', [40, 59, 64, 68]),
    play('Mesure 8 : **Lam** (basse La, accord Do Mi La). Résolution.', [45, 60, 64, 69]),
    {
      kind: 'groove',
      instruction: 'Joue **la basse** sur les 8 mesures : pédale de La, puis Fa, Sol, Mi, La. Garde le groove.',
      groove: projectBass,
    },
    {
      kind: 'quiz',
      question: 'Dans la partie A, que fait la **basse** ?',
      choices: ['Elle reste sur La : c\'est une pédale', 'Elle suit chaque accord', 'Elle monte par demi-tons'],
      answer: 0,
      explain: 'La basse tenue sur La, pendant que les accords bougent au-dessus, crée la tension continue.',
    },
    {
      kind: 'quiz',
      question: 'Pourquoi la mesure 7 utilise-t-elle **Mi majeur** plutôt que Mi mineur ?',
      choices: ['Pour tendre le retour : le Sol♯ « tire » vers le La', 'Parce que c\'est plus simple à jouer', 'Pour changer de tonalité'],
      answer: 0,
      explain: 'Le Sol♯ est une sensible : un demi-ton sous le La. Il renforce la résolution sur Lam.',
    },
    {
      kind: 'text',
      title: 'À toi de composer',
      body:
        "Défi créatif : enregistre ta boucle de 8 mesures dans Live. Ajoute un ostinato de cordes en croches sur la partie A, des accords tenus sur la B. Remplace un accord par un **sus4** ou un **add9**. Tu viens de composer un morceau épique.",
    },
  ],
};

export const keyboardChapter3: Chapter = {
  id: 'kb-3',
  space: 'clavier',
  title: 'Couleurs, modes et langage épique',
  subtitle: 'Accords de 7e, suspensions, modes, pédales, ostinato et médiantes : le vocabulaire du trailer.',
  lessons: [lesson1, lesson2, lesson3, lesson4, lesson5, lesson6],
};
