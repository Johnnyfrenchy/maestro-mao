// Cartes de révision espacée : orchestration (chapitre « Orchestrer dans Live »).
// Hauteurs données comme dans Live (Do central = Do3 = MIDI 60). Maestro utilise la même convention.
import type { Flashcard } from './types';

const c = (id: string, front: string, back: string, note?: string): Flashcard => ({
  id,
  deck: 'theorie',
  front,
  back,
  ...(note ? { note } : {}),
});

export const ORCHESTRA_CARDS: Flashcard[] = [
  c('orch-families', 'Les quatre familles de l\'orchestre, et leur rôle typique en épique ?', '**Cordes** : le tapis et le mouvement. **Cuivres** : la puissance et le thème héroïque. **Bois** : la couleur et le détail. **Percussions** : le rythme et l\'impact.', 'En trailer, on ajoute souvent chœurs et synthés.'),
  c('orch-planes', 'Les trois plans sonores ?', '**Premier plan** : ce qu\'on suit (le thème). **Plan moyen** : ce qui soutient (accords, ostinato). **Arrière-plan** : l\'ambiance (tenues, nappes, réverb).', 'Un seul premier plan à la fois.'),
  c('orch-range-violin', 'Note la plus grave du **violon** ?', '**Sol2** dans Live : le Sol juste sous le Do central (sa corde à vide).', 'Au-dessus, il monte très haut. Sa zone chantante est l\'octave au-dessus du Do central.'),
  c('orch-range-cello', 'Note la plus grave du **violoncelle** ?', '**Do1** dans Live : deux octaves sous le Do central.', 'Il chante magnifiquement dans l\'octave sous le Do central.'),
  c('orch-range-bass', 'Particularité de la **contrebasse** ?', 'Elle sonne **une octave plus bas** que ce qui est écrit. Grave : **Mi0** dans Live (MIDI 28).', 'Elle double souvent les violoncelles une octave en dessous.'),
  c('orch-range-horn', 'Où le **cor** sonne-t-il héroïque ?', 'Autour du Do central et un peu au-dessus (environ **La2 à La3** dans Live).', 'Plus bas, il devient sombre et sourd. Plus haut, il force et brille.'),
  c('orch-range-flute', 'Où la **flûte** brille-t-elle ?', 'Dans l\'aigu : à partir d\'une octave au-dessus du Do central (Do4 dans Live et plus haut).', 'Son grave (autour de Do3) est doux et se fait couvrir facilement.'),
  c('orch-open-voicing', 'Comment espacer un accord pour l\'orchestre ?', '**Large en bas, serré en haut**, comme la série harmonique : octave et quinte dans le grave, tierces seulement dans le médium et l\'aigu.', 'Des tierces dans le grave, c\'est de la boue.'),
  c('orch-bass-octave', 'Doublure classique de la basse ?', '**Violoncelles + contrebasses à l\'octave** : même note, les contrebasses une octave plus bas.', 'La basse devient profonde sans être floue.'),
  c('orch-heroic-doubling', 'Doublure du thème héroïque à la Zimmer ?', '**Cors + violoncelles**, à l\'unisson ou à l\'octave.', 'Le cor donne l\'éclat, le violoncelle la chaleur et le mordant.'),
  c('orch-ostinato', '**Ostinato** ?', 'Un motif court répété en boucle, souvent aux cordes en notes détachées.', 'Le moteur rythmique de l\'épique. Motif 3+3+2 très courant.'),
  c('orch-spiccato', '**Spiccato**, **staccato**, **legato** ?', '**Spiccato** : l\'archet rebondit, très court et léger. **Staccato** : court et détaché. **Legato** : lié, sans coupure.', 'Ostinatos rapides : spiccato. Thèmes lyriques : legato.'),
  c('orch-tutti-divisi', '**Tutti** et **divisi** ?', '**Tutti** : tout l\'orchestre joue. **Divisi** : un pupitre se divise pour jouer plusieurs notes (violons 1 divisés en deux voix, par exemple).'),
  c('orch-cc1-cc11', 'CC1 et CC11 dans une banque orchestrale ?', '**CC1** (molette de modulation) : la **dynamique**, souvent un fondu entre couches douces et fortes (le timbre change). **CC11** : l\'**expression**, un simple volume.', 'La vélocité règle surtout l\'attaque des notes courtes.'),
  c('orch-braam', 'Un **braam** ?', 'Un accord de cuivres graves, énorme et bref, souvent en quintes et octaves, parfois avec une dissonance.', 'Popularisé par les trailers après *Inception*.'),
];
