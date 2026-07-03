# ActiActif — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build ActiActif — a standalone PLAI app that generates differentiated pedagogical activities from a teacher's corpus, an objective, and a student profile (current need + optional DYS/ADHD markers).

**Architecture:** Single-page React 18 + Vite 5 + Tailwind v3 app, no auth, no Supabase. Two-panel workspace: left panel (corpus + objective + student profile), right panel (activity picker → parameters → generation → inline editor + export). State lives entirely in App.jsx; localStorage saves the session between visits.

**Tech Stack:** React 18, Vite 5, Tailwind CSS v3 (PLAI palette), Vercel Serverless Functions (`/api/generate.js`, `/api/extract.js`), Claude Haiku (`claude-haiku-4-5-20251001`), `pdfjs-dist`, `mammoth`, `docx`, `file-saver`

**Spec:** `docs/superpowers/specs/2026-06-06-actiactif-design.md`

**Working directory:** `C:\Users\jfbeg\OneDrive\claude-workspace\projets\actiactif`

---

## File Map

```
actiactif/
├── index.html
├── package.json
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
├── vercel.json
├── .gitignore
├── .env.example
├── api/
│   ├── extract.js          ← copied from diffactif (unchanged)
│   └── generate.js         ← new — generate_activity action only
├── src/
│   ├── main.jsx
│   ├── index.css
│   ├── App.jsx             ← state machine + two-panel layout
│   ├── lib/
│   │   ├── extractFile.js  ← copied from diffactif (unchanged)
│   │   ├── exportDocx.js   ← simplified version for ActiActif
│   │   ├── constants.js    ← TYPES_ACTIVITE, FONCTIONS, TROUBLES, RISS_REFS
│   │   └── storage.js      ← localStorage save/load for ActiActif_session
│   └── components/
│       ├── Header.jsx
│       ├── PanneauGauche.jsx
│       ├── CorpusInput.jsx         ← file upload + paste tabs
│       ├── ObjectifInput.jsx       ← textarea
│       ├── ProfilEleve.jsx         ← besoin actuel + checkboxes + libre
│       ├── PanneauDroit.jsx        ← routes between right-panel states
│       ├── PanelActivites.jsx      ← 4×2 activity card grid
│       ├── ParametresGen.jsx       ← fonction / difficulte / longueur / picto
│       ├── GenerateurIA.jsx        ← spinner + cancel + error
│       ├── EditeurInline.jsx       ← editable textarea + note personnelle
│       ├── ExportBar.jsx           ← docx export + cloud suggestion
│       └── BandeauSession.jsx      ← "reprendre session ?" on load
```

---

## Task 1 — Scaffold: project files + git

**Files:**
- Create: `package.json`
- Create: `vite.config.js`
- Create: `tailwind.config.js`
- Create: `postcss.config.js`
- Create: `vercel.json`
- Create: `index.html`
- Create: `.gitignore`
- Create: `.env.example`
- Create: `src/index.css`
- Create: `src/main.jsx`

- [ ] **Step 1: Verify working directory**

```bash
cd "C:\Users\jfbeg\OneDrive\claude-workspace\projets\actiactif"
ls
# Expected: docs/
```

- [ ] **Step 2: Create `package.json`**

```json
{
  "name": "actiactif",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "docx": "^9.6.1",
    "file-saver": "^2.0.5",
    "mammoth": "^1.12.0",
    "pdfjs-dist": "^4.4.168",
    "react": "^18.3.1",
    "react-dom": "^18.3.1"
  },
  "devDependencies": {
    "@vitejs/plugin-react": "^4.3.1",
    "autoprefixer": "^10.4.20",
    "postcss": "^8.4.41",
    "tailwindcss": "^3.4.10",
    "vite": "^5.4.1"
  }
}
```

- [ ] **Step 3: Create `vite.config.js`**

```js
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: { port: 5180 }
})
```

- [ ] **Step 4: Create `tailwind.config.js`**

Critical: use `import.meta.url` pattern — direct string paths fail in ESM on Windows.

```js
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'

const __dirname = dirname(fileURLToPath(import.meta.url))

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    join(__dirname, 'index.html'),
    join(__dirname, 'src/**/*.{js,jsx}'),
  ],
  theme: {
    extend: {
      colors: {
        'jfb-noir':      '#1a1a1a',
        'jfb-noir-doux': '#2e2e2e',
        'jfb-rose':      '#FF3399',
        'jfb-rose-dk':   '#CC0070',
        'jfb-beige':     '#F5F0E8',
        'jfb-beige-dk':  '#E8E0D0',
        'jfb-gris':      '#5a5a5a',
        'jfb-gris-cl':   '#909090',
        'jfb-bordure':   '#e8e8e8',
        'jfb-subtil':    '#f9f9f7',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    }
  },
  plugins: []
}
```

- [ ] **Step 5: Create `postcss.config.js`**

```js
export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  }
}
```

- [ ] **Step 6: Create `vercel.json`**

```json
{
  "rewrites": [{ "source": "/((?!api/).*)", "destination": "/index.html" }]
}
```

- [ ] **Step 7: Create `index.html`**

```html
<!DOCTYPE html>
<html lang="fr">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>ActiActif — Activités différenciées</title>
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&display=swap" rel="stylesheet" />
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
```

- [ ] **Step 8: Create `.gitignore`**

```
node_modules/
dist/
.env
.env.local
.vercel/
```

- [ ] **Step 9: Create `.env.example`**

```
ANTHROPIC_API_KEY=sk-ant-...
```

- [ ] **Step 10: Create `src/index.css`**

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

/* Scrollbar discret */
::-webkit-scrollbar { width: 6px; }
::-webkit-scrollbar-track { background: transparent; }
::-webkit-scrollbar-thumb { background: #e8e8e8; border-radius: 3px; }

/* radius utilitaire */
.rounded-jfb { border-radius: 2px; }
```

- [ ] **Step 11: Create `src/main.jsx`**

```jsx
import React from 'react'
import ReactDOM from 'react-dom/client'
import './index.css'
import App from './App'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)
```

- [ ] **Step 12: Install dependencies**

```bash
npm install
```

Expected: `node_modules/` created, no errors.

- [ ] **Step 13: Verify build**

```bash
npm run build
```

Expected: `dist/` created, no errors.

- [ ] **Step 14: Commit**

```bash
git add package.json vite.config.js tailwind.config.js postcss.config.js vercel.json index.html .gitignore .env.example src/index.css src/main.jsx
git commit -m "feat: scaffold actiactif — vite+react+tailwind"
```

---

## Task 2 — Copy shared libs from DiffActif

**Files:**
- Create: `src/lib/extractFile.js` (copy)
- Create: `api/extract.js` (copy)

Both files are copied verbatim from `C:\Users\jfbeg\OneDrive\claude-workspace\projets\diffactif\`. No modification needed — they have no DiffActif-specific dependencies.

- [ ] **Step 1: Copy `extractFile.js`**

```bash
mkdir -p src/lib
cp "../diffactif/src/lib/extractFile.js" src/lib/extractFile.js
```

- [ ] **Step 2: Copy `api/extract.js`**

```bash
mkdir -p api
cp "../diffactif/api/extract.js" api/extract.js
```

- [ ] **Step 3: Verify no DiffActif-specific imports**

```bash
grep -n "import" src/lib/extractFile.js
# Expected: only pdfjs-dist, mammoth imports — no PLAI constants or Supabase
grep -n "import\|require" api/extract.js
# Expected: no imports (plain ESM fetch, uses process.env)
```

- [ ] **Step 4: Commit**

```bash
git add src/lib/extractFile.js api/extract.js
git commit -m "feat: add extractFile and extract api from diffactif"
```

---

## Task 3 — Constants and storage lib

**Files:**
- Create: `src/lib/constants.js`
- Create: `src/lib/storage.js`

- [ ] **Step 1: Create `src/lib/constants.js`**

```js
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
    rissNote: 'Valide l\'efficacité pédagogique du QCM en différenciation — pas la génération IA.',
  },
  {
    id: 'vrai_faux',
    label: 'Vrai / Faux',
    icone: '✓✗',
    description: 'Affirmations à valider ou réfuter',
    fonctions: ['entrainement', 'evaluation'],
    rissId: 'dumas-05106961',
    rissLabel: 'IA et différenciation (CE1/REP, 2025)',
    rissNote: 'Valide l\'efficacité pédagogique du Vrai/Faux en différenciation — pas la génération IA.',
  },
  {
    id: 'texte_trous',
    label: 'Texte à trous',
    icone: '__',
    description: 'Complétion de texte lacunaire',
    fonctions: ['entrainement', 'remediation'],
    rissId: 'hal-05328870',
    rissLabel: 'IA générative et éducation (2025)',
    rissNote: 'Valide la génération d\'exercices de complétion — référence directe au type d\'activité, pas à l\'IA.',
  },
  {
    id: 'questions_ouvertes',
    label: 'Questions ouvertes',
    icone: '?',
    description: 'Questions de compréhension et d\'analyse',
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
    rissNote: 'Valide les activités d\'appariement dans un cadre CUA — pas la génération IA.',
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
```

- [ ] **Step 2: Create `src/lib/storage.js`**

```js
const STORAGE_KEY = 'ActiActif_session'

/**
 * Saves current session to localStorage.
 * Silent failure if localStorage unavailable (e.g. private browsing on some browsers).
 */
export function saveSession(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  } catch {
    // localStorage unavailable — continue without saving
  }
}

