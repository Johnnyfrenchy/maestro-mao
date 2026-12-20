// Chapitre 2 du clavier : harmonie, accords et progressions.
// Notes en MIDI (C3 = 60). Théorie relative : degrés et chiffres romains.
import type { Chapter, Groove, GrooveNote, Lesson, Step } from '../types';
import { chordNotes, diatonicTriad } from '../../core/theory';

const C4 = 60;
const D3 = 50;

// Accords de Do majeur (tierces superposées), autour du Do central.
const I = diatonicTriad(C4, 'major', 0);    // 60 64 67
const ii = diatonicTriad(C4, 'major', 1);   // 62 65 69
const iii = diatonicTriad(C4, 'major', 2);  // 64 67 71
const IV = diatonicTriad(C4, 'major', 3);   // 65 69 72
const V = diatonicTriad(C4, 'major', 4);    // 67 71 74
const vi = diatonicTriad(C4, 'major', 5);   // 69 72 76
const vii = diatonicTriad(C4, 'major', 6);  // 71 74 77

const n = (beat: number, note: number, len = 0.5): GrooveNote => ({ beat, note, len });
/** Applique un motif rythmique (positions dans la mesure) à une suite de notes de basse, une par mesure. */
const barPattern = (roots: number[], offsets: number[], len = 0.5): GrooveNote[] =>
  roots.flatMap((r, bar) => offsets.map((o) => n(bar * 4 + o, r, len)));

const play = (instruction: string, notes: number[], opts: { anyOctave?: boolean; showTarget?: boolean } = {}): Step => ({
  kind: 'play',
  instruction,
  notes,
  mode: 'together',
  ...opts,
});

// ───────────────────────── Leçon 1 : intervalles

const lesson1: Lesson = {
  id: 'kb-2-01',
  title: 'Les intervalles utiles',
  summary: 'Tierce majeure, tierce mineure, quinte, octave : les briques de tous les accords.',
  minutes: 6,
  xp: 30,
  unlocksCards: ['th-int-third-maj', 'th-int-third-min', 'th-int-fifth', 'th-int-octave'],
  steps: [
    {
      kind: 'text',
      title: 'La distance entre deux notes',
      body:
        "Un **intervalle**, c'est la distance entre deux notes. On la compte en **demi-tons** : une touche voisine, noire ou blanche, vaut 1 demi-ton.\n\nRappel : **♭** (bémol) baisse une note d'un demi-ton. **Mi♭** est la touche noire juste avant Mi.\n\nQuatre intervalles suffisent pour comprendre presque tous les accords que tu vas jouer.",
    },
    {
      kind: 'listen',
      instruction: 'Écoute, à partir de Do : **tierce majeure**, **tierce mineure**, **quinte**, **octave**.',
      chords: [[60, 64], [60, 63], [60, 67], [60, 72]],
      beat: 1.2,
    },
    {
      kind: 'text',
      title: 'Majeur = clair, mineur = sombre',
      body:
        "- **Tierce majeure** : 4 demi-tons. Claire, ouverte.\n- **Tierce mineure** : 3 demi-tons. Sombre, émue.\n- **Quinte** : 7 demi-tons. Stable, puissante.\n- **Octave** : 12 demi-tons. La même note, plus aiguë.\n\nUn seul demi-ton de différence entre les deux tierces. C'est tout le secret du majeur et du mineur.",
    },
    play('Joue la **tierce majeure** au-dessus de Do : **Do + Mi**.', [60, 64]),
    play('Maintenant la **tierce mineure** : **Do + Mi♭** (la touche noire juste avant Mi).', [60, 63]),
    play('Joue la **quinte** : **Do + Sol**.', [60, 67]),
    play('Et l\'**octave** : **Do + le Do suivant**, 12 demi-tons plus haut.', [60, 72]),
    {
      kind: 'quiz',
      question: 'Combien de demi-tons y a-t-il dans une **quinte** ?',
      choices: ['5', '7', '12'],
      answer: 1,
      explain: 'Do → Sol = 7 demi-tons. 5 serait une quarte (Do → Fa), 12 une octave.',
    },
    {
      kind: 'quiz',
      question: 'Quelle est la différence entre Do–Mi et Do–Mi♭ ?',
      choices: ['Un demi-ton : majeur contre mineur', 'Une octave', 'Aucune, c\'est la même chose'],
      answer: 0,
      explain: 'Do–Mi (4 demi-tons) est majeur. Do–Mi♭ (3 demi-tons) est mineur. Cette seule note change l\'émotion de tout un accord.',
    },
  ],
};

