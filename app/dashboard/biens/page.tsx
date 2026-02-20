"use client";

import { useState } from "react";
import Link from "next/link";
import { Building2, MapPin, Eye, Filter, Search } from "lucide-react";
import { useBiens } from "@/hooks/use-api";
import { formatCFA } from "@/lib/format";
import { getStatutColor, getStatutLabel } from "@/lib/format";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import AddBienDialog from "@/components/forms/add-bien-dialog";
import TableSkeleton from "@/components/shared/table-skeleton";

const BiensPage = () => {
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>("");
  const [statutFilter, setStatutFilter] = useState<string>("");
  const [transactionFilter, setTransactionFilter] = useState<string>("");

  const { data: biens, isLoading } = useBiens({
    search: search || undefined,
    type: typeFilter || undefined,
    statut: statutFilter || undefined,
    transaction: transactionFilter || undefined,
  });

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground text-balance">
            Biens Immobiliers
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {biens?.length || 0} biens dans le catalogue
          </p>
        </div>
        <AddBienDialog />
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Rechercher par titre, reference, quartier..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          <Select
            value={typeFilter}
            onValueChange={(v) => setTypeFilter(v === "all" ? "" : v)}
          >
            <SelectTrigger className="w-full sm:w-40">
              <Filter className="mr-2 h-4 w-4 shrink-0" />
              <SelectValue placeholder="Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tous les types</SelectItem>
              <SelectItem value="terrain">Terrain</SelectItem>
              <SelectItem value="maison">Maison</SelectItem>
              <SelectItem value="villa">Villa</SelectItem>
              <SelectItem value="duplex">Duplex</SelectItem>
              <SelectItem value="appartement">Appartement</SelectItem>
              <SelectItem value="immeuble">Immeuble</SelectItem>
              <SelectItem value="bureau">Bureau</SelectItem>
            </SelectContent>
          </Select>
          <Select
            value={statutFilter}
            onValueChange={(v) => setStatutFilter(v === "all" ? "" : v)}
          >
            <SelectTrigger className="w-full sm:w-44">
              <SelectValue placeholder="Statut" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tous les statuts</SelectItem>
              <SelectItem value="disponible">Disponible</SelectItem>
              <SelectItem value="en_negociation">En negociation</SelectItem>
              <SelectItem value="reserve">Reserve</SelectItem>
              <SelectItem value="vendu">Vendu</SelectItem>
              <SelectItem value="loue">Loue</SelectItem>
            </SelectContent>
          </Select>
          <Select
            value={transactionFilter}
            onValueChange={(v) => setTransactionFilter(v === "all" ? "" : v)}
          >
            <SelectTrigger className="w-full sm:w-36">
              <SelectValue placeholder="Transaction" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Toutes</SelectItem>
              <SelectItem value="vente">Vente</SelectItem>
              <SelectItem value="location">Location</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Biens Grid */}
      {isLoading ? (
        <TableSkeleton rows={6} cols={5} />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {biens?.map((bien) => (
            <Link
              key={bien.id}
              href={`/dashboard/biens/${bien.id}`}
              className="group rounded-xl border border-border bg-card p-5 transition-all hover:shadow-lg hover:shadow-primary/5 hover:-translate-y-0.5"
            >
              <div className="flex items-start justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Building2 className="h-5 w-5" />
                </div>
                <span
                  className={cn(
                    "rounded-full px-2.5 py-0.5 text-xs font-medium",
                    getStatutColor(bien.statut),
                  )}
                >
                  {getStatutLabel(bien.statut)}
                </span>
              </div>
              <h3 className="mt-3 text-sm font-semibold text-foreground line-clamp-1 group-hover:text-primary transition-colors">
                {bien.titre}
              </h3>
              <p className="mt-1 text-xs text-muted-foreground">
                {bien.reference}
              </p>
              <div className="mt-3 flex items-center gap-1 text-xs text-muted-foreground">
                <MapPin className="h-3 w-3" />
                <span>
                  {bien.localisation.quartier}, {bien.localisation.ville}
                </span>
              </div>
              <div className="mt-3 flex items-center justify-between border-t border-border/50 pt-3 gap-2">
                <span className="text-xs font-bold text-primary sm:text-sm min-w-0 truncate">
                  {formatCFA(bien.prix)}
                  {bien.transaction === "location" && (
                    <span className="text-xs font-normal text-muted-foreground">
                      /mois
                    </span>
                  )}
                </span>
                <span className="shrink-0 text-xs text-muted-foreground">
                  {bien.superficie} m2
                </span>
              </div>
              <div className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
                <span className="rounded bg-muted px-1.5 py-0.5 capitalize">
                  {bien.type}
                </span>
                <span className="rounded bg-muted px-1.5 py-0.5 capitalize">
                  {bien.transaction}
                </span>
                {bien.caracteristiques.chambres && (
                  <span className="rounded bg-muted px-1.5 py-0.5">
                    {bien.caracteristiques.chambres} ch.
                  </span>
                )}
              </div>
            </Link>
          ))}
        </div>
      )}

      {biens && biens.length === 0 && (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-card py-16">
          <Eye className="h-10 w-10 text-muted-foreground" />
          <p className="mt-3 text-sm font-medium text-muted-foreground">
            Aucun bien ne correspond a vos criteres
          </p>
        </div>
      )}
    </div>
  );
};

export default BiensPage;
