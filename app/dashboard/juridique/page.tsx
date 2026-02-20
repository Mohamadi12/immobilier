"use client";

import { useState } from "react";
import {
  AlertTriangle,
  Plus,
  Clock,
  CheckCircle,
  XCircle,
  RefreshCw,
  Pencil,
  Trash2,
} from "lucide-react";
import {
  useDocumentsJuridiques,
  useLitiges,
  useAddDocument,
  useUpdateDocument,
  useDeleteDocument,
} from "@/hooks/use-api";
import { formatDate, getStatutColor, getStatutLabel } from "@/lib/format";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import type { DocumentJuridique } from "@/lib/types";
import TableSkeleton from "@/components/shared/table-skeleton";

const alertColors: Record<string, string> = {
  valide: "border-l-emerald-500",
  en_cours: "border-l-amber-500",
  a_renouveler: "border-l-orange-500",
  expire: "border-l-red-500",
};
const alertIcons: Record<string, React.ReactNode> = {
  valide: <CheckCircle className="h-4 w-4 text-emerald-600" />,
  en_cours: <Clock className="h-4 w-4 text-amber-600" />,
  a_renouveler: <RefreshCw className="h-4 w-4 text-orange-600" />,
  expire: <XCircle className="h-4 w-4 text-red-600" />,
};

