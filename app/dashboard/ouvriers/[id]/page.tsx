"use client";

import { use, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Star,
  Phone,
  MapPin,
  Wrench,
  Calendar,
  HardHat,
  CheckCircle,
  MessageSquare,
  Pencil,
  Trash2,
} from "lucide-react";
import {
  useOuvrier,
  useUpdateOuvrier,
  useDeleteOuvrier,
  useAssignChantier,
  useAddAvis,
} from "@/hooks/use-api";
import { formatCFA, formatDate } from "@/lib/format";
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
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

const EditProfileDialog = ({
  ouvrier,
  onClose,
}: {
  ouvrier: {
    id: string;
    nom: string;
    prenom: string;
    telephone: string;
    specialite: string;
    tarif: number;
    zone: string;
    experience: number;
  };
  onClose: () => void;
}) => {
  const updateMutation = useUpdateOuvrier();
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

    updateMutation.mutate(
      {
        id: ouvrier.id,
        nom: fd.get("nom") as string,
        prenom: fd.get("prenom") as string,
        telephone: fd.get("telephone") as string,
        specialite: specialiteValue as ValidSpecialite,
        tarif: Number(fd.get("tarif")),
        zone: fd.get("zone") as string,
        experience: Number(fd.get("experience")),
      },
      {
        onSuccess: () => {
          toast.success("Profil modifié");
          onClose();
        },
        onError: () => toast.error("Erreur"),
      },
    );
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4 mt-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col gap-2">
          <Label>Nom</Label>
          <Input name="nom" defaultValue={ouvrier.nom} required />
        </div>
        <div className="flex flex-col gap-2">
          <Label>Prenom</Label>
          <Input name="prenom" defaultValue={ouvrier.prenom} required />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col gap-2">
          <Label>Telephone</Label>
          <Input name="telephone" defaultValue={ouvrier.telephone} required />
        </div>
        <div className="flex flex-col gap-2">
          <Label>Specialite</Label>
          <Select name="specialite" defaultValue={ouvrier.specialite}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="maconnerie">Maconnerie</SelectItem>
              <SelectItem value="plomberie">Plomberie</SelectItem>
              <SelectItem value="electricite">Electricite</SelectItem>
              <SelectItem value="peinture">Peinture</SelectItem>
              <SelectItem value="menuiserie">Menuiserie</SelectItem>
              <SelectItem value="carrelage">Carrelage</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col gap-2">
          <Label>Tarif / jour (FCFA)</Label>
          <Input
            name="tarif"
            type="number"
            defaultValue={ouvrier.tarif}
            required
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label>Zone</Label>
          <Input name="zone" defaultValue={ouvrier.zone} required />
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <Label>Experience (annees)</Label>
        <Input
          name="experience"
          type="number"
          defaultValue={ouvrier.experience}
          required
        />
      </div>
      <div className="flex justify-end gap-3 pt-2">
        <Button type="button" variant="outline" onClick={onClose}>
          Annuler
        </Button>
        <Button type="submit" disabled={updateMutation.isPending}>
          Modifier
        </Button>
      </div>
    </form>
  );
};

const AssignChantierDialog = ({
  id,
  onClose,
}: {
  id: string;
  onClose: () => void;
}) => {
  const assignMutation = useAssignChantier();
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    assignMutation.mutate(
      { id, chantier: fd.get("chantier") as string },
      {
        onSuccess: () => {
          toast.success("Chantier assigne");
          onClose();
        },
        onError: () => toast.error("Erreur"),
      },
    );
  };
  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4 mt-4">
      <div className="flex flex-col gap-2">
        <Label>Nom du chantier</Label>
        <Input
          name="chantier"
          placeholder="Villa Ouaga 2000 - Zone C"
          required
        />
      </div>
      <div className="flex justify-end gap-3 pt-2">
        <Button type="button" variant="outline" onClick={onClose}>
          Annuler
        </Button>
        <Button type="submit" disabled={assignMutation.isPending}>
          Assigner
        </Button>
      </div>
    </form>
  );
};

function AddPaymentDialog({
  id,
  onClose,
}: {
  id: string;
  onClose: () => void;
}) {
  const updateMutation = useUpdateOuvrier();
  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    updateMutation.mutate(
      {
        id,
        _action: "add_payment",
        montant: Number(fd.get("montant")),
        description: fd.get("description") as string,
      } as never,
      {
        onSuccess: () => {
          toast.success("Paiement enregistre");
          onClose();
        },
        onError: () => toast.error("Erreur"),
      },
    );
  }
  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4 mt-4">
      <div className="flex flex-col gap-2">
        <Label>Montant (FCFA)</Label>
        <Input name="montant" type="number" placeholder="50000" required />
      </div>
      <div className="flex flex-col gap-2">
        <Label>Description</Label>
        <Input
          name="description"
          placeholder="Paiement chantier Villa Ouaga 2000"
          required
        />
      </div>
      <div className="flex justify-end gap-3 pt-2">
        <Button type="button" variant="outline" onClick={onClose}>
          Annuler
        </Button>
        <Button type="submit" disabled={updateMutation.isPending}>
          Enregistrer
        </Button>
      </div>
    </form>
  );
}

