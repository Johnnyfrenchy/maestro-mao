// Cartes de révision espacée : théorie musicale (chapitres 2 et 3 du clavier).
// Théorie relative : on retient des formules et des degrés, pas des notes fixes.
import type { Flashcard } from './types';

const c = (id: string, front: string, back: string, note?: string): Flashcard => ({
  id,
  deck: 'theorie',
  front,
  back,
  ...(note ? { note } : {}),
});

export const THEORY_CARDS: Flashcard[] = [
  // Intervalles
  c('th-int-third-maj', 'Tierce **majeure** : combien de demi-tons ?', '**4** demi-tons (Do → Mi).', 'Sonne claire, ouverte. C\'est ce qui rend un accord majeur.'),
  c('th-int-third-min', 'Tierce **mineure** : combien de demi-tons ?', '**3** demi-tons (Do → Mi♭).', 'Sonne sombre, émue. C\'est ce qui rend un accord mineur.'),
  c('th-int-fifth', 'La **quinte** : combien de demi-tons ?', '**7** demi-tons (Do → Sol).', 'Stable et puissante. Les « power chords » et les basses de trailer l\'adorent.'),
  c('th-int-octave', 'L\'**octave** : combien de demi-tons ?', '**12** demi-tons : la même note, en plus grave ou plus aigu.'),

  // Accords de la gamme
  c('th-chord-major', 'Formule d\'un accord **majeur** ?', 'Fondamentale + tierce majeure + quinte : **0 – 4 – 7** (Do Mi Sol).'),
  c('th-chord-minor', 'Formule d\'un accord **mineur** ?', 'Fondamentale + tierce mineure + quinte : **0 – 3 – 7** (La Do Mi).'),
  c('th-chord-dim', 'Formule d\'un accord **diminué** ?', 'Deux tierces mineures empilées : **0 – 3 – 6** (Si Ré Fa).', 'Instable : il veut aller quelque part.'),
  c('th-scale-qualities', 'Les 7 accords d\'une gamme **majeure** : majeur, mineur ou diminué ?', '**I** maj, **ii** min, **iii** min, **IV** maj, **V** maj, **vi** min, **vii°** dim.', 'Retiens : MAJ min min MAJ MAJ min dim.'),
  c('th-roman-case', 'Chiffres romains : que disent **majuscule**, **minuscule** et **°** ?', 'Majuscule = accord **majeur** (V). Minuscule = **mineur** (vi). **°** = **diminué** (vii°).'),
  c('th-rom-c-all', 'Les 7 accords de **Do majeur**, en chiffres romains ?', '**I** Do · **ii** Rém · **iii** Mim · **IV** Fa · **V** Sol · **vi** Lam · **vii°** Si°'),

  // Fonctions
  c('th-fn-tonic', 'Fonction **tonique** (I, et vi, iii) ?', 'La maison. Repos, arrivée, sentiment de « on est chez soi ».'),
  c('th-fn-subdom', 'Fonction **sous-dominante** (IV, ii) ?', 'On quitte la maison. Ouverture, élan, tension douce.'),
  c('th-fn-dom', 'Fonction **dominante** (V, vii°) ?', 'Tension maximale : l\'accord « tire » vers la tonique.'),
  c('th-fn-cadence', 'Une **cadence V – I**, c\'est quoi ?', 'La dominante qui se résout sur la tonique : la tension se relâche, c\'est la « phrase finie ».'),
  c('th-fn-cycle', 'Le cycle des fonctions ?', '**Tonique → sous-dominante → dominante → tonique** : départ, élan, tension, retour.', 'I – IV – V – I en est la version la plus simple.'),

  // Progressions
  c('th-prog-1564', 'La progression **I – V – vi – IV**, en Do ?', 'Do – Sol – Lam – Fa. La plus utilisée en pop et en électro.'),
  c('th-prog-6415', 'Variante **vi – IV – I – V**, en Do ?', 'Lam – Fa – Do – Sol. Même accords, mais on démarre dans l\'ombre : plus émotionnel.'),
  c('th-rom-a-all', 'Les 7 accords de **La mineur**, en chiffres romains ?', '**i** Lam · **ii°** Si° · **III** Do · **iv** Rém · **v** Mim · **VI** Fa · **VII** Sol'),
  c('th-prog-minor-epic', 'La progression épique en mineur ?', '**i – VI – III – VII** (en La mineur : Lam – Fa – Do – Sol).', 'Moteur de milliers de bandes-annonces.'),
  c('th-prog-minor-short', 'Version courte de l\'épique mineur ?', '**i – VI – VII** (Lam – Fa – Sol). Elle monte, puis retombe sur le i.'),

  // Emprunts
  c('th-borrow-bVI-bVII', 'Les emprunts **♭VI** et **♭VII** en majeur : en Do ?', '**♭VI** = La♭ majeur, **♭VII** = Si♭ majeur. Ils viennent du mode mineur.', 'Le son « héroïque » : I – ♭VI – ♭VII – I.'),
  c('th-borrow-iv', 'L\'emprunt **iv** en majeur : en Do ?', 'Fa **mineur** (Fa La♭ Do), au lieu de Fa majeur. Seule la note La devient La♭.', 'Un nuage passe sur la lumière : très cinématographique.'),

  // Renversements
  c('th-inv-first', '**1er renversement** : la basse est…', 'La **tierce**. Do majeur : Mi Sol Do.'),
  c('th-inv-second', '**2e renversement** : la basse est…', 'La **quinte**. Do majeur : Sol Do Mi.'),
  c('th-voice-leading', 'La **conduite des voix**, c\'est quoi ?', 'Choisir des renversements pour que chaque note bouge **le moins possible** d\'un accord au suivant.', 'Les notes communes restent en place.'),
  c('th-slash-chord', 'Que veut dire **Do/Mi** ?', 'Accord de Do majeur avec **Mi à la basse** (1er renversement). Après la barre : la note de basse.'),

  // Accords de 7e
  c('th-7-maj7', 'Formule de l\'accord **maj7** et sa couleur ?', '**0 – 4 – 7 – 11**. Rêveur, planant (indie pop, électro douce).'),
  c('th-7-min7', 'Formule de l\'accord **m7** et sa couleur ?', '**0 – 3 – 7 – 10**. Doux, soul, house, jazz.'),
  c('th-7-dom7', 'Formule de l\'accord de **7 (dominante)** et sa couleur ?', '**0 – 4 – 7 – 10**. Tendu, bluesy, il veut résoudre sur le I.'),

  // Couleurs
  c('th-sus2', 'Accord **sus2** : formule ?', '**0 – 2 – 7**. On remplace la tierce par la seconde : ni majeur ni mineur, ouvert.'),
  c('th-sus4', 'Accord **sus4** : formule ?', '**0 – 5 – 7**. La quarte remplace la tierce : suspendu, il veut se résoudre sur le majeur.'),
  c('th-add9', 'Accord **add9** : formule ?', '**0 – 4 – 7 – 14**. Un majeur avec la neuvième en plus : brillant, électro orchestrale.'),

  // Modes
  c('th-mode-dorian', 'Le mode **dorien** : couleur et recette ?', 'Mineur avec **6te majeure** (♭3, ♭7, mais 6). Groovy : funk, house, jazz fusion.', 'Vamp typique : i – IV.'),
  c('th-mode-mixolydian', 'Le mode **mixolydien** : couleur et recette ?', 'Majeur avec **7e mineure** (♭7). Chaleureux, rock, festif.', 'Vamp typique : I – ♭VII.'),
  c('th-mode-lydian', 'Le mode **lydien** : couleur et recette ?', 'Majeur avec **4te augmentée** (♯4). Merveilleux, magique, musique de film.', 'Vamp typique : I – II.'),
  c('th-mode-phrygian', 'Le mode **phrygien** : couleur et recette ?', 'Mineur avec **2de mineure** (♭2). Menaçant, guerrier.', 'Vamp typique : i – ♭II.'),

  // Pédale, ostinato, médiantes
  c('th-pedal', 'Une **pédale** de basse ?', 'Une note de basse tenue (souvent la tonique ou la dominante) pendant que les accords au-dessus changent.'),
  c('th-ostinato', 'Un **ostinato** ?', 'Un motif court répété sans cesse (cordes en croches de trailer, arpège de synthé) pendant que l\'harmonie évolue.'),
  c('th-mediant', 'Une **médiante chromatique** ?', 'Passer d\'un accord majeur à un autre majeur situé à une tierce, avec une note commune. Do → La♭ ou Do → Mi : le frisson épique.'),

  // Mélodie
  c('th-mel-stable', 'Quelles sont les notes **stables** en Do majeur ?', '**Do, Mi, Sol** : les notes de l\'accord de Do. Elles donnent une impression de repos.'),
  c('th-mel-unstable', 'Notes **instables** en Do majeur ?', '**Ré, Fa, La, Si** : elles tirent vers une note stable voisine.', 'Le Si, collé au Do, est la plus tendue.'),
  c('th-mel-motif', 'Qu\'est-ce qu\'un **motif** ?', 'Une cellule de 3 à 5 notes avec un rythme reconnaissable, qu\'on répète pour construire la mélodie.'),
  c('th-mel-variation', 'Comment **varier** un motif répété ?', 'Le **transposer**, **changer sa fin** ou **changer son rythme**.'),
  c('th-mel-qr', 'Question-réponse sur 4 mesures : comment ça marche ?', '**Question** (2 mesures) qui finit en suspens, **réponse** (2 mesures) qui reprend le début et conclut sur une note stable.'),
  c('th-mel-qr-end', 'Sur quelle note finit une **question** ? Et une **réponse** ?', 'Question : note **instable** (Ré, Fa). Réponse : note **stable**, souvent le Do.'),
  c('th-mel-contour', 'Le **contour** d\'une mélodie ?', 'La forme de la ligne mélodique : montée, descente, plateau. Les pas sont doux, les sauts font éclat.'),
  c('th-mel-apex', 'Le **sommet** d\'une mélodie ?', 'Le point le plus haut de la phrase, le moment fort. Un seul par phrase, c\'est le plus lisible.'),
  c('th-mel-recipe', 'Recette pour **inventer une réponse** de 2 mesures ?', 'Reprendre le début de la question, changer la fin pour atterrir sur une note stable, garder un seul sommet.'),
];
