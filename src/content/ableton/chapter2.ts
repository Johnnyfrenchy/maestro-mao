import type { Chapter, Lesson } from '../types';

// Manuel officiel en français (le PDF FR est aussi dans les fichiers du projet).
const MANUAL = 'https://www.ableton.com/fr/manual/';

const l1: Lesson = {
  id: 'ab-2-01', title: 'Le MIDI, c\'est quoi ?', summary: 'Notes, dynamique, Control Change : le MIDI n\'est pas du son.',
  minutes: 8, xp: 30,
  steps: [
    { kind: 'text', title: 'Des ordres, pas du son', body: 'Le **MIDI** ne contient aucun son. Ce sont des **messages** : « touche enfoncée », « touche relâchée », « potard tourné ». C\'est l\'instrument (Wavetable, piano, cordes) qui fabrique le son.\n\nC\'est pour ça que tu peux changer de son après coup, sans rejouer une note. L\'**audio**, lui, est un enregistrement figé.' },
    { kind: 'text', title: 'Les trois ingrédients', body: '- **Note** : quelle touche (la hauteur), quand elle commence, combien de temps elle dure.\n- **Dynamique** (velocity, souvent appelée « vélocité ») : la force de l\'appui, de 1 à 127. Fort = souvent plus de volume et plus de brillance.\n- **Control Change (CC)** : un potard ou un curseur qui envoie une valeur de 0 à 127. Volume, filtre, vibrato...' },
    { kind: 'midi', instruction: 'Sur ton Launchkey, joue **une note fort**, puis **une note doucement**. Live reçoit la dynamique : plus tu appuies, plus la valeur monte.', expect: { type: 'any', count: 2 }, hint: 'Vérifie que le Launchkey est branché et que l\'app reçoit bien le MIDI.' },
    { kind: 'midi', instruction: 'Tourne maintenant **un potard** du Launchkey sur une bonne partie de sa course. Il envoie un CC : une série de valeurs entre 0 et 127.', expect: { type: 'cc', minTravel: 40 }, hint: 'Si rien ne bouge, essaie un autre potard. Selon le mode, certains sont réservés à Live.' },
    { kind: 'quiz', question: 'Que contient un clip MIDI ?', choices: ['Un enregistrement du son de ton clavier', 'Des notes et des valeurs de contrôle', 'Un fichier WAV'], answer: 1, explain: 'Un clip MIDI contient des **instructions**. Le son vient de l\'instrument de la piste.' },
    { kind: 'quiz', question: 'Dans quelle plage va la dynamique (vélocité) d\'une note MIDI ?', choices: ['0 à 10', '1 à 127', '0 à 1000'], answer: 1, explain: 'De 1 (très doux) à 127 (maximum).' },
    { kind: 'link', title: 'Manuel officiel : éditer du MIDI', url: MANUAL + 'editing-midi/', note: 'Chapitre 10 « Édition MIDI » : 10.1 L\'agencement de l\'éditeur de notes MIDI et 10.5.12 Édition des dynamiques. Les bases (clips MIDI, MIDI vs audio) sont aussi au chapitre 3, sections 3.8 « Audio et MIDI » et 3.10 « Clips MIDI et fichiers MIDI ». Le manuel complet en PDF français est dans les fichiers du projet si tu préfères chercher dedans.' },
  ],
  unlocksCards: ['sc-new-midi-track'],
};

