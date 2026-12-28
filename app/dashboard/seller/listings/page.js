"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { api, money, badge } from "@/lib/api";
import Protected from "@/components/Protected";

function Inner(){
  const [items,setItems]=useState(null);
  const load=()=>api("/api/listings/mine",{auth:true}).then(r=>setItems(Array.isArray(r)?r:r.items||[])).catch(()=>setItems([]));
  useEffect(load,[]);
  const del=async(id,title)=>{ if(!confirm(`Delete "${title}"? Past order history is kept.`)) return; try{ await api(`/api/listings/${id}`,{method:"DELETE",auth:true}); toast.success("Listing deleted"); load(); }catch(e){ toast.error(e.message);} };
  if(!items) return <div className="skeleton h-64"/>;
  return (
    <div>
      <div className="flex justify-between items-center mb-5 flex-wrap gap-2"><h1 className="text-3xl font-extrabold">My Listings</h1><Link href="/dashboard/seller/listings/create" className="btn btn-primary">+ New Listing</Link></div>
      {items.length===0 ? <div className="bg-base-100 shadow rounded-2xl p-12 text-center"><p className="text-4xl mb-2">📦</p><p className="font-bold">No listings yet</p><Link href="/dashboard/seller/listings/create" className="btn btn-primary mt-4">Create Your First Listing</Link></div> :
      <div className="grid md:grid-cols-2 gap-4">{items.map(l=>(
        <div key={l._id} className="card bg-base-100 shadow p-3 flex-row gap-3">
          <img src={l.image||l.images?.[0]} alt="" className="w-28 h-24 object-cover rounded-xl"/>
          <div className="flex-1 min-w-0">
            <p className="font-bold truncate">{l.title}</p>
            <p className="text-primary font-extrabold">{money(l.price)} <span className="text-xs opacity-60 font-normal">· 👁 {l.views||0}</span></p>
            <p className="mt-1 flex gap-1 flex-wrap"><span className={badge(l.status)}>{l.status}</span>{l.isFeatured&&<span className="badge bikroy-yellow border-0">Featured</span>}<span className="badge badge-ghost capitalize">{l.condition}</span></p>
            <div className="flex gap-1 mt-2 flex-wrap">
              <Link href={`/listings/${l._id}`} className="btn btn-xs btn-outline">View</Link>
              <Link href={`/dashboard/seller/listings/${l._id}/edit`} className="btn btn-xs btn-primary">Edit</Link>
              <button onClick={()=>del(l._id,l.title)} className="btn btn-xs btn-error btn-outline">Delete</button>
            </div>
          </div>
        </div>))}</div>}
    </div>
  );
}
export default function MyListings(){ return <Protected roles={["seller","admin"]}><Inner/></Protected>; }
