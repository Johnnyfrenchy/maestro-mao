// V4 « Terres lointaines » : six régions de STYLE. Pour chaque genre, Loïc décrypte comment ça marche, puis le recrée dans Live.
// Notes en MIDI (C3 = 60). Tous les exemples musicaux sont ORIGINAUX : on décrit des caractéristiques de genre,
// jamais les accords ou le tempo exacts d'un morceau réel (« dans l'esprit de… »).
import type { Chapter, Groove, GrooveNote, Lesson, Step } from '../types';
import { chordNotes, diatonicTriad } from '../../core/theory';

// ───────────────────────── Aides

const text = (title: string, body: string): Step => ({ kind: 'text', title, body });
const action = (instruction: string, hint?: string, shortcut?: string): Step => ({ kind: 'action', instruction, hint, shortcut });
let quizCount = 0;
/** Écrit la bonne réponse en premier ; la place réelle est répartie pour ne pas toujours tomber sur la même case. */
const quiz = (question: string, choices: string[], answer: number, explain: string): Step => {
  const good = choices[answer];
  const rest = choices.filter((_, i) => i !== answer);
  const pos = quizCount++ % choices.length;
  rest.splice(pos, 0, good);
  return { kind: 'quiz', question, choices: rest, answer: pos, explain };
};
const together = (instruction: string, notes: number[]): Step => ({ kind: 'play', instruction, notes, mode: 'together', anyOctave: true });
const sequence = (instruction: string, notes: number[]): Step => ({ kind: 'play', instruction, notes, mode: 'sequence' });
const listen = (instruction: string, chords: number[][], beat = 1.4, arpeggio = false): Step => ({ kind: 'listen', instruction, chords, beat, arpeggio });
const groove = (instruction: string, g: Groove): Step => ({ kind: 'groove', instruction, groove: g });
const link = (title: string, url: string, note: string): Step => ({ kind: 'link', title, url, note });

/** Un groove à une note par temps : `bars[i]` = les 4 notes de la mesure i. */
const perBeat = (bars: number[][], offset = 0, len = 0.8): GrooveNote[] =>
  bars.flatMap((b, bar) => b.map((note, i) => ({ beat: bar * 4 + i + offset, note, len })));

const mk = (id: string, bpm: number, title: string, bars: number[][], offset = 0, len = 0.8, pass = 0.75): Groove => ({
  id, title, bpm, bars: bars.length, pass, notes: perBeat(bars, offset, len),
});

const min = (r: number) => chordNotes(r, 'min');
const maj = (r: number) => chordNotes(r, 'maj');
const min7 = (r: number) => chordNotes(r, 'min7');
const dom7 = (r: number) => chordNotes(r, 'dom7');
const maj7 = (r: number) => chordNotes(r, 'maj7');

const L = (id: string, title: string, summary: string, minutes: number, xp: number, steps: Step[]): Lesson => ({ id, title, summary, minutes, xp, steps });

// ───────────────────────── 1. Cinématique et trailer (Ré mineur)

const Dm = min(62), Bb = maj(58), F3 = maj(53), C3 = maj(48), A3maj = maj(57);

const epic1 = L('st-epic-01', 'L\'ADN du trailer', 'Tempo, harmonie, instruments et structure en trois actes.', 9, 40, [
  text('Une histoire en 90 secondes',
    "La musique de bande-annonce a un job : **monter**. Elle raconte une montée d'émotion très lisible, quel que soit l'artiste.\n\nOn parle d'ici d'un genre, pas d'un morceau précis. Ce qui revient souvent : un tempo **lent à moyen** (autour de 70 à 100 bpm, ou le double ressenti), un **mode mineur**, de grandes nappes de cordes, des cuivres, des percussions graves façon taiko et une grosse caisse qui martèle."),
  text('La recette des trois actes',
    "- **Acte 1 : le souffle.** Peu de notes, un piano ou une voix, une tension qui s'installe.\n- **Acte 2 : la machine.** Ostinato de cordes en croches, percussions, accords qui avancent. Chaque 4 ou 8 mesures, on ajoute une couche.\n- **Acte 3 : l'impact.** Montée (riser), silence ou « hit » massif, puis tout le monde joue fort.\n\nLe truc de pro : **retarder le plaisir**. On ajoute des éléments, on n'en retire presque jamais avant le final."),
  text('Les repères, côté écoute',
    "Dans l'esprit de **Woodkid** (cuivres, percussions, voix), de **Zack Hemsey** (piano, cordes et beat énorme) ou de ta propre chaîne **Notos Orchestra**. Écoute-les en cherchant les ingrédients ci-dessus, sans chercher à relever leurs notes : on va recréer le **mécanisme**, pas copier un titre."),
  quiz("Quel ingrédient sert de **moteur** à l'acte 2 ?", ['Un ostinato de cordes en croches', 'Un solo de guitare', 'Un silence de 8 mesures'], 0,
    "L'ostinato est une petite figure répétée qui donne l'élan. Sur lui, on empile accords, percussions et cuivres."),
  quiz('Que signifie « retarder le plaisir » dans un trailer ?', ["On ajoute des couches progressivement, et l'impact complet arrive tard", 'On joue le refrain en premier', 'On baisse le tempo à la fin'], 0,
    "La montée en puissance repose sur l'attente : peu au début, tout à la fin."),
  quiz('Quelle couleur domine ce genre ?', ['Le mineur', 'Un majeur pétillant', 'La pentatonique blues'], 0, 'Le mineur donne le côté sombre et dramatique. Le majeur vient en fin de morceau, pour la victoire.'),
  link('Trailer music (Wikipédia)', 'https://en.wikipedia.org/wiki/Trailer_music', "Survole la page pour l'histoire du genre et son usage dans les bandes-annonces."),
]);

const epic2 = L('st-epic-02', 'Harmonie du trailer en Ré mineur', 'i – VI – III – VII au clavier, et le La majeur qui fait monter la tension.', 9, 45, [
  text('Quatre accords, un voyage',
    "En **Ré mineur** : **i** Rém, **VI** Si♭, **III** Fa, **VII** Do. Tu l'as déjà vu au chapitre 2 du clavier. Ici on le joue en **grands accords tenus**, comme des cordes."),
  listen('Écoute **i – VI – III – VII** en Ré mineur, lentement, comme des cordes.', [Dm, Bb, F3.map((n) => n + 12), diatonicTriad(60, 'major', 0)], 2),
  together('**i** : Ré mineur (Ré Fa La).', Dm),
  together('**VI** : Si♭ majeur (Si♭ Ré Fa).', Bb),
  together('**III** : Fa majeur (Fa La Do).', F3.map((n) => n + 12)),
  together('**VII** : Do majeur (Do Mi Sol).', C3.map((n) => n + 12)),
  text('Un La majeur pour la tension',
    "À la fin d'une phrase, on remplace parfois le v (Lam) par un **V majeur** : La Do♯ Mi. Ce **Do♯** tire fort vers le Ré. C'est la même astuce que la dominante vue en majeur : tension maximale avant l'acte 3."),
  listen('Écoute **i – VI – III – V** : le dernier accord est un La majeur.', [Dm, Bb, F3.map((n) => n + 12), A3maj], 2),
  together('Joue **V** : La Do♯ Mi.', A3maj),
  sequence('Joue un **thème héroïque** original : Ré, Fa, La, Sol, Fa, Ré.', [62, 65, 69, 67, 65, 62]),
  quiz('Quelle note du La majeur **n\'est pas** dans la gamme de Ré mineur naturel ?', ['Do♯', 'Mi', 'La'], 0,
    'Ré mineur naturel contient Do, pas Do♯. Ce Do♯ est la « note sensible » qui pousse vers Ré.'),
]);

