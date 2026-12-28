"use client";
import Link from "next/link";
import { useState } from "react";
import toast from "react-hot-toast";
import { api } from "@/lib/api";

export default function Footer() {
  const [email, setEmail] = useState("");
  const subscribe = async (e) => {
    e.preventDefault();
    try { await api("/api/newsletter", { method: "POST", body: { email } }); toast.success("Subscribed to Bechedaw deals!"); setEmail(""); }
    catch (err) { toast.error(err.message); }
  };
  return (
    <footer className="bg-[#007168] text-white mt-16">
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-12 grid gap-10 md:grid-cols-4">
        <div>
          <div className="flex items-center gap-2 mb-3">
            <span className="w-9 h-9 rounded-xl bg-[#FFCF00] text-[#007168] flex items-center justify-center text-xl font-black">B</span>
            <span className="text-xl font-extrabold">Bechedaw.com</span>
          </div>
          <p className="text-sm opacity-80">Bangladesh&rsquo;s community buy &amp; sell marketplace. Buy pre-loved treasures, sell what you no longer need — safely.</p>
          <div className="flex gap-2 mt-4">
            <a href="https://facebook.com" target="_blank" rel="noreferrer" aria-label="Facebook" className="btn btn-circle btn-sm bg-white/15 border-0 text-white">f</a>
            <a href="https://instagram.com" target="_blank" rel="noreferrer" aria-label="Instagram" className="btn btn-circle btn-sm bg-white/15 border-0 text-white">◎</a>
            <a href="https://x.com" target="_blank" rel="noreferrer" aria-label="X" className="btn btn-circle btn-sm bg-white/15 border-0 text-white font-black">𝕏</a>
            <a href="https://youtube.com" target="_blank" rel="noreferrer" aria-label="YouTube" className="btn btn-circle btn-sm bg-white/15 border-0 text-white">▶</a>
          </div>
        </div>
        <nav>
          <h6 className="font-bold mb-3">Quick Links</h6>
          <ul className="space-y-2 text-sm opacity-90">
            <li><Link href="/browse" className="hover:underline">Browse Listings</Link></li>
            <li><Link href="/categories" className="hover:underline">Categories</Link></li>
            <li><Link href="/become-a-seller" className="hover:underline">Become a Seller</Link></li>
            <li><Link href="/dashboard/user/wishlist" className="hover:underline">My Wishlist</Link></li>
          </ul>
        </nav>
        <nav>
          <h6 className="font-bold mb-3">Company</h6>
          <ul className="space-y-2 text-sm opacity-90">
            <li><Link href="/about" className="hover:underline">About Us</Link></li>
            <li><Link href="/contact" className="hover:underline">Contact</Link></li>
            <li><Link href="/about#terms" className="hover:underline">Terms &amp; Conditions</Link></li>
            <li><Link href="/about#privacy" className="hover:underline">Privacy Policy</Link></li>
          </ul>
          <p className="text-sm mt-4 opacity-90">📍 Dhaka, Bangladesh<br/>✉️ hello@bechedaw.com<br/>☎️ +880 1XXX-XXXXXX</p>
        </nav>
        <div>
          <h6 className="font-bold mb-3">Stay in the loop</h6>
          <p className="text-sm opacity-80 mb-3">Fresh deals and new listings every week. No spam.</p>
          <form onSubmit={subscribe} className="flex">
            <input type="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="Your email" className="input input-sm w-full rounded-r-none bg-white text-neutral" />
            <button className="btn btn-sm bikroy-yellow rounded-l-none border-0 font-bold">Subscribe</button>
          </form>
        </div>
      </div>
      <div className="border-t border-white/20 py-4 text-center text-sm opacity-80">© {new Date().getFullYear()} Bechedaw.com — Community Buy &amp; Sell Marketplace. All rights reserved.</div>
    </footer>
  );
}
