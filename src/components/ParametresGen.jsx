import { TYPES_ACTIVITE, FONCTIONS, DIFFICULTES, LONGUEURS, ETAYAGES } from '../lib/constants'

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
        label="Difficulté du contenu"
        options={DIFFICULTES}
        value={parametres.difficulte}
        onChange={v => update('difficulte', v)}
      />

      <RadioGroup
        label="Étayage"
        options={ETAYAGES}
        value={parametres.etayage ?? 'modere'}
        onChange={v => update('etayage', v)}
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
