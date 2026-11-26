import { getCatalogProductById } from "@/lib/db";
import { effectivePrice } from "@/lib/products";
import type { PaymentMethod, PricingSettings } from "@/lib/types";

export type CheckoutLine = { productId: string; quantity: number };

export type ValidatedCheckout = {
  name: string;
  phone: string;
  email: string | null;
  address: string;
  notes: string | null;
  paymentMethod: PaymentMethod;
  lines: CheckoutLine[];
};

const PAYMENT_METHODS: PaymentMethod[] = ["upi", "card", "cod", "cash"];

function clean(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

export function validateCheckout(
  body: unknown,
): { ok: true; value: ValidatedCheckout } | { ok: false; error: string } {
  if (!body || typeof body !== "object") {
    return { ok: false, error: "Invalid checkout payload" };
  }
  const input = body as Record<string, unknown>;
  const name = clean(input.name, 100);
  const phone = clean(input.phone, 20);
  const email = clean(input.email, 160);
  const address = clean(input.address, 500);
  const notes = clean(input.notes, 500);
  const paymentMethod = clean(input.paymentMethod, 20);

  if (name.length < 2) return { ok: false, error: "Enter your full name" };
  if (!/^\d{10,15}$/.test(phone)) {
    return { ok: false, error: "Enter a valid 10–15 digit phone number" };
  }
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false, error: "Enter a valid email address" };
  }
  if (address.length < 10) {
    return { ok: false, error: "Enter a complete delivery address" };
  }
  if (!PAYMENT_METHODS.includes(paymentMethod as PaymentMethod)) {
    return { ok: false, error: "Choose a valid payment method" };
  }
  if (!Array.isArray(input.items) || input.items.length === 0 || input.items.length > 50) {
    return { ok: false, error: "Your trolley must contain at least one product" };
  }

  const seen = new Set<string>();
  const lines: CheckoutLine[] = [];
  for (const raw of input.items) {
    if (!raw || typeof raw !== "object") {
      return { ok: false, error: "Invalid product in trolley" };
    }
    const candidate = raw as Record<string, unknown>;
    const productId = clean(candidate.productId, 80);
    const quantity = Number(candidate.quantity);
    if (!getCatalogProductById(productId) || seen.has(productId)) {
      return { ok: false, error: "Invalid or duplicate product in trolley" };
    }
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
      return { ok: false, error: "Invalid product quantity" };
    }
    seen.add(productId);
    lines.push({ productId, quantity });
  }

  return {
    ok: true,
    value: {
      name,
      phone,
      email: email || null,
      address,
      notes: notes || null,
      paymentMethod: paymentMethod as PaymentMethod,
      lines,
    },
  };
}

export function calculateCheckoutTotals(
  lines: CheckoutLine[],
  settings: PricingSettings,
): {
  subtotal: number;
  savings: number;
  deliveryCharge: number;
  total: number;
  pricedLines: Array<{
    productId: string;
    name: string;
    unit: string;
    image: string | null;
    quantity: number;
    unitPrice: number;
    lineTotal: number;
  }>;
} {
  let subtotal = 0;
  let savings = 0;
  const pricedLines = lines.map((line) => {
    const product = getCatalogProductById(line.productId)!;
    const unitPrice = effectivePrice(product);
    const lineTotal = unitPrice * line.quantity;
    subtotal += lineTotal;
    savings += (product.price - unitPrice) * line.quantity;
    return {
      productId: product.id,
      name: product.name,
      unit: product.unit,
      image: product.image,
      quantity: line.quantity,
      unitPrice,
      lineTotal,
    };
  });

  const deliveryCharge =
    subtotal <= 0 || subtotal >= settings.freeDeliveryThreshold
      ? 0
      : settings.deliveryCharge;

  return {
    subtotal,
    savings,
    deliveryCharge,
    total: subtotal + deliveryCharge,
    pricedLines,
  };
}

export function cleanNote(value: unknown, max = 1000): string | null {
  const note = clean(value, max);
  return note || null;
}
