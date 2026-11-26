"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Banknote,
  CheckCircle2,
  ClipboardList,
  Clock3,
  PackageCheck,
  ShoppingBag,
  TrendingUp,
} from "lucide-react";
import {
  OrderStatusBadge,
  PaymentStatusBadge,
} from "@/components/ui/StatusBadge";
import { formatCurrency, formatDateTime } from "@/lib/pricing";
import type { DashboardStats, OrderListRow } from "@/lib/types";

type Overview = {
  identity: string;
  stats: DashboardStats;
  recentOrders: OrderListRow[];
};

export default function AdminDashboardPage() {
  const [data, setData] = useState<Overview | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/admin/overview")
      .then(async (response) => {
        const payload = (await response.json()) as Overview & { error?: string };
        if (!response.ok) throw new Error(payload.error || "Could not load dashboard");
        setData(payload);
      })
      .catch((cause: unknown) =>
        setError(cause instanceof Error ? cause.message : "Could not load dashboard"),
      );
  }, []);

  if (error) {
    return <p className="rounded-2xl bg-red-50 p-5 text-sm font-semibold text-red-600">{error}</p>;
  }
  if (!data) {
    return <p className="text-sm font-semibold text-forest-500">Loading dashboard…</p>;
  }

  const cards = [
    { label: "Total orders", value: data.stats.totalOrders, icon: ShoppingBag, tone: "bg-forest text-lime-300" },
    { label: "Pending orders", value: data.stats.pendingOrders, icon: ClipboardList, tone: "bg-lime-200 text-forest-800" },
    { label: "Payment pending", value: data.stats.paymentPending, icon: Clock3, tone: "bg-amber-100 text-amber-700" },
    { label: "Payment approved", value: data.stats.paymentApproved, icon: CheckCircle2, tone: "bg-sky-100 text-sky-700" },
    { label: "Completed orders", value: data.stats.completedOrders, icon: PackageCheck, tone: "bg-violet-100 text-violet-700" },
    { label: "Total sales", value: formatCurrency(data.stats.totalSales), icon: Banknote, tone: "bg-forest-100 text-forest-700" },
    { label: "Today's orders", value: data.stats.todayOrders, icon: TrendingUp, tone: "bg-orange-100 text-orange-700" },
  ];

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[10px] font-black uppercase tracking-[0.24em] text-lime-600">
            Live store data
          </p>
          <h1 className="mt-2 font-display text-3xl font-black tracking-[-0.04em] text-forest-800 sm:text-4xl">
            Dashboard
          </h1>
          <p className="mt-1 text-sm text-forest-500">
            A real-time view of orders and payments.
          </p>
        </div>
        <Link
          href="/admin/orders"
          className="flex items-center gap-2 rounded-xl bg-forest px-4 py-2.5 text-xs font-bold text-white hover:bg-forest-700"
        >
          Manage orders <ArrowRight size={14} />
        </Link>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card, index) => {
          const Icon = card.icon;
          return (
            <motion.div
              key={card.label}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.04 }}
              className="glass rounded-[24px] p-5 shadow-card"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-forest-400">
                    {card.label}
                  </p>
                  <p className="mt-3 font-display text-2xl font-black text-forest-800">
                    {card.value}
                  </p>
                </div>
                <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${card.tone}`}>
                  <Icon size={18} />
                </span>
              </div>
            </motion.div>
          );
        })}
      </div>

      <section className="glass mt-8 overflow-hidden rounded-[28px] shadow-card">
        <div className="flex items-center justify-between border-b border-forest-100 px-6 py-5">
          <div>
            <h2 className="font-display text-lg font-black text-forest-800">Recent orders</h2>
            <p className="text-xs text-forest-400">Latest customer activity</p>
          </div>
          <Link href="/admin/orders" className="text-xs font-bold text-forest-600 hover:underline">
            View all
          </Link>
        </div>
        {data.recentOrders.length === 0 ? (
          <p className="px-6 py-12 text-center text-sm text-forest-400">No orders yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-xs">
              <thead className="bg-forest-50 text-[10px] uppercase tracking-wider text-forest-400">
                <tr>
                  <th className="px-6 py-3">Order</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Placed</th>
                  <th className="px-4 py-3">Payment</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-forest-100">
                {data.recentOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-cream-100/60">
                    <td className="px-6 py-4">
                      <Link
                        href={`/admin/orders/${order.id}`}
                        className="font-black text-forest-700 hover:underline"
                      >
                        {order.id}
                      </Link>
                    </td>
                    <td className="px-4 py-4">
                      <p className="font-bold text-forest-800">{order.customerName}</p>
                      <p className="text-[10px] text-forest-400">{order.phone}</p>
                    </td>
                    <td className="px-4 py-4 text-forest-500">{formatDateTime(order.createdAt)}</td>
                    <td className="px-4 py-4"><PaymentStatusBadge status={order.paymentStatus} /></td>
                    <td className="px-4 py-4"><OrderStatusBadge status={order.orderStatus} /></td>
                    <td className="px-4 py-4 text-right font-black text-forest-800">
                      {formatCurrency(order.total)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
