// Raccourcis Ableton Live 12 (Windows), chapitre 3 : arrangement, automation, export.
// Source : manuel Live 12 en français (ch. 41 Raccourcis-clavier, 6 écran Arrangement, 25 Automation,
// « Managing Files and Sets » (ableton.com/en/manual/).
import type { Flashcard } from '../types';

const s = (id: string, front: string, back: string, note?: string): Flashcard => ({ id: `sc3-${id}`, deck: 'raccourcis', front, back, note });

export const SHORTCUTS_3: Flashcard[] = [
  s('insert-silence', 'Insérer silence dans l\'écran Arrangement (Insert Silence)', '`Ctrl+I`', 'Sélectionne une durée, puis insère-la : tout ce qui suit est décalé.'),
  s('delete-time', 'Supprimer une zone temporelle sur toutes les pistes (Delete Time)', '`Ctrl+Shift+Suppr`', 'Le contraire d\'Insert Silence : la fin du morceau se rapproche.'),
  s('duplicate-time', 'Dupliquer une zone temporelle sur toutes les pistes (Duplicate Time)', '`Ctrl+Shift+D`', 'Pratique pour répéter une section entière (8 ou 16 mesures).'),
  s('paste-time', 'Coller une zone temporelle sur toutes les pistes (Paste Time)', '`Ctrl+Shift+V`', 'Insère la section copiée et décale le reste. `Ctrl+Shift+X` la coupe.'),
  s('export-audio', 'Exporter le morceau en audio (Exporter Audio/Vidéo)', '`Ctrl+Shift+R`', 'Sans sélection, Live exporte tout le Set.'),
  s('automation-mode', 'Activer / couper le mode d\'automation (écran Arrangement)', '`A`', 'Automation Mode : les enveloppes apparaissent sur les pistes.'),
  s('draw-hold', 'Passer temporairement en mode Dessin pendant une édition', 'Maintenir `B`', '`B` seul active ou coupe le Draw Mode. Maintenu, il l\'inverse le temps de l\'édition.'),
  s('automation-curve', 'Courber un segment d\'automation', '`Alt` + glisser le segment', 'Toujours dans le mode d\'automation, écran Arrangement ou fenêtre Clip.'),
  s('delete-automation', 'Supprimer toute l\'automation d\'un paramètre', '`Ctrl+Retour arrière`', 'Ou « Supprimer Automation » dans le menu du clic droit sur le réglage.'),
  s('hide-grid', 'Couper le magnétisme de la grille pour dessiner à main levée', '`Ctrl+4`', 'Ou maintenir `Alt` en dessinant.'),
  s('mixer-toggle', 'Afficher / masquer le mélangeur (Mixer)', '`Ctrl+Alt+M`', '`Ctrl+Alt+S` affiche aussi les départs (Sends).'),
  s('crop-clip', 'Recadrer les clips sélectionnés (Crop)', '`Ctrl+Shift+J`'),
  s('reverse-audio', 'Inverser un clip audio (Reverse)', '`R`', 'Sélectionne le clip audio. Super pour les montées (reverse de cymbale).'),
  s('arm-arrangement', 'Armer l\'enregistrement en écran Arrangement', '`Shift+F9`', '`F9` lance ou arrête l\'enregistrement en Arrangement.'),
];