// ───────────────────────── Leçon 2 : les 7 accords de la gamme

const lesson2: Lesson = {
  id: 'kb-2-02',
  title: 'Les 7 accords de la gamme',
  summary: 'Un accord par degré, et les chiffres romains pour les nommer.',
  minutes: 8,
  xp: 40,
  unlocksCards: ['th-chord-major', 'th-chord-minor', 'th-chord-dim', 'th-scale-qualities', 'th-roman-case', 'th-rom-c-all'],
  steps: [
    {
      kind: 'text',
      title: 'Une note sur deux',
      body:
        "Pars de chaque note de la gamme de Do. Empile une tierce, puis une autre : **une note sur deux**. Tu obtiens 7 accords, un par degré.\n\nNote : « m » veut dire mineur (**Rém** = Ré mineur) et « ° » veut dire diminué (on l'explique juste après).\n\nEn Do majeur : **I** Do, **ii** Rém, **iii** Mim, **IV** Fa, **V** Sol, **vi** Lam, **vii°** Si°.",
    },
    {
      kind: 'text',
      title: 'Majuscule, minuscule, rond',
      body:
        "Les chiffres romains disent la couleur de l'accord.\n\n- **Majuscule** (I, IV, V) : accord **majeur**.\n- **Minuscule** (ii, iii, vi) : accord **mineur**.\n- **°** (vii°) : accord **diminué**, tendu et instable.\n\nLe motif à retenir : **MAJ min min MAJ MAJ min dim**.\n\nAvantage énorme : « I – V – vi – IV » marche dans **toutes** les tonalités. On ne parle plus de notes, on parle de rôles.",
    },
    {
      kind: 'listen',
      instruction: 'Écoute les 7 accords de Do majeur, du I au vii°.',
      chords: [I, ii, iii, IV, V, vi, vii],
      beat: 1,
    },
    play('Joue **ii** (Rém) : Ré Fa La.', ii, { anyOctave: true }),
    play('Joue **iii** (Mim) : Mi Sol Si.', iii, { anyOctave: true }),
    play('Joue **vii°** (Si°) : Si Ré Fa. Entends comme il est tendu.', vii, { anyOctave: true }),
    {
      kind: 'quiz',
      question: 'Quel accord est écrit **vi** en Do majeur ?',
      choices: ['Lam (La Do Mi)', 'La majeur', 'Rém'],
      answer: 0,
      explain: 'vi est en minuscule : accord mineur sur le 6e degré. En Do, le 6e degré est La : Lam.',
    },
    {
      kind: 'quiz',
      question: 'Que signifie le **°** dans vii° ?',
      choices: ['Accord majeur', 'Accord diminué', 'Accord joué une octave plus haut'],
      answer: 1,
      explain: 'Le rond marque un accord diminué : deux tierces mineures empilées (0 – 3 – 6).',
    },
  ],
};

// ───────────────────────── Leçon 3 : fonctions

const cadence: Groove = {
  id: 'gv2-cadence',
  title: 'Cadence V – I : tension puis détente',
  bpm: 80,
  bars: 4,
  pass: 0.8,
  notes: [
    n(0, 55, 0.8), n(1, 55, 0.8), n(2, 55, 0.8), n(3, 55, 0.8),
    n(4, 48, 3.5),
    n(8, 55, 0.8), n(9, 55, 0.8), n(10, 55, 0.8), n(11, 55, 0.8),
    n(12, 48, 3.5),
  ],
};

