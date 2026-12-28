import Link from "next/link";
export const metadata = { title: "About Us — Bechedaw.com" };
export default function AboutPage(){
  return (
    <div className="max-w-4xl mx-auto px-4 py-12 space-y-10">
      <div className="text-center">
        <h1 className="text-4xl font-extrabold">About <span className="brand-text-gradient">Bechedaw.com</span></h1>
        <p className="opacity-80 mt-3">Bechedaw (বেচে দাও — “sell it”) is a community marketplace for Bangladesh where neighbours buy and sell pre-loved goods with confidence: verified sellers, admin-moderated listings, and secure payments verified on our server.</p>
      </div>
      <div className="grid sm:grid-cols-3 gap-4">
        {[["🎯 Our mission","Make buying second-hand as easy and trusted as buying new — less waste, more value for every family."],
          ["🤝 Community first","Reviews come only from delivered orders, so reputation is earned, not bought."],
          ["🔒 Safety by design","Stripe Checkout with database-priced orders and backend verification. No payment is marked paid from a browser redirect alone."]].map(([t,d])=>(
          <div key={t} className="card bg-base-100 shadow p-6"><h2 className="font-bold text-lg">{t}</h2><p className="opacity-70 text-sm mt-2">{d}</p></div>))}
      </div>
      <section id="terms" className="card bg-base-100 shadow p-6">
        <h2 className="font-bold text-xl mb-3">Terms &amp; Conditions</h2>
        <ul className="list-disc pl-5 space-y-2 opacity-80 text-sm">
          <li>Sellers must be admin-approved before creating listings; listings stay hidden until approved.</li>
          <li>Prices are set by sellers and taken from our database at checkout. Buyers pay via Stripe; payment is confirmed only after server-side verification.</li>
          <li>Sellers ship confirmed orders promptly; buyers confirm delivery before reviewing.</li>
          <li>Prohibited items, fraud or abuse may lead to listing removal or account suspension.</li>
        </ul>
      </section>
      <section id="privacy" className="card bg-base-100 shadow p-6">
        <h2 className="font-bold text-xl mb-3">Privacy</h2>
        <p className="opacity-80 text-sm">We store only the account, listing, order and review data needed to run the marketplace. Passwords are hashed by Better Auth, Stripe keys and AI keys live only on the server, and private data is never shown to other users.</p>
      </section>
      <div className="text-center"><Link href="/browse" className="btn btn-primary">Explore the Marketplace</Link></div>
    </div>
  );
}
