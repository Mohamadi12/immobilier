import type { PerformanceData, Classement } from "@/lib/types"

export const mockPerformanceData: PerformanceData[] = [
  { demarcheurId: "d1", demarcheurNom: "OUEDRAOGO A.K.", mois: "Jan 2025", biensApportes: 3, visites: 12, ventes: 2, chiffreAffaires: 88500000, commissions: 2550000, tauxConversion: 16.7 },
  { demarcheurId: "d2", demarcheurNom: "TRAORE Mariam", mois: "Jan 2025", biensApportes: 2, visites: 8, ventes: 1, chiffreAffaires: 35000000, commissions: 1050000, tauxConversion: 12.5 },
  { demarcheurId: "d3", demarcheurNom: "KABORE Issaka", mois: "Jan 2025", biensApportes: 4, visites: 15, ventes: 3, chiffreAffaires: 45000000, commissions: 1350000, tauxConversion: 20 },
  { demarcheurId: "d4", demarcheurNom: "ZONGO Paul", mois: "Jan 2025", biensApportes: 1, visites: 5, ventes: 0, chiffreAffaires: 0, commissions: 0, tauxConversion: 0 },
  { demarcheurId: "d5", demarcheurNom: "SANOU Fatima", mois: "Jan 2025", biensApportes: 2, visites: 10, ventes: 1, chiffreAffaires: 65000000, commissions: 1950000, tauxConversion: 10 },
  { demarcheurId: "d1", demarcheurNom: "OUEDRAOGO A.K.", mois: "Dec 2024", biensApportes: 2, visites: 10, ventes: 1, chiffreAffaires: 35200000, commissions: 1056000, tauxConversion: 10 },
  { demarcheurId: "d3", demarcheurNom: "KABORE Issaka", mois: "Dec 2024", biensApportes: 3, visites: 12, ventes: 2, chiffreAffaires: 28000000, commissions: 840000, tauxConversion: 16.7 },
]

export const mockClassement: Classement[] = [
  { rang: 1, demarcheurId: "d3", demarcheurNom: "KABORE Issaka", score: 95, biensApportes: 35, ventes: 20, commissions: 6200000 },
  { rang: 2, demarcheurId: "d1", demarcheurNom: "OUEDRAOGO A.K.", score: 88, biensApportes: 28, ventes: 15, commissions: 4500000 },
  { rang: 3, demarcheurId: "d2", demarcheurNom: "TRAORE Mariam", score: 82, biensApportes: 22, ventes: 12, commissions: 3800000 },
  { rang: 4, demarcheurId: "d5", demarcheurNom: "SANOU Fatima", score: 75, biensApportes: 18, ventes: 9, commissions: 2700000 },
  { rang: 5, demarcheurId: "d4", demarcheurNom: "ZONGO Paul", score: 60, biensApportes: 12, ventes: 6, commissions: 1800000 },
  { rang: 6, demarcheurId: "d6", demarcheurNom: "COMPAORE Rasmane", score: 35, biensApportes: 8, ventes: 3, commissions: 900000 },
]