const l2: Lesson = {
  id: 'ab-2-02', requires: ['kb-1-06'], title: 'Le piano roll en profondeur', summary: 'Sélection, durée, Fold, gamme et transposition.',
  minutes: 12, xp: 45,
  steps: [
    { kind: 'text', title: 'Aller plus vite dans l\'éditeur', body: 'Tu connais déjà le dessin et le déplacement. Ici, on gagne du temps : **sélectionner malin**, **régler la durée** des notes, **rester dans la gamme** et **transposer** en un geste.' },
    { kind: 'action', instruction: 'Crée un clip MIDI de 2 mesures avec quelques notes. Clique sur une note, puis **Shift+clic** sur une autre. Essaie aussi de tirer un rectangle de sélection avec la souris.', hint: '`Ctrl+Shift+A` inverse la sélection (commande **Inverser Sélection**) : très pratique.', shortcut: 'Ctrl+Shift+A' },
    { kind: 'action', instruction: 'Avec des notes sélectionnées, appuie sur `Shift+Droite` pour les allonger d\'un pas de grille, et `Shift+Gauche` pour les raccourcir.', shortcut: 'Shift+Droite' },
    { kind: 'action', instruction: 'Transpose la sélection avec les flèches `Haut` et `Bas` (demi-ton). Avec `Shift`, tu montes ou descends d\'une octave.', shortcut: 'Haut / Bas' },
    { kind: 'action', instruction: 'Appuie sur `F` (bouton **Fold**, « Limiter aux notes ») : l\'éditeur n\'affiche plus que les lignes qui contiennent des notes. Re-appuie pour tout revoir.', shortcut: 'F' },
    { kind: 'text', title: 'La gamme dans Live 12', body: 'Live 12 connaît les **gammes** (c\'est la « sensibilisation à la gamme »). Dans la fenêtre Clip, active le commutateur **Mode Gamme** (Scale Mode), puis choisis la **Tonique** (Root Note) et le **Type de gamme** (Scale Name) : par exemple La et mineur. Tu retrouves les mêmes commandes dans la barre de contrôle.\n\nL\'éditeur de notes MIDI marque alors les notes de la gamme sur la règle clavier. Tu peux aller plus loin avec **Surligner gamme** (Highlight Scale, touche `K`) : les lignes de la gamme sont colorées en violet. Moins de fausses notes, plus d\'idées.' },
    { kind: 'action', instruction: 'Dans ton clip, active le **Mode Gamme**, règle la **Tonique** sur **A** (La) et le **Type de gamme** sur **Minor** (mineur). Active aussi `K` pour voir la gamme surlignée.', shortcut: 'K', hint: 'Les commandes de gamme sont dans le panneau de gauche de la fenêtre Clip (bouton **Scale**, puis les deux sélecteurs). Elles s\'appliquent au clip sélectionné.' },
    { kind: 'action', instruction: 'Ouvre l\'onglet **Utilitaires de hauteur et de temps** (Pitch and Time Utilities) de la fenêtre Clip. Joue une ou deux notes hors gamme, sélectionne tout et clique sur **Fit to Scale** (adapter à la gamme) : chaque note glisse sur la note de la gamme la plus proche.', hint: 'Dans ce panneau, le curseur **Transposer** raisonne en degrés de gamme tant qu\'une gamme est active : monter de 2, c\'est monter de deux notes de la gamme, pas de deux demi-tons.' },
    { kind: 'quiz', question: 'Quelle touche transpose d\'une octave les notes sélectionnées ?', choices: ['`Shift` + flèche haut / bas', '`Ctrl+E`', '`F`'], answer: 0, explain: 'Les flèches seules transposent au demi-ton. Avec `Shift`, c\'est une octave.' },
    { kind: 'link', title: 'Manuel officiel : éditer du MIDI', url: MANUAL + 'editing-midi/', note: 'Chapitre 10 : 10.5.9 « Utilitaires de hauteur et de temps » (10.5.9.1 Transposer, 10.5.9.2 Adapter à la gamme) et 10.6 « Affichage restreint et gammes ». Le principe général est expliqué en 3.13 « Sensibilisation à la gamme ».' },
  ],
  unlocksCards: ['sc-fold-notes', 'sc-highlight-scale', 'sc2-note-length', 'sc2-transpose', 'sc2-invert-selection', 'sc2-fit-notes'],
};

