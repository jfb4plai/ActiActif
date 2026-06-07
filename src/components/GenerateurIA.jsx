export default function GenerateurIA({ erreur, onAnnuler, onReessayer, onRetour }) {
  if (erreur) {
    return (
      <div className="flex flex-col items-center gap-4 py-16 text-center max-w-sm mx-auto">
        <span className="text-4xl text-jfb-gris-cl">!</span>
        <p className="text-sm text-jfb-gris">{erreur}</p>
        <div className="flex gap-3">
          <button
            onClick={onReessayer}
            className="px-4 py-2 bg-jfb-noir text-white text-sm font-semibold hover:bg-jfb-noir-doux"
            style={{ borderRadius: '2px' }}
          >
            Réessayer
          </button>
          <button
            onClick={onRetour}
            className="px-4 py-2 bg-white text-jfb-gris border border-jfb-bordure text-sm hover:bg-jfb-beige"
            style={{ borderRadius: '2px' }}
          >
            ← Changer de type
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col items-center gap-6 py-16 text-center">
      {/* CSS spinner */}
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
