// Chapitre 4 : la démarche de compositeur, de la page blanche au morceau fini.
// Idées tirées de « Making Music : 74 Creative Strategies for Electronic Music Producers » (Dennis DeSantis,
// Ableton, 2015), reformulées et adaptées à Live 12 et aux styles de Loïc (épique, trailer, électro).
// Les manipulations dans Live sont vérifiées dans le manuel Live 12 en français.
import type { Chapter, Lesson } from '../types';

const MANUAL = 'https://www.ableton.com/fr/manual/';
const BOOK = 'D\'après *Making Music* de Dennis DeSantis (Ableton).';

const l1: Lesson = {
  id: 'ab-4-01', title: 'La page blanche : trois façons de commencer', summary: 'Ne plus jamais rester figé devant un Set vide.',
  minutes: 12, xp: 45,
  steps: [
    { kind: 'text', title: 'Le vrai problème', body: 'Un Set vide fait peur parce que **tout** est possible. Le cerveau ne sait pas par quoi commencer, alors il ne commence rien.\n\nLa solution n\'est pas « fonce ». C\'est de **choisir une porte d\'entrée** à l\'avance, et de ne travailler que sur elle. ' + BOOK },
    { kind: 'text', title: 'Trois portes d\'entrée', body: '- **Par les fondations** : batterie et basse d\'abord. Le reste se pose dessus. Idéal pour l\'électro.\n- **Par l\'harmonie ou la mélodie** : une suite d\'accords ou un thème au piano, joué au Launchkey. Idéal pour l\'épique.\n- **Par un son** : tu fouilles un instrument jusqu\'à trouver une texture qui te donne envie d\'écrire. Le morceau naît du son.\n\nAucune n\'est meilleure. Change de porte d\'un morceau à l\'autre.' },
    { kind: 'text', title: 'Une partie à la fois', body: 'Une fois la porte choisie, ne pense pas encore au morceau. Fais **une seule partie**, et rends-la vraiment belle, comme si c\'était le morceau entier.\n\nUne partie forte appelle naturellement la suivante. Une partie bâclée, non.' },
    { kind: 'quiz', question: 'Tu ouvres un Set vide et rien ne vient. Que fais-tu ?', choices: ['J\'attends l\'inspiration', 'Je choisis une porte d\'entrée (fondations, harmonie ou son) et je ne fais que cette partie', 'Je crée 12 pistes pour voir'], answer: 1, explain: 'Réduire le choix débloque. Une porte, une partie, et on avance.' },
    { kind: 'action', instruction: 'Ouvre un nouveau Set (`Ctrl+N`). Choisis ta porte pour aujourd\'hui. Mets un minuteur de **20 minutes** sur ton téléphone : pendant ce temps, tu ne travailles que sur cette partie.', shortcut: 'Ctrl+N', hint: 'Porte « harmonie » conseillée pour commencer : une piste MIDI avec un piano ou des cordes (navigateur > Sons).' },
    { kind: 'liveCheck', check: { type: 'midiTrack' }, instruction: 'Crée la piste de ta partie (`Ctrl+Shift+T`) et charge un instrument. Arme-la et joue au Launchkey.', shortcut: 'Ctrl+Shift+T' },
    { kind: 'action', instruction: 'Joue librement, sans enregistrer. Quand un passage te plaît, récupère-le avec **Capture MIDI** (`Ctrl+Shift+C`). Ta partie est née.', shortcut: 'Ctrl+Shift+C' },
    { kind: 'action', instruction: 'Fin des 20 minutes : sauve (`Ctrl+S`) avec un nom daté, par exemple « 2026-12-20 idée harmonie ». Même si c\'est imparfait. Surtout si c\'est imparfait.', shortcut: 'Ctrl+S' },
  ],
  unlocksCards: [],
};

