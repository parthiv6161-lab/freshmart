"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Leaf, Menu, ShoppingCart, X } from "lucide-react";
import { useState } from "react";
import { useCart } from "@/lib/cart";

const links = [
  { href: "/", label: "Home" },
  { href: "/shop", label: "Virtual Store" },
  { href: "/offers", label: "Offers" },
  { href: "/cart", label: "Cart" },
];

export function Navbar() {
  const pathname = usePathname();
  const { count, setDrawerOpen } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-5 sm:pt-4">
      <nav className="mx-auto flex h-14 max-w-7xl items-center justify-between rounded-2xl border border-forest-100 bg-[#FFFDF7] px-3 shadow-[0_12px_40px_-20px_rgba(18,58,32,0.42)] sm:h-16 sm:px-5">
        <Link href="/" className="group flex items-center gap-2.5">
          <span className="relative flex h-9 w-9 items-center justify-center overflow-hidden rounded-xl bg-forest text-lime-300 shadow-md transition-transform duration-300 group-hover:rotate-[-8deg]">
            <Leaf size={19} strokeWidth={2.2} />
            <span className="absolute -bottom-3 -right-2 h-6 w-6 rounded-full bg-lime-400/30" />
          </span>
          <span className="flex flex-col leading-none">
            <span className="font-display text-[17px] font-black tracking-[-0.03em] text-forest-800 sm:text-lg">
              FRESH<span className="text-lime-600">MART</span>
            </span>
            <span className="mt-0.5 hidden text-[9px] font-semibold uppercase tracking-[0.22em] text-forest-400 sm:block">
              3D Market Experience
            </span>
          </span>
        </Link>

        <div className="hidden items-center gap-1 md:flex">
          {links.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`relative rounded-xl px-4 py-2 text-[13px] font-semibold transition-colors ${
                  active ? "text-forest-800" : "text-forest-500 hover:text-forest-800"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="nav-active"
                    className="absolute inset-0 rounded-xl bg-forest-100"
                    transition={{ type: "spring", stiffness: 350, damping: 30 }}
                  />
                )}
                <span className="relative">{link.label}</span>
              </Link>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <motion.button
            type="button"
            whileTap={{ scale: 0.94 }}
            onClick={() => setDrawerOpen(true)}
            className="group relative flex h-10 items-center gap-2 overflow-visible rounded-xl border-2 border-forest bg-[#FFFDF7] px-3 text-forest-900 shadow-[0_6px_18px_-8px_rgba(18,58,32,0.7)] transition-all duration-200 hover:-translate-y-0.5 hover:border-forest-700 hover:bg-white hover:shadow-[0_12px_24px_-10px_rgba(18,58,32,0.8)] sm:px-4"
            aria-label="Open shopping cart"
          >
            <ShoppingCart
              size={18}
              strokeWidth={2.2}
              className="transition-transform group-hover:-rotate-6"
            />
            <span className="text-[11px] font-black uppercase tracking-wide sm:text-xs">
              Cart
            </span>
            <AnimatePresence>
              {count > 0 && (
                <motion.span
                  key={count}
                  initial={{ scale: 0.4, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.4, opacity: 0 }}
                  className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-forest bg-lime-300 px-1 text-[10px] font-black text-forest-900 shadow-md transition-colors group-hover:border-forest-700 group-hover:bg-lime-400"
                >
                  {count > 99 ? "99+" : count}
                </motion.span>
              )}
            </AnimatePresence>
          </motion.button>
          <button
            onClick={() => setMenuOpen((open) => !open)}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-forest-100 text-forest-700 md:hidden"
            aria-label="Toggle navigation"
          >
            {menuOpen ? <X size={19} /> : <Menu size={19} />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="glass mx-auto mt-2 flex max-w-7xl gap-1 overflow-x-auto rounded-2xl p-2 shadow-card md:hidden"
          >
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className={`whitespace-nowrap rounded-xl px-3 py-2 text-xs font-bold ${
                  pathname === link.href
                    ? "bg-forest text-white"
                    : "text-forest-600"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
