import type { Chapter, Lesson } from '../types';

// Manuel officiel en français (le PDF FR est aussi dans les fichiers du projet).
const MANUAL = 'https://www.ableton.com/fr/manual/';

const l1: Lesson = {
  id: 'ab-1-01', title: 'Visite guidée de la fenêtre', summary: 'Repère le navigateur, les deux écrans, la zone Clip / Périphériques et la barre de contrôle.',
  minutes: 8, xp: 30,
  steps: [
    { kind: 'text', title: 'Pas de panique', body: 'Live a l\'air chargé, mais tout tient en **quatre zones**. En haut, la **barre de contrôle** (Control Bar) : tempo, lecture, métronome. À gauche, le **navigateur** (Browser) : tes sons et instruments. Au centre, l\'**écran Session** (Session View) ou l\'**écran Arrangement** (Arrangement View). En bas, la **fenêtre Clip** (Clip View) et la **fenêtre Périphériques** (Device View), où l\'on édite.\n\nDans l\'app, je te donne d\'abord le nom français du manuel, puis l\'anglais entre parenthèses. Si ton Live est en anglais, tu fais la correspondance sans effort. (La langue se change dans **Options > Réglages**, onglet **Display & Input**.)\n\nOn va tout visiter une zone après l\'autre. Rien ne peut casser.' },
    { kind: 'action', instruction: 'Ouvre Ableton Live 12 et crée un nouveau Set Live (**Fichier > Nouveau Set Live**). Repère en haut la **barre de contrôle** : tu y vois le tempo (120 par défaut) et le bouton Play.', shortcut: 'Ctrl+N', hint: 'Si Live te montre un set de démarrage, c\'est bon aussi : le principe est le même.' },
    { kind: 'action', instruction: 'Appuie sur `Tab` plusieurs fois. Tu bascules entre l\'**écran Session** (grille de clips) et l\'**écran Arrangement** (timeline). Termine en écran Session.', shortcut: 'Tab', hint: 'Rien ne bouge ? Si l\'option « Utiliser touche Tab pour naviguer » est cochée dans les Réglages (onglet Display & Input), `Tab` ne change plus d\'écran. Utilise alors `Alt+1` (Session) et `Alt+2` (Arrangement), ou le menu **Naviguer**.' },
    { kind: 'action', instruction: 'Masque puis réaffiche le **navigateur** à gauche. C\'est ta bibliothèque de sons : cache-la quand tu as besoin de place.', shortcut: 'Ctrl+Alt+B' },
    { kind: 'action', instruction: 'Clique sur une piste, puis regarde le panneau du bas. Avec `Shift+Tab`, tu passes de la **fenêtre Clip** à la **fenêtre Périphériques**.', shortcut: 'Shift+Tab', hint: 'Si le bas est vide, clique sur le nom d\'une piste ou sur un clip.' },
    { kind: 'action', instruction: 'Ouvre la **fenêtre Info** : appuie sur la touche `?` (sur ton clavier AZERTY, c\'est `Shift` + la touche `,`), ou clique sur le petit bouton en bas à gauche de Live. Puis survole n\'importe quel élément avec la souris : la fenêtre t\'explique son nom et son rôle.', shortcut: 'Shift+?', hint: 'C\'est ton meilleur ami de débutant : quand tu ne sais pas ce qu\'est un bouton, survole-le.' },
    { kind: 'action', instruction: 'Ouvre le menu **Aide** et choisis **Fenêtre Aide**. Live propose une table des matières de petites leçons interactives, intégrées au logiciel. Parcours-la : tu y reviendras quand tu auras envie d\'approfondir.' },
    { kind: 'quiz', question: 'Quelle touche bascule entre l\'écran Session et l\'écran Arrangement ?', choices: ['Espace', 'Tab', 'Entrée', 'F9'], answer: 1, explain: '`Tab` : c\'est le raccourci le plus utile de Live.' },
    { kind: 'quiz', question: 'Où trouve-t-on les instruments et les sons ?', choices: ['Dans la barre de contrôle', 'Dans le navigateur', 'Dans la Vue générale'], answer: 1, explain: 'Le **navigateur** (Browser, à gauche) contient tous tes sons, instruments et effets.' },
    { kind: 'link', title: 'Manuel officiel : les concepts de Live', url: MANUAL + 'live-concepts/', note: 'Chapitre 3 « Concepts de Live » : 3.1 La barre de contrôle, 3.3 Le navigateur, 3.6 Arrangement et Session, 3.12 Fenêtre Clip et Périphériques. Lis juste les titres pour te repérer. Pour la fenêtre Info et les leçons intégrées, vois 2.2 « Apprentissage de Live ». Le manuel complet en PDF français est aussi dans les fichiers du projet, si tu préfères chercher dedans.' },
  ],
  unlocksCards: ['sc-toggle-view', 'sc-browser', 'sc-clip-device', 'sc-new', 'sc-fullscreen', 'sc-info-view', 'sc-context-menu', 'sc-zoom-window'],
};

