// « Coup de pouce » : stratégies pour débloquer une séance de composition.
// Idées tirées de « Making Music » (Dennis DeSantis, Ableton, 2015), reformulées en français
// et traduites en gestes concrets dans Live 12 pour les styles de Loïc (épique, trailer, électro).

export type Stage = 'commencer' | 'avancer' | 'finir';

export interface Strategy {
  id: string;
  stage: Stage;
  title: string;
  /** L'idée en deux ou trois phrases. */
  idea: string;
  /** Le geste à faire tout de suite dans Live. */
  inLive: string;
  /** Leçon de Maestro qui la détaille. */
  lesson?: string;
}

export const STAGE_LABEL: Record<Stage, { title: string; ask: string }> = {
  commencer: { title: 'Commencer', ask: 'Je n\'arrive pas à commencer' },
  avancer: { title: 'Avancer', ask: 'Je tourne en rond' },
  finir: { title: 'Finir', ask: 'Je n\'arrive pas à finir' },
};

export const STRATEGIES: Strategy[] = [
  // Commencer
  { id: 'trois-portes', stage: 'commencer', title: 'Choisis ta porte d\'entrée', idea: 'Fondations (batterie et basse), harmonie ou mélodie, ou un son qui t\'inspire. Une seule porte, une seule partie.', inLive: 'Crée une piste MIDI, charge un instrument, et ne fais que cette partie pendant 20 minutes.', lesson: 'ab-4-01' },
  { id: 'une-partie', stage: 'commencer', title: 'Une partie à la fois', idea: 'Oublie le morceau. Rends une seule partie vraiment belle, comme si c\'était l\'œuvre entière. Elle appellera la suivante.', inLive: 'Mets les autres pistes en sourdine et soigne celle-ci : notes, dynamique, son.', lesson: 'ab-4-01' },
  { id: 'catalogue', stage: 'commencer', title: 'Le catalogue d\'attributs', idea: 'Décris un morceau que tu aimes en cinq rubriques (son, harmonie, mélodie, rythme, forme), puis compose à partir de la fiche seule.', inLive: 'Glisse le morceau dans Live, clic droit > Séparer les stems, écoute chaque stem et écris ta fiche.', lesson: 'ab-4-03' },
  { id: 'contraintes', stage: 'commencer', title: 'Contraintes arbitraires', idea: 'Trop de choix paralyse. Fixe un cadre étroit, même gratuit, et reste dedans.', inLive: 'Aujourd\'hui : 3 pistes maximum, Mode Gamme en Ré mineur, 15 minutes.', lesson: 'ab-4-04' },
  { id: 'ivre-sobre', stage: 'commencer', title: 'Créer d\'abord, juger ensuite', idea: 'Pendant la création, tu captures tout et tu ne supprimes rien. Le tri se fait plus tard, avec une autre casquette.', inLive: 'Joue librement et récupère chaque idée avec Capture MIDI (Ctrl+Shift+C) dans un nouveau slot.', lesson: 'ab-4-04' },
  { id: 'mise-en-place', stage: 'commencer', title: 'Mise en place', idea: 'Prépare ton poste avant d\'avoir l\'idée : pistes, sons, tempo. L\'idée ne doit pas attendre que tu cherches un piano.', inLive: 'Ouvre ton modèle « Orchestre Maestro » (catégorie Modèles du navigateur), ou crée-le.', lesson: 'ab-4-02' },
  { id: 'sons-simples', stage: 'commencer', title: 'Des sons tout simples', idea: 'Écris avec un piano de base ou une onde nue. Si l\'idée tient avec un son banal, elle tiendra partout.', inLive: 'Charge un Grand Piano sans effet et écris tes accords et ton thème avant de chercher le beau son.' },
  { id: 'preset-depart', stage: 'commencer', title: 'Un preset comme point de départ', idea: 'Ni tout fabriquer, ni tout prendre tel quel : pars d\'un preset de la bonne famille, et garde du temps pour le personnaliser.', inLive: 'Remplacement à chaud (Q) pour trouver la famille, puis tourne 2 ou 3 réglages pour le faire tien.' },
  { id: 'exploration', stage: 'commencer', title: 'Explorer sans but', idea: 'Pas envie de travailler ? Ouvre un instrument au hasard et joue avec, sans objectif. Garde ce qui te plaît dans un dossier d\'esquisses.', inLive: 'Navigateur > Instruments, prends-en un que tu ne connais pas, et tourne les potards pendant 10 minutes.' },
  { id: 'esquisses', stage: 'commencer', title: 'Ton dossier d\'esquisses', idea: 'Tes morceaux abandonnés ne sont pas des échecs : c\'est ta banque de sons et d\'idées personnelle.', inLive: 'Ouvre un vieux Set, copie le meilleur clip (Ctrl+C) et colle-le dans un nouveau Set (Ctrl+V).' },
  { id: 'minuteur', stage: 'commencer', title: 'La boîte de temps', idea: 'Tu repousses ? Fixe une durée courte pour une seule tâche, puis une pause. Commencer 20 minutes, c\'est facile.', inLive: 'Minuteur de 20 minutes : seulement la batterie, rien d\'autre. Pause de 5 minutes après.' },
  // Avancer
  { id: 'largeur', stage: 'avancer', title: 'La largeur avant la profondeur', idea: 'Au début, pose vite toutes les grandes idées. Le détail (mix, réglages fins) viendra quand le morceau existe.', inLive: 'Interdiction d\'ouvrir un EQ tant que tu n\'as pas 4 parties et une structure grossière.' },
  { id: 'trois-plans', stage: 'avancer', title: 'Premier plan, plan moyen, arrière-plan', idea: 'Un sujet, un décor, un fond. Si tout est au premier plan, rien ne ressort.', inLive: 'Renomme tes pistes 1, 2 ou 3 selon leur plan, puis fais reculer le fond : moins fort, plus de réverb.', lesson: 'ab-4-05' },
  { id: 'clones', stage: 'avancer', title: 'Les clones mutants', idea: 'Duplique ton idée 8 fois et change une seule chose dans chaque copie. Huit variations, une même identité.', inLive: 'En écran Session, Ctrl+D sept fois sur ton clip, puis un levier par clone (son, harmonie, mélodie, rythme, forme).', lesson: 'ab-4-06' },
  { id: 'generations', stage: 'avancer', title: 'Mutation sur plusieurs générations', idea: 'Duplique, change une chose, puis duplique la copie et recommence. L\'idée évolue en douceur : parfait pour une montée.', inLive: 'Cinq générations de clips, chacune un peu plus tendue que la précédente.', lesson: 'ab-4-06' },
  { id: 'harmonie-riche', stage: 'avancer', title: 'Des accords plus riches', idea: 'Ajoute la 7e et la 9e à tes accords. La couleur passe de simple à rêveuse.', inLive: 'Outil MIDI Stacks (panneau Générer), ou ajoute à la main une note deux crans au-dessus de la quinte.', lesson: 'ab-4-07' },
  { id: 'conduite-voix', stage: 'avancer', title: 'Bouge les voix le moins possible', idea: 'Entre deux accords, garde les notes communes et déplace les autres au plus près. Tout devient fluide.', inLive: 'Dans l\'éditeur de notes, déplace les notes d\'un accord avec Haut/Bas pour coller au précédent.', lesson: 'ab-4-07' },
  { id: 'rythme-harmonique', stage: 'avancer', title: 'Change la vitesse des accords', idea: 'Accords lents : majesté. Accords rapides : urgence. Même progression, autre émotion.', inLive: 'Duplique ton clip d\'accords et fais-les changer deux fois plus vite dans la copie.', lesson: 'ab-4-07' },
  { id: 'contour', stage: 'avancer', title: 'Équilibre ta mélodie', idea: 'Après une montée, redescends. Après un grand saut, reviens par petits pas.', inLive: 'Regarde la forme de ta mélodie dans l\'éditeur de notes : est-ce qu\'elle respire dans les deux sens ?', lesson: 'ab-4-08' },
  { id: 'motif', stage: 'avancer', title: 'Construis avec un motif', idea: 'Trois à cinq notes, répétées et transformées : plus haut, plus long, fin changée. Les grands thèmes de film tiennent sur presque rien.', inLive: 'Copie ton motif dans le clip et transpose chaque copie d\'un degré avec le Mode Gamme activé.', lesson: 'ab-4-08' },
  { id: 'kick-basse', stage: 'avancer', title: 'Kick et basse : une seule ligne', idea: 'Pense le kick et la basse comme une seule ligne : jamais les deux en même temps. Ça laisse respirer le grave.', inLive: 'Dans le clip de basse, place les notes entre les coups de kick (les contretemps, par exemple).' },
  { id: 'notes-fantomes', stage: 'avancer', title: 'Des notes fantômes', idea: 'De toutes petites notes très douces entre les coups principaux donnent du groove à une batterie trop raide.', inLive: 'Ajoute des caisses claires à dynamique 20 à 35 sur des doubles croches entre les temps 2 et 4.' },
  { id: 'trois-trois-deux', stage: 'avancer', title: 'Le rythme 3+3+2', idea: 'Trois, trois, deux doubles croches : le tresillo. Superposé à un rythme droit, il crée un élan irrésistible, très trailer.', inLive: 'Toms ou cordes en staccato sur les doubles croches 1, 4 et 7 de chaque demi-mesure.' },
  { id: 'densite-max', stage: 'avancer', title: 'Commence par le climax', idea: 'Fabrique d\'abord le moment le plus dense, toutes parties ensemble, puis retire pour construire avant et après.', inLive: 'Une scène « Climax » avec tous tes meilleurs clips. Retire ce qui gêne jusqu\'à ce que ce soit lisible.', lesson: 'ab-4-09' },
  { id: 'silence', stage: 'avancer', title: 'Le silence est un instrument', idea: 'Un vrai silence (sans réverb qui traîne) juste avant un impact le rend énorme.', inLive: 'Coupe tout pendant une mesure avant ton climax (activateurs de piste ou F1 à F8).' },
  // Finir
  { id: 'soustraction', stage: 'finir', title: 'Arranger par soustraction', idea: 'Remplis toute la longueur du morceau avec tes parties, puis efface pour sculpter l\'arc.', inLive: 'En Arrangement, duplique ton climax sur 64 mesures, puis supprime des zones pour faire entrer les parties une à une.', lesson: 'ab-4-09' },
  { id: 'effacer', stage: 'finir', title: 'Le pouvoir d\'effacer', idea: 'Ton morceau sonne faible ? Retire plutôt que d\'ajouter. Chaque partie en plus vole de l\'attention aux autres.', inLive: 'Coupe une piste entière pendant 8 mesures et écoute si le morceau respire mieux.', lesson: 'ab-4-09' },
  { id: 'squelette', stage: 'finir', title: 'Emprunte un squelette', idea: 'Prends la forme d\'un morceau qui marche dans ton style : pose des repères à chaque changement, puis remplis avec ta musique.', inLive: 'Glisse la référence dans Live, cale le tempo, pose un repère (bouton Set) à chaque section, puis coupe la référence.' },
  { id: 'evenements', stage: 'finir', title: 'Des événements uniques', idea: 'Un son qui n\'arrive qu\'une fois réveille l\'oreille : coup de timbale, souffle inversé, accord isolé.', inLive: 'Place deux événements uniques. Cymbale inversée : clip audio, puis R.', lesson: 'ab-4-10' },
  { id: 'trois-fins', stage: 'finir', title: 'Trois façons de finir', idea: 'Retour au début, disparition progressive, ou fin abrupte sur un impact. Choisis-en une, consciemment.', inLive: 'Écris tes 8 dernières mesures selon la fin choisie.', lesson: 'ab-4-10' },
  { id: 'boucle-finale', stage: 'finir', title: 'Une petite boucle pour conclure', idea: 'Répète 1 ou 2 mesures de la dernière phrase quelques fois : on dirait que tout accélère vers la fin.', inLive: 'Sélectionne 2 mesures de la fin et Ctrl+D trois fois.' },
  { id: 'figer', stage: 'finir', title: 'S\'engager en figeant', idea: 'Tant que tout est modifiable, on retouche à l\'infini. Figer en audio force à avancer.', inLive: 'Geler (Ctrl+Alt+Shift+F) ou Bouncer dans une nouvelle piste (Ctrl+B) les pistes terminées.', lesson: 'ab-4-10' },
  { id: 'rendements', stage: 'finir', title: 'Savoir s\'arrêter', idea: 'Quand tes retouches rendent le morceau différent mais plus vraiment meilleur, il est fini.', inLive: 'Exporte (Ctrl+Shift+R), daté. Réécoute demain, une seule fois, puis passe au suivant.', lesson: 'ab-4-10' },
  { id: 'retours', stage: 'finir', title: 'Demande des vrais retours', idea: 'Fais écouter à des gens qui diront la vérité, pas seulement des compliments. Et sois prêt à l\'entendre.', inLive: 'Exporte un MP3 et envoie-le à une ou deux personnes avec une question précise : « où est-ce que tu décroches ? »' },
  { id: 'rater-mieux', stage: 'finir', title: 'Rater mieux', idea: 'On devient bon à finir en finissant. Un morceau fini et imparfait vaut plus que dix débuts parfaits.', inLive: 'Fixe une date de fin à ce morceau, cette semaine. Puis tiens-la.' },
];

export function strategiesFor(stage: Stage): Strategy[] {
  return STRATEGIES.filter((s) => s.stage === stage);
}

/** Tire une stratégie au hasard, différente de la précédente si possible. */
export function drawStrategy(stage: Stage, previousId?: string, rnd: () => number = Math.random): Strategy {
  const pool = strategiesFor(stage).filter((s) => s.id !== previousId);
  const list = pool.length ? pool : strategiesFor(stage);
  return list[Math.floor(rnd() * list.length)];
}
