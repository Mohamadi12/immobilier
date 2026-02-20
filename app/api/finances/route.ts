import { NextRequest, NextResponse } from "next/server";
import { store } from "@/lib/data/store";

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const view = searchParams.get("view");

  if (view === "summary") {
    return NextResponse.json({
      success: true,
      data: store.getFinanceSummary(),
    });
  }

  let transactions = store.getTransactions();
  const type = searchParams.get("type");
  const statut = searchParams.get("statut");
  const search = searchParams.get("search");
  if (type) transactions = transactions.filter((t) => t.type === type);
  if (statut) transactions = transactions.filter((t) => t.statut === statut);
  if (search) {
    const s = search.toLowerCase();
    transactions = transactions.filter((t) =>
      t.description.toLowerCase().includes(s),
    );
  }
  return NextResponse.json({
    success: true,
    data: transactions,
    total: transactions.length,
  });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const tx = store.addTransaction(body);
  return NextResponse.json({ success: true, data: tx }, { status: 201 });
}

export async function PUT(req: NextRequest) {
  const body = await req.json();
  const { id, ...data } = body;
  const updated = store.updateTransaction(id, data);
  if (!updated)
    return NextResponse.json(
      { success: false, message: "Transaction non trouvee" },
      { status: 404 },
    );
  return NextResponse.json({ success: true, data: updated });
}

export async function DELETE(req: NextRequest) {
  const { id } = await req.json();
  const deleted = store.deleteTransaction(id);
  if (!deleted)
    return NextResponse.json(
      { success: false, message: "Transaction non trouvee" },
      { status: 404 },
    );
  return NextResponse.json({ success: true });
}
