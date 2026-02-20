"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Search,
  Star,
  Phone,
  MapPin,
  HardHat,
  Plus,
  Wrench,
  CheckCircle,
  Trash2,
} from "lucide-react";
import { useOuvriers, useAddOuvrier, useDeleteOuvrier } from "@/hooks/use-api";
import { formatCFA } from "@/lib/format";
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
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import TableSkeleton from "@/components/shared/table-skeleton";

const AddOuvrierDialog = () => {
  const [open, setOpen] = useState(false);
  const addMutation = useAddOuvrier();

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);

    // Définir le type valide pour la spécialité
    type ValidSpecialite =
      | "maconnerie"
      | "plomberie"
      | "electricite"
      | "peinture"
      | "menuiserie"
      | "carrelage"
      | "soudure"
      | "toiture";

    // Récupérer et valider la spécialité
    const specialiteValue = fd.get("specialite") as string;
    const validSpecialites: ValidSpecialite[] = [
      "maconnerie",
      "plomberie",
      "electricite",
      "peinture",
      "menuiserie",
      "carrelage",
      "soudure",
      "toiture",
    ];

    if (!validSpecialites.includes(specialiteValue as ValidSpecialite)) {
      toast.error("Spécialité invalide");
      return;
    }

    // Préparer les données avec les types corrects
    const data = {
      nom: fd.get("nom") as string,
      prenom: fd.get("prenom") as string,
      telephone: fd.get("telephone") as string,
      specialite: specialiteValue as ValidSpecialite,
      tarif: Number(fd.get("tarif")),
      zone: fd.get("zone") as string,
      experience: Number(fd.get("experience")),
      // Valeurs par défaut pour les champs requis non inclus dans le formulaire
      note: 0,
      nombreChantiers: 0,
      disponible: true,
      dateInscription: new Date().toISOString(),
      avis: [],
    };

    addMutation.mutate(data, {
      onSuccess: () => {
        toast.success("Ouvrier ajouté avec succès");
        setOpen(false);
      },
      onError: () => toast.error("Erreur lors de l'ajout"),
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="gap-2">
          <Plus className="h-4 w-4" />
          Ajouter un ouvrier
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Nouvel ouvrier / prestataire</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4 mt-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-2">
              <Label>Nom</Label>
              <Input name="nom" placeholder="KABORE" required />
            </div>
            <div className="flex flex-col gap-2">
              <Label>Prenom</Label>
              <Input name="prenom" placeholder="Moussa" required />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-2">
              <Label>Telephone</Label>
              <Input name="telephone" placeholder="+226 XX XX XX XX" required />
            </div>
            <div className="flex flex-col gap-2">
              <Label>Specialite</Label>
              <Select name="specialite">
                <SelectTrigger>
                  <SelectValue placeholder="Specialite" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="maconnerie">Maconnerie</SelectItem>
                  <SelectItem value="plomberie">Plomberie</SelectItem>
                  <SelectItem value="electricite">Electricite</SelectItem>
                  <SelectItem value="peinture">Peinture</SelectItem>
                  <SelectItem value="menuiserie">Menuiserie</SelectItem>
                  <SelectItem value="carrelage">Carrelage</SelectItem>
                  <SelectItem value="soudure">Soudure</SelectItem>
                  <SelectItem value="toiture">Toiture</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-2">
              <Label>Tarif journalier (FCFA)</Label>
              <Input name="tarif" type="number" placeholder="15000" required />
            </div>
            <div className="flex flex-col gap-2">
              <Label>Zone</Label>
              <Input name="zone" placeholder="Ouagadougou" required />
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <Label>Experience (annees)</Label>
            <Input name="experience" type="number" placeholder="5" required />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
            >
              Annuler
            </Button>
            <Button type="submit" disabled={addMutation.isPending}>
              Enregistrer
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

const StarRating = ({ note }: { note: number }) => {
  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          className={cn(
            "h-3.5 w-3.5",
            i < Math.round(note)
              ? "fill-amber-400 text-amber-400"
              : "text-muted-foreground/30",
          )}
        />
      ))}
      <span className="ml-1 text-sm font-medium text-foreground">
        {note.toFixed(1)}
      </span>
    </div>
  );
};

