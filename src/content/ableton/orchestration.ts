// Chapitre « Orchestrer dans Live » : familles, tessitures, voicings, doublures, ostinatos, couche trailer,
// expression, Racks, espace, et un mini-projet en 3 actes. Pensé pour l'épique, le trailer et l'électro orchestrale.
// Les manipulations de Live sont vérifiées dans le manuel Live 12 en français (Racks ch. 24, automation ch. 25,
// enveloppes de clip ch. 26, mixage ch. 18, Hybrid Reverb 28.23, Reverb 28.32, EQ Eight 28.15, Expression Control 32.3.2).
// Hauteurs : dans le texte, on nomme les notes comme Live (Do central = Do3 = MIDI 60).
import type { Chapter, Groove, Lesson } from '../types';

const MANUAL = 'https://www.ableton.com/fr/manual/';
const PRESETS = 'Les noms exacts des presets dépendent des Packs installés : tape « Strings », « Brass », « Staccato » ou « Choir » dans la recherche du navigateur, ou fouille la rubrique **Packs** (section Places). Rien de convaincant ? Prends n\'importe quel son de cordes ou de cuivres : le principe reste le même.';
const OCTAVE = 'Ton Launchkey 37 n\'a que trois octaves : pour les notes très graves, descends d\'une octave avec ses boutons Octave, ou joue-les sur le clavier à l\'écran.';

// Ostinato de cordes 3+3+2 en croches : Ré mineur puis Si♭, accent sur le début de chaque groupe.
const ostinatoBar = (high: number, low: number, bar: number) =>
  [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5].map((b, i) => {
    const head = i === 0 || i === 3 || i === 6;
    return { beat: bar * 4 + b, note: head ? high : low, len: 0.25, velocity: head ? 'hard' as const : 'soft' as const };
  });

const ostinatoGroove: Groove = {
  id: 'gv-or-ostinato',
  title: 'Ostinato 3+3+2 : Ré mineur puis Si♭',
  bpm: 90,
  bars: 2,
  pass: 0.75,
  notes: [...ostinatoBar(62, 57, 0), ...ostinatoBar(58, 53, 1)],
};

// Percussions de trailer aux pads : grosse caisse, toms, et un silence avant l'impact (crash + grosse caisse au début de la boucle).
const trailerGroove: Groove = {
  id: 'gv-or-trailer',
  title: 'Percussions de trailer : frappes, roulement, silence, impact',
  drums: true,
  bpm: 80,
  bars: 2,
  pass: 0.75,
  notes: [
    { beat: 0, note: 36, len: 0.25, velocity: 'hard' },
    { beat: 0, note: 49, len: 0.25, velocity: 'hard' },
    { beat: 1.5, note: 45, len: 0.25, velocity: 'medium' },
    { beat: 2, note: 45, len: 0.25, velocity: 'medium' },
    { beat: 3, note: 36, len: 0.25, velocity: 'hard' },
    { beat: 3.5, note: 47, len: 0.25, velocity: 'medium' },
    { beat: 4, note: 45, len: 0.25, velocity: 'medium' },
    { beat: 4.5, note: 45, len: 0.25, velocity: 'medium' },
    { beat: 5, note: 47, len: 0.25, velocity: 'medium' },
    { beat: 5.5, note: 47, len: 0.25, velocity: 'hard' },
    { beat: 6, note: 36, len: 0.25, velocity: 'hard' },
  ],
};

const l1: Lesson = {
  id: 'ab-or-01', title: 'Les familles de l\'orchestre et leurs rôles', summary: 'Qui fait quoi dans un orchestre épique, et comment ranger tout ça en trois plans.',
  minutes: 12, xp: 45,
  steps: [
    { kind: 'text', title: 'Un orchestre, quatre familles', body: '- **Cordes** : violons, altos, violoncelles, contrebasses. Le tapis, le mouvement, l\'émotion. Elles peuvent tout faire, du murmure à la tempête.\n- **Cuivres** : cors, trompettes, trombones, tuba. La puissance, le héros, la menace.\n- **Bois** : flûte, hautbois, clarinette, basson. La couleur, le détail, la fragilité.\n- **Percussions** : timbales, grosses caisses, cymbales, et en trailer les taikos. Le rythme et l\'impact.' },
    { kind: 'text', title: 'Les invités de l\'épique', body: 'Chez Two Steps from Hell ou Hans Zimmer, deux couches s\'ajoutent souvent :\n\n- les **chœurs**, qui donnent l\'échelle « cathédrale » ;\n- les **synthés** : nappes, basses pulsées, textures. C\'est aussi le pont vers l\'électro orchestrale de Worakls, où cordes et synthés jouent ensemble.\n\nTu n\'as pas besoin de tout. Woodkid fait des merveilles avec des cuivres, des percussions et une voix.' },
    { kind: 'text', title: 'Les rôles, plus que les instruments', body: 'Orchestrer, c\'est distribuer des **rôles** :\n\n- **Mélodie** (le thème) : au **premier plan**.\n- **Harmonie** (les accords tenus) et **rythme** (l\'ostinato) : au **plan moyen**.\n- **Basse** et **tenues** d\'ambiance : souvent à l\'**arrière-plan**, mais elles portent tout.\n\nUn même instrument peut changer de rôle. Les cors jouent le thème dans un passage, puis tiennent des accords dans le suivant.' },
    { kind: 'listen', instruction: 'Écoute l\'orchestre se construire par plans : d\'abord la basse tenue (arrière-plan), puis les accords (plan moyen), puis une note de thème tout en haut (premier plan).', chords: [[38, 50], [38, 50, 57, 65], [38, 50, 57, 65, 74]], beat: 2 },
    { kind: 'play', instruction: 'Joue les trois plans ensemble : **Ré2** et **La2** à gauche (le fond), **Fa3** et **La3** (le soutien), et **Ré4** tout en haut (le thème).', notes: [50, 57, 65, 69, 74], mode: 'together', showTarget: true },
    { kind: 'quiz', question: 'Dans un passage épique, qui joue le plus souvent un ostinato en notes rapides et détachées ?', choices: ['Les cordes', 'Le tuba', 'La flûte seule'], answer: 0, explain: 'Les cordes sont le moteur rythmique de l\'épique : violoncelles et altos en notes courtes, sur le plan moyen.' },
    { kind: 'quiz', question: 'Tu veux un thème qui sonne héroïque, large, « on part au combat ». Quelle famille en premier ?', choices: ['Les bois', 'Les cuivres', 'Les percussions'], answer: 1, explain: 'Les cuivres, et surtout les cors, sont la couleur héroïque par excellence.' },
    { kind: 'action', instruction: 'Ouvre un de tes morceaux (ou un titre Suno que tu aimes) et écoute 30 secondes. Note sur papier : qui joue le **thème**, qui fait le **mouvement**, qui tient le **fond** ? Une ligne par plan suffit.', hint: 'Pas besoin de nommer l\'instrument exact. « Un truc grave et tenu » est une très bonne réponse pour commencer.' },
  ],
  unlocksCards: ['orch-families', 'orch-planes', 'orch-tutti-divisi'],
};

