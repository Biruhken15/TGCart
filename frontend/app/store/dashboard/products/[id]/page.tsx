"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { api } from "@/lib/api";

interface Product { id: string; name: string; description: string; price: number; image_url: string; status: string; }

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [product, setProduct] = useState<Product | null>(null);
  const [active, setActive] = useState(0);
  useEffect(() => {
    api.get("/api/v1/products/me").then((r) => setProduct((r.data as Product[]).find((p) => p.id === params.id) || null)).catch(() => {});
  }, [params.id]);
  if (!product) return <div className="p-6">Loading…</div>;
  const images = product.image_url.split(",");
  return (
    <div className="max-w-5xl mx-auto p-6 space-y-6">
      <button onClick={() => router.push("/store/dashboard")} className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">← Back to dashboard</button>
      <div className="grid md:grid-cols-2 gap-6">
        <div className="space-y-3">
          <img src={images[active]} className="w-full h-80 object-contain bg-slate-100 rounded-xl" />
          <div className="flex gap-2 flex-wrap">
            {images.map((u, i) => <img key={i} src={u} onClick={() => setActive(i)} className={`w-20 h-20 object-contain bg-slate-100 rounded-lg cursor-pointer border-2 ${i===active?"border-[#d91b71]":"border-transparent"}`} />)}
          </div>
        </div>
        <div className="space-y-3">
          <h1 className="text-3xl font-bold">{product.name}</h1>
          <p className="text-xl font-medium text-[#d91b71]">{product.price} ETB</p>
          <p className="text-slate-700 whitespace-pre-wrap text-center">{product.description}</p>
        </div>
      </div>
    </div>
  );
}
