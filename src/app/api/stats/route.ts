import { NextResponse } from "next/server";
import { isPanelAuthenticated } from "@/lib/auth";
import { getStatsSummary, resetAnalyticsOnly } from "@/lib/store";

export async function GET() {
  if (!(await isPanelAuthenticated())) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }
  const summary = await getStatsSummary();
  return NextResponse.json(summary);
}

export async function DELETE() {
  if (!(await isPanelAuthenticated())) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }
  await resetAnalyticsOnly();
  const summary = await getStatsSummary();
  return NextResponse.json({ ok: true, summary });
}
