import type { Chapter, Lesson } from '../types';

const MANUAL = 'https://www.ableton.com/en/manual/';

const l1: Lesson = {
  id: 'ab-1-01', title: 'Visite guidée de la fenêtre', summary: 'Repère le navigateur, les deux vues, la vue détail et la barre de contrôle.',
  minutes: 8, xp: 30,
  steps: [
    { kind: 'text', title: 'Pas de panique', body: 'Live a l\'air chargé, mais tout tient en **quatre zones**. En haut, la **Control Bar** (tempo, lecture, métronome). À gauche, le **Browser** (navigateur) : tes sons et instruments. Au centre, la vue **Session** ou **Arrangement**. En bas, la vue **Clip / Device** où l\'on édite.\n\nOn va les visiter une par une. Rien ne peut casser.' },
    { kind: 'action', instruction: 'Ouvre Ableton Live 12 et crée un nouveau Live Set. Repère en haut la **Control Bar** : tu y vois le tempo (120 par défaut) et le bouton Play.', shortcut: 'Ctrl+N', hint: 'Si Live te montre un set de démarrage, c\'est bon aussi : le principe est le même.' },
    { kind: 'action', instruction: 'Appuie sur `Tab` plusieurs fois. Tu bascules entre la vue **Session** (grille de clips) et la vue **Arrangement** (timeline). Termine en vue Session.', shortcut: 'Tab' },
    { kind: 'action', instruction: 'Masque puis réaffiche le **Browser** à gauche. C\'est ta bibliothèque de sons : cache-la quand tu as besoin de place.', shortcut: 'Ctrl+Alt+B' },
    { kind: 'action', instruction: 'Clique sur une piste, puis regarde le panneau du bas. Avec `Shift+Tab`, tu passes de la vue **Clip** à la vue **Device**.', shortcut: 'Shift+Tab', hint: 'Si le bas est vide, clique sur le nom d\'une piste ou sur un clip.' },
    { kind: 'quiz', question: 'Quelle touche bascule entre Session et Arrangement ?', choices: ['Espace', 'Tab', 'Entrée', 'F9'], answer: 1, explain: '`Tab` : c\'est le raccourci le plus utile de Live.' },
    { kind: 'quiz', question: 'Où trouve-t-on les instruments et les sons ?', choices: ['Dans la Control Bar', 'Dans le Browser', 'Dans l\'Overview'], answer: 1, explain: 'Le **Browser** (à gauche) contient tous tes sons, instruments et effets.' },
    { kind: 'link', title: 'Manuel officiel : les concepts de Live', url: MANUAL + 'live-concepts/', note: 'Le chapitre 3 présente la Control Bar, le Browser et les vues. Lis juste les titres pour te repérer.' },
  ],
  unlocksCards: ['sc-toggle-view', 'sc-browser', 'sc-clip-device', 'sc-new', 'sc-fullscreen'],
};

const l2: Lesson = {
  id: 'ab-1-02', title: 'La vue Session : clips et scènes', summary: 'Lance des clips, des scènes, arrête tout.',
  minutes: 8, xp: 30,
  steps: [
    { kind: 'text', title: 'Un jeu de briques', body: 'La vue **Session** est une grille. Chaque **colonne** est une piste. Chaque case est un **clip** (une idée musicale). Chaque **ligne** est une **scène**.\n\nLancer une scène, c\'est lancer tous les clips de la ligne ensemble. C\'est l\'outil rêvé pour tester des idées, façon DJ.' },
    { kind: 'action', instruction: 'En vue Session, double-clique sur une case vide d\'une piste MIDI pour créer un clip vide. Ou sélectionne la case et appuie sur `Ctrl+Shift+M`.', shortcut: 'Ctrl+Shift+M', hint: 'Si tu n\'as pas de piste MIDI, crée-en une avec `Ctrl+Shift+T`.' },
    { kind: 'action', instruction: 'Lance un clip : clique sur son petit triangle, ou sélectionne-le et appuie sur `Entrée`.', shortcut: 'Entrée' },
    { kind: 'action', instruction: 'Clique sur le bouton triangle d\'une **scène** (colonne de droite) pour lancer toute la ligne. Arrête un clip avec le petit carré de la piste.' },
    { kind: 'liveCheck', check: { type: 'playing' }, instruction: 'Lance et arrête la lecture globale avec la barre d\'espace.', shortcut: 'Espace' },
    { kind: 'quiz', question: 'Une scène, c\'est quoi ?', choices: ['Une colonne de clips', 'Une ligne de clips lancés ensemble', 'Un plugin'], answer: 1, explain: 'Une scène est une **ligne** : un clic lance tous ses clips.' },
    { kind: 'link', title: 'Manuel officiel : la vue Session', url: MANUAL + 'session-view/', note: 'Regarde les sections 7.1 (clips) et 7.2 (pistes et scènes).' },
  ],
  unlocksCards: ['sc-play-stop', 'sc-launch', 'sc-new-midi-clip', 'sc-new-scene'],
};

