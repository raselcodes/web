import Link from "next/link";
export default function NotFound() {
  return (
    <div className="text-center py-24 px-6">
      <h1 className="text-5xl font-extrabold">🧭 Page not found</h1>
      <p className="mt-3 opacity-70">That link doesn&rsquo;t lead anywhere on Bechedaw.</p>
      <div className="mt-6 flex gap-2 justify-center">
        <Link href="/browse" className="btn btn-primary">Browse Listings</Link>
        <Link href="/" className="btn btn-ghost">Home</Link>
      </div>
    </div>
  );
}
