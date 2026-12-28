"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
export default function CategoriesPage(){
  const [cats,setCats]=useState(null);
  useEffect(()=>{ api("/api/categories").then(r=>setCats(Array.isArray(r)?r:r.items||[])).catch(()=>setCats([])); },[]);
  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 py-12">
      <h1 className="text-3xl font-extrabold text-center">Categories</h1>
      <p className="text-center opacity-70 mt-2 mb-10">Every category on Bechedaw — tap to browse approved listings</p>
      {!cats ? <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">{Array.from({length:6}).map((_,i)=><div key={i} className="skeleton h-44 rounded-2xl"/>)}</div>
      : cats.length===0 ? <p className="text-center opacity-70 py-16">No categories yet. Admins can add them from the Admin Dashboard.</p>
      : <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">{cats.map(c=>(
          <Link key={c._id} href={`/browse?categoryId=${c._id}`} className="card bg-base-100 shadow hover:shadow-xl overflow-hidden border border-base-300/60">
            {c.image?<img src={c.image} alt={c.name} className="h-36 w-full object-cover" loading="lazy"/>:<div className="h-36 bg-primary/10 flex items-center justify-center text-5xl">🛍️</div>}
            <div className="card-body"><h2 className="card-title">{c.name}</h2><p className="opacity-70 text-sm">{c.description}</p><span className="btn btn-primary btn-sm mt-2">Browse {c.name}</span></div>
          </Link>))}</div>}
    </div>
  );
}
