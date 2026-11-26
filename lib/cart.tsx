"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { Vec3 } from "@/lib/categories";
import { useCatalog } from "@/lib/catalog";
import { DEFAULT_PRICING, calculateDeliveryFee } from "@/lib/pricing";
import { effectivePrice, type Product } from "@/lib/products";
import type { PricingSettings } from "@/lib/types";

export interface CartLine {
  productId: string;
  quantity: number;
}

export interface CartDisplayItem {
  product: Product;
  quantity: number;
  lineTotal: number;
}

export interface FlyingItem {
  id: string;
  productId: string;
  from?: Vec3;
  delay: number;
  quantity?: number;
}

interface CartContextValue {
  lines: CartLine[];
  items: CartDisplayItem[];
  trolleyItems: CartDisplayItem[];
  count: number;
  subtotal: number;
  savings: number;
  deliveryFee: number;
  total: number;
  isDrawerOpen: boolean;
  flyingItems: FlyingItem[];
  lastAddedId: string | null;
  setDrawerOpen: (open: boolean) => void;
  addToCart: (product: Product, quantity?: number, from?: Vec3) => void;
  setQuantity: (productId: string, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  clearFlyingItem: (id: string) => void;
  clearLastAdded: () => void;
}

const STORAGE_KEY = "freshmart-cart-v1";

const CartContext = createContext<CartContextValue | null>(null);

function createId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function readStoredLines(): CartLine[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((entry): entry is CartLine => {
      if (!entry || typeof entry !== "object") return false;
      const candidate = entry as Partial<CartLine>;
      return (
        typeof candidate.productId === "string" &&
        /^[a-z0-9-]{2,80}$/.test(candidate.productId) &&
        typeof candidate.quantity === "number" &&
        candidate.quantity > 0
      );
    });
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const { getProductById } = useCatalog();
  const [lines, setLines] = useState<CartLine[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [isDrawerOpen, setDrawerOpen] = useState(false);
  const [flyingItems, setFlyingItems] = useState<FlyingItem[]>([]);
  const [lastAddedId, setLastAddedId] = useState<string | null>(null);
  const [pricing, setPricing] = useState<PricingSettings>(DEFAULT_PRICING);
  const settledFlights = useRef<Set<string>>(new Set());

  useEffect(() => {
    setLines(readStoredLines());
    setHydrated(true);
    fetch("/api/settings")
      .then((response) => (response.ok ? response.json() : null))
      .then((data: { settings?: PricingSettings } | null) => {
        if (data?.settings) setPricing(data.settings);
      })
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    if (!hydrated || typeof window === "undefined") return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
  }, [hydrated, lines]);

  const settleFlight = useCallback((flight: FlyingItem) => {
    if (settledFlights.current.has(flight.id)) return;
    settledFlights.current.add(flight.id);
    setFlyingItems((previous) => previous.filter((item) => item.id !== flight.id));
  }, []);

  const addToCart = useCallback(
    (product: Product, quantity = 1, from?: Vec3) => {
      const amount = Math.max(1, Math.min(20, Math.round(quantity)));
      setLines((previous) => {
        const existing = previous.find(
          (line) => line.productId === product.id,
        );
        if (existing) {
          return previous.map((line) =>
            line.productId === product.id
              ? { ...line, quantity: Math.min(99, line.quantity + amount) }
              : line,
          );
        }
        return [...previous, { productId: product.id, quantity: amount }];
      });
      const flightCount = Math.min(amount, 3);
      const perFlight = Math.ceil(amount / flightCount);
      let remaining = amount;
      const flights: FlyingItem[] = Array.from({ length: flightCount }, (_, index) => {
        const flightQuantity = Math.min(perFlight, remaining);
        remaining -= flightQuantity;
        return {
          id: createId(),
          productId: product.id,
          from: from
            ? ([
                from[0] + (index - (flightCount - 1) / 2) * 0.22,
                from[1] + index * 0.08,
                from[2],
              ] as Vec3)
            : undefined,
          delay: index * 0.13,
          quantity: flightQuantity,
        };
      });
      setFlyingItems((previous) => [...previous, ...flights]);
      if (typeof window !== "undefined") {
        flights.forEach((flight) => {
          window.setTimeout(() => settleFlight(flight), 2600);
        });
      }
      setLastAddedId(product.id);
    },
    [settleFlight],
  );

  const setQuantity = useCallback((productId: string, quantity: number) => {
    if (quantity <= 0) {
      setLines((previous) =>
        previous.filter((line) => line.productId !== productId),
      );
      return;
    }
    setLines((previous) =>
      previous.map((line) =>
        line.productId === productId
          ? { ...line, quantity: Math.min(99, Math.round(quantity)) }
          : line,
      ),
    );
  }, []);

  const removeFromCart = useCallback((productId: string) => {
    setLines((previous) =>
      previous.filter((line) => line.productId !== productId),
    );
  }, []);

  const clearCart = useCallback(() => {
    setLines([]);
    setFlyingItems([]);
    settledFlights.current.clear();
  }, []);

  const clearFlyingItem = useCallback(
    (id: string) => {
      const flight = flyingItems.find((item) => item.id === id);
      if (flight) settleFlight(flight);
    },
    [flyingItems, settleFlight],
  );

  const clearLastAdded = useCallback(() => setLastAddedId(null), []);

  const items = useMemo<CartDisplayItem[]>(
    () =>
      lines.flatMap((line) => {
        const product = getProductById(line.productId);
        if (!product) return [];
        return [
          {
            product,
            quantity: line.quantity,
            lineTotal: effectivePrice(product) * line.quantity,
          },
        ];
      }),
    [lines, getProductById],
  );

  const trolleyItems = useMemo<CartDisplayItem[]>(() => items, [items]);

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.lineTotal, 0),
    [items],
  );

  const savings = useMemo(
    () =>
      items.reduce(
        (sum, item) =>
          sum + (item.product.price - effectivePrice(item.product)) * item.quantity,
        0,
      ),
    [items],
  );

  const count = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items],
  );

  const deliveryFee = calculateDeliveryFee(subtotal, pricing);
  const total = subtotal + deliveryFee;

  const value = useMemo<CartContextValue>(
    () => ({
      lines,
      items,
      trolleyItems,
      count,
      subtotal,
      savings,
      deliveryFee,
      total,
      isDrawerOpen,
      flyingItems,
      lastAddedId,
      setDrawerOpen,
      addToCart,
      setQuantity,
      removeFromCart,
      clearCart,
      clearFlyingItem,
      clearLastAdded,
    }),
    [
      lines,
      items,
      trolleyItems,
      count,
      subtotal,
      savings,
      deliveryFee,
      total,
      isDrawerOpen,
      flyingItems,
      lastAddedId,
      addToCart,
      setQuantity,
      removeFromCart,
      clearCart,
      clearFlyingItem,
      clearLastAdded,
    ],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used inside CartProvider");
  }
  return context;
}
