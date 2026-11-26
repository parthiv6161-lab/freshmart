"use client";

import { useEffect, useState, type FormEvent } from "react";
import { motion } from "framer-motion";
import { Loader2, Save, Settings as SettingsIcon, ShieldCheck } from "lucide-react";
import { formatCurrency } from "@/lib/pricing";
import type { PricingSettings } from "@/lib/types";

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<PricingSettings | null>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/admin/settings")
      .then(async (response) => {
        const data = (await response.json()) as {
          settings?: PricingSettings;
          error?: string;
        };
        if (!response.ok || !data.settings) throw new Error(data.error || "Could not load settings");
        setSettings(data.settings);
      })
      .catch((cause: unknown) =>
        setError(cause instanceof Error ? cause.message : "Could not load settings"),
      );
  }, []);

  const save = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!settings) return;
    setSaving(true);
    setMessage("");
    setError("");
    try {
      const response = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      const data = (await response.json()) as {
        settings?: PricingSettings;
        error?: string;
      };
      if (!response.ok || !data.settings) throw new Error(data.error || "Could not save settings");
      setSettings(data.settings);
      setMessage("Settings saved. Checkout totals now use these values.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not save settings");
    } finally {
      setSaving(false);
    }
  };

  if (!settings) {
    return <p className="text-sm font-semibold text-forest-500">Loading settings…</p>;
  }

  return (
    <div>
      <p className="text-[10px] font-black uppercase tracking-[0.24em] text-lime-600">
        Store configuration
      </p>
      <h1 className="mt-2 font-display text-3xl font-black tracking-[-0.04em] text-forest-800 sm:text-4xl">
        Settings
      </h1>
      <p className="mt-1 text-sm text-forest-500">
        Pricing and security configuration.
      </p>

      {error && <p className="mt-5 rounded-xl bg-red-50 p-3 text-xs font-bold text-red-600">{error}</p>}
      {message && <p className="mt-5 rounded-xl bg-lime-100 p-3 text-xs font-bold text-forest-700">{message}</p>}

      <div className="mt-8 grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <motion.form
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          onSubmit={save}
          className="glass rounded-[28px] p-6 shadow-card"
        >
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-forest text-lime-300">
              <SettingsIcon size={16} />
            </span>
            <h2 className="font-display text-lg font-black text-forest-800">Checkout settings</h2>
          </div>
          <div className="mt-5 space-y-4">
            <label className="block">
              <span className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider text-forest-500">Store name</span>
              <input
                value={settings.storeName}
                onChange={(event) => setSettings({ ...settings, storeName: event.target.value })}
                maxLength={60}
                className="w-full rounded-xl border border-forest-100 bg-white px-3 py-2.5 text-xs outline-none focus:border-forest-400"
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider text-forest-500">Delivery charge</span>
              <input
                type="number"
                min={0}
                max={10000}
                value={settings.deliveryCharge}
                onChange={(event) => setSettings({ ...settings, deliveryCharge: Number(event.target.value) })}
                className="w-full rounded-xl border border-forest-100 bg-white px-3 py-2.5 text-xs outline-none focus:border-forest-400"
              />
              <span className="mt-1 block text-[10px] text-forest-400">
                Currently {formatCurrency(settings.deliveryCharge)} below the free delivery threshold.
              </span>
            </label>
            <label className="block">
              <span className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider text-forest-500">Free delivery from</span>
              <input
                type="number"
                min={0}
                max={1000000}
                value={settings.freeDeliveryThreshold}
                onChange={(event) => setSettings({ ...settings, freeDeliveryThreshold: Number(event.target.value) })}
                className="w-full rounded-xl border border-forest-100 bg-white px-3 py-2.5 text-xs outline-none focus:border-forest-400"
              />
            </label>
          </div>
          <button
            type="submit"
            disabled={saving}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-forest py-2.5 text-xs font-black text-white hover:bg-forest-700 disabled:opacity-50"
          >
            {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
            {saving ? "Saving…" : "Save settings"}
          </button>
        </motion.form>

        <section className="glass rounded-[28px] p-6 shadow-card">
          <div className="flex items-center gap-2">
            <ShieldCheck size={17} className="text-forest-500" />
            <h2 className="font-display text-lg font-black text-forest-800">Security</h2>
          </div>
          <div className="mt-5 space-y-3 text-xs text-forest-600">
            <div className="rounded-2xl border border-forest-100 bg-white/70 p-4">
              <p className="text-[10px] font-bold uppercase tracking-wider text-forest-400">Admin password</p>
              <p className="mt-1 font-bold text-forest-800">Stored in environment variables</p>
              <p className="mt-1 text-[10px] text-forest-400">Never sent to the browser.</p>
            </div>
            <div className="rounded-2xl border border-forest-100 bg-white/70 p-4">
              <p className="text-[10px] font-bold uppercase tracking-wider text-forest-400">Sessions</p>
              <p className="mt-1 font-bold text-forest-800">HTTP-only, server-validated cookies</p>
            </div>
            <div className="rounded-2xl border border-forest-100 bg-white/70 p-4">
              <p className="text-[10px] font-bold uppercase tracking-wider text-forest-400">Online payments</p>
              <p className="mt-1 font-bold text-forest-800">Manual approval disabled</p>
              <p className="mt-1 text-[10px] text-forest-400">
                Gateway verification is required before an admin can approve UPI or card payments.
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
