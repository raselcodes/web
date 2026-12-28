"use client";
import Link from "next/link";
import { useState } from "react";
import toast from "react-hot-toast";
import { money } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import { api } from "@/lib/api";

export default function ListingCard({ listing, wishlisted, onWishlist }) {
  const { data } = authClient.useSession();
  const [busy, setBusy] = useState(false);
  const [wished, setWished] = useState(Boolean(wishlisted));
  const toggleWish = async (e) => {
    e.preventDefault();
    if (!data) return toast.error("Log in to save items to your wishlist");
    setBusy(true);
    try {
      const r = await api("/api/wishlist/toggle", { method: "POST", auth: true, body: { listingId: listing._id } });
      setWished(r.wishlisted);
      toast.success(r.wishlisted ? "Saved to wishlist" : "Removed from wishlist");
      onWishlist?.(r.wishlisted, listing._id);
    } catch (err) { toast.error(err.message); } finally { setBusy(false); }
  };
  const img = listing.image || listing.images?.[0];
  return (
    <div className="card bg-base-100 shadow hover:shadow-xl transition overflow-hidden border border-base-300/60">
      <Link href={`/listings/${listing._id}`} className="block relative">
        <img src={img || "https://placehold.co/600x450/e8f5f1/007168?text=Bechedaw"} alt={listing.title} className="w-full aspect-[4/3] object-cover" loading="lazy" />
        {listing.isFeatured && <span className="badge bikroy-yellow border-0 absolute top-2 left-2 font-bold">Featured</span>}
        <span className="badge badge-primary absolute bottom-2 left-2 capitalize">{listing.condition}</span>
      </Link>
      <button onClick={toggleWish} disabled={busy} aria-label="Wishlist" className={`btn btn-circle btn-sm absolute top-44 right-3 ${wished ? "btn-error" : "btn-ghost bg-base-100/90"}`}>{wished ? "♥" : "♡"}</button>
      <div className="card-body p-4 gap-1">
        <Link href={`/listings/${listing._id}`} className="font-bold leading-snug hover:text-primary line-clamp-2 min-h-[2.6rem]">{listing.title}</Link>
        <p className="text-sm opacity-70 line-clamp-2">{listing.description}</p>
        <div className="flex items-center justify-between mt-1">
          <span className="text-lg font-extrabold text-primary">{money(listing.price)}</span>
          <span className="text-xs opacity-60">👁 {listing.views || 0}</span>
        </div>
        <p className="text-xs opacity-70">{listing.categoryName || listing.category} · 📍 {listing.location}</p>
        <Link href={`/listings/${listing._id}`} className="btn btn-primary btn-sm w-full mt-2">View Details</Link>
      </div>
    </div>
  );
}