const OuvriersPage = () => {
  const [search, setSearch] = useState("");
  const [specialiteFilter, setSpecialiteFilter] = useState<string>("");
  const [dispoFilter, setDispoFilter] = useState<string>("");
  const { data: ouvriers, isLoading } = useOuvriers({
    search: search || undefined,
    specialite: specialiteFilter || undefined,
    disponible: dispoFilter || undefined,
  });
  const deleteMutation = useDeleteOuvrier();

  function handleDelete(e: React.MouseEvent, id: string) {
    e.preventDefault();
    e.stopPropagation();
    if (!confirm("Supprimer cet ouvrier ?")) return;
    deleteMutation.mutate(id, {
      onSuccess: () => toast.success("Ouvrier supprime"),
      onError: () => toast.error("Erreur"),
    });
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground text-balance">
            Ouvriers & Prestataires
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {ouvriers?.length || 0} ouvriers enregistres - Gestion chantiers
          </p>
        </div>
        <AddOuvrierDialog />
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Rechercher par nom, specialite..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          <Select
            value={specialiteFilter}
            onValueChange={(v) => setSpecialiteFilter(v === "all" ? "" : v)}
          >
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Specialite" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Toutes</SelectItem>
              <SelectItem value="maconnerie">Maconnerie</SelectItem>
              <SelectItem value="plomberie">Plomberie</SelectItem>
              <SelectItem value="electricite">Electricite</SelectItem>
              <SelectItem value="peinture">Peinture</SelectItem>
              <SelectItem value="menuiserie">Menuiserie</SelectItem>
              <SelectItem value="carrelage">Carrelage</SelectItem>
            </SelectContent>
          </Select>
          <Select
            value={dispoFilter}
            onValueChange={(v) => setDispoFilter(v === "all" ? "" : v)}
          >
            <SelectTrigger className="w-36">
              <SelectValue placeholder="Disponibilite" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tous</SelectItem>
              <SelectItem value="true">Disponible</SelectItem>
              <SelectItem value="false">Indisponible</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {isLoading ? (
        <TableSkeleton rows={6} cols={4} />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {ouvriers?.map((o) => (
            <Link
              key={o.id}
              href={`/dashboard/ouvriers/${o.id}`}
              className="group relative rounded-xl border border-border bg-card p-5 transition-all hover:shadow-lg hover:shadow-primary/5 hover:-translate-y-0.5"
            >
              <Button
                variant="ghost"
                size="icon"
                className="absolute top-2 right-2 h-7 w-7 text-destructive hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity"
                onClick={(e) => handleDelete(e, o.id)}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <HardHat className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors truncate">
                      {o.prenom} {o.nom}
                    </h3>
                    {o.disponible ? (
                      <span className="flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-800">
                        <CheckCircle className="h-3 w-3" /> Dispo
                      </span>
                    ) : (
                      <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs font-medium text-red-800">
                        Occupe
                      </span>
                    )}
                  </div>
                  <div className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                    <Wrench className="h-3 w-3" />
                    <span className="capitalize">{o.specialite}</span>
                  </div>
                </div>
              </div>
              <div className="mt-3">
                <StarRating note={o.note} />
              </div>
              <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                <div className="rounded-lg bg-muted/50 p-2">
                  <p className="text-sm font-bold text-foreground">
                    {o.nombreChantiers}
                  </p>
                  <p className="text-xs text-muted-foreground">Chantiers</p>
                </div>
                <div className="rounded-lg bg-muted/50 p-2">
                  <p className="text-sm font-bold text-foreground">
                    {o.experience} ans
                  </p>
                  <p className="text-xs text-muted-foreground">Experience</p>
                </div>
                <div className="rounded-lg bg-muted/50 p-2 overflow-hidden">
                  <p className="text-xs font-bold text-primary sm:text-sm truncate">
                    {formatCFA(o.tarif)}
                  </p>
                  <p className="text-xs text-muted-foreground">/jour</p>
                </div>
              </div>
              <div className="mt-3 flex items-center justify-between border-t border-border/50 pt-3 text-xs text-muted-foreground">
                <span className="flex items-center gap-1">
                  <MapPin className="h-3 w-3" />
                  {o.zone}
                </span>
                <span className="flex items-center gap-1">
                  <Phone className="h-3 w-3" />
                  {o.telephone}
                </span>
              </div>
              {o.note >= 4.5 && (
                <div className="mt-2 rounded-full bg-amber-50 px-3 py-1 text-center text-xs font-medium text-amber-700 border border-amber-200">
                  Badge Qualite Premium
                </div>
              )}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default OuvriersPage;
