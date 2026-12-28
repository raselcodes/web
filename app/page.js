"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import ListingCard from "@/components/ListingCard";

const CAT_ICONS = { Electronics:"📱", Vehicles:"🚗", Furniture:"🛋️", Books:"📚", Fashion:"👕", "Home Appliances":"🧺" };

export default function Home() {
  const router = useRouter();
  const [featured, setFeatured] = useState(null);
  const [cats, setCats] = useState([]);
  const [stats, setStats] = useState(null);
  const [q, setQ] = useState("");
  const [wishlist, setWishlist] = useState([]);

  useEffect(() => {
    api("/api/listings/featured?limit=8").then(r => setFeatured(r.items || [])).catch(() => setFeatured([]));
    api("/api/categories").then(r => setCats(Array.isArray(r) ? r : r.items || [])).catch(() => {});
    api("/api/stats").then(setStats).catch(() => {});
    api("/api/wishlist", { auth: true }).then(r => setWishlist(r.wishlist || [])).catch(() => {});
  }, []);

  return (
    <div>
      {/* HERO — Bikroy vehicles-inspired green banner */}
      <section className="brand-gradient text-white">
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-14 md:py-20 grid md:grid-cols-2 gap-10 items-center">
          <div>
            <span className="badge bikroy-yellow border-0 font-bold">🇧🇩 Bangladesh&rsquo;s community marketplace</span>
            <h1 className="text-4xl md:text-5xl font-extrabold leading-tight mt-4">Buy &amp; sell almost anything, <span className="text-[#FFCF00]">near you.</span></h1>
            <p className="mt-4 opacity-90 max-w-lg">Pre-loved phones, cars, furniture and more — from verified Bangladeshi sellers. Every listing is admin-moderated and every payment is verified securely.</p>
            <form onSubmit={e=>{e.preventDefault(); router.push(q?`/browse?search=${encodeURIComponent(q)}`:"/browse");}} className="mt-6 flex max-w-lg">
              <input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search: iPhone, Corolla, sofa…" className="input w-full rounded-r-none text-neutral" />
              <button className="btn bikroy-yellow border-0 rounded-l-none font-bold">Search</button>
            </form>
            <div className="flex flex-wrap gap-3 mt-6">
              <Link href="/become-a-seller" className="btn bikroy-yellow border-0 font-bold">Start Selling</Link>
              <Link href="/browse" className="btn btn-outline text-white border-white hover:bg-white hover:text-[#007168]">Explore Listings</Link>
            </div>
            {stats && (
              <div className="flex gap-8 mt-8 text-center">
                <div><p className="text-2xl font-extrabold">{stats.totalListings ?? 0}+</p><p className="text-xs opacity-80">Live listings</p></div>
                <div><p className="text-2xl font-extrabold">{stats.sellers ?? 0}</p><p className="text-xs opacity-80">Verified sellers</p></div>
                <div><p className="text-2xl font-extrabold">{stats.totalOrders ?? 0}</p><p className="text-xs opacity-80">Orders completed</p></div>
              </div>
            )}
          </div>
          <div className="relative hidden md:block">
            <img src="https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=1000&q=70" alt="Cars for sale" className="rounded-2xl shadow-2xl w-full h-80 object-cover border-4 border-white/30" />
            <div className="absolute -bottom-5 -left-5 bg-base-100 text-base-content rounded-xl shadow-xl p-3 flex items-center gap-3">
              <img src="https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?w=200&q=60" alt="" className="w-14 h-14 rounded-lg object-cover" />
              <div><p className="font-bold text-sm">iPhone 12 · Like New</p><p className="text-primary font-extrabold">৳38,000 · Dhaka</p></div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="max-w-7xl mx-auto px-4 md:px-8 py-12">
        <h2 className="text-3xl font-extrabold text-center">Popular Categories</h2>
        <p className="text-center opacity-70 mt-2 mb-8">Browse by what you need</p>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {cats.length === 0 && Array.from({length:6}).map((_,i)=><div key={i} className="skeleton h-36 rounded-2xl" />)}
          {cats.map(c => (
            <Link key={c._id} href={`/browse?categoryId=${c._id}`} className="card bg-base-100 shadow hover:shadow-lg border border-base-300/60 overflow-hidden text-center">
              {c.image ? <img src={c.image} alt={c.name} className="h-24 w-full object-cover" loading="lazy" /> : <div className="h-24 flex items-center justify-center text-4xl bg-primary/10">{CAT_ICONS[c.name]||"🛍️"}</div>}
              <div className="p-3"><p className="font-bold">{CAT_ICONS[c.name]||""} {c.name}</p><p className="text-xs opacity-60 line-clamp-2">{c.description}</p></div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured */}
      <section className="bg-base-100/60 border-y border-base-300/50">
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-12">
          <div className="flex items-end justify-between mb-8">
            <div><h2 className="text-3xl font-extrabold">Featured Listings</h2><p className="opacity-70 mt-1">Hand-picked, approved &amp; available now</p></div>
            <Link href="/browse" className="btn btn-outline btn-primary btn-sm hidden sm:inline-flex">View all →</Link>
          </div>
          {featured === null ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">{Array.from({length:8}).map((_,i)=><div key={i} className="skeleton h-80 rounded-2xl" />)}</div>
          ) : featured.length === 0 ? (
            <div className="text-center py-16 bg-base-100 rounded-2xl border border-dashed border-primary/40">
              <p className="text-4xl mb-2">🛍️</p><p className="font-bold">No featured listings yet</p><p className="opacity-70 text-sm mt-1">Be the first seller, or browse all approved listings.</p>
              <Link href="/browse" className="btn btn-primary mt-4">Browse Listings</Link>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {featured.map(l => <ListingCard key={l._id} listing={l} wishlisted={wishlist.includes(String(l._id))} />)}
            </div>
          )}
        </div>
      </section>

      {/* How it works */}
      <section className="max-w-7xl mx-auto px-4 md:px-8 py-14">
        <h2 className="text-3xl font-extrabold text-center">How Bechedaw Works</h2>
        <p className="text-center opacity-70 mt-2 mb-10">Four simple steps</p>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            ["1", "👤", "Create an account", "Register as a buyer instantly, or choose Sell to apply as a seller."],
            ["2", "🔍", "Browse or list", "Search approved listings, or list your item for admin approval."],
            ["3", "🔒", "Secure transaction", "Pay by Stripe Checkout — we verify payment on the server, no webhooks needed."],
            ["4", "⭐", "Receive & review", "Seller ships, you mark delivered and leave a review for the community."],
          ].map(([n, icon, t, d]) => (
            <div key={n} className="card bg-base-100 shadow p-6 text-center border-t-4 border-primary">
              <p className="text-4xl">{icon}</p><p className="badge badge-primary mt-3">Step {n}</p><h3 className="font-bold text-lg mt-2">{t}</h3><p className="text-sm opacity-70 mt-1">{d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Why */}
      <section className="max-w-7xl mx-auto px-4 md:px-8 pb-14">
        <h2 className="text-3xl font-extrabold text-center mb-10">Why Choose Bechedaw?</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {[["✅","Verified Sellers","Seller applications reviewed by admins before selling."],
            ["🛡️","Moderated Listings","Nothing goes live until an admin approves it."],
            ["💳","Secure Payments","Stripe Checkout with server-side dynamic pricing & verification."],
            ["⭐","Community Reviews","Ratings only from real delivered orders."],
            ["🤖","AI Shopping Assistant","Bechedaw Assistant finds real matches by budget & city."]].map(([i,t,d])=>(
            <div key={t} className="card bg-base-100 shadow p-5 text-center"><p className="text-3xl">{i}</p><h3 className="font-bold mt-2">{t}</h3><p className="text-sm opacity-70 mt-1">{d}</p></div>
          ))}
        </div>
        <div className="grid md:grid-cols-3 gap-5 mt-10">
          {[["Rafiul H., Dhaka","Bought a used MacBook under my budget. Payment verification was instant and the seller shipped the next day."],
            ["Nusrat J., Chattogram","My seller application was approved in a day. Listing my furniture was easy and the dashboard is clear."],
            ["Tanvir A., Sylhet","The AI assistant found a Corolla in my price range faster than scrolling categories."]].map(([n,q])=>(
            <figure key={n} className="card bg-base-100 shadow p-6 border-l-4 border-[#FFCF00]"><blockquote className="opacity-80">“{q}”</blockquote><figcaption className="font-bold mt-3 text-sm">— {n} <span className="text-warning">★★★★★</span></figcaption></figure>
          ))}
        </div>
      </section>

      <section className="brand-gradient text-white">
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-12 flex flex-col md:flex-row items-center gap-6 justify-between text-center md:text-left">
          <div><h2 className="text-3xl font-extrabold">Have something to sell?</h2><p className="opacity-90 mt-1">Apply in minutes. Once approved, your listings reach thousands of buyers.</p></div>
          <Link href="/become-a-seller" className="btn bikroy-yellow border-0 font-bold btn-lg">Start Selling Today</Link>
        </div>
      </section>
    </div>
  );
}
