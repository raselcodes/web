"use client";
import { useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
export default function LegacyProductPage(){
  const {id}=useParams(); const router=useRouter();
  useEffect(()=>{ router.replace(`/listings/${id}`); },[id,router]);
  return <div className="p-16 text-center"><span className="loading loading-spinner loading-lg" /></div>;
}