const l2: Lesson = {
  id: 'ab-1-02', title: 'L\'écran Session : clips et scènes', summary: 'Lance des clips, des scènes, arrête tout.',
  minutes: 8, xp: 30,
  steps: [
    { kind: 'text', title: 'Un jeu de briques', body: 'L\'**écran Session** (Session View) est une grille. Chaque **colonne** est une piste. Chaque case est un **clip** (une idée musicale). Chaque **ligne** est une **scène** (Scene).\n\nLancer une scène, c\'est lancer tous les clips de la ligne ensemble. C\'est l\'outil rêvé pour tester des idées, façon DJ.' },
    { kind: 'action', instruction: 'En écran Session, double-clique sur une case vide d\'une piste MIDI pour créer un clip vide. Ou sélectionne la case et appuie sur `Ctrl+Shift+M`.', shortcut: 'Ctrl+Shift+M', hint: 'Si tu n\'as pas de piste MIDI, crée-en une avec `Ctrl+Shift+T`.' },
    { kind: 'action', instruction: 'Lance un clip : clique sur son petit triangle, ou sélectionne-le et appuie sur `Entrée`.', shortcut: 'Entrée' },
    { kind: 'text', title: 'Pourquoi le clip attend un peu ?', body: 'Quand tu lances un clip, Live le fait souvent démarrer sur le prochain temps fort plutôt qu\'à l\'instant précis du clic. C\'est voulu : tout reste en rythme. Ce réglage s\'appelle la **quantification globale** (Global Quantization), un menu de la barre de contrôle.' },
    { kind: 'action', instruction: 'Clique sur le bouton triangle d\'une **scène** (colonne de droite) pour lancer toute la ligne. Arrête un clip avec le petit carré (bouton Stop) de sa piste.' },
    { kind: 'liveCheck', check: { type: 'playing' }, instruction: 'Lance et arrête la lecture globale avec la barre d\'espace.', shortcut: 'Espace' },
    { kind: 'quiz', question: 'Qu\'est-ce qu\'une scène dans la vue Session ?', choices: ['Une colonne de clips', 'Une ligne de clips lancés ensemble', 'Un plugin'], answer: 1, explain: 'Une scène est une **ligne** : un clic lance tous ses clips.' },
    { kind: 'link', title: 'Manuel officiel : l\'écran Session', url: MANUAL + 'session-view/', note: 'Chapitre 7 « écran Session » : 7.1 Clips d\'écran Session, 7.2 Pistes et Scènes.' },
  ],
  unlocksCards: ['sc-play-stop', 'sc-launch', 'sc-new-midi-clip', 'sc-new-scene', 'sc-capture-scene'],
};

