import type { Chapter, Lesson } from '../types';

const MANUAL = 'https://www.ableton.com/en/manual/';

const l1: Lesson = {
  id: 'ab-3-01', title: 'La structure d\'un morceau', summary: 'Intro, couplet, refrain, pont, build-up, drop, outro : choisir sa forme.',
  minutes: 10, xp: 40,
  steps: [
    { kind: 'text', title: 'Un morceau a une forme', body: 'Une boucle de 4 mesures, ce n\'est pas encore un morceau. Il faut une **structure** : des sections qui s\'enchaînent.\n\nLes briques classiques : **intro**, **couplet**, **refrain**, **pont** (une section différente qui relance), **build-up** (la montée), **drop** (l\'explosion), **outro** (la sortie).' },
    { kind: 'text', title: 'Structure « trailer » en 3 actes', body: 'C\'est la forme de l\'épique, façon Zack Hemsey ou Woodkid.\n\n- **Acte 1** : installation. Un piano, une nappe, peu de notes. Calme.\n- **Acte 2** : la tension monte. Cordes, percussions, rythme qui s\'accélère.\n- **Acte 3** : le climax. Tout le monde joue, puis une retombée.\n\nPas de couplet/refrain : on raconte une **montée d\'énergie**.' },
    { kind: 'text', title: 'Structure house en blocs', body: 'Chez Justice ou Fred again.., le morceau est un **jeu de blocs de 8 ou 16 mesures**. On ajoute ou on retire des éléments à chaque bloc.\n\nExemple : intro (16) → build (8) → drop (16) → break (8) → build (8) → drop (16) → outro (16). L\'oreille attend un changement toutes les **8 ou 16 mesures**.' },
    { kind: 'quiz', question: 'Quelle forme convient le mieux à une montée dramatique de type trailer ?', choices: ['Couplet / refrain / couplet', 'Les 3 actes : installation, tension, climax', 'Une seule boucle de 4 mesures'], answer: 1, explain: 'Le trailer raconte une montée : installation, tension, climax.' },
    { kind: 'quiz', question: 'Dans une structure house, un changement arrive souvent toutes les…', choices: ['3 mesures', '8 ou 16 mesures', '100 mesures'], answer: 1, explain: 'Les blocs de 8 ou 16 mesures donnent des repères à l\'oreille et aux danseurs.' },
    { kind: 'quiz', question: 'Un build-up sert à…', choices: ['Faire retomber l\'énergie', 'Monter la tension avant un drop', 'Terminer le morceau'], answer: 1, explain: 'Le build-up prépare le drop : plus il monte, plus l\'arrivée est forte.' },
    { kind: 'action', instruction: 'Prends une feuille ou une note. Choisis ta forme (3 actes ou house) et écris la liste de tes sections avec le nombre de mesures. Exemple : « Acte 1 : 16, Acte 2 : 16, Acte 3 : 16 ».', hint: 'Pour la minute épique du mini-projet : à 110 BPM, 1 minute font environ 27 mesures. Vise 24 à 28 mesures en tout.' },
    { kind: 'link', title: 'Manuel officiel : la vue Arrangement', url: MANUAL + 'arrangement-view/', note: 'Survole les titres pour voir comment Live organise la timeline. On s\'en servira dès la leçon suivante.' },
  ],
  unlocksCards: ['mix-three-acts', 'mix-house-blocks', 'mix-buildup', 'mix-drop', 'mix-break', 'mix-eight-bars'],
};

