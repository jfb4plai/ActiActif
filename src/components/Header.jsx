export default function Header() {
  return (
    <header className="flex items-center gap-3 px-6 py-3 bg-jfb-noir border-b border-jfb-bordure">
      <img
        src="/plai-logo.jpg"
        alt="PLAI"
        className="h-8 w-auto object-contain rounded"
      />
      <span className="text-white font-semibold text-lg tracking-tight">ActiActif</span>
      <span className="text-jfb-gris-cl text-sm">— Activités différenciées PLAI</span>
    </header>
  )
}
