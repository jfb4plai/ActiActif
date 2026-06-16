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
    mods.push('Ajoute en fin d\'activité une section "CONSIGNE ACCESSIBLE:" : ≤ 8 mots, 1 seule action, aucun mot-lien (ensuite/puis/après/d\'abord), vocabulaire courant.')
  }
  if (troubles.includes('tdah')) {
    mods.push('Segmenter en micro-tâches. Minutage indicatif par tâche. 1 consigne par ligne.')
    mods.push('Ajoute en fin d\'activité une section "CONSIGNE ACCESSIBLE:" : ≤ 8 mots, 1 seule action, aucun mot-lien, vocabulaire courant.')
  }
  if (troubles.includes('allophone')) {
    mods.push('Vocabulaire simplifié. Définir les termes clés entre parenthèses.')
  }
  if (troubles.includes('dyscalculie') && ctx.type === 'qcm') {
    mods.push("Éviter les calculs dans les distracteurs si non pertinent pour l'objectif.")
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

  const etayageLabel = {
    fort:   'Fort — amorces fournies, structure complète visible, exemples donnés, phrases à compléter plutôt qu\'à produire de zéro',
    modere: 'Modéré — quelques repères et amorces, structure partielle, l\'élève doit encore construire une partie',
    minime: 'Minime — consigne seule, l\'élève travaille en autonomie, aucune structure fournie',
  }[ctx.etayage ?? 'modere']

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

${ctx.profil_libre ? `<contexte_enseignant>\n${ctx.profil_libre}\n</contexte_enseignant>\n` : ''}${ctx.retour_terrain ? `<retour_terrain_precedent>\nL'enseignant a utilisé ce type d'activité et note : ${ctx.retour_terrain}\nTiens-en compte pour améliorer cette nouvelle génération.\n</retour_terrain_precedent>\n` : ''}<parametres>
- Type d'activité : ${ctx.type}
- Fonction : ${fonctionLabel}
- Difficulté du contenu : ${difficulteLabel}
- Étayage : ${etayageLabel}
- Longueur : ${longueurLabel}
</parametres>

${typeInstructions}`
}

// ── Instructions spécifiques par type ────────────────────────────────────────

function buildTypeInstructions(type, fonctionLabel) {
  const base = `Génère directement l'activité, sans introduction. Respecte la fonction "${fonctionLabel}". N'utilise aucun symbole Markdown (pas de **, *, #, |, ---, ni aucun autre balisage). Texte brut uniquement.`

  const instructions = {
    qcm: `${base}
Format OBLIGATOIRE — respecté à la lettre, sera parsé pour séparer la version élève du corrigé :

TITRE: [titre en majuscules]

QUESTION: [texte de la question]
A. [option]
B. [option]
C. [option]
D. [option]
BONNE_REPONSE: [lettre seule, ex. B]

(répéter un bloc QUESTION/options/BONNE_REPONSE par question, ligne vide entre chaque bloc)

Règles : distracteurs plausibles ancrés dans le corpus. Aucun autre texte en dehors des blocs.`,

    vrai_faux: `${base}
Format OBLIGATOIRE — respecté à la lettre, sera parsé pour séparer la version élève du corrigé :

TITRE: [titre en majuscules]

AFFIRMATION: [texte de l'affirmation]
REPONSE: [Vrai ou Faux]
JUSTIFICATION: [explication courte — pourquoi c'est vrai ou faux, ancrée dans le corpus]

(répéter un bloc AFFIRMATION/REPONSE/JUSTIFICATION par item, ligne vide entre chaque bloc)

Règles : les affirmations fausses ciblent une erreur fréquente liée au besoin élève. Aucun autre texte.`,

    texte_trous: `${base}
Format attendu :

[CONSIGNE EN MAJUSCULES — une ligne]

[Texte avec les mots à compléter remplacés par ____]

Mots à placer : [liste des mots en désordre, séparés par des virgules]

Les trous ciblent les concepts directement liés à l'objectif. Ne pas créer de trous sur des mots outils.`,

    questions_ouvertes: `${base}
Format attendu :

[CONSIGNE GÉNÉRALE EN MAJUSCULES si nécessaire]

1. [Question]
   Piste de réponse (pour l'enseignant) : [brève indication]

Répète pour chaque question. Adapter le niveau de guidage à la fonction (découverte = question décomposée, évaluation = question plus ouverte).`,

    mise_en_ordre: `${base}
Format attendu :

[CONSIGNE EN MAJUSCULES — une ligne]

Éléments à remettre dans l'ordre (présentés en désordre) :
- [élément]
- [élément]
- ...

Ordre correct : [numéros ou lettres séparés par des virgules]

Les éléments doivent former une progression logique ancrée dans le corpus (chronologie, causalité, étapes d'un procédé).`,

    appariement: `${base}
Format OBLIGATOIRE — respecté à la lettre, sera parsé automatiquement pour générer un tableau Word :

CONSIGNE: [consigne en une ligne]

TERME: [terme 1]
DEFINITION: [définition ou exemple 1]

TERME: [terme 2]
DEFINITION: [définition ou exemple 2]

(continuer ainsi — un bloc TERME/DEFINITION par paire, ligne vide entre chaque paire)

CORRIGE: [liste des associations correctes, ex. : terme1 → définition2, terme2 → définition1, ...]

Règles strictes : commencer par "CONSIGNE:", une ligne vide avant chaque bloc TERME/DEFINITION, terminer par "CORRIGE:". Aucun autre texte. Les termes doivent être issus du corpus ou de l'objectif.`,

    resume_guide: `${base}
Format attendu :

[CONSIGNE EN MAJUSCULES — une ligne]

Complète ce résumé en t'appuyant sur le texte :

[Texte partiel avec des espaces à compléter indiqués par des crochets vides ou des questions guidantes]

Pour l'enseignant — points attendus :
- [point 1]
- [point 2]

Le cadre fourni doit réduire la charge cognitive : phrases amorces, structure visible, nombre de mots suggéré si pertinent.`,

    production_guidee: `${base}
Format attendu :

[CONSIGNE EN MAJUSCULES — une ligne]

Structure à suivre :
1. [Étape ou paragraphe avec consigne précise]
2. [Étape suivante]
...

Ressources autorisées : [liste si pertinent selon le corpus]

Pour l'enseignant — critères de réussite :
- [critère 1]
- [critère 2]

La structure doit scaffolder sans remplacer la production. L'élève écrit, le cadre guide.`,
  }

  return instructions[type] ?? base
}
