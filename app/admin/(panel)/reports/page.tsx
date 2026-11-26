"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { BarChart3, TrendingUp } from "lucide-react";
import { formatCurrency, formatDateTime } from "@/lib/pricing";
import { paymentLabel } from "@/components/ui/StatusBadge";
import type { PaymentStatus } from "@/lib/types";

type Report = {
  daily: Array<{ day: string; orders: number; sales: number }>;
  payments: Array<{ status: PaymentStatus; count: number; amount: number }>;
  topProducts: Array<{ id: string; name: string; quantity: number; revenue: number }>;
};

export default function AdminReportsPage() {
  const [report, setReport] = useState<Report | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/admin/reports")
      .then(async (response) => {
        const data = (await response.json()) as Report & { error?: string };
        if (!response.ok) throw new Error(data.error || "Could not load report");
        setReport(data);
      })
      .catch((cause: unknown) =>
        setError(cause instanceof Error ? cause.message : "Could not load report"),
      );
  }, []);

  if (error) return <p className="rounded-2xl bg-red-50 p-5 text-sm font-semibold text-red-600">{error}</p>;
  if (!report) return <p className="text-sm font-semibold text-forest-500">Loading report…</p>;

  const max = Math.max(1, ...report.daily.map((day) => day.sales));

  return (
    <div>
      <p className="text-[10px] font-black uppercase tracking-[0.24em] text-lime-600">
        Performance
      </p>
      <h1 className="mt-2 font-display text-3xl font-black tracking-[-0.04em] text-forest-800 sm:text-4xl">
        Sales reports
      </h1>
      <p className="mt-1 text-sm text-forest-500">
        Approved payments are counted as sales.
      </p>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1.4fr_0.6fr]">
        <section className="glass rounded-[28px] p-6 shadow-card">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-forest text-lime-300">
              <BarChart3 size={16} />
            </span>
            <h2 className="font-display text-lg font-black text-forest-800">Daily approved sales</h2>
          </div>
          {report.daily.length === 0 ? (
            <p className="mt-8 text-sm text-forest-400">No sales data yet.</p>
          ) : (
            <div className="mt-6 space-y-4">
              {report.daily.map((day) => (
                <div key={day.day}>
                  <div className="flex justify-between text-[11px] font-semibold text-forest-600">
                    <span>{formatDateTime(`${day.day}T00:00:00Z`).split(",")[0]}</span>
                    <span>{formatCurrency(day.sales)} · {day.orders} orders</span>
                  </div>
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-forest-100">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.max(2, (day.sales / max) * 100)}%` }}
                      className="h-full rounded-full bg-lime-400"
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="glass rounded-[28px] p-6 shadow-card">
          <h2 className="font-display text-lg font-black text-forest-800">Payment breakdown</h2>
          <div className="mt-5 space-y-3">
            {report.payments.length === 0 ? (
              <p className="text-sm text-forest-400">No payments yet.</p>
            ) : (
              report.payments.map((item) => (
                <div key={item.status} className="rounded-2xl border border-forest-100 bg-white/70 p-3">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-forest-400">
                    {paymentLabel(item.status)}
                  </p>
                  <div className="mt-1 flex justify-between text-sm font-black text-forest-800">
                    <span>{item.count} orders</span>
                    <span>{formatCurrency(item.amount)}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </div>

      <section className="glass mt-6 rounded-[28px] p-6 shadow-card">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-lime-200 text-forest-800">
            <TrendingUp size={16} />
          </span>
          <h2 className="font-display text-lg font-black text-forest-800">Top products</h2>
        </div>
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {report.topProducts.length === 0 ? (
            <p className="text-sm text-forest-400">No product data yet.</p>
          ) : (
            report.topProducts.map((product) => (
              <div key={product.id} className="rounded-2xl border border-forest-100 bg-white/70 p-4">
                <p className="truncate text-sm font-black text-forest-800">{product.name}</p>
                <p className="mt-1 text-[11px] text-forest-400">{product.quantity} units sold</p>
                <p className="mt-3 text-sm font-black text-forest-700">{formatCurrency(product.revenue)}</p>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