const l2: Lesson = {
  id: 'ab-or-02', title: 'Tessitures : où sonne chaque instrument', summary: 'Trouver au clavier la zone de chaque instrument, et éviter de tout entasser autour du Do central.',
  minutes: 15, xp: 55,
  steps: [
    { kind: 'text', title: 'Une note de repère', body: 'Dans Live, le **Do central** s\'appelle **Do3** (MIDI 60). Le clavier de Maestro l\'écrit Do4 : c\'est la même touche, seule la façon de compter les octaves change. Dans ce chapitre, on parle **comme Live**.\n\nLa **tessiture**, c\'est la zone où un instrument peut jouer. Et dans cette zone, il y a toujours un endroit où il sonne le mieux.' },
    { kind: 'text', title: 'Les cordes', body: '- **Violons** : du **Sol2** (juste sous le Do central) jusqu\'à très haut. Zone chantante : l\'octave au-dessus du Do central.\n- **Altos** : du **Do2**, une octave sous le Do central. Chauds et un peu voilés.\n- **Violoncelles** : du **Do1**, deux octaves sous le Do central. Ils chantent superbement autour du Do2 et au-dessus.\n- **Contrebasses** : jusqu\'au **Mi0**. Elles sonnent une octave plus bas que ce qui est écrit. C\'est le sol de la maison.' },
    { kind: 'play', instruction: 'Trouve la note la plus grave du **violon** : **Sol2**, le Sol juste sous le Do central.', notes: [55], mode: 'sequence', showTarget: true },
    { kind: 'play', instruction: 'Maintenant la plus grave du **violoncelle** : **Do1**, deux octaves sous le Do central. ' + OCTAVE, notes: [36], mode: 'sequence', showTarget: true },
    { kind: 'text', title: 'Les cuivres', body: '- **Cors** : héroïques autour du Do central et un peu au-dessus (environ **La2 à La3**). Plus bas, ils deviennent sombres.\n- **Trompettes** : du **Fa♯2** environ jusqu\'au **Do5**. Éclatantes dans l\'octave au-dessus du Do central.\n- **Trombones** : du **Mi1** environ jusqu\'au **Ré4**. Puissants dans le médium grave.\n- **Tuba** : du **Ré0** environ jusqu\'au **Fa3**. Le fondement des cuivres.' },
    { kind: 'play', instruction: 'Joue un appel de **cors** dans leur zone héroïque : **La2, Ré3, Fa3, La3**.', notes: [57, 62, 65, 69], mode: 'sequence', showTarget: true },
    { kind: 'text', title: 'Les bois', body: '- **Flûte** : du **Do3** (le Do central) jusqu\'au **Do6**. Elle brille dans l\'aigu, son grave est doux et se fait couvrir.\n- **Hautbois** : du **Si♭2** environ jusqu\'au **Fa5**. Nasal, expressif, perce à travers l\'orchestre.\n- **Clarinette** : du **Ré2** jusqu\'au **Si♭5** environ. Son grave sombre et velouté, très « film ».\n- **Basson** : du **Si♭0** jusqu\'au **Do4** environ. La basse des bois, parfois comique en staccato.' },
    { kind: 'play', instruction: 'Joue un petit trait de **flûte** dans sa zone brillante : **Sol4, La4, Do5**.', notes: [79, 81, 84], mode: 'sequence', showTarget: true },
    { kind: 'text', title: 'L\'erreur classique', body: 'Le débutant joue **tout autour du Do central** : les cordes, les cuivres et le piano dans les deux mêmes octaves. Résultat : une bouillie, et aucune profondeur.\n\nUn vrai orchestre s\'étale sur **six ou sept octaves**. Les contrebasses en bas, la flûte et les violons tout en haut, et de l\'**air** entre les deux.' },
    { kind: 'quiz', question: 'Tu écris une ligne de violon qui descend jusqu\'au **Mi2**. Que se passe-t-il ?', choices: ['Rien, c\'est parfait', 'C\'est sous le Sol2 : un violon ne peut pas la jouer, il faut la confier aux altos', 'Ça sonne juste plus fort'], answer: 1, explain: 'Le violon s\'arrête au Sol2. Dans Live, la note sonnera quand même avec un sample, mais elle sonnera faux, ou pas du tout. Donne-la aux altos.' },
  ],
  unlocksCards: ['orch-range-violin', 'orch-range-cello', 'orch-range-bass', 'orch-range-horn', 'orch-range-flute'],
};

