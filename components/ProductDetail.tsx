"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Check, Sparkles, X } from "lucide-react";
import { ProductThumb } from "@/components/ProductThumb";
import { categoryById } from "@/lib/categories";
import { effectivePrice, formatPrice, type Product } from "@/lib/products";

interface ProductDetailProps {
  product: Product | null;
  cartQuantity: number;
  onClose: () => void;
}

export function ProductDetail({ product, cartQuantity, onClose }: ProductDetailProps) {
  return (
    <AnimatePresence>
      {product && (
        <motion.div
          key={product.id}
          initial={{ opacity: 0, y: 24, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 18, scale: 0.97 }}
          transition={{ type: "spring", stiffness: 300, damping: 28 }}
          className="pointer-events-auto fixed left-3 top-[78px] z-[45] isolate max-h-[calc(100dvh-300px)] w-[calc(100%-1.5rem)] max-w-[330px] overscroll-contain overflow-y-auto rounded-[28px] border border-forest-100 bg-[#FFFDF7] shadow-[0_28px_70px_-20px_rgba(12,41,24,0.72)] lg:left-6 lg:top-24 lg:max-h-[calc(100vh-230px)] lg:w-[330px]"
        >
          <div className="relative h-[104px] overflow-hidden bg-[#EAF3DA]">
            <div
              className="absolute inset-0"
              style={{
                background: `radial-gradient(circle at 82% 18%, ${product.accent} 0%, rgba(255,253,247,0) 58%)`,
              }}
            />
            <button
              type="button"
              onClick={onClose}
              className="absolute right-3 top-3 z-10 flex h-10 w-10 items-center justify-center rounded-full border border-forest-100 bg-white text-forest-800 shadow-md transition hover:bg-forest hover:text-white"
              aria-label="Close product details"
            >
              <X size={18} />
            </button>
            <div className="absolute bottom-3 left-4 z-10">
              <span className="rounded-full bg-forest px-3 py-1 text-[9px] font-bold uppercase tracking-[0.16em] text-lime-200 shadow-sm">
                {categoryById[product.category].name}
              </span>
            </div>
          </div>

          <div className="relative px-4 pb-4">
            <div className="-mt-9 mb-3 flex items-end justify-between gap-2">
              <ProductThumb
                product={product}
                size="lg"
                className="border-2 border-forest-100 bg-white ring-4 ring-[#FFFDF7]"
              />
              {product.badge && (
                <span className="mb-1 flex items-center gap-1 rounded-full border border-lime-400 bg-lime-300 px-2.5 py-1 text-[9px] font-black uppercase tracking-wider text-forest-900 shadow-sm">
                  <Sparkles size={11} /> {product.badge}
                </span>
              )}
            </div>

            <h2 className="font-display text-lg font-black leading-tight text-forest-900">
              {product.name}
            </h2>
            <p className="mt-1.5 text-xs font-medium leading-relaxed text-forest-600">
              {product.description}
            </p>

            <div className="mt-3 flex flex-wrap items-center gap-2 rounded-2xl bg-forest-50/70 px-3 py-2">
              <span className="text-2xl font-black text-forest-900">
                {formatPrice(effectivePrice(product))}
              </span>
              {product.discount > 0 && (
                <>
                  <span className="text-sm font-semibold text-forest-400 line-through">
                    {formatPrice(product.price)}
                  </span>
                  <span className="rounded-lg bg-lime-300 px-2 py-1 text-[10px] font-black text-forest-900 shadow-sm">
                    {product.discount}% off
                  </span>
                </>
              )}
              <span className="ml-auto text-[10px] font-semibold text-forest-500">
                {product.unit}
              </span>
            </div>

            <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl border border-forest-100 bg-white/80 px-3 py-2.5 shadow-sm">
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-forest text-white">
                  <Check size={17} />
                </span>
                <div className="min-w-0">
                  <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-forest-400">
                    Quantity in cart
                  </p>
                  <p className="truncate text-sm font-black text-forest-900">
                    {cartQuantity} in your trolley
                  </p>
                </div>
              </div>
              {cartQuantity > 0 && (
                <span className="shrink-0 rounded-full bg-lime-300 px-2.5 py-1 text-[10px] font-black uppercase tracking-wide text-forest-900">
                  Added
                </span>
              )}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
