"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Search, Users } from "lucide-react";
import { formatCurrency, formatDateTime } from "@/lib/pricing";
import type { CustomerRow } from "@/lib/types";

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState<CustomerRow[]>([]);
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/customers")
      .then(async (response) => {
        const data = (await response.json()) as { customers?: CustomerRow[]; error?: string };
        if (!response.ok || !data.customers) throw new Error(data.error || "Could not load customers");
        setCustomers(data.customers);
      })
      .catch((cause: unknown) =>
        setError(cause instanceof Error ? cause.message : "Could not load customers"),
      )
      .finally(() => setLoading(false));
  }, []);

  const filtered = customers.filter((customer) =>
    `${customer.name} ${customer.phone} ${customer.email ?? ""}`
      .toLowerCase()
      .includes(query.toLowerCase()),
  );

  return (
    <div>
      <p className="text-[10px] font-black uppercase tracking-[0.24em] text-lime-600">
        Customer records
      </p>
      <h1 className="mt-2 font-display text-3xl font-black tracking-[-0.04em] text-forest-800 sm:text-4xl">
        Customers
      </h1>
      <p className="mt-1 text-sm text-forest-500">
        Everyone who has placed an order with Freshmart.
      </p>

      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="glass mt-8 rounded-[24px] p-4 shadow-card">
        <label className="relative block max-w-md">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-forest-400" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search customers"
            className="w-full rounded-xl border border-forest-100 bg-white py-2.5 pl-9 pr-3 text-xs outline-none focus:border-forest-400"
          />
        </label>
      </motion.div>

      {error && <p className="mt-5 rounded-2xl bg-red-50 p-4 text-sm font-semibold text-red-600">{error}</p>}

      <section className="glass mt-5 overflow-hidden rounded-[28px] shadow-card">
        {loading ? (
          <p className="px-6 py-14 text-center text-sm text-forest-400">Loading customers…</p>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center px-6 py-14 text-center">
            <Users size={32} className="text-forest-300" />
            <p className="mt-3 text-sm font-bold text-forest-700">No customers found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-xs">
              <thead className="bg-forest-50 text-[10px] uppercase tracking-wider text-forest-400">
                <tr>
                  <th className="px-6 py-3">Name</th>
                  <th className="px-4 py-3">Phone</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Address</th>
                  <th className="px-4 py-3">Orders</th>
                  <th className="px-4 py-3 text-right">Approved spend</th>
                  <th className="px-4 py-3">Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-forest-100">
                {filtered.map((customer) => (
                  <tr key={customer.id} className="hover:bg-cream-100/60">
                    <td className="px-6 py-4 font-black text-forest-800">{customer.name}</td>
                    <td className="px-4 py-4 font-semibold text-forest-700">{customer.phone}</td>
                    <td className="px-4 py-4 text-forest-500">{customer.email || "—"}</td>
                    <td className="px-4 py-4">
                      <p className="max-w-[260px] truncate text-forest-500">{customer.address}</p>
                    </td>
                    <td className="px-4 py-4 font-bold text-forest-800">{customer.orderCount}</td>
                    <td className="px-4 py-4 text-right font-black text-forest-800">
                      {formatCurrency(customer.totalSpent)}
                    </td>
                    <td className="px-4 py-4 text-forest-500">{formatDateTime(customer.createdAt)}</td>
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