const l3: Lesson = {
  id: 'ab-2-03', title: 'Dynamique et expression', summary: 'Éditeur de dynamique, randomisation, humanisation.',
  minutes: 9, xp: 40,
  steps: [
    { kind: 'text', title: 'Une machine qui joue comme un humain', body: 'Des notes toutes à la même **dynamique** (velocity) sonnent raides. En épique comme en électro, les petites variations donnent de la **vie** : des cordes plus douces sur une phrase, un kick plus ferme sur le temps.' },
    { kind: 'action', instruction: 'Ouvre un clip MIDI avec une dizaine de notes. Sous la grille, repère la ligne **Velocity** (l\'éditeur de dynamique) : chaque note a un marqueur. Tire quelques marqueurs vers le haut ou le bas.', hint: 'La ligne Velocity est affichée par défaut sous l\'éditeur de notes. Si elle a disparu, tire vers le haut le séparateur sous l\'éditeur pour la rouvrir.' },
    { kind: 'action', instruction: 'Sélectionne quelques notes et change leur dynamique au clavier : `Ctrl+Haut` / `Ctrl+Bas`. Tu peux aussi taper une valeur entre 0 et 127, puis `Entrée`.', shortcut: 'Ctrl+Haut', hint: 'Autre truc pratique : `Alt` + glisser vers le haut ou le bas sur une note sélectionnée change sa dynamique sans ouvrir la ligne Velocity.' },
    { kind: 'action', instruction: 'Sous la grille, avec la ligne Velocity affichée, règle le curseur **Ampleur de la randomisation** (Randomization Amount) à une petite valeur, puis clique sur **Randomize**. Écoute, puis annule (`Ctrl+Z`) si c\'est trop.', shortcut: 'Ctrl+Z', hint: 'Sans note sélectionnée, Randomize agit sur toutes les notes du clip.' },
    { kind: 'action', instruction: 'Dans le panneau **Utilitaires de hauteur et de temps** (Pitch and Time Utilities) de la fenêtre Clip, règle l\'**Ampleur de l\'humanisation** à une petite valeur et clique sur **Humanize** (Humaniser). Les notes bougent légèrement dans le temps, jusqu\'à un quart de pas de grille.', hint: 'Humaniser joue sur le **timing** des notes. Randomize joue sur leur **dynamique**. Les deux se complètent.' },
    { kind: 'midi', instruction: 'Rejoue ton motif au Launchkey pour comparer : une phrase très **régulière**, puis une phrase **vivante** avec des appuis plus ou moins forts.', expect: { type: 'any', count: 8 } },
    { kind: 'quiz', question: 'Pourquoi varier les dynamiques (vélocités) ?', choices: ['Pour que le son soit plus long', 'Pour que le jeu sonne plus naturel', 'Pour changer de tonalité'], answer: 1, explain: 'La variation donne du relief. Sans elle, ça sonne mécanique.' },
    { kind: 'link', title: 'Manuel officiel : éditer du MIDI', url: MANUAL + 'editing-midi/', note: 'Chapitre 10 : 10.5.12 « Édition des dynamiques » (marqueurs, randomisation) et 10.5.9.7 « Humaniser (Humanize) ».' },
  ],
  unlocksCards: ['sc2-velocity-up-down'],
};

const l4: Lesson = {
  id: 'ab-2-04', title: 'Quantification et groove', summary: 'Réglages de quantification, pool de grooves et swing pour la house.',
  minutes: 11, xp: 45,
  steps: [
    { kind: 'text', title: 'Droit ou chaloupé ?', body: 'Tu connais `Ctrl+U` : les notes se calent sur la grille. C\'est propre, mais parfois trop rigide. Le **groove** déplace légèrement certaines notes pour donner un balancement. Pour la house et l\'électro à la Justice, le **swing** est une arme secrète.' },
    { kind: 'action', instruction: 'Sélectionne des notes (par exemple des doubles croches) et ouvre les **Réglages de quantification** (Quantize Settings) avec `Ctrl+Shift+U`. Choisis une grille (1/16) et regarde le réglage de force (**Amount**). Valide.', shortcut: 'Ctrl+Shift+U', hint: 'Une force plus basse rapproche les notes de la grille sans les coller. Ces réglages sont ceux de l\'outil MIDI **Quantifier**, dans le panneau Transformer de la fenêtre Clip.' },
    { kind: 'action', instruction: 'Ouvre le **pool de grooves** (Groove Pool) avec `Ctrl+Alt+6`.', shortcut: 'Ctrl+Alt+6', hint: 'Tu peux aussi l\'ouvrir depuis le menu de configuration du navigateur, dans la barre de contrôle.' },
    { kind: 'action', instruction: 'Dans le navigateur, ouvre la catégorie **Grooves**, choisis un groove de type swing et glisse-le sur ton clip. Dans le pool de grooves, joue avec **Timing**, **Aléatoire** (Random) et **Dynamique** (Velocity).', hint: 'Pour comparer plusieurs grooves, utilise le bouton **Remplacer Groove à chaud** du clip : il charge le groove sélectionné dans le navigateur à la place de l\'actuel.' },
    { kind: 'action', instruction: 'Quand le résultat te plaît, clique sur le bouton **Commit**, près du sélecteur de groove du clip (panneau de gauche de la fenêtre Clip). Le groove est écrit dans les notes.' },
    { kind: 'quiz', question: 'Que fait le bouton Commit du groove ?', choices: ['Il supprime le clip', 'Il écrit le groove dans les notes du clip', 'Il exporte en audio'], answer: 1, explain: 'Le groove devient des notes réellement décalées. Le sélecteur de groove revient sur None (Aucun).' },
    { kind: 'quiz', question: 'Quel paramètre du pool de grooves règle l\'intensité globale du groove ?', choices: ['Base', 'Ampleur globale (Global Amount)', 'Fold'], answer: 1, explain: '**Ampleur globale** agit sur Timing, Aléatoire et Dynamique ensemble. Le curseur apparaît aussi dans la barre de contrôle, et peut monter jusqu\'à 130 %.' },
    { kind: 'link', title: 'Manuel officiel : les grooves', url: MANUAL + 'using-grooves/', note: 'Chapitre 14 « Application de grooves » : 14.1 pool de grooves, 14.1.1 Réglage des paramètres de groove, 14.1.2 Application de grooves. Le sélecteur de groove du clip est décrit en 8.2.3 « Groove du clip ».' },
  ],
  unlocksCards: ['sc-quantize', 'sc-quantize-settings', 'sc2-groove-pool'],
};

