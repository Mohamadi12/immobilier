"use client"

import { useState } from "react"
import { Users, Search, Calendar, GraduationCap, Plus, UserCheck, Pencil, Trash2 } from "lucide-react"
import { useEmployes, usePresences, useFormations, useAddEmploye, useUpdateEmploye, useDeleteEmploye } from "@/hooks/use-api"
import { formatCFA, formatDate, getStatutColor, getStatutLabel } from "@/lib/format"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"
import { toast } from "sonner"
import type { Employe } from "@/lib/types"
import TableSkeleton from "@/components/shared/table-skeleton"

const EmployeDialog = ({ employe, onClose }: { employe?: Employe; onClose: () => void }) => {
  const addMutation = useAddEmploye()
  const updateMutation = useUpdateEmploye()
  const isEdit = !!employe

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    
    // Définir les types valides
    type ValidTypeContrat = "CDI" | "CDD" | "stage" | "freelance"
    type ValidStatut = "actif" | "conge" | "suspendu" | "parti"

    // Récupérer et valider le type de contrat
    const typeContratValue = fd.get("typeContrat") as string
    const validTypeContrats: ValidTypeContrat[] = ["CDI", "CDD", "stage", "freelance"]
    
    if (!validTypeContrats.includes(typeContratValue as ValidTypeContrat)) {
      toast.error("Type de contrat invalide")
      return
    }

    // Récupérer et valider le statut (seulement en édition)
    let statutValue: ValidStatut = "actif"
    if (isEdit) {
      const statut = fd.get("statut") as string
      const validStatuts: ValidStatut[] = ["actif", "conge", "suspendu", "parti"]
      if (!validStatuts.includes(statut as ValidStatut)) {
        toast.error("Statut invalide")
        return
      }
      statutValue = statut as ValidStatut
    }

    const data = {
      nom: fd.get("nom") as string,
      prenom: fd.get("prenom") as string,
      poste: fd.get("poste") as string,
      departement: fd.get("departement") as string,
      telephone: fd.get("telephone") as string,
      salaire: Number(fd.get("salaire")),
      typeContrat: typeContratValue as ValidTypeContrat,
      statut: statutValue,
      // Champs requis non inclus dans le formulaire
      dateEmbauche: employe?.dateEmbauche || new Date().toISOString(),
      email: employe?.email,
      photo: employe?.photo,
    }

    if (isEdit) {
      updateMutation.mutate({ id: employe.id, ...data }, { 
        onSuccess: () => { 
          toast.success("Employé modifié"); 
          onClose() 
        }, 
        onError: () => toast.error("Erreur") 
      })
    } else {
      addMutation.mutate(data, { 
        onSuccess: () => { 
          toast.success("Employé ajouté"); 
          onClose() 
        }, 
        onError: () => toast.error("Erreur") 
      })
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4 mt-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col gap-2"><Label>Nom</Label><Input name="nom" defaultValue={employe?.nom} placeholder="OUEDRAOGO" required /></div>
        <div className="flex flex-col gap-2"><Label>Prenom</Label><Input name="prenom" defaultValue={employe?.prenom} placeholder="Fatima" required /></div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col gap-2"><Label>Poste</Label><Input name="poste" defaultValue={employe?.poste} placeholder="Agent commercial" required /></div>
        <div className="flex flex-col gap-2"><Label>Departement</Label><Input name="departement" defaultValue={employe?.departement} placeholder="Commercial" required /></div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col gap-2"><Label>Telephone</Label><Input name="telephone" defaultValue={employe?.telephone} placeholder="+226 XX XX XX XX" required /></div>
        <div className="flex flex-col gap-2"><Label>Salaire (FCFA)</Label><Input name="salaire" type="number" defaultValue={employe?.salaire} placeholder="250000" required /></div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col gap-2">
          <Label>Type contrat</Label>
          <Select name="typeContrat" defaultValue={employe?.typeContrat || "CDI"}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent><SelectItem value="CDI">CDI</SelectItem><SelectItem value="CDD">CDD</SelectItem><SelectItem value="stage">Stage</SelectItem><SelectItem value="freelance">Freelance</SelectItem></SelectContent>
          </Select>
        </div>
        {isEdit && (
          <div className="flex flex-col gap-2">
            <Label>Statut</Label>
            <Select name="statut" defaultValue={employe?.statut}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent><SelectItem value="actif">Actif</SelectItem><SelectItem value="conge">En conge</SelectItem><SelectItem value="inactif">Inactif</SelectItem></SelectContent>
            </Select>
          </div>
        )}
      </div>
      <div className="flex justify-end gap-3 pt-2">
        <Button type="button" variant="outline" onClick={onClose}>Annuler</Button>
        <Button type="submit" disabled={addMutation.isPending || updateMutation.isPending}>{isEdit ? "Modifier" : "Enregistrer"}</Button>
      </div>
    </form>
  )
}