const l2: Lesson = {
  id: 'ab-3-02', title: 'De la Session à l\'Arrangement', summary: 'Enregistrer ton jeu de scènes, dupliquer, poser des Locators.',
  minutes: 12, xp: 50,
  steps: [
    { kind: 'text', title: 'Deux façons de remplir la timeline', body: 'Tu peux **enregistrer** ton jeu de la Session dans l\'Arrangement (Arrangement Record). Ou **copier** des clips à la main. On commence par la première, la plus naturelle quand on improvise.\n\nPrépare un Live Set avec au moins deux scènes différentes (par exemple « calme » et « plein »), comme dans ta première boucle.' },
    { kind: 'action', instruction: 'En vue Session, mets en route l\'enregistrement en Arrangement avec le bouton **Arrangement Record** de la Control Bar (ou `F9`). Lance une scène, attends 4 mesures, lance la suivante, etc. Arrête avec `Espace`.', shortcut: 'F9', hint: 'Si ça n\'enregistre pas, vérifie que le bouton Arrangement Record est bien allumé avant de lancer la scène.' },
    { kind: 'action', instruction: 'Passe en vue Arrangement (`Tab`) : tes clips sont posés sur la timeline, dans l\'ordre où tu les as lancés.', shortcut: 'Tab' },
    { kind: 'action', instruction: 'Note le bouton orange **Back to Arrangement** : il s\'allume quand tu relances un clip en Session, car les pistes ne suivent plus la timeline. Clique dessus (ou `F10`) pour que les pistes rejouent l\'Arrangement.', shortcut: 'F10' },
    { kind: 'action', instruction: 'Sélectionne un clip de la timeline et duplique-le avec `Ctrl+D` : la copie se place juste après. Répète pour allonger une section.', shortcut: 'Ctrl+D' },
    { kind: 'action', instruction: 'Pose des repères : clique dans la zone de la règle (scrub area) puis sur le bouton **Set Locator**, ou clic droit > **Add Locator**. Pose-en un au début de chaque section. Double-clique un Locator pour le renommer (« Acte 1 », « Drop »...).', hint: 'Un Locator se supprime avec la touche `Suppr` (Delete) quand il est sélectionné.' },
    { kind: 'action', instruction: 'Clique sur un Locator pour sauter directement à cette section pendant la lecture. Parfait pour réécouter ton acte 3.' },
    { kind: 'quiz', question: 'Que fait le bouton Back to Arrangement ?', choices: ['Il enregistre le Set', 'Il ramène les pistes sur ce qui est écrit dans la timeline', 'Il supprime la vue Session'], answer: 1, explain: 'Quand tu lances un clip en Session, la piste quitte la timeline. Back to Arrangement la fait y revenir.' },
    { kind: 'quiz', question: 'À quoi servent les Locators ?', choices: ['À repérer et nommer les sections de l\'Arrangement', 'À ajouter de la réverb', 'À régler le tempo'], answer: 0, explain: 'Ils marquent les sections et permettent de naviguer d\'un clic.' },
    { kind: 'link', title: 'Manuel officiel : la vue Arrangement', url: MANUAL + 'arrangement-view/', note: 'Cherche « Locators » et « Recording » pour retrouver tout ce qu\'on vient de faire.' },
  ],
  unlocksCards: ['sc-record', 'sc-back-to-arr', 'sc-duplicate', 'sc3-arm-arrangement'],
};

const l3: Lesson = {
  id: 'ab-3-03', title: 'Éditer l\'arrangement', summary: 'Couper, insérer du silence, déplacer des sections, consolider.',
  minutes: 12, xp: 50,
  steps: [
    { kind: 'text', title: 'La timeline se sculpte', body: 'Une fois les clips posés, tu les retailles comme du montage vidéo. Quatre gestes à connaître : **couper** (Split), **insérer ou supprimer du temps** sur toutes les pistes, **déplacer** une section, **consolider** (fusionner) plusieurs clips.' },
    { kind: 'action', instruction: 'Clique dans un clip pour placer le curseur d\'édition, puis coupe-le avec `Ctrl+E` (**Split**). Tu obtiens deux clips que tu peux traiter séparément.', shortcut: 'Ctrl+E', hint: 'Tu peux aussi sélectionner une zone dans le clip : Split coupe aux deux bords.' },
    { kind: 'action', instruction: 'Sélectionne une zone de temps de 4 mesures dans la règle de l\'Arrangement (clique-glisse sur toutes les pistes). Appuie sur `Ctrl+I` (**Insert Silence**) : 4 mesures vides s\'insèrent et tout le reste se décale. Idéal pour faire une pause avant le drop.', shortcut: 'Ctrl+I', hint: 'Annule avec `Ctrl+Z` si ce n\'est pas ce que tu voulais.' },
    { kind: 'action', instruction: 'Garde une zone sélectionnée et appuie sur `Ctrl+Shift+Delete` (**Delete Time**) : le temps est supprimé sur toutes les pistes et la fin se rapproche.', shortcut: 'Ctrl+Shift+Delete' },
    { kind: 'action', instruction: 'Sélectionne une section complète (par exemple ton acte 2 sur toutes les pistes) et utilise `Ctrl+Shift+D` (**Duplicate Time**) pour la répéter juste après.', shortcut: 'Ctrl+Shift+D' },
    { kind: 'action', instruction: 'Déplace une section : sélectionne ses clips et fais-les glisser à l\'endroit voulu. Maintiens `Alt` pour ignorer la grille si besoin.', hint: 'Laisse la grille active la plupart du temps : tes sections restent alignées sur les mesures.' },
    { kind: 'action', instruction: 'Sélectionne plusieurs petits clips d\'une même piste et appuie sur `Ctrl+J` (**Consolidate**) : ils deviennent un seul clip. Pratique pour nettoyer.', shortcut: 'Ctrl+J' },
    { kind: 'quiz', question: 'Tu veux ajouter 4 mesures de silence avant le drop sur toutes les pistes. Que fais-tu ?', choices: ['Je sélectionne 4 mesures et j\'utilise Insert Silence', 'Je supprime les pistes', 'Je baisse le Master'], answer: 0, explain: '`Ctrl+I` insère du temps vide et décale tout ce qui suit.' },
    { kind: 'quiz', question: 'Quel raccourci coupe un clip à la position de la sélection ?', choices: ['Ctrl+E', 'Ctrl+J', 'Ctrl+L'], answer: 0, explain: '`Ctrl+E` : Split. `Ctrl+J` est Consolidate et `Ctrl+L` la boucle.' },
    { kind: 'link', title: 'Manuel officiel : la vue Arrangement', url: MANUAL + 'arrangement-view/', note: 'Cherche les commandes Split, Consolidate, Insert Silence, Duplicate Time et Delete Time.' },
  ],
  unlocksCards: ['sc-split', 'sc-consolidate', 'sc-loop-brace', 'sc3-insert-silence', 'sc3-delete-time', 'sc3-duplicate-time', 'sc3-paste-time', 'sc3-crop-clip'],
};