const l3: Lesson = {
  id: 'ab-or-03', requires: ['kb-2-01'], title: 'Voicer pour les cordes', summary: 'Position ouverte, basse doublée à l\'octave, large en bas et serré en haut.',
  minutes: 15, xp: 55,
  steps: [
    { kind: 'text', title: 'Le voicing, c\'est la disposition', body: 'Un accord de Ré mineur, c\'est Ré, Fa, La. Mais **où** tu places ces notes change tout. C\'est le **voicing**.\n\nAu piano, on joue souvent les trois notes serrées sous la main. À l\'orchestre, on les **étale** sur plusieurs octaves et entre les pupitres : contrebasses, violoncelles, altos, violons 2, violons 1.' },
    { kind: 'text', title: 'La série harmonique', body: 'Quand une corde grave vibre, elle fait aussi sonner, en plus faible, des notes au-dessus : l\'**octave**, puis la **quinte**, puis encore l\'octave, puis la **tierce**… Les écarts sont **grands en bas** et **petits en haut**.\n\nLa nature nous donne la règle : **large dans le grave, serré dans l\'aigu**. Des tierces dans le grave, c\'est de la boue.' },
    { kind: 'listen', instruction: 'Écoute d\'abord un Ré mineur **tassé dans le grave** : Ré, Fa, La, Ré, Fa, tous serrés en bas.', chords: [[38, 41, 45, 50, 53]], beat: 3 },
    { kind: 'listen', instruction: 'Maintenant le même accord en **position ouverte** : Ré1 et Ré2 (basse doublée), La2, puis Ré3, Fa3, La3, Ré4 en haut. Même accord, autre monde.', chords: [[38, 50, 57, 62, 65, 69, 74]], beat: 3 },
    { kind: 'text', title: 'Qui joue quoi', body: 'Dans le voicing ouvert que tu viens d\'entendre :\n\n- **Contrebasses** : Ré1. **Violoncelles** : Ré2. La basse est **doublée à l\'octave** : profonde et nette.\n- **Altos** : La2 (la quinte, solide).\n- **Violons 2** : Ré3 et Fa3. **Violons 1** : La3 et Ré4.\n\nLa **tierce** (Fa) n\'apparaît qu\'au médium. C\'est elle qui dit « mineur », pas besoin de la mettre en bas.' },
    { kind: 'play', instruction: 'Joue un Ré mineur ouvert à deux mains : **Ré2 + La2** à gauche (une quinte), **Fa3, La3, Ré4** à droite.', notes: [50, 57, 65, 69, 74], mode: 'together', showTarget: true },
    { kind: 'play', instruction: 'Et une version rêveuse, avec la **9e** (Mi) tout en haut : **Ré2 + La2** à gauche, **Fa3, La3, Mi4** à droite. C\'est un Ré mineur add9.', notes: [50, 57, 65, 69, 76], mode: 'together', showTarget: true },
    { kind: 'action', instruction: 'Dans Live, crée une piste MIDI (`Ctrl+Shift+T`) avec un son de cordes d\'ensemble. Dessine un clip de 4 mesures avec ton Ré mineur add9 ouvert, en ajoutant le **Ré1** des contrebasses sous la main gauche. Écoute, puis compare avec un clip où les mêmes notes sont serrées autour du Do central.', shortcut: 'Ctrl+Shift+T', hint: PRESETS },
    { kind: 'quiz', question: 'Où places-tu la tierce d\'un accord pour un tutti de cordes clair ?', choices: ['Le plus grave possible, aux contrebasses', 'Dans le médium ou l\'aigu, au-dessus des octaves et quintes', 'Nulle part, la tierce est interdite'], answer: 1, explain: 'En bas : octaves et quintes. La tierce au milieu ou en haut, là où l\'oreille la distingue sans boue.' },
  ],
  unlocksCards: ['orch-open-voicing', 'orch-bass-octave'],
};

const l4: Lesson = {
  id: 'ab-or-04', title: 'Doublures : renforcer sans alourdir', summary: 'Doubler un thème à l\'octave ou à l\'unisson, et tenir des cuivres en quintes et octaves.',
  minutes: 13, xp: 50,
  steps: [
    { kind: 'text', title: 'Doubler, c\'est confier la même ligne à deux instruments', body: 'Une **doublure**, c\'est faire jouer la même mélodie par deux instruments (ou plus). Deux façons :\n\n- **à l\'unisson** : exactement les mêmes notes. Les deux timbres se mélangent en une nouvelle couleur.\n- **à l\'octave** : la même ligne, une octave plus haut ou plus bas. Le thème devient plus large, plus « grand écran ».' },
    { kind: 'text', title: 'Le thème héroïque à la Zimmer', body: 'La recette la plus célèbre de l\'épique : le thème aux **cors**, doublé par les **violoncelles** (à l\'unisson ou une octave en dessous). Le cor apporte l\'éclat, le violoncelle la chaleur et le mordant de l\'archet.\n\nPour le climax, ajoute les **trombones** à l\'octave grave, et les **violons** à l\'octave aiguë. Le thème traverse alors tout l\'orchestre.' },
    { kind: 'listen', instruction: 'Un petit thème héroïque en Ré mineur, joué par **un seul instrument**.', chords: [[62], [69], [67], [65], [64], [65], [62]], beat: 0.8 },
    { kind: 'listen', instruction: 'Le même thème **doublé à l\'octave inférieure**, comme des cors avec les violoncelles en dessous. Plus large, plus solide.', chords: [[50, 62], [57, 69], [55, 67], [53, 65], [52, 64], [53, 65], [50, 62]], beat: 0.8 },
    { kind: 'play', instruction: 'Joue le début du thème doublé, notes par paires : **Ré2 + Ré3**, puis **La2 + La3**, puis **Sol2 + Sol3**. Une main par octave.', notes: [50, 62, 57, 69, 55, 67], mode: 'sequence', showTarget: true },
    { kind: 'text', title: 'Les cuivres tenus : quintes et octaves', body: 'Pour un accord de cuivres **énorme** dans le grave (le fameux mur de cuivres), on évite les tierces en bas. On empile **octaves et quintes** : Ré, La, Ré, La, Ré. C\'est neutre, ni majeur ni mineur, et c\'est ce qui le rend si puissant.\n\nLa couleur (la tierce) viendra des cordes ou des cors plus haut.' },
    { kind: 'listen', instruction: 'Compare : un accord de cuivres graves **avec la tierce en bas** (Ré, Fa, La serrés), puis **en quintes et octaves** (Ré1, La1, Ré2, La2, Ré3).', chords: [[38, 41, 45, 50], [38, 45, 50, 57, 62]], beat: 2.5 },
    { kind: 'action', instruction: 'Dans Live, duplique ta piste de cordes (`Ctrl+D` sur l\'en-tête de piste) et charge un son de **cuivres** sur la copie. Écris un thème de 4 notes sur les cuivres, puis copie-le dans la piste de cordes une octave plus bas (`Shift+Bas` transpose d\'une octave).', shortcut: 'Shift+Bas', hint: PRESETS },
    { kind: 'quiz', question: 'Pourquoi les cuivres tenus du grave jouent-ils souvent en quintes et octaves, sans tierce ?', choices: ['Parce que la tierce est trop aiguë', 'Pour un son massif et clair : une tierce dans le grave rend l\'accord boueux', 'Parce qu\'un trombone ne sait pas jouer de tierce'], answer: 1, explain: 'Dans le grave, les petits intervalles se brouillent. Quintes et octaves restent nettes, même très fort.' },
  ],
  unlocksCards: ['orch-heroic-doubling'],
};

