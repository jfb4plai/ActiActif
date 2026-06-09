import { useState } from 'react'
import { exportActiviteDocx } from '../lib/exportDocx'

export default function ExportBar({ typeActif, profil, parametres, resultat, resultatOriginal, notePersonnelle, objectif }) {
  const [exporte,    setExporte]    = useState(false)
  const [erreur,     setErreur]     = useState(null)
  const [confirme,   setConfirme]   = useState(false)

  const nonModifie = resultat === resultatOriginal

  async function handleExport() {
    if (nonModifie && !confirme) {
      setConfirme(true)
      return
    }
    setErreur(null)
    setConfirme(false)
    try {
      await exportActiviteDocx({ typeActif, profil, parametres, resultat, notePersonnelle, objectif })
      setExporte(true)
    } catch (e) {
      setErreur('Export échoué — ' + e.message)
    }
  }

  return (
    <div className="flex flex-col gap-3">
      {confirme && (
        <div
          className="bg-orange-50 border border-orange-200 text-orange-800 text-sm p-3"
          style={{ borderRadius: '2px' }}
        >
          Vous exportez le résultat brut de l'IA, sans personnalisation. Cliquez à nouveau sur "Exporter" pour confirmer.
        </div>
      )}
      <button
        onClick={handleExport}
        className="px-5 py-2.5 bg-jfb-noir text-white text-sm font-semibold hover:bg-jfb-noir-doux transition-colors"
        style={{ borderRadius: '2px' }}
      >
        Exporter .docx
      </button>

      {erreur && <p className="text-xs text-red-600">{erreur}</p>}

      {exporte && (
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
