"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Eye, EyeOff, Leaf, Loader2, LockKeyhole } from "lucide-react";

export function AdminLoginForm() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [visible, setVisible] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(data.error || "Login failed");
      router.replace("/admin");
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Login failed");
      setLoading(false);
    }
  };

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-cream-100 px-4 py-12">
      <div className="pointer-events-none absolute -left-32 top-10 h-96 w-96 rounded-full bg-lime-200/50 blur-3xl" />
      <div className="pointer-events-none absolute -right-32 bottom-10 h-96 w-96 rounded-full bg-forest-200/60 blur-3xl" />
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass relative w-full max-w-md rounded-[32px] p-8 shadow-soft sm:p-10"
      >
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-forest text-lime-300">
            <Leaf size={22} />
          </span>
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.24em] text-lime-600">
              Freshmart
            </p>
            <h1 className="font-display text-xl font-black text-forest-800">
              Admin sign in
            </h1>
          </div>
        </div>

        <form onSubmit={submit} className="mt-8">
          <label className="block">
            <span className="mb-2 block text-[11px] font-bold uppercase tracking-wider text-forest-500">
              Admin password
            </span>
            <div className="relative">
              <LockKeyhole
                size={16}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-forest-400"
              />
              <input
                type={visible ? "text" : "password"}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete="current-password"
                placeholder="Enter admin password"
                className="w-full rounded-xl border border-forest-100 bg-white py-3.5 pl-11 pr-11 text-sm text-forest-800 outline-none focus:border-forest-400 focus:ring-2 focus:ring-lime-300/50"
              />
              <button
                type="button"
                onClick={() => setVisible((value) => !value)}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-forest-400 hover:bg-forest-50"
                aria-label={visible ? "Hide password" : "Show password"}
              >
                {visible ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </label>

          {error && (
            <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-xs font-semibold text-red-600">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={!password || loading}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-forest py-3.5 text-sm font-black text-white shadow-lg transition hover:bg-forest-700 disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 size={16} className="animate-spin" /> Signing in…
              </>
            ) : (
              "Sign in to dashboard"
            )}
          </button>
        </form>

        <p className="mt-6 text-center text-[10px] leading-relaxed text-forest-400">
          This area is restricted. Payment approvals require an authenticated admin session.
        </p>
      </motion.div>
    </main>
  );
}
