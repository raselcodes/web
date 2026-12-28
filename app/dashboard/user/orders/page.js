"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { api, money, fmtDate, badge } from "@/lib/api";
import { paymentStatus } from "@/lib/payment";

export default function MyOrders(){
  const [orders,setOrders]=useState(null);
  const load=()=>api("/api/orders/mine",{auth:true}).then(r=>setOrders(r||[])).catch(()=>setOrders([]));
  useEffect(load,[]);
  const cancel=async(id)=>{ if(!confirm("Cancel this pending order?")) return; try{ await api(`/api/orders/${id}/cancel`,{method:"POST",auth:true,body:{}}); toast.success("Order cancelled"); load(); }catch(e){ toast.error(e.message);} };
  const recheck=async(id)=>{ try{ const r=await paymentStatus(id); toast.success(r.order.paymentStatus==="paid"?"Payment confirmed":"Still "+r.order.paymentStatus); load(); }catch(e){ toast.error(e.message);} };

  if(!orders) return <div className="skeleton h-64"/>;
  return (
    <div>
      <h1 className="text-3xl font-extrabold mb-5">My Orders</h1>
      {orders.length===0 ? <div className="bg-base-100 rounded-2xl p-12 text-center shadow"><p className="text-4xl mb-2">🛒</p><p className="font-bold">No orders yet</p><Link href="/browse" className="btn btn-primary mt-4">Browse Listings</Link></div> :
      <div className="overflow-x-auto bg-base-100 rounded-2xl shadow">
        <table className="table">
          <thead><tr><th>Order</th><th>Item</th><th>Amount</th><th>Payment</th><th>Status</th><th>Date</th><th>Action</th></tr></thead>
          <tbody>{orders.map(o=>(
            <tr key={o._id}>
              <td className="text-xs font-mono">#{String(o._id).slice(-6)}</td>
              <td><span className="flex items-center gap-2">{o.listingImage&&<img src={o.listingImage} alt="" className="w-10 h-10 rounded object-cover"/>}<span className="font-medium">{o.listingTitle}</span></span></td>
              <td>{money(o.amount)}</td>
              <td><span className={badge(o.paymentStatus)}>{o.paymentStatus}</span></td>
              <td><span className={badge(o.status)}>{o.status}</span></td>
              <td className="text-xs">{fmtDate(o.createdAt)}</td>
              <td className="whitespace-nowrap">
                <Link href={`/dashboard/user/orders/${o._id}`} className="btn btn-xs btn-outline mr-1">Details</Link>
                {o.paymentStatus==="unpaid"&&o.status==="pending"&&<><button onClick={()=>recheck(o._id)} className="btn btn-xs btn-ghost mr-1">Recheck Pay</button><button onClick={()=>cancel(o._id)} className="btn btn-xs btn-error btn-outline">Cancel</button></>}
              </td>
            </tr>))}</tbody>
        </table>
      </div>}
    </div>
  );
}
