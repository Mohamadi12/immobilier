"use client"

import { useState } from "react"
import Link from "next/link"
import { Search, Phone, Calendar, Users, Wallet, Plus } from "lucide-react"
import { useClients, useAddClient } from "@/hooks/use-api"
import { formatCFA, formatDate, getStatutColor, getStatutLabel } from "@/lib/format"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"
import { toast } from "sonner"
import type { Client, StatutClient } from "@/lib/types"
import TableSkeleton from "@/components/shared/table-skeleton"

const pipelineColumns: { id: StatutClient; titre: string; color: string }[] = [
  { id: "prospect", titre: "Prospects", color: "bg-blue-500" },
  { id: "interesse", titre: "Interesses", color: "bg-cyan-500" },
  { id: "en_negociation", titre: "En negociation", color: "bg-amber-500" },
  { id: "acheteur", titre: "Acheteurs", color: "bg-emerald-500" },
  { id: "perdu", titre: "Perdus", color: "bg-red-500" },
]

const AddClientDialog = () => {
  const [open, setOpen] = useState(false)
  const addClient = useAddClient()
  const [typeClient, setTypeClient] = useState("particulier")

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    addClient.mutate(
      {
        nom: fd.get("nom") as string,
        prenom: fd.get("prenom") as string,
        telephone: fd.get("telephone") as string,
        email: (fd.get("email") as string) || undefined,
        type: typeClient as any,
        budget: { min: 0, max: Number(fd.get("budget")) || 0 },
      },
      {
        onSuccess: () => { toast.success("Client ajoute avec succes"); setOpen(false) },
        onError: () => toast.error("Erreur lors de l'ajout"),
      }
    )
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="gap-2"><Plus className="h-4 w-4" />Ajouter un client</Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader><DialogTitle>Nouveau client</DialogTitle></DialogHeader>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4 mt-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-2"><Label>Nom</Label><Input name="nom" placeholder="DIALLO" required /></div>
            <div className="flex flex-col gap-2"><Label>Prenom</Label><Input name="prenom" placeholder="Moussa" required /></div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-2"><Label>Telephone</Label><Input name="telephone" placeholder="+226 XX XX XX XX" required /></div>
            <div className="flex flex-col gap-2"><Label>Email</Label><Input name="email" type="email" placeholder="email@ex.com" /></div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-2">
              <Label>Type</Label>
              <Select value={typeClient} onValueChange={setTypeClient}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>
                <SelectItem value="particulier">Particulier</SelectItem>
                <SelectItem value="entreprise">Entreprise</SelectItem>
                <SelectItem value="investisseur">Investisseur</SelectItem>
                <SelectItem value="diaspora">Diaspora</SelectItem>
              </SelectContent></Select>
            </div>
            <div className="flex flex-col gap-2">
              <Label>Budget max (FCFA)</Label>
              <Input name="budget" type="number" placeholder="100000000" />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>Annuler</Button>
            <Button type="submit" disabled={addClient.isPending}>{addClient.isPending ? "Enregistrement..." : "Enregistrer"}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}

const KanbanColumn = ({ column, clients }: { column: typeof pipelineColumns[number]; clients: Client[] }) =>{
  return (
    <div className="flex min-w-[280px] flex-col rounded-xl border border-border bg-muted/30">
      <div className="flex items-center gap-2 border-b border-border px-4 py-3">
        <div className={cn("h-2.5 w-2.5 rounded-full", column.color)} />
        <h3 className="text-sm font-semibold text-foreground">{column.titre}</h3>
        <span className="ml-auto rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">{clients.length}</span>
      </div>
      <div className="flex flex-col gap-2 p-3 min-h-[200px]">
        {clients.map((client) => (
          <Link
            key={client.id}
            href={`/dashboard/clients/${client.id}`}
            className="group rounded-lg border border-border bg-card p-3 transition-all hover:shadow-md hover:-translate-y-0.5"
          >
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                {client.prenom[0]}{client.nom[0]}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-foreground truncate group-hover:text-primary transition-colors">{client.prenom} {client.nom}</p>
                <p className="text-xs text-muted-foreground capitalize">{getStatutLabel(client.type)}</p>
              </div>
            </div>
            <div className="mt-2 flex items-center gap-3 text-xs text-muted-foreground">
              <span className="flex items-center gap-1"><Wallet className="h-3 w-3" />{formatCFA(client.budget.max)}</span>
            </div>
            <div className="mt-2 flex items-center gap-1 text-xs text-muted-foreground">
              <Calendar className="h-3 w-3" />
              <span>{formatDate(client.dateDernierContact)}</span>
            </div>
          </Link>
        ))}
        {clients.length === 0 && (
          <div className="flex flex-1 items-center justify-center text-xs text-muted-foreground py-8">Aucun client</div>
        )}
      </div>
    </div>
  )
}


