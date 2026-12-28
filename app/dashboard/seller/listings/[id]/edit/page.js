"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import toast from "react-hot-toast";
import { api } from "@/lib/api";
import ListingForm from "@/components/ListingForm";
import Protected from "@/components/Protected";
function Inner(){
  const {id}=useParams(); const [listing,setListing]=useState(null); const [err,setErr]=useState("");
  useEffect(()=>{ api(`/api/listings/${id}`).then(r=>setListing(r.listing)).catch(e=>{setErr(e.message); toast.error(e.message);}); },[id]);
  if(err) return <p className="text-error font-bold">{err}</p>;
  if(!listing) return <div className="skeleton h-80"/>;
  return <div><h1 className="text-3xl font-extrabold mb-5">Edit Listing</h1><p className="text-sm opacity-70 mb-4">Editing an approved listing sends it back for re-approval. Sold listings cannot be edited.</p><ListingForm initial={listing} submitLabel="Save Changes"/></div>;
}
export default function EditListing(){ return <Protected roles={["seller","admin"]}><Inner/></Protected>; }
