import { useState, useEffect, useRef } from 'react'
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
  const [typeActif,        setTypeActif]        = useState(null)
  const [parametres,       setParametres]       = useState(PARAMETRES_DEFAUT)
  const [panneauEtat,      setPanneauEtat]      = useState('panel')
  const [resultatIA,       setResultatIA]       = useState('')
  const [resultatOriginal, setResultatOriginal] = useState('')
  const [notePersonnelle,  setNotePersonnelle]  = useState('')
  const [resultats,        setResultats]        = useState({})
  const [retoursTerrain,   setRetoursTerrain]   = useState({})
  const [erreurIA,         setErreurIA]         = useState(null)
  const [abortCtrl,        setAbortCtrl]        = useState(null)
  const [sessionEnAttente, setSessionEnAttente] = useState(null)

  // ── Refs for stale-closure-safe persistSession ─────────────────────────────
  const corpusRef     = useRef(corpus)
  const objectifRef   = useRef(objectif)
  const profilRef     = useRef(profil)
  const parametresRef = useRef(parametres)

  useEffect(() => { corpusRef.current     = corpus     }, [corpus])
  useEffect(() => { objectifRef.current   = objectif   }, [objectif])
  useEffect(() => { profilRef.current     = profil     }, [profil])
  useEffect(() => { parametresRef.current = parametres }, [parametres])

  // ── Session restore ────────────────────────────────────────────────────────
  useEffect(() => {
    const saved = loadSession()
    if (saved && (saved.corpus || saved.objectif || saved.profil?.besoinActuel)) {
      setSessionEnAttente(saved)
    }
  }, [])

  function handleRestore() {
    const s = sessionEnAttente
    if (!s) return
    if (s.corpus)     setCorpus(s.corpus)
    if (s.objectif)   setObjectif(s.objectif)
    if (s.profil)     setProfil(s.profil)
    if (s.parametres) setParametres(s.parametres)
    if (s.resultats)       setResultats(s.resultats)
    if (s.retoursTerrain)  setRetoursTerrain(s.retoursTerrain)
    setSessionEnAttente(null)
  }

  function handleIgnoreSession() {
    clearSession()
    setSessionEnAttente(null)
  }

  const retoursTerainRef = useRef(retoursTerrain)
  useEffect(() => { retoursTerainRef.current = retoursTerrain }, [retoursTerrain])

  function persistSession(updatedResultats, updatedRetours) {
    saveSession({
      corpus:         corpusRef.current,
      objectif:       objectifRef.current,
      profil:         profilRef.current,
      parametres:     parametresRef.current,
      resultats:      updatedResultats,
      retoursTerrain: updatedRetours ?? retoursTerainRef.current,
    })
  }

  function handleRetourTerrainChange(retour) {
    const updated = { ...retoursTerrain, [typeActif]: retour }
    setRetoursTerrain(updated)
    persistSession(resultats, updated)
  }

  // ── Panel navigation ───────────────────────────────────────────────────────
  function handleSelectType(type) {
    setTypeActif(type.id)
    setParametres(prev => ({ ...prev, fonction: type.fonctions[0] }))
    setPanneauEtat('parametres')
    setErreurIA(null)
  }

  function handleRetourPanel() {
    setPanneauEtat('panel')
    setTypeActif(null)
    setErreurIA(null)
  }

  function handleRetourPanelFromEdition() {
    const updated = { ...resultats, [typeActif]: resultatIA }
    setResultats(updated)
    persistSession(updated, undefined)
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
            etayage: parametres.etayage ?? 'modere',
            retour_terrain: retoursTerrain[typeActif] ?? '',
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
      setResultatOriginal(text)
      const updated = { ...resultats, [typeActif]: text }
      setResultats(updated)
      persistSession(updated, undefined)
      setPanneauEtat('edition')

    } catch (err) {
      if (err.name === 'AbortError') {
        setPanneauEtat('parametres')
      } else {
        setErreurIA(err.message)
        // Stay on 'generation' to show error + retry button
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

  function handleRegenerer() {
    handleGenerer()
  }

  // ── Right panel routing ────────────────────────────────────────────────────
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
            onRetour={handleRetourPanel}
          />
        )
      case 'edition':
        return (
          <EditeurInline
            typeActif={typeActif}
            profil={profil}
            parametres={parametres}
            resultat={resultatIA}
            resultatOriginal={resultatOriginal}
            onChangeResultat={setResultatIA}
            notePersonnelle={notePersonnelle}
            onChangeNote={setNotePersonnelle}
            retourTerrain={retoursTerrain[typeActif] ?? ''}
            onChangeRetour={handleRetourTerrainChange}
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
