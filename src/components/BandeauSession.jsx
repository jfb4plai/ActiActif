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
