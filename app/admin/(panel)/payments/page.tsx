"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowRight,
  CheckCircle2,
  Clock3,
  CreditCard,
} from "lucide-react";
import { PaymentStatusBadge } from "@/components/ui/StatusBadge";
import { formatCurrency, formatDateTime } from "@/lib/pricing";
import type { OrderListRow } from "@/lib/types";

function AdminPaymentsContent() {
  const searchParams = useSearchParams();
  const selected = searchParams.get("status") === "approved" ? "approved" : "pending";
  const [orders, setOrders] = useState<OrderListRow[]>([]);
  const [status, setStatus] = useState(selected);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setStatus(selected);
    setLoading(true);
    fetch(`/api/admin/orders?payment=${selected}`)
      .then(async (response) => {
        const data = (await response.json()) as { orders?: OrderListRow[]; error?: string };
        if (!response.ok || !data.orders) throw new Error(data.error || "Could not load payments");
        setOrders(data.orders);
        setError("");
      })
      .catch((cause: unknown) =>
        setError(cause instanceof Error ? cause.message : "Could not load payments"),
      )
      .finally(() => setLoading(false));
  }, [selected]);

  const approved = status === "approved";
  const Icon = approved ? CheckCircle2 : Clock3;

  return (
    <div>
      <p className="text-[10px] font-black uppercase tracking-[0.24em] text-lime-600">
        Payment management
      </p>
      <h1 className="mt-2 font-display text-3xl font-black tracking-[-0.04em] text-forest-800 sm:text-4xl">
        {approved ? "Approved Payments" : "Pending Payments"}
      </h1>
      <p className="mt-1 text-sm text-forest-500">
        {approved
          ? "Orders whose payments have been confirmed by an admin."
          : "Orders awaiting receipt confirmation or approval."}
      </p>

      <div className="mt-6 flex flex-wrap gap-2">
        <Link
          href="/admin/payments?status=pending"
          className={`rounded-xl px-4 py-2.5 text-xs font-bold ${!approved ? "bg-forest text-white" : "border border-forest-200 bg-white/70 text-forest-700"}`}
        >
          Pending
        </Link>
        <Link
          href="/admin/payments?status=approved"
          className={`rounded-xl px-4 py-2.5 text-xs font-bold ${approved ? "bg-forest text-white" : "border border-forest-200 bg-white/70 text-forest-700"}`}
        >
          Approved
        </Link>
      </div>

      {error && (
        <p className="mt-5 rounded-2xl bg-red-50 p-4 text-sm font-semibold text-red-600">{error}</p>
      )}

      <section className="glass mt-6 overflow-hidden rounded-[28px] shadow-card">
        {loading ? (
          <p className="px-6 py-14 text-center text-sm text-forest-400">Loading payments…</p>
        ) : orders.length === 0 ? (
          <div className="flex flex-col items-center px-6 py-14 text-center">
            <Icon size={32} className="text-forest-300" />
            <p className="mt-3 text-sm font-bold text-forest-700">
              No {status} payments
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-xs">
              <thead className="bg-forest-50 text-[10px] uppercase tracking-wider text-forest-400">
                <tr>
                  <th className="px-6 py-3">Order</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Method</th>
                  <th className="px-4 py-3">Payment</th>
                  <th className="px-4 py-3">Placed</th>
                  <th className="px-4 py-3 text-right">Amount</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-forest-100">
                {orders.map((order) => (
                  <tr key={order.id} className="hover:bg-cream-100/60">
                    <td className="px-6 py-4 font-black text-forest-700">{order.id}</td>
                    <td className="px-4 py-4">
                      <p className="font-bold text-forest-800">{order.customerName}</p>
                      <p className="text-[10px] text-forest-400">{order.phone}</p>
                    </td>
                    <td className="px-4 py-4 text-forest-600">
                      <span className="inline-flex items-center gap-1.5">
                        <CreditCard size={13} className="text-forest-400" />
                        {order.paymentMethod === "cod" ? "Cash on delivery" : order.paymentMethod === "cash" ? "Cash at store" : order.paymentMethod.toUpperCase()}
                      </span>
                    </td>
                    <td className="px-4 py-4"><PaymentStatusBadge status={order.paymentStatus} /></td>
                    <td className="px-4 py-4 text-forest-500">{formatDateTime(order.createdAt)}</td>
                    <td className="px-4 py-4 text-right font-black text-forest-800">{formatCurrency(order.total)}</td>
                    <td className="px-4 py-4">
                      <Link
                        href={`/admin/orders/${order.id}`}
                        className="flex h-8 w-8 items-center justify-center rounded-lg bg-forest-50 text-forest-700 hover:bg-forest-100"
                        aria-label={`Open ${order.id}`}
                      >
                        <ArrowRight size={15} />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <p className="mt-4 text-[11px] text-forest-400">
        Online orders require trusted gateway verification before approval. Customer clicks are never treated as proof of payment.
      </p>
    </div>
  );
}

export default function AdminPaymentsPage() {
  return (
    <Suspense fallback={<p className="text-sm font-semibold text-forest-500">Loading payments…</p>}>
      <AdminPaymentsContent />
    </Suspense>
  );
}
