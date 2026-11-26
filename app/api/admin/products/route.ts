import { NextResponse } from "next/server";
import { badRequest, readJson, requireAdmin } from "@/lib/apiAuth";
import { getDb } from "@/lib/db";
import { isCategoryId, type CategoryId } from "@/lib/categories";
import { listProducts } from "@/lib/orders";
import {
  productShapes,
  type ProductShape,
} from "@/lib/products";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

type ProductInput = {
  name: string;
  category: CategoryId;
  price: number;
  discount: number;
  image: string | null;
  active: number;
  description: string;
  unit: string;
  shape: ProductShape;
  color: string;
  accent: string;
  badge: string | null;
};

function clean(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function parseInput(body: unknown): { ok: true; value: ProductInput } | { ok: false; error: string } {
  if (!body || typeof body !== "object") return { ok: false, error: "Invalid request" };
  const input = body as Record<string, unknown>;
  const name = clean(input.name, 100);
  const category = clean(input.category, 40);
  const price = Number(input.price);
  const discount = Number(input.discount);
  const imageValue = clean(input.image, 200);
  const unit = clean(input.unit, 40);
  const description = clean(input.description, 500);
  const shape = clean(input.shape, 40);
  const color = clean(input.color, 20);
  const accent = clean(input.accent, 20);
  const badge = clean(input.badge, 30);
  const active = input.active === true || input.active === 1 || input.active === "1" ? 1 : 0;

  if (name.length < 2) return { ok: false, error: "Product name is required" };
  if (!isCategoryId(category)) return { ok: false, error: "Choose a valid category" };
  if (!Number.isFinite(price) || price < 0 || price > 1000000) {
    return { ok: false, error: "Price must be between 0 and 1,000,000" };
  }
  if (!Number.isInteger(discount) || discount < 0 || discount > 90) {
    return { ok: false, error: "Discount must be between 0 and 90 percent" };
  }
  if (imageValue && !imageValue.startsWith("/")) {
    return { ok: false, error: "Image must be a local path starting with /" };
  }
  if (!/^#[0-9a-fA-F]{6}$/.test(color) || !/^#[0-9a-fA-F]{6}$/.test(accent)) {
    return { ok: false, error: "Colours must be valid hex values" };
  }
  if (!productShapes.includes(shape as ProductShape)) {
    return { ok: false, error: "Choose a valid product shape" };
  }

  return {
    ok: true,
    value: {
      name,
      category,
      price: Math.round(price),
      discount: Math.round(discount),
      image: imageValue || null,
      active,
      description: description || `${name} from Freshmart.`,
      unit: unit || "1 pc",
      shape: shape as ProductShape,
      color,
      accent,
      badge: badge || null,
    },
  };
}

function slug(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 70);
}

export async function GET() {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;
  return NextResponse.json({ products: listProducts() });
}

export async function POST(request: Request) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;
  const body = await readJson(request);
  const parsed = parseInput(body);
  if (!parsed.ok) return badRequest(parsed.error);
  const value = parsed.value;
  const db = getDb();
  const requestedId =
    body && typeof body === "object"
      ? clean((body as Record<string, unknown>).id, 80)
      : "";
  const id = slug(requestedId) || `${slug(value.name)}-${Math.random().toString(36).slice(2, 8)}`;
  if (!/^[a-z0-9-]{2,80}$/.test(id)) {
    return badRequest("Product ID may only contain lowercase letters, numbers and hyphens");
  }
  if (db.prepare("SELECT 1 FROM products WHERE id = ?").get(id)) {
    return badRequest("A product with this ID already exists", 409);
  }

  db.prepare(
    `INSERT INTO products (
       id, name, category, price, discount, image, active,
       description, unit, shape, color, accent, badge
     ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  ).run(
    id,
    value.name,
    value.category,
    value.price,
    value.discount,
    value.image,
    value.active,
    value.description,
    value.unit,
    value.shape,
    value.color,
    value.accent,
    value.badge,
  );
  return NextResponse.json({ ok: true, products: listProducts() }, { status: 201 });
}

export async function PUT(
  request: Request,
  { params }: { params: { id: string } },
) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;
  const db = getDb();
  if (!db.prepare("SELECT 1 FROM products WHERE id = ?").get(params.id)) {
    return badRequest("Product not found", 404);
  }
  const body = await readJson(request);
  const parsed = parseInput(body);
  if (!parsed.ok) return badRequest(parsed.error);
  const value = parsed.value;

  db.prepare(
    `UPDATE products SET
       name = ?, category = ?, price = ?, discount = ?, image = ?, active = ?,
       description = ?, unit = ?, shape = ?, color = ?, accent = ?, badge = ?
     WHERE id = ?`,
  ).run(
    value.name,
    value.category,
    value.price,
    value.discount,
    value.image,
    value.active,
    value.description,
    value.unit,
    value.shape,
    value.color,
    value.accent,
    value.badge,
    params.id,
  );
  return NextResponse.json({ ok: true, products: listProducts() });
}
