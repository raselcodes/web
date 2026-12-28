"use client";
import { useState } from "react";
import toast from "react-hot-toast";
import { authClient } from "@/lib/auth-client";
import { api } from "@/lib/api";
import { uploadImage } from "@/lib/images";

export default function ProfileForm({ seller = false }) {
  const { data, refetch } = authClient.useSession();
  const user = data?.user;
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [image, setImage] = useState(null);

  if (!user) return <div className="skeleton h-64" />;

  const handleFile = async (e) => {
    const f = e.currentTarget.files?.[0]; if (!f) return;
    setUploading(true);
    try { const url = await uploadImage(f); setImage(url); toast.success("Photo ready — click Save"); }
    catch(err){ toast.error(err.message); } finally{ setUploading(false); }
  };

  const submit = async (ev) => {
    ev.preventDefault();
    const f = Object.fromEntries(new FormData(ev.target));
    setSaving(true);
    try {
      await api("/api/users/me/profile", { method:"PUT", auth:true, body:{ name:f.name, image: image!==null?image:undefined, phone:f.phone, address:f.address, businessName: seller?f.businessName:undefined, businessDescription: seller?f.businessDescription:undefined } });
      // Keep Better Auth profile in sync for name/image (best-effort).
      try { await authClient.updateUser({ name:f.name, ...(image?{image}:{}) }); } catch {}
      try { await refetch?.(); } catch {}
      toast.success("Profile updated");
    } catch(e){ toast.error(e.message); } finally{ setSaving(false); }
  };

  const currentImage = image || user.image || "";

  return (
    <form onSubmit={submit} className="card bg-base-100 shadow p-6 space-y-3 max-w-xl">
      <h2 className="text-xl font-extrabold">{seller ? "Seller Profile" : "Profile Settings"}</h2>
      <div className="flex items-center gap-4">
        <img src={currentImage || `https://api.dicebear.com/9.x/initials/svg?seed=${encodeURIComponent(user.name||"u")}`} alt="" className="w-20 h-20 rounded-full object-cover border" />
        <input type="file" accept="image/*" onChange={handleFile} className="file-input file-input-bordered file-input-sm" disabled={uploading} />
      </div>
      {uploading && <p className="text-xs opacity-70">Uploading…</p>}
      <input name="name" required defaultValue={user.name||""} placeholder="Full name" className="input input-bordered w-full" />
      <input value={user.email||""} disabled className="input input-bordered w-full opacity-60" />
      <input name="phone" defaultValue={user.phone||""} placeholder="Phone (e.g. 01XXX-XXXXXX)" className="input input-bordered w-full" />
      <textarea name="address" defaultValue={user.address||""} placeholder="Address" rows={2} className="textarea textarea-bordered w-full" />
      {seller && (<>
        <input name="businessName" defaultValue={user.businessName||""} placeholder="Business name" className="input input-bordered w-full" />
        <textarea name="businessDescription" defaultValue={user.businessDescription||""} placeholder="Business description" rows={3} className="textarea textarea-bordered w-full" />
      </>)}
      <button disabled={saving||uploading} className="btn btn-primary">{saving?"Saving…":"Save Profile"}</button>
    </form>
  );
}
