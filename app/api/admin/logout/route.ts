import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/apiAuth";
import { destroyAdminSession } from "@/lib/auth";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST() {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;
  await destroyAdminSession();
  return NextResponse.json({ ok: true });
}
