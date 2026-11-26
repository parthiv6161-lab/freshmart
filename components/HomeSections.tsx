"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  BadgePercent,
  MousePointer2,
  Move3D,
  ShoppingBasket,
  Sparkles,
} from "lucide-react";
import { ProductThumb } from "@/components/ProductThumb";
import { categories, type CategoryId } from "@/lib/categories";
import { useCatalog } from "@/lib/catalog";
import { effectivePrice, formatPrice } from "@/lib/products";

const reveal = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.2 },
  transition: { duration: 0.6, ease: "easeOut" as const },
};

const categoryImages: Record<CategoryId, string> = {
  fruits: "/images/category-fruits.jpg",
  vegetables: "/images/category-vegetables.jpg",
  "cool-drinks": "/images/category-cool-drinks.jpg",
  "ice-cream": "/images/category-ice-cream.jpg",
  snacks: "/images/category-snacks.jpg",
  dairy: "/images/category-dairy.jpg",
  eggs: "/images/category-eggs.jpg",
  bakery: "/images/category-bakery.jpg",
  groceries: "/images/category-groceries.jpg",
  meat: "/images/category-meat.jpg",
  household: "/images/category-household.jpg",
};

const promoImages = [
  {
    src: "/images/grocery-basket.jpg",
    alt: "A shopping basket filled with fresh groceries",
    label: "Basket ready",
  },
  {
    src: "/images/shopping-cart-produce.jpg",
    alt: "Fresh fruit and vegetables in a shopping cart",
    label: "Fresh in every aisle",
  },
];

const features = [
  {
    icon: Move3D,
    title: "Walk the aisles",
    text: "Move your trolley naturally through a fully modelled supermarket, not a flat catalogue.",
  },
  {
    icon: ShoppingBasket,
    title: "Watch it fill up",
    text: "Every item you add flies from the shelf into your 3D trolley in real time.",
  },
  {
    icon: MousePointer2,
    title: "Tap to discover",
    text: "Pick any product from a shelf or the discovery panel to see full details instantly.",
  },
  {
    icon: BadgePercent,
    title: "Fresh deals",
    text: "Discover discounts and best sellers while you explore each aisle.",
  },
];