const l3: Lesson = {
  id: 'ab-1-03', title: 'L\'écran Arrangement : la timeline', summary: 'Le morceau posé de gauche à droite, mesure après mesure.',
  minutes: 7, xp: 30,
  steps: [
    { kind: 'text', title: 'Du jeu au morceau', body: 'L\'**écran Arrangement** (Arrangement View) est une timeline : le temps va de gauche à droite. C\'est là que ton morceau prend sa forme finale : intro, couplet, drop, outro.\n\nLes deux écrans partagent les mêmes pistes. On teste en **Session**, on construit en **Arrangement**.' },
    { kind: 'action', instruction: 'Appuie sur `Tab` pour passer en écran Arrangement. Repère la règle des mesures en haut et les pistes à gauche.', shortcut: 'Tab' },
    { kind: 'action', instruction: 'Zoome et dézoome sur la timeline avec `+` et `-`.', shortcut: '+  /  -', hint: 'Clique d\'abord dans la timeline pour qu\'elle ait le focus.' },
    { kind: 'action', instruction: 'Lance la lecture avec `Espace`, arrête, puis reviens au début avec `Début` (Home).', shortcut: 'Home' },
    { kind: 'action', instruction: 'Affiche la **Vue générale** (Overview) : la bande miniature qui montre tout ton morceau d\'un coup d\'œil. Clique dedans pour te déplacer vite dans la timeline.', shortcut: 'Ctrl+Alt+O' },
    { kind: 'quiz', question: 'Quel écran sert à construire la structure finale du morceau ?', choices: ['Session', 'Arrangement'], answer: 1, explain: 'La timeline de l\'**écran Arrangement** montre l\'ordre complet du morceau.' },
    { kind: 'link', title: 'Manuel officiel : l\'écran Arrangement', url: MANUAL + 'arrangement-view/', note: 'Chapitre 6 « écran Arrangement » : 6.1 Agencement de l\'écran, 6.2 Navigation et zoom, 6.3 Transport et lecture. Survole juste les titres.' },
  ],
  unlocksCards: ['sc-home', 'sc-zoom-in', 'sc-zoom-out', 'sc-zoom-selection', 'sc-overview', 'sc-continue'],
};

const l4: Lesson = {
  id: 'ab-1-04', title: 'Le navigateur : trouver des sons', summary: 'Parcourir, prévisualiser, glisser un instrument.',
  minutes: 9, xp: 30,
  steps: [
    { kind: 'text', title: 'Ta boîte à sons', body: 'Le **navigateur** (Browser) classe tout par catégories : **Sons** (Sounds, presets prêts à jouer), **Batteries** (Drums), **Instruments**, **Effets audio**, **Effets MIDI**… Tes Packs installés se trouvent dans la section **Places**. Avec Live 12 Suite, tu as accès à beaucoup d\'instruments.\n\nUn clic sur un son et tu peux l\'écouter avant de le charger.' },
    { kind: 'action', instruction: 'Dans le navigateur, clique sur la catégorie **Instruments**, puis ouvre le dossier **Wavetable** ou **Operator**. Clique sur un preset pour le prévisualiser (le bouton **Pré-écoute**, en bas du navigateur, doit être activé).', hint: 'Si tu n\'entends rien, vérifie que le bouton de pré-écoute (icône de casque) est allumé.' },
    { kind: 'action', instruction: 'Pré-écoute sans toucher au bouton : sélectionne un son et appuie sur `Shift+Entrée` (ou sur la flèche vers le bas). Avec les flèches haut et bas, tu défiles dans la liste en écoutant chaque son.', shortcut: 'Shift+Entrée', hint: 'Quand la lecture tourne, Live lance la pré-écoute au début de la mesure suivante, pour que le son s\'intègre à ton projet. Le bouton **Raw** le joue au tempo d\'origine, tout de suite.' },
    { kind: 'action', instruction: 'Utilise la barre de recherche pour taper « piano » ou « strings ». Écoute deux ou trois résultats.', shortcut: 'Ctrl+F' },
    { kind: 'liveCheck', check: { type: 'midiTrack' }, instruction: 'Glisse un instrument sur une zone vide de l\'écran Session. Live crée la piste MIDI pour toi. Ou sélectionne le preset et appuie sur `Entrée`.', shortcut: 'Entrée' },
    { kind: 'action', instruction: 'Essaie le **Remplacement à chaud** (Hot-Swap) : avec l\'instrument sélectionné, appuie sur `Q`, puis choisis un autre preset dans le navigateur. Appuie encore sur `Q` pour sortir.', shortcut: 'Q' },
    { kind: 'quiz', question: 'À quoi sert le Remplacement à chaud (Hot-Swap) ?', choices: ['À échanger deux pistes', 'À remplacer un son par un autre sans refaire la piste', 'À sauvegarder'], answer: 1, explain: 'Tu gardes tes notes et tu changes de son d\'un clic. Idéal pour chercher la bonne couleur.' },
    { kind: 'link', title: 'Manuel officiel : le navigateur', url: MANUAL, note: 'Ouvre le chapitre 4 dans la table des matières du manuel. Sections utiles : 4.2 Barre de recherche, 4.6 Catégories, 4.9 Pré-écoute de fichiers, 4.10 Mode remplacement à chaud, 4.11 Ajout de contenu du navigateur dans un Set.' },
  ],
  unlocksCards: ['sc-search', 'sc-hotswap', 'sc-browser', 'sc-preview'],
};

