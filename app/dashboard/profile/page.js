"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { normalizeRole } from "@/lib/api";
export default function LegacyProfile(){
  const {data}=authClient.useSession(); const router=useRouter();
  useEffect(()=>{ router.replace(normalizeRole(data?.user?.role)==="seller" ? "/dashboard/seller/profile" : "/dashboard/user/profile"); },[data,router]);
  return <div className="p-16 text-center"><span className="loading loading-spinner"/></div>;
}
