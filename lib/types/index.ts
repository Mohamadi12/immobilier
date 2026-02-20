// --- Module 1: Biens Immobiliers ---
export type TypeBien =
  | "terrain"
  | "maison"
  | "villa"
  | "duplex"
  | "appartement"
  | "immeuble"
  | "bureau"
  | "local_commercial"
  | "entrepot";
export type StatutBien =
  | "disponible"
  | "en_negociation"
  | "reserve"
  | "vendu"
  | "loue"
  | "indisponible";
export type TypeTransaction = "vente" | "location";
export type TitrePropriere =
  | "PUH"
  | "TF"
  | "attestation_villageoise"
  | "arreter_de_mise_a_disposition"
  | "titre_foncier";

export interface Bien {
  id: string;
  reference: string;
  titre: string;
  type: TypeBien;
  transaction: TypeTransaction;
  statut: StatutBien;
  prix: number;
  superficie: number;
  localisation: {
    ville: string;
    quartier: string;
    zone?: string;
    coordonnees?: { lat: number; lng: number };
  };
  description: string;
  caracteristiques: {
    chambres?: number;
    salons?: number;
    cuisines?: number;
    douches?: number;
    garages?: number;
    balcons?: number;
    etages?: number;
  };
  titrePropriete: TitrePropriere;
  photos: string[];
  demarcheurId?: string;
  dateAjout: string;
  dateMiseAJour: string;
}

// --- Module 2: Demarcheurs ---
export type StatutDemarcheur = "actif" | "inactif" | "suspendu";

export interface Demarcheur {
  id: string;
  nom: string;
  prenom: string;
  telephone: string;
  email?: string;
  photo?: string;
  zone: string;
  statut: StatutDemarcheur;
  dateRecrutement: string;
  biensApportes: number;
  ventesRealisees: number;
  commissionsGagnees: number;
  note: number;
}

// --- Module 3: Performance ---
export interface PerformanceData {
  demarcheurId: string;
  demarcheurNom: string;
  mois: string;
  biensApportes: number;
  visites: number;
  ventes: number;
  chiffreAffaires: number;
  commissions: number;
  tauxConversion: number;
}

export interface Classement {
  rang: number;
  demarcheurId: string;
  demarcheurNom: string;
  photo?: string;
  score: number;
  biensApportes: number;
  ventes: number;
  commissions: number;
}

// --- Module 4: Clients / CRM ---
export type StatutClient =
  | "prospect"
  | "interesse"
  | "en_negociation"
  | "acheteur"
  | "perdu";
export type TypeClient =
  | "particulier"
  | "entreprise"
  | "investisseur"
  | "diaspora";

export interface Client {
  id: string;
  nom: string;
  prenom: string;
  telephone: string;
  email?: string;
  type: TypeClient;
  statut: StatutClient;
  budget: { min: number; max: number };
  preferences: {
    typeBien: TypeBien[];
    localisation: string[];
    superficieMin?: number;
  };
  interactions: Interaction[];
  biensSuivis: string[];
  demarcheurAssigne?: string;
  dateCreation: string;
  dateDernierContact: string;
}

export interface Interaction {
  id: string;
  clientId: string;
  type: "appel" | "visite" | "email" | "whatsapp" | "rdv";
  date: string;
  notes: string;
  resultat?: string;
}

export interface PipelineColumn {
  id: StatutClient;
  titre: string;
  clients: Client[];
}

// --- Module 5: Finances ---
export type CategorieRevenu =
  | "vente"
  | "location"
  | "commission"
  | "consultation"
  | "autre";
export type CategorieDepense =
  | "salaire"
  | "loyer"
  | "transport"
  | "marketing"
  | "juridique"
  | "materiel"
  | "autre";

export interface Transaction {
  id: string;
  type: "revenu" | "depense";
  categorie: CategorieRevenu | CategorieDepense;
  montant: number;
  description: string;
  date: string;
  bienId?: string;
  clientId?: string;
  demarcheurId?: string;
  modePaiement: "espece" | "virement" | "cheque" | "mobile_money";
  statut: "effectue" | "en_attente" | "annule";
}

export interface FinanceSummary {
  totalRevenus: number;
  totalDepenses: number;
  solde: number;
  revenusParMois: { mois: string; montant: number }[];
  depensesParMois: { mois: string; montant: number }[];
  revenusParCategorie: { categorie: string; montant: number }[];
  depensesParCategorie: { categorie: string; montant: number }[];
}

