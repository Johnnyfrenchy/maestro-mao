// Raccourcis Ableton Live 12 (Windows) et Launchkey MK4.
// Sources : manuel Ableton Live 12 en français (ch. 41 « Raccourcis-clavier de Live », 17.3.2 clavier MIDI
// d'ordinateur, 10 Édition MIDI, 19 Enregistrement), vérifié le 2026-12-19, et guides Novation Launchkey MK4 (support.novationmusic.com).
import type { Flashcard } from './types';

const sc = (id: string, front: string, back: string, note?: string): Flashcard => ({ id: `sc-${id}`, deck: 'raccourcis', front, back, note });
const lk = (id: string, front: string, back: string, note?: string): Flashcard => ({ id: `lk-${id}`, deck: 'launchkey', front, back, note });

export const SHORTCUTS: Flashcard[] = [
  // Vues et fenêtres
  sc('toggle-view', 'Basculer entre l\'écran Session et l\'écran Arrangement', '`Tab`', 'Le raccourci le plus utile pour naviguer dans Live.'),
  sc('clip-device', 'Basculer entre la fenêtre Clip et la fenêtre Périphériques (en bas)', '`Shift+Tab`', 'Clip View / Device View en anglais. `F12` fait la même chose.'),
  sc('browser', 'Afficher / masquer le navigateur (Browser)', '`Ctrl+Alt+B`', 'Pratique pour gagner de la place sur un petit écran. `Alt+5` met le clavier dans le navigateur.'),
  sc('overview', 'Afficher / masquer la Vue générale (Overview)', '`Ctrl+Alt+O`', 'La mini-carte de ton morceau, en haut à droite.'),
  sc('inout', 'Afficher / masquer la section Entrée/Sortie (In/Out) des pistes', '`Ctrl+Alt+I`', 'Là où on choisit l\'entrée MIDI et la sortie d\'une piste.'),
  sc('fullscreen', 'Passer Live en plein écran', '`F11`'),
  sc('settings', 'Ouvrir les Réglages (Settings)', '`Ctrl+,`', 'Sous Windows : menu Options > Réglages. Ici tu règles audio, MIDI et le Launchkey.'),
  sc('second-window', 'Ouvrir la seconde fenêtre (Session et Arrangement côte à côte)', '`Ctrl+Shift+W`', 'Utile avec deux écrans.'),
  // Fichiers
  sc('new', 'Nouveau Set Live', '`Ctrl+N`'),
  sc('open', 'Ouvrir un Set Live', '`Ctrl+O`'),
  sc('save', 'Sauver le Set Live', '`Ctrl+S`', 'Fais-le souvent, comme un réflexe.'),
  sc('save-as', 'Sauver Set Live sous… (Save Live Set As)', '`Ctrl+Shift+S`', 'Parfait pour garder une version « v2 » avant d\'oser un gros changement.'),
  sc('export', 'Exporter Audio/Vidéo (Export Audio/Video)', '`Ctrl+Shift+R`', 'Pour sortir ton morceau en WAV ou MP3.'),
  // Édition
  sc('cut', 'Couper', '`Ctrl+X`'),
  sc('copy', 'Copier', '`Ctrl+C`'),
  sc('paste', 'Coller', '`Ctrl+V`'),
  sc('duplicate', 'Dupliquer la sélection', '`Ctrl+D`', 'Sur un clip, une piste, une note, un device... et même une zone de la timeline.'),
  sc('delete', 'Supprimer la sélection', '`Suppr`'),
  sc('undo', 'Annuler', '`Ctrl+Z`', 'Tu peux remonter loin : n\'aie pas peur d\'essayer.'),
  sc('redo', 'Rétablir (annuler l\'annulation)', '`Ctrl+Y`'),
  sc('rename', 'Renommer (piste, clip, scène)', '`Ctrl+R`', 'Nommer ses pistes, c\'est se faciliter la vie plus tard.'),
  sc('select-all', 'Tout sélectionner', '`Ctrl+A`'),
  sc('ignore-grid', 'Déplacer sans accrochage à la grille', 'Maintenir `Alt` en glissant', 'Pratique pour décaler une note ou un clip « à l\'oreille ».'),
  // Pistes
  sc('new-midi-track', 'Créer une piste MIDI', '`Ctrl+Shift+T`', 'Créer > Insérer Piste MIDI.'),
  sc('new-audio-track', 'Créer une piste audio', '`Ctrl+T`', 'Créer > Insérer Piste audio.'),
  sc('new-return', 'Créer une piste de retour (Return)', '`Ctrl+Alt+T`', 'Pour une réverb ou un delay partagés.'),
  sc('group', 'Grouper les pistes sélectionnées', '`Ctrl+G`', 'Parfait pour regrouper toutes tes cordes dans un « Strings ».'),
  sc('ungroup', 'Dégrouper', '`Ctrl+Shift+G`'),
  sc('arm', 'Armer la piste sélectionnée pour l\'enregistrement', '`C`', 'Le bouton Armer (Arm), rond, sous la piste.'),
  sc('solo', 'Mettre la piste en solo', '`S`', 'Maintenu une demi-seconde, `S` agit seulement le temps de l\'appui.'),
  sc('deactivate-track', 'Désactiver / réactiver une piste ou un clip', '`0`', 'Équivalent d\'un mute « dur ».'),
  sc('fold', 'Replier / déplier les pistes sélectionnées', '`U`', 'Écran Arrangement : gagne de la place verticale. `Alt+U` déplie tout.'),
  // Transport
  sc('play-stop', 'Lecture / arrêt (Play / Stop)', '`Espace`'),
  sc('continue', 'Reprendre la lecture là où elle s\'est arrêtée', '`Shift+Espace`'),
  sc('home', 'Revenir au début du morceau', '`Début` (Home)', 'La touche Début/Orig, au-dessus des flèches.'),
  sc('record', 'Enregistrement d\'Arrangement (Arrangement Record)', '`F9`'),
  sc('record-session', 'Enregistrer en écran Session (Session Record)', '`Ctrl+Shift+F9`'),
  sc('back-to-arr', 'Retour à l\'Arrangement (Back to Arrangement)', '`F10`', 'Quand le bouton orange s\'allume après avoir lancé des clips en écran Session.'),
  sc('metronome', 'Activer / couper le métronome', '`O`', 'Le bouton est dans la barre de contrôle, avec le menu du décompte à côté.'),
  // Boucle, zoom
  sc('loop-brace', 'Activer / désactiver l\'accolade de boucle sur la sélection (Loop)', '`Ctrl+L`', 'Transforme la zone sélectionnée en boucle dans l\'écran Arrangement.'),
  sc('select-loop', 'Sélectionner le contenu de la boucle', '`Ctrl+Shift+L`'),
  sc('zoom-in', 'Zoomer dans la timeline', '`+`'),
  sc('zoom-out', 'Dézoomer dans la timeline', '`-`'),
  sc('zoom-selection', 'Zoomer sur la sélection', '`Z`', '`X` pour revenir au zoom précédent.'),
  sc('zoom-window', 'Agrandir / réduire toute la fenêtre de Live', '`Ctrl++` / `Ctrl+-`', 'Pour une interface plus lisible.'),
  // Clips et MIDI
  sc('draw-mode', 'Activer / désactiver le mode Dessin (Draw Mode)', '`B`', 'Dans l\'éditeur de notes : clique-glisse pour dessiner des notes. Maintenu, `B` agit le temps de l\'appui.'),
  sc('quantize', 'Quantifier les notes ou clips sélectionnés', '`Ctrl+U`', 'Cale les notes sur la grille.'),
  sc('quantize-settings', 'Ouvrir les réglages de quantification', '`Ctrl+Shift+U`'),
  sc('fold-notes', 'Éditeur de notes : n\'afficher que les lignes qui ont des notes (Fold)', '`F`', 'Bouton Fold, « Limiter aux notes ». L\'éditeur doit avoir le focus.'),
  sc('highlight-scale', 'Éditeur de notes : Surligner gamme (Highlight Scale)', '`K`', 'Les lignes de la gamme du clip passent en violet (Mode Gamme activé).'),
  sc('split', 'Diviser un clip à la sélection (Split)', '`Ctrl+E`', 'Écran Arrangement.'),
  sc('consolidate', 'Consolider la sélection en un seul clip (Consolidate)', '`Ctrl+J`'),
  sc('launch', 'Lancer le clip sélectionné (écran Session)', '`Entrée`'),
  sc('new-midi-clip', 'Insérer un clip MIDI vide dans le slot sélectionné', '`Ctrl+Shift+M`', 'Écran Session.'),
  sc('new-scene', 'Insérer une scène', '`Ctrl+I`', 'Écran Session. En Arrangement, `Ctrl+I` insère du silence.'),
  // Navigateur et clavier
  sc('search', 'Chercher dans le navigateur', '`Ctrl+F`'),
  sc('hotswap', 'Remplacement à chaud (Hot-Swap) : changer de son depuis le navigateur', '`Q`', 'Essaie des presets en gardant tes notes.'),
  sc('computer-keyboard', 'Jouer du MIDI avec le clavier de l\'ordinateur', '`M`', 'Clavier MIDI d\'ordinateur. Sur AZERTY : Q S D F… = touches blanches, rangée du dessus = noires, `W`/`X` = octave, `C`/`V` = dynamique.'),

  // Ajouts vérifiés dans le manuel FR (ch. 41 « Raccourcis-clavier de Live »)
  sc('info-view', 'Afficher / masquer la fenêtre Info (elle explique ce que tu survoles)', '`Shift+?`', 'Sur AZERTY : `Shift` + la touche `,` (celle du point d\'interrogation). Ton meilleur prof intégré.'),
  sc('capture-midi', 'Capture MIDI : récupérer ce que tu viens de jouer', '`Ctrl+Shift+C`', 'Ou le bouton Capture MIDI de la barre de contrôle. Marche dans les deux écrans.'),
  sc('export-midi', 'Exporter un clip en fichier MIDI (.mid)', '`Ctrl+Shift+E`', 'Sélectionne le clip MIDI d\'abord. Pratique pour passer une idée à un autre logiciel.'),
  sc('preview', 'Navigateur : pré-écouter l\'élément sélectionné', '`Shift+Entrée`', 'Le bouton casque en bas du navigateur active la pré-écoute automatique.'),
  sc('key-map', 'Activer / quitter le mode d\'affectation aux touches (Key Map)', '`Ctrl+K`', 'Pour lancer un clip ou couper une piste avec une touche du clavier d\'ordinateur.'),
  sc('track-activators', 'Couper / réactiver les pistes 1 à 8', '`F1` … `F8`', 'L\'activateur de piste, le bouton jaune numéroté.'),
  sc('bounce', 'Bouncer la sélection dans une nouvelle piste audio', '`Ctrl+B`', 'Transforme du MIDI ou des effets en audio, pour figer une idée.'),
  sc('freeze', 'Geler / dégeler les pistes sélectionnées (Freeze)', '`Ctrl+Alt+Shift+F`', 'Soulage le processeur : la piste est calculée en audio, tu peux la dégeler quand tu veux.'),
  sc('fades', 'Créer des fondus sur les clips sélectionnés (Arrangement)', '`Ctrl+Alt+F`', 'Évite les clics au début et à la fin des clips audio.'),
  sc('grid-size', 'Grille plus fine / plus large', '`Ctrl+1` / `Ctrl+2`', '`Ctrl+3` passe en grille ternaire (triolets).'),
  sc('plugin-window', 'Afficher / masquer la fenêtre d\'un plug-in', '`Ctrl+Alt+P`'),
  sc('ab-compare', 'Comparer A/B les réglages d\'un périphérique', '`P`', 'Écoute ta version modifiée contre l\'originale.'),
  sc('clip-fullscreen', 'Afficher l\'éditeur de clip en plein écran', '`Ctrl+Alt+E`', 'Idéal pour éditer une longue mélodie.'),
  sc('fit-view', 'Ajuster le contenu à la largeur / à la hauteur de la vue', '`W` / `H`', 'Dans l\'éditeur de clip ou l\'écran Arrangement.'),
  sc('follow', 'Faire défiler l\'écran pour suivre la lecture (Follow)', '`Ctrl+Shift+F`'),
  sc('capture-scene', 'Écran Session : insérer une scène capturée (les clips qui jouent)', '`Ctrl+Shift+I`', 'Fige ce qui tourne en ce moment dans une nouvelle scène.'),
  sc('context-menu', 'Ouvrir le menu contextuel sans souris', '`Shift+F10`', 'Équivaut au clic droit. Beaucoup de commandes n\'existent que là.'),

  // Launchkey MK4 (guides Novation Launchkey MK4)
  lk('setup', 'Où choisir le Launchkey MK4 comme Control Surface dans Live ?', 'Options > Réglages > Link, Tempo & MIDI', 'Surface de contrôle (Control Surface) : « Launchkey MK4 », Entrée et Sortie sur les ports DAW (Port 2).'),
  lk('shift-check', 'Comment vérifier que Live et le Launchkey se parlent ?', 'Maintenir `Shift` sur le Launchkey', 'Les pads DAW, Plugin, Mixer, Sends et Transport s\'allument.'),
  lk('pads-daw', 'Passer les pads en mode DAW (lancer des clips)', '`Shift` + pad 9 (DAW)', 'Dans Live, les pads lancent les clips de l\'écran Session. Une seconde pression donne le mode Sequencer.'),
  lk('pads-drum', 'Passer les pads en mode Drum', '`Shift` + pad 10 (Drum)', 'Parfait pour jouer un Drum Rack.'),
  lk('knobs-modes', 'Choisir ce que font les potards (Plugin, Mixer, Sends, Transport)', '`Shift` + pads 1 à 4', 'Plugin : le device sélectionné. Mixer : volume et pan. Sends : les envois. Transport : navigation dans l\'arrangement.'),
  lk('capture', 'Récupérer ce que tu viens de jouer sans avoir enregistré', 'Bouton `Capture MIDI`', 'Avec l\'intégration Live activée. Au clavier d\'ordinateur : `Ctrl+Shift+C`.'),
  lk('scene-launch', 'Lancer une scène entière depuis le Launchkey', 'Bouton `>` à droite de la rangée de pads du haut', 'En mode DAW dans Live.'),
  lk('transport', 'Quelle est la fonction de Shift + Play sur le Launchkey ?', 'Mettre en pause / reprendre', 'Stop deux fois : retour au début.'),
];
