"use client";

import { useEffect, useState, type FormEvent } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  Check,
  Package,
  Pencil,
  Plus,
  Search,
  X,
} from "lucide-react";
import { categories, type CategoryId } from "@/lib/categories";
import { productShapes } from "@/lib/products";
import { formatCurrency } from "@/lib/pricing";
import type { ProductRow } from "@/lib/types";

const emptyProduct: ProductRow = {
  id: "",
  name: "",
  category: "fruits",
  price: 0,
  discount: 0,
  image: null,
  active: 1,
  unit: "1 pc",
  description: "",
  shape: "box",
  color: "#4F7942",
  accent: "#D8F5A8",
  badge: null,
};

export default function AdminProductsPage() {
  const [products, setProducts] = useState<ProductRow[]>([]);
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<ProductRow>(emptyProduct);

  const load = () => {
    setLoading(true);
    fetch("/api/admin/products")
      .then(async (response) => {
        const data = (await response.json()) as {
          products?: ProductRow[];
          error?: string;
        };
        if (!response.ok || !data.products) {
          throw new Error(data.error || "Could not load products");
        }
        setProducts(data.products);
        setError("");
      })
      .catch((cause: unknown) =>
        setError(cause instanceof Error ? cause.message : "Could not load products"),
      )
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const filtered = products.filter((product) =>
    `${product.name} ${product.category}`.toLowerCase().includes(query.toLowerCase()),
  );

  const openNew = () => {
    setEditingId(null);
    setForm(emptyProduct);
    setMessage("");
    setError("");
    setFormOpen(true);
  };

  const openEdit = (product: ProductRow) => {
    setEditingId(product.id);
    setForm(product);
    setMessage("");
    setError("");
    setFormOpen(true);
  };

  const save = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");
    try {
      const response = await fetch(
        editingId ? `/api/admin/products/${editingId}` : "/api/admin/products",
        {
          method: editingId ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        },
      );
      const data = (await response.json()) as {
        products?: ProductRow[];
        error?: string;
      };
      if (!response.ok || !data.products) {
        throw new Error(data.error || "Could not save product");
      }
      setProducts(data.products);
      setFormOpen(false);
      setEditingId(null);
      setForm(emptyProduct);
      setMessage("Product saved. The store and checkout now use these details.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not save product");
    } finally {
      setSaving(false);
    }
  };

  const update = <K extends keyof ProductRow>(key: K, value: ProductRow[K]) => {
    setForm((previous) => ({ ...previous, [key]: value }));
  };

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[10px] font-black uppercase tracking-[0.24em] text-lime-600">
            Store catalog
          </p>
          <h1 className="mt-2 font-display text-3xl font-black tracking-[-0.04em] text-forest-800 sm:text-4xl">
            Products
          </h1>
          <p className="mt-1 text-sm text-forest-500">
            Edit the live catalog used by the 3D store and checkout.
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="flex items-center gap-2 rounded-xl bg-forest px-4 py-2.5 text-xs font-bold text-white hover:bg-forest-700"
        >
          <Plus size={14} /> Add product
        </button>
      </div>

      <label className="relative mt-8 block max-w-md">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-forest-400" />
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search products or categories"
          className="w-full rounded-xl border border-forest-100 bg-white py-2.5 pl-9 pr-3 text-xs outline-none focus:border-forest-400"
        />
      </label>

      {error && <p className="mt-5 rounded-2xl bg-red-50 p-4 text-sm font-semibold text-red-600">{error}</p>}
      {message && <p className="mt-5 rounded-2xl bg-lime-100 p-4 text-sm font-semibold text-forest-700">{message}</p>}

      {formOpen && (
        <motion.form
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          onSubmit={save}
          className="glass mt-6 rounded-[28px] p-6 shadow-card"
        >
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-display text-lg font-black text-forest-800">
              {editingId ? "Edit product" : "Add product"}
            </h2>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="flex h-8 w-8 items-center justify-center rounded-lg bg-forest-50 text-forest-600 hover:bg-forest-100"
              aria-label="Close product form"
            >
              <X size={15} />
            </button>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <label className="block">
              <span className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider text-forest-500">Name</span>
              <input
                required
                value={form.name}
                onChange={(event) => update("name", event.target.value)}
                maxLength={100}
                className="w-full rounded-xl border border-forest-100 bg-white px-3 py-2.5 text-xs outline-none focus:border-forest-400"
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider text-forest-500">Category</span>
              <select
                value={form.category}
                onChange={(event) => update("category", event.target.value as CategoryId)}
                className="w-full rounded-xl border border-forest-100 bg-white px-3 py-2.5 text-xs outline-none focus:border-forest-400"
              >
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>{category.name}</option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider text-forest-500">Unit</span>
              <input
                value={form.unit || ""}
                onChange={(event) => update("unit", event.target.value)}
                maxLength={40}
                className="w-full rounded-xl border border-forest-100 bg-white px-3 py-2.5 text-xs outline-none focus:border-forest-400"
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider text-forest-500">Price</span>
              <input
                required
                type="number"
                min={0}
                max={1000000}
                value={form.price}
                onChange={(event) => update("price", Number(event.target.value))}
                className="w-full rounded-xl border border-forest-100 bg-white px-3 py-2.5 text-xs outline-none focus:border-forest-400"
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider text-forest-500">Discount %</span>
              <input
                type="number"
                min={0}
                max={90}
                value={form.discount}
                onChange={(event) => update("discount", Number(event.target.value))}
                className="w-full rounded-xl border border-forest-100 bg-white px-3 py-2.5 text-xs outline-none focus:border-forest-400"
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider text-forest-500">Badge</span>
              <input
                value={form.badge || ""}
                onChange={(event) => update("badge", event.target.value || null)}
                maxLength={30}
                placeholder="Fresh, Offer…"
                className="w-full rounded-xl border border-forest-100 bg-white px-3 py-2.5 text-xs outline-none focus:border-forest-400"
              />
            </label>
            <label className="block sm:col-span-2">
              <span className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider text-forest-500">Image path</span>
              <input
                value={form.image || ""}
                onChange={(event) => update("image", event.target.value || null)}
                maxLength={200}
                placeholder="/products/apple.webp"
                className="w-full rounded-xl border border-forest-100 bg-white px-3 py-2.5 text-xs outline-none focus:border-forest-400"
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider text-forest-500">3D shape</span>
              <select
                value={form.shape}
                onChange={(event) => update("shape", event.target.value)}
                className="w-full rounded-xl border border-forest-100 bg-white px-3 py-2.5 text-xs outline-none focus:border-forest-400"
              >
                {productShapes.map((shape) => (
                  <option key={shape} value={shape}>{shape}</option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider text-forest-500">Colour</span>
              <input
                type="color"
                value={form.color || "#4F7942"}
                onChange={(event) => update("color", event.target.value)}
                className="h-[42px] w-full rounded-xl border border-forest-100 bg-white p-1 outline-none focus:border-forest-400"
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider text-forest-500">Accent</span>
              <input
                type="color"
                value={form.accent || "#D8F5A8"}
                onChange={(event) => update("accent", event.target.value)}
                className="h-[42px] w-full rounded-xl border border-forest-100 bg-white p-1 outline-none focus:border-forest-400"
              />
            </label>
            <label className="block sm:col-span-2 lg:col-span-3">
              <span className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider text-forest-500">Description</span>
              <textarea
                value={form.description || ""}
                onChange={(event) => update("description", event.target.value)}
                rows={2}
                maxLength={500}
                className="w-full resize-none rounded-xl border border-forest-100 bg-white px-3 py-2.5 text-xs outline-none focus:border-forest-400"
              />
            </label>
            <label className="flex items-center gap-2 self-end pb-2.5 text-xs font-bold text-forest-700">
              <input
                type="checkbox"
                checked={Boolean(form.active)}
                onChange={(event) => update("active", event.target.checked ? 1 : 0)}
                className="h-4 w-4 accent-[#1F6B3A]"
              />
              Active in store
            </label>
          </div>

          <button
            type="submit"
            disabled={saving || !form.name.trim()}
            className="mt-5 flex items-center gap-2 rounded-xl bg-lime-400 px-5 py-2.5 text-xs font-black text-forest-900 hover:bg-lime-300 disabled:opacity-50"
          >
            <Check size={14} /> {saving ? "Saving…" : "Save product"}
          </button>
        </motion.form>
      )}

      {loading ? (
        <p className="mt-8 text-sm text-forest-400">Loading products…</p>
      ) : filtered.length === 0 ? (
        <div className="glass mt-6 flex flex-col items-center rounded-[28px] px-6 py-14 text-center">
          <Package size={32} className="text-forest-300" />
          <p className="mt-3 text-sm font-bold text-forest-700">No products found</p>
        </div>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {filtered.map((product, index) => (
            <motion.div
              key={product.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: Math.min(index * 0.02, 0.3) }}
              className="glass rounded-[24px] p-4 shadow-card"
            >
              <div className="relative h-32 overflow-hidden rounded-2xl bg-forest-50">
                {product.image ? (
                  <Image
                    src={product.image}
                    alt={product.name}
                    fill
                    sizes="240px"
                    className="object-contain p-3"
                  />
                ) : (
                  <span className="flex h-full items-center justify-center text-3xl font-black text-forest-300">
                    {product.name.charAt(0)}
                  </span>
                )}
              </div>
              <p className="mt-3 truncate text-sm font-black text-forest-800">{product.name}</p>
              <p className="text-[10px] capitalize text-forest-400">{product.category.replaceAll("-", " ")}</p>
              <div className="mt-3 flex items-center justify-between">
                <p className="text-sm font-black text-forest-800">{formatCurrency(product.price)}</p>
                {product.discount > 0 && (
                  <span className="rounded-full bg-lime-100 px-2 py-1 text-[10px] font-bold text-forest-700">
                    {product.discount}% off
                  </span>
                )}
              </div>
              <div className="mt-3 flex items-center justify-between gap-2">
                <span className={`rounded-full px-2 py-1 text-[10px] font-bold ${product.active ? "bg-lime-100 text-forest-700" : "bg-red-50 text-red-600"}`}>
                  {product.active ? "Active" : "Inactive"}
                </span>
                <button
                  type="button"
                  onClick={() => openEdit(product)}
                  className="flex items-center gap-1 rounded-lg bg-forest-50 px-2.5 py-1.5 text-[10px] font-bold text-forest-700 hover:bg-forest-100"
                >
                  <Pencil size={12} /> Edit
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
