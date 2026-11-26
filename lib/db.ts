import { createHash, randomBytes } from "node:crypto";
import { mkdirSync } from "node:fs";
import { dirname, isAbsolute, resolve } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { DEFAULT_PRICING, normalizePricing } from "@/lib/pricing";
import { productById, products, type CatalogProduct } from "@/lib/products";
import { getProductImage } from "@/lib/productImages";
import type { PricingSettings } from "@/lib/types";

let database: DatabaseSync | null = null;

function databasePath(): string {
  const configured = process.env.DATABASE_PATH || "./data/freshmart.db";
  return isAbsolute(configured) ? configured : resolve(process.cwd(), configured);
}

function ensureColumn(
  db: DatabaseSync,
  table: string,
  column: string,
  definition: string,
): void {
  const columns = db.prepare(`PRAGMA table_info(${table})`).all() as Array<{
    name: string;
  }>;
  if (!columns.some((entry) => entry.name === column)) {
    db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`);
  }
}

function initialize(db: DatabaseSync): void {
  db.exec("PRAGMA foreign_keys = ON");
  db.exec(`
    CREATE TABLE IF NOT EXISTS customers (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      phone TEXT NOT NULL UNIQUE,
      email TEXT,
      address TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      customer_id TEXT NOT NULL REFERENCES customers(id),
      subtotal INTEGER NOT NULL,
      savings INTEGER NOT NULL DEFAULT 0,
      delivery_charge INTEGER NOT NULL DEFAULT 0,
      total INTEGER NOT NULL,
      payment_method TEXT NOT NULL,
      payment_status TEXT NOT NULL DEFAULT 'pending',
      order_status TEXT NOT NULL DEFAULT 'new',
      notes TEXT,
      access_token_hash TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      product_id TEXT NOT NULL,
      name TEXT NOT NULL,
      unit TEXT NOT NULL,
      image TEXT,
      quantity INTEGER NOT NULL,
      unit_price INTEGER NOT NULL,
      line_total INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS payments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id TEXT NOT NULL UNIQUE REFERENCES orders(id) ON DELETE CASCADE,
      method TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending',
      amount INTEGER NOT NULL,
      gateway_reference TEXT,
      verification_note TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      received_at TEXT,
      approved_at TEXT,
      rejected_at TEXT,
      received_by TEXT,
      approved_by TEXT,
      rejected_by TEXT
    );

    CREATE TABLE IF NOT EXISTS payment_events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      payment_id INTEGER REFERENCES payments(id),
      from_status TEXT,
      to_status TEXT NOT NULL,
      action TEXT NOT NULL,
      admin_identity TEXT,
      note TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS order_status_events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      from_status TEXT,
      to_status TEXT NOT NULL,
      admin_identity TEXT,
      note TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS admin_notes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      note TEXT NOT NULL,
      admin_identity TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS admin_sessions (
      token_hash TEXT PRIMARY KEY,
      admin_identity TEXT NOT NULL,
      created_at TEXT NOT NULL,
      expires_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      price INTEGER NOT NULL,
      discount INTEGER NOT NULL DEFAULT 0,
      image TEXT,
      active INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
  `);

  ensureColumn(db, "products", "description", "TEXT");
  ensureColumn(db, "products", "unit", "TEXT");
  ensureColumn(db, "products", "shape", "TEXT");
  ensureColumn(db, "products", "color", "TEXT");
  ensureColumn(db, "products", "accent", "TEXT");
  ensureColumn(db, "products", "badge", "TEXT");

  db.exec(`
    CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_orders_payment_status ON orders(payment_status);
    CREATE INDEX IF NOT EXISTS idx_orders_order_status ON orders(order_status);
    CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON order_items(order_id);
    CREATE INDEX IF NOT EXISTS idx_customers_phone ON customers(phone);
  `);

  const seedProduct = db.prepare(`
    INSERT INTO products (
      id, name, category, price, discount, image, active,
      description, unit, shape, color, accent, badge
    ) VALUES (?, ?, ?, ?, ?, ?, 1, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO NOTHING
  `);
  const fillProduct = db.prepare(`
    UPDATE products SET
      description = COALESCE(description, ?),
      unit = COALESCE(unit, ?),
      shape = COALESCE(shape, ?),
      color = COALESCE(color, ?),
      accent = COALESCE(accent, ?),
      badge = COALESCE(badge, ?)
    WHERE id = ?
  `);
  for (const product of products) {
    const image = getProductImage(product.id);
    seedProduct.run(
      product.id,
      product.name,
      product.category,
      product.price,
      product.discount,
      image,
      product.description,
      product.unit,
      product.shape,
      product.color,
      product.accent,
      product.badge ?? null,
    );
    fillProduct.run(
      product.description,
      product.unit,
      product.shape,
      product.color,
      product.accent,
      product.badge ?? null,
      product.id,
    );
  }

  const seedSetting = db.prepare(
    "INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)",
  );
  seedSetting.run("storeName", DEFAULT_PRICING.storeName);
  seedSetting.run("deliveryCharge", String(DEFAULT_PRICING.deliveryCharge));
  seedSetting.run(
    "freeDeliveryThreshold",
    String(DEFAULT_PRICING.freeDeliveryThreshold),
  );
}

export function getDb(): DatabaseSync {
  if (database) return database;
  const file = databasePath();
  mkdirSync(dirname(file), { recursive: true });
  const db = new DatabaseSync(file);
  initialize(db);
  database = db;
  return db;
}

export function hashValue(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

export function randomToken(byteLength = 32): string {
  return randomBytes(byteLength).toString("base64url");
}

export function nowIso(): string {
  return new Date().toISOString();
}

export function createOrderId(db: DatabaseSync = getDb()): string {
  const date = new Date();
  const stamp = [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("");
  const check = db.prepare("SELECT 1 FROM orders WHERE id = ?");
  for (let attempt = 0; attempt < 10; attempt += 1) {
    const id = `FM-${stamp}-${randomBytes(4).toString("hex").toUpperCase()}`;
    if (!check.get(id)) return id;
  }
  throw new Error("Unable to generate a unique order ID");
}

export function getSettings(db: DatabaseSync = getDb()): PricingSettings {
  const rows = db.prepare("SELECT key, value FROM settings").all() as Array<{
    key: string;
    value: string;
  }>;
  const values: Record<string, string> = {};
  for (const row of rows) values[row.key] = row.value;
  return normalizePricing({
    storeName: values.storeName,
    deliveryCharge: Number(values.deliveryCharge),
    freeDeliveryThreshold: Number(values.freeDeliveryThreshold),
  });
}

export function saveSettings(settings: PricingSettings, db: DatabaseSync = getDb()): void {
  const normalized = normalizePricing(settings);
  const statement = db.prepare(`
    INSERT INTO settings (key, value) VALUES (?, ?)
    ON CONFLICT(key) DO UPDATE SET value = excluded.value
  `);
  statement.run("storeName", normalized.storeName);
  statement.run("deliveryCharge", String(normalized.deliveryCharge));
  statement.run("freeDeliveryThreshold", String(normalized.freeDeliveryThreshold));
}

type ProductDbRow = {
  id: string;
  name: string;
  category: string;
  price: number;
  discount: number;
  image: string | null;
  active: number;
  description: string | null;
  unit: string | null;
  shape: string | null;
  color: string | null;
  accent: string | null;
  badge: string | null;
};

function toCatalogProduct(row: ProductDbRow): CatalogProduct {
  const base = productById[row.id];
  return {
    id: row.id,
    name: row.name,
    category: row.category as CatalogProduct["category"],
    price: row.price,
    discount: row.discount,
    description: row.description || base?.description || "",
    unit: row.unit || base?.unit || "1 pc",
    shape: (row.shape || base?.shape || "box") as CatalogProduct["shape"],
    color: row.color || base?.color || "#4F7942",
    accent: row.accent || base?.accent || "#D8F5A8",
    badge: row.badge || undefined,
    image: row.image ?? getProductImage(row.id),
    active: row.active,
  };
}

export function listCatalogProducts(activeOnly = false): CatalogProduct[] {
  const rows = getDb()
    .prepare(
      `SELECT id, name, category, price, discount, image, active,
              description, unit, shape, color, accent, badge
       FROM products
       ${activeOnly ? "WHERE active = 1" : ""}
       ORDER BY category ASC, name ASC`,
    )
    .all() as ProductDbRow[];
  return rows.map(toCatalogProduct);
}

export function getCatalogProductById(id: string): CatalogProduct | undefined {
  const row = getDb()
    .prepare(
      `SELECT id, name, category, price, discount, image, active,
              description, unit, shape, color, accent, badge
       FROM products WHERE id = ? AND active = 1`,
    )
    .get(id) as ProductDbRow | undefined;
  return row ? toCatalogProduct(row) : undefined;
}