const ClientsPage = () => {
      const [search, setSearch] = useState("")
  const [typeFilter, setTypeFilter] = useState<string>("")
  const { data: clients, isLoading } = useClients({
    search: search || undefined,
    type: typeFilter || undefined,
  })

 return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground text-balance">Clients / CRM</h1>
          <p className="mt-1 text-sm text-muted-foreground">{clients?.length || 0} clients enregistres - Pipeline commercial</p>
        </div>
        <AddClientDialog />
      </div>

      <Tabs defaultValue="pipeline" className="w-full">
        <TabsList>
          <TabsTrigger value="pipeline">Pipeline Kanban</TabsTrigger>
          <TabsTrigger value="liste">Vue liste</TabsTrigger>
        </TabsList>

        <TabsContent value="pipeline" className="mt-4">
          {isLoading ? <TableSkeleton rows={4} cols={5} /> : (
            <div className="flex gap-4 overflow-x-auto pb-4">
              {pipelineColumns.map((col) => (
                <KanbanColumn key={col.id} column={col} clients={(clients || []).filter((c) => c.statut === col.id)} />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="liste" className="mt-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center mb-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input placeholder="Rechercher par nom, telephone..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-10" />
            </div>
            <Select value={typeFilter} onValueChange={(v) => setTypeFilter(v === "all" ? "" : v)}>
              <SelectTrigger className="w-40"><SelectValue placeholder="Type" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous</SelectItem>
                <SelectItem value="particulier">Particulier</SelectItem>
                <SelectItem value="entreprise">Entreprise</SelectItem>
                <SelectItem value="investisseur">Investisseur</SelectItem>
                <SelectItem value="diaspora">Diaspora</SelectItem>
              </SelectContent>
            </Select>
          </div>
          {isLoading ? <TableSkeleton rows={6} cols={5} /> : (
            <div className="rounded-xl border border-border bg-card overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border bg-muted/30">
                      <th className="px-4 py-3 text-left font-medium text-muted-foreground">Client</th>
                      <th className="px-4 py-3 text-left font-medium text-muted-foreground">Type</th>
                      <th className="px-4 py-3 text-left font-medium text-muted-foreground">Statut</th>
                      <th className="px-4 py-3 text-right font-medium text-muted-foreground">Budget</th>
                      <th className="px-4 py-3 text-left font-medium text-muted-foreground">Contact</th>
                      <th className="px-4 py-3 text-left font-medium text-muted-foreground">Dernier contact</th>
                    </tr>
                  </thead>
                  <tbody>
                    {clients?.map((c) => (
                      <tr key={c.id} className="border-b border-border/50 last:border-0 hover:bg-muted/30 transition-colors">
                        <td className="px-4 py-3">
                          <Link href={`/dashboard/clients/${c.id}`} className="font-medium text-foreground hover:text-primary transition-colors">
                            {c.prenom} {c.nom}
                          </Link>
                        </td>
                        <td className="px-4 py-3 text-muted-foreground capitalize">{getStatutLabel(c.type)}</td>
                        <td className="px-4 py-3">
                          <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-medium", getStatutColor(c.statut))}>{getStatutLabel(c.statut)}</span>
                        </td>
                        <td className="px-4 py-3 text-right font-medium text-foreground whitespace-nowrap">{formatCFA(c.budget.min)} - {formatCFA(c.budget.max)}</td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <Phone className="h-3.5 w-3.5 text-muted-foreground" />
                            <span className="text-xs text-muted-foreground">{c.telephone}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-xs text-muted-foreground">{formatDate(c.dateDernierContact)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}

export default ClientsPage