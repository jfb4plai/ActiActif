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
          Injecté dans le prompt IA uniquement — non imprimé dans le .docx.
        </p>
      </div>
    </section>
  )
}
