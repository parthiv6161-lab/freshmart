import { NextResponse } from "next/server";
import { badRequest, readJson, requireAdmin } from "@/lib/apiAuth";
import { getDb, nowIso } from "@/lib/db";
import { getAdminOrderById } from "@/lib/orders";
import { cleanNote } from "@/lib/validation";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST(
  request: Request,
  { params }: { params: { id: string } },
) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;
  const body = await readJson(request);
  if (!body || typeof body !== "object") return badRequest("Invalid request");
  const note = cleanNote((body as { note?: unknown }).note, 1000);
  if (!note) return badRequest("Write a note before saving");
  if (!getAdminOrderById(params.id)) return badRequest("Order not found", 404);

  getDb()
    .prepare(
      `INSERT INTO admin_notes (order_id, note, admin_identity, created_at)
       VALUES (?, ?, ?, ?)`,
    )
    .run(params.id, note, auth.session.adminIdentity, nowIso());
  return NextResponse.json({ ok: true, order: getAdminOrderById(params.id) });
}
