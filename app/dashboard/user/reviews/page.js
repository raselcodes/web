"use client";
import { useEffect, useState } from "react";
import { api, fmtDate } from "@/lib/api";
export default function MyReviews(){
  const [items,setItems]=useState(null);
  useEffect(()=>{ api("/api/reviews/mine",{auth:true}).then(r=>setItems(r||[])).catch(()=>setItems([])); },[]);
  if(!items) return <div className="skeleton h-64"/>;
  return (
    <div>
      <h1 className="text-3xl font-extrabold mb-5">My Reviews</h1>
      {items.length===0 ? <div className="bg-base-100 shadow rounded-2xl p-10 text-center opacity-70">No reviews yet. You can review an item once its order is delivered (one per order).</div> :
      <div className="grid md:grid-cols-2 gap-4">{items.map(r=>(
        <div key={r._id} className="card bg-base-100 shadow p-5"><p className="text-warning text-lg">{"★".repeat(r.rating)}{"☆".repeat(5-r.rating)}</p><p className="mt-1">{r.comment}</p><p className="text-xs opacity-50 mt-2">{fmtDate(r.createdAt)} · Order #{String(r.orderId).slice(-6)}</p></div>))}</div>}
    </div>
  );
}
