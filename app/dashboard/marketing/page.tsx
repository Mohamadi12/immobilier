"use client";

import { useState } from "react";
import {
  Target,
  TrendingUp,
  DollarSign,
  Plus,
  BarChart3,
  Pencil,
  Trash2,
} from "lucide-react";
import {
  useCampagnes,
  useAddCampagne,
  useUpdateCampagne,
  useDeleteCampagne,
} from "@/hooks/use-api";
import {
  formatCFA,
  getStatutColor,
  getStatutLabel,
} from "@/lib/format";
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
import { Input } from "@/components/ui/input";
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
import type { Campagne } from "@/lib/types";
import TableSkeleton from "@/components/shared/table-skeleton";

const CANAL_COLORS: Record<string, string> = {
  facebook: "#1877F2",
  instagram: "#E4405F",
  whatsapp: "#25D366",
  site_web: "#0B4F8A",
  panneau: "#eab308",
  radio: "#8b5cf6",
  bouche_a_oreille: "#0d9488",
};

const CampagneDialog = ({
  campagne,
  onClose,
}: {
  campagne?: Campagne;
  onClose: () => void;
}) => {
  const addMutation = useAddCampagne();
  const updateMutation = useUpdateCampagne();
  const isEdit = !!campagne;

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);

    // Définir les types valides
    type ValidCanal =
      | "facebook"
      | "instagram"
      | "whatsapp"
      | "site_web"
      | "panneau"
      | "radio"
      | "tv"
      | "bouche_a_oreille";
    type ValidStatut = "planifiee" | "active" | "terminee" | "annulee";

    // Récupérer les valeurs
    const canalValue = fd.get("canal") as string;
    const statutValue = isEdit ? (fd.get("statut") as string) : "planifiee";

    // Valider le canal
    const validCanals: ValidCanal[] = [
      "facebook",
      "instagram",
      "whatsapp",
      "site_web",
      "panneau",
      "radio",
      "tv",
      "bouche_a_oreille",
    ];

    if (!validCanals.includes(canalValue as ValidCanal)) {
      toast.error("Canal de marketing invalide");
      return;
    }

    // Valider le statut (seulement si en édition)
    if (isEdit) {
      const validStatuts: ValidStatut[] = [
        "planifiee",
        "active",
        "terminee",
        "annulee",
      ];
      if (!validStatuts.includes(statutValue as ValidStatut)) {
        toast.error("Statut de campagne invalide");
        return;
      }
    }

    const data = {
      nom: fd.get("nom") as string,
      canal: canalValue as ValidCanal,
      budget: Number(fd.get("budget")),
      dateDebut: fd.get("dateDebut") as string,
      dateFin: fd.get("dateFin") as string,
      statut: (isEdit ? statutValue : "planifiee") as ValidStatut,
      // Valeurs par défaut pour les champs requis non inclus dans le formulaire
      depense: campagne?.depense || 0,
      leadsGeneres: campagne?.leadsGeneres || 0,
      ventesResultantes: campagne?.ventesResultantes || 0,
      roi: campagne?.roi || 0,
    };

    if (isEdit) {
      updateMutation.mutate(
        { id: campagne.id, ...data },
        {
          onSuccess: () => {
            toast.success("Campagne modifiée");
            onClose();
          },
          onError: () => toast.error("Erreur lors de la modification"),
        },
      );
    } else {
      addMutation.mutate(data, {
        onSuccess: () => {
          toast.success("Campagne créée");
          onClose();
        },
        onError: () => toast.error("Erreur lors de la création"),
      });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4 mt-4">
      <div className="flex flex-col gap-2">
        <Label>Nom de la campagne</Label>
        <Input
          name="nom"
          defaultValue={campagne?.nom}
          placeholder="Campagne Ouaga 2000"
          required
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col gap-2">
          <Label>Canal</Label>
          <Select name="canal" defaultValue={campagne?.canal || ""}>
            <SelectTrigger>
              <SelectValue placeholder="Canal" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="facebook">Facebook</SelectItem>
              <SelectItem value="instagram">Instagram</SelectItem>
              <SelectItem value="whatsapp">WhatsApp</SelectItem>
              <SelectItem value="site_web">Site web</SelectItem>
              <SelectItem value="panneau">Panneau</SelectItem>
              <SelectItem value="radio">Radio</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="flex flex-col gap-2">
          <Label>Budget (FCFA)</Label>
          <Input
            name="budget"
            type="number"
            defaultValue={campagne?.budget}
            placeholder="500000"
            required
          />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col gap-2">
          <Label>Date debut</Label>
          <Input
            name="dateDebut"
            type="date"
            defaultValue={campagne?.dateDebut?.split("T")[0]}
            required
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label>Date fin</Label>
          <Input
            name="dateFin"
            type="date"
            defaultValue={campagne?.dateFin?.split("T")[0]}
            required
          />
        </div>
      </div>
      {isEdit && (
        <div className="flex flex-col gap-2">
          <Label>Statut</Label>
          <Select name="statut" defaultValue={campagne?.statut}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="planifiee">Planifiee</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="terminee">Terminee</SelectItem>
            </SelectContent>
          </Select>
        </div>
      )}
      <div className="flex justify-end gap-3 pt-2">
        <Button type="button" variant="outline" onClick={onClose}>
          Annuler
        </Button>
        <Button
          type="submit"
          disabled={addMutation.isPending || updateMutation.isPending}
        >
          {isEdit ? "Modifier" : "Creer"}
        </Button>
      </div>
    </form>
  );
};

