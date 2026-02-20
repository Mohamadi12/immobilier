// In-memory data store shared across all API routes (server-side singleton)
// This simulates a database - data persists during the server session

import { mockBiens } from "./mock-biens"
import { mockDemarcheurs } from "./mock-demarcheurs"
import { mockClients } from "./mock-clients"
import { mockTransactions, mockFinanceSummary } from "./mock-finances"
import { mockDocuments, mockLitiges } from "./mock-juridique"
import { mockCampagnes } from "./mock-marketing"
import { mockEmployes, mockPresences, mockFormations } from "./mock-rh"
import { mockOuvriers } from "./mock-ouvriers"
import type { Bien, Demarcheur, Client, Transaction, DocumentJuridique, Litige, Campagne, Employe, Presence, Formation, Ouvrier } from "@/lib/types"

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`
}

// Mutable stores
const biens: Bien[] = [...mockBiens]
const demarcheurs: Demarcheur[] = [...mockDemarcheurs]
const clients: Client[] = [...mockClients]
const transactions: Transaction[] = [...mockTransactions]
const documents: DocumentJuridique[] = [...mockDocuments]
const litiges: Litige[] = [...mockLitiges]
const campagnes: Campagne[] = [...mockCampagnes]
const employes: Employe[] = [...mockEmployes]
const presences: Presence[] = [...mockPresences]
const formations: Formation[] = [...mockFormations]
const ouvriers: Ouvrier[] = [...mockOuvriers]

export const store = {
  // --- Biens ---
  getBiens: () => biens,
  getBien: (id: string) => biens.find(b => b.id === id),
  addBien: (data: Omit<Bien, "id" | "dateAjout" | "dateMiseAJour">) => {
    const bien: Bien = { ...data, id: generateId(), dateAjout: new Date().toISOString(), dateMiseAJour: new Date().toISOString() } as Bien
    biens.unshift(bien)
    return bien
  },
  updateBien: (id: string, data: Partial<Bien>) => {
    const idx = biens.findIndex(b => b.id === id)
    if (idx === -1) return null
    biens[idx] = { ...biens[idx], ...data, dateMiseAJour: new Date().toISOString() }
    return biens[idx]
  },
  deleteBien: (id: string) => {
    const idx = biens.findIndex(b => b.id === id)
    if (idx === -1) return false
    biens.splice(idx, 1)
    return true
  },

  // --- Demarcheurs ---
  getDemarcheurs: () => demarcheurs,
  getDemarcheur: (id: string) => demarcheurs.find(d => d.id === id),
  addDemarcheur: (data: Partial<Demarcheur>) => {
    const dem: Demarcheur = {
      id: generateId(), nom: "", prenom: "", telephone: "", zone: "",
      statut: "actif", dateRecrutement: new Date().toISOString().split("T")[0],
      biensApportes: 0, ventesRealisees: 0, commissionsGagnees: 0, note: 0,
      ...data,
    } as Demarcheur
    demarcheurs.unshift(dem)
    return dem
  },
  updateDemarcheur: (id: string, data: Partial<Demarcheur>) => {
    const idx = demarcheurs.findIndex(d => d.id === id)
    if (idx === -1) return null
    demarcheurs[idx] = { ...demarcheurs[idx], ...data }
    return demarcheurs[idx]
  },
  deleteDemarcheur: (id: string) => {
    const idx = demarcheurs.findIndex(d => d.id === id)
    if (idx === -1) return false
    demarcheurs.splice(idx, 1)
    return true
  },

  // --- Clients ---
  getClients: () => clients,
  getClient: (id: string) => clients.find(c => c.id === id),
  addClient: (data: Partial<Client>) => {
    const client: Client = {
      id: generateId(), nom: "", prenom: "", telephone: "", type: "particulier",
      statut: "prospect", budget: { min: 0, max: 0 }, preferences: { typeBien: [], localisation: [] },
      interactions: [], biensSuivis: [], dateCreation: new Date().toISOString().split("T")[0],
      dateDernierContact: new Date().toISOString().split("T")[0],
      ...data,
    } as Client
    clients.unshift(client)
    return client
  },
  updateClient: (id: string, data: Partial<Client>) => {
    const idx = clients.findIndex(c => c.id === id)
    if (idx === -1) return null
    clients[idx] = { ...clients[idx], ...data, dateDernierContact: new Date().toISOString().split("T")[0] }
    return clients[idx]
  },
  deleteClient: (id: string) => {
    const idx = clients.findIndex(c => c.id === id)
    if (idx === -1) return false
    clients.splice(idx, 1)
    return true
  },
  addInteraction: (clientId: string, interaction: { type: string; notes: string; resultat?: string }) => {
    const idx = clients.findIndex(c => c.id === clientId)
    if (idx === -1) return null
    const inter = { id: generateId(), clientId, date: new Date().toISOString(), ...interaction }
    clients[idx].interactions.unshift(inter as any)
    clients[idx].dateDernierContact = new Date().toISOString().split("T")[0]
    return inter
  },

  // --- Transactions ---
  getTransactions: () => transactions,
  getFinanceSummary: () => {
    const revenus = transactions.filter(t => t.type === "revenu")
    const depenses = transactions.filter(t => t.type === "depense")
    const totalRevenus = revenus.reduce((s, t) => s + t.montant, 0)
    const totalDepenses = depenses.reduce((s, t) => s + t.montant, 0)
    return {
      ...mockFinanceSummary,
      totalRevenus,
      totalDepenses,
      solde: totalRevenus - totalDepenses,
    }
  },
  addTransaction: (data: Partial<Transaction>) => {
    const tx: Transaction = {
      id: generateId(), type: "revenu", categorie: "autre", montant: 0,
      description: "", date: new Date().toISOString().split("T")[0],
      modePaiement: "espece", statut: "effectue", ...data,
    } as Transaction
    transactions.unshift(tx)
    return tx
  },
  updateTransaction: (id: string, data: Partial<Transaction>) => {
    const idx = transactions.findIndex(t => t.id === id)
    if (idx === -1) return null
    transactions[idx] = { ...transactions[idx], ...data }
    return transactions[idx]
  },
  deleteTransaction: (id: string) => {
    const idx = transactions.findIndex(t => t.id === id)
    if (idx === -1) return false
    transactions.splice(idx, 1)
    return true
  },

  // --- Juridique ---
  getDocuments: () => documents,
  getLitiges: () => litiges,
  addDocument: (data: Partial<DocumentJuridique>) => {
    const doc: DocumentJuridique = {
      id: generateId(), titre: "", type: "autre", statut: "en_cours",
      dateCreation: new Date().toISOString().split("T")[0], notes: "", ...data,
    } as DocumentJuridique
    documents.unshift(doc)
    return doc
  },
  updateDocument: (id: string, data: Partial<DocumentJuridique>) => {
    const idx = documents.findIndex(d => d.id === id)
    if (idx === -1) return null
    documents[idx] = { ...documents[idx], ...data }
    return documents[idx]
  },
  deleteDocument: (id: string) => {
    const idx = documents.findIndex(d => d.id === id)
    if (idx === -1) return false
    documents.splice(idx, 1)
    return true
  },
  addLitige: (data: Partial<Litige>) => {
    const l: Litige = {
      id: generateId(), titre: "", description: "", statut: "ouvert", priorite: "moyenne",
      dateOuverture: new Date().toISOString().split("T")[0], notes: "", ...data,
    } as Litige
    litiges.unshift(l)
    return l
  },
  updateLitige: (id: string, data: Partial<Litige>) => {
    const idx = litiges.findIndex(l => l.id === id)
    if (idx === -1) return null
    litiges[idx] = { ...litiges[idx], ...data }
    return litiges[idx]
  },

  // --- Marketing ---
  getCampagnes: () => campagnes,
  addCampagne: (data: Partial<Campagne>) => {
    const c: Campagne = {
      id: generateId(), nom: "", canal: "facebook", budget: 0, depense: 0,
      dateDebut: "", dateFin: "", statut: "planifiee", leadsGeneres: 0, ventesResultantes: 0, roi: 0,
      ...data,
    } as Campagne
    campagnes.unshift(c)
    return c
  },
  updateCampagne: (id: string, data: Partial<Campagne>) => {
    const idx = campagnes.findIndex(c => c.id === id)
    if (idx === -1) return null
    campagnes[idx] = { ...campagnes[idx], ...data }
    return campagnes[idx]
  },
  deleteCampagne: (id: string) => {
    const idx = campagnes.findIndex(c => c.id === id)
    if (idx === -1) return false
    campagnes.splice(idx, 1)
    return true
  },

  // --- RH ---
  getEmployes: () => employes,
  getPresences: () => presences,
  getFormations: () => formations,
  addEmploye: (data: Partial<Employe>) => {
    const emp: Employe = {
      id: generateId(), nom: "", prenom: "", poste: "", departement: "",
      telephone: "", typeContrat: "CDI", dateEmbauche: new Date().toISOString().split("T")[0],
      salaire: 0, statut: "actif", ...data,
    } as Employe
    employes.unshift(emp)
    return emp
  },
  updateEmploye: (id: string, data: Partial<Employe>) => {
    const idx = employes.findIndex(e => e.id === id)
    if (idx === -1) return null
    employes[idx] = { ...employes[idx], ...data }
    return employes[idx]
  },
  deleteEmploye: (id: string) => {
    const idx = employes.findIndex(e => e.id === id)
    if (idx === -1) return false
    employes.splice(idx, 1)
    return true
  },

  // --- Ouvriers ---
  getOuvriers: () => ouvriers,
  getOuvrier: (id: string) => ouvriers.find(o => o.id === id),
  addOuvrier: (data: Partial<Ouvrier>) => {
    const o: Ouvrier = {
      id: generateId(), nom: "", prenom: "", telephone: "", specialite: "maconnerie",
      experience: 0, tarif: 0, note: 0, nombreChantiers: 0, disponible: true,
      zone: "", dateInscription: new Date().toISOString().split("T")[0], avis: [],
      ...data,
    } as Ouvrier
    ouvriers.unshift(o)
    return o
  },
  updateOuvrier: (id: string, data: Partial<Ouvrier>) => {
    const idx = ouvriers.findIndex(o => o.id === id)
    if (idx === -1) return null
    ouvriers[idx] = { ...ouvriers[idx], ...data }
    return ouvriers[idx]
  },
  deleteOuvrier: (id: string) => {
    const idx = ouvriers.findIndex(o => o.id === id)
    if (idx === -1) return false
    ouvriers.splice(idx, 1)
    return true
  },
  addAvis: (ouvrierId: string, data: { auteur: string; note: number; commentaire: string; chantier?: string }) => {
    const idx = ouvriers.findIndex(o => o.id === ouvrierId)
    if (idx === -1) return null
    const avis = { id: generateId(), ouvrierId, date: new Date().toISOString().split("T")[0], ...data }
    ouvriers[idx].avis.unshift(avis)
    // Recalculate average note
    const avg = ouvriers[idx].avis.reduce((s, a) => s + a.note, 0) / ouvriers[idx].avis.length
    ouvriers[idx].note = Math.round(avg * 10) / 10
    return avis
  },
  assignChantier: (ouvrierId: string, chantier: string) => {
    const idx = ouvriers.findIndex(o => o.id === ouvrierId)
    if (idx === -1) return null
    ouvriers[idx].nombreChantiers += 1
    ouvriers[idx].disponible = false
    return ouvriers[idx]
  },
}