const RHPage = () => {
  const [search, setSearch] = useState("")
  const [departementFilter, setDepartementFilter] = useState<string>("")
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editEmp, setEditEmp] = useState<Employe | undefined>()
  const { data: employes, isLoading: loadingEmp } = useEmployes({ departement: departementFilter || undefined })
  const { data: presences, isLoading: loadingPres } = usePresences()
  const { data: formations, isLoading: loadingForm } = useFormations()
  const deleteMutation = useDeleteEmploye()

  function handleDelete(id: string) {
    if (!confirm("Supprimer cet employe ?")) return
    deleteMutation.mutate(id, { onSuccess: () => toast.success("Employe supprime"), onError: () => toast.error("Erreur") })
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground text-balance">Ressources Humaines</h1>
          <p className="mt-1 text-sm text-muted-foreground">Equipe, presences, formations et objectifs</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={(o) => { setDialogOpen(o); if (!o) setEditEmp(undefined) }}>
          <DialogTrigger asChild><Button className="gap-2"><Plus className="h-4 w-4" />Ajouter un employe</Button></DialogTrigger>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader><DialogTitle>{editEmp ? "Modifier l'employe" : "Nouvel employe"}</DialogTitle></DialogHeader>
            <EmployeDialog employe={editEmp} onClose={() => { setDialogOpen(false); setEditEmp(undefined) }} />
          </DialogContent>
        </Dialog>
      </div>

      {employes && (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="flex items-center gap-3 rounded-xl border border-border bg-card p-4"><Users className="h-5 w-5 text-primary" /><div><p className="text-lg font-bold text-foreground">{employes.length}</p><p className="text-xs text-muted-foreground">Total equipe</p></div></div>
          <div className="flex items-center gap-3 rounded-xl border border-border bg-card p-4"><UserCheck className="h-5 w-5 text-emerald-600" /><div><p className="text-lg font-bold text-foreground">{employes.filter((e) => e.statut === "actif").length}</p><p className="text-xs text-muted-foreground">Actifs</p></div></div>
          <div className="flex items-center gap-3 rounded-xl border border-border bg-card p-4"><GraduationCap className="h-5 w-5 text-primary" /><div><p className="text-lg font-bold text-foreground">{formations?.length || 0}</p><p className="text-xs text-muted-foreground">Formations</p></div></div>
          <div className="flex items-center gap-3 rounded-xl border border-border bg-card p-4 overflow-hidden"><Calendar className="h-5 w-5 shrink-0 text-primary" /><div className="min-w-0"><p className="text-sm font-bold text-foreground truncate sm:text-lg">{formatCFA(employes.reduce((s, e) => s + e.salaire, 0))}</p><p className="text-xs text-muted-foreground">Masse salariale</p></div></div>
        </div>
      )}

      <Tabs defaultValue="equipe">
        <TabsList>
          <TabsTrigger value="equipe">Equipe ({employes?.length || 0})</TabsTrigger>
          <TabsTrigger value="presences">Presences</TabsTrigger>
          <TabsTrigger value="formations">Formations ({formations?.length || 0})</TabsTrigger>
        </TabsList>

        <TabsContent value="equipe" className="mt-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center mb-4">
            <div className="relative flex-1"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><Input placeholder="Rechercher un employe..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-10" /></div>
            <Select value={departementFilter} onValueChange={(v) => setDepartementFilter(v === "all" ? "" : v)}>
              <SelectTrigger className="w-44"><SelectValue placeholder="Departement" /></SelectTrigger>
              <SelectContent><SelectItem value="all">Tous</SelectItem><SelectItem value="Direction">Direction</SelectItem><SelectItem value="Commercial">Commercial</SelectItem><SelectItem value="Juridique">Juridique</SelectItem><SelectItem value="Marketing">Marketing</SelectItem><SelectItem value="Comptabilite">Comptabilite</SelectItem></SelectContent>
            </Select>
          </div>
          {loadingEmp ? <TableSkeleton rows={5} cols={6} /> : (
            <div className="rounded-xl border border-border bg-card overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead><tr className="border-b border-border bg-muted/30">
                    <th className="px-4 py-3 text-left font-medium text-muted-foreground">Employe</th>
                    <th className="px-4 py-3 text-left font-medium text-muted-foreground">Poste</th>
                    <th className="px-4 py-3 text-left font-medium text-muted-foreground">Departement</th>
                    <th className="px-4 py-3 text-left font-medium text-muted-foreground">Contrat</th>
                    <th className="px-4 py-3 text-right font-medium text-muted-foreground">Salaire</th>
                    <th className="px-4 py-3 text-left font-medium text-muted-foreground">Statut</th>
                    <th className="px-4 py-3 text-right font-medium text-muted-foreground">Actions</th>
                  </tr></thead>
                  <tbody>{employes?.filter((e) => !search || `${e.prenom} ${e.nom}`.toLowerCase().includes(search.toLowerCase())).map((emp) => (
                    <tr key={emp.id} className="border-b border-border/50 last:border-0 hover:bg-muted/30 transition-colors">
                      <td className="px-4 py-3"><div className="flex items-center gap-3"><div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">{emp.prenom[0]}{emp.nom[0]}</div><div><p className="font-medium text-foreground">{emp.prenom} {emp.nom}</p><p className="text-xs text-muted-foreground">{emp.telephone}</p></div></div></td>
                      <td className="px-4 py-3 text-muted-foreground">{emp.poste}</td>
                      <td className="px-4 py-3 text-muted-foreground">{emp.departement}</td>
                      <td className="px-4 py-3"><span className="rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">{emp.typeContrat}</span></td>
                      <td className="px-4 py-3 text-right font-medium text-foreground whitespace-nowrap">{formatCFA(emp.salaire)}</td>
                      <td className="px-4 py-3"><span className={cn("rounded-full px-2.5 py-0.5 text-xs font-medium", getStatutColor(emp.statut))}>{getStatutLabel(emp.statut)}</span></td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => { setEditEmp(emp); setDialogOpen(true) }}><Pencil className="h-3.5 w-3.5" /></Button>
                          <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive hover:text-destructive" onClick={() => handleDelete(emp.id)}><Trash2 className="h-3.5 w-3.5" /></Button>
                        </div>
                      </td>
                    </tr>
                  ))}</tbody>
                </table>
              </div>
            </div>
          )}
        </TabsContent>

        <TabsContent value="presences" className="mt-4">
          {loadingPres ? <TableSkeleton rows={5} cols={5} /> : (
            <div className="rounded-xl border border-border bg-card overflow-hidden"><div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr className="border-b border-border bg-muted/30"><th className="px-4 py-3 text-left font-medium text-muted-foreground">Employe</th><th className="px-4 py-3 text-left font-medium text-muted-foreground">Date</th><th className="px-4 py-3 text-left font-medium text-muted-foreground">Arrivee</th><th className="px-4 py-3 text-left font-medium text-muted-foreground">Depart</th><th className="px-4 py-3 text-left font-medium text-muted-foreground">Statut</th></tr></thead>
              <tbody>{presences?.map((p) => { const emp = employes?.find((e) => e.id === p.employeId); return (
                <tr key={p.id} className="border-b border-border/50 last:border-0 hover:bg-muted/30 transition-colors">
                  <td className="px-4 py-3 font-medium text-foreground">{emp ? `${emp.prenom} ${emp.nom}` : p.employeId}</td>
                  <td className="px-4 py-3 text-muted-foreground">{formatDate(p.date)}</td>
                  <td className="px-4 py-3 text-muted-foreground">{p.heureArrivee}</td>
                  <td className="px-4 py-3 text-muted-foreground">{p.heureDepart || "-"}</td>
                  <td className="px-4 py-3"><span className={cn("rounded-full px-2.5 py-0.5 text-xs font-medium", getStatutColor(p.statut))}>{getStatutLabel(p.statut)}</span></td>
                </tr>) })}</tbody></table></div></div>
          )}
        </TabsContent>

        <TabsContent value="formations" className="mt-4">
          {loadingForm ? <TableSkeleton rows={3} cols={4} /> : (
            <div className="flex flex-col gap-3">{formations?.map((f) => (
              <div key={f.id} className="rounded-xl border border-border bg-card p-5">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary"><GraduationCap className="h-5 w-5" /></div>
                    <div><h4 className="text-sm font-semibold text-foreground">{f.titre}</h4><p className="mt-0.5 text-xs text-muted-foreground">{f.description}</p>
                      <div className="mt-2 flex items-center gap-4 text-xs text-muted-foreground"><span>{formatDate(f.dateDebut)} - {formatDate(f.dateFin)}</span><span>{f.participants.length} participants</span><span>Budget: {formatCFA(f.budget)}</span></div>
                    </div>
                  </div>
                  <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-medium", getStatutColor(f.statut))}>{getStatutLabel(f.statut)}</span>
                </div>
              </div>
            ))}</div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}

export default RHPage