const l5: Lesson = {
  id: 'ab-or-05', title: 'Ostinatos de cordes et pédale grave', summary: 'Le moteur de l\'épique : un motif court, répété, avec une pédale en dessous.',
  minutes: 16, xp: 60,
  steps: [
    { kind: 'text', title: 'Le moteur', body: 'Écoute n\'importe quel trailer : sous le thème, les cordes **tricotent** un petit motif en notes courtes qui ne s\'arrête jamais. C\'est l\'**ostinato** (« obstiné » en italien).\n\nIl se joue en **spiccato** (l\'archet rebondit, très court) ou en **staccato** (court et détaché), en croches ou en doubles croches. Altos et violoncelles adorent ça.' },
    { kind: 'text', title: 'Le secret : 3+3+2', body: 'Prends 8 notes rapides et groupe-les en **3 + 3 + 2** : accent sur la 1re, la 4e et la 7e. Le motif boite juste ce qu\'il faut, il **pousse en avant**.\n\nC\'est la pulsation de *Time* de Zimmer, de nombreux titres de Two Steps from Hell, et de beaucoup d\'électro orchestrale. Ça marche en croches comme en doubles croches.' },
    { kind: 'listen', instruction: 'Écoute un ostinato 3+3+2 : la note haute (Ré3) marque le début de chaque groupe, la note basse (La2) remplit.', chords: [[62], [57], [57], [62], [57], [57], [62], [57], [62], [57], [57], [62], [57], [57], [62], [57]], beat: 0.25 },
    { kind: 'play', instruction: 'Joue le motif une fois : **Ré La La, Ré La La, Ré La**.', notes: [62, 57, 57, 62, 57, 57, 62, 57], mode: 'sequence', showTarget: true },
    { kind: 'groove', instruction: 'Tiens l\'ostinato en rythme : une mesure en Ré mineur (Ré, La), une mesure sur Si♭ (Si♭, Fa). Appuie plus fort sur les débuts de groupe.', groove: ostinatoGroove },
    { kind: 'text', title: 'La pédale grave', body: 'Sous l\'ostinato, une **pédale** : une note grave tenue longtemps (souvent la tonique, Ré), aux contrebasses et violoncelles, pendant que les accords changent au-dessus. Ça crée une tension qui monte, sans rien ajouter.\n\nAstuce de trailer : laisse l\'ostinato suivre les accords, mais garde la pédale sur Ré pendant 8 mesures.' },
    { kind: 'liveCheck', check: { type: 'clipNotes', pitches: [62, 57], anyOctave: true }, instruction: 'Dans Live, crée une piste MIDI avec des cordes courtes (spiccato ou staccato). En écran Session, crée un clip d\'une mesure et dessine l\'ostinato 3+3+2 en croches : Ré La La Ré La La Ré La.', hint: PRESETS },
    { kind: 'action', instruction: 'Duplique la piste (`Ctrl+D` sur son en-tête) : sur la copie, charge des contrebasses ou des violoncelles tenus et remplace l\'ostinato par **une seule note longue de Ré1**, sur toute la durée du clip. Voilà ta pédale.', shortcut: 'Ctrl+D' },
    { kind: 'action', instruction: 'Varie l\'ostinato : duplique le clip (`Ctrl+D`) et, dans la copie, transpose-le sur Si♭ (Si♭ Fa Fa…), puis fais une troisième version en doubles croches (sélectionne les notes, divise leur durée par deux et recopie-les). Lance-les l\'une après l\'autre.', shortcut: 'Ctrl+D', hint: 'Le Mode Gamme sur Ré mineur t\'évite les fausses notes en transposant.' },
    { kind: 'quiz', question: 'Dans un motif 3+3+2 de 8 notes, où tombent les accents ?', choices: ['Sur les notes 1, 4 et 7', 'Sur toutes les notes paires', 'Sur la dernière note seulement'], answer: 0, explain: 'Groupes de 3, 3 et 2 : chaque groupe commence par un accent, donc notes 1, 4 et 7.' },
  ],
  unlocksCards: ['orch-ostinato', 'orch-spiccato'],
};

