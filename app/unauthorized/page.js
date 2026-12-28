"use client";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";
import { normalizeRole, dashboardFor } from "@/lib/api";
export default function Unauthorized(){
  const {data}=authClient.useSession(); const role=normalizeRole(data?.user?.role);
  return (
    <div className="max-w-2xl mx-auto px-4 py-20 text-center">
      <p className="text-6xl mb-4">🔐</p>
      <h1 className="text-3xl font-extrabold">Unauthorized Access</h1>
      <p className="opacity-70 mt-2">This area is for a different role. {data?.user?.sellerStatus==="pending" ? "Your seller application is pending admin approval — pending sellers cannot access seller listing tools yet." : "Head to your own dashboard instead."}</p>
      <div className="flex gap-2 justify-center mt-6 flex-wrap">
        {data ? <Link href={dashboardFor(role)} className="btn btn-primary">Go to My Dashboard</Link> : <Link href="/login" className="btn btn-primary">Log In</Link>}
        <Link href="/browse" className="btn btn-outline">Browse Listings</Link>
      </div>
    </div>
  );
}