function AddAvisDialog({ id, onClose }: { id: string; onClose: () => void }) {
  const avisMutation = useAddAvis();
  const [note, setNote] = useState(5);
  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    avisMutation.mutate(
      {
        id,
        avis: {
          auteur: fd.get("auteur") as string,
          note,
          commentaire: fd.get("commentaire") as string,
          chantier: (fd.get("chantier") as string) || undefined,
        },
      },
      {
        onSuccess: () => {
          toast.success("Avis ajoute");
          onClose();
        },
        onError: () => toast.error("Erreur"),
      },
    );
  }
  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4 mt-4">
      <div className="flex flex-col gap-2">
        <Label>Auteur</Label>
        <Input name="auteur" placeholder="Votre nom" required />
      </div>
      <div className="flex flex-col gap-2">
        <Label>Note</Label>
        <div className="flex items-center gap-1">
          {Array.from({ length: 5 }).map((_, i) => (
            <button key={i} type="button" onClick={() => setNote(i + 1)}>
              <Star
                className={cn(
                  "h-5 w-5 cursor-pointer",
                  i < note
                    ? "fill-amber-400 text-amber-400"
                    : "text-muted-foreground/30",
                )}
              />
            </button>
          ))}
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <Label>Commentaire</Label>
        <Textarea
          name="commentaire"
          placeholder="Qualite du travail..."
          rows={3}
          required
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label>Chantier (optionnel)</Label>
        <Input name="chantier" placeholder="Villa Ouaga 2000" />
      </div>
      <div className="flex justify-end gap-3 pt-2">
        <Button type="button" variant="outline" onClick={onClose}>
          Annuler
        </Button>
        <Button type="submit" disabled={avisMutation.isPending}>
          Enregistrer
        </Button>
      </div>
    </form>
  );
}

