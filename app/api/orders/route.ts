import { NextResponse } from "next/server";
import { createOrderId, getDb, getSettings, hashValue, nowIso, randomToken } from "@/lib/db";
import { badRequest, readJson } from "@/lib/apiAuth";
import { calculateCheckoutTotals, validateCheckout } from "@/lib/validation";
import { getProductImage } from "@/lib/productImages";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST(request: Request) {
  const body = await readJson(request);
  const validated = validateCheckout(body);
  if (!validated.ok) return badRequest(validated.error);

  const db = getDb();
  const settings = getSettings(db);
  const totals = calculateCheckoutTotals(validated.value.lines, settings);
  const timestamp = nowIso();
  const orderId = createOrderId(db);
  const accessToken = randomToken(24);

  let committed = false;
  try {
    db.exec("BEGIN IMMEDIATE");
    let customerId: string | undefined;
    const existing = db
      .prepare("SELECT id FROM customers WHERE phone = ?")
      .get(validated.value.phone) as { id: string } | undefined;
    if (existing) {
      customerId = existing.id;
      db.prepare(
        "UPDATE customers SET name = ?, email = ?, address = ? WHERE id = ?",
      ).run(
        validated.value.name,
        validated.value.email,
        validated.value.address,
        customerId,
      );
    } else {
      customerId = `CUS-${randomToken(10)}`;
      db.prepare(
        `INSERT INTO customers (id, name, phone, email, address, created_at)
         VALUES (?, ?, ?, ?, ?, ?)`,
      ).run(
        customerId,
        validated.value.name,
        validated.value.phone,
        validated.value.email,
        validated.value.address,
        timestamp,
      );
    }

    db.prepare(
      `INSERT INTO orders (
         id, customer_id, subtotal, savings, delivery_charge, total,
         payment_method, payment_status, order_status, notes,
         access_token_hash, created_at, updated_at
       ) VALUES (?, ?, ?, ?, ?, ?, ?, 'pending', 'new', ?, ?, ?, ?)`,
    ).run(
      orderId,
      customerId,
      totals.subtotal,
      totals.savings,
      totals.deliveryCharge,
      totals.total,
      validated.value.paymentMethod,
      validated.value.notes,
      hashValue(accessToken),
      timestamp,
      timestamp,
    );

    const insertItem = db.prepare(
      `INSERT INTO order_items (
         order_id, product_id, name, unit, image, quantity, unit_price, line_total
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    );
    for (const line of totals.pricedLines) {
      insertItem.run(
        orderId,
        line.productId,
        line.name,
        line.unit,
        getProductImage(line.productId),
        line.quantity,
        line.unitPrice,
        line.lineTotal,
      );
    }

    db.prepare(
      `INSERT INTO payments (
         order_id, method, status, amount, created_at, updated_at
       ) VALUES (?, ?, 'pending', ?, ?, ?)`,
    ).run(orderId, validated.value.paymentMethod, totals.total, timestamp, timestamp);

    db.prepare(
      `INSERT INTO payment_events (
         order_id, from_status, to_status, action, admin_identity, note, created_at
       ) VALUES (?, NULL, 'pending', 'order_placed', NULL, ?, ?)`,
    ).run(
      orderId,
      validated.value.paymentMethod === "cod" || validated.value.paymentMethod === "cash"
        ? "Payment collected on delivery — awaiting admin receipt confirmation."
        : "Payment confirmation must come from a trusted gateway before approval.",
      timestamp,
    );

    db.prepare(
      `INSERT INTO order_status_events (
         order_id, from_status, to_status, admin_identity, note, created_at
       ) VALUES (?, NULL, 'new', NULL, 'Order placed by customer', ?)`,
    ).run(orderId, timestamp);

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
    console.error("Failed to create order", error);
    return badRequest("Could not save your order. Please try again.", 500);
  }

  return NextResponse.json(
    { ok: true, orderId, accessToken },
    { status: 201 },
  );
}
