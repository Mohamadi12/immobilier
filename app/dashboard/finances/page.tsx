"use client";

import { useState } from "react";
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  ArrowUpRight,
  ArrowDownLeft,
  Search,
  Plus,
  Download,
  Pencil,
  Trash2,
} from "lucide-react";
import {
  useTransactions,
  useFinanceSummary,
  useAddTransaction,
  useUpdateTransaction,
  useDeleteTransaction,
} from "@/hooks/use-api";
import {
  formatCFA,
  formatDate,
  getStatutColor,
  getStatutLabel,
} from "@/lib/format";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { generateCSVExport } from "@/lib/export-utils";
import type { Transaction } from "@/lib/types";
import TableSkeleton from "@/components/shared/table-skeleton";

const COLORS = [
  "#0B4F8A",
  "#D42E2E",
  "#0d9488",
  "#eab308",
  "#8b5cf6",
  "#f97316",
];

const TransactionDialog = ({
  transaction,
  onClose,
}: {
  transaction?: Transaction;
  onClose: () => void;
}) => {
  const addMutation = useAddTransaction();
  const updateMutation = useUpdateTransaction();
  const isEdit = !!transaction;

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);

    // Définir les types valides
    type ValidType = "revenu" | "depense";
    type ValidCategory =
      | "vente"
      | "location"
      | "commission"
      | "consultation"
      | "autre"
      | "salaire"
      | "loyer"
      | "transport"
      | "marketing"
      | "juridique"
      | "materiel";
    type ValidPaymentMode = "espece" | "virement" | "cheque" | "mobile_money";
    type ValidStatus = "effectue" | "en_attente" | "annule";

    const typeValue = fd.get("type") as string;
    const categorieValue = fd.get("categorie") as string;
    const modePaiementValue = fd.get("modePaiement") as string;

    // Validation
    if (typeValue !== "revenu" && typeValue !== "depense") {
      toast.error("Type de transaction invalide");
      return;
    }

    const validCategories: ValidCategory[] = [
      "vente",
      "location",
      "commission",
      "consultation",
      "autre",
      "salaire",
      "loyer",
      "transport",
      "marketing",
      "juridique",
      "materiel",
    ];

    if (!validCategories.includes(categorieValue as ValidCategory)) {
      toast.error("Catégorie invalide");
      return;
    }

    const validPaymentModes: ValidPaymentMode[] = [
      "espece",
      "virement",
      "cheque",
      "mobile_money",
    ];
    if (!validPaymentModes.includes(modePaiementValue as ValidPaymentMode)) {
      toast.error("Mode de paiement invalide");
      return;
    }

    const data = {
      type: typeValue as ValidType,
      montant: Number(fd.get("montant")),
      categorie: categorieValue as ValidCategory,
      modePaiement: modePaiementValue as ValidPaymentMode,
      description: fd.get("description") as string,
      statut: "effectue" as ValidStatus, // Changé de "valide" à "effectue"
      date: new Date().toISOString(), // Ajout de la date requise
    };

    if (isEdit) {
      updateMutation.mutate(
        { id: transaction.id, ...data },
        {
          onSuccess: () => {
            toast.success("Transaction modifiée");
            onClose();
          },
          onError: () => toast.error("Erreur lors de la modification"),
        },
      );
    } else {
      addMutation.mutate(data, {
        onSuccess: () => {
          toast.success("Transaction ajoutée");
          onClose();
        },
        onError: () => toast.error("Erreur lors de l'ajout"),
      });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4 mt-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col gap-2">
          <Label>Type</Label>
          <Select name="type" defaultValue={transaction?.type || "revenu"}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="revenu">Revenu</SelectItem>
              <SelectItem value="depense">Depense</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="flex flex-col gap-2">
          <Label>Montant (FCFA)</Label>
          <Input
            name="montant"
            type="number"
            defaultValue={transaction?.montant}
            placeholder="5000000"
            required
          />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col gap-2">
          <Label>Categorie</Label>
          <Select name="categorie" defaultValue={transaction?.categorie || ""}>
            <SelectTrigger>
              <SelectValue placeholder="Categorie" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="vente">Vente</SelectItem>
              <SelectItem value="location">Location</SelectItem>
              <SelectItem value="commission">Commission</SelectItem>
              <SelectItem value="salaire">Salaire</SelectItem>
              <SelectItem value="marketing">Marketing</SelectItem>
              <SelectItem value="autre">Autre</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="flex flex-col gap-2">
          <Label>Mode de paiement</Label>
          <Select
            name="modePaiement"
            defaultValue={transaction?.modePaiement || ""}
          >
            <SelectTrigger>
              <SelectValue placeholder="Mode" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="espece">Espece</SelectItem>
              <SelectItem value="virement">Virement</SelectItem>
              <SelectItem value="cheque">Cheque</SelectItem>
              <SelectItem value="mobile_money">Mobile Money</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <Label>Description</Label>
        <Input
          name="description"
          defaultValue={transaction?.description}
          placeholder="Description de la transaction..."
          required
        />
      </div>
      <div className="flex justify-end gap-3 pt-2">
        <Button type="button" variant="outline" onClick={onClose}>
          Annuler
        </Button>
        <Button
          type="submit"
          disabled={addMutation.isPending || updateMutation.isPending}
        >
          {isEdit ? "Modifier" : "Enregistrer"}
        </Button>
      </div>
    </form>
  );
};