const epicGroove = mk('st-epic-ostinato', 90, 'Ostinato en croches simplifié sur i – VI – III – VII',
  [[50, 50, 57, 50], [46, 46, 53, 46], [53, 53, 60, 53], [48, 48, 55, 48]]);

const epic3 = L('st-epic-03', 'Rythme et production : ostinato, taiko, riser', 'Les couches sonores d\'un trailer, dans Live.', 12, 55, [
  text('Les couches à empiler',
    "Un trailer, c'est comme un gâteau : **ostinato** (cordes ou synthé pulsé), **accords tenus** (cordes, cuivres), **percussions graves** (grosse caisse + taiko), **riser** (bruit qui monte) et **hit** (impact + réverbération). Tu les ajoutes une à une."),
  groove("Joue l'**ossature de l'ostinato** : deux fois la fondamentale, la quinte, retour. Une note par temps (Ré, Si♭, Fa, Do).", epicGroove),
  action("Ouvre un nouveau Set, règle le tempo sur **90 bpm**. Crée une piste MIDI et charge **Orchestral Strings** (tape « strings » dans la barre de recherche du **navigateur**, Browser). Si le pack n'est pas installé, **Wavetable** avec un son de nappe fait l'affaire.",
    "Les packs Orchestral de la Suite se trouvent dans la section Packs du navigateur. Wavetable est dans la catégorie Instruments : choisis un preset de nappe (« Pad ») ou de cordes."),
  action("Écris dans un clip de 4 mesures **Rém – Si♭ – Fa – Do** en accords tenus (1 mesure chacun). Active la **boucle** du clip.", "Une note longue = une barre étirée sur toute la mesure.", 'Ctrl+L'),
  action("Nouvelle piste : le même instrument en registre grave, ostinato en **croches** sur la fondamentale de chaque accord. Raccourcis les notes (environ 80 % de la croche) pour que ça pulse.",
    "Sélectionne toutes les notes dans l'éditeur de notes MIDI (MIDI Note Editor), puis tire la fin de l'une d'elles : toutes suivent.", 'Ctrl+A'),
  action("Percussions : **Rack de batterie** (Drum Rack), une grosse caisse **sur chaque temps**, plus un coup grave à la mesure 1 de chaque 4. Ajoute une **Reverb** de grande salle sur une piste de retour (Return) pour les impacts.",
    "Ctrl+Alt+T crée une piste de retour ; glisse Reverb dessus, puis règle les départs (Sends) des autres pistes."),
  action("**Riser** : charge **Wavetable**, une note tenue 4 mesures. Ajoute **Auto Filter** (passe-bas) et automatise **Freq** (la fréquence de coupure) pour ouvrir le filtre sur les 4 dernières mesures. Ajoute aussi une montée de volume.",
    "Dans l'écran Arrangement (Arrangement View), la touche A active le mode d'automation (Automation Mode). Dans l'écran Session, tu peux aussi dessiner une enveloppe dans la fenêtre Clip (onglet Envelopes)."),
  quiz('Quel périphérique sert à faire **monter** un bruit sur 4 mesures ?', ['Auto Filter automatisé', 'Un EQ en bypass', 'Un limiteur'], 0,
    "L'automation de la fréquence du filtre, souvent avec du bruit, est la base d'un riser. Un limiteur ne fait que plafonner le niveau."),
]);

const epic4 = L('st-epic-04', 'Mission : une boucle épique de 8 mesures', 'Recréer, étape par étape, un cœur de trailer dans Live.', 18, 70, [
  text('Le cahier des charges',
    "Boucle de **8 mesures**, **Ré mineur**, **90 bpm**, **i – VI – III – VII** joué deux fois, ostinato de croches, percussions graves, et un riser qui se termine à la mesure 8. Tu composes en grand, mais en prenant ton temps."),
  action("Dans Maestro, ouvre l'**Atelier**, style **Épique / trailer**, tonique Ré, mode mineur. Génère une progression de 4 mesures, passe à 8, verrouille celles qui te plaisent, puis exporte-la ou note-la.",
    "L'Atelier te sert de brouillon : il propose des idées, tu gardes ce qui te parle."),
  action("Dans Live, tempo **90**, piste cordes : pose **i – VI – III – VII** puis recommence (8 mesures). Choisis un **renversement** pour chaque accord pour que la main bouge peu.", undefined, 'Ctrl+D'),
  action("Ajoute l'**ostinato** de croches en registre grave. Fais varier la dynamique (vélocité, temps forts plus forts) pour qu'il respire."),
  action("Ajoute le **Rack de batterie** : grosse caisse sur les temps à partir de la mesure 3, et un gros coup à chaque début de 4 mesures."),
  action("Mesures 7 et 8 : **riser** + montée de volume des cordes. À la mesure 8 : un petit silence d'une croche avant de reboucler, pour que le retour sur la mesure 1 fasse « boum »."),
  action("Place des **repères** (locators) : un au début, un à la mesure 5 (« acte 2 »), un à la mesure 8 (« montée »). Nomme-les.", "Dans l'écran Arrangement, clic droit sur la zone de scrub (la règle du haut), Ajouter Repère, puis renomme-le."),
  text('Écoute critique',
    "Fais boucler. Est-ce qu'on **sent** une montée ? Si non : retire une couche au début, ajoute-la en milieu de boucle. Le contraste est ton meilleur outil."),
]);

// ───────────────────────── 2. Électro orchestrale (La mineur / dorien)

const Am = min(57), Dmaj = maj(62);

