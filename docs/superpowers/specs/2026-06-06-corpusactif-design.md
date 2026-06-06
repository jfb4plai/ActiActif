# CorpusActif — Design Spec

Date : 2026-06-06  
Inspiré par : analyse HAPI/IA (DRANE Normandie)  
Statut : validé par JF

---

## Contexte et positionnement

CorpusActif est une app standalone PLAI permettant à un enseignant FWB de générer des activités différenciées à partir de son propre corpus (leçon, texte support) et d'un objectif d'apprentissage, adaptées au profil de l'élève (DYS, TDAH, allophone).

**Ce qui la distingue de HAPI/IA :**
- Chaque activité est adaptée au profil de l'élève spécifié, pas seulement au niveau scolaire
- La référence RISS justifiant le choix pédagogique est visible pour chaque type d'activité
- Le 20% humain (note personnelle) est structurel — jamais traité par l'IA, toujours présent dans l'export
- Pas de compte, pas de base de données — persistance localStorage

**Domaine :** `corpusactif.jfb4plai.com`  
**Repo :** `jfb4plai/CorpusActif`

---

## Stack technique

- React 18 + Vite 5 + Tailwind CSS v3
- Vercel Serverless Functions (`/api/generate.js`, `/api/extract.js`)
- Claude Haiku (`claude-haiku-4-5-20251001`) via ANTHROPIC_API_KEY
- Libs réutilisées depuis DiffActif : `extractFile.js`, `exportDocx.js`, `api/extract.js`
- Pas de Supabase — localStorage uniquement
- Dépendances : `pdfjs-dist`, `mammoth`, `docx`

---

## Architecture — workspace deux panneaux

Single page, pas de routing. Layout fixe desktop (responsive mobile : panneaux empilés).

```
┌─────────────────────┬──────────────────────────────────┐
│  PanneauGauche      │  PanneauDroit                    │
│  (fixe, scrollable) │  (dynamique)                     │
│                     │                                  │
│  CorpusInput        │  [état: panel]                   │
│  ObjectifInput      │  PanelActivités — grille 8 types │
│  ProfilEleve        │                                  │
│                     │  [état: parametres]              │
│                     │  ParametresGen — 3 curseurs      │
│                     │                                  │
│                     │  [état: generation]              │
│                     │  Spinner + annuler               │
│                     │                                  │
│                     │  [état: edition]                 │
│                     │  EditeurInline + NotePersonnelle │
│                     │  ExportBar                       │
└─────────────────────┴──────────────────────────────────┘
```

State principal dans `App.jsx` :
- `corpus` — texte extrait (string)
- `objectif` — texte libre (string)
- `profil` — `{ troubles: string[], texteLibre: string }`
- `typeActif` — type sélectionné dans le panel (string | null)
- `parametres` — `{ difficulte: 'allege'|'standard'|'enrichi', longueur: 'court'|'moyen'|'long', pictogrammes: boolean }`
- `panneauDroitEtat` — `'panel' | 'parametres' | 'generation' | 'edition'`
- `resultatIA` — texte généré (string)
- `notePersonnelle` — texte libre enseignant (string)

---

## Panneau gauche

### CorpusInput

Deux onglets :
- **Importer des fichiers** : zone de dépôt (`extractFile` — PDF, DOCX, images). Max 6 pages PDF.
- **Coller du texte** : textarea libre

Les deux peuvent être combinés. Texte extrait concaténé dans `corpus`.

Indicateur de taille du corpus (nb de mots environ) — avertissement si > 3000 mots (risque de troncature dans le prompt).

### ObjectifInput

Textarea libre, 3 lignes max visible.  
Placeholder : *"Ex. : L'élève sera capable d'identifier les causes de la Révolution française en citant au moins 3 facteurs."*

### ProfilEleve

**Checkboxes :**
- Dyslexie / Dysorthographie
- Dyscalculie
- TDAH
- Allophone / FLE
- Autre

**Textarea libre** (toujours visible) :  
Placeholder : *"Ce que vous seul savez : niveau réel, historique, contexte familial, progrès récents…"*

Ce texte libre est injecté dans le prompt IA comme contexte de personnalisation, en plus des checkboxes.

---

## Panneau droit

### PanelActivités (`état: 'panel'`)

Grille 4×2 de 8 cartes. Chaque carte :
- Icône (texte, pas emoji — ex. ☰ ✓ □)
- Nom du type
- 1 ligne de description
- Badge référence RISS (cliquable → tooltip avec titre + auteur + année)

| # | Type | Icône | Référence RISS |
|---|------|-------|----------------|
| 1 | QCM | ◉ | dumas-05106961 |
| 2 | Vrai / Faux | ✓✗ | dumas-05106961 |
| 3 | Texte à trous | __ | hal-05328870 |
| 4 | Questions ouvertes | ? | dumas-03373267 |
| 5 | Mise en ordre | ↕ | W4414205903 |
| 6 | Appariement | ↔ | W4414205903 |
| 7 | Résumé guidé | ¶ | dumas-01753333 |
| 8 | Production guidée | ✎ | dumas-03373267 |

