import type { Metadata } from "next";
import { OffersPageContent } from "@/components/OffersPageContent";

export const metadata: Metadata = {
  title: "Offers — Freshmart",
  description: "Fresh deals, discounts and best sellers at Freshmart.",
};

export default function OffersPage() {
  return <OffersPageContent />;
}