const l2: Lesson = {
  id: 'ab-4-02', title: 'Mise en place : ton Set modèle', summary: 'Un Set de départ prêt à jouer, pour capter une idée en dix secondes.',
  minutes: 14, xp: 50,
  steps: [
    { kind: 'text', title: 'Comme en cuisine', body: 'En cuisine, la **mise en place** consiste à tout préparer avant d\'allumer le feu. En studio, c\'est pareil : si tu passes 10 minutes à créer des pistes et chercher un piano, l\'idée s\'envole.\n\nLe Set par défaut de Live est volontairement vide. Le tien peut être **prêt à jouer**. ' + BOOK },
    { kind: 'text', title: 'Ce que contient un bon modèle', body: 'Pour toi, un modèle « Orchestre » pourrait avoir :\n\n- un **tempo** de départ qui te ressemble (par exemple 90 au lieu de 120) ;\n- des pistes nommées et colorées : Piano, Cordes, Cuivres, Percussions, Basse, Nappe ;\n- un instrument déjà chargé sur chacune ;\n- deux **pistes de retour** : une réverb longue (salle de concert) et un delay ;\n- le **décompte** sur 1 mesure et le Mode Gamme réglé sur ta gamme préférée.' },
    { kind: 'liveCheck', check: { type: 'trackCount', min: 4 }, instruction: 'Construis ton modèle : crée au moins 4 pistes MIDI (`Ctrl+Shift+T`), charge un instrument sur chacune et renomme-les (`Ctrl+R`).', shortcut: 'Ctrl+Shift+T', hint: 'Avec Live 12 Suite, cherche « Strings », « Brass », « Piano » dans le navigateur. Clic droit sur une piste pour lui donner une couleur.' },
    { kind: 'action', instruction: 'Ajoute deux pistes de retour (`Ctrl+Alt+T`) avec une **Reverb** et un **Delay**. Règle le tempo qui te ressemble.', shortcut: 'Ctrl+Alt+T' },
    { kind: 'action', instruction: 'Menu **Fichier > Sauvegarder Set Live comme modèle…** (Save Live Set As Template). Nomme-le « Orchestre Maestro ». Il apparaît dans la catégorie **Modèles** du navigateur.', hint: 'Pour qu\'il s\'ouvre à chaque `Ctrl+N`, utilise plutôt **Fichier > Sauvegarder Set Live comme Set par défaut…**. Tu peux faire les deux.' },
    { kind: 'action', instruction: 'Teste : ouvre ton modèle depuis le navigateur (catégorie Modèles). Il s\'ouvre en « Untitled » : ton modèle d\'origine reste intact.' },
    { kind: 'quiz', question: 'Où retrouves-tu un Set sauvegardé comme modèle ?', choices: ['Dans la catégorie Modèles du navigateur', 'Dans le pool de grooves', 'Nulle part, il remplace le Set par défaut'], answer: 0, explain: 'Les modèles sont rangés dans la catégorie **Modèles** du navigateur (dossier Templates de ta bibliothèque utilisateur).' },
    { kind: 'link', title: 'Manuel : Modèles de Sets', url: MANUAL + 'managing-files-and-sets/', note: 'Section 5.4.4 « Modèles de Sets ». Courte et très utile.' },
  ],
  unlocksCards: [],
};

