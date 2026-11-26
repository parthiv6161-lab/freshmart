import { NextResponse } from "next/server";
import { badRequest, readJson, requireAdmin } from "@/lib/apiAuth";
import { getDb, nowIso } from "@/lib/db";
import { getAdminOrderById } from "@/lib/orders";
import { cleanNote } from "@/lib/validation";
import type { PaymentStatus } from "@/lib/types";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const CASH_METHODS = new Set(["cod", "cash"]);

export async function POST(
  request: Request,
  { params }: { params: { id: string } },
) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;
  const body = await readJson(request);
  if (!body || typeof body !== "object") return badRequest("Invalid request");
  const action = String((body as { action?: unknown }).action || "");
  const note = cleanNote((body as { note?: unknown }).note, 500);

  if (!["mark_received", "approve", "reject"].includes(action)) {
    return badRequest("Invalid payment action");
  }
  if (action === "reject" && !note) {
    return badRequest("A rejection reason is required");
  }

  const order = getAdminOrderById(params.id);
  if (!order || !order.payment) return badRequest("Order not found", 404);
  if (!CASH_METHODS.has(order.paymentMethod) && action !== "reject") {
    return badRequest(
      "Online payments require verified gateway confirmation. Manual receipt and approval are disabled.",
      403,
    );
  }

  const current = order.payment.status;
  if (action === "mark_received" && current !== "pending") {
    return badRequest("Only pending payments can be marked as received", 409);
  }
  if (action === "approve" && current !== "received") {
    return badRequest("Confirm receipt of cash before approving payment", 409);
  }
  if (action === "reject" && !["pending", "received"].includes(current)) {
    return badRequest("This payment can no longer be rejected", 409);
  }

  const nextStatus: PaymentStatus =
    action === "mark_received"
      ? "received"
      : action === "approve"
        ? "approved"
        : "rejected";
  const timestamp = nowIso();
  const identity = auth.session.adminIdentity;
  const db = getDb();
  let committed = false;

  try {
    db.exec("BEGIN IMMEDIATE");
    db.prepare(
      `UPDATE payments SET
         status = ?, updated_at = ?,
         received_at = CASE WHEN ? = 'received' THEN ? ELSE received_at END,
         approved_at = CASE WHEN ? = 'approved' THEN ? ELSE approved_at END,
         rejected_at = CASE WHEN ? = 'rejected' THEN ? ELSE rejected_at END,
         received_by = CASE WHEN ? = 'received' THEN ? ELSE received_by END,
         approved_by = CASE WHEN ? = 'approved' THEN ? ELSE approved_by END,
         rejected_by = CASE WHEN ? = 'rejected' THEN ? ELSE rejected_by END,
         verification_note = COALESCE(?, verification_note)
       WHERE order_id = ?`,
    ).run(
      nextStatus,
      timestamp,
      nextStatus,
      timestamp,
      nextStatus,
      timestamp,
      nextStatus,
      timestamp,
      nextStatus,
      identity,
      nextStatus,
      identity,
      nextStatus,
      identity,
      note,
      params.id,
    );
    db.prepare(
      "UPDATE orders SET payment_status = ?, updated_at = ? WHERE id = ?",
    ).run(nextStatus, timestamp, params.id);
    db.prepare(
      `INSERT INTO payment_events (
         order_id, payment_id, from_status, to_status, action,
         admin_identity, note, created_at
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    ).run(
      params.id,
      order.payment.id,
      current,
      nextStatus,
      action,
      identity,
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
    console.error("Failed to update payment", error);
    return badRequest("Could not update payment status", 500);
  }

  return NextResponse.json({ ok: true, order: getAdminOrderById(params.id) });
}
