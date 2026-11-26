"use client";

import {
  Apple,
  Beef,
  Carrot,
  Cookie,
  CupSoda,
  Egg,
  IceCream,
  Milk,
  Package,
  ShoppingBag,
  SprayCan,
  Wheat,
  type LucideIcon,
} from "lucide-react";
import type { ProductShape } from "@/lib/products";

const categoryIcons: Record<string, LucideIcon> = {
  apple: Apple,
  carrot: Carrot,
  cupSoda: CupSoda,
  iceCream: IceCream,
  cookie: Cookie,
  milk: Milk,
  egg: Egg,
  wheat: Wheat,
  beef: Beef,
  sprayCan: SprayCan,
};

const productIcons: Record<ProductShape, LucideIcon> = {
  bottle: CupSoda,
  can: CupSoda,
  box: Package,
  carton: Milk,
  jar: Package,
  bag: ShoppingBag,
  fruit: Apple,
  banana: Apple,
  grapes: Apple,
  vegetable: Carrot,
  carrot: Carrot,
  egg: Egg,
  bread: Wheat,
  cone: IceCream,
  tub: IceCream,
  spray: SprayCan,
  meat: Beef,
};

export function CategoryIcon({
  name,
  size = 20,
  className,
}: {
  name: string;
  size?: number;
  className?: string;
}) {
  const Icon = categoryIcons[name] ?? Apple;
  return <Icon size={size} strokeWidth={1.9} className={className} />;
}

export function ProductIcon({
  shape,
  size = 20,
  className,
}: {
  shape: ProductShape;
  size?: number;
  className?: string;
}) {
  const Icon = productIcons[shape] ?? Package;
  return <Icon size={size} strokeWidth={1.8} className={className} />;
}
