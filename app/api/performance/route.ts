import { NextResponse } from "next/server";
import {
  mockPerformanceData,
  mockClassement,
} from "@/lib/data/mock-performance";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const view = searchParams.get("view");

  if (view === "classement") {
    return NextResponse.json({ success: true, data: mockClassement });
  }

  const demarcheurId = searchParams.get("demarcheurId");
  let filtered = [...mockPerformanceData];

  if (demarcheurId)
    filtered = filtered.filter((p) => p.demarcheurId === demarcheurId);

  return NextResponse.json({ success: true, data: filtered });
}