const lesson3: Lesson = {
  id: 'kb-2-03',
  title: 'Tonique, sous-dominante, dominante',
  summary: 'Trois rôles pour comprendre tension et détente.',
  minutes: 8,
  xp: 40,
  unlocksCards: ['th-fn-tonic', 'th-fn-subdom', 'th-fn-dom', 'th-fn-cadence', 'th-fn-cycle'],
  steps: [
    {
      kind: 'text',
      title: 'Trois rôles',
      body:
        "Dans une tonalité, les accords jouent trois rôles.\n\n- **Tonique** (I, vi, iii) : la maison. Repos.\n- **Sous-dominante** (IV, ii) : on quitte la maison. Élan.\n- **Dominante** (V, vii°) : tension forte, on veut rentrer.\n\nLe voyage classique : **tonique → sous-dominante → dominante → tonique**.",
    },
    {
      kind: 'listen',
      instruction: 'Écoute **I – IV – V – I**. Sens la tension monter sur Sol, puis se relâcher sur Do.',
      chords: [I, IV, V, I],
      beat: 1.2,
    },
    {
      kind: 'text',
      title: 'La cadence V – I',
      body:
        "Le **V** crée la tension, le **I** la relâche. Ce mouvement s'appelle une **cadence**. C'est le « point final » d'une phrase.\n\nDans la house de Justice comme dans un trailer de Zack Hemsey, on joue avec ça : on **retarde** le retour au I pour faire monter l'attente. Puis on lâche tout.",
    },
    play('Joue **V** (Sol Si Ré). Reste dessus, laisse la tension s\'installer.', V, { anyOctave: true }),
    play('Maintenant **résous** sur **I** (Do Mi Sol). Entends la détente.', I, { anyOctave: true }),
    {
      kind: 'quiz',
      question: 'Quel accord crée le plus de **tension**, avec l\'envie de revenir sur le I ?',
      choices: ['IV (Fa)', 'V (Sol)', 'vi (Lam)'],
      answer: 1,
      explain: 'La dominante (V) est le moteur de la tension : elle contient le Si, qui « tire » vers le Do.',
    },
    {
      kind: 'groove',
      instruction: 'Rythme de tension-détente : des **Sol** qui martèlent (V), puis un **Do** tenu qui relâche (I). Ce sont des notes graves, une octave sous le Do central : suis les touches indiquées.',
      groove: cadence,
    },
    {
      kind: 'text',
      title: 'À toi de créer',
      body:
        "Joue librement **I – IV – V**, puis ne résous **pas** : reste sur V, respire, ressens l'attente. Puis tombe sur I. Tu viens de composer un drop.",
    },
  ],
};

// ───────────────────────── Leçon 4 : variations autour de I–V–vi–IV

const loopA: Groove = {
  id: 'gv2-vi-iv-i-v',
  title: 'Pulse sur vi – IV – I – V',
  bpm: 90,
  bars: 4,
  pass: 0.75,
  notes: barPattern([45, 41, 48, 43], [0, 1.5, 2, 3.5]),
};

const lesson4: Lesson = {
  id: 'kb-2-04',
  title: 'Mêmes accords, autre histoire',
  summary: 'Changer l\'ordre de I–V–vi–IV pour changer l\'émotion.',
  minutes: 8,
  xp: 45,
  unlocksCards: ['th-prog-1564', 'th-prog-6415'],
  steps: [
    {
      kind: 'text',
      title: 'L\'ordre change tout',
      body:
        "Tu connais **I – V – vi – IV** (Do Sol Lam Fa). Garde les **mêmes quatre accords**, change leur ordre : l'émotion bascule.\n\n- **vi – IV – I – V** : on démarre dans l'ombre (Lam). Plus émotionnel, très indie pop.\n- **I – vi – IV – V** : la boucle des années 50, nostalgique et lumineuse.",
    },
    {
      kind: 'listen',
      instruction: 'Écoute **I – V – vi – IV**, la version de référence.',
      chords: [I, V, vi, IV],
      beat: 1.2,
    },
    {
      kind: 'listen',
      instruction: 'Écoute **vi – IV – I – V**. Même matière, autre histoire, dans l\'esprit d\'un refrain Tame Impala.',
      chords: [vi, IV, I, V],
      beat: 1.2,
    },
    play('Joue **vi** : La Do Mi.', chordNotes(57, 'min'), { anyOctave: true }),
    play('Joue **IV** : Fa La Do.', IV, { anyOctave: true }),
    play('Joue **I** : Do Mi Sol.', I, { anyOctave: true }),
    play('Et ferme la boucle sur **V** : Sol Si Ré. La boucle appelle son retour.', V, { anyOctave: true }),
    {
      kind: 'quiz',
      question: 'Quelle progression démarre par le **mineur**, pour une couleur plus émotive ?',
      choices: ['I – V – vi – IV', 'vi – IV – I – V', 'I – IV – V – I'],
      answer: 1,
      explain: 'vi – IV – I – V commence sur Lam, l\'accord mineur. C\'est ce qui lui donne ce côté mélancolique.',
    },
    {
      kind: 'text',
      title: 'La basse',
      body:
        "La **basse**, c'est la note grave qui porte chaque accord : la **fondamentale** (la note qui donne son nom à l'accord : Do pour Do, La pour Lam). On la joue une octave sous le Do central, avec la main gauche.\n\nIci, une note par accord, répétée sur un rythme syncopé (des notes sur les « et » du temps, comme dans le stab house).",
    },
    {
      kind: 'groove',
      instruction: 'Joue les **basses** de vi – IV – I – V (La, Fa, Do, Sol), avec un petit rythme syncopé.',
      groove: loopA,
    },
    {
      kind: 'text',
      title: 'Variation créative',
      body:
        "Prends **I – vi – IV – V** et joue-la avec un rythme de **stab house** : accords courts, sur les contretemps. Puis rejoue la même chose en tenant chaque accord toute la mesure, comme un pad d'électro orchestrale. Même accords, deux univers.",
    },
  ],
};

