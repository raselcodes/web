"use client";
import { useState } from "react";
import toast from "react-hot-toast";
export default function ContactPage(){
  const [sending,setSending]=useState(false);
  const submit=(e)=>{ e.preventDefault(); setSending(true); setTimeout(()=>{ setSending(false); toast.success("Message noted! We'll reply by email soon. (Demo form — no backend mail configured)"); e.target.reset(); },600); };
  return (
    <div className="max-w-5xl mx-auto px-4 py-12 grid md:grid-cols-2 gap-8">
      <div>
        <h1 className="text-4xl font-extrabold">Contact Us</h1>
        <p className="opacity-80 mt-3">Questions about an order, a listing, or selling on Bechedaw? Reach us:</p>
        <ul className="mt-6 space-y-3">
          <li>📍 <b>Address:</b> Dhaka, Bangladesh</li>
          <li>✉️ <b>Email:</b> hello@bechedaw.com</li>
          <li>☎️ <b>Phone:</b> +880 1XXX-XXXXXX (Sat–Thu, 9am–6pm)</li>
          <li>🤖 <b>Fastest:</b> use the Bechedaw Assistant (bottom-right) for shopping help.</li>
        </ul>
      </div>
      <form onSubmit={submit} className="card bg-base-100 shadow p-6 space-y-3 h-fit">
        <h2 className="font-bold text-xl">Send a message</h2>
        <input required name="name" placeholder="Your name" className="input input-bordered w-full" />
        <input required type="email" name="email" placeholder="Your email" className="input input-bordered w-full" />
        <input name="subject" placeholder="Subject" className="input input-bordered w-full" />
        <textarea required name="message" placeholder="How can we help?" rows={5} className="textarea textarea-bordered w-full" />
        <button disabled={sending} className="btn btn-primary w-full">{sending?"Sending…":"Send Message"}</button>
      </form>
    </div>
  );
}