const orch1 = L('st-orchelectro-01', 'L\'ADN de l\'électro orchestrale', 'Cordes et piano sur un beat électronique.', 9, 40, [
  text('Deux mondes qui se parlent',
    "L'électro orchestrale mélange l'**écriture classique** (cordes, piano, harpe, bois) et la **production électronique** (basse synthétique, kick, arpèges, filtres). Tempo typiquement **entre 110 et 125 bpm**, en **4/4**, souvent en **mineur** ou **dorien**."),
  text('Ce qui la reconnaît',
    "- Un **arpège de doubles croches** qui tourne en boucle, souvent au piano ou au synthé.\n- Des **cordes** qui chantent une mélodie lente par-dessus.\n- Un **kick sur chaque temps** discret, qui fait basculer l'ensemble vers le dancefloor.\n- Des **montées de filtre** et des respirations (silence avant le retour).\n\nÀ écouter dans l'esprit de **Worakls** : voisinage direct entre sensibilité classique et pulsation électro."),
  text('La structure type',
    "Intro piano ou cordes sans kick, entrée progressive du beat, grande section avec mélodie, une pause, puis retour avec tout. On pense **vague** plus que couplet/refrain."),
  quiz('Quel élément apporte le « côté électro » ?', ['Un kick régulier sur chaque temps', 'Un solo de violon seul', 'Un tempo de 60 bpm'], 0, 'Le kick en quatre temps installe le pouls du dancefloor, sous des cordes qui restent classiques.'),
  quiz('Combien de notes fait un arpège de doubles croches dans une mesure en 4/4 ?', ['16', '8', '4'], 0, 'Double croche = un quart de temps : 4 par temps, donc 16 par mesure.'),
  quiz('Quelle progression revient très souvent dans ce style ?', ['i – VI – III – VII en mineur', 'Un seul accord majeur', 'Que des accords diminués'], 0, 'La boucle mineure à 4 accords fonctionne très bien sous un arpège et des cordes.'),
  link('House music (Wikipédia)', 'https://en.wikipedia.org/wiki/House_music', "Ce n'est pas exactement le genre, mais le kick en quatre temps et la culture club en sont la base : survole l'introduction."),
]);

const orch2 = L('st-orchelectro-02', 'Arpèges et mélodies de cordes', 'La mineur, arpège, et le dorien qui éclaire.', 10, 45, [
  text('Arpège = accord déplié',
    "Un **arpège** joue les notes de l'accord une par une. En électro orchestrale, il tourne à la double croche et **change d'accord** à chaque mesure. Ici : **Lam – Fa – Do – Sol** (i – VI – III – VII)."),
  listen('Écoute la progression en arpèges.', [Am, diatonicTriad(57, 'minor', 5), diatonicTriad(57, 'minor', 2), diatonicTriad(57, 'minor', 6)], 1.6, true),
  sequence('Joue l\'**arpège de Lam** : La, Do, Mi, Do, La.', [57, 60, 64, 60, 57]),
  sequence("Arpège de **Fa** : Fa, La, Do, La, Fa.", [53, 57, 60, 57, 53]),
  sequence('Mélodie de **cordes** par-dessus (originale) : Mi, Sol, La, Sol, Mi.', [64, 67, 69, 67, 64]),
  text('Le dorien : la touche lumineuse',
    "En **La dorien**, le Fa devient **Fa♯** : le VI devient un IV **Ré majeur**. Alors, **i – IV** (Lam – Ré) sonne plus chaud, plus ouvert, tout en restant mineur."),
  together('Joue **IV** de La dorien : Ré Fa♯ La.', Dmaj),
  quiz('Quelle note distingue La dorien de La mineur naturel ?', ['Fa♯ au lieu de Fa', 'Si♭ au lieu de Si', 'Sol♯ au lieu de Sol'], 0, 'Le dorien a une 6te majeure : Fa♯ en La. Tout le reste est identique au mineur naturel.'),
]);

const orchGroove = mk('st-orch-pulse', 120, 'Pulse de basse sur Lam – Fa – Do – Sol',
  [[45, 45, 52, 45], [41, 41, 48, 41], [48, 48, 55, 48], [43, 43, 50, 43]]);

const orch3 = L('st-orchelectro-03', 'Rythme et production : arpèges et filtres', 'Arpeggiator, Rack de batterie, Auto Filter, et cordes en nappe.', 12, 55, [
  groove('Joue la **basse en pulse** : fondamentale, fondamentale, quinte, fondamentale. 120 bpm, une note par temps.', orchGroove),
  action("Tempo **120 bpm**. Piste MIDI avec **Wavetable** (preset piano électrique ou pluck doux), sur laquelle tu poses **un seul accord Lam** tenu pendant une mesure.",
    "Tu peux aussi utiliser **Operator** pour un son cristallin."),
  action("Ajoute l'**Arpeggiator** (un effet MIDI, à placer avant l'instrument). Réglages de départ : **Style Up**, **Rate 1/16**, **Gate** autour de 60 %, **Distance** à +12 st et **Steps** à 2 (le motif monte sur 2 octaves).",
    "Gate règle la longueur des notes en pourcentage du Rate : sous 100 % c'est staccato, au-dessus les notes se chevauchent (legato)."),
  action("Écris ensuite les 4 accords **Lam – Fa – Do – Sol** : l'Arpeggiator les arpège tout seul. Écoute : voilà le motif orchestral-électro.", undefined, 'Ctrl+L'),
  action("Piste cordes : **Orchestral Strings** (ou nappe Wavetable) en notes tenues, une mesure par accord, avec la mélodie de ta leçon précédente en dessus. Ajoute de la **Reverb**.",
    "Si l'instrument a un réglage Attack, un peu d'attaque lente (100 ms environ) donne un effet d'archet."),
  action("**Rack de batterie** : kick sur chaque temps (volume bas), clap sur 2 et 4, charleston en croches. Ajoute **Auto Filter** (passe-haut) sur la piste de percussions pour l'ouvrir lors de l'entrée du beat.",
    "Un passe-haut qui monte puis redescend, c'est le signe d'une transition d'intro."),
  action("**Side-chain léger** : sur la piste cordes, ajoute **Compressor**, déploie sa section Sidechain (bouton dans la barre de titre), active **Sidechain** et choisis la piste du kick dans **Audio From**. Seuil juste assez bas pour que les cordes respirent un peu à chaque coup.",
    "Pas besoin d'un effet pompé : ici c'est subtil, genre 1 à 2 dB de réduction."),
  quiz('Quel réglage de l\'Arpeggiator donne l\'effet « double croche » ?', ['Rate 1/16', 'Rate 1/4', 'Rate 1/1'], 0, '1/16 = une double croche en 4/4. 1/4 serait une noire, 1/1 une ronde.'),
]);

const orch4 = L('st-orchelectro-04', 'Mission : une boucle électro orchestrale', 'Huit mesures avec arpège, cordes et beat.', 18, 70, [
  text('Le cahier des charges',
    "**8 mesures**, **120 bpm**, **La mineur**, **i – VI – III – VII** ×2. Un arpège de piano, une ligne de cordes, une basse en pulse et un beat discret. Dans la deuxième moitié, le kick entre en force."),
  action("Atelier de Maestro, style **Électro orchestrale**, tonique La, mode mineur, **8 mesures**. Génère jusqu'à trouver une progression qui te donne envie, puis lance la lecture pour sentir l'énergie.", "Verrouille deux accords que tu aimes et régénère les autres."),
  action("Reproduis la progression dans Live (piste piano + **Arpeggiator**). Vérifie que ça tourne bien sur **8 mesures** (clip en boucle)."),
  action("Écris une **mélodie de cordes** lente (notes longues, quelques répétitions). Fais-la entrer à la mesure 3 et pas avant."),
  action("Basse : **pulse** de ton groove sur chaque temps. Active le **side-chain** du kick si elle étouffe le reste."),
  action("Beat : mesures 1 à 4, **kick doux** + charleston. Mesures 5 à 8, ajoute clap + percussions, ouvre le **Auto Filter** sur les cordes."),
  action("Repères (locators) : « intro » (m. 1), « beat » (m. 3), « drop » (m. 5). Écoute la boucle en entier, puis une seconde fois en coupant le kick pour voir ce que les cordes racontent seules."),
]);

