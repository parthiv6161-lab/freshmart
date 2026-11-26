"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Banknote,
  Check,
  CreditCard,
  Loader2,
  MapPin,
  ShieldCheck,
  Smartphone,
  Truck,
} from "lucide-react";
import { useCart } from "@/lib/cart";
import { saveOrderAccess } from "@/lib/orderAccess";
import { formatPrice } from "@/lib/products";

const payments = [
  { id: "upi", label: "UPI", icon: Smartphone },
  { id: "card", label: "Card", icon: CreditCard },
  { id: "cod", label: "Cash on delivery", icon: Truck },
  { id: "cash", label: "Cash at store", icon: Banknote },
] as const;

export function Checkout() {
  const router = useRouter();
  const { items, subtotal, deliveryFee, total, savings, clearCart } = useCart();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [payment, setPayment] = useState<string>("cod");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const valid =
    name.trim().length > 1 &&
    /^\d{10,15}$/.test(phone.trim()) &&
    address.trim().length >= 10 &&
    items.length > 0;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    if (!valid || submitting) return;
    setSubmitting(true);
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          phone: phone.trim(),
          email: email.trim(),
          address: address.trim(),
          paymentMethod: payment,
          notes: notes.trim(),
          items: items.map((item) => ({
            productId: item.product.id,
            quantity: item.quantity,
          })),
        }),
      });
      const data = (await response.json()) as {
        orderId?: string;
        accessToken?: string;
        error?: string;
      };
      if (!response.ok || !data.orderId || !data.accessToken) {
        throw new Error(data.error || "Could not place your order");
      }
      saveOrderAccess(data.orderId, data.accessToken);
      clearCart();
      router.push(`/orders/${data.orderId}`);
      router.refresh();
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Could not place your order",
      );
      setSubmitting(false);
    }
  };

  return (
    <motion.form
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      onSubmit={handleSubmit}
      className="glass rounded-[32px] p-5 shadow-card sm:p-7"
    >
      <div className="flex items-center gap-2">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-forest text-lime-300">
          <Truck size={18} />
        </span>
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-forest-400">
            Almost there
          </p>
          <h2 className="font-display text-lg font-black text-forest-800">
            Delivery details
          </h2>
        </div>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <label className="block sm:col-span-2">
          <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-forest-500">
            Full name
          </span>
          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Aarav Sharma"
            maxLength={100}
            className="w-full rounded-xl border border-forest-100 bg-white/80 px-4 py-3 text-sm text-forest-800 outline-none transition focus:border-forest-400 focus:ring-2 focus:ring-lime-300/50"
          />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-forest-500">
            Phone number
          </span>
          <input
            value={phone}
            onChange={(event) =>
              setPhone(event.target.value.replace(/[^\d]/g, "").slice(0, 15))
            }
            placeholder="9876543210"
            inputMode="numeric"
            className="w-full rounded-xl border border-forest-100 bg-white/80 px-4 py-3 text-sm text-forest-800 outline-none transition focus:border-forest-400 focus:ring-2 focus:ring-lime-300/50"
          />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-forest-500">
            Email (optional)
          </span>
          <input
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
            type="email"
            maxLength={160}
            className="w-full rounded-xl border border-forest-100 bg-white/80 px-4 py-3 text-sm text-forest-800 outline-none transition focus:border-forest-400 focus:ring-2 focus:ring-lime-300/50"
          />
        </label>
        <label className="block sm:col-span-2">
          <span className="mb-1.5 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-forest-500">
            <MapPin size={12} /> Complete delivery address
          </span>
          <textarea
            value={address}
            onChange={(event) => setAddress(event.target.value)}
            placeholder="Flat, building, street, landmark, city and PIN code"
            rows={3}
            maxLength={500}
            className="w-full resize-none rounded-xl border border-forest-100 bg-white/80 px-4 py-3 text-sm text-forest-800 outline-none transition focus:border-forest-400 focus:ring-2 focus:ring-lime-300/50"
          />
        </label>
      </div>

      <div className="mt-5">
        <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-forest-500">
          Payment method
        </p>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {payments.map((method) => {
            const Icon = method.icon;
            return (
              <button
                key={method.id}
                type="button"
                onClick={() => setPayment(method.id)}
                className={`flex flex-col items-center gap-1.5 rounded-xl border px-2 py-2.5 text-[10px] font-bold transition ${
                  payment === method.id
                    ? "border-forest bg-forest text-white"
                    : "border-forest-100 bg-white/70 text-forest-600 hover:border-forest-300"
                }`}
              >
                <Icon size={16} />
                {method.label}
              </button>
            );
          })}
        </div>
        <p className="mt-2 text-[10px] leading-relaxed text-forest-400">
          {payment === "cod" || payment === "cash"
            ? "Cash orders are approved manually by the store after payment is received."
            : "Online payment status stays pending until verified. Placing this order is not proof of payment."}
        </p>
      </div>

      <label className="mt-5 block">
        <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-forest-500">
          Order notes (optional)
        </span>
        <textarea
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
          placeholder="Delivery instructions, preferred time, etc."
          rows={2}
          maxLength={500}
          className="w-full resize-none rounded-xl border border-forest-100 bg-white/80 px-4 py-3 text-sm text-forest-800 outline-none transition focus:border-forest-400 focus:ring-2 focus:ring-lime-300/50"
        />
      </label>

      <div className="mt-6 rounded-2xl bg-forest-50/70 p-4">
        <div className="flex justify-between text-xs text-forest-500">
          <span>Subtotal</span>
          <span className="font-bold text-forest-800">{formatPrice(subtotal)}</span>
        </div>
        {savings > 0 && (
          <div className="mt-1 flex justify-between text-xs text-lime-600">
            <span>Discount savings</span>
            <span className="font-bold">− {formatPrice(savings)}</span>
          </div>
        )}
        <div className="mt-1 flex justify-between text-xs text-forest-500">
          <span>Delivery</span>
          <span className="font-bold text-forest-800">
            {deliveryFee === 0 ? "Free" : formatPrice(deliveryFee)}
          </span>
        </div>
        <div className="mt-3 flex justify-between border-t border-dashed border-forest-200 pt-3 text-base font-black text-forest-800">
          <span>Total to pay</span>
          <span>{formatPrice(total)}</span>
        </div>
      </div>

      {error && (
        <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-xs font-semibold text-red-600">
          {error}
        </p>
      )}

      <motion.button
        whileHover={{ y: -2 }}
        whileTap={{ scale: 0.98 }}
        type="submit"
        disabled={!valid || submitting}
        className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-lime-400 py-3.5 text-sm font-black text-forest-900 shadow-lg transition hover:bg-lime-300 disabled:cursor-not-allowed disabled:opacity-45"
      >
        {submitting ? (
          <>
            <Loader2 size={17} className="animate-spin" /> Saving order…
          </>
        ) : (
          <>
            <Check size={17} /> Place order
          </>
        )}
      </motion.button>
      <p className="mt-3 flex items-center justify-center gap-1.5 text-[10px] text-forest-400">
        <ShieldCheck size={12} /> Secure checkout · Freshness guaranteed
      </p>
    </motion.form>
  );
}
