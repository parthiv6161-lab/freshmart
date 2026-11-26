"use client";

import { useEffect, useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Clock3,
  MapPin,
  PackageCheck,
  Phone,
  ShieldCheck,
  Truck,
} from "lucide-react";
import {
  OrderStatusBadge,
  PaymentStatusBadge,
  paymentLabel,
} from "@/components/ui/StatusBadge";
import { formatCurrency, formatDateTime } from "@/lib/pricing";
import { getOrderAccess } from "@/lib/orderAccess";
import type { CustomerOrderRecord } from "@/lib/types";

export default function CustomerOrderPage() {
  const params = useParams<{ id: string }>();
  const orderId = params.id;
  const [order, setOrder] = useState<CustomerOrderRecord | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [lookupId, setLookupId] = useState(orderId);
  const [lookupPhone, setLookupPhone] = useState("");
  const [lookupLoading, setLookupLoading] = useState(false);

  useEffect(() => {
    const token = getOrderAccess(orderId);
    if (!token) {
      setError("Enter your order ID and the phone number used at checkout to view this order.");
      setLoading(false);
      return;
    }
    fetch(`/api/orders/${encodeURIComponent(orderId)}?token=${encodeURIComponent(token)}`)
      .then(async (response) => {
        const data = (await response.json()) as {
          order?: CustomerOrderRecord;
          error?: string;
        };
        if (!response.ok || !data.order) throw new Error(data.error || "Order not found");
        setOrder(data.order);
      })
      .catch((cause: unknown) =>
        setError(cause instanceof Error ? cause.message : "Could not load order"),
      )
      .finally(() => setLoading(false));
  }, [orderId]);

  const lookup = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLookupLoading(true);
    setError("");
    try {
      const response = await fetch("/api/orders/lookup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId: lookupId, phone: lookupPhone }),
      });
      const data = (await response.json()) as {
        order?: CustomerOrderRecord;
        error?: string;
      };
      if (!response.ok || !data.order) throw new Error(data.error || "Order not found");
      setOrder(data.order);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not find this order");
    } finally {
      setLookupLoading(false);
    }
  };

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center px-4 pt-28">
        <p className="text-sm font-semibold text-forest-500">Loading your order…</p>
      </main>
    );
  }

  if (error || !order) {
    return (
      <main className="min-h-screen px-4 pb-20 pt-32 sm:px-8">
        <div className="mx-auto max-w-xl rounded-[28px] border border-forest-100 bg-white/80 p-8 text-center shadow-card">
          <h1 className="font-display text-2xl font-black text-forest-800">
            View your order
          </h1>
          <p className="mt-3 text-sm text-forest-500">
            {error || "Enter your order details to continue."}
          </p>
          <form onSubmit={lookup} className="mt-6 space-y-3 text-left">
            <label className="block">
              <span className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider text-forest-500">
                Order ID
              </span>
              <input
                value={lookupId}
                onChange={(event) => setLookupId(event.target.value)}
                placeholder="FM-20261125-ABCD1234"
                className="w-full rounded-xl border border-forest-100 bg-white px-4 py-3 text-sm outline-none focus:border-forest-400"
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider text-forest-500">
                Phone number used at checkout
              </span>
              <input
                value={lookupPhone}
                onChange={(event) => setLookupPhone(event.target.value.replace(/\D/g, "").slice(0, 15))}
                inputMode="numeric"
                placeholder="9876543210"
                className="w-full rounded-xl border border-forest-100 bg-white px-4 py-3 text-sm outline-none focus:border-forest-400"
              />
            </label>
            <button
              type="submit"
              disabled={lookupLoading || !lookupId.trim() || lookupPhone.length < 10}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-forest py-3 text-sm font-bold text-white hover:bg-forest-700 disabled:opacity-50"
            >
              <ShieldCheck size={15} />
              {lookupLoading ? "Checking…" : "Find my order"}
            </button>
          </form>
          <Link
            href="/shop"
            className="mt-6 inline-flex items-center gap-2 text-xs font-bold text-forest-600 hover:underline"
          >
            Back to store <ArrowRight size={15} />
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen px-4 pb-20 pt-28 sm:px-8 sm:pt-32">
      <div className="mx-auto max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass rounded-[32px] p-6 shadow-card sm:p-9"
        >
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-4">
              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-lime-300/60 text-forest-800">
                <PackageCheck size={28} />
              </span>
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.22em] text-lime-600">
                  Order confirmed
                </p>
                <h1 className="mt-1 font-display text-3xl font-black tracking-[-0.04em] text-forest-800">
                  Thank you, {order.customerName.split(" ")[0]}!
                </h1>
                <p className="mt-2 text-sm text-forest-500">
                  Your order has been saved securely. You can return to this page any time on this device.
                </p>
              </div>
            </div>
            <div className="rounded-2xl bg-forest-50 px-5 py-3">
              <p className="text-[10px] font-bold uppercase tracking-widest text-forest-400">
                Order ID
              </p>
              <p className="mt-1 font-display text-lg font-black text-forest-800">{order.id}</p>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-2">
            <PaymentStatusBadge status={order.paymentStatus} />
            <OrderStatusBadge status={order.orderStatus} />
            <span className="inline-flex items-center gap-1.5 rounded-full border border-forest-100 bg-white/70 px-2.5 py-1 text-[10px] font-bold text-forest-600">
              <Clock3 size={12} /> {formatDateTime(order.createdAt)}
            </span>
          </div>
          <p className="mt-3 text-xs text-forest-500">
            Payment status: <strong>{paymentLabel(order.paymentStatus)}</strong>
            {order.paymentStatus === "pending" &&
              " — we will confirm your payment before approval."}
          </p>
        </motion.div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[1.35fr_0.65fr]">
          <section className="glass rounded-[28px] p-6 shadow-card">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-forest text-lime-300">
                <Truck size={16} />
              </span>
              <h2 className="font-display text-lg font-black text-forest-800">
                Your items
              </h2>
            </div>
            <div className="mt-5 space-y-3">
              {order.items.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center gap-4 rounded-2xl border border-forest-100 bg-white/70 p-3"
                >
                  <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl bg-forest-50">
                    {item.image ? (
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        sizes="64px"
                        className="object-contain p-1"
                      />
                    ) : (
                      <span className="flex h-full w-full items-center justify-center text-xl font-black text-forest-300">
                        {item.name.charAt(0)}
                      </span>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-black text-forest-800">{item.name}</p>
                    <p className="text-[11px] text-forest-400">{item.unit}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[11px] text-forest-400">
                      {item.quantity} × {formatCurrency(item.unitPrice)}
                    </p>
                    <p className="text-sm font-black text-forest-800">
                      {formatCurrency(item.lineTotal)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <div className="space-y-6">
            <section className="glass rounded-[28px] p-6 shadow-card">
              <h2 className="font-display text-lg font-black text-forest-800">
                Bill summary
              </h2>
              <div className="mt-4 space-y-2 text-sm text-forest-500">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-bold text-forest-800">{formatCurrency(order.subtotal)}</span>
                </div>
                {order.savings > 0 && (
                  <div className="flex justify-between text-lime-600">
                    <span>Savings</span>
                    <span className="font-bold">− {formatCurrency(order.savings)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Delivery charge</span>
                  <span className="font-bold text-forest-800">
                    {order.deliveryCharge === 0 ? "Free" : formatCurrency(order.deliveryCharge)}
                  </span>
                </div>
                <div className="flex justify-between border-t border-dashed border-forest-200 pt-3 text-base font-black text-forest-800">
                  <span>Grand total</span>
                  <span>{formatCurrency(order.total)}</span>
                </div>
              </div>
            </section>

            <section className="glass rounded-[28px] p-6 shadow-card">
              <h2 className="font-display text-lg font-black text-forest-800">
                Delivery details
              </h2>
              <div className="mt-4 space-y-3 text-xs text-forest-600">
                <p className="flex gap-2">
                  <MapPin size={14} className="mt-0.5 shrink-0 text-forest-400" />
                  {order.address}
                </p>
                <p className="flex gap-2">
                  <Phone size={14} className="shrink-0 text-forest-400" />
                  {order.phone}
                </p>
                <p className="flex gap-2">
                  <ShieldCheck size={14} className="shrink-0 text-forest-400" />
                  Payment method: {order.paymentMethod === "cod" ? "Cash on delivery" : order.paymentMethod === "cash" ? "Cash at store" : order.paymentMethod.toUpperCase()}
                </p>
              </div>
              {order.notes && (
                <p className="mt-4 rounded-xl bg-forest-50 p-3 text-xs text-forest-600">
                  <strong>Notes:</strong> {order.notes}
                </p>
              )}
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}