// ───────────────────────── Leçon 5 : mineur épique

// Ré mineur : on transpose pour voir que la formule marche partout.
const di = chordNotes(62, 'min');                // Ré Fa La     62 65 69
const dVI = diatonicTriad(D3, 'minor', 5);       // Si♭ Ré Fa    58 62 65
const dIII = diatonicTriad(D3 + 12, 'minor', 2); // Fa La Do     65 69 72
const dVII = diatonicTriad(D3, 'minor', 6);      // Do Mi Sol    60 64 67

const lesson5: Lesson = {
  id: 'kb-2-05',
  title: 'Le mineur épique',
  summary: 'i – VI – III – VII et i – VI – VII : la matière des bandes-annonces.',
  minutes: 9,
  xp: 45,
  unlocksCards: ['th-rom-a-all', 'th-prog-minor-epic', 'th-prog-minor-short'],
  steps: [
    {
      kind: 'text',
      title: 'Les accords de La mineur',
      body:
        "La mineur a sept accords, comme Do majeur. Même notes, autre centre : **i** Lam, **ii°** Si°, **III** Do, **iv** Rém, **v** Mim, **VI** Fa, **VII** Sol.\n\nEn mineur, on écrit les chiffres en majuscule pour les accords majeurs (**III**, **VI**, **VII**) et en minuscule pour les mineurs (**i**, **iv**, **v**).",
    },
    {
      kind: 'listen',
      instruction: 'Écoute **i – VI – III – VII** en La mineur : Lam – Fa – Do – Sol.',
      chords: [chordNotes(57, 'min'), diatonicTriad(57, 'minor', 5), diatonicTriad(57, 'minor', 2), diatonicTriad(57, 'minor', 6)],
      beat: 1.4,
    },
    {
      kind: 'text',
      title: 'Pourquoi ça sonne épique',
      body:
        "Le i pose l'ombre. Le **VI** s'ouvre, grand et lumineux. Le **III** monte plus haut. Le **VII** prépare le retour.\n\nC'est le squelette de beaucoup de musiques de trailer, dans l'esprit de Notos Orchestra ou de Woodkid : un mineur qui avance, jamais écrasant.\n\nVersion courte, plus directe : **i – VI – VII**.",
    },
    {
      kind: 'text',
      title: 'Transposons : Ré mineur',
      body:
        "Les chiffres ne changent pas, seules les notes bougent. Première tonalité avec une noire : **Ré mineur** utilise le **Si♭** (la noire juste à gauche du Si) à la place du Si. Pourquoi ? Parce que la formule du mineur, en partant de Ré, l'impose. En **Ré mineur** : **i** Rém, **VI** Si♭, **III** Fa, **VII** Do. Joue-les avec des positions proches, les renversements viennent plus tard.",
    },
    play('**i** : Ré mineur (Ré Fa La).', di),
    play('**VI** : Si♭ majeur (Si♭ Ré Fa).', dVI),
    play('**III** : Fa majeur (Fa La Do).', dIII),
    play('**VII** : Do majeur (Do Mi Sol).', dVII),
    {
      kind: 'quiz',
      question: 'Dans **i – VI – III – VII** en Ré mineur, quel est l\'accord **VII** ?',
      choices: ['Do majeur', 'Do mineur', 'Mi majeur'],
      answer: 0,
      explain: 'Ré mineur naturel : Ré Mi Fa Sol La Si♭ Do. Le 7e degré est Do, et l\'accord construit dessus est majeur.',
    },
    {
      kind: 'text',
      title: 'Variation créative',
      body:
        "Joue **i – VI – VII**, puis reviens au **i** : c'est une boucle qui monte, puis retombe. Tiens chaque accord 2 temps pour un côté Woodkid, ou frappe-les en croches pour la tension.",
    },
  ],
};