const l5: Lesson = {
  id: 'ab-1-05', title: 'Piste MIDI + Launchkey', summary: 'Branche ton Launchkey 37 MK4 et joue ton premier son.',
  minutes: 12, xp: 40,
  steps: [
    { kind: 'text', title: 'Brancher le clavier', body: 'Le Launchkey MK4 s\'intègre à Live : pads qui lancent des clips, potards sur les réglages. Il faut juste le déclarer une fois dans les **Réglages** (Settings).\n\nAvant ça : branche-le en USB et installe le **pilote USB Novation** (page Downloads du Launchkey MK4 sur le site de Novation).' },
    { kind: 'action', instruction: 'Ouvre les Réglages : menu **Options > Réglages** (Settings), onglet **Link, Tempo & MIDI**.', shortcut: 'Ctrl+,' },
    { kind: 'action', instruction: 'Dans la colonne **Surface de contrôle** (Control Surface), choisis **Launchkey MK4**. Pour **Entrée** (Input) et **Sortie** (Output), choisis les ports DAW : ils s\'appellent « (Port 2) » ou « MIDIIN2 (LKMK4 MIDI) » / « MIDIOUT2 (LKMK4 MIDI) » selon ton ordinateur.', hint: 'Ne choisis pas le port principal (Port 1) pour la surface de contrôle : il sert à jouer des notes.' },
    { kind: 'action', instruction: 'Dans le tableau des ports, règle **Track**, **Sync** et **Remote** comme Novation le recommande : entrées MIDI et DAW : Track **On**, Sync **Off**, Remote **On**. Sortie MIDI : Track **On**, Sync **On**, Remote **On**. Sortie DAW : Track **On**, Sync **Off**, Remote **On**.', hint: 'Laisse **MPE** désactivé sur les entrées, sinon une piste ne répondra plus à un seul canal MIDI.' },
    { kind: 'action', instruction: 'Vérifie : maintiens `Shift` sur le Launchkey. Les pads DAW, Plugin, Mixer, Sends et Transport doivent s\'allumer. En écran Session, un cadre rouge apparaît autour des clips contrôlés.', hint: 'Rien ne s\'allume ? Vérifie le firmware avec Novation Components et redémarre Live.' },
    { kind: 'liveCheck', check: { type: 'midiTrack' }, instruction: 'Crée une piste MIDI (`Ctrl+Shift+T`), glisse-y un instrument (Wavetable, Piano…). Clique sur le nom de la piste puis joue sur ton clavier : le son sort !', shortcut: 'Ctrl+Shift+T', hint: 'Pas de son ? Vérifie que la piste est sélectionnée, et le volume de la piste. En dernier recours : Réglages, onglet Audio.' },
    { kind: 'text', title: 'Maestro et Live en même temps', body: 'Sous Windows, un clavier MIDI ne parle souvent qu\'à **un seul logiciel à la fois**. Si Maestro tient le Launchkey, Live ne reçoit plus tes notes (et inversement).\n\nEn bas à gauche de Maestro, le bouton **Laisser le clavier à Live** lui rend la main ; **Reprendre le clavier** le récupère pour les exercices. Si Maestro affiche « Launchkey occupé », c\'est que Live l\'a déjà pris : tout va bien.' },
    { kind: 'quiz', question: 'Où règle-t-on la surface de contrôle dans Live 12 sous Windows ?', choices: ['Options > Réglages > Link, Tempo & MIDI', 'Fichier > Exporter Audio/Vidéo', 'Affichage > Navigateur'], answer: 0, explain: 'Onglet **Link, Tempo & MIDI** des Réglages : surface de contrôle, puis ports Entrée et Sortie.' },
    { kind: 'link', title: 'Novation : Launchkey MK4 avec Ableton Live', url: 'https://support.novationmusic.com/hc/en-gb/articles/20212269909522', note: 'La procédure officielle de Novation, avec les réglages Track / Sync / Remote. Compare avec ton écran.' },
    { kind: 'link', title: 'Manuel officiel : télécommande MIDI', url: MANUAL + 'midi-and-key-remote-control/', note: 'Chapitre 33 « Télécommande par MIDI et par touche » : 33.1 Télécommande par MIDI, 33.1.2 Configuration manuelle d\'une surface de contrôle. Utile si ton contrôleur n\'apparaît pas dans la liste.' },
  ],
  unlocksCards: ['sc-new-midi-track', 'sc-settings', 'lk-setup', 'lk-shift-check', 'lk-pads-daw', 'lk-knobs-modes', 'sc-inout'],
};