const l5: Lesson = {
  id: 'ab-2-05', title: 'Capture MIDI et overdub', summary: 'Jouer sans enregistrer, puis récupérer l\'idée.',
  minutes: 8, xp: 35,
  steps: [
    { kind: 'text', title: 'Les meilleures idées arrivent sans prévenir', body: 'Tu joues, tu improvises, c\'est beau... et tu n\'avais pas lancé l\'enregistrement. Pas grave. **Capture MIDI** a gardé en mémoire ce que tu as joué sur une piste MIDI armée ou en écoute de contrôle (Monitor).\n\nUn clic sur le bouton **Capture MIDI** de la barre de contrôle, ou `Ctrl+Shift+C`, et ton idée devient un clip.' },
    { kind: 'liveCheck', check: { type: 'armed' }, instruction: 'Crée une piste MIDI avec un instrument, arme-la (`C`) et **sans appuyer sur Record**, joue une petite phrase de quelques mesures au Launchkey.', shortcut: 'C' },
    { kind: 'action', instruction: 'Récupère ta phrase : appuie sur `Ctrl+Shift+C`, ou clique sur le bouton **Capture MIDI** dans la barre de contrôle. Sur le Launchkey, tu peux aussi appuyer sur son bouton `Capture MIDI`.', shortcut: 'Ctrl+Shift+C', hint: 'Capture MIDI ajoute le clip dans l\'écran actif (Session ou Arrangement). Dans un Set vide, Live règle aussi le tempo d\'après ton jeu (entre 80 et 160 BPM) et lance la boucle capturée.' },
    { kind: 'action', instruction: 'Regarde le clip créé : tes notes sont là, avec leurs dynamiques. Ouvre-le et corrige ce que tu veux.' },
    { kind: 'text', title: 'L\'overdub', body: 'En écran Session, avec une piste armée et un clip qui tourne, appuie sur **Enregistrement de Session** (Session Record, `Ctrl+Shift+F9`) : tes nouvelles notes s\'**ajoutent** au clip qui boucle. Un nouvel appui met l\'overdub en pause, un autre le reprend. `Ctrl+Z` annule la dernière prise.' },
    { kind: 'action', instruction: 'Ajoute des notes par-dessus un clip qui boucle avec Enregistrement de Session. Un clip de percussions se construit très bien couche par couche.', shortcut: 'Ctrl+Shift+F9' },
    { kind: 'quiz', question: 'Pour quel cas Capture MIDI est-il idéal ?', choices: ['Exporter ton morceau', 'Récupérer une idée jouée sans avoir lancé l\'enregistrement', 'Changer de tempo'], answer: 1, explain: 'Capture MIDI est un filet de sécurité : jouer d\'abord, décider ensuite.' },
    { kind: 'link', title: 'Manuel officiel : enregistrer de nouveaux clips', url: MANUAL + 'recording-new-clips/', note: 'Chapitre 19 : 19.3.3 « Enregistrement de patterns MIDI par superposition » (l\'overdub) et 19.10 « Capturer le MIDI », avec 19.10.1 « Démarrage d\'un nouveau Set Live ».' },
  ],
  unlocksCards: ['sc-record-session', 'lk-capture', 'sc-arm'],
};

