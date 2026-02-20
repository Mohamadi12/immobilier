import { NextRequest, NextResponse } from "next/server";
import { store } from "@/lib/data/store";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const client = store.getClient(id);
  if (!client)
    return NextResponse.json(
      { success: false, message: "Client non trouve" },
      { status: 404 },
    );
  return NextResponse.json({ success: true, data: client });
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const body = await req.json();
  if (body.interaction) {
    const inter = store.addInteraction(id, body.interaction);
    if (!inter)
      return NextResponse.json(
        { success: false, message: "Client non trouve" },
        { status: 404 },
      );
    return NextResponse.json({ success: true, data: store.getClient(id) });
  }
  const updated = store.updateClient(id, body);
  if (!updated)
    return NextResponse.json(
      { success: false, message: "Client non trouve" },
      { status: 404 },
    );
  return NextResponse.json({ success: true, data: updated });
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const deleted = store.deleteClient(id);
  if (!deleted)
    return NextResponse.json(
      { success: false, message: "Client non trouve" },
      { status: 404 },
    );
  return NextResponse.json({ success: true });
}
