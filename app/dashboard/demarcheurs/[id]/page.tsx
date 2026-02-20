"use client";

import { use, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  MapPin,
  Phone,
  Mail,
  Star,
  Calendar,
  Pencil,
  Trash2,
} from "lucide-react";
import {
  useDemarcheur,
  useUpdateDemarcheur,
  useDeleteDemarcheur,
} from "@/hooks/use-api";
import {
  formatCFA,
  formatDate,
  getStatutColor,
  getStatutLabel,
} from "@/lib/format";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

const DemarcheurDetailPage = ({
  params,
}: {
  params: Promise<{ id: string }>;
}) => {
  const { id } = use(params);
  const router = useRouter();
  const { data: demarcheur, isLoading } = useDemarcheur(id);
  const updateDem = useUpdateDemarcheur();
  const deleteDem = useDeleteDemarcheur();
  const [editOpen, setEditOpen] = useState(false);
  const [editStatut, setEditStatut] = useState("");

  if (isLoading) {
    return (
      <div className="flex flex-col gap-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-48 rounded-xl" />
      </div>
    );
  }

  if (!demarcheur) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <p className="text-muted-foreground">Demarcheur non trouve</p>
        <Link
          href="/dashboard/demarcheurs"
          className="mt-4 text-primary underline"
        >
          Retour
        </Link>
      </div>
    );
  }

  const handleEditSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    updateDem.mutate(
      {
        id,
        nom: fd.get("nom") as string,
        prenom: fd.get("prenom") as string,
        telephone: fd.get("telephone") as string,
        email: (fd.get("email") as string) || undefined,
        zone: fd.get("zone") as string,
        statut: editStatut as any,
      },
      {
        onSuccess: () => {
          toast.success("Demarcheur modifie");
          setEditOpen(false);
        },
        onError: () => toast.error("Erreur lors de la modification"),
      },
    );
  };

  const handleDelete = () => {
    deleteDem.mutate(id, {
      onSuccess: () => {
        toast.success("Demarcheur supprime");
        router.push("/dashboard/demarcheurs");
      },
      onError: () => toast.error("Erreur lors de la suppression"),
    });
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center gap-2 sm:gap-3">
        <Button asChild variant="ghost" size="icon" className="shrink-0">
          <Link href="/dashboard/demarcheurs">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <h1 className="text-lg font-bold text-foreground sm:text-xl min-w-0 truncate">
          {demarcheur.prenom} {demarcheur.nom}
        </h1>
        <span
          className={cn(
            "shrink-0 rounded-full px-3 py-1 text-xs font-medium",
            getStatutColor(demarcheur.statut),
          )}
        >
          {getStatutLabel(demarcheur.statut)}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div className="rounded-xl border border-border bg-card p-4 text-center">
              <p className="text-xl font-bold text-foreground sm:text-2xl">
                {demarcheur.biensApportes}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Biens apportes
              </p>
            </div>
            <div className="rounded-xl border border-border bg-card p-4 text-center">
              <p className="text-xl font-bold text-foreground sm:text-2xl">
                {demarcheur.ventesRealisees}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Ventes realisees
              </p>
            </div>
            <div className="rounded-xl border border-border bg-card p-4 text-center overflow-hidden">
              <p className="text-sm font-bold text-primary sm:text-base truncate">
                {formatCFA(demarcheur.commissionsGagnees)}
              </p>
              <p className="text-xs text-muted-foreground mt-1">Commissions</p>
            </div>
            <div className="rounded-xl border border-border bg-card p-4 text-center">
              <div className="flex items-center justify-center gap-1">
                <Star className="h-5 w-5 fill-amber-400 text-amber-400" />
                <p className="text-xl font-bold text-foreground sm:text-2xl">
                  {demarcheur.note}
                </p>
              </div>
              <p className="text-xs text-muted-foreground mt-1">Note /5</p>
            </div>
          </div>

          <div className="rounded-xl border border-border bg-card p-5">
            <h3 className="text-sm font-semibold text-foreground mb-3">
              Taux de conversion
            </h3>
            <div className="h-3 w-full rounded-full bg-muted">
              <div
                className="h-3 rounded-full bg-primary transition-all"
                style={{
                  width: `${demarcheur.biensApportes > 0 ? (demarcheur.ventesRealisees / demarcheur.biensApportes) * 100 : 0}%`,
                }}
              />
            </div>
            <p className="mt-2 text-sm text-muted-foreground">
              {demarcheur.biensApportes > 0
                ? (
                    (demarcheur.ventesRealisees / demarcheur.biensApportes) *
                    100
                  ).toFixed(1)
                : 0}
              % de conversion
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <div className="rounded-xl border border-border bg-card p-5">
            <h3 className="text-sm font-semibold text-foreground mb-3">
              Informations
            </h3>
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Phone className="h-4 w-4 text-primary" />
                <span>{demarcheur.telephone}</span>
              </div>
              {demarcheur.email && (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Mail className="h-4 w-4 text-primary" />
                  <span>{demarcheur.email}</span>
                </div>
              )}
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <MapPin className="h-4 w-4 text-primary" />
                <span>{demarcheur.zone}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Calendar className="h-4 w-4 text-primary" />
                <span>Recrute le {formatDate(demarcheur.dateRecrutement)}</span>
              </div>
            </div>
          </div>

          <Button
            className="w-full gap-2"
            onClick={() => {
              setEditStatut(demarcheur.statut);
              setEditOpen(true);
            }}
          >
            <Pencil className="h-4 w-4" />
            Modifier
          </Button>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive" className="w-full gap-2">
                <Trash2 className="h-4 w-4" />
                Supprimer
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Confirmer la suppression</AlertDialogTitle>
                <AlertDialogDescription>
                  {
                    "Voulez-vous vraiment supprimer ce demarcheur ? Cette action est irreversible."
                  }
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Annuler</AlertDialogCancel>
                <AlertDialogAction
                  onClick={handleDelete}
                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                >
                  Supprimer
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>

      {/* Edit dialog */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Modifier le demarcheur</DialogTitle>
          </DialogHeader>
          <form
            onSubmit={handleEditSubmit}
            className="flex flex-col gap-4 mt-4"
          >
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-2">
                <Label>Nom</Label>
                <Input name="nom" defaultValue={demarcheur.nom} required />
              </div>
              <div className="flex flex-col gap-2">
                <Label>Prenom</Label>
                <Input
                  name="prenom"
                  defaultValue={demarcheur.prenom}
                  required
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-2">
                <Label>Telephone</Label>
                <Input
                  name="telephone"
                  defaultValue={demarcheur.telephone}
                  required
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label>Email</Label>
                <Input
                  name="email"
                  type="email"
                  defaultValue={demarcheur.email || ""}
                />
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <Label>Zone</Label>
              <Input name="zone" defaultValue={demarcheur.zone} required />
            </div>
            <div className="flex flex-col gap-2">
              <Label>Statut</Label>
              <Select value={editStatut} onValueChange={setEditStatut}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="actif">Actif</SelectItem>
                  <SelectItem value="inactif">Inactif</SelectItem>
                  <SelectItem value="suspendu">Suspendu</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setEditOpen(false)}
              >
                Annuler
              </Button>
              <Button type="submit" disabled={updateDem.isPending}>
                {updateDem.isPending ? "Enregistrement..." : "Enregistrer"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default DemarcheurDetailPage;