// ───────────────────────── Leçon 6 : emprunts épiques

const bVI = diatonicTriad(56, 'major', 0); // La♭ Do Mi♭ : 56 60 63
const bVII = diatonicTriad(58, 'major', 0); // Si♭ Ré Fa : 58 62 65
const iv = chordNotes(65, 'min');          // Fa La♭ Do : 65 68 72

const lesson6: Lesson = {
  id: 'kb-2-06',
  title: 'Le son « trailer » : ♭VI, ♭VII, iv',
  summary: 'Emprunter des accords au mineur pour épicer le majeur.',
  minutes: 9,
  xp: 50,
  unlocksCards: ['th-borrow-bVI-bVII', 'th-borrow-iv'],
  steps: [
    {
      kind: 'text',
      title: 'Emprunter au mineur',
      body:
        "Reste en **Do majeur**, mais pioche trois accords dans le mineur (Do mineur) :\n\n- **♭VI** : La♭ majeur\n- **♭VII** : Si♭ majeur\n- **iv** : Fa mineur\n\nLe ♭ devant un chiffre romain veut dire « un demi-ton plus bas que dans la gamme majeure ». Résultat : un côté héroïque, cinématographique.",
    },
    {
      kind: 'listen',
      instruction: 'Écoute **I – ♭VI – ♭VII – I** : Do – La♭ – Si♭ – Do. La signature du trailer.',
      chords: [I, bVI, bVII, I],
      beat: 1.4,
    },
    play('Joue **♭VI** : La♭ Do Mi♭.', bVI, { anyOctave: true }),
    play('Joue **♭VII** : Si♭ Ré Fa.', bVII, { anyOctave: true }),
    play('Retombe sur **I** : Do Mi Sol. L\'effet de victoire.', I, { anyOctave: true }),
    {
      kind: 'listen',
      instruction: 'Écoute **IV puis iv** : Fa majeur, puis Fa mineur. Une seule note change.',
      chords: [IV, iv, I],
      beat: 1.4,
    },
    play('Joue **iv** (Fa La♭ Do). Le La devient La♭ : le nuage passe.', iv, { anyOctave: true }),
    {
      kind: 'quiz',
      question: 'Quand **IV** (Fa La Do) devient **iv**, quelle note change ?',
      choices: ['Le Fa monte en Fa♯', 'Le La descend en La♭', 'Le Do monte en Do♯'],
      answer: 1,
      explain: 'Seule la tierce baisse d\'un demi-ton : majeur devient mineur.',
    },
    {
      kind: 'quiz',
      question: 'En **Do majeur**, quel accord est **♭VII** ?',
      choices: ['Si majeur', 'Si♭ majeur', 'Si°'],
      answer: 1,
      explain: 'Le 7e degré de Do est Si. Le ♭ l\'abaisse d\'un demi-ton : Si♭, accord majeur.',
    },
    {
      kind: 'text',
      title: 'Variation créative',
      body:
        "Essaie **I – IV – iv – I** : chaleur, ombre, retour. Puis **I – ♭VII – ♭VI – ♭VII** : un vamp qui tourne comme dans l'électro orchestrale à la Worakls.",
    },
  ],
};

// ───────────────────────── Leçon 7 : renversements

