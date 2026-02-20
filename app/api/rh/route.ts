import { NextRequest, NextResponse } from "next/server";
import { store } from "@/lib/data/store";

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const view = searchParams.get("view");

  if (view === "presences") {
    return NextResponse.json({ success: true, data: store.getPresences() });
  }
  if (view === "formations") {
    return NextResponse.json({ success: true, data: store.getFormations() });
  }

  let employes = store.getEmployes();
  const departement = searchParams.get("departement");
  const statut = searchParams.get("statut");
  if (departement)
    employes = employes.filter((e) => e.departement === departement);
  if (statut) employes = employes.filter((e) => e.statut === statut);

  return NextResponse.json({
    success: true,
    data: employes,
    total: employes.length,
  });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const employe = store.addEmploye(body);
  return NextResponse.json({ success: true, data: employe }, { status: 201 });
}

export async function PUT(req: NextRequest) {
  const body = await req.json();
  const { id, ...data } = body;
  const updated = store.updateEmploye(id, data);
  if (!updated) return NextResponse.json({ success: false }, { status: 404 });
  return NextResponse.json({ success: true, data: updated });
}

export async function DELETE(req: NextRequest) {
  const { id } = await req.json();
  const deleted = store.deleteEmploye(id);
  if (!deleted) return NextResponse.json({ success: false }, { status: 404 });
  return NextResponse.json({ success: true });
}
