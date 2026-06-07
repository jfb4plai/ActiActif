import { useState } from 'react'
import { TYPES_ACTIVITE, FONCTIONS } from '../lib/constants'

function FonctionBadge({ fonctionId }) {
  const f = FONCTIONS.find(f => f.id === fonctionId)
  if (!f) return null
  return (
    <span className={`inline-block text-xs px-1.5 py-0.5 font-medium ${f.color}`} style={{ borderRadius: '2px' }}>
      {f.label}
    </span>
  )
}

function RissTooltip({ type }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="relative inline-block">
      <button
        onClick={e => { e.stopPropagation(); setOpen(!open) }}
        className="text-xs text-jfb-gris-cl underline underline-offset-2 hover:text-jfb-rose"
      >
        RISS
      </button>
      {open && (
        <div
          className="absolute bottom-full left-0 z-10 mb-1 w-64 bg-white border border-jfb-bordure shadow-lg p-3 text-xs text-jfb-gris"
          style={{ borderRadius: '2px' }}
        >
          <p className="font-semibold text-jfb-noir mb-1">{type.rissLabel}</p>
          <p>{type.rissNote}</p>
          <button
            onClick={e => { e.stopPropagation(); setOpen(false) }}
            className="mt-2 text-jfb-gris-cl hover:text-jfb-rose"
          >
            Fermer
          </button>
        </div>
      )}
    </div>
  )
}

export default function PanelActivites({ resultats, onSelect }) {
  return (
    <div className="flex flex-col gap-4">
      <div>
        <h2 className="text-base font-semibold text-jfb-noir mb-1">Choisissez un type d'activité</h2>
        <p className="text-sm text-jfb-gris">Sélectionnez selon la fonction pédagogique visée, pas seulement le format.</p>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {TYPES_ACTIVITE.map(type => {
          const hasCached = !!resultats[type.id]
          return (
            <button
              key={type.id}
              onClick={() => onSelect(type)}
              className="relative flex flex-col gap-2 p-4 bg-white border border-jfb-bordure text-left hover:border-jfb-rose hover:shadow-sm transition-all group"
              style={{
                borderRadius: '2px',
                borderLeftWidth: hasCached ? '3px' : '1px',
                borderLeftColor: hasCached ? '#FF3399' : '#e8e8e8',
              }}
            >
              <span className="text-2xl text-jfb-gris font-mono">{type.icone}</span>
              <span className="font-semibold text-sm text-jfb-noir group-hover:text-jfb-rose transition-colors">
                {type.label}
              </span>
              <span className="text-xs text-jfb-gris leading-relaxed">{type.description}</span>
              <div className="flex flex-wrap gap-1 mt-auto">
                {type.fonctions.map(f => <FonctionBadge key={f} fonctionId={f} />)}
              </div>
              <div className="flex items-center justify-between mt-1">
                <RissTooltip type={type} />
                {hasCached && (
                  <span className="text-xs text-jfb-gris-cl italic">déjà générée</span>
                )}
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}
