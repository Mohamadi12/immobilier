"use client";

import { useState } from "react";
import Link from "next/link";
import { Search, Star, Phone, Mail, MapPin, UserSearch } from "lucide-react";
import { useDemarcheurs } from "@/hooks/use-api";
import { formatCFA, getStatutColor, getStatutLabel } from "@/lib/format";
import { AddDemarcheurDialog } from "@/components/forms/add-demarcheur-dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import TableSkeleton from "@/components/shared/table-skeleton";

const DemarcheursPage = () => {
  const [search, setSearch] = useState("");
  const [statutFilter, setStatutFilter] = useState<string>("");

  const { data: demarcheurs, isLoading } = useDemarcheurs({
    search: search || undefined,
    statut: statutFilter || undefined,
  });

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground text-balance">
            Demarcheurs
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {demarcheurs?.length || 0} demarcheurs enregistres
          </p>
        </div>
        <AddDemarcheurDialog />
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Rechercher par nom, zone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select
          value={statutFilter}
          onValueChange={(v) => setStatutFilter(v === "all" ? "" : v)}
        >
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Statut" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tous</SelectItem>
            <SelectItem value="actif">Actif</SelectItem>
            <SelectItem value="inactif">Inactif</SelectItem>
            <SelectItem value="suspendu">Suspendu</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Demarcheurs Grid */}
      {isLoading ? (
        <TableSkeleton rows={4} cols={4} />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {demarcheurs?.map((d) => (
            <Link
              key={d.id}
              href={`/dashboard/demarcheurs/${d.id}`}
              className="group rounded-xl border border-border bg-card p-5 transition-all hover:shadow-lg hover:shadow-primary/5 hover:-translate-y-0.5"
            >
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary font-bold text-lg">
                  {d.prenom[0]}
                  {d.nom[0]}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors truncate">
                      {d.prenom} {d.nom}
                    </h3>
                    <span
                      className={cn(
                        "shrink-0 rounded-full px-2 py-0.5 text-xs font-medium",
                        getStatutColor(d.statut),
                      )}
                    >
                      {getStatutLabel(d.statut)}
                    </span>
                  </div>
                  <div className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                    <MapPin className="h-3 w-3" />
                    <span>{d.zone}</span>
                  </div>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                <div className="rounded-lg bg-muted/50 p-2">
                  <p className="text-base font-bold text-foreground sm:text-lg">
                    {d.biensApportes}
                  </p>
                  <p className="text-xs text-muted-foreground">Biens</p>
                </div>
                <div className="rounded-lg bg-muted/50 p-2">
                  <p className="text-base font-bold text-foreground sm:text-lg">
                    {d.ventesRealisees}
                  </p>
                  <p className="text-xs text-muted-foreground">Ventes</p>
                </div>
                <div className="rounded-lg bg-muted/50 p-2 overflow-hidden">
                  <p className="text-xs font-bold text-primary sm:text-sm truncate">
                    {formatCFA(d.commissionsGagnees).replace(" FCFA", "")}
                  </p>
                  <p className="text-xs text-muted-foreground">Commissions</p>
                </div>
              </div>

              <div className="mt-3 flex items-center justify-between border-t border-border/50 pt-3">
                <div className="flex items-center gap-1">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  <span className="text-sm font-medium text-foreground">
                    {d.note}
                  </span>
                  <span className="text-xs text-muted-foreground">/5</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="h-3.5 w-3.5 text-muted-foreground" />
                  {d.email && (
                    <Mail className="h-3.5 w-3.5 text-muted-foreground" />
                  )}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      {demarcheurs && demarcheurs.length === 0 && (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-card py-16">
          <UserSearch className="h-10 w-10 text-muted-foreground" />
          <p className="mt-3 text-sm font-medium text-muted-foreground">
            Aucun demarcheur trouve
          </p>
        </div>
      )}
    </div>
  );
};

export default DemarcheursPage;
