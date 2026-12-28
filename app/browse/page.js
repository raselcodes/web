"use client";
import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { api, CONDITIONS } from "@/lib/api";
import ListingCard from "@/components/ListingCard";

function BrowseInner() {
  const router = useRouter();
  const sp = useSearchParams();
  const [cats, setCats] = useState([]);
  const [data, setData] = useState(null);
  const [wishlist, setWishlist] = useState([]);
  const [form, setForm] = useState({
    search: sp.get("search") || "", categoryId: sp.get("categoryId") || "", condition: sp.get("condition") || "",
    location: sp.get("location") || "", minPrice: sp.get("minPrice") || "", maxPrice: sp.get("maxPrice") || "",
    sort: sp.get("sort") || "newest", page: sp.get("page") || "1",
  });

  useEffect(() => { api("/api/categories").then(r => setCats(Array.isArray(r)?r:r.items||[])).catch(()=>{}); }, []);
  useEffect(() => { api("/api/wishlist", { auth: true }).then(r => setWishlist(r.wishlist||[])).catch(()=>{}); }, []);

  useEffect(() => {
    const qs = new URLSearchParams();
    Object.entries(form).forEach(([k,v]) => { if (v) qs.set(k, v); });
    const url = `/browse${qs.toString()?`?${qs}`:""}`;
    router.replace(url, { scroll: false });
    const query = new URLSearchParams();
    Object.entries(form).forEach(([k,v]) => { if (v) query.set(k,v); });
    setData(null);
    api(`/api/listings/public?${query}`).then(setData).catch(()=>setData({items:[],total:0,page:1,pages:1}));
  }, [form.search, form.categoryId, form.condition, form.location, form.minPrice, form.maxPrice, form.sort, form.page]); // eslint-disable-line

  const set = (k,v) => setForm(f => ({...f, [k]:v, page:"1"}));
  const pages = data?.pages || 1;

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 py-10">
      <h1 className="text-3xl font-extrabold">Browse Listings</h1>
      <p className="opacity-70 mt-1 mb-6">Approved, available items — search &amp; filter update the URL and query MongoDB on the server.</p>
      <div className="card bg-base-100 shadow p-4 mb-6">
        <div className="grid gap-3 md:grid-cols-4">
          <input value={form.search} onChange={e=>set("search",e.target.value)} placeholder="Search title / description…" className="input input-bordered w-full" />
          <select value={form.categoryId} onChange={e=>set("categoryId",e.target.value)} className="select select-bordered w-full">
            <option value="">All Categories</option>
            {cats.map(c=><option key={c._id} value={c._id}>{c.name}</option>)}
          </select>
          <select value={form.condition} onChange={e=>set("condition",e.target.value)} className="select select-bordered w-full">
            <option value="">Any Condition</option>
            {CONDITIONS.map(c=><option key={c} value={c}>{c}</option>)}
          </select>
          <input value={form.location} onChange={e=>set("location",e.target.value)} placeholder="Location (e.g. Dhaka)" className="input input-bordered w-full" />
          <input value={form.minPrice} onChange={e=>set("minPrice",e.target.value)} type="number" min="0" placeholder="Min price ৳" className="input input-bordered w-full" />
          <input value={form.maxPrice} onChange={e=>set("maxPrice",e.target.value)} type="number" min="0" placeholder="Max price ৳" className="input input-bordered w-full" />
          <select value={form.sort} onChange={e=>set("sort",e.target.value)} className="select select-bordered w-full">
            <option value="newest">Newest first</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="popular">Most Popular (views)</option>
          </select>
          <button onClick={()=>setForm({search:"",categoryId:"",condition:"",location:"",minPrice:"",maxPrice:"",sort:"newest",page:"1"})} className="btn btn-outline">Clear Filters</button>
        </div>
      </div>

      <p className="text-sm opacity-70 mb-4">{data ? `${data.total} result(s)` : "Loading…"}</p>
      {!data ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">{Array.from({length:8}).map((_,i)=><div key={i} className="skeleton h-80 rounded-2xl" />)}</div>
      ) : data.items.length === 0 ? (
        <div className="text-center py-20 bg-base-100 rounded-2xl border border-dashed border-primary/40">
          <p className="text-5xl mb-3">🔍</p><p className="font-bold text-lg">No listings match your filters</p><p className="opacity-70 text-sm mt-1">Try a wider price range or clear the filters.</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {data.items.map(l=><ListingCard key={l._id} listing={l} wishlisted={wishlist.includes(String(l._id))} />)}
        </div>
      )}
      {data && pages > 1 && (
        <div className="join flex justify-center mt-10 flex-wrap">
          <button className="join-item btn" disabled={Number(form.page)<=1} onClick={()=>setForm(f=>({...f,page:String(Number(f.page)-1)}))}>«</button>
          {Array.from({length:pages},(_,i)=>i+1).slice(0,10).map(p=>(
            <button key={p} className={`join-item btn ${Number(form.page)===p?"btn-primary":""}`} onClick={()=>setForm(f=>({...f,page:String(p)}))}>{p}</button>
          ))}
          <button className="join-item btn" disabled={Number(form.page)>=pages} onClick={()=>setForm(f=>({...f,page:String(Number(f.page)+1)}))}>»</button>
        </div>
      )}
    </div>
  );
}
export default function BrowsePage(){ return <Suspense><BrowseInner/></Suspense>; }
