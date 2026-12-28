"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { api, money, fmtDate, badge, normalizeRole } from "@/lib/api";
import Protected from "@/components/Protected";

function SellerInner(){
  const {data}=authClient.useSession(); const user=data?.user;
  const [s,setS]=useState(null);
  useEffect(()=>{ api("/api/dashboard/stats",{auth:true}).then(setS).catch(()=>setS({})); },[]);
  if(!s) return <div className="skeleton h-64"/>;
  if(user?.sellerStatus!=="approved"){
    return (
      <div className="card bg-base-100 shadow p-8 text-center max-w-2xl mx-auto">
        <p className="text-5xl mb-3">⏳</p>
        <h1 className="text-2xl font-extrabold">Seller application {user?.sellerStatus||"not submitted"}</h1>
        <p className="opacity-70 mt-2">{user?.sellerStatus==="pending" ? "Thanks! An admin is reviewing your application. You can log in and buy meanwhile, but listing creation unlocks only after approval." : user?.sellerStatus==="rejected" ? "Your last application was rejected — you remain a buyer. You can submit a new application." : "Submit a seller application to unlock listing tools after admin approval."}</p>
        <Link href="/become-a-seller" className="btn btn-primary mt-5">{user?.sellerStatus?"Check / Update Application":"Apply to Become a Seller"}</Link>
        <Link href="/dashboard/user/orders" className="btn btn-ghost mt-5 ml-2">My Buyer Orders</Link>
      </div>
    );
  }
  const maxMonthly=Math.max(1,...(s.monthlySales||[]).map(m=>m.count));
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h1 className="text-3xl font-extrabold">Seller Dashboard</h1><p className="opacity-70">Welcome back, {user?.businessName||user?.name}</p></div>
        <Link href="/dashboard/seller/listings/create" className="btn btn-primary">+ Create Listing</Link>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[["📦 Total Listings",s.totalListings??0],["✅ Active",s.activeListings??0],["⏳ Pending",s.pendingListings??0],["🏷️ Sold",s.soldListings??0],
          ["🛒 Orders Received",s.totalOrders??0],["💰 Revenue",money(s.totalRevenue||0)],["🚚 Pending Shipments",s.pendingShipments??0],["⭐ Sales (paid)",s.totalSales??0]]
          .map(([t,v])=><div key={t} className="stat bg-base-100 shadow rounded-2xl"><span className="stat-title">{t}</span><span className="stat-value text-primary text-2xl">{v}</span></div>)}
      </div>
      {(s.monthlySales||[]).length>0 && (
        <div className="card bg-base-100 shadow p-5"><h2 className="font-bold mb-3">Monthly Sales Trend</h2>
          <div className="flex items-end gap-2 h-32">{s.monthlySales.map(m=>(
            <div key={m.month} className="flex-1 text-center"><div className="bg-primary rounded-t mx-auto" style={{height:`${Math.max(8,m.count/maxMonthly*100)}%`,minHeight:8}} title={`${m.month}: ${m.count}`}/><p className="text-[10px] mt-1">{m.month}</p><p className="text-[10px] opacity-60">{m.count}</p></div>))}</div>
        </div>)}
      <div className="card bg-base-100 shadow p-5">
        <h2 className="font-bold text-lg mb-3">Recent Orders</h2>
        {(s.recentOrders||[]).length===0?<p className="opacity-60 text-sm">No orders yet.</p>:
        <div className="space-y-2">{s.recentOrders.map(o=>(
          <div key={o._id} className="flex justify-between items-center p-2 rounded hover:bg-base-200"><span><span className="font-medium">{o.listingTitle}</span> <span className="text-xs opacity-60">· {o.buyerName||o.buyerEmail} · {fmtDate(o.createdAt)}</span></span><span className="flex gap-1"><span className={badge(o.paymentStatus)}>{o.paymentStatus}</span><span className={badge(o.status)}>{o.status}</span></span></div>))}</div>}
        <Link href="/dashboard/seller/sales" className="btn btn-outline btn-sm mt-4">View All Sales</Link>
      </div>
    </div>
  );
}
export default function SellerOverview(){ return <Protected roles={["seller","admin"]}><SellerInner/></Protected>; }