const l6: Lesson = {
  id: 'ab-2-06', requires: ['kb-1-07'], title: 'Les effets MIDI', summary: 'Arpeggiator, Chord, Scale, Random et outils MIDI de Live 12.',
  minutes: 13, xp: 55,
  steps: [
    { kind: 'text', title: 'Transformer des notes avant le son', body: 'Un **effet MIDI** se place avant l\'instrument. Il reçoit tes notes et en renvoie d\'autres. Dans le navigateur, catégorie **Effets MIDI** (MIDI Effects) : Arpeggiator, Chord, Scale, Random, Vélocité, Note Length, Pitch, CC Control.\n\nPour l\'électro orchestral, c\'est précieux : un simple accord devient un arpège scintillant.' },
    { kind: 'liveCheck', check: { type: 'device', name: 'Arpeggiator' }, instruction: 'Sur une piste avec un instrument, glisse l\'**Arpeggiator** *avant* l\'instrument. Tiens un accord de La mineur (La, Do, Mi) : il se joue note par note.' },
    { kind: 'action', instruction: 'Règle **Style** sur *Up*, **Rate** sur 1/16, puis joue avec **Gate** (longueur des notes). Monte **Steps** et **Distance** pour répéter le motif plus haut.', hint: '**Distance** = écart de transposition à chaque répétition, **Steps** = nombre de fois. Avec Distance à +12 et Steps à 2, le motif se joue à la hauteur d\'origine, puis une octave plus haut, puis encore une octave plus haut.' },
    { kind: 'action', instruction: 'Active **Hold** : l\'arpège continue même quand tu lâches les touches. Pratique pour tourner les potards de l\'autre main.' },
    { kind: 'action', instruction: 'Essaie **Chord** : il ajoute des notes à chaque note jouée (**Shift 1 à 6**, en demi-tons, jusqu\'à six notes en plus). Une seule touche, et un accord entier. Teste aussi **Scale**, qui force les notes dans une gamme, et **Random**, qui change la hauteur au hasard (**Chance**, **Choices**).', hint: 'Dans Arpeggiator, Chord, Scale et Random, le commutateur **Utiliser la gamme actuelle** (Use Current Scale), dans la barre de titre, suit la gamme du clip.' },
    { kind: 'text', title: 'Les outils MIDI de Live 12', body: 'Dans la fenêtre Clip, les panneaux **Transformer** (Transform) et **Générer** (Generate) contiennent les **outils MIDI**. Les outils de transformation modifient des notes qui existent déjà : Arpeggiate, Chop, Connect, Glissando, LFO, Ornement, Quantifier, Recombine, Span, Strum, Time Warp, Velocity Shaper. Les générateurs créent des notes : Rythme (Rhythm), Seed, Shape, Stacks, Euclidean.\n\nPar défaut, le bouton **Auto** est activé : les notes changent dès que tu touches un réglage. Désactive-le pour régler tranquillement, puis applique avec le bouton d\'application ou `Ctrl+Entrée`. `Ctrl+Z` annule le résultat. Quand une gamme est active, les réglages de hauteur comptent en degrés de gamme.' },
    { kind: 'action', instruction: 'Crée un clip MIDI vide de 2 mesures, ouvre le panneau **Générer**, choisis le générateur **Euclidean** (ou **Rythme**) et bouge ses réglages. Des notes apparaissent dans la boucle du clip. Annule avec `Ctrl+Z` si tu veux repartir de zéro.', shortcut: 'Ctrl+Entrée', hint: 'Les notes générées sont placées dans la sélection de temps, ou à défaut dans la boucle du clip.' },
    { kind: 'quiz', question: 'Où place-t-on un effet MIDI dans la chaîne d\'une piste ?', choices: ['Après l\'instrument', 'Avant l\'instrument', 'Sur la piste principale seulement'], answer: 1, explain: 'Il transforme les **notes** avant qu\'elles n\'atteignent l\'instrument.' },
    { kind: 'quiz', question: 'Quel effet MIDI joue les notes d\'un accord l\'une après l\'autre ?', choices: ['Chord', 'Arpeggiator', 'Vélocité'], answer: 1, explain: 'L\'**Arpeggiator** transforme un accord en suite de notes.' },
    { kind: 'link', title: 'Manuel officiel : référence des effets MIDI', url: MANUAL + 'live-midi-effect-reference/', note: 'Chapitre 29 « Référence des effets MIDI de Live » : 29.1 Arpeggiator, 29.3 Chord, 29.6 Random, 29.7 Scale. Pour les outils MIDI, c\'est le chapitre 11 « Outils MIDI » (11.1 Utilisation des outils MIDI, 11.2 Outils de transformation, 11.3 Outils générateurs), accessible depuis la table des matières du manuel.' },
  ],
  unlocksCards: ['sc2-chop', 'sc2-join', 'sc2-apply-tool', 'sc-plugin-window', 'sc-ab-compare'],
};

