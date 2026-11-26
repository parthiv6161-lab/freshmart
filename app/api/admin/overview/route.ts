import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/apiAuth";
import { getDashboardStats } from "@/lib/orders";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;
  return NextResponse.json({
    identity: auth.session.adminIdentity,
    ...getDashboardStats(),
  });
}
