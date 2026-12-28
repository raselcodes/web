"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { api, CONDITIONS } from "@/lib/api";
import { uploadImage } from "@/lib/images";

export default function ListingForm({ initial, submitLabel }) {
  const router = useRouter();
  const [cats, setCats] = useState([]);
  const [images, setImages] = useState(initial?.images || (initial?.image?[initial.image]:[]));
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [manualUrl, setManualUrl] = useState("");

  useEffect(()=>{ api("/api/categories").then(r=>setCats(Array.isArray(r)?r:r.items||[])).catch(()=>{}); },[]);

  const handleFiles = async (e) => {
    const files = [...(e.currentTarget.files||[])].slice(0,6-images.length);
    if (!files.length) return;
    setUploading(true);
    try { for (const f of files) { const url = await uploadImage(f); setImages(prev=>[...prev,url].slice(0,6)); } toast.success("Image(s) uploaded"); }
    catch(err){ toast.error(err.message); }
    finally{ setUploading(false); e.currentTarget.value=""; }
  };

  const submit = async (ev) => {
    ev.preventDefault();
    const f = Object.fromEntries(new FormData(ev.target));
    const price = Number(f.price);
    if (!f.categoryId) return toast.error("Choose a category");
    if (!images.length) return toast.error("Add at least one image");
    if (!Number.isFinite(price)||price<=0) return toast.error("Enter a valid price");
    setSaving(true);
    try {
      const body = { title:f.title, description:f.description, price, categoryId:f.categoryId, condition:f.condition, location:f.location, images };
      if (initial?._id) { const r = await api(`/api/listings/${initial._id}`,{method:"PUT",auth:true,body}); toast.success(r.message||"Listing updated"); router.push("/dashboard/seller/listings"); }
      else { await api("/api/listings",{method:"POST",auth:true,body}); toast.success("Listing submitted for admin approval!"); router.push("/dashboard/seller/listings"); }
    } catch(e){ toast.error(e.message); } finally{ setSaving(false); }
  };

  return (
    <form onSubmit={submit} className="card bg-base-100 shadow p-6 space-y-4">
      <div>
        <label className="label"><span className="label-text font-medium">Title *</span></label>
        <input name="title" required minLength={3} defaultValue={initial?.title||""} placeholder="e.g. iPhone 12 — 128GB" className="input input-bordered w-full" />
      </div>
      <div>
        <label className="label"><span className="label-text font-medium">Description * (10+ characters)</span></label>
        <textarea name="description" required minLength={10} rows={4} defaultValue={initial?.description||""} className="textarea textarea-bordered w-full" placeholder="Condition details, what's included, reason for selling…" />
      </div>
      <div className="grid sm:grid-cols-2 gap-4">
        <div><label className="label"><span className="label-text font-medium">Category *</span></label>
          <select name="categoryId" required defaultValue={initial?.categoryId||""} className="select select-bordered w-full">
            <option value="">Select category</option>
            {cats.map(c=><option key={c._id} value={c._id}>{c.name}</option>)}
          </select></div>
        <div><label className="label"><span className="label-text font-medium">Condition</span></label>
          <select name="condition" defaultValue={initial?.condition||"used"} className="select select-bordered w-full">
            {CONDITIONS.map(c=><option key={c} value={c}>{c}</option>)}
          </select></div>
        <div><label className="label"><span className="label-text font-medium">Price (৳) *</span></label>
          <input name="price" type="number" min="1" step="1" required defaultValue={initial?.price||""} placeholder="25000" className="input input-bordered w-full" /></div>
        <div><label className="label"><span className="label-text font-medium">Location *</span></label>
          <input name="location" required defaultValue={initial?.location||""} placeholder="Dhaka" className="input input-bordered w-full" /></div>
      </div>
      <div>
        <label className="label"><span className="label-text font-medium">Images * (upload or paste URL)</span></label>
        <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" multiple onChange={handleFiles} className="file-input file-input-bordered w-full" disabled={uploading} />
        {uploading && <p className="text-xs mt-1 opacity-70">Uploading…</p>}
        <div className="flex gap-2 mt-2">
          <input value={manualUrl} onChange={e=>setManualUrl(e.target.value)} placeholder="https://… image URL" className="input input-bordered input-sm flex-1" />
          <button type="button" onClick={()=>{ if(/^https?:\/\//.test(manualUrl)){ setImages(p=>[...p,manualUrl].slice(0,6)); setManualUrl(""); } else toast.error("Paste a valid https URL"); }} className="btn btn-sm btn-outline">Add URL</button>
        </div>
        {images.length>0 && <div className="flex gap-2 mt-3 flex-wrap">{images.map((src,i)=>(
          <span key={i} className="relative"><img src={src} alt="" className="w-24 h-20 object-cover rounded-lg border" />
          <button type="button" onClick={()=>setImages(images.filter((_,j)=>j!==i))} className="btn btn-circle btn-xs btn-error absolute -top-2 -right-2">✕</button></span>))}
        </div>}
      </div>
      <button disabled={saving||uploading} className="btn btn-primary w-full">{saving?"Saving…":submitLabel}</button>
      <p className="text-xs opacity-60 text-center">New/edited listings go to <b>pending</b> until an admin approves them.</p>
    </form>
  );
}