const lesson7: Lesson = {
  id: 'kb-2-07',
  title: 'Renversements et conduite des voix',
  summary: 'Enchaîner les accords en bougeant le moins possible.',
  minutes: 10,
  xp: 55,
  unlocksCards: ['th-inv-first', 'th-inv-second', 'th-voice-leading'],
  steps: [
    {
      kind: 'text',
      title: 'Même accord, autre note en bas',
      body:
        "Un accord peut changer de forme sans changer de nom. On **renverse** : la note la plus grave passe en haut.\n\n- **Position fondamentale** : Do Mi Sol\n- **1er renversement** : Mi Sol Do\n- **2e renversement** : Sol Do Mi\n\nLes trois sont du **Do majeur**. Seule la couleur change un peu.\n\nOn note parfois **Fa/Do** : l'accord de Fa avec **Do** comme note la plus grave. Après la barre, c'est la note de basse.",
    },
    play('Do majeur, **position fondamentale** : Do Mi Sol.', chordNotes(60, 'maj')),
    play('**1er renversement** : Mi Sol Do (le Do passe en haut).', chordNotes(60, 'maj', 1)),
    play('**2e renversement** : Sol Do Mi.', chordNotes(60, 'maj', 2)),
    {
      kind: 'text',
      title: 'Bouger le moins possible',
      body:
        "Jouer **Do – Fa – Sol** en position fondamentale oblige ta main à sauter. Avec les renversements, elle reste quasi immobile.\n\nRègle d'or : **les notes communes restent en place**, les autres bougent d'un cran. Un pianiste pense comme ça. Les cordes d'un orchestre aussi : une ligne douce dans chaque voix.",
    },
    {
      kind: 'listen',
      instruction: 'Écoute **Do – Fa/Do – Sol/Si – Do**, la version qui bouge peu.',
      chords: [[60, 64, 67], [60, 65, 69], [59, 62, 67], [60, 64, 67]],
      beat: 1.2,
    },
    play('**Do** : Do Mi Sol, position fondamentale.', [60, 64, 67]),
    play('**Fa** en 2e renversement (Do Fa La). Le Do ne bouge pas !', [60, 65, 69]),
    play('**Sol** en 1er renversement (Si Ré Sol). Chaque note descend d\'un cran.', [59, 62, 67]),
    play('Retour sur **Do** : Do Mi Sol. Chaque note remonte, le Sol reste.', [60, 64, 67]),
    {
      kind: 'quiz',
      question: 'Pourquoi utiliser des **renversements** pour enchaîner des accords ?',
      choices: ['Pour que la main bouge peu et que les voix glissent', 'Pour jouer plus fort', 'Pour changer de tonalité'],
      answer: 0,
      explain: 'Les renversements gardent les notes communes en place et limitent les sauts : c\'est la conduite des voix.',
    },
    {
      kind: 'text',
      title: 'Défi : I – V – vi – IV, tout en douceur',
      body:
        "Joue **Do** (60 64 67), **Sol/Si** (59 62 67), **Lam/Do** (60 64 69), **Fa/Do** (60 65 69). Tes doigts bougent à peine, et le son devient fluide.",
    },
    play('**I** : Do Mi Sol.', [60, 64, 67]),
    play('**V** en 1er renversement : Si Ré Sol.', [59, 62, 67]),
    play('**vi** : Do Mi La (Lam, 1er renversement).', [60, 64, 69]),
    play('**IV** : Do Fa La (Fa, 2e renversement).', [60, 65, 69]),
  ],
};

// ───────────────────────── Leçon 8 : basse + accords

const bassGroove: Groove = {
  id: 'gv2-bass-1564',
  title: 'Basse de I – V – vi – IV',
  bpm: 90,
  bars: 4,
  pass: 0.75,
  notes: barPattern([48, 43, 45, 41], [0, 1.5, 2, 3.5]),
};

