export function formatCFA(amount: number): string {
  return new Intl.NumberFormat("fr-FR", {
    style: "decimal",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
    useGrouping: false
  }).format(amount) + " FCFA"
}

export function formatDate(dateStr: string): string {
  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(dateStr))
}

export function formatDateShort(dateStr: string): string {
  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(new Date(dateStr))
}

export function getStatutColor(statut: string): string {
  const colors: Record<string, string> = {
    disponible: "bg-emerald-100 text-emerald-800",
    en_negociation: "bg-amber-100 text-amber-800",
    reserve: "bg-blue-100 text-blue-800",
    vendu: "bg-red-100 text-red-800",
    loue: "bg-purple-100 text-purple-800",
    indisponible: "bg-neutral-100 text-neutral-800",
    actif: "bg-emerald-100 text-emerald-800",
    inactif: "bg-neutral-100 text-neutral-800",
    suspendu: "bg-red-100 text-red-800",
    prospect: "bg-blue-100 text-blue-800",
    interesse: "bg-cyan-100 text-cyan-800",
    acheteur: "bg-emerald-100 text-emerald-800",
    perdu: "bg-red-100 text-red-800",
    valide: "bg-emerald-100 text-emerald-800",
    expire: "bg-red-100 text-red-800",
    en_cours: "bg-amber-100 text-amber-800",
    a_renouveler: "bg-orange-100 text-orange-800",
    ouvert: "bg-red-100 text-red-800",
    resolu: "bg-emerald-100 text-emerald-800",
    ferme: "bg-neutral-100 text-neutral-800",
    planifiee: "bg-blue-100 text-blue-800",
    active: "bg-emerald-100 text-emerald-800",
    terminee: "bg-neutral-100 text-neutral-800",
    annulee: "bg-red-100 text-red-800",
    present: "bg-emerald-100 text-emerald-800",
    absent: "bg-red-100 text-red-800",
    retard: "bg-amber-100 text-amber-800",
    conge: "bg-blue-100 text-blue-800",
    effectue: "bg-emerald-100 text-emerald-800",
    en_attente: "bg-amber-100 text-amber-800",
    annule: "bg-red-100 text-red-800",
  }
  return colors[statut] || "bg-neutral-100 text-neutral-800"
}

export function getStatutLabel(statut: string): string {
  const labels: Record<string, string> = {
    disponible: "Disponible",
    en_negociation: "En negociation",
    reserve: "Reserve",
    vendu: "Vendu",
    loue: "Loue",
    indisponible: "Indisponible",
    actif: "Actif",
    inactif: "Inactif",
    suspendu: "Suspendu",
    prospect: "Prospect",
    interesse: "Interesse",
    acheteur: "Acheteur",
    perdu: "Perdu",
    valide: "Valide",
    expire: "Expire",
    en_cours: "En cours",
    a_renouveler: "A renouveler",
    ouvert: "Ouvert",
    resolu: "Resolu",
    ferme: "Ferme",
    planifiee: "Planifiee",
    active: "Active",
    terminee: "Terminee",
    annulee: "Annulee",
    present: "Present",
    absent: "Absent",
    retard: "Retard",
    conge: "Conge",
    effectue: "Effectue",
    en_attente: "En attente",
    annule: "Annule",
    particulier: "Particulier",
    entreprise: "Entreprise",
    investisseur: "Investisseur",
    diaspora: "Diaspora",
  }
  return labels[statut] || statut
}