// ───────────────────────── 3. Électro et house (La mineur / dorien)

const Am7 = min7(57), Dm7 = min7(62), G7 = dom7(55), Cmaj7 = maj7(60);

const houseGroove = mk('st-house-offbeat', 124, 'Stabs sur les contretemps (une note par temps)',
  [[57, 57, 57, 57], [57, 57, 57, 60], [62, 62, 62, 62], [62, 62, 62, 65]], 0.5, 0.35);

const house1 = L('st-house-01', 'L\'ADN de la house', 'Le kick à quatre temps, les contretemps, et la montée-drop.', 9, 40, [
  text('Le pouls',
    "La house tourne autour de **120 à 126 bpm** (la techno monte un peu plus). Mesure **4/4**, avec un **kick sur chaque temps** (« four on the floor »), un **clap** ou une caisse claire sur les temps 2 et 4, et un **charleston ouvert sur les contretemps** (les « et »)."),
  text('Harmonie et sons',
    "Peu d'accords : souvent **2 à 4**, en **mineur** ou **dorien**, avec des **septièmes** (m7). On les joue en **stabs** courts sur les contretemps. Basse **syncopée** par-dessous, et une grosse part du jeu est dans les **filtres** et les **automations**."),
  text('Les repères',
    "Dans l'esprit de **Justice** (basse saturée, stabs et filtres), de **CamelPhat** (house de club), de **Fred again..** (samples vocaux, émotion) ou de **Paul Kalkbrenner** (électro/techno mélodique, narrative). Écoute leur façon d'étirer une idée très simple pendant des minutes."),
  text('Structure DJ',
    "Intro avec juste kick et percussions (16 mesures), ajout de la basse, puis de l'harmonie, **build** (montée), **drop** (retour du kick et de la basse), pause, drop final, outro. Les phrases de **8 ou 16 mesures** facilitent le mix."),
  quiz('Où tombe le **charleston ouvert** dans la house classique ?', ['Sur les contretemps', 'Sur le temps 1 seulement', 'Aléatoirement'], 0, "Il remplit l'espace entre deux coups de kick, ce qui crée le balancement de la house."),
  quiz('Où tombe généralement le **clap** dans la house ?', ['Sur les temps 2 et 4', 'Sur les temps 1 et 3', 'Sur chaque double croche'], 0, "C'est le backbeat : même place que la caisse claire en pop."),
  quiz("Qu'est-ce qu'un « drop » ?", ["Le retour du kick et de la basse après une montée", 'Une chute de volume final', 'Un accord de septième'], 0, "C'est le moment de relâchement après la tension du build."),
  link('House music (Wikipédia)', 'https://en.wikipedia.org/wiki/House_music', "Parcours l'introduction : tu y retrouves les origines du genre et la culture DJ."),
  link('Four on the floor (Wikipédia)', 'https://en.wikipedia.org/wiki/Four_on_the_floor_(music)', "Une courte page qui explique le motif de kick sur chaque temps."),
]);

const house2 = L('st-house-02', 'Harmonie house : m7, stabs et ii – V – I', 'Des accords de septième joués en courtes touches.', 10, 45, [
  text('Septièmes et vamps',
    "Un **m7** (Lam7 = La Do Mi Sol) est doux et ouvert. En house on l'alterne souvent avec un autre m7 : **Lam7 – Rém7**. Peu de mouvement, beaucoup de groove."),
  listen('Écoute **Lam7 – Lam7 – Rém7 – Rém7**, un vamp de house.', [Am7, Am7, Dm7, Dm7], 1.4),
  together('Joue **Lam7** : La Do Mi Sol.', Am7),
  together('Joue **Rém7** : Ré Fa La Do.', Dm7),
  text('Version « soul » : ii – V – I',
    "La house plus chaude emprunte aux progressions jazz : **ii7 – V7 – Imaj7**, ici en Do : **Rém7 – Sol7 – Domaj7**."),
  listen('Écoute **Rém7 – Sol7 – Domaj7**.', [Dm7, G7, Cmaj7], 1.5),
  together('Joue **Sol7** : Sol Si Ré Fa.', G7),
  together('Joue **Domaj7** : Do Mi Sol Si.', Cmaj7),
  quiz('Quelle est la différence entre **Domaj7** et **Do7** ?', ['Le maj7 a un Si, le 7 a un Si♭', 'Aucune', 'Le maj7 est mineur'], 0, 'maj7 : 7e majeure (Si, 11 demi-tons). 7 : 7e mineure (Si♭, 10).'),
  text('À toi',
    "Joue **Lam7** en **croches sur les contretemps seulement** (les « et »), tiens 0,3 temps. C'est un **stab**. Tu viens de refaire le motif central de la house."),
]);

const house3 = L('st-house-03', 'Rythme et production : kick, stabs, side-chain', 'Rack de batterie, basse, stabs et pompage maîtrisé.', 14, 60, [
  groove('Joue les **stabs sur les contretemps** (le « et » de chaque temps), 124 bpm. Lam7 puis Rém7 : on tape la fondamentale (avec la tierce en fin de phrase).', houseGroove),
  action("Tempo **124 bpm**. **Rack de batterie** (Drum Rack) : kick sur **chaque temps**, clap sur 2 et 4, charleston ouvert sur chaque contretemps, charleston fermé en doubles croches doux.",
    "Dans un clip de 1 mesure, 4 kicks aux positions 1, 2, 3, 4 ; hats ouverts sur 1.5, 2.5, 3.5…"),
  action("**Basse** : **Operator** ou **Wavetable** en mode mono (pour **Operator**, mets Voices à 1). Joue la fondamentale sur le « et » du temps 1, une octave au-dessus à la fin, etc. Un peu de **Saturator** pour la chaleur.",
    "Dans Operator, choisis une onde Saw ou Square ; dans Wavetable, active le mode Mono."),
  action("**Stabs** : nouvelle piste **Wavetable**, accords **Lam7 – Rém7** joués en notes très courtes sur les contretemps. Ajoute une **Reverb** courte et un **Echo** synchronisé (1/8 pointée).",
    "Les notes de 1/16 donnent un côté court et percutant."),
  action("**Side-chain** : sur la piste de basse et celle des stabs, ajoute **Compressor**, déploie sa section Sidechain (bouton dans la barre de titre), active **Sidechain** et choisis la piste du Rack de batterie dans **Audio From**. Seuil bas, Ratio fort, Release court. Écoute le pompage.",
    "Pour que le side-chain ne réagisse qu'au kick, mets le kick sur sa propre piste ou active l'égaliseur de sidechain du Compressor pour ne garder que les graves."),
  action("**Auto Filter** sur les stabs : passe-bas, automatise **Freq** pour ouvrir le son sur 8 mesures. C'est le geste « DJ » classique."),
  quiz('Pourquoi mettre un **side-chain** sur la basse ?', ['Pour que le kick passe sans être étouffé', 'Pour monter le tempo', 'Pour transposer la basse'], 0, 'Kick et basse occupent les mêmes graves. Le side-chain baisse la basse un instant à chaque coup de kick.'),
  link('Sidechain Compression (Ableton)', 'https://www.ableton.com/en/blog/sidechain-compression-part-1/', "Un article de la chaîne Ableton qui explique le principe : le signal du kick commande un compresseur sur un autre son."),
]);