const l3: Lesson = {
  id: 'ab-4-03', title: 'Décortiquer un modèle : le catalogue d\'attributs', summary: 'Analyser un morceau que tu aimes (ou un de tes Suno) et t\'en servir sans le copier.',
  minutes: 18, xp: 60,
  steps: [
    { kind: 'text', title: 'S\'inspirer sans copier', body: 'Tu adores un morceau de Zack Hemsey ou un de tes titres Suno ? Au lieu de le recopier, écris sa **fiche d\'identité** : un catalogue de ses attributs. Puis range le morceau et compose **uniquement à partir de la fiche**.\n\nUne description, pas une transcription. Deux compositeurs qui lisent la même fiche écriront deux morceaux différents. ' + BOOK },
    { kind: 'text', title: 'Les cinq rubriques', body: '- **Son** : quels instruments, quelles textures, qu\'est-ce qui entre quand ?\n- **Harmonie** : tonalité, accords qui reviennent, changement de couleur ?\n- **Mélodie** : y en a-t-il une ? Monte-t-elle, tourne-t-elle autour d\'une note ?\n- **Rythme** : tempo, pulsation, motif de percussions marquant ?\n- **Forme** : les sections et leur longueur, comment ça monte et retombe.' },
    { kind: 'action', instruction: 'Glisse le fichier audio du morceau dans une piste audio de Live. Clic droit sur le clip > **Séparer les stems dans de nouvelles pistes audio**. Choisis Batterie, Basse, Autres (et Voix s\'il y en a), mode Haute qualité, puis **Séparer**.', hint: 'La séparation des stems (Live 12 Suite) se fait sur ton PC, sans Internet. Elle prend un peu de temps : patiente.' },
    { kind: 'action', instruction: 'Écoute chaque stem en **solo** (`S`). Tu entends enfin ce que fait la basse, ce que font les percussions. Note le tempo affiché par Live pour le clip.', shortcut: 'S' },
    { kind: 'action', instruction: 'Sur le stem « Autres », clic droit > **Convertir les harmonies en nouvelle piste MIDI**. Live devine les notes des accords et crée un clip MIDI avec un piano. Ouvre-le : quels accords reconnais-tu ?', hint: 'La conversion n\'est pas parfaite : c\'est un indice, pas une partition. Ton oreille tranche. Pour une ligne seule (un thème), utilise **Convertir la mélodie en nouvelle piste MIDI**.' },
    { kind: 'action', instruction: 'Écris ta fiche (sur papier ou dans un fichier texte) : au moins **une phrase concrète par rubrique**. Exemple : « Rythme : 92 BPM, toms graves sur les temps 1 et 3, rien d\'autre pendant 16 mesures ».' },
    { kind: 'action', instruction: 'Ferme ce Set. Ouvre ton modèle « Orchestre Maestro » et commence un morceau **en ne regardant que ta fiche**. Interdiction de réécouter l\'original.', hint: 'Si tu bloques, choisis une rubrique (par exemple le rythme) et ne fais qu\'elle.' },
    { kind: 'quiz', question: 'Pourquoi ne plus écouter l\'original une fois la fiche écrite ?', choices: ['Pour ne pas le recopier et trouver ta propre version', 'Parce que c\'est interdit par Live', 'Pour économiser le processeur'], answer: 0, explain: 'La fiche garde l\'esprit du morceau, pas ses notes. Tu composes du neuf dans le même univers.' },
    { kind: 'link', title: 'Manuel : Stem Separation et conversion en MIDI', url: MANUAL + 'stem-separation/', note: 'Chapitre 22 « Stem Separation » (22.2 « Séparation des fichiers et clips audio »), et chapitre 13 « Conversion d\'audio en MIDI » (13.2 et 13.3). Les deux sont dans ton PDF.' },
  ],
  unlocksCards: [],
};

