import type { Metadata } from "next";
import { CartPageContent } from "@/components/CartPageContent";

export const metadata: Metadata = {
  title: "Cart — Freshmart",
  description: "Review your Freshmart trolley and check out.",
};

export default function CartPage() {
  return <CartPageContent />;
}