const l3: Lesson = {
  id: 'ab-1-03', title: 'La vue Arrangement : la timeline', summary: 'Le morceau posé de gauche à droite, mesure après mesure.',
  minutes: 7, xp: 30,
  steps: [
    { kind: 'text', title: 'Du jeu au morceau', body: 'La vue **Arrangement** est une timeline : le temps va de gauche à droite. C\'est là que ton morceau prend sa forme finale : intro, couplet, drop, outro.\n\nLes deux vues partagent les mêmes pistes. On teste en **Session**, on construit en **Arrangement**.' },
    { kind: 'action', instruction: 'Appuie sur `Tab` pour passer en vue Arrangement. Repère la règle des mesures en haut et les pistes à gauche.', shortcut: 'Tab' },
    { kind: 'action', instruction: 'Zoome et dézoome sur la timeline avec `+` et `-`.', shortcut: '+  /  -', hint: 'Clique d\'abord dans la timeline pour qu\'elle ait le focus.' },
    { kind: 'action', instruction: 'Lance la lecture avec `Espace`, arrête, puis reviens au début avec `Home`.', shortcut: 'Home' },
    { kind: 'quiz', question: 'Quelle vue sert à construire la structure finale du morceau ?', choices: ['Session', 'Arrangement'], answer: 1, explain: 'La timeline de l\'**Arrangement** montre l\'ordre complet du morceau.' },
    { kind: 'link', title: 'Manuel officiel : la vue Arrangement', url: MANUAL + 'arrangement-view/', note: 'Section 6.2 : navigation et zoom. Survole juste les titres.' },
  ],
  unlocksCards: ['sc-home', 'sc-zoom-in', 'sc-zoom-out', 'sc-zoom-selection', 'sc-overview'],
};

const l4: Lesson = {
  id: 'ab-1-04', title: 'Le navigateur : trouver des sons', summary: 'Parcourir, prévisualiser, glisser un instrument.',
  minutes: 8, xp: 30,
  steps: [
    { kind: 'text', title: 'Ta boîte à sons', body: 'Le **Browser** classe tout par catégories : **Sounds** (presets prêts à jouer), **Drums**, **Instruments**, **Audio Effects**, **MIDI Effects**, **Packs**… Avec Live 12 Suite, tu as accès à beaucoup d\'instruments.\n\nUn clic sur un son et tu peux l\'écouter avant de le charger.' },
    { kind: 'action', instruction: 'Dans le Browser, clique sur la catégorie **Instruments**, puis ouvre le dossier **Wavetable** ou **Operator**. Clique sur un preset pour le prévisualiser (le bouton casque en bas du Browser doit être activé).', hint: 'Si tu n\'entends rien, vérifie que le bouton de pré-écoute (casque) est allumé.' },
    { kind: 'action', instruction: 'Utilise la barre de recherche pour taper « piano » ou « strings ». Écoute deux ou trois résultats.', shortcut: 'Ctrl+F' },
    { kind: 'liveCheck', check: { type: 'midiTrack' }, instruction: 'Glisse un instrument sur une zone vide de la vue Session. Live crée la piste MIDI pour toi. Ou sélectionne le preset et appuie sur `Entrée`.', shortcut: 'Entrée' },
    { kind: 'action', instruction: 'Essaie le **Hot-Swap** : avec l\'instrument sélectionné, appuie sur `Q`, puis choisis un autre preset dans le Browser. Appuie encore sur `Q` pour sortir.', shortcut: 'Q' },
    { kind: 'quiz', question: 'À quoi sert le Hot-Swap ?', choices: ['À échanger deux pistes', 'À remplacer un son par un autre sans refaire la piste', 'À sauvegarder'], answer: 1, explain: 'Tu gardes tes notes et tu changes de son d\'un clic. Idéal pour chercher la bonne couleur.' },
  ],
  unlocksCards: ['sc-search', 'sc-hotswap', 'sc-browser'],
};

