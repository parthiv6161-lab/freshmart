"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, ClipboardList, Search } from "lucide-react";
import {
  OrderStatusBadge,
  PaymentStatusBadge,
  orderLabel,
  paymentLabel,
} from "@/components/ui/StatusBadge";
import { formatCurrency, formatDateTime } from "@/lib/pricing";
import type { OrderListRow } from "@/lib/types";

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<OrderListRow[]>([]);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("all");
  const [payment, setPayment] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (status !== "all") params.set("status", status);
    if (payment !== "all") params.set("payment", payment);
    fetch(`/api/admin/orders?${params.toString()}`)
      .then(async (response) => {
        const data = (await response.json()) as { orders?: OrderListRow[]; error?: string };
        if (!response.ok || !data.orders) throw new Error(data.error || "Could not load orders");
        setOrders(data.orders);
        setError("");
      })
      .catch((cause: unknown) =>
        setError(cause instanceof Error ? cause.message : "Could not load orders"),
      )
      .finally(() => setLoading(false));
  }, [q, status, payment]);

  return (
    <div>
      <div>
        <p className="text-[10px] font-black uppercase tracking-[0.24em] text-lime-600">
          Every customer order
        </p>
        <h1 className="mt-2 font-display text-3xl font-black tracking-[-0.04em] text-forest-800 sm:text-4xl">
          Orders
        </h1>
        <p className="mt-1 text-sm text-forest-500">
          Search, filter and manage order progress.
        </p>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass mt-8 rounded-[24px] p-4 shadow-card"
      >
        <div className="grid gap-3 sm:grid-cols-[1fr_180px_180px]">
          <label className="relative block">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-forest-400" />
            <input
              value={q}
              onChange={(event) => setQ(event.target.value)}
              placeholder="Search order ID, name, phone or address"
              className="w-full rounded-xl border border-forest-100 bg-white py-2.5 pl-9 pr-3 text-xs text-forest-800 outline-none focus:border-forest-400"
            />
          </label>
          <select
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            className="rounded-xl border border-forest-100 bg-white px-3 py-2.5 text-xs font-semibold text-forest-700 outline-none focus:border-forest-400"
          >
            <option value="all">All order statuses</option>
            <option value="new">New Order</option>
            <option value="confirmed">Confirmed</option>
            <option value="processing">Processing</option>
            <option value="ready">Ready for Delivery</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
          </select>
          <select
            value={payment}
            onChange={(event) => setPayment(event.target.value)}
            className="rounded-xl border border-forest-100 bg-white px-3 py-2.5 text-xs font-semibold text-forest-700 outline-none focus:border-forest-400"
          >
            <option value="all">All payment statuses</option>
            <option value="pending">Payment Pending</option>
            <option value="received">Payment Received</option>
            <option value="approved">Payment Approved</option>
            <option value="rejected">Payment Rejected</option>
          </select>
        </div>
        <div className="mt-3 flex flex-wrap gap-2 text-[10px] font-semibold text-forest-400">
          <span>{orders.length} order{orders.length === 1 ? "" : "s"} shown</span>
          {(q || status !== "all" || payment !== "all") && (
            <button
              type="button"
              onClick={() => {
                setQ("");
                setStatus("all");
                setPayment("all");
              }}
              className="font-bold text-forest-700 underline"
            >
              Clear filters
            </button>
          )}
        </div>
      </motion.div>

      {error && (
        <p className="mt-5 rounded-2xl bg-red-50 p-4 text-sm font-semibold text-red-600">{error}</p>
      )}

      <section className="glass mt-5 overflow-hidden rounded-[28px] shadow-card">
        {loading ? (
          <p className="px-6 py-14 text-center text-sm text-forest-400">Loading orders…</p>
        ) : orders.length === 0 ? (
          <div className="flex flex-col items-center px-6 py-14 text-center">
            <ClipboardList size={32} className="text-forest-300" />
            <p className="mt-3 text-sm font-bold text-forest-700">No orders found</p>
            <p className="mt-1 text-xs text-forest-400">Try changing your filters.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-xs">
              <thead className="bg-forest-50 text-[10px] uppercase tracking-wider text-forest-400">
                <tr>
                  <th className="px-6 py-3">Order ID</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Contact</th>
                  <th className="px-4 py-3">Payment</th>
                  <th className="px-4 py-3">Order status</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3 text-right">Total</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-forest-100">
                {orders.map((order) => (
                  <tr key={order.id} className="hover:bg-cream-100/60">
                    <td className="px-6 py-4">
                      <Link href={`/admin/orders/${order.id}`} className="font-black text-forest-700 hover:underline">
                        {order.id}
                      </Link>
                      <p className="mt-1 text-[10px] text-forest-400">{order.itemCount} items</p>
                    </td>
                    <td className="px-4 py-4">
                      <p className="font-bold text-forest-800">{order.customerName}</p>
                      <p className="mt-1 max-w-[200px] truncate text-[10px] text-forest-400">{order.address}</p>
                    </td>
                    <td className="px-4 py-4">
                      <p className="font-semibold text-forest-700">{order.phone}</p>
                      <p className="mt-1 text-[10px] text-forest-400">
                        {order.paymentMethod === "cod" ? "Cash on delivery" : order.paymentMethod === "cash" ? "Cash at store" : order.paymentMethod.toUpperCase()}
                      </p>
                    </td>
                    <td className="px-4 py-4">
                      <PaymentStatusBadge status={order.paymentStatus} />
                      <p className="mt-1 text-[10px] text-forest-400">{paymentLabel(order.paymentStatus)}</p>
                    </td>
                    <td className="px-4 py-4">
                      <OrderStatusBadge status={order.orderStatus} />
                      <p className="mt-1 text-[10px] text-forest-400">{orderLabel(order.orderStatus)}</p>
                    </td>
                    <td className="px-4 py-4 text-forest-500">{formatDateTime(order.createdAt)}</td>
                    <td className="px-4 py-4 text-right font-black text-forest-800">
                      {formatCurrency(order.total)}
                    </td>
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
    </div>
  );
}
