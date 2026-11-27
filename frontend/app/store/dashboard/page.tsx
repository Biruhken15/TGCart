"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { storesService, StoreWithLegal } from "@/lib/stores";
import { api } from "@/lib/api";

const tabs = [
  { key: "products", label: "Products", href: "/store/dashboard" },
  { key: "payments", label: "Payments", href: "/store/dashboard/payments" },
  { key: "orders", label: "Orders", href: "/store/dashboard/orders" },
  { key: "delivery", label: "Delivery", href: "/store/dashboard/delivery" },
  { key: "overview", label: "Overview", href: "/store/dashboard" },
  { key: "settings", label: "Settings", href: "/store/dashboard/settings" },
];

export default function StoreDashboardPage() {
  const router = useRouter();
  const [store, setStore] = useState<StoreWithLegal | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [images, setImages] = useState<Array<string>>([]);
  const [category, setCategory] = useState("");
  const [targetAudience, setTargetAudience] = useState("all");
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [products, setProducts] = useState<Array<any>>([]);
  const [editing, setEditing] = useState<any>(null);
  const [editName, setEditName] = useState("");
  const [editDesc, setEditDesc] = useState("");
  const [editPrice, setEditPrice] = useState("");
  const [editImages, setEditImages] = useState<string[]>([]);
  const [editUploading, setEditUploading] = useState(false);
  const [editSubmitting, setEditSubmitting] = useState(false);
  const [success, setSuccess] = useState("");

  const loadProducts = async () => {
    const res = await api.get("/api/v1/products/me");
    setProducts(res.data);
  };

  useEffect(() => {
    storesService.getMyStore()
      .then(setStore)
      .catch((err) => { if (err.response?.status === 404) router.push("/store/create"); else setError(err.response?.data?.detail || "Failed to load store"); })
      .finally(() => setLoading(false));
    loadProducts().catch(() => {});
  }, [router]);

  const handleFiles = async (files: FileList | null) => {
    if (!files) return;
    setUploading(true);
    const urls: string[] = [];
    for (const f of Array.from(files).slice(0, 5 - images.length)) {
      const url = await storesService.uploadImage(f, "document");
      urls.push(url);
    }
    setImages((prev) => [...prev, ...urls].slice(0, 5));
    setUploading(false);
  };

  const handleEditFiles = async (files: FileList | null) => {
    if (!files) return;
    setEditUploading(true);
    const urls: string[] = [];
    for (const f of Array.from(files).slice(0, 5 - editImages.length)) {
      const url = await storesService.uploadImage(f, "document");
      urls.push(url);
    }
    setEditImages((prev) => [...prev, ...urls].slice(0, 5));
    setEditUploading(false);
  };

  const submitEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setEditSubmitting(true);
    try {
      await api.put(`/api/v1/products/${editing.id}`, { name: editName, description: editDesc, price: Number(editPrice), image_url: editImages.join(",") || editing.image_url, status: "active" });
      setEditing(null);
      setSuccess("Product updated");
      loadProducts();
      setTimeout(() => setSuccess(""), 3000);
    } finally {
      setEditSubmitting(false);
    }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (images.length === 0) return;
    setSubmitting(true);
    try {
      await api.post("/api/v1/products/", { name, description, price: Number(price), image_url: images.join(","), category, target_audience: targetAudience, status: "active" });
      setName(""); setDescription(""); setPrice(""); setCategory(""); setTargetAudience("all"); setImages([]);
      setShowAdd(false);
      setSuccess("Product added successfully");
      loadProducts();
      setTimeout(() => setSuccess(""), 3000);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="animate-pulse text-slate-500">Loading your store…</div></div>;
  if (error) return <div className="min-h-screen flex items-center justify-center"><div className="text-red-600">{error}</div></div>;
  if (!store) return <div className="min-h-screen flex items-center justify-center"><div className="text-slate-500">No store found. <Link href="/store/create" className="text-[#d91b71]">Create one</Link></div></div>;

  const s = store.store_info;
  const approved = s.approval_status === "approved";

  return (
    <div className="min-h-screen bg-[#f3f4f8] p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-6 flex items-center gap-4 shadow-sm">
          {s.store_logo_url ? <img src={s.store_logo_url} alt={s.store_name} className="w-16 h-16 rounded-xl object-cover" /> : <div className="w-16 h-16 rounded-xl bg-[#fce7f3] flex items-center justify-center text-[#d91b71] font-bold text-xl">{s.store_name.charAt(0)}</div>}
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold text-slate-900">{s.store_name}</h1>
              {approved ? <span className="inline-flex items-center rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-700">Verified</span> : null}
            </div>
            <p className="text-slate-500 text-sm">{s.store_category} · {s.approval_status}</p>
          </div>
        </div>

        <nav className="bg-white rounded-2xl border border-slate-200 p-2 flex flex-wrap items-center gap-2 shadow-sm">
          {tabs.map((tab) => (
            <Link key={tab.key} href={tab.href} className="rounded-xl px-4 py-2 text-sm font-medium text-slate-700 hover:bg-[#fce7f3] hover:text-[#d91b71] transition">
              {tab.label}
            </Link>
          ))}
          <button onClick={() => setShowAdd(true)} className="ml-auto rounded-xl bg-[#d91b71] px-4 py-2 text-sm font-semibold text-white hover:bg-[#c01563] transition">
            + Add Products
          </button>
        </nav>

        {success && <div className="rounded-xl bg-emerald-100 px-4 py-2 text-sm font-medium text-emerald-700">{success}</div>}

        <div className="grid gap-4 md:grid-cols-4">
          {products.map((p) => (
            <div key={p.id} onClick={() => router.push(`/store/dashboard/products/${p.id}`)} className="bg-white rounded-xl border border-slate-200 p-4 cursor-pointer hover:shadow-md transition">
              <img src={p.image_url.split(",")[0]} className="h-32 w-full rounded-xl object-contain bg-slate-100" />
              <h3 className="mt-2 font-semibold">{p.name}</h3>
              <p className="text-sm text-slate-500 line-clamp-3 break-words">{p.description}</p>
              <p className="mt-1 font-medium">{p.price} ETB</p>
              <div className="mt-2 flex gap-2">
                <button onClick={(e) => { e.stopPropagation(); setEditing(p); setEditName(p.name); setEditDesc(p.description); setEditPrice(String(p.price)); setEditImages(p.image_url ? [p.image_url] : []); }} className="rounded-lg border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50">Edit</button>
                <button onClick={() => { if (confirm("Delete product?")) api.delete(`/api/v1/products/${p.id}`).then(() => loadProducts()); }} className="rounded-lg border border-red-200 px-3 py-1 text-xs font-semibold text-red-600 hover:bg-red-50">Delete</button>
              </div>
            </div>
          ))}
        </div>


      </div>

      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={() => setEditing(null)}>
          <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-900">Edit product</h2>
              <button onClick={() => setEditing(null)} className="text-slate-400 hover:text-slate-600 text-xl leading-none">×</button>
            </div>
            <form onSubmit={submitEdit} className="space-y-3">
              <input value={editName} onChange={(e) => setEditName(e.target.value)} placeholder="Name" className="w-full border rounded-xl px-3 py-2" required />
              <textarea value={editDesc} onChange={(e) => setEditDesc(e.target.value)} placeholder="Description" className="w-full border rounded-xl px-3 py-2" required maxLength={300} />
              <input value={editPrice} onChange={(e) => setEditPrice(e.target.value)} placeholder="Price" type="number" className="w-full border rounded-xl px-3 py-2" required />
              <input type="file" accept="image/*" multiple onChange={(e) => handleEditFiles(e.target.files)} disabled={editUploading || editImages.length >= 5} />
              <div className="flex gap-2 flex-wrap">
                {editImages.map((u, i) => <img key={i} src={u} className="h-16 w-16 rounded-xl object-cover" />)}
              </div>
              <button type="submit" disabled={editSubmitting} className="w-full rounded-xl bg-[#d91b71] px-4 py-2 text-white font-semibold disabled:opacity-60">{editSubmitting ? "Saving…" : "Save changes"}</button>
            </form>
          </div>
        </div>
      )}


      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-end bg-black/40 p-4 pr-6" onClick={() => setShowAdd(false)}>
          <div className="w-full max-w-md min-h-[28rem] bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-900">Add product</h2>
              <button onClick={() => setShowAdd(false)} className="text-slate-400 hover:text-slate-600 text-xl leading-none">×</button>
            </div>
            <form onSubmit={submit} className="space-y-3">
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Name" className="w-full border rounded-xl px-3 py-2" required />
              <textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Description" className="w-full border rounded-xl px-3 py-2" required maxLength={300} />
              <input value={price} onChange={(e) => setPrice(e.target.value)} placeholder="Price" type="number" className="w-full border rounded-xl px-3 py-2" required />
              <select value={category} onChange={(e) => setCategory(e.target.value)} className="w-full border rounded-xl px-3 py-2">
                <option value="">Select category</option>
                {["Electronics", "Fashion", "Home & Garden", "Sports", "Beauty", "Grocery", "Books", "Toys", "Automotive", "Health", "Jewelry", "Pet Supplies", "Office", "Other"].map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
              <select value={targetAudience} onChange={(e) => setTargetAudience(e.target.value)} className="w-full border rounded-xl px-3 py-2">
                <option value="all">Everyone</option>
                <option value="men">Men</option>
                <option value="women">Women</option>
                <option value="kids">Kids</option>
              </select>
              <input type="file" accept="image/*" multiple onChange={(e) => handleFiles(e.target.files)} disabled={uploading || images.length >= 5} />
              <div className="grid grid-cols-5 gap-2">
                {images.map((u, i) => (
                  <div key={i} className="relative">
                    <img src={u} className="h-16 w-16 rounded-xl object-cover" />
                    <button type="button" onClick={() => setImages((prev) => prev.filter((_, idx) => idx !== i))} className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-red-500 text-white text-xs leading-none flex items-center justify-center">×</button>
                  </div>
                ))}
              </div>
              <button type="submit" disabled={submitting} className="w-full rounded-xl bg-[#d91b71] px-4 py-2 text-white font-semibold disabled:opacity-60">{submitting ? "Adding…" : "Add product"}</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
