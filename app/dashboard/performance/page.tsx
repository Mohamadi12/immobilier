"use client";

import { Trophy, TrendingUp, Target, Award } from "lucide-react";
import { usePerformance, useClassement } from "@/hooks/use-api";
import { formatCFA } from "@/lib/format";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { cn } from "@/lib/utils";
import PageHeader from "@/components/shared/page-header";
import TableSkeleton from "@/components/shared/table-skeleton";

const medalColors = [
  "bg-amber-400 text-amber-900",
  "bg-neutral-300 text-neutral-700",
  "bg-orange-400 text-orange-900",
];

const PerformancePage = () => {
  const { data: performances, isLoading: loadingPerf } = usePerformance();
  const { data: classement, isLoading: loadingClass } = useClassement();

  const isLoading = loadingPerf || loadingClass;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Performance Demarcheurs"
        description="Suivi des performances et classement des demarcheurs"
      />

      {isLoading ? (
        <TableSkeleton rows={6} cols={5} />
      ) : (
        <>
          {/* Podium */}
          {classement && classement.length >= 3 && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              {[classement[1], classement[0], classement[2]].map((c, i) => {
                const place = i === 0 ? 2 : i === 1 ? 1 : 3;
                return (
                  <div
                    key={c.demarcheurId}
                    className={cn(
                      "flex flex-col items-center rounded-xl border border-border bg-card p-6 transition-all hover:shadow-lg",
                      place === 1 &&
                        "sm:order-first sm:-mt-4 sm:pb-8 border-primary/30",
                    )}
                  >
                    <div
                      className={cn(
                        "flex h-12 w-12 items-center justify-center rounded-full text-lg font-bold",
                        medalColors[place - 1],
                      )}
                    >
                      {place}
                    </div>
                    <h3 className="mt-3 text-sm font-bold text-foreground text-center">
                      {c.demarcheurNom}
                    </h3>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Score: {c.score}/100
                    </p>
                    <div className="mt-3 flex items-center gap-4 text-center">
                      <div>
                        <p className="text-lg font-bold text-foreground">
                          {c.ventes}
                        </p>
                        <p className="text-xs text-muted-foreground">Ventes</p>
                      </div>
                      <div className="min-w-0 overflow-hidden">
                        <p className="text-sm font-bold text-primary truncate sm:text-base">
                          {formatCFA(c.commissions).replace(" FCFA", "")}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Commissions
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Classement Table */}
          <div className="rounded-xl border border-border bg-card overflow-hidden">
            <div className="border-b border-border px-5 py-3">
              <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
                <Trophy className="h-4 w-4 text-primary" />
                Classement general
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/30">
                    <th className="px-5 py-3 text-left font-medium text-muted-foreground">
                      Rang
                    </th>
                    <th className="px-5 py-3 text-left font-medium text-muted-foreground">
                      Demarcheur
                    </th>
                    <th className="px-5 py-3 text-right font-medium text-muted-foreground">
                      Score
                    </th>
                    <th className="px-5 py-3 text-right font-medium text-muted-foreground">
                      Biens
                    </th>
                    <th className="px-5 py-3 text-right font-medium text-muted-foreground">
                      Ventes
                    </th>
                    <th className="px-5 py-3 text-right font-medium text-muted-foreground">
                      Commissions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {classement?.map((c) => (
                    <tr
                      key={c.demarcheurId}
                      className="border-b border-border/50 last:border-0 hover:bg-muted/30 transition-colors"
                    >
                      <td className="px-5 py-3">
                        <span
                          className={cn(
                            "inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold",
                            c.rang <= 3
                              ? medalColors[c.rang - 1]
                              : "bg-muted text-muted-foreground",
                          )}
                        >
                          {c.rang}
                        </span>
                      </td>
                      <td className="px-5 py-3 font-medium text-foreground">
                        {c.demarcheurNom}
                      </td>
                      <td className="px-5 py-3 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <div className="h-1.5 w-16 rounded-full bg-muted">
                            <div
                              className="h-1.5 rounded-full bg-primary"
                              style={{ width: `${c.score}%` }}
                            />
                          </div>
                          <span className="text-foreground font-medium">
                            {c.score}
                          </span>
                        </div>
                      </td>
                      <td className="px-5 py-3 text-right text-muted-foreground">
                        {c.biensApportes}
                      </td>
                      <td className="px-5 py-3 text-right text-foreground font-medium">
                        {c.ventes}
                      </td>
                      <td className="px-5 py-3 text-right text-primary font-medium whitespace-nowrap">
                        {formatCFA(c.commissions)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Performance chart */}
          {performances && performances.length > 0 && (
            <div className="rounded-xl border border-border bg-card p-5">
              <h3 className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-primary" />
                Performances Janvier 2025
              </h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={performances.filter((p) => p.mois === "Jan 2025")}
                    margin={{ top: 5, right: 10, left: 0, bottom: 5 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="hsl(var(--border))"
                    />
                    <XAxis
                      dataKey="demarcheurNom"
                      tick={{
                        fontSize: 11,
                        fill: "hsl(var(--muted-foreground))",
                      }}
                    />
                    <YAxis
                      tick={{
                        fontSize: 12,
                        fill: "hsl(var(--muted-foreground))",
                      }}
                    />
                    <Tooltip
                      contentStyle={{
                        borderRadius: "8px",
                        border: "1px solid hsl(var(--border))",
                        backgroundColor: "hsl(var(--card))",
                      }}
                    />
                    <Bar
                      dataKey="ventes"
                      fill="#0B4F8A"
                      name="Ventes"
                      radius={[4, 4, 0, 0]}
                    />
                    <Bar
                      dataKey="biensApportes"
                      fill="#D42E2E"
                      name="Biens apportes"
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {/* KPIs */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="flex items-center gap-3 rounded-xl border border-border bg-card p-4 sm:p-5 overflow-hidden">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Target className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <p className="text-xs text-muted-foreground sm:text-sm">
                  Taux conversion moyen
                </p>
                <p className="text-base font-bold text-foreground sm:text-lg">
                  {performances
                    ? (
                        performances
                          .filter((p) => p.mois === "Jan 2025")
                          .reduce((a, b) => a + b.tauxConversion, 0) /
                        Math.max(
                          1,
                          performances.filter((p) => p.mois === "Jan 2025")
                            .length,
                        )
                      ).toFixed(1)
                    : 0}
                  %
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-xl border border-border bg-card p-4 sm:p-5 overflow-hidden">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Award className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <p className="text-xs text-muted-foreground sm:text-sm">
                  Total commissions Jan
                </p>
                <p className="text-sm font-bold text-primary truncate sm:text-base">
                  {performances
                    ? formatCFA(
                        performances
                          .filter((p) => p.mois === "Jan 2025")
                          .reduce((a, b) => a + b.commissions, 0),
                      )
                    : "0 FCFA"}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-xl border border-border bg-card p-4 sm:p-5 overflow-hidden">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <TrendingUp className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <p className="text-xs text-muted-foreground sm:text-sm">
                  CA total Jan
                </p>
                <p className="text-sm font-bold text-foreground truncate sm:text-base">
                  {performances
                    ? formatCFA(
                        performances
                          .filter((p) => p.mois === "Jan 2025")
                          .reduce((a, b) => a + b.chiffreAffaires, 0),
                      )
                    : "0 FCFA"}
                </p>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default PerformancePage;