const l7: Lesson = {
  id: 'ab-2-07', title: 'Launchkey en mode Session', summary: 'Lancer clips et scènes, naviguer avec les pads et les boutons.',
  minutes: 9, xp: 40,
  steps: [
    { kind: 'text', title: 'Les pads deviennent ta grille de clips', body: 'Avec le Launchkey MK4 relié à Live, les pads du haut et du bas reproduisent la grille de l\'**écran Session**. Dans le guide Novation, c\'est le mode **DAW** (la grille de clips de Live). Chaque pad = un clip.\n\nLes couleurs aident : clip disponible, clip qui se lance (vert clignotant), clip qui joue (vert pulsé), clip en enregistrement (rouge).' },
    { kind: 'action', instruction: 'Sur le Launchkey, maintiens `Shift` et appuie sur le **pad 9 (DAW)**. Dans Live, regarde le cadre rouge dans l\'écran Session : il montre ce que le contrôleur pilote.', hint: 'Si le cadre n\'apparaît pas, revois la leçon sur la surface de contrôle (Options > Réglages).' },
    { kind: 'midi', instruction: 'Appuie sur un **pad** pour lancer un clip. Observe aussi la couleur du pad.', expect: { type: 'any' }, hint: 'En mode DAW, les pads peuvent envoyer leurs messages sur un port réservé à Live. Ce test sert surtout à vérifier ton geste.' },
    { kind: 'action', instruction: 'Navigue dans la grille : les boutons Track `<` et `>` changent de piste, les boutons de pad bank (flèches haut/bas) déplacent le cadre sur les scènes.', hint: 'Les dessins exacts sur le 37 peuvent légèrement varier. Repère les flèches près des pads.' },
    { kind: 'action', instruction: 'Lance une **scène entière** avec le bouton `>` à droite des pads. Tous les clips de la ligne démarrent ensemble.' },
    { kind: 'action', instruction: 'Pour jouer des drums sur les pads : `Shift` + **pad 10 (Drum)**. Les pads jouent alors des notes, pas des clips. Reviens ensuite en mode DAW.' },
    { kind: 'midi', instruction: 'Maintenant en mode **Drum**, tape un petit rythme sur les pads : kick, caisse claire, kick.', expect: { type: 'pad', count: 3 }, hint: 'Passe bien en mode Drum avec `Shift` + pad 10 avant de jouer.' },
    { kind: 'quiz', question: 'Quel mode utiliser pour lancer des clips avec les pads ?', choices: ['Drum', 'DAW', 'Custom 1'], answer: 1, explain: 'Le mode **DAW** pilote la grille Session. Le mode Drum joue des notes.' },
  ],
  unlocksCards: ['lk-pads-daw', 'lk-pads-drum', 'lk-scene-launch', 'sc-launch', 'sc2-lk-focus-ring', 'sc2-lk-track-nav'],
};

