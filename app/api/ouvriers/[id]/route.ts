import { NextRequest, NextResponse } from "next/server";
import { store } from "@/lib/data/store";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const ouvrier = store.getOuvrier(id);
  if (!ouvrier)
    return NextResponse.json(
      { success: false, message: "Ouvrier non trouve" },
      { status: 404 },
    );
  return NextResponse.json({ success: true, data: ouvrier });
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const body = await req.json();
  if (body._action === "assign_chantier") {
    const result = store.assignChantier(id, body.chantier);
    if (!result) return NextResponse.json({ success: false }, { status: 404 });
    return NextResponse.json({ success: true, data: result });
  }
  if (body._action === "add_avis") {
    const result = store.addAvis(id, body.avis);
    if (!result) return NextResponse.json({ success: false }, { status: 404 });
    return NextResponse.json({ success: true, data: store.getOuvrier(id) });
  }
  const updated = store.updateOuvrier(id, body);
  if (!updated)
    return NextResponse.json(
      { success: false, message: "Ouvrier non trouve" },
      { status: 404 },
    );
  return NextResponse.json({ success: true, data: updated });
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const deleted = store.deleteOuvrier(id);
  if (!deleted)
    return NextResponse.json(
      { success: false, message: "Ouvrier non trouve" },
      { status: 404 },
    );
  return NextResponse.json({ success: true });
}