const MarketingPage = () => {
  const [canalFilter, setCanalFilter] = useState<string>("");
  const [statutFilter, setStatutFilter] = useState<string>("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editCamp, setEditCamp] = useState<Campagne | undefined>();
  const { data: campagnes, isLoading } = useCampagnes({
    canal: canalFilter || undefined,
    statut: statutFilter || undefined,
  });
  const deleteMutation = useDeleteCampagne();

  const totalBudget = campagnes?.reduce((s, c) => s + c.budget, 0) || 0;
  const totalLeads = campagnes?.reduce((s, c) => s + c.leadsGeneres, 0) || 0;
  const totalVentes =
    campagnes?.reduce((s, c) => s + c.ventesResultantes, 0) || 0;
  const avgROI = campagnes?.length
    ? campagnes.reduce((s, c) => s + c.roi, 0) / campagnes.length
    : 0;

  const leadsParCanal = campagnes
    ? Object.entries(
        campagnes.reduce<Record<string, number>>((acc, c) => {
          acc[c.canal] = (acc[c.canal] || 0) + c.leadsGeneres;
          return acc;
        }, {}),
      ).map(([canal, leads]) => ({ canal, leads }))
    : [];

  const handleDelete = (id: string) => {
    if (!confirm("Supprimer cette campagne ?")) return;
    deleteMutation.mutate(id, {
      onSuccess: () => toast.success("Campagne supprimee"),
      onError: () => toast.error("Erreur"),
    });
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground text-balance">
            Marketing & Communication
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Campagnes, leads, ROI et performance des canaux
          </p>
        </div>
        <Dialog
          open={dialogOpen}
          onOpenChange={(o) => {
            setDialogOpen(o);
            if (!o) setEditCamp(undefined);
          }}
        >
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              Nouvelle campagne
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>
                {editCamp
                  ? "Modifier la campagne"
                  : "Nouvelle campagne marketing"}
              </DialogTitle>
            </DialogHeader>
            <CampagneDialog
              campagne={editCamp}
              onClose={() => {
                setDialogOpen(false);
                setEditCamp(undefined);
              }}
            />
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <TableSkeleton rows={4} cols={4} />
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
            <div className="rounded-xl border border-border bg-card p-3 sm:p-4 overflow-hidden">
              <div className="flex items-center gap-2 mb-2">
                <DollarSign className="h-4 w-4 shrink-0 text-primary" />
                <span className="text-xs text-muted-foreground">
                  Budget total
                </span>
              </div>
              <p className="text-sm font-bold text-foreground truncate sm:text-lg">
                {formatCFA(totalBudget)}
              </p>
            </div>
            <div className="rounded-xl border border-border bg-card p-3 sm:p-4">
              <div className="flex items-center gap-2 mb-2">
                <Target className="h-4 w-4 shrink-0 text-primary" />
                <span className="text-xs text-muted-foreground">
                  Leads generes
                </span>
              </div>
              <p className="text-lg font-bold text-foreground">{totalLeads}</p>
            </div>
            <div className="rounded-xl border border-border bg-card p-3 sm:p-4">
              <div className="flex items-center gap-2 mb-2">
                <TrendingUp className="h-4 w-4 shrink-0 text-emerald-600" />
                <span className="text-xs text-muted-foreground">Ventes</span>
              </div>
              <p className="text-lg font-bold text-foreground">{totalVentes}</p>
            </div>
            <div className="rounded-xl border border-border bg-card p-3 sm:p-4">
              <div className="flex items-center gap-2 mb-2">
                <BarChart3 className="h-4 w-4 shrink-0 text-primary" />
                <span className="text-xs text-muted-foreground">ROI moyen</span>
              </div>
              <p
                className={cn(
                  "text-lg font-bold",
                  avgROI >= 0 ? "text-emerald-600" : "text-red-600",
                )}
              >
                {avgROI.toFixed(0)}%
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="rounded-xl border border-border bg-card p-5">
              <h3 className="text-sm font-semibold text-foreground mb-4">
                Leads par canal
              </h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={leadsParCanal}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="hsl(var(--border))"
                    />
                    <XAxis
                      dataKey="canal"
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
                    <Bar dataKey="leads" name="Leads" radius={[4, 4, 0, 0]}>
                      {leadsParCanal.map((entry, i) => (
                        <Cell
                          key={i}
                          fill={CANAL_COLORS[entry.canal] || "#0B4F8A"}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
            <div className="rounded-xl border border-border bg-card p-5">
              <h3 className="text-sm font-semibold text-foreground mb-4">
                ROI par campagne
              </h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={campagnes} layout="vertical">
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
                      tickFormatter={(v) => `${v}%`}
                    />
                    <YAxis
                      dataKey="nom"
                      type="category"
                      width={120}
                      tick={{
                        fontSize: 10,
                        fill: "hsl(var(--muted-foreground))",
                      }}
                    />
                    <Tooltip
                      formatter={(v?: number) => `${v ?? 0}%`}
                      contentStyle={{
                        borderRadius: 8,
                        border: "1px solid hsl(var(--border))",
                        background: "hsl(var(--card))",
                      }}
                    />
                    <Bar dataKey="roi" name="ROI" radius={[0, 4, 4, 0]}>
                      {campagnes?.map((c, i) => (
                        <Cell
                          key={i}
                          fill={c.roi >= 0 ? "#0B4F8A" : "#D42E2E"}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="flex gap-2 flex-wrap">
            <Select
              value={canalFilter}
              onValueChange={(v) => setCanalFilter(v === "all" ? "" : v)}
            >
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Canal" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous les canaux</SelectItem>
                <SelectItem value="facebook">Facebook</SelectItem>
                <SelectItem value="instagram">Instagram</SelectItem>
                <SelectItem value="whatsapp">WhatsApp</SelectItem>
                <SelectItem value="site_web">Site web</SelectItem>
                <SelectItem value="panneau">Panneau</SelectItem>
              </SelectContent>
            </Select>
            <Select
              value={statutFilter}
              onValueChange={(v) => setStatutFilter(v === "all" ? "" : v)}
            >
              <SelectTrigger className="w-36">
                <SelectValue placeholder="Statut" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="planifiee">Planifiee</SelectItem>
                <SelectItem value="terminee">Terminee</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="rounded-xl border border-border bg-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/30">
                    <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                      Campagne
                    </th>
                    <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                      Canal
                    </th>
                    <th className="px-4 py-3 text-right font-medium text-muted-foreground">
                      Budget
                    </th>
                    <th className="px-4 py-3 text-right font-medium text-muted-foreground">
                      Leads
                    </th>
                    <th className="px-4 py-3 text-right font-medium text-muted-foreground">
                      Ventes
                    </th>
                    <th className="px-4 py-3 text-right font-medium text-muted-foreground">
                      ROI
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
                  {campagnes?.map((c) => (
                    <tr
                      key={c.id}
                      className="border-b border-border/50 last:border-0 hover:bg-muted/30 transition-colors"
                    >
                      <td className="px-4 py-3 font-medium text-foreground max-w-[200px] truncate">
                        {c.nom}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span
                          className="rounded-full px-2 py-0.5 text-xs font-medium capitalize"
                          style={{
                            backgroundColor: `${CANAL_COLORS[c.canal] || "#0B4F8A"}20`,
                            color: CANAL_COLORS[c.canal] || "#0B4F8A",
                          }}
                        >
                          {c.canal.replace("_", " ")}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right text-muted-foreground whitespace-nowrap">
                        {formatCFA(c.budget)}
                      </td>
                      <td className="px-4 py-3 text-right font-medium text-foreground">
                        {c.leadsGeneres}
                      </td>
                      <td className="px-4 py-3 text-right font-medium text-foreground">
                        {c.ventesResultantes}
                      </td>
                      <td
                        className={cn(
                          "px-4 py-3 text-right font-medium",
                          c.roi >= 0 ? "text-emerald-600" : "text-red-600",
                        )}
                      >
                        {c.roi}%
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={cn(
                            "rounded-full px-2.5 py-0.5 text-xs font-medium",
                            getStatutColor(c.statut),
                          )}
                        >
                          {getStatutLabel(c.statut)}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7"
                            onClick={() => {
                              setEditCamp(c);
                              setDialogOpen(true);
                            }}
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 text-destructive hover:text-destructive"
                            onClick={() => handleDelete(c.id)}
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
        </>
      )}
    </div>
  );
};

export default MarketingPage;
