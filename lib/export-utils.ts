import jsPDF from "jspdf"
import autoTable from "jspdf-autotable"

const IMMO_BLUE = "#1a3a8f"
const IMMO_BLUE_LIGHT = "#2a4faf"
const IMMO_RED = "#dc2626"

interface PDFHeaderOptions {
  title: string
  subtitle?: string
}

function addHeader(doc: jsPDF, options: PDFHeaderOptions) {
  const pageWidth = doc.internal.pageSize.getWidth()

  // Blue header band
  doc.setFillColor(26, 58, 143) // IMMO_BLUE
  doc.rect(0, 0, pageWidth, 32, "F")

  // Company name
  doc.setTextColor(255, 255, 255)
  doc.setFontSize(18)
  doc.setFont("helvetica", "bold")
  doc.text("IMMO-EXPERTS", 14, 16)

  // Subtitle in header
  doc.setFontSize(9)
  doc.setFont("helvetica", "normal")
  doc.text("Gestion Immobiliere - Burkina Faso", 14, 24)

  // Date on right
  doc.setFontSize(9)
  const dateStr = new Date().toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  })
  doc.text(dateStr, pageWidth - 14, 16, { align: "right" })

  // Document title
  doc.setTextColor(26, 58, 143)
  doc.setFontSize(14)
  doc.setFont("helvetica", "bold")
  doc.text(options.title, 14, 44)

  if (options.subtitle) {
    doc.setTextColor(100, 100, 100)
    doc.setFontSize(10)
    doc.setFont("helvetica", "normal")
    doc.text(options.subtitle, 14, 52)
  }
}

function addFooter(doc: jsPDF) {
  const pageCount = doc.getNumberOfPages()
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i)
    const pageHeight = doc.internal.pageSize.getHeight()
    const pageWidth = doc.internal.pageSize.getWidth()

    // Footer line
    doc.setDrawColor(26, 58, 143)
    doc.setLineWidth(0.5)
    doc.line(14, pageHeight - 16, pageWidth - 14, pageHeight - 16)

    // Footer text
    doc.setFontSize(8)
    doc.setTextColor(100, 100, 100)
    doc.setFont("helvetica", "normal")
    doc.text("IMMO-EXPERTS - www.immo-experts.bf", 14, pageHeight - 10)
    doc.text(`Page ${i} / ${pageCount}`, pageWidth - 14, pageHeight - 10, { align: "right" })
  }
}

interface KeyValueRow {
  label: string
  value: string
}