const l4: Lesson = {
  id: 'ab-4-04', title: 'Créer d\'abord, juger ensuite', summary: 'Séparer la phase où l\'on produit de la phase où l\'on trie. Et se donner des contraintes.',
  minutes: 14, xp: 50,
  steps: [
    { kind: 'text', title: 'Deux casquettes, jamais en même temps', body: 'Composer et critiquer sont deux activités opposées. Si tu juges chaque note pendant que tu joues, tu n\'avances plus.\n\n- **Phase création** : tu captures un maximum de matière. Tu ne supprimes rien, tu ne corriges rien, tu avances.\n- **Phase édition** : plus tard, tu tries sans pitié. Tu ne crées plus rien de neuf.\n\n' + BOOK },
    { kind: 'text', title: 'Des contraintes arbitraires', body: 'Trop de choix paralyse. Fixe-toi un **cadre étroit** avant de commencer, même s\'il est arbitraire : « seulement 3 pistes », « uniquement les notes de Ré mineur », « pas de batterie », « 15 minutes ».\n\nLe but n\'est pas d\'éliminer les mauvaises idées (ton goût s\'en charge) mais de couper dans les bonnes, pour pouvoir enfin décider.' },
    { kind: 'action', instruction: 'Contrainte du jour : **3 pistes maximum**, gamme de **Ré mineur** (Mode Gamme, Tonique Ré, Type de gamme Minor), **15 minutes**. Lance le minuteur.', hint: 'Le Mode Gamme se règle dans la barre de contrôle ou la fenêtre Clip.' },
    { kind: 'action', instruction: 'Phase création : en écran Session, enregistre (`Ctrl+Shift+F9`) ou capture (`Ctrl+Shift+C`) le plus d\'idées possible, chacune dans un nouveau slot. Ne réécoute pas, ne supprime pas.', shortcut: 'Ctrl+Shift+F9' },
    { kind: 'action', instruction: 'Pause de 5 minutes, loin de l\'écran. Puis phase édition : écoute chaque clip, garde les 2 ou 3 meilleurs, supprime le reste (`Suppr`).', shortcut: 'Suppr', hint: 'Tu hésites sur un clip ? Il part. Tu le regretteras rarement.' },
    { kind: 'quiz', question: 'Pendant la phase de création, que fais-tu d\'une idée moyenne ?', choices: ['Je la corrige tout de suite', 'Je la garde et je passe à la suivante', 'Je la supprime'], answer: 1, explain: 'On ne juge pas pendant la création. Le tri vient après, avec du recul.' },
    { kind: 'quiz', question: 'À quoi sert une contrainte arbitraire comme « 3 pistes maximum » ?', choices: ['À rendre le morceau plus court', 'À réduire les choix pour pouvoir décider et avancer', 'À économiser de la mémoire'], answer: 1, explain: 'Moins d\'options valables, c\'est moins de paralysie.' },
  ],
  unlocksCards: [],
};

const l5: Lesson = {
  id: 'ab-4-05', title: 'Les plans sonores : premier plan, plan moyen, arrière-plan', summary: 'Orchestrer comme un photographe : un sujet, un décor, un fond.',
  minutes: 14, xp: 50,
  steps: [
    { kind: 'text', title: 'Une image en trois plans', body: 'Une photo a un **sujet** net au premier plan, un décor au **plan moyen**, et un **fond** flou. La musique aussi.\n\n- **Premier plan** : ce que l\'oreille suit. Le thème, la mélodie, le chant.\n- **Plan moyen** : ce qui soutient. Accords, contre-chants, arpèges.\n- **Arrière-plan** : l\'ambiance. Nappes, tenues graves, textures, réverb.\n\n' + BOOK },
    { kind: 'text', title: 'Dans l\'épique', body: 'Chez Hans Zimmer ou Woodkid, le premier plan est souvent un thème de cuivres ou une voix. Le plan moyen, des cordes en ostinato (un motif répété). L\'arrière-plan, des nappes et des percussions graves lointaines.\n\nUne erreur de débutant : **tout mettre au premier plan**. Tout est fort, rien ne ressort.' },
    { kind: 'action', instruction: 'Ouvre un de tes Sets (ou ton modèle). Range chaque piste dans un plan : renomme-les en ajoutant « 1 », « 2 » ou « 3 » devant (`Ctrl+R`), par exemple « 1 Cuivres thème », « 2 Cordes ostinato », « 3 Nappe ».', shortcut: 'Ctrl+R' },
    { kind: 'action', instruction: 'Fais reculer l\'arrière-plan : baisse son volume, envoie-le davantage vers la réverb (départ A), et adoucis-le (dynamique plus basse dans l\'éditeur de notes, ou filtre qui coupe les aigus).', hint: 'Ce qui est loin est moins fort, plus réverbéré, moins brillant. Ce qui est proche est net et sec.' },
    { kind: 'action', instruction: 'Vérifie qu\'il n\'y a **qu\'un seul** premier plan à la fois. Si deux mélodies se battent, fais-en passer une au plan moyen (plus grave, plus douce) ou fais-les alterner.' },
    { kind: 'quiz', question: 'Où ranges-tu une nappe de cordes tenue, douce et réverbérée ?', choices: ['Premier plan', 'Plan moyen', 'Arrière-plan'], answer: 2, explain: 'Douce, tenue et lointaine : c\'est un fond. Elle crée l\'espace sans attirer l\'attention.' },
    { kind: 'quiz', question: 'Comment faire « reculer » un son dans le mix ?', choices: ['Plus fort et plus brillant', 'Moins fort, plus de réverb, moins d\'aigus', 'En le mettant en solo'], answer: 1, explain: 'La distance se traduit par moins de volume, plus d\'espace et moins de brillance.' },
  ],
  unlocksCards: [],
};