/**
 * Loads session from localStorage.
 * Returns null if nothing stored or parse fails.
 */
export function loadSession() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    return JSON.parse(raw)
  } catch {
    return null
  }
}

/**
 * Clears stored session.
 */
export function clearSession() {
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch {
    // silent
  }
}
```

- [ ] **Step 3: Commit**

```bash
git add src/lib/constants.js src/lib/storage.js
git commit -m "feat: add constants and localStorage storage lib"
```

---

## Task 4 — App.jsx: state machine + two-panel layout

**Files:**
- Create: `src/App.jsx`
- Create: `src/components/Header.jsx`
- Create: `src/components/PanneauGauche.jsx` (shell)
- Create: `src/components/PanneauDroit.jsx` (shell)
- Create: `src/components/BandeauSession.jsx`

This task wires the central state and layout. Component shells render a placeholder until filled in subsequent tasks.

- [ ] **Step 1: Create `src/components/Header.jsx`**

```jsx
export default function Header() {
  return (
    <header className="flex items-center gap-3 px-6 py-3 bg-jfb-noir border-b border-jfb-bordure">
      <span className="text-white font-semibold text-lg tracking-tight">ActiActif</span>
      <span className="text-jfb-gris-cl text-sm">— Activités différenciées PLAI</span>
    </header>
  )
}
```

- [ ] **Step 2: Create `src/components/BandeauSession.jsx`**

```jsx
export default function BandeauSession({ onRestore, onIgnore }) {
  return (
    <div className="flex items-center gap-4 px-6 py-3 bg-jfb-beige border-b border-jfb-bordure text-sm text-jfb-gris">
      <span>Une session précédente a été trouvée.</span>
      <button
        onClick={onRestore}
        className="font-semibold text-jfb-noir underline underline-offset-2 hover:text-jfb-rose"
      >
        Reprendre
      </button>
      <button
        onClick={onIgnore}
        className="text-jfb-gris-cl hover:text-jfb-gris"
      >
        Ignorer
      </button>
    </div>
  )
}
```

- [ ] **Step 3: Create `src/components/PanneauGauche.jsx` (shell)**

```jsx
export default function PanneauGauche({ children }) {
  return (
    <aside className="w-80 min-w-[20rem] border-r border-jfb-bordure flex flex-col overflow-y-auto bg-white">
      {children}
    </aside>
  )
}
```

- [ ] **Step 4: Create `src/components/PanneauDroit.jsx` (shell)**

```jsx
export default function PanneauDroit({ children }) {
  return (
    <main className="flex-1 overflow-y-auto bg-jfb-subtil p-6">
      {children}
    </main>
  )
}
```

- [ ] **Step 5: Create `src/App.jsx`**

```jsx
import { useState, useEffect, useCallback } from 'react'
import Header from './components/Header'
import BandeauSession from './components/BandeauSession'
import PanneauGauche from './components/PanneauGauche'
import PanneauDroit from './components/PanneauDroit'
import CorpusInput from './components/CorpusInput'
import ObjectifInput from './components/ObjectifInput'
import ProfilEleve from './components/ProfilEleve'
import PanelActivites from './components/PanelActivites'
import ParametresGen from './components/ParametresGen'
import GenerateurIA from './components/GenerateurIA'
import EditeurInline from './components/EditeurInline'
import { PARAMETRES_DEFAUT, PROFIL_DEFAUT } from './lib/constants'
import { loadSession, saveSession, clearSession } from './lib/storage'

