import { NextRequest, NextResponse } from "next/server";
import { store } from "@/lib/data/store";

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  let campagnes = store.getCampagnes();
  const statut = searchParams.get("statut");
  const canal = searchParams.get("canal");
  if (statut) campagnes = campagnes.filter((c) => c.statut === statut);
  if (canal) campagnes = campagnes.filter((c) => c.canal === canal);
  return NextResponse.json({
    success: true,
    data: campagnes,
    total: campagnes.length,
  });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const campagne = store.addCampagne(body);
  return NextResponse.json({ success: true, data: campagne }, { status: 201 });
}

export async function PUT(req: NextRequest) {
  const body = await req.json();
  const { id, ...data } = body;
  const updated = store.updateCampagne(id, data);
  if (!updated) return NextResponse.json({ success: false }, { status: 404 });
  return NextResponse.json({ success: true, data: updated });
}

export async function DELETE(req: NextRequest) {
  const { id } = await req.json();
  const deleted = store.deleteCampagne(id);
  if (!deleted) return NextResponse.json({ success: false }, { status: 404 });
  return NextResponse.json({ success: true });
}
