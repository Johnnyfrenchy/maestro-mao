// Cartes de révision : notions de mix et d'arrangement (chapitre 3 d'Ableton).
import type { Flashcard } from './types';

const m = (id: string, front: string, back: string, note?: string): Flashcard => ({ id: `mix-${id}`, deck: 'theorie', front, back, note });

export const MIX_CARDS: Flashcard[] = [
  m('three-acts', 'Structure « trailer » en 3 actes ?', 'Acte 1 : installation calme. Acte 2 : montée de tension. Acte 3 : climax puissant, puis retombée.', 'Typique de Zack Hemsey ou Woodkid : la tension monte, le final explose.'),
  m('house-blocks', 'Comment est construite une structure house ?', 'En blocs de 8 ou 16 mesures qui s\'ajoutent ou se retirent.', 'Intro, build, drop, break, drop, outro. Un changement toutes les 8 ou 16 mesures.'),
  m('buildup', 'Qu\'est-ce qu\'un build-up ?', 'Une montée de tension avant le drop (filtre qui s\'ouvre, rythme qui accélère, bruit qui monte).', 'On l\'automatise souvent avec un filtre.'),
  m('drop', 'Qu\'est-ce qu\'un drop ?', 'Le moment où l\'énergie éclate après le build-up : basse et kick reviennent à fond.', 'Pense à un refrain de Justice.'),
  m('break', 'À quoi sert un break ?', 'Retirer le rythme un moment pour faire respirer le morceau et donner plus d\'impact au retour.'),
  m('eight-bars', 'Pourquoi des phrases de 4, 8 ou 16 mesures ?', 'L\'oreille attend un changement à ces repères : ça rend le morceau naturel.'),
  m('headroom', 'C\'est quoi le headroom ?', 'La marge entre le niveau le plus fort du morceau et 0 dB.', 'Garde de la marge sur la piste Main (anciennement Master) : vise des pics autour de -6 dB avant l\'export.'),
  m('gain-staging', 'C\'est quoi le gain staging ?', 'Régler le niveau à chaque étape pour ne jamais saturer et garder de la marge.', 'On commence par des sources raisonnables, pas en poussant tout au max.'),
  m('freq-bass', 'Quelle zone de fréquences contient la basse et le kick ?', 'Le grave, environ 40 à 150 Hz.', 'C\'est là que se joue la puissance, mais aussi les conflits.'),
  m('freq-mud', 'Où se trouve la « boue » dans un mix ?', 'Environ 200 à 400 Hz.', 'Trop d\'instruments s\'y accumulent : le mix devient confus. Une petite coupe dans l\'EQ aide.'),
  m('freq-air', 'Quelle zone donne l\'« air » et la brillance ?', 'Les hautes fréquences, au-dessus d\'environ 8 à 10 kHz.'),
  m('low-cut', 'Pourquoi couper les basses des pads et des cordes ?', 'Elles n\'apportent presque rien dans le grave et encombrent la place du kick et de la basse.', 'Un filtre Low Cut dans EQ Eight, vers 100-200 Hz selon le son.'),
  m('eq-cut', 'Couper ou booster avec un EQ : que privilégier ?', 'Couper d\'abord ce qui gêne, booster ensuite avec parcimonie.'),
  m('compressor', 'À quoi sert un compresseur ?', 'Il réduit l\'écart entre les sons forts et faibles : le son devient plus régulier.', 'Au-dessus du Threshold, le Ratio décide de la réduction.'),
  m('ratio', 'Que règle le Ratio d\'un compresseur ?', 'La force de la compression au-dessus du seuil (Threshold).', 'Exemple : 4:1 = 4 dB de dépassement deviennent 1 dB.'),
  m('attack-release', 'Attack et Release d\'un compresseur ?', 'Attack : temps avant que la compression agisse. Release : temps pour revenir à la normale.', 'Une attaque lente laisse passer le claquement du kick.'),
  m('sidechain', 'C\'est quoi le side-chain ?', 'Un compresseur déclenché par un autre signal (souvent le kick) pour baisser une autre piste.', 'C\'est l\'effet « pompe » de la house : la basse ou les accords respirent avec le kick.'),
  m('glue', 'À quoi sert le Glue Compressor ?', 'À « coller » ensemble un groupe de pistes ou le mix, avec une compression douce.', 'Souvent sur un groupe de batterie ou sur la piste Main.'),
  m('send-insert', 'Différence entre insert et send ?', 'Insert : l\'effet est sur la piste, tout le son passe dedans. Départ (Send) : on envoie une partie du son vers une piste de retour (Return) qui contient l\'effet.', 'La réverb se met presque toujours sur une piste de retour, partagée par plusieurs pistes.'),
  m('depth', 'Comment créer de la profondeur dans un mix orchestral ?', 'Plus un instrument est loin, plus il a de réverb, moins de hautes fréquences et un volume plus bas.', 'Les cordes au premier plan, les cuivres plus au fond : ils sonnent « en salle ».'),
];
