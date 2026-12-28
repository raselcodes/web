"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import toast from "react-hot-toast";
import { api, money, fmtDate, badge } from "@/lib/api";
import { paymentStatus, createListingCheckout } from "@/lib/payment";

const STEPS=["pending","confirmed","shipped","delivered"];
export default function OrderDetail(){
  const {id}=useParams();
  const [order,setOrder]=useState(null); const [err,setErr]=useState(""); const [review,setReview]=useState(null);
  const [rating,setRating]=useState(5); const [comment,setComment]=useState(""); const [paying,setPaying]=useState(false);
  const load=()=>{ api(`/api/orders/${id}`,{auth:true}).then(r=>{setOrder(r.order);}).catch(e=>setErr(e.message));
    api(`/api/reviews/order/${id}`,{auth:true}).then(setReview).catch(()=>{}); };
  useEffect(load,[id]);
  useEffect(()=>{ if(order?.paymentStatus==="unpaid") paymentStatus(id).then(r=>{ if(r.order) setOrder(r.order); }).catch(()=>{}); },[order?._id]); // eslint-disable-line

  const deliver=async()=>{ try{ await api(`/api/orders/${id}/deliver`,{method:"POST",auth:true,body:{}}); toast.success("Marked as delivered"); load(); }catch(e){ toast.error(e.message);} };
  const retryPay=async()=>{ setPaying(true); try{ const r=await createListingCheckout(order.listingId, order.shippingAddress||"Dhaka"); window.location.href=r.url; }catch(e){ toast.error(e.message); setPaying(false);} };
  const submitReview=async(e)=>{ e.preventDefault(); try{ await api("/api/reviews",{method:"POST",auth:true,body:{orderId:id,rating:Number(rating),comment}}); toast.success("Review submitted!"); load(); }catch(err){ toast.error(err.message);} };
  const downloadReceipt=()=>{
    const text=`Bechedaw.com Receipt\nOrder: ${order._id}\nItem: ${order.listingTitle}\nAmount: ${money(order.amount)} (${order.currency||"usd"})\nPayment: ${order.paymentStatus}\nStatus: ${order.status}\nDate: ${fmtDate(order.createdAt)}\nBuyer: ${order.buyerEmail||""}\nSeller: ${order.sellerName||""}\nTransaction: ${order.transactionId||order.stripeSessionId||"—"}`;
    const a=document.createElement("a"); a.href=URL.createObjectURL(new Blob([text],{type:"text/plain"})); a.download=`bechedaw-receipt-${String(order._id).slice(-8)}.txt`; a.click();
  };

  if(err) return <div className="text-center py-16"><p className="font-bold">{err}</p><Link href="/dashboard/user/orders" className="btn btn-primary mt-4">My Orders</Link></div>;
  if(!order) return <div className="skeleton h-80"/>;
  const stepIdx=STEPS.indexOf(order.status);

  return (
    <div className="space-y-5">
      <Link href="/dashboard/user/orders" className="text-primary text-sm font-medium">← My Orders</Link>
      <h1 className="text-3xl font-extrabold">Order #{String(order._id).slice(-8)}</h1>
      <div className="card bg-base-100 shadow p-5">
        {/* timeline */}
        <ul className="steps steps-horizontal w-full mb-6">
          {STEPS.map((s,i)=><li key={s} className={`step ${stepIdx>=i?"step-primary":""} capitalize`}>{s}</li>)}
        </ul>
        <div className="flex gap-4">
          {order.listingImage&&<img src={order.listingImage} alt="" className="w-28 h-24 object-cover rounded-xl"/>}
          <div>
            <Link href={`/listings/${order.listingId}`} className="font-bold text-lg hover:text-primary">{order.listingTitle}</Link>
            <p className="opacity-70 text-sm">Seller: {order.sellerName||"—"} · {fmtDate(order.createdAt)}</p>
            <p className="mt-1">Amount: <b>{money(order.amount)}</b> · Payment: <span className={badge(order.paymentStatus)}>{order.paymentStatus}</span> · Order: <span className={badge(order.status)}>{order.status}</span></p>
            <p className="text-sm opacity-70 mt-1">Ship to: {order.shippingAddress}</p>
            {order.transactionId&&<p className="text-xs opacity-50 mt-1 break-all">Txn: {order.transactionId}</p>}
          </div>
        </div>
        <div className="flex flex-wrap gap-2 mt-5">
          {order.status==="shipped"&&<button onClick={deliver} className="btn btn-success">Mark as Delivered</button>}
          {order.paymentStatus==="paid"&&<button onClick={downloadReceipt} className="btn btn-outline">Download Receipt</button>}
          {order.paymentStatus==="unpaid"&&order.status==="pending"&&<button onClick={retryPay} disabled={paying} className="btn btn-primary">{paying?"Redirecting…":"Retry Payment"}</button>}
          <button onClick={async()=>{ try{ const r=await paymentStatus(id); setOrder(r.order); toast.success("Payment status: "+r.order.paymentStatus); }catch(e){toast.error(e.message);} }} className="btn btn-ghost">↻ Sync Payment</button>
        </div>
      </div>

      {order.status==="delivered" && !review && (
        <form onSubmit={submitReview} className="card bg-base-100 shadow p-5 space-y-3">
          <h2 className="font-bold text-lg">Leave a Review</h2>
          <div className="rating rating-lg">{[1,2,3,4,5].map(n=><input key={n} type="radio" name="rating" className="mask mask-star-2 bg-warning" checked={rating===n} onChange={()=>setRating(n)} aria-label={`${n} stars`} />)}</div>
          <textarea required value={comment} onChange={e=>setComment(e.target.value)} placeholder="How was the item and seller?" className="textarea textarea-bordered w-full" rows={3} />
          <button className="btn btn-primary">Submit Review</button>
        </form>
      )}
      {review && <div className="card bg-base-100 shadow p-5"><h2 className="font-bold">Your Review</h2><p className="text-warning mt-1">{"★".repeat(review.rating)}{"☆".repeat(5-review.rating)}</p><p>{review.comment}</p><p className="text-xs opacity-50">{fmtDate(review.createdAt)}</p></div>}
    </div>
  );
}
