"use client";
import ListingForm from "@/components/ListingForm";
import Protected from "@/components/Protected";
import { authClient } from "@/lib/auth-client";
import Link from "next/link";
function Inner(){
  const {data}=authClient.useSession();
  if(data?.user?.sellerStatus!=="approved") return <div className="card bg-base-100 shadow p-8 text-center"><p className="text-4xl mb-2">⏳</p><h1 className="text-xl font-bold">Seller approval required</h1><p className="opacity-70 mt-1">Only approved sellers can create listings.</p><Link href="/become-a-seller" className="btn btn-primary mt-4">Check Application Status</Link></div>;
  return <div><h1 className="text-3xl font-extrabold mb-5">Create Listing</h1><ListingForm submitLabel="Submit for Approval"/></div>;
}
export default function CreateListing(){ return <Protected roles={["seller","admin"]}><Inner/></Protected>; }
