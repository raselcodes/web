"use client";
import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { api, money, fmtDate, badge } from "@/lib/api";
import Protected from "@/components/Protected";

const TABS = ["Overview","Users","Seller Applications","Listings","Categories","Orders","Transactions","Reviews"];
const post = (path) => api(path, { method:"POST", auth:true, body:{} });

function AdminInner(){
  const [tab,setTab]=useState("Overview");
  const [stats,setStats]=useState(null);
  const [users,setUsers]=useState([]);
  const [userSearch,setUserSearch]=useState(""); const [userRole,setUserRole]=useState("");
  const [apps,setApps]=useState([]);
  const [listings,setListings]=useState(null); const [listingStatus,setListingStatus]=useState("");
  const [cats,setCats]=useState([]);
  const [orders,setOrders]=useState([]);
  const [txns,setTxns]=useState(null);
  const [reviews,setReviews]=useState(null);
  const [newCat,setNewCat]=useState({name:"",description:"",image:""});

  const loadStats=useCallback(()=>api("/api/admin/stats",{auth:true}).then(setStats).catch(()=>{}),[]);
  const loadUsers=useCallback(()=>{ const q=new URLSearchParams(); if(userSearch)q.set("search",userSearch); if(userRole)q.set("role",userRole); api(`/api/admin/users?limit=50&${q}`,{auth:true}).then(r=>setUsers(r.items||[])).catch(()=>{}); },[userSearch,userRole]);
  const loadApps=()=>api("/api/seller-applications?status=pending",{auth:true}).then(r=>setApps(Array.isArray(r)?r:r.items||[])).catch(()=>setApps([]));
  const loadListings=()=>{ const q=listingStatus?`?status=${listingStatus}&limit=50`:"?limit=50"; api(`/api/listings/admin/all${q}`,{auth:true}).then(r=>setListings(r.items||[])).catch(()=>setListings([])); };
  const loadCats=()=>api("/api/categories",{}).then(r=>setCats(Array.isArray(r)?r:r.items||[])).catch(()=>{});
  const loadOrders=()=>api("/api/orders/admin/all?limit=50",{auth:true}).then(r=>setOrders(r.items||[])).catch(()=>{});
  const loadTxns=()=>api("/api/admin/transactions?limit=50",{auth:true}).then(r=>setTxns(r.items||[])).catch(()=>setTxns([]));
  const loadReviews=()=>api("/api/admin/reviews?limit=50",{auth:true}).then(r=>setReviews(r.items||[])).catch(()=>setReviews([]));

  useEffect(()=>{ loadStats(); loadUsers(); loadApps(); loadListings(); loadCats(); loadOrders(); loadTxns(); loadReviews(); },[]); // eslint-disable-line
  useEffect(()=>{ loadUsers(); },[userSearch,userRole]); // eslint-disable-line
  useEffect(()=>{ loadListings(); },[listingStatus]); // eslint-disable-line

  const act = async (fn,msg) => { try{ await fn(); toast.success(msg); loadStats(); loadUsers(); loadApps(); loadListings(); loadCats(); loadOrders(); loadTxns(); loadReviews(); }catch(e){ toast.error(e.message);} };

  const maxM = Math.max(1, ...(stats?.monthlyOrders||[]).map(m=>m.count));

  return (
    <div className="space-y-5">
      <div><h1 className="text-3xl font-extrabold">Admin Dashboard</h1><p className="opacity-70">Platform analytics are calculated with MongoDB aggregation on the backend.</p></div>
      <div className="tabs tabs-boxed bg-base-100 w-fit max-w-full overflow-x-auto flex-wrap">
        {TABS.map(t=><button key={t} onClick={()=>setTab(t)} className={`tab ${tab===t?"tab-active":""}`}>{t}</button>)}
      </div>

      {tab==="Overview" && (stats ? (
        <div className="space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[["👥 Total Users",stats.totalUsers],["🏪 Sellers",stats.totalSellers],["⏳ Pending Sellers",stats.pendingSellerApplications??stats.pendingSellers],["✅ Approved Sellers",stats.approvedSellers],
              ["📦 Total Listings",stats.totalListings],["🛒 Total Orders",stats.totalOrders],["💰 Revenue (৳)",stats.totalRevenue],["💳 Paid Payments",stats.paidPayments]].map(([t,v])=>(
              <div key={t} className="stat bg-base-100 shadow rounded-2xl"><span className="stat-title">{t}</span><span className="stat-value text-primary text-2xl">{v}</span></div>))}
          </div>
          <div className="grid lg:grid-cols-2 gap-5">
            <div className="card bg-base-100 shadow p-5"><h2 className="font-bold mb-3">Monthly Orders</h2>
              {(stats.monthlyOrders||[]).length===0?<p className="opacity-60 text-sm">No data yet.</p>:<div className="flex items-end gap-2 h-28">{stats.monthlyOrders.map(m=><div key={m.month} className="flex-1 text-center"><div className="bg-primary rounded-t mx-auto" style={{height:`${Math.max(8,m.count/maxM*100)}%`,minHeight:8}}/><p className="text-[10px] mt-1">{m.month}<br/>{m.count}</p></div>)}</div>}
            </div>
            <div className="card bg-base-100 shadow p-5"><h2 className="font-bold mb-3">Listing Status &amp; Popular Categories</h2>
              <div className="flex flex-wrap gap-2 mb-3">{(stats.listingStatusDistribution||[]).map(s=><span key={s._id} className={`badge ${badge(s._id)}`}>{s._id}: {s.count}</span>)}</div>
              {(stats.popularCategories||[]).map(c=><p key={c._id} className="text-sm py-1 border-b border-base-200">{c._id} — <b>{c.count}</b> listings</p>)}
              <h3 className="font-bold mt-4 mb-1">Monthly Listings</h3>
              {(stats.monthlyListings||[]).map(m=><p key={m.month} className="text-sm">{m.month}: {m.count}</p>)}
              <h3 className="font-bold mt-3 mb-1">Monthly Revenue</h3>
              {(stats.monthlyRevenue||[]).map(m=><p key={m.month} className="text-sm">{m.month}: {money(m.total)}</p>)}
            </div>
          </div>
        </div>) : <div className="skeleton h-64"/>)}

      {tab==="Users" && (
        <div className="space-y-3">
          <div className="flex gap-2 flex-wrap">
            <input value={userSearch} onChange={e=>setUserSearch(e.target.value)} placeholder="Search name/email…" className="input input-bordered input-sm flex-1 min-w-[12rem]" />
            <select value={userRole} onChange={e=>setUserRole(e.target.value)} className="select select-bordered select-sm"><option value="">All Roles</option><option value="user">Buyers</option><option value="seller">Sellers</option><option value="admin">Admins</option></select>
          </div>
          <div className="overflow-x-auto bg-base-100 rounded-2xl shadow"><table className="table table-sm">
            <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Seller Status</th><th>Business</th><th>Joined</th><th>Actions</th></tr></thead>
            <tbody>{users.map(u=>(
              <tr key={u.id}><td className="font-medium">{u.name}{u.isBanned&&<span className="badge badge-error badge-xs ml-1">Banned</span>}</td><td>{u.email}</td>
              <td><span className="badge badge-ghost capitalize">{u.role}</span></td><td>{u.sellerStatus||"—"}</td><td>{u.businessName||"—"}</td><td>{fmtDate(u.createdAt)}</td>
              <td className="whitespace-nowrap">
                {!u.isBanned ? <button onClick={()=>act(()=>post(`/api/admin/users/${u.id}/ban`),"User banned")} className="btn btn-xs btn-error btn-outline mr-1">Ban</button>
                              : <button onClick={()=>act(()=>post(`/api/admin/users/${u.id}/unban`),"User unbanned")} className="btn btn-xs btn-success mr-1">Unban</button>}
                {u.role!=="seller" && <button onClick={()=>act(()=>post(`/api/admin/users/${u.id}/promote-seller`),"Promoted to approved seller")} className="btn btn-xs btn-primary">Promote Seller</button>}
              </td></tr>))}</tbody></table></div>
        </div>)}

      {tab==="Seller Applications" && (
        <div className="space-y-3">
          {apps.length===0 ? <div className="bg-base-100 shadow rounded-2xl p-10 text-center opacity-70">No pending seller applications 🎉</div> :
          apps.map(a=>(
            <div key={a._id} className="card bg-base-100 shadow p-4 flex flex-col md:flex-row gap-3 md:items-center">
              <div className="flex-1"><p className="font-bold">{a.businessName} <span className="badge badge-warning capitalize">{a.status}</span></p>
              <p className="text-sm opacity-70">{a.userName} · {a.userEmail} · {fmtDate(a.createdAt)}</p><p className="text-sm mt-1">{a.businessDescription}</p>
              {a.nidOrDocument&&/^https?:\/\//.test(a.nidOrDocument)&&<a href={a.nidOrDocument} target="_blank" rel="noreferrer" className="link link-primary text-sm">View NID/document</a>}
              {a.nidOrDocument&&!/^https?:\/\//.test(a.nidOrDocument)&&<p className="text-xs opacity-60">Doc note: {a.nidOrDocument}</p>}</div>
              <div className="flex gap-2"><button onClick={()=>act(()=>post(`/api/seller-applications/${a._id}/approve`),"Seller approved")} className="btn btn-success btn-sm">Approve</button>
              <button onClick={()=>act(()=>post(`/api/seller-applications/${a._id}/reject`),"Application rejected")} className="btn btn-error btn-outline btn-sm">Reject</button></div>
            </div>))}
        </div>)}

      {tab==="Listings" && (
        <div className="space-y-3">
          <select value={listingStatus} onChange={e=>setListingStatus(e.target.value)} className="select select-bordered select-sm"><option value="">All Statuses</option>{["pending","approved","rejected","sold","active"].map(s=><option key={s} value={s}>{s}</option>)}</select>
          {!listings ? <div className="skeleton h-64"/> : listings.length===0 ? <p className="opacity-60">No listings.</p> :
          <div className="overflow-x-auto bg-base-100 rounded-2xl shadow"><table className="table table-sm">
            <thead><tr><th>Title</th><th>Price</th><th>Seller</th><th>Status</th><th>Featured</th><th>Actions</th></tr></thead>
            <tbody>{listings.map(l=>(
              <tr key={l._id}><td className="font-medium">{l.title}</td><td>{money(l.price)}</td><td>{l.sellerName||l.sellerId}</td>
              <td><span className={badge(l.status)}>{l.status}</span></td><td>{l.isFeatured?"⭐":"—"}</td>
              <td className="whitespace-nowrap">
                <button onClick={()=>act(()=>post(`/api/listings/admin/${l._id}/approve`),"Listing approved")} className="btn btn-xs btn-success mr-1">Approve</button>
                <button onClick={()=>act(()=>post(`/api/listings/admin/${l._id}/reject`),"Listing rejected")} className="btn btn-xs btn-outline mr-1">Reject</button>
                <button onClick={()=>act(()=>post(`/api/listings/admin/${l._id}/feature`),"Featured toggled")} className="btn btn-xs btn-ghost mr-1">★ Feature</button>
                <button onClick={()=>{ if(confirm("Remove this listing permanently?")) act(()=>api(`/api/listings/admin/${l._id}`,{method:"DELETE",auth:true}),"Listing removed"); }} className="btn btn-xs btn-error">Remove</button>
              </td></tr>))}</tbody></table></div>}
        </div>)}

      {tab==="Categories" && (
        <div className="space-y-4">
          <form onSubmit={async(e)=>{ e.preventDefault(); await act(()=>api("/api/categories",{method:"POST",auth:true,body:newCat}),"Category created"); setNewCat({name:"",description:"",image:""}); }} className="card bg-base-100 shadow p-4 flex flex-col md:flex-row gap-2">
            <input required value={newCat.name} onChange={e=>setNewCat({...newCat,name:e.target.value})} placeholder="Category name" className="input input-bordered input-sm flex-1" />
            <input value={newCat.description} onChange={e=>setNewCat({...newCat,description:e.target.value})} placeholder="Description" className="input input-bordered input-sm flex-1" />
            <input value={newCat.image} onChange={e=>setNewCat({...newCat,image:e.target.value})} placeholder="Image URL" className="input input-bordered input-sm flex-1" />
            <button className="btn btn-primary btn-sm">Add Category</button>
          </form>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">{cats.map(c=>(
            <div key={c._id} className="card bg-base-100 shadow p-3 flex-row items-center gap-3">
              {c.image&&<img src={c.image} alt="" className="w-14 h-14 rounded object-cover"/>}
              <div className="flex-1 min-w-0"><p className="font-bold truncate">{c.name}</p><p className="text-xs opacity-60 truncate">{c.description}</p></div>
              <button onClick={()=>{ if(confirm(`Delete category "${c.name}"?`)) act(()=>api(`/api/categories/${c._id}`,{method:"DELETE",auth:true}),"Category deleted"); }} className="btn btn-xs btn-error btn-outline">Delete</button>
            </div>))}</div>
        </div>)}

      {tab==="Orders" && (
        <div className="overflow-x-auto bg-base-100 rounded-2xl shadow"><table className="table table-sm">
          <thead><tr><th>Order</th><th>Item</th><th>Buyer → Seller</th><th>Amount</th><th>Payment</th><th>Status</th><th>Date</th><th>Action</th></tr></thead>
          <tbody>{orders.map(o=>(
            <tr key={o._id}><td className="font-mono text-xs">#{String(o._id).slice(-6)}</td><td>{o.listingTitle}</td><td className="text-xs">{o.buyerEmail}<br/>→ {o.sellerName||o.sellerId}</td>
            <td>{money(o.amount)}</td><td><span className={badge(o.paymentStatus)}>{o.paymentStatus}</span></td><td><span className={badge(o.status)}>{o.status}</span></td><td>{fmtDate(o.createdAt)}</td>
            <td>{(o.status==="confirmed"||o.status==="delivered")&&<button onClick={()=>act(()=>post(`/api/orders/${o._id}/refund`),"Order refunded")} className="btn btn-xs btn-outline">Refund</button>}</td></tr>))}</tbody>
        </table></div>)}

      {tab==="Transactions" && (!txns ? <div className="skeleton h-64"/> : (
        <div className="overflow-x-auto bg-base-100 rounded-2xl shadow"><table className="table table-sm">
          <thead><tr><th>Transaction</th><th>Order</th><th>Amount</th><th>Method</th><th>Status</th><th>Date</th></tr></thead>
          <tbody>{txns.map(t=>(
            <tr key={t._id}><td className="font-mono text-xs break-all">{t.transactionId||t.sessionId||"—"}</td><td className="font-mono text-xs">#{String(t.orderId||"").slice(-6)}</td>
            <td>{t.amountBdt?money(t.amountBdt):`${(t.amount||0)/100} ${t.currency||""}`}</td><td>{t.method||"stripe"}</td><td><span className={badge(t.status)}>{t.status}</span></td><td>{fmtDate(t.createdAt)}</td></tr>))}</tbody>
        </table></div>))}

      {tab==="Reviews" && (!reviews ? <div className="skeleton h-64"/> : (
        <div className="space-y-3">{reviews.length===0?<p className="opacity-60">No reviews.</p>:reviews.map(r=>(
          <div key={r._id} className="card bg-base-100 shadow p-4 flex items-center gap-3">
            <div className="flex-1"><p className="text-warning">{"★".repeat(r.rating)}</p><p className="text-sm">{r.comment}</p><p className="text-xs opacity-50">{r.reviewerName} · {fmtDate(r.createdAt)}</p></div>
            <button onClick={()=>act(()=>api(`/api/reviews/${r._id}`,{method:"DELETE",auth:true}),"Review removed")} className="btn btn-xs btn-error btn-outline">Remove</button>
          </div>))}</div>))}
    </div>
  );
}
export default function AdminDashboard(){ return <Protected roles={["admin"]}><AdminInner/></Protected>; }
