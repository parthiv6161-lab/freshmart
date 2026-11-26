import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/apiAuth";
import { listAdminOrders } from "@/lib/orders";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(request: Request) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;
  const params = new URL(request.url).searchParams;
  const orders = listAdminOrders({
    q: params.get("q")?.trim().slice(0, 100) || undefined,
    status: params.get("status") || undefined,
    payment: params.get("payment") || undefined,
  });
  return NextResponse.json({ orders });
}