const l4: Lesson = {
  id: 'ab-3-04', title: 'L\'automation', summary: 'Dessiner des enveloppes : volume, filtre, montée de build-up.',
  minutes: 14, xp: 60,
  steps: [
    { kind: 'text', title: 'Faire bouger un réglage dans le temps', body: 'L\'**automation**, c\'est un réglage (volume, filtre, réverb…) qui change tout seul pendant le morceau. Elle se dessine sous forme d\'**enveloppe** : une ligne avec des **points** (breakpoints) que tu déplaces.\n\nC\'est la base des montées, des ouvertures de filtre et des entrées en douceur.' },
    { kind: 'action', instruction: 'En vue Arrangement, appuie sur `A` pour afficher l\'**Automation Mode**. Sur une piste de pad ou de cordes, clique sur le potard de volume (ou un réglage de device) : son enveloppe apparaît.', shortcut: 'A', hint: 'Les deux menus déroulants de la piste (Device, puis Control) choisissent ce que tu automatises. Une LED indique les paramètres déjà automatisés.' },
    { kind: 'action', instruction: 'Ajoute des points : clique sur la ligne pour créer un point (mode dessin coupé). Déplace-le en glissant. Un clic sur un point le supprime.', hint: 'Un double-clic dans un espace vide de l\'enveloppe ajoute aussi un point. Clic droit > **Edit Value** pour une valeur précise.' },
    { kind: 'action', instruction: 'Active le **mode dessin** avec `B` et trace une rampe à la main. Coupe-le avec `B`. Maintenir `B` pendant que tu édites inverse temporairement le mode.', shortcut: 'B' },
    { kind: 'action', instruction: 'Courbe un segment : maintiens `Alt` et glisse la ligne entre deux points. `Alt` + double-clic la redresse.', shortcut: 'Alt+glisser', hint: 'Une courbe douce évite l\'effet « escalier » sur un fondu.' },
    { kind: 'liveCheck', check: { type: 'device', name: 'Auto Filter' }, instruction: 'Mets un **Auto Filter** (Audio Effects) sur une piste de synthé ou de pad. Sur les 8 mesures avant ton drop, automatise sa fréquence de coupure (**Frequency**) : elle part bas et monte progressivement vers le haut. C\'est un build-up classique.', hint: 'Commence avec un son fermé et sombre qui s\'ouvre. Pour un pad orchestral, ajoute un fondu de volume du silence vers la normale.' },
    { kind: 'action', instruction: 'Teste le **Re-Enable Automation** : tourne le potard automatisé pendant la lecture. Le bouton orange de la Control Bar s\'allume. Clique dessus pour que l\'automation reprenne la main.', hint: 'Pour supprimer l\'automation d\'un réglage : `Ctrl+Backspace` ou clic droit > Delete Automation.' },
    { kind: 'quiz', question: 'Quelle touche active ou coupe le mode dessin (Draw Mode) ?', choices: ['B', 'D', 'M'], answer: 0, explain: '`B` : Draw Mode. Hors de ce mode, tu ajoutes des points en cliquant.' },
    { kind: 'quiz', question: 'Pour un build-up avec un filtre, que fait-on ?', choices: ['On baisse le volume du kick', 'On automatise la fréquence de coupure pour l\'ouvrir progressivement', 'On change la tonalité'], answer: 1, explain: 'Un filtre qui s\'ouvre donne l\'impression d\'un son qui se rapproche et qui monte.' },
    { kind: 'link', title: 'Manuel officiel : automation et enveloppes', url: MANUAL + 'automation-and-editing-envelopes/', note: 'Lis les parties sur le mode dessin, les points, les courbes et Re-Enable Automation.' },
  ],
  unlocksCards: ['sc-draw-mode', 'sc3-automation-mode', 'sc3-draw-hold', 'sc3-automation-curve', 'sc3-delete-automation', 'sc3-hide-grid'],
};

