// Raccourcis Ableton Live 12 (Windows), chapitre 3 : arrangement, automation, export.
// Source : manuel Live 12 « Live Keyboard Shortcuts », « Arrangement View », « Automation and Editing Envelopes »,
// « Managing Files and Sets » (ableton.com/en/manual/).
import type { Flashcard } from '../types';

const s = (id: string, front: string, back: string, note?: string): Flashcard => ({ id: `sc3-${id}`, deck: 'raccourcis', front, back, note });

export const SHORTCUTS_3: Flashcard[] = [
  s('insert-silence', 'Insérer du silence dans l\'Arrangement (Insert Silence)', '`Ctrl+I`', 'Sélectionne une durée, puis insère-la : tout ce qui suit est décalé.'),
  s('delete-time', 'Supprimer une portion de temps sur toutes les pistes (Delete Time)', '`Ctrl+Shift+Delete`', 'Le contraire d\'Insert Silence : la fin du morceau se rapproche.'),
  s('duplicate-time', 'Dupliquer une portion de temps sur toutes les pistes (Duplicate Time)', '`Ctrl+Shift+D`', 'Pratique pour répéter une section entière (8 ou 16 mesures).'),
  s('paste-time', 'Coller du temps copié sur toutes les pistes (Paste Time)', '`Ctrl+Shift+V`', 'Insère la section copiée et décale le reste.'),
  s('export-audio', 'Exporter le morceau en audio (Export Audio/Video)', '`Ctrl+Shift+R`', 'Sans sélection, Live exporte tout le Set.'),
  s('automation-mode', 'Afficher / masquer les enveloppes d\'automation (Arrangement)', '`A`', 'Automation Mode.'),
  s('draw-hold', 'Passer temporairement en mode dessin pendant une édition', 'Maintenir `B`', '`B` seul active ou coupe le Draw Mode. Maintenu, il l\'inverse le temps de l\'édition.'),
  s('automation-curve', 'Courber un segment d\'automation', '`Alt` + glisser le segment', '`Alt` + double-clic le redresse.'),
  s('delete-automation', 'Supprimer toute l\'automation d\'un paramètre', '`Ctrl+Backspace`', 'Ou « Delete Automation » dans le menu clic droit.'),
  s('hide-grid', 'Masquer la grille pour dessiner à main levée', '`Ctrl+4`', 'Ou maintenir `Alt` en dessinant.'),
  s('mixer-toggle', 'Afficher / masquer le mixeur', '`Ctrl+Alt+M`', 'Hide/Show Mixer.'),
  s('crop-clip', 'Rogner le clip à la sélection (Crop)', '`Ctrl+Shift+J`'),
  s('reverse-audio', 'Inverser un clip audio (Reverse)', '`R`', 'Sélectionne le clip audio. Super pour les montées (reverse de cymbale).'),
  s('arm-arrangement', 'Armer l\'enregistrement en Arrangement', '`Shift+F9`', '`F9` lance ou arrête l\'enregistrement en Arrangement.'),
];