const l6: Lesson = {
  id: 'ab-4-06', title: 'Varier sans s\'épuiser : les clones mutants', summary: 'Tirer huit variations d\'une seule idée, une modification à la fois.',
  minutes: 15, xp: 55,
  steps: [
    { kind: 'text', title: 'Le piège de la boucle', body: 'Tu as une super boucle de 4 mesures… et tu tournes en rond depuis une heure. Il te faut de la **variation**, mais sans perdre l\'identité de l\'idée.\n\nLa méthode : faire des **clones** de l\'idée et changer **une seule chose** dans chaque clone. ' + BOOK },
    { kind: 'text', title: 'Une seule chose à la fois', body: 'Les cinq leviers, encore eux :\n\n- **Son** : un autre instrument, un filtre.\n- **Harmonie** : un accord différent.\n- **Mélodie** : une note changée, un motif inversé.\n- **Rythme** : des notes décalées, retirées, doublées.\n- **Forme** : l\'ordre des petits blocs à l\'intérieur du clip.\n\nUne variante = un seul levier. Sinon ce n\'est plus une variante, c\'est une autre idée.' },
    { kind: 'action', instruction: 'En écran Session, choisis ton meilleur clip. Duplique-le 7 fois vers le bas (`Ctrl+D` répété) : tu as 8 clones identiques.', shortcut: 'Ctrl+D' },
    { kind: 'action', instruction: 'Modifie chaque clone avec **un seul levier**. Exemples rapides dans l\'éditeur de notes : transposer une note (`Haut`/`Bas`), découper des notes (`Ctrl+E`), raccourcir (`Shift+Gauche`), redistribuer hauteurs ou positions avec l\'outil MIDI **Recombine** (panneau Transformer).', shortcut: 'Ctrl+E', hint: 'Renomme chaque clone avec le levier utilisé : « rythme », « harmonie »… (`Ctrl+R`).' },
    { kind: 'action', instruction: 'Variante en génération : duplique ton clone préféré et change **une** chose dans la copie. Puis duplique cette copie et recommence. Au bout de 5 générations, tu as une idée qui a évolué en douceur.', hint: 'C\'est parfait pour un build-up : chaque génération ajoute un peu de tension.' },
    { kind: 'action', instruction: 'Lance les clones l\'un après l\'autre (`Entrée`, flèches `Haut`/`Bas` pour changer de slot). Garde ceux qui marchent : ils deviennent tes couplets, tes ponts, ta montée.', shortcut: 'Entrée' },
    { kind: 'quiz', question: 'Combien de choses changes-tu dans un clone ?', choices: ['Une seule', 'Le plus possible', 'Toutes sauf le tempo'], answer: 0, explain: 'Un seul levier par clone : l\'idée reste reconnaissable, mais elle évolue.' },
    { kind: 'link', title: 'Manuel : Outils MIDI', url: MANUAL + 'midi-tools/', note: 'Chapitre 11 « Outils MIDI » : 11.2 « Outils de transformation » (Chop, Recombine, Ornement, Strum…). De vraies machines à variations.' },
  ],
  unlocksCards: [],
};

