// Raccourcis Ableton Live 12 (Windows) et Launchkey MK4.
// Sources : manuel Ableton Live 12 (« Live Keyboard Shortcuts », chapitres Session View, Arrangement View,
// Editing MIDI, Recording New Clips) et guides Novation Launchkey MK4 (support.novationmusic.com).
import type { Flashcard } from './types';

const sc = (id: string, front: string, back: string, note?: string): Flashcard => ({ id: `sc-${id}`, deck: 'raccourcis', front, back, note });
const lk = (id: string, front: string, back: string, note?: string): Flashcard => ({ id: `lk-${id}`, deck: 'launchkey', front, back, note });

export const SHORTCUTS: Flashcard[] = [
  // Vues et fenêtres
  sc('toggle-view', 'Basculer entre la vue Session et la vue Arrangement', '`Tab`', 'Le raccourci le plus utile pour naviguer dans Live.'),
  sc('clip-device', 'Basculer entre la vue Clip et la vue Device (en bas)', '`Shift+Tab`', 'Clip View / Device View. `F12` fait la même chose.'),
  sc('browser', 'Afficher / masquer le navigateur (Browser)', '`Ctrl+Alt+B`', 'Pratique pour gagner de la place sur un petit écran.'),
  sc('overview', 'Afficher / masquer la vue d\'ensemble (Overview)', '`Ctrl+Alt+O`', 'La mini-carte de ton morceau, en haut à droite.'),
  sc('inout', 'Afficher / masquer la section In/Out des pistes', '`Ctrl+Alt+I`', 'Là où on choisit l\'entrée MIDI et la sortie d\'une piste.'),
  sc('fullscreen', 'Passer Live en plein écran', '`F11`'),
  sc('settings', 'Ouvrir les réglages (Settings)', '`Ctrl+,`', 'Sous Windows : Options > Settings. Ici tu règles audio, MIDI et le Launchkey.'),
  sc('second-window', 'Ouvrir la seconde fenêtre (Session et Arrangement côte à côte)', '`Ctrl+Shift+W`', 'Utile avec deux écrans.'),
  // Fichiers
  sc('new', 'Nouveau Live Set', '`Ctrl+N`'),
  sc('open', 'Ouvrir un Live Set', '`Ctrl+O`'),
  sc('save', 'Enregistrer le Live Set', '`Ctrl+S`', 'Fais-le souvent, comme un réflexe.'),
  sc('save-as', 'Enregistrer sous (Save Live Set As)', '`Ctrl+Shift+S`', 'Parfait pour garder une version « v2 » avant d\'oser un gros changement.'),
  sc('export', 'Exporter l\'audio / la vidéo (Export Audio/Video)', '`Ctrl+Shift+R`', 'Pour sortir ton morceau en WAV ou MP3.'),
  // Édition
  sc('cut', 'Couper', '`Ctrl+X`'),
  sc('copy', 'Copier', '`Ctrl+C`'),
  sc('paste', 'Coller', '`Ctrl+V`'),
  sc('duplicate', 'Dupliquer la sélection', '`Ctrl+D`', 'Sur un clip, une piste, une note, un device... et même une zone de la timeline.'),
  sc('delete', 'Supprimer la sélection', '`Delete`'),
  sc('undo', 'Annuler', '`Ctrl+Z`', 'Tu peux remonter loin : n\'aie pas peur d\'essayer.'),
  sc('redo', 'Rétablir (Redo)', '`Ctrl+Y`'),
  sc('rename', 'Renommer (piste, clip, scène)', '`Ctrl+R`', 'Nommer ses pistes, c\'est se faciliter la vie plus tard.'),
  sc('select-all', 'Tout sélectionner', '`Ctrl+A`'),
  sc('ignore-grid', 'Déplacer sans accrochage à la grille', 'Maintenir `Alt` en glissant', 'Pratique pour décaler une note ou un clip « à l\'oreille ».'),
  // Pistes
  sc('new-midi-track', 'Créer une piste MIDI', '`Ctrl+Shift+T`', 'Insert MIDI Track.'),
  sc('new-audio-track', 'Créer une piste audio', '`Ctrl+T`', 'Insert Audio Track.'),
  sc('new-return', 'Créer une piste de retour (Return)', '`Ctrl+Alt+T`', 'Pour une réverb ou un delay partagés.'),
  sc('group', 'Grouper les pistes sélectionnées', '`Ctrl+G`', 'Parfait pour regrouper toutes tes cordes dans un « Strings ».'),
  sc('ungroup', 'Dégrouper', '`Ctrl+Shift+G`'),
  sc('arm', 'Armer la piste sélectionnée pour l\'enregistrement', '`C`', 'Arm : le bouton rond sous la piste.'),
  sc('solo', 'Mettre la piste en solo', '`S`'),
  sc('deactivate-track', 'Désactiver / réactiver une piste ou un clip', '`0`', 'Équivalent d\'un mute « dur ».'),
  sc('fold', 'Replier / déplier les pistes sélectionnées', '`U`', 'Vue Arrangement : gagne de la place verticale.'),
  // Transport
  sc('play-stop', 'Lecture / arrêt (Play / Stop)', '`Espace`'),
  sc('continue', 'Reprendre la lecture là où elle s\'est arrêtée', '`Shift+Espace`'),
  sc('home', 'Revenir au début du morceau', '`Home`'),
  sc('record', 'Enregistrement en Arrangement (Arrangement Record)', '`F9`'),
  sc('record-session', 'Enregistrement en Session (Session Record)', '`Ctrl+Shift+F9`'),
  sc('back-to-arr', 'Retourner à l\'Arrangement (Back to Arrangement)', '`F10`', 'Quand le bouton orange s\'allume après avoir lancé des clips en Session.'),
  sc('metronome', 'Activer / couper le métronome', '`O`', 'Dans Live 12. Le bouton est dans la Control Bar.'),
  // Boucle, zoom
  sc('loop-brace', 'Activer / désactiver la boucle de la sélection (Loop)', '`Ctrl+L`', 'Transforme la zone sélectionnée en boucle dans l\'Arrangement.'),
  sc('select-loop', 'Sélectionner le contenu de la boucle', '`Ctrl+Shift+L`'),
  sc('zoom-in', 'Zoomer dans la timeline', '`+`'),
  sc('zoom-out', 'Dézoomer dans la timeline', '`-`'),
  sc('zoom-selection', 'Zoomer sur la sélection', '`Z`', '`X` pour revenir au zoom précédent.'),
  sc('zoom-window', 'Agrandir / réduire toute la fenêtre de Live', '`Ctrl++` / `Ctrl+-`', 'Pour une interface plus lisible.'),
  // Clips et MIDI
  sc('draw-mode', 'Activer / désactiver le mode dessin (Draw Mode)', '`B`', 'Dans le piano roll : clique-glisse pour dessiner des notes.'),
  sc('quantize', 'Quantifier les notes ou clips sélectionnés', '`Ctrl+U`', 'Cale les notes sur la grille.'),
  sc('quantize-settings', 'Ouvrir les réglages de quantification', '`Ctrl+Shift+U`'),
  sc('fold-notes', 'Piano roll : n\'afficher que les notes utilisées (Fold)', '`F`'),
  sc('highlight-scale', 'Piano roll : surligner la gamme (Highlight Scale)', '`K`', 'Les touches de la gamme du clip sont éclairées.'),
  sc('split', 'Découper un clip à la position de la sélection (Split)', '`Ctrl+E`', 'Vue Arrangement.'),
  sc('consolidate', 'Fusionner la sélection en un seul clip (Consolidate)', '`Ctrl+J`'),
  sc('launch', 'Lancer le clip sélectionné (vue Session)', '`Entrée`'),
  sc('new-midi-clip', 'Insérer un clip MIDI vide dans le slot sélectionné', '`Ctrl+Shift+M`', 'Vue Session.'),
  sc('new-scene', 'Insérer une scène', '`Ctrl+I`', 'Vue Session.'),
  // Navigateur et clavier
  sc('search', 'Chercher dans le navigateur', '`Ctrl+F`'),
  sc('hotswap', 'Hot-Swap : remplacer un son par un autre du navigateur', '`Q`', 'Essaie des presets en gardant ta piste.'),
  sc('computer-keyboard', 'Jouer du MIDI avec le clavier de l\'ordinateur', '`M`', 'Computer MIDI Keyboard. Rangée A-S-D-F pour les notes, `Z`/`X` pour l\'octave.'),

  // Launchkey MK4 (guides Novation Launchkey MK4)
  lk('setup', 'Où choisir le Launchkey MK4 comme Control Surface dans Live ?', 'Options > Settings > Link, Tempo & MIDI', 'Control Surface : « Launchkey MK4 », entrée et sortie sur les ports DAW (Port 2).'),
  lk('shift-check', 'Comment vérifier que Live et le Launchkey se parlent ?', 'Maintenir `Shift` sur le Launchkey', 'Les pads DAW, Plugin, Mixer, Sends et Transport s\'allument.'),
  lk('pads-daw', 'Passer les pads en mode DAW (lancer des clips)', '`Shift` + pad 9 (DAW)', 'Dans Live, les pads lancent les clips de la vue Session. Une seconde pression donne le mode Sequencer.'),
  lk('pads-drum', 'Passer les pads en mode Drum', '`Shift` + pad 10 (Drum)', 'Parfait pour jouer un Drum Rack.'),
  lk('knobs-modes', 'Choisir ce que font les potards (Plugin, Mixer, Sends, Transport)', '`Shift` + pads 1 à 4', 'Plugin : le device sélectionné. Mixer : volume et pan. Sends : les envois. Transport : navigation dans l\'arrangement.'),
  lk('capture', 'Récupérer ce que tu viens de jouer sans avoir enregistré', 'Bouton `Capture MIDI`', 'Retrospective record, avec l\'intégration Live activée.'),
  lk('scene-launch', 'Lancer une scène entière depuis le Launchkey', 'Bouton `>` à droite de la rangée de pads du haut', 'En mode DAW dans Live.'),
  lk('transport', 'Quelle est la fonction de Shift + Play sur le Launchkey ?', 'Mettre en pause / reprendre', 'Stop deux fois : retour au début.'),
];
