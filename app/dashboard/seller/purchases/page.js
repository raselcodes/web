"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { api, money, fmtDate, badge } from "@/lib/api";
import Protected from "@/components/Protected";
function Inner(){
  const [orders,setOrders]=useState(null);
  useEffect(()=>{ api("/api/orders/mine",{auth:true}).then(r=>setOrders(r||[])).catch(()=>setOrders([])); },[]);
  if(!orders) return <div className="skeleton h-64"/>;
  return (
    <div>
      <h1 className="text-3xl font-extrabold mb-2">My Purchases</h1>
      <p className="opacity-70 mb-5 text-sm">As a seller you can also buy like any Bechedaw user.</p>
      {orders.length===0 ? <div className="bg-base-100 shadow rounded-2xl p-12 text-center"><p className="font-bold">No purchases yet</p><Link href="/browse" className="btn btn-primary mt-4">Browse Listings</Link></div> :
      <div className="space-y-3">{orders.map(o=>(
        <Link key={o._id} href={`/dashboard/user/orders/${o._id}`} className="card bg-base-100 shadow p-4 flex-row items-center gap-3">
          {o.listingImage&&<img src={o.listingImage} alt="" className="w-16 h-14 rounded object-cover"/>}
          <span className="flex-1 min-w-0"><span className="font-bold block truncate">{o.listingTitle}</span><span className="text-xs opacity-60">{fmtDate(o.createdAt)} · {money(o.amount)}</span></span>
          <span className={badge(o.paymentStatus)}>{o.paymentStatus}</span><span className={badge(o.status)}>{o.status}</span>
        </Link>))}</div>}
    </div>
  );
}
export default function SellerPurchases(){ return <Protected roles={["seller","admin"]}><Inner/></Protected>; }
