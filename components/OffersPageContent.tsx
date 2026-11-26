"use client";

import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, BadgePercent, Plus, Sparkles, Star } from "lucide-react";
import { ProductThumb } from "@/components/ProductThumb";
import { useCart } from "@/lib/cart";
import { useCatalog } from "@/lib/catalog";
import { effectivePrice, formatPrice, type Product } from "@/lib/products";

type Filter = "offers" | "best" | "all";

const filters: { id: Filter; label: string }[] = [
  { id: "offers", label: "Special offers" },
  { id: "best", label: "Best sellers" },
  { id: "all", label: "All products" },
];

export function OffersPageContent() {
  const [filter, setFilter] = useState<Filter>("offers");
  const { addToCart } = useCart();
  const { bestSellers, offerProducts, products } = useCatalog();

  const shown: Product[] =
    filter === "offers"
      ? offerProducts
      : filter === "best"
        ? bestSellers
        : products;

  return (
    <main className="min-h-screen px-4 pb-24 pt-28 sm:px-8 sm:pt-32">
      <div className="mx-auto max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative overflow-hidden rounded-[40px] bg-forest px-6 py-12 text-white shadow-soft sm:px-12 sm:py-16"
        >
          <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-lime-400/25 blur-3xl" />
          <div className="absolute -bottom-32 left-20 h-72 w-72 rounded-full bg-forest-300/30 blur-3xl" />
          <div className="relative max-w-2xl">
            <p className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.24em] text-lime-300">
              <BadgePercent size={14} /> Fresh deals, every day
            </p>
            <h1 className="mt-4 font-display text-4xl font-black leading-[1.05] tracking-[-0.04em] sm:text-6xl">
              More freshness.
              <br />
              <span className="text-lime-300">Less spend.</span>
            </h1>
            <p className="mt-4 max-w-lg text-sm leading-relaxed text-white/70 sm:text-base">
              Our favourite picks at their best prices. Add them from here, or
              wander into the 3D store and pick them off the shelf.
            </p>
            <Link
              href="/shop"
              className="mt-7 inline-flex items-center gap-2 rounded-2xl bg-lime-400 px-6 py-3.5 text-sm font-black text-forest-900 transition hover:bg-lime-300"
            >
              Shop in 3D <ArrowRight size={16} />
            </Link>
          </div>
        </motion.div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-forest-400">
              Curated for you
            </p>
            <h2 className="mt-1 font-display text-2xl font-black text-forest-800 sm:text-3xl">
              What looks good today
            </h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {filters.map((item) => (
              <button
                key={item.id}
                onClick={() => setFilter(item.id)}
                className={`relative rounded-xl px-4 py-2.5 text-xs font-bold transition ${
                  filter === item.id
                    ? "text-white"
                    : "border border-forest-100 bg-white/70 text-forest-500 hover:border-forest-300"
                }`}
              >
                {filter === item.id && (
                  <motion.span
                    layoutId="offer-filter"
                    className="absolute inset-0 rounded-xl bg-forest"
                    transition={{ type: "spring", stiffness: 330, damping: 28 }}
                  />
                )}
                <span className="relative">{item.label}</span>
              </button>
            ))}
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={filter}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.3 }}
            className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
          >
            {shown.map((product, index) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(index * 0.03, 0.4) }}
                whileHover={{ y: -5 }}
                className="group rounded-[28px] border border-white/80 bg-white/75 p-4 shadow-card backdrop-blur-sm"
              >
                <div className="relative">
                  <ProductThumb product={product} size="lg" className="h-28 w-28" />
                  {product.badge && (
                    <span className="absolute right-0 top-0 flex items-center gap-1 rounded-full bg-forest px-2 py-1 text-[8px] font-black uppercase tracking-wider text-lime-300">
                      {product.badge === "Bestseller" ? (
                        <Star size={9} className="fill-current" />
                      ) : (
                        <Sparkles size={9} />
                      )}
                      {product.badge}
                    </span>
                  )}
                </div>
                <p className="mt-4 truncate font-display text-sm font-black text-forest-800">
                  {product.name}
                </p>
                <p className="mt-0.5 text-[11px] capitalize text-forest-400">
                  {product.category.replace("-", " ")} · {product.unit}
                </p>
                <div className="mt-3 flex items-end justify-between">
                  <div>
                    <p className="text-lg font-black text-forest-800">
                      {formatPrice(effectivePrice(product))}
                    </p>
                    {product.discount > 0 && (
                      <p className="text-[10px] text-forest-300 line-through">
                        {formatPrice(product.price)}
                      </p>
                    )}
                  </div>
                  {product.discount > 0 && (
                    <span className="rounded-lg bg-lime-300/60 px-2 py-1 text-[10px] font-black text-forest-700">
                      {product.discount}% off
                    </span>
                  )}
                </div>
                <button
                  onClick={() => addToCart(product)}
                  className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-forest-50 py-2.5 text-xs font-bold text-forest-700 transition group-hover:bg-forest group-hover:text-white"
                >
                  <Plus size={14} /> Add to trolley
                </button>
              </motion.div>
            ))}
          </motion.div>
        </AnimatePresence>
      </div>
    </main>
  );
}
