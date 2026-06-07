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