const l5: Lesson = {
  id: 'ab-1-05', title: 'Piste MIDI + Launchkey', summary: 'Branche ton Launchkey 37 MK4 et joue ton premier son.',
  minutes: 12, xp: 40,
  steps: [
    { kind: 'text', title: 'Brancher le clavier', body: 'Le Launchkey MK4 s\'intègre à Live : pads qui lancent des clips, potards sur les réglages. Il faut juste le déclarer une fois dans les réglages.\n\nAvant ça : branche-le en USB et installe le **pilote USB Novation** (page Downloads du Launchkey MK4 sur le site de Novation).' },
    { kind: 'action', instruction: 'Ouvre les réglages : menu **Options > Settings** (en français : Options > Préférences), onglet **Link, Tempo & MIDI**.', shortcut: 'Ctrl+,' },
    { kind: 'action', instruction: 'Dans **Control Surface**, choisis **Launchkey MK4**. Pour **Input** et **Output**, choisis les ports DAW : ils s\'appellent « (Port 2) » ou « MIDIIN2 (LKMK4 MIDI) » / « MIDIOUT2 (LKMK4 MIDI) » selon ton ordinateur.', hint: 'Ne choisis pas le port principal (Port 1) pour le control surface : il sert à jouer des notes.' },
    { kind: 'action', instruction: 'Dans le tableau des ports, règle **Track**, **Sync** et **Remote** comme Novation le recommande : entrées MIDI et DAW : Track **On**, Sync **Off**, Remote **On**. Sortie MIDI : Track **On**, Sync **On**, Remote **On**. Sortie DAW : Track **On**, Sync **Off**, Remote **On**.', hint: 'Laisse **MPE** désactivé sur les entrées, sinon une piste ne répondra plus à un seul canal MIDI.' },
    { kind: 'action', instruction: 'Vérifie : maintiens `Shift` sur le Launchkey. Les pads DAW, Plugin, Mixer, Sends et Transport doivent s\'allumer. En vue Session, un cadre rouge apparaît autour des clips contrôlés.', hint: 'Rien ne s\'allume ? Vérifie le firmware avec Novation Components et redémarre Live.' },
    { kind: 'liveCheck', check: { type: 'midiTrack' }, instruction: 'Crée une piste MIDI (`Ctrl+Shift+T`), glisse-y un instrument (Wavetable, Piano…). Clique sur le nom de la piste puis joue sur ton clavier : le son sort !', shortcut: 'Ctrl+Shift+T', hint: 'Pas de son ? Vérifie que la piste est sélectionnée, et le volume de la piste. En dernier recours : Settings > Audio.' },
    { kind: 'quiz', question: 'Où règle-t-on le Control Surface dans Live 12 sous Windows ?', choices: ['Options > Settings > Link, Tempo & MIDI', 'File > Export', 'View > Browser'], answer: 0, explain: 'Onglet **Link, Tempo & MIDI** : Control Surface, puis ports Input et Output.' },
    { kind: 'link', title: 'Novation : Launchkey MK4 avec Ableton Live', url: 'https://support.novationmusic.com/hc/en-gb/articles/20212269909522', note: 'La procédure officielle de Novation, avec les réglages Track / Sync / Remote. Compare avec ton écran.' },
  ],
  unlocksCards: ['sc-new-midi-track', 'sc-settings', 'lk-setup', 'lk-shift-check', 'lk-pads-daw', 'lk-knobs-modes'],
};