export default function App() {
  // ── State ──────────────────────────────────────────────────────────────────
  const [corpus,           setCorpus]           = useState('')
  const [objectif,         setObjectif]         = useState('')
  const [profil,           setProfil]           = useState(PROFIL_DEFAUT)
  const [typeActif,        setTypeActif]        = useState(null)   // string | null
  const [parametres,       setParametres]       = useState(PARAMETRES_DEFAUT)
  const [panneauEtat,      setPanneauEtat]      = useState('panel') // 'panel'|'parametres'|'generation'|'edition'
  const [resultatIA,       setResultatIA]       = useState('')
  const [notePersonnelle,  setNotePersonnelle]  = useState('')
  const [resultats,        setResultats]        = useState({})     // { [type]: texte }
  const [erreurIA,         setErreurIA]         = useState(null)
  const [abortCtrl,        setAbortCtrl]        = useState(null)

  // ── Session restore ────────────────────────────────────────────────────────
  const [sessionEnAttente, setSessionEnAttente] = useState(null)   // loaded session or null

  useEffect(() => {
    const saved = loadSession()
    if (saved && (saved.corpus || saved.objectif || saved.profil?.besoinActuel)) {
      setSessionEnAttente(saved)
    }
  }, [])

  function handleRestore() {
    const s = sessionEnAttente
    if (!s) return
    if (s.corpus)    setCorpus(s.corpus)
    if (s.objectif)  setObjectif(s.objectif)
    if (s.profil)    setProfil(s.profil)
    if (s.parametres) setParametres(s.parametres)
    if (s.resultats) setResultats(s.resultats)
    setSessionEnAttente(null)
  }

  function handleIgnoreSession() {
    clearSession()
    setSessionEnAttente(null)
  }

  // ── Save on each successful generation ────────────────────────────────────
  function persistSession(updatedResultats) {
    saveSession({ corpus, objectif, profil, parametres, resultats: updatedResultats })
  }

  // ── Panel navigation ───────────────────────────────────────────────────────
  function handleSelectType(type) {
    setTypeActif(type.id)
    // Pre-select fonction from the type's primary fonction
    setParametres(prev => ({ ...prev, fonction: type.fonctions[0] }))
    setPanneauEtat('parametres')
    setErreurIA(null)
  }

  function handleRetourPanel() {
    setPanneauEtat('panel')
    setTypeActif(null)
    setErreurIA(null)
    // Keep resultatIA in resultats cache
  }

  function handleRetourPanelFromEdition() {
    // Keep edition result cached in resultats
    const updated = { ...resultats, [typeActif]: resultatIA }
    setResultats(updated)
    persistSession(updated)
    setPanneauEtat('panel')
    setTypeActif(null)
  }

  // ── Generation ─────────────────────────────────────────────────────────────
  async function handleGenerer() {
    setErreurIA(null)
    setPanneauEtat('generation')

    const ctrl = new AbortController()
    setAbortCtrl(ctrl)

    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: ctrl.signal,
        body: JSON.stringify({
          action: 'generate_activity',
          context: {
            type: typeActif,
            corpus,
            objectif,
            profil_besoin_actuel: profil.besoinActuel,
            profil_troubles: profil.troubles,
            profil_libre: profil.texteLibre,
            fonction: parametres.fonction,
            difficulte: parametres.difficulte,
            longueur: parametres.longueur,
            pictogrammes: parametres.pictogrammes,
          },
        }),
      })

      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error ?? 'Erreur serveur')
      }

      const data = await res.json()
      const text = data.text ?? ''
      if (!text) throw new Error('Réponse inattendue — réessayez')

      setResultatIA(text)
      const updated = { ...resultats, [typeActif]: text }
      setResultats(updated)
      persistSession(updated)
      setPanneauEtat('edition')

    } catch (err) {
      if (err.name === 'AbortError') {
        setPanneauEtat('parametres')
      } else {
        setErreurIA(err.message)
        // Stay on 'generation' state to show error + retry
      }
    } finally {
      setAbortCtrl(null)
    }
  }

  function handleAnnuler() {
    if (abortCtrl) abortCtrl.abort()
  }

  function handleReessayer() {
    handleGenerer()
  }

  // ── Regenerate from edition ────────────────────────────────────────────────
  function handleRegenerer() {
    handleGenerer()
  }

  // ── Right panel content ────────────────────────────────────────────────────
  const canGenerate = !!(corpus || objectif) && !!profil.besoinActuel

  function renderPanneauDroitContenu() {
    switch (panneauEtat) {
      case 'panel':
        return (
          <PanelActivites
            resultats={resultats}
            onSelect={handleSelectType}
          />
        )
      case 'parametres':
        return (
          <ParametresGen
            typeActif={typeActif}
            parametres={parametres}
            onChangeParametres={setParametres}
            profil={profil}
            canGenerate={canGenerate}
            onGenerer={handleGenerer}
            onRetour={handleRetourPanel}
          />
        )
      case 'generation':
        return (
          <GenerateurIA
            erreur={erreurIA}
            onAnnuler={handleAnnuler}
            onReessayer={handleReessayer}
          />
        )
      case 'edition':
        return (
          <EditeurInline
            typeActif={typeActif}
            profil={profil}
            parametres={parametres}
            resultat={resultatIA}
            onChangeResultat={setResultatIA}
            notePersonnelle={notePersonnelle}
            onChangeNote={setNotePersonnelle}
            corpus={corpus}
            objectif={objectif}
            onRegenerer={handleRegenerer}
            onRetour={handleRetourPanelFromEdition}
          />
        )
      default:
        return null
    }
  }

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <div className="h-screen flex flex-col bg-white font-sans">
      <Header />
      {sessionEnAttente && (
        <BandeauSession
          onRestore={handleRestore}
          onIgnore={handleIgnoreSession}
        />
      )}
      <div className="flex flex-1 overflow-hidden">
        <PanneauGauche>
          <CorpusInput corpus={corpus} onCorpusChange={setCorpus} />
          <div className="border-t border-jfb-bordure" />
          <ObjectifInput objectif={objectif} onObjectifChange={setObjectif} />
          <div className="border-t border-jfb-bordure" />
          <ProfilEleve profil={profil} onProfilChange={setProfil} />
        </PanneauGauche>
        <PanneauDroit>
          {renderPanneauDroitContenu()}
        </PanneauDroit>
      </div>
    </div>
  )
}
```

- [ ] **Step 6: Verify build (component stubs don't exist yet — expect import errors)**

At this step, build will fail because the components aren't created yet. That's expected. Just verify the state logic compiles:

```bash
npm run build 2>&1 | head -20
# Expected: errors about missing component files — that's fine, continue to next tasks
```

- [ ] **Step 7: Commit**

```bash
git add src/App.jsx src/components/Header.jsx src/components/BandeauSession.jsx src/components/PanneauGauche.jsx src/components/PanneauDroit.jsx
git commit -m "feat: App.jsx state machine + layout shells"
```

---

## Task 5 — Left panel: CorpusInput, ObjectifInput, ProfilEleve

**Files:**
- Create: `src/components/CorpusInput.jsx`
- Create: `src/components/ObjectifInput.jsx`
- Create: `src/components/ProfilEleve.jsx`

- [ ] **Step 1: Create `src/components/CorpusInput.jsx`**

```jsx
import { useState, useRef } from 'react'
import extractFile from '../lib/extractFile'

const MAX_WORDS_WARNING = 3000

function countWords(text) {
  return text.trim() ? text.trim().split(/\s+/).length : 0
}

