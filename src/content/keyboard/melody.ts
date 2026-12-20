// Chapitre « La mélodie » : degrés stables et instables, motif, question-réponse, contour.
// Notes en MIDI (Do central = 60). Do majeur et La mineur uniquement.
import type { Chapter, Groove, GrooveNote, Lesson, Step } from '../types';

// Do majeur : Do 60, Ré 62, Mi 64, Fa 65, Sol 67, La 69, Si 71, Do aigu 72.
const DO = 60, RE = 62, MI = 64, FA = 65, SOL = 67, LA = 69, SI = 71, DO2 = 72;

const n = (beat: number, note: number, len = 1): GrooveNote => ({ beat, note, len });
/** Mélodie notée sous forme de suite [note, durée] posée à la suite, en temps. */
const line = (start: number, seq: Array<[number, number]>): GrooveNote[] => {
  let t = start;
  return seq.map(([note, len]) => {
    const g = n(t, note, len);
    t += len;
    return g;
  });
};

const seq = (instruction: string, notes: number[], opts: { showTarget?: boolean } = {}): Step => ({
  kind: 'play',
  instruction,
  notes,
  mode: 'sequence',
  anyOctave: true,
  ...opts,
});

const hear = (instruction: string, notes: number[], beat = 0.7): Step => ({
  kind: 'listen',
  instruction,
  chords: notes.map((x) => [x]),
  beat,
});

// ───────────────────────── Leçon 1 : degrés stables et instables

const lesson1: Lesson = {
  id: 'kb-mel-01',
  title: 'Notes stables, notes qui tirent',
  summary: 'Do, Mi, Sol se posent. Ré, Fa, La, Si veulent bouger.',
  minutes: 6,
  xp: 30,
  unlocksCards: ['th-mel-stable', 'th-mel-unstable'],
  steps: [
    {
      kind: 'text',
      title: 'Une mélodie, ça respire',
      body:
        "Une mélodie, c'est une suite de notes jouées **une par une**. Certaines notes donnent une impression de **repos**. D'autres donnent envie d'aller **ailleurs**.\n\nEn Do majeur, les notes de repos sont celles de l'accord de Do : **Do, Mi, Sol**. On les appelle **stables**.\n\nLes autres, **Ré, Fa, La, Si**, sont **instables** : elles tirent vers une note stable voisine.",
    },
    hear('Écoute la gamme de Do, note par note. Repère où tu sens un repos, et où ça tire.', [DO, RE, MI, FA, SOL, LA, SI, DO2]),
    hear('Écoute **Do Ré Mi Ré** : la phrase s\'arrête sur Ré. Tu attends la suite, non ?', [DO, RE, MI, RE], 0.9),
    hear('Maintenant **Do Ré Mi Do** : on retombe sur Do. La phrase est finie.', [DO, RE, MI, DO], 0.9),
    {
      kind: 'text',
      title: 'La règle du jeu',
      body:
        "- Finir sur une note **stable** (surtout Do) : on conclut, point final.\n- Finir sur une note **instable** : on suspend, c'est une virgule ou un point d'interrogation.\n\nLe **Si** est la plus tendue : il est collé au Do et veut y monter. Le même mécanisme que le V vers I du chapitre précédent.",
    },
    seq('Joue les trois notes **stables** : **Do, Mi, Sol**.', [DO, MI, SOL]),
    seq('Joue **Si puis Do** : la tension qui se résout, d\'un demi-ton.', [SI, DO2]),
    {
      kind: 'quiz',
      question: 'Quelle note donne le plus l\'impression que la phrase **n\'est pas finie** ?',
      choices: ['Do', 'Mi', 'Ré'],
      answer: 2,
      explain: 'Ré est instable : elle veut descendre sur Do ou monter sur Mi. Do et Mi sont des notes de repos.',
    },
  ],
};

// ───────────────────────── Leçon 2 : motif et répétition variée