export function HomeSections() {
  const { offerProducts } = useCatalog();
  return (
    <>
      <section id="experience" className="relative px-5 py-20 sm:px-8 sm:py-24">
        <div className="mx-auto max-w-7xl">
          <motion.div
            {...reveal}
            className="max-w-2xl"
          >
            <p className="text-[10px] font-black uppercase tracking-[0.24em] text-lime-600">
              The experience
            </p>
            <h2 className="mt-3 font-display text-4xl font-black leading-[1.05] tracking-[-0.04em] text-forest-800 sm:text-5xl">
              Not a storefront.{" "}
              <span className="text-forest-400">A place to wander.</span>
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-forest-500 sm:text-base">
              FRESHMART blends the joy of exploring a real market with the ease of
              online shopping. Choose an aisle and the camera glides you there.
            </p>
          </motion.div>

          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                {...reveal}
                transition={{ ...reveal.transition, delay: index * 0.08 }}
                whileHover={{ y: -6 }}
                className="group rounded-[28px] border border-white/80 bg-white/70 p-6 shadow-card backdrop-blur-sm transition-colors hover:bg-white"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-forest-50 text-forest-600 transition group-hover:bg-forest group-hover:text-lime-300">
                  <feature.icon size={20} />
                </span>
                <h3 className="mt-5 font-display text-base font-black text-forest-800">
                  {feature.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-forest-500">
                  {feature.text}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section id="aisles" className="px-5 pb-20 sm:px-8 sm:pb-24">
        <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[40px] border border-forest-100 bg-[#FFFDF7] px-5 py-10 shadow-soft sm:px-10 sm:py-14 lg:px-14">
          <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-lime-300/25 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -left-24 h-64 w-64 rounded-full bg-forest-100/70 blur-3xl" />

          <motion.div
            {...reveal}
            className="relative flex flex-col gap-7 lg:flex-row lg:items-end lg:justify-between"
          >
            <div className="max-w-3xl">
              <p className="inline-flex items-center gap-2 rounded-full border border-lime-300/70 bg-lime-300/45 px-3 py-1.5 text-[9px] font-black uppercase tracking-[0.22em] text-forest-800 sm:text-[10px] sm:tracking-[0.24em]">
                <Sparkles size={13} className="text-forest-700" />
                ELEVEN AISLES, ONE SEAMLESS TRIP
              </p>
              <h2 className="mt-5 font-display text-3xl font-black leading-[1.06] tracking-[-0.045em] text-forest-800 sm:text-4xl lg:text-5xl">
                Everything on your list, waiting on a shelf.
              </h2>
            </div>
            <Link
              href="/shop"
              className="group inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-lime-400 px-6 py-4 text-sm font-black text-forest-900 shadow-[0_14px_30px_-12px_rgba(127,188,24,0.9)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-lime-300 hover:shadow-[0_18px_34px_-12px_rgba(127,188,24,0.95)] sm:w-auto"
            >
              Enter the store
              <ArrowRight size={16} className="transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
          </motion.div>

          <motion.div
            {...reveal}
            transition={{ ...reveal.transition, delay: 0.08 }}
            className="relative mt-10 grid gap-3 lg:grid-cols-[1.65fr_1fr]"
          >
            <div className="group relative h-[300px] overflow-hidden rounded-[32px] bg-forest-100 shadow-card sm:h-[400px] lg:h-[460px]">
              <Image
                src="/images/grocery-aisle.jpg"
                alt="A brightly stocked supermarket aisle with fresh produce and groceries"
                fill
                sizes="(max-width: 1024px) 100vw, 62vw"
                className="object-cover object-center transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-forest-900/90 via-forest-900/50 to-transparent" />
              <div className="absolute inset-y-0 left-0 flex max-w-lg flex-col justify-end p-6 sm:p-9 lg:p-11">
                <span className="mb-4 w-fit rounded-full bg-lime-300 px-3 py-1 text-[10px] font-black uppercase tracking-[0.2em] text-forest-900 shadow-md">
                  Fresh today
                </span>
                <h3 className="font-display text-2xl font-black leading-tight tracking-[-0.03em] text-white sm:text-3xl lg:text-4xl">
                  Fresh picks. Everyday essentials.
                </h3>
                <p className="mt-3 max-w-sm text-xs leading-relaxed text-lime-300/90 sm:text-sm">
                  From sun-ripened produce to pantry favourites, every aisle is ready when you are.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 lg:grid-cols-1">
              {promoImages.map((image) => (
                <div
                  key={image.label}
                  className="group relative h-[145px] overflow-hidden rounded-[28px] bg-forest-100 shadow-card sm:h-[194px] lg:h-[224px]"
                >
                  <Image
                    src={image.src}
                    alt={image.alt}
                    fill
                    sizes="(max-width: 1024px) 50vw, 30vw"
                    className="object-cover object-center transition-transform duration-700 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-forest-900/75 via-forest-900/10 to-transparent" />
                  <p className="absolute bottom-3 left-4 right-3 text-[11px] font-black uppercase tracking-[0.12em] text-white drop-shadow sm:text-xs">
                    {image.label}
                  </p>
                </div>
              ))}
            </div>
          </motion.div>

          <div className="relative mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
            {categories.map((category, index) => (
              <Link
                key={category.id}
                href={`/shop?category=${category.id}`}
                aria-label={`Go to the ${category.name} aisle in Freshmart virtual store`}
                className="block rounded-[24px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest-600"
              >
                <motion.div
                  {...reveal}
                  transition={{ ...reveal.transition, delay: 0.1 + index * 0.035 }}
                  whileHover={{ y: -6 }}
                  className="group rounded-[24px] border border-white/80 bg-white/70 p-2.5 shadow-card transition-shadow duration-300 hover:shadow-soft"
                >
                  <div
                    className="relative h-28 overflow-hidden rounded-[18px] sm:h-32 lg:h-36"
                    style={{
                      background: `linear-gradient(145deg, ${category.accent} 0%, rgba(255,253,247,0.95) 100%)`,
                    }}
                  >
                    <Image
                      src={categoryImages[category.id]}
                      alt={`${category.name} at Freshmart`}
                      fill
                      sizes="(max-width: 640px) 45vw, (max-width: 1024px) 30vw, 15vw"
                      className="object-cover object-center transition-transform duration-500 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-forest-900/15 to-transparent" />
                  </div>
                  <div className="flex items-center justify-between gap-2 px-1 pb-1 pt-3">
                    <div className="flex min-w-0 items-center gap-2">
                      <span
                        className="h-2 w-2 shrink-0 rounded-full"
                        style={{ backgroundColor: category.color }}
                      />
                      <h3 className="truncate text-[13px] font-black text-forest-800 sm:text-sm">
                        {category.name}
                      </h3>
                    </div>
                    <ArrowRight
                      size={14}
                      className="shrink-0 text-forest-500 transition-transform duration-300 group-hover:translate-x-0.5"
                    />
                  </div>
                </motion.div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="px-5 pb-24 sm:px-8">
        <div className="mx-auto max-w-7xl">
          <motion.div {...reveal} className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.24em] text-lime-600">
                This week
              </p>
              <h2 className="mt-2 font-display text-3xl font-black tracking-[-0.04em] text-forest-800 sm:text-4xl">
                Fresh deals worth the trip
              </h2>
            </div>
            <Link
              href="/offers"
              className="flex items-center gap-2 text-sm font-bold text-forest-600 hover:text-forest-800"
            >
              View all offers <ArrowRight size={16} />
            </Link>
          </motion.div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {offerProducts.slice(0, 4).map((product, index) => (
              <motion.div
                key={product.id}
                {...reveal}
                transition={{ ...reveal.transition, delay: index * 0.07 }}
                className="rounded-[26px] border border-white/80 bg-white/75 p-4 shadow-card"
              >
                <ProductThumb product={product} size="lg" />
                <p className="mt-4 truncate text-sm font-black text-forest-800">
                  {product.name}
                </p>
                <p className="mt-1 text-[11px] text-forest-400">{product.unit}</p>
                <div className="mt-3 flex items-center justify-between">
                  <span className="font-black text-forest-800">
                    {formatPrice(effectivePrice(product))}
                  </span>
                  <span className="rounded-lg bg-lime-300/50 px-2 py-1 text-[10px] font-black text-forest-700">
                    {product.discount}% off
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
