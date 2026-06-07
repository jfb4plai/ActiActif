# ActiActif — Design Spec

Date : 2026-06-06  
Inspiré par : analyse HAPI/IA (DRANE Normandie)  
Statut : validé par JF

---

## Contexte et positionnement

ActiActif est une app standalone PLAI permettant à un enseignant FWB de générer des activités différenciées à partir de son propre corpus (leçon, texte support) et d'un objectif d'apprentissage, adaptées aux besoins actuels de l'élève et à la fonction pédagogique visée (découverte, entraînement, remédiation, évaluation).

**Ce qui la distingue de HAPI/IA :**
- L'activité est générée pour une **fonction pédagogique précise** dans une progression, pas juste un niveau scolaire
- Le profil élève part d'un **besoin actuel** ("ce qu'il ne sait pas encore faire") avant les catégories diagnostiques
- La référence RISS valide le **type d'activité** — pas la génération IA elle-même (distinction explicite)
- Le 20% humain est structurel — jamais traité par l'IA, toujours présent dans l'export
- Pas de compte, pas de base de données — persistance localStorage

**Domaine :** `ActiActif.jfb4plai.com`  
**Repo :** `jfb4plai/ActiActif`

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
- `profil` — `{ besoinActuel: string, troubles: string[], texteLibre: string }`
- `typeActif` — type sélectionné dans le panel (string | null)
- `parametres` — `{ fonction: 'decouverte'|'entrainement'|'remediation'|'evaluation', difficulte: 'allege'|'standard'|'enrichi', longueur: 'court'|'moyen'|'long', pictogrammes: boolean }`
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

**Champ principal — besoin actuel (obligatoire) :**  
Textarea 2 lignes, label : *"Qu'est-ce que cet élève ne sait pas encore faire ?"*  
Placeholder : *"Ex. : Il ne parvient pas à distinguer cause et conséquence dans un texte. / Elle abandonne dès que la consigne dépasse 2 lignes."*

Ce champ est injecté en priorité dans le prompt. Il remplace la logique diagnostic → adaptation par une logique besoin → ajustement, alignée avec la CUA (W4414205903).

**Checkboxes — caractéristiques complémentaires (optionnel) :**
- Dyslexie / Dysorthographie
- Dyscalculie
- TDAH
- Allophone / FLE
- Autre

Les checkboxes informent les **modificateurs techniques** du prompt (consignes courtes, segmentation, vocabulaire simplifié) mais ne définissent pas l'activité. Le besoin actuel prime.

**Textarea libre :**  
Placeholder : *"Ce que vous seul savez : contexte familial, progrès récents, ce qui l'a bloqué la semaine dernière…"*

Ce texte est injecté dans le prompt ET imprimé en note de bas de page dans le .docx.

---

## Panneau droit

### PanelActivités (`état: 'panel'`)

Grille 4×2 de 8 cartes. Chaque carte :
- Icône (texte, pas emoji — ex. ☰ ✓ □)
- Nom du type
- 1 ligne de description
- Badge référence RISS (cliquable → tooltip avec titre + auteur + année)

| # | Type | Icône | Fonction pédagogique | Référence RISS |
|---|------|-------|----------------------|----------------|
| 1 | QCM | ◉ | Entraînement / Évaluation | dumas-05106961 |
| 2 | Vrai / Faux | ✓✗ | Entraînement / Évaluation | dumas-05106961 |
| 3 | Texte à trous | __ | Entraînement / Remédiation | hal-05328870 |
| 4 | Questions ouvertes | ? | Découverte / Évaluation | dumas-03373267 |
| 5 | Mise en ordre | ↕ | Découverte / Entraînement | W4414205903 |
| 6 | Appariement | ↔ | Entraînement / Remédiation | W4414205903 |
| 7 | Résumé guidé | ¶ | Entraînement / Évaluation | dumas-01753333 |
| 8 | Production guidée | ✎ | Remédiation / Évaluation | dumas-03373267 |

Chaque carte affiche la fonction pédagogique en badge coloré sous le nom — l'enseignant choisit par fonction visée, pas seulement par format.

Clic sur une carte → `panneauDroitEtat = 'parametres'`, `typeActif = type`. La valeur `fonction` dans `parametres` est pré-sélectionnée sur la fonction principale de la carte (première valeur du badge), mais reste modifiable.

### ParametresGen (`état: 'parametres'`)

4 contrôles :

| Paramètre | Contrôle | Valeurs | Impact |
|-----------|----------|---------|--------|
| **Fonction** | 4 boutons radio | Découverte / Entraînement / Remédiation / Évaluation | Change le niveau de guidage, la formulation des consignes, les critères de réussite |
| Difficulté | 3 boutons radio | Allégé / Standard / Enrichi | Ajuste la complexité du contenu |
| Longueur | 3 boutons radio | Court / Moyen / Long | Ajuste le nombre d'items |
| Pictogrammes ARASAAC | Toggle | Oui / Non — v1 : mention textuelle dans le prompt, pas d'insertion d'images | Signale à l'IA d'inclure des suggestions de pictogrammes |

La **Fonction** est le paramètre le plus structurant — il change la nature de l'activité plus que tout autre paramètre. Elle est pré-sélectionnée depuis le badge de la carte choisie mais toujours modifiable.

Bouton "Générer" → `panneauDroitEtat = 'generation'`  
Bouton "← Changer de type" → retour à `'panel'`

**Rappel du profil** visible en haut des paramètres : besoin actuel + troubles cochés (lecture seule, lien vers panneau gauche pour modifier).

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

Clé : `ActiActif_session`  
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
    profil_besoin_actuel: '...',   // "ce qu'il ne sait pas encore faire"
    profil_troubles: ['dyslexie', 'tdah'],
    profil_libre: '...',
    fonction: 'entrainement',      // découverte | entrainement | remediation | evaluation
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

> **Note importante** : ces références valident l'**efficacité pédagogique des types d'activités** listés. Elles ne valident pas la génération de ces activités par IA — cette distinction est affichée explicitement dans le tooltip de chaque badge RISS dans l'interface.

| Référence | Titre court | Ce qui est validé |
|-----------|-------------|------------------|
| dumas-05106961 | IA et différenciation (maths, CE1, REP) — 2025 | Usage du QCM et V/F en différenciation |
| hal-05328870 | IA générative et éducation — 2025 | Génération automatique d'exercices de complétion |
| dumas-03373267 | Évaluation formative et différenciation (langues) — 2021 | Questions ouvertes et production guidée en différenciation |
| W4414205903 | CUA dans la formation des enseignants — 2025 | Activités de mise en ordre et appariement (CUA) |
| dumas-01753333 | Différenciation pédagogique et hétérogénéité — 2017 | Résumé guidé pour élèves en difficulté |

---

## Hors périmètre v1

- Auth / comptes utilisateurs
- Stockage serveur / Supabase
- Partage d'activités entre collègues
- Historique multi-sessions
- Intégration API Google Drive / OneDrive
- Types d'activités supplémentaires (frise chronologique, carte interactive)
- Export HTML/H5P interactif