const motifGroove: Groove = {
  id: 'gvm-motif',
  title: 'Un motif, répété, puis varié',
  bpm: 76,
  bars: 4,
  pass: 0.75,
  notes: [
    ...line(0, [[MI, 1], [MI, 1], [FA, 1], [SOL, 1]]),
    ...line(4, [[MI, 1], [MI, 1], [FA, 1], [SOL, 1]]),
    ...line(8, [[DO, 1], [DO, 1], [RE, 1], [MI, 1]]),
    ...line(12, [[RE, 1], [RE, 1], [DO, 2]]),
  ],
};

const lesson2: Lesson = {
  id: 'kb-mel-02',
  title: 'Le motif et sa répétition',
  summary: 'Une idée courte, répétée, puis transformée : le secret des mélodies qu\'on retient.',
  minutes: 8,
  xp: 40,
  unlocksCards: ['th-mel-motif', 'th-mel-variation'],
  steps: [
    {
      kind: 'text',
      title: 'Une idée, pas dix',
      body:
        "Les mélodies qui restent en tête partent d'un **motif** : une petite cellule de 3 à 5 notes avec un rythme reconnaissable.\n\nOn la **répète**, parce que l'oreille adore reconnaître. Mais répéter à l'identique lasse vite. Alors on **varie** : on change la fin, on monte ou on descend le motif d'un cran.",
    },
    hear('Écoute le motif : **Mi Mi Fa Sol**.', [MI, MI, FA, SOL], 0.5),
    hear('Écoute sa **répétition variée** : le même rythme, mais plus bas. **Do Do Ré Mi**.', [DO, DO, RE, MI], 0.5),
    {
      kind: 'text',
      title: 'Les trois outils de variation',
      body:
        "- **Transposer** : même forme, départ sur une autre note (Mi Mi Fa Sol devient Do Do Ré Mi).\n- **Changer la fin** : on garde le début, on conclut autrement.\n- **Changer le rythme** : même notes, durées différentes.\n\nPense à un riff de Tame Impala ou à une ligne de synthé de Worakls : une cellule, qui revient sans cesse, un peu différente.",
    },
    seq('Joue le motif : **Mi, Mi, Fa, Sol**.', [MI, MI, FA, SOL]),
    seq('Joue-le un cran plus bas : **Do, Do, Ré, Mi**.', [DO, DO, RE, MI]),
    {
      kind: 'groove',
      instruction: 'Joue la mélodie en rythme : le motif, **répété**, puis **descendu**, puis une fin posée sur **Do**.',
      groove: motifGroove,
    },
    {
      kind: 'quiz',
      question: 'Qu\'est-ce qu\'une **répétition variée** ?',
      choices: ['Rejouer le motif à l\'identique', 'Rejouer le motif en le transformant un peu', 'Jouer une mélodie totalement nouvelle'],
      answer: 1,
      explain: 'On reconnaît l\'idée (c\'est la répétition) mais elle évolue (c\'est la variation). C\'est ce qui crée à la fois familiarité et surprise.',
    },
  ],
};

// ───────────────────────── Leçon 3 : question-réponse

const qrGroove: Groove = {
  id: 'gvm-qr',
  title: 'Question (2 mesures), réponse (2 mesures)',
  bpm: 72,
  bars: 4,
  pass: 0.75,
  notes: [
    // Question : finit sur Ré, notes instables, ça reste ouvert.
    ...line(0, [[MI, 1], [SOL, 1], [FA, 1], [MI, 1]]),
    ...line(4, [[RE, 1], [MI, 1], [RE, 2]]),
    // Réponse : même début, fin sur Do.
    ...line(8, [[MI, 1], [SOL, 1], [FA, 1], [MI, 1]]),
    ...line(12, [[FA, 1], [RE, 1], [DO, 2]]),
  ],
};

