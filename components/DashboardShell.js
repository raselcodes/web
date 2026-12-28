"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { api, normalizeRole } from "@/lib/api";

export default function DashboardShell({ children }) {
  const { data } = authClient.useSession();
  const user = data?.user;
  const role = normalizeRole(user?.role);
  const pathname = usePathname() || "";
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    if (!user) return;
    api("/api/notifications/mine", { auth: true }).then(r => setUnread((r || []).filter(n => !n.isRead).length)).catch(() => {});
  }, [user, pathname]);

  const section = pathname.includes("/dashboard/admin") ? "admin" : pathname.includes("/dashboard/seller") ? "seller" : "user";
  const activeRole = role === "admin" ? "admin" : section === "seller" && role === "seller" ? "seller" : "user";

  const navByRole = {
    user: [
      ["Overview", "/dashboard/user"], ["My Orders", "/dashboard/user/orders"], ["Wishlist", "/dashboard/user/wishlist"],
      ["My Reviews", "/dashboard/user/reviews"], ["Become a Seller", "/become-a-seller"], ["Profile Settings", "/dashboard/user/profile"],
    ],
    seller: [
      ["Seller Overview", "/dashboard/seller"], ["My Listings", "/dashboard/seller/listings"], ["Create Listing", "/dashboard/seller/listings/create"],
      ["My Sales", "/dashboard/seller/sales"], ["My Purchases", "/dashboard/seller/purchases"], ["Profile Settings", "/dashboard/seller/profile"],
    ],
    admin: [["Admin Overview", "/dashboard/admin"], ["Manage Everything", "/dashboard/admin"]],
  };
  const nav = navByRole[role === "admin" ? "admin" : activeRole] || navByRole.user;

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 py-6 flex flex-col lg:flex-row gap-6">
      <aside className="lg:w-64 shrink-0">
        <div className="card bg-base-100 shadow p-4 lg:sticky lg:top-40">
          <div className="flex items-center gap-3 pb-3 border-b border-base-300">
            <img src={user?.image || `https://api.dicebear.com/9.x/initials/svg?seed=${encodeURIComponent(user?.name||"u")}`} alt="" className="w-12 h-12 rounded-full object-cover" />
            <div className="min-w-0"><p className="font-bold truncate">{user?.name}</p><p className="text-xs opacity-70 truncate">{user?.email}</p><span className="badge badge-primary badge-xs capitalize">{role}{role==="seller"&&user?.sellerStatus?` · ${user.sellerStatus}`:""}</span></div>
          </div>
          {unread > 0 && <p className="text-xs mt-2"><span className="badge badge-error badge-sm">{unread} unread notification{unread>1?"s":""}</span></p>}
          <ul className="menu mt-2 p-0">
            {nav.map(([label, href]) => (
              <li key={label+href}><Link href={href} className={pathname === href ? "active font-bold" : ""}>{label}</Link></li>
            ))}
            {role === "seller" && <li><Link href="/dashboard/user/orders" className={pathname.startsWith("/dashboard/user")?"active":""}>Buyer Orders</Link></li>}
            <li><Link href="/browse">← Back to Marketplace</Link></li>
          </ul>
          <NotificationsBox />
        </div>
      </aside>
      <section className="flex-1 min-w-0">{children}</section>
    </div>
  );
}

function NotificationsBox() {
  const [items, setItems] = useState([]);
  const [show, setShow] = useState(false);
  useEffect(() => { api("/api/notifications/mine", { auth: true }).then(r => setItems(r || [])).catch(() => {}); }, []);
  const markAll = async () => { try { await api("/api/notifications/read-all", { method: "POST", auth: true }); setItems(xs => xs.map(x => ({...x, isRead: true}))); } catch {} };
  return (
    <div className="mt-3 border-t border-base-300 pt-3">
      <button onClick={() => setShow(!show)} className="btn btn-ghost btn-sm w-full justify-between">🔔 Notifications {items.some(n=>!n.isRead) && <span className="badge badge-error badge-xs">{items.filter(n=>!n.isRead).length}</span>}</button>
      {show && (
        <div className="space-y-2 mt-2 max-h-64 overflow-y-auto">
          {items.length === 0 && <p className="text-xs opacity-60">No notifications yet.</p>}
          {items.slice(0,10).map(n => <div key={n._id} className={`text-xs p-2 rounded ${n.isRead?"bg-base-200":"bg-primary/10 font-medium"}`}><b>{n.title}</b><br/>{n.message}</div>)}
          {items.length>0 && <button onClick={markAll} className="btn btn-xs btn-outline w-full">Mark all read</button>}
        </div>
      )}
    </div>
  );
}