const l8: Lesson = {
  id: 'ab-2-08', title: 'Potards, modes et affectation MIDI', summary: 'Mixer, Plugin et assigner un potard au filtre d\'un synthé.',
  minutes: 12, xp: 55,
  steps: [
    { kind: 'text', title: 'Les potards ont des modes', body: 'Les potards du Launchkey changent de fonction selon le mode, choisi avec `Shift` + pads 1 à 4 :\n\n- **Plugin** : le périphérique sélectionné dans Live.\n- **Mixer** : niveau et pan des pistes.\n- **Sends** : les départs (envois).\n- **Transport** : le transport.' },
    { kind: 'action', instruction: 'Passe en mode **Mixer** : `Shift` + pad 2. Tourne un potard et regarde le volume d\'une piste bouger dans Live. Remets ensuite en **Plugin** avec `Shift` + pad 1.', hint: 'Tu peux aussi garder `Shift` pour vérifier les pads allumés.' },
    { kind: 'text', title: 'Le mode d\'affectation MIDI', body: 'Le mode Plugin ne suffit pas toujours : parfois tu veux un potard précis sur un réglage précis. C\'est le rôle du **mode d\'affectation MIDI** (MIDI Map Mode) : tu cliques un paramètre dans Live, tu tournes un potard, et le lien est créé.' },
    { kind: 'liveCheck', check: { type: 'device', name: 'Auto Filter' }, instruction: 'Charge un synthé (Wavetable ou Operator) sur une piste MIDI, avec un **Auto Filter** après. Appuie sur `Ctrl+M` : les paramètres assignables passent en bleu.', shortcut: 'Ctrl+M', hint: 'Le bouton **MIDI**, en haut à droite de Live, fait la même chose.' },
    { kind: 'action', instruction: 'Clique sur le paramètre **Frequency** du filtre. Tourne ensuite **un potard** du Launchkey. L\'assignation apparaît dans le **navigateur d\'affectations** (Mapping Browser). Quitte avec `Ctrl+M`.', shortcut: 'Ctrl+M', hint: 'Si le potard n\'est pas détecté, vérifie dans les Réglages que le port d\'entrée a **Remote** sur On. Essaie aussi un autre mode du Launchkey.' },
    { kind: 'midi', instruction: 'Tourne ton potard **sur toute sa course**, de la butée gauche à la butée droite, et écoute le filtre s\'ouvrir.', expect: { type: 'cc', minTravel: 100 }, hint: 'Pars d\'un bout et vas jusqu\'à l\'autre. Il faut parcourir au moins 100 valeurs sur 127.' },
    { kind: 'action', instruction: 'Ouvre à nouveau le mode d\'affectation MIDI. Dans le navigateur d\'affectations, règle **Min** et **Max** pour limiter la course du filtre. Pour supprimer une assignation, sélectionne-la et appuie sur `Retour arrière` (Backspace).', shortcut: 'Retour arrière', hint: 'Le navigateur d\'affectations remplace le navigateur tant que le mode d\'affectation est actif. Si tu ne le vois pas, `Ctrl+Alt+B` l\'ouvre.' },
    { kind: 'quiz', question: 'Quel raccourci active le mode d\'affectation MIDI sous Windows ?', choices: ['`Ctrl+M`', '`Ctrl+K`', '`Ctrl+U`'], answer: 0, explain: '`Ctrl+M` pour les affectations MIDI (MIDI Map Mode). `Ctrl+K` est le mode d\'affectation aux touches (Key Map Mode), pour les touches du clavier.' },
    { kind: 'quiz', question: 'Où règle-t-on la plage Min / Max d\'une assignation ?', choices: ['Dans le navigateur d\'affectations', 'Dans le pool de grooves', 'Dans la barre de contrôle'], answer: 0, explain: 'Le **navigateur d\'affectations** (Mapping Browser) affiche chaque contrôle, le paramètre visé, et ses limites Min et Max.' },
    { kind: 'link', title: 'Manuel officiel : télécommande par MIDI et par touche', url: MANUAL + 'midi-and-key-remote-control/', note: 'Chapitre 33 « Télécommande par MIDI et par touche » : 33.2 Le navigateur d\'affectations, 33.2.1 Affectation de télécommande MIDI, 33.2.3 Affectation à des contrôleurs MIDI absolus.' },
  ],
  unlocksCards: ['lk-knobs-modes', 'sc2-midi-map', 'sc2-mapping-delete', 'sc2-lk-mixer-knobs', 'sc-settings', 'sc-key-map'],
};