const house4 = L('st-house-04', 'Mission : une boucle house de 8 mesures', 'Kick, basse, stabs et un petit filtre.', 18, 70, [
  text('Le cahier des charges',
    "**8 mesures**, **124 bpm**, **La dorien/mineur**. Kick à 4 temps, clap, charleston, basse syncopée, stabs m7 et side-chain sur la basse. Une idée par couche, sans en faire trop."),
  action("Atelier de Maestro, style **House**, tonique La, mode dorien. Génère **8 mesures**, écoute, verrouille ce qui te plaît. Le mode dorien donne le côté groove.", "Les grilles house tournent autour de i7/i9 et IV7/IV9 en dorien : deux accords qui se répondent suffisent à faire groover."),
  action("Dans Live, pose d'abord le **kick** et le **clap**, puis le **charleston** : la boucle doit déjà donner envie de bouger sans mélodie."),
  action("Ajoute la **basse** : joue-la en octave, sur les « et ». Laisse des silences, c'est eux qui font groover."),
  action("Ajoute les **stabs** (Lam7 – Rém7 sur 4 mesures, ×2). Active le **side-chain** du kick sur la basse et les stabs."),
  action("Mesures 7 à 8 : **Auto Filter** passe-haut sur le tout (ou enlève kick et basse sur la dernière mesure) pour créer un petit « build » avant la reprise."),
  action("Place des **repères** (locators) : « intro » (m. 1), « groove » (m. 3), « build » (m. 7). Exporte un extrait si tu veux le réécouter ailleurs (Exporter Audio/Vidéo, Ctrl+Shift+R)."),
]);

// ───────────────────────── 4. Glitch-hop et électro-funk (Ré dorien)

const Dm7g = min7(62), G7g = dom7(55);

const glitchGroove = mk('st-glitch-funk', 100, 'Basse funky sur Rém7 puis Sol7',
  [[50, 50, 57, 53], [50, 50, 57, 53], [43, 43, 50, 53], [43, 43, 50, 53]]);

const glitch1 = L('st-glitch-01', 'L\'ADN du glitch-hop', 'Swing, basses qui bougent, samples découpés.', 9, 40, [
  text('Hip-hop passé à la moulinette',
    "Le **glitch-hop** prend le **beat hip-hop** (tempo lent ou moyen, entre **90 et 110 bpm**, souvent avec du **swing**) et y colle des **glitchs** : samples coupés, bégayements, effets de basse qui « parlent ». L'**électro-funk** ajoute les basses funky et les accords de septième."),
  text('Les ingrédients',
    "- **Groove syncopé** : la caisse claire sur 2 et 4, des kicks décalés, des notes fantômes.\n- **Basse wobble** : un LFO qui ouvre et ferme un filtre, au rythme du morceau.\n- **Samples découpés** : on slice un son et on rejoue les morceaux dans un nouvel ordre.\n- **Harmonie** : modes **dorien** et **mixolydien**, accords m7 et 7."),
  text('Repères',
    "Dans l'esprit de **Gramatik**, **CloZee**, **The Glitch Mob** ou **OVERWERK** : à chaque fois, un groove très marqué, une basse expressive, et des petites phrases mélodiques qui reviennent. Les structures sont en **boucles de 8 mesures** avec des variations de sons."),
  quiz('Que fait un LFO sur une basse « wobble » ?', ['Il ouvre et ferme un filtre en rythme', 'Il accélère le tempo', 'Il coupe le kick'], 0, "Un LFO est un oscillateur lent qui module un paramètre, ici la fréquence du filtre."),
  quiz("Qu'est-ce que le **swing** ?", ['Un décalage des croches pour un feeling dansant', 'Un accord de jazz', 'Un effet de réverbération'], 0, "Les croches paires sont retardées légèrement, ce qui crée un balancement."),
  quiz('Qu\'est-ce qui distingue le **dorien** du mineur naturel ?', ['Une sixte majeure', 'Une septième majeure', 'Une quinte diminuée'], 0, 'Dorien = mineur avec sixte majeure. En Ré : Si au lieu de Si♭.'),
  link('Glitch (music) (Wikipédia)', 'https://en.wikipedia.org/wiki/Glitch_(music)', "Cette page présente le glitch et mentionne le glitch-hop, sa fusion avec le hip-hop."),
]);

const glitch2 = L('st-glitch-02', 'Harmonie funky : dorien, m7 et 7', 'Rém7 – Sol7 et une gamme qui groove.', 10, 45, [
  text('Un vamp à deux accords',
    "En **Ré dorien**, le vamp classique est **Rém7 – Sol7**. Le Sol7 est un **IV7** : majeur avec septième mineure, très funky. Peu d'accords, beaucoup de syncope."),
  listen('Écoute **Rém7 – Rém7 – Sol7 – Sol7**.', [Dm7g, Dm7g, G7g, G7g], 1.4),
  together('Joue **Rém7** : Ré Fa La Do.', Dm7g),
  together('Joue **Sol7** : Sol Si Ré Fa.', G7g),
  text('La gamme',
    "**Ré dorien** : Ré, Mi, Fa, Sol, La, Si, Do. C'est le même set de notes que Do majeur, mais centré sur Ré. Joue-la en montant pour entendre sa couleur."),
  sequence('Joue **Ré dorien** : Ré Mi Fa Sol La Si Do Ré.', [62, 64, 65, 67, 69, 71, 72, 74]),
  sequence('Petite phrase de **riff** (originale) : Ré, Fa, Sol, La, Sol, Fa.', [62, 65, 67, 69, 67, 65]),
  quiz('Quelle note de Ré dorien rend le Sol7 très funky ?', ['Le Fa naturel (7e mineure du Sol)', 'Le Do♯', 'Le Ré♭'], 0, 'Sol7 = Sol Si Ré Fa. Le Fa naturel, présent dans la gamme, donne la 7e mineure.'),
  text('Variation',
    "Joue ton riff **en doubles croches**, puis laisse un grand silence, puis recommence. Les silences sont le secret du glitch-hop."),
]);