const l5: Lesson = {
  id: 'ab-3-05', title: 'Clips audio et warping', summary: 'Le bouton Warp, les modes Beats et Complex, les Warp Markers.',
  minutes: 12, xp: 50,
  steps: [
    { kind: 'text', title: 'Un audio qui suit ton tempo', body: 'Un clip audio (une boucle de batterie, un enregistrement) a son propre tempo. Le **warping** étire ou compresse le son pour qu\'il suive le tempo de ton Set, sans changer la hauteur.\n\nLe bouton **Warp** du clip active ça. Le **mode de warp** choisit l\'algorithme.' },
    { kind: 'text', title: 'Quel mode choisir ?', body: '- **Beats** : boucles rythmiques, batterie, électro.\n- **Tones** : sons à une seule note à la fois (voix, basse).\n- **Texture** : sons sans hauteur nette, nappes, bruit, orchestre polyphonique.\n- **Re-Pitch** : tempo et hauteur changent ensemble, comme un vinyle.\n- **Complex** : sons mixtes, morceaux complets.\n- **Complex Pro** : variante de Complex, un peu plus gourmande en CPU.' },
    { kind: 'action', instruction: 'Glisse une boucle de batterie du Browser (catégorie **Samples** ou **Drums**) sur une piste audio. Double-clique sur le clip pour ouvrir la vue Clip, repère le bouton **Warp**.', hint: 'Si le clip est trop rapide ou trop lent, change le tempo du Set : tu verras le clip suivre.' },
    { kind: 'action', instruction: 'Vérifie le mode de warp du clip : pour une boucle de batterie, choisis **Beats**. Change le tempo du Set de 100 à 120, écoute : la boucle suit.' },
    { kind: 'action', instruction: 'Essaie le mode **Complex** sur le même clip. Compare le rendu. Pour un morceau complet ou un son mixte, c\'est le bon choix.', hint: 'Si Live utilise un mode qui sonne mal, essaie les autres. L\'oreille décide.' },
    { kind: 'action', instruction: 'Dans la vue Clip, double-clique dans la moitié haute de la forme d\'onde pour créer un **Warp Marker** sur un temps fort. Glisse-le pour recaler le son sur la grille.', hint: 'Un Warp Marker verrouille un point du son à une position précise de la timeline.' },
    { kind: 'action', instruction: 'Désactive **Warp** sur un son court (un impact, un « one-shot »). Il jouera à sa vitesse d\'origine.', hint: 'Les sons sans rythme, comme des textures, des impacts ou de la voix parlée, se jouent souvent non warpés.' },
    { kind: 'quiz', question: 'Quel mode pour une boucle de batterie ?', choices: ['Beats', 'Complex Pro', 'Re-Pitch'], answer: 0, explain: '**Beats** est fait pour les sons rythmiques.' },
    { kind: 'quiz', question: 'Quel mode pour un morceau complet avec mélodie et rythme ?', choices: ['Beats', 'Complex', 'Texture'], answer: 1, explain: '**Complex** gère les sons mixtes comme les morceaux entiers.' },
    { kind: 'link', title: 'Manuel officiel : clips audio, tempo et warping', url: MANUAL + 'audio-clips-tempo-and-warping/', note: 'Lis la liste des modes de warp (Beats, Tones, Texture, Re-Pitch, Complex, Complex Pro) et la partie sur les Warp Markers.' },
  ],
  unlocksCards: ['sc3-reverse-audio', 'sc-new-audio-track'],
};

