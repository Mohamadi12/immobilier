"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Plus } from "lucide-react"
import { toast } from "sonner"
import { useAddDemarcheur } from "@/hooks/use-api"

export function AddDemarcheurDialog() {
  const [open, setOpen] = useState(false)
  const addDem = useAddDemarcheur()
  const [statut, setStatut] = useState("actif")

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)

    addDem.mutate(
      {
        nom: fd.get("nom") as string,
        prenom: fd.get("prenom") as string,
        telephone: fd.get("telephone") as string,
        email: (fd.get("email") as string) || undefined,
        zone: fd.get("zone") as string,
        statut: statut as any,
      },
      {
        onSuccess: () => {
          toast.success("Demarcheur ajoute avec succes")
          setOpen(false)
        },
        onError: () => toast.error("Erreur lors de l'ajout"),
      }
    )
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="gap-2">
          <Plus className="h-4 w-4" />
          Ajouter un demarcheur
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Ajouter un demarcheur</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4 mt-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-2">
              <Label htmlFor="nom">Nom</Label>
              <Input id="nom" name="nom" placeholder="Ex: OUEDRAOGO" required />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="prenom">Prenom</Label>
              <Input id="prenom" name="prenom" placeholder="Ex: Abdoul Karim" required />
            </div>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-2">
              <Label htmlFor="telephone">Telephone</Label>
              <Input id="telephone" name="telephone" placeholder="+226 XX XX XX XX" required />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" name="email" type="email" placeholder="email@exemple.com" />
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="zone">{"Zone d'intervention"}</Label>
            <Input id="zone" name="zone" placeholder="Ex: Ouaga 2000, Koudougou" required />
          </div>
          <div className="flex flex-col gap-2">
            <Label>Statut</Label>
            <Select value={statut} onValueChange={setStatut}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="actif">Actif</SelectItem>
                <SelectItem value="inactif">Inactif</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>Annuler</Button>
            <Button type="submit" disabled={addDem.isPending}>
              {addDem.isPending ? "Enregistrement..." : "Enregistrer"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