export function generateFicheTechniquePDF(data: {
  reference: string
  titre: string
  type: string
  transaction: string
  prix: string
  superficie: string
  localisation: string
  statut: string
  titrePropiete: string
  chambres: number
  salons: number
  douches: number
  garages: number
  description?: string
  dateAjout: string
  dateMiseAJour: string
}) {
  const doc = new jsPDF("p", "mm", "a4")

  addHeader(doc, {
    title: `Fiche Technique - ${data.reference}`,
    subtitle: data.titre,
  })

  let y = 58

  // General info table
  const generalInfo: KeyValueRow[] = [
    { label: "Reference", value: data.reference },
    { label: "Type de bien", value: data.type },
    { label: "Transaction", value: data.transaction },
    { label: "Prix", value: data.prix },
    { label: "Superficie", value: `${data.superficie} m\u00B2` },
    { label: "Localisation", value: data.localisation },
    { label: "Statut", value: data.statut },
    { label: "Titre de propriete", value: data.titrePropiete },
  ]

  autoTable(doc, {
    startY: y,
    head: [["Informations generales", ""]],
    body: generalInfo.map((r) => [r.label, r.value]),
    theme: "grid",
    headStyles: { fillColor: [26, 58, 143], textColor: 255, fontStyle: "bold", fontSize: 10 },
    bodyStyles: { fontSize: 9 },
    columnStyles: {
      0: { fontStyle: "bold", cellWidth: 55, textColor: [26, 58, 143] },
      1: { cellWidth: "auto" },
    },
    margin: { left: 14, right: 14 },
  })

  // Characteristics
  y = (doc as any).lastAutoTable.finalY + 8
  const caracInfo: KeyValueRow[] = [
    { label: "Chambres", value: String(data.chambres || 0) },
    { label: "Salons", value: String(data.salons || 0) },
    { label: "Douches", value: String(data.douches || 0) },
    { label: "Garages", value: String(data.garages || 0) },
  ]

  autoTable(doc, {
    startY: y,
    head: [["Caracteristiques", ""]],
    body: caracInfo.map((r) => [r.label, r.value]),
    theme: "grid",
    headStyles: { fillColor: [26, 58, 143], textColor: 255, fontStyle: "bold", fontSize: 10 },
    bodyStyles: { fontSize: 9 },
    columnStyles: {
      0: { fontStyle: "bold", cellWidth: 55, textColor: [26, 58, 143] },
      1: { cellWidth: "auto" },
    },
    margin: { left: 14, right: 14 },
  })

  // Description
  if (data.description) {
    y = (doc as any).lastAutoTable.finalY + 8
    doc.setFontSize(10)
    doc.setFont("helvetica", "bold")
    doc.setTextColor(26, 58, 143)
    doc.text("Description", 14, y)
    y += 5
    doc.setFontSize(9)
    doc.setFont("helvetica", "normal")
    doc.setTextColor(60, 60, 60)
    const lines = doc.splitTextToSize(data.description, 180)
    doc.text(lines, 14, y)
    y += lines.length * 4.5
  }

  // Dates
  y = (doc as any).lastAutoTable.finalY + (data.description ? 20 : 8)
  autoTable(doc, {
    startY: y,
    head: [["Dates", ""]],
    body: [
      ["Date d'ajout", data.dateAjout],
      ["Derniere mise a jour", data.dateMiseAJour],
    ],
    theme: "grid",
    headStyles: { fillColor: [26, 58, 143], textColor: 255, fontStyle: "bold", fontSize: 10 },
    bodyStyles: { fontSize: 9 },
    columnStyles: {
      0: { fontStyle: "bold", cellWidth: 55, textColor: [26, 58, 143] },
      1: { cellWidth: "auto" },
    },
    margin: { left: 14, right: 14 },
  })

  addFooter(doc)
  doc.save(`fiche-${data.reference}.pdf`)
}

export function generateRapportClientPDF(data: {
  nom: string
  prenom: string
  type: string
  statut: string
  telephone: string
  email?: string
  budgetMin: string
  budgetMax: string
  dateCreation: string
  dateDernierContact: string
  interactions: Array<{
    date: string
    type: string
    notes: string
    resultat?: string
  }>
}) {
  const doc = new jsPDF("p", "mm", "a4")

  addHeader(doc, {
    title: `Rapport Client`,
    subtitle: `${data.prenom} ${data.nom}`,
  })

  let y = 58

  // Client info
  const clientInfo: KeyValueRow[] = [
    { label: "Nom complet", value: `${data.prenom} ${data.nom}` },
    { label: "Type", value: data.type },
    { label: "Statut", value: data.statut },
    { label: "Telephone", value: data.telephone },
    { label: "Email", value: data.email || "N/A" },
    { label: "Budget", value: `${data.budgetMin} - ${data.budgetMax}` },
    { label: "Date creation", value: data.dateCreation },
    { label: "Dernier contact", value: data.dateDernierContact },
  ]

  autoTable(doc, {
    startY: y,
    head: [["Informations client", ""]],
    body: clientInfo.map((r) => [r.label, r.value]),
    theme: "grid",
    headStyles: { fillColor: [26, 58, 143], textColor: 255, fontStyle: "bold", fontSize: 10 },
    bodyStyles: { fontSize: 9 },
    columnStyles: {
      0: { fontStyle: "bold", cellWidth: 55, textColor: [26, 58, 143] },
      1: { cellWidth: "auto" },
    },
    margin: { left: 14, right: 14 },
  })

  // Interactions
  if (data.interactions.length > 0) {
    y = (doc as any).lastAutoTable.finalY + 8
    autoTable(doc, {
      startY: y,
      head: [["Date", "Type", "Notes", "Resultat"]],
      body: data.interactions.map((i) => [i.date, i.type, i.notes, i.resultat || "-"]),
      theme: "grid",
      headStyles: { fillColor: [26, 58, 143], textColor: 255, fontStyle: "bold", fontSize: 9 },
      bodyStyles: { fontSize: 8, cellPadding: 3 },
      columnStyles: {
        0: { cellWidth: 28 },
        1: { cellWidth: 25 },
        2: { cellWidth: "auto" },
        3: { cellWidth: 35 },
      },
      margin: { left: 14, right: 14 },
    })
  }

  addFooter(doc)
  doc.save(`rapport-${data.prenom}-${data.nom}.pdf`)
}