const l6: Lesson = {
  id: 'ab-1-06', requires: ['kb-1-03'], title: 'Enregistrer un clip MIDI', summary: 'Armer, métronome, décompte, jouer, enregistrer.',
  minutes: 9, xp: 35,
  steps: [
    { kind: 'text', title: 'Ton jeu devient un clip', body: 'Enregistrer en MIDI, ce n\'est pas enregistrer du son : ce sont tes **notes** (quelle touche, quand, à quelle force). Tu pourras les corriger après, sans jamais rejouer.\n\nIl faut trois choses : une piste **armée**, un **instrument**, et le bouton d\'enregistrement.' },
    { kind: 'liveCheck', check: { type: 'armed' }, instruction: 'Sélectionne ta piste MIDI et arme-la avec le bouton **Armer** (Arm, le rond en bas de la piste) ou la touche `C`.', shortcut: 'C' },
    { kind: 'liveCheck', check: { type: 'metronome', on: true }, instruction: 'Active le **métronome** dans la barre de contrôle. Juste à côté, la petite flèche ouvre le menu du métronome : règle-y le **décompte** (Count-In) sur 1 mesure, pour avoir le temps de te préparer.', shortcut: 'O', hint: 'Le métronome est le petit symbole de pulsation à côté de Play. Pendant le décompte, la barre de contrôle affiche des valeurs négatives, puis l\'enregistrement démarre en 1.1.1.' },
    { kind: 'action', instruction: 'En écran Session, clique sur le bouton **Enregistrement de Session** (Session Record, le rond de la barre de contrôle) ou sur le bouton d\'enregistrement du clip vide, puis joue 4 mesures. Appuie encore sur Enregistrement de Session pour passer en lecture.', shortcut: 'Ctrl+Shift+F9', hint: 'Si Live se lance immédiatement, c\'est normal : la quantification globale cale le départ sur la mesure.' },
    { kind: 'action', instruction: 'Lis ton clip, puis annule si tu veux recommencer.', shortcut: 'Ctrl+Z' },
    { kind: 'text', title: 'Joué avant d\'avoir appuyé sur record ?', body: 'Live a une fonction géniale : **Capture MIDI**. Si tu as joué une belle idée sans enregistrer, clique sur le bouton **Capture MIDI** de la barre de contrôle (ou `Ctrl+Shift+C`). Live récupère ce que tu viens de jouer sur la piste armée.\n\nAstuce : dans un Set vide, Live règle même le tempo d\'après ton jeu (entre 80 et 160 BPM) et lance la boucle capturée.' },
    { kind: 'quiz', question: 'À quoi sert le bouton Capture MIDI ?', choices: ['À exporter en MP3', 'À récupérer ce que tu viens de jouer sans avoir lancé l\'enregistrement', 'À couper le métronome'], answer: 1, explain: 'Capture MIDI rattrape les bonnes idées jouées « sans filet ».' },
    { kind: 'link', title: 'Manuel officiel : enregistrer de nouveaux clips', url: MANUAL + 'recording-new-clips/', note: 'Chapitre 19 « Enregistrement de nouveaux clips » : 19.2 Armement, 19.3.2 Enregistrement dans les slots de Session, 19.4.1 Réglages du métronome, 19.6 Enregistrement avec décompte, 19.10 Capturer le MIDI.' },
  ],
  unlocksCards: ['sc-arm', 'sc-metronome', 'sc-record', 'sc-record-session', 'lk-capture', 'sc-capture-midi'],
};