const l7: Lesson = {
  id: 'ab-4-07', requires: ['kb-2-01'], title: 'Des accords qui font rêver', summary: 'Septièmes et neuvièmes, conduite des voix, rythme harmonique.',
  minutes: 16, xp: 60,
  steps: [
    { kind: 'text', title: 'Au-delà des accords de trois notes', body: 'Les accords de trois notes (triades) sonnent clairs mais simples. Ajoute la **7e** (une note de plus, en sautant une note de la gamme), puis la **9e** : la couleur devient rêveuse, cinématographique.\n\n' + BOOK + ' Écoute la différence.' },
    { kind: 'listen', instruction: 'D\'abord en triades : La mineur, Fa, Do, Sol.', chords: [[57, 60, 64], [53, 57, 60], [55, 60, 64], [55, 59, 62]], beat: 2 },
    { kind: 'listen', instruction: 'Maintenant enrichis : Am9, Fmaj9, Cmaj9, Sol6. Mêmes basses, autre monde.', chords: [[45, 55, 59, 60, 64], [41, 55, 57, 60, 64], [48, 55, 59, 62, 64], [43, 55, 59, 62, 64]], beat: 2 },
    { kind: 'play', instruction: 'Joue **Fa majeur 7** : Fa, La, Do, Mi, ensemble.', notes: [53, 57, 60, 64], mode: 'together', anyOctave: true, showTarget: true },
    { kind: 'text', title: 'La conduite des voix', body: 'Entre deux accords, chaque note est une petite voix. Pour que ça coule, fais bouger chaque voix **le moins possible** et garde sur place les notes communes.\n\nLa mineur (La Do Mi) vers Fa : ne saute pas toute la main. Garde **La** et **Do**, et monte seulement **Mi → Fa**. C\'est un renversement (la basse n\'est plus forcément la fondamentale).' },
    { kind: 'play', instruction: 'Joue La mineur (**La Do Mi**), puis Fa en ne bougeant qu\'un doigt : **La Do Fa**.', notes: [57, 60, 65], mode: 'together', showTarget: true },
    { kind: 'text', title: 'Le rythme harmonique', body: 'C\'est la vitesse à laquelle les accords changent. Un accord toutes les 2 mesures : calme, majestueux (trailer, acte 1). Un accord par temps : urgence, élan (acte 3).\n\nAstuce de trailer : garder **le même rythme d\'accords** mais l\'accélérer au climax.' },
    { kind: 'action', instruction: 'Dans Live, crée un clip de 8 mesures avec ta progression enrichie. Essaie l\'outil MIDI **Stacks** (panneau Générer) : il propose des accords tout faits que tu peux enchaîner. Puis fais une version où les accords changent **deux fois plus vite**.', hint: '`Ctrl+Entrée` applique l\'outil MIDI actif. Écoute les deux versions et note l\'émotion de chacune.' },
    { kind: 'quiz', question: 'Comment passer de La mineur (La Do Mi) à Fa de façon fluide ?', choices: ['Sauter toute la main sur Fa La Do', 'Garder La et Do, et monter le Mi vers Fa', 'Jouer seulement la basse'], answer: 1, explain: 'Notes communes immobiles, un seul petit mouvement : c\'est une conduite des voix douce.' },
  ],
  unlocksCards: [],
};

const l8: Lesson = {
  id: 'ab-4-08', requires: ['kb-mel-01'], title: 'Une mélodie qui reste : contour et motif', summary: 'Équilibrer montées et descentes, construire avec un petit motif.',
  minutes: 14, xp: 55,
  steps: [
    { kind: 'text', title: 'Le contour', body: 'Le **contour** est la forme d\'une mélodie : elle monte, descend, reste sur place, avance **par pas** (notes voisines) ou **par sauts**.\n\nDeux règles simples qui marchent :\n- après une **montée**, redescends à peu près d\'autant ;\n- après un **grand saut**, reviens par petits pas dans l\'autre sens.\n\n' + BOOK },
    { kind: 'listen', instruction: 'Écoute ce thème : un saut vers le haut, puis une redescente par pas.', chords: [[57], [64], [62], [60], [59], [57]], beat: 0.75 },
    { kind: 'text', title: 'Le motif', body: 'Une mélodie n\'est pas une longue suite de notes au hasard. Elle est souvent construite avec **un ou deux motifs** de 3 à 5 notes, répétés et transformés : transposés plus haut, rallongés, avec la fin changée.\n\nLe thème de *Inception* ou celui de *Interstellar* tiennent sur presque rien. C\'est la répétition transformée qui les rend inoubliables.' },
    { kind: 'play', instruction: 'Joue ce motif de trois notes : **La, Do, Si**.', notes: [57, 60, 59], mode: 'sequence', showTarget: true },
    { kind: 'play', instruction: 'Maintenant transpose-le une tierce plus haut, dans la gamme : **Do, Mi, Ré**.', notes: [60, 64, 62], mode: 'sequence', showTarget: true },
    { kind: 'action', instruction: 'Dans Live, enregistre un motif de 3 à 5 notes. Duplique-le dans le clip et transforme chaque copie : plus haut (`Haut`), plus long (`Shift+Droite`), fin modifiée. Tu obtiens une phrase de 4 mesures.', shortcut: 'Shift+Droite', hint: 'Garde le Mode Gamme activé : la transposition par degrés reste dans la tonalité.' },
    { kind: 'quiz', question: 'Après un grand saut vers le haut, que fait une mélodie équilibrée ?', choices: ['Elle fait un autre grand saut vers le haut', 'Elle redescend par petits pas', 'Elle s\'arrête'], answer: 1, explain: 'Le saut crée une tension, le retour par pas la résout.' },
  ],
  unlocksCards: [],
};

