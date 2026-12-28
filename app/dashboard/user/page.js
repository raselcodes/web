"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { api, money, fmtDate, badge } from "@/lib/api";

export default function UserOverview(){
  const [s,setS]=useState(null);
  useEffect(()=>{ api("/api/dashboard/stats",{auth:true}).then(setS).catch(()=>setS({})); },[]);
  if(!s) return <div className="grid sm:grid-cols-3 gap-4">{[1,2,3].map(i=><div key={i} className="skeleton h-32"/>)}</div>;
  return (
    <div className="space-y-6">
      <div><h1 className="text-3xl font-extrabold">Buyer Dashboard</h1><p className="opacity-70">Your orders, wishlist and reviews at a glance.</p></div>
      <div className="grid sm:grid-cols-3 gap-4">
        {[["🛒 Total Orders", s.totalOrders??0],["💳 Total Spent", money(s.totalSpent||0)],["❤️ Wishlist Items", s.wishlistCount??0]].map(([t,v])=>(
          <div key={t} className="stat bg-base-100 shadow rounded-2xl"><span className="stat-title">{t}</span><span className="stat-value text-primary text-3xl">{v}</span></div>))}
      </div>
      <div className="grid lg:grid-cols-2 gap-5">
        <div className="card bg-base-100 shadow p-5">
          <h2 className="font-bold text-lg mb-3">Recent Orders</h2>
          {(s.recentOrders||[]).length===0 ? <p className="opacity-60 text-sm">No orders yet. <Link className="link link-primary" href="/browse">Browse listings</Link></p> :
          <div className="space-y-2">{s.recentOrders.map(o=>(
            <Link key={o._id} href={`/dashboard/user/orders/${o._id}`} className="flex justify-between items-center p-2 rounded hover:bg-base-200">
              <span className="min-w-0"><span className="block font-medium truncate">{o.listingTitle}</span><span className="text-xs opacity-60">{fmtDate(o.createdAt)} · {money(o.amount)}</span></span>
              <span className={badge(o.status)}>{o.status}</span></Link>))}</div>}
          <Link href="/dashboard/user/orders" className="btn btn-outline btn-sm mt-4">All My Orders</Link>
        </div>
        <div className="card bg-base-100 shadow p-5">
          <h2 className="font-bold text-lg mb-3">Recent Reviews</h2>
          {(s.recentReviews||[]).length===0 ? <p className="opacity-60 text-sm">No reviews yet — review items after delivery.</p> :
          <div className="space-y-3">{s.recentReviews.map(r=>(
            <div key={r._id} className="border-b border-base-200 pb-2"><p className="text-warning">{"★".repeat(r.rating)}</p><p className="text-sm">{r.comment}</p><p className="text-xs opacity-50">{fmtDate(r.createdAt)}</p></div>))}</div>}
          <Link href="/dashboard/user/reviews" className="btn btn-outline btn-sm mt-4">My Reviews</Link>
        </div>
      </div>
    </div>
  );
}
