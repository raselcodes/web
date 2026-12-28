"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { normalizeRole, dashboardFor } from "@/lib/api";
export default function DashboardRoot(){
  const {data,isPending}=authClient.useSession(); const router=useRouter();
  useEffect(()=>{ if(!isPending && data) router.replace(dashboardFor(normalizeRole(data.user?.role))); },[isPending,data,router]);
  return <div className="p-16 text-center"><span className="loading loading-spinner loading-lg" /></div>;
}
