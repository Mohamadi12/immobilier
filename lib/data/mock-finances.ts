import type { Transaction, FinanceSummary } from "@/lib/types"

export const mockTransactions: Transaction[] = [
  { id: "t1", type: "revenu", categorie: "vente", montant: 85000000, description: "Vente duplex Ouaga 2000 Zone C", date: "2025-01-15", bienId: "b1", clientId: "c1", modePaiement: "virement", statut: "effectue" },
  { id: "t2", type: "revenu", categorie: "commission", montant: 2550000, description: "Commission demarcheur Ouedraogo - vente duplex", date: "2025-01-15", demarcheurId: "d1", modePaiement: "mobile_money", statut: "effectue" },
  { id: "t3", type: "revenu", categorie: "location", montant: 350000, description: "Loyer appartement Zone du Bois - Janvier", date: "2025-01-05", bienId: "b4", modePaiement: "espece", statut: "effectue" },
  { id: "t4", type: "revenu", categorie: "location", montant: 500000, description: "Loyer bureau Cite An III - Janvier", date: "2025-01-03", bienId: "b7", modePaiement: "virement", statut: "effectue" },
  { id: "t5", type: "depense", categorie: "salaire", montant: 2500000, description: "Salaires employes - Janvier", date: "2025-01-30", modePaiement: "virement", statut: "effectue" },
  { id: "t6", type: "depense", categorie: "loyer", montant: 300000, description: "Loyer bureau IMMO-EXPERTS", date: "2025-01-01", modePaiement: "espece", statut: "effectue" },
  { id: "t7", type: "depense", categorie: "marketing", montant: 150000, description: "Publicite Facebook - Janvier", date: "2025-01-10", modePaiement: "mobile_money", statut: "effectue" },
  { id: "t8", type: "depense", categorie: "transport", montant: 75000, description: "Carburant vehicules - Janvier", date: "2025-01-15", modePaiement: "espece", statut: "effectue" },
  { id: "t9", type: "revenu", categorie: "consultation", montant: 100000, description: "Conseil juridique immobilier client Diallo", date: "2025-01-12", clientId: "c1", modePaiement: "espece", statut: "effectue" },
  { id: "t10", type: "depense", categorie: "materiel", montant: 200000, description: "Achat ordinateur portable", date: "2025-01-08", modePaiement: "virement", statut: "effectue" },
  { id: "t11", type: "revenu", categorie: "vente", montant: 35000000, description: "Vente maison Pissy", date: "2024-12-15", bienId: "b6", clientId: "c5", modePaiement: "virement", statut: "effectue" },
  { id: "t12", type: "revenu", categorie: "location", montant: 200000, description: "Loyer maison Dassasgho - Decembre", date: "2024-12-05", bienId: "b10", modePaiement: "espece", statut: "effectue" },
]

export const mockFinanceSummary: FinanceSummary = {
  totalRevenus: 124200000,
  totalDepenses: 3225000,
  solde: 120975000,
  revenusParMois: [
    { mois: "Juil", montant: 8500000 },
    { mois: "Aout", montant: 12000000 },
    { mois: "Sep", montant: 6800000 },
    { mois: "Oct", montant: 15200000 },
    { mois: "Nov", montant: 9500000 },
    { mois: "Dec", montant: 35200000 },
    { mois: "Jan", montant: 88500000 },
  ],
  depensesParMois: [
    { mois: "Juil", montant: 2800000 },
    { mois: "Aout", montant: 3100000 },
    { mois: "Sep", montant: 2900000 },
    { mois: "Oct", montant: 3200000 },
    { mois: "Nov", montant: 3000000 },
    { mois: "Dec", montant: 3100000 },
    { mois: "Jan", montant: 3225000 },
  ],
  revenusParCategorie: [
    { categorie: "Vente", montant: 120000000 },
    { categorie: "Location", montant: 1050000 },
    { categorie: "Commission", montant: 2550000 },
    { categorie: "Consultation", montant: 100000 },
  ],
  depensesParCategorie: [
    { categorie: "Salaires", montant: 2500000 },
    { categorie: "Loyer", montant: 300000 },
    { categorie: "Marketing", montant: 150000 },
    { categorie: "Transport", montant: 75000 },
    { categorie: "Materiel", montant: 200000 },
  ],
}
