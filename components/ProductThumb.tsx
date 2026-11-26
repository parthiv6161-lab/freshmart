"use client";

import Image from "next/image";
import { ProductIcon } from "@/components/CategoryIcon";
import { getProductImage } from "@/lib/productImages";
import type { Product } from "@/lib/products";

export function ProductThumb({
  product,
  size = "md",
  className = "",
}: {
  product: Product;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const dimensions = {
    sm: "h-10 w-10 rounded-xl",
    md: "h-14 w-14 rounded-2xl",
    lg: "h-24 w-24 rounded-[28px]",
  }[size];
  const iconSize = { sm: 18, md: 25, lg: 44 }[size];
  const customImage =
    "image" in product && typeof product.image === "string"
      ? product.image
      : null;
  const image = customImage || getProductImage(product.id);

  return (
    <div
      className={`relative flex shrink-0 items-center justify-center overflow-hidden border border-white/70 shadow-sm ${dimensions} ${className}`}
      style={{
        background: `radial-gradient(circle at 28% 22%, ${product.accent} 0%, ${product.color}35 48%, rgba(255,253,247,0.95) 100%)`,
      }}
    >
      {image ? (
        <Image
          src={image}
          alt={product.name}
          fill
          sizes={size === "lg" ? "96px" : size === "md" ? "56px" : "40px"}
          className="object-contain p-1.5 drop-shadow-sm"
        />
      ) : (
        <>
          <div className="absolute -bottom-3 left-1/2 h-5 w-10 -translate-x-1/2 rounded-full bg-[#123A20]/10 blur-md" />
          <ProductIcon shape={product.shape} size={iconSize} className="relative text-[#194A29]" />
        </>
      )}
    </div>
  );
}