export default function CorpusInput({ corpus, onCorpusChange }) {
  const [onglet,     setOnglet]     = useState('texte')  // 'texte' | 'fichier'
  const [enCharge,   setEnCharge]   = useState(false)
  const [erreur,     setErreur]     = useState(null)
  const [dragOver,   setDragOver]   = useState(false)
  const fileInputRef = useRef(null)
  const extractCache = useRef(new Map())  // Map<File, string>

  const nbMots = countWords(corpus)
  const overLimit = nbMots > MAX_WORDS_WARNING

  async function processFiles(files) {
    const fileList = Array.from(files).filter(f =>
      f.type === 'application/pdf' ||
      f.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
      f.type.startsWith('image/')
    )
    if (!fileList.length) {
      setErreur('Format non supporté. PDF, DOCX et images acceptés.')
      return
    }

    setEnCharge(true)
    setErreur(null)
    const parts = []

    for (const file of fileList) {
      try {
        if (extractCache.current.has(file)) {
          parts.push(extractCache.current.get(file))
        } else {
          const text = await extractFile(file)
          extractCache.current.set(file, text)
          parts.push(text)
        }
      } catch (e) {
        // Skip unreadable file, continue with others
        setErreur(`${file.name} : lecture impossible — ignoré.`)
      }
    }

    if (parts.length) {
      const extracted = parts.join('\n\n')
      onCorpusChange(corpus ? corpus + '\n\n' + extracted : extracted)
    }
    setEnCharge(false)
  }

  function handleDrop(e) {
    e.preventDefault()
    setDragOver(false)
    processFiles(e.dataTransfer.files)
  }

  function handleFileChange(e) {
    processFiles(e.target.files)
    e.target.value = ''  // reset so same file can be re-uploaded
  }

  return (
    <section className="p-4 flex flex-col gap-3">
      <h2 className="text-sm font-semibold text-jfb-noir uppercase tracking-wide">Corpus</h2>

      {/* Onglets */}
      <div className="flex gap-0 border border-jfb-bordure" style={{ borderRadius: '2px' }}>
        {[['texte', 'Coller du texte'], ['fichier', 'Importer un fichier']].map(([id, lbl]) => (
          <button
            key={id}
            onClick={() => setOnglet(id)}
            className={`flex-1 py-1.5 text-xs font-medium transition-colors ${
              onglet === id
                ? 'bg-jfb-noir text-white'
                : 'bg-white text-jfb-gris hover:bg-jfb-beige'
            }`}
          >
            {lbl}
          </button>
        ))}
      </div>

      {/* Onglet texte */}
      {onglet === 'texte' && (
        <textarea
          value={corpus}
          onChange={e => onCorpusChange(e.target.value)}
          placeholder="Collez ici votre leçon, texte support, consigne originale…"
          className="w-full h-36 resize-y bg-jfb-subtil border border-jfb-bordure text-sm text-jfb-noir p-2 placeholder-jfb-gris-cl focus:outline-none focus:border-jfb-rose"
          style={{ borderRadius: '2px' }}
        />
      )}

      {/* Onglet fichier */}
      {onglet === 'fichier' && (
        <div
          onDrop={handleDrop}
          onDragOver={e => { e.preventDefault(); setDragOver(true) }}
          onDragLeave={() => setDragOver(false)}
          onClick={() => fileInputRef.current?.click()}
          className={`border-2 border-dashed cursor-pointer flex flex-col items-center justify-center gap-2 py-6 px-4 text-center transition-colors ${
            dragOver
              ? 'border-jfb-rose bg-jfb-beige'
              : 'border-jfb-bordure hover:border-jfb-rose hover:bg-jfb-beige'
          }`}
          style={{ borderRadius: '2px' }}
        >
          {enCharge ? (
            <span className="text-sm text-jfb-gris">Extraction en cours…</span>
          ) : (
            <>
              <span className="text-2xl text-jfb-gris-cl">↑</span>
              <span className="text-sm text-jfb-gris">PDF, DOCX ou image</span>
              <span className="text-xs text-jfb-gris-cl">Max 6 pages PDF</span>
            </>
          )}
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.docx,image/*"
            multiple
            className="hidden"
            onChange={handleFileChange}
          />
        </div>
      )}

      {/* Erreur extraction */}
      {erreur && (
        <p className="text-xs text-red-600">{erreur}</p>
      )}

      {/* Indicateur taille */}
      {nbMots > 0 && (
        <p className={`text-xs ${overLimit ? 'text-orange-600 font-medium' : 'text-jfb-gris-cl'}`}>
          {nbMots.toLocaleString('fr-FR')} mots
          {overLimit && ' — risque de troncature (> 3000 mots)'}
        </p>
      )}

      {/* Effacer */}
      {corpus && (
        <button
          onClick={() => onCorpusChange('')}
          className="self-end text-xs text-jfb-gris-cl hover:text-jfb-rose"
        >
          Effacer
        </button>
      )}
    </section>
  )
}
```

- [ ] **Step 2: Create `src/components/ObjectifInput.jsx`**

```jsx
export default function ObjectifInput({ objectif, onObjectifChange }) {
  return (
    <section className="p-4 flex flex-col gap-2">
      <h2 className="text-sm font-semibold text-jfb-noir uppercase tracking-wide">Objectif</h2>
      <textarea
        value={objectif}
        onChange={e => onObjectifChange(e.target.value)}
        placeholder="Ex. : L'élève sera capable d'identifier les causes de la Révolution française en citant au moins 3 facteurs."
        rows={3}
        className="w-full resize-y bg-jfb-subtil border border-jfb-bordure text-sm text-jfb-noir p-2 placeholder-jfb-gris-cl focus:outline-none focus:border-jfb-rose"
        style={{ borderRadius: '2px' }}
      />
    </section>
  )
}
```

- [ ] **Step 3: Create `src/components/ProfilEleve.jsx`**

```jsx
import { TROUBLES } from '../lib/constants'

export default function ProfilEleve({ profil, onProfilChange }) {
  function update(field, value) {
    onProfilChange({ ...profil, [field]: value })
  }

  function toggleTrouble(id) {
    const current = profil.troubles ?? []
    const next = current.includes(id)
      ? current.filter(t => t !== id)
      : [...current, id]
    update('troubles', next)
  }

  return (
    <section className="p-4 flex flex-col gap-3">
      <h2 className="text-sm font-semibold text-jfb-noir uppercase tracking-wide">Profil élève</h2>

      {/* Besoin actuel — champ principal */}
      <div className="flex flex-col gap-1">
        <label className="text-xs font-medium text-jfb-noir">
          Qu'est-ce que cet élève ne sait pas encore faire ?
          <span className="ml-1 text-jfb-rose">*</span>
        </label>
        <textarea
          value={profil.besoinActuel ?? ''}
          onChange={e => update('besoinActuel', e.target.value)}
          placeholder="Ex. : Il ne parvient pas à distinguer cause et conséquence dans un texte. / Elle abandonne dès que la consigne dépasse 2 lignes."
          rows={2}
          className="w-full resize-y bg-jfb-subtil border border-jfb-bordure text-sm text-jfb-noir p-2 placeholder-jfb-gris-cl focus:outline-none focus:border-jfb-rose"
          style={{ borderRadius: '2px' }}
        />
        <p className="text-xs text-jfb-gris-cl">
          Ce champ est injecté en priorité dans le prompt — il définit l'ajustement principal de l'activité.
        </p>
      </div>

      {/* Caractéristiques complémentaires */}
      <div className="flex flex-col gap-1.5">
        <label className="text-xs font-medium text-jfb-gris">Caractéristiques complémentaires (optionnel)</label>
        <div className="flex flex-col gap-1">
          {TROUBLES.map(t => (
            <label key={t.id} className="flex items-center gap-2 cursor-pointer text-sm text-jfb-gris select-none">
              <input
                type="checkbox"
                checked={(profil.troubles ?? []).includes(t.id)}
                onChange={() => toggleTrouble(t.id)}
                className="accent-jfb-rose"
              />
              {t.label}
            </label>
          ))}
        </div>
      </div>

      {/* Texte libre */}
      <div className="flex flex-col gap-1">
        <label className="text-xs font-medium text-jfb-gris">Ce que vous seul savez</label>
        <textarea
          value={profil.texteLibre ?? ''}
          onChange={e => update('texteLibre', e.target.value)}
          placeholder="Contexte familial, progrès récents, ce qui l'a bloqué la semaine dernière…"
          rows={2}
          className="w-full resize-y bg-jfb-subtil border border-jfb-bordure text-sm text-jfb-noir p-2 placeholder-jfb-gris-cl focus:outline-none focus:border-jfb-rose"
          style={{ borderRadius: '2px' }}
        />
        <p className="text-xs text-jfb-gris-cl">
          Imprimé en bas du .docx sous "Note personnelle (confidentielle)".
        </p>
      </div>
    </section>
  )
}
```

- [ ] **Step 4: Commit**

```bash
git add src/components/CorpusInput.jsx src/components/ObjectifInput.jsx src/components/ProfilEleve.jsx
git commit -m "feat: left panel — CorpusInput, ObjectifInput, ProfilEleve"
```

---

## Task 6 — Right panel: PanelActivites

**Files:**
- Create: `src/components/PanelActivites.jsx`

- [ ] **Step 1: Create `src/components/PanelActivites.jsx`**

```jsx
import { useState } from 'react'
import { TYPES_ACTIVITE, FONCTIONS } from '../lib/constants'

function FonctionBadge({ fonctionId }) {
  const f = FONCTIONS.find(f => f.id === fonctionId)
  if (!f) return null
  return (
    <span className={`inline-block text-xs px-1.5 py-0.5 font-medium ${f.color}`} style={{ borderRadius: '2px' }}>
      {f.label}
    </span>
  )
}

function RissTooltip({ type }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="relative inline-block">
      <button
        onClick={e => { e.stopPropagation(); setOpen(!open) }}
        className="text-xs text-jfb-gris-cl underline underline-offset-2 hover:text-jfb-rose"
      >
        RISS
      </button>
      {open && (
        <div
          className="absolute bottom-full left-0 z-10 mb-1 w-64 bg-white border border-jfb-bordure shadow-lg p-3 text-xs text-jfb-gris"
          style={{ borderRadius: '2px' }}
        >
          <p className="font-semibold text-jfb-noir mb-1">{type.rissLabel}</p>
          <p>{type.rissNote}</p>
          <button
            onClick={e => { e.stopPropagation(); setOpen(false) }}
            className="mt-2 text-jfb-gris-cl hover:text-jfb-rose"
          >
            Fermer
          </button>
        </div>
      )}
    </div>
  )
}

