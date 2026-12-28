"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import toast from "react-hot-toast";
import { api, money, fmtDate, badge } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import { createListingCheckout } from "@/lib/payment";

export default function ListingDetail() {
  const { id } = useParams();
  const router = useRouter();
  const { data: session } = authClient.useSession();
  const user = session?.user;
  const [listing, setListing] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [err, setErr] = useState("");
  const [addr, setAddr] = useState("");
  const [buying, setBuying] = useState(false);
  const [wished, setWished] = useState(false);
  const [imgIdx, setImgIdx] = useState(0);
  const [showBuy, setShowBuy] = useState(false);

  const load = () => api(`/api/listings/${id}`).then(r => { setListing(r.listing); setReviews(r.reviews||[]); }).catch(e => setErr(e.message));
  useEffect(load, [id]);
  useEffect(() => { if (user) api("/api/wishlist",{auth:true}).then(r=>setWished((r.wishlist||[]).includes(String(id)))).catch(()=>{}); }, [user, id]);

  const toggleWish = async () => {
    if (!user) return toast.error("Log in to use wishlist");
    try { const r = await api("/api/wishlist/toggle",{method:"POST",auth:true,body:{listingId:id}}); setWished(r.wishlisted); toast.success(r.wishlisted?"Saved to wishlist":"Removed"); } catch(e){ toast.error(e.message); }
  };

  const buyNow = async () => {
    if (!user) { toast.error("Please log in to buy"); return router.push(`/login?next=/listings/${id}`); }
    if (String(user.id) === String(listing.sellerId)) return toast.error("You cannot buy your own listing");
    if (!addr.trim()) return toast.error("Enter your shipping address");
    setBuying(true);
    try {
      const r = await createListingCheckout(id, addr.trim());
      window.location.href = r.url; // redirect to Stripe; session/JWT untouched (cookie-based)
    } catch (e) { toast.error(e.message); setBuying(false); }
  };

  if (err) return <div className="max-w-3xl mx-auto p-10 text-center"><p className="text-5xl mb-3">😕</p><h1 className="text-2xl font-bold">{err}</h1><Link href="/browse" className="btn btn-primary mt-4">Browse Listings</Link></div>;
  if (!listing) return <div className="max-w-7xl mx-auto p-8"><div className="skeleton h-96 w-full rounded-2xl" /></div>;

  const images = listing.images?.length ? listing.images : [listing.image].filter(Boolean);
  const isOwner = user && String(user.id) === String(listing.sellerId);
  const available = ["approved","active"].includes(listing.status);
  const avg = reviews.length ? (reviews.reduce((a,r)=>a+r.rating,0)/reviews.length).toFixed(1) : null;

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 py-10">
      <Link href="/browse" className="text-sm text-primary font-medium">← Back to listings</Link>
      <div className="grid lg:grid-cols-2 gap-8 mt-4">
        <div>
          <div className="relative rounded-2xl overflow-hidden border border-base-300 bg-base-100">
            <img src={images[imgIdx]} alt={listing.title} className="w-full aspect-[4/3] object-cover" />
            {listing.isFeatured && <span className="badge bikroy-yellow border-0 absolute top-3 left-3 font-bold">Featured</span>}
          </div>
          {images.length>1 && <div className="flex gap-2 mt-3">{images.map((src,i)=><img key={i} src={src} onClick={()=>setImgIdx(i)} alt="" className={`w-20 h-16 object-cover rounded-lg cursor-pointer border-2 ${i===imgIdx?"border-primary":"border-transparent"}`} />)}</div>}
        </div>
        <div>
          <div className="flex gap-2 flex-wrap"><span className={badge(listing.status)}>{listing.status}</span><span className="badge badge-outline capitalize">{listing.condition}</span><span className="badge badge-ghost">{listing.categoryName||listing.category}</span></div>
          <h1 className="text-3xl font-extrabold mt-3">{listing.title}</h1>
          <p className="text-3xl font-extrabold text-primary mt-2">{money(listing.price)}</p>
          <p className="opacity-70 mt-1">📍 {listing.location} · 👁 {listing.views||0} views · Listed {fmtDate(listing.createdAt)}{avg?` · ★ ${avg} (${reviews.length})`:""}</p>
          <div className="card bg-base-100 shadow p-4 mt-5 flex-row items-center gap-3">
            <img src={listing.sellerImage || `https://api.dicebear.com/9.x/initials/svg?seed=${encodeURIComponent(listing.sellerName||"seller")}`} alt="" className="w-12 h-12 rounded-full" />
            <div><p className="font-bold">{listing.sellerName||"Seller"}</p><p className="text-xs opacity-70">{listing.location} · Verified seller</p></div>
          </div>
          <div className="flex gap-2 mt-5 flex-wrap">
            {available && !isOwner && <button onClick={()=>setShowBuy(!showBuy)} className="btn btn-primary flex-1">Buy Now</button>}
            {listing.status==="sold" && <span className="badge badge-neutral badge-lg">Sold</span>}
            {isOwner && <Link href={`/dashboard/seller/listings/${listing._id}/edit`} className="btn btn-primary">Edit Listing</Link>}
            <button onClick={toggleWish} className={`btn ${wished?"btn-error":"btn-outline"}`}>{wished?"♥ Wishlisted":"♡ Wishlist"}</button>
          </div>
          {showBuy && (
            <div className="card bg-base-100 shadow border-2 border-primary/40 p-4 mt-4">
              <h3 className="font-bold">Shipping address</h3>
              <textarea value={addr} onChange={e=>setAddr(e.target.value)} placeholder="House, road, area, city…" className="textarea textarea-bordered w-full mt-2" rows={3} />
              <p className="text-xs opacity-70 mt-2">Total: <b>{money(listing.price)}</b> — charged via Stripe. Final amount is taken from the listing database price, never from this form.</p>
              <button onClick={buyNow} disabled={buying} className="btn btn-primary w-full mt-3">{buying?"Redirecting to Stripe…":"Continue to Secure Payment"}</button>
            </div>
          )}
          <div className="mt-6">
            <h3 className="font-bold text-lg">Description</h3>
            <p className="opacity-80 whitespace-pre-line mt-1">{listing.description}</p>
          </div>
        </div>
      </div>

      <section className="mt-12">
        <h2 className="text-2xl font-extrabold mb-4">Reviews for this item</h2>
        {reviews.length===0 ? <div className="bg-base-100 rounded-2xl p-8 text-center border border-dashed border-base-300"><p className="opacity-70">No reviews yet. Buyers can review after delivery.</p></div> :
          <div className="grid md:grid-cols-2 gap-4">{reviews.map(r=>(
            <div key={r._id} className="card bg-base-100 shadow p-4"><p className="text-warning">{"★".repeat(r.rating)}{"☆".repeat(5-r.rating)}</p><p className="mt-1">{r.comment}</p><p className="text-xs opacity-60 mt-2">{r.reviewerName||"Buyer"} · {fmtDate(r.createdAt)}</p></div>
          ))}</div>}
      </section>
    </div>
  );
}