const l6: Lesson = {
  id: 'ab-3-06', title: 'Mixage 1 : volume, pan, gain staging', summary: 'Équilibrer les niveaux et ne pas saturer le Main.',
  minutes: 12, xp: 50,
  steps: [
    { kind: 'text', title: 'Mixer, c\'est équilibrer', body: 'Mixer, c\'est faire de la place à chaque son. Premier outil : le **volume** de chaque piste. Deuxième : le **pan** (gauche/droite).\n\nRègle d\'or : **ne pas saturer la piste Main**. Dans Live 12, la piste de sortie s\'appelle **Main** (anciennement Master). Si son niveau dépasse 0 dB, le son sort déformé.' },
    { kind: 'text', title: 'Gain staging', body: 'Le **gain staging**, c\'est régler les niveaux à chaque étape pour garder de la **marge** (le **headroom**).\n\nUn bon départ : vise des pics autour de **-6 dB** sur le Main avant l\'export. Tu pourras toujours monter le volume à l\'écoute, mais tu ne peux pas réparer une saturation.' },
    { kind: 'action', instruction: 'Affiche le mixeur de la vue Arrangement (`Ctrl+Alt+M` pour le montrer ou le masquer). Repère pour chaque piste le **volume**, le **pan**, les boutons **Solo** et l\'activateur de piste.', shortcut: 'Ctrl+Alt+M', hint: 'Tu peux aussi utiliser les petits boutons du coin bas droit de la fenêtre pour choisir quelles sections du mixeur sont visibles.' },
    { kind: 'action', instruction: 'Lance ton morceau et regarde les **indicateurs de niveau** de la piste Main. Baisse les volumes des pistes pour que les pics restent environ sous -6 dB, sans que ça sature (rouge).', hint: 'Si tu tires un fader trop haut à droite de 0 dB, c\'est trop. Baisse les pistes plutôt que de monter celles qui sont faibles.' },
    { kind: 'action', instruction: 'Règle d\'abord le **kick** et la **basse**, puis ajoute le reste en dessous. Écoute chaque instrument en solo (touche `S`) puis ensemble.', shortcut: 'S', hint: 'Dans la musique électro, le kick et la basse sont le socle. Orchestral : pense aux cordes graves et percussions.' },
    { kind: 'action', instruction: 'Joue avec le **pan** : place des cordes un peu à gauche, des cuivres un peu à droite, les éléments centraux (kick, basse, voix) restent au centre. Double-clique sur le potard de pan pour le recentrer.', hint: 'Le grave reste au centre : un kick sur le côté sonne bizarre.' },
    { kind: 'quiz', question: 'Où doit rester le niveau de la piste Main ?', choices: ['Dans le rouge, plus fort = mieux', 'Sous 0 dB, avec de la marge (headroom)', 'À -60 dB'], answer: 1, explain: 'Au-dessus de 0 dB, le son se déforme à la sortie.' },
    { kind: 'quiz', question: 'Où place-t-on le kick et la basse dans l\'image stéréo ?', choices: ['Au centre', 'Tout à gauche', 'Tout à droite'], answer: 0, explain: 'Le grave reste centré pour être stable et puissant.' },
    { kind: 'link', title: 'Manuel officiel : mixage', url: MANUAL + 'mixing/', note: 'Lis les parties sur le volume, le pan, les indicateurs de niveau et la piste Main.' },
  ],
  unlocksCards: ['mix-headroom', 'mix-gain-staging', 'sc3-mixer-toggle', 'sc-solo'],
};

const l7: Lesson = {
  id: 'ab-3-07', title: 'Mixage 2 : l\'EQ Eight', summary: 'Couper les basses inutiles et nettoyer la boue 200-400 Hz.',
  minutes: 12, xp: 55,
  steps: [
    { kind: 'text', title: 'Les bandes de fréquences', body: 'Chaque son occupe une zone de **fréquences** (en Hz). Repères :\n\n- **Grave** (40-150 Hz) : kick, basse.\n- **Bas-médium** (200-400 Hz) : la **boue** quand tout s\'y empile.\n- **Médium** (500 Hz-2 kHz) : le corps des instruments.\n- **Haut-médium** (2-5 kHz) : la présence.\n- **Aigus** (au-dessus de 8-10 kHz) : l\'air, la brillance.' },
    { kind: 'text', title: 'L\'EQ Eight', body: '**EQ Eight** est l\'égaliseur de Live : jusqu\'à **huit bandes**. Il propose des filtres **Low Cut** (12 ou 48 dB/octave), **High Cut**, **Low Shelf**, **High Shelf**, **Peak** et **Notch**.\n\nPrincipe : **couper d\'abord ce qui gêne**, booster peu. Pads et cordes n\'ont rien à faire dans le grave : leur basse mange la place du kick.' },
    { kind: 'liveCheck', check: { type: 'device', name: 'EQ Eight' }, instruction: 'Sur une piste de pad ou de cordes, ajoute **EQ Eight** (Audio Effects > EQ Eight). Appuie sur la touche de lecture pour jouer ton morceau.' },
    { kind: 'action', instruction: 'Choisis un filtre **Low Cut** (par exemple 48 dB) sur la première bande et place-le vers **100 à 150 Hz**. Monte-le tant que le son ne perd pas son corps. Écoute avec et sans l\'EQ.', hint: 'Désactive l\'effet avec son bouton en haut à gauche pour comparer. Si les cordes sonnent « fines » trop vite, redescends un peu.' },
    { kind: 'action', instruction: 'Active l\'affichage du spectre (**Analyze**) dans EQ Eight pour voir où se concentre l\'énergie.', hint: 'C\'est un repère visuel : l\'oreille a toujours le dernier mot.' },
    { kind: 'action', instruction: 'Nettoie la boue : ajoute une bande **Peak**, creuse de 2 à 3 dB vers **250-350 Hz** sur un instrument qui encombre (accords, pad). Cherche le point où le son devient plus clair, sans le creuser à l\'excès.', hint: 'Fais un petit geste. Une coupe de 2 dB suffit souvent.' },
    { kind: 'action', instruction: 'Teste les **Low Cut** sur plusieurs pistes (cordes, pad, hi-hats, reverb Return). Écoute si ton kick et ta basse respirent mieux.', hint: 'Ne coupe pas les pistes qui doivent justement porter le grave : kick, basse, cordes graves ou contrebasse.' },
    { kind: 'quiz', question: 'Pourquoi appliquer un Low Cut aux pads et cordes ?', choices: ['Pour libérer le grave pour le kick et la basse', 'Pour les rendre plus forts', 'Pour changer leur tonalité'], answer: 0, explain: 'Moins de grave inutile = un mix plus propre et plus puissant.' },
    { kind: 'quiz', question: 'Où se trouve la « boue » d\'un mix ?', choices: ['Vers 200-400 Hz', 'Au-dessus de 15 kHz', 'Sous 20 Hz'], answer: 0, explain: 'Trop de sons dans le bas-médium rendent le mix confus.' },
    { kind: 'link', title: 'Manuel officiel : EQ Eight', url: MANUAL + 'live-audio-effect-reference/', note: 'Dans cette page de référence, cherche la section « EQ Eight » : types de filtres, Adaptive Q, Analyze.' },
  ],
  unlocksCards: ['mix-freq-bass', 'mix-freq-mud', 'mix-freq-air', 'mix-low-cut', 'mix-eq-cut'],
};

