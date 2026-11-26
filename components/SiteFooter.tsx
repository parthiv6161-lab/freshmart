"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function SiteFooter() {
  const pathname = usePathname();
  if (pathname === "/shop") return null;

  return (
    <footer className="relative border-t border-forest-100 bg-cream-100/70 px-5 py-8">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 sm:flex-row">
        <Link href="/" className="font-display text-base font-black text-forest-800">
          FRESH<span className="text-lime-600">MART</span>
        </Link>
        <p className="text-center text-[11px] text-forest-400">
          A fresh way to shop — built for curious browsers and hungry explorers.
        </p>
        <div className="flex gap-4 text-[11px] font-semibold text-forest-500">
          <Link href="/shop" className="hover:text-forest-800">
            Store
          </Link>
          <Link href="/offers" className="hover:text-forest-800">
            Offers
          </Link>
          <Link href="/cart" className="hover:text-forest-800">
            Cart
          </Link>
        </div>
      </div>
    </footer>
  );
}
