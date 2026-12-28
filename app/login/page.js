"use client";
import Link from "next/link";
import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import { authClient } from "@/lib/auth-client";
import { normalizeRole, dashboardFor } from "@/lib/api";

function Form() {
  const router = useRouter();
  const nextParam = useSearchParams().get("next");
  const [loading, setLoading] = useState(false);

  const goNext = async () => {
    try {
      const { data } = await authClient.getSession();
      const role = normalizeRole(data?.user?.role);
      router.push(nextParam?.startsWith("/") && !nextParam.startsWith("//") ? nextParam : dashboardFor(role));
    } catch { router.push(nextParam || "/dashboard"); }
  };

  const submit = async (ev) => {
    ev.preventDefault();
    const f = new FormData(ev.target);
    setLoading(true);
    const { error } = await authClient.signIn.email({ email: f.get("email"), password: f.get("password") });
    setLoading(false);
    if (error) return toast.error(error.message || "Wrong email or password");
    toast.success("Welcome back!");
    goNext();
  };

  const google = () => {
    const path = nextParam?.startsWith("/") ? nextParam : "/dashboard";
    authClient.signIn.social({ provider: "google", callbackURL: `${window.location.origin}${path}` });
  };

  return (
    <div className="card w-full max-w-md bg-base-100 shadow-xl mx-auto my-12 border-t-4 border-primary">
      <form onSubmit={submit} className="card-body gap-3">
        <h1 className="text-3xl font-extrabold">Log in</h1>
        <p className="text-sm opacity-70">Welcome back to Bechedaw.com.</p>
        <label className="form-control"><span className="label-text mb-1">Email</span>
          <input name="email" type="email" required placeholder="you@example.com" className="input input-bordered w-full" /></label>
        <label className="form-control"><span className="label-text mb-1">Password</span>
          <input name="password" type="password" required placeholder="Your password" className="input input-bordered w-full" /></label>
        <button disabled={loading} className="btn btn-primary mt-2">{loading ? "Logging in…" : "Log in"}</button>
        <div className="divider">or</div>
        <button type="button" onClick={google} className="btn btn-outline w-full">Continue with Google</button>
        <p className="text-sm text-center mt-2">New here? <Link href="/register" className="link link-primary font-semibold">Create an account</Link></p>
        <p className="text-xs text-center opacity-60">Demo accounts: buyer@bechedaw.test / Buyer123 · seller@bechedaw.test / Seller123 · admin@bechedaw.test / Admin123</p>
      </form>
    </div>
  );
}
export default function LoginPage() { return <Suspense><Form /></Suspense>; }