const l7: Lesson = {
  id: 'ab-1-07', requires: ['kb-1-04'], title: 'Le piano roll : bases', summary: 'Dessiner, déplacer, supprimer des notes.',
  minutes: 10, xp: 35,
  steps: [
    { kind: 'text', title: 'Le piano roll', body: 'Double-clique sur un clip MIDI : en bas s\'ouvre l\'**éditeur de notes MIDI** (MIDI Note Editor), le fameux piano roll. L\'axe vertical = la hauteur de note. L\'axe horizontal = le temps. Chaque rectangle est une note.' },
    { kind: 'action', instruction: 'Ouvre ton clip MIDI (double-clic). Double-clique dans la grille pour poser une note. Double-clique sur la note pour la supprimer.' },
    { kind: 'action', instruction: 'Active le **mode Dessin** (Draw Mode) avec `B`. Clique-glisse pour dessiner plusieurs notes. Dans ce mode, cliquer sur une note la supprime.', shortcut: 'B' },
    { kind: 'action', instruction: 'Coupe le mode Dessin (`B`), puis glisse des notes pour les déplacer. Les flèches haut/bas transposent, gauche/droite décalent.', hint: 'Maintiens `Alt` en glissant pour ignorer l\'accrochage à la grille.' },
    { kind: 'action', instruction: 'Sélectionne tout (`Ctrl+A`), puis duplique (`Ctrl+D`) pour doubler ton motif.', shortcut: 'Ctrl+D' },
    { kind: 'action', instruction: 'Teste `F` pour le bouton **Fold** (Limiter aux notes) : l\'éditeur n\'affiche plus que les lignes qui contiennent des notes. Teste aussi `K` pour **Surligner gamme** (Highlight Scale), qu\'on retrouvera au chapitre 2.', shortcut: 'F' },
    { kind: 'action', instruction: 'Pas de clavier MIDI sous la main ? Active le **clavier MIDI d\'ordinateur** (Computer MIDI Keyboard) avec `M`. Sur ton AZERTY, la rangée `Q S D F G H J K L M` joue les touches blanches (à partir de Do3), la rangée du dessus joue les touches noires. `W` et `X` changent d\'octave, `C` et `V` règlent la force de frappe. Tape quelques notes, puis coupe-le avec `M`.', shortcut: 'M', hint: 'Tant que le clavier MIDI d\'ordinateur est actif, il « vole » les raccourcis à une seule lettre : ajoute `Shift` pour les utiliser (par exemple `Shift+S` pour le solo). Pense à le désactiver après.' },
    { kind: 'quiz', question: 'Dans le mode Dessin, que fait un clic sur une note existante ?', choices: ['Elle est jouée', 'Elle est supprimée', 'Elle est dupliquée'], answer: 1, explain: 'En mode Dessin (Draw Mode), un clic sur une note la supprime. Hors de ce mode, il faut double-cliquer.' },
    { kind: 'link', title: 'Manuel officiel : éditer du MIDI', url: MANUAL + 'editing-midi/', note: 'Chapitre 10 « Édition MIDI » : 10.1 L\'agencement de l\'éditeur de notes MIDI, 10.4 Ajout de notes MIDI (dont 10.4.1 Mode Dessin), 10.5.4 Déplacement de notes, 10.6 Affichage restreint et gammes. Pour le clavier d\'ordinateur : chapitre 17, section 17.3.2 « Jeu en MIDI avec le clavier de l\'ordinateur ».' },
  ],
  unlocksCards: ['sc-draw-mode', 'sc-select-all', 'sc-duplicate', 'sc-delete', 'sc-ignore-grid', 'sc-fold-notes', 'sc-highlight-scale', 'sc-clip-fullscreen', 'sc-fit-view'],
};

