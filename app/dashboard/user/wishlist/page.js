"use client";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { api } from "@/lib/api";
import ListingCard from "@/components/ListingCard";
export default function WishlistPage(){
  const [items,setItems]=useState(null);
  const load=()=>api("/api/wishlist",{auth:true}).then(r=>setItems(r.items||[])).catch(()=>setItems([]));
  useEffect(load,[]);
  const remove=async(id)=>{ try{ await api(`/api/wishlist/${id}`,{method:"DELETE",auth:true}); toast.success("Removed"); load(); }catch(e){ toast.error(e.message);} };
  if(!items) return <div className="grid sm:grid-cols-3 gap-5">{[1,2,3].map(i=><div key={i} className="skeleton h-72"/>)}</div>;
  return (
    <div>
      <h1 className="text-3xl font-extrabold mb-5">My Wishlist ❤️</h1>
      {items.length===0 ? <div className="bg-base-100 shadow rounded-2xl p-12 text-center"><p className="text-4xl mb-2">♡</p><p className="font-bold">Your wishlist is empty</p><p className="opacity-70 text-sm">Tap the heart on any listing to save it here.</p></div> :
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">{items.map(l=>(
        <div key={l._id}><ListingCard listing={l} wishlisted onWishlist={(w)=>{ if(!w) load(); }} />
        <button onClick={()=>remove(l._id)} className="btn btn-error btn-outline btn-sm w-full mt-2">Remove from Wishlist</button></div>))}</div>}
    </div>
  );
}
