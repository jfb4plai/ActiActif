export default function PanneauGauche({ children }) {
  return (
    <aside className="w-80 min-w-[20rem] border-r border-jfb-bordure flex flex-col overflow-y-auto bg-white">
      {children}
    </aside>
  )
}
