"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Minus, Plus, ShoppingBasket, Trash2, X } from "lucide-react";
import { useEffect } from "react";
import { ProductThumb } from "@/components/ProductThumb";
import { useCart } from "@/lib/cart";
import { formatPrice } from "@/lib/products";

export function ShoppingCartDrawer() {
  const {
    isDrawerOpen,
    setDrawerOpen,
    items,
    count,
    subtotal,
    savings,
    deliveryFee,
    total,
    setQuantity,
    removeFromCart,
  } = useCart();

  useEffect(() => {
    if (!isDrawerOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setDrawerOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isDrawerOpen, setDrawerOpen]);

  return (
    <AnimatePresence>
      {isDrawerOpen && (
        <>
          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setDrawerOpen(false)}
            className="fixed inset-0 z-[70] bg-[#0C2918]/45 backdrop-blur-[3px]"
            aria-label="Close cart"
          />
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 320, damping: 34 }}
            className="fixed bottom-0 right-0 top-0 z-[80] flex w-full max-w-[430px] flex-col border-l border-white/70 bg-[#FFFDF7] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-forest-100 px-5 py-4">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-forest-400">
                  Your trolley
                </p>
                <h2 className="font-display text-xl font-black text-forest-800">
                  Shopping Cart
                </h2>
              </div>
              <button
                onClick={() => setDrawerOpen(false)}
                className="flex h-9 w-9 items-center justify-center rounded-xl bg-forest-50 text-forest-700 transition hover:bg-forest-100"
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>

            {items.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
                <div className="relative mb-5">
                  <div className="absolute inset-0 animate-pulse-ring rounded-full bg-lime-300/40" />
                  <div className="relative flex h-20 w-20 items-center justify-center rounded-full bg-forest-50 text-forest-500">
                    <ShoppingBasket size={34} />
                  </div>
                </div>
                <h3 className="font-display text-lg font-bold text-forest-800">
                  Your trolley is waiting
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-forest-500">
                  Explore the aisles and add something fresh to get started.
                </p>
                <Link
                  href="/shop"
                  onClick={() => setDrawerOpen(false)}
                  className="mt-6 inline-flex items-center gap-2 rounded-xl bg-forest px-5 py-3 text-sm font-bold text-white transition hover:bg-forest-700"
                >
                  Enter virtual store <ArrowRight size={16} />
                </Link>
              </div>
            ) : (
              <>
                <div className="cart-scroll flex-1 space-y-3 overflow-y-auto px-5 py-4">
                  {items.map((item) => (
                    <motion.div
                      key={item.product.id}
                      layout
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 20 }}
                      className="flex gap-3 rounded-2xl border border-forest-100/80 bg-white/70 p-3"
                    >
                      <ProductThumb product={item.product} size="md" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="truncate text-sm font-bold text-forest-800">
                              {item.product.name}
                            </p>
                            <p className="text-[11px] text-forest-400">
                              {item.product.unit}
                            </p>
                          </div>
                          <button
                            onClick={() => removeFromCart(item.product.id)}
                            className="text-forest-300 transition hover:text-red-500"
                            aria-label={`Remove ${item.product.name}`}
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                        <div className="mt-2.5 flex items-center justify-between">
                          <div className="flex items-center rounded-lg border border-forest-100 bg-white">
                            <button
                              onClick={() =>
                                setQuantity(item.product.id, item.quantity - 1)
                              }
                              className="flex h-7 w-7 items-center justify-center text-forest-600 hover:bg-forest-50"
                              aria-label="Decrease quantity"
                            >
                              <Minus size={13} />
                            </button>
                            <span className="w-6 text-center text-xs font-bold text-forest-800">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() =>
                                setQuantity(item.product.id, item.quantity + 1)
                              }
                              className="flex h-7 w-7 items-center justify-center text-forest-600 hover:bg-forest-50"
                              aria-label="Increase quantity"
                            >
                              <Plus size={13} />
                            </button>
                          </div>
                          <span className="text-sm font-black text-forest-800">
                            {formatPrice(item.lineTotal)}
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>

                <div className="border-t border-forest-100 bg-white/80 px-5 py-4">
                  <div className="space-y-1.5 text-sm">
                    <div className="flex justify-between text-forest-500">
                      <span>Subtotal ({count} items)</span>
                      <span className="font-semibold text-forest-800">
                        {formatPrice(subtotal)}
                      </span>
                    </div>
                    {savings > 0 && (
                      <div className="flex justify-between text-lime-600">
                        <span>You saved</span>
                        <span className="font-semibold">− {formatPrice(savings)}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-forest-500">
                      <span>Delivery</span>
                      <span className="font-semibold text-forest-800">
                        {deliveryFee === 0 ? "Free" : formatPrice(deliveryFee)}
                      </span>
                    </div>
                    <div className="flex justify-between border-t border-dashed border-forest-200 pt-2 text-base font-black text-forest-800">
                      <span>Total</span>
                      <span>{formatPrice(total)}</span>
                    </div>
                  </div>
                  <Link
                    href="/cart"
                    onClick={() => setDrawerOpen(false)}
                    className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-forest py-3.5 text-sm font-bold text-white shadow-lg transition hover:bg-forest-700"
                  >
                    Checkout <ArrowRight size={16} />
                  </Link>
                </div>
              </>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
