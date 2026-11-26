import type { PricingSettings } from "@/lib/types";

export const DEFAULT_PRICING: PricingSettings = {
  storeName: "Freshmart",
  deliveryCharge: 39,
  freeDeliveryThreshold: 499,
};

export function normalizePricing(value: Partial<PricingSettings> | null | undefined): PricingSettings {
  const charge = Number(value?.deliveryCharge ?? DEFAULT_PRICING.deliveryCharge);
  const threshold = Number(
    value?.freeDeliveryThreshold ?? DEFAULT_PRICING.freeDeliveryThreshold,
  );
  return {
    storeName:
      typeof value?.storeName === "string" && value.storeName.trim()
        ? value.storeName.trim().slice(0, 60)
        : DEFAULT_PRICING.storeName,
    deliveryCharge: Number.isFinite(charge) && charge >= 0 ? Math.round(charge) : 39,
    freeDeliveryThreshold:
      Number.isFinite(threshold) && threshold >= 0 ? Math.round(threshold) : 499,
  };
}

export function calculateDeliveryFee(
  subtotal: number,
  settings: PricingSettings,
): number {
  if (subtotal <= 0 || subtotal >= settings.freeDeliveryThreshold) return 0;
  return settings.deliveryCharge;
}

export function formatCurrency(value: number): string {
  return `₹${value.toLocaleString("en-IN")}`;
}

export function formatDateTime(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}