const l9: Lesson = {
  id: 'ab-4-09', title: 'Arranger par soustraction', summary: 'Construire le climax d\'abord, puis retirer pour créer l\'arc dramatique.',
  minutes: 18, xp: 60,
  steps: [
    { kind: 'text', title: 'L\'arc dramatique', body: 'Théâtre, cinéma, trailer : même schéma. **Exposition** (on installe), **montée**, **climax**, **retombée**, **dénouement**. C\'est exactement ta structure en 3 actes.\n\nLe secret : le climax doit être le moment **le plus dense** du morceau. Et le reste se construit **à partir de lui**. ' + BOOK },
    { kind: 'text', title: 'Commencer par le milieu', body: 'Au lieu d\'écrire de gauche à droite, fabrique d\'abord ta **section de densité maximale** : toutes les parties jouent en même temps. Si c\'est trop chargé, retire une à une jusqu\'à ce que ce soit dense **et** musical. Voilà ton climax.\n\nEnsuite, duplique-le à gauche et retire des éléments pour obtenir la montée, puis l\'exposition.' },
    { kind: 'action', instruction: 'En écran Session, lance tous tes meilleurs clips en même temps dans une scène « Climax ». Retire ce qui gêne jusqu\'à ce que ce soit puissant mais lisible.' },
    { kind: 'action', instruction: 'Passe en écran Arrangement. Remplis vite **toute la longueur** d\'un morceau (par exemple 64 mesures) en dupliquant ton climax (`Ctrl+D`) sur toutes les pistes. Ne réfléchis pas : on veut un bloc plein.', shortcut: 'Ctrl+D', hint: 'Sélectionne les clips de toutes les pistes ensemble avant de dupliquer.' },
    { kind: 'action', instruction: 'Maintenant **efface** pour sculpter : au début, supprime presque tout (garde une nappe et un piano). Laisse les éléments entrer un par un vers le climax. Après le climax, retire à nouveau pour la retombée.', shortcut: 'Suppr', hint: 'Sélectionne une zone sur une piste dans la timeline et `Suppr` : seule cette portion disparaît. `Ctrl+E` coupe un clip à la sélection.' },
    { kind: 'text', title: 'Le pouvoir d\'effacer', body: 'Ton morceau sonne petit ou faible ? Le réflexe est d\'ajouter. Souvent, il faut **retirer** : chaque partie ajoutée oblige les autres à se battre pour l\'attention.\n\nTeste : coupe une piste (`0` ou l\'activateur) pendant 8 mesures avant le climax. Le retour sera deux fois plus fort.' },
    { kind: 'quiz', question: 'Dans la méthode par soustraction, par quoi commences-tu ?', choices: ['L\'intro, note par note', 'La section la plus dense (le climax)', 'L\'outro'], answer: 1, explain: 'Le climax d\'abord, puis on retire pour créer ce qui le précède et le suit.' },
    { kind: 'quiz', question: 'Ton refrain manque de puissance. Quel est le premier réflexe à tester ?', choices: ['Ajouter trois pistes', 'Retirer des éléments juste avant pour créer du contraste', 'Monter le Main à +6 dB'], answer: 1, explain: 'Le contraste fait la puissance. Le vide avant rend le plein énorme.' },
  ],
  unlocksCards: [],
};

