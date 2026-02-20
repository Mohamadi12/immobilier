import { NextRequest, NextResponse } from "next/server";
import { store } from "@/lib/data/store";

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  let dems = store.getDemarcheurs();
  const statut = searchParams.get("statut");
  const search = searchParams.get("search");
  if (statut) dems = dems.filter((d) => d.statut === statut);
  if (search) {
    const s = search.toLowerCase();
    dems = dems.filter(
      (d) =>
        d.nom.toLowerCase().includes(s) ||
        d.prenom.toLowerCase().includes(s) ||
        d.zone.toLowerCase().includes(s),
    );
  }
  return NextResponse.json({ success: true, data: dems, total: dems.length });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const dem = store.addDemarcheur(body);
  return NextResponse.json({ success: true, data: dem }, { status: 201 });
}
