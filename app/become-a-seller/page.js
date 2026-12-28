"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import toast from "react-hot-toast";
import { authClient } from "@/lib/auth-client";
import { api, normalizeRole } from "@/lib/api";
import { uploadImage } from "@/lib/images";

export default function BecomeSeller(){
  const {data,isPending}=authClient.useSession(); const user=data?.user; const role=normalizeRole(user?.role);
  const router=useRouter();
  const [app,setApp]=useState(null); const [loading,setLoading]=useState(true); const [docUrl,setDocUrl]=useState(""); const [uploading,setUploading]=useState(false);

  useEffect(()=>{ if(user) api("/api/seller-applications/me",{auth:true}).then(r=>setApp(r.latest||null)).catch(()=>{}).finally(()=>setLoading(false)); },[user]);
  useEffect(()=>{ if(!isPending && !user) router.replace("/login?next=/become-a-seller"); },[isPending,user,router]);

  const handleDoc=async(e)=>{ const f=e.currentTarget.files?.[0]; if(!f) return; setUploading(true); try{ setDocUrl(await uploadImage(f)); toast.success("Document uploaded"); }catch(err){ toast.error(err.message);} finally{ setUploading(false);} };

  const submit=async(e)=>{ e.preventDefault(); const f=Object.fromEntries(new FormData(e.target));
    try{ await api("/api/seller-applications",{method:"POST",auth:true,body:{businessName:f.businessName,businessDescription:f.businessDescription,nidOrDocument:docUrl||f.nidOrDocument||""}});
      toast.success("Application submitted! An admin will review it."); router.push("/dashboard/seller");
    }catch(err){ toast.error(err.message); } };

  if(isPending||loading) return <div className="max-w-2xl mx-auto p-8"><div className="skeleton h-64"/></div>;
  if(!user) return null;

  if(role==="seller" && user.sellerStatus==="approved") return (
    <div className="max-w-2xl mx-auto px-4 py-16 text-center"><p className="text-5xl mb-3">🏪</p><h1 className="text-3xl font-extrabold">You&rsquo;re an approved seller!</h1><p className="opacity-70 mt-2">Start creating listings in your seller dashboard.</p><Link href="/dashboard/seller/listings/create" className="btn btn-primary mt-5">Create a Listing</Link></div>);

  return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-extrabold">Become a Seller</h1>
      <p className="opacity-70 mt-2 mb-6">Sell on Bechedaw after a quick admin review. Buyers stay buyers until approved.</p>
      {app && (
        <div className={`alert ${app.status==="approved"?"alert-success":app.status==="rejected"?"alert-error":"alert-warning"} mb-6`}>
          <span>Latest application ({app.businessName}): <b className="capitalize">{app.status}</b>{app.status==="pending"?" — waiting for admin review. You can still log in and buy.":""}{app.status==="rejected"?" — you remain a buyer and may re-apply below.":""}</span>
        </div>
      )}
      <form onSubmit={submit} className="card bg-base-100 shadow p-6 space-y-3">
        <label className="form-control"><span className="label-text mb-1">Business name *</span><input name="businessName" required defaultValue={user.businessName||""} className="input input-bordered w-full" placeholder="e.g. Rafi's Gadgets" /></label>
        <label className="form-control"><span className="label-text mb-1">Business description</span><textarea name="businessDescription" rows={3} defaultValue={user.businessDescription||""} className="textarea textarea-bordered w-full" placeholder="What do you sell?" /></label>
        <label className="form-control"><span className="label-text mb-1">NID / document image</span>
          <input type="file" accept="image/*" onChange={handleDoc} className="file-input file-input-bordered w-full" disabled={uploading} />
          {uploading&&<span className="text-xs opacity-70 mt-1">Uploading…</span>}
          {docUrl&&<img src={docUrl} alt="Document" className="w-32 h-24 object-cover rounded mt-2" />}
          <input name="nidOrDocument" placeholder="…or paste a document / ID note (optional)" className="input input-bordered w-full mt-2" defaultValue={docUrl} />
        </label>
        <button disabled={uploading} className="btn btn-primary w-full">{app?.status==="pending"?"Resubmit Application":"Submit Application"}</button>
        <p className="text-xs opacity-60 text-center">Pending sellers cannot create listings until an admin approves. This is enforced on the backend.</p>
      </form>
    </div>
  );
}
