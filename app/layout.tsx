import type { Metadata } from "next";
import "./globals.css";
import { AppChrome } from "@/components/AppChrome";
import { CartProvider } from "@/lib/cart";
import { ProductCatalogProvider } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Freshmart — Immersive 3D Supermarket",
  description:
    "Explore a premium virtual supermarket, push your trolley through fresh aisles and shop in an immersive 3D experience.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-cream-50 font-sans text-forest-800 antialiased">
        <ProductCatalogProvider>
          <CartProvider>
            <AppChrome />
            {children}
          </CartProvider>
        </ProductCatalogProvider>
      </body>
    </html>
  );
}
