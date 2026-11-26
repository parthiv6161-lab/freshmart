"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  products as baseProducts,
  type CatalogProduct,
} from "@/lib/products";

interface CatalogContextValue {
  products: CatalogProduct[];
  getProductById: (id: string) => CatalogProduct | undefined;
  getProductsByCategory: (categoryId: string) => CatalogProduct[];
  bestSellers: CatalogProduct[];
  offerProducts: CatalogProduct[];
}

const CatalogContext = createContext<CatalogContextValue | null>(null);

export function ProductCatalogProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<CatalogProduct[]>(baseProducts.map((product) => ({ ...product, image: null, active: 1 })));

  useEffect(() => {
    fetch("/api/products")
      .then((response) => (response.ok ? response.json() : null))
      .then((data: { products?: CatalogProduct[] } | null) => {
        if (Array.isArray(data?.products) && data.products.length > 0) {
          setProducts(data.products);
        }
      })
      .catch(() => undefined);
  }, []);

  const value = useMemo<CatalogContextValue>(() => {
    const byId = new Map(products.map((product) => [product.id, product]));
    return {
      products,
      getProductById: (id: string) => byId.get(id),
      getProductsByCategory: (categoryId: string) =>
        products.filter((product) => product.category === categoryId),
      bestSellers: products.filter((product) =>
        ["bestseller", "premium", "fresh"].includes(product.badge?.toLowerCase() ?? ""),
      ),
      offerProducts: products
        .filter((product) => product.discount >= 15)
        .sort((a, b) => b.discount - a.discount),
    };
  }, [products]);

  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
}

export function useCatalog(): CatalogContextValue {
  const context = useContext(CatalogContext);
  if (!context) {
    throw new Error("useCatalog must be used inside ProductCatalogProvider");
  }
  return context;
}
