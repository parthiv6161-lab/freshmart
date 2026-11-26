import { NextResponse } from "next/server";
import { badRequest, readJson, requireAdmin } from "@/lib/apiAuth";
import { getDb, nowIso } from "@/lib/db";
import { getAdminOrderById } from "@/lib/orders";
import { cleanNote } from "@/lib/validation";
import type { OrderStatus } from "@/lib/types";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const STATUSES: OrderStatus[] = [
  "new",
  "confirmed",
  "processing",
  "ready",
  "delivered",
  "cancelled",
];

export async function POST(
  request: Request,
  { params }: { params: { id: string } },
) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;
  const body = await readJson(request);
  if (!body || typeof body !== "object") return badRequest("Invalid request");
  const status = String((body as { status?: unknown }).status || "");
  if (!STATUSES.includes(status as OrderStatus)) {
    return badRequest("Invalid order status");
  }
  const note = cleanNote((body as { note?: unknown }).note, 500);
  const db = getDb();
  const existing = getAdminOrderById(params.id);
  if (!existing) return badRequest("Order not found", 404);
  if (existing.orderStatus === status) return badRequest("Status is already set");

  const timestamp = nowIso();
  let committed = false;
  try {
    db.exec("BEGIN IMMEDIATE");
    db.prepare(
      "UPDATE orders SET order_status = ?, updated_at = ? WHERE id = ?",
    ).run(status, timestamp, params.id);
    db.prepare(
      `INSERT INTO order_status_events (
         order_id, from_status, to_status, admin_identity, note, created_at
       ) VALUES (?, ?, ?, ?, ?, ?)`,
    ).run(
      params.id,
      existing.orderStatus,
      status,
      auth.session.adminIdentity,
      note,
      timestamp,
    );
    db.exec("COMMIT");
    committed = true;
  } catch (error) {
    if (!committed) {
      try {
        db.exec("ROLLBACK");
      } catch {
        undefined;
      }
    }
    console.error("Failed to update order status", error);
    return badRequest("Could not update order status", 500);
  }
  return NextResponse.json({ ok: true, order: getAdminOrderById(params.id) });
}