const glitch3 = L('st-glitch-03', 'Rythme et production : swing, wobble, bégaiements', 'Pool de grooves, basse modulée, Beat Repeat.', 14, 60, [
  groove('Joue la **basse funky** : deux Ré, un La (quinte), un Fa. Ensuite Sol, Sol, Ré, Fa. 100 bpm.', glitchGroove),
  action("Tempo **100 bpm**. **Rack de batterie** (Drum Rack) : kick, caisse claire sur 2 et 4, charleston. Programme des **kicks décalés** (par ex. sur le « et » du temps 2).",
    "Les notes fantômes se programment avec une dynamique (vélocité) très basse."),
  action("Applique un **Groove** : cherche un fichier de groove (« Swing » ou « MPC ») dans la catégorie Grooves du navigateur, glisse-le sur le clip de batterie, puis ouvre le **pool de grooves** (Groove Pool) et règle **Timing** vers 40 %.",
    "Les fichiers de groove sont dans la catégorie Grooves du navigateur. Le pool de grooves est une vue à part : Ctrl+Alt+6, ou le menu de configuration du navigateur. Timing dit à quel point le groove déplace les notes."),
  action("**Basse wobble** : **Wavetable** (ou **Operator**), son de basse mono. Ajoute **Auto Filter**, passe-bas, règle le **LFO** (**LFO Amt** élevé, **Rate** synchronisé en 1/8). Automatise Rate sur 4 mesures.",
    "Dans Auto Filter, le LFO est intégré, sous l'afficheur : passe le Rate en divisions rythmiques synchronisées au tempo."),
  action("**Bégaiement** : sur la piste mélodique, ajoute **Beat Repeat** (Interval 1 Bar, Grid 1/16, Gate 4/16), et déclenche-le sur la dernière mesure d'une phrase.",
    "Beat Repeat est dans la catégorie Effets audio du navigateur. Automatise **Chance** (0 % puis 100 % sur la dernière mesure), ou clique sur le bouton Repeat pour un bégaiement immédiat."),
  action("**Sample découpé** : glisse un sample (ou enregistre ton piano) dans **Simpler**, mode **Slice** (tranches). Rejoue les tranches dans un autre ordre.", "Dans Simpler, choisis le mode Slice, puis Slice By = Transient pour couper sur les attaques."),
  quiz('Que fait **Beat Repeat** ?', ['Il répète un petit morceau du signal en bégayant', 'Ajoute de la réverbération', 'Accélère le tempo'], 0, 'Il capture une tranche du signal et la répète sur la grille choisie : parfait pour les effets glitch.'),
]);

const glitch4 = L('st-glitch-04', 'Mission : une boucle glitch-hop de 8 mesures', 'Beat swingué, basse qui parle, bégaiement final.', 18, 70, [
  text('Le cahier des charges',
    "**8 mesures**, **100 bpm**, **Ré dorien**. Un beat avec swing, une basse funky qui bouge, un riff de synthé, et un **bégaiement** à la mesure 8 pour relancer."),
  action("Atelier de Maestro, style **Glitch-hop / électro-funk**, tonique Ré, mode dorien. Génère 8 mesures : repère le motif de basse et de coups d'accords, tu vas les réinterpréter.", "N'hésite pas à changer de seed jusqu'à trouver un rythme qui te plaît."),
  action("Construis le **beat** avec swing (Timing du groove vers 40 %), puis la **basse** en suivant ton groove entraîné."),
  action("Ajoute les **accords** en coups courts (Rém7 – Sol7) sur des positions syncopées. Ensuite, un **riff** de 4 notes en synthé lead."),
  action("Règle le **LFO** (wobble) de l'Auto Filter sur la basse pour les mesures 5 à 8. Observe comme la même basse devient une autre histoire."),
  action("Mesure 8 : **Beat Repeat** sur le synthé ou sur la batterie, avec une petite montée de bruit. Ça lance la boucle suivante."),
  action("Repères (locators) : « beat » (m. 1), « wobble » (m. 5), « fill » (m. 8)."),
]);

// ───────────────────────── 5. Jazz fusion (Do majeur / ii–V–I)

const Am7j = min7(57);

const jazzGroove = mk('st-jazz-walking', 100, 'Walking bass sur ii – V – I – vi (une noire par temps)',
  [[50, 53, 57, 60], [43, 47, 50, 53], [48, 52, 55, 59], [45, 48, 52, 55]], 0, 0.9);

const jazz1 = L('st-jazz-01', 'L\'ADN du jazz fusion', 'Jazz, rock, funk et musiques du monde, avec des accords riches.', 9, 40, [
  text('Un mélange',
    "Le **jazz fusion** marie l'improvisation et l'harmonie du **jazz** avec les sons électriques du **rock**, la rythmique du **funk** et parfois des échelles venues d'ailleurs. Tempo **libre** : un groove à 90–110 bpm est courant, mais il y a aussi des morceaux très rapides ou à signature irrégulière."),
  text('Harmonie et sons',
    "Accords de **septième** (m7, maj7, 7), progressions **ii – V – I**, modes (dorien, mixolydien), **basse électrique** qui marche, piano **Rhodes**, guitare électrique, batterie fine et très vivante, et un instrument soliste qui chante (guitare, saxophone, trompette)."),
  text('Repères',
    "Dans l'esprit d'**Ibrahim Maalouf** : un trompettiste franco-libanais dont la musique mêle jazz, couleurs orientales et énergie électrique. Écoute la façon dont la mélodie respire autour d'une rythmique qui groove."),
  quiz('Quelle progression structure une grande partie du jazz ?', ['ii – V – I', 'I – IV – V seulement', 'vii° – iii – vi'], 0, 'ii7 – V7 – Imaj7 : la cadence du jazz. Elle prépare le retour au I avec élégance.'),
  quiz('Qu\'ajoute un accord **maj7** à l\'accord de base ?', ['Une septième majeure', 'Une septième mineure', 'Une sixte'], 0, 'Domaj7 = Do Mi Sol Si.'),
  quiz('Que fait une **walking bass** ?', ['Elle joue une note par temps, en marchant sur les notes d\'accord', 'Elle répète toujours la fondamentale', 'Elle reste silencieuse'], 0, 'La basse marche en noires : fondamentale, tierce, quinte, note de passage vers l\'accord suivant.'),
  link('Jazz fusion (Wikipédia)', 'https://en.wikipedia.org/wiki/Jazz_fusion', "Survole la page pour situer le genre et ses grandes familles d'artistes."),
]);