const l6: Lesson = {
  id: 'ab-1-06', requires: ['kb-1-03'], title: 'Enregistrer un clip MIDI', summary: 'Armer, métronome, compte à rebours, jouer, enregistrer.',
  minutes: 9, xp: 35,
  steps: [
    { kind: 'text', title: 'Ton jeu devient un clip', body: 'Enregistrer en MIDI, ce n\'est pas enregistrer du son : ce sont tes **notes** (quelle touche, quand, à quelle force). Tu pourras les corriger après, sans jamais rejouer.\n\nIl faut trois choses : une piste **armée**, un **instrument**, et le bouton d\'enregistrement.' },
    { kind: 'liveCheck', check: { type: 'armed' }, instruction: 'Sélectionne ta piste MIDI et arme-la avec le bouton **Arm** (le rond en bas de la piste) ou la touche `C`.', shortcut: 'C' },
    { kind: 'liveCheck', check: { type: 'metronome', on: true }, instruction: 'Active le **métronome** dans la Control Bar. À côté, règle le **compte à rebours** (count-in) sur 1 mesure.', shortcut: 'O', hint: 'Le métronome est le petit symbole de pulsation à côté de Play. Le menu déroulant voisin règle le count-in.' },
    { kind: 'action', instruction: 'En vue Session, clique sur le bouton **Session Record** (rond dans la Control Bar) ou sur le bouton d\'enregistrement du clip vide, puis joue 4 mesures. Appuie encore sur Session Record pour passer en lecture.', shortcut: 'Ctrl+Shift+F9', hint: 'Si Live se lance immédiatement, c\'est normal : la quantification globale cale le départ sur la mesure.' },
    { kind: 'action', instruction: 'Lis ton clip, puis annule si tu veux recommencer.', shortcut: 'Ctrl+Z' },
    { kind: 'text', title: 'Joué avant d\'avoir appuyé sur record ?', body: 'Live a une fonction géniale : **Capture MIDI**. Si tu as joué une belle idée sans enregistrer, clique sur le bouton **Capture MIDI** dans la Control Bar. Live récupère ce que tu viens de jouer.' },
    { kind: 'quiz', question: 'À quoi sert le bouton Capture MIDI ?', choices: ['À exporter en MP3', 'À récupérer ce que tu viens de jouer sans avoir lancé l\'enregistrement', 'À couper le métronome'], answer: 1, explain: 'Capture MIDI rattrape les bonnes idées jouées « sans filet ».' },
    { kind: 'link', title: 'Manuel officiel : enregistrer de nouveaux clips', url: MANUAL + 'recording-new-clips/', note: 'Sections Session View, Arrangement View, Count-In et Capture MIDI.' },
  ],
  unlocksCards: ['sc-arm', 'sc-metronome', 'sc-record', 'sc-record-session', 'lk-capture'],
};

const l7: Lesson = {
  id: 'ab-1-07', requires: ['kb-1-04'], title: 'Le piano roll : bases', summary: 'Dessiner, déplacer, supprimer des notes.',
  minutes: 9, xp: 35,
  steps: [
    { kind: 'text', title: 'Le piano roll', body: 'Double-clique sur un clip MIDI : en bas s\'ouvre le **MIDI Note Editor**, le fameux piano roll. L\'axe vertical = la hauteur de note. L\'axe horizontal = le temps. Chaque rectangle est une note.' },
    { kind: 'action', instruction: 'Ouvre ton clip MIDI (double-clic). Double-clique dans la grille pour poser une note. Double-clique sur la note pour la supprimer.' },
    { kind: 'action', instruction: 'Active le **mode dessin** (Draw Mode) avec `B`. Clique-glisse pour dessiner plusieurs notes. Dans ce mode, cliquer sur une note la supprime.', shortcut: 'B' },
    { kind: 'action', instruction: 'Coupe le mode dessin (`B`), puis glisse des notes pour les déplacer. Les flèches haut/bas transposent, gauche/droite décalent.', hint: 'Maintiens `Alt` en glissant pour ignorer l\'accrochage à la grille.' },
    { kind: 'action', instruction: 'Sélectionne tout (`Ctrl+A`), puis duplique (`Ctrl+D`) pour doubler ton motif.', shortcut: 'Ctrl+D' },
    { kind: 'action', instruction: 'Teste `F` pour n\'afficher que les notes utilisées (Fold), et `K` pour surligner la gamme.', shortcut: 'F' },
    { kind: 'quiz', question: 'Dans le mode dessin, que fait un clic sur une note existante ?', choices: ['Elle est jouée', 'Elle est supprimée', 'Elle est dupliquée'], answer: 1, explain: 'En Draw Mode, un clic sur une note la supprime. Hors Draw Mode, il faut double-cliquer.' },
    { kind: 'link', title: 'Manuel officiel : éditer du MIDI', url: MANUAL + 'editing-midi/', note: 'Section 10.4 sur le MIDI Note Editor : ajouter, déplacer, supprimer des notes.' },
  ],
  unlocksCards: ['sc-draw-mode', 'sc-select-all', 'sc-duplicate', 'sc-delete', 'sc-ignore-grid', 'sc-fold-notes', 'sc-highlight-scale'],
};

