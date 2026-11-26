"use client";

import { usePathname } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { ShoppingCartDrawer } from "@/components/ShoppingCartDrawer";
import { SiteFooter } from "@/components/SiteFooter";

export function AppChrome() {
  const pathname = usePathname();
  if (pathname.startsWith("/admin")) return null;
  return (
    <>
      <Navbar />
      <ShoppingCartDrawer />
      <SiteFooter />
    </>
  );
}
