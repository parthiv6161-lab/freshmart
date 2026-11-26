"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, ChevronUp, Plus, Sparkles } from "lucide-react";
import { CategoryIcon } from "@/components/CategoryIcon";
import { ProductThumb } from "@/components/ProductThumb";
import type { Category } from "@/lib/categories";
import { useCatalog } from "@/lib/catalog";
import { effectivePrice, formatPrice, type Product } from "@/lib/products";

interface ProductPanelProps {
  category: Category | null;
  selectedProductId: string | null;
  onSelect: (product: Product) => void;
  onAdd: (product: Product) => void;
}

export function ProductPanel({
  category,
  selectedProductId,
  onSelect,
  onAdd,
}: ProductPanelProps) {
  const [expanded, setExpanded] = useState(true);
  const { getProductsByCategory, offerProducts } = useCatalog();
  const shownProducts = category
    ? getProductsByCategory(category.id)
    : offerProducts.slice(0, 4);

  useEffect(() => {
    if (window.matchMedia("(max-width: 1023px)").matches) setExpanded(false);
  }, []);

  return (
    <div
      className={`pointer-events-auto fixed right-3 z-[35] w-[calc(100%-166px)] max-w-[340px] overflow-hidden rounded-[26px] border border-white/80 bg-[#FFFDF7] shadow-[0_24px_60px_-28px_rgba(18,58,32,0.6)] lg:right-6 lg:top-24 lg:w-[340px] ${
        expanded
          ? "bottom-[calc(112px+env(safe-area-inset-bottom))] max-h-[36dvh] lg:bottom-auto lg:max-h-[calc(100vh-230px)]"
          : "bottom-[calc(112px+env(safe-area-inset-bottom))] lg:bottom-auto"
      }`}
    >
      <div className="flex items-center justify-between gap-3 border-b border-forest-100 px-4 py-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <span
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
            style={{
              backgroundColor: category?.accent ?? "#EAF4DA",
              color: category?.color ?? "#2E7740",
            }}
          >
            {category ? (
              <CategoryIcon name={category.icon} size={18} />
            ) : (
              <Sparkles size={18} />
            )}
          </span>
          <div className="min-w-0">
            <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-forest-400">
              {category ? "Now browsing" : "Fresh picks"}
            </p>
            <h2 className="truncate font-display text-sm font-black text-forest-800">
              {category?.name ?? "Explore the store"}
            </h2>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setExpanded((value) => !value)}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-forest-50 text-forest-600 lg:hidden"
          aria-label={expanded ? "Collapse products" : "Expand products"}
        >
          {expanded ? <ChevronDown size={15} /> : <ChevronUp size={15} />}
        </button>
      </div>

      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.28, ease: "easeOut" }}
            className="overflow-hidden"
          >
            <div className="cart-scroll max-h-[calc(36dvh-58px)] space-y-2 overflow-y-auto p-3 lg:max-h-[calc(100vh-320px)]">
              {category && (
                <p className="px-1 pb-1 text-[11px] leading-snug text-forest-400">
                  {category.description}
                </p>
              )}
              {shownProducts.map((product) => {
                const selected = selectedProductId === product.id;
                return (
                  <motion.div
                    key={product.id}
                    layout
                    onClick={() => onSelect(product)}
                    className={`group flex cursor-pointer items-center gap-2.5 rounded-2xl border p-2 transition-all ${
                      selected
                        ? "border-lime-400 bg-lime-300/15 shadow-sm"
                        : "border-transparent bg-white/60 hover:border-forest-100 hover:bg-white"
                    }`}
                  >
                    <ProductThumb product={product} size="sm" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <p className="truncate text-[12px] font-bold text-forest-800">
                          {product.name}
                        </p>
                        {product.discount > 0 && (
                          <span className="shrink-0 rounded-md bg-lime-300/60 px-1 py-0.5 text-[8px] font-black text-forest-700">
                            {product.discount}%
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-[11px] font-bold text-forest-600">
                        {formatPrice(effectivePrice(product))}
                        <span className="ml-1 text-[10px] font-normal text-forest-300">
                          / {product.unit}
                        </span>
                      </p>
                    </div>
                    <motion.button
                      whileHover={{ scale: 1.08 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={(event) => {
                        event.stopPropagation();
                        onAdd(product);
                      }}
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-forest text-white shadow-sm transition hover:bg-forest-700"
                      aria-label={`Add ${product.name} to cart`}
                    >
                      <Plus size={15} />
                    </motion.button>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
