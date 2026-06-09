// ── Types d'activités — 8 types avec métadonnées complètes ──────────────────

export const TYPES_ACTIVITE = [
  {
    id: 'qcm',
    label: 'QCM',
    icone: '◉',
    description: 'Questions à choix multiple avec distracteurs',
    fonctions: ['entrainement', 'evaluation'],
    rissId: 'dumas-01814717',
    rissLabel: 'Pédagogie différenciée et hétérogénéité (Cordonnier, 2018)',
    rissNote: "Cite le QCM parmi les formats de compréhension différenciée — validé dans un contexte lycée FLE, pas spécifique à la génération IA.",
  },
  {
    id: 'vrai_faux',
    label: 'Vrai / Faux',
    icone: '✓✗',
    description: 'Affirmations à valider ou réfuter',
    fonctions: ['entrainement', 'evaluation'],
    rissId: 'dumas-01814717',
    rissLabel: 'Pédagogie différenciée et hétérogénéité (Cordonnier, 2018)',
    rissNote: "Cite le vrai/faux parmi les formats de compréhension différenciée — validé dans un contexte lycée FLE, pas spécifique à la génération IA.",
  },
  {
    id: 'texte_trous',
    label: 'Texte à trous',
    icone: '__',
    description: 'Complétion de texte lacunaire',
    fonctions: ['entrainement', 'remediation'],
    rissId: 'dumas-01402010',
    rissLabel: 'Différenciation numérique et compréhension en lecture (Pistolet, 2016)',
    rissNote: "Utilise le texte lacunaire comme format différencié pour les élèves les plus en difficulté — validé sur le terrain, primaire.",
  },
  {
    id: 'questions_ouvertes',
    label: 'Questions ouvertes',
    icone: '?',
    description: "Questions de compréhension et d'analyse",
    fonctions: ['decouverte', 'evaluation'],
    rissId: 'dumas-03373267',
    rissLabel: 'Évaluation formative et différenciation (2021)',
    rissNote: 'Valide les questions ouvertes en évaluation différenciée — pas la génération IA.',
  },
  {
    id: 'mise_en_ordre',
    label: 'Mise en ordre',
    icone: '↕',
    description: 'Séquencer des éléments dans le bon ordre',
    fonctions: ['decouverte', 'entrainement'],
    rissId: 'dumas-01402010',
    rissLabel: 'Différenciation numérique et compréhension en lecture (Pistolet, 2016)',
    rissNote: "Mentionne la chronologie des événements comme compétence de lecture différenciée — appuie la remise en ordre, sans l'étudier comme activité autonome.",
  },
  {
    id: 'appariement',
    label: 'Appariement',
    icone: '↔',
    description: 'Associer des éléments deux à deux',
    fonctions: ['entrainement', 'remediation'],
    rissId: 'dumas-02535815',
    rissLabel: 'Évaluation adaptée élèves dys — technologie cycle 4 (Nonnenmacher, 2018)',
    rissNote: "Valide l'activité relier/associer (terme à définition) comme format d'évaluation adapté aux élèves dys.",
  },
  {
    id: 'resume_guide',
    label: 'Résumé guidé',
    icone: '¶',
    description: 'Synthèse structurée avec cadre fourni',
    fonctions: ['entrainement', 'evaluation'],
    rissId: 'dumas-01402010',
    rissLabel: 'Différenciation numérique et compréhension en lecture (Pistolet, 2016)',
    rissNote: "Valide les résumés partiels par étapes comme scaffold de compréhension différenciée — base du résumé guidé.",
  },
  {
    id: 'production_guidee',
    label: 'Production guidée',
    icone: '✎',
    description: 'Production écrite avec structure fournie',
    fonctions: ['remediation', 'evaluation'],
    rissId: 'dumas-03373267',
    rissLabel: 'Évaluation formative et différenciation (2021)',
    rissNote: 'Valide la production guidée en différenciation — pas la génération IA.',
  },
]

// ── Fonctions pédagogiques ───────────────────────────────────────────────────

export const FONCTIONS = [
  { id: 'decouverte',    label: 'Découverte',    color: 'bg-blue-100 text-blue-800' },
  { id: 'entrainement',  label: 'Entraînement',  color: 'bg-green-100 text-green-800' },
  { id: 'remediation',   label: 'Remédiation',   color: 'bg-orange-100 text-orange-800' },
  { id: 'evaluation',    label: 'Évaluation',    color: 'bg-purple-100 text-purple-800' },
]

// ── Troubles / caractéristiques élève ────────────────────────────────────────

export const TROUBLES = [
  { id: 'dyslexie',     label: 'Dyslexie / Dysorthographie' },
  { id: 'dyscalculie',  label: 'Dyscalculie' },
  { id: 'tdah',         label: 'TDAH' },
  { id: 'allophone',    label: 'Allophone / FLE' },
  { id: 'autre',        label: 'Autre' },
]

// ── Paramètres de génération ─────────────────────────────────────────────────

export const DIFFICULTES = [
  { id: 'allege',    label: 'Allégé' },
  { id: 'standard', label: 'Standard' },
  { id: 'enrichi',  label: 'Enrichi' },
]

export const ETAYAGES = [
  { id: 'fort',    label: 'Fort' },
  { id: 'modere',  label: 'Modéré' },
  { id: 'minime',  label: 'Minime' },
]

export const LONGUEURS = [
  { id: 'court', label: 'Court' },
  { id: 'moyen', label: 'Moyen' },
  { id: 'long',  label: 'Long' },
]

// ── Paramètres par défaut ────────────────────────────────────────────────────

export const PARAMETRES_DEFAUT = {
  fonction:     'entrainement',
  difficulte:   'standard',
  longueur:     'moyen',
  etayage:      'modere',
  pictogrammes: false,
}

// ── Profil élève par défaut ──────────────────────────────────────────────────

export const PROFIL_DEFAUT = {
  besoinActuel: '',
  troubles:     [],
  texteLibre:   '',
}