const jazz2 = L('st-jazz-02', 'Harmonie jazz : ii – V – I et notes guides', 'Rém7 – Sol7 – Domaj7 – Lam7 et voix qui glissent.', 10, 50, [
  text('Rém7 – Sol7 – Domaj7',
    "En **Do majeur**, la cadence jazz est **ii7 – V7 – Imaj7**. On peut y ajouter **vi7** (Lam7) pour boucler."),
  listen('Écoute **Rém7 – Sol7 – Domaj7 – Lam7**.', [min7(62), dom7(55), maj7(60), Am7j], 1.8),
  together('Joue **Rém7** : Ré Fa La Do.', min7(62)),
  together('Joue **Sol7** : Sol Si Ré Fa.', dom7(55)),
  together('Joue **Domaj7** : Do Mi Sol Si.', maj7(60)),
  together('Joue **Lam7** : La Do Mi Sol.', Am7j),
  text('Les notes guides',
    "La **tierce** et la **septième** disent le caractère de l'accord. Suis-les : **Fa** (tierce de Rém7), qui devient **Fa** (septième de Sol7), puis descend sur **Mi** (tierce de Domaj7). Un seul demi-ton de mouvement : le son glisse."),
  sequence('Joue la ligne guide : Fa, Fa, Mi.', [65, 65, 64]),
  quiz('Dans **Sol7** (Sol Si Ré Fa), quelles notes sont les « notes guides » ?', ['Si (tierce) et Fa (septième)', 'Sol et Ré', 'Sol et Si'], 0, 'Tierce et septième définissent la couleur. La fondamentale et la quinte sont plus neutres.'),
]);

const jazz3 = L('st-jazz-03', 'Rythme et production : walking bass et comping', 'Basse qui marche, Rhodes qui respire, batterie vivante.', 14, 60, [
  groove('Joue la **walking bass** : Ré Fa La Do, puis Sol Si Ré Fa, Do Mi Sol Si, La Do Mi Sol. 100 bpm, une noire par temps.', jazzGroove),
  action("Tempo **100 bpm**. Piste **Electric** (l'instrument de piano électrique de Live) ou **Operator** avec un son de Rhodes. Joue **Rém7 – Sol7 – Domaj7 – Lam7**, une mesure chacun, en **comping** : des accords courts et syncopés (temps 1, « et » du 2, 4).",
    "Dans le navigateur, Electric est dans la catégorie Instruments. Pour Operator, cherche un preset de piano électrique."),
  action("**Basse** : piste avec un son de basse électrique (ou **Operator** en onde douce). Reproduis ta walking bass, sans accentuer, avec une vélocité douce.",
    "Dans l'éditeur de notes MIDI (MIDI Note Editor), ajuste la dynamique (vélocité) pour qu'elle ne soit pas identique sur toutes les notes."),
  action("**Batterie** : **Rack de batterie** (Drum Rack, un kit acoustique de la bibliothèque de base), ride sur les noires, charleston au pied sur 2 et 4, kick discret. Applique un **groove** (swing léger).", "Cherche les fichiers de groove dans la catégorie Grooves du navigateur, puis règle-les dans le pool de grooves (Ctrl+Alt+6)."),
  action("**Chord** (effet MIDI) : mets-le avant ton instrument et règle des décalages de **+4**, **+7**, **+11** demi-tons pour jouer des maj7 avec une seule note. C'est un raccourci, mais teste aussi de les jouer à la main.", "Chord est dans la catégorie Effets MIDI du navigateur."),
  action("Ajoute un peu de **Reverb** et de **Chorus-Ensemble** sur le Rhodes pour la chaleur."),
  quiz('Quel est l\'intérêt d\'un **comping** syncopé ?', ["Laisser de l'espace pour la mélodie", 'Jouer plus fort', 'Éviter les septièmes'], 0, 'Des accords courts et décalés laissent respirer la mélodie et la basse.'),
]);

const jazz4 = L('st-jazz-04', 'Mission : une boucle jazz fusion de 8 mesures', 'Rhodes, walking bass, batterie et une mélodie chantante.', 18, 70, [
  text('Le cahier des charges',
    "**8 mesures**, **100 bpm**, **Do majeur**, **ii – V – I – vi** deux fois. Rhodes en comping, walking bass, batterie légère, mélodie de 4 mesures avec des **notes d'approche chromatiques**."),
  action("Atelier de Maestro, style **Jazz fusion**, Do majeur ou Ré dorien. Génère **8 mesures**, écoute la basse marchante et note les accords."),
  action("Dans Live, construis les **accords** au Rhodes, avec un rythme syncopé. Utilise les **notes guides** pour lier les accords."),
  action("Ajoute la **basse** (walking bass) sur 8 mesures. Dans la mesure 4 et 8, termine par une **note d'approche** (un demi-ton sous la fondamentale suivante)."),
  action("**Batterie** : ride, hi-hat, kick léger. Mesure 8 : petit **fill** à la caisse claire."),
  action("**Mélodie** : phrase de 2 mesures, répétée avec une variation. Elle peut partir du **Mi** ou du **Sol**. Termine sur la note guide de l'accord.", "Pense à laisser du silence entre les phrases."),
  action("Repères (locators) : « thème » (m. 1), « variation » (m. 5)."),
]);

// ───────────────────────── 6. Indie pop (Do majeur)

const Em = min(64), Fmin = min(65);

const indieGroove = mk('st-indie-bass', 110, 'Basse indie sur Lam – Fa – Do – Sol',
  [[45, 45, 45, 52], [41, 41, 41, 48], [48, 48, 48, 55], [43, 43, 43, 50]]);

const indie1 = L('st-indie-01', 'L\'ADN de l\'indie pop', 'Accords simples, mélodie chantante, textures chaudes.', 9, 40, [
  text('La force des accords simples',
    "L'indie pop vit de **quatre accords majeurs et mineurs** (I, IV, V, vi), d'un tempo **modéré (100–120 bpm)**, de **croches régulières** à la guitare ou au synthé, d'une **basse** en noires et d'une **mélodie chantante**."),
  text('Le son',
    "Beaucoup de **textures** : réverbération, chorus ou phaser, un peu de saturation. Les instruments sont parfois **imparfaits** volontairement, le charme venant de la chaleur."),
  text('Repères',
    "Dans l'esprit de **Tame Impala** (psychédélisme et synthés chauds), **Milky Chance** (folk et électro) ou **Tom Odell** (piano et émotion). Ils partent de progressions que tu connais déjà."),
  text('Structure',
    "**Couplet, refrain, couplet, refrain, pont, refrain.** Dans le couplet, l'énergie est plus basse, le refrain s'ouvre (plus d'instruments, mélodie plus haute)."),
  quiz('Quelle progression est typique du refrain pop ?', ['I – V – vi – IV', 'I – II – III – IV', 'ii – V – I seulement'], 0, 'I – V – vi – IV (Do Sol Lam Fa) est la progression la plus utilisée en pop.'),
  quiz("Qu'ajoutent un chorus ou un phaser ?", ['Une texture qui bouge, un côté rêveur', 'Plus de volume', 'Un changement de tempo'], 0, 'Ils modulent doucement le signal : le son devient plus large et plus vivant.'),
  quiz('Dans une chanson, qu\'est-ce que le **refrain** ?', ['La partie la plus ouverte et marquante', 'Une introduction', 'Le solo de basse'], 0, 'On y met la mélodie la plus mémorable et plus de densité sonore.'),
  link('Indie pop (Wikipédia)', 'https://en.wikipedia.org/wiki/Indie_pop', "Survole l'introduction pour situer le genre."),
]);

