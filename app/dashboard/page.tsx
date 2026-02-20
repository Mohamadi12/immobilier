"use client";

import ActivityFeed from "@/components/dashboard/activity-feed";
import {
  BiensTypeChart,
  RevenueChart,
  TopDemarcheursChart,
} from "@/components/dashboard/dashboard-charts";
import StatCard from "@/components/dashboard/stat-card";
import { Skeleton } from "@/components/ui/skeleton";
import { useDashboard } from "@/hooks/use-api";
import {
  AlertTriangle,
  Building2,
  Home,
  ShoppingBag,
  TrendingUp,
  Users,
  UserSearch,
  Wallet,
} from "lucide-react";

const DashboardSkeleton = () => {
  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <Skeleton key={i} className="h-28 rounded-xl" />
        ))}
      </div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Skeleton className="h-80 rounded-xl" />
        <Skeleton className="h-80 rounded-xl" />
      </div>
    </div>
  );
};

const DashboardPage = () => {
  const { data: stats, isLoading } = useDashboard();

  if (isLoading || !stats) return <DashboardSkeleton />;

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground text-balance">
          Tableau de bord
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Vue d{"'"}ensemble de votre activite immobiliere
        </p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Biens disponibles"
          value={stats.biensDisponibles}
          suffix={`/ ${stats.totalBiens}`}
          icon={Building2}
          trend="+2 ce mois"
          trendUp
        />
        <StatCard
          title="Clients actifs"
          value={stats.clientsActifs}
          suffix={`/ ${stats.totalClients}`}
          icon={Users}
          trend="+1 cette semaine"
          trendUp
        />
        <StatCard
          title="Demarcheurs"
          value={stats.totalDemarcheurs}
          icon={UserSearch}
          trend="5 actifs"
          trendUp
        />
        <StatCard
          title="Ventes en cours"
          value={stats.ventesEnCours}
          icon={ShoppingBag}
          trend={`${stats.ventesRealisees} finalisees`}
          trendUp
        />
        <StatCard
          title="Revenus du mois"
          value={stats.revenusMois}
          icon={Wallet}
          format="currency"
          trend="+152% vs mois dernier"
          trendUp
        />
        <StatCard
          title="Depenses du mois"
          value={stats.depensesMois}
          icon={TrendingUp}
          format="currency"
          trend="+4% vs mois dernier"
        />
        <StatCard
          title="Taux de conversion"
          value={stats.tauxConversion}
          suffix="%"
          icon={Home}
          format="number"
          trend="+5% ce trimestre"
          trendUp
        />
        <StatCard
          title="Alertes juridiques"
          value={stats.alertesJuridiques}
          icon={AlertTriangle}
          trend="2 documents a traiter"
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <RevenueChart data={stats.ventesParMois} />
        <BiensTypeChart data={stats.biensParType} />
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <TopDemarcheursChart data={stats.topDemarcheurs} />
        <ActivityFeed activities={stats.activitesRecentes} />
      </div>
    </div>
  );
};

export default DashboardPage;