const l8: Lesson = {
  id: 'ab-1-08', requires: ['kb-1-03'], title: 'Tempo, métronome, boucle, quantification', summary: 'Régler la vitesse, boucler, remettre les notes en place.',
  minutes: 8, xp: 30,
  steps: [
    { kind: 'text', title: 'Le temps, c\'est la base', body: 'Le **tempo** (BPM) se règle dans la barre de contrôle. Électro épique : 100-128 BPM. Ambiances de film : 70-90. Le **métronome** t\'aide à rester dans le temps, et la **boucle** fait tourner une zone en continu pour travailler dessus.' },
    { kind: 'liveCheck', check: { type: 'tempo', bpm: 110 }, instruction: 'Dans la barre de contrôle, clique sur le tempo, tape `110` puis `Entrée`. Écoute la différence.' },
    { kind: 'action', instruction: 'Active/coupe le métronome avec `O`.', shortcut: 'O' },
    { kind: 'action', instruction: 'Dans l\'éditeur de notes MIDI, sélectionne toutes les notes et appuie sur `Ctrl+U` (**Quantifier**) : elles se calent sur la grille. C\'est la **quantification** (Quantize).', shortcut: 'Ctrl+U', hint: '`Ctrl+Shift+U` ouvre les **Réglages de quantification** (Quantize Settings) : taille de la grille et force (**Amount**).' },
    { kind: 'action', instruction: 'En écran Arrangement, sélectionne une zone de temps (clique-glisse sur une piste) et appuie sur `Ctrl+L` : l\'**accolade de boucle** (loop brace) se cale dessus et la boucle s\'active. Relance avec `Espace`.', shortcut: 'Ctrl+L' },
    { kind: 'quiz', question: 'Que fait la quantification ?', choices: ['Elle baisse le volume', 'Elle cale les notes sur la grille rythmique', 'Elle change la tonalité'], answer: 1, explain: 'Les notes jouées un peu à côté reviennent pile sur les temps.' },
    { kind: 'link', title: 'Manuel officiel : l\'écran Arrangement', url: MANUAL + 'arrangement-view/', note: 'Section 6.6 « La boucle d\'Arrangement ». Pour la quantification : chapitre 10, section 10.5.11 « Quantification des notes ». Pour le métronome : section 19.4.1 « Réglages du métronome ».' },
  ],
  unlocksCards: ['sc-quantize', 'sc-quantize-settings', 'sc-loop-brace', 'sc-select-loop', 'lk-transport', 'sc-grid-size'],
};

const l9: Lesson = {
  id: 'ab-1-09', title: 'Sauvegarder et organiser', summary: 'Ne jamais perdre un morceau : Set Live, Projet, Réunir et sauvegarder.',
  minutes: 8, xp: 25,
  steps: [
    { kind: 'text', title: 'Un projet, c\'est un dossier', body: 'Quand tu sauvegardes, Live crée un **Projet** (Project) : un dossier qui contient ton **Set Live** (Live Set, fichier .als) et tes samples enregistrés. Garde ce dossier ensemble : déplace-le tel quel, ne jette pas ses sous-dossiers.' },
    { kind: 'action', instruction: 'Sauvegarde ton set : `Ctrl+S` (**Fichier > Sauver Set Live**). Choisis un dossier clair (par exemple « Musique/Maestro ») et un nom comme « Boucle-epique-01 ».', shortcut: 'Ctrl+S' },
    { kind: 'action', instruction: 'Menu **Fichier > Sauver Set Live sous…** (Save Live Set As) pour garder une version (« v2 »). Live la range dans le même Projet.', shortcut: 'Ctrl+Shift+S' },
    { kind: 'action', instruction: 'Menu **Fichier > Réunir et sauvegarder** (Collect All and Save) : Live copie dans ton projet tous les sons venus d\'ailleurs, pour que le projet marche sur n\'importe quel ordinateur.', hint: 'Attention : cette commande copie vraiment tout ce que le Set utilise, y compris les sons des Packs de Live. Ça peut peser lourd. Pour choisir quoi copier, ouvre **Fichier > Gérer fichiers**, bouton **Gérer Set**, section **Fichiers externes**.' },
    { kind: 'action', instruction: 'Renomme ta piste (`Ctrl+R`) avec un vrai nom : « Drums », « Accords ».', shortcut: 'Ctrl+R' },
    { kind: 'quiz', question: 'À quoi sert Réunir et sauvegarder (Collect All and Save) ?', choices: ['À exporter en MP3', 'À copier les fichiers externes dans le projet', 'À fermer Live'], answer: 1, explain: 'Il rassemble les samples externes dans le dossier du projet.' },
    { kind: 'link', title: 'Manuel officiel : gérer fichiers et sets', url: MANUAL + 'managing-files-and-sets/', note: 'Chapitre 5 « Gestion des fichiers et des Sets » : 5.4.1 Création, ouverture et sauvegarde de Sets, 5.5 Projets Live, 5.7 Réunion des fichiers externes.' },
  ],
  unlocksCards: ['sc-save', 'sc-save-as', 'sc-open', 'sc-rename', 'sc-export'],
};

