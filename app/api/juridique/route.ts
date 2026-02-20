import { NextRequest, NextResponse } from "next/server";
import { store } from "@/lib/data/store";

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const view = searchParams.get("view");

  if (view === "litiges") {
    return NextResponse.json({ success: true, data: store.getLitiges() });
  }

  let docs = store.getDocuments();
  const type = searchParams.get("type");
  const statut = searchParams.get("statut");
  if (type) docs = docs.filter((d) => d.type === type);
  if (statut) docs = docs.filter((d) => d.statut === statut);

  return NextResponse.json({ success: true, data: docs, total: docs.length });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  if (body._entity === "litige") {
    const { _entity, ...data } = body;
    const litige = store.addLitige(data);
    return NextResponse.json({ success: true, data: litige }, { status: 201 });
  }
  const doc = store.addDocument(body);
  return NextResponse.json({ success: true, data: doc }, { status: 201 });
}

export async function PUT(req: NextRequest) {
  const body = await req.json();
  const { id, _entity, ...data } = body;
  if (_entity === "litige") {
    const updated = store.updateLitige(id, data);
    if (!updated) return NextResponse.json({ success: false }, { status: 404 });
    return NextResponse.json({ success: true, data: updated });
  }
  const updated = store.updateDocument(id, data);
  if (!updated) return NextResponse.json({ success: false }, { status: 404 });
  return NextResponse.json({ success: true, data: updated });
}

export async function DELETE(req: NextRequest) {
  const { id } = await req.json();
  const deleted = store.deleteDocument(id);
  if (!deleted) return NextResponse.json({ success: false }, { status: 404 });
  return NextResponse.json({ success: true });
}