const FinancesPage = () => {
  const [typeFilter, setTypeFilter] = useState<string>("");
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editTx, setEditTx] = useState<Transaction | undefined>();
  const { data: transactions, isLoading: loadingTx } = useTransactions({
    type: typeFilter || undefined,
    search: search || undefined,
  });
  const { data: summary, isLoading: loadingSum } = useFinanceSummary();
  const deleteMutation = useDeleteTransaction();
  const isLoading = loadingTx || loadingSum;

  function handleDelete(id: string) {
    if (!confirm("Supprimer cette transaction ?")) return;
    deleteMutation.mutate(id, {
      onSuccess: () => toast.success("Transaction supprimee"),
      onError: () => toast.error("Erreur"),
    });
  }

  function handleExport() {
    const rows = transactions || [];
    generateCSVExport(
      [
        "Type",
        "Description",
        "Categorie",
        "Montant (FCFA)",
        "Mode de paiement",
        "Date",
        "Statut",
      ],
      rows.map((t) => [
        t.type === "revenu" ? "Revenu" : "Depense",
        t.description,
        t.categorie,
        String(t.montant),
        t.modePaiement.replace("_", " "),
        t.date,
        t.statut,
      ]),
      "finances-immo-experts.csv",
    );
    toast.success("Export CSV telecharge");
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground text-balance">
            Finances & Comptabilite
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Tresorerie, revenus, depenses et rapports financiers
          </p>
        </div>
        <div className="flex gap-2 mt-3 sm:mt-0">
          <Button variant="outline" className="gap-2" onClick={handleExport}>
            <Download className="h-4 w-4" />
            Export CSV
          </Button>
          <Dialog
            open={dialogOpen}
            onOpenChange={(o) => {
              setDialogOpen(o);
              if (!o) setEditTx(undefined);
            }}
          >
            <DialogTrigger asChild>
              <Button className="gap-2">
                <Plus className="h-4 w-4" />
                Nouvelle transaction
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-lg">
              <DialogHeader>
                <DialogTitle>
                  {editTx ? "Modifier la transaction" : "Nouvelle transaction"}
                </DialogTitle>
              </DialogHeader>
              <TransactionDialog
                transaction={editTx}
                onClose={() => {
                  setDialogOpen(false);
                  setEditTx(undefined);
                }}
              />
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {isLoading ? (
        <TableSkeleton rows={6} cols={4} />
      ) : (
        <>
          {summary && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="rounded-xl border border-border bg-card p-4 sm:p-5 overflow-hidden">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700">
                    <TrendingUp className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs text-muted-foreground sm:text-sm">
                      Total Revenus
                    </p>
                    <p className="text-sm font-bold text-foreground truncate sm:text-lg">
                      {formatCFA(summary.totalRevenus)}
                    </p>
                  </div>
                </div>
              </div>
              <div className="rounded-xl border border-border bg-card p-4 sm:p-5 overflow-hidden">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-red-100 text-red-700">
                    <TrendingDown className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs text-muted-foreground sm:text-sm">
                      Total Depenses
                    </p>
                    <p className="text-sm font-bold text-foreground truncate sm:text-lg">
                      {formatCFA(summary.totalDepenses)}
                    </p>
                  </div>
                </div>
              </div>
              <div className="rounded-xl border border-border bg-card p-4 sm:p-5 overflow-hidden">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-100 text-blue-700">
                    <Wallet className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs text-muted-foreground sm:text-sm">
                      Solde
                    </p>
                    <p
                      className={cn(
                        "text-sm font-bold truncate sm:text-lg",
                        summary.solde >= 0
                          ? "text-emerald-600"
                          : "text-red-600",
                      )}
                    >
                      {formatCFA(summary.solde)}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
          {summary && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <div className="rounded-xl border border-border bg-card p-5">
                <h3 className="text-sm font-semibold text-foreground mb-4">
                  Revenus vs Depenses par mois
                </h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={summary.revenusParMois.map((r, i) => ({
                        mois: r.mois,
                        revenus: r.montant,
                        depenses: summary.depensesParMois[i]?.montant || 0,
                      }))}
                    >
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
                      <Bar
                        dataKey="revenus"
                        fill="#0B4F8A"
                        name="Revenus"
                        radius={[4, 4, 0, 0]}
                      />
                      <Bar
                        dataKey="depenses"
                        fill="#D42E2E"
                        name="Depenses"
                        radius={[4, 4, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
              <div className="rounded-xl border border-border bg-card p-5">
                <h3 className="text-sm font-semibold text-foreground mb-4">
                  Revenus par categorie
                </h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={summary.revenusParCategorie}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={90}
                        dataKey="montant"
                        nameKey="categorie"
                        label={(entry: any) => {
                          const percent = entry.percent || 0;
                          return `${entry.categorie} ${(percent * 100).toFixed(0)}%`;
                        }}
                      >
                        {summary.revenusParCategorie.map((_, i) => (
                          <Cell key={i} fill={COLORS[i % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip
                        formatter={(value?: number) => formatCFA(value ?? 0)}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          )}
          <div>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center mb-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Rechercher une transaction..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Select
                value={typeFilter}
                onValueChange={(v) => setTypeFilter(v === "all" ? "" : v)}
              >
                <SelectTrigger className="w-36">
                  <SelectValue placeholder="Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous</SelectItem>
                  <SelectItem value="revenu">Revenus</SelectItem>
                  <SelectItem value="depense">Depenses</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="rounded-xl border border-border bg-card overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border bg-muted/30">
                      <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                        Type
                      </th>
                      <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                        Description
                      </th>
                      <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                        Categorie
                      </th>
                      <th className="px-4 py-3 text-right font-medium text-muted-foreground">
                        Montant
                      </th>
                      <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                        Paiement
                      </th>
                      <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                        Statut
                      </th>
                      <th className="px-4 py-3 text-right font-medium text-muted-foreground">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {transactions?.map((tx) => (
                      <tr
                        key={tx.id}
                        className="border-b border-border/50 last:border-0 hover:bg-muted/30 transition-colors"
                      >
                        <td className="px-4 py-3">
                          {tx.type === "revenu" ? (
                            <ArrowUpRight className="h-4 w-4 text-emerald-600" />
                          ) : (
                            <ArrowDownLeft className="h-4 w-4 text-red-600" />
                          )}
                        </td>
                        <td className="px-4 py-3 font-medium text-foreground">
                          {tx.description}
                        </td>
                        <td className="px-4 py-3 text-muted-foreground capitalize">
                          {tx.categorie}
                        </td>
                        <td
                          className={cn(
                            "px-4 py-3 text-right font-medium whitespace-nowrap",
                            tx.type === "revenu"
                              ? "text-emerald-600"
                              : "text-red-600",
                          )}
                        >
                          {tx.type === "revenu" ? "+" : "-"}
                          {formatCFA(tx.montant)}
                        </td>
                        <td className="px-4 py-3 text-xs text-muted-foreground capitalize">
                          {tx.modePaiement.replace("_", " ")}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={cn(
                              "rounded-full px-2 py-0.5 text-xs font-medium",
                              getStatutColor(tx.statut),
                            )}
                          >
                            {getStatutLabel(tx.statut)}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="flex items-center justify-end gap-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7"
                              onClick={() => {
                                setEditTx(tx);
                                setDialogOpen(true);
                              }}
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7 text-destructive hover:text-destructive"
                              onClick={() => handleDelete(tx.id)}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default FinancesPage;