const lesson3: Lesson = {
  id: 'kb-mel-03',
  title: 'Question et réponse',
  summary: '2 mesures qui interrogent, 2 mesures qui répondent.',
  minutes: 8,
  xp: 45,
  unlocksCards: ['th-mel-qr', 'th-mel-qr-end'],
  steps: [
    {
      kind: 'text',
      title: 'Une phrase en deux moitiés',
      body:
        "La phrase de base fait **4 mesures**, coupée en deux.\n\n- **Question** (mesures 1 et 2) : elle se termine sur une note **instable** ou en l'air. On reste en suspens.\n- **Réponse** (mesures 3 et 4) : elle ressemble au début, mais se termine sur une note **stable**, souvent le **Do**. On conclut.\n\nC'est comme une conversation : on dit quelque chose, on te répond.",
    },
    hear('Écoute la **question** : elle finit sur Ré, en l\'air.', [MI, SOL, FA, MI, RE, MI, RE], 0.6),
    hear('Écoute la **réponse** : même début, mais on atterrit sur Do.', [MI, SOL, FA, MI, FA, RE, DO], 0.6),
    {
      kind: 'text',
      title: 'Le truc à retenir',
      body:
        "La réponse **réutilise** le début de la question (motif répété), puis **change la fin** vers un repos. Ça combine ce que tu viens de voir : motif, variation, notes stables.\n\nTrès courant dans l'électro orchestrale : le thème pose la question au violon, le synthé répond.",
    },
    seq('Joue la **question** : Mi, Sol, Fa, Mi, Ré, Mi, Ré.', [MI, SOL, FA, MI, RE, MI, RE]),
    seq('Joue la **réponse** : Mi, Sol, Fa, Mi, Fa, Ré, Do.', [MI, SOL, FA, MI, FA, RE, DO]),
    {
      kind: 'groove',
      instruction: 'Enchaîne la phrase entière en rythme : **2 mesures de question**, puis **2 mesures de réponse**.',
      groove: qrGroove,
    },
    {
      kind: 'quiz',
      question: 'Sur quelle sorte de note se termine une phrase **question** ?',
      choices: ['Une note instable, qui laisse en suspens', 'Toujours le Do', 'N\'importe quelle note, aucune règle'],
      answer: 0,
      explain: 'La question reste ouverte, sur Ré ou Fa par exemple. C\'est la réponse qui retombe sur une note de repos.',
    },
  ],
};

// ───────────────────────── Leçon 4 : contour et sommet

const arcGroove: Groove = {
  id: 'gvm-arc',
  title: 'Une montée, un sommet, une descente',
  bpm: 76,
  bars: 4,
  pass: 0.75,
  notes: [
    ...line(0, [[DO, 1], [RE, 1], [MI, 1], [FA, 1]]),
    ...line(4, [[SOL, 1], [LA, 1], [SI, 1], [DO2, 1]]),
    ...line(8, [[SI, 1], [LA, 1], [SOL, 1], [FA, 1]]),
    ...line(12, [[MI, 1], [RE, 1], [DO, 2]]),
  ],
};

const lesson4: Lesson = {
  id: 'kb-mel-04',
  title: 'Le contour et le sommet',
  summary: 'Monter, atteindre un point culminant, redescendre : la forme d\'une mélodie.',
  minutes: 8,
  xp: 40,
  unlocksCards: ['th-mel-contour', 'th-mel-apex'],
  steps: [
    {
      kind: 'text',
      title: 'Dessiner une mélodie',
      body:
        "Imagine ta mélodie comme une ligne tracée sur une feuille. Cette forme s'appelle le **contour**.\n\n- **Montée** : l'énergie augmente.\n- **Descente** : on relâche.\n- **Plateau** : on répète la même note, comme un battement.\n\nLe point le plus haut est le **sommet**. Dans une bonne mélodie, il n'y en a **qu'un seul** : c'est le moment fort, le « refrain » de la phrase.",
    },
    hear('Écoute une **arche** : on monte du Do au Do aigu, puis on redescend.', [DO, RE, MI, FA, SOL, LA, SI, DO2, SI, LA, SOL, FA, MI, RE, DO], 0.35),
    {
      kind: 'text',
      title: 'Les sauts et les pas',
      body:
        "Une mélodie qui avance **par pas** (notes voisines) est douce et chantante. Un **saut** (Do vers Sol, par exemple) crée un éclat.\n\nAstuce : après un grand saut, on revient souvent **par pas** dans l'autre sens. Comme une respiration. Les thèmes de trailer montent par grands sauts vers le sommet, puis retombent en douceur.",
    },
    seq('Joue la montée vers le sommet : **Do, Mi, Sol, Do aigu**.', [DO, MI, SOL, DO2]),
    seq('Puis redescends par pas : **Si, La, Sol, Fa, Mi, Ré, Do**.', [SI, LA, SOL, FA, MI, RE, DO]),
    {
      kind: 'groove',
      instruction: 'Joue l\'arche en rythme. Le **Do aigu** est ton sommet : mets-y un peu plus de force.',
      groove: arcGroove,
    },
    {
      kind: 'quiz',
      question: 'Combien de **sommets** vaut-il mieux viser dans une phrase de 4 mesures ?',
      choices: ['Un seul, bien placé', 'Un par mesure', 'Aucun, tout reste au même niveau'],
      answer: 0,
      explain: 'Un seul sommet donne un moment fort lisible. Plusieurs sommets se font concurrence et la phrase s\'éparpille.',
    },
  ],
};