const l8: Lesson = {
  id: 'ab-1-08', requires: ['kb-1-03'], title: 'Tempo, métronome, boucle, quantize', summary: 'Régler la vitesse, boucler, remettre les notes en place.',
  minutes: 8, xp: 30,
  steps: [
    { kind: 'text', title: 'Le temps, c\'est la base', body: 'Le **tempo** (BPM) se règle dans la Control Bar. Électro épique : 100-128 BPM. Ambiances de film : 70-90. Le **métronome** t\'aide à rester dans le temps, et la **boucle** fait tourner une zone en continu pour travailler dessus.' },
    { kind: 'liveCheck', check: { type: 'tempo', bpm: 110 }, instruction: 'Dans la Control Bar, clique sur le tempo, tape `110` puis `Entrée`. Écoute la différence.' },
    { kind: 'action', instruction: 'Active/coupe le métronome avec `O`.', shortcut: 'O' },
    { kind: 'action', instruction: 'Dans le piano roll, sélectionne toutes les notes et appuie sur `Ctrl+U` : elles se calent sur la grille. C\'est la **quantification**.', shortcut: 'Ctrl+U', hint: '`Ctrl+Shift+U` ouvre les réglages (taille de la grille, force de quantification).' },
    { kind: 'action', instruction: 'En vue Arrangement, sélectionne une zone dans la règle et appuie sur `Ctrl+L` pour la transformer en boucle. Relance avec `Espace`.', shortcut: 'Ctrl+L' },
    { kind: 'quiz', question: 'Que fait la quantification ?', choices: ['Elle baisse le volume', 'Elle cale les notes sur la grille rythmique', 'Elle change la tonalité'], answer: 1, explain: 'Les notes jouées un peu à côté reviennent pile sur les temps.' },
  ],
  unlocksCards: ['sc-quantize', 'sc-quantize-settings', 'sc-loop-brace', 'sc-select-loop', 'lk-transport'],
};

const l9: Lesson = {
  id: 'ab-1-09', title: 'Sauvegarder et organiser', summary: 'Ne jamais perdre un morceau : Live Set, projet, Collect All and Save.',
  minutes: 7, xp: 25,
  steps: [
    { kind: 'text', title: 'Un projet, c\'est un dossier', body: 'Quand tu enregistres, Live crée un **Project** : un dossier qui contient ton **Live Set** (fichier .als) et tes samples enregistrés. Garde ce dossier ensemble : déplace-le tel quel, ne jette pas ses sous-dossiers.' },
    { kind: 'action', instruction: 'Enregistre ton set : `Ctrl+S`. Choisis un dossier clair (par exemple « Musique/Maestro ») et un nom comme « Boucle-epique-01 ».', shortcut: 'Ctrl+S' },
    { kind: 'action', instruction: 'Menu **File > Save Live Set As...** pour garder une version (« v2 »).', shortcut: 'Ctrl+Shift+S' },
    { kind: 'action', instruction: 'Menu **File > Collect All and Save** : Live copie dans ton projet les sons venus d\'ailleurs, pour que le projet marche sur n\'importe quel ordinateur.', hint: 'Une fenêtre te propose de choisir quels emplacements copier. Pas besoin de copier les Packs de Live.' },
    { kind: 'action', instruction: 'Renomme ta piste (`Ctrl+R`) avec un vrai nom : « Drums », « Accords ».', shortcut: 'Ctrl+R' },
    { kind: 'quiz', question: 'À quoi sert Collect All and Save ?', choices: ['À exporter en MP3', 'À copier les fichiers externes dans le projet', 'À fermer Live'], answer: 1, explain: 'Il rassemble les samples externes dans le dossier du projet.' },
    { kind: 'link', title: 'Manuel officiel : gérer fichiers et sets', url: MANUAL + 'managing-files-and-sets/', note: 'Cherche « Collect All and Save » et la structure d\'un Project.' },
  ],
  unlocksCards: ['sc-save', 'sc-save-as', 'sc-open', 'sc-rename', 'sc-export'],
};