const l10: Lesson = {
  id: 'ab-1-10', requires: ['kb-1-08'], title: 'Mini-projet : ta première boucle', summary: '4 mesures de batterie et d\'accords, en Session puis en Arrangement.',
  minutes: 12, xp: 50,
  steps: [
    { kind: 'text', title: 'À toi de jouer', body: 'On assemble tout. Objectif : une boucle de **4 mesures** avec une batterie (**Rack de batterie**, Drum Rack) et des accords. Style libre : électro à la Justice (kick ferme, accords saturés) ou épique (accords amples, pas lents).' },
    { kind: 'liveCheck', check: { type: 'midiTrack' }, instruction: 'Crée une piste MIDI (`Ctrl+Shift+T`) et charge un **Rack de batterie** depuis **Batteries** (Drums) dans le navigateur (par exemple un kit « 909 » ou « 808 »). Renomme la piste « Drums ».', shortcut: 'Ctrl+Shift+T' },
    { kind: 'action', instruction: 'Crée un clip de 4 mesures dans le slot (sélectionne-le, `Ctrl+Shift+M`), puis dessine un kick sur chaque temps avec `B`. Ajoute un clap ou une caisse claire sur les temps 2 et 4, et des hi-hats sur les croches.', shortcut: 'B', hint: 'Dans un Rack de batterie, chaque pad correspond à une note : C1 pour le kick en général. Clique sur un pad pour l\'entendre.' },
    { kind: 'action', instruction: 'Crée une deuxième piste MIDI avec un instrument d\'accords (piano, pad, cordes). Enregistre ou dessine **4 accords** : un par mesure.', hint: 'Idée simple : Am, F, C, G. Joue-les au Launchkey avec le métronome.' },
    { kind: 'action', instruction: 'Ajuste la longueur des clips à 4 mesures, boucle activée, et lance les deux clips ensemble avec une scène. Quantifie si besoin (`Ctrl+U`).', shortcut: 'Ctrl+U' },
    { kind: 'action', instruction: 'Duplique ta scène (`Ctrl+D`) pour en avoir une deuxième. Dans l\'une, supprime les notes du kick : ça fera un break.', shortcut: 'Ctrl+D' },
    { kind: 'action', instruction: 'Pose-le en Arrangement : appuie sur le bouton **Enregistrement d\'Arrangement** (Arrangement Record, `F9`), puis lance tes scènes l\'une après l\'autre. Live enregistre ton « jeu » dans la timeline. Arrête-toi, appuie sur `Tab` pour voir le résultat.', shortcut: 'F9', hint: 'Pour revenir en arrière, `F10` (**Retour à l\'Arrangement**, Back to Arrangement). Sauvegarde avec `Ctrl+S` ! Détails dans la section 7.5 du manuel, « Enregistrement de Sessions dans l\'Arrangement ».' },
    { kind: 'action', instruction: 'Sauvegarde : `Ctrl+S`, puis **Fichier > Réunir et sauvegarder** (Collect All and Save) si tu as utilisé des sons externes.', shortcut: 'Ctrl+S' },
    { kind: 'quiz', question: 'Quel est le meilleur flux de travail pour construire un morceau ?', choices: ['Tout faire directement en Arrangement', 'Tester les idées en Session, puis poser la structure en Arrangement', 'Seulement l\'écran Session'], answer: 1, explain: 'La Session sert à explorer librement, l\'Arrangement à fixer la structure.' },
  ],
  unlocksCards: ['sc-new-audio-track', 'sc-group', 'sc-ungroup', 'sc-split', 'sc-consolidate', 'sc-back-to-arr', 'sc-computer-keyboard', 'sc-copy', 'sc-paste', 'sc-cut', 'sc-undo', 'sc-redo', 'sc-solo', 'sc-fold', 'lk-pads-drum', 'lk-scene-launch'],
};

export const abletonChapter1: Chapter = {
  id: 'ab-1', space: 'ableton', title: 'Découvrir Live', subtitle: 'Ta première boucle, de la fenêtre à la timeline.',
  lessons: [l1, l2, l3, l4, l5, l6, l7, l8, l9, l10],
};