const l8: Lesson = {
  id: 'ab-3-08', title: 'Mixage 3 : compresseurs et side-chain', summary: 'Compressor, Glue Compressor et l\'effet « pompe » de la house.',
  minutes: 14, xp: 60,
  steps: [
    { kind: 'text', title: 'Le compresseur', body: 'Un **compresseur** réduit l\'écart entre les sons forts et faibles. Il agit quand le signal dépasse le **Threshold** (seuil). Le **Ratio** règle la force de la réduction. **Attack** et **Release** règlent la vitesse.\n\nDans **Compressor**, un indicateur orange (**Gain Reduction**) montre combien de dB sont retirés. **Makeup** rattrape le volume perdu.' },
    { kind: 'liveCheck', check: { type: 'device', name: 'Compressor' }, instruction: 'Ajoute **Compressor** (Audio Effects > Dynamics) sur ta piste de basse ou de percussion. Baisse le **Threshold** jusqu\'à voir le Gain Reduction bouger sur les notes les plus fortes (2 à 4 dB).', hint: 'Commence doux : Ratio autour de 2:1 à 4:1, Attack moyenne.' },
    { kind: 'action', instruction: 'Allonge l\'**Attack** puis raccourcis-la. Écoute : une attaque lente laisse passer le claquement du début de note, une attaque rapide l\'écrase.' },
    { kind: 'liveCheck', check: { type: 'device', name: 'Glue Compressor' }, instruction: 'Ajoute **Glue Compressor** sur un groupe de pistes (par exemple tes percussions groupées avec `Ctrl+G`). Règle un **Ratio** faible, un **Threshold** pour 1 à 3 dB de réduction et ajuste **Makeup**.', shortcut: 'Ctrl+G', hint: 'Le Glue Compressor sert à « coller » les pistes entre elles. Laisse **Soft Clip** désactivé pour le moment.' },
    { kind: 'text', title: 'Le side-chain, pour la house', body: 'Le **side-chain** : on déclenche le compresseur d\'une piste avec le **signal d\'une autre**. On l\'utilise sur la basse ou les accords, déclenché par le **kick**. À chaque kick, la basse baisse une fraction de seconde. Effet « pompe » façon Justice ou Fred again...\n\nLe signal du side-chain sert seulement de déclencheur : on ne l\'entend pas.' },
    { kind: 'action', instruction: 'Mets un kick à quatre temps (un coup par temps) sur une piste. Sur la piste de basse ou d\'accords, ajoute **Compressor**. Ouvre la section **Sidechain** en cliquant sur son bouton pour l\'activer.', hint: 'Si tu ne vois pas la section Sidechain, clique sur la petite flèche du Compressor pour déplier le panneau.' },
    { kind: 'action', instruction: 'Dans le sélecteur de source du Sidechain (**Audio From**), choisis la piste du **kick**. Baisse le **Threshold** : la basse « pompe » à chaque kick. Règle **Release** pour que ça remonte juste avant le coup suivant.', hint: 'Si le kick n\'agit pas assez, baisse encore le Threshold ou monte le Ratio. Si c\'est trop, fais l\'inverse. Pas d\'effet : vérifie le sélecteur Audio From.' },
    { kind: 'quiz', question: 'Que fait le Threshold ?', choices: ['Il fixe le niveau à partir duquel la compression commence', 'Il règle le volume final', 'Il fixe le tempo'], answer: 0, explain: 'Au-dessus du seuil, le compresseur agit.' },
    { kind: 'quiz', question: 'Dans le side-chain d\'une house, qu\'est-ce qui déclenche la compression de la basse ?', choices: ['Le kick', 'Le tempo', 'Le Master'], answer: 0, explain: 'Le kick est la source qui déclenche, la basse est la piste compressée.' },
    { kind: 'quiz', question: 'Pour l\'épique orchestral, quel usage est le plus utile ?', choices: ['Du side-chain très marqué sur les cordes', 'Un Glue Compressor léger pour coller un groupe de cordes ou de percussions', 'Aucun traitement du tout, jamais'], answer: 1, explain: 'En orchestral, on cherche de la cohésion et du naturel. Une compression douce suffit.' },
    { kind: 'link', title: 'Manuel officiel : Compressor et Glue Compressor', url: MANUAL + 'live-audio-effect-reference/', note: 'Cherche les sections « Compressor » (avec Sidechain) et « Glue Compressor ».' },
  ],
  unlocksCards: ['mix-compressor', 'mix-ratio', 'mix-attack-release', 'mix-sidechain', 'mix-glue', 'sc-group'],
};