// ───────────────────────── Leçon 5 : invente une réponse

const lesson5: Lesson = {
  id: 'kb-mel-05',
  title: 'Invente ta réponse',
  summary: 'On te donne la question, tu composes les 2 mesures de réponse.',
  minutes: 10,
  xp: 50,
  unlocksCards: ['th-mel-recipe'],
  steps: [
    {
      kind: 'text',
      title: 'Ta recette',
      body:
        "Pour inventer une réponse de 2 mesures, tu as déjà tout.\n\n1. **Reprends le début** de la question (motif répété).\n2. **Change la fin** pour aller vers une note **stable**, le **Do** de préférence.\n3. Garde un **seul sommet** et des pas plutôt que des sauts.\n\nPas besoin que ce soit parfait. L'important, c'est d'écouter.",
    },
    hear('Voici la **question** en Do majeur. Elle finit sur Sol, en suspens.', [DO, MI, SOL, MI, RE, FA, RE, SOL], 0.55),
    {
      kind: 'play',
      instruction: 'Rejoue d\'abord la question : **Do, Mi, Sol, Mi, Ré, Fa, Ré, Sol**.',
      notes: [DO, MI, SOL, MI, RE, FA, RE, SOL],
      mode: 'sequence',
      anyOctave: true,
    },
    {
      kind: 'action',
      instruction: 'Compose ta **réponse** de 2 mesures (8 notes environ). Commence par **Do, Mi, Sol, Mi**, puis invente la fin pour atterrir sur **Do**. Essaie plusieurs fins et garde celle que tu préfères.',
      hint: 'Fins possibles : Ré Mi Ré Do, ou Fa Mi Ré Do, ou Sol Fa Mi Do. Tu peux aussi tenir le dernier Do plus longtemps.',
    },
    {
      kind: 'text',
      title: 'En La mineur, même méthode',
      body:
        "Tout marche pareil en **La mineur**, mais avec une couleur plus sombre. Les notes stables sont **La, Do, Mi** (l'accord de Lam). Le **La** est la note de repos, comme le Do en majeur.",
    },
    hear('Écoute une phrase en La mineur : question puis réponse. Elle finit sur La.', [LA, DO2, SI, LA, SOL, MI, SOL, LA], 0.55),
    {
      kind: 'action',
      instruction: 'Invente ta propre question-réponse en **La mineur** (uniquement les touches blanches). Question de 2 mesures qui finit **en l\'air** (Si ou Sol), réponse de 2 mesures qui retombe sur **La**.',
      hint: 'Si tu bloques, copie la phrase écoutée et change juste une note au milieu.',
    },
    {
      kind: 'quiz',
      question: 'Quelles sont les notes stables en **La mineur** ?',
      choices: ['La, Do, Mi', 'Do, Mi, Sol', 'Ré, Fa, La'],
      answer: 0,
      explain: 'Ce sont les notes de l\'accord de Lam : La, Do, Mi. Le La joue le rôle de maison.',
    },
  ],
};

export const keyboardChapterMelody: Chapter = {
  id: 'kb-mel',
  space: 'clavier',
  title: 'La mélodie',
  subtitle: 'Notes stables et instables, motif, question-réponse, contour : invente tes propres phrases.',
  lessons: [lesson1, lesson2, lesson3, lesson4, lesson5],
};
