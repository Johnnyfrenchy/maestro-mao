// Cartes du chapitre « Le MIDI dans Live et ton Launchkey ».
// Sources : manuel Ableton Live 12 (Live Keyboard Shortcuts, Editing MIDI, Using Grooves,
// MIDI and Key Remote Control) et guide utilisateur Novation Launchkey MK4.
import type { Flashcard } from '../types';

const sc2 = (id: string, front: string, back: string, note?: string): Flashcard => ({ id: `sc2-${id}`, deck: 'raccourcis', front, back, note });
const lk2 = (id: string, front: string, back: string, note?: string): Flashcard => ({ id: `sc2-${id}`, deck: 'launchkey', front, back, note });

export const SHORTCUTS_2: Flashcard[] = [
  sc2('midi-map', 'Activer / quitter le MIDI Map Mode (assigner un potard à un réglage)', '`Ctrl+M`', 'Le bouton MIDI en haut à droite de Live fait la même chose. Les réglages assignables passent en bleu.'),
  sc2('mapping-delete', 'MIDI Map Mode : supprimer une assignation sélectionnée dans le Mapping Browser', '`Backspace`', 'Le Mapping Browser liste aussi les valeurs Min et Max de chaque assignation.'),
  sc2('groove-pool', 'Afficher / masquer le Groove Pool', '`Ctrl+Alt+6`', 'Là où tu règles Timing, Random, Velocity et Quantize d\'un groove.'),
  sc2('velocity-up-down', 'Piano roll : augmenter / diminuer la vélocité des notes sélectionnées', '`Ctrl+Haut` / `Ctrl+Bas`', 'Tu peux aussi taper une valeur de 0 à 127 puis `Entrée`.'),
  sc2('note-length', 'Piano roll : allonger / raccourcir les notes sélectionnées', '`Shift+Droite` / `Shift+Gauche`', 'Par pas de grille. Ajoute `Alt` pour ignorer la grille.'),
  sc2('transpose', 'Piano roll : transposer les notes sélectionnées', '`Haut` / `Bas` (+ `Shift` pour une octave)', 'Au demi-ton, ou à l\'octave avec `Shift`.'),
  sc2('invert-selection', 'Piano roll : inverser la sélection des notes', '`Ctrl+Shift+A`', 'Pratique : sélectionne les notes dont tu ne veux pas, puis inverse.'),
  sc2('chop', 'Piano roll : découper les notes sélectionnées selon la grille (Chop)', '`Ctrl+E`', 'Une note longue devient plusieurs notes courtes. Idéal pour des pulsations rapides.'),
  sc2('join', 'Piano roll : fusionner les notes sélectionnées (Join)', '`Ctrl+J`', 'L\'inverse du Chop.'),
  sc2('fit-notes', 'Piano roll : ajuster les notes à la plage de temps sélectionnée', '`Ctrl+Alt+J`'),
  sc2('apply-tool', 'Piano roll : appliquer les réglages de l\'outil MIDI actif (Transform / Generate)', '`Ctrl+Entrée`', 'Les MIDI Tools de Live 12 sont dans les panneaux Transform et Generate de la vue Clip.'),
  lk2('lk-focus-ring', 'Launchkey en mode DAW dans Live : comment déplacer le cadre rouge vers le haut ou le bas ?', 'Boutons « pad bank » ˄ et ˅', 'Selon le guide Novation, ils déplacent le cadre (focus ring) sur les scènes. Vérifie le dessin des boutons sur ton 37.'),
  lk2('lk-track-nav', 'Launchkey en mode DAW dans Live : comment déplacer le cadre vers la gauche ou la droite ?', 'Boutons Track `<` et `>`', 'Ils changent de piste. Le bouton `>` des pads sert, lui, à lancer la scène.'),
  lk2('lk-mixer-knobs', 'Quel mode de potards pour régler le volume et le pan des pistes de Live ?', '`Shift` + pad 2 (Mixer)', 'Le guide Novation parle de « Level and Pan ». Plugin (pad 1) contrôle le device sélectionné.'),
];
