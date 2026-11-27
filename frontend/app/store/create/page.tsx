"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { storesService } from "@/lib/stores";

export default function CreateStorePage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [storeId, setStoreId] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const categories = ["Electronics", "Fashion", "Home & Garden", "Sports", "Beauty", "Grocery", "Books", "Toys", "Automotive", "Health", "Jewelry", "Pet Supplies", "Office", "Other"];
  const defaultLogo = "https://res.cloudinary.com/demo/image/upload/v1/samples/logo.png";
  const defaultCover = "https://res.cloudinary.com/demo/image/upload/v1/samples/cover.jpg";
  const [info, setInfo] = useState({
    store_name: "", store_description: "", store_category: "", target_audience: "", store_phone: "", store_address: "",
    store_logo_url: "", store_cover_url: "",
  });
  const [legal, setLegal] = useState({
    legal_business_name: "", tin_number: "", trade_license_number: "",
    trade_license_document: "", commercial_registration_document: "",
  });

  const handleFile = async (file: File, type: "logo" | "cover") => {
    setUploading(true);
    try {
      const url = await storesService.uploadImage(file, type);
      setInfo((prev) => ({ ...prev, [type === "logo" ? "store_logo_url" : "store_cover_url"]: url }));
    } catch (err: any) { setError(err.message || "Upload failed"); }
    finally { setUploading(false); }
  };

  const submitInfo = async (e: React.FormEvent) => {
    e.preventDefault(); setError(""); setLoading(true);
    try {
      const payload = { ...info, store_logo_url: info.store_logo_url || defaultLogo, store_cover_url: info.store_cover_url || defaultCover };
      const created = await storesService.createStoreInfo(payload);
      setStoreId(created.id); setStep(2);
    } catch (err: any) { const d = err.response?.data?.detail; setError((typeof d === "string" ? d : (d ? JSON.stringify(d) : null)) || "Failed to create store info"); }
    finally { setLoading(false); }
  };

  const submitLegal = async (e: React.FormEvent) => {
    e.preventDefault(); setError("");
    if (!legal.trade_license_document || !legal.commercial_registration_document) {
      setError("Please upload both required documents"); return;
    }
    setLoading(true);
    try {
      await storesService.createLegalInfo({
        ...legal,
        license_expiry_date: new Date("2099-12-31").toISOString(),
      });
      setSuccess(true);
      setTimeout(() => router.push("/"), 3000);
    } catch (err: any) { const d = err.response?.data?.detail; setError((typeof d === "string" ? d : (d ? JSON.stringify(d) : null)) || "Failed to create legal info"); }
    finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gray-50">
      <div className="max-w-lg w-full bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
        <h1 className="text-2xl font-bold mb-2">{step === 1 ? "Store Informations" : "Legal Informations"}</h1>
        <p className="text-gray-600 mb-6">Step {step} of 2</p>
        {error && <div className="mb-4 p-3 rounded bg-red-50 text-red-700 text-sm">{error}</div>}
        {success && <div className="mb-4 p-3 rounded bg-green-50 text-green-700 text-sm">Your store is submitted for approval. We will approve your store within 24 hours.</div>}

        {step === 1 && (
          <form onSubmit={submitInfo} className="space-y-4">
            <input required placeholder="Store name" className="w-full px-3 py-2 border rounded-lg" value={info.store_name} onChange={(e) => setInfo({ ...info, store_name: e.target.value })} />
            <textarea required placeholder="Store description" maxLength={200} className="w-full px-3 py-2 border rounded-lg" value={info.store_description} onChange={(e) => setInfo({ ...info, store_description: e.target.value })} />
            <select required className="w-full px-3 py-2 border rounded-lg" value={info.store_category} onChange={(e) => setInfo({ ...info, store_category: e.target.value })}>
              <option value="">Select category</option>
              {categories.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <select required className="w-full px-3 py-2 border rounded-lg" value={info.target_audience} onChange={(e) => setInfo({ ...info, target_audience: e.target.value })}>
              <option value="">target audience</option>
              <option value="mens">Mens</option>
              <option value="womens">Womens</option>
              <option value="kids">Kids</option>
              <option value="all">All</option>
            </select>
            <input required placeholder="Store phone" className="w-full px-3 py-2 border rounded-lg" value={info.store_phone} onChange={(e) => setInfo({ ...info, store_phone: e.target.value })} />
            <input required placeholder="Store address" className="w-full px-3 py-2 border rounded-lg" value={info.store_address} onChange={(e) => setInfo({ ...info, store_address: e.target.value })} />
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium">Logo (optional)</label>
                <div className="mt-2 h-32 border-2 border-dashed rounded-lg flex items-center justify-center overflow-hidden bg-gray-50 relative">
                  {info.store_logo_url ? (<><img src={info.store_logo_url} alt="logo" className="h-full object-contain" /><button type="button" onClick={() => setInfo({ ...info, store_logo_url: "" })} className="absolute top-2 right-2 bg-white rounded-full p-1 shadow">✕</button></>) : (<span className="text-gray-400 text-sm">No logo selected</span>)}
                </div>
                <input type="file" accept="image/*" className="mt-2" onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0], "logo")} />
              </div>
              <div>
                <label className="text-sm font-medium">Cover (optional)</label>
                <div className="mt-2 h-40 border-2 border-dashed rounded-lg flex items-center justify-center overflow-hidden bg-gray-50 relative">
                  {info.store_cover_url ? (<><img src={info.store_cover_url} alt="cover" className="h-full w-full object-cover" /><button type="button" onClick={() => setInfo({ ...info, store_cover_url: "" })} className="absolute top-2 right-2 bg-white rounded-full p-1 shadow">✕</button></>) : (<span className="text-gray-400 text-sm">No cover selected</span>)}
                </div>
                <input type="file" accept="image/*" className="mt-2" onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0], "cover")} />
              </div>
              {uploading && <p className="text-xs text-gray-500">Uploading...</p>}
            </div>
            <button disabled={loading} className="w-full px-4 py-3 bg-indigo-600 text-white rounded-lg">
              {loading ? "Saving..." : "Next"}
            </button>
          </form>
        )}

        {step === 2 && (
          <form onSubmit={submitLegal} className="space-y-4">
            <input required placeholder="Legal business name" className="w-full px-3 py-2 border rounded-lg" value={legal.legal_business_name} onChange={(e) => setLegal({ ...legal, legal_business_name: e.target.value })} />
            <input required placeholder="TIN number" className="w-full px-3 py-2 border rounded-lg" value={legal.tin_number} onChange={(e) => setLegal({ ...legal, tin_number: e.target.value })} />
            <input required placeholder="Trade license number" className="w-full px-3 py-2 border rounded-lg" value={legal.trade_license_number} onChange={(e) => setLegal({ ...legal, trade_license_number: e.target.value })} />

            <div>
              <label className="text-sm font-medium">Trade License (scanned) *</label>
              <div className="mt-2 h-32 border-2 border-dashed rounded-lg flex items-center justify-center overflow-hidden bg-gray-50 relative">
                {legal.trade_license_document ? (<><img src={legal.trade_license_document} alt="trade license" className="h-full object-contain" /><button type="button" onClick={() => setLegal({ ...legal, trade_license_document: "" })} className="absolute top-2 right-2 bg-white rounded-full p-1 shadow">✕</button></>) : (<span className="text-gray-400 text-sm">No document selected</span>)}
              </div>
              <input required type="file" accept="image/*,application/pdf" className="mt-2" onChange={async (e) => {
                const f = e.target.files?.[0]; if (!f) return;
                setUploading(true); setError("");
                try { const url = await storesService.uploadImage(f, "document"); setLegal((prev) => ({ ...prev, trade_license_document: url })); }
                catch (err: any) { setError(err.message || "Upload failed"); }
                finally { setUploading(false); }
              }} />
            </div>

            <div>
              <label className="text-sm font-medium">Commercial Registration Certificate (scanned) *</label>
              <div className="mt-2 h-32 border-2 border-dashed rounded-lg flex items-center justify-center overflow-hidden bg-gray-50 relative">
                {legal.commercial_registration_document ? (<><img src={legal.commercial_registration_document} alt="commercial registration" className="h-full object-contain" /><button type="button" onClick={() => setLegal({ ...legal, commercial_registration_document: "" })} className="absolute top-2 right-2 bg-white rounded-full p-1 shadow">✕</button></>) : (<span className="text-gray-400 text-sm">No document selected</span>)}
              </div>
              <input required type="file" accept="image/*,application/pdf" className="mt-2" onChange={async (e) => {
                const f = e.target.files?.[0]; if (!f) return;
                setUploading(true); setError("");
                try { const url = await storesService.uploadImage(f, "document"); setLegal((prev) => ({ ...prev, commercial_registration_document: url })); }
                catch (err: any) { setError(err.message || "Upload failed"); }
                finally { setUploading(false); }
              }} />
            </div>

            {uploading && <p className="text-xs text-gray-500">Uploading...</p>}
            <button disabled={loading} className="w-full px-4 py-3 bg-indigo-600 text-white rounded-lg">
              {loading ? "Submitting..." : "Submit for approval"}
            </button>
          </form>
        )}

        <p className="mt-4 text-center text-sm">
          <Link href="/" className="text-indigo-600">Back home</Link>
        </p>
      </div>
    </div>
  );
}