const l9: Lesson = {
  id: 'ab-2-09', requires: ['kb-1-08'], title: 'Mini-projet : arpège électro orchestral', summary: 'Arpège en La mineur avec Arpeggiator et filtre automatisé au potard, en Session.',
  minutes: 14, xp: 60,
  steps: [
    { kind: 'text', title: 'Le plan', body: 'On mélange ton goût pour l\'épique et l\'électro : un **arpège en La mineur** qui scintille, un **filtre** qui s\'ouvre sous ton potard, le tout enregistré en **écran Session**.\n\nIdée de départ : Am, F, C, G. Un accord par mesure, joué avec un son de pad ou de cordes synthétiques.' },
    { kind: 'action', instruction: 'Crée une piste MIDI (`Ctrl+Shift+T`). Charge un synthé (Wavetable par exemple) avec un preset de type pluck, pad ou cordes. Ajoute l\'**Arpeggiator** avant, et un **Auto Filter** après.', shortcut: 'Ctrl+Shift+T' },
    { kind: 'action', instruction: 'Règle l\'**Arpeggiator** : Style *Up*, Rate 1/16, Gate autour de 60-80 %, **Steps** et **Distance** pour monter d\'une octave. Active **Hold**.' },
    { kind: 'action', instruction: 'Active le **Mode Gamme** (Scale Mode) dans le clip, avec la **Tonique** (Root Note) sur **A** et le **Type de gamme** (Scale Name) sur **Minor**, pour garder les notes dans la tonalité.', hint: 'Les commandes sont dans le panneau de gauche de la fenêtre Clip, et aussi dans la barre de contrôle.' },
    { kind: 'play', instruction: 'Joue un accord de **La mineur** (La, Do, Mi) sur ton clavier pour le tester.', notes: [57, 60, 64], mode: 'together', anyOctave: true, showTarget: true },
    { kind: 'action', instruction: 'Assigne un potard au paramètre **Frequency** de l\'Auto Filter avec `Ctrl+M` (clique le paramètre, tourne le potard, quitte le mode).', shortcut: 'Ctrl+M' },
    { kind: 'midi', instruction: 'Tourne ton potard sur toute sa course pour vérifier que le filtre s\'ouvre bien.', expect: { type: 'cc', minTravel: 80 } },
    { kind: 'action', instruction: 'Arme la piste (`C`). Dans la barre de contrôle, active le bouton d\'**armement d\'automation** (Automation Arm), puis lance **Enregistrement de Session** (Session Record, `Ctrl+Shift+F9`) dans un slot vide. Joue tes accords et tourne le potard pendant 4 à 8 mesures.', shortcut: 'Ctrl+Shift+F9', hint: 'Avec l\'armement d\'automation activé, Live enregistre les mouvements du potard dans le clip. Si rien ne se passe, vérifie l\'assignation. Quand tu as fini, désactive l\'armement : sinon chaque geste sur un potard sera enregistré.' },
    { kind: 'action', instruction: 'Relance le clip en boucle. Ouvre-le et regarde l\'enveloppe du filtre dans l\'éditeur d\'enveloppes (onglet **Envelopes** de la fenêtre Clip). Ajuste les dynamiques et un peu de swing si tu veux (pool de grooves).', hint: 'Sauvegarde avec `Ctrl+S`.' },
    { kind: 'listen', instruction: 'Pour t\'inspirer des harmonies : écoute une progression Am, F, C, G.', chords: [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]], beat: 2 },
    { kind: 'quiz', question: 'Pourquoi mettre un Arpeggiator plutôt que dessiner chaque note ?', choices: ['Parce que c\'est obligatoire', 'Pour transformer vite un simple accord en motif et le modifier en direct', 'Parce qu\'il ajoute des effets audio'], answer: 1, explain: 'Tu gardes la main : tu changes l\'accord, le style ou la vitesse, et l\'arpège suit.' },
    { kind: 'link', title: 'Manuel officiel : automation et enveloppes', url: MANUAL + 'automation-and-editing-envelopes/', note: 'Chapitre 25 « Automation et enveloppes d\'édition » : 25.2 « Enregistrement d\'automation en écran Session » (les étapes de ce mini-projet) et 25.2.1 « Modes d\'enregistrement d\'automation de Session ».' },
  ],
  unlocksCards: ['sc-record-session', 'sc2-midi-map', 'sc-arm'],
};

export const abletonChapter2: Chapter = {
  id: 'ab-2', space: 'ableton', title: 'Le MIDI dans Live et ton Launchkey', subtitle: 'Notes, groove, arpèges et potards : fais parler ton clavier.',
  lessons: [l1, l2, l3, l4, l5, l6, l7, l8, l9],
};