const l6: Lesson = {
  id: 'ab-or-06', title: 'La couche trailer : percussions, braams, montées', summary: 'Taikos, impacts, cuivres graves et montées. Et le pouvoir du silence avant l\'impact.',
  minutes: 15, xp: 55,
  steps: [
    { kind: 'text', title: 'Ce qui fait « trailer »', body: 'Ce qui distingue un trailer d\'une musique de film classique, c\'est une couche **hybride** par-dessus l\'orchestre :\n\n- des **percussions** énormes : taikos, grosses caisses, toms graves ;\n- des **impacts** : un coup unique, grave et long, qui marque un changement de plan ;\n- des **braams** : des cuivres graves écrasants ;\n- des **montées** (risers) : un son qui grimpe vers le moment fort.' },
    { kind: 'text', title: 'Les percussions', body: 'Les percussions épiques jouent **peu de notes, mais au bon endroit**. Des frappes graves sur les temps forts, quelques toms qui roulent pour relancer, et beaucoup d\'espace entre les coups.\n\nZack Hemsey ou *The Dark Knight* : souvent un seul motif de toms, répété, qui grossit à chaque passage.' },
    { kind: 'groove', instruction: 'Aux pads (ou aux touches) : grosse caisse et crash ensemble pour l\'impact, toms qui roulent, puis **un silence de presque deux temps** avant que l\'impact revienne. Ne joue rien pendant le silence !', groove: trailerGroove },
    { kind: 'text', title: 'Le braam', body: 'Le **braam** est né des trailers après *Inception* : un accord de cuivres graves (trombones, tubas, cors bouchés), souvent doublé d\'un synthé, en **quintes et octaves**. On y glisse parfois une dissonance pour le rendre menaçant.\n\nC\'est un **événement**, pas une texture : on le place une ou deux fois, sur les moments clés.' },
    { kind: 'listen', instruction: 'Un braam neutre en quintes et octaves (Ré1, La1, Ré2, La2), puis la version menaçante avec un **Si♭** qui frotte contre le La.', chords: [[38, 45, 50, 57], [38, 45, 46, 50, 57]], beat: 2.5 },
    { kind: 'text', title: 'La montée et le silence', body: 'Une **montée** (riser) prépare l\'impact : un roulement de caisse claire qui accélère, un son de cymbale inversé, des cordes qui glissent vers l\'aigu, un bruit blanc qui s\'ouvre.\n\nPuis le truc le plus puissant de tous : **couper tout** juste avant l\'impact. Un demi-temps ou un temps de vide. Le cerveau retient son souffle, et l\'impact frappe deux fois plus fort.' },
    { kind: 'action', instruction: 'Dans Live, crée une piste avec un kit de percussions épiques : cherche « Taiko », « Epic », « Cinematic » ou « Percussion » dans le navigateur, catégorie **Batteries** (Drums). Programme un motif de 2 mesures inspiré du groove ci-dessus.', hint: 'Pas de kit épique ? Prends n\'importe quel Rack de batterie et garde seulement la grosse caisse et les toms, accordés plus grave.' },
    { kind: 'action', instruction: 'Fabrique une montée : prends un sample de cymbale ou de crash dans une piste audio, sélectionne le clip et appuie sur `R` pour l\'**inverser**. Place-le pour qu\'il finisse pile sur l\'impact.', shortcut: 'R' },
    { kind: 'action', instruction: 'Avant ton impact principal, **efface tout** sur un temps (toutes les pistes). Écoute la différence avec et sans ce silence.', shortcut: 'Suppr', hint: 'En écran Arrangement, sélectionne la zone sur toutes les pistes et `Suppr` : seul ce morceau de temps est vidé.' },
    { kind: 'quiz', question: 'Comment rendre un impact encore plus fort, sans le monter en volume ?', choices: ['Ajouter trois couches de percussions', 'Faire un court silence juste avant', 'Mettre plus de réverb sur tout'], answer: 1, explain: 'Le contraste fait la puissance. Le vide juste avant rend l\'impact énorme.' },
  ],
  unlocksCards: ['orch-braam'],
};

