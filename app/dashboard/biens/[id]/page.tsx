"use client";

import { use, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  MapPin,
  Calendar,
  Home,
  Bath,
  Car,
  Pencil,
  Trash2,
  Download,
} from "lucide-react";
import { useBien, useUpdateBien, useDeleteBien } from "@/hooks/use-api";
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
import { generateFicheTechniquePDF } from "@/lib/export-utils";

const BienDetailPage = ({ params }: { params: Promise<{ id: string }> }) => {
  const { id } = use(params);
  const router = useRouter();
  const { data: bien, isLoading } = useBien(id);
  const updateBien = useUpdateBien();
  const deleteBien = useDeleteBien();
  const [editOpen, setEditOpen] = useState(false);
  const [editStatut, setEditStatut] = useState("");

  if (isLoading) {
    return (
      <div className="flex flex-col gap-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-64 rounded-xl" />
        <Skeleton className="h-48 rounded-xl" />
      </div>
    );
  }

  if (!bien) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <p className="text-muted-foreground">Bien non trouve</p>
        <Link href="/dashboard/biens" className="mt-4 text-primary underline">
          Retour
        </Link>
      </div>
    );
  }

  const handleEditSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    updateBien.mutate(
      {
        id,
        titre: fd.get("titre") as string,
        prix: Number(fd.get("prix")),
        superficie: Number(fd.get("superficie")),
        statut: (editStatut as any) || bien!.statut,
        description: fd.get("description") as string,
      },
      {
        onSuccess: () => {
          toast.success("Bien modifie avec succes");
          setEditOpen(false);
        },
        onError: () => toast.error("Erreur lors de la modification"),
      },
    );
  };

  const handleDelete = () => {
    deleteBien.mutate(id, {
      onSuccess: () => {
        toast.success("Bien supprime");
        router.push("/dashboard/biens");
      },
      onError: () => toast.error("Erreur lors de la suppression"),
    });
  };

  const handleGenerateFiche = () => {
    generateFicheTechniquePDF({
      reference: bien!.reference,
      titre: bien!.titre,
      type: bien!.type,
      transaction: bien!.transaction,
      prix:
        formatCFA(bien!.prix) +
        (bien!.transaction === "location" ? "/mois" : ""),
      superficie: String(bien!.superficie),
      localisation: `${bien!.localisation.quartier}, ${bien!.localisation.ville}`,
      statut: bien!.statut,
      titrePropiete: bien!.titrePropriete,
      chambres: bien!.caracteristiques.chambres || 0,
      salons: bien!.caracteristiques.salons || 0,
      douches: bien!.caracteristiques.douches || 0,
      garages: bien!.caracteristiques.garages || 0,
      description: bien!.description,
      dateAjout: formatDate(bien!.dateAjout),
      dateMiseAJour: formatDate(bien!.dateMiseAJour),
    });
    toast.success("Fiche technique PDF telechargee");
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center gap-2 sm:gap-3">
        <Button asChild variant="ghost" size="icon" className="shrink-0">
          <Link href="/dashboard/biens">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <h1 className="text-lg font-bold text-foreground sm:text-xl min-w-0 truncate">
          {bien.titre}
        </h1>
        <span
          className={cn(
            "shrink-0 rounded-full px-3 py-1 text-xs font-medium",
            getStatutColor(bien.statut),
          )}
        >
          {getStatutLabel(bien.statut)}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 flex flex-col gap-4">
          {/* Info principale */}
          <div className="rounded-xl border border-border bg-card p-5">
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              <div>
                <p className="text-xs text-muted-foreground">Reference</p>
                <p className="mt-1 text-sm font-semibold text-foreground">
                  {bien.reference}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Type</p>
                <p className="mt-1 text-sm font-semibold text-foreground capitalize">
                  {bien.type}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Transaction</p>
                <p className="mt-1 text-sm font-semibold text-foreground capitalize">
                  {bien.transaction}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Titre propriete</p>
                <p className="mt-1 text-sm font-semibold text-foreground">
                  {bien.titrePropriete}
                </p>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-1 text-primary font-bold text-sm sm:text-lg min-w-0">
                <span className="truncate">{formatCFA(bien.prix)}</span>
                {bien.transaction === "location" && (
                  <span className="shrink-0 text-xs font-normal text-muted-foreground">
                    /mois
                  </span>
                )}
              </div>
              <div className="text-sm text-muted-foreground">
                {bien.superficie} m2
              </div>
            </div>
          </div>

          {/* Localisation */}
          <div className="rounded-xl border border-border bg-card p-5">
            <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
              <MapPin className="h-4 w-4 text-primary" />
              Localisation
            </h3>
            <p className="text-sm text-muted-foreground">
              {bien.localisation.quartier}, {bien.localisation.ville}
            </p>
          </div>

          {/* Caracteristiques */}
          <div className="rounded-xl border border-border bg-card p-5">
            <h3 className="text-sm font-semibold text-foreground mb-3">
              Caracteristiques
            </h3>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                {
                  icon: Home,
                  label: "Chambres",
                  value: bien.caracteristiques.chambres,
                },
                {
                  icon: Home,
                  label: "Salons",
                  value: bien.caracteristiques.salons,
                },
                {
                  icon: Bath,
                  label: "Douches",
                  value: bien.caracteristiques.douches,
                },
                {
                  icon: Car,
                  label: "Garages",
                  value: bien.caracteristiques.garages,
                },
              ].map((c) => (
                <div
                  key={c.label}
                  className="flex items-center gap-2 rounded-lg bg-muted/50 p-3"
                >
                  <c.icon className="h-4 w-4 text-primary" />
                  <div>
                    <p className="text-lg font-bold text-foreground">
                      {c.value || 0}
                    </p>
                    <p className="text-xs text-muted-foreground">{c.label}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Description */}
          {bien.description && (
            <div className="rounded-xl border border-border bg-card p-5">
              <h3 className="text-sm font-semibold text-foreground mb-3">
                Description
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {bien.description}
              </p>
            </div>
          )}
        </div>

        {/* Sidebar actions */}
        <div className="flex flex-col gap-4">
          <div className="rounded-xl border border-border bg-card p-5">
            <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
              <Calendar className="h-4 w-4 text-primary" />
              Dates
            </h3>
            <div className="flex flex-col gap-2 text-sm text-muted-foreground">
              <p>Ajoute le {formatDate(bien.dateAjout)}</p>
              <p>Modifie le {formatDate(bien.dateMiseAJour)}</p>
            </div>
          </div>

          <Button
            className="w-full gap-2"
            onClick={() => {
              setEditStatut(bien.statut);
              setEditOpen(true);
            }}
          >
            <Pencil className="h-4 w-4" />
            Modifier
          </Button>
          <Button
            className="w-full gap-2"
            variant="outline"
            onClick={handleGenerateFiche}
          >
            <Download className="h-4 w-4" />
            Generer fiche technique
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
                    "Voulez-vous vraiment supprimer ce bien ? Cette action est irreversible."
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
            <DialogTitle>Modifier le bien</DialogTitle>
          </DialogHeader>
          <form
            onSubmit={handleEditSubmit}
            className="flex flex-col gap-4 mt-4"
          >
            <div className="flex flex-col gap-2">
              <Label>Titre</Label>
              <Input name="titre" defaultValue={bien.titre} required />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-2">
                <Label>Prix (FCFA)</Label>
                <Input
                  name="prix"
                  type="number"
                  defaultValue={bien.prix}
                  required
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label>Superficie (m2)</Label>
                <Input
                  name="superficie"
                  type="number"
                  defaultValue={bien.superficie}
                  required
                />
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <Label>Statut</Label>
              <Select value={editStatut} onValueChange={setEditStatut}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="disponible">Disponible</SelectItem>
                  <SelectItem value="en_negociation">En negociation</SelectItem>
                  <SelectItem value="reserve">Reserve</SelectItem>
                  <SelectItem value="vendu">Vendu</SelectItem>
                  <SelectItem value="loue">Loue</SelectItem>
                  <SelectItem value="indisponible">Indisponible</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-2">
              <Label>Description</Label>
              <Input name="description" defaultValue={bien.description} />
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setEditOpen(false)}
              >
                Annuler
              </Button>
              <Button type="submit" disabled={updateBien.isPending}>
                {updateBien.isPending ? "Enregistrement..." : "Enregistrer"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default BienDetailPage;