// --- Module 6: Juridique ---
export type TypeDocument =
  | "contrat_vente"
  | "bail"
  | "procuration"
  | "titre_foncier"
  | "permis_construire"
  | "attestation"
  | "autre";
export type StatutDocument = "valide" | "expire" | "en_cours" | "a_renouveler";

export interface DocumentJuridique {
  id: string;
  titre: string;
  type: TypeDocument;
  bienId?: string;
  clientId?: string;
  dateCreation: string;
  dateExpiration?: string;
  statut: StatutDocument;
  fichier?: string;
  notes: string;
}

export interface Litige {
  id: string;
  titre: string;
  description: string;
  bienId?: string;
  clientId?: string;
  statut: "ouvert" | "en_cours" | "resolu" | "ferme";
  priorite: "haute" | "moyenne" | "basse";
  dateOuverture: string;
  dateResolution?: string;
  notes: string;
}

// --- Module 7: Marketing ---
export type CanalMarketing =
  | "facebook"
  | "instagram"
  | "whatsapp"
  | "site_web"
  | "panneau"
  | "radio"
  | "tv"
  | "bouche_a_oreille";

export interface Campagne {
  id: string;
  nom: string;
  canal: CanalMarketing;
  budget: number;
  depense: number;
  dateDebut: string;
  dateFin: string;
  statut: "planifiee" | "active" | "terminee" | "annulee";
  leadsGeneres: number;
  ventesResultantes: number;
  roi: number;
}

// --- Module 8: RH ---
export type TypeContrat = "CDI" | "CDD" | "stage" | "freelance";

export interface Employe {
  id: string;
  nom: string;
  prenom: string;
  poste: string;
  departement: string;
  telephone: string;
  email?: string;
  typeContrat: TypeContrat;
  dateEmbauche: string;
  salaire: number;
  photo?: string;
  statut: "actif" | "conge" | "suspendu" | "parti";
}

export interface Presence {
  id: string;
  employeId: string;
  date: string;
  heureArrivee: string;
  heureDepart?: string;
  statut: "present" | "absent" | "retard" | "conge";
}

export interface Formation {
  id: string;
  titre: string;
  description: string;
  dateDebut: string;
  dateFin: string;
  participants: string[];
  statut: "planifiee" | "en_cours" | "terminee";
  budget: number;
}

// --- Module 9: Ouvriers ---
export type SpecialiteOuvrier =
  | "maconnerie"
  | "plomberie"
  | "electricite"
  | "peinture"
  | "menuiserie"
  | "carrelage"
  | "soudure"
  | "toiture";

export interface Ouvrier {
  id: string;
  nom: string;
  prenom: string;
  telephone: string;
  specialite: SpecialiteOuvrier;
  experience: number;
  tarif: number;
  note: number;
  nombreChantiers: number;
  disponible: boolean;
  photo?: string;
  zone: string;
  dateInscription: string;
  avis: AvisOuvrier[];
}

export interface AvisOuvrier {
  id: string;
  ouvrierId: string;
  auteur: string;
  note: number;
  commentaire: string;
  date: string;
  chantier?: string;
}

// --- Module 10: Reporting ---
export interface RapportConfig {
  id: string;
  titre: string;
  type: "mensuel" | "trimestriel" | "annuel" | "personnalise";
  modules: string[];
  dateDebut: string;
  dateFin: string;
  format: "pdf" | "excel" | "csv";
}

export interface DashboardStats {
  totalBiens: number;
  biensDisponibles: number;
  totalClients: number;
  clientsActifs: number;
  totalDemarcheurs: number;
  chiffreAffairesMois: number;
  ventesEnCours: number;
  ventesRealisees: number;
  revenusMois: number;
  depensesMois: number;
  tauxConversion: number;
  alertesJuridiques: number;
  activitesRecentes: ActivityItem[];
  ventesParMois: { mois: string; ventes: number; revenus: number }[];
  biensParType: { type: string; count: number }[];
  topDemarcheurs: { nom: string; ventes: number; commissions: number }[];
}

export interface ActivityItem {
  id: string;
  type:
    | "vente"
    | "nouveau_bien"
    | "nouveau_client"
    | "commission"
    | "alerte"
    | "visite";
  titre: string;
  description: string;
  date: string;
  icone?: string;
}

// --- Shared ---
export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}
