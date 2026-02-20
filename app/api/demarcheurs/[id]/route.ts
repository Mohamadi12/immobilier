import { NextRequest, NextResponse } from "next/server";
import { store } from "@/lib/data/store";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const dem = store.getDemarcheur(id);
  if (!dem)
    return NextResponse.json(
      { success: false, message: "Demarcheur non trouve" },
      { status: 404 },
    );
  return NextResponse.json({ success: true, data: dem });
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const body = await req.json();
  const updated = store.updateDemarcheur(id, body);
  if (!updated)
    return NextResponse.json(
      { success: false, message: "Demarcheur non trouve" },
      { status: 404 },
    );
  return NextResponse.json({ success: true, data: updated });
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const deleted = store.deleteDemarcheur(id);
  if (!deleted)
    return NextResponse.json(
      { success: false, message: "Demarcheur non trouve" },
      { status: 404 },
    );
  return NextResponse.json({ success: true });
}
