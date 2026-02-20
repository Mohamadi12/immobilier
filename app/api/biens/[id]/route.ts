import { NextRequest, NextResponse } from "next/server";
import { store } from "@/lib/data/store";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const bien = store.getBien(id);
  if (!bien)
    return NextResponse.json(
      { success: false, message: "Bien non trouve" },
      { status: 404 },
    );
  return NextResponse.json({ success: true, data: bien });
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const body = await req.json();
  const updated = store.updateBien(id, body);
  if (!updated)
    return NextResponse.json(
      { success: false, message: "Bien non trouve" },
      { status: 404 },
    );
  return NextResponse.json({ success: true, data: updated });
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const deleted = store.deleteBien(id);
  if (!deleted)
    return NextResponse.json(
      { success: false, message: "Bien non trouve" },
      { status: 404 },
    );
  return NextResponse.json({ success: true });
}
