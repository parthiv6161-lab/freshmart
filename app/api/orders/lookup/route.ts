import { NextResponse } from "next/server";
import { badRequest, readJson } from "@/lib/apiAuth";
import { getCustomerOrderByPhone } from "@/lib/orders";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const attempts = new Map<string, { count: number; resetAt: number }>();

function clientKey(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  return forwarded?.split(",")[0]?.trim() || "local";
}

function rateLimited(key: string): boolean {
  const now = Date.now();
  const entry = attempts.get(key);
  if (!entry || entry.resetAt <= now) {
    attempts.set(key, { count: 1, resetAt: now + 15 * 60 * 1000 });
    return false;
  }
  entry.count += 1;
  return entry.count > 10;
}

function clean(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

export async function POST(request: Request) {
  if (rateLimited(clientKey(request))) {
    return badRequest("Too many lookup attempts. Try again later.", 429);
  }
  const body = await readJson(request);
  if (!body || typeof body !== "object") return badRequest("Invalid request");
  const input = body as Record<string, unknown>;
  const orderId = clean(input.orderId, 40).toUpperCase();
  const phone = clean(input.phone, 20).replace(/\D/g, "");
  if (!/^FM-\d{8}-[A-F0-9]{8}$/.test(orderId)) {
    return badRequest("Enter a valid order ID");
  }
  if (phone.length < 10 || phone.length > 15) {
    return badRequest("Enter the phone number used for this order");
  }
  const order = getCustomerOrderByPhone(orderId, phone);
  if (!order) return badRequest("Order ID and phone number do not match", 404);
  return NextResponse.json({ order });
}
