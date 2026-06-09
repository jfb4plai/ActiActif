import { TYPES_ACTIVITE } from '../lib/constants'
import ExportBar from './ExportBar'

export default function EditeurInline({
  typeActif, profil, parametres, resultat, resultatOriginal, onChangeResultat,
  notePersonnelle, onChangeNote, retourTerrain, onChangeRetour, corpus, objectif,
  onRegenerer, onRetour,
}) {
  const type        = TYPES_ACTIVITE.find(t => t.id === typeActif)
  const nonModifie  = resultat === resultatOriginal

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

      {/* Biais IA sur les troubles — visible si profil contient des troubles */}
      {profil.troubles?.length > 0 && (
        <div
          className="bg-blue-50 border border-blue-200 text-blue-800 text-xs p-2 leading-snug"
          style={{ borderRadius: '2px' }}
        >
          L'IA peut reproduire des représentations stéréotypées des troubles. Vérifiez que la formulation respecte la réalité de cet élève, pas un profil-type.
        </div>
      )}

      {/* Rappel 80/20 — visible tant que le texte n'a pas été modifié */}
      {nonModifie && (
        <div
          className="bg-orange-50 border border-orange-200 text-orange-800 text-sm p-3 leading-snug"
          style={{ borderRadius: '2px' }}
        >
          <span className="font-semibold">Vos 20% manquent encore.</span>{' '}
          Ce texte est tel que l'IA l'a produit. Modifiez-le avant d'exporter : ajoutez votre contexte classe, vos formulations, ce que vous seul savez de cet élève.
        </div>
      )}

      {/* Éditeur principal — résultat IA éditable */}
      <textarea
        value={resultat}
        onChange={e => onChangeResultat(e.target.value)}
        className="w-full min-h-96 resize-y bg-white border border-jfb-bordure text-sm text-jfb-noir p-4 focus:outline-none focus:border-jfb-rose font-mono leading-relaxed"
        style={{ borderRadius: '2px' }}
      />

      {/* Note personnelle confidentielle */}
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

      {/* Retour terrain — injecté dans la prochaine génération */}
      <div className="flex flex-col gap-1">
        <label className="text-xs font-semibold text-jfb-gris uppercase tracking-wide">
          Retour après usage en classe
        </label>
        <textarea
          value={retourTerrain}
          onChange={e => onChangeRetour(e.target.value)}
          placeholder="Ce qui a fonctionné, ce qui a bloqué. Sera pris en compte à la prochaine génération pour ce type d'activité."
          rows={2}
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
        resultatOriginal={resultatOriginal}
        notePersonnelle={notePersonnelle}
        objectif={objectif}
      />
    </div>
  )
}