const l7: Lesson = {
  id: 'ab-or-07', title: 'Dynamique et expression : faire respirer l\'orchestre', summary: 'Vélocité pour les notes courtes, molette (CC1) et expression (CC11) pour les sons tenus, courbes d\'automation.',
  minutes: 16, xp: 60,
  steps: [
    { kind: 'text', title: 'Pourquoi tes cordes sonnent « robot »', body: 'Avec un son de piano, la **dynamique** (velocity) suffit : tu frappes fort, ça sonne fort. Mais un violon ou un cor **tient** la note, et un vrai musicien la fait **vivre** pendant qu\'elle sonne : il enfle, il s\'éteint.\n\nUne seule valeur au début de la note ne peut pas faire ça. Il faut un contrôle **continu**.' },
    { kind: 'text', title: 'Vélocité, CC1 et CC11', body: '- **Vélocité** : la force de l\'attaque. Parfaite pour les **notes courtes** (spiccato, staccato, percussions).\n- **CC1**, la **molette de modulation** : dans la plupart des banques orchestrales, c\'est la **dynamique** des sons tenus. Elle passe d\'une couche douce à une couche forte : le **timbre** change, pas seulement le volume.\n- **CC11**, l\'**expression** : un simple volume, pour affiner les crescendos.\n\nRègle de base : notes courtes à la vélocité, notes longues à la molette.' },
    { kind: 'midi', instruction: 'Sur ton Launchkey, monte doucement la **molette de modulation** de tout en bas jusqu\'en haut. C\'est le geste d\'un crescendo de cordes.', expect: { type: 'cc', minTravel: 80 }, hint: 'La molette de modulation est à gauche du clavier, à côté de celle de pitch bend. Si rien ne bouge, essaie un potard : ça marche aussi pour l\'exercice.' },
    { kind: 'text', title: 'Et dans Live ?', body: 'Les banques orchestrales de tiers répondent en général à CC1 et CC11 directement. Avec les sons des Packs de Live, ce n\'est pas garanti : ce sont souvent des **Racks** avec des macro-commandes.\n\nLa solution : l\'effet MIDI **Expression Control** (Max for Live, inclus dans Suite). Il lit ta molette (**Modwheel**) et, avec son bouton **Map**, la relie au paramètre de ton choix : une macro du Rack, un volume, un filtre.' },
    { kind: 'liveCheck', check: { type: 'device', name: 'Expression Control' }, instruction: 'Sur ta piste de cordes tenues, glisse **Expression Control** avant l\'instrument. Choisis **Modwheel** comme source dans le premier onglet, clique sur **Map**, puis clique sur le paramètre à piloter (une macro du Rack, ou le volume de l\'instrument).', hint: 'Cherche « Expression Control » dans le navigateur (catégorie Effets MIDI ou Max for Live). Règle ensuite la plage de sortie (Output Range) pour que la molette en bas ne coupe pas complètement le son.' },
    { kind: 'action', instruction: 'Arme la piste (`C`), lance l\'enregistrement et joue un accord tenu de 4 mesures en montant la molette pendant qu\'il sonne. Ouvre le clip : dans l\'onglet **Enveloppes** de la fenêtre Clip, choisis **MIDI Ctrl** dans le sélecteur de périphérique, puis le contrôleur de modulation. Ta courbe est là, et tu peux la redessiner.', shortcut: 'C', hint: 'Tu peux aussi dessiner la courbe directement, sans jouer : mode Dessin (`B`), puis trace à la souris.' },
    { kind: 'action', instruction: 'Autre méthode, en écran Arrangement : active le **mode d\'automation** (`A`), choisis dans les sélecteurs le paramètre à automatiser (le volume de la piste, ou une macro), sélectionne 4 mesures, clic droit dans la sélection et insère une **rampe** montante. C\'est ton crescendo.', shortcut: 'A', hint: 'Pour arrondir un segment, maintiens `Alt` et tire la ligne : la courbe devient progressive, plus naturelle qu\'une ligne droite.' },
    { kind: 'quiz', question: 'Tu veux qu\'une note de cor tenue enfle puis s\'éteigne. Que touches-tu ?', choices: ['Sa vélocité', 'La molette de modulation (CC1) ou une courbe d\'automation pendant la note', 'Le tempo'], answer: 1, explain: 'La vélocité ne règle que le début de la note. Pour la faire évoluer pendant qu\'elle sonne, il faut un contrôle continu.' },
    { kind: 'link', title: 'Manuel : automation et enveloppes', url: MANUAL + 'automation-and-editing-envelopes/', note: 'Chapitre 25 « Automation et enveloppes d\'édition » : 25.5 « Dessin et édition de l\'automation » et 25.5.5 « Insertion de formes d\'automation » (les rampes). Dans ton PDF, vois aussi 26.4 « Enveloppes de clip pour contrôleur MIDI » et 32.3.2 « Expression Control ».' },
  ],
  unlocksCards: ['orch-cc1-cc11'],
};

const l8: Lesson = {
  id: 'ab-or-08', title: 'Superposer dans Live : le Rack d\'instruments', summary: 'Cordes et nappe de synthé dans un seul instrument, basse et aigus séparés par zones de notes, macros au Launchkey.',
  minutes: 17, xp: 65,
  steps: [
    { kind: 'text', title: 'Plusieurs instruments sous une seule main', body: 'Le son de Worakls, c\'est souvent des **cordes** et un **pad de synthé** qui jouent exactement les mêmes notes. Tu pourrais faire deux pistes. Plus malin : un **Rack d\'instruments** (Instrument Rack).\n\nUn Rack contient plusieurs **chaînes** (chains) qui fonctionnent **en parallèle** : chacune reçoit les mêmes notes, et leurs sons sont mixés ensemble. Une seule piste, un seul clip, plusieurs instruments.' },
    { kind: 'action', instruction: 'Crée une piste MIDI (`Ctrl+Shift+T`) et charge un son de cordes. Clique sur la barre de titre de l\'instrument dans la **fenêtre Périphériques** (Device View) et fais `Ctrl+G` (Grouper) : il est maintenant à l\'intérieur d\'un Rack.', shortcut: 'Ctrl+G', hint: PRESETS + ' Autre méthode : glisse le Rack d\'instruments vide de la catégorie Instruments du navigateur, puis dépose tes sons dedans.' },
    { kind: 'liveCheck', check: { type: 'device', name: 'Rack' }, instruction: 'Affiche la **liste des chaînes** du Rack (sélecteurs à gauche du Rack). Glisse un **pad** depuis le navigateur dans la zone de dépôt sous la liste : une deuxième chaîne apparaît. Joue un accord, cordes et synthé sonnent ensemble.', hint: 'Pour le pad, cherche « Pad » dans la rubrique Sons du navigateur. Choisis-en un doux et lent, qui ne masque pas les cordes.' },
    { kind: 'action', instruction: 'Équilibre les deux chaînes avec leurs curseurs de volume dans la liste des chaînes : les cordes devant, le pad légèrement en dessous. Renomme chaque chaîne (`Ctrl+R`) : « Cordes », « Nappe ».', shortcut: 'Ctrl+R' },
    { kind: 'text', title: 'Les zones de notes', body: 'Chaque chaîne a une **zone de notes** (Key Zone) : la plage de touches à laquelle elle répond. Par défaut, toutes les chaînes répondent à tout le clavier.\n\nEn réglant les zones, tu peux **partager le clavier** : une chaîne de violoncelles et contrebasses pour la main gauche, une chaîne de violons pour la main droite. Un orchestre complet joué à deux mains.' },
    { kind: 'action', instruction: 'Ajoute une troisième chaîne avec un son de **basses** (violoncelles, contrebasses ou basse de synthé). Clique sur le bouton **Key** au-dessus de la liste des chaînes : l\'éditeur de zones de notes apparaît. Tire les bords des zones : la chaîne Basses jusqu\'au **Si2**, la chaîne Cordes à partir du **Do3**. La Nappe garde tout le clavier.', hint: 'On redimensionne une zone en tirant sur ses bords gauche ou droit, et on la déplace en tirant depuis son milieu.' },
    { kind: 'play', instruction: 'Teste ton clavier partagé : **Ré2** à gauche (les basses), et **Fa3, La3, Mi4** à droite (les cordes et la nappe). Un Ré mineur add9 orchestral, à deux mains.', notes: [50, 65, 69, 76], mode: 'together', showTarget: true },
    { kind: 'action', instruction: 'Les macro-commandes : clique sur le bouton **Map** du Rack, clique sur le curseur de volume de la chaîne Nappe, puis sur le bouton Map sous la **Macro 1**. Quitte le mode Map et renomme la macro « Nappe ». Tu doses maintenant le synthé d\'un seul bouton.', hint: 'Dans le navigateur d\'affectations, les curseurs Min et Max limitent la plage : par exemple, de -inf à -6 dB.' },
    { kind: 'midi', instruction: 'Tourne le **premier potard** du Launchkey : avec la surface de contrôle Launchkey active dans Live, les potards pilotent en général les macros du Rack sélectionné. Fais monter et descendre la nappe.', expect: { type: 'cc', minTravel: 40 }, hint: 'Si le potard ne pilote pas la macro, utilise le mode d\'affectation MIDI (`Ctrl+M`) : clique sur la macro, tourne le potard, puis `Ctrl+M` à nouveau.' },
    { kind: 'link', title: 'Manuel : les Racks', url: MANUAL + 'instrument-drum-and-effect-racks/', note: 'Chapitre 24 « Racks d\'instruments, de batterie et d\'effets » : 24.2 « Création de Racks », 24.4 « liste des chaînes », 24.5.2 « Zones de notes » et 24.7 « Emploi des macro-commandes » (24.7.1 « Mode d\'affectation »).' },
  ],
  unlocksCards: [],
};