const l10: Lesson = {
  id: 'ab-1-10', requires: ['kb-1-08'], title: 'Mini-projet : ta première boucle', summary: '4 mesures de batterie et d\'accords, en Session puis en Arrangement.',
  minutes: 12, xp: 50,
  steps: [
    { kind: 'text', title: 'À toi de jouer', body: 'On assemble tout. Objectif : une boucle de **4 mesures** avec une batterie (Drum Rack) et des accords. Style libre : électro à la Justice (kick ferme, accords saturés) ou épique (accords amples, pas lents).' },
    { kind: 'liveCheck', check: { type: 'midiTrack' }, instruction: 'Crée une piste MIDI (`Ctrl+Shift+T`) et charge un **Drum Rack** depuis **Drums** dans le Browser (par exemple un kit « 909 » ou « 808 »). Renomme la piste « Drums ».', shortcut: 'Ctrl+Shift+T' },
    { kind: 'action', instruction: 'Crée un clip de 4 mesures dans le slot (sélectionne-le, `Ctrl+Shift+M`), puis dessine un kick sur chaque temps avec `B`. Ajoute un clap ou une caisse claire sur les temps 2 et 4, et des hi-hats sur les croches.', shortcut: 'B', hint: 'Dans un Drum Rack, chaque pad correspond à une note : C1 pour le kick en général. Clique sur un pad pour l\'entendre.' },
    { kind: 'action', instruction: 'Crée une deuxième piste MIDI avec un instrument d\'accords (piano, pad, cordes). Enregistre ou dessine **4 accords** : un par mesure.', hint: 'Idée simple : Am, F, C, G. Joue-les au Launchkey avec le métronome.' },
    { kind: 'action', instruction: 'Ajuste la longueur des clips à 4 mesures, boucle activée, et lance les deux clips ensemble avec une scène. Quantifie si besoin (`Ctrl+U`).', shortcut: 'Ctrl+U' },
    { kind: 'action', instruction: 'Duplique ta scène (`Ctrl+D`) pour en avoir une deuxième. Dans l\'une, mute le kick : ça fera un break.', shortcut: 'Ctrl+D' },
    { kind: 'action', instruction: 'Pose-le en Arrangement : appuie sur le bouton Arrangement Record (`F9`), puis lance tes scènes l\'une après l\'autre. Live enregistre ton « jeu » dans la timeline. Arrête-toi, appuie sur `Tab` pour voir le résultat.', shortcut: 'F9', hint: 'Pour revenir en arrière, `F10` (Back to Arrangement). Sauvegarde avec `Ctrl+S` !' },
    { kind: 'action', instruction: 'Sauvegarde : `Ctrl+S`, puis **Collect All and Save** si tu as utilisé des sons externes.', shortcut: 'Ctrl+S' },
    { kind: 'quiz', question: 'Quel est le meilleur flux de travail pour construire un morceau ?', choices: ['Tout faire directement en Arrangement', 'Tester les idées en Session, puis poser la structure en Arrangement', 'Seulement la vue Session'], answer: 1, explain: 'La Session sert à explorer librement, l\'Arrangement à fixer la structure.' },
  ],
  unlocksCards: ['sc-new-audio-track', 'sc-group', 'sc-ungroup', 'sc-split', 'sc-consolidate', 'sc-back-to-arr', 'sc-computer-keyboard', 'sc-copy', 'sc-paste', 'sc-cut', 'sc-undo', 'sc-redo', 'sc-solo', 'sc-fold', 'lk-pads-drum', 'lk-scene-launch'],
};

export const abletonChapter1: Chapter = {
  id: 'ab-1', space: 'ableton', title: 'Découvrir Live', subtitle: 'Ta première boucle, de la fenêtre à la timeline.',
  lessons: [l1, l2, l3, l4, l5, l6, l7, l8, l9, l10],
};
