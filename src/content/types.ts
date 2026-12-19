// Modèle de contenu pédagogique. Toutes les leçons (Ableton, clavier…) suivent ce format,
// et sont jouées par le composant générique LessonPlayer.

import type { LiveCheck } from '../core/liveApi';

export type SpaceId = 'ableton' | 'clavier' | 'atelier';

/** Texte en mini-markdown : **gras**, *italique*, `Ctrl+T` (touche), listes « - », paragraphes séparés par une ligne vide. */
export type Md = string;

export type Step =
  /** Explication courte (3 à 6 phrases max). */
  | { kind: 'text'; title?: string; body: Md }
  /** Action à faire dans Ableton Live, validée par l'élève (case « C'est fait »). */
  | { kind: 'action'; instruction: Md; hint?: Md; shortcut?: string }
  /** Question à choix, avec explication affichée après la réponse. */
  | { kind: 'quiz'; question: Md; choices: string[]; answer: number; explain: Md }
  /**
   * Jouer au clavier (Launchkey ou clavier à l'écran), validé automatiquement.
   * - together : toutes les notes enfoncées en même temps (accord). `anyOctave` : seules les classes de hauteur comptent.
   * - sequence : les notes jouées une par une dans l'ordre.
   */
  | { kind: 'play'; instruction: Md; notes: number[]; mode: 'together' | 'sequence'; anyOctave?: boolean; showTarget?: boolean;
      /** Nommer les touches noires en bémols (par défaut : si la consigne parle de ♭). */ flats?: boolean;
      /** En mode suite : chaque note doit être une touche différente (ex. « trouve 3 Do différents »). */ distinct?: boolean }
  /** Écouter un exemple (accord, gamme, progression) joué par l'app. */
  | { kind: 'listen'; instruction: Md; chords: number[][]; beat?: number; arpeggio?: boolean }
  /**
   * Exercice rythmique façon « notes qui défilent » : les notes arrivent vers une ligne de jeu
   * au tempo choisi, avec métronome et jugement du timing. Joué par le composant GrooveTrainer.
   */
  | { kind: 'groove'; instruction: Md; groove: Groove }
  /** Lien vers une vidéo ou une page externe sélectionnée, avec ce qu'il faut y regarder. */
  | { kind: 'link'; title: string; url: string; note: Md }
  /**
   * Manipuler une commande du contrôleur (potard, pad, bouton), détectée en direct.
   * - cc : un message Control Change (potard/bouton). `controller` optionnel (sinon n'importe lequel), `minTravel` = amplitude à parcourir (défaut 40).
   * - pad : une note jouée sur un canal donné (les pads du Launchkey en mode Drum envoient sur le canal 10).
   * - any : n'importe quelle action MIDI (note ou CC).
   */
  /**
   * Action à faire dans Live, VÉRIFIÉE automatiquement si Maestro voit Live (niveau 2, AbletonOSC).
   * Sinon, l'élève valide à la main comme une étape « action ».
   */
  | { kind: 'liveCheck'; instruction: Md; check: LiveCheck; hint?: Md; shortcut?: string }
  | { kind: 'midi'; instruction: Md; expect: { type: 'cc' | 'pad' | 'any'; controller?: number; channel?: number; minTravel?: number; count?: number }; hint?: Md };

export interface Lesson {
  id: string;            // unique et stable, ex. 'ab-1-03'
  title: string;
  summary: string;       // une phrase
  minutes: number;       // durée estimée
  xp: number;            // 20 à 60 en général
  steps: Step[];
  /** Cartes de révision espacée débloquées par cette leçon (ids de flashcards). */
  unlocksCards?: string[];
  /** Leçons d'autres espaces à faire avant (la séance du jour attend qu'elles soient faites). */
  requires?: string[];
  /** Test de niveau : réussi, il valide toutes ces leçons d'un coup. */
  placement?: { chapterId: string; lessonIds: string[]; maxErrors: number };
}

export interface Chapter {
  id: string;
  space: SpaceId;
  title: string;
  subtitle: string;
  /** S'ouvre quand CE chapitre est fini (au lieu du chapitre précédent de la liste). */
  opensAfter?: string;
  lessons: Lesson[];
}

/** Carte « à faire » : validée par ce que tu joues (Jouer) ou ce que tu reconnais à l'oreille (Entendre). */
export type CardTask =
  | { kind: 'play'; notes: number[]; mode: 'together' | 'sequence'; anyOctave?: boolean; flats?: boolean }
  | { kind: 'hear'; ear: 'degree' | 'interval' | 'chord' | 'progression'; level: number };

export interface Flashcard {
  id: string;            // ex. 'sc-duplicate'
  deck: 'raccourcis' | 'theorie' | 'launchkey' | 'jouer' | 'entendre';
  /** Si présent, la carte se valide en jouant ou en écoutant (pas d'auto-notation). */
  task?: CardTask;
  front: Md;             // question, ex. « Dupliquer la sélection »
  back: Md;              // réponse, ex. `Ctrl+D`
  note?: Md;             // astuce ou contexte
}

/** Une note d'exercice rythmique. `beat` = position en temps depuis le début (0, 0.5, 1…), `len` = durée en temps. */
export interface GrooveNote { beat: number; note: number; len?: number; velocity?: 'soft' | 'medium' | 'hard' }

export interface Groove {
  id: string;
  title: string;
  bpm: number;            // tempo cible
  beatsPerBar?: number;   // 4 par défaut
  bars: number;           // longueur de la boucle en mesures
  notes: GrooveNote[];
  /** Précision minimale (0..1) pour valider l'exercice. 0.8 par défaut. */
  pass?: number;
  /** Exercice de batterie : `note` = son de Drum Rack (36 kick, 38 caisse claire, 42 charley…), joué aux pads. */
  drums?: boolean;
}
