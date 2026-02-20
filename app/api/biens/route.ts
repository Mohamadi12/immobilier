import { NextRequest, NextResponse } from "next/server";
import { store } from "@/lib/data/store";

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  let biens = store.getBiens();
  const type = searchParams.get("type");
  const statut = searchParams.get("statut");
  const transaction = searchParams.get("transaction");
  const search = searchParams.get("search");
  const page = parseInt(searchParams.get("page") || "1");
  const pageSize = parseInt(searchParams.get("pageSize") || "50");

  if (type) biens = biens.filter((b) => b.type === type);
  if (statut) biens = biens.filter((b) => b.statut === statut);
  if (transaction) biens = biens.filter((b) => b.transaction === transaction);
  if (search) {
    const s = search.toLowerCase();
    biens = biens.filter(
      (b) =>
        b.titre.toLowerCase().includes(s) ||
        b.reference.toLowerCase().includes(s) ||
        b.localisation.quartier.toLowerCase().includes(s) ||
        b.localisation.ville.toLowerCase().includes(s),
    );
  }

  const total = biens.length;
  const start = (page - 1) * pageSize;
  const data = biens.slice(start, start + pageSize);

  return NextResponse.json({
    success: true,
    data,
    total,
    page,
    pageSize,
    totalPages: Math.ceil(total / pageSize),
  });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const bien = store.addBien(body);
  return NextResponse.json({ success: true, data: bien }, { status: 201 });
}
