"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Plus } from "lucide-react"
import { toast } from "sonner"
import { useAddBien } from "@/hooks/use-api"

const AddBienDialog = () => {
  const [open, setOpen] = useState(false)
  const addBien = useAddBien()
  const [type, setType] = useState("")
  const [transaction, setTransaction] = useState("")
  const [titrePropiete, setTitrePropiete] = useState("")
  
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) =>{
   e.preventDefault()
    const fd = new FormData(e.currentTarget)

    addBien.mutate(
      {
        titre: fd.get("titre") as string,
        reference: fd.get("reference") as string,
        type: type as any,
        transaction: transaction as any,
        titrePropriete: titrePropiete as any,
        prix: Number(fd.get("prix")),
        superficie: Number(fd.get("superficie")),
        localisation: {
          ville: fd.get("ville") as string,
          quartier: fd.get("quartier") as string,
        },
        caracteristiques: {
          chambres: Number(fd.get("chambres")) || 0,
          salons: Number(fd.get("salons")) || 0,
          douches: Number(fd.get("douches")) || 0,
          garages: Number(fd.get("garages")) || 0,
        },
        description: fd.get("description") as string || "",
        statut: "disponible",
        photos: [],
      },
      {
        onSuccess: () => {
          toast.success("Bien ajoute avec succes")
          setOpen(false)
          setType("")
          setTransaction("")
          setTitrePropiete("")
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
          Ajouter un bien
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Ajouter un nouveau bien</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4 mt-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-2">
              <Label htmlFor="titre">Titre du bien</Label>
              <Input id="titre" name="titre" placeholder="Ex: Villa moderne Ouaga 2000" required />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="reference">Reference</Label>
              <Input id="reference" name="reference" placeholder="Ex: BN-2025-011" required />
            </div>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="flex flex-col gap-2">
              <Label>Type de bien</Label>
              <Select value={type} onValueChange={setType} required>
                <SelectTrigger><SelectValue placeholder="Type" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="terrain">Terrain</SelectItem>
                  <SelectItem value="maison">Maison</SelectItem>
                  <SelectItem value="villa">Villa</SelectItem>
                  <SelectItem value="duplex">Duplex</SelectItem>
                  <SelectItem value="appartement">Appartement</SelectItem>
                  <SelectItem value="immeuble">Immeuble</SelectItem>
                  <SelectItem value="bureau">Bureau</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-2">
              <Label>Transaction</Label>
              <Select value={transaction} onValueChange={setTransaction} required>
                <SelectTrigger><SelectValue placeholder="Transaction" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="vente">Vente</SelectItem>
                  <SelectItem value="location">Location</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-2">
              <Label>Titre propriete</Label>
              <Select value={titrePropiete} onValueChange={setTitrePropiete} required>
                <SelectTrigger><SelectValue placeholder="Titre" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="PUH">PUH</SelectItem>
                  <SelectItem value="TF">TF</SelectItem>
                  <SelectItem value="attestation_villageoise">Attestation villageoise</SelectItem>
                  <SelectItem value="titre_foncier">Titre foncier</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-2">
              <Label htmlFor="prix">Prix (FCFA)</Label>
              <Input id="prix" name="prix" type="number" placeholder="Ex: 85000000" required />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="superficie">Superficie (m2)</Label>
              <Input id="superficie" name="superficie" type="number" placeholder="Ex: 300" required />
            </div>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-2">
              <Label htmlFor="ville">Ville</Label>
              <Input id="ville" name="ville" placeholder="Ex: Ouagadougou" required />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="quartier">Quartier</Label>
              <Input id="quartier" name="quartier" placeholder="Ex: Ouaga 2000 Zone C" required />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="chambres">Chambres</Label>
              <Input id="chambres" name="chambres" type="number" placeholder="0" />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="salons">Salons</Label>
              <Input id="salons" name="salons" type="number" placeholder="0" />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="douches">Douches</Label>
              <Input id="douches" name="douches" type="number" placeholder="0" />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="garages">Garages</Label>
              <Input id="garages" name="garages" type="number" placeholder="0" />
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="description">Description</Label>
            <Textarea id="description" name="description" placeholder="Description detaillee du bien..." rows={3} />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>Annuler</Button>
            <Button type="submit" disabled={addBien.isPending}>
              {addBien.isPending ? "Enregistrement..." : "Enregistrer le bien"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export default AddBienDialog