Clic sur une carte → `panneauDroitEtat = 'parametres'`, `typeActif = type`

### ParametresGen (`état: 'parametres'`)

3 contrôles :

| Paramètre | Contrôle | Valeurs |
|-----------|----------|---------|
| Difficulté | 3 boutons radio | Allégé / Standard / Enrichi |
| Longueur | 3 boutons radio | Court / Moyen / Long |
| Pictogrammes ARASAAC | Toggle | Oui / Non — v1 : mention textuelle dans le prompt ("suggère des pictogrammes ARASAAC pour les termes clés"), pas d'insertion d'images |

Bouton "Générer" → `panneauDroitEtat = 'generation'`  
Bouton "← Changer de type" → retour à `'panel'`

**Rappel du profil coché** visible en haut des paramètres (lecture seule, lien vers panneau gauche pour modifier).

### GenerateurIA (`état: 'generation'`)

Spinner + texte "Génération en cours…"  
Bouton "Annuler" (annule le fetch si possible).  
En cas d'erreur → message + bouton "Réessayer".

### EditeurInline (`état: 'edition'`)

Textarea éditable, `min-h-[400px]`, `resize-y`, contenant le résultat IA.  
En-tête : type d'activité + profil ciblé (lecture seule).

Zone fixe sous l'éditeur — **"Ce que vous seul savez"** :  
Textarea non traité par l'IA. Imprimé en bas du .docx sous la mention *"Note personnelle (confidentielle)"*.

Boutons :
- "Régénérer" → relance avec mêmes paramètres
- "← Changer de type" → retour à `'panel'` (résultat conservé en mémoire pour ce type)
- "Exporter .docx"

### ExportBar

Après export : encart discret —  
*"Pour ne pas perdre vos activités, sauvegardez ce fichier dans Google Drive ou OneDrive."*  
Deux liens : `drive.google.com` et `onedrive.live.com`. Pas d'intégration API.

---

## Persistance localStorage

Clé : `corpusactif_session`  
Contenu : `{ corpus, objectif, profil, parametres, resultats: { [type]: texte } }`  
Sauvegarde : à chaque génération réussie.  
Restauration : au chargement de la page, si session existante → bandeau "Reprendre votre dernière session ?" (oui / non / ignorer).

Si localStorage indisponible : app fonctionne normalement, pas d'erreur visible.

---

## Prompts IA — structure commune

Chaque type d'activité appelle `/api/generate` avec `action: 'generate_activity'` et un contexte :

```js
{
  action: 'generate_activity',
  context: {
    type: 'qcm' | 'vrai_faux' | 'texte_trous' | 'questions_ouvertes' | 'mise_en_ordre' | 'appariement' | 'resume_guide' | 'production_guidee',
    corpus: '...',
    objectif: '...',
    profil_troubles: ['dyslexie', 'tdah'],
    profil_libre: '...',
    difficulte: 'standard',
    longueur: 'moyen',
    pictogrammes: false,
  }
}
```

**Modificateurs profil appliqués systématiquement dans le prompt :**

| Trouble | Modificateurs |
|---------|--------------|
| Dyslexie | Consignes ≤ 10 mots, phrases courtes, pas de justification (police à l'export) |
| TDAH | Segmentation en micro-tâches, minutage indicatif, 1 consigne par ligne |
| Allophone | Vocabulaire simplifié, définitions des termes clés, pictogrammes si activé |

**Anti-claudisation** : même règles que RetroActif/DiffActif — pas de "Voici", pas de preamble, directement dans l'activité.

---

## Gestion d'erreurs

| Cas | Comportement |
|-----|-------------|
| Fichier illisible | Message inline, fichier ignoré, autres traités |
| Corpus + objectif vides | Bouton "Générer" désactivé |
| `/api/generate` en échec | Message + bouton "Réessayer", éditeur conservé |
| Réponse IA non parseable | "Réponse inattendue — réessayez" |
| localStorage indisponible | Session non sauvegardée, app fonctionnelle |
| Corpus > 3000 mots | Avertissement visible, génération autorisée quand même |

---

## Références RISS validées

| Référence | Titre court | Usage dans l'app |
|-----------|-------------|-----------------|
| dumas-05106961 | IA et différenciation (maths, CE1, REP) — 2025 | QCM, Vrai/Faux |
| hal-05328870 | IA générative et éducation — 2025 | Texte à trous |
| dumas-03373267 | Évaluation formative et différenciation (langues) — 2021 | Questions ouvertes, Production guidée |
| W4414205903 | CUA dans la formation des enseignants — 2025 | Mise en ordre, Appariement |
| dumas-01753333 | Différenciation pédagogique et hétérogénéité — 2017 | Résumé guidé |

---

## Hors périmètre v1

- Auth / comptes utilisateurs
- Stockage serveur / Supabase
- Partage d'activités entre collègues
- Historique multi-sessions
- Intégration API Google Drive / OneDrive
- Types d'activités supplémentaires (frise chronologique, carte interactive)
- Export HTML/H5P interactif
