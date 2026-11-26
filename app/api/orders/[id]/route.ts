import { NextResponse } from "next/server";
import { badRequest } from "@/lib/apiAuth";
import { getCustomerOrderById } from "@/lib/orders";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export function GET(
  request: Request,
  { params }: { params: { id: string } },
) {
  const token = new URL(request.url).searchParams.get("token") || "";
  if (!token) return badRequest("Order access token is required", 401);
  const order = getCustomerOrderById(params.id, token);
  if (!order) return badRequest("Order not found", 404);
  return NextResponse.json({ order });
}