const l10: Lesson = {
  id: 'ab-4-10', title: 'Finir pour de vrai', summary: 'Événements uniques, fins, figer en audio, savoir s\'arrêter. Mini-projet : un morceau terminé.',
  minutes: 20, xp: 70,
  steps: [
    { kind: 'text', title: 'Finir, ça s\'apprend', body: 'Tout le monde a un dossier de morceaux commencés. Mais chaque étape se travaille, **finir y compris**. On devient bon à finir… en finissant. Un morceau fini et imparfait t\'apprend plus que dix débuts parfaits. ' + BOOK },
    { kind: 'text', title: 'Des événements uniques', body: 'Ajoute quelques **événements qui n\'arrivent qu\'une fois** : un coup de timbale isolé, un accord de cuivres jamais entendu ailleurs, un souffle inversé avant le climax, un silence d\'une mesure.\n\nIls réveillent l\'oreille et donnent l\'impression d\'un morceau écrit, pas d\'une boucle étirée.' },
    { kind: 'text', title: 'Trois façons de finir', body: '- **Le retour au début** : on réentend l\'exposition, comme une boucle bouclée.\n- **La disparition** : les parties s\'en vont une à une, jusqu\'au silence.\n- **La fin abrupte** : tout s\'arrête net sur un dernier impact (très trailer).\n\nAstuce : répète un **petit bout** de la dernière phrase (1 ou 2 mesures) quelques fois. On a l\'impression d\'une accélération vers la fin.' },
    { kind: 'action', instruction: 'Place au moins **deux événements uniques** dans ton arrangement, et choisis une des trois fins.', hint: 'Pour un souffle inversé : un clip audio de cymbale, puis `R` pour l\'inverser.' },
    { kind: 'action', instruction: 'Fige ce qui est fini : sélectionne une piste terminée et **Geler** (`Ctrl+Alt+Shift+F`) ou **Bouncer dans une nouvelle piste** (`Ctrl+B`). Tu ne peux plus retoucher le son à l\'infini : c\'est voulu.', shortcut: 'Ctrl+B', hint: 'S\'engager sur un son libère la tête pour la suite. Tu peux toujours dégeler si c\'est vraiment nécessaire.' },
    { kind: 'text', title: 'Savoir s\'arrêter', body: 'Il arrive un moment où tes retouches ne rendent plus le morceau **meilleur**, seulement **différent**. C\'est le signal : il est fini. Continuer, c\'est souvent la peur de déclarer « terminé ».\n\nFais écouter à une ou deux personnes qui te diront la vérité, pas seulement des compliments. Puis passe au suivant.' },
    { kind: 'action', instruction: 'Exporte ton morceau : **Fichier > Exporter Audio/Vidéo** (`Ctrl+Shift+R`), en WAV. Nomme-le avec la date. C\'est un morceau fini. Félicitations, sincèrement.', shortcut: 'Ctrl+Shift+R' },
    { kind: 'quiz', question: 'Comment savoir qu\'un morceau est fini ?', choices: ['Quand il est parfait', 'Quand mes retouches le rendent différent mais plus vraiment meilleur', 'Quand j\'ai utilisé toutes les pistes'], answer: 1, explain: 'Au-delà de ce point, on tourne en rond. Mieux vaut finir et commencer le suivant.' },
    { kind: 'quiz', question: 'Pourquoi geler ou bouncer une piste avant la fin ?', choices: ['Pour s\'engager et arrêter de retoucher le son sans fin', 'Pour que le morceau soit plus fort', 'Parce que l\'export l\'exige'], answer: 0, explain: 'Figer en audio coupe la tentation de bidouiller. On avance vers la fin.' },
  ],
  unlocksCards: [],
};

export const abletonChapter4: Chapter = {
  id: 'ab-4', space: 'ableton', title: 'Finir tes morceaux', subtitle: 'La démarche du compositeur, de la page blanche au morceau exporté.', opensAfter: 'ab-1',
  lessons: [l1, l2, l3, l4, l5, l6, l7, l8, l9, l10],
};
