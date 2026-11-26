"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  BarChart3,
  ClipboardList,
  CreditCard,
  LayoutDashboard,
  Leaf,
  LogOut,
  Menu,
  Package,
  Settings,
  ShieldCheck,
  Users,
  Wallet,
  X,
} from "lucide-react";

type NavItem = {
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
  query?: string;
};

const navigation: NavItem[] = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/orders", label: "Orders", icon: ClipboardList },
  { href: "/admin/payments", label: "Pending Payments", icon: CreditCard, query: "pending" },
  { href: "/admin/payments", label: "Approved Payments", icon: Wallet, query: "approved" },
  { href: "/admin/customers", label: "Customers", icon: Users },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/reports", label: "Sales Reports", icon: BarChart3 },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

export function AdminShell({
  children,
  identity,
}: {
  children: ReactNode;
  identity: string;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const query = searchParams.toString();
  const [menuOpen, setMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname, query]);

  const logout = async () => {
    setLoggingOut(true);
    await fetch("/api/admin/logout", { method: "POST" });
    router.replace("/admin/login");
    router.refresh();
  };

  const isActive = (item: NavItem) => {
    if (pathname !== item.href) return false;
    if (!item.query) return !query;
    return query.includes(item.query);
  };

  const navList = (
    <nav className="mt-7 space-y-1">
      {navigation.map((item) => {
        const Icon = item.icon;
        const active = isActive(item);
        return (
          <Link
            key={item.label}
            href={item.query ? `${item.href}?status=${item.query}` : item.href}
            className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-bold transition ${
              active
                ? "bg-lime-300/20 text-lime-200"
                : "text-white/60 hover:bg-white/5 hover:text-white"
            }`}
          >
            <Icon size={16} className={active ? "text-lime-300" : ""} />
            {item.label}
          </Link>
        );
      })}
      <button
        type="button"
        onClick={logout}
        disabled={loggingOut}
        className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-bold text-red-200/80 transition hover:bg-red-500/10 hover:text-red-200 disabled:opacity-50"
      >
        <LogOut size={16} />
        {loggingOut ? "Signing out…" : "Logout"}
      </button>
    </nav>
  );

  return (
    <div className="min-h-screen bg-cream-50 text-forest-800">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col bg-forest-900 px-5 py-6 lg:flex">
        <Link href="/admin" className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-lime-400 text-forest-900">
            <Leaf size={21} />
          </span>
          <span className="flex flex-col leading-none">
            <span className="font-display text-base font-black text-white">
              FRESH<span className="text-lime-300">MART</span>
            </span>
            <span className="mt-1 text-[9px] font-bold uppercase tracking-[0.2em] text-white/40">
              Admin console
            </span>
          </span>
        </Link>
        {navList}
        <div className="mt-auto rounded-2xl border border-white/10 bg-white/5 p-4">
          <div className="flex items-center gap-2 text-lime-300">
            <ShieldCheck size={15} />
            <span className="text-[10px] font-bold uppercase tracking-widest">
              Secure session
            </span>
          </div>
          <p className="mt-2 truncate text-xs font-semibold text-white/80">{identity}</p>
          <p className="mt-1 text-[10px] text-white/40">Payment approvals are audited.</p>
        </div>
      </aside>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-forest-100 bg-cream-50/90 px-4 backdrop-blur sm:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMenuOpen((value) => !value)}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-forest-100 text-forest-700 lg:hidden"
              aria-label="Toggle admin navigation"
            >
              {menuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
            <div>
              <p className="text-[9px] font-black uppercase tracking-[0.24em] text-lime-600">
                Freshmart control center
              </p>
              <p className="text-xs font-bold text-forest-700">Signed in as {identity}</p>
            </div>
          </div>
          <Link
            href="/"
            className="rounded-xl border border-forest-200 bg-white/70 px-3 py-2 text-[11px] font-bold text-forest-700 hover:border-forest-400"
          >
            View store
          </Link>
        </header>

        {menuOpen && (
          <div className="fixed inset-x-0 top-16 z-40 bg-forest-900 px-5 pb-6 lg:hidden">
            {navList}
          </div>
        )}

        <main className="mx-auto max-w-7xl px-4 py-8 sm:px-8 sm:py-10">{children}</main>
      </div>
    </div>
  );
}