const l9: Lesson = {
  id: 'ab-3-09', title: 'Espace : Return, Reverb et Delay', summary: 'Envois A/B, profondeur orchestrale.',
  minutes: 12, xp: 50,
  steps: [
    { kind: 'text', title: 'Insert ou send ?', body: 'Un effet en **insert** est placé sur la piste : tout le son passe dedans. Un effet en **send** est placé sur une piste **Return** : plusieurs pistes y envoient une partie de leur son avec un potard **Send**.\n\nPour la réverb et le delay, on utilise presque toujours les **Returns** : c\'est plus économique et ça donne un même « espace » à tous les instruments.' },
    { kind: 'liveCheck', check: { type: 'device', name: 'Reverb' }, instruction: 'Crée une piste Return avec `Ctrl+Alt+T`. Renomme-la « Reverb » (`Ctrl+R`). Glisse un effet **Reverb** dessus.', shortcut: 'Ctrl+Alt+T', hint: 'Ton Set en a peut-être déjà. Les pistes Return sont nommées A, B…' },
    { kind: 'action', instruction: 'Règle le **Dry/Wet** de la Reverb sur **100 %** : sur un Return, on ne veut que l\'effet. Le son original reste sur la piste d\'origine.', hint: 'Si tu laisses du son sec dans le Return, tu doubles le signal et ça sonne bizarre.' },
    { kind: 'liveCheck', check: { type: 'device', name: 'Delay' }, instruction: 'Crée un deuxième Return (`Ctrl+Alt+T`), nomme-le « Delay » et mets-y un **Delay** (Dry/Wet à 100 %, **Feedback** modéré).', shortcut: 'Ctrl+Alt+T' },
    { kind: 'action', instruction: 'Sur tes pistes, utilise les potards **Send A** (réverb) et **Send B** (delay) pour envoyer du son. Cordes : beaucoup de réverb. Kick et basse : très peu, voire rien.', hint: 'Si les potards Send sont absents, vérifie que la section **Sends** du mixeur est visible.' },
    { kind: 'liveCheck', check: { type: 'device', name: 'EQ Eight' }, instruction: 'Ajoute un **EQ Eight** sur le Return de la réverb : un **Low Cut** vers 200 Hz et un **High Cut** pour la rendre plus sombre. La réverb ne vient plus encombrer le grave.', hint: 'Une réverb sans grave rend le mix plus propre.' },
    { kind: 'text', title: 'Profondeur orchestrale', body: 'Pour un effet de salle réaliste : plus un instrument est **loin**, plus il a de réverb, moins d\'aigus et un volume plus bas. Les cordes devant avec peu de réverb, les cuivres et chœurs derrière avec davantage. Le tout dans la **même** réverb sur un Return : l\'ensemble sonne dans la même salle.' },
    { kind: 'quiz', question: 'Sur un Return, quel réglage de Dry/Wet pour une réverb ?', choices: ['0 %', '100 %', '50 %'], answer: 1, explain: 'Le son sec reste sur la piste d\'origine, le Return ne renvoie que l\'effet.' },
    { kind: 'quiz', question: 'Pour qu\'un instrument semble plus loin, on…', choices: ['Augmente sa réverb et baisse son volume', 'Coupe sa réverb et monte son volume', 'Le met en solo'], answer: 0, explain: 'Plus de réverb et moins de volume donnent de la distance.' },
    { kind: 'quiz', question: 'Quelle différence entre un insert et un send ?', choices: ['Aucune', 'Un insert est sur la piste, un send envoie vers une piste Return', 'Un send sert à exporter'], answer: 1, explain: 'Le Return mutualise un effet pour plusieurs pistes.' },
    { kind: 'link', title: 'Manuel officiel : mixage (Returns et Sends)', url: MANUAL + 'mixing/', note: 'Cherche la partie sur les pistes Return, les potards Send et le choix Pre/Post.' },
  ],
  unlocksCards: ['mix-send-insert', 'mix-depth', 'sc-new-return'],
};

