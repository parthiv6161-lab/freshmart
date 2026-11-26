import { NextResponse } from "next/server";
import { badRequest, requireAdmin } from "@/lib/apiAuth";
import { getAdminOrderById } from "@/lib/orders";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(
  _request: Request,
  { params }: { params: { id: string } },
) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;
  const order = getAdminOrderById(params.id);
  if (!order) return badRequest("Order not found", 404);
  return NextResponse.json({ order });
}
