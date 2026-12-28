"use client";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { api, money, fmtDate, badge } from "@/lib/api";
import Protected from "@/components/Protected";
function Inner(){
  const [orders,setOrders]=useState(null);
  const load=()=>api("/api/orders/incoming",{auth:true}).then(r=>setOrders(r||[])).catch(()=>setOrders([]));
  useEffect(load,[]);
  const ship=async(id)=>{ try{ await api(`/api/orders/${id}/ship`,{method:"POST",auth:true,body:{}}); toast.success("Marked as shipped"); load(); }catch(e){ toast.error(e.message);} };
  if(!orders) return <div className="skeleton h-64"/>;
  return (
    <div>
      <h1 className="text-3xl font-extrabold mb-5">My Sales</h1>
      {orders.length===0 ? <div className="bg-base-100 shadow rounded-2xl p-12 text-center opacity-70">No sales yet. Paid orders will appear here for shipping.</div> :
      <div className="overflow-x-auto bg-base-100 rounded-2xl shadow"><table className="table">
        <thead><tr><th>Buyer</th><th>Product</th><th>Amount</th><th>Payment</th><th>Order</th><th>Ship To</th><th>Action</th></tr></thead>
        <tbody>{orders.map(o=>(
          <tr key={o._id}><td>{o.buyerName||o.buyerEmail}<span className="block text-xs opacity-50">{o.buyerEmail}</span></td>
          <td className="font-medium">{o.listingTitle}<span className="block text-xs opacity-50">{fmtDate(o.createdAt)}</span></td>
          <td>{money(o.amount)}</td><td><span className={badge(o.paymentStatus)}>{o.paymentStatus}</span></td><td><span className={badge(o.status)}>{o.status}</span></td>
          <td className="text-xs max-w-[12rem]">{o.shippingAddress}</td>
          <td>{o.status==="confirmed"&&<button onClick={()=>ship(o._id)} className="btn btn-xs btn-primary">Mark Shipped</button>}</td></tr>))}</tbody>
      </table></div>}
    </div>
  );
}
export default function SellerSales(){ return <Protected roles={["seller","admin"]}><Inner/></Protected>; }