const l10: Lesson = {
  id: 'ab-3-10', title: 'Exporter + mini-projet : une minute épique', summary: 'Arranger en 3 actes, mixer, exporter en WAV.',
  minutes: 15, xp: 70,
  steps: [
    { kind: 'text', title: 'Exporter son morceau', body: 'L\'export transforme ton Set en fichier audio. La commande s\'appelle **Export Audio/Video** : `Ctrl+Shift+R`. Dans la boîte de dialogue : **Rendered Track** (Main pour tout le mix), **Render Start** et **Render Length**.\n\nEn dessous : **File Type** (WAV, AIFF, FLAC), **Bit Depth**, **Sample Rate** et **Encode MP3**.' },
    { kind: 'text', title: 'WAV, MP3, et précautions', body: '- **WAV** : sans perte, pour garder et pour masteriser. Choisis **24 bits** pour l\'archive.\n- **MP3** : léger, pour partager. L\'export Live encode en 320 kbps.\n- **Normalize** : ajuste le niveau du fichier. Utile pour écouter fort, mais il ne remplace pas un vrai mixage. Si ton Main sature, normaliser ne réparera rien.\n- Si tu exportes en 16 bits, utilise les **Dither Options**.\n- Avant d\'exporter : le Main ne doit pas saturer, et la zone exportée doit être la bonne.' },
    { kind: 'quiz', question: 'Quel raccourci ouvre Export Audio/Video ?', choices: ['Ctrl+Shift+R', 'Ctrl+E', 'Ctrl+S'], answer: 0, explain: '`Ctrl+Shift+R`.' },
    { kind: 'quiz', question: 'Quel format garde toute la qualité ?', choices: ['MP3', 'WAV', 'Les deux pareil'], answer: 1, explain: 'WAV est sans perte. MP3 est compressé.' },
    { kind: 'text', title: 'Le mini-projet', body: 'Objectif : **une minute épique en 3 actes**, arrangée, mixée, exportée. Utilise tes boucles des chapitres précédents (accords, cordes, percussions). Style libre : Notos Orchestra, Woodkid, ou un morceau plus électro à la Worakls.' },
    { kind: 'action', instruction: 'Fixe le tempo (par exemple 110 BPM). Prévois environ 24 à 28 mesures : **Acte 1** (8 mesures, calme), **Acte 2** (8 à 10 mesures, tension), **Acte 3** (8 à 10 mesures, climax).', hint: 'À 110 BPM, une mesure dure environ 2,2 secondes : 27 mesures font à peu près une minute.' },
    { kind: 'action', instruction: 'Enregistre ton arrangement avec Arrangement Record (`F9`) en lançant tes scènes, ou assemble-le en copiant les clips. Pose un **Locator** au début de chaque acte et nomme-les.', shortcut: 'F9' },
    { kind: 'action', instruction: 'Acte 1 : piano ou nappe seule. Acte 2 : ajoute les cordes et les percussions, et automatise un **Auto Filter** qui s\'ouvre. Acte 3 : tout le monde joue. Fais un grand silence d\'un temps avant l\'acte 3 avec **Insert Silence** (`Ctrl+I`) si tu veux un effet « suspension ».', shortcut: 'Ctrl+I' },
    { kind: 'action', instruction: 'Mixe : règle les volumes, place un **Low Cut** sur les cordes et pads avec EQ Eight, envoie les cordes et cuivres vers un Return de **Reverb**. Contrôle que le **Main** ne dépasse pas 0 dB, avec un peu de marge.' },
    { kind: 'action', instruction: 'Sélectionne l\'ensemble de ton morceau dans la règle de l\'Arrangement, puis ouvre `Ctrl+Shift+R`. Choisis **Main** dans **Rendered Track**, **WAV**, **24 bits**, laisse **Normalize** décoché pour ce premier export. Clique sur **Export** et choisis un nom.', shortcut: 'Ctrl+Shift+R', hint: 'Sans sélection, Live exporte tout le Set. Ajoute un peu de longueur à la fin pour que la réverb se termine.' },
    { kind: 'action', instruction: 'Écoute le fichier exporté en dehors de Live (lecteur Windows, casque, enceintes de téléphone). Note ce qui sonne trop fort, trop sourd ou trop brillant pour ton prochain mix. Sauvegarde le Set (`Ctrl+S`).', shortcut: 'Ctrl+S' },
    { kind: 'link', title: 'Manuel officiel : exporter des fichiers', url: MANUAL + 'managing-files-and-sets/', note: 'Cherche la section « Exporting Audio/Video » : tous les champs de la boîte de dialogue sont expliqués.' },
  ],
  unlocksCards: ['sc3-export-audio', 'sc-export', 'mix-three-acts', 'sc-save'],
};

export const abletonChapter3: Chapter = {
  id: 'ab-3', space: 'ableton', title: 'Arranger, automatiser, mixer', subtitle: 'Du clip au morceau fini : structure, automation, mix et export.',
  lessons: [l1, l2, l3, l4, l5, l6, l7, l8, l9, l10],
};
