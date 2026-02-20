import { NextRequest, NextResponse } from "next/server";
import { store } from "@/lib/data/store";

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  let ouvriers = store.getOuvriers();
  const specialite = searchParams.get("specialite");
  const disponible = searchParams.get("disponible");
  const search = searchParams.get("search");

  if (specialite)
    ouvriers = ouvriers.filter((o) => o.specialite === specialite);
  if (disponible !== null && disponible !== undefined && disponible !== "") {
    ouvriers = ouvriers.filter((o) => o.disponible === (disponible === "true"));
  }
  if (search) {
    const s = search.toLowerCase();
    ouvriers = ouvriers.filter(
      (o) =>
        o.nom.toLowerCase().includes(s) ||
        o.prenom.toLowerCase().includes(s) ||
        o.specialite.toLowerCase().includes(s),
    );
  }

  return NextResponse.json({
    success: true,
    data: ouvriers,
    total: ouvriers.length,
  });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const ouvrier = store.addOuvrier(body);
  return NextResponse.json({ success: true, data: ouvrier }, { status: 201 });
}
