import { NextResponse } from "next/server";
import { listCatalogProducts } from "@/lib/db";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export function GET() {
  return NextResponse.json({ products: listCatalogProducts(true) });
}
