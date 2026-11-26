import { NextResponse } from "next/server";
import { badRequest, readJson, requireAdmin } from "@/lib/apiAuth";
import { getSettings, saveSettings } from "@/lib/db";
import { normalizePricing } from "@/lib/pricing";
import type { PricingSettings } from "@/lib/types";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;
  return NextResponse.json({ settings: getSettings() });
}

export async function PUT(request: Request) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;
  const body = await readJson(request);
  if (!body || typeof body !== "object") return badRequest("Invalid request");
  const input = body as Partial<PricingSettings>;
  const charge = Number(input.deliveryCharge);
  const threshold = Number(input.freeDeliveryThreshold);
  if (!Number.isFinite(charge) || charge < 0 || charge > 10000) {
    return badRequest("Delivery charge must be between 0 and 10,000");
  }
  if (!Number.isFinite(threshold) || threshold < 0 || threshold > 1000000) {
    return badRequest("Free delivery threshold is invalid");
  }
  const settings = normalizePricing({
    storeName: input.storeName,
    deliveryCharge: charge,
    freeDeliveryThreshold: threshold,
  });
  saveSettings(settings);
  return NextResponse.json({ ok: true, settings });
}