const lesson8: Lesson = {
  id: 'kb-2-08',
  title: 'Main gauche basse, main droite accords',
  summary: 'Deux mains, deux rôles : le socle et la couleur. Puis un tableau de révision.',
  minutes: 12,
  xp: 60,
  unlocksCards: ['th-slash-chord'],
  steps: [
    {
      kind: 'text',
      title: 'Le socle et la couleur',
      body:
        "En musique électro et orchestrale, deux rôles se partagent le clavier.\n\n- **Main gauche** : la **basse**, une seule note grave. Elle donne l'assise.\n- **Main droite** : l'**accord**, qui donne la couleur.\n\nOn écrit parfois « **Do/Mi** » : accord de Do avec Mi à la basse. Après la barre, c'est la note de basse.",
    },
    {
      kind: 'text',
      title: 'I – V – vi – IV à deux mains',
      body:
        "La basse suit les **fondamentales** : Do, Sol, La, Fa, une à deux octaves sous le Do central. La main droite garde les positions douces (les renversements) du dernier cours. Joue les deux mains **ensemble**, d'un seul geste.",
    },
    play('**I** : basse Do grave, accord Do Mi Sol.', [48, 60, 64, 67]),
    play('**V** : basse Sol grave, accord Si Ré Sol.', [43, 59, 62, 67]),
    play('**vi** : basse La grave, accord Do Mi La.', [45, 60, 64, 69]),
    play('**IV** : basse Fa grave, accord Do Fa La.', [41, 60, 65, 69]),
    {
      kind: 'groove',
      instruction: 'Joue **seulement la basse** (main gauche) en rythme : Do, Sol, La, Fa. Ensuite ajoute les accords à la main droite, quand tu es à l\'aise.',
      groove: bassGroove,
    },
    {
      kind: 'text',
      title: 'Tableau de révision',
      body:
        "Quelques questions pour vérifier ce chapitre : intervalles, accords de la gamme, fonctions, épique et emprunts.",
    },
    {
      kind: 'quiz',
      question: 'Combien de demi-tons y a-t-il dans une **tierce mineure** ?',
      choices: ['3', '4', '7'],
      answer: 0,
      explain: 'Tierce mineure : 3 demi-tons. Tierce majeure : 4.',
    },
    {
      kind: 'quiz',
      question: 'Quels sont les accords de la gamme majeure, dans l\'ordre ?',
      choices: [
        'I ii iii IV V vi vii° : MAJ min min MAJ MAJ min dim',
        'I II III IV V VI VII : tous majeurs',
        'i ii iii iv v vi vii : tous mineurs',
      ],
      answer: 0,
      explain: 'Le motif MAJ min min MAJ MAJ min dim vaut pour toutes les gammes majeures.',
    },
    {
      kind: 'quiz',
      question: 'Quelle fonction a l\'accord **V** ?',
      choices: ['Tonique : repos', 'Sous-dominante : élan', 'Dominante : tension'],
      answer: 2,
      explain: 'V est la dominante : elle tire vers le I. La cadence V – I relâche la tension.',
    },
    {
      kind: 'quiz',
      question: 'Quelle progression est la référence de l\'**épique en mineur** ?',
      choices: ['I – V – vi – IV', 'i – VI – III – VII', 'ii – V – I'],
      answer: 1,
      explain: 'i – VI – III – VII : Lam – Fa – Do – Sol en La mineur.',
    },
    {
      kind: 'quiz',
      question: 'En Do majeur, **I – ♭VI – ♭VII – I** donne quels accords ?',
      choices: ['Do – La♭ – Si♭ – Do', 'Do – Lam – Sim – Do', 'Do – Fa – Sol – Do'],
      answer: 0,
      explain: '♭VI = La♭ majeur, ♭VII = Si♭ majeur. C\'est le son « trailer » emprunté au mineur.',
    },
    {
      kind: 'quiz',
      question: 'Qu\'est-ce que « Do/Mi » ?',
      choices: ['Un accord de Do avec Mi à la basse', 'Un accord de Mi avec Do à la basse', 'Do et Mi à tour de rôle'],
      answer: 0,
      explain: 'Avant la barre : l\'accord. Après la barre : la note de basse.',
    },
  ],
};

export const keyboardChapter2: Chapter = {
  id: 'kb-2',
  space: 'clavier',
  title: 'Harmonie : accords et progressions',
  subtitle: 'Les accords de la gamme, leurs rôles, l\'épique mineur, les emprunts et les renversements.',
  lessons: [lesson1, lesson2, lesson3, lesson4, lesson5, lesson6, lesson7, lesson8],
};
