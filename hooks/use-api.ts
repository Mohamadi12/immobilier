import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type {
  Bien,
  Demarcheur,
  Client,
  Transaction,
  FinanceSummary,
  PerformanceData,
  Classement,
  DocumentJuridique,
  Litige,
  Campagne,
  Employe,
  Presence,
  Formation,
  Ouvrier,
  DashboardStats,
} from "@/lib/types";

async function fetchApi<T>(url: string): Promise<T> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Erreur API: ${res.status}`);
  const json = await res.json();
  return json.data;
}

async function mutateApi<T>(
  url: string,
  method: string,
  body?: unknown,
): Promise<T> {
  const res = await fetch(url, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) throw new Error(`Erreur API: ${res.status}`);
  const json = await res.json();
  return json.data;
}

// Dashboard
export function useDashboard() {
  return useQuery<DashboardStats>({
    queryKey: ["dashboard"],
    queryFn: () => fetchApi("/api/dashboard"),
  });
}

// ============ BIENS ============
export function useBiens(filters?: {
  type?: string;
  statut?: string;
  transaction?: string;
  search?: string;
  page?: number;
}) {
  const params = new URLSearchParams();
  if (filters?.type) params.set("type", filters.type);
  if (filters?.statut) params.set("statut", filters.statut);
  if (filters?.transaction) params.set("transaction", filters.transaction);
  if (filters?.search) params.set("search", filters.search);
  if (filters?.page) params.set("page", String(filters.page));

  return useQuery<Bien[]>({
    queryKey: ["biens", filters],
    queryFn: async () => {
      const res = await fetch(`/api/biens?${params.toString()}`);
      const json = await res.json();
      return json.data;
    },
  });
}

export function useBien(id: string) {
  return useQuery<Bien>({
    queryKey: ["bien", id],
    queryFn: () => fetchApi(`/api/biens/${id}`),
    enabled: !!id,
  });
}

export function useAddBien() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<Bien>) =>
      mutateApi<Bien>("/api/biens", "POST", data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["biens"] });
      qc.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}

export function useUpdateBien() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...data }: Partial<Bien> & { id: string }) =>
      mutateApi<Bien>(`/api/biens/${id}`, "PUT", data),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ["biens"] });
      qc.invalidateQueries({ queryKey: ["bien", vars.id] });
      qc.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}

export function useDeleteBien() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => mutateApi<void>(`/api/biens/${id}`, "DELETE"),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["biens"] });
      qc.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}

// ============ DEMARCHEURS ============
export function useDemarcheurs(filters?: { statut?: string; search?: string }) {
  const params = new URLSearchParams();
  if (filters?.statut) params.set("statut", filters.statut);
  if (filters?.search) params.set("search", filters.search);

  return useQuery<Demarcheur[]>({
    queryKey: ["demarcheurs", filters],
    queryFn: async () => {
      const res = await fetch(`/api/demarcheurs?${params.toString()}`);
      const json = await res.json();
      return json.data;
    },
  });
}

export function useDemarcheur(id: string) {
  return useQuery<Demarcheur>({
    queryKey: ["demarcheur", id],
    queryFn: () => fetchApi(`/api/demarcheurs/${id}`),
    enabled: !!id,
  });
}

export function useAddDemarcheur() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<Demarcheur>) =>
      mutateApi<Demarcheur>("/api/demarcheurs", "POST", data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["demarcheurs"] });
      qc.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}

export function useUpdateDemarcheur() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...data }: Partial<Demarcheur> & { id: string }) =>
      mutateApi<Demarcheur>(`/api/demarcheurs/${id}`, "PUT", data),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ["demarcheurs"] });
      qc.invalidateQueries({ queryKey: ["demarcheur", vars.id] });
    },
  });
}

export function useDeleteDemarcheur() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      mutateApi<void>(`/api/demarcheurs/${id}`, "DELETE"),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["demarcheurs"] });
      qc.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}

// ============ CLIENTS ============
export function useClients(filters?: {
  type?: string;
  statut?: string;
  search?: string;
}) {
  const params = new URLSearchParams();
  if (filters?.type) params.set("type", filters.type);
  if (filters?.statut) params.set("statut", filters.statut);
  if (filters?.search) params.set("search", filters.search);

  return useQuery<Client[]>({
    queryKey: ["clients", filters],
    queryFn: async () => {
      const res = await fetch(`/api/clients?${params.toString()}`);
      const json = await res.json();
      return json.data;
    },
  });
}

export function useClient(id: string) {
  return useQuery<Client>({
    queryKey: ["client", id],
    queryFn: () => fetchApi(`/api/clients/${id}`),
    enabled: !!id,
  });
}

export function useAddClient() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<Client>) =>
      mutateApi<Client>("/api/clients", "POST", data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["clients"] });
      qc.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}

export function useUpdateClient() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...data }: { id: string; [key: string]: unknown }) =>
      mutateApi<Client>(`/api/clients/${id}`, "PUT", data),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ["clients"] });
      qc.invalidateQueries({ queryKey: ["client", vars.id] });
    },
  });
}

export function useDeleteClient() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => mutateApi<void>(`/api/clients/${id}`, "DELETE"),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["clients"] });
      qc.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}

// ============ FINANCES ============
export function useTransactions(filters?: {
  type?: string;
  statut?: string;
  search?: string;
}) {
  const params = new URLSearchParams();
  if (filters?.type) params.set("type", filters.type);
  if (filters?.statut) params.set("statut", filters.statut);
  if (filters?.search) params.set("search", filters.search);

  return useQuery<Transaction[]>({
    queryKey: ["transactions", filters],
    queryFn: async () => {
      const res = await fetch(`/api/finances?${params.toString()}`);
      const json = await res.json();
      return json.data;
    },
  });
}

export function useFinanceSummary() {
  return useQuery<FinanceSummary>({
    queryKey: ["finance-summary"],
    queryFn: () => fetchApi("/api/finances?view=summary"),
  });
}

export function useAddTransaction() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<Transaction>) =>
      mutateApi<Transaction>("/api/finances", "POST", data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["transactions"] });
      qc.invalidateQueries({ queryKey: ["finance-summary"] });
      qc.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}

export function useUpdateTransaction() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: { id: string; [key: string]: unknown }) =>
      mutateApi<Transaction>("/api/finances", "PUT", data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["transactions"] });
      qc.invalidateQueries({ queryKey: ["finance-summary"] });
    },
  });
}

export function useDeleteTransaction() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      mutateApi<void>("/api/finances", "DELETE", { id }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["transactions"] });
      qc.invalidateQueries({ queryKey: ["finance-summary"] });
    },
  });
}

// ============ PERFORMANCE ============
export function usePerformance(demarcheurId?: string) {
  const params = new URLSearchParams();
  if (demarcheurId) params.set("demarcheurId", demarcheurId);

  return useQuery<PerformanceData[]>({
    queryKey: ["performance", demarcheurId],
    queryFn: async () => {
      const res = await fetch(`/api/performance?${params.toString()}`);
      const json = await res.json();
      return json.data;
    },
  });
}

export function useClassement() {
  return useQuery<Classement[]>({
    queryKey: ["classement"],
    queryFn: () => fetchApi("/api/performance?view=classement"),
  });
}

// ============ JURIDIQUE ============
export function useDocumentsJuridiques(filters?: {
  type?: string;
  statut?: string;
}) {
  const params = new URLSearchParams();
  if (filters?.type) params.set("type", filters.type);
  if (filters?.statut) params.set("statut", filters.statut);

  return useQuery<DocumentJuridique[]>({
    queryKey: ["documents-juridiques", filters],
    queryFn: async () => {
      const res = await fetch(`/api/juridique?${params.toString()}`);
      const json = await res.json();
      return json.data;
    },
  });
}

export function useLitiges() {
  return useQuery<Litige[]>({
    queryKey: ["litiges"],
    queryFn: () => fetchApi("/api/juridique?view=litiges"),
  });
}

export function useAddDocument() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<DocumentJuridique>) =>
      mutateApi<DocumentJuridique>("/api/juridique", "POST", data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["documents-juridiques"] });
    },
  });
}

export function useUpdateDocument() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: { id: string; [key: string]: unknown }) =>
      mutateApi<DocumentJuridique>("/api/juridique", "PUT", data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["documents-juridiques"] });
    },
  });
}

export function useDeleteDocument() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      mutateApi<void>("/api/juridique", "DELETE", { id }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["documents-juridiques"] });
    },
  });
}

export function useAddLitige() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<Litige>) =>
      mutateApi<Litige>("/api/juridique", "POST", {
        ...data,
        _entity: "litige",
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["litiges"] });
    },
  });
}

export function useUpdateLitige() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: { id: string; [key: string]: unknown }) =>
      mutateApi<Litige>("/api/juridique", "PUT", {
        ...data,
        _entity: "litige",
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["litiges"] });
    },
  });
}

// ============ MARKETING ============
export function useCampagnes(filters?: { statut?: string; canal?: string }) {
  const params = new URLSearchParams();
  if (filters?.statut) params.set("statut", filters.statut);
  if (filters?.canal) params.set("canal", filters.canal);

  return useQuery<Campagne[]>({
    queryKey: ["campagnes", filters],
    queryFn: async () => {
      const res = await fetch(`/api/marketing?${params.toString()}`);
      const json = await res.json();
      return json.data;
    },
  });
}

export function useAddCampagne() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<Campagne>) =>
      mutateApi<Campagne>("/api/marketing", "POST", data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["campagnes"] });
    },
  });
}

export function useUpdateCampagne() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: { id: string; [key: string]: unknown }) =>
      mutateApi<Campagne>("/api/marketing", "PUT", data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["campagnes"] });
    },
  });
}

export function useDeleteCampagne() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      mutateApi<void>("/api/marketing", "DELETE", { id }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["campagnes"] });
    },
  });
}

// ============ RH ============
export function useEmployes(filters?: {
  departement?: string;
  statut?: string;
}) {
  const params = new URLSearchParams();
  if (filters?.departement) params.set("departement", filters.departement);
  if (filters?.statut) params.set("statut", filters.statut);

  return useQuery<Employe[]>({
    queryKey: ["employes", filters],
    queryFn: async () => {
      const res = await fetch(`/api/rh?${params.toString()}`);
      const json = await res.json();
      return json.data;
    },
  });
}

export function usePresences() {
  return useQuery<Presence[]>({
    queryKey: ["presences"],
    queryFn: () => fetchApi("/api/rh?view=presences"),
  });
}

export function useFormations() {
  return useQuery<Formation[]>({
    queryKey: ["formations"],
    queryFn: () => fetchApi("/api/rh?view=formations"),
  });
}

export function useAddEmploye() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<Employe>) =>
      mutateApi<Employe>("/api/rh", "POST", data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["employes"] });
    },
  });
}

export function useUpdateEmploye() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: { id: string; [key: string]: unknown }) =>
      mutateApi<Employe>("/api/rh", "PUT", data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["employes"] });
    },
  });
}

export function useDeleteEmploye() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => mutateApi<void>("/api/rh", "DELETE", { id }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["employes"] });
    },
  });
}

// ============ OUVRIERS ============
export function useOuvriers(filters?: {
  specialite?: string;
  disponible?: string;
  search?: string;
}) {
  const params = new URLSearchParams();
  if (filters?.specialite) params.set("specialite", filters.specialite);
  if (filters?.disponible) params.set("disponible", filters.disponible);
  if (filters?.search) params.set("search", filters.search);

  return useQuery<Ouvrier[]>({
    queryKey: ["ouvriers", filters],
    queryFn: async () => {
      const res = await fetch(`/api/ouvriers?${params.toString()}`);
      const json = await res.json();
      return json.data;
    },
  });
}

export function useOuvrier(id: string) {
  return useQuery<Ouvrier>({
    queryKey: ["ouvrier", id],
    queryFn: () => fetchApi(`/api/ouvriers/${id}`),
    enabled: !!id,
  });
}

export function useAddOuvrier() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<Ouvrier>) =>
      mutateApi<Ouvrier>("/api/ouvriers", "POST", data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["ouvriers"] });
    },
  });
}

export function useUpdateOuvrier() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...data }: Partial<Ouvrier> & { id: string }) =>
      mutateApi<Ouvrier>(`/api/ouvriers/${id}`, "PUT", data),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ["ouvriers"] });
      qc.invalidateQueries({ queryKey: ["ouvrier", vars.id] });
    },
  });
}

export function useDeleteOuvrier() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      mutateApi<void>(`/api/ouvriers/${id}`, "DELETE"),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["ouvriers"] });
    },
  });
}

export function useAssignChantier() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, chantier }: { id: string; chantier: string }) =>
      mutateApi<Ouvrier>(`/api/ouvriers/${id}`, "PUT", {
        _action: "assign_chantier",
        chantier,
      }),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ["ouvriers"] });
      qc.invalidateQueries({ queryKey: ["ouvrier", vars.id] });
    },
  });
}

export function useAddAvis() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      avis,
    }: {
      id: string;
      avis: {
        auteur: string;
        note: number;
        commentaire: string;
        chantier?: string;
      };
    }) =>
      mutateApi<Ouvrier>(`/api/ouvriers/${id}`, "PUT", {
        _action: "add_avis",
        avis,
      }),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ["ouvriers"] });
      qc.invalidateQueries({ queryKey: ["ouvrier", vars.id] });
    },
  });
}