export function generateReportPDF(data: {
  titre: string
  periode: string
  stats?: {
    totalBiens: number
    biensDisponibles: number
    clientsActifs: number
    totalClients: number
    revenusMois: string
    tauxConversion: number
  }
  transactions?: Array<{
    type: string
    description: string
    montant: string
    statut: string
  }>
}) {
  const doc = new jsPDF("p", "mm", "a4")

  addHeader(doc, {
    title: data.titre,
    subtitle: `Periode: ${data.periode}`,
  })

  let y = 58

  if (data.stats) {
    const statsRows = [
      ["Total biens", String(data.stats.totalBiens)],
      ["Biens disponibles", String(data.stats.biensDisponibles)],
      ["Clients actifs", `${data.stats.clientsActifs} / ${data.stats.totalClients}`],
      ["Revenus du mois", data.stats.revenusMois],
      ["Taux de conversion", `${data.stats.tauxConversion}%`],
    ]

    autoTable(doc, {
      startY: y,
      head: [["Indicateur", "Valeur"]],
      body: statsRows,
      theme: "grid",
      headStyles: { fillColor: [26, 58, 143], textColor: 255, fontStyle: "bold", fontSize: 10 },
      bodyStyles: { fontSize: 9 },
      columnStyles: {
        0: { fontStyle: "bold", cellWidth: 70, textColor: [26, 58, 143] },
        1: { cellWidth: "auto" },
      },
      margin: { left: 14, right: 14 },
    })
    y = (doc as any).lastAutoTable.finalY + 8
  }

  if (data.transactions && data.transactions.length > 0) {
    autoTable(doc, {
      startY: y,
      head: [["Type", "Description", "Montant", "Statut"]],
      body: data.transactions.map((t) => [t.type, t.description, t.montant, t.statut]),
      theme: "grid",
      headStyles: { fillColor: [26, 58, 143], textColor: 255, fontStyle: "bold", fontSize: 9 },
      bodyStyles: { fontSize: 8, cellPadding: 3 },
      margin: { left: 14, right: 14 },
    })
  }

  addFooter(doc)
  doc.save(`${data.titre.replace(/\s+/g, "-").toLowerCase()}.pdf`)
}

/**
 * Generate a properly encoded CSV file with BOM for Excel compatibility.
 * Uses semicolon delimiter for French locale.
 */
export function generateCSVExport(
  headers: string[],
  rows: string[][],
  filename: string
) {
  const BOM = "\uFEFF"
  const csvContent = [
    headers.join(";"),
    ...rows.map((row) =>
      row.map((cell) => {
        // Escape cells that contain semicolons, quotes or newlines
        const escaped = String(cell).replace(/"/g, '""')
        return `"${escaped}"`
      }).join(";")
    ),
  ].join("\r\n")

  const blob = new Blob([BOM + csvContent], {
    type: "text/csv;charset=utf-8;",
  })
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = filename.endsWith(".csv") ? filename : `${filename}.csv`
  a.click()
  URL.revokeObjectURL(url)
}
