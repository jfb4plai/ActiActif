import { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType,
         Table, TableRow, TableCell, BorderStyle, WidthType, ShadingType } from 'docx'
import { saveAs } from 'file-saver'
import { TYPES_ACTIVITE, FONCTIONS } from './constants'

const BRAND_ROSE = 'FF3399'
const GRAY_TEXT  = '5a5a5a'

/**
 * Exports a generated activity to a .docx file.
 *
 * @param {object} params
 * @param {string} params.typeActif        — activity type id ('qcm', 'vrai_faux', etc.)
 * @param {object} params.profil           — { besoinActuel, troubles, texteLibre }
 * @param {object} params.parametres       — { fonction, difficulte, longueur, pictogrammes }
 * @param {string} params.resultat         — AI-generated text (may contain line breaks)
 * @param {string} params.notePersonnelle  — teacher's private note
 * @param {string} params.objectif         — learning objective
 */
export async function exportActiviteDocx({
  typeActif, profil, parametres, resultat, notePersonnelle, objectif,
}) {
  const type     = TYPES_ACTIVITE.find(t => t.id === typeActif)
  const fct      = FONCTIONS.find(f => f.id === parametres.fonction)
  const date     = new Date().toLocaleDateString('fr-BE', { day: 'numeric', month: 'long', year: 'numeric' })
  const typeLabel = type?.label ?? typeActif
  const fctLabel  = fct?.label ?? parametres.fonction

  const doc = new Document({
    styles: {
      default: {
        document: {
          run: { font: 'Calibri', size: 24 },
          paragraph: { spacing: { line: 360 } },
        },
      },
    },
    sections: [{
      children: [
        // Title
        new Paragraph({
          text: `${typeLabel} — ${fctLabel}`,
          heading: HeadingLevel.HEADING_1,
          run: { color: BRAND_ROSE, bold: true },
        }),

        // Date
        new Paragraph({
          children: [new TextRun({ text: date, color: GRAY_TEXT, size: 20 })],
        }),

        new Paragraph({ text: '' }),

        // Objectif
        ...(objectif ? [
          new Paragraph({
            children: [
              new TextRun({ text: 'Objectif : ', bold: true, size: 22 }),
              new TextRun({ text: objectif, size: 22 }),
            ],
          }),
          new Paragraph({ text: '' }),
        ] : []),

        // Profil
        ...(profil.besoinActuel ? [
          new Paragraph({
            children: [
              new TextRun({ text: 'Besoin élève : ', bold: true, size: 20, color: GRAY_TEXT }),
              new TextRun({ text: profil.besoinActuel, size: 20, color: GRAY_TEXT }),
            ],
          }),
        ] : []),
        ...(profil.troubles?.length ? [
          new Paragraph({
            children: [new TextRun({ text: profil.troubles.join(', '), size: 20, color: GRAY_TEXT })],
          }),
        ] : []),

        new Paragraph({ text: '' }),

        // Activity content
        ...(typeActif === 'appariement'
          ? buildAppariementContent(resultat)
          : resultat.split('\n').map(line =>
              new Paragraph({
                children: [new TextRun({ text: line || ' ', size: 24 })],
              })
            )
        ),

        // Note personnelle
        ...(notePersonnelle ? [
          new Paragraph({ text: '' }),
          new Paragraph({
            children: [
              new TextRun({
                text: 'Note personnelle (confidentielle)',
                bold: true, size: 20, color: GRAY_TEXT,
              }),
            ],
          }),
          ...notePersonnelle.split('\n').map(line =>
            new Paragraph({
              children: [new TextRun({ text: line || ' ', size: 20, color: GRAY_TEXT })],
            })
          ),
        ] : []),

        // Footer
        new Paragraph({ text: '' }),
        new Paragraph({
          alignment: AlignmentType.CENTER,
          children: [
            new TextRun({
              text: "Généré par ActiActif — PLAI (Pôle Liégeois d'Accompagnement vers une École Inclusive)",
              size: 18, color: 'aaaaaa',
            }),
          ],
        }),
      ],
    }],
  })

  const blob = await Packer.toBlob(doc)
  const filename = `actiactif-${typeActif}-${parametres.fonction}-${date.replace(/ /g, '-')}.docx`
  saveAs(blob, filename)
}

// ── Appariement : parser TERME/DEFINITION → tableau Word 2 colonnes ──────────

function buildAppariementContent(resultat) {
  const lines  = resultat.split('\n')
  const result = []
  const pairs  = []
  let   corrige = null

  for (const line of lines) {
    const trimmed = line.trim()
    if (trimmed.startsWith('CONSIGNE:')) {
      const consigne = trimmed.slice('CONSIGNE:'.length).trim()
      result.push(new Paragraph({
        children: [new TextRun({ text: consigne, bold: true, size: 24 })],
        spacing: { after: 160 },
      }))
    } else if (trimmed.startsWith('TERME:')) {
      pairs.push({ terme: trimmed.slice('TERME:'.length).trim(), definition: '' })
    } else if (trimmed.startsWith('DEFINITION:') && pairs.length > 0) {
      pairs[pairs.length - 1].definition = trimmed.slice('DEFINITION:'.length).trim()
    } else if (trimmed.startsWith('CORRIGE:')) {
      corrige = trimmed.slice('CORRIGE:'.length).trim()
    }
  }

  if (pairs.length === 0) {
    // Fallback : aucun marqueur trouvé → texte brut ligne par ligne
    return resultat.split('\n').map(line =>
      new Paragraph({ children: [new TextRun({ text: line || ' ', size: 24 })] })
    )
  }

  const border  = { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' }
  const borders = { top: border, bottom: border, left: border, right: border }
  const colW    = 4500

  const headerRow = new TableRow({
    children: [
      new TableCell({
        borders,
        width: { size: colW, type: WidthType.DXA },
        shading: { fill: 'FFE8F4', type: ShadingType.CLEAR },
        margins: { top: 80, bottom: 80, left: 120, right: 120 },
        children: [new Paragraph({ children: [new TextRun({ text: 'Terme', bold: true, size: 22 })] })],
      }),
      new TableCell({
        borders,
        width: { size: colW, type: WidthType.DXA },
        shading: { fill: 'FFE8F4', type: ShadingType.CLEAR },
        margins: { top: 80, bottom: 80, left: 120, right: 120 },
        children: [new Paragraph({ children: [new TextRun({ text: 'Définition / Exemple', bold: true, size: 22 })] })],
      }),
    ],
  })

  const dataRows = pairs.map(({ terme, definition }) =>
    new TableRow({
      children: [
        new TableCell({
          borders,
          width: { size: colW, type: WidthType.DXA },
          margins: { top: 80, bottom: 80, left: 120, right: 120 },
          children: [new Paragraph({ children: [new TextRun({ text: terme, size: 22 })] })],
        }),
        new TableCell({
          borders,
          width: { size: colW, type: WidthType.DXA },
          margins: { top: 80, bottom: 80, left: 120, right: 120 },
          children: [new Paragraph({ children: [new TextRun({ text: definition, size: 22 })] })],
        }),
      ],
    })
  )

  result.push(new Table({
    width: { size: colW * 2, type: WidthType.DXA },
    columnWidths: [colW, colW],
    rows: [headerRow, ...dataRows],
  }))

  if (corrige) {
    result.push(new Paragraph({ text: '' }))
    result.push(new Paragraph({
      children: [
        new TextRun({ text: 'Corrigé : ', bold: true, size: 20, color: GRAY_TEXT }),
        new TextRun({ text: corrige, size: 20, color: GRAY_TEXT }),
      ],
    }))
  }

  return result
}
