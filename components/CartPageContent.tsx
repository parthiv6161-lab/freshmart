"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Minus, Plus, ShoppingBasket, Trash2 } from "lucide-react";
import { Checkout } from "@/components/Checkout";
import { ProductThumb } from "@/components/ProductThumb";
import { useCart } from "@/lib/cart";
import { useCatalog } from "@/lib/catalog";
import { effectivePrice, formatPrice } from "@/lib/products";

export function CartPageContent() {
  const { offerProducts } = useCatalog();
  const {
    items,
    count,
    subtotal,
    savings,
    deliveryFee,
    total,
    setQuantity,
    removeFromCart,
    addToCart,
  } = useCart();

  return (
    <main className="min-h-screen px-4 pb-20 pt-28 sm:px-8 sm:pt-32">
      <div className="mx-auto max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-wrap items-end justify-between gap-4"
        >
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.24em] text-lime-600">
              Your basket
            </p>
            <h1 className="mt-2 font-display text-4xl font-black tracking-[-0.04em] text-forest-800 sm:text-5xl">
              Ready when you are.
            </h1>
            <p className="mt-2 text-sm text-forest-500">
              {count === 0
                ? "Your trolley is empty — let's find something fresh."
                : `${count} item${count === 1 ? "" : "s"} waiting in your trolley.`}
            </p>
          </div>
          <Link
            href="/shop"
            className="flex items-center gap-2 rounded-xl border border-forest-200 bg-white/70 px-5 py-3 text-sm font-bold text-forest-700 transition hover:border-forest-400"
          >
            Back to aisles <ArrowRight size={15} />
          </Link>
        </motion.div>

        <div className="mt-10 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="space-y-4">
            {items.length === 0 ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                className="glass flex flex-col items-center rounded-[32px] px-6 py-16 text-center shadow-card"
              >
                <div className="relative">
                  <div className="absolute inset-0 animate-pulse-ring rounded-full bg-lime-300/40" />
                  <div className="relative flex h-20 w-20 items-center justify-center rounded-full bg-forest-50 text-forest-500">
                    <ShoppingBasket size={36} />
                  </div>
                </div>
                <h2 className="mt-5 font-display text-xl font-black text-forest-800">
                  Nothing in the trolley yet
                </h2>
                <p className="mt-2 max-w-sm text-sm text-forest-500">
                  Wander through the virtual aisles, tap a product and watch it
                  fly into your basket.
                </p>
                <Link
                  href="/shop"
                  className="mt-6 flex items-center gap-2 rounded-xl bg-forest px-6 py-3 text-sm font-bold text-white shadow-lg hover:bg-forest-700"
                >
                  Start shopping <ArrowRight size={16} />
                </Link>
              </motion.div>
            ) : (
              items.map((item, index) => (
                <motion.div
                  key={item.product.id}
                  layout
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.04 }}
                  className="glass flex gap-4 rounded-[26px] p-4 shadow-card sm:p-5"
                >
                  <ProductThumb product={item.product} size="lg" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="truncate font-display text-base font-black text-forest-800">
                          {item.product.name}
                        </h3>
                        <p className="mt-0.5 text-xs text-forest-400">
                          {item.product.unit} · {item.product.category.replace("-", " ")}
                        </p>
                      </div>
                      <button
                        onClick={() => removeFromCart(item.product.id)}
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-forest-300 transition hover:bg-red-50 hover:text-red-500"
                        aria-label={`Remove ${item.product.name}`}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center rounded-xl border border-forest-100 bg-white">
                        <button
                          onClick={() =>
                            setQuantity(item.product.id, item.quantity - 1)
                          }
                          className="flex h-9 w-9 items-center justify-center text-forest-600 hover:bg-forest-50"
                          aria-label="Decrease quantity"
                        >
                          <Minus size={14} />
                        </button>
                        <span className="w-8 text-center text-sm font-black text-forest-800">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() =>
                            setQuantity(item.product.id, item.quantity + 1)
                          }
                          className="flex h-9 w-9 items-center justify-center text-forest-600 hover:bg-forest-50"
                          aria-label="Increase quantity"
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-black text-forest-800">
                          {formatPrice(item.lineTotal)}
                        </p>
                        {item.product.discount > 0 && (
                          <p className="text-[10px] text-lime-600">
                            {item.product.discount}% off applied
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))
            )}

            {items.length > 0 && (
              <div className="glass rounded-[26px] p-5 shadow-card">
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-forest-400">
                  Trolley summary
                </p>
                <div className="mt-3 space-y-2 text-sm">
                  <div className="flex justify-between text-forest-500">
                    <span>Subtotal</span>
                    <span className="font-bold text-forest-800">{formatPrice(subtotal)}</span>
                  </div>
                  {savings > 0 && (
                    <div className="flex justify-between text-lime-600">
                      <span>Total savings</span>
                      <span className="font-bold">− {formatPrice(savings)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-forest-500">
                    <span>Delivery</span>
                    <span className="font-bold text-forest-800">
                      {deliveryFee === 0 ? "Free" : formatPrice(deliveryFee)}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-dashed border-forest-200 pt-2 text-base font-black text-forest-800">
                    <span>Total</span>
                    <span>{formatPrice(total)}</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="space-y-5">
            <Checkout />
            <div className="glass rounded-[28px] p-5 shadow-card">
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-forest-400">
                Add a little extra
              </p>
              <div className="mt-3 flex gap-3 overflow-x-auto pb-1">
                {offerProducts.slice(0, 4).map((product) => (
                  <div
                    key={product.id}
                    className="flex w-[150px] shrink-0 flex-col rounded-2xl border border-forest-100 bg-white/70 p-3"
                  >
                    <ProductThumb product={product} size="sm" />
                    <p className="mt-2 truncate text-[11px] font-bold text-forest-800">
                      {product.name}
                    </p>
                    <p className="text-[10px] text-forest-400">
                      {formatPrice(effectivePrice(product))}
                    </p>
                    <button
                      onClick={() => addToCart(product)}
                      className="mt-2 rounded-lg bg-forest-50 py-1.5 text-[10px] font-bold text-forest-700 hover:bg-forest-100"
                    >
                      + Add
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