export default function PanelActivites({ resultats, onSelect }) {
  return (
    <div className="flex flex-col gap-4">
      <div>
        <h2 className="text-base font-semibold text-jfb-noir mb-1">Choisissez un type d'activité</h2>
        <p className="text-sm text-jfb-gris">Sélectionnez selon la fonction pédagogique visée, pas seulement le format.</p>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {TYPES_ACTIVITE.map(type => {
          const hasCached = !!resultats[type.id]
          return (
            <button
              key={type.id}
              onClick={() => onSelect(type)}
              className="relative flex flex-col gap-2 p-4 bg-white border border-jfb-bordure text-left hover:border-jfb-rose hover:shadow-sm transition-all group"
              style={{ borderRadius: '2px', borderLeftWidth: hasCached ? '3px' : '1px', borderLeftColor: hasCached ? '#FF3399' : '#e8e8e8' }}
            >
              {/* Icône */}
              <span className="text-2xl text-jfb-gris font-mono">{type.icone}</span>

              {/* Nom */}
              <span className="font-semibold text-sm text-jfb-noir group-hover:text-jfb-rose transition-colors">
                {type.label}
              </span>

              {/* Description */}
              <span className="text-xs text-jfb-gris leading-relaxed">{type.description}</span>

              {/* Badges fonction */}
              <div className="flex flex-wrap gap-1 mt-auto">
                {type.fonctions.map(f => <FonctionBadge key={f} fonctionId={f} />)}
              </div>

              {/* RISS + cached indicator */}
              <div className="flex items-center justify-between mt-1">
                <RissTooltip type={type} />
                {hasCached && (
                  <span className="text-xs text-jfb-gris-cl italic">déjà générée</span>
                )}
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add src/components/PanelActivites.jsx
git commit -m "feat: PanelActivites — 8 activity cards with RISS tooltips"
```

---

## Task 7 — Right panel: ParametresGen

**Files:**
- Create: `src/components/ParametresGen.jsx`

- [ ] **Step 1: Create `src/components/ParametresGen.jsx`**

```jsx
import { TYPES_ACTIVITE, FONCTIONS, DIFFICULTES, LONGUEURS } from '../lib/constants'

function RadioGroup({ label, options, value, onChange }) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-xs font-semibold text-jfb-noir uppercase tracking-wide">{label}</span>
      <div className="flex gap-2 flex-wrap">
        {options.map(opt => (
          <button
            key={opt.id}
            onClick={() => onChange(opt.id)}
            className={`px-3 py-1.5 text-sm border transition-colors ${
              value === opt.id
                ? 'bg-jfb-noir text-white border-jfb-noir'
                : 'bg-white text-jfb-gris border-jfb-bordure hover:border-jfb-rose hover:text-jfb-rose'
            }`}
            style={{ borderRadius: '2px' }}
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  )
}

export default function ParametresGen({
  typeActif, parametres, onChangeParametres, profil, canGenerate, onGenerer, onRetour
}) {
  const type = TYPES_ACTIVITE.find(t => t.id === typeActif)

  function update(field, value) {
    onChangeParametres({ ...parametres, [field]: value })
  }

  return (
    <div className="flex flex-col gap-6 max-w-2xl">
      {/* Titre + retour */}
      <div className="flex items-center gap-3">
        <button
          onClick={onRetour}
          className="text-sm text-jfb-gris hover:text-jfb-rose"
        >
          ← Changer de type
        </button>
        {type && (
          <span className="text-base font-semibold text-jfb-noir">
            {type.icone} {type.label}
          </span>
        )}
      </div>

      {/* Rappel profil */}
      {(profil.besoinActuel || profil.troubles?.length > 0) && (
        <div
          className="bg-jfb-beige border border-jfb-bordure p-3 text-sm"
          style={{ borderLeft: '3px solid #FF3399', borderRadius: '2px' }}
        >
          {profil.besoinActuel && (
            <p className="text-jfb-noir mb-1">
              <span className="font-semibold">Besoin :</span> {profil.besoinActuel}
            </p>
          )}
          {profil.troubles?.length > 0 && (
            <p className="text-jfb-gris text-xs">
              {profil.troubles.join(', ')}
            </p>
          )}
        </div>
      )}

      {/* Paramètres */}
      <RadioGroup
        label="Fonction pédagogique"
        options={FONCTIONS}
        value={parametres.fonction}
        onChange={v => update('fonction', v)}
      />

      <RadioGroup
        label="Difficulté"
        options={DIFFICULTES}
        value={parametres.difficulte}
        onChange={v => update('difficulte', v)}
      />

      <RadioGroup
        label="Longueur"
        options={LONGUEURS}
        value={parametres.longueur}
        onChange={v => update('longueur', v)}
      />

      {/* Pictogrammes */}
      <div className="flex flex-col gap-1.5">
        <span className="text-xs font-semibold text-jfb-noir uppercase tracking-wide">Pictogrammes ARASAAC</span>
        <label className="flex items-center gap-2 cursor-pointer text-sm text-jfb-gris select-none">
          <input
            type="checkbox"
            checked={parametres.pictogrammes}
            onChange={e => update('pictogrammes', e.target.checked)}
            className="accent-jfb-rose"
          />
          Demander à l'IA d'inclure des suggestions de pictogrammes
        </label>
        <p className="text-xs text-jfb-gris-cl">v1 : mention textuelle dans le prompt — pas d'insertion d'images.</p>
      </div>

      {/* CTA */}
      <div className="flex gap-3 pt-2">
        <button
          onClick={onGenerer}
          disabled={!canGenerate}
          className={`px-6 py-2.5 font-semibold text-sm transition-colors ${
            canGenerate
              ? 'bg-jfb-rose text-white hover:bg-jfb-rose-dk'
              : 'bg-jfb-bordure text-jfb-gris-cl cursor-not-allowed'
          }`}
          style={{ borderRadius: '2px' }}
        >
          Générer
        </button>
        {!canGenerate && (
          <p className="text-xs text-jfb-gris-cl self-center">
            Renseignez le corpus (ou l'objectif) et le besoin élève.
          </p>
        )}
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add src/components/ParametresGen.jsx
git commit -m "feat: ParametresGen — 4 parameter controls + generate CTA"
```

---

## Task 8 — Right panel: GenerateurIA + EditeurInline + ExportBar

**Files:**
- Create: `src/components/GenerateurIA.jsx`
- Create: `src/components/EditeurInline.jsx`
- Create: `src/components/ExportBar.jsx`
- Create: `src/lib/exportDocx.js`

- [ ] **Step 1: Create `src/components/GenerateurIA.jsx`**

```jsx
export default function GenerateurIA({ erreur, onAnnuler, onReessayer }) {
  if (erreur) {
    return (
      <div className="flex flex-col items-center gap-4 py-16 text-center max-w-sm mx-auto">
        <span className="text-4xl text-jfb-gris-cl">⚠</span>
        <p className="text-sm text-jfb-gris">{erreur}</p>
        <div className="flex gap-3">
          <button
            onClick={onReessayer}
            className="px-4 py-2 bg-jfb-noir text-white text-sm font-semibold hover:bg-jfb-noir-doux"
            style={{ borderRadius: '2px' }}
          >
            Réessayer
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col items-center gap-6 py-16 text-center">
      {/* Spinner CSS */}
      <div
        className="w-10 h-10 border-4 border-jfb-bordure border-t-jfb-rose animate-spin"
        style={{ borderRadius: '50%' }}
      />
      <p className="text-sm text-jfb-gris">Génération en cours…</p>
      <button
        onClick={onAnnuler}
        className="text-sm text-jfb-gris-cl hover:text-jfb-rose underline underline-offset-2"
      >
        Annuler
      </button>
    </div>
  )
}
```

- [ ] **Step 2: Create `src/lib/exportDocx.js`**

This is a simplified version tailored for ActiActif (no QR code, no ARASAAC images, no DiffActif constants).

```js
import { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType } from 'docx'
import { saveAs } from 'file-saver'
import { TYPES_ACTIVITE, FONCTIONS } from './constants'

const BRAND_ROSE = 'FF3399'
const GRAY_TEXT  = '5a5a5a'

/**
 * Exports a generated activity to a .docx file.
 *
 * @param {object} params
 * @param {string} params.typeActif      — activity type id
 * @param {object} params.profil         — { besoinActuel, troubles, texteLibre }
 * @param {object} params.parametres     — { fonction, difficulte, longueur, pictogrammes }
 * @param {string} params.resultat       — AI-generated text
 * @param {string} params.notePersonnelle — teacher's private note
 * @param {string} params.objectif       — learning objective
 */
export async function exportActiviteDocx({
  typeActif, profil, parametres, resultat, notePersonnelle, objectif,
}) {
  const type    = TYPES_ACTIVITE.find(t => t.id === typeActif)
  const fct     = FONCTIONS.find(f => f.id === parametres.fonction)
  const date    = new Date().toLocaleDateString('fr-BE', { day: 'numeric', month: 'long', year: 'numeric' })
  const typeLabel = type?.label ?? typeActif
  const fctLabel  = fct?.label ?? parametres.fonction

  const doc = new Document({
    styles: {
      default: {
        document: {
          run: { font: 'Calibri', size: 24 },
          paragraph: { spacing: { line: 360 } },
        },
      },
    },
    sections: [{
      children: [
        // Title
        new Paragraph({
          text: `${typeLabel} — ${fctLabel}`,
          heading: HeadingLevel.HEADING_1,
          run: { color: BRAND_ROSE, bold: true },
        }),

        // Date
        new Paragraph({
          children: [new TextRun({ text: date, color: GRAY_TEXT, size: 20 })],
        }),

        // Separator
        new Paragraph({ text: '' }),

        // Objectif
        ...(objectif ? [
          new Paragraph({
            children: [
              new TextRun({ text: 'Objectif : ', bold: true, size: 22 }),
              new TextRun({ text: objectif, size: 22 }),
            ],
          }),
          new Paragraph({ text: '' }),
        ] : []),

        // Profil élève
        ...(profil.besoinActuel ? [
          new Paragraph({
            children: [
              new TextRun({ text: 'Besoin élève : ', bold: true, size: 20, color: GRAY_TEXT }),
              new TextRun({ text: profil.besoinActuel, size: 20, color: GRAY_TEXT }),
            ],
          }),
        ] : []),
        ...(profil.troubles?.length ? [
          new Paragraph({
            children: [new TextRun({ text: profil.troubles.join(', '), size: 20, color: GRAY_TEXT })],
          }),
        ] : []),

        new Paragraph({ text: '' }),

        // Activity content — split by lines for Word paragraph breaks
        ...resultat.split('\n').map(line =>
          new Paragraph({
            children: [new TextRun({ text: line || ' ', size: 24 })],
          })
        ),

        // Note personnelle confidentielle
        ...(notePersonnelle ? [
          new Paragraph({ text: '' }),
          new Paragraph({
            children: [
              new TextRun({
                text: 'Note personnelle (confidentielle)',
                bold: true, size: 20, color: GRAY_TEXT,
              }),
            ],
          }),
          ...notePersonnelle.split('\n').map(line =>
            new Paragraph({
              children: [new TextRun({ text: line || ' ', size: 20, color: GRAY_TEXT })],
            })
          ),
        ] : []),

        // Footer PLAI
        new Paragraph({ text: '' }),
        new Paragraph({
          alignment: AlignmentType.CENTER,
          children: [
            new TextRun({
              text: `Généré par ActiActif — PLAI (Pôle Liégeois d'Accompagnement vers une École Inclusive)`,
              size: 18, color: 'aaaaaa',
            }),
          ],
        }),
      ],
    }],
  })

  const blob = await Packer.toBlob(doc)
  const filename = `actiactif-${typeActif}-${parametres.fonction}-${date.replace(/ /g, '-')}.docx`
  saveAs(blob, filename)
}
```

- [ ] **Step 3: Create `src/components/ExportBar.jsx`**

```jsx
import { useState } from 'react'
import { exportActiviteDocx } from '../lib/exportDocx'

export default function ExportBar({ typeActif, profil, parametres, resultat, notePersonnelle, objectif }) {
  const [exporté, setExporté] = useState(false)
  const [erreur,  setErreur]  = useState(null)

  async function handleExport() {
    try {
      await exportActiviteDocx({ typeActif, profil, parametres, resultat, notePersonnelle, objectif })
      setExporté(true)
    } catch (e) {
      setErreur('Export échoué — ' + e.message)
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <button
        onClick={handleExport}
        className="px-5 py-2.5 bg-jfb-noir text-white text-sm font-semibold hover:bg-jfb-noir-doux transition-colors"
        style={{ borderRadius: '2px' }}
      >
        Exporter .docx
      </button>

      {erreur && <p className="text-xs text-red-600">{erreur}</p>}

      {exporté && (
        <div
          className="bg-jfb-beige border border-jfb-bordure p-3 text-sm text-jfb-gris"
          style={{ borderRadius: '2px' }}
        >
          <p className="mb-2">
            Pour ne pas perdre vos activités, sauvegardez ce fichier dans le cloud.
          </p>
          <div className="flex gap-3">
            <a
              href="https://drive.google.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-jfb-noir underline underline-offset-2 hover:text-jfb-rose"
            >
              Google Drive
            </a>
            <a
              href="https://onedrive.live.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-jfb-noir underline underline-offset-2 hover:text-jfb-rose"
            >
              OneDrive
            </a>
          </div>
        </div>
      )}
    </div>
  )
}
```

- [ ] **Step 4: Create `src/components/EditeurInline.jsx`**

```jsx
import { TYPES_ACTIVITE } from '../lib/constants'
import ExportBar from './ExportBar'

export default function EditeurInline({
  typeActif, profil, parametres, resultat, onChangeResultat,
  notePersonnelle, onChangeNote, corpus, objectif,
  onRegenerer, onRetour,
}) {
  const type = TYPES_ACTIVITE.find(t => t.id === typeActif)

  return (
    <div className="flex flex-col gap-5 max-w-2xl">
      {/* En-tête */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-semibold text-jfb-noir">
            {type?.icone} {type?.label}
          </h2>
          {profil.besoinActuel && (
            <p className="text-xs text-jfb-gris mt-0.5">{profil.besoinActuel}</p>
          )}
        </div>
        <button
          onClick={onRetour}
          className="text-sm text-jfb-gris hover:text-jfb-rose"
        >
          ← Changer de type
        </button>
      </div>

      {/* Éditeur principal */}
      <textarea
        value={resultat}
        onChange={e => onChangeResultat(e.target.value)}
        className="w-full min-h-96 resize-y bg-white border border-jfb-bordure text-sm text-jfb-noir p-4 focus:outline-none focus:border-jfb-rose font-mono leading-relaxed"
        style={{ borderRadius: '2px' }}
      />

      {/* Note personnelle */}
      <div className="flex flex-col gap-1">
        <label className="text-xs font-semibold text-jfb-gris uppercase tracking-wide">
          Ce que vous seul savez — note personnelle
        </label>
        <textarea
          value={notePersonnelle}
          onChange={e => onChangeNote(e.target.value)}
          placeholder="Contexte que vous ne voulez pas oublier. Imprimé en bas du .docx sous 'Note personnelle (confidentielle)'."
          rows={3}
          className="w-full resize-y bg-jfb-subtil border border-jfb-bordure text-sm text-jfb-gris p-2 placeholder-jfb-gris-cl focus:outline-none focus:border-jfb-rose"
          style={{ borderRadius: '2px' }}
        />
      </div>

      {/* Actions */}
      <div className="flex gap-3">
        <button
          onClick={onRegenerer}
          className="px-4 py-2 bg-jfb-beige text-jfb-gris border border-jfb-bordure text-sm hover:bg-jfb-beige-dk"
          style={{ borderRadius: '2px' }}
        >
          Régénérer
        </button>
      </div>

      {/* Export */}
      <ExportBar
        typeActif={typeActif}
        profil={profil}
        parametres={parametres}
        resultat={resultat}
        notePersonnelle={notePersonnelle}
        objectif={objectif}
      />
    </div>
  )
}
```

- [ ] **Step 5: Commit**

```bash
git add src/components/GenerateurIA.jsx src/components/EditeurInline.jsx src/components/ExportBar.jsx src/lib/exportDocx.js
git commit -m "feat: GenerateurIA, EditeurInline, ExportBar + exportDocx lib"
```

---

## Task 9 — API: generate_activity

**Files:**
- Create: `api/generate.js`

This is the only serverless function needed for ActiActif. It handles one action: `generate_activity`.

- [ ] **Step 1: Create `api/generate.js`**

```js
/**
 * Vercel Serverless Function — Génération d'activités différenciées
 * Route : POST /api/generate
 * Body  : { action: 'generate_activity', context: { type, corpus, objectif,
 *           profil_besoin_actuel, profil_troubles, profil_libre,
 *           fonction, difficulte, longueur, pictogrammes } }
 * Return: { text: string }
 *
 * Anti-claudisation : pas de "Voici", pas de preamble, pas de transition LLM.
 * Split 80/20 : l'IA propose, l'enseignant personnalise toujours.
 */

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Méthode non autorisée' })
  }

  const apiKey = process.env.ANTHROPIC_API_KEY
  if (!apiKey) {
    return res.status(500).json({ error: 'Clé API manquante (ANTHROPIC_API_KEY)' })
  }

  const { action, context } = req.body ?? {}
  if (action !== 'generate_activity' || !context) {
    return res.status(400).json({ error: 'action generate_activity et context requis' })
  }

  const systemPrompt = buildSystemPrompt(context)
  const userMessage  = buildUserMessage(context)
  const maxTokens    = context.longueur === 'long' ? 2000 : context.longueur === 'court' ? 600 : 1200

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-haiku-4-5-20251001',
        max_tokens: maxTokens,
        system: systemPrompt,
        messages: [{ role: 'user', content: userMessage }],
      }),
    })

    if (!response.ok) {
      const err = await response.json()
      if (response.status === 529 || err.error?.type === 'overloaded_error') {
        return res.status(503).json({ error: 'API surchargée — réessayez dans quelques secondes.' })
      }
      return res.status(500).json({ error: err.error?.message ?? 'Erreur API Anthropic' })
    }

    const data = await response.json()
    const text = data.content?.[0]?.text ?? ''
    return res.status(200).json({ text })

  } catch (err) {
    return res.status(500).json({ error: err.message })
  }
}

// ── System prompt ─────────────────────────────────────────────────────────────

function buildSystemPrompt(ctx) {
  return `Tu es un conseiller pédagogique FWB expert en différenciation et en conception d'activités scolaires.
Tu génères des activités directement utilisables en classe, sans preamble, sans "Voici", sans transition LLM.
Tu commences immédiatement par l'activité elle-même.
Tu t'appuies sur le corpus, l'objectif et le besoin actuel de l'élève fournis pour créer une activité ancrée dans le contexte réel de cet enseignant.
Tu n'inventes pas de contenu absent du corpus.
${buildModificateursProfil(ctx)}`
}

// ── Modificateurs selon profil élève ─────────────────────────────────────────

function buildModificateursProfil(ctx) {
  const troubles = ctx.profil_troubles ?? []
  const mods = []

  if (troubles.includes('dyslexie')) {
    mods.push('Consignes ≤ 10 mots. Phrases courtes. Pas de justification obligatoire.')
  }
  if (troubles.includes('tdah')) {
    mods.push('Segmenter en micro-tâches. Minutage indicatif par tâche. 1 consigne par ligne.')
  }
  if (troubles.includes('allophone')) {
    mods.push('Vocabulaire simplifié. Définir les termes clés entre parenthèses.')
  }
  if (troubles.includes('dyscalculie') && ctx.type === 'qcm') {
    mods.push('Éviter les calculs dans les distracteurs si non pertinent pour l\'objectif.')
  }
  if (ctx.pictogrammes) {
    mods.push('Inclure entre crochets des suggestions de pictogrammes ARASAAC après les consignes clés. Ex. : [picto: manger]')
  }

  return mods.length ? `\nContraintes profil élève :\n${mods.map(m => `- ${m}`).join('\n')}` : ''
}

// ── User message ──────────────────────────────────────────────────────────────

function buildUserMessage(ctx) {
  const fonctionLabel = {
    decouverte:   'Découverte (première rencontre avec la notion, guidage fort)',
    entrainement: 'Entraînement (pratique guidée, consolidation)',
    remediation:  'Remédiation (retour sur obstacle identifié, décomposition)',
    evaluation:   'Évaluation (vérification des acquis, peu de guidage)',
  }[ctx.fonction] ?? ctx.fonction

  const difficulteLabel = {
    allege:   'Allégé (contenu simplifié, items peu nombreux, formulations directes)',
    standard: 'Standard (niveau attendu pour la classe)',
    enrichi:  'Enrichi (nuance, complexité, transfert)',
  }[ctx.difficulte] ?? ctx.difficulte

  const longueurLabel = {
    court: ctx.type === 'qcm' ? '4–5 questions' : '2–3 items ou paragraphe court',
    moyen: ctx.type === 'qcm' ? '8–10 questions' : '5–6 items ou développement moyen',
    long:  ctx.type === 'qcm' ? '15+ questions' : '8–10 items ou développement long',
  }[ctx.longueur] ?? ctx.longueur

  const typeInstructions = buildTypeInstructions(ctx.type, fonctionLabel)

  return `<corpus>
${ctx.corpus || '(aucun corpus fourni — génère à partir de l\'objectif uniquement)'}
</corpus>

<objectif>
${ctx.objectif || '(non précisé)'}
</objectif>

<profil_besoin_actuel>
${ctx.profil_besoin_actuel || '(non précisé)'}
</profil_besoin_actuel>

${ctx.profil_libre ? `<contexte_enseignant>\n${ctx.profil_libre}\n</contexte_enseignant>\n` : ''}
<parametres>
- Type d'activité : ${ctx.type}
- Fonction : ${fonctionLabel}
- Difficulté : ${difficulteLabel}
- Longueur : ${longueurLabel}
</parametres>

${typeInstructions}`
}

// ── Instructions spécifiques par type ────────────────────────────────────────

function buildTypeInstructions(type, fonctionLabel) {
  const base = `Génère directement l'activité, sans introduction. Respecte la fonction "${fonctionLabel}".`

  const instructions = {
    qcm: `${base}
Format attendu :
**[Titre ou consigne en une ligne]**

1. [Question]
   A. [Réponse]
   B. [Réponse]
   C. [Réponse]
   D. [Réponse]
   *(Réponse correcte : [lettre])*

Répète pour chaque question. Les distracteurs doivent être plausibles, ancrés dans le corpus.`,

    vrai_faux: `${base}
Format attendu :
**[Titre ou consigne en une ligne]**

1. [Affirmation] — Vrai / Faux
   *(Réponse : [Vrai ou Faux] — [justification courte facultative selon la fonction])*

Répète pour chaque item. Les affirmations fausses doivent être ancrées dans une erreur fréquente liée au besoin élève.`,

    texte_trous: `${base}
Format attendu :
**[Consigne en une ligne]**

[Texte avec les mots à compléter remplacés par ____]

**Mots à placer :** [liste des mots en désordre]

Les trous ciblent les concepts directement liés à l'objectif. Ne pas créer de trous sur des mots outils.`,

    questions_ouvertes: `${base}
Format attendu :
**[Consigne générale si nécessaire]**

1. [Question]
   *Piste de réponse attendue (pour l'enseignant) : [brève indication]*

Répète pour chaque question. Adapter le niveau de guidage à la fonction (découverte = question décomposée, évaluation = question plus ouverte).`,

    mise_en_ordre: `${base}
Format attendu :
**[Consigne en une ligne]**

Éléments à remettre dans l'ordre (présentés en désordre) :
- [élément]
- [élément]
- ...

*Ordre correct : [numéros ou lettres]*

Les éléments doivent former une progression logique ancrée dans le corpus (chronologie, causalité, étapes d'un procédé…).`,

    appariement: `${base}
Format attendu :
**[Consigne en une ligne]**

Colonne A (à associer) | Colonne B (définitions / exemples)
[terme 1]              | [définition ou exemple]
[terme 2]              | [définition ou exemple]
...

*Corrigé : [liste des paires correctes]*

Les termes de la colonne A doivent être directement issus du corpus ou de l'objectif.`,

    resume_guide: `${base}
Format attendu :
**[Consigne en une ligne]**

Complète ce résumé en t'appuyant sur le texte :

[Texte partiel avec des espaces à compléter indiqués par des crochets vides ou des questions guidantes]

*[Pour l'enseignant — points attendus : liste]*

Le cadre fourni doit réduire la charge cognitive : phrases amorces, structure visible, nombre de mots suggéré si pertinent.`,

    production_guidee: `${base}
Format attendu :
**[Consigne en une ligne]**

**Structure à suivre :**
1. [Étape ou paragraphe avec consigne précise]
2. [Étape suivante]
...

**Ressources autorisées :** [liste si pertinent selon le corpus]

*[Pour l'enseignant — critères de réussite : liste]*

La structure doit scaffolder sans remplacer la production. L'élève écrit, le cadre guide.`,
  }

  return instructions[type] ?? base
}
```

- [ ] **Step 2: Commit**

```bash
git add api/generate.js
git commit -m "feat: api/generate.js — generate_activity action for 8 activity types"
```

---

## Task 10 — Build verification + local test

**Goal:** Verify the full app builds without errors and that the UI renders correctly with `vercel dev`.

- [ ] **Step 1: Full build**

```bash
npm run build
```

Expected: no TypeScript/JSX errors, `dist/` created.

- [ ] **Step 2: Dev server smoke test**

```bash
npm run dev
```

Open `http://localhost:5180` — expected:
- Header "ActiActif" visible
- Left panel shows Corpus / Objectif / Profil élève sections
- Right panel shows 8 activity cards in a grid
- Clicking a card opens ParametresGen with the 4 controls

- [ ] **Step 3: Test IA route with vercel dev**

```bash
vercel dev
```

Add `ANTHROPIC_API_KEY=sk-ant-...` to a local `.env` file (not committed).

Test the full flow:
1. Paste text in Corpus
2. Enter objectif and besoin actuel
3. Click "QCM" → set parameters → click "Générer"
4. Expected: spinner appears, then result in the editor
5. Click "Exporter .docx" → file downloads

- [ ] **Step 4: Test session persistence**

1. Generate an activity
2. Refresh the page
3. Expected: "Reprendre votre dernière session ?" banner appears
4. Click Reprendre → corpus, profil, and activity result restored

- [ ] **Step 5: Test localStorage unavailable**

In browser DevTools → Application → Storage → Local Storage → right-click → Clear.
Then: generate an activity — app should work normally without error.

- [ ] **Step 6: Commit clean build state**

```bash
git add .
git commit -m "chore: verify build + vercel dev integration"
```

---

## Task 11 — Deploy to Vercel

- [ ] **Step 1: Push to GitHub**

```bash
git remote add origin https://github.com/jfb4plai/ActiActif.git
git push -u origin main
```

If repo doesn't exist yet: create it on GitHub first at `https://github.com/new` (account: jfb4plai, name: ActiActif, private or public).

- [ ] **Step 2: Connect to Vercel**

Go to `https://vercel.com/new`, import `jfb4plai/ActiActif`.

Settings:
- Framework preset: Vite
- Build command: `npm run build`
- Output directory: `dist`
- Root directory: `/` (not `/src`)

- [ ] **Step 3: Add environment variable**

In Vercel project settings → Environment Variables:
```
ANTHROPIC_API_KEY = sk-ant-...
```

- [ ] **Step 4: Set custom domain**

In Vercel project → Domains → Add `actiactif.jfb4plai.com`.

DNS: add CNAME `actiactif` → `cname.vercel-dns.com` in your DNS registrar.

- [ ] **Step 5: Verify production deploy**

Open `https://actiactif.jfb4plai.com`:
- Page loads
- Generate an activity (full flow)
- Export .docx

- [ ] **Step 6: Final commit**

```bash
git commit --allow-empty -m "chore: production deploy — actiactif.jfb4plai.com"
```

---

## Self-review — spec coverage

| Spec requirement | Task |
|-----------------|------|
| Two-panel workspace desktop + stacked mobile | Task 4 (App.jsx layout) |
| CorpusInput — file upload (PDF/DOCX/image) + paste tabs | Task 5 |
| CorpusInput — word count + 3000-word warning | Task 5 |
| ObjectifInput | Task 5 |
| ProfilEleve — besoin actuel (required) | Task 5 |
| ProfilEleve — checkboxes DYS/TDAH/allophone | Task 5 |
| ProfilEleve — texte libre (injected in prompt + docx) | Tasks 5, 8, 9 |
| PanelActivites — 8 cards with function badges | Task 6 |
| PanelActivites — RISS tooltip per card | Task 6 |
| PanelActivites — "déjà générée" indicator | Task 6 |
| ParametresGen — 4 controls (fonction, difficulte, longueur, picto) | Task 7 |
| ParametresGen — profil recall (read-only) | Task 7 |
| ParametresGen — fonction pre-selected from card | Task 4 (App.jsx handleSelectType) |
| ParametresGen — generate disabled if corpus+besoin empty | Task 4 + Task 7 |
| GenerateurIA — spinner + cancel + error + retry | Task 8 |
| EditeurInline — editable textarea | Task 8 |
| EditeurInline — note personnelle zone | Task 8 |
| EditeurInline — régénérer button | Task 8 |
| ExportBar — .docx export | Task 8 |
| ExportBar — cloud suggestion after export | Task 8 |
| localStorage save on each generation | Task 4 (persistSession) |
| BandeauSession — restore on load | Task 4 + Task 3 |
| localStorage unavailable: silent, app works | Task 3 (storage.js) |
| api/generate.js — 8 type-specific prompts | Task 9 |
| api/generate.js — modificateurs dyslexie/TDAH/allophone | Task 9 |
| api/generate.js — anti-claudisation | Task 9 |
| api/generate.js — pictogrammes ARASAAC mention | Task 9 |
| PLAI palette (jfb-*) | Tasks 1, 4–8 |
| extractFile.js reused from DiffActif | Task 2 |
| api/extract.js reused from DiffActif | Task 2 |
| No Supabase | All tasks |
| Deploy actiactif.jfb4plai.com | Task 11 |
