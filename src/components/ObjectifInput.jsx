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