const DocumentDialog = ({
  document,
  onClose,
}: {
  document?: DocumentJuridique;
  onClose: () => void;
}) => {
  const addMutation = useAddDocument();
  const updateMutation = useUpdateDocument();
  const isEdit = !!document;

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);

    // Définir les types valides
    type ValidType =
      | "contrat_vente"
      | "bail"
      | "procuration"
      | "titre_foncier"
      | "permis_construire"
      | "attestation"
      | "autre";
    type ValidStatus = "valide" | "expire" | "en_cours" | "a_renouveler";

    // Récupérer les valeurs
    const typeValue = fd.get("type") as string;
    const statutValue = fd.get("statut") as string;

    // Valider le type
    const validTypes: ValidType[] = [
      "contrat_vente",
      "bail",
      "procuration",
      "titre_foncier",
      "permis_construire",
      "attestation",
      "autre",
    ];

    if (!validTypes.includes(typeValue as ValidType)) {
      toast.error("Type de document invalide");
      return;
    }

    // Valider le statut
    const validStatuses: ValidStatus[] = [
      "valide",
      "expire",
      "en_cours",
      "a_renouveler",
    ];
    if (!validStatuses.includes(statutValue as ValidStatus)) {
      toast.error("Statut invalide");
      return;
    }

    const data = {
      titre: fd.get("titre") as string,
      type: typeValue as ValidType,
      dateExpiration: (fd.get("dateExpiration") as string) || undefined,
      notes: (fd.get("notes") as string) || undefined,
      statut: statutValue as ValidStatus,
    };

    if (isEdit) {
      updateMutation.mutate(
        { id: document.id, ...data },
        {
          onSuccess: () => {
            toast.success("Document modifié");
            onClose();
          },
          onError: () => toast.error("Erreur"),
        },
      );
    } else {
      addMutation.mutate(data, {
        onSuccess: () => {
          toast.success("Document ajouté");
          onClose();
        },
        onError: () => toast.error("Erreur"),
      });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4 mt-4">
      <div className="flex flex-col gap-2">
        <Label>Titre</Label>
        <Input
          name="titre"
          defaultValue={document?.titre}
          placeholder="Contrat de vente - Villa Ouaga 2000"
          required
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col gap-2">
          <Label>Type</Label>
          <Select name="type" defaultValue={document?.type || ""}>
            <SelectTrigger>
              <SelectValue placeholder="Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="contrat_vente">Contrat de vente</SelectItem>
              <SelectItem value="bail">Bail</SelectItem>
              <SelectItem value="procuration">Procuration</SelectItem>
              <SelectItem value="titre_foncier">Titre foncier</SelectItem>
              <SelectItem value="permis_construire">
                Permis de construire
              </SelectItem>
              <SelectItem value="attestation">Attestation</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="flex flex-col gap-2">
          <Label>Statut</Label>
          <Select name="statut" defaultValue={document?.statut || "en_cours"}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="valide">Valide</SelectItem>
              <SelectItem value="en_cours">En cours</SelectItem>
              <SelectItem value="a_renouveler">A renouveler</SelectItem>
              <SelectItem value="expire">Expire</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <Label>Date expiration</Label>
        <Input
          name="dateExpiration"
          type="date"
          defaultValue={document?.dateExpiration?.split("T")[0]}
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label>Notes</Label>
        <Textarea
          name="notes"
          defaultValue={document?.notes}
          placeholder="Notes..."
          rows={2}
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

const JuridiquePage = () => {
  const [typeFilter, setTypeFilter] = useState<string>("");
  const [statutFilter, setStatutFilter] = useState<string>("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editDoc, setEditDoc] = useState<DocumentJuridique | undefined>();
  const { data: documents, isLoading: loadingDocs } = useDocumentsJuridiques({
    type: typeFilter || undefined,
    statut: statutFilter || undefined,
  });
  const { data: litiges, isLoading: loadingLit } = useLitiges();
  const deleteMutation = useDeleteDocument();

  const handleDeleteDoc = (id: string) => {
    if (!confirm("Supprimer ce document ?")) return;
    deleteMutation.mutate(id, {
      onSuccess: () => toast.success("Document supprime"),
      onError: () => toast.error("Erreur"),
    });
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground text-balance">
            Juridique & Documents
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Bibliotheque de documents, alertes et litiges
          </p>
        </div>
        <Dialog
          open={dialogOpen}
          onOpenChange={(o) => {
            setDialogOpen(o);
            if (!o) setEditDoc(undefined);
          }}
        >
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              Ajouter un document
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>
                {editDoc
                  ? "Modifier le document"
                  : "Nouveau document juridique"}
              </DialogTitle>
            </DialogHeader>
            <DocumentDialog
              document={editDoc}
              onClose={() => {
                setDialogOpen(false);
                setEditDoc(undefined);
              }}
            />
          </DialogContent>
        </Dialog>
      </div>

      {documents && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            {
              statut: "valide",
              label: "Valides",
              icon: <CheckCircle className="h-4 w-4 text-emerald-600" />,
              bg: "bg-emerald-50",
            },
            {
              statut: "en_cours",
              label: "En cours",
              icon: <Clock className="h-4 w-4 text-amber-600" />,
              bg: "bg-amber-50",
            },
            {
              statut: "a_renouveler",
              label: "A renouveler",
              icon: <RefreshCw className="h-4 w-4 text-orange-600" />,
              bg: "bg-orange-50",
            },
            {
              statut: "expire",
              label: "Expires",
              icon: <XCircle className="h-4 w-4 text-red-600" />,
              bg: "bg-red-50",
            },
          ].map((s) => (
            <div
              key={s.statut}
              className={cn(
                "flex items-center gap-2 rounded-xl border border-border p-3 sm:gap-3 sm:p-4",
                s.bg,
              )}
            >
              <span className="shrink-0">{s.icon}</span>
              <div className="min-w-0">
                <p className="text-lg font-bold text-foreground">
                  {documents.filter((d) => d.statut === s.statut).length}
                </p>
                <p className="text-xs text-muted-foreground truncate">
                  {s.label}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      <Tabs defaultValue="documents">
        <TabsList>
          <TabsTrigger value="documents">
            Documents ({documents?.length || 0})
          </TabsTrigger>
          <TabsTrigger value="litiges">
            Litiges ({litiges?.length || 0})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="documents" className="mt-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center mb-4">
            <Select
              value={typeFilter}
              onValueChange={(v) => setTypeFilter(v === "all" ? "" : v)}
            >
              <SelectTrigger className="w-44">
                <SelectValue placeholder="Type document" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous les types</SelectItem>
                <SelectItem value="contrat_vente">Contrat vente</SelectItem>
                <SelectItem value="bail">Bail</SelectItem>
                <SelectItem value="titre_foncier">Titre foncier</SelectItem>
                <SelectItem value="permis_construire">
                  Permis construire
                </SelectItem>
                <SelectItem value="attestation">Attestation</SelectItem>
              </SelectContent>
            </Select>
            <Select
              value={statutFilter}
              onValueChange={(v) => setStatutFilter(v === "all" ? "" : v)}
            >
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Statut" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous</SelectItem>
                <SelectItem value="valide">Valide</SelectItem>
                <SelectItem value="en_cours">En cours</SelectItem>
                <SelectItem value="a_renouveler">A renouveler</SelectItem>
                <SelectItem value="expire">Expire</SelectItem>
              </SelectContent>
            </Select>
          </div>
          {loadingDocs ? (
            <TableSkeleton rows={5} cols={5} />
          ) : (
            <div className="flex flex-col gap-3">
              {documents?.map((doc) => (
                <div
                  key={doc.id}
                  className={cn(
                    "rounded-xl border border-border border-l-4 bg-card p-4 transition-all hover:shadow-md",
                    alertColors[doc.statut] || "border-l-neutral-300",
                  )}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3">
                      <div className="mt-0.5">{alertIcons[doc.statut]}</div>
                      <div>
                        <h4 className="text-sm font-semibold text-foreground">
                          {doc.titre}
                        </h4>
                        <p className="mt-0.5 text-xs text-muted-foreground capitalize">
                          {doc.type.replace(/_/g, " ")}
                        </p>
                        {doc.notes && (
                          <p className="mt-1 text-xs text-muted-foreground">
                            {doc.notes}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span
                        className={cn(
                          "rounded-full px-2.5 py-0.5 text-xs font-medium",
                          getStatutColor(doc.statut),
                        )}
                      >
                        {getStatutLabel(doc.statut)}
                      </span>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7"
                        onClick={() => {
                          setEditDoc(doc);
                          setDialogOpen(true);
                        }}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-destructive hover:text-destructive"
                        onClick={() => handleDeleteDoc(doc.id)}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                  <div className="mt-2 flex items-center gap-4 text-xs text-muted-foreground">
                    <span>Cree: {formatDate(doc.dateCreation)}</span>
                    {doc.dateExpiration && (
                      <span>Expire: {formatDate(doc.dateExpiration)}</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="litiges" className="mt-4">
          {loadingLit ? (
            <TableSkeleton rows={3} cols={4} />
          ) : (
            <div className="flex flex-col gap-3">
              {litiges?.map((l) => (
                <div
                  key={l.id}
                  className="rounded-xl border border-border bg-card p-5"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <AlertTriangle
                          className={cn(
                            "h-4 w-4",
                            l.priorite === "haute"
                              ? "text-red-600"
                              : l.priorite === "moyenne"
                                ? "text-amber-600"
                                : "text-blue-600",
                          )}
                        />
                        <h4 className="text-sm font-semibold text-foreground">
                          {l.titre}
                        </h4>
                      </div>
                      <p className="mt-1 text-sm text-muted-foreground leading-relaxed">
                        {l.description}
                      </p>
                    </div>
                    <span
                      className={cn(
                        "shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium",
                        getStatutColor(l.statut),
                      )}
                    >
                      {getStatutLabel(l.statut)}
                    </span>
                  </div>
                  <div className="mt-3 flex items-center gap-4 text-xs text-muted-foreground">
                    <span
                      className={cn(
                        "rounded-full px-2 py-0.5 font-medium",
                        l.priorite === "haute"
                          ? "bg-red-100 text-red-700"
                          : l.priorite === "moyenne"
                            ? "bg-amber-100 text-amber-700"
                            : "bg-blue-100 text-blue-700",
                      )}
                    >
                      Priorite {l.priorite}
                    </span>
                    <span>Ouvert: {formatDate(l.dateOuverture)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default JuridiquePage;
