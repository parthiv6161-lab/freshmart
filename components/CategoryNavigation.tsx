"use client";

import { motion } from "framer-motion";
import { LayoutGrid } from "lucide-react";
import { CategoryIcon } from "@/components/CategoryIcon";
import { categories, type CategoryId } from "@/lib/categories";

interface CategoryNavigationProps {
  activeCategory: CategoryId | null;
  onSelect: (id: CategoryId | null) => void;
}

export function CategoryNavigation({
  activeCategory,
  onSelect,
}: CategoryNavigationProps) {
  const itemClass =
    "relative flex h-[64px] w-[76px] shrink-0 flex-col items-center justify-center gap-1 rounded-2xl px-1.5 py-1.5 transition-colors duration-200 sm:w-[80px] lg:h-[68px] lg:w-[88px] lg:px-2 lg:py-2";

  return (
    <div className="pointer-events-auto w-full max-w-full rounded-[28px] border border-white/80 bg-[#FFFDF7] px-2 py-2 shadow-[0_24px_60px_-24px_rgba(18,58,32,0.55)] sm:w-fit sm:px-3 sm:py-2.5">
      <div className="no-scrollbar flex w-full items-stretch gap-1.5 overflow-x-auto px-0.5 pb-0.5 sm:justify-center sm:overflow-visible sm:px-0 sm:pb-0 lg:gap-2">
        <motion.button
          type="button"
          whileHover={{ y: -2 }}
          whileTap={{ scale: 0.96 }}
          onClick={(event) => {
            event.stopPropagation();
            onSelect(null);
          }}
          title="Store map"
          aria-label="Store map"
          className={`${itemClass} ${
            activeCategory === null ? "text-forest-800" : "text-forest-500 hover:text-forest-700"
          }`}
        >
          {activeCategory === null && (
            <motion.span
              layoutId="category-active"
              className="absolute inset-0 rounded-2xl bg-forest-100 ring-1 ring-forest-200/80"
              transition={{ type: "spring", stiffness: 380, damping: 32 }}
            />
          )}
          <span className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-forest-600 shadow-sm">
            <LayoutGrid size={18} />
          </span>
          <span className="relative w-full truncate text-center text-[10px] font-bold uppercase tracking-[0.04em] leading-none">
            Map
          </span>
        </motion.button>

        {categories.map((category) => {
          const active = activeCategory === category.id;
          return (
            <motion.button
              key={category.id}
              type="button"
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.96 }}
              onClick={(event) => {
                event.stopPropagation();
                onSelect(category.id);
              }}
              title={category.name}
              aria-label={category.name}
              className={`${itemClass} ${
                active ? "text-forest-800" : "text-forest-500 hover:text-forest-700"
              }`}
            >
              {active && (
                <motion.span
                  layoutId="category-active"
                  className="absolute inset-0 rounded-2xl bg-forest-100 ring-1 ring-forest-200/80"
                  transition={{ type: "spring", stiffness: 380, damping: 32 }}
                />
              )}
              <span
                className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl shadow-sm"
                style={{ backgroundColor: category.accent, color: category.color }}
              >
                <CategoryIcon name={category.icon} size={18} />
              </span>
              <span className="relative w-full truncate text-center text-[10px] font-bold uppercase tracking-[0.04em] leading-none">
                {category.short}
              </span>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
