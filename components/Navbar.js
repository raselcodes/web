"use client";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { authClient } from "@/lib/auth-client";
import { normalizeRole, dashboardFor } from "@/lib/api";
import ThemeToggle from "@/components/ThemeToggle";

export default function Navbar() {
  const { data, isPending } = authClient.useSession();
  const user = data?.user;
  const role = normalizeRole(user?.role);
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const logout = async () => { await authClient.signOut(); toast.success("Logged out"); setOpen(false); router.push("/"); };
  const search = (e) => { e.preventDefault(); router.push(q.trim() ? `/browse?search=${encodeURIComponent(q.trim())}` : "/browse"); setOpen(false); };
  const links = [["Home","/"],["Browse Listings","/browse"],["Categories","/categories"],["About Us","/about"],["Contact","/contact"]];

  return (
    <header className="sticky top-0 z-50 shadow-md">
      <div className="brand-gradient text-white">
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-2 flex items-center gap-3">
          <button className="btn btn-ghost btn-sm lg:hidden text-white" onClick={()=>setOpen(!open)} aria-label="Menu">☰</button>
          <Link href="/" className="flex items-center gap-2 shrink-0">
            <span className="w-9 h-9 rounded-xl bg-[#FFCF00] text-[#007168] flex items-center justify-center text-xl font-black">B</span>
            <span className="text-xl md:text-2xl font-extrabold tracking-tight">Bechedaw<span className="opacity-80 font-semibold text-sm">.com</span></span>
          </Link>
          <form onSubmit={search} className="hidden md:flex flex-1 max-w-xl mx-auto">
            <input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search phones, cars, furniture…" className="input input-bordered w-full rounded-r-none bg-white text-neutral" />
            <button className="btn bikroy-yellow rounded-l-none border-0 font-bold">Search</button>
          </form>
          <div className="ml-auto flex items-center gap-2">
            <span className="text-white [&>button]:text-white"><ThemeToggle /></span>
            {isPending ? <div className="skeleton h-9 w-9 rounded-full" /> : user ? (
              <div className="dropdown dropdown-end">
                <div tabIndex={0} role="button" className="avatar" aria-label="Profile">
                  <div className="w-10 rounded-full ring-2 ring-[#FFCF00]">
                    <img src={user.image || `https://api.dicebear.com/9.x/initials/svg?seed=${encodeURIComponent(user.name||"user")}`} alt={user.name} />
                  </div>
                </div>
                <ul tabIndex={0} className="menu dropdown-content bg-base-100 text-base-content rounded-box z-50 mt-3 w-60 p-2 shadow-xl">
                  <li className="menu-title">{user.name}<span className="normal-case font-normal">{user.email}</span><span className="badge badge-primary badge-sm w-fit capitalize">{role}{role==="seller"&&user.sellerStatus?` · ${user.sellerStatus}`:""}</span></li>
                  <li><Link href={dashboardFor(role)}>Dashboard</Link></li>
                  {role==="seller" && <li><Link href="/dashboard/seller/listings">My Listings</Link></li>}
                  <li><Link href="/dashboard/user/orders">My Orders</Link></li>
                  <li><Link href="/dashboard/user/wishlist">Wishlist</Link></li>
                  <li><Link href="/dashboard/user/profile">Profile Settings</Link></li>
                  <li><button onClick={logout}>Logout</button></li>
                </ul>
              </div>
            ) : (
              <>
                <Link href="/login" className="btn btn-ghost btn-sm text-white">Login</Link>
                <Link href="/register" className="btn bikroy-yellow btn-sm border-0 font-bold">Register</Link>
              </>
            )}
          </div>
        </div>
        <nav className="hidden lg:block border-t border-white/20">
          <div className="max-w-7xl mx-auto px-8 flex items-center gap-1 py-1 text-sm font-medium">
            {links.map(([label,href])=><Link key={href} href={href} className="px-3 py-1.5 rounded hover:bg-white/15">{label}</Link>)}
            <span className="ml-auto flex gap-2">
              <Link href="/become-a-seller" className="px-3 py-1.5 rounded hover:bg-white/15">Become a Seller</Link>
              <Link href={user? (role==="seller"?"/dashboard/seller/listings/create":"/become-a-seller") : "/register?intent=sell"} className="btn bikroy-yellow btn-xs border-0 font-bold my-auto">START SELLING</Link>
            </span>
          </div>
        </nav>
      </div>
      {open && (
        <div className="lg:hidden bg-base-100 border-b shadow-lg p-4 space-y-3">
          <form onSubmit={search} className="flex md:hidden"><input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search…" className="input input-bordered w-full rounded-r-none" /><button className="btn btn-primary rounded-l-none">Go</button></form>
          {links.map(([label,href])=><Link key={href} href={href} onClick={()=>setOpen(false)} className="block py-1.5 font-medium">{label}</Link>)}
          <Link href="/become-a-seller" onClick={()=>setOpen(false)} className="block py-1.5 font-medium">Become a Seller</Link>
          {user && <Link href={dashboardFor(role)} onClick={()=>setOpen(false)} className="block py-1.5 font-medium">My Dashboard</Link>}
        </div>
      )}
    </header>
  );
}
