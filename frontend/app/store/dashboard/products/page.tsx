"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { storesService } from "@/lib/stores";

interface Product { id: string; name: string; description: string; price: number; image_url: string; status: string; }

export default function ProductsPage() {
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [images, setImages] = useState<string[]>([]);
  const [category, setCategory] = useState("");
  const [targetAudience, setTargetAudience] = useState("all");
  const [uploading, setUploading] = useState(false);

  const load = async () => {
    const res = await api.get("/api/v1/products/me");
    setProducts(res.data);
  };

  useEffect(() => { load(); }, []);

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

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (images.length === 0) return;
    await api.post("/api/v1/products/", { name, description, price: Number(price), image_url: images.join(","), category, target_audience: targetAudience, status: "active" });
    setName(""); setDescription(""); setPrice(""); setCategory(""); setTargetAudience("all"); setImages([]);
    load();
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 py-6">
      <h1 className="text-2xl font-bold text-slate-900">Products</h1>
      <form onSubmit={submit} className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Name" className="w-full border rounded-xl px-3 py-2" required />
        <textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Description" className="w-full border rounded-xl px-3 py-2" required maxLength={300} />
        <input value={price} onChange={(e) => setPrice(e.target.value)} placeholder="Price" type="number" className="w-full border rounded-xl px-3 py-2" required />
        <input value={category} onChange={(e) => setCategory(e.target.value)} placeholder="Category" className="w-full border rounded-xl px-3 py-2" />
        <select value={targetAudience} onChange={(e) => setTargetAudience(e.target.value)} className="w-full border rounded-xl px-3 py-2">
          <option value="all">Everyone</option>
          <option value="men">Men</option>
          <option value="women">Women</option>
          <option value="kids">Kids</option>
        </select>
        <input type="file" accept="image/*" multiple onChange={(e) => handleFiles(e.target.files)} disabled={uploading || images.length >= 5} />
        <div className="flex gap-2 flex-wrap">
          {images.map((u, i) => <img key={i} src={u} className="h-16 w-16 rounded-xl object-cover" />)}
        </div>
        <button type="submit" className="rounded-xl bg-[#d91b71] px-4 py-2 text-white font-semibold">Add product</button>
      </form>
      <div className="grid gap-4 grid-cols-2 md:grid-cols-3">
        {products.map((p) => (
          <div key={p.id} onClick={() => router.push(`/store/dashboard/products/${p.id}`)} className="bg-white rounded-xl border border-slate-200 p-4 cursor-pointer hover:shadow-md transition">
            <img src={p.image_url.split(",")[0]} className="h-32 w-full rounded-xl object-contain bg-slate-100" />
            <h3 className="mt-2 font-semibold">{p.name}</h3>
            <p className="text-sm text-slate-500 line-clamp-3 break-words">{p.description}</p>
            <p className="mt-1 font-medium">{p.price} ETB</p>
          </div>
        ))}
      </div>
    </div>
  );
}
