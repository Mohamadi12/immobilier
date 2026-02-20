import { NextResponse } from "next/server";
import { store } from "@/lib/data/store";
import { mockDashboardStats } from "@/lib/data/mock-dashboard";

export async function GET() {
  // Merge live counts from store with static dashboard data
  const biens = store.getBiens();
  const clients = store.getClients();
  const demarcheurs = store.getDemarcheurs();
  const summary = store.getFinanceSummary();

  const stats = {
    ...mockDashboardStats,
    totalBiens: biens.length,
    biensDisponibles: biens.filter((b) => b.statut === "disponible").length,
    totalClients: clients.length,
    clientsActifs: clients.filter((c) => c.statut !== "perdu").length,
    totalDemarcheurs: demarcheurs.length,
    revenusMois: summary.totalRevenus,
  };

  return NextResponse.json({ success: true, data: stats });
}
