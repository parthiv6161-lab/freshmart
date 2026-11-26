import type { Metadata } from "next";
import { SupermarketExperience } from "@/components/SupermarketExperience";
import { isCategoryId, type CategoryId } from "@/lib/categories";

export const metadata: Metadata = {
  title: "Virtual Store — Freshmart",
  description: "Push your trolley through the Freshmart 3D supermarket.",
};

export default function ShopPage({
  searchParams,
}: {
  searchParams?: { category?: string | string[] };
}) {
  const raw = searchParams?.category;
  const value = Array.isArray(raw) ? raw[0] : raw;
  const initialCategory: CategoryId | null = isCategoryId(value) ? value : null;

  return <SupermarketExperience initialCategory={initialCategory} />;
}