const l9: Lesson = {
  id: 'ab-or-09', title: 'Espace et profondeur', summary: 'Une salle commune sur une piste de retour, des départs dosés par plan, et de l\'EQ pour éclaircir.',
  minutes: 15, xp: 55,
  steps: [
    { kind: 'text', title: 'Un orchestre joue dans une salle', body: 'Un vrai orchestre est assis **dans une même salle**. Les cordes devant, les cuivres et les percussions au fond. C\'est cette salle commune qui fait qu\'on y croit.\n\nDans Live, si tu mets une réverb différente sur chaque piste, tu crées dix salles différentes. Mieux : **une seule réverb**, sur une **piste de retour** (return track), où chaque piste envoie un peu de son signal avec son **départ** (send).' },
    { kind: 'action', instruction: 'Crée une piste de retour avec `Ctrl+Alt+T` (menu Créer > Insérer Piste de retour). Glisse dessus **Hybrid Reverb** (ou **Reverb**) depuis la catégorie Effets audio du navigateur.', shortcut: 'Ctrl+Alt+T', hint: 'Live a souvent déjà deux pistes de retour, A et B. Tu peux utiliser l\'une d\'elles.' },
    { kind: 'action', instruction: 'Sur la piste de retour, règle le **Dry/Wet** de la réverb sur **100 %** : la piste de retour ne doit renvoyer que l\'effet. Choisis un réglage de grande salle, avec une queue de 2 à 3 secondes.', hint: 'Le manuel le dit pour l\'Hybrid Reverb : Dry/Wet à 100 % quand elle est sur une piste de retour. Le son sec reste sur les pistes d\'origine.' },
    { kind: 'text', title: 'Le pré-délai', body: 'Le **Predelay** (pré-délai) retarde l\'arrivée de la réverb après le son direct. Avec 20 à 30 ms, l\'attaque des notes reste nette, puis la salle s\'ouvre derrière. Sans pré-délai, les attaques se noient.\n\nLe manuel indique 1 à 25 ms pour un son naturel. En épique, on pousse parfois un peu plus pour garder les ostinatos lisibles.' },
    { kind: 'action', instruction: 'Règle le **Predelay** autour de 20 ms. Puis dose les départs (Sends) vers cette réverb, piste par piste : **peu** pour le thème et l\'ostinato (devant), **beaucoup** pour la nappe, les cors lointains et les percussions de fond.', hint: '`Ctrl+Alt+S` affiche ou masque les départs dans l\'écran Session.' },
    { kind: 'text', title: 'L\'EQ pour éclaircir', body: 'Empiler les instruments crée souvent une **bouillie dans le bas-médium** (entre 200 et 500 Hz) et des graves inutiles sur des sons aigus.\n\n- Coupe les **graves** (filtre coupe-bas) sur tout ce qui n\'est pas une basse : violons, pad, chœurs. Ça libère la place pour les contrebasses et les percussions.\n- Creuse un peu le **bas-médium** sur le pad s\'il épaissit les cordes.\n- Coupe aussi les graves **de la réverb** : une réverb pleine de basses brouille tout.' },
    { kind: 'liveCheck', check: { type: 'device', name: 'EQ Eight' }, instruction: 'Glisse **EQ Eight** sur ta piste de nappe (ou de violons). Active le premier filtre en coupe-bas et monte sa fréquence jusqu\'à ce que le son commence à maigrir, puis redescends un peu.', hint: 'Écoute dans le mix, pas en solo : seul, un son coupé paraît maigre ; avec l\'orchestre, il devient clair.' },
    { kind: 'action', instruction: 'Sur la réverb aussi, coupe les graves : onglet **EQ** de l\'Hybrid Reverb, ou les filtres **Lo Cut** et **Hi Cut** du filtre d\'entrée de la Reverb.' },
    { kind: 'quiz', question: 'Tu veux que les cors sonnent loin, au fond de la salle. Que fais-tu ?', choices: ['Je monte leur départ vers la réverb et je baisse un peu leur volume', 'Je mets une réverb différente sur leur piste', 'Je coupe la réverb sur eux'], answer: 0, explain: 'Loin = moins fort, plus de salle, un peu moins d\'aigus. Même réverb que les autres, pour rester dans la même salle.' },
    { kind: 'link', title: 'Manuel : effets audio', url: MANUAL + 'live-audio-effect-reference/', note: 'Chapitre 28 : 28.23 « Hybrid Reverb » (28.23.2 « Section d\'entrée » pour le Predelay), 28.32 « Reverb » (28.32.5 « Paramètres globaux ») et 28.15 « EQ Eight ». Pour les pistes de retour : chapitre 18, section 18.4 « Pistes de retour et piste Main » (page mixing/ du manuel).' },
  ],
  unlocksCards: [],
};

