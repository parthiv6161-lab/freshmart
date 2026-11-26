"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  BadgeCheck,
  Banknote,
  CheckCircle2,
  Clock3,
  MapPin,
  Phone,
  ReceiptText,
  ShieldCheck,
  StickyNote,
  XCircle,
} from "lucide-react";
import {
  OrderStatusBadge,
  PaymentStatusBadge,
  orderLabel,
  paymentLabel,
} from "@/components/ui/StatusBadge";
import { formatCurrency, formatDateTime } from "@/lib/pricing";
import type { AdminOrderRecord, OrderStatus } from "@/lib/types";

const statuses: OrderStatus[] = [
  "new",
  "confirmed",
  "processing",
  "ready",
  "delivered",
  "cancelled",
];

export default function AdminOrderDetailPage() {
  const params = useParams<{ id: string }>();
  const orderId = params.id;
  const [order, setOrder] = useState<AdminOrderRecord | null>(null);
  const [status, setStatus] = useState<OrderStatus>("new");
  const [statusNote, setStatusNote] = useState("");
  const [paymentNote, setPaymentNote] = useState("");
  const [adminNote, setAdminNote] = useState("");
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const load = useCallback(async () => {
    const response = await fetch(`/api/admin/orders/${encodeURIComponent(orderId)}`);
    const data = (await response.json()) as { order?: AdminOrderRecord; error?: string };
    if (!response.ok || !data.order) throw new Error(data.error || "Order not found");
    setOrder(data.order);
    setStatus(data.order.orderStatus);
  }, [orderId]);

  useEffect(() => {
    load().catch((cause: unknown) =>
      setError(cause instanceof Error ? cause.message : "Could not load order"),
    );
  }, [load]);

  const postAction = async (
    path: string,
    body: Record<string, string>,
    label: string,
  ) => {
    setBusy(label);
    setError("");
    setSuccess("");
    try {
      const response = await fetch(`/api/admin/orders/${encodeURIComponent(orderId)}/${path}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = (await response.json()) as {
        order?: AdminOrderRecord;
        error?: string;
      };
      if (!response.ok || !data.order) throw new Error(data.error || "Action failed");
      setOrder(data.order);
      setStatus(data.order.orderStatus);
      setStatusNote("");
      setPaymentNote("");
      setAdminNote("");
      setSuccess(`${label} completed successfully.`);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Action failed");
    } finally {
      setBusy("");
    }
  };

  if (error && !order) {
    return (
      <div className="rounded-[28px] bg-red-50 p-8 text-center">
        <p className="text-sm font-bold text-red-600">{error}</p>
        <Link href="/admin/orders" className="mt-4 inline-flex text-xs font-bold text-forest-700 underline">
          Back to orders
        </Link>
      </div>
    );
  }
  if (!order) return <p className="text-sm font-semibold text-forest-500">Loading order…</p>;

  const cashPayment = order.paymentMethod === "cod" || order.paymentMethod === "cash";
  const paymentStatus = order.payment?.status ?? "pending";

  return (
    <div>
      <Link
        href="/admin/orders"
        className="inline-flex items-center gap-2 text-xs font-bold text-forest-600 hover:underline"
      >
        <ArrowLeft size={14} /> Back to orders
      </Link>

      <div className="mt-5 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-[10px] font-black uppercase tracking-[0.24em] text-lime-600">
            Order details
          </p>
          <h1 className="mt-2 font-display text-3xl font-black tracking-[-0.04em] text-forest-800">
            {order.id}
          </h1>
          <p className="mt-1 text-sm text-forest-500">
            Placed {formatDateTime(order.createdAt)}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <PaymentStatusBadge status={paymentStatus} />
          <OrderStatusBadge status={order.orderStatus} />
        </div>
      </div>

      {error && (
        <p className="mt-6 rounded-xl bg-red-50 px-4 py-3 text-xs font-bold text-red-600">{error}</p>
      )}
      {success && (
        <p className="mt-6 rounded-xl bg-lime-100 px-4 py-3 text-xs font-bold text-forest-700">
          {success}
        </p>
      )}

      <div className="mt-8 grid gap-6 xl:grid-cols-[1.3fr_0.7fr]">
        <div className="space-y-6">
          <section className="glass rounded-[28px] p-6 shadow-card">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-forest text-lime-300">
                <ReceiptText size={16} />
              </span>
              <h2 className="font-display text-lg font-black text-forest-800">Purchased products</h2>
            </div>
            <div className="mt-5 space-y-3">
              {order.items.map((item) => (
                <div key={item.id} className="flex items-center gap-4 rounded-2xl border border-forest-100 bg-white/70 p-3">
                  <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-forest-50">
                    {item.image ? (
                      <Image src={item.image} alt={item.name} fill sizes="64px" className="object-contain p-1" />
                    ) : (
                      <span className="flex h-full items-center justify-center text-lg font-black text-forest-300">
                        {item.name.charAt(0)}
                      </span>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-black text-forest-800">{item.name}</p>
                    <p className="text-[11px] text-forest-400">
                      {item.unit} · {item.quantity} × {formatCurrency(item.unitPrice)}
                    </p>
                  </div>
                  <p className="text-sm font-black text-forest-800">{formatCurrency(item.lineTotal)}</p>
                </div>
              ))}
            </div>
            <div className="mt-5 space-y-2 border-t border-dashed border-forest-200 pt-4 text-sm text-forest-500">
              <div className="flex justify-between"><span>Subtotal</span><span className="font-bold text-forest-800">{formatCurrency(order.subtotal)}</span></div>
              {order.savings > 0 && (
                <div className="flex justify-between text-lime-600"><span>Savings</span><span className="font-bold">− {formatCurrency(order.savings)}</span></div>
              )}
              <div className="flex justify-between"><span>Delivery charge</span><span className="font-bold text-forest-800">{formatCurrency(order.deliveryCharge)}</span></div>
              <div className="flex justify-between text-base font-black text-forest-800"><span>Grand total</span><span>{formatCurrency(order.total)}</span></div>
            </div>
          </section>

          <section className="glass rounded-[28px] p-6 shadow-card">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-forest text-lime-300">
                <Banknote size={16} />
              </span>
              <h2 className="font-display text-lg font-black text-forest-800">View payment details</h2>
            </div>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <Field label="Payment method" value={order.paymentMethod === "cod" ? "Cash on delivery" : order.paymentMethod === "cash" ? "Cash at store" : order.paymentMethod.toUpperCase()} />
              <Field label="Payment status" value={paymentLabel(paymentStatus)} />
              <Field label="Amount" value={formatCurrency(order.payment?.amount ?? order.total)} />
              <Field label="Gateway reference" value={order.payment?.gatewayReference || "Not provided"} />
              <Field label="Received at" value={order.payment?.receivedAt ? formatDateTime(order.payment.receivedAt) : "—"} />
              <Field label="Received by" value={order.payment?.receivedBy || "—"} />
              <Field label="Approved at" value={order.payment?.approvedAt ? formatDateTime(order.payment.approvedAt) : "—"} />
              <Field label="Approved by" value={order.payment?.approvedBy || "—"} />
              <Field label="Rejected at" value={order.payment?.rejectedAt ? formatDateTime(order.payment.rejectedAt) : "—"} />
              <Field label="Rejected by" value={order.payment?.rejectedBy || "—"} />
            </div>
            {order.payment?.verificationNote && (
              <p className="mt-4 rounded-xl bg-forest-50 p-3 text-xs text-forest-600">
                <strong>Verification note:</strong> {order.payment.verificationNote}
              </p>
            )}
            {!cashPayment && (
              <p className="mt-4 rounded-xl bg-amber-50 p-3 text-xs font-semibold text-amber-700">
                Online payment: placing this order is not proof of payment. Manual receipt and approval are disabled until a trusted gateway verifies it.
              </p>
            )}
          </section>

          <section className="glass rounded-[28px] p-6 shadow-card">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-forest text-lime-300">
                <ShieldCheck size={16} />
              </span>
              <h2 className="font-display text-lg font-black text-forest-800">Payment approval history</h2>
            </div>
            <History
              events={order.paymentHistory.map((event) => ({
                id: event.id,
                from: event.fromStatus ? paymentLabel(event.fromStatus) : "—",
                to: paymentLabel(event.toStatus),
                action: event.action.replaceAll("_", " "),
                identity: event.adminIdentity || "System",
                note: event.note,
                createdAt: event.createdAt,
              }))}
            />
          </section>

          <section className="glass rounded-[28px] p-6 shadow-card">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-forest text-lime-300">
                <Clock3 size={16} />
              </span>
              <h2 className="font-display text-lg font-black text-forest-800">Order status history</h2>
            </div>
            <History
              events={order.orderHistory.map((event) => ({
                id: event.id,
                from: event.fromStatus ? orderLabel(event.fromStatus) : "—",
                to: orderLabel(event.toStatus),
                action: "status changed",
                identity: event.adminIdentity || "Customer",
                note: event.note,
                createdAt: event.createdAt,
              }))}
            />
          </section>
        </div>

        <div className="space-y-6">
          <section className="glass rounded-[28px] p-6 shadow-card">
            <h2 className="font-display text-lg font-black text-forest-800">Customer information</h2>
            <div className="mt-4 space-y-3 text-xs text-forest-600">
              <Field label="Full name" value={order.customerName} />
              <Field label="Phone" value={order.phone} />
              <Field label="Email" value={order.email || "Not provided"} />
              <p className="flex gap-2 rounded-xl bg-forest-50 p-3">
                <MapPin size={14} className="mt-0.5 shrink-0 text-forest-400" />
                {order.address}
              </p>
              <p className="flex gap-2">
                <Phone size={14} className="shrink-0 text-forest-400" />
                {order.phone}
              </p>
            </div>
            {order.notes && (
              <p className="mt-4 rounded-xl bg-cream-100 p-3 text-xs text-forest-600">
                <strong>Customer notes:</strong> {order.notes}
              </p>
            )}
          </section>

          <section className="glass rounded-[28px] p-6 shadow-card">
            <h2 className="font-display text-lg font-black text-forest-800">Payment actions</h2>
            <p className="mt-1 text-[11px] text-forest-400">
              Current status: {paymentLabel(paymentStatus)}
            </p>
            <textarea
              value={paymentNote}
              onChange={(event) => setPaymentNote(event.target.value)}
              placeholder="Receipt note or rejection reason"
              rows={2}
              maxLength={500}
              className="mt-4 w-full resize-none rounded-xl border border-forest-100 bg-white px-3 py-2.5 text-xs outline-none focus:border-forest-400"
            />
            <div className="mt-3 grid gap-2">
              <ActionButton
                label="Mark as Paid / Payment Received"
                icon={Banknote}
                disabled={!cashPayment || paymentStatus !== "pending" || Boolean(busy)}
                busy={busy === "mark_received"}
                onClick={() => postAction("payment", { action: "mark_received", note: paymentNote }, "mark_received")}
              />
              <ActionButton
                label="Approve Payment"
                icon={BadgeCheck}
                disabled={!cashPayment || paymentStatus !== "received" || Boolean(busy)}
                busy={busy === "approve"}
                onClick={() => postAction("payment", { action: "approve", note: paymentNote }, "approve")}
              />
              <ActionButton
                label="Reject Payment"
                icon={XCircle}
                disabled={!["pending", "received"].includes(paymentStatus) || Boolean(busy)}
                busy={busy === "reject"}
                onClick={() => postAction("payment", { action: "reject", note: paymentNote }, "reject")}
              />
            </div>
            {!cashPayment && (
              <p className="mt-3 text-[10px] text-amber-700">
                Manual receipt and approval are available only for cash orders.
              </p>
            )}
          </section>

          <section className="glass rounded-[28px] p-6 shadow-card">
            <h2 className="font-display text-lg font-black text-forest-800">Change order status</h2>
            <select
              value={status}
              onChange={(event) => setStatus(event.target.value as OrderStatus)}
              className="mt-4 w-full rounded-xl border border-forest-100 bg-white px-3 py-2.5 text-xs font-semibold text-forest-700 outline-none focus:border-forest-400"
            >
              {statuses.map((item) => (
                <option key={item} value={item}>{orderLabel(item)}</option>
              ))}
            </select>
            <textarea
              value={statusNote}
              onChange={(event) => setStatusNote(event.target.value)}
              placeholder="Optional status note"
              rows={2}
              maxLength={500}
              className="mt-3 w-full resize-none rounded-xl border border-forest-100 bg-white px-3 py-2.5 text-xs outline-none focus:border-forest-400"
            />
            <button
              type="button"
              onClick={() => postAction("status", { status, note: statusNote }, "Update order status")}
              disabled={status === order.orderStatus || Boolean(busy)}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-forest py-2.5 text-xs font-bold text-white hover:bg-forest-700 disabled:opacity-50"
            >
              <CheckCircle2 size={14} /> Update status
            </button>
          </section>

          <section className="glass rounded-[28px] p-6 shadow-card">
            <div className="flex items-center gap-2">
              <StickyNote size={16} className="text-forest-500" />
              <h2 className="font-display text-base font-black text-forest-800">Admin notes</h2>
            </div>
            <textarea
              value={adminNote}
              onChange={(event) => setAdminNote(event.target.value)}
              placeholder="Internal note for the team"
              rows={3}
              maxLength={1000}
              className="mt-3 w-full resize-none rounded-xl border border-forest-100 bg-white px-3 py-2.5 text-xs outline-none focus:border-forest-400"
            />
            <button
              type="button"
              onClick={() => postAction("notes", { note: adminNote }, "Add admin note")}
              disabled={!adminNote.trim() || Boolean(busy)}
              className="mt-3 w-full rounded-xl bg-lime-400 py-2.5 text-xs font-black text-forest-900 hover:bg-lime-300 disabled:opacity-50"
            >
              Add note
            </button>
            <div className="mt-4 space-y-2">
              {order.adminNotes.length === 0 ? (
                <p className="text-[11px] text-forest-400">No admin notes yet.</p>
              ) : (
                order.adminNotes.map((note) => (
                  <div key={note.id} className="rounded-xl bg-forest-50 p-3">
                    <p className="text-xs text-forest-700">{note.note}</p>
                    <p className="mt-1 text-[10px] text-forest-400">
                      {note.adminIdentity} · {formatDateTime(note.createdAt)}
                    </p>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-forest-100 bg-white/70 px-3 py-2.5">
      <p className="text-[9px] font-bold uppercase tracking-wider text-forest-400">{label}</p>
      <p className="mt-1 break-words text-xs font-bold text-forest-800">{value}</p>
    </div>
  );
}

function History({
  events,
}: {
  events: Array<{
    id: number;
    from: string;
    to: string;
    action: string;
    identity: string;
    note: string | null;
    createdAt: string;
  }>;
}) {
  if (events.length === 0) {
    return <p className="mt-4 text-[11px] text-forest-400">No history recorded yet.</p>;
  }
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-4 space-y-2">
      {events.map((event) => (
        <div key={event.id} className="rounded-xl border border-forest-100 bg-white/70 p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-bold text-forest-800">
              {event.from} <span className="text-forest-300">→</span> {event.to}
            </p>
            <p className="text-[10px] text-forest-400">{formatDateTime(event.createdAt)}</p>
          </div>
          <p className="mt-1 text-[10px] font-semibold uppercase tracking-wide text-forest-400">
            {event.action} · {event.identity}
          </p>
          {event.note && <p className="mt-1 text-[11px] text-forest-600">{event.note}</p>}
        </div>
      ))}
    </motion.div>
  );
}

function ActionButton({
  label,
  icon: Icon,
  disabled,
  busy,
  onClick,
}: {
  label: string;
  icon: typeof Banknote;
  disabled: boolean;
  busy: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="flex items-center justify-center gap-2 rounded-xl border border-forest-200 bg-white/70 py-2.5 text-[11px] font-bold text-forest-700 transition hover:border-forest-400 hover:bg-forest-50 disabled:cursor-not-allowed disabled:opacity-40"
    >
      <Icon size={14} />
      {busy ? "Working…" : label}
    </button>
  );
}