const OuvrierDetailPage = ({ params }: { params: Promise<{ id: string }> }) => {
  const { id } = use(params);
  const { data: ouvrier, isLoading } = useOuvrier(id);
  const deleteMutation = useDeleteOuvrier();
  const router = useRouter();
  const [editOpen, setEditOpen] = useState(false);
  const [assignOpen, setAssignOpen] = useState(false);
  const [paymentOpen, setPaymentOpen] = useState(false);
  const [avisOpen, setAvisOpen] = useState(false);

  if (isLoading)
    return (
      <div className="flex flex-col gap-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-64 rounded-xl" />
      </div>
    );
  if (!ouvrier)
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <p className="text-muted-foreground">Ouvrier non trouve</p>
        <Link
          href="/dashboard/ouvriers"
          className="mt-4 text-primary underline"
        >
          Retour aux ouvriers
        </Link>
      </div>
    );

  const handleDelete = () => {
    if (!confirm("Supprimer cet ouvrier ?")) return;
    deleteMutation.mutate(id, {
      onSuccess: () => {
        toast.success("Ouvrier supprime");
        router.push("/dashboard/ouvriers");
      },
      onError: () => toast.error("Erreur"),
    });
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-start gap-2 sm:gap-3">
        <Button asChild variant="ghost" size="icon" className="shrink-0 mt-0.5">
          <Link href="/dashboard/ouvriers">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <h1 className="text-lg font-bold text-foreground sm:text-xl">
              {ouvrier.prenom} {ouvrier.nom}
            </h1>
            {ouvrier.disponible ? (
              <span className="flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-medium text-emerald-800">
                <CheckCircle className="h-3 w-3" /> Disponible
              </span>
            ) : (
              <span className="rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-medium text-red-800">
                Occupe
              </span>
            )}
            {ouvrier.note >= 4.5 && (
              <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-medium text-amber-700 border border-amber-200">
                Qualite Premium
              </span>
            )}
          </div>
          <p className="text-sm text-muted-foreground capitalize">
            {ouvrier.specialite} - {ouvrier.zone}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 flex flex-col gap-4">
          <div className="rounded-xl border border-border bg-card p-5">
            <h3 className="text-sm font-semibold text-foreground mb-3">
              Informations
            </h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="flex items-center gap-2 text-sm">
                <Phone className="h-4 w-4 text-primary" />
                <span className="text-muted-foreground">
                  {ouvrier.telephone}
                </span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Wrench className="h-4 w-4 text-primary" />
                <span className="text-muted-foreground capitalize">
                  {ouvrier.specialite}
                </span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <MapPin className="h-4 w-4 text-primary" />
                <span className="text-muted-foreground">{ouvrier.zone}</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Calendar className="h-4 w-4 text-primary" />
                <span className="text-muted-foreground">
                  Inscrit le {formatDate(ouvrier.dateInscription)}
                </span>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div className="rounded-xl border border-border bg-card p-4 text-center">
              <p className="text-xl font-bold text-foreground sm:text-2xl">
                {ouvrier.nombreChantiers}
              </p>
              <p className="text-xs text-muted-foreground">Chantiers</p>
            </div>
            <div className="rounded-xl border border-border bg-card p-4 text-center">
              <p className="text-xl font-bold text-foreground sm:text-2xl">
                {ouvrier.experience} ans
              </p>
              <p className="text-xs text-muted-foreground">Experience</p>
            </div>
            <div className="rounded-xl border border-border bg-card p-4 text-center overflow-hidden">
              <p className="text-sm font-bold text-primary sm:text-lg truncate">
                {formatCFA(ouvrier.tarif)}
              </p>
              <p className="text-xs text-muted-foreground">Tarif / jour</p>
            </div>
            <div className="rounded-xl border border-border bg-card p-4 text-center">
              <div className="flex items-center justify-center gap-1">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={cn(
                      "h-4 w-4",
                      i < Math.round(ouvrier.note)
                        ? "fill-amber-400 text-amber-400"
                        : "text-muted-foreground/30",
                    )}
                  />
                ))}
              </div>
              <p className="mt-1 text-lg font-bold text-foreground">
                {ouvrier.note.toFixed(1)}/5
              </p>
            </div>
          </div>
          <div className="rounded-xl border border-border bg-card p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-foreground">
                Avis et evaluations ({ouvrier.avis.length})
              </h3>
              <Dialog open={avisOpen} onOpenChange={setAvisOpen}>
                <DialogTrigger asChild>
                  <Button variant="outline" size="sm" className="gap-2">
                    <MessageSquare className="h-3.5 w-3.5" />
                    Ajouter un avis
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Ajouter un avis</DialogTitle>
                  </DialogHeader>
                  <AddAvisDialog id={id} onClose={() => setAvisOpen(false)} />
                </DialogContent>
              </Dialog>
            </div>
            <div className="flex flex-col gap-4">
              {ouvrier.avis.map((avis) => (
                <div
                  key={avis.id}
                  className="rounded-lg border border-border/50 bg-muted/30 p-4"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <MessageSquare className="h-4 w-4 text-primary" />
                      <span className="text-sm font-medium text-foreground">
                        {avis.auteur}
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={cn(
                            "h-3 w-3",
                            i < avis.note
                              ? "fill-amber-400 text-amber-400"
                              : "text-muted-foreground/30",
                          )}
                        />
                      ))}
                    </div>
                  </div>
                  <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                    {avis.commentaire}
                  </p>
                  <div className="mt-2 flex items-center gap-4 text-xs text-muted-foreground">
                    <span>{formatDate(avis.date)}</span>
                    {avis.chantier && <span>Chantier: {avis.chantier}</span>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <div className="rounded-xl border border-border bg-card p-5">
            <h3 className="text-sm font-semibold text-foreground mb-3">
              Actions
            </h3>
            <div className="flex flex-col gap-2">
              <Dialog open={assignOpen} onOpenChange={setAssignOpen}>
                <DialogTrigger asChild>
                  <Button className="w-full">Assigner a un chantier</Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Assigner a un chantier</DialogTitle>
                  </DialogHeader>
                  <AssignChantierDialog
                    id={id}
                    onClose={() => setAssignOpen(false)}
                  />
                </DialogContent>
              </Dialog>
              <Dialog open={editOpen} onOpenChange={setEditOpen}>
                <DialogTrigger asChild>
                  <Button variant="outline" className="w-full gap-2">
                    <Pencil className="h-4 w-4" />
                    Modifier le profil
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-lg">
                  <DialogHeader>
                    <DialogTitle>Modifier le profil</DialogTitle>
                  </DialogHeader>
                  <EditProfileDialog
                    ouvrier={ouvrier}
                    onClose={() => setEditOpen(false)}
                  />
                </DialogContent>
              </Dialog>
              <Dialog open={paymentOpen} onOpenChange={setPaymentOpen}>
                <DialogTrigger asChild>
                  <Button variant="outline" className="w-full">
                    Ajouter un paiement
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Ajouter un paiement</DialogTitle>
                  </DialogHeader>
                  <AddPaymentDialog
                    id={id}
                    onClose={() => setPaymentOpen(false)}
                  />
                </DialogContent>
              </Dialog>
              <Button
                variant="destructive"
                className="w-full gap-2"
                onClick={handleDelete}
              >
                <Trash2 className="h-4 w-4" />
                Supprimer l{"'"}ouvrier
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OuvrierDetailPage;
