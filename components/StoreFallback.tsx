"use client";

import { useState } from "react";
import { AlertTriangle, Plus } from "lucide-react";
import { ProductThumb } from "@/components/ProductThumb";
import { categories, type CategoryId } from "@/lib/categories";
import { useCart } from "@/lib/cart";
import { useCatalog } from "@/lib/catalog";
import { effectivePrice } from "@/lib/products";

export function StoreFallback() {
  const [category, setCategory] = useState<CategoryId>("fruits");
  const { addToCart } = useCart();
  const { getProductsByCategory } = useCatalog();
  const products = getProductsByCategory(category);

  return (
    <main className="absolute inset-0 overflow-y-auto bg-[#F6F1E5] px-4 pb-28 pt-[104px]">
      <div className="mx-auto max-w-5xl">
        <div className="glass flex items-start gap-3 rounded-3xl p-4 shadow-sm">
          <AlertTriangle size={18} className="mt-0.5 shrink-0 text-[#B9753B]" />
          <div>
            <p className="text-sm font-bold text-forest-800">3D store preview unavailable</p>
            <p className="mt-0.5 text-xs text-forest-500">
              Your device could not start WebGL. You can still browse and add every product to your cart.
            </p>
          </div>
        </div>

        <div className="no-scrollbar mt-5 flex gap-2 overflow-x-auto pb-1">
          {categories.map((item) => (
            <button
              key={item.id}
              onClick={() => setCategory(item.id)}
              className={`shrink-0 rounded-full border px-4 py-2 text-xs font-bold transition ${
                category === item.id
                  ? "border-forest bg-forest text-white"
                  : "border-forest/15 bg-white/80 text-forest-600 hover:border-forest/40"
              }`}
            >
              {item.short}
            </button>
          ))}
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {products.map((product) => (
            <div key={product.id} className="glass rounded-3xl p-3 shadow-sm">
              <ProductThumb product={product} size="lg" className="mx-auto w-full !h-28" />
              <p className="mt-3 line-clamp-2 min-h-[34px] text-xs font-bold text-forest-800">
                {product.name}
              </p>
              <div className="mt-2 flex items-center justify-between gap-2">
                <span className="text-sm font-black text-forest">
                  ₹{effectivePrice(product).toLocaleString("en-IN")}
                </span>
                <button
                  onClick={() => addToCart(product)}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-forest text-white"
                  aria-label={`Add ${product.name} to cart`}
                >
                  <Plus size={15} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
