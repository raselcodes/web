import Link from "next/link";
export default function PaymentCancelPage(){
  return (
    <section className="max-w-2xl mx-auto px-6 py-16">
      <div className="card bg-base-100 shadow-xl border-t-4 border-warning">
        <div className="card-body items-center text-center gap-3">
          <span className="text-6xl">↩️</span>
          <h1 className="text-3xl font-extrabold">Checkout cancelled</h1>
          <p className="opacity-85">You cancelled Stripe checkout, so you have <b>not been charged</b>. Your account is still logged in and your pending order is saved — you can retry payment from the order page without creating a duplicate.</p>
          <div className="flex gap-3 flex-wrap justify-center mt-3">
            <Link href="/dashboard/user/orders" className="btn btn-primary">My Orders</Link>
            <Link href="/browse" className="btn btn-outline">Browse Listings</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
