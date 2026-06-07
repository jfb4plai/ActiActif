import { useState, useRef } from 'react'
import { extractFile } from '../lib/extractFile'

const MAX_WORDS_WARNING = 3000

function countWords(text) {
  return text.trim() ? text.trim().split(/\s+/).length : 0
}

export default function CorpusInput({ corpus, onCorpusChange }) {
  const [onglet,     setOnglet]     = useState('texte')  // 'texte' | 'fichier'
  const [enCharge,   setEnCharge]   = useState(false)
  const [erreur,     setErreur]     = useState(null)
  const [dragOver,   setDragOver]   = useState(false)
  const fileInputRef = useRef(null)
  const extractCache = useRef(new Map())  // Map<File, string> — avoids double extraction

  const nbMots = countWords(corpus)
  const overLimit = nbMots > MAX_WORDS_WARNING

  async function processFiles(files) {
    const fileList = Array.from(files).filter(f =>
      f.type === 'application/pdf' ||
      f.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
      f.type.startsWith('image/')
    )
    if (!fileList.length) {
      setErreur('Format non supporté. PDF, DOCX et images acceptés.')
      return
    }

    setEnCharge(true)
    setErreur(null)
    const parts = []

    for (const file of fileList) {
      try {
        if (extractCache.current.has(file)) {
          parts.push(extractCache.current.get(file))
        } else {
          const { text } = await extractFile(file)
          extractCache.current.set(file, text)
          parts.push(text)
        }
      } catch (e) {
        setErreur(`${file.name} : lecture impossible — ignoré.`)
      }
    }

    if (parts.length) {
      const extracted = parts.join('\n\n')
      onCorpusChange(corpus ? corpus + '\n\n' + extracted : extracted)
    }
    setEnCharge(false)
  }

  function handleDrop(e) {
    e.preventDefault()
    setDragOver(false)
    processFiles(e.dataTransfer.files)
  }

  function handleFileChange(e) {
    processFiles(e.target.files)
    e.target.value = ''
  }

  return (
    <section className="p-4 flex flex-col gap-3">
      <h2 className="text-sm font-semibold text-jfb-noir uppercase tracking-wide">Corpus</h2>

      {/* Onglets */}
      <div className="flex gap-0 border border-jfb-bordure" style={{ borderRadius: '2px' }}>
        {[['texte', 'Coller du texte'], ['fichier', 'Importer un fichier']].map(([id, lbl]) => (
          <button
            key={id}
            onClick={() => setOnglet(id)}
            className={`flex-1 py-1.5 text-xs font-medium transition-colors ${
              onglet === id
                ? 'bg-jfb-noir text-white'
                : 'bg-white text-jfb-gris hover:bg-jfb-beige'
            }`}
          >
            {lbl}
          </button>
        ))}
      </div>

      {/* Onglet texte */}
      {onglet === 'texte' && (
        <textarea
          value={corpus}
          onChange={e => onCorpusChange(e.target.value)}
          placeholder="Collez ici votre leçon, texte support, consigne originale…"
          className="w-full h-36 resize-y bg-jfb-subtil border border-jfb-bordure text-sm text-jfb-noir p-2 placeholder-jfb-gris-cl focus:outline-none focus:border-jfb-rose"
          style={{ borderRadius: '2px' }}
        />
      )}

      {/* Onglet fichier */}
      {onglet === 'fichier' && (
        <div
          onDrop={handleDrop}
          onDragOver={e => { e.preventDefault(); setDragOver(true) }}
          onDragLeave={() => setDragOver(false)}
          onClick={() => fileInputRef.current?.click()}
          className={`border-2 border-dashed cursor-pointer flex flex-col items-center justify-center gap-2 py-6 px-4 text-center transition-colors ${
            dragOver
              ? 'border-jfb-rose bg-jfb-beige'
              : 'border-jfb-bordure hover:border-jfb-rose hover:bg-jfb-beige'
          }`}
          style={{ borderRadius: '2px' }}
        >
          {enCharge ? (
            <span className="text-sm text-jfb-gris">Extraction en cours…</span>
          ) : (
            <>
              <span className="text-2xl text-jfb-gris-cl">↑</span>
              <span className="text-sm text-jfb-gris">PDF, DOCX ou image</span>
              <span className="text-xs text-jfb-gris-cl">Max 6 pages PDF</span>
            </>
          )}
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.docx,image/*"
            multiple
            className="hidden"
            onChange={handleFileChange}
          />
        </div>
      )}

      {erreur && (
        <p className="text-xs text-red-600">{erreur}</p>
      )}

      {nbMots > 0 && (
        <p className={`text-xs ${overLimit ? 'text-orange-600 font-medium' : 'text-jfb-gris-cl'}`}>
          {nbMots.toLocaleString('fr-FR')} mots
          {overLimit && ' — risque de troncature (> 3000 mots)'}
        </p>
      )}

      {corpus && (
        <button
          onClick={() => onCorpusChange('')}
          className="self-end text-xs text-jfb-gris-cl hover:text-jfb-rose"
        >
          Effacer
        </button>
      )}
    </section>
  )
}
