"use client";
import Link from "next/link";
import { Suspense, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import { authClient } from "@/lib/auth-client";
import { uploadImage } from "@/lib/images";
import { api, dashboardFor, normalizeRole } from "@/lib/api";

function RegisterForm() {
  const router = useRouter();
  const intentParam = useSearchParams().get("intent");
  const [loading, setLoading] = useState(false);
  const [intent, setIntent] = useState(intentParam === "sell" ? "sell" : "buy");
  const [imageUrl, setImageUrl] = useState("");
  const [preview, setPreview] = useState("");
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [password, setPassword] = useState("");
  const fileRef = useRef(null);

  const pwChecks = [
    ["At least 6 characters", password.length >= 6],
    ["One uppercase letter", /[A-Z]/.test(password)],
    ["One lowercase letter", /[a-z]/.test(password)],
  ];

  const handleFile = async (ev) => {
    const file = ev.currentTarget.files?.[0];
    if (!file) return;
    if (!["image/jpeg","image/png","image/webp","image/gif"].includes(file.type)) return setUploadError("Choose JPG/PNG/GIF/WEBP");
    if (file.size > 5*1024*1024) return setUploadError("Image must be 5 MB or smaller");
    setPreview(URL.createObjectURL(file)); setUploading(true); setUploadError("");
    try { const url = await uploadImage(file); setImageUrl(url); toast.success("Profile photo uploaded"); }
    catch (e) { setUploadError(e.message); setPreview(""); }
    finally { setUploading(false); ev.currentTarget.value=""; }
  };

  const submit = async (ev) => {
    ev.preventDefault();
    const f = Object.fromEntries(new FormData(ev.target));
    if (f.password.length < 6) return toast.error("Password must be at least 6 characters");
    if (!/[A-Z]/.test(f.password)) return toast.error("Password needs at least one uppercase letter");
    if (!/[a-z]/.test(f.password)) return toast.error("Password needs at least one lowercase letter");
    if (uploading) return toast.error("Please wait for photo upload");
    setLoading(true);
    try {
      const { error } = await authClient.signUp.email({ name: f.name, email: f.email, password: f.password, ...(imageUrl?{image:imageUrl}:{}) });
      if (error) throw new Error(error.message || "Could not register");
      // Apply Buy/Sell intent safely on the backend (never admin).
      try { await api("/api/users/me/set-role", { method:"POST", auth:true, body:{ intent, businessName: f.businessName || "", businessDescription: f.businessDescription || "" } }); }
      catch (e) { toast.error(`Account created, but setup failed: ${e.message}`); }
      toast.success(intent === "sell" ? "Account created! Complete your seller application to start selling." : "Welcome to Bechedaw!");
      try {
        const { data } = await authClient.getSession();
        router.push(intent === "sell" ? "/become-a-seller" : dashboardFor(normalizeRole(data?.user?.role)));
      } catch { router.push(intent === "sell" ? "/become-a-seller" : "/dashboard/user"); }
    } catch (e) { toast.error(e.message); }
    finally { setLoading(false); }
  };

  const google = () => authClient.signIn.social({ provider:"google", callbackURL:`${window.location.origin}/dashboard` });

  return (
    <div className="card w-full max-w-lg bg-base-100 shadow-xl mx-auto my-12 border-t-4 border-primary">
      <form onSubmit={submit} className="card-body gap-3">
        <h1 className="text-3xl font-extrabold">Create account</h1>
        <p className="text-sm opacity-70">Join Bechedaw as a buyer — or apply to sell.</p>
        <div className="grid grid-cols-2 gap-3">
          {[["buy","🛍️ Buy","Browse & buy pre-loved items"],["sell","🏪 Sell","Apply as a seller (admin approval)"]].map(([v,t,s])=>(
            <button type="button" key={v} onClick={()=>setIntent(v)} className={`btn h-auto py-3 flex-col gap-0 ${intent===v?"btn-primary":"btn-outline"}`}>
              <span className="font-bold">{t}</span><span className="text-[11px] font-normal opacity-80 normal-case">{s}</span>
            </button>))}
        </div>
        <input name="name" required placeholder="Full name" className="input input-bordered w-full" />
        <input name="email" type="email" required placeholder="Email" className="input input-bordered w-full" />
        <input name="password" type="password" required value={password} onChange={e=>setPassword(e.target.value)} placeholder="Password" className="input input-bordered w-full" />
        <ul className="text-xs space-y-1">{pwChecks.map(([label,ok])=><li key={label} className={ok?"text-success":"opacity-60"}>{ok?"✓":"○"} {label}</li>)}</ul>
        {intent==="sell" && (<>
          <input name="businessName" placeholder="Business / shop name (for your seller application)" className="input input-bordered w-full" />
          <textarea name="businessDescription" placeholder="Business description (optional)" className="textarea textarea-bordered w-full" rows={2} />
          <p className="text-xs opacity-60">After registering you&rsquo;ll submit NID/document on the Become a Seller page. You can log in right away but cannot list until an admin approves you.</p>
        </>)}
        <label className="grid gap-2"><span className="font-medium text-sm">Profile image (optional)</span>
          <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/gif,image/webp" onChange={handleFile} className="file-input file-input-bordered w-full" disabled={uploading||loading} /></label>
        {uploading && <p className="text-sm opacity-70">Uploading photo…</p>}
        {uploadError && <p className="text-sm text-error">{uploadError}</p>}
        {preview && <div className="flex items-center gap-3"><img src={preview} alt="" className="w-14 h-14 rounded-full object-cover" /><button type="button" onClick={()=>{setImageUrl("");setPreview("");}} className="btn btn-xs btn-outline">Remove</button></div>}
        <button disabled={loading} className="btn btn-primary mt-1">{loading?"Creating account…":"Create Account"}</button>
        <div className="divider">or</div>
        <button type="button" onClick={google} className="btn btn-outline w-full">Continue with Google</button>
        <p className="text-sm text-center">Already have an account? <Link href="/login" className="link link-primary font-semibold">Log in</Link></p>
      </form>
    </div>
  );
}
export default function RegisterPage(){ return <Suspense><RegisterForm/></Suspense>; }
