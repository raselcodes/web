"use client";
import Link from "next/link";
import { useState } from "react";
import { api, money } from "@/lib/api";

export default function AIAssistant() {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState([{ role: "assistant", content: "Hi! I'm Bechedaw Assistant. Tell me what you need — e.g. 'I need a used iPhone under 30000 BDT in Dhaka' — and I'll find real listings for you." }]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState([]);

  const send = async (e) => {
    e.preventDefault();
    const text = input.trim();
    if (!text || loading) return;
    const next = [...msgs, { role: "user", content: text }];
    setMsgs(next); setInput(""); setLoading(true); setResults([]);
    try {
      const r = await api("/api/ai/chat", { method: "POST", body: { messages: next } });
      setMsgs([...next, { role: "assistant", content: r.reply }]);
      setResults(r.listings || []);
    } catch (err) {
      setMsgs([...next, { role: "assistant", content: "Sorry, I couldn't reach the assistant right now. Please try the Browse page search." }]);
    } finally { setLoading(false); }
  };

  return (
    <>
      <button onClick={() => setOpen(!open)} className="btn btn-primary btn-circle fixed bottom-5 right-5 z-50 shadow-xl w-14 h-14 text-xl" aria-label="Bechedaw Assistant">🤖</button>
      {open && (
        <div className="fixed bottom-24 right-5 z-50 w-[22rem] max-w-[calc(100vw-2.5rem)] card bg-base-100 shadow-2xl border border-primary/30">
          <div className="brand-gradient text-white px-4 py-3 rounded-t-2xl flex items-center justify-between">
            <div><p className="font-bold">Bechedaw Assistant</p><p className="text-xs opacity-80">Real listings only · AI powered</p></div>
            <button onClick={() => setOpen(false)} className="btn btn-ghost btn-xs text-white">✕</button>
          </div>
          <div className="p-3 space-y-2 max-h-80 overflow-y-auto">
            {msgs.map((m, i) => (
              <div key={i} className={m.role === "user" ? "chat chat-end" : "chat chat-start"}>
                <div className={`chat-bubble text-sm ${m.role === "user" ? "chat-bubble-primary" : ""}`}>{m.content}</div>
              </div>
            ))}
            {loading && <div className="flex gap-1 items-center text-sm opacity-70"><span className="loading loading-dots loading-sm" /> Thinking…</div>}
            {results.map((l) => (
              <Link key={l._id} href={`/listings/${l._id}`} onClick={() => setOpen(false)} className="flex gap-2 items-center p-2 rounded-lg border hover:border-primary">
                <img src={l.image || l.images?.[0]} alt="" className="w-12 h-12 object-cover rounded" />
                <span className="min-w-0"><span className="block text-sm font-bold truncate">{l.title}</span><span className="text-xs text-primary font-bold">{money(l.price)}</span> <span className="text-xs opacity-60">{l.location}</span></span>
              </Link>
            ))}
          </div>
          <form onSubmit={send} className="p-3 border-t flex gap-2">
            <input value={input} onChange={e => setInput(e.target.value)} placeholder="I need a used bike under 200000…" className="input input-bordered input-sm flex-1" disabled={loading} />
            <button className="btn btn-primary btn-sm" disabled={loading}>Send</button>
          </form>
        </div>
      )}
    </>
  );
}
