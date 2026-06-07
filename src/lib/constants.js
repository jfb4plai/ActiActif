// ── Types d'activités — 8 types avec métadonnées complètes ──────────────────

export const TYPES_ACTIVITE = [
  {
    id: 'qcm',
    label: 'QCM',
    icone: '◉',
    description: 'Questions à choix multiple avec distracteurs',
    fonctions: ['entrainement', 'evaluation'],
    rissId: 'dumas-05106961',
    rissLabel: 'IA et différenciation (CE1/REP, 2025)',
    rissNote: "Valide l'efficacité pédagogique du QCM en différenciation — pas la génération IA.",
  },
  {
    id: 'vrai_faux',
    label: 'Vrai / Faux',
    icone: '✓✗',
    description: 'Affirmations à valider ou réfuter',
    fonctions: ['entrainement', 'evaluation'],
    rissId: 'dumas-05106961',
    rissLabel: 'IA et différenciation (CE1/REP, 2025)',
    rissNote: "Valide l'efficacité pédagogique du Vrai/Faux en différenciation — pas la génération IA.",
  },
  {
    id: 'texte_trous',
    label: 'Texte à trous',
    icone: '__',
    description: 'Complétion de texte lacunaire',
    fonctions: ['entrainement', 'remediation'],
    rissId: 'hal-05328870',
    rissLabel: 'IA générative et éducation (2025)',
    rissNote: "Valide la génération d'exercices de complétion — référence directe au type d'activité, pas à l'IA.",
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
    rissId: 'W4414205903',
    rissLabel: 'CUA dans la formation des enseignants (2025)',
    rissNote: 'Valide les activités de mise en ordre dans un cadre CUA — pas la génération IA.',
  },
  {
    id: 'appariement',
    label: 'Appariement',
    icone: '↔',
    description: 'Associer des éléments deux à deux',
    fonctions: ['entrainement', 'remediation'],
    rissId: 'W4414205903',
    rissLabel: 'CUA dans la formation des enseignants (2025)',
    rissNote: "Valide les activités d'appariement dans un cadre CUA — pas la génération IA.",
  },
  {
    id: 'resume_guide',
    label: 'Résumé guidé',
    icone: '¶',
    description: 'Synthèse structurée avec cadre fourni',
    fonctions: ['entrainement', 'evaluation'],
    rissId: 'dumas-01753333',
    rissLabel: 'Différenciation et hétérogénéité (2017)',
    rissNote: 'Valide le résumé guidé pour élèves en difficulté — pas la génération IA.',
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
  pictogrammes: false,
}

// ── Profil élève par défaut ──────────────────────────────────────────────────

export const PROFIL_DEFAUT = {
  besoinActuel: '',
  troubles:     [],
  texteLibre:   '',
}
