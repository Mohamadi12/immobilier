"use client";

import { use, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Phone,
  Mail,
  Calendar,
  Wallet,
  Pencil,
  Trash2,
  Download,
  MessageSquarePlus,
} from "lucide-react";
import { useClient, useUpdateClient, useDeleteClient } from "@/hooks/use-api";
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
import { Textarea } from "@/components/ui/textarea";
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
import { generateRapportClientPDF } from "@/lib/export-utils";

const ClientDetailPage = ({ params }: { params: Promise<{ id: string }> }) => {
  const { id } = use(params);
  const router = useRouter();
  const { data: client, isLoading } = useClient(id);
  const updateClient = useUpdateClient();
  const deleteClient = useDeleteClient();
  const [editOpen, setEditOpen] = useState(false);
  const [interactionOpen, setInteractionOpen] = useState(false);
  const [editStatut, setEditStatut] = useState("");
  const [editType, setEditType] = useState("");
  const [interType, setInterType] = useState("appel");

  if (isLoading) {
    return (
      <div className="flex flex-col gap-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-48 rounded-xl" />
      </div>
    );
  }

  if (!client) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <p className="text-muted-foreground">Client non trouve</p>
        <Link href="/dashboard/clients" className="mt-4 text-primary underline">
          Retour
        </Link>
      </div>
    );
  }

  const handleEditSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    updateClient.mutate(
      {
        id,
        nom: fd.get("nom") as string,
        prenom: fd.get("prenom") as string,
        telephone: fd.get("telephone") as string,
        email: (fd.get("email") as string) || undefined,
        type: editType as any,
        statut: editStatut as any,
        budget: {
          min: Number(fd.get("budgetMin")) || 0,
          max: Number(fd.get("budgetMax")) || 0,
        },
      },
      {
        onSuccess: () => {
          toast.success("Client modifie");
          setEditOpen(false);
        },
        onError: () => toast.error("Erreur lors de la modification"),
      },
    );
  };

  const handleInteraction = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    updateClient.mutate(
      {
        id,
        interaction: {
          type: interType,
          notes: fd.get("notes") as string,
          resultat: fd.get("resultat") as string,
        },
      },
      {
        onSuccess: () => {
          toast.success("Interaction ajoutee");
          setInteractionOpen(false);
        },
        onError: () => toast.error("Erreur"),
      },
    );
  };

  const handleDelete = () => {
    deleteClient.mutate(id, {
      onSuccess: () => {
        toast.success("Client supprime");
        router.push("/dashboard/clients");
      },
      onError: () => toast.error("Erreur"),
    });
  };

  const handleGenerateRapport = () => {
    generateRapportClientPDF({
      nom: client!.nom,
      prenom: client!.prenom,
      type: getStatutLabel(client!.type),
      statut: getStatutLabel(client!.statut),
      telephone: client!.telephone,
      email: client!.email,
      budgetMin: formatCFA(client!.budget.min),
      budgetMax: formatCFA(client!.budget.max),
      dateCreation: formatDate(client!.dateCreation),
      dateDernierContact: formatDate(client!.dateDernierContact),
      interactions: client!.interactions.map((i) => ({
        date: formatDate(i.date),
        type: i.type,
        notes: i.notes,
        resultat: i.resultat,
      })),
    });
    toast.success("Rapport client PDF telecharge");
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center gap-2 sm:gap-3">
        <Button asChild variant="ghost" size="icon" className="shrink-0">
          <Link href="/dashboard/clients">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <h1 className="text-lg font-bold text-foreground sm:text-xl min-w-0 truncate">
          {client.prenom} {client.nom}
        </h1>
        <span
          className={cn(
            "shrink-0 rounded-full px-3 py-1 text-xs font-medium",
            getStatutColor(client.statut),
          )}
        >
          {getStatutLabel(client.statut)}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 flex flex-col gap-4">
          {/* Info */}
          <div className="rounded-xl border border-border bg-card p-5">
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              <div>
                <p className="text-xs text-muted-foreground">Type</p>
                <p className="mt-1 text-sm font-semibold text-foreground capitalize">
                  {getStatutLabel(client.type)}
                </p>
              </div>
              <div className="overflow-hidden">
                <p className="text-xs text-muted-foreground">Budget</p>
                <p className="mt-1 text-xs font-semibold text-foreground truncate sm:text-sm">
                  {formatCFA(client.budget.min)} -{" "}
                  {formatCFA(client.budget.max)}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Biens suivis</p>
                <p className="mt-1 text-sm font-semibold text-foreground">
                  {client.biensSuivis.length}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Interactions</p>
                <p className="mt-1 text-sm font-semibold text-foreground">
                  {client.interactions.length}
                </p>
              </div>
            </div>
          </div>

          {/* Interactions */}
          <div className="rounded-xl border border-border bg-card p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-foreground">
                Historique des interactions
              </h3>
              <Button
                size="sm"
                className="gap-2"
                onClick={() => setInteractionOpen(true)}
              >
                <MessageSquarePlus className="h-3.5 w-3.5" />
                Ajouter
              </Button>
            </div>
            {client.interactions.length === 0 ? (
              <p className="text-sm text-muted-foreground py-4 text-center">
                Aucune interaction enregistree
              </p>
            ) : (
              <div className="flex flex-col gap-3">
                {client.interactions.map((inter) => (
                  <div
                    key={inter.id}
                    className="flex gap-3 rounded-lg border border-border/50 p-3"
                  >
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary uppercase">
                      {inter.type.slice(0, 2)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-medium text-foreground capitalize">
                          {inter.type}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {formatDate(inter.date)}
                        </span>
                      </div>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {inter.notes}
                      </p>
                      {inter.resultat && (
                        <p className="mt-1 text-xs text-primary">
                          Resultat: {inter.resultat}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <div className="flex flex-col gap-4">
          <div className="rounded-xl border border-border bg-card p-5">
            <h3 className="text-sm font-semibold text-foreground mb-3">
              Contact
            </h3>
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Phone className="h-4 w-4 text-primary" />
                {client.telephone}
              </div>
              {client.email && (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Mail className="h-4 w-4 text-primary" />
                  {client.email}
                </div>
              )}
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Calendar className="h-4 w-4 text-primary" />
                Depuis le {formatDate(client.dateCreation)}
              </div>
            </div>
          </div>

          <Button
            className="w-full gap-2"
            onClick={() => {
              setEditStatut(client.statut);
              setEditType(client.type);
              setEditOpen(true);
            }}
          >
            <Pencil className="h-4 w-4" />
            Modifier
          </Button>
          <Button
            className="w-full gap-2"
            variant="outline"
            onClick={handleGenerateRapport}
          >
            <Download className="h-4 w-4" />
            Generer rapport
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
                  {"Voulez-vous vraiment supprimer ce client ?"}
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
            <DialogTitle>Modifier le client</DialogTitle>
          </DialogHeader>
          <form
            onSubmit={handleEditSubmit}
            className="flex flex-col gap-4 mt-4"
          >
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-2">
                <Label>Nom</Label>
                <Input name="nom" defaultValue={client.nom} required />
              </div>
              <div className="flex flex-col gap-2">
                <Label>Prenom</Label>
                <Input name="prenom" defaultValue={client.prenom} required />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-2">
                <Label>Telephone</Label>
                <Input
                  name="telephone"
                  defaultValue={client.telephone}
                  required
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label>Email</Label>
                <Input
                  name="email"
                  type="email"
                  defaultValue={client.email || ""}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-2">
                <Label>Type</Label>
                <Select value={editType} onValueChange={setEditType}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="particulier">Particulier</SelectItem>
                    <SelectItem value="entreprise">Entreprise</SelectItem>
                    <SelectItem value="investisseur">Investisseur</SelectItem>
                    <SelectItem value="diaspora">Diaspora</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex flex-col gap-2">
                <Label>Statut</Label>
                <Select value={editStatut} onValueChange={setEditStatut}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="prospect">Prospect</SelectItem>
                    <SelectItem value="interesse">Interesse</SelectItem>
                    <SelectItem value="en_negociation">
                      En negociation
                    </SelectItem>
                    <SelectItem value="acheteur">Acheteur</SelectItem>
                    <SelectItem value="perdu">Perdu</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-2">
                <Label>Budget min (FCFA)</Label>
                <Input
                  name="budgetMin"
                  type="number"
                  defaultValue={client.budget.min}
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label>Budget max (FCFA)</Label>
                <Input
                  name="budgetMax"
                  type="number"
                  defaultValue={client.budget.max}
                />
              </div>
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setEditOpen(false)}
              >
                Annuler
              </Button>
              <Button type="submit" disabled={updateClient.isPending}>
                {updateClient.isPending ? "Enregistrement..." : "Enregistrer"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Add interaction dialog */}
      <Dialog open={interactionOpen} onOpenChange={setInteractionOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Ajouter une interaction</DialogTitle>
          </DialogHeader>
          <form
            onSubmit={handleInteraction}
            className="flex flex-col gap-4 mt-4"
          >
            <div className="flex flex-col gap-2">
              <Label>Type</Label>
              <Select value={interType} onValueChange={setInterType}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="appel">Appel</SelectItem>
                  <SelectItem value="visite">Visite</SelectItem>
                  <SelectItem value="email">Email</SelectItem>
                  <SelectItem value="whatsapp">WhatsApp</SelectItem>
                  <SelectItem value="rdv">Rendez-vous</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-2">
              <Label>Notes</Label>
              <Textarea
                name="notes"
                placeholder="Details de l'interaction..."
                rows={3}
                required
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label>Resultat</Label>
              <Input name="resultat" placeholder="Resultat (optionnel)" />
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setInteractionOpen(false)}
              >
                Annuler
              </Button>
              <Button type="submit" disabled={updateClient.isPending}>
                {updateClient.isPending ? "Enregistrement..." : "Enregistrer"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ClientDetailPage;