const l10: Lesson = {
  id: 'ab-or-10', requires: ['kb-3-05'], title: 'Mini-projet : un thème en 3 actes', summary: 'Orchestrer 8 mesures en Ré mineur, des cordes seules au tutti avec percussions, puis exporter.',
  minutes: 18, xp: 70,
  steps: [
    { kind: 'text', title: 'Le plan', body: 'On assemble tout. Une progression riche en **Ré mineur**, 2 mesures par accord, répétée en trois actes :\n\n**Ré mineur add9 – Si♭maj7 – Fa – Do** (i add9 – ♭VImaj7 – ♭III – ♭VII).\n\n- **Acte 1** : cordes seules, voicings ouverts, calme.\n- **Acte 2** : on ajoute les cuivres tenus et l\'ostinato.\n- **Acte 3** : tutti, thème doublé, percussions et impact.' },
    { kind: 'listen', instruction: 'Écoute la progression en voicings d\'orchestre : basse doublée en bas, couleur en haut. Remarque la 9e (Mi) qui chante au sommet du premier accord.', chords: [[38, 50, 57, 62, 65, 76], [46, 53, 58, 62, 69, 74], [41, 53, 60, 65, 69, 72], [36, 48, 55, 64, 67, 72]], beat: 2 },
    { kind: 'play', instruction: 'Joue le premier accord : **Ré2 + La2** à gauche, **Fa3, La3, Mi4** à droite.', notes: [50, 57, 65, 69, 76], mode: 'together', showTarget: true },
    { kind: 'play', instruction: 'Puis **Si♭maj7** : **Si♭1 + Fa2** à gauche, **Ré3, Fa3, La3** à droite. Le La et le Fa restent en place : la conduite des voix est douce. ' + OCTAVE, notes: [46, 53, 62, 65, 69], mode: 'together', showTarget: true, flats: true },
    { kind: 'text', title: 'Le frisson final', body: 'Pour la fin de l\'acte 3, remplace les deux derniers accords par **Si♭ majeur → Ré majeur**. Deux accords majeurs à une tierce majeure, avec le Ré en commun : une **médiante chromatique**. Le Fa devient Fa♯, et tout s\'illumine.\n\nC\'est la lumière soudaine des fins à la Zimmer.' },
    { kind: 'listen', instruction: 'Écoute ce final : Si♭ majeur, puis Ré majeur.', chords: [[46, 53, 58, 62, 65, 74], [38, 50, 57, 62, 66, 74]], beat: 2.5 },
    { kind: 'liveCheck', check: { type: 'tempo', bpm: 90, tolerance: 1 }, instruction: 'Ouvre ton modèle orchestral (ou un nouveau Set) et règle le tempo sur **90 BPM**.', hint: 'Double-clique sur le champ du tempo dans la barre de contrôle et tape 90.' },
    { kind: 'action', instruction: '**Acte 1 (mesures 1 à 8)** : en écran Arrangement, écris la progression aux cordes en position ouverte, sur une piste de basses (violoncelles + contrebasses) et une piste de cordes aiguës. Fais un crescendo à la molette ou par automation sur les 8 mesures.', hint: 'Groupe tes pistes par famille (`Ctrl+G` sur les pistes sélectionnées) : Cordes, Cuivres, Percussions. Le Set reste lisible.' },
    { kind: 'action', instruction: '**Acte 2 (mesures 9 à 16)** : copie l\'acte 1, puis ajoute les **cuivres tenus** en quintes et octaves dans le grave, et l\'**ostinato 3+3+2** aux cordes courtes qui suit les accords. Garde la pédale de Ré sur les 4 premières mesures.', shortcut: 'Ctrl+D' },
    { kind: 'action', instruction: '**Acte 3 (mesures 17 à 24)** : tutti. Thème aux cors doublé par les violoncelles, violons à l\'octave aiguë, percussions de trailer, un braam sur la mesure 17. Juste avant, **un temps de silence**. Finis sur Si♭ → Ré majeur.', hint: 'Vérifie les plans : un seul premier plan (le thème). Envoie les cuivres et les percussions un peu plus dans la réverb commune.' },
    { kind: 'liveCheck', check: { type: 'trackCount', min: 6 }, instruction: 'Vérifie ton orchestre : au moins 6 pistes (basses, cordes aiguës, cordes courtes, cuivres, percussions, nappe ou chœurs). Puis exporte : **Fichier > Exporter Audio/Vidéo** (`Ctrl+Shift+R`), en WAV.', shortcut: 'Ctrl+Shift+R', hint: 'Nomme le fichier avec la date. Tu viens d\'orchestrer toi-même, sans Suno ni AIVA. Écoute-le demain avec des oreilles fraîches.' },
  ],
  unlocksCards: [],
};

export const abletonChapterOrchestration: Chapter = {
  id: 'ab-or', space: 'ableton', opensAfter: 'ab-2', title: 'Orchestrer dans Live', subtitle: 'Familles, tessitures, voicings, ostinatos, couche trailer et espace : écrire pour l\'orchestre, du premier accord au tutti.',
  lessons: [l1, l2, l3, l4, l5, l6, l7, l8, l9, l10],
};