const indie2 = L('st-indie-02', 'Harmonie indie : vi – IV – I – V et l\'emprunt', 'Quatre accords, une mélodie, et un Fa mineur qui fait fondre.', 10, 45, [
  text('vi – IV – I – V',
    "En **Do majeur** : **Lam – Fa – Do – Sol**. Démarrer sur le mineur donne un côté mélancolique, et la boucle finit sur la dominante qui relance."),
  listen('Écoute **vi – IV – I – V**.', [Am, maj(53), maj(60), maj(55)], 1.4),
  together('**vi** : La Do Mi.', Am),
  together('**IV** : Fa La Do.', maj(53)),
  together('**I** : Do Mi Sol.', maj(60)),
  together('**V** : Sol Si Ré.', maj(55)),
  sequence('Mélodie chantante (originale) : Mi, Sol, La, Sol, Mi, Ré, Do.', [64, 67, 69, 67, 64, 62, 60]),
  text('L\'emprunt qui fait fondre',
    "Dans la boucle **I – iii – IV – iv** (Do – Mim – Fa – Fam), le **Fa mineur** est emprunté au mode mineur : un nuage passe. C'est l'ingrédient d'un refrain qui émeut."),
  listen('Écoute **I – iii – IV – iv**.', [maj(60), Em, maj(53), Fmin], 1.6),
  together('Joue **iv** : Fa La♭ Do.', Fmin),
  quiz('Quelle note change entre **IV** et **iv** ?', ['La → La♭', 'Fa → Fa♯', 'Do → Do♯'], 0, 'La tierce baisse d\'un demi-ton : l\'accord devient mineur.'),
]);

const indie3 = L('st-indie-03', 'Rythme et production : croches, textures, ambiance', 'Batterie simple, synthé chaleureux, chorus et réverbération.', 14, 60, [
  groove('Joue la **basse** : trois fois la fondamentale, puis la quinte. Lam – Fa – Do – Sol. 110 bpm.', indieGroove),
  action("Tempo **110 bpm**. **Rack de batterie** (Drum Rack) : kick sur 1 et 3 (et 2 pour l'énergie), caisse claire sur 2 et 4, charleston en croches. Garde les vélocités un peu variables.", "Un kit acoustique de la bibliothèque de base donne un son plus chaud."),
  action("**Accords** : **Wavetable** (preset de synthé chaud) ou **Electric**, en croches régulières (la fameuse « grille »). Ajoute un **Chorus-Ensemble** ou **Phaser-Flanger**.",
    "Dans Phaser-Flanger, choisis le mode Phaser et un Rate lent (autour de 0,3 Hz)."),
  action("**Basse** : instrument mono, suis ton groove. Ajoute un peu de **Saturator** pour la chaleur.", "Un peu suffit : Drive autour de 3 ou 4 dB."),
  action("**Mélodie** : synthé lead ou **Operator**, réverbération et **Echo** (1/4 pointée) pour l'espace. Chante-la d'abord avec la voix pour trouver la phrase.", "Une mélodie qui se chante est une bonne mélodie."),
  action("**Retours** : crée deux pistes de retour (Return tracks), **Reverb** (longue) et **Echo** (rythmique). Envoie-leur un peu de chaque piste avec les départs (Sends). L'espace se construit ici.", "Ctrl+Alt+T crée une piste de retour."),
  quiz('À quoi servent les **pistes de retour** ?', ["Partager la même réverbération entre plusieurs pistes", 'Changer la tonalité', 'Couper le kick'], 0, "Un retour permet d'avoir une seule réverbération pour tout le morceau, ce qui crée de la cohésion."),
]);

const indie4 = L('st-indie-04', 'Mission : un couplet et un refrain en 8 mesures', 'Quatre mesures calmes, quatre mesures ouvertes.', 18, 70, [
  text('Le cahier des charges',
    "**8 mesures**, **110 bpm**, **Do majeur**. Mesures 1 à 4 : couplet sur **vi – IV – I – V**, léger. Mesures 5 à 8 : refrain sur **I – V – vi – IV**, plus plein, avec une mélodie plus haute."),
  action("Atelier de Maestro, style **Pop**, Do majeur. Génère 4 mesures, puis 8, jusqu'à tomber sur vi – IV – I – V et I – V – vi – IV. Essaie aussi le style **Indie psyché** pour une couleur plus rêveuse.", "Utilise le bouton de mélodie pour avoir une idée."),
  action("Couplet (m. 1 à 4) : **accords** en croches douces, basse, batterie légère (kick + charleston, pas de caisse claire)."),
  action("Refrain (m. 5 à 8) : ajoute la **caisse claire**, double la **basse**, passe la mélodie une **octave plus haut**. Monte le départ vers la piste de retour de réverbération."),
  action("Mesure 4 : petite **transition** (fill de batterie ou silence d'une croche) pour marquer le passage."),
  action("Ajoute une **couleur** : un accord emprunté (**iv**) à la mesure 7, comme dans la leçon précédente. Écoute l'effet."),
  action("Repères (locators) : « couplet » (m. 1) et « refrain » (m. 5)."),
]);

// ───────────────────────── Chapitres

export const STYLE_REGIONS: Chapter[] = [
  { id: 'st-epic', space: 'atelier', title: 'Cinématique et trailer', subtitle: 'Cordes en ostinato, cuivres, percussions et montée en trois actes.', lessons: [epic1, epic2, epic3, epic4] },
  { id: 'st-orchelectro', space: 'atelier', title: 'Électro orchestrale', subtitle: 'Arpèges, cordes et kick : la rencontre du classique et du dancefloor.', lessons: [orch1, orch2, orch3, orch4] },
  { id: 'st-house', space: 'atelier', title: 'Électro et house', subtitle: 'Kick à quatre temps, stabs sur les contretemps, side-chain et filtres.', lessons: [house1, house2, house3, house4] },
  { id: 'st-glitch', space: 'atelier', title: 'Glitch-hop et électro-funk', subtitle: 'Swing, basses qui parlent et samples découpés.', lessons: [glitch1, glitch2, glitch3, glitch4] },
  { id: 'st-jazz', space: 'atelier', title: 'Jazz fusion', subtitle: 'Accords de septième, walking bass et Rhodes qui respire.', lessons: [jazz1, jazz2, jazz3, jazz4] },
  { id: 'st-indie', space: 'atelier', title: 'Indie pop', subtitle: 'Quatre accords, une mélodie chantante et de belles textures.', lessons: [indie1, indie2, indie3, indie4] },
];
