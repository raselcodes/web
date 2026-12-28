"use client";
import Link from "next/link";
import { Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import { authClient } from "@/lib/auth-client";
import { verifyPayment, paymentStatus } from "@/lib/payment";
import { money } from "@/lib/api";

function SuccessInner() {
  const params = useSearchParams();
  const sessionId = params.get("session_id");
  const orderId = params.get("orderId");
  const { refetch } = authClient.useSession();
  const [state, setState] = useState(sessionId ? "verifying" : "error");
  const [error, setError] = useState(sessionId ? "" : "Missing Checkout Session ID. Your order is still saved in your dashboard — check its payment status there.");
  const [order, setOrder] = useState(null);
  const tries = useRef(0);

  const run = async () => {
    if (!sessionId) return;
    setState("verifying"); setError("");
    try {
      const result = await verifyPayment(sessionId);
      if (result?.order) setOrder(result.order);
      setState("done");
      try { await refetch?.(); } catch {}
      toast.success("Payment verified — order confirmed!");
    } catch (e) {
      // Safe retry with limited polling; never log the user out on failure.
      if (orderId && tries.current < 3) {
        tries.current += 1;
        try { const s = await paymentStatus(orderId); if (s.order?.paymentStatus === "paid") { setOrder(s.order); setState("done"); return; } } catch {}
        setTimeout(run, 2500);
        return;
      }
      setState("error");
      setError(e.message || "Could not verify yet. Retries are safe and idempotent — you will not be charged twice by verification.");
    }
  };

  useEffect(() => { run(); }, [sessionId]); // eslint-disable-line

  return (
    <section className="max-w-2xl mx-auto px-6 py-16">
      <div className="card bg-base-100 shadow-xl border-t-4 border-primary">
        <div className="card-body items-center text-center gap-3">
          {state === "verifying" && (<>
            <span className="loading loading-spinner loading-lg text-primary" />
            <h1 className="text-3xl font-extrabold">Verifying your payment…</h1>
            <p className="opacity-80">Our backend is retrieving the actual Stripe session and matching amount, currency and order — a redirect alone never marks an order paid.</p>
          </>)}
          {state === "done" && (<>
            <span className="text-6xl">🎉</span>
            <h1 className="text-3xl font-extrabold text-success">Payment successful!</h1>
            <p className="opacity-85">Your order is confirmed{order ? <> — <b>{order.listingTitle}</b> ({money(order.amount)})</> : ""}. The seller can now ship it. Track it in My Orders.</p>
            <div className="flex gap-3 flex-wrap justify-center mt-3">
              <Link href="/dashboard/user/orders" className="btn btn-primary">View My Orders</Link>
              <Link href="/browse" className="btn btn-outline">Continue Browsing</Link>
            </div>
          </>)}
          {state === "error" && (<>
            <span className="text-5xl">⏳</span>
            <h1 className="text-2xl font-extrabold">Payment not verified yet</h1>
            <p className="opacity-85">{error}</p>
            <p className="text-xs opacity-60">Your login/session is unaffected. Verification is safe to retry and cannot double-charge.</p>
            <div className="flex gap-3 flex-wrap justify-center mt-3">
              <button onClick={run} className="btn btn-primary">Retry Verification</button>
              {orderId && <Link href={`/dashboard/user/orders/${orderId}`} className="btn btn-outline">Open Order</Link>}
            </div>
          </>)}
          <p className="text-[11px] opacity-50 break-all mt-4">Session: {sessionId || "—"}{orderId ? ` · Order: ${orderId}` : ""}</p>
        </div>
      </div>
    </section>
  );
}
export default function PaymentSuccessPage() {
  return <Suspense fallback={<div className="max-w-2xl mx-auto p-8"><div className="skeleton h-64" /></div>}><SuccessInner /></Suspense>;
}
