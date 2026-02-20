"use client";

import { useState, useCallback } from "react";
import {
  FileBarChart,
  Download,
  Printer,
  Calendar,
  TrendingUp,
  Building2,
  Users,
  Wallet,
  BarChart3,
} from "lucide-react";
import { useDashboard, useTransactions, useBiens } from "@/hooks/use-api";
import { formatCFA } from "@/lib/format";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import { toast } from "sonner";
import { generateReportPDF, generateCSVExport } from "@/lib/export-utils";
import TableSkeleton from "@/components/shared/table-skeleton";

const COLORS = [
  "#0B4F8A",
  "#D42E2E",
  "#0d9488",
  "#eab308",
  "#8b5cf6",
  "#f97316",
  "#ec4899",
];

const ReportingPage = () => {
  const [periode, setPeriode] = useState("mensuel");
  const [module, setModule] = useState("all");
  const { data: stats, isLoading } = useDashboard();
  const { data: transactions } = useTransactions();
  const { data: biens } = useBiens();

  const filteredVentes = stats?.ventesParMois
    ? periode === "trimestriel"
      ? stats.ventesParMois.filter((_, i) => i % 3 === 0)
      : periode === "annuel"
        ? [stats.ventesParMois[stats.ventesParMois.length - 1]]
        : stats.ventesParMois
    : [];

  const exportCSVFromData = useCallback(
    (data: Record<string, unknown>[], filename: string) => {
      if (!data.length) return;
      const headers = Object.keys(data[0]);
      generateCSVExport(
        headers,
        data.map((row) => headers.map((h) => String(row[h] ?? ""))),
        filename,
      );
      toast.success(`${filename}.csv telecharge`);
    },
    [],
  );

  function handleExportPDF() {
    const periodeLabel =
      periode === "hebdo"
        ? "Hebdomadaire"
        : periode === "mensuel"
          ? "Mensuel"
          : periode === "trimestriel"
            ? "Trimestriel"
            : "Annuel";
    generateReportPDF({
      titre: `Rapport ${periodeLabel} IMMO-EXPERTS`,
      periode: periodeLabel,
      stats: stats
        ? {
            totalBiens: stats.totalBiens,
            biensDisponibles: stats.biensDisponibles,
            clientsActifs: stats.clientsActifs,
            totalClients: stats.totalClients,
            revenusMois: formatCFA(stats.revenusMois),
            tauxConversion: stats.tauxConversion,
          }
        : undefined,
      transactions: transactions?.slice(0, 15).map((t) => ({
        type: t.type === "revenu" ? "Revenu" : "Depense",
        description: t.description,
        montant: formatCFA(t.montant),
        statut: t.statut,
      })),
    });
    toast.success("Rapport PDF telecharge");
  }

  function handleExportExcel() {
    if (module === "finances" && transactions) {
      exportCSVFromData(
        transactions.map((t) => ({
          Type: t.type,
          Description: t.description,
          Montant: t.montant,
          Categorie: t.categorie,
          Mode: t.modePaiement,
          Date: t.date,
          Statut: t.statut,
        })),
        "finances-report",
      );
    } else if (module === "biens" && biens) {
      exportCSVFromData(
        biens.map((b) => ({
          Titre: b.titre,
          Type: b.type,
          Prix: b.prix,
          Ville: (b as any).ville || "",
          Quartier: (b as any).quartier || "",
          Statut: b.statut,
          Surface: (b as any).surface || b.superficie || "",
        })),
        "biens-report",
      );
    } else if (stats) {
      exportCSVFromData(
        stats.ventesParMois.map((v) => ({
          Mois: v.mois,
          Ventes: v.ventes,
          Revenus: v.revenus,
        })),
        "rapport-general",
      );
    }
  }

  return (
    <div className="flex flex-col gap-6" id="report-content">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground text-balance">
            Reporting & Analyses
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Rapports automatiques, tableaux croises et exports
          </p>
        </div>
        <div className="flex gap-2 mt-3 sm:mt-0">
          <Button variant="outline" className="gap-2" onClick={handleExportPDF}>
            <Download className="h-4 w-4" />
            PDF
          </Button>
          <Button
            variant="outline"
            className="gap-2"
            onClick={handleExportExcel}
          >
            <FileBarChart className="h-4 w-4" />
            Excel/CSV
          </Button>
          <Button
            variant="outline"
            className="gap-2"
            onClick={() => window.print()}
          >
            <Printer className="h-4 w-4" />
            Imprimer
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <Select value={periode} onValueChange={setPeriode}>
          <SelectTrigger className="w-40">
            <Calendar className="mr-2 h-4 w-4" />
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="hebdo">Hebdomadaire</SelectItem>
            <SelectItem value="mensuel">Mensuel</SelectItem>
            <SelectItem value="trimestriel">Trimestriel</SelectItem>
            <SelectItem value="annuel">Annuel</SelectItem>
          </SelectContent>
        </Select>
        <Select value={module} onValueChange={setModule}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Module" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tous les modules</SelectItem>
            <SelectItem value="biens">Biens</SelectItem>
            <SelectItem value="finances">Finances</SelectItem>
            <SelectItem value="clients">Clients</SelectItem>
            <SelectItem value="marketing">Marketing</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {isLoading || !stats ? (
        <TableSkeleton rows={6} cols={4} />
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
            <div className="rounded-xl border border-border bg-card p-3 sm:p-4">
              <div className="flex items-center gap-2 mb-2">
                <Building2 className="h-4 w-4 shrink-0 text-primary" />
                <span className="text-xs text-muted-foreground">
                  Total biens
                </span>
              </div>
              <p className="text-xl font-bold text-foreground sm:text-2xl">
                {stats.totalBiens}
              </p>
              <p className="text-xs text-muted-foreground">
                {stats.biensDisponibles} disponibles
              </p>
            </div>
            <div className="rounded-xl border border-border bg-card p-3 sm:p-4">
              <div className="flex items-center gap-2 mb-2">
                <Users className="h-4 w-4 shrink-0 text-primary" />
                <span className="text-xs text-muted-foreground">Clients</span>
              </div>
              <p className="text-xl font-bold text-foreground sm:text-2xl">
                {stats.totalClients}
              </p>
              <p className="text-xs text-muted-foreground">
                {stats.clientsActifs} actifs
              </p>
            </div>
            <div className="rounded-xl border border-border bg-card p-3 sm:p-4 overflow-hidden">
              <div className="flex items-center gap-2 mb-2">
                <Wallet className="h-4 w-4 shrink-0 text-emerald-600" />
                <span className="text-xs text-muted-foreground">Revenus</span>
              </div>
              <p className="text-sm font-bold text-emerald-600 truncate sm:text-xl">
                {formatCFA(stats.revenusMois)}
              </p>
              <p className="text-xs text-muted-foreground">ce mois</p>
            </div>
            <div className="rounded-xl border border-border bg-card p-3 sm:p-4">
              <div className="flex items-center gap-2 mb-2">
                <TrendingUp className="h-4 w-4 shrink-0 text-primary" />
                <span className="text-xs text-muted-foreground">
                  Conversion
                </span>
              </div>
              <p className="text-xl font-bold text-foreground sm:text-2xl">
                {stats.tauxConversion}%
              </p>
              <p className="text-xs text-muted-foreground">taux global</p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {(module === "all" || module === "finances") && (
              <div className="rounded-xl border border-border bg-card p-5">
                <h3 className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-primary" />
                  Evolution des revenus ({periode})
                </h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={filteredVentes}>
                      <CartesianGrid
                        strokeDasharray="3 3"
                        stroke="hsl(var(--border))"
                      />
                      <XAxis
                        dataKey="mois"
                        tick={{
                          fontSize: 11,
                          fill: "hsl(var(--muted-foreground))",
                        }}
                      />
                      <YAxis
                        tick={{
                          fontSize: 11,
                          fill: "hsl(var(--muted-foreground))",
                        }}
                        tickFormatter={(v) => `${(v / 1000000).toFixed(0)}M`}
                      />
                      <Tooltip
                        formatter={(value?: number) => formatCFA(value ?? 0)}
                        contentStyle={{
                          borderRadius: 8,
                          border: "1px solid hsl(var(--border))",
                          background: "hsl(var(--card))",
                        }}
                      />
                      <Line
                        type="monotone"
                        dataKey="revenus"
                        stroke="#0B4F8A"
                        strokeWidth={2}
                        dot={{ fill: "#0B4F8A", r: 4 }}
                        name="Revenus"
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}
            {(module === "all" || module === "finances") && (
              <div className="rounded-xl border border-border bg-card p-5">
                <h3 className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
                  <BarChart3 className="h-4 w-4 text-primary" />
                  Ventes par mois
                </h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={filteredVentes}>
                      <CartesianGrid
                        strokeDasharray="3 3"
                        stroke="hsl(var(--border))"
                      />
                      <XAxis
                        dataKey="mois"
                        tick={{
                          fontSize: 11,
                          fill: "hsl(var(--muted-foreground))",
                        }}
                      />
                      <YAxis
                        tick={{
                          fontSize: 11,
                          fill: "hsl(var(--muted-foreground))",
                        }}
                      />
                      <Tooltip
                        contentStyle={{
                          borderRadius: 8,
                          border: "1px solid hsl(var(--border))",
                          background: "hsl(var(--card))",
                        }}
                      />
                      <Bar
                        dataKey="ventes"
                        fill="#0B4F8A"
                        name="Ventes"
                        radius={[4, 4, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}
            {(module === "all" || module === "biens") && (
              <div className="rounded-xl border border-border bg-card p-5">
                <h3 className="text-sm font-semibold text-foreground mb-4">
                  Repartition des biens par type
                </h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={stats.biensParType}
                        cx="50%"
                        cy="50%"
                        outerRadius={90}
                        dataKey="count"
                        nameKey="type"
                        label={(entry: any) => {
                          const percent = entry.percent || 0;
                          return `${entry.type} ${(percent * 100).toFixed(0)}%`;
                        }}
                      >
                        {stats.biensParType.map((_, i) => (
                          <Cell key={i} fill={COLORS[i % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}
            {(module === "all" || module === "clients") && (
              <div className="rounded-xl border border-border bg-card p-5">
                <h3 className="text-sm font-semibold text-foreground mb-4">
                  Classement des demarcheurs
                </h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={stats.topDemarcheurs} layout="vertical">
                      <CartesianGrid
                        strokeDasharray="3 3"
                        stroke="hsl(var(--border))"
                      />
                      <XAxis
                        type="number"
                        tick={{
                          fontSize: 11,
                          fill: "hsl(var(--muted-foreground))",
                        }}
                      />
                      <YAxis
                        dataKey="nom"
                        type="category"
                        width={110}
                        tick={{
                          fontSize: 10,
                          fill: "hsl(var(--muted-foreground))",
                        }}
                      />
                      <Tooltip
                        formatter={(v?: number) => formatCFA(v ?? 0)}
                        contentStyle={{
                          borderRadius: 8,
                          border: "1px solid hsl(var(--border))",
                          background: "hsl(var(--card))",
                        }}
                      />
                      <Bar
                        dataKey="commissions"
                        fill="#0B4F8A"
                        name="Commissions"
                        radius={[0, 4, 4, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}
          </div>

          <div className="rounded-xl border border-border bg-card p-5">
            <h3 className="text-sm font-semibold text-foreground mb-4">
              Rapports disponibles
            </h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {[
                {
                  titre: "Rapport mensuel - Janvier 2025",
                  type: "Mensuel",
                  mod: "all",
                },
                {
                  titre: "Performance demarcheurs Q4 2024",
                  type: "Trimestriel",
                  mod: "clients",
                },
                {
                  titre: "Bilan financier 2024",
                  type: "Annuel",
                  mod: "finances",
                },
                {
                  titre: "Analyse marketing - Decembre",
                  type: "Mensuel",
                  mod: "marketing",
                },
                {
                  titre: "Inventaire biens immobiliers",
                  type: "Personnalise",
                  mod: "biens",
                },
                {
                  titre: "Suivi chantiers en cours",
                  type: "Hebdomadaire",
                  mod: "all",
                },
              ]
                .filter(
                  (r) =>
                    module === "all" || r.mod === module || r.mod === "all",
                )
                .map((r, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-3 rounded-lg border border-border p-3 hover:bg-muted/30 transition-colors cursor-pointer"
                    onClick={handleExportPDF}
                  >
                    <FileBarChart className="h-8 w-8 shrink-0 text-primary" />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-foreground truncate">
                        {r.titre}
                      </p>
                      <p className="text-xs text-muted-foreground">{r.type}</p>
                    </div>
                    <Download className="h-4 w-4 shrink-0 text-muted-foreground" />
                  </div>
                ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default ReportingPage;
