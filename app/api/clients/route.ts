import { NextRequest, NextResponse } from "next/server";
import { store } from "@/lib/data/store";

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  let clients = store.getClients();
  const type = searchParams.get("type");
  const statut = searchParams.get("statut");
  const search = searchParams.get("search");
  if (type) clients = clients.filter((c) => c.type === type);
  if (statut) clients = clients.filter((c) => c.statut === statut);
  if (search) {
    const s = search.toLowerCase();
    clients = clients.filter(
      (c) =>
        c.nom.toLowerCase().includes(s) ||
        c.prenom.toLowerCase().includes(s) ||
        (c.email && c.email.toLowerCase().includes(s)),
    );
  }
  return NextResponse.json({
    success: true,
    data: clients,
    total: clients.length,
  });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const client = store.addClient(body);
  return NextResponse.json({ success: true, data: client }, { status: 201 });
